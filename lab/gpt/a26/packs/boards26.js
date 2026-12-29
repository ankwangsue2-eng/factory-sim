/* AN'S | pictures for boards and screens that had none. One list for every floor.
   x,y = plan position of the face centre, z = its height above the floor, w = width in metres.
   The height always follows the picture (or its crop), so nothing is stretched. face = side the reader stands on (or an angle).
   All pictures of a floor are packed on one page: one texture, one draw call (plus one for the cases, one for the TV glow). */
(function(g){
'use strict'
const PI=Math.PI,yaw={N:PI,E:PI/2,W:-PI/2,S:0}
// Food hall tills: the same names and prices as each shop's own board.
// Each one sits on the screen of that shop's counter (market.js, counter id), wherever the counter stands.
const till=(i,id)=>({file:'T'+i,draw:i,counter:id,z:1.2375,w:.375,h:.231})
const shops=[
 ['무쇠솥 곰탕','#5a3a24','나주곰탕','12,000','수육 곰탕 특','16,000','꼬리곰탕','21,000','수육 한 접시','28,000'],
 ['면가락 칼국수','#475743','바지락 칼국수','11,000','들깨 칼국수','11,500','얼큰 칼국수','11,000','고기만두','7,000'],
 ['도롱 분식','#8b4e34','국물 떡볶이','6,000','치즈 떡볶이','7,500','기본 김밥','4,500','모둠 튀김','6,500'],
 ['유즈나미 라멘','#23313c','유자 시오 라멘','12,000','쇼유 라멘','11,500','츠케멘','13,000','교자','6,500'],
 ['붉은등 반점','#912f31','짜장면','8,500','짬뽕','10,500','탕수육 소','19,000','볶음밥','9,500'],
 ['사테라 쌀국수','#4d6b45','양지 쌀국수','12,500','분짜','14,500','껌땀','13,500','월남쌈','8,500'],
 ['BUN & BRICK','#493432','클래식 치즈버거','11,500','더블 베이컨 버거','14,500','감자튀김 콘','5,500','밀크셰이크','7,000']]
const tv=(file,x,y,face,stand)=>({file,x,y,z:stand?.87:1.64,w:stand?1.506:1.969,h:stand?.828:1.087,face,glow:true})
const list={
 'B1':[...[1,2,3].map(i=>({file:'C'+i,x:42.05,y:-5.59+(i-1)*1.7,z:2.4,w:1.32,face:'E',body:.045,hang:3.6})),
  ...[25,23.4].map(y=>({file:'B01',x:21.628,y,z:1.108,w:.64,h:.802,face:'E'})),
  ...[2615,2617,2619,2621,2623,2625,2627].map((id,i)=>till(i+1,id))],
 '9F':[tv('B02',6.4,45.768,'S'),tv('B03',12.35,15.682,'N'),tv('B04',14.35,15.682,'N'),tv('B05',16.35,15.682,'N'),tv('B06',12.2,17.726,'N',1),tv('B07',16.5,17.726,'N',1),
  tv('B08',62.89,15.682,'N'),tv('B09',64.89,15.682,'N'),tv('B10',75.299,20.066,Math.atan2(-.994,-.111)),tv('B11',63.5,17.726,'N',1)],
 '10F':[{file:'A05',x:25.3,y:65.196,z:.965,w:.535,face:'S'},{file:'A05',x:54.7,y:65.196,z:.965,w:.535,face:'S'},{file:'B12',x:50.14,y:74.366,z:1.95,w:1,h:.56,face:'S'}],
 '11F':[{file:'B21',x:12.66,y:49.16,z:1.744,w:5.432,h:2.73,face:'N'},{file:'B22',x:75.833,y:38.06,z:1.61,w:4.256,h:2.013,face:'W'}],
 '13F':[{file:'B13',x:9.086,y:61.925,z:1.6,w:1.634,h:.914,face:'E'},{file:'B14',x:71.914,y:58.65,z:1.6,w:1.484,h:.824,face:'W'},
  {file:'B15',x:40,y:77.804,z:2.625,w:2.909,h:1.629,face:'S'},{file:'B16',x:34.05,y:74.594,z:2.735,w:1.879,h:1.049,face:'S'},{file:'B16',x:45.95,y:74.594,z:2.735,w:1.879,h:1.049,face:'S'},
  {file:'B17',x:12.72,y:48.587,z:1.6,w:2.03,face:'N'},{file:'B18',x:68.72,y:48.587,z:1.6,w:2.03,face:'N'}],
 '14F':[{file:'A11',x:43.55,y:72,z:2.3,w:1.2,face:'W',body:.06,hang:3.6}],
 '15F':[...[0,1,2,3,4,5].map(i=>({file:'A12',x:8.868,y:69-(i%3-1)*1.232,z:i<3?2.187:1.397,w:1.205,h:.768,face:'W',crop:[i%3/3,(i/3|0)/2,1/3,1/2]})),
  {file:'B19',x:48.63,y:72.043,z:1.4,w:1.406,h:.806,face:'N'},{file:'B20',x:33.723,y:67.75,z:1.35,w:1.206,h:.676,face:'E'}],
 '16F':[{file:'A07',x:22.2,y:62.262,z:1.13,w:.38,face:'S'}]
}
// T01 · 배식구 S02의 기존 틀에 A11을 맞춘다. 아래로 겹치던 두 번째 몸체와 봉은 생략한다.
if(g.Fable24?.eye40T)list['14F']=[{file:'A11',x:43.557,y:72,z:2.65,w:1.202,h:.682,face:'W'}]
function drawTill(i){
 const m=shops[i-1],c=document.createElement('canvas'),W=c.width=396,H=c.height=244,k=c.getContext('2d')
 const put=(t,x,y,px,al,wide,col)=>{k.font='700 '+px+'px Pretendard, "Malgun Gothic", sans-serif';k.textAlign=al;k.textBaseline='middle';k.fillStyle=col;k.fillText(t,x,y,wide)}
 k.fillStyle='#f7f3e8';k.fillRect(0,0,W,H);k.fillStyle=m[1];k.fillRect(0,0,W,52);put(m[0],W/2,28,31,'center',W-24,'#fff6df')
 for(let j=0;j<4;j++){const x=j%2?202:10,y=j>1?122:62;k.fillStyle='#fff';k.fillRect(x,y,184,54);k.strokeStyle='#cfc4ae';k.strokeRect(x+.5,y+.5,183,53);put(m[2+j*2],x+92,y+17,20,'center',172,'#2b2723');put(m[3+j*2],x+92,y+40,19,'center',160,'#a5401f')}
 put('낼 돈  0원',14,212,23,'left',190,'#2b2723');k.fillStyle=m[1];k.fillRect(236,190,150,44);put('결제하기',311,213,23,'center',136,'#fff')
 return c
}
// B13의 왼쪽 '숲 수채화 교실' 문구는 그대로 두고 오른쪽 설경만 계절에 맞춘다.
// 원본과 같은 게시판 한 장을 쓰며 계절을 바꿀 때만 다시 그린다.
function forest42(c,tex,src,[x,y,w,h],pad){
 let last='겨울'
 return ()=>{
  const season=g.ANS_SEASON||'여름'
  if(season===last)return
  if(season==='겨울'){
   c.drawImage(src,x-pad,y-pad,w+2*pad,h+2*pad);c.drawImage(src,x,y,w,h)
  }else{
   const spring=season==='봄',fall=season==='가을'
   let seed=1326
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   c.save();c.translate(x,y);c.scale(w/770,h/431)
   c.beginPath();c.rect(360,-pad*431/h,410+pad*770/w,431+2*pad*431/h);c.clip()
   c.fillStyle='#fff';c.fillRect(360,-20,440,480)
   const wash=c.createRadialGradient(618,216,30,618,216,203)
   wash.addColorStop(0,fall?'#fff0ca':'#c4e6ed');wash.addColorStop(1,'#fff')
   c.fillStyle=wash;c.fillRect(360,0,430,431)
   // 물감이 겹친 산자락과 전나무. 획 위치를 고정해 계절을 돌려도 흔들리지 않는다.
   for(let i=0;i<3;i++){
    c.fillStyle=['#87bdbd','#598c88','#508068'][i];c.globalAlpha=.28
    c.beginPath();c.moveTo(377,329)
    for(let u=377;u<=782;u+=3)c.lineTo(u,Math.min(323,212+i*38+33*Math.sin(u*.018+i*2)+rand()*12+Math.max(0,500-u)*.56))
    for(let u=782;u>=377;u-=6)c.lineTo(u,326+rand()*9)
    c.closePath();c.fill()
   }
   function fir(u,v,H,ink){
    c.fillStyle=ink;c.globalAlpha=.48;c.fillRect(u-1,v-H,2,H)
    for(let j=1;j<=28;j++)for(let sign of [-1,1]){
     const t=j/31,z=v-H*(1-t),length=H*(.012+t*.218)*(.72+rand()*.38)
     c.globalAlpha=.42+rand()*.32;c.beginPath();c.moveTo(u,z-H*.067)
     for(let k=1;k<=12;k++)c.lineTo(u+sign*k*length/12,z+length*(k*.044+rand()*.21-.21))
     c.lineTo(u,z+H*.018);c.closePath();c.fill()
    }
   }
   for(let j=0;j<20;j++)fir(428+j*18,306+rand()*18,52+rand()*86,'#79a095')
   for(const p of [[466,326,104,'#628d76'],[530,330,208,'#366958'],[584,322,146,'#599079'],[663,331,258,'#275c50'],[733,323,177,'#508571']])fir(...p)
   const leaves=spring?['#9cbe61','#e99494']:fall?['#db8739','#bd4838']:['#8fb84e','#418964']
   for(let j=0;j<320;j++){
    const u=410+rand()*380,v=322+Math.sin(u*.033)*10+rand()*32
    c.fillStyle=leaves[j%2];c.globalAlpha=.14+rand()*.27
    c.beginPath();c.ellipse(u,v,2+rand()*15,2+rand()*7,rand()-.5,0,PI*2);c.fill()
   }
   const fade=c.createLinearGradient(368,0,436,0)
   fade.addColorStop(0,'#fff');fade.addColorStop(1,'rgba(255,255,255,0)')
   c.fillStyle=fade;c.globalAlpha=1;c.fillRect(360,0,76,431);c.restore()
  }
  last=season;tex.needsUpdate=true
 }
}
// Shelf packing on the smallest page that holds every picture at its own size.
function pack(items,pad){
 let best=null
 for(const W of [512,1024,1536,2048,2560,3072,3584,4096]){
  let x=0,y=0,row=0,ok=true;const at={}
  for(const [f,w,h]of [...items].sort((a,b)=>b[2]-a[2])){
   if(w+2*pad>W){ok=false;break}
   if(x+w+2*pad>W){x=0;y+=row;row=0}
   at[f]=[x+pad,y+pad,w,h];x+=w+2*pad;row=Math.max(row,h+2*pad)
  }
  const H=Math.ceil((y+row)/4)*4;if(ok&&H<=4096&&(!best||W*H<best.W*best.H))best={W,H,at}
 }
 if(!best)throw Error('board page is full');return best
}
const api=g.Boards26={list,async install(B,key,h){
 const T=g.THREE,rows=list[key]?.filter(q=>!(q.file==='B21'&&g.Seat43?.plan))/* 정면 스크린(upper.js Seat43)을 켜면 옛 화면판 그림은 뺌 */;if(!rows||B.boards26)return
 const files=[...new Set(rows.map(r=>r.file))],img={}
 await Promise.all(files.map(async f=>{const d=rows.find(r=>r.file===f).draw;if(d){img[f]=drawTill(d);return}const i=new Image();i.src='packs/boards26/'+f+'.webp?v='+(globalThis.packV26?.('boards26/'+f+'.webp')||2);await i.decode();img[f]=i}))
 const size=f=>[img[f].naturalWidth||img[f].width,img[f].naturalHeight||img[f].height]
 const pad=8,page=pack(files.map(f=>[f,...size(f)]),pad),can=document.createElement('canvas');can.width=page.W;can.height=page.H
 const c=can.getContext('2d');c.imageSmoothingQuality='high'
 // Bleed the edges first, so that small mip levels never show the neighbouring picture.
 for(const f of files){const [x,y,w,hh]=page.at[f];c.drawImage(img[f],x-pad,y-pad,w+2*pad,hh+2*pad);c.drawImage(img[f],x,y,w,hh)}
 const root=new T.Group();root.name='게시판 26 · '+key;root.position.y=h
 const sets={pic:{p:[],u:[],i:[]},box:{p:[],c:[],i:[]},glow:{p:[],c:[],i:[]}}
 for(let r of rows){
  if(r.counter){
   const [x,y,fx,fy,w]=g.Unit21.objects.get(r.counter).v.basis,s=-w*.245,f=.037
   r={...r,x:x-fy*s+fx*f,y:y+fx*s+fy*f,face:Math.atan2(fx,-fy)}
  }
  const [px,py,pw,ph]=page.at[r.file],[cx,cy,cw,ch]=r.crop||[0,0,1,1];let u=cx,v=cy,uw=cw,vh=ch
  const ratio=pw*cw/(ph*ch);let H=r.w/ratio
  if(r.h){H=r.h;const want=r.w/r.h;if(ratio>want){uw=cw*want/ratio;u+=(cw-uw)/2}else{vh=ch*ratio/want;v+=(ch-vh)/2}}
  const a=typeof r.face==='number'?r.face:yaw[r.face],S=Math.sin(a),C=Math.cos(a)
  const at=(x,y,z)=>[r.x+x*C+z*S,r.z+y,-r.y-x*S+z*C]
  const quad=(s,pts,extra)=>{const n=s.p.length/3;for(const q of pts)s.p.push(...at(...q));extra(s);s.i.push(n,n+1,n+2,n,n+2,n+3)}
  const w2=r.w/2,h2=H/2,U=x=>(px+pw*x)/page.W,V=y=>1-(py+ph*y)/page.H
  quad(sets.pic,[[-w2,-h2,.004],[w2,-h2,.004],[w2,h2,.004],[-w2,h2,.004]],s=>s.u.push(U(u),V(v+vh),U(u+uw),V(v+vh),U(u+uw),V(v),U(u),V(v)))
  if(r.body){
   const box=(w,hh,d,x,y,z,col)=>{
    w/=2;hh/=2;d/=2;const P=(i,j,k)=>[x+i*w,y+j*hh,z+k*d]
    for(const [q,l]of [[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],1],[[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],.7],[[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],.85],[[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],.85],[[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],1.2],[[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],.6]])
     quad(sets.box,q.map(e=>P(...e)),s=>{for(let k=0;k<4;k++)s.c.push(...col.map(t=>Math.min(1,t*l)))})}
   box(r.w+.05,H+.05,r.body,0,0,-r.body/2,[.012,.016,.019])
   if(r.hang)for(const s of [-1,1])box(.025,r.hang-r.z-H/2,.025,s*r.w*.32,(r.hang-r.z+H/2)/2,-r.body/2,[.32,.37,.38])
  }
  if(r.glow){
   // Light that spills on the wall round a lit screen: strongest at the edge, nothing 13 cm away.
   const e=.13,z=.002,col=[.04,.05,.065],n=[0,0,0],X=[-w2-e,-w2,w2,w2+e],Y=[-h2-e,-h2,h2,h2+e]
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==1||j!==1){
    const on=(a,b)=>(a===1||a===2)&&(b===1||b===2)?col:n
    let q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if((i+j)%2===0&&((i===0&&j===0)||(i===2&&j===2)))q=[q[0],q[1],q[2],q[3]];else if(i!==1&&j!==1)q=[q[1],q[2],q[3],q[0]]
    quad(sets.glow,q.map(([a,b])=>[X[a],Y[b],z]),s=>{for(const [a,b]of q)s.c.push(...on(a,b))})
   }
  }
 }
 const trash=[],tex=new T.CanvasTexture(can);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;trash.push(tex)
 if(key==='B1')g.Menu42?.push({boards:tex,slots:page.at,shops})
 const mats={pic:new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.FrontSide}),box:new T.MeshBasicMaterial({vertexColors:true}),
  glow:new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})}
 if(key==='13F'&&img.B13){
  mats.pic.onBeforeRender=forest42(c,tex,img.B13,page.at.B13,pad)
  mats.pic.onBeforeRender()
 }
 for(const k in sets){const s=sets[k];trash.push(mats[k]);if(!s.i.length)continue
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(s.p,3));if(s.u)q.setAttribute('uv',new T.Float32BufferAttribute(s.u,2));if(s.c)q.setAttribute('color',new T.Float32BufferAttribute(s.c,3));q.setIndex(s.i)
  const m=new T.Mesh(q,mats[k]);m.name='게시판 26 · '+k;m.renderOrder=k==='glow'?2:0;root.add(m);trash.push(q)}
 (key==='B1'?g.Unit21.scene:B.C.groups.slice).add(root);if(key==='B1')root.position.y=.022;B.boards26=root
 api.page=[page.W,page.H]
 const drop=B.dispose;B.dispose=function(...a){root.removeFromParent();for(const t of trash)t.dispose();can.width=can.height=1;delete this.boards26;return drop.apply(this,a)}
}}
})(typeof window==='undefined'?globalThis:window)
