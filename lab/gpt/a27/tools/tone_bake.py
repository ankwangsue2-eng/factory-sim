"""폰 색 지킴이용 그림 굽기 (2026-12-22). 그리는 코드(building.js 등)가 바뀌면 다시 돌린다.
쓰기:  python3 tools/tone_bake.py [층 …]      예) python3 tools/tone_bake.py            → 바깥만
                                                  python3 tools/tone_bake.py B1 1F 7F  → 바깥 + 적은 층(층마다 브라우저 하나씩)
하는 일: 헤드리스 크롬(폰 흉내)으로 실제 페이지를 열어, 그래픽카드로 올라가는 캔버스를 모두 뽑고(지문 포함)
        밝은 칠이 있고 글자가 없는 것만 tone/*.webp 로 굽고 tone/list.js 를 새로 씀. 목록 전체는 화면에 찍음."""
import base64,functools,http.server,io,json,re,sys,threading
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent.parent;OUT=HERE/'tone'
CHROME='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
MAXB=int(6e6) # 폰은 바깥 그림만 미리 받고 층 그림은 그 층에 들어갈 때 받으므로, 전체 용량이 커져도 첫 화면은 그대로(2 MB일 때 14층 돌바닥이 빠졌음)
HOOK='''window.__got=new Map();window.__where='out';window.__toneBake=(c,k)=>{if(!k)return;const s=c._tn,u=c.toDataURL('image/png');const q=__got.get(k);
 if(q){if(q.u!==u)q.clash=true;return}__got.set(k,{k,u,text:s.text,odd:s.odd,n:s.n,where:__where,w:c.width,h:c.height})}'''
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
def main(floors):
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(HERE.parent)))
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 got={}
 with sync_playwright() as w:
  for k in floors or [None]:
   b=w.chromium.launch(executable_path=CHROME,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
   try:
    p=b.new_page(viewport={'width':390,'height':844},user_agent=UA,has_touch=True,is_mobile=True)
    p.on('pageerror',lambda e:print('JS 오류',str(e)[:300]))
    p.add_init_script(HOOK)
    p.goto(f'http://127.0.0.1:{srv.server_port}/{HERE.name}/index.html?tone=bake',wait_until='domcontentloaded',timeout=120000)
    if not p.evaluate('async()=>!!(await window.ready)'):raise SystemExit('첫 화면 실패')
    for d in (1,2,0):p.evaluate('d=>setDay(d)',d);p.wait_for_timeout(1500)
    if k:
     p.evaluate('k=>{__where=k}',k);p.evaluate('async k=>{await enterFloor(k)}',k);p.wait_for_timeout(3000)
    for q in p.evaluate('()=>[...__got.values()]'):
     o=got.get(q['k'])
     if o:
      if o['u']!=q['u']:o['clash']=True
      if q['where']!=o['where']:o['where']='out' if 'out' in (o['where'],q['where']) else o['where']+','+q['where']
     else:got[q['k']]=q
   except Exception as e:print(k,'실패',str(e)[:300])
   finally:b.close()
 lst,total,rows={},0,[]
 def read(q):
  im=Image.open(io.BytesIO(base64.b64decode(q['u'].split(',')[1]))).convert('RGBA');a=np.asarray(im).astype(int)
  lum=(a[...,:3]*[.2126,.7152,.0722]).sum(-1);return im,a,a[...,3],float(((lum>115)&(a[...,3]>100)).mean())
 for q in got.values():q['bright']=read(q)[3]
 # 순서: 바깥 → 밝은 바닥(밝은 넓이 큰 것) → 나머지. 용량(MAXB)이 차면 뒤엣것은 빠짐
 for q in sorted(got.values(),key=lambda q:(q['where']!='out',-round(q['bright'],1),q['w']*q['h'],q['k'])):
  im,a,al,bright=read(q)
  opaque=al.min()==255
  why='글자' if q['text'] else '모름' if q['odd'] else '지문겹침' if q.get('clash') else '어두움' if bright<.03 else ''
  size=0
  if not why:
   src=im.convert('RGB') if opaque else im
   best=io.BytesIO();src.save(best,'WEBP',lossless=True,quality=100,method=6,exact=True);best=best.getvalue()
   if opaque and len(best)>40000:# 큰 것은 눈에 안 보이는 만큼만 줄임
    for ql in (82,90,95,98):
     t=io.BytesIO();src.save(t,'WEBP',quality=ql,method=6)
     d=np.abs(np.asarray(Image.open(t).convert('RGB')).astype(int)-a[...,:3])
     if d.mean()<1.2 and np.percentile(d,99.5)<=6:
      if t.tell()<len(best):best=t.getvalue()
      break
   size=len(best)
   if total+size>MAXB:why='용량'
   else:
    total+=size;f=q['k']+'.webp';lst[q['k']]={'f':f,'b':best}
    if q['where']=='out':lst[q['k']]['out']=1
  rows.append((q['where'],q['k'],q['n'],round(bright,2),why or '구움',size))
 for r in rows:print(*r,sep='\t')
 for f in OUT.glob('*.webp'):f.unlink()
 for v in lst.values():(OUT/v['f']).write_bytes(v.pop('b'))
 (OUT/'list.js').write_text('window.TONE26_LIST='+json.dumps(lst,separators=(',',':'))+'\n')
 idx=HERE/'index.html';t=idx.read_bytes().decode()
 t2=re.sub(r'tone/list\.js\?v=(\d+)',lambda m:f'tone/list.js?v={int(m[1])+1}',t);idx.write_bytes(t2.encode())
 print('구운 그림',len(lst),'장',round(total/1024),'KB')
main(sys.argv[1:])
