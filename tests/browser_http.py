"""Real HTTP Chromium integration. Fixtures modify only saved exterior coordinates."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
url = f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        p = browser.new_page(viewport={'width':1280,'height':720})
        p.set_default_timeout(20000)
        errors=[]
        p.on('pageerror', lambda e: errors.append(str(e)))
        # Apply the fixture in the next document, after the previous page's
        # visibilitychange autosave and before the game reads localStorage.
        p.add_init_script("""() => {
            try {
                const fixture=sessionStorage.getItem('qa-next-exterior');
                if(!fixture)return;
                sessionStorage.removeItem('qa-next-exterior');
                const key='blackwater404-save-v1';
                const state=JSON.parse(localStorage.getItem(key));
                const [x,z]=JSON.parse(fixture);
                state.player={x,z,heading:0};
                state.driving=false;
                localStorage.setItem(key,JSON.stringify(state));
            } catch(e) { console.error('QA fixture:',e); }
        }""")
        p.goto(url)
        expect(p.locator('#newGame')).to_be_visible()
        p.locator('#newGame').click()
        expect(p.locator('#hud')).to_be_visible()
        expect(p.locator('#fatal')).to_be_hidden()
        def saved():
            return p.evaluate("JSON.parse(localStorage.getItem('blackwater404-save-v1'))")
        def go_to(x,z):
            p.evaluate("coords=>sessionStorage.setItem('qa-next-exterior',JSON.stringify(coords))",[x,z])
            p.reload()
            p.locator('#continueGame').click()
            expect(p.locator('#hud')).to_be_visible()
            assert saved()['player']['x']==x and saved()['player']['z']==z, saved()['player']
        def collect_at(x,z,id):
            go_to(x,z)
            p.keyboard.press('f')
            expect(p.locator('#modalKicker')).to_have_text('EVIDENCIA INCORPORADA')
            p.get_by_role('button',name='Archivar evidencia').click()
            assert id in saved()['clues']
        # Non-linear discovery: report first, then photo, receipt and tape.
        collect_at(18,-11.5,'report')
        collect_at(-83,14.5,'photo')
        collect_at(18,25,'receipt')
        # Menu settings must never overwrite the existing report/photo/receipt save.
        go_to(-18,24.5)
        p.keyboard.press('Escape')
        p.get_by_role('button',name='Menú principal').click()
        before=saved()
        p.locator('#startOptions').click()
        p.get_by_label('Marcadores de investigación').check()
        p.get_by_role('button',name='Aceptar').click()
        assert saved()==before
        p.locator('#continueGame').click()
        assert saved()['guided'] is True
        p.keyboard.press('f')
        expect(p.locator('#modalKicker')).to_have_text('EVIDENCIA INCORPORADA')
        p.get_by_role('button',name='Archivar evidencia').click()
        expect(p.locator('#modalTitle')).to_have_text('Tablero de deducción')
        cards=p.locator('.deduction')
        def deduction(k,a,b,answer):
            sels=cards.nth(k).locator('select')
            sels.nth(0).select_option(a)
            sels.nth(1).select_option(b)
            sels.nth(2).select_option(answer)
            cards.nth(k).get_by_role('button',name='Contrastar').click()
        deduction(0,'tape','receipt','1')
        expect(cards.nth(0).get_by_role('status')).to_contain_text('no está suficientemente')
        assert saved()['deductions']==[]
        deduction(0,'receipt','tape','0')
        deduction(1,'report','photo','1')
        assert saved()['deductions']==['time','source']
        p.locator('#closeModal').click()
        # Optional archive in the shop interior; real movement, no interior fixture.
        go_to(-49,27)
        p.keyboard.press('i')
        expect(p.locator('#mode')).to_have_text('INTERIOR')
        p.keyboard.down('w')
        try:
            p.wait_for_function("document.getElementById('prompt').textContent.includes('EXAMINAR MESA')",timeout=30000)
        finally:
            p.keyboard.up('w')
        p.keyboard.press('f')
        expect(p.locator('#modalKicker')).to_have_text('ARCHIVO SECUNDARIO')
        p.get_by_role('button',name='Archivar evidencia').click()
        assert 'ledger' in saved()['extras']
        p.keyboard.press('i')
        expect(p.locator('#mode')).to_have_text('A PIE')
        collect_at(8,-100,'signal')
        p.get_by_role('button',name='Responder a la señal').click()
        expect(p.locator('#modalTitle')).to_have_text('La voz al otro lado')
        assert saved()['ending']=='broadcast'
        p.get_by_role('button',name='Seguir explorando').click()
        expect(p.locator('#goal')).to_have_text('Capítulo I completado')
        assert not errors, errors
        print('PASS: HTTP browser, nonlinear investigation, menu save protection, board wrong/right hypotheses, real interior movement, secondary archive, ending and persistence.')
        browser.close()
finally:
    server.shutdown()
    server.server_close()
