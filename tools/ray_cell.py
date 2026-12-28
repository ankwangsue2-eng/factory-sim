#!/usr/bin/env python3
"""눈검사 사진 칸의 한 점을 무엇이 그리는지: cells_look.py 와 같은 자리로 카메라를 놓고 그 화면 점에서 레이를 쏨.
  python3 tools/ray_cell.py '{"9F":[[7,355,640],[7,565,650]],"8F":[[7,450,760]]}'     [칸, 사진 px x, y] (사진 780×1688 = 화면 390×844 의 두 배)
  나옴: 맞은 물건 이름(가까운 차례 6개)·높이·평면 자리·색, 그 둘레 4 m 안 걷는 사람(traffic.walkers)"""
import sys,os,json
from playwright.sync_api import sync_playwright
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
C=[(x,z) for z in (-40,-8,24) for x in (266,287,307,327,348)]
JS=r'''async([px,py])=>{const T=THREE,pairs=[],own=R.render;R.render=function(s,c){if(s?.isScene&&c?.isCamera)pairs.push([s,c]);return own.call(this,s,c)};for(let i=0;i<4&&(i<2||!pairs.length);i++){dirty=true;window.B5?.resize?.();await new Promise(r=>setTimeout(r,1000))}delete R.render;if(R.render!==own)R.render=own
 const ray=new T.Raycaster(),ndc=new T.Vector2(px/390*2-1,-(py/844*2-1)),hits=[],seen=new Set,vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 for(const [s,c] of pairs){if(seen.has(s))continue;seen.add(s);s.updateMatrixWorld(true);c.updateMatrixWorld(true);ray.setFromCamera(ndc,c);ray.far=1e5
  s.traverse(o=>{if(!o.isMesh||!vis(o)||o.isSkinnedMesh||o.geometry.isInstancedBufferGeometry)return;const m=[].concat(o.material)[0];if(!m||m.visible===false||m.colorWrite===false)return;const h=[];try{o.raycast(ray,h)}catch(e){};for(const q of h){let path='';for(let p=o.parent;p&&path.length<70;p=p.parent)path+='<'+(p.name||p.type);const g=o.geometry,col=g.attributes.color;hits.push([+q.distance.toFixed(2),(o.name||m.name||'?')+path,+(q.point.x-260).toFixed(2),+(18-q.point.z).toFixed(2),+q.point.y.toFixed(2),m.color?.getHexString?.()+(col&&q.face?' v'+[col.getX(q.face.a),col.getY(q.face.a),col.getZ(q.face.a)].map(v=>v.toFixed(2)).join(','):''),m.transparent?'투명':''])}})}
 hits.sort((a,b)=>a[0]-b[0]);const f=hits.find(h=>!h[6])||hits[0],near=[]
 if(f){for(const a of window.People6?.live?.sim?.roster||[]){const x=a.rx-260,y=18-a.ry;if(Math.hypot(x-f[2],y-f[3])<4)near.push(['층 사람',a.id,+x.toFixed(1),+y.toFixed(1),a.role||'',a.state||'',(a.carry6||[]).map(q=>q.kind).join('+')])}for(const w of (typeof traffic!=='undefined'?traffic.walkers:[])||[]){const x=w.x-260,y=18-w.z;if(Math.hypot(x-f[2],y-f[3])<6)near.push(['거리 사람',w.id??'',+x.toFixed(1),+y.toFixed(1),w.k??'',w.speed??''])}}
 return {hits:hits.slice(0,6),near:near.slice(0,8),scenes:seen.size}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f,pts in json.loads(sys.argv[1]).items():
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
    try:
      p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
      p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(2500);y=p.evaluate('()=>readPose()[1]')
      for n,x,yy in pts:
        p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[C[n-1][0],y,C[n-1][1],0,1.0,46]);p.wait_for_timeout(2500)
        r=p.evaluate(JS,[x/2,yy/2]);print(f,'칸',n,(x,yy),'장면',r['scenes'],flush=True)
        for h in r['hits']:print('   ',h,flush=True)
        if r['near']:print('    둘레 사람',r['near'],flush=True)
    except Exception as e:print(f,'실패',str(e)[:400],flush=True)
    p.close()
  b.close()
