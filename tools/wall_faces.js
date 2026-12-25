// 지금 화면에 그려진 세로면을 높이마다 잘라 [x,z,X,Z,높이번호,벽 낮추기 값,물체 번호,nx,nz,아래,위,재질값]으로 뽑는다.
// 쓰는 곳: tools/wall_joint_check.py --seam (벽 틈 검사). 매장 판은 화면에 든 것만 목록에 있어, 화면 밖 자르기를 끄고 가까이(16) 둔 채 네 방향에서 부름.
([base,heights,az])=>{// az = 지금 보는 방위. 그 카메라 쪽을 보는 면만(화면 밖을 보는 면은 목록에서 빠져 있어, 네 방향에서 불러 모음. 방향마다 45도씩 맡음)
 const fx=Math.sin(az),fz=Math.cos(az)
 const T=THREE,out=[],names=[],v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],M=new T.Matrix4(),I=new T.Matrix4()
 const C=B5.C||B5
 const vis=o=>{while(o){if(!o.visible)return false;o=o.parent}return true}
 const basement=/^B/.test(B5.level);let inB=false;const seen=new Set()
 const world=(typeof S!=='undefined')?S:C.scene
 world.updateMatrixWorld(true);C.scene&&C.scene.updateMatrixWorld(true)
 const use=o=>{
  if(!o.isMesh||seen.has(o)||o.isSkinnedMesh||!vis(o))return;seen.add(o)
  const g=o.geometry,p=g?.attributes?.position;if(!p)return
  const m0=[].concat(o.material)[0]||{},f=g.attributes.fvw,id=names.length
  let inC=false;for(let q=o;q;q=q.parent)if(q===C.scene)inC=true
  const tone=g.attributes.tone8||g.attributes.tone10||g.attributes.tone||null
  if(inB)inC=true;names.push([o.name||'',m0.name||'',m0.type||'',m0.side??0,!!m0.transparent,+(m0.opacity??1),inC?1:0,m0.color?m0.color.getHexString():'',f?1:0,Object.keys(o.userData).slice(0,8).join(',')])
  const n=o.isInstancedMesh?o.count:1,ix=/^dept_B/.test(o.parent?.name)&&p.count%3===0?null/* 지하 2~5층은 목록이 화면에 든 것만이라 꼭짓점을 그대로 읽음 */:g.index?.array,N=ix?ix.length:p.count
  for(let k=0;k<n;k++){
   M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,I);M.multiply(I)}
   for(let i=0;i+2<N;i+=3){
    let a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2
    v[0].fromBufferAttribute(p,a).applyMatrix4(M);v[1].fromBufferAttribute(p,b).applyMatrix4(M);v[2].fromBufferAttribute(p,c).applyMatrix4(M)
    const y0=Math.min(v[0].y,v[1].y,v[2].y),y1=Math.max(v[0].y,v[1].y,v[2].y)
    if(y1-y0<.45||y1<base+.2||y0>base+3.5)continue
    const e1x=v[1].x-v[0].x,e1y=v[1].y-v[0].y,e1z=v[1].z-v[0].z,e2x=v[2].x-v[0].x,e2y=v[2].y-v[0].y,e2z=v[2].z-v[0].z
    let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x,L=Math.hypot(nx,ny,nz);if(L<1e-9||Math.abs(ny/L)>.3)continue
    let cs=(nx*fx+nz*fz)/Math.hypot(nx,nz);if(basement)cs=Math.abs(cs)/* 지하층은 면 앞뒤가 뒤집힌 것이 섞임 */;if(az!=null&&cs<.7)continue
    let F=f?(f.isInstancedBufferAttribute?f.getX(k):f.getX(a)):0
    let al=tone?(tone.isInstancedBufferAttribute?tone.getW(k):tone.getW(a)):0
    for(let h=0;h<heights.length;h++){
     const y=base+heights[h];if(y<y0||y>y1)continue;const q=[]
     for(let e=0;e<3;e++){const A=v[e],B=v[(e+1)%3];if((A.y-y)*(B.y-y)<0||(A.y===y&&B.y!==y)){const t=(y-A.y)/(B.y-A.y);q.push(A.x+t*(B.x-A.x),A.z+t*(B.z-A.z))}}
     if(q.length<4)continue
     out.push([+q[0].toFixed(4),+q[1].toFixed(4),+q[2].toFixed(4),+q[3].toFixed(4),h,F,id,+(nx/L).toFixed(3),+(nz/L).toFixed(3),+(y0-base).toFixed(3),+(y1-base).toFixed(3),+(al??0).toFixed(3)])
    }}}}
 if(/^B/.test(B5.level)){// 지하층은 제 그림판을 따로 가짐: 그릴 때 넘기는 장면을 받아 씀
  const got=new Set(),old=R.render;R.render=function(q,c){got.add(q);return old.call(this,q,c)}
  try{dirty=true;const p=[...readPose()];p[3]+=.004;setPose(p)/* 자리가 그대로면 움직이는 것만 다시 그려 빠짐 */;B5.pose(readPose());B5.render(b5Time)}finally{R.render=old}
  for(const q of got)if(q!==world&&q.isScene){q.updateMatrixWorld(true);q.traverse(o=>{inB=true;use(o)})}
 }else{world.traverse(use);C.scene&&C.scene.traverse(use)}
 return JSON.stringify({names,out})}
