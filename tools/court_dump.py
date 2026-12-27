#!/usr/bin/env python3
"""중정 둘레 가구 검사 ①: 층을 진짜로 열어 중정 선(유리·난간·벽) 둘레 1.6 m 안에 그려지는 것을 덩어리(이어진 세모)마다 바닥 모양으로 뽑고,
12시(북쪽) 두 모서리를 가까이 찍음. 판정은 node tools/court_furn_check.js <폴더>.  직원용 컴퓨터(tools/look.sh)에서 돌림.
  python3 tools/court_dump.py <나올 폴더> <층…>        SHOT=0 이면 사진 안 찍음, DUMP=0 이면 사진만, BOX=x0,y0,x1,y1 LOW=5 이면 그 네모 안(바닥 아래 5 m 까지)을 뽑음
  결과 <층>.json = {lv, line:[[x,y]…](그 층 중정 선), mesh:[이름…], seat:[[x,y,방향,종류,바깥]…](카페 의자 자리표), part:[[물건, 벌, 세모 수, 아래, 위, 선에서 가장 안(-)·밖(+), 1.2 m 아래만 본 안·밖, 바닥 모양 x,y…]…]}
  <층>_모서리.jpg = 왼쪽(서) 위에서·비스듬히 | 오른쪽(동) 위에서·비스듬히"""
import sys,json,os,io,time
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);port=os.environ.get('PORT','8977');SHOT=os.environ.get('SHOT')!='0';DUMP=os.environ.get('DUMP')!='0'
BOX=[float(v) for v in os.environ['BOX'].split(',')] if os.environ.get('BOX') else None;LOW=float(os.environ.get('LOW','0')) # BOX=x0,y0,x1,y1 이면 중정 선 둘레 대신 그 네모 안을 뽑음, LOW = 층 바닥 아래로 몇 m 까지
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
JS=r'''async ([key,BOX,LOW])=>{const T=THREE,q=window.B5,f=parseInt(key),lv=JYP_DATA.levels[f-1],D=1.6
 for(const n of ['intersectsSphere','intersectsBox','intersectsObject','intersectsSprite','containsPoint'])T.Frustum.prototype[n]=()=>true
 const wait=t=>new Promise(r=>setTimeout(r,t)),vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 const ring=JYP_DATA.inner.map(p=>[p[0],p[1]]),line=f>=2&&f<=7?COURT26.line(f).map(p=>[p[0],p[1]]):f===1&&window.CINEMA_PLAN?.boundary?[...CINEMA_PLAN.boundary.slice(0,81).map(p=>[p[0],p[1]]),[60,58],[22.5,58],[22.5,62],[20,62]]:ring /* 1층 = 로비 벽선(commons.js 층 바닥과 같은 식) */
 const inside=(x,y)=>{let c=false;for(let i=0,j=line.length-1;i<line.length;j=i++){const a=line[i],b=line[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
 const dist=(x,y)=>{let e=1e9;for(let i=0;i<line.length;i++){const a=line[i],b=line[(i+1)%line.length],u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v;if(l<1e-12)continue;const t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/l)),d=Math.hypot(x-a[0]-t*u,y-a[1]-t*v);if(d<e)e=d}return inside(x,y)?-e:e}
 // 빨리 거르는 눈금(0.25 m)
 const G=.25,X0=14,Y0=0,NX=Math.ceil(52/G),NY=Math.ceil(68/G),grid=new Float32Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)grid[j*NX+i]=Math.abs(dist(X0+(i+.5)*G,Y0+(j+.5)*G))
 const near=BOX?(x,y)=>x>BOX[0]&&x<BOX[2]&&y>BOX[1]&&y<BOX[3]:(x,y)=>{const i=Math.floor((x-X0)/G),j=Math.floor((y-Y0)/G);return i>=0&&j>=0&&i<NX&&j<NY&&grid[j*NX+i]<D+.2}
 const mesh=[],id=new Map(),have=new Set(),A=new T.Matrix4(),B=new T.Matrix4(),v=new T.Vector3(),w=new Float32Array(9),bb=new T.Box3(),tris=new Map()
 const Yl=lv-(LOW||.03),Yh=lv+4.3,scenes=[]
 let SI=0
 const take=R0=>R0.traverse(o=>{if(!o.isMesh||!vis(o))return;const g=o.geometry,a=g.attributes.position;if(!a||g.isInstancedBufferGeometry)return
  const mats=[].concat(o.material);if(mats.every(m=>!m||m.visible===false||m.colorWrite===false||m.blending===T.AdditiveBlending))return
  const nm=o.name||mats[0]?.name||'';if(/하늘|sky|rain|snow|비 |눈 /i.test(nm)||o.isSkinnedMesh)return
  let path='';for(let p=o;p;p=p.parent)path+=(p.name||p.type)+'<';path='s'+SI+' '+path
  o.updateMatrixWorld();const ix=g.index,L=ix?ix.count:a.count,s=Math.max(0,g.drawRange.start),e=Math.min(L,s+g.drawRange.count),K=o.isInstancedMesh?o.count:1
  if(!id.has(o)){id.set(o,mesh.length);mesh.push([nm.slice(0,70),path.slice(0,120),mats.map(m=>(m?.name||'')+(m?.transparent?'~':'')).join('|').slice(0,60)])}
  const m=id.get(o);if(!g.boundingBox)g.computeBoundingBox()
  for(let k=0;k<K;k++){A.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,B);A.multiply(B)}
   bb.copy(g.boundingBox).applyMatrix4(A);if(bb.max.y<Yl||bb.min.y>Yh||bb.max.x<274||bb.min.x>326||-bb.min.z+18<-2||-bb.max.z+18>68)continue
   let list=null
   for(let t=s;t+2<e;t+=3){let lo=1e9,hi=-1e9,ok=false
    for(let d=0;d<3;d++){v.fromBufferAttribute(a,ix?ix.getX(t+d):t+d).applyMatrix4(A);w[d*3]=v.x-260;w[d*3+1]=v.y;w[d*3+2]=18-v.z;lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);if(near(w[d*3],w[d*3+2]))ok=true}
    if(!ok||hi<Yl||lo>Yh)continue
    let h1=m*7+k*31|0,h2=17;for(let d=0;d<9;d++){const c=Math.round(w[d]*2000);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2+c,2654435761)^h2>>>13}const hh=(h1>>>0)*2097152+((h2>>>0)&2097151);if(have.has(hh))continue;have.add(hh)
    if(!list){const kk=m+':'+k;list=tris.get(kk);if(!list)tris.set(kk,list=[])}
    for(let d=0;d<9;d++)list.push(w[d])}}})
 for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2])for(const y of [2,33,64]){q.pose([300,lv+1,18-y,a,1.2,33]);const got=new Set([q.C.scene]),own=R.render;R.render=function(s,c){if(s?.isScene)got.add(s);return own.call(this,s,c)};for(let i=0;i<2;i++){q.render(9.91,true);await wait(250)}delete R.render;if(R.render!==own)R.render=own
  for(const s of got){if(!scenes.includes(s))scenes.push(s);SI=scenes.indexOf(s);s.updateMatrixWorld(true);take(s)}}
 // 덩어리: 같은 물건·같은 벌 안에서 꼭짓점이 맞닿은 세모끼리
 const part=[],r3=v=>Math.round(v*1000)/1000
 const hull=P=>{P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),H=[];for(const p of P){while(H.length>1&&c(H.at(-2),H.at(-1),p)<=1e-9)H.pop();H.push(p)}const n=H.length+1;for(let i=P.length-2;i>=0;i--){const p=P[i];while(H.length>=n&&c(H.at(-2),H.at(-1),p)<=1e-9)H.pop();H.push(p)}H.pop();return H}
 for(const [kk,L] of tris){const [m,k]=kk.split(':').map(Number),n=L.length/9,par=new Int32Array(n*3),key=new Map()
  const find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i}
  for(let i=0;i<n*3;i++){const s=Math.round(L[i*3]*500)+','+Math.round(L[i*3+1]*500)+','+Math.round(L[i*3+2]*500);const o=key.get(s);if(o==null){key.set(s,i);par[i]=i}else par[i]=o}
  for(let t=0;t<n;t++){const a=find(t*3),b=find(t*3+1),c=find(t*3+2);par[b]=a;par[find(c)]=a}
  const G=new Map();for(let t=0;t<n;t++){const r=find(t*3);let g=G.get(r);if(!g)G.set(r,g=[]);g.push(t)}
  for(const g of G.values()){let lo=1e9,hi=-1e9,d0=1e9,d1=-1e9,e0=1e9,e1=-1e9;const P=[],seen=new Set()
   for(const t of g)for(let d=0;d<3;d++){const x=L[t*9+d*3],y=L[t*9+d*3+2],z=L[t*9+d*3+1]-lv;lo=Math.min(lo,z);hi=Math.max(hi,z);const s=Math.round(x*200)+','+Math.round(y*200)+(z<1.2?'a':'b');if(seen.has(s))continue;seen.add(s);const dd=dist(x,y);d0=Math.min(d0,dd);d1=Math.max(d1,dd);if(z<1.2){e0=Math.min(e0,dd);e1=Math.max(e1,dd)}P.push([x,y])}
   const H=P.length>2?hull(P):P
   part.push([m,k,g.length,r3(lo),r3(hi),r3(d0),r3(d1),e0>1e8?null:r3(e0),e1<-1e8?null:r3(e1),...H.flatMap(p=>[r3(p[0]),r3(p[1])])])}}
 // seat = 게임이 카페 의자를 놓을 때 적어 둔 자리표(commons.js addSeat): [x, y, 앉은 사람이 보는 쪽(라디안), 종류, 바깥인가] — tools/court_chair_gap.js 가 씀
 const seat=(q.C?.cafeSeats||[]).filter(v=>v.floor===f).map(v=>[r3(v.x),r3(v.y),r3(v.heading),v.type,v.outdoor?1:0])
 return {key,lv,line:line.map(p=>[r3(p[0]),r3(p[1])]),mesh,part,seat,tri:have.size,scenes:scenes.map(s=>s.name||s.uuid.slice(0,6))}}'''
SET="a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}"
# 모서리 사진 자리 [x(평면), y(평면), 방향, 내려보는 각, 넓이]
CORNER=[[22.2,58.6,0,1.45,9],[22.6,58.2,.7,.75,8],[57.8,58.6,0,1.45,9],[57.4,58.2,-.7,.75,8]]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for fl in sys.argv[2:]:
    f,*own=fl.split('@');t=time.time();err=[];p=b.new_page(viewport={'width':640,'height':640},user_agent=UA);p.set_default_timeout(500000);p.on('pageerror',lambda e:err.append(str(e)[:200]))
    try:
      p.goto(f'http://127.0.0.1:{port}/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
      p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(2500);y=p.evaluate('()=>readPose()[1]')
      if SHOT:
        p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');I=[]
        for q in [list(map(float,s.split(','))) for s in own] or CORNER:
          p.evaluate(SET,[260+q[0],y,18-q[1],*q[2:]]);p.wait_for_timeout(2200);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);I.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB'))
        W=Image.new('RGB',(640*len(I),640))
        for i,m in enumerate(I):W.paste(m,(640*i,0))
        W.save(f'{out}/{f}_모서리.jpg',quality=88)
      if DUMP:
        r=p.evaluate(JS,[f,BOX,LOW]);json.dump(r,open(f'{out}/{f}.json','w'),ensure_ascii=False,separators=(',',':'));print(f,'장면',r['scenes'],'세모',r['tri'],'물건',len(r['mesh']),'덩어리',len(r['part']),end=' ')
      print(f,'오류',err[:3],round(time.time()-t),'초',flush=True)
    except Exception as e:print(f,'실패',str(e)[:500],err[:3],flush=True)
    p.close()
  b.close()
