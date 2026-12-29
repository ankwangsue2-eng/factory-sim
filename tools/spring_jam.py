"""12층 물길 계단이 굳나(깃허브용): python3 tools/spring_jam.py <폴더> <주소뒤> <층> — 사람 시간을 돌리며 계단을 탄 사람이 30초 넘게 같은 자리면 그 사람·앞사람·내리는 자리 둘레를 적고 사진"""
import sys,os,json
from playwright.sync_api import sync_playwright
out,Q,F=sys.argv[1:4];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
RUN="""n=>{const e=People6.live,M=window.MM||=new Map;let T=window.TT||0;const all=()=>[...new Set([...e.sim.active,...(e.sim.roster||[])])],r2=v=>+(+v).toFixed(2);
 const say=a=>({id:a.id,상태:a.state,역할:a.role,자리:[r2(a.x),r2(a.y)],그림:[r2(a.rx),r2(a.ry)],몸:a.tile38?[r2(a.tile38.x),r2(a.tile38.z),a.tile38.live]:null,탐:a.ride6?{문:a.ride6.port.id,밖:!!a.ride6.out,q:r2(a.ride6.q),끝:r2(a.ride6.l.at(-1)),다됨:!!a.ride6.done}:null,막힘:a.blocked,멈춤:a.frozen,끌:a.wheel36?1:0,일행:!!a.party29||!!a.fam6});
 for(let i=0;i<n;i++){Life20.advance(1/20);T+=1/20;for(const a of all()){const r=a.ride6;if(!r?.port?.stair&&!(a.state==='liftIn'&&a.port6?.stair)&&!(a.state==='liftWait'&&a.slot?.stair)){M.delete(a);continue}const q=r?r.q:-1,m=M.get(a);if(!m||Math.abs(m.q-q)>.02)M.set(a,{q,t:T});}
  const bad=[...M].filter(([a,m])=>T-m.t>30);if(bad.length>=1&&!window.HIT){window.HIT=1;window.TT=T;const ps=[...new Set(bad.map(([a])=>a.ride6?.port||a.port6||a.slot))];
   return {굳음:r2(T),누구:bad.map(([a,m])=>({...say(a),동안:r2(T-m.t)})),문:e.sim.frames?.[0]?0:0,자리:ps.map(q=>({문:q.id,rider:q.rider?.id,booked:q.booked?.id,owner:q.owner?.id,into:q.into,길:q.path,둘레:all().filter(a=>!a.ride6&&Math.hypot(a.x-(q.into||q.path[0])[0],a.y-(q.into||q.path[0])[1])<1.3).map(say)}))}}}
 window.TT=T;return {시각:r2(T),계단에:M.size}}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':780,'height':900});p.set_default_timeout(600000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+Q,wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav,button{display:none!important}')
  p.evaluate('async k=>{await enterFloor(k)}',F);p.wait_for_timeout(5000);p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.evaluate('()=>{Day33.seek(800)}');p.wait_for_timeout(3000)
  print(F,'셰이더',p.evaluate("""()=>{const W=new Map,S=scene;S.traverse(o=>{for(const m of [].concat(o.material||[])){const ps=R.properties?.get(m)?.programs;if(!ps)continue;for(const q of ps.values()){if(!W.has(q))W.set(q,new Set);W.get(q).add((m.name||m.type)+'/'+(o.name||'?'))}}});return JSON.stringify([R.info.programs.length,[...W].filter(([q,s])=>[...s].some(n=>/샘의 방|미디어|물길|천장|매립/.test(n))).map(([q,s])=>[q.id,[...s].slice(0,5)])])}"""),flush=True)
  for m in range(12):
    r=p.evaluate(RUN,1200);print(F,m+1,json.dumps(r,ensure_ascii=False),flush=True)
    if '굳음' in r:
      x,z=r['누구'][0]['그림'];p.evaluate("""async([x,z,f])=>{Life20.advance=()=>{};finishInertia();armed=false;view=-2;setPose([x,JYP_DATA.levels[f==='12F'?11:10]+1,z,.6,.8,7]);for(let i=0;i<4;i++){dirty=true;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,200)))}}""",[x,z,F]);p.wait_for_timeout(800);p.screenshot(path=f'{out}/굳음_{F}.jpg',type='jpeg',quality=88);break
  b.close()
print('화면 오류',err)
