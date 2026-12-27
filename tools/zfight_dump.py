#!/usr/bin/env python3
"""번쩍임(깊이 싸움) 검사용 덤프: 층마다 화면이 실제로 그린 세모를 세계 좌표로 모음(tools/zfight_dump.js) → node tools/zfight_check.cjs 가 겹친 면을 찾음.
쓰기: python3 tools/zfight_dump.py <저장 폴더> 6F 1F B1 밖 …   (층마다 크롬을 새로 띄움 = 메모리 아낌. 층당 60~200 MB, 다 쓰면 지울 것)
      --검사 를 붙이면 층마다 바로 검사해 <폴더>/<층>.json 만 남기고 덤프는 지움
      ZF_AREA=0.002 = 문짝 이음 줄처럼 가는 것까지 셈
      node --max-old-space-size=2500 tools/zfight_check.cjs <저장 폴더>/z_6F_*.bin --json 6F.json"""
import glob,http.server,json,os,re,subprocess,sys,threading
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));CHK='--검사' in sys.argv;sys.argv=[a for a in sys.argv if a!='--검사'];ROOT=os.path.join(D,'../lab/gpt');OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
H={'1F':0,'2F':6,'3F':12,'4F':17,'5F':21.5,'6F':26,'7F':30.5,'8F':34.7,'9F':38.9,'10F':43.1,'11F':47.3,'12F':51.5,'13F':55.7,'14F':59.9,'15F':64.1,'16F':68.3,'17F':72.5}
class S(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a):super().__init__(*a,directory=ROOT)
  def do_POST(s):
    n=int(s.headers['Content-Length'])
    with open(os.path.join(OUT,os.path.basename(s.path)),'wb') as f:
      while n>0:b=s.rfile.read(min(n,1<<20));f.write(b);n-=len(b)
    s.send_response(200);s.send_header('Content-Length','0');s.end_headers()
  def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),S);threading.Thread(target=srv.serve_forever,daemon=True).start()
A=f'http://127.0.0.1:{srv.server_port}/a26/index.html';JS=open(D+'/zfight_dump.js',encoding='utf8').read()
def keep(r): # 올린 뒤 비우는 꼭짓점을 남겨 둠
  x=r.fetch();r.fulfill(response=x,body=x.text().replace('onUpload(t){return this.onUploadCallback=t,this}','onUpload(t){return this}'))
def poses(f):
  k='out' if f=='밖' else f;h=H.get(f,0)
  if f=='밖':L=[(300,0,-20,60),(300,0,30,60),(262,0,0,60),(340,0,0,60),(300,0,-75,70),(300,80,-20,70),(300,40,-20,70),(300,0,-20,220)];return [{'name':f'z_{k}_{i}.bin','pose':[x,y,z,.4 if i%2 else 3.5,.9,s]} for i,(x,y,z,s) in enumerate(L)]
  xs,zs,s=((255,300,345),(-70,-15,40),60) if f in('B2','B3','B4','B5') else ((282,320),(-45,-5),52)
  return [{'name':f'z_{k}_{i}.bin','pose':[x,h,z,.45 if i%2 else 3.6,1.0,s]} for i,(x,z) in enumerate((x,z) for x in xs for z in zs)]
with sync_playwright() as w:
  for f in sys.argv[2:]:
    b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':300,'height':300});p.set_default_timeout(400000);p.on('pageerror',lambda e:print('오류',str(e)[:300],flush=True))
    p.route(re.compile(r'index\.html'),keep);p.goto(A,wait_until='domcontentloaded');p.evaluate('async()=>{await window.ready;paused=true}')
    if f!='밖':p.evaluate("async k=>{await enterFloor(k);await new Promise(r=>setTimeout(r,2500));paused=true}",f)
    print(f,'맞닿은 면 떼기[상자, 면, 벽면, 옮긴 면, ms]',p.evaluate('()=>globalThis.FLUSH26?.log||null'),flush=True);r=p.evaluate(JS,{'poses':poses(f),'org':[300,H.get(f,0),-20]});print(f,json.dumps(r,ensure_ascii=False)[:1500],flush=True);b.close()
    if CHK:
      k='out' if f=='밖' else f;L=sorted(glob.glob(f'{OUT}/z_{k}_*.bin'));c=subprocess.run(['node','--max-old-space-size=6000',D+'/zfight_check.cjs',*L,*(['--넓이',os.environ['ZF_AREA']] if os.environ.get('ZF_AREA') else []),'--json',f'{OUT}/{f}.json'],capture_output=True,text=True);print(c.stdout.strip()[-200:],c.stderr[-300:] if c.returncode>1 or not c.stdout else '',flush=True)
      for q in L:os.remove(q)
