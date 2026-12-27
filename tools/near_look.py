"""광수가 폰으로 보는 것처럼 가까이·비스듬히: python3 tools/near_look.py <나올 폴더> <곳 수> <층…>
층마다 사람이 몰린 곳·서지 않은 사람(앉음·줄·일하는 중)·중정 12시 쪽을 골라, 같은 자리를 1초 간격 두 장 나란히(왼쪽 먼저). 근_<층>_<번호>.jpg + 근_<층>.json(자리·사람 수·상태).
환경: FIX=1 이면 정한 곳(중정 둘레 7곳)만. H=보이는 높이 m(기본 9) YAW=돌림(기본 .5) TILT=기울기(기본 .95) MIN=시각(분) Q=주소 뒤에 붙일 것"""
import sys,os,json,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out=sys.argv[1];N=int(sys.argv[2]);os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE')
H=float(os.environ.get('H','9'));YAW=float(os.environ.get('YAW','.5'));TILT=float(os.environ.get('TILT','.95'))
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
PICK=r"""([N,FX])=>{const e=window.People6&&People6.live;if(!e||!e.sim)return {err:'사람 없음',spots:[]};
 const L=[...e.sim.active].filter(a=>a.f&&a.f.key===e.key&&a.rx!=null);const far=(S,x,z,d)=>S.every(s=>Math.hypot(s.x-x,s.z-z)>d);const S=[];
 const add=(x,z,why)=>{if(S.length<N&&far(S,x,z,5)){const n=L.filter(a=>Math.hypot(a.rx-x,a.ry-z)<4.5);S.push({x:+x.toFixed(1),z:+z.toFixed(1),why,n:n.length,states:[...new Set(n.map(a=>a.state))].slice(0,6)})}};
 const FIXS=[[307,-34],[292,-31],[322,-31],[281,-8],[333,-8],[307,-52],[307,14]];if(FX){for(const [x,z] of FIXS)add(x,z,'정한 곳');return {all:L.length,spots:S}}
 const still=L.filter(a=>!/^(stroll|walk|go|move|in|out|away|return|start|toSeat|gate)$/i.test(a.state||''));const by={};for(const a of still)(by[a.state]||=[]).push(a);
 for(const k of Object.keys(by).sort((p,q)=>by[p].length-by[q].length).slice(0,Math.ceil(N/2))){const a=by[k][0];add(a.rx,a.ry,'상태 '+k)}
 const G={};for(const a of L){const k=Math.round(a.rx/5)+','+Math.round(a.ry/5);(G[k]||=[]).push(a)}
 for(const g of Object.values(G).sort((p,q)=>q.length-p.length)){const x=g.reduce((s,a)=>s+a.rx,0)/g.length,z=g.reduce((s,a)=>s+a.ry,0)/g.length;add(x,z,'몰림 '+g.length)}
 for(const [x,z] of [[307,-34],[292,-31],[322,-31],[281,-8],[333,-8],[307,-52],[307,14]])add(x,z,'정한 곳');
 return {all:L.length,kinds:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,v.length])),spots:S}}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[3:]:
    p=None
    try:
      p=b.new_page(viewport={'width':480,'height':480},device_scale_factor=1.5,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
      p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
      p.evaluate('k=>enterFloor(k)',f);p.wait_for_timeout(2500);os.environ.get('MIN') and p.evaluate('m=>Day33.seek(m)',int(os.environ['MIN']))
      p.evaluate('async()=>{for(let i=0;i<900&&window.People6&&People6.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(20000)
      y=p.evaluate('()=>readPose()[1]');r=p.evaluate(PICK,[N,bool(os.environ.get('FIX'))]);json.dump(r,open(f'{out}/근_{f}.json','w'),ensure_ascii=False);print(f,'사람',r.get('all'),r.get('kinds'),r.get('err',''),flush=True)
      for i,s in enumerate(r['spots'],1):
        p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[s['x'],y,s['z'],YAW,TILT,H]);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(400)
        a=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB');p.wait_for_timeout(1000);c=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB')
        M=Image.new('RGB',(a.width*2+8,a.height+22),'white');M.paste(a,(0,22));M.paste(c,(a.width+8,22));ImageDraw.Draw(M).text((4,4),f"{f} #{i} x{s['x']} z{s['z']} n{s['n']} {s['why']} {s['states']}".encode('ascii','replace').decode(),fill='black');M.save(f'{out}/근_{f}_{i:02d}.jpg',quality=82)
      print(f,'곳',len(r['spots']),'오류',er[:3],flush=True)
    except Exception as x:print(f,'실패',str(x)[:300],flush=True)
    finally:
      if p:p.close()
  b.close()
