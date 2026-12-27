"""느린 화면 걷기 보기(깃허브용): python3 tools/slow_walk_look.py <나올 폴더> <층> [한 장 초=.28] [번 수=9] [주소 뒤=]
한 장이 일정한 느린 화면을 그대로 흉내(그리는 순간의 명단·관절을 잡아 잼. 걸음마다 Day33·Life20 을 그만큼 보냄). 가장 붐비는 자리를 3초 간격 세 컷씩 찍고, 보이는 사람의 골반·발·손 짐을 잼"""
import sys,os,json
from playwright.sync_api import sync_playwright
out,fl=sys.argv[1:3];dt=float(sys.argv[3]) if len(sys.argv)>3 else .28;N=int(sys.argv[4]) if len(sys.argv)>4 else 9;q=sys.argv[5] if len(sys.argv)>5 else ''
os.makedirs(out,exist_ok=True);err=[];exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
SET=r'''dt=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};const e9=People6.live,u9=e9.batch.update;e9.batch.update=function(o,...r){const v=u9.call(this,o,...r);window.CAP9={list:o.slice(),m:e9.batch.matrices.slice(0,o.length*288)};return v};window.S9={dt,go:t=>{for(let u=0;u<t;u+=dt){day?.(dt);go(dt)}}}}'''
SPOT=r'''k=>{const e=People6.live,f=e.sim.frames[e.key],A=[...e.sim.active].filter(a=>a.f===f&&a.rx!=null&&!a.ride6&&a.goal);let L=A.map(a=>[A.filter(b=>Math.hypot(a.rx-b.rx,a.ry-b.ry)<2.5).length,a.rx,a.ry]).sort((a,b)=>b[0]-a[0]),o=[];for(const v of L)if(o.every(w=>Math.hypot(v[1]-w[1],v[2]-w[2])>7))o.push(v);return o[k%o.length]}'''
MEA=r'''()=>{const e=People6.live,s=e.sim,G=PEOPLE_FLOOR[e.key].ground,B=CAP9.m,O=CAP9.list,r=[],bag=[];let n=0;for(let i=0;i<O.length;i++){const a=O[i];for(const q of a.carry6||[]){const h=q.how==='hand'&&!q.off&&globalThis.Audit38B?.handles?.get(q.id37);if(!h||h.t!==s.clock||a.sit4>.05||a.seat9||a.target||q.f8||a.pose===14||a.draw?.prop===1||a.play6||q.rest38)continue;const o=i*288+(q.side>0?14:11)*12,L=Math.hypot(B[o+1],B[o+5],B[o+9])||1,z=.088*(a.stature||1)/L;bag.push([+Math.hypot(h.p[0]-B[o+3]-B[o+1]*z,h.p[1]-B[o+7]-B[o+5]*z,h.p[2]-B[o+11]-B[o+9]*z).toFixed(3),a.id,a.state])}if(a.wheel36||a.ride6||a.bed36||a.stool||a.sit4>.05||a.seat9||a.play6)continue;n++;const k=i*288,H=a.stature||1,at=(j,c)=>B[k+j*12+c*4+3],hip=(at(0,1)-G-(a.lift6||0))/H,F=[5,8].map(j=>[at(j,0)-at(0,0),at(j,2)-at(0,2)]),len=F.map(v=>+(Math.hypot(...v)/H).toFixed(2)),mid=Math.hypot(F[0][0]+F[1][0],F[0][1]+F[1][1])/2/H,wide=Math.hypot(F[0][0]-F[1][0],F[0][1]-F[1][1])/H;if(hip<.76&&!(a.reach6?.drop>.05)||len.some(v=>v>.68)||mid>.36||wide>1)r.push([a.id,a.state,'골반 '+hip.toFixed(2),'발 '+len,'두 발 가운데 '+mid.toFixed(2),'벌림 '+wide.toFixed(2),a.act7?'act7':''])}return {n,r,bag}}'''
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import same_page;same_page.check(port)
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':640},device_scale_factor=1.5);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}')
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1{q}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500)
  p.evaluate(SET,dt);p.evaluate('()=>S9.go(6)');y=p.evaluate('()=>readPose()[1]');tot=bad=0;bag=[]
  for k in range(N//3):
    c=p.evaluate(SPOT,k)
    for j in range(3):
      p.evaluate("([x,z,y])=>{finishInertia();armed=false;view=-2;setPose([x,y+.7,z,.35,.8,7]);dirty=true}",[c[1],c[2],y]);p.wait_for_timeout(700)
      p.evaluate('async()=>{for(let i=0;i<11;i++){S9.go(S9.dt*.99);dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}}');m=p.evaluate(MEA);tot+=m['n'];bad+=len(m['r']);bag+=m['bag']
      p.screenshot(path=f'{out}/{fl}_{k}_{j}.jpg',type='jpeg',quality=85);print(fl,k,j,'본 사람',m['n'],'나쁨',m['r'][:6],flush=True)
  print(f'[{fl}] 한 장 {dt}초 · 잰 사람 {tot} · 주저앉음·발 남음 {bad}');bag.sort(reverse=True);D=[v[0] for v in bag];print('  손과 짐 사이 m: 잰 것',len(D),'가운데',D[len(D)//2] if D else '-','가장 멂',bag[:6],'0.15 넘음',sum(v>.15 for v in D));b.close()
print('화면 오류',err[:3]);sys.exit(1 if err or bad else 0)
