
"""Short real-browser compatibility gate, not a full campaign or hardware test."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import sys
import json

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
name = sys.argv[1]
assert name in ('firefox', 'webkit')
try:
    with sync_playwright() as pw:
        browser = getattr(pw, name).launch(headless=True)
        page = browser.new_page(viewport={'width': 960, 'height': 640})
        page.set_default_timeout(30000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url)
        expect(page.locator('#newGame')).to_be_visible(timeout=60000)
        expect(page.locator('#fatal')).to_be_hidden()
        page.locator('#startOptions').click()
        page.get_by_label('Resolución retro').select_option('low')
        page.get_by_label('Audio activado').uncheck()
        page.get_by_role('button', name='Aceptar').click()
        page.locator('#newGame').click()
        expect(page.locator('#hud')).to_be_visible()
        page.locator('#inventoryBtn').click()
        expect(page.locator('#modalTitle')).to_have_text('Inventario de Daniel')
        expect(page.locator('.equipment-item')).to_have_count(4)
        page.get_by_role('button', name='Radio portátil', exact=True).click()
        expect(page.locator('.equipment-item[aria-pressed=true]')).to_have_attribute('aria-label','✓ Radio portátil')
        page.get_by_role('button', name='Volver', exact=True).click()
        page.locator('#mapBtn').click()
        expect(page.locator('#modalTitle')).to_have_text('Mapa del valle')
        page.get_by_role('button', name='Volver', exact=True).click()
        page.locator('#pauseBtn').click()
        page.get_by_role('button', name='Guardar', exact=True).click()
        saved=page.evaluate("JSON.parse(localStorage.getItem('blackwater404-save-v1'))")
        assert saved['day']==1 and saved['investigationDepth'] is True
        assert page.evaluate("JSON.parse(localStorage.getItem('blackwater404-snapshot-v1'))")['day']==1
        page.reload(wait_until='domcontentloaded')
        page.locator('#continueGame').click()
        expect(page.locator('#hud')).to_be_visible()
        page.set_viewport_size({'width':390,'height':844})
        page.locator('#inventoryBtn').click()
        expect(page.locator('.equipment-item')).to_have_count(4)
        assert page.evaluate("() => {const r=document.getElementById('modal').getBoundingClientRect();return r.left>=-1 && r.right<=innerWidth+1;}"), 'mobile modal outside viewport'
        page.get_by_role('button',name='Volver',exact=True).click()
        expect(page.locator('#fatal')).to_be_hidden()
        assert not errors, errors
        print('PASS: '+name+' — startup, options, equipment, map, manual snapshot, reload and narrow viewport')
        browser.close()
finally:
    server.shutdown()
    server.server_close()
