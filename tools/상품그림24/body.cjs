// D20: 매장 상품을 브라우저 없이 그림(소프트웨어 래스터) — 같은 시점 고정
async function check(make,prep,T){
global.sectionFloors12=global.floors18
if(fs.existsSync(path.join(root,'retail/catalogue.json'))){
 const retail=JSON.parse(read('retail/catalogue.json'))
 Function(read('retail/art19.js').replace('__PLATES19__',JSON.stringify({...retail.groups,audit:Object.keys(retail.index)})))()
 const previous=global.Image
 global.Image=class{decode(){return Promise.resolve()}set src(name){Object.assign(this,{width:retail.index[name].width,height:retail.index[name].height})}}
 for(const [name,manifest] of Object.entries(retail.index))R19Art.receive(name,manifest,name)
 await R19Art.open('audit')
 global.Image=previous
 for(const file of ['prodkit','tables','vending19','cafe19','case19','fashion19','upper']){
  if(fs.existsSync(path.join(root,'retail',file+'.js')))Function(read('retail/'+file+'.js'))()
 }
}
const job=JSON.parse(fs.readFileSync(process.env.D20_JOB,'utf8')),OUT=process.env.D20_OUT
const W=job.W||560,H=job.H||420
const L=new T.Vector3(.45,.8,.4).normalize()
function raster(tris,fwd,W,H,frame){
  const right=new T.Vector3().crossVectors(fwd,new T.Vector3(0,1,0)).normalize(),up=new T.Vector3().crossVectors(right,fwd)
  const N=tris.length/12;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9
  const pr=(x,y,z)=>[x*right.x+y*right.y+z*right.z,x*up.x+y*up.y+z*up.z,x*fwd.x+y*fwd.y+z*fwd.z]
  if(frame)for(const p0 of frame){const p=pr(...p0);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  else for(let t=0;t<N;t++)for(let s=0;s<3;s++){const o=t*12+s*3,p=pr(tris[o],tris[o+1],tris[o+2]);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  const sc=Math.min((W-16)/(x1-x0||1),(H-16)/(y1-y0||1)),ox=(W-(x1-x0)*sc)/2,oy=(H-(y1-y0)*sc)/2
  const zb=new Float32Array(W*H).fill(1e9),img=Buffer.alloc(W*H*3,255)
  for(let t=0;t<N;t++){
   const o=t*12,A=pr(tris[o],tris[o+1],tris[o+2]),B=pr(tris[o+3],tris[o+4],tris[o+5]),Cc=pr(tris[o+6],tris[o+7],tris[o+8])
   const ux=tris[o+3]-tris[o],uy=tris[o+4]-tris[o+1],uz=tris[o+5]-tris[o+2],wx=tris[o+6]-tris[o],wy=tris[o+7]-tris[o+1],wz=tris[o+8]-tris[o+2]
   let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl
   if(nx*fwd.x+ny*fwd.y+nz*fwd.z>0){nx=-nx;ny=-ny;nz=-nz}
   const lam=.42+.58*Math.max(0,nx*L.x+ny*L.y+nz*L.z)
   const cr=Math.min(255,Math.pow(tris[o+9],1/2.2)*255*lam),cg=Math.min(255,Math.pow(tris[o+10],1/2.2)*255*lam),cb=Math.min(255,Math.pow(tris[o+11],1/2.2)*255*lam)
   const S=p=>[ox+(p[0]-x0)*sc,H-(oy+(p[1]-y0)*sc),p[2]]
   const a=S(A),b=S(B),c=S(Cc)
   const minx=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxx=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])))
   const miny=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxy=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])))
   const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-12)continue
   for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){
    const px=x+.5,py=y+.5,l1=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den,l2=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den,l3=1-l1-l2
    if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue
    const z=l1*a[2]+l2*b[2]+l3*c[2],ix=y*W+x
    if(z<zb[ix]){zb[ix]=z;img[ix*3]=cr;img[ix*3+1]=cg;img[ix*3+2]=cb}
   }
  }
  return img
 }
for(const fl of job.floors){
 const f=fl.f,C=make(f>=4?'roof':'1F');C.floor12=f;prep(C,f)
 const data=floors18[f-1],h=data.h
 const meshes=[]
 const fwd0=new T.Vector3(-.42,-.72,-.55).normalize()
 const look=(poly)=>{const cx=poly.reduce((a,p)=>a+p[0],0)/poly.length,cy=poly.reduce((a,p)=>a+p[1],0)/poly.length
  const cam=new T.OrthographicCamera(-14,14,14,-14,.1,200);cam.position.set(cx+260,h+1,18-cy).addScaledVector(fwd0,-40);cam.lookAt(cx+260,h+1,18-cy);cam.updateMatrixWorld(true);cam.updateProjectionMatrix()
  C.fashion19?.update([cx+260,h+1,18-cy,0,0,6],cam)}
 const skip=new Set(Object.entries(C.groups).filter(([k])=>k.endsWith('Lid')||['gate','outline'].includes(k)).map(([,g])=>g))
 C.scene.updateMatrixWorld(true)
 var walk=o=>{if(skip.has(o))return;if(o.isMesh)meshes.push(o);for(const c of o.children)walk(c)}
 console.log('메시',meshes.length,'인스턴스',meshes.filter(m=>m.isInstancedMesh).length)
 for(const shop of fl.shops){
  const poly=shop.poly // 평면 좌표
  look(poly);C.scene.updateMatrixWorld(true);meshes.length=0;for(const g of C.scene.children)if(/^(slice|AN’S|EV)/.test(g.name))walk(g)
  const pip=(x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
  const dEdge=(x,y)=>{let d=1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [ax,ay]=poly[j],[bx,by]=poly[i],ex=bx-ax,ey=by-ay,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey||1)));d=Math.min(d,Math.hypot(x-ax-t*ex,y-ay-t*ey))}return d}
  const tris=[],forms={},reps={},pcx=poly.reduce((a,p)=>a+p[0],0)/poly.length,pcy=poly.reduce((a,p)=>a+p[1],0)/poly.length
  // 바닥: 0.5 m 칸으로 매장 바닥을 깜(옅은 베이지)
  {const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);for(let X=Math.min(...xs);X<Math.max(...xs);X+=.5)for(let Y=Math.min(...ys);Y<Math.max(...ys);Y+=.5){if(!pip(X+.25,Y+.25))continue;const a=[X+260,h,18-Y],b=[X+.5+260,h,18-Y],c=[X+.5+260,h,18-Y-.5],d=[X+260,h,18-Y-.5];tris.push(...a,...b,...c,.8,.76,.7,...a,...c,...d,.8,.76,.7)}}
  const v=new T.Vector3(),mm=new T.Matrix4(),im=new T.Matrix4(),col=new T.Color()
  for(const m of meshes){
   const mat=Array.isArray(m.material)?m.material[0]:m.material
   if(!mat||mat.transparent&&mat.opacity<.9||mat.visible===false)continue
   const g=m.geometry,P=g.attributes.position;if(!P)continue
   const I=g.index,cnt=I?I.count:P.count,VC=mat.vertexColors&&g.attributes.color,PG=g.attributes.pigment19
   const mc=mat.color?mat.color:new T.Color(1,1,1)
   const n=m.isInstancedMesh?m.count:1
   const fname=(m.name||'').replace(/^R19 /,'')
   for(let k=0;k<n;k++){
    mm.copy(m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(k,im);mm.multiply(im)}
    let ic=null;if(m.isInstancedMesh&&m.instanceColor){ic=[m.instanceColor.getX(k),m.instanceColor.getY(k),m.instanceColor.getZ(k)]}
    if(m.isInstancedMesh){ // 한 개체 = 가운데로 거름
     v.set(0,0,0).applyMatrix4(mm);const px=v.x-260,py=18-v.z
     if(!pip(px,py)||v.y<h-.2||v.y>h+3)continue
     const e=mm.elements;if(Math.abs(e[0])+Math.abs(e[5])+Math.abs(e[10])<1e-6)continue
     if(fname){(forms[fname]=forms[fname]||[]).push(k);const base=fname.split(':')[0];if(!/^(box|panel|cyl|cushion|mannequin|stock197|label|sphere|rod|arc)/.test(base)&&!/:(light|metal|glass|label)/.test(fname)){const d=Math.hypot(px-pcx,py-pcy);if(!reps[base]||d<reps[base].d)reps[base]={d,m,k}}}
    }
    const pts=[]
    for(let t=0;t<cnt;t+=3){
     const q=[]
     for(let s=0;s<3;s++){const i=I?I.getX(t+s):t+s;v.fromBufferAttribute(P,i).applyMatrix4(mm);q.push([v.x,v.y,v.z,i])}
     const cx=(q[0][0]+q[1][0]+q[2][0])/3,cy=(q[0][1]+q[1][1]+q[2][1])/3,cz=(q[0][2]+q[1][2]+q[2][2])/3
     if(!m.isInstancedMesh){if(cy<h-.06||cy>h+2.6)continue;let ok=true;for(const qq of q){const X=qq[0]-260,Y=18-qq[2];if(!pip(X,Y)&&dEdge(X,Y)>.3){ok=false;break}}if(!ok)continue}
     if(cy>h+1.15&&dEdge(cx-260,18-cz)<.4)continue // 테두리 벽은 1.15 m에서 자름(안 보이게)
     if(cy>h+2.7)continue
     const i0=q[0][3];let r=mc.r,gg=mc.g,b=mc.b
     if(VC){let cr=VC.getX(i0),cg=VC.getY(i0),cb=VC.getZ(i0);if(ic){const p=PG?PG.getX(i0):1;cr*=1+p*(ic[0]-1);cg*=1+p*(ic[1]-1);cb*=1+p*(ic[2]-1)}r*=cr;gg*=cg;b*=cb}
     else if(ic){r*=ic[0];gg*=ic[1];b*=ic[2]}
     tris.push(q[0][0],q[0][1],q[0][2],q[1][0],q[1][1],q[1][2],q[2][0],q[2][1],q[2][2],r,gg,b)
    }
   }
  }
  const N=tris.length/12
  const frame=[];for(const [px,py] of poly)for(const hh of [0,2.2])frame.push([px+260,h+hh,18-py])
  const img=raster(tris,new T.Vector3(-.42,-.72,-.55).normalize(),W,H,frame)
  fs.writeFileSync(path.join(OUT,shop.out+'.rgb'),img)
  const lineup=[]
  for(const [base,r] of Object.entries(reps)){
   const m=r.m,mat=Array.isArray(m.material)?m.material[0]:m.material,g=m.geometry,P=g.attributes.position,I=g.index,cnt=I?I.count:P.count,VC=mat.vertexColors&&g.attributes.color,PG=g.attributes.pigment19
   m.getMatrixAt(r.k,im);const pos=new T.Vector3(),qu=new T.Quaternion(),scl=new T.Vector3();im.decompose(pos,qu,scl);const loc=new T.Matrix4().makeScale(scl.x,scl.y,scl.z)
   const ic=m.instanceColor?[m.instanceColor.getX(r.k),m.instanceColor.getY(r.k),m.instanceColor.getZ(r.k)]:null,mc=mat.color||new T.Color(1,1,1)
   const tt=[]
   for(let t=0;t<cnt;t+=3){const q=[];for(let s2=0;s2<3;s2++){const i=I?I.getX(t+s2):t+s2;v.fromBufferAttribute(P,i).applyMatrix4(loc);q.push(v.x,v.y,v.z)}
    const i0=I?I.getX(t):t;let rr=mc.r,gg=mc.g,bb=mc.b
    if(VC){let cr=VC.getX(i0),cg=VC.getY(i0),cb=VC.getZ(i0);if(ic){const p=PG?PG.getX(i0):1;cr*=1+p*(ic[0]-1);cg*=1+p*(ic[1]-1);cb*=1+p*(ic[2]-1)}rr*=cr;gg*=cg;bb*=cb}else if(ic){rr*=ic[0];gg*=ic[1];bb*=ic[2]}
    tt.push(...q,rr,gg,bb)}
   lineup.push({base,img:raster(tt,new T.Vector3(-.38,-.42,-.82).normalize(),150,150,null).toString('base64')})
  }
  const fc={};for(const [k,v] of Object.entries(forms))fc[k]=v.length
  fs.writeFileSync(path.join(OUT,shop.out+'.json'),JSON.stringify({W,H,tris:N,forms:fc,lineup}))
  console.log('그림',f,shop.out,N)
 }
}
}
