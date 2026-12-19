const $=s=>document.querySelector(s), canvas=$('#world'),names=['전경','블록','정면','한옥','눈높이','놀이','마당'],params=new URLSearchParams(location.search);
let ortho,eye
const fixedLens=params.has("fixed")
let tracking=null,photoMode=false
function openPlaces(show){$('#places').hidden=!show;$('#switch').setAttribute('aria-expanded',String(show))}
$('#switch').onclick=()=>openPlaces($('#places').hidden)
;['남도극장','봉덕시장','대봉로','바깥 계단','옥상과 장독대','불란서식 양옥','꺾임참'].forEach((text,i)=>{
 let b=document.createElement('button');b.innerHTML='<b>C'+(i+8)+'</b>'+text;b.onclick=()=>preset(i+8);$('#places').append(b)
})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.mode'))openPlaces(false)})
function ticketView(){
 preset(5,true);view=[98.06,152.75,1.6,273,4,19.65];syncCam();$('#switch').firstChild.nodeValue='매표구 앞'
}
$('#proof').onclick=()=>{$('#panel').close();ticketView()}
let view=[...C[0]],aspect=innerWidth/innerHeight,anim,paused=params.has('still'),clock=0,last=0,ready=false,perf=null,dpr=1,stats={revision:T.REVISION},isFlat=false,frames=0,toastTimer;
const icons={pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',snap:'M3 8h4l2-3h6l2 3h4v12H3Z M16 14a4 4 0 1 1-8 0a4 4 0 1 1 8 0',help:'M12 21a9 9 0 1 1 0-18a9 9 0 1 1 0 18 M12 11v5m0-9v.6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',1:'M3 7l9-4 9 4v10l-9 4-9-4Z M3 7l9 4 9-4 M12 11v10',2:'M3 8h5V3 M16 3v5h5 M3 16h5v5 M16 21v-5h5 M12 4v3m0 4v2m0 4v3',3:'M3 5h18v14H3Z M6 5v14m12-14v14M3 9h3m12 0h3 M3 14h3m12 0h3 M10 9l5 3-5 3Z',4:'M2 11q5 0 10-7 5 7 10 7M3 13h18 M6 13v7m12-7v7M4 20h16 M10 20v-4h4v4',5:'M5 4Q12 2 19 4v14H5Z M5 12h14 M8 15h1m6 0h1M7 18v3m10-3v3',6:'M12 3a2 2 0 1 0 .1 0 M4 8l8 3 8-4m-8 4v4l-5 6m5-6 6 4'};
icons[2]='M3 10l9-7 9 7v11H3Z M7 15h4v6 M15 14h2v2h-2Z'
icons[3]='M3 5h18v15H3Z M7 9h3v4H7Z M14 9h3v4h-3Z M10 20v-4h4v4'
icons[5]='M2 12Q12-2 22 12Q12 26 2 12Z M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'
icons[7]='M12 21v-8m0 3l5-5m-5 3L8 9M3 12Q1 7 6 7Q7 2 12 3Q17 2 18 7Q24 7 21 14Q18 18 12 17Q4 18 3 12Z'
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
for(let id of ['pause','snap','help','plus','minus'])$('#'+id).innerHTML=ico(id);
names.forEach((n,i)=>{let btn=document.createElement('button');btn.innerHTML=ico(i+1)+n;btn.onclick=()=>preset(i+1);$('nav').append(btn)})
function note(text,t=2700){clearTimeout(toastTimer);$('#note').textContent=text;$('#note').style.display='block';toastTimer=setTimeout(()=>$('#note').style.display='none',t)}
function setPause(p){paused=p;$('#pause').innerHTML=ico(p?'play':'pause');$('#pause').setAttribute('aria-label',p?'움직임 재생':'움직임 멈추기');last=performance.now()}
function config(i){
 let v=[...C[i-1]],r=aspect;
 v[5]=i===1?max(464,292*r):1920/v[5]*max(i===6?.883:.68,min(1,r/1.52))
 if(i===8){v[3]=64;v[4]=47;v[2]=3.36;v[1]=152.65}
 if(i===5){v[3]=r<.91?111:128;v[4]=-1;v[5]=r<.91?17.2:14.55}
 if(i===3||i===2)v[5]=i===2?max(71,50.8*r):max(60.8,34*r)
 if(i>7&&r<.9)v[5]=[18.7,9.9,17.5,9.2,14.2,15.5,8.4][i-8]
 if(fixedLens)return v
 const tall=r<.91
 const live=[
  [132,117.6,2,44,35,max(397,238*r)],
  [28.73,132.42,2.9,19,41,tall?46.7:72.7],
  [29.4,130.2,1.8,-7,26,tall?31.8:53.9],
  [26.8,143.2,3.62,34,39,tall?15.53:23.42],
  [20.74,117.48,1.6,tall?104:110,1.4,tall?18.42:14.17],
  [29.43,120.28,1.13,-12,34,tall?8.52:14.8],
  [30.26,148.44,1.35,-29,41,tall?8.47:12.1],
  [94.98,152.83,3.26,65,43,tall?17.1:24.7],
  [111.6,152.92,1.54,79.7,7.8,tall?9.54:9.92],
  [145.84,36.87,2.73,-81,26,tall?12.75:20.98],
  [30.39,150.67,2.42,-29,38,tall?7.62:10.74],
  [174.83,111.4,10.03,-21,38,tall?10.4:15.36],
  [96.81,201.7,5.03,24,34,tall?14.05:21.85],
  [181.12,113.51,2.24,65,37,tall?7.48:10.9]
 ]
 let o=live[i-1]
 if(i>1&&i!==5&&!tall)o[5]*=max(.88,r/1.778)
 return o
}
function preset(i,no=false){
 cancelTracking()
 stopPhoneTest();$('#nextScene').hidden=true;$('#episode').firstChild.nodeValue='골목 풍경';restoreFront=false;shopView=null
 $('#boardNav').hidden=true;$('#boardList').value=''
 openPlaces(false);$('#switch').firstChild.nodeValue=i>7?$('#places').children[i-8].lastChild.nodeValue:'동네 산책';
 Array.from($('#places').children).forEach((e,j)=>e.classList.toggle('on',j+8===i))
 no=no||viewMode===5||i===5||touchScreen||dist(view,C[i-1])>41;
 viewMode=i;document.querySelectorAll('nav button').forEach((e,j)=>{e.classList.toggle('on',i===j+1);e.setAttribute('aria-pressed',i===j+1?'true':'false')})
 if(isFlat){
  $('#fallback').src=fallback[i-1];return
 }
 let q=config(i)
 if(!fixedLens&&i===10)shopView={near:508.8,road:true}
 if(!fixedLens&&i===9){restoreFront=true;shopView={near:517.96,stall:true}}
 if(no||matchMedia('(prefers-reduced-motion: reduce)').matches){view=q;anim=null;syncCam()}
 else{let m=[...view];m[3]=q[3]+((m[3]-q[3]+5400+180)%360)-180;anim=[performance.now(),m,q]}
}
function syncCam(){
 if(!camera)return;
 let [x,y,z,a,e,w]=view;let height=w/aspect;

 if(!ortho){ortho=camera;eye=new T.PerspectiveCamera(57,aspect,.054,79);eye.up.set(0,0,1);eye.layers.enable(1)}
 camera=viewMode===5?eye:ortho;
 if(camera===eye){
  camera.aspect=aspect;camera.fov=cl(w*4.1,23,82);camera.position.set(x,y,1.6)
  camera.lookAt(x+sin(a*rad),y-cos(a*rad),1.6+Math.tan(e*rad));
  camera.updateProjectionMatrix();camera.updateMatrixWorld();$('#meter').style.visibility='hidden'
  $('#needle').style.transform='rotate('+a+'deg)';dirty=true;return
 }
 $('#meter').style.visibility='visible';
 camera.near=shopView?shopView.near:1;camera.left=-w/2;camera.right=w/2;camera.top=height/2;camera.bottom=-height/2;
 let q=a*rad,b=e*rad,r=cos(b)*520;
 camera.position.set(x+sin(q)*r,y-cos(q)*r,z+sin(b)*520);camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 let ppm=innerWidth/w,d=innerWidth<700?60:111;
 let scale=[.2,.5,1,2,5,10,20,50,100,200].reduce((p,v)=>abs(v*ppm-d)<abs(p*ppm-d)?v:p)
 if($('#meter span').textContent!==scale+' m')$('#meter span').textContent=scale+' m';$('#meter i').style.width=round(ppm*scale)+'px';$('#needle').style.transform='rotate('+atan2(sin(q),cos(q)*sin(b))+'rad)'
 dirty=true;
}
let previousWidth=-1
function resize(){
 if(isFlat||!renderer)return;
 aspect=innerWidth/innerHeight;dpr=min(devicePixelRatio||1,ratioLimit,sqrt(2950000/(innerWidth*innerHeight)));
 renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight,false);
 cache.setSize(canvas.width,canvas.height);
 let keep=previousWidth===innerWidth;previousWidth=innerWidth
 if(keep&&view){syncCam();return}
 if(tracking){trackFrame(0,true);return}
 if(shopView?.moment!=null){moment(shopView.moment);return}
 if(shopView?.station!=null){stopView(shopView.station);return}
 if(shopView?.key){boardTour(shopView.key,shopView.id);return}view=config(viewMode);anim=null;syncCam()
}
function shift(dx,dy){
 let q=view[3]*rad,f=view[5]/innerWidth,g=viewMode===5?f*.54:f/sin(view[4]*rad)
 if(tracking)cancelTracking(true);view[0]=cl(view[0]-dx*f*cos(q)-dy*g*sin(q),-8,272);view[1]=cl(view[1]-dx*f*sin(q)+dy*g*cos(q),-8,243)
}
function zoom(f,x=innerWidth/2,y=innerHeight/2){
 anim=null;let old=view[5];view[5]=cl(old*f,shopView?.65:4,config(1)[5]*1.45)
 if(viewMode===5){view[5]=cl(view[5],6,19.9);syncCam();return}
 let diff=(view[5]-old)/view[5];shift((x-innerWidth/2)*diff,(y-innerHeight/2)*diff);syncCam()
}
let fingers=new Map;
canvas.onpointerdown=e=>{cancelTracking(true);anim=null;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])};
canvas.onpointermove=e=>{
 let p=fingers.get(e.pointerId);if(!p||!ready)return;
 let q=[e.clientX,e.clientY],dx=q[0]-p[0],dy=q[1]-p[1];if(!dx&&!dy)return;fingers.set(e.pointerId,q)
 if(fingers.size===1){
  if((e.buttons&6)||e.shiftKey)shift(dx,dy);
  else {view[3]+=dx*.32;view[4]=viewMode===5?cl(view[4]+dy*.166,-55,57):cl(view[4]+dy*.24,shopView?.5:9,87)}
 }else if(fingers.size===2){let other=Array.from(fingers.values()).find(a=>a!==q);shift(dx*.5,dy*.5);zoom(dist(other,p)/max(3,dist(other,q)),...mid(other,q));return}
 syncCam()
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{fingers.delete(e.pointerId)}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(cl(e.deltaY*.00184,-.58,.58)),e.clientX,e.clientY)}
canvas.ondblclick=e=>zoom(.52,e.clientX,e.clientY)
$('#plus').onclick=()=>zoom(.70);$('#minus').onclick=()=>zoom(1/.70);$('#compass').onclick=()=>{anim=null;view[3]=0;syncCam()}
$('#pause').onclick=()=>setPause(!paused);
initTour();$('#close').onclick=()=>$('#panel').close()
$('#test').onclick=()=>{$('#panel').close();measure(30);note('현재 시점에서 30초 동안 측정합니다.')}
$('#snap').onclick=()=>{if(!ready)return;renderFrame();
 let img=document.createElement('canvas');img.width=canvas.width;img.height=canvas.height;
 let ctx=img.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,img.height);grad.addColorStop(0,'#eae3d1');grad.addColorStop(.68,'#f0eada');grad.addColorStop(1,'#dbdcce');
 ctx.fillStyle=grad;ctx.fillRect(0,0,img.width,img.height);ctx.drawImage(canvas,0,0);img.toBlob(blob=>{let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='봉덕동_C'+viewMode+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})}
addEventListener('keydown',e=>{if($("#panel").open)return;if(e.key==='Escape'){setPhoto(false);cancelTracking(true);return}if(e.key.toLowerCase()==='f')setPhoto(!photoMode);if(isFlat){if(+e.key>=1&&+e.key<=7)preset(+e.key);return}if(+e.key>=1&&+e.key<=7)preset(+e.key);if(e.code==='Space'){e.preventDefault();setPause(!paused)}if(e.key==='+'||e.key==='=')zoom(.75);if(e.key==='-')zoom(1.3)})
addEventListener('resize',resize)
function summary(){let s=stats.test;return 'DPR '+dpr.toFixed(2)+' · '+canvas.width+' × '+canvas.height+' px\n'+actors.length+'명 · 주행 '+traffic.length+'대 · '+(s?'C'+s.view+'  ·  '+s.fps+' FPS  ·  p95 '+s.p95+' ms  /  ':'')+'그리기 '+stats.calls+'회  ·  삼각형 '+Number(stats.triangles).toLocaleString()+'개'}
function measure(t){setPause(false);perf={list:[],minCalls:999,maxCalls:0,minTris:1e9,maxTris:0,minLive:999,maxLive:0,minLiveT:1e9,maxLiveT:0,start:0,time:t*1000,view:viewMode};stats.test=null}
function run(now){
 if(walkTest)samplePhone(now)
 let dt=last?max(0,now-last):0;last=now
 if(anim){
  let [t,a,b]=anim,s=cl((now-t)/735,0,1);s=s*s*(3-2*s);
  view=a.map((v,i)=>mix(v,b[i],s));if(s>=1)anim=null;syncCam()
 }
 if(!isFlat&&(!paused||dirty||perf)){let step=paused?0:min(.18,dt*.001);if(!tape6.playing)clock+=step;if(tracking)trackFrame(step);activity(step,clock);renderFrame();frames++}
 if(perf){
  if(!perf.start)perf.start=now;
  else{let arr=perf.list;arr.push(dt);
   perf.minCalls=min(perf.minCalls,stats.calls);perf.maxCalls=max(perf.maxCalls,stats.calls);
   perf.minTris=min(perf.minTris,stats.triangles);perf.maxTris=max(perf.maxTris,stats.triangles);
   perf.minLive=min(perf.minLive,stats.moving);perf.maxLive=max(perf.maxLive,stats.moving);
   perf.minLiveT=min(perf.minLiveT,stats.liveTris);perf.maxLiveT=max(perf.maxLiveT,stats.liveTris);
   if(now-perf.start>=perf.time){arr.sort((a,b)=>a-b);
    stats.test={view:perf.view,callRange:[perf.minCalls,perf.maxCalls],triRange:[perf.minTris,perf.maxTris],liveRange:[perf.minLive,perf.maxLive],liveTriRange:[perf.minLiveT,perf.maxLiveT],fps:+(1000*arr.length/(now-perf.start)).toFixed(1),p95:+arr[Math.ceil(.95*arr.length)-1].toFixed(2),worst:+arr[arr.length-1].toFixed(2),frames:arr.length,duration:+((now-perf.start)/1000).toFixed(3),calls:stats.calls,triangles:stats.triangles,live:stats.moving,liveTris:stats.liveTris,dpr};perf=null;note(summary(),8800)}
  }
 }
 requestAnimationFrame(run)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;setPause(true);dirty=false;anim=null;perf=null;flat()})
function flat(){isFlat=true;document.body.classList.add('static');preset(viewMode,true);$('#boot').style.display='none';note('WebGL 2를 사용할 수 없어 사진으로 보여 드립니다.',5000)}
async function start(){
 let t=performance.now();
 let gl=canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 if(!gl){viewMode=cl(+params.get('view')||6,1,C.length);flat();return}
 let img=new Image;img.src=occlusion;await Promise.all([loadFonts(),loadPosters(),img.decode(),drawn.decode(),patina.decode()]);ao=new T.Texture(img);ao.needsUpdate=true;initGL(canvas,gl)
 roadbed()
 seed=812876647;const tf=cinema();paving();utilityGrid();neighbours();plantAll()
 seed=3311308543;vehicles();characters(tf,null);portraits();season();assignWorld();
 resize();preset(cl(+params.get('view')||6,1,C.length),true)
 if(params.has('scene'))moment(cl(+params.get('scene')-1,0,7))
 if(params.get('board'))boardTour(params.get('board'),params.get('lot'))
 setPause(paused);activity(0,0);renderFrame();
 window.BD={tape6,streetAdapter,ledger6,snapshot6,trackResident,cancelTracking,trackFrame,get tracking(){return tracking?.id??null},stats,paperUses,actLog,moment,stopView,castView,ticketView,eventCount,preset,board:boardTour,suite:startPhoneTest,measure,setPause,C,get view(){return view},at(v){view=v.slice();syncCam()},get camera(){return camera},get clock(){return clock},tick(t){for(let j=0;j<t;j++){clock+=.05;activity(.05,clock)}dirty=true},get frames(){return frames},get lodCounts(){return {poses:poses.size,geometry:renderer.info.memory.geometries,textures:renderer.info.memory.textures}},get plan(){return plan},get actors(){return actors},get residents(){return actors.map(a=>[a.id,a.role,a.hair,a.scale,a.width,a.c,a.style])},get traffic(){return traffic},get gl(){return gl}};
 ready=true;stats.buildMs=round(performance.now()-t);stats.readyMs=round(performance.now());stats.total=plan.b.length+1;stats.gpu=gl.getExtension('WEBGL_debug_renderer_info')?gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL):'WebGL 2'
 $('#boot').style.opacity=0;$('#boot').style.pointerEvents='none';setTimeout(()=>$('#boot').style.display='none',400);requestAnimationFrame(run)
}
// A steady world bearing. No camera reversal at street corners or a cut across the map when a bus exits.
function cancelTracking(touched=false){
 if(!tracking)return
 tracking=null;$('#followEnd').hidden=true
 if(touched){shopView={near:515};syncCam()}
}
function trackResident(id){
 const person=actors.find(o=>o.index===id);if(!person||isFlat)return
 if(person.riding&&(person.pos[1]<0||person.pos[1]>235)){note('버스가 동네 밖에 있습니다.');return}
 preset(10,true);viewMode=10;restoreFront=true
 tracking={person,id,a:person.dir/rad+90,task:'',lastDriver:null}
 $('#followEnd').hidden=false;$('#switch').firstChild.nodeValue='동네 산책'
 trackFrame(0,true);setPause(false)
}
function trackFrame(dt,reset=false){
 if(!tracking)return
 let t=tracking,p=t.person,[x,y]=p.pos,b=p.riding||p.busStep?.bus,stop=$('#followEnd')
 if(x<0||x>264||y<0||y>235.2){cancelTracking(true);note('버스가 동네 밖으로 나갔습니다.');return}
 let a=1-Math.exp(-dt*6.8)
 if(reset||!!b!==t.lastDriver){
  t.lastDriver=!!b
  view=[x,y,b?1.33:.826,b?b.dir/rad+90:t.a,b?33:p.sit?22:39,b?(aspect<1?11.97:16.6):(aspect<1?4.26:7.19)]
  shopView={near:b?512.6:516.99}
 }else if(dist(view,p.pos)<.011&&t.task===p.task)return
 else {view[0]=mix(view[0],x,a);view[1]=mix(view[1],y,a)}
 if(t.task!==p.task){t.task=p.task;stop.textContent=p.id+'  ·  '+t.task+'  ×'}
 syncCam()
}
function setPhoto(on){
 photoMode=on;document.body.classList.toggle('photo',on);$('#photoBar').hidden=!on
}
$('#followEnd').onclick=()=>cancelTracking(true)
$('#framing').onclick=()=>{$('#panel').close();setPhoto(true)}
$('#photoClose').onclick=()=>setPhoto(false)
$('#photoSave').onclick=()=>$('#snap').click()

start().catch(e=>{console.error(e.stack);$('#boot span').textContent=e.message;if(fallback.length)flat()})

$('#record6').onclick=()=>{$('#panel').close();cancelTracking();tape6.record();setPause(false);note('주민과 차량의 움직임을 12초간 녹화합니다.')}
$('#play6').onclick=()=>{$('#panel').close();cancelTracking();if(tape6.play()){setPause(false);note('다시 보는 중입니다. 화면을 돌려 보세요.')}else note('먼저 움직임을 녹화해 주세요.')}
