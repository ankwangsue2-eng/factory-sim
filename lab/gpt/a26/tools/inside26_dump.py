"""inside26_dump.py <층…> : 층 모형 뽑기(브라우저). 줄 서는 명령이 있으면 CUE='bash /tmp/mg/cue.sh wt_G /tmp/gl' 처럼 줌."""
import sys,json,os,http.server,threading,urllib.parse,subprocess,tempfile,time
from pathlib import Path
A=Path(__file__).resolve().parent.parent;OUT=Path(os.environ.get('INSIDE_TMP','/tmp/inside26'));OUT.mkdir(parents=True,exist_ok=True)
class H(http.server.BaseHTTPRequestHandler):
 def log_message(s,*a):pass
 def head(s,n=0):s.send_response(200);s.send_header('Access-Control-Allow-Origin','*');s.send_header('Content-Length',str(n));s.end_headers()
 def do_POST(s):
  n=int(s.headers['Content-Length']);p=OUT/urllib.parse.unquote(s.path).lstrip('/');p.parent.mkdir(parents=True,exist_ok=True)
  with open(p,'wb') as f:
   while n>0:b=s.rfile.read(min(n,1<<20));f.write(b);n-=len(b)
  s.head()
def plans():
 s=(A/'index.html').read_text(encoding='utf8');i=s.index('const plans={"7F"')+12;return json.JSONDecoder().raw_decode(s[i:])[0]
def rings(k):
 if k=='1F':return []
 if k in COURT:return court(k)
 if k=='4F':return yard4()
 if k in('14F','15F'):import inside26;return [inside26.survey(k)[1]]
 return [r for poly in plans()[k][2] for r in poly]
COURT=('8F','9F','10F');OPEN=COURT+('4F',) # 바깥은 돌벽, 중정 쪽만 뚫린 층
WELLS=[[61.1,32.7,64.9,45.9],[15.1,32.7,18.9,45.9]] # 에스컬레이터 구멍(동·서) — 위아래 층이 이어져 보임
def court(k):
 """바닥판 둘(동·서) + 북쪽 복도 다리. 중정을 가로지르는 다리는 겉 모형이 가짐"""
 import re
 s=(A/f'packs/floor-{k}.js').read_text(encoding='utf8');d=json.JSONDecoder().raw_decode(s[re.search(r'sectionFloors12\[\d+\]=',s).end():])[0];return d['plate']+d['bridges'][:1]
def yard4():
 """4층 마당 문 두 곳(중정 y 17) 안쪽: 중정 곡선 ~ 7.5 m 안"""
 I=[q[:2] for q in curve()['inner']];E=sorted([q for q in I if q[0]>50 and 9<q[1]<27],key=lambda q:q[1]);W=sorted([q for q in I if q[0]<30 and 9<q[1]<27],key=lambda q:q[1])
 return [E+[[67.5,E[-1][1]],[67.5,E[0][1]]],W+[[12.5,W[-1][1]],[12.5,W[0][1]]]]
def curve():
 s=(A/'index.html').read_text(encoding='utf8');i=s.index('window.JYP_DATA=')+16;return json.JSONDecoder().raw_decode(s[i:])[0]
TILES={'4F':[18],'7F':[3,33,63],'8F':[23,56],'9F':[30,58],'10F':[36,60],'11F':[45,68],'14F':[64],'15F':[66],'16F':[66],'17F':[66],'1F':[2]} # 자세 가운데 y(도면) — 한 번에 앞뒤 35 m 담김
# 아직 받는 중인 그림·자료 수(그림이 덜 온 채로 뽑으면 간판·차림표가 빠지거나 엉뚱한 무늬가 구워짐, 12/28 7·9·10층)
BUSY="""(()=>{let n=0;window.BUSY26=()=>n;const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){n++;let on=true;const z=()=>{if(on){on=false;n--}};this.addEventListener('load',z,{once:true});this.addEventListener('error',z,{once:true});setTimeout(z,60000);d.set.call(this,v)}})
for(const k of ['fetch','createImageBitmap']){const f=window[k];window[k]=function(...a){n++;const r=f.apply(this,a);r.then(()=>n--,()=>n--);return r}}})()"""
# 층 보기는 지금 보는 쪽에서 등진 벽면을 안 그림 → 남쪽에서만 뽑으면 서·북쪽을 보는 벽면·마감이 빠져 밖에서 민 벽으로 보였음(7층 서쪽 창 나무 벽, 12/28) → 북·동·서에서도 한 번씩
def turns(k):
 T=TILES[k]
 return T if k in('1F','4F') else T+[[y,300,3.1416] for y in T]+[[y,x,a] for a in(1.5708,-1.5708) for y in((20,58) if len(T)>1 else (64,)) for x in(282,318)]
def run(js,calls):
 """화면 안 명령 js(파일)를 calls=[(이름,인자)…] 순서로 실행(브라우저 한 번). 인자 안의 None = 결과 받는 주소"""
 class H1(H):
  def do_GET(s):b=js.read_bytes();s.head(len(b));s.wfile.write(b)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H1);threading.Thread(target=srv.serve_forever,daemon=True).start();port=f'http://127.0.0.1:{srv.server_port}'
 code=lambda a:'async()=>{const s=(await(await fetch("'+port+'/js")).text()).replace(/^\\/\\/.*\\n/,"");return await(0,eval)("("+s+")")('+json.dumps([port if x is None else x for x in a])+')}'
 if os.environ.get('CUE'):
  j=tempfile.NamedTemporaryFile('w',suffix='.json',delete=False);json.dump([{'name':n,'day':0,'js':code(a),'noshot':True,'wait':10} for n,a in calls],j);j.close();subprocess.run(os.environ['CUE'].split()+[j.name]);return
 from playwright.sync_api import sync_playwright
 import functools
 class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
 w2=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(A.parent)));threading.Thread(target=w2.serve_forever,daemon=True).start()
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME','/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for n,a in calls:
   p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(600000);p.add_init_script(BUSY);p.goto(f'http://127.0.0.1:{w2.server_port}/{A.name}/index.html{os.environ.get("INSIDE_QUERY","")}',wait_until='domcontentloaded');p.evaluate('async()=>{await window.ready;setDay(0)}');print(n,p.evaluate(code(a)));p.close()
  b.close()
def dump(floors):
 P=plans();calls=[];t=time.time()
 for k in floors:
  (OUT/k).mkdir(parents=True,exist_ok=True)
  for f in (OUT/k).glob('*'):f.unlink()
  box=[18,-13,62,16] if k=='1F' else [54,8,68.5,28,11.5,8,26,28] if k=='4F' else []
  calls.append(('inside_'+k,[k,rings(k),17,box,-1,-13,81,79,24,turns(k),True,None,k]))
 for k in floors: # 뽑는 순간의 진열 지문 → 구워 담을 때 tools/inside_stamp.json 에 적힘
  if not k.startswith('cafe'):subprocess.run(['node',str(A.parents[2]/'tools/inside_fresh_check.cjs'),'--지문',k,str(OUT/k/'stamp.json')],check=True)
 run(A/'tools/inside26.js',calls)
 for k in floors:print(k,'뽑기','됨' if (OUT/k/'info.json').exists() else '안 됨',round(time.time()-t),'초',flush=True)
if __name__=='__main__':dump(sys.argv[1:])
