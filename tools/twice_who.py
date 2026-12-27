"""1층 물건이 두 벌 그려지나(장부 21): python3 tools/twice_who.py <보기…: 밖 1F 2F 3F>
 실제로 그린 메시만 모아(renderBufferDirect) 물건 자리마다 위에서 곧장 쏴, 1층 바닥 위 5 cm~3 m 에 걸린 메시 이름을 셈. '실내 1F' 와 다른 묶음이 같은 자리·같은 높이(±25 cm)에 있으면 두 벌.
 덤: 중정 뚫린 곳 1 m 바둑판 전부에서 두 벌인 칸 수와 자리."""
import sys,os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');P={'변기1':(50.98,57.56),'변기2':(54.52,57.54),'변기3':(59.66,57.47),'안내대1':(39.21,2.8),'안내대2':(40.79,2.8),'칸막이':(59.09,12.82),'소화전함':(23.48,8.12),'전시대1':(37.42,58.2),'전시대2':(42.58,58.2),'전시대3':(40,58.2)}
JS=r'''([key,P])=>{const T=THREE,ms=new Set,own=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,r){if(o.isMesh&&m.colorWrite!==false&&(m.opacity??1)>.3&&g.attributes.position)ms.add(o);return own.call(this,c,s,g,m,o,r)};
 if(key==='밖'){for(let i=0;i<2;i++){dirty=true;draw(0)}}else{B5.pose(readPose());B5.resize();dirty=true;B5.render(b5Time)}R.renderBufferDirect=own;
 const L=[...ms].filter(o=>!o.isSkinnedMesh&&!o.geometry.isInstancedBufferGeometry&&o.geometry.attributes.position.count>8),ray=new T.Raycaster,nm=o=>{let n='',q=o;while(q&&n.length<60){if(q.name)n=q.name+(n?' < '+n:'');q=q.parent}return n};
 const hit=(x,y)=>{ray.set(new T.Vector3(260+x,3.2,18-y),new T.Vector3(0,-1,0));ray.far=3.15;const h=[];for(const o of L){const c=[],s=o.material;try{const M=Array.isArray(s)?s:[s],old=M.map(m=>m.side);M.forEach(m=>m.side=2);o.raycast(ray,c);M.forEach((m,i)=>m.side=old[i])}catch(e){}for(const q of c)h.push([+q.point.y.toFixed(2),o])}return h.sort((a,b)=>b[0]-a[0])};
 const twice=h=>h.some(([y,o])=>/^실내 1F/.test(o.name)&&h.some(([Y,O])=>!/^실내/.test(O.name)&&Math.abs(y-Y)<.25&&y>.35));
 const out={};for(const [k,[x,y]] of Object.entries(P)){const h=hit(x,y);out[k]=[twice(h),[...new Set(h.filter(q=>q[0]>.35).map(([y,o])=>y+' '+nm(o).slice(-46)))].slice(0,5)]}
 const bad=[],two=[];let n=0,m1=0;for(let x=5;x<76;x++)for(let y=-11;y<78;y++){const h=hit(x+.37,y+.41);n++;if(h.some(q=>/^실내 1F/.test(q[1].name)&&q[0]>.35))m1++;if(twice(h))bad.push([x,y])}
 return {그린메시:L.length,안모형그려짐:L.filter(o=>/^실내 1F/.test(o.name)).map(o=>o.name),물건:out,바둑판:n,안모형있는칸:m1,두벌칸:bad.length,두벌자리:bad.slice(0,60)}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True);p.set_default_timeout(900000)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    poses=[('정문앞',[300,1,39,.0,.4,40]),('위',[300,1,-8,0,1.2,150])] if f=='밖' else [('전체',None),('가까이',[300,None,0,0,1.0,46])]
    if f!='밖':p.evaluate('k=>enterFloor(k)',f)
    p.wait_for_timeout(9000);y=p.evaluate('()=>readPose()[1]')
    for n,q in poses:
      if q:q[1]=y if q[1] is None else q[1];p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',q);p.wait_for_timeout(9000)
      print(f,n,json.dumps(p.evaluate(JS,[f,P]),ensure_ascii=False),flush=True)
    p.close()
  b.close()
