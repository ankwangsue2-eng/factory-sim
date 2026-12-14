// Independent 3D-to-JPEG check for the actual B1 artwork. Reads only existing
// geometry, reference photographs and final render JPEGs. No images are rewritten.
// Run with Node + sharp: node checks/framePixels.cjs --write
'use strict'
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),sharp=require('sharp')
const root=path.resolve(__dirname,'..')
const get=p=>fs.readFileSync(path.resolve(root,p)),hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const json=p=>JSON.parse(get(p))
const shop=json('B1/placements.json'),renders=json('checks/renders.json').pairs
const poses=json('checks/poses.json').filter(([key])=>/^shop\d\d$/.test(key))
const originals=json('B1/images.json').map(u=>decodeURIComponent(u.split('/').pop()))
const N=24,S=8,K=N*S
const modes=['upright','mirrorX','mirrorY','rotate180','transpose','rotate90','rotate270','antiTranspose']
const limit={maxFaceMae:18,maxPatchMae:45,patchCells:3}
const out={grid:N,subgrid:S,channelRange:[0,255],limit,captures:poses.length,faces:0,cells:0,correct:0,upright:0,clear:0,maxProjectionDeltaPx:0,maxMeanError:0,maxPatchError:0,minSeparation:255,minOrientationGap:255,errors:[],results:[]}
out.method={
 sources:'shop01-a9.jpg … shop18-a9.jpg, B1/art 원본 JPEG 36장',
 samples:'한 면당 가로·세로 24칸을 만들고 각 칸의 8×8 지점에서 RGB를 보간해 평균합니다. 가장자리도 포함합니다.',
 geometry:'배치표와 여섯 카메라 값으로 구한 네 꼭짓점을 렌더러의 투영 행렬로 검산합니다.',
 candidatesOfSameType:18,transforms:modes,
 identification:'각 간판과 홍보판은 같은 종류의 원본 18장에 대해 회전·반전을 포함한 여덟 방향의 평균 절대 오차를 비교합니다. 가장 작은 오차가 해당 원본의 정방향이어야 합니다.',
 occlusion:'한 면의 평균 오차가 18 이상이거나 연속 3×3칸의 평균 오차가 45 이상인 부분이 있으면 가림 의심으로 판정합니다. 색이 비슷하거나 아주 작은 가림까지 판별하지는 못합니다.'
}
const round=x=>+x.toFixed(6)
function sample(data,W,H,project){
 // Integrate projected RGB at 8 × 8 subpixels per spatial cell. Pixel
 // centres are offset by half a pixel from the edges of the viewport.
 const samples=new Float64Array(3*N*N)
 for(let j=0;j<K;j++)for(let i=0;i<K;i++){
  const q=project((i+.5)/K,(j+.5)/K),px=q[0]-.5,py=q[1]-.5
  const x=Math.floor(px),y=Math.floor(py)
  if(x<0||y<0||x+1>=W||y+1>=H)throw Error('Outside image')
  const u=px-x,v=py-y,off=3*(x+y*W),s=3*(Math.floor(i/S)+Math.floor(j/S)*N)
  for(let c=0;c<3;c++)samples[s+c]+=((1-v)*((1-u)*data[off+c]+u*data[off+c+3])+v*((1-u)*data[off+c+3*W]+u*data[off+c+3*W+3]))/(S*S)
 }
 return samples
}
function projector(pose,face,render){
 const {width:W,height:H,mat:m}=render
 const [cx,cy,cz,a,e,h]=pose,[x,y,z,nx,nz,w,l]=face
 const ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e),ppm=H/h
 assert(nx*sa+nz*ca>.999,'The camera faces the wrong sign')
 function world(u,v){return [x+(u-.5)*w*nz,y+(.5-v)*l,z-(u-.5)*w*nx]}
 function pixel(u,v){
  const [p,q,r]=world(u,v)
  return [W/2+((p-cx)*ca-(r-cz)*sa)*ppm,H/2-((q-cy)*ce-((p-cx)*sa+(r-cz)*ca)*se)*ppm]
 }
 // Verify the camera reconstruction separately against the actual Three.js matrix.
 for(let [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
  const [p,q,r]=world(u,v),[i,j]=pixel(u,v)
  const dx=(1+p*m[0]+q*m[4]+r*m[8]+m[12])*W/2-i
  const dy=(1-p*m[1]-q*m[5]-r*m[9]-m[13])*H/2-j
  out.maxProjectionDeltaPx=Math.max(out.maxProjectionDeltaPx,Math.hypot(dx,dy))
  assert(i>0&&i<W&&j>0&&j<H,'Cropped face')
 }
 return pixel
}
function errors(test,ref,mode,grid){
 let sum=0
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let i=mode&4?y:x,j=mode&4?x:y
  if(mode&1)i=N-1-i
  if(mode&2)j=N-1-j
  const a=3*(x+N*y),b=3*(i+N*j)
  const d=(Math.abs(test[a]-ref[b])+Math.abs(test[a+1]-ref[b+1])+Math.abs(test[a+2]-ref[b+2]))/3
  sum+=d
  if(grid)grid.push(d)
 }
 return sum/(N*N)
}
function worstPatch(grid){
 const n=limit.patchCells
 let max=0
 for(let y=0;y<=N-n;y++)for(let x=0;x<=N-n;x++){
  let sum=0
  for(let j=y;j<y+n;j++)for(let i=x;i<x+n;i++)sum+=grid[i+j*N]
  max=Math.max(max,sum/(n*n))
 }
 return max
}
async function run(){
 assert.equal(poses.length,18)
 assert.equal(shop.length,18)
 assert.equal(originals.length,36)
 const refs={logo:[],food:[]}
 for(const kind of Object.keys(refs))for(let id=0;id<18;id++){
  const filename=originals[2*id+Number(kind==='food')]
  const image=get('B1/art/'+filename)
  // Preserve source orientation. Map the original in the same UV rectangle as the sign.
  const {data,info}=await sharp(image).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true})
  assert.equal(info.channels,3)
  const w=640,h=kind==='food'?480:640
  const ref=sample(data,info.width,info.height,(u,v)=>[info.width*(.5+u*(w-1))/w,info.height*(.5+v*(h-1))/h])
  refs[kind].push({ref,filename,id})
 }
 let total=0
 for(const [key,name,pose] of poses){
  const r=shop.find(q=>q.name===name)
  const shot=renders.find(q=>q.key===key)
  assert.deepEqual(shot.pose,pose)
  assert.equal(shot.a9.name,key+'-a9.jpg')
  const jpeg=get('comparisons/'+shot.a9.name)
  assert.equal(hash(jpeg),shot.a9.sha256)
  const {data,info}=await sharp(jpeg).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true})
  assert.equal(info.channels,3)
  assert.deepEqual([info.width,info.height],[shot.a9.width,shot.a9.height])
  for(const kind of Object.keys(refs)){
   const pixel=projector(pose,r[kind],shot.a9)
   const observed=sample(data,info.width,info.height,pixel)
   const grid=[],rank=[]
   for(const q of refs[kind])for(let j=0;j<modes.length;j++){
    rank.push({id:q.id,mode:j,value:errors(observed,q.ref,j,q.id===r.id&&j===0?grid:null)})
   }
   rank.sort((a,b)=>a.value-b.value)
   const actual=rank.find(q=>q.id===r.id&&q.mode===0),other=rank.find(q=>q.id!==r.id)
   const turned=rank.find(q=>q.id===r.id&&q.mode!==0),best=rank[0]
   const mae=actual.value,patch=worstPatch(grid)
   const gap=other.value-mae,tiltGap=turned.value-mae
   total+=mae;out.faces++;out.cells+=grid.length
   out.maxMeanError=Math.max(out.maxMeanError,mae)
   out.maxPatchError=Math.max(out.maxPatchError,patch)
   out.minSeparation=Math.min(out.minSeparation,gap)
   out.minOrientationGap=Math.min(out.minOrientationGap,tiltGap)
   if(best.id===r.id)out.correct++
   if(tiltGap>0)out.upright++
   const ok=mae<limit.maxFaceMae&&patch<limit.maxPatchMae
   if(ok)out.clear++
   const row={key,name,kind,filename:refs[kind][r.id].filename,nearest:refs[kind][best.id].filename,
    direction:modes[best.mode],mae:round(mae),worstPatch:round(patch),nearestOtherGap:round(gap),nearestOrientationGap:round(tiltGap),
    corners:[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>pixel(u,v).map(round)),pass:ok&&gap>0&&tiltGap>0}
   if(!row.pass)out.errors.push([key,kind,row.mae,row.worstPatch,row.nearest,row.direction])
   out.results.push(row)
  }
 }
 out.meanError=round(total/out.faces)
 out.samplesPerImage=out.cells*S*S
 out.candidateTests=out.faces*modes.length*18
 out.pass=out.errors.length===0&&out.correct===36&&out.upright===36&&out.clear===36&&out.maxProjectionDeltaPx<1e-5
 if(process.argv.includes('--write'))fs.writeFileSync(path.resolve(__dirname,'framePixels.json'),JSON.stringify(out,null,2)+'\n')
 console.log(JSON.stringify({...out,results:undefined}))
 if(!out.pass)process.exitCode=1
}
run().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(1,3));process.exitCode=1})
