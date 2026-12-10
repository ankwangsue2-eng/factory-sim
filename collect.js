// 폐기물 수거 차량 (collect.js) — kitchen.js 다음에 불러옴
// 1) 음식물 수거차(1톤 탱크차, 매일 14:50 · 통이 거의 차면 전화 받고 바로): 120L 통을 리프트로 들어 계량 → 탱크에 비움 → 통 물청소
// 2) 재활용 수거차(5톤 망 적재함, 사흘마다 10:20): 플라스틱·캔·종이·유리병 마대 싣기
// 3) 고철 업체 암롤 트럭(나흘마다 13:30): 분리수거장 고철 컨테이너를 훅으로 끌어 올려 가져갔다가 70분 뒤 빈 컨테이너 내려놓음
// 4) 일반쓰레기 압축 청소차(이틀마다 10:50): 일반 봉투를 뒤 호퍼에 넣고 압축판 작동
// 차 모형은 vehicles.js(S.VEH.make: 포터·마이티, 바퀴 자동 회전) + 적재함은 여기서 만듦. 길: 정문/입출고문(차단기 자동) → 마당 → 분리수거장 옆 · 주방 뒷문
(function(){
const S=window.SIM;if(!S)return;
const ready=()=>S.VEH&&S.VEH.ready&&S.VEH.make&&window.FAC&&FAC.navReady&&FAC.dyn&&S.FOODBINS&&S.TPL&&S.TPL.worker_m&&S.W&&S.W.length;
if(ready())setTimeout(init,0);else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},500)}
function init(){
const {THREE,V,G,W}=S;const scene=S.scene;const PI=Math.PI;const R=Math.random;const PH=()=>S.PH();const FY=.15;
// 밤(2026-12-10 — 밤도 낮 빠르기): 새 수거는 밤에 시작하지 않지만, 하던 차는 끝까지 달려 나감. 18:30(S.EVE.HARD)에도 남아 있으면 마지막 안전장치로 치움
const LATE=()=>S.eveAfter?S.eveAfter(S.EVE.HARD):PH()==='밤';
const tm=(h,m)=>h*60+(m||0);const LOG=(t)=>S.log(t,'food');
{const st=document.createElement('style');st.textContent='.log li.waste{color:#c5e1a5}';document.head.appendChild(st)}
const WLOG=t=>S.log(t,'waste');
const MAT={};function mat(c,r,m,o){const k=c+'|'+r+'|'+m+(o?JSON.stringify(o):'');if(MAT[k])return MAT[k];const x=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.6:r,metalness:m||0},o||{}));x.color.convertSRGBToLinear();return MAT[k]=x}
const VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),VCM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.6});
const _o=new THREE.Object3D(),_c=new THREE.Color();
const GB={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,14),sph:new THREE.SphereGeometry(1,10,8)};
function Kit(){this.L={p:[],m:[]}}
Kit.prototype.add=function(g,col,x,y,z,rx,ry,rz,sx,sy,sz,kind){_o.position.set(x||0,y||0,z||0);_o.rotation.set(rx||0,ry||0,rz||0,'YXZ');_o.scale.set(sx||1,sy==null?(sx||1):sy,sz==null?(sx||1):sz);_o.updateMatrix();this.L[kind||'p'].push({g,m:_o.matrix.clone(),c:col});return this};
Kit.prototype.box=function(w,h,d,col,x,y,z,kind){return this.add(GB.box,col,x,y,z,0,0,0,w,h,d,kind)};
Kit.prototype.cylZ=function(r,len,col,x,y,z,kind,ry){return this.add(GB.cyl,col,x,y,z,PI/2,0,0,r,len,r,kind)};
Kit.prototype.build=function(){const g=new THREE.Group();for(const k of ['p','m']){const L=this.L[k];if(!L.length)continue;let n=0;const gs=L.map(e=>{const q=e.g.index?e.g.toNonIndexed():e.g.clone();q.applyMatrix4(e.m);n+=q.attributes.position.count;return q});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let i=0;gs.forEach((q,gi)=>{const c=q.attributes.position.count;P.set(q.attributes.position.array,i*3);N.set(q.attributes.normal.array,i*3);_c.set(L[gi].c).convertSRGBToLinear();for(let j=0;j<c;j++){C[(i+j)*3]=_c.r;C[(i+j)*3+1]=_c.g;C[(i+j)*3+2]=_c.b}i+=c});
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('color',new THREE.BufferAttribute(C,3));bg.computeBoundingSphere();const me=new THREE.Mesh(bg,k==='p'?VC:VCM);me.castShadow=true;me.receiveShadow=true;g.add(me)}return g};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function txt(g,s,x,y,sz,col,wt,maxW){g.font=`${wt||800} ${sz}px sans-serif`;let z=sz;while(maxW&&g.measureText(s).width>maxW&&z>8){z-=2;g.font=`${wt||800} ${z}px sans-serif`}g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function panel(w,h,draw,pw,ph){const m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshStandardMaterial({map:canvasTex(w,h,draw),roughness:.5}));return m}
const crowdEx=(p,on)=>{try{if(window.CROWD&&window.CROWD.exempt)window.CROWD.exempt(p,on)}catch(e){}};
function* sleep(s){let a=0;while(a<s){a+=G.dt;yield}}
function* until(f){while(!f())yield}
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// ================= 공용: 차 만들기 · 몰기 =================
const TRUCKS=[];
function makeTruck(base,color,name){const tg=new THREE.Group();tg.name='collect_'+name;tg.visible=false;scene.add(tg);const m=S.VEH.make(base,{color});tg.add(m);tg.userData.model=m;
 // 노란 경광등(수거차 지붕) — 작업 중 빙빙 돎
 const roof=base==='porter'?[0,2.02,1.65]:[0,3.1,3.7];const bg=new THREE.Group();bg.position.set(...roof);tg.add(bg);const lens=new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.14,12),new THREE.MeshStandardMaterial({color:'#ffb300',emissive:'#ff9800',emissiveIntensity:.4,transparent:true,opacity:.85}));lens.position.y=.07;bg.add(lens);
 const ref=new THREE.Mesh(new THREE.BoxGeometry(.02,.1,.12),new THREE.MeshBasicMaterial({color:'#fff3c4'}));ref.position.set(.05,.07,0);bg.add(ref);const base2=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.03,12),mat('#222',.5));bg.add(base2);
 const T={tg,name,base,beacon:{g:bg,lens,ref,on:false},state:'away',HL:base==='porter'?{F:2.55,B:2.7,HW:.9}:{F:5.15,B:4.45,HW:1.2}};(S.SITE_VEHICLES=S.SITE_VEHICLES||[]).push(tg);TRUCKS.push(T);return T}
function curve(pts){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],0,p[1])),false,'centripetal');const n=Math.max(8,Math.ceil(c.getLength()/.25));return c.getSpacedPoints(n)}
function* drive(T,pts,spd,rev){const tg=T.tg;fitHL(T);const P=curve(pts);let s=0;const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const tot=L[L.length-1];let v=0,i=0;
 // 첫 방향으로 바로 세움
 {const a=P[1],b=P[0];let h=Math.atan2(a.x-b.x,a.z-b.z);if(rev)h+=PI;if(!tg.visible||T.snap){tg.rotation.y=h;T.snap=false}}
 while(s<tot){if(LATE())return;const blk=pedAhead(T,rev)||(window.ROADX&&ROADX.waitCar&&ROADX.waitCar(tg,rev,1.6)?'car':null);/* 앞(후진이면 뒤)에 다른 차 → 거리 두고 섬(roadx.js) */const brake=Math.min(1,(tot-s)/(rev?2.5:6));const vmax=blk?0:spd*Math.max(.15,brake);v+=(vmax>v?1.4:-4)*G.dt;v=Math.max(blk?0:.25,Math.min(Math.max(vmax,.25),v));s+=v*G.dt;
  while(i<P.length-2&&L[i+1]<s)i++;const k=Math.min(1,(s-L[i])/Math.max(1e-4,L[i+1]-L[i]));tg.position.lerpVectors(P[i],P[i+1],k);
  const a=P[Math.min(P.length-1,i+1)],b=P[i];let h=Math.atan2(a.x-b.x,a.z-b.z);if(rev)h+=PI;const dh=Math.atan2(Math.sin(h-tg.rotation.y),Math.cos(h-tg.rotation.y));tg.rotation.y+=dh*Math.min(1,G.dt*6);T.rev=!!rev;yield}
 tg.position.copy(P[P.length-1]);T.rev=false}
// 차 길이(앞·뒤 끝)를 실제 모형 상자로 맞춤 — 압축차 호퍼·암롤 훅처럼 기본값(마이티)보다 튀어나온 부분 때문에 '차 뒤' 작업 자리가 차체 안에 들어가던 문제
function fitHL(T){if(T._hlFit)return;const vis=T.tg.visible;T.tg.visible=true;const p=T.tg.position.clone(),r=T.tg.rotation.y;T.tg.position.set(0,0,0);T.tg.rotation.y=0;T.tg.updateMatrixWorld(true);const b=new THREE.Box3();
 T.tg.traverse(m=>{if(!m.isMesh||m.isSprite)return;for(let q=m;q&&q!==T.tg;q=q.parent)if(!q.visible)return;const mb=new THREE.Box3().setFromObject(m);if(mb.min.y>3.2||mb.max.y<.15)return;b.union(mb)});T.tg.position.copy(p);T.tg.rotation.y=r;T.tg.visible=vis;T.tg.updateMatrixWorld(true);
 if(!b.isEmpty()){T.HL.F=Math.max(T.HL.F,b.max.z);T.HL.B=Math.max(T.HL.B,-b.min.z);T.HL.HW=Math.max(T.HL.HW,Math.max(b.max.x,-b.min.x))}T._hlFit=true}
// 앞(후진이면 뒤)에 사람이 있으면 섬
function pedAhead(T,rev){const tg=T.tg;if(window.ROADX&&ROADX.hold(tg,rev))return tg;/* 큰길 횡단보도에 사람 → 정지선 앞에서 멈춤(roadx.js) */const f=V(Math.sin(tg.rotation.y),0,Math.cos(tg.rotation.y));if(rev)f.negate();const ppl=[...W,...(S.extras||[])];
 for(const p of ppl){if(!p.root.visible||p.root.parent!==scene||p._crew===T)continue;const r=p.root.position.clone().sub(tg.position);r.y=0;const fw=r.dot(f),lat=Math.abs(r.x*f.z-r.z*f.x);const ahead=rev?T.HL.B:T.HL.F;if(fw>ahead-.3&&fw<ahead+2.2&&lat<T.HL.HW+.4)return p}return null}
function beaconStep(){const t=performance.now()/1000;for(const T of TRUCKS){const b=T.beacon;if(!T.tg.visible)continue;b.ref.visible=b.on;b.lens.material.emissiveIntensity=b.on?1.6+Math.sin(t*12)*.4:.15;if(b.on){b.ref.position.set(Math.cos(t*7)*.06,.07,Math.sin(t*7)*.06);b.ref.rotation.y=-t*7}}}
// 기사·작업자
function makeCrew(T,cols,name,role){const p=S.makePerson('worker_m',cols);p.mixer.update(0);Object.assign(p,{role,name,absent:0,dead:false,state:'home',spd:1.25,_crew:T});p.root.visible=false;p.brain=(function*(){while(true)yield})();S.extras.push(p);if(FAC.people)FAC.people.push(p);return p}
// 걷기: 자기 차가 서 있으면 차 둘레 통로로(crowd.js CROWD.vehWalk — 차를 가로지르는 길로 차 뒤에 끼던 문제), 아니면 일반 걷기
function* walkP(p,to,max){const T=p._crew;if(T&&T.tg.visible&&T.state==='work'&&window.CROWD&&CROWD.vehWalk)return yield* CROWD.vehWalk(p,T.tg,to);
 let e=0;const g=S.walk(p,to.clone());try{while(e<(max||40)){const r=g.next();if(r.done)return true;e+=G.dt;yield}}finally{try{g.return()}catch(_){}}return false}
function* slideP(p,to,spd){const P=p.root.position;let a=0;while(a<20){const dx=to.x-P.x,dz=to.z-P.z,L=Math.hypot(dx,dz);if(L<.03)break;const s=Math.min(L,spd*G.dt);P.x+=dx/L*s;P.z+=dz/L*s;S.gaitAnim(p,false,s/Math.max(1e-4,G.dt));a+=G.dt;yield}S.play(p,'Idle')}
function* turnP(p,pt){S.lookAtP(p,pt);let a=0;while(p._yT!=null&&a<1){a+=G.dt;yield}}
const doorX=(T,lx)=>Math.sign(lx)*Math.max(Math.abs(lx),T.HL.HW+.3);/* 문 옆 자리는 차체(사이드미러 포함) 밖 0.3m — 차 옆구리 안에서 내리고 타던 문제 */
function crewOut(p,T,lx){fitHL(T);p.root.visible=true;p.root.position.copy(T.tg.localToWorld(V(doorX(T,lx),0,T.base==='porter'?1.6:3.9))).setY(0);p.root.rotation.y=T.tg.rotation.y;S.play(p,'Idle')}
// 타기: 차 옆 통로로 운전석 문 옆까지 실제로 걸어간 뒤에만 탐(문 앞이 아니면 절대 안 사라짐 — 예전엔 30초 지나면 차 뒤에서 그대로 사라짐 = 순간이동)
function* crewIn(p,T,lx){const door=T.tg.localToWorld(V(doorX(T,lx),0,T.base==='porter'?1.6:3.9)).setY(0);
 if(window.CROWD&&CROWD.vehBoard){yield* CROWD.vehBoard(p,T.tg,door,{onStuck:()=>WLOG(`${T.label} — ${p.name} 차 옆 통로가 막혀 잠깐 기다렸다가 다시 감`)})}
 else yield* walkP(p,door,30);
 if(p.root.position.distanceTo(V(door.x,p.root.position.y,door.z))<.3)p.root.visible=false}
const L2W=(T,x,y,z)=>T.tg.localToWorld(V(x,y,z));
// 무게 표시(계량)
let readout=null;function showKg(pos,t,col){if(!readout){readout=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false,transparent:true}));readout.scale.set(.8,.3,1);readout.renderOrder=20;scene.add(readout)}
 readout.material.map=canvasTex(160,60,(g,w,h)=>{g.fillStyle='rgba(15,25,20,.88)';g.fillRect(0,0,w,h);txt(g,t,w/2,h/2+2,32,col||'#7dff8a',900,150)});readout.material.needsUpdate=true;readout.position.copy(pos);readout.visible=true}
function hideKg(){if(readout)readout.visible=false}
// 물·조각 입자
const BITS=[];const BG=new THREE.BoxGeometry(.05,.03,.04);
function bit(a,b,col,dur){const m=new THREE.Mesh(BG,mat(col,.6));m.position.copy(a);scene.add(m);BITS.push({m,a:a.clone(),b:b.clone(),t:0,d:dur||.6})}
function bitsStep(dt){for(let i=BITS.length-1;i>=0;i--){const f=BITS[i];f.t+=dt/f.d;const k=Math.min(1,f.t);f.m.position.lerpVectors(f.a,f.b,k);f.m.position.y+=Math.sin(k*PI)*.15;if(k>=1){scene.remove(f.m);BITS.splice(i,1)}}}
const waterM=new THREE.MeshStandardMaterial({color:'#bfe3ff',transparent:true,opacity:.6,depthWrite:false,roughness:.05});
function stream(){const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.03,1,8),waterM);m.visible=false;scene.add(m);return m}
function aimStream(m,a,b){m.visible=true;m.position.copy(a).lerp(b,.5);m.lookAt(b);m.rotateX(PI/2);m.scale.set(1,a.distanceTo(b),1)}
// 입출고 트럭과 마당 겹치지 않게
const yard={busy:null};
function* yardEnter(T){let w=0;while((S.TR&&(S.TR.state==='arriving'||S.TR.state==='leaving'))||(yard.busy&&yard.busy!==T)){if(w===0)WLOG(`${T.label} — 마당에 다른 차가 있어 도로 갓길에서 잠깐 대기`);w+=G.dt;if(w>90)break;yield}yard.busy=T;if(S.TR)S.TR.next=Math.max(S.TR.next,G.t+12)}
function yardLeave(T){if(yard.busy===T)yard.busy=null}
// 마당 독점: 입출고 트럭이 오는 중·도크에 서 있는 중·나가는 중이면 수거차는 출발 전(도로에 나타나기 전)에 기다림 — 도크에 선 트럭 위로 수거차가 겹쳐 서던 문제(수거차 대기 자리·후진 길이 도크 트럭 자리와 겹침)
// 반대로 수거차가 마당을 쓰는 동안(진입~출차)은 입출고 트럭이 새로 안 들어옴(TR.yardHold에 덧붙임)
function trInYard(){const TR=S.TR;return !!(TR&&TR.state&&TR.state!=='away')}
function* yardWait(T){let said=false;while(trInYard()||(yard.busy&&yard.busy!==T)||G.fire||(S.FIRE&&S.FIRE.dept)){if(PH()==='밤'||G.t>=tm(15,30)){if(said)WLOG(`${T.label} — 오늘은 마당이 계속 비지 않아 수거 다음으로 미룸`);return false}if(!said){said=true;WLOG(`${T.label} — 입출고장 마당에 ${trInYard()?'입출고 트럭(상하차 중)':(G.fire||(S.FIRE&&S.FIRE.dept))?'화재 출동 소방차':'다른 수거차'}이 있어 끝나면 들어오기로 (업체에 전화)`)}yield}yard.busy=T;return true}
{const hook=()=>{const TR=S.TR;if(!TR||(TR.yardHold&&TR.yardHold.__col))return;const prev=TR.yardHold;const f=()=>!!(yard.busy&&yard.busy.tg.visible)||!!(prev&&prev());f.__col=true;TR.yardHold=f};hook();setInterval(hook,1000)}
// 길(마당 쪽은 입출고문 x 11.6~28.4, 주방 쪽은 정문 x -4.6~5.6 통과) — 격자 확인 결과 막힌 칸 없음
const ROAD_W=[[150,49.6],[70,49.6],[34,49.6]];// 동쪽에서 서쪽 방향 차선(z 49.6)으로
const INTO_YARD=[[30.5,49.3],[27.2,47.9],[25.3,45.6],[24.6,42],[24.3,35.5]];// 입출고문 들어오는 차선 x 24~25
const OUT_YARD=(from)=>[from,[from[0]-4,from[1]+.25],[21,Math.max(27.2,from[1]+.6)],[17.6,30],[16,34],[15.6,40],[15.5,45],[15.1,47.4],[13,49.2],[9,49.6],[-40,49.6],[-150,49.6]];// 나가는 차선 x 15~16 → 서쪽 방향

// ================= 1) 음식물 수거차 =================
const FT=makeTruck('porter','#f4f4f4','food');FT.label='음식물 수거차(새솔환경)';
const FB=S.FOODBINS;
{const k=new Kit();const st='#d4dadf',st2='#b9c1c8';
 k.box(1.62,.6,2.9,st,0,1.12,-1.0,'m');k.add(GB.cyl,st,0,1.42,-1.0,PI/2,0,0,.81,2.9,.42,'m');// 스테인리스 탱크
 for(const z of [-2.2,-1.0,.2])k.add(GB.cyl,st2,0,1.43,z,PI/2,0,0,.83,.06,.44,'m');
 k.box(.5,.08,.5,st2,0,1.86,-2.05,'m');k.box(1.5,.7,.08,st2,0,1.2,-2.46,'m');// 뒤 투입구·뒤판
 // 리프트 기둥 2개
 for(const x of [-.55,.55]){k.box(.08,1.55,.1,'#4a5056',x,1.0,-2.6,'m')}k.box(1.2,.08,.1,'#4a5056',0,1.78,-2.6,'m');
 // 오른쪽 물탱크·호스 릴, 왼쪽 공구함
 k.box(.32,.38,.9,'#e8eef2',-.98,.62,-1.4);k.add(GB.cyl,'#2a5fa8',-.98,.95,-.6,0,0,PI/2,.16,.1,.16);for(let i=0;i<5;i++)k.add(GB.cyl,'#1f6f3a',-.98,.95,-.6,0,0,PI/2,.13-i*.012,.11,.13-i*.012);
 k.box(.3,.3,.6,'#5b6168',.98,.6,-1.2,'m');
 const body=k.build();FT.tg.add(body);
 const sd=(sx)=>{const p=panel(512,170,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='#2e7d32';g.fillRect(0,h-26,w,26);txt(g,'음식물류 폐기물 수집·운반',w/2,46,40,'#1b5e20',900,490);txt(g,'새솔환경 ☎ 054-000-1234',w/2,104,30,'#333',800,490);txt(g,'허가번호 제2026-음식-07호',w/2,h-13,18,'#fff',700,490)},2.3,.62);p.position.set(sx*.822,1.3,-1.0);p.rotation.y=sx*PI/2;FT.tg.add(p)};sd(1);sd(-1);
 // 리프트 받침(통 거치대): 높이·기울기 바뀜
 const lf=new THREE.Group();lf.position.set(0,.32,-2.72);FT.tg.add(lf);const lk=new Kit();lk.box(.7,.08,.1,'#ffb300',0,0,0,'m');lk.box(.08,.5,.06,'#ffb300',-.3,.25,.02,'m');lk.box(.08,.5,.06,'#ffb300',.3,.25,.02,'m');lf.add(lk.build());FT.lift=lf}
const FD=makeCrew(FT,{Shirt:'#2e7d32',Vest:'#e65100',Pants:'#26323a',Hat:'#2e7d32',Skin:'#c48d67',Hair:'#1c1a18',Shoes:'#222',Pocket:'#1b5e20',Badge:'#fff'},'정기사','음식물 수거기사');
const hoseN=new THREE.Group();{const k=new Kit();k.add(GB.cyl,'#1f6f3a',0,0,0,PI/2,0,0,.018,.25,.018);k.add(GB.cyl,'#c9ced3',0,0,.15,PI/2,0,0,.02,.08,.02,'m');hoseN.add(k.build())}hoseN.visible=false;scene.add(hoseN);
const fWater=stream();
const FPARK=V(-3.6,0,26.6);// 주방 뒷문 남쪽, 차 머리 -z, 뒤(리프트)가 수거통 옆
const FOOD_IN=[[130,49.6],[60,49.6],[9,49.6],[2,49.6],[-1.4,48.7],[-2.5,46.5],[-2.8,42.5],[-3.5,38],[-3.6,32],[-3.6,28.5],[FPARK.x,FPARK.z]];
const FOOD_OUT=[[FPARK.x,FPARK.z],[-3.4,25.6],[-2.0,24.8],[.3,25.3],[1.6,28],[1.9,34],[1.8,42],[1.2,46.5],[-.2,48.7],[-3,49.6],[-40,49.6],[-150,49.6]];
const F={day:-1,urgent:false,callT:-1,kg:0,trips:0};
function* binToLift(p,b,T){// 수거통 끌어서 리프트 앞으로
 const H=b.g.position.clone();const ry=b.g.rotation.y;const grab=H.clone().add(V(Math.sin(ry)*.55,0,Math.cos(ry)*.55));yield* walkP(p,V(grab.x,0,grab.z),25);yield* turnP(p,H);S.replay(p,'PickUp');yield* sleep(.6);
 p.root.attach(b.g);b.g.position.set(0,FY*0+b.g.position.y,0);b.g.position.set(0,b.g.position.y,.55);b.g.rotation.set(-.15,PI,0);S.play(p,'Idle');
 const front=L2W(T,0,0,-3.75).setY(0);yield* walkP(p,front,25);yield* turnP(p,L2W(T,0,0,0));
 // 리프트 받침에 걸기
 S.replay(p,'PickUp');yield* sleep(.6);T.lift.attach(b.g);b.g.position.set(0,-.27,-.3);b.g.rotation.set(0,0,0);S.play(p,'Idle')}
function* foodRun(){const T=FT;const p=FD;{const K=window.__kitchen;let w=0;while(((K&&K.TK&&K.TK.state!=='away')||(S.TR&&S.TR.state==='arriving'))&&w<120){w+=G.dt;yield}}T.state='coming';T.snap=true;T.tg.visible=true;const why=F.urgent?'통이 다 찼다는 전화 받고 바로 출동':'정기 수거(매일 오후)';
 WLOG(`${T.label} 정문 진입 — ${why}`);T.tg.position.set(130,0,49.6);yield* drive(T,FOOD_IN,7);if(LATE())return;
 T.state='work';T.beacon.on=true;yield* sleep(1);crewOut(p,T,1.0);crowdEx(p,true);WLOG(`${T.label} — 주방 뒷문 수거통 옆 정차, 경광등 켜고 기사 하차 (안전화·장갑·앞치마)`);
 let tot=0,n=0;
 for(const b of FB.bins){if(b.kg<2)continue;yield* binToLift(p,b,T);
  // 리프트 레버
  const lever=L2W(T,.95,0,-3.0).setY(0);yield* walkP(p,lever,15);yield* turnP(p,L2W(T,0,0,-2.7));S.replay(p,'PickUp');
  let a=0;while(a<1.6){a+=G.dt;T.lift.position.y=.32+1.35*Math.min(1,a/1.6);yield}
  const kg=Math.round(b.kg*10)/10;showKg(L2W(T,0,2.6,-2.9),`계량 ${kg.toFixed(1)}kg`);yield* sleep(1.4);
  a=0;const top=L2W(T,0,1.9,-2.1);while(a<2.4){a+=G.dt;T.lift.rotation.x=Math.min(1,a/.8)*2.2;const lv=Math.max(0,1-Math.max(0,a-.6)/1.4);b.fill.position.y=.08+Math.min(1,b.kg/FB.cap)*.5*lv;if(a>.6&&a<2&&R()<G.dt*18)bit(b.g.getWorldPosition(V()).add(V((R()-.5)*.2,.2,(R()-.5)*.2)),top.clone().add(V((R()-.5)*.3,-.1,(R()-.5)*.3)),R()<.5?'#6b4a24':'#8a6a3a',.5);yield}
  tot+=kg;n++;b.kg=0;S.FOODBINS&&0;hideKg();
  a=0;while(a<.6){a+=G.dt;T.lift.rotation.x=2.2*(1-Math.min(1,a/.6));yield}T.lift.rotation.x=0;a=0;while(a<1.3){a+=G.dt;T.lift.position.y=1.67-1.35*Math.min(1,a/1.3);yield}
  // 통 내려서 물청소
  const front=L2W(T,0,0,-3.75).setY(0);yield* walkP(p,front,15);yield* turnP(p,L2W(T,0,0,0));S.replay(p,'PickUp');yield* sleep(.5);
  scene.attach(b.g);const wp=L2W(T,.9,0,-3.6).setY(FY*0);b.g.position.set(wp.x,FY*0+.02,wp.z);b.g.rotation.set(0,T.tg.rotation.y,0);b.lidG.rotation.x=-1.9;S.play(p,'Idle');
  yield* walkP(p,L2W(T,.3,0,-3.9).setY(0),10);yield* turnP(p,b.g.position);p.root.add(hoseN);hoseN.position.set(-.2,1.0,.35);hoseN.rotation.set(.6,0,0);hoseN.visible=true;
  a=0;const into=b.g.position.clone().add(V(0,.45,0));while(a<2.6){a+=G.dt;aimStream(fWater,hoseN.getWorldPosition(V()).add(V(0,0,0)),into.clone().add(V(Math.sin(a*6)*.1,0,Math.cos(a*6)*.1)));if(R()<G.dt*10)S.KPUFF&&S.KPUFF(into.x,into.y+.3,into.z);yield}fWater.visible=false;
  // 물 쏟아 버리기(빗물받이 쪽으로)
  S.replay(p,'PickUp');a=0;while(a<1.2){a+=G.dt;b.g.rotation.z=Math.min(1,a/.5)*1.2;if(R()<G.dt*16)bit(b.g.getWorldPosition(V()).add(V(0,.4,0)),b.g.getWorldPosition(V()).add(V(.6+R()*.3,-.1,(R()-.5)*.4)),'#9fd3f0',.4);yield}b.g.rotation.z=0;
  p.root.remove(hoseN);hoseN.visible=false;
  // 제자리로
  const back=b.g.position.clone();yield* walkP(p,back.clone().add(V(0,0,0)).add(V(-Math.sin(T.tg.rotation.y)*.0+.55,0,0)),10);S.replay(p,'PickUp');yield* sleep(.5);p.root.attach(b.g);b.g.position.set(0,.02,.55);b.g.rotation.set(-.15,PI,0);
  yield* walkP(p,b.home.clone().add(V(.6,0,0)),25);yield* turnP(p,b.home);S.replay(p,'PickUp');yield* sleep(.5);scene.attach(b.g);b.g.position.copy(b.home).setY(FY);b.g.rotation.set(0,b.ry,0);b.lidG.rotation.x=0;S.play(p,'Idle')}
 if(n){F.kg+=tot;F.trips++;WLOG(`${T.label} — 120L 수거통 ${n}개 리프트 계량 합계 ${tot.toFixed(1)}kg → 탱크에 비우고 통 물청소, 전자인계서(올바로) 입력 · 영양사에게 계량표 전달`)}
 else WLOG(`${T.label} — 수거통이 거의 비어 있어 확인만 하고 감`);
 yield* crewIn(p,T,1.0);crowdEx(p,false);T.beacon.on=false;yield* sleep(.8);yield* fireWait(T);T.state='leaving';
 yield* drive(T,FOOD_OUT,6.5);T.tg.visible=false;T.state='away';F.urgent=false}

// ================= 분리수거장 통 상태(마대·봉투가 쌓임) =================
const WS=FAC.waste;const KINDS=WS.binKinds;
const YARD={lv:{},piles:{}};KINDS.forEach((k,i)=>{YARD.lv[k]=.3+R()*.4});
const BAGC={일반:'#f0f0ea',플라스틱:'#ffe14d','캔·고철':'#4f8fd8',종이:'#c9a36a',유리병:'#8d6e63',음식물:'#e8731c'};
function bagMesh(col,big){const m=new THREE.Mesh(new THREE.SphereGeometry(big?.3:.2,9,7),mat(col,.75));m.scale.set(1,big?.9:1.15,1);m.castShadow=true;return m}
// 통 위 넘친 봉투(가득 찰수록 늘어남)
KINDS.forEach((k,i)=>{const x=34.5+i*.6;const arr=[];for(let j=0;j<3;j++){const b=bagMesh(BAGC[k]);b.scale.multiplyScalar(.6);b.position.set(x+(j-1)*.13,1.18+j%2*.08,23.55+(j%2?.08:-.06));b.visible=false;scene.add(b);arr.push(b)}YARD.piles[k]=arr});
function yardShow(){KINDS.forEach(k=>{const lv=YARD.lv[k];YARD.piles[k].forEach((b,j)=>b.visible=lv>.8+j*.08)})}
// 청소원이 버리는 양 + 하루에 조금씩 참(공장·사무실 포장재)
let yLast=0;function yardTick(dt){if(PH()==='작업'&&dt>0){YARD.lv['일반']=Math.min(1.1,YARD.lv['일반']+dt*.0011);YARD.lv['플라스틱']=Math.min(1.1,YARD.lv['플라스틱']+dt*.0006);YARD.lv['종이']=Math.min(1.1,YARD.lv['종이']+dt*.0008);YARD.lv['캔·고철']=Math.min(1.1,YARD.lv['캔·고철']+dt*.0003);YARD.lv['유리병']=Math.min(1.1,YARD.lv['유리병']+dt*.0002)}}
S.YARD=YARD;
const binPos=k=>V(34.5+KINDS.indexOf(k)*.6,0,23.55);

// 적재함에 마대·봉투 쌓기
function bedLoader(T,x0,x1,z0,z1,y0,col){return{T,x0,x1,z0,z1,y0,n:0,list:[],add(c,big){const i=this.n++;const nx=Math.max(1,Math.round((this.x1-this.x0)/.55)),nz=Math.max(1,Math.round((this.z1-this.z0)/.55));const lay=Math.floor(i/(nx*nz)),r=i%(nx*nz);const m=bagMesh(c||col,big);
 m.position.set(this.x0+(r%nx+.5)*(this.x1-this.x0)/nx+(R()-.5)*.08,this.y0+.25+lay*.42,this.z0+(Math.floor(r/nx)+.5)*(this.z1-this.z0)/nz);this.T.tg.add(m);this.list.push(m);return m},clear(){this.list.forEach(m=>m.parent&&m.parent.remove(m));this.list=[];this.n=0}}}
// 사람이 마대를 들고 차 뒤로 가서 던져 올림
function* carryBag(p,from,T,loader,col,bed,side){/* side ±1: 두 사람이 통 앞·차 뒤에서 서로 다른 자리(1.2m 떨어짐) — 같은 자리에 겹쳐 서던 것 */const bag=bagMesh(col,true);bag.scale.multiplyScalar(.8);yield* walkP(p,from.clone(),25);yield* turnP(p,V(from.x,0,23.0));S.replay(p,'PickUp');yield* sleep(.7);p.root.add(bag);bag.position.set(0,.95,.35);S.play(p,'Idle');
 const rear=L2W(T,side?side*.6:(R()-.5)*.8,0,-T.HL.B-.9).setY(0);yield* walkP(p,rear,25);yield* turnP(p,L2W(T,0,0,0));S.replay(p,'PickUp');const a0=bag.getWorldPosition(V());p.root.remove(bag);scene.add(bag);
 const tgt=bed();let a=0;while(a<.55){a+=G.dt;const k=Math.min(1,a/.55);bag.position.lerpVectors(a0,tgt,k);bag.position.y+=Math.sin(k*PI)*.7;yield}scene.remove(bag);loader&&loader.add(col,true);S.play(p,'Idle')}
// 화재 출동 중이면 소방차가 진입로·마당 나가는 길에 서 있음(fire.js C1·Y1) → 끝날 때까지 시동 끄고 대기
function* fireWait(T){if(!(S.FIRE&&S.FIRE.dept))return;WLOG(`${T.label} — 소방차 출동 중이라 나가는 길이 막혀 끝날 때까지 대기`);while(S.FIRE&&S.FIRE.dept&&!LATE())yield}
// 마당 진입 공통: 도로 → 입출고문 → 앞으로 세웠다가 후진으로 분리수거장 옆 자리
function* yardIn(T,park,stage){if(!(yield* yardWait(T)))return false;T.snap=true;T.tg.visible=true;T.tg.position.set(150,0,49.6);T.state='coming';yield* drive(T,ROAD_W,9);yield* yardEnter(T);
 yield* drive(T,[[34,49.6],...INTO_YARD,[stage[0]+4,stage[1]+1.6],stage],5);if(LATE())return false;
 T.beacon.on=true;WLOG(`${T.label} — 비상등·후진 경고음 켜고 분리수거장 쪽으로 후진`);yield* sleep(.8);
 yield* drive(T,[stage,[(stage[0]+park.x)/2,(stage[1]+park.z)/2+.2*(stage[1]>park.z?1:-1)],[park.x-1.5,park.z],[park.x,park.z]],2.2,true);T.tg.position.copy(park);T.tg.rotation.y=-PI/2;T.state='work';return true}
function* yardOut(T,park){yield* fireWait(T);T.state='leaving';T.beacon.on=false;yield* drive(T,OUT_YARD([park.x,park.z]),5.5);yardLeave(T);T.tg.visible=false;T.state='away'}

// ================= 2) 재활용 수거차(5톤, 높은 망 적재함) =================
const RT=makeTruck('mighty','#f2f4f5','recycle');RT.label='재활용 수거차(푸른자원)';
{const k=new Kit();const G2='#2e7d32';/* 마이티 적재함 실측: 폭 ±1.16, 뒤끝 z-4.38 ~ 앞판(캡 뒤) z2.5 → 망은 그 안쪽(z-4.33~2.43)에만 — 앞쪽이 캡에 박히던 것 고침 */const ZR=-4.33,ZF=2.43,ZL=ZF-ZR,ZC=(ZF+ZR)/2;for(const x of [-1.12,1.12]){for(let i=0;i<=10;i++)k.box(.05,1.6,.05,G2,x,2.25,ZR+ZL*i/10,'m');k.box(.05,.05,ZL,G2,x,3.05,ZC,'m');k.box(.05,.05,ZL,G2,x,2.25,ZC,'m')}k.box(2.25,.05,.05,G2,0,3.05,ZF,'m');k.box(2.25,.05,.05,G2,0,3.05,ZR,'m');
 RT.tg.add(k.build());const net=new THREE.MeshStandardMaterial({color:'#3f8f4a',transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false});for(const x of [-1.13,1.13]){const n=new THREE.Mesh(new THREE.PlaneGeometry(ZL,1.6),net);n.position.set(x,2.25,ZC);n.rotation.y=PI/2;RT.tg.add(n)}
 const sd=(sx)=>{const p=panel(512,110,(g,w,h)=>{g.fillStyle='#2e7d32';g.fillRect(0,0,w,h);txt(g,'재활용품 수집·운반 · 푸른자원',w/2,h/2,40,'#fff',900,490)},2.6,.55);p.position.set(sx*1.16,1.0+.55,1.6);p.rotation.y=sx*PI/2;RT.tg.add(p)};sd(1);sd(-1)}
const RC=[makeCrew(RT,{Shirt:'#2e7d32',Vest:'#c6ff00',Pants:'#2c3440',Hat:'#2e7d32',Skin:'#c48d67',Hair:'#1c1a18',Shoes:'#222',Pocket:'#1b5e20',Badge:'#fff'},'김기사','재활용 수거기사'),makeCrew(RT,{Shirt:'#33691e',Vest:'#c6ff00',Pants:'#2c3440',Hat:'#33691e',Skin:'#d9a37a',Hair:'#3a2a20',Shoes:'#222',Pocket:'#1b5e20',Badge:'#fff'},'박반장','재활용 수거원')];
const RLOAD=bedLoader(RT,-1.0,1.0,-4.1,2.3,1.22,'#ffe14d');
const PARK_B=V(26.6,0,26.6),STAGE_B=[15.0,28.3];/* 2026-12-10: 차 꼬리가 분리수거장 입구(33.2,27)·통 줄 앞까지 들어가 사람이 끼어 지나던 것 → 서쪽·북쪽으로 물림: 꼬리(약 31.5)~분리수거장 앞(34.2) 2.7m, 남쪽 도크 선과 1.3m(RULES 1.2m) — __collect.clearance()로 검사 */// 통 줄 앞(차 머리 서쪽, 뒤가 분리수거장)
function* recycleRun(){const T=RT;RLOAD.clear();for(let i=0;i<6;i++)RLOAD.add(['#ffe14d','#c9a36a','#4f8fd8'][i%3],true);// 앞서 다른 곳에서 실은 짐
 if(!(yield* yardIn(T,PARK_B,STAGE_B)))return;
 const [a,b]=RC;crewOut(a,T,1.2);crewOut(b,T,-1.2);crowdEx(a,true);crowdEx(b,true);WLOG(`${T.label} — 기사·수거원 하차, 분리수거장 통 확인 (플라스틱·캔·종이·유리병)`);
 const kinds=['플라스틱','캔·고철','종이','유리병'];const tally=[];const jobs=[];kinds.forEach(k=>{const n=Math.max(0,Math.ceil(YARD.lv[k]*2.2));for(let i=0;i<n;i++)jobs.push(k);tally.push(`${k} ${n}마대`)});
 const bed=()=>L2W(T,(R()-.5)*1.2,2.0,-2.6+R()*2);
 const worker=function*(p,mine){for(let i=0;i<jobs.length;i++){if(i%2!==mine)continue;const k=jobs[i];const bp=binPos(k);yield* carryBag(p,V(bp.x+(mine?.35:-.35),0,24.5),T,RLOAD,BAGC[k],bed,mine?1:-1);YARD.lv[k]=Math.max(0,YARD.lv[k]-.45)}};
 const g1=worker(a,0),g2=worker(b,1);let d1=false,d2_=false;while(!(d1&&d2_)){if(!d1)d1=g1.next().done;if(!d2_)d2_=g2.next().done;yield}
 kinds.forEach(k=>YARD.lv[k]=0);
 WLOG(`${T.label} — ${tally.join(', ')} 실음 · 종이는 압축 묶음으로, 계근은 업체 계근대에서 (거래명세서는 경리에게)`);
 // 짐 고정 끈
 yield* walkP(a,L2W(T,1.4,0,-1).setY(0),15);yield* turnP(a,L2W(T,0,0,-1));S.replay(a,'PickUp');yield* sleep(1.2);
 yield* crewIn(a,T,1.2);yield* crewIn(b,T,-1.2);crowdEx(a,false);crowdEx(b,false);yield* sleep(.8);yield* yardOut(T,PARK_B)}

// ================= 4) 일반쓰레기 압축 청소차 =================
const GT=makeTruck('mighty','#f4f6f7','general');GT.label='생활폐기물 압축차(구미 클린)';
{const k=new Kit();const B='#1e63b8';k.box(2.2,1.9,5.4,B,0,2.2,-.6);k.add(GB.cyl,B,0,3.15,-.6,PI/2,0,0,1.1,5.4,.25);k.box(2.24,.08,5.44,'#ffffff',0,1.62,-.6);
 // 뒤 호퍼(뚜껑 문) 경사
 k.box(2.1,1.6,1.1,'#174f93',0,2.35,-3.9);k.box(2.0,.5,.8,'#2a2f35',0,1.45,-4.15,'m');k.box(2.2,.12,.2,'#ffb300',0,1.2,-4.55,'m');for(const x of [-.95,.95])k.box(.12,1.4,.12,'#5b6168',x,1.9,-4.5,'m');
 GT.tg.add(k.build());const sd=(sx)=>{const p=panel(512,150,(g,w,h)=>{g.fillStyle='#1e63b8';g.fillRect(0,0,w,h);txt(g,'생활폐기물 수집·운반',w/2,52,44,'#fff',900,490);txt(g,'구미 클린 · 분리배출 감사합니다',w/2,112,28,'#cfe8ff',800,490)},3.4,1.0);p.position.set(sx*1.105,2.2,-.6);p.rotation.y=sx*PI/2;GT.tg.add(p)};sd(1);sd(-1);
 const pk=new THREE.Group();pk.position.set(0,2.3,-4.0);const kk=new Kit();kk.box(1.9,.08,.9,'#9aa3aa',0,0,-.4,'m');pk.add(kk.build());GT.tg.add(pk);GT.packer=pk}
const GC=[makeCrew(GT,{Shirt:'#1e63b8',Vest:'#ff6f00',Pants:'#2c3440',Hat:'#1e63b8',Skin:'#c48d67',Hair:'#1c1a18',Shoes:'#222',Pocket:'#174f93',Badge:'#fff'},'최기사','청소차 기사'),makeCrew(GT,{Shirt:'#1e63b8',Vest:'#ff6f00',Pants:'#2c3440',Hat:'#1e63b8',Skin:'#e2ae84',Hair:'#2a2420',Shoes:'#222',Pocket:'#174f93',Badge:'#fff'},'윤반장','환경미화원')];
function* packCycle(T){const pk=T.packer;let a=0;while(a<2.4){a+=G.dt;const k=a/2.4;pk.rotation.x=Math.sin(k*PI*2)*.9;pk.position.z=-4.0+Math.sin(k*PI)*.35;yield}pk.rotation.x=0;pk.position.z=-4.0}
function* generalRun(){const T=GT;if(!(yield* yardIn(T,PARK_B,STAGE_B)))return;
 const [a,b]=GC;crewOut(a,T,1.2);crewOut(b,T,-1.2);crowdEx(a,true);crowdEx(b,true);
 const n=Math.max(1,Math.ceil(YARD.lv['일반']*4));WLOG(`${T.label} — 일반쓰레기 종량제 봉투 ${n}개 수거 시작 (미화원 2명, 안전조끼)`);
 const hop=()=>L2W(T,(R()-.5)*.6,1.6,-4.0);let k=0;
 const worker=function*(p,mine){for(let i=0;i<n;i++){if(i%2!==mine)continue;const bp=binPos('일반');yield* carryBag(p,V(bp.x+(mine?.35:-.35),0,24.5),T,null,'#f0f0ea',hop,mine?1:-1);k++;if(k%2===0)yield* packCycle(T)}};
 const g1=worker(a,0),g2=worker(b,1);let d1=false,d2_=false;while(!(d1&&d2_)){if(!d1)d1=g1.next().done;if(!d2_)d2_=g2.next().done;yield}
 yield* packCycle(T);YARD.lv['일반']=0;WLOG(`${T.label} — 압축판 돌려 다져 넣음, 수거 끝 (봉투 ${n}개)`);
 yield* crewIn(a,T,1.2);yield* crewIn(b,T,-1.2);crowdEx(a,false);crowdEx(b,false);yield* sleep(.8);yield* yardOut(T,PARK_B)}

// ================= 3) 고철 암롤(훅 리프트) 트럭 =================
const ST=makeTruck('mighty','#e0a100','scrap');ST.label='고철 업체 암롤 트럭(대성고철)';
const CONT=FAC.dyn.scrap;const CONT_HOME={p:CONT?CONT.position.clone():V(36.2,0,30.05),ry:CONT?CONT.rotation.y:0};
// 컨테이너 앞(-x 끝)에 훅 걸이 봉 추가 · 안의 고철 조각 찾기
const SCRAP_BITS=[];
if(CONT){const hb=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.6,10),mat('#3a3f44',.4,.6));hb.rotation.x=PI/2;hb.position.set(-2.12,1.0,0);CONT.add(hb);const k=new Kit();k.box(.12,.9,.08,'#2f5a3c',-2.06,.6,-.28);k.box(.12,.9,.08,'#2f5a3c',-2.06,.6,.28);CONT.add(k.build());
 const use=new Map();CONT.children.forEach(c=>{if(c.isMesh)use.set(c.material,(use.get(c.material)||0)+1)});const floorM=CONT.children[0].material;
 CONT.children.forEach(c=>{if(!c.isMesh||c.material===floorM)return;const p=c.position;if(p.y>.28&&p.y<.95&&Math.abs(p.x)<1.85&&Math.abs(p.z)<.95&&c.geometry.type!=='CylinderGeometry'||(c.geometry.type==='CylinderGeometry'&&Math.abs(c.rotation.x-1.2)<.01))SCRAP_BITS.push(c)})}
{const k=new Kit();const Y='#e0a100',D='#3a3f44';for(const x of [-.45,.45])k.box(.14,.12,6.4,D,x,1.3,-1.1,'m');k.box(1.2,.16,.2,D,0,1.25,-4.3,'m');k.add(GB.cyl,'#777',0,1.24,-4.33,0,0,PI/2,.1,1.0,.1,'m');ST.tg.add(k.build());
 const sd=(sx)=>{const p=panel(512,100,(g,w,h)=>{g.fillStyle='#e0a100';g.fillRect(0,0,w,h);txt(g,'대성고철 · 고철·비철 매입',w/2,h/2,40,'#1b1b1b',900,490)},2.0,.4);p.position.set(sx*1.17,1.0,3.4);p.rotation.y=sx*PI/2;ST.tg.add(p)};sd(1);sd(-1)}
// 훅 팔(가운데 축 기준으로 뒤로 넘어감)
const PJ={z:-1.4,y:1.45},HS={z:1.55,y:2.12};const JR=V(0,HS.y-PJ.y,HS.z-PJ.z);
const jib=new THREE.Group();jib.position.set(0,PJ.y,PJ.z);ST.tg.add(jib);{const k=new Kit();const Y='#e0a100';for(const x of [-.32,.32])k.box(.14,.18,JR.z+.2,Y,x,0,JR.z/2,'m');k.box(.8,.16,.2,Y,0,0,JR.z,'m');k.box(.22,JR.y+.15,.22,Y,0,JR.y/2,JR.z,'m');k.box(.12,.1,.3,'#333',0,JR.y,JR.z-.1,'m');k.box(.1,.22,.08,'#333',0,JR.y-.12,JR.z-.25,'m');jib.add(k.build());
 const cyl=new Kit();cyl.add(GB.cyl,'#c9ced3',0,0,0,PI/2,0,0,.06,2.2,.06,'m');const hc=cyl.build();hc.position.set(0,-.18,1.0);jib.add(hc)}
function tipAt(th){const y=JR.y*Math.cos(th)-JR.z*Math.sin(th),z=JR.y*Math.sin(th)+JR.z*Math.cos(th);return{y:PJ.y+y,z:PJ.z+z}}
let TH_MAX=PI;{let best=PI,bd=9;for(let th=PI-.4;th<PI+.5;th+=.002){const t=tipAt(th);if(t.z>-4.3)continue;const d=Math.abs(t.y-1.0);if(d<bd){bd=d;best=th}}TH_MAX=best}
const CREAR=tipAt(TH_MAX).z-.07;// 컨테이너 앞면이 놓이는 트럭 기준 z
// 컨테이너 자세: 훅 끝(H)·중력·바닥/롤러/적재함 받침으로 기울기 φ를 찾음 (트럭 좌표: z 앞, y 위)
const RAIL={z0:-4.35,z1:2.2,y:1.27};
function contPose(H,phPrev){const best={ph:phPrev||0,O:null};
 for(let ph=1.45;ph>=-.25;ph-=.004){const u={z:-Math.cos(ph),y:-Math.sin(ph)},v={z:-Math.sin(ph),y:Math.cos(ph)};const O={z:H.z+2.05*u.z-1.0*v.z,y:H.y+2.05*u.y-1.0*v.y};
  const pt=(cx,cy)=>({z:O.z+cx*u.z+cy*v.z,y:O.y+cx*u.y+cy*v.y});const Fb=pt(-2,.15),Rb=pt(2,.15);if(Fb.y<.149||Rb.y<.149)continue;
  const za=Math.max(Math.min(Fb.z,Rb.z),RAIL.z0),zb=Math.min(Math.max(Fb.z,Rb.z),RAIL.z1);let ok=true;if(za<zb){const yAt=z=>Fb.y+(Rb.y-Fb.y)*(z-Fb.z)/((Rb.z-Fb.z)||1e-6);if(yAt(za)<RAIL.y-.012||yAt(zb)<RAIL.y-.012)ok=false}
  if(ok){best.ph=ph;best.O=O;return best}}return best}
function placeCont(th,ph0){const H=tipAt(th);const r=contPose(H,ph0);if(!r.O)return ph0;// 트럭 좌표 → 컨테이너 그룹(로컬 +x가 트럭 -z, 피치 φ)
 CONT.position.set(0,r.O.y,r.O.z);CONT.rotation.set(0,0,0);CONT.rotation.order='YXZ';CONT.rotation.y=PI/2;CONT.rotation.x=0;CONT.rotateZ(-r.ph);return r.ph}
const SC=makeCrew(ST,{Shirt:'#5d4037',Vest:'#ffb300',Pants:'#2c3440',Hat:'#ffb300',Skin:'#b9805a',Hair:'#1c1a18',Shoes:'#222',Pocket:'#3e2723',Badge:'#fff'},'오사장','고철 업체 기사');
const SPARK=V(CONT_HOME.p.x-2-(-CREAR),0,CONT_HOME.p.z);/* 컨테이너 자리에서 계산(옛 숫자 고정 28.5) */// 트럭 중심(차 머리 서쪽): 뒤 훅이 컨테이너 앞 봉에 닿는 자리
const SC_ST={day:-1,phase:'home',back:-1};
function* jibTo(from,to,dur,onStep){let a=0;while(a<dur){a+=G.dt;const k=Math.min(1,a/dur);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const th=from+(to-from)*e;jib.rotation.x=th;if(onStep)onStep(th);yield}}
function* scrapRun(drop){const T=ST;const p=SC;if(!(yield* yardIn(T,SPARK,[16.6,30.4])))return;
 crewOut(p,T,-1.2);crowdEx(p,true);const side=L2W(T,-1.6,0,-3.2).setY(0);/* 암롤은 북쪽이 울타리에 붙음 → 남쪽 문으로 내리고 남쪽에서 조작 */yield* walkP(p,side,20);yield* turnP(p,L2W(T,0,0,-4.5));
 if(!drop){WLOG(`${T.label} — 분리수거장 고철 컨테이너 뒤에 붙임, 훅 팔 뒤로 내려 컨테이너 걸이 봉에 걸기 (주변 접근금지)`);
  S.replay(p,'PickUp');yield* jibTo(0,TH_MAX,4);yield* sleep(.6);
  // 컨테이너를 트럭에 붙이고 끌어 올림
  T.tg.attach(CONT);let ph=0;yield* jibTo(TH_MAX,0,7,th=>{ph=placeCont(th,ph)});placeCont(0,0);
  SC_ST.phase='away';WLOG(`${T.label} — 고철 컨테이너 적재 완료 (프레스 스크랩·파렛트 철물), 고철상 계근대에서 무게 달고 kg당 단가로 정산 → 빈 통은 1시간쯤 뒤에 다시 갖다 놓음`)}
 else{WLOG(`${T.label} — 비운 고철 컨테이너 가져옴, 훅 팔로 분리수거장 제자리에 내려놓음`);S.replay(p,'PickUp');let ph=0;yield* jibTo(0,TH_MAX,7,th=>{ph=placeCont(th,ph)});
  scene.attach(CONT);CONT.position.copy(CONT_HOME.p);CONT.rotation.set(0,CONT_HOME.ry,0);yield* jibTo(TH_MAX,0,3.5);SC_ST.phase='home'}
 yield* crewIn(p,T,-1.2);crowdEx(p,false);yield* sleep(.8);yield* yardOut(T,SPARK)}
function contEmpty(e){SCRAP_BITS.forEach(c=>c.visible=!e)}

// ================= 일정 =================
const Q=[];// 대기 중인 출동
const plan={food:-1,rec:-1,gen:-1,scr:-1};
let runner=null,runT=null;
function sched(){const t=G.t,d=G.day;if(PH()==='밤'||G.closedToday||G.fire||(S.FIRE&&S.FIRE.dept))return;
 const fbFull=FB.bins.some(b=>b.kg>=FB.cap*.92);
 if(fbFull&&!F.urgent&&FT.state==='away'&&plan.food!==d&&t>tm(7)&&t<tm(16)){F.urgent=true;F.callT=t;WLOG('영양사 — 음식물 수거통이 꽉 차서 수거 업체(새솔환경)에 전화, "30분 안에 갈게요"')}
 const want=[];
 if(plan.food!==d&&FT.state==='away'&&((t>=tm(14,50)&&t<tm(16,30))||(F.urgent&&t>=F.callT+20))){want.push(['food',()=>foodRun()])}
 if(plan.rec!==d&&d%3===1&&t>=tm(10,20)&&t<tm(15))want.push(['rec',()=>recycleRun()]);
 if(plan.gen!==d&&d%2===0&&t>=tm(10,50)&&t<tm(15,30))want.push(['gen',()=>generalRun()]);
 if(plan.scr!==d&&d%4===2&&t>=tm(13,30)&&t<tm(15)&&SC_ST.phase==='home')want.push(['scr',()=>scrapRun(false)]);
 if(SC_ST.phase==='away'&&SC_ST.back<0)SC_ST.back=t+70;
 if(SC_ST.phase==='away'&&SC_ST.back>0&&t>=SC_ST.back&&t<tm(16,30))want.push(['scrB',()=>scrapRun(true)]);
 for(const [k,f] of want){if(Q.some(q=>q.k===k)||(runner&&runner.k===k))continue;if(k!=='scrB')plan[k==='food'?'food':k]=d;else SC_ST.back=-2;Q.push({k,f})}}
// 음식물 차는 마당을 안 써서 따로 돌림
const LANES={food:null,yard:null};
function laneStep(){for(const L of ['food','yard']){let cur=LANES[L];if(!cur){const i=Q.findIndex(q=>(q.k==='food')===(L==='food'));if(i<0)continue;cur=LANES[L]={k:Q[i].k,g:Q[i].f()};Q.splice(i,1)}
  try{const r=cur.g.next();if(r.done)LANES[L]=null}catch(e){console.warn('collect',cur.k,e);LANES[L]=null;resetAll(cur.k)}}}
function resetAll(k){const T={food:FT,rec:RT,gen:GT,scr:ST,scrB:ST}[k];if(!T)return;T.tg.visible=false;T.state='away';T.beacon.on=false;yardLeave(T);[FD,...RC,...GC,SC].forEach(p=>{if(p._crew===T){p.root.visible=false;crowdEx(p,false)}});
 if(T===ST&&CONT&&CONT.parent!==scene){scene.attach(CONT);CONT.position.copy(CONT_HOME.p);CONT.rotation.set(0,CONT_HOME.ry,0);jib.rotation.x=0;SC_ST.phase='home'}
 if(T===FT){FT.lift.position.y=.32;FT.lift.rotation.x=0;FB.bins.forEach(b=>{if(b.g.parent!==scene){scene.attach(b.g)}b.g.position.copy(b.home).setY(FY);b.g.rotation.set(0,b.ry,0);b.lidG.rotation.x=0});hideKg();fWater.visible=false}}
// 밤이 되면 정리
function nightReset(){for(const L of ['food','yard']){if(LANES[L]){const k=LANES[L].k;try{LANES[L].g.return()}catch(e){}LANES[L]=null;resetAll(k)}}Q.length=0}

// ================= 매 프레임 =================
let last=performance.now();
function loop(){requestAnimationFrame(loop);const now=performance.now();const rdt=Math.min(.05,(now-last)/1000);last=now;const dt=G.dt||0;
 try{if(LATE()){if(LANES.food||LANES.yard)nightReset()}else{sched();laneStep()}/* sched()는 밤엔 새로 시작 안 함 */yardTick(dt);yardShow();bitsStep(dt);beaconStep();contEmpty(SC_ST.phase!=='home'&&CONT&&CONT.parent===scene)}catch(e){if(!loop.e){loop.e=1;console.warn('collect',e)}}}
requestAnimationFrame(loop);

// ================= 화면·저장 =================
const stName=T=>({away:'-',coming:'오는 중',work:'작업 중',leaving:'출발'})[T.state];
function status(){return[`음식물 수거통: ${FB.bins.map(b=>Math.round(b.kg/FB.cap*100)+'%').join(' · ')} (수거차 ${stName(FT)})`,`분리수거장: 일반 ${Math.round(YARD.lv['일반']*100)}% · 플라스틱 ${Math.round(YARD.lv['플라스틱']*100)}% · 종이 ${Math.round(YARD.lv['종이']*100)}%`,
 `재활용차 ${stName(RT)} · 청소차 ${stName(GT)} · 암롤 ${stName(ST)}${SC_ST.phase==='away'?' (컨테이너 가져감)':''}`,`누적 음식물 ${F.kg.toFixed(0)}kg / ${F.trips}회`]}
{let tries=0;const iv=setInterval(()=>{tries++;const H=window.HUD;if(H&&typeof H.panel==='function'){clearInterval(iv);try{H.panel('collect',{title:'폐기물 수거',icon:'수',render:()=>status().join('\n'),badge:()=>TRUCKS.some(T=>T.state!=='away')?'차':''})}catch(e){}}if(tries>60)clearInterval(iv)},1000)}
function saveGet(){return{day:G.day,plan,yard:YARD.lv,scr:SC_ST.phase,back:SC_ST.back,kg:F.kg,trips:F.trips}}
function saveSet(d){if(!d||typeof d!=='object')return;try{if(d.yard&&typeof d.yard==='object')for(const k in d.yard)if(k in YARD.lv&&typeof d.yard[k]==='number')YARD.lv[k]=Math.max(0,Math.min(1.1,d.yard[k]));F.kg=+d.kg||0;F.trips=d.trips|0;
 if(d.day===G.day&&d.plan)for(const k in plan)if(typeof d.plan[k]==='number')plan[k]=d.plan[k];
 if(d.scr==='away'&&CONT){SC_ST.phase='away';SC_ST.back=G.t+20;CONT.visible=false;SC_ST.hidden=true}}catch(e){console.warn('collect load',e)}}
{let reg=false;const tryReg=()=>{if(reg)return true;const SV=window.SAVE;if(SV&&typeof SV.register==='function'){reg=true;try{SV.register('collect',saveGet,saveSet)}catch(e){}return true}return false};if(!tryReg()){const iv=setInterval(()=>{if(tryReg())clearInterval(iv)},1000)}}
// 저장에서 '가져간 상태'로 시작하면 컨테이너는 트럭이 다시 가져올 때 보이게
const _sr=scrapRun;
window.__collect={TRUCKS,F,YARD,SC_ST,Q,LANES,plan,TH_MAX,CREAR,SPARK,status,
 force:k=>{if(k in plan)plan[k]=G.day;if(k==="scr")plan.scr=G.day;const f={food:()=>foodRun(),rec:()=>recycleRun(),gen:()=>generalRun(),scr:()=>scrapRun(false),scrB:()=>{if(CONT){CONT.visible=true}return scrapRun(true)}}[k];if(f)Q.push({k,f});return Q.length},
 // 세운 차 둘레 사람 통로 검사(RULES: 1.2m 이상): 자리마다 차 상자(실제 모형)의 네 면에서 바깥으로 벽·물건까지 거리(0.1m 간격, 면 위 여러 점의 최소). need: 꼭 사람이 다녀야 하는 면
 clearance:(MIN=1.2)=>{const out=[];const spot=(T,p,ry,need,name)=>{fitHL(T);const H=T.HL,c=Math.cos(ry),s=Math.sin(ry);const W=(lx,lz)=>V(p.x+lx*c+lz*s,0,p.z-lx*s+lz*c);const solid=(q)=>window.CROWD&&CROWD.solidAt&&CROWD.solidAt(q.x,q.z);
   const side=(k)=>{let mn=9;const pts=k==='L'||k==='R'?[...Array(9)].map((_,i)=>[(k==='L'?-1:1)*H.HW,-H.B+(H.F+H.B)*i/8,(k==='L'?-1:1),0]):[...Array(5)].map((_,i)=>[-H.HW+2*H.HW*i/4,k==='F'?H.F:-H.B,0,(k==='F'?1:-1)]);
    for(const [lx,lz,dx,dz] of pts){let d=0;for(;d<3;d+=.1){if(solid(W(lx+dx*(d+.05),lz+dz*(d+.05))))break}mn=Math.min(mn,d)}return +mn.toFixed(1)};
   const r={name,L:side('L'),R:side('R'),F:side('F'),B:side('B')};r.ok=need.every(k=>r[k]>=MIN);r.need=need.join('');out.push(r)};
  spot(RT,PARK_B,-PI/2,['L','R','B'],'재활용차 PARK_B');spot(GT,PARK_B,-PI/2,['L','R','B'],'압축차 PARK_B');spot(ST,SPARK,-PI/2,['L'],'암롤 SPARK(북쪽은 울타리 — 기사는 남쪽 문)');spot(FT,FPARK,PI,['L','R','B'],'음식물차 FPARK');
  {const e=FAC.waste.entry;let d=0;for(;d<3;d+=.1){let hit=false;for(let a=0;a<16&&!hit;a++){const q=V(e.x+Math.cos(a/16*2*PI)*d,0,e.z+Math.sin(a/16*2*PI)*d);if(window.CROWD&&CROWD.solidAt(q.x,q.z))hit=true;for(const T of [RT,GT]){fitHL(T);const H=T.HL;const dx=q.x-PARK_B.x,dz=q.z-PARK_B.z;const lx=-dz,lz=-dx;/* ry=-PI/2 */if(Math.abs(lx)<H.HW&&lz>-H.B&&lz<H.F)hit=true}}if(hit)break}out.push({name:'분리수거장 입구 둘레(세운 차 포함)',r:+d.toFixed(1),ok:d>=MIN})}
  /* 소방차·구급차 자리(fire.js)와 입출고 도크(트럭이 서 있으면) — 같은 1.2m 규칙 */
  if(S.FIRE&&S.FIRE.slotClearance)for(const r of S.FIRE.slotClearance(MIN))out.push(Object.assign({},r,{name:'소방 '+r.name}));
  if(S.TR&&S.TR.state==='docked'&&S.truck&&window.CROWD&&CROWD.vehBox&&CROWD.spotClear){const b=CROWD.vehBox(S.truck);if(b){const r=CROWD.spotClear(S.truck.position.x,S.truck.position.z,S.truck.rotation.y,Math.max(-b.x0,b.x1),b.z1,-b.z0);r.name='입출고 도크 트럭';r.ok=Math.max(r.L,r.R)>=MIN;out.push(r)}}
  return out},
 dbg:()=>TRUCKS.map(T=>T.name+':'+T.state+'@'+T.tg.position.x.toFixed(1)+','+T.tg.position.z.toFixed(1)+' r'+T.tg.rotation.y.toFixed(2))};
}
})();
