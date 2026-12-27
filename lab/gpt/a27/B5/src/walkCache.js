// One near mesh per character. The distant skin interpolates samples of that same
// mesh in local space. Positions, accessories, contact and doors still update per frame.
const WALK_STEPS=16
let walkSamples=null
async function warmGaits(){
 if(!boot.mobile)return
 if(globalThis.__ansWalk?.length>=routes.length){walkSamples=globalThis.__ansWalk;return}
 const poses=[]
 for(let id=0;id<routes.length;id++){
  const cells=[]
  for(let i=0;i<WALK_STEPS;i++){
   rigI=0;rigN=0
   person(0,0,0,id,i/WALK_STEPS,78,true)
   pushRig()
   cells.push({p:rigPos.slice(0,rigN*3),n:rigNorm.slice(0,rigN*3),c:rigCol.slice(0,rigN*3)})
  }
  poses.push({indices:rigIdx.slice(0,rigI),cells})
  if(id%4===3)await boot.frame()
 }
 origin();rigI=rigN=0
 walkSamples=globalThis.__ansWalk=poses
}
function sampleWalker(x,z,yaw,id,t){
 const f=t*WALK_STEPS,j=Math.floor(f),v=f-j,u=1-v
 const {indices,cells}=walkSamples[id]
 const a=cells[j%WALK_STEPS],b=cells[(j+1)%WALK_STEPS]
 const m=cos(yaw),h=sin(yaw),k=rigN*3
 for(let i=0;i<indices.length;i++)rigIdx[rigI++]=indices[i]+rigN
 for(let i=0;i<a.p.length;i+=3){
  const px=a.p[i]*u+b.p[i]*v,pz=a.p[i+2]*u+b.p[i+2]*v
  const nx=a.n[i]*u+b.n[i]*v,nz=a.n[i+2]*u+b.n[i+2]*v
  rigPos[k+i]=x+m*px+h*pz;rigPos[k+i+1]=a.p[i+1]*u+b.p[i+1]*v;rigPos[k+i+2]=z-h*px+m*pz
  rigNorm[k+i]=m*nx+h*nz;rigNorm[k+i+1]=a.n[i+1]*u+b.n[i+1]*v;rigNorm[k+i+2]=-h*nx+m*nz
 }
 rigCol.set(v<.5?a.c:b.c,k)
 rigN+=a.p.length/3
}
