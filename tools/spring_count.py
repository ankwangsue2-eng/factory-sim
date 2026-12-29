"""샘의 방·미디어아트관에 사람이 드나드나(깃허브용): python3 tools/spring_count.py <폴더> <주소뒤> <층…> — 게임 그대로 사람 시간을 10분 돌리며 1분마다 방 안 사람·앉은 사람·계단 탄 사람(누계)·드나든 문을 적음. 셰이더 이름표도(여는 시간)"""
import sys,os,json
from playwright.sync_api import sync_playwright
out,Q=sys.argv[1:3];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[]
RUN="""n=>{const e=People6.live;window.LV??=e;if(LV!==e){console.log('엔진 바뀜');LV=e}const Z=window.SC||=({ride:{},seen:new Set});for(let i=0;i<n;i++){Life20.advance(1/20);for(const a of e.sim.roster||[]){const r=a.ride6;if(r&&!Z.seen.has(a.id+r.port.id+(r.out?'o':'i'))){Z.seen.add(a.id+r.port.id+(r.out?'o':'i'));const k=r.port.id+(r.out?' 나감':' 들어옴');Z.ride[k]=(Z.ride[k]||0)+1}else if(!r)for(const k of [...Z.seen])if(k.startsWith(a.id+'물')||k.startsWith(a.id+'E')||k.startsWith(a.id+'A')||k.startsWith(a.id+'W')||k.startsWith(a.id+'B'))Z.seen.delete(k)}}
 const L=e.sim.active.filter(a=>a.f&&a.rx>268&&a.rx<277&&a.ry>-42.5&&a.ry<-31);return {층손님:e.sim.active.filter(a=>a.f&&a.role==='guest').length,방안:L.length,앉음:L.filter(a=>a.sit4>.9).length,탄:Z.ride}}"""
# 이 층을 열며 새로 만든 셰이더: 재질 이름·종류·성질
PROG="""()=>{const old=window.OLDP||new Set,W=new Map;window.OLDP=new Set(R.info.programs.map(q=>q.id));S.traverse(o=>{for(const m of [].concat(o.material||[])){const ps=R.properties.get(m).programs;if(ps)for(const q of ps.values())if(!old.has(q.id)){if(!W.has(q.id))W.set(q.id,new Set);W.get(q.id).add((m.name||m.type)+'/'+(o.name||o.parent?.name||'?')+(m.side?' 면'+m.side:'')+(m.transparent?' 비침':'')+(m.map?' 그림':'')+(m.vertexColors?' 색':'')+(o.isInstancedMesh?' 묶음':'')+(m.alphaTest?' 뚫림':''))}}});const n=R.info.programs.filter(q=>!old.has(q.id));return JSON.stringify([n.length,n.map(q=>[...(W.get(q.id)||['(장면에 없음) '+q.name])].slice(0,3).join(' | '))])}"""
# 못 나가고 붙잡혀 있는 사람: 문마다 임자·예약 수와 그 사람들의 상태
SLOT="""()=>{const e=People6.live,L=[...new Set([...e.sim.active,...(e.sim.roster||[])])],f=e.sim.frames[e.key],D=Day33.state();return {하루:[D.minute??Day33.minute,Day33.speed],사람시간:+e.sim.time?.toFixed?.(0),문:f.moves.filter(q=>q.out).map(q=>[q.id,q.type,q.owner?.id??'-',q.load||0,L.filter(a=>a.slot===q).map(a=>[a.id,a.state,+a.x.toFixed(1),+a.y.toFixed(1),+(a.due-e.sim.time).toFixed(0),a.blocked|0,a.f?1:0])]),밖:L.filter(a=>!a.f&&a.role==='guest').map(a=>[a.id,a.state,a.transit?.port,+(a.due-e.sim.time).toFixed(0)]).slice(0,12),계단앞:f.moves.filter(q=>q.stair).map(q=>[q.id,'rider',q.rider?.id??null,'booked',q.booked?.id??null,L.filter(a=>Math.hypot(a.x-(q.out||q.into)[0],a.y-(q.out||q.into)[1])<2.4).map(a=>({id:a.id,s:a.state,r:a.role+(a.wheel36?'끌':'')+(a.fam6?'가족':'')+(a.party29?'일행':''),f:a.f?1:0,시:[+a.x.toFixed(2),+a.y.toFixed(2)],몸:a.tile38?[+a.tile38.x.toFixed(2),+a.tile38.z.toFixed(2)]:0,목표:a.goal?a.goal.slice(0,2).map(v=>+v.toFixed(2)):0,막:a.blocked,얼:a.frozen,양:a.yielding,q:a.ride6?[+a.ride6.q.toFixed(2),!!a.ride6.done,a.ride6.port.id]:0}))]),상태:L.reduce((m,a)=>(m[a.state]=(m[a.state]||0)+1,m),{})}}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':300,'height':400});p.set_default_timeout(600000);p.on('console',lambda m:print('  ',m.text) if '엔진' in m.text else None);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+Q,wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[3:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(5000);p.evaluate('async()=>{for(let i=0;i<1200&&!People6.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.evaluate('()=>{Day33.seek(800);window.SC=null}');p.wait_for_timeout(3000)
    print(f,Q,'셰이더',(lambda v:(open(f'{out}/셰이더_{f}{Q}_{len(os.listdir(out))}.json','w').write(v),v[:200])[1])(p.evaluate(PROG)),flush=True)
    for m in range(int(os.environ.get('MIN','10'))):
      print(f,Q,m+1,'분',json.dumps(p.evaluate(RUN,1200),ensure_ascii=False),flush=True)
      if m in(5,9):print('   붙잡힘',json.dumps(p.evaluate(SLOT),ensure_ascii=False)[:9000],flush=True)
  b.close()
print('화면 오류',err)
