"""몸 검사에 걸린 것이 진짜 흠인지 재는 도구 탓인지 가르기: PORT=8977 python3 tools/body_strip.py <폴더> <층> [BACK=6F:60 · Q=&life27=1 · 초=60]
0.05초씩 밀며(그리지 않고) 지켜보다가, 가까이서 0.15초마다 여덟 장을 이어 찍음 → <층>_<까닭>_<사람>.jpg
 손흔듦 = 앉아서 짝에게(wave6)·장면으로 흔드는 사람 · 걸음 = 일행으로 걷는 사람(가까운 몸으로 디딘 발이 바닥에서 밀린 거리도 셈) · 되돌이 = 0.6초 안에 0.3 m 넘게 갔다 되돌아온 사람(자취를 글로)"""
import sys,os,io,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out,F=sys.argv[1:3];SEC=float(sys.argv[3]) if len(sys.argv)>3 else 60;os.makedirs(out,exist_ok=True);PORT=os.environ.get('PORT','8977');Q=os.environ.get('Q','&life27=1')
SET='''()=>{const L=Life20,D=Day33,go=L.advance.bind(L),day=D.advance.bind(D);L.advance=()=>{};D.advance=()=>{};const e=People6.live,B=e.batch,u=B.update;B.update=function(o,...r){const v=u.call(this,o,...r);window.CAP={t:e.sim.clock,o:o.slice(),m:B.matrices.slice(0,o.length*288)};return v}
 const tr=new Map(),turn=[],flip=[];window.S28={tr,turn,flip,go(){day(.05);go(.05);for(const a of e.sim.active){if(!a.f||a.ride6||!Number.isFinite(a.rx))continue;const q=tr.get(a)||[];q.push([+e.sim.clock.toFixed(2),a.rx,a.ry,a.ra,a.state,a.x,a.y]);if(q.length>60)q.shift();tr.set(a,q);const n=q.length;if(n>8){let k=0;for(let i=n-7;i<n;i++)if(Math.abs(Math.atan2(Math.sin(q[i][3]-q[i-1][3]),Math.cos(q[i][3]-q[i-1][3])))>1.5)k++;if(k>=3&&!flip.some(v=>v.id===a.id))flip.push({id:a.id,q:q.slice(-14).map(v=>v.map(x=>typeof x==='number'?+x.toFixed(2):x)),k:Object.keys(a).filter(k=>a[k]&&/^(party29|crew27|convoy27|detour31|slide7|wc33|trip|home36|swap36|person34|pass9|wait9|jam)$/.test(k)).join()+' '+a.person34+' '+(a.goal||[]).slice(0,3).map(v=>+v.toFixed(2))})}if(n>12){let far=0;const A=q[n-13],Z=q[n-1];for(let i=n-12;i<n-1;i++)far=Math.max(far,Math.min(Math.hypot(q[i][1]-A[1],q[i][2]-A[2]),Math.hypot(q[i][1]-Z[1],q[i][2]-Z[2])));if(far>.3&&Math.hypot(A[1]-Z[1],A[2]-Z[2])<.15&&!turn.some(v=>v.id===a.id))turn.push({id:a.id,fam:!!a.fam6,q:q.slice(-20).map(v=>v.map(x=>typeof x==='number'?+x.toFixed(2):x))})}}},
 async paint(){for(let t=performance.now();performance.now()-t<20000;){dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(window.CAP?.t===e.sim.clock)return true}return false},
 find(k){return e.sim.active.find(a=>a.f&&!S28.done.has(a.id)&&(k==='손흔듦'?a.wave6&&a.reach6?.k>.5||a.moment17&&/손 흔/.test(Moments17?.current?.stage?.live?.get(a)?.c?.title||''):a.state==='partyWalk'&&a.goal===null&&tr.get(a)?.length>20&&Math.hypot(a.rx-tr.get(a).at(-20)[1],a.ry-tr.get(a).at(-20)[2])>.8))?.id},done:new Set(),
 at(id){const a=e.sim.roster[id-1];return {x:a.rx,z:a.ry,a:a.ra,s:a.state}},foot(id){const i=CAP.o.findIndex(a=>a.id===id);if(i<0)return null;const k=i*288;return [5,8].map(j=>[3,7,11].map(c=>+CAP.m[k+j*12+c].toFixed(3))).concat([[+CAP.o[i].rx.toFixed(3),+CAP.o[i].ry.toFixed(3),Math.round(CAP.o[i].screenHeight||0)]],[[11,14].map(j=>[3,7,11].map(c=>+CAP.m[k+j*12+c].toFixed(2)))])}}}'''
with sync_playwright() as w:
  b=w.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--mute-audio'])
  p=b.new_page(viewport={'width':300,'height':300});p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]));p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}')
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1{Q}',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav,#clock38,button{display:none!important}')
  bk,bs=(os.environ.get('BACK','6F:60')+':30').split(':')[:2]
  for k,s in ((F,0),(bk,20),(F,float(bs))):
    if s:p.evaluate('async s=>{for(let i=0;i<s*20;i++){Day33.advance(.05);Life20.advance(.05);if(i%60===59)await new Promise(r=>setTimeout(r,0))}}',s)
    p.evaluate('async k=>{await enterFloor(k);for(let i=0;i<1200&&!(People6.live?.on&&People6.live.key===k);i++)await new Promise(r=>setTimeout(r,100))}',k);p.wait_for_timeout(1800)
  p.evaluate(SET);y=p.evaluate('()=>readPose()[1]');left={'손흔듦':int(os.environ.get('SHOT','3')),'걸음':int(os.environ.get('SHOT','3'))};t=0
  while t<SEC:
    p.evaluate('()=>{for(let i=0;i<5;i++)S28.go()}');t+=.25
    for k in left:
      if not left[k] or k=='걸음' and t<3:continue
      i=p.evaluate('k=>S28.find(k)',k)
      if not i:continue
      left[k]-=1;p.evaluate('i=>S28.done.add(i)',i);S=[];ft=[]
      q=p.evaluate('i=>S28.at(i)',i);yaw=q['a']
      for n in range(8):
        q=p.evaluate('i=>S28.at(i)',i);p.evaluate('q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}',[q['x'],y+.7,q['z'],yaw+.9,1.0,float(os.environ.get('H','3.2'))]);p.evaluate('()=>S28.paint()');p.wait_for_timeout(250 if n==0 else 60);p.evaluate('()=>S28.paint()')
        ft.append(p.evaluate('i=>S28.foot(i)',i));S.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB'));p.evaluate('()=>{for(let i=0;i<3;i++)S28.go()}');t+=.15
      M=Image.new('RGB',(1200,600));[M.paste(m,(300*(n%4),300*(n//4))) for n,m in enumerate(S)];M.save(f'{out}/{F}_{k}_{i}.jpg',quality=85)
      if all(ft):
        slide=[min((u[j][0]-v[j][0])**2+(u[j][2]-v[j][2])**2 for j in (0,1))**.5 for v,u in zip(ft,ft[1:])];body=[((u[2][0]-v[2][0])**2+(u[2][1]-v[2][1])**2)**.5 for v,u in zip(ft,ft[1:])]
        hand=[max(sum((u[3][j][c]-v[3][j][c])**2 for c in range(3))**.5 for j in (0,1)) for v,u in zip(ft,ft[1:])]
        print(k,i,q['s'],'키',ft[-1][2][2],'0.15초마다 몸',[round(v,2) for v in body],'덜 움직인 발목',[round(v,2) for v in slide],'손목',[round(v,2) for v in hand],flush=True)
  T=p.evaluate('()=>S28.turn');print(f'되돌이 {len(T)}명')
  for v in T[:8]:print('  ',v['id'],'가족' if v['fam'] else '',' '.join(f"{q[1]},{q[2]}/{q[3]}/{q[4]}" for q in v['q'][-14:]))
  T=p.evaluate('()=>S28.flip');print(f'덜덜(0.3초에 세 번 넘게 확 돎) {len(T)}명')
  for v in T[:10]:print('  ',v['id'],v['k'],' '.join(f"{q[1]},{q[2]}/{q[3]}/{q[4]}/논리{q[5]},{q[6]}" for q in v['q'][-10:]))
  print('오류',er[:3]);b.close()
