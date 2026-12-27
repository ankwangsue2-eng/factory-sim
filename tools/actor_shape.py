#!/usr/bin/env python3
"""사람 물체의 속성 꼴이 몇 가지인가(많으면 브라우저가 사람마다 느린 길로 계산함): python3 tools/actor_shape.py <나올 폴더> <층|외부…>  (PORT, N=60 장)
그려지는 사람(건물 밖·차 안·영화관 포함)과 층 사람 전부의 속성 이름을 모음. 꼴 = 속성 이름이 붙은 차례. 층마다 LIMIT(기본 12) 가지를 넘으면 실패."""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);E=os.environ.get;port=E('PORT','8977');ALL={};bad=0
RUN='''async n=>{const A=new Map(),fin=ANSArm41.finish;ANSArm41.finish=function(b,l,...v){for(const a of l||[])if(a)A.set(a,b.mesh?.name||'?');return fin.call(this,b,l,...v)}
 for(let i=0;i<n;i++){(lower?drawB5:draw)(.2);if(i%10===9)await new Promise(r=>setTimeout(r,30))}ANSArm41.finish=fin;for(const a of window.People6?.live?.sim?.roster||[])if(!A.has(a))A.set(a,'층 명단')
 const K={},S={};for(const [a,w] of A){const k=Object.keys(a);for(const x of k)K[x]=(K[x]||0)+1;const s=k.join();(S[s]??=[0,w,a.id])[0]++}
 return {people:A.size,keys:K,shapes:Object.entries(S).map(([k,v])=>[...v,k.split(',').length,k.startsWith('id,todo,role')&&k.includes(',mat6,')?'':k.slice(0,60)]).sort((a,b)=>b[0]-a[0])}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':412,'height':915});p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+E('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    p.evaluate('async k=>{const r=k==="외부"||await enterFloor(k);paused=true;return !!r}',f);p.wait_for_timeout(4000)
    p.evaluate("()=>{const G=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])G[n]=function(){}}")
    r=p.evaluate(RUN,int(E('N','60')));p.close()
    for k,v in r['keys'].items():ALL[k]=ALL.get(k,0)+v
    n=len(r['shapes']);bad+=n>int(E('LIMIT','12'));print(f,'사람',r['people'],'꼴 가짓수',n,'이름 수',len(r['keys']),r['shapes'][:14],er[:2],flush=True)
  b.close()
json.dump(ALL,open(f"{out}/이름_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False)
print('꼴이 너무 많은 층',bad);sys.exit(0 if E('SOFT') else bad>0)
