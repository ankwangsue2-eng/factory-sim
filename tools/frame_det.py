#!/usr/bin/env python3
"""손으로 넘기는 시계로 정해진 장 수를 그려 계산 시간과 뼈대 지문을 냄. det.py <층> <나올 json>  (PORT N=60 DT=.2 H= OFF= DEPTH TH)"""
import sys,os,json,collections
from playwright.sync_api import sync_playwright
f,out=sys.argv[1:3];E=os.environ.get;port=E('PORT','8977');N=int(E('N','60'));DT=float(E('DT','.2'))
STUB='''()=>{const G=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','clearBufferfv','clearBufferfi','blitFramebuffer','generateMipmap'])G[n]=function(){}
 const e=R.getContext().getExtension('WEBGL_multi_draw');if(e){const P=Object.getPrototypeOf(e);for(const n of Object.getOwnPropertyNames(P))if(/^multiDraw/.test(n)){P[n]=function(){};e[n]=function(){}}}}'''
RUN='''([n,dt])=>{const T=[],H=[];for(let i=0;i<n;i++){const a=performance.now();(lower?drawB5:draw)(dt);T.push(performance.now()-a);const L=window.People6?.live;if(!L?.batch){H.push([0,0]);continue}const b=L.batch,l=L.control.latest;let h=0;const u=new Uint32Array(b.matrices.buffer,b.matrices.byteOffset,l.length*288);for(let k=0;k<u.length;k++)h=(Math.imul(h,31)+u[k])|0;H.push([l.length,h])}return [T,H]}'''
# 한 장에 그래픽카드로 올리는 양(MB)과 그리라고 시키는 세모(백만)
UP='''async([n,dt])=>{const G=WebGL2RenderingContext.prototype;let b=0,t=0,tri=0,k=0;const f=G.bufferSubData,x=G.texSubImage2D,o={};
 G.bufferSubData=function(...a){b+=a[4]?a[4]*a[2].BYTES_PER_ELEMENT:a[2]?.byteLength||0;return f.apply(this,a)};G.texSubImage2D=function(...a){if(a.length>8)t+=a[4]*a[5]*4*(a[7]===5126?4:1);return x.apply(this,a)}
 for(const [m,i] of [['drawElements',1],['drawArrays',2],['drawElementsInstanced',1],['drawArraysInstanced',2]]){o[m]=G[m];G[m]=function(...a){k++;tri+=a[i]/3*(m.endsWith('Instanced')?a[a.length-1]:1);return o[m].apply(this,a)}}
 for(let i=0;i<n;i++)(lower?drawB5:draw)(dt);G.bufferSubData=f;G.texSubImage2D=x;for(const m in o)G[m]=o[m];return [b/n/1e6,t/n/1e6,tri/n/1e6,k/n].map(v=>+v.toFixed(2))}'''
BAD=[]
def main():
 with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--no-proxy-server','--disable-background-networking'])
  p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=1);p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
  p.add_init_script("{let s=7;Math.random=()=>{s=(s+0x6d2b79f5)|0;let n=Math.imul(s^s>>>15,1|s);n^=n+Math.imul(n^n>>>7,61|n);return((n^n>>>14)>>>0)/4294967296}}")
  if E('NOBAKE'):p.add_init_script('globalThis.ANS_BAKE46=false')
  if E('NOSHAPE'):p.add_init_script('globalThis.ANS_SHAPE46=false')
  if E('OFF'):p.add_init_script('globalThis.ANS_CALC46=false')
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+E('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('async k=>{const r=k==="외부"||await enterFloor(k);paused=true;return !!r}',f);p.wait_for_timeout(6000)
  p.evaluate('async()=>{for(let i=0;i<120&&(window.FloorPerf37?.stats?.pending||Mesh45.waiting);i++)await new Promise(r=>setTimeout(r,250))}')
  if E('H'):p.evaluate('h=>{const q=readPose();finishInertia();armed=false;view=-2;q[5]=h;setPose(q);dirty=true}',float(E('H')));p.wait_for_timeout(4000)
  p.evaluate(STUB);p.evaluate(RUN,[40,DT])
  c=p.context.new_cdp_session(p);c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':150});
  T,H=[],[];c.send('Profiler.start')
  for i in range(N//10):t,h=p.evaluate(RUN,[10,DT]);T+=t;H+=h
  P=c.send('Profiler.stop')['profile'];up=p.evaluate(UP,[20,DT]);b.close()
 M={n['id']:n for n in P['nodes']};S=collections.Counter()
 for i,d in zip(P['samples'],P['timeDeltas']):S[i]+=d/1000/N
 name=lambda n:n['callFrame']['functionName']+' '+n['callFrame']['url'].split('/')[-1].split('?')[0]+':'+str(n['callFrame']['lineNumber']+1)
 def tot(i):
  n=M[i];n['t']=S[i]+sum(tot(c) for c in n.get('children',[]));return n['t']
 sys.setrecursionlimit(9999);root=P['nodes'][0]['id'];tot(root)
 # 사람 계산 = 걷기(life.advance)+그리기 준비(life.paint). 겹쳐 세지 않게 가장 위 것만
 def folk(i):
  n=M[i];return n['t'] if n['callFrame']['functionName'] in('life.advance','life.paint') else sum(folk(c) for c in n.get('children',[]))
 who=folk(root)
 if E('LIMIT') and up[0]>float(E('LIMIT')):print('실패: 가만히 있는 화면인데 한 장에 점 자료를',up[0],'MB 올림(기준',E('LIMIT'),')');BAD.append(f)
 T.sort();print(f,'가운데',round(T[len(T)//2],1),'평균',round(sum(T)/len(T),1),'사람 계산',round(who,1),'사람',H[0][0],H[-1][0],'올림 MB 점/그림·세모 백만·번',up,'지문',H[0][1],H[N//2][1],H[-1][1],er[:2])
 th=float(E('TH','.6'))
 def show(i,d):
  n=M[i]
  if n['t']<th or d>int(E('DEPTH','30')):return
  print(' '*d+f"{n['t']:.2f} ({S[i]:.2f})",name(n))
  for c in sorted(n.get('children',[]),key=lambda c:-M[c]['t']):show(c,d+1)
 with open(out+'.txt','w') as F:
  import contextlib
  with contextlib.redirect_stdout(F):show(root,0)
 s=collections.Counter();
 for i in S:s[name(M[i])]+=S[i]
 json.dump(dict(T=T,H=H,self=s.most_common(300)),open(out,'w'),ensure_ascii=False)
 print(' | '.join(f'{v:.2f} {k}' for k,v in s.most_common(int(E('TOP','50')))))
main();sys.exit(1 if BAD else 0)
