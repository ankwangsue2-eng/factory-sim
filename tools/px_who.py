"""칸 사진(cells_look, 780×1688)의 그 점을 그리는 물건 찾기 — 사진과 같은 자리·눈길로 쏨:
 python3 tools/px_who.py '{"1F":[[2,300,400],[13,600,1150]]}' ['()=>더 볼 값']      [칸, 사진 x, 사진 y]
 앞에서부터 6개: 높이 | 이름 | 재질 | 재질색 | 꼭짓점색 | 그림 크기·그 점 색 | 불투명"""
import sys,os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');C=[(x,z) for z in (-40,-8,24) for x in (266,287,307,327,348)]
JS='''(P)=>{const T=THREE,out=[],ray=new T.Raycaster,own=R.renderBufferDirect,ms=new Map;R.renderBufferDirect=function(c,s,g,m,o,r){if(o.isMesh&&!ms.has(o)&&m.colorWrite!==false&&!(m.isShaderMaterial&&(o.geometry.attributes.position?.count||0)<5&&c.isOrthographicCamera&&c.right===1))ms.set(o,c);return own.call(this,c,s,g,m,o,r)};
 B5.pose(readPose());B5.resize();dirty=true;B5.render(b5Time);R.renderBufferDirect=own;
 const px=(m,uv)=>{try{const i=m.map.image,c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');const f=v=>v-Math.floor(v);let y=f(uv.y);if(m.map.flipY)y=1-y;g.drawImage(i,Math.floor(f(uv.x)*i.width),Math.floor(y*i.height),1,1,0,0,1,1);return [...g.getImageData(0,0,1,1).data].join()}catch(e){return '?'}};
 for(const [X,Y] of P){ray.setFromCamera({x:X/390-1,y:1-Y/844},B5.camera||cam);const h=[];for(const [o] of ms){if(o.isSkinnedMesh||o.geometry.isInstancedBufferGeometry)continue;try{const c=[];o.raycast(ray,c);h.push(...c)}catch(e){}}h.sort((a,b)=>a.distance-b.distance);
  out.push([X,Y,...h.slice(0,6).map(q=>{const o=q.object,M=Array.isArray(o.material)?o.material:[o.material],m=M[q.face?.materialIndex||0]||M[0],g=o.geometry,col=g.attributes.color,k=q.face?.a;let c=col?[col.getX(k),col.getY(k),col.getZ(k)].map(v=>+v.toFixed(3)).join():'';if(o.instanceColor&&q.instanceId!=null){const e=new T.Color;o.getColorAt(q.instanceId,e);c+=' i#'+e.getHexString()}
   return [q.point.toArray().map(v=>+v.toFixed(2)).join(),(o.parent?.name||'')+'>'+o.name,m.type+(m.onBeforeCompile?.toString().length>30?'*':''),'#'+m.color?.getHexString?.(),c,m.map?m.map.image?.width+'x'+m.map.image?.height+' '+(q.uv?px(m,q.uv):''):'',(m.transparent?'투명 ':'')+m.opacity,(q.face?.normal.toArray().map(v=>+v.toFixed(1)).join())].join(' | ')})])}return out}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f,P in json.loads(sys.argv[1]).items():
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people='+os.environ.get('PPL','1')+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(2500);y=p.evaluate('()=>readPose()[1]')
    for n in dict.fromkeys(q[0] for q in P):
      p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[C[n-1][0],y,C[n-1][1],0,1.0,46]);p.wait_for_timeout(2500)
      for r in p.evaluate(JS,[q[1:] for q in P if q[0]==n]):print(f,'칸',n,r[0],r[1],'층높이',round(y,2));[print('    ',x) for x in r[2:]]
    if len(sys.argv)>2:print(json.dumps(p.evaluate(sys.argv[2]),ensure_ascii=False)[:6000])
    sys.stdout.flush();p.close()
  b.close()
