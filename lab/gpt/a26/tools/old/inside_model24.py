# a24 I: 가까운 층용 가벼운 진짜 모형 — 층 보기의 진짜 층 메시를 뽑아(색 굽기·아래 보는 면 빼기·4 cm 격자 합치기)
# packs/inside-<층>.bin 으로 저장. 쓰는 법: 저장소 맨 위 python3 -m http.server 8765 → python3 lab/gpt/a24/tools/inside_model24.py 7F
import sys,json,base64,struct,os
from playwright.sync_api import sync_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','packs')
GRID=float(os.environ.get('GRID',{'7F':'0.12'}.get(sys.argv[1],'0.04')))  # 7F는 12 cm 격자(8.8만 △, 폰 무게 — 부장 12/19)
# 유리에서 DEPTH m보다 깊은 곳은 밖에서 안 보임(바깥 카메라는 최소 약 0.27 rad 내려다봄 → 4.2 m 층 띠 너머 약 15 m까지만 보임)
DEPTH=float(os.environ.get('DEPTH','16'))
_v=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','viewer.js'),encoding='utf-8').read()
_i=_v.index('const plans=')+len('const plans=');PLANS=json.loads(_v[_i:_v.index(',world=new T.Group()',_i)])
RINGS=[r for poly in PLANS[sys.argv[1]][2] for r in poly]
JS=r'''async ([k,GRID,RINGS,DEPTH])=>{
 const E=[];for(const r of RINGS)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];E.push([a[0],a[1],b[0],b[1]])}
 const dc=new Map();function far(x,y){const key=Math.round(x*2)+','+Math.round(y*2);let v=dc.get(key);if(v===undefined){v=1e9;for(const [x0,y0,x1,y1] of E){const dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1e-9;let t=((x-x0)*dx+(y-y0)*dy)/L;t=t<0?0:t>1?1:t;const ex=x0+t*dx-x,ey=y0+t*dy-y;v=Math.min(v,ex*ex+ey*ey)}v=Math.sqrt(v);dc.set(key,v)}return v>DEPTH}
 let deep=0;
 const q=await enterFloor(k);if(!q)throw Error('no floor');q.pose([300,40,-15,0,.9,140]);q.render(9.91,true);await boot.frame();
 const lv=window.JYP_DATA.levels[parseInt(k)-1],ox=260,oz=18;
 const SKIP=/노을 언덕|금속 글자|바깥벽 채움|S-OUT|손님|사람|actor|Lid/;
 const sun=new T.Vector3(.45,.8,.4).normalize(),c=new T.Color(),n=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),M=new T.Matrix4(),IM=new T.Matrix4(),N=new T.Matrix3();
 const cells=new Map(),P=[],C=[],I=[];let raw=0,down=0;
 function vid(x,y,z,r,g,bb){
  const key=Math.round(x/GRID)+','+Math.round(y/GRID)+','+Math.round(z/GRID)+','+(r>>3)+','+(g>>3)+','+(bb>>3);
  let i=cells.get(key);if(i===undefined){i=P.length/3;cells.set(key,i);P.push(Math.round(x/GRID)*GRID,Math.round(y/GRID)*GRID,Math.round(z/GRID)*GRID);C.push(r,g,bb)}return i}
 const meshes=[];q.C.scene.updateMatrixWorld(true);
 q.C.scene.traverse(o=>{if(!o.isMesh)return;for(let p=o;p;p=p.parent)if(!p.visible)return;if(SKIP.test(o.name||'')||SKIP.test(o.parent?.name||''))return;
  const m=[].concat(o.material)[0];if(!m||m.transparent&&m.opacity<.6)return;meshes.push(o)});
 for(const o of meshes){
  const g=o.geometry,pos=g.attributes.position,col=g.attributes.color,idx=g.index,m=[].concat(o.material)[0];
  const base=new T.Color(m.color||0xffffff);if(m.map&&m.map.image){/* 그림 면은 평균색 대신 밝은 바탕 */base.multiplyScalar(.95)}
  const count=o.isInstancedMesh?o.count:1;const tris=(idx?idx.count:pos.count)/3;
  for(let s=0;s<count;s++){
   M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(s,IM);M.multiply(IM)}
   for(let t=0;t<tris;t++){
    raw++;const ii=[0,1,2].map(j=>idx?idx.getX(t*3+j):t*3+j);
    a.fromBufferAttribute(pos,ii[0]).applyMatrix4(M);b.fromBufferAttribute(pos,ii[1]).applyMatrix4(M);d.fromBufferAttribute(pos,ii[2]).applyMatrix4(M);
    n.subVectors(b,a).cross(d.clone().sub(a));const area=n.length();if(area<1e-6)continue;n.divideScalar(area);
    if(n.y<-.35){down++;continue}
    if(far(a.x-ox,oz-a.z)&&far(b.x-ox,oz-b.z)&&far(d.x-ox,oz-d.z)){deep++;continue}
    const shade=.58+.42*Math.max(0,n.dot(sun))+.08*Math.max(0,n.y);
    const v=[a,b,d].map((p,j)=>{c.copy(base);if(col)c.setRGB(col.getX(ii[j])*base.r,col.getY(ii[j])*base.g,col.getZ(ii[j])*base.b);
     c.multiplyScalar(shade);const r=Math.min(255,c.r*255)|0,gg=Math.min(255,c.g*255)|0,bb=Math.min(255,c.b*255)|0;
     return vid(p.x-ox,p.y-lv,p.z-oz,r,gg,bb)});
    if(v[0]===v[1]||v[1]===v[2]||v[0]===v[2])continue;I.push(v[0],v[1],v[2])}
  }
 }
 const qp=new Int16Array(P.length);for(let i=0;i<P.length;i++)qp[i]=Math.round(P[i]*100);
 const iOff=(16+qp.byteLength+C.length+3)&~3,buf=new Uint8Array(iOff+I.length*4);
 const dv=new DataView(buf.buffer);dv.setUint32(0,0x32344931,true);dv.setUint32(4,P.length/3,true);dv.setUint32(8,I.length/3,true);dv.setFloat32(12,lv,true);
 let o=16;buf.set(new Uint8Array(qp.buffer),o);o+=qp.byteLength;buf.set(C,o);o+=C.length;o=(o+3)&~3;new Uint32Array(buf.buffer,o,I.length).set(I);
 let s='';for(let i=0;i<buf.length;i+=32768)s+=String.fromCharCode.apply(null,buf.subarray(i,i+32768));
 leaveB5();return {raw,down,deep,verts:P.length/3,tris:I.length/3,meshes:meshes.length,b64:btoa(s)}
}'''
k=sys.argv[1]
with sync_playwright() as w:
  b=w.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':800,'height':600})
  p.goto('http://127.0.0.1:8765/lab/gpt/a24/index.html?debug=1',wait_until='domcontentloaded',timeout=240000)
  p.evaluate('async()=>{await window.ready;paused=true;armed=false;view=-2;follow=null}')
  r=p.evaluate(JS,[k,GRID,RINGS,DEPTH])
  data=base64.b64decode(r.pop('b64'))
  open(os.path.join(OUT,'inside-'+k+'.bin'),'wb').write(data)
  print(k,r,len(data))
  b.close()
