// Appended inside DEPT_YARD.build. Batch geometry by material and keep
// only the availability display mutable. Mobile atlases stop at 1024 px.
API.stat.board=boardDraw(0);
const screenCV=document.createElement('canvas');
screenCV.width=screenCV.height=1024;
const screenCtx=screenCV.getContext('2d');
const panelTexture=new T.CanvasTexture(screenCV);
panelTexture.encoding=T.sRGBEncoding;
panelTexture.anisotropy=4;
const panels=Acc();
function appendBuffer(dst,src){
 for(const k of ['p','n','c','u']){
  for(const v of src[k])dst[k].push(v);
  src[k].length=0;
 }
}
function panel(src,canvas,x,y){
 screenCtx.drawImage(canvas,x,y);
 for(let i=0;i<src.u.length;i+=2){
  src.u[i]=(x+canvas.width*src.u[i])/1024;
  src.u[i+1]=1-(y+canvas.height*(1-src.u[i+1]))/1024;
 }
 appendBuffer(panels,src);
}
panel(PX,pcv,0,0);
panel(VX,vcv,0,396);
panel(BX,bcv,512,0);
const displayM=new T.MeshBasicMaterial({map:panelTexture,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
const meshes={};
function submit(k,src,mat,order=0){
 const item=meshes[k]=new T.Mesh(geo(src),mat);
 item.name='yard.'+k;
 item.matrixAutoUpdate=false;
 item.castShadow=mat===MAT.solid;
 item.receiveShadow=mat!==displayM&&mat!==MAT.lamp;
 item.renderOrder=order;
 G.add(item);
 for(const field of ['p','n','c','u'])src[field].length=0;
}
traces.rampDeck=at(SOL);
appendBuffer(SOL,RP);
appendBuffer(SOL,SOL2);
await checkpoint('yard-labels');
submit('asphalt',A.asph,MAT.asph);
submit('paving',A.pav,MAT.pav);
submit('paint',A.paint,MAT.paint,1);
submit('structure',SOL,MAT.solid);
submit('lamps',A.lamp,MAT.lamp);
submit('labels',TX,MTX,2);
submit('screens',panels,displayM,2);
// Illumination of the paving uses the true positions of all 58 lamp heads.
// A single linear 256-square light map avoids per-light shadow passes.
const lightSurfaces=[meshes.asphalt,meshes.paving,meshes.paint,meshes.labels];
{
 const dim=256,x0=200,z0=-130,rgba=new Uint8Array(dim*dim*4);
 const p=meshes.lamps.geometry.attributes.position;
 for(let i=0;i<p.count;i+=6){
  const cx=(p.getX(i)+p.getX(i+2))*.5-x0,cz=(p.getZ(i)+p.getZ(i+2))*.5-z0;
  for(let z=Math.floor(cz)-9;z<=cz+9;z++)for(let x=Math.floor(cx)-9;x<=cx+9;x++){
   const d2=(x+.5-cx)**2+(z+.5-cz)**2;
   if(d2>=81)continue;
   const f=(1-d2/81)**3,j=4*(x+z*dim);
   rgba[j]=Math.min(255,rgba[j]+175*f);
   rgba[j+1]=Math.min(255,rgba[j+1]+134*f);
   rgba[j+2]=Math.min(255,rgba[j+2]+85*f);
   rgba[j+3]=255;
  }
 }
 const pools=new T.DataTexture(rgba,dim,dim,T.RGBAFormat);
 pools.magFilter=pools.minFilter=T.LinearFilter;
 pools.needsUpdate=true;
 for(const o of lightSurfaces){
  const pos=o.geometry.attributes.position,uv2=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){
   uv2[2*i]=(pos.getX(i)-x0)/dim;
   uv2[2*i+1]=(pos.getZ(i)-z0)/dim;
  }
  o.geometry.setAttribute('uv2',new T.BufferAttribute(uv2,2));
  o.material.lightMap=pools;
  o.material.lightMapIntensity=0;
 }
 // Darkening down the cut and at the feet of posts adds contact in shade.
 const {position,normal,color}=meshes.structure.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const y=position.getY(i);
  const f=y<0?Math.max(.31,1+y*.18):1-(1-Math.abs(normal.getY(i)))*Math.max(0,.92-y)*.2;
  color.setXYZ(i,color.getX(i)*f,color.getY(i)*f,color.getZ(i)*f);
 }
}
API.setB5=function(free,mid=b4Open,top=b3Open,valet=b2Open){
 if(!Number.isInteger(free)||free<0||free>260)throw new Error('Invalid B5 vacancy '+free);
 if(!Number.isInteger(mid)||mid<0||mid>264||!Number.isInteger(top)||top<0||top>347)throw Error('Invalid parking vacancy')
 if(!Number.isInteger(valet)||valet<0||valet>139)throw Error('Invalid B2 vacancy '+valet)
 if(free===b5Open&&mid===b4Open&&top===b3Open&&valet===b2Open)return false;
 b4Open=mid;b3Open=top;b2Open=valet;
 b5Open=free;
 API.stat.board=boardDraw(0);
 screenCtx.drawImage(bcv,512,0);
 panelTexture.needsUpdate=true;
 return true;
};
API.root=G;
API.night=n=>{
 MAT.lamp.emissiveIntensity=1.6*n;
 for(const o of lightSurfaces)o.material.lightMapIntensity=1.9*n;
};
API.records=records;
API.labels={SIGNS,BOARD,RSG,VAC};
// Compare the actual Three attributes with source coordinates. Tolerances
// are smaller than a millimetre but permit Float32 rounding in world space.
API.audit=function(full=false){
 const errors=[];
 const check=(ok,tag)=>{if(!ok)errors.push(tag)};
 const near=(a,b,e=.0001)=>Math.abs(a-b)<e;
 const eq=(a,b)=>{
  if(a===b)return true;
  if(typeof a==='number'&&typeof b==='number')return near(a,b,1e-8);
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const kk=Object.keys(a);
  return kk.length===Object.keys(b).length&&kk.every(k=>Object.hasOwn(b,k)&&eq(a[k],b[k]));
 };
 const json=W.YARD_JSON||{};
 const source=json.L||json;
 const checked=Object.keys(source).filter(k=>k in L&&typeof L[k]!=='function');
 check(checked.length===34&&Object.keys(source).length===34,'야외 원본 누락');
 for(const key of checked){
  // R19 retains each direction and length but centres it in its half-lane.
  if(key==='ARROWS'){
    const kept=[1,4,6,7,8,9,10,11,12,13,14,15,17,18,20,21,22,23,24,25,26,27]
    check(source.ARROWS.length===28&&kept.every((k,i)=>eq(source.ARROWS[k].slice(2),L.ARROWS[i].slice(2))),'야외 차로 방향·길이 원본')
    continue;
  }
  const expect=key==='KIOSK'?[[272.27,18.49,-0.757,0.652],...source.KIOSK.slice(1)]:source[key];
  check(eq(expect,L[key]),'야외 좌표 '+key);
 }
 check(eq(source.KIOSK[0],[263.25,-2.5,-1,0])&&Math.hypot(L.KIOSK[0][0]-264.21,L.KIOSK[0][1]+2.18)>4.85,'서측 유리 앞 정산기 여유');
 const count=API.count();
 check(eq(count.stalls,{손님:{n:120,경차:12,장애인:4,전기차:6},직원:{n:128,경차:13,장애인:4,전기차:6}}),'야외 주차 종류');
 const zones=[
  STALLS.filter(s=>s.who==='손님'&&inDeck(s)).length,
  STALLS.filter(s=>s.who==='손님'&&!inDeck(s)).length,
  STALLS.filter(s=>s.who==='직원').length
 ];
 check(eq(zones,[80,40,128]),'야외 주차 위치');
 check(count.gates===3&&count.chargers===12&&count.kiosks===2&&count.lamps===40&&count.bollards===184&&count.cctv===22,'야외 설비 개수');
 check(count.tris===37491&&count.calls===7,'야외 메시 누락 또는 추가');
 check(API.stat.doorTrees===0,'문 앞 식재');
 check(eq(API.stat.slab,{rects:30,polys:785,curbs:484}),'야외 보도 형상');
 const paint=L.paintCheck(),barCounts=[0,0,0];
 const geoErrors=[...paint.bad,...L.xwalkCheck(),...L.layoutCheck(),...L.doorClear(),...L.doorCheck().filter(i=>!i.ok).map(i=>'보도 폭 '+i.x+','+i.z)];
 if(full)geoErrors.push(...L.slabCheck(API.bld).bad);
 errors.push(...geoErrors);
 const fields=k=>meshes[k].geometry.attributes;
 function bounds(k,index,n=6,field='position'){
  const p=fields(k)[field],lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
  for(let i=index;i<index+n;i++)for(let j=0;j<p.itemSize;j++){
   const a=p.array[i*p.itemSize+j];
   lo[j]=Math.min(lo[j],a);hi[j]=Math.max(hi[j],a);
  }
  return {x0:lo[0],x1:hi[0],y0:lo[1],y1:hi[1],z0:lo[2],z1:hi[2],
    x:(lo[0]+hi[0])/2,y:(lo[1]+hi[1])/2,z:(lo[2]+hi[2])/2,
    w:hi[0]-lo[0],h:hi[1]-lo[1],d:hi[2]-lo[2]};
 }
 const rect=(b,r)=>['x0','x1','z0','z1'].every(k=>near(b[k],r[k]));
 const centre=(b,x,z)=>near(b.x,x)&&near(b.z,z);
 for(const [idx,p] of traces.bars){
  const b=bounds('paint',p),axis=xwAxis(XWALKS[idx]),j=barCounts[idx]++;
  const expected=xwBars(XWALKS[idx])[j];
  check(expected&&rect(b,expected)&&near(b.y,YD)&&
    (axis==='x'?near(b.w,.5)&&b.d>b.w:near(b.d,.5)&&b.w>b.d),'횡단보도 흰 줄 '+idx+'/'+j);
 }
 check(eq(barCounts,[7,6,6]),'횡단보도 줄 개수');
 const dashes=L.dashSegs();
 check(dashes.length===50&&paint.n===85&&ARROWS.length===22,'야외 표시 개수');
 dashes.forEach((r,i)=>check(rect(bounds('paint',traces.dashes+i*6),r),'차로 점선 '+i));
 const markBounds=[],seenFlow19=new Set();
 marks19.forEach(([cx,cz,ux,uz,len],i)=>{
  const k=i===ARROWS.length?traces.staff:traces.arrows+9*i;
  const p=fields('paint').position;
  let tip=false;
  for(let j=k+6;j<k+9;j++)tip=tip||near(p.getX(j),cx+ux*len/2)&&near(p.getZ(j),cz+uz*len/2);
  check(tip,'화살표 끝 '+i);
  const b=bounds('paint',k,9),[id,,,,,cut]=flow19[i],r=LANES[id],a=uz?b.x0:b.z0,c=uz?b.x1:b.z1;
  let lo=uz?r.x0:r.z0,hi=uz?r.x1:r.z1;
  if(id<10){if(uz<0||ux>0)lo=(lo+hi)/2;else hi=(lo+hi)/2}
  check(near((a+c)/2,(lo+hi)/2)&&a>lo&&c<hi,'화살표 차로 중앙 '+i);
  const key=[id,ux,uz,cut!==undefined&&(uz?cz:cx)>cut].join('/');
  check(!seenFlow19.has(key),'구간 중복 '+key);seenFlow19.add(key);
  const ov=r=>r.x0<b.x1&&b.x0<r.x1&&r.z0<b.z1&&b.z0<r.z1;
  check(!WALKS.some(ov)&&!XWALKS.some(([x0,x1,z0,z1])=>ov({x0,x1,z0,z1})),'화살표 보행로 '+i);
  markBounds.push(b);
 });
 for(let i=0;i<STALLS.length;i++){
  const s=STALLS[i],[index,stop]=traces.stalls[i];
  const begin=index+(s.t==='전기차'?6:0);
  const b=bounds('paint',begin,18);
  const lines=s.hx?{x0:s.x0,x1:s.x1,z0:s.z0-.06,z1:s.z1+.06}:{x0:s.x0-.06,x1:s.x1+.06,z0:s.z0,z1:s.z1};
  check(rect(b,lines),'주차 구획선 '+i);
  const c=col(s.t==='장애인'?COL.blue:s.t==='경차'?'#7fb2e5':COL.line);
  const rgb=fields('paint').color;
  check(near(rgb.getX(begin),c.r)&&near(rgb.getY(begin),c.g)&&near(rgb.getZ(begin),c.b),'주차선 색 '+i);
  if(s.t==='전기차'){
   const green=bounds('paint',index);
   check(rect(green,{x0:s.x0+.08,x1:s.x1-.08,z0:s.z0+.08,z1:s.z1-.08})&&near(rgb.getY(index),col('#4f9a6c').g),'충전 칸 '+i);
  }
  const bumper=bounds('structure',stop);
  check(centre(bumper,s.cx+s.hx*(SDP/2-.75),s.cz+s.hz*(SDP/2-.75))&&near(bumper.y,Y0+.1),'멈춤턱 '+i);
 }
 const fixtures={
  gates:GATES.map(g=>[g.x,g.z]),bollards:BOLLS,kiosks:KIOSK,lights:LAMPS,
  chargers:STALLS.filter(s=>s.t==='전기차').map(s=>[s.cx+s.hx*(SDP/2+.35),s.cz+s.hz*(SDP/2+.35)])
 };
 for(const [tag,locs] of Object.entries(fixtures)){
  check(traces[tag].length===locs.length,'설비 수 '+tag);
  locs.forEach(([x,z],i)=>check(centre(bounds('structure',traces[tag][i],tag==='lights'||tag==='bollards'?72:6),x,z),tag+' 위치 '+i));
 }
 check(SIGNS.length===25&&BOARD.length===60&&RSG.length===3&&VAC.length===2,'야외 표지 수');
 check(fields('labels').position.count===6*(SIGNS.length+BOARD.length)&&fields('screens').position.count===60,'야외 표지 면');
 for(let i=0;i<SIGNS.length+BOARD.length;i++){
  const standing=i<SIGNS.length;
  const [x,z,ux,uz,w,h,base,kind]=standing?SIGNS[i]:BOARD[i-SIGNS.length];
  const b=bounds('labels',6*i);
  const cell=KEYS.indexOf(standing?kind:base);
  const uv=bounds('labels',6*i,6,'uv');
  check(cell>=0&&near(uv.x,(cell%4+.5)/4)&&near(uv.y,1-(Math.floor(cell/4)+.5)/4),'표지 UV '+i);
  check(centre(b,x,z)&&(standing?
    near(b.y0,base)&&near(b.h,h)&&near(Math.hypot(b.w,b.d),w):
    near(b.w,Math.abs(uz)*w+Math.abs(ux)*h)&&near(b.d,Math.abs(ux)*w+Math.abs(uz)*h)&&near(b.y,YD+.002)),'야외 표지 위치 '+i);
  if(!standing)markBounds.push(b);
 }
 for(let i=0;i<3;i++){
  const [x0,z0,x1,z1,nx,nz]=RSG[i];
  for(let j=0;j<2;j++){
   const q=(i*2+j)*6,b=bounds('screens',q),n=fields('screens').normal;
   const d=j?-1:1;
   check(centre(b,(x0+x1)/2+d*nx*.075,(z0+z1)/2+d*nz*.075)&&
      near(n.getX(q),nx*d)&&near(n.getZ(q),nz*d)&&near(b.h,.85)&&near(Math.hypot(b.w,b.d),3.4),'램프 양면 '+i+'/'+j);
  }
 }
 const expected={
  atlas:['P','주차장 입구','주차 요금 안내','최초 30분','무료','10분당','1,000원','구매 고객','2시간 무료','1일 최대','30,000원','출구에서 차량번호로 자동 정산','10','직원 전용','장애인 전용','전기차','경차','직원 전용','천 천 히','어서 오세요','12가 3456','입차 시간 기록됨','주차 정산','차량번호 4자리','카드','영수증','사전 무인 정산','PRE-PAY'],
  vacancy:['야외 주차','80면','80','야외 주차','40면','40'],
  ramp:['들어가는 곳','IN','나가는 곳','OUT','직원 전용','STAFF ONLY'],
  guide:['P','주차 안내','PARKING · 층별 남은 칸','B2','발렛',b2Open?String(b2Open):'FULL','B3',b3Open?String(b3Open):'FULL','B4',b4Open?String(b4Open):'FULL','B5',b5Open?String(b5Open):'FULL','P','직원 주차','STAFF PARKING','B1','직원','99']
 };
 for(const key of Object.keys(expected))check(eq(records[key],expected[key]),'야외 문구 '+key);
 check(API.stat.board[0]===b2Open&&API.stat.board[1]===b3Open&&API.stat.board[2]===b4Open&&API.stat.board[3]===b5Open,'지하 2~5층 빈칸 안내판');
 for(const [idx,p] of traces.bars)markBounds.push(bounds('paint',p));
 for(let i=0;i<dashes.length;i++)markBounds.push(bounds('paint',traces.dashes+6*i));
 markBounds.push(...GRATES);
 for(let i=0;i<GATES.length;i++)markBounds.push(bounds('structure',traces.gates[i]));
 const overlap=[];
 for(let i=0;i<markBounds.length;i++)for(let j=0;j<i;j++){
  const a=markBounds[i],b=markBounds[j];
  if(a.x0<b.x1-.0001&&a.x1>b.x0+.0001&&a.z0<b.z1-.0001&&a.z1>b.z0+.0001)overlap.push([i,j]);
 }
 check(!overlap.length,'표시 겹침 '+JSON.stringify(overlap.slice(0,4)));
 const boards=[
  [262.6,72.27,1.4,.62],[344.4,72.27,1.4,.62],
  [236.95-.095,-78.6,1.9,1.9],[379.4,63.6+.095,1.3,.49]
 ];
 boards.forEach(([x,z,w,h],i)=>{
  const b=bounds('screens',(6+i)*6);
  check(centre(b,x,z)&&near(b.h,h)&&near(Math.hypot(b.w,b.d),w),'빈칸 안내판 '+i);
 });
 let rayTests=0;
 if(full){
  G.updateMatrixWorld(true);
  const down=new T.Vector3(0,-1,0),ray=new T.Raycaster();
  for(const [x,z,dx,dz,depth] of [[240.5,-85,35,0,3.9],[248.9,73,0,-33,3.9],[374.8,68.7,-24.8,0,2.75]]){
   for(const f of [.21,.53,.93]){
    ray.set(new T.Vector3(x+dx*f,2,z+dz*f),down);
    const hit=ray.intersectObject(G,true)[0];
    check(hit&&near(hit.point.y,Y0-depth*f,.001),'경사로 깊이 '+x+'/'+f);
    rayTests++;
   }
  }
 }
 return {errors,counts:count,sourceKeys:checked,zones,barCounts,dashes:dashes.length,
  arrows:ARROWS.length,staffApronArrow:1,paintBoxes:paint.n,actualBoxes:markBounds.length,
  overlap,geometryIssues:geoErrors,rayTests,signs:SIGNS.length,floor:BOARD.length,rampFaces:RSG.length*2,
  boards:VAC.length+2,b5Open,letters:records};
};
