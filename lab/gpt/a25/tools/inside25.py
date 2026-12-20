from pathlib import Path
import os,sys,base64,json,math
from playwright.sync_api import sync_playwright
import http.server,threading
D=Path(__file__).resolve().parent
A=D.parent
K='16F'
ERR=[]
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
class Srv(http.server.ThreadingHTTPServer):request_queue_size=64
if __name__=='__main__':
 old=sys.argv[:];sys.argv=['inside_model24.py',K]
 def recipe(name,end):
  f=D/name;env={'__file__':str(f)}
  exec(f.read_text(encoding='utf8').split(end)[0],env);return env
 mod=recipe('inside_model24.py','with sync_playwright() as w:')
 lay=recipe('inside_bake24.py','errs=[]')
 sys.argv=old
 os.chdir(A);srv=Srv(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
 with sync_playwright() as w:
  browser=w.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  def fresh():
   p=browser.new_page(viewport={'width':800,'height':600})
   p.on('pageerror',lambda e:ERR.append(str(e)))
   p.goto('http://127.0.0.1:%d/index.html?debug=1'%srv.server_port,wait_until='domcontentloaded',timeout=160000)
   p.evaluate('async()=>{await window.ready;paused=true;armed=false;view=-2;follow=null}')
   return p
  p=fresh()
  # Use the live 16F mesh. Refit view to the entire floor, preserve all instances.
  pre='q.render(9.91,true);'
  setup=pre+'''q.C.deck25.hidePeople(true);const a25cam=new T.OrthographicCamera(-58,58,48,-48,.1,198);
  a25cam.position.set(300,122,-49);a25cam.up.set(0,0,-1);a25cam.lookAt(300,68,-49);a25cam.updateMatrixWorld();
  q.C.deck25.view(a25cam,82);'''
  code=mod['JS'].replace(pre,setup).replace('if(!m||m.transparent','if(!m||m.uniforms?.period && m.transparent||m.transparent').replace('t<tris;', 't<Math.min(tris,g.drawRange.count/3);')
  code=code.replace('const base=new T.Color(m.color||0xffffff);','const base=new T.Color(m.color||(m.defines?.SLAB?0xcebaa1:0xffffff));')
  r=p.evaluate(code,[K,.04,mod['RINGS'],16]);data=base64.b64decode(r.pop('b64'))
  print('mesh',r,len(data),flush=True);assert r['tris']>20000 and not ERR,ERR
  h,rise,polys=lay['P'][K][:3]
  seg=lay['segs'](polys)
  out=A/'packs'
  old=json.loads((out/'inside-16F.json').read_text())
  assert len(seg)==len(old['segs'])
  rr=p.evaluate(lay['JS'].replace(pre,setup),[K,h,seg,old['W'],old['Hp'],old['px'],old['H']])
  assert [s[6:]for s in old['segs']]==rr['lay']
  buf=base64.b64decode(rr['img']);assert buf[:4]==b'RIFF' and not ERR,ERR
  print('atlas',len(seg),len(buf),flush=True)
  (out/'inside-16F.bin').write_bytes(data)
  (out/'inside-16F.webp').write_bytes(buf)
  browser.close()
 srv.shutdown()

