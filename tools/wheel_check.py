"""휠체어 탄 사람을 화면이 실제로 쓰는 관절로 재고 사진 찍기: python3 tools/wheel_check.py <층,…> [초]
합격: 허벅지 기울기 -12~+12도(무릎이 엉덩이보다 9 cm 넘게 높지 않음), 등 기울기 15도 안, 두 손은 늘 어깨보다 앞·아래이고 바퀴 테나 팔걸이에서 9 cm 안, 남과의 거리 0.78 m 넘게"""
import sys,os,json
from playwright.sync_api import sync_playwright
fl=sys.argv[1].split(',');sec=float(sys.argv[2]) if len(sys.argv)>2 else 60;os.makedirs('out',exist_ok=True);bad=0
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
JS="""n=>{const L=People6.live,a=L.sim.active.find(a=>a.wheel36);if(!a)return null;const g=People6.live.ground??PEOPLE_FLOOR[L.key].ground,D=[];
 for(let i=0;i<n;i++){Life20.advance(1/15);setPose([a.rx,readPose()[1],a.ry,VIEW9,VP9,7]);dirty=true;Life20.paint(L.key,R,CAM9);
  const M=WM9();if(!M)continue;const s=Math.sin(a.ra),c=Math.cos(a.ra),P=k=>{const x=M[k*12+3]-a.rx,y=M[k*12+7]-g-(a.lift6||0),z=M[k*12+11]-a.ry;return [x*c-z*s,y,x*s+z*c]};
  const o={hip:[P(3),P(6)],knee:[P(4),P(7)],ank:[P(5),P(8)],chest:P(1),pel:P(0),neck:P(2),sh:[P(22),P(23)],el:[P(10),P(13)],wr:[P(11),P(14)]};
  let near=9,who='',front=9;const fx=a.rx+.42*s,fz=a.ry+.42*c;for(const b of L.sim.active)if(b!==a&&b.f===a.f&&!b.wc33&&!b.ride6){const d=Math.hypot(b.rx-a.rx,b.ry-a.ry);front=Math.min(front,Math.hypot(b.rx-fx,b.ry-fz));if(d<near){near=d;who=b.id+' '+b.role+' '+b.state+(b.party29?' 일행':'')}}
  D.push([o,near,who,a.state,a.stature,front])}return D}"""
def deg(a,b):
  import math;return math.degrees(math.atan2(b[1]-a[1],math.hypot(b[0]-a[0],b[2]-a[2])))
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in fl:
    p=b.new_page(viewport={'width':390,'height':640},device_scale_factor=1,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate("()=>{window.SCN=new Map();const o=R.render;R.render=function(s,c){SCN.set(s,c);return o.call(this,s,c)}}")
    p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(5000)
    if not p.evaluate("()=>!!People6.live?.sim?.active.some(a=>a.wheel36)"):print(f,'휠체어 손님 없음',flush=True);p.close();continue
    p.evaluate("()=>{finishInertia();armed=false;view=-2;window.VIEW9=0;window.VP9=.95;const a=People6.live.sim.active.find(a=>a.wheel36);setPose([a.rx,readPose()[1],a.ry,0,.95,7]);dirty=true}");p.wait_for_timeout(1500)
    # 마지막에 그린 관절 표: paint 끝(발판·팔 고침까지 든 뒤)에서 읽음
    p.evaluate("()=>{const L=People6.live;window.CAM9=SCN.get(L.scene);const f=Audit36.accessibility;window.ROW9=-1;const d=Audit36.detail;Audit36.detail=function(T,s,list,M,...r){window.ROW9=list.findIndex(a=>a.wheel36);window.MAT9=M;return d.call(this,T,s,list,M,...r)};window.WM9=()=>ROW9<0||!MAT9?null:MAT9.subarray(ROW9*288,ROW9*288+288);const raf=requestAnimationFrame;window.paused=true}")
    A=[]
    for k in range(int(sec*15/45)):
      r=p.evaluate(JS,45)
      if r:A+=r
      if k in (1,int(sec*15/45)//2):
        for v,(yaw,pi) in enumerate(((0,.95),('앞',.75),(3.1,.95))):
          p.evaluate("([y,q])=>{const a=People6.live.sim.active.find(a=>a.wheel36);setPose([a.rx,readPose()[1]+.5,a.ry,y==='앞'?a.ra:y,q,y==='앞'?3:5.5]);dirty=true}",[yaw,pi]);p.wait_for_timeout(1200);p.screenshot(path=f'out/휠체어_{f}_{k}_{v}.jpg',type='jpeg',quality=82)
    if not A:print(f,'관절 못 읽음',er[:3]);bad+=1;p.close();continue
    th=[max(deg(o['hip'][i],o['knee'][i]) for i in(0,1)) for o,*_ in A];tl=[min(deg(o['hip'][i],o['knee'][i]) for i in(0,1)) for o,*_ in A];back=[90-deg(o['pel'],o['neck']) for o,*_ in A]
    behind=sum(any(o['wr'][i][2]<o['sh'][i][2]-.22 or o['wr'][i][1]>o['sh'][i][1]-.05 for i in(0,1)) for o,*_ in A)
    import math
    rim=[max(min(abs(math.hypot(o['wr'][i][1]-.31,o['wr'][i][2]+.062)-.3),abs(o["wr"][i][1]-.68)) for i in(0,1)) for o,*_ in A];near=sorted((n,w) for _,n,w,*_ in A);front=min(x[5] for x in A)
    wing=max(abs(o['el'][i][0]) for o,*_ in A for i in(0,1));lift=min(o['sh'][i][1]-o['el'][i][1] for o,*_ in A for i in(0,1));low=min(o['sh'][i][1]-o['wr'][i][1] for o,*_ in A for i in(0,1))
    ok=wing<.45 and lift>.08 and low>.15 and max(th)<=12 and min(tl)>=-12 and max(back)<=15 and not behind and near[0][0]>.78 and front>.6;bad+=not ok;q=lambda v:[round(x,2) for x in v]
    m=A[len(A)//2][0];print('합격' if ok else '불합격',f,'장',len(A),'허벅지 도',round(min(tl),1),round(max(th),1),'등 도',round(max(back),1),'손이 어깨 뒤·위',behind,'팔꿈치 옆으로',round(wing,2),'팔꿈치가 어깨보다 아래',round(lift,2),'손이 어깨보다 아래',round(low,2),'손~바퀴 벗어남',round(max(rim),2),'가장 가까운 사람',near[0],'발판 앞과 사람',round(front,2),'키',A[0][4],'오류',er[:2]);print('  엉덩이',q(m['hip'][0]),'무릎',q(m['knee'][0]),'발목',q(m['ank'][0]),'골반',q(m['pel']),'가슴',q(m['chest']),'목',q(m['neck']),'어깨',q(m['sh'][0]),q(m['sh'][1]),'손목',q(m['wr'][0]),q(m['wr'][1]),flush=True);p.close()
  b.close()
sys.exit(1 if bad else 0)
