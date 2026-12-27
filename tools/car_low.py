"""지하 주차장 차에 줄인 벌(fine45) 켜고 끔: python3 tools/car_low.py <나올 폴더> <층…>
층마다 벌이 바뀌는 세 확대(110·188·300 m 높이)에서, 때를 멈추고 다른 자리로 갔다 와 바탕을 새로 그린 뒤 같은 순간에 찍음(바탕은 자리가 바뀔 때만 새로 그려져서).
차 세모 끔→켬, 달라진 점(24/255) %, 같은 것을 두 번 끄고 찍은 흔들림 %, 사진(왼쪽 끔·가운데 켬·오른쪽 다른 점). 켠 세모가 끈 세모보다 안 줄면 불합격(시험 무효)."""
import sys,os,io,base64
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');PORT=os.environ.get('PORT','8977');err=[];bad=0
SHOT="""async([q,on])=>{paused=true;finishInertia();armed=false;view=-2;Fine45.on=on;globalThis.FineLow=true;setPose(q);
 B5.pose([q[0]+4,q[1],q[2]+4,q[3],q[4],q[5]*1.2]);B5.render(b5Time);for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}
 const s=B5.traffic.stage,n=[Math.round(s.still.tri),Math.round(s.live===s.still?0:s.live.tri),s.stats.cars],c=R.domElement;
 return [n,await new Promise(r=>c.toBlob(b=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)},'image/png'))]}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=3,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=600000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(6000)
  for f in sys.argv[2:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(9000);y=p.evaluate('()=>readPose()[1]')
    def shot(h,on):
      n,s=p.evaluate(SHOT,[[307,y,-8,.4,.9,h],on]);return n,Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB')
    for h in (110,188,300):
      (n0,a),(_,a2),(n1,c)=shot(h,False),shot(h,False),shot(h,True)
      D=lambda x,y:ImageChops.difference(x,y).convert('L').point(lambda v:255 if v>24 else 0);pc=lambda d:round(100*d.histogram()[255]/(a.width*a.height),3);d=D(a,c)
      m=Image.new('RGB',(a.width*3,a.height))
      for i,v in enumerate((a,c,d.convert('RGB'))):m.paste(v,(a.width*i,0))
      m.save(f'{out}/{f}_{h}.png');ok=sum(n1[:2])<sum(n0[:2])*.8;bad+=not ok
      print(f,h,'[세운 차, 달리는 차, 대] 끔',n0,'켬',n1,'다른 점 %',pc(d),'흔들림 %',pc(D(a,a2)),'' if ok else '시험 무효',flush=True)
    p.evaluate('()=>{paused=false}')
  print('오류·경고',len(err),err[:6],flush=True);b.close()
sys.exit(1 if bad else 0)
