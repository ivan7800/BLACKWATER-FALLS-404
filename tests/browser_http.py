"""Real HTTP Chromium integration. Fixtures modify only saved exterior coordinates."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
from time import monotonic, sleep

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
        def wait_until(expression,timeout=20000):
            # Playwright wait_for_function compiles a string in page context,
            # which strict CSP correctly rejects. Direct protocol evaluation of
            # fixed test expressions does not require the page to enable eval.
            deadline=monotonic()+timeout/1000
            while monotonic()<deadline:
                assert not errors, errors
                if p.evaluate('() => Boolean('+expression+')'):
                    return
                sleep(.08)
            raise AssertionError('Timed out waiting for '+expression+'; page errors: '+str(errors))
        p.goto(url)
        # Runtime.evaluate normally bypasses unsafe-eval restrictions for the
        # debugger itself. Explicitly turn that exception off for this probe.
        cdp=p.context.new_cdp_session(p)
        probe=cdp.send('Runtime.evaluate',{'expression':"eval('1+1')",'allowUnsafeEvalBlockedByCSP':False})
        assert 'exceptionDetails' in probe and probe['result'].get('className')=='EvalError',probe
        cdp.detach()
        expect(p.locator('#newGame')).to_be_visible()
        expect(p.locator('#saveCard')).to_contain_text('ARCHIVO NUEVO')
        p.locator('#creditsBtn').click()
        expect(p.locator('#modalKicker')).to_have_text('CRÉDITOS / ARCHIVO 404')
        p.get_by_role('button',name='Volver',exact=True).click()
        p.locator('#newGame').click()
        expect(p.locator('#hud')).to_be_visible()
        expect(p.locator('#fatal')).to_be_hidden()
        def saved():
            return p.evaluate("JSON.parse(localStorage.getItem('blackwater404-save-v1'))")
        def go_to(x,z,minute=None):
            # Leave gameplay first, so no running autosave can overwrite the fixture.
            p.locator('#pauseBtn').click()
            p.get_by_role('button',name='Menú principal').click()
            expect(p.locator('#start')).to_be_visible()
            p.evaluate("""([x,z,minute])=>{const key='blackwater404-save-v1';const state=JSON.parse(localStorage.getItem(key));state.player={x,z,heading:0};state.driving=false;if(minute!==null)state.minute=minute;localStorage.setItem(key,JSON.stringify(state));}""",[x,z,minute])
            assert saved()['player']['x']==x and saved()['player']['z']==z
            p.locator('#continueGame').click()
            expect(p.locator('#hud')).to_be_visible()
            assert saved()['player']['x']==x and saved()['player']['z']==z, saved()['player']
        def collect_at(x,z,id):
            go_to(x,z)
            p.keyboard.press('f')
            expect(p.locator('#modalKicker')).to_have_text('EVIDENCIA INCORPORADA')
            p.get_by_role('button',name='Archivar evidencia').click()
            assert id in saved()['clues']
        # Display settings and pointer control through real browser UI.
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Ajustes',exact=True).click()
        p.get_by_label('Resolución retro').select_option('low')
        assert p.evaluate("JSON.parse(localStorage.getItem('blackwater404-display-v1')).quality")=='low'
        p.get_by_role('button',name='Aceptar').click()
        before=saved()['player']['heading']
        expect(p.locator('#modal')).to_be_hidden()
        assert p.evaluate("document.elementFromPoint(640,350).id")=='scene'
        p.mouse.move(640,350)
        p.mouse.down()
        p.mouse.move(720,350,steps=5)
        p.mouse.up()
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Guardar',exact=True).click()
        assert saved()['player']['heading']!=before
        # Actual keyboard locomotion and running, not a position fixture for this check.
        go_to(0,60)
        p.keyboard.down('w')
        try:
            wait_until("Number(document.getElementById('miniMap').dataset.z)<59.4",timeout=30000)
        finally:
            p.keyboard.up('w')
        assert not errors, errors
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Guardar',exact=True).click()
        assert saved()['player']['z']<59.5, saved()['player']
        # Switch views, change FOV, exercise a virtual standard controller in real browser.
        assert p.locator('#perspectiveBtn').inner_text()=='1P'
        p.keyboard.press('p')
        expect(p.locator('#perspectiveBtn')).to_have_text('3P')
        p.keyboard.press('p')
        expect(p.locator('#perspectiveBtn')).to_have_text('1P')
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Ajustes',exact=True).click()
        p.get_by_role('button',name='Cámara e inmersión').click()
        p.get_by_role('slider',name='Campo de visión').fill('100')
        assert p.evaluate("JSON.parse(localStorage.getItem('blackwater404-camera-v1')).fov")==100
        p.get_by_role('button',name='Volver a ajustes').click()
        p.get_by_role('button',name='Mando y controles').click()
        p.get_by_role('slider',name='Zona muerta izquierda').fill('0.25')
        assert p.evaluate("JSON.parse(localStorage.getItem('blackwater404-pad-v1')).deadMove")==.25
        p.get_by_role('button',name='Volver a ajustes').click()
        p.get_by_role('button',name='Aceptar').click()
        p.evaluate("""()=>{window.__pad={id:'Xbox virtual',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.__pad]});}""")
        p.wait_for_timeout(300)
        def pad_button(i,verify=None):
            # Keep virtual button pressed until the expected UI transition is observed.
            # Fixed 350 ms sleeps miss pulses on heavily loaded software-rendered CI browsers.
            p.evaluate('(i)=>{window.__pad.buttons[i]={pressed:true,value:1}}',i)
            try:
                if verify is None: p.wait_for_timeout(450)
                else: verify()
            finally:
                p.evaluate('(i)=>{window.__pad.buttons[i]={pressed:false,value:0}}',i)
                p.wait_for_timeout(140)
        pad_button(11,lambda: expect(p.locator('#perspectiveBtn')).to_have_text('3P'))
        pad_button(11,lambda: expect(p.locator('#perspectiveBtn')).to_have_text('1P'))
        pad_button(15,lambda: expect(p.locator('#modalTitle')).to_have_text('Inventario de Daniel'))
        expect(p.locator('.equipment-item')).to_have_count(4)
        expect(p.locator('.equipment-item[aria-pressed=true]')).to_have_count(1)
        p.get_by_role('button',name='Radio portátil',exact=True).click()
        expect(p.locator('.equipment-item[aria-pressed=true]')).to_have_attribute('aria-label','✓ Radio portátil')
        pad_button(1,lambda: expect(p.locator('#modal')).to_be_hidden())
        pad_button(12,lambda: expect(p.locator('#modalTitle')).to_have_text('Mapa del valle'))
        pad_button(1,lambda: expect(p.locator('#modal')).to_be_hidden())
        # Navigate the real deduction UI using only the pad after opening.
        pad_button(8,lambda: expect(p.locator('#modalTitle')).to_have_text('Tablero de deducción'))
        expect(p.locator('.evidence-network')).to_be_visible()
        assert p.evaluate("document.activeElement.tagName") in ('SELECT','BUTTON','INPUT')
        pad_button(13)
        assert p.evaluate("document.activeElement.tagName") in ('SELECT','BUTTON','INPUT')
        pad_button(1,lambda: expect(p.locator('#modal')).to_be_hidden())
        # Analog walk and right-stick view: save via actual game menu.
        go_to(0,60)
        p.evaluate("window.__pad.axes=[0,-1,.4,-.3]")
        try:
            wait_until("Number(document.getElementById('miniMap').dataset.z)<59.7 && Number(document.getElementById('miniMap').dataset.heading)>0",timeout=30000)
        finally:
            p.evaluate("window.__pad.axes=[0,0,0,0]")
        p.wait_for_timeout(300)
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Guardar',exact=True).click()
        assert saved()['player']['z']<59.8, saved()['player']
        assert saved()['player']['heading']>0, saved()['player']
        # Car fixture moves player only; entering, driving, switching and leaving use pad.
        car=saved()['car']
        go_to(car['x'],car['z']+2.5)
        pad_button(3)
        expect(p.locator('#mode')).to_have_text('EN VEHÍCULO')
        p.evaluate("window.__pad.buttons[7]={pressed:true,value:.8}")
        p.wait_for_timeout(1600)
        p.evaluate("window.__pad.buttons[7]={pressed:false,value:0}")
        p.wait_for_timeout(200)
        expect(p.locator('#driveInfo')).to_be_visible()
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Guardar',exact=True).click()
        assert abs(saved()['car']['z']-car['z'])>.15, saved()['car']
        pad_button(11)
        expect(p.locator('#perspectiveBtn')).to_have_text('3P')
        pad_button(11)
        pad_button(3)
        expect(p.locator('#mode')).to_have_text('A PIE')
        p.evaluate('()=>{delete navigator.getGamepads;}')
        p.wait_for_timeout(300)
        if p.locator('#modal').is_visible(): p.get_by_role('button',name='Continuar',exact=True).click()
        # Real Web Audio initialization, mixer persistence and radio controls.
        p.locator('#radioBtn').click()
        expect(p.locator('#modalTitle')).to_have_text('Radio del condado')
        p.get_by_label('Frecuencia').select_option('1')
        expect(p.locator('#modalBody')).to_contain_text('Boletín de las 23:17')
        expect(p.locator('#modalBody')).to_contain_text('Estado del audio: running')
        p.get_by_role('button',name='Escuchar señal de tres pulsos').click()
        p.get_by_label('Frecuencia').select_option('2')
        expect(p.locator('#modalBody')).to_contain_text('Ahora suena:')
        expect(p.locator('#modalBody')).to_contain_text('Estado del audio: running')
        p.get_by_label('Frecuencia').select_option('1')
        p.get_by_role('button',name='Volver',exact=True).click()
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Ajustes',exact=True).click()
        p.get_by_role('slider',name='Música',exact=True).fill('18')
        assert p.evaluate("JSON.parse(localStorage.getItem('blackwater404-audio-v1')).music")==18
        p.get_by_label('Perfil acústico').select_option('night')
        assert p.evaluate("JSON.parse(localStorage.getItem('blackwater404-audio-v1')).profile")=='night'
        p.get_by_label('Perfil acústico').select_option('cinematic')
        p.get_by_role('button',name='Aceptar').click()
        # Optional anomaly via real UI at a known exterior location.
        go_to(-18,24.5,1120)
        expect(p.locator('#phenomenon')).to_contain_text('Huellas sin dueño',timeout=90000)
        go_to(-12,30)
        p.keyboard.press('x')
        expect(p.locator('#modalTitle')).to_have_text('El huésped sin rostro')
        assert 'shadow' in saved()['anomalyLog']
        assert saved()['sanity']<100
        p.get_by_role('button',name='Archivar observación').click()
        # Non-linear discovery: report first, then photo, receipt and tape.
        collect_at(18,-11.5,'report')
        p.keyboard.press('j')
        expect(p.locator('.archive-stats')).to_contain_text('1/5')
        p.get_by_role('button',name='Cuaderno de Daniel').click()
        expect(p.locator('#modalTitle')).to_have_text('Cuaderno de Daniel')
        expect(p.locator('.journal-page')).to_have_count(1)
        p.get_by_role('button',name='Volver',exact=True).click()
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
        go_to(-49,27,1120)
        p.keyboard.press('i')
        expect(p.locator('#mode')).to_have_text('INTERIOR')
        # RC13: traverse the actual doorway from the spawn point, no position fixture.
        def walk_until(key,condition):
            p.keyboard.down(key)
            try:
                wait_until(condition,timeout=90000)
            finally:
                p.keyboard.up(key)
        # Meet a scheduled indoor resident at work using actual keyboard movement.
        walk_until('w',"Number(document.getElementById('miniMap').dataset.z)<2.3")
        walk_until('a',"document.getElementById('prompt').textContent.includes('RUTH VALE')")
        p.keyboard.press('f')
        expect(p.locator('#modalTitle')).to_have_text('Ruth Vale')
        p.get_by_role('button',name='Preguntar por la noche').click()
        assert 'alibi' in saved()['social']['ruth']['topics']
        p.get_by_role('button',name='Escuchar conversación').click()
        expect(p.locator('#modalKicker')).to_have_text('VIDA DEL PUEBLO')
        p.get_by_role('button',name='Volver a preguntas').click()
        p.get_by_role('button',name='Continuar',exact=True).click()
        p.keyboard.press('i')
        expect(p.locator('#mode')).to_have_text('A PIE')
        p.keyboard.press('i')
        expect(p.locator('#mode')).to_have_text('INTERIOR')
        walk_until('a',"document.getElementById('prompt').textContent.includes('INTERRUPTOR')")
        p.keyboard.press('f')
        expect(p.locator('#notification')).to_have_text('Iluminación desconectada')
        p.keyboard.press('f')
        expect(p.locator('#notification')).to_have_text('Iluminación conectada')
        walk_until('a',"Number(document.getElementById('miniMap').dataset.x)<-10.9")
        expect(p.locator('#near')).to_have_text('Almacén de mercancías')
        walk_until('w',"document.getElementById('prompt').textContent.includes('PEDIDO DE NAVIDAD')")
        p.keyboard.press('f')
        expect(p.locator('#modalTitle')).to_have_text('Pedido de Navidad')
        expect(p.locator('#modalKicker')).to_have_text('DETALLE AMBIENTAL')
        p.get_by_role('button',name='Volver',exact=True).click()
        p.keyboard.press('m')
        expect(p.locator('#modalTitle')).to_have_text('Plano interior')
        p.get_by_role('button',name='Volver',exact=True).click()
        # Re-enter from the original door; RC12 evidence route remains intact.
        p.keyboard.press('i')
        expect(p.locator('#mode')).to_have_text('A PIE')
        p.keyboard.press('i')
        expect(p.locator('#mode')).to_have_text('INTERIOR')
        p.keyboard.down('w')
        try:
            wait_until("document.getElementById('prompt').textContent.includes('EXAMINAR MESA')",timeout=90000)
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
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Menú principal').click()
        p.reload()
        p.locator('#continueGame').click()
        expect(p.locator('#modalTitle')).to_have_text('La voz al otro lado')
        assert saved()['ending']=='broadcast'
        p.get_by_role('button',name='Comenzar día 2').click()
        days=[
          [('register',-18,24.5),('census',18,-11.5),('song',18,25)],
          [('depth',90,89),('wire',-83,14.5),('plate',-100,-83.5)],
          [('calendar',75,-3),('dispatch',-49,27),('letter',48,-14)],
          [('memory',47,29),('reel',8,-100),('receipt2',-23,-11)],
          [('roadlog',-23,-11),('evac',18,-11.5),('anchor',75,-3)],
          [('origin',-100,-83.5),('evelyn',90,89),('switch',8,-100)]
        ]
        decisions=['Compartirlos con los habitantes','Examinar la anomalía del lago','Exigir que Voss reconozca lo ocurrido','Escuchar sin responder','Reunir a los vecinos','Transmitir los nombres']
        for day,entries in enumerate(days,2):
            p.get_by_role('button',name='Comenzar investigación').click()
            assert saved()['day']==day
            for id,x,z in entries:
                go_to(x,z)
                p.keyboard.press('f')
                expect(p.locator('#modalKicker')).to_have_text('EVIDENCIA / DÍA '+str(day))
                p.get_by_role('button',name='Archivar evidencia').click()
                assert id in saved()['caseFiles']
            # New campaign requires a grounded dossier reconstruction before the decision.
            expect(p.locator('#modalKicker')).to_have_text('RECONSTRUCCIÓN / DÍA '+str(day))
            solutions=[['Noel Grant','Dos','97-04'],['Aserradero','Lago','Observatorio','17 segundos'],['1979','23:17','Voss','Admite ocultar casos'],['Postal de Mara','Voces mezcladas de ausentes','Parado','La voz puede reproducir recuerdos sin acreditar presencia'],['Antigua sala del aserradero','Tres pulsos','Leerlos en voz alta'],['Medir la anomalía','Conservar los nombres sin confundir voz y presencia','Transmitir una sola vez','Desconectar los ramales simultáneamente']]
            if day==2:
                p.locator('#modalBody summary').click()
                expect(p.locator('#modalBody details')).to_have_attribute('open','')
                expect(p.locator('#modalBody details')).to_contain_text('Registro sin habitación')
                p.locator('#modalBody summary').click()
                p.get_by_role('button',name='Contrastar reconstrucción').click()
                expect(p.locator('.reconstruction-feedback')).to_contain_text('Completa')
                p.get_by_role('button',name='Solicitar pista').click()
                expect(p.locator('.reconstruction-hint')).not_to_be_empty()
            for i,value in enumerate(solutions[day-2]):
                p.locator('.reconstruction select').nth(i).select_option(value)
            if day==2:
                p.locator('.reconstruction select').first.select_option('Isaac Birch')
                p.get_by_role('button',name='Contrastar reconstrucción').click()
                expect(p.locator('.reconstruction-feedback')).to_contain_text('no concuerda')
                p.locator('.reconstruction select').first.select_option('Noel Grant')
            p.get_by_role('button',name='Contrastar reconstrucción').click()
            expect(p.locator('#modalKicker')).to_have_text('CONCLUSIÓN / DÍA '+str(day))
            assert saved()['chapterSolutions'][str(day)]==solutions[day-2]
            p.get_by_role('button',name='Continuar a decisión').click()
            if day==2:
                p.get_by_role('button',name='Seguir investigando').click()
                go_to(-18,24.5)
                # Continuing a completed daily case restores its decision dialog.
                expect(p.locator('#modalKicker')).to_have_text('DECISIÓN / DÍA 2')
                p.get_by_role('button',name='Seguir investigando').click()
                p.keyboard.press('i')
                expect(p.locator('#mode')).to_have_text('INTERIOR')
                p.keyboard.down('w')
                try:
                    wait_until("document.getElementById('prompt').textContent.includes('EXAMINAR MESA')",timeout=90000)
                finally:
                    p.keyboard.up('w')
                p.keyboard.press('f')
                expect(p.locator('#modalKicker')).to_have_text('ARCHIVO OCULTO')
                p.get_by_role('button',name='Archivar hallazgo').click()
                assert 'key' in saved()['secrets']
                p.keyboard.press('i')
                p.keyboard.press('u')
                expect(p.locator('#modalTitle')).to_have_text('Archivo de los olvidados')
                expect(p.locator('#modalBody')).to_contain_text('1/12')
                p.get_by_role('button',name='Volver',exact=True).click()
                p.keyboard.press('c')
                p.get_by_role('button',name='Continuar capítulo').click()
            p.get_by_role('button',name=decisions[day-2]).click()
            if day<7:
                p.get_by_role('button',name='Comenzar día '+str(day+1)).click()
            else:
                expect(p.locator('#modalTitle')).to_have_text('Los nombres permanecen')
                assert saved()['campaignEnding']=='memory'
                expect(p.locator('.day-timeline [data-state=done]')).to_have_count(7)
                expect(p.locator('.archive-stats')).to_contain_text('18/18')
                p.get_by_role('button',name='Créditos',exact=True).click()
                expect(p.locator('#modalKicker')).to_have_text('CRÉDITOS / ARCHIVO 404')
                p.get_by_role('button',name='Volver',exact=True).click()
                expect(p.locator('#modalTitle')).to_have_text('Los nombres permanecen')
        assert len(saved()['caseFiles'])==18
        # The installed service worker must serve a real offline reload.
        p.evaluate('navigator.serviceWorker.ready')
        wait_until('navigator.serviceWorker.controller !== null')
        p.context.set_offline(True)
        p.reload(wait_until='domcontentloaded')
        p.locator('#continueGame').click()
        expect(p.locator('#modalTitle')).to_have_text('Los nombres permanecen')
        assert saved()['campaignEnding']=='memory'
        p.context.set_offline(False)
        # Recovery/import/export are actual UI paths; no external service.
        p.get_by_role('button',name='Seguir explorando').click()
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Guardar',exact=True).click()
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Copias de seguridad').click()
        expect(p.locator('#modalTitle')).to_have_text('Copias de seguridad')
        expect(p.locator('#modalBody')).to_contain_text('Manual: Día 7')
        with p.expect_download() as downloaded:
            p.get_by_role('button',name='Exportar partida JSON').click()
        assert downloaded.value.suggested_filename=='blackwater-falls-404-save.json'
        raw=json.dumps(saved()).encode()
        p.locator('input[type=file]').set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{}'})
        expect(p.locator('#modalBody')).to_contain_text('Archivo inválido')
        assert saved()['campaignEnding']=='memory'
        p.locator('input[type=file]').set_input_files({'name':'valid.json','mimeType':'application/json','buffer':raw})
        expect(p.locator('#modalTitle')).to_have_text('¿Restaurar esta partida?')
        p.get_by_role('button',name='Restaurar partida').click()
        expect(p.locator('#modalTitle')).to_have_text('Los nombres permanecen')
        assert saved()['campaignEnding']=='memory'
        # Corrupt primary only; reload must recover the previous valid state.
        p.get_by_role('button',name='Seguir explorando').click()
        p.locator('#pauseBtn').click()
        p.get_by_role('button',name='Menú principal').click()
        p.evaluate("localStorage.setItem('blackwater404-backup-v1',localStorage.getItem('blackwater404-save-v1'));localStorage.setItem('blackwater404-save-v1','{broken')")
        p.reload(wait_until='domcontentloaded')
        p.locator('#continueGame').click()
        expect(p.locator('#modalTitle')).to_have_text('Los nombres permanecen')
        assert saved()['campaignEnding']=='memory'
        assert not errors, errors
        print('PASS: HTTP browser, nonlinear investigation, menu save protection, board wrong/right hypotheses, real interior movement, secondary archive, ending and persistence.')
        browser.close()
finally:
    server.shutdown()
    server.server_close()
