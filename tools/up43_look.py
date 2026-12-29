"""미디어아트관 위 빈 공간 시안 보기(깃허브용): python3 tools/up43_look.py <폴더> <b|c|d|e|0>
11층·12층마다 본 자리·비스듬히·가까이 + 시안을 껐다 켜서 의자·계단·스크린 앞 바닥이 얼마나 가려지나. 0 = 시안 없음(주소에 표시 없음)"""
import sys,os,io,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out,k=sys.argv[1:3];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
POSE={'11F':{'집':[12.8,57.0,1.5,.18,.93,14.6],'비스듬':[12.6,57.0,2.4,.72,.72,15]},
 '12F':{'위층':[12.75,55.3,4.3,.18,.92,13.2],'위층비스듬':[12.7,55.4,4.8,.45,.72,13.6],'가까이':[12.4,52.6,4.6,.25,.80,7.6],'가까이북':[13.2,57.6,5.0,.25,.72,8]}}
# 사진용으로만 세우는 사람(제품에는 안 들어감): 그 층 사람 시늉을 멈추고 있던 손님을 위층 자리로 옮김. [x, y, 보는 쪽 x, y]
FOLK={'d':{'앉기':[[10.25,51.81,10.3,50],[11.65,51.81,11.6,50],[10.95,50.29,10.95,52],[13.3,51.81,13.3,50],[14.7,50.29,14.7,52]],'서기':[[15.62,56.3,12,56.2],[13.0,58.95,12.6,56],[14.7,59.2,14.7,61],[9.25,51.9,8,51.9],[15.45,54.5,13,56],[16.2,53.2,16.2,58]]},
 'e':{'앉기':'샘','서기':[[11.0,57.1,13,57],[13.5,58.8,13,57],[15.0,59.1,15.0,61],[15.1,56.0,13,57],[16.3,53.4,16.4,58],[9.3,52.4,12,52]]}}
SET="""({앉기,서기})=>{const e=People6.live,A=[...e.sim.active].filter(a=>a.f&&a.f.key===e.key&&a.role==='guest'&&a.rx!=null&&!a.kid6&&!a.wheel36&&!a.cart7&&!a.ride6&&!a.party29),used=new Set();
 if(앉기==='샘'){앉기=[];const TA=Math.PI*2;for(const i of [3,4,6,11,13,14,16,19]){const a=(i+.5)*TA/21;앉기.push([12.9+2.12*Math.cos(a),51.75+2.12*Math.sin(a),12.9,51.75])}}
 const pin=(a,o)=>{for(const k in o)Object.defineProperty(a,k,{configurable:true,enumerable:true,get:()=>o[k],set(){}})}
 const put=(L,ok,more)=>L.map(([x,y,u,v])=>{const f=q=>A.find(a=>!used.has(a)&&q(a)),a=f(ok)||f(a=>!a.goal&&!(a.chair>=0)&&!a.target)||f(a=>!(a.chair>=0));if(!a)return 0;used.add(a);const X=260+x,Y=18-y;const w=Math.atan2(u-x,y-v);pin(a,{rx:X,ry:Y,ra:w,x:X,y:Y,px:X,py:Y,a:w,pa:w,goal:null,target:null,walk:0,...more});const H=a.stature,fw=(more.sit4||0)*.337*H,q=H*(a.span||.06),si=Math.sin(w),co=Math.cos(w)
  Object.defineProperty(a,'foot',{configurable:true,get:()=>[-1,1].map(k=>({x:X+k*q*co+si*fw,y:Y-k*q*si+co*fw,angle:w,on:true,yaw:0,roll:0,h:0,swing:-1})),set(){}});Object.defineProperty(a,'four',{configurable:true,get:()=>({s:-1,u:0,next:0,rolling:false,carry:0,power:0,tempo:0,leader:0}),set(){}}) // 발도 제자리에
  return a.id});
 const s=put(앉기,a=>a.sit4>.98&&!a.goal&&!a.hasBag,{sit4:1,seatH:.45}),t=put(서기,a=>!(a.sit4>.01)&&!a.goal&&!a.target&&!(a.chair>=0),{sit4:0,state:'view'});dirty=true;return [A.length,s,t]}"""
SEE="""()=>{const b=JYP_DATA.levels[10],P=(x,y,z)=>{const v=new THREE.Vector3(260+x,b+z,18-y).project(cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},o={의자:[],계단:[],스크린앞:[]};
 for(const [x,y,n] of Seat43.plan.benches)for(let i=0;i<n*4;i++)for(const [d,z] of [[-.2,.84],[0,.5],[.2,.46]])o.의자.push(P(x+(i+.5)/4*.6-n*.3,y-d,z));
 for(let y=53.2;y<60.4;y+=.09)for(const x of [8.3,8.8,9.3])o.계단.push(P(x,y,Stair43.step(y)+.01));for(let x=8.4;x<16.8;x+=.3)for(let y=49.3;y<52;y+=.3)o.스크린앞.push(P(x,y,.04));return o}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':520},device_scale_factor=2,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+('' if k=='0' else '&up43='+k),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');p.evaluate("()=>{for(const b of document.querySelectorAll('button'))if(/방송/.test(b.textContent))b.style.setProperty('display','none','important')}")
  shot=lambda:Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')
  for f in ['11F','12F']:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(6000);p.evaluate('()=>window.Day33&&Day33.seek(875)');p.wait_for_timeout(4000)
    print(f,p.evaluate("()=>JSON.stringify([window.Up43?.key,Up43?.tris,Up43?.draws,Up43?.bump,B5.quality.errors])") if k!='0' else '시안 없음 '+str(p.evaluate('()=>typeof Up43')),flush=True)
    if f=='12F' and k in FOLK:p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(3000);print('사람',p.evaluate(SET,FOLK[k]),flush=True)
    for n,(x,y,z,a,e,s) in POSE[f].items():
      p.evaluate('async q=>{finishInertia();armed=false;view=-2;setPose([260+q[0],JYP_DATA.levels[10]+q[2],18-q[1],...q.slice(3)]);for(let i=0;i<6;i++){dirty=true;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,300)))}}',[x,y,z,a,e,s]);p.wait_for_timeout(2500);A=shot();A.save(f'{out}/{k}_{f}_{n}.jpg',quality=92)
      if n=='집':p.wait_for_timeout(5000);shot().save(f'{out}/{k}_{f}_{n}_5초뒤.jpg',quality=92)
      if k!='0' and f=='11F':
        I=[]
        for on in (1,0):
          p.evaluate("on=>{paused=true;for(const o of Up43.parts)o.traverse(q=>q.layers.set(on?0:31));dirty=true}",on);p.wait_for_timeout(1500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);I.append(shot())
        p.evaluate("()=>{for(const o of Up43.parts)o.traverse(q=>q.layers.set(0));paused=false;dirty=true}")
        D=ImageChops.difference(I[0],I[1]);r={}
        for t,L in p.evaluate(SEE).items():
          q=[(int(u*2),int(v*2)) for u,v in L];q=[c for c in q if 0<=c[0]<D.width and 0<=c[1]<D.height];r[t]=[sum(max(D.getpixel(c))>24 for c in q),len(q)]
        print(f,n,'가린 점/본 점',r,'바뀐 점 모두',sum(1 for v in D.convert('L').resize((390,520)).getdata() if v>12),flush=True)
  b.close()
print('화면 오류',err);sys.exit(1 if err else 0)
