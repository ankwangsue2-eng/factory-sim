// 하루 마감 (closing.js) — production.js 다음에 불러옴
// 16:00 퇴근 시작: 각자 자리 5S(비질·공구 제자리·스크랩은 통에) → 일반 작업자는 평소대로 퇴근(life.js)
// 마감 당번(반장 + 날마다 바뀌는 작업자 1명):
//   작업자: 전기 코너(남쪽 벽 안쪽)에서 ① 메인 분전반 생산설비 전원 OFF → ② 공기압축기 OFF → ③ 조명 A→B→C→D 구역 차례로 소등 → ④ 입출고장 셔터 내림 → 밖으로
//   반장: 최종 퇴실자 점검 순회(프레스·조립·포장·지게차·전기 코너) → ⑤ 출입구 셔터 내리고 잠금 → ⑥ 경비실에 열쇠 반납 → 버스
//   경비원: 버스가 떠난 뒤(16:44~) 정문 자바라 문 닫고 자물쇠 → 경비실
// life.js 저녁 시간(16:44에 남은 작업자는 버스에 탄 것으로 처리, 16:50 밤) 안에 끝나게 짬. 늦으면 16:43에 남은 항목을 반장이 마저 처리한 것으로 기록.
// 아침 05:55 이후: 경비원이 정문·셔터 열고 조명 켬.
(function(){
const boot=()=>{const S=window.SIM;if(!S||!S.W||S.W.length<13||!S.gridP||!S.presses||!S.presses[0]||!S.stations||!S.OFF||S.OFF.length<5||!S.SITE||!S.SITE.guard){setTimeout(boot,400);return}try{init(S)}catch(e){console.warn('closing init',e)}};boot();
function init(S){
const {THREE,V,G,W}=S;const scene=S.scene;const PI=Math.PI;
const T=(h,m)=>h*60+m;const fmt=t=>String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const LOG=(t,c)=>S.log(t,c||'flow');
const MS=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.1},o||{}));
function bx(w,h,d,mat,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof mat==='string'?MS(mat):mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(p||scene).add(m);return m}
function cy(r,h,mat,x,y,z,p,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||14),typeof mat==='string'?MS(mat):mat);m.position.set(x,y,z);m.castShadow=true;(p||scene).add(m);return m}
function tex(w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function plate(txt,w,h,bg,fg,x,y,z,ry,p){const t=tex(Math.round(256*w/h),256,(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.fillStyle=fg;c.font=`900 ${H2*.62}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W2/2,H2/2+6)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry||0;(p||scene).add(m);return m}
const lampM=on=>new THREE.MeshStandardMaterial({color:on?'#4caf50':'#e53935',emissive:on?'#2e7d32':'#b71c1c',emissiveIntensity:.9});

// ================= 상태 =================
const ITEMS=[['5s','각자 자리 5S (비질·공구 제자리·스크랩 통에)'],['round','최종 퇴실자 점검 순회 (반장)'],['power','메인 분전반 — 생산설비 주전원 OFF'],['comp','공기압축기 정지·드레인'],
 ['lights','조명 구역별 소등 A→B→C→D'],['shutDock','입출고장 셔터 내림'],['shutEnt','출입구 셔터 내림·잠금'],['key','경비실에 열쇠 반납'],['gate','경비원 정문 잠금']];
const CL={day:-1,done:{},by:{},lit:[1,1,1,1],sh:{dock:0,ent:0},gate:0,closed:false,crew:null,aborted:false,openDay:-1};
const mark=(k,who)=>{if(CL.done[k]==null){CL.done[k]=G.t;if(who)CL.by[k]=who}};
const crisis=()=>!!(G.fire||G.ev);

// ================= 전기 코너 (남쪽 벽 안쪽 x 8.4~15.2) =================
const EZ=22.6;// 벽 안쪽 면
// 공기압축기(패키지형) + 공기탱크
const comp=new THREE.Group();comp.position.set(9.3,0,EZ-.5);scene.add(comp);
{bx(1.5,.12,.86,'#455a64',0,.06,0,comp);const body=bx(1.46,.9,.8,'#1565c0',0,.57,0,comp);comp.userData.body=body;bx(1.47,.04,.81,'#0d47a1',0,1.0,0,comp);
 for(let i=0;i<6;i++)bx(.02,.5,.01,'#0d3c7a',-.55+i*.22,.6,-.405,comp);
 plate('공기압축기',.9,.16,'#ffffff','#0d47a1',.1,.88,-.41,PI,comp);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),lampM(true));lamp.position.set(-.58,.86,-.42);comp.add(lamp);comp.userData.lamp=lamp}
const tank=new THREE.Group();tank.position.set(10.62,0,EZ-.42);scene.add(tank);
{cy(.3,1.35,MS('#b0bec5',{metalness:.5,roughness:.35}),0,.78,0,tank);cy(.31,.06,'#78909c',0,.1,0,tank);const g=cy(.07,.03,'#fafafa',0,1.15,-.31,tank);g.rotation.x=PI/2;
 const pipe=cy(.025,1.5,'#90a4ae',-.66,1.2,0,tank);pipe.rotation.z=PI/2;plate('공기탱크',.42,.1,'#fff','#37474f',0,.6,-.31,PI,tank)}
// 메인 분전반
const mcc=new THREE.Group();mcc.position.set(12.05,0,EZ-.26);scene.add(mcc);
{bx(1.6,2.0,.5,'#cfd8dc',0,1.0,0,mcc);bx(.02,1.9,.01,'#90a4ae',0,1.0,-.255,mcc);bx(1.6,.08,.52,'#90a4ae',0,.04,0,mcc);
 plate('메인 분전반',1.0,.18,'#263238','#fff',0,1.82,-.256,PI,mcc);plate('생산설비 주전원',.7,.12,'#ffeb3b','#111',.4,1.45,-.256,PI,mcc);
 const hb=cy(.09,.06,'#424242',.4,1.2,-.27,mcc);hb.rotation.x=PI/2;const h=bx(.05,.22,.04,'#d32f2f',.4,1.2,-.3,mcc);mcc.userData.handle=h;
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),lampM(true));lamp.position.set(-.35,1.45,-.27);mcc.add(lamp);mcc.userData.lamp=lamp;
 plate('⚠ 고압 위험',.5,.1,'#ffeb3b','#111',-.35,1.15,-.256,PI,mcc)}
// 조명 분전반(구역 A~D 차단기·표시등)
const lpan=new THREE.Group();lpan.position.set(13.65,0,EZ-.12);scene.add(lpan);
const SECN=['A 프레스·북서','B 조립·포장·북동','C 휴게·남서','D 창고·출입·남동'];const LT=[];
{bx(.95,1.15,.22,'#eceff1',0,1.35,0,lpan);plate('조명 분전반',.7,.13,'#263238','#fff',0,1.82,-.112,PI,lpan);
 for(let i=0;i<4;i++){const x=-.33+i*.22;const t=bx(.06,.14,.05,'#37474f',x,1.35,-.13,lpan);const l=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),lampM(true));l.position.set(x,1.58,-.12);lpan.add(l);
  plate('ABCD'[i],.08,.08,'#fff','#111',x,1.15,-.112,PI,lpan);LT.push({t,l})}}
// 입출고장 셔터 스위치
const dsw=new THREE.Group();dsw.position.set(15.05,0,EZ-.07);scene.add(dsw);
{bx(.26,.4,.12,'#fbc02d',0,1.3,0,dsw);['#2e7d32','#d32f2f','#1565c0'].forEach((c,i)=>{const b=cy(.035,.03,c,0,1.42-i*.11,-.065,dsw,10);b.rotation.x=PI/2});plate('셔터',.2,.06,'#fff','#111',0,1.56,-.061,PI,dsw)}
// 걷기 격자에 막음(사람이 압축기·분전반을 뚫지 않게) — 시설 격자 처리가 끝난 뒤
{const OBS=[[8.5,EZ-.95,11.0,EZ],[11.2,EZ-.55,12.9,EZ]];
 const stamp=()=>{const g=S.gridP;if(!g||(window.FAC&&!window.FAC.navReady))return false;const GW=window.NAVG.GW,GH=g.length/GW|0,GX0=window.NAVG.GX0,GZ0=-27,CS=.5,INF=.3;
  for(const r of OBS)for(let j=0;j<GH;j++){const z=GZ0+j*CS;if(z<=r[1]-INF||z>=r[3]+INF)continue;for(let i=0;i<GW;i++){const x=GX0+i*CS;if(x>r[0]-INF&&x<r[2]+INF)g[j*GW+i]=1}}return true};
 if(!stamp()){const iv=setInterval(()=>{if(stamp())clearInterval(iv)},400)}
 (function reg(){const F=window.FAC;if(!F||!F.obstacles){setTimeout(reg,500);return}OBS.forEach(r=>F.obstacles.push(r.slice()))})()/* 2026-12-10: 사람 충돌(crowd.js)도 알게 — 길찾기 격자에만 찍혀 있었음 */}
const SPOT={mcc:V(12.05,0,21.0),comp:V(9.3,0,20.9),lpan:V(13.65,0,21.45),dsw:V(15.05,0,21.6),outside:V(-2.6,0,25.6),key:V(-7.15,0,24.35)};

// ================= 천장 조명(구역 A~D) =================
const SECM=[0,1,2,3].map(()=>new THREE.MeshStandardMaterial({color:'#e0e0e0',emissive:'#fff4d6',emissiveIntensity:1,roughness:.4}));
const secOf=(x,z)=>(x<0?0:1)+(z<3?0:2);
{const rodM=MS('#757575');const geo=new THREE.BoxGeometry(1.3,.08,.34);const rodG=new THREE.CylinderGeometry(.012,.012,.5,4);
 for(const x of [-27,-17,17,27])for(const z of [-15,-4,7,16]){const m=new THREE.Mesh(geo,SECM[secOf(x,z)]);m.position.set(x,7.95,z);scene.add(m);const r=new THREE.Mesh(rodG,rodM);r.position.set(x,8.22,z);scene.add(r)}}
// 본체(index)의 밤 조명 4개·북쪽 벽 등 5개를 찾아 구역에 묶음(본체가 매 프레임 켜고 끄면 그 뒤에 덮어씀)
const NL=[0,1,2,3].map(()=>[]),LAMPS=[0,1,2,3].map(()=>[]);
scene.children.forEach(o=>{if(o.isPointLight&&Math.abs(o.position.y-7)<.01&&Math.abs(Math.abs(o.position.x)-16)<.01)NL[secOf(o.position.x,o.position.z)].push(o);
 if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===1.4&&Math.abs(o.position.y-7.6)<.01&&Math.abs(o.position.z+22.1)<.01){o.material=o.material.clone();LAMPS[secOf(o.position.x+.01,o.position.z)].push(o)}});
function applyLights(){for(let i=0;i<4;i++){const on=!!CL.lit[i];SECM[i].emissiveIntensity=on?1:0;SECM[i].color.set(on?'#e0e0e0':'#9e9e9e');
  if(!on){NL[i].forEach(l=>l.intensity=0);LAMPS[i].forEach(l=>l.material.emissive.set('#000'))}else if(S.PH()==='퇴근')NL[i].forEach(l=>l.intensity=Math.max(l.intensity,.85));LT[i].l.material=on?LT_ON:LT_OFF;LT[i].t.rotation.x=on?0:.6}}
const LT_ON=lampM(true),LT_OFF=lampM(false);
// 꺼진 구역은 위에서 봐도 어둡게 보이도록 천장 아래 반투명 그늘(서서히 짙어짐)
const SHADE=[0,1,2,3].map(i=>{const x0=i%2?0:-32.4,x1=i%2?32.4:0,z0=i<2?-22.4:3,z1=i<2?3:22.4;const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshBasicMaterial({color:'#05080d',transparent:true,opacity:0,depthWrite:false}));
 m.rotation.x=-PI/2;m.position.set((x0+x1)/2,7.75,(z0+z1)/2);m.renderOrder=5;m.visible=false;scene.add(m);return m});
function shadeStep(rdt){const night=S.PH()==='밤';for(let i=0;i<4;i++){const want=(!CL.lit[i]&&!night)?.38:0;const m=SHADE[i].material;m.opacity+=(want-m.opacity)*Math.min(1,rdt*2.5);SHADE[i].visible=m.opacity>.01}}

// ================= 셔터 =================
function shutter(x0,x1,z,h,name){const w=x1-x0,cx=(x0+x1)/2;const g=new THREE.Group();scene.add(g);
 const slat=tex(64,256,(c,W2,H2)=>{c.fillStyle='#b0b7bd';c.fillRect(0,0,W2,H2);for(let y=0;y<H2;y+=16){c.fillStyle='#8d959c';c.fillRect(0,y,W2,3);c.fillStyle='#cfd5da';c.fillRect(0,y+3,W2,2)}});slat.wrapS=slat.wrapT=THREE.RepeatWrapping;slat.repeat.set(w/1.2,h/.9);
 bx(w+.3,.42,.5,'#90a4ae',cx,h+.21,z,g);[x0-.06,x1+.06].forEach(x=>bx(.1,h,.16,'#78909c',x,h/2,z,g));
 const cur=new THREE.Mesh(new THREE.BoxGeometry(w,1,.06),new THREE.MeshStandardMaterial({map:slat,roughness:.55,metalness:.35}));cur.position.set(cx,h,z);cur.scale.y=.001;cur.visible=false;cur.castShadow=true;g.add(cur);
 const bar=bx(w,.08,.1,'#546e7a',cx,h,z,g);bar.visible=false;const lock=bx(.12,.14,.06,'#fbc02d',x0+.7,.12,z+.08,g);lock.visible=false;
 const S2={name,x0,x1,z,h,k:0,tgt:0,cur,bar,lock,locked:false};S2.set=k=>{S2.k=k;const H=Math.max(.001,k*h);cur.scale.y=H;cur.position.y=h-H/2;cur.visible=k>.002;bar.visible=k>.002;bar.position.y=h-H+.04;lock.visible=S2.locked&&k>.98};return S2}
const SH={dock:shutter(16.1,23.9,23.5,3.0,'입출고장 셔터'),ent:shutter(-7.9,7.9,23.0,3.2,'출입구 셔터')};
// 출입구 셔터 키 스위치(식당 동쪽 벽 바깥)
{const g=new THREE.Group();g.position.set(-7.93,0,24.35);g.rotation.y=PI/2;scene.add(g);bx(.2,.3,.08,'#9e9e9e',0,1.25,0,g);cy(.04,.03,'#fbc02d',0,1.28,.05,g,10).rotation.x=PI/2;plate('셔터 키',.18,.05,'#fff','#111',0,1.45,.041,0,g)}

// ================= 정문 자바라 문(접이식) =================
function folding(fx,ox,z){// fx: 접혀 있는 끝(기둥 쪽) x, ox: 펼쳤을 때 끝 x
 const n=12,root=new THREE.Mesh(new THREE.BoxGeometry(.12,.1,.12),MS('#616161'));root.position.set(fx,.05,z);scene.add(root);// Mesh 뿌리(차량 감사 도구가 움직이는 차로 세지 않게)
 const bars=[],m=MS('#9e9e9e',{metalness:.6,roughness:.4});for(let i=0;i<n;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.05,1.55,.05),m);b.position.y=.8;root.add(b);bars.push(b)}
 const rails=[.12,1.5].map(y=>{const r=new THREE.Mesh(new THREE.BoxGeometry(1,.05,.04),m);r.position.y=y;root.add(r);return r});
 const xs=[];for(let i=0;i<n-1;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(1,.035,.03),m);root.add(a);xs.push(a)}
 const lock=new THREE.Mesh(new THREE.BoxGeometry(.1,.13,.06),MS('#fbc02d'));lock.position.y=1.0;lock.visible=false;root.add(lock);
 const F={k:0,tgt:0,locked:false,set(k){F.k=k;const L=(ox-fx)*k,sp=Math.max(.06,Math.abs(L)/(n-1))*Math.sign(ox-fx||1);
  bars.forEach((b,i)=>b.position.x=i*sp);rails.forEach(r=>{r.scale.x=Math.max(.06,Math.abs(sp*(n-1)));r.position.x=sp*(n-1)/2});
  xs.forEach((a,i)=>{a.position.set(sp*(i+.5),.8,0);const d=Math.hypot(sp,1.3);a.scale.x=d;a.rotation.z=(i%2?1:-1)*Math.atan2(1.3,Math.abs(sp))});lock.position.x=sp*(n-1);lock.visible=F.locked&&k>.98}};F.set(0);return F}
const GATE=[folding(-5.95,-.06,45.72),folding(6.0,.06,45.72)];

// ================= 소품 =================
function broom(){const g=new THREE.Group();const h=cy(.018,1.25,'#8d6e63',0,0,0,g,6);h.rotation.x=.55;h.position.set(0,-.2,.18);const hd=bx(.42,.06,.1,'#455a64',0,-.74,.48,g);bx(.4,.08,.04,'#fbc02d',0,-.79,.48,g);return g}
function toolbox(){const g=new THREE.Group();bx(.42,.18,.2,'#c62828',0,.09,0,g);bx(.3,.03,.03,'#212121',0,.21,0,g);return g}
const SCR=S.presses.map(()=>[]);const scrM=MS('#9ea7ad',{metalness:.7,roughness:.35});
function spill(){SCR.forEach((a,i)=>{a.forEach(o=>scene.remove(o));a.length=0;const sp=S.presses[i].spot;for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.16,.015,.08),scrM);m.position.set(sp.x+.6+Math.random()*.9,.02,sp.z-.5+Math.random()*1.2);m.rotation.y=Math.random()*3;scene.add(m);a.push(m)}})}
const TB=[];// 작업대에 올려 둔 공구함(아침에 치움)
const TAGS=[];function tag(w,txt,col,sec){const t=S.floatTag(txt,col||'#1565c0');t.scale.multiplyScalar(.55);scene.add(t);TAGS.push({t,w,s:sec||2.2})}

// ================= 사람 행동 =================
const near=(w,p,r)=>Math.hypot(w.root.position.x-p.x,w.root.position.z-p.z)<r;
function* walkTo(w,p,max){const g=S.walk(w,p);let t=0;while(true){const r=g.next();if(r.done)return true;t+=G.dt;if(t>(max||60)||crisis()){try{g.return()}catch(e){}return false}yield}}
function* sweep(w,n){const b=broom();S.holdItem(w,b);const p0=w.root.position.clone();const ry=w.root.rotation.y;const sx=Math.cos(ry),sz=-Math.sin(ry);
 for(let i=0;i<n;i++){for(const s of [.6,-.6]){const to=p0.clone().add(V(sx*s,0,sz*s));const c=S.cell(to.x,to.z);if(p0.y<2&&!S.free(S.gridP,c[0],c[1]))continue;yield* walkTo(w,to,4);w.root.rotation.y=ry;yield* S.sleep(.35)}}
 if(w.carry===b){w.root.remove(b);w.carry=null}S.play(w,'Idle')}
function* pick(w,sec){S.replay(w,'PickUp');yield* S.sleep(sec||.8);S.play(w,'Idle')}
function* myFiveS(w){const r=w.role;
 if(r==='프레스'&&S.presses[w.idx]){const pr=S.presses[w.idx];const a=SCR[w.idx];if(a.length){const c=a[0].position;yield* walkTo(w,V(c.x-.4,0,c.z),8);S.lookAtP(w,c);yield* sweep(w,1);yield* pick(w,.7);a.forEach(o=>scene.remove(o));a.length=0;
   const pile=new THREE.Group();for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.16,.02,.08),scrM);m.position.set((k%2)*.06-.03,k*.02,0);m.rotation.y=k;pile.add(m)}S.holdItem(w,pile);
   const bin=V(-24.2,0,pr.g.position.z-1.6);yield* walkTo(w,bin,10);S.lookAtP(w,V(-25,0,bin.z));yield* pick(w,.6);if(w.carry===pile){w.root.remove(pile);w.carry=null}}
  else yield* sweep(w,1)}
 else if(r==='조립'&&S.stations[w.idx]){const st=S.stations[w.idx];if(!near(w,st.spot,1.2))yield* walkTo(w,st.spot.clone(),8);S.lookAtP(w,st.bin);yield* pick(w,.7);
  if(!TB[w.idx]){const t=toolbox();t.position.set(st.bin.x-.35,.9,st.bin.z+.05);scene.add(t);TB[w.idx]=t}yield* sweep(w,1)}
 else if(r==='검수'||r==='지게차 유도'){yield* pick(w,.7);yield* sweep(w,1)}
 else yield* sweep(w,2)}
function busyW(w){return !w.root.visible||w.dead||w.absent>0||w.override||w.exempt||w.fixed||w.carry||w._hid||w.role==='지게차 운전'}
function stationOf(w){if(w.role==='프레스'&&S.presses[w.idx])return S.presses[w.idx].spot;if(w.role==='조립'&&S.stations[w.idx])return S.stations[w.idx].spot;if(w.role==='포장')return V(10,0,-6);if(w.role==='검수')return S.REJ&&S.REJ.p||null;return null}
function release(w,spd){if(spd!=null)w.spd=spd;w.exempt=false;w.override=null;w.replan=true;S.play(w,'Idle')}
let fiveLogged=-1;
const FIVE=new Map();// 사람 → 5S 한 날
function tickFiveS(){let n=0;for(const w of W){if(FIVE.get(w)===G.day)continue;if(CL.crew&&w===CL.crew.bj)continue;if(busyW(w))continue;if(w.role==='반장')continue;const sp=stationOf(w);if(sp&&!near(w,sp,4.5))continue;if(!sp&&w.role!=='2층 작업발판')continue;
  FIVE.set(w,G.day);n++;w.exempt=true;w.override=(function*(){try{yield* myFiveS(w)}finally{}w.exempt=false;w.replan=true;S.play(w,'Idle')})()}
 if(n&&fiveLogged!==G.day){fiveLogged=G.day;LOG('작업 끝 10분 전 — 각자 자리 5S 시작: 비질·공구 제자리·바닥 스크랩은 스크랩 통에 (기계 정지 후)');mark('5s')}}

// 당번 고르기: 반장 + 날마다 돌아가며 작업자 1명
const ROT=['프레스','운반','조립','포장','검수','지게차 유도','2층 작업발판'];
function pickCrew(){const ok=w=>w.root.visible&&!w.dead&&!(w.absent>0)&&!w._hid;let bj=W.find(w=>w.role==='반장'&&ok(w));
 const pool=W.filter(w=>ROT.includes(w.role)&&ok(w)&&w!==bj).sort((a,b)=>W.indexOf(a)-W.indexOf(b));if(!pool.length)return null;const wk=pool[G.day%pool.length];
 if(!bj)bj=pool.find(w=>w!==wk)||null;return {wk,bj}}
function* crewWorker(w){const spd0=w.spd;w.spd=1.9;try{// 단계마다 CL.done을 보고 건너뜀 — 중간에 다른 시스템이 끊어도 다시 맡기면 이어서 함
 if(FIVE.get(w)!==G.day&&!busyW2(w)){FIVE.set(w,G.day);yield* myFiveS(w)}
 if(CL.done.power==null){yield* walkTo(w,SPOT.mcc,70);S.lookAtP(w,V(12.05,0,EZ));yield* pick(w,.8);mcc.userData.handle.rotation.z=PI/2;mcc.userData.lamp.material=lampM(false);mark('power',w.name);
  LOG(`마감 당번 ${w.name} — 메인 분전반 생산설비 주전원 OFF (프레스·컨베이어·로봇·크레인)`);tag(w,'주전원 OFF','#c62828');yield* S.sleep(.6)}
 if(CL.done.comp==null){yield* walkTo(w,SPOT.comp,20);S.lookAtP(w,V(9.3,0,EZ));yield* pick(w,.8);mark('comp',w.name);comp.userData.lamp.material=lampM(false);
  LOG(`마감 당번 ${w.name} — 공기압축기 정지, 탱크 드레인 밸브 열어 응축수 빼고 다시 잠금`);tag(w,'컴프레서 OFF','#c62828');yield* S.sleep(.5)}
 if(CL.done.lights==null){yield* walkTo(w,SPOT.lpan,20);S.lookAtP(w,V(13.65,0,EZ));
  for(let i=0;i<4;i++){if(!CL.lit[i])continue;if(crisis())return;
   if(i===3&&truckIn()){LOG(`마감 당번 ${w.name} — 입출고 트럭 작업 중이라 D구역(입출고장 쪽) 조명은 트럭이 나갈 때까지 켜 둠`);while(truckIn()&&G.t<T(16,38)&&!crisis())yield}
   yield* pick(w,.55);CL.lit[i]=0;LOG(`조명 ${SECN[i]} 구역 소등`);yield* S.sleep(1.1)}mark('lights',w.name)}
 if(CL.done.shutDock==null){yield* walkTo(w,SPOT.dsw,20);S.lookAtP(w,V(15.05,0,EZ));if(truckIn()){if(!CL.saidTruck){CL.saidTruck=1;LOG(`입출고 트럭이 아직 있어 입출고장 셔터는 경비원이 트럭 나간 뒤 내림`)}}else{yield* clearUnder(SH.dock,8);yield* pick(w,.5);LOG(`마감 당번 ${w.name} — 입출고장 셔터 내림 (셔터 밑 사람·물건 없는 것 확인)`);
  yield* lower(SH.dock,3.5);mark('shutDock',w.name)}}
 CL.wkStage='out';if(!CL.crew.wkOut){yield* walkTo(w,SPOT.outside,40);CL.crew.wkOut=true;S.lookAtP(w,V(0,0,23));S.play(w,'Idle')}
 let t=0;while(!CL.done.shutEnt&&t<20&&!crisis()){t+=G.dt;yield}
 CL.wkStage='bus';if(window.COMMUTE&&COMMUTE.mode(w)!=='bus'&&(yield* COMMUTE.leave(w))){while(true)yield}/* 자가용·자전거 출퇴근자는 차·자전거로(commute.js) */yield* walkTo(w,S.busStop.clone().add(V(1.2,0,0)),60)/* 저녁 버스: 길 건너 남쪽 정류장 */;S.play(w,'Idle');while(true)yield}finally{w.spd=spd0}}
function busyW2(w){return w.carry||w._hid}
function* crewBoss(w){const spd0=w.spd;w.spd=1.9;try{
 if(CL.done.round==null){if(!CL.roundLog){CL.roundLog=1;LOG(`반장 ${w.name} — 최종 퇴실자 점검 시작 (점검표 들고 순회)`)}
 const RND=[[V(-19.5,0,-5),V(-22,0,-6),'프레스 3대 정지·금형 안전블록 확인'],[V(-2.5,0,-10.2),V(-2,0,-12),'조립 라인·컨베이어 정지, 공구 제자리 · 포장 구역 통로 확보'],
  [S.DRV_OUT?S.DRV_OUT.clone():V(9.8,0,13),S.FK_PARK||V(9,0,9),'지게차 주차·포크 내림·키 회수(운전원 출입문 밖에서 확인), 화기·전열기 확인']];
 for(const [p,lk,txt] of RND){if(crisis())return;if(CL.rk&&CL.rk[txt])continue;yield* walkTo(w,p,40);(CL.rk=CL.rk||{})[txt]=1;S.lookAtP(w,lk);yield* pick(w,.6);tag(w,'점검','#2e7d32',1.6);LOG(`반장 점검 — ${txt}`)}
 mark('round',w.name)}
 if(CL.done.shutEnt==null){
 // 당번 작업자가 셔터 내리고 나올 때까지 출입구 밖에서 기다림
 yield* walkTo(w,SPOT.key,40);S.lookAtP(w,V(-8,0,24.35));S.play(w,'Idle');
 let t=0;while(!((CL.done.shutDock||truckIn())&&(CL.crew.wkOut||!CL.crew.wk.root.visible))&&G.t<T(16,36)&&!crisis()){t+=G.dt;yield}if(crisis())return;
 {let said=false;while(insiders().length&&G.t<T(16,37)&&!crisis()){if(!said){said=true;const n=insiders();LOG(`반장 ${w.name} — 안에 아직 ${n.length}명(${n.slice(0,3).map(o=>o.name||o.role).join('·')}) — 다 나올 때까지 출입구 셔터 대기`)}yield}}
 if(insiders().length){LOG(`반장 ${w.name} — 안에 사람이 남아 출입구 셔터는 경비원이 마지막 순찰 뒤 내림`)}else{yield* clearUnder(SH.ent,8);yield* pick(w,.6);LOG(`반장 ${w.name} — 출입구 셔터 키 스위치로 내림`);yield* lower(SH.ent,3.5);
 yield* walkTo(w,V(-7.0,0,23.95),10);S.lookAtP(w,V(-7.2,0,23));S.replay(w,'PickUp');yield* S.sleep(1);S.play(w,'Idle');SH.ent.locked=true;SH.ent.set(1);mark('shutEnt',w.name);
 LOG(`반장 ${w.name} — 출입구 셔터 바닥 자물쇠 채움 · 키 스위치 잠금`);tag(w,'잠금','#37474f')}}
 const gd=S.SITE.guard;const gp=gd.root.position.clone();const d=V(-1.1,0,-.4);yield* walkTo(w,S.freeV(gp.clone().add(d)),40);S.lookAtP(w,gd.root.position);
 if(!gd.override)S.lookAtP(gd,w.root.position);S.replay(w,'PickUp');yield* S.sleep(.9);S.play(w,'Idle');mark('key',w.name);
 LOG(`반장 ${w.name} — 경비실(박경비)에 공장 열쇠 반납, 최종 퇴실자 점검표 서명 · 마감 시각 ${fmt(G.t)}`);tag(w,'열쇠 반납','#1565c0');
 if(window.COMMUTE&&COMMUTE.mode(w)!=='bus'&&(yield* COMMUTE.leave(w))){while(true)yield}/* 자가용·자전거 출퇴근자는 차·자전거로(commute.js) */yield* walkTo(w,S.busStop.clone().add(V(-1,0,0)),60);S.play(w,'Idle');while(true)yield}finally{w.spd=spd0}}
const truckIn=()=>S.TR&&S.TR.state&&S.TR.state!=='away';
// 공장 안(1층·2층)에 남은 사람(당번·경비원 빼고)
function insiders(){const ex=new Set([CL.crew&&CL.crew.wk,CL.crew&&CL.crew.bj,S.SITE.guard]);return [...W,...S.OFF,...S.extras].filter(o=>!ex.has(o)&&!o.fixed&&o.role!=='지게차 운전'&&o.root.visible&&o.root.parent===scene&&!o.dead&&Math.abs(o.root.position.x)<32.4&&o.root.position.z>-22.4&&o.root.position.z<22.4)}
function* clearUnder(sh,max){let t=0,said=false;const busy=()=>[...W,...S.OFF,...S.extras].some(o=>o.root.visible&&o.root.parent===scene&&Math.abs(o.root.position.z-sh.z)<.9&&o.root.position.x>sh.x0-.3&&o.root.position.x<sh.x1+.3&&o.root.position.y<2);
 while(busy()&&(t<max||G.t<T(16,41))&&!crisis()){t+=G.dt;if(t>3&&!said){said=true;LOG(`${sh.name} 밑에 사람이 있어 지나갈 때까지 기다림`)}yield}}
function* lower(sh,sec){sh.tgt=1;let a=0;const k0=sh.k;while(a<sec){a+=G.dt;sh.set(Math.min(1,k0+(1-k0)*a/sec));yield}sh.set(1)}
function* guardLock(gd){const sp0=gd.spd;gd.spd=1.8;try{
 {const gateBusy=()=>[...W,...S.OFF,...S.extras].some(o=>o!==gd&&o.root.visible&&o.root.parent===scene&&Math.abs(o.root.position.z-45.7)<1.4&&o.root.position.x>-6.5&&o.root.position.x<6.8);let wt=0;while(gateBusy()&&wt<90){wt+=G.dt;yield}}/* 문 앞 사람이 지나갈 때까지(최대 90초) */const PTS={w:V(-5.5,0,45.05),m:V(-.45,0,45.05),e:V(5.5,0,45.05),m2:V(.45,0,45.05),back:V(5.85,0,42.86)};
 S.play(gd,'Idle');yield* walkTo(gd,PTS.w,30);S.lookAtP(gd,V(-6,0,45.7));yield* pick(gd,.5);
 {const g=S.walk(gd,PTS.m);while(true){const r=g.next();GATE[0].set(Math.max(GATE[0].k,Math.min(1,(-5.5-gd.root.position.x)/(-5.5+.45))));if(r.done)break;yield}GATE[0].set(1)}
 yield* walkTo(gd,PTS.e,30);S.lookAtP(gd,V(6,0,45.7));yield* pick(gd,.5);
 {const g=S.walk(gd,PTS.m2);while(true){const r=g.next();GATE[1].set(Math.max(GATE[1].k,Math.min(1,(5.5-gd.root.position.x)/(5.5-.45))));if(r.done)break;yield}GATE[1].set(1)}
 S.lookAtP(gd,V(0,0,45.72));S.replay(gd,'PickUp');yield* S.sleep(1);GATE.forEach(f=>{f.locked=true;f.set(1)});CL.gate=1;mark('gate','박경비');
 LOG('경비원 박경비 — 퇴근 버스 확인 후 정문 자바라 문 닫고 자물쇠 채움 · 야간 순찰 기록 시작');yield* walkTo(gd,PTS.back,30);S.play(gd,'Idle')}finally{gd.spd=sp0}}

// ================= 진행 =================
const finishNow=why=>{const left=[];
 if(!CL.done.power){mcc.userData.handle.rotation.z=PI/2;mcc.userData.lamp.material=lampM(false);mark('power');left.push('주전원')}
 if(!CL.done.comp){comp.userData.lamp.material=lampM(false);mark('comp');left.push('컴프레서')}
 if(!CL.done.lights){CL.lit=[0,0,0,0];mark('lights');left.push('조명')}
 const night=S.PH()==='밤',inside=insiders().length>0;/* 밤에도 안에 사람이 있으면 셔터 안 내림(밤도 낮 빠르기 — 아직 걸어 나가는 사람이 있음) */
 if(!CL.done.shutDock&&!inside&&(night||!truckIn())){SH.dock.tgt=1;CL.shut=true;mark('shutDock');left.push('입출고장 셔터')}
 if(!CL.done.shutEnt&&!inside){SH.ent.locked=true;SH.ent.tgt=1;CL.shut=true;mark('shutEnt');left.push('출입구 셔터')}/* 셔터는 천천히 내려옴(아래 loop) */
 if(!CL.done.key){mark('key');left.push('열쇠 반납')}
 if(left.length)LOG(`${why} — 남은 마감 항목(${left.join('·')}) 마저 처리`)};
function resetDay(){CL.day=G.day;CL.nfin=0;CL.done={};CL.by={};CL.crew=null;CL.aborted=false;CL.started=false;CL.guardGo=false;CL.rk={};CL.roundLog=0;CL.saidTruck=0;CL.wkStage='';CL.gens=null;CL.pend=null}
function openUp(log){CL.lit=[1,1,1,1];CL.closed=false;SH.dock.locked=SH.ent.locked=false;SH.dock.tgt=SH.ent.tgt=0;GATE.forEach(f=>{f.locked=false;f.tgt=0});CL.anim=true;
 mcc.userData.handle.rotation.z=0;mcc.userData.lamp.material=lampM(true);comp.userData.lamp.material=lampM(true);TB.forEach((t,i)=>{if(t){scene.remove(t);TB[i]=null}});
 CL.openDay=G.day;if(log)LOG('경비원 박경비 — 아침 개방: 정문 자바라 문 열고 출입구·입출고장 셔터 올림, 조명 켬')}
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const rdt=Math.min((now-last)/1000,.1);last=now;try{
 const t=G.t,ph=S.PH();
 if(CL.day!==G.day&&ph!=='밤')resetDay();
 // 아침 개방
 if((CL.closed||CL.gate||SH.ent.k>0||SH.dock.k>0)&&CL.openDay!==G.day&&t>=T(5,55)&&t<T(12,0))openUp(true);
 // 셔터·문 아침 움직임(실시간)
 if(CL.anim){let mv=false;for(const s of [SH.dock,SH.ent])if(s.k>s.tgt){s.set(Math.max(s.tgt,s.k-rdt*.5));mv=true}GATE.forEach(f=>{if(f.k>f.tgt){f.set(Math.max(f.tgt,f.k-rdt*.6));mv=true}});if(!mv){CL.anim=false;CL.gate=0}}
 if(!G.closedToday&&CL.day===G.day){
  if(!CL.crew&&t>=T(15,50)&&t<T(16,30)&&!crisis()){CL.crew=pickCrew();if(CL.crew)LOG(`오늘 마감 당번 — 반장 ${CL.crew.bj?CL.crew.bj.name:'(없음)'} · ${CL.crew.wk.name}(${CL.crew.wk.role})`);spill()}
  if(CL.crew&&t>=T(15,52)&&t<T(15,59.5)&&!crisis())tickFiveS();
  if(CL.crew&&!CL.started&&ph==='퇴근'&&t<T(16,30)&&!crisis()){CL.started=true;mark('5s');const {wk,bj}=CL.crew;
   CL.pend=[[wk,crewWorker(wk)]];if(bj)CL.pend.push([bj,crewBoss(bj)])}
  // 당번에게 일 주기: 다른 일(override) 중이면 끝날 때까지 기다리다 16:04가 되면 끊고 맡김
  if(CL.pend&&CL.pend.length&&!crisis())for(let i=CL.pend.length-1;i>=0;i--){const [w,gen]=CL.pend[i];if(!w.root.visible||w.dead){CL.pend.splice(i,1);continue}
   if(!w.override||t>=T(16,4)){if(w.override){try{w.override.return()}catch(e){}}w.exempt=true;w.override=gen;CL.gens=CL.gens||new Map();CL.gens.set(w,gen);CL.pend.splice(i,1)}}
  // 당번 일을 다른 시스템이 끊었으면(override 바뀜/없어짐) 남은 단계부터 다시 맡김
  if(CL.started&&!crisis()&&!CL.aborted&&t<T(16,43.5)&&CL.gens&&(!CL.pend||!CL.pend.length)){CL.wd=(CL.wd||0)+(G.dt||0);if(CL.wd>1){CL.wd=0;const {wk,bj}=CL.crew;
   for(const [w,mk] of [[wk,crewWorker],[bj,crewBoss]]){if(!w||!w.root.visible||w.dead)continue;const g=CL.gens.get(w);if(g&&w.override===g)continue;if(w===bj&&CL.done.key!=null)continue;if(w===wk&&CL.wkStage==='bus')continue;
    if(w.override&&w.override!==g)continue;const ng=mk(w);w.exempt=true;w.override=ng;CL.gens.set(w,ng)}}}
  if(CL.started&&crisis()&&!CL.aborted){CL.aborted=true;CL.pend=[];if(CL.gens)for(const [w,g] of CL.gens)if(w.override===g)release(w);LOG('사고·화재 대응으로 마감 절차 중단','bad')}
  if(CL.started&&t>=T(16,43.8)&&!CL.done.key&&!crisis())finishNow(CL.aborted?'사고 대응으로 늦어진 마감':'반장');
  // 경비원 정문 잠금(버스 떠난 뒤)
  if(CL.started&&!CL.guardGo&&t>=T(16,38)&&CL.done.key&&!crisis()&&!CL.gate){const gd=S.SITE.guard;CL.guardGo=true;if(gd.override){try{gd.override.return()}catch(e){}}const gen=guardLock(gd);gd.override=gen;CL.ggen=gen}
  // 밤(2026-12-10 — 밤도 낮 빠르기): 남은 마감 항목은 경비원 마지막 순찰로 — 셔터는 안에 사람이 없을 때 천천히 내리고, 정문은 경비원이 걸어가 닫음(guardLock).
  // 18:30(S.EVE.HARD)까지 못 끝나면 마지막 안전장치로 잠금
  if(ph==='밤'&&t>T(16,0)&&!CL.closed&&!crisis()){CL.nT=(CL.nT||0)+G.dt;if(!CL.nfin||CL.nT>1){CL.nT=0;finishNow(CL.nfin?'경비원 야간 순찰':CL.started?'경비원 마지막 순찰':'경비원 야간 확인');CL.nfin=1}
   const gd=S.SITE.guard;if(!CL.gate&&!CL.guardGo&&gd&&!gd.override&&!gd.sleeping){CL.guardGo=true;const gen=guardLock(gd);gd.override=gen;CL.ggen=gen}
   const late=S.eveAfter?S.eveAfter(S.EVE.HARD):true;
   if((CL.gate&&CL.done.shutEnt!=null&&CL.done.shutDock!=null)||late){if(!CL.gate){GATE.forEach(f=>{f.locked=true;f.set(1)});CL.gate=1;mark('gate','박경비');LOG('경비원 박경비 — 정문 자바라 문 잠금')}
    if(CL.done.shutEnt==null){SH.ent.locked=true;SH.ent.set(1);mark('shutEnt')}if(CL.done.shutDock==null){SH.dock.set(1);mark('shutDock')}CL.closed=true;CL.openDay=-1}}}
 // 셔터 내려옴(약 8초, 시뮬 시간)
 if(CL.shut){let mv=false;for(const sh of [SH.dock,SH.ent])if(sh.tgt===1&&sh.k<1){sh.set(Math.min(1,sh.k+(G.dt||0)/8));mv=true}if(!mv)CL.shut=false}
 // 걷는 동안 압축기 진동(가동 중)
 if(!CL.done.comp&&ph!=='밤'){const b=comp.userData.body;b.position.x=Math.sin(now*.09)*.004}
 applyLights();shadeStep(rdt);
 for(let i=TAGS.length-1;i>=0;i--){const c=TAGS[i];c.s-=G.dt||rdt;const p=c.w.root.position;c.t.position.set(p.x,p.y+2.3,p.z);if(c.s<=0||!c.w.root.visible){scene.remove(c.t);c.t.material.map&&c.t.material.map.dispose();c.t.material.dispose();TAGS.splice(i,1)}}
 }catch(e){console.warn('closing',e)}}
requestAnimationFrame(loop);

// ================= 화면(HUD) =================
function html(){const rows=ITEMS.map(([k,txt])=>{const d=CL.done[k];return `<div style="display:flex;gap:8px;padding:5px 0;border-bottom:1px solid #ffffff14"><span style="width:18px;color:${d!=null?'#81c784':'#78909c'}">${d!=null?'✓':'○'}</span><span style="flex:1">${txt}${CL.by[k]?` <small style="color:#90a4ae">· ${CL.by[k]}</small>`:''}</span><span style="color:#90a4ae;font-variant-numeric:tabular-nums">${d!=null?fmt(d):''}</span></div>`}).join('');
 const crew=CL.crew?`<div style="margin:2px 0 8px;color:#cfd8dc">오늘 당번: 반장 ${CL.crew.bj?CL.crew.bj.name:'-'} · ${CL.crew.wk.name}(${CL.crew.wk.role})</div>`:'<div style="margin:2px 0 8px;color:#90a4ae">15:50에 당번(반장 + 돌아가며 작업자 1명)을 정합니다.</div>';
 const lit=`<div style="margin-top:8px;color:#cfd8dc">조명 ${SECN.map((n,i)=>`<b style="color:${CL.lit[i]?'#ffe082':'#546e7a'}">${'ABCD'[i]}</b>`).join(' ')} · 셔터 ${SH.dock.k>.98?'입출고장 닫힘':'입출고장 열림'} / ${SH.ent.k>.98?'출입구 닫힘':'출입구 열림'} · 정문 ${CL.gate?'잠김':'열림'}</div>`;
 return `<div style="font-size:13px;line-height:1.35">${crew}${rows}${lit}<div style="margin-top:8px;color:#90a4ae">순서: 주전원 → 컴프레서 → 조명(구역별) → 셔터 → 문 잠금 → 열쇠 반납 → 경비원 정문 잠금</div></div>`}
const regHud=()=>{if(!(window.HUD&&HUD.panel))return false;HUD.panel('closing',{title:'하루 마감',icon:'🔒',order:28,render:html,badge:()=>{if(!CL.started||CL.done.gate!=null)return null;const n=ITEMS.filter(([k])=>CL.done[k]!=null).length;return {text:n+'/'+ITEMS.length,level:'info'}}});return true};
if(!regHud()){const iv=setInterval(()=>{if(regHud())clearInterval(iv)},500)}

// ================= 저장 =================
const sget=()=>({day:CL.day,done:CL.done,by:CL.by,lit:CL.lit,dock:SH.dock.k,ent:SH.ent.k,entL:SH.ent.locked,gate:CL.gate,closed:CL.closed,openDay:CL.openDay,started:!!CL.started});
const sset=v=>{if(!v||typeof v!=='object')return;try{CL.day=v.day;CL.done=v.done||{};CL.by=v.by||{};CL.lit=Array.isArray(v.lit)?v.lit.slice(0,4):[1,1,1,1];CL.gate=v.gate||0;CL.closed=!!v.closed;CL.openDay=v.openDay==null?-1:v.openDay;CL.started=!!v.started;
 SH.dock.set(+v.dock||0);SH.ent.locked=!!v.entL;SH.ent.set(+v.ent||0);GATE.forEach(f=>{f.locked=!!CL.gate;f.set(CL.gate?1:0)});if(CL.done.power!=null){mcc.userData.handle.rotation.z=PI/2;mcc.userData.lamp.material=lampM(false)}if(CL.done.comp!=null)comp.userData.lamp.material=lampM(false);
 if(CL.started&&!CL.done.key)CL.done.key=CL.done.key||null;CL.crew=null;CL.guardGo=!!CL.gate}catch(e){console.warn('closing load',e)}};
{let reg=false;const tryReg=()=>{if(reg)return true;const SV=window.SAVE;if(SV&&typeof SV.register==='function'){reg=true;try{SV.register('closing',sget,sset)}catch(e){console.warn('closing save',e)}return true}return false};if(!tryReg()){const iv=setInterval(()=>{if(tryReg())clearInterval(iv)},500)}}
S.CLOSE={state:CL,SH,GATE,openUp,finishNow,pickCrew};window.__close=S.CLOSE;
}})();
