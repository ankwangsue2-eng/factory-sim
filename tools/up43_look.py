"""미디어아트관 위 빈 공간 시안 보기(깃허브용): python3 tools/up43_look.py <폴더> <a|b|c|0>
11층·12층마다 본 자리·비스듬히·가까이 + 시안을 껐다 켜서 의자·계단·스크린 앞 바닥이 얼마나 가려지나. 0 = 시안 없음(주소에 표시 없음)"""
import sys,os,io,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out,k=sys.argv[1:3];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
POSE={'집':[12.8,57.0,1.5,.18,.93,14.6],'비스듬':[12.6,57.0,2.4,.72,.72,15],'가까이':[13.6,58.2,5.0,.14,.80,7.4],'위층':[12.9,57.2,3.0,.30,.85,12.6],'위층2':[12.9,57.2,3.4,.45,.76,11.6],'옆':[13.4,57.6,4.9,-.6,.45,8.5]}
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
    for n,(x,y,z,a,e,s) in POSE.items():
      if os.environ.get('ONLY') and n not in os.environ['ONLY'].split(','):continue
      p.evaluate('q=>{finishInertia();armed=false;view=-2;setPose([260+q[0],JYP_DATA.levels[10]+q[2],18-q[1],...q.slice(3)]);dirty=true}',[x,y,z,a,e,s]);p.wait_for_timeout(3000);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(800);A=shot();A.save(f'{out}/{k}_{f}_{n}.jpg',quality=90)
      if n=='집':p.wait_for_timeout(5000);shot().save(f'{out}/{k}_{f}_{n}_5초뒤.jpg',quality=80)
      if k!='0' and n in('집','비스듬'):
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
