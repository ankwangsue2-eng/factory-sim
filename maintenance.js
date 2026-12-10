// 설비보전 (maintenance.js) — 고장·보전팀·LOTO·외부 AS 기사
// life.js 다음에 불러옴. index.html·machines.js·life.js·ppe.js·vehicles.js는 읽기만 하고 window.SIM만 씀.
// 시험: window.__fault('press2','hyd') · window.__maint (상태·작업일지)
(function(){
const S=window.SIM;if(!S)return;
const ready=()=>S.W&&S.W.length>=13&&S.gridP&&S.TPL&&S.TPL.worker_m&&S.presses&&S.presses[0]&&S.presses[0].g&&S.crane&&S.fk&&S.F;
if(ready())setTimeout(init,50);else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},300)}

function init(){
const {THREE,V,G,W}=S;const PI=Math.PI;const R=Math.random;
const LOG=(t,c)=>S.log(t,c||'mt');
const PH=()=>S.PH();
const Y0=.15;
{const st=document.createElement('style');st.textContent=`.log li.mt{color:#ffb74d}.log li.mtok{color:#a5d6a7}.log li.mtas{color:#ce93d8}
#mtChip{position:fixed;left:10px;top:112px;z-index:3;background:#0d1116d9;color:#eef1f4;border:1px solid #ffffff2a;border-radius:8px;padding:5px 8px;font-size:11.5px;line-height:1.35;max-width:62vw;pointer-events:none}
#mtChip b{color:#ff8a65}#mtChip .ok{color:#a5d6a7}#mtChip .w{color:#ffd54f}`;document.head.appendChild(st)}
const chip=document.createElement('div');chip.id='mtChip';const HUDP=window.HUD&&HUD.panel;if(!HUDP)document.body.appendChild(chip);// HUD 있으면 '설비' 칩/시트로

// ================= 공용 도형·재질 =================
const GC={},MC={};
const gq=(k,f)=>GC[k]||(GC[k]=f());
const mat=(c,o={})=>{const k=c+JSON.stringify(o);return MC[k]||(MC[k]=new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:.05,...o}))};
function bx(w,h,d,m,x,y,z,p,sh){const o=new THREE.Mesh(gq('b'+w+'_'+h+'_'+d,()=>new THREE.BoxGeometry(w,h,d)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;(p||S.scene).add(o);return o}
function cy(r1,r2,h,m,x,y,z,p,seg=12){const o=new THREE.Mesh(gq('c'+r1+'_'+r2+'_'+h+'_'+seg,()=>new THREE.CylinderGeometry(r1,r2,h,seg)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);(p||S.scene).add(o);return o}
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function plate(txt,w,h,bg,fg,x,y,z,ry,p,sub){const t=ctex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 if(sub){g.font=`900 ${Math.round(H*.4)}px sans-serif`;g.fillText(txt,W/2,H*.33);g.font=`700 ${Math.round(H*.22)}px sans-serif`;g.fillText(sub,W/2,H*.75)}else{let s=Math.round(H*.6);g.font=`900 ${s}px sans-serif`;while(g.measureText(txt).width>W*.92&&s>8){s-=2;g.font=`900 ${s}px sans-serif`}g.fillText(txt,W/2,H/2+2)}});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.position.set(x,y,z);m.rotation.y=ry||0;(p||S.scene).add(m);return m}
const tapeTex=ctex(128,16,(g,W,H)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#151515':'#f4c200';g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+16,0);g.lineTo(i*16+8,H);g.lineTo(i*16-8,H);g.fill()}});tapeTex.wrapS=THREE.RepeatWrapping;
const M_TAPE=new THREE.MeshBasicMaterial({map:tapeTex,side:THREE.DoubleSide});
const M_OIL=new THREE.MeshStandardMaterial({color:'#1d160a',roughness:.06,metalness:.35,transparent:true,opacity:.86,depthWrite:false});
const M_SCREEN=new THREE.MeshStandardMaterial({color:'#0e2236',emissive:'#2b8cff',emissiveIntensity:.55,roughness:.3});
const signTex=ctex(256,320,(g,W,H)=>{g.fillStyle='#f4c200';g.fillRect(0,0,W,H);g.fillStyle='#151515';g.fillRect(0,0,W,58);g.fillStyle='#f4c200';g.font='900 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('주 의',W/2,31);
 g.fillStyle='#151515';g.font='900 66px sans-serif';g.fillText('점검중',W/2,128);g.font='800 28px sans-serif';g.fillText('설비 정비 작업',W/2,196);g.fillText('관계자 외',W/2,240);g.fillText('출입금지',W/2,276)});
const tagTex=ctex(96,160,(g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#c62828';g.fillRect(0,0,W,52);g.fillStyle='#fff';g.font='900 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('위험',W/2,28);
 g.fillStyle='#111';g.font='900 22px sans-serif';g.fillText('조작',W/2,76);g.fillText('금지',W/2,102);g.font='700 13px sans-serif';g.fillText('DO NOT',W/2,128);g.fillText('OPERATE',W/2,144)});
const M_TAG=new THREE.MeshBasicMaterial({map:tagTex,side:THREE.DoubleSide});

// ================= 떠 있는 상태표(스프라이트) =================
function mkSprite(){const c=document.createElement('canvas');c.width=512;c.height=96;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.renderOrder=9;sp.visible=false;S.scene.add(sp);sp.userData={c,t,txt:''};return sp}
function setSprite(sp,txt,bg){if(sp.userData.txt===txt+bg)return;sp.userData.txt=txt+bg;const {c,t}=sp.userData,g=c.getContext('2d');g.font='900 44px sans-serif';const w=Math.min(512,Math.ceil(g.measureText(txt).width+48));
 g.clearRect(0,0,512,96);g.fillStyle=bg;const x0=(512-w)/2,r=22;g.beginPath();g.moveTo(x0+r,4);g.lineTo(x0+w-r,4);g.quadraticCurveTo(x0+w,4,x0+w,4+r);g.lineTo(x0+w,92-r);g.quadraticCurveTo(x0+w,92,x0+w-r,92);g.lineTo(x0+r,92);g.quadraticCurveTo(x0,92,x0,92-r);g.lineTo(x0,4+r);g.quadraticCurveTo(x0,4,x0+r,4);g.fill();
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,50);t.needsUpdate=true;sp.scale.set(4.6,.86,1)}

// ================= 경보음 =================
let AC=null;addEventListener('pointerdown',()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}else if(AC.state==='suspended')AC.resume()},{passive:true});
function beep(n,f){if(!AC||document.hidden)return;try{const t0=AC.currentTime;for(let i=0;i<(n||3);i++){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f||880;g.gain.setValueAtTime(0,t0+i*.32);g.gain.linearRampToValueAtTime(.045,t0+i*.32+.02);g.gain.setValueAtTime(.045,t0+i*.32+.16);g.gain.linearRampToValueAtTime(0,t0+i*.32+.2);o.connect(g);g.connect(AC.destination);o.start(t0+i*.32);o.stop(t0+i*.32+.22)}}catch(e){}}

// ================= 코루틴 도구 =================
function* sleep(s){let a=0;while(a<s){if(!G.stop)a+=G.dt;yield}}
function* until(f,max){let a=0;while(!f()){a+=G.dt;if(max&&a>max)return false;yield}return true}
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function okG(x,z){const c=S.cell(x,z);return S.free(S.gridP,c[0],c[1])}
function* go(p,v,run){p.pin=false;unpose(p);const it=S.walk(p,V(v.x,0,v.z),run);let lp=p.root.position.clone(),st=0,tt=0;
 while(true){const r=it.next();if(r.done)break;tt+=G.dt||0;if(tt>150){LOG(`${p.name} — 길이 막혀 다른 쪽으로 돌아감`,'mt');break}/* 시뮬 150초(게임 약 75분) 넘게 못 가면 끊음 — 갈 수 없는 자리로 하루 넘게 걸으며 설비가 멈춰 있던 것 */if(d2(p.root.position,lp)<.01){if(!G.stop)st+=G.dt;if(st>4&&!p.exempt){p.exempt=true;p._mtEx=1}if(st>10)break}else{st=0;lp.copy(p.root.position)}yield}
 if(p._mtEx){p.exempt=false;p._mtEx=0}S.play(p,'Idle')}
function face(p,v){S.lookAtP(p,v)}

// ================= 자세(뼈) : 웅크림·숙임·손 뻗기 =================
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_q=new THREE.Quaternion(),_P=new THREE.Quaternion(),_t=new THREE.Quaternion(),_w=new THREE.Vector3();
function rotToward(b,eff,tgt){b.getWorldPosition(_a);eff.getWorldPosition(_b);_b.sub(_a);_c.copy(tgt).sub(_a);if(_b.lengthSq()<1e-8||_c.lengthSq()<1e-8)return;_b.normalize();_c.normalize();_q.setFromUnitVectors(_b,_c);b.parent.getWorldQuaternion(_P);_t.copy(_P).invert().multiply(_q).multiply(_P);b.quaternion.premultiply(_t);b.updateMatrixWorld(true)}
function reach(p,sd,tgt){const k='_arm'+sd;const ch=p[k]||(p[k]=[S.boneOf(p,'UpperArm'+sd),S.boneOf(p,'LowerArm'+sd),S.boneOf(p,'Fist'+sd)]);const [up,lo,fi]=ch;if(up===p.g)return;for(let i=0;i<3;i++){rotToward(lo,fi,tgt);rotToward(up,fi,tgt)}}
function hookPose(p){if(p._mtHook)return;p._mtHook=1;const mu=p.mixer.update.bind(p.mixer);p.mp={};/* 발뼈 처음 자리·지난 프레임 값(2026-12-10: 전에는 쪼그림 때 발 위치를 매 프레임 덧써서, 동작이 발 위치를 다시 안 쓰는 동안 쌓여 발이 수십 m 늘어나 남색 덩어리가 됨) */p._mtFoot=['FootL','FootR'].map(n=>{const b=S.boneOf(p,n);return b===p.g?null:{b,rest:b.position.clone()}}).filter(Boolean);p.mixer.update=function(dt){for(const F of p._mtFoot){if(F.saved){F.b.position.copy(F.saved);F.saved=null}}/* 지난 프레임에 올린 만큼 먼저 되돌림 — 동작이 발 위치를 안 쓰는 때(멈춘 동작)에 쌓이지 않게 */mu(dt);try{applyPose(p,dt)}catch(e){}return this}}
function applyPose(p,dt){const P=p.mp;if(!P)return;
 const tgt=P.crT||0;P.cr=(P.cr||0)+(tgt-(P.cr||0))*Math.min(1,(dt||.016)*5);if(Math.abs(P.cr)<.002&&!tgt&&P.cr){P.cr=0;if(P.base==null)p.root.position.y=Y0}
 if(P.cr||P.base!=null){p.root.position.y=(P.base!=null?P.base:Y0)-P.cr}
 if(!P.cr&&!P.R&&!P.L)return;p.root.updateMatrixWorld(true);
 if(P.cr){const cr=Math.max(0,Math.min(.4,P.cr));for(const F of p._mtFoot||[]){const b=F.b;F.saved=b.position.clone();b.getWorldPosition(_w);_w.y+=cr;b.parent.worldToLocal(_w);if(_w.distanceTo(F.rest)*b.parent.getWorldScale(_c).x>.6){b.position.copy(F.saved);F.saved=null;continue}/* 처음 자리에서 0.6 m 넘게는 절대 안 옮김 */b.position.copy(_w)}p.root.updateMatrixWorld(true)}
 const tm=performance.now()/1000;
 for(const sd of ['R','L']){let v=P[sd];if(!v)continue;if(typeof v==='function')v=v();if(!v)continue;_w.copy(v);
  if(P.osc&&P.osc[sd]){const o=P.osc[sd];_w.x+=Math.sin(tm*o[0])*o[1];_w.y+=Math.cos(tm*o[0]*1.3)*o[2]}reach(p,sd,_w)}}
function crouch(p,on){if(on){if(!p.mp.crT){p.mp.crT=.24;S.replay(p,'SitDown')}}else if(p.mp.crT){p.mp.crT=0;S.replay(p,'StandUp')}}
function bend(p){S.replay(p,'PickUp');const a=p.acts.PickUp;if(a){a.time=a.getClip().duration*.42;a.paused=true}p.mp.bent=1}
function unpose(p){const P=p.mp;if(!P)return;if(P.bent){const a=p.acts.PickUp;if(a)a.paused=false;P.bent=0;S.play(p,'Idle')}if(P.crT){P.crT=0;P.cr=0;p.root.position.y=Y0;S.play(p,'Idle')}P.R=P.L=null;P.osc=null;P.base=null}
function* standUp(p){if(p.mp.crT){crouch(p,false);yield* sleep(.7)}unpose(p)}
function* act(p,n,s){S.replay(p,n);yield* sleep(s)}
// 앉기/일어서기(의자·벤치): 뒤/앞 자리까지 걸어가서 → 고정(pin)한 채 의자 위로 미끄러지듯 0.5초 → 돌아서 앉음. 일어설 땐 반대로.
function* slideTo(p,v,dur){const a=p.root.position.clone(),b=V(v.x,a.y,v.z);let t=0;while(t<dur){t+=G.dt||.016;p.root.position.lerpVectors(a,b,Math.min(1,t/dur));yield}}
function* sitOn(p,from,seat,f){yield* go(p,from);p.pin=true;p.exempt=true;p._mtEx=1;yield* slideTo(p,seat,.5);p.root.rotation.y=f;S.replay(p,'SitDown');p._mtSeat={from,seat};yield* sleep(.9)}
function* getUp(p){const st=p._mtSeat;if(!st)return;if(p.cur==='SitDown'){S.replay(p,'StandUp');yield* sleep(.9)}yield* slideTo(p,st.from,.5);p._mtSeat=null;p.pin=false;if(p._mtEx){p.exempt=false;p._mtEx=0}S.play(p,'Idle')}
function seatCleanup(p){const st=p._mtSeat;if(!st)return;if(p.cur==='SitDown')S.replay(p,'StandUp');p.root.position.set(st.from.x,p.root.position.y,st.from.z);p._mtSeat=null}// 끊길 때(출동 등): 의자 바로 뒤 자리로 일어섬(0.5 m — 일어나는 동작과 함께)

// 뼈에 소품 붙이기(기본 자세 기준)
function boneAdd(p,name,obj,local){const b=S.boneOf(p,name);if(b===p.g){p.root.add(obj);obj.position.copy(local);return}const r=p.root;const kp=r.position.clone(),ky=r.rotation.y;r.position.set(0,0,0);r.rotation.set(0,0,0);p.mixer.update(0);r.updateMatrixWorld(true);obj.position.copy(local);r.add(obj);r.updateMatrixWorld(true);b.attach(obj);r.position.copy(kp);r.rotation.y=ky;r.updateMatrixWorld(true)}
function handHold(p,obj,sd){const b=S.boneOf(p,'Fist'+(sd||'R'));if(b===p.g){p.root.add(obj);obj.position.set(-.25,.45,.1);return obj}const s=new THREE.Vector3();p.g.updateMatrixWorld(true);b.getWorldScale(s);obj.scale.multiplyScalar(1/s.x);b.add(obj);obj.position.set(0,-.12/s.y,0);return obj}
function backTag(p,txt,bg,fg){const t=ctex(256,128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;let s=78;g.font=`900 ${s}px sans-serif`;while(g.measureText(txt).width>W*.92){s-=4;g.font=`900 ${s}px sans-serif`}g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2+4)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.34,.17),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(0,.84,-.19);m.rotation.y=PI;p.root.add(m);return m}

// ================= 소품 =================
function mkToolbox(){const g=new THREE.Group();bx(.42,.18,.2,'#c62828',0,-.1,0,g);bx(.43,.03,.21,'#8e1b1b',0,0,0,g);bx(.24,.02,.03,'#222',0,.06,0,g);bx(.02,.06,.03,'#222',-.11,.03,0,g);bx(.02,.06,.03,'#222',.11,.03,0,g);return g}
function mkCone(){const g=new THREE.Group();bx(.36,.03,.36,'#222',0,.015,0,g);const c=cy(.03,.15,.5,'#ff6d00',0,.28,0,g,10);c.castShadow=true;cy(.075,.1,.08,'#f5f5f5',0,.33,0,g,10);g.visible=false;S.scene.add(g);return g}
function mkTape(){const m=new THREE.Mesh(gq('tape',()=>new THREE.PlaneGeometry(1,.07)),M_TAPE.clone());m.material.map=tapeTex.clone();m.material.map.needsUpdate=true;m.visible=false;S.scene.add(m);return m}
function setTape(m,a,b,y){const L=d2(a,b);m.position.set((a.x+b.x)/2,y||.62,(a.z+b.z)/2);m.scale.set(L,1,1);m.rotation.set(0,-Math.atan2(b.z-a.z,b.x-a.x),0);m.material.map.repeat.set(L*3,1);m.visible=true}
function mkSign(){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({map:signTex,roughness:.6});[1,-1].forEach(s=>{const pnl=new THREE.Mesh(gq('signP',()=>new THREE.PlaneGeometry(.5,.62)),m);pnl.position.set(0,.36,s*.13);pnl.rotation.set(s*.21,s>0?0:PI,0);g.add(pnl)});bx(.5,.03,.3,'#f4c200',0,.02,0,g);g.visible=false;S.scene.add(g);return g}
function mkLock(){const g=new THREE.Group();bx(.07,.075,.035,'#d32f2f',0,0,0,g);const sh=new THREE.Mesh(gq('shk',()=>new THREE.TorusGeometry(.024,.006,6,12,PI)),mat('#cfd8dc',{metalness:.8,roughness:.3}));sh.position.y=.037;g.add(sh);
 const tg=new THREE.Mesh(gq('tagP',()=>new THREE.PlaneGeometry(.11,.18)),M_TAG);tg.position.set(.02,-.14,.01);tg.rotation.z=.08;g.add(tg);g.visible=false;S.scene.add(g);return g}
function mkPuddle(){const m=new THREE.Mesh(gq('pud',()=>new THREE.CircleGeometry(.5,20)),M_OIL);m.rotation.x=-PI/2;m.visible=false;m.renderOrder=1;S.scene.add(m);return m}
function mkPads(){const g=new THREE.Group();for(let i=0;i<3;i++){const p=bx(.28,.008,.28,'#f5f5f5',(i-1)*.25,.01,(i%2)*.1,g);p.rotation.y=i*.6}g.visible=false;S.scene.add(g);return g}
function mkPart(c){const g=new THREE.Group();cy(.07,.07,.12,c,0,.06,0,g,10);bx(.16,.03,.16,c,0,.015,0,g);g.visible=false;S.scene.add(g);return g}
function mkLaptop(){const g=new THREE.Group();bx(.34,.025,.24,'#30353b',0,.0125,0,g);const lid=new THREE.Group();lid.position.set(0,.025,-.12);g.add(lid);bx(.34,.22,.015,'#30353b',0,.11,0,lid);const s=new THREE.Mesh(gq('scr',()=>new THREE.PlaneGeometry(.3,.18)),M_SCREEN);s.position.set(0,.11,.009);lid.add(s);lid.rotation.x=-.25;g.userData.lid=lid;
 const cb=bx(.012,.012,.9,'#222',.25,.006,.25,g);cb.rotation.y=.5;g.visible=false;S.scene.add(g);return g}
function mkBeacon(p,x,y,z){const m=new THREE.MeshStandardMaterial({color:'#5a1010',emissive:'#000',roughness:.4});cy(.05,.05,.12,'#333',x,y,z,p,8);const d=new THREE.Mesh(gq('bcn',()=>new THREE.SphereGeometry(.11,12,8,0,PI*2,0,PI/2)),m);d.position.set(x,y+.06,z);(p||S.scene).add(d);return m}
function mkLotoBox(x,y,z,ry,txt){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;S.scene.add(g);bx(.34,.44,.16,'#9aa5ad',0,0,0,g,true);bx(.3,.4,.01,'#b0bbc2',0,0,.085,g);
 const h=new THREE.Group();h.position.set(0,.02,.1);g.add(h);bx(.05,.18,.04,'#d32f2f',0,0,0,h);cy(.05,.05,.03,'#f4c200',0,0,-.01,h,12).rotation.x=PI/2;
 plate(txt||'주전원',.3,.07,'#263238','#fff',0,.17,.092,0,g);plate('ON  OFF',.24,.05,'#cfd8dc','#111',0,-.13,.092,0,g);g.userData.h=h;return g}
function lockPos(box){return box.localToWorld(V(.07,-.02,.13))}

// ---- 설비보전실(철망 칸막이 방) ----
// 자리: 공장 남동쪽 끝(입출고장 가드레일 x 25.5 동쪽, 보행교 B 계단 동쪽) x 28.6~32.6(동쪽 벽), z 16.0~20.85
//  · 계단 옆 보행 통로(x 26.8~28.6)·북쪽 통로(복지동 문 쪽, x 30~32.6)·남쪽 벽 소화기(30,22.3) 앞 통로(z 20.85~22.6)는 비워 둠
//  · 문: 북쪽 벽 x 29.15~30.85(미닫이 철망문, 열어 둔 채) — 걷기 격자에 뚫려 있음
const RM={x0:28.6,x1:32.8,z0:16.0,z1:20.85,d0:29.15,d1:30.85,H:2.2};
const ROOM={door:V(31.6,0,8.6),doorIn:V(30,0,16.7),doorOut:V(30,0,15.3),
 bench:[V(30.3,0,19.7),V(31.4,0,19.7)],benchLook:[V(30.3,1.0,20.55),V(31.4,1.0,20.55)],vise:V(30.25,1.08,20.42),
 desk:V(29.8,0,17.65),deskLook:V(29.05,.95,17.65),board:V(28.66,1.65,17.65),
 shelf:V(31.45,0,18.0),shelfLook:V(32.1,1.1,18.0),cab:V(31.35,0,16.45),cabLook:V(31.9,1.0,16.45),
 cart:V(29.0,0,19.6),cartLook:V(29.0,.95,20.45)};
ROOM.spots=[ROOM.desk,ROOM.bench[0],ROOM.shelf];
// 앉는 자리: 책상 의자(앉으면 -x 책상을 봄), 대기 벤치 2자리(앉으면 +z 방 안을 봄)
const CH={p:V(29.72,0,17.65),back:V(30.2,0,17.65),f:-PI/2};const SEATB=[{p:V(31.2,0,16.42),front:V(31.2,0,16.95),f:0},{p:V(31.6,0,16.42),front:V(31.6,0,16.95),f:0}];
const MESH_TEX=ctex(128,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.strokeStyle='rgba(96,108,116,1)';g.lineWidth=2;for(let i=0;i<=W;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,H);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(W,i);g.stroke()}});
MESH_TEX.wrapS=MESH_TEX.wrapT=THREE.RepeatWrapping;
const M_FRAME=mat('#59636b',{metalness:.5,roughness:.45}),M_KICK=mat('#f2c230',{roughness:.6});
function meshPanel(x0,z0,x1,z1,p){const L=Math.hypot(x1-x0,z1-z0);if(L<.05)return;const t=MESH_TEX.clone();t.needsUpdate=true;t.repeat.set(L*1.1,(RM.H-.25)*1.1);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(L,RM.H-.25),new THREE.MeshStandardMaterial({map:t,alphaTest:.35,side:THREE.DoubleSide,roughness:.6,metalness:.4}));
 m.position.set((x0+x1)/2,.2+(RM.H-.25)/2+.05,(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);(p||S.scene).add(m);return m}
// 벽 한 줄(기둥 1.2m 간격·위아래 가로대·바닥 걸레받이)
function meshWall(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.2)),ux=(x1-x0)/L,uz=(z1-z0)/L,ry=-Math.atan2(z1-z0,x1-x0);
 for(let i=0;i<=n;i++){const x=x0+ux*L*i/n,z=z0+uz*L*i/n;bx(.06,RM.H,.06,M_FRAME,x,.15+RM.H/2,z)}
 [[.18,.05],[RM.H+.12,.05],[1.25,.035]].forEach(([y,h])=>{const r=bx(L,h,.04,M_FRAME,(x0+x1)/2,y,(z0+z1)/2);r.rotation.y=ry});
 const k=bx(L,.14,.025,M_KICK,(x0+x1)/2,.24,(z0+z1)/2);k.rotation.y=ry;meshPanel(x0,z0,x1,z1)}
{const g=S.scene;
 // 바닥(에폭시) — 보행통로 칠 위를 덮음
 {const f=new THREE.Mesh(new THREE.PlaneGeometry(RM.x1-RM.x0,RM.z1-RM.z0),new THREE.MeshStandardMaterial({color:'#8d99a2',roughness:.55,metalness:.05,polygonOffset:true,polygonOffsetFactor:-2}));f.rotation.x=-PI/2;f.position.set((RM.x0+RM.x1)/2,.185,(RM.z0+RM.z1)/2);f.receiveShadow=true;g.add(f)}
 // 문 앞 노랑·검정 띠(바닥)
 {const t=bx(RM.d1-RM.d0,.01,.12,mat('#f2c230'),(RM.d0+RM.d1)/2,.19,RM.z0-.12,g);}
 // 철망 벽: 북쪽(문 양옆)·서쪽·남쪽 — 동쪽은 공장 벽
 meshWall(RM.x0,RM.z0,RM.d0,RM.z0);meshWall(RM.d1,RM.z0,RM.x1,RM.z0);meshWall(RM.x0,RM.z0,RM.x0,RM.z1);meshWall(RM.x0,RM.z1,RM.x1,RM.z1);
 // 문틀(위 레일) + 미닫이 철망문(열어 둔 채 동쪽 벽 바깥에 겹쳐 둠)
 bx(.08,RM.H+.02,.08,M_FRAME,RM.d0,.15+RM.H/2,RM.z0);bx(.08,RM.H+.02,.08,M_FRAME,RM.d1,.15+RM.H/2,RM.z0);
 bx(RM.d1-RM.d0+1.9,.08,.1,M_FRAME,(RM.d0+RM.d1)/2+.9,RM.H+.2,RM.z0-.08);
 {const dg=new THREE.Group();dg.position.set(RM.d1+.85,0,RM.z0-.09);g.add(dg);const dw=1.66;
  [[-dw/2],[dw/2]].forEach(([x])=>bx(.05,RM.H-.05,.05,mat('#2f7d4a',{metalness:.4}),x,.15+(RM.H-.05)/2,0,dg));[.22,RM.H+.05,1.2].forEach(y=>bx(dw,.05,.05,mat('#2f7d4a',{metalness:.4}),0,y,0,dg));
  meshPanel(-dw/2,0,dw/2,0,dg).position.set(0,.2+(RM.H-.25)/2+.05,0);bx(.04,.25,.06,'#222',-dw/2+.12,1.15,-.05,dg)}
 // 표지
 plate('설비보전실',1.5,.32,'#1565c0','#fff',(RM.d0+RM.d1)/2,RM.H+.41,RM.z0-.14,PI,g);
 plate('관계자 외 출입금지',.48,.13,'#fff','#c62828',(RM.x0+RM.d0)/2,1.55,RM.z0-.04,PI,g);
 plate('설비보전실 · MAINTENANCE',1.6,.3,'#1565c0','#fff',RM.x0-.04,1.85,18.4,-PI/2,g);
 // ① 작업대(바이스)
 {const x=30.9,z=20.5;bx(2.0,.06,.6,'#8d6e63',x,.95,z,g,true);[[-.95,-.27],[.95,-.27],[-.95,.27],[.95,.27]].forEach(([a,b])=>bx(.05,.78,.05,M_FRAME,x+a,.54,z+b,g));bx(1.95,.04,.55,M_FRAME,x,.32,z,g);
  bx(.55,.5,.55,'#455a64',x+.62,.68,z,g,true);for(let i=0;i<3;i++)bx(.5,.01,.01,'#263238',x+.62,.5+i*.16,z-.28,g);
  // 바이스
  const vx=30.25,vz=20.42;bx(.22,.06,.16,'#37474f',vx,1.01,vz,g);bx(.08,.12,.14,'#455a64',vx-.07,1.1,vz,g);bx(.08,.12,.14,'#455a64',vx+.07,1.1,vz,g);const sc=cy(.012,.012,.3,'#cfd8dc',vx,1.08,vz-.12,g,6);sc.rotation.x=PI/2;cy(.015,.015,.16,'#cfd8dc',vx,1.08,vz-.27,g,6).rotation.z=PI/2;
  // 공구판(타공판) — 남쪽 철망에 걸어 둠
  const pt=ctex(512,256,(c,W,H)=>{c.fillStyle='#a1887f';c.fillRect(0,0,W,H);c.fillStyle='#6d4c41';for(let y=10;y<H;y+=16)for(let xx=10;xx<W;xx+=16){c.beginPath();c.arc(xx,y,2.4,0,7);c.fill()}
   c.fillStyle='#fff';c.globalAlpha=.85;const sil=(fx)=>{c.save();fx();c.restore()};c.globalAlpha=1;
   c.strokeStyle='#263238';c.lineWidth=2;const tools=[['#90a4ae',40,40,14,150],['#90a4ae',70,40,12,130],['#90a4ae',96,40,10,110],['#c62828',140,40,26,90],['#ffb300',190,40,18,120],['#ffb300',220,40,14,110],['#1565c0',260,36,30,70],['#37474f',320,40,16,150],['#37474f',350,40,12,130],['#90a4ae',400,46,60,22],['#90a4ae',400,90,52,20],['#90a4ae',400,130,44,18],['#c62828',470,40,20,100]];
   tools.forEach(([col,x0,y0,w,h])=>{c.fillStyle=col;c.fillRect(x0,y0,w,h);c.strokeRect(x0,y0,w,h)});
   c.fillStyle='#263238';c.font='900 22px sans-serif';c.fillText('공구 정위치 · 사용 후 제자리',40,236)});
  const pb=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.9),new THREE.MeshStandardMaterial({map:pt,roughness:.9}));pb.position.set(x,1.6,RM.z1-.04);pb.rotation.y=PI;g.add(pb);
  bx(1.86,.04,.05,M_FRAME,x,2.07,RM.z1-.04,g);bx(1.86,.04,.05,M_FRAME,x,1.13,RM.z1-.04,g);
  // 작업대 위: 부품 상자·걸레
  bx(.3,.12,.2,'#1e88e5',x+.75,1.04,z+.12,g);bx(.22,.02,.16,'#eceff1',x-.2,.99,z+.1,g)}
 // ② 공구 캐비닛(빨강, 바퀴) — 남동 구석
 {const x=32.17,z=19.65;bx(.42,.95,.85,'#c62828',x,.67,z,g,true);for(let i=0;i<5;i++)bx(.01,.012,.75,'#7f1515',x-.215,.35+i*.16,z,g);bx(.44,.04,.87,'#8e1b1b',x,1.16,z,g);
  [[-.15,-.36],[.15,-.36],[-.15,.36],[.15,.36]].forEach(([a,b])=>{const w=cy(.05,.05,.04,'#222',x+a,.2,z+b,g,8);w.rotation.z=PI/2})}
 // ③ 예비품 선반(4단, 부품 상자) — 동쪽 벽
 {const x=32.17,z=17.98,L=1.95;[[-L/2,-.2],[L/2,-.2],[-L/2,.2],[L/2,.2]].forEach(([b,a])=>bx(.04,2.0,.04,M_FRAME,x+a,1.15,z+b,g));
  const cols=['#1e88e5','#43a047','#fbc02d','#e53935','#8d6e63','#90a4ae'];
  [.32,.8,1.28,1.76].forEach((y,k)=>{bx(.45,.03,L,'#78909c',x,y,z,g);for(let i=0;i<4;i++){const c=cols[(i+k*2)%cols.length];bx(.32,.22,.38,c,x+.02,y+.125,z-L/2+.27+i*.47,g)}});
  const lb=plate('예비품',.5,.12,'#263238','#fff',x-.24,2.08,z,-PI/2,g)}
 // ④ 윤활유 캐비닛(노랑, 인화성 보관함) — 북동 구석
 {const x=32.12,z=16.43;bx(.5,1.2,.62,'#f9a825',x,.75,z,g,true);bx(.01,1.1,.01,'#5d4037',x-.255,.75,z,g);bx(.02,.12,.03,'#222',x-.26,.85,z-.06,g);bx(.02,.12,.03,'#222',x-.26,.85,z+.06,g);
  plate('윤활유 · 인화성',.5,.14,'#c62828','#fff',x-.256,1.18,z,-PI/2,g);plate('화기엄금',.34,.1,'#fff','#c62828',x-.256,1.02,z,-PI/2,g)}
 // ⑤ PM 점검표 책상 + 점검표 판 — 서쪽 철망
 {const x=29.0,z=17.65;bx(.7,.04,1.3,'#b0bec5',x,.76,z,g,true);[[-.3,-.6],[.3,-.6],[-.3,.6],[.3,.6]].forEach(([a,b])=>bx(.04,.6,.04,M_FRAME,x+a,.45,z+b,g));bx(.62,.5,.4,'#90a4ae',x,.5,z+.4,g);
  // 바인더·펜꽂이·모니터
  bx(.24,.03,.32,'#1565c0',x+.1,.795,z-.3,g);bx(.24,.03,.32,'#2e7d32',x+.1,.825,z-.3,g);cy(.04,.04,.1,'#37474f',x-.15,.83,z-.5,g,8);
  bx(.06,.32,.5,'#263238',x-.2,1.0,z+.15,g);const sc=new THREE.Mesh(new THREE.PlaneGeometry(.46,.28),M_SCREEN);sc.position.set(x-.165,1.0,z+.15);sc.rotation.y=PI/2;g.add(sc);bx(.12,.02,.16,'#263238',x-.2,.79,z+.15,g);
  const bt=ctex(512,320,(c,W,H)=>{c.fillStyle='#fafafa';c.fillRect(0,0,W,H);c.fillStyle='#1565c0';c.fillRect(0,0,W,46);c.fillStyle='#fff';c.font='900 28px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('설비 예방보전(PM) 점검표',W/2,24);
   const rows=['1호기 프레스','2호기 프레스','3호기 프레스','컨베이어','로봇','크레인','지게차'];c.textAlign='left';c.font='700 17px sans-serif';
   for(let r=0;r<rows.length;r++){const y=60+r*36;c.fillStyle='#263238';c.fillText(rows[r],10,y+16);c.strokeStyle='#90a4ae';c.lineWidth=1;c.strokeRect(6,y,W-12,34);
    for(let d=0;d<12;d++){const xx=150+d*29;c.strokeRect(xx,y,29,34);if((r*7+d*3)%5<3&&d<9){c.strokeStyle='#2e7d32';c.lineWidth=3;c.beginPath();c.moveTo(xx+7,y+18);c.lineTo(xx+13,y+25);c.lineTo(xx+23,y+9);c.stroke();c.strokeStyle='#90a4ae';c.lineWidth=1}}}});
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.78),new THREE.MeshStandardMaterial({map:bt,roughness:.8}));bd.position.set(RM.x0+.05,1.62,z);bd.rotation.y=PI/2;g.add(bd);bx(.03,.82,1.29,M_FRAME,RM.x0+.035,1.62,z,g)}
 // LOTO 자물쇠함(노랑) — 서쪽 철망(책상 남쪽)
 {const z=18.75;bx(.06,.38,.5,'#fbc02d',RM.x0+.05,1.5,z,g);for(let i=0;i<5;i++){bx(.03,.07,.05,'#d32f2f',RM.x0+.1,1.44,z-.2+i*.1,g)}plate('LOTO',.3,.08,'#263238','#fff',RM.x0+.085,1.65,z,PI/2,g)}
 // ⑥ 윤활 카트(급유기·오일통·그리스건) — 남서 구석
 {const x=29.0,z=20.47;[.32,.78].forEach(y=>bx(.55,.03,.6,'#1565c0',x,y,z,g));[[-.26,-.28],[.26,-.28],[-.26,.28],[.26,.28]].forEach(([a,b])=>{bx(.03,.7,.03,'#0d47a1',x+a,.55,z+b,g);cy(.04,.04,.03,'#222',x+a,.2,z+b,g,8).rotation.z=PI/2});
  bx(.03,.03,.6,'#0d47a1',x,.98,z-.32,g);cy(.13,.13,.36,'#ef6c00',x+.1,.52,z+.05,g,14);cy(.13,.13,.02,'#bf360c',x+.1,.71,z+.05,g,14);
  cy(.025,.025,.3,'#455a64',x-.15,.95,z+.1,g,8).rotation.z=PI/2;bx(.06,.12,.06,'#c62828',x-.05,.88,z+.1,g)}
 // 폐걸레·폐유 통(빨강) 
 {cy(.17,.15,.42,'#c62828',29.58,.36,20.62,g,14);cy(.18,.18,.03,'#7f1515',29.58,.585,20.62,g,14);plate('폐유·폐걸레',.3,.1,'#fff','#c62828',29.58,.42,20.44,PI,g)}
 // 라바콘 보관(북서 구석, 겹쳐 쌓음)
 {for(let i=0;i<3;i++){const c=mkCone();c.position.set(28.88,Y0+i*.09,16.32);c.visible=true}}
 // ⑦ 사무용 의자(책상 앞, 2026-12-10 광수: 앉아서 서류 작업) — 5발 받침·바퀴·가스 실린더·좌판·등판·팔걸이
 {const x=CH.p.x,z=CH.p.z,cg=new THREE.Group();cg.position.set(x,0,z);g.add(cg);const blk='#263238';
  for(let k=0;k<5;k++){const a=k*PI*2/5,lx=Math.cos(a)*.17,lz=Math.sin(a)*.17;const leg=bx(.34,.03,.045,blk,lx,Y0+.07,lz,cg);leg.rotation.y=-a;cy(.025,.025,.04,'#111',Math.cos(a)*.31,Y0+.03,Math.sin(a)*.31,cg,8).rotation.z=PI/2}
  cy(.025,.025,.3,'#90a4ae',0,Y0+.24,0,cg,10);cy(.05,.05,.08,blk,0,Y0+.13,0,cg,10);
  bx(.47,.07,.46,'#37474f',0,Y0+.44,0,cg,true);bx(.43,.02,.42,'#455a64',0,Y0+.485,0,cg);// 좌판(쿠션)
  bx(.06,.5,.4,'#37474f',.22,Y0+.74,0,cg,true);bx(.03,.22,.05,blk,.2,Y0+.46,0,cg);// 등판(+x쪽 — 앉으면 -x 책상을 봄)
  [-.22,.22].forEach(b=>{bx(.03,.2,.03,blk,.06,Y0+.57,b,cg);bx(.24,.03,.06,'#212121',.04,Y0+.67,b,cg)})}
 // ⑧ 대기 벤치(북쪽 철망 안쪽, 문 동쪽) — 무전 대기·짧은 휴식, 2자리
 {const x0=30.98,x1=31.82,z=16.27;bx(x1-x0,.05,.34,'#8d6e63',(x0+x1)/2,Y0+.43,z,g,true);bx(x1-x0,.3,.04,'#6d4c41',(x0+x1)/2,Y0+.72,z-.15,g);
  [[x0+.05,z-.13],[x1-.05,z-.13],[x0+.05,z+.13],[x1-.05,z+.13]].forEach(([a,b])=>bx(.04,.42,.04,M_FRAME,a,Y0+.21,b,g));bx(x1-x0-.1,.03,.03,M_FRAME,(x0+x1)/2,Y0+.12,z,g);
  // 무전기 충전대 + 보온병·컵(벤치 위 선반)
  bx(.5,.03,.16,'#78909c',(x0+x1)/2,Y0+1.25,z-.12,g);for(let i=0;i<3;i++){bx(.06,.16,.04,'#212121',(x0+x1)/2-.15+i*.15,Y0+1.35,z-.12,g);bx(.012,.06,.012,'#111',(x0+x1)/2-.13+i*.15,Y0+1.46,z-.12,g)}
  cy(.04,.04,.2,'#b71c1c',x1-.08,Y0+.56,z+.05,g,10);cy(.035,.03,.08,'#eceff1',x1-.2,Y0+.5,z+.06,g,10)}
 // ⑨ 소화기(문 서쪽 바깥 철망) · 구급함 · 벽시계 · LED 작업등
 {cy(.08,.08,.42,'#c62828',29.0,Y0+.26,15.86,g,12);cy(.03,.03,.08,'#212121',29.0,Y0+.52,15.86,g,8);plate('소화기',.22,.08,'#c62828','#fff',29.0,1.0,15.95,PI,g);
  bx(.32,.24,.1,'#fafafa',RM.x0+.08,1.5,16.75,g);plate('구급함',.2,.07,'#2e7d32','#fff',RM.x0+.14,1.5,16.75,PI/2,g);
  const ck=ctex(128,128,(c,W,H)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,60,0,7);c.fill();c.strokeStyle='#263238';c.lineWidth=6;c.stroke();c.fillStyle='#263238';for(let i=0;i<12;i++){const a=i*PI/6;c.fillRect(64+Math.cos(a)*48-3,64+Math.sin(a)*48-3,6,6)}c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(64,26);c.moveTo(64,64);c.lineTo(92,70);c.stroke()});
  const cm=new THREE.Mesh(new THREE.CircleGeometry(.16,24),new THREE.MeshStandardMaterial({map:ck,roughness:.6}));cm.position.set(RM.x1-.06,2.05,16.95);cm.rotation.y=-PI/2;g.add(cm);
  [[29.6,17.7],[30.9,20.3]].forEach(([x,z])=>{bx(1.2,.05,.14,'#eceff1',x,2.55,z,g);const lm=new THREE.Mesh(new THREE.BoxGeometry(1.1,.02,.1),new THREE.MeshBasicMaterial({color:'#fffde7'}));lm.position.set(x,2.52,z);g.add(lm);[-.5,.5].forEach(d=>cy(.004,.004,.6,'#90a4ae',x+d,2.87,z,g,4))})}
}
// 철망 벽·가구를 길찾기 격자(사람 걷기)·겹침 풀기 사각형(FAC.obstacles)에 넣음 — 문 자리(x 29.15~30.85)는 비움
// 로봇 제어반(펜스 밖)도 함께
const ROOM_OBS=[[RM.x0-.03,RM.z0-.03,RM.d0,RM.z0+.03],[RM.d1,RM.z0-.03,RM.x1,RM.z0+.03],[RM.x0-.03,RM.z0-.03,RM.x0+.03,RM.z1+.03],[RM.x0-.03,RM.z1-.03,RM.x1,RM.z1+.03],
 [29.9,20.2,31.9,20.8],/* 작업대 */[31.95,19.2,32.4,20.1],/* 공구 캐비닛 */[31.95,17.0,32.4,18.95],/* 선반 */[31.85,16.1,32.4,16.75],/* 윤활유 캐비닛 */
 [28.65,17.0,29.35,18.3],/* 책상 */[28.7,20.15,29.3,20.8],/* 윤활 카트 */[29.4,20.45,29.76,20.8],/* 폐유통 */[28.7,16.1,29.06,16.54],/* 라바콘 */[29.5,17.38,29.98,17.92],/* 의자 */[30.95,16.05,31.85,16.38],/* 대기 벤치 */
 [31.0,14.9,32.5,15.8]/* 고소작업대 주차칸(방 북쪽 바깥) */];
{const OBS=[...ROOM_OBS,[20.3,-16.65,20.8,-15.75]];
 const stampM=()=>{const g=S.gridP;if(!g||!(window.FAC&&window.FAC.navReady))return false;const GW=window.NAVG.GW,GH=g.length/GW|0,GX0=window.NAVG.GX0,GZ0=-27,CS=.5,INF=.3;
  for(const r of OBS)for(let j=0;j<GH;j++){const z=GZ0+j*CS;if(z<=r[1]-INF||z>=r[3]+INF)continue;for(let i=0;i<GW;i++){const x=GX0+i*CS;if(x>r[0]-INF&&x<r[2]+INF)g[j*GW+i]=1}}
  const FO=window.FAC.obstacles;if(FO&&!FO._mtRoom){FO._mtRoom=1;OBS.forEach(r=>FO.push(r.slice()))}return true};
 if(!stampM()){const iv=setInterval(()=>{if(stampM())clearInterval(iv)},300)}}

// ---- 로봇 제어반(펜스 밖) ----
const RCAB=(()=>{const g=new THREE.Group();g.position.set(20.55,Y0,-16.2);S.scene.add(g);bx(.5,1.75,.85,'#cfd8dc',0,.88,0,g,true);bx(.52,.08,.87,'#90a4ae',0,1.78,0,g);
 const door=new THREE.Group();door.position.set(.26,.9,-.42);g.add(door);bx(.02,1.6,.82,'#e0e0e0',0,0,.41,door);plate('ROBOT CONTROLLER',.6,.1,'#ef6c00','#fff',.012,.6,.41,PI/2,door);
 const hmi=new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),M_SCREEN);hmi.position.set(.013,.25,.41);hmi.rotation.y=PI/2;door.add(hmi);
 const box=mkLotoBox(.36,1.05,.0,PI/2,'로봇 전원');g.add(box);box.position.set(.33,1.05,0);box.rotation.y=PI/2;
 g.updateMatrixWorld(true);return {g,door,box,beacon:mkBeacon(g,0,1.86,0)}})();

// ================= 설비 정의 =================
const press=S.presses;const fk=S.fk,F=S.F,crane=S.crane;
const cKids=crane.children.filter(c=>c.isMesh);const hookMesh=cKids[3]||null;
let robot=null;S.scene.children.forEach(o=>{if(!robot&&o.type==='Group'&&Math.abs(o.position.x-16.6)<.01&&Math.abs(o.position.z+14.6)<.01)robot=o});
const sub=o=>o&&o.children.find(c=>c.type==='Group');const rT=sub(robot),rA=sub(rT),rB=sub(rA),rG=sub(rB);
const conv0=S.CONV_START;
// LOTO 차단기(설비 옆)
const PBOX=press.map(p=>mkLotoBox(-19.78,1.3,p.g.position.z+1.05,PI/2,'프레스 주전원'));
const CBOX=(()=>{cy(.04,.04,1.6,'#607d8b',-15.3,.8,-16.02);return mkLotoBox(-15.3,1.25,-15.92,0,'컨베이어 전원')})();
const CRBOX=mkLotoBox(-9.6,1.35,22.42,PI,'크레인 주전원');
const CONVB=mkBeacon(null,-15.3,1.62,-16.02);
const CRB=mkBeacon(crane,.55,-.42,0);

// 고장 종류
const FT={
 press:{hyd:{n:'유압 누유',code:'E-21 유압 저하',cause:'램 실린더 패킹 마모 — 유압유 누유',fix:'누유 흡착포 청소 → 실린더 패킹 교체 → 유압유 보충',part:'실린더 패킹 세트',inst:'볼트 토크 확인',work:22,leak:1,crew:2,vendor:.2,vCause:'유압 펌프 내부 마모로 압력 저하(패킹 교체 후에도 지속)',vPart:'유압 펌프',vName:'대성유압 프레스 AS',vCol:'#283593',vFix:'유압 펌프 교체·압력 재설정'},
        lc:{n:'방호장치 이상',code:'E-07 광전자식 방호장치 이상',cause:'수광기 커넥터 접촉 불량·광축 틀어짐',fix:'커넥터 교체 → 광축 정렬 → 차광 시험(정지 확인)',part:'센서 커넥터',inst:'커넥터 체결 확인',work:14,crew:1,stand:1}},
 conv:{slip:{n:'벨트 슬립',code:'AL-12 속도 편차(슬립)',cause:'벨트 장력 저하',fix:'테이크업 볼트로 장력 조정 → 사행 확인',part:'',work:12,crew:1},
       jam:{n:'롤러 걸림',code:'AL-03 과부하 — 롤러 구속',cause:'포장끈 이물이 리턴 롤러에 감김',fix:'이물 제거 → 롤러 베어링 교체',part:'롤러 베어링',inst:'베어링 압입·고정 확인',work:15,crew:1,at:-4.5},
       motor:{n:'모터 과열',code:'AL-31 모터 과열(써멀 트립)',cause:'감속기 오일 부족·누유',fix:'오일 씰 교체 → 감속기 오일 보충 → 써멀 리셋',part:'오일 씰',inst:'감속기 오일 레벨 확인',work:16,leak:1,crew:1}},
 robot:{vac:{n:'그리퍼 진공 저하',code:'ALM 2201 흡착 진공 저하',cause:'흡착 패드 찢어짐',fix:'정비 자세로 이동 → 흡착 패드 4개 교체 → 진공 시험',part:'흡착 패드',inst:'패드 체결·진공 라인 확인',work:14,crew:1,grip:1},
        servo:{n:'서보 알람',code:'SRVO-068 엔코더 단선',cause:'J2축 엔코더 케이블 단선(굽힘 피로)',fix:'(사내 진단 실패) 제조사 AS — 케이블 교체·원점 재설정',part:'엔코더 케이블',work:8,crew:1,vendor:1,vCause:'J2축 엔코더 케이블 단선(굽힘 피로)',vPart:'엔코더 케이블',vName:'한빛로보틱스 AS',vCol:'#c62828',vFix:'엔코더 케이블 교체·원점 재설정·백업'}},
 crane:{limit:{n:'리미트 스위치 불량',code:'F-5 권상 상한 리미트 이상',cause:'권상 상한 리미트 스위치 접점 마모',fix:'고소작업대로 올라가 리미트 스위치 교체 → 작동 시험',part:'리미트 스위치',work:16,crew:2,lift:1,vendor:.3,vCause:'권상 브레이크 라이닝 마모로 정지거리 초과',vPart:'브레이크 라이닝',vName:'한국크레인 AS',vCol:'#2e7d32',vFix:'권상 브레이크 라이닝 교체·간극 조정'}},
 s2line:{slip:{n:'벨트 슬립',code:'AL-12 속도 편차(슬립)',cause:'들어가는 줄 벨트 장력 저하(테이크업 풀림)',fix:'테이크업 볼트로 장력 조정 → 사행·속도 확인',part:'',work:12,crew:1},
        jam:{n:'이재기 토트 걸림',code:'AL-05 이재기 위치 센서 이상',cause:'이재기 포토센서 렌즈 오염·광축 틀어짐 — 토트가 중간에 멈춤',fix:'걸린 토트 빼냄 → 센서 렌즈 청소·광축 정렬 → 이송 시험',part:'',work:10,crew:1},
        rivet:{n:'리벳 피더 막힘',code:'RV-21 리벳 공급 없음',cause:'자동 공급 리벳기 피더 레일에 변형 리벳 걸림',fix:'피더 커버 열고 변형 리벳 제거 → 레일·스프링 점검 → 공타 시험',part:'피더 스프링',inst:'피더 정렬 확인',work:14,crew:1,at:'rivet'}},
 fk:{start:{n:'시동 불량',code:'시동 불가 — 배터리 9.8V',cause:'시동 배터리 방전(LPG 지게차)',fix:'배터리 교체 → 시동·충전 전압 확인',part:'12V 배터리',inst:'단자 체결 확인',work:12,crew:1},
     tire:{n:'타이어 손상',code:'좌측 앞 타이어 펑크',cause:'바닥 금속 파편에 타이어 손상',fix:'잭업·고임목 → 타이어 교체 → 볼트 토크 확인',part:'솔리드 타이어',inst:'휠 너트 토크 확인',work:18,crew:2,low:1},
     hyd:{n:'리프트 누유',code:'포크 자연 하강 — 유압 누유',cause:'리프트 실린더 씰 손상',fix:'누유 청소 → 실린더 씰 교체',part:'실린더 씰 킷',inst:'유압 호스 체결 확인',work:18,leak:1,crew:1,vendor:.5,vCause:'리프트 실린더 로드 긁힘 — 씰 교체로 해결 불가',vPart:'리프트 실린더',vName:'대한지게차 서비스',vCol:'#ef6c00',vFix:'리프트 실린더 오버홀'}}};

const fkFront=()=>V(Math.sin(fk.rotation.y),0,Math.cos(fk.rotation.y));
function mkPress(i){const p=press[i],z=p.g.position.z;return {id:'press'+(i+1),kind:'press',name:`${i+1}호기 프레스`,short:`${i+1}호기`,
 top:()=>V(-22,6.6,z),view:V(-18.3,0,z+2.9),
 op:()=>W.find(w=>w.role==='프레스'&&w.idx===i),
 loto:{box:PBOX[i],stand:V(-19.15,0,z+1.05)},
 work:f=>f.stand?{stand:V(-20.6,0,z+1.45),hand:V(-20.6,1.35,z+.7),pose:'stand'}:{stand:V(-19.2,0,z-.5),hand:V(-19.8,.55,z-.5),pose:'crouch'},
 puddle:V(-19.55,0,z-.35),
 zone:[V(-19.9,0,z-2.1),V(-18.1,0,z-2.1),V(-18.1,0,z+2.2),V(-19.9,0,z+2.2)],cones:[1,2],sign:V(-17.8,0,z),
 stop(on){if(on){p.jam=true}else{p.jam=false;p.guard=true}},hold(){p.jam=true},canStop:()=>true}}
const MD={press1:mkPress(0),press2:mkPress(1),press3:mkPress(2),
 conv:{id:'conv',kind:'conv',name:'조립 컨베이어',short:'컨베이어',top:()=>V(-8,4.6,-14),view:V(-11,0,-11.1),
  op:()=>W.find(w=>w.role==='조립'&&w.idx===0),loto:{box:CBOX,stand:V(-15.3,0,-15.25)},
  work:f=>{const x=f.at||-12.4;return {stand:V(x,0,-15.8),hand:V(x,.95,-15.05),pose:'crouch'}},puddle:V(-12.5,0,-15.55),
  zoneF:f=>{const x=f.at||-12.4;return [V(x-1.6,0,-15.2),V(x-1.6,0,-17.1),V(x+1.6,0,-17.1),V(x+1.6,0,-15.2)]},cones:[1,2],signF:f=>V((f.at||-12.4),0,-17.4),
  beacon:CONVB,stop(){},canStop:()=>true},
 robot:{id:'robot',kind:'robot',name:'팔레타이징 로봇',short:'로봇',top:()=>V(16.6,3.6,-14.6),view:V(21.8,0,-13.6),
  op:()=>W.find(w=>w.role==='포장'),loto:{box:RCAB.box,stand:V(21.3,0,-16.0)},
  work:f=>f.grip?{stand:V(17.4,0,-12.75),hand:()=>{const v=new THREE.Vector3();(rG||robot).getWorldPosition(v);return v},pose:'stand'}:{stand:V(21.35,0,-16.55),hand:V(20.9,1.2,-16.5),pose:'stand',cab:1},
  zone:[V(19.3,0,-17.6),V(22.5,0,-17.6),V(22.5,0,-14.6),V(19.3,0,-14.6)],cones:[1,2],sign:V(22.8,0,-16.1),beacon:RCAB.beacon,stop(){},canStop:()=>true},
 crane:{id:'crane',kind:'crane',name:'천장크레인 5t',short:'크레인',top:()=>V(S.hookT.x,8.4,S.hookT.z),view:V(-7.2,0,14.2),
  op:()=>W.find(w=>w.role==='2층 작업발판'&&w.idx===0),loto:{box:CRBOX,stand:V(-9.6,0,21.7)},
  svc:V(-4,6.9,15),work:()=>({stand:V(-4,0,16.05),hand:V(-4,6.75,15.1),pose:'up'}),
  zone:[V(-6,0,13.6),V(-2,0,13.6),V(-2,0,17.8),V(-6,0,17.8)],cones:[0,1,2,3],loop:1,sign:V(-6.6,0,15.6),beacon:CRB,stop(){},
  canStop:()=>craneIdle()},
 fk:{id:'fk',kind:'fk',name:'지게차',short:'지게차',top:()=>fk.position.clone().setY(3.6),view:null,
  op:()=>W.find(w=>w.role==='반장'),loto:null,
  work:f=>{const p=fk.position,fw=fkFront();let sd=V(-fw.z,0,fw.x);{/* 정비 쪽: 벽·가드레일에 붙은 쪽이 아니라 사람이 설 수 있는 쪽(주차 자리는 동쪽 벽(x 29.9)에 붙어 오른쪽에 설 자리가 없어 보전원이 끝없이 돌다 지게차가 하루 넘게 멈추던 것) */const ok=v=>{const c=S.cell(v.x,v.z);return S.free(S.gridP,c[0],c[1])&&!(window.CROWD&&CROWD.solidAt&&CROWD.solidAt(v.x,v.z))};const a=p.clone().addScaledVector(sd,1.25);if(!ok(a)&&ok(p.clone().addScaledVector(sd,-1.25)))sd.negate()}if(f.low)return {stand:p.clone().addScaledVector(fw,.85).addScaledVector(sd,1.25),hand:p.clone().addScaledVector(fw,.85).addScaledVector(sd,.5).setY(.45),pose:'crouch'};
   if(f.leak)return {stand:p.clone().addScaledVector(fw,1.35).addScaledVector(sd,1.05),hand:p.clone().addScaledVector(fw,1.3).addScaledVector(sd,.3).setY(.55),pose:'crouch'};
   return {stand:p.clone().addScaledVector(fw,-.3).addScaledVector(sd,1.2),hand:p.clone().addScaledVector(fw,-.4).addScaledVector(sd,.4).setY(1.05),pose:'bend'}},
  zoneF:()=>{const p=fk.position,fw=fkFront(),sd=V(-fw.z,0,fw.x);return [[3,1.9],[3,-1.9],[-2.2,-1.9],[-2.2,1.9]].map(([a,b])=>p.clone().addScaledVector(fw,a).addScaledVector(sd,b))},cones:[0,1,2,3],loop:1,
  signF:()=>fk.position.clone().addScaledVector(fkFront(),-2.9),puddleF:()=>fk.position.clone().addScaledVector(fkFront(),1.45),
  stop(){},canStop:()=>!F.load}};
// 2동(stage2a.js) 브래킷 3·4라인·시트레일 라인도 같은 고장·수리 틀로(2026-12-10 2-b2): 라인 서쪽 끝 이재기 옆 제어반(LOTO), 정지는 L.down(stage2a lineTick이 봄)
const S2A=window.STAGE2&&STAGE2.A;const S2IDS=[];
if(S2A&&S2A.LINES){S2A.LINES.forEach(L=>{const c=L.c,id='s2'+L.id;cy(.05,.05,1.5,'#607d8b',74.62,.75,c-.55);const box=mkLotoBox(74.55,1.25,c-.55,-PI/2,L.name+' 전원');const bc=mkBeacon(null,74.62,1.62,c-.55);
 const rv=L.st[1];
 MD[id]={id,kind:'s2line',site2:true,name:L.name,short:L.name.replace('브래킷 ','B').replace('시트레일 라인','레일'),top:()=>V(75.6,2.6,c),view:V(73.6,0,c-2.6),
  op:()=>S2A.opOf(L.st[0]),loto:{box,stand:V(73.95,0,c-.55)},
  work:f=>f.at==='rivet'?{stand:V(rv.x+.55,0,c-1.75),hand:V(rv.x,1.0,c-1.05),pose:'stand'}:{stand:V(76.3,0,c-1.7),hand:V(76.3,.55,c-.95),pose:'crouch'},
  puddle:V(76.3,0,c-1.5),
  zoneF:f=>{const x=f.at==='rivet'?rv.x:76.3;return [V(x-1.3,0,c-2.45),V(x+1.3,0,c-2.45),V(x+1.3,0,c-1.25),V(x-1.3,0,c-1.25)]},cones:[0,1],signF:f=>V((f.at==='rivet'?rv.x:76.3)-1.9,0,c-2.2),
  beacon:bc,stop(on){L.down=!!on},hold(){L.down=true},canStop:()=>true,line:L};S2IDS.push(id)})}
const MLIST=Object.values(MD);

// ================= 설비 정지 수단 =================
const ACT=[];   // 진행 중 작업
const stopped=id=>ACT.some(j=>j.m.id===id&&j.stopped);
// 컨베이어(로봇 고장도 라인 인터록으로 정지)
{const oc=window.updateConv;if(typeof oc==='function'){window.updateConv=function(dt){if(stopped('conv')||stopped('robot'))return;return oc.apply(this,arguments)}}}
// 크레인: 고장 중에는 새 작업을 안 받음
{let cw=crane.want;try{Object.defineProperty(crane,'want',{configurable:true,get(){return stopped('crane')?false:cw},set(v){cw=v}})}catch(e){}}
let hkLast=S.hookT.clone(),hkStill=0;
function craneIdle(){const load=hookMesh&&hookMesh.children.some(c=>!c.userData.isModel&&c.isMesh);return !load&&hkStill>.6}
// 지게차
const fkHold=job=>(function*(){while(job.stopped)yield})();
// 로봇 정비 자세
let robStill=0,robLast=[0,0,0];
function robotIdle(){return robStill>.5}

// ================= 상태 =================
const MT={health:{},pmDay:{},rec:[],today:{d:G.day,n:0,down:0},skipPM:false,auto:true,ACT,MD};
MLIST.forEach(m=>{MT.health[m.id]=75+R()*25;MT.pmDay[m.id]=-1});
window.__maint=MT;S.MAINT=MT;

// ================= 사람 =================
const SK=['#e8b98f','#d9a37a','#f0c9a4','#c99068'];
function mkPerson(colors,name,role,tag){const p=S.makePerson('worker_m',colors);p.root.visible=false;Object.assign(p,{name,role,absent:0,dead:false,state:'home',spd:1.4,mt:true});hookPose(p);if(tag)p._tag=backTag(p,...tag);return p}
const UNI={Shirt:'#4a5f70',Vest:'#4a5f70',Pants:'#2b3743',Shoes:'#3e2723',Pocket:'#3b4c5a',Badge:'#1e88e5'};
const TECH=[mkPerson({...UNI,Hat:'#fafafa',Skin:SK[3]},'권혁수','보전반장',['보전반장','#1565c0','#fff']),
 mkPerson({...UNI,Hat:'#1e88e5',Skin:SK[0]},'문재훈','보전기사',['설비보전','#1565c0','#fff']),
 mkPerson({...UNI,Hat:'#1e88e5',Skin:SK[2]},'하성민','보전기사',['설비보전','#1565c0','#fff'])];
if(S2IDS.length){const p=mkPerson({...UNI,Hat:'#1e88e5',Skin:SK[1]},'변재석','보전기사',['2동 보전','#1565c0','#fff']);p.site2=true;TECH.push(p)}/* 2동 보전기사(2-b2) — 2동 라인 담당, 1공장 고장엔 안 감(2동 고장도 1공장 기사가 안 옴 — 2동 기사가 바쁘면 기다림) */
const S2B={home:V(65.6,0,-24.0),look:V(65.6,1.0,-25.4),bench:V(67.6,0,-24.0),benchLook:V(67.6,.95,-25.3),shelfLook:V(63.4,1.2,-25.4)};
if(S2IDS.length){// 2동 보전 작업대·공구함·예비품 선반·LOTO 자물쇠 보관함(북쪽 벽 z -26 앞, x 62.6~69)
 const g=new THREE.Group();S.scene.add(g);bx(2.4,.05,.75,'#8d6e63',67.6,.9,-25.45,g,true);[[66.5,-25.75],[68.7,-25.75],[66.5,-25.15],[68.7,-25.15]].forEach(([x,z])=>bx(.06,.88,.06,'#546e7a',x,.45,z,g));bx(2.3,.04,.7,'#78909c',67.6,.25,-25.45,g);
 bx(.3,.2,.2,'#455a64',66.9,1.03,-25.5,g);cy(.05,.05,.1,'#b0bec5',67.3,.98,-25.4,g,10);bx(.5,.12,.3,'#c62828',68.2,.99,-25.45,g);bx(.6,.04,.05,'#37474f',67.6,1.6,-25.8,g);
 bx(.9,1.8,.5,'#1565c0',65.6,.9,-25.55,g,true);bx(.86,.01,.02,'#0d47a1',65.6,1.25,-25.29,g);bx(.86,.01,.02,'#0d47a1',65.6,.7,-25.29,g);bx(.03,.25,.03,'#cfd8dc',65.95,1.0,-25.28,g);
 bx(1.1,1.9,.45,'#90a4ae',63.4,.95,-25.6,g,true);[.35,.8,1.25,1.7].forEach(y=>bx(1.06,.03,.42,'#607d8b',63.4,y,-25.6,g));[[63.1,.47],[63.6,.92],[63.3,1.37],[63.7,1.37]].forEach(([x,y])=>cy(.07,.07,.12,'#b0bec5',x,y,-25.6,g,10));
 const lb=mkLotoBox(62.75,1.3,-25.82,0,'LOTO 자물쇠');void lb;
 plate('2동 설비보전 · 공구·예비품',2.2,.32,'#1565c0','#fff',66.0,2.25,-25.78,0,g);
 K_OB(62.75,-25.9,69.0,-25.05)}
function K_OB(x0,z0,x1,z1){try{if(window.FAC&&FAC.kit&&FAC.kit.ob)FAC.kit.ob(x0,z0,x1,z1);const NV=window.NAVG,g=S.gridP;if(NV&&g){const INF=.35;for(let z=z0-INF;z<=z1+INF;z+=NV.CS*.5)for(let x=x0-INF;x<=x1+INF;x+=NV.CS*.5){const c=S.cell(x,z);if(c[0]>=0&&c[1]>=0)g[c[1]*NV.GW+c[0]]=1}}}catch(e){}}
TECH.forEach((p,i)=>{p.home=p.site2?S2B.home:ROOM.spots[i];p.busy=null;
 // 공구벨트
 {const belt=new THREE.Group();const b=new THREE.Mesh(gq('belt',()=>new THREE.CylinderGeometry(.2,.2,.07,14,1,true)),mat('#4e342e',{side:THREE.DoubleSide}));belt.add(b);[[-.17,.06],[.17,.06],[.1,-.17]].forEach(([x,z])=>{const pc=bx(.08,.11,.05,'#6d4c41',x,-.05,z,belt)});
  const hp=S.boneOf(p,'Hips');p.mixer.update(0);p.root.updateMatrixWorld(true);hp.getWorldPosition(_w);boneAdd(p,'Hips',belt,V(0,_w.y+.02,0))}
 p.tool=handHold(p,mkToolbox(),'R');p.tool.visible=false;
 p.clip=handHold(p,(()=>{const g=new THREE.Group();bx(.18,.24,.01,'#795548',0,0,0,g);bx(.15,.18,.012,'#fafafa',0,-.01,0,g);return g})(),'L');p.clip.visible=false;
 if(window.PPE)try{window.PPE.apply(p,'general')}catch(e){}
 p.brain=techBrain(p);S.extras.push(p)});
const ENG=mkPerson({Shirt:'#c62828',Vest:'#c62828',Pants:'#263238',Hat:'#fafafa',Skin:SK[1],Shoes:'#212121',Pocket:'#b71c1c',Badge:'#fff'},'AS 기사','AS 기사');
ENG.bag=handHold(ENG,(()=>{const g=new THREE.Group();bx(.4,.28,.08,'#212121',0,-.12,0,g);bx(.2,.02,.02,'#111',0,.04,0,g);return g})(),'R');
ENG.brain=(function*(){while(true){if(ENG.task){yield* ENG.task;ENG.task=null}yield}})();S.extras.push(ENG);
function setEng(f){const c=f.vCol||'#c62828';ENG.g.traverse(o=>{if(o.isMesh){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.name==='Shirt'||m.name==='Vest')m.color.set(c).convertSRGBToLinear()})}});
 if(ENG._tag)ENG.root.remove(ENG._tag);ENG._tag=backTag(ENG,(f.vName||'AS').replace(/ AS$/,'').slice(0,7),c,'#fff');ENG.name=(f.vName||'AS')+' 기사'}
// 서비스 차량
let VAN=null;
function getVan(){if(VAN)return VAN;const g=new THREE.Group();g.visible=false;S.scene.add(g);let ok=false;
 try{const VEH=S.VEH;if(VEH&&VEH.ready&&VEH.make){const m=VEH.make('porter',{color:'#f4f4f4'});if(m){g.add(m);ok=true}}}catch(e){}
 if(!ok){bx(1.8,1.6,3.0,'#f4f4f4',0,1.1,-.6,g,true);bx(1.8,1.2,1.4,'#f4f4f4',0,.9,1.6,g,true);bx(1.7,.6,.05,'#22303c',0,1.25,2.31,g);[[-.9,-1.5],[.9,-1.5],[-.9,1.5],[.9,1.5]].forEach(([a,b])=>{const w=cy(.32,.32,.22,'#111',a,.32,b,g,12);w.rotation.z=PI/2})}
 g.userData.sides=[1,-1].map(s=>{const pl=plate('AS',2.2,.42,'#fff','#c62828',s*.96,1.25,-.5,s*PI/2,g);return pl});VAN=g;return g}
function vanText(f){const v=getVan();v.userData.sides.forEach(pl=>{const t=ctex(512,98,(g,W,H)=>{g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.fillStyle=f.vCol||'#c62828';g.fillRect(0,H-14,W,14);g.font='900 50px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(f.vName||'AS',W/2,H/2-4)});pl.material.map=t;pl.material.needsUpdate=true})}
function* drive(c,pts,sp){for(const pt of pts){while(true){const d=pt.clone().sub(c.position);d.y=0;const L=d.length();if(L<.1){c.position.x=pt.x;c.position.z=pt.z;break}
  const want=Math.atan2(d.x,d.z);let df=want-c.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));c.rotation.y+=df*Math.min(1,G.dt*3);c.position.addScaledVector(d,Math.min(L,sp*G.dt)/L);yield}}}
const TK=[];   // 매 프레임 도는 보조 코루틴(차량 등)

// ================= 보전기사 하루 =================
function techFree(p){return !p.busy&&p.root.visible&&!p.task}
function* techBrain(p){while(true){const ph=PH(),t=G.t;
  if(p.task){p.state='job';yield* p.task;p.task=null;p.busy=null;p.tool.visible=false;p.state='idle';continue}
  if(ph==='밤'||t<6*60+20){if(p.root.visible&&!p.busy){/* 밤에도 시계가 낮처럼 감 — 늦게 끝난 사람은 그 자리에서 사라지지 않고 걸어서 퇴근 */if(window.COMMUTE&&COMMUTE.ready()&&p.root.parent===S.scene)yield* COMMUTE.go(p);p.root.visible=false;p.state='home'}yield;continue}
  if(!p.root.visible){if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.come(p,{});/* 지도 끝에서 차·걸어서(commute.js) */else{p.root.visible=true;p.root.position.set(ROOM.door.x+(R()-.5),Y0,ROOM.door.z);p.root.rotation.y=PI}S.play(p,'Idle');yield* go(p,p.home);face(p,homeLook(p));continue}
  if(ph==='퇴근'&&t>16*60+(window.COMMUTE&&COMMUTE.ready()?8:20)&&!p.busy){if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.go(p);else{yield* go(p,ROOM.door);p.root.visible=false}yield;continue}
  // 고장이 없을 때(작업 시간): 순회점검·급유·작업대 수리·PM 점검표·서류를 돌아가며(한 자리에 종일 서 있지 않게) — 고장 호출(p.task)이 오면 바로 멈추고 출동
  if(ph==='작업'&&!p.busy&&!G.ev&&!G.fire){const r=pickRoutine(p);if(r){yield* runRoutine(p,r);continue}}
  if(d2(p.root.position,p.home)>.6){yield* go(p,p.home);face(p,homeLook(p))}
  yield}}
function homeLook(p){if(p.site2)return S2B.look;return p===TECH[0]?ROOM.deskLook:p===TECH[2]?ROOM.shelfLook:ROOM.benchLook[0]}
let pmClaim={};
function pmPick(p){if(G.t>11*60+30)return null;let best=null;for(const m of MLIST){if(!!m.site2!==!!p.site2)continue;if(MT.pmDay[m.id]===G.day||stopped(m.id)||ACT.some(j=>j.m===m)||pmClaim[m.id])continue;if(!best||MT.health[m.id]<MT.health[best.id])best=m}
 if(best&&MT.health[best.id]<92){pmClaim[best.id]=p;return best}return null}
function pmSpot(m){if(m.kind==='s2line')return m.view.clone();if(m.kind==='press')return m.work({}).stand;if(m.kind==='conv')return V(-11,0,-15.8);if(m.kind==='robot')return V(21.3,0,-15.4);if(m.kind==='crane')return V(-7,0,16);const fw=fkFront();return fk.position.clone().addScaledVector(V(-fw.z,0,fw.x),1.6)}
const PMTXT=m=>m.kind==='s2line'?'벨트 장력·이재기 센서·리벳 피더·비상정지':m.kind==='press'?'유압·클러치·방호장치':m.kind==='conv'?'벨트 장력·베어링 소음':m.kind==='robot'?'흡착 패드·케이블':m.kind==='crane'?'와이어로프·리미트·브레이크':'타이어·유압·배터리';
function* pmRound(p,m,daily){p.clip.visible=true;const tg=pmSpot(m);yield* go(p,okG(tg.x,tg.z)?tg:S.freeV(tg));if(p.task){p.clip.visible=false;pmClaim[m.id]=null;return}
 face(p,m.top());const lk=m.top();p.mp.L=null;bend(p);yield* sleep(3.5);unpose(p);p.mp.R=()=>{const v=lk.clone();v.y=Math.min(1.6,v.y);return v};yield* sleep(2.5);p.mp.R=null;
 // 점검표에 체크(왼손 점검표·오른손 펜)
 p.mp.R=()=>p.clip.getWorldPosition(_c).clone();yield* sleep(2.2);p.mp.R=null;
 MT.health[m.id]=Math.min(100,MT.health[m.id]+(daily?8:40));if(!daily)MT.pmDay[m.id]=G.day;MT.chkDay[m.id]=G.day;pmClaim[m.id]=null;p.clip.visible=false;
 LOG(daily?`[일상점검] ${p.name} — ${m.name} 일상점검표(${PMTXT(m)}) 체크 — 이상 없음`:`[예방점검] ${p.name} — ${m.name} 점검표 확인(${PMTXT(m)}) 이상 없음`,'mtok')}

// ================= 고장 없을 때 일과(루틴) =================
// 시간은 SIM.now()(게임 분) 기준. 자원(작업대 2자리·책상·급유기·선반)은 한 사람씩. 일과 중 p.task(고장 출동)·가로채기(TBM·금형 교체·사고 대응)·점심·비상이 오면 즉시 그만두고 정리.
MT.chkDay={};MT.lubeDay={};MLIST.forEach(m=>{MT.chkDay[m.id]=-1;MT.lubeDay[m.id]=-1});
const CLAIM={};const claim=(k,p)=>{if(CLAIM[k]&&CLAIM[k]!==p)return false;CLAIM[k]=p;return true};const unclaimAll=p=>{for(const k in CLAIM)if(CLAIM[k]===p)delete CLAIM[k]};
const NOW=()=>S.now?S.now():(G.day||1)*1440+G.t;
const okM=m=>!stopped(m.id)&&!ACT.some(j=>j.m===m)&&!(m.kind==='press'&&S.presses[+m.id.slice(5)-1]&&S.presses[+m.id.slice(5)-1].jam);
const GROUND=['press1','press2','press3','conv','robot','crane'];
// 소품: 오일 주입기(급유 캔)·수리 부품
function mkOilCan(){const g=new THREE.Group();cy(.06,.07,.13,'#c62828',0,-.08,0,g,10);cy(.02,.02,.04,'#f9a825',0,-.0,0,g,8);const sp=cy(.007,.01,.2,'#cfd8dc',0,.02,.08,g,6);sp.rotation.x=1.15;bx(.02,.08,.05,'#222',0,-.08,-.07,g);return g}
const CAN_HOME=V(28.85,.9,20.55);const CAN=(()=>{const c=mkOilCan();c.position.copy(CAN_HOME);c.position.y+=.08;S.scene.add(c);return c})();
TECH.forEach(p=>{p.can=handHold(p,mkOilCan(),'R');p.can.visible=false});
const BPART=[0,1].map(i=>{const g=new THREE.Group();cy(.06,.06,.16,'#78909c',0,0,0,g,12).rotation.z=PI/2;cy(.085,.085,.04,'#b0bec5',.04,0,0,g,14).rotation.z=PI/2;g.visible=false;S.scene.add(g);return g});
const PARTS=['베어링 하우징','실린더 로드 엔드','롤러 축','체인 스프로킷','에어 실린더','센서 브래킷','커플링','감속기 오일 씰'];
function hideProps(p){p.can.visible=false;p.clip.visible=false;if(p._bp){p._bp.visible=false;p._bp=null}if(CLAIM.can===p){CAN.visible=true}}
function lookPt(m){const t=m.top();return V(t.x,Math.min(1.5,t.y),t.z)}
function spotNear(v){return okG(v.x,v.z)?v.clone():S.freeV(v)}
function walkTgt(m){const v=m.view?m.view.clone():pmSpot(m);return spotNear(v)}
function pickRoutine(p){const n=NOW();if(p._mtRest>n)return null;if(p.site2)return pickRoutine2(p);if(p._mtForce){const k=p._mtForce;p._mtForce=null;const ms=GROUND.map(id=>MD[id]).filter(okM);const m=k==='lube'?ms.find(m=>m.kind==='press'):ms[0];return {k,m,bi:0}}const boss=p===TECH[0];const am=G.t<12*60;
 // 오전: 상태가 나빠진 설비 예방점검 우선(기존 규칙)
 if(!boss&&!MT.skipPM){const m=pmPick(p);if(m)return {k:'pm',m}}
 const C=[];const add=(k,w,x)=>{if(w>0&&k!==p._mtLast)C.push(Object.assign({k,w},x||{}))};
 const ms=GROUND.map(id=>MD[id]).filter(okM);
 if(ms.length)add('patrol',boss?22:26);
 const lm=ms.filter(m=>(m.kind==='press'||m.kind==='conv')&&MT.lubeDay[m.id]!==G.day);if(lm.length&&!CLAIM.can&&!boss)add('lube',30,{m:lm[R()*lm.length|0]});
 const bi=[0,1].find(i=>!CLAIM['bench'+i]);if(bi!=null)add('bench',boss?12:26,{bi});
 const cm=ms.filter(m=>MT.chkDay[m.id]!==G.day&&!pmClaim[m.id]);if(cm.length&&!boss)add('check',18,{m:cm[R()*cm.length|0]});
 if(!CLAIM.desk)add('desk',boss?42:9);
 if(!CLAIM.shelf)add('shelf',boss?14:8);
 {const si=[0,1].find(i=>!CLAIM['seat'+i]);if(si!=null)add('wait',boss?6:10,{si})}/* 대기 벤치에 앉아 무전 대기·차 한 잔 */
 if(!C.length)return null;let s=C.reduce((a,c)=>a+c.w,0)*R();for(const c of C){s-=c.w;if(s<=0)return c}return C[C.length-1]}
function pickRoutine2(p){const ms=S2IDS.map(id=>MD[id]).filter(okM);if(!MT.skipPM){const m=pmPick(p);if(m)return {k:'pm',m}}
 const C=[];const add=(k,w,x)=>{if(w>0&&k!==p._mtLast)C.push(Object.assign({k,w},x||{}))};
 if(ms.length)add('patrol2',30);const cm=ms.filter(m=>MT.chkDay[m.id]!==G.day&&!pmClaim[m.id]);if(cm.length)add('check',22,{m:cm[R()*cm.length|0]});add('bench2',24);add('shelf2',10);
 if(!C.length)return null;let s=C.reduce((a,c)=>a+c.w,0)*R();for(const c of C){s-=c.w;if(s<=0)return c}return C[C.length-1]}
// 루틴 실행기: 매 프레임 끊김 검사(가로채기 뒤 돌아오면 그만둠) + 정리
function* runRoutine(p,r){const gen=routineGen(p,r);let lf=FRN;p._mtR=r.k;p._mtLast=r.k;
 try{while(true){if(p.task||p.busy||PH()!=='작업'||G.ev||G.fire||!p.root.visible||p.override||FRN-lf>3)break;lf=FRN;const x=gen.next();if(x.done)break;lf=FRN;yield}}
 finally{try{gen.return()}catch(e){}seatCleanup(p);unpose(p);p.pin=false;if(p._mtEx){p.exempt=false;p._mtEx=0}hideProps(p);unclaimAll(p);if(r.m&&pmClaim[r.m.id]===p)pmClaim[r.m.id]=null;p._mtR=null;
  // 다음 일 전 잠깐 숨 돌림(게임 3~9분, SIM.now 기준)
  p._mtRest=NOW()+3+R()*6}}
function* routineGen(p,r){const boss=p===TECH[0];
 switch(r.k){
 case 'pm':yield* pmRound(p,r.m,false);break;
 case 'patrol2':{const ms=S2IDS.map(id=>MD[id]).filter(okM).sort(()=>R()-.5).slice(0,2);const seen=[];
  for(const m of ms){yield* go(p,spotNear(m.view));face(p,m.top());S.play(p,'Idle');yield* sleep(1.5+R());if(R()<.5){p.mp.R=lookPt(m);yield* sleep(1.6);p.mp.R=null}else{bend(p);yield* sleep(2.2);unpose(p)}seen.push(m.short)}
  if(seen.length)LOG(`[순회점검] ${p.name} — 2동 ${seen.join('·')} 벨트·이재기·리벳기 소음·진동 확인, 이상 없음`,'mtok');break}
 case 'bench2':{yield* go(p,S2B.bench);face(p,S2B.benchLook);p.mp.R=S2B.benchLook.clone();p.mp.L=S2B.benchLook.clone().add(V(-.25,0,0));p.mp.osc={R:[6,.05,.04]};yield* sleep(10+R()*8);p.mp.R=p.mp.L=null;p.mp.osc=null;
  if(R()<.5)LOG(`[작업대] ${p.name} — 2동 보전 작업대에서 ${['리벳 피더 예비 레일 손질','이재기 센서 브래킷 다시 만듦','컨베이어 롤러 베어링 교체 준비','너트러너 소켓 점검'][R()*4|0]}`,'mt');break}
 case 'shelf2':{yield* go(p,V(63.4,0,-24.4));face(p,S2B.shelfLook);for(let k=0;k<2;k++){p.mp.R=S2B.shelfLook.clone().add(V((R()-.5)*.6,(k-.5)*.5,0));yield* sleep(1.4);p.mp.R=null}if(R()<.5)LOG(`[예비품] ${p.name} — 2동 예비품 선반 확인(벨트·센서·피더 스프링), 부족분 발주 요청`,'mt');break}
 case 'check':yield* pmRound(p,r.m,true);break;
 case 'patrol':{// 순회점검: 설비 2~3대를 돌며 멈춰 서서 보고·듣고·만져 봄
  const ms=GROUND.map(id=>MD[id]).filter(okM).sort(()=>R()-.5).slice(0,boss?2:2+(R()<.5?1:0));const seen=[];
  for(const m of ms){if(!okM(m))continue;yield* go(p,walkTgt(m));face(p,m.top());S.play(p,'Idle');yield* sleep(1.5+R());
   const a=R();if(a<.35){p.mp.R=lookPt(m);yield* sleep(1.6);p.mp.R=null}       // 가리키며 확인
   else if(a<.7){bend(p);yield* sleep(2.2);unpose(p)}                        // 숙여서 소음·누유 확인
   else{p.mp.L=lookPt(m).setY(1.1);yield* sleep(2);p.mp.L=null}             // 손등으로 온도·진동 확인
   yield* sleep(1+R());seen.push(m.short)}
  if(seen.length)LOG(`[순회점검] ${p.name} — ${seen.join('·')} 소음·진동·온도·누유 확인, 이상 없음`,'mtok');break}
 case 'lube':{// 급유: 윤활 카트에서 오일 주입기 → 프레스 집중급유 탱크/컨베이어 감속기 → 제자리
  const m=r.m;if(!claim('can',p))break;yield* go(p,ROOM.cart);face(p,ROOM.cartLook);bend(p);yield* sleep(1.2);CAN.visible=false;p.can.visible=true;unpose(p);yield* sleep(.3);
  const lub=m.kind==='press'?{stand:V(-19.2,0,m.work({}).stand.z),hand:V(-19.8,.6,m.work({}).stand.z),txt:'집중급유 탱크 레벨 확인·윤활유 보충, 슬라이드 가이드 급유'}:{stand:V(-13.6,0,-15.8),hand:V(-13.6,.6,-15.1),txt:'구동 감속기 오일 레벨 확인·보충, 체인 커버 밖 급유구 급유'};
  yield* go(p,spotNear(lub.stand));if(!okM(m))break;face(p,lub.hand);crouch(p,true);yield* sleep(.6);p.mp.R=lub.hand;p.mp.L=lub.hand.clone().add(V(0,.1,0));p.mp.osc={R:[4,.03,.03]};yield* sleep(6+R()*3);p.mp.osc=null;p.mp.R=p.mp.L=null;yield* standUp(p);
  MT.lubeDay[m.id]=G.day;MT.health[m.id]=Math.min(100,MT.health[m.id]+6);LOG(`[급유] ${p.name} — ${m.name} ${lub.txt}`,'mtok');
  yield* go(p,ROOM.cart);face(p,ROOM.cartLook);bend(p);yield* sleep(1);p.can.visible=false;CAN.visible=true;unpose(p);break}
 case 'bench':{// 작업대: 선반에서 부품 꺼내 → 바이스에 물리고 손질·조립
  const i=r.bi;if(!claim('bench'+i,p))break;const part=PARTS[R()*PARTS.length|0];
  if(!boss&&claim('shelf',p)){yield* go(p,ROOM.shelf);face(p,ROOM.shelfLook);p.mp.R=ROOM.shelfLook.clone().setY(.6+R()*1.2);yield* sleep(1.6);p.mp.R=null;delete CLAIM.shelf}
  yield* go(p,ROOM.bench[i]);face(p,ROOM.benchLook[i]);const bp=BPART[i];const v=i?ROOM.benchLook[1].clone().setY(1.03):ROOM.vise.clone().setY(1.19);bp.position.copy(v);bp.visible=true;p._bp=bp;
  if(boss){p.mp.R=v.clone().add(V(0,.05,0));yield* sleep(2);p.mp.R=null;S.play(p,'Idle');yield* sleep(4+R()*3);LOG(`[보전반장] ${p.name} — 작업대 수리품(${part}) 상태 확인, 재사용 판정`,'mt');break}
  p.mp.R=v.clone().add(V(.05,.04,-.06));p.mp.L=v.clone().add(V(-.08,.02,-.04));p.mp.osc={R:[6,.06,.02]};yield* sleep(9+R()*6);p.mp.osc=null;p.mp.R=p.mp.L=null;
  bend(p);yield* sleep(1.5);unpose(p);p.mp.R=v.clone();p.mp.osc={R:[9,.02,.03]};yield* sleep(5+R()*4);p.mp.osc=null;p.mp.R=null;
  LOG(`[작업대] ${p.name} — 교체 후 회수한 ${part} 분해·세척·바이스에 물려 손질, 예비품으로 재조립`,'mt');break}
 case 'desk':{// 서류: 작업일지·PM 점검표 정리, 점검표 판에 체크
  if(!claim('desk',p))break;yield* sitOn(p,CH.back,CH.p,CH.f);/* 의자에 앉아서 */p.mp.R=ROOM.deskLook.clone().add(V(.12,-.2,-.15));p.mp.L=ROOM.deskLook.clone().add(V(.14,-.22,.18));p.mp.osc={R:[8,.04,.01]};
  yield* sleep(boss?10+R()*8:6+R()*4);p.mp.osc=null;p.mp.R=p.mp.L=null;if(R()<.5){p.mp.R=V(29.05,.95,17.8);yield* sleep(2.5);p.mp.R=null}/* 모니터에 입력 */yield* getUp(p);face(p,ROOM.deskLook);yield* sleep(.5);
  p.mp.R=ROOM.board.clone().add(V(0,(R()-.5)*.4,(R()-.5)*.6));yield* sleep(1.8);p.mp.R=null;
  const n=Object.values(MT.chkDay).filter(d=>d===G.day).length+Object.values(MT.pmDay).filter(d=>d===G.day).length;
  if(R()<.6)LOG(boss?`[보전 서류] ${p.name} — 작업일지 결재·PM 점검표 정리(오늘 점검 ${n}건), 예비품 발주 목록 작성`:`[보전 서류] ${p.name} — 점검 결과 PM 점검표에 기록`,'mt');break}
 case 'wait':{// 대기: 벤치에 앉아 무전기 켜 두고 다음 출동 대기, 가끔 보온병 차 한 잔
  const i=r.si;if(!claim('seat'+i,p))break;const B=SEATB[i];yield* sitOn(p,B.front,B.p,B.f);
  if(R()<.5){p.mp.R=V(31.74,.75,16.32);yield* sleep(1.2);p.mp.R=V(B.p.x+.05,1.15,B.p.z+.25);yield* sleep(2.5);p.mp.R=null}
  yield* sleep(14+R()*14);if(R()<.4)LOG(`[보전] ${p.name} — 대기 벤치에서 무전기 켜 두고 출동 대기${R()<.5?', 보온병 차 한 잔':''}`,'mt');yield* getUp(p);break}
 case 'shelf':{// 예비품 재고 확인
  if(!claim('shelf',p))break;yield* go(p,ROOM.shelf);face(p,ROOM.shelfLook);p.clip.visible=true;
  for(let k=0;k<3;k++){p.mp.R=ROOM.shelfLook.clone().add(V(0,(k-1)*.48,(R()-.5)*1.2));yield* sleep(1.4);p.mp.R=null;p.mp.R=()=>p.clip.getWorldPosition(_c).clone();yield* sleep(1);p.mp.R=null}
  p.clip.visible=false;if(R()<.5)LOG(`[예비품] ${p.name} — 선반 예비품 재고 확인(베어링·씰·센서), 부족분 발주 요청`,'mt');
  // 윤활유 캐비닛 확인
  if(R()<.5){yield* go(p,ROOM.cab);face(p,ROOM.cabLook);p.mp.R=ROOM.cabLook.clone();yield* sleep(1.5);p.mp.R=null}break}}
 // 끝나면 방 안 제자리 근처로(다음 일 고르기 전 잠깐)
 if(d2(p.root.position,p.home)>.6&&r.k!=='desk'&&r.k!=='bench'&&r.k!=='shelf'){yield* go(p,p.home);face(p,homeLook(p))}}

// ================= 소품 세트(작업마다) =================
const KITS=[];function getKit(){let k=KITS.find(k=>!k.used);if(!k){k={cones:[0,1,2,3].map(mkCone),tape:[0,1,2,3].map(mkTape),sign:mkSign(),locks:[mkLock(),mkLock()],puddle:mkPuddle(),pads:mkPads(),oldP:mkPart('#5d4037'),newP:mkPart('#b0bec5'),tb:mkToolbox(),sp:mkSprite()};k.tb.visible=false;S.scene.add(k.tb);KITS.push(k)}k.used=true;return k}
function freeKit(k){k.used=false;[...k.cones,...k.tape,k.sign,...k.locks,k.puddle,k.pads,k.oldP,k.newP,k.tb,k.sp].forEach(o=>o.visible=false);k.puddle.scale.setScalar(1)}

// ================= 고장 발생 =================
let seq=0;
function fault(mid,type,opt){opt=opt||{};const m=MD[mid]||MD[{press:'press1'}[mid]];if(!m)return 'no machine: '+mid;if(ACT.some(j=>j.m===m))return 'busy';
 const types=FT[m.kind];type=type&&types[type]?type:Object.keys(types)[R()*Object.keys(types).length|0];const f=types[type];
 const job={forceVendor:opt.vendor===true,noVendor:opt.vendor===false,id:++seq,m,f,type,t0:G.t,day:G.day,stopped:false,phase:'wait',kit:null,locks:0,vendor:false,done:false,log:[]};ACT.push(job);
 job.gen=jobGen(job);return `${m.name}: ${f.n}`}
window.__fault=(m,t,o)=>fault(m,t,o);

function tagText(j){const P={wait:['⚠ '+j.m.short+' 정지 · '+j.f.n,'#c62828'],report:['⚠ '+j.m.short+' 정지 · 보고','#c62828'],call:['⚠ '+j.m.short+' 정지 · 보전팀 출동','#d84315'],
 loto:['🔒 '+j.m.short+' LOTO · 점검중','#f9a825'],work:['🔧 '+j.m.short+' 수리중 · '+j.f.n,'#ef6c00'],vendor:['📞 '+j.m.short+' 외부 AS 대기','#6a1b9a'],as:['💻 '+j.m.short+' AS 기사 작업','#6a1b9a'],test:['▶ '+j.m.short+' 시운전','#2e7d32']}[j.phase];return P}

// ================= 작업 흐름(조정자) =================
function stepLocks(j,box){j.kit.locks.forEach((l,i)=>{if(i<j.locks){l.visible=true;l.position.copy(lockPos(box));box.getWorldQuaternion(l.quaternion);l.translateX(-i*.09)}else l.visible=false})}
function* jobGen(j){const m=j.m,f=j.f;
 // 크레인·지게차는 하던 동작이 끝나야 멈출 수 있음
 if(!m.canStop()){yield* until(()=>m.canStop(),40)}
 j.stopped=true;j.kit=getKit();j.phase='wait';j.tStop=G.t;
 if(m.kind==='fk'&&!F.override){F.override=fkHold(j);F.override.__tag='maint'}
 LOG(`[설비 정지] ${m.name} — 알람 ${f.code}`,'mt');beep(3);
 const k=j.kit;
 if(f.leak){j.pud=(m.puddleF?m.puddleF():m.puddle).clone();k.puddle.position.set(j.pud.x,.175,j.pud.z);k.puddle.scale.setScalar(.2);k.puddle.visible=true}
 yield* sleep(2.5);
 // 작업자 보고 → 반장 확인 → 보전팀 호출
 j.phase='report';const op=m.op&&m.op();const sup=W.find(w=>w.role===(m.site2?'2동 반장':'반장'));
 const usable=w=>w&&w.root.visible&&!w.dead&&w.absent<=0&&!w.override&&!w.carry&&w.root.position.y<2;
 let reporter=null;let op2=usable(op)&&op!==sup?op:null;
 if(!op2){const c=m.top();let bd=14;for(const w of W){if(w===sup||!usable(w)||w.role==='지게차 운전'||w.role==='지게차 유도')continue;const d=d2(w.root.position,c);if(d<bd){bd=d;op2=w}}}
 const opR=op2;if(opR){const op=opR;reporter=op;op.override=(function*(){S.lookAtP(op,m.top());yield* phoneCall(op,3.2);op.replan=true})();
  LOG(`${op.name} → 반장: "${m.short} ${f.n} 알람 떴습니다, 멈췄어요" (무전 보고)`,'mt');yield* sleep(3.5)}
 else LOG(`${m.name} 비상호출 버튼 — 반장에게 알림`,'mt');
 let supOn=false;
 if(usable(sup)){supOn=true;const vp=m.view||fk.position.clone().addScaledVector(fkFront(),-3.2);const tgt=okG(vp.x,vp.z)?vp:S.freeV(vp);
  sup.override=(function*(){yield* S.walk(sup,tgt);S.lookAtP(sup,m.top());S.play(sup,'Idle');yield* sleep(2);yield* phoneCall(sup,2.6);
   let a=0;while(!j.techOn&&a<45){a+=G.dt;yield}if(j.lead)S.lookAtP(sup,j.lead.root.position);yield* sleep(2.5);sup.replan=true})();
  yield* until(()=>!sup.override||d2(sup.root.position,tgt)<.8,25);yield* sleep(2.2)}
 j.phase='call';LOG(`${supOn?'반장 '+sup.name:'생산팀'} → 설비보전팀 호출: ${m.name} ${f.n}`,'mt');
 // 인원 배정
 const TP=TECH.filter(p=>!!p.site2===!!m.site2);/* 2동 설비는 2동 기사, 1공장 설비는 1공장 보전팀 */while(!TP.some(techFree))yield;
 const lead=TP.filter(p=>p!==TECH[0]).find(techFree)||TP.find(techFree);lead.busy=j;j.lead=lead;
 let help=null;if(f.crew>=2||f.vendor===1){help=TP.filter(p=>p!==TECH[0]&&p!==lead).find(techFree)||(TP.includes(TECH[0])&&techFree(TECH[0])?TECH[0]:null);if(help){help.busy=j;j.help=help}}
 j.crew=[lead,help].filter(Boolean);
 LOG(`보전팀 출동 — ${j.crew.map(p=>p.name).join('·')} (공구함 지참)`,'mt');
 j.helpDone=false;lead.task=leadTask(j);if(help)help.task=helpTask(j);
 yield* until(()=>j.done,99999);
 // 정리
 const dm=Math.round(((j.day!==G.day?24*60:0)+G.t-j.tStop));
 MT.today.down+=dm;MT.today.n++;
 const rec={d:j.day,t0:fmtT(j.tStop),t1:fmtT(G.t),m:m.name,sym:f.n,code:f.code,cause:j.vendor?(f.vCause||f.cause):f.cause,fix:j.vendor?f.vFix:f.fix,part:j.vendor?(f.vPart||f.part):f.part,who:j.crew.map(p=>p.name).join('·')+(j.vendor?' + '+f.vName:''),down:dm};
 MT.rec.unshift(rec);if(MT.rec.length>40)MT.rec.length=40;
 MT.health[m.id]=Math.max(MT.health[m.id],88+R()*10);
 LOG(`[작업일지] ${rec.m} ${rec.sym} — 원인: ${rec.cause} / 조치: ${rec.fix}${rec.part?' / 부품: '+rec.part:''} / 정지 ${dm}분 / ${rec.who}`,'mtok');
 freeKit(j.kit);ACT.splice(ACT.indexOf(j),1)}
const fmtT=t=>String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
function* phoneCall(p,s){
 const hd=()=>{const h=S.boneOf(p,'Head');h.getWorldPosition(_b);const fw=V(Math.sin(p.root.rotation.y),0,Math.cos(p.root.rotation.y));return _b.clone().add(V(-fw.z*.13,.1,fw.x*.13))};
 hookPose(p);p.mp.R=hd;S.play(p,'Idle');yield* sleep(s);p.mp.R=null}

// 작업구역(라바콘·안전띠·입간판)
function zoneOf(j){const m=j.m;return m.zoneF?m.zoneF(j.f):m.zone}
function signOf(j){const m=j.m;return m.signF?m.signF(j.f):m.sign}
function showTape(j){const z=j.zone,k=j.kit;let n=0;for(let i=0;i<z.length-1+(j.m.loop?1:0);i++){setTape(k.tape[n++],z[i],z[(i+1)%z.length])}}
function* placeZone(p,j){const k=j.kit,m=j.m;j.zone=zoneOf(j);const z=j.zone;
 for(let c=0;c<m.cones.length;c++){const ci=m.cones[c],v=z[ci];const st=v.clone();const tg=okG(st.x,st.z)?st:S.freeV(st);yield* go(p,tg);face(p,v);yield* act(p,'PickUp',.6);k.cones[c].position.set(v.x,Y0,v.z);k.cones[c].visible=true;yield* sleep(.35)}
 showTape(j);const sv=signOf(j);const tg=S.freeV(sv);yield* go(p,tg);face(p,sv);yield* act(p,'PickUp',.6);k.sign.position.set(sv.x,Y0,sv.z);k.sign.rotation.y=Math.atan2(sv.x-(j.m.top().x),sv.z-(j.m.top().z));k.sign.visible=true;yield* sleep(.4);
 LOG(`${p.name} — 작업구역 라바콘·안전띠·'점검중' 입간판 설치`,'mt')}
function* clearZone(p,j){const k=j.kit,m=j.m,z=j.zone;if(!z)return;k.tape.forEach(t=>t.visible=false);
 const sv=k.sign.position;yield* go(p,S.freeV(sv));face(p,sv);yield* act(p,'PickUp',.6);k.sign.visible=false;
 for(let c=m.cones.length-1;c>=0;c--){const v=k.cones[c].position;yield* go(p,okG(v.x,v.z)?v:S.freeV(v));face(p,v);yield* act(p,'PickUp',.6);k.cones[c].visible=false}}
function* gotoWork(p,w){const st=w.stand;const tg=okG(st.x,st.z)?st:S.freeV(st);yield* go(p,tg);p.root.position.x=st.x;p.root.position.z=st.z;p.pin=true;const h=typeof w.hand==='function'?w.hand():w.hand;face(p,h)}
const j0=w=>!!w.force;
function* workPose(p,w,s,osc){const P=p.mp;P.osc=osc?{R:[7,.06,.05]}:null;
 if(w.pose==='crouch'){crouch(p,true);yield* sleep(.6)}else if(w.pose==='bend'){bend(p)}
 P.R=w.hand;if(w.pose!=='bend')P.L=w.hand;yield* sleep(s);P.R=P.L=null;P.osc=null;yield* standUp(p)}
function* lotoApply(p,j,who){const L=j.m.loto;if(!L){// 지게차: 키 제거·꼬리표
  const st=fk.position.clone().addScaledVector(fkFront(),-.2).addScaledVector(V(-fkFront().z,0,fkFront().x),1.25);yield* go(p,S.freeV(st));face(p,fk.position);p.mp.R=fk.position.clone().setY(1.2);yield* sleep(1.6);p.mp.R=null;
  const l=j.kit.locks[0];fk.add(l);l.position.set(.0,1.25,.3);l.rotation.set(0,0,0);l.visible=true;j.fkTag=l;j.locks=1;
  LOG(`[LOTO] ${p.name} — 지게차 시동키 제거·포크 바닥 내림·주차 브레이크, '조작금지' 꼬리표 부착`,'mt');return}
 yield* go(p,L.stand);face(p,lockPos(L.box));p.mp.R=lockPos(L.box);yield* sleep(.9);
 if(!j.lotoOn){const h=L.box.userData.h;for(let a=0;a<1;a+=G.dt*2.5){h.rotation.z=-a*PI/2;yield}h.rotation.z=-PI/2;j.lotoOn=true;beep(1,520)}
 yield* sleep(.5);j.locks++;stepLocks(j,L.box);yield* sleep(.6);p.mp.R=null;
 LOG(`[LOTO] ${who||p.name} — ${j.m.name} ${L.box.parent===RCAB.g?'제어반':'주전원'} 차단(OFF), 개인 자물쇠·'조작금지' 꼬리표 부착${j.locks>1?' (다중 잠금 '+j.locks+'개)':''}`,'mt')}
function* lotoRemove(p,j,all){const L=j.m.loto;if(!L){yield* go(p,S.freeV(fk.position.clone().addScaledVector(V(-fkFront().z,0,fkFront().x),1.25)));face(p,fk.position);p.mp.R=fk.position.clone().setY(1.2);yield* sleep(1.2);p.mp.R=null;if(j.fkTag){fk.remove(j.fkTag);S.scene.add(j.fkTag);j.fkTag.visible=false;j.fkTag=null}j.locks=0;
  LOG(`[LOTO 해제] ${p.name} — 꼬리표 제거, 시동키 원위치`,'mt');return}
 yield* go(p,L.stand);face(p,lockPos(L.box));p.mp.R=lockPos(L.box);yield* sleep(.8);j.locks=all?0:Math.max(0,j.locks-1);stepLocks(j,L.box);
 if(j.locks===0){LOG(`[LOTO 해제] ${p.name} — 본인 자물쇠 직접 제거, 주변 인원 대피 확인 후 전원 투입(ON)`,'mt');const h=L.box.userData.h;for(let a=1;a>0;a-=G.dt*2.5){h.rotation.z=-a*PI/2;yield}h.rotation.z=0;j.lotoOn=false}
 else LOG(`${p.name} — 본인 자물쇠만 제거 — 보전팀 자물쇠는 유지`,'mtas');yield* sleep(.4);p.mp.R=null}
// 커버 열기(설비 쪽 판넬)
function* coverOpen(p,j,open){if(j.m.kind==='robot'){const d=RCAB.door;const a0=d.rotation.y,a1=open?-1.6:0;for(let t=0;t<1;t+=G.dt*2){d.rotation.y=a0+(a1-a0)*t;yield}d.rotation.y=a1}
 else{yield* act(p,'PickUp',.5)}
 if(open)LOG(`${p.name} — ${j.m.kind==='robot'?'제어반 문':j.m.kind==='press'?(j.f.stand?'광센서 보호 커버':'측면 커버'):j.m.kind==='conv'?'구동부 커버':j.m.kind==='crane'?'호이스트 커버':'점검 덮개'} ${open?'열고':'닫고'} 잔류 에너지 확인`,'mt')}

// 리프트(고소작업대)
const LIFT=(()=>{const g=new THREE.Group();g.position.set(31.75,Y0,15.35);g.rotation.y=PI/2;/* 보전실 북쪽 바깥 주차칸 */S.scene.add(g);bx(.9,.28,1.5,'#ff8f00',0,.3,0,g,true);[[-.38,-.6],[.38,-.6],[-.38,.6],[.38,.6]].forEach(([x,z])=>{const w=cy(.11,.11,.08,'#222',x,.12,z,g,10);w.rotation.z=PI/2});
 const arms=[];for(let i=0;i<10;i++){const a=bx(.05,.05,1.45,'#455a64',(i%2?.38:-.38),0,0,g);arms.push(a)}
 const deck=new THREE.Group();g.add(deck);bx(.9,.06,1.5,'#78909c',0,0,0,deck,true);[[-.43,0],[.43,0]].forEach(([x])=>bx(.04,.04,1.5,'#ffb300',x,.95,0,deck));[[-.74],[.74]].forEach(([z])=>bx(.9,.04,.04,'#ffb300',0,.95,z,deck));
 [[-.43,-.74],[.43,-.74],[-.43,.74],[.43,.74]].forEach(([x,z])=>bx(.04,.95,.04,'#ffb300',x,.48,z,deck));bx(.25,.3,.12,'#37474f',.3,1.0,.68,deck);
 const L={g,deck,arms,h:0,home:V(31.75,Y0,15.35),homeRy:PI/2,set(h){this.h=h;const top=.48+h;deck.position.y=top;const n=5,sh=(top-.45)/n,len=1.45,ang=Math.asin(Math.min(.98,sh/len));
  arms.forEach((a,i)=>{const st=i>>1;a.position.y=.45+sh*(st+.5);a.rotation.x=(i%2?1:-1)*ang})}};L.set(0);return L})();

function* leadTask(j){const p=j.lead,m=j.m,f=j.f,k=j.kit;p.tool.visible=true;
 j.needV=!j.noVendor&&(f.vendor===1||(f.vendor&&R()<f.vendor)||(j.forceVendor&&!!f.vendor));const diag=()=>j.needV?`${f.cause.split('—')[0].trim()} 의심 → 조치해도 증상 지속, 원인 특정 불가`:f.cause;
 const W0=m.work(f);const near=W0.stand;
 yield* go(p,okG(near.x,near.z)?near:S.freeV(near));j.techOn=true;face(p,m.top());
 LOG(`${p.name} 도착 — ${m.name} 알람 이력 확인: ${f.code}`,'mt');yield* sleep(1.5);
 // 지게차·로봇·크레인: 정비 위치로 먼저 이동
 if(m.kind==='robot'&&f.grip){j.phase='loto';yield* until(robotIdle,8);LOG(`${p.name} — 티칭 펜던트로 로봇을 정비 자세로 저속 이동`,'mt');yield* robotService(true)}
 if(m.kind==='crane'){LOG(`${p.name} — 펜던트로 크레인을 정비 구역으로 저속 이동`,'mt');const tg=m.svc;while(d2(S.hookT,tg)>.05||Math.abs(S.hookT.y-tg.y)>.05){const d=tg.clone().sub(S.hookT),L=d.length();S.hookT.addScaledVector(d,Math.min(1,1.2*G.dt/Math.max(L,1e-3)));yield}}
 // 작업구역(도우미가 없으면 본인)
 if(!j.help){yield* placeZone(p,j)}
 // LOTO
 if(j.help){S.play(p,'Idle');yield* until(()=>j.zoneDone,45)}
 j.phase='loto';yield* lotoApply(p,j);
 if(m.kind==='press'&&f.leak){LOG(`${p.name} — 램 하강 위치·안전블록 확인, 유압 잔압 0 bar 확인`,'mt')}
 // 작업
 j.phase='work';const w=m.work(f);
 if(f.lift){yield* liftUp(p,j,w)}
 else{yield* gotoWork(p,w);
  if(m.kind==='robot'&&!f.grip){yield* coverOpen(p,j,true)}else yield* coverOpen(p,j,true);
  yield* workPose(p,w,4,false);LOG(`${p.name} — 원인 확인: ${diag()}`,'mt');
  // 기름 청소
  if(f.leak){const pu=j.pud;yield* go(p,S.freeV(pu.clone().add(V(.55,0,.55))));p.pin=true;face(p,pu);crouch(p,true);yield* sleep(.6);p.mp.R=p.mp.L=pu.clone().setY(.25);p.mp.osc={R:[5,.18,.02]};k.pads.position.set(pu.x,Y0+.02,pu.z);k.pads.visible=true;
   const s0=k.puddle.scale.x;for(let t=0;t<1;t+=G.dt/5){k.puddle.scale.setScalar(Math.max(.05,s0*(1-t)));yield}k.puddle.visible=false;k.pads.visible=false;p.mp.R=p.mp.L=null;p.mp.osc=null;yield* standUp(p);
   LOG(`${p.name} — 누유 흡착포로 청소, 폐흡착포는 지정폐기물 보관함으로`,'mt');yield* gotoWork(p,w)}
 }
 // 외부 AS 여부
 const needV=j.needV;
 if(needV&&!f.lift){yield* workPose(p,w,5,true);}
 if(needV&&f.lift){yield* liftWork(p,j,w,5);yield* liftDown(p,j);j.liftOff=true}
 if(needV){j.vendor=true;yield* vendorFlow(j);}
 else{
  // 부품 교체
  if(!f.lift){if(f.part){const dp=p.root.position.clone().add(V(.35*Math.cos(p.root.rotation.y),0,-.35*Math.sin(p.root.rotation.y)));k.oldP.position.set(dp.x,Y0,dp.z);k.tb.position.set(dp.x-.3,Y0+.2,dp.z+.2);k.tb.visible=true;p.tool.visible=false}
   yield* workPose(p,w,f.work*.5,true);if(f.part){k.oldP.visible=true;LOG(`${p.name} — 헌 부품 탈거(${f.part})`,'mt')}
   yield* workPose(p,w,f.work*.5,true);if(f.part)LOG(`${p.name} — 새 ${f.part} 장착, ${f.inst||'체결 상태 확인'}`,'mt');else LOG(`${p.name} — ${f.fix}`,'mt')}
  else{yield* liftWork(p,j,w,f.work);LOG(`${p.name} — 새 ${f.part} 장착·배선 결선 확인`,'mt')}}
 if(f.lift&&!j.liftOff)yield* liftDown(p,j);
 if(!f.lift){yield* coverOpen(p,j,false);p.pin=false}
 if(m.kind==='robot'&&f.grip)yield* robotService(false);
 if(m.kind==='robot')yield* coverOpen(p,j,false);
 k.oldP.visible=false;k.tb.visible=false;p.tool.visible=true;
 // LOTO 해제 → 시운전
 yield* lotoRemove(p,j,true);
 j.phase='test';j.stopped=false;if(m.kind==='press'||m.kind==='s2line'){m.stop(false)}
 if(m.kind==='fk'&&F.override){/* fkHold 종료 */}
 const tw=m.work(f);const tsp=m.kind==='fk'?fk.position.clone().addScaledVector(fkFront(),-3.3).add(V(.8,0,0)):tw.stand.clone().add(V(.6,0,.6));yield* go(p,S.freeV(tsp));face(p,m.top());
 LOG(`[시운전] ${m.name} — ${m.kind==='press'?'인칭 운전 → 공운전 3회':m.kind==='robot'?'저속 → 정속 사이클':m.kind==='crane'?'무부하 권상·주행, 리미트 정지 확인':m.kind==='fk'?'시동·포크 상승 하강':'정·역 운전'} 정상`,'mtok');beep(2,1200);yield* sleep(3);
 // 인수인계
 const sup=W.find(w=>w.role===(m.site2?'2동 반장':'반장'));const op=m.op&&m.op();const to=(op&&op.root.visible&&op.role!=='반장'&&op.role!=='2동 반장')?op:sup;
 LOG(`[인수인계] ${p.name} → ${to?to.name:'생산팀'}: "${f.n} 조치 끝났습니다. 가동하셔도 됩니다" — 작업일지 서명`,'mtok');
 j.phase='done';j.released=true;
 if(j.help)yield* until(()=>j.helpDone,60);else yield* clearZone(p,j);
 j.done=true;yield* go(p,p.home);p.tool.visible=false;face(p,homeLook(p))}
function* helpTask(j){const p=j.help,m=j.m,f=j.f;p.tool.visible=true;
 yield* placeZone(p,j);j.zoneDone=true;
 const watch=()=>{const z=j.zone,c=z[1];return c.clone()};
 if(f.lift){// 고소작업대 가져오기
  yield* go(p,LIFT.home.clone().add(V(-1.1,0,0)));LOG(`${p.name} — 고소작업대(시저리프트) 가져옴`,'mt');
  j.liftBy=p;const tg=m.work(f).stand;yield* go(p,tg.clone().add(V(-1.4,0,0)));j.liftBy=null;LIFT.g.position.set(tg.x,Y0,tg.z);LIFT.g.rotation.y=0;j.liftReady=true}
 yield* go(p,S.freeV(watch().add(V(.5,0,.5))));face(p,m.top());
 if(f.lift)LOG(`${p.name} — 고소작업 감시자: 작업대 아래 접근 통제`,'mt');
 while(!j.released){face(p,j.lead?j.lead.root.position:m.top());yield}
 if(f.lift){j.liftBy=p;yield* go(p,LIFT.home.clone().add(V(-1.1,0,0)));j.liftBy=null;LIFT.g.position.copy(LIFT.home);LIFT.g.rotation.y=LIFT.homeRy}
 yield* clearZone(p,j);j.helpDone=true;yield* go(p,p.home);p.tool.visible=false;face(p,homeLook(p))}
function* liftUp(p,j,w){yield* until(()=>j.liftReady,90);yield* go(p,w.stand.clone().add(V(.9,0,0)));p.pin=true;p.fixed=true;
 p.root.position.set(LIFT.g.position.x,Y0,LIFT.g.position.z);face(p,w.hand);p.mp.base=LIFT.deck.position.y+.03+Y0;
 LOG(`${p.name} — 고소작업대 탑승, 안전대 고리 체결 후 상승`,'mt');const top=w.hand.y-.48-1.55;
 for(let h=LIFT.h;h<top;h+=G.dt*.6){LIFT.set(Math.min(h,top));p.mp.base=LIFT.deck.position.y+.03+Y0;yield}LIFT.set(top);p.mp.base=LIFT.deck.position.y+.03+Y0;
 p.mp.R=w.hand;p.mp.L=w.hand;yield* sleep(4);if(p===j.lead)LOG(`${p.name} — 원인 확인: ${j.needV?j.f.cause.split('—')[0].trim()+' 교체 시도 → 증상 지속':j.f.cause}`,'mt');else LOG(`${p.name} — 점검: ${j.f.vCause}`,'mtas')}
function* liftWork(p,j,w,s){p.mp.R=w.hand;p.mp.L=w.hand.clone().add(V(.2,0,0));p.mp.osc={R:[7,.06,.05]};yield* sleep(s);p.mp.osc=null}
function* liftDown(p,j){p.mp.R=p.mp.L=null;p.mp.osc=null;for(let h=LIFT.h;h>0;h-=G.dt*.7){LIFT.set(Math.max(0,h));p.mp.base=LIFT.deck.position.y+.03+Y0;yield}LIFT.set(0);p.mp.base=null;p.root.position.y=Y0;
 const off=p.root.position.clone().add(V(1,0,0));p.root.position.copy(off).setY(Y0);p.fixed=false;p.pin=false;LOG(`${p.name} — 작업대 하강·하차`,'mt')}
// 로봇 정비 자세
let robSvc=null;
function* robotService(on){if(!rT)return;const yaw=on?Math.atan2(-12.75+14.6,-(17.4-16.6)):rT.rotation.y,a1=on?.25+.55*.7:.25,b1=on?.55+.55*.75:.55;const y0=rT.rotation.y,a0=rA.rotation.z,b0=rB.rotation.z;
 for(let t=0;t<1;t+=G.dt/2.5){const e=t*t*(3-2*t);rT.rotation.y=y0+(yaw-y0)*e;rA.rotation.z=a0+(a1-a0)*e;rB.rotation.z=b0+(b1-b0)*e;yield}rT.rotation.y=yaw;rA.rotation.z=a1;rB.rotation.z=b1}

// ================= 외부 AS =================
function* vendorFlow(j){const m=j.m,f=j.f,p=j.lead;j.phase='vendor';
 LOG(`자체 수리 불가 — ${p.name}: "사내 부품·진단 장비로는 안 됩니다" → ${f.vName} 출동 요청(보전반장 승인)`,'mtas');
 if(TECH[0]!==p&&TECH[0]!==j.help)LOG(`보전반장 ${TECH[0].name} — ${f.vName}에 전화 접수, 견적·도착 예정 확인`,'mtas');
 yield* standUp(p);yield* go(p,S.freeV(p.root.position.clone().add(V(.8,0,.8))));face(p,m.top());
 // 차량 출발
 const van=getVan();vanText(f);setEng(f);van.visible=true;van.position.set(140,0,49.6);van.rotation.y=-PI/2;{const SV=S.SITE_VEHICLES||(S.SITE_VEHICLES=[]);if(!SV.includes(van))SV.push(van)}// 차단기가 이 차도 보고 올라가게
 // (QA) 옛 경로는 출입동 건물을 뚫고 지나갔음 → 큰길 오른쪽 차로 → 정문 → 진입로에서 크게 돌아 머리를 정문 쪽으로 두고 서쪽 차로(-2.6, 37)에 잠깐 정차
 j.vanState='in';const gateUp=()=>{const B=S.SITE&&S.SITE.barriers&&S.SITE.barriers.find(x=>x.name==='정문');return !B||B.ang>1.2};TK.push((function*(){yield* drive(van,[V(10,0,49.6)],10);let w=0;while(!gateUp()&&w<8){w+=G.dt;yield}yield* drive(van,[V(8,0,49.6),V(3.6,0,48.4),V(2.6,0,45.5),V(2.6,0,33),V(1.8,0,30.2),V(0,0,29.0),V(-1.8,0,30.2),V(-2.6,0,33),V(-2.6,0,37)],6)})());
 let wa=0;while(d2(van.position,V(-2.6,0,37))>.2){wa+=G.dt;yield}
 LOG(`${f.vName} 서비스 차량 도착 — 기사 방문 등록, 방문자 안전모 착용`,'mtas');
 const e=ENG;e.root.visible=true;e.root.position.set(-1.2,Y0,36.4);e.bag.visible=true;S.play(e,'Idle');
 let eDone=false;
 e.task=(function*(){const w=m.work(f);const st=m.kind==='robot'?m.work({}).stand:w.stand.clone().add(V(.5,0,.5));
  yield* go(e,S.freeV(st));face(e,m.top());LOG(`${e.name} 도착 — 보전팀과 증상·알람 이력 공유`,'mtas');yield* sleep(2);
  // 다중 LOTO: 기사 본인 자물쇠 추가
  if(m.loto){yield* lotoApply(e,j,e.name)}
  j.phase='as';const lt=j.kit;const lap=getLaptop();const ls=m.kind==='robot'?m.work({}).stand:w.stand;
  yield* go(e,S.freeV(ls.clone().add(V(-.4,0,-.4))));const hand=typeof w.hand==='function'?w.hand():w.hand;face(e,m.kind==='robot'?V(20.6,1,-16.2):hand);
  const fw=V(Math.sin(e.root.rotation.y),0,Math.cos(e.root.rotation.y));const lp=e.root.position.clone().addScaledVector(fw,.5);lap.position.set(lp.x,Y0+.01,lp.z);lap.rotation.y=e.root.rotation.y;lap.visible=true;e.bag.visible=false;
  crouch(e,true);yield* sleep(.6);e.mp.R=lp.clone().setY(.3).add(V(.08,0,0));e.mp.L=lp.clone().setY(.3);e.mp.osc={R:[11,.03,.02]};
  LOG(`${e.name} — 노트북 연결, 진단 프로그램으로 알람 이력·파라미터 확인`,'mtas');yield* sleep(7);e.mp.osc=null;e.mp.R=e.mp.L=null;yield* standUp(e);
  LOG(`${e.name} — 진단 결과: ${f.vCause}`,'mtas');
  const ww=m.kind==='robot'?{stand:V(20.95,0,-16.9),hand:V(20.6,1.05,-16.4),pose:'crouch'}:w;
  if(f.lift){yield* liftUp(e,j,w);yield* liftWork(e,j,w,9);yield* liftDown(e,j)}
  else{yield* go(e,S.freeV(ww.stand));e.pin=true;const hh=typeof ww.hand==='function'?ww.hand():ww.hand;face(e,hh);yield* workPose(e,ww,9,true)}
  LOG(`${e.name} — ${f.vFix}`,'mtas');
  yield* go(e,S.freeV(ls.clone().add(V(-.4,0,-.4))));face(e,lap.position);crouch(e,true);yield* sleep(.6);e.mp.R=lap.position.clone().setY(.3);e.mp.osc={R:[11,.03,.02]};yield* sleep(4);e.mp.osc=null;e.mp.R=null;yield* standUp(e);
  lap.visible=false;e.bag.visible=true;LOG(`${e.name} — 파라미터 백업·작동 확인, 작업 보고서 작성`,'mtas');
  if(m.loto)yield* lotoRemove(e,j,false);eDone=true})();
 yield* until(()=>eDone,99999);
 e.task=(function*(){const vp=S.freeV(m.work(f).stand.clone().add(V(1.3,0,1.3)));yield* go(e,vp);face(e,m.top());while(!j.released)yield;
  LOG(`${e.name} — 시운전 입회 확인, 서비스 보고서(조치내역·교체부품) 보전반장 서명`,'mtas');yield* sleep(2);
  yield* go(e,V(-1.2,0,36.4));e.root.visible=false;LOG(`${f.vName} 기사 퇴장 — 서비스 차량 출발`,'mtas');
  TK.push((function*(){yield* sleep(1);yield* drive(van,[V(-2.6,0,43.6)],6);{const B=S.SITE&&S.SITE.barriers&&S.SITE.barriers.find(x=>x.name==='정문');let w=0;while(B&&B.ang<1.2&&w<8){w+=G.dt;yield}}yield* drive(van,[V(-2.6,0,45.5),V(-3.6,0,48.4),V(-8,0,49.6),V(-140,0,49.6)],10);van.visible=false})())})();
 j.phase='work'}
let LAP=null;function getLaptop(){return LAP||(LAP=mkLaptop())}

// ================= 무작위 고장 =================
function rateFor(id){const h=MT.health[id];return .35+2.4*Math.pow(1-h/100,1.5)}
const BASE=3.2/(7*960);
function autoFault(dt){if(!MT.auto||!S.working()||G.ev||G.fire||G.stop)return;if(ACT.length>=2)return;
 for(const m of MLIST){if(ACT.some(j=>j.m===m))continue;
  if(m.kind==='fk'&&(F.load||F.override||!F.driverIn))continue;if(m.kind==='crane'&&!craneIdle())continue;
  if(R()<dt*BASE*rateFor(m.id)){fault(m.id);return}}}

// ================= 매 프레임 =================
let lastT=performance.now(),lastDay=G.day;
function tick(){const now=performance.now();const rdt=Math.min(.1,(now-lastT)/1000);if(rdt<=0)return;lastT=now;const dt=G.dt;
 if(G.day!==lastDay){lastDay=G.day;MT.today={d:G.day,n:0,down:0}}
 // 상태 감소(가동 중)
 if(S.working())for(const m of MLIST){if(!stopped(m.id))MT.health[m.id]=Math.max(5,MT.health[m.id]-dt*(m.kind==='crane'?.018:.03))}
 // 크레인·로봇 정지 판정
 if(d2(S.hookT,hkLast)<1e-4&&Math.abs(S.hookT.y-hkLast.y)<1e-4)hkStill+=dt;else hkStill=0;hkLast.copy(S.hookT);
 if(rT){const c=[rT.rotation.y,rA.rotation.z,rB.rotation.z];if(Math.abs(c[0]-robLast[0])+Math.abs(c[1]-robLast[1])+Math.abs(c[2]-robLast[2])<1e-5)robStill+=dt;else robStill=0;robLast=c}
 // 정지 유지
 for(const j of ACT){if(!j.stopped)continue;if(j.m.kind==='press'||j.m.kind==='s2line')j.m.hold();
  if(j.m.kind==='robot'){for(const c of S.convParts){if(c.x>=S.CONV_END-.05){c.x=S.CONV_END-.3;c.o.position.x=c.x}}}}
 for(let i=TK.length-1;i>=0;i--){if(TK[i].next().done)TK.splice(i,1)}
 for(const j of ACT){if(j.gen){if(j.gen.next().done)j.gen=null}}
 autoFault(dt);
 // 경광등·상태표
 const blink=Math.sin(now/1000*10)>0;
 for(const m of MLIST){if(!m.beacon)continue;const j=ACT.find(j=>j.m===m);const on=j&&j.stopped&&!j.lotoOn&&blink;m.beacon.emissive.set(on?'#ff1010':(j&&j.lotoOn?'#000':'#000'));m.beacon.color.set(on?'#ff3030':j&&j.stopped?'#7a1a1a':'#5a1010')}
 for(const j of ACT){const k=j.kit;if(!k)continue;const tt=tagText(j);if(tt){setSprite(k.sp,tt[0],tt[1]);const p=j.m.top();k.sp.position.set(p.x,p.y+.9,p.z);k.sp.visible=j.phase!=='done'}else k.sp.visible=false}
 // 리프트 끌기
 for(const j of ACT){if(j.liftBy){const p=j.liftBy,fw=V(Math.sin(p.root.rotation.y),0,Math.cos(p.root.rotation.y));const tg=p.root.position.clone().addScaledVector(fw,1.15);LIFT.g.position.lerp(V(tg.x,0,tg.z),Math.min(1,rdt*8));LIFT.g.rotation.y=p.root.rotation.y}}
 for(const p of TECH){if(p._mtR&&(p.override||p.task))hideProps(p)}
 if(FRN++%15===0)updChip()}
let FRN=0;
function updChip(){const a=ACT.filter(j=>j.stopped||j.phase!=='done');let h='';
 if(a.length)h=a.map(j=>`<b>⚙ ${j.m.name}</b> ${j.f.n} · ${({wait:'정지',report:'보고',call:'호출',loto:'LOTO',work:'수리중',vendor:'AS 대기',as:'AS 작업',test:'시운전',done:'정리'})[j.phase]||''} ${Math.max(0,Math.round(((j.day!==G.day?1440:0)+G.t-(j.tStop||j.t0))))}분`).join('<br>');
 else h='<span class="ok">⚙ 설비 정상 가동</span>';
 h+=`<br><span class="w">오늘 고장 ${MT.today.n}건 · 정지 ${MT.today.down}분</span>`;if(chip._h!==h){chip._h=h;chip.innerHTML=h}
 if(HUDP){if(a.length>(updChip.n||0)){const j=a[a.length-1];HUD.toast('⚙ '+j.m.name+' 고장 — '+j.f.n,'warn',3600)}updChip.n=a.length}}
if(HUDP)HUD.panel('maint',{title:'설비',icon:'⚙',order:10,badge:()=>{const n=ACT.filter(j=>j.stopped||j.phase!=='done').length;return n?{text:String(n),level:'',pulse:ACT.some(j=>j.stopped&&j.phase==='wait')}:null},
 render:()=>'<div class="mtx">'+chip.innerHTML+'</div>'+(MT.rec.length?'<div class="hsec">최근 작업일지</div><ul class="hlist">'+MT.rec.slice(0,5).map(r=>`<li><b>${r.d}일 ${r.t0}</b> ${r.m} ${r.sym}<div class="hmuted">원인: ${r.cause} · 조치: ${r.fix} · 정지 ${r.down}분</div></li>`).join('')+'</ul>':'<p class="hmuted">아직 작업일지가 없어요.</p>')});
{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);try{tick()}catch(e){if(!tick._e){tick._e=1;console.warn('maint',e)}}}}

// ================= 저장 =================
function hookSave(){const SV=window.SAVE;if(!SV||!SV.register)return false;
 SV.register('maint',()=>({h:MT.health,pm:MT.pmDay,rec:MT.rec.slice(0,30),td:MT.today}),v=>{if(!v)return;if(v.h)for(const k in v.h)if(k in MT.health)MT.health[k]=v.h[k];if(v.pm)Object.assign(MT.pmDay,v.pm);if(Array.isArray(v.rec))MT.rec=v.rec;if(v.td&&v.td.d===G.day)MT.today=v.td});return true}
if(!hookSave()){let n=0;const iv=setInterval(()=>{if(hookSave()||++n>40)clearInterval(iv)},500)}
MT.fault=fault;MT.TECH=TECH;MT.ROOM=ROOM;MT.forceRoutine=(i,k)=>{const p=TECH[i];if(p){p._mtForce=k;p._mtRest=0}};/* 시험용: __maint.forceRoutine(1,'lube') */MT.ENG=ENG;MT.LIFT=LIFT;
updChip();
}
})();
