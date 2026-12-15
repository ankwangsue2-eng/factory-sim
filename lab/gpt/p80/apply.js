// apply.js — a15 판에 시범 3곳을 바꿔 끼움(a15 파일은 안 고침). API: prodkit_API.md 8장
(function(){
'use strict'
let doneAll
const P=window.P80={spots:[],batches:{},errors:[],built:{},
 allScripts:new Promise(r=>doneAll=r),
 loaded(){doneAll()}}

// ---------- 1) 실행 직전 글자 바꾸기(꼭 맞는 글자가 있어야 함, 없으면 오류로 남김) ----------
const PATCHES=[
 // DOMContentLoaded 대신 "a15 스크립트 다 실행됨"을 기다림(흘려 받기라서)
 {has:"window.ready=Promise.all([parsed,firstPass])",
  from:"const parsed=new Promise(resolve=>document.readyState==='loading'?",
  to:"const parsed=window.P80&&P80.allScripts?P80.allScripts:new Promise(resolve=>document.readyState==='loading'?"},
 // B1 장면·카메라 손잡이(디버그 없이도)
 {has:"function createFoodHall(){",
  from:"get study(){return debugMode?",
  to:"get p80(){return {scene:S,camera:cam,group:game&&game.group,dirty(){changed=true},get pose(){return poseNow}}},get study(){return debugMode?"},
]
P.patch=(idx,code)=>{
 for(const p of PATCHES){
  if(!code.includes(p.has))continue
  if(!code.includes(p.from)){P.errors.push('patch 못 찾음: '+p.from.slice(0,40));continue}
  code=code.replace(p.from,p.to);p.ok=(p.ok||0)+1
 }
 return code
}
P.after=idx=>{
 if(window.createFoodHall&&!window.createFoodHall.p80)wrapB1()
 if(window.createCinema&&!window.createCinema.p80)wrap1F()
}

// ---------- 2) 층 만들기 감싸기 ----------
function wrapB1(){
 const orig=window.createFoodHall
 const f=window.createFoodHall=function(){
  const r=orig.apply(this,arguments),init=r.init,pose=r.pose,shot=r.shot
  r.init=async function(){await init.apply(this,arguments);try{installB1(r)}catch(e){P.errors.push('B1 '+e.message);console.error(e)}}
  r.pose=function(p){pose.call(this,p);lod('B1',p[5],r)}
  r.shot=function(p,t){lod('B1',p[5],r);return shot.call(this,p,t)}
  return r}
 f.p80=1
}
function wrap1F(){
 const orig=window.createCinema
 const f=window.createCinema=function(level){
  const r=orig.apply(this,arguments)
  if(level!=='1F')return r
  const init=r.init,pose=r.pose,shot=r.shot;let last=null
  r.init=async function(){await init.apply(this,arguments);try{install1F(r);if(last)pose.call(r,last)}catch(e){P.errors.push('1F '+e.message);console.error(e)}}
  r.pose=function(p){last=p.slice();pose.call(this,p);lod('1F',p[5],r)}
  r.shot=function(p,t){last=p.slice();lod('1F',p[5],r);return shot.call(this,p,t)}
  r.p80dirty=()=>{if(last)pose.call(r,last)}
  return r}
 f.p80=1
}
function lod(floor,h,r){
 let ch=false
 for(const b of Object.values(P.batches))if(b.floor===floor)for(const x of b.list)ch=x.setLod(h)||ch
 if(ch){if(floor==='B1')r.p80?.dirty();else r.p80dirty?.()}
}

// ---------- 3) 옛 진열장 지우기: 굳힌 모양에서 상자 안 삼각형만 잘라 냄 ----------
function inBox(c,x,y,z){
 if(c.box){const b=c.box;return x>=b[0]&&x<=b[3]&&y>=b[1]&&y<=b[4]&&z>=b[2]&&z<=b[5]}
 if(y<c.y0||y>c.y1)return false
 const dx=x-c.c[0],dz=z-c.c[1],a=dx*c.u[0]+dz*c.u[1],b=dx*c.u[1]-dz*c.u[0] // b>0 = 앞(n)
 return Math.abs(a)<=c.hl&&b<=c.nFront&&b>=-c.nBack
}
function cutGroup(group,cuts){
 let removed=0,kept=0
 for(const o of group.children){
  const g=o.geometry;if(!g||g.index)continue
  const pos=g.attributes.position.array,n=pos.length/9,keep=new Uint8Array(n);let k=0
  for(let t=0;t<n;t++){const i=t*9,x=(pos[i]+pos[i+3]+pos[i+6])/3,y=(pos[i+1]+pos[i+4]+pos[i+7])/3,z=(pos[i+2]+pos[i+5]+pos[i+8])/3
   keep[t]=cuts.some(c=>inBox(c,x,y,z))?0:1;k+=keep[t]}
  removed+=n-k;kept+=k
  if(k===n)continue
  const attrs={}
  for(const [name,a] of Object.entries(g.attributes)){
   const s=a.itemSize*3,src=a.array,dst=new src.constructor(k*s);let j=0
   for(let t=0;t<n;t++)if(keep[t]){dst.set(src.subarray(t*s,t*s+s),j);j+=s}
   attrs[name]=new THREE.BufferAttribute(dst,a.itemSize,a.normalized)
  }
  const hadBox=!!g.boundingBox
  g.dispose()
  for(const [name,a] of Object.entries(attrs))g.setAttribute(name,a)
  g.boundingSphere=null;g.boundingBox=null;if(hadBox)g.computeBoundingBox()
 }
 return {removed,kept}
}

// ---------- 4) 만들기 도우미 ----------
const TB=()=>window.P80_TABLES
function frame(c,u){ // 진열장 틀: (a 길이, b 앞, y) → 월드
 const n=[u[1],-u[0]],ry=Math.atan2(n[0],n[1])
 return {ry,n,u,at:(a,b,y=0)=>[c[0]+u[0]*a+n[0]*b,y,c[1]+u[1]*a+n[1]*b]}
}
function boxItem(F,a,b,y,sa,sy,sb,color,extra){return Object.assign({p:F.at(a,b,y),r:F.ry,s:[sa,sy,sb],color},extra)}
function rec(spot,list,role,kitBatch){P.built[spot]=P.built[spot]||[];P.built[spot].push({role,batch:kitBatch})}
function addBatch(floor,spot,scene,b){
 const k=floor+':'+spot;(P.batches[k]=P.batches[k]||{floor,spot,list:[]}).list.push(b);scene.add(b.group)
}
function labelAtlases(kit){
 const L=TB().labels
 kit.atlas('wine',L.wine.map((t,i)=>({t,s:['Bordeaux','Bourgogne','Blanc','Brut'][i>>3]+' · 20'+(14+i%9),bg:['#f1ead8','#efe6cf','#f6f3ea','#1f1f22'][i>>3],ink:i>>3===3?'#d9c08a':'#2b2a28',mark:i%3===0,accent:'#7a2030'})))
 kit.atlas('carton',L.carton.map((t,i)=>({t})),{cols:4,rows:4,draw:(g,w,h,c,i)=>{
  g.fillStyle='#f4efe6';g.fillRect(0,0,w,h)              // 인스턴스 색(종이색)이 곱해짐
  g.fillStyle='#d9cdb5';g.fillRect(w*.42,0,w*.16,h)        // 테이프 띠
  g.fillStyle='#3d3a35';g.font=`700 ${Math.round(h*.12)}px Arial,sans-serif`;g.textAlign='center';g.fillText(c.t,w/2,h*.32,w*.8)
  g.strokeStyle='#3d3a35';g.lineWidth=3;g.strokeRect(w*.12,h*.55,w*.3,h*.3)
  g.beginPath();g.moveTo(w*.7,h*.85);g.lineTo(w*.7,h*.58);g.moveTo(w*.62,h*.66);g.lineTo(w*.7,h*.56);g.lineTo(w*.78,h*.66);g.stroke()}})
}

// ---------- 5) B1: 와인 벽 + 섬, 창고 랙 ----------
function installB1(r){
 const X=r.p80;if(!X||!X.group)throw Error('B1 손잡이 없음')
 const T=THREE,t0=performance.now(),tab=TB()
 const cut=cutGroup(X.group,[...tab.wine.cut,...tab.rack.cut])
 const kit=P.kitB1=PRODKIT.create(T,{seed:80})
 labelAtlases(kit)
 buildWine(kit,X.scene,tab.wine)
 buildRack(kit,X.scene,tab.rack)
 P.statsB1={cut,ms:Math.round(performance.now()-t0)}
 lod('B1',X.pose[5],r);X.dirty()
}
function buildWine(kit,scene,W){
 const S='wine',fx={wood:[],back:[],metal:[],glow:[],strip:[]},bottles=[]
 const w=W.wall,prevG=[],prevF=[]
 w.units.forEach((c,ui)=>{
  const F=frame(c,w.u),L=w.len,D=w.depth,H=w.height,hb=-D/2,Z=w.zones[ui]
  fx.back.push(boxItem(F,0,hb+.035,0,L,H,.02,w.back))
  for(const s of [-1,1])fx.wood.push(boxItem(F,s*(L/2-.016),0,0,.032,H,D,w.wood))
  fx.wood.push(boxItem(F,0,0,w.plinth,.024,w.crown-w.plinth,D-.03,w.wood))
  fx.metal.push(boxItem(F,0,.005,0,L-.01,w.plinth,D-.03,w.metal))
  fx.back.push(boxItem(F,0,0,w.crown,L,H-w.crown,D,w.back))
  fx.glow.push(boxItem(F,0,D/2-.03,w.crown-.012,L-.08,.008,.02,w.led))
  w.shelves.forEach((y,si)=>{
   const sd=w.shelfDepth,sb=hb+.045+sd/2
   fx.wood.push(boxItem(F,0,sb,y,L-.064,w.shelfT,sd,w.wood,{shelf:si}))
   fx.strip.push(boxItem(F,0,sb+sd/2+.002,y-.012,L-.064,.034,.004,w.strip))
   if(si)fx.glow.push(boxItem(F,0,sb+sd/2-.03,y-.006,L-.09,.006,.014,w.led))
   // 병: 두 칸(가운데 칸막이 양쪽)
   for(const side of [-1,1]){
    const a0=side<0?-L/2+.032:.012,a1=side<0?-.012:L/2-.032,n=Math.floor((a1-a0)/w.pitch)
    for(let k=0;k<n;k++){
     if(kit.rand()>w.fill)continue
     const a=a0+(k+.5)*(a1-a0)/n
     const g=kit.pick(Z.glass,prevG);prevG.push(g)
     const fo=kit.pick(Z.foil,prevF);prevF.push(fo)
     const hs=Z.h[0]+(Z.h[1]-Z.h[0])*kit.rand(),ws=Z.w?Z.w[0]+(Z.w[1]-Z.w[0])*kit.rand():1
     bottles.push({p:F.at(a,sb+.03+(kit.rand()-.5)*.02,y+w.shelfT),r:F.ry+(kit.rand()-.5)*.25,s:[ws,hs,ws],
      color:kit.jitter(g,{l:.03}),color2:kit.jitter(fo,{l:.04}),slot:Z.slots[Math.floor(kit.rand()*Z.slots.length)],shelf:si,unit:ui})
    }
   }
  })
 })
 // 섬 진열대
 const I=W.island,F=frame(I.c,I.u),prevI=[]
 fx.metal.push(boxItem(F,0,0,0,I.len,.08,I.depth,I.base))
 I.tiers.forEach(([y,hd],ti)=>{
  fx.wood.push(boxItem(F,0,0,.08,I.len-.04-ti*.0,y-.08,2*hd,I.wood,{shelf:ti}))
  for(const s of [-1,1]){
   fx.metal.push(boxItem(F,0,s*hd,y-.006,I.len-.04,.012,.012,'#b8964e'))
   fx.strip.push(boxItem(F,0,s*(hd+.002),y-.05,I.len-.1,.03,.004,'#efe9dc'))
  }
  for(const s of [-1,1]){
   const bOff=ti<2?s*(hd-.085):s*.085,n=Math.floor((I.len-.08)/I.pitch),Z=W.wall.zones[(ti+(s>0?1:0))%4]
   for(let k=0;k<n;k++){
    if(kit.rand()>I.fill)continue
    const a=-I.len/2+.04+(k+.5)*(I.len-.08)/n,g=kit.pick(Z.glass,prevI);prevI.push(g)
    const hs=Z.h[0]+(Z.h[1]-Z.h[0])*kit.rand(),ws=Z.w?Z.w[0]+(Z.w[1]-Z.w[0])*kit.rand():1
    bottles.push({p:F.at(a,bOff,y),r:F.ry+(s<0?Math.PI:0)+(kit.rand()-.5)*.25,s:[ws,hs,ws],
     color:kit.jitter(g,{l:.03}),color2:kit.jitter(kit.pick(Z.foil,[]),{l:.04}),slot:Z.slots[Math.floor(kit.rand()*Z.slots.length)],shelf:10+ti,unit:'island'})
   }
  }
 })
 const B=[]
 B.push(kit.batch({name:'wine-bottles',spot:S,role:'product',items:bottles,chunks:6,chunkAxis:2,parts:[
  {geo:'wineGlass',mat:'glass'},{geo:'wineCap',mat:'foil'},{geo:'wineLabel',mat:'matte',atlas:'wine',color:'#ffffff'}]}))
 B.push(kit.boxes('wine-wood','satin',fx.wood,{spot:S,role:'shelf'}))
 B.push(kit.boxes('wine-back','matte',fx.back,{spot:S}))
 B.push(kit.boxes('wine-metal','metal',fx.metal,{spot:S}))
 B.push(kit.boxes('wine-glow','glow',fx.glow,{spot:S}))
 B.push(kit.boxes('wine-strip','matte',fx.strip,{spot:S}))
 B.forEach(b=>addBatch('B1',S,scene,b))
 spot('wine','B1',W.pose,B)
 P.spots.push({id:'wineIsland',floor:'B1',pose:W.poseIsland,box:boundsOf(B,it=>it.unit==='island'||it.shelf>=10),of:'wine'})
}
function buildRack(kit,scene,R){
 const S='rack',up=[],beam=[],deck=[],yel=[],pal=[],ctn=[],prev=[]
 const nb=Math.round((R.z1-R.z0)/R.bay),bay=(R.z1-R.z0)/nb,sides=[[R.x0,-1],[R.x1,1]]
 // 팔레트 한 장 = 상자 19개를 한 모양으로(가까이), 멀리선 상자 1개
 kit.define('pallet',l=>{const L=1.0,Wd=1.1,b=[]
  if(l>0){const g=new THREE.BoxGeometry(L,.144,Wd);g.translate(0,.072,0);return g}
  for(const x of [-.45,0,.45])b.push([x,.011,0,.1,.022,Wd])                       // 밑판
  for(const x of [-.45,0,.45])for(const z of [-.49,0,.49])b.push([x,.022+.039,z,.1,.078,.12]) // 블록
  for(const z of [-.49,0,.49])b.push([0,.1+.011,z,L,.022,.1])                       // 가로대
  for(let k=0;k<7;k++)b.push([0,.122+.011,-.5+k*(1/6)*1.0,L,.022,.1])               // 윗판
  return kit.mergeBoxes(b)})
 for(const [xf,dir] of sides){
  const xb=xf-dir*1.0 // 뒤 기둥
  for(let k=0;k<=nb;k++){const z=R.z0+k*bay
   for(const x of [xf-dir*.045,xb+dir*.045])up.push({p:[x,0,z],s:[R.upright,R.height,.07],color:R.colors.upright})
   for(const y of [.15,1.75,3.3])up.push({p:[(xf+xb)/2,y,z],s:[.92,.035,.03],color:R.colors.upright})
   for(const [y0,y1] of [[.15,1.75],[1.75,3.3]]){const dx=.92,dy=y1-y0,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*(k%2?1:-1)*dir
    up.push({p:[(xf+xb)/2,(y0+y1)/2-len*0+0,z],q:[0,0,ang],s:[len,.028,.025],color:R.colors.upright,c:1})}
   for(const x of [xf-dir*.045,xb+dir*.045])yel.push({p:[x,0,z],s:[.14,.008,.12],color:'#55575a'})
   if(k===0||k===nb)yel.push({p:[xf-dir*.06,0,z+(k?-1:1)*.08],s:[.18,.4,.07],color:'#e8b21a'})
  }
  for(let k=0;k<nb;k++){const zc=R.z0+(k+.5)*bay
   R.beams.forEach((y,li)=>{
    if(y>0){for(const x of [xf-dir*.06,xb+dir*.06])beam.push({p:[x,y,zc],s:[.05,R.beamH,bay-.08],color:R.colors.beam})
     deck.push({p:[(xf+xb)/2,y+R.beamH,zc],s:[.95,.012,bay-.1],color:R.colors.deck,shelf:li})}
    const top=y+(y>0?R.beamH+.012:0),room=(R.beams[li+1]??R.height+.6)-top-.16
    for(let j=0;j<R.perBay;j++){
     if(kit.rand()>R.fill)continue
     const zp=zc+(j-(R.perBay-1)/2)*1.2,xp=(xf+xb)/2+(kit.rand()-.5)*.03
     pal.push({p:[xp,top,zp],r:(kit.rand()-.5)*.02,color:kit.jitter(R.colors.wood,{l:.05}),shelf:li})
     // 상자 쌓기(종이 상자마다 진짜 두께)
     const sz=R.carton.sizes[Math.floor(kit.rand()*R.carton.sizes.length)],rot=kit.rand()<.5
     const sx=rot?sz[1]:sz[0],sw=rot?sz[0]:sz[1],sh=sz[2]
     const nx=Math.max(1,Math.floor(.98/sx)),nz=Math.max(1,Math.floor(1.08/sw)),ny=Math.max(1,Math.floor(Math.min(room,1.05)/sh)-(kit.rand()<.3?1:0))
     const kraft=kit.pick(R.carton.kraft,prev);prev.push(kraft)
     for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){
      if(iy===ny-1&&iy>0&&kit.rand()<.25)continue
      ctn.push({p:[xp+(ix-(nx-1)/2)*sx,top+.144+iy*sh,zp+(iz-(nz-1)/2)*sw],r:(kit.rand()-.5)*.03,s:[sx-.006,sh-.004,sw-.006],
       color:kit.jitter(kraft,{l:.03,s:.03}),slot:Math.floor(kit.rand()*16),shelf:li})
     }
    }
   })
  }
 }
 kit.define('ctn',l=>{const g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);return g})
 const B=[]
 B.push(kit.boxes('rack-up','metal',up.filter(i=>!i.c&&!i.q),{spot:S}))
 B.push(kit.batch({name:'rack-brace',spot:S,role:'fixture',items:up.filter(i=>i.q),parts:[{geo:'boxC',mat:'metal',lods:[0,0,null]}]}))
 B.push(kit.boxes('rack-beam','gloss',beam,{spot:S}))
 B.push(kit.boxes('rack-deck','metal',deck,{spot:S,role:'shelf'}))
 B.push(kit.boxes('rack-foot','satin',yel,{spot:S}))
 B.push(kit.batch({name:'rack-pallet',spot:S,role:'fixture',items:pal,chunks:2,chunkAxis:2,parts:[{geo:'pallet',mat:'matte'}]}))
 B.push(kit.batch({name:'rack-carton',spot:S,role:'product',items:ctn,chunks:2,chunkAxis:2,parts:[{geo:'ctn',mat:'matte',atlas:'carton',lods:[0,0,0]}]}))
 B.forEach(b=>addBatch('B1',S,scene,b))
 spot('rack','B1',R.pose,B)
}

// ---------- 6) 1F 화장품 벽 ----------
function install1F(r){
 const tab=TB();if(!tab.cosme)return
 const C=r.C,T=THREE,t0=performance.now()
 const kit=P.kit1F=PRODKIT.create(T,{seed:81})
 // 1F 장면(C.scene)은 평면 좌표계라서, 월드 좌표로 만든 묶음을 그 역행렬 아래에 둠
 C.scene.updateMatrixWorld(true)
 const holder=new T.Group();holder.name='p80 1F';holder.matrixAutoUpdate=false
 holder.matrix.copy(C.scene.matrixWorld).invert();C.scene.add(holder)
 const B=buildCosme(kit,holder,tab.cosme)
 P.debug1F={scene:C.scene.matrixWorld.elements.slice()}
 // 1F 단면(바닥 위 1.8 m 자르기)과 같은 자르기 면을 씀
 const count=new Map();C.scene.traverse(o=>{const m=o.material;if(o.isMesh&&m&&m.clippingPlanes&&m.clippingPlanes.length)count.set(m.clippingPlanes,(count.get(m.clippingPlanes)||0)+1)})
 const planes=[...count.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]
 if(planes)for(const b of B)b.group.traverse(o=>{if(o.material)o.material.clippingPlanes=planes})
 P.stats1F={ms:Math.round(performance.now()-t0),clip:!!planes}
 r.p80dirty()
}
function buildCosme(kit,scene,K){
 const S='cosme',L=K.len,D=K.depth,hb=-D/2,F=frame(K.c,K.u),col=K.colors,st=K.style
 const fx={carcass:[],accent:[],gold:[],counter:[],glass:[],glow:[],mirror:[]},sign=[]
 const prod={box:[],cyl:[],tube:[],bullet:[],cap:[],label:[]}
 const names=TB().labels.cosme
 const font=px=>st.font.replace('{px}',Math.round(px))
 const mark=(g,x,y,r,c)=>{g.fillStyle=c;for(let k=0;k<5;k++){const t=Math.PI*2*k/5-Math.PI/2;g.beginPath();g.arc(x+Math.cos(t)*r*.55,y+Math.sin(t)*r*.55,r*.42,0,Math.PI*2);g.fill()}}
 kit.atlas('cosme',names.map((t,i)=>({t,dark:i>=16&&i<24})),{draw:(g,w,h,c)=>{
  g.fillStyle=c.dark?st.dark:st.bg;g.fillRect(0,0,w,h)
  const ink=c.dark?st.darkInk:st.ink
  mark(g,w/2,h*.22,h*.12,c.dark?st.darkInk:st.accent)
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
  g.font=font(h*.17);g.fillText(st.name,w/2,h*.5,w*.9)
  g.font=font(h*.11);g.fillText(c.t,w/2,h*.75,w*.9)}})
 kit.atlas('cosmeSign',[{}],{cols:1,rows:1,w:1024,h:256,draw:(g,w,h)=>{
  g.fillStyle=col.signBg;g.fillRect(0,0,w,h)
  mark(g,w*.22,h/2,h*.28,'#F2EEEA')
  g.fillStyle='#F2EEEA';g.font=font(h*.5);g.textBaseline='middle';g.textAlign='left'
  g.fillText(st.name,w*.33,h*.52,w*.62)}})
 // 몸체
 fx.carcass.push(boxItem(F,0,hb+.01,0,L,K.top,.02,col.back))
 for(const s of [-1,1]){fx.carcass.push(boxItem(F,s*(L/2-.015),0,0,.03,K.top,D,col.carcass));fx.gold.push(boxItem(F,s*(L/2-.015),D/2+.001,0,.034,K.top,.004,col.gold))}
 fx.accent.push(boxItem(F,0,0,0,L-.06,K.base,D-.02,col.accent))
 fx.counter.push(boxItem(F,0,.01,K.base,L-.04,.03,D+.02,col.counter))
 for(const y of [.32,.6])fx.gold.push(boxItem(F,0,D/2-.008,y,L-.08,.006,.006,col.gold))
 for(let k=0;k<6;k++){const a=-L/2+L/12+k*L/6;for(const y of [.44,.72])fx.gold.push(boxItem(F,a,D/2-.005,y,.1,.012,.014,col.gold))}
 fx.accent.push(boxItem(F,0,0,K.sign[0],L,K.top-K.sign[0],D,col.accent))
 sign.push({p:F.at(0,D/2+.002,K.sign[0]+.015),r:F.ry,s:[L*.46,K.sign[1]-K.sign[0]-.03,1],color:'#ffffff',slot:0})
 const sd=K.shelfDepth,bw=L/K.bays
 for(let i=1;i<K.bays;i++){const a=-L/2+i*bw;fx.carcass.push(boxItem(F,a,hb+.02+sd/2,K.base+.03,.022,K.sign[0]-K.base-.03,sd,col.carcass));fx.gold.push(boxItem(F,a,hb+.02+sd+.001,K.base+.03,.026,K.sign[0]-K.base-.03,.004,col.gold))}
 fx.glow.push(boxItem(F,0,hb+.022,K.base+.035,L-.06,K.sign[0]-K.base-.05,.003,'#d8cbc2'))
 K.shelves.forEach((y,si)=>{fx.glass.push(boxItem(F,0,hb+.02+sd/2,y,L-.06,.008,sd,col.glass,{shelf:si}))
  fx.glow.push(boxItem(F,0,hb+.02+sd-.015,y-.006,L-.08,.005,.008,col.led))})
 // 상품 찍기(숫자표 → 기본 도형)
 const prev={}
 function emit(kd,a,b,y,ry,shelf,tester){
  const k=K.kinds[kd],body=kit.pick(k.body,prev[kd+'b']=prev[kd+'b']||[]);prev[kd+'b'].push(body)
  const cap=kit.pick(k.cap,[]),w=k.w*(.96+kit.rand()*.08),h=k.h*(.95+kit.rand()*.1),d=k.d
  const it=(geo,aa,bb,yy,s,c,extra)=>Object.assign({p:F.at(aa,bb,yy),r:ry,s,color:c,shelf},extra)
  const slot=tester?31:kd==='cushion'?16+Math.floor(kit.rand()*8):Math.floor(kit.rand()*16)
  if(kd==='lipstick'||kd==='tint'){
   prod.cyl.push(it(0,a,b,y,[w,h*(kd==='tint'?1:.62),d],kit.jitter(body,{l:.03}),{kind:kd}))
   if(kd==='lipstick')prod.bullet.push(it(0,a,b,y+h*.62,[w*.62,h*.38,w*.62],kit.jitter(cap,{l:.03})))
   else prod.cap.push(it(0,a,b,y+h,[w*.9,h*.32,w*.9],kit.jitter(cap,{l:.03})))
   prod.label.push(it(0,a,b+w/2+.0008,y+h*.12,[w*.8,h*.3,1],'#ffffff',{slot}))}
  else if(kd==='tube'){prod.cap.push(it(0,a,b,y,[w*.78,.024,w*.78],kit.jitter(cap,{l:.03})));prod.tube.push(it(0,a,b,y+.024,[w,h-.024,w],kit.jitter(body,{l:.03}),{kind:kd}))
   prod.label.push(it(0,a,b+w/2+.001,y+.05,[w*.62,h*.4,1],'#ffffff',{slot}))}
  else {prod.cyl.push(it(0,a,b,y,[w,h,d],kit.jitter(body,{l:.03}),{kind:kd}))
   prod.cap.push(it(0,a,b,y+h,kd==='cushion'?[w*.98,.006,w*.98]:[w*1.02,h*.42,w*1.02],kit.jitter(cap,{l:.03})))
   prod.label.push(it(0,a,b+w/2+.001,y+h*.15,[w*.55,h*.6,1],'#ffffff',{slot}))}
  return k.pitch*(w/k.w)
 }
 K.shelves.forEach((y,si)=>{for(let bi=0;bi<K.bays;bi++){
  const a0=-L/2+bi*bw+.04,a1=a0+bw-.08,kinds=K.plan[si][bi]
  for(const [row,b] of [[0,hb+.02+sd-.045],[1,hb+.02+sd-.135]]){
   let a=a0,j=0
   while(a<a1){const kd=kinds[(j++ +row)%kinds.length],k=K.kinds[kd];if(a+k.pitch>a1)break
    if(kit.rand()<=K.fill)emit(kd,a+k.pitch/2,b,y+.008,F.ry+(kit.rand()-.5)*.08,si);a+=k.pitch}
  }}})
 // 카운터: 테스터 판 + 테스터 + 거울
 for(let bi=0;bi<K.bays;bi++){const ac=-L/2+(bi+.5)*bw
  fx.glass.push(boxItem(F,ac,.06,K.base+.03,.56,.012,.2,'#f0f0ee'))
  let a=ac-.24;const kinds=K.plan[1][bi]
  for(let j=0;j<6;j++){emit(kinds[j%kinds.length],a+.04,.06,K.base+.042,F.ry,9,true);a+=.08}
  if(bi!==1){fx.gold.push(boxItem(F,ac+(bi?-1:1)*.0,-.1,K.base+.03,.2,.012,.08,col.gold))
   fx.gold.push(boxItem(F,ac,-.1,K.base+.042,.21,.31,.014,col.gold))
   fx.mirror.push(boxItem(F,ac,-.092,K.base+.052,.19,.29,.004,col.mirror))}
 }
 const B=[]
 kit.define('bullet',l=>{const g=new THREE.CylinderGeometry(.5,.5,1,l?6:10,1);const p=g.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)>0)p.setY(k,.5-(p.getX(k)+.5)*.45);g.translate(0,.5,0);g.computeVertexNormals();return g})
 B.push(kit.batch({name:'cosme-bullet',spot:S,role:'product-part',items:prod.bullet,parts:[{geo:'bullet',mat:'satin'}]}))
 B.push(kit.batch({name:'cosme-cyl',spot:S,role:'product',items:prod.cyl,parts:[{geo:'cyl',mat:'gloss'}]}))
 B.push(kit.batch({name:'cosme-tube',spot:S,role:'product',items:prod.tube,parts:[{geo:'tube',mat:'satin'}]}))
 B.push(kit.batch({name:'cosme-cap',spot:S,role:'product-part',items:prod.cap,parts:[{geo:'cyl',mat:'metal'}]}))
 B.push(kit.batch({name:'cosme-label',spot:S,role:'label',items:prod.label,parts:[{geo:'panel',mat:'matte',atlas:'cosme',lods:[0,0,null]}]}))
 B.push(kit.batch({name:'cosme-sign',spot:S,role:'fixture',items:sign,parts:[{geo:'panel',mat:'glow',atlas:'cosmeSign'}]}))
 B.push(kit.boxes('cosme-carcass','satin',fx.carcass,{spot:S}))
 B.push(kit.boxes('cosme-accent','satin',fx.accent,{spot:S}))
 B.push(kit.boxes('cosme-gold','metal',fx.gold,{spot:S}))
 B.push(kit.boxes('cosme-counter','gloss',fx.counter,{spot:S}))
 B.push(kit.boxes('cosme-glass','gloss',fx.glass,{spot:S,role:'shelf'}))
 B.push(kit.boxes('cosme-glow','glow',fx.glow,{spot:S}))
 B.push(kit.boxes('cosme-mirror','mirror',fx.mirror,{spot:S}))
 B.forEach(b=>addBatch('1F',S,scene,b))
 spot('cosme','1F',K.pose,B)
 return B
}

// ---------- 7) 검사용 ----------
function boundsOf(B,filter){
 const box=new THREE.Box3(),b=new THREE.Box3(),m=new THREE.Matrix4()
 for(const x of B)for(const ms of x.meshes[0]){if(ms.userData.p80.part)continue
  for(let k=0;k<ms.count;k++){if(filter&&!filter(x.items[ms.userData.ids[k]]))continue;ms.getMatrixAt(k,m);b.copy(ms.geometry.boundingBox).applyMatrix4(m);box.union(b)}}
 return [...box.min.toArray(),...box.max.toArray()].map(v=>+v.toFixed(3))
}
function spot(id,floor,pose,B){P.spots.push({id,floor,pose,box:boundsOf(B)});P.built[id]=B}
P.items=id=>{
 const B=P.built[id]||P.built[(P.spots.find(s=>s.id===id)||{}).of];if(!B)return []
 const out=[],m=new THREE.Matrix4(),b=new THREE.Box3(),c=new THREE.Color()
 for(const x of B)for(const ms of x.meshes[0]){
  const d=ms.userData.p80;if(d.part)continue // 부품 0(몸통)만
  for(let k=0;k<ms.count;k++){ms.getMatrixAt(k,m);b.copy(ms.geometry.boundingBox).applyMatrix4(m);ms.getColorAt(k,c)
   const it=x.items[ms.userData.ids[k]]
   const o={role:d.role,box:[...b.min.toArray(),...b.max.toArray()].map(v=>+v.toFixed(4)),color:'#'+c.getHexString(),name:d.name}
   if(it&&it.shelf!=null)o.shelf=it.shelf
   out.push(o)}
 }
 return out
}
P.stats=()=>{
 const st=document.getElementById('status')?.textContent||'',floor=document.body.dataset.floor
 let tri=0,calls=0
 for(const b of Object.values(P.batches))if(b.floor===floor)for(const x of b.list){tri+=x.triangles();calls+=x.calls()}
 return {floor,status:st,added:{calls,triangles:Math.round(tri)},renderer:{...(window.R?.info?.render||{})}}
}
})()
