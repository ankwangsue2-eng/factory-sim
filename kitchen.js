// 주방·청소·식자재 (kitchen.js) — life.js 다음에 불러옴
// 1) 청소원 2명(김순옥 여사님·이만복 반장님): 화장실 청소(청소중 표지)·화장지 보충·복도/식당 물걸레(미끄럼 주의 표지)·쓰레기 분리배출·사무동 쓰레기
// 2) 주방 모습: 국솥 김·주걱 젓기, 회전솥 제육볶음, 가스불·냄비 뚜껑, 취반기 김, 칼질, 싱크 물줄기, 식기세척기 김, 배식 반찬 양, 퇴식구 식판, 잔반통
// 3) 식자재 납품 1톤 냉장탑차(08:30쯤): 하역(핸드카) → 영양사 검수(온도계·서명) → 주방 반입 → 출발
// life.js·facilities.js·index.html은 고치지 않음: window.SIM · window.FAC · window.__life(있으면) · w.override만 씀
(function(){
const S=window.SIM;if(!S)return;
const ready=()=>S.W&&S.W.length>=13&&S.gridP&&S.TPL&&S.TPL.worker_f&&S.TPL.worker_m&&window.FAC&&window.FAC.navReady&&window.FAC.cafe;
if(ready())setTimeout(init,0);else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},400)}

function init(){
const {THREE,V,G,W}=S;const scene=S.scene;const FAC=window.FAC;const PI=Math.PI;const R=Math.random;
const PH=()=>S.PH();const LIFE=()=>window.__life||S.LIFE||null;
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const FY=.15;
{const st=document.createElement('style');st.textContent='.log li.clean{color:#9fd3f0}.log li.food{color:#ffd59a}';document.head.appendChild(st)}
const LOG=(t,c)=>S.log(t,c||'clean');
const once={};function slog(k,t,c){const key=k+'@'+G.day;if(once[key])return false;once[key]=1;LOG(t,c);return true}

// ================= 공용: 재질·합치기·글씨 =================
const MAT={};
function mat(col,rough,metal,o){const k=col+'|'+rough+'|'+metal+(o?JSON.stringify(o):'');if(MAT[k])return MAT[k];const m=new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:rough==null?.6:rough,metalness:metal||0},o||{}));m.color.convertSRGBToLinear();return MAT[k]=m}
const VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0});
const VCM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.65});
const VCG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.2,metalness:0,transparent:true,opacity:.55,depthWrite:false});
const _o=new THREE.Object3D(),_c=new THREE.Color();
// Kit: 작은 부품을 색을 꼭짓점에 넣어 1~3개 메시로 합침(그리기 횟수 줄이기)
function Kit(){this.L={p:[],m:[],g:[]}}
Kit.prototype.add=function(geo,col,x,y,z,rx,ry,rz,sx,sy,sz,kind){_o.position.set(x||0,y||0,z||0);_o.rotation.set(rx||0,ry||0,rz||0,'YXZ');_o.scale.set(sx||1,sy==null?(sx||1):sy,sz==null?(sx||1):sz);_o.updateMatrix();
 this.L[kind||'p'].push({g:geo,m:_o.matrix.clone(),c:col});return this};
Kit.prototype.box=function(w,h,d,col,x,y,z,ry,kind){return this.add(G_.box,col,x,y,z,0,ry||0,0,w,h,d,kind)};
Kit.prototype.cyl=function(r,h,col,x,y,z,rx,rz,kind,seg){return this.add(seg===6?G_.cyl6:G_.cyl,col,x,y,z,rx||0,0,rz||0,r,h,r,kind)};
Kit.prototype.build=function(shadow){const grp=new THREE.Group();for(const k of ['p','m','g']){const L=this.L[k];if(!L.length)continue;const me=new THREE.Mesh(mergeParts(L),k==='p'?VC:k==='m'?VCM:VCG);me.castShadow=!!shadow&&k!=='g';me.receiveShadow=k!=='g';grp.add(me)}return grp};
function mergeParts(L){let n=0;const gs=L.map(e=>{const g=e.g.index?e.g.toNonIndexed():e.g.clone();g.applyMatrix4(e.m);n+=g.attributes.position.count;return g});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let i=0;
 gs.forEach((g,gi)=>{const c=g.attributes.position.count;P.set(g.attributes.position.array,i*3);g.computeVertexNormals&&!g.attributes.normal&&g.computeVertexNormals();N.set(g.attributes.normal.array,i*3);_c.set(L[gi].c).convertSRGBToLinear();for(let q=0;q<c;q++){C[(i+q)*3]=_c.r;C[(i+q)*3+1]=_c.g;C[(i+q)*3+2]=_c.b}i+=c;g.dispose()});
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('color',new THREE.BufferAttribute(C,3));bg.computeBoundingSphere();return bg}
const G_={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,14),cyl6:new THREE.CylinderGeometry(1,1,1,6),sph:new THREE.SphereGeometry(1,10,8),sphL:new THREE.SphereGeometry(1,6,5),
 ico:new THREE.IcosahedronGeometry(1,0),cap:new THREE.CapsuleGeometry(.5,1,3,8),tor:new THREE.TorusGeometry(1,.12,6,16),cone:new THREE.ConeGeometry(1,1,10)};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function txt(g,s,x,y,sz,col,wt,maxW){g.font=`${wt||800} ${sz}px sans-serif`;let z=sz;while(maxW&&g.measureText(s).width>maxW&&z>8){z-=2;g.font=`${wt||800} ${z}px sans-serif`}g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
const hasCrowd=()=>window.CROWD&&typeof window.CROWD.exempt==='function';
function crowdEx(p,on){try{if(hasCrowd())window.CROWD.exempt(p,on)}catch(e){}}

// ================= 김·냉기 입자 (Points 하나, 그리기 1번) =================
const PMAX=260;const pPos=new Float32Array(PMAX*3),pSz=new Float32Array(PMAX),pA=new Float32Array(PMAX);const PV=[];for(let i=0;i<PMAX;i++){PV.push({on:false,t:0,l:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s0:.2,s1:.6,a:.5});pPos[i*3+1]=-99}
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('sz',new THREE.BufferAttribute(pSz,1));pGeo.setAttribute('al',new THREE.BufferAttribute(pA,1));
const puffTex=canvasTex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:puffTex},uS:{value:400}},
 vertexShader:'attribute float sz;attribute float al;varying float vA;uniform float uS;void main(){vA=al;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float k=projectionMatrix[2][3]!=0.?1./max(.1,-mv.z):1.;gl_PointSize=clamp(sz*uS*projectionMatrix[1][1]*k,1.,256.);}',
 fragmentShader:'uniform sampler2D map;varying float vA;void main(){vec4 c=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vec3(.97,.98,1.),min(1.,c.a*vA*1.6));if(gl_FragColor.a<.01)discard;}'});
const pts=new THREE.Points(pGeo,pMat);pts.frustumCulled=false;pts.renderOrder=3;scene.add(pts);
let pNext=0;
function puff(x,y,z,o){o=o||{};let p=null;for(let k=0;k<PMAX;k++){const q=PV[(pNext+k)%PMAX];if(!q.on){p=q;pNext=(pNext+k+1)%PMAX;break}}if(!p)return;
 Object.assign(p,{on:true,t:0,l:o.l||2.2,x,y,z,vx:(o.vx||0)+(R()-.5)*(o.j||.08),vy:o.vy==null?.35:o.vy,vz:(o.vz||0)+(R()-.5)*(o.j||.08),s0:o.s0||.12,s1:o.s1||.5,a:o.a||.45,g:o.g||0})}
const EM=[];// 김 나오는 곳: {x,y,z,rate,on:()=>bool,o}
function emitter(st,x,y,z,rate,on,o){const e={st,lx:x,ly:y,lz:z,x,y,z,rate,on,o:o||{},acc:R()};EM.push(e);return e}
const _ew=new THREE.Vector3();
function stepParticles(dt){/* C_patch8: 복지관 층 보기에서 고른 층 천장보다 위 김은 안 보이게 */const FV=window.FLOORVIEW,WFb=window.WELFARE;let hy=null,hr=null;if(FV&&WFb&&FV.active&&FV.active.id==='welfare'&&FV.sel!=null){hy=WFb.LV[FV.sel]+3.3;hr=WFb.rect}
 for(const e of EM){if(!e.on())continue;if(e.st){W2(e.st,e.lx,e.ly,e.lz,_ew);e.x=_ew.x;e.y=_ew.y;e.z=_ew.z}e.acc+=dt*e.rate;while(e.acc>1){e.acc-=1;const j=e.o.spread||.08;puff(e.x+(R()-.5)*j,e.y,e.z+(R()-.5)*j,e.o)}}
 for(let i=0;i<PMAX;i++){const p=PV[i];if(!p.on){pA[i]=0;continue}p.t+=dt;if(p.t>=p.l){p.on=false;pA[i]=0;pPos[i*3+1]=-99;continue}const k=p.t/p.l;
  p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=.985;p.vz*=.985;p.vy*=.99;pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;pSz[i]=p.s0+(p.s1-p.s0)*k;pA[i]=p.a*Math.min(1,k*5)*(1-k);if(hy!=null&&p.y>hy&&p.x>hr[0]&&p.x<hr[2]&&p.z>hr[1]&&p.z<hr[3])pA[i]=0}
 pGeo.attributes.position.needsUpdate=true;pGeo.attributes.sz.needsUpdate=true;pGeo.attributes.al.needsUpdate=true;
 const cv=document.querySelector('canvas');if(cv)pMat.uniforms.uS.value=cv.height*.5}

// ================= 시간대 =================
const tm=(h,m)=>h*60+(m||0);
const cookTime=()=>G.t>=tm(7,45)&&G.t<tm(11,55)&&!G.closedToday;
const riceTime=()=>G.t>=tm(10,40)&&G.t<tm(12,10)&&!G.closedToday;
const washTime=()=>G.t>=tm(13,0)&&G.t<tm(14,25)&&!G.closedToday;
const day=()=>PH()!=='밤';
function staffList(){const L=LIFE();if(L&&L.STAFF)return L.STAFF;return S.extras.filter(o=>o.role==='조리원'||o.role==='영양사')}
const KSf=()=>FAC.cafe.kitchen||[];// 0~3 배식대 뒤, 4 국솥, 5 가스레인지, 6 취반기, 7 싱크, 8 작업대, 9 식기세척기
function staffAt(k,r){const s=KSf()[k];if(!s)return null;for(const o of staffList()){if(!o.root.visible||o._hid)continue;if(d2(o.root.position,s)<(r||.6))return o}return null}
const gk=o=>o&&o._L&&o._L.g?o._L.g.k:null;

// ================= 2) 주방 소품 =================
const KG=new THREE.Group();KG.name='kitchenFx';scene.add(KG);
// ---- 자리별 좌표계 ----
// FAC.cafe.kitchen 4 국솥 · 5 가스레인지 · 6 취반기 · 7 싱크 · 8 작업대 · 9 식기세척기 / serve[i] 배식대 / trayReturn 퇴식구
// 각 자리 그룹: 원점=사람 서는 곳, 로컬 +z=기구 쪽(앞), 로컬 x는 줄 방향(부호 s로 좌우 맞춤). 높이는 facilities 모형에 레이캐스트로 잼.
const UP0=new THREE.Vector3(0,1,0);const _rc=new THREE.Raycaster();const _dn=new THREE.Vector3(0,-1,0);
function surfaceY(x,z,y0){y0=y0||0;const gs=[FAC.group,scene.getObjectByName('welfare')].filter(Boolean);if(!gs.length)return null;_rc.set(new THREE.Vector3(x,y0+3.2,z),_dn);_rc.far=3.3;const h=_rc.intersectObjects(gs,true);return h.length?h[0].point.y-y0:null}/* y0: 층 높이(2층 주방 = 3.6) — 돌려주는 값도 그 층 기준 */
const SG={},SF={};['k4','k5','k6','k7','k8','k9','s0','s1','s2','s3','tr'].forEach(k=>{const g=new THREE.Group();g.name='st_'+k;KG.add(g);SG[k]=g;SF[k]={s:1,ok:true,y:{}}});
const v2=(a)=>V(a.x,0,a.z);const vo=a=>V(a.x,(a.y||0)>2?a.y-FY:0,a.z);/* 자리 그룹 원점: 2층이면 층 높이(소품은 FY 기준 높이로 그대로) */
function frameOf(k){const c=FAC.cafe;const K=c.kitchen||[];
 if(k[0]==='k'){const i=+k.slice(1);const p=K[i];if(!p)return null;const f=p.f!=null?p.f:0;const fwd=V(Math.sin(f),0,Math.cos(f));let u=null;
  if(i>=4&&i<=7){const a=K[4],b=K[7];if(a&&b)u=v2(b).sub(v2(a))}else{const a=K[0],b=K[3];if(a&&b)u=v2(b).sub(v2(a))}if(!u||u.lengthSq()<1e-4)u=V(-fwd.z,0,fwd.x);u.normalize();return{o:vo(p),fwd,u}}
 if(k[0]==='s'){const i=+k.slice(1);const p=c.serve&&c.serve[i];if(!p)return null;const kk=K[i];let fwd=kk?v2(kk).sub(v2(p)):null;if(!fwd||fwd.lengthSq()<.01){const f=p.f||0;fwd=V(Math.sin(f),0,Math.cos(f))}fwd.normalize();
  let u=c.serve.length>1?v2(c.serve[c.serve.length-1]).sub(v2(c.serve[0])):V(-fwd.z,0,fwd.x);u.normalize();return{o:vo(p),fwd,u}}
 if(k==='tr'){const p=c.trayReturn;if(!p)return null;const s0=c.serve&&c.serve[0],k0=K[0];let fwd=p.f!=null?V(Math.sin(p.f),0,Math.cos(p.f)):s0&&k0?v2(k0).sub(v2(s0)):V(0,0,1);fwd.normalize();let u=V(-fwd.z,0,fwd.x);return{o:vo(p),fwd,u}}
 return null}
function L2W(k,x,y,z,out){return (out||new THREE.Vector3()).set(x,y,z).applyMatrix4(SG[k].matrixWorld)}
const W2=L2W;
function sy(k,x,z,def){const w=L2W(k,x,0,z);const y=surfaceY(w.x,w.z,SG[k].position.y);return y==null?def:y}
let cafeSig='';
function placeStations(force){const c=window.FAC&&window.FAC.cafe;if(!c||!FAC.group)return;const sig=JSON.stringify([c.kitchen,c.serve,c.trayReturn,c.kitchenDoor,c.door,c.tables&&c.tables.length,FAC.group.uuid]);if(sig===cafeSig&&!force)return;cafeSig=sig;
 for(const k in SG){const F=frameOf(k),g=SG[k];if(!F){g.visible=false;SF[k].ok=false;continue}const th=Math.atan2(F.fwd.x,F.fwd.z);g.position.copy(F.o);g.rotation.set(0,th,0);g.updateMatrixWorld(true);
  const lx=V(Math.cos(th),0,-Math.sin(th));SF[k].s=lx.dot(F.u)>=0?1:-1;SF[k].ok=true;g.visible=true}
 buildStations();try{placeOutside()}catch(e){console.warn('kitchen outside',e)}}
// ---- 소품(자리마다 다시 만듦) ----
const soup={bub:[]},fry={bits:[]},flames=[],lids=[],rice=[],water=[],prep={pile:[],t:0,n:0},dish={x:0},PANS=[],trayStack=[],slop=[];let trayShown=-1;
const TRAYC=['#3f8f6a','#d9c9a3'];const TRAY_G=new THREE.BoxGeometry(.42,.028,.3);
const pan=(()=>{const k=new Kit();k.add(G_.cyl,'#2b2e31',0,0,0,0,0,0,.17,.035,.17);k.add(G_.cyl,'#3a3e42',0,.02,0,0,0,0,.155,.01,.155);k.add(G_.cyl,'#1b1b1b',-.3,.02,0,0,0,PI/2,.018,.28,.018);const g=k.build();const egg=[];for(let i=0;i<5;i++){const e=new THREE.Mesh(new THREE.BoxGeometry(.05,.03,.12),mat(i%2?'#f2c94c':'#f7d96a',.55));e.position.set((i-2)*.055,.04,0);g.add(e);egg.push(e)}g.userData.egg=egg;g.visible=false;return g})();
function clearG(g){for(let i=g.children.length-1;i>=0;i--){const o=g.children[i];g.remove(o)}}
let EMK=[];
// 기계 기준점(welfare.js FAC.cafe.anc, wfprops anc) → 자리 묶음 안 좌표(C_patch9): 내용물이 기계 입구에 맞게 자동으로 붙음
const ANCF=()=>window.FAC&&FAC.cafe&&FAC.cafe.anc;
function aL(k,v){return SG[k].worldToLocal(v.clone())}
function aSz(k,a){const c=Math.abs(Math.cos(SG[k].rotation.y));return c>.7?[a.wx,a.dz]:[a.dz,a.wx]}
function aDir(k,v){const q=SG[k].quaternion.clone().invert();return v.clone().applyQuaternion(q)}
function buildStations(){for(const k in SG)clearG(SG[k]);EMK.forEach(e=>{const i=EM.indexOf(e);if(i>=0)EM.splice(i,1)});EMK=[];soup.bub.length=0;fry.bits.length=0;flames.length=0;lids.length=0;rice.length=0;water.length=0;prep.pile.length=0;PANS.length=0;trayStack.length=0;slop.length=0;trayShown=-1;
 const em=(...a)=>{const e=emitter(...a);EMK.push(e);return e};const K=FAC.cafe.kitchen||[];
 // 국솥(4): 두 솥 사이 간격은 자리 4~5 거리로 짐작
 if(SF.k4.ok){const g=SG.k4,s=SF.k4.s;const A=ANCF();soup.r=.34;fry.hw=fry.hd=null;
  if(A&&A.soup&&A.fry){/* 국 = 국솥 입구, 볶음 = 회전솥 안(네모) — 기계 기준점에 붙임 */const a=aL('k4',A.soup.c),b=aL('k4',A.fry.c);soup.c=V(a.x,0,a.z);soup.y=a.y+.008;soup.r=A.soup.r;fry.c=V(b.x,0,b.z);fry.y=b.y+.037;const [fw,fd]=aSz('k4',A.fry);fry.hw=fw/2;fry.hd=fd/2}
  else{const d45=K[5]?d2(K[4],K[5]):2.5;const Lk=Math.max(.5,Math.min(.7,d45*.3));soup.c=V(-Lk*s,0,.92);fry.c=V(Lk*s,0,.92);
  const yA=sy('k4',soup.c.x,soup.c.z,FY+.84),yB=sy('k4',fry.c.x,fry.c.z,FY+.84);soup.y=(yA>FY+.6&&yA<FY+1.1?yA:FY+.84)+.012;fry.y=(yB>FY+.6&&yB<FY+1.1?yB:FY+.84)+.012}
  const SR=soup.r*.82;/* 건더기는 솥 안쪽 반지름 82% 안 */
  const k=new Kit();for(let i=0;i<26;i++){const a=R()*6.28,r=Math.sqrt(R())*SR;const SB=MT().soup[2],c=i%5===4?MT().soup[1]:SB[i%3];k.add(i%3?G_.box:G_.cap,c,soup.c.x+Math.cos(a)*r,soup.y,soup.c.z+Math.sin(a)*r,0,R()*6,PI/2,i%3?.06:.018,i%3?.012:.05,i%3?.03:.018)}
  soup.solid=k.build();g.add(soup.solid);const oil=new THREE.Mesh(new THREE.CircleGeometry(soup.r-.012,24),mat(MT().soup[1],.35));/* C_patch8: 국 표면 = 불투명(전엔 70% 투명 원판이라 크림 수프 등에서 솥 위에 흰 막이 떠 보였음) */oil.rotation.x=-PI/2;oil.position.set(soup.c.x,soup.y-.004,soup.c.z);g.add(oil);
  for(let i=0;i<7;i++){const b=new THREE.Mesh(G_.sphL,mat('#d9773f',.2));b.scale.setScalar(.001);g.add(b);soup.bub.push({m:b,t:R()*2})}
  const lk=new Kit();lk.add(G_.cyl,'#c9ced3',0,.55,0,0,0,0,.012,1.1,.012,'m');lk.add(G_.sph,'#c9ced3',0,0,0,0,0,0,.075,.04,.075,'m');soup.ladle=lk.build();g.add(soup.ladle);soup.ladle.position.set(soup.c.x+SR*.3,soup.y+.02,soup.c.z-SR*.45);soup.ladle.rotation.set(-.35,0,.35);
  const geoM=new THREE.BoxGeometry(.07,.025,.05);const FCm=FCOL[MT().main[1]]||['#8a2f14','#e9dcc0'];const mM=mat(FCm[0],.55),mO=mat(FCm[1],.5),mG=mat('#3d7a2a',.55);
  for(let i=0;i<34;i++){const m=new THREE.Mesh(geoM,i%5===0?mO:i%7===0?mG:mM);const a=R()*6.28,r=Math.sqrt(R())*.3;m.userData={y:fry.y-.03+R()*.04,air:false};if(fry.hw)m.position.set(fry.c.x+(R()-.5)*2*(fry.hw-.05),m.userData.y,fry.c.z+(R()-.5)*2*(fry.hd-.05));else m.position.set(fry.c.x+Math.cos(a)*r,m.userData.y,fry.c.z+Math.sin(a)*r);m.rotation.y=R()*6;g.add(m);fry.bits.push(m)}
  fry.base=new THREE.Mesh(fry.hw?new THREE.PlaneGeometry(fry.hw*2-.03,fry.hd*2-.03):new THREE.CircleGeometry(.36,20),mat(FCm[0],.5));{const FS=FCOL[MT().sides[0][1]]||['#f2c94c','#f7d96a'];pan.userData.egg.forEach((e,i)=>e.material=mat(FS[i%2],.55))}fry.base.rotation.x=-PI/2;fry.base.position.set(fry.c.x,fry.y-.035,fry.c.z);g.add(fry.base);
  const pk=new Kit();pk.add(G_.cyl,'#b9895a',0,.6,0,0,0,0,.022,1.25,.022);pk.box(.2,.26,.025,'#c79a68',0,-.06,0);fry.paddle=pk.build();g.add(fry.paddle);fry.paddle.position.set(fry.c.x,fry.y,fry.c.z-.05);
  em('k4',soup.c.x,soup.y+.05,soup.c.z,3.2,()=>cookTime()&&G.t>tm(9),{l:2.6,s0:.15,s1:.75,a:.35,spread:.5,vy:.32});em('k4',fry.c.x,fry.y+.05,fry.c.z,2.2,()=>cookTime()&&G.t>tm(10,20),{l:2,s0:.12,s1:.6,a:.3,spread:.45,vy:.4})}
 // 가스레인지(5)
 if(SF.k5.ok){const g=SG.k5,s=SF.k5.s;const fm=new THREE.MeshBasicMaterial({color:'#3d7bff',transparent:true,opacity:.75,depthWrite:false}),fo=new THREE.MeshBasicMaterial({color:'#ff9a2a',transparent:true,opacity:.6,depthWrite:false});
  const A5=ANCF();const BRN=A5&&A5.pot&&A5.pan?[A5.pot,A5.pan].map(a=>aL('k5',a.c)):null;
  [-.3,.25].forEach((x,i)=>{let lx=x*s,lz=.95;if(BRN){lx=BRN[i].x;lz=BRN[i].z}const fg=new THREE.Group();fg.position.set(lx,BRN?FY+.79:FY+.47,lz);for(let k=0;k<10;k++){const a=k/10*6.28;const c=new THREE.Mesh(G_.cone,k%3?fm:fo);c.scale.set(.022,.07,.022);c.position.set(Math.cos(a)*.17,.03,Math.sin(a)*.17);fg.add(c)}g.add(fg);flames.push(fg);
   if(BRN&&i>0){em('k5',lx,FY+.95,lz,1.2,()=>cookTime(),{l:1.6,s0:.08,s1:.4,a:.25,spread:.25});return}/* 오른쪽 화구 = 프라이팬(뚜껑 없음) */let top=sy('k5',lx,lz,FY+.81);if(!(top>FY+.55&&top<FY+1.2))top=FY+.81;let r=top>FY+.83?.3:.25;if(BRN){top=aL('k5',V(0,A5.pot.rim,0)).y;r=A5.pot.r+.015}const lk=new Kit();lk.cyl(r+.005,.025,'#c7cdd2',0,0,0,0,0,'m');lk.cyl(.05,.035,'#22262a',0,.03,0);const lid=lk.build();lid.position.set(lx,top+.012,lz);g.add(lid);lids.push({m:lid,t:R()*3,y0:top+.012});
   em('k5',lx,top+.06,lz,1.6,()=>cookTime(),{l:2,s0:.1,s1:.5,a:.3,spread:.3})});g.add(pan)}
 // 취반기(6)
 if(SF.k6.ok){const g=SG.k6,s=SF.k6.s;const A6=ANCF()&&ANCF().rice;const RL=A6?aL('k6',A6.c):null;const RO=A6?aDir('k6',A6.fwd):null;const [rw,rd]=A6?aSz('k6',A6):[.62,.6];
  (A6?[0]:[-.82,.03]).forEach(x=>{const lx=A6?RL.x:x*s;const k=new Kit();k.box(rw,.06,rd,'#9aa1a7',0,0,0,0,'m');for(let i=0;i<14;i++)k.add(G_.sph,'#fbf8ef',(R()-.5)*(rw-.14),.03,(R()-.5)*(rd-.1),0,0,0,.09,.035,.09);k.box(rw-.02,.08,.02,'#3a3f44',0,0,-rd/2-.02);const rg=k.build();rg.position.set(lx,A6?RL.y:FY+.98,A6?RL.z:.93);if(A6)rg.rotation.y=Math.atan2(RO.x,RO.z);rg.visible=false;g.add(rg);rice.push({g:rg,z0:A6?RL.z:.93,x0:lx,open:0,lx,o:A6?RO:null,out:A6?A6.out:.55});
  let top=sy('k6',lx,.93,FY+1.3);if(!(top>FY+1&&top<FY+1.6))top=FY+1.3;em('k6',lx,top+.02,.93,3,()=>riceTime(),{l:2.6,s0:.12,s1:.7,a:.4,spread:.4,vy:.45})})}
 // 싱크(7)
 if(SF.k7.ok){const g=SG.k7,s=SF.k7.s;const wm=new THREE.MeshStandardMaterial({color:'#bfe3ff',transparent:true,opacity:.55,roughness:.05,metalness:.1,depthWrite:false});let top=sy('k7',0,.98,FY+.85);if(!(top>FY+.6&&top<FY+1.1))top=FY+.85;
  const B7=ANCF()&&ANCF().basins;
  if(B7){B7.forEach(b=>{const t=aL('k7',b.tap);const bc=aL('k7',b.c);const L=t.y-bc.y;const m=new THREE.Mesh(new THREE.CylinderGeometry(.01,.014,L,8),wm);m.position.set(t.x,bc.y+L/2,t.z);m.visible=false;g.add(m);water.push(m)})}/* 물줄기 = 수도꼭지 끝 → 개수대 바닥(기준점) */
  else[-.3,.25].forEach(x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.018,.26,8),wm);m.position.set(x*s,top+.12,1.12);m.rotation.x=-.3;m.visible=false;g.add(m);water.push(m)});
  const k=new Kit();if(B7){const b0=aL('k7',B7[0].c),b1=aL('k7',B7[1].c);const [bw,bd]=aSz('k7',B7[0]);for(let i=0;i<8;i++)k.add(G_.sphL,'#ffffff',b0.x+(R()-.5)*(bw-.16),b0.y+.015,b0.z+(R()-.5)*(bd-.14),0,0,0,.05+R()*.04,.02,.05+R()*.04);for(let i=0;i<4;i++)k.add(G_.cyl,'#eef1f3',b1.x,b1.y+.012+i*.02,b1.z,0,0,0,.09,.018,.09)}
  else{for(let i=0;i<8;i++)k.add(G_.sphL,'#ffffff',(R()-.5)*.35-.3*s,top+.015,1.0+(R()-.5)*.3,0,0,0,.05+R()*.04,.02,.05+R()*.04);for(let i=0;i<4;i++)k.add(G_.cyl,'#eef1f3',.25*s,top+.012+i*.02,.98,0,0,0,.09,.018,.09)}water.foam=k.build();water.foam.visible=false;g.add(water.foam)}
 // 작업대(8): 앞에 탁자 높이 면이 있을 때만 도마
 prep.ok=false;if(SF.k8.ok){const top=sy('k8',0,.75,null);if(top!=null&&top>FY+.7&&top<FY+1.0){prep.ok=true;const g=SG.k8;prep.c=V(0,top,.75);const k=new Kit();k.box(.46,.025,.3,'#f2f0e8',0,top+.012,.75);k.add(G_.sph,'#b6d47a',.33,top+.09,.77,0,0,0,.09,.08,.09);k.add(G_.sph,'#8fbf4c',.36,top+.07,.87,0,0,0,.07,.06,.07);k.add(G_.cyl,'#c9ced3',-.38,top+.06,.75,0,0,0,.14,.09,.14,'m');g.add(k.build());
  const kk=new Kit();kk.box(.2,.004,.045,'#d9dde0',.08,0,0,0,'m');kk.box(.11,.02,.025,'#202326',-.08,0,0);prep.knife=kk.build();prep.knife.position.set(.05,top+.04,.77);g.add(prep.knife);prep.ky=top+.04;
  const cg=new THREE.BoxGeometry(.03,.02,.03);const cm=[mat('#f08a2c',.5),mat('#7fb342',.5),mat('#efe9da',.5)];for(let i=0;i<40;i++){const m=new THREE.Mesh(cg,cm[i%3]);m.position.set(-.38+(R()-.5)*.18,top+.11+R()*.03,.75+(R()-.5)*.18);m.rotation.y=R()*3;m.visible=false;g.add(m);prep.pile.push(m)}}}
 // 식기세척기(9): 김 + 옆 선반이 있으면 랙
 if(SF.k9.ok){const g=SG.k9,s=SF.k9.s;const A9=ANCF()&&ANCF().dish;const D9=A9?aL('k9',A9.c):V(0,0,.9);let top=A9?D9.y:sy('k9',0,.9,FY+1.6);if(!(top>FY+1&&top<FY+2))top=FY+1.6;em('k9',D9.x,top+.02,D9.z,4,()=>washTime()||!!staffAt(9,.7),{l:2.2,s0:.15,s1:.8,a:.45,spread:.6,vy:.25});
  dish.rack=null}
 // 배식대 반찬 8칸 — 오늘 메뉴대로(menuSlots/panPlan)
 const MN=MT(),kinds=panPlan(MN);
 for(let i=0;i<4;i++){const key='s'+i;if(!SF[key].ok)continue;const s=SF[key].s,g=SG[key];const top=FY+.838;
  const BN=ANCF()&&ANCF().bins;/* 배식대 반찬통 기준점(자리마다 2통) — 반찬은 통 안에 붙음 */
  kinds[i].forEach((kd,k)=>{const bn=BN&&BN[i*2+k];let px=(-.29+k*.56)*s,py=top,pz=.81,pw=.44,pd=.34;if(bn){const l=aL(key,bn.c);px=l.x;py=l.y;pz=l.z;[pw,pd]=aSz(key,bn);pw-=.02;pd-=.02}
   const pg=foodMesh(kd,pw,pd,kd==='soup'?['',MN.soup[1],MN.soup[2]]:null);pg.position.set(px,py,pz);pg.userData={kd,lv:0,i,k,y0:py,col:kd==='soup'?MN.soup[1]:(FCOL[kd]||['#888'])[0]};g.add(pg);PANS.push(pg)});
  const P0=PANS.filter(p=>p.userData.i===i)[0];const cz=P0?P0.position.z:.81,cx0=P0?P0.position.x:-.29*s;/* 국자·주걱은 첫 통 안에 */
  if(kinds[i][0]==='soup'){const u=new Kit();u.add(G_.cyl,'#cfd4d8',cx0,.17,cz-.15,.9,0,0,.01,.36,.01,'m');u.add(G_.sph,'#cfd4d8',cx0,.03,cz,0,0,0,.05,.03,.05,'m');const ub=u.build();ub.position.y=P0?P0.position.y:top;g.add(ub)}/* 국자: 배식대 위 높이(전엔 바닥 높이라 배식대 속에 묻힘) */
  if(kinds[i][0]===kinds[0][0]&&i===0){const u=new Kit();u.box(.1,.01,.08,'#f4f4f2',cx0+.06,.035,cz);u.add(G_.cyl,'#f4f4f2',cx0+.06,.12,cz-.12,.9,0,0,.012,.24,.012);const ub=u.build();ub.position.y=P0?P0.position.y:top;g.add(ub);/* 주걱: 밥통 안 */em(key,cx0,(P0?P0.position.y:top)+.06,cz,1,()=>G.t>tm(11,45)&&G.t<tm(12,55),{l:1.4,s0:.08,s1:.35,a:.22,spread:.4,vy:.22})}
  if(kinds[i][0]==='soup')em(key,cx0,(P0?P0.position.y:top)+.06,cz,1.4,()=>G.t>tm(11,45)&&G.t<tm(12,55),{l:1.6,s0:.08,s1:.4,a:.28,spread:.35,vy:.25})}
}
// 배식 국자 한 숟갈(반찬이 식판으로 날아감)
const scoops=[];const SCG=new THREE.SphereGeometry(.04,8,6);
function scoop(from,to,col,land){const m=new THREE.Mesh(SCG,mat(col,.5));m.position.copy(from);KG.add(m);scoops.push({m,a:from.clone(),b:to.clone(),t:0,land})}
const panCol={rice:'#fffdf6',soup:'#b8541f',meat:'#8c3214',egg:'#f2c94c',kimchi:'#d9481f',greens:'#3f6f26'};
// 반찬 양
let served=0,servedSeen=new Set(),lunchDay=-1,trayN=0,slopLv=0;
function panLevels(){const t=G.t;let base;if(t<tm(11,35)||t>tm(13,25))base=0;else if(t<tm(11,48))base=(t-tm(11,35))/13;else base=1;
 const used=Math.min(.75,served*.045);const refill=t>tm(12,20)?.35:0;
 PANS.forEach(g=>{const kd=g.userData.kd;let lv=base>=1?Math.max(.2,1-used*(kd==='rice'?1.1:kd==='egg'?1.25:1)+refill*Math.max(0,used-.3)):base;if(t>tm(12,58))lv=Math.min(lv,Math.max(0,.3-(t-tm(12,58))/27*.3));
  lv=Math.max(0,Math.min(1,lv));g.userData.lv+=(lv-g.userData.lv)*.1;const L=g.userData.lv;g.visible=L>.03;g.scale.set(1,Math.max(.05,L),1);g.position.y=(g.userData.y0!=null?g.userData.y0:FY+.838)-.02*(1-L)})}
let kT=0;
function kitchenStep(dt,rdt){if(!day()){KG.visible=false;return}KG.visible=true;kT+=dt;
 // 국솥: 자리 4에 선 조리원이 젓기 몸짓 — 더 가까운 솥이 움직임
 if(SF.k4.ok&&soup.solid){const s4=staffAt(4,.8),k4=gk(s4);let near=null;if(s4&&k4==='stir'){const lp=SG.k4.worldToLocal(s4.root.position.clone());near=Math.abs(lp.x-soup.c.x)<Math.abs(lp.x-fry.c.x)?'soup':'fry'}
  soup.solid.visible=G.t>tm(8,30)&&G.t<tm(13,30);
  for(const b of soup.bub){b.t-=dt;if(b.t<=0&&cookTime()&&G.t>tm(9)){b.t=.4+R()*.9;const a=R()*6.28,r=Math.sqrt(R())*soup.r*.85;b.x=soup.c.x+Math.cos(a)*r;b.z=soup.c.z+Math.sin(a)*r;b.ph=0}if(b.ph!=null){b.ph+=dt*3;const k=b.ph<1?Math.sin(b.ph*PI)*.03:0;b.m.position.set(b.x,soup.y,b.z);b.m.scale.setScalar(Math.max(.001,k));if(b.ph>1)b.ph=null}}
  if(near==='soup'){const a=kT*2.6;soup.ladle.position.set(soup.c.x+Math.cos(a)*soup.r*.5,soup.y+.02,soup.c.z+Math.sin(a)*.18);soup.ladle.rotation.set(Math.sin(a)*.45,0,-Math.cos(a)*.45)}
  const stirFry=near==='fry';const fryOn=G.t>tm(10,20)&&G.t<tm(13,10);fry.base.visible=fryOn;
  if(stirFry){const a=kT*3.2;fry.paddle.position.set(fry.c.x+Math.cos(a)*(fry.hw?fry.hw-.14:.2),fry.y+.02,fry.c.z+Math.sin(a)*(fry.hd?fry.hd-.16:.2));fry.paddle.rotation.set(-Math.sin(a)*.5,0,Math.cos(a)*.5)}
  for(const m of fry.bits){m.visible=fryOn;if(!fryOn)continue;const u=m.userData;if(!u.air&&stirFry&&R()<dt*1.6){u.air=true;u.vy=.9+R()*.8;u.vx=(R()-.5)*.25;u.vz=(R()-.5)*.25}
   if(u.air){u.vy-=dt*6;m.position.y+=u.vy*dt;m.position.x+=u.vx*dt;m.position.z+=u.vz*dt;m.rotation.x+=dt*9;const dx=m.position.x-fry.c.x,dz=m.position.z-fry.c.z,r=Math.hypot(dx,dz);if(fry.hw){m.position.x=fry.c.x+Math.max(-fry.hw+.04,Math.min(fry.hw-.04,dx));m.position.z=fry.c.z+Math.max(-fry.hd+.04,Math.min(fry.hd-.04,dz))}else if(r>.32){m.position.x=fry.c.x+dx/r*.32;m.position.z=fry.c.z+dz/r*.32}if(m.position.y<u.y&&u.vy<0){m.position.y=u.y;u.air=false;m.rotation.x=0}}}}
 // 가스불·뚜껑·프라이팬
 const fon=cookTime();flames.forEach((f,i)=>{f.visible=fon;if(fon)f.children.forEach((c,k)=>{c.scale.y=.06+.03*Math.sin(kT*20+k*1.7+i)})});
 lids.forEach(l=>{if(fon){l.t-=dt;if(l.t<0){l.t=.15+R()*.25;l.j=.01+R()*.012}l.m.position.y=l.y0+(l.t>.08?l.j||0:0);l.m.rotation.z=l.t>.08?.03:0}else l.m.position.y=l.y0});
 const s5=staffAt(5,.7);if(SF.k5.ok&&s5&&gk(s5)==='stir'){S.boneOf(s5,'FistR').getWorldPosition(_v1);SG.k5.worldToLocal(_v1);pan.visible=true;pan.position.set(_v1.x,Math.max(_v1.y,FY+.85),Math.max(_v1.z,.55));pan.rotation.set(0,s5.root.rotation.y-SG.k5.rotation.y+PI/2,0);
  const ph=(kT*1.4)%1;pan.userData.egg.forEach(e=>{const air=ph<.45?Math.sin(ph/.45*PI):0;e.position.y=.04+air*.16;e.rotation.x=air*PI})}else pan.visible=false;
 // 취반기 서랍(앞으로 당겨짐)
 const s6=staffAt(6,.7);let l6=null;if(s6)l6=SG.k6.worldToLocal(s6.root.position.clone());rice.forEach(r=>{const want=l6&&Math.abs(l6.x-r.lx)<.6&&riceTime()?1:0;r.open+=(want-r.open)*Math.min(1,dt*3);r.g.visible=r.open>.03;if(r.o){r.g.position.x=r.x0+r.o.x*r.open*r.out;r.g.position.z=r.z0+r.o.z*r.open*r.out}else r.g.position.z=r.z0-r.open*.55});
 // 싱크
 const s7=staffAt(7,.7),wash7=s7&&gk(s7)==='wash';water.forEach((m,i)=>{m.visible=!!wash7&&(i===0||washTime());if(m.visible)m.scale.x=1+.15*Math.sin(kT*30+i)});if(water.foam)water.foam.visible=!!wash7||washTime();
 // 작업대 칼질
 if(prep.ok){const s8=staffAt(8,.7),chop=s8&&(gk(s8)==='chop'||gk(s8)==='stir');if(chop){const h=Math.max(0,Math.sin(kT*13));prep.knife.position.y=prep.ky+h*.06;prep.knife.rotation.z=h*.5;prep.t+=dt;if(prep.t>.25){prep.t=0;if(prep.n<prep.pile.length)prep.pile[prep.n++].visible=true}}
  else{prep.knife.position.y=prep.ky;prep.knife.rotation.z=0}if(G.t>tm(13,30)&&prep.n){prep.pile.forEach(m=>m.visible=false);prep.n=0}}
 // 식기세척기 랙
 if(dish.rack){const s9=staffAt(9,.7);if(washTime()||s9){dish.x=(dish.x+dt*.25)%1;dish.rack.position.x=dish.side*(.6-dish.x*.6);dish.rack.visible=dish.x<.8}else{dish.rack.position.x=dish.side*.6;dish.rack.visible=true}}
 // 배식: 반찬이 식판으로
 if(FAC.cafe.serve){for(const w of W){if(w._lunchSt==='serve'&&w.root.visible&&!servedSeen.has(w)){servedSeen.add(w);served++}
   if(w._got!=null&&w._got>=0&&w._lastGot!==w._got&&w._lunchSt==='serve'){w._lastGot=w._got;const i=w._got;const to=w.root.position.clone().add(_v1.set(Math.sin(w.root.rotation.y)*.34,.82,Math.cos(w.root.rotation.y)*.34));
    const trw=w._tray;PANS.filter(p=>p.userData.i===i).forEach((p,pi)=>{const from=p.getWorldPosition(V());from.y+=.08;scoop(from,to,p.userData.col,pi===0&&trw&&trw.userData.trayK?()=>fillStations(trw,i):null)})}
  }}
 if(lunchDay!==G.day&&G.t<tm(11)){lunchDay=G.day;served=0;servedSeen.clear();trayN=0;slopLv=.05;W.forEach(w=>{w._lastGot=null})}
 for(let i=scoops.length-1;i>=0;i--){const s=scoops[i];s.t+=dt*2.4;const k=Math.min(1,s.t);s.m.position.lerpVectors(s.a,s.b,k);s.m.position.y+=Math.sin(k*PI)*.25;if(k>=1){KG.remove(s.m);scoops.splice(i,1);if(s.land)try{s.land()}catch(e){}}}
 panLevels();
}
const _v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_v3=new THREE.Vector3();

// ================= 뼈 몸짓(청소원·기사) — life.js와 같은 방식: 믹서 뒤에 덧입히고 다음 프레임 전에 되돌림 =================
const UP=new THREE.Vector3(0,1,0),_FW=new THREE.Vector3(),_RW=new THREE.Vector3(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_d=new THREE.Vector3(),_t=new THREE.Vector3();
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_P=new THREE.Quaternion(),_I=new THREE.Quaternion();
function bonesOf(w){const b=n=>{const x=S.boneOf(w,n);return x===w.g?null:x};return{head:b('Head'),torso:b('Torso'),abd:b('Abdomen'),uaR:b('UpperArmR'),laR:b('LowerArmR'),fR:b('FistR'),uaL:b('UpperArmL'),laL:b('LowerArmL'),fL:b('FistL')}}
function applyL(L,bn,q){bn.parent.getWorldQuaternion(_P);_q2.copy(_P).invert().multiply(q).multiply(_P);bn.quaternion.premultiply(_q2);const u=bn.userData;if(!u.kD){u.kD=new THREE.Quaternion();L.touched.push(bn)}u.kD.premultiply(_q2);u.kOn=true}
function undoL(L){for(const b of L.touched){const u=b.userData;if(u.kOn){_q.copy(u.kD).invert();b.quaternion.premultiply(_q);u.kD.identity();u.kOn=false}}}
function rotW(L,bn,ax,ang){if(!bn||Math.abs(ang)<1e-4)return;_q.setFromAxisAngle(ax,ang);applyL(L,bn,_q)}
function aimAt(L,bn,ch,p,k){if(!bn||!ch||k<=0)return;bn.getWorldPosition(_a);ch.getWorldPosition(_b);_b.sub(_a);_d.copy(p).sub(_a);if(_b.lengthSq()<1e-8||_d.lengthSq()<1e-6)return;_b.normalize();_d.normalize();_q3.setFromUnitVectors(_b,_d);if(k<1)_q.slerpQuaternions(_I,_q3,k);else _q.copy(_q3);applyL(L,bn,_q)}
function rootPt(w,x,y,z,out){out.set(x,y,z).applyQuaternion(w.root.quaternion).add(w.root.position);return out}
function hookG(w){if(w._K)return w._K;const L=w._K={touched:[],bn:bonesOf(w),g:null};const u=w.mixer.update.bind(w.mixer);
 w.mixer.update=dt=>{undoL(L);const r=u(dt);if(L.g&&L.bn.head&&w.root.visible){try{postG(w,L,dt)}catch(e){L.g=null}}return r};return L}
function gst(w,k,d,data){const L=hookG(w);L.g={k,t:0,d:d||0,data:data||{}}}
function gEnd(w){if(w._K)w._K.g=null}
const env=(t,d,f=.35)=>Math.max(0,Math.min(1,t/f,d>0?(d-t)/f:1));
const _h1=new THREE.Vector3(),_h2=new THREE.Vector3();
function postG(w,L,dt){const g=L.g;g.t+=dt;if(g.d>0&&g.t>=g.d){L.g=null;return}const n=L.bn,t=g.t,e=env(t,g.d),D=g.data;
 _FW.set(0,0,1).applyQuaternion(w.root.quaternion);_RW.set(-1,0,0).applyQuaternion(w.root.quaternion);
 switch(g.k){
 case 'mop':{// 대걸레 손잡이 두 손으로 잡고 좌우로
  const ph=t*2.4;rotW(L,n.torso,UP,Math.sin(ph)*.32*e);rotW(L,n.torso,_RW,-.22*e);rotW(L,n.head,_RW,-.25*e);
  const H=rootPt(w,Math.sin(ph)*.42,.05,.95,_h1),T=rootPt(w,.08+Math.sin(ph)*.12,1.12,.28,_h2);w._mopH=H.clone();w._mopT=T.clone();
  _t.lerpVectors(H,T,.88);aimAt(L,n.uaR,n.laR,_t,.85*e);aimAt(L,n.laR,n.fR,_t,.9*e);_t.lerpVectors(H,T,.62);aimAt(L,n.uaL,n.laL,_t,.85*e);aimAt(L,n.laL,n.fL,_t,.9*e);break}
 case 'scrub':{// 허리 숙여 오른손으로 문지르기(변기·소변기·세면대)
  const lo=D.low==null?.55:D.low;rotW(L,n.torso,_RW,-.45*e*(lo<.7?1:.5));rotW(L,n.abd,_RW,-.2*e);rotW(L,n.head,_RW,-.3*e);
  rootPt(w,Math.sin(t*6)*.12-.05,lo+Math.cos(t*6)*.06,.55,_t);aimAt(L,n.uaR,n.laR,_t,.9*e);aimAt(L,n.laR,n.fR,_t,.95*e);
  rootPt(w,.22,lo+.15,.42,_t);aimAt(L,n.uaL,n.laL,_t,.6*e);break}
 case 'reach':{// 손 뻗어 화장지 끼우기·물건 올리기
  rootPt(w,-.08,1.15+Math.sin(t*3)*.03,.5,_t);aimAt(L,n.uaR,n.laR,_t,.85*e);aimAt(L,n.laR,n.fR,_t,.9*e);rootPt(w,.12,1.1,.48,_t);aimAt(L,n.uaL,n.laL,_t,.8*e);aimAt(L,n.laL,n.fL,_t,.85*e);break}
 case 'tie':{// 봉투 입구 묶기
  rotW(L,n.torso,_RW,-.35*e);rotW(L,n.head,_RW,-.35*e);for(const s of [-1,1]){const ua=s<0?n.uaR:n.uaL,la=s<0?n.laR:n.laL,f=s<0?n.fR:n.fL;rootPt(w,s*.04+Math.sin(t*9)*.03*s,.72,.42,_t);aimAt(L,ua,la,_t,.9*e);aimAt(L,la,f,_t,.95*e)}break}
 case 'push':{// 카트·핸드카 손잡이 잡기(걷는 중에도)
  const hy=D.hy||.95,hz=D.hz||.42;for(const s of [-1,1]){const ua=s<0?n.uaR:n.uaL,la=s<0?n.laR:n.laL,f=s<0?n.fR:n.fL;rootPt(w,s*.2,hy,hz,_t);aimAt(L,ua,la,_t,.8);aimAt(L,la,f,_t,.85)}break}
 case 'bow':{rotW(L,n.torso,_RW,-.42*e);rotW(L,n.head,_RW,-.25*e);break}
 case 'scrape':{// 왼손 식판 기울여 잡고 오른손 숟가락으로 긁기
  rotW(L,n.torso,_RW,-.2*e);rotW(L,n.head,_RW,-.35*e);rootPt(w,.12,.86,.4,_t);aimAt(L,n.uaL,n.laL,_t,.85*e);aimAt(L,n.laL,n.fL,_t,.9*e);
  rootPt(w,-.06+Math.sin(t*9)*.1,.92,.4+Math.cos(t*9)*.04,_t);aimAt(L,n.uaR,n.laR,_t,.85*e);aimAt(L,n.laR,n.fR,_t,.9*e);break}
 case 'spray':{// 오른손 위로 호스 손잡이, 왼손 식판 더미
  rootPt(w,-.12,1.45+Math.sin(t*5)*.04,.42,_t);aimAt(L,n.uaR,n.laR,_t,.85*e);aimAt(L,n.laR,n.fR,_t,.9*e);rootPt(w,.15,.95,.36,_t);aimAt(L,n.uaL,n.laL,_t,.8*e);aimAt(L,n.laL,n.fL,_t,.85*e);rotW(L,n.head,_RW,-.3*e);break}
 case 'pour':{// 두 손으로 통을 들어 기울여 붓기
  rotW(L,n.torso,_RW,-.25*e);for(const s of [-1,1]){const ua=s<0?n.uaR:n.uaL,la=s<0?n.laR:n.laL,f=s<0?n.fR:n.fL;rootPt(w,s*.2,1.05,.45,_t);aimAt(L,ua,la,_t,.9*e);aimAt(L,la,f,_t,.9*e)}break}
 case 'talk':{if(D.o){const p=D.o.root.position;const want=Math.atan2(p.x-w.root.position.x,p.z-w.root.position.z)-w.root.rotation.y;rotW(L,n.head,UP,Math.max(-1,Math.min(1,Math.atan2(Math.sin(want),Math.cos(want))))*e)}rotW(L,n.head,_RW,Math.sin(t*5)*.08*e);rootPt(w,-.25,.95+Math.sin(t*2.1)*.1,.35,_t);aimAt(L,n.uaR,n.laR,_t,.5*e);break}
 case 'clip':{rootPt(w,.08,1.08,.36,_t);aimAt(L,n.uaL,n.laL,_t,.85*e);aimAt(L,n.laL,n.fL,_t,.9*e);rootPt(w,-.02,1.12+Math.sin(t*7)*.02,.36,_t);aimAt(L,n.uaR,n.laR,_t,.8*e);aimAt(L,n.laR,n.fR,_t,.85*e);rotW(L,n.head,_RW,-.4*e);break}
 case 'probe':{rotW(L,n.torso,_RW,-.3*e);rootPt(w,-.05,.92,.55,_t);aimAt(L,n.uaR,n.laR,_t,.9*e);aimAt(L,n.laR,n.fR,_t,.95*e);rootPt(w,.15,1.0,.35,_t);aimAt(L,n.uaL,n.laL,_t,.7*e);rotW(L,n.head,_RW,-.45*e);break}
 case 'lift':{rotW(L,n.torso,_RW,-.15*e);for(const s of [-1,1]){const ua=s<0?n.uaR:n.uaL,la=s<0?n.laR:n.laL,f=s<0?n.fR:n.fL;rootPt(w,s*.17,1.0,.36,_t);aimAt(L,ua,la,_t,.9*e);aimAt(L,la,f,_t,.9*e)}break}
 }}

// ================= 1) 청소원 =================
// 소품: 청소 카트·대걸레·표지판·봉투
function signTex(top,bot,sub){return canvasTex(256,320,(g,w,h)=>{g.fillStyle='#f6c400';g.fillRect(0,0,w,h);g.fillStyle='#111';g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14);
 // 경고 삼각형 + 미끄러지는 사람
 g.fillStyle='#111';g.beginPath();g.moveTo(w/2,40);g.lineTo(w/2+70,160);g.lineTo(w/2-70,160);g.closePath();g.fill();g.fillStyle='#f6c400';g.beginPath();g.moveTo(w/2,62);g.lineTo(w/2+52,148);g.lineTo(w/2-52,148);g.closePath();g.fill();
 g.fillStyle='#111';g.beginPath();g.arc(w/2+14,88,8,0,7);g.fill();g.lineWidth=7;g.strokeStyle='#111';g.lineCap='round';g.beginPath();g.moveTo(w/2+10,98);g.lineTo(w/2-6,120);g.lineTo(w/2-26,124);g.moveTo(w/2-6,120);g.lineTo(w/2+16,134);g.moveTo(w/2+6,104);g.lineTo(w/2+26,112);g.moveTo(w/2+4,104);g.lineTo(w/2-16,100);g.stroke();
 g.fillRect(w/2-40,140,80,4);txt(g,top,w/2,205,46,'#111',900,230);txt(g,bot,w/2,255,30,'#111',800,230);if(sub)txt(g,sub,w/2,292,20,'#333',700,230)})}
const TEX_WET=signTex('미끄럼 주의','바닥 젖음','CAUTION · WET FLOOR'),TEX_CLEAN=signTex('청소중','잠시만 기다려 주세요','CLEANING IN PROGRESS');
function aSign(tex){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({map:tex,roughness:.55});const back=mat('#e6b800',.5);
 for(const s of [-1,1]){const p=new THREE.Group();p.rotation.x=s*.2;p.position.z=0;const pl=new THREE.Mesh(new THREE.BoxGeometry(.3,.62,.012),[back,back,back,back,s>0?m:back,s>0?back:m]);pl.position.set(0,.31,s*.0);p.add(pl);p.position.z=s*.065;p.rotation.x=-s*.2;g.add(p);pl.castShadow=true}
 const top=new THREE.Mesh(new THREE.BoxGeometry(.31,.04,.06),mat('#222',.5));top.position.y=.62;g.add(top);g.userData.sign=1;g.scale.setScalar(1.3);return g}
function makeCart(){const k=new Kit();const Y='#f2c230',GR='#5f6a72',B='#2a5fa8';
 // 몸통(회색 플라스틱 틀) + 선반 2단 + 손잡이
 k.box(.42,.04,.62,GR,0,.2,0);k.box(.42,.04,.62,GR,0,.62,0);for(const x of [-.19,.19])for(const z of [-.29,.29])k.box(.035,.62,.035,GR,x,.42,z);
 k.add(G_.cyl,'#333',0,.9,-.32,0,0,PI/2,.018,.46,.018);for(const x of [-.21,.21])k.box(.03,.5,.03,'#333',x,.68,-.31);
 for(const x of [-.18,.18])for(const z of [-.27,.27]){k.add(G_.cyl,'#1d1d1d',x,.05,z,0,0,PI/2,.045,.03,.045);k.box(.03,.07,.03,'#888',x,.1,z,0,'m')}
 // 노란 걸레 양동이 + 짜개
 k.box(.36,.28,.34,Y,0,.38,.5);k.box(.32,.02,.3,'#7aa7c7',0,.5,.5);k.box(.3,.12,.12,Y,0,.58,.42);k.add(G_.cyl,'#444',0,.62,.36,PI/2,0,0,.02,.16,.02);k.box(.04,.4,.04,Y,.13,.72,.4);
 for(const x of [-.14,.14])for(const z of [.36,.64])k.add(G_.cyl,'#222',x,.2,z,0,0,0,.03,.03,.03);
 // 위 선반: 화장지·세제·분무기
 for(let i=0;i<4;i++)k.add(G_.cyl,'#fbfbf6',-.12+(i%2)*.11,.71+Math.floor(i/2)*.105,.12,PI/2,0,0,.05,.1,.05);
 k.add(G_.cyl,B,.12,.75,.0,0,0,0,.035,.18,.035);k.add(G_.cyl,'#2bb673',.04,.73,-.14,0,0,0,.03,.14,.03);k.box(.03,.05,.04,'#111',.12,.86,.02);
 k.box(.18,.12,.12,'#e8eef2',.1,.7,-.18);// 고무장갑 통
 // 아래 선반: 봉투 묶음·걸레
 k.box(.3,.06,.2,'#e9e4d0',0,.25,-.12);k.box(.28,.05,.18,'#4f8fd8',0,.3,.12);
 // 옆 쓰레기봉투 걸이 + 봉투
 k.box(.04,.04,.5,'#333',-.25,.62,0);const g=k.build(true);
 const bag=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),mat('#f0f0ea',.75));bag.scale.set(.7,1.05,1.15);bag.position.set(-.32,.42,0);g.add(bag);g.userData.bag=bag;
 const mop=makeMop();mop.position.set(.0,.45,.52);mop.rotation.set(-.12,0,.05);g.add(mop);g.userData.mop=mop;return g}
function makeMop(){const k=new Kit();k.add(G_.cyl,'#9fb1bf',0,.62,0,0,0,0,.014,1.25,.014,'m');k.box(.04,.05,.05,'#2a5fa8',0,1.25,0);k.box(.32,.04,.07,'#2a5fa8',0,0,0);for(let i=0;i<9;i++)k.box(.03,.06,.09,'#e9edf0',-.14+i*.035,-.03,0);return k.build()}
function makeBag(col){const m=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),mat(col||'#f0f0ea',.75));m.scale.set(.85,1.1,.85);const k=new THREE.Mesh(new THREE.ConeGeometry(.05,.08,8),mat(col||'#f0f0ea',.75));k.position.y=.24;m.add(k);return m}
function makeBrush(){const k=new Kit();k.add(G_.cyl,'#2a5fa8',0,.2,0,0,0,0,.012,.4,.012);k.add(G_.sph,'#ffffff',0,0,0,0,0,0,.05,.06,.05);return k.build()}
function makeCloth(){const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.02,.1),mat('#5aa2e0',.8));return m}
// 손에 든 물건: 매 프레임 손뼈 위치로
const HELD=[];function hold(p,obj,hand,off){obj.visible=true;if(!obj.parent)KG.add(obj);HELD.push({p,obj,hand:hand||'FistR',off:off||V(0,0,0)});return obj}
function unhold(obj){for(let i=HELD.length-1;i>=0;i--)if(HELD[i].obj===obj)HELD.splice(i,1);if(obj.parent)obj.parent.remove(obj)}
function heldStep(){for(const h of HELD){if(!h.p.root.visible){h.obj.visible=false;continue}h.obj.visible=true;const b=S.boneOf(h.p,h.hand);b.getWorldPosition(h.obj.position);h.obj.position.add(_v2.copy(h.off).applyQuaternion(h.p.root.quaternion));h.obj.rotation.y=h.p.root.rotation.y}}
// 대걸레 몸짓 중 손잡이: 손~바닥
function mopStep(){for(const c of CLN.concat(MOPPERS)){const m=c.mopHand;if(!m)continue;if(!c.root.visible){m.visible=false;continue}m.visible=true;const L=c._K;
 if(L&&L.g&&L.g.k==='mop'&&c._mopH){const H=c._mopH,T=c._mopT;m.position.copy(H);_v2.copy(T).sub(H);const len=_v2.length();m.quaternion.setFromUnitVectors(UP,_v2.normalize());m.scale.set(1,len/1.25,1);m.position.y=Math.max(H.y,.02+FY*(H.y>FY?1:0))}
 else{S.boneOf(c,'FistR').getWorldPosition(m.position);m.position.y-=.75;m.quaternion.setFromEuler(new THREE.Euler(.05,c.root.rotation.y,0));m.position.add(_v2.set(Math.sin(c.root.rotation.y)*.12,0,Math.cos(c.root.rotation.y)*.12));m.scale.set(1,1,1)}}}

// 쓰레기통(사무동·휴게실·식당·흡연장) — 채워지면 비움
const BINS=[];
function addBin(x,z,name,col){const v=S.freeV(V(x,0,z));const k=new Kit();k.add(G_.cyl,col||'#5d6d7e',0,.24,0,0,0,0,.17,.46,.15);k.add(G_.cyl,'#2f3a44',0,.48,0,0,0,0,.18,.03,.18);const g=k.build(true);
 g.position.set(x,FY*(name.includes('식당')||name.includes('휴게')?1:0),z);scene.add(g);const fill=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.02,10),mat('#e7e3d6',.8));fill.position.y=.1;g.add(fill);
 const b={g,fill,lv:R()*.4,name,stand:v,rate:.0016+R()*.001};BINS.push(b);return b}
addBin(-42.3,26.0,'사무실');addBin(-42.3,31.9,'사무실 경리석 옆');addBin(-37.5,25.6,'탕비실');addBin(38.75,11.0,'휴게실','#2e7d6b');const CAFE_BIN=addBin(39.0,34.2,'신관 식당 입구','#2e7d6b');/* 아래에서 신관 식당 문 옆으로 옮겨짐 */addBin(-60.1,30.7,'흡연장 옆','#6d4c41');/* 흡연장은 서쪽 잔디(2026-12-10) */

// 식당홀·주방·영양사실(x -18.6~-8.5, z 23.2~35.2) 칸 표시 — 청소원 길찾기에서 못 들어가게(index.html astar의 p.navBlk)
const CAFE_R=[-999,-999,-998,-998];/* 2026-12-10 주방은 복지관 2층 — 1층 격자에선 막지 않음(2층은 access.js 'wfKitchen') */let CAFE_BLK=null;// 복지 신관 1층 주방(위생구역) — 옛 식당 자리는 이제 1공장 휴게실이라 청소원도 들어감
function cafeBlk(){if(CAFE_BLK)return CAFE_BLK;const GW=window.NAVG.GW,GH=170,GX0=window.NAVG.GX0,GZ0=-27,CS=.5;const m=new Uint8Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX0+i*CS,z=GZ0+j*CS;if(x>=CAFE_R[0]&&x<=CAFE_R[2]&&z>CAFE_R[1]+.05&&z<=CAFE_R[3])m[j*GW+i]=1}return CAFE_BLK=m}
// 청소원 만들기
const CLN=[];
const UNI={F:{Shirt:'#a9cbe0',Vest:'#7f8f9b',Pants:'#56657a',Hat:'#8fb3cc',Skin:'#d9a984',Hair:'#4a423d',Shoes:'#ece9e2',Pocket:'#6f7f8b',Badge:'#ffffff'},
 M:{Shirt:'#a3c4d8',Vest:'#7a8995',Pants:'#4f5d70',Hat:'#89aec7',Skin:'#c99472',Hair:'#56514c',Shoes:'#3b3f44',Pocket:'#6f7f8b',Badge:'#ffffff'}};
const WG=()=>FAC.wing;const EAST=()=>(WG().x1||41.3)-.35;// 복도 동쪽 벽 쪽
const CART_HOME=[V(),V(),V(61.0,0,32.45)];/* [2] = 2동 청소원(2-b2): 2동 화장실·휴게실 앞(방 북쪽 벽, 두 문 사이) */// 청소도구 자리: 출입동 로비 옆(없으면 복지동 남문 안)
function refreshHome(){const A=FAC.annex;CART_HOME.forEach((v,i)=>{if(i>1)return;if(A&&A.lobby&&A.x0!=null){// 로비 서쪽 벽(x -21)에 붙여 세로로 2대 — 식당 벽(x -18.6)·의자와 안 겹치게(카트 폭 0.42, 길이 z-0.67~+0.32)
  v.set(-20.62,0,27.3+i*1.25)}else{const d=WG().door||V(40.25,0,23);v.set(EAST(),0,d.z-1.4-i*.8)}})}
refreshHome();
function boneAttach(p,bone,obj,off){const b=S.boneOf(p,bone);if(b===p.g)return;const gg=new THREE.Group();const s=new THREE.Vector3();p.g.updateMatrixWorld(true);b.getWorldScale(s);gg.scale.set(1/s.x,1/s.y,1/s.z);b.add(gg);obj.position.copy(off||V(0,0,0));gg.add(obj)}
function makeCleaner(i){const F=i!==1;const p=S.makePerson(F?'worker_f':'worker_m',F?UNI.F:UNI.M);p.mixer.update(0);p.g.updateMatrixWorld(true);
 // 고무장갑(분홍/노랑) + 팔토시(여사님) + 앞치마
 const gm=mat(F?'#e2557a':'#f2c230',.35);for(const sd of ['R','L']){const gl=new THREE.Mesh(G_.sph,gm);gl.scale.set(.055,.065,.055);boneAttach(p,'Fist'+sd,gl,V(0,.02,0));const cf=new THREE.Mesh(new THREE.CylinderGeometry(.052,.048,.1,10),gm);boneAttach(p,'LowerArm'+sd,cf,V(0,.12,0))}
 if(F){for(const sd of ['R','L']){const sl=new THREE.Mesh(new THREE.CylinderGeometry(.058,.055,.16,10),mat('#30486b',.8));boneAttach(p,'LowerArm'+sd,sl,V(0,.04,0))}
  const ap=new THREE.Mesh(new THREE.BoxGeometry(.33,.55,.02),mat('#6c7f93',.85));const tb=S.boneOf(p,'Abdomen');boneAttach(p,'Abdomen',ap,V(0,-.12,.16))}
 // 모자챙
 {const brim=new THREE.Mesh(new THREE.BoxGeometry(.2,.015,.12),mat(F?'#7a9fb8':'#759ab3',.6));boneAttach(p,'Head',brim,V(0,.2,.15))}
 const name=['김순옥','이만복','최명자'][i];
 const w=Object.assign(p,{role:'청소원',name,title:F?'여사님':'반장님',sex:F?'F':'M',absent:0,dead:false,state:'home',cIdx:i,spd:1.2,exempt:false,
  arrive:tm(6,52)+i*4,leave:tm(16,2)+i*5,site2:i===2,done:{},cart:null,cartAt:null,mopHand:null});
 w.cart=makeCart();w.cart.position.copy(CART_HOME[i]).setY(FY*0);w.cart.rotation.y=PI;scene.add(w.cart);w.cartAt='home';
 const mh=makeMop();mh.visible=false;KG.add(mh);w.mopHand=null;w._mopObj=mh;
 w.navBlk=cafeBlk();/* 주방은 위생구역 — 청소원 길찾기에서 뺌(돌아서 다님) */
 hookG(w);w.brain=cleanerDay(w);S.extras.push(w);CLN.push(w);if(FAC.people)FAC.people.push(w);return w}

// --- 카트 끌기: 사람 앞에 붙이기 / 내려놓기 ---
function cartGrab(c){const ct=c.cart;c.root.attach(ct);ct.position.set(0,0,.82);ct.rotation.set(0,PI,0);c.cartAt='hand';c.carry=null;gst(c,'push',0,{hy:.92,hz:.45});c.spd=1.05}
function cartDrop(c,at,ry){const ct=c.cart;scene.attach(ct);if(at){ct.position.set(at.x,0,at.z)}ct.position.y=Math.max(0,c.root.position.y);ct.rotation.set(0,ry==null?ct.rotation.y:ry,0);c.cartAt='floor';if(c._K&&c._K.g&&c._K.g.k==='push')gEnd(c);c.spd=1.2}
// 카트 높이: 복지동·식당 바닥은 FY 위


const cStop=c=>()=>G.fire||!!(G.ev&&G.ev.alarm)||PH()==='밤'||G.closedToday;
function* walkC(c,to,max){const stop=cStop(c);let e=0;const g=S.walk(c,to.clone());try{while(true){if(stop()||e>(max||120))return false;const r=g.next();if(r.done)return d2(c.root.position,to)<1.2;
 e+=G.dt;yield}}finally{try{g.return()}catch(_){}}}
function* waitC(c,s){let a=0;const stop=cStop(c);while(a<s){if(stop())return false;a+=G.dt;yield}return true}
function* turnC(c,ang){S.face(c,ang);let a=0;while(c._yT!=null&&a<1.5){a+=G.dt;yield}}
// 똑바로 천천히 이동(대걸레질하며)
function* slideC(c,to,spd){const P=c.root.position;let a=0;const stop=cStop(c);while(a<30){if(stop())return false;const dx=to.x-P.x,dz=to.z-P.z,L=Math.hypot(dx,dz);if(L<.04)break;const s=Math.min(L,spd*G.dt);if(wallAhead(P,P.x+dx/L*s,P.z+dz/L*s))break;P.x+=dx/L*s;P.z+=dz/L*s;S.gaitAnim(c,false,s/Math.max(1e-4,G.dt));a+=G.dt;yield}S.play(c,'Idle');return true}
// 미끄러지듯 걷기가 벽·물건 안으로 들어가려 하면 그 앞에서 멈춤(crowd.js 기준, 원래 안에 있던 경우는 그대로)
function wallAhead(P,nx,nz){const C=window.CROWD;return !!(C&&C.solidAt&&P.y<.6&&!C.solidAt(P.x,P.z)&&C.solidAt(nx,nz))}
function* pick(c,n){for(let i=0;i<(n||1);i++){S.replay(c,'PickUp');if(!(yield* waitC(c,.9)))return false}S.play(c,'Idle');return true}

// --- 표지판 놓기/치우기 ---
function placeSign(tex,x,z,ry,y){const s=aSign(tex);s.position.set(x,y==null?FY:y,z);s.rotation.y=ry||0;scene.add(s);return s}
function removeSign(s){if(s&&s.parent)s.parent.remove(s)}

// --- 화장실 자리 예약(life.js RES) ---
function resMap(){const L=LIFE();return L&&L.RES instanceof Map?L.RES:null}
function resTake(c,key){const M=resMap();if(!M)return true;const o=M.get(key);if(o&&o!==c&&o.root&&(o.root.visible||o._hid)&&!o.dead)return false;M.set(key,c);(c._res=c._res||new Set()).add(key);return true}
function resDrop(c,key){const M=resMap();if(M&&M.get(key)===c)M.delete(key);if(c._res)c._res.delete(key)}
function resDropAll(c){if(c._res)[...c._res].forEach(k=>resDrop(c,k))}
function* resWait(c,key,max){let a=0;while(!resTake(c,key)){a+=G.dt;if(a>(max||20))return false;yield}return true}

// --- 화장지 재고 (사용 기록을 life RES로 대충 셈) ---
const PAPER={};let paperSeen=new Map();
function paperTick(){const M=resMap();if(!M)return;(FAC.toilets||[]).forEach((T,ti)=>{const tk=(T.sex||'M')+'t'+ti;const P_=PAPER[tk]||(PAPER[tk]=T.stalls.map(()=>1));P_.forEach((v,i)=>{const o=M.get('st'+tk+i);const was=paperSeen.get(tk+i);if(o&&o.role!=='청소원'&&was!==o){P_[i]=Math.max(0,v-.12-R()*.08)}paperSeen.set(tk+i,o||null)})})}
setInterval(paperTick,700);

// --- 젖은 바닥(대걸레 자리) ---
const WET=[];// {x0,z0,x1,z1,till,signs:[],by,side,slipped}
function wetAdd(r,by){const w=Object.assign({till:1e9,signs:[],by,slipped:false,at:G.t},r);if(r.dry==null)w.dry=0;WET.push(w);return w}
const NOW=()=>S.now?S.now():G.t; // 날 바뀌어도 이어지는 시계(index.html now)
function wetDry(w,after){w.till=NOW()+(after||5)}
function wetRemove(w){w.signs.forEach(removeSign);const i=WET.indexOf(w);if(i>=0)WET.splice(i,1)}
// 사람이 젖은 쪽을 피해서 마른 쪽으로 / 덜렁이는 미끄러질 수 있음
const SLIP_NAMES=new Set();
function wetStep(dt){if(!WET.length||dt<=0)return;for(let i=WET.length-1;i>=0;i--){const w=WET[i];if(NOW()>w.till&&!w.keepSigns){wetRemove(w);continue}}
 const ppl=[...W,...(S.OFF||[]),...staffList()];for(const p of ppl){if(!p.root.visible||p.dead||p._hid||p.root.parent!==scene||MOPPERS.includes(p))continue;/* 걸레질하는 조리원 본인은 밀어내지 않음 */const P=p.root.position;
  for(const w of WET){if(NOW()>w.till)continue;if(P.x<w.x0-.3||P.x>w.x1+.3||P.z<w.z0-.3||P.z>w.z1+.3)continue;
   const mv=Math.hypot(p.vx||0,p.vz||0);if(w.ax==='x'){const mid=(w.x0+w.x1)/2;const tgt=w.dry;if(Math.abs(P.x-tgt)>.05&&!p._careless){P.x+=Math.sign(tgt-P.x)*Math.min(Math.abs(tgt-P.x),dt*1.1)}}
   else if(w.ax==='z'){const tgt=w.dry;if(Math.abs(P.z-tgt)>.05&&!p._careless)P.z+=Math.sign(tgt-P.z)*Math.min(Math.abs(tgt-P.z),dt*1.1)}
   const inside=P.x>w.x0&&P.x<w.x1&&P.z>w.z0&&P.z<w.z1;
   if(inside&&mv>.5&&!w.slipped&&W.includes(p)&&p._wetSeen!==w){p._wetSeen=w;const B=p._bh;const careless=(p.vio||0)>.25||(B&&/급|덜렁|느긋/.test(B.type||''))||p.cur==='Run';const ch=careless?.35:.06;if(R()<ch){w.slipped=true;slip(p,w,careless)}}}}}
function slip(p,w,careless){const fall=R()<.3;const cl=w.by;
 const body=function*(){S.replay(p,'RecieveHit');let a=0;while(a<.5){a+=G.dt;yield}
  if(fall){S.play(p,'Defeat',.25);a=0;while(a<2.2){a+=G.dt;yield}let mk=null;try{mk=S.minorMark(p,'Hips')}catch(e){}
   S.log(`[잔사고] ${p.role} ${p.name} — 청소 중 젖은 복도 바닥에서 미끄러져 엉덩방아 (미끄럼 주의 표지 있었음)`,'minor');S.log(`${p.name} — 엉덩이 타박, 잠깐 앉았다가 괜찮다며 일어남`,'minor');
   if(mk)setTimeout(()=>{try{mk.remove()}catch(e){}},60000);if(S.G.minor!=null)S.G.minor++}
  else{S.log(`[아차사고] ${p.role} ${p.name} — 젖은 복도에서 미끄러질 뻔, 벽 짚고 버팀`,'minor')}
  S.play(p,'Idle',.3);a=0;while(a<.8){a+=G.dt;yield}
  if(cl&&cl.root.visible&&d2(cl.root.position,p.root.position)<8){LOG(`청소원 ${cl.name} ${cl.title} — "${fall?'아이고 괜찮아요? ':''}바닥 젖었어요, 표지판 보고 옆으로 다니세요~"`);
   try{const L=LIFE();if(L&&L.remember){L.remember(p,'scold',cl,-.12,`청소 ${cl.title}한테 젖은 바닥 밟았다고 한소리 들음`);if(fall)L.remember(cl,'worry',p,.05,`${p.name}이 내가 닦은 바닥에서 넘어짐 — 표지판 하나 더 세워야지`)}}catch(e){}}
  if(careless)p.vioCount=(p.vioCount||0)+1};
 hijack(p,body)}
// 지금 하던 흐름(override)을 잠깐 멈추고 끼워 넣었다가 그대로 돌려줌
function hijack(p,body){const prev=p.override;const g=(function*(){try{yield* body()}finally{}if(prev){p.override=prev;yield}else{p.replan=true}})();p.override=g}

// --- 인사·수다 ---
let greetT=-99;
function* greetNear(c){if(NOW()-greetT<6||R()>.35)return;const o=[...W,...(S.OFF||[])].find(p=>p.root.visible&&!p.dead&&!p._hid&&d2(p.root.position,c.root.position)<2.2&&p.root.parent===scene);if(!o||o._greetC===G.day+'_'+c.name)return;
 o._greetC=G.day+'_'+c.name;greetT=NOW();S.lookAtP(c,o.root.position);gst(c,'bow',1.2);
 const lines=c.sex==='F'?['"수고 많으세요~"','"식사는 하셨어요?"','"오늘도 안전하게요~"']:['"수고하십니다"','"날씨 좋네요"','"안전하게 하세요"'];
 if(R()<.5)LOG(`청소원 ${c.name} ${c.title} — ${o.name}에게 ${lines[R()*lines.length|0]} 인사, ${o.name}도 "${c.title} 감사합니다"`);
 try{const L=LIFE();if(L&&L.remember){L.remember(o,'greet',c,.1,`청소 ${c.title}께서 반갑게 인사해 주심`);L.remember(c,'greet',o,.08,`${o.name}이 인사 잘 받아 줌`)}}catch(e){}
 yield* waitC(c,1.2);if(c.cartAt==='hand')gst(c,'push',0,{hy:.92,hz:.45})}
function* chatAunty(c){if(once['chat'+c.name+G.day])return;const a=staffList().find(o=>o.role==='조리원'&&o.root.visible&&!o._hid&&d2(o.root.position,c.root.position)<3.5&&(!o._L||!o._L.g));if(!a)return;once['chat'+c.name+G.day]=1;
 S.lookAtP(c,a.root.position);gst(c,'talk',5,{o:a});try{if(a._L&&!a._L.g)a._L.g={k:'talk',t:0,d:5,data:{o:c,spk:()=>c}}}catch(e){}
 const T=[`"${a.name.slice(0,1)}여사, 오늘 국 냄새 좋더라~" "남은 거 좀 싸 가요"`,`"허리 괜찮아요?" "파스 붙이고 버텨요, 언니도 무리 마요"`,`"손주 돌잔치 했다며?" "사진 보여 줄게요"`,`"식판 반납대 물기 좀 닦아 놨어요" "아이고 고마워라"`];
 LOG(`청소원 ${c.name} ↔ 조리원 ${a.name} — ${T[(G.day+c.cIdx)%T.length]}`);
 try{const L=LIFE();if(L&&L.remember){L.remember(c,'chat',a,.15,`${a.name} 이모님이랑 수다`);L.remember(a,'chat',c,.15,`청소 ${c.title}이랑 수다`)}}catch(e){}
 yield* waitC(c,5)}

// --- 화장실 청소 ---
const TNAME=T=>{if(T.label)return T.label+' '+(T.sex==='F'?'여자':'남자');const w=WG();const inWing=T.door.x>(w.x0||33)-1&&T.door.x<(w.x1||42)+1&&T.door.z>(w.z0||-23)-1&&T.door.z<(w.z1||23)+1;return (inWing?'복지동 ':'출입동 ')+(T.sex==='F'?'여자':'남자')};
function toiletAt(i){if(i&&typeof i==='object')return i;const L=FAC.toilets||[FAC.toiletM,FAC.toiletF];return L[i%L.length]||null}
function* toiletClean(c,ti,quick){const T=toiletAt(ti);if(!T||!T.door)return;const sx=T.sex||(T===FAC.toiletF?'F':'M');const L=FAC.toilets||[];const tk=sx+(L.indexOf(T)>=0?'t'+L.indexOf(T):(T.id||''));const tag=TNAME(T);const up=T.door.y>2;
 if(up)yield* parkAnx(c);else if(c.cartAt!=='hand')yield* fetchCart(c);
 const dO=T.doorOut||T.door,dI=T.doorIn||T.door;const out=V(dO.x-T.door.x,0,dO.z-T.door.z);if(out.lengthSq()<1e-4)out.set(T.door.x-dI.x,0,T.door.z-dI.z);out.normalize();const side=V(-out.z,0,out.x);
 if(up){if(!(yield* walkC(c,V(dO.x,dO.y,dO.z),200)))return}else{const park=S.freeV(V(dO.x,0,dO.z).addScaledVector(out,.35).addScaledVector(side,.8));if(!(yield* walkC(c,park.clone().addScaledVector(side,-.6))))return;cartDrop(c,park,Math.atan2(-side.x,-side.z))}
 const sp=V(T.door.x,0,T.door.z).addScaledVector(out,.3).addScaledVector(side,-.6);const sign=placeSign(TEX_CLEAN,sp.x,sp.z,Math.atan2(out.x,out.z),c.root.position.y);LOG(`청소원 ${c.name} ${c.title} — ${tag} 화장실 앞에 "청소중" 표지 세움${quick?' (점검)':''}`);
 c.cart.userData.mop.visible=false;const brush=makeBrush();
 try{
  const fx=[];T.stalls.forEach((s,i)=>fx.push({k:'st'+tk+i,p:s,low:.42,kind:'변기'}));(T.urinals||[]).forEach((s,i)=>fx.push({k:'ur'+tk+i,p:s,low:.75,kind:'소변기'}));T.sinks.forEach((s,i)=>fx.push({k:'sk'+tk+i,p:s,low:.9,kind:'세면대'}));
  const list=quick?fx.filter((f,i)=>i%2===0):fx;let done=0,waitN=0;
  for(const f of list){if(!(yield* resWait(c,f.k,quick?6:14))){waitN++;continue}
   if(!(yield* walkC(c,V(f.p.x,0,f.p.z),30)))return;if(f.p.f!=null)yield* turnC(c,f.p.f);crowdEx(c,true);
   hold(c,f.kind==='세면대'?makeCloth():brush,'FistR',V(0,-.06,0));gst(c,'scrub',0,{low:f.low});if(!(yield* waitC(c,quick?1.5:2.4)))return;gEnd(c);
   if(f.kind==='변기'){const i=+f.k.slice(('st'+tk).length);const P_=PAPER[tk]||(PAPER[tk]=T.stalls.map(()=>1));if(P_[i]<.6){gst(c,'reach',1.4);yield* waitC(c,1.4);P_[i]=1;c._paper=(c._paper||0)+1}}
   if(f.kind==='세면대'&&R()<.5){gst(c,'reach',1.2);yield* waitC(c,1.2)}
   unholdAll(c);crowdEx(c,false);resDrop(c,f.k);done++}
  // 바닥 물걸레: 기구 앞자리들을 방 가운데로 당긴 점을 한 바퀴(그동안 전체 사용 잠깐 막음)
  const keys=fx.map(f=>f.k).concat(['sk'+tk]);keys.forEach(k=>resTake(c,k));
  const pts=fx.map(f=>V(f.p.x,0,f.p.z));const cen=pts.reduce((a,b)=>a.add(b),V(dI.x,0,dI.z)).multiplyScalar(1/(pts.length+1));
  const route=pts.map(p=>p.clone().lerp(cen,.45)).sort((a,b)=>Math.atan2(a.z-cen.z,a.x-cen.x)-Math.atan2(b.z-cen.z,b.x-cen.x));const far=route.reduce((m,p,i)=>d2(p,dI)>d2(route[m],dI)?i:m,0);const R2=route.slice(far).concat(route.slice(0,far));R2.push(V(dI.x,0,dI.z));
  c.mopHand=c._mopObj;gst(c,'mop',0);for(const p of R2){p.y=c.root.position.y;if(!(yield* slideC(c,p,.5)))break}
  gEnd(c);c.mopHand=null;c._mopObj.visible=false;keys.forEach(k=>resDrop(c,k));
  const paperN=c._paper||0;c._paper=0;
  LOG(`청소원 ${c.name} ${c.title} — ${tag} 화장실 청소 끝 (변기·${(T.urinals||[]).length?'소변기·':''}세면대 ${done}곳, 바닥 물걸레${paperN?`, 화장지 ${paperN}롤 보충`:''}${waitN?`, 사용 중이라 ${waitN}곳은 나중에`:''})`);
  if(R()<.6){const o=W.find(p=>p.root.visible&&d2(p.root.position,T.door)<4&&p.sex===sx);if(o){LOG(`${o.name} — 화장실 앞에서 기다리다 "${c.title} 덕분에 깨끗하네요, 감사합니다"`);try{const L=LIFE();if(L&&L.remember)L.remember(c,'thanks',o,.25,`${o.name}이 화장실 깨끗하다고 고맙다 함`)}catch(e){}}}
 }finally{removeSign(sign);unhold(brush);unholdAll(c);resDropAll(c);gEnd(c);c.mopHand=null;c._mopObj.visible=false;crowdEx(c,false);if(c.cart.parent===scene)c.cart.userData.mop.visible=true}
 yield* fetchCart(c)}
function unholdAll(c){for(let i=HELD.length-1;i>=0;i--)if(HELD[i].p===c){const o=HELD[i].obj;HELD.splice(i,1);if(o.parent)o.parent.remove(o)}}

// --- 카트 가지러 ---
function* fetchCart(c){if(c.cartAt==='hand')return true;const ct=c.cart;const p=ct.position.clone();const back=V(Math.sin(ct.rotation.y+PI),0,Math.cos(ct.rotation.y+PI));// 카트 손잡이 쪽
 const st=S.freeV(V(p.x+Math.sin(ct.rotation.y)*.85,0,p.z+Math.cos(ct.rotation.y)*.85));if(!(yield* walkC(c,st,90)))return false;S.lookAtP(c,p,true);yield* waitC(c,.3);cartGrab(c);return true}

// --- 복도·식당 물걸레 ---
function* mopStrip(c,r,label,opts){opts=opts||{};// r={x0,x1,z0,z1,ax:'x'|'z',lanes:[{a,b,dry}]}
 if(c.cartAt!=='hand')yield* fetchCart(c);
 const lanes=r.lanes;const first=lanes[0];if(!(yield* walkC(c,first.park.clone())))return;cartDrop(c,first.park,first.cry);
 const wets=[];c.mopHand=c._mopObj;
 try{
 for(const ln of lanes){const w=wetAdd({x0:ln.x0,x1:ln.x1,z0:ln.z0,z1:ln.z1,ax:r.ax,dry:ln.dry},c);w.keepSigns=true;wets.push(w);
  ln.signs.forEach(s=>w.signs.push(placeSign(TEX_WET,s[0],s[1],s[2],c.root.position.y)));
  if(!(yield* walkC(c,ln.a.clone(),40)))break;S.lookAtP(c,ln.b);yield* waitC(c,.4);gst(c,'mop',0);crowdEx(c,true);
  const L=d2(ln.a,ln.b);const n=Math.max(1,Math.ceil(L/1.2));for(let k=1;k<=n;k++){const p=ln.a.clone().lerp(ln.b,k/n);p.y=c.root.position.y;if(!(yield* slideC(c,p,.42)))break;if(opts.chat)yield* chatAunty(c);if(c._K&&!c._K.g)gst(c,'mop',0)}
  gEnd(c);crowdEx(c,false);wetDry(w,7);w.keepSigns=false}
 LOG(`청소원 ${c.name} ${c.title} — ${label} 물걸레질 끝, "미끄럼 주의" 표지는 마를 때까지 둠`);
 }finally{gEnd(c);c.mopHand=null;c._mopObj.visible=false;crowdEx(c,false);wets.forEach(w=>{w.keepSigns=false;if(w.till>NOW()+7)wetDry(w,7)})}
 // 마를 동안 근처 손잡이·창틀 닦기
 const cl=makeCloth();hold(c,cl,'FistR',V(0,-.05,0));gst(c,'scrub',4,{low:1.0});yield* waitC(c,4);unhold(cl);
 yield* fetchCart(c)}
// 복도 구간(서쪽 절반 → 동쪽 절반)
function corridor(z0,z1){const Wg=WG();const cx0=(FAC.toiletM?FAC.toiletM.door.x:39.3)+.15,cx1=(Wg.x1||41.3)-.05,mid=(Wg.corridorX||40.25)+.05,wx=(cx0+mid)/2,ex=(mid+cx1)/2;return{ax:'x',lanes:[
 {x0:cx0,x1:mid,z0,z1,dry:ex+.05,a:V(wx,0,z0+.3),b:V(wx,0,z1-.3),park:V(EAST(),0,z0-.75),cry:PI,signs:[[wx,z0-.25,0],[wx,z1+.25,PI]]},
 {x0:mid,x1:cx1,z0,z1,dry:wx,a:V(ex,0,z1-.3),b:V(ex,0,z0+.3),park:V(EAST(),0,z0-.75),cry:PI,signs:[[ex,z1+.25,PI],[ex,z0-.25,0]]}]}}
// 복도에서 문·통로가 없는 긴 구간 3개(FAC에서 계산)
function corridorGaps(){const Wg=WG();const blk=[];for(const k in FAC){const r=FAC[k];if(r&&r.door&&r.door.isVector3&&k!=='wing'&&r.door.x>(Wg.x0||33)&&r.door.x<(Wg.x1||42)+.5&&r.door.z>(Wg.z0||-23)-.5&&r.door.z<(Wg.z1||23)+.5)blk.push([r.door.z-.75,r.door.z+.75])}
 ['hallN','hallS'].forEach(k=>{if(Wg[k])blk.push([Wg[k].z-1.3,Wg[k].z+1.3])});blk.push([-1e9,(Wg.z0||-22.8)+1.2],[(Wg.z1||22.8)-2.4,1e9]);blk.sort((a,b)=>a[0]-b[0]);
 const gaps=[];let cur=blk[0][1];for(let i=1;i<blk.length;i++){if(blk[i][0]-cur>2.6)gaps.push([cur+.15,Math.min(blk[i][0]-.15,cur+6)]);cur=Math.max(cur,blk[i][1])}
 gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));while(gaps.length<3)gaps.push(gaps[0]||[-6.5,-1]);return gaps.slice(0,3).sort((a,b)=>a[0]-b[0])}
function annexCor(){const A=FAC.annex;if(!A||!A.corridor||A.corridor.length<2)return corSeg(0);const xs=A.corridor.map(p=>p.x),zc=A.corridor[0].z;const x0=Math.min(...xs)+.3,x1=Math.max(...xs)-.2;const za=zc-.45,zb=zc+.45;
 return{ax:'z',lanes:[{x0,x1,z0:zc-.95,z1:zc,dry:zb,a:V(x1-.3,0,za),b:V(x0+.3,0,za),park:S.freeV(V(x1+.6,0,zc+.3)),cry:-PI/2,signs:[[x1+.25,za,PI/2],[x0-.25,za,-PI/2]]},{x0,x1,z0:zc,z1:zc+.95,dry:za,a:V(x0+.3,0,zb),b:V(x1-.3,0,zb),park:S.freeV(V(x1+.6,0,zc+.3)),cry:-PI/2,signs:[[x0-.25,zb,-PI/2],[x1+.25,zb,PI/2]]}]}}
function corSeg(i){const g=corridorGaps()[i];return corridor(g[0],g[1])}
// 식당 통로(탁자 사이) — FAC.cafe.tables에서 계산
function cafeFloor(i){const c=FAC.cafe;const T=c.tables&&c.tables.length?c.tables:c.seats;const ux=[...new Set(T.map(t=>Math.round(t.x*10)/10))].sort((a,b)=>a-b),uz=[...new Set(T.map(t=>Math.round(t.z*10)/10))].sort((a,b)=>a-b);
 const alongZ=ux.length<=uz.length;const cols=alongZ?ux:uz,rows=alongZ?uz:ux;const sv=c.serve.reduce((a,b)=>a+(alongZ?b.x:b.z),0)/c.serve.length;
 let at;if(i===0&&cols.length>1)at=(cols[0]+cols[1])/2;else{const near=Math.abs(cols[0]-sv)<Math.abs(cols[cols.length-1]-sv)?cols[0]:cols[cols.length-1];at=near+(sv<near?-1.25:1.25)}
 const r0=rows[0]-.95,r1=rows[rows.length-1]+.95;const dry=at+(i===0?.75:(sv<at?.65:-.65));
 const P=(u,v)=>alongZ?V(u,0,v):V(v,0,u);const rect=alongZ?{x0:at-.45,x1:at+.45,z0:r0,z1:r1}:{x0:r0,x1:r1,z0:at-.45,z1:at+.45};
 const pk=S.freeV(P(at+(i===0?1.1:-.9),r1-.3));
 return{ax:alongZ?'x':'z',lanes:[Object.assign(rect,{dry,a:P(at,r1-.3),b:P(at,r0+.3),park:pk,cry:alongZ?PI:-PI/2,signs:[[...(alongZ?[at,r0-.15]:[r0-.15,at]),alongZ?0:PI/2],[...(alongZ?[at,r1+.15]:[r1+.15,at]),alongZ?PI:-PI/2]]})]}}

// --- 쓰레기통 비우기 → 분리수거장 ---
function* binRound(c,names,label){if(c.cartAt!=='hand')yield* fetchCart(c);let n=0;const bags=[];
 for(const b of BINS.filter(b=>names.some(nm=>b.name.includes(nm)))){if(!(yield* walkC(c,b.stand.clone(),150)))return;S.lookAtP(c,b.g.position);yield* waitC(c,.3);
  gst(c,'tie',1.6);yield* waitC(c,1.6);S.replay(c,'PickUp');yield* waitC(c,.8);S.play(c,'Idle');const bag=makeBag(b.lv>.6?'#efefe6':'#f4f4ee');bag.scale.multiplyScalar(.7+b.lv*.5);c.cart.add(bag);bag.position.set(-.3+(bags.length%2)*.1,.78+Math.floor(bags.length/2)*.12,-.1+bags.length*.06);bags.push(bag);
  b.lv=0;b.fill.position.y=.1;n++;gst(c,'push',0,{hy:.92,hz:.45});yield* greetNear(c)}
 // 분리수거장
 const bins=FAC.waste.bins;const kinds=FAC.waste.binKinds;const bf=bins[0].f!=null?bins[0].f:PI,fw=V(Math.sin(bf),0,Math.cos(bf));const bc=bins.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/bins.length);const cartP=S.freeV(bc.clone().addScaledVector(fw,-1.4));
 if(!(yield* walkC(c,cartP.clone().addScaledVector(fw,-.2),200)))return;cartDrop(c,cartP,bf);
 for(let k=0;k<bags.length;k++){const bi=k%3===2?kinds.indexOf('플라스틱'):kinds.indexOf('일반');const bp=bins[Math.max(0,bi)];const bag=bags[k];c.cart.remove(bag);
  if(!(yield* walkC(c,bp.clone().addScaledVector(fw,-.25),40)))break;S.lookAtP(c,bp.clone().addScaledVector(fw,1.05));hold(c,bag,'FistR',V(0,-.18,.05));S.replay(c,'PickUp');yield* waitC(c,.9);unhold(bag);S.play(c,'Idle')}
 if(R()<.6){const ci=kinds.indexOf('종이');const bp=bins[Math.max(0,ci)];yield* walkC(c,bp.clone().addScaledVector(fw,-.25),40);S.lookAtP(c,bp.clone().addScaledVector(fw,1.05));gst(c,'tie',2.2);yield* waitC(c,2.2)}
 LOG(`청소원 ${c.name} ${c.title} — ${label} 쓰레기 ${n}봉 수거, 분리수거장에 분리배출 (일반·재활용 구분${R()<.4?', 박스는 접어서 묶음':''})`);
 yield* fetchCart(c)}
// 흡연장 재떨이
function* ashtray(c){const a=FAC.smoke.ashtray;if(!a)return;if(c.cartAt!=='hand')yield* fetchCart(c);if(!(yield* walkC(c,V(FAC.smoke.entry.x,0,FAC.smoke.entry.z),220)))return;cartDrop(c,FAC.smoke.entry,PI/2);
 if(!(yield* walkC(c,S.freeV(V(a.x+.7,0,a.z)),30)))return;S.lookAtP(c,a);gst(c,'scrub',3,{low:.7});yield* waitC(c,3);
 LOG(`청소원 ${c.name} ${c.title} — 흡연장 재떨이 비우고 꽁초 물에 적셔 버림, 바닥 꽁초 줍기`);yield* binRound(c,['흡연장'],'흡연장')}
// 출입로 비질
function* sweepWalk(c){if(c.cartAt!=='hand')yield* fetchCart(c);const pts=FAC.walk;if(!(yield* walkC(c,pts[0].clone().setY(0),120)))return;const sw0=pts[0];cartDrop(c,V(sw0.x+.85,0,sw0.z+.6),PI);
 const br=makeMop();br.scale.set(1.2,1,1);c.mopHand=br;KG.add(br);gst(c,'mop',0);
 for(let i=1;i<pts.length;i++){const p=V(pts[i].x+.35,c.root.position.y,pts[i].z);if(!(yield* slideC(c,p,.38)))break;yield* greetNear(c);gst(c,'mop',0)}
 gEnd(c);c.mopHand=null;KG.remove(br);LOG(`청소원 ${c.name} ${c.title} — 복지동~식당 보행로 비질 (낙엽·꽁초·모래)`);
 yield* fetchCart(c)}
// 점심(휴게실 도시락)
function* lunchC(c){if(c.cartAt==='hand'){yield* walkC(c,CART_HOME[c.cIdx].clone().add(V(0,0,-.85)));cartDrop(c,CART_HOME[c.cIdx],PI)}
 const st=c.cIdx===2&&FAC.rest2&&FAC.rest2.seats.length?FAC.rest2.seats[FAC.rest2.seats.length-1]:FAC.rest.seats[3+c.cIdx]||FAC.rest.seats[0];/* 2동 청소원은 2동 휴게실 */if(!(yield* walkC(c,st.clone(),120)))return;yield* turnC(c,st.f||0);S.replay(c,'SitDown');yield* waitC(c,1);
 if(c.cIdx===1)slog('cLunch','청소원 김순옥·이만복 — 휴게실에서 싸 온 도시락으로 점심, 반찬 나눠 먹음');
 while(G.t<tm(12,48)&&!cStop(c)())yield;S.replay(c,'StandUp');yield* waitC(c,.9);S.play(c,'Idle')}
// 사무실 쓰레기 + 바닥
function* officeRound(c,label){yield* binRound(c,['사무실','탕비실'],label||'사무동');/* 사무동 화장실(officewc.js) 점검 청소 */const L=FAC.toilets||[];for(const T of [FAC.toiletM3,FAC.toiletF3]){const i=L.indexOf(T);if(i>=0&&G.t<15*60+46)yield* toiletClean(c,i,true)}}
// 휴게실·식당 입구 쓰레기통
function* restBins(c){yield* binRound(c,['휴게실','신관 식당 입구'],'1공장 휴게실·신관 식당')}
// ---- 복지 신관·바뀐 방 청소(구역 목록 하나 — 새 방이 생기면 여기에만 넣음) ----
// 위층(2·3층)은 카트를 복지관 1층 복도에 세워 두고 걸레만 들고 계단으로 올라감(승강기는 들것·휠체어·짐용)
const ANX_PARK=V(-23.2,0,44.75);/* 복지관 1층 복도 서쪽(동쪽 계단 앞은 비움) */
function* parkAnx(c){if(c.cartAt!=='hand'){if(d2(c.cart.position,ANX_PARK)<1.5)return;yield* fetchCart(c)}if(!(yield* walkC(c,ANX_PARK.clone().add(V(0,0,-.85)),200)))return;cartDrop(c,ANX_PARK,PI)}
const AL1=.15,AL2=3.75,AL3=7.35,AV=(x,y,z)=>V(x,y,z);
const AREAS={
 wfCanteen:{label:'복지관 2층 식당 바닥(점심 뒤)',pts:[AV(-48.4,AL2,31.8),AV(-42.6,AL2,36.3),AV(-45.5,AL2,38.6),AV(-40.0,AL2,34.0),AV(-36.7,AL2,40.9),AV(-44.0,AL2,29.5),AV(-33.0,AL2,41.8),AV(-50.0,AL2,44.2),AV(-40.0,AL2,44.2),AV(-30.0,AL2,44.2)]},
 wfLockerF:{label:'복지관 1층 여자 탈의실·샤워',pts:[AV(-28.6,AL1,42.9),AV(-26.2,AL1,43.6),AV(-26.0,AL1,44.6)]},
 wfLockerM:{label:'복지관 1층 남자 탈의실·샤워',pts:[AV(-29.0,AL1,37.0),AV(-26.0,AL1,37.0),AV(-28.0,AL1,39.7),AV(-23.5,AL1,37.5)]},
 wfLobby:{label:'복지관 1층 링크 로비·복도',pts:[AV(-20.0,AL1,36.8),AV(-21.1,AL1,40.5),AV(-23.8,AL1,44.2),AV(-16.0,AL1,44.4)]},
 wfWest:{label:'복지관 서쪽 홀·화장실(1·2층)',pts:[AV(-60.0,AL1,41.7),AV(-55.0,AL1,41.7),AV(-59.7,AL1,44.2),AV(-56.9,AL2,42.0),AV(-53.3,AL2,42.0),AV(-56.0,AL2,44.2)]},
 wf3F:{label:'복지관 3층 복도·교육장·화장실',pts:[AV(-33.0,AL3,44.2),AV(-25.0,AL3,44.2),AV(-18.0,AL3,44.2),AV(-21.1,AL3,38.5),AV(-26.1,AL3,39.0),AV(-33.0,AL3,41.0),AV(-28.6,AL3,39.3),AV(-28.6,AL3,41.8)]},
 wfStairs:{label:'복지관 계단·층계참(동·서)',pts:[AV(-18.0,AL1,44.0),AV(-18.0,AL2,44.0),AV(-18.0,AL3,44.0),AV(-62.0,AL1,41.6),AV(-62.0,AL2,41.6)]},
 lounge:{label:'1공장 휴게실(옛 식당)',pts:[AV(-16.5,AL1,26.0),AV(-14.0,AL1,28.6),AV(-16.0,AL1,31.0),AV(-13.6,AL1,31.2)]},
 storage:{label:'식자재 보관실(옛 주방·영양사실)',pts:[AV(-10.5,AL1,25.2),AV(-10.4,AL1,28.2),AV(-10.2,AL1,31.4),AV(-10.2,AL1,33.8)]},
 laundry:{label:'세탁실·비품 창고(옛 탈의실)',pts:[AV(-29.4,AL1,28.6),AV(-28.0,AL1,29.6),AV(-24.2,AL1,28.0),AV(-24.2,AL1,33.0)]},
 rest2:{label:'2동 휴게실',pts:[AV(70.4,AL1,34.0),AV(70.4,AL1,36.9),AV(66.6,AL1,36.9),AV(70.4,AL1,39.4),AV(74.0,AL1,38.6)]},
 walk2:{label:'2동 서쪽 보행통로·TBM 구역',pts:[AV(56.2,AL1,-15.0),AV(56.2,AL1,-3.2),AV(56.2,AL1,8.0),AV(61.5,AL1,7.2),AV(56.2,AL1,20.0),AV(56.2,AL1,29.5)]}};
// (경비원 전용 방은 넣지 않음 — 경비원이 청소를 부탁하면 AREAS에 넣을 것)
function* areaClean(c,key){const A=AREAS[key];if(!A)return;const up=A.pts.some(p=>p.y>2);
 if(up)yield* parkAnx(c);else{if(c.cartAt!=='hand')yield* fetchCart(c);if(!(yield* walkC(c,V(A.pts[0].x,0,A.pts[0].z).add(V(.8,0,.6)),200)))return;cartDrop(c,null)}
 if(c.cart)c.cart.userData.mop.visible=false;let n=0;
 try{for(const p of A.pts){if(!(yield* walkC(c,p.clone(),90)))continue;c.mopHand=c._mopObj;gst(c,'mop',0);if(!(yield* waitC(c,3.2)))break;gEnd(c);c.mopHand=null;c._mopObj.visible=false;n++}
  LOG(`청소원 ${c.name} ${c.title} — ${A.label} 물걸레 (${n}/${A.pts.length}곳)`)}
 finally{gEnd(c);c.mopHand=null;c._mopObj.visible=false;if(c.cart&&c.cart.parent===scene)c.cart.userData.mop.visible=true}
 yield* fetchCart(c)}
// 퇴근 정리
function* stowCart(c){if(c.cartAt!=='hand'&&d2(c.cart.position,CART_HOME[c.cIdx])<.5)return;if(c.cartAt!=='hand')yield* fetchCart(c);yield* walkC(c,CART_HOME[c.cIdx].clone().add(V(0,0,-.85)),150);cartDrop(c,CART_HOME[c.cIdx],PI);
 slog('stow'+c.cIdx,`청소원 ${c.name} ${c.title} — 걸레 빨아 널고 카트 정리, 내일 쓸 봉투·화장지 채워 둠`)}

// 하루 계획 (시각은 게임 분)
// 화장실 번호: FAC.toilets 순서(0 복지동 남, 1 복지동 여, 2 출입동 남, 3 출입동 여)
const PLAN=[// 0 김순옥(여): 여자 화장실·여자 탈의실·식당 / 1 이만복(남): 남자 화장실·남자 탈의실·3층·계단·보관실 — 시간 순서대로
 [[tm(7,12),'t3',c=>toiletClean(c,3)],[tm(7,35),'t2',c=>toiletClean(c,2)],[tm(8,5),'acor',c=>mopStrip(c,annexCor(),'출입동 복도(탈의실 앞)')],
  [tm(8,35),'wtF',c=>toiletClean(c,FAC.toiletWF)],[tm(9,0),'rbin',c=>restBins(c)],[tm(9,25),'wlkF',c=>areaClean(c,'wfLockerF')],[tm(10,5),'w1F',c=>toiletClean(c,FAC.toiletW1F)],
  [tm(10,25),'cor2',c=>mopStrip(c,corSeg(2),'복지동 복도')],[tm(11,0),'t2q',c=>toiletClean(c,2,true)],[tm(11,20),'wlob',c=>areaClean(c,'wfLobby')],
  [tm(11,58),'lunch',c=>lunchC(c)],[tm(13,22),'cor3',c=>mopStrip(c,corSeg(1),'복지동 복도')],[tm(13,50),'wcan',c=>areaClean(c,'wfCanteen')],
  [tm(14,25),'t3q',c=>toiletClean(c,3,true)],[tm(14,45),'lng',c=>areaClean(c,'lounge')],[tm(15,0),'wtFq',c=>toiletClean(c,FAC.toiletWF,true)],
  [tm(15,25),'t1q',c=>toiletClean(c,1,true)],[tm(15,48),'stow',c=>stowCart(c)]],
 [[tm(7,10),'sweep',c=>sweepWalk(c)],[tm(7,40),'t0',c=>toiletClean(c,0)],[tm(8,10),'t1',c=>toiletClean(c,1)],
  [tm(8,40),'wtM',c=>toiletClean(c,FAC.toiletWM)],[tm(9,30),'ash',c=>ashtray(c)],[tm(9,45),'wlkM',c=>areaClean(c,'wfLockerM')],[tm(10,15),'w1M',c=>toiletClean(c,FAC.toiletW1M)],[tm(10,28),'wwst',c=>areaClean(c,'wfWest')],
  [tm(10,40),'cor1',c=>mopStrip(c,corSeg(0),'복지동 복도')],[tm(11,30),'t0q',c=>toiletClean(c,0,true)],
  [tm(11,58),'lunch',c=>lunchC(c)],[tm(13,24),'acor2',c=>mopStrip(c,annexCor(),'출입동 복도(점심 뒤)')],[tm(13,50),'w3',c=>areaClean(c,'wf3F')],
  [tm(14,10),'wacc',c=>toiletClean(c,FAC.toiletAcc)],[tm(14,25),'wstr',c=>areaClean(c,'wfStairs')],[tm(14,40),'rbin',c=>restBins(c)],
  [tm(14,55),'stor',c=>areaClean(c,'storage')],[tm(15,5),'lndr',c=>areaClean(c,'laundry')],
  [tm(15,22),'off2',c=>officeRound(c,'사무동')],[tm(15,50),'stow',c=>stowCart(c)]],
 // 2 최명자(2동, 2-b2 2026-12-10): 2동 화장실 남·여·휴게실·서쪽 보행통로 — 쉬는 시간·점심 뒤 한 번 더
 [[tm(7,15),'t5m',c=>toiletClean(c,FAC.toiletM5)],[tm(7,45),'t5f',c=>toiletClean(c,FAC.toiletF5)],[tm(8,20),'r2',c=>areaClean(c,'rest2')],[tm(9,5),'w2',c=>areaClean(c,'walk2')],
  [tm(10,25),'t5mq',c=>toiletClean(c,FAC.toiletM5,true)],[tm(10,45),'t5fq',c=>toiletClean(c,FAC.toiletF5,true)],[tm(11,58),'lunch',c=>lunchC(c)],[tm(13,15),'r2b',c=>areaClean(c,'rest2')],
  [tm(13,45),'t5m2',c=>toiletClean(c,FAC.toiletM5)],[tm(14,15),'t5f2',c=>toiletClean(c,FAC.toiletF5)],[tm(15,25),'r2c',c=>areaClean(c,'rest2')],[tm(15,48),'stow',c=>stowCart(c)]]];
function carPt(c){const A=FAC.annex;const d=A&&A.entryOut||WG().doorOut||V(40.25,0,24);return S.freeV(V(d.x+.6*c.cIdx,0,d.z+2.5))}// 정류장에서 걸어와 출입동 입구로
function* cleanerDay(c){let dayK=-1;while(true){
  const t=G.t,ph=PH();
  if(dayK!==G.day){dayK=G.day;c.done={}}
  if(ph==='밤'||t<c.arrive||t>=c.leave||G.closedToday){if(c.root.visible){/* 밤·작업중지 날에도 그 자리에서 지우지 않고(밤도 낮 빠르기, 2026-12-10) 들던 것 내려놓고 카트 넣고 걸어서 퇴근 */resDropAll(c);unholdAll(c);
    if(c.cartAt==='hand'||d2(c.cart.position,CART_HOME[c.cIdx])>.5)yield* stowCart(c);if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.go(c);/* 지도 끝으로(commute.js) */else{yield* walkC(c,carPt(c),200);c.root.visible=false}c.root.visible=false;c.state='home';if(c.cIdx===1)slog('cOut','청소원 퇴근 — 내일 아침 7시 전에 뵐게요')}
   yield;continue}
  if(!c.root.visible){if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.come(c,{mode:'walk'});/* 서쪽 끝 보도에서 걸어옴(commute.js) */else{c.root.visible=true;c.root.position.copy(carPt(c)).setY(0)}c.state='in';S.play(c,'Idle');if(c.cIdx===0)slog('cIn','청소원 김순옥 여사님·이만복 반장님 출근 — 고무장갑 끼고 청소 카트 꺼냄');
   yield* walkC(c,CART_HOME[c.cIdx].clone().add(V(0,0,.9)),200);continue}
  if(G.fire||(G.ev&&G.ev.alarm)){unholdAll(c);resDropAll(c);gEnd(c);if(c.cartAt==='hand')cartDrop(c,null);const sp=S.freeV(c.cIdx===2?V(62,0,44.2):V(-12+c.cIdx*1.2,0,38.5));/* 2동 청소원은 집결지③ *//* 집결지(-11,38.5) — 옛 z 34.5는 주방(영양사실) 안이었음 */if(d2(c.root.position,sp)>1.5){const g=S.walk(c,sp,true);while(G.fire||(G.ev&&G.ev.alarm)){if(g.next().done)break;yield}}S.play(c,'Idle');while(G.fire||(G.ev&&G.ev.alarm))yield;continue}
  const plan=PLAN[c.cIdx];let job=null;for(const j of plan){if(t>=j[0]&&!c.done[j[1]]){if(t>j[0]+80&&j[1]!=='stow'){c.done[j[1]]=1;continue}job=j;break}}
  if(job){c.done[job[1]]=1;c.task=job[1];try{yield* job[2](c)}catch(e){console.warn('cleaner',e)}c.task=null;continue}
  // 할 일 없으면: 카트 옆에서 잠깐 쉬거나 근처 닦기
  c.task='idle';if(c.cartAt!=='hand'){yield* fetchCart(c);continue}yield* filler(c);yield* waitC(c,2+R()*2)}}
// 짬 날 때: 복도 손잡이·창틀·정수기 닦기
// 붐비는 시간(출근·탈의 06:00~06:50, 쉬는 시간 10:00·15:00, 점심 11:50~13:05, 퇴근 탈의 16:20~16:45)에는 탈의실·출입동 복도·로비·휴게실·식당에 안 들어감 — 카트 옆에서 기다림
const PEAK=()=>{const t=G.t;return t<tm(6,50)||(t>=tm(10)&&t<tm(10,20))||(t>=tm(15)&&t<tm(15,20))||(t>=tm(11,50)&&t<tm(13,5))||(t>=tm(16,20)&&t<tm(16,45))};
function* filler(c){if(PEAK()){S.play(c,'Idle');yield* waitC(c,3);return}if(c.cIdx===2){/* 2동: 휴게실 정수기·자판기 앞 닦기 / 카트 옆 */if(R()<.5){if(!(yield* walkC(c,V(72.9,0,34.0),60)))return;if(c.cartAt==='hand')cartDrop(c,null);if(!(yield* walkC(c,V(73.85,0,34.0),20)))return;S.face(c,PI/2);const cl=makeCloth();hold(c,cl,'FistR',V(0,-.05,0));gst(c,'scrub',3.5,{low:1.05});yield* waitC(c,3.5);unhold(cl);gEnd(c);if(R()<.3)LOG(`청소원 ${c.name} ${c.title} — 2동 휴게실 정수기·자판기 닦음`);yield* fetchCart(c)}else{S.play(c,'Idle');yield* waitC(c,4)}return}const A=FAC.annex;if(A&&A.corridor&&A.corridor.length&&d2(c.root.position,A.corridor[0])<d2(c.root.position,V(WG().corridorX||40,0,0))){const p=A.corridor[(R()*A.corridor.length)|0];
  if(!(yield* walkC(c,V(p.x+.9,0,p.z+.5),60)))return;cartDrop(c,null);if(!(yield* walkC(c,V(p.x,0,p.z-.35),20)))return;S.face(c,PI);yield* waitC(c,.4);const cl=makeCloth();hold(c,cl,'FistR',V(0,-.05,0));gst(c,'scrub',3.5,{low:1.25});yield* waitC(c,3.5);unhold(cl);gEnd(c);
  if(R()<.3)LOG(`청소원 ${c.name} ${c.title} — 안전모 걸이·복도 벽 손자국 닦음`);yield* greetNear(c);yield* fetchCart(c);return}
 const Wg=WG();const cx=Wg.corridorX||40.25;const g=corridorGaps();const seg=g[(R()*g.length)|0];const z=seg[0]+R()*(seg[1]-seg[0]);
 if(!(yield* walkC(c,V(cx+.4,0,z),60)))return;cartDrop(c,V(EAST(),0,z+.3),PI);const wx=(FAC.toiletM?FAC.toiletM.door.x:39.3)+.45;if(!(yield* walkC(c,V(wx,0,z-.6),20)))return;S.face(c,-PI/2);yield* waitC(c,.5);
 const cl=makeCloth();hold(c,cl,'FistR',V(0,-.05,0));gst(c,'scrub',3.5,{low:1.05});yield* waitC(c,3.5);unhold(cl);gEnd(c);yield* greetNear(c);yield* fetchCart(c)}

makeCleaner(0);makeCleaner(1);if(FAC.toiletM5&&FAC.toiletF5&&FAC.rest2)makeCleaner(2);/* 2동 청소원(stage2b.js 2동 화장실·휴게실이 있을 때) */
function cleanersStep(dt){for(const b of BINS){if(day()&&dt>0)b.lv=Math.min(1,b.lv+b.rate*dt);b.fill.position.y=.08+b.lv*.36;b.fill.visible=b.lv>.05}
 for(const c of CLN){if(c.cartAt==='hand'&&c.root.visible){c.cart.visible=true}else if(!c.root.visible&&c.cartAt==='hand')c.cart.visible=false;else c.cart.visible=true;
  if(c.cartAt==='hand'&&(!c._K||!c._K.g))gst(c,'push',0,{hy:.92,hz:.45})}}

// ================= 3) 식자재 납품 냉장탑차 =================
const TK={state:'away',day:-1,obj:null,doors:null,driver:null,cargo:[],delivered:0,log:[]};
const tkG=new THREE.Group();tkG.visible=false;tkG.name='foodTruck';scene.add(tkG);TK.obj=tkG;
(S.SITE_VEHICLES=S.SITE_VEHICLES||[]).push(tkG);
function reeferAtlas(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,512);
 const cx=128,cy=128;g.fillStyle='#2a2d31';g.beginPath();g.arc(cx,cy,124,0,7);g.fill();for(let k=0;k<6;k++){const a=k*Math.PI/3;g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='#b9c0c6';g.fillRect(30,-14,86,28);g.restore()}
 g.strokeStyle='#c7cdd2';g.lineWidth=14;g.beginPath();g.arc(cx,cy,112,0,7);g.stroke();g.fillStyle='#d7dbe0';g.beginPath();g.arc(cx,cy,34,0,7);g.fill();
 g.fillStyle='#f4f4f0';g.fillRect(256,0,256,64);g.strokeStyle='#222';g.lineWidth=4;g.strokeRect(258,2,252,60);txt(g,'경북85배 2417',384,33,38,'#111',900,236);
 g.fillStyle='#16191c';g.fillRect(256,64,128,128);g.fillStyle='#3a4046';for(let y=70;y<190;y+=10)g.fillRect(260,y,120,4);
 for(let k=0;k<8;k++){g.fillStyle=k%2?'#f6f6f6':'#e01b1b';g.fillRect(384+k*16,64,16,32)}
 g.fillStyle='#2b2f33';g.fillRect(256,192,256,64);txt(g,'COOL 0~5℃',384,224,36,'#9fe0ff',900,240);
 // T1 옆면: 회사 이름(가상)
 const gr=g.createLinearGradient(0,256,512,352);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#eaf4fb');g.fillStyle=gr;g.fillRect(0,256,512,96);
 g.fillStyle='#1f6fc4';g.fillRect(0,330,512,10);g.fillStyle='#3fae49';g.fillRect(0,340,512,6);
 g.fillStyle='#3fae49';g.beginPath();g.ellipse(52,290,26,16,-.6,0,7);g.fill();g.fillStyle='#1f6fc4';g.beginPath();g.arc(52,300,12,0,7);g.fill();
 txt(g,'새봄푸드',230,284,46,'#1f4f8f',900,300);txt(g,'단체급식 식자재 · 냉장 배송',230,318,20,'#2f6b3a',800,330);txt(g,'☎ 054-000-0000',450,300,16,'#555',700,110);
 // T2 오른쪽 뒷문, T3 왼쪽 뒷문
 g.fillStyle='#ffffff';g.fillRect(0,352,512,96);txt(g,'냉장 · 신선',256,385,42,'#1f6fc4',900,480);txt(g,'후진 주의',256,428,28,'#d32f2f',900,480);
 g.fillStyle='#ffffff';g.fillRect(0,448,512,64);txt(g,'새봄푸드',256,480,44,'#1f4f8f',900,480);
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
let tkLights={tail:[],amber:[],head:[]};
function loadReefer(){return fetch('assets/veh_reefer.json').then(r=>{if(!r.ok)throw new Error('reefer');return r.text()}).then(txt=>new Promise((ok,bad)=>{
 const j=JSON.parse(txt);const b64=j.buffers[0].uri.split(',')[1];delete j.buffers[0].uri;const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4,bp=(4-bin.length%4)%4;
 const total=28+js.length+jp+bin.length+bp,buf=new ArrayBuffer(total),dv=new DataView(buf),u8=new Uint8Array(buf);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,js.length+jp,true);dv.setUint32(16,0x4E4F534A,true);u8.set(js,20);u8.fill(32,20+js.length,20+js.length+jp);
 const o=20+js.length+jp;dv.setUint32(o,bin.length+bp,true);dv.setUint32(o+4,0x004E4942,true);u8.set(bin,o+8);new THREE.GLTFLoader().parse(buf,'',ok,bad)})).then(gl=>{const s=gl.scene;const tx=reeferAtlas();
 s.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;const a=m.material;const n=a.name||'';
  if(n==='DECO'){a.map=tx;a.color.set('#fff');a.roughness=.4}
  if(n==='GLASS'){a.transparent=true;a.opacity=.5;a.depthWrite=false;a.roughness=.05}
  if(n==='TAIL'){tkLights.tail.push(a)}if(n==='AMBER'){tkLights.amber.push(a)}if(n==='HEAD')tkLights.head.push(a)});
 return s})}
// 짐: 스티로폼 상자·채소 상자·고기 상자·쌀 포대·계란판·두부
const CARGO_DEF=[['스티로폼 상자(돼지고기 앞다리 10kg)','foam','meat'],['스티로폼 상자(두부·콩나물)','foam','tofu'],['채소 상자(배추)','crateG','veg'],['채소 상자(양파·대파)','crateY','veg'],['종이 상자(계란 15판)','card','egg'],['쌀 20kg','sack','rice'],['종이 상자(고춧가루·양념)','card','dry'],['채소 상자(애호박·당근)','crateB','veg'],['스티로폼 상자(어묵)','foam','fish']];
function cargoMesh(kind){const k=new Kit();
 if(kind==='foam'){k.box(.5,.3,.36,'#f6f6f2',0,.15,0);k.box(.5,.02,.36,'#e8e8e2',0,.31,0);k.box(.2,.12,.005,'#2a7bd3',0,.18,.183)}
 else if(kind==='card'){k.box(.48,.32,.34,'#c79a5b',0,.16,0);k.box(.48,.01,.05,'#b0864c',0,.325,0);k.box(.22,.1,.005,'#7a1f1f',0,.2,.173)}
 else if(kind==='sack'){k.add(G_.cap,'#efe8d6',0,.11,0,0,0,PI/2,.42,.42,.36);k.box(.2,.12,.005,'#2e7d32',0,.12,.19)}
 else{const col=kind==='crateG'?'#2f8f4a':kind==='crateY'?'#e2b62c':'#2f6db0';k.box(.5,.26,.34,col,0,.13,0);for(let i=0;i<3;i++)k.box(.5,.03,.005,'#00000022'.slice(0,7),0,.06+i*.08,.172);
  const vc=kind==='crateG'?['#bfe08a','#9cc95f']:kind==='crateY'?['#e9d6a9','#4f8f2f']:['#8fbf4c','#f08a2c'];for(let i=0;i<6;i++)k.add(G_.sph,vc[i%2],-.16+(i%3)*.16,.26,-.08+Math.floor(i/3)*.16,0,0,0,.08,.07,.08)}
 return k.build(true)}
// 핸드카(2바퀴 손수레)
function makeDolly(){const k=new Kit();k.box(.42,.02,.24,'#9aa3aa',0,.02,.12,0,'m');for(const x of [-.19,.19]){k.add(G_.cyl,'#5b6168',x,.6,0,0,0,0,.016,1.18,.016,'m')}k.add(G_.cyl,'#5b6168',0,1.18,0,0,0,PI/2,.016,.4,.016,'m');k.add(G_.cyl,'#5b6168',0,.6,0,0,0,PI/2,.012,.38,.012,'m');
 for(const x of [-.25,.25]){k.add(G_.cyl,'#1d1d1d',x,.1,-.04,0,0,PI/2,.1,.06,.1);k.add(G_.cyl,'#c9ced3',x,.1,-.04,0,0,PI/2,.05,.065,.05,'m')}return k.build(true)}
const dolly=makeDolly();dolly.visible=false;scene.add(dolly);
// 검수대(주방 뒷문 밖) + 온도계·서류판
// 주방 뒷문 기준 좌표(FAC.cafe.kitchenDoor/kitchenOut에서 매번 계산): out=문 밖 방향, t=트럭 앞 방향(벽과 나란히, 빈 쪽)
const INSP={c:V(),stand:V(),drv:V(),ry:0};const KF={door:V(),out:V(0,0,-1),t:V(-1,0,0),park:V(),head:0,inPt:V(),outPt:V()};
function freeAt(v){if(!S.gridP)return true;const c=S.cell(v.x,v.z);return S.free(S.gridP,c[0],c[1])}
function kFrame(){const c=FAC.cafe;const d=c.kitchenDoor||c.door;const o=c.kitchenOut||d;KF.door.set(d.x,0,d.z);KF.out.set(o.x-d.x,0,o.z-d.z);if(KF.out.lengthSq()<1e-4)KF.out.set(0,0,-1);KF.out.normalize();
 const t1=V(-KF.out.z,0,KF.out.x);let best=t1,bs=-1;for(const t of [t1,t1.clone().negate()]){let n=0;for(let s=-3;s<=4.5;s+=.75)for(const l of [-1,0,1]){const p=KF.door.clone().addScaledVector(KF.out,2.6+l*.85).addScaledVector(t,1.8+s);if(freeAt(p))n++}const ap=KF.door.clone().addScaledVector(KF.out,2.6).addScaledVector(t,-6);n-=Math.abs(ap.z-50.8)*.4;if(n>bs){bs=n;best=t}}
 KF.t.copy(best);KF.park.copy(KF.door).addScaledVector(KF.out,4.9).addScaledVector(KF.t,1.8);KF.head=Math.atan2(KF.t.x,KF.t.z);
 KF.inPt.copy(KF.door).addScaledVector(KF.out,-1.15).setY(FY);KF.outPt.copy(KF.door).addScaledVector(KF.out,.8);
 INSP.c.copy(KF.door).addScaledVector(KF.out,.5).addScaledVector(KF.t,-1.75);INSP.stand.copy(INSP.c).addScaledVector(KF.out,.8);INSP.drv.copy(INSP.stand).addScaledVector(KF.t,-1.1);INSP.ry=Math.atan2(-KF.t.z,KF.t.x)}
const inspG=new THREE.Group();scene.add(inspG);
{const k=new Kit();k.box(1.3,.04,.6,'#c9ced3',0,.82,0,0,'m');k.box(1.26,.03,.56,'#c9ced3',0,.25,0,0,'m');for(const x of [-.6,.6])for(const z of [-.26,.26])k.add(G_.cyl,'#aab1b7',x,.41,z,0,0,0,.02,.82,.02,'m');
 inspG.add(k.build(true));
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(.7,.2),new THREE.MeshBasicMaterial({map:canvasTex(256,72,(g,w,h)=>{g.fillStyle='#1d6d3b';g.fillRect(0,0,w,h);txt(g,'식재료 검수대',w/2,h/2,34,'#fff',900,240)})}));sg.position.set(0,1.55,-.3);inspG.add(sg);inspG.userData.sign=sg}
function placeOutside(){kFrame();inspG.position.copy(INSP.c);inspG.rotation.y=INSP.ry;// 판 글씨는 문 밖(out) 쪽을 봄
 const sg=inspG.userData.sign;if(sg){sg.position.set(0,1.55,0).add(KF.out.clone().multiplyScalar(-.32).applyAxisAngle(UP0,-INSP.ry));sg.rotation.y=Math.atan2(KF.out.x,KF.out.z)-INSP.ry}
 refreshHome();
 const rb=BINS.find(b=>b.name==='휴게실');const rs=FAC.rest;if(rb&&rs&&rs.vending){const v=S.freeV(V(rs.vending.x-.9,0,rs.vending.z+.4));rb.g.position.set(v.x,FY,v.z);rb.stand=S.freeV(v.clone().add(V(0,0,.6)))}
 // 식당 입구 쓰레기통: 문에서 식탁 쪽으로 1m, 옆으로 1.2m
 if(typeof CAFE_BIN!=='undefined'&&CAFE_BIN&&FAC.cafe&&FAC.cafe.floor===1){CAFE_BIN.g.position.set(-35.75,FY+3.6,42.65);CAFE_BIN.stand=V(-35.1,FY+3.6,42.65)}/* 복지관 2층 식당: 퇴식 공간 서쪽 */
 else if(typeof CAFE_BIN!=='undefined'&&CAFE_BIN){const c=FAC.cafe,T=c.tables&&c.tables.length?c.tables:c.seats;if(T&&T.length&&c.door){const m=T.reduce((a,b)=>a.add(V(b.x,0,b.z)),V(0,0,0)).multiplyScalar(1/T.length);const dir=m.sub(V(c.door.x,0,c.door.z)).normalize();const pp=V(c.door.x,0,c.door.z).addScaledVector(dir,1).add(V(-dir.z,0,dir.x).multiplyScalar(1.2));const v=S.freeV(pp);CAFE_BIN.g.position.set(v.x,FY,v.z);CAFE_BIN.stand=S.freeV(v.clone().addScaledVector(dir,-.6))}}}
const thermo=(()=>{const k=new Kit();k.box(.05,.11,.025,'#f2f2f2',0,0,0);k.box(.035,.03,.005,'#2a3b2a',0,.025,.014);k.add(G_.cyl,'#c9ced3',0,-.13,0,0,0,0,.004,.16,.004,'m');return k.build()})();
const clip=(()=>{const k=new Kit();k.box(.22,.3,.012,'#8d6e4f',0,0,0);k.box(.2,.26,.004,'#fafafa',0,-.01,.008);k.box(.08,.03,.02,'#b0b6bb',0,.15,.008,0,'m');return k.build()})();
let readout=null;function showTemp(pos,t){if(!readout){readout=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(128,48,(g,w,h)=>{}),depthTest:false,transparent:true}));readout.scale.set(.5,.19,1);readout.renderOrder=20;scene.add(readout)}
 const m=readout.material;m.map=canvasTex(128,48,(g,w,h)=>{g.fillStyle='rgba(20,30,20,.85)';g.fillRect(0,0,w,h);txt(g,t,w/2,h/2+2,30,'#7dff8a',900,120)});m.needsUpdate=true;readout.position.copy(pos);readout.visible=true}
function hideTemp(){if(readout)readout.visible=false}
// 기사
const DRV=S.makePerson('worker_m',{Shirt:'#1f3f6b',Vest:'#2a5490',Pants:'#2c3440',Hat:'#1f6fc4',Skin:'#c48d67',Hair:'#1c1a18',Shoes:'#2a2a2a',Pocket:'#18324f',Badge:'#3fae49'});
Object.assign(DRV,{role:'납품기사',name:'최기사',absent:0,dead:false,state:'home',spd:1.2});DRV.mixer.update(0);hookG(DRV);
{const gm=mat('#e8e2d0',.8);for(const sd of ['R','L']){const gl=new THREE.Mesh(G_.sph,gm);gl.scale.set(.055,.065,.055);boneAttach(DRV,'Fist'+sd,gl,V(0,.02,0))}const brim=new THREE.Mesh(new THREE.BoxGeometry(.2,.015,.12),mat('#1f6fc4',.6));boneAttach(DRV,'Head',brim,V(0,.2,.15))}
DRV.brain=(function*(){while(true)yield})();S.extras.push(DRV);if(FAC.people)FAC.people.push(DRV);TK.driver=DRV;

// 길 따라 몰기(부드러운 곡선, 후진 가능)
function curve(pts){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],0,p[1])),false,'centripetal');const n=Math.max(8,Math.ceil(c.getLength()/.3));return c.getSpacedPoints(n)}
function* drive(pts,spd,rev){const P=curve(pts);let s=0;const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const tot=L[L.length-1];let v=0,i=0;
 tkLights.tail.forEach(m=>m.emissiveIntensity=rev?2.5:1);
 while(s<tot){if(window.ROADX&&(ROADX.hold(tkG,rev)||(ROADX.waitCar&&ROADX.waitCar(tkG,rev,1.6)))){v=0;yield;continue}/* 횡단보도 사람·앞차(roadx.js) *//* 큰길 횡단보도에 사람 → 정지선 앞에서 멈춤(roadx.js) */const brake=Math.min(1,(tot-s)/(rev?2.5:6));const vmax=spd*Math.max(.18,brake);v+=(vmax>v?1.5:-3)*G.dt;v=Math.max(.3,Math.min(vmax,v));s+=v*G.dt;while(i<P.length-2&&L[i+1]<s)i++;const k=Math.min(1,(s-L[i])/Math.max(1e-4,L[i+1]-L[i]));tkG.position.lerpVectors(P[i],P[i+1],k);
  const a=P[Math.min(P.length-1,i+1)],b=P[i];let h=Math.atan2(a.x-b.x,a.z-b.z);if(rev)h+=PI;let dh=Math.atan2(Math.sin(h-tkG.rotation.y),Math.cos(h-tkG.rotation.y));tkG.rotation.y+=dh*Math.min(1,G.dt*5);
  if(rev&&TK.beep!==((s*2)|0)){TK.beep=(s*2)|0}yield}
 tkG.position.copy(P[P.length-1]);tkLights.tail.forEach(m=>m.emissiveIntensity=1)}
function hazard(on){TK.haz=on}
// 문 열고 닫기
function* doors(open){const D=TK.doors;if(!D)return;let a=0;const from=D.k,to=open?1:0;while(a<1){a+=G.dt/1.6;D.k=from+(to-from)*Math.min(1,a);const e=D.k<.5?2*D.k*D.k:1-Math.pow(-2*D.k+2,2)/2;D.L.rotation.y=e*PI*1.48;D.R.rotation.y=-e*PI*1.48;yield}}
function rearPt(){return tkG.localToWorld(V(0,0,-3.25)).setY(0)}
const nutri=()=>staffList().find(o=>o.role==='영양사'&&o.root.visible&&!o._hid&&!o.dead);
function* until(f){while(!f())yield}
function* sleepT(s){let a=0;while(a<s){a+=G.dt;yield}}
function* walkD(p,to,max){if(p===DRV&&TK.atPark&&tkG.visible&&window.CROWD&&CROWD.vehWalk){const r=yield* CROWD.vehWalk(p,tkG,to);if(TK.dolly)TK.dolly.position.y=0;return r}/* 서 있는 냉장차 둘레 통로로(crowd.js) — 차를 가로질러 그린 길로 차 옆·뒤에 끼던 문제 */let e=0;const g=S.walk(p,to.clone());try{while(e<(max||60)){const r=g.next();if(r.done)return true;if(p===DRV&&TK.dolly)TK.dolly.position.y=0;e+=G.dt;yield}}finally{try{g.return()}catch(_){}}return false}
let trAdj=-1;function trSchedule(){const TR=S.TR;if(!TR||trAdj===G.day||PH()==='밤')return;if(false){/* 첫 입출고 트럭 09:00 미루기 폐지 — 두 차는 움직일 때만 서로 비킴(yardHold·truckBlocked), 07:40 첫 출하 유지 */LOG('입출고 트럭 — 오늘 첫 입차 09:00으로 (08:30 식자재 냉장차 하역 동선과 겹치지 않게)','food')}else if(G.t>=tm(8,20))trAdj=G.day}
function truckBlocked(){const TR=S.TR;return TR&&(TR.state==='arriving'||TR.state==='leaving')}// 입출고 트럭이 마당을 지나는 중일 때만(도크에 서 있는 동안은 주방 뒷문 쪽 냉장차와 길이 안 겹침)
// 마당 동선 분리: 냉장차가 들어오기 시작해 나갈 때까지 입출고 트럭은 새로 안 들어옴(index truckBrain이 TR.yardHold 확인),
// 냉장차도 입출고 트럭이 오는 중·도크·나가는 중이면 출발 전(정문 밖 먼 곳)에서 기다림 → 두 차가 마당·진입로에서 겹치지 않음
if(S.TR)S.TR.yardHold=()=>TK.state==='coming'||TK.state==='leaving';// 냉장차가 마당을 지나는 동안만(주방 뒷문에 서서 하역할 때는 입출고 트럭 길과 안 겹침)
function* truckBrain(){while(true){
 yield* until(()=>PH()==='작업'&&G.t>=tm(8,22)&&G.t<tm(11)&&TK.day!==G.day&&!G.closedToday&&!G.fire&&!(S.FIRE&&S.FIRE.dept)&&!G.ev&&TK.model&&!(window.__collect&&window.__collect.TRUCKS[0].state!=='away')&&!truckBlocked());// 음식물 수거차가 뒷문에 있거나 입출고 트럭이 마당에 있으면 기다림
 TK.day=G.day;TK.state='coming';placeOutside();const PK=KF.park.clone(),Tt=KF.t.clone(),Nn=KF.out.clone();const XZ=v=>[v.x,v.z];
 const cargo=CARGO_DEF.slice(0,6+(G.day%3));const Ap=PK.clone().addScaledVector(Tt,-8);
 // 트럭 꾸미기: 짐 싣기
 TK.cargo.forEach(o=>o.m.parent&&o.m.parent.remove(o.m));TK.cargo=[];cargo.forEach((d,i)=>{const m=cargoMesh(d[1]);const col=i%2,row=Math.floor(i/2);m.position.set(col?.38:-.38,.86+(row%2)*.33,-2.3+Math.floor(row/2)*.42);tkG.add(m);TK.cargo.push({m,d})});
 tkG.visible=true;tkG.position.set(130,0,49.6);tkG.rotation.y=-PI/2;hazard(false);
 slog('tkIn',`식자재 납품 냉장탑차(새봄푸드) 도착 예정 — 오늘 품목 ${cargo.length}가지`,'food');
 const RZ=49.6,ex=9;yield* drive([[130,RZ],[60,RZ],[ex,RZ]],9);
 if(truckBlocked()){LOG('식자재 트럭 — 입출고 트럭이 마당에 있어 정문 밖 갓길에서 대기','food');tkG.position.set(ex,0,RZ);while(truckBlocked())yield}
 const TR=S.TR;if(TR)TR.next=Math.max(TR.next,G.t+10);
 yield* drive([[ex,RZ],[2,RZ],[-1.4,48.7],[-2.5,46.5],[-2.8,42.5],[PK.x+.1,38],XZ(PK.clone().addScaledVector(Tt,-3)),XZ(PK)],4.5);


 tkG.position.copy(PK);tkG.rotation.y=KF.head;TK.state='parked';hazard(true);LOG('식자재 트럭 — 주방 뒷문 앞 정차, 시동 끄고 비상등','food');
 yield* sleepT(1.2);
 // 기사 내림(왼쪽 = 북쪽)
 TK.atPark=true;const cabPt=()=>(window.CROWD&&CROWD.vehDoor)?CROWD.vehDoor(tkG,1,1.6):tkG.localToWorld(V(1.25,0,1.6)).setY(0);/* 운전석 문 옆(차 상자 밖) */DRV.root.visible=true;DRV.root.position.copy(cabPt());S.play(DRV,'Idle');yield* sleepT(.6);
 const rp=rearPt();const rpo=rp.clone().addScaledVector(Tt,-.35);yield* walkD(DRV,rpo.clone().addScaledVector(Nn,.2));S.lookAtP(DRV,tkG.position);gst(DRV,'lift',1.2);yield* sleepT(.6);
 yield* doors(true);for(let i=0;i<10;i++){const q=rp.clone().addScaledVector(Tt,.25).addScaledVector(Nn,(R()-.5)*1.2);puff(q.x,1.4,q.z,{l:1.8,vx:-Tt.x*.35,vz:-Tt.z*.35,vy:-.05,g:-.05,s0:.25,s1:.9,a:.5,j:.2});}LOG('식자재 트럭 — 냉장 탑 문 열자 찬 김이 훅, 탑 온도 3℃','food');
 // 핸드카 꺼내기
 dolly.visible=true;scene.add(dolly);DRV.root.add(dolly);dolly.position.set(0,0,.55);dolly.rotation.set(-.35,PI,0);TK.dolly=dolly;
 // 하역: 3개씩 → 검수대
 const onTable=[];let k=0;while(k<TK.cargo.length){const batch=TK.cargo.slice(k,k+3);k+=batch.length;
  yield* walkD(DRV,rp.clone().addScaledVector(Tt,-.55));S.lookAtP(DRV,tkG.position);
  for(let b=0;b<batch.length;b++){gst(DRV,'lift',1);S.replay(DRV,'PickUp');yield* sleepT(.75);const it=batch[b];dolly.attach(it.m);it.m.position.set(0,.04+b*.34,.12);it.m.rotation.set(0,0,0);S.play(DRV,'Idle')}
  dolly.rotation.x=-.5;gst(DRV,'push',0,{hy:1.05,hz:.4});yield* walkD(DRV,INSP.drv.clone().addScaledVector(Tt,.4).addScaledVector(Nn,.25));S.lookAtP(DRV,INSP.c);
  dolly.rotation.x=-.2;for(let b=0;b<batch.length;b++){S.replay(DRV,'PickUp');yield* sleepT(.7);const it=batch[b];scene.attach(it.m);const n=onTable.length;if(n<3){it.m.position.copy(INSP.c).addScaledVector(Tt,-.45+n*.45);it.m.position.y=.84}else{it.m.position.copy(INSP.c).addScaledVector(Tt,-.55+((n-3)%4)*.37).addScaledVector(Nn,.62);it.m.position.y=0}it.m.rotation.set(0,INSP.ry+(R()-.5)*.2,0);onTable.push(it)}
  gEnd(DRV);S.play(DRV,'Idle');dolly.rotation.x=-.35}
 // 영양사 검수
 TK.state='inspect';let N=nutri();let a=0;while(!N&&a<30){a+=G.dt;yield;N=nutri()}
 if(N){const prev=N.override;let done=false;const hd=[];
  N.override=(function*(){try{const g=S.walk(N,INSP.stand.clone());let e=0;while(e<70){if(g.next().done)break;e+=G.dt;yield}S.lookAtP(N,INSP.c);hold(N,clip,'FistL',V(.02,0,.06));hd.push(clip);
   gst(N,'clip',3);yield* sleepT(3);hold(N,thermo,'FistR',V(0,.02,.04));hd.push(thermo);
   const temps=[];for(const it of onTable){if(it.d[2]==='meat'||it.d[2]==='tofu'||it.d[2]==='fish'){gst(N,'probe',2.2);yield* sleepT(1);const tv=(1.5+R()*3).toFixed(1);temps.push((it.d[0].match(/\((.*?)\)/)||[0,it.d[0]])[1].split(/[ ·]/)[0]+' '+tv+'℃');showTemp(it.m.getWorldPosition(V()).add(V(0,.6,0)),tv+'℃');yield* sleepT(1.2);hideTemp()}}
   unhold(thermo);gst(N,'clip',4);yield* sleepT(2);S.lookAtP(N,DRV.root.position);yield* sleepT(1);gst(N,'clip',2);yield* sleepT(2);unhold(clip);gEnd(N);
   const bad=R()<.12;
   LOG(`영양사 ${N.name} — 식자재 검수: ${onTable.map(o=>{const m=o.d[0].match(/\((.*?)\)/);return m?m[1]:o.d[0]}).join(', ')} / 냉장품 중심온도 ${temps.join(', ')||'적합'} · 유통기한·포장 상태 확인${bad?' — 대파 한 단 시들어서 반품, 내일 다시 받기로':' 이상 없음'} → 거래명세서 서명`,'food');
   TK.inspected=true;TK.bad=bad}finally{hd.forEach(unhold);hideTemp();gEnd(N);done=true}
   if(prev&&prev!==N.override){}N.replan=true})();
  while(!TK.inspected&&N.override){yield}if(!TK.inspected){LOG('식자재 검수 — 영양사 호출로 중단, 조리원이 수량만 확인','food')}}
 else LOG('식자재 검수 — 영양사 부재, 조리원이 온도·수량 확인 후 서명(영양사 사후 확인)','food');
 S.lookAtP(DRV,INSP.c);gst(DRV,'clip',2);yield* sleepT(2);gEnd(DRV);
 // 주방 반입: 3개씩 핸드카로 주방 안 냉장고 앞까지
 TK.state='carry';const inPt=KF.inPt.clone(),outPt=KF.outPt.clone();let left=onTable.slice();
 while(left.length){const batch=left.splice(0,3);yield* walkD(DRV,INSP.drv.clone().addScaledVector(Tt,.4).addScaledVector(Nn,.25));S.lookAtP(DRV,INSP.c);
  for(let b=0;b<batch.length;b++){S.replay(DRV,'PickUp');yield* sleepT(.65);dolly.attach(batch[b].m);batch[b].m.position.set(0,.04+b*.34,.12);batch[b].m.rotation.set(0,0,0)}
  dolly.rotation.x=-.5;gst(DRV,'push',0,{hy:1.05,hz:.4});yield* walkD(DRV,outPt);yield* walkD(DRV,inPt);S.lookAtP(DRV,inPt.clone().addScaledVector(Nn,-1));dolly.rotation.x=-.15;
  for(let b=0;b<batch.length;b++){S.replay(DRV,'PickUp');yield* sleepT(.6);const m=batch[b].m;scene.attach(m);m.position.copy(inPt).addScaledVector(Tt,-.55+b*.05).addScaledVector(Nn,-.25);m.position.y=FY+b*.31;m.userData.fadeAt=NOW()+6+b*1.5}
  gEnd(DRV);dolly.rotation.x=-.35;yield* walkD(DRV,outPt)}
 slog('tkIn2','식자재 — 주방 반입 완료, 냉장품은 바로 냉장고로 (조리원 정리)','food');
 // 정리·출발
 yield* walkD(DRV,rp.clone().addScaledVector(Tt,-.6));S.lookAtP(DRV,tkG.position);DRV.root.remove(dolly);dolly.visible=false;yield* doors(false);
 const cab=cabPt();if(window.CROWD&&CROWD.vehBoard)yield* CROWD.vehBoard(DRV,tkG,cab);else yield* walkD(DRV,cab);DRV.root.visible=false;TK.atPark=false;/* 문 옆에 선 뒤에만 탐(순간이동 없음) */TK.delivered++;
 yield* sleepT(1);if(S.FIRE&&S.FIRE.dept){LOG('식자재 트럭 — 소방차가 정문 진입로에 서 있어 출동이 끝날 때까지 시동 끄고 대기','food');while(S.FIRE&&S.FIRE.dept&&PH()!=='밤')yield}/* 나가는 길(진입로 동쪽 x 0.3~1.9)에 선착 펌프차(C1)가 섬 */hazard(false);TK.state='leaving';LOG('식자재 트럭 출발 — 마당에서 크게 돌아 정문으로','food');
 yield* drive([XZ(PK),[PK.x+.2,26.6],[PK.x+1.6,25.0],[PK.x+3.9,25.4],[PK.x+5.2,28],[PK.x+5.5,34],[PK.x+5.4,42],[1.2,46.5],[-.2,48.7],[-3,RZ],[-40,RZ],[-150,RZ]],6);
 tkG.visible=false;TK.state='away';TK.cargo.forEach(o=>o.m.parent&&o.m.parent.remove(o.m));TK.cargo=[];TK.inspected=false}}
loadReefer().then(s=>{TK.model=s;tkG.add(s);TK.doors={L:s.getObjectByName('door_L'),R:s.getObjectByName('door_R'),k:0};
 // 바퀴 굴리기: vehicles.js의 바퀴 장치에 맡김(없으면 직접)
 const ws=[];s.traverse(n=>{if(/^wheel_[A-Z0-9]+$/.test(n.name))ws.push(n)});ws.forEach(w=>{w.matrixAutoUpdate=true;w.rotation.order='YXZ';w.userData.R=Math.max(w.position.y,.1);w.userData.front=w.position.z>1});
 if(S.VEH&&Array.isArray(S.VEH.rigs))S.VEH.rigs.push({s,ws,wb:2.67,last:null,yaw:0,steer:0,spin:0});else TK.ownWheels=ws}).catch(e=>console.warn('reefer',e));
const tkBrain=truckBrain();
function truckStep(dt){trSchedule();if(!TK.model)return;if(tkG.visible&&(S.eveAfter?S.eveAfter(S.EVE.HARD):PH()==='밤')){tkG.visible=false;TK.state='away'}/* 밤도 낮 빠르기 — 18:30까지 못 나간 경우만 치움 */tkBrain.next();
 // 비상등 깜빡
 const on=TK.haz&&Math.sin(performance.now()/180)>0;tkLights.amber.forEach(m=>m.emissiveIntensity=on?2.2:(TK.haz?.15:.5));
 // 반입한 상자: 잠시 뒤 냉장고로(사라짐)
 scene.children.forEach(o=>{if(o.userData&&o.userData.fadeAt&&NOW()>o.userData.fadeAt){o.visible=false;o.userData.fadeAt=0}})}


// ================= 오늘 메뉴(영양사가 정함) → 메뉴판·배식 통·조리 소품·식판이 모두 같은 메뉴 =================
// 배식대 4칸(줄 서는 순서): 0 밥 · 1 반찬 두 가지 · 2 주찬(메인)·김치 · 3 국
const MENUS=[
 {name:'제육볶음·된장국·계란말이',rice:['쌀밥','rice'],soup:['된장국','#9c6a2e',['#efe6c8','#5a8a34','#c9a36a']],main:['제육볶음','pork'],sides:[['계란말이','roll'],['콩나물무침','sprout']],kim:['배추김치','kimchi']},
 {name:'닭갈비·미역국·감자조림',rice:['쌀밥','rice'],soup:['미역국','#5b4a2a',['#1f3d1c','#2b4a22','#c9b48a']],main:['닭갈비','chicken'],sides:[['감자조림','potato'],['시금치나물','greens']],kim:['배추김치','kimchi']},
 {name:'돈까스·크림스프·샐러드',rice:['쌀밥','rice'],soup:['크림스프','#efe2bd',['#f6efd8','#e9d9a8','#7aa33f']],main:['돈까스','cutlet'],sides:[['양배추샐러드','salad'],['단무지','pickle']],kim:['배추김치','kimchi']},
 {name:'고등어구이·김치찌개·멸치볶음',rice:['잡곡밥','grain'],soup:['김치찌개','#c4441c',['#d9481f','#f2ead2','#e7c6a0']],main:['고등어구이','fish'],sides:[['멸치볶음','anchovy'],['시금치나물','greens']],kim:['배추김치','kimchi']},
 {name:'소불고기·콩나물국·잡채',rice:['쌀밥','rice'],soup:['콩나물국','#e8dfb8',['#f4ecc8','#f8f2dc','#4f8a2f']],main:['소불고기','beef'],sides:[['잡채','japchae'],['어묵볶음','fishcake']],kim:['배추김치','kimchi']},
 {name:'카레라이스·유부장국·깍두기',rice:['쌀밥','rice'],soup:['유부장국','#b98a4a',['#d9a85a','#f0d39a','#4f8a2f']],main:['카레','curry'],sides:[['단무지','pickle'],['양배추샐러드','salad']],kim:['깍두기','radish']},
 {name:'비빔밥·순두부찌개·김치전',rice:['쌀밥','rice'],soup:['순두부찌개','#c8461f',['#fbf6ea','#fbf6ea','#d9481f']],main:['비빔밥 나물','bibim'],sides:[['김치전','pancake'],['콩나물무침','sprout']],kim:['배추김치','kimchi']}];
const menuIdx=d=>(((d*3+((d*7919)>>>3))%MENUS.length)+MENUS.length)%MENUS.length;
const MT=()=>MENUS[menuIdx(G.day||0)];
// 음식 종류별 색(조리 소품·배식 국자에도 씀)
const FCOL={rice:['#fbf7ee','#fffdf6'],grain:['#d9cdbd','#6b4a5e'],curry:['#c98a1e','#e9c46a'],bibim:['#3f6f26','#e07a2a'],pork:['#8a2a10','#9a3214'],chicken:['#a8321a','#e9b54a'],cutlet:['#c98a3a','#5a2a12'],
 fish:['#8a6a4a','#b8bec4'],beef:['#5a3418','#6b3a1c'],roll:['#f2c94c','#f7e08a'],sprout:['#f1ead0','#5a8a34'],greens:['#2f5e22','#3f7a2a'],potato:['#a8702e','#c48a42'],salad:['#d9e8a8','#e88a6a'],pickle:['#f2d23c','#f6e27a'],
 anchovy:['#a89a7a','#c9c0a6'],japchae:['#7d6a58','#e07a2a'],fishcake:['#c99a5a','#b07a3a'],kimchi:['#c8401c','#f1e3c4'],radish:['#d9532a','#f3e6cc'],pancake:['#d77a2a','#c8401c']};
function menuSlots(m){m=m||MT();return[{k:'rice',kd:m.rice[1],n:m.rice[0],st:0},{k:'sideA',kd:m.sides[0][1],n:m.sides[0][0],st:1},{k:'sideB',kd:m.sides[1][1],n:m.sides[1][0],st:1},{k:'main',kd:m.main[1],n:m.main[0],st:2},{k:'kim',kd:m.kim[1],n:m.kim[0],st:2},{k:'soup',kd:'soup',n:m.soup[0],st:3}]}
// 배식대 칸별 배식 통 2개
function panPlan(m){m=m||MT();return[[m.rice[1],m.rice[1]],[m.sides[0][1],m.sides[1][1]],[m.main[1],m.kim[1]],['soup','soup']]}
// ---- 음식 모양(합친 꼭짓점 색 메시, 가로 w·세로 d 칸에 맞춤) ----
let SEED=1;const rn=()=>{SEED=(SEED*16807)%2147483647;return SEED/2147483647};
const FGEO={};
function foodGeo(kind,w,d,soupC){const key=kind+'|'+w+'|'+d+'|'+(soupC?soupC[1]:'');if(FGEO[key])return FGEO[key];SEED=7+kind.length*131+Math.round(w*1000);const k=new Kit();const s=Math.min(w,d)/.34;const C=FCOL[kind]||['#888','#aaa'];
 const sc=(n,f)=>{for(let j=0;j<n;j++)f(j,(rn()-.5)*w*.9,(rn()-.5)*d*.9)};const P=(n)=>Math.max(3,Math.round(n*Math.max(.25,s)));
 const bx=(c,x,y,z,a,b,cc,ry)=>k.add(G_.box,c,x,y,z,0,ry||0,0,a*s,b*s,cc*s);
 switch(kind){
 case 'soup':{k.box(w,.02*s,d,soupC[1],0,.01*s,0);sc(P(16),(j,x,z)=>bx(soupC[2][j%3],x*.9,.022*s,z*.9,.04,.012,.035,rn()*3));break}
 case 'rice':case 'grain':{k.box(w*.96,.03*s,d*.96,C[0],0,.015*s,0);sc(P(18),(j,x,z)=>k.add(G_.sph,kind==='grain'&&j%3===0?C[1]:'#fffdf6',x*.85,.03*s,z*.85,0,0,0,.075*s,.04*s,.075*s));break}
 case 'curry':{k.box(w*.96,.03*s,d*.96,C[0],0,.015*s,0);sc(P(16),(j,x,z)=>bx(['#e9c46a','#e07a2a','#7a4a22'][j%3],x*.85,.035*s,z*.85,.05,.035,.05,rn()*3));break}
 case 'bibim':{const cs=['#3f6f26','#e07a2a','#6b4a2a','#f1ead0','#c8401c','#f2c94c'];k.box(w*.96,.02*s,d*.96,'#fbf7ee',0,.01*s,0);for(let j=0;j<6;j++){const a=j/6*6.28;for(let q=0;q<P(5);q++)k.add(G_.cap,cs[j],Math.cos(a)*w*.28+(rn()-.5)*w*.12,.03*s,Math.sin(a)*d*.28+(rn()-.5)*d*.12,PI/2,rn()*3,0,.02*s,.06*s,.02*s)}break}
 case 'pork':case 'beef':case 'chicken':{k.box(w*.94,.025*s,d*.94,C[0],0,.012*s,0);sc(P(26),(j,x,z)=>k.add(G_.box,j%6===0?(kind==='chicken'?'#e8e1b8':'#efe3c4'):j%7===0?'#3f7a2c':kind==='chicken'&&j%4===0?C[1]:C[1-(kind==='chicken'?1:0)]||C[1],x*.92,.025*s+rn()*.03*s,z*.92,rn(),rn()*3,rn(),(kind==='chicken'?.06:.075)*s,.022*s,(kind==='chicken'?.055:.04)*s));break}
 case 'cutlet':{const n=Math.max(1,Math.round(3*s));for(let j=0;j<n;j++){const z=n>1?(-d*.3+j*d*.6/(n-1)):0;bx(C[0],0,.03,z/s,w/s*.85,.035,d/s*(n>1?.28:.7),.08);for(let q=0;q<3;q++)bx(C[1],(q-1)*w/s*.25,.05,z/s,.02,.006,d/s*(n>1?.2:.5))}break}
 case 'fish':{const n=Math.max(1,Math.round(3*s));for(let j=0;j<n;j++){const z=n>1?(-d*.3+j*d*.6/(n-1)):0;k.add(G_.cap,C[0],0,.03*s,z,0,PI/2,PI/2,(n>1?.05:.035)*s,w*.6,(n>1?.05:.035)*s);bx(C[1],0,.02,z/s,w/s*.7,.012,.045);bx('#4a3a2a',0,.06,z/s,w/s*.5,.008,.012)}break}
 case 'roll':{sc(P(12),(j,x,z)=>{k.add(G_.cyl,C[0],x*.8,.025*s,z*.8,0,0,PI/2,.035*s,.045*s,.035*s);k.add(G_.cyl,C[1],x*.8,.025*s,z*.8,0,0,PI/2,.02*s,.047*s,.02*s)});break}
 case 'sprout':case 'greens':case 'japchae':{k.box(w*.9,.012*s,d*.9,C[0],0,.006*s,0);sc(P(kind==='japchae'?30:24),(j,x,z)=>k.add(G_.cap,j%5===0?C[1]:C[0],x*.92,.02*s,z*.92,PI/2,rn()*3,0,(kind==='greens'?.022:.012)*s,(kind==='greens'?.06:.09)*s,(kind==='greens'?.022:.012)*s));break}
 case 'potato':case 'radish':{k.box(w*.9,.012*s,d*.9,kind==='radish'?'#c8401c':'#6a3a14',0,.006*s,0);sc(P(16),(j,x,z)=>bx(j%3===0?C[1]:C[0],x*.88,.03,z*.88,.05,.045,.05,rn()*3));break}
 case 'salad':{k.box(w*.9,.012*s,d*.9,'#cfe09a',0,.006*s,0);sc(P(26),(j,x,z)=>k.add(G_.cap,j%7===0?'#e07a2a':j%3?C[0]:'#f4f4ea',x*.9,.025*s+rn()*.02*s,z*.9,PI/2,rn()*3,rn(),.01*s,.07*s,.01*s));sc(P(5),(j,x,z)=>k.add(G_.sph,C[1],x*.5,.045*s,z*.5,0,0,0,.03*s,.01*s,.03*s));break}
 case 'pickle':{sc(P(10),(j,x,z)=>k.add(G_.cyl,C[j%2],x*.8,.01*s,z*.8,0,0,0,.045*s,.012*s,.045*s));break}
 case 'anchovy':{k.box(w*.9,.01*s,d*.9,'#8a7a5a',0,.005*s,0);sc(P(40),(j,x,z)=>bx(C[j%2],x*.92,.016,z*.92,.035,.01,.008,rn()*3));break}
 case 'fishcake':{k.box(w*.9,.012*s,d*.9,'#a8702e',0,.006*s,0);sc(P(20),(j,x,z)=>bx(C[j%2],x*.9,.022,z*.9,.08,.012,.022,rn()*3));break}
 case 'pancake':{const n=Math.max(1,Math.round(4*s));for(let j=0;j<n;j++){const x=n>1?(j%2-.5)*w*.45:0,z=n>1?(Math.floor(j/2)-.5)*d*.45:0;k.add(G_.cyl,C[0],x,.012*s,z,0,0,0,Math.min(w,d)*(n>1?.24:.42),.02*s,Math.min(w,d)*(n>1?.24:.42));for(let q=0;q<4;q++)bx(C[1],x+(rn()-.5)*w*.2,.026,z+(rn()-.5)*d*.2,.02,.004,.02)}break}
 default:{k.box(w*.94,.03*s,d*.94,C[0],0,.015*s,0);sc(P(22),(j,x,z)=>k.add(G_.box,j%4?C[0]:C[1],x*.92,.025*s+rn()*.03*s,z*.92,rn()*.6,rn()*3,rn()*.6,.08*s,.015*s,.05*s))}}
 const g=k.build();const geo=g.children[0].geometry;return FGEO[key]=geo}
function foodMesh(kind,w,d,soupC){return new THREE.Mesh(foodGeo(kind,w,d,soupC),VC)}
// ---- 메뉴판(식당 입구 칠판) 다시 그리기 ----
let boardDay=-1;
function drawBoard(){const SG2=FAC.SIGN&&FAC.SIGN.menu;if(!SG2||!SG2.map||!SG2.map.image)return;const m=MT();const c=SG2.map.image,g=c.getContext('2d'),W2=c.width,H2=c.height;
 g.fillStyle='#1f3b2f';g.fillRect(0,0,W2,H2);g.strokeStyle='#8d6e4f';g.lineWidth=8;g.strokeRect(4,4,W2-8,H2-8);
 txt(g,`오늘의 메뉴 (${G.day||1}일차)`,W2/2,28,26,'#ffe082',900,W2-30);
 const L=[`${m.rice[0]} · ${m.soup[0]}`,m.main[0],`${m.sides[0][0]} · ${m.sides[1][0]}`,m.kim[0]];L.forEach((t,i)=>txt(g,t,W2/2,72+i*36,i===1?28:23,i===1?'#fff59d':'#fff',800,W2-30));
 txt(g,'점심 12:00 ~ 13:00 · 잔반 줄이기',W2/2,H2-16,15,'#b2dfdb',700,W2-20);SG2.map.needsUpdate=true}
S.MENU={list:MENUS,today:()=>MT(),idx:()=>menuIdx(G.day||0)};

// ================= 식판(6칸 스테인리스) =================
// 칸: 위 4칸(주찬·반찬A·반찬B·김치) / 아래 밥·국. 숟가락·젓가락은 식판 앞쪽에 올려 둠
const TRAY_TOT=30;
const CMP={main:[-.158,-.078,.095,.11],sideA:[-.053,-.078,.095,.11],sideB:[.053,-.078,.095,.11],kim:[.158,-.078,.095,.11],rice:[-.105,.07,.19,.13],soup:[.105,.07,.19,.13]};
const trayBaseGeo=(()=>{const k=new Kit();const M2='#b9c0c6',D='#a3abb2';k.box(.44,.012,.32,M2,0,.006,0,0,'m');
 k.box(.44,.03,.012,D,0,.02,-.154,0,'m');k.box(.44,.03,.012,D,0,.02,.154,0,'m');k.box(.012,.03,.32,D,-.214,.02,0,0,'m');k.box(.012,.03,.32,D,.214,.02,0,0,'m');
 k.box(.42,.022,.008,D,0,.017,-.005,0,'m');[-.105,0,.105].forEach(x=>k.box(.008,.022,.13,D,x,.017,-.078,0,'m'));k.box(.008,.022,.14,D,0,.017,.07,0,'m');
 return k.build().children[0].geometry})();
const uteGeo=(()=>{const k=new Kit();k.box(.2,.006,.012,'#d5dade',0,0,0,0,'m');k.add(G_.sph,'#d5dade',.12,0,0,0,0,0,.025,.006,.018,'m');k.box(.22,.006,.006,'#c9ced3',0,.002,.028,0,'m');k.box(.22,.006,.006,'#c9ced3',0,.002,.04,0,'m');return k.build().children[0].geometry})();
const TRAYPOOL=[];let trayMenuDay=-1;
function makeKTray(){let g=TRAYPOOL.pop();if(!g){g=new THREE.Group();const b=new THREE.Mesh(trayBaseGeo,VCM);b.castShadow=true;g.add(b);const u=new THREE.Mesh(uteGeo,VCM);u.position.set(0,.03,.165);g.add(u);g.userData.ute=u;g.userData.cmp={};}
 const K2={st:'new',p:{},left:{},tgt:{},owner:null,day:G.day,eat0:null,dur:18,menu:menuIdx(G.day||0)};g.userData.trayK=K2;
 // life.js trayFill이 만지는 자리(빈 물체)
 g.userData.food=[0,1,2,3,4,5,6].map(()=>new THREE.Object3D());
 buildTrayFood(g);g.userData.ute.visible=true;g.rotation.set(0,0,0);g.scale.set(1,1,1);g.visible=true;return g}
function buildTrayFood(g){const m=MENUS[g.userData.trayK.menu];const old=g.userData.cmp;for(const k in old){g.remove(old[k])}g.userData.cmp={};
 for(const sl of menuSlots(m)){const c=CMP[sl.k];const me=foodMesh(sl.kd,c[2]*.86,c[3]*.86,sl.kd==='soup'?['',m.soup[1],m.soup[2]]:null);me.position.set(c[0],.013,c[1]);me.visible=false;g.add(me);g.userData.cmp[sl.k]=me;g.userData.trayK.p[sl.k]=0;g.userData.trayK.tgt[sl.k]=0}}
function trayShow(g){const K2=g.userData.trayK;for(const k in g.userData.cmp){const me=g.userData.cmp[k];const p=K2.p[k]||0;me.visible=p>.04;if(me.visible){const a=.35+.65*Math.sqrt(p);me.scale.set(a,.25+.75*p,a)}}}
function fillStations(g,maxSt){const K2=g.userData.trayK;for(const sl of menuSlots(MENUS[K2.menu]))if(sl.st<=maxSt&&K2.tgt[sl.k]<.5){K2.tgt[sl.k]=.92+R()*.12;K2.p[sl.k]=K2.tgt[sl.k]}trayShow(g)}
// ---- 사람마다 남기는 양(이름으로 정한 식성 + 그날 기분) ----
function hashS(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const DISLIKE=['greens','fish','anchovy','sprout','radish','kimchi','salad','pickle'];
function eaterType(w){const h=hashS(w.name||'x')%100;return h<38?'clean':h<68?'normal':h<86?'small':'picky'}
function leftovers(w,m){const ty=eaterType(w);const dis=DISLIKE[hashS((w.name||'')+'d')%DISLIKE.length];const L={};const r=()=>R();
 for(const sl of menuSlots(m)){let v;
  if(ty==='clean')v=r()<.75?0:r()*.1;
  else if(ty==='normal')v=sl.k==='kim'?.15+r()*.35:sl.k==='soup'?.1+r()*.3:sl.k==='rice'?r()*.12:r()<.5?r()*.3:0;
  else if(ty==='small')v=sl.k==='rice'?.35+r()*.25:sl.k==='soup'?.3+r()*.3:sl.k==='main'?.15+r()*.25:.2+r()*.35;
  else v=r()*.12;
  if(sl.kd===dis&&ty!=='clean')v=Math.max(v,.8+r()*.2);
  L[sl.k]=Math.min(1,v)}
 return{L,ty,dis}}
// ---- 식판 카트(굴러가는 철제 카트) — 복지 신관 주방, 배식대 남쪽 끝 안쪽(통문 옆). 씻어 말린 식판을 여기 쌓음 ----
const KY=3.6,FY2=FY+KY,KL=FY+KY;/* 2026-12-10 주방은 복지관 2층(바닥 높이 KL) — 아래 주방 물건은 FY2 기준 */
const CART={g:null,n:TRAY_TOT,stack:[],home:V(-31.9,KL,37.15),stand:V(-31.9,KL,36.4),ry:0,state:'home',ute:null};/* 배식 준비 칸 동쪽 끝(깨끗한 쪽 문 옆) */
function makeTrayCart(){const k=new Kit();const st='#aeb6bd';k.box(.8,.02,.6,st,0,.86,0,0,'m');k.box(.78,.02,.58,st,0,.3,0,0,'m');for(const x of [-.38,.38])for(const z of [-.28,.28]){k.add(G_.cyl,st,x,.47,z,0,0,0,.015,.86,.015,'m');k.add(G_.cyl,'#222',x,.05,z,0,0,PI/2,.045,.03,.045);k.box(.03,.06,.03,'#888',x,.1,z,0,'m')}
 k.add(G_.cyl,'#9aa3aa',0,.99,-.33,0,0,PI/2,.016,.82,.016,'m');for(const x of [-.4,.4])k.box(.025,.16,.025,'#9aa3aa',x,.92,-.32,0,'m');
 // 수저통 2개(숟가락·젓가락)
 for(const z of [.18,.27]){k.add(G_.cyl,'#dfe4e8',.3,.95,z,0,0,0,.04,.16,.04,'m');for(let i=0;i<7;i++)k.add(G_.cyl,'#c9ced3',.3+(i%3-1)*.015,1.07,z+(i%2-.5)*.02,(i%2-.5)*.15,0,(i%3-1)*.1,.004,.14,.004,'m')}
 const g=k.build(true);g.name='trayCart';
 for(let i=0;i<TRAY_TOT;i++){const m=new THREE.Mesh(trayBaseGeo,VCM);m.position.set(-.1,.88+i*.022,0);m.rotation.y=PI/2;m.castShadow=i%5===0;g.add(m);CART.stack.push(m)}
 scene.add(g);g.position.copy(CART.home).setY(FY2);CART.g=g}
makeTrayCart();
function cartShow(){CART.stack.forEach((m,i)=>m.visible=i<CART.n)}
// ---- 퇴식구: 식판 더미(주방 쪽 선반) · 수저 반납통(물) · 잔반통(홀 쪽 선반 아래) ----
// 복지 신관 퇴식구(배식 통로 북쪽 끝, 주방 벽 창턱 x -26.9~-26.1, z 35.8~36.9): 식판 더미는 창턱 위, 잔반통은 홀 쪽 바닥
const SH={n:0,stacks:[],pos:[V(-35.3,KL,40.1),V(-34.75,KL,40.1),V(-34.2,KL,40.1)],y:FY2+.89,cap:10,ute:0,uteM:[],slop:0,slopM:null,slopBin:null,slopAt:V(-33.2,KL,40.75),cupAt:V(-35.85,KL,41.2)};/* 복지관 2층 퇴식구: 식판은 창 안 선반, 잔반통·수저통은 식당 쪽 */
{SH.pos.forEach((p,si)=>{for(let i=0;i<SH.cap;i++){const m=new THREE.Mesh(trayBaseGeo,VCM);m.position.set(p.x,SH.y+i*.024,p.z);m.rotation.y=PI/2+(R()-.5)*.06;m.visible=false;scene.add(m);SH.stacks.push(m)}});
 const k=new Kit();k.add(G_.cyl,'#2f6db0',0,.07,0,0,0,0,.075,.14,.075);k.add(G_.cyl,'#9fd0f0',0,.12,0,0,0,0,.068,.01,.068,'g');const cup=k.build();cup.position.set(SH.cupAt.x,SH.y,SH.cupAt.z);scene.add(cup);
 for(let i=0;i<TRAY_TOT;i++){const u=new THREE.Mesh(new THREE.BoxGeometry(.005,.2,.008),mat(i%2?'#c9ced3':'#dfe4e8',.25,.8));u.position.set(SH.cupAt.x+(R()-.5)*.08,SH.y+.15,SH.cupAt.z+(R()-.5)*.08);u.rotation.set((R()-.5)*.35,R()*3,(R()-.5)*.35);u.visible=false;scene.add(u);SH.uteM.push(u)}
 // 잔반통(초록 통 + 잔반 면) — 사람이 들고 나갈 수 있게 한 그룹
 const bk=new Kit();bk.add(G_.cyl,'#2e8b57',0,.25,0,0,0,0,.2,.5,.18);bk.add(G_.cyl,'#226b43',0,.5,0,0,0,0,.21,.03,.21);for(const s of [-1,1])bk.box(.04,.04,.1,'#226b43',s*.21,.44,0);const bin=bk.build(true);bin.position.set(SH.slopAt.x,FY2,SH.slopAt.z);scene.add(bin);SH.slopBin=bin;
 const sm=new THREE.Mesh(new THREE.CylinderGeometry(.185,.17,.02,14),mat('#7a5a2c',.75));sm.position.y=.06;bin.add(sm);SH.slopM=sm;
 const lab=new THREE.Mesh(new THREE.PlaneGeometry(.22,.1),new THREE.MeshBasicMaterial({map:canvasTex(160,72,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);txt(g,'잔반',w/2,h/2,44,'#226b43',900,150)})}));lab.position.set(-.205,.33,0);lab.rotation.y=-PI/2;bin.add(lab)}
function shelfShow(){SH.stacks.forEach((m,i)=>{m.visible=i<SH.n});SH.uteM.forEach((u,i)=>u.visible=i<SH.ute);SH.slopM.position.y=.04+Math.min(1,SH.slop)*.42;SH.slopM.visible=SH.slop>.01}
function shelfTop(){const i=Math.min(SH.n,SH.stacks.length-1);const m=SH.stacks[Math.max(0,i)];return V(m.position.x,SH.y+SH.n%SH.cap*.024,m.position.z)}
// 잔반 → kg(잔반통 1.0 = 약 25kg)
const SLOP_KG=25;
// ---- 음식물 120L 수거통 2개(주방 뒷문 옆, 바퀴 달린 주황 통): collect.js 수거차가 같이 씀 ----
const FB={bins:[],cap:110};// kg 기준 약 110kg = 가득
function makeFoodBin(){const k=new Kit();const O='#e8731c';k.add(G_.cyl,O,0,.33,0,0,0,0,.27,.62,.24);k.box(.5,.05,.08,'#c45e12',0,.6,-.28);k.add(G_.cyl,'#1d1d1d',-.18,.06,-.24,0,0,PI/2,.06,.04,.06);k.add(G_.cyl,'#1d1d1d',.18,.06,-.24,0,0,PI/2,.06,.04,.06);
 const g=k.build(true);const lidG=new THREE.Group();lidG.position.set(0,.66,-.28);g.add(lidG);const lk=new Kit();lk.add(G_.cyl,O,0,0,.28,0,0,0,.29,.04,.29);lk.box(.12,.03,.05,'#c45e12',0,.02,.56);const lid=lk.build();lidG.add(lid);
 const lab=new THREE.Mesh(new THREE.PlaneGeometry(.26,.12),new THREE.MeshBasicMaterial({map:canvasTex(180,84,(g2,w,h)=>{g2.fillStyle='#fff';g2.fillRect(0,0,w,h);txt(g2,'음식물',w/2,30,30,'#c45e12',900,170);txt(g2,'120L',w/2,64,22,'#333',800,170)})}));lab.position.set(0,.42,.252);g.add(lab);
 const fill=new THREE.Mesh(new THREE.CylinderGeometry(.25,.23,.02,14),mat('#6b4a24',.8));fill.position.y=.1;g.add(fill);
 return{g,lidG,fill,kg:0,home:null,ry:0}}
[29.55,30.15].forEach((z,i)=>{const b=makeFoodBin();b.home=V(-8.1,0,z);b.ry=PI/2;b.g.position.set(-8.1,FY,z);b.g.rotation.y=PI/2;b.kg=40+R()*25;scene.add(b.g);FB.bins.push(b)});
function fbShow(){FB.bins.forEach(b=>{const lv=Math.min(1,b.kg/FB.cap);b.fill.position.y=.08+lv*.5;b.fill.visible=lv>.02})}
S.FOODBINS=FB;
// ---- 주방 쪽: 애벌 헹굼 호스·세척 랙·물 빠짐 선반(식판 말리기) ----
// 식기세척(신관 주방 북동쪽): 애벌 헹굼대(x -27.6~-26.92) → 세척기(x -28.4~-27.6) → 물 빠짐 선반(냉장고 앞)
const DW={rackAt:V(-35.55,KL,39.15),inAt:V(-34.8,KL,38.35),drainAt:V(-31.6,KL,39.2),drainStand:V(-32.3,KL,39.2),rack:null,rackN:0,rackClean:false,washing:0,drain:[],drainN:0,carryA:0,carryB:0,water:null,lamp:null};
{const k=new Kit();k.box(.46,.03,.42,'#7a8a96',0,.015,0,0,'m');for(let i=0;i<5;i++)k.box(.012,.08,.42,'#9aa6b0',-.2+i*.1,.05,0,0,'m');DW.rack=k.build();DW.rack.position.set(DW.rackAt.x,FY2+.9,DW.rackAt.z);scene.add(DW.rack);
 DW.rackT=[];for(let i=0;i<12;i++){const m=new THREE.Mesh(trayBaseGeo,VCM);m.rotation.set(0,PI/2,PI/2);m.position.set(-.19+i*.034,.17,0);m.visible=false;DW.rack.add(m);DW.rackT.push(m)}
 // 애벌 헹굼 스프링 호스(선반 위 벽)
 const hk=new Kit();hk.add(G_.cyl,'#c9ced3',0,.55,0,0,0,0,.018,1.1,.018,'m');for(let i=0;i<10;i++)hk.add(G_.tor,'#c9ced3',0,.62+i*.035,0,PI/2,0,0,.05,.05,.05,'m');hk.add(G_.cyl,'#c9ced3',.12,1.1,0,0,0,PI/2,.012,.26,.012,'m');hk.add(G_.cyl,'#222',.0,.5,0,0,0,0,.025,.08,.025);
 const hose=hk.build();hose.position.set(DW.rackAt.x-.25,FY2+.9,DW.rackAt.z+.2);scene.add(hose);
 DW.water=new THREE.Mesh(new THREE.CylinderGeometry(.01,.03,.5,8),new THREE.MeshStandardMaterial({color:'#bfe3ff',transparent:true,opacity:.6,depthWrite:false}));DW.water.visible=false;scene.add(DW.water);
 // 물 빠짐 선반(통문 옆, 깨끗한 식판이 김을 내며 마름)
 const dk=new Kit();dk.box(.5,.03,.44,'#c9ced3',0,.86,0,0,'m');for(const x of [-.23,.23])for(const z of [-.2,.2])dk.add(G_.cyl,'#aab1b7',x,.43,z,0,0,0,.018,.86,.018,'m');dk.box(.48,.02,.42,'#c9ced3',0,.25,0,0,'m');for(let i=0;i<6;i++)dk.box(.012,.09,.42,'#aab1b7',-.2+i*.08,.92,0,0,'m');
 const dr=dk.build(true);dr.position.set(DW.drainAt.x,FY2,DW.drainAt.z);scene.add(dr);
 for(let i=0;i<14;i++){const m=new THREE.Mesh(trayBaseGeo,VCM);m.rotation.set(0,PI/2,PI/2);m.position.set(DW.drainAt.x-.21+i*.03,FY2+1.05,DW.drainAt.z);m.visible=false;scene.add(m);DW.drain.push(m)}
 // 식기세척기 작동등
 DW.lamp=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),new THREE.MeshBasicMaterial({color:'#333'}));DW.lamp.position.set(DW.inAt.x,FY2+1.45,DW.inAt.z+.38);scene.add(DW.lamp)}
emitter(null,DW.inAt.x,FY2+1.62,DW.inAt.z,6,()=>DW.washing>0,{l:2,s0:.15,s1:.8,a:.5,spread:.5,vy:.35});
emitter(null,DW.drainAt.x,FY2+1.12,DW.drainAt.z,2.5,()=>DW.drainN>0&&DW.drainHot>G.simT,{l:1.6,s0:.08,s1:.35,a:.25,spread:.4,vy:.25});
function dwShow(){DW.rackT.forEach((m,i)=>m.visible=i<DW.rackN);DW.drain.forEach((m,i)=>m.visible=i<DW.drainN);DW.lamp.material.color.set(DW.washing>0?'#3cff6a':'#333')}
// 들고 다니는 식판 더미(아줌마 손)
function stackMesh(n){const g=new THREE.Group();for(let i=0;i<n;i++){const m=new THREE.Mesh(trayBaseGeo,VCM);m.position.y=i*.024;g.add(m)}return g}
const TRAYCOUNT=()=>{const use=CART.use||0;return{cart:CART.n,use,shelf:SH.n,rack:DW.rackN,drain:DW.drainN,carry:DW.carryA+DW.carryB,lost:TRAYLOST}};
let TRAYLOST=0;
// ---- life.js에서 부르는 고리 ----
const IN_USE=new Set();
S.TRAYK={
 make(){const g=makeKTray();IN_USE.add(g);return g},
 fill(tr,stage){const K2=tr.userData.trayK;if(!K2)return;if(stage>=4){K2.done=true;for(const k in K2.p)K2.p[k]=Math.min(K2.p[k],K2.left[k]!=null?K2.left[k]:K2.p[k]);trayShow(tr);return}fillStations(tr,[ -1,0,1,2][stage]==null?2:[-1,0,1,2][stage])},
 // 퇴식구에서: 잔반 털기 → 수저 반납 → 식판 쌓기 (사람이 퇴식구 앞에 섰을 때)
 ret:function*(w,tray){yield* trayReturn(w,tray)}};
function* tw(s){let a=0;while(a<s){a+=G.dt;yield}}
function* trayReturn(w,tray){const K2=tray.userData.trayK;if(!K2){S.replay(w,'PickUp');yield* tw(.7);return}
 if(tray.parent!==w.root)S.holdItem(w,tray);
 const left=Object.keys(K2.p).reduce((a,k)=>a+(K2.p[k]>.04?K2.p[k]:0),0);
 // 1) 잔반통 쪽으로 몸 돌려 식판 기울이고 숟가락으로 긁기
 if(left>.05){S.lookAtP(w,SH.slopAt);yield* tw(.12);tray.rotation.z=-.45;tray.position.set(-.05,.86,.4);gst(w,'scrape',.8);
  const bin=SH.slopBin.position.clone().add(V(0,.5,0));const n=Math.min(10,Math.ceil(left*5));const from=tray.getWorldPosition(V());
  for(let i=0;i<n;i++){const k=Object.keys(K2.p).filter(k=>K2.p[k]>.04);const kk=k[i%k.length];if(kk){const c=MENUS[K2.menu];const sl=menuSlots(c).find(s=>s.k===kk);const col=sl.kd==='soup'?c.soup[1]:(FCOL[sl.kd]||['#7a5a2c'])[0];scoopFall(from.clone().add(V((R()-.5)*.15,0,(R()-.5)*.1)),bin.clone().add(V((R()-.5)*.15,-.1,(R()-.5)*.15)),col)}
   if(i===Math.floor(n/2)){for(const k2 in K2.p)K2.p[k2]*=.3;trayShow(tray)}yield* tw(.65/n)}
  for(const k2 in K2.p)K2.p[k2]=0;trayShow(tray);SH.slop=Math.min(1.15,SH.slop+left*.045);K2.slopKg=left*.045*SLOP_KG;gEnd(w);tray.rotation.z=0;tray.position.set(0,.78,.34)}
 else{yield* tw(.15)}
 // 2) 수저 → 수저 반납통
 S.lookAtP(w,SH.cupAt);yield* tw(.15);if(tray.userData.ute.visible){tray.userData.ute.visible=false;scoopFall(tray.getWorldPosition(V()).add(V(0,.05,0)),V(SH.cupAt.x,SH.y+.12,SH.cupAt.z),'#d5dade');SH.ute=Math.min(SH.uteM.length,SH.ute+1)}
 yield* tw(.15);
 // 3) 식판을 선반 더미 위로 밀어 넣기
 const tgt=shelfTop();S.lookAtP(w,tgt);yield* tw(.1);S.replay(w,'PickUp');const a=tray.getWorldPosition(V());scene.attach(tray);let t=0;while(t<1){t+=G.dt/.28;const k=Math.min(1,t);tray.position.lerpVectors(a,tgt,k);tray.position.y+=Math.sin(k*PI)*.08;tray.rotation.set(0,PI/2,0);yield}
 if(w.carry===tray)w.carry=null;releaseTray(tray,'shelf');S.play(w,'Idle')}
function releaseTray(tray,to){const K2=tray.userData.trayK;if(K2&&K2.st==='gone')return;if(K2)K2.st='gone';IN_USE.delete(tray);if(tray.parent)tray.parent.remove(tray);
 if(to==='shelf'){if(SH.n<SH.stacks.length)SH.n++;else{CART.n++;TRAYLOST++}}TRAYPOOL.push(tray)}
// 떨어지는 조각(잔반·수저)
const falls=[];const FG2=new THREE.BoxGeometry(.035,.02,.03);
function scoopFall(a,b,col){const m=new THREE.Mesh(FG2,mat(col,.6));m.position.copy(a);scene.add(m);falls.push({m,a:a.clone(),b:b.clone(),t:0})}
function fallsStep(dt){for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.t+=dt*2.6;const k=Math.min(1,f.t);f.m.position.lerpVectors(f.a,f.b,k);f.m.position.y+=Math.sin(k*PI)*.06;f.m.rotation.x+=dt*8;if(k>=1){scene.remove(f.m);falls.splice(i,1)}}}
// ---- 매 프레임: 식판 줍기·먹는 동안 줄어듦·잃어버린 식판 ----
const eatLog={};
function traysStep(dt){
 for(const g of [...IN_USE]){const K2=g.userData.trayK;if(K2.st==='gone')continue;
  if(!K2.owner){const o=W.find(w=>w._tray===g);if(o){K2.owner=o;const lo=leftovers(o,MENUS[K2.menu]);K2.left=lo.L;K2.ty=lo.ty;K2.dis=lo.dis}}
  const o=K2.owner;
  if(K2.st==='new'&&g.parent&&o&&g.parent===o.root){K2.st='use';CART.n=Math.max(0,CART.n-1)}
  if(K2.st==='new'&&!g.parent&&o&&o._tray!==g){IN_USE.delete(g);TRAYPOOL.push(g);continue}// 줄 서다 그만둠(카트에서 안 꺼냄)
  if(K2.st!=='use')continue;
  if(!o||(o._tray!==g&&!o.carry)){// 반납 고리 없이 사라짐(사고·화재로 식사 중단) → 조리원이 거둬 퇴식구에 둔 것으로
   if(!g.parent||g.parent!==scene){K2.st='use';releaseTray(g,'shelf');LOG('식당 — 치우지 못한 식판 1개를 조리원이 거둬 퇴식구에 놓음');continue}}
  if(o&&o._lunchSt==='seat')fillStations(g,3);
  if(o&&o._lunchSt==='eat'){if(K2.eat0==null){fillStations(g,3);K2.eat0=G.t;const B=o._bh;K2.dur=(10+R()*6+(B&&B.type==='느긋'?4:0)-(B&&B.type==='성실'?3:0))*(K2.ty==='small'?.8:1)}
   const e=Math.min(1,(G.t-K2.eat0)/K2.dur);
   for(const k in K2.p){const sp=k==='kim'?.6:k==='rice'?1.05:k==='soup'?1.15:.95;const ee=Math.min(1,Math.pow(e,sp));const L=K2.left[k]!=null?K2.left[k]:0;K2.p[k]=Math.max(L,K2.tgt[k]-(K2.tgt[k]-L)*ee)}trayShow(g);
   if(e>.98&&!K2.logged){K2.logged=1;const c=MENUS[K2.menu];const key=o.name+G.day;if(!eatLog[key]){eatLog[key]=1;
    const sl=menuSlots(c).find(s=>s.kd===K2.dis);if(K2.ty==='picky'&&sl&&R()<.6)LOG(`${o.name} — 오늘도 ${sl.n}은 손도 안 댐 (편식)`,'food');
    else if(K2.ty==='small'&&R()<.35)LOG(`${o.name} — "입맛이 없네" 밥 반 공기 남김`,'food');
    else if(K2.ty==='clean'&&R()<.12)LOG(`${o.name} — 식판 싹 비움, "${c.main[0]} 맛있네요"`,'food')}}}
  if(o&&(o._lunchSt==='return'||o._lunchSt==='free')&&!K2.done){K2.done=true;for(const k in K2.p)K2.p[k]=Math.min(K2.p[k],K2.left[k]!=null?K2.left[k]:K2.p[k]);trayShow(g)}}
 fallsStep(dt);{let use=0;for(const g of IN_USE)if(g.userData.trayK.st==='use')use++;CART.use=use;CART.n=Math.max(0,TRAY_TOT-use-SH.n-DW.rackN-DW.drainN-DW.carryA-DW.carryB)}// 식판 수는 늘 30개: 카트 = 전체 − (사용 중·선반·랙·물빠짐·운반 중)
 cartShow();shelfShow();fbShow();dwShow();
 if(G.t<tm(10)&&SH.day!==G.day){SH.day=G.day;if(SH.n||DW.rackN||DW.drainN||DW.carryA||DW.carryB){// 어젯밤 못 끝낸 설거지는 아침 조리원이 마무리
   CART.n+=SH.n+DW.rackN+DW.drainN+DW.carryA+DW.carryB;SH.n=DW.rackN=DW.drainN=DW.carryA=DW.carryB=0;DW.rackClean=false;LOG('식당 — 어제 남은 식판을 아침에 조리원이 씻어 카트에 채움','food')}SH.ute=0;
  if(SH.slop>.02){FB.bins[0].kg+=SH.slop*SLOP_KG;SH.slop=0}
  if(CART.state!=='home'){CART.g.parent!==scene&&scene.attach(CART.g);CART.g.position.copy(CART.home).setY(FY2);CART.g.rotation.set(0,0,0);CART.state='home'}}
 if(boardDay!==G.day){boardDay=G.day;drawBoard();placeStations(true);
  if(G.t<tm(12))slog('menuK',`영양사 — 오늘 메뉴 "${MT().name}" (밥·${MT().soup[0]}·${MT().main[0]}·${MT().sides[0][0]}·${MT().sides[1][0]}·${MT().kim[0]}) 메뉴판에 적음`,'food')}}

// 먹을 때는 입가리개·위생모·장갑을 벗고, 다 먹으면 다시 씀
const HELMG=new THREE.SphereGeometry(.15,12,7,0,PI*2,0,PI/2);const HELMB=new THREE.CylinderGeometry(.165,.165,.012,14);
function tableHelmet(p,col){const g=new THREE.Group();const m=mat(col||'#f2f2f2',.4);const a=new THREE.Mesh(HELMG,m);a.scale.set(1,.85,1.12);const b=new THREE.Mesh(HELMB,m);b.scale.set(1,1,1.15);g.add(a,b);g.castShadow=true;scene.add(g);
 const tr=p._tray;const base=tr&&tr.parent===scene?tr.getWorldPosition(V()):p.root.position.clone().add(V(Math.sin(p.root.rotation.y)*.42,.8,Math.cos(p.root.rotation.y)*.42));const side=V(Math.cos(p.root.rotation.y),0,-Math.sin(p.root.rotation.y));g.position.copy(base).addScaledVector(side,.36);g.position.y=base.y+.01;g.rotation.y=p.root.rotation.y+.6;return g}
function hatColor(p){let c=null;p.g.traverse(o=>{if(!c&&o.isMesh&&o.visible&&/hat|helm/i.test((o.material&&o.material.name)||o.name||''))c='#'+o.material.color.getHexString()});return c}
function dinerPPE(){const PP=window.PPE;if(!PP||!PP.sync)return;for(const p of [...W,...staffList()]){const K=p._ppe;if(!K||!K.worn)continue;const eat=p._lunchSt==='eat'&&p.root.visible;
 if(eat&&!p._ppeOff){const hc=K.worn.hat?hatColor(p):null;p._ppeOff={mask:K.worn.mask,gloves:K.worn.gloves,cap:K.worn.cap,hat:K.worn.hat,strap:K.worn.strap,ear:K.worn.ear};K.worn.mask=false;K.worn.gloves=false;K.worn.cap=false;
  if(K.carryM){const pos=tableHelmet(p,null);scene.attach(K.carryM);K.carryM.position.copy(pos.position).add(V(0,.3,0));K.carryM.rotation.set(0,pos.rotation.y,0);scene.remove(pos);p._helmOnTable=true}
  else if(K.worn.hat){K.worn.hat=false;K.worn.strap=false;K.worn.ear=false;p._tblHelm=tableHelmet(p,hc)}PP.sync(p)}
 else if(!eat&&p._ppeOff){const o=p._ppeOff;p._ppeOff=null;const keepOff=p._tblHelm&&p._tray&&PH()==='점심';/* 식판 반납하러 갈 땐 안전모 쓰지 않고 손에 듦 */if(keepOff){o.hat=false;o.strap=false;o.ear=false}Object.assign(K.worn,o);if(p._tblHelm){scene.remove(p._tblHelm);p._tblHelm=null;if(keepOff&&PP.holdHelm)PP.holdHelm(p)}if(p._helmOnTable&&K.carryM){p._helmOnTable=false;PP.holdHelm(p)}PP.sync(p)}}}
// ================= 설거지 흐름: 애벌 → 세척 랙 → 세척기 → 물 빠짐 선반 → 식판 카트 → 배식대 앞 =================
// 조리원 3명 중 탁자 닦는 사람(life.js가 정함: G.day%3) 말고 두 명: A=세척기, B=카트·마른 식판 나르기
const DISH={day:-1,A:null,B:null,done:false,slopDone:false};
const cookers=()=>staffList().filter(o=>o.role==='조리원');
function* walkK(p,to,max){let e=0;const g=S.walk(p,to.clone());try{while(e<(max||40)){const r=g.next();if(r.done)return true;e+=G.dt;yield}}finally{try{g.return()}catch(_){}}return false}
function* slideK(p,to,spd){const P=p.root.position;let a=0;while(a<25){const dx=to.x-P.x,dz=to.z-P.z,L=Math.hypot(dx,dz);if(L<.03)break;const s=Math.min(L,spd*G.dt);if(wallAhead(P,P.x+dx/L*s,P.z+dz/L*s))break;P.x+=dx/L*s;P.z+=dz/L*s;S.gaitAnim(p,false,s/Math.max(1e-4,G.dt));a+=G.dt;yield}S.play(p,'Idle')}
function* faceK(p,pt){S.lookAtP(p,pt);let a=0;while(p._yT!=null&&a<1){a+=G.dt;yield}}
const dishStop=()=>G.fire||!!(G.ev&&G.ev.alarm)||PH()==='밤';
function* dishA(w){const K9=(FAC.cafe.kitchen&&FAC.cafe.kitchen[9])?V(FAC.cafe.kitchen[9].x,FAC.cafe.kitchen[9].y||0,FAC.cafe.kitchen[9].z):V(-34.8,KL,39.3);crowdEx(w,true);let batches=0,total=0;
 try{if(!(yield* walkK(w,K9,40)))return;
 while(!dishStop()){if(SH.n<=0&&DW.rackN===0)break;
  if(DW.rackN>0&&DW.rackClean){if(DISH.bOn){yield* tw(.3);continue}// B가 빼 갈 때까지
   /* 2026-12-10: B(카트 담당)가 없거나 먼저 끝났으면 A가 직접 — 전엔 물 빠짐 선반이 차 있으면 A가 세척기 앞에서 밤까지 기다려 조리원 퇴근이 2시간 늦었음 */
   if(DW.drainN>0)yield* drainToCart(w);if(DW.drainN+DW.rackN<=DW.drain.length){if(!(yield* walkK(w,K9,40))){}yield* faceK(w,DW.drainAt);S.replay(w,'PickUp');yield* tw(.7);DW.drainN+=DW.rackN;DW.rackN=0;DW.rackClean=false;DW.drainHot=G.simT+12;S.play(w,'Idle')}else yield* tw(.3);continue}
  // 1) 퇴식구 선반에서 식판 더미 들기
  yield* faceK(w,SH.pos[1]);const n=Math.min(10,SH.n);gst(w,'lift',1);S.replay(w,'PickUp');yield* tw(.6);SH.n-=n;DW.carryA+=n;const st=stackMesh(n);S.holdItem(w,st);st.position.set(0,.95,.36);st.rotation.y=PI/2;S.play(w,'Idle');
  // 2) 애벌 헹굼(스프링 호스로 물 뿌리기) — 잔반 찌꺼기 씻김
  yield* faceK(w,DW.rackAt);gst(w,'spray',2.6);const tgt=st.getWorldPosition(V());let a=0;while(a<2.6){a+=G.dt;DW.water.visible=true;const nz=V(DW.rackAt.x-.32,FY2+1.75,DW.rackAt.z+.2);const mid=nz.clone().lerp(tgt.clone().add(V(0,.05,0)),.5);DW.water.position.copy(mid);DW.water.lookAt(tgt);DW.water.rotateX(PI/2);DW.water.scale.set(1,nz.distanceTo(tgt)/.5,1);if(R()<G.dt*8)puff(tgt.x+(R()-.5)*.2,tgt.y+.05,tgt.z+(R()-.5)*.2,{l:.7,s0:.05,s1:.18,a:.4,vy:.3,j:.4});yield}
  DW.water.visible=false;gEnd(w);
  // 3) 세척 랙에 세워 꽂기
  S.replay(w,'PickUp');yield* tw(.5);S.dropItem(w,null);if(st.parent)st.parent.remove(st);DW.carryA-=n;DW.rackN=n;DW.rackClean=false;S.play(w,'Idle');
  // 4) 랙을 세척기 안으로 밀고 작동(약 80℃ 헹굼)
  yield* faceK(w,DW.inAt);gst(w,'lift',.8);a=0;while(a<.8){a+=G.dt;DW.rack.position.x=DW.rackAt.x+(DW.inAt.x-DW.rackAt.x)*Math.min(1,a/.8);yield}
  DW.washing=1;if(batches===0)LOG(`조리원 ${w.name} — 퇴식구 식판 애벌 헹굼 → 세척 랙에 꽂아 식기세척기 돌림 (헹굼 82℃)`,'food');yield* tw(6.5);DW.washing=0;
  a=0;while(a<.8){a+=G.dt;DW.rack.position.x=DW.inAt.x+(DW.rackAt.x-DW.inAt.x)*Math.min(1,a/.8);yield}DW.rackClean=true;gEnd(w);batches++;total+=n;
  // 5) 깨끗한 식판을 물 빠짐 선반으로(김 나며 마름)
  if(DW.drainN+DW.rackN<=DW.drain.length){yield* faceK(w,DW.drainAt);S.replay(w,'PickUp');yield* tw(.7);DW.drainN+=DW.rackN;DW.rackN=0;DW.rackClean=false;DW.drainHot=G.simT+12;S.play(w,'Idle')}}
 if(!DISH.bOn&&DW.drainN>0&&!dishStop())yield* drainToCart(w);/* B 없으면 마지막 식판도 A가 카트로 */
 if(total)LOG(`조리원 ${w.name} — 식판 ${total}개 세척 끝 (${batches}번 돌림), 세척기 물 빼고 필터 거름망 청소`,'food');
 // 6) 잔반통 → 주방 뒷문 밖 120L 음식물 수거통에 붓기
 /* 잔반은 14시 뒤 따로(dishStep) */
 }finally{DW.water.visible=false;gEnd(w);crowdEx(w,false);if(DW.carryA>0){SH.n+=DW.carryA;DW.carryA=0}unholdW(w)}}
function unholdW(w){if(w.carry&&w.carry.userData&&!w.carry.userData.trayK){const o=w.carry;w.carry=null;if(o.parent)o.parent.remove(o)}}
function* slopRun(w){/* 2026-12-10 복지관: 잔반통(뚜껑) → 2층 짐 승강기 → 1층 검수 통로 → 동쪽 문 밖 → 보관실 옆 120L 수거통 → 다시 짐 승강기로 올려 제자리 */
 const FR=FAC.cafe.freight;const ko=FAC.cafe.foodWaste;const at2=V(-32.55,KL,40.85);
 if(!(yield* walkK(w,at2,120)))return;yield* faceK(w,SH.slopAt);gst(w,'lift',1.2);S.replay(w,'PickUp');yield* tw(.8);
 const bin=SH.slopBin;w.root.attach(bin);bin.position.set(0,.18,.42);bin.rotation.set(0,0,0);gst(w,'lift',0);
 const kg=SH.slop*SLOP_KG;const back=()=>{scene.attach(bin);bin.position.copy(SH.slopAt).setY(FY2);bin.rotation.set(0,0,0)};
 if(!FR){back();return}
 const F2=V(FR.f2.x,KL,36.85),F1=V(FR.f1.x,0,36.85),CAR2=V(-16.0,FY2,36.85),CAR1=V(-16.0,FY,36.85);
 if(!(yield* walkK(w,F2,260))){back();return}yield* faceK(w,CAR2);S.replay(w,'PickUp');yield* tw(.6);scene.attach(bin);bin.position.copy(CAR2);
 LOG(`조리원 ${w.name} — 잔반통(뚜껑 닫음)을 짐 승강기에 실어 1층으로 내림`,'food');
 const t0=G.simT;const g1=walkK(w,F1,300);let ok1=true;while(true){const r=g1.next();if(r.done){ok1=r.value;break}if(G.simT-t0>8&&bin.position.y>FY+.1)bin.position.copy(CAR1);yield}bin.position.copy(CAR1);
 if(!ok1){if(!(yield* walkK(w,F2,260))){}back();return}
 yield* faceK(w,CAR1);S.replay(w,'PickUp');yield* tw(.6);w.root.attach(bin);bin.position.set(0,.18,.42);bin.rotation.set(0,0,0);
 if(!(yield* walkK(w,V(ko.x,0,ko.z),200))){scene.attach(bin);bin.position.copy(CAR1);return}
 const fb=FB.bins.reduce((a,b)=>b.kg<a.kg?b:a,FB.bins[0]);yield* faceK(w,fb.g.position);
 let a=0;while(a<.5){a+=G.dt;fb.lidG.rotation.x=-Math.min(1,a/.5)*1.9;yield}gst(w,'pour',2.2);a=0;const top=fb.g.position.clone().add(V(0,.75,0));
 while(a<2.2){a+=G.dt;bin.rotation.x=Math.min(1,a/.6)*1.6;if(R()<G.dt*14)scoopFall(bin.getWorldPosition(V()).add(V(0,.35,0)),top.clone().add(V((R()-.5)*.2,-.2,(R()-.5)*.2)),'#6b4a24');if(a>.6){const k=Math.min(1,(a-.6)/1.4);SH.slopM.position.y=.04+Math.min(1,SH.slop)*(1-k)*.42}yield}
 fb.kg+=kg;SH.slop=0;bin.rotation.x=0;gEnd(w);a=0;while(a<.5){a+=G.dt;fb.lidG.rotation.x=-1.9*(1-Math.min(1,a/.5));yield}
 LOG(`조리원 ${w.name} — 잔반 ${kg.toFixed(1)}kg 검수 통로 동쪽 문 밖 음식물 수거통(120L)에 비움 → 통 ${Math.round(fb.kg/FB.cap*100)}% 참 (사람 길 안 건넘)`,'food');
 if(!(yield* walkK(w,F1,200))){}yield* faceK(w,CAR1);S.replay(w,'PickUp');yield* tw(.5);scene.attach(bin);bin.position.copy(CAR1);
 const t1=G.simT;const g2=walkK(w,F2,300);while(true){const r=g2.next();if(r.done)break;if(G.simT-t1>8)bin.position.copy(CAR2);yield}bin.position.copy(CAR2);
 yield* faceK(w,CAR2);S.replay(w,'PickUp');yield* tw(.5);w.root.attach(bin);bin.position.set(0,.18,.42);
 if(!(yield* walkK(w,at2,260))){}yield* faceK(w,SH.slopAt);S.replay(w,'PickUp');yield* tw(.6);back();gEnd(w)}
function* drainToCart(w){/* 물 빠짐 선반 → 주방 식판 카트(dishB와 같은 동작, A가 혼자일 때) */if(!(yield* walkK(w,DW.drainStand.clone(),30)))return;yield* faceK(w,DW.drainAt);S.replay(w,'PickUp');yield* tw(.6);const n=DW.drainN;DW.drainN=0;DW.carryB+=n;const st=stackMesh(n);S.holdItem(w,st);st.position.set(0,.95,.36);st.rotation.y=PI/2;S.play(w,'Idle');
 try{if(!(yield* walkK(w,CART.stand.clone(),30))){}yield* faceK(w,CART.g.position);S.replay(w,'PickUp');yield* tw(.6);S.dropItem(w,null);if(st.parent)st.parent.remove(st);DW.carryB-=n;CART.n+=n;S.play(w,'Idle')}finally{if(DW.carryB>0){CART.n+=DW.carryB;DW.carryB=0}unholdW(w)}}
function* dishB(w){crowdEx(w,true);let moved=0;DISH.bOn=true;
 try{
 // 물 빠진 식판을 주방 안 식판 카트에 쌓기(물 빠짐 선반 ↔ 카트)
 let idle=0;while(!dishStop()){const A=DISH.A;const aBusy=A&&A.override&&(SH.n>0||DW.rackN>0||DW.carryB>0);
  if(DW.drainN>0&&(DW.drainHot<G.simT||!aBusy)){if(!(yield* walkK(w,DW.drainStand.clone(),30)))break;yield* faceK(w,DW.drainAt);S.replay(w,'PickUp');yield* tw(.6);const n=DW.drainN;DW.drainN=0;DW.carryB+=n;const st=stackMesh(n);S.holdItem(w,st);st.position.set(0,.95,.36);st.rotation.y=PI/2;S.play(w,'Idle');
   if(!(yield* walkK(w,CART.stand.clone(),30))){}yield* faceK(w,CART.g.position);S.replay(w,'PickUp');yield* tw(.6);S.dropItem(w,null);if(st.parent)st.parent.remove(st);DW.carryB-=n;CART.n+=n;moved+=n;S.play(w,'Idle');idle=0;continue}
  if(!aBusy&&DW.drainN===0&&DW.rackN===0&&SH.n===0)break;
  idle+=G.dt;if(!w._L||!w._L.g){if(R()<.02)S.lookAtP(w,DW.drainAt)}yield;if(idle>70)break}
 if(moved)LOG(`조리원 ${w.name} — 씻어 말린 식판 ${moved}개 주방 식판 카트에 쌓음 (식판 ${CART.n}/${TRAY_TOT}개)`,'food');
 }finally{DISH.bOn=false;gEnd(w);crowdEx(w,false);if(DW.carryB>0){CART.n+=DW.carryB;DW.carryB=0}unholdW(w)}}
function dishStep(){if(DISH.day!==G.day){if(G.t<tm(12)){DISH.day=G.day;DISH.A=DISH.B=null;DISH.done=false;DISH.slopDone=false;DISH.rounds=0}else return}
 if(!DISH.slopDone&&G.t>=tm(14)&&G.t<tm(15,40)&&SH.slop>.03&&!dishStop()){const cs0=cookers().filter(o=>o.root.visible&&!o.override&&o.ate===G.day);const c0=cs0[0];if(c0){DISH.slopDone=true;c0.override=(function*(){try{yield* slopRun(c0)}finally{unholdW(c0)}})()}}/* 잔반 내리기: 14시 뒤 조리원 한 명 */
 if(DISH.done||G.t<tm(13,19)||G.t>tm(15,30)||dishStop())return;
 const cs=cookers();if(cs.length<2)return;const wiper=cs[G.day%cs.length];const two=cs.filter(o=>o!==wiper);
 if(!DISH.A){const a=two[0];if(a&&a.root.visible&&a.ate===G.day&&!a.override){DISH.A=a;a.override=(function*(){yield* dishA(a)})()}}
 if(!DISH.B){const b=two[1]||null;if(b&&b.root.visible&&b.ate===G.day&&!b.override){DISH.B=b;b.override=(function*(){yield* dishB(b)})()}}
 if(DISH.A&&DISH.B&&!DISH.A.override&&!DISH.B.override){if((SH.n>0||DW.drainN>0||DW.rackN>0)&&(DISH.rounds=(DISH.rounds||0)+1)<4){DISH.A=DISH.B=null;DISH.slopDone=SH.slop<.03}else DISH.done=true}}// 늦게 반납된 식판이 남았으면 한 번 더

// ================= 점심 뒤 식당 바닥 물걸레: 위생구역이라 청소원 대신 조리원(탁자 닦은 이모님)이 함 =================
const MOPPERS=[];const AMOP={day:-1,w:null};
function* auntyMop(w){const mh=makeMop();mh.visible=false;KG.add(mh);w._mopObj=mh;MOPPERS.push(w);crowdEx(w,true);const wets=[];let n=0;
 try{for(const i of [0,1]){const r=cafeFloor(i);for(const ln of r.lanes){if(dishStop())return;
   const wt=wetAdd({x0:ln.x0,x1:ln.x1,z0:ln.z0,z1:ln.z1,ax:r.ax,dry:ln.dry},null);wt.keepSigns=true;wets.push(wt);
   yield* walkK(w,ln.a.clone(),25);if(d2(w.root.position,ln.a)>1.5)continue;yield* slideK(w,ln.a.clone().setY(w.root.position.y),.8);/* 의자·탁자 옆이라 걷기가 딱 끝나지 않아도 가까우면 시작 */ln.signs.forEach(s=>wt.signs.push(placeSign(TEX_WET,s[0],s[1],s[2],w.root.position.y)));S.lookAtP(w,ln.b);yield* tw(.4);w.mopHand=mh;gst(w,'mop',0);
   const L=d2(ln.a,ln.b);const m=Math.max(1,Math.ceil(L/1.2));for(let k=1;k<=m;k++){if(dishStop())break;const p=ln.a.clone().lerp(ln.b,k/m);p.y=w.root.position.y;yield* slideK(w,p,.42);if(w._K&&!w._K.g)gst(w,'mop',0)}
   gEnd(w);w.mopHand=null;mh.visible=false;wetDry(wt,7);wt.keepSigns=false;n++}}
  if(n)LOG(`조리원 ${w.name} — 점심 뒤 식당 바닥 물걸레질 (식당·주방은 위생구역이라 조리원이 직접), "미끄럼 주의" 표지는 마를 때까지 둠`,'food');
 }finally{gEnd(w);w.mopHand=null;crowdEx(w,false);KG.remove(mh);const i=MOPPERS.indexOf(w);if(i>=0)MOPPERS.splice(i,1);wets.forEach(x=>{x.keepSigns=false;if(x.till>NOW()+7)wetDry(x,7)})}}
function auntyMopStep(){if(AMOP.day===G.day||G.t<tm(13,50)||G.t>tm(14,40)||dishStop())return;const cs=cookers();if(!cs.length)return;const w=cs[G.day%cs.length];
 if(!w.root.visible||w.override||w._hid||w.dead||w._lunchSt||w.cur==='SitDown')return;if(w._L&&w._L.g)w._L.g=null;/* 하던 손짓(행주·설거지)은 끊고 */AMOP.day=G.day;AMOP.w=w;w.override=(function*(){yield* auntyMop(w)})()}
// ================= 매 프레임 =================
let last=performance.now();
function loop(){requestAnimationFrame(loop);const now=performance.now();const rdt=Math.min(.05,(now-last)/1000);last=now;const dt=G.dt||0;
 try{kitchenStep(dt,rdt)}catch(e){if(!loop.e1){loop.e1=1;console.warn('kitchen',e)}}
 try{cleanersStep(dt);wetStep(dt);heldStep();mopStep()}catch(e){if(!loop.e2){loop.e2=1;console.warn('cleaners',e)}}
 try{truckStep(dt)}catch(e){if(!loop.e3){loop.e3=1;console.warn('truck',e)}}
 try{traysStep(dt);dishStep();auntyMopStep();dinerPPE()}catch(e){if(!loop.e4){loop.e4=1;console.warn('trays',e)}}
 try{stepParticles(dt)}catch(e){}
 DRV.root.visible=DRV.root.visible&&tkG.visible}
requestAnimationFrame(loop);

// ================= 화면(HUD 있으면) =================
function status(){const c0=CLN[0],c1=CLN[1];const tn={tM:'남자 화장실',tF:'여자 화장실',tM2:'남자 화장실 점검',tF2:'여자 화장실 점검',cor1:'복도 물걸레',cor2:'복도 물걸레',cor3:'복도 물걸레',acor2:'복도 물걸레',rbin:'쓰레기 수거',cafe:'식당 바닥',lunch:'점심',stow:'정리',off:'사무동 쓰레기',off2:'사무동 쓰레기',sweep:'보행로 비질',ash:'흡연장',idle:'대기'};
 const st=c=>c.root.visible?(tn[c.task]||(/^t\d/.test(c.task||'')?'화장실 청소':c.task==='acor'?'복도 물걸레':'이동')):'퇴근';const tk={away:TK.day===G.day?'납품 끝':'08:30 예정',coming:'오는 중',parked:'하역 중',inspect:'검수 중',carry:'반입 중',leaving:'출발'}[TK.state];
 return [`청소 ${c0.name}: ${st(c0)}`,`청소 ${c1.name}: ${st(c1)}`,`식자재 트럭: ${tk}`,`화장지 부족 칸: ${Object.values(PAPER).reduce((n,a)=>n+a.filter(v=>v<.3).length,0)}`]}
{let tries=0;const iv=setInterval(()=>{tries++;const H=window.HUD;if(H&&typeof H.panel==='function'){clearInterval(iv);try{H.panel('kitchen',{title:'청소·식당',render:()=>status().join('\n'),badge:()=>TK.state!=='away'?'트럭':''})}catch(e){}}if(tries>60)clearInterval(iv)},1000)}

// ================= 저장 =================
function saveGet(){return{day:G.day,tkDay:TK.day,deliv:TK.delivered,paper:PAPER,bins:BINS.map(b=>Math.round(b.lv*100)/100),done:CLN.map(c=>c.done),dk:CLN.map(()=>G.day),served,trayN,slopLv,tray:{cart:CART.n,shelf:SH.n,rack:DW.rackN,drain:DW.drainN+DW.carryA+DW.carryB,ute:SH.ute,slop:SH.slop,fb:FB.bins.map(b=>Math.round(b.kg*10)/10)}}}
function saveSet(d){if(!d||typeof d!=='object')return;try{if(d.tray&&typeof d.tray==='object'){const T=d.tray,nn=v=>Math.max(0,Math.min(TRAY_TOT,v|0));const sh=nn(T.shelf),dr=nn((T.rack|0)+(T.drain|0));CART.n=Math.max(0,TRAY_TOT-sh-dr);SH.n=sh;DW.drainN=Math.min(DW.drain.length,dr);CART.n+=dr-DW.drainN;DW.rackN=0;SH.ute=nn(T.ute);SH.slop=Math.max(0,Math.min(1.2,+T.slop||0));if(Array.isArray(T.fb))T.fb.forEach((v,i)=>{if(FB.bins[i]&&typeof v==='number')FB.bins[i].kg=Math.max(0,Math.min(200,v))})}if(d.paper&&typeof d.paper==='object'){for(const k in d.paper)if(Array.isArray(d.paper[k]))PAPER[k]=d.paper[k].map(v=>typeof v==='number'?v:1)}
 if(Array.isArray(d.bins))d.bins.forEach((v,i)=>{if(BINS[i]&&typeof v==='number')BINS[i].lv=v});TK.delivered=d.deliv|0;
 if(d.day===G.day){TK.day=d.tkDay;if(Array.isArray(d.done))d.done.forEach((o,i)=>{if(CLN[i]&&o&&typeof o==='object')Object.assign(CLN[i].done,o)});served=d.served|0;trayN=d.trayN|0;slopLv=+d.slopLv||0;lunchDay=G.day}}catch(e){console.warn('kitchen load',e)}}
{let reg=false;const tryReg=()=>{if(reg)return true;const SV=window.SAVE;if(SV&&typeof SV.register==='function'){reg=true;try{SV.register('kitchen',saveGet,saveSet)}catch(e){}return true}return false};if(!tryReg()){const iv=setInterval(()=>{if(tryReg())clearInterval(iv)},1000)}}

placeStations(true);setInterval(()=>{try{placeStations()}catch(e){console.warn('kitchen place',e)}},1500);
window.__kitchen={CART,SH,DW,FB,DISH,AMOP,TRAYCOUNT,MENU:S.MENU,IN_USE,EMn:()=>EM.filter(e=>e.on()).length+'/'+EM.length+' p:'+PV.filter(p=>p.on).length,KF,INSP,CART_HOME,CLN,TK,WET,BINS,PAPER,PANS,status,force:{slip:()=>{const p=W.find(w=>w.root.visible&&!w.override&&!w.dead);const w=WET[0]||{by:CLN[0]};if(p){w.slipped=true;slip(p,w,true);return p.name}},truck:()=>{TK.day=-1},job:(i,k)=>{const c=CLN[i];if(c)c.done[k]=0}},dbg:()=>({c:CLN.map(c=>c.name+':'+(c.task||'-')+'@'+c.root.position.x.toFixed(1)+','+c.root.position.z.toFixed(1)+(c.root.visible?'':'(x)')+' cart:'+c.cartAt),tk:TK.state+' '+tkG.position.x.toFixed(1)+','+tkG.position.z.toFixed(1),wet:WET.length,served,trayN})};
}
})();
