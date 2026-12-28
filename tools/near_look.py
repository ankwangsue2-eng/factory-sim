"""광수가 폰으로 보는 것처럼 가까이·비스듬히: python3 tools/near_look.py <나올 폴더> <곳 수> <층…>
FIX=1 이면 고정 자리(합친 판마다 같은 곳을 다시 봄): ① 층별 정한 곳 FIXS(중정 12시·에스컬 앞·식당 식탁·문 앞·앞 검사에서 걸린 곳) ② 휠체어 탄 사람 ③ 의자 종류별 앉은 사람 한 명씩 ④ 사람이 곁에 있는 문 ⑤ 줄. 곳 수는 16쯤.
FIX 가 없으면: 층마다 사람이 몰린 곳·서지 않은 사람(앉음·줄·일하는 중)·중정 12시 쪽을 골라, 같은 자리를 1초 간격 두 장 나란히(왼쪽 먼저). 근_<층>_<번호>.jpg + 근_<층>.json(자리·사람 수·상태).
환경: H=보이는 높이 m(기본 9) YAW=돌림(기본 .5) TILT=기울기(기본 .95) MIN=시각(분) Q=주소 뒤에 붙일 것"""
import sys,os,json,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out=sys.argv[1];N=int(sys.argv[2]);os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE')
H=float(os.environ.get('H','9'));YAW=float(os.environ.get('YAW','.5'));TILT=float(os.environ.get('TILT','.95'))
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
C=[[292,-31,'중정 12시 난간 모서리'],[307,-34,'중정 12시 긴 탁자'],[322,-31,'에스컬 앞']]
# 4~7층은 (292,-31)이 중정이 아니라 창고 선반 방(near-4 에서 봄) → 중정 카페 식탁·북쪽 데크로 바꿈. (300,-22)는 4층 사진으로만 확인, 5~7층은 다음 판에서 확인
C4=[[307,-34,'중정 카페 식탁'],[300,-22,'중정 북쪽 데크·카페 문'],[322,-31,'에스컬 앞']]
FIXS={'B2':[[307,-34,'발렛 접수대'],[272,-28,'서쪽 로비 손님'],[270,-20,'로비 승강기 앞']],'B1':[[295.6,12,'푸드홀 식탁'],[299.4,15.7,'푸드홀 식탁 2'],[322,-31,'에스컬 앞']],
 '1F':[[308.3,-14,'영화관 로비'],[273,-23.5,'승강기 앞'],[302,-34.2,'안내대']],'2F':[[299.8,20.4,'매장 벤치'],[322,-31,'에스컬 앞']],'3F':[[324.2,-44.1,'매장 앞 복도'],[322,-31,'에스컬 앞']],
 '4F':C4+[[274.4,-30.3,'서쪽 복도']],'5F':C4+[[329.2,-35.5,'복도 벤치(두 사람 겹침)']],'6F':C4+[[270.8,3.5,'놀이방']],
 '7F':C4+[[321.3,-44.3,'북쪽 벽 옆 줄(상)'],[330.1,-19.5,'식당 식탁·카트'],[275.3,-10.8,'서쪽 복도(휠체어)']],'8F':C+[[324.3,-32.5,'화장실 쪽']],
 '9F':C+[[277.2,-10.9,'서쪽 복도(휠체어)'],[285.1,-44.1,'매장 앞 뭉침']],'10F':C+[[312.2,-52.4,'북쪽 매장']],'11F':C+[[269.3,-20,'매표대']],'12F':C+[[271.1,-24.3,'벤치(두 사람 겹침)']],
 '13F':[[324.4,-33.7,'동쪽 교실(상)'],[273.6,-47,'공연장 앞'],[320.1,-46.1,'동쪽 복도']],'14F':[[273.2,-34,'탈의실 벤치'],[299.6,-50.6,'직원 식당 식탁']],'15F':[[271.1,-35.8,'사무실 책상']],
 '16F':[[299.9,-55.6,'식당 식탁'],[320.4,-45.1,'라운지'],[314.3,-45.9,'식당 문 앞']],'17F':[[301.9,-58,'라운지 안락의자(상)'],[309.3,-57.4,'소파·휠체어'],[302.1,-47.1,'안내대 문 앞']]}
SP=[[float(q.split(',')[0]),float(q.split(',')[1]),q.split(',')[2]] for q in os.environ.get('SPOTS','').split(';') if q.strip()] or None  # SPOTS='x,z,이름;…' 이면 모든 층에서 그 자리만(H=60 과 함께 쓰면 넓게 보기)
PICK=r"""([N,FX])=>{const e=window.People6&&People6.live;if(!e||!e.sim)return {err:'사람 없음',spots:[]};
 const L=[...e.sim.active].filter(a=>a.f&&a.f.key===e.key&&a.rx!=null);const far=(S,x,z,d)=>S.every(s=>Math.hypot(s.x-x,s.z-z)>d);const S=[];
 const add=(x,z,why)=>{if(S.length<N&&far(S,x,z,5)){const n=L.filter(a=>Math.hypot(a.rx-x,a.ry-z)<4.5);S.push({x:+x.toFixed(1),z:+z.toFixed(1),why,n:n.length,states:[...new Set(n.map(a=>a.state))].slice(0,6)})}};
 if(FX&&FX.only){for(const [x,z,w] of FX.list)add(x,z,'정한 곳: '+w);return {all:L.length,fix:2,spots:S}}
 if(FX){const f=(L[0]&&L[0].f)||(e.sim.frames&&e.sim.frames[e.key]);for(const [x,z,w] of FX)add(x,z,'정한 곳: '+w)
  for(const a of L.filter(a=>a.wheel36).slice(0,2))add(a.rx,a.ry,'휠체어')
  const K={};for(const a of L){if(!(a.chair>=0)||!/sit|eat/i.test(a.state||''))continue;const q=f&&f.src&&f.src.chairs&&f.src.chairs[a.chair],k=q?[(q[4]??.43).toFixed(1),(q[5]??.44).toFixed(1),(a.seatH||.45).toFixed(2),(+q[8]||0).toFixed(1)].join('/'):'?';(K[k]=K[k]||[]).push(a)}
  for(const k of Object.keys(K).sort((p,q)=>K[q].length-K[p].length)){const a=K[k][0];add(a.rx,a.ry,'의자 '+k+' '+K[k].length+'명')}
  let nd=0,nq=0;for(const d of (f&&f.ways)||[]){const x=d.x,z=d.z??d.y;if(x==null||z==null)continue;if(nd<4&&L.some(a=>Math.hypot(a.rx-x,a.ry-z)<2.5)){const b=S.length;add(x,z,'문 '+(d.kind||''));nd+=S.length-b}}
  for(const a of L.filter(a=>/queue|liftWait|waitPair|wc33/i.test(a.state||''))){if(nq>=3)break;const b=S.length;add(a.rx,a.ry,'줄 '+a.state);nq+=S.length-b}
  return {all:L.length,fix:1,spots:S}}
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
      p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(2500);os.environ.get('MIN') and p.evaluate('m=>Day33.seek(m)',int(os.environ['MIN']))
      p.evaluate('async()=>{for(let i=0;i<900&&window.People6&&People6.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(20000)
      y=p.evaluate('()=>readPose()[1]');r=p.evaluate(PICK,[N,({'only':1,'list':SP} if SP else None) or ((FIXS.get(f) or [[307,-34,'가운데']]) if os.environ.get('FIX') else None)]);json.dump(r,open(f'{out}/근_{f}.json','w'),ensure_ascii=False);print(f,'사람',r.get('all'),r.get('kinds'),r.get('err',''),flush=True)
      for i,s in enumerate(r['spots'],1):
        p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[s['x'],y,s['z'],YAW,TILT,H]);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(400)
        p.evaluate('async()=>{await window.GPU46?.calm?.()}');a=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB');p.wait_for_timeout(1000);c=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB')
        M=Image.new('RGB',(a.width*2+8,a.height+22),'white');M.paste(a,(0,22));M.paste(c,(a.width+8,22));ImageDraw.Draw(M).text((4,4),f"{f} #{i} x{s['x']} z{s['z']} n{s['n']} {s['why']} {s['states']}".encode('ascii','replace').decode(),fill='black');M.save(f'{out}/근_{f}_{i:02d}.jpg',quality=82)
      print(f,'곳',len(r['spots']),'오류',er[:3],flush=True)
    except Exception as x:print(f,'실패',str(x)[:300],flush=True)
    finally:
      if p:p.close()
  b.close()
