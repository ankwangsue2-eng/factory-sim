"""의자 밖에서 앉은 자세 세기(게임 화면 그대로, 놀이 동작·직원 동작·가족까지 얹은 채): python3 tools/people_airsit.py [층…] [--sec 60] [--port 8986]
그 층에 있는 모든 사람의 몸 관절을 0.25초마다 풀어, 엉덩이가 선 키의 3/4 아래로 내려가고 두 허벅지가 앞으로 뻗었는데(쪼그림·숙임은 뺌)
그 밑에 자기 의자·휠체어·침대가 없으면 한 건. 그리기 직전에 선 자세로 고친 횟수(air9)도 같이 적음. 합격 = 둘 다 0. 크롬 하나만 띄우니 flock /tmp/chrome1227.lock 안에서 돌릴 것"""
import sys,json,time,os
from playwright.sync_api import sync_playwright
A=sys.argv[1:];opt=lambda k,d:A[A.index('--'+k)+1] if '--'+k in A else d
sec=float(opt('sec','60'));port=opt('port','8986');F=[a for a in A if a.endswith('F') and a[:-1].isdigit() or a in('B1','B2')] or ['B1']+[f'{i}F' for i in range(1,18)]
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
JS=r'''async ([sec])=>{const L=Life20,go=L.advance.bind(L);L.advance=()=>{};const e=People6.live,s=e.sim,f=s.frames[e.key],M=new Float32Array(400),G=PEOPLE_FLOOR[e.key].ground,bad=new Map;let n=0,sat=0
 const on=a=>{if(a.wheel36||a.stool||a.bed36||a.wc33)return true;const C=f.src.chairs,j=a.chair>=0?a.chair:a.exitChair;const S=s.seats9,gap=(c,p)=>{const k=Math.cos(c[2]),t=Math.sin(c[2]),w=c[2]+p[2],u=a.rx-c[0]-k*p[0]-t*p[1],v=a.ry-c[1]+t*p[0]-k*p[1];return Math.hypot(Math.max(0,Math.abs(Math.cos(w)*u-Math.sin(w)*v)-Math.max(c[4],c[8]||0)/2),Math.max(0,Math.abs(Math.sin(w)*u+Math.cos(w)*v)-c[5]/2))};if(!(j>=0))return false;if(gap(C[j],S?S.chair(f,j):[0,0,0])<=.35)return true;return !!C[j][8]&&!!a.slide9&&C.some(c=>c[8]&&gap(c,[0,0,0])<=.35)}
 for(let i=0;i<sec*20;i++){go(.05);if(i%5)continue;const t=s.clock;if(i%100===0){dirty=true;await new Promise(r=>requestAnimationFrame(r))}
  for(const a of s.active){if(a.f!==f||a.rx==null||a.ride6)continue;try{e.batch.solve(a,t,M,0,null)}catch(x){continue}n++;const H=a.stature||1,y=G+(a.lift6||0),hip=(M[7]-y)/H;let ahead=0;for(const k of [3,6]){const dx=M[(k+1)*12+3]-M[k*12+3],dz=M[(k+1)*12+11]-M[k*12+11],fx=M[(k+2)*12+3]-M[k*12+3],fz=M[(k+2)*12+11]-M[k*12+11];if(Math.hypot(dx,dz)>.26*H&&Math.hypot(fx,fz)>.22*H)ahead++}
   const low=(hip<.70&&ahead===2)||a.sit4>.12;if(!low)continue;sat++;if(on(a))continue;const k=a.id;const b=bad.get(k)||{id:k,role:a.role+(a.party29?' 일행':'')+(a.fam6||a.kid6?' 가족':''),state:a.state,play:a.play6?.name||a.cue29?.name||'',sit:+(a.sit4||0).toFixed(2),hip:+hip.toFixed(2),chair:a.chair,x:+(a.rx-260).toFixed(1),y:+(18-a.ry).toFixed(1),t:+t.toFixed(1),n:0};b.n++;bad.set(k,b)}}
 return {n,sat,air9:f.air9||0,bad:[...bad.values()]}}'''
fail=0
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
 for fl in F:
  t=time.time();p=b.new_page(viewport={'width':200,'height':300},user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000);err=[];p.on('pageerror',lambda e:err.append(str(e)[:200]))
  p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}') # 느린 컴퓨터에서 20초 멈춤 감시에 걸리지 않게
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}')
  r=p.evaluate(JS,[sec]);bad=len(r['bad']);fail|=bool(bad or r['air9'] or err);print(f"[{fl}] {'불합격' if bad or r['air9'] or err else '합격'} 잰 몸 {r['n']} · 앉은 몸 {r['sat']} · 의자 밖에서 앉은 사람 {bad} · 선 자세로 고친 횟수 {r['air9']} · {round(time.time()-t)}초 {err[:2] or ''}",flush=True)
  for q in r['bad'][:8]:print('   ',json.dumps(q,ensure_ascii=False),flush=True)
  p.close()
 b.close()
sys.exit(fail)
