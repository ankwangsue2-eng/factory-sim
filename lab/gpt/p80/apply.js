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
// ---------- 5) B1: 와인 벽 + 섬, 창고 랙 ----------
const wineDir=d=>[-Math.cos(d*Math.PI/180),-Math.sin(d*Math.PI/180)]
function b1Cuts(tab){
 const W=tab.wine,cuts=[]
 for(const u of W.wall.units)cuts.push({c:u.c,u:wineDir(u.deg),hl:W.wall.len/2+.02,nFront:.245,nBack:.212,y0:.012,y1:2.32})
 for(const s of W.islands)cuts.push({c:s.c,u:s.u,hl:W.island.len/2+.04,nFront:.53,nBack:.53,y0:.012,y1:1.35})
 const R=tab.rack
 for(const r of R.rows)cuts.push({box:[r.x0-.03,.012,R.z0-.08,r.x0+R.width+.03,R.height+.15,R.z1+.08]})
 return cuts
}
function installB1(r){
 const X=r.p80;if(!X||!X.group)throw Error('B1 손잡이 없음')
 const T=THREE,t0=performance.now(),tab=TB()
 const cut=cutGroup(X.group,b1Cuts(tab))
 const kit=P.kitB1=PRODKIT.create(T,{seed:80})
 labelAtlases(kit)
 buildWine(kit,X.scene,tab.wine)
 buildRack(kit,X.scene,tab.rack)
 P.statsB1={cut,ms:Math.round(performance.now()-t0)}
 lod('B1',X.pose[5],r);X.dirty()
}
function labelAtlases(kit){
 const L=TB().labels,W=TB().wine
 kit.atlas('wine',L.wine.map((t,i)=>({t,s:['Bordeaux','Bourgogne','Blanc','Brut'][i>>3]+' · 20'+(14+i%9),bg:['#f1ead8','#efe6cf','#f6f3ea','#1f1f22'][i>>3],ink:i>>3===3?'#d9c08a':'#2b2a28',mark:i%3===0,accent:'#7a2030'})))
 // 가격표: 흰 바탕·검은 값·작은 이름(가짜)
 kit.atlas('price',W.prices.map((p,i)=>({p,n:L.wine[i*2%32]})),{cols:4,rows:4,w:512,h:256,draw:(g,w,h,c)=>{
  g.fillStyle='#fbfaf6';g.fillRect(0,0,w,h);g.fillStyle='#7a2030';g.fillRect(0,0,w*.06,h)
  g.fillStyle='#2b2a28';g.textAlign='left';g.textBaseline='middle'
  g.font=`500 ${Math.round(h*.22)}px Georgia,serif`;g.fillText(c.n,w*.12,h*.3,w*.84)
  g.font=`700 ${Math.round(h*.36)}px Arial,sans-serif`;g.fillText(c.p,w*.12,h*.7,w*.84)}})
 // 구역 머리판: 어두운 판 + 금색 글
 kit.atlas('zone',W.zoneNames.map(([e,k])=>({e,k})),{cols:1,rows:4,w:1024,h:512,draw:(g,w,h,c)=>{
  g.fillStyle='#2a1c1a';g.fillRect(0,0,w,h);g.fillStyle='#C9AE7C';g.textAlign='center';g.textBaseline='middle'
  g.font=`600 ${Math.round(h*.42)}px Georgia,'Times New Roman',serif`;g.fillText(c.e,w*.38,h*.54,w*.6)
  g.font=`500 ${Math.round(h*.3)}px 'Noto Sans KR',sans-serif`;g.fillText(c.k,w*.8,h*.54,w*.34)
  g.fillRect(w*.67,h*.25,2,h*.5)}})
 kit.atlas('carton',L.carton.map((t,i)=>({t})),{cols:4,rows:4,draw:(g,w,h,c,i)=>{
  g.fillStyle='#f4efe6';g.fillRect(0,0,w,h)              // 인스턴스 색(종이색)이 곱해짐
  g.fillStyle='#d9cdb5';g.fillRect(w*.42,0,w*.16,h)        // 테이프 띠
  g.fillStyle='#3d3a35';g.font=`700 ${Math.round(h*.12)}px Arial,sans-serif`;g.textAlign='center';g.fillText(c.t,w/2,h*.32,w*.8)
  g.strokeStyle='#3d3a35';g.lineWidth=3;g.strokeRect(w*.12,h*.55,w*.3,h*.3)
  g.beginPath();g.moveTo(w*.7,h*.85);g.lineTo(w*.7,h*.58);g.moveTo(w*.62,h*.66);g.lineTo(w*.7,h*.56);g.lineTo(w*.78,h*.66);g.stroke()}})
 // 랙 칸 번호표: 노란 판 + 검은 글(A-01 …), 끝 판(A열)
 const R=TB().rack,bays=Math.round((R.z1-R.z0)/R.bay),cells=[]
 for(const r of R.rows){for(let k=1;k<=bays;k++)cells.push({t:r.name+'-'+String(k).padStart(2,'0')});cells.push({t:r.name+'열',big:1})}
 kit.atlas('bay',cells,{cols:8,rows:8,w:1024,h:512,draw:(g,w,h,c)=>{
  g.fillStyle=c.big?'#1f4f86':'#f3c623';g.fillRect(0,0,w,h);g.fillStyle=c.big?'#ffffff':'#1a1a1a';g.textAlign='center';g.textBaseline='middle'
  g.font=`800 ${Math.round(h*(c.big?.55:.5))}px Arial,'Noto Sans KR',sans-serif`;g.fillText(c.t,w/2,h*.55,w*.9)}})
 P.bayCell=(row,k)=>{const i=R.rows.findIndex(r=>r.name===row);return i*(bays+1)+(k==='end'?bays:k)}
}
function buildWine(kit,scene,W){
 const S='wine',fx={wood:[],back:[],metal:[],glow:[]},bottles=[],tags=[],zones=[]
 const w=W.wall,prevG=[],prevF=[]
 const tag=(F,a,b,y,extra)=>tags.push(Object.assign({p:F.at(a,b,y),r:F.ry,s:[.085,.034,1],color:'#ffffff',slot:Math.floor(kit.rand()*16)},extra))
 w.units.forEach((U,ui)=>{
  const F=frame(U.c,wineDir(U.deg)),L=w.len,D=w.depth,H=w.height,hb=-D/2,Z=w.zones[U.zone]
  fx.back.push(boxItem(F,0,hb+.035,0,L,H,.02,w.back))
  for(const s of [-1,1])fx.wood.push(boxItem(F,s*(L/2-.016),0,0,.032,H,D,w.wood))
  fx.wood.push(boxItem(F,0,0,w.plinth,.024,w.crown-w.plinth,D-.03,w.wood))
  fx.metal.push(boxItem(F,0,.005,0,L-.01,w.plinth,D-.03,w.metal))
  fx.back.push(boxItem(F,0,0,w.crown,L,H-w.crown,D,w.back))
  fx.glow.push(boxItem(F,0,D/2-.03,w.crown-.012,L-.08,.008,.02,w.led))
  zones.push({p:F.at(0,D/2+.003,w.crown+.025),r:F.ry,s:[L*.78,.14,1],color:'#ffffff',slot:U.zone,unit:ui})
  w.shelves.forEach((y,si)=>{
   const sd=w.shelfDepth,sb=hb+.045+sd/2
   fx.wood.push(boxItem(F,0,sb,y,L-.064,w.shelfT,sd,w.wood,{shelf:si}))
   if(si)fx.glow.push(boxItem(F,0,sb+sd/2-.03,y-.006,L-.09,.006,.014,w.led))
   // 가격표: 칸마다 3장(선반 앞 모서리)
   for(const a of [-.75,-.28,.28,.75])tag(F,a+(kit.rand()-.5)*.06,sb+sd/2+.003,y-.03,{unit:ui})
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
 // 섬 진열대 5개(병 간격 넓힘, 칸마다 가격표)
 const I=W.island,prevI=[]
 W.islands.forEach((isl,ii)=>{
  const F=frame(isl.c,isl.u),key='island'+ii
  fx.metal.push(boxItem(F,0,0,0,I.len,.08,I.depth,I.base,{unit:key}))
  I.tiers.forEach(([y,hd],ti)=>{
   fx.wood.push(boxItem(F,0,0,.08,I.len-.04,y-.08,2*hd,I.wood,{shelf:ti,unit:key}))
   for(const s of [-1,1]){
    fx.metal.push(boxItem(F,0,s*hd,y-.006,I.len-.04,.012,.012,'#b8964e',{unit:key}))
    for(const a of [-.8,0,.8]){const it={p:F.at(a,s*(hd+.003),y-.045),r:F.ry+(s<0?Math.PI:0),s:[.085,.034,1],color:'#ffffff',slot:Math.floor(kit.rand()*16),unit:key};tags.push(it)}
   }
   for(const s of [-1,1]){
    const bOff=ti<2?s*(hd-.085):s*.085,n=Math.floor((I.len-.1)/I.pitch),Z=W.wall.zones[(ti+(s>0?1:0)+ii)%4]
    for(let k=0;k<n;k++){
     if(kit.rand()>I.fill)continue
     const a=-I.len/2+.05+(k+.5)*(I.len-.1)/n,g=kit.pick(Z.glass,prevI);prevI.push(g)
     const hs=Z.h[0]+(Z.h[1]-Z.h[0])*kit.rand(),ws=Z.w?Z.w[0]+(Z.w[1]-Z.w[0])*kit.rand():1
     bottles.push({p:F.at(a,bOff,y),r:F.ry+(s<0?Math.PI:0)+(kit.rand()-.5)*.25,s:[ws,hs,ws],
      color:kit.jitter(g,{l:.03}),color2:kit.jitter(kit.pick(Z.foil,[]),{l:.04}),slot:Z.slots[Math.floor(kit.rand()*Z.slots.length)],shelf:10+ti,unit:key})
    }
   }
  })
 })
 const byUnit=it=>String(it.unit)
 const B=[]
 B.push(kit.batch({name:'wine-bottles',spot:S,role:'product',items:bottles,chunkKey:byUnit,midChunks:3,lod:[4.5,20],parts:[
  {geo:'wineGlass',mat:'glass'},{geo:'wineCap',mat:'foil'},{geo:'wineLabel',mat:'matte',atlas:'wine',color:'#ffffff'}]}))
 B.push(kit.batch({name:'wine-price',spot:S,role:'label',items:tags,chunkKey:byUnit,parts:[{geo:'panel',mat:'matte',atlas:'price',lods:[0,null,null]}]}))
 B.push(kit.batch({name:'wine-zone',spot:S,role:'sign',items:zones,parts:[{geo:'panel',mat:'matte',atlas:'zone',lods:[0,0,0]}]}))
 B.push(kit.boxes('wine-wood','satin',fx.wood,{spot:S,role:'shelf'}))
 B.push(kit.boxes('wine-back','matte',fx.back,{spot:S}))
 B.push(kit.boxes('wine-metal','metal',fx.metal,{spot:S}))
 B.push(kit.boxes('wine-glow','glow',fx.glow,{spot:S}))
 B.forEach(b=>addBatch('B1',S,scene,b))
 spot('wine','B1',W.pose,B)
 P.spots.push({id:'wineIsland',floor:'B1',pose:W.poseIsland,box:boundsOf(B,it=>String(it.unit)==='island4'),of:'wine'})
}
function buildRack(kit,scene,R){
 const S='rack',stacks=[],up=[],brace=[],beam=[],deck=[],yel=[],pal=[],ctn=[],film=[],tags=[],prev=[]
 const nb=Math.round((R.z1-R.z0)/R.bay),bay=(R.z1-R.z0)/nb
 kit.define('pallet',l=>{const L=1.0,Wd=1.1,b=[]
  if(l>0){const g=new THREE.BoxGeometry(L,.144,Wd);g.translate(0,.072,0);return g}
  // 스트링거 팔레트: 긴 받침 3(지게차 홈 2) + 윗판 7 = 상자 10개(120△)
  for(const x of [-.45,0,.45])b.push([x,.061,0,.09,.1,Wd])
  for(let k=0;k<7;k++)b.push([0,.122,-.5+k*(1/6)*1.0,L,.022,.1])
  return kit.mergeBoxes(b)})
 kit.define('ctn',l=>{const g=new THREE.BoxGeometry(1,1,1).toNonIndexed();g.translate(0,.5,0) // 밑면(안 보임) 뺌: 12→10△
  const keep=n=>{const a=g.attributes[n],s=a.itemSize,arr=new a.array.constructor(a.count*s-6*s);arr.set(a.array.subarray(0,18*s));arr.set(a.array.subarray(24*s),18*s);g.setAttribute(n,new THREE.BufferAttribute(arr,s))}
  for(const n of ['position','normal','uv'])keep(n);return g})
 const C=R.carton,colorOf=()=>{const q=kit.rand();return q<.62?kit.pick(C.kraft,prev):q<.84?kit.pick(C.white,[]):kit.pick(C.print,[])}
 for(const row of R.rows){
  const sides=[[row.x0,-1],[row.x0+R.width,1]]
  for(const [xf,dir] of sides){
   const xb=xf-dir*1.0,key0=row.name+dir;let key=key0
   for(let k=0;k<=nb;k++){const z=R.z0+k*bay
    for(const x of [xf-dir*.045,xb+dir*.045])up.push({p:[x,0,z],s:[R.upright,R.height,.07],color:R.colors.upright,row:key})
    for(const y of [.15,1.75,3.3])up.push({p:[(xf+xb)/2,y,z],s:[.92,.035,.03],color:R.colors.upright,row:key})
    for(const [y0,y1] of [[.15,1.75],[1.75,3.3]]){const dx=.92,dy=y1-y0,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*(k%2?1:-1)*dir
     brace.push({p:[(xf+xb)/2,(y0+y1)/2,z],q:[0,0,ang],s:[len,.028,.025],color:R.colors.upright,row:key})}
    for(const x of [xf-dir*.045,xb+dir*.045])yel.push({p:[x,0,z],s:[.14,.008,.12],color:'#55575a',row:key})
    if(k===0||k===nb){yel.push({p:[xf-dir*.06,0,z+(k?-1:1)*.08],s:[.18,.4,.07],color:'#e8b21a',row:key})
     // 줄 끝 판(A열 …): 끝 기둥 바깥, 사람 눈높이
     tags.push({p:[(xf+xb)/2,1.45,z+(k?1:-1)*.06],r:k?0:Math.PI,s:[.42,.2,1],color:'#ffffff',slot:P.bayCell(row.name,'end'),row:key})}
   }
   for(let k=0;k<nb;k++){const zc=R.z0+(k+.5)*bay;key=key0+'-'+Math.floor(k/3)
    R.beams.forEach((y,li)=>{
     if(y>0){for(const x of [xf-dir*.06,xb+dir*.06])beam.push({p:[x,y,zc],s:[.05,R.beamH,bay-.08],color:R.colors.beam,row:key})
      deck.push({p:[(xf+xb)/2,y+R.beamH,zc],s:[.95,.012,bay-.1],color:R.colors.deck,shelf:li,row:key})}
     // 칸 번호표: 앞 보(아래 단은 바닥 받침) 가운데
     tags.push({p:[xf+dir*.0-dir*.034,(y>0?y+.015:.03),zc],r:dir>0?Math.PI/2:-Math.PI/2,s:[.16,.075,1],color:'#ffffff',slot:P.bayCell(row.name,k),row:key})
     const top=y+(y>0?R.beamH+.012:0),room=(R.beams[li+1]??R.height+.6)-top-.16
     for(let j=0;j<R.perBay;j++){
      if(kit.rand()>R.fill)continue
      const zp=zc+(j-(R.perBay-1)/2)*1.2,xp=(xf+xb)/2+(kit.rand()-.5)*.03
      pal.push({p:[xp,top,zp],r:(kit.rand()-.5)*.02,color:kit.jitter(R.colors.wood,{l:.05}),shelf:li,row:key})
      // 상자 쌓기: 팔레트마다 크기·색 다르게, 위 몇 층은 다른 크기로 섞음
      let h0=top+.144,lim=Math.min(room,1.05),layer=0,maxW=0
      const wrap=kit.rand()<R.wrap
      while(layer<6){
       const sz=C.sizes[Math.floor(kit.rand()*C.sizes.length)],rot=kit.rand()<.5
       const sx=rot?sz[1]:sz[0],sw=rot?sz[0]:sz[1],sh=sz[2]
       if(h0+sh>top+.144+lim)break
       const nx=Math.max(1,Math.floor(.98/sx)),nz=Math.max(1,Math.floor(1.08/sw)),ny=Math.max(1,Math.min(Math.floor((top+.144+lim-h0)/sh),1+Math.floor(kit.rand()*3)))
       const col=colorOf();prev.push(col)
       for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){
        if(iy===ny-1&&layer>0&&kit.rand()<.1)continue
        ctn.push({p:[xp+(ix-(nx-1)/2)*sx,h0+iy*sh,zp+(iz-(nz-1)/2)*sw],r:(kit.rand()-.5)*.03,s:[sx-.006,sh-.004,sw-.006],
         color:kit.jitter(col,{l:.03,s:.03}),slot:Math.floor(kit.rand()*16),shelf:li,row:key})
       }
       h0+=ny*sh;layer++
       if(kit.rand()<.45)break
      }
      if(h0>top+.2)stacks.push({p:[xp,top+.144,zp],s:[.99,h0-top-.144,1.09],color:kit.jitter(prev[prev.length-1]||'#b88a5a',{l:.02}),slot:Math.floor(kit.rand()*16),row:key})
      if(wrap&&h0>top+.3)film.push({p:[xp,top+.13,zp],s:[1.01,h0-top-.12,1.11],color:'#e8eef0',row:key})
     }
    })
   }
  }
 }
 const byRow=it=>it.row
 const B=[]
 B.push(kit.batch({name:'rack-up',spot:S,role:'fixture',items:up.filter(i=>i.s[1]>1),parts:[{geo:'box',mat:'upright',lods:[0,0,0]}]}))
 // 그리기 수 아끼기: 가로대·가새·데크 = 쇠 한 묶음(가운데 원점 상자), 받침·보호대 = 보와 한 묶음
 const ctr=i=>Object.assign({},i,{p:[i.p[0],i.p[1]+i.s[1]/2,i.p[2]]})
 B.push(kit.batch({name:'rack-steel',spot:S,role:'fixture',items:[...up.filter(i=>i.s[1]<1).map(ctr),...brace,...deck.map(ctr)],parts:[{geo:'boxC',mat:'metal',lods:[0,0,0]}]}))
 B.push(kit.boxes('rack-beam','gloss',[...beam,...yel],{spot:S}))
 B.push(kit.batch({name:'rack-pallet',spot:S,role:'fixture',items:pal,chunkKey:byRow,lod:[4,20],parts:[{geo:'pallet',mat:'matte'}]}))
 B.push(kit.batch({name:'rack-carton',spot:S,role:'product',items:ctn,chunkKey:byRow,parts:[{geo:'ctn',mat:'matte',atlas:'carton',lods:[0,null,null]}]}))
 // 중간·멀리: 팔레트 위 상자 더미를 상자 1개로(삼각형 아낌)
 B.push(kit.batch({name:'rack-stack',spot:S,role:'product-far',items:stacks,parts:[{geo:'ctn',mat:'matte',atlas:'carton',lods:[null,0,0]}]}))
 B.push(kit.batch({name:'rack-film',spot:S,role:'fixture',items:film,parts:[{geo:'box',mat:'film',lods:[0,0,null]}]}))
 B.push(kit.batch({name:'rack-tag',spot:S,role:'label',items:tags,parts:[{geo:'panel',mat:'matte',atlas:'bay',lods:[0,0,null]}]}))
 B.forEach(b=>addBatch('B1',S,scene,b))
 spot('rack','B1',R.pose,B)
}

// ---------- 6) 1F 화장품 벽 + 뷰티 테이블 ----------
function cutIndexed(root,box){ // 1F 굳힌(인덱스) 모양: 월드 상자 안 삼각형을 인덱스에서 뺌
 const v=new THREE.Vector3();let removed=0
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh||o.userData?.p80||o.parent?.userData?.p80||o.parent?.parent?.userData?.p80)return
  if(o.isInstancedMesh){ // 낱개 상자(인스턴스): 가운데가 상자 안이면 크기 0
   const m=new THREE.Matrix4(),z=new THREE.Matrix4().makeScale(0,0,0);let hit=0
   for(let k=0;k<o.count;k++){o.getMatrixAt(k,m);v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld)
    if(v.x>=box[0]&&v.x<=box[3]&&v.y>=box[1]&&v.y<=box[4]&&v.z>=box[2]&&v.z<=box[5]){o.setMatrixAt(k,z);hit++}}
   if(hit){o.instanceMatrix.needsUpdate=true;removed+=hit}
   return}
  if(!o.geometry?.index)return
  const g=o.geometry,p=g.attributes.position,ix=g.index.array,keep=[]
  let gb=g.boundingBox||(g.computeBoundingBox(),g.boundingBox);const wb=gb.clone().applyMatrix4(o.matrixWorld)
  if(wb.max.x<box[0]||wb.min.x>box[3]||wb.max.y<box[1]||wb.min.y>box[4]||wb.max.z<box[2]||wb.min.z>box[5])return
  for(let t=0;t<ix.length;t+=3){let x=0,y=0,z=0
   for(let k=0;k<3;k++){v.fromBufferAttribute(p,ix[t+k]).applyMatrix4(o.matrixWorld);x+=v.x/3;y+=v.y/3;z+=v.z/3}
   if(x>=box[0]&&x<=box[3]&&y>=box[1]&&y<=box[4]&&z>=box[2]&&z<=box[5]){removed++;continue}
   keep.push(ix[t],ix[t+1],ix[t+2])}
  if(keep.length!==ix.length){g.setIndex(new THREE.BufferAttribute(new (ix.constructor)(keep),1))}
 })
 return removed
}
function install1F(r){
 const tab=TB();if(!tab.cosme)return
 const C=r.C,T=THREE,t0=performance.now()
 const kit=P.kit1F=PRODKIT.create(T,{seed:81})
 const removed=tab.cosme.cutOld?cutIndexed(C.scene,tab.cosme.cutOld.box):0
 // 1F 장면(C.scene)은 평면 좌표계라서, 월드 좌표로 만든 묶음을 그 역행렬 아래에 둠
 C.scene.updateMatrixWorld(true)
 const holder=new T.Group();holder.name='p80 1F';holder.matrixAutoUpdate=false;holder.userData.p80={holder:1}
 holder.matrix.copy(C.scene.matrixWorld).invert();C.scene.add(holder)
 const B=buildCosme(kit,holder,tab.cosme)
 // 1F 단면(바닥 위 1.8 m 자르기)과 같은 자르기 면: 간판(2 m 위)은 안 잘리게 빼고 씀
 const count=new Map();C.scene.traverse(o=>{const m=o.material;if(o.isMesh&&m&&m.clippingPlanes&&m.clippingPlanes.length)count.set(m.clippingPlanes,(count.get(m.clippingPlanes)||0)+1)})
 const planes=[...count.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]
 if(planes)for(const b of B)b.group.traverse(o=>{if(o.material)o.material.clippingPlanes=planes})
 P.stats1F={ms:Math.round(performance.now()-t0),clip:!!planes,removedOld:removed}
 r.p80dirty()
}
function buildCosme(kit,scene,K){
 const S='cosme',L=K.len,D=K.depth,hb=-D/2,F=frame(K.c,K.u),col=K.colors,st=K.style
 const fx={carcass:[],back:[],accent:[],gold:[],counter:[],glass:[],glow:[],mirror:[]},sign=[],cards=[],prices=[]
 const prod={cyl:[],box:[],tube:[],bullet:[],cap:[],label:[]}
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
  mark(g,w*.22,h/2,h*.28,'#FFFFFF')
  g.fillStyle='#FFFFFF';g.font=font(h*.5);g.textBaseline='middle';g.textAlign='left'
  g.fillText(st.name,w*.33,h*.52,w*.62)}})
 // 칸 머리 카드(LIP 립 …) + 가격표 + TESTER 카드
 kit.atlas('cosmeCard',[...K.bayNames.map(([e,k])=>({e,k})),...K.prices.map(p=>({p})),{e:'TESTER',k:'테스터'}],{cols:4,rows:4,w:1024,h:512,draw:(g,w,h,c)=>{
  g.fillStyle=c.p?'#ffffff':'#F7F3EF';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle'
  if(c.p){g.fillStyle='#B98A78';g.fillRect(0,0,w,h*.12);g.fillStyle='#2b2a28';g.font=`700 ${Math.round(h*.42)}px Arial,sans-serif`;g.fillText(c.p,w/2,h*.6,w*.9);return}
  g.strokeStyle='#B98A78';g.lineWidth=6;g.strokeRect(8,8,w-16,h-16)
  g.fillStyle='#7d5646';g.font=font(h*.34);g.fillText(c.e,w/2,h*.38,w*.86);g.font=`500 ${Math.round(h*.24)}px 'Noto Sans KR',sans-serif`;g.fillText(c.k,w/2,h*.72,w*.86)}})
 const priceSlot=()=>3+Math.floor(kit.rand()*K.prices.length),testerSlot=3+K.prices.length
 // 몸체: 밝은 아이보리(분홍 막 없앰), 하부장만 로즈, 상판은 짙은 돌
 fx.back.push(boxItem(F,0,hb+.01,0,L,K.top,.02,col.back))
 for(const s of [-1,1]){fx.carcass.push(boxItem(F,s*(L/2-.015),0,0,.03,K.top,D,col.carcass));fx.gold.push(boxItem(F,s*(L/2-.015),D/2+.001,0,.034,K.top,.004,col.gold))}
 fx.carcass.push(boxItem(F,0,0,0,L-.06,K.base,D-.02,col.carcass)) // 하부장 = 아이보리(분홍 막 없앰), 로즈는 띠만
 fx.accent.push(boxItem(F,0,.004,K.base-.07,L-.06,.05,D-.02,col.accent))
 fx.accent.push(boxItem(F,0,.004,0,L-.06,.08,D-.04,col.accent))
 fx.counter.push(boxItem(F,0,.01,K.base,L-.04,.03,D+.02,col.counter))
 for(const y of [.32,.6])fx.gold.push(boxItem(F,0,D/2-.008,y,L-.08,.006,.006,col.gold))
 for(let k=0;k<6;k++){const a=-L/2+L/12+k*L/6;for(const y of [.44,.72])fx.gold.push(boxItem(F,a,D/2-.005,y,.1,.012,.014,col.gold))}
 // 간판 띠: 선반 위(1.92~2.14), 선반을 안 가림
 fx.carcass.push(boxItem(F,0,0,K.sign[0],L,K.top-K.sign[0],D,col.carcass))
 sign.push({p:F.at(0,D/2+.002,K.sign[0]+.012),r:F.ry,s:[L*.42,K.sign[1]-K.sign[0]-.02,1],color:'#ffffff',slot:0})
 const sd=K.shelfDepth,bw=L/K.bays,sb=hb+.02+sd/2
 for(let i=1;i<K.bays;i++){const a=-L/2+i*bw;fx.carcass.push(boxItem(F,a,sb,K.base+.03,.022,K.sign[0]-K.base-.03,sd,col.carcass));fx.gold.push(boxItem(F,a,hb+.02+sd+.001,K.base+.03,.026,K.sign[0]-K.base-.03,.004,col.gold))}
 // 칸 머리 카드(간판 띠 바로 아래)
 for(let bi=0;bi<K.bays;bi++)cards.push({p:F.at(-L/2+(bi+.5)*bw,hb+.02+sd+.004,K.sign[0]-.11),r:F.ry,s:[.3,.09,1],color:'#ffffff',slot:bi})
 const prev={}
 const it=(aa,bb,yy,s,c,extra)=>Object.assign({p:F.at(aa,bb,yy),r:F.ry+(kit.rand()-.5)*.06,s,color:c},extra)
 function emit(kd,a,b,y,shelf,tester){
  const k=K.kinds[kd],body=kit.pick(k.body,prev[kd]=prev[kd]||[]);prev[kd].push(body)
  const cap=kit.pick(k.cap,[]),w=k.w*(.95+kit.rand()*.1),h=k.h*(.94+kit.rand()*.12),d=k.d
  const slot=tester?31:kd==='cushion'?16+Math.floor(kit.rand()*8):Math.floor(kit.rand()*16)
  if(kd==='lipstick'){prod.cyl.push(it(a,b,y,[w,h*.6,w],kit.jitter(body,{l:.03}),{kind:kd,shelf}))
   prod.bullet.push(it(a,b,y+h*.6,[w*.66,h*.4,w*.66],kit.jitter(cap,{l:.03}),{shelf}))
   prod.label.push(it(a,b+w/2+.001,y+h*.1,[w*.8,h*.3,1],'#ffffff',{slot}))}
  else if(kd==='tube'){prod.cap.push(it(a,b,y,[w*.8,.028,w*.8],kit.jitter(cap,{l:.03}),{shelf}));prod.tube.push(it(a,b,y+.028,[w,h-.028,w],kit.jitter(body,{l:.03}),{kind:kd,shelf}))
   prod.label.push(it(a,b+w/2+.001,y+.06,[w*.66,h*.4,1],'#ffffff',{slot}))}
  else if(kd==='box'){prod.box.push(it(a,b,y,[w,h,d],kit.jitter(body,{l:.03}),{kind:kd,shelf}))
   prod.label.push(it(a,b+d/2+.0008,y+h*.15,[w*.9,h*.7,1],'#ffffff',{slot}))}
  else {prod.cyl.push(it(a,b,y,[w,h,w],kit.jitter(body,{l:.03}),{kind:kd,shelf}))
   const capS=kd==='cushion'?[w*.98,.008,w*.98]:kd==='jar'?[w*1.02,h*.4,w*1.02]:[w*.55,h*.28,w*.55]
   prod.cap.push(it(a,b,y+h,capS,kit.jitter(cap,{l:.03}),{shelf}))
   prod.label.push(it(a,b+w/2+.001,y+h*.15,[w*.6,Math.min(h*.62,.08),1],'#ffffff',{slot}))}
  return k.pitch
 }
 K.shelves.forEach((y,si)=>{
  fx.glass.push(boxItem(F,0,sb,y,L-.06,.01,sd,col.glass,{shelf:si}))
  fx.gold.push(boxItem(F,0,sb+sd/2+.001,y-.004,L-.06,.016,.004,col.gold))
  fx.glow.push(boxItem(F,0,sb+sd/2-.02,y-.007,L-.08,.004,.01,col.led))
  for(let bi=0;bi<K.bays;bi++){
   const kinds=K.plan[si][bi],ac=-L/2+(bi+.5)*bw
   if(kinds[0]==='mirror')continue
   for(const pa of [-.3,.3])prices.push({p:F.at(ac+pa,sb+sd/2+.004,y-.03),r:F.ry,s:[.075,.032,1],color:'#ffffff',slot:priceSlot()})
   const a0=-L/2+bi*bw+.05,a1=a0+bw-.1
   for(const [row,b] of [[0,hb+.02+sd-.05],[1,hb+.02+sd-.16]]){
    let a=a0,j=0
    while(a<a1){const kd=kinds[(j++ +row)%kinds.length],k=K.kinds[kd];if(a+k.pitch>a1)break
     if(kit.rand()<=K.fill)emit(kd,a+k.pitch/2,b,y+.01,si);a+=k.pitch}
   }
  }
 })
 // 가운데 칸: 큰 거울(뒤판) + 테두리
 const mid=0,mh0=K.shelves[1]-.02,mh1=K.sign[0]-.04
 fx.gold.push(boxItem(F,mid,hb+.028,mh0-.015,bw*.78+.03,mh1-mh0+.03,.008,col.gold))
 fx.mirror.push(boxItem(F,mid,hb+.034,mh0,bw*.78,mh1-mh0,.004,col.mirror))
 // 카운터 위: 테스터(카드 + 제품 줄) — 쟁반 없이 상판 위에 바로
 const ctop=K.base+.03
 for(let bi=0;bi<K.bays;bi++){const ac=-L/2+(bi+.5)*bw
  const kinds=bi===0?['lipstick','lipstick','cushion']:bi===1?['cushion','toner','lipstick','serum']:['toner','serum','jar','tube']
  let a=ac-.4
  for(let j=0;j<8&&a<ac+.4;j++){const kd=kinds[j%kinds.length];a+=emit(kd,a+K.kinds[kd].pitch/2,.02,ctop,9,true)}
  cards.push({p:F.at(ac,D/2+.012,K.base-.005),r:F.ry,s:[.22,.066,1],color:'#ffffff',slot:testerSlot})
  if(bi!==1){ // 탁상 거울(받침 + 판), 상판 위에 섬
   fx.gold.push(boxItem(F,ac+(bi?-.38:.38),-.08,ctop,.14,.012,.08,col.gold))
   fx.gold.push(boxItem(F,ac+(bi?-.38:.38),-.1,ctop+.012,.16,.24,.012,col.gold))
   fx.mirror.push(boxItem(F,ac+(bi?-.38:.38),-.092,ctop+.022,.145,.22,.004,col.mirror))}
 }
 // 뷰티 테이블(옛 카운터 자리): 로즈 받침 + 짙은 돌 상판 + 쿠션·립 진열 + 거울 2
 const Tb=K.table,G=frame(Tb.c,Tb.u),tt=Tb.h
 fx.accent.push(Object.assign(boxItem(G,0,0,0,Tb.len-.06,tt-.03,Tb.depth-.08,col.accent),{}))
 fx.counter.push(boxItem(G,0,0,tt-.03,Tb.len,.03,Tb.depth,col.counter))
 fx.gold.push(boxItem(G,0,0,.0,Tb.len-.02,.05,Tb.depth-.06,col.gold))
 const emitG=(kd,a,b)=>{const save=F.at;F.at=G.at;const sr=F.ry;F.ry=G.ry;const p=emit(kd,a,b,tt,20);F.at=save;F.ry=sr;return p}
 for(const side of [-1,1]){let a=-Tb.len/2+.08,j=0;const kinds=side<0?['cushion','lipstick','lipstick']:['lipstick','toner','serum','cushion']
  while(a<Tb.len/2-.3){const kd=kinds[j++%kinds.length];a+=emitG(kd,a+K.kinds[kd].pitch/2,side*.2)}
 }
 for(const s of [-1,1]){fx.gold.push(boxItem(G,Tb.len/2-.15,s*.0,tt,.14,.012,.08,col.gold));fx.mirror.push(Object.assign(boxItem(G,Tb.len/2-.15,s*.006,tt+.012,.13,.2,.004,col.mirror),{r:G.ry+(s<0?Math.PI:0)}))}
 cards.push({p:G.at(0,Tb.depth/2+.002,tt-.09),r:G.ry,s:[.3,.07,1],color:'#ffffff',slot:testerSlot})
 const B=[]
 kit.define('bullet',l=>{const g=new THREE.CylinderGeometry(.5,.5,1,l?6:10,1);const p=g.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)>0)p.setY(k,.5-(p.getX(k)+.5)*.45);g.translate(0,.5,0);g.computeVertexNormals();return g})
 B.push(kit.batch({name:'cosme-cyl',spot:S,role:'product',items:prod.cyl,parts:[{geo:'cyl',mat:'gloss'}]}))
 B.push(kit.batch({name:'cosme-box',spot:S,role:'product',items:prod.box,parts:[{geo:'box',mat:'satin'}]}))
 B.push(kit.batch({name:'cosme-tube',spot:S,role:'product',items:prod.tube,parts:[{geo:'tube',mat:'satin'}]}))
 B.push(kit.batch({name:'cosme-bullet',spot:S,role:'product-part',items:prod.bullet,parts:[{geo:'bullet',mat:'satin'}]}))
 B.push(kit.batch({name:'cosme-cap',spot:S,role:'product-part',items:prod.cap,parts:[{geo:'cyl',mat:'metal'}]}))
 B.push(kit.batch({name:'cosme-label',spot:S,role:'label',items:prod.label,parts:[{geo:'panel',mat:'matte',atlas:'cosme',lods:[0,0,null]}]}))
 B.push(kit.batch({name:'cosme-sign',spot:S,role:'sign',items:sign,parts:[{geo:'panel',mat:'glow',atlas:'cosmeSign'}]}))
 B.push(kit.batch({name:'cosme-card',spot:S,role:'sign',items:[...cards,...prices],parts:[{geo:'panel',mat:'matte',atlas:'cosmeCard',lods:[0,0,null]}]}))
 B.push(kit.boxes('cosme-carcass','satin',fx.carcass,{spot:S}))
 B.push(kit.boxes('cosme-back','matte',fx.back,{spot:S}))
 B.push(kit.boxes('cosme-accent','satin',fx.accent,{spot:S}))
 B.push(kit.boxes('cosme-gold','metal',fx.gold,{spot:S}))
 B.push(kit.boxes('cosme-counter','satin',fx.counter,{spot:S}))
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
