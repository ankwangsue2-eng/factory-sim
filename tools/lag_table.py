#!/usr/bin/env python3
"""한 장에 드는 것을 가르는 표(렉, 12/29 광수 "S25울트라 기준 렉이 걸려"): python3 tools/lag_table.py <나올 폴더> <층|외부…>
화면 고리 대신 한 장씩 똑같은 걸음(1/60초)으로 직접 그려, 컴퓨터 빠르기·남은 일에 덜 흔들리게 잼. 네 자리: 넓게 가만 · 넓게 돌리기 · 가까이 가만 · 가까이 돌리기.
CPU = 그리기 명령만 빈 것으로 바꾸고 잰 자바스크립트 시간. 일꾼 수·세모 수는 진짜로 부른 것을 셈. GPU=1 이면 진짜로 그려 끝날 때까지 기다린 시간을 끄고 켜 견줌(소프트웨어 그래픽이라 크기 견주기만).
환경: OFF=끌 이름(쉼표), TURN=1 이면 돌리기만, NEAR=0 이면 넓게만, PORT, N=장 수(240), Q=주소 덧붙임, PROF=1 함수별, GPU=1, W·H 화면(384x832), DPR(2.8), PC=1 이면 컴퓨터 화면(폰 아님)"""
import sys,os,json,collections
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');N=int(os.environ.get('N','240'))
SET=r'''()=>{const G=WebGL2RenderingContext.prototype,L=window.LAG={on:0,stub:true,calls:0,tri:0,gl:0,by:new Map(),who:'',skip:null}
 paused=true;{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f===tick?0:raf(f)}/* 화면 고리는 세우고 우리가 직접 부름(12/29: 전에는 고리가 사이에 끼어 한 장을 더 그렸음) */
 const add=(n,k)=>{if(!L.on)return;const t=n/3*k;L.calls++;L.tri+=t;const r=L.by.get(L.who)||[0,0];r[0]++;r[1]+=t;L.by.set(L.who,r)}
 for(const n of Object.getOwnPropertyNames(G)){const d=Object.getOwnPropertyDescriptor(G,n);if(typeof d.value!=='function')continue;const f=d.value
  if(n==='drawElements'||n==='drawArrays'||n==='drawElementsInstanced'||n==='drawArraysInstanced'){const i=n.startsWith('drawArrays')?2:1,inst=n.endsWith('Instanced');G[n]=function(...a){add(a[i],inst?a[a.length-1]:1);if(!L.stub)return f.apply(this,a)}}
  else if(/^(clear|clearBuffer.*|blitFramebuffer|generateMipmap)$/.test(n))G[n]=function(...a){if(!L.stub)return f.apply(this,a)}}
 {const e=R.getContext().getExtension('WEBGL_multi_draw');if(e)for(const n of ['multiDrawArraysWEBGL','multiDrawElementsWEBGL','multiDrawArraysInstancedWEBGL','multiDrawElementsInstancedWEBGL']){const f=e[n].bind(e),el=/Elements/.test(n),inst=/Instanced/.test(n);e[n]=function(...a){const c=el?a[1]:a[3],co=el?a[2]:a[4],ic=inst?(el?a[6]:a[5]):null,io=inst?(el?a[7]:a[6]):0,m=a[a.length-1];let s=0;for(let i=0;i<m;i++)s+=c[co+i]*(ic?ic[io+i]:1);add(s,1);if(!L.stub)return f(...a)}}}
 const b=R.renderBufferDirect;R.renderBufferDirect=function(cam,sc,g,m,o,gr){if(L.skip?.(o,m))return;L.who=(R.getRenderTarget()?'굽기 ':'화면 ')+(m.transparent?'비침 ':'')+(o.name||o.parent?.name||o.parent?.parent?.name||o.type).replace(/\d+/g,'#').slice(0,38);return b.apply(this,arguments)}
 const wrap=(o,k,name)=>{const f=o?.[k];if(typeof f!=='function')return;const T=L.time??={};o[k]=function(){if(!L.on)return f.apply(this,arguments);const a=performance.now();try{return f.apply(this,arguments)}finally{T[name]=(T[name]||0)+performance.now()-a}}}
 L.wire=()=>{L.time={};const P=window.People6?.live;wrap(globalThis.Life20,'advance','사람 셈');wrap(P,'paint','사람 그리기 준비+그리기');if(P?.batch)wrap(P.batch,'update','사람 자세·행렬');wrap(R,'render','three 그리기(전부)')}
}'''
RUN=r'''async([n,turn,dt,finish])=>{const L=LAG,T=[],gl=R.getContext(),px=new Uint8Array(4);L.calls=L.tri=0;L.by.clear();for(const k in L.time)L.time[k]=0
 const one=()=>{if(turn){angle+=.6*dt;dirty=true}const now=last=(L.now??=performance.now());L.now+=dt*1000;tick(L.now);if(last===now)L.miss=(L.miss||0)+1;if(finish)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}
 paused=false;L.on=1
 for(let i=0;i<600;i++){L.calls=0;one();if(L.calls)break;await new Promise(r=>setTimeout(r,100))}/* 나누어 올리는 중이면 그림이 나올 때까지 */L.calls=L.tri=0;L.by.clear();for(const k in L.time)L.time[k]=0
 for(let i=0;i<n;i++){const a=performance.now();try{one()}catch(e){L.err=String(e.stack||e).slice(0,300)}T.push(performance.now()-a);if(i%8===7)await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)})}
 L.on=0;paused=true;const s=T.slice().sort((a,b)=>a-b),q=p=>+s[Math.min(n-1,Math.floor(n*p))].toFixed(1)
 return {깨움:JSON.stringify(window.Still46?.stats?.why||{}).slice(0,400),박자:window.Lag47?.beat?.on,가운데:q(.5),평균:+(T.reduce((a,b)=>a+b)/n).toFixed(1),늦은10:q(.9),늦은1:q(.99),부름:Math.round(L.calls/n),세모만:+(L.tri/n/1e4).toFixed(1),나눔:Object.fromEntries(Object.entries(L.time).map(([k,v])=>[k,+(v/n).toFixed(1)])),무엇:[...L.by].map(([k,v])=>[k,+(v[0]/n).toFixed(1),+(v[1]/n/1e4).toFixed(1)]).sort((a,b)=>b[2]-a[2]).slice(0,30),많이부른것:[...L.by].map(([k,v])=>[k,+(v[0]/n).toFixed(1),+(v[1]/n/1e4).toFixed(1)]).sort((a,b)=>b[1]-a[1]).slice(0,14),err:L.err,빈장:L.miss||0}}'''
def short(f):
  u=f['url'].split('/')[-1].split('?')[0];return f['functionName']+(' '+u+':'+str(f['lineNumber']+1)+':'+str(f['columnNumber']) if u else '')
def tree(P,F,least=.45,deep=26):
  # 부른 차례대로(위에서 아래로) 한 장에 드는 ms. 이름이 같은 부름은 한 줄로 모음
  N={n['id']:n for n in P['nodes']};S=collections.Counter()
  for i,d in zip(P['samples'],P['timeDeltas']):S[i]+=d/1000/F
  def add(ids):
    g={}
    for i in ids:g.setdefault(short(N[i]['callFrame']),[]).append(i)
    o=[]
    for k,v in g.items():
      kids=add([c for i in v for c in N[i].get('children',[])]);own=sum(S[i] for i in v);o.append((own+sum(x[0] for x in kids),own,k,kids))
    return sorted(o,key=lambda x:-x[0])
  L=[]
  def put(o,d):
    for t,own,k,kids in o:
      if t<least or d>deep:continue
      L.append(f"{'·'*d}{t:.1f}({own:.1f}) {k}");put(kids,d+1)
  root=[n['id'] for n in P['nodes'] if n['callFrame']['functionName']=='(root)'];put(add(root),0);return L
def prof(P,F):
  N={n['id']:n for n in P['nodes']};par={c:n['id'] for n in P['nodes'] for c in n.get('children',[])};S=collections.Counter();I=collections.Counter()
  for i,d in zip(P['samples'],P['timeDeltas']):
    d/=1000;S[short(N[i]['callFrame'])]+=d;seen=set();j=i
    while j is not None:
      k=short(N[j]['callFrame'])
      if k not in seen:seen.add(k);I[k]+=d
      j=par.get(j)
  return [[k,round(v/F,2)] for k,v in S.most_common(45)],[[k,round(v/F,2)] for k,v in I.most_common(110)]
res={}
with sync_playwright() as w:
  for f in sys.argv[2:]:
    b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
    c=b.new_context(viewport={'width':int(os.environ.get('W','384')),'height':int(os.environ.get('H','832'))},device_scale_factor=float(os.environ.get('DPR','2.8')),**({} if os.environ.get('PC') else dict(is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 15; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')))
    p=c.new_page();p.add_init_script(''.join(f'globalThis.{k}=false;' for k in os.environ.get('OFF','').split(',') if k));p.set_default_timeout(900000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&carfine=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if f!='외부':p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',f)
    p.evaluate('async()=>{for(let i=0;i<900&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(9000)
    p.evaluate('async()=>{for(let i=0;i<160&&(window.FloorPerf37?.stats?.pending||window.Mesh45?.waiting);i++)await new Promise(r=>setTimeout(r,250))}')
    p.evaluate(SET);p.evaluate('()=>LAG.wire()');base=p.evaluate('()=>readPose()');R0=res[f]={'화면점':p.evaluate("()=>[R.domElement.width,R.domElement.height,devicePixelRatio,R.getPixelRatio()]")}
    # 이 컴퓨터 빠르기: 같은 셈(실수 곱 3천만 번) 시간 - 폰·깃허브 컴퓨터와 견줄 때 씀
    R0['빠르기ms']=p.evaluate("()=>{let b=1e9;for(let k=0;k<5;k++){const a=performance.now();let x=1.1;for(let i=0;i<3e7;i++)x=x*1.0000001+1e-9;window.__x=x;b=Math.min(b,performance.now()-a)}return +b.toFixed(1)}")
    for near in ((0,) if os.environ.get('NEAR')=='0' else (0,1)):
      if near:p.evaluate("q=>{const n=q.slice();n[5]=Math.min(q[5]*.2,14);const a=(window.People6?.live?.sim?.active||[]).filter(a=>a.role==='guest');if(lower&&a.length){let b=a[0],m=-1;for(const p of a){const k=a.filter(o=>Math.hypot(o.x-p.x,o.y-p.y)<5).length;if(k>m){m=k;b=p}}n[0]=b.x;n[2]=b.y}finishInertia();armed=false;view=-2;setPose(n);dirty=true}",base);p.wait_for_timeout(2500);p.evaluate(RUN,[20,False,1/60,False]);p.wait_for_timeout(3000)
      for turn in (0,1):
        k=('가까이' if near else '넓게')+(' 돌리기' if turn else ' 가만');cd=None
        p.evaluate(RUN,[24,bool(turn),1/60,False])
        r=p.evaluate(RUN,[N,bool(turn),1/60,False]);R0[k]=r
        print(f"{f} {k}: 한 장 CPU {r['가운데']} (평균 {r['평균']} · 10장에 1장 {r['늦은10']} · 100장에 1장 {r['늦은1']}) ms · 부름 {r['부름']} · 세모 {r['세모만']}만 · 박자 {r['박자']} · 나눔 {r['나눔']} {r.get('err') or ''}",flush=True)
        print('   세모',r['무엇'][:9],flush=True);print('   부름',r['많이부른것'][:9],flush=True)
        if os.environ.get('PROF') and (not near or os.environ['PROF']=='2'):
          cd=c.new_cdp_session(p);cd.send('Profiler.enable');cd.send('Profiler.setSamplingInterval',{'interval':250});cd.send('Profiler.start');p.evaluate(RUN,[N//2,bool(turn),1/60,False]);P=cd.send('Profiler.stop')['profile'];cd.detach();S,I=prof(P,N//2);r['혼자']=S;open(f"{out}/나무_{f}_{k.replace(' ','_')}{os.environ.get('TAG','')}.txt",'w').write('\n'.join(tree(P,N//2)))
          pass
        if os.environ.get('GPU'):
          p.evaluate('()=>{LAG.stub=false;dirty=true}');g={};p.evaluate(RUN,[2,bool(turn),1/60,True])
          for name,on,off in (('다 켬','()=>0','()=>0'),('사람 끔','()=>{const c=window.People6?.live?.control;if(c)c.hide=true}','()=>{const c=window.People6?.live?.control;if(c)c.hide=false}'),('비치는 것 끔','()=>{LAG.skip=(o,m)=>m.transparent;dirty=true}','()=>{LAG.skip=null;dirty=true}'),('화면 반','()=>{R.setPixelRatio(R.getPixelRatio()/2);R.setSize(innerWidth,innerHeight);lower?B5.resize():allocateExterior();dirty=true}','()=>{R.setPixelRatio(R.getPixelRatio()*2);R.setSize(innerWidth,innerHeight);lower?B5.resize():allocateExterior();dirty=true}')):
            p.evaluate(on);p.evaluate(RUN,[2,bool(turn),1/60,True]);g[name]=p.evaluate(RUN,[5,bool(turn),1/60,True])['가운데'];p.evaluate(off);p.evaluate(RUN,[1,bool(turn),1/60,True])
          p.evaluate('()=>{LAG.stub=true}');r['그래픽ms']=g;print('   소프트웨어 그래픽 ms',g,flush=True)
    print(f,'화면점',R0['화면점'],'빠르기',R0['빠르기ms'],'ms 오류',er[:3],flush=True);b.close();json.dump(res,open(f"{out}/렉표_{'_'.join(sys.argv[2:])}{os.environ.get('TAG','')}.json",'w'),ensure_ascii=False,indent=1)
