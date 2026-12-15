
(()=>{
const el=id=>document.getElementById(id)
const labels={left:"왼눈",right:"오른눈",templeL:"왼쪽 관자",templeR:"오른쪽 관자",top:"정수리",hairline:"이마선",part:"가르마",nose:"코끝",mouth:"입술 중앙",chin:"턱끝"}
const areas={eyes:'눈',brows:'눈썹',nose:'코',mouth:'입',contour:'볼·턱선',skin:'피부',hair:'머리'}
const paint=el('src'),stage=el('view'),ctx=paint.getContext('2d')
const scene=new T.Scene(),cam=new T.OrthographicCamera(-120,120,144,-144,10,2800)
let model,art,land,rect,hash,sourceName,score,triangles,latest=0,span=300,cy=70,ready=false
let web
const status=(text,err=false)=>{el('state').textContent=text;el('state').classList.toggle('bad',err)}
const enabled=ok=>{ready=ok;for(let id of ['plate','glb','save'])el(id).disabled=!ok}
enabled(false)
try{web=new T.WebGLRenderer({canvas:stage,alpha:true,antialias:true,preserveDrawingBuffer:true})}
catch(e){status('3D 가속을 시작하지 못했습니다. WebGL을 지원하는 브라우저에서 다시 열어 주세요.',true);return}
web.outputEncoding=T.sRGBEncoding;web.setSize(600,720,false);web.setClearColor(0xffffff,0)
cam.position.z=1000
scene.add(new T.HemisphereLight(0xfffdfb,0xfffaf9,.573))
function light(v,x,y,z){let l=new T.DirectionalLight(0xffffff,v);l.position.set(x,y,z);scene.add(l)}
light(.293,-3,5,4);light(.105,4,0,3);light(.21,0,3,-4)
for(let [id,text] of Object.entries(labels))el('mark').add(new Option(text,id))
const orient=y=>{y=Math.round(max(-180,min(180,y)));el('yaw').value=y;el('deg').textContent=y+'°';render(y)}
function render(y){
 if(!model)return
 model.rotation.y=y*PI/180
 web.render(scene,cam)
}
function dispose(){
 if(model){scene.remove(model);model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});model=null}
 web.clear()
}
function basis(){
 const [x,y]=land.left,[x2,y2]=land.right,d=Math.hypot(x2-x,y2-y)
 return [(x+x2)/2,(y+y2)/2,d,atan2(y2-y,x2-x)]
}
function layout(){
 const [x,y,d]=basis()
 const h=max(4.5*d,(land.chin[1]-land.top[1])*1.18,1)
 const scale=min(864/h,720/max(d*3.62,1))
 rect=[scale,360-x*scale,432-(land.top[1]+land.chin[1])*.5*scale]
}
function dots(){
 if(!art||!land)return
 const [m,dx,dy]=rect
 ctx.fillStyle='white';ctx.fillRect(0,0,720,864)
 ctx.drawImage(art,dx,dy,m*art.width,m*art.height)
 if(!el('marks').checked)return
 const focus=el('mark').value
 for(const name of [...Object.keys(labels).filter(k=>k!==focus),focus]){
  const [u,v]=land[name],x=u*m+dx,y=v*m+dy
  ctx.beginPath();ctx.arc(x,y,focus===name?10:7,0,tau);ctx.fillStyle=focus===name?'#9e3245':'#127d78';ctx.fill()
  ctx.lineWidth=2.3;ctx.strokeStyle='#fff';ctx.stroke()
  ctx.beginPath();ctx.arc(x,y,2.1,0,tau);ctx.fillStyle='#fff';ctx.fill()
 }
}
function clearResults(){
 enabled(false);el('number').textContent='—';el('scores').replaceChildren();el('info').textContent='';score=null
}
function match(){
 render(0)
 const [x,y,d,angle]=basis()
 const plate=document.createElement('canvas');plate.width=600;plate.height=720
 const o=plate.getContext('2d');o.fillStyle='white';o.fillRect(0,0,600,720)
 const q=720/span,ey=360+(cy-64)*q
 o.translate(300,ey);o.scale(64*q/d,64*q/d);o.rotate(-angle);o.translate(-x,-y);o.drawImage(art,0,0)
 score=scorePair(plate,stage,[300,ey,q*64],[300,ey,q*64],el('mask').checked?['nose','mouth','skin']:[])
 if(d<34)score.warnings.push('두 눈 사이가 34px 미만입니다. 더 큰 원화가 좋습니다.')
 el('scores').replaceChildren()
 el('number').textContent=score.score??'—'
 for(let [key,title] of Object.entries(areas)){
  let a=score.regions[key],cell=document.createElement('div');cell.className='meter'
  cell.innerHTML='<span>'+title+'</span><div><em style="width:'+(a||0)+'%"></em></div><b>'+(a??'제외')+'</b>';el('scores').append(cell)
 }
 el('info').textContent=triangles.toLocaleString('ko-KR')+' 삼각형 · '+web.info.render.calls+'회 그리기 · 1024 × 768'
 render(+el('yaw').value)
 return plate
}
function produce(){
 if(!art||!land)return
 dispose();clearResults()
 try{
  model=sculptOne(art,land,el('mask').checked)
  triangles=0
  model.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3})
  scene.add(model)
  const {top,bottom}=model.userData
  span=max(287,(top-bottom)*1.22)
  cy=(top+bottom)*.5
  cam.top=span*.5;cam.bottom=-span*.5;cam.left=-span*5/12;cam.right=-cam.left;cam.position.y=cy
  cam.updateProjectionMatrix()
  match();enabled(true)
  status(score.warnings[0]||(land.confidence<.52?'눈과 턱끝을 먼저 확인해 주세요.':'정면 대조를 마쳤습니다. 기준점을 옮기면 모형을 다시 만듭니다.'))
 }catch(e){status(e.message||String(e),true);dispose()}
}
function reset(){
 if(!art)return
 try{
  land=detectOriginal(art)
  layout();dots();produce()
 }catch(e){
  const w=art.width,h=art.height
  const point=(x,y)=>[w*x,h*y]
  land={left:point(.39,.49),right:point(.61,.49),nose:point(.5,.61),mouth:point(.5,.7),templeL:point(.26,.49),templeR:point(.74,.49),top:point(.5,.08),chin:point(.5,.84),hairline:point(.5,.27),part:point(.45,.26),confidence:0}
  layout();dots();dispose();clearResults();status('자동 위치를 잡지 못했습니다. 원화 위에서 먼저 두 눈을 맞추세요.',true)
 }
}
async function digest(bytes){
 if(window.crypto?.subtle)return 'sha256-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('')
 let a=0x811c9dc5,b=17
 for(let v of new Uint8Array(bytes)){a=Math.imul(a^v,16777619);b=Math.imul(b^v,2246822519)}
 return 'bytes-'+bytes.byteLength+'-'+(a>>>0).toString(16)+'-'+(b>>>0).toString(16)
}
async function openFile(blob,name){
 const serial=++latest;dispose();clearResults();art=null;land=null;rect=null
 ctx.clearRect(0,0,720,864);el('fname').textContent=''
 status('한 장에서 기준점을 찾고 있습니다.')
 let url
 try{
  if(!/^image\/(png|jpeg|webp)$/i.test(blob.type))throw Error('JPG, PNG, WebP 그림 한 장을 선택해 주세요.')
  const image=new Image(),sig=await digest(await blob.arrayBuffer())
  image.src=url=URL.createObjectURL(blob)
  await image.decode()
  if(image.width<60||image.height<80)throw Error('그림이 너무 작습니다. 얼굴이 크게 나온 원화를 열어 주세요.')
  if(serial!==latest)return
  art=image;sourceName=name;hash=sig
  el('fname').textContent=name+'   ·   '+art.width+' × '+art.height
  el('mask').checked=false;el('marks').checked=true;el('mark').value='left';orient(0);reset()
 }catch(e){if(serial===latest)status(e.message,true)}
 finally{if(url)URL.revokeObjectURL(url)}
}
function example(){
 const b=Uint8Array.from(atob(SAMPLE),c=>c.charCodeAt(0))
 return openFile(new Blob([b],{type:'image/jpeg'}),'미화_예시.jpg')
}
function receive(files){if(files.length===1)openFile(files[0],files[0].name);else if(files.length>1)status('한 번에 원화 한 장만 열 수 있습니다.',true)}
el('file').onchange=e=>{receive(e.target.files);e.target.value=''}
document.addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('drop')})
document.addEventListener('dragleave',()=>document.body.classList.remove('drop'))
document.addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('drop');receive(e.dataTransfer.files)})
el('sample').onclick=example;el('reset').onclick=reset;el('mask').onchange=produce;el('marks').onchange=dots
el('mark').onchange=()=>{el('marks').checked=true;dots();paint.focus({preventScroll:true})}
el('expand').onclick=()=>{el('expand').textContent=document.body.classList.toggle('edit')?'나란히':'확대'}
el('yaw').oninput=e=>orient(+e.target.value)
document.querySelectorAll('[data-yaw]').forEach(b=>b.onclick=()=>orient(+b.dataset.yaw))
let rotating=null,drag=null
stage.onpointerdown=e=>{rotating=[e.clientX,+el('yaw').value];stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{if(rotating)orient(rotating[1]+(e.clientX-rotating[0])*235/stage.clientWidth)}
stage.onlostpointercapture=()=>rotating=null
const cursor=e=>{let r=paint.getBoundingClientRect();return [(e.clientX-r.left)/r.width*720,(e.clientY-r.top)/r.height*864]}
paint.tabIndex=0
function put(x,y){
 const [k,x0,y0]=rect
 land[el('mark').value]=[max(0,min(art.width-1,(x-x0)/k)),max(0,min(art.height-1,(y-y0)/k))]
 dots()
}
paint.onpointerdown=e=>{
 if(!land||!el('marks').checked)return
 paint.setPointerCapture(e.pointerId);paint.focus({preventScroll:true})
 const [x,y]=cursor(e),[k,a,b]=rect
 let best=32,key=null
 for(let n of Object.keys(labels)){
  const [u,v]=land[n],d=Math.hypot(u*k+a-x,v*k+b-y)
  if(d<best){best=d;key=n}
 }
 if(key)el('mark').value=key
 drag=[x,y,...land[el('mark').value],!!key];if(!key)put(x,y);else dots()
}
paint.onpointermove=e=>{if(drag){const [x,y]=cursor(e),[k,a,b]=rect;put(drag[4]?drag[2]*k+a+x-drag[0]:x,drag[4]?drag[3]*k+b+y-drag[1]:y)}}
paint.onlostpointercapture=()=>{if(drag){drag=null;produce()}}
paint.onkeydown=e=>{
 const delta={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]}[e.key]
 if(!delta||!land)return
 e.preventDefault()
 const [x,y]=land[el('mark').value],[k,a,b]=rect
 put((x+delta[0])*k+a,(y+delta[1])*k+b);produce()
}
function meta(){return {version:1,source:sourceName,digest:hash,width:art.width,height:art.height,mask:el('mask').checked,landmarks:Object.fromEntries(Object.keys(labels).map(name=>[name,land[name]])),frontalComparison:score.score,triangles,unit:'m',forward:'+Z',eyeLine:.064,ipd:.064}}
function download(blob,tag){
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download=sourceName.replace(/\.\w+$/,'')+'_'+tag;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
el('save').onclick=()=>{if(ready)download(new Blob([JSON.stringify(meta(),null,2)],{type:'application/json'}),'points.json')}
el('load').onchange=async e=>{
 try{
  const f=e.target.files[0];if(!f)return
  const rec=JSON.parse(await f.text())
  if(!art||rec.digest!==hash||art.width!==rec.width||art.height!==rec.height)throw Error('지금 연 원화에서 저장한 기준점만 사용할 수 있습니다.')
  const keep={confidence:1}
  for(let key of Object.keys(labels)){
   const v=rec.landmarks?.[key]
   if(!Array.isArray(v)||v.length!==2||!v.every(Number.isFinite)||v[0]<0||v[0]>=art.width||v[1]<0||v[1]>=art.height)throw Error('기준점 좌표를 확인해 주세요.')
   keep[key]=v
  }
  land=keep;el('mask').checked=!!rec.mask;layout();dots();produce()
 }catch(e){status(e.message,true)}finally{el('load').value=''}
}
el('glb').onclick=async()=>{
 if(!ready)return
 const s=latest
 try{const blob=await saveHeadGLB(model,meta());if(s===latest)download(blob,'head.glb')}catch(e){status(e.message,true)}
}
el('plate').onclick=()=>{
 if(!ready)return
 const p=document.createElement('canvas'),o=p.getContext('2d');p.width=2200;p.height=1010
 const text=(s,x,y,style,color='#382e2a')=>{o.font=style;o.fillStyle=color;o.fillText(s,x,y)}
 o.fillStyle='#f7f4ed';o.fillRect(0,0,p.width,p.height)
 text('AN’S',44,78,'bold 56px Georgia','#602739');text('원화와 3D 얼굴',220,76,'bold 37px sans-serif')
 text(sourceName.slice(0,36),654,73,'26px sans-serif','#796c64')
 o.textAlign='right';text('정면 대조    '+(score.score??'—')+' / 100',2155,76,'bold 34px sans-serif','#602739');o.textAlign='left'
 o.fillStyle='#c0b3a4';o.fillRect(44,115,2110,2)
 const ref=match()
 for(let i=0;i<4;i++){
  const x=44+531*i
  text(['원화','3D 정면','3D 사선','3D 옆면'][i],x,175,'bold 28px sans-serif','#805c39')
  o.fillStyle='white';o.fillRect(x,200,516,619)
  if(i)render([0,0,38,90][i]);o.drawImage(i?stage:ref,x,200,516,619)
 }
 render(+el('yaw').value)
 Object.keys(areas).forEach((key,i)=>text(areas[key]+'   '+(score.regions[key]??'제외'),45+i*301,883,'bold 26px sans-serif'))
 text('원화 한 장의 선과 색을 정면에서 대조했습니다. 보이지 않는 옆면 깊이와 뒤통수는 추정했습니다.',44,959,'25px sans-serif','#766a63')
 const s=latest;p.toBlob(b=>{if(s===latest&&b)download(b,'compare.jpg')},'image/jpeg',.96)
}
stage.addEventListener('webglcontextlost',e=>{e.preventDefault();enabled(false);status('3D 화면 연결이 끊겼습니다. 복구되면 같은 얼굴을 다시 그립니다.',true)})
stage.addEventListener('webglcontextrestored',()=>{if(land)produce()})
example()
})()

