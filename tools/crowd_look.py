"""사람 뭉침을 진짜 화면에서: python3 tools/crowd_look.py <층,…> [돌릴 초=90] [한 장 초=.31]
모르는 사람 사이(일행·가족·계산대·승강기·에스컬·앉은 사람 빼고) 0.6 m(줄 0.5 m) 아래 짝과 0.75 m 로 이어진 5명 넘는 덩어리를 3초마다 세고, 가장 붐비는 자리 셋을 찍음(out/뭉침_층_n.jpg)"""
import sys,os,json
from playwright.sync_api import sync_playwright
fl=sys.argv[1].split(',');sec=float(sys.argv[2]) if len(sys.argv)>2 else 90;dt=float(sys.argv[3]) if len(sys.argv)>3 else .31;os.makedirs('out',exist_ok=True)
SET=r'''dt=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};window.S9={dt,go:t=>{for(let u=0;u<t;u+=dt){day?.(dt);go(dt)}}}}'''
MEA=r'''()=>{const e=People6.live,f=e.sim.frames[e.key],LN=/^(line|queue|returnWait|passWait|rackWait|pay|menu)$/,A=[...e.sim.active].filter(a=>a.f===f&&Number.isFinite(a.rx)&&!a.ride6&&!a.wc33&&!(a.sit4>.3)&&!/^(liftWait|liftIn|rideIn|rideOut)$/.test(a.state)),U=A.map((_,i)=>i),root=i=>{while(U[i]!==i)i=U[i];return i};let p=0,w=[];
 for(let i=0;i<A.length;i++)for(let j=0;j<i;j++){const a=A[i],b=A[j],d=Math.hypot(a.rx-b.rx,a.ry-b.ry);if(d>=.75)continue;const kin=a.fam6&&a.fam6===b.fam6||a.party29&&a.party29===b.party29||a.pair&&a.pair===b.pair||a.s&&(a.s===b.s||a.s.cash===b||b.s?.cash===a),line=LN.test(a.state)&&LN.test(b.state);if(!kin&&d<(line?.5:.6)){p++;w.push([+d.toFixed(2),a.state,b.state,+a.rx.toFixed(1),+a.ry.toFixed(1)])}if(!line)U[root(i)]=root(j)}
 const c={};A.forEach((a,i)=>{const r=root(i);(c[r]??=[]).push(a)});const g=Object.values(c).map(q=>q.length);let hc=0;for(const c of A)if(c.role==='patrol'&&(c.kind6==='시설'||c.kind6==='배송')){const w=c.armr7??c.ra,x=c.rx+.44*Math.cos(w),y=c.ry-.44*Math.sin(w);for(const b of A)if(b!==c&&Math.hypot(b.rx-x,b.ry-y)<.4)hc++}
 return {n:A.length,p,hc,sit:[...e.sim.active].filter(a=>a.f===f&&a.sit4>.5).length,big:g.filter(q=>q>4).length,max:Math.max(...g),w:w.slice(0,5)}}'''
SPOT=r'''k=>{const e=People6.live,f=e.sim.frames[e.key],A=[...e.sim.active].filter(a=>a.f===f&&Number.isFinite(a.rx)&&!a.ride6&&!(a.sit4>.3));let L=A.map(a=>[A.filter(b=>Math.hypot(a.rx-b.rx,a.ry-b.ry)<1.6).length,a.rx,a.ry]).sort((a,b)=>b[0]-a[0]),o=[];for(const v of L)if(o.every(w=>Math.hypot(v[1]-w[1],v[2]-w[2])>7))o.push(v);return o[k%o.length]}'''
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
bad=0
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in fl:
    er=[];p=b.new_page(viewport={'width':390,'height':640},device_scale_factor=1.5,user_agent=UA);p.set_default_timeout(600000);p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:500]) if '껐습니다' in m.text else None)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.evaluate('async()=>{for(let i=0;i<900&&!window.People6?.live?.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500);p.evaluate(SET,dt);y=p.evaluate('()=>readPose()[1]')
    T=[];g=int(sec/3)
    for i in range(g):
      p.evaluate('()=>S9.go(3)')
      if not p.evaluate('()=>!!People6.live'):break
      T.append(p.evaluate(MEA))
      if i in (g//3,2*g//3,g-1):
        c=p.evaluate(SPOT,0);p.evaluate("([x,z,y])=>{finishInertia();armed=false;view=-2;setPose([x,y+.7,z,.35,.8,7]);dirty=true}",[c[1],c[2],y]);p.wait_for_timeout(900);p.evaluate("()=>{S9.go(S9.dt*.99);dirty=true}");p.wait_for_timeout(700);p.screenshot(path=f'out/뭉침_{f}_{[g//3,2*g//3,g-1].index(i)}.jpg',type='jpeg',quality=85)
    if len(T)<g:print('불합격',f,'사람이 꺼짐',er[:3],flush=True);bad+=1;p.close();continue
    m=lambda k:sum(t[k] for t in T)/len(T);r=100*m('p')/max(1,m('n'));ok=r<=2 and m('big')<=.5;bad+=not ok
    print('합격' if ok else '불합격',f,'서있는 사람',round(m('n')),'0.6 아래 짝/순간',round(m('p'),2),'100명당',round(r,2),'덩어리/순간',round(m('big'),2),'가장 큰',max(t['max'] for t in T),'손수레 뚫음',sum(t['hc'] for t in T),'앉은 사람',T[-1]['sit'],'보기',json.dumps(T[-1]['w'],ensure_ascii=False),'막힌 물건',p.evaluate('()=>[window.Big6?.n??-1,JSON.stringify(window.Big6?.list||[])]'),'오류',er[:2],flush=True);p.close()
  b.close()
sys.exit(1 if bad else 0)
