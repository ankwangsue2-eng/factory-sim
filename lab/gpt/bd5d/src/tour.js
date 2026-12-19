// Direct three-dimensional visits, independent of the filename or the shop name.
let shopView=null,walkTest=null
const namesById=['문방구','전파사','약국','다방','비디오','이용원','제과점','쌀집','중화요리','신용금고','수예점','상회','사진관','세탁소','분식','기름집','청과','철물','독서실','만물사','슈퍼','방앗간','식육점','떡집']
const mainStreet=['P089','P285','P305','P272','P133','P414','P143','P136','P105','P277','P139','P140','P280','P142','P135','P310','P275','P296','P287','P279','P271','P211','P204','P201']
const theatreTitles=['새벽을 쫓는 사나이','단풍길의 약속','안개 낀 부두','마지막 교실','바람의 검객','가을편지']
function boardTour(key,id){
 if(isFlat)return
 $('#nextScene').hidden=true;$('#episode').firstChild.nodeValue='골목 풍경'
 const j=+key.slice(1)-1,film=key.startsWith('A')
 if(!plateData[key])return
 openPlaces(false);anim=null;restoreFront=false;viewMode=film?8:10
 cancelTracking();let f,o,width,yaw,slot
 if(film){
  let [nw,ne,se]=plan.theatre.외곽
  f=frame(ne,angle(se,ne));slot='T01'
  o=j<2?f(-7.72+(j?3.74:-3.74),.309,5.239):f([-14.022,-12.72,-11.41,-9.331][j-2],-1.741,1.558)
  width=j<2?7.36:1.196
 }else{
  let h=lotByID[id]||lotByID[mainStreet[j]]
  if(!h||h.family==='M'||h.shops?.[0].sign!==j)return
  f=frontFrame(h,h.front);slot=h.id
  let W=h.wings[0][2+h.front%2],Fl=h.wings[0][6]/h.levels,H=min(2.24,Fl-.56)
  let [u,free]=shopSpan(h)
  width=min(free,W-.14-.079-.24,4*(Fl-H+(h.levels>1?.314:.112)),5.34)
  o=f(u,.218+shopOffset(h),H+.078+width/8)
 }
 yaw=f.a/rad+4
 let span=width*max(1.32,aspect*(film?(j>=2?1.82:.82):.69))
 shopView={key,id:slot,index:film?j:j+6,near:520-(film&&j>=2?1.24:1.39)}
 view=[...o,yaw,film&&j>=2?1.5:6,span]
 $('#switch').firstChild.nodeValue='간판 산책'
 $('#boardList').value=key;$('#boardNav').hidden=false
 $('#pick').textContent=key+' · '+(film?'남도극장':namesById[j])
 for(let e of document.querySelectorAll('nav button,#places button')){e.classList.remove('on');e.setAttribute('aria-pressed','false')}
 syncCam()
}
function helpView(){
 $('#result').textContent=summary()
 $('#front').hidden=!!shopView||![6,9,11,14].includes(viewMode)
 $('#front').textContent=restoreFront?'가림 연출 적용':'앞쪽 복원'
 $('#panel').showModal()
}
const releaseId='bd5d'
const qualityKey='bongdeok-resolution-'+releaseId
const maxRatio=()=>min(devicePixelRatio||1,sqrt(2950000/(innerWidth*innerHeight)))
let ratioLimit=2
try{ratioLimit=Number(localStorage.getItem(qualityKey))||2}catch{}
function selectRatio(x,remember=true){
 ratioLimit=x;if(remember)try{localStorage.setItem(qualityKey,x)}catch{}
 $('#ratio').value=String(x);resize();dirty=true
}
function initTour(){
 const ratio=$('#ratio'),opts=[1,1.25,1.5,1.75,2,9]
 for(let r of opts)ratio.add(new Option(r===9?'기기값 · 최대 295만 화소':r.toFixed(2)+' 배'+(r===2?' · 기본':''),r))
 ratio.value=String(ratioLimit);ratio.onchange=()=>{selectRatio(+ratio.value);$('#result').textContent=summary()}
 $('#busy').onclick=()=>{$('#panel').close();startPhoneTest(6100,'busy')}
 $('#quality').onclick=()=>{$('#panel').close();startPhoneTest(2350,'best')}
 let booth=document.createElement('button');booth.className='extra';booth.innerHTML='<b>표</b>매표구 앞';booth.onclick=ticketView;$('#places').append(booth)

 let list=$('#boardList')
 list.add(new Option('간판·포스터 30장 가까이 보기',''))
 for(let k of Object.keys(plateData)){
  let j=+k.slice(1)-1
  list.add(new Option(k+'　'+(k[0]==='A'?theatreTitles[j]:namesById[j]+'　·　'+mainStreet[j]),k))
 }
 list.onchange=()=>{if(list.value){$('#panel').close();boardTour(list.value)}}
 $('#pick').onclick=helpView
 for(let [id,d] of [['#prev',-1],['#next',1]])$(id).onclick=()=>boardTour(Object.keys(plateData)[(shopView.index+d+30)%30])
 let link=document.createElement('button');link.className='extra'
 link.innerHTML='<b>30</b>간판 산책';link.onclick=()=>boardTour('B21');$('#places').append(link)
 $('#help').onclick=helpView
 $('#front').onclick=()=>{restoreFront=!restoreFront;dirty=true;$('#panel').close()}
 $('#auto').onclick=()=>{$('#panel').close();startPhoneTest()}
 canvas.addEventListener('pointerdown',stopPhoneTest)
 canvas.addEventListener('wheel',stopPhoneTest)
 window.addEventListener('resize',stopPhoneTest)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPhoneTest()})
}
function stopPhoneTest(){
 if(!walkTest)return
 let t=walkTest;walkTest=null;selectRatio(t.restore,false);setPause(t.paused);note('측정을 멈췄습니다.')
}
function testPose(t){
 const busy=t.mode==='busy'||t.i>2
 viewMode=busy?10:6;shopView=null;restoreFront=false
 t.pose=busy?[137.6,56.84,1.08,fractView(),44,aspect<1?25:50]:[29.05,121.42,1.04,-11,41,1920/90*max(.883,min(1,aspect/1.52))]
 view=t.pose.slice();syncCam();t.frames=[];t.tm=null;t.last=0;t.peak=0;t.tris=0
}
function fractView(){return -73}
function startPhoneTest(ms=7000,mode='lane'){
 if(!ready||isFlat)return
 perf=null;preset(mode==='busy'?10:6,true)
 let limits=[ratioLimit]
 if(mode==='best'){
  let choices=[9,2,1.75,1.5,1.25,1],last=Infinity
  limits=choices.filter(x=>{let r=min(x,maxRatio());if(last-r<.03)return false;last=r;return true})
 }
 let t=walkTest={i:0,ms,mode,limits,rows:[],paused,restore:ratioLimit,history:[],bakes:stats.shadowBakes}
 selectRatio(limits.shift(),false);testPose(t);setPause(false);note('배율 '+dpr.toFixed(2)+' · 자동 시험 중',1550)
}
function samplePhone(now){
 const t=walkTest,labels=['고정','회전','확대']
 if(!t)return
 if(t.tm===null)t.tm=now
 let ms=now-t.tm,idx=t.i%3
 if(ms>min(900,t.ms*.41)){
  if(t.last)t.frames.push(now-t.last)
  t.last=now;t.peak=max(t.peak,stats.calls);t.tris=max(t.tris,stats.triangles)
 }
 if(ms>=t.ms+min(900,t.ms*.41)&&t.frames.length>=4){
  let a=t.frames,total=a.reduce((s,q)=>s+q,0);a.sort((x,y)=>x-y)
  t.rows.push({label:(viewMode===10?'큰길 ':'골목 ')+labels[idx],frames:a.length,fps:+(1000*a.length/total).toFixed(1),p95:+a[Math.ceil(a.length*.95)-1].toFixed(1),calls:t.peak,triangles:t.tris})
  t.i++
  if(t.i===(t.mode==='best'?6:3)){
   let ok=t.rows.every(q=>q.fps>=58.5&&q.p95<=20.1)
   t.history.push({ok,dpr,limit:ratioLimit,buffer:[canvas.width,canvas.height],rows:t.rows})
   if(!ok&&t.limits.length){
    t.rows=[];t.i=0;selectRatio(t.limits.shift(),false);testPose(t);note('다음 시험 · 배율 '+dpr.toFixed(2));return
   }
   if(t.mode==='best')selectRatio(ratioLimit)
   stats.onDevice={rows:t.rows,dpr,buffer:[canvas.width,canvas.height],history:t.history,ms:t.ms}
   let s=(t.mode==='best'?(ok?'60 FPS 근접 · 저장 완료':'최저 배율 저장 · 60 FPS 미달')+'\n':'')+t.history.map(h=>'배율 '+h.dpr.toFixed(2)+' · 최저 '+min(...h.rows.map(r=>r.fps))+' FPS').join('\n')+'\n'+t.rows.map(q=>q.label+'　'+q.fps+' FPS · p95 '+q.p95+' ms · '+q.calls+'회').join('\n')
   $('#summary').innerText=s;walkTest=null;view=t.pose.slice();syncCam();setPause(t.paused);helpView();return
  }
  testPose(t);note((viewMode===10?'큰길 ':'골목 ')+labels[t.i%3]+' 측정 중',1100);return
 }
 let u=.5-.5*cos(ms*TAU/2350)
 if(idx===1){view[3]=t.pose[3]+39.04*u;view[4]=t.pose[4]+3.12*u;syncCam()}
 if(idx===2){view[5]=t.pose[5]/(1+.55556*u);syncCam()}
}

function portraits(){
 const select=$('#castList'),pane=$('#sitters')
 let side=0,was=false
 for(let a of actors)select.add(new Option(a.id+'  '+a.role+' · '+a.hair+' · '+a.style+' · '+frontsArt[a.index][7]+'㎝',a.index))
 function render(){
  if(pane.hidden)return
  $('#turnHead').textContent=["옆모습","뒤 45°","뒷모습","앞모습"][side]
  $('#likeness').src=castView([+select.value],[0,-1.42,-2.3562,-3.14159][side]);activity(0,clock);renderFrame()
 }
 function fold(){if(!pane.hidden){pane.hidden=true;setPause(was)}}
 $('#panel').addEventListener('close',fold)
 $('#album').onclick=()=>{if(!pane.hidden)return fold();pane.hidden=false;was=paused;setPause(true);render();pane.scrollIntoView({block:'nearest'})}
 $('#turnHead').onclick=()=>{side=(side+1)%4;render()}
 select.onchange=render;$('#other').onclick=()=>{select.selectedIndex=(select.selectedIndex+1)%actors.length;render()}
 $('#follow').onclick=()=>{let id=+select.value;fold();$('#panel').close();trackResident(id)}
 $('#locate').onclick=()=>{
  let a=actors.find(a=>a.index===+select.value),[x,y]=a.pos
  fold();$('#panel').close();preset(6,true)
  if(a.riding&&(y<0||y>235)){note('버스가 동네 밖을 지나는 중입니다.');return}
  view=[x,y,.94,a.dir/rad+91,36,aspect<1?3.75:6.56];shopView={near:518.16};syncCam()
  note(a.id+' · '+a.style+' · '+a.task)
 }
 $('#station').onclick=()=>{fold();$('#panel').close();preset(10,true);let b=traffic.find(a=>a.stop&&!a.stop.served&&a.s<a.stop.s+1)
  stopView(b?.stop.n||0);setPause(false)}
}
function stopView(j){
 preset(10,true);shopView={near:515.81,station:j};view=[...(j?[141.54,45.41]:[132.47,69.38]),1.43,j?69:-107,17,aspect<1?11.65:14.38];syncCam()
}

// The moment buttons move only the camera. They never reset the simulation.
const moments=[
 ['고무줄',6,28.212,119.26,.715,-12,27,5.89,4.31,3.23],
 ['사방치기',6,31.719,119.01,.648,-16,33,5.92,4.52,4.03],
 ['술래잡기',10,33.79,122.48,.816,-12,31,7.98,4.48,5.1],
 ['숨바꼭질',10,21.06,118.24,.93,-6,58,9.14,6.92,6.8],
 ['평상 이야기',10,20.42,115.43,1.07,190,15,4.52,3.34,2.82],
 ['극장 줄',5,100.54,153.43,1.6,251,7.2,15.59,18.55,519],
 ['장 보러 가는 길',9,111.62,153.7,1.42,74,10,6.5,5.4,2.13],
 ['버스 정류장',10,141.5,45.35,1.39,68,18,15.11,11.62,3.76]]
function moment(id){
 if(isFlat)return
 let [name,n,x,y,z,a,e,w,h,front]=moments[id];preset(n,true)
 if(id===7){let b=traffic.find(a=>a.stop&&!a.stop.served);if(b?.stop.n===0){x=132.47;y=69.38;a=-107}}
 if(id===5&&aspect<.94){x=100.18;y=153.13;a=241;e=7.6}
 if(id===6)restoreFront=true
 view=[x,y,z,a,e,aspect<.94?h:n===5?w:w*max(.912,aspect/1.778)];shopView={near:520-front,moment:id};syncCam()
 $('#switch').firstChild.nodeValue='동네 산책';$('#episode').firstChild.nodeValue=name
 $('#nextScene').hidden=false;$('#episode').setAttribute('aria-expanded','false')
 $('#sceneList').hidden=true
}
function season(){
 const list=$('#sceneList'),b=$('#episode')
 function close(){list.hidden=true;b.setAttribute('aria-expanded','false')}
 b.onclick=()=>{openPlaces(false);list.hidden=!list.hidden;b.setAttribute('aria-expanded',String(!list.hidden))}
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#stories'))close();if(e.target.closest('#stories'))openPlaces(false)})
 moments.forEach(([name],i)=>{let e=document.createElement('button');e.innerHTML='<i>'+String(i+1).padStart(2,'0')+'</i>'+name;e.onclick=()=>moment(i);list.append(e)})
 $('#nextScene').onclick=()=>moment(((shopView?.moment||0)+1)%moments.length)
}
