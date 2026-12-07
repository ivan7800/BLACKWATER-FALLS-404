"""Offline Chromium smoke test. Inlines the same source, not a deployment test."""
from pathlib import Path
import re, os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text();css=(root/'style.css').read_text();html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>');html=re.sub(r'<link rel="(?:manifest|icon)"[^>]+>','',html)
js='\n'.join(re.sub(r'^import .*?;\n','',(root/p).read_text(),flags=re.M).replace('export ','') for p in ['src/world.js','src/audio.js','src/characters.js','src/render.js','src/main.js'])
# Test-only hook: controlled state fixtures allow end-to-end UI checks without long travel.
js+='\nwindow.__qa={state:()=>s,fixture:(p)=>{s.player={...p,heading:0};s.driving=false;updateHUD();},places,entry,clues,finish};'
html=html.replace('<script type="module" src="src/main.js"></script>','<script type="module">'+js+'</script>')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':1280,'height':720});errs=[];p.on('pageerror',lambda e: errs.append(str(e)));p.set_content(html);p.wait_for_function('window.__qa !== undefined',timeout=8000);assert not p.locator('#fatal').is_visible(),p.locator('#fatal').text_content();p.screenshot(path=os.environ.get('QA_MENU','blackwater-menu.png'));p.locator('#newGame').click(timeout=5000);p.wait_for_timeout(200);p.screenshot(path=os.environ.get('QA_GAME','blackwater-game.png'));assert p.locator('#hud').is_visible();before=p.evaluate('window.__qa.state().player.x');p.keyboard.down('w');p.wait_for_timeout(500);p.keyboard.up('w');assert p.evaluate('window.__qa.state().player.x')!=before
    p.keyboard.press('m');assert p.locator('#modalTitle').text_content()=='Mapa del valle';p.locator('#closeModal').click();p.keyboard.press('j');assert p.locator('#modalTitle').text_content()=='Expediente Mercer';p.locator('#closeModal').click()
    p.evaluate('window.__qa.fixture(window.__qa.state().car)');p.keyboard.press('v');assert p.locator('#mode').text_content()=='EN VEHÍCULO' or p.evaluate('window.__qa.state().driving');p.keyboard.press('v');assert not p.evaluate('window.__qa.state().driving')
    for i in range(5):
        if i==4:
            p.keyboard.press('b') if not p.locator('#modal').is_visible() else None
            cards=p.locator('.deduction')
            for k,a,bv,answer in [(0,'tape','receipt','0'),(1,'report','photo','1')]:
                sels=cards.nth(k).locator('select');sels.nth(0).select_option(a);sels.nth(1).select_option(bv);sels.nth(2).select_option(answer);cards.nth(k).get_by_role('button',name='Contrastar').click()
            p.locator('#closeModal').click()
        p.evaluate('(i)=>{let q=window.__qa; q.fixture(q.entry(q.places.find(p=>p.id===q.clues[i].place)))}',i);p.keyboard.press('f');assert p.locator('#modalKicker').text_content()=='EVIDENCIA INCORPORADA';p.get_by_role('button',name='Archivar evidencia').click();assert p.evaluate('window.__qa.state().clues.length')==i+1
    p.get_by_role('button',name='Responder a la señal').click();assert p.locator('#modalTitle').text_content()=='La voz al otro lado';p.get_by_role('button',name='Seguir explorando').click();assert p.locator('#goal').text_content()=='Capítulo I completado';assert not errs,errs
    print('PASS: menú, render CPU/WebGL, HUD, movimiento, mapa, expediente, vehículo, cinco evidencias y final. Render:',p.locator('#weather').text_content(),flush=True)
    b.close()
