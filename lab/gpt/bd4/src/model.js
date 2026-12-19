/* All coordinates are east, north, elevation in metres. Positive facade depth points outside. */
const C=[
 [132,117.6,2,45,35,0],[28.2,132.5,1.6,23,35,21.2],[28.3,132.5,1.725,0,22,30.9],
 [26.8,143.4,3.5,29,46,45],[20.76,117.464,1.6,128,-1,14.55],[29.05,121.42,1.04,-11,41,90],
 [30.638,148.89,1.327,-27,48,146],[94.1,151.39,4.36,73,12,93],[112.55,152.86,1.937,70,19,149],[146.4,36.8,3.17,-82,31,75],[30.55,150.58,2.28,-26,29,163],
 [174.67,111.428,10.03,-29,40,112],[97.22,201.58,4.89,21,35,78],[181.139,113.735,2.186,63,48,194]
];
const T=THREE, PI=Math.PI,TAU=2*PI,{sin,cos,atan2,hypot,abs,sqrt,min,max,floor,round}=Math, rad=PI/180, V=(...a)=>new T.Vector3(...a);
let seed=19911015;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(rand()*a.length)],mix=(a,b,t)=>a+(b-a)*t,cl=(a,b,c)=>max(b,min(a,c)),dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),angle=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]),mid=(a,b,t=.5)=>a.map((x,i)=>mix(x,b[i],t)),at=(p,h)=>[p[0],p[1],h];
const dims=[264,235.2],wood=0x715240,iron=0x596062,ivory=0xe6dfcd,teal=0x376961,glass=0x657783,red=0x9e3931,dk=0x343435;
function lum(c,k){return min(255,round((c>>16)*k))*65536+min(255,round(((c>>8)&255)*k))*256+min(255,round((c&255)*k))}
const tint=(col,r=.07)=>lum(col,1+(rand()-.5)*2*r);
let batches=[],g,baseGroup=0,level=0;
class Batch{
 constructor(name){this.name=name;this.N=0;this.I=0;this.vertices=new Float32Array(12*4096);this.indices=new Uint32Array(8192)}
 emit(P,col,kind=0,U,shade,normal,triangles){
  let s=this.N,arr=this.vertices,b=this.indices;
  if((s+P.length)*12>=arr.length){this.vertices=new Float32Array(arr.length*2);this.vertices.set(arr);arr=this.vertices}
  if(this.I+(triangles?triangles.length*3:3*P.length)+6>=b.length){this.indices=new Uint32Array(b.length*2);this.indices.set(b);b=this.indices}
  let [a,b1,c]=P,dx=b1[0]-a[0],dy=b1[1]-a[1],dz=b1[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2],nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex,d=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);
  let r=(col>>16)/255,l=(col>>8&255)/255,v=(col&255)/255;
  for(let j=0;j<P.length;j++){
   let i=this.N++*12,p=P[j],k=shade?shade[j]:1,n=normal&&normal[j],u=U&&U[j];
   arr[i]=p[0];arr[i+1]=p[1];arr[i+2]=p[2];arr[i+3]=n?n[0]:nx*d;arr[i+4]=n?n[1]:ny*d;arr[i+5]=n?n[2]:nz*d;
   arr[i+6]=r*k;arr[i+7]=l*k;arr[i+8]=v*k;arr[i+9]=u?u[0]:p[0];arr[i+10]=u?u[1]:p[1];arr[i+11]=kind+(this.closed?64:0);
  }
  if(triangles){for(let f of triangles)for(let n of f)b[this.I++]=s+n}
  else for(let i=1;i<P.length-1;i++){b[this.I++]=s;b[this.I++]=s+i;b[this.I++]=s+i+1}
 }
 geom(owned=false){
  const z=new T.BufferGeometry(),a=new T.InterleavedBuffer(owned?this.vertices:this.vertices.slice(0,this.N*12),12);
  for(let [k,n,o] of [['position',3,0],['normal',3,3],['albedo',3,6],['coord',2,9],['typeNo',1,11]])z.setAttribute(k,new T.InterleavedBufferAttribute(a,n,o))
  z.setIndex(new T.BufferAttribute(owned?this.indices:this.indices.slice(0,this.I),1));this.indices=null;this.vertices=null;z.computeBoundingSphere();return z
 }
}
function use(k=0){g=batches[k]||(batches[k]=new Batch(k))}
function zone(x,y){return x>90&&x<118&&y>124&&y<170?2:x>17&&x<37&&y<121&&y>104?3:x<141&&x>119&&y<62&&y>27?4:1}
function groupAt(x,y,id){baseGroup=["B243","B216","B202"].includes(id)?2:["B298","B303"].includes(id)?3:["B529","B473"].includes(id)?4:1;level=baseGroup>1?baseGroup:5+(floor(x/44)+floor(y/47.05)*6);use(baseGroup)}
function detail(){use(level)}
function basic(){use(baseGroup)}
function triFace(A,color,type=0,uv,shade,normal){g.emit(A,color,type,uv,shade,normal)}
function cap(P,h,c,m=0){let p=P.map(a=>a.map(b=>new T.Vector2(...b))),idx=T.ShapeUtils.triangulateShape(p[0],p.slice(1));let a=p.flat().map(z=>[z.x,z.y,h]);if(idx.length>0)g.emit(a,c,m,null,null,a.map(_=>[0,0,1]),idx)}
function wall(a,b,low,hi,col,type=1,shade=[.74,.74,.98,.98]){
 let w=dist(a,b);if(w<.001)return;g.emit([at(a,low),at(b,low),at(b,hi),at(a,hi)],col,type,[[0,0],[w,0],[w,hi-low],[0,hi-low]],shade)
}
function shell(P,a,b,c,m=1){for(let p of P)for(let i=0;i<p.length;i++)wall(p[i],p[(i+1)%p.length],a,b,c,m)}
function frame(p,a=0){
 const u=cos(a),v=sin(a),x=p[0],y=p[1],z=p[2]||0;
 let f=(s=0,t=0,h=0)=>[x+u*s+v*t,y+v*s-u*t,z+h];f.a=a;
 f.box=(s,t,h,w,d,H,c,m=0)=>box(f(s,t,h),w,d,H,c,a,m);
 f.rod=(s,t,h,h2,r,c,n=7)=>pipe(f(s,t,h),f(s,t,h2),r,c,n);
 f.panel=(s,t,h,w,H,col,mat=0,sh)=>{let uv=mat===12?col:[[0,0],[w,0],[w,H],[0,H]];g.emit([f(s-w/2,t,h-H/2),f(s+w/2,t,h-H/2),f(s+w/2,t,h+H/2),f(s-w/2,t,h+H/2)],mat===12?0xffffff:col,mat,uv,sh)};
 f.sign=(s,t,h,w,H,key)=>f.panel(s,t,h,w,H,atlasUV[key],12);
 return f
}
function between(a,b,z=0){return frame(at(mid(a,b),z),angle(a,b))}
function box(p,w,d,H,c,rot=0,k=0){
 if(min(w,d,H)<=0)return
 const [x,y,h]=p,u=cos(rot),v=sin(rot),a=u*w/2,b=v*w/2,e=v*d/2,f=-u*d/2,z=h-H/2,l=h+H/2;
 let A=[x-a+e,y-b+f,z],B=[x+a+e,y+b+f,z],C=[x+a-e,y+b-f,z],D=[x-a-e,y-b-f,z],E=at(A,l),F=at(B,l),G=at(C,l),H1=at(D,l);
 let ua=k?[[0,0],[w,0],[w,H],[0,H]]:null,ub=k?[[0,0],[d,0],[d,H],[0,H]]:null;
 g.closed=(g.name<41);
 g.emit([E,F,G,H1],c,k);g.emit([D,C,B,A],c,k)
 g.emit([A,B,F,E],c,k,ua);g.emit([B,C,G,F],c,k,ub);g.emit([C,D,H1,G],c,k,ua);g.emit([D,A,E,H1],c,k,ub);g.closed=false;
}
function bar(a,b,d,h,c,m=0){box(mid(a,b),dist(a,b),d,h,c,angle(a,b),m)}
function pipe(a,b,r,c,n=7,r2=r,closed=true){
 let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz);if(len<.001)return;
 let den=hypot(dx,dy),u=den>1e-6?-dy/den:1,v=den>1e-6?dx/den:0;
 let px=-dz*v/len,py=dz*u/len,pz=(dx*v-dy*u)/len;
 let A=[],B=[],N=[];
 for(let i=0;i<n;i++){let s=sin(i*TAU/n),t=cos(i*TAU/n),x=t*u+s*px,y=t*v+s*py,z=s*pz;A.push([a[0]+x*r,a[1]+y*r,a[2]+z*r]);B.push([b[0]+x*r2,b[1]+y*r2,b[2]+z*r2]);N.push([x,y,z])}
 g.closed=closed&&g.name<41;
 for(let i=0;i<n;i++){let j=(i+1)%n;g.emit([A[i],A[j],B[j],B[i]],c,0,null,null,[N[i],N[j],N[j],N[i]])}
 if(closed){g.emit(A.reverse(),c);g.emit(B,c)}g.closed=false
}
function pot(p,r,c=0x613f32,h=r*1.65){
 const [x,y,z]=p;let q=a=>[x,y,z+h*a];pipe(q(0),q(.65),r*.67,c,10,r,false);pipe(q(.65),q(.94),r,c,10,r*.75,false);pipe(q(.94),q(1),r*.84,lum(c,.7),10)
}
function bush(p,scale,col,n=7){
 let [x,y,z]=p,s=scale;for(let i=0;i<n;i++){
 let a=TAU*i/n,r=s*(.35+.46*rand()),f=frame(p,a),q=f(r,0,s*(.56+rand()*.48));
 g.emit([p,f(r*.65,s*.2,s*.63),q,f(r*.74,-s*.19,s*.47)],tint(col,.18));
 }
}
function flower(p,r=.165){pot(p,r,pick([0xad6240,0x8a5542,0x745041,0x936346]),r*1.5);bush(at(p,p[2]+1.43*r),r*1.82,pick([0x687a43,0x637d54,0x81924a]))}
function patch(f,x,y,z,w,d,c,m=0){
 let p=[f(x-w/2,y+d/2,z),f(x+w/2,y+d/2,z),f(x+w/2,y-d/2,z),f(x-w/2,y-d/2,z)]
 g.emit(p,c,m,[[0,0],[w,0],[w,d],[0,d]])
}
function cable(a,b,sag,r=.018,c=0x343839,count=7){
 let last=a;for(let i=1;i<=count;i++){let t=i/count,p=mid(a,b,t);p[2]-=4*sag*t*(1-t);pipe(last,p,r,c,4,r,false);last=p}
}
// Inverse transform against each actual OBB, never against the old photo contours.
const collisions=new Map();
for(let h of plan.b){
 let [cx,cy,a]=h.r,u=cos(a),v=sin(a);
 for(let [x,y,w,d] of h.wings){
  const X=cx+x*u+y*v,Y=cy+x*v-y*u,len=.5*hypot(w,d)+.3,b=[X,Y,u,v,w/2,d/2,h]
  for(let i=floor((X-len)/10);i<=floor((X+len)/10);i++)for(let j=floor((Y-len)/10);j<=floor((Y+len)/10);j++){
   let key=i+j*32;if(!collisions.has(key))collisions.set(key,[]);collisions.get(key).push(b)
  }
 }
}
function objAt(x,y,r=.14){
 let l=collisions.get(floor(x/10)+32*floor(y/10));if(!l)return null;
 for(let [X,Y,u,v,w,d,h] of l)if(abs((x-X)*u+(y-Y)*v)<w+r&&abs((x-X)*v-(y-Y)*u)<d+r)return h;
 return null
}
