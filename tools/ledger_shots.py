"""지적 장부에서 안 닫힌 줄의 확인 사진: python3 tools/ledger_shots.py <나올 폴더> <층…>        (줄만 고르기 ROWS=1,41 · 서버 PORT=8977 이 lab/gpt 를 띄우고 있어야 함)
그 일이 정말 벌어지는 때를 엔진에서 기다렸다가(사람을 찾아 가까이) 연속 6장을 한 장으로 붙임 → <줄>번_<층>_<이름>.jpg, 숫자는 장부사진.txt.
못 찾으면 '못 찾음'이라고 적고 사진을 안 남김. 사진 밑 글 = 시계·그때 잰 값. 판정은 하지 않음(눈으로 볼 것).
깃허브 잠깐 보기: 아래 여섯 줄을 tools/look.txt 에 넣고 sh tools/look.sh <이름-번호>"""
import sys,os,io,json,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
out,FL=sys.argv[1],sys.argv[2:];os.makedirs(out,exist_ok=True);PORT=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE')
ROWS={int(v) for v in os.environ.get('ROWS','').split(',') if v}
# ── 찾는 말(쓸 수 있는 것: L=그 층 사람들, f=층, s=엔진, M=기억칸, near(a,r)=곁의 남, d(a,b)=거리). 참이면 사람 하나(a) 또는 {x,z,yaw} 를 돌려줌
# 문: 막 열리기 시작했고(1.6 m 안에 다가오는 사람) 또는 덜 열린 문 한가운데에 사람이 있음(이것이 잡으려는 흠: 글에 '덜 열린 채' 라고 남음)
door=lambda cond:"""(()=>{for(const q of s.ways?.all||[]){if(q.kind==='held'||q.kind==='open'||!(%s))continue;const v=q.kind==='card'?Math.max(...q.th)/1.5:q.v||0,p=M['v'+q.i]??v;M['v'+q.i]=v;for(const a of L){if(!a.goal||a.ride6)continue;const n=(a.rx-q.x)*q.n[0]+(a.ry-q.z)*q.n[1],t=Math.abs(-(a.rx-q.x)*q.n[1]+(a.ry-q.z)*q.n[0]),bad=v<.3&&Math.abs(n)<.12&&t<(q.w||1)/2-.1;if(bad||v>.03&&v<.7&&v>p+.01&&Math.abs(n)<1.6&&Math.abs(n)>.3&&t<.9){M.q=q;M.bad=bad?'덜 열린 채 사람이 문 가운데! ':'';return {x:q.x,z:q.z,yaw:Math.atan2(q.n[0],q.n[1])+.6,id:a.id}}}}return null})()"""%cond
doorsay="(()=>{const q=M.q,a=L.find(a=>a.id===M.id);return (M.bad||'')+'문 '+q.i+' 열림 '+(q.kind==='card'?Math.max(...q.th)/1.5:q.v||0).toFixed(2)+(a?' 사람까지 '+((a.rx-q.x)*q.n[0]+(a.ry-q.z)*q.n[1]).toFixed(2)+' m':'')})()"
wheel="L.find(a=>a.wheel36&&a.goal&&near(a,%s))"
wheelsay="'가장 가까운 남 '+Math.min(9,...L.filter(b=>b!==a).map(b=>d(a,b))).toFixed(2)+' m'"
seat=lambda c:"L.find(a=>{const c=f.src.chairs[a.chair];return c&&a.sit4>.98&&!a.seat9&&(%s)})"%c
cart="L.find(a=>(a.cart7||a.trolley7)&&a.goal&&L.some(b=>b!==a&&b.goal&&!(b.sit4>.1)&&b.master!==a&&d(a,b)<1.5&&d(a,b)>.4))"
J=[ # 줄, 층(빈칸=모두), 이름, 찾기, 덤(n 장수, dt 간격 초, max 기다림 초, H 높이 m, say 숫자, still 그 자리에 고정)
 (1,'16F','14번문_지나는순간',door('q.i===14'),dict(still=1,n=9,dt=.5,say=doorsay,max=400,H=5)),
 (1,'1F','수유실_미닫이',door("q.kind==='slide'&&(f.src.privy||[]).some(r=>r.sex==='A'&&r.p.some(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<2.2))"),dict(still=1,say=doorsay,max=500,H=5)),
 (1,'','지나가는_문',door('true'),dict(still=1,say=doorsay,max=240,H=5)),
 (2,'1F 2F 3F 4F 5F 6F 7F 8F 9F 10F','매장진열','spots',dict(H=11)),
 (4,'11F','에스컬밑','esc',dict(H=12)),
 (7,'13F 6F 5F','빠른걸음_느린화면',"L.filter(a=>a.goal&&!a.ride6&&!a.cart7&&(a.kid6||a.play6?.name==='holdHands'||a.party29)).sort((p,q)=>Math.hypot(q.x-q.px,q.y-q.py)-Math.hypot(p.x-p.px,p.y-p.py))[0]",dict(dt=.3,H=3.5)),
 (9,'3F 13F 17F','휠체어',wheel%'1.6',dict(say=wheelsay,max=300)),
 (12,'1F','복도_흰상자','hall',dict(H=12)),
 (14,'2F 5F 7F','가장_몰린곳','crowd',dict(dt=1.5,H=8,say="'1.5 m 안 '+L.filter(b=>!(b.sit4>.3)&&Math.hypot(b.rx-x,b.ry-z)<1.5).length+'명'",still=1)),
 (15,'B1 B2 B3 B4 B5','바닥글자','floor',dict(H=16)),
 (17,'7F','줄선사람',"L.find(a=>a.state==='line'&&near(a,1.6))",dict(dt=1,say="'앉음값 '+(a.sit4||0).toFixed(2)+' 상태 '+a.state")),
 (25,'5F 12F','벤치_나란히',"L.find(a=>f.src.chairs[a.chair]?.[8]&&a.sit4>.98&&L.some(b=>b!==a&&b.sit4>.98&&d(a,b)<.8))",dict(dt=1.2,max=400,say=wheelsay)),
 (26,'17F','안락의자',seat('(c[4]||0)>=.6'),dict(H=2.6,dt=1.2)),(26,'14F','벤치',seat('c[8]'),dict(H=2.6,dt=1.2)),(26,'7F','휠체어다리',wheel%'9',dict(H=2.6)),
 (27,'17F','휠체어_곁',wheel%'1.3',dict(say=wheelsay,max=400)),
 (31,'5F 6F','수레_곁을_지남',cart,dict(max=400,say=wheelsay)),
 (32,'11F 14F','선_직원',"L.find(a=>a.role!=='guest'&&!a.goal&&!(a.sit4>.1)&&/ready|look|at_|idle/.test(a.state)&&!(M['s'+a.id]>8)&&(M['s'+a.id]=(M['s'+a.id]||0)+1)>6)",dict(dt=1.2,say="a.role+' '+a.state")),
 (41,'B1','식판_넣는순간',"L.find(a=>a.state==='giveBack'||a.state==='return'&&a.rack&&Math.hypot(a.rx-a.rack.q[0],a.ry-a.rack.q[1])<.9)",dict(max=900,dt=.45,H=3.6,turn=2.4,say="a.state")),
 (46,'14F','주방조리대','at:310.4,-52.3',dict(dt=3,say="'조리대 안 사람 '+L.filter(a=>Math.hypot(a.rx-310.35,a.ry+52.3)<.3).length+'명'",still=1,H=6)),
]
FIND='''async([w,m])=>{const F=new Function('L','f','s','M','near','d','x','z','a','return ('+w+')'),M=window.M9={};for(let i=0;i<m*5;i++){if(i%40===39)await new Promise(r=>setTimeout(r,0));S9.go(.2);const e=People6.live,s=e.sim,f=s.frames[e.key],L=[...s.active].filter(a=>a.f===f&&Number.isFinite(a.rx)),d=(a,b)=>Math.hypot(a.rx-b.rx,a.ry-b.ry),r=F(L,f,s,M,(a,q)=>L.some(b=>b!==a&&d(a,b)<q),d);
 if(r){M.id=r.id;return r.rx!=null?{x:r.rx,z:r.ry,yaw:(r.ra||0)+.55,id:r.id}:r}}return null}'''
SEE='''([w,id,x,z,still])=>{const e=People6.live;if(!e?.sim)return {x,z,say:''};const s=e.sim,f=s.frames[e.key],L=[...s.active].filter(a=>a.f===f&&Number.isFinite(a.rx)),a=L.find(a=>a.id===id)||null,d=(a,b)=>Math.hypot(a.rx-b.rx,a.ry-b.ry),M=window.M9||{};let say='';try{if(w)say=String(new Function('L','f','s','M','near','d','x','z','a','return ('+w+')')(L,f,s,M,null,d,x,z,a))}catch(q){say='사람이 떠남'}return {x:still||!a?x:a.rx,z:still||!a?z:a.ry,say:s.clock.toFixed(1)+'초 '+say}}'''
# 움직이는 사람이 아닌 줄: 여러 자리를 한 장에
SPOT={'spots':'''()=>{const e=People6.live,f=e.sim.frames[e.key],Q=(f.p.look||[]).map(q=>[q[0],q[1],q[2]]),o=[];let c=Q[0];for(let i=0;i<6&&Q.length;i++){o.push([c[0]+Math.sin(c[2]||0)*1.2,c[1]+Math.cos(c[2]||0)*1.2,(c[2]||0)+Math.PI+.3]);let b=-1;for(const q of Q){const m=Math.min(...o.map(p=>Math.hypot(p[0]-q[0],p[1]-q[1])));if(m>b){b=m;c=q}}}return o}''',
 'esc':'''()=>{const e=People6.live,f=e.sim.frames[e.key],o=[];for(const p of f.moves.filter(p=>p.type==='escalator')){const q=p.path?.[Math.floor(p.path.length/2)]||p.into||p.out;if(q&&o.every(v=>Math.hypot(v[0]-q[0],v[1]-q[1])>4))for(const y of [.5,2.6,4.7])o.push([q[0],q[1],y])}return o.slice(0,6)}''',
 'hall':'''()=>{const e=People6.live,f=e.sim.frames[e.key],n=f.nav,o=[];let k=0;for(let t=0;t<4000&&o.length<6;t++){k=(k+7919)%n.N;if(n.free(n.X[k],n.Y[k],1.1)&&o.every(v=>Math.hypot(v[0]-n.X[k],v[1]-n.Y[k])>13))o.push([n.X[k],n.Y[k],.5])}return o}''',
 'floor':'''k=>{const o=[];const e=window.People6?.live;for(const s of (window.DEPT_FLOORS?.[k]?.stalls||[]))if(s.c&&o.length<6&&o.every(v=>Math.hypot(v[0]-s.c[0],v[1]-s.c[1])>18))o.push([s.c[0],s.c[1],0]);if(!o.length){try{for(const r of JSON.parse(floorSource[k]))for(const s of r.stalls||[])if(o.length<6&&o.every(v=>Math.hypot(v[0]-s.c[0],v[1]-s.c[1])>18))o.push([s.c[0],s.c[1],0])}catch(q){}}if(!o.length)for(const [x,z] of [[300,-31],[275,-31],[325,-31],[300,10],[275,5],[325,5]])o.push([x,z,0]);return o}'''}
CROWD='''async()=>{let best=null;for(let i=0;i<300;i++){if(i%40===39)await new Promise(r=>setTimeout(r,0));S9.go(.2);if(i%5||i<100)continue;const e=People6.live,L=[...e.sim.active].filter(a=>a.f?.key===e.key&&!a.ride6&&!(a.sit4>.3));for(const a of L){const n=L.filter(b=>Math.hypot(b.rx-a.rx,b.ry-a.ry)<1.5).length;if(!best||n>best.n)best={n,x:a.rx,z:a.ry,yaw:.5,id:a.id}}if(best&&i>200&&L.some(a=>{const n=L.filter(b=>Math.hypot(b.rx-a.rx,b.ry-a.ry)<1.5).length;if(n>=best.n-1){best={n,x:a.rx,z:a.ry,yaw:.5,id:a.id};return true}}))return best}return best}'''
try:font=ImageFont.truetype(next(p for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/nanum/NanumGothic.ttf','/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc'] if os.path.exists(p)),13)
except StopIteration:font=ImageFont.load_default()
log=open(os.path.join(out,'장부사진.txt'),'a')
def say(*v):
  t=' '.join(str(x) for x in v);print(t,flush=True);log.write(t+'\n');log.flush()
def shot(p,x,z,y,tilt,h):
  p.evaluate('([x,z,a,e,h])=>S9.look(x,z,a,e,h)',[x,z,y,tilt,h]);p.evaluate('()=>S9.paint()');p.wait_for_timeout(120);p.evaluate('()=>S9.paint()')
  return Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB')
def sheet(S,cap,name):
  w,h=S[0].size;r=(len(S)+2)//3;W=Image.new('RGB',(w*3,(h+20)*r),'white');D=ImageDraw.Draw(W)
  for i,m in enumerate(S):W.paste(m,(w*(i%3),(h+20)*(i//3)));D.text((w*(i%3)+4,(h+20)*(i//3)+h+2),f'{i+1}. {cap[i]}',fill='black',font=font)
  W.save(os.path.join(out,name),quality=84)
bad=0
with sync_playwright() as w:
  for F in FL:
    jobs=[j for j in J if (not j[1] or F in j[1].split()) and (not ROWS or j[0] in ROWS)]
    # '지나가는_문'은 층을 다 도는 줄이라 다른 문 줄이 있는 층에서는 안 찍음
    if sum(j[0]==1 for j in jobs)>1:jobs=[j for j in jobs if j[1] or j[0]!=1]
    if not jobs:say(F,'찍을 줄 없음');continue
    b=None
    try:
      b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--mute-audio','--js-flags=--max-old-space-size=1800'])
      t=time.time();p=b.new_page(viewport={'width':360,'height':400},device_scale_factor=1.25);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:160]))
      p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1&carfine=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
      p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',F)
      p.evaluate('async()=>{for(let i=0;i<900&&!window.People6?.live?.on;i++)await new Promise(r=>setTimeout(r,100))}' if F not in('B3','B4','B5') else '()=>0');p.wait_for_timeout(2500)
      p.evaluate('''()=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};window.S9={y:readPose()[1],go:d=>{day?.(d);go(d)},paint:()=>new Promise(r=>{dirty=true;requestAnimationFrame(()=>requestAnimationFrame(r))}),look:(x,z,a,e,h)=>{finishInertia();armed=false;view=-2;setPose([x,S9.y+.7,z,a,e,h]);dirty=true}}}''')
      say(f'[{F}] 열림 {time.time()-t:.0f}초')
      for row,_,name,find,o in jobs:
        file=f'{row}번_{F}_{name}.jpg'
        try:
          S=[];cap=[];H=o.get('H',4.5)
          if find in SPOT:
            Q=p.evaluate(SPOT[find],F)
            if Q:shot(p,*Q[0],.95,H)
            for x,z,y in Q:S.append(shot(p,x,z,y,.95,H));cap.append(f'{x:.1f},{z:.1f}')
          else:
            r=p.evaluate(CROWD) if find=='crowd' else dict(zip(('x','z'),map(float,find[3:].split(','))),yaw=.6,id=-1) if find.startswith('at:') else p.evaluate(FIND,[find,o.get('max',200)])
            if r:
              shot(p,r['x'],r['z'],r['yaw'],.9,H) # 카메라가 자리 잡게 한 장 버림(첫 장이 층 전체로 찍히던 것)
              r['yaw']+=o.get('turn',0)
              for k in range(o.get('n',6)):
                q=p.evaluate(SEE,[o.get('say',''),r['id'],r['x'],r['z'],o.get('still',0)]);S.append(shot(p,q['x'],q['z'],r['yaw'],.9,H));cap.append(q['say'])
                p.evaluate('d=>{for(let t=0;t<d-1e-6;t+=.05)S9.go(Math.min(.05,d-t))}',o.get('dt',.35))
          if S:sheet(S,cap,file);say(f'{row}번 {F} {name}: 찍음 {len(S)}장 → {file} |',' / '.join(cap))
          else:say(f'{row}번 {F} {name}: 못 찾음 (기다린 시간 {o.get("max",200)}초) 그때 사람들',p.evaluate('()=>{const e=window.People6?.live,o={};if(e?.sim)for(const a of e.sim.active)if(a.f?.key===e.key)o[a.state]=(o[a.state]||0)+1;return JSON.stringify(Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,14))}'))
        except Exception as e:bad+=1;say(f'{row}번 {F} {name}: 도구 오류',str(e)[:200])
      if er:say(f'[{F}] 화면 오류',er[:3])
    except Exception as e:bad+=1;say(f'[{F}] 못 엶',str(e)[:200])
    finally:
      if b:
        try:b.close()
        except Exception:pass
sys.exit(1 if bad else 0)
