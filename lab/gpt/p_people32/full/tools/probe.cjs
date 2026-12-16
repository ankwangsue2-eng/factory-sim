const fs=require("fs");
const base=process.argv[2], size=+process.argv[3], views=process.argv.slice(4).map(Number);
let width=Math.floor(size*.38+.5), n=width*size;
const read=(k,Type=Float32Array)=>{let b=fs.readFileSync(base+k+'.bin');return new Type(b.buffer,b.byteOffset,b.byteLength/Type.BYTES_PER_ELEMENT)}
let P=read('P'),N=read('N'),UV=read('UV'),tex=read('T',Uint8Array),faces=read('F',Uint32Array)
let pixels=new Uint8Array(views.length*n*3);pixels.fill(238)
for(let vi=0;vi<views.length;vi++){
 let a=views[vi]*Math.PI/180, c=Math.cos(a),s=Math.sin(a)
 let q=new Float32Array(P.length),v=new Float32Array(P.length/3),zbuf=new Float32Array(n);zbuf.fill(-100)
 for(let j=0;j<P.length;j+=3){
  q[j]=(P[j]*c-P[j+2]*s)*(size-8)+width/2;q[j+1]=4+(size-8)*(1-P[j+1]);q[j+2]=P[j]*s+P[j+2]*c
  v[j/3]=.73+.29*(N[j]*s+N[j+2]*c)+.13*N[j+1]-.07*(N[j]*c-N[j+2]*s)
 }
 for(let j=0;j<faces.length;j+=3){
  let p=faces[j],u=faces[j+1],b=faces[j+2];
  let x0=q[3*p],x1=q[3*u],x2=q[3*b],y0=q[3*p+1],y1=q[3*u+1],y2=q[3*b+1]
  let det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0); if(det>=-1e-7)continue;
  let l=Math.max(0,Math.floor(Math.min(x0,x1,x2))),r=Math.min(width-1,Math.ceil(Math.max(x0,x1,x2))),t=Math.max(0,Math.floor(Math.min(y0,y1,y2))),d=Math.min(size-1,Math.ceil(Math.max(y0,y1,y2)));
  for(let y=t;y<=d;y++)for(let x=l;x<=r;x++){
   let w1=((x-x0)*(y2-y0)-(y-y0)*(x2-x0))/det,w2=((y-y0)*(x1-x0)-(x-x0)*(y1-y0))/det,w0=1-w1-w2;
   if(w0<-.0001||w1<-.0001||w2<-.0001)continue;
   let z=q[3*p+2]*w0+q[3*u+2]*w1+q[3*b+2]*w2,ix=y*width+x;
   if(z<zbuf[ix])continue;zbuf[ix]=z
   let tu=UV[p*2]*w0+UV[u*2]*w1+UV[b*2]*w2,tv=UV[p*2+1]*w0+UV[u*2+1]*w1+UV[b*2+1]*w2,tx=((tv*1280|0)*2048+(tu*2048|0))*3,sh=v[p]*w0+v[u]*w1+v[b]*w2;
   for(let d=0;d<3;d++)pixels[(vi*n+ix)*3+d]=Math.min(255,tex[tx+d]*sh)
  }
 }
}
fs.writeFileSync(base+'out.bin',pixels)
