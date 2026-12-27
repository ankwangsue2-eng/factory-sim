#!/usr/bin/env python3
"""한 장 그리는 데 드는 계산 시간: python3 tools/frame_prof.py <나올 폴더> <층|외부…>   (PORT·Q='&a=1'·SEC=12·H=가까이 폭 m·OFF=1 계산 줄이기 끔·CPU=4 네 배 느린 컴퓨터)
그리기·지우기 명령(drawElements·clear 등)만 빈 것으로 바꿔 놓고 화면 고리를 그대로 돌림 → 그래픽카드가 아무리 빨라도 걸리는 시간. 함수별(혼자·부른 것까지), 그래픽 명령 부르는 시간과 계산 시간을 나눔, 버퍼·그림에 올린 양과 누구 것인지, 쓰레기 만든 양."""
import sys,os,json,collections
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');SEC=float(os.environ.get('SEC','12'));res={}
STUB='''()=>{const G=WebGL2RenderingContext.prototype;window.__real={};for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','clearBufferfv','clearBufferfi','blitFramebuffer','generateMipmap']){__real[n]=G[n];G[n]=function(){}}
 {const e=R.getContext().getExtension('WEBGL_multi_draw');if(e){const P=Object.getPrototypeOf(e);for(const n of Object.getOwnPropertyNames(P))if(/^multiDraw/.test(n)){P[n]=function(){};e[n]=function(){}}}}   // 몸·옷은 여러 벌 한꺼번에 그리기로 감
 // 화면 고리 한 번의 시간
 window.__fr=[];const Q=window.requestAnimationFrame;window.requestAnimationFrame=f=>Q(t=>{const a=performance.now();f(t);const d=performance.now()-a;if(f.name==='tick')__fr.push([a,d])})}'''
COUNT='''async sec=>{const G=WebGL2RenderingContext.prototype,S={},old={};for(const n of Object.getOwnPropertyNames(G)){const d=Object.getOwnPropertyDescriptor(G,n);if(typeof d.value!=='function')continue;const f=old[n]=d.value;G[n]=function(...a){const s=S[n]??=[0,0];s[0]++;if(n==='bufferSubData')s[1]+=a[4]?a[4]*a[2].BYTES_PER_ELEMENT:a[2]?.byteLength||0;else if(n==='bufferData')s[1]+=a[1]?.byteLength||0;else if(n==='texSubImage2D'&&a.length>8)s[1]+=a[4]*a[5]*4*(a[7]===5126?4:1);else if(n==='texImage2D'&&a.length>8)s[1]+=a[3]*a[4]*4*(a[7]===5126?4:1);return f.apply(this,a)}}
 const sc=new Map(),rr=R.render,by={},ver=new WeakMap(),nm=(s,o)=>(s.name||'장면')+' › '+(o.name||o.parent?.name||o.type);
 R.render=function(s,c){const n=this.info.render.frame,A=(o,k,a)=>{if(!a)return;const d=a.data||a,v=ver.get(d);if(v!==undefined&&v!==d.version){const r=by[nm(s,o)+' .'+k]??=[0,0];r[0]++;r[1]+=(d.updateRange?.count>0?d.updateRange.count:d.array?.length||0)*(d.array?.BYTES_PER_ELEMENT||4)}ver.set(d,d.version)}
  let q=sc.get(s);if(!q)sc.set(s,q={n:0,name:s.name,obj:0,vis:0});q.n++;let t=0,m=0;s.traverseVisible(o=>{t++;if(!o.geometry)return;m++;for(const k in o.geometry.attributes)A(o,k,o.geometry.attributes[k]);A(o,'index',o.geometry.index);A(o,'instanceMatrix',o.instanceMatrix);A(o,'instanceColor',o.instanceColor);for(const w of [].concat(o.material))for(const u in w?.uniforms||{}){const x=w.uniforms[u]?.value;if(x?.isTexture){const v=ver.get(x);if(v!==undefined&&v!==x.version){const r=by[nm(s,o)+' ~'+u]??=[0,0];r[0]++;r[1]+=x.image?.data?.byteLength||0}ver.set(x,x.version)}}});q.obj=t;q.vis=m;return rr.apply(this,arguments)}
 const f0=__fr.length;await new Promise(r=>setTimeout(r,sec*1000));const N=__fr.length-f0;R.render=rr;for(const n in old)G[n]=old[n]
 return {N,gl:Object.entries(S).map(([k,[n,b]])=>[k,+(n/N).toFixed(1),Math.round(b/N/1024)]).sort((a,b)=>b[1]-a[1]).slice(0,40),up:Object.entries(by).map(([k,[n,b]])=>[k,+(n/N).toFixed(2),+(b/N/1024).toFixed(1)]).sort((a,b)=>b[2]-a[2]).slice(0,40),scenes:[...sc.values()].map(q=>({...q,n:+(q.n/N).toFixed(1)}))}}'''
def short(f):
  u=f['url'].split('/')[-1].split('?')[0];return f['functionName']+(' '+u+':'+str(f['lineNumber']+1)+':'+str(f['columnNumber']) if u else '')
def table(P,frames):
  N={n['id']:n for n in P['nodes']};par={}
  for n in P['nodes']:
    for c in n.get('children',[]):par[c]=n['id']
  S=collections.Counter();I=collections.Counter();nat=collections.Counter();natby=collections.Counter();tot=0;calc=0;gpu=0;gc=0;idle=0;lines=collections.Counter()
  GL=lambda n:n in WGL
  for i,d in zip(P['samples'],P['timeDeltas']):
    d/=1000;f=N[i]['callFrame'];k=short(f);n=f['functionName'];tot+=d
    if n=='(idle)' or n=='(program)':idle+=d if n=='(idle)' else 0;S[k]+=d;continue
    if n=='(garbage collector)':gc+=d;S[k]+=d;continue
    S[k]+=d;seen=set();j=i;first=None
    while j is not None:
      kk=short(N[j]['callFrame'])
      if kk not in seen:seen.add(kk);I[kk]+=d
      if first is None and N[j]['callFrame']['url']:first=kk
      j=par.get(j)
    if not f['url'] and GL(n):gpu+=d
    else:calc+=d
    if not f['url']:nat[n]+=d;natby[n+' ← '+str(first)]+=d
  F=max(1,frames);r=lambda C,n:[[k,round(v/F,3)] for k,v in C.most_common(n)]
  return dict(한장계산ms=round(calc/F,2),한장그래픽명령ms=round(gpu/F,2),한장쓰레기ms=round(gc/F,2),쉼ms=round(idle/F,2),혼자=r(S,70),부른것까지=r(I,140),내장=r(natby,40))
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--js-flags=--expose-gc','--disable-frame-rate-limit','--disable-gpu-vsync'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=3);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    
    if os.environ.get('OFF'):p.add_init_script('globalThis.ANS_CALC46=false')
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    WGL=set(p.evaluate('Object.getOwnPropertyNames(WebGL2RenderingContext.prototype)'))
    if f!='외부':p.evaluate('async k=>!!(await enterFloor(k))',f)
    p.wait_for_timeout(3000);p.evaluate(STUB);p.wait_for_timeout(8000)
    p.evaluate('async()=>{for(let i=0;i<120&&(window.FloorPerf37?.stats?.pending||Mesh45.waiting);i++)await new Promise(r=>setTimeout(r,250))}')   # 가려진 것 빼기·벌 만들기가 끝난 뒤부터 잼
    if os.environ.get('H'):p.evaluate('h=>{const q=readPose();finishInertia();armed=false;view=-2;q[5]=h;setPose(q);dirty=true}',float(os.environ['H']));p.wait_for_timeout(5000)
    if os.environ.get('AB'):   # 한 컴퓨터·한 창에서 계산 줄이기 끔/켬을 번갈아(깃허브 컴퓨터마다 빠르기가 달라 따로 잰 값끼리는 못 견줌)
      c=p.context.new_cdp_session(p);c.send('Emulation.setCPUThrottlingRate',{'rate':float(os.environ.get('CPU','1'))});T={0:[],1:[]}
      for k in range(8):
        on=k%2;p.evaluate('v=>{globalThis.ANS_CALC46=v}',bool(on));p.wait_for_timeout(2000);a=p.evaluate('__fr.length');p.wait_for_timeout(7000);T[on]+=[x[1] for x in p.evaluate('a=>__fr.slice(a)',a)]
      M=lambda v:round(sorted(v)[len(v)//2],1);print(f,'한 장 계산 ms(가운데) 끔',M(T[0]),'켬',M(T[1]),'평균',round(sum(T[0])/len(T[0]),1),round(sum(T[1])/len(T[1]),1),'장 수',len(T[0]),len(T[1]),er[:2],flush=True);p.close();continue
    c=p.context.new_cdp_session(p)
    if os.environ.get('CPU'):c.send('Emulation.setCPUThrottlingRate',{'rate':float(os.environ['CPU'])})
    c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':200})
    a=p.evaluate('__fr.length');c.send('Profiler.start');p.wait_for_timeout(int(SEC*1000));P=c.send('Profiler.stop')['profile'];fr=p.evaluate('a=>__fr.slice(a)',a)
    t=table(P,len(fr));d=sorted(x[1] for x in fr);t['장수']=len(fr);t['초당']=round(len(fr)/SEC,1);t['한장ms_가운데_90']=[round(d[len(d)//2],1),round(d[int(len(d)*.9)],1)] if d else None
    c.send('HeapProfiler.enable');c.send('HeapProfiler.startSampling',{'samplingInterval':16384,'includeObjectsCollectedByMajorGC':True,'includeObjectsCollectedByMinorGC':True})
    a=p.evaluate('__fr.length');p.wait_for_timeout(5000);H=c.send('HeapProfiler.stopSampling')['profile'];n=max(1,p.evaluate('a=>__fr.length-a',a));A=collections.Counter()
    st=[H['head']]
    while st:
      q=st.pop();A[short(q['callFrame'])]+=q['selfSize'];st+=q.get('children',[])
    t['쓰레기KB']=[[k,round(v/n/1024,1)] for k,v in A.most_common(40)];t['쓰레기합KB']=round(sum(A.values())/n/1024)
    t['명령']=p.evaluate(COUNT,5);t['사람']=p.evaluate("()=>{const L=window.People6?.live;return {n:L?.people?.length??L?.actors?.length,keys:L?Object.keys(L).slice(0,40):null,perf:window.FloorPerf37?.stats,status:document.getElementById('status')?.textContent}}");t['오류']=er[:4];res[f]=t
    print(f,'초당',t['초당'],'한 장',t['한장ms_가운데_90'],'계산',t['한장계산ms'],'그래픽명령',t['한장그래픽명령ms'],'쓰레기',t['한장쓰레기ms'],'쓰레기KB',t['쓰레기합KB'],t['사람'].get('status'),er[:2],flush=True)
    for k in ('혼자','부른것까지','내장','쓰레기KB'):
      print(' ',k);[print('    ',v,n) for n,v in t[k][:{'혼자':45,'부른것까지':90,'내장':25,'쓰레기KB':25}[k]]]
    print('  명령(한 장: 번, KB)',t['명령']['gl'][:30]);print('  올린 것(한 장: 번, KB)');[print('    ',x) for x in t['명령']['up'][:30]];print('  장면',t['명령']['scenes'],flush=True)
    p.close()
  b.close()
json.dump(res,open(f"{out}/한장_{'_'.join(sys.argv[2:])}{os.environ.get('TAG','')}.json",'w'),ensure_ascii=False,indent=1)
