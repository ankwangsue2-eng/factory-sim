;(function(G){
'use strict'
if(G.showMenu42)return
// Loaded after enterFloor. One decoded source survives floor changes, no scene does.
const shared=[]
function sheet(k){
 return shared[k]||(shared[k]=new Promise(resolve=>{
  const im=new Image()
  im.decoding='async'
  im.onload=im.onerror=()=>{
   im.onload=im.onerror=null
   resolve(im.naturalWidth===1250&&im.naturalHeight===1500?im:null)
  }
  im.src=k?'art/menu30b.jpg':'art/menu30.jpg'
 }))
}

// Exact menu labels only. The assorted dim sum is a shop illustration, not a single dumpling.
const dish={
 '짜장면':9,'짬뽕':10,'탕수육 소':11,'양지 쌀국수':17,'클래식 치즈버거':24,
 '딸기 생크림 케이크':27,'평양 물냉면':2,'마르게리타 피자':21,'오마카세 첫 판':14,
 '보리밥 비빔':1,'등심 스테이크 코스':22,'버섯 크림 파스타':20,'아이스 라떼':29
}
// 둘째 그림 art/menu30b.jpg = 31~60번. 이 표에만 있는 차림표에는 새 판을 만들지 않고(세모 0), 이미 그리던 차림표의 빈 줄만 채움.
// 그 화면에 쓰는 음식이 있을 때만 읽음. 4층 마당 라운지 판은 tools/menu4f_bake.py 가 한 장 그림 안에 그려 둠.
const more={}
;['따뜻한 아메리카노','따뜻한 라테','플랫화이트','핸드드립 커피','유자차','보리차','허브차','밀크티','크루아상','스콘과 잼','피스타치오 무스','마카롱','치즈 플레이트','노을 하이볼','자두 사워',
 '오미자 스프리츠','소금빵','생크림 롤케이크','티라미수','과일 타르트','바닐라 아이스크림','에스프레소','콜드브루','레몬에이드','한우 구이','전복죽','해물파전','잡채','들기름 막국수','인절미'
].forEach((name,i)=>more[name]=31+i)
let second=null
const find=name=>dish[name]||(second?more[name]:0)
const rooms={'7F-29':'하늘결','7F-35':'루첼로','7F-02':'우미카제','7F-03':'운해루','7F-08':'들녘'}
// Centres and sizes in the 622 × 829 originals. Keep the type, prices and all other pictures.
const windows42={
 N5:[[9,96,281,111],[10,96,434,111],[11,96,587,111]],
 N6:[[17,96,240,96]],N7:[[24,96,254,128,112]],
 '7F-29':[[2,87,267,107]],'7F-35':[[21,111,261,105]],
 '7F-02':[[14,109,273,105,105]],'7F-03':[[12,86,129,90]],
 '7F-08':[[1,102,444,111]]
}
function photo(g,im,n,x,y,w,h=w,round=false){
 if(n>30){im=second;n-=30}
 const i=n-1,u=i%5*250+2,v=Math.floor(i/5)*250+2
 const sw=246*Math.min(1,w/h),sh=246*Math.min(1,h/w)
 g.save()
 if(round){g.beginPath();g.arc(x+w/2,y+h/2,w/2,0,Math.PI*2);g.clip()}
 g.drawImage(im,u+(246-sw)/2,v+(246-sh)/2,sw,sh,x,y,w,h)
 g.restore()
}
function type(g,t,x,y,px,width,align,color){
 g.fillStyle=color;g.textAlign=align;g.textBaseline='middle'
 g.font='700 '+px+'px Pretendard, "Malgun Gothic", sans-serif'
 g.fillText(t,x,y,width)
}

// Existing B1 page. Redraw just the selected item cells, retaining the actual payment controls.
function tills(im,{boards,slots,shops}){
 const g=boards.image.getContext('2d')
 g.save()
 for(let i=0;i<shops.length;i++){
  const box=slots['T'+(i+1)],m=shops[i]
  if(!box)continue
  for(let j=0;j<4;j++){
   const name=m[2+2*j],n=find(name)
   if(!n)continue
   const x=box[0]+(j%2?202:10),y=box[1]+(j>1?122:62)
   g.fillStyle='#fff';g.fillRect(x+1,y+1,182,52)
   photo(g,im,n,x+3,y+3,48)
   type(g,name,x+116,y+17,20,125,'center','#241c19')
   type(g,m[3+2*j],x+116,y+40,20,125,'center','#973b24')
  }
 }
 const c=slots.C1
 if(c)photo(g,im,27,c[0]+c[2]*53/888,c[1]+c[3]*117/355,c[2]*229/888,c[3]*152/355)
 g.restore();boards.needsUpdate=true
}

// The entrance display and pastry tags share a 1024 px type page. Work in its original cells.
function labels16(im,{labels,rects}){
 const g=labels.image.getContext('2d')
 g.save()
 for(const {x,y,w,h,stand,name,amount} of rects){
  if(stand){
   // Left margin of COURSE and À LA CARTE. Nothing in the beverage row.
   photo(g,im,22,x+14,y+52,28,28,true)
   photo(g,im,20,x+14,y+82,28,28,true)
  }else{
   g.fillStyle='#fff5de';g.fillRect(x,y,w,h)
   photo(g,im,27,x+1,y+(h-40)/2,40)
   type(g,name,x+42+(w-42)/2,y+16,17,w-46,'center','#253139')
   type(g,amount,x+42+(w-42)/2,y+40,20,w-46,'center','#79452e')
  }
 }
 g.restore();labels.needsUpdate=true
}

// The 16F seasonal strip occupies the centre of the cafe fascia.
// Keep its existing face above the paper, with the two side columns and the lower line free.
function cafeStrip(g,im,W,H,rows,r){
 const side=W*(1-r)/2,top=H*.69,cell=H-top
 g.fillStyle='#193a34';g.fillRect(0,0,W,H)
 for(let j=0;j<2;j++){
  const x=j?W-side/2:side/2
  type(g,rows[j][0],x,top*.31,top*.26,side*.94,'center','#fffaf0')
  type(g,rows[j][1],x,top*.72,top*.29,side*.94,'center','#ffdf94')
 }
 g.fillStyle='#fbf4df';g.fillRect(0,top,W,cell)
 for(let j=0;j<2;j++){
  const x=j*W/2,n=find(rows[j+2][0]),left=n?cell:cell*.12
  if(n)photo(g,im,n,x,top,cell)
  type(g,rows[j+2][0],x+left+3,top+cell*.52,cell*.48,W*.295-left,'left','#182e28')
  type(g,rows[j+2][1],x+W*.487,top+cell*.52,cell*.48,W*.175,'right','#85341d')
 }
}
function menu(g,im,W,H,t,rows,title){
 if(t.strip)return cafeStrip(g,im,W,H,rows,t.strip/t.w)
 const color=t.tone||'#213d38',head=title?H*.21:0,step=(H-head)/4
 g.fillStyle=color;g.fillRect(0,0,W,H)
 if(title){
  const icon=title==='운해루 딤섬'?head*.86:0
  if(icon)photo(g,im,12,W*.028,head*.07,icon,icon,true)
  type(g,title,(W+icon)/2,head*.52,head*.59,W*.91-icon,'center','#fff9e8')
 }
 const hero=t.wall?W*.335:0
 if(hero){
  g.fillStyle='#f9efe1';g.fillRect(0,head,hero,H-head)
  photo(g,im,dish[rows[0][0]],W*.012,(H+head-W*.31)/2,W*.31,W*.31,true)
 }
 for(let j=0;j<4;j++){
  const [label,value]=rows[j],n=find(label),y=head+step*j,mid=y+step*.52
  g.fillStyle=j%2?'#f4ebdb':'#fffaf1';g.fillRect(hero,y,W-hero,step+.5)
  const size=n&&!(hero&&!j)?step*(hero?.78:.91):0,left=hero+W*(size&&hero?.018:.026)+size // 벽 판의 첫 줄은 왼쪽 큰 사진이 맡음
  if(size)photo(g,im,n,hero+W*(hero?.007:.013),y+(step-size)/2,size)
  const px=Math.min(step*.55,(W-hero)*(hero&&size?.076:.087))
  type(g,label,left,mid,px, W*.975-left-(W-hero)*.305,'left','#231f1a')
  type(g,value,W*.978,mid,px,(W-hero)*.291,'right','#893524')
 }
}

// Reuse each fixture's local transform. The offset is along the tilted normal, never world Z.
function surfaces(jobs){
 const catalog=jobs.find(t=>t.catalog7)?.catalog7
 const out=[]
 for(const t of jobs){
  if(!t.root)continue
  if(t.stand){
   for(const [n,u,v,w,h] of windows42[t.stand]||[]){
    out.push({...t,n,round:!h,dx:(u/622-.5)*t.w,dy:(.5-v/829)*t.h,
     w:t.w*w/622,h:t.h*(h||w)/829,W:128})
   }
   continue
  }
  const card=t.card||catalog?.[rooms[t.room]]
  if(!card&&!t.lines)continue
  const title=card?.[0]||t.title
  const rows=card?[1,3,5,7].map(j=>[card[j],card[j+1]]):
   t.lines.map(s=>s.match(/^(.+?)\s+([\d,]+)$/)?.slice(1))
  if(rows.length!==4||rows.some(r=>!r)||!(title==='운해루 딤섬'||rows.some(r=>dish[r[0]])))continue
  const p=t.corners
  if(p){
   // Four corners of the actual little counter card, after any local rotation.
   t.xyz=[(p[0]+p[6])/2,(p[1]+p[7])/2,(p[2]+p[8])/2]
   t.yaw=Math.atan2(p[2]-p[5],p[3]-p[0])
  }
  out.push({...t,rows,title,W:t.wall||t.strip!==undefined?768:card?240:400})
 }
 return out
}

// One page per active floor. The large B1 wall atlas is never read back or uploaded again.
function batch(T,im,items){
 const page=document.createElement('canvas'),pad=8
 // Five 240 px counter cards with 8 px gutters on each side fit a single row.
 const width=page.width=1280
 let x=0,y=0,line=0
 for(const t of items)t.H=Math.round(t.W*t.h/t.w)
 for(const t of items.sort((a,b)=>b.H-a.H)){
  if(x+t.W+pad*2>width){x=0;y+=line;line=0}
  t.x=x+pad;t.y=y+pad;x+=t.W+pad*2;line=Math.max(line,t.H+pad*2)
 }
 const height=page.height=y+line
 const g=page.getContext('2d'),parts=new Map()
 g.imageSmoothingQuality='high'
 for(const t of items){
  const {root,x,y,W,H,xyz,w,h,yaw,pitch=0,gap=.008,dx=0,dy=0}=t
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,W,H);g.clip()
  if(t.n)photo(g,im,t.n,0,0,W,H,t.round)
  else menu(g,im,W,H,t,t.rows,t.title)
  g.restore()
  if(!parts.has(root))parts.set(root,{p:[],uv:[],i:[]})
  const {p,uv,i}=parts.get(root),k=p.length/3,rot=new T.Euler(pitch,yaw,0,'YXZ')
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   const q=new T.Vector3(dx+(u-.5)*w,dy+(v-.5)*h,gap).applyEuler(rot)
   p.push(xyz[0]+q.x,xyz[1]+q.y,xyz[2]+q.z)
   uv.push((x+1+u*(W-2))/width,1-(y+1+(1-v)*(H-2))/height)
  }
  i.push(k,k+1,k+2,k,k+2,k+3)
 }
 const map=new T.CanvasTexture(page)
 map.encoding=T.sRGBEncoding;map.anisotropy=4
 const material=new T.MeshBasicMaterial({map,toneMapped:false,alphaTest:.5})
 const nodes=[]
 for(const [root,{p,uv,i}] of parts){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(i)
  const m=new T.Mesh(geo,material);m.name='차림표 42';root.add(m);nodes.push(m)
 }
 return ()=>{
  for(const m of nodes){m.removeFromParent();m.geometry.dispose()}
  material.dispose();map.dispose();page.width=page.height=1
 }
}
G.showMenu42=async function showMenu42(jobs,T,wake){
 if(jobs!==G.Menu42||!G.PARKING.floor)return
 const im=await sheet(0)
 if(jobs!==G.Menu42||!G.PARKING.floor)return
 if(!im){jobs.length=0;return}
 const items=surfaces(jobs),board=jobs.find(t=>t.boards),labels=jobs.find(t=>t.labels)
 const names=items.flatMap(t=>(t.rows||[]).map(r=>r[0])).concat((board?.shops||[]).flatMap(m=>[m[2],m[4],m[6],m[8]]))
 second=names.some(n=>!dish[n]&&more[n])?await sheet(1):null
 if(jobs!==G.Menu42||!G.PARKING.floor)return
 jobs.length=0
 if(items.length)jobs.dispose=batch(T,im,items)
 if(board)tills(im,board)
 if(labels)labels16(im,labels)
 wake()
}
})(globalThis)
