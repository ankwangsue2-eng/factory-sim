#!/usr/bin/env python3
"""저장 그림(Still46: 안 움직이는 것은 한 번 그린 그림을 두고 움직이는 것만 매 장 그림)을 켜고 끈 화면이 점 하나까지 같은지: python3 tools/still_look.py <나올 폴더> <층…>   (AT=시작 분, RUN=도는 초, N=되풀이)
자리마다 저장 그림이 굳을 때까지 돌리고 → 그 자리에서 실제로 RUN초 움직인 뒤(문·승강기·에스컬레이터·광고·사람) 멈춰 켬/끔/끔 세 장. 끝에 철·시각을 바꾸고 바로 다음 장도 봄(낡은 그림이 남는지).
다른점 = 켬과 끔이 다른 점 수(끔끼리 다른 점은 뺌). 0이어야 함. 장당 = drawB5 한 번에 드는 계산 ms(그래픽 기다림 빼고는 못 가름, 켬/끔 견주기용)"""
import sys,os,io,json,base64
import numpy as np
from scipy import ndimage
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');D=float(os.environ.get('DPR','2'));at=os.environ.get('AT','780');run=float(os.environ.get('RUN','6'));N=int(os.environ.get('N','2'));res={}
LV={'B1':0,**{f'{i+1}F':h for i,h in enumerate([0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5])}}
V=[('전체',0,None),('넓게',.5,70),('보통',.6,34),('가까이',2.2,14),('옆',.5,30,266,-20),('앞',.5,30,300,18),('문앞',.5,13,300,30),('곁가까이',.5,13,266,-10)]   # 옆 = 에스컬레이터·승강기 쪽 매장, 앞 = 정문 쪽 매장
if os.environ.get('V'):V=[v for v in V if v[0] in os.environ['V']]
FRAME='''async n=>{let s=0;for(let i=0;i<n;i++){dirty=false;if(activeKey==='B1')B5.pose(readPose(),true);const t=performance.now();drawB5(0);s+=performance.now()-t;await new Promise(q=>setTimeout(q,0))}return s/n}'''
# 실제로 움직이는 동안 한 장에 드는 때(그리기가 끝날 때까지 기다림 = 점 하나 읽기). 켬/끔을 번갈아 재서 컴퓨터가 느려지는 것이 한쪽에 몰리지 않게
LIVE='''async n=>{const gl=R.getContext(),px=new Uint8Array(4),K=['전','바깥만','다'],r={},cnt={};for(const k of K){r[k]=[];cnt[k]=[0,0,0,0]}
 const one=()=>{const t=performance.now();drawB5(.05);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t},at=()=>[Still46.stats.held||0,Still46.stats.full||0,(Still46.whole||0),(Still46.boxes||0)]
 for(let q=0;q<3;q++)for(const k of K){Still46.part=k!=='전';Still46.on=k==='다';B5.resize?.();for(let i=0;i<5;i++){one();await new Promise(q=>setTimeout(q,150))}const a=at();for(let i=0;i<n;i++){r[k].push(one());await new Promise(q=>setTimeout(q,20))}const b=at();b.forEach((v,i)=>cnt[k][i]+=v-a[i])}
 Still46.on=Still46.part=true;const o={};for(const k of K){const a=r[k].sort((x,y)=>x-y);o[k]={가운데:+a[a.length>>1].toFixed(1),평균:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1),저장:cnt[k][0],온장:cnt[k][1],바깥통째:cnt[k][2],바깥네모:cnt[k][3]}}return o}'''
ST='()=>({...Still46.stats,boxes:Still46.boxes||0,why:{...Still46.stats.why},tri:(state.b5?.base?.triangles||0),calls:(state.b5?.base?.calls||0)})'
# 움직이는 동안 이어 찍기: 저장 그림으로 그린 장마다 바로 그 자리에서 다 그린 장(peek)과 견줌. 문은 억지로 열고 닫음. 끝에 굳은 물건을 하나씩 숨겨 다음 장에 바로 사라지는지도 봄
def film(p,f,pic,trio):
  for name,q in [('옆',[266,LV[f]+1,-20,.5,.95,30]),('문앞',[300,LV[f]+1,24,.5,.95,24])]:
    p.evaluate('q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true;loadingFloor=true}',q)
    for _ in range(12):p.evaluate('async()=>{drawB5(.05);await new Promise(r=>setTimeout(r,60))}')
    bad=big=held=moved=0;prev=None;worst=None;doors=0
    for i in range(36):
      if i in (2,10,18,24):doors=p.evaluate('v=>DOORS(v)',{2:.35,10:.8,18:.5,24:0}[i])   # 게임이 연 문 + 사람 엔진이 배경에서 떼어 움직이는 문짝(leaf6) 모두
      z=p.evaluate('()=>{TICK(120);const h=Still46.stats.held;drawB5(.1);const u=Still46.stats.held>h,A=GRAB();Still46.peek=true;TICK(1);drawB5(1e-4);/* dt 0 이면 바깥 사람·차를 안 그림 */const B=GRAB();TICK(1);drawB5(1e-4);const B2=GRAB();Still46.peek=false;return [u,A,B,B2]}');last,A,B=z[0],pic(z[1]),pic(z[2]);people=ndimage.binary_dilation(np.abs(B-pic(z[3])).max(2)>0,iterations=4)
      held+=last;d=np.abs(A-B).max(2)*~people;b=int((d>12).sum())
      if last:bad+=int((d>0).sum());big+=b   # 저장 그림으로 그린 장만 셈
      if prev is not None:moved+=int((np.abs(A-prev).max(2)>12).sum())
      if last and (worst is None or b>worst[0]):worst=(b,A,B,d)
      prev=A
    p.evaluate('()=>{CLK=null;DOORS(.6)}');trio('문연채 '+name);p.evaluate('()=>{loadingFloor=true;DOORS(0)}')
    worst=worst or (0,A,B,d);r=dict(장=36,저장으로=held,다른점=bad,크게=big,한장최대=worst[0],움직인점=moved,문=doors);res[f'{f} 이어찍기 {name}']=r;print('   이어찍기',name,json.dumps(r,ensure_ascii=False),flush=True)
    Image.fromarray(np.concatenate([worst[2],worst[1],np.stack([(worst[3]>12)*255]*3,2)],1).astype('uint8')).save(f'{out}/{f}_이어찍기_{name}.jpg',quality=88)
  h=p.evaluate('''async()=>{const root=B5.C.scene,L=[];root.traverseVisible(o=>{if(o.isMesh&&o.geometry&&!o.isSkinnedMesh)L.push(o)});let hit=0,late=[];
   for(const o of L.filter((o,i)=>i%Math.ceil(L.length/40)===0)){for(let i=0;i<5;i++)drawB5(0);const b=Still46.stats.bakes,f=Still46.stats.full;o.visible=false;drawB5(0);const seen=Still46.stats.bakes>b||Still46.stats.full>f;o.visible=true;drawB5(0);if(seen)hit++;else late.push(o.name)}return [hit,late.length,late.slice(0,12)]}''')
  res[f'{f} 숨겨보기']=h;print('   숨겨보기 [알아챔, 매 장 그리는 것이라 다시 안 구움, 이름]',json.dumps(h,ensure_ascii=False),flush=True);p.evaluate('()=>{loadingFloor=null;dirty=true}')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for f in sys.argv[2:]:
    # 폰과 같은 길(정밀 모드·표본 1)로: 폰으로 알림
    c=b.new_context(viewport={'width':390,'height':760},device_scale_factor=D,is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 15; SM-S906N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
    p=c.new_page();p.set_default_timeout(500000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at={at}&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(4000);print(f,'정밀',p.evaluate('[window.ANS_HIGH35,rt.samples,rt.width,rt.height,devicePixelRatio]'),er[:2],flush=True)
    p.evaluate('async()=>{for(let i=0,ok=0;i<120&&ok<3;i++){dirty=true;await new Promise(q=>setTimeout(q,800));ok=!Mesh45.waiting&&!window.FloorPerf37?.stats?.pending?ok+1:0}}')
    # 시계를 멈추고 그린 바로 그 자리에서 점을 읽음(회전문처럼 시계로 도는 것이 두 장 사이에 돌아 헛 차이가 나던 것 막음, 12/27)
    p.evaluate('''()=>{const pn=performance.now.bind(performance);window.CLK=null;performance.now=()=>window.CLK??pn();window.DOORS=v=>{const L=[...(B5.C?.doors||[]),...(B5.C?.autoWC193||[])].filter(d=>d.setOpen),V=window.People6?.live?.sim?.ways?.view;for(const d of L)try{d.setOpen(v)}catch(e){}
      for(const o of V?.list||[])try{o.set(v*(o.q.kind==='swing'?o.q.dir||1:1),[v*1.4,v*1.4])}catch(e){}V?.leaves?.flush?.();(B5.inner46||B5.resize)?.();return [L.length,V?.list?.length||0]};
     window.TICK=ms=>{window.CLK=(window.CLK??pn())+ms};
     window.GRAB=()=>{const g=R.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,b=new Uint8Array(w*h*4),f=g.getParameter(g.FRAMEBUFFER_BINDING);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.FRAMEBUFFER,f);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return [w,h,btoa(s)]}}''')
    def pic(q):
      w0,h0,b=q;return np.frombuffer(base64.b64decode(b),np.uint8).reshape(h0,w0,4)[::-1,:,:3].astype(int)
    def shot():return np.asarray(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')).astype(int)
    def trio(name,extra=''):
      p.evaluate('()=>{loadingFloor=true}')   # 찍는 동안 화면 고리가 끼어들어 딴 장을 그리지 않게
      try:return trio2(name,extra)
      finally:p.evaluate('()=>{loadingFloor=null}')
    def trio2(name,extra):
      st=p.evaluate(ST)
      # 저장 그림을 실제로 쓴 장을 찍음(안 굳으면 '안 씀'으로 적음). 견줌 그림(끔)은 바깥까지 새로 그린 온 장
      z=p.evaluate('''async()=>{const st=()=>({...Still46.stats,boxes:Still46.boxes||0,why:{...Still46.stats.why},tri:(state.b5?.base?.triangles||0),calls:(state.b5?.base?.calls||0)}),one=()=>{TICK(1);drawB5(1e-4);return 0};
       TICK(0);let use=0;for(let i=0;i<(Still46.at(parseInt(activeKey))?20:4)&&use<2;i++){TICK(120);const h=Still46.stats.held;one();use=Still46.stats.held>h?use+1:0;await new Promise(r=>setTimeout(r,0))}
       /* 그리고 바로 읽음: 쉬었다 읽으면 까맣게 읽힘 */const h1=Still46.stats.held;one();if(Still46.stats.held===h1)use=0;const A=GRAB(),s1=st();Still46.on=false;B5.resize?.();if(activeKey==='B1')B5.pose(readPose(),true);one();one();const B=GRAB(),s0=st();one();const C=GRAB();Still46.on=true;CLK=null;return {use,A,B,C,s1,s0}}''')
      use,A,B,C,st1,so=z['use'],pic(z['A']),pic(z['B']),pic(z['C']),z['s1'],z['s0'];on=off=0
      d=np.abs(A-B).max(2);n=np.abs(B-C).max(2);bad=(d>0)&(n==0);r=dict(씀='씀' if use>=2 and st1.get('last')=='저장' else '안 씀',다른점=int(bad.sum()),크게=int(((d>12)&(n==0)).sum()),끔끼리=int((n>0).sum()),켬=dict(장당ms=round(on,1),세모=st1['tri'],호출=st1['calls']),끔=dict(장당ms=round(off,1),세모=so['tri'],호출=so['calls']),굳음=st1.get('still'),매장=st1.get('live'),구움=st['bakes'],쓴장=st['held'],온장=st['full'],네모=st1.get('boxes'),견줌ms=round(st1.get('ms',0),2),까닭=st['why'])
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
    if os.environ.get('FILM','1')!='0':film(p,f,pic,trio)
    # 바뀌는 순간: 철·불빛·시각을 바꾸고 바로 다음 장
    # (12/27 앞 판은 Day33.minute 에 적기만 해 시각이 안 바뀌었음: 밤 검사가 헛것 → seek 로)
    for nm,m in [('저녁18시반',1110),('밤20시10분',1210),('닫은뒤23시',1380),('다시낮',900)]:
      if os.environ.get('TIMES') and nm not in os.environ['TIMES']:continue
      js=f'()=>{{Day33.seek({m});dirty=true;window.B5?.resize?.()}}'
      try:p.evaluate(js);p.evaluate('()=>{paused=false}');p.wait_for_timeout(2500);p.evaluate('()=>{paused=true}');p.wait_for_timeout(500);
      except Exception as e:print('   ',nm,'못 함',str(e)[:200],flush=True);continue
      t=str(p.evaluate('[Math.round(Day33.state().minute??Day33.minute),day]'))
      for n,a,h,*xz in V:
        if n not in ('전체','옆','문앞'):continue
        p.evaluate('q=>{finishInertia();view=-2;if(q)setPose(q);dirty=true}',[xz[0] if xz else 300,LV[f]+1,xz[1] if xz else -45,a or .5,.95,h or 200]);p.wait_for_timeout(800);trio(nm+' '+n,t)
    if os.environ.get('TOUR'):
      for g in os.environ['TOUR'].split(',')+[f]:
        p.evaluate('()=>{paused=false}')
        if g=='OUT':p.evaluate('async()=>{await leaveB5()}');p.wait_for_timeout(3000);continue
        p.evaluate('async k=>!!(await enterFloor(k))',g);p.wait_for_timeout(5000);p.evaluate('()=>{paused=true}');p.wait_for_timeout(500);trio(f'옮김뒤{g}')
    c.close();json.dump(res,open(f"{out}/저장그림_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1)   # 층마다 적음(시간이 다 되어 끊겨도 남게)
  b.close()
