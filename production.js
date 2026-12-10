// 생산 현장 실제 단계 (production.js) — maintenance.js 다음에 불러옴. window.SIM·window.FAC·window.__maint(읽기)·window.HUD·window.SAVE만 씀.
// 1) 프레스 스크랩: 타발마다 프레스 옆 스크랩함이 차오름 → 가득 차면 지게차가 분리수거장 고철 컨테이너에 비움
//    window.SCRAP = {level(0~1, 다른 코드가 0으로 바꾸면 화면도 비워짐), container:{pos,approach,group}, bins, empty(f)}
// 2) 2호기 금형 교체(TBM 계획, 오전 09:00~): 정지 → LOTO(자물쇠·꼬리표) → 잔류에너지 확인 → 안전블록 → 클램프 해제 → 금형 대차로 교체 → 체결 → 안전블록 제거 → LOTO 해제 → 인칭 시험 → 초품 검사(검사원) → 양산
// 3) 지게차 운전 전 점검(매일 아침): 운전원이 차 주위를 돌며 타이어·포크·체인·경적·전조등·경광등·안전벨트 확인 → 점검표 서명
// 4) 입출고 트럭: 도크 정차 → 시동 끔·키 맡김 → 고임목 → 상하차 / 출하지시 → 수량 대조 → 거래명세서 기사 서명 → 고정끈 결박 → 고임목 회수 → 경비 출문 확인
// 5) 불량: 검사원이 라인 끝에서 외관 검사 → 불량은 빨간 태그 붙여 불량품 보관대 / 로봇 불량함도 회수 → 품질팀장 판정(재작업·폐기) → 처리 (밤새 저절로 안 비워짐)
// 시험: window.PROD (상태), PROD.test.die() · PROD.test.scrap(i) · PROD.test.fkCheck() · PROD.test.defect() · PROD.test.qc()
(function(){
const S=window.SIM;if(!S)return;
const ready=()=>S.W&&S.W.length>=13&&S.gridP&&S.TPL&&S.TPL.worker_m&&S.presses&&S.presses[0]&&S.fkGo&&S.carriage&&S.REJ&&S.OFF&&S.OFF.length>=5;
if(ready())setTimeout(init,80);else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);setTimeout(init,80)}},300)}

function init(){
const {THREE,V,G,W}=S;const PI=Math.PI,R=Math.random;const F=S.F,fk=S.fk;
const LOG=(t,c)=>S.log(t,c||'pd');
{const st=document.createElement('style');st.textContent='.log li.pd{color:#80deea}.log li.pdq{color:#f48fb1}.pdx b{color:#80deea}.pdbar{display:inline-block;width:70px;height:8px;border-radius:4px;background:#ffffff22;vertical-align:middle;margin:0 6px;overflow:hidden}.pdbar i{display:block;height:100%;background:#80deea}.pdbar i.w{background:#ffb300}.pdbar i.d{background:#e53935}';document.head.appendChild(st)}
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
const fmt=t=>{t=((t%1440)+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')};

// ================= 도형 =================
const GC={},MC={};
const gq=(k,f)=>GC[k]||(GC[k]=f());
const mat=(c,o={})=>{const k=c+JSON.stringify(o);return MC[k]||(MC[k]=new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:.05,...o}))};
function bx(w,h,d,m,x,y,z,p,sh){const o=new THREE.Mesh(gq('b'+w+'_'+h+'_'+d,()=>new THREE.BoxGeometry(w,h,d)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;(p||S.scene).add(o);return o}
function cy(r1,r2,h,m,x,y,z,p,seg=12){const o=new THREE.Mesh(gq('c'+r1+'_'+r2+'_'+h+'_'+seg,()=>new THREE.CylinderGeometry(r1,r2,h,seg)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);(p||S.scene).add(o);return o}
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function plate(txt,w,h,bg,fg,x,y,z,ry,p){const t=ctex(512,Math.max(16,Math.round(512*h/w)),(g,W2,H)=>{g.fillStyle=bg;g.fillRect(0,0,W2,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=Math.round(H*.62);g.font=`900 ${s}px sans-serif`;while(g.measureText(txt).width>W2*.92&&s>8){s-=2;g.font=`900 ${s}px sans-serif`}g.fillText(txt,W2/2,H/2+2)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.position.set(x,y,z);m.rotation.y=ry||0;(p||S.scene).add(m);return m}
function mkSprite(){const c=document.createElement('canvas');c.width=512;c.height=96;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.renderOrder=9;sp.visible=false;S.scene.add(sp);sp.userData={c,t,txt:''};return sp}
function setSprite(sp,txt,bg){if(sp.userData.txt===txt+bg)return;sp.userData.txt=txt+bg;const {c,t}=sp.userData,g=c.getContext('2d');g.font='900 42px sans-serif';const w=Math.min(512,Math.ceil(g.measureText(txt).width+44));
 g.clearRect(0,0,512,96);g.fillStyle=bg;const x0=(512-w)/2;g.beginPath();if(g.roundRect)g.roundRect(x0,6,w,84,22);else g.rect(x0,6,w,84);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,50);t.needsUpdate=true;sp.scale.set(4.2,.79,1)}
function handHold(p,obj,sd){const b=S.boneOf(p,'Fist'+(sd||'R'));if(b===p.g){p.root.add(obj);obj.position.set(-.25,.45,.1);return obj}const s=new THREE.Vector3();p.g.updateMatrixWorld(true);b.getWorldScale(s);obj.scale.multiplyScalar(1/s.x);b.add(obj);obj.position.set(0,-.12/s.y,0);return obj}
function mkClip(){const g=new THREE.Group();bx(.18,.24,.01,'#795548',0,0,0,g);bx(.15,.18,.012,'#fafafa',0,-.01,0,g);bx(.06,.02,.02,'#9e9e9e',0,.11,0,g);g.visible=false;return g}
function mkCaliper(){const g=new THREE.Group();bx(.02,.2,.008,'#cfd8dc',0,0,0,g);bx(.06,.02,.008,'#cfd8dc',.02,.09,0,g);bx(.05,.02,.008,'#cfd8dc',.02,.03,0,g);bx(.03,.03,.01,'#263238',.0,-.02,.005,g);g.visible=false;return g}
function mkTag(col){const g=new THREE.Group();bx(.12,.17,.008,col,0,0,0,g);bx(.008,.08,.008,'#fafafa',0,.12,0,g);return g}
const TAGC={red:'#d32f2f',rework:'#fbc02d',scrap:'#37474f'};
function setTag(o,kind){if(o.userData.pdTag){o.remove(o.userData.pdTag);o.userData.pdTag=null}if(!kind)return;const t=mkTag(TAGC[kind]);o.userData.pdTag=t;const b=new THREE.Box3().setFromObject(o);const top=o.worldToLocal(new THREE.Vector3(0,b.max.y,0)).y;o.add(t);t.position.set(.18,Math.max(.1,top)+.02,.18)}

// ================= 사람 도구 =================
const ABORT={abort:1};
function lock(p){const g=(function*(){while(true)yield})();p.override=g;p._pdL=g;return g}
function has(p){return !!(p&&p._pdL&&p.override===p._pdL)}
function lost(p){return !!(p&&p._pdL&&p.override!==p._pdL)}
function unlock(p){if(!p)return;unpose(p);if(has(p)){p.override=null;p.replan=true;S.play(p,'Idle')}p._pdL=null;if(p._pdEx){p.exempt=false;p._pdEx=0}}
function usable(p){return !!(p&&p.root.visible&&p.root.parent===S.scene&&!p.dead&&!(p.absent>0)&&!p.override&&!p.carry&&p.root.position.y<2&&p.state!=='down'&&!p._pdL)}
function bend(p){const a=p.acts&&p.acts.PickUp;if(!a)return;S.replay(p,'PickUp');a.time=a.getClip().duration*.42;a.paused=true;p._pdBent=1}
function unpose(p){if(p&&p._pdBent){const a=p.acts.PickUp;if(a)a.paused=false;p._pdBent=0;S.play(p,'Idle')}}
function* wt(p,s){let a=0;while(a<s){if(lost(p))throw ABORT;a+=G.dt;yield}}
function* go(p,v,run){unpose(p);const it=S.walk(p,V(v.x,v.y||0,v.z),run);let lp=p.root.position.clone(),st=0;
 while(true){if(lost(p))throw ABORT;const r=it.next();if(r.done)break;if(d2(p.root.position,lp)<.01){st+=G.dt;if(st>4&&!p.exempt){p.exempt=true;p._pdEx=1}if(st>12)break}else{st=0;lp.copy(p.root.position)}yield}
 if(p._pdEx){p.exempt=false;p._pdEx=0}S.play(p,p.carry?'Walk_Carry':'Idle')}
function* pick(p,s){if(lost(p))throw ABORT;S.replay(p,'PickUp');yield* wt(p,s||1)}
function* bendFor(p,s){bend(p);yield* wt(p,s);unpose(p)}
function freeNear(v,maxR,g){g=g||S.gridP;const c=S.cell(v.x,v.z);if(S.free(g,c[0],c[1]))return V(v.x,0,v.z);for(let r=1;r<=(maxR||4);r++)for(let a=0;a<8*r;a++){const an=a/(8*r)*PI*2;const x=v.x+Math.cos(an)*r*.4,z=v.z+Math.sin(an)*r*.4;const cc=S.cell(x,z);if(S.free(g,cc[0],cc[1]))return V(x,0,z)}return null}
function role(r,i){return W.find(w=>w.role===r&&(i==null||w.idx===i))}
const OFFR=r=>S.OFF.find(o=>o.role===r);
// 소리(경적)
let AC=null;addEventListener('pointerdown',()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}else if(AC.state==='suspended')AC.resume()},{passive:true});
function horn(){if(!AC||document.hidden||AC.state!=='running')return;try{const t0=AC.currentTime;for(let i=0;i<2;i++){const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.value=420;g.gain.setValueAtTime(0,t0+i*.35);g.gain.linearRampToValueAtTime(.03,t0+i*.35+.02);g.gain.setValueAtTime(.03,t0+i*.35+.22);g.gain.linearRampToValueAtTime(0,t0+i*.35+.26);o.connect(g);g.connect(AC.destination);o.start(t0+i*.35);o.stop(t0+i*.35+.3)}}catch(e){}}

// ================= 작업 실행기(매 프레임) =================
const JOBS=[];
function run(name,gen,cleanup){const j={name,gen,cleanup,done:false};JOBS.push(j);return j}
function stepJobs(){for(let i=JOBS.length-1;i>=0;i--){const j=JOBS[i];try{if(j.gen.next().done)j.done=true}catch(e){if(e!==ABORT)console.warn('prod',j.name,e);try{j.cleanup&&j.cleanup(e)}catch(e2){console.warn('prod cleanup',e2)}j.done=true}if(j.done)JOBS.splice(i,1)}}
const busy=n=>JOBS.some(j=>j.name===n);

// ================= 상태 =================
const ST={day:G.day,strokes:[0,0,0],trips:0,insp:0,def:0,rew:0,scr:0,ships:0};
const P={fkDay:-1,fkT:null,fkStep:'',dieDay:-1,dieCur:'A',dieStep:'',dieT0:null,dieDown:null,qcDay:-1,ship:'',shipN:0};

// ================= 1) 프레스 스크랩 =================
const STEP=1/36;      // 타발 1번 스크랩 양(스크랩함 1/36 — 하루 생산량이 늘어 통마다 하루 1번쯤 비움)
const BIN_K=.055;     // 가득 찬 스크랩함 1개 = 고철 컨테이너의 5.5%
function mkBin(i){const g=new THREE.Group();const dk=mat('#455a64',{metalness:.4,roughness:.5});
 bx(.95,.05,.95,dk,0,.2,0,g,true);[[0,.45,.455,.95,.5,.04],[0,.45,-.455,.95,.5,.04],[.455,.45,0,.04,.5,.95],[-.455,.45,0,.04,.5,.95]].forEach(([x,y,z,w,h,d])=>bx(w,h,d,dk,x,y,z,g,true));
 bx(.99,.05,.05,'#f9a825',0,.72,.475,g);bx(.99,.05,.05,'#f9a825',0,.72,-.475,g);bx(.05,.05,.99,'#f9a825',.475,.72,0,g);bx(.05,.05,.99,'#f9a825',-.475,.72,0,g);
 [-.27,.27].forEach(x=>{bx(.2,.1,.97,'#212121',x,.2,0,g)});// 포크 구멍
 plate(`스크랩 ${i+1}호기`,.6,.14,'#37474f','#fff',.48,.5,0,PI/2,g).rotation.y=-PI/2;
 const fill=bx(.86,1,.86,mat('#8a939b',{metalness:.6,roughness:.45}),0,.25,0,g);fill.scale.y=.001;
 const chunks=[];let sd=11+i*7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};for(let k=0;k<9;k++){const c=bx(.12+rnd()*.18,.03+rnd()*.05,.08+rnd()*.15,mat(rnd()<.5?'#9aa3ab':'#7a838c',{metalness:.7,roughness:.35}),-.3+rnd()*.6,.3,-.3+rnd()*.6,g);c.rotation.set(rnd()*.5,rnd()*3,rnd()*.5);c.visible=false;chunks.push(c)}
 return {g,fill,chunks}}
function binVis(b){const lv=Math.min(1,b.level),h=Math.max(.001,lv*.5);b.fill.scale.y=h;b.fill.position.y=.225+h/2;b.chunks.forEach((c,k)=>{c.visible=lv>(k+1)/12;c.position.y=.24+h+.01})}
const BINS=S.presses.map((pr,i)=>{const z=pr.g.position.z-1.6;const T=V(-24.5,0,z);/* 프레스 몸체 쪽으로 붙임(-25.0→-24.5): 가드레일과 사이 보행 통로 1칸→2칸 */const b=mkBin(i);b.g.position.copy(T);S.scene.add(b.g);
 // 스크랩 슈트(프레스 옆 → 스크랩함)
 const ch=bx(1.15,.03,.5,mat('#90a4ae',{metalness:.6,roughness:.4}),-24.35,1.2,z+.15);ch.rotation.z=.5;bx(1.15,.12,.03,'#78909c',-24.35,1.25,z+.4).rotation.z=.5;bx(1.15,.12,.03,'#78909c',-24.35,1.25,z-.1).rotation.z=.5;
 return Object.assign(b,{i,T,P:V(-29.3,0,z),O:V(-25.0-S.FORK,0,z),level:0,pend:0,away:false,warn:0,prev:pr.state})});
BINS.forEach(binVis);
// 고철 컨테이너 채움(분리수거장)
const CONT={pos:V(36.2,0,30.05),approach:V(31.2,0,30.05),dump:V(32.95,0,30.05)};/* facilities.js 고철 컨테이너 자리(2026-12-10 남쪽으로 옮김) */
const contG=new THREE.Group();contG.position.copy(CONT.pos);S.scene.add(contG);
const contFill=bx(3.85,1,2.05,mat('#7d858c',{metalness:.55,roughness:.5}),0,.3,0,contG);contFill.scale.y=.001;
const contChunks=[];{let sd=5;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};for(let k=0;k<24;k++){const c=bx(.2+rnd()*.4,.05+rnd()*.1,.15+rnd()*.35,mat(rnd()<.5?'#7a4a2e':'#8a939b',{metalness:.6,roughness:.5}),-1.7+rnd()*3.4,.3,-.85+rnd()*1.7,contG);c.rotation.set(rnd()*.6,rnd()*3,rnd()*.6);c.userData.th=rnd();contChunks.push(c)}}
const contTag=mkSprite();
window.SCRAP={vis:b=>binVis(b),level:.2,container:Object.assign(CONT,{group:contG}),bins:BINS,empty(f){this.level=Math.max(0,this.level-(f==null?1:f));return this.level},full:()=>window.SCRAP.level>=.98};
let contShown=-1;
function contVis(){const lv=Math.max(0,Math.min(1,window.SCRAP.level));if(Math.abs(lv-contShown)<.001)return;contShown=lv;const h=Math.max(.001,lv*.95);contFill.scale.y=h;contFill.position.y=.25+h/2;contChunks.forEach(c=>{c.visible=lv>.05&&c.userData.th<lv*1.3;c.position.y=.27+h})}
// 사람·지게차가 피하도록 바닥 격자에 표시(시설 격자 준비 뒤)
const OBS=[];
function stamp(){const g=S.gridP;if(!g||!(window.FAC&&window.FAC.navReady))return false;const GW=window.NAVG.GW,GH=g.length/GW|0,GX0=window.NAVG.GX0,GZ0=-27,CS=.5,INF=.3;
 for(const r of OBS)for(let j=0;j<GH;j++){const z=GZ0+j*CS;if(z<=r[1]-INF||z>=r[3]+INF)continue;for(let i=0;i<GW;i++){const x=GX0+i*CS;if(x>r[0]-INF&&x<r[2]+INF)g[j*GW+i]=1}}return true}
BINS.forEach(b=>OBS.push([b.T.x-.48,b.T.z-.48,b.T.x+.48,b.T.z+.48]));

// ---- 지게차 직접 운전(구역 밖) ----
// 구역 밖(마당) 직선 운전도 지게차 유닛으로: 고정 간격 계산·보행자 앞 정지(경적)·비상정지 대기가 구역 안과 똑같음
function* fRot(yaw){yield* window.FKU.rotateTo(yaw)}
function* fDrive(to,spd){const U=window.FKU;const dx=to.x-U.pose.x,dz=to.z-U.pose.z;if(Math.hypot(dx,dz)<.06){yield* U.straight(to);return}yield* U.rotateTo(Math.atan2(dx,dz));yield* U.straight(to,{v:spd||1.9})}
const fkStraight=(to)=>S.fkGo(to,true);
const A_WEST=V(-29.3,0,-5.2),DOCKW=V(24.2,0,25.4),Y1=V(28.8,0,26.3),DOCK_IN=V(21.5,0,20.5);
// 고철 컨테이너는 바깥 마당(분리수거장 옆) — 마당엔 가드레일이 없으니: 마당에 사람·수거차·트럭이 없을 때만 나가고, 나가 있는 동안은 마당을 보행 금지로 막음(사람과 안 만남)
const YARD_CHK=[22.4,23.3,38.8,31.8],YARD_LOCK=[22.6,23.5,34.2,30.9];let YCELLS=null;
function yardPeople(){const L=[...W,...(S.extras||[]),...(S.OFF||[]),...((window.CROWD&&CROWD.list)?CROWD.list():[])];for(const o of L){if(!o||!o.root||!o.root.visible||o.root.parent!==S.scene||o.dead)continue;const q=o.root.position;if(q.x>YARD_CHK[0]&&q.x<YARD_CHK[2]&&q.z>YARD_CHK[1]&&q.z<YARD_CHK[3])return o}return null}
function yardClear(){const C=window.__collect;if(C&&C.LANES&&(C.LANES.yard||C.LANES.food))return false;if(S.TR.yardHold&&S.TR.yardHold())return false;if(S.TR.state==='arriving'||S.TR.state==='leaving')return false;return !yardPeople()}
function yardLock(on){const g=S.gridP;if(!g)return;const GW=window.NAVG.GW,GX0=window.NAVG.GX0,GZ0=-27,CS=.5;if(on){if(YCELLS)return;YCELLS=[];for(let j=0;j<g.length/GW;j++)for(let i=0;i<GW;i++){const x=GX0+i*CS,z=GZ0+j*CS;const k=j*GW+i;if(!g[k]&&x>YARD_LOCK[0]&&x<YARD_LOCK[2]&&z>YARD_LOCK[1]&&z<YARD_LOCK[3]){g[k]=1;YCELLS.push(k)}}}else{if(!YCELLS)return;for(const k of YCELLS)g[k]=0;YCELLS=null}
 for(const o of [...W,...(S.extras||[]),...(S.OFF||[])])if(o&&o.root)o.replan=true}
function* scrapTrip(b){const i=b.i;F.task='scrap';const lv=Math.min(1,b.level);
 LOG(`[스크랩] ${i+1}호기 스크랩함 ${Math.round(lv*100)}% — 지게차가 고철 컨테이너로 운반`);
 yield* S.fkGo(A_WEST);yield* fDrive(b.P);yield* fRot(PI/2);yield* S.fkLift(-.12);yield* fkStraight(b.O);
 S.carriage.attach(b.g);F.load=b;b.away=true;b.pend=0;yield* S.fkLift(.25);yield* fkStraight(b.P);yield* S.fkLift(.15);
 yield* fDrive(A_WEST);yield* S.fkGo(DOCK_IN);
 // 마당에 사람·수거차가 있거나 입출고 트럭이 움직이는 중이면 도크 길 안(가드레일 안)에서 기다림 — 사람이 아니라 지게차가 기다림
 {let wt=0,said=0;while(!yardClear()){wt+=G.dt;if(wt>8&&!said){said=1;LOG('지게차 — 고철 운반: 마당에 사람·차가 있어 도크 안에서 대기','flow')}if(wt>60)break;yield}
  /* 1분(시뮬) 넘게 마당이 안 비면(수거차 작업·입출고 등) 통을 프레스 옆에 도로 갖다 두고 나중에 — 지게차가 도크 안에서 몇 시간씩 서서 라인 팔레트·원자재가 멈추던 것 */
  if(!yardClear()){LOG('지게차 — 마당이 계속 안 비어 고철 운반 미룸, 스크랩함 제자리로','flow');yield* S.fkGo(A_WEST);yield* fDrive(b.P);yield* fRot(PI/2);yield* S.fkLift(.25);yield* fkStraight(b.O);yield* S.fkLift(.05);
   S.scene.attach(b.g);b.g.position.copy(b.T);b.g.rotation.set(0,0,0);F.load=null;b.away=false;b.level=Math.max(b.level,b.pend||0);b.pend=0;binVis(b);b.cool=G.simT+180;yield* fkStraight(b.P);yield* S.fkLift(.15);yield* fDrive(A_WEST);F.task='done';return}}
 yardLock(true);try{yield* fDrive(DOCKW,2.2);
 yield* fDrive(Y1,2.2);yield* fDrive(CONT.approach,2.2);yield* fRot(PI/2);yield* S.fkLift(1.5);yield* fkStraight(CONT.dump);
 // 비우기: 통을 앞으로 기울여 쏟음
 const g=b.g,y0=g.position.y,z0=g.position.z;for(let t=0;t<1;t+=G.dt/1.1){g.rotation.x=1.9*t;g.position.y=y0+.35*t;g.position.z=z0+.25*t;yield}
 spill(b);window.SCRAP.level=Math.min(1,window.SCRAP.level+lv*BIN_K);b.level=0;binVis(b);ST.trips++;yield* wt(null,.6);
 for(let t=1;t>0;t-=G.dt/1.0){g.rotation.x=1.9*t;g.position.y=y0+.35*t;g.position.z=z0+.25*t;yield}g.rotation.x=0;g.position.y=y0;g.position.z=z0;
 LOG(`지게차 — ${i+1}호기 스크랩 고철 컨테이너에 비움 (컨테이너 ${Math.round(window.SCRAP.level*100)}%)`);
 yield* fkStraight(CONT.approach);yield* S.fkLift(.15);yield* fDrive(Y1,2.2);yield* fDrive(DOCKW,2.2);yield* fDrive(DOCK_IN,2.2)}finally{yardLock(false)}
 yield* S.fkGo(A_WEST);yield* fDrive(b.P);yield* fRot(PI/2);yield* S.fkLift(.25);yield* fkStraight(b.O);yield* S.fkLift(.05);
 S.scene.attach(b.g);b.g.position.copy(b.T);b.g.rotation.set(0,0,0);F.load=null;b.away=false;b.level=Math.min(1.05,b.pend);b.pend=0;binVis(b);
 yield* fkStraight(b.P);yield* S.fkLift(.15);yield* fDrive(A_WEST);F.task='done'}
function spill(b){const w=new THREE.Vector3();b.g.getWorldPosition(w);const top=.27+Math.min(1,window.SCRAP.level)*.95;
 for(let k=0;k<7;k++){const c=bx(.1+R()*.15,.04,.08+R()*.12,mat('#8a939b',{metalness:.6}),w.x+.4+R()*.5,w.y+.9,w.z+(R()-.5)*.6);c.userData.vy=0;FALL.push(c)}
 FALL.top=top}
const FALL=[];function stepFall(){for(let i=FALL.length-1;i>=0;i--){const c=FALL[i];c.userData.vy+=9.8*G.dt;c.position.y-=c.userData.vy*G.dt;c.rotation.x+=G.dt*4;if(c.position.y<.3+(FALL.top||.3)*.0+.25){S.scene.remove(c);FALL.splice(i,1)}}}
function wrapF(gen,name){return (function*(){try{yield* gen}catch(e){console.warn('prod fk',name,e)}finally{if(F.load&&F.load.isBin){/*통은 그 자리에 내려놓음*/}F.task='done'}})()}
BINS.forEach(b=>b.isBin=true);
function fkFreeForUs(){if(F.override||!F.driverIn||F.load||G.stop||G.ev||G.fire||S.PH()!=='작업')return false;if(!(F.task==null||F.task==='done'||F.task==='park'||/^go P/.test(F.task)))return false;if(P.scrNext>G.simT)return false;/* 한 번 운반 뒤 시뮬 90초(게임 약 45분)는 쉼 — 고철 운반이 하루 대부분 지게차를 붙잡아 라인이 서던 것 */
 {const nFull=B=>(B||[]).filter(s=>s.pal&&s.pal.kind==='full').length;if(nFull(S.RPAL)>=2||nFull(S.RPAL2)>=2||(S.feed&&(!S.feed.pal||S.feed.pal.raw<=4)))return false}/* 라인 팔레트 두 칸이 다 찼거나 원자재가 곧 비면 그 일이 먼저 */
 if(S.carriage.position.y>.3)return false;const MT=window.__maint;if(MT&&MT.ACT&&MT.ACT.some(j=>j.m.kind==='fk'&&!j.done))return false;return true}
function scrapTick(){/* 사람 스크랩 운반 안전장치: 맡은 보급원의 일이 끊겨(뇌가 바뀜·퇴근) 끝나지 않으면(뇌가 바뀜) — 통은 순간이동시키지 않고 지금 있는 자리에 두고 표시, 다음 보급원이 걸어가서 이어서 마침(index.html scrapCart) */{const SC=window.SCRAP;const w=SC.busy;if(w&&((w.brain!==SC.brain&&G.simT-(SC.busyT||0)>2)||!w.root.visible||(G.simT-(SC.busyT||0)>1800&&!w._scrJob))){/* 뇌가 바뀌면(일이 끊김) 바로 그 자리에 */SC.busy=null;SC.strandN=(SC.strandN||0)+1;for(const b of BINS)if(b.away&&!b.stranded&&F.task!=='scrap'){if(w._jl===b.g)w._jl=null;if(w.carry===b.g)w.carry=null;window.__scrapStrand&&window.__scrapStrand(b,w)}w._scrJob=null;LOG('자재 보급 — 스크랩함 운반이 끊김, 통은 그 자리에 두고 표시(다음 보급원이 이어서)','flow')}}
if(YCELLS&&F.task!=='scrap')yardLock(false);/* 운반이 끊겨도 마당 잠금 풀기 */
 // 타발 감지
 S.presses.forEach((pr,i)=>{const b=BINS[i];if(b.prev==='loaded'&&pr.state==='done'){ST.strokes[i]++;if(b.away)b.pend+=STEP;else{b.level=Math.min(1.05,b.level+STEP);binVis(b)}
   if(b.level>=1&&!b.away&&b.warn!==G.day){b.warn=G.day;LOG(`${i+1}호기 스크랩함 가득 — 넘치지 않게 자재 보급 호출`,'flow')}}b.prev=pr.state});
 contVis();
 if(window.SCRAP.level>=.9){setSprite(contTag,window.SCRAP.level>=.98?'고철 컨테이너 가득 · 수거 대기':'고철 컨테이너 '+Math.round(window.SCRAP.level*100)+'%','#6d4c41');contTag.position.set(CONT.pos.x,2.9,CONT.pos.z);contTag.visible=true}else contTag.visible=false;
 // 운반 시작 — 2026-12-10: 자재 보급원이 잭으로 나름(index.html scrapCart). 지게차는 보급원이 아무도 없을 때만(결근 등)
 if(S.PCV&&S.PCV.on&&S.W.some(w=>w.role==='운반'&&!w.dead&&w.absent<=0))return;
 if(G.t>15*60||!fkFreeForUs()||S.TR.state==='arriving'||S.TR.state==='leaving'||S.TR.state==='docked')return;
 if(S.F2&&S.F2.active)return;/* 지게차 2호기 운행 중: 서쪽 벽 통로는 2호기 구역 — 1호기 스크랩 운반 안 함(보급원 잭 운반만) */
 const cand=BINS.filter(b=>!b.away&&b.level>=.85&&!(b.cool>G.simT)&&!(S.fk2&&S.FK2_PARK&&b.P.z<S.FK2_PARK.z+3)/* 2호기 주차 자리 옆 통은 지게차로 안 감(차 사이 0.3m 미만) */).sort((a,b)=>b.level-a.level)[0];if(!cand)return;
 if(window.SCRAP.level>=.98){if(P.contWarn!==G.day){P.contWarn=G.day;LOG('고철 컨테이너 가득 — 스크랩 수거차 올 때까지 스크랩함 비우기 보류','flow')}return}
 if(!yardClear())return;/* 마당이 빌 때만 출발(가는 길 끝에서 기다리다 되돌아오는 헛걸음 없게) */if(P.scrDay===G.day&&cand.level<1.04)return;/* 한 번 왕복이 시뮬 약 450초(작업 하루의 절반)라 하루 1번만 — 꽉 넘친 통이 또 생길 때만 더 */P.scrDay=G.day;P.scrNext=G.simT+90;F.override=wrapF(scrapTrip(cand),'scrap');F.override.__tag='scrap'}

// ================= 2) 2호기 금형 교체 =================
const DP=1;const PR=S.presses[DP];const PZ=PR.g.position.z;
let PBOX=null;S.scene.children.forEach(o=>{if(!PBOX&&o.type==='Group'&&o.userData&&o.userData.h&&Math.abs(o.position.x+19.78)<.05&&Math.abs(o.position.z-(PZ+1.05))<.05)PBOX=o});
const DIEC={A:'#1e88e5',B:'#fb8c00'};const DIEN={A:'LH 성형 금형',B:'RH 성형 금형'};// 시트 브래킷 SB-2207 좌·우
function mkDie(k){const g=new THREE.Group();const st=mat('#546e7a',{metalness:.6,roughness:.4});bx(1.2,.1,.9,st,0,.05,0,g,true);bx(1.2,.1,.9,st,0,.4,0,g,true);[[-.5,-.35],[.5,-.35],[-.5,.35],[.5,.35]].forEach(([x,z])=>cy(.03,.03,.25,'#cfd8dc',x,.225,z,g,8));
 bx(.9,.15,.7,mat('#37474f',{metalness:.5}),0,.175,0,g);const s=bx(1.21,.04,.04,DIEC[k],0,.4,.455,g);plate(DIEN[k],.62,.09,DIEC[k],'#fff',0,.22,.452,0,g);g.userData.k=k;return g}
const DIES={A:mkDie('A'),B:mkDie('B')};
// 설치된 금형 표시(얇은 하형 + 램에 붙은 상형)
const lowerD=bx(1.2,.04,.9,mat(DIEC.A,{metalness:.4}),-22,1.72,PZ+.4);const upperD=bx(1.2,.12,.9,mat('#455a64',{metalness:.5}),0,-.41,0,PR.ram);const upStripe=bx(1.21,.03,.04,DIEC.A,0,-.41,.46,PR.ram);
function dieInstalled(k){lowerD.material=mat(DIEC[k],{metalness:.4});upStripe.material=mat(DIEC[k]);lowerD.visible=upperD.visible=upStripe.visible=true}
// 금형 보관대(프레스 2호기 서쪽) · 금형 대차
// 금형 보관대는 가드레일(x -26.6)에 붙여 프레스 2호기 앞 남쪽(z -6.6)에, 금형 대차는 그 바로 북쪽에 나란히 세움 — 예전 자리(-25.6,-4.6)는 리프트 테이블 옆 좁은 곳이라 2라인 서쪽 통로를 막아 사람 길찾기 섬이 생겼음. 이제 통로 폭 1.5 m 이상, 보관대↔대차 금형 밀기는 남북으로 바로 옆
const RACK=V(-25.9,0,-6.6);{const g=new THREE.Group();g.position.copy(RACK);S.scene.add(g);const fr=mat('#2e7d32',{metalness:.3});[[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]].forEach(([x,z])=>bx(.06,1.5,.06,fr,x,.9,z,g,true));bx(1.2,.05,1.2,mat('#455a64',{metalness:.4}),0,1.62,0,g,true);bx(1.2,.05,1.2,mat('#455a64',{metalness:.4}),0,.75,0,g);
 plate('금형 보관대',.8,.16,'#2e7d32','#fff',.61,1.3,0,PI/2,g);}
OBS.push([RACK.x-.62,RACK.z-.62,RACK.x+.62,RACK.z+.62]);
const DIE_RACK_POS=V(RACK.x,1.645,RACK.z);
function mkCart(){const g=new THREE.Group();const fr=mat('#1565c0',{metalness:.3});bx(1.3,.06,.95,fr,0,1.58,0,g,true);for(let x=-.55;x<=.56;x+=.22)cy(.03,.03,.9,'#b0bec5',x,1.62,0,g,8).rotation.x=PI/2;
 [[-.6,-.42],[.6,-.42],[-.6,.42],[.6,.42]].forEach(([x,z])=>{bx(.05,1.4,.05,fr,x,.85,z,g);const w=cy(.07,.07,.05,'#212121',x,.17,z,g,10);w.rotation.z=PI/2});bx(1.3,.05,.05,fr,0,.5,.45,g);
 bx(.05,.05,.95,'#ffb300',-.66,1.66,0,g);bx(.05,.05,.95,'#ffb300',.66,1.66,0,g);bx(.9,.04,.04,'#212121',0,1.1,.62,g);[-.42,.42].forEach(x=>bx(.04,.3,.2,'#212121',x,1.0,.53,g));return g}
const CART=mkCart();const CART_PARK=V(-25.9,0,-5.25),CART_PARK_W=V(-24.95,0,-5.25),CART_YAW=-PI/2;CART.position.copy(CART_PARK);CART.rotation.y=CART_YAW;S.scene.add(CART);OBS.push([CART_PARK.x-.5,CART_PARK.z-.68,CART_PARK.x+.5,CART_PARK.z+.68]);/* 대차는 긴 쪽을 남북으로 가드레일에 붙여 세움(작업자는 동쪽에서 서쪽을 보고 밂) — 세워 둔 대차도 길찾기에서 피함 */
// 처음: A 설치, B 보관대
dieInstalled('A');DIES.A.visible=false;S.scene.add(DIES.A);S.scene.add(DIES.B);DIES.B.position.copy(DIE_RACK_POS);
// 안전블록 · LOTO 자물쇠
const BLOCK=new THREE.Group();{const t=ctex(64,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#151515':'#f4c200';g.fillRect(0,i*h/8,w,h/8)}});bx(.26,.85,.26,new THREE.MeshStandardMaterial({map:t,roughness:.6}),0,.425,0,BLOCK,true)}BLOCK.visible=false;S.scene.add(BLOCK);
const tagTex=ctex(96,160,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#c62828';g.fillRect(0,0,w,52);g.fillStyle='#fff';g.font='900 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('위험',w/2,28);g.fillStyle='#111';g.font='900 22px sans-serif';g.fillText('조작',w/2,76);g.fillText('금지',w/2,102);g.font='700 13px sans-serif';g.fillText('금형교체',w/2,134)});
function mkLock(){const g=new THREE.Group();bx(.07,.075,.035,'#d32f2f',0,0,0,g);const sh=new THREE.Mesh(gq('shk',()=>new THREE.TorusGeometry(.024,.006,6,12,PI)),mat('#cfd8dc',{metalness:.8,roughness:.3}));sh.position.y=.037;g.add(sh);
 const tg=new THREE.Mesh(gq('tg',()=>new THREE.PlaneGeometry(.09,.15)),new THREE.MeshBasicMaterial({map:tagTex,side:THREE.DoubleSide}));tg.position.set(0,-.12,.01);g.add(tg);g.visible=false;S.scene.add(g);return g}
const LOCKS=[mkLock(),mkLock()];
function setLocks(n){LOCKS.forEach((l,i)=>{if(i<n&&PBOX){l.visible=true;l.position.copy(PBOX.localToWorld(V(.07-i*.1,-.02,.13)));PBOX.getWorldQuaternion(l.quaternion)}else l.visible=false})}
function handle(off){if(PBOX&&PBOX.userData.h)PBOX.userData.h.rotation.z=off?-PI/2:0}
const DIE_IN=V(-22,1.72,PZ+.4),DIE_CART_PRESS=V(-22,0,PZ+2.05),DIE_WORK=V(-22,0,PZ+2.95);
function* slide(o,a,b,s){for(let t=0;t<1;t+=G.dt/s){const e=t*t*(3-2*t);o.position.lerpVectors(a,b,e);yield}o.position.copy(b)}
function cartTo(p){p.root.add(CART);CART.position.set(0,0,.95);CART.rotation.set(0,0,0)}
function cartDrop(at,yaw){S.scene.attach(CART);CART.position.set(at.x,0,at.z);CART.rotation.set(0,yaw,0)}
const DS={on:false,O:null,T:null,I:null,phase:''};
function dieStep(t){P.dieStep=t}
function* dieJob(){const O=DS.O,T=DS.T,old=P.dieCur,nw=old==='A'?'B':'A';const oldD=DIES[old],newD=DIES[nw];DS.stage=0;
 P.dieT0=G.t;PR.jam=true;dieStep('정지·LOTO');
 LOG(`[금형 교체] 2호기 — TBM 계획대로 금형 교체 시작 (${DIEN[old]} → ${DIEN[nw]}, SB-2207 LH↔RH 전환), 생산 일시 중지`);
 // LOTO
 const LS=V(-19.15,0,PZ+1.05);yield* go(O,LS);S.lookAtP(O,PBOX?PBOX.position:LS);yield* pick(O,.9);handle(true);yield* wt(O,.4);setLocks(1);DS.stage=1;
 LOG(`[LOTO] ${O.name} — 2호기 주전원 차단(OFF), 개인 자물쇠·'조작금지' 꼬리표 부착`);
 LOG(`${O.name} → 보전팀: "2호기 금형 교체 들어갑니다" (무전) — ${T.mt?'보전기사':'반장'} ${T.name} 출동`);{let a=0;while(!DS.tArr&&a<90){if(lost(O))throw ABORT;a+=G.dt;yield}}
 yield* go(T,freeNear(V(-19.15,0,PZ+1.75))||LS);S.lookAtP(T,PBOX?PBOX.position:LS);yield* pick(T,.9);setLocks(2);
 LOG(`[LOTO] ${T.name} — 본인 자물쇠 추가(다중 잠금 2개)`);
 yield* go(O,freeNear(V(-19.3,0,PZ+2.4))||LS);S.lookAtP(O,V(-19.8,1.5,PZ+1.2));yield* pick(O,1.2);
 LOG(`${O.name} — 기동 버튼 눌러 작동 안 함 확인, 플라이휠 정지·잔류 에너지(공압) 배출 확인`);
 // 안전블록
 dieStep('안전블록·클램프 해제');yield* go(T,freeNear(V(-22.9,0,PZ+2.3))||DIE_WORK);S.lookAtP(T,DIE_IN);yield* bendFor(T,1.4);BLOCK.position.set(-22.85,1.72,PZ+.4);BLOCK.visible=true;DS.stage=2;
 LOG(`${T.name} — 상·하형 사이에 안전블록 설치`);
 yield* go(O,freeNear(V(-21.2,0,PZ+2.3))||DIE_WORK);S.lookAtP(O,DIE_IN);bend(O);bend(T);yield* wt(O,3.5);unpose(O);unpose(T);
 LOG(`${O.name}·${T.name} — 상형·하형 클램프 볼트 해제`);
 // 금형 대차 가져오기
 dieStep('금형 대차로 인출');yield* go(T,CART_PARK_W);S.face(T,CART_YAW);yield* wt(T,.5);cartTo(T);DS.stage=3;yield* go(T,DIE_WORK);S.face(T,PI);yield* wt(T,.6);cartDrop(DIE_CART_PRESS,PI);
 // 구 금형 인출
 lowerD.visible=upperD.visible=upStripe.visible=false;oldD.visible=true;oldD.position.copy(DIE_IN);DS.stage=4;
 yield* go(O,freeNear(V(-21.0,0,PZ+2.2))||DIE_WORK);S.lookAtP(O,DIE_IN);S.replay(O,'PickUp');S.replay(T,'PickUp');yield* slide(oldD,DIE_IN.clone(),V(-22,1.645,PZ+2.05),2.2);CART.attach(oldD);
 LOG(`[금형 교체] 구 금형(${DIEN[old]}) 대차로 인출`);
 // 보관대로 → 교환
 dieStep('보관대에서 금형 교환');cartTo(T);yield* go(T,CART_PARK_W);S.face(T,CART_YAW);yield* wt(T,.6);cartDrop(CART_PARK,CART_YAW);
 S.lookAtP(T,RACK);S.replay(T,'PickUp');
 // 신 금형을 대차 옆 칸으로 꺼내고, 구 금형을 보관대 빈 칸에 밀어 넣은 뒤 신 금형을 대차에 실음
 const newFrom=newD.position.clone(),freeY=newFrom.y>1.2?.775:1.645;S.scene.attach(oldD);yield* slide(oldD,oldD.position.clone(),V(RACK.x,freeY,RACK.z),1.4);
 yield* slide(newD,newFrom,V(CART_PARK.x,1.645,CART_PARK.z),1.6);CART.attach(newD);DS.stage=5;
 LOG(`${T.name} — 구 금형(${DIEN[old]}) 보관대에 보관, 신 금형(${DIEN[nw]}) 대차에 실음`);
 cartTo(T);yield* go(T,DIE_WORK);S.face(T,PI);yield* wt(T,.6);cartDrop(DIE_CART_PRESS,PI);
 // 신 금형 장착
 dieStep('신 금형 장착·체결');S.scene.attach(newD);S.lookAtP(O,DIE_IN);S.replay(O,'PickUp');S.replay(T,'PickUp');yield* slide(newD,newD.position.clone(),DIE_IN.clone(),2.2);DS.stage=6;
 bend(O);bend(T);yield* wt(O,4);unpose(O);unpose(T);newD.visible=false;dieInstalled(nw);P.dieCur=nw;DS.stage=7;
 LOG(`[금형 교체] 신 금형(${DIEN[nw]}) 장착 — 다이 하이트 맞춤, 클램프 볼트 토크 확인`);
 cartTo(T);yield* go(T,CART_PARK_W);S.face(T,CART_YAW);yield* wt(T,.5);cartDrop(CART_PARK,CART_YAW);
 // 안전블록 제거 · LOTO 해제
 dieStep('안전블록 제거·LOTO 해제');yield* go(T,freeNear(V(-22.9,0,PZ+2.3))||DIE_WORK);S.lookAtP(T,DIE_IN);yield* bendFor(T,1.2);BLOCK.visible=false;DS.stage=8;
 LOG(`${T.name} — 안전블록 제거, 금형 안 공구·사람 없음 확인`);
 yield* go(T,freeNear(V(-19.15,0,PZ+1.75))||LS);S.lookAtP(T,PBOX?PBOX.position:LS);yield* pick(T,.8);setLocks(1);
 LOG(`[LOTO 해제] ${T.name} — 본인 자물쇠 제거`);unlock(T);if(T.busy==='die')T.busy=null;DS.T=null;
 yield* go(O,LS);S.lookAtP(O,PBOX?PBOX.position:LS);yield* pick(O,.8);setLocks(0);handle(false);DS.stage=9;
 LOG(`[LOTO 해제] ${O.name} — 본인 자물쇠 제거, 주변 인원 대피 확인 후 전원 투입(ON)`);
 // 인칭 시험
 dieStep('인칭 시험');yield* go(O,PR.spot);S.lookAtP(O,PR.die);yield* wt(O,.5);for(let t=0;t<1;t+=G.dt/4){PR.ram.position.y=3.2-Math.sin(t*PI)*1.4;PR.fly.rotation.x+=G.dt*1.2;yield}PR.ram.position.y=3.2;
 LOG(`${O.name} — 인칭(촌동) 운전으로 1행정 시험, 하사점·간섭 이상 없음`);
 // 초품 검사
 dieStep('초품 검사');{const I0=role('검수');let a=0;while(I0&&!usable(I0)&&!I0.dead&&a<40){a+=G.dt;yield}}
 const I0=role('검수'),QC0=OFFR('품질팀장');const I=DS.I=usable(I0)?I0:(QC0&&QC0.root.visible&&!QC0.override&&!QC0._pdL)?QC0:null;if(I){lock(I);if(I.cur==='SitDown')S.replay(I,'StandUp');if(!I.pdCal){I.pdClip=handHold(I,mkClip(),'L');I.pdCal=handHold(I,mkCaliper(),'R')}I.pdCal.visible=true;I.pdClip.visible=false;run('dieInsp',(function*(){yield* go(I,freeNear(V(-20.4,0,PZ+3.1))||DIE_WORK);S.lookAtP(I,PR.die)})(),()=>{})}
 let pass=false;for(let tr=0;tr<2&&!pass;tr++){
  yield* go(O,S.FEED_ST.clone());S.lookAtP(O,S.FEED);yield* pick(O,1.1);const fp=S.feed.pal;if(fp&&fp.raw>0)S.setRaw(fp,fp.raw-1);
  const sh=new THREE.Group();bx(.9,.06,.9,mat('#cfd8dc',{metalness:.6,roughness:.35}),0,0,0,sh);S.holdItem(O,sh);
  yield* go(O,PR.spot);S.lookAtP(O,PR.die);yield* pick(O,1);S.dropItem(O,PR.die);PR.item=sh;PR.t=0;PR.oneHit=1;PR.state='loaded';PR.jam=false;
  let a=0;while(PR.state==='loaded'&&a<12){if(lost(O))throw ABORT;a+=G.dt;yield}PR.jam=true;
  yield* pick(O,1);const part=PR.item;PR.item=null;PR.state='empty';
  if(I&&has(I)){S.holdItem(I,part);S.lookAtP(O,I.root.position);S.lookAtP(I,O.root.position);yield* wt(O,.5);bend(I);yield* wt(O,4);unpose(I)}else{S.holdItem(O,part);bend(O);yield* wt(O,3);unpose(O)}
  const who=I&&has(I)?(I.role==='품질팀장'?'품질팀장 '+I.name+'(검사원 교육 중이라 대신)':'검사원 '+I.name):O.name+'(자주검사 — 검사원 부재)';pass=tr>0||R()<.88;
  if(pass){LOG(`[초품 검사] ${who} — 캘리퍼스로 치수 3곳·버(burr)·찍힘 확인 → 합격, 초물 검사 성적서 서명`);PR.item=part;scene0(part,PR.die);if(I)I.carry=null;O.carry=null;PR.t=2.2;PR.oneHit=0;PR.state='loaded'/* 초품 1타 뒤 나머지 49타를 마저 찍어야 토트(50EA) 완성 */}
  else{LOG(`[초품 검사] ${who} — 성형 깊이 0.3mm 부족 → 불합격, 다이 하이트 재조정 후 재시험`,'flow');if(I)I.carry=null;O.carry=null;rm(part);yield* go(O,DIE_WORK);S.lookAtP(O,PR.die);yield* bendFor(O,4)}}
 PR.jam=false;const down=Math.round(G.t-P.dieT0);P.dieDown=down;P.dieDay=G.day;dieStep('완료 '+fmt(G.t));
 LOG(`[금형 교체] 2호기 — 금형 교체 완료, 양산 재개 (정지 ${down}분)`,'mtok');if(window.HUD)HUD.toast('2호기 금형 교체 완료 · 양산 재개','ok',3200);
 if(I){I.pdCal.visible=false;unlock(I)}unlock(O);DS.on=false;holdMaint(false)}
function rm(o){if(o&&o.parent)o.parent.remove(o)}
function scene0(o,at){S.scene.attach(o);o.position.copy(at);o.rotation.set(0,0,0)}
function dieClean(e){// 비상 등으로 중단: 안전한 상태로 정리
 const nw=P.dieCur==='A'?'B':'A';const st=DS.stage||0;if(st>=6&&st<7){P.dieCur=nw}
 [DIES.A,DIES.B].forEach(d=>{S.scene.attach(d);d.visible=d.userData.k!==P.dieCur;if(d.visible){d.position.copy(DIE_RACK_POS)}});dieInstalled(P.dieCur);
 if(CART.parent!==S.scene)S.scene.attach(CART);CART.position.copy(CART_PARK);CART.rotation.set(0,CART_YAW,0);BLOCK.visible=false;setLocks(0);handle(false);PR.jam=false;PR.ram.position.y=3.2;
 if(PR.state==='loaded'&&!PR.item)PR.state='empty';
 [DS.O,DS.T,DS.I].forEach(p=>{if(!p)return;if(p.carry&&p._pdL){rm(p.carry);p.carry=null}if(p.pdCal)p.pdCal.visible=false;unlock(p);if(p.busy==='die')p.busy=null});
 P.dieDay=G.day;dieStep('중단 '+fmt(G.t));DS.on=false;holdMaint(false);LOG('[금형 교체] 2호기 — 비상 상황으로 작업 중단, 설비 원위치·LOTO 정리','flow')}
// 금형 교체 중에는 설비보전 쪽이 2호기에 고장·예방점검을 새로 걸지 않게 자리표시 작업을 하나 넣어 둠(정지 아님·화면 표시 없음)
let MHOLD=null;function holdMaint(on){const MT=window.__maint;if(!MT||!MT.ACT||!MT.MD)return;if(on&&!MHOLD){MHOLD={pdHold:true,m:MT.MD.press2,f:{n:'금형 교체'},stopped:false,phase:'done',gen:null,kit:null,locks:0};MT.ACT.push(MHOLD)}else if(!on&&MHOLD){const i=MT.ACT.indexOf(MHOLD);if(i>=0)MT.ACT.splice(i,1);MHOLD=null}}
function techFree(p){return p&&!p.busy&&!p.task&&p.root.visible&&!p.override&&!p._pdL}
function dieTick(force){if(DS.on||P.dieDay===G.day)return;if(!force&&(G.t<9*60||S.PH()!=='작업'))return;
 if(G.t>11*60+20&&!force){P.dieDay=G.day;dieStep('연기(오늘 못 함)');LOG('[금형 교체] 2호기 — 오전 중 교체 못 함, 내일로 연기','flow');return}
 if(G.stop||G.ev||G.fire||G.closedToday)return;const MT=window.__maint;if(MT&&MT.ACT&&MT.ACT.some(j=>j.m.id==='press2'&&!j.pdHold))return;
 const O=role('프레스',DP);if(!usable(O)||O.state!=='work'||PR.state!=='empty'||PR.jam)return;
 let T=MT&&MT.TECH?MT.TECH.slice(1).find(p=>!p.site2&&techFree(p)):null;/* 2동 보전기사(site2)는 1공장 금형 교체에 안 감 */if(!T){const b=role('반장');if(usable(b))T=b}if(!T)return;
 DS.on=true;DS.O=O;DS.T=T;DS.I=null;lock(O);lock(T);if(T.mt)T.busy='die';if(MT)MT.health.press2=100;holdMaint(true);
 // 보전기사는 호출 받자마자 동시에 걸어옴
 DS.tArr=false;run('dieT',(function*(){yield* go(T,freeNear(V(-19.15,0,PZ+1.75))||V(-19.15,0,PZ+1.75));DS.tArr=true})(),()=>{DS.tArr=true});
 run('die',dieJob(),dieClean)}

// ================= 3) 지게차 운전 전 점검 =================
const fkLights=[-.42,.42].map(x=>{const m=new THREE.Mesh(gq('fkl',()=>new THREE.BoxGeometry(.16,.1,.05)),new THREE.MeshStandardMaterial({color:'#cfd8dc',emissive:'#000'}));m.position.set(x,1.25,.62);fk.add(m);return m});
const fkTag=mkSprite();
function* fkJob(D){P.fkStep='점검 시작';LOG(`[운전 전 점검] ${D.name} — 지게차 한 바퀴 돌며 점검 시작 (점검표 지참)`);D.pdClip.visible=true;
 const L=(x,z)=>fk.localToWorld(V(x,0,z)).setY(0);const T=(x,y,z)=>fk.localToWorld(V(x,y,z));
 const steps=[['타이어(좌앞)',L(1.35,.9),T(.6,.35,.9),1.0,1],['포크·체인·마스트',L(.0,3.0),T(0,.6,1.6),1.4,1],['타이어·유압 누유(우측)',L(-1.35,.3),T(-.6,.3,.3),1.2,1],
  ['카운터웨이트·후미등',L(0,-2.1),T(0,.8,-1.2),1.0,0],['경적·전조등·경광등·후진경보',L(1.35,.1),T(.3,1.2,.1),2.0,0],['브레이크·안전벨트',L(1.3,-.3),T(.2,.9,-.3),1.0,0]];
 for(let k=0;k<steps.length;k++){const [n,st,lk,s,low]=steps[k];P.fkStep=`${n} (${k+1}/${steps.length})`;setSprite(fkTag,`운전 전 점검 ${k+1}/${steps.length} · ${n}`,'#00838f');fkTag.visible=true;
  const v=freeNear(st,3,S.gridPA?S.gridPA():null);if(!v)continue;{const g0=S.fkWalk?S.fkWalk(D,v,40):go(D,v),t0=G.simT;/* 구역 안 지게차 둘레는 운전원 전용 걷기(문·가드레일에 안 걸림) */while(true){const r=g0.next();if(r.done)break;if(G.simT-t0>40){try{g0.return()}catch(e){}break}yield}}/* 한 점검 위치로 40초 넘게 못 가면(사람 길 막힘) 건너뜀 — 운전원이 하루 종일 맴도는 일 방지 *//* 운전원은 관계자 — 운전원 출입문으로 들어가 지게차 둘레 점검 */S.lookAtP(D,lk);yield* wt(D,.3);
  if(n.startsWith('경적')){S.replay(D,'PickUp');horn();for(let t=0;t<2;t+=G.dt){const on=Math.floor(t*3)%2===0;fkLights.forEach(m=>m.material.emissive.set(on?'#fff8e1':'#000'));yield}fkLights.forEach(m=>m.material.emissive.set('#000'))}
  else if(low)yield* bendFor(D,s);else yield* pick(D,s)}
 const issue=R()<.06;if(issue){LOG(`[운전 전 점검] ${D.name} — 경광등 전구 나감 발견 → 예비 전구로 교체`,'flow');yield* bendFor(D,3)}
 setSprite(fkTag,'운전 전 점검 완료 · 점검표 서명','#2e7d32');S.replay(D,'PickUp');yield* wt(D,1.4);
 LOG(`[운전 전 점검] ${D.name} — 타이어·포크·체인·마스트·유압 누유·경적·전조등·경광등·후진경보·브레이크·안전벨트 이상 없음 → 점검표 서명, 운행 시작`,'mtok');
 P.fkDay=G.day;P.fkT=G.t;P.fkStep='완료 '+fmt(G.t);D.pdClip.visible=false;unlock(D);setTimeout(()=>fkTag.visible=false,1500)}
function fkTick(){if(P.fkDay===G.day||busy('fk'))return;if(S.PH()!=='작업'||G.t>11*60)return;const D=role('지게차 운전');if(!D)return;
 if(F.driverIn){P.fkDay=G.day;P.fkStep='(탑승 후 확인)';return}
 if(!usable(D)||D.state!=='work'||G.stop||G.ev||G.fire)return;if(!D._fkReady)return;/* 운전원이 지게차 옆 탑승 자리에 온 뒤 시작(index.html fkBoard) */if(fk.position.distanceTo(S.FK_PARK||new THREE.Vector3(9,0,9))>3){P.fkDay=G.day;P.fkStep='(주차 자리 밖 — 탑승 후 확인)';return}/* 어제 운반 중 퇴근해 지게차가 주차 자리 밖(구역 깊숙이)에 서 있으면 둘레 점검 걷기 대신 탑승해서 확인 */if(!D.pdClip)D.pdClip=handHold(D,mkClip(),'L');lock(D);run('fk',fkJob(D),()=>{D.pdClip&&(D.pdClip.visible=false);fkTag.visible=false;fkLights.forEach(m=>m.material.emissive.set('#000'));unlock(D);P.fkDay=G.day;P.fkStep='중단'})}

// ================= 4) 입출고 트럭 (기사·고임목·출하 서류·결박) =================
const TD=S.makePerson('worker_m',{Shirt:'#6d4c41',Pants:'#3e2723',Vest:'#8d6e63',Hat:'#fafafa',Skin:'#d9a37a',Hair:'#222'});
Object.assign(TD,{role:'트럭 기사',name:'트럭 기사',absent:0,dead:false,state:'in',spd:1.35});TD.brain=(function*(){while(true)yield})();TD.root.visible=false;S.extras.push(TD);
try{window.PPE&&PPE.apply(TD,'visitor')}catch(e){}
TD.pdPaper=handHold(TD,(()=>{const g=new THREE.Group();bx(.21,.01,.3,'#fafafa',0,0,.1,g);return g})(),'R');TD.pdPaper.visible=false;
const WAITZ=V(12.7,0,25.0);{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({color:'#fdd835',transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(WAITZ.x,.17,WAITZ.z);S.scene.add(m);
 const g=new THREE.Group();g.position.set(WAITZ.x-.95,0,WAITZ.z);S.scene.add(g);cy(.03,.03,1.4,'#9e9e9e',0,.85,0,g,8);plate('화물차 운전원 대기장소',.9,.2,'#fdd835','#212121',0,1.45,.02,PI/2,g).rotation.y=PI/2;}
function mkChock(){const g=new THREE.Group();const m=new THREE.Mesh(gq('chk',()=>{const s=new THREE.Shape();s.moveTo(-.18,0);s.lineTo(.18,0);s.lineTo(.18,.06);s.lineTo(-.1,.2);s.lineTo(-.18,.2);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.22,bevelEnabled:false})}),mat('#fbc02d'));m.position.z=-.11;g.add(m);g.visible=false;S.scene.add(g);return g}
const CHOCKS=[mkChock(),mkChock()];const STRAPS=[];const trTag=mkSprite();
const SH={on:false};
function setShip(t){P.ship=t}
function trW(x,z){return S.truck.localToWorld(V(x,0,z)).setY(0)}
function placeChocks(on){CHOCKS.forEach((c,i)=>{if(!on){c.visible=false;return}const p=trW(1.12,-2+(i?.62:-.62));c.position.set(p.x,.15,p.z);c.rotation.y=S.truck.rotation.y+(i?PI:0);c.visible=true})}
function* tdGo(v){yield* go(TD,freeNear(v,4)||v)}
function* arriveJob(){setShip('정차·시동 OFF');const door=trW(1.45,3.3);TD.root.position.set(door.x,.15,door.z);TD.root.rotation.y=S.truck.rotation.y+PI/2;TD.root.visible=true;S.play(TD,'Idle');
 setSprite(trTag,'🔑 시동 OFF · 키 보관','#5d4037');trTag.visible=true;
 LOG('트럭 기사 — 도크 정차, 시동 끄고 키 뽑음(키는 입출고 담당에게 맡김), 안전모 착용 후 하차');yield* wt(null,1.2);
 setShip('고임목 설치');yield* tdGo(trW(1.9,-2));S.lookAtP(TD,trW(1.1,-2));yield* bendFor(TD,1.6);placeChocks(true);
 LOG('[고임목] 트럭 기사 — 뒷바퀴 앞·뒤에 고임목 설치 → 상하차 가능');setSprite(trTag,'🔑 시동 OFF · 고임목 ✓ · 상하차 중','#2e7d32');
 setShip('상하차');yield* tdGo(WAITZ);S.lookAtP(TD,S.truck.position)}
function* departJob(n){const I0=role('검수'),B0=role('반장');if(n>0){let a=0;while(a<6&&!usable(I0)&&!usable(B0)){a+=G.dt;yield}}const nearD=p=>p&&usable(p)&&Math.hypot(p.root.position.x-15.6,p.root.position.z-26)<14;const C=nearD(I0)?I0:nearD(B0)?B0:null;// 도크 가까이 있는 검수원·반장만 대조(멀리서 돌아오느라 트럭이 40분씩 서 있지 않게) — 없으면 서류만 확인
 if(n>0){setShip('출하지시·수량 확인');LOG(`[출하] 출하지시서 — SB-2207 시트 브래킷 LH/RH ${n}팔레트(${n*12}박스·${n*12*50}EA) → 한빛시트㈜ 아산공장 (생산팀장 발행) → 출고 수량 확인`);
  if(C){lock(C);if(C.pdClip)C.pdClip.visible=true;yield* go(C,freeNear(V(15.6,0,26.0))||V(15.6,0,26));for(const b of S.bedSlots){if(!b.pal||b.pal.kind!=='full')continue;S.lookAtP(C,trW(0,b.lz));yield* pick(C,.4)}
   LOG(`${C.role==='검수'?'검수원':'반장'} ${C.name} — 출하지시서와 대조: 완제품 ${n}팔레트·품번 라벨·로트·수량 일치`);
   setShip('거래명세서 서명');yield* tdGo(V(14.5,0,26.6));S.lookAtP(TD,C.root.position);S.lookAtP(C,TD.root.position);yield* pick(C,.8);TD.pdPaper.visible=true;yield* pick(TD,1.4);
   LOG(`[출하] 거래명세서 2부(경리 발행) — 트럭 기사 서명, 1부 기사 보관 / 1부 회사 보관`);if(C.pdClip)C.pdClip.visible=false;unlock(C)}
  else{setShip('거래명세서 서명');LOG('[출하] 거래명세서 — 트럭 기사 서명(입출고 사무실 보관함)');TD.pdPaper.visible=true}
  setShip('적재물 결박');let k=0;for(const b of S.bedSlots){if(!b.pal||b.pal.kind!=='full')continue;yield* tdGo(trW(1.95,b.lz));S.lookAtP(TD,trW(0,b.lz));yield* pick(TD,.7);addStrap(b);k++}
  if(k)LOG(`[적재물 결박] 트럭 기사 — 팔레트 ${k}개 고정끈(래싱벨트) 결박, 장력·모서리 보호대 확인`)}
 else LOG('[출고] 납품만 하고 빈 차로 출발 — 납품서 인수 확인 끝');
 setShip('고임목 회수');yield* tdGo(trW(1.9,-2));S.lookAtP(TD,trW(1.1,-2));yield* bendFor(TD,1.3);placeChocks(false);LOG('트럭 기사 — 고임목 회수, 차 주변 사람 없음 확인');
 setShip('출발');yield* tdGo(trW(1.45,3.3));TD.root.visible=false;TD.pdPaper.visible=false;trTag.visible=false;LOG('트럭 기사 — 승차, 시동 걸고 출발');setShip('출문')}
function addStrap(b){const pal=b.pal;if(!pal)return;const bb=new THREE.Box3().setFromObject(pal.g);const h=bb.max.y-bb.min.y;const g=new THREE.Group();const top=1.25+h+.02,col=mat('#ff8f00');
 bx(2.55,.025,.06,col,0,top,0,g);[-1.27,1.27].forEach(x=>bx(.025,h+.05,.06,col,x,1.25+h/2,0,g));bx(.08,.1,.08,'#424242',1.29,1.4,0,g);g.position.z=b.lz;S.truck.add(g);STRAPS.push(g)}
const SHIP=window.SHIP={arrive:function*(){if(SH.on)return;SH.on=true;const j=run('arrive',arriveJob(),()=>{placeChocks(true);TD.root.visible=true;TD.root.position.copy(WAITZ).setY(.15)});let a=0;while(!j.done&&a<120){a+=G.dt;yield}SH.on=false},
 depart:function*(n){P.shipN=n;const j=run('depart',departJob(n),()=>{placeChocks(false);TD.root.visible=false;trTag.visible=false});let a=0;while(!j.done&&a<160){a+=G.dt;yield}if(n)ST.ships+=n},
 gate:function*(){const SI=S.SITE;if(!SI||!SI.checkOut){setShip('');return}setShip('경비 출문 확인');const ev=SI.checkOut(P.shipN||0);let a=0;while(!ev.done&&a<20){a+=G.dt;yield}if(!ev.done){if(SI.guard&&SI.guard.outEvt===ev)SI.guard.outEvt=null;LOG('경비원 다른 업무 중 — 출문 기록부만 작성하고 통과','flow')}setShip('')}};
function shipTick(){if(!S.truck.visible){if(STRAPS.length){STRAPS.forEach(s=>s.parent&&s.parent.remove(s));STRAPS.length=0}if(CHOCKS[0].visible)placeChocks(false);trTag.visible=false;if(!busy('depart')&&!busy('arrive'))TD.root.visible=false}
 if(trTag.visible){trTag.position.copy(S.truck.position).setY(4.6)}}

// ================= 5) 불량 — 검사원 외관 검사 · 불량품 보관대 · 품질 판정 =================
const ISP=V(12.0,0,-12.4);// 검사 자리(라인 끝, 컨베이어 북쪽)
// 2026-12-10(광수 지적): 예전 자리(7.3,-11.0)는 1라인 뒤 사람 길(관계자 출입문 가는 통로) 한가운데였고 사람 격자에만 찍혀 있어 사람이 뚫고 지나감 →
// 물류구역 울타리(x 8) 서쪽 벽에 붙여 세로로 둠, 작업자는 서쪽(x 6.25)에서 마주 봄. 장애물은 사람 충돌 목록(FAC.obstacles)에도 넣음.
const SHELF=V(7.38,0,-7.6),SHELF_ST=V(6.25,0,-7.6),WBOX=V(7.38,0,-9.4),SH_ROT=PI/2,SH_FACE=PI/2;
{const g=new THREE.Group();g.position.copy(SHELF);g.rotation.y=SH_ROT;S.scene.add(g);const fr=mat('#c62828',{metalness:.3});[[-1,-.32],[1,-.32],[-1,.32],[1,.32]].forEach(([x,z])=>bx(.06,1.5,.06,fr,x,.9,z,g,true));
 [.25,.9].forEach(y=>bx(2.05,.04,.7,mat('#78909c',{metalness:.4}),0,y,0,g));bx(2.05,.04,.04,'#fdd835',0,.27,-.35,g);bx(2.05,.04,.04,'#fdd835',0,.92,-.35,g);
 plate('불량품 보관대 (격리) — 품질 판정 전 사용 금지',1.9,.2,'#c62828','#fff',0,1.58,-.33,PI,g);
 const w=new THREE.Group();w.position.copy(WBOX);S.scene.add(w);bx(.62,.6,.62,mat('#424242'),0,.45,0,w,true);bx(.66,.05,.66,'#212121',0,.77,0,w);plate('폐기품',.5,.12,'#212121','#fff',0,.55,-.32,PI,w);}
{const solid=[[SHELF.x-.38,SHELF.z-1.07,SHELF.x+.38,SHELF.z+1.07],[WBOX.x-.34,WBOX.z-.34,WBOX.x+.34,WBOX.z+.34],[RACK.x-.62,RACK.z-.62,RACK.x+.62,RACK.z+.62]];OBS.push(solid[0],solid[1]);
 (function reg(){const F=window.FAC;if(!F||!F.obstacles){setTimeout(reg,500);return}solid.forEach(r=>F.obstacles.push(r))})()}/* 사람 충돌(crowd.js)도 알게 — 예전엔 길찾기 격자에만 찍혀 사람이 밀려 뚫고 들어감 */
const SLOTS=[];[.29,.94].forEach(y=>[-.66,0,.66].forEach(x=>SLOTS.push(V(SHELF.x,y,SHELF.z-x))));/* 세로로 둠(SH_ROT) */
const SHL=[];   // {o,kind:'look'|'inc',stage,judge:null|'rework'|'scrap',slot}
let WASTE=0;const wasteMeshes=[];function wasteVis(){while(wasteMeshes.length<Math.min(6,WASTE)){const k=wasteMeshes.length;wasteMeshes.push(bx(.22,.12,.22,'#c9a06a',WBOX.x-.15+(k%2)*.3,.8+(k/2|0)*.0,WBOX.z-.12+((k/2|0)%3)*.12))}while(wasteMeshes.length>Math.min(6,WASTE)){S.scene.remove(wasteMeshes.pop())}}
function freeSlot(){for(let i=0;i<SLOTS.length;i++)if(!SHL.some(s=>s.slot===i))return i;return -1}
function stageOf(o){return Math.max(0,Math.min(2,o.children.filter(c=>!c.userData.pdTag&&c!==o.userData.pdTag).length-2))}
function shelfPut(o,kind,stage,judge){const i=freeSlot();if(i<0){S.scene.remove(o);return null}const it={o,kind,stage,judge:judge||null,slot:i};S.scene.attach(o);o.position.copy(SLOTS[i]);o.rotation.set(0,0,0);o.scale.setScalar(.78);setTag(o,judge||'red');SHL.push(it);return it}
// 부품 모양(저장 복원·재작업용, index.html compMesh와 같은 모양)
function partMesh(stage,side){const o=new THREE.Group();const PA=window.PRODUCT_API;if(PA){bx(.9,.06,.9,mat('#90a4ae',{metalness:.6}),0,0,0,o);PA.bracketInto(o,side||'LH')}else{bx(.5,.06,.5,mat('#90a4ae',{metalness:.6}),0,0,0,o);bx(.3,.1,.3,mat('#78909c',{metalness:.6}),0,.07,0,o)}addComps(o,0,stage);return o}
function addComps(o,from,to){const PA=window.PRODUCT_API;for(let k=from;k<to;k++){if(PA){const g=PA.compMesh(k,o.userData.side);g.position.set(...[[0,.2,0],[.12,.25,.12],[0,.21,0]][k]);o.add(g);continue}const g=new THREE.Group();if(k===0)bx(.22,.18,.22,'#2a4b8d',0,0,0,g);else if(k===1)cy(.07,.07,.22,'#8d2a2a',0,0,0,g);else{bx(.56,.42,.56,'#c9a06a',0,0,0,g);bx(.57,.06,.2,'#a07c48',0,.21,0,g)}g.position.set(...[[0,.2,0],[.12,.25,.12],[0,.21,0]][k]);o.add(g)}}
const IS={next:0,lastLog:0,idle:0,dockSeen:0};
const DEFECT_P=.08;
const DEF_KIND=['박스 찍힘','라벨 인쇄 불량','테이프 들뜸','외관 긁힘'];
function* walkW(w,v){yield* S.walk(w,v)}
function* checkerBrain(w){if(!w.pdClip){w.pdClip=handHold(w,mkClip(),'L');w.pdCal=handHold(w,mkCaliper(),'R')}
 while(true){if(G.stop){yield;continue}if(w.wantBreak&&!w.carry){w.pdClip.visible=false;return}
  const TR=S.TR;
  // (1) 상차 중: 도크에서 출고 팔레트 수량·라벨 확인
  if(TR.state==='docked'&&S.slots.some(s=>s.pal)&&S.bedSlots.some(b=>!b.pal)){yield* walkW(w,freeNear(V(14.6,0,25.4))||V(14.6,0,25.4));w.pdClip.visible=true;S.lookAtP(w,S.truck.position);
   while(TR.state==='docked'&&!w.wantBreak&&!G.stop){const n=S.bedSlots.filter(b=>b.pal&&b.pal.kind==='full').length;if(n>IS.dockSeen){IS.dockSeen=n;S.replay(w,'PickUp');LOG(`검수원 ${w.name} — 상차 팔레트 ${n}번째 라벨·박스 수량(12) 확인`,'flow');yield* S.sleep(1)}if(!S.slots.some(s=>s.pal))break;yield}
   w.pdClip.visible=false;continue}
  if(TR.state!=='docked')IS.dockSeen=0;
  // (2) 판정 끝난 불량 처리(재작업·폐기)
  const job=SHL.find(s=>s.judge);if(job&&!w.carry){yield* handleJudged(w,job);continue}
  if(WASTE>=4){yield* wasteRun(w);continue}
  // (3) 로봇 불량함 회수
  if(S.REJ.items.length&&(S.REJ.items.length>=2||IS.idle>60)&&freeSlot()>=0){yield* rejRun(w);IS.idle=0;continue}
  // (4) 라인 끝 외관 검사
  if(d2(w.root.position,ISP)>.3){yield* walkW(w,ISP)}S.face(w,PI);
  const c=S.convParts.find(c=>c.stage===3&&!c.pdI&&Math.abs(c.x-ISP.x)<.5);
  if(c){c.pdI=1;ST.insp++;if(R()<DEFECT_P&&freeSlot()>=0){yield* takeDefect(w,c);continue}}
  IS.idle+=G.dt;
  if(G.t-IS.lastLog>120){IS.lastLog=G.t;w.pdClip.visible=true;S.replay(w,'PickUp');LOG(`검사원 ${w.name} — 시간별 외관 검사 기록 작성 (오늘 검사 ${ST.insp}개 · 불량 ${ST.def}개)`,'flow');yield* S.sleep(1.4);w.pdClip.visible=false}
  if(w.cur!=='Idle'&&w.cur!=='PickUp')S.play(w,'Idle');yield}}
function* takeDefect(w,c){S.replay(w,'PickUp');yield* S.sleep(.45);const k=S.convParts.indexOf(c);if(k<0)return;S.convParts.splice(k,1);S.holdItem(w,c.o);c.o.scale.setScalar(.78);setTag(c.o,'red');ST.def++;
 LOG(`[외관 불량] 검사원 ${w.name} — ${DEF_KIND[R()*DEF_KIND.length|0]} 발견, 빨간 불량 태그 부착 → 불량품 보관대 격리`,'pdq');
 yield* walkW(w,SHELF_ST);S.face(w,SH_FACE);S.replay(w,'PickUp');yield* S.sleep(.8);const o=w.carry;w.carry=null;shelfPut(o,'look',3);yield* S.sleep(.3)}
function* rejRun(w){const IN=V(20.6,0,-14.0),AT=V(20.1,0,-13.6);/* 로봇 방책 동쪽 배출구(지게차 구역 밖) */yield* walkW(w,freeNear(IN)||IN);window.ROBOT_HOLD=true;LOG(`검사원 ${w.name} — 로봇 일시정지(인터록) 후 로봇 불량함 회수`,'flow');
 try{yield* walkW(w,freeNear(AT)||AT);S.face(w,-PI/2);S.replay(w,'PickUp');yield* S.sleep(1);const n=Math.min(S.REJ.items.length,SLOTS.length-SHL.length);const got=S.REJ.items.splice(0,n);
  got.forEach((o,k)=>{o.userData.pdStage=stageOf(o)});if(got.length){S.holdItem(w,got[0]);for(let k=1;k<got.length;k++){got[0].attach(got[k]);got[k].position.set(0,.12*k,0);got[k].rotation.set(0,0,0)}}w.pdGot=got;
  yield* walkW(w,freeNear(IN)||IN)}finally{window.ROBOT_HOLD=false}
 const got=w.pdGot||[];w.pdGot=null;if(!got.length)return;yield* walkW(w,SHELF_ST);S.face(w,SH_FACE);w.carry=null;
 for(const o of got.slice().reverse()){S.replay(w,'PickUp');yield* S.sleep(.7);shelfPut(o,'inc',o.userData.pdStage)}
 LOG(`검사원 ${w.name} — 미완성품 ${got.length}개 빨간 불량 태그 부착, 불량품 보관대 격리 (품질 판정 대기)`,'pdq')}
function* handleJudged(w,it){yield* walkW(w,SHELF_ST);S.face(w,SH_FACE);S.replay(w,'PickUp');yield* S.sleep(.8);const k=SHL.indexOf(it);if(k<0)return;SHL.splice(k,1);const o=it.o;S.holdItem(w,o);
 if(it.judge==='scrap'){yield* walkW(w,freeNear(V(WBOX.x-.75,0,WBOX.z))||WBOX);S.lookAtP(w,WBOX);S.replay(w,'PickUp');yield* S.sleep(.7);w.carry=null;rm(o);WASTE++;wasteVis();ST.scr++;return}
 // 재작업: 검사대에서 빠진 부품 조립·재포장 → 라인 끝에 다시 올림
 yield* walkW(w,ISP);S.face(w,PI);bend(w);yield* S.sleep(4);unpose(w);if(it.stage<3){addComps(o,it.stage,3)}setTag(o,null);o.scale.setScalar(1);
 let a=0;while(S.convParts.some(c=>Math.abs(c.x-11.2)<1.3)&&a<30){a+=G.dt;yield}S.replay(w,'PickUp');yield* S.sleep(.6);
 w.carry=null;S.scene.attach(o);o.rotation.set(0,0,0);o.position.set(11.2,S.CONV_Y,S.CONV_Z);S.convParts.push({o,x:11.2,stage:3,pdI:1});ST.rew++;
 LOG(`[재작업] 검사원 ${w.name} — ${it.kind==='inc'?'빠진 부품 조립':'외관 손질·재포장'} 후 재검사 합격 → 라인 재투입`,'pdq')}
function* wasteRun(w){const n=WASTE;yield* walkW(w,freeNear(V(WBOX.x-.75,0,WBOX.z))||WBOX);S.lookAtP(w,WBOX);S.replay(w,'PickUp');yield* S.sleep(1);const bxm=new THREE.Group();bx(.5,.35,.4,'#424242',0,0,0,bxm);S.holdItem(w,bxm);WASTE=0;wasteVis();
 yield* walkW(w,freeNear(V(33.4,0,30.05))||V(33.4,0,30.05));S.face(w,PI/2);S.replay(w,'PickUp');yield* S.sleep(1.2);w.carry=null;rm(bxm);window.SCRAP.level=Math.min(1,window.SCRAP.level+.004*n);
 LOG(`검사원 ${w.name} — 폐기품 ${n}개 고철 컨테이너 투입, 불량 처리 대장(폐기) 기록`,'pdq')}
// 품질팀장 판정
function* qcJob(Q){if(Q.cur==='SitDown'){S.replay(Q,'StandUp');yield* wt(Q,.9)}
 LOG(`품질팀장 ${Q.name} — 불량품 보관대 판정하러 감 (대기 ${SHL.filter(s=>!s.judge).length}건)`,'pdq');
 yield* go(Q,freeNear(V(SHELF.x-1.1,0,SHELF.z+.6))||SHELF_ST);S.face(Q,SH_FACE);let r=0,s=0;const notes=[];
 for(const it of SHL.filter(s=>!s.judge)){bend(Q);yield* wt(Q,1.6);unpose(Q);const rw=it.kind==='inc'?R()<.85:R()<.55;it.judge=rw?'rework':'scrap';setTag(it.o,it.judge);rw?r++:s++;yield* wt(Q,.3)}
 S.replay(Q,'PickUp');yield* wt(Q,1.2);
 LOG(`[품질 판정] 품질팀장 ${Q.name} — 불량 ${r+s}건 검토: 재작업 ${r}(노란 태그) · 폐기 ${s}(검은 태그), 불량 처리 대장 서명 · 원인은 조립 라인 반장에게 통보`,'pdq');
 unlock(Q)}
function qcTick(){if(busy('qc')||S.PH()!=='작업'||G.stop||G.ev||G.fire)return;if(G.t>=13*60+25&&G.t<13*60+58)return;if(G.t>15*60+40)return;
 const pend=SHL.filter(s=>!s.judge).length;if(!pend)return;const late=G.t>=14*60+30&&P.qcDay!==G.day;if(pend<3&&!late)return;
 const Q=OFFR('품질팀장');if(!Q||!Q.root.visible||Q.override||Q._pdL||Q.dead)return;P.qcDay=G.day;lock(Q);run('qc',qcJob(Q),()=>unlock(Q))}

// ================= 매 프레임 =================
function tick(){if(G.day!==ST.day){Object.assign(ST,{day:G.day,strokes:[0,0,0],trips:0,insp:0,def:0,rew:0,scr:0,ships:0})}
 stepJobs();stepFall();scrapTick();shipTick();
 if(G.dt>0){dieTick();fkTick();qcTick()}
 if(fkTag.visible)fkTag.position.copy(fk.position).setY(3.4)}
{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);try{tick()}catch(e){if(!tick._e){tick._e=1;console.warn('prod',e)}}}}
if(!stamp()){const iv=setInterval(()=>{if(stamp())clearInterval(iv)},400)}

// ================= 화면(HUD) =================
function bar(v){v=Math.max(0,Math.min(1,v));return `<span class="pdbar"><i class="${v>=.98?'d':v>=.85?'w':''}" style="width:${Math.round(v*100)}%"></i></span>${Math.round(v*100)}%`}
function html(){const pend=SHL.filter(s=>!s.judge).length,rw=SHL.filter(s=>s.judge==='rework').length,sc=SHL.filter(s=>s.judge==='scrap').length;
 return `<div class="pdx"><b>스크랩</b><br>${BINS.map(b=>`${b.i+1}호기 ${bar(b.level)}${b.away?' (운반 중)':''}`).join('<br>')}<br>고철 컨테이너 ${bar(window.SCRAP.level)}<br>오늘 지게차 운반 ${ST.trips}회`+
 `<br><br><b>2호기 금형 교체</b> (현재 ${DIEN[P.dieCur]})<br>${DS.on?'진행 중 · '+P.dieStep:P.dieDay===G.day?P.dieStep+(P.dieDown!=null?` · 정지 ${P.dieDown}분`:''):'오늘 09:00 예정'}`+
 `<br><br><b>지게차 운전 전 점검</b><br>${P.fkDay===G.day?P.fkStep:busy('fk')?'진행 중 · '+P.fkStep:'07:00 작업 시작 때'}`+
 `<br><br><b>불량품 보관대</b> ${SHL.length}/${SLOTS.length}<br>판정 대기 ${pend} · 재작업 ${rw} · 폐기 ${sc} · 폐기함 ${WASTE}<br>오늘 검사 ${ST.insp} · 불량 ${ST.def} · 재작업 완료 ${ST.rew} · 폐기 ${ST.scr} · 로봇 불량함 ${S.REJ.items.length}`+
 `<br><br><b>입출고</b><br>${P.ship||(S.truck.visible?'트럭 이동 중':'트럭 없음')} · 오늘 출하 ${ST.ships}팔레트</div>`}
if(window.HUD&&HUD.panel)HUD.panel('prod',{title:'생산',icon:'🏭',order:11,render:html,badge:()=>{const pend=SHL.filter(s=>!s.judge).length;if(window.SCRAP.level>=.98)return {text:'!',level:'warn'};if(DS.on)return {text:'금형',level:'info'};return pend?{text:String(pend),level:'warn'}:null}});

// ================= 저장 =================
function sget(){return {b:BINS.map(b=>+(b.level+(b.away?b.pend:0)).toFixed(3)),c:+window.SCRAP.level.toFixed(3),die:P.dieCur,dd:P.dieDay,ds:P.dieStep,dn:P.dieDown,fd:P.fkDay,fs:P.fkStep,qd:P.qcDay,sh:SHL.map(s=>[s.kind,s.stage,s.judge||'']),w:WASTE,st:ST}}
function sset(v){if(!v)return;try{if(Array.isArray(v.b))v.b.forEach((l,i)=>{if(BINS[i]&&typeof l==='number'){BINS[i].level=Math.min(1.05,l);binVis(BINS[i])}});if(typeof v.c==='number')window.SCRAP.level=v.c;
 if(v.die==='A'||v.die==='B'){P.dieCur=v.die;dieInstalled(v.die);DIES.A.visible=v.die!=='A';DIES.B.visible=v.die!=='B';[DIES.A,DIES.B].forEach(d=>{if(d.visible)d.position.copy(DIE_RACK_POS)})}
 ['dd:dieDay','ds:dieStep','dn:dieDown','fd:fkDay','fs:fkStep','qd:qcDay'].forEach(kv=>{const [a,b]=kv.split(':');if(v[a]!==undefined)P[b]=v[a]});
 SHL.splice(0).forEach(s=>S.scene.remove(s.o));if(Array.isArray(v.sh))v.sh.forEach(([k,st,j])=>{const o=partMesh(st===3?3:st);shelfPut(o,k,st,j||null)});
 if(typeof v.w==='number'){WASTE=v.w;wasteVis()}if(v.st&&v.st.day===G.day)Object.assign(ST,v.st)}catch(e){console.warn('prod load',e)}}
{let reg=false;const tryReg=()=>{if(reg)return true;const SV=window.SAVE;if(SV&&SV.register){reg=true;try{SV.register('prod',sget,sset)}catch(e){console.warn(e)}return true}return false};if(!tryReg()){const iv=setInterval(()=>{if(tryReg())clearInterval(iv)},800)}}

// ================= 손에 든 점검표·캘리퍼·서류: 다른 일로 넘어가면 숨김 =================
// (교육 참석·보건실·휴식처럼 다른 코드가 사람을 가져가거나 팔을 드는 몸짓(필기·전화 등)을 하면, 손에 붙은 점검표가 팔을 따라 올라가 머리 옆에 흰 판처럼 떠 보였음)
(function holdGuard(){const PP=[...W,...(S.OFF||[]),TD].filter(Boolean);
 for(const p of PP){const its=[p.pdClip,p.pdCal,p.pdPaper];if(!its.some(o=>o&&o.visible))continue;
  const mine=!p.override||p.override===p._pdL;const gest=(p._L&&p._L.g)||(p._bh&&p._bh.g);
  if(!mine||gest||p.cur==='SitDown'||!p.root.visible||p._edu||p.dead)its.forEach(o=>{if(o)o.visible=false})}
 requestAnimationFrame(holdGuard)})();
// ================= 공개 =================
window.PROD={checker:checkerBrain,BINS,SHL,P,ST,DS,JOBS,CART,DIES,TD,
 test:{die(){P.dieDay=-1;dieTick(true);return DS.on?'started':'not ready'},scrap(i){const b=BINS[i||0];b.level=1;binVis(b);return 'set'},fkCheck(){P.fkDay=-1;return 'reset'},
  defect(){const o=partMesh(3);return !!shelfPut(o,'look',3)},qc(){P.qcDay=-1;const Q=OFFR('품질팀장');return Q&&!Q.override?'ok':'busy'}}};
window.__prod=window.PROD;
}
})();
