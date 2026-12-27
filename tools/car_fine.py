"""줄인 벌(fine45) 켜고 끈 차를 같은 순간·같은 자리에서 견줌: python3 tools/car_fine.py <나올 폴더> <몫> <몫 수>
25종 × 여덟 자리(확대 30~286 m). 줄 차례 = 흰 차 끔·켬, 은색 차 끔·켬. 몫 0/1 은 바깥 전체 사진과 차 세모 수, 지하 3층만. 차종 견줌은 작은 창(300 점)에 같은 배율로."""
import sys,os,io,json,base64
from PIL import Image,ImageDraw,ImageChops
from playwright.sync_api import sync_playwright
out,part,parts=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs(out,exist_ok=True);PORT=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE')
V=[(2.5,.85,30),(2.5,.85,60),(2.5,.85,110),(2.5,.85,200),(3.6,1.1,60),(3.6,1.1,110),(3.6,1.1,200),(3.6,1.1,286)]
SHOT="""async([q,on,low])=>{paused=true;finishInertia();armed=false;view=-2;Fine45.on=on;globalThis.CarFine=on;setPose(q);
 if(low){for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}}else for(let i=0;i<2;i++){dirty=true;draw(0)}
 const c=R.domElement;return await new Promise(r=>c.toBlob(b=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)},'image/png'))}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':412,'height':915} if part==0 and parts==1 else {'width':300,'height':300},device_scale_factor=3,has_touch=True,is_mobile=True);p.set_default_timeout(900000);err=[]
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)')
  p.wait_for_function('()=>{try{return road26&&road26.stage.cars.size>20}catch(e){return false}}',timeout=600000);p.wait_for_timeout(12000)
  shot=lambda q,on,low=False:Image.open(io.BytesIO(base64.b64decode(p.evaluate(SHOT,[q,on,low])))).convert('RGB')
  def diff(a,c):
    h=ImageChops.difference(a,c).convert('L').point(lambda v:255 if v>24 else 0).histogram();return round(100*h[255]/(a.width*a.height),3)
  ST="()=>{const s=road26.stage,r=s.road36.stat;return {세운차:r.park?.out,길차:r.drive?.out,타고내리는차:s.service39?.tri||0,큰길쪽벌:s.road36.one.err}}"
  if parts==1:
    for n,q in (('전경',[307,9.5,3,.53,.589,286]),('주차장',[350,1,-15,.9,.8,110]),('위에서',[306,0,3,0,1.57,263])):
      r=[]
      for on in (False,True):r.append(shot(q,on));print(n,'켬' if on else '끔',p.evaluate(ST),flush=True)
      r[0].save(f'{out}/{n}_끔.png');r[1].save(f'{out}/{n}_켬.png');print(n,'다른 점 %',diff(*r),flush=True)
  if os.environ.get('DAY'):p.evaluate('d=>setDay(d)',int(os.environ['DAY']));p.wait_for_timeout(3000) # 1 저녁 · 2 밤
  SID=p.evaluate("()=>[...road26.stage.cars.values()].find(c=>!c.live&&Math.abs(Math.abs(c.yaw)-1.57)<.1&&c.x>345&&c.x<352&&!c.service39).id")
  SET="([id,t,silver])=>{const st=road26.stage,c=st.cars.get(id);c.type=t;{const L=Cars26.head.cars[t].rgb.map(v=>v[0]+v[1]+v[2]);c.paint=silver?L.reduce((b,v,i)=>Math.abs(v-1.05)<Math.abs(L[b]-1.05)?i:b,0):L.indexOf(Math.max(...L))};c.show=true;c.service39=false;st.write(c);st.revision38++;for(const o of st.cars.values())if(!o.live&&o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<9)o.show=false;return [c.x,c.y,c.z,c.yaw]}"
  C=200
  for i in range(part,0 if parts==1 else 25,parts):
    key=p.evaluate('i=>Cars26.head.cars[i].key',i);S=Image.new('RGB',(C*len(V),C*4));L=[]
    for sv in (0,1):
     x,y,z,a=p.evaluate(SET,[SID,i,sv])
     for k,(az,el,h) in enumerate(V):
      r=[shot([x,y+.8,z,a+az,el,h*300/915],on) for on in (False,True)]
      w2=r[0].height/(h*300/915)*3.2;cx,cy=r[0].width/2,r[0].height/2;m=[v.crop((round(cx-w2),round(cy-w2),round(cx+w2),round(cy+w2))) for v in r];L.append(diff(*m))
      for j in (0,1):S.paste(m[j].resize((C,C),Image.NEAREST),(k*C,(sv*2+j)*C))
    ImageDraw.Draw(S).text((4,4),key,fill=(255,255,0));S.save(f'{out}/벌_{i:02d}.png');print(i,key,'다른 점 %',L,flush=True)
  if parts==1:
    p.evaluate('async k=>{await enterFloor(k)}','B3');p.wait_for_timeout(8000);y=p.evaluate('()=>readPose()[1]')
    for n,h in (('전체',188),('중간',70)):
      r=[]
      for on in (False,True):r.append(shot([307,y,-8,.4,.9,h],on,True))
      r[0].save(f'{out}/지하3_{n}_끔.png');r[1].save(f'{out}/지하3_{n}_켬.png');print('지하3',n,'다른 점 %',diff(*r),flush=True)
  print('오류·경고',len(err),err[:6],flush=True);b.close()
