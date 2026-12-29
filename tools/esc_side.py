"""에스컬레이터 옆 유리·손잡이·셔터 틀 견줌 사진: python3 tools/esc_side.py <나올 폴더> <층…>
  층마다 한 장 = 윗줄 낮·아랫줄 밤, 칸 = 서쪽·동쪽(지하1·1층은 영화관 칸 더). 칸=서끝,동끝 처럼 고를 수 있음. LID=1 이면 천장 보기로도 한 줄 더. 화면 오류가 있으면 끝값 1"""
import sys,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[];LID=os.environ.get('LID')=='1'
AT={'서':[277,-20.5,-.45,.62,17],'동':[323,-20.5,-.45,.62,17],'영화':[296,8.4,.45,.62,14],'34관':[309.5,1,-.45,.62,17],'서끝':[277,-14.5,-.45,.5,7],'영화끝':[300,8.4,.45,.5,7],'동끝':[323,-14.5,.45,.5,7],'서북':[277,-27,2.7,.5,7],'동북':[323,-27,-2.7,.5,7]}
SEE={'B1':['영화','영화끝','서','서끝','동'],'1F':['영화','영화끝','34관','서','서끝','동']}
W,H=760,600
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':W,'height':H});p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto(f"http://127.0.0.1:{os.environ.get('PORT','8977')}/a26/index.html"+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for f in sys.argv[2:]:
    t=time.time();p.evaluate('async k=>{await enterFloor(k)}',f);p.evaluate('async()=>{await window.GPU46?.calm?.(60000)}');p.wait_for_timeout(6000);bad=p.evaluate("()=>(document.body.innerText.match(/.*열지 못했습니다[^]{0,60}/)||[])[0]||''");bad and err.append(f+' '+bad);y=p.evaluate('()=>readPose()[1]');names=(os.environ['칸'].split(',') if os.environ.get('칸') else SEE.get(f,['서','서끝','동']));rows=[]
    def row(day):
      p.evaluate('d=>setDay(d)',day);R=[]
      for n in names:
        x,z,a,e,s=AT[n];p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,y,z,a,e,s]);p.wait_for_timeout(1500);p.evaluate('async()=>{await window.GPU46?.calm?.(40000)}');p.evaluate('()=>{dirty=true}');p.wait_for_timeout(1500)
        R.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB'))
      rows.append(R)
    row(0);row(2)
    if LID:p.evaluate("()=>document.getElementById('film-lid')?.click()");p.wait_for_timeout(5000);row(0);p.evaluate("()=>document.getElementById('film-lid')?.click()");p.wait_for_timeout(2500)
    p.evaluate('()=>setDay(0)')
    M=Image.new('RGB',(W*len(names),H*len(rows)))
    for j,R in enumerate(rows):
      for i,m in enumerate(R):M.paste(m,(W*i,H*j))
    M.save(f'{out}/{f}.jpg',quality=86);print(f,round(time.time()-t),'초',names,err[-2:],flush=True)
  b.close()
print('화면 오류',err);sys.exit(1 if err else 0)
