#!/usr/bin/env python3
"""저장 그림(Still46: 안 움직이는 것은 한 번 그린 그림을 두고 움직이는 것만 매 장 그림)을 켜고 끈 화면이 점 하나까지 같은지: python3 tools/still_look.py <나올 폴더> <층…>   (AT=시작 분, RUN=도는 초, N=되풀이)
자리마다 저장 그림이 굳을 때까지 돌리고 → 그 자리에서 실제로 RUN초 움직인 뒤(문·승강기·에스컬레이터·광고·사람) 멈춰 켬/끔/끔 세 장. 끝에 철·시각을 바꾸고 바로 다음 장도 봄(낡은 그림이 남는지).
다른점 = 켬과 끔이 다른 점 수(끔끼리 다른 점은 뺌). 0이어야 함. 장당 = drawB5 한 번에 드는 계산 ms(그래픽 기다림 빼고는 못 가름, 켬/끔 견주기용)"""
import sys,os,io,json
import numpy as np
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');D=float(os.environ.get('DPR','2'));at=os.environ.get('AT','780');run=float(os.environ.get('RUN','6'));N=int(os.environ.get('N','2'));res={}
LV={'B1':0,**{f'{i+1}F':h for i,h in enumerate([0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5])}}
V=[('전체',0,None),('넓게',.5,70),('보통',.6,34),('가까이',2.2,14),('옆',.5,30,250,-20),('앞',.5,30,300,42)]   # 옆 = 에스컬레이터·승강기 쪽 매장, 앞 = 정문 쪽 매장
if os.environ.get('V'):V=[v for v in V if v[0] in os.environ['V']]
FRAME='''async n=>{let s=0;for(let i=0;i<n;i++){dirty=false;if(activeKey==='B1')B5.pose(readPose(),true);const t=performance.now();drawB5(0);s+=performance.now()-t;await new Promise(q=>setTimeout(q,0))}return s/n}'''
# 실제로 움직이는 동안 한 장에 드는 때(그리기가 끝날 때까지 기다림 = 점 하나 읽기). 켬/끔을 번갈아 재서 컴퓨터가 느려지는 것이 한쪽에 몰리지 않게
LIVE='''async n=>{const gl=R.getContext(),px=new Uint8Array(4),r={켬:[],끔:[]},s0={...Still46.stats};
 const one=()=>{const t=performance.now();drawB5(.05);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t}
 for(let k=0;k<4;k++)for(const on of [true,false]){Still46.on=on;for(let i=0;i<4;i++){one();await new Promise(q=>setTimeout(q,120))}const h=Still46.stats.held,f=Still46.stats.full;for(let i=0;i<n;i++){r[on?'켬':'끔'].push(one());await new Promise(q=>setTimeout(q,30))}if(on){r.h=(r.h||0)+Still46.stats.held-h;r.f=(r.f||0)+Still46.stats.full-f}}
 Still46.on=true;const m=a=>+a.sort((x,y)=>x-y)[a.length>>1].toFixed(1);return {켬가운데ms:m(r.켬),끔가운데ms:m(r.끔),저장으로그린장:r.h,온장:r.f,왜:{...Still46.stats.why}}}'''
ST='()=>({...Still46.stats,why:{...Still46.stats.why},tri:(state.b5?.base?.triangles||0),calls:(state.b5?.base?.calls||0)})'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for f in sys.argv[2:]:
    # 폰과 같은 길(정밀 모드·표본 1)로: 폰으로 알림
    c=b.new_context(viewport={'width':390,'height':760},device_scale_factor=D,is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 15; SM-S906N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
    p=c.new_page();p.set_default_timeout(500000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at={at}&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(4000);print(f,'정밀',p.evaluate('[window.ANS_HIGH35,rt.samples,rt.width,rt.height,devicePixelRatio]'),er[:2],flush=True)
    p.evaluate('async()=>{for(let i=0,ok=0;i<120&&ok<3;i++){dirty=true;await new Promise(q=>setTimeout(q,800));ok=!Mesh45.waiting&&!window.FloorPerf37?.stats?.pending?ok+1:0}}')
    def shot():return np.asarray(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')).astype(int)
    def trio(name,extra=''):
      p.evaluate('()=>{loadingFloor=true}')   # 찍는 동안 화면 고리가 끼어들어 딴 장을 그리지 않게
      try:return trio2(name,extra)
      finally:p.evaluate('()=>{loadingFloor=null}')
    def trio2(name,extra):
      st=p.evaluate(ST)
      # 저장 그림을 실제로 쓴 장을 찍음(안 굳으면 '안 씀'으로 적음)
      use=0
      for _ in range(14):
        h0=p.evaluate('Still46.stats.held');on=p.evaluate(FRAME,1);use=p.evaluate('Still46.stats.held')-h0
        if use:on=p.evaluate(FRAME,2);use=p.evaluate('Still46.stats.held')-h0;break
      A=shot();st1=p.evaluate(ST);p.evaluate('()=>{Still46.on=false}');off=p.evaluate(FRAME,3);B=shot();so=p.evaluate(ST);p.evaluate(FRAME,1);C=shot();p.evaluate('()=>{Still46.on=true}')
      d=np.abs(A-B).max(2);n=np.abs(B-C).max(2);bad=(d>0)&(n==0);r=dict(씀='씀' if use>=2 and st1.get('last')=='저장' else '안 씀',다른점=int(bad.sum()),크게=int(((d>12)&(n==0)).sum()),끔끼리=int((n>0).sum()),켬=dict(장당ms=round(on,1),세모=st1['tri'],호출=st1['calls']),끔=dict(장당ms=round(off,1),세모=so['tri'],호출=so['calls']),굳음=st1.get('still'),매장=st1.get('live'),구움=st['bakes'],쓴장=st['held'],온장=st['full'],견줌ms=round(st1.get('ms',0),2),까닭=st['why'])
      res[f+' '+name]=r;print('  ',name,extra,json.dumps(r,ensure_ascii=False),er[:3],flush=True)
      if 1:
        m=np.stack([bad*255]*3,2).astype('uint8');Image.fromarray(np.concatenate([B.astype('uint8'),A.astype('uint8'),m],1)).save(f'{out}/{f}_{name}.jpg',quality=88)
      return st1
    for i,(n,a,h,*xz) in enumerate(V):
      if h is not None:p.evaluate('q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}',[xz[0] if xz else 300,LV[f]+1,xz[1] if xz else -16 if h>20 else -45,a,.95,h])
      for k in range(N):
        p.evaluate('()=>{paused=false}');p.wait_for_timeout(int(run*1000));p.evaluate('()=>{paused=true}');p.wait_for_timeout(700);st=trio(f'{n}{k}')
      if os.environ.get('LIVE','1')!='0':
        p.evaluate('()=>{loadingFloor=true}');L=p.evaluate(LIVE,8);p.evaluate('()=>{loadingFloor=null}');res[f'{f} {n} 움직일 때']=L;print('   움직일 때',n,json.dumps(L,ensure_ascii=False),flush=True)
      if i==0:print('   매 장 그리는 것',st.get('names'),flush=True)
    # 바뀌는 순간: 철·불빛·시각을 바꾸고 바로 다음 장
    # (12/27 까지는 Day33.minute 에 적기만 해 시각이 안 바뀌었음: 밤 검사가 헛것 → seek 로)
    for nm,m in [('저녁18시반',1110),('밤20시10분',1210),('밤21시',1262),('다시낮',900)]:
      js=f'()=>{{Day33.seek({m});dirty=true;window.B5?.resize?.()}}'
      try:p.evaluate(js);p.evaluate('()=>{paused=false}');p.wait_for_timeout(2500);p.evaluate('()=>{paused=true}');p.wait_for_timeout(500);trio(nm,str(p.evaluate('[Math.round(Day33.state().minute??Day33.minute),day]')))
      except Exception as e:print('   ',nm,'못 함',str(e)[:200],flush=True)
    c.close();json.dump(res,open(f"{out}/저장그림_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1)   # 층마다 적음(시간이 다 되어 끊겨도 남게)
  b.close()
