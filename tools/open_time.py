#!/usr/bin/env python3
"""여는 시간표: python3 tools/open_time.py <이름> [층 …]   (12/29)
깃허브처럼 주는 서버(HTTP/2·gzip, node tools/pages_like.cjs)에서 바깥을 처음 열고(저장된 것 없음) 층을 하나씩 열며, 단계 시각·받은 양·주 실행선이 한 일(풀기/계산/그래픽 명령)·오래 걸린 함수를 적음 → out/여는시간_<이름>.json
환경: GPU=fake(그리기는 비우고 셰이더 하나 LAG(120)ms·동시 6개로 흉내: 진짜 카드에서 '기다리는' 모양) PORT(8993) CPU=몇 배 느리게(1) NET=1(50Mbps·40ms) SIZE=300x500 Q=&... PROF=0(함수 기록 끔) REST=층 사이 쉼(3000) REST1=첫 층 앞 쉼(셰이더 맡기가 끝나게 45000) TWICE=1(두 번째 여는 것도) PHONE=1(폰 이름표까지) FULL=1(새로 만든 셰이더 글까지 적음 → shade_pack.cjs 에 *_twin.json 으로) HC=12(코어 수를 속임) TOUCH=0(컴퓨터 갈래: 손가락 없음, SIZE 는 641 넘게) RAW=1(함수 기록 통째로 → open_tree.py)
그래픽카드 없는 컴퓨터에서는 그리기가 느리게 나오므로 '그래픽' 칸은 전·후 견주기로만 봄."""
import json,os,sys,time
from playwright.sync_api import sync_playwright
name=sys.argv[1];floors=sys.argv[2:];E=os.environ.get;exe=E('CHROME_EXE');os.makedirs('out',exist_ok=True)
W,H=map(int,E('SIZE','300x500').split('x'));GPU=E('GPU')
HOOK=r'''(()=>{performance.setResourceTimingBufferSize(4000);const RS=[];const O=window.OT={get res(){return performance.getEntriesByType('resource')},gl:{},n:{},parse:0,atob:0,json:0,mark:[],prog:0,up:0};
const t=(o,k,b)=>{const f=o?.[k];if(!f)return;o[k]=function(...a){const s=performance.now();try{return f.apply(this,a)}finally{O[b]+=performance.now()-s}}}
t(window,'atob','atob');t(JSON,'parse','json')
const G=window.WebGL2RenderingContext?.prototype;if(G)for(const k of ['compileShader','linkProgram','getProgramParameter','getProgramInfoLog','getShaderInfoLog','getShaderParameter','getUniformLocation','getActiveUniform','texImage2D','texSubImage2D','texImage3D','texSubImage3D','bufferData','bufferSubData','generateMipmap','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','readPixels','finish','clientWaitSync','getError','checkFramebufferStatus']){const f=G[k];if(f)G[k]=function(...a){const s=performance.now();try{return f.apply(this,a)}finally{O.gl[k]=(O.gl[k]||0)+performance.now()-s;O.n[k]=(O.n[k]||0)+1}}}
let H0;const iv=setInterval(()=>{if(window.R6Health&&R6Health.watch&&!H0){H0=R6Health.watch;R6Health.watch=function(s,...a){O.mark.push([Math.round(performance.now()),s]);return H0.call(this,s,...a)}}},1)
new PerformanceObserver(l=>{for(const e of l.getEntries())(O.long??=[]).push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})
})()'''
FAKE=r'''(()=>{const P=WebGL2RenderingContext.prototype,LAG=%s,born=new WeakMap();let ends=[]
const lp=P.linkProgram;P.linkProgram=function(p){const t=performance.now();ends=ends.filter(e=>e>t);const e=t+LAG*Math.max(1,ends.length/4);ends.push(e);born.set(p,e);return lp.call(this,p)}
const ge=P.getExtension;P.getExtension=function(k){return k==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:37297}:ge.call(this,k)}
const g=P.getProgramParameter;P.getProgramParameter=function(p,k){const left=(born.get(p)||0)-performance.now();if(k===37297)return left<=0;if(k===35718&&left>0){OT.forced=(OT.forced||0)+left;const e=performance.now()+left;while(performance.now()<e);}return g.call(this,p,k)}
for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap'])P[n]=function(){}})()'''%int(E('LAG','120'))
GET='''t0=>{const r=OT.res.filter(e=>e.startTime>=t0-1),nav=performance.getEntriesByType('navigation')[0];const by={};for(const e of r){const n=e.name.split('/').slice(-2).join('/').split('?')[0];by[n]=[+(e.startTime-t0).toFixed(0),+(e.responseEnd-t0).toFixed(0),Math.round(e.encodedBodySize/1024),Math.round(e.decodedBodySize/1024)]}
return {urls:r.map(e=>e.name).filter(n=>/\/a26\//.test(n)&&/^https/.test(n)).map(n=>decodeURI(n.split('/a26/')[1])),files:r.length,KB:Math.round(r.reduce((s,e)=>s+e.encodedBodySize,t0?0:nav.encodedBodySize)/1024),KBopen:Math.round(r.reduce((s,e)=>s+e.decodedBodySize,0)/1024),last:Math.round(Math.max(0,...r.map(e=>e.responseEnd))-t0),by,OT:JSON.parse(JSON.stringify({...OT,res:0})),stages:boot.stats.stages,first:boot.stats.firstPaintMs,full:boot.stats.fullMs,link:window.Link46?.stats,shade:window.Shade47?{...Shade47.stats,misses:Shade47.stats.misses.map(k=>k.slice(0,4)+/SHADER_NAME (.*)/.exec(k)?.[1]+(k.length>500?' '+k.length:'')),full:window.SHADEFULL?Shade47.stats.misses:0}:0,g46:window.GPU46?.stats,pre:boot.stats.basementPreview,b5:window.state?.b5Startup,progs:window.R?.info?.programs?.length}}'''
SET='''()=>{for(const k in OT){if(k!=='res'&&typeof OT[k]==='number')OT[k]=0}OT.gl={};OT.n={};OT.mark=[];OT.long=[]}'''
def seg(P,marks,t0,off):
  # 단계마다 일한 ms/쉰 ms 와 가장 오래 걸린 함수(그 함수가 부른 것 포함, 게임 코드만)
  N={n['id']:n for n in P['nodes']};U={c:n['id'] for n in P['nodes'] for c in n.get('children',[])};t=P['startTime']/1e3+off;rows=[]
  for a,b in marks:
    if rows and a-rows[-1][0]<60:rows[-1][1]+=' / '+b.split('·')[-1].strip();continue
    rows.append([a,b,0,0,{}])
  if not rows:return []
  rows=[[t0,'시작',0,0,{}]]+rows;j=0
  for i,d in zip(P['samples'],P['timeDeltas']):
    d/=1e3;t+=d
    while j+1<len(rows) and t>=rows[j+1][0]:j+=1
    n=N[i]['callFrame']['functionName']
    if n in('(idle)','(program)'):rows[j][3 if n=='(idle)' else 2]+=d;continue
    rows[j][2]+=d;q=i;seen=set()
    while q:
      c=N[q]['callFrame'];k=c['functionName']+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)
      if c['url'] and k not in seen:seen.add(k);rows[j][4][k]=rows[j][4].get(k,0)+d
      q=U.get(q)
  return [[round(r[0]-t0),r[1][:60],round(r[2]),round(r[3]),[[k,round(v)] for k,v in sorted(r[4].items(),key=lambda x:-x[1])[:9] if v>40]] for r in rows if r[2]+r[3]>30]
def prof(P):
  N={n['id']:n for n in P['nodes']};S={};F={}
  for i,d in zip(P['samples'],P['timeDeltas']):
    q=N[i]['callFrame'];f=q['url'].split('/')[-1].split('?')[0];k=q['functionName']+' '+f+':'+str(q['lineNumber']+1);S[k]=S.get(k,0)+d/1e3;F[f or q['functionName']]=F.get(f or q['functionName'],0)+d/1e3
  t=lambda D,n:[[k,round(v)] for k,v in sorted(D.items(),key=lambda x:-x[1])[:n]]
  return {'함수':t(S,45),'파일':t(F,30)}
def show(f,r):
  o=r['OT'];g=o['gl'];s=lambda *k:round(sum(g.get(x,0) for x in k));L=o.get('long') or []
  print(f"== {f}: 처음 보임 {r.get('seen')} · 다 됨 {r['done']} ms | 받기 {r['files']}개 {r['KB']}KB(풀면 {r['KBopen']}) 마지막 {r['last']} | 글자풀기 {round(o['atob'])}+{round(o['json'])} | 셰이더 {s('compileShader','linkProgram','getProgramParameter','getProgramInfoLog','getUniformLocation','getActiveUniform')} ({o['n'].get('linkProgram',0)}개) 그림올림 {s('texImage2D','texSubImage2D','texImage3D','texSubImage3D','generateMipmap')} 버퍼 {s('bufferData','bufferSubData')} 그리기 {s('drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear')} 기다림 {s('readPixels','finish','clientWaitSync','checkFramebufferStatus')} | 붙잡힘 {round(o.get('forced') or 0)} | 긴 일 {len(L)}개 합 {sum(x[1] for x in L)} 가장 {max([x[1] for x in L] or [0])}")
  if r.get('shade'):print('   셰이더 맡기',{k:v for k,v in r['shade'].items() if k not in('misses','full')},r['shade']['misses'][-12:],'| 첫 그리기',(r.get('g46') or {}).get('first'))
  for q in r.get('seg') or []:print('   >',q[0],q[1],'일',q[2],'쉼',q[3],' '.join(f'{k}={v}' for k,v in q[4]))
  for k,v in (r.get('prof') or {}).get('함수',[])[:22]:print('      ',v,k)
  sys.stdout.flush()
R={}
with sync_playwright() as w:
  gpu=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog'] if GPU in (None,'fake') else []
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--ignore-gpu-blocklist','--disable-dev-shm-usage','--ignore-certificate-errors','--autoplay-policy=no-user-gesture-required']+gpu)
  x=b.new_context(viewport={'width':W,'height':H},ignore_https_errors=True,has_touch=E('TOUCH','1')=='1',**({'is_mobile':True,'user_agent':'Mozilla/5.0 (Linux; Android 15; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'} if E('PHONE')=='1' else {}),device_scale_factor=float(E('DPR','1')))
  p=x.new_page();p.set_default_timeout(150000);p.on('pageerror',lambda e:print('오류',str(e)[:300]));p.add_init_script(HOOK+f";globalThis.SHADEFULL={'1' if E('FULL') else '0'};globalThis.ANS_WEATHER='{E('WEATHER','맑음')}'"+(f";Object.defineProperty(navigator,'hardwareConcurrency',{{value:{E('HC')}}})" if E('HC') else ''))
  if GPU=='fake':p.add_init_script(FAKE);c=x.new_cdp_session(p)
  c.send('Network.enable')
  if E('NET')=='1':c.send('Network.emulateNetworkConditions',{'offline':False,'latency':40,'downloadThroughput':50e6/8,'uploadThroughput':10e6/8})
  if float(E('CPU','1'))>1:c.send('Emulation.setCPUThrottlingRate',{'rate':float(E('CPU'))})
  P=E('PROF','1')=='1'
  def go(f,fn):
    if P:c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':int(E('TICK','1000'))});c.send('Profiler.start')
    r=fn()
    if P:
      Q=c.send('Profiler.stop')['profile'];r['prof']=prof(Q)
      if E('RAW')=='1':json.dump({'p':Q,'off':p.evaluate('()=>performance.now()')-Q['endTime']/1e3,'t0':r['t0'],'marks':r['OT']['mark'],'stages':r['stages']},open(f'out/prof_{name}_{f}.json','w'))
      off=p.evaluate('()=>performance.now()')-Q['endTime']/1e3
      r['seg']=seg(Q,sorted(r['OT']['mark']+[[a,'*'+n] for n,a in r['stages'] if a>r['t0']]),r['t0'],off)
    R[f]=r;show(f,r);json.dump(R,open(f'out/여는시간_{name}.json','w'),ensure_ascii=False)
  url=f"{E('BASE','https://127.0.0.1:'+E('PORT','8993'))}/a26/index.html?people=1{E('Q','')}"
  def out():
    p.goto(url,wait_until='commit');p.wait_for_function('()=>window.ready&&window.boot');p.evaluate('async()=>!!(await window.ready)');r=p.evaluate(GET,0);r.update(t0=0,seen=round(r['first'] or 0),done=round(r['full'] or 0));return r
  go('바깥',out)
  for i,f in enumerate(floors):
    p.wait_for_timeout(int(E('REST','3000')) if i or not E('REST1') else int(E('REST1')));p.evaluate(SET)
    def fl():
      t=p.evaluate("async k=>{const t=performance.now();window.OTS=0;const w=setInterval(()=>{if(!OTS&&window.B5?.level===k&&boot.stats.basementPreview>t)OTS=boot.stats.basementPreview-t},20);await enterFloor(k);clearInterval(w);return [t,performance.now()-t,OTS]}",f)
      r=p.evaluate(GET,t[0]);r.update(t0=round(t[0]),done=round(t[1]),seen=round(t[2] or 0),firsts=p.evaluate('()=>GPU46?.stats?.first'));print('   첫 그리기',r['firsts']);return r
    go(f,fl)
  if E('TWICE')=='1':go('바깥 다시',out)
  b.close()
