
"""Full seven-day standard virtual-gamepad route. Exterior travel fixtures only;
all menu selections, evidence collection, deduction values and decisions are pad inputs."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json

root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  p=browser.new_page(viewport={'width':1280,'height':800})
  p.set_default_timeout(30000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.add_init_script("""()=>{window.__pad={id:'Xbox virtual',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.__pad]});localStorage.setItem('blackwater404-display-v1',JSON.stringify({quality:'low'}));}""")
  p.goto(f'http://127.0.0.1:{server.server_port}/')
  expect(p.locator('#newGame')).to_be_visible()
  def state(): return p.evaluate("JSON.parse(localStorage.getItem('blackwater404-save-v1'))")
  def tap(i):
   p.evaluate("""async i=>{const frame=()=>new Promise(r=>requestAnimationFrame(r));window.__pad.buttons[i]={pressed:true,value:1};await frame();await frame();window.__pad.buttons[i]={pressed:false,value:0};await frame();await frame();}""",i)
  def focus(target):
   expect(target).to_be_visible()
   for _ in range(80):
    if target.evaluate('(el)=>el===document.activeElement'): return
    tap(13)
   raise AssertionError('Pad could not reach '+str(target))
  def choose(name,menu=False):
   root=p.locator('#start' if menu else '#modal')
   target=root.get_by_role('button',name=name,exact=not menu)
   focus(target)
   tap(0)
  tap(0)
  expect(p.locator('#hud')).to_be_visible()
  def go_to(x,z):
   tap(9)
   expect(p.locator('#modalTitle')).to_have_text('Investigación en pausa')
   choose('Menú principal')
   expect(p.locator('#start')).to_be_visible()
   p.evaluate("""([x,z])=>{const key='blackwater404-save-v1';const s=JSON.parse(localStorage.getItem(key));s.player={x,z,heading:0};s.driving=false;localStorage.setItem(key,JSON.stringify(s));}""",[x,z])
   choose('CONTINUAR',True)
   expect(p.locator('#hud')).to_be_visible()
   assert state()['player']['x']==x and state()['player']['z']==z
  for x,z,id in [(18,-11.5,'report'),(-83,14.5,'photo'),(18,25,'receipt'),(-18,24.5,'tape')]:
   go_to(x,z)
   tap(0)
   expect(p.locator('#modalKicker')).to_have_text('EVIDENCIA INCORPORADA')
   choose('Archivar evidencia')
   assert id in state()['clues']
  expect(p.locator('#modalTitle')).to_have_text('Tablero de deducción')
  def select_value(target,value):
   focus(target)
   index=target.evaluate('(el,v)=>Array.from(el.options).findIndex(o=>o.value===v)',value)
   assert index>=0,value
   for _ in range(20):
    if target.input_value()==value:return
    current=target.evaluate('el=>el.selectedIndex')
    tap(15 if current<index else 14)
   raise AssertionError('Pad select failed '+value)
  for i,ids in [(0,('tape','receipt','0')),(1,('report','photo','1'))]:
   card=p.locator('.deduction').nth(i)
   sels=card.locator('select')
   for k,val in enumerate(ids):select_value(sels.nth(k),val)
   focus(card.get_by_role('button',name='Contrastar'))
   tap(0)
  assert state()['deductions']==['time','source']
  tap(1)
  expect(p.locator('#modal')).to_be_hidden()
  go_to(8,-100)
  tap(0)
  expect(p.locator('#modalKicker')).to_have_text('EVIDENCIA INCORPORADA')
  choose('Archivar evidencia')
  choose('Responder a la señal')
  choose('Comenzar día 2')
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
   choose('Comenzar investigación')
   assert state()['day']==day
   for id,x,z in entries:
    go_to(x,z)
    tap(0)
    expect(p.locator('#modalKicker')).to_have_text('EVIDENCIA / DÍA '+str(day))
    choose('Archivar evidencia')
    assert id in state()['caseFiles']
   choose(decisions[day-2])
   if day<7: choose('Comenzar día '+str(day+1))
  expect(p.locator('#modalTitle')).to_have_text('Los nombres permanecen')
  assert state()['campaignEnding']=='memory'
  assert len(state()['caseFiles'])==18
  assert not errors,errors
  print('PASS: virtual gamepad drove all seven chapter menus, clue collection, deduction selectors and a final ending; travel coordinates were fixtures.')
  browser.close()
finally:
 server.shutdown()
 server.server_close()
