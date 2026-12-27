"""진짜 게임 화면에서 문 뚫기 재기(깃허브 look 용): python3 tools/door_live.py <층…>   결과 out/문_<층>.json + 한 줄 요약
  층마다 ① 들어간 직후 저절로 도는 화면 그대로 NAT초(기본 12): 사람이 보인 때·문 부품이 그림에 이어진 때·그동안 겹친 장  ② 느린 폰처럼(한 장마다 BURN ms 태움, 기본 200) 저절로 도는 화면 NAT2초(기본 40)  ③ 멈추고 Life20.advance(dt) 를 직접 불러 dt 마다(MODES 기본 ".25,r") 잼
  문 = lab/people/doors/<층>.json 전부. 그림에 안 이어진 문(sim.ways.view.shows(q)<0)은 '화면에서 닫힌 문'으로 침. 재는 틀 = tools/door_meter.js. TRACE="1F:54" 면 그 문이 덜 열린 채 사람이 가까이 있는 장마다 문 상태를 적음. 환경: SECS(기본 90 게임초) WALL(기본 20 진짜초) Q(주소 뒤)"""
import sys,os,time,json
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));out='out';os.makedirs(out,exist_ok=True);err=[]
METER=open(H+'/door_meter.js').read().split("if(typeof module")[0]
TR=dict(v.split(':') for v in os.environ.get('TRACE','').split(',') if v);MODES=os.environ.get('MODES','.25,r').split(',');SECS=float(os.environ.get('SECS','90'));WALL=float(os.environ.get('WALL','20'));NAT=float(os.environ.get('NAT','12'));NAT2=float(os.environ.get('NAT2','40'));BURN=float(os.environ.get('BURN','200'))
JS=METER+'''
window.DL={key:null,
 sim(){return People6?.live?.on?People6.live.sim:null},
 ppl(){const s=this.sim(),f=s.frames[this.key];return s.active.filter(a=>a.f===f||a.ride6&&a.ride6.key===this.key)},
 way(q){const W=this.sim().ways;if(!W)return null;const w=(this.map??=new Map(W.all.filter(v=>v.f===this.sim().frames[this.key]).map(v=>[v.i,v]))).get(q.i);if(!w)return null;const V=W.view;return V&&V.shows(w)>=0?w:null},
 hooks(){const W=this.sim()?.ways;if(!W)return null;const V=W.view;return {view:!!V,ways:W.all.filter(v=>v.f===this.sim().frames[this.key]).map(q=>[q.i,q.kind,q.live||'',V?V.shows(q):-9])}},
 game(){const C=window.B5?.C;if(!C)return null;const d=q=>({id:q.id,x:+(+q.x).toFixed(2),y:+(+q.y).toFixed(2),h:q.h,w:q.w,kind:q.kind,role:q.role,open:q.open??q.value??null,portal:!!q.portal195,set:typeof q.setOpen});return {keys:Object.keys(C).filter(k=>/door|leaf|leave|gate|wc|unit|staff|vip|deck/i.test(k)),doors:(C.doors||[]).map(d),wc:(C.autoWC193||[]).map(d)}},
 nat(doors,key,sec){this.key=key;this.map=null;return new Promise(done=>{const t0=performance.now(),R={on:null,ways:null,view:null,frames:0,gap:[]};let M=null,last=t0
   const tick=()=>{const t=performance.now(),s=this.sim();R.gap.push(Math.round(t-last));last=t
    if(s&&People6.live.key!==key){} else if(s){R.on??=Math.round(t-t0);if(s.ways){R.ways??=Math.round(t-t0);if(s.ways.view)R.view??=Math.round(t-t0)}
     M??=doorMeter(doors,q=>this.way(q));M.frame(this.ppl(),s.clock);R.frames++}
    if(t-t0<sec*1000||(!R.on&&t-t0<90000))requestAnimationFrame(tick);else{R.gap.sort((a,b)=>a-b);R.gap=[R.gap[R.gap.length>>1],R.gap[R.gap.length-1]];done({...R,m:M?M.result():null})}};requestAnimationFrame(tick)})},
 slow(doors,key,sec,burn){this.key=key;this.map=null;paused=false;return new Promise(done=>{const s=this.sim();if(!s)return done(null);const M=doorMeter(doors,q=>this.way(q)),t0=performance.now(),c0=s.clock;let n=0
   const tick=()=>{const b=performance.now();while(performance.now()-b<burn);M.frame(this.ppl(),s.clock);n++;if(performance.now()-t0<sec*1000)requestAnimationFrame(tick);else done({sec:+((performance.now()-t0)/1000).toFixed(1),clock:+(s.clock-c0).toFixed(1),fps:+(n/((performance.now()-t0)/1000)).toFixed(1),n:this.ppl().length,...M.result()})};requestAnimationFrame(tick)})},
 run(doors,key,mode,secs,wall){this.key=key;const s=this.sim();if(!s)return null;paused=true;const M=doorMeter(doors,q=>this.way(q));let seed=121921,T=0,c0=s.clock;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,t0=performance.now()
   while(T<secs&&performance.now()-t0<wall*1000){const dt=mode==='r'?.04+rnd()*.56:mode==='30'?1/30:+mode;T+=dt;Life20.advance(dt);M.frame(this.ppl(),s.clock);if(this.trace!=null){const q=(this.map||new Map()).get(this.trace);if(q){const L=this.ppl().map(a=>[a.id,a.state,+((a.rx-q.x)*q.u[0]+(a.ry-q.z)*q.u[1]).toFixed(2),+((a.rx-q.x)*q.n[0]+(a.ry-q.z)*q.n[1]).toFixed(2),+((a.x-q.x)*q.n[0]+(a.y-q.z)*q.n[1]).toFixed(2),+(a.f===q.f),+!!a.goal,+!!a.ride6,a.role]).filter(v=>Math.abs(v[3])<.9&&Math.abs(v[2])<q.w/2+.2);if(L.length&&q.v<.8&&(this.rows??=[]).length<80)this.rows.push([+s.clock.toFixed(2),+q.v.toFixed(2),q.goal,+(s.clock-q.seen).toFixed(2),q.stuck,L.slice(0,4)])}}}
   return {mode,T:+T.toFixed(1),clock:+(s.clock-c0).toFixed(1),ms:Math.round(performance.now()-t0),n:this.ppl().length,...M.result()}}}
'''
P=lambda *a:print(*a,flush=True)
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':600});p.set_default_timeout(240000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append('C '+m.text[:300]) if m.type=='error' and 'GL' not in m.text else None)
  t=time.time();p.goto('http://127.0.0.1:'+os.environ.get('PT','8977')+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');P('바깥',round(time.time()-t,1));p.evaluate(JS)
  for f in sys.argv[1:]:
    R={'floor':f};t=time.time()
    try:
      doors=json.load(open(f'{H}/../lab/people/doors/{f}.json'))
      p.evaluate('()=>{paused=false}');nat=p.evaluate_handle('([d,k,s])=>{const r=DL.nat(d,k,s);enterFloor(k).catch(e=>console.error(String(e)));return r}',[doors,f,NAT]).json_value()
      R['nat']=nat;R['open']=round(time.time()-t,1);R['hooks']=p.evaluate('()=>DL.hooks()');R['game']=p.evaluate('()=>DL.game()')
      R['slow']=sl=p.evaluate_handle('([d,k,s,b])=>DL.slow(d,k,s,b)',[doors,f,NAT2,BURN]).json_value() if NAT2>0 else None;R['hooks2']=p.evaluate('()=>DL.hooks()')
      p.evaluate('t=>{DL.trace=t;DL.rows=[]}',int(TR[f]) if f in TR else None);R['runs']=[p.evaluate('([d,k,m,s,w])=>DL.run(d,k,m,s,w)',[doors,f,m,SECS,WALL]) for m in MODES]
      R['trace']=p.evaluate('()=>DL.rows');[P('    자국',json.dumps(r,ensure_ascii=False)) for r in (R['trace'] or [])[:60]]
      hk=R['hooks'] or {'view':None,'ways':[]};off=[q for q in hk['ways'] if q[3]<0 and q[1]!='held']
      P(f'[{f}] 열림 {R["open"]}초 · 사람 보임 {nat["on"]}ms 문부품 {nat["ways"]}ms 그림 이음 {nat["view"]}ms · 저절로 {nat["frames"]}장(한 장 가운데 {nat["gap"][0]}ms 가장 긴 {nat["gap"][1]}ms) 겹친 장 {nat["m"] and nat["m"]["tot"]} 통과 {nat["m"] and nat["m"]["pass"]} · 움직이는 문 {len(hk["ways"])}개 가운데 그림에 안 이어짐 {len(off)}')
      if sl:P(f'   느린 화면 그대로 {sl["sec"]}초(초당 {sl["fps"]}장, 게임 {sl["clock"]}초) {sl["frames"]}장 사람 {sl["n"]} · 문턱 {sl["all"]} · 겹친 장 {sl["tot"]} · 닫힌 문 통과 {sl["pass"]} · {json.dumps(sl["hits"],ensure_ascii=False)}');[P('      ',d['k'],'겹',d['n'],'통과',d['pass'],json.dumps(d['ex'],ensure_ascii=False)) for d in sl['doors'][:5]]
      hk=R['hooks2'] or hk;off=[q for q in hk['ways'] if q[3]<0 and q[1]!='held'];P('   그림에 안 이어진 문(끝에)',len(off),[str(q[0])+q[1][0] for q in off][:30])
      for r in R['runs']:
        if r:P(f'   dt={r["mode"]} {r["clock"]}게임초 {r["frames"]}장 사람 {r["n"]} · 문턱 {r["all"]} · 겹친 장 {r["tot"]} · 닫힌 문 통과 {r["pass"]} · {json.dumps(r["hits"],ensure_ascii=False)}');[P('      ',d['k'],'겹',d['n'],'통과',d['pass'],json.dumps(d['ex'],ensure_ascii=False)) for d in r['doors'][:5]]
    except Exception as e:R['err']=str(e)[:400];P(f,'오류',R['err'])
    R['errors']=list(dict.fromkeys(err))[:6];err.clear()
    if R['errors']:P('   콘솔',R['errors'][:3])
    json.dump(R,open(f'{out}/문_{f}.json','w'),ensure_ascii=False)
  b.close()
