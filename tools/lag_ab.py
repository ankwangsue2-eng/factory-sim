#!/usr/bin/env python3
"""렉 고침을 끈 것과 켠 것을 한 창에서 번갈아 재어 견줌(깃허브 컴퓨터는 그때그때 빠르기가 두 배씩 달라 따로 재면 못 견줌): python3 tools/lag_ab.py <나올 폴더> <층|외부…>
한 장씩 1/60초 걸음으로 끔 40장·켬 40장을 R번 되풀이(바꾼 뒤 8장은 버림). 자리마다 가운데·늦은 5% ms 와 배수.  환경: PORT, R=6, PC=1, W·H·DPR, AT=시작 분"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);E=os.environ.get;port=E('PORT','8977');RR=int(E('R','6'))
SET=open(os.path.join(os.path.dirname(__file__),'lag_table.py')).read().split("SET=r'''")[1].split("'''")[0]
RUN=r"""async([q,turn,rounds])=>{const L=LAG,D={끔:[],켬:[]};L.on=1;paused=false;if(q){finishInertia();armed=false;view=-2;setPose(q);dirty=true}
 const one=()=>{if(turn){angle+=.01;dirty=true}const now=last=(L.now??=performance.now());L.now+=1000/60;const s=performance.now();tick(L.now);return performance.now()-s}
 const wait=async()=>{for(let i=0;i<900;i++){L.calls=0;one();if(L.calls&&!GPU46.busy)break;await new Promise(r=>setTimeout(r,60))}}
 for(let r=0;r<rounds;r++)for(const k of r&1?['켬','끔']:['끔','켬']){globalThis.ANS_LAG47=k==='켬';await wait();for(let i=0;i<48;i++){L.calls=0;const ms=one();if(i>=8&&L.calls)D[k].push(ms);if(i%8===7)await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)})}}
 L.on=0;paused=true;globalThis.ANS_LAG47=undefined;const o={};for(const k in D){const s=D[k].sort((a,b)=>a-b),q=p=>+s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(1);o[k]=[q(.5),q(.95),+(s.reduce((a,b)=>a+b)/s.length).toFixed(1),s.length]}o.박자=Lag47.beat.k;return o}"""
res={}
with sync_playwright() as w:
  for f in sys.argv[2:]:
    b=w.chromium.launch(**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
    c=b.new_context(viewport={'width':int(E('W','384')),'height':int(E('H','832'))},device_scale_factor=float(E('DPR','2.8')),**({} if E('PC') else dict(is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 15; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')))
    p=c.new_page();p.set_default_timeout(900000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&carfine=1&seed=7&at='+E('AT','780'),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if f!='외부':p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',f)
    p.evaluate('async()=>{for(let i=0;i<900&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(12000)
    p.evaluate(SET);p.evaluate('()=>LAG.wire()');q0=p.evaluate('()=>readPose()');mid=list(q0);mid[5]*=.45
    near=p.evaluate("q=>{const n=q.slice();n[5]=Math.min(q[5]*.2,14);const a=(window.People6?.live?.sim?.active||[]).filter(a=>a.role==='guest');if(lower&&a.length){let b=a[0],m=-1;for(const p of a){const k=a.filter(o=>Math.hypot(o.x-p.x,o.y-p.y)<5).length;if(k>m){m=k;b=p}}n[0]=b.x;n[2]=b.y}return n}",q0)
    for name,q in (('넓게',q0),('중간',mid),('가까이',near)):
      for turn in (0,1):
        r=p.evaluate(RUN,[q,bool(turn),RR]);A,B=r['끔'],r['켬'];res[f'{f} {name}{turn}']=r
        print(f"{f} {name} {'돌리기' if turn else '가만'}: 끔 {A[0]}/{A[1]} → 켬 {B[0]}/{B[1]} ms (가운데/늦은5%) · {A[0]/B[0]:.2f}배 · 늦은 것 {A[1]/B[1]:.2f}배 · 박자 {r['박자']}",flush=True)
    print(f,er[:3],flush=True);b.close()
json.dump(res,open(f"{out}/견줌_{'_'.join(sys.argv[2:])}{E('TAG','')}.json",'w'),ensure_ascii=False)
