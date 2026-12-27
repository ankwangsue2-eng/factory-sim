#!/usr/bin/env python3
"""층을 가만히 켜 둔 동안 한 장마다 계산(CPU)이 어디로 가는지: python3 tools/cpu_prof.py <나올 폴더> <층…>   (Q=&still46=0 처럼 주소 덧붙임, TAG=이름, SEC=재는 초)
함수마다 [제 시간, 밑의 함수까지 더한 시간]을 한 장당 밀리초로. 소프트웨어 그래픽이라 초당 장수는 믿지 말고, 함수끼리 견주는 데만 씀"""
import sys,os,json
from collections import defaultdict
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');sec=float(os.environ.get('SEC','12'));tag=os.environ.get('TAG','');res={}
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=float(os.environ.get('DPR','1')));p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(2000)
    p.evaluate('async k=>!!(await enterFloor(k))',f)
    p.evaluate('async()=>{for(let i=0,ok=0;i<120&&ok<4;i++){await new Promise(q=>setTimeout(q,800));ok=!Mesh45.waiting&&!window.FloorPerf37?.stats?.pending?ok+1:0}}')
    c=p.context.new_cdp_session(p);c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':500})
    p.evaluate('()=>{window.__n=0;const d=drawB5;drawB5=function(x){window.__n++;return d(x)}}')
    c.send('Profiler.start');p.wait_for_timeout(int(sec*1000));q=c.send('Profiler.stop')['profile'];n=max(1,p.evaluate('window.__n'))
    N={x['id']:x for x in q['nodes']};par={k:x['id'] for x in q['nodes'] for k in x.get('children',[])};S=defaultdict(float);I=defaultdict(float);self_=defaultdict(float)
    for i,d in zip(q['samples'],q['timeDeltas']):self_[i]+=d/1000
    nm=lambda x:(x['callFrame']['functionName'] or '(이름 없음)')+' '+x['callFrame']['url'].split('/')[-1].split('?')[0]+':'+str(x['callFrame']['lineNumber']+1)
    for i,t in self_.items():
      S[nm(N[i])]+=t;seen=set();j=i
      while j is not None:
        k=nm(N[j])
        if k not in seen:seen.add(k);I[k]+=t
        j=par.get(j)
    st=p.evaluate("()=>[$('status').textContent,window.FloorPerf37?.stats,window.Still46?.stats]")
    r=dict(장=n,초=sec,상태=st,제시간=sorted(((round(v/n,2),k) for k,v in S.items()),reverse=True)[:45],밑까지=sorted(((round(v/n,2),k) for k,v in I.items()),reverse=True)[:90],오류=er[:5]);res[f]=r
    print(f,tag,n,'장',sec,'초',st,er[:3],flush=True)
    print('  제 시간',*[f'{a} {k}' for a,k in r['제시간'][:30]],sep='\n    ',flush=True);print('  밑까지',*[f'{a} {k}' for a,k in r['밑까지'][:70]],sep='\n    ',flush=True);p.close()
  b.close()
json.dump(res,open(f"{out}/계산_{'_'.join(sys.argv[2:])}{tag}.json",'w'),ensure_ascii=False,indent=1)
