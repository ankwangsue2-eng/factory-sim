#!/usr/bin/env python3
"""다가갈 때 멈칫하는 장이 무엇 때문인지: python3 tools/lag_zoom.py <나올 폴더> <층|외부…>   (PORT, OFF=끌 이름, PC=1, W·H·DPR, SEC=1.6, TOP=6)
넓게 → 사람 많은 데로 SEC 초 동안 다가가기 → 2초 가만 → 도로 넓게. 한 장씩 1/60초 걸음으로 직접 그려 가장 오래 걸린 장 TOP 개를 골라, 그 장 안에서 부른 차례(ms)를 냄. 그래픽 부름은 진짜로 함(올리기 비용까지, 단 소프트웨어라 큼) → 그리기 명령만 비움."""
import sys,os,json,re,collections
from playwright.sync_api import sync_playwright
src=open(os.path.join(os.path.dirname(__file__),'lag_table.py')).read();SET=src.split("SET=r'''")[1].split("'''")[0]
out=sys.argv[1];os.makedirs(out,exist_ok=True);E=os.environ.get;port=E('PORT','8977');SEC=float(E('SEC','1.6'));TOP=int(E('TOP','6'))
RUN=r'''async([a,b,n,hold])=>{const L=LAG,T=[];paused=false;finishInertia();armed=false;view=-2
 const go=async(F,m)=>{for(let i=0;i<m;i++){const q=F(i/m);if(q){setPose(q);dirty=true}const now=last=(L.now??=performance.now());L.now+=1000/60;const s=performance.now(),h0=window.Hold47?.shown||0,m0=L.shots?.()||0;tick(L.now);const d=performance.now()-s;T.push([s,d,readPose()[5],last===L.now?1:(window.Hold47?.shown||0)>h0?2:0]);await new Promise(r=>setTimeout(r,Math.max(1,16-d)))}}
 function __mark47(){const s=performance.now();while(performance.now()-s<30);return s}
 const at=__mark47(),mix=u=>{const k=u*u*(3-2*u);return a.map((v,i)=>i===5?Math.exp(Math.log(v)+(Math.log(b[i])-Math.log(v))*k):v+(b[i]-v)*k)}
 await go(mix,n);const n1=T.length;await go(()=>null,hold);const n2=T.length;await go(u=>mix(1-u),n);paused=true;return [at,T,n1,n2]}'''
def short(f):
  u=f['url'].split('/')[-1].split('?')[0];return f['functionName']+(' '+u+':'+str(f['lineNumber']+1) if u else '')
def tree(P,pick,least):
  N={n['id']:n for n in P['nodes']};S=collections.Counter();t=P['startTime']
  for i,d in zip(P['samples'],P['timeDeltas']):
    t+=d
    if pick(t):S[i]+=d/1000
  def add(ids):
    g={}
    for i in ids:g.setdefault(short(N[i]['callFrame']),[]).append(i)
    o=[]
    for k,v in g.items():
      kids=add([c for i in v for c in N[i].get('children',[])]);own=sum(S[i] for i in v);o.append((own+sum(x[0] for x in kids),own,k,kids))
    return sorted((x for x in o if x[0]>0),key=lambda x:-x[0])
  L=[]
  def put(o,d):
    for t,own,k,kids in o:
      if t<least:continue
      if kids and kids[0][0]>t*.93:put(kids,d);continue
      L.append(f"{' '*d}{t:.1f}({own:.1f}) {k}");put(kids,d+1)
  put(add([n['id'] for n in P['nodes'] if n['callFrame']['functionName']=='(root)']),0);return L
with sync_playwright() as w:
  for f in sys.argv[2:]:
    b=w.chromium.launch(**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
    c=b.new_context(viewport={'width':int(E('W','384')),'height':int(E('H','832'))},device_scale_factor=float(E('DPR','2.8')),**({} if E('PC') else dict(is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 15; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')))
    p=c.new_page();p.set_default_timeout(900000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.add_init_script(''.join(f'globalThis.{k}=false;' for k in E('OFF','').split(',') if k))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&carfine=1&at=780&seed=7'+E('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if f!='외부':p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',f)
    p.evaluate('async()=>{for(let i=0;i<900&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(12000)
    p.evaluate(SET);p.evaluate('()=>LAG.wire()');p.evaluate('''async()=>{paused=false;for(let i=0;i<900;i++){const n=LAG.calls;LAG.on=1;const now=last=(LAG.now??=performance.now());LAG.now+=16;tick(LAG.now);if(LAG.calls>n&&!GPU46.busy)break;await new Promise(r=>setTimeout(r,60))}LAG.on=0;paused=true}''');A=p.evaluate('()=>readPose()')
    B=p.evaluate("q=>{const n=q.slice();n[5]=Math.min(q[5]*.16,13);const a=(window.People6?.live?.sim?.active||[]).filter(a=>a.role==='guest');if(lower&&a.length){let b=a[0],m=-1;for(const p of a){const k=a.filter(o=>Math.hypot(o.x-p.x,o.y-p.y)<5).length;if(k>m){m=k;b=p}}n[0]=b.x;n[2]=b.y}return n}",A)
    p.evaluate(RUN,[A,A,10,1]);cd=c.new_cdp_session(p);cd.send('Profiler.enable');cd.send('Profiler.setSamplingInterval',{'interval':400});cd.send('Profiler.start')
    at,T,n1,n2=p.evaluate(RUN,[A,B,int(SEC*60),120]);P=cd.send('Profiler.stop')['profile'];N={n['id']:n for n in P['nodes']};t=P['startTime'];base=None
    for i,d in zip(P['samples'],P['timeDeltas']):
      t+=d
      if N[i]['callFrame']['functionName']=='__mark47':base=t;break
    for name,x,y in (('다가가기',0,n1),('다가간 뒤 가만',n1,n2),('도로 넓게',n2,len(T))):
      fresh=[q for q in T[x:y] if q[3]==1];moved=sum(q[3]==2 for q in T[x:y]);froze=sum(q[3]==0 for q in T[x:y]);s=sorted(q[1] for q in fresh) or [0];g=lambda k:round(s[min(len(s)-1,int(len(s)*k))],1);print(f'{f} {name}: 가운데 {g(.5)} · 늦은 10 {g(.9)} · 늦은 5 {g(.95)} · 가장 {s[-1]:.0f} ms · 40 넘는 장 {sum(v>40 for v in s)}/{len(s)} · 새로 그린 {len(fresh)} 옮겨 보인 {moved} 멈춘 {froze}',flush=True)
    if E('SLOW'):# 넓게 가만히 둔 채 가장 느린 여덟에 하나를 모아 한 나무로
      _,T,_,_=0,None,0,0
      cd.send('Profiler.start');at,T,n1,n2=p.evaluate(RUN,[A,A,1,300]);P=cd.send('Profiler.stop')['profile'];N={n['id']:n for n in P['nodes']};t=P['startTime']
      for i,d in zip(P['samples'],P['timeDeltas']):
        t+=d
        if N[i]['callFrame']['functionName']=='__mark47':base=t;break
      F=sorted((q for q in T if q[3]==1),key=lambda q:-q[1])
      for nm,G in (('느린 여덟에 하나',F[len(F)//50:len(F)//8]),('보통',F[len(F)//3:])):
        import bisect
        iv=sorted((base+(q[0]-at)*1000,base+(q[0]-at+q[1])*1000) for q in G);st=[x[0] for x in iv]
        def pick(t):j=bisect.bisect(st,t)-1;return j>=0 and t<=iv[j][1]
        Z=tree(P,pick,.6*len(G));print(f'== {f} 가만 {nm}: {len(G)}장 · 한 장 {sum(q[1] for q in G)/len(G):.1f} ms')
        for l in Z:
          m=re.match(r'( *)([\d.]+)\(([\d.]+)\) (.*)',l);print(f'{m[1]}{float(m[2])/len(G):.1f}({float(m[3])/len(G):.1f}) {m[4]}')
      sys.stdout.flush();b.close();continue
    L=[]
    for k in sorted(range(len(T)),key=lambda k:-T[k][1])[:TOP]:
      s,d,h=T[k][:3];lo=base+(s-at)*1000;L+= [f'== {f} 장 {k} ({"다가가기" if k<n1 else "가만" if k<n2 else "도로"}) 폭 {h:.0f} m · {d:.0f} ms']+tree(P,lambda t:lo<=t<=lo+d*1000,max(2,d*.05))
    open(f'{out}/멈칫_{f}{E("TAG","")}.txt','w').write('\n'.join(L));print('\n'.join(L[:60]),er[:3],flush=True);b.close()
