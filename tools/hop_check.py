"""한 창에서 층을 이어 옮길 때 기억이 새나·멈추나·끊기나 (12/28 도안팀 끊김표와 같은 차례)
  python3 tools/hop_check.py [층…]        기본 = OUT 7F 1F 5F B1 OUT, 층마다 가운데를 크게 확대(:zoom 을 붙인 것처럼)해 봄
합격: 끊김 0 · 층을 열자마자 보는 크기를 바꿔도 나누어 그리는 문이 돎(gates 가 늘어남) · 마지막에 바깥으로 돌아왔을 때 떠난 층의 사람·장면이 하나도 안 남음 · JS 기억이 처음 바깥보다 GROW(기본 130) MB 넘게 늘지 않음
환경: PT 포트(lab/gpt 를 여는 서버, 기본 8977) · D 판(a26) · DPR(1) · W,H(412x915) · Q 주소 덧붙임 · WAIT 층마다 쉬는 ms · NOZOOM=1
      HEADED=1 진짜 그래픽카드로 창을 띄워 잼(도안팀): 이때 CHROME_EXE 로 크롬 자리를 줌
      WALK=1 걸음마다 남은 층을 붙잡은 길을 가볍게 찾음(기억 적게 듦, 함수 안에 숨은 것은 못 봄)
      WHY=1 끝에 힙 사진을 찍어 남은 층을 누가 붙잡고 있는지 길을 보여 줌(기억 4 GB 넘게 듦)
한 장이 0.7초 넘게 멈추면 그 장에 새 셰이더 몇 개·처음 그린 셰이더 몇 개·올린 MB 를 같이 적음 → 멈춘 까닭을 가림"""
import sys,os,json,time
from playwright.sync_api import sync_playwright
E=os.environ.get;TMP=E('TMP_HEAP','/tmp/hop.heapsnapshot')
JS='''(()=>{const P=WebGL2RenderingContext.prototype,M=window.HOP={up:0,tex:0,links:0,first:0,stop:[],who:[],gl:[],at:'시작'},seen=new WeakSet();let cur=null
const w=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);try{f(a)}catch(e){}return r}},size=s=>(s?.videoWidth||s?.width||0)*(s?.videoHeight||s?.height||0)*4
w('bufferData',a=>{M.up+=typeof a[1]==='number'?a[1]:a[1]?.byteLength||0});w('texImage2D',a=>{M.tex+=a.length>8?(a[8]?a[3]*a[4]*4:0):size(a[5])});w('texSubImage2D',a=>{M.tex+=a.length>7?a[4]*a[5]*4:size(a[6])})
w('linkProgram',()=>{M.links++});w('useProgram',a=>{cur=a[0]});const d=()=>{if(cur&&!seen.has(cur)){seen.add(cur);M.first++;const o=M.now;if(o&&/확대/.test(M.at)){const n=[];for(let q=o;q&&n.length<3;q=q.parent)if(q.name)n.push(q.name);M.who.push(M.at+': '+(n.join(' < ')||o.type)+' / '+(o.material?.name||o.material?.type||'여러 재료'))}}};for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])w(n,d)
let last=performance.now();const beat=()=>{const n=performance.now();if(n-last>700)M.stop.push({어디:M.at,ms:Math.round(n-last),셰이더:M.links,처음그림:M.first,버퍼MB:+(M.up/1e6).toFixed(1),그림MB:+(M.tex/1e6).toFixed(1)});M.up=M.tex=M.links=M.first=0;last=n;requestAnimationFrame(beat)};requestAnimationFrame(beat)
for(const k of ['webglcontextlost','webglcontextrestored'])document.addEventListener(k,()=>M.gl.push([k.slice(12),M.at,Math.round(performance.now())]),true)})()'''
MARK='''k=>{const C=B5?.C,s=window.People6?.live?.sim;for(const [n,o] of [['장면',C?.scene],['층',C],['사람',s]])if(o&&typeof o==='object'){try{o.__hop='LEAK '+n+' '+k}catch(e){}(HOPR[n+' '+k]=new WeakRef(o))}}'''
# 가벼운 길 찾기: 창(window)에서 이어지는 물건을 훑어 떠난 층까지의 길을 보여 줌. 함수 안에 숨은 것은 못 봄(그때는 WHY=1)
WALK='''now=>{const roots={window,S,D,CINEMA:window.CINEMA,traffic:typeof traffic==='undefined'?null:traffic},seen=new Set(),Q=[],P=[],K=[],out={};const put=(o,p,k)=>{if(o===null||typeof o!=='object'&&typeof o!=='function'||seen.has(o)||ArrayBuffer.isView(o)||o instanceof ArrayBuffer||o instanceof Node||o instanceof WeakRef)return;seen.add(o);Q.push(o);P.push(p);K.push(k)}
for(const k in roots)put(roots[k],-1,k);seen.add(HOPR);seen.add(window.B5);if(window.People6?.live)seen.add(People6.live)
for(let i=0;i<Q.length&&i<5e6;i++){const o=Q[i];const d=Object.getOwnPropertyDescriptor(o,'__hop')?.value;if(d&&!d.endsWith(now)&&!out[d]){const w=[];for(let j=i;j>=0&&w.length<26;j=P[j])w.push(K[j]+'='+(Q[j].constructor?.name||typeof Q[j])+(Q[j].name&&typeof Q[j].name==='string'?'“'+Q[j].name.slice(0,24)+'”':''));out[d]=w.reverse();continue}
if(o instanceof Map){let n=0;for(const [k,v] of o){put(k,i,'열쇠');put(v,i,'['+String(typeof k==='object'?'물건':k).slice(0,20)+']')}}else if(o instanceof Set)for(const v of o)put(v,i,'묶음 속')
if(Array.isArray(o)){if(typeof o[0]==='number'&&typeof o[o.length-1]==='number')continue;for(let k=0;k<o.length;k++)put(o[k],i,k);continue}
let ks;try{ks=Reflect.ownKeys(o)}catch(e){continue}for(const k of ks){if(o===window&&/^(__q|HOP|HOPR|B5|webkit|on)/.test(String(k)))continue;let v;try{v=Object.getOwnPropertyDescriptor(o,k)}catch(e){continue}if(v&&'value' in v)put(v.value,i,String(k).slice(0,30));else if(v?.get)put(v.get,i,'get '+String(k))}}
return {본수:Q.length,길:out}}'''
GC='''async()=>{for(let i=0;i<5;i++){gc();await new Promise(r=>setTimeout(r,250))}return [Math.round(performance.memory.usedJSHeapSize/1e6),Object.keys(HOPR).filter(k=>HOPR[k].deref())]}'''
def why():
  import numpy as np
  from collections import deque
  s=open(TMP,'rb').read()
  def arr(k):
    a=s.index(b'"'+k+b'":[')+len(k)+4;return np.fromstring(s[a:s.index(b']',a)].replace(b'\n',b''),dtype=np.int64,sep=',')
  m=json.loads(s[s.index(b'"snapshot":')+11:s.index(b'"nodes":[')].rstrip().rstrip(b','))['meta'];N=arr(b'nodes').reshape(-1,len(m['node_fields']));D=arr(b'edges').reshape(-1,3);i=s.index(b'"strings":[')+10;S=json.loads(s[i:s.rindex(b']')+1]);del s
  T=m['node_types'][0];X=m['edge_types'][0];n=len(N);ec=m['node_fields'].index('edge_count');F=np.concatenate([[0],np.cumsum(N[:,ec])]);src=np.repeat(np.arange(n),N[:,ec]);dst=D[:,2]//N.shape[1]
  named=~np.isin(D[:,0],[X.index('element'),X.index('hidden')]);pk=np.array(['part of key' in x for x in S])
  weak=(D[:,0]==X.index('weak'))|(named&pk[np.where(named,D[:,1],0)]&(N[src,0]==T.index('array')))
  par={0:(0,0)};q=deque([0]);Fl=F.tolist();Dl=dst.tolist();Wl=weak.tolist()
  while q:
    a=q.popleft()
    for e in range(Fl[a],Fl[a+1]):
      b=Dl[e]
      if not Wl[e] and b not in par:par[b]=(a,e);q.append(b)
  for e in np.nonzero(named)[0]:
    if S[D[e,1]]!='__hop' or int(src[e]) not in par:continue
    v=S[N[dst[e],1]];o=[];a=int(src[e])
    while a and len(o)<30:
      p,g=par[a];t=X[D[g,0]];o.append(('' if t!='context' else '(함수 안) ')+(S[D[g,1]] if named[g] else str(D[g,1]))+' = '+S[N[a,1]][:44]);a=p
    print('  붙잡은 길',v);[print('     ',x) for x in o[::-1][3:]]
def main():
  seq=sys.argv[1:] or 'OUT 7F 1F 5F B1 OUT'.split();heads=E('HEADED')=='1';exe=E('CHROME_EXE');bad=[]
  args=['--enable-precise-memory-info','--js-flags=--expose-gc']+([] if heads else ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  with sync_playwright() as w:
    b=w.chromium.launch(headless=not heads,args=args,**({'executable_path':exe} if exe else {}))
    p=b.new_page(viewport={'width':int(E('W','412')),'height':int(E('H','915'))},device_scale_factor=float(E('DPR','1')));p.set_default_timeout(400000);nav=[0];p.on('load',lambda *_:nav.__setitem__(0,nav[0]+1))
    p.on('pageerror',lambda e:(bad.append('오류 '+str(e)[:160]),print('오류',str(e)[:300],flush=True)));p.add_init_script(JS)
    p.goto(f"http://127.0.0.1:{E('PT','8977')}/{E('D','a26')}/index.html?people=1&carfine=1"+E('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>{window.HOPR={};const ok=!!(await window.ready),d=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,q){HOP.now=o;try{return d.call(this,c,s,g,m,o,q)}finally{HOP.now=null}};return ok}');first=None
    for i,k in enumerate(seq):
      p.evaluate("k=>{HOP.at=k+' 열기'}",k);t=time.time()
      # 열리자마자(쉬는 틈 없이) 보는 크기를 크게 바꿔, 나누어 그리는 문(GPU46.ahead)이 정말 도는지 셈. 안 돌면 한 장에 몰려 진짜 그래픽카드에서 6~9초 멈추거나 끊김(12/29 도안팀 21번)
      if k=='OUT' or k in ('B2','B3','B4','B5'):ok=p.evaluate("async k=>k==='OUT'?(lower&&leaveB5(),true):!!(await enterFloor(k))",k);sec=time.time()-t
      else:
        ok,sec,g0,g1=p.evaluate('''async k=>{const t=performance.now(),ok=!!(await enterFloor(k)),sec=(performance.now()-t)/1000,g=GPU46.stats.gates||0,q=readPose(),z=q.slice();z[5]*=k==='B1'?4:.5;finishInertia();armed=false;setPose(z);dirty=true
await GPU46.calm(60000);const h=GPU46.stats.gates||0;finishInertia();setPose(q);dirty=true;await GPU46.calm(60000);return [ok,sec,g,h]}''',k)
        if ok and g1<=g0:bad.append(k+' 열리자마자 크기를 바꿀 때 문이 안 돎')
        print('     열리자마자 바꿔 본 문',g0,'→',g1)
      p.wait_for_timeout(int(E('WAIT','8000')))
      if k!='OUT':p.evaluate(MARK,f'{k}#{i}')
      if E('NOZOOM')!='1':
        p.evaluate("k=>{HOP.at=k+' 확대';window.__q=readPose();finishInertia();armed=false;const q=readPose();q[5]*=.12;setPose(q);dirty=true}",k);p.wait_for_timeout(5000);p.evaluate("()=>{finishInertia();setPose(__q);dirty=true}");p.wait_for_timeout(600)
      mb,left=p.evaluate(GC);r=p.evaluate("()=>({geo:R.info.memory.geometries,tex:R.info.memory.textures,셰이더:R.info.programs.length,그래픽MB:Math.round(GPU46.total()/1e6),끊김:R6Health.lost||R6Health.stopped,멈춤:HOP.stop.splice(0),사건:HOP.gl.splice(0),처음:HOP.who.splice(0),문:[GPU46.stats.gates||0,GPU46.stats.held||0,GPU46.stats.gate,GPU46.stats.link,GPU46.stats.first]})")
      past=[x for x in left if not x.endswith('#'+str(i))];ways=p.evaluate(WALK,'#'+str(i)) if past and E('WALK')=='1' else None
      if first is None and k=='OUT':first=mb
      print(f"{i} {k:4} 열기 {sec:5.1f}초 · JS {mb} MB · 모양 {r['geo']} · 그림 {r['tex']} · 셰이더 {r['셰이더']} · 그래픽 {r['그래픽MB']} MB · 남은 지난 층 {past or '없음'}"+(' · 끊김!' if r['끊김'] or r['사건'] else ''),flush=True)
      if ways:
        print('     가벼운 길: 물건',ways['본수'],'개 봄')
        for k,v in ways['길'].items():print('      ',k,' → '.join(map(str,v))[:900])
      for x in r['멈춤']:print('     멈춤',json.dumps(x,ensure_ascii=False))
      print('     확대 문(본 수·붙든 수·마지막)',json.dumps(r['문'],ensure_ascii=False))
      if r['처음']:print('     확대하며 처음 그린 셰이더',len(r['처음']),r['처음'][:12])
      if r['사건']:print('     사건',r['사건']);bad.append(k+' 끊김')
      if not ok or r['끊김']:bad.append(k+' 안 열림')
    if nav[0]>1:bad.append('새로고침 %d번'%(nav[0]-1))
    if seq[-1]=='OUT':
      if past:bad.append('떠난 층이 남음 '+', '.join(past))
      if first is not None and mb-first>int(E('GROW','130')):bad.append(f'JS 기억 {first}→{mb} MB')
    if E('WHY')=='1' and past:
      # 사진 찍을 기억을 벌려 둠: 그래픽을 놓고, 층과 상관없는 큰 자료표를 버림(화면은 이제 안 씀)
      p.evaluate('''async()=>{R6Health.stopped=true;for(const k of Object.keys(window))if(/^(PEOPLE_|MOMENTS17_|SERVICE|FOODS6_|PROPS6_|STAFF6_DATA|PACKV|sectionFloors|JYP_DATA|DEPT)/.test(k))try{delete window[k];window[k]=null}catch(e){};try{Loader18.focus('street')}catch(e){};R.getContext().getExtension('WEBGL_lose_context')?.loseContext();for(let i=0;i<4;i++){gc();await new Promise(r=>setTimeout(r,300))}}''')
      c=p.context.new_cdp_session(p);f=open(TMP,'w');c.on('HeapProfiler.addHeapSnapshotChunk',lambda e:f.write(e['chunk']));c.send('HeapProfiler.takeHeapSnapshot',{'reportProgress':False});p.wait_for_timeout(500);f.close()
    b.close()
  if E('WHY')=='1' and past:why();os.unlink(TMP)
  print('불합격: '+' / '.join(dict.fromkeys(bad)) if bad else '합격');return bool(bad)
sys.exit(main())
