// 출퇴근 수단 (commute.js) — savegame.js 다음에 불러옴
// 작업자마다 출퇴근 수단(자가용 약 40% · 자전거 약 15% · 나머지 통근버스)을 이름으로 정해 저장(SAVE 'commute').
//  자가용: 동쪽에서 큰길 서쪽 방향 차로(z 49.6) → 사무동 주차장 진입로 우회전 → 번호인식 차단기에서 멈춤(줄 서기) → 진입로·통로 → 직원 칸에 후면주차
//          → 내려서 보행로(주차면 앞 녹색 길 → 사무동·출입동 사이 보도 → 출입동 정문·출퇴근 기록기)로 걸어 들어감.
//          퇴근: 탈의실 → 같은 보행로로 차까지 → 타고 앞으로 나가 진입로 → 차단기 → 큰길 차들 지나가길 기다렸다 좌회전, 동쪽 방향 차로(z 54.4)로 나감
//  자전거: 큰길 가장자리(z 48.3, 보도 바로 옆)로 달려와 보행자 출입문 밖 보도에서 내림 → 끌고 문 안 자전거 보관대에 세움 → 걸어 들어감. 퇴근은 반대(타고 서쪽으로)
//  버스: 그대로(index.html busBrain)
// 차는 뒷바퀴축이 직선·원호 궤적을 따라가고(index.html tPath) 바퀴는 vehicles.js wheelRig가 굴림. 앞길에 차·사람이 있으면 멈춤.
// 주차장 안에서는 한 번에 한 대만 후진·빠져나감(서로 막혀 꼼짝 못 하는 일 방지).
(function(){
const S=window.SIM;if(!S)return;
const THREE=S.THREE,V=S.V,G=S.G,PI=Math.PI;
const MODE={};// 이름 → 'car' | 'bike' | 'bus'
let INIT=false;
const CM=window.COMMUTE={MODE,mode:w=>(w&&MODE[w.name])||'bus',cars:[],bikes:[],arrive,leave,VEH:[],ready:()=>INIT};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const now=()=>S.now?S.now():G.t;
const PH=()=>S.PH();
// 움직임 시간: 낮엔 G.dt. 저녁 밤(16:50 뒤)엔 시뮬이 멈춰도 나가던 차·자전거는 실제 시간으로 마저 나감(밤에 길 위에 서 있지 않게)
let DTV=0,lastN=0;const DT=()=>DTV;
const HB=w=>{w._cmHB=G.simT||0};

// ---------- 수단 정하기 (이름 해시 순서로 앞 40% 자가용, 다음 15% 자전거) ----------
function assign(){const L=S.W.filter(w=>w.name&&!MODE[w.name]);if(!L.length)return;
 const all=S.W.map(w=>w.name).sort((a,b)=>hash(a+'#cm')-hash(b+'#cm'));const nc=Math.round(all.length*.4),nb=Math.round(all.length*.15);
 all.forEach((n,i)=>{if(!MODE[n])MODE[n]=i<nc?'car':i<nc+nb?'bike':'bus'})}
// 주차 칸에 맞춰 자가용 줄이기(광수 결정 2026-12-10 2-b2: 2동이 생겨 자가용 23대 > 15면 → 넘는 생산직은 통근버스로). 직원 주차장(FAC.parking.emp)을 쓰는 사람 = 자가용 생산직 + 안전관리자 + 자가용 보전팀.
// 저장을 불러온 뒤에도(옛 저장은 자가용이 더 많음) 다시 맞춤. 버스는 45석 1대 — 생산직이 45명 넘게 타면 staffing.js facCheck가 '2회 운행 필요'로 알림.
function capCars(){const P=window.FAC&&FAC.parking;if(!P||!P.emp)return;const M=window.__maint;const techCar=M&&M.TECH?M.TECH.filter(t=>MODE[t.name]==='car'||(!MODE[t.name]&&hash(t.name+'mt')%3!==0)).length:3;
 const cap=Math.max(0,P.emp.length-1-techCar);const cars=S.W.filter(w=>MODE[w.name]==='car').sort((a,b)=>hash(a.name+'#cm')-hash(b.name+'#cm'));let n=0;
 for(let i=cap;i<cars.length;i++){if(CM.cars&&CM.cars.some(c=>c.w===cars[i]&&c.state!=='away'))continue;/* 지금 주차된 차는 그날은 그대로, 다음 날부터 버스 */MODE[cars[i].name]='bus';n++}
 if(n){CM.toBus=(CM.toBus||0)+n;try{S.log(`출퇴근 — 직원 주차장 ${P.emp.length}면에 맞춰 자가용 출퇴근 ${n}명을 통근버스로 바꿈(회사 통근버스 지원)`,'life')}catch(e){}}}
CM.capCars=capCars;

// ---------- 기하 도우미 ----------
const RA=1.4,CEXT=[-1.16,1.16,-2.43,2.43];// 승용차: 뒷바퀴축은 차 가운데 1.4m 뒤
function rectC(x,z,yaw,e,m,ml){const c=Math.cos(yaw),s=Math.sin(yaw);m=m||0;if(ml==null)ml=m;const out=[];for(const [lx,lz] of [[e[0]-ml,e[2]-m],[e[1]+ml,e[2]-m],[e[1]+ml,e[3]+m],[e[0]-ml,e[3]+m]])out.push([x+lx*c+lz*s,z-lx*s+lz*c]);return out}
function sat(A,B){const ax=[];for(const C of [A,B])for(let i=0;i<2;i++){const dx=C[i+1][0]-C[i][0],dz=C[i+1][1]-C[i][1];ax.push([-dz,dx])}
 for(const [a,b] of ax){let n1=1e9,x1=-1e9,n2=1e9,x2=-1e9;for(const p of A){const v=p[0]*a+p[1]*b;if(v<n1)n1=v;if(v>x1)x1=v}for(const p of B){const v=p[0]*a+p[1]*b;if(v<n2)n2=v;if(v>x2)x2=v}if(x1<n2||x2<n1)return false}return true}
function inQuad(Q,x,z){let sg=0;for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];const cr=(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);if(cr===0)continue;const s=cr>0?1:-1;if(!sg)sg=s;else if(s!==sg)return false}return true}
// 남의 차 모형 크기(원점에 두고 잰 상자, 3.4m 위는 뺌)
function extOf(o){if(o.userData._cmExt)return o.userData._cmExt;const p=o.position.clone(),r=o.rotation.clone();o.position.set(0,0,0);o.rotation.set(0,0,0);o.updateMatrixWorld(true);const b=new THREE.Box3();
 o.traverse(m=>{if(!m.isMesh||m.isSprite)return;for(let q=m;q&&q!==o;q=q.parent)if(!q.visible)return;if(m.userData&&m.userData.isPallet)return;const mb=new THREE.Box3().setFromObject(m);if(mb.min.y>3.4)return;b.expandByObject(m)});
 o.position.copy(p);o.rotation.copy(r);o.updateMatrixWorld(true);const e=b.isEmpty()?[-1,1,-2,2]:[b.min.x,b.max.x,b.min.z,b.max.z];if(o.visible&&!b.isEmpty())o.userData._cmExt=e;return e}
function othersV(me){const L=[S.truck,S.bus,S.amb,S.pol,S.insp,...(S.SITE_VEHICLES||[]),...(S.MOVERS||[])];if(S.FIRE&&S.FIRE.truck)L.push(S.FIRE.truck);
 const out=[];for(const o of L)if(o&&o.visible&&o!==me.g&&o.parent)out.push({o,q:rectC(o.position.x,o.position.z,o.rotation.y,extOf(o))});
 for(const c of CM.cars)if(c!==me&&c.g.visible)out.push({o:c.g,q:rectC(c.g.position.x,c.g.position.z,c.g.rotation.y,CEXT)});
 for(const b of CM.bikes)if(b!==me&&b.g.visible&&!b.docked)out.push({o:b.g,q:rectC(b.g.position.x,b.g.position.z,b.g.rotation.y,BEXT)});
 if(S.fk&&S.fk.position.z>23.4)out.push({o:S.fk,q:rectC(S.fk.position.x,S.fk.position.z,S.fk.rotation.y,[-.7,.7,-1.4,1.6])});
 return out}
function people(){const L=window.CROWD&&CROWD.list?CROWD.list():[...S.W,...(S.OFF||[]),...(S.extras||[])];const out=[];for(const p of L){if(!p.root||!p.root.visible||p.root.parent!==S.scene||p.root.position.y>1||p._cmRider)continue;if(p.g&&!p.g.visible)continue;out.push(p.root.position)}return out}

// ---------- 궤적 따라가기 (index.html tFollow와 같은 방식, 차마다) ----------
function speeds(P,vmax){const v=P.map((p,i)=>{let lim=p.r?2.2:vmax;if(p.z<46.8)lim=Math.min(lim,5.5);/* 공장 안(주차장·진입로)은 서행 */if(p.k)lim=Math.min(lim,Math.sqrt(2.2/p.k));const n=P[i+1];if(p.tag||!n||n.r!==p.r)lim=0;return lim});
 for(let i=v.length-2;i>=0;i--){const ds=P[i+1].s-P[i].s;v[i]=Math.min(v[i],Math.sqrt(v[i+1]*v[i+1]+2*2*ds))}return v}
function cpose(c,p){c.g.rotation.y=p.yaw;c.g.position.set(p.x+Math.sin(p.yaw)*c.ra,0,p.z+Math.cos(p.yaw)*c.ra)}
function blocked(c,P,i){const cur=P[i],rev=P[Math.min(i+1,P.length-1)].r;const cx=cur.x+Math.sin(cur.yaw)*c.ra,cz=cur.z+Math.cos(cur.yaw)*c.ra;const Q0=rectC(cx,cz,cur.yaw,c.ext,.05);
 const os=othersV(c).filter(o=>!sat(Q0,o.q));const onRd=cz>47.6;const pp=people().filter(p=>!inQuad(rectC(cx,cz,cur.yaw,c.ext,.3),p.x,p.z)&&!(onRd&&p.z<47.95));/* 큰길 위에선 보도(정류장)에 선 사람은 무시 */
 for(let j=i+1;j<P.length;j+=3){const p=P[j],d=Math.abs(p.s-cur.s);if(d>(rev?4:9))break;if(p.r!==rev&&j>i+1)break;
  const x=p.x+Math.sin(p.yaw)*c.ra,z=p.z+Math.cos(p.yaw)*c.ra;const inLot=x>-46.6&&x<-33&&z<24.5;/* 주차장 안(옆 차와 0.18m, 궤적은 미리 검사함)은 옆 여유를 작게 */const Q=rectC(x,z,p.yaw,c.ext,inLot?.3:.5,inLot?.03:.3);
  for(const o of os)if(sat(Q,o.q)){c.blk=o.o;return 'car'}
  if(d<4.5){const Qp=rectC(x,z,p.yaw,c.ext,.5,inLot?.15:.4);for(const q of pp)if(inQuad(Qp,q.x,q.z))return 'ppl'}}return null}
function* follow(c,P,vmax,onTag,v0){const VL=speeds(P,vmax);let i=0,s=P[0].s,v=v0?Math.min(v0,VL[0]):0,wait=0;cpose(c,P[0]);
 while(i<P.length-1){HB(c);while(G.stop&&(G.ev||G.fire)){yield}
  const a=P[i],b=P[i+1];c.rev=!!b.r;
  let blk=blocked(c,P,i);if(!blk&&window.ROADX&&ROADX.hold&&ROADX.hold(c.g,!!b.r))blk='xw';/* 횡단보도 사람 */
  if(blk&&(blk!=='ppl'||wait<40)){/* 차는 절대 밀고 지나가지 않음 */v=Math.max(0,v-5*DT());wait+=DT();yield;continue}
  if(!blk)wait=0;
  const k=(s-a.s)/Math.max(1e-4,b.s-a.s),lim=VL[i]+(VL[i+1]-VL[i])*Math.max(0,Math.min(1,k));
  const lm=Math.max(lim,.35);v=v<lm?Math.min(lm,v+2*DT()):Math.max(lm,v-4*DT());v=Math.max(v,.3);s+=v*DT();
  while(i<P.length-1&&P[i+1].s<=s){i++;if(P[i].tag||(P[i+1]&&P[i+1].r!==P[i].r)){s=P[i].s;v=0;cpose(c,P[i]);c.rev=false;if(onTag)yield* onTag(P[i].tag||'turn');break}}
  if(i>=P.length-1)break;const e=P[i],f=P[i+1],t=Math.max(0,Math.min(1,(s-e.s)/Math.max(1e-4,f.s-e.s)));
  cpose(c,{x:e.x+(f.x-e.x)*t,z:e.z+(f.z-e.z)*t,yaw:e.yaw+(f.yaw-e.yaw)*t});yield}
 cpose(c,P[P.length-1]);c.rev=false}
function* waitS(sec){let a=0;while(a<sec){a+=DT();yield}}

// ---------- 번호인식 차단기 (사무동 주차장 진입로, z 41) ----------
const BZ=41.0;const BARS=[];CM.BARS=BARS;let OFFST=[];
function makeBar(px,dir,x0,x1,name){const g=new THREE.Group();g.position.set(px,0,BZ);S.scene.add(g);
 const hm=new THREE.MeshStandardMaterial({color:'#e8c21a',roughness:.5}),dm=new THREE.MeshStandardMaterial({color:'#2b2f33',roughness:.6});
 const h=new THREE.Mesh(new THREE.BoxGeometry(.34,1.0,.34),hm);h.position.y=.5;g.add(h);const cap=new THREE.Mesh(new THREE.BoxGeometry(.38,.06,.38),dm);cap.position.y=1.03;g.add(cap);
 const led=new THREE.Mesh(new THREE.BoxGeometry(.06,.12,.12),new THREE.MeshStandardMaterial({color:'#b71c1c',emissive:'#ff1744'}));led.position.set(0,.85,.18);g.add(led);
 const piv=new THREE.Group();piv.position.set(0,.88,0);g.add(piv);const L=Math.abs(x1-x0);
 const stripe=(()=>{const c=document.createElement('canvas');c.width=128;c.height=8;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#d32f2f':'#fafafa';x.fillRect(i*16,0,16,8)}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
 const arm=new THREE.Mesh(new THREE.BoxGeometry(L,.07,.06),new THREE.MeshStandardMaterial({map:stripe,roughness:.5}));arm.position.x=dir*L/2;piv.add(arm);
 g.traverse(m=>{if(m.isMesh){m.castShadow=true}});
 const b={g,piv,led,dir,x0:Math.min(x0,x1),x1:Math.max(x0,x1),ang:0,name};BARS.push(b);if(window.FAC&&FAC.obstacles)FAC.obstacles.push([px-.2,BZ-.2,px+.2,BZ+.2]);return b}
function barScene(){const IN=makeBar(-45.95,-1,-46.1,-49.0,'in'),OUT=makeBar(-52.0,1,-51.85,-49.0,'out');
 // 번호인식 카메라 기둥 + 안내판
 const pm=new THREE.MeshStandardMaterial({color:'#7d8a96',roughness:.5,metalness:.4});const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.6,8),pm);pole.position.set(-45.95,1.3,43.4);S.scene.add(pole);
 const cam=new THREE.Mesh(new THREE.BoxGeometry(.18,.16,.34),new THREE.MeshStandardMaterial({color:'#e9eef2',roughness:.4}));cam.position.set(-46.1,2.5,43.4);cam.rotation.y=-.35;S.scene.add(cam);
 const c=document.createElement('canvas');c.width=360;c.height=200;const x=c.getContext('2d');x.fillStyle='#1f5fbf';x.fillRect(0,0,360,200);x.fillStyle='#fff';x.font='900 46px sans-serif';x.textAlign='center';x.fillText('직원 주차장',180,70);x.font='800 34px sans-serif';x.fillText('차량번호 인식',180,125);x.font='700 28px sans-serif';x.fillText('일단 정지 · 서행 10km/h',180,172);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const sg=new THREE.Mesh(new THREE.PlaneGeometry(.9,.5),new THREE.MeshBasicMaterial({map:t}));sg.position.set(-45.95,1.95,43.46);S.scene.add(sg);
 // 정지선(들어오는 차로·나가는 차로)
 const lm=new THREE.MeshStandardMaterial({color:'#f4f4ee',roughness:.8});[[-47.75,BZ+.75],[-50.25,BZ-.75]].forEach(([px,pz])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(2.3,.01,.3),lm);m.position.set(px,.056,pz);S.scene.add(m)});
 if(window.FAC&&FAC.obstacles)FAC.obstacles.push([-46.0,43.35,-45.9,43.45]);
 return {IN,OUT}}
let BAR=null;
function barTick(dt){if(!BAR)return;for(const b of BARS){let want=false;
  for(const c of CM.cars){if(!c.g.visible)continue;if(c.atBar===b){want=true;break}const Q=rectC(c.g.position.x,c.g.position.z,c.g.rotation.y,CEXT);let z0=1e9,z1=-1e9,x0=1e9,x1=-1e9;for(const p of Q){z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])}/* 차체 어디든 팔 아래(±1.4m)에 걸쳐 있으면 — 모서리만 보면 긴 차체 가운데가 팔 밑에 있을 때 내려왔음 */if(z0<BZ+1.4&&z1>BZ-1.4&&x0<b.x1+.4&&x1>b.x0-.4){want=true;break}}
  const tg=want?1.35:0,sp=dt*1.8;b.ang+=Math.max(-sp,Math.min(sp,tg-b.ang));b.piv.rotation.z=b.dir*b.ang;const up=b.ang>1.2;b.led.material.color.set(up?'#1b5e20':'#b71c1c');b.led.material.emissive.set(up?'#00e676':'#ff1744')}}

// ---------- 승용차 ----------
const CCOL=['#f0f0f0','#15191e','#8b9298','#a3161c','#1e3a6e','#d8d2c4','#3d4a3a','#5a5f66'];
const ROAD_IN=49.6,ROAD_OUT=54.4,XS=108;// 큰길: 들어올 땐 서쪽 방향 차로, 나갈 땐 동쪽 방향 차로 · 화면 밖 x 75
const LANE_X=-43.55,R_PARK=4.5,B_PARK=4.5,/* 옆 차와 0.18m(사이드미러 포함) — 4.5m 곧게 후진한 뒤 반지름 4.5m로 돌아야 안 닿음 */DIN=-47.8,DOUT=-50.4;/* 진입로 4.8m: 들어오는·나가는 차가 미러끼리 안 닿게 2.8m 떨어진 차로 */
function inPath(st){const z=st.z,zr=z-R_PARK;return tPath(XS,ROAD_IN,-PI/2,[{s:XS-(DIN+3.8)},{R:3.8,a:-90},{s:.5},{tag:'bar'},{s:45.3-26.0},{tag:'hold'},{R:8,a:-42.75},{R:8,a:42.75},{s:Math.max(.1,15.14-zr)},{tag:'rev'},{R:R_PARK,a:90,r:1},{s:B_PARK-(st.bk||0),r:1}])}
function outPath(st){const z=st.z,ze=z+R_PARK,zS=Math.max(11,ze);
 // 사무직 칸(z 10 넘음): 곧장 서쪽으로 빠져 진입로에서 좌회전(남쪽) — 통로 남쪽 끝은 사무동이라 S자로 못 빠짐
 if(z>=10)return tPath(LANE_X+R_PARK+B_PARK,z,-PI/2,[{s:(LANE_X+R_PARK+B_PARK)-(DOUT+4.5)},{R:4.5,a:90},{tag:'lot'},{s:Math.max(.1,(BZ-.6-3.83)-(z+4.5))},{tag:'bar'},{s:43.0-(BZ-.6-3.83)},{tag:'yield'},{s:48.4-43.0},{R:6,a:90},{s:XS-(DOUT+6)}]);
 return tPath(LANE_X+R_PARK+B_PARK-(st.bk||0),z,-PI/2,[{s:B_PARK-(st.bk||0)},{R:R_PARK,a:90},{s:Math.max(.05,zS-ze)},{R:8,a:-55.12},{R:8,a:55.12},{tag:'lot'},{s:Math.max(.1,(BZ-.6-3.83)-(zS+13.13))},{tag:'bar'},{s:43.0-(BZ-.6-3.83)},{tag:'yield'},{s:48.4-43.0},{R:6,a:90},{s:XS-(DOUT+6)}])}
function newCar(w,pool){const h=hash(w.name+'car');const kind=h%3===0?'suv':'sedan';const g=new THREE.Group();g.name='출퇴근차:'+w.name;
 const m=S.VEH.make(kind,{color:CCOL[h%CCOL.length],metal:.5});if(m)g.add(m);g.visible=false;S.scene.add(g);
 const c={w,g,kind,ra:RA,ext:CEXT,state:'away',st:null,gen:null,lot:false,atBar:null,pool:pool||'emp'};CM.cars.push(c);CM.VEH.push(g);if(window.CROWD&&CROWD.add){/* 움직이는 장애물로 등록(crowd.js) */try{CROWD.addCar&&CROWD.addCar(g)}catch(e){}}return c}
function carOf(w){return CM.cars.find(c=>c.w===w)}
function stallFor(c){const E=c.pool==='office'?OFFST:FAC.parking.emp;if(c.st)return c.st;const fr=E.find(s=>!s.car||s.car===c);if(fr){fr.car=c;c.st=fr}return c.st}
function freeStall(c){if(c.st&&c.st.car===c)c.st.car=null;c.st=null}
function parkNow(c){const st=stallFor(c);if(!st)return false;const P=inPath(st);cpose(c,P[P.length-1]);c.g.visible=true;c.state='parked';c.gen=null;c.lot=false;return true}
function carAway(c){c.g.visible=false;c.state='away';c.gen=null;c.lot=false;c.atBar=null;freeStall(c)}
const lotBusy=me=>CM.cars.some(o=>o!==me&&o.lot&&o.g.visible);
const dayLog={};const once=(k,t,cls)=>{if(dayLog[k]===G.day)return;dayLog[k]=G.day;S.log(t,cls||'flow')};
function* carIn(c,j0){const st=stallFor(c);if(!st){carAway(c);return}const P0=inPath(st),P=j0?P0.slice(j0):P0;c.state='in';
 {const p=P[0],Qs=rectC(p.x+Math.sin(p.yaw)*c.ra,p.z+Math.cos(p.yaw)*c.ra,p.yaw,c.ext,.4,.2);let wt=0;while(othersV(c).some(o=>sat(Qs,o.q))&&wt<900){wt+=DT();yield}}/* 나타날 자리에 다른 차가 있으면 안 보이는 채로 기다림(같은 자리에 겹쳐 나타나던 문제) */
 c.g.visible=true;
 yield* follow(c,P,11,function*(tag){
  if(tag==='bar'){const b=BAR.IN;c.atBar=b;yield* waitS(.6);let a=0;while(b.ang<1.2&&a<20){a+=DT();yield}once('lpr','직원 주차장 — 차량번호 인식 차단기 열림, 출근 차량 차례로 들어옴');yield* waitS(.3);c.atBar=null}
  else if(tag==='hold'){while(lotBusy(c))yield;c.lot=true}
  else if(tag==='rev'){yield* waitS(.8)}else yield* waitS(.3)},j0&&P[0].z>46?11:0);
 c.state='parked';c.lot=false}
function* carOut(c){const st=c.st;if(!st){carAway(c);return}
 // 주차장 안: 다른 차가 빠져나가는 중이면(내 칸 근처나 북쪽) 기다렸다 출발
 while(CM.cars.some(o=>o!==c&&o.lot&&o.g.visible&&(o.state==='in'||(o.g.position.z<st.z+5&&o.g.position.z>st.z-12))))yield;/* 내 칸 가까이(북쪽 12m 안)에서 움직이는 차만 기다림 — 더 먼 차는 내 뒤를 따라옴 */
 c.lot=true;c.state='out';yield* waitS(1.2);const P=outPath(st);freeStall(c);
 yield* follow(c,P,11,function*(tag){
  if(tag==='lot'){c.lot=false}
  else if(tag==='bar'){const b=BAR.OUT;c.atBar=b;yield* waitS(.5);let a=0;while(b.ang<1.2&&a<20){a+=DT();yield}c.atBar=null}
  else if(tag==='yield'){let a=0;while(!roadClear(c)&&a<60){a+=DT();yield}yield* waitS(.3)}
  else yield* waitS(.2)});
 carAway(c)}
// 큰길 합류 전: 진입로 앞 구간(x -62~-24)에 차가 있거나, 서쪽으로 오는 차가 가까우면 기다림
function roadClear(me){for(const o of othersV(me)){const x=o.o.position.x,z=o.o.position.z;if(z<46||z>58)continue;if(x>-64&&x<-24)return false;
 const ud=o.o.userData,lx=ud._cmLX;const moving=lx!=null&&Math.abs(lx-x)>.01;if(moving&&x>=-24&&x<4&&lx>x&&z<52.5)return false}return true}
function trackMove(){for(const o of [S.truck,S.bus,S.amb,S.pol,S.insp,...(S.SITE_VEHICLES||[]),...(S.MOVERS||[]),...CM.cars.map(c=>c.g),...CM.bikes.map(b=>b.g)]){if(!o)continue;const u=o.userData;if(u._cmT!==FRN_){u._cmLX=u._cmX;u._cmX=o.position.x;u._cmT=FRN_}}}
let FRN_=0;
// 지도 끝(큰길 x 108)에서 나타날 때: 방금 다른 차·자전거가 나타났으면(같은 프레임에 둘이 겹쳐 나타나던 문제) 6초 기다림
const SPN={};const spawnBusy=(me,z,dz,dx)=>(G.simT||0)-(SPN[z]||-99)<6||othersV(me).some(o=>Math.abs(o.o.position.z-z)<dz&&Math.abs(o.o.position.x-XS)<dx);

// ---------- 자전거 ----------
const BEXT=[-.32,.32,-.9,.9];
function bikeModel(col){const g=new THREE.Group();const fm=new THREE.MeshStandardMaterial({color:col,roughness:.4,metalness:.4}),rb=new THREE.MeshStandardMaterial({color:'#1b1b1b',roughness:.85}),bk=new THREE.MeshStandardMaterial({color:'#222',roughness:.6});
 const wg=new THREE.TorusGeometry(.33,.032,6,18);const wheels=[];[-.52,.52].forEach(z=>{const p=new THREE.Group();p.position.set(0,.36,z);g.add(p);const t=new THREE.Mesh(wg,rb);t.rotation.y=PI/2;p.add(t);
  const sp=new THREE.Mesh(new THREE.BoxGeometry(.02,.6,.02),bk);p.add(sp);const sp2=sp.clone();sp2.rotation.x=PI/2;p.add(sp2);wheels.push(p)});
 const tube=(z0,y0,z1,y1,r)=>{const L=Math.hypot(z1-z0,y1-y0);const m=new THREE.Mesh(new THREE.CylinderGeometry(r||.02,r||.02,L,6),fm);m.position.set(0,(y0+y1)/2,(z0+z1)/2);m.rotation.x=Math.atan2(z1-z0,y1-y0);g.add(m)};
 tube(-.52,.36,-.05,.72);tube(-.05,.72,.42,.7);tube(-.05,.72,0,.36);tube(0,.36,-.52,.36);tube(0,.36,.45,.7);tube(.45,.7,.52,.36);tube(.42,.7,.45,.95,.018);
 const sad=new THREE.Mesh(new THREE.BoxGeometry(.12,.05,.24),bk);sad.position.set(0,.78,-.08);g.add(sad);const hb=new THREE.Mesh(new THREE.BoxGeometry(.52,.03,.03),bk);hb.position.set(0,.96,.45);g.add(hb);
 g.traverse(m=>{if(m.isMesh)m.castShadow=true});g.userData.wheels=wheels;return g}
const BCOL=['#1e5aa8','#2e7d32','#c62828','#f2c230','#6a1b9a','#455a64'];
function newBike(w){const h=hash(w.name+'bike');const g=bikeModel(BCOL[h%BCOL.length]);g.name='출퇴근자전거:'+w.name;g.visible=false;S.scene.add(g);
 const b={w,g,state:'away',slot:null,docked:false,rider:null,gen:null,last:null};g.userData.crOwn=p=>p===b.w||p===b.rider||p===b.holder;/* crowd.js: 타는 사람·끄는 사람은 자기 자전거에 안 밀림 */CM.bikes.push(b);return b}
function bikeOf(w){return CM.bikes.find(b=>b.w===w)}
function spin(b){const p=b.g.position;if(b.last){const d=Math.hypot(p.x-b.last.x,p.z-b.last.z);const f=V(Math.sin(b.g.rotation.y),0,Math.cos(b.g.rotation.y));const sg=((p.x-b.last.x)*f.x+(p.z-b.last.z)*f.z)<0?-1:1;if(d<3)b.g.userData.wheels.forEach(wh=>wh.rotation.x+=sg*d/.36)}b.last=p.clone()}
function slotFor(b){const L=FAC.parking.bikeSlots||[];if(b.slot)return b.slot;const s=L.find(s=>!s.used||s.used===b);if(s){s.used=b;b.slot=s}return b.slot}
function dockNow(b){const s=slotFor(b);if(!s)return false;b.g.position.set(s.p.x,0,s.p.z);b.g.rotation.y=PI/2;b.g.visible=true;b.docked=true;b.state='docked';b.holder=null;spin(b);return true}
function bikeAway(b){b.gen=null;b.g.visible=false;b.docked=false;b.state='away';b.holder=null;if(b.slot){b.slot.used=null;b.slot=null}if(b.rider){b.rider.root.visible=false}}
function riderOf(b){const w=b.w;if(!b.rider){const r=S.makePerson(w.tpl||'worker_m',Object.assign({},w.colors));r._cmRider=true;if(window.CROWD&&CROWD.exempt)CROWD.exempt(r,true);r.root.visible=false;b.rider=r}
 // 지금 옷(사복) 색 그대로
 const cols={};w.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.name)cols[m.name]=m.color})});
 b.rider.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(cols[m.name])m.color.copy(cols[m.name])})});return b.rider}
const SEAT_Y=.5;// 앉은 자세 몸을 안장 높이로
function seat(b){const r=b.rider;if(!r)return;r.root.position.set(b.g.position.x-Math.sin(b.g.rotation.y)*.12,SEAT_Y,b.g.position.z-Math.cos(b.g.rotation.y)*.12);r.root.rotation.y=b.g.rotation.y}
function* ride(b,pts,spd){for(const pt of pts){while(true){HB(b);while(G.stop&&(G.ev||G.fire))yield;const p=b.g.position;const dx=pt.x-p.x,dz=pt.z-p.z,L=Math.hypot(dx,dz);if(L<.05)break;
  // 앞에 차가 있으면 멈춤
  const yaw=Math.atan2(dx,dz);const Q=rectC(p.x+Math.sin(yaw)*2.2,p.z+Math.cos(yaw)*2.2,yaw,[-.5,.5,-1.6,1.6]);if(othersV(b).some(o=>sat(Q,o.q))){yield;continue}
  {const Qp=rectC(p.x+Math.sin(yaw)*1.5,p.z+Math.cos(yaw)*1.5,yaw,[-.55,.55,-1.0,1.0]);if(people().some(q=>inQuad(Qp,q.x,q.z))){b.pw=(b.pw||0)+DT();if(b.pw<12){yield;continue}}else b.pw=0}
  let df=yaw-b.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));b.g.rotation.y+=df*Math.min(1,DT()*4);const st=Math.min(L,spd*DT());p.x+=dx/L*st;p.z+=dz/L*st;spin(b);seat(b);yield}}}
// 끌고 걷기: 사람 오른쪽 앞에 자전거
function bikeFree(x,z,f){const Q=rectC(x,z,f,BEXT,.04);const S2=window.CROWD&&CROWD.solidAt;if(!S2)return true;for(const [px,pz] of Q)if(S2(px,pz))return false;return !S2((Q[0][0]+Q[2][0])/2,(Q[0][1]+Q[2][1])/2)}
function hold(b){const w=b.w,r=w.root;const f=r.rotation.y,sf=Math.sin(f),cf=Math.cos(f);const px=r.position.x,pz=r.position.z;
 // 오른쪽 앞(기본) → 막히면 왼쪽 앞 → 그래도 막히면 바로 앞(사람 앞 0.95m). 옆이 바뀔 땐 한 번에 안 튀게 조금씩
 const C=[[.45,.42],[.45,-.42],[.95,0]];let pick=b.hs!=null?b.hs:0;if(!bikeFree(px+sf*C[pick][0]-cf*C[pick][1],pz+cf*C[pick][0]+sf*C[pick][1],f)){for(let k=0;k<C.length;k++){if(bikeFree(px+sf*C[k][0]-cf*C[k][1],pz+cf*C[k][0]+sf*C[k][1],f)){pick=k;break}}}b.hs=pick;
 const tx=px+sf*C[pick][0]-cf*C[pick][1],tz=pz+cf*C[pick][0]+sf*C[pick][1];const q=b.g.position;const d=Math.hypot(tx-q.x,tz-q.z);
 if(d>1.5||!b.g.visible){q.set(tx,0,tz)}else{const k=Math.min(1,DT()*6+.25);q.x+=(tx-q.x)*k;q.z+=(tz-q.z)*k;q.y=0}b.g.rotation.y=f;spin(b)}
function* walkBike(w,b,to){const g=S.walk(w,to);while(true){HB(w);HB(b);const r=g.next();hold(b);if(r.done)break;yield}}
function* walkPts(w,pts,b){for(const p of pts){if(b)yield* walkBike(w,b,p.clone());else{const g=S.walk(w,p.clone());while(true){HB(w);if(g.next().done)break;yield}}}}

// ---------- 누구나(사무직·식당·청소·보전·경비 교대 등): 지도 끝에서 와서 지도 끝으로 감 ----------
// 걸어오는 사람은 서쪽 끝 보도(x -104)에서 큰길 북쪽 보도를 따라 걸어와 보행자 출입문으로, 차로 오는 사람은 직원·사무직 주차장에 대고 보행로로
const EDGE_X=-104,SWZ=46.6;// 걸어서 오가는 사람: 보도 서쪽 끝(-31)에서 북쪽 정류장 지붕 뒤가 울타리에 붙어 막혀 있어(길찾기로 못 지나감) 정류장 앞 보도(z 47.6)로 곧게 지나감
const CLONES=[];const BUSY=new Set();// 이 파일이 만든 사람(경비 교대 등) — 믹서·회전은 여기서 돌림
function carNearCrossing(){for(const c of CM.cars){if(!c.g.visible||c.state==='parked')continue;const q=c.g.position;if(q.x>-56&&q.x<-41&&q.z>42&&q.z<52)return true}return false}
function* walkLine(p,to){S.play(p,'Walk');let bestL=1e9,stall=0;while(true){HB(p);const q=p.root.position;const dx=to.x-q.x,dz=to.z-q.z,L=Math.hypot(dx,dz);if(L<.05)break;
  /* 2026-12-10: 끝점 몇 십 cm 앞에서 옆 사람·울타리에 밀려 못 닿으면(가까이 와서 1.5초 제자리) 다음 구간으로 — 저녁에 맵 끝(-104)·정류장 앞(-31,47.7)에서 18:30까지 서 있던 것 */if(L<bestL-.02){bestL=L;stall=0}else stall+=DT();if(L<.8&&stall>1.5||stall>6&&p.cur!=='Idle')break;/* 멀리서도 6초 넘게 한 걸음도 못 나가면(밀려서 제자리 걸음) 다음 구간으로 — 영양사가 (-31,45.7)에서 18:30까지 제자리 걸음 */
  const nx=q.x+Math.sign(dx)*1.2;if(((nx>-52.4&&nx<-45.6)&&!(q.x>-52.4&&q.x<-45.6))&&carNearCrossing()&&(p._xw=(p._xw||0)+DT())<8){S.play(p,'Idle');yield;continue}p._xw=0;// 진입로 건너기 전 차 오면 기다림 — 최대 8초(진입로에 줄 선 차가 사람을 기다리고 사람은 차를 기다려 둘 다 서 있던 것: 저녁에 영양사·청소원이 x -45에서 몇십 분 섬 — 차는 앞길에 사람이 있으면 멈춤)
  if(p.cur!=='Walk')S.play(p,'Walk');const st=Math.min(L,(p.spd||1.35)*DT());q.x+=dx/L*st;q.z+=dz/L*st;q.y=.15;p.root.rotation.y=Math.atan2(dx,dz);p._yT=null;yield}S.play(p,'Idle')}
const ROLE_CAR={'사장':1,'생산팀장':1,'품질팀장':1,'안전관리자':1,'경리':1,'영양사':1};
function modeOf(p){if(MODE[p.name])return MODE[p.name];let m='walk';if(ROLE_CAR[p.role]||(p.mt&&hash(p.name+'mt')%3!==0))m='car';MODE[p.name]=m;return m}
function poolOf(p){return (S.OFF||[]).includes(p)&&p.role!=='안전관리자'?'office':'emp'}
const IN_PTS=st=>[V(-39.1,0,st.walk.z+.01),V(-39.1,0,23.2),V(-38.3,0,24.25),V(-33.3,0,24.25)];
function* come(p,opt){opt=opt||{};const md=opt.mode||modeOf(p);HB(p);p._cmBusy=true;BUSY.add(p);
 try{if(md==='car'&&S.VEH&&S.VEH.ready){const c=carOf(p)||newCar(p,opt.pool||poolOf(p));
   if(c.state!=='parked'){const _w0=SIM.now();while(SIM.now()-_w0<10&&spawnBusy(c,ROAD_IN,3,14)){HB(p);yield}SPN[ROAD_IN]=G.simT||0;c.gen=carIn(c,0);const _s1=SIM.now();while(c.gen){HB(p);if(SIM.now()-_s1>20){c.gen=null;if(!parkNow(c))carAway(c);break}yield}}/* 막히면 3분·20분 뒤 넘어감(교착 방지) */
   if(c.st){const st=c.st;p.root.position.set(st.walk.x,.15,st.walk.z);p.root.rotation.y=PI;p.root.visible=true;if(p.g)p.g.visible=true;p.v=0;S.play(p,'Idle');yield* waitS(.5);yield* walkPts(p,IN_PTS(st));if(opt.dest)yield* walkPts(p,[opt.dest]);return true}}
  p.root.position.set(EDGE_X,.15,SWZ+((hash(p.name)%5)-2)*.12);p.root.visible=true;if(p.g)p.g.visible=true;p.v=0;
  yield* walkLine(p,V(-31,0,SWZ));yield* walkLine(p,V(-31.1,0,47.75));yield* walkLine(p,V(-23.2,0,47.75));yield* walkPts(p,[V(-15,0,46.9),V(-15,0,45.0)]);if(opt.dest)yield* walkPts(p,[opt.dest]);return true}
 finally{p._cmBusy=false}}
function* go(p){HB(p);const c=carOf(p);p._cmBusy=true;BUSY.add(p);
 try{if(c&&c.state==='parked'&&c.st){const st=c.st;yield* walkPts(p,IN_PTS(st).reverse().concat([st.walk]));S.face(p,-PI/2);yield* waitS(.4);p.root.visible=false;p.state='home';c.boarded=G.day;if(!c.gen&&c.state==='parked')c.gen=carOut(c);return true}
  yield* walkPts(p,[V(-15,0,45.0),V(-15,0,46.9),V(-23.2,0,47.75)]);yield* walkLine(p,V(-31.1,0,47.75));yield* walkLine(p,V(-31,0,SWZ));yield* walkLine(p,V(EDGE_X,0,SWZ));p.root.visible=false;p.state='home';return true}
 finally{p._cmBusy=false}}
CM.come=come;CM.go=go;CM.modeOf=modeOf;CM.walkIn=function*(p){yield* come(p,{mode:'walk'})};
// 경비 교대(주간·야간): 매일 07:30쯤 주간 경비원이 서쪽 끝에서 걸어와 경비실로 들어가고, 야간 경비원이 경비실에서 나와 걸어서 감(경비실 안 경비원 모형은 그대로)
const GSW={day:-1,gen:null,A:null,B:null};
function guardClone(nm){const m=S.makePerson('guard',{Black:'#1b2230',Shirt:'#2e3a4f',Details:'#dfe6ea',Skin:'#e2ae84',Hair:'#222'});Object.assign(m,{name:nm,role:'경비 교대',exempt:true,dead:false,absent:0,state:'home'});
 try{if(typeof capOn==='function')capOn(m,'#1f2d4d')}catch(e){}m.root.visible=false;CLONES.push(m);return m}
function* guardSwap(){const gd=S.SITE&&S.SITE.guard;if(!gd)return;const inN=gd.name||'박경비',outN='이경비';/* 주간 박경비(site.js 경비원) ↔ 야간 이경비 */
 if(!GSW.A)GSW.A=guardClone(inN);if(!GSW.B)GSW.B=guardClone(outN);const A=GSW.A,B=GSW.B;A.name=inN;B.name=outN;const door=V(5.0,0,42.86);
 A.root.position.set(EDGE_X,.15,SWZ);A.root.visible=true;yield* walkLine(A,V(-31,0,SWZ));yield* walkLine(A,V(-31.1,0,47.75));yield* walkLine(A,V(-23.2,0,47.75));yield* walkPts(A,[V(-15,0,46.9),V(-15,0,45.0),door]);
 A.root.visible=false;S.log(`경비 교대 — 야간 경비원 ${outN} 퇴근, 주간 경비원 ${inN} 경비실 들어가 인계 일지 확인`,'flow');
 B.root.position.set(door.x,.15,door.z);B.root.visible=true;S.play(B,'Idle');yield* waitS(1);yield* walkPts(B,[V(-15,0,45.0),V(-15,0,46.9),V(-23.2,0,47.75)]);yield* walkLine(B,V(-31.1,0,47.75));yield* walkLine(B,V(-31,0,SWZ));yield* walkLine(B,V(EDGE_X,0,SWZ));B.root.visible=false}
// ---------- 출근 (index.html brainCommute 앞부분) — true면 버스 대신 이 흐름으로 옴 ----------
function lateOf(w){const m=w._m;return m&&m.late?m.late:0}
function* arrive(w,i){let a=0;while(!INIT&&a<6){a+=G.dt||.016;yield}if(!INIT)return false;const md=CM.mode(w);if(md==='bus')return false;
 if(md==='car'){let q=0;while(!(S.VEH&&S.VEH.ready)&&q<10){q+=G.dt||.016;yield}if(!(S.VEH&&S.VEH.ready))return false}
 const k=S.W.filter(o=>CM.mode(o)===md).indexOf(w);const late=lateOf(w);const fresh0=!late&&G.t<6*60+5.6;
 const t0=late?Math.max(late-4,6*60+5):(md==='car'&&fresh0)?0:6*60+5+k*(md==='car'?.7:.9);while(G.t<t0)yield;
 w.state='arr';HB(w);
 if(md==='car'){const c=carOf(w)||newCar(w);if(c.state==='parked'){/* 이미 와 있음(이어하기) */}else{
   // 06:05 시작 때는 차들이 이미 오는 중(첫 차는 막 주차, 다음은 주차장 안·차단기 앞·큰길) — 출근 차가 버스보다 일찍 오는 실제 모습, 06:45 체조까지 시간 맞춤
   const fresh=fresh0;let j0=0;const st0=stallFor(c);
   if(fresh&&st0){const P=inPath(st0);const ti=t=>P.findIndex(p=>p.tag===t);
    if(k===0){parkNow(c)}else if(k===1){j0=ti('hold')+1;c.lot=true}else if(k===2){j0=Math.max(1,ti('bar')-4)}else{const xs=-28+(k-3)*24;if(xs<52)j0=Math.max(1,P.findIndex(p=>p.x<=xs))}}
   else{const _w0=SIM.now();while(SIM.now()-_w0<10&&spawnBusy(c,ROAD_IN,3,14)){HB(w);yield}SPN[ROAD_IN]=G.simT||0}/* 큰길 진입 대기 최대 3분(서 있는 차 때문에 영원히 기다리던 문제) */
   if(c.state!=='parked'){c.gen=carIn(c,j0);const _s0=SIM.now();while(c.gen){HB(w);if(SIM.now()-_s0>20||G.t>6*60+44){c.gen=null;if(!parkNow(c))carAway(c);break}yield}}}/* 주차장 안에서 서로 기다리다 막히면(교착) 20분 뒤 바로 주차 처리 */
  if(!c.st||c.state!=='parked'){carAway(c);/* 주차 칸이 없거나 차가 못 들어오면 — 근처에 대고 서쪽 끝 보도에서 걸어 들어옴(갑자기 생기지 않게) */
   outfitPlain(w);w.root.position.set(EDGE_X,.15,SWZ);w.root.visible=true;if(w.g)w.g.visible=true;w.v=0;S.play(w,'Idle');
   yield* walkLine(w,V(-31,0,SWZ));yield* walkLine(w,V(-31.1,0,47.75));yield* walkLine(w,V(-23.2,0,47.75));yield* walkPts(w,[V(-15,0,46.9),V(-15,0,45.0)]);w.state='in';return true}
  const st=c.st;if(w._m)w._m.late=0;outfitPlain(w);w.root.position.set(st.walk.x,.15,st.walk.z);w.root.rotation.y=PI;w.root.visible=true;w.v=0;S.play(w,'Idle');
  once('carIn','출근 — 자가용 출근자들 직원 주차장에 후면주차하고 보행로로 걸어옴','life');
  if(late&&G.t>6*60+45)S.log(`[지각] ${w.name} — ${fmt(G.t)} 차로 도착, 서둘러 들어옴`,'life');
  yield* waitS(.6);yield* walkPts(w,[V(-39.1,0,st.walk.z+.01),...FAC.parking.empRoute]);if(G.t<6*60+40)S.log(`${w.name} — 직원 출입문에서 출입카드 찍고 탈의실로`,'life');}
 else{const b=bikeOf(w)||newBike(w);if(b.gen){b.gen=null;try{bikeAway(b)}catch(e){}}/* 어젯밤 퇴근 길이 덜 끝난 자전거는 아침에 정리(아침에 반대로 퇴근길을 달리던 문제) */const s=slotFor(b);if(!s){w.state='in';return false}
  if(b.state!=='docked'){
   {const _w0=SIM.now();while(SIM.now()-_w0<10&&spawnBusy(b,47.6,2.5,6)){HB(w);yield}SPN[47.6]=G.simT||0}
   {const Qs=rectC(XS,47.6,-PI/2,BEXT,.4,.2);let wt=0;while(othersV(b).some(o=>sat(Qs,o.q))&&wt<900){wt+=DT();HB(w);yield}}
   outfitPlain(w);const r=riderOf(b);b.g.position.set(XS,0,47.6);b.g.rotation.y=-PI/2;b.g.visible=true;b.docked=false;b.state='ride';b.last=null;r.root.visible=true;S.replay(r,'SitDown');r.mixer.update(5);seat(b);
   const it=ride(b,[V(-8.6,0,47.6)],4.5);while(true){HB(w);if(it.next().done)break;yield}
   r.root.visible=false;if(w._m)w._m.late=0;w.root.position.set(-8.7,.15,47.55);w.root.rotation.y=-PI/2;w.root.visible=true;w.v=0;S.play(w,'Idle');b.state='push';b.holder=w;hold(b);
   once('bikeIn','출근 — 자전거 출근자, 보행자 출입문 밖에서 내려 끌고 들어와 보관대에 세움','life');
   yield* waitS(.5);yield* walkPts(w,[V(-10.6,0,47.2),V(-15.0,0,47.0),V(-13.6,0,45.0),s.stand],b);/* (-13.6,45): 복지 신관 동쪽 보행로 */
   S.face(w,PI/2);yield* waitS(.4);// 칸에 밀어 넣기
   const st=b.g.position.clone();for(let t=0;t<1;t+=DT()/.8){b.g.position.lerpVectors(st,V(s.p.x,0,s.p.z),t);let dy=PI/2-b.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));b.g.rotation.y+=dy*Math.min(1,DT()*6);spin(b);HB(w);yield}
   dockNow(b);S.replay(w,'PickUp');yield* waitS(.6);S.play(w,'Idle')}
  else{outfitPlain(w);w.root.position.set(s.stand.x,.15,s.stand.z);w.root.visible=true}}
 w.state='in';
 // 출근 시간이 지났으면(지각) 탈의실에 들렀다 바로 작업으로 — 출근 중이면 life.js가 탈의실·TBM으로 데려감
 if(!(PH()==='출근'||PH()==='TBM')){const Lk=window.FAC&&(w.sex==='F'?FAC.lockerF:FAC.locker);if(Lk){yield* walkPts(w,[Lk.door]);w._lkIn=G.day;yield* waitS(2)}}
 return true}
function outfitPlain(w){try{if(typeof outfit==='function')outfit(w,true)}catch(e){}}
function fmt(t){const h=Math.floor(t/60),m=Math.floor(t%60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')}

// ---------- 퇴근 (index.html brainHome 앞부분) — true면 버스 안 타고 이 흐름으로 감 ----------
function* leave(w){if(!INIT)return false;const md=CM.mode(w);if(md==='bus')return false;const sp0=w.spd;w.spd=Math.max(sp0||1.3,1.7);/* 퇴근길은 조금 서둘러 걸음 */try{return yield* leave0(w,md)}finally{w.spd=sp0}}
function* leave0(w,md){HB(w);
 if(md==='car'){const c=carOf(w);if(!c||c.state!=='parked'||!c.st)return false;const st=c.st;
  const route=FAC.parking.empRoute.slice().reverse();yield* walkPts(w,[...route,V(-39.1,0,st.walk.z+.01),st.walk]);/* 직원 출입문(출입카드) → 보행로 → 차 */
  S.face(w,-PI/2);yield* waitS(.5);w.root.visible=false;w.state='home';c.boarded=G.day;
  once('carOut','퇴근 — 자가용 출퇴근자들 보행로로 주차장까지 걸어가 차를 타고 나감','life');
  c.gen=carOut(c);return true}
 const b=bikeOf(w);if(!b||b.state!=='docked'||!b.slot)return false;const s=b.slot;
 yield* walkPts(w,[FAC.parking.bikeRoute[0],FAC.parking.bikeRoute[1],s.stand]);S.face(w,PI/2);yield* waitS(.3);S.replay(w,'PickUp');yield* waitS(.5);S.play(w,'Idle');
 b.docked=false;b.state='push';b.holder=w;const st=b.g.position.clone();// 칸에서 빼기
 for(let t=0;t<1;t+=DT()/.7){HB(w);const f=w.root.rotation.y;const tx=w.root.position.x+Math.sin(f)*.45-Math.cos(f)*.42,tz=w.root.position.z+Math.cos(f)*.45+Math.sin(f)*.42;b.g.position.lerpVectors(st,V(tx,0,tz),t);spin(b);yield}
 if(b.slot){b.slot.used=null;b.slot=null}
 yield* walkPts(w,[V(-13.6,0,45.0),V(-15.0,0,47.0),V(-19.6,0,47.3)],b);S.face(w,-PI/2);yield* waitS(.4);
 const r=riderOf(b);w.root.visible=false;w.state='home';b.holder=null;b.g.position.set(-19.9,0,48.3);b.g.rotation.y=-PI/2;b.state='ride';r.root.visible=true;S.replay(r,'SitDown');r.mixer.update(5);seat(b);
 once('bikeOut','퇴근 — 자전거 출퇴근자, 보관대에서 자전거 꺼내 끌고 나가 큰길 가장자리로 타고 감','life');
 b.gen=(function*(){yield* ride(b,[V(-21,0,48.75),V(-33.5,0,48.75),V(-35.5,0,47.6),V(-108,0,47.6)],4.8)/* 북쪽 정류장 앞은 차도 가장자리(roadx.js), 그 서쪽은 길가(트럭 차로와 안 겹침) */;bikeAway(b)})();return true}

// ---------- 매 프레임 ----------
let chkT=0;
function tick(){{FRN_++;const n=performance.now(),rd=lastN?Math.min(.05,(n-lastN)/1000):0;lastN=n;DTV=G.dt>0?G.dt:(PH()==='밤'&&G.t>=16*60?Math.min(.25,rd*Math.min(G.speed||1,12)*6):0);/* 밤은 시계가 아주 빨리 가므로 남은 차도 빨리 빠져나감 */const dt=DTV;trackMove();barTick(Math.max(dt,0));
  for(const c of CM.cars){if(c.gen){const r=c.gen.next();if(r.done)c.gen=null}}
  if(GSW.gen){const r=GSW.gen.next();if(r.done)GSW.gen=null}else if(GSW.day!==G.day&&PH()==='작업'&&G.t>=7*60+30&&G.t<9*60&&!G.fire&&!G.ev&&!G.closedToday){GSW.day=G.day;GSW.gen=guardSwap()}
  if(PH()==='밤'&&GSW.gen){GSW.gen=null;CLONES.forEach(m=>m.root.visible=false)}
  for(const m of CLONES)if(m.root.visible){try{if(typeof turnStep==='function')turnStep(m)}catch(e){}m.mixer.update(rd*Math.min(G.speed||1,12))}
  for(const b of CM.bikes){if(b.gen){const r=b.gen.next();if(r.done)b.gen=null}}
  chkT+=dt;if(chkT>.5||(PH()==='밤'&&G.t<16*60)){chkT=0;fallbacks()}}}
function bikeLeave(b){// 사람 없이 남은 자전거: 보도에서 타고 서쪽으로(16:44 정리·밤)
 if(b.slot){b.slot.used=null;b.slot=null}const r=riderOf(b);b.docked=false;b.holder=null;b.g.position.set(-19.9,0,48.3);b.g.rotation.y=-PI/2;b.g.visible=true;b.state='ride';b.last=null;r.root.visible=true;S.replay(r,'SitDown');r.mixer.update(5);seat(b);
 b.gen=(function*(){yield* ride(b,[V(-21,0,48.75),V(-33.5,0,48.75),V(-35.5,0,47.6),V(-108,0,47.6)],4.8)/* 북쪽 정류장 앞은 차도 가장자리(roadx.js), 그 서쪽은 길가(트럭 차로와 안 겹침) */;bikeAway(b)})()}
function fallbacks(){const ph=PH(),t=G.t,hb=G.simT||0;
 if(ph==='밤'){if(t<16*60){CM.cars.forEach(c=>{if(c.state!=='away')carAway(c)});CM.bikes.forEach(b=>{if(b.state!=='away')bikeAway(b)});return}
  // 저녁 밤: 주인 없이 남은 차·자전거도 마저 나감 — 주인이 아직 걸어오는 중(보임)이면 기다림(밤도 낮 빠르기, 2026-12-10). 18:30(S.EVE.HARD) 뒤엔 그냥 나감
 // (밤 안) 18:30(S.EVE.HARD): 퇴근길이 아직 남은 사람(사무직·식당·청소·보전 등 — 길이 막힘)은 마지막 안전장치로 정리 — 차는 위에서 혼자 나감 (예전 16:47: 밤엔 시뮬이 멈춰서)
 if(S.eveAfter&&S.eveAfter(S.EVE.HARD))for(const p of BUSY){if(!p._cmBusy){BUSY.delete(p);continue}if(p.root.visible&&!S.W.includes(p)){p.root.visible=false;p.state='home';const c=carOf(p);if(c&&c.state==='parked'&&!c.gen){c.boarded=G.day;c.gen=carOut(c)}}}
  const late=S.eveAfter?S.eveAfter(S.EVE.HARD):true,away=o=>!o||!o.root||!o.root.visible||late;
  CM.cars.forEach(c=>{if(c.state==='parked'&&!c.gen&&away(c.w)){c.boarded=G.day;c.gen=carOut(c)}else if(c.state==='in'&&!c.gen)carAway(c)});
  CM.bikes.forEach(b=>{if((b.state==='docked'||b.state==='push')&&!b.gen&&(away(b.w)||b.state==='push'&&(G.simT||0)-(b.w&&b.w._cmHB||0)>3))bikeLeave(b)});return}
 // 작업자 말고 차 주인(사무직·영양사·보전): 걸음이 끊겨 사람만 사라졌으면 차는 혼자 나감 / 이어하기로 일하고 있는데 차가 없으면 칸에 세움
 for(const c of CM.cars){const w=c.w;if(S.W.includes(w))continue;if(c.state==='parked'&&!w.root.visible&&!c.gen&&!w._cmBusy&&(t>=16*60+44||(w.state==='home'&&c.boarded!==G.day&&hb-(w._cmHB||0)>3&&t>=15*60))){c.boarded=G.day;c.gen=carOut(c)}}
 for(const w of (S.OFF||[])){if(w.dead||!w.root.visible||w._cmBusy||!(S.VEH&&S.VEH.ready)||t>=16*60+20)continue;const c=carOf(w);if(!c||c.state==='away')parkNow(c||newCar(w,poolOf(w)))}
 for(const w of S.W){const md=CM.mode(w);if(md==='bus'||w.dead)continue;
  if(md==='car'){const c=carOf(w);
   // 이어하기·낮 시작: 일하고 있는데 차가 없으면 칸에 세워 둠
   if(w.root.visible&&w.state!=='home'&&w.state!=='arr'&&(!c||c.state==='away')&&t<16*60+30&&S.VEH&&S.VEH.ready){parkNow(c||newCar(w));continue}
   if(!c)continue;
   // 퇴근 걸음이 끊겨(16:44 정리 등) 사람만 사라졌으면 차는 혼자 나감(밤 전에)
   if(c.state==='parked'&&!w.root.visible&&w.state==='home'&&!c.gen&&(t>=16*60+44||(ph==='퇴근'&&hb-(w._cmHB||0)>3&&c.boarded!==G.day))){c.boarded=G.day;c.gen=carOut(c)}
   // 출근 흐름이 끊겨 사람이 안 보이는 채로 남았으면 차 옆에 나타나게
   if(c.state==='parked'&&!w.root.visible&&(w.state==='in'||w.state==='arr')&&hb-(w._cmHB||0)>3&&c.st&&!w.absent){w.root.position.set(c.st.walk.x,.15,c.st.walk.z);w.root.visible=true;w.state='in'}}
  else{const b=bikeOf(w);
   if(w.root.visible&&w.state!=='home'&&w.state!=='arr'&&(!b||b.state==='away')&&t<16*60+30){dockNow(b||newBike(w));continue}
   if(!b)continue;
   if(b.state==='push'&&hb-(b.w._cmHB||0)>1.5&&!b.gen){// 끌던 사람이 다른 일로 끌려감 → 자전거는 보관대로(출근) / 치움(퇴근)
    if(ph==='퇴근')bikeLeave(b);else dockNow(b)}
   if(b.state==='ride'&&!b.gen&&hb-(b._cmHB||0)>1.5)bikeAway(b);
   if(b.state==='docked'&&!w.root.visible&&w.state==='home'&&t>=16*60+44&&!b.gen)bikeLeave(b)}}}

// ---------- 시작 ----------
function ready(){return S.W&&S.W.length>=13&&window.FAC&&FAC.parking&&FAC.parking.emp&&FAC.navReady&&typeof tPath==='function'&&S.SITE&&S.TR}
// index.html 본 스크립트는 블록 안이라 machines에 못 넣음 → 매 프레임 따로 돎(DT()는 그 프레임 값, 밤엔 0)
function init(){assign();capCars();BAR=barScene();
 // 사무직 차: 늘 서 있던 차 4대(index.html PARKED)는 치우고, 사무직도 출근 때 차를 몰고 와 사무직 칸에 댐
 const SP=FAC.parking.spaces.filter(s=>s.office);OFFST=SP.map(s=>({z:s.p.z,ext:false,p:s.p,walk:V(-39.1,0,s.p.z+.7),car:null,office:true}));
 (S.PARKED||[]).forEach(g=>{g.visible=false;g.userData.cmHidden=true});SP.forEach(s=>{s.car=null;s.used=false});
 if(FAC.obstacles){for(let i=FAC.obstacles.length-1;i>=0;i--){const r=FAC.obstacles[i];if(Math.abs(r[0]+38.55)<.01&&Math.abs(r[2]+33.8)<.01&&SP.some(s=>Math.abs((r[1]+r[3])/2-s.p.z)<.01))FAC.obstacles.splice(i,1)}}
 try{window.CROWD&&CROWD.navPrep&&CROWD.navPrep()}catch(e){}
 // 주차 칸 깊이 맞춤: 후면주차한 차 뒤끝이 벽·물건(예: 맨 남쪽 칸 뒤 공장 남서쪽 모서리 벽)에 박히면 그 칸만 덜 후진(뒤 여유 0.1m) — 내리는 자리도 같이 앞으로
 try{const RS=(window.CROWD&&CROWD.rects&&CROWD.rects())||[];for(const st of FAC.parking.emp){st.bk=0;const z=st.z!=null?st.z:st.p.z;const x=LANE_X+R_PARK+B_PARK;// 주차된 차 가운데(뒤축+RA, 차 머리 -x)
   for(let bk=0;bk<=1.6;bk+=.05){const cx=x-bk-RA;const hit=RS.some(r=>r[0]<cx+CEXT[3]+.1&&r[2]>cx-CEXT[3]&&r[1]<z+CEXT[1]+.05&&r[3]>z-CEXT[1]-.05&&(r[2]-r[0])>.02&&(r[3]-r[1])>.02);if(!hit){st.bk=+bk.toFixed(2);break}}
   if(st.bk>0&&st.walk){st.walk=V(st.walk.x-st.bk,0,st.walk.z)}}}catch(e){console.warn('commute stall',e)}
(function L(){requestAnimationFrame(L);try{tick()}catch(e){console.error('commute',e&&e.stack||e)}})();INIT=true;window.__CM=CM}
if(window.SAVE&&SAVE.register)SAVE.register('commute',()=>({v:1,modes:Object.assign({},MODE)}),d=>{if(d&&d.modes)for(const k in d.modes)if(['car','bike','bus'].includes(d.modes[k]))MODE[k]=d.modes[k];if(INIT)capCars()});
const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},100);
})();
