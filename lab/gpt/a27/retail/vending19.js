// B1. The team artwork covers exactly the lit product window. Model the controls and chute below it.
window.Vending19=(S,rows)=>{
 if(!rows?.length)return
 const T=THREE,matrix=new T.Object3D(),box=new T.BoxGeometry(),batch=[],P=window.R19Art
 let glass=[]
 for(const [x,z,nx,nz,i] of rows){
  const yaw=Math.atan2(nx,nz)
  const b=(u,y,d,w,h,l,c)=>batch.push([x+nx*d+nz*u,y,z+nz*d-nx*u,yaw,w,h,l,c])
  const coffee=i===1,snack=i===2,k='공용_자판기_'+['음료','커피','스낵'][i]
  b(0,.93,.831,.995,1.837,.058,coffee?0xd9c6ab:snack?0x343339:0xdae0e1)
  b(0,.08,.847,.935,.115,.060,0x22262b)
  const h=coffee?1.493:1.339
  glass.push(P.plane(S,k,x+nx*.864,1.778-h/2,z+nz*.864,h/1.5,h,yaw))
  for(const j of [-1,1])b(j*.484,.967,.866,.021,1.681,.024,0x8c8b85)
  b(0,1.797,.864,.922,.018,.018,0xf8faf4)
  if(coffee){b(0,.454,.869,.226,.012,.021,0x9d896c);continue}
  b(-.092,.29,.87,.621,.222,.026,0x616a72)
  b(-.092,.295,.886,.583,.165,.019,0x171621)
  b(-.092,.337,.9,.571,.061,.016,0x30373c)
  b(-.092,.211,.898,.588,.012,.051,0xb9ad98)
  b(.341,.292,.883,.179,.253,.05,0x212831)
  b(.341,.355,.912,.124,.065,.013,0x7099a2)
  for(let j=0;j<3;j++)b(.30+j*.04,.287,.919,.023,.019,.012,0xc4c6ad)
  b(.341,.237,.912,.13,.018,.013,0x060709)
  for(let j=0;j<7;j++)b(-.388+j*.126,.446,.875,.052,.014,.013,0xadcfbc)
 }
 const mat=new T.MeshBasicMaterial(),m=new T.InstancedMesh(box,mat,batch.length)
 for(let i=0;i<batch.length;i++){
  let [x,y,z,a,w,h,d,c]=batch[i]
  matrix.position.set(x,y,z);matrix.rotation.y=a;matrix.scale.set(w,h,d);matrix.updateMatrix()
  m.setMatrixAt(i,matrix.matrix);m.setColorAt(i,new T.Color(c))
 }
 m.name='B1 vending frames';m.frustumCulled=false;S.add(m)
 window.vendingQA={count:rows.length,rows,controls:batch.length}
}
