"""앉은 사람 무릎이 앞 식탁 위로 솟는지(깃허브용): python3 tools/seat_leg_look.py <나올 폴더> <층> [초=90] [한 장 초=.2]
층의 앉은 사람이 많은 곳 셋을 차례로 크게 보며 시간을 보내고, 그린 관절로 무릎·발목 높이를 앞 식탁 윗면과 견줌. 솟은 때와 그 동작 이름을 적고 사진을 남김"""
import sys,os
from playwright.sync_api import sync_playwright
out,fl=sys.argv[1:3];sec=float(sys.argv[3]) if len(sys.argv)>3 else 90;dt=float(sys.argv[4]) if len(sys.argv)>4 else .2;os.makedirs(out,exist_ok=True);err=[];exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
JS=r'''async([sec,dt])=>{const e=People6.live,s=e.sim,f=s.frames[e.key],G=PEOPLE_FLOOR[e.key].ground,go=S9.go,{sin,cos,abs}=Math,seen=new Map(),plays={};let n=0
 const top=a=>{let h=0;for(const o of f.src.items){if(!(o[6]>.55&&o[6]<1.2)||abs(o[1]-a.rx)>3||abs(o[2]-a.ry)>3)continue;const k=cos(o[5]||0),t=sin(o[5]||0);for(const u of [.35,.5,.65]){const p=a.rx+sin(a.ra)*u-o[1],q=a.ry+cos(a.ra)*u-o[2];if(abs(k*p-t*q)<o[3]/2&&abs(t*p+k*q)<o[4]/2)h=Math.max(h,o[6])}}return h}
 for(let t=0;t<sec;t+=dt){go(dt);dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const O=CAP9.list,B=CAP9.m;for(let i=0;i<O.length;i++){const a=O[i];if(!(a.sit4>.9)||a.wheel36||a.f!==f)continue;n++;const k=i*288,mo=CAP9.now.get(a.id),name=a.play6?.name||(mo?mo.rank+':'+mo.style:'');if(name)plays[name]=(plays[name]||0)+1;const h=top(a);if(!h)continue;const y=[4,7,5,8].map(j=>B[k+j*12+7]-G-(a.lift6||0));if(Math.max(y[0],y[1])>h+.02||Math.max(y[2],y[3])>h-.12){const q=seen.get(a.id)||{id:a.id,state:a.state,name,h,state:a.state,role:a.role,sit:+a.sit4.toFixed(2),chair:a.chair,sat9:a.sat9,foot:(a.foot||[]).map(v=>+Math.hypot(v.x-a.rx,v.y-a.ry).toFixed(2)),y:y.map(v=>+v.toFixed(2)),n:0,x:a.rx,z:a.ry,t:+t.toFixed(1)};q.n++;seen.set(a.id,q);if(0)return {n,plays,bad:[...seen.values()],stop:1}}}}
 return {n,plays,bad:[...seen.values()]}}'''
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import same_page;same_page.check(port)
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':240,'height':360},device_scale_factor=1);p.set_default_timeout(900000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}')
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500)
  p.evaluate(r'''()=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};const e9=People6.live,u9=e9.batch.update;e9.batch.update=function(o,...r){const v=u9.call(this,o,...r);window.CAP9={now:new Map((window.Moments17?.current?.report?.().now||[]).map(v=>[v.actor,v])),list:o.slice(),m:e9.batch.matrices.slice(0,o.length*288)};return v};window.S9={go:d=>{day?.(d);go(d)}}}''');y=p.evaluate('()=>readPose()[1]')
  for _ in range(20):p.evaluate('()=>S9.go(.2)')
  C=p.evaluate(r'''()=>{const e=People6.live,f=e.sim.frames[e.key],A=[...e.sim.active].filter(a=>a.f===f&&a.sit4>.9),o=[];for(const v of A.map(a=>[A.filter(b=>Math.hypot(a.rx-b.rx,a.ry-b.ry)<4).length,a.rx,a.ry]).sort((a,b)=>b[0]-a[0]))if(o.every(w=>Math.hypot(v[1]-w[1],v[2]-w[2])>7)&&o.length<3)o.push(v);return o}''');tot=0
  for k,c in enumerate(C):
    p.evaluate("([x,z,y])=>{finishInertia();armed=false;view=-2;setPose([x,y+.7,z,.35,.9,11]);dirty=true}",[c[1],c[2],y]);p.wait_for_timeout(700);r=p.evaluate(JS,[sec/3,dt]);print(fl,k,'앉은 사람',c[0],'잰 수',r['n'],'동작',r['plays'],'솟음',r['bad'],flush=True);tot+=len(r['bad'])
    if r['bad']:q=r['bad'][0];p.evaluate("([x,z,y])=>{setPose([x,y+.7,z,.35,.8,4]);dirty=true}",[q['x'],q['z'],y]);p.wait_for_timeout(900)
    p.screenshot(path=f'{out}/{fl}_{k}.jpg',type='jpeg',quality=88)
  print(f'[{fl}] 무릎이 식탁 위 {tot}명');b.close()
print('화면 오류',err[:3]);sys.exit(1 if err or tot else 0)
