#!/usr/bin/env python3
"""렉 고침(ANS_LAG47)을 켜고 끈 그림이 점 하나까지 같은지: python3 tools/lag_same.py <나올 폴더> <층|외부…>   (PORT, DPR=2, AT=시작 분, QUICK=1 처음·중간 자리만)
시계를 멈추고 한 창에서 자리마다 끔→켬→켬(멈춘 뒤)→끔을 같은 순간으로 그려 견줌. 이어서 두 박자(한 장 걸러 사람을 안 올림): 조금 돌린 바로 다음 장을 쉬는 장으로 그린 것과 다 새로 그린 것을 견줌.
0 이어야 함(끔끼리 다른 점은 물 흐름 같은 것). 다른 점이 있으면 그 둘레를 크게 붙인 그림도 냄."""
import sys,os,io,base64
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
SHOT='''([on,q,n,par])=>{paused=true;globalThis.ANS_LAG47=on;const P=Lag47.beat;if(q){finishInertia();armed=false;view=-2;setPose(q)}
 const go=()=>{dirty=true;if(lower){B5.pose(readPose(),true);B5.render(b5Time)}else draw(0)}
 P.on=false;P.k=1;for(let i=0;i<n;i++){P.n++;go()}
 if(par!=null){/* 쉬는 장: 바로 앞 장은 다 새로, 그다음 장을 조금 돌려서 */const [k,m]=par;while((P.n+1)%k!==m)P.n++;for(const w in P.done)P.done[w]=-9;P.on=P.live=true;P.k=k;go();P.n++;globalThis.held47=[Lag47.skip('무리'),Lag47.skip('하루'),Lag47.skip('거리')].join();const r=readPose();r[3]+=.012;setPose(r);go();P.on=P.live=false;P.k=1}
 return R.domElement.toDataURL('image/png').split(',')[1]}'''
im=lambda d:np.array(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB')).astype(int)
def far(a,b):return np.abs(a-b).max(2)
def close(name,a,b):
  d=far(a,b);k=56;H,W=d.shape;h=np.add.reduceat(np.add.reduceat((d>0).astype(int),np.arange(0,H,k),0),np.arange(0,W,k),1);L=[]
  for z in np.argsort(-h.ravel())[:5]:
    y,x=divmod(int(z),h.shape[1]);
    if h[y,x]<1:break
    y0=max(0,min(H-140,y*k-42));x0=max(0,min(W-140,x*k-42));L.append(np.vstack([a[y0:y0+140,x0:x0+140],b[y0:y0+140,x0:x0+140]]))
  if L:Image.fromarray(np.hstack(L).astype('uint8')).resize((len(L)*420,840),0).save(f'{out}/다름_{name}.png')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    c=b.new_context(viewport={'width':412,'height':915},device_scale_factor=float(os.environ.get('DPR','2')),is_mobile=True,has_touch=True);p=c.new_page();p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]));p.on('console',lambda m:er.append(m.text[:200]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&carfine=1&seed=7&at='+os.environ.get('AT','780')+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if f!='외부':p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',f)
    p.wait_for_timeout(15000);p.evaluate('()=>{paused=true}');p.wait_for_timeout(1500);q0=p.evaluate('readPose()')
    def at(**k):q=list(q0);[q.__setitem__(int(i[1:]),v) for i,v in k.items()];return q
    P=[('처음',q0),('돌림',at(_3=q0[3]+.9)),('뒤',at(_3=q0[3]+2.6)),('중간',at(_3=q0[3]+.3,_5=q0[5]*.45)),('가까이',at(_0=300,_2=-16,_3=.6,_5=26))]
    if os.environ.get('QUICK'):P=[P[0],P[3]]# 전 층을 빨리: 처음 자리와 중간만, 옮긴 그림 없이
    for n,q in P:
      S=[im(p.evaluate(SHOT,[on,q if i==0 else None,k,None])) for i,(on,k) in enumerate(((False,3),(True,1),(True,3),(False,1)))]
      d=[int((far(x,S[0])>0).sum()) for x in S[1:]];line=f'{f} {n} 켬/끔 다른 점: 처음 {d[0]} · 멈춘 뒤 {d[1]} · 끔끼리 {d[2]}'
      if d[1]>d[2]:close(f'{f}_{n}',S[0],S[2])
      if q[5]>40:
        for par in ([2,0],[2,1]):
          A=im(p.evaluate(SHOT,[True,q,2,par]));B=im(p.evaluate(SHOT,[True,None,2,None]));e=far(A,B);line+=f" · 쉬는 장{par[0]}-{par[1]}[{p.evaluate('()=>held47')}] {int((e>0).sum())}({int((e>24).sum())})"
          if (e>24).sum():close(f'{f}_{n}_쉬는장{par[0]}{par[1]}',A,B)
      if q[5]>20 and not os.environ.get('QUICK'):# 나누어 올리는 동안 보이는 '옮긴 그림' ↔ 진짜로 그린 것: 다가감·밀기, 멀어짐
        for nm,k,dx in (('다가감',.84,2.),('멀어짐',1.18,0.)):
          A,B,ok=p.evaluate('''([q,k,dx])=>{const png=()=>R.domElement.toDataURL('image/png').split(',')[1],go=()=>{dirty=true;if(lower){B5.pose(readPose(),true);B5.render(b5Time)}else draw(0)},P=Lag47.beat;P.on=false;finishInertia();armed=false;view=-2
           const at=(h,x=0)=>{const n=q.slice();n[5]*=h;n[0]+=x;setPose(n);P.n++;go()};if(k>1){at(1.3);Hold47.keep();at(1.29);Hold47.keep()}at(1.002);Hold47.keep();at(1);Hold47.keep();const n=q.slice();n[5]*=k;n[0]+=dx;setPose(n);const ok=Hold47.show(),a=png();P.n++;go();go();return [a,png(),ok]}''',[q,k,dx])
          A=im(A);B=im(B);e=far(A,B);line+=f" · 옮긴 그림({nm}) {ok} 평균 차이 {e.mean():.1f}";
          if n=='처음':Image.fromarray(np.hstack([A,B]).astype('uint8')).save(f'{out}/옮김_{f}_{nm}.jpg',quality=80)
      print(line,er[:3],flush=True)
      if n in('처음','돌림'):Image.fromarray(S[2].astype('uint8')).save(f'{out}/화면_{f}_{n}.jpg',quality=80)
    c.close()
  b.close()
