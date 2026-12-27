"""지하 차·사람 동작을 그 순간에 찾아가 찍음. 동작마다 6장을 한 장으로: <층>_차_<동작>.jpg
  (cd lab/gpt && python3 -m http.server 8977 &) ; CHROME_EXE=... python3 lab/gpt/a26/tools/cars26/look.py <나올 폴더> [층=B3] [무엇=찾기|짐|여정|모양|견줌] [포트=8977]
  찾기 = 정산기 화면·기둥·열쇠·유도 / 짐 = 트렁크·뒷자리에 싣기, 타기, 칸에서 나가기 / 여정 = Cars26.trips 로 얼굴·봉투 수를 정해 준 손님 한 팀 / 모양 = 멀리·가까이 같은 모양인지(아랫줄은 같은 크기로 오려 키운 것)
하나라도 못 찾거나 화면 오류가 있으면 끝값 1"""
import sys,os,io,math
from PIL import Image
from playwright.sync_api import sync_playwright
A=sys.argv[1:]+['','','',''];out=A[0];fl=A[1] or 'B3';what=A[2] or '찾기';port=A[3] or '8977';os.makedirs(out,exist_ok=True)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
# 이름: [찾는 조건(a 사람, c 그 사람 차), 폭 m, 장 사이 ms]
BAG="a.carry6&&a.carry6.some(q=>q.how==='hand')"
W={'찾기':{'화면짚기':['a.act26===8',7,240],'기둥보기':['a.act26===9',11,240],'열쇠깜빡이':['a.act26===2&&a.v26<.05&&c',0,240],'유도손짓':['a.act26===3',7,240]},
 '짐':{'트렁크에싣기':['a.mode26===4&&c&&c.trunkTo>.95&&'+BAG,9,1500],'타기':['a.mode26===2&&c',9,450],'칸에서나감':['OUT',16,1300]},
 '모양':{},'견줌':{},'여정':{'걸어옴':['MINE&&a.v26>.5&&a.mode26===0',9,500],'싣기':['MINE&&a.mode26===4&&c&&(c.trunkTo>.95||c.doors.some(d=>d>.5))',9,1500]}}
if fl!='B2':W['짐']['뒷자리에싣기']=['a.mode26===4&&c&&!c.trunkTo&&c.doors.some(d=>d>.5)&&'+BAG,9,1500]
want=dict(W[what]);err=[];exe=os.environ.get('CHROME_EXE')
FIND="""w=>{const T=B5.traffic,mine=window.MINE26;for(const [n,test]of w){
  if(test==='OUT'){for(const c of T.stage.cars.values())if(c.live&&(c.lampRaw&8||c.lampRaw&3)&&Math.abs(c.v)>.2&&Math.abs(c.v)<.9&&Math.abs(c.y)<.05&&[...T.people].length)return [n,c.x,c.z,c.yaw,c.x,c.z];continue}
  const f=new Function('a','c','MINE','return '+test);for(const a of T.crowd.list.values()){const c=T.stage.cars.get(a.car26);if(!a.crew&&f(a,c,a.car26===mine)||a.crew&&/act26===3/.test(test)&&f(a,c))return [n,a.x,a.y,a.a,c?c.x:0,c?c.z:0]}}return null}"""
LOOK="a=>{const q=readPose();[q[0],q[2],q[3],q[4],q[5]]=a;q[1]=1;finishInertia();armed=false;view=-2;setPose(q);dirty=true}"
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  import time;t0=time.time();p.evaluate('async f=>{await enterFloor(f)}',fl);print('층 여는 시간',round(time.time()-t0,1),'초',flush=True);p.wait_for_timeout(2500)
  if what=='모양': # 같은 자리를 다섯 높이에서: 차·사람 모양이 거리마다 같은가, 세모·그리기 수·한 장 그리는 시간
    x,z={'B2':(306,-47),'B3':(299,-58),'B4':(299,-58),'B5':(299,-58)}[fl];p.evaluate('async()=>{await B5.traffic.skip(3)}');S=Image.new('RGB',(390*5,844*2))
    for i,h in enumerate([6,24,45,90,175]):
      p.evaluate(LOOK,[x,z,-.42,.84,h]);p.wait_for_timeout(9000 if not i else 3500);im=Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB');S.paste(im.resize((390,844)),(390*i,0))
      k=6/h;w,hh=im.size;c=im.crop((int(w/2-w*k/2),int(hh/2-hh*k/2),int(w/2+w*k/2),int(hh/2+hh*k/2))).resize((390,844),Image.LANCZOS);S.paste(c,(390*i,844))
      print(h,'m',p.evaluate("()=>JSON.stringify({차:B5.traffic.stats,사람:B5.traffic.crowd.stats,MB:Math.round(performance.memory.usedJSHeapSize/1e6)})"),flush=True)
    S.save(f'{out}/{fl}_모양.jpg',quality=90);want={}
  if what=='견줌': # 멈춘 채 같은 자리를 두 번: 안 보이는 세모를 뺀 것 / 다 그린 것. 한 화소라도 다르면 실패
    from PIL import ImageChops;sys.path.insert(0,'.');spots={'B2':[(306,-47),(340,20)],'B3':[(286,30),(330,-60)],'B4':[(286,30),(330,-60)],'B5':[(286,30),(330,-60)]}[fl]
    p.evaluate('async()=>{await B5.traffic.skip(4);B5.traffic.step=()=>{};try{Life20.advance=()=>{}}catch(e){}}');p.wait_for_timeout(9000);bad=0
    for (x,z) in spots:
      for h,a,e in [(6,-.42,.84),(6,2.2,.5),(24,.9,.84),(24,3.6,.35),(45,-.42,.84),(45,1.9,1.2),(90,2.6,.7),(175,-.42,.84),(175,1.0,.84)]:
        r=[]
        for all_ in (False,True,False):
          p.evaluate('v=>{globalThis.CARS26_ALL=v}',all_);p.evaluate(LOOK,[x+9,z,a+.4,e,h*1.3]);p.wait_for_timeout(700);p.evaluate(LOOK,[x,z,a,e,h]);p.wait_for_timeout(1300);r.append((Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'),p.evaluate('()=>[B5.traffic.stats.cars,B5.traffic.stats.tri]')))
        # 승강기·문처럼 저절로 움직이는 것은 뺌: 뺀 그림 두 장(앞·뒤)이 같은데 다 그린 그림만 다른 화소를 셈
        D=lambda u,v:ImageChops.difference(u,v).convert('L').point(lambda t:255 if t>8 else 0);d=ImageChops.subtract(ImageChops.darker(D(r[0][0],r[1][0]),D(r[2][0],r[1][0])),D(r[0][0],r[2][0]));n9=d.histogram()[255];bad+=n9;
        if n9>60:
          bx=d.getbbox();c=(max(0,bx[0]-20),max(0,bx[1]-20),min(780,bx[2]+20),min(1688,bx[3]+20));q=Image.new('RGB',((c[2]-c[0])*3,c[3]-c[1]));q.paste(r[0][0].crop(c),(0,0));q.paste(r[1][0].crop(c),(c[2]-c[0],0));q.paste(d.convert('RGB').crop(c),((c[2]-c[0])*2,0));q.save(f'{out}/{fl}_다름_{x}_{h}_{a}.png')
        print(fl,h,'m 방향',a,e,'차',r[0][1][0],'세모',r[1][1][1],'→',r[0][1][1],'다른 화소(8 넘게)',n9,'/ 131만',flush=True)
        if a==-.42 and h in (24,45):r[0][0].save(f'{out}/{fl}_{h}m_{x}.png')
    want={};print('모두 다른 화소',bad)
  if what=='여정':
    print(p.evaluate("""async f=>{window.LOG26=[];Cars26.trips.on(m=>LOG26.push(m));const M=STAFF6_DATA.models,F=Object.keys(M).filter(k=>M[k].sex==='F'),L=(await Cars26.trips.list()).filter(c=>c.floor===f&&c.n>1&&!c.valet);
      for(const c of L){const r=await Cars26.trips.back(c.car,{bags:[2,1],people:[{body:F[0]},{body:F[1]}]});if(r.ok){window.MINE26=c.car;return JSON.stringify([r,F.slice(0,2)])}}return '손님을 못 정함'}""",fl),flush=True)
  for k in range(1600 if want else 0):
    p.evaluate('async()=>{await B5.traffic.skip(.5)}');g=p.evaluate(FIND,[[n,v[0]] for n,v in want.items()])
    if not g:continue
    n=g[0];_,wide,ms=want.pop(n);x,z,yaw,cx,cz=g[1:]
    if not wide:d=math.hypot(cx-x,cz-z);pose=[(x+cx)/2,(z+cz)/2,math.atan2(cx-x,cz-z)+.35,.8,max(17,d*2)]
    elif '싣기' in n or n=='타기':pose=[(x*2+cx)/3,(z*2+cz)/3,yaw+2.3,.62,wide]
    else:pose=[x,z,yaw+(2.2 if n=='화면짚기' else .6),.55 if wide<16 else .8,wide]
    p.evaluate(LOOK,pose);S=Image.new('RGB',(1170,1688))
    for i in range(6):p.wait_for_timeout(ms);S.paste(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB').resize((390,844)),(i%3*390,i//3*844))
    S.save(f'{out}/{fl}_차_{n}.jpg',quality=85);print(n,'미리 돌린 뒤',k*.5,'초',[round(v,1) for v in g[1:]],flush=True)
    if not want:break
  if what=='여정':
    p.evaluate('async()=>{for(let i=0;i<600&&!LOG26.some(m=>m.type==="left"&&m.car===MINE26);i++)await B5.traffic.skip(2)}');print(p.evaluate("()=>JSON.stringify(LOG26.filter(m=>m.car===MINE26))"))
  print('못 찾음',list(want),'오류',err);b.close()
sys.exit(1 if want or err else 0)
