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
   const cv=document.createElement('canvas');cv.width=32;cv.height=64;const g=cv.getContext('2d')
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
  const g=cv.getContext('2d'),cw=W/cols,ch=H/rows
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
 function atlasImage(name,img){const A=atlases.get(name);const g=A.canvas.getContext('2d');g.drawImage(img,0,0,A.canvas.width,A.canvas.height);A.tex.needsUpdate=true}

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
