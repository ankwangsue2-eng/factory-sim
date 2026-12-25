// 식물 견줌 장면(tools/lod_match_check.py --plants 가 채워 씀): 크기 6~100 m 스물두 가지로 그려 보며 푸른 잎 세모가 같은 자리에 그대로 있는지 견줌
async()=>{
const SIZES=__SIZES__,H=__H__,GRID=__GRID__,T=THREE;paused=true;
const main=()=>window.B5&&B5.level?B5:null;
const orig=R.renderBufferDirect;let hook=null,paint=false;
R.renderBufferDirect=function(cam,scene,g,mat,o,grp){if(hook&&!mat.isMeshDepthMaterial&&!mat.isMeshDistanceMaterial&&g.attributes.position)hook(cam,g,mat,o,grp);if(paint)orig.apply(R,arguments)};
const colOf=g=>{const a=g.attributes;for(const k of['color','tone8','tone9','tone10','paint2','color10','tone','palette','dyestuff'])if(a[k]&&a[k].itemSize>=3)return a[k];return null};
const v=new T.Vector3(),M=new T.Matrix4(),I4=new T.Matrix4(),sp=new T.Sphere(),err=[];
const plantName=/Plant|leaf|foliage|tree|꽃|나무|올리브|식물|화분|잔디/i;
function shot(x,z,s,y,a){hook=null;paint=true;const q=[x,y,z,a,.95,s];finishInertia();armed=false;view=-2;setPose(q);for(let i=0;i<2;i++){if(main()){B5.pose(q);B5.render(b5Time)}else{dirty=true;draw()}}paint=false}
function capture(x,z,s,y,a,fn,box){
 hook=null;const q=[x,y,z,a,.95,s];finishInertia();armed=false;view=-2;setPose(q);
 const go=()=>{if(main()){B5.pose(q);B5.render(b5Time)}else{dirty=true;draw()}};go();
 hook=(cam,g,mat,o,grp)=>{
  const P=g.attributes.position,ix=g.index,C=colOf(g),n0=ix?ix.count:P.count;let st=Math.max(0,g.drawRange.start),en=Math.min(n0,st+g.drawRange.count);if(grp){st=Math.max(st,grp.start);en=Math.min(en,grp.start+grp.count)}
  if(en-st<3)return;const arr=ix?ix.array:null,N=o.isInstancedMesh?o.count:1,pa=P.isInterleavedBufferAttribute?null:P.array;
  if(!pa||P.itemSize<3)return;const nm=o.name||o.parent?.name||g.type,pl=plantName.test(nm);
  for(let k=0;k<N;k++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,I4);M.multiply(I4);if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(g.boundingSphere).applyMatrix4(M);if(sp.center.x+sp.radius<box[0]||sp.center.x-sp.radius>box[1]||sp.center.z+sp.radius<box[2]||sp.center.z-sp.radius>box[3])continue}
   const e=M.elements;const ic=o.instanceColor&&o.isInstancedMesh?[o.instanceColor.getX(k),o.instanceColor.getY(k),o.instanceColor.getZ(k)]:null;
   const mc=mat.color?[mat.color.r,mat.color.g,mat.color.b]:[1,1,1];
   for(let i=st;i+2<en;i+=3){const a=arr?arr[i]:i;let p=a*3,X=pa[p],Y=pa[p+1],Z=pa[p+2];const wx=e[0]*X+e[4]*Y+e[8]*Z+e[12],wz=e[2]*X+e[6]*Y+e[10]*Z+e[14];if(wx<box[0]||wx>box[1]||wz<box[2]||wz>box[3])continue;const wy=e[1]*X+e[5]*Y+e[9]*Z+e[13];if(wy<box[4]||wy>box[5])continue;
    const b=arr?arr[i+1]:i+1,c=arr?arr[i+2]:i+2;if(a===b||b===c||a===c)continue;
    let r=mc[0],gg=mc[1],bb=mc[2];if(C){const s=1;r*=C.getX(a);gg*=C.getY(a);bb*=C.getZ(a)}if(ic){r*=ic[0];gg*=ic[1];bb*=ic[2]}
    {const f=j=>{p=j*3;const X=pa[p],Y=pa[p+1],Z=pa[p+2];return[e[0]*X+e[4]*Y+e[8]*Z+e[12],e[1]*X+e[5]*Y+e[9]*Z+e[13],e[2]*X+e[6]*Y+e[10]*Z+e[14]]},A=f(a),B=f(b),D=f(c),u=B[0]-A[0],w=B[1]-A[1],t=B[2]-A[2],U=D[0]-A[0],W=D[1]-A[1],Q=D[2]-A[2],nx=w*Q-t*W,ny=t*U-u*Q,nz=u*W-w*U,l=Math.hypot(nx,ny,nz);if(l<1e-9)continue;const cm=cam.matrixWorld.elements,f2=(nx*cm[8]+ny*cm[9]+nz*cm[10])/l;if(f2<.03)continue}
    const h=[a,b,c].map(j=>{p=j*3;const X=pa[p],Y=pa[p+1],Z=pa[p+2];return Math.round((e[0]*X+e[4]*Y+e[8]*Z+e[12])*500)*7919+Math.round((e[1]*X+e[5]*Y+e[9]*Z+e[13])*500)*104729+Math.round((e[2]*X+e[6]*Y+e[10]*Z+e[14])*500)*1299709});
    fn(wx,wy,wz,pl||(gg>r*1.04&&gg>bb*1.12&&gg>.004),nm,h[0]+h[1]+h[2],o)}
  }};
 try{go()}finally{hook=null}}
const out={};try{
 // 1) 넓게 한 번: 푸른 잎이 모인 칸
 const cells=new Map(),scan=(x,z,sp,box)=>{const now=new Map();capture(x,z,sp,H+.6,0,(x,y,z,green,nm)=>{if(!green||/merchandise|cabinetry/.test(nm))return;const k=Math.round(x)+','+Math.round(z);let c=now.get(k);if(!c)now.set(k,c={x:0,z:0,n:0,y0:1e9,y1:-1e9,nm:{}});c.x+=x;c.z+=z;c.n++;c.y0=Math.min(c.y0,y);c.y1=Math.max(c.y1,y);c.nm[nm]=(c.nm[nm]||0)+1},box);for(const [k,c] of now){const o=cells.get(k);if(!o||c.n>o.n)cells.set(k,c)}};
 scan(GRID.at[0],GRID.at[1],GRID.span,GRID.box);
 {const B=GRID.near,n=GRID.tile;for(let x=B[0]+n*.22;x<B[1];x+=n*.44)for(let z=B[2]+n*.5;z<B[3]+n*.5;z+=n)scan(x,z,n,GRID.box)} // 가까이서만 나오는 모양도 고름
 let L=[...cells.values()].filter(c=>c.n>=5&&c.y1-c.y0>.12).map(c=>({x:c.x/c.n,z:c.z/c.n,n:c.n,y0:c.y0,y1:c.y1,nm:Object.entries(c.nm).sort((a,b)=>b[1]-a[1])[0][0]}));
 L.sort((a,b)=>b.n-a.n);const pick=[],per={};for(const c of L){if((per[c.nm]||0)>=GRID.per||pick.length>=GRID.max)continue;if(pick.every(q=>Math.hypot(q.x-c.x,q.z-c.z)>GRID.gap)){pick.push(c);per[c.nm]=(per[c.nm]||0)+1}}
 out.cells=L.length;out.picked=pick.length;const bad=[];let hid=0;let agg={};
 for(const c of pick){const base={},ref=[],q=.7,box=[c.x-q,c.x+q,c.z-q,c.z+q,c.y0-.05,c.y1+.05];let first=null;const rows=[];
  for(const s of SIZES){const set=new Map();capture(c.x,c.z,s,(c.y0+c.y1)/2,0,(x,y,z,green,nm,h)=>{if(green&&!/merchandise|cabinetry/.test(nm))set.set(h,[nm,x,y,z])},box);rows.push([s,set]);if(performance.now()%5<1)await 0}
  // 크기마다 화면 안에 들어오는 잎 세모 수를 견줌(묶음 이름·자릿수 반올림은 안 봄)
  const inside=(s,[n,X,Y,Z])=>{const dx=X-c.x,dy=Y-(c.y0+c.y1)/2,dz=Z-c.z,e=.95,u=s/2;return Math.abs(dx)<=u*.44*.85&&Math.abs(dy*Math.cos(e)-dz*Math.sin(e))<=u*.85};
  const lows={},pix={};let nmBig='',big=0;
  const rich=rows.reduce((p,q)=>q[1].size>p[1].size?q:p)[1],cellOf=v=>[v[1],v[2],v[3]].map(t=>Math.floor(t/.02)),bag=m=>{const b=new Set();for(const v of m.values())b.add(cellOf(v).join());return b},has=(b,v)=>{const [i,j,k]=cellOf(v);for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(b.has((i+x)+','+(j+y)+','+(k+z)))return true;return false},RB=bag(rich);nmBig=[...rich.values()][0]?.[0]||'';big=rich.size;
  for(const [s,m] of rows){const b=bag(m),R1=[...rich.values()].filter(v=>inside(s,v)),M1=[...m.values()].filter(v=>inside(s,v)),miss=R1.filter(v=>!has(b,v)).length,extra=M1.filter(v=>!has(RB,v)).length;if(miss+extra>=3&&miss+extra>R1.length*.05)lows[s]=miss+extra}
  // 세모가 준 크기는 그림으로 되짚음: 남에게 가려 안 보이는 세모만 준 것은 다름이 아님
  const patch=(z,far)=>{shot(c.x,c.z,z,(c.y0+c.y1)/2,0);const cv=R.domElement,k=cv.height/z,w=1.6*k,mk=(n)=>{const g=document.createElement('canvas');g.width=g.height=n;const q=g.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high';return q},n=Math.max(20,Math.round(1.6*cv.height/far)),q=mk(n),t=mk(10);q.drawImage(cv,cv.width/2-w/2,cv.height/2-w/2,w,w,0,0,n,n);t.drawImage(q.canvas,0,0,10,10);return t.getImageData(0,0,10,10).data};
  const differ=(s,t)=>{const f=Math.max(s,t),a=patch(s,f),b=patch(t,f);let sum=0;for(let i=0;i<400;i+=4)sum+=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));return sum/100};
  const was={...lows},good=SIZES.filter(t=>!(t in was));for(const s of Object.keys(was).map(Number)){const ok=[...good].sort((a,b)=>Math.abs(Math.log(a/s))-Math.abs(Math.log(b/s)))[0];if(!ok){hid++;continue}
   const d=differ(s,ok);if(d<GRID.tol){delete lows[s];hid++}else lows[s]=[lows[s],+d.toFixed(1)]}
  if(Object.keys(lows).length)bad.push([+(c.x-260).toFixed(1),+(18-c.z).toFixed(1),+(c.y0-H).toFixed(1),nmBig,big,lows])
 }
 out.bad=bad.length;out.hidden=hid;const seen={};out.rows=bad.filter(r=>(seen[r[3]]=(seen[r[3]]||0)+1)<=4)
}catch(e){out.err=String(e.stack||e).slice(0,600)}finally{R.renderBufferDirect=orig;hook=null}
return out}
