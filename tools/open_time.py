#!/usr/bin/env python3
"""여는 시간표: python3 tools/open_time.py <이름> [층 …]   (12/29)
깃허브처럼 주는 서버(HTTP/2·gzip, node tools/pages_like.cjs)에서 바깥을 처음 열고(저장된 것 없음) 층을 하나씩 열며, 단계 시각·받은 양·주 실행선이 한 일(풀기/계산/그래픽 명령)·오래 걸린 함수를 적음 → out/여는시간_<이름>.json
환경: PORT(8993) CPU=몇 배 느리게(1) NET=1(50Mbps·40ms) SIZE=300x500 Q=&... PROF=0(함수 기록 끔) TWICE=1(두 번째 여는 것도)
그래픽카드 없는 컴퓨터에서는 그리기가 느리게 나오므로 '그래픽' 칸은 전·후 견주기로만 봄."""
import json,os,sys,time
from playwright.sync_api import sync_playwright
name=sys.argv[1];floors=sys.argv[2:];E=os.environ.get;exe=E('CHROME_EXE');os.makedirs('out',exist_ok=True)
W,H=map(int,E('SIZE','300x500').split('x'));GPU=E('GPU')
HOOK=r'''(()=>{const O=window.OT={gl:{},n:{},parse:0,atob:0,json:0,mark:[],prog:0,up:0};
const t=(o,k,b)=>{const f=o?.[k];if(!f)return;o[k]=function(...a){const s=performance.now();try{return f.apply(this,a)}finally{O[b]+=performance.now()-s}}}
t(window,'atob','atob');t(JSON,'parse','json')
const G=window.WebGL2RenderingContext?.prototype;if(G)for(const k of ['compileShader','linkProgram','getProgramParameter','getProgramInfoLog','getShaderInfoLog','getShaderParameter','getUniformLocation','getActiveUniform','texImage2D','texSubImage2D','texImage3D','texSubImage3D','bufferData','bufferSubData','generateMipmap','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','readPixels','finish','clientWaitSync','getError','checkFramebufferStatus']){const f=G[k];if(f)G[k]=function(...a){const s=performance.now();try{return f.apply(this,a)}finally{O.gl[k]=(O.gl[k]||0)+performance.now()-s;O.n[k]=(O.n[k]||0)+1}}}
let H0;const iv=setInterval(()=>{if(window.R6Health&&R6Health.watch&&!H0){H0=R6Health.watch;R6Health.watch=function(s,...a){O.mark.push([Math.round(performance.now()),s]);return H0.call(this,s,...a)}}},1)
new PerformanceObserver(l=>{for(const e of l.getEntries())(O.long??=[]).push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})
})()'''
GET='''t0=>{const r=performance.getEntriesByType('resource').filter(e=>e.startTime>=t0-1),nav=performance.getEntriesByType('navigation')[0];const by={};for(const e of r){const n=e.name.split('/').slice(-2).join('/').split('?')[0];by[n]=[+(e.startTime-t0).toFixed(0),+(e.responseEnd-t0).toFixed(0),Math.round(e.encodedBodySize/1024),Math.round(e.decodedBodySize/1024)]}
return {files:r.length,KB:Math.round(r.reduce((s,e)=>s+e.encodedBodySize,t0?0:nav.encodedBodySize)/1024),KBopen:Math.round(r.reduce((s,e)=>s+e.decodedBodySize,0)/1024),last:Math.round(Math.max(0,...r.map(e=>e.responseEnd))-t0),by,OT:JSON.parse(JSON.stringify(OT)),stages:boot.stats.stages,first:boot.stats.firstPaintMs,full:boot.stats.fullMs,link:window.Link46?.stats,pre:boot.stats.basementPreview,b5:window.state?.b5Startup,progs:window.R?.info?.programs?.length}}'''
SET='''()=>{for(const k in OT){if(typeof OT[k]==='number')OT[k]=0}OT.gl={};OT.n={};OT.mark=[];OT.long=[]}'''
def prof(P):
  N={n['id']:n for n in P['nodes']};S={};F={}
  for i,d in zip(P['samples'],P['timeDeltas']):
    q=N[i]['callFrame'];f=q['url'].split('/')[-1].split('?')[0];k=q['functionName']+' '+f+':'+str(q['lineNumber']+1);S[k]=S.get(k,0)+d/1e3;F[f or q['functionName']]=F.get(f or q['functionName'],0)+d/1e3
  t=lambda D,n:[[k,round(v)] for k,v in sorted(D.items(),key=lambda x:-x[1])[:n]]
  return {'함수':t(S,45),'파일':t(F,30)}
def show(f,r):
  o=r['OT'];g=o['gl'];s=lambda *k:round(sum(g.get(x,0) for x in k));L=o.get('long') or []
  print(f"== {f}: 처음 보임 {r.get('seen')} · 다 됨 {r['done']} ms | 받기 {r['files']}개 {r['KB']}KB(풀면 {r['KBopen']}) 마지막 {r['last']} | 글자풀기 {round(o['atob'])}+{round(o['json'])} | 셰이더 {s('compileShader','linkProgram','getProgramParameter','getProgramInfoLog','getUniformLocation','getActiveUniform')} ({o['n'].get('linkProgram',0)}개) 그림올림 {s('texImage2D','texSubImage2D','texImage3D','texSubImage3D','generateMipmap')} 버퍼 {s('bufferData','bufferSubData')} 그리기 {s('drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear')} 기다림 {s('readPixels','finish','clientWaitSync','checkFramebufferStatus')} | 긴 일 {len(L)}개 합 {sum(x[1] for x in L)} 가장 {max([x[1] for x in L] or [0])}")
  print('   ',' → '.join(f'{b} {a-r["t0"]}' for a,b in o['mark']))
  for k,v in (r.get('prof') or {}).get('함수',[])[:22]:print('      ',v,k)
  sys.stdout.flush()
R={}
with sync_playwright() as w:
  gpu=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog'] if not GPU else []
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--ignore-gpu-blocklist','--disable-dev-shm-usage','--ignore-certificate-errors','--autoplay-policy=no-user-gesture-required']+gpu)
  x=b.new_context(viewport={'width':W,'height':H},ignore_https_errors=True,has_touch=True,device_scale_factor=float(E('DPR','1')))
  p=x.new_page();p.set_default_timeout(900000);p.on('pageerror',lambda e:print('오류',str(e)[:300]));p.add_init_script(HOOK);c=x.new_cdp_session(p)
  c.send('Network.enable')
  if E('NET')=='1':c.send('Network.emulateNetworkConditions',{'offline':False,'latency':40,'downloadThroughput':50e6/8,'uploadThroughput':10e6/8})
  if float(E('CPU','1'))>1:c.send('Emulation.setCPUThrottlingRate',{'rate':float(E('CPU'))})
  P=E('PROF','1')=='1'
  def go(f,fn):
    if P:c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':1000});c.send('Profiler.start')
    r=fn()
    if P:r['prof']=prof(c.send('Profiler.stop')['profile'])
    R[f]=r;show(f,r);json.dump(R,open(f'out/여는시간_{name}.json','w'),ensure_ascii=False)
  url=f"https://127.0.0.1:{E('PORT','8993')}/a26/index.html?people=1{E('Q','')}"
  def out():
    p.goto(url,wait_until='commit');p.wait_for_function('()=>window.ready&&window.boot');p.evaluate('async()=>!!(await window.ready)');r=p.evaluate(GET,0);r.update(t0=0,seen=round(r['first'] or 0),done=round(r['full'] or 0));return r
  go('바깥',out)
  for f in floors:
    p.wait_for_timeout(int(E('REST','3000')));p.evaluate(SET)
    def fl():
      t=p.evaluate("async k=>{const t=performance.now();window.OTS=0;const w=setInterval(()=>{if(!OTS&&window.B5?.level===k&&boot.stats.basementPreview>t)OTS=boot.stats.basementPreview-t},20);await enterFloor(k);clearInterval(w);return [t,performance.now()-t,OTS]}",f)
      r=p.evaluate(GET,t[0]);r.update(t0=round(t[0]),done=round(t[1]),seen=round(t[2] or 0));return r
    go(f,fl)
  if E('TWICE')=='1':go('바깥 다시',out)
  b.close()
