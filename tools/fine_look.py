#!/usr/bin/env python3
"""화면 점보다 작은 조각 안 그리기(Fine45)를 켜고 끈 그림 견주기: python3 tools/fine_look.py <나올 폴더> <층…>   (PORT, DPR=2 기본, 사람 숨김·시계 멈춤. PEOPLE=1 = 사람·음식도 보이게, SPAN=150,100 = 이 폭들로)
가려진 것 빼기(FloorPerf37)와 Mesh45 일꾼이 끝난 뒤의 값. 한 창에서 자리마다 끔→켬→끔으로 찍음. 표: 벌 = Mesh45 [만든 수, 남은 일, 온 세모, 고른 세모](만든 수가 0이면 안 돈 것), 세모 켬/끔, 다른 점 %, 눈에 띄게(24/255 넘게) 다른 점 %. 그림 = 끔 | 켬 | 다른 곳(8배 진하게)"""
import sys,os,io,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');D=float(os.environ.get('DPR','2'));res={}
LV={'B1':0,**{f'{i+1}F':h for i,h in enumerate([0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5])}}
V=[('전체',0,None),('넓게',.5,70),('보통',.6,34)]
HD='false' if os.environ.get('PEOPLE') else 'true'
if os.environ.get('SPAN'):V=[('폭'+h,.3,float(h)) for h in os.environ['SPAN'].split(',')]
if os.environ.get('V'):V=[v for v in V if v[0] in os.environ['V']]
SHOT='''async([on,q])=>{const FloorPerf37=window.FloorPerf37;Fine45.on=on;paused=true;b5Time=9.91;if(q){finishInertia();armed=false;view=-2;setPose(q)}
 const back=readPose(),far=[...back];far[5]*=1.9;setPose(far);dirty=true;await boot.frame();await boot.frame();setPose(back);   // 붙들고 있던 고른 것을 놓게 함
 let calm=0;for(let i=0;i<150;i++){dirty=true;b5Time=9.91;await boot.frame();for(let k=0;k<40&&Mesh45.waiting;k++){Mesh45.slice45?.(performance.now()+3000);await new Promise(r=>setTimeout(r,40))}/* 느린 시험 컴퓨터에서는 화면 고리가 벌을 만들 틈이 없어 끝나지 않음 → 여기서 만듦 */await new Promise(r=>setTimeout(r,60));if(i>4&&!Mesh45.waiting&&!FloorPerf37?.stats?.pending){   // 가려진 것 빼기·크기별 벌 만들기가 끝날 때까지
   // 붙박이 그림은 자리가 바뀔 때만 다시 그리므로, 벌이 다 된 뒤 꼭 새로 그림(12/27 14:45: 이것이 없어 온 모양인 첫 그림을 '켬'으로 찍고 있었음). 새로 그리다 더 가벼운 벌을 찾으면 또 기다림
   window.B5?.pose?.(readPose(),true);dirty=true;await boot.frame();await boot.frame();if(!Mesh45.waiting&&!FloorPerf37?.stats?.pending&&++calm>2)break}}
 
 const s=state.b5||{};return {tri:(s.base?.triangles||0)+(s.moving?.triangles||0),calls:(s.base?.calls||0)+(s.moving?.calls||0),pose:readPose(),m45:[Mesh45.stats.builds,Mesh45.waiting,Math.round(Mesh45.stats.before),Math.round(Mesh45.stats.after),calm]}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=D);p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('()=>{const HIDE='+HD+';if(window.Day33)Day33.paused=true;const L=window.People6?.live;if(L?.control)L.control.hide=HIDE}');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(6000)
    p.evaluate('()=>{const HIDE='+HD+';const L=window.People6?.live;if(L?.control)L.control.hide=HIDE}');print(f,'점 배율',p.evaluate('[devicePixelRatio,R.getPixelRatio()]'),flush=True)
    for n,a,h in V:
      q=None if h is None else [300,LV[f]+1,-16 if h>20 else -45,a,.95,h];S=[]
      for on in (False,True,False):
        i=p.evaluate(SHOT,[on,q]);S.append((Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'),i))
      (C,_),(A,i),(B,j)=S;   # 켬 = A, 끔 = B(나중 것), 끔 두 장의 차이 = 늘 움직이는 것
      noise=ImageChops.difference(B,C).convert('L').point(lambda v:255 if v else 0);d=ImageChops.subtract(ImageChops.difference(A,B).convert('L'),noise);N=d.width*d.height;hs=d.histogram()
      r=dict(켬=i['tri'],끔=j['tri'],그리기=i['calls'],다른점=round(100*sum(hs[1:])/N,3),눈에띄게=round(100*sum(hs[24:])/N,3),늘움직임=round(100*noise.histogram()[255]/N,2),폭=round(i['pose'][5],1),벌=i['m45']);res[f+' '+n]=r;print('  ',n,r,er[:2],flush=True)
      W=Image.new('RGB',(A.width*3,A.height));W.paste(B,(0,0));W.paste(A,(A.width,0));W.paste(Image.merge('RGB',[d.point(lambda v:min(255,v*8))]*3),(A.width*2,0));W.save(f'{out}/{f}_{n}.jpg',quality=88)
    p.close()
  b.close()
json.dump(res,open(f"{out}/켜고끔_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1)
