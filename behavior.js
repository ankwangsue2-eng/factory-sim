// 사람 성격·욕구·몸짓 (behavior.js) — site.js 뒤에 불러옴. index.html은 건드리지 않고 window.SIM과 w.override만 씀
(function(){
const S=window.SIM;if(!S)return;
const ready=()=>S.W&&S.W.length>=13&&S.OFF&&S.OFF.length>=5&&S.gridP&&S.TPL&&S.TPL.suit;
if(ready())init();else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},300)}

function init(){
const {THREE,V,G,W,OFF}=S;const PI=Math.PI;
const PH=()=>S.PH();

// ================= 성격 (이름으로 정해짐) =================
const TYPES={
 '성실':{spd:1.05,chat:.35,lazy:.1,careful:.9,fidget:.5},
 '느긋':{spd:.9,chat:.6,lazy:.85,careful:.6,fidget:1.0},
 '수다':{spd:1.0,chat:1.0,lazy:.45,careful:.6,fidget:.9},
 '덜렁':{spd:1.06,chat:.5,lazy:.4,careful:.2,fidget:1.2},
 '베테랑':{spd:1.0,chat:.4,lazy:.3,careful:.85,fidget:.4},
 '신입':{spd:.95,chat:.3,lazy:.2,careful:.7,fidget:1.3}};
const TN=Object.keys(TYPES);
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NOBREAK=new Set(['지게차 운전','지게차 유도','반장']);
const isSup=o=>o.role==='반장'||o.role==='안전관리자';
// 이름 해시 순서대로 돌아가며 배정 → 여섯 성격이 고루 나오고 항상 같은 결과
{const ws=W.filter(w=>!w.fixed&&w.name).slice().sort((a,b)=>hash(a.name)-hash(b.name));let k=0;
 ws.forEach(w=>{const t=w.role==='반장'?'베테랑':TN[k++%TN.length];setup(w,t)})}
OFF.forEach(o=>setup(o,o.role==='안전관리자'?'성실':'베테랑'));
function bone(w,n){const b=S.boneOf(w,n);return b===w.g?null:b}
function setup(w,t){const r=rng(hash(w.name||'x'));
 w._bh={type:t,P:TYPES[t],r,need:{fatigue:r()*.2,boredom:r()*.3,social:r()*.4,thirst:r()*.4,bathroom:r()*.3},lastT:G.t,
  g:null,gt:0,gd:0,gk:null,gForce:false,idleT:0,hy:0,look:null,lookT:0,glance:0,cool:0,busy:null,gen:null,ret:null,hidden:false,
  supNear:false,nextVisit:0,stillT:0,phase:r(),px:0,py:0,pz:0,brk:'',rush:'',spdDone:false,logT:-99,careless:0,touched:[],
  bn:{head:bone(w,'Head'),torso:bone(w,'Torso'),abd:bone(w,'Abdomen'),uaR:bone(w,'UpperArmR'),laR:bone(w,'LowerArmR'),fR:bone(w,'FistR'),uaL:bone(w,'UpperArmL'),laL:bone(w,'LowerArmL'),fL:bone(w,'FistL')}};
 if(t==='덜렁'&&!NOBREAK.has(w.role))w.vio=Math.max(w.vio||0,.08);
 hookMixer(w)}
S.personality=w=>w._bh&&w._bh.type;

// ================= 장소: 라인 정수기·화장실 칸 새로 놓기 =================
const MAT={};const mat=(c,o)=>MAT[c]||(MAT[c]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{})));
const BG={};const bgeo=(w,h,d)=>{const k=w+'_'+h+'_'+d;return BG[k]||(BG[k]=new THREE.BoxGeometry(w,h,d))};
function bx(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(bgeo(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;(p||S.scene).add(m);return m}
// 라인 정수기 (기둥 옆)
{const g=new THREE.Group();g.position.set(-6,0,-5.62);S.scene.add(g);bx(.42,1.05,.36,'#eceff1',0,.68,0,g);bx(.3,.06,.04,'#90a4ae',0,.95,-.2,g);
 const bt=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.36,12),mat('#90caf9',{transparent:true,opacity:.75}));bt.position.set(0,1.39,0);g.add(bt);
 S.label('정수기',.5,.16,'#1e88e5','#fff',0,1.0,-.185,PI,g)}
// 화장실 칸 (뒤쪽 왼편 구석)
{const g=new THREE.Group();g.position.set(-31.7,0,-21.6);S.scene.add(g);bx(1.5,2.3,1.9,'#cfd8dc',0,1.3,0,g);bx(.04,1.95,.8,'#5c7a99',.77,1.13,.2,g);bx(.05,.06,.12,'#eee',.8,1.15,-.12,g);
 S.label('화장실',.8,.24,'#37474f','#fff',.78,2.2,0,PI/2,g);
 // 시설(FAC.toilets)이 생기면 이 임시 칸은 안 씀(life.js가 늘 사용 중 처리) → 숨김(구석 경광등 기둥과 겹쳐 보이던 것도 없어짐)
 const iv=setInterval(()=>{if(window.FAC&&Array.isArray(window.FAC.toilets)&&window.FAC.toilets.length){g.visible=false;clearInterval(iv)}},1000)}
const SPOT={
 waterL:{p:V(-6,0,-6.55),f:0,by:null},
 wc:{p:V(-30.35,0,-21.6),f:-PI/2,by:null}};
// 쉬는 시간 모이는 곳: 휴게실은 라인에서 30m라 10분 안에 못 다녀옴 → 라인 정수기 앞 간이 휴게 공간
{const fl=new THREE.Mesh(new THREE.PlaneGeometry(13,3.4),new THREE.MeshStandardMaterial({color:'#7fb08a',roughness:.9,transparent:true,opacity:.35}));fl.rotation.x=-PI/2;fl.position.set(-3.6,.165,-8.4);fl.receiveShadow=true;S.scene.add(fl);
 const t=S.label('간이 휴게 공간',2.6,.5,'#2e7d32','#fff',-3.6,.18,-10.05,0);if(t){t.rotation.x=-PI/2}}
const CIRC=[{c:V(-9.3,0,-8.3),r:.9},{c:V(-5.3,0,-8.6),r:.9},{c:V(-1.4,0,-8.3),r:.9},{c:V(2.4,0,-8.5),r:.9}];
CIRC.forEach(c=>{c.m=[];c.slots=[0,1,2,3].map(i=>{const a=i*PI/2+.4;return S.freeV(V(c.c.x+Math.cos(a)*c.r,0,c.c.z+Math.sin(a)*c.r))})});

// ================= 뼈 몸짓 (믹서 다음에 덧입힘, 다음 프레임 전에 되돌림) =================
const UP=new THREE.Vector3(0,1,0),_FW=new THREE.Vector3(),_RW=new THREE.Vector3(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_d=new THREE.Vector3(),_t=new THREE.Vector3(),_h=new THREE.Vector3();
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_P=new THREE.Quaternion(),_I=new THREE.Quaternion();
function applyW(B,bn,q){bn.parent.getWorldQuaternion(_P);_q2.copy(_P).invert().multiply(q).multiply(_P);bn.quaternion.premultiply(_q2);const u=bn.userData;if(!u.bD){u.bD=new THREE.Quaternion();B.touched.push(bn)}u.bD.premultiply(_q2);u.bOn=true}
function undo(B){const T=B.touched;for(let i=0;i<T.length;i++){const u=T[i].userData;if(u.bOn){_q.copy(u.bD).invert();T[i].quaternion.premultiply(_q);u.bD.identity();u.bOn=false}}}
function rotW(B,bn,ax,ang){if(!bn||Math.abs(ang)<1e-4)return;_q.setFromAxisAngle(ax,ang);applyW(B,bn,_q)}
function aimDir(B,bn,ch,dir,k){if(!bn||!ch||k<=0)return;bn.getWorldPosition(_a);ch.getWorldPosition(_b);_b.sub(_a);if(_b.lengthSq()<1e-8)return;_b.normalize();_q3.setFromUnitVectors(_b,dir);if(k<1)_q.slerpQuaternions(_I,_q3,k);else _q.copy(_q3);applyW(B,bn,_q)}
function aimAt(B,bn,ch,pt,k){if(!bn)return;bn.getWorldPosition(_a);_d.copy(pt).sub(_a).normalize();aimDir(B,bn,ch,_d,k)}
// 몸 기준 방향(x=왼쪽, y=위, z=앞) → 월드
function dirL(w,x,y,z,out){return out.set(x,y,z).normalize().applyQuaternion(w.root.quaternion)}
function headPt(w,B,fw,up,rt,out){B.bn.head.getWorldPosition(out);return out.addScaledVector(_FW,fw).addScaledVector(UP,up).addScaledVector(_RW,rt)}
const env=(t,d,f=.35)=>Math.max(0,Math.min(1,t/f,(d-t)/f));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

// 소품 (컵·휴대폰) — 사람마다 한 번 만들고 재사용
const PG={cup:new THREE.CylinderGeometry(.045,.038,.1,10),ph:new THREE.BoxGeometry(.075,.14,.012)};
function prop(w,k){const B=w._bh;B.props=B.props||{};if(B.props[k])return B.props[k];const f=B.bn.fR;if(!f)return null;
 const m=new THREE.Mesh(PG[k],k==='cup'?mat('#fafafa'):mat('#1b1f24',{roughness:.3}));w.g.updateMatrixWorld(true);f.getWorldScale(_t);m.scale.set(1/_t.x,1/_t.y,1/_t.z);m.position.set(0,.06/_t.y,.03/_t.z);m.visible=false;f.add(m);B.props[k]=m;return m}
function showProp(w,k,on){const B=w._bh;if(on){const m=prop(w,k);if(m)m.visible=true}else if(B.props&&B.props[k])B.props[k].visible=false}

function hookMixer(w){const B=w._bh;const u=w.mixer.update.bind(w.mixer);w.mixer.update=dt=>{undo(B);const r=u(dt);try{post(w,dt)}catch(e){B.g=null}return r}}

const EX={on:false,t:0};
function post(w,dt){const B=w._bh;
 if(G.ev||G.fire||!w.root.visible||w.dead||w.state==='down')return;
 if(!B.bn.head)return;
 const idle=w.cur==='Idle'&&B.stillT>.3;
 if(idle)B.idleT+=dt;else B.idleT=0;
 dirL(w,0,0,1,_FW);dirL(w,-1,0,0,_RW);
 // 국민체조
 if(EX.on&&B.ex){exPose(w,B);return}
 if(B.g){if(!B.gForce&&!idle){endG(w)}else{B.gt+=dt;if(B.gd>0&&B.gt>=B.gd)endG(w);else{gesture(w,B,dt);return}}}
 if(B.idleT>4&&w.cur==='Idle')fidget(w,B,dt);else B.hy*=.9}
function startG(w,k,d,force,gk){const B=w._bh;if(B.g)endG(w);B.g=k;B.gt=0;B.gd=d;B.gForce=!!force;B.gk=gk||null;if(k==='phone')showProp(w,'ph',true);if(k==='drink')showProp(w,'cup',true)}
function endG(w){const B=w._bh;if(B.g==='phone')showProp(w,'ph',false);if(B.g==='drink')showProp(w,'cup',false);B.g=null;B.gk=null;B.gForce=false}

function gesture(w,B,dt){const n=B.bn,t=B.gt,d=B.gd>0?B.gd:99,e=env(t,d);
 switch(B.g){
 case 'stretch':{const k=e;dirL(w,-.25,1,.05,_d);aimDir(B,n.uaR,n.laR,_d,k*.95);aimDir(B,n.laR,n.fR,_d,k*.95);dirL(w,.25,1,.05,_d);aimDir(B,n.uaL,n.laL,_d,k*.95);aimDir(B,n.laL,n.fL,_d,k*.95);rotW(B,n.torso,_RW,.18*k);rotW(B,n.head,_RW,.3*k);break}
 case 'neck':{rotW(B,n.head,_FW,Math.sin(t*2.6)*.38*e);rotW(B,n.head,_RW,Math.cos(t*2.6)*.28*e);break}
 case 'sway':{rotW(B,n.abd,_FW,Math.sin(t*1.4)*.07*e);rotW(B,n.torso,UP,Math.sin(t*.9)*.15*e);break}
 case 'sweat':{dirL(w,-.45,-.2,.7,_d);aimDir(B,n.uaR,n.laR,_d,.9*e);headPt(w,B,.16,.2,Math.sin(t*7)*.09,_t);aimAt(B,n.laR,n.fR,_t,.95*e);rotW(B,n.head,_RW,-.12*e);break}
 case 'phone':{dirL(w,-.35,-.75,.45,_d);aimDir(B,n.uaR,n.laR,_d,.9*e);headPt(w,B,.34,-.12,-.03,_t);aimAt(B,n.laR,n.fR,_t,e);rotW(B,n.head,_RW,-.42*e);rotW(B,n.head,UP,Math.sin(t*.7)*.06);break}
 case 'drink':{dirL(w,-.35,-.6,.55,_d);aimDir(B,n.uaR,n.laR,_d,.9*e);const up=Math.min(1,t/1.2)*e;headPt(w,B,.13,.06,0,_t);aimAt(B,n.laR,n.fR,_t,e);rotW(B,n.head,_RW,.35*up);break}
 case 'yawn':{dirL(w,.35,-.6,.55,_d);aimDir(B,n.uaL,n.laL,_d,.85*e);headPt(w,B,.12,.04,0,_t);aimAt(B,n.laL,n.fL,_t,.95*e);rotW(B,n.head,_RW,.32*e);rotW(B,n.torso,_RW,.1*e);break}
 case 'point':{const tg=B.gk;if(tg){_t.copy(tg);_t.y+=1.1;n.uaR.getWorldPosition(_a);_d.copy(_t).sub(_a).normalize();aimDir(B,n.uaR,n.laR,_d,e);aimDir(B,n.laR,n.fR,_d,e);lookHead(w,B,tg,dt,1)}break}
 case 'chat':{// gk={with:사람, spk:함수}
  const g=B.gk;if(!g)break;const spk=g.spk();if(g.focus)lookHead(w,B,g.focus.root.position,dt,.9);
  if(spk===w){rotW(B,n.head,_RW,Math.sin(t*5)*.09);dirL(w,-.4,-.5,.75,_d);aimDir(B,n.uaR,n.laR,_d,.55+.25*Math.sin(t*2.3));dirL(w,-.1,.25,1,_d);aimDir(B,n.laR,n.fR,_d,.5+.3*Math.sin(t*3.1))}
  else{const nd=Math.max(0,Math.sin(t*2.4+B.phase*6.28));rotW(B,n.head,_RW,-nd*.2)}
  rotW(B,n.abd,_FW,Math.sin(t*1.1)*.04);break}
 case 'pack':{rotW(B,n.torso,_RW,-.45*e);dirL(w,-.1,-1,.6,_d);aimDir(B,n.uaR,n.laR,_d,.6*e);dirL(w,.1,-1,.6,_d);aimDir(B,n.uaL,n.laL,_d,.6*e);break}
 }}
function lookHead(w,B,p,dt,k){const want=wrap(Math.atan2(p.x-w.root.position.x,p.z-w.root.position.z)-w.root.rotation.y);const c=Math.max(-1.05,Math.min(1.05,want));B.hy+=(c-B.hy)*Math.min(1,dt*4);rotW(B,B.bn.head,UP,B.hy*k);if(Math.abs(B.hy)>.7)rotW(B,B.bn.torso,UP,(B.hy-Math.sign(B.hy)*.7)*.6)}
function fidget(w,B,dt){const n=B.bn;
 if(B.look){lookHead(w,B,B.look,dt,1)}else{B.hy+=(B.glance-B.hy)*Math.min(1,dt*2.5);rotW(B,n.head,UP,B.hy)}
 const tt=B.idleT;rotW(B,n.abd,_FW,Math.sin(tt*.9+B.type.length)*.035*B.P.fidget);rotW(B,n.torso,UP,Math.sin(tt*.5)*.05*B.P.fidget)}
function exPose(w,B){const n=B.bn,T=EX.t%10,s=Math.sin;let k;
 if(T<2.5){k=.5-.5*Math.cos(T/2.5*PI*2);dirL(w,-.3,1,.1,_d);aimDir(B,n.uaR,n.laR,_d,k);aimDir(B,n.laR,n.fR,_d,k);dirL(w,.3,1,.1,_d);aimDir(B,n.uaL,n.laL,_d,k);aimDir(B,n.laL,n.fL,_d,k);rotW(B,n.head,_RW,.25*k)}
 else if(T<5){const u=(T-2.5)/2.5;k=Math.min(1,u*5,(1-u)*5);dirL(w,-.15,1,0,_d);aimDir(B,n.uaR,n.laR,_d,k);aimDir(B,n.laR,n.fR,_d,k);dirL(w,.15,1,0,_d);aimDir(B,n.uaL,n.laL,_d,k);aimDir(B,n.laL,n.fL,_d,k);rotW(B,n.torso,_FW,s(u*PI*2)*.38*k)}
 else if(T<7.5){const u=(T-5)/2.5;k=Math.min(1,u*5,(1-u)*5);dirL(w,-1,.05,0,_d);aimDir(B,n.uaR,n.laR,_d,k);aimDir(B,n.laR,n.fR,_d,k);dirL(w,1,.05,0,_d);aimDir(B,n.uaL,n.laL,_d,k);aimDir(B,n.laL,n.fL,_d,k);rotW(B,n.torso,UP,s(u*PI*2)*.55*k);rotW(B,n.abd,UP,s(u*PI*2)*.25*k)}
 else{const u=(T-7.5)/2.5;k=s(u*PI);rotW(B,n.torso,_RW,-.55*k);rotW(B,n.abd,_RW,-.3*k);dirL(w,-.15,-1,.5,_d);aimDir(B,n.uaR,n.laR,_d,.7*k);dirL(w,.15,-1,.5,_d);aimDir(B,n.uaL,n.laL,_d,.7*k)}}

// ================= 기록 (너무 자주 안 나오게) =================
let LT=-99;
function say(w,txt,force){const B=w&&w._bh;if(!force){if(G.t-LT<2.5&&G.t>=LT)return false;if(B&&G.t-B.logT<25&&G.t>=B.logT)return false}LT=G.t;if(B)B.logT=G.t;S.log(txt,'flow');return true}

// ================= 상태 판정 =================
const halted=()=>G.ev||G.fire||G.stop||G.closedToday;
function atStationIdle(w){const B=w._bh;if(!B||B.busy||B.gen)return false;
 if(w.override||w.exempt||w.fixed||w.dead||w.absent>0||!w.root.visible||w.state!=='work'||w.carry||w.holding||w.cur!=='Idle'||B.stillT<.6)return false;
 if(w.role==='프레스'){const pr=S.presses[w.idx];if(pr&&pr.state==='loaded')return false}
 return true}
function supNear(w,r){for(const o of SUPS){if(o===w||!o.root.visible||o.dead)continue;const a=o.root.position,b=w.root.position;if(Math.abs(a.y-b.y)>1.5)continue;if(Math.hypot(a.x-b.x,a.z-b.z)<r)return o}return null}
const SUPS=[...W.filter(o=>o.role==='반장'),...OFF.filter(o=>o.role==='안전관리자')];
const MICRO=new Set(['water','wc','chat','slack']);const busyN=()=>{let n=0;for(const w of W)if(w._bh&&MICRO.has(w._bh.busy))n++;return n};
const activeN=()=>{let n=0;for(const w of W)if(w.root.visible&&w.state==='work'&&!w.dead)n++;return n};

// ================= 자리 비우는 행동 (override) =================
function abortNow(){return G.ev||G.fire||G.closedToday||PH()!=='작업'}
function run(w,kind,body,keepHome,keepRet){const B=w._bh;const home=w.root.position.clone(),ry=w.root.rotation.y;if(!keepRet)B.ret={p:home,ry};
 const gen=(function*(){B.busy=kind;try{yield* body(home);if(abortNow())return;
   let ok=true;if(!keepHome){ok=yield* walkT(w,home,45);if(ok)w.root.rotation.y=ry}if(ok&&!abortNow())B.ret=null;S.play(w,'Idle')}
  finally{finish(w)}})();
 B.gen=gen;w.override=gen;return gen}
function finish(w){const B=w._bh;if(B.hidden){B.hidden=false;if(PH()!=='밤')w.root.visible=true}
 for(const k in SPOT)if(SPOT[k].by===w)SPOT[k].by=null;CIRC.forEach(c=>{const i=c.m.indexOf(w);if(i>=0)c.m[i]=null});
 endG(w);B.busy=null;B.gen=null;w.replan=true}
function* waitS(s,stop){let a=0;while(a<s){if(abortNow()||(stop&&stop()))return false;a+=G.dt;yield}return true}
// 걷기 + 시간 제한 (막혀서 못 가면 포기)
function* walkT(w,to,max,stop){stop=stop||abortNow;let e=0;const g=S.walk(w,to);const P=w.root.position;try{while(true){if(stop()||e>max)return false;if(e>.3&&Math.abs(P.x-to.x)+Math.abs(P.z-to.z)<.3&&Math.abs(P.y-to.y)<1.5)return true;const r=g.next();if(r.done)return true;e+=G.dt;yield}}finally{try{g.return()}catch(_){}}}
function* goSpot(w,sp){sp.by=w;const ok=yield* walkT(w,sp.p.clone(),30);if(!ok){sp.by=null;return false}w.root.rotation.y=sp.f;S.play(w,'Idle');return true}

function microWater(w){const B=w._bh;const sp=SPOT.waterL;
 return run(w,'water',function*(){if(!(yield* goSpot(w,sp)))return;say(w,`${w.name} — 목말라서 정수기 물 한 잔`);startG(w,'drink',3,true);yield* waitS(3);B.need.thirst=0;sp.by=null})}
function microWC(w){const B=w._bh;const sp=SPOT.wc;
 return run(w,'wc',function*(){say(w,`${w.name} — 화장실 다녀올게요`);if(!(yield* goSpot(w,sp))||abortNow())return;yield* waitS(.4);B.hidden=true;w.root.visible=false;
  yield* waitS(4+B.r()*6);B.hidden=false;w.root.visible=true;S.play(w,'Idle');B.need.bathroom=0;sp.by=null})}
function microChat(a,b){const mid=a.root.position.clone().lerp(b.root.position,.5);const dir=b.root.position.clone().sub(a.root.position).setY(0);if(dir.lengthSq()<1e-4)dir.set(1,0,0);dir.normalize();
 const pa=S.freeV(mid.clone().addScaledVector(dir,-.55).setY(a.root.position.y>2?a.root.position.y:0)),pb=S.freeV(mid.clone().addScaledVector(dir,.55).setY(b.root.position.y>2?b.root.position.y:0));
 if(a.root.position.y>2){pa.copy(a.root.position);pb.copy(b.root.position)}
 const dur=4+a._bh.r()*5;let spk=a,sw=0;const ctl={t:0};const spkF=()=>spk;
 const body=(me,other,p)=>function*(){if(!(yield* walkT(me,p,20)))return;S.lookAtP(me,other.root.position);S.play(me,'Idle');startG(me,'chat',0,true,{spk:spkF,focus:other});
  let t=0;while(t<dur){if(abortNow()||other._bh.busy!=='chat'||me._bh.snap)break;t+=G.dt;if(me===a){sw+=G.dt;if(sw>1.6+a._bh.r()*1.5){sw=0;spk=spk===a?b:a}}yield}endG(me);me._bh.need.social=0;me._bh.need.boredom*=.3};
 run(a,'chat',body(a,b,pa));run(b,'chat',body(b,a,pb));
 say(a,`${a.name}·${b.name} — 잠깐 잡담`)}
function microSlack(w){const B=w._bh;
 return run(w,'slack',function*(){startG(w,'phone',0,true);if(B.r()<.5)say(w,`${w.name} — 몰래 휴대폰 확인`);
  const d=5+B.r()*7;let t=0;while(t<d){if(abortNow())break;if(B.snap){break}t+=G.dt;yield}endG(w);B.need.boredom=0},true)}

// ================= 쉬는 시간 (10:00·15:00) =================
const BRK_T=[10*60,15*60];
function brkGen(w,key,t0){const B=w._bh;
 return run(w,'brk',function*(){
  // 물 먼저 (자리 비었으면)
  const late=()=>abortNow()||G.t>=t0+12;
  if(w.root.position.y<2&&B.need.thirst>.25&&!SPOT.waterL.by&&B.r()<.6){SPOT.waterL.by=w;const okw=yield* walkT(w,SPOT.waterL.p.clone(),30,late);if(late()){SPOT.waterL.by=null;return}if(okw){w.root.rotation.y=SPOT.waterL.f;S.play(w,'Idle');startG(w,'drink',2.4,true);yield* waitS(2.4);endG(w);B.need.thirst=0}SPOT.waterL.by=null}
  if(late())return;
  // 2~4명 둘러서기
  let c=CIRC.find(c=>{const n=c.m.filter(Boolean).length;return n>=1&&n<4})||CIRC.find(c=>!c.m.some(Boolean));if(!c){yield* waitS(2);return}
  let i=c.slots.findIndex((s,j)=>!c.m[j]);if(i<0)i=0;c.m[i]=w;
  // 2층 사람은 2층에서 둘이 잠깐
  const spot=w.root.position.y>2?w.root.position.clone():c.slots[i].clone();if(w.root.position.y>2){c.m[i]=null;c={c:w.root.position.clone().add(V(0,0,1)),m:[w],slots:[spot]};i=0}
  yield* walkT(w,spot,40,late);if(late())return;const mm=w.root.position.y>2?W.find(o=>o!==w&&o.root.visible&&o.root.position.y>2):null;S.lookAtP(w,mm?mm.root.position:c.c);S.play(w,'Idle');const arr=G.t;
  const grp=()=>c.m.filter(o=>o&&o!==w&&o._bh.busy==='brk'&&o.root.position.distanceTo(c.c)<2);
  if(!c.spk||c.m.indexOf(c.spk)<0)c.spk=w;c.sw=c.sw||0;const gk={spk:()=>c.spk,focus:null};
  startG(w,'chat',0,true,gk);
  while(G.t<Math.min(t0+12,Math.max(t0+10,arr+2))){if(abortNow())return;const g=grp();
   const lead=c.m.find(o=>o&&o._bh.busy==='brk');
   if(lead===w){c.sw+=G.dt;if(c.sw>2+B.r()*2){c.sw=0;const all=[w,...g];c.spk=all[(all.indexOf(c.spk)+1)%all.length]||w}}
   gk.focus=c.spk!==w&&c.spk.root.visible?c.spk:(g[0]||mm||null);
   yield}
  endG(w);B.need.social=0;B.need.thirst*=.5;B.need.bathroom*=.6;B.need.fatigue*=.5})}

// 쉬는 곳이 먼 사람(검수 등): 제자리에서 물 마시고 몸 풀기
function brkLocal(w,key,t0){const B=w._bh;
 return run(w,'brk',function*(){S.play(w,'Idle');startG(w,'drink',2.4,true);yield* waitS(2.4);endG(w);startG(w,'stretch',3,true);yield* waitS(3);endG(w);
  startG(w,'phone',0,true);while(G.t<t0+10&&!abortNow())yield;endG(w);B.need.thirst=0;B.need.fatigue*=.5},true)}

// ================= 퇴근 직전 정리 =================
function rushGen(w){const B=w._bh;
 return run(w,'rush',function*(){startG(w,'pack',2.2,true);S.replay(w,'PickUp');yield* waitS(2.2);endG(w);
  say(w,B.type==='느긋'?`${w.name} — 퇴근 10분 전, 벌써 정리 시작`:`${w.name} — 장갑 벗고 공구 정리, 퇴근 준비`);
  const a=B.r()*PI*2;const tc=(window.TBM_AT&&TBM_AT(w)&&window.TBM_C&&TBM_C(w))||S.tbmP;/* 다른 동 작업자는 자기 동 모이는 곳 */yield* walkT(w,S.freeV(V(tc.x+Math.cos(a)*2.5,0,tc.z+3+Math.sin(a)*1.2)),40);S.play(w,'Idle');
  const b=supNear(w,10);if(b&&b.role==='반장'&&B.r()<.5)say(b,`반장 — "${w.name}, 아직 10분 남았어요"`);
  while(PH()==='작업'&&!abortNow())yield;B.ret=null},true)}

// ================= 반장 순회 =================
const B_REM=['자재 정리 좀 해 둡시다','보안경 올려 쓰지 말고요','좋아요, 이 속도 유지','장갑 낡았으면 바꿔요','지게차 지나가면 한 발 물러서요','물 자주 마셔요','허리 숙이지 말고 무릎 굽혀서 들어요'];
const S_REM=['안전화 끈 확인','보호구 착용 상태 좋음','통로에 물건 두지 마세요','손 끼임 주의 — 방호장치 확인','귀마개 착용 확인','소화기 앞 비워 두세요'];
function bossVisit(b,tg){const B=b._bh;
 return run(b,'visit',function*(){const tp=tg.root.position;const off=b.root.position.clone().sub(tp).setY(0);if(off.lengthSq()<1e-3)off.set(1,0,0);off.normalize().multiplyScalar(1.4);
  if(!(yield* walkT(b,S.freeV(tp.clone().add(off).setY(0)),30)))return;S.lookAtP(b,tp);S.play(b,'Idle');
  startG(b,'point',2.6,true,tp);const sl=tg._bh&&tg._bh.busy==='slack';
  if(sl)say(b,`반장 — "${tg.name}, 휴대폰 넣고 합시다"`,true);else if(B.r()<.4)say(b,`반장 — "${tg.name}, ${B_REM[B.r()*B_REM.length|0]}"`);
  yield* waitS(2.6);endG(b)},true)}

// ================= 주기 갱신 (0.25분마다) =================
let lastTick=G.t,exLogged=-1,brkLogged={},rushN={};
function tick(){const t=G.t,ph=PH();
 // 국민체조 06:45~06:50
 EX.on=ph==='출근'&&t>=6*60+45&&t<6*60+50&&!G.ev&&!G.fire;
 if(EX.on&&exLogged!==G.day){exLogged=G.day;S.log('국민체조 — TBM 장소에 모여 반장 구령에 맞춰 몸풀기','flow')}
 for(const w of [...W,...OFF]){const B=w._bh;if(!B)continue;
  B.ex=EX.on&&w.root.visible&&!w.override&&w.cur==='Idle'&&w.root.position.distanceTo(S.tbmP)<6;
  if(!B.spdDone&&OFF.indexOf(w)<0){if(typeof w.spd==='number'){B.spdDone=true;w.spd*=B.P.spd}else if(S.claimSlot&&w.spd===undefined){B.spdDone=true;w.spd=1.45*B.P.spd}}
  let dm=t-B.lastT;B.lastT=t;if(dm<0||dm>30)dm=0;
  const N=B.need,P=B.P;
  if(ph==='작업'&&w.root.visible){N.fatigue+=dm*.0022*(1+P.lazy*.5);N.thirst+=dm*.0026;N.bathroom+=dm*.0017;N.social+=dm*.005*P.chat;N.boredom+=dm*(w.cur==='Idle'?.012:.003)*(.4+P.lazy)}
  else if(ph==='점심'){N.thirst=0;N.social=0;N.bathroom*=.3;N.fatigue*=.5;N.boredom=0}
  for(const k in N)N[k]=Math.min(1.2,N[k]);
  if(ph!=='작업')B.ret=null;
  B.cool-=dm;
  // 시선 대상: 지게차 8m 안 → 지게차, 아니면 가까운 사람
  if(w.root.visible&&B.idleT>2){const fp=S.fk.position;const d=Math.hypot(fp.x-w.root.position.x,fp.z-w.root.position.z);
   if(d<8&&w.root.position.y<2)B.look=fp;else{if(B.look===fp)B.look=null;if((B.lookT-=dm)<=0){B.lookT=.6+B.r()*1.5;B.look=null;B.glance=(B.r()-.5)*1.3*P.fidget;
    if(B.r()<.6){let best=null,bd=6;for(const o of W){if(o===w||!o.root.visible)continue;const dd=o.root.position.distanceTo(w.root.position);if(dd<bd){bd=dd;best=o}}if(best)B.look=best.root.position}}}}
 }
 if(halted()||ph!=='작업')return;
 // 쉬는 시간
 for(const t0 of BRK_T){if(t>=t0&&t<t0+7){const key=G.day+'_'+t0;if(!brkLogged[key]){brkLogged[key]=1;S.log(`${t0/60}:00 쉬는 시간 10분 — 정수기 앞 간이 휴게 공간에서 물 한 잔·잡담`,'flow')}
   for(const w of W){const B=w._bh;if(!B||B.brk===key||NOBREAK.has(w.role))continue;if(B.gen&&B.busy!=='brk'){continue}
    if(!atStationIdle(w)&&!(w.state==='work'&&!w.override&&!w.carry&&!w.holding&&w.root.visible&&!w.exempt&&!(w.role==='프레스'&&S.presses[w.idx]&&S.presses[w.idx].state==='loaded')&&B.stillT>.3))continue;
    B.brk=key;if(w.root.position.y<2&&w.root.position.distanceTo(CIRC[1].c)>18){brkLocal(w,key,t0)}else brkGen(w,key,t0)}}}
 const inBrk=BRK_T.some(t0=>t>=t0&&t<t0+10);
 // 퇴근 직전 (15:50~)
 if(t>=15*60+50){const key=G.day;rushN[key]=rushN[key]||0;
  for(const w of W){const B=w._bh;if(!B||rushN[key]>=3||B.rush===key||NOBREAK.has(w.role))continue;if(B.P.lazy<.35&&B.type!=='신입')continue;if(!atStationIdle(w))continue;if(B.r()<.5){B.rush=key;continue}
   B.rush=key;rushN[key]++;rushGen(w)}}
 // 반장 순회·지적
 for(const b of W){if(b.role!=='반장')continue;const B=b._bh;if(!B||b.override||b.exempt||!b.root.visible||b.state!=='work'||b.cur!=='Idle'||B.stillT<.5||t<B.nextVisit||inBrk)continue;
  const cand=W.filter(o=>o!==b&&o.root.visible&&o.state==='work'&&!o.dead&&o.root.position.y<2&&!NOBREAK.has(o.role)&&o.root.position.distanceTo(b.root.position)<26);
  if(!cand.length){B.nextVisit=t+2;continue}const sl=cand.find(o=>o._bh&&o._bh.busy==='slack');bossVisit(b,sl||cand[B.r()*cand.length|0]);B.nextVisit=t+3+B.r()*4}
 // 안전관리자: 순회 중 멈췄을 때 근로자 가리키며 지적
 for(const o of OFF){if(o.role!=='안전관리자')continue;const B=o._bh;if(!o.root.visible||o.override||o.cur!=='Idle'||B.stillT<.4||B.g||B.cool>0)continue;
  let tg=null,bd=5;for(const w of W){if(!w.root.visible||w.dead)continue;const d=w.root.position.distanceTo(o.root.position);if(d<bd){bd=d;tg=w}}
  if(tg){S.lookAtP(o,tg.root.position);startG(o,'point',2.2,false,tg.root.position);B.cool=4+B.r()*4;if(B.r()<.35)say(o,`안전관리자 — ${tg.name}에게 "${S_REM[B.r()*S_REM.length|0]}"`)}}
 if(inBrk)return;
 // 개인 행동
 const cap=Math.max(1,Math.round(activeN()*.15));let nb=busyN();
 for(const w of W){const B=w._bh;if(!B||NOBREAK.has(w.role))continue;const N=B.need,P=B.P;
  // 느긋: 감독 오면 바로 정신 차림
  const sup=supNear(w,12);
  if(B.type==='느긋'){if(sup&&!B.supNear&&(B.busy==='slack'||B.g==='phone'||B.busy==='chat')){B.snap=true;if(B.g==='phone')endG(w);say(w,`${w.name} — ${sup.role==='반장'?'반장':'안전관리자'} 오자 휴대폰 집어넣음`,true)}B.supNear=!!sup}
  if(B.snap&&!B.busy)B.snap=false;
  if(!atStationIdle(w)){continue}
  if(B.cool>0){continue}
  const r=B.r();
  // 자리 비우는 것 (전체의 15%까지)
  if(nb<cap){
   if(N.bathroom>.9&&!SPOT.wc.by){microWC(w);B.cool=15;nb++;continue}
   if(N.social>.6&&nb+2<=cap&&r<.5){let mate=null,bd=7;for(const o of W){if(o===w||NOBREAK.has(o.role)||!o._bh||o._bh.cool>0||!atStationIdle(o))continue;if(Math.abs(o.root.position.y-w.root.position.y)>1)continue;const d=o.root.position.distanceTo(w.root.position);if(d<bd){bd=d;mate=o}}
    if(mate&&(!sup||B.type!=='느긋')){microChat(w,mate);B.cool=mate._bh.cool=12;nb+=2;continue}}
   if(N.thirst>(w.role==='조립'?.9:.75)&&w.root.position.y<2&&w.root.position.distanceTo(SPOT.waterL.p)<16){if(!SPOT.waterL.by){microWater(w);B.cool=10;nb++;continue}}
   else if(N.thirst>.8&&!B.g&&B.idleT>1){startG(w,'drink',2.6);N.thirst=0;B.cool=4;say(w,`${w.name} — 개인 물병으로 물 한 모금`);continue}
   if(B.type==='느긋'&&!sup&&N.boredom>.55&&r<.35){microSlack(w);B.cool=10;nb++;continue}}
  // 제자리 몸짓 (일 흐름 안 막음)
  if(B.g||B.idleT<1)continue;
  if(N.fatigue>.55&&r<.25){startG(w,r<.12?'stretch':'neck',2.6+r*2);N.fatigue-=.25;if(r<.05)say(w,`${w.name} — 기지개 쭉`);B.cool=2;continue}
  if(N.fatigue>.4&&r<.08){startG(w,'sweat',2.4);N.fatigue-=.1;B.cool=2;continue}
  if(N.boredom>.5&&r<.25){if(r<.1||B.type==='느긋'&&!sup){startG(w,'phone',3+B.r()*4)}else{startG(w,'yawn',2.2);if(r<.03)say(w,`${w.name} — 하품 크게 한 번`)}N.boredom-=.3;B.cool=2;continue}
  if(r<.03*P.fidget){startG(w,'sway',3+r*20);B.cool=2}
 }
 // 덜렁: 가끔 횡단보도 좌우 확인 생략 (walk의 looked 깃발)
 for(const w of W){const B=w._bh;if(!B||B.type!=='덜렁')continue;if(B.careless>t)continue;if(B.r()<.004){B.careless=t+6;say(w,`${w.name} — 서두르다 좌우 확인 없이 걸음`)}}
}
// 자리 비웠다가 사고·화재로 끊긴 사람: 상황 끝나면 제자리로
function retGen(w){const B=w._bh;const R=B.ret;return run(w,'ret',function*(){const ok=yield* walkT(w,R.p.clone(),45,()=>G.ev||G.closedToday||PH()!=='작업');if(ok)w.root.rotation.y=R.ry;S.play(w,'Idle');B.retTry=(B.retTry||0)+1;if(ok||B.retTry>2){B.ret=null;B.retTry=0}},true,true)}

function loop(){requestAnimationFrame(loop);
 try{
  if(G.dt>0)EX.t+=G.dt;
  for(const w of ALL){const B=w._bh;const p=w.root.position;const d=Math.abs(p.x-B.px)+Math.abs(p.z-B.pz)+Math.abs(p.y-B.py);B.px=p.x;B.py=p.y;B.pz=p.z;if(d<.012)B.stillT+=G.dt;else B.stillT=0}
  const hz=halted();
  for(const w of W){const B=w._bh;if(!B)continue;
   // 다른 시스템이 override를 가져갔으면 정리
   if(B.gen&&w.override!==B.gen){const g=B.gen;try{g.return()}catch(e){}if(B.gen)finish(w)}
   // 큰 사고·화재: 바로 손 떼기
   if(B.gen&&(G.ev||G.closedToday||(G.fire&&B.busy!=='ret'))){const g=B.gen;w.override=null;try{g.return()}catch(e){}}
   if((G.ev||G.fire)&&B.g)endG(w);
   if(B.careless>G.t&&B.stillT===0)w.looked=1;
   if(B.ret&&!B.gen&&!w.override&&!w.exempt&&!G.ev&&!G.stop&&!G.closedToday&&PH()==='작업'&&w.state==='work'&&w.root.visible&&!w.carry)retGen(w)}
  for(const o of OFF){const B=o._bh;if(B&&B.gen&&o.override!==B.gen){try{B.gen.return()}catch(e){}if(B.gen)finish(o)}if(B&&(G.ev||G.fire)&&B.g)endG(o)}
  if(G.t-lastTick>=.25||G.t<lastTick){lastTick=G.t;tick()}
 }catch(e){console.warn('behavior',e)}}
const ALL=[...W,...OFF].filter(w=>w._bh);
requestAnimationFrame(loop);
S.BH={TYPES,SPOT,CIRC,EX,tick,say,startG,endG,microSlack,bossVisit};
window.__bh=()=>W.map(w=>w._bh&&{n:w.name,r:w.role,t:w._bh.type,busy:w._bh.busy,g:w._bh.g,need:Object.fromEntries(Object.entries(w._bh.need).map(([k,v])=>[k,+v.toFixed(2)]))});
}
})();
