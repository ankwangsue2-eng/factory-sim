"""층을 여는 동안 창 하나가 쓰는 기억: PT=8977 [TRACE=1 종류별 흐름] [CURVE=1 0.6초마다] [DPR=2] [ALLOC=1·SAMP=1 무엇이 만드나] python3 tools/mem_kind.py <층>
주의: evaluate 가 층(B5)을 돌려주면 플레이라이트가 장면을 통째로 글로 바꾸다 3~4 GB 를 먹고 죽음 → 늘 .then(()=>0) (12/29 게임 탓으로 잘못 알았던 것)"""
import sys,os,time,json,base64,threading,subprocess,collections
from playwright.sync_api import sync_playwright
E=os.environ.get;PT=E('PT','8993');out=E('OUT','/tmp/mem_kind.json')
rs=[];go=[1]
def w_():
  while go[0]:
    o=subprocess.run("ps -eo rss,pid,args | grep 'type=renderer' | grep -v grep | sort -rn | head -1",shell=True,capture_output=True,text=True).stdout.split()
    if o:
      try:
        st=dict(l.split(':') for l in open(f'/proc/{o[1]}/status').read().splitlines() if ':' in l);rs.append((time.time(),int(st['RssAnon'].split()[0])//1024,int(st['RssShmem'].split()[0])//1024))
      except Exception:pass
    time.sleep(.2)
threading.Thread(target=w_,daemon=True).start()
with sync_playwright() as w:
  b=w.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--enable-precise-memory-info','--js-flags=--expose-gc '+E('JSF','')])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=float(E('DPR','1')));p.set_default_timeout(300000);p.on('crash',lambda *_:print('죽음',max(r[1] for r in rs),flush=True));ph=[]
  if E('NOW'):p.add_init_script('''(()=>{const W=window.Worker;window.WL=[];window.Worker=function(u,...a){WL.push(String(u).slice(0,60)+' '+(new Error).stack.split('\\n').slice(2,4).join('|').slice(0,200));if(%s)throw Error('no worker');return new W(u,...a)};window.Worker.prototype=W.prototype})()'''%('true' if E('NOW')=='all' else E('NOW')))
  if E('ALLOC'):p.add_init_script('''(()=>{const T=window.AL46={};window.ALT=0;const min=2e5,st=()=>(new Error).stack.split('\\n').slice(3,14).map(x=>(x.match(/([\\w.-]+\\.js|index\\.html)[^:]*:(\\d+)/)||[]).slice(1).join(':')).filter(x=>x&&!/^index.html:16\\d$/.test(x)).slice(0,4).join('<');
const add=(n,k)=>{if(n<min)return;const s=k+' '+st(),q=T[s]??=[0,0];q[0]+=n;q[1]++;window.ALT+=n;if(window.ALT>(window.ALN||(window.ALN=3e8))){window.ALN+=3e8;console.log('ALC '+Math.round(ALT/1e6)+' '+JSON.stringify(Object.entries(T).sort((a,b)=>b[1][0]-a[1][0]).slice(0,14).map(([k,v])=>[Math.round(v[0]/1e6),v[1],k])))}};window.AL0=()=>{for(const k in T)delete T[k];ALT=0;ALN=3e8}
for(const n of ['Float32Array','Uint32Array','Uint16Array','Int32Array','Uint8Array','Uint8ClampedArray','Int16Array','Int8Array','Float64Array','ArrayBuffer']){const O=window[n],P=new Proxy(O,{construct(t,a,nt){const r=Reflect.construct(t,a,nt===P?t:nt);if(!(a[0] instanceof ArrayBuffer))add(r.byteLength,n);return r}});O.prototype.constructor=P;window[n]=P
 for(const m of ['slice','map','filter'])if(O.prototype[m]){const f=O.prototype[m];Object.defineProperty(O.prototype,m,{configurable:true,writable:true,value:function(...a){const r=f.apply(this,a);add(r.byteLength,n+'.'+m);return r}})}
 for(const m of ['from','of'])if(O[m]){const f=O[m];Object.defineProperty(O,m,{configurable:true,writable:true,value:function(...a){const r=f.apply(this===P?O:this,a);add(r.byteLength,n+'.'+m);return r}})}}
const J=JSON.parse;JSON.parse=function(s,...a){if(typeof s==='string')add(s.length,'JSON');return J.call(JSON,s,...a)};const at=window.atob;window.atob=s=>{const r=at(s);add(r.length,'atob');return r}
const gi=CanvasRenderingContext2D.prototype.getImageData;CanvasRenderingContext2D.prototype.getImageData=function(...a){const r=gi.apply(this,a);add(r.data.length,'getImageData');return r}
const tx=Response.prototype.text;Response.prototype.text=async function(){const r=await tx.call(this);add(r.length,'text');return r}
})()''');alc=[];p.on('console',lambda m:alc.append((time.time(),m.text)) if m.text.startswith('ALC') else None)
  p.on('console',lambda m:ph.append((time.time(),m.text[4:90])) if m.text.startswith('PHA') else None)
  p.goto(f'http://127.0.0.1:{PT}/a26/index.html?people=1'+E('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(4000)
  for f in E('PRE','').split():p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(5000)
  p.evaluate("()=>{const w=R6Health.watch;R6Health.watch=(l,m)=>{console.log('PHA '+(performance.now()/1000).toFixed(1)+' '+l);return w(l,m)}}")
  if E('ALLOC'):p.evaluate('()=>AL0()')
  if E('SAMP'):sc=p.context.new_cdp_session(p);sc.send('HeapProfiler.enable');sc.send('HeapProfiler.startSampling',{'samplingInterval':262144,'includeObjectsCollectedByMajorGC':True,'includeObjectsCollectedByMinorGC':True})
  base=rs[-1];t0=time.time();n0=len(rs);c=b.new_browser_cdp_session() if E('TRACE') else None
  if c:
    ev=[];c.on('Tracing.dataCollected',lambda e:ev.extend(e['value']))
    c.send('Tracing.start',{'transferMode':'ReportEvents','traceConfig':{'recordMode':'recordUntilFull','includedCategories':['disabled-by-default-memory-infra'],'excludedCategories':['*'],'memoryDumpConfig':{'triggers':[{'mode':'light','periodic_interval_ms':300}]}}})
  try:p.evaluate('k=>enterFloor(k).then(()=>0)',sys.argv[1]);t1=time.time();ok=1
  except Exception:ok=0;t1=time.time()
  if ok and E('SAMP'):
    P=sc.send('HeapProfiler.stopSampling')['profile'];S=collections.Counter();TT=collections.Counter()
    def nm(n):f=n['callFrame'];return f"{f['functionName'] or '이름없음'} {f['url'].split('/')[-1].split('?')[0]}:{f['lineNumber']+1}"
    def go_(n,path):
      k=nm(n);s=n['selfSize'];up=path+[k]
      if s:
        S[' < '.join(up[::-1][:4])]+=s
        for q in set(up):TT[q]+=s
      for ch in n['children']:go_(ch,up)
    sys.setrecursionlimit(9000);go_(P['head'],[]);print('  만든 것 모두 %.0f MB'%(sum(S.values())/1e6));[print('   %7.0f %s'%(v/1e6,k[:200])) for k,v in S.most_common(36)];print('  -- 딸린 것까지');[print('   %7.0f %s'%(v/1e6,k)) for k,v in TT.most_common(60)]
  if ok:p.wait_for_timeout(3000)
  pk=max(rs[n0:],key=lambda r:r[1]);print(f"{sys.argv[1]} DPR{E('DPR','1')} {'열림' if ok else '못 엶'} {t1-t0:.1f}초 · 열기 전 {base[1]}+그림칸 {base[2]} · 꼭대기 {pk[1]}+{pk[2]} MB ({pk[0]-t0:.1f}초째) · 끝 {rs[-1][1]}",flush=True)
  if E('CURVE'):
    last=-1
    for t,a,s in rs[n0:]:
      if t-last>.6:last=t;q=[x for u,x in ph if u<=t];print('  %5.1f %5d +%4d %s'%(t-t0,a,s,q[-1] if q else ''))
  if E('ALLOC'):
    if ok:alc.append((time.time(),'끝 '+p.evaluate("()=>Math.round(ALT/1e6)+' '+JSON.stringify(Object.entries(AL46).sort((a,b)=>b[1][0]-a[1][0]).slice(0,40).map(([k,v])=>[Math.round(v[0]/1e6),v[1],k]))")))
    for t,x in alc[-2:]:
      if t<t0:continue
      h,_,j=x.partition(' [');print('  새로 만든 배열 %.1f초째 %s MB'%(t-t0,h));[print('     ',*v) for v in json.loads('['+j)]
  if c:
    done=[0];c.on('Tracing.tracingComplete',lambda e:done.__setitem__(0,1));c.send('Tracing.end')
    for i in range(200):
      if done[0]:break
      time.sleep(.2);c.send('Browser.getVersion')
    json.dump(ev,open(out,'w'))
  go[0]=0;b.close()
if E('TRACE'):
  D=collections.defaultdict(dict)
  for e in ev:
    if e.get('ph')!='v':continue
    a=e['args']['dumps'].get('allocators');T=e['args']['dumps'].get('process_totals',{})
    q=D[(e['id'],e['pid'])];q['ts']=e['ts']
    if T:q['=상주']=int(T.get('resident_set_bytes','0'),16)/1e6
    for k,v in (a or {}).items():
      s=v.get('attrs',{}).get('size') or v.get('attrs',{}).get('effective_size')
      if s and k.count('/')<=2:q[k]=int(s['value'],16)/1e6
  pid=max(D,key=lambda k:D[k].get('v8/main',0) or D[k].get('v8',0))[1];L=sorted((q for k,q in D.items() if k[1]==pid),key=lambda q:q['ts']);t0=L[0]['ts']
  best=max(L,key=lambda q:sum(v for k,v in q.items() if k not in('ts','=상주') and '/' not in k));names=[k for k,v in sorted(best.items(),key=lambda x:-x[1]) if k!='ts'][:34]
  for k in names:print('  %-44s'%k[:44],*('%5.0f'%q.get(k,0) for q in L[::max(1,len(L)//16)]),'| 꼭대기 %5.0f'%best[k])
