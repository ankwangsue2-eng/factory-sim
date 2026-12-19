// prodkit.js — 상품·진열장 부품 공장 (p80 시범). three.js r147 전용. API: prodkit_API.md
// 상품을 하나씩 모델로 만들지 않고 "모양 틀 + 숫자표"를 InstancedMesh로 찍어 낸다(남산 방식).
(function(){
'use strict'
function create(T,opt={}){
 let seed=(opt.seed||9)>>>0||9
 const rand=()=>((seed=Math.imul(seed^seed>>>15,2246822507)+0x6d2b79f5>>>0)/4294967296)
 const geos=new Map(),mats=new Map(),atlases=new Map(),owned=new Set()

 // ---------- 기본 도형 ----------
 function lathe(profile,seg){
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(Math.max(r,1e-4),y)),seg)
  g.rotateY(Math.PI/seg) // 이음선을 뒤로
  return g
 }
 function frontPanel(){const g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);return g}
 const BUILD={
  box:l=>{const g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);return g},
  
  // 와인병(보르도형 750 mL, 실제 m 단위: 높이 0.30, 지름 0.075) — 유리는 캡 아래까지
  wineGlass:l=>l===0?lathe([[.0375,0],[.0375,.188],[.0335,.207],[.0215,.226],[.0152,.240],[.0146,.250]],6)
             :l===1?lathe([[.0375,0],[.0375,.19],[.0146,.25]],4)
             :(()=>{const g=new T.CylinderGeometry(.03,.0375,.25,4,1,true);g.rotateY(Math.PI/4);g.translate(0,.125,0);return g})(),
  wineCap:l=>l===0?lathe([[.0158,.244],[.0158,.297],[0,.300]],4):null,
  wineLabel:l=>l===2?null:(()=>{const g=new T.CylinderGeometry(.0381,.0381,.092,l?1:4,1,true,l?-.6:-1.15,l?1.2:2.3);g.translate(0,.098,0);return g})(),
  cyl:l=>{const g=new T.CylinderGeometry(.5,.5,1,l===0?12:l===1?8:4,1);g.translate(0,.5,0);return g},
  tube:l=>l===2?BUILD.box(2):(()=>{ // 화장품 튜브: 아래 납작 띠(크림프), 위로 둥글게, 캡은 따로
   const s=l===0?10:6,g=new T.CylinderGeometry(.5,.5,1,s,l===0?4:1,false)
   const p=g.attributes.position
   for(let k=0;k<p.count;k++){const y=p.getY(k)+.5;const f=Math.min(1,(1-y)*1.6);p.setZ(k,p.getZ(k)*(.16+.84*f))}
   g.translate(0,.5,0);g.computeVertexNormals();return g})(),
  panel:l=>frontPanel(),
  boxC:l=>new T.BoxGeometry(1,1,1),
 }
 // 상자 여러 개를 한 모양으로 합침(팔레트처럼 부품 많은 물건 = 그리기 1번). list: [cx,cy,cz,sx,sy,sz]
 function mergeBoxes(list){
  const P=[],N=[],U=[]
  for(const [cx,cy,cz,sx,sy,sz] of list){
   const b=new T.BoxGeometry(sx,sy,sz).toNonIndexed();b.translate(cx,cy,cz)
   P.push(...b.attributes.position.array);N.push(...b.attributes.normal.array);U.push(...b.attributes.uv.array);b.dispose()
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  return g
 }
 function define(name,builder){BUILD[name]=builder}
 function geo(name,lod){
  const k=name+'@'+lod
  if(!geos.has(k)){const g=BUILD[name](lod);if(g){g.computeBoundingBox();owned.add(g)}geos.set(k,g)}
  return geos.get(k)
 }

 // ---------- 재질 ----------
 const MATS={
  glass:()=>new T.MeshPhongMaterial({color:0xffffff,specular:0x9a9a9a,shininess:220}), // 작은 반짝임 = 좁고 센 하이라이트
  foil:()=>new T.MeshPhongMaterial({color:0xffffff,specular:0x555555,shininess:55}),
  matte:()=>new T.MeshLambertMaterial({color:0xffffff}),
  satin:()=>new T.MeshPhongMaterial({color:0xffffff,specular:0x2a2a2a,shininess:25}),
  gloss:()=>new T.MeshPhongMaterial({color:0xffffff,specular:0x777777,shininess:110}),
  metal:()=>new T.MeshPhongMaterial({color:0xffffff,specular:0x9a9a9a,shininess:70}),
  glow:()=>new T.MeshBasicMaterial({color:0xffffff}),
  mirror:()=>new T.MeshPhongMaterial({color:0xffffff,specular:0xeeeeee,shininess:160}),
  upright:()=>{ // 랙 기둥: 파란 칠 + 위아래로 이어진 구멍 줄(캔버스, 세로 반복)
   const cv=document.createElement('canvas');cv.width=32;cv.height=64;const g=cv.getContext('2d',{willReadFrequently:true})
   g.fillStyle='#ffffff';g.fillRect(0,0,32,64);g.fillStyle='#1a1d22'
   for(const x of [7,21]){g.fillRect(x,10,5,16);g.fillRect(x,42,5,16)}
   const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,70);t.encoding=T.sRGBEncoding;owned.add(t)
   return new T.MeshPhongMaterial({color:0xffffff,map:t,specular:0x333333,shininess:30})},
  film:()=>new T.MeshPhongMaterial({color:0xffffff,specular:0xffffff,shininess:120,transparent:true,opacity:.38,depthWrite:false}), // 랩 감은 팔레트
 }
 function mat(name,atlasName){
  const k=name+'|'+(atlasName||'')
  if(mats.has(k))return mats.get(k)
  const m=MATS[name]();m.name='p80_'+k;m.shadowSide=null
  if(atlasName){
   const A=atlases.get(atlasName);m.map=A.tex
   const cols=A.cols,rows=A.rows
   m.onBeforeCompile=s=>{
    s.vertexShader='attribute float aSlot;\n'+s.vertexShader.replace('#include <uv_vertex>',
     `#include <uv_vertex>
     #ifdef USE_UV
      { float c=mod(aSlot,${cols}.0), r=floor(aSlot/${cols}.0);
        vUv=vec2((c+vUv.x)/${cols}.0, 1.0-(r+1.0-vUv.y)/${rows}.0); }
     #endif`)
   }
   m.customProgramCacheKey=()=>'p80slot'+cols+'x'+rows
  }
  owned.add(m);mats.set(k,m);return m
 }

 // ---------- 라벨 아틀라스(가짜 영어 이름, 캔버스) ----------
 function atlas(name,cells,style={}){
  const cols=style.cols||8,rows=style.rows||4,W=style.w||1024,H=style.h||512
  const cv=document.createElement('canvas');cv.width=W;cv.height=H
  const g=cv.getContext('2d',{willReadFrequently:true}),cw=W/cols,ch=H/rows
  cells.forEach((c,i)=>{if(i>=cols*rows)return
   g.save();g.translate((i%cols)*cw,Math.floor(i/cols)*ch);g.beginPath();g.rect(0,0,cw,ch);g.clip()
   ;(style.draw||drawLabel)(g,cw,ch,c,i);g.restore()})
  const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
  tex.minFilter=T.LinearMipmapLinearFilter;if(style.wrap)tex.wrapS=tex.wrapT=T.RepeatWrapping;owned.add(tex)
  const A={tex,cols,rows,canvas:cv,cells};atlases.set(name,A);return A
 }
 function drawLabel(g,w,h,c){
  g.fillStyle=c.bg||'#f1ead8';g.fillRect(0,0,w,h)
  g.strokeStyle=c.ink||'#2b2a28';g.lineWidth=Math.max(1,w*.012);g.strokeRect(w*.06,h*.08,w*.88,h*.84)
  g.fillStyle=c.ink||'#2b2a28';g.textAlign='center';g.textBaseline='middle'
  if(c.mark){g.fillStyle=c.accent||'#8a6a35';g.beginPath();g.arc(w/2,h*.28,h*.1,0,Math.PI*2);g.fill();g.fillStyle=c.ink||'#2b2a28'}
  g.font=`600 ${Math.round(h*.17)}px Georgia,'Times New Roman',serif`;g.fillText(c.t,w/2,h*.52,w*.84)
  if(c.s){g.font=`500 ${Math.round(h*.1)}px Georgia,serif`;g.fillText(c.s,w/2,h*.74,w*.8)}
 }
 function atlasImage(name,img){const A=atlases.get(name);const g=A.canvas.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,A.canvas.width,A.canvas.height);A.tex.needsUpdate=true}

 // ---------- 색 흔들기 ----------
 const _c=new T.Color(),_h={}
 function jitter(hex,j={}){
  _c.set(hex).getHSL(_h)
  const h=(_h.h+(rand()-.5)*2*(j.h??.012)+1)%1,s=Math.min(1,Math.max(0,_h.s+(rand()-.5)*2*(j.s??.05))),l=Math.min(1,Math.max(0,_h.l+(rand()-.5)*2*(j.l??.04)))
  return '#'+_c.setHSL(h,s,l).getHexString()
 }
 function pick(palette,prev,run=3){ // 같은 색 run+1개 연속 금지
  for(let t=0;t<20;t++){const c=palette[Math.floor(rand()*palette.length)]
   if(prev.length<run||!prev.slice(-run).every(p=>p===c))return c}
  return palette.find(c=>c!==prev[prev.length-1])||palette[0]
 }

 // ---------- 인스턴스 묶음 ----------
 const _m=new T.Matrix4(),_p=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3()
 function itemMatrix(it,part,out){
  _e.set(...(it.q||[0,it.r||0,0]),'YXZ');_q.setFromEuler(_e)
  out.compose(_v.set(...it.p),_q,_s.set(...(it.s||[1,1,1])))
  if(part.off||part.scl||part.rot){
   _e.set(...(part.rot||[0,0,0]));_q.setFromEuler(_e)
   _p.compose(_v.set(...(part.off||[0,0,0])),_q,_s.set(...(part.scl||[1,1,1])));out.multiply(_p)
  }
  return out
 }
 function batch(cfg){
  const lodCut=cfg.lod||[6,20],group=new T.Group();group.name='p80 '+cfg.name
  const chunks=Math.max(1,cfg.chunks||1),items=cfg.items
  // 덩어리(화면 밖 빼기용): chunkKey(물건→이름)가 있으면 그 이름별(진열장 하나 = 한 덩어리), 없으면 한 축으로 나눔
  let groups
  if(cfg.chunkKey){const m=new Map();items.forEach((it,i)=>{const k=cfg.chunkKey(it);if(!m.has(k))m.set(k,[]);m.get(k).push(i)});groups=[...m.values()]}
  else{const order=items.map((it,i)=>i);if(chunks>1){const ax=cfg.chunkAxis??0;order.sort((a,b)=>items[a].p[ax]-items[b].p[ax])}
   const per=Math.ceil(order.length/chunks);groups=[];for(let c=0;c<chunks;c++){const g=order.slice(c*per,(c+1)*per);if(g.length)groups.push(g)}}
  const merge=(n)=>{if(n>=groups.length)return groups;const out=[],per=Math.ceil(groups.length/n);for(let c=0;c<n;c++){const g=groups.slice(c*per,(c+1)*per).flat();if(g.length)out.push(g)}return out}
  const meshes=[[],[],[]]
  // 가까이(LOD0)는 덩어리 그대로, 중간은 midChunks개(기본 1), 멀리는 한 덩어리(그리기 수 아낌)
  for(let L=0;L<3;L++){
   const set=L===0?groups:merge(L===1?(cfg.midChunks||1):1)
   for(const ids of set){
    for(const [pi,part] of cfg.parts.entries()){
    const lodOf=part.lods?part.lods[L]:L
    if(lodOf==null)continue
    const base=geo(part.geo,lodOf);if(!base)continue
    let g=base
    if(part.atlas){g=base.clone();g.userData={};owned.add(g)
     const a=new T.InstancedBufferAttribute(new Float32Array(ids.map(i=>items[i].slot??0)),1);g.setAttribute('aSlot',a)}
    const m=new T.InstancedMesh(g,mat(part.mat,part.atlas),ids.length)
    m.castShadow=m.receiveShadow=false;m.matrixAutoUpdate=false
    m.userData.p80={spot:cfg.spot,role:cfg.role||'product',name:cfg.name,part:pi,lod:L};m.userData.ids=ids
    const colKey=part.colorKey||(pi===0?'color':pi===1?'color2':null)
    ids.forEach((id,k)=>{const it=items[id];m.setMatrixAt(k,itemMatrix(it,part,_m))
     const col=part.color||it[colKey]||it.color||'#ffffff';m.setColorAt(k,_c.set(col))})
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
    fixBounds(m)
    m.visible=L===0;meshes[L].push(m);group.add(m)
    }
   }
  }
  let cur=0
  return {group,meshes,items,cfg,
   get lod(){return cur},
   setLod(h){const L=h<=lodCut[0]?0:h<=lodCut[1]?1:2;if(L===cur)return false;cur=L;meshes.forEach((a,i)=>a.forEach(m=>m.visible=i===L));return true},
   triangles(L=cur,onlyVisible){let t=0;for(const m of meshes[L]){const g=m.geometry;t+=(g.index?g.index.count:g.attributes.position.count)/3*m.count}return t},
   calls(L=cur){return meshes[L].length},
   dispose(){group.removeFromParent()}}
 }
 // r147 InstancedMesh는 기본 모양 둘레로만 화면 밖을 가려서 → 인스턴스 전체를 감싸는 구로 바꿈
 function fixBounds(m){
  const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox()
  const box=new T.Box3(),b=new T.Box3()
  for(let k=0;k<m.count;k++){m.getMatrixAt(k,_m);b.copy(g.boundingBox).applyMatrix4(_m);box.union(b)}
  m.userData.worldBox=box
  m.frustumCulled=true
  const sphere=box.getBoundingSphere(new T.Sphere())
  // InstancedMesh의 컬링은 geometry.boundingSphere를 씀(r147) → 덩어리 전용 사본에 넣음
  const gg=m.geometry.clone();gg.userData={};m.geometry=gg;owned.add(gg) // clone은 userData를 같이 써서 새로 줌
  m.geometry.boundingSphere=sphere
 }

 // 같은 재질 상자들(진열장 뼈대) — 한 InstancedMesh
 function boxes(name,matName,list,o={}){
  return batch({name,parts:[{geo:o.geo||'box',mat:matName,lods:o.lods||[0,0,0]}],items:list,lod:o.lod,spot:o.spot,role:o.role||'fixture'})
 }

 return {T,rand,geo,mat,define,mergeBoxes,atlas,atlasImage,jitter,pick,batch,boxes,
  dispose(){for(const o of owned)o.dispose?.();owned.clear();geos.clear();mats.clear();atlases.clear()}}
}
window.PRODKIT={create,version:'p80-1'}
})()

;
// 진열표(숫자표) — 시범 3곳. 여기 숫자만 바꾸면 apply.js가 같은 틀로 다시 찍어 낸다.
// 좌표: 월드 m(a15 B1·1F 같은 좌표). 진열장마다 c=[x,z] 가운데(바닥), u=[ux,uz] 길이 방향, 앞(손님 쪽)은 n.
// 단위: m. 색은 '#rrggbb'(찍을 때 색 흔들기 들어감). 라벨 이름은 짧은 가짜 영어(광수 12/15 10:54 OK).
(function(){
const deg=d=>d*Math.PI/180
// B1-09 CAVELIAN 와인 벽(서쪽을 보는 한 면, 2 m 단 4개) — a15 굽힌 자리 그대로(97°)
const wineU=[-Math.cos(deg(97)),-Math.sin(deg(97))]            // (0.122,-0.993)
const wineN=[wineU[1],-wineU[0]]                                // (-0.993,-0.122) 서쪽(손님 쪽)
window.P80_TABLES={
 labels:{
  wine:['Ch. Vellmont','Dom. Arlay','Rocca Venti','Bodega Lisar','Clos Merrin','Val d\'Orsa','Ch. Bressac','Kestrel Hill',
        'Montfiore','Dom. Saule','Quinta Alva','Lorenzac','Ch. Ravelle','Haute Brise','Tierra Muda','Pinot Ledru',
        'Ch. Dorlan','Sauvel','Casa Nembro','Riesel Grau','Brut Amarel','Cuvée Lys','Rosé Calme','Vin de Pelle',
        'Ch. Sarrine','Oakmere','Dom. Faucon','Terre Ibis','Moselane','Grand Arvo','Ch. Liboise','Petit Corve'],
  cosme:['Serum No.3','Hydra Mist','Velvet Lip','Cushion 21','Night Oil','Pure Toner','Silk Base','Glow Drop',
         'Rose Balm','Eye Lift','Gel Cream','Sun Veil','Cleanse','Matte 07','Gloss 12','Blush 04',
         'Eau Onyx','Eau Ambre','Eau Lys','Eau Musc','Repair','Barrier','Aqua 50','Mask Pro',
         'Lip Tint','Brow Pen','Primer','Fixer','Hand Cream','Body Silk','Scrub','Tester'],
  carton:['FRAGILE','THIS SIDE UP','KESTREL FOODS','ARVO TRADING','NO.24 MILK','LISAR WINE','PURE WATER 2L','RICE 10KG',
          'SAUVEL OIL','TISSUE 30R','ORSA PASTA','CANNED 24','BRESSAC JAM','SNACK BOX','TEA 40P','SODA 24']
 },
 wine:{
  floor:'B1',room:'B1-09',brand:'CAVELIAN',
  // 벽 1면: 2 m 단 4개(한 줄 위 가운데 점 = a15 배치표와 같음)
  // 단계 4(판정 ★1 같은 종류 전부): B1-09 벽 2 m 단 10개 전부 새 틀. zone = 아래 zones 번호(예전 4단 0~3은 그대로)
  wall:{u:wineU,n:wineN,units:[
    {c:[327.24,16.64],deg:127,zone:3},{c:[328.57,14.89],deg:127,zone:3},{c:[330.42,12.16],deg:118,zone:2},{c:[331.45,10.22],deg:118,zone:2},
    {c:[332.85,7.26],deg:110,zone:1},{c:[333.6,5.19],deg:110,zone:0},
    {c:[334.48,2.1],deg:97,zone:0},{c:[334.76,-0.08],deg:97,zone:1},{c:[335.05,-2.26],deg:97,zone:2},{c:[335.33,-4.45],deg:97,zone:3}],len:2.0,depth:.45,height:2.16,
   plinth:.11,shelves:[.11,.48,.85,1.22,1.59],crown:1.97,shelfDepth:.375,shelfT:.022,pitch:.083,
   // 단마다 구역(레드 보르도 / 레드 부르고뉴 / 화이트 / 스파클링·로제)
   zones:[
    {glass:['#1d3122','#22301c','#2a2a1a','#3a2614'],foil:['#6e1a26','#5a1420','#1c1a1a','#b8964e'],slots:[0,1,2,3,4,5,6,7],h:[1,1.04]},
    {glass:['#22301c','#3a2a14','#1d3122'],foil:['#1c1a1a','#7a2030','#b8964e','#e9e0cc'],slots:[8,9,10,11,12,13,14,15],h:[.98,1.06],w:[1.04,1.1]},
    {glass:['#3b4a22','#5a4418','#2f3d1f','#6e5a2a','#a7b38a'],foil:['#e9e0cc','#b8964e','#a9adb3','#2b3a4e'],slots:[16,17,18,19,24,25,26,27],h:[1.02,1.1],w:[.95,1]},
    {glass:['#1f2e1d','#2a3320','#24301f','#3a2a14','#c98f7c'],foil:['#b8964e','#e9e0cc','#c9a7a0','#1c1a1a'],slots:[20,21,22,23,28,29,30,31],h:[1.03,1.1],w:[1.06,1.12]}],
   fill:.95, wood:'#5e4130',back:'#2a1c1a',metal:'#2b2a28',led:'#ffe2b0',strip:'#d9cfbf'},
  // 섬 진열대 1개: 벽 앞 4.3 m, 2.4×1.0, 사방 3단
  // 섬 진열대 5개 전부(a15 자리·방향 그대로, 모양 재서 찾음). 병 간격 넓힘(판정 4: 0.085 → 0.13 m)
  islands:[{c:[324.6,12.86],u:[.611,-.7916]},{c:[326.87,9.44],u:[.501,-.8655]},{c:[328.67,5.74],u:[.3821,-.9241]},{c:[329.97,1.84],u:[.2566,-.9665]},{c:[330.74,-2.19],u:[.1265,-.992]}],
  island:{len:2.4,depth:1.0,tiers:[[.36,.5],[.66,.34],[.96,.17]],tierT:.03,top:1.0,
   wood:'#5e4130',base:'#2a1c1a',pitch:.13,fill:.9,endCap:true},
  // 구역 머리판(가짜 이름 + 한글) · 가격표(가짜 값)
  zoneNames:[['BORDEAUX','보르도 레드'],['BOURGOGNE','부르고뉴 레드'],['BLANC','화이트 와인'],['BRUT & ROSÉ','스파클링 · 로제']],
  prices:['₩ 38,000','₩ 42,000','₩ 55,000','₩ 29,000','₩ 64,000','₩ 89,000','₩ 33,000','₩ 120,000','₩ 47,000','₩ 72,000','₩ 25,000','₩ 58,000','₩ 96,000','₩ 36,000','₩ 140,000','₩ 51,000'],
  // 옛것 지우는 상자(삼각형 잘라 내기): [가운데x,z, 길이 반, 깊이 반, 바닥 위 y0,y1]
  // 옛것 지우는 상자는 apply.js가 units·islands로 만듦
  pose:[333.6,1.0,-1.0,-1.43,.33,4.2],
  poseIsland:[330.6,.7,-2.2,-1.25,.55,4.2]
 },
 rack:{
  floor:'B1',room:'B1 상온 창고',
  // 앞뒤 두 면 팔레트 랙 3줄 전부(판정 ★1, 각 27.1 m) — a15 자리 그대로. x0 = 줄 서쪽 기둥
  rows:[{x0:344.84,name:'A'},{x0:350.04,name:'B'},{x0:355.24,name:'C'}],width:2.2,
  z0:-76.35,z1:-49.25,height:3.5,
  bay:2.71,beams:[0,1.22,2.38],beamH:.11,upright:.09,deck:true,
  pallet:{l:1.1,w:1.0,h:.144},perBay:2,fill:.985,
  // 판정 5: 크기·색 다양 + 랩 감은 팔레트
  carton:{kraft:['#b88a5a','#c49a68','#a77b4e','#d3b48a','#9c7448','#c8a476'],white:['#ecebe6','#f2f0ea','#e2e0d8'],
   print:['#3f6c9c','#a8483c','#4d7a4a','#d49a2a','#5c4e8a'],
   sizes:[[.4,.3,.3],[.5,.33,.25],[.6,.4,.3],[.3,.25,.22],[.55,.37,.36],[.32,.32,.18],[.45,.3,.42],[.24,.2,.16],[.7,.45,.25]]},
  wrap:.28,
  colors:{upright:'#2f5d8a',beam:'#e26a1d',deck:'#8d9399',wood:'#b48a5c'},
  pose:[344.2,1.4,-70,-1.25,.38,5.5],
  poseWide:[345.5,1.4,-63,-.95,.65,16]
 },
 // 1F '화장품 1'(1F-04, 립·쿠션) 동쪽 막힌 벽(x 268.00, z -28.0~-23.6). '화장품 2' 북쪽 z -6 벽은 유리라 못 씀.
 // 브랜드 = 매장_브랜드표 1F-04 'paleyne'(팔레인): 둥근 산세리프 소문자, 꽃잎 원 5개, #F2EEEA · #B98A78 · #EAD3CC
 // 단계 4 새로(판정 ★2): 분홍 막 없앰(밝은 아이보리 몸체·뒤판, 뒤 전체 발광판 뺌), 제품 키움·종류 섞음, 가운데 칸 = 거울·테스터, 간판은 선반 위 띠, 쟁반 없앰(카운터 위에 바로)
 cosme:{floor:'1F',room:'화장품 1',brand:'paleyne',c:[267.81,-25.8],u:[0,-1],len:3.6,depth:.4,
  base:.86,shelves:[1.08,1.33,1.58],sign:[1.92,2.14],top:2.2,bays:3,shelfDepth:.26,
  style:{name:'paleyne',font:"600 {px}px Pretendard,'Arial Rounded MT Bold',sans-serif",mark:'petal',ink:'#7d5646',accent:'#B98A78',bg:'#F7F3EF',dark:'#B98A78',darkInk:'#FFFFFF'},
  colors:{carcass:'#f4efe9',back:'#faf7f3',accent:'#B98A78',gold:'#c4a184',glass:'#eef1f0',led:'#fff6e6',mirror:'#bcc8cc',counter:'#4a3d3a',signBg:'#B98A78'},
  // 상품 종류: 크기는 실제 조금 크게(판정 '제품이 작다')
  kinds:{
   lipstick:{geo:'cyl',w:.03,h:.095,d:.03,body:['#c4a184','#f4efe9','#B98A78','#2b2a28'],cap:['#9e2b3a','#c2505a','#d77f7a','#7b2433','#e0a39a','#b84a3c'],pitch:.046,bullet:true},
   cushion:{geo:'cyl',w:.1,h:.034,d:.1,body:['#EAD3CC','#f4efe9','#B98A78','#2b2a28'],cap:['#c4a184','#f4efe9'],pitch:.115},
   toner:{geo:'cyl',w:.058,h:.17,d:.058,body:['#f2dcd5','#e8eef0','#f6efe6','#d9b8ad'],cap:['#c4a184','#2b2a28','#f4efe9'],pitch:.075},
   serum:{geo:'cyl',w:.04,h:.12,d:.04,body:['#a8644a','#efe6da','#2b2a28','#c98f7c'],cap:['#c4a184','#2b2a28'],pitch:.058},
   tube:{geo:'tube',w:.05,h:.15,d:.05,body:['#f6eee8','#EAD3CC','#B98A78','#ffffff'],cap:['#c4a184','#f4efe9'],pitch:.064},
   jar:{geo:'cyl',w:.075,h:.055,d:.075,body:['#f6eee8','#EAD3CC','#2b2a28'],cap:['#c4a184','#B98A78'],pitch:.095},
   box:{geo:'box',w:.065,h:.16,d:.045,body:['#F7F3EF','#EAD3CC','#B98A78'],cap:['#c4a184'],pitch:.08}},
  // 칸(왼쪽 립 / 가운데 거울·테스터 / 오른쪽 스킨케어) × 단(아래→위)
  bayNames:[['LIP','립 · 틴트'],['TESTER','테스터 · 거울'],['SKIN','스킨케어']],
  plan:[[['lipstick'],['cushion'],['toner','serum']],
        [['lipstick','lipstick','cushion'],['mirror'],['jar','tube']],
        [['box','lipstick'],['mirror'],['box','toner']]],
  prices:['₩ 38,000','₩ 42,000','₩ 29,000','₩ 55,000','₩ 33,000','₩ 64,000','₩ 26,000','₩ 47,000'],
  fill:.97,
  // 앞 옛 카운터(a15 '화장품 1' 진열대)를 지우고 새 뷰티 테이블로(판정 '앞 카운터 옛날 그대로')
  cutOld:{box:[264.25,.02,-27.85,267.4,1.25,-23.75]},
  table:{c:[265.3,-25.8],u:[0,-1],len:1.6,depth:.7,h:.9},
  pose:[267.0,1.25,-25.8,-1.42,.3,3.6],
  poseWide:[266.8,1.0,-25.6,-1.05,.55,7]
 }
}
})()

