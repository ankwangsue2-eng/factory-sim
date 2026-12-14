// Local occlusion from the actual posed mesh, frozen while the level is active.
// A 6 cm occupancy grid and 4 height ranges give soft contact on the stone.
// No additional WebGL passes, framebuffers, new lights, signage or geometry.
function westContact(parts){
 const W=160,H=240,K=48,L=W*H,step=1/.06
 const atlas=new Uint8Array(L*4),storage=new Uint8Array(L*K)
 const {floor,min,max,abs}=Math
 function stamp(x,y,z){
  const u=floor((x-267.6)*step),v=floor((z+45)*step),h=floor(step*y)
  if(u<0||v<0||h<0||u>=W||v>=H||h>=K)return
  const id=u+W*v
  storage[h*L+id]=1
  if(h<31)atlas[4*id+(h<2?0:h<8?1:h<17?2:3)]=255
 }
 for(const {p,idx} of parts){
  for(let j=0;j<p.length;j+=3)stamp(p[j],p[j+1],p[j+2])
  for(let j=0;j<idx.length;j+=3){
   const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3
   const x=p[a],y=p[a+1],z=p[a+2],X=p[b]-x,Y=p[b+1]-y,Z=p[b+2]-z
   const U=p[c]-x,V=p[c+1]-y,Q=p[c+2]-z
   const size=Math.ceil(max(abs(X),abs(Y),abs(Z),abs(U),abs(V),abs(Q))*step)
   if(size<=1)continue
   for(let i=0;i<size;i++){
    const s=i/size
    for(let k=i?0:1;k<=size-i;k++){
     const u=k/size;stamp(x+X*s+U*u,y+Y*s+V*u,z+Z*s+Q*u)
    }
   }
  }
 }
 // Separable box filtering. A high reflection is much softer than a contact.
 const tmp=new Uint8Array(L*4)
 for(let c=0;c<4;c++){
  const r=[1,2,4,6][c]
  for(let n=0;n<2;n++)for(let ax=0;ax<2;ax++){
   const src=ax?tmp:atlas,dst=ax?atlas:tmp
   const step=ax?W*4:4,offset=ax?4:4*W,nt=ax?H:W,lines=ax?W:H
   for(let j=0;j<lines;j++){
    let a=c+j*offset,sum=0
    for(let k=0;k<r;k++)sum+=src[a+step*k]
    for(let k=0;k<nt;k++){
     if(k+r<nt)sum+=src[a+step*(k+r)]
     if(k>r)sum-=src[a+step*(k-r-1)]
     dst[a+step*k]=Math.round(sum/(2*r+1))
    }
   }
  }
 }
 const tex=new T.DataTexture(atlas,W,H,T.RGBAFormat)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const probes=[[-1,1,0],[1,1,0],[0,1,-1],[0,1,1],[0,2,0],[-1,0,-1],[1,0,1],[1,0,-1],[-1,0,1],[0,-2,0]]
 function shade(g){
  const v=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color.array
  for(let j=0;j<v.length;j+=3){
   const x=(v[j]-267.6)*step,z=(v[j+2]+45)*step,y=v[j+1]*step
   const a=N[j],b=N[j+1],c=N[j+2]
   const u=floor(x+a*.62),t=floor(z+c*.62),h=floor(y+b*.62)
   const id=u+t*W+h*L
   let amount=0,weight=0
   for(let k=0;k<probes.length;k++){
    const P=probes[k],d=P[0]*a+P[1]*b+P[2]*c
    if(d<-.33)continue
    const w=(d+.64)*(k<5?1:.51),r=P[0]+P[2]*W+P[1]*L
    weight+=w
    if(storage[id+r])amount+=w
    else if(storage[id+2*r])amount+=w*.52
    else if(storage[id+3*r])amount+=w*.23
   }
   const fade=1-.52*amount/max(weight,.01)-.21*max(0,1-y*.244)
   C[j]*=fade;C[j+1]*=fade;C[j+2]*=.12+.88*fade
  }
 }
 return {shade,tex}
}
