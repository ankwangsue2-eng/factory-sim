"""층을 떠났다 돌아와도 같은 사람인지 화면으로: python3 tools/life_look.py <나올 폴더> <볼 층> <다녀올 층> [다녀오는 초=20]
볼 층을 25초 보다가 사람 여섯(먹는·앉은·고르는·걷는·일행·줄)을 가까이 찍고, 다른 층에 다녀와서 같은 번호의 사람을 다시 찾아 0·3·10초 뒤를 찍음 → <층>_사람들.jpg (한 줄 = 한 사람, 왼쪽부터 떠날 때 · 돌아온 때 · 3초 · 10초), <층>_전체.jpg
숫자(→ 이어지기.txt): 같은 번호 수, 얼굴·키·옷·봉투가 바뀐 사람, 겹침·벽·한 의자에 둘·의자 밖에 앉은 사람, 이어 60초 동안의 같은 것, 층 여는 시간·한 장 시간·기억.
CREW=1 이면 층을 옮기는 일행 한 무리를 같은 식으로 찍음 → <층>_<층>_일행.jpg
RIDE=1 이면 에스컬레이터를 타는 손님 하나를 찍고 바로 다녀올 층을 열어 그 문에서 같은 사람이 나오는지 찍음 → <층>_<층>_타고감.jpg
OFF=1 이면 끈 채(&life27=0)로 같은 것을 잼 → 켬/끔 견주기. 서버 PORT=8977 이 lab/gpt 를 띄우고 있어야 함. AT=780(시각) TIMES=1(사진 없이 시간만, 세 번 오감) STAY=300(그만큼 뒤에도 이 층에 있을 사람만 골라 찍음) IDS=번호,번호(찍을 사람을 정함) MANY=10(남을 사람 가운데 고루 열 명) PAINTS=8(한 장을 몇 번 그린 뒤 찍을지)"""
import sys,os,io,json,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
out,A,B=sys.argv[1:4];GAP=float(sys.argv[4]) if len(sys.argv)>4 else 20;os.makedirs(out,exist_ok=True);PORT=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE');OFF=os.environ.get('OFF')=='1';TIMES=os.environ.get('TIMES')=='1';tag='끔' if OFF else '켬'
try:font=ImageFont.truetype(next(p for p in [os.environ.get('LOOK_FONT',''),'/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/nanum/NanumGothic.ttf','/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc'] if os.path.exists(p)),12)
except StopIteration:font=ImageFont.load_default()
log=open(os.path.join(out,'이어지기.txt'),'a')
def say(*v):
  t=' '.join(str(x) for x in v);print(t,flush=True);log.write(t+'\n');log.flush()
SETUP='''()=>{const L=Life20,D=Day33,go=L.advance.bind(L),day=dt=>{D.hold9=0;D.advance(dt);D.hold9=1},real=D.advance;D.hold9=1;D.advance=function(dt){if(!D.hold9)return real.call(D,dt)};L.advance=()=>{};
 const E=()=>People6.live,F=()=>E().sim.frames[E().key],G=()=>[...E().sim.active].filter(a=>a.f===F()&&Number.isFinite(a.rx));
 const kind=a=>a.party29?'일행':/^(eat|menu|billWait)$/.test(a.state)?'먹기':/^(sit|consult)$/.test(a.state)?'앉음':/^(look|browse)$/.test(a.state)?'고름':/^(line|queue|pay|bag|order)$/.test(a.state)?'줄':a.goal?'걷기':'섬';
 const row=a=>({id:a.person34,k:kind(a),s:a.state,x:a.rx,z:a.ry,yaw:a.ra||0,face:a.face6,tall:a.body6?+a.stature.toFixed(4):null/* 아직 한 번도 안 그린 사람의 키는 그릴 때 정해짐 */,look:JSON.stringify(a.look34??null),bags:(a.carry6||[]).filter(q=>q.how==='hand').map(q=>q.kind+(q.tint||'')).join('|'),carry:(a.carry6||[]).map(q=>q.kind).join('|'),dish:a.meal6?.dish||a.food8?.dish||null,amt:a.meal6?.amt??a.food8?.amt??null});
 const bad=()=>{const f=F(),L=G(),o={겹침:0,벽:0,한의자둘:0,의자밖:0,공중앉음:0},used=new Map();for(const a of L){if(a.ride6||a.wc33||a.wheel36)continue;if(!a.seat9&&!a.slide7&&!a.door7&&!f.nav.free(a.x,a.y,a.chair>=0?.165:.24,a.chair)){o.벽++}if(a.chair>=0&&!a.goal&&!a.seat9){if(used.has(a.chair))o.한의자둘++;used.set(a.chair,1)}if(/^(sit|eat|menu|consult)$/.test(a.state)){const c=f.src.chairs[a.chair];if(!c||Math.hypot(c[0]-a.x,c[1]-a.y)>.75)o.의자밖++}for(const b of L)if(b.id>a.id&&!b.ride6&&!b.wc33&&!b.wheel36&&Math.hypot(a.rx-b.rx,a.ry-b.ry)<.42)o.겹침++}o.공중앉음=f.air9||0;return o};
 window.S9={h:()=>readPose()[1],go:d=>{day(d);go(d)},run(sec){for(let t=0;t<sec-1e-6;t+=.05)S9.go(.05)},rows:()=>G().filter(a=>a.role!=='patrol'&&(a.role==='guest'||a.role==='employee')).map(row),all:()=>E().sim.roster.filter(a=>a.role==='guest'||a.role==='employee').map(a=>a.person34),bad,
  stay(sec){const D=globalThis.Life27,K=globalThis.Daybook,on=D?.sheet&&D.tie?.size&&K?.SEC;return S9.rows().filter(r=>{const u=on&&D.tie.get(r.id);return !on||u&&D.sheet.where(u,D.minute+sec*K.SEC)===People6.live.key})}, // 일정표에 그때까지 이 층에 있기로 된 사람
  pick(sec,ids,many){const L=S9.stay(sec);if(many)return L.filter((r,i)=>i%Math.max(1,Math.floor(L.length/many))===0).slice(0,many);if(ids?.length)return ids.map(i=>S9.rows().find(r=>r.id===i)).filter(Boolean);const o=[],W=['먹기','앉음','고름','걷기','일행','줄'];for(const w of W){const m=L.filter(r=>r.k===w&&!o.some(q=>q.id===r.id)&&(r.x-300)**2+(r.z+14)**2<1600);if(m.length)o.push(m[Math.floor(m.length/2)])}return o},
  async watch(sec){const o={},max={};let still=new Map(),stuck=0;for(let t=0;t<sec;t+=.5){for(let i=0;i<10;i++)S9.go(.05);const b=bad();for(const k in b){if(k!=='공중앉음'){o[k]=(o[k]||0)+(b[k]>0);max[k]=Math.max(max[k]||0,b[k])}}if(t%5<.5)await new Promise(r=>setTimeout(r,0))}return {'그 일이 있던 순간(120 가운데)':o,'가장 많을 때':max,'공중 앉음 고친 수':F().air9||0}},
  paint:()=>new Promise(r=>{dirty=true;requestAnimationFrame(()=>requestAnimationFrame(r))}),look:(x,z,a,e,h)=>{finishInertia();armed=false;view=-2;setPose([x,(People6.live?.key?PEOPLE_FLOOR[People6.live.key].ground:0)+.8,z,a,e,h]);dirty=true},
  async frame(){const L=[];for(let i=0;i<24;i++){const t=performance.now();S9.go(1/30);const u=performance.now();dirty=true;await boot.frame?.();L.push([u-t,performance.now()-u])}const m=k=>+L.map(v=>v[k]).sort((a,b)=>a-b)[12].toFixed(1);return {셈:m(0),그림:m(1),기억:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)}}}}'''
def shot(p,x,z,y,e,h):
  p.evaluate('([x,z,a,e,h])=>S9.look(x,z,a,e,h)',[x,z,y,e,h])
  for _ in range(int(os.environ.get('PAINTS','4'))):p.evaluate('()=>S9.paint()');p.wait_for_timeout(120) # 카메라와 가려진 벽이 자리 잡을 때까지
  return Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB')
def enter(p,k):
  ms=p.evaluate('''async k=>{const t=performance.now();await enterFloor(k);const a=performance.now();for(let i=0;i<900&&!(People6.live?.on&&People6.live.key===k);i++)await new Promise(r=>setTimeout(r,20));return [Math.round(a-t),Math.round(performance.now()-t)]}''',k);p.wait_for_timeout(1700);return ms
def main(w):
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--mute-audio','--enable-precise-memory-info','--js-flags=--max-old-space-size=1800'])
  er=[]
  try:
    p=b.new_page(viewport={'width':330,'height':360},device_scale_factor=1.2);p.set_default_timeout(600000);p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:400]) if '[사람]' in m.text or '옷장' in m.text else None)
    os.environ.get('CREW')=='1' and p.add_init_script('globalThis.LIFE_GO=60');p.goto(f"http://127.0.0.1:{PORT}/a26/index.html?people=1&seed=7&at={os.environ.get('AT','780')}&life27={0 if OFF else 1}{os.environ.get('Q','')}",wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav,#clock38{display:none!important}')
    p.evaluate(SETUP);say(f'[{tag}] {A} 처음 여는 ms',enter(p,A))
    if TIMES:
      say(f'[{tag}] 새 번호 옷 만들기(빈 옷장에 3천 명)',p.evaluate('''async()=>{const W=ANS_WARDROBE,b=W.book();let n=0,slow=0,t=performance.now();try{for(;n<3000;n++){const q=performance.now(),i=n%20+1;b.person(1000000+n,{얼굴:'guest_'+String(i).padStart(2,'0'),누구:STAFF6_DATA.models['guest_'+String(i).padStart(2,'0')]?.sex==='M'?'남':'여'});slow=Math.max(slow,performance.now()-q);if(n%100===99)await new Promise(r=>setTimeout(r,0))}}catch(e){return {멈춘수:n,까닭:e.message.slice(0,60),가장오래ms:Math.round(slow)}}return {만든수:n,모두ms:Math.round(performance.now()-t),가장오래ms:Math.round(slow)}}'''))
      for i in range(3):
        p.evaluate('()=>S9.run(8)');f=p.evaluate('()=>S9.frame()');say(f'[{tag}] {A} 한 장 ms',f,'· 다녀올 층 여는 ms',enter(p,B));p.evaluate('s=>S9.run(s)',GAP);say(f'[{tag}] {A} 다시 여는 ms',enter(p,A),p.evaluate('()=>JSON.stringify(Life27.stats.last)'))
      say(f'[{tag}] 끝 한 장',p.evaluate('()=>S9.frame()'),'오류',er[:5]);return bool(er)
    if os.environ.get('CREW')=='1':
      # 일행: 갈 층 쪽 에스컬레이터를 타기 시작한 한 무리를 찍고, 그 층을 열어 같은 번호들이 다시 한 무리로 걷는지
      ids=p.evaluate('''async to=>{for(let i=0;i<9000;i++){S9.go(.05);if(i%60===59)await new Promise(r=>setTimeout(r,0));const e=People6.live,f=e.sim.frames[e.key];for(const C of f.crews27||[])if(C.phase==='out'&&Life27.whither(e.key,C.port,0)===to&&C.list.some(a=>a.ride6?.out))return C.list.map(a=>a.person34)}return null}''',B)
      if not ids:say(f'✗ {A}→{B} 타는 일행을 못 찾음');return True
      AT="ids=>{const L=People6.live.sim.roster.filter(a=>ids.includes(a.person34)&&(a.f||a.ride6)&&Number.isFinite(a.rx));if(!L.length)return null;const a=L[0];return {x:L.reduce((n,a)=>n+a.rx,0)/L.length,z:L.reduce((n,a)=>n+a.ry,0)/L.length,yaw:a.ra||0,s:L.map(a=>a.state).join('·'),n:L.length,g:new Set(L.map(a=>a.party29)).size,team:!!a.party29}}"
      S=[];cap=[]
      for k in range(3):
        if k:p.evaluate('()=>S9.run(2.5)')
        q=p.evaluate(AT,ids)
        if not q:break
        S.append(shot(p,q['x'],q['z'],q['yaw']+.5,.7,5));cap.append(f"{A} {q['n']}명 {q['s']}")
      say('여는 ms',enter(p,B),ids)
      ok=False
      for k in range(15):
        p.evaluate('()=>S9.run(3)');q=p.evaluate(AT,ids)
        if q:
          ok=ok or q['n']==len(ids) and q['g']==1 and q['team']
          if len(S)<9:S.append(shot(p,q['x'],q['z'],q['yaw']+.5,.7,5));cap.append(f"{B} {3*k+3}초 {q['n']}명 {q['s']}")
      say('○' if ok else '✗',f'{A}→{B} 일행 {len(ids)}명 같은 번호로 다시 한 무리',q,'흠',p.evaluate('()=>S9.bad()'),'오류',er[:5])
      W,H=S[0].size;M=Image.new('RGB',(W*3,(H+18)*3),'white');D=ImageDraw.Draw(M)
      for i,m in enumerate(S):M.paste(m,(W*(i%3),(H+18)*(i//3)));D.text((W*(i%3)+4,(H+18)*(i//3)+H+1),cap[i],fill='black',font=font)
      M.save(f'{out}/{A}_{B}_일행.jpg',quality=85);return bool(er) or not ok
    if os.environ.get('RIDE')=='1':
      # 타는 사람: 갈 층 쪽 에스컬레이터 앞에 다 온 혼자 손님
      r=p.evaluate('''async to=>{for(let i=0;i<4000;i++){S9.go(.05);if(i%60===59)await new Promise(r=>setTimeout(r,0));const e=People6.live;for(const a of e.sim.active){const q=a.ride6;if(!q?.out||q.port.type!=='escalator'||a.party29||a.wheel36||a.role!=='guest'||Life27.whither(e.key,q.port,a.person34)!==to)continue;return {id:a.person34,x:a.rx,z:a.ry,yaw:a.ra,port:q.port.id}}}return null}''',B)
      if not r:say(f'✗ {A}→{B} 타는 사람을 못 찾음');return True
      S=[shot(p,r['x'],r['z'],r['yaw']+.5,.7,3.4)];cap=[f"{A} {r['id']} {r['port']}"];p.evaluate('()=>S9.run(2.5)');q=p.evaluate('id=>{const a=People6.live.sim.active.find(a=>a.person34===id);return a&&{x:a.rx,z:a.ry,yaw:a.ra,s:a.state}}',r['id']);S.append(shot(p,q['x'],q['z'],q['yaw']+.5,.7,3.4));cap.append(f"{A} 타는 중 {q['s']}")
      say('여는 ms',enter(p,B),p.evaluate('()=>JSON.stringify([Life27.stats.last,Life27.rides.at(-1),Life27.pool.length])'))
      q=p.evaluate('''async id=>{for(let i=0;i<1200;i++){const a=People6.live.sim.roster.find(a=>a.person34===id);if(a&&(a.f||a.ride6&&a.ride6.q>.5))return {x:a.rx,z:a.ry,yaw:a.ra,s:a.state,port:a.ride6?.port.id||'이미 내림',t:i*.05};S9.go(.05);if(i%60===59)await new Promise(r=>setTimeout(r,0))}const a=People6.live.sim.roster.find(a=>a.person34===id);return {none:a?a.state:'명부에 없음'}}''',r['id'])
      ok='none' not in q;say('들어오는 문',p.evaluate('()=>{const e=People6.live,f=e.sim.frames[e.key];return [Audit36.orderEsc?.(e.key),f.moves.filter(q=>q.into&&q.type!=="elevator").map(q=>q.id+" "+(q.path?.[0]?.map(v=>v.toFixed(1)))+" "+!!q.reserve38+!!q.booked+!!q.rider+!!q.owner).join(" | ")]}'),r['port']);say('○' if ok else '✗',f"{A}→{B} 같은 번호 {r['id']}",q)
      if ok:
        for k in range(4):
          if k:p.evaluate('()=>S9.run(3.5)');q=p.evaluate('id=>{const a=People6.live.sim.active.find(a=>a.person34===id);return a&&{x:a.rx,z:a.ry,yaw:a.ra,s:a.state}}',r['id'])
          if not q or q['x'] is None:break
          S.append(shot(p,q['x'],q['z'],q['yaw']+.5,.7,3.4));cap.append(f"{B} {q['s']}")
      say('흠',p.evaluate('()=>S9.bad()'),'오류',er[:5]);W,H=S[0].size;M=Image.new('RGB',(W*3,(H+18)*2),'white');D=ImageDraw.Draw(M)
      for i,m in enumerate(S):M.paste(m,(W*(i%3),(H+18)*(i//3)));D.text((W*(i%3)+4,(H+18)*(i//3)+H+1),cap[i],fill='black',font=font)
      M.save(f'{out}/{A}_{B}_타고감.jpg',quality=85);return bool(er) or not ok
    p.evaluate('()=>S9.run(25)');ids=p.evaluate('()=>S9.all()');before={r['id']:r for r in p.evaluate('()=>S9.rows()')};P=p.evaluate('([t,ids,many])=>S9.pick(t,ids,many)',[float(os.environ.get('STAY',GAP))+10,[int(v) for v in os.environ.get('IDS','').split(',') if v],int(os.environ.get('MANY','0'))]);due=p.evaluate('t=>S9.stay(t).map(r=>r.id)',GAP+2);say(f'[{tag}] {A} 떠나기 전 흠',p.evaluate('()=>S9.bad()'))
    big=[shot(p,300,-14,.5,.95,34)];rowsimg=[[shot(p,r['x'],r['z'],r['yaw']+.5,.7,3.4)] for r in P]
    t=enter(p,B);p.evaluate('s=>S9.run(s)',GAP);say(f'[{tag}] {B} 여는 ms',t);t=enter(p,A);say(f'[{tag}] {A} 다시 여는 ms',t,p.evaluate('()=>JSON.stringify(Life27.stats.last)'))
    ids2=p.evaluate('()=>S9.all()');now={r['id']:r for r in p.evaluate('()=>S9.rows()')};same=set(ids)&set(ids2);both=[(before[i],now[i]) for i in before if i in now]
    ch=lambda k:sum(1 for a,b in both if a[k] is not None and b[k] is not None and a[k]!=b[k])
    say(f'[{tag}] 손님 {len(ids2)} · 번호 겹침 {len(ids2)-len(set(ids2))} · 같은 번호 {len(same)} · 층에 있는 같은 사람 {len(both)} · 얼굴 바뀜 {ch("face")} 키 {ch("tall")} 옷 {ch("look")} 봉투가 줄거나 바뀜 {sum(1 for a,b in both if a["bags"] and not b["bags"].startswith(a["bags"]))} · 하던 일 그대로 {sum(1 for a,b in both if a["k"]==b["k"])} · 먹던 음식 바뀜 {sum(1 for a,b in both if a["dish"] and b["dish"] and a["dish"]!=b["dish"] and a["k"]==b["k"]=="먹기")}')
    gone=[i for i in due if i not in set(ids2)];say(f'[{tag}] 일정표에 아직 이 층에 있을 사람 {len(due)} · 그 가운데 말없이 사라진 사람 {len(gone)}',gone[:12])
    for k,nm in (('tall','키'),('look','옷')):
      for a,b2 in [(a,b2) for a,b2 in both if a[k] is not None and b2[k] is not None and a[k]!=b2[k]][:3]:
        d=[a[k],b2[k]]
        if k=='look':
          try:u,v=json.loads(a[k]),json.loads(b2[k]);d=[(q,u.get(q),v.get(q)) for q in set(u)|set(v) if u.get(q)!=v.get(q)]
          except Exception:pass
        say(f'   {nm} 바뀜',a['id'],a['k'],a['s'],'→',b2['k'],b2['s'],str(d)[:300],p.evaluate('id=>{const a=People6.live.sim.roster.find(a=>a.person34===id);return [a.id,a.role,!!a.wheel36,!!a.party29,!!a.fam6,!!a.kid6,!!a.wc33,!!a.o35,!!a.v36].join()}',a['id']))
    say(f'[{tag}] 돌아온 순간 흠',p.evaluate('()=>S9.bad()'));big.append(shot(p,300,-14,.5,.95,34));cap=[[f"{r['id']} {r['k']}·{r['s']} ({r['x']:.1f}, {r['z']:.1f})"] for r in P]
    for d in (0,3,7):
      if d:p.evaluate('s=>S9.run(s)',d)
      cur={r['id']:r for r in p.evaluate('()=>S9.rows()')}
      for i,r in enumerate(P):
        q=cur.get(r['id'])
        if q:rowsimg[i].append(shot(p,q['x'],q['z'],q['yaw']+.5,.7,3.4));cap[i].append(f"+{ {0:0,3:3,7:10}[d]}초 {q['k']}·{q['s']} ({q['x']:.1f}, {q['z']:.1f})")
        else:rowsimg[i].append(None);cap[i].append('이 층에 없음'+('(나감)' if r['id'] not in ids2 else '(문밖)'))
    say(f'[{tag}] 이어 60초',p.evaluate('()=>S9.watch(60)'));big.append(shot(p,300,-14,.5,.95,34));say(f'[{tag}] 한 장 ms',p.evaluate('()=>S9.frame()'))
    W,H=big[0].size;S=Image.new('RGB',(W*4,(H+18)*len(P)),'white');D=ImageDraw.Draw(S)
    for i,L in enumerate(rowsimg):
      for j,m in enumerate(L):
        if m:S.paste(m,(W*j,(H+18)*i))
        D.text((W*j+4,(H+18)*i+H+1),cap[i][j],fill='black',font=font)
    S.save(f'{out}/{A}_사람들_{tag}.jpg',quality=84);S=Image.new('RGB',(W*3,H))
    for j,m in enumerate(big):S.paste(m,(W*j,0))
    S.save(f'{out}/{A}_전체_{tag}.jpg',quality=84);say('오류',er[:6]);return bool(er)
  finally:b.close()
with sync_playwright() as w:bad=main(w)
sys.exit(1 if bad else 0)
