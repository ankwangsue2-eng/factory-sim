// 사고 대응 보강 (response.js) — life.js 다음에 불러옴
// 큰 사고(G.ev) 때: 주변 사람이 알아차림(돌아봄·외침), 기계 비상정지, 휴대폰 119 신고(귀에 대는 자세),
// 응급처치(쪼그려 앉음), 구경꾼은 4m 밖에 둥글게(겹치지 않게), 구급차 실제 도착 기록, 무재해 즉시 0일.
// 화재 때: 반장 119 신고 자세. 경비원 비상차량 안내가 두 번째 사고부터 안 되던 문제 보정.
(function(){
const boot=()=>{const S=window.SIM;if(!S||!S.W||S.W.length<13||!S.OFF||S.OFF.length<5||!S.gridP||!S.TPL||!S.TPL.worker_m){setTimeout(boot,300);return}try{init(S)}catch(e){console.warn('response init',e)}};boot();
function init(S){
const {THREE,V,G,W,OFF}=S;const scene=S.scene;
const TL=[];const fmt=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
const note=(txt)=>TL.push(fmt(G.t)+' '+txt);
const log=(txt,cls)=>{S.log(txt,cls);note('LOG '+txt)};
const D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// ---------- 휴대폰 귀에 대기 자세 (mixer 갱신 뒤 팔 뼈 돌림) ----------
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_d=new THREE.Vector3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_P=new THREE.Quaternion(),_s=new THREE.Vector3();
function bone(w,n){let b=null;w.g.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o});return b}
function rig(w){if(w._rp)return w._rp;const R={ua:bone(w,'UpperArmR'),la:bone(w,'LowerArmR'),f:bone(w,'FistR'),uaL:bone(w,'UpperArmL'),laL:bone(w,'LowerArmL'),fL:bone(w,'FistL'),head:bone(w,'Head'),touched:[],k:0,on:false,phone:null,pose:null,pLast:null,pk:0,gk:0};w._rp=R;
 const u=w.mixer.update.bind(w.mixer);w.mixer.update=dt=>{undo(R);const r=u(dt);try{post(w,R,dt)}catch(e){}R.uStamp=G.simT;if(!R.syncing&&R.grip)try{syncPair(w,R)}catch(e){}return r};return R}
function applyW(R,bn,q){bn.parent.getWorldQuaternion(_P);_q2.copy(_P).invert().multiply(q).multiply(_P);bn.quaternion.premultiply(_q2);const u=bn.userData;if(!u.rD){u.rD=new THREE.Quaternion();R.touched.push(bn)}u.rD.premultiply(_q2);u.rOn=true}
function undo(R){for(const bn of R.touched){const u=bn.userData;if(u.rOn){_q.copy(u.rD).invert();bn.quaternion.premultiply(_q);u.rD.identity();u.rOn=false}}}
function aimDir(R,bn,ch,dir,k){if(!bn||!ch||k<=0)return;bn.getWorldPosition(_a);ch.getWorldPosition(_b);_b.sub(_a);if(_b.lengthSq()<1e-8)return;_b.normalize();_q.setFromUnitVectors(_b,dir);if(k<1)_q.slerp(new THREE.Quaternion(),1-k);applyW(R,bn,_q)}
function dirL(w,x,y,z,out){return out.set(x,y,z).normalize().applyQuaternion(w.root.quaternion)}
// 두 뼈 IK: 어깨(ua)→팔꿈치(la)→주먹(f)이 목표 T에 닿게, 팔꿈치는 pole 방향으로 굽힘
const _ia=new THREE.Vector3(),_ib=new THREE.Vector3(),_ic=new THREE.Vector3(),_in=new THREE.Vector3(),_im=new THREE.Vector3(),_ie=new THREE.Vector3(),_id=new THREE.Vector3(),_T1=new THREE.Vector3(),_T2=new THREE.Vector3(),_P1=new THREE.Vector3(),_P2=new THREE.Vector3();
function ik2(R,ua,la,f,T,pole,k){if(!ua||!la||!f||k<=0)return;ua.getWorldPosition(_ia);la.getWorldPosition(_ib);f.getWorldPosition(_ic);const L1=_ia.distanceTo(_ib),L2=_ib.distanceTo(_ic);
 _in.copy(T).sub(_ia);let d=_in.length();if(d<1e-4)return;_in.divideScalar(d);d=Math.min(d,(L1+L2)*.995);const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a));
 _im.copy(pole).addScaledVector(_in,-pole.dot(_in));if(_im.lengthSq()<1e-8)_im.set(0,-1,0).addScaledVector(_in,_in.y);_im.normalize();
 _ie.copy(_ia).addScaledVector(_in,a).addScaledVector(_im,h);_id.copy(_ie).sub(_ia).normalize();aimDir(R,ua,la,_id,k);
 la.getWorldPosition(_ib);_id.copy(T).sub(_ib);if(_id.lengthSq()<1e-8)return;_id.normalize();aimDir(R,la,f,_id,k)}
// 사람 기준 좌표(x: 왼쪽+, y: 위, z: 앞)를 월드로
function wpt(w,x,y,z,out){return out.set(x,y,z).applyQuaternion(w.root.quaternion).add(w.root.position)}
// 들것 손잡이 잡기: 들것 드는 사람(carry===true)이 들것 끝 가까이 서 있으면 두 손을 손잡이에 붙임 + 두 사람 발 맞춤
const STRS=new Set();
function gripOf(w){if(w.carry!==true||!w.root.visible)return null;let best=null,bd=9;const p=w.root.position;
 for(const st of STRS){if(!st.parent){STRS.delete(st);continue}if(!st.visible)continue;st.updateMatrixWorld(true);_ic.copy(p);st.worldToLocal(_ic);const az=Math.abs(_ic.z);if(Math.abs(_ic.x)>.5||az<.9||az>2.2)continue;const dd=Math.abs(_ic.y)+Math.abs(_ic.x);if(dd<bd){bd=dd;best={st,side:Math.sign(_ic.z)||1,lz:_ic.z}}}return best}
function syncPair(w,R){// 들것 두 사람 발 맞춤: 둘 다 이번 프레임 갱신이 끝난 뒤, 뒷사람 걸음 위상을 앞사람에 맞추고 다시 계산
 const g=R.grip;const fr=[...W,...OFF,...S.extras].find(o=>o!==w&&o._rp&&o._rp.grip&&o._rp.grip.st===g.st&&o._rp.grip.side!==g.side);if(!fr||fr._rp.uStamp!==G.simT)return;
 const rear=g.side<0?w:fr,front=rear===w?fr:w;if(rear.cur!==front.cur)return;const a=rear.acts[rear.cur],b=front.acts[front.cur];if(!a||!b||a===b||Math.abs(a.time-b.time)<1e-3)return;
 a.time=b.time;a.timeScale=b.timeScale;rear._rp.syncing=true;try{rear.mixer.update(0)}finally{rear._rp.syncing=false}}
function post(w,R,dt){if(R.crouch){const a=w.acts.PickUp;if(a){if(w.cur!=='PickUp'){S.replay(w,'PickUp')}else if(!a.paused&&a.time>=a.getClip().duration*.42){a.paused=true}}}
 // 들것 손잡이
 const G1=gripOf(w);R.grip=G1;R.gk+=((G1?1:0)-R.gk)*Math.min(1,dt*10);if(G1)R.gLast=G1;
 if(R.gk>.02&&R.gLast&&R.gLast.st.visible&&(w.cur==='Walk_Carry'||w.cur==='Walk'||w.cur==='Idle'||w.cur==='Run_Carry')){const g=R.gLast,st=g.st;w.root.updateMatrixWorld(true);
  // 손잡이(x ±0.3, 들것 끝 1.02~1.33) 위에서 그 사람 손이 자연스럽게 닿는 자리: 서 있는 곳에서 들것 쪽으로 0.1(앞사람: 몸 옆·약간 뒤)~0.18m(뒷사람: 몸 앞)
  const fwdIn=Math.sign(Math.cos(w.root.rotation.y-st.rotation.y))*g.side<0;const off=fwdIn?.18:.1;const hz=g.side*Math.max(1.08,Math.min(1.3,Math.abs(g.lz)-off));
  _T1.set(.3,HANDLE_Y+.055/.8,hz);st.localToWorld(_T1);_T2.set(-.3,HANDLE_Y+.055/.8,hz);st.localToWorld(_T2);
  // 팔꿈치: 뒤·바깥쪽(앞사람은 팔 거의 펴고 몸 옆으로 내림)
  const sideL=Math.cos(w.root.rotation.y-st.rotation.y)>0;// 들것과 같은 방향을 보면 들것 +x가 그 사람 왼쪽
  const TL=sideL?_T1:_T2,TR=sideL?_T2:_T1;
  wpt(w,.6,-.2,-.8,_P1).sub(w.root.position);wpt(w,-.6,-.2,-.8,_P2).sub(w.root.position);
  ik2(R,R.uaL,R.laL,R.fL,TL,_P1,R.gk);ik2(R,R.ua,R.la,R.f,TR,_P2,R.gk);return}
 // 놀람 자세(두 손 들기·손으로 입 가리기)
 R.pk+=((R.pose?1:0)-R.pk)*Math.min(1,dt*9);if(R.pose)R.pLast=R.pose;
 if(R.pk>.02&&R.pLast&&(w.cur==='Idle'||w.cur==='Walk')&&!R.crouch){w.root.updateMatrixWorld(true);const k=R.pk;
  if(R.pLast==='hands'){wpt(w,.25,1.24,.34,_T1);wpt(w,-.25,1.24,.34,_T2);wpt(w,.5,-1,-.2,_P1).sub(w.root.position);wpt(w,-.5,-1,-.2,_P2).sub(w.root.position);ik2(R,R.uaL,R.laL,R.fL,_T1,_P1,k);if(!(R.k>.02))ik2(R,R.ua,R.la,R.f,_T2,_P2,k)}
  else if(R.pLast==='wave'){const t=(G.simT||0)*7;wpt(w,-.32+Math.sin(t)*.14,1.62,.12,_T2);wpt(w,-.6,-.3,-.4,_P2).sub(w.root.position);ik2(R,R.ua,R.la,R.f,_T2,_P2,k)}
  else if(R.pLast==='mouth'&&!(R.k>.02)&&R.head){R.head.getWorldPosition(_T2);_T2.sub(w.root.position);wpt(w,-.05,_T2.y+.06,.33,_T2);wpt(w,-.4,-1,-.1,_P2).sub(w.root.position);ik2(R,R.ua,R.la,R.f,_T2,_P2,k);
   wpt(w,.1,.95,.22,_T1);wpt(w,.6,-1,-.3,_P1).sub(w.root.position);ik2(R,R.uaL,R.laL,R.fL,_T1,_P1,k*.8)}}
 R.k+=((R.on?1:0)-R.k)*Math.min(1,dt*6);if(R.phone)R.phone.visible=R.k>.3;if(R.k<.02||!R.ua||!R.la||!R.f||!R.head)return;
 if(w.cur!=='Idle'&&w.cur!=='Walk'&&w.cur!=='Run')return;
 const k=R.k;dirL(w,-.45,-.75,.25,_d);aimDir(R,R.ua,R.la,_d,.95*k);
 // 아래팔: 주먹이 오른쪽 귀 옆으로
 R.head.getWorldPosition(_s);dirL(w,-1,0,0,_d);_s.addScaledVector(_d,.13);dirL(w,0,0,1,_d);_s.addScaledVector(_d,.02);
 R.la.getWorldPosition(_a);_d.copy(_s).sub(_a).normalize();aimDir(R,R.la,R.f,_d,k)}
const HANDLE_Y=.78;// 들것 그룹(높이 0.8배) 안 손잡이 높이 → 실제 약 0.62m
function addHandles(st){if(!st||st.userData.handles)return;st.userData.handles=true;[-.3,.3].forEach(x=>[-1,1].forEach(sd=>{S.box(.045,.045,.3,'#a7adb3',x,HANDLE_Y,sd*1.17,st);S.box(.06,.06,.2,'#263238',x,HANDLE_Y,sd*1.23,st)}));STRS.add(st)}
function pose(w,name){rig(w).pose=name||null}
function phone(w,on){const R=rig(w);R.on=on;if(on&&!R.phone&&R.f){const m=new THREE.Mesh(new THREE.BoxGeometry(.075,.15,.014),new THREE.MeshStandardMaterial({color:'#1b1f24',roughness:.3}));w.g.updateMatrixWorld(true);R.f.getWorldScale(_s);m.scale.set(1/_s.x,1/_s.y,1/_s.z);m.position.set(0,.07/_s.y,.03/_s.z);m.visible=false;R.f.add(m);R.phone=m}}
function crouch(w,on){const R=rig(w);if(R.crouch&&!on){const a=w.acts.PickUp;if(a)a.paused=false;S.play(w,'Idle')}R.crouch=on}
[...W,...OFF,...(S.medics||[])].forEach(rig);addHandles(S.stretcher);

// ---------- 머리 위 외침 말풍선 ----------
const TAGS=[];
function shout(w,txt,col,sec){const t=S.floatTag(txt,col||'#e53935');const k=.55;t.scale.multiplyScalar(k);scene.add(t);TAGS.push({t,w,s:sec||3})}
function stepTags(dt){for(let i=TAGS.length-1;i>=0;i--){const c=TAGS[i];c.s-=dt;const p=c.w.root.position;c.t.position.set(p.x,p.y+2.35,p.z);if(c.s<=0||!c.w.root.visible){scene.remove(c.t);c.t.material.map&&c.t.material.map.dispose();c.t.material.dispose();TAGS.splice(i,1)}}}

// ---------- 사고 대응 ----------
const WHERE={'추락':'2층 자재 반입구 아래','끼임':'프레스 라인','부딪힘':'지게차 통로','맞음':'완제품 선반 앞'};
let C=null;// 현재 사고 대응 상태
const mine=new Map();// 사람 → 내가 준 override
const okP=o=>o.root.visible&&o.root.parent===scene&&!o.dead&&!(o.absent>0)&&!o._hid&&o.role!=='지게차 운전'&&o.role!=='경비원';
function give(o,gen){o.exempt=true;o.override=gen;mine.set(o,gen)}
function isMine(o){return mine.has(o)&&o.override===mine.get(o)}
function holdLook(o,v){return (function*(){S.lookAtP(o,v);S.play(o,'Idle');while(true)yield})()}
function freeAt(x,z){const c=S.cell(x,z);return S.free(S.gridP,c[0],c[1])}
function* goLook(o,tg,v,run){yield* S.walk(o,tg,run);S.lookAtP(o,v);S.play(o,'Idle');while(true)yield}

function start(ev){const w=ev.w;const v=w.root.position.clone();if(v.y<2)v.y=0;
 C={ev,v,t:0,step:0,ring:[],caller:null,stopper:null,aider:null,arrived:false,noticed:new Set(),slots:[]};
 note(`사고 감지 [${ev.T.k}] ${w.name} @ ${v.x.toFixed(1)},${v.z.toFixed(1)} death=${ev.death}`);
 if(G.safe>0)log(`무재해 기록 중단 — ${G.safe}일에서 0일로`,'bad');G.safe=0;G.dayAcc=true}

const inFac=p=>Math.abs(p.x)<32.6&&p.z>-22.6&&p.z<22.8;
const POOL=()=>[...W,...OFF,...S.extras.filter(o=>/^보전/.test(o.role||''))];
// 다른 모듈(생산·보전·생활·행동 등)의 가로채기를 사고 대응이 넘겨받아도 되는 사람인지 — 사고 시나리오(index)가 직접 시킨 사람(면제), 재해자, 화재 부상자, 구급대원은 안 건드림
function preempt(o){if(!o.override||isMine(o))return false;if(C&&o===C.ev.w)return false;if(o.exempt&&!o._pdEx&&!o._mtEx)return false;if(o.cas&&!o.cas.done)return false;if(o.role==='구급대원'||o.cur==='Death'||o.state==='down')return false;return o.root.parent===scene}
function canTake(o){return !o.override||isMine(o)||preempt(o)}
function take(o,gen){const ov=o.override;if(ov&&!isMine(o)){try{ov.return()}catch(e){}}
 if(o.carry&&o.carry!==true&&o.carry.isObject3D&&!o._pdL){const fp=o.root.position.clone();fp.y=fp.y>2?S.MZ+.25:.2;try{S.dropItem(o,fp)}catch(e){}}
 if(o.cur==='SitDown'){S.replay(o,'StandUp')}give(o,gen)}
// 소리 듣고 깜짝 놀람: 돌아봄 + (뒷걸음 / 두 손 듦 / 손으로 입 가림) → 그 자리에서 사고 쪽을 봄
function* startle(o,v,kind,delay){yield* S.sleep(delay);if(o.cur==='StandUp')yield* S.sleep(.7);S.lookAtP(o,v);
 if(kind===0){S.replay(o,'RecieveHit');const p=o.root.position;let dx=p.x-v.x,dz=p.z-v.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;let t=0;while(t<.5){t+=G.dt;const nx=p.x+dx*1.1*G.dt,nz=p.z+dz*1.1*G.dt;if(p.y>2||freeAt(nx,nz)){p.x=nx;p.z=nz}yield}yield* S.sleep(.55)}
 else{S.play(o,'Idle');pose(o,kind===1?'hands':'mouth');yield* S.sleep(1.5);pose(o,null)}
 S.play(o,'Idle');while(true){S.lookAtP(o,v);yield}}
// 멀리 있는 사람: 하던 일 잠깐 멈추고 그쪽을 봄(몇 초 뒤 원래 하던 일로)
function* glance(o,v,sec){S.lookAtP(o,v);if(o.cur!=='SitDown')S.play(o,'Idle');let t=0;while(t<sec){t+=G.dt;yield}o.exempt=false;o.replan=true}
function notice(){// 주변 사람: 소리 듣고 돌아봄·놀람, 가까운 사람은 외침
 const {v,ev}=C;{const oth=W.filter(o=>o!==ev.w&&o.root.visible&&!o.dead&&o.role!=='지게차 운전').sort((a,b)=>a.root.position.distanceTo(ev.w.root.position)-b.root.position.distanceTo(ev.w.root.position));C.helperGuess=oth[0]||null}const ppl=POOL().filter(o=>o!==ev.w&&okP(o));
 ppl.sort((a,b)=>D2(a.root.position,v)-D2(b.root.position,v));const vin=inFac(v)||v.y>2;
 let k=0,j=0;const far=[];for(const o of ppl){const p=o.root.position,d=D2(p,v);const same=vin&&(inFac(p)||p.y>2);
  if(d>22||!same){if(same&&o.root.visible&&!o.override){far.push(o);give(o,glance(o,v,2.5+Math.random()*2.5))}continue}
  if(!canTake(o))continue;C.noticed.add(o);
  take(o,startle(o,v,j++%3,Math.min(.6,d*.025)+Math.random()*.15));
  if(k<3&&d<16){const txt=k===0?'사람 다쳤어요!':k===1?'기계 멈춰!':'119 불러요!';shout(o,txt,'#e53935',3.2);log(`${o.name} — "${txt}"`,'bad');k++}}
 note('알아차림: '+[...C.noticed].map(o=>o.name+'('+D2(o.root.position,v).toFixed(1)+'m)').join(', ')+(far.length?' · 멀리서 돌아봄: '+far.map(o=>o.name).join(', '):''))}

const RESV=o=>o===C.helperGuess||o.role==='반장'||o.role==='경리'||o.role==='안전관리자'||o.role==='사장';
function pickFree(pred,from){return POOL().filter(o=>o!==C.ev.w&&okP(o)&&!RESV(o)&&pred(o)&&canTake(o)&&(inFac(o.root.position)||o.root.position.y>2||D2(o.root.position,from)<15)).sort((a,b)=>D2(a.root.position,from)-D2(b.root.position,from))[0]}
function slotOK(x,z){if(!freeAt(x,z))return false;for(const s of C.slots)if(Math.hypot(s.x-x,s.z-z)<.95)return false;
 for(const o of [...W,...OFF])if(o.root.visible&&o.override&&!isMine(o)&&o!==C.ev.w&&Math.hypot(o.root.position.x-x,o.root.position.z-z)<1)return false;return true}
function ringSlot(from,R){const {v}=C;const gap=Math.atan2(0-v.x,24.2-v.z);// 구급대 들어올 쪽은 비워 둠
 const a0=Math.atan2(from.x-v.x,from.z-v.z);let best=null,bd=1e9;
 for(const r of [R,R+1,R+2])for(let i=0;i<36;i++){const a=i/36*Math.PI*2;let dg=Math.abs(Math.atan2(Math.sin(a-gap),Math.cos(a-gap)));if(dg<.6)continue;
  const x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a)*r;if(!slotOK(x,z))continue;let da=Math.abs(Math.atan2(Math.sin(a-a0),Math.cos(a-a0)));const sc=da+(r-R)*.8;if(sc<bd){bd=sc;best=V(x,0,z)}}
 if(best)C.slots.push(best);return best}

function roles(){const {ev,v}=C;const T=ev.T;for(const o of C.noticed)if(okP(o)&&!o.override&&!o.exempt)give(o,holdLook(o,v));const giveT=(o,g)=>{if(isMine(o)||!o.override)give(o,g);else take(o,g)};
 // 1) 기계 비상정지
 let st=null,stTg=null,stTxt='';
 if(T.k==='끼임'){const pr=S.presses[ev.w.idx];st=pickFree(o=>o.role==='프레스'||o.role==='조립',v);if(pr){stTg=S.freeV(V(pr.spot.x+1.3,0,pr.spot.z-.4))}stTxt=`${'{n}'} — 프레스 비상정지 버튼 누름, 주전원 차단·잠금(재가동 금지 표지)`}
 else if(T.k==='추락'){st=pickFree(o=>o.role==='2층 작업발판',v)||pickFree(()=>true,v);stTxt=`${'{n}'} — 천장크레인 펜던트 비상정지 잠금 확인, "재가동 금지" 표지 걸고 짐 아래 출입 통제`}
 else if(T.k==='부딪힘'){log('지게차 운전원 — 급정지, 시동 끄고 주차 브레이크 채움','bad');st=pickFree(o=>o.role==='포장'||o.role==='조립'||o.role==='검수',v);stTxt=`${'{n}'} — 컨베이어 비상정지 줄 당김, 통로 양쪽 지게차 진입 막음`}
 else{st=pickFree(o=>o.role!=='반장',v);stTxt=`${'{n}'} — 지게차·크레인 정지 신호, 선반 위 추가 낙하물 확인`}
 if(st){if(!stTg){const d=st.root.position.clone().sub(v).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize().multiplyScalar(2.6);stTg=st.root.position.y>2?st.root.position.clone():S.freeV(v.clone().add(d))}
  C.stopper=st;giveT(st,(function*(){yield* S.walk(st,stTg,true);S.lookAtP(st,v);S.replay(st,'PickUp');yield* S.sleep(.6);log(stTxt.replace('{n}',st.name),'bad');shout(st,'비상정지!','#c62828',2.5);yield* S.sleep(.8);S.play(st,'Idle');
   const sl=ringSlot(st.root.position,4.2);if(sl&&st.root.position.y<2)yield* S.walk(st,sl);S.lookAtP(st,v);S.play(st,'Idle');while(true)yield})());note('비상정지 담당: '+st.name)}
 // 2) 119 신고(휴대폰 귀에)
 const ca=pickFree(o=>o!==st&&o.role!=='반장',v);
 if(ca){C.caller=ca;giveT(ca,(function*(){S.lookAtP(ca,v);if(ca.root.position.y<2&&D2(ca.root.position,v)>9){const d=ca.root.position.clone().sub(v).setY(0).normalize().multiplyScalar(6);yield* S.walk(ca,S.freeV(v.clone().setY(0).add(d)),true);S.lookAtP(ca,v)}S.play(ca,'Idle');phone(ca,true);shout(ca,'119죠? 사고 났어요!','#c62828',3);if(D2(ca.root.position,v)<4){const d=ca.root.position.clone().sub(v).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize().multiplyScalar(4.6);if(ca.root.position.y<2)yield* S.walk(ca,S.freeV(v.clone().add(d)));S.lookAtP(ca,v);S.play(ca,'Idle')}
   log(`${ca.name} — 휴대폰으로 119 신고 "${WHERE[T.k]||'공장 안'}에 ${T.k} 사고, 1명 ${ev.death?'의식·호흡 없어요':'다쳤어요, 의식 있어요'}. 정문으로 와 주세요"`,'bad');
   yield* S.sleep(2.5);log(ev.death?'119 상황실 — 신고 접수, 구급차 보냄 · 도착 전까지 가슴압박 계속하라고 안내':'119 상황실 — 신고 접수, 구급차 보냄 · 환자 움직이지 말고 출혈 부위 눌러 지혈하라고 안내','bad');
   while(!C||!C.arrived)yield;phone(ca,false);S.play(ca,'Idle');while(true){S.lookAtP(ca,v);yield}})());note('신고자: '+ca.name)}
 else log('반장 — 휴대폰으로 119 신고','bad');
 // 3) 남은 사람 역할: AED·구급함 가져오기 / 반장·안전관리자에게 보고 / 정문에서 구급차 안내 / 옆 기계 정지·통로 확보
 const used=new Set([st,ca].filter(Boolean));const pick=(pred,from)=>{const o=pickFree(x=>!used.has(x)&&pred(x),from||v);if(o)used.add(o);return o};const dropC=o=>{if(o.carry&&o.carry!==true&&o.carry.isObject3D&&!o._pdL){const fp=o.root.position.clone();fp.y=fp.y>2?S.MZ+.25:.2;try{S.dropItem(o,fp)}catch(e){}}};
 const gp=v.y>2?v.clone():v.clone().setY(0);const near=(o,r)=>o&&o.root.visible&&D2(o.root.position,v)<r;
 const backTo=function*(o,R){const sl=ringSlot(o.root.position,R);if(sl&&o.root.position.y<2)yield* S.walk(o,sl);S.play(o,'Idle');while(true){S.lookAtP(o,v);yield}};
 // (1) AED·구급함: 가장 가까운 AED(공장 뒷벽·복지동 복도)로 뛰어가 들고 옴
 {const E=window.FAC&&FAC.emergency&&FAC.emergency.aed;const aeds=(E&&E.length?E:[{x:3.0,z:-21.6}]).map(a=>V(a.x,0,a.z)).filter(a=>inFac(a)===inFac(gp)||!inFac(gp));
  const A=aeds.sort((a,b)=>D2(a,gp)-D2(b,gp))[0];const kf=A&&pick(()=>true,A);
  if(kf){C.kit=kf;const go=S.freeV(A.clone().add(V(0,0,A.z<0?.8:0)).add(V(A.z<0?0:-.8,0,0)));giveT(kf,(function*(){dropC(kf);shout(kf,'AED 가져올게요!','#2e7d32',2.5);yield* S.walk(kf,go,true);S.lookAtP(kf,A);S.replay(kf,'PickUp');yield* S.sleep(.6);
    const g=new THREE.Group();g.userData.aed=1;C.kitObj=g;S.box(.3,.34,.13,'#16a34a',0,0,0,g);S.box(.31,.08,.14,'#fafafa',0,.1,0,g);S.holdItem(kf,g);log(`${kf.name} — 벽의 AED·구급함 꺼내 들고 뛰어감`,'bad');
    const d0=kf.root.position.clone().sub(gp).setY(0);if(d0.lengthSq()<.01)d0.set(1,0,0);d0.normalize();yield* S.walk(kf,v.y>2?v.clone().addScaledVector(d0,1.3):S.freeV(gp.clone().addScaledVector(d0,1.4)),true);S.lookAtP(kf,v);S.replay(kf,'PickUp');yield* S.sleep(.5);
    const fp=kf.root.position.clone().addScaledVector(d0,-.6);fp.y=v.y>2?S.MZ+.25:.2;S.dropItem(kf,fp);C.kitAt=fp;log(ev.death?`${kf.name} — AED 도착, 패드 붙이고 "분석 중… 충격 필요" 안내대로 버튼, 다시 가슴압박`:`${kf.name} — 구급함 도착, 거즈·붕대 꺼내 응급처치 거듦`,'bad');yield* S.sleep(.8);yield* backTo(kf,4.2)})());note('AED·구급함: '+kf.name)}}
 // (2) 보고: 안전관리자·반장이 현장에 없으면 달려가 알림
 {const sm=OFF.find(o=>o.role==='안전관리자'&&o.root.visible&&!o.dead),bs=W.find(o=>o.role==='반장'&&o.root.visible&&!o.dead);const tg=(sm&&!near(sm,10))?sm:(bs&&!near(bs,10))?bs:null;
  const rp=tg&&pick(o=>o!==tg,tg.root.position);
  if(rp){C.reporter=rp;giveT(rp,(function*(){dropC(rp);let g=null,last=null,t=0;while(t<45){t+=G.dt;const tp=tg.root.position;if(D2(rp.root.position,tp)<1.8||!tg.root.visible)break;if(near(tg,5))break;
     if(!g||!last||D2(last,tp)>2){last=tp.clone();g=S.walk(rp,tp.y>2?tp.clone():S.freeV(tp.clone().setY(0)),true)}if(g.next().done)g=null;yield}
    S.lookAtP(rp,tg.root.position);S.play(rp,'Idle');shout(rp,`${tg.role}님! 사람 다쳤어요!`,'#e53935',3);log(`${rp.name} — ${tg.role} ${tg.name}에게 달려가 "${T.k} 사고, ${(w0=>w0+(((w0.charCodeAt(w0.length-1)-0xAC00)%28)?'이에요':'예요'))(WHERE[T.k]||'공장 안')}" 보고`,'bad');yield* S.sleep(1.2);yield* backTo(rp,6.5)})());note('보고: '+rp.name+' → '+tg.name)}}
 // (3) 구급차 안내: 공장 출입구 밖에서 손 흔들어 맞고, 도착하면 앞장서 현장까지
 {const GW=V(-2.4,0,27.0);const gd=pick(o=>o.root.position.y<2,GW);
  if(gd){C.guide=gd;giveT(gd,(function*(){dropC(gd);shout(gd,'제가 구급차 안내할게요!','#1565c0',2.5);yield* S.walk(gd,S.freeV(GW),true);S.lookAtP(gd,V(0,0,40));S.play(gd,'Idle');pose(gd,'wave');log(`${gd.name} — 공장 출입구 밖에서 구급차 기다림, 오면 손 흔들어 위치 알림`,'bad');
    while(!(C&&C.arrived))yield;yield* S.sleep(.6);pose(gd,null);shout(gd,'이쪽이에요! 따라오세요','#1565c0',3);log(`${gd.name} — 구급대원 앞장서 사고 현장까지 길 안내`,'bad');
    const d0=V(0,0,24.2).sub(gp).setY(0);if(d0.lengthSq()<.01)d0.set(0,0,1);d0.normalize();yield* S.walk(gd,S.freeV(gp.clone().addScaledVector(d0,5.5)));S.play(gd,'Idle');while(true){S.lookAtP(gd,v);yield}})());note('구급차 안내: '+gd.name)}}
 // (4) 2차 사고 예방: 주변 다른 기계 정지 + 통로 확보(지나가는 사람 막음)
 {const M=[];(S.presses||[]).forEach((p,k)=>{if(!(T.k==='끼임'&&k===ev.w.idx))M.push({n:`프레스 ${k+1}호기`,p:V(p.spot.x+1.3,0,p.spot.z-.4)})});(S.stations||[]).forEach((st2,k)=>M.push({n:`조립 ${k+1}번 컨베이어`,p:V(st2.spot.x,0,st2.spot.z-.5)}));
  const Ms=M.filter(m=>D2(m.p,gp)<16).sort((a,b)=>D2(a.p,gp)-D2(b.p,gp)).slice(0,2);const cl=Ms.length||v.y<2?pick(o=>o.root.position.y<2,Ms[0]?Ms[0].p:gp):null;
  if(cl){C.clearer=cl;giveT(cl,(function*(){dropC(cl);for(const m of Ms){yield* S.walk(cl,S.freeV(m.p),true);S.replay(cl,'PickUp');yield* S.sleep(.5)}
    const d0=V(0,0,24.2).sub(gp).setY(0);if(d0.lengthSq()<.01)d0.set(0,0,1);d0.normalize();const wp=S.freeV(gp.clone().addScaledVector(d0,7.5));yield* S.walk(cl,wp,true);
    log(`${cl.name} — ${Ms.length?Ms.map(m=>m.n).join('·')+' 비상정지, ':''}통로 자재 치우고 구급대 들어올 길 확보, 지나가는 사람 막음`,'bad');S.lookAtP(cl,gp.clone().addScaledVector(d0,20));S.play(cl,'Idle');pose(cl,'hands');yield* S.sleep(1.4);pose(cl,null);
    while(true){S.lookAtP(cl,gp.clone().addScaledVector(d0,20));yield}})());note('기계 정지·통로 확보: '+cl.name)}}
 // (5) 나머지: 4m 밖에 둥글게(최대 5명), 그 밖의 가까운 사람은 작업 멈추고 7m 밖 안전한 곳에서 대기(구급대 길 비움)
 let n=0,wt=0;for(const o of [...C.noticed]){if(used.has(o)||!isMine(o)||RESV(o))continue;const d=D2(o.root.position,v);
  if(d<20&&n<5){const sl=ringSlot(o.root.position,4.2);if(sl){n++;C.ring.push(o);dropC(o);give(o,goLook(o,sl,v,d<14))}}
  else if(d<10){const sl=ringSlot(o.root.position,7);if(sl){wt++;dropC(o);give(o,goLook(o,sl,v))}}}
 C.ringLog=C.ring.length;if(wt)log(`나머지 작업자 ${wt}명 — 작업 멈추고 7m 밖 안전한 곳에서 대기 (구급대 통로 비움)`);
 note('둘러섬: '+C.ring.map(o=>o.name).join(', '))}

// ---------- 사고 때 천장크레인: 비상정지 → 매단 짐(훅)을 사고 지점 밖으로 빼고 바닥 가까이 내림 → 그 뒤에 응급처치 접근 ----------
// (매달린 짐 아래에서 응급처치하던 문제 — 2차 사고 방지). 사고가 끝나면 원래 자리로 돌려놓고 크레인 다시 움직임(index craneBrain은 CRANE_HOLD 동안 멈춤)
const CR={on:false,save:null,phase:'',tgt:null};
function craneStart(v){const h=S.hookT;if(!h)return true;const d=Math.hypot(h.x-v.x,h.z-v.z);window.CRANE_HOLD=true;CR.on=true;CR.save=h.clone();
 if(d>=5){CR.phase='hold';log('천장크레인 비상정지 — 매단 짐이 사고 지점에서 떨어져 있음, 그 자리에 정지','bad');return true}
 let dx=h.x-v.x,dz=h.z-v.z;if(Math.hypot(dx,dz)<.3){dx=1;dz=0}const L=Math.hypot(dx,dz);const tx=Math.max(-11,Math.min(5.5,v.x+dx/L*5.5))/* 2026-12-10: 불량품 보관대(x 7~7.8) 위로 짐을 옮기지 않게 동쪽 한계 5.5 */,tz=Math.max(-20,Math.min(20,v.z+dz/L*5.5));
 // 짐을 매단 때만 바닥 가까이(1.8m) 내림 — 빈 훅은 내리지 않고 위(6.5m)로 올려 둠. 내릴 자리가 지게차(정비 중 포함) 3m 안이면 내리지 않음
 const hk=S.crane&&S.crane.children.filter(c=>c.isMesh)[3];const loaded=!!(hk&&hk.children.some(o=>!(o.userData&&o.userData.isModel)));
 const nearFk=S.fk&&Math.hypot(S.fk.position.x-tx,S.fk.position.z-tz)<3;
 CR.tgt=new THREE.Vector3(tx,loaded&&!nearFk&&h.y<6.3?1.8:Math.max(h.y,6.5),tz);CR.phase='away';log('천장크레인 비상정지 — 펜던트로 매단 짐을 사고 지점 밖으로 빼고 바닥 가까이 내림 (2차 사고 방지)','bad');return false}
function craneStep(dt){if(!CR.on)return;const h=S.hookT;
 const mv=(to,sp)=>{const d=to.clone().sub(h);const L=d.length();if(L<.02){h.copy(to);return true}h.addScaledVector(d,Math.min(1,sp*dt/L));return false};
 if(CR.phase==='away'){const lift=new THREE.Vector3(CR.tgt.x,h.y,CR.tgt.z);if(Math.hypot(h.x-CR.tgt.x,h.z-CR.tgt.z)>.05)mv(lift,2.6);else if(mv(CR.tgt,1.6)){CR.phase='hold';log('천장크레인 — 짐 내려놓음 확인, 사고 지점 위 매단 짐 없음')}}
 else if(CR.phase==='back'){const s=CR.save;if(Math.abs(h.y-s.y)>.05&&Math.hypot(h.x-s.x,h.z-s.z)>.05)mv(new THREE.Vector3(h.x,s.y,h.z),1.6);else if(mv(s,2.2)){CR.on=false;CR.phase='';window.CRANE_HOLD=false}}}
const craneClear=()=>!CR.on||CR.phase==='hold';
function firstAid(){const {ev,v}=C;// 처음 달려온 동료(index의 helper)가 쪼그려 앉아 응급처치
 const cand=[...W,...OFF].filter(o=>o!==ev.w&&o.root.visible&&o.override&&!isMine(o)&&!o.dead&&o.role!=='구급대원'&&D2(o.root.position,v)<2.2&&(o.v||0)<.1).sort((a,b)=>D2(a.root.position,v)-D2(b.root.position,v));
 const a=cand.find(o=>o.role!=='안전관리자'&&o.role!=='반장')||cand[0];if(!a)return false;C.aider=a;S.lookAtP(a,v);crouch(a,true);
 log(ev.death?`${a.name} — 불러도 반응·호흡 없음, 가슴압박(심폐소생술) 시작`:ev.inj.cut?`${a.name} — 깨끗한 천으로 상처 꾹 눌러 지혈, "움직이지 마세요, 구급차 와요"`:`${a.name} — 말 걸어 의식 확인, 목·허리 움직이지 않게 고정하고 지켜봄`,'bad');shout(a,ev.death?'정신 차려요!':'괜찮아요?','#ef6c00',3);note('응급처치: '+a.name);return true}

function step(dt){const {ev,v}=C;C.t+=dt;
 if(C.step===0&&ev.alarm&&C.t>.25){C.step=1;notice()}
 if(C.step===1&&C.t>2.6){C.step=2;roles()}
 if(C.step>=2&&!C.aider&&C.t>3&&C.t<40&&craneClear())firstAid();
 if(C.ringLog&&C.t>4){log(`주변 작업자 ${C.ringLog}명 — 4m 밖에 둘러서서 대기, 다른 사람 못 들어오게 막음`);C.ringLog=0}
 if(C.aider){const a=C.aider,want=!C.medicNear&&a.root.visible&&(a.v||0)<.1&&a.cur!=='Walk'&&a.cur!=='Run'&&D2(a.root.position,v)<2.4;if(want!==!!a._rp.crouch){crouch(a,want);if(!want&&C.medicNear&&!C.toldMedic){C.toldMedic=true;log(`${a.name} — 구급대원에게 다친 경위·상태 설명하고 비켜 줌`)}}}
 if(!C.medicNear&&S.medics.some(m=>m.root.visible&&D2(m.root.position,v)<2.6))C.medicNear=true;
 if(C.step===2&&!ev.death&&C.t>6){const sm=OFF.find(o=>o.role==='안전관리자'&&o.root.visible&&D2(o.root.position,v)<3);if(sm){C.step=3;log(`안전관리자 ${sm.name} — 구급상자 가져와 응급처치 도움, 구경꾼 4m 밖으로 통제`)}}
 // 구급차 실제 도착
 const amb=S.amb;if(!C.arrived&&amb.visible&&Math.hypot(amb.position.x,amb.position.z-30.6)<2&&!(amb.userData.v>.05)){C.arrived=true;log('119 구급차 도착 — 구급대원 2명 들것 들고 들어옴','bad');note('구급차 도착')}
 if(C.arrived&&!C.loaded&&!S.stretcher.visible&&!ev.w.root.visible){C.loaded=true;note('환자 싣고 출발')}
 // 들것 지나갈 때 길 비켜 줌
 if(S.stretcher.visible)for(const o of C.ring){if(!isMine(o))continue;const p=o.root.position,s=S.stretcher.position;const d=D2(p,s);if(d<1.5){const dx=(p.x-s.x)/(d||1),dz=(p.z-s.z)/(d||1);const nx=p.x+dx*dt*2.5,nz=p.z+dz*dt*2.5;if(freeAt(nx,nz)){p.x=nx;p.z=nz}}}}

function end(){if(!C)return;note('사고 대응 끝');if(C.kitObj){const g=C.kitObj;for(const o of [...W,...OFF])if(o.carry===g)o.carry=null;if(g.parent)g.parent.remove(g)}for(const o of [...W,...OFF])if(o._rp&&o._rp.pose)pose(o,null);if(C.aider)crouch(C.aider,false);for(const [o,g] of mine){if(o.override===g){o.override=null;o.exempt=false}o.replan=true}mine.clear();[...W,...OFF].forEach(o=>{if(o._rp&&o._rp.on)phone(o,false)});C=null}

// ---------- 화재: 반장 119 신고 자세 ----------
let fireCall=null,fireSM=null;
function fireStep(dt){const f=S.FIRE&&S.FIRE.state;
 if(f&&f.alarm&&!f._respStop&&!G.stop){f._respStop=true;G.stop=true;log('비상벨 — 전 공정 작업중지·기계 정지, 화재 구역 출입 금지 (진화조 외 대기)','bad')}
 if(f&&f.alarm&&!f._respSM&&f.phase!=='evac'){f._respSM=true;const sm=OFF.find(o=>o.role==='안전관리자'&&okP(o)&&!o.override);
  if(sm){const b=f.base.clone().setY(0);const d=sm.root.position.clone().sub(b).setY(0);if(d.lengthSq()<.01)d.set(0,0,1);d.normalize().multiplyScalar(4.5);fireSM=sm;
   give(sm,(function*(){log(`안전관리자 ${sm.name} — 비상벨 듣고 하던 일 멈추고 화재 현장으로 달려감`,'bad');yield* S.walk(sm,S.freeV(b.clone().add(d)),true);S.lookAtP(sm,b);S.play(sm,'Idle');
    log(`안전관리자 ${sm.name} — 초기 진화 상황 확인, 주변 사람 대피 유도·전원 차단 지시`,'bad');while(true){S.lookAtP(sm,b);yield}})())}}
 if(fireSM&&(!G.fire||!isMine(fireSM))){if(isMine(fireSM)){fireSM.override=null;fireSM.exempt=false}mine.delete(fireSM);fireSM.replan=true;fireSM=null}
 if(f&&f.called&&!f._respCall){f._respCall=true;const b=W.find(o=>o.role==='반장'&&o.root.visible)||OFF.find(o=>o.role==='안전관리자'&&o.root.visible);if(b){phone(b,true);fireCall={w:b,t:0};log(`${b.role} ${b.name} — 휴대폰으로 119 신고 "공장 ${f.T.where} 화재, 소화기로 안 꺼져요. 정문으로 와 주세요"`,'bad')}}
 if(fireCall){fireCall.t+=dt;if(fireCall.t>9||!G.fire){phone(fireCall.w,false);fireCall=null}}}

// ---------- 다수 사상자 구급 대응 (S.EMS) ----------
// 환자 수·중증도만큼 구급차 출동(차마다 구급대원 2명 + 들것), 여러 명이면 첫 도착 대원이 중증도 분류(START: 빨강·노랑·초록) 후 환자별로 1조씩 처치·이송.
const SEVL={red:'긴급(빨강)',yellow:'응급(노랑)',green:'비응급(초록)'},SEVC={red:'#c62828',yellow:'#f9a825',green:'#2e7d32'},SEVO={red:0,yellow:1,green:2};
const idleG=()=>(function*(){while(true)yield})();
function mkStretcher(col){const g=new THREE.Group();scene.add(g);g.scale.set(1,.8,1);S.box(.7,.12,2.1,'#f5f5f5',0,.85,0,g);S.box(.75,.08,2.2,col||'#d32f2f',0,.78,0,g);[[-.3,-.9],[.3,-.9],[-.3,.9],[.3,.9]].forEach(([x,z])=>S.box(.06,.75,.06,'#888',x,.38,z,g));addHandles(g);return g}
function lie(w){const a=w.acts.Death;if(!a)return;for(const k in w.acts){const x=w.acts[k];if(x!==a)x.stop()}a.reset();a.setEffectiveWeight(1);a.play();a.time=Math.max(0,a.getClip().duration-.02);w.cur='Death';w.mixer.update(0)}
function placeStr(a,b,str,c,ry){const fx=Math.sin(ry),fz=Math.cos(ry);str.position.set(c.x,0,c.z);str.rotation.y=ry;str.visible=true;a.root.position.set(c.x+fx*1.25,.15,c.z+fz*1.25);b.root.position.set(c.x-fx*1.25,.15,c.z-fz*1.25);a.root.rotation.y=b.root.rotation.y=ry}
function load(w,str){w.override=idleG();w.exempt=true;str.attach(w.root);w.root.position.set(0,.95,.9);w.root.rotation.set(0,Math.PI,0)}
function unload(w,str,at){scene.attach(w.root);w.root.position.set(at.x,.15,at.z);w.root.rotation.set(0,str.rotation.y,0)}
function placeC(a,b,str){const ry=a.root.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),p=a.root.position;str.position.set(p.x-fx*1.25,0,p.z-fz*1.25);str.rotation.y=ry;
 const bp=b.root.position,bx=p.x-fx*2.5,bz=p.z-fz*2.5;const mv=Math.hypot(bx-bp.x,bz-bp.z);bp.set(bx,p.y,bz);b.root.rotation.y=ry;S.gaitAnim(b,false,G.dt>0?mv/G.dt:0)}
function* carry(a,b,str,to){a.carry=true;b.carry=true;str.visible=true;const g=S.FIRE.walkT(a,to);while(!g.next().done){placeC(a,b,str);yield}placeC(a,b,str);a.carry=null;b.carry=null;S.play(a,'Idle');S.play(b,'Idle')}
function* both(...gs){let al=gs.slice();while(al.length){al=al.filter(g=>!g.next().done);if(al.length)yield}}
function plateTxt(m,txt){const cv=document.createElement('canvas');cv.width=160;cv.height=72;const c=cv.getContext('2d');c.fillStyle='#e0742e';c.fillRect(0,0,160,72);c.fillStyle='#fff';c.font=(txt.length>3?'900 36px':'900 46px')+' sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,80,38);
 const t=new THREE.CanvasTexture(cv);const p=new THREE.Mesh(new THREE.PlaneGeometry(.36,.16),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));p.position.set(0,1.2,-.2);p.rotation.y=Math.PI;m.root.add(p)}
const MEDP=[];
function medicGet(){let m=MEDP.find(p=>!p.inUse);if(!m){m=S.makePerson('ffs',{Shirt:'#e0742e',Vest:'#e0742e',Pants:'#1f2a44',Hat:'#f5f5f5',Stripe:'#dfe5ea',StripeS:'#dfe5ea',Shoes:'#1b1b1b',Skin:['#e8b98f','#d9a37a','#f0c9a4','#c99068'][MEDP.length%4]});plateTxt(m,'119 구급');if(window.PPE)window.PPE.apply(m,'medic');/* 119 구급대원: 주황 활동복(짧은 상의)·남색 바지·반사띠·흰 안전모·파란 니트릴 장갑·의료용 마스크(머리는 hair.js가 짧게) */m.role='구급대원';m.absent=0;m.dead=false;m.state='in';m.brain=idleG();S.extras.push(m);MEDP.push(m);rig(m)}
 m.inUse=true;m.exempt=true;m.override=idleG();m.carry=null;m.unitName=null;return m}
function medicFree(m){m.inUse=false;m.override=null;m.exempt=false;m.carry=null;crouch(m,false);m.root.visible=false;m.root.position.set(0,-50,0)}
let INC=null;const EGENS=[],PTAGS=[];
function ready(p){return !p.trapped||(p.w.cas&&p.w.cas.atT)}
function tagPat(p,by){if(p.tag||p.tagged||p.loaded)return;p.tagged=true;const t=S.floatTag(SEVL[p.sev],SEVC[p.sev]);t.scale.multiplyScalar(.5);scene.add(t);p.tag=t;PTAGS.push(p);
 const why={red:'의식 저하·호흡 약함',yellow:'보행 불가·호흡 빠름, 의식 있음',green:'걸을 수 있음'}[p.sev];log(`${by?(by.unitName||'구급대원')+' — ':''}중증도 분류: ${p.w.name} ${SEVL[p.sev]} (${why})`,'bad')}
function incident(list,opt){opt=opt||{};const first=!INC;if(!INC){INC={pats:[],units:[],T:opt.T||V(-8.2,0,42.6),triager:null,triaged:false,where:opt.where||''}}
 list.forEach(p=>{if(!INC.pats.some(q=>q.w===p.w)){const q=Object.assign({tag:null,assigned:null},p);INC.pats.push(q);q.counted=true;G.hurt++;G.dayAcc=true}});/* 부상자는 확인되는 때 바로 '부상' 숫자에 셈(옛: 병원 이송 뒤에야 세서, 분류소에 누운 사람이 있는데 화면은 부상 0) */
 const r=INC.pats.filter(p=>p.sev==='red').length,y=INC.pats.filter(p=>p.sev==='yellow').length,g=INC.pats.filter(p=>p.sev==='green').length;
 const n=Math.max(1,Math.min(3,r+y+(g&&!y?1:0)));const live=INC.units.filter(u=>u.state!=='gone').length,k0=INC.units.length;const add=Math.max(0,n-live);if(!add&&!first){log(`119 — 부상자 ${INC.pats.length}명으로 늘어남, 현장 구급대가 같이 처치`,'bad');return}
 log(`119 구급대 ${first?'출동 지령':'추가 출동'} — 구급차 ${add}대 (부상자 ${INC.pats.length}명${INC.pats.length>1?', 현장 중증도 분류 필요':''})`,'bad');
 for(let i=k0;i<k0+add;i++){const A={name:`구급차 ${i+1}호`,i,delay:5+(i-k0)*4.5,state:'wait',pats:[],g:S.FIRE.vModel('amb'),slot:null};A.slot=S.FIRE.claimSlot(['A1','A3','A2'],A,true);INC.units.push(A);EGENS.push(ambGen(A))}}
function nextPat(A){const un=INC.pats.filter(p=>!p.assigned);if(!un.length)return null;const multi=INC.pats.length>1;const ok=p=>ready(p)&&(!multi||p.tag);
 const ng=un.filter(p=>p.sev!=='green').sort((a,b)=>SEVO[a.sev]-SEVO[b.sev]);const wait=INC.units.filter(u=>u!==A&&!u.pats.length&&u.state!=='gone').length;
 const r=ng.find(ok);if(r)return r;if(ng.length>wait)return null;return un.find(p=>p.sev==='green'&&ok(p))||null}
function* triage(A){const {m1,m2}=A;const list=INC.pats.filter(q=>ready(q)&&!q.tagged&&!q.assigned).sort((a,b)=>a.w.root.position.distanceTo(A.rear)-b.w.root.position.distanceTo(A.rear));
 log(`${A.name} 구급대원 — 부상자 ${INC.pats.length}명, 먼저 중증도 분류(START) 시작`,'bad');
 for(const p of list){const pp=p.w.root.position;const d=m1.root.position.clone().sub(pp).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();
  yield* both(S.FIRE.walkT(m1,S.freeV(pp.clone().setY(0).addScaledVector(d,.9)),true),S.FIRE.walkT(m2,S.freeV(pp.clone().setY(0).addScaledVector(d,2)),true));S.lookAtP(m1,pp);S.lookAtP(m2,pp);crouch(m1,true);yield* S.sleep(1.3);crouch(m1,false);tagPat(p,m1)}
 INC.triaged=true;const c=k=>INC.pats.filter(p=>p.sev===k).length;log(`${A.name} — 분류 끝: 긴급 ${c('red')}·응급 ${c('yellow')}·비응급 ${c('green')} → 긴급 환자부터 이송`,'bad')}
function* treat(A,p){const {m1,m2,str}=A;const w=p.w;const pp=w.root.position.clone().setY(0);
 if(p.sev==='green'){yield* S.FIRE.walkT(m1,S.freeV(pp.clone().add(V(.8,0,.4))),true);S.lookAtP(m1,pp);crouch(m1,true);yield* S.sleep(1.8);crouch(m1,false);log(`${A.name} 구급대원 — ${w.name} 상처 부위 식히고 드레싱, 걸어서 구급차로`,'bad');yield* walkIn(A,p);return}
 // 들것 들고 환자에게
 const ry0=Math.atan2(pp.x-A.rear.x,pp.z-A.rear.z);placeStr(m1,m2,str,A.rear.clone().add(V(Math.sin(ry0)*1.4,0,Math.cos(ry0)*1.4)),ry0);S.replay(m1,'PickUp');S.replay(m2,'PickUp');
 const d=A.rear.clone().sub(pp).setY(0).normalize();yield* carry(m1,m2,str,S.freeV(pp.clone().addScaledVector(d,1.6)));
 S.lookAtP(m1,pp);S.lookAtP(m2,pp);crouch(m1,true);crouch(m2,true);if(w._rp&&w._rp.crouch)crouch(w,false);
 log(p.sev==='red'?`${A.name} — ${w.name} 기도 확보·산소 투여, 의식 저하 → 긴급 이송 준비`:`${A.name} — ${w.name} 산소 투여·활력징후 측정, 들것으로 옮김`,'bad');yield* S.sleep(p.sev==='red'?3.5:2.6);crouch(m1,false);crouch(m2,false);
 lie(w);const ry=Math.atan2(A.rear.x-pp.x,A.rear.z-pp.z);placeStr(m1,m2,str,pp,ry);load(w,str);yield* S.sleep(.5);
 yield* carry(m1,m2,str,S.freeV(A.rear.clone().addScaledVector(d,-.2)));S.replay(m1,'PickUp');S.replay(m2,'PickUp');yield* S.sleep(.9);
 scene.attach(w.root);w.root.visible=false;str.visible=false;p.loaded=true}
function* walkIn(A,p){const w=p.w;if(w._rp&&w._rp.crouch)crouch(w,false);w.override=idleG();w.exempt=true;S.play(w,'Idle');
 yield* both(S.FIRE.walkT(A.m1,S.freeV(A.rear.clone().add(V(.9,0,0)))),S.FIRE.walkT(w,S.freeV(A.rear.clone().add(V(-.9,0,0)))));S.replay(w,'PickUp');yield* S.sleep(.6);w.root.visible=false;p.loaded=true}
function finishPat(p){const w=p.w;if(w.root.parent!==scene)scene.attach(w.root);w.root.visible=false;w.root.position.set(0,-50,0);w.state='home';w.absent={red:5,yellow:3,green:1}[p.sev];w.override=null;w.exempt=false;w.replan=true;if(w.cas)w.cas.done=true;
 if(!p.counted){G.hurt++;G.dayAcc=true}if(S.FIRE&&S.FIRE.unbusy)S.FIRE.unbusy(w);if(p.tag){scene.remove(p.tag);p.tag=null}}
function* ambGen(A){const FI=S.FIRE;yield* S.sleep(A.delay);if(!A.slot)A.slot=yield* FI.waitSlot(A,['A1','A3','A2'],true);{let t=0;while(FI.enterBlocked(A)&&t<60){t+=G.dt;yield}}while(!FI.spawnClear(A.g))yield;const g=A.g;g.position.set(140,0,50.6);g.rotation.y=-Math.PI/2;g.userData.v=8;g.visible=true;S.MOVERS.push(g);A.state='drive';log(`${A.name} 출동 — 사이렌 울리며 접근`,'bad');
 yield* FI.gateIn(A,g);yield* FI.drv(g,FI.routeIn(A.slot),{v:10});FI.gateFree(A);g.userData.parked=true;g.userData.gdDone=true;A.state='park';
 A.rear=g.localToWorld(V(0,0,g.userData.zmin-1.2)).setY(0);A.m1=medicGet();A.m2=medicGet();A.m1.unitName=A.m2.unitName=A.name+' 구급대원';A.str=mkStretcher();A.str.visible=false;
 [A.m1,A.m2].forEach((m,k)=>{const p=g.localToWorld(V(k?1.5:-1.5,0,g.userData.zmax-1.3));m.root.position.set(p.x,.15,p.z);m.root.rotation.y=g.rotation.y+(k?-1:1)*Math.PI/2;m.root.visible=true;S.play(m,'Idle')});
 log(`${A.name} 도착 (${A.slot.id}) — 구급대원 2명 하차`,'bad');yield* S.sleep(.6);
 yield* both(S.FIRE.walkT(A.m1,S.freeV(A.rear.clone().add(V(.8,0,0)))),S.FIRE.walkT(A.m2,S.freeV(A.rear.clone().add(V(-.8,0,0)))));
 let p=null;let t=0;while(true){if(INC.pats.length>1&&!INC.triaging&&INC.pats.some(q=>ready(q)&&!q.tagged&&!q.assigned)){INC.triaging=true;yield* triage(A);INC.triaging=false}
  p=nextPat(A);if(p)break;if(INC.pats.every(q=>q.assigned)||t>300)break;t+=G.dt;yield}
 if(p){p.assigned=A;A.pats.push(p);yield* treat(A,p);
  if(p.sev!=='red'){for(const q of INC.pats.filter(q=>!q.assigned&&q.sev==='green'&&ready(q)&&(INC.pats.length<2||q.tag)).slice(0,2)){q.assigned=A;A.pats.push(q);yield* S.FIRE.walkT(A.m1,S.freeV(q.w.root.position.clone().setY(0).add(V(.8,0,.4))),true);S.lookAtP(A.m1,q.w.root.position);crouch(A.m1,true);yield* S.sleep(1.5);crouch(A.m1,false);log(`${A.name} — ${q.w.name} 응급처치 후 같이 태움(경상자 동승)`,'bad');yield* walkIn(A,q)}}}
 // 탑승·출발
 const dz=[g.localToWorld(V(-1.5,0,g.userData.zmax-1.3)),A.rear];yield* both(S.FIRE.walkT(A.m1,S.freeV(dz[1])),S.FIRE.walkT(A.m2,S.freeV(dz[0].setY(0))));medicFree(A.m1);medicFree(A.m2);scene.remove(A.str);
 if(A.pats.length){log(`${A.name} — ${A.pats.map(q=>q.w.name+' '+SEVL[q.sev]).join('·')} 병원 이송`,A.pats.some(q=>q.sev==='red')?'bad':'flow');A.pats.forEach(finishPat)}else log(`${A.name} — 이송할 환자 없음, 귀소`);
 {let t=0;while(FI.exitBlocked(A)&&t<240){t+=G.dt;yield}}yield* FI.leaveGate(A,g,A.slot);
 g.visible=false;const i=S.MOVERS.indexOf(g);if(i>=0)S.MOVERS.splice(i,1);FI.freeSlot(A.slot);scene.remove(g);A.state='gone';
 if(INC&&INC.units.every(u=>u.state==='gone')){INC.pats.forEach(q=>{if(!q.loaded&&q.w.cas&&!q.w.cas.done){finishPat(q)}});INC=null;log('구급 대응 종료 — 부상자 전원 병원 이송','flow')}}
function emsStep(dt){for(let i=EGENS.length-1;i>=0;i--){let d=false;try{d=EGENS[i].next().done}catch(e){console.warn('ems',e);d=true}if(d)EGENS.splice(i,1)}
 if(INC&&INC.triaged&&!INC.triaging)for(const p of INC.pats)if(!p.tagged&&!p.loaded&&ready(p)){const m=INC.units.find(u=>u.m1&&u.m1.inUse);tagPat(p,m&&m.m1)}
 for(let i=PTAGS.length-1;i>=0;i--){const p=PTAGS[i];if(!p.tag){PTAGS.splice(i,1);continue}const q=new THREE.Vector3();p.w.root.getWorldPosition(q);p.tag.position.set(q.x,q.y+(p.w.cur==='Death'?1.1:2.1),q.z)}
 if(INC&&(S.eveAfter?S.eveAfter(S.EVE.HARD):S.PH()==='밤')){/* 밤도 낮 빠르기(2026-12-10) — 구급 대응은 끝까지 하고, 18:30에도 남으면 마지막 안전장치로 정리 */EGENS.length=0;INC.units.forEach(u=>{if(u.m1)medicFree(u.m1);if(u.m2)medicFree(u.m2);if(u.str)scene.remove(u.str);if(u.g){u.g.visible=false;scene.remove(u.g);const i=S.MOVERS.indexOf(u.g);if(i>=0)S.MOVERS.splice(i,1)}S.FIRE.freeSlot(u.slot);S.FIRE.gateFree(u)});INC.pats.forEach(q=>{if(q.tag)scene.remove(q.tag)});INC=null}}
S.EMS={incident,mkStretcher,lie,placeStr,load,unload,carry,busy:()=>!!INC,get inc(){return INC}};

// ---------- 길찾기 격자: 복지동 벽을 들것 격자(gridS)에도 반영, 서 있는 차량은 장애물로 ----------
// (구급대 들것이 벽·시설·주차된 차를 뚫고 지나가던 문제)
const NAV={staticP:null,ready:false,st:new Map(),t:0};
function navInit(){if(NAV.ready)return;const P=S.gridP,Sg=S.gridS;if(!P||!Sg)return;if(window.FAC&&!window.FAC.navReady)return;
 for(let i=0;i<P.length;i++)if(P[i])Sg[i]=1;NAV.staticP=P.slice();NAV.ready=true}
const GX0=window.NAVG.GX0,GZ0=-27,CSZ=.5,GWN=window.NAVG.GW;
function fp(c){const u=c.userData;if(u._fp)return u._fp;let z0=u.zmin,z1=u.zmax;if(z0==null){const r=c.rotation.y,p=c.position.clone();c.rotation.y=0;c.position.set(0,0,0);c.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(c);c.rotation.y=r;c.position.copy(p);c.updateMatrixWorld(true);z0=bb.min.z;z1=bb.max.z;if(!isFinite(z0)){z0=-2.7;z1=2.7}}
 return u._fp={z0,z1,hw:1.2}}
function stampV(c,on){const rec=NAV.st.get(c);if(!on){if(rec){rec.cells.forEach(([g,i])=>g[i]=0);NAV.st.delete(c)}return}
 const f=fp(c),ry=c.rotation.y,cs=Math.cos(ry),sn=Math.sin(ry),px=c.position.x,pz=c.position.z;const sig=px.toFixed(2)+','+pz.toFixed(2)+','+ry.toFixed(3);if(rec&&rec.sig===sig)return;if(rec)stampV(c,false);
 const cells=[];const P=S.gridP,Sg=S.gridS;const R=Math.max(Math.abs(f.z0),Math.abs(f.z1))+2;
 const i0=Math.round((px-R-GX0)/CSZ),i1=Math.round((px+R-GX0)/CSZ),j0=Math.round((pz-R-GZ0)/CSZ),j1=Math.round((pz+R-GZ0)/CSZ);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i<0||i>=GWN||j<0)continue;const k=j*GWN+i;if(k>=P.length)continue;const x=GX0+i*CSZ-px,z=GZ0+j*CSZ-pz;const lx=x*cs-z*sn,lz=x*sn+z*cs;
  const inR=pad=>Math.abs(lx)<f.hw+pad&&lz>f.z0-pad&&lz<f.z1+pad;if(inR(.3)&&!P[k]){P[k]=1;cells.push([P,k])}if(inR(.7)&&!Sg[k]){Sg[k]=1;cells.push([Sg,k])}}
 NAV.st.set(c,{sig,cells})}
function navTick(){navInit();if(!NAV.ready)return;
 for(const c of [S.amb,S.pol,S.insp,...(S.MOVERS||[])]){if(!c)continue;const p=c.position;const u=c.userData;const still=c.visible&&!(u.v>.05)&&p.z>23.5&&p.z<46&&Math.abs(p.x)<40&&u._lp&&Math.hypot(p.x-u._lp.x,p.z-u._lp.z)<.01;u._lp=p.clone();stampV(c,still)}
 for(const c of [...NAV.st.keys()])if(!c.visible||!c.parent)stampV(c,false)}
function blockedStatic(x,z){if(!NAV.staticP)return false;const i=Math.round((x-GX0)/CSZ),j=Math.round((z-GZ0)/CSZ);return !!NAV.staticP[j*GWN+i]}
// ---------- 가드레일 문(지게차 구역 출입문) 열기·지키기 + 구급 들것 실제 길로 운반 ----------
// 사고 지점까지 들것 길이 가드레일을 지나야 할 때만: 가까운 작업자가 지게차 정지 확인 → 문을 열고(문짝 회전) 옆에서 지킴 → 환자 들것이 문을 다 빠져나가면 닫고 잠금.
// 길이 문을 안 지나면(가드레일 밖 사고) 문은 닫힌 채. 들것 폭보다 좁은 문은 길찾기에서 빼고 넓은 문으로 돌아감.
// 길찾기 격자: 닫힌 문은 사람 격자(gridP)·들것 격자(gridS) 모두 막힘, 연 문만 뚫림. 들것·구급대원은 순간이동 없이 길을 따라 걸음(손잡이 잡고 운반, 환자는 그 자리에서 들것으로 옮김).
const GH_=176,STR_W=1.05;// 들것 폭 0.75 + 양옆 0.15
const GTS=[];let GREADY=false;const GNAME=[[-.4,8.2,'메인 통로 북쪽 비상문'],[-.4,12.2,'메인 통로 남쪽 비상문'],[10.6,-10.5,'물류구역 관계자 출입문'],[9.8,12.2,'운전원 출입문'],[-26.6,-14.4,'2호기 운전원 출입문'],[25.5,19,'도크 길 동쪽 비상문'],[17.5,19,'도크 길 서쪽 비상문']];
const gk=(x,z)=>{const i=Math.round((x-GX0)/CSZ),j=Math.round((z-GZ0)/CSZ);return (i<0||j<0||i>=GWN||j>=GH_)?-1:j*GWN+i};
const gxz=k=>[GX0+(k%GWN)*CSZ,GZ0+((k/GWN)|0)*CSZ];
function staticRects(){const gs=new Set(S.GATES);const r=[];for(const o of S.OB)if(!gs.has(o))r.push(o);if(window.FAC&&FAC.obstacles)for(const o of FAC.obstacles)r.push(o);return r}
function hitR(R,x,z,inf){for(const r of R)if(x>r[0]-inf&&x<r[2]+inf&&z>r[1]-inf&&z<r[3]+inf)return true;return false}
function gInit(){if(GREADY||!NAV.ready||!S.GATES||!S.GATES.length||!S.ZONES)return;GREADY=true;const R=staticRects();const Sg=S.gridS;
 // 들것 격자: 지게차 구역 안은 원래 막혀 있었음(사람 격자 복사) → 비상 때 구조대가 지나가야 하므로 실제 장애물(가드레일·기계 0.75m)만 막음
 for(let k=0;k<Sg.length;k++){const [x,z]=gxz(k);if(!S.ZONES.some(r=>x>r[0]-.6&&x<r[2]+.6&&z>r[1]-.6&&z<r[3]+.6))continue;Sg[k]=hitR(R,x,z,.75)?1:0}
 S.GATES.forEach((r,i)=>{const cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2,dx=r[2]-r[0],dz=r[3]-r[1],ax=dx>dz;const L=(ax?dx:dz)-.1;
  const u=ax?V(1,0,0):V(0,0,1),n=ax?V(0,0,1):V(1,0,0);let mesh=null,bd=.08;for(const o of scene.children){if(!o.isGroup||o.children.length<5||Math.abs(o.position.y)>.01)continue;const d=Math.hypot(o.position.x-cx,o.position.z-cz);if(d<bd){bd=d;mesh=o}}
  const nm=(GNAME.find(q=>Math.hypot(q[0]-cx,q[1]-cz)<.6)||[0,0,'가드레일 문'])[2];
  const g={i,r,c:V(cx,0,cz),L,u,n,mesh,name:nm,ok:L>=STR_W,open:false,anim:0,want:0,side:1,hs:-1,pivot:null,cellsP:[],band:[],carve:[],orig:new Map(),guard:null,closeReq:false,auto:false};
  // 사람 격자 문 칸(다른 장애물 없는 칸만)
  for(let x=r[0]-.6;x<=r[2]+.6;x+=CSZ/2)for(let z=r[1]-.6;z<=r[3]+.6;z+=CSZ/2){const k=gk(x,z);if(k<0||g.cellsP.includes(k))continue;const [px,pz]=gxz(k);if(px>r[0]-.35&&px<r[2]+.35&&pz>r[1]-.35&&pz<r[3]+.35&&!hitR(R,px,pz,.35))g.cellsP.push(k)}
  // 들것 격자: 닫힘 띠(문 폭+0.1, 앞뒤 0.9) / 열림 통로(가운데 줄 + 폭-0.35, 앞뒤 1.3)
  const ci=Math.round(((ax?cx:cz)-(ax?GX0:GZ0))/CSZ);
  for(let a=-L/2-1;a<=L/2+1;a+=CSZ/2)for(let b=-1.4;b<=1.4;b+=CSZ/2){const x=cx+u.x*a+n.x*b,z=cz+u.z*a+n.z*b;const k=gk(x,z);if(k<0||g.orig.has(k))continue;g.orig.set(k,Sg[k]);const [px,pz]=gxz(k);const la=(px-cx)*u.x+(pz-cz)*u.z,lb=(px-cx)*n.x+(pz-cz)*n.z;
   if(Math.abs(la)<=L/2+.15&&Math.abs(lb)<=.95)g.band.push(k);const col=Math.round(((ax?px:pz)-(ax?GX0:GZ0))/CSZ);if((Math.abs(la)<=Math.max(0,L/2-.35)||col===ci)&&Math.abs(lb)<=1.3&&!hitR(R.filter(q=>!S.FENCE.includes(q)),px,pz,.4))g.carve.push(k)}
  GTS.push(g)});
 GTS.forEach(g=>gSetS(g,false))}
function gSetS(g,open,G2){const Sg=G2||S.gridS;for(const [k,v] of g.orig)Sg[k]=v;if(open){for(const k of g.carve)Sg[k]=0}else for(const k of g.band)Sg[k]=1}
function gSetP(){if(!GREADY||!S.gridP)return;const acc=!!(G.stop&&G.ev&&!G.fire);if(!acc)return;const P=S.gridP;for(const g of GTS){const v=g.open?0:1;for(const k of g.cellsP)P[k]=v}}
// 문짝 회전: 경첩 쪽 끝을 축으로 90° (side 쪽으로)
function gPivot(g){if(g.pivot||!g.mesh)return;const h=g.c.clone().addScaledVector(g.u,g.hs*g.L/2);const pv=new THREE.Group();pv.position.copy(h);scene.add(pv);pv.attach(g.mesh);g.pivot=pv;
 const ud=g.u.clone().multiplyScalar(-g.hs),nd=g.n.clone().multiplyScalar(g.side);let ph=Math.atan2(nd.x,nd.z)-Math.atan2(ud.x,ud.z);g.phi=Math.atan2(Math.sin(ph),Math.cos(ph))}
function gAnim(dt){for(const g of GTS){const tgt=g.want?1:0;if(g.anim===tgt&&!(g.pivot&&g.anim===0))continue;if(tgt&&!g.pivot)gPivot(g);if(!g.pivot){g.anim=tgt;continue}
  g.anim+=Math.sign(tgt-g.anim)*Math.min(Math.abs(tgt-g.anim),dt/1.6);const e=g.anim*g.anim*(3-2*g.anim);g.pivot.rotation.y=g.phi*e;
  const op=g.anim>.8;if(op!==g.open){g.open=op;gSetS(g,op);gSetP()}
  if(g.anim===0&&!g.want){scene.attach(g.mesh);scene.remove(g.pivot);g.pivot=null}}}
// ---- 격자 도구 ----
function compL(g){const N=g.length,cc=new Int32Array(N).fill(-1);let id=0;const st=[];for(let k=0;k<N;k++){if(g[k]||cc[k]>=0)continue;cc[k]=id;st.push(k);while(st.length){const q=st.pop(),i=q%GWN;for(const nk of [i>0?q-1:-1,i<GWN-1?q+1:-1,q-GWN,q+GWN]){if(nk<0||nk>=N||g[nk]||cc[nk]>=0)continue;cc[nk]=id;st.push(nk)}}id++}return cc}
function nearF(g,x,z){let k=gk(x,z);if(k>=0&&!g[k])return k;const i0=Math.round((x-GX0)/CSZ),j0=Math.round((z-GZ0)/CSZ);for(let r=1;r<10;r++)for(let a=-r;a<=r;a++)for(const [di,dj] of [[a,-r],[a,r],[-r,a],[r,a]]){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=GWN||j>=GH_)continue;const q=j*GWN+i;if(!g[q])return q}return -1}
const NB8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function astarG(g,s,e,cost){if(s<0||e<0)return null;const N=g.length,gs=new Float32Array(N).fill(1e9),came=new Int32Array(N).fill(-1),cl=new Uint8Array(N);const ei=e%GWN,ej=(e/GWN)|0;const h=k=>{const dx=Math.abs(k%GWN-ei),dz=Math.abs(((k/GWN)|0)-ej);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 const hp=[];const push=(f,k)=>{hp.push([f,k]);let i=hp.length-1;while(i>0){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}};const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return t};
 gs[s]=0;push(h(s),s);let it=0;while(hp.length&&it++<60000){const [,k]=pop();if(cl[k])continue;cl[k]=1;if(k===e)break;const i=k%GWN,j=(k/GWN)|0;for(const [di,dj,c] of NB8){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GWN||nj>=GH_)continue;const nk=nj*GWN+ni;if(g[nk])continue;if(di&&dj&&(g[j*GWN+ni]||g[nj*GWN+i]))continue;const ng=gs[k]+c+(cost&&cost[nk]||0);if(ng<gs[nk]){gs[nk]=ng;came[nk]=k;push(ng+h(nk),nk)}}}
 if(!cl[e])return null;const out=[];for(let k=e;k!==-1;k=came[k])out.push(k);return out.reverse()}
function losG(g,a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/(CSZ*.4)));for(let s=0;s<=n;s++){const k=gk(a.x+(b.x-a.x)*s/n,a.z+(b.z-a.z)*s/n);if(k<0||g[k])return false}return true}
function smooth(g,pts){if(pts.length<3)return pts;const o=[pts[0]];let a=0;for(let b=2;b<pts.length;b++)if(!losG(g,pts[a],pts[b])){o.push(pts[b-1]);a=b-1}o.push(pts[pts.length-1]);return o}
// 길 계획: from→to 들것 길(문은 모두 열렸다고 보고 문 칸엔 벌점 → 문 없이 가능하면 문 안 지남). 지나는 문은 문 가운데를 수직으로 통과(앞뒤 2m 직선)
function gridAllOpen(){const g2=S.gridS.slice();for(const g of GTS)gSetS(g,g.ok,g2);return g2}
function planRoute(from,to){const g2=gridAllOpen();const cost=new Float32Array(g2.length);for(const g of GTS)if(g.ok)for(const k of g.carve)cost[k]=30;
 const s=nearF(g2,from.x,from.z),e=nearF(g2,to.x,to.z);const cells=astarG(g2,s,e,cost);if(!cells)return null;
 const crossed=[];cells.forEach((k,idx)=>{for(const g of GTS){if(!g.ok||!g.carve.includes(k))continue;let c=crossed.find(q=>q.g===g);if(!c){c={g,i0:idx,i1:idx};crossed.push(c)}c.i1=idx}});
 // 문 하나를 들어갔다 같은 쪽으로 나오면(문 칸만 스침) 문 안 씀
 const P=k=>{const [x,z]=gxz(k);return V(x,0,z)};const side=(g,p)=>Math.sign((p.x-g.c.x)*g.n.x+(p.z-g.c.z)*g.n.z);
 const real=crossed.filter(c=>{const a=P(cells[Math.max(0,c.i0-3)]),b=P(cells[Math.min(cells.length-1,c.i1+3)]);return side(c.g,a)!==side(c.g,b)&&side(c.g,a)!==0});
 const pts=[from.clone().setY(0)];let last=0;
 for(const c of real){const g=c.g,a=P(cells[Math.max(0,c.i0-3)]);const sd=side(g,a);let d=2;const ina=()=>g.c.clone().addScaledVector(g.n,sd*d),outa=()=>g.c.clone().addScaledVector(g.n,-sd*d);while(d>1.2&&(g2[gk(ina().x,ina().z)]||g2[gk(outa().x,outa().z)]))d-=.25;
  const seg=cells.slice(last,c.i0).map(P);const A=ina(),B=outa();const sm=smooth(g2,[pts[pts.length-1],...seg.filter(q=>q.distanceTo(A)>.3),A]);pts.push(...sm.slice(1),B);c.in=A;c.out=B;
  last=c.i1+1;while(last<cells.length&&P(cells[last]).distanceTo(B)<1.6)last++}
 const tail=smooth(g2,[pts[pts.length-1],...cells.slice(last).map(P),to.clone().setY(0)]);pts.push(...tail.slice(1));
 // 너무 가까운 점 정리
 const o=[pts[0]];for(let i=1;i<pts.length;i++)if(pts[i].distanceTo(o[o.length-1])>.05)o.push(pts[i]);
 let L=0;for(let i=1;i<o.length;i++)L+=o[i].distanceTo(o[i-1]);return {pts:o,gates:real.map(c=>({g:c.g,in:c.in,out:c.out})),L}}
// ---- 문 여는 사람 ----
function gateBusyPeople(){const s=new Set();if(C)[C.ev.w,C.caller,C.stopper,C.kit,C.reporter,C.guide,C.aider,C.helperGuess].forEach(o=>o&&s.add(o));for(const g of GTS)if(g.guard)s.add(g.guard);return s}
function gRequest(g,why){if(g.want||g.req)return;g.req={t:0,why};if(C)note('문 열기 요청: '+g.name+' ('+why+')')}
function gPick(g){// 지금 사람 격자에서 문 한쪽에 갈 수 있는 사람 중 가장 가까운 사람(역할 맡은 사람 제외, 정지 담당·통로 확보 담당 우선)
 const P=S.gridP;const cc=compL(P);const sides=[1,-1].map(sd=>{const p=g.c.clone().addScaledVector(g.n,sd*1.2);const k=nearF(P,p.x,p.z);return {sd,c:k>=0?cc[k]:-2}});
 const busy=gateBusyPeople();const pool=POOL().filter(o=>okP(o)&&!busy.has(o)&&o.root.position.y<2&&(o.role!=='구급대원')&&canTake(o));
 let best=null,bd=1e9;for(const o of pool){const q=o.root.position;const k=nearF(P,q.x,q.z);if(k<0)continue;const s=sides.find(x=>x.c===cc[k]);if(!s)continue;let d=D2(q,g.c);if(o===(C&&C.clearer))d-=6;if(d<bd){bd=d;best={o,sd:s.sd}}}return best}
function gSpots(g,sd){// 경첩 쪽(hs) 고르기: 문 밖(경첩 뒤)·side 쪽 0.7m 자리가 비어 있는 끝
 for(const hs of [-1,1]){const h=g.c.clone().addScaledVector(g.u,hs*g.L/2);const sp=h.clone().addScaledVector(g.u,hs*.6).addScaledVector(g.n,sd*.75);if(freeAt(sp.x,sp.z))return {hs,sp}}
 const h=g.c.clone().addScaledVector(g.u,-g.L/2);return {hs:-1,sp:S.freeV(h.addScaledVector(g.u,-.6).addScaledVector(g.n,sd*.75))}}
function* openerGen(g,o,sd){const {hs,sp}=gSpots(g,sd);g.hs=hs;g.side=sd;dropC0(o);shout(o,'문 열게요!','#1565c0',2.2);
 yield* S.walk(o,sp,true);S.lookAtP(o,g.c);S.play(o,'Idle');
 let t=0;while(S.fkMoving&&S.fkMoving()&&t<20){if(t===0){shout(o,'지게차 멈춰요!','#c62828',2);log(`${o.name} — 지게차 운전원에게 정지 신호, 지게차 멈출 때까지 문 안 엶`,'bad')}t+=G.dt;yield}
 const fp=S.fk.position;log(`${o.name} — 지게차 정지·시동 OFF 확인${Math.hypot(fp.x-g.c.x,fp.z-g.c.z)<12?' (문 옆 지게차 '+Math.hypot(fp.x-g.c.x,fp.z-g.c.z).toFixed(0)+'m)':''} → ${g.name} 잠금 풀고 엶 (구급 들것 통로)`,'bad');
 S.replay(o,'PickUp');yield* S.sleep(.6);g.want=1;S.play(o,'Idle');while(g.anim<1)yield;
 shout(o,'문 지킬게요','#1565c0',2);log(`${o.name} — ${g.name} 옆에서 지킴 (다른 사람·지게차 못 들어오게)`);
 while(!g.closeReq){S.lookAtP(o,g.c);yield}
 // 들것·구급대원이 문에서 2.5m 넘게 멀어질 때까지
 while([S.stretcher,...S.medics.map(m=>m.root)].some(r=>r.visible&&D2(r.position,g.c)<2.5))yield;
 S.lookAtP(o,g.c);S.replay(o,'PickUp');yield* S.sleep(.5);g.want=0;while(g.anim>0)yield;S.play(o,'Idle');g.closeReq=false;g.guard=null;
 log(`${o.name} — 환자 실려 나간 뒤 ${g.name} 닫고 잠금 · 지게차 운행 재개 가능`,'flow');shout(o,'문 닫았어요','#2e7d32',2);
 while(true){S.lookAtP(o,C?C.v:g.c);yield}}
function dropC0(o){if(o.carry&&o.carry!==true&&o.carry.isObject3D){const fp=o.root.position.clone();fp.y=fp.y>2?S.MZ+.25:.2;try{S.dropItem(o,fp)}catch(e){}}}
// 문 강제 개방: 맡은 사람이 못 오거나(다른 일에 빼앗김·길 막힘) 너무 늦으면 구급대원이 직접 엶 — 문짝은 들것 반대쪽으로
function gForce(g,from,why){if(g.want)return;const gd=g.guard;if(gd&&isMine(gd)){gd.override=null;gd.exempt=false;mine.delete(gd);gd.replan=true}g.guard=null;g.req=null;g.gw=0;
 const sd=Math.sign((from.x-g.c.x)*g.n.x+(from.z-g.c.z)*g.n.z)||1;const sp=gSpots(g,-sd);g.hs=sp.hs;g.side=-sd;g.want=1;note(`문 강제 개방: ${g.name} (${why})`);log(`${g.name} — 구급대원이 직접 잠금 풀고 엶 (맡은 사람이 늦어서)`,'bad')}
let FKH=null;
// 지게차 운전원이 운전원 출입문을 지날 때 열고 닫음(index.html fkDoor) — 평소 잠긴 비상문들과 따로
window.__drvDoor=function(on,nm){gInit();const g=GTS.find(q=>q.name===(nm||'운전원 출입문'));if(!g)return 1;if(on){g.drv=true;g.want=1}else{g.want=0}return g.anim};
function gTick(dt){gInit();if(!GREADY)return;
 // 문 맡은 사람 감시: 그 사람이 다른 일에 빼앗기면 다시 사람 찾고, 30초 안에 못 열면 구급대원이 직접 엶(예전엔 문 앞에서 들것이 하루 종일 기다림)
 if(G.ev&&!G.fire)for(const g of GTS){if(!g.guard||g.want){g.gw=0;continue}if(!isMine(g.guard)){note('문 담당 빠짐: '+g.guard.name+' → '+g.name+' 다시 사람 찾음');g.guard=null;g.gw=0;gRequest(g,'문 담당 다시');continue}
  if(C&&C.arrived)g.gw=(g.gw||0)+dt;if(g.gw>30){const st=S.stretcher;gForce(g,st.visible?st.position:(C?C.v:g.c),'문 담당 30초 지남')}}
 // 화재 비상: 모든 문 열어 둠(대피·진화), 끝나면 닫음
 if(G.fire&&G.stop){for(const g of GTS)if(!g.want){g.want=1;g.auto=true}}
 else for(const g of GTS)if(g.auto&&!G.fire){g.want=0;g.auto=false}
 // 사고 대응 중 문 요청 → 사람 붙이기(1초마다), 없으면 20초 뒤 구급대원이 직접 엶(자동)
 for(const g of GTS){if(!g.req)continue;if(g.want){g.req=null;continue}g.req.t+=dt;g.req.n=(g.req.n||0)-dt;if(g.req.n>0)continue;g.req.n=1;
  const pk=C&&gPick(g);if(pk){g.req=null;g.guard=pk.o;take(pk.o,openerGen(g,pk.o,pk.sd));note('문 담당: '+pk.o.name+' → '+g.name)}else if(g.req.t>20){g.req=null;g.side=1;g.hs=-1;g.want=1;log(`${g.name} — 열어 줄 사람이 없어 구급대원이 직접 열고 지나감`,'bad')}}
 // 사고 신고 직후: 구급차 들어올 길(구급차 뒤 → 환자 옆)에 문이 있으면 미리 열어 달라고 함
 if(C&&C.step>=2&&!C.gPlan&&C.v.y<2){C.gPlan=true;const cs=spotFor(C.ev.w);if(cs.length){const r=planRoute(V(0,0,34.3),cs[0].Sc);if(r){note(`구급 길 미리 계산: ${r.L.toFixed(0)}m, 문 ${r.gates.map(q=>q.g.name).join('·')||'없음'}`);if(r.gates.length){log(`구급대 들것이 지나갈 길에 가드레일 문(${r.gates.map(q=>q.g.name).join(', ')}) — 열고 지킬 사람 보냄`,'bad');for(const q of r.gates)gRequest(q.g,'구급대 들어올 길')}}}}
 // 지키는 사람 없이 연 문: 환자 지나가면 바로 닫음
 for(const g of GTS)if(g.closeReq&&g.want&&!g.auto&&!(g.guard&&isMine(g.guard))&&![S.stretcher,...S.medics.map(m=>m.root)].some(r=>r.visible&&D2(r.position,g.c)<2.5)){g.want=0;g.closeReq=false;g.guard=null;log(`${g.name} — 환자 지나간 뒤 닫고 잠금`,'flow')}
 // 사고 끝: 열린 문 닫기(지키던 사람 없으면 바로)
 if(!G.ev&&!G.fire)for(const g of GTS)if(g.want&&!g.auto&&!g.drv&&!(g.guard&&isMine(g.guard))){g.want=0;g.guard=null;g.closeReq=false}
 gAnim(dt);gSetP();for(const g of GTS)if(g.drv&&!g.want&&g.anim===0)g.drv=false;
 // 문이 열려 있는데 작업 재개(G.stop 해제)되면 닫힐 때까지 지게차 대기
 const anyOpen=GTS.some(g=>g.anim>0&&!g.auto&&!g.drv);if(anyOpen&&!G.stop&&!FKH&&S.F&&!S.F.override){FKH=(function*(){while(true)yield})();FKH.__tag='gate';S.F.override=FKH}
 if(FKH&&(!anyOpen||G.stop)){if(S.F.override===FKH)S.F.override=null;FKH=null}
 // 안전장치: 사고·화재가 끝났는데 문이 1분(시뮬) 넘게 열려 있어 지게차가 멈춰 있으면(문 지키던 사람의 일이 멈춤 등) 문 닫고 지키던 사람 풀어 줌 — 지게차가 도크 앞 '주차하러 가는 중'에서 이틀 동안 서 있던 것
 if(FKH&&!G.ev&&!G.fire){FKH.t=(FKH.t||0)+dt;if(FKH.t>60){for(const g of GTS)if(g.anim>0&&!g.auto&&!g.drv){const o=g.guard;if(o&&isMine(o)){mine.delete(o);o.override=null;o.exempt=false;o.replan=true}g.want=0;g.closeReq=false;g.guard=null;log(`${g.name} — 일 끝났는데 열려 있어 닫음(지게차 다시 운행)`,'flow')}FKH.t=0}}}
// ---- 들것 운반(순간이동 없음) ----
const STR=()=>S.stretcher;const HALF=1.3;
function ends(st){const f=V(Math.sin(st.rotation.y),0,Math.cos(st.rotation.y));return [st.position.clone().setY(0).addScaledVector(f,HALF),st.position.clone().setY(0).addScaledVector(f,-HALF)]}
function poseCrew(fr,rr,a,b){const st=STR();st.position.set((a.x+b.x)/2,st.position.y,(a.z+b.z)/2);st.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
 const mv=(m,p)=>{const q=m.root.position;const d=Math.hypot(p.x-q.x,p.z-q.z);q.x=p.x;q.z=p.z;q.y=(st.position.y||0)+.15;m.root.rotation.y=st.rotation.y;return d};const d1=mv(fr,a),d2=mv(rr,b);
 const sp=G.dt>0?Math.max(d1,d2)/G.dt:0;for(const m of [fr,rr]){S.play(m,sp>.05?'Walk_Carry':'Idle')}}
// 제자리 회전(가운데 축, 0.9rad/s)
function* pivotTo(fr,rr,yaw){const st=STR();let t=0;while(t<12){t+=G.dt;let df=yaw-st.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)<.01)break;const y=st.rotation.y+Math.sign(df)*Math.min(Math.abs(df),.9*G.dt);const f=V(Math.sin(y),0,Math.cos(y)),c=st.position.clone().setY(0);
  poseCrew(fr,rr,c.clone().addScaledVector(f,HALF),c.clone().addScaledVector(f,-HALF));for(const m of [fr,rr])S.play(m,'Walk_Carry');yield}}
// 앞사람이 길(pts)을 따라 걷고, 뒷사람은 같은 길 2.6m 뒤(길 위) — 들것은 두 사람 사이
function* follow(fr,rr,pts,gates,outbound){const st=STR();fr.carry=rr.carry=true;st.visible=true;const [a0,b0]=[fr.root.position.clone().setY(0),rr.root.position.clone().setY(0)];
 const P=[b0,a0,...pts.filter((p,i)=>i>0||p.distanceTo(a0)>.05)];const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const tot=L[L.length-1];
 const at=s=>{s=Math.max(0,Math.min(tot,s));let i=1;while(i<L.length-1&&L[i]<s)i++;const k=(s-L[i-1])/Math.max(1e-6,L[i]-L[i-1]);return P[i-1].clone().lerp(P[i],Math.min(1,Math.max(0,k)))};
 // 문 위치(길 위 거리)
 const gs=(gates||[]).map(q=>{let bs=0,bd=1e9;for(let s=0;s<=tot;s+=.1){const d=at(s).distanceTo(q.in);if(d<bd){bd=d;bs=s}}let os=bs,od=1e9;for(let s=bs;s<=tot;s+=.1){const d=at(s).distanceTo(q.out);if(d<od){od=d;os=s}}return {g:q.g,sIn:bs,sOut:os,done:false}});
 let s=L[1],v=0,wait=0;while(s<tot-1e-3){let lim=1.3;for(const q of gs){if(q.g.open||s>q.sIn+.5)continue;if(s>q.sIn-10&&!q.g.want&&!q.g.req&&!q.g.guard)gRequest(q.g,'들것 통과');const room=q.sIn-1.0-s;if(room<4)lim=Math.min(lim,Math.max(0,room)*.6);if(room<.05)lim=0}
  // 모퉁이 감속
  {const p1=at(s),p2=at(s+1.2),p0=at(s-1.2);const a=Math.atan2(p1.x-p0.x,p1.z-p0.z),b=Math.atan2(p2.x-p1.x,p2.z-p1.z);const tu=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));if(tu>.5)lim=Math.min(lim,.7)}
  if(lim===0){v=0;wait+=G.dt;if(wait>20){const q=gs.find(q=>!q.g.open&&s<=q.sIn+.5);if(q&&!q.g.want)gForce(q.g,at(s),'들것 앞 문이 20초 넘게 안 열림');}poseCrew(fr,rr,at(s),at(s-2*HALF));for(const m of [fr,rr])S.play(m,'Idle');if(wait>.5&&!follow.said){follow.said=1;log('구급대원 — 가드레일 문 열릴 때까지 들것 들고 잠깐 대기')}yield;continue}wait=0;follow.said=0;
  v=Math.min(lim,v+1.6*G.dt);if(lim<v)v=Math.max(lim,v-3*G.dt);s=Math.min(tot,s+v*G.dt);poseCrew(fr,rr,at(s),at(s-2*HALF));
  if(outbound)for(const q of gs)if(!q.done&&s-2*HALF>q.sOut+.8){q.done=true;q.g.closeReq=true}
  yield}
 poseCrew(fr,rr,at(tot),at(tot-2*HALF));for(const m of [fr,rr])S.play(m,'Idle');if(outbound)for(const q of gs)if(!q.done){q.done=true;q.g.closeReq=true}}
// 짧은 걸음(격자 없이 점 따라, 들것 주변 몇 m)
// 막힘 감지: 다른 사람·물건에 밀려 1.5초 동안 0.05m도 못 다가가면 그 점은 포기하고 다음 점으로(예전엔 영원히 걸어서 사고 대응이 하루 종일 멈춤)
function* stepTo(m,pts,sp){m.carry=null;for(const p of pts){let best=1e9,st=0;while(true){const q=m.root.position;const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d<.03)break;
  if(d<best-.05){best=d;st=0}else if((st+=G.dt)>1.5){note(`걸음 막힘 — ${m.name||m.role} ${d.toFixed(2)}m 앞에서 멈춤`);break}
  const k=Math.min(d,(sp||1.1)*G.dt);q.x+=dx/d*k;q.z+=dz/d*k;m.root.rotation.y=Math.atan2(dx,dz);S.play(m,'Walk');yield}}S.play(m,'Idle')}
function* bothG(...gs){let al=gs.slice();while(al.length){al=al.filter(g=>!g.next().done);if(al.length)yield}}
// 들것 놓을 자리: 환자 옆(나란히 1.0~1.4m), 환자는 들것 방향 그대로 옮겨 실음
function spotFor(w,from){const v=w.root.position.clone().setY(0),yw=w.root.rotation.y;const a=V(Math.sin(yw),0,Math.cos(yw)),nL=V(a.z,0,-a.x);const g2=gridAllOpen();const okS=p=>{const k=gk(p.x,p.z);return k>=0&&!g2[k]};const okP2=p=>freeAt(p.x,p.z);
 const C2=[];for(const lat of [1.05,-1.05,1.4,-1.4,1.8,-1.8])for(const dir of [1,-1]){const n=nL.clone().multiplyScalar(Math.sign(lat));const f=a.clone().multiplyScalar(-dir);/* 들것 앞(+z): dir=1이면 환자 머리 반대쪽 */
   const Sc=v.clone().addScaledVector(n,Math.abs(lat)).addScaledVector(a,.75);const yaw=Math.atan2(f.x,f.z);
   const pts=[-1.3,-.7,0,.7,1.3].map(t=>Sc.clone().addScaledVector(f,t));if(!pts.every(okP2))continue;const okEnds=[pts[0],pts[4]].every(okS);
   // 처치 자리(들것 반대쪽)
   const tr=[v.clone().addScaledVector(a,1.0).addScaledVector(n,-.65),v.clone().addScaledVector(a,.25).addScaledVector(n,-.65)];const trOK=tr.every(okP2);
   C2.push({Sc,yaw,f,n,a,v,lat:Math.abs(lat),okEnds,tr:trOK?tr:[v.clone().addScaledVector(a,2.05),v.clone().addScaledVector(a,-.55)],sc:Math.abs(lat)+(okEnds?0:5)+(trOK?0:1.5)})}
 C2.sort((p,q)=>p.sc-q.sc);return C2}
let EMS2=null;
function* toPatient(ev,m1,m2,AR,v){const w=ev.w;if(!GREADY||w.root.position.y>2)return false;const st=STR();
 const cands=spotFor(w);if(!cands.length)return false;
 // 앞사람 = 들것 앞(+z) 끝(m1), 길 끝: 뒷사람 자리(R_end) → 앞사람 자리(F_end)
 let best=null;for(const c of cands.slice(0,8)){for(const rev of [false,true]){const f=rev?c.f.clone().negate():c.f;const Fe=c.Sc.clone().addScaledVector(f,HALF),Re=c.Sc.clone().addScaledVector(f,-HALF);const [a0]=ends(st);const r=planRoute(a0,Re);if(!r)continue;const sc=r.L+r.gates.length*4+c.sc*3;if(!best||sc<best.sc)best={c,rev,f,Fe,Re,r,sc}}if(best&&best.c===c)break}
 if(!best){note('들것 길 없음 — 예전 방식');return false}
 EMS2={spot:best,w};note(`들것 길: ${best.r.L.toFixed(1)}m, 문 ${best.r.gates.map(q=>q.g.name).join('·')||'없음'}`);
 if(best.r.gates.length)log(`구급대 들것 길 — ${best.r.gates.map(q=>q.g.name).join(', ')} 지나야 함 (가드레일 문 열어 달라고 요청)`,'bad');
 for(const q of best.r.gates)gRequest(q.g,'구급 들것 통과');
 // 첫 방향으로 돌림
 const [a0]=ends(st);const p1=best.r.pts.find(p=>p.distanceTo(a0)>.8)||best.Re;const y1=Math.atan2(p1.x-st.position.x,p1.z-st.position.z);let dy=Math.abs(Math.atan2(Math.sin(y1-st.rotation.y),Math.cos(y1-st.rotation.y)));
 if(dy>.6)yield* pivotTo(m1,m2,y1);
 const r2=planRoute(ends(st)[0],best.Re)||best.r;yield* follow(m1,m2,[...r2.pts,best.Fe],r2.gates,false);
 m1.carry=m2.carry=null;log('구급대원 — 환자 옆에 들것 내려놓음');S.replay(m1,'PickUp');S.replay(m2,'PickUp');yield* S.sleep(.6);
 // 처치 자리로(들것 반대쪽, 환자 머리·몸통 옆)
 const c=best.c;const T=c.tr;const around=(m,to)=>{const q=m.root.position.clone().setY(0);const mid=[];// 들것·환자 사이를 가로지르지 않게 끝으로 돌아감
   const side=p=>(p.x-c.v.x)*c.n.x+(p.z-c.v.z)*c.n.z;if(side(q)>0&&side(to)<0){const al=p=>(p.x-c.v.x)*c.a.x+(p.z-c.v.z)*c.a.z;const e=al(q)>.75?2.5:-1.0;mid.push(c.v.clone().addScaledVector(c.a,e).addScaledVector(c.n,side(q)),c.v.clone().addScaledVector(c.a,e).addScaledVector(c.n,-.65))}return [...mid,to]};
 yield* bothG(stepTo(m1,around(m1,T[0])),stepTo(m2,around(m2,T[1])));S.lookAtP(m1,c.v.clone().addScaledVector(c.a,.6));S.lookAtP(m2,c.v.clone().addScaledVector(c.a,.6));crouch(m1,true);crouch(m2,true);return true}
function* toAmb(ev,m1,m2,AR){if(!EMS2||EMS2.w!==ev.w)return false;const w=ev.w,st=STR(),c=EMS2.spot.c;crouch(m1,false);crouch(m2,false);yield* S.sleep(.4);
 // 들어서 옆 들것으로(그 자리에서) — 1.3초
 const rev=Math.abs(Math.atan2(Math.sin(st.rotation.y-ev.w.root.rotation.y),Math.cos(st.rotation.y-ev.w.root.rotation.y)))<Math.PI/2;// 들것 방향과 환자 방향이 같으면 반대로 눕힘
 const lz=rev?-.9:.9,lr=rev?0:Math.PI;st.updateMatrixWorld(true);const tp=st.localToWorld(V(0,.95,lz));const tq=st.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),lr));
 const p0=w.root.position.clone(),q0=w.root.quaternion.clone();S.replay(m1,'PickUp');S.replay(m2,'PickUp');log('구급대원 2명 — 환자 목·허리 고정한 채 같이 들어 옆 들것으로 옮김');
 for(let t=0;t<1;t+=G.dt/1.3){const e=t*t*(3-2*t);w.root.position.lerpVectors(p0,tp,e);w.root.position.y+=Math.sin(e*Math.PI)*.25;w.root.quaternion.copy(q0).slerp(tq,e);yield}
 st.attach(w.root);w.root.position.set(0,.95,lz);w.root.rotation.set(0,lr,0);S.play(m1,'Idle');S.play(m2,'Idle');
 // 돌아갈 길: 앞사람 끝 고르기
 const [e1,e2]=ends(st);const rA=planRoute(e1,AR),rB=planRoute(e2,AR);const useB=rB&&(!rA||rB.L<rA.L-1);const r=useB?rB:rA;const fe=useB?e2:e1,re=useB?e1:e2;
 // 각자 가까운 끝으로(환자 가로지르지 않게 머리·발 끝 돌아서)
 const d11=D2(m1.root.position,fe)+D2(m2.root.position,re),d12=D2(m1.root.position,re)+D2(m2.root.position,fe);const [fr,rr]=d11<=d12?[m1,m2]:[m2,m1];
 const ar=(m,to)=>{const q=m.root.position.clone().setY(0);const al=p=>(p.x-c.v.x)*c.a.x+(p.z-c.v.z)*c.a.z,sd=p=>(p.x-c.v.x)*c.n.x+(p.z-c.v.z)*c.n.z;const mid=[];if(Math.sign(sd(q))!==Math.sign(sd(to))){const e=al(to)>.75?Math.max(al(to),2.5):Math.min(al(to),-1.0);mid.push(c.v.clone().addScaledVector(c.a,e).addScaledVector(c.n,sd(q)))}return [...mid,to]};
 yield* bothG(stepTo(fr,ar(fr,fe)),stepTo(rr,ar(rr,re)));S.replay(fr,'PickUp');S.replay(rr,'PickUp');yield* S.sleep(.5);
 fr.carry=rr.carry=true;const st0=st.rotation.y;st.rotation.y=Math.atan2(fe.x-re.x,fe.z-re.z);// 앞 끝 방향으로(같은 자리 — 들것 앞뒤만 정함)
 if(Math.abs(Math.atan2(Math.sin(st.rotation.y-st0),Math.cos(st.rotation.y-st0)))>1){/* 들것을 반대로 보게 → 환자 로컬도 반대로 */const wl=w.root;wl.position.z=-wl.position.z;wl.rotation.y+=Math.PI}
 if(!r){EMS2=null;return false}
 if(r.gates.length)for(const q of r.gates)if(!q.g.open)gRequest(q.g,'환자 들것 반출');
 const p1=r.pts.find(p=>p.distanceTo(fe)>.8)||AR;const y1=Math.atan2(p1.x-st.position.x,p1.z-st.position.z);if(Math.abs(Math.atan2(Math.sin(y1-st.rotation.y),Math.cos(y1-st.rotation.y)))>.6)yield* pivotTo(fr,rr,y1);
 const r2=planRoute(ends(st)[0],AR)||r;log(`구급대원 — 들것 손잡이 잡고 환자 운반${r2.gates.length?' ('+r2.gates.map(q=>q.g.name).join('·')+' 지나서)':''} → 구급차`,'bad');
 yield* follow(fr,rr,r2.pts,r2.gates,true);fr.carry=rr.carry=null;EMS2=null;return true}
S.EMS2={toPatient,toAmb};
// ---------- 사고 직전 재해자가 가드레일 안(지게차 구역) 목표로 걸어갈 때 ----------
// (부딪힘·맞음 시나리오: 목표가 가드레일 안이라 보통 걸음으로는 못 들어가 그 자리에서 몇 시간씩 멈춤 → 사고·구급 대응이 늦게/안 끝남)
// 재해자 본인이 가까운 가드레일 문을 열고(자동으로 닫히는 문) 들어가 목표까지 걸어감 — 출입 금지 구역 무단 진입이 사고 원인
function* walkPts(p,pts,sp){for(const pt of pts){let best=1e9,st=0;while(true){const q=p.root.position;const dx=pt.x-q.x,dz=pt.z-q.z,d=Math.hypot(dx,dz);if(d<.04)break;
   if(d<best-.05){best=d;st=0}else if((st+=G.dt)>2){note(`구역 안 걸음 막힘 — ${p.name} ${d.toFixed(2)}m`);break}
   const k=Math.min(d,(sp||1.25)*G.dt);q.x+=dx/d*k;q.z+=dz/d*k;let df=Math.atan2(dx,dz)-p.root.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));p.root.rotation.y+=df*Math.min(1,G.dt*8);S.play(p,'Walk');yield}}}
function gCellsP(g,v){const P=S.gridP;if(P)for(const k of g.cellsP)P[k]=v}
function* passGate(p,q){const g=q.g;const pp=p.root.position;const sd=Math.sign((pp.x-g.c.x)*g.n.x+(pp.z-g.c.z)*g.n.z)||1;
 S.lookAtP(p,g.c);S.play(p,'Idle');if(!g.want&&!g.open){const sp=gSpots(g,-sd);g.hs=sp.hs;g.side=-sd;S.replay(p,'PickUp');yield* S.sleep(.6);g.want=1;g.zw=true;let t=0;while(g.anim<1&&t<4){t+=G.dt;yield}}
 gCellsP(g,0);yield* walkPts(p,[q.out]);
 if(g.zw){g.want=0;g.zw=false;if(!(G.stop&&G.ev))gCellsP(g,1)}}
function* zoneWalk(p,to,run,W2){const r=planRoute(p.root.position,to);const pin=S.inZone(p.root.position.x,p.root.position.z);if(!r){yield* W2(p,to,run);return}if(!r.gates.length){if(pin){yield* walkPts(p,r.pts.slice(1));S.play(p,'Idle')}else yield* W2(p,to,run);return}
 const q0=r.gates[0];yield* W2(p,q0.in.clone().setY(0),run);
 let i=r.pts.indexOf(q0.in);if(i<0)i=0;const outs=new Map(r.gates.map(q=>[q.out,q]));
 log(`${p.name} — ${q0.g.name} 열고 지게차 통로(출입 금지 구역) 안으로 들어감`);note('구역 진입: '+p.name+' → '+q0.g.name);
 for(const pt of r.pts.slice(i+1)){const q=outs.get(pt);if(q)yield* passGate(p,q);else yield* walkPts(p,[pt])}
 S.play(p,'Idle')}
{const W2=S.walk;S.walk=function*(p,to,run){
  const ev=G.ev;if(GREADY&&ev&&p===ev.w&&!G.stop&&!ev.alarm&&to&&!(to.y>2)&&S.inZone&&S.inZone(to.x,to.z)&&!(S.isAuth&&S.isAuth(p))&&p.root.position.y<2){yield* zoneWalk(p,to,run,W2);return}
  yield* W2(p,to,run)}}

// ---------- 매 프레임 ----------
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const rdt=Math.min((now-last)/1000,.05);last=now;try{
 const dt=G.dt;
 if(G.ev&&(!C||C.ev!==G.ev)){if(C)end();if(G.ev.alarm)start(G.ev)}
 if(C&&!C.craneDone&&C.t>.2){C.craneDone=true;C.craneOK=craneStart(C.v)}
 craneStep(G.dt);if(!G.ev&&CR.on&&CR.phase!=='back'){CR.phase='back'}// 사고가 끝나면(뒷수습이 남아 있어도) 훅 원위치 — 예전엔 C가 남아 있으면 훅이 내려간 채 CRANE_HOLD로 굳었음
 if(C&&G.ev!==C.ev)end();
 if(C)step(dt);
 // 사고 시나리오가 다른 시스템에 끊기면 다시 붙임(구급차가 안 오던 문제 방지)
 const ev=G.ev;if(ev&&ev.run&&!ev._fin&&ev.w.override!==ev.run){ev.w.override=ev.run;ev.w.exempt=true;note('시나리오 재연결')}
 NAV.t+=rdt;if(NAV.t>.25){NAV.t=0;navTick()}try{gTick(dt)}catch(e){if(!gTick.e){gTick.e=1;console.warn('gates',e)}}emsStep(dt);fireStep(dt);stepTags(rdt*Math.max(1,Math.min(G.speed,12)));
 // 경비원 비상차량 안내: 차가 떠나면 다음 출동 때 다시 안내하도록
 for(const c of [S.amb,S.pol,S.insp,S.FIRE&&S.FIRE.truck])if(c&&!c.visible&&c.userData.gdDone)c.userData.gdDone=false;
}catch(e){console.warn('response',e)}}
requestAnimationFrame(loop);
window.__resp={get C(){return C},mine,TL,phone,crouch,blockedStatic,NAV,GTS,planRoute,spotFor,get EMS2(){return EMS2}};S.RESP=window.__resp;
}
})();
