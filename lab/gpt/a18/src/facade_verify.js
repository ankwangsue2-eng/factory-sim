// Debug-only checks on actual render buffers. Restrict the lookup to requested
// vertices instead of retaining a string key for every mannequin triangle.
function sampleVertices(mesh,points,errors,label){
  const pos=mesh.geometry.attributes.position.array,byHeight=new Map();
  for(let i=0;i<points.length;i++){
    const y=Math.round(points[i][1]*1000);
    if(!byHeight.has(y))byHeight.set(y,[]);
    byHeight.get(y).push(i)
  }
  const found=new Uint8Array(points.length);
  let count=0;
  for(let j=0;j<pos.length&&count<points.length;j+=3){
    const candidates=byHeight.get(Math.round(pos[j+1]*1000));
    if(!candidates)continue;
    for(const k of candidates)if(!found[k]){
      const [x,y,z]=points[k];
      if(Math.abs(x-pos[j])<.000025&&Math.abs(y-pos[j+1])<.000025&&Math.abs(z-pos[j+2])<.000025){
        found[k]=1;count++
      }
    }
  }
  if(count!==points.length)errors.push(label+' vertices '+count+'/'+points.length);
  return count
}

function checkStorefronts(errors,target){
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const spec=window.FACADE_JSON;
  if(!same(spec.SHOP_DOOR.rows,SHOP_DOOR))errors.push('SHOP_DOOR X/Z/width/type');
  if(!same(spec.SHOP_WIN.rows,SHOP_WIN))errors.push('SHOP_WIN X/Z');
  const dims=spec.door_dims;
  if(!same([DOOR_FY,DOOR_GW/2,DOOR_GH,DOOR_DH,DOOR_D,DOOR_XH],
    [dims.FY,dims.glass_extra_side,dims.glass_hole_h,dims.door_h,dims.vestibule_depth,dims.steel_h]))errors.push('door_dims');
  const south=ringS(...SIM2D(300,30))-14;
  const placements=[[ringS(...SIM2D(264,-42)),57,20],[ringS(...SIM2D(336,-42)),57,20],[south,9.2,10]];
  if(trace.logos.length!==3||trace.logos.some(({s,y,w},i)=>Math.abs(s-placements[i][0])>.001||y!==placements[i][1]||w!==placements[i][2]))errors.push('AN’S coordinates');
  if(faceLogo.naturalWidth!==1024||faceLogo.naturalHeight!==512||![logoTex,logoLit].includes(target(FMAT.logo).material.map))errors.push('AN’S image');
  const points=[],metal=[],lining=[],canopy=[],exit=[],lights=[];
  let guests=0,service=0,steel=0;
  for(const [i,[a,b]] of winS().entries()){
    if(Math.abs(b-a-ANS_BAYS14[i].w)>.001)errors.push("bay "+i);
    for(const t of [a,b])for(const y of [.5,5.2]){
      points.push(dP(t,-.03,y));lining.push(dP(t,ANS_BAYS14[i].depth,y))
    }
  }
  const panel=(s,t,d)=>{
    for(const a of [s+.03,t-.03])for(const y of [.35,2.77])points.push(dP(a,d,y))
  };
  for(const {s0,s1,m,w,k,top} of doorS()){
    if(k==='g'){
      if(w===2.4)service++;
      else if(w===3.6||w===4.8)guests++;
      else errors.push('glass door width');
      if(top!==3.2)errors.push('glass door head');
      // Both sides of the vestibule, two sliders and two fixed sidelights.
      for(const d of [.2,2]){
        panel(s0+.08,m-w/2,d);panel(m-w/2,m,d+.07);
        panel(m,m+w/2,d+.07);panel(m+w/2,s1-.08,d)
      }
      for(const t of [s0-.95,s1+.95])for(const y of [3.65,3.85])canopy.push(dP(t,-1.6,y));
      for(const d of [-.75,-1.25])for(const t of [s0,s1])lights.push(dP(t,d-.06,3.645));
    }else{
      steel++;
      if(k!=='x'||w!==1.8||top!==2.4)errors.push('steel door dimensions');
      for(const t of [s0+.06,m-.005,m+.005,s1-.06])for(const y of [.3,2.34])metal.push(dP(t,.12,y));
      for(const t of [m-.18,m+.18])for(const y of [2.52,2.65])exit.push(dP(t,-.04,y))
    }
  }
  if(guests!==4||service!==2||steel!==7||SHOP_DOOR.length!==13)errors.push('door types');
  if(!same([WIN_W,WIN_D,WIN_Y0,WIN_Y1],[6,1.2,.5,5.2]))errors.push('case size');
  const box=target(FMAT.box);
  const corners={
    glass:sampleVertices(target(FMAT.glass),points,errors,'shop glass'),
    cases:sampleVertices(box,lining,errors,'display back'),
    steel:sampleVertices(box,metal,errors,'fire doors'),
    exits:sampleVertices(box,exit,errors,'exit lamps'),
    canopies:sampleVertices(box,canopy,errors,'canopies'),
    lamps:sampleVertices(target(FMAT.lamp),lights,errors,'canopy lights')
  };
  return {guests,service,steel,corners}
}

function checkBillboard(errors,target){
  const spec=window.FACADE_JSON.billboard;
  const reference=spec.text_on_image;
  const text=ink.map(row=>row.text);
  if(reference.length!==6||text.length!==6||text.some((t,i)=>t!==reference[i]||ink[i].y!==[170,290,348,582,616,736][i]))errors.push('poster text');
  if(!spec.image.split(' ')[0].endsWith('/assets/img/onyvere_billboard.jpg'))errors.push('poster source');
  const image=target(FMAT.poster).material.map.image,src=onyvereImage.src;
  const bytes=src.startsWith('data:')?atob(src.split(',')[1]):'';
  let fnv=2166136261;
  for(let i=0;i<bytes.length;i++)fnv=Math.imul(fnv^bytes.charCodeAt(i),16777619)>>>0;
  if(!bytes.length||bytes.length!==artBytes||fnv!==artHash||onyvereImage.naturalWidth!==900||onyvereImage.naturalHeight!==683)errors.push('ONYVÈRE JPEG bytes');
  if(image!==posterCv||image.width!==1024||image.height!==786)errors.push('poster canvas');
  // A sparse sample in the unlettered bottle area verifies the actual texture
  // against the decoded source on this device, including its native resampling.
  const crop=document.createElement('canvas');crop.width=220;crop.height=240;
  const ctx=crop.getContext('2d');
  ctx.drawImage(onyvereImage,-680,-290,1024,786);
  const expected=ctx.getImageData(0,0,220,240).data;
  const observed=image.getContext('2d').getImageData(680,290,220,240).data;
  let samples=0,delta=0,mismatch=0;
  for(let y=3;y<240;y+=7)for(let x=3;x<220;x+=7){
    const idx=(y*220+x)*4;
    for(let k=0;k<3;k++)delta+=Math.abs(expected[idx+k]-observed[idx+k]);
    if(Math.max(...[0,1,2].map(k=>Math.abs(expected[idx+k]-observed[idx+k])))>8)mismatch++;
    samples++
  }
  if(mismatch>samples*.015||delta>samples*5)errors.push('poster image pixels');
  const frame=[],lamps=[];
  for(const t of [160.05,160.5,192,192.45])for(const y of [5.85,30.65])frame.push(dP(t,-.5,y));
  let lights=0;
  for(let s=162;s<191;s+=3){
    lights++;
    for(const side of [-1,1]){
      lamps.push(dP(s+side*.05,-1.75,30.83),dP(s+side*.22,-2.05,30.95),dP(s+side*.18,-2,30.65))
    }
  }
  const box=target(FMAT.box);
  const frameCorners=sampleVertices(box,frame,errors,'ad frame');
  const lampCorners=sampleVertices(box,lamps,errors,'ad floodlights');
  return {text,lights,frameCorners,lampCorners,file:'onyvere_billboard.jpg',bytes:bytes.length,sha256:artSHA,
    fnv1a:fnv.toString(16),samples,mismatch,meanChannelDelta:+(delta/(3*samples)).toFixed(3)}
}
