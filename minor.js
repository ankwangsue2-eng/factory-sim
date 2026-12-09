// 잔사고(작은 사고·아차사고) — 공장은 멈추지 않고, 다친 사람만 잠깐 응급처치 후 자기 일로 돌아감
(function(){const S=window.SIM;if(!S)return;const {V,THREE}=S;

// ---------- 나타나기·사라지기(0.4초 투명도) ----------
const FADES=[];
function fmats(o){const a=[];o.traverse(m=>{if(m.isMesh||m.isSprite){if(!m.userData.fm){m.material=m.material.clone();m.material.transparent=true;m.userData.fm=1;m.userData.op=m.material.opacity}a.push(m)}});return a}
function fadeIn(o,d=.4){const ms=fmats(o);ms.forEach(m=>m.material.opacity=0);FADES.push({ms,t:0,d,dir:1});return o}
function fadeOut(o,d=.4,done){const ms=fmats(o);for(let i=FADES.length-1;i>=0;i--)if(FADES[i].ms[0]===ms[0])FADES.splice(i,1);const op0=ms.map(m=>m.material.opacity/(m.userData.op||1));FADES.push({ms,t:0,d,dir:-1,op0,done:()=>{if(o.parent)o.parent.remove(o);done&&done()}})}
{let last=performance.now();(function tick(){requestAnimationFrame(tick);const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 for(let i=FADES.length-1;i>=0;i--){const f=FADES[i];f.t+=dt;const k=Math.min(1,f.t/f.d);f.ms.forEach((m,j)=>m.material.opacity=m.userData.op*(f.dir>0?k:(f.op0?f.op0[j]:1)*(1-k)));if(k>=1){FADES.splice(i,1);f.done&&f.done()}}})()}

// ---------- 임시 물건 관리 ----------
// 잔사고 도중 큰 사고·하루 넘김으로 흐름이 끊기면(override가 바뀌면) 임시 물건을 알아서 치움
const TMP=[],KEEP=[];
function tmp(w,o,rm){TMP.push({w,me:w.override,o,rm:rm||(()=>{if(w.carry===o)w.carry=null;fadeOut(o)})});return o}
function untmp(o){for(let i=TMP.length-1;i>=0;i--)if(TMP[i].o===o){TMP[i].rm();TMP.splice(i,1)}}
function forget(o){for(let i=TMP.length-1;i>=0;i--)if(TMP[i].o===o)TMP.splice(i,1)}
function clearOf(me){for(let i=TMP.length-1;i>=0;i--)if(TMP[i].me===me){TMP[i].rm();TMP.splice(i,1)}}
// 착용품·표시는 그 사람이 화면에서 사라진 뒤(퇴근해 버스에 탄 뒤 등) 지움
function keep(w,fn){KEEP.push({w,fn})}
setInterval(()=>{for(let i=TMP.length-1;i>=0;i--){const t=TMP[i];if(t.w.override!==t.me){t.rm();TMP.splice(i,1)}}
 for(let i=KEEP.length-1;i>=0;i--){const k=KEEP[i];if(!k.w.root.visible){try{k.fn()}catch(e){}KEEP.splice(i,1)}}},400);
// 표시(주황=다침, 흰색=처치함)
function mark(w,bone){const mk=S.minorMark(w,bone);let gone=false;const rm=()=>{if(!gone){gone=true;mk.remove()}};keep(w,rm);return{bandage:()=>mk.bandage(),remove:rm}}

// ---------- 말(기록) ----------
const who=w=>w.role+' '+w.name;
const L=(w,t)=>S.log('[잔사고] '+who(w)+' — '+t,'minor');
const N=(w,t)=>S.log('[아차사고] '+who(w)+' — '+t,'minor');
const T=(w,t)=>S.log(w.name+' — '+t,'minor');

// ---------- 소품 ----------
const sc=S.scene;
// 세안기(구급함 옆)
const EYE=V(-31.5,0,12.8),EYE_W=V(-33,0,12.8);
{const g=new THREE.Group();g.position.set(-32.35,0,12.8);sc.add(g);
 S.box(.5,.08,.5,'#78909c',0,.19,0,g);S.cyl(.05,1.0,'#9e9e9e',0,.7,0,g);
 const bowl=S.mesh(new THREE.CylinderGeometry(.24,.12,.14,18),S.M('#2e7d32'),0,1.25,0,g);
 S.cyl(.03,.08,'#f2c230',-.07,1.36,0,g);S.cyl(.03,.08,'#f2c230',.07,1.36,0,g);
 S.box(.06,.05,.22,'#f2c230',.18,1.1,0,g);
 S.box(.04,.42,.42,'#2e7d32',-.38,1.85,0,g);S.label('세안기',.6,.2,'#2e7d32','#fff',-.35,2.2,0,Math.PI/2,g)}
// 청소도구(대걸레·양동이) 두 곳: 프레스 스크랩함 옆, 입출고장 벽 옆
function mopMesh(){const g=new THREE.Group();const st=S.cyl(.025,1.4,'#8d6e63',0,-.7,0,g);const hd=S.box(.45,.06,.16,'#b0bec5',0,-1.42,0,g);return g}
function cleanSpot(x,z){const g=new THREE.Group();g.position.set(x,0,z);sc.add(g);S.cyl(.2,.32,'#1e88e5',0,.31,0,g);const m=mopMesh();m.position.set(.05,1.55,-.1);m.rotation.z=.12;g.add(m);return{g,mop:m,stand:V(x+.9,0,z+.5)}}
const CLEAN_P=cleanSpot(-16.9,-21.9),CLEAN_D=cleanSpot(15.5,22.1);
CLEAN_P.stand=V(-16.6,0,-20.9);CLEAN_D.stand=V(15.2,0,21.3);
const HPT=sc.children.find(o=>o.isGroup&&Math.abs(o.position.x-28.5)<.01&&Math.abs(o.position.z-9.5)<.01);

function puddle(w,x,y,z,col,r=.75,op=.7){const m=new THREE.Mesh(new THREE.CircleGeometry(r,22),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.016,z);m.scale.set(1,.7,1);sc.add(m);fadeIn(m);return tmp(w,m)}
// 실제 빈 팔레트 더미에서 꺼내고 돌려놓기(index.html이 SIM.takeEmpty/putEmpty를 줄 때만)
const hasEmpty=()=>typeof S.takeEmpty==='function'&&typeof S.putEmpty==='function'&&S.emptyStack&&Array.isArray(S.emptyStack.list)&&S.emptyStack.list.length>0;
const grpOf=p=>p&&p.isObject3D?p:p&&p.g;
const EMPTY_AT=V(20.4,0,-11);
function takePallet(w){const pe=S.takeEmpty();const g=grpOf(pe);if(!g)return null;tmp(w,g,()=>{if(w.carry===g)w.carry=null;sc.attach(g);g.rotation.set(0,0,0);S.putEmpty(pe)});return{pe,g}}
function carryPallet(w,P_){w.root.attach(P_.g);P_.g.position.set(0,.85,.55);P_.g.rotation.set(0,0,0);w.carry=P_.g}
function returnPallet(w,P_){if(w.carry===P_.g)w.carry=null;sc.attach(P_.g);P_.g.rotation.set(0,0,0);forget(P_.g);S.putEmpty(P_.pe)}

// ---------- 동작 도우미 ----------
const P=w=>w.root.position;
const onStair=w=>{const y=P(w).y;return y>.6&&y<S.MZ};
const onMz=w=>P(w).y>2;
const floorY=w=>P(w).y>2?S.MZ+.25:.15;
const okG=(x,z)=>{const c=S.cell(x,z);return S.free(S.gridP,c[0],c[1])};
const fwd=w=>V(Math.sin(w.root.rotation.y),0,Math.cos(w.root.rotation.y));
function home(w){return{p:P(w).clone(),r:w.root.rotation.y}}
function* back(w,h){const p=h.p.clone();if(p.y<2)p.y=0;if(onMz(w)&&p.y>2)yield* mzGo(w,p);else yield* S.walk(w,p);w.root.rotation.y=h.r;S.play(w,'Idle')}
// 2층 위 직선 이동: 작업대(-10.5~-7.5, -4~-3)를 피해서
function* mzGo(w,to){const a=P(w).clone();let hitB=false;for(let i=0;i<=24;i++){const x=a.x+(to.x-a.x)*i/24,z=a.z+(to.z-a.z)*i/24;if(x>-10.7&&x<-7.3&&z>-4.2&&z<-2.85)hitB=true}
 if(hitB)yield* S.walk(w,V(-6.2,S.MZ+.2,-2.5));yield* S.walk(w,to)}
function* hit(w){S.replay(w,'RecieveHit');yield* S.sleep(.75);S.play(w,'Idle')}
function* shake(w,sec=1.2){const r=w.root.rotation.y;let t=0;while(t<sec){t+=S.G.dt;w.root.rotation.y=r+Math.sin(t*16)*.13;yield}w.root.rotation.y=r}
function* sway(w,sec=2){let t=0;while(t<sec){t+=S.G.dt;w.root.rotation.z=Math.sin(t*5)*.07;w.root.rotation.x=Math.cos(t*4)*.04;yield}w.root.rotation.z=w.root.rotation.x=0}
function* fall(w){S.replay(w,'RecieveHit');yield* S.sleep(.45);S.play(w,'Defeat',.25);yield* S.sleep(2.4);S.play(w,'Idle',.4);yield* S.sleep(.6)}
function* step(w,dx,dz,sec,anim='Walk'){const p=P(w);let t=0;S.play(w,anim);while(t<sec){const k=Math.min(S.G.dt,sec-t)/sec;p.x+=dx*k;p.z+=dz*k;t+=S.G.dt;yield}S.play(w,'Idle')}
function* pick(w,n=1,gap=1){for(let i=0;i<n;i++){S.replay(w,'PickUp');yield* S.sleep(gap)}S.play(w,'Idle')}
function* toAid(w){yield* S.walk(w,S.freeV(S.AID.clone()));S.lookAtP(w,V(-33,0,S.AID.z));yield* pick(w,1,1.3)}
function* treat(w,mk,txt){yield* toAid(w);if(mk)mk.bandage();T(w,txt);yield* S.sleep(1.2)}
function* eyeWash(w,txt){yield* S.walk(w,EYE.clone());S.lookAtP(w,EYE_W);yield* pick(w,3,1.1);T(w,txt)}
function* drop(o,yEnd,dx=0,dz=0,spin=0){let vy=0;while(o.position.y>yEnd){vy+=9.8*S.G.dt;o.position.y=Math.max(yEnd,o.position.y-vy*S.G.dt);o.position.x+=dx*S.G.dt;o.position.z+=dz*S.G.dt;o.rotation.x+=spin*S.G.dt;yield}}
function* waitF(f,max){let t=0;while(!f()&&t<max){t+=S.G.dt;yield}}
// 반장
function freeBoss(w){return S.W.find(o=>o.role==='반장'&&o!==w&&o.root.visible&&!o.override&&!o.carry&&o.state==='work'&&!o.dead&&!onStair(o))}
function nearSpot(w,d=1.15){const p=P(w);if(p.y>2)return V(p.x+(p.x<-1?d:-d),S.MZ+.2,Math.max(-4.5,Math.min(2.2,p.z)));const f=fwd(w),s=V(-f.z,0,f.x);for(const v of [s,s.clone().negate(),f,f.clone().negate()]){const x=p.x+v.x*d,z=p.z+v.z*d;if(okG(x,z))return V(x,0,z)}return S.freeV(V(p.x+s.x*d,0,p.z+s.z*d))}
function* bossVisit(w,line,demo){const b=freeBoss(w);if(!b){T(w,'반장에게 무전으로 보고 — '+line);return}
 const tg=nearSpot(w);const st={arr:false,go:false};
 b.override=(function*(){try{yield* (tg.y>2?(function*(){yield* S.walk(b,S.stairTop.clone());yield* mzGo(b,tg)})():S.walk(b,tg));st.arr=true;S.lookAtP(b,P(w));S.play(b,'Idle');if(demo){yield* S.sleep(.6);yield* pick(b,1,1.2)}yield* waitF(()=>st.go,25)}finally{b.replan=true}})();
 yield* waitF(()=>st.arr||!b.override,55);
 if(st.arr){S.lookAtP(w,P(b));S.log('반장 '+b.name+' — '+line,'minor');yield* S.sleep(2.6)}else T(w,'반장에게 무전으로 보고 — '+line);
 st.go=true}
// 머리에 붙이는 보호구(귀마개·마스크·보안경): 머리뼈를 따라 움직임
function headGear(w,build){const b=S.boneOf(w,'Head');w.root.updateMatrixWorld(true);const g=new THREE.Group();b.add(g);const s=new THREE.Vector3();b.getWorldScale(s);g.scale.setScalar(1/s.x);
 let mesh=null;w.g.traverse(o=>{if(!mesh&&o.isSkinnedMesh&&o.skeleton&&o.skeleton.bones.includes(b))mesh=o});
 if(mesh){// 기본 자세(바인드 포즈)에서의 머리 방향 기준 — 애니메이션 중에 붙여도 얼굴 앞에 맞음
  const i=mesh.skeleton.bones.indexOf(b);const m=new THREE.Matrix4().copy(w.root.matrixWorld).invert().multiply(mesh.matrixWorld).multiply(mesh.bindMatrixInverse).multiply(new THREE.Matrix4().copy(mesh.skeleton.boneInverses[i]).invert());
  const pp=new THREE.Vector3(),q=new THREE.Quaternion(),ss=new THREE.Vector3();m.decompose(pp,q,ss);g.quaternion.copy(q.invert())}
 else{const qb=new THREE.Quaternion();b.getWorldQuaternion(qb);const qr=new THREE.Quaternion();w.root.getWorldQuaternion(qr);g.quaternion.copy(qb.invert().multiply(qr))}
 build(g);return g}
// 사람 앞 바닥 한 점(장애물 아니면)
function aheadFree(w,d){const p=P(w),f=fwd(w);for(const k of [1,-1]){const x=p.x+f.x*d*k,z=p.z+f.z*d*k;if(okG(x,z))return V(x,0,z)}return null}

// ---------- 등록 ----------
const GROUND=['프레스','운반','조립','포장','검수','지게차 유도'];
const ANY=['프레스','운반','조립','2층 작업발판','포장','검수','지게차 유도'];
function add(d){const cond=d.cond;const run=d.run;S.MINOR.push({k:d.k,name:d.name,roles:d.roles,w:d.w||1,
  cond:(w,s)=>!onStair(w)&&(!cond||cond(w,s)),
  run:function*(w,s){const me=w.override;const h=home(w);try{yield* run(w,h)}finally{clearOf(me);w.root.rotation.x=w.root.rotation.z=0;S.play(w,'Idle')}}})}

// ===== 프레스 =====
add({k:'press_cut',name:'철판 모서리에 손 베임',roles:['프레스'],w:3,run:function*(w,h){const pr=S.presses[w.idx];
 yield* S.walk(w,pr.spot.clone());S.lookAtP(w,pr.die);S.replay(w,'PickUp');yield* S.sleep(.6);yield* hit(w);const mk=mark(w,'FistL');
 L(w,'철판 모서리(거스러미)에 왼손 손가락 베임');yield* shake(w);yield* treat(w,mk,'흐르는 물에 씻고 소독, 밴드 붙임');T(w,'베임 방지 장갑으로 바꿔 낌');yield* back(w,h)}});
add({k:'press_pinch',name:'철판 사이에 손가락 끼임',roles:['프레스'],w:2,run:function*(w,h){
 yield* S.walk(w,V(S.FEED.x+1.2,0,S.FEED.z));S.lookAtP(w,S.FEED);S.replay(w,'PickUp');yield* S.sleep(.7);yield* hit(w);const mk=mark(w,'FistR');
 L(w,'철판을 한 장 떼다 두 장 사이에 오른손 손가락 끼임');yield* shake(w,1.4);yield* treat(w,mk,'냉찜질하고 손가락 움직여 봄 — 뼈 이상 없음');yield* back(w,h)}});
add({k:'sheet_foot',name:'철판이 발등에 떨어짐',roles:['프레스'],w:2,cond:(w,s)=>typeof s.setRaw==='function'&&s.feed.pal&&s.feed.pal.raw>1,run:function*(w,h){
 yield* S.walk(w,V(S.FEED.x+1.2,0,S.FEED.z));S.lookAtP(w,S.FEED);S.replay(w,'PickUp');yield* S.sleep(.6);
 const fp=S.feed.pal;if(!fp||fp.raw<=0){yield* back(w,h);return}S.setRaw(fp,fp.raw-1);
 const sh=new THREE.Group();S.box(.9,.05,.9,0,0,0,0,sh,S.METAL('#cfd8dc'));w.root.add(sh);sh.position.set(0,.74,.34);
 const giveBack=()=>{if(sh.parent)sh.parent.remove(sh);const q=S.feed.pal;if(q)S.setRaw(q,q.raw+1)};tmp(w,sh,giveBack);yield* S.sleep(.5);
 sc.attach(sh);const f=fwd(w);yield* drop(sh,floorY(w)+.03,f.x*.2,f.z*.2);sh.rotation.set(0,sh.rotation.y,0);yield* hit(w);const mk=mark(w,'FootR');
 L(w,'철판을 놓쳐 오른발 등에 떨어짐');T(w,'안전화(앞코 철판) 덕분에 큰 부상 없음 — 타박');yield* S.sleep(.8);S.lookAtP(w,sh.position);yield* pick(w,1,1);
 w.root.attach(sh);sh.position.set(0,.74,.34);sh.rotation.set(0,0,0);yield* S.walk(w,V(S.FEED.x+1.2,0,S.FEED.z));S.lookAtP(w,S.FEED);yield* pick(w,1,.8);untmp(sh);T(w,'철판은 자재 더미에 다시 올려 둠');
 yield* treat(w,mk,'냉찜질하고 붓기 확인');yield* back(w,h)}});

add({k:'oil_slip',name:'프레스 옆 기름에 미끄러짐',roles:['프레스'],w:2,run:function*(w,h){const pr=S.presses[w.idx];
 const a=pr.spot.clone(),b=S.freeV(V(pr.spot.x+1.8,0,pr.spot.z+.3));
 yield* S.walk(w,V(pr.spot.x-1.2,0,pr.spot.z+.2));const pd=puddle(w,b.x,.15,b.z,'#1a1410',.6);yield* S.walk(w,b);
 const mk=mark(w,'Hips');yield* fall(w);L(w,'프레스 옆 바닥에 샌 기름을 밟고 미끄러져 엉덩방아');T(w,'엉덩이 타박 — 잠깐 쉬니 괜찮음');
 yield* S.walk(w,CLEAN_P.stand.clone());S.lookAtP(w,CLEAN_P.g.position);yield* pick(w,1,1);CLEAN_P.mop.visible=false;const mop=mopMesh();w.root.add(mop);mop.position.set(.15,.9,.2);mop.rotation.x=-.55;tmp(w,mop,()=>{if(mop.parent)mop.parent.remove(mop);CLEAN_P.mop.visible=true});
 const st=S.freeV(V(b.x-1.1,0,b.z));yield* S.walk(w,st);S.lookAtP(w,b);let t=0;while(t<3.5){t+=S.G.dt;mop.position.x=.2+Math.sin(t*7)*.25;pd.scale.setScalar(Math.max(.05,1-t/3.5));yield}
 untmp(pd);T(w,'기름 닦고 흡착포 깖 — 프레스 누유 점검 요청');yield* S.walk(w,CLEAN_P.stand.clone());S.lookAtP(w,CLEAN_P.g.position);yield* pick(w,1,.9);untmp(mop);mk.remove();yield* back(w,h)}});
add({k:'eye_dust',name:'쇳가루가 눈에 들어감',roles:['프레스'],w:2,run:function*(w,h){
 yield* hit(w);const mk=mark(w,'Head');L(w,'쇳가루가 눈에 들어감 — 비비지 않고 세안기로 감');yield* eyeWash(w,'세안기로 충분히 씻음 — 이물감 없어짐, 보안경 다시 씀');mk.bandage();yield* back(w,h)}});
add({k:'scrap_cut',name:'스크랩함 정리하다 손 베임',roles:['프레스'],w:2,run:function*(w,h){
 yield* S.walk(w,V(-18.5,0,-19.75));S.lookAtP(w,V(-18.5,0,-21));yield* pick(w,1,.9);S.replay(w,'PickUp');yield* S.sleep(.5);yield* hit(w);const mk=mark(w,'FistR');
 L(w,'스크랩함 정리하다 날카로운 조각에 오른손 베임');yield* shake(w);yield* treat(w,mk,'소독하고 밴드 붙임 — 스크랩은 집게로 줍기');yield* back(w,h)}});
add({k:'noise_ear',name:'소음에 귀 먹먹함 — 귀마개',roles:['프레스'],w:1,cond:w=>!w._ear,run:function*(w,h){
 S.lookAtP(w,S.presses[w.idx].die);yield* shake(w,.8);L(w,'프레스 소음에 귀가 먹먹하고 울림');yield* toAid(w);
 S.play(w,'Idle');yield* S.sleep(.7);w._ear=headGear(w,g=>{[-1,1].forEach(s=>S.mesh(new THREE.SphereGeometry(.065,8,6),S.M('#ff7043'),s*.49,.2,.04,g))});fadeIn(w._ear);{const g=w._ear;keep(w,()=>{if(g.parent)g.parent.remove(g);if(w._ear===g)w._ear=null})}
 T(w,'보호구함에서 귀마개 꺼내 낌 — 소음 측정 요청');yield* back(w,h)}});
add({k:'guard_reach',name:'방호장치 안쪽으로 손 넣을 뻔',roles:['프레스'],w:2,run:function*(w,h){const pr=S.presses[w.idx];
 yield* S.walk(w,pr.spot.clone());S.lookAtP(w,pr.die);S.replay(w,'PickUp');yield* S.sleep(.5);yield* hit(w);
 N(w,'금형 쪽으로 손을 넣으려다 방호장치(광센서)가 바로 멈춰 줌 — 안 다침');yield* bossVisit(w,'금형 안 판재는 손 말고 수공구로 빼기');T(w,'아차사고 보고서 작성');yield* back(w,h)}});

// ===== 조립 =====
add({k:'wrist_pain',name:'반복 작업으로 손목 통증',roles:['조립'],w:2,run:function*(w,h){
 yield* shake(w,1.6);const mk=mark(w,'LowerArmR');L(w,'같은 동작을 계속해 오른 손목이 시큰거림');yield* bossVisit(w,'한 시간마다 자리 바꿔 가며 작업(순환)');
 yield* treat(w,mk,'파스 붙이고 손목 보호대 참');yield* back(w,h)}});
add({k:'part_cut',name:'부품 모서리에 손가락 베임',roles:['조립'],w:3,run:function*(w,h){const st=S.stations[w.idx];
 S.lookAtP(w,st.bin);S.replay(w,'PickUp');yield* S.sleep(.6);yield* hit(w);const mk=mark(w,'FistL');L(w,'부품 날카로운 모서리에 왼손 손가락 베임');yield* shake(w);
 yield* treat(w,mk,'소독하고 밴드 붙임 — 부품 모서리 다듬기 요청');yield* back(w,h)}});
add({k:'box_foot',name:'컨베이어 옆으로 상자가 떨어져 발에 맞음',roles:['조립'],w:2,run:function*(w,h){const p=P(w);
 const bx=new THREE.Group();S.box(.5,.4,.5,'#c9a06a',0,0,0,bx);S.box(.51,.06,.18,'#a07c48',0,.2,0,bx);bx.position.set(p.x+.2,S.CONV_Y+.25,S.CONV_Z+.7);sc.add(bx);fadeIn(bx);tmp(w,bx);
 S.lookAtP(w,V(p.x,0,S.CONV_Z));yield* S.sleep(.4);let t=0;while(t<.4){t+=S.G.dt;bx.position.z+=S.G.dt*1.2;bx.rotation.x+=S.G.dt*2;yield}
 yield* drop(bx,floorY(w)+.2,0,(p.z-.25-bx.position.z)*2.2,2.5);bx.rotation.x=0;yield* hit(w);const mk=mark(w,'FootL');
 L(w,'컨베이어 옆으로 밀려난 상자가 왼발에 떨어짐');T(w,'안전화 덕분에 타박만 — 컨베이어 가이드 높이 조정 요청');S.lookAtP(w,bx.position);yield* pick(w,1,1);untmp(bx);
 yield* treat(w,mk,'냉찜질하고 다시 작업');yield* back(w,h)}});
add({k:'glove_snag',name:'롤러에 장갑이 말려 들어갈 뻔',roles:['조립'],w:2,run:function*(w,h){
 S.lookAtP(w,V(P(w).x,0,S.CONV_Z));S.replay(w,'PickUp');yield* S.sleep(.45);yield* hit(w);yield* step(w,0,.4,.4,'Idle');
 N(w,'컨베이어 롤러에 장갑 끝이 말려 들어갈 뻔 — 바로 손 뺌');yield* shake(w,.8);yield* bossVisit(w,'회전하는 곳엔 손 넣지 말기 — 롤러 덮개 점검');T(w,'아차사고 보고서 작성');yield* back(w,h)}});
add({k:'knee_bump',name:'작업대 모서리에 무릎 부딪힘',roles:['조립'],w:2,run:function*(w,h){const st=S.stations[w.idx];
 S.lookAtP(w,st.bin);yield* S.sleep(.3);yield* hit(w);const mk=mark(w,'LowerLegR');L(w,'작업대 모서리에 오른 무릎 부딪힘');yield* shake(w,1);
 S.play(w,'Defeat',.3);yield* S.sleep(1.6);S.play(w,'Idle',.3);T(w,'잠깐 주무르고 다시 작업 — 모서리 보호대 붙이기로 함');yield* S.sleep(1);mk.remove();yield* back(w,h)}});
add({k:'tool_tingle',name:'낡은 공구 전선에 찌릿',roles:['조립'],w:1,run:function*(w,h){const st=S.stations[w.idx];
 S.lookAtP(w,st.bin);S.replay(w,'PickUp');yield* S.sleep(.4);yield* hit(w);const mk=mark(w,'FistR');L(w,'낡은 전동공구 전선을 잡다 손이 찌릿 — 바로 놓음');yield* shake(w);
 const tag=S.box(.12,.2,.02,'#d32f2f',st.bin.x+.45,1.32,st.bin.z+.41);fadeIn(tag);keep(w,()=>fadeOut(tag));
 yield* pick(w,1,1);T(w,'공구에 「사용 금지」 꼬리표 붙이고 새 공구로 바꿈');yield* bossVisit(w,'누전차단기와 공구 전선 점검하겠음');mk.bandage();yield* back(w,h)}});
add({k:'air_eye',name:'에어건 먼지가 눈에 튐',roles:['조립','프레스'],w:2,run:function*(w,h){
 yield* hit(w);const mk=mark(w,'Head');L(w,'에어건으로 먼지 털다 먼지가 눈에 튐');yield* eyeWash(w,'세안기로 씻음 — 에어건은 몸 쪽으로 쏘지 않기');mk.bandage();yield* back(w,h)}});
add({k:'solvent',name:'세척제 냄새로 두통',roles:['조립','2층 작업발판'],w:1,run:function*(w,h){
 yield* sway(w,1.2);const mk=mark(w,'Head');L(w,'세척제 냄새를 오래 맡아 머리가 아픔');yield* S.walk(w,S.freeV(V(-3+Math.random()*4,0,27)));S.lookAtP(w,V(0,0,40));
 yield* S.sleep(5);T(w,'밖에서 바람 쐬고 나아짐 — 환기팬 켜고 방독마스크 쓰기');mk.remove();yield* back(w,h)}});

// ===== 2층 작업발판 =====
add({k:'stair_miss',name:'계단 헛디딤',roles:['2층 작업발판'],w:2,cond:w=>onMz(w),run:function*(w,h){
 yield* mzGo(w,S.stairTop.clone());const SP=S.stairPts||[S.stairTop,S.stairBot];const a=SP[0].clone(),b=SP[1].clone();yield* S.walk(w,a);w.root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
 const seg=function*(t0,t1){const L2=a.distanceTo(b)*(t1-t0);let t=0;const dur=L2/1.2;S.play(w,'Walk');while(t<dur){t+=S.G.dt;P(w).lerpVectors(a,b,t0+(t1-t0)*Math.min(1,t/dur));yield}};
 yield* seg(0,.45);yield* hit(w);const mk=mark(w,'FootR');L(w,'계단 내려오다 한 칸 헛디뎌 오른 발목 접질림 — 난간 잡아 넘어지진 않음');yield* S.sleep(1.4);
 yield* seg(.45,1);P(w).copy(b);yield* treat(w,mk,'발목 냉찜질 — 붓기 보고 병원 진료 권유');T(w,'계단은 난간 잡고 한 칸씩');yield* back(w,h)}});
add({k:'mz_head',name:'일어서다 난간에 머리 부딪힘',roles:['2층 작업발판'],w:1,cond:w=>onMz(w),run:function*(w,h){
 const x=-5+Math.random()*4;yield* mzGo(w,V(x,S.MZ+.2,-4.45));w.root.rotation.y=Math.PI;yield* pick(w,1,.7);yield* hit(w);const mk=mark(w,'Head');
 L(w,'떨어진 자재 줍고 일어서다 난간 가로대에 머리 부딪힘');T(w,'안전모 써서 다치지 않음 — 턱끈 다시 맴');yield* S.sleep(1);mk.remove();yield* back(w,h)}});
add({k:'tool_drop',name:'2층에서 공구 떨어뜨림',roles:['2층 작업발판'],w:2,cond:w=>onMz(w),run:function*(w,h){
 yield* mzGo(w,V(-3,S.MZ+.2,2.2));w.root.rotation.y=0;yield* pick(w,1,.8);
 const wr=new THREE.Group();S.box(.34,.04,.07,'#455a64',0,0,0,wr,S.METAL('#78909c'));S.box(.1,.05,.12,'#455a64',.17,0,0,wr,S.METAL('#78909c'));wr.position.set(-3,S.MZ+.3,2.85);sc.add(wr);fadeIn(wr,.25);tmp(w,wr);
 let t=0;while(t<.35){t+=S.G.dt;wr.position.z+=S.G.dt*1.6;yield}yield* drop(wr,.18,0,.9,6);wr.rotation.set(0,.7,0);
 N(w,'자재 반입구 끝에서 스패너를 아래로 떨어뜨림 — 아래에 사람 없어 다친 사람 없음');yield* S.sleep(.8);
 yield* S.walk(w,S.freeV(V(wr.position.x+.7,0,wr.position.z+.4)));S.lookAtP(w,wr.position);yield* pick(w,1,1);untmp(wr);
 T(w,'공구에 떨어짐 방지 끈 달고 반입구 아래 출입금지 표시');yield* back(w,h)}});
add({k:'mz_wrist',name:'상자 옮기다 손목 삐끗',roles:['2층 작업발판'],w:2,cond:w=>onMz(w),run:function*(w,h){
 yield* pick(w,1,.7);yield* hit(w);const mk=mark(w,'LowerArmL');L(w,'상자를 비틀어 들다 왼 손목 삐끗');yield* shake(w);yield* treat(w,mk,'파스 붙이고 손목 보호대 참 — 상자는 몸 가까이 들기');yield* back(w,h)}});
add({k:'mz_toe',name:'발끝막이판에 걸려 비틀',roles:['2층 작업발판'],w:1,cond:w=>onMz(w),run:function*(w,h){
 yield* mzGo(w,V(-9+Math.random()*3,S.MZ+.2,2.4));w.root.rotation.y=0;yield* step(w,0,.2,.25);yield* hit(w);
 N(w,'난간 쪽 발끝막이판에 발이 걸려 비틀 — 난간 잡아 괜찮음');T(w,'발끝막이판에 노란 표시 다시 칠하기로 함');yield* back(w,h)}});

// ===== 포장 =====
add({k:'wrap_cut',name:'랩 커터에 손 베임',roles:['포장'],w:3,run:function*(w,h){
 S.lookAtP(w,S.WRAP);S.replay(w,'PickUp');yield* S.sleep(.6);yield* hit(w);const mk=mark(w,'FistL');L(w,'랩 커터 칼날에 왼손 손가락 베임');yield* shake(w);
 yield* treat(w,mk,'소독하고 밴드 — 커터 칼날 덮개 확인');yield* back(w,h)}});
add({k:'pallet_trip',name:'뒷걸음질하다 빈 팔레트에 걸려 넘어짐',roles:['포장'],w:2,cond:()=>false/* 자동 랩핑기·지게차 전용 구역으로 손 랩핑·빈 팔레트 손운반 없어짐 */,run:function*(w,h){
 yield* S.walk(w,EMPTY_AT.clone());S.lookAtP(w,S.emptyStack.p);yield* pick(w,1,.9);const pl=hasEmpty()&&takePallet(w);if(!pl){yield* back(w,h);return}carryPallet(w,pl);
 const s=V(S.WRAP.x+1.6,0,S.WRAP.z+.2);yield* S.walk(w,V(s.x+.1,0,s.z));w.root.rotation.y=Math.PI/2;yield* pick(w,1,.8);
 sc.attach(pl.g);w.carry=null;pl.g.position.set(s.x+1.25,.15,s.z);pl.g.rotation.set(0,0,0);T(w,'랩 감을 때 쓸 빈 팔레트를 뒤에 내려놓음');
 yield* S.walk(w,s);S.lookAtP(w,S.WRAP);yield* S.sleep(.6);
 yield* step(w,.55,0,.9);const mk=mark(w,'Hips');yield* fall(w);L(w,'뒷걸음으로 랩 감다 뒤에 둔 빈 팔레트에 걸려 넘어짐');T(w,'엉덩이 타박 — 괜찮음');
 S.lookAtP(w,pl.g.position);yield* pick(w,1,1);carryPallet(w,pl);
 yield* S.walk(w,EMPTY_AT.clone());S.lookAtP(w,S.emptyStack.p);yield* pick(w,1,.9);returnPallet(w,pl);
 T(w,'빈 팔레트는 적치장에 돌려놓음 — 작업 구역 정리정돈');mk.remove();yield* back(w,h)}});

add({k:'dizzy',name:'랩 감다 어지러움',roles:['포장'],w:1,cond:()=>false/* 자동 랩핑기 */,run:function*(w,h){const c=S.WRAP;
 yield* S.walk(w,V(c.x+1.4,0,c.z));for(let a=0;a<Math.PI*2;a+=S.G.dt*1.6){P(w).set(c.x+Math.cos(a)*1.4,.15,c.z+Math.sin(a)*1.4);w.root.rotation.y=-a;S.play(w,'Walk');yield}
 S.play(w,'Idle');yield* sway(w,2.2);S.play(w,'Defeat',.3);L(w,'팔레트 둘레를 빙빙 돌며 랩 감다 어지러움');yield* S.sleep(2.5);S.play(w,'Idle',.3);
 T(w,'잠깐 앉아 쉬고 물 마심 — 반자동 랩핑기 검토 요청');yield* back(w,h)}});

// ===== 포장·검수 공통 =====
add({k:'splinter',name:'팔레트 가시에 손 찔림',roles:['포장','검수'],w:2,run:function*(w,h){
 yield* pick(w,1,.6);yield* hit(w);const mk=mark(w,'FistR');L(w,'나무 팔레트 가시에 오른손 찔림');yield* shake(w);yield* treat(w,mk,'핀셋으로 가시 빼고 소독 — 두꺼운 장갑 끼기');yield* back(w,h)}});
add({k:'tape_cut',name:'테이프 커터에 손 베임',roles:['포장','검수'],w:2,run:function*(w,h){
 S.replay(w,'PickUp');yield* S.sleep(.6);yield* hit(w);const mk=mark(w,'FistR');L(w,'박스 테이프 커터 날에 오른손 엄지 베임');yield* shake(w);yield* treat(w,mk,'소독하고 밴드 붙임');yield* back(w,h)}});
add({k:'pallet_toes',name:'빈 팔레트를 놓쳐 발가락 찧음',roles:['포장','검수'],w:2,cond:()=>false/* 빈 팔레트 더미는 지게차 전용 구역 안 */,run:function*(w,h){
 yield* S.walk(w,EMPTY_AT.clone());S.lookAtP(w,S.emptyStack.p);yield* pick(w,1,.9);const pl=hasEmpty()&&takePallet(w);if(!pl){yield* back(w,h);return}carryPallet(w,pl);
 const tg=okG(EMPTY_AT.x-1.6,EMPTY_AT.z+1.2)?V(EMPTY_AT.x-1.6,0,EMPTY_AT.z+1.2):S.freeV(V(EMPTY_AT.x-1.6,0,EMPTY_AT.z+1.6));yield* S.walk(w,tg);
 w.carry=null;sc.attach(pl.g);const g=pl.g,y0=g.position.y,f=fwd(w),pp=P(w);let t=0;const rx0=g.rotation.x;
 while(t<.5){t+=S.G.dt;const k=Math.min(1,t/.5);g.position.y=y0+(.15-y0)*k*k;g.position.x=pp.x+f.x*(.55+.1*k);g.position.z=pp.z+f.z*(.55+.1*k);g.rotation.set(Math.sin(k*Math.PI)*.5,w.root.rotation.y,0);yield}
 g.rotation.set(0,w.root.rotation.y,0);yield* hit(w);const mk=mark(w,'FootL');L(w,'빈 팔레트를 들고 가다 놓쳐 왼발 발가락 찧음');T(w,'안전화 앞코 덕분에 타박만 — 팔레트는 둘이 들거나 핸드파렛트로');
 S.play(w,'Defeat',.3);yield* S.sleep(1.4);S.play(w,'Idle',.3);S.lookAtP(w,g.position);yield* pick(w,1,1);carryPallet(w,pl);
 yield* S.walk(w,EMPTY_AT.clone());S.lookAtP(w,S.emptyStack.p);yield* pick(w,1,.9);returnPallet(w,pl);mk.remove();yield* back(w,h)}});

add({k:'back_strain',name:'자재 들다 허리 삐끗',roles:['프레스','포장','검수'],w:2,run:function*(w,h){
 yield* pick(w,1,.8);yield* hit(w);const mk=mark(w,'Abdomen');S.play(w,'Defeat',.3);L(w,'무거운 자재를 혼자 들다 허리 삐끗');yield* S.sleep(2);S.play(w,'Idle',.3);
 yield* bossVisit(w,'무리하지 말고 둘이 들기 — 오늘은 가벼운 일로 바꿈');yield* treat(w,mk,'파스 붙이고 잠깐 쉼');yield* back(w,h)}});
add({k:'hpt_heel',name:'핸드파렛트에 발뒤꿈치 찧음',roles:['검수','포장'],w:1,cond:()=>!!HPT,run:function*(w,h){
 const o=HPT.position.clone();yield* S.walk(w,V(28.5,0,8.3));w.root.rotation.y=0;yield* pick(w,1,.8);tmp(w,HPT,()=>HPT.position.copy(o));
 let t=0;S.play(w,'Walk');while(t<1.2){const d=S.G.dt*.45;P(w).z-=d;HPT.position.z-=d;t+=S.G.dt;yield}yield* hit(w);const mk=mark(w,'FootR');
 L(w,'핸드파렛트를 뒤로 끌다 바퀴에 오른발 뒤꿈치 찧음');T(w,'타박 — 핸드파렛트는 끌지 말고 앞에서 밀기');yield* S.sleep(.8);
 t=0;S.play(w,'Walk');while(t<1.2){const d=S.G.dt*.45;P(w).z+=d;HPT.position.z+=d;t+=S.G.dt;yield}untmp(HPT);S.play(w,'Idle');yield* S.sleep(.5);mk.remove();yield* back(w,h)}});

// ===== 검수 =====
add({k:'wet_slip',name:'입출고장 젖은 바닥에 미끄러짐',roles:['검수'],w:2,run:function*(w,h){
 const b=S.freeV(V(19.5,0,20.8));yield* S.walk(w,V(b.x-2.2,0,b.z));const pd=puddle(w,b.x,.15,b.z,'#5d8fb0',.7,.5);yield* S.walk(w,b);
 const mk=mark(w,'Hips');yield* fall(w);L(w,'입출고장 빗물 젖은 바닥에 미끄러져 넘어짐');T(w,'타박 — 괜찮음');
 yield* S.walk(w,CLEAN_D.stand.clone());S.lookAtP(w,CLEAN_D.g.position);yield* pick(w,1,1);CLEAN_D.mop.visible=false;const mop=mopMesh();w.root.add(mop);mop.position.set(.15,.9,.2);mop.rotation.x=-.55;tmp(w,mop,()=>{if(mop.parent)mop.parent.remove(mop);CLEAN_D.mop.visible=true});
 yield* S.walk(w,S.freeV(V(b.x-1.1,0,b.z)));S.lookAtP(w,b);let t=0;while(t<3.5){t+=S.G.dt;mop.position.x=.2+Math.sin(t*7)*.25;pd.scale.setScalar(Math.max(.05,1-t/3.5));yield}
 untmp(pd);T(w,'물기 닦고 미끄럼 주의 표지 세움');yield* S.walk(w,CLEAN_D.stand.clone());S.lookAtP(w,CLEAN_D.g.position);yield* pick(w,1,.9);untmp(mop);mk.remove();yield* back(w,h)}});
add({k:'ankle_twist',name:'입출고장 턱에서 발목 접질림',roles:['검수'],w:2,run:function*(w,h){
 yield* S.walk(w,V(14.4,0,21.9));yield* S.walk(w,V(14.4,0,24.4));yield* hit(w);const mk=mark(w,'FootL');L(w,'입출고장 옆 보행자 출입문 턱을 헛디뎌 왼 발목 접질림');yield* S.sleep(1);
 yield* treat(w,mk,'냉찜질하고 압박붕대 — 붓기 보고 병원 진료 권유');T(w,'턱에 노란 표시 칠하기 요청');yield* back(w,h)}});
add({k:'strap_snap',name:'트럭 고정끈이 튕김',roles:['검수'],w:2,cond:(w,s)=>s.TR.state==='docked',run:function*(w,h){
 yield* S.walk(w,V(21,0,26.3));S.lookAtP(w,V(21,0,28.6));yield* pick(w,1,.8);
 const pv=new THREE.Group();pv.position.set(21,1.45,27.35);sc.add(pv);S.box(.06,.02,1.3,'#f2c230',0,0,-.65,pv);fadeIn(pv,.25);tmp(w,pv);
 S.replay(w,'RecieveHit');let t=0;while(t<.5){t+=S.G.dt;pv.rotation.x=-Math.sin(t*14)*1.1*(1-t/.6);pv.rotation.y=Math.sin(t*9)*.6;yield}
 yield* step(w,0,-.7,.5,'Idle');N(w,'트럭 고정끈(라쳇) 풀다 끈이 튕겨 얼굴 옆을 스침 — 다치지 않음');untmp(pv);
 yield* bossVisit(w,'끈은 옆으로 서서 천천히 풀기 — 보안경 쓰기');yield* back(w,h)}});
add({k:'rack_part',name:'선반에서 작은 상자 떨어짐',roles:['검수'],w:2,run:function*(w,h){
 const r=S.racks.reduce((a,b)=>Math.abs(b.g.position.x-P(w).x)<Math.abs(a.g.position.x-P(w).x)?b:a);const x=r.g.position.x-.8;
 yield* S.walk(w,V(x,0,6.1));w.root.rotation.y=Math.PI;yield* pick(w,1,.8);
 const bx=S.box(.35,.25,.35,'#a1887f',x+.15,3.35,5.0);fadeIn(bx);tmp(w,bx);yield* S.sleep(.5);let t=0;while(t<.3){t+=S.G.dt;bx.position.z+=S.G.dt*1.2;yield}yield* drop(bx,.28,0,.5,3);bx.rotation.x=0;yield* hit(w);
 N(w,'선반에서 작은 부품 상자가 떨어져 발 옆에 떨어짐 — 안 다침');yield* S.sleep(.6);S.lookAtP(w,bx.position);yield* pick(w,1,1);untmp(bx);
 T(w,'선반 끝 물건 안쪽으로 밀어 넣고 낙하방지망 요청');yield* back(w,h)}});

// ===== 지게차 유도 =====
add({k:'sig_backstep',name:'유도하며 뒷걸음질하다 비틀',roles:['지게차 유도'],w:2,run:function*(w,h){
 const b=fwd(w).negate();const tx=P(w).x+b.x*1.2,tz=P(w).z+b.z*1.2;if(okG(tx,tz))yield* step(w,b.x*1.2,b.z*1.2,1.1);yield* hit(w);
 N(w,'지게차 유도하며 뒷걸음질하다 발이 꼬여 비틀 — 넘어지진 않음');T(w,'유도는 뒷걸음 말고 옆걸음으로, 뒤 확인');yield* S.sleep(1)}});

// ===== 여러 역할 =====
add({k:'fk_nearmiss',name:'지게차와 부딪힐 뻔',roles:['프레스','포장','검수','조립'],w:2,cond:(w,s)=>!onMz(w)&&s.fk.position.distanceTo(V(9,0,9))>1.5&&s.fk.position.distanceTo(P(w))<18,run:function*(w,h){
 const f=S.fkFront();const tg=S.freeV(S.fk.position.clone().addScaledVector(f,-3.2).setY(0));yield* S.walk(w,tg);S.lookAtP(w,S.fk.position);
 yield* hit(w);const away=P(w).clone().sub(S.fk.position).setY(0).normalize();if(okG(P(w).x+away.x,P(w).z+away.z))yield* step(w,away.x,away.z,.6,'Idle');
 N(w,'지게차 뒤로 지나가다 움직이는 지게차와 부딪힐 뻔 — 경고음 듣고 물러섬');T(w,'지게차 근처는 유도자 신호 보고, 초록 보행로로 다니기');yield* S.sleep(1);yield* back(w,h)}});
add({k:'crane_nearmiss',name:'크레인 짐 아래로 지나갈 뻔',roles:['프레스','조립','포장','지게차 유도'],w:2,cond:(w,s)=>!onMz(w)&&Math.hypot(s.hookT.x-P(w).x,s.hookT.z-P(w).z)<24,run:function*(w,h){
 const H=V(S.hookT.x,0,S.hookT.z);const d=P(w).clone().setY(0).sub(H);d.y=0;if(d.length()<.1)d.set(1,0,0);d.normalize();const tg=S.freeV(H.clone().addScaledVector(d,2.4));
 yield* S.walk(w,tg);S.lookAtP(w,H);yield* hit(w);if(okG(P(w).x+d.x,P(w).z+d.z))yield* step(w,d.x,d.z,.6,'Idle');
 N(w,'천장크레인이 짐 옮기는 아래로 지나가려다 멈춤');const b=S.W.find(o=>o.role==='반장'&&o.root.visible);if(b)S.log('반장 '+b.name+' — 매단 짐 아래로는 절대 다니지 말 것','minor');yield* S.sleep(1);yield* back(w,h)}});
add({k:'cable_trip',name:'바닥 전선에 걸려 비틀',roles:GROUND,w:2,cond:w=>!onMz(w),run:function*(w,h){
 const tg=aheadFree(w,1.8)||S.freeV(P(w).clone().setY(0).add(V(1.6,0,0)));const p=P(w);const mx=(p.x+tg.x)/2,mz=(p.z+tg.z)/2;
 const cb=S.cyl(.025,2.2,'#212121',mx,.18,mz);cb.rotation.z=Math.PI/2;cb.rotation.y=Math.atan2(tg.x-p.x,tg.z-p.z);fadeIn(cb);tmp(w,cb);
 yield* S.sleep(.4);yield* S.walk(w,V(mx,0,mz));yield* hit(w);N(w,'바닥에 늘어진 전선에 발이 걸려 비틀 — 넘어지진 않음');
 yield* pick(w,1,1);untmp(cb);T(w,'전선 정리하고 바닥 덮개(몰드) 설치 요청');yield* back(w,h)}});
add({k:'locker_pinch',name:'보호구 보관함 문에 손가락 끼임',roles:ANY,w:1,run:function*(w,h){// 출입동 복도 보호구 보관함(옛 공장 안 사물함은 없앰)
 const sc=window.FAC&&FAC.ppe&&FAC.ppe.supplyCab;const sp=sc&&sc.stand?sc.stand.clone():V(-21.0,0,24.2),hk=sc&&sc.hook?V(sc.hook.x,0,sc.hook.z):V(-21.0,0,23.45);
 yield* S.walk(w,S.freeV(sp));S.lookAtP(w,hk);yield* pick(w,1,.6);yield* hit(w);const mk=mark(w,'FistL');
 L(w,'보호구 보관함에서 새 장갑 꺼내다 문에 왼손 손가락 끼임');yield* shake(w);yield* treat(w,mk,'냉찜질 — 손가락 움직임 이상 없음');yield* back(w,h)}});
add({k:'dehydration',name:'탈수 증상(어지러움)',roles:ANY,w:.6,run:function*(w,h){// 라인 정수기 앞 간이 휴게 공간에서 물 마시고 쉼
 yield* sway(w,1.5);L(w,'어지럽고 목이 마름 — 탈수 증상');const wl=S.BH&&S.BH.SPOT&&S.BH.SPOT.waterL;const wp=wl?wl.p.clone():V(-6,0,-6.55);
 yield* S.walk(w,S.freeV(wp.clone().add(V(.5,0,-.6))));S.lookAtP(w,wp.clone().add(V(0,0,1)));S.replay(w,'PickUp');yield* S.sleep(1.2);S.play(w,'Idle');
 T(w,'정수기 앞 간이 휴게 공간에서 물·이온음료 마시고 그늘에서 쉼');yield* S.sleep(6);T(w,'괜찮아져서 복귀 — 물은 자주 마시기');yield* back(w,h)}});
add({k:'dust_cough',name:'먼지에 기침 — 방진마스크',roles:['프레스','조립','2층 작업발판'],w:1,cond:w=>!w._mask,run:function*(w,h){
 for(let i=0;i<2;i++){S.replay(w,'RecieveHit');yield* S.sleep(.6)}S.play(w,'Idle');L(w,'먼지 때문에 기침이 계속 남');yield* toAid(w);
 S.play(w,'Idle');yield* S.sleep(.7);w._mask=headGear(w,g=>{S.box(.4,.2,.08,'#fafafa',0,.06,.47,g)});fadeIn(w._mask);{const g=w._mask;keep(w,()=>{if(g.parent)g.parent.remove(g);if(w._mask===g)w._mask=null})}
 T(w,'방진마스크 쓰고 작업 — 국소배기장치 점검 요청');yield* back(w,h)}});
add({k:'no_glove',name:'장갑 안 끼고 작업 — 반장 지적',roles:['프레스','조립','포장','검수'],w:1.5,cond:w=>!!freeBoss(w),run:function*(w,h){
 N(w,'장갑 없이 철판·부품을 만짐 — 반장이 보고 멈추게 함');yield* bossVisit(w,'장갑 끼고 작업 — 베임 사고 막기');
 const x=-29.4+Math.floor(Math.random()*6)*.5;yield* S.walk(w,V(x,0,10.65));S.lookAtP(w,V(x,0,11.4));yield* pick(w,1,1);T(w,'사물함에서 장갑 꺼내 낌');yield* back(w,h)}});
add({k:'no_glasses',name:'보안경 안 씀 — 반장 지적',roles:['프레스','조립'],w:1,cond:w=>!!freeBoss(w)&&!w._glass,run:function*(w,h){
 N(w,'보안경 없이 작업 — 반장이 보고 멈추게 함');yield* bossVisit(w,'쇳가루 튀니까 보안경 꼭 쓰기');yield* toAid(w);
 S.play(w,'Idle');yield* S.sleep(.7);w._glass=headGear(w,g=>{S.box(.56,.09,.04,'#263238',0,.25,.49,g,S.M('#37474f',{roughness:.2,metalness:.4}))});fadeIn(w._glass);{const g=w._glass;keep(w,()=>{if(g.parent)g.parent.remove(g);if(w._glass===g)w._glass=null})}
 T(w,'보호구함에서 보안경 꺼내 씀');yield* back(w,h)}});
add({k:'new_worker',name:'처음 하는 일이라 헷갈림 — 반장 설명',roles:ANY,w:1,cond:w=>!!freeBoss(w),run:function*(w,h){
 const r=w.root.rotation.y;let t=0;while(t<2){t+=S.G.dt;w.root.rotation.y=r+Math.sin(t*3)*.8;yield}w.root.rotation.y=r;
 N(w,'처음 해 보는 공정이라 순서를 헷갈려 멈춤 — 손대지 않고 물어봄');yield* bossVisit(w,'순서 다시 알려 줌 — 모르면 멈추고 물어보기',true);yield* pick(w,1,1);T(w,'다시 해 보고 이해함');yield* back(w,h)}});

// ===== 반장 =====
add({k:'boss_oil',name:'순회 중 바닥 기름 자국 발견',roles:['반장'],w:1,run:function*(w,h){
 const b=S.freeV(V(-18.6,0,-6.5+Math.random()*-6));yield* S.walk(w,V(b.x+1.6,0,b.z));const pd=puddle(w,b.x,.15,b.z,'#1a1410',.55);yield* S.sleep(.5);yield* step(w,-.4,0,.4);yield* hit(w);
 N(w,'순회하다 바닥 기름 자국을 밟아 미끄러질 뻔');S.lookAtP(w,b);let t=0;yield* pick(w,2,1);untmp(pd);T(w,'흡착포로 닦고 프레스 배관 누유 점검 지시');yield* back(w,h)}});

})();
