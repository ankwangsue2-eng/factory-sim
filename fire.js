// 소방시설 + 화재 사고 (fire.js) — index.html 본 스크립트, minor.js 다음에 불러옴
(function(){const S=window.SIM;if(!S)return;const {V,THREE}=S;const G=S.G,scene=S.scene;
const $=id=>document.getElementById(id);const PI=Math.PI;
const rnd=(a,b)=>a+Math.random()*(b-a);
function tex(w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const B=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
function plane(t,w,h,x,y,z,ry,p,basic=true){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({map:t,transparent:true}):new THREE.MeshStandardMaterial({map:t,roughness:.8}));m.position.set(x,y,z);m.rotation.y=ry||0;(p||scene).add(m);return m}

// ================= A) 소방시설 =================
const RED='#c62828';
// --- 옥내소화전함 + 발신기(비상벨·표시등) ---
const HYD=[],BTN=[];
function hydrant(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
 S.box(.85,1.25,.24,RED,0,1.05,0,g);S.box(.74,1.12,.02,'#3a1414',0,1.05,.115,g);
 const reel=new THREE.Mesh(new THREE.TorusGeometry(.27,.075,8,18),S.M('#efe6d2'));reel.position.set(0,1.12,.05);g.add(reel);S.cyl(.05,.12,'#b08d2a',.3,.62,.06,g).rotation.x=PI/2;
 const pv=new THREE.Group();pv.position.set(-.425,0,.13);g.add(pv);S.box(.85,1.25,.03,'#d32f2f',.425,1.05,0,pv);
 const lt=tex(256,96,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle=RED;c.font='900 60px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('소화전',W/2,H/2+3)});
 plane(lt,.62,.23,.425,1.35,.017,0,pv);S.box(.3,.3,.01,'#ffcdd2',.425,.85,.017,pv);
 const tl=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshStandardMaterial({color:'#ff3030',emissive:'#ff0000',emissiveIntensity:.8}));tl.position.set(0,1.82,.06);g.add(tl);
 // 발신기(비상벨·표시등)
 const bx=.78;S.box(.34,.44,.12,RED,bx,1.42,0,g);const bt=S.cyl(.07,.04,'#f5f5f5',bx,1.40,.07,g);bt.rotation.x=PI/2;
 const bell=S.cyl(.13,.07,'#d4a017',bx,1.86,.05,g,S.METAL('#d4a017'));bell.rotation.x=PI/2;
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),new THREE.MeshStandardMaterial({color:'#ff4040',emissive:'#ff0000',emissiveIntensity:.5}));lamp.position.set(bx,1.69,.05);g.add(lamp);
 const bl=tex(256,80,(c,W,H)=>{c.fillStyle=RED;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 52px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('발신기',W/2,H/2+3)});plane(bl,.32,.1,bx,1.57,.061,0,g);
 g.updateMatrixWorld(true);const wp=v=>g.localToWorld(v);
 const h={g,door:pv,reel,out:wp(V(0,1.0,.2)),pos:wp(V(0,1.05,0)),stand:wp(V(-.1,0,1.0)).setY(0)};HYD.push(h);
 BTN.push({bell,lamp,pos:wp(V(bx,1.4,0)),stand:wp(V(bx,0,.95)).setY(0)});return h}
hydrant(5,-22.68,0);hydrant(-32.68,-3.5,PI/2);hydrant(-14,22.62,PI);

// --- 소화기(기존 8개를 찾아 연결) ---
const EXT=[[-24,-22.3,0],[0,-22.3,0],[24,-22.3,0],[-32.2,-6,1],[-32.2,8,1],[6,22.3,2],[-10,22.3,2],[30,22.3,2],[-21,-3.5,2],[29,-13.5,2],[-19,17,0],[14.62,4,3],[26.78,4,1],[-1,-4,2],[-9.3,-21.6,0],[-17.3,-4,1],[-20,13.1,0]].map(([x,z,s])=>{
 const g=scene.children.find(o=>o.isGroup&&Math.abs(o.position.x-x)<.05&&Math.abs(o.position.z-z)<.05&&o.position.y===0)||null;
 const n=s===0?V(0,0,1):s===1?V(1,0,0):s===3?V(-1,0,0):V(0,0,-1);let body=null;
 if(g){body=new THREE.Group();g.add(body);g.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry').forEach(o=>body.attach(o))}
 const e={g,body,p:V(x,0,z),stand:V(x+n.x*.95,0,z+n.z*.95),taken:false,used:false};if(body)body.userData.ext=e;return e});
function homeExt(e){if(!e.body)return;if(e.body.parent&&e.body.parent!==e.g&&e.body.parent.isObject3D){const w=[...S.W,...S.extras].find(o=>o.carry===e.body);if(w)w.carry=null}e.g.add(e.body);e.body.position.set(0,0,0);e.body.rotation.set(0,0,0);e.body.visible=true}
function mkExt(){const g=new THREE.Group();S.cyl(.1,.44,RED,0,0,0,g);S.cyl(.04,.08,'#222',0,.26,0,g);const n=S.cyl(.025,.32,'#111',0,.2,.14,g);n.rotation.x=1.2;S.box(.12,.03,.05,'#222',0,.31,-.04,g);g.position.y=-.1;return g}
function mkNozzle(){const g=new THREE.Group();const c=S.cyl(.045,.38,'#b08d2a',0,0,.05,g,S.METAL('#b08d2a'));c.rotation.x=PI/2;return g}

// --- 감지기·스프링클러 배관/헤드 ---
const PY=8.45;
{const pm=S.M('#c62828');const a=S.cyl(.07,64.4,0,0,PY,-22.15,scene,pm);a.rotation.z=PI/2;a.castShadow=false;const b=S.cyl(.07,44,0,-32.15,PY,0,scene,pm);b.rotation.x=PI/2;b.castShadow=false;
 const heads=[],dets=[],hang=[];// 가지관: 북쪽 주관(z -22.15)에서 남쪽 벽 앞(z 21.9)까지 공장 전체, 끝은 마개. 4m마다 행거(천장 고정 막대)
 const BZ0=-22.15,BZ1=21.9;for(let x=-28;x<=28;x+=8){const br=S.cyl(.02,BZ1-BZ0,0,x,PY,(BZ0+BZ1)/2,scene,S.M('#8e1c1c'));br.rotation.x=PI/2;br.castShadow=false;br.receiveShadow=false;
  const cap=S.cyl(.03,.06,0,x,PY,BZ1,scene,S.M('#8e1c1c'));cap.rotation.x=PI/2;cap.castShadow=false;
  for(let z=-20;z<=20;z+=4)heads.push(V(x,PY-.1,z));for(const z of [-18,-10,-2,6,14])dets.push(V(x+2,PY-.06,z));for(let z=-18;z<=20;z+=4)hang.push(V(x,PY+.27,z+.5))}
 {const hgm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.008,.008,.5,4),S.M('#777'),hang.length);hang.forEach((p,i)=>hgm.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z)));hgm.castShadow=false;scene.add(hgm)}
 const hm=new THREE.InstancedMesh(new THREE.ConeGeometry(.08,.1,6),S.METAL('#b0b0b0'),heads.length);heads.forEach((p,i)=>{hm.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z))});scene.add(hm);
 const dm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.15,.17,.07,12),S.M('#f5f5f5'),dets.length);dets.forEach((p,i)=>{dm.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z))});scene.add(dm);
 // 감지기 지지 브래킷(배관에 붙임)
 dets.forEach(p=>{S.box(2,.03,.03,'#9e9e9e',p.x-1,PY,p.z).castShadow=false});
 var HEADS=heads}

// --- 유도등 ---
function exitTex(dir){return tex(256,96,(c,W,H)=>{c.fillStyle='#16a34a';c.fillRect(0,0,W,H);c.strokeStyle='#fff';c.fillStyle='#fff';c.lineCap='round';c.lineWidth=7;
 const man=(x,f)=>{c.beginPath();c.arc(x,24,8,0,7);c.fill();c.beginPath();c.moveTo(x-3*f,34);c.lineTo(x-8*f,60);c.moveTo(x-8*f,60);c.lineTo(x+6*f,74);c.moveTo(x-8*f,60);c.lineTo(x-22*f,80);c.moveTo(x-3*f,40);c.lineTo(x+12*f,50);c.moveTo(x-3*f,40);c.lineTo(x-18*f,46);c.stroke()};
 if(dir==='N'){c.lineWidth=5;c.strokeRect(150,10,70,78);man(110,-1)}else{
  const f=dir==='L'?-1:1;man(dir==='L'?190:66,f);c.beginPath();const ax=dir==='L'?40:216;if(dir==='U'){c.moveTo(150,80);c.lineTo(150,30);c.stroke();c.beginPath();c.moveTo(130,40);c.lineTo(150,14);c.lineTo(170,40);c.fill()}
  else{c.moveTo(128,48);c.lineTo(ax-f*14,48);c.stroke();c.beginPath();c.moveTo(ax,48);c.lineTo(ax-f*26,26);c.lineTo(ax-f*26,70);c.fill()}}})}
function exitSign(x,y,z,ry,dir){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);S.box(.95,.4,.08,'#e8e8e8',0,0,-.04,g);plane(exitTex(dir),.88,.33,0,0,.005,0,g);return g}
exitSign(-1.05,2.55,21.95,PI,'N');// 정문 유도등: 정문 옆 크레인 주행 기둥(x -1.05, z 22.0~22.5) 북쪽 면 — 옛 경광등 기둥이 없어져 공중에 떠 있던 것 옮김
S.cyl(.05,3,'#9e9e9e',16.1,1.5,22.85);exitSign(16.1,3.05,22.62,PI,'L');
[-12,-1,10].forEach(z=>exitSign(-32.25,2.7,z,PI/2,'L'));
exitSign(1.2,2.6,3.2,0,'R');
// --- 피난안내도 (휴게실 동쪽 벽) ---
plane(tex(320,250,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#16a34a';c.fillRect(0,0,W,40);c.fillStyle='#fff';c.font='900 28px sans-serif';c.textAlign='center';c.fillText('피난안내도',W/2,30);
 c.strokeStyle='#333';c.lineWidth=5;c.beginPath();c.moveTo(130,215);c.lineTo(30,215);c.lineTo(30,60);c.lineTo(290,60);c.lineTo(290,215);c.lineTo(250,215);c.moveTo(220,215);c.lineTo(190,215);c.moveTo(130,215);c.stroke();
 c.fillStyle='#bdbdbd';c.fillRect(40,170,60,30);c.fillStyle='#e53935';c.beginPath();c.arc(105,180,9,0,7);c.fill();c.font='800 16px sans-serif';c.fillText('현위치',105,165);
 c.strokeStyle='#16a34a';c.fillStyle='#16a34a';c.lineWidth=6;c.beginPath();c.moveTo(115,190);c.lineTo(160,205);c.lineTo(160,240);c.stroke();c.beginPath();c.moveTo(150,232);c.lineTo(160,248);c.lineTo(170,232);c.fill();
 c.fillStyle='#16a34a';c.font='800 15px sans-serif';c.fillText('출입구',160,232-40+0);c.fillText('입출고장',235,232-40)}),.95,.75,-18.96,1.7,15,PI/2,scene,false);
// --- 대피 집결지 ---
{const t=tex(512,512,(c,W,H)=>{c.fillStyle='rgba(46,125,50,.88)';c.fillRect(0,0,W,H);c.strokeStyle='#fff';c.lineWidth=18;c.strokeRect(14,14,W-28,H-28);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 120px sans-serif';c.fillText('집결지',W/2,H/2-40);c.font='800 52px sans-serif';c.fillText('대피 장소',W/2,H/2+70)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.set(-PI/2,0,Math.atan2(46,52));m.position.set(-58.5,.09,16.5);/* 바닥 집결지 표시 제거(광수 요청) — 표지판만 남김 */
 S.cyl(.06,2.4,'#9e9e9e',-55.8,1.2,14.6);const s=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.62),new THREE.MeshBasicMaterial({map:tex(320,116,(c,W,H)=>{c.fillStyle='#2e7d32';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 64px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('집결지',W/2,H/2+3)}),side:THREE.DoubleSide}));s.position.set(-55.8,2.6,14.6);s.rotation.y=PI/2;scene.add(s)}
const ASM=V(-58.5,0,16.5),BOSS_SPOT=V(-58.5,0,13.9);/* 2026-12-10 집결지: 서쪽 잔디(복지관에서 19 m, 진입로에서 5 m, 차길 아님) — 옛 (-11,38.5)는 복지관 검수 통로·분리수거 칸 옆 */const EXITS=[V(0,0,25),V(14.4,0,25)];/* 둘째 비상구: 도크(지게차 길) 대신 옆 보행자 출입문 */

// ================= 입자 =================
const VS=`attribute float size;attribute float alpha;attribute vec3 col;varying float vA;varying vec3 vC;uniform float uS;
void main(){vA=alpha;vC=col;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=max(1.,size*uS*projectionMatrix[1][1]);}`;
const FS=`varying float vA;varying vec3 vC;uniform float uSoft;void main(){float d=length(gl_PointCoord-.5)*2.;float a=vA*(1.-smoothstep(uSoft,1.,d));if(a<.01)discard;gl_FragColor=vec4(vC,a);}`;
const POOLS=[];
function Pool(n,add,soft){const pos=new Float32Array(n*3),col=new Float32Array(n*3),al=new Float32Array(n),sz=new Float32Array(n);const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('col',new THREE.BufferAttribute(col,3));geo.setAttribute('alpha',new THREE.BufferAttribute(al,1));geo.setAttribute('size',new THREE.BufferAttribute(sz,1));
 const mat=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{uS:{value:400},uSoft:{value:soft}},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
 const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=add?4:3;scene.add(pts);
 const P=[];for(let i=0;i<n;i++)P.push({on:false,i});const pl={n,pos,col,al,sz,geo,mat,P,cur:0,live:0};POOLS.push(pl);return pl}
const C=new THREE.Color(),C2=new THREE.Color();
function emit(pl,o){for(let k=0;k<pl.n;k++){const q=pl.P[pl.cur];pl.cur=(pl.cur+1)%pl.n;if(q.on)continue;q.on=true;q.x=o.p.x;q.y=o.p.y;q.z=o.p.z;q.vx=o.v.x;q.vy=o.v.y;q.vz=o.v.z;q.t=0;q.m=o.life;q.s0=o.s0;q.s1=o.s1;q.a0=o.a0;q.a1=o.a1;q.c0=o.c0;q.c1=o.c1;q.g=o.g||0;q.dr=o.dr||0;q.ceil=o.ceil||99;q.fin=o.fin||0;q.floor=o.floor;return q}return null}
function stepPool(pl,dt){let live=0;for(const q of pl.P){const i=q.i;if(!q.on){pl.al[i]=0;continue}q.t+=dt;if(q.t>=q.m||(q.floor&&q.y<.2)){q.on=false;pl.al[i]=0;continue}live++;
  const k=q.t/q.m;q.vy-=q.g*dt;const d=Math.max(0,1-q.dr*dt);q.vx*=d;q.vy*=d;q.vz*=d;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
  if(q.y>q.ceil){q.y=q.ceil;q.vy=0;q.vx*=1+dt*.6;q.vz*=1+dt*.6}
  pl.pos[i*3]=q.x;pl.pos[i*3+1]=q.y;pl.pos[i*3+2]=q.z;pl.sz[i]=q.s0+(q.s1-q.s0)*k;
  const fi=Math.min(1,k/(q.fin||.12)),fo=Math.min(1,(1-k)/.18);pl.al[i]=(q.a0+(q.a1-q.a0)*k)*fi*fo;C.set(q.c0).lerp(C2.set(q.c1),k);pl.col[i*3]=C.r;pl.col[i*3+1]=C.g;pl.col[i*3+2]=C.b}
 pl.live=live;['position','col','alpha','size'].forEach(a=>pl.geo.attributes[a].needsUpdate=true)}
const FLAME=Pool(55,false,.2),SMOKE=Pool(115,false,.05),SPRAY=Pool(130,false,.3);
const TV=new THREE.Vector3();

// ================= 불꽃 메시·빛 =================
const coneG=new THREE.ConeGeometry(1,1,10,1,true);coneG.translate(0,.5,0);
const FM=['#e83a00','#ff8a00','#ffd23a'].map((c,j)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:[.7,.8,.9][j],depthWrite:false,side:THREE.DoubleSide}));
const fireG=new THREE.Group();fireG.visible=false;scene.add(fireG);
const CL=[0,1,2,3].map(k=>{const g=new THREE.Group();fireG.add(g);const cs=FM.map(m=>{const c=new THREE.Mesh(coneG,m);c.renderOrder=4;g.add(c);return c});return {g,cs}});
const fLight=new THREE.PointLight('#ff8a2a',0,16,1.6);scene.add(fLight);
const aLight=new THREE.PointLight('#ff2a2a',0,120,1.2);aLight.position.set(0,13,0);scene.add(aLight);
const scorch=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:'#141414',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));scorch.rotation.x=-PI/2;scorch.visible=false;scene.add(scorch);

// ================= 소방차 =================
const truck=new THREE.Group();truck.visible=false;scene.add(truck);
{const rm=S.M('#c8161d',{roughness:.35,metalness:.25});S.box(2.5,2.2,6,0,0,1.55,-1.2,truck,rm);S.box(2.5,2.3,2.3,0,0,1.5,3.0,truck,rm);S.box(2.3,.9,.08,'#1f2b38',0,2.05,4.16,truck,S.M('#26394a',{roughness:.1,metalness:.5}));
 S.box(2.54,.25,8.3,'#f5f5f5',0,1.1,-.05,truck);S.box(2.54,.6,4.6,'#9e9e9e',0,1.25,-1.6,truck);
 [[-1.15,-3.2],[1.15,-3.2],[-1.15,-1.8],[1.15,-1.8],[-1.15,2.9],[1.15,2.9]].forEach(([x,z])=>S.cyl(.5,.42,'#111',x,.5,z,truck).rotation.z=PI/2);
 const lad=new THREE.Group();lad.position.set(0,2.85,-1);lad.rotation.x=-.04;truck.add(lad);[-.42,.42].forEach(x=>S.box(.08,.12,7.4,'#cfd8dc',x,0,0,lad,S.METAL('#cfd8dc')));for(let z=-3.5;z<=3.5;z+=.5)S.box(.84,.05,.05,'#cfd8dc',0,0,z,lad,S.METAL('#cfd8dc'));
 S.cyl(.12,.5,'#888',0,2.95,-3.6,truck,S.METAL('#999'));const mon=S.cyl(.07,.7,'#b08d2a',0,3.25,-3.4,truck,S.METAL('#b08d2a'));mon.rotation.x=PI/2.6;
 const lb=[S.box(.9,.2,.35,0,-.5,2.75,3.4,truck,new THREE.MeshStandardMaterial({color:'#f33',emissive:'#f00'})),S.box(.9,.2,.35,0,.5,2.75,3.4,truck,new THREE.MeshStandardMaterial({color:'#f33',emissive:'#f00'}))];truck.userData.lb=lb;
 const tl=tex(512,160,(c,W,H)=>{c.fillStyle='#c8161d';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 96px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('119 소방',W/2,H/2+4)});
 plane(tl,2.6,.8,1.27,2.0,-1.4,PI/2,truck);plane(tl,2.6,.8,-1.27,2.0,-1.4,-PI/2,truck)}
function* drive(g,pts,sp){for(const p of pts){while(true){TV.copy(p).sub(g.position);TV.y=0;const L=TV.length();if(L<.15)break;const want=Math.atan2(TV.x,TV.z);const df=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y));g.rotation.y+=df*Math.min(1,G.dt*3.5);g.position.addScaledVector(TV,Math.min(L,sp*G.dt)/L);yield}}}

// ================= 화재 종류 =================
const KINDS={
 scrap:{where:'프레스 라인 스크랩함',cause:'스크랩함 안 기름 묻은 걸레에 불티',early:.65,grow:.014,grow2:.035,max:1.4,spr:1.0,start:.28,
   base:()=>V(-18.5,.95,-21),spread:.45},
 wrap:{where:'포장 구역 랩 더미',cause:'랩 더미 옆 전선 과열 — 비닐에 불 붙음',early:.25,grow:.03,grow2:.06,max:3,spr:.9,start:.3,base:()=>V(12.4,.35,-7),spread:.6,prop:'wrap'},
 panel:{where:'분전반',cause:'분전반 합선 — 스파크 후 불꽃',early:.55,grow:.016,grow2:.04,max:1.5,spr:1.0,start:.25,elec:true,base:null,spread:.25,sparks:true},
 forklift:{where:'지게차',cause:'LPG 지게차 연료 호스 이음부 가스 누출 — 뜨거운 엔진·배기관에 닿아 차체 뒤쪽 LPG 용기 옆에서 불꽃',early:.4,grow:.022,grow2:.05,max:2,spr:1.0,start:.28,spread:.4,base:()=>S.fk.localToWorld(V(0,1.1,-1.0))},
 weld:{where:'뒷벽 배관 보수 구역',cause:'배관 용접 보수 중 불티가 골판지 더미에 튐(화재감시자 없음)',early:.65,grow:.015,grow2:.04,max:1.5,spr:1.0,start:.25,base:()=>V(-5.4,.55,-21.2),spread:.4,prop:'weld',sparks:true}};
const KLIST=Object.keys(KINDS);
const inB=(x,z)=>x>-32.2&&x<32.2&&z>-22.2&&z<22.2;const inBase=(x,z)=>x>-33&&x<33&&z>-23&&z<23;

// ================= 상태 =================
let F=null;const PAR=[],LATER=[],busy=new Map(),TAGS=[],HOSES=[],HELM=[];
const later=(s,fn)=>LATER.push({s,fn});
function save(w){if(busy.has(w))return busy.get(w);const st={pos:w.root.position.clone(),ry:w.root.rotation.y,carry:null};
 if(w.carry){const o=w.carry;st.carry=o;st.cp=o.position.clone();st.cr=o.rotation.clone();w.root.remove(o);w.carry=null}busy.set(w,st);return st}
function take(w,gen){if(w.override&&!busy.has(w)){try{w.override.return()}catch(e){}}save(w);w.exempt=true;w.override=gen}
function restoreCarry(w,st){if(st.carry&&!w.carry){w.root.add(st.carry);st.carry.position.copy(st.cp);st.carry.rotation.copy(st.cr);w.carry=st.carry}st.carry=null}
function release(w){const st=busy.get(w);if(st)restoreCarry(w,st);busy.delete(w);w.override=null;w.exempt=false;w.replan=true;S.play(w,'Idle')}
function dropMine(w){const c=w.carry;if(!c||!(c.userData.fire||c.userData.ext))return;const fy=w.root.position.y>2?S.MZ+.25:.15;
 const o=S.dropItem(w,w.root.position.clone().setY(c.userData.ext?fy-.15:fy+.05).addScaledVector(V(Math.sin(w.root.rotation.y),0,Math.cos(w.root.rotation.y)),.55));if(o&&!o.userData.ext&&F)F.junk.push(o)}
function hold(){return (function*(){while(true)yield})()}
function tag(w,txt,col,sec){const t=S.floatTag(txt,col);t.scale.set(2.6,.65,1);scene.add(t);TAGS.push({t,w,s:sec})}

function spot(c,r,from,taken){const inside=inBase(c.x,c.z);let best=null,bd=1e9;
 for(let k=0;k<24;k++){const a=k/24*PI*2;const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(inside!==inB(x,z))continue;const [i,j]=S.cell(x,z);if(!S.free(S.gridP,i,j))continue;
  let d=Math.hypot(x-from.x,z-from.z);if(taken)for(const t of taken)if(Math.hypot(t.x-x,t.z-z)<1.3)d+=60;if(d<bd){bd=d;best=V(x,0,z)}}
 const v=best||S.freeV(V(c.x,0,c.z+(inside&&c.z>20?-r:r)));if(taken)taken.push(v);return v}
const isOff=w=>!!w.car&&S.extras.includes(w);
function pick(base,ex,allowCarry){let b=null,bd=1e9;for(const w of [...S.W,...S.extras.filter(isOff)]){if(ex.includes(w)||busy.has(w)||!w.root.visible||w.dead||w.role==='지게차 운전'||w.override)continue;if(isOff(w)?!inB(w.root.position.x,w.root.position.z):w.state!=='work')continue;if(w.carry&&!allowCarry)continue;
  const d=w.root.position.distanceTo(base)+(w.root.position.y>2?14:0);if(d<bd){bd=d;b=w}}return b}
const pickW=(base,ex)=>pick(base,ex,false)||pick(base,ex,true);
function pickExt(w){if(window.FIREOPEN&&FIREOPEN.pickExt){const e=FIREOPEN.pickExt(w,EXT,F.base);if(e)return e}/* 실제 걸음 거리로(fireopen.js) */let b=null,bd=1e9;for(const e of EXT){if(e.taken||e.used||!e.body||e.body.parent!==e.g)continue;const df=e.stand.distanceTo(F.base);if(df<1.6)continue;const d=e.stand.distanceTo(w.root.position)+df*.7;if(d<bd){bd=d;b=e}}return b}
const nearest=(arr,p,k='stand')=>arr.reduce((a,b)=>b[k].distanceTo(p)<a[k].distanceTo(p)?b:a);

function alarmOn(src){if(!F)return;if(!F.alarm){F.alarm=true;const al=$('al');if(al){al.style.display='block';al.textContent='화재 발생 · 비상벨 울림'}}
 if(src==='btn')S.log('발신기 버튼 누름 — 비상벨 울림','bad');else S.log(F.btn?'화재감지기도 작동 — 수신기에 화재 표시':'화재감지기 작동 — 비상벨 울림','bad');if(src==='btn')F.btn=true}

// ================= 사람 행동 =================
function* discGen(w,F){const sp=spot(F.base,3.6,w.root.position);yield* S.walk(w,sp,true);S.lookAtP(w,F.base);S.play(w,'Idle');
 tag(w,'불이야!','#e65100',3);S.log(`${w.name}(${w.role}) 발견 — "불이야!" (${F.T.where})`,'bad');F.found=true;S.setSpeed(1);yield* S.sleep(1.4);
 const b=nearest(BTN,w.root.position);yield* S.walk(w,b.stand,true);S.lookAtP(w,b.pos);S.replay(w,'PickUp');yield* S.sleep(.7);alarmOn('btn');yield* S.sleep(.6);S.play(w,'Idle');
 if(F.phase==='ext'&&!F.out){const ex=pickExt(w);if(ex){ex.taken=true;yield* extGen(w,F,ex);return}}
 while(true)yield}
function* extGen(w,F,ex){yield* S.walk(w,ex.stand,true);S.lookAtP(w,ex.p);S.replay(w,'PickUp');yield* S.sleep(.6);
 ex.used=true;let o=ex.body;if(!o){o=mkExt();o.userData.fire=true;S.holdItem(w,o);o.position.y-=.12}else{S.holdItem(w,o);o.position.set(0,.47,.4)}yield* S.sleep(.3);
 if(F.out||F.phase!=='ext'){S.play(w,'Idle');while(true)yield}
 const sp=spot(F.base,2.5,w.root.position,F.spots);yield* S.walk(w,sp,true);S.lookAtP(w,F.base);S.play(w,'Idle');
 const nz={w,k:'powder'};F.noz.push(nz);F.extN++;let t=0;
 while(!F.out&&(t<9||F.outcome==='early')&&F.phase==='ext'){S.lookAtP(w,F.base);t+=G.dt;yield}
 F.noz.splice(F.noz.indexOf(nz),1);F.extDone++;S.play(w,'Idle');while(true)yield}
function* hydGen(w,F,h){dropMine(w);yield* S.walk(w,h.stand,true);S.lookAtP(w,h.pos);S.replay(w,'PickUp');
 for(let t=0;t<1;t+=G.dt/.7){h.door.rotation.y=-1.9*t;yield}h.door.rotation.y=-1.9;S.log('옥내소화전함 열고 호스 전개','bad');
 const nzO=mkNozzle();nzO.userData.fire=true;S.holdItem(w,nzO);const hs=mkHose(h.out,w);F.hoses.push(hs);
 const sp=spot(F.base,4.2,w.root.position,F.spots);yield* S.walk(w,sp,true);S.lookAtP(w,F.base);S.play(w,'Idle');
 const nz={w,k:'water'};F.noz.push(nz);F.hoseOn=true;while(!F.out&&F.phase==='hyd'){S.lookAtP(w,F.base);yield}
 const i=F.noz.indexOf(nz);if(i>=0)F.noz.splice(i,1);while(true)yield}
function* valveGen(w,F,h){dropMine(w);yield* S.walk(w,h.stand.clone().add(V(Math.random()-.5,0,Math.random()-.5).multiplyScalar(.8)),true);S.lookAtP(w,h.pos);yield* S.sleep(2.5);S.replay(w,'PickUp');S.log(`${w.name} — 소화전 앵글밸브 개방, 가압펌프 기동 확인`);yield* S.sleep(.8);S.play(w,'Idle');while(true)yield}
function* evacGen(w,F,slot,isBoss){dropMine(w);const p=w.root.position;
 const ex=EXITS.reduce((a,b)=>{const s=e=>e.distanceTo(p)+(F.base.distanceTo(e)<7?80:0);return s(b)<s(a)?b:a});
 if(inB(p.x,p.z)||p.y>2)yield* S.walk(w,ex.clone(),true);yield* S.walk(w,slot,true);
 if(isBoss){w.root.rotation.y=0}else S.lookAtP(w,BOSS_SPOT);S.play(w,'Idle');w._arr=true;while(true)yield}
function* backGen(w){const st=busy.get(w);if(st){yield* S.walk(w,st.pos.clone().setY(st.pos.y>2?st.pos.y:0));w.root.rotation.y=st.ry;restoreCarry(w,st)}S.play(w,'Idle');w._back=true;while(true)yield}
function* homeGen(w){yield* S.walk(w,isOff(w)?w.car.clone():S.busStop);w.root.visible=false;if(!isOff(w))w.state='home';w._back=true;w.exempt=false}
function* ffGen(m,F,i){const x=i?2.3:-2.3;m.root.visible=true;m.root.position.set(x,.15,30);m.exempt=true;m.root.rotation.y=PI;
 const hm=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8,0,PI*2,0,PI/2),S.M('#f9d71c',{roughness:.4}));hm.visible=m.role!=='소방대원';scene.add(hm);HELM.push({m,hm});
 const nzO=mkNozzle();S.holdItem(m,nzO);const hs=mkHose(V(i?1.3:-1.3,1,31),m,'#d9cfb8');F.hoses.push(hs);
 const sp=spot(F.base,5,m.root.position,F.spots);yield* S.walk(m,sp,true);S.lookAtP(m,F.base);S.play(m,'Idle');
 const nz={w:m,k:'water',big:true};F.noz.push(nz);F.ffOn++;while(!F.out){S.lookAtP(m,F.base);yield}const k=F.noz.indexOf(nz);if(k>=0)F.noz.splice(k,1);
 yield* S.until(()=>F.ffBack);hs.dead=true;m.carry&&m.root.remove(m.carry);m.carry=null;yield* S.walk(m,V(x,0,30));m.root.visible=false;m.root.position.set(0,-50,0);
 const h=HELM.findIndex(o=>o.m===m);if(h>=0){scene.remove(HELM[h].hm);HELM.splice(h,1)}m.exempt=false;m.override=null}

// --- 호스 ---
function mkHose(start,w,col){const h={pts:[start.clone()],w,mesh:null,mat:S.M(col||'#efe6d2',{roughness:.7}),dead:false,last:null};HOSES.push(h);return h}
function updHose(h){if(h.dead){if(h.mesh){scene.remove(h.mesh);h.mesh.geometry.dispose();h.mesh=null}return false}if(!h.w)return true;const w=h.w;const p=w.root.position;
 const g=V(p.x,(p.y>2?p.y:0)+.2,p.z);const lp=h.pts[h.pts.length-1];if(lp.distanceTo(g)>.9&&h.pts.length<60)h.pts.push(g.clone());
 const hand=w.root.localToWorld(V(0,.95,.45));if(h.last&&h.last.distanceTo(hand)<.01)return true;h.last=hand.clone();
 const arr=h.pts.length===1?[h.pts[0],h.pts[0].clone().lerp(hand,.5).setY(.25),hand]:[...h.pts,g.clone().lerp(hand,.35).setY(.25),hand];
 const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arr),Math.min(120,arr.length*5),.05,5,false);if(h.mesh){h.mesh.geometry.dispose();h.mesh.geometry=geo}else{h.mesh=new THREE.Mesh(geo,h.mat);h.mesh.castShadow=true;scene.add(h.mesh)}return true}

// --- 소품 ---
function mkProp(kind,base){const g=new THREE.Group();scene.add(g);
 if(kind==='wrap'){for(let i=0;i<5;i++){const c=S.cyl(.14,.5,'#dfe9ec',base.x-.5+(i%3)*.32,.42+(i/3|0)*.29,base.z+(i/3|0)*.1,g,new THREE.MeshStandardMaterial({color:'#dfe9ec',roughness:.3,transparent:true,opacity:.85}));c.rotation.z=PI/2}
  const bl=new THREE.Mesh(new THREE.DodecahedronGeometry(.45,0),new THREE.MeshStandardMaterial({color:'#e8f4f2',transparent:true,opacity:.7,roughness:.3}));bl.position.set(base.x+.5,.45,base.z+.2);bl.scale.y=.6;g.add(bl);S.box(1.2,.15,1.2,'#b98a52',base.x,.23,base.z,g)}
 if(kind==='weld'){S.box(.5,.55,.65,'#1e5aa8',base.x-2.2,.45,base.z-.2,g);S.box(.04,.04,2,'#222',base.x-1.2,.2,base.z,g).rotation.y=1.2;for(let i=0;i<3;i++)S.box(.6,.4,.5,'#c9a06a',base.x+(i%2)*.35-.1,.35+(i/2|0)*.4,base.z+(i%2)*.1,g);
  const ld=S.box(.5,2.6,.08,'#9e9e9e',base.x-1.4,1.45,base.z-.6,g);ld.rotation.x=-.25}
 return g}
function charProp(g){g&&g.traverse(o=>{if(o.isMesh){o.material=S.M('#2a2522');}})}

// ================= 감독(진행) =================
function* director(F){const T=F.T;
 S.log(`${T.where}에서 연기 — ${T.cause}`,'bad');
 yield* S.sleep(2.5);
 const disc=pickW(F.base,[]);if(disc)take(disc,discGen(disc,F));
 yield* S.until(()=>F.found||F.t>14);if(!F.found){F.found=true;S.setSpeed(1)}
 const h1=pickW(F.base,disc?[disc]:[]);if(h1){const ex=pickExt(h1);if(ex){ex.taken=true;take(h1,extGen(h1,F,ex))}else take(h1,hold())}
 yield* S.until(()=>F.extN>0||F.t>50);
 if(F.extN>0){S.log('소화기로 초기 진화 시도'+(T.elec?' (전기화재 — 분말 소화기, 물 사용 금지)':''),'bad');if(F.kind==='forklift')S.log('지게차 운전원 — 시동 끄고 LPG 용기 밸브 잠금(연료 차단), 불붙은 차에서 떨어짐')}
 if(F.outcome==='early'&&F.extN>0){yield* S.until(()=>F.out);yield* success('ext');return}
 yield* S.until(()=>(F.extN>0&&F.extDone>=F.extN)||F.t>70);
 F.grow=T.grow2;S.log('소화기 다 썼지만 불길이 다시 커짐 — 반장 119 신고','bad');F.called=true;deptDispatch(F,(F.opt&&F.opt.level)||'small');
 F.phase='hyd';const h=HYD.reduce((a,b)=>b.stand.distanceTo(F.base)<a.stand.distanceTo(F.base)?b:a);F.hyd=h;
 if(T.elec)S.log('분전반 메인 차단기 내림 — 전원 차단 확인 후 물 사용');
 const users=[...busy.keys()];const hw=users.sort((a,b)=>a.root.position.distanceTo(h.stand)-b.root.position.distanceTo(h.stand))[0]||pickW(h.stand,[]);
 if(hw)take(hw,hydGen(hw,F,h));const vw=users.find(o=>o!==hw)||pickW(h.stand,hw?[hw]:[]);if(vw)take(vw,valveGen(vw,F,h));
 F.t0h=F.t;yield* S.until(()=>F.hoseOn||F.t>F.t0h+40);F.t0h=F.t;if(F.hoseOn)S.log('옥내소화전 방수 시작','bad');
 if(F.outcome==='hydrant'&&F.hoseOn){yield* S.until(()=>F.out);yield* success('hyd');return}
 yield* S.sleep(9);yield* evacuate(F)}

function* success(how){const T=F.T;
 if(how==='ext')S.log(T.elec?'초기 진화 성공 — 분전반 전원 차단·주변 정리, 작업 재개':'초기 진화 성공 — 전원 차단·주변 정리, 작업 재개','flow');
 else S.log('옥내소화전·스프링클러로 진화 성공 — 119에 상황 알리고 확인 점검, 주변 정리 후 작업 재개','flow');
 F.alarm=false;F.spr=false;yield* S.sleep(2.5);
 const used=EXT.filter(e=>e.used).length;if(used)S.log(`사용한 소화기 ${used}대 교체 필요 — 새 소화기 비치 요청`);
 [...busy.keys()].forEach(w=>dropMine(w));F.hoses.forEach(h=>h.w=null);
 [...busy.keys()].forEach(w=>{w.override=backGen(w)});
 yield* S.until(()=>[...busy.keys()].every(w=>w._back)||F.tAll()>60);
 [...busy.keys()].forEach(w=>{w._back=false;release(w)});endFire(false)}

function* evacuate(F){F.phase='evac';F.tEv=F.t;G.stop=true;G.fire=true;S.setSpeed(1);F.alarm=true;const al=$('al');if(al){al.style.display='block';al.textContent='화재 확산 · 전원 대피'}
 S.log('불길이 계속 번짐 — 비상방송 "전원 대피!" 호스 두고 즉시 대피','bad');F.noz.length=0;F.hoses.forEach(h=>h.w=null);
 const drv=S.extras.find(e=>e.role==='지게차 운전');if(drv&&drv.root.visible&&drv.root.parent===S.fk){const was=!!F.drv;if(!was)F.drv={o:drv,p:drv.root.position.clone()};drv.root.position.y=-60;S.log(was?'지게차 운전원도 집결지로 대피':'지게차 운전원 — 지게차 세우고 하차, 대피')}
 {const d2=S.extras.find(e=>e.role==='지게차 운전'&&e.root.parent===S.fk2);if(d2&&d2.root.visible&&!F.drv2){F.drv2={o:d2,p:d2.root.position.clone()};d2.root.position.y=-60;S.log('지게차 2호기 운전원 — 지게차 세우고 하차, 대피')}}/* 2호기(2026-12-10) */
 const ppl=[...S.W.filter(w=>w.root.visible&&!w.dead&&w.state!=='home'&&w.state!=='down'&&w.role!=='지게차 운전'),...S.extras.filter(w=>isOff(w)&&w.root.visible&&!w.dead)];F.ppl=ppl;
 const boss=ppl.find(w=>w.role==='반장');let k=0;const fz=Math.atan2(46,52);
 const lvl=(F.opt&&F.opt.level)||(F.T.max>=2.5?'large':'medium');deptDispatch(F,lvl);
 {const nC=(F.opt&&F.opt.cas!=null)?F.opt.cas:({large:3,medium:1}[lvl]||0);const sevs=nC>=3?['red','yellow','green']:nC===2?['red','yellow']:nC===1?['yellow']:[];
  const cand=ppl.filter(w=>w!==boss&&S.W.includes(w)&&w.root.position.y<2).sort((a,b)=>a.root.position.distanceTo(F.base)-b.root.position.distanceTo(F.base));sevs.forEach((sv,i)=>{const w=cand[i];if(w){w.cas={sev:sv};F.cas.push(w)}})}
 ppl.forEach(w=>{w._arr=false;let slot;if(w===boss)slot=BOSS_SPOT.clone();else{const c=k%5,r=k/5|0;k++;slot=V(ASM.x-2+c,0,ASM.z-1+r*1.1)}take(w,w.cas&&w.cas.sev==='red'?collapseGen(w,F):evacGen(w,F,slot,w===boss))});
 yield* S.until(()=>ppl.every(w=>w._arr||(w.cas&&w.cas.sev==='red'))||F.tAll()>F.tEv+90);
 const here=ppl.filter(w=>w._arr).length+(F.drv?1:0)+(F.drv2?1:0),miss=ppl.filter(w=>!w._arr),down=S.W.filter(w=>w.root.visible&&(w.state==='down'));
 if(boss)S.lookAtP(boss,ASM);
 if(!miss.length&&!down.length)S.log(`반장 인원 점검 — ${here}명 전원 대피 확인`,'flow');
 else S.log(`반장 인원 점검 — ${here}명 확인, ${[...new Set([...miss,...down])].map(w=>w.name).join('·')} 확인 안 됨 → 소방대에 알림`,'bad');
 if(F.cas.length){if(D)F.cas.filter(w=>w.cas.sev==='red').forEach(w=>{if(!D.trapped.includes(w))D.trapped.push(w)});
  F.cas.filter(w=>w.cas.sev!=='red').forEach((w,i)=>{const yl=w.cas.sev==='yellow';S.log(yl?`${w.name} — 집결지에서 연기 흡입으로 기침·숨참 → 동료가 부축해 환자 분류소로`:`${w.name} — 대피하다 손등에 화상 → 환자 분류소에서 찬물로 식히는 중`,'bad');
   const tg=S.freeV(TRIAGE.clone().add(V(-1.4+i*1.5,0,-1.8)));take(w,(function*(){yield* walkT(w,tg);S.lookAtP(w,TRIAGE.clone().add(V(4,0,0)));S.play(w,'Idle');if(yl&&S.RESP&&S.RESP.crouch)S.RESP.crouch(w,true);while(true)yield})())});
  const more=F.cas.filter(w=>w.cas.sev!=='red');if(more.length){S.log(`반장 — 119에 부상자 ${more.length}명 추가 신고, 구급차 요청`,'bad');if(S.EMS)S.EMS.incident(more.map(w=>({w,sev:w.cas.sev,trapped:false})),{T:TRIAGE,where:F.T.where})}}
 const ppl2=ppl.filter(w=>!w.cas);
 yield* S.until(()=>F.out);
 S.log('소방대 진화 완료 — 화재 원인 조사(경찰·소방)','flow');F.alarm=false;F.spr=false;if(al)al.textContent='화재 진화 · 원인 조사 중';
 F.ffBack=true;yield* S.until(()=>!D||D.insideClear||D.phase==='leave'||F.tAll()>F.tEv+420);
 const ret=G.t<15*60&&S.PH()==='작업';
 if(ret){S.log('소방 안전 확인 — 화재 구역 통제, 나머지 구역 작업 재개','flow');ppl2.forEach(w=>{w._back=false;w.override=backGen(w)})}
 else{S.log('오늘 작업 중지 — 화재 구역 통제, 전원 귀가','bad');ppl2.forEach(w=>{w._back=false;w.override=homeGen(w)});G.closedToday=true}
 yield* S.until(()=>ppl2.every(w=>w._back)||F.tAll()>F.tEv+260);
 if(ret){ppl2.forEach(w=>{w._back=false;release(w)});G.stop=false}else{ppl2.forEach(w=>{const st=busy.get(w);if(st&&st.carry){scene.add(st.carry);st.carry.position.copy(st.pos).setY(st.pos.y>2?st.pos.y+.05:.2);st.carry.rotation.set(0,0,0)}busy.delete(w);w.exempt=false;w._back=false})}
 endFire(true)}
function* truckGen(F){yield* S.sleep(5);S.log('119 소방차 출동 — 사이렌 울리며 접근');truck.visible=true;truck.position.set(140,0,50.6);truck.rotation.y=-PI/2;
 yield* drive(truck,[V(5,0,50.6),V(0,0,46.5),V(0,0,30)],12);S.log('소방차 도착 — 소방대원 2명 호스 끌고 진입','bad');
 const ffs=S.extras.filter(e=>e.role==='소방대원'&&!e.root.visible&&!e.override).slice(0,2);ffs.forEach((m,i)=>{m.override=ffGen(m,F,i)});if(!ffs.length)F.cannon=true;
 yield* S.until(()=>F.ffOn>0||F.cannon);}

function endFire(evac){if(!F)return;const f=F;f.active=false;f.out=true;G.fire=false;if(!evac)G.stop=G.stop&&!!G.ev;
 const al=$('al');if(al&&!G.ev)al.style.display='none';
 if(S.F.override===f.fkHold){S.F.override=null;S.F.replan=true}
 if(f.drv){f.drv.o.root.position.copy(f.drv.p);S.replay(f.drv.o,'SitDown')}if(f.drv2){f.drv2.o.root.position.copy(f.drv2.p);S.replay(f.drv2.o,'SitDown')}
 if(f.prop)charProp(f.prop);
 if(f.hyd){const h=f.hyd;PAR.push((function*(){for(let t=0;t<1;t+=G.dt/.8){h.door.rotation.y=-1.9*(1-t);yield}h.door.rotation.y=0})())}
 const junk=f.junk,hoses=f.hoses,prop=f.prop;f.tail=10;
 later(45,()=>{hoses.forEach(h=>h.dead=true);junk.forEach(o=>o.parent&&o.parent.remove(o));if(prop)scene.remove(prop);scorch.visible=false;
   let n=0;EXT.forEach(e=>{if(e.used){e.used=false;n++;homeExt(e)}e.taken=false});if(n)S.log(`사용한 소화기 ${n}대 수거·충전품으로 교체해 제자리 비치 완료`)});
 F=null;FIRE.last=f}

function trigger(kind,opt={}){if(F||G.ev)return false;if(!S.working()&&!opt.force)return false;if(!S.gridP||!S.W.length)return false;
 if(!kind||!KINDS[kind])kind=KLIST[Math.random()*KLIST.length|0];const T=Object.assign({},KINDS[kind]);
 if(kind==='panel'){const x=Math.random()<.5?-12:12;T.base=()=>V(x,1.6,-22.25)}
 const base=T.base();const r=Math.random();
 const outcome=opt.outcome||(r<T.early?'early':Math.random()<.4?'hydrant':'evac');
 F={kind,T,base,outcome,size:T.start,grow:T.grow,rate:0,t:0,phase:'ext',found:false,alarm:false,btn:false,det:false,detAt:rnd(13,17),spr:false,sprOn:false,out:false,active:true,
   noz:[],spots:[],hoses:[],junk:[],extN:0,extDone:0,hoseOn:false,ffOn:0,ffBack:false,t0h:0,tEv:0,tail:0,maxS:T.start,emA:0,emB:0,emC:0,emS:0,prop:null,inside:inBase(base.x,base.z)};
 F.opt=opt;F.cas=[];S.W.forEach(w=>{if(w.cas&&w.cas.done)w.cas=null});if(opt.level==='large'){T.max*=1.6;T.grow2*=1.3}
 const f=F;F.tAll=()=>f.t;F.dir=director(F);
 if(T.prop)F.prop=mkProp(T.prop,base);
 G.fire=true;G.fireDay=G.day;fireG.visible=true;scorch.visible=true;scorch.material.opacity=0;
 // 지게차는 멈춤(불난 동안)
 F.fkHold=(function*(){while(f.active)yield})();if(!S.F.override)S.F.override=F.fkHold;
 if(kind==='forklift'){const drv=S.extras.find(e=>e.role==='지게차 운전');if(drv&&drv.root.parent===S.fk){F.drv={o:drv,p:drv.root.position.clone()};drv.root.position.set(1.7,.15,-.4);S.play(drv,'Idle')}}
 return kind}

// ================= 소방대 출동·현장 활동 (화재 규모별) =================
// 소규모: 펌프차1+구조공작차 / 중규모(대응 1단계): 펌프차2·물탱크차·지휘차 추가 / 대규모(대응 2단계): 펌프차·고가사다리차 추가
// 차량은 하나씩 시차를 두고 도착, 겹치지 않는 자리에 주차. 대원은 하차 → 역할별 행동.
// 호스: 소화전→펌프차 급수, 호스베드→관창(걸어간 길 그대로 바닥에 깔림, 15~20m마다 연결구), 물 들어가면 굵어짐, 진화 뒤 걷으며 감아서 수납.
// 걷기: 자기 소방차가 서 있고 목표나 출발점이 그 차 근처면 차 둘레 통로로(crowd.js CROWD.vehWalk — 차를 가로지르는 길로 차에 끼던 문제)
function* walkT(m,tg,run,max){const ug=m.unit&&m.unit.g;if(ug&&ug.visible&&m.unit.state==='park'&&window.CROWD&&CROWD.vehWalk&&(Math.hypot(tg.x-ug.position.x,tg.z-ug.position.z)<8||Math.hypot(m.root.position.x-ug.position.x,m.root.position.z-ug.position.z)<(ug.userData.len||8)*.5+3))/* 목표가 차 근처이거나, 지금 차 바로 옆(차 뒤 호스베드 등)에서 출발 — 차 뒤에서 차를 가로지르는 길로 끼어 관창수가 진입 못 하던 것 */return yield* CROWD.vehWalk(m,ug,tg,{run});
 const g=S.walk(m,tg,run);let t=0,still=0;const lp=m.root.position.clone();while(true){const r=g.next();if(r.done)return true;t+=G.dt;const p=m.root.position;if(Math.hypot(p.x-lp.x,p.z-lp.z)<.03)still+=G.dt;else{still=0;lp.copy(p)}if(t>(max||45)||still>5){try{g.return()}catch(e){}S.play(m,m.carry?'Walk_Carry':'Idle');return false}yield}}
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const MOVERS=S.MOVERS||(S.MOVERS=[]);
// --- 옥외 소화전(지상식) ---
const OHYD=[];
function outHyd(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);S.cyl(.16,.8,RED,0,.4,0,g);S.cyl(.2,.07,RED,0,.82,0,g);S.cyl(.1,.12,'#a51616',0,.92,0,g);
 [-1,1].forEach(s=>{const o=S.cyl(.065,.18,'#b08d2a',s*.22,.58,0,g,S.METAL('#b08d2a'));o.rotation.z=PI/2});const h={g,p:V(x,0,z),by:null,open:false};OHYD.push(h);return h}
// 옥외소화전: ① 정문 진입로 서쪽 잔디(옛 (-5.9,33.4)는 식당 서비스 마당 가장자리라 옮김) ② 입출고장 서쪽 잔디 ③ 소방차 전용구역 서쪽 잔디(QA)
outHyd(-6.2,37.2);outHyd(11.2,39.4);outHyd(28.75,37.6);
// --- 소방차 전용구역(입출고장 동쪽, x 29.4~41.6 · z 32.4~47) + 전용 출입구 ---
{const X0=29.4,X1=41.6,Z0=32.4,Z1=47.05;const road=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===220);
 const pm=road?road.material:S.M('#3b3f44',{roughness:.95});const pv=S.box(X1-X0,.1,Z1-Z0,0,(X0+X1)/2,0,(Z0+Z1)/2,scene,pm);pv.receiveShadow=true;pv.castShadow=false;
 const W=X1-X0,H=46-Z0,K=40;const t=tex(Math.round(W*K),Math.round(H*K),(c,w,h)=>{c.clearRect(0,0,w,h);const m=v=>v*K;c.strokeStyle='#d32f2f';c.lineWidth=m(.2);c.strokeRect(m(.2),m(.2),w-m(.4),h-m(.4));
  [33.55,37.5].forEach(x=>{c.beginPath();c.moveTo(m(x-X0),m(.2));c.lineTo(m(x-X0),h-m(1.4));c.stroke()});
  c.save();c.beginPath();c.rect(m(.3),m(.3),w-m(.6),m(2.2));c.clip();c.lineWidth=m(.18);for(let x=-m(3);x<w+m(3);x+=m(.9)){c.beginPath();c.moveTo(x,m(.3));c.lineTo(x+m(2.2),m(2.5));c.stroke()}c.restore();
  c.fillStyle='#ffd54f';c.textAlign='center';c.textBaseline='middle';c.font=`900 ${m(.95)}px sans-serif`;
  [31.6,35.5,39.5].forEach(x=>{c.fillText('소방차',m(x-X0),m(8.7));c.fillText('전용',m(x-X0),m(9.95))});
  c.fillStyle='#fff';c.font=`900 ${m(.8)}px sans-serif`;c.fillText('주정차 금지',w/2,h-m(.75))});
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));pl.rotation.x=-PI/2;pl.position.set((X0+X1)/2,.065,(Z0+46)/2);scene.add(pl);
 // 출입구 기둥(빨강·흰 띠) + 표지판
 [29.15,41.85].forEach(x=>{for(let k=0;k<4;k++)S.cyl(.1,.4,k%2?'#f5f5f5':'#d32f2f',x,.2+k*.4,46)});
 S.cyl(.05,2.2,'#9e9e9e',42.5,1.1,46.35);plane(tex(320,140,(c,w,h)=>{c.fillStyle='#d32f2f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 52px sans-serif';c.fillText('소방차 전용',w/2,48);c.font='800 34px sans-serif';c.fillText('출입구 · 주정차 금지',w/2,104)}),1.3,.57,42.95,2.25,46.38,0)}
// --- 주차 자리 ---
// QA(2026-12-09): 옛 R1~R4(입출고장 z 36.2)는 입출고 트럭 진입(x≈25)·진출(x≈16.2) 차로 위였음 → 없앰.
// 2026-12-10: 옛 C1(-2.1)·C2(2.3)는 식자재 냉장차 자리(주방 뒷문 앞 x -4.7~-2.5)·대피 동선(비상구 (0,25) → 집결지 서쪽) 위,
//   물탱크차가 쓰던 A2는 구급차 자리이자 경비실 바로 옆(경비원 정문 통제 자리)이었음 → 다시 배치.
//  C: 정문 진입로(x -5~5) — 선착 펌프차 1대만 동쪽 줄(x 1.6: 식자재차 자리와 2.5m — 들것·대피 통로, 건물 벽과 2.3m 띄움), 구급차 3대(바깥쪽 A1·A3·A2)
//  P: 소방차 전용구역(입출고장 동쪽, 큰길에서 바로 들어오는 전용 출입구) — 앞머리 남쪽, 나갈 때 후진으로 큰길
//  Y: 입출고장(화재 중에는 트럭 출입 없음 — working() 꺼짐, 수거차도 G.fire 동안 안 들어옴). 트럭 게이트 서쪽 칸(x 11.7~20.3)·동쪽 칸(20.3~28.6)으로
//     똑바로 들어와 그대로 섬(S자 없음). 도크에 선 트럭(z 27~30) 앞 5m 비움. Y1 구조공작차·Y2 물탱크차(x 25.6 — 동쪽 차단기 기둥(28.6)까지 1.3m: 경비원이 차단기 올리러 지나가는 길)·D1 지휘차(작은 SUV, x 22.0)
const PS=[{id:'C1',p:V(1.6,0,31.8),lane:'C'},
 {id:'Y1',p:V(16.0,0,39.5),lane:'Y'},{id:'D1',p:V(22.0,0,38.6),lane:'Y'},{id:'Y2',p:V(25.6,0,39.5),lane:'Y'},
 {id:'P1',p:V(31.6,0,40),lane:'P'},{id:'P2',p:V(35.5,0,40),lane:'P'},{id:'P3',p:V(39.5,0,40),lane:'P'},
 {id:'A1',p:V(-2.85,0,41.6),lane:'C',amb:true},{id:'A3',p:V(.35,0,41.6),lane:'C',amb:true},{id:'A2',p:V(3.55,0,41.6),lane:'C',amb:true}];
function claimSlot(pref,who,amb){for(const id of pref){const s=PS.find(x=>x.id===id);if(s&&!s.by){s.by=who;return s}}const s=PS.find(x=>!x.by&&!!x.amb===!!amb)||PS.find(x=>!x.by);if(s)s.by=who;return s||null}
function freeSlot(s){if(s)s.by=null}
// 자리가 다 찼으면 빌 때까지 큰길 밖(화면 밖)에서 대기
function* waitSlot(o,pref,amb){let s=null;while(!(s=claimSlot(pref,o,amb)))yield;return s}
// 진입: 큰길 바깥 차로(z≈53)까지 크게 돌아 문 앞에서 똑바로 선 뒤 직진(정문 차단기 기둥·받침을 스치지 않게)
const RP={R:5.6,endZ:49.5,lead:3,oR:4.2,oF:-.6};
function routeIn(s){
 const p=s.p,R=RP.R,ez=RP.endZ,cx=p.x+R;const pts=[V(cx+12,0,51.4),V(cx+4,0,ez+R)];
 for(let a=15;a<90;a+=15){const t=a*PI/180;pts.push(V(cx-R*Math.sin(t),0,ez+R*Math.cos(t)))}
 pts.push(V(p.x,0,ez),V(p.x,0,Math.max(p.z+.5,ez-RP.lead)),p.clone());return pts}
// 진출: 앞범퍼가 문 밖으로 나올 때까지 똑바로 후진 → 뒤가 서쪽으로 가게 돌며 후진(앞머리 동쪽) → 큰길 남쪽(동쪽 방향) 차로로 귀소
function routeOut(s,g){const R=RP.oR,fr=g?g.userData.zmax:4.4;const p=s.p;const zr=Math.max(p.z+1,46.5+fr+RP.oF),cx=p.x-R;const rev=[V(p.x,0,zr-2.5),V(p.x,0,zr)];
 if(s.id==='A2'){const ce=p.x+R;for(let a=20;a<=80;a+=20){const t=a*PI/180;rev.push(V(ce-R*Math.cos(t),0,zr+R*Math.sin(t)))}rev.push(V(ce,0,zr+R));return {rev,fwd:[V(ce-6,0,52.6),V(ce-16,0,50.6),V(-140,0,50.6)]}}
 for(let a=20;a<=80;a+=20){const t=a*PI/180;rev.push(V(cx+R*Math.cos(t),0,zr+R*Math.sin(t)))}rev.push(V(cx,0,zr+R));
 return {rev,fwd:[V(cx+8,0,54.4),V(140,0,54.4)]}}
// 정문·전용구역 앞 큰길 구간 순서 지키기: 들어오는 차끼리는 같이 가도 되지만(앞차 간격은 blocked), 나가는(후진) 차는 한 대씩이고 들어오는 차와 겹치지 않게
const GL={inN:new Set(),out:null};const HOLD=V(62,0,50.6);const glLive=o=>o&&o.g&&o.g.visible&&o.g.parent;const glPurge=()=>{if(GL.out&&!glLive(GL.out))GL.out=null;for(const o of [...GL.inN])if(!glLive(o))GL.inN.delete(o)};
function* gateIn(who,g){if(GL.out&&GL.out!==who){yield* drv(g,[HOLD],{v:9});while(GL.out&&GL.out!==who){glPurge();yield}}
 {let t=0;while([...GL.inN].some(o=>o!==who&&glLive(o)&&o.g.position.z>46.6&&o.g.position.x<g.position.x)&&t<40){t+=G.dt;yield}}GL.inN.add(who)}// 앞서 들어가는 차가 큰길에서 다 꺾어 들어갈 때까지 뒤차는 기다림
function* gateOut(who){while((GL.out&&GL.out!==who)||[...GL.inN].some(o=>o!==who)){glPurge();yield}GL.out=who}
function spawnClear(g){return !MOVERS.some(o=>o!==g&&o.visible&&Math.hypot(o.position.x-140,o.position.z-50.6)<16)}
function gateFree(who){GL.inN.delete(who);if(GL.out===who)GL.out=null}
// 큰길에 일반 차(트럭·버스·식자재차·정비 밴 등)가 지나가거나 다가오면 후진해 나가지 않고 기다림
function roadBusy(px,me){const civ=[S.truck,S.bus,S.amb,S.pol,S.insp,...(S.SITE_VEHICLES||[])].filter(o=>o&&o!==me&&o.visible&&o.parent);
 for(const o of civ){const z=o.position.z;if(z<46.8||z>57.5)continue;const dx=o.position.x-px;if(Math.abs(dx)<14)return true;const wb=Math.sin(o.rotation.y)<0;if(wb&&dx>0&&dx<50)return true;if(!wb&&dx<0&&dx>-50)return true}return false}
function* leaveGate(who,g,s){const r=routeOut(s,g);yield* gateOut(who);{let t=0;while(roadBusy(s.p.x,g)&&t<90){t+=G.dt;yield}}g.userData.parked=false;{const rv=drv(g,r.rev,{rev:true,v:3,R:4});while(true){if(roadBusy(s.p.x,g)&&g.position.z<48.5){g.userData.v=0;yield;continue}if(rv.next().done)break;yield}}const f=drv(g,r.fwd,{v:9});while(!f.next().done){if(g.position.x>HOLD.x)gateFree(who);yield}gateFree(who)}
// 나갈 때(후진) 길목에 서 있는 다른 차가 있으면 기다림 — 같은 차로에서 나보다 큰길 쪽(z 큼)에 있고 옆으로 겹치는 차
function exitBlocked(me){const s=me.slot;if(!s)return false;const hw=(me.g&&me.g.userData.hw)||1.65;
 return PS.some(o=>o!==s&&o.by&&o.by!==me&&o.lane===s.lane&&o.p.z>s.p.z+1&&o.by.g&&o.by.g.visible&&Math.abs(o.p.x-s.p.x)<hw+((o.by.g.userData.hw)||1.65)+.25)}
// 들어갈 때 길목(나보다 안쪽 자리로 가는 차가 아직 운전 중)이면 기다림
function enterBlocked(me){const s=me.slot;if(!s)return false;const hw=(me.g&&me.g.userData.hw)||1.65;
 return PS.some(o=>o!==s&&o.by&&o.by!==me&&o.lane===s.lane&&o.p.z<s.p.z-1&&(o.by.state==='drive'||o.by.state==='wait')&&Math.abs(o.p.x-s.p.x)<hw+((o.by.g&&o.by.g.userData.hw)||1.65)+.25)}
// --- 차량 운전(자동차처럼: 회전반경, 가감속, 앞차 대기, 후진) ---
function blocked(g,rev){const ry=g.rotation.y,fx=Math.sin(ry)*(rev?-1:1),fz=Math.cos(ry)*(rev?-1:1);const p=g.position;
 for(const o of [...MOVERS,S.amb,S.pol,S.insp,S.truck,S.bus,...(S.SITE_VEHICLES||[])]){if(!o||o===g||!o.visible)continue;const dx=o.position.x-p.x,dz=o.position.z-p.z;const ah=dx*fx+dz*fz,lat=Math.abs(dx*fz-dz*fx);const mv=o.userData.v>.2;if(ah>.5&&ah<(mv?10:6.5)&&lat<(mv?2.6:2.3))return true}return false}
// 한 프레임의 G.dt가 커도(12배속·느린 프레임) 0.04초씩 나눠 움직임 — 큰 걸음으로 제자리 맴돌거나 기둥을 스치던 문제(QA)
function* drv(g,pts,o={}){const vmax=o.v||9,R=o.R||5,rev=!!o.rev;const u=g.userData;u.v=u.v||0;u.rev=rev;let wait=0,k=0,t=0;const sg=rev?-1:1;
 while(k<pts.length){const blk=blocked(g,rev);if(blk){if(wait<25)wait+=G.dt}else wait=Math.max(0,wait-G.dt);const hold=blk&&wait<25;
  let rem=G.dt;while(k<pts.length){const p=pts[k],last=k===pts.length-1;TV.copy(p).sub(g.position);TV.y=0;const L=TV.length();
   const dot=Math.sin(g.rotation.y)*TV.x+Math.cos(g.rotation.y)*TV.z;if(L<(last?.3:1.4)||(L<1.3&&dot*sg<0)){k++;t=0;continue}
   if(rem<=1e-6)break;const dt=Math.min(rem,.04);rem-=dt;
   let want=Math.atan2(TV.x,TV.z);if(rev)want+=PI;const df=wrapA(want-g.rotation.y);
   let vt=last?Math.min(vmax,Math.max(1,Math.sqrt(2*2.4*L))):vmax;if(Math.abs(df)>.7)vt=Math.min(vt,2.6);if(rev)vt=Math.min(vt,3.2);const tight=Math.abs(df)>1&&L<2*R;if(tight)vt=Math.min(vt,1.1);if(hold)vt=0;
   u.v+=Math.max(-7*dt,Math.min(3*dt,vt-u.v));
   const mt=(tight?Math.max(.9,u.v/R):Math.max(.5,u.v)/R)*dt;g.rotation.y+=Math.max(-mt,Math.min(mt,df));
   g.position.x+=Math.sin(g.rotation.y)*u.v*dt*sg;g.position.z+=Math.cos(g.rotation.y)*u.v*dt*sg;
   t+=dt;if(t>30&&L<5)g.position.lerp(V(p.x,0,p.z),Math.min(1,dt))}
  if(k<pts.length)yield}
 while(u.v>.05){u.v=Math.max(0,u.v-7*G.dt);yield}u.v=0}
// --- 차량 모형 ---
const VNAME={pump:'펌프차',tank:'물탱크차',ladder:'고가사다리차',rescue:'구조공작차',cmd:'지휘차',amb:'구급차'};
function lbar(g,y,z){const R=new THREE.MeshStandardMaterial({color:'#f33',emissive:'#000'}),Bm=new THREE.MeshStandardMaterial({color:'#36f',emissive:'#000'});const a=S.box(.5,.16,.3,0,-.28,y,z,g,R),b=S.box(.5,.16,.3,0,.28,y,z,g,Bm);return [a,b]}
// 구조공작차 적재함: 장비 수납함(양옆 셔터 3칸씩)·지붕 난간·접힌 크레인 붐·사다리·뒤 발판 — 빈 화물칸처럼 보이던 것(마이티 적재함: 폭 ±1.16, 뒤 z -4.38 ~ 캡 뒤 2.5, 바닥 1.22)
function rescueBody(g){const R='#c8161d',AL=S.METAL('#cfd6dc'),DK='#2b2f33',Y=S.METAL('#f2b705');const z0=-4.3,z1=2.42,L=z1-z0,zc=(z0+z1)/2,y0=1.24,H=1.55,yc=y0+H/2;
 S.box(2.32,H,L,R,0,yc,zc,g);S.box(2.26,.05,L-.06,'#4a4f55',0,y0+H+.025,zc,g);/* 지붕: 회색 미끄럼방지 철판(위·뒤에서 빈 적재함처럼 보이던 것) */for(const [z,w] of [[z0+.9,1.1],[z1-.55,.8]])S.box(.95,.42,w,'#c8161d',-.55,y0+H+.26,z,g);S.box(.9,.06,1.0,'#9aa1a7',-.55,y0+H+.49,z0+.9,g,AL);S.box(2.36,.1,L+.04,'#f5f5f5',0,y0+.12,zc,g);S.box(2.36,.06,L+.04,'#f5f5f5',0,y0+H-.05,zc,g);
 const cw=(L-.4)/3;for(const sx of [-1,1])for(let i=0;i<3;i++){const z=z0+.2+cw*(i+.5);S.box(.03,H-.42,cw-.14,'#d9dee2',sx*1.17,yc+.04,z,g,AL);
  for(let k=0;k<7;k++)S.box(.035,.018,cw-.16,DK,sx*1.177,y0+.4+k*.15,z,g);S.box(.05,.06,.34,DK,sx*1.19,y0+.3,z,g)}
 S.box(2.0,H-.35,.03,'#d9dee2',0,yc,z0-.02,g,AL);for(let k=0;k<6;k++)S.box(1.96,.018,.035,DK,0,y0+.35+k*.17,z0-.03,g);
 S.box(2.3,.08,.45,DK,0,.62,z0-.35,g);S.box(2.3,.05,.4,'#9aa1a7',0,.68,z0-.33,g,AL);
 for(const sx of [-1,1]){S.box(.06,.06,L-.2,'#b0b7bd',sx*1.08,y0+H+.22,zc,g,AL);for(let z=z0+.3;z<z1;z+=1.1)S.box(.05,.22,.05,'#b0b7bd',sx*1.08,y0+H+.11,z,g,AL)}
 const ys=y0+H+.08;for(const x of [-.95,-.45])S.box(.06,.06,3.6,'#b0b7bd',x,ys,-.6,g,AL);for(let z=-2.3;z<=1.1;z+=.3)S.box(.56,.03,.04,'#b0b7bd',-.7,ys,z,g,AL);
 S.cyl(.28,.35,'#5b6168',.45,ys+.15,z0+.55,g,S.METAL('#5b6168'));S.box(.32,.3,4.4,'#f2b705',.45,ys+.32,z0+2.6,g,Y);S.box(.22,.22,1.2,'#f2b705',.45,ys+.32,z0+5.2,g,Y);S.box(.12,.4,.12,DK,.45,ys+.12,z0+5.7,g);
 S.box(.4,.06,.4,'#ff9800',.95,y0+H+.02,z0+.25,g);S.box(.4,.06,.4,'#ff9800',-.95,y0+H+.02,z0+.25,g)}
function vModel(kind){const g=new THREE.Group();g.visible=false;scene.add(g);const VEH=S.VEH;let m=null;
 const nm=kind==='cmd'?'suv':kind==='rescue'?'mighty':kind==='amb'?'ambulance':'fire';
 if(VEH&&VEH.ready&&VEH.make){try{m=VEH.make(nm,kind==='rescue'?{color:'#8f0d12'}:kind==='cmd'?{color:'#b0121a'}:{})}catch(e){m=null}}
 if(m){g.add(m)}else{const c=kind==='amb'?'#f5f5f5':'#c8161d';S.box(2.4,2.3,kind==='cmd'?4.4:7,c,0,1.4,0,g);S.box(2.2,.8,.08,'#1f2b38',0,2,kind==='cmd'?2.22:3.52,g)}
 g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(g);const u=g.userData;u.kind=kind;u.label=VNAME[kind];u.hw=Math.max(-bb.min.x,bb.max.x);u.zmin=bb.min.z;u.zmax=bb.max.z;u.top=bb.max.y;u.len=bb.max.z-bb.min.z;
 u.lbR=(m&&m.userData.lbR&&m.userData.lbR.length)?m.userData.lbR:null;u.lbB=(m&&m.userData.lbB&&m.userData.lbB.length)?m.userData.lbB:null;
 if(!u.lbR){const [a,b]=lbar(g,u.top+.08,u.zmax-1.2);u.lbR=[a];u.lbB=[b]}
 const tl=(txt,bg,fg,w,y,z)=>{const t=tex(512,140,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='900 92px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W/2,H/2+4)});[-1,1].forEach(s=>plane(t,w,w*.27,s*1.24,y,z,s*PI/2,g))};
 if(kind==='tank'){const tk=S.cyl(.85,u.len*.55,'#d8dde2',0,u.top+.55,-u.len*.12,g,S.METAL('#d8dde2'));tk.rotation.x=PI/2;tl('물탱크','#c8161d','#fff',2.2,1.2,-u.len*.12)}
 if(kind==='ladder'){const base=new THREE.Group();base.position.set(0,u.top+.25,-u.len*.3);g.add(base);S.cyl(.5,.3,'#9e9e9e',0,0,0,base,S.METAL('#9e9e9e'));const lad=new THREE.Group();lad.position.y=.3;base.add(lad);
  [-.38,.38].forEach(x=>S.box(.1,.14,9,'#e0e0e0',x,0,4.2,lad,S.METAL('#e0e0e0')));for(let z=0;z<=8.5;z+=.5)S.box(.76,.05,.05,'#e0e0e0',0,0,z,lad,S.METAL('#e0e0e0'));u.ladder=lad;tl('고가사다리','#c8161d','#fff',2.2,1.2,-u.len*.2)}
 if(kind==='rescue'){rescueBody(g);tl('119 구조','#c8161d','#fff',2.4,1.35,-u.len*.15)}
 if(kind==='cmd')tl('현장지휘','#c8161d','#fff',1.8,1.1,-.3);
 return g}
// --- 대원(사람) ---
const POOLP=[],SKN=['#e8b98f','#d9a37a','#f0c9a4','#c99068','#e2ae84'];
const LOOKS={ff:{Shirt:'#b8a06a',Vest:'#c9b46a',Pants:'#8a7248',Hat:'#e8c547',Hair:'#222'},res:{Shirt:'#e8641c',Vest:'#ff8a3d',Pants:'#c24e12',Hat:'#ff8a3d',Hair:'#222'},cmd:{Shirt:'#b8a06a',Vest:'#b71c1c',Pants:'#8a7248',Hat:'#f5f5f5',Hair:'#222'}};
function backPlate(m,txt,bg,fg){const t=tex(160,72,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='900 46px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W/2,H/2+2)});const p=plane(t,.36,.16,0,1.2,-.25,PI,m.root);p.material.side=THREE.DoubleSide;return p}
function crewGet(style,role,unit){let m=POOLP.find(p=>!p.inUse&&p.style===style);
 if(!m){m=S.makePerson('ffs',Object.assign({Skin:SKN[POOLP.length%5]},LOOKS[style]));const tank=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.34,12),S.METAL('#cfd8dc'));tank.position.set(0,.8,-.19);m.root.add(tank);
  backPlate(m,style==='res'?'구조':style==='cmd'?'지휘':'119',style==='res'?'#c24e12':style==='cmd'?'#b71c1c':'#b84a0e','#f2c500');m.style=style;m.brain=hold();m.absent=0;m.dead=false;m.state='in';S.extras.push(m);POOLP.push(m)}
 m.inUse=true;m.role=role;m.unit=unit;m.name=unit.name+' '+role;m.exempt=true;m.carry=null;m._done=false;return m}
function crewFree(m){m.inUse=false;m.override=null;m.exempt=false;if(m.carry&&m.carry.isObject3D)m.root.remove(m.carry);m.carry=null;m.root.visible=false;m.root.position.set(0,-50,0);if(S.RESP&&S.RESP.phone)S.RESP.phone(m,false)}
// --- 호스(바닥에 깔림) ---
const HOSE2=[];const CPG=new THREE.CylinderGeometry(.075,.075,.16,10);const CPM=S.METAL('#b08d2a');const HY=.075;
function hose2(start,ground,col){const h={start:start.clone(),ground:ground.clone().setY(HY),pts:[],coup:[],len:0,lastC:0,carrier:null,endP:null,charge:0,want:0,dead:false,dirty:true,mesh:null,mat:S.M(col||'#ece3cb',{roughness:.75}),lastHand:null};HOSE2.push(h);return h}
function addPt(h,p){const q=V(p.x,HY,p.z);const l=h.pts.length?h.pts[h.pts.length-1]:h.ground;const d=l.distanceTo(q);if(d<.45)return;h.pts.push(q);h.len+=d;h.dirty=true;
 if(h.len-h.lastC>=17){h.lastC=h.len;const c=new THREE.Mesh(CPG,CPM);c.position.copy(q);const dv=q.clone().sub(l).normalize();c.quaternion.setFromUnitVectors(V(0,1,0),dv);scene.add(c);h.coup.push({m:c,i:h.pts.length-1})}}
function updHose2(h,dt){if(h.dead){if(h.mesh){scene.remove(h.mesh);h.mesh.geometry.dispose();h.mesh=null}h.coup.forEach(c=>scene.remove(c.m));h.coup.length=0;return false}
 if(h.carrier){const p=h.carrier.root.position;if(p.y<2)addPt(h,p)}
 const ch=h.want>h.charge?Math.min(h.want,h.charge+dt*.8):Math.max(h.want,h.charge-dt*.5);if(Math.abs(ch-h.charge)>1e-4){h.charge=ch;h.dirty=true}
 let mh=null;if(h.mate&&h.mate.root.visible&&h.mate.root.parent===scene){mh=h.mate.root.localToWorld(V(-.05,.85,.38));if(!h.lastMate||h.lastMate.distanceTo(mh)>.04){h.lastMate=mh.clone();h.dirty=true}}
 let end=null;if(h.carrier){end=h.carrier.root.localToWorld(V(.05,.9,.42));if(!h.lastHand||h.lastHand.distanceTo(end)>.04){h.lastHand=end.clone();h.dirty=true}}else if(h.endP)end=h.endP;
 if(!h.dirty)return true;h.dirty=false;
 const arr=[h.start,h.ground,...h.pts];if(mh&&end){/* 관창 보조가 관창 뒤에서 호스를 받쳐 듦 — 호스가 보조 손을 지나감 */const l=arr[arr.length-1];arr.push(l.clone().lerp(mh,.6).setY(Math.max(HY,mh.y*.3)));arr.push(mh)}if(end){const l=arr[arr.length-1];if(l.distanceTo(end)>.15){arr.push(l.clone().lerp(end,.6).setY(Math.max(HY,end.y*.35)));arr.push(end)}}
 const clean=[arr[0]];for(let i=1;i<arr.length;i++)if(arr[i].distanceTo(clean[clean.length-1])>.08)clean.push(arr[i]);if(clean.length<2)return true;
 const r=.04+.03*h.charge;const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(clean,false,'catmullrom',.2),Math.min(360,clean.length*4),r,6,false);
 if(h.mesh){h.mesh.geometry.dispose();h.mesh.geometry=geo}else{h.mesh=new THREE.Mesh(geo,h.mat);h.mesh.castShadow=true;scene.add(h.mesh)}
 h.mat.color.set(h.charge>.5?'#e2d6b6':'#ece3cb');return true}
// 걷으면서 감기: 사람이 호스 끝에서 시작점 쪽으로 깔린 길을 그대로 되짚어 감
function* rollUp(m,h,stowAt){h.carrier=null;if(!h.endP&&h.pts.length)h.endP=h.pts[h.pts.length-1].clone();h.want=0;
 if(m.carry&&m.carry.isObject3D){m.root.remove(m.carry);m.carry=null}
 const dn=new THREE.Mesh(new THREE.TorusGeometry(.2,.07,6,14),h.mat);S.holdItem(m,dn);dn.rotation.x=PI/2;dn.scale.setScalar(.4);
 const P=m.root.position;const tail=h.pts.length?h.pts[h.pts.length-1]:h.ground;m._st='rollWalk';if(D2(P,tail)>.6)yield* walkT(m,V(tail.x,0,tail.z));m._st='rollLoop';
 h.endP=null;let rolled=0;
 let pt=0;while(h.pts.length){const q=h.pts[h.pts.length-1];const dx=q.x-P.x,dz=q.z-P.z,L=Math.hypot(dx,dz);pt+=G.dt;
  if(L<.3||pt>.9){pt=0;h.pts.pop();rolled++;h.dirty=true;h.endP=null;for(let i=h.coup.length-1;i>=0;i--)if(h.coup[i].i>=h.pts.length){scene.remove(h.coup[i].m);h.coup.splice(i,1)}dn.scale.setScalar(Math.min(1.6,.4+rolled*.012));continue}
  const v=1.05,s=Math.min(L,v*G.dt);P.x+=dx/L*s;P.z+=dz/L*s;m.root.rotation.y=Math.atan2(dx,dz);S.gaitAnim(m,false,v);yield}
 h.endP=h.ground.clone();h.dirty=true;m._st='stow';yield* walkT(m,S.freeV(stowAt));m._st='stowed';S.replay(m,'PickUp');yield* S.sleep(.7);m.root.remove(dn);m.carry=null;h.dead=true;S.play(m,'Idle')}
function D2(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
// --- 출동 대응 상태 ---
let D=null;const CP=V(4.0,0,24.8),TRIAGE=V(-8.2,0,42.6);
const FLEET={small:['pump','rescue'],medium:['pump','rescue','pump','tank','cmd'],large:['pump','rescue','pump','tank','cmd','pump','ladder']};
const DELAY=[3,6,11,14,17,21,25];const LV={small:0,medium:1,large:2};const LVTXT={small:'소규모 — 펌프차 1·구조공작차 1 출동 지령',medium:'대응 1단계 발령 — 펌프차·물탱크차·지휘차 추가 출동',large:'대응 2단계 발령 — 펌프차·고가사다리차 추가 출동'};
const ROLES={pump:[['cmd','진압팀장'],['ff','펌프 조작'],['ff','관창수'],['ff','관창 보조']],tank:[['ff','펌프 조작'],['ff','진압대원']],ladder:[['ff','사다리 조작'],['ff','진압대원']],rescue:[['res','구조대장'],['res','구조대원'],['res','구조대원']],cmd:[['cmd','현장지휘관'],['ff','지휘 보좌']]};
const PREF={pump:[['C1'],['P2'],['P1']],rescue:[['Y1']],tank:[['Y2']],cmd:[['D1']],ladder:[['P3']]};
function fireLive(){return !!(D&&F&&F===D.F&&F.active&&!F.out)}
function deptDispatch(f,lvl){if(!D){D={F:f,base:f.base.clone().setY(0),inside:f.inside,lvl:null,units:[],taken:[],trapped:[],phase:'ops',t:0,cmd:null,first:null,insideClear:false,n:{},dir:null};D.dir=deptDir(D);PAR.push(D.dir)}
 if(D.lvl&&LV[lvl]<=LV[D.lvl])return;D.lvl=lvl;const want=FLEET[lvl];const have={};D.units.forEach(u=>have[u.kind]=(have[u.kind]||0)+1);
 const add=[];const cnt={};want.forEach(k=>{cnt[k]=(cnt[k]||0)+1;if(cnt[k]>(have[k]||0))add.push(k)});
 S.log(`119 종합상황실 — ${LVTXT[lvl]}`,'bad');
 add.forEach((k,i)=>{D.n[k]=(D.n[k]||0)+1;const idx=D.n[k];const u={kind:k,idx,name:(k==='pump'?`${idx}번 `:'')+VNAME[k],crew:[],g:null,slot:null,delay:DELAY[D.units.length]||28,state:'wait'};
  const pr=(PREF[k]&&PREF[k][idx-1])||[];u.slot=claimSlot(pr,u,false);u.g=vModel(k);D.units.push(u);PAR.push(unitGen(u))})}
// 대원 자리 = 차 옆 문 앞(차 상자 옆면 밖 0.55m — 옛 ±1.6m는 차폭 1.63m(거울 포함) 안이라 대원이 차 안에 서 있었음). 앞줄=운전석·조수석 문, 뒷줄=뒤 승무실 문
function crewSpot(u,i){const g=u.g,side=i%2?1:-1,row=i<2?0:1;const lz=g.userData.zmax-1.1-row*1.5;const C=window.CROWD;
 if(!(C&&C.vehDoor&&C.vehBox))return g.localToWorld(V(side*(g.userData.hw+.55),0,lz)).setY(.15);
 // 옆 차(전용구역 칸 간격 3.95m — 차 사이 0.7m)·벽에 막히면 반대쪽 → 차 앞 → 차 뒤 순서로(대원이 옆 차에 박히던 문제)
 const ok=p=>!(C.vehInside&&C.vehInside(p.x,p.z,.42))&&!(C.solidAt&&C.solidAt(p.x,p.z))&&!(C.gridOK&&!C.gridOK(p.x,p.z));/* 걸어갈 수 있는 바닥(격자)인지도 — 전용구역 동쪽 밖 등 */const b=C.vehBox(g);
 const cand=[C.vehDoor(g,side,lz,.55),C.vehDoor(g,-side,lz-.8,.55)];if(b){for(const lx of [side*.7,-side*.7,side*1.5,-side*1.5])cand.push(g.localToWorld(V(lx,0,b.z1+.6+row*.8)).setY(0));for(const lx of [side*.7,-side*.7,side*1.5,-side*1.5])cand.push(g.localToWorld(V(lx,0,b.z0-.6-row*.8)).setY(0))}/* 옆이 막히면 차 앞(전용구역은 앞이 마당 쪽으로 트임) → 차 뒤 */
 for(const p of cand)if(ok(p))return p.setY(.15);return cand[0].setY(.15)}
function* unitGen(u){yield* S.sleep(u.delay);if(!D||D.phase==='leave'||D.phase==='done'){S.log(`${u.name} — 상황 종료, 출동 취소`);u.state='gone';freeSlot(u.slot);scene.remove(u.g);return}
 if(!u.slot){u.slot=yield* waitSlot(u,[],false)}
 {let t=0;while(enterBlocked(u)&&t<60){t+=G.dt;yield}}
 while(!spawnClear(u.g))yield;const g=u.g;g.position.set(140,0,50.6);g.rotation.y=-PI/2;g.userData.v=8;g.visible=true;MOVERS.push(g);u.state='drive';S.log(`${u.name} 출동 — 사이렌 울리며 접근`,'bad');
 yield* gateIn(u,g);yield* drv(g,routeIn(u.slot),{v:u.kind==='cmd'?11:9});gateFree(u);g.userData.parked=true;g.userData.gdDone=true;u.state='park';
 const first=!D.first;if(first)D.first=u;S.log(`${u.name} 도착 — ${u.slot.id} 위치에 정차${first?' (선착대)':''}`,'bad');
 if(D.phase==='leave'||D.phase==='done'){yield* S.sleep(2);yield* depart(u);return}
 const roles=ROLES[u.kind];for(let i=0;i<roles.length;i++){const m=crewGet(roles[i][0],roles[i][1],u);const p=crewSpot(u,i);m.root.position.copy(p);
  const d=p.clone().sub(g.position);m.root.rotation.y=Math.atan2(d.x,d.z);m.root.visible=true;S.play(m,'Idle');u.crew.push(m);yield* S.sleep(.45)}u.ready=true;
 if(!D.cmd||(u.kind==='cmd'&&D.cmd.unit.kind!=='cmd')){const c=u.crew[0];if(D.cmd&&D.cmd.unit.kind!=='cmd'){S.log(`${c.name} — 지휘권 인수 (${D.cmd.name} → 현장지휘관)`,'bad');const old=D.cmd;old.override=leadGen(old.unit,old);}D.cmd=c;c.override=cmdGen(c)}
 const C=u.crew;
 if(u.kind==='pump'){if(C[0]!==D.cmd)C[0].override=leadGen(u,C[0]);C[1].override=pumpOpGen(u,C[1]);const ln=lineSetup(u);C[2].override=nozGen(u,C[2],ln);C[3].override=mateGen(u,C[3],ln)}
 else if(u.kind==='tank'){C[0].override=tankOpGen(u,C[0]);C[1].override=standby(C[1],u,true)}
 else if(u.kind==='ladder'){C[0].override=ladderGen(u,C[0]);C[1].override=standby(C[1],u,true)}
 else if(u.kind==='rescue'){rescueTeam(u)}
 else if(u.kind==='cmd'){if(C[0]!==D.cmd)C[0].override=standby(C[0],u);C[1].override=aideGen(u,C[1])}}
// 대기: 차 옆에서 현장 보며 서 있음
function standby(m,u,done){return (function*(){const p=S.freeV(crewSpot(u,u.crew.indexOf(m)).clone().add(V(0,0,0)));yield* walkT(m,p);S.lookAtP(m,D?D.base:CP);S.play(m,'Idle');if(done)m._done=true;while(true)yield})()}
function* cmdGen(m){m.exempt=true;const boss=S.W.find(o=>o.role==='반장'&&o.root.visible&&!o.dead);
 if(boss&&!D.briefed){D.briefed=true;const bp=boss.root.position.clone();const d=m.root.position.clone().sub(bp).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize().multiplyScalar(1.4);
  yield* walkT(m,S.freeV(bp.clone().add(d)),true);S.lookAtP(m,boss.root.position);S.lookAtP(boss,m.root.position);S.log(`${m.name} — 반장 ${boss.name}에게 확인: 발화 지점·대피 인원·위험물`,'bad');yield* S.sleep(1.6);
  const n=D.trapped.filter(w=>!(w.cas&&w.cas.rescued)).length;S.log(`반장 ${boss.name} — "${D.F.T.where}에서 불났어요. ${n?`${D.trapped.map(w=>w.name).join('·')} ${n}명 아직 안에 있어요`:'인원 확인 끝, 전원 대피'}${D.F.T.elec?', 분전반 메인 전원 내림':''}"`,'bad');yield* S.sleep(1)}
 yield* walkT(m,S.freeV(CP),true);S.lookAtP(m,D.base);S.play(m,'Idle');let t=0,on=false;
 while(D&&D.phase!=='done'){t+=G.dt;const per=on?2.2:4.5;if(t>per){t=0;on=!on;if(S.RESP&&S.RESP.phone)S.RESP.phone(m,on);if(on&&Math.random()<.35&&D.phase==='ops')S.log(`${m.name} — 무전 "${['각 대 진입 위치 보고 바람','관창 2개 방수 중, 연기 많음','구조대 내부 검색 결과 보고 바람','급수 상태 양호, 계속 방수'][Math.random()*4|0]}"`)}
  S.lookAtP(m,D.base);if(D.phase==='leave'&&m.unit.crew.every(c=>c===m||c._done))m._done=true;yield}}
// 진압팀장: 자기 대 공격 호스선(관창수·보조) 바로 옆에서 불 쪽을 보고 무전으로 지휘(옛: 3개 대 팀장이 차 앞 한 점에 모여 서 있었음)
function* leadGen(u,m){const ln=u.line;let p;
 if(ln&&ln.sp){const dx=D.base.x-ln.sp.x,dz=D.base.z-ln.sp.z,L=Math.hypot(dx,dz)||1;p=S.freeV(ln.bsp.clone().add(V(-dz/L*1.1,0,dx/L*1.1)))}
 else p=S.freeV(V(D.inside?1.6:D.base.x,0,D.inside?24.3:D.base.z+5));
 yield* walkT(m,p,true);S.lookAtP(m,D.base);S.play(m,'Idle');let t=0,on=false;
 while(!(D.phase==='leave'||D.phase==='done'||(D.phase==='roll'&&u.crew.every(c=>c===m||c._done)))){t+=G.dt;if(t>(on?2:5)){t=0;on=!on;if(S.RESP&&S.RESP.phone)S.RESP.phone(m,on)}S.lookAtP(m,D.base);yield}
 if(S.RESP&&S.RESP.phone)S.RESP.phone(m,false);m._done=true;while(true)yield}
function* checkGen(u,m){const back=S.freeV(crewSpot(u,2));const sp=spot(D.base,2.6,m.root.position,D.taken);yield* walkT(m,sp,true);S.lookAtP(m,D.base);S.replay(m,'PickUp');yield* S.sleep(1.2);
 S.log(`${m.name} — 현장 확인: 열화상 카메라로 잔불 점검, 연기 배출 · 이상 없음`,'flow');yield* S.sleep(1.5);D.checkDone=true;yield* walkT(m,back);S.lookAtP(m,u.g.position);m._done=true;S.play(m,'Idle');while(true)yield}
function* aideGen(u,m){yield* walkT(m,S.freeV(CP.clone().add(V(1.3,0,.6))));S.lookAtP(m,D.base);S.play(m,'Idle');S.log(`${m.name} — 상황판 작성: 출동 대수·대원 위치·급수 현황 기록`);yield* S.until(()=>D.phase==='leave'||D.phase==='done'||(D.phase==='roll'&&D.insideClear));m._done=true;while(true)yield}
// 공격 호스선 준비(관창 위치 미리 정함)
function lineSetup(u){const g=u.g;const fr=u.slot&&u.slot.lane==='P';/* 전용구역(칸 사이 0.7m, 뒤는 큰길 울타리)에 선 차는 뒤로 못 돌아감 → 앞 범퍼 방수구에서 호스 연결(뒤 호스베드에 대원이 갇혀 철수 못 하던 것) */
 const rear=g.localToWorld(V(0,0,fr?g.userData.zmax+.8:g.userData.zmin-.8)).setY(0);const bed=g.localToWorld(fr?V(0,.75,g.userData.zmax+.05):V(0,1.05,g.userData.zmin+.15));
 const r=4.6+(D.units.filter(x=>x.line).length%3)*.8;const sp=spot(D.base,r,rear,D.taken);const back=rear.clone().sub(sp).setY(0).normalize();const bsp=S.freeV(sp.clone().addScaledVector(back,1.3));D.taken.push(bsp);
 const ln={rear,bed,sp,bsp,h:null,atSpot:false,charged:false,noz:null,done:false};u.line=ln;return ln}
function* nozGen(u,m,ln){m._st='rear';yield* walkT(m,S.freeV(ln.rear),true);S.lookAtP(m,u.g.position);S.replay(m,'PickUp');yield* S.sleep(.9);
 if(D.phase!=='ops'||!fireLive()){ln.done=true;yield* walkT(m,S.freeV(crewSpot(u,2)));m._done=true;S.play(m,'Idle');while(true)yield}
 {let w=0;while(u.clearing&&w<40){w+=G.dt;yield}}/* 보조가 카트 치우는 동안 기다렸다 호스 끌어냄 */ln.h=hose2(ln.bed,ln.rear,'#ece3cb');ln.h.carrier=m;const nz=mkNozzle();S.holdItem(m,nz);S.log(`${u.name} 관창수·보조 — 호스베드에서 공격 호스 끌어내 진입`,'bad');
 m._st='toSpot';yield* walkT(m,ln.sp,true);m._st='atSpot';S.lookAtP(m,D.base);S.play(m,'Idle');ln.atSpot=true;
 yield* S.until(()=>ln.charged||D.phase!=='ops');
 if(D.phase==='ops'&&fireLive()){yield* S.sleep(.8);ln.noz={w:m,k:'water',big:true};F.noz.push(ln.noz);S.log(`${u.name} 관창 — 방수 개시`,'bad')}
 while(D.phase==='ops'&&fireLive()){S.lookAtP(m,D.base);yield}
 if(ln.noz&&F){const i=F.noz.indexOf(ln.noz);if(i>=0)F.noz.splice(i,1)}ln.noz=null;S.play(m,'Idle');
 m._st='waitRoll';yield* S.until(()=>D.phase==='roll'||D.phase==='leave');
 const st=g2(u,ln.rear);m._st='rollUp';yield* rollUp(m,ln.h,st);m._st='back';ln.done=true;S.log(`${u.name} 관창수 — 공격 호스 감아서 호스베드에 수납`);yield* walkT(m,S.freeV(crewSpot(u,2)));S.lookAtP(m,u.g.position);m._done=true;while(true)yield}
function g2(u,p){return p.clone()}
// 차 뒤·호스 나갈 길에 놓인 손수레(청소 카트 — 대피 때 그 자리에 두고 감)를 먼저 옆으로 치움: 호스가 카트를 뚫고 지나가던 문제
function segD(t,a,b){const bx=b.x-a.x,bz=b.z-a.z,L2=bx*bx+bz*bz||1;const k=Math.max(0,Math.min(1,((t.x-a.x)*bx+(t.z-a.z)*bz)/L2));return Math.hypot(t.x-(a.x+bx*k),t.z-(a.z+bz*k))}
function cartsNear(u){const K=window.__kitchen;if(!K||!K.CLN)return [];const g=u.g;const rear=g.localToWorld(V(0,0,g.userData.zmin-1)).setY(0);const sp=u.line&&u.line.sp;
 return K.CLN.filter(c=>c.cartAt==='floor'&&c.cart&&c.cart.visible!==false&&c.cart.parent===scene).filter(c=>{const q=c.cart.position;if(D2(q,rear)<4.5||D2(q,g.position)<g.userData.len*.5+2)return true;if(sp){const ax=rear.x,az=rear.z,bx=sp.x-ax,bz=sp.z-az,L2=bx*bx+bz*bz||1;const t=Math.max(0,Math.min(1,((q.x-ax)*bx+(q.z-az)*bz)/L2));return Math.hypot(q.x-(ax+bx*t),q.z-(az+bz*t))<1.6}return false})}
// 분류소·집결지에 남겨진 카트(청소원이 대피하며 그 자리에 둠) — 구조대원이 도착하자마자 치움(부상자 눕힐 자리)
function* clearTriageCarts(u,m){const K=window.__kitchen;if(!K||!K.CLN)return;const L=K.CLN.filter(c=>c.cartAt==='floor'&&c.cart&&c.cart.parent===scene&&(D2(c.cart.position,TRIAGE)<3.2||D2(c.cart.position,ASM)<3));if(L.length)yield* clearCarts0(u,m,L,TRIAGE)}
function* clearCarts(u,m){const L=cartsNear(u);if(!L.length)return;u.clearing=true;try{yield* clearCarts0(u,m,L)}finally{u.clearing=false}}
function* clearCarts0(u,m,L,ctr){for(const c of L){const q=c.cart.position.clone();const g={position:ctr||u.g.position};let best=null,bs=-1e9;
  for(let k=0;k<16;k++){const a=k/16*PI*2;for(const r of [2.5,3.5,4.5,6]){const t=V(q.x+Math.cos(a)*r,0,q.z+Math.sin(a)*r);if(t.z>44.5||D2(t,TRIAGE)<3||D2(t,ASM)<4.5||PS.some(sl=>Math.abs(t.x-sl.p.x)<2&&Math.abs(t.z-sl.p.z)<5))continue;if(OHYD.some(h=>D2(h.p,g.position)<14&&segD(t,g.position,h.p)<1.6))continue;/* 급수 호스(차→옥외소화전) 길도 피함 *//* 다른 소방차·구급차 자리, 정문 길목엔 안 둠 */if(window.CROWD&&((CROWD.solidAt&&CROWD.solidAt(t.x,t.z))||(CROWD.vehInside&&CROWD.vehInside(t.x,t.z,1.2))))continue;const sc=D2(t,g.position)+(u.line&&u.line.sp?Math.min(4,D2(t,u.line.sp)):0)-D2(t,q)*.3;if(sc>bs){bs=sc;best=t}}}
  if(!best){(FIRE.cartSkip=FIRE.cartSkip||[]).push([q.x,q.z]);continue}const d=m.root.position.clone().sub(q).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();yield* walkT(m,S.freeV(q.clone().addScaledVector(d,.8)),true);S.lookAtP(m,q);S.replay(m,'PickUp');yield* S.sleep(.6);
  m.root.attach(c.cart);c.cart.position.set(0,0,.75);c.cart.rotation.set(0,0,0);S.play(m,'Idle');yield* walkT(m,best,false);scene.attach(c.cart);c.cart.position.y=0;c.cart.rotation.set(0,c.cart.rotation.y,0);S.log(`${m.name} — 대피 때 남겨진 청소 카트를 호스·환자 자리 밖으로 옮김`);yield* S.sleep(.4)}}
function* mateGen(u,m,ln){yield* clearCarts(u,m);yield* S.sleep(.6);yield* walkT(m,S.freeV(ln.rear.clone().add(V(.9,0,0))),true);yield* S.until(()=>ln.h||ln.done);
 if(ln.h&&!ln.done){yield* S.sleep(1.2);yield* walkT(m,ln.bsp,true);ln.h.mate=m;ln.h.dirty=true;S.play(m,'Idle');while(!(D.phase==='roll'||D.phase==='leave'||ln.done)){S.lookAtP(m,D.base);yield}ln.h.mate=null;ln.h.dirty=true}
 yield* walkT(m,S.freeV(ln.rear.clone().add(V(-.9,0,0))));S.lookAtP(m,u.g.position);yield* S.until(()=>ln.done||D.phase==='leave');if(!ln.done){}S.replay(m,'PickUp');yield* S.sleep(.6);
 yield* walkT(m,S.freeV(crewSpot(u,3)));m._done=true;S.play(m,'Idle');while(true)yield}
function hydSide(h,from){const d=from.clone().sub(h.p).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();return {stand:S.freeV(h.p.clone().addScaledVector(d,.85)),out:h.p.clone().addScaledVector(d,.26).setY(.58)}}
// 차 옆 조작 자리: 원하는 쪽이 옆 차·벽에 막히면 반대쪽, 둘 다 막히면 차 앞(전용구역 칸 사이 0.7m)
function sideSpot(g,side,lz,gap){const C=window.CROWD;if(!(C&&C.vehDoor))return g.localToWorld(V(side*(g.userData.hw+gap),0,lz)).setY(0);const ok=p=>!(C.vehInside&&C.vehInside(p.x,p.z,.42))&&!(C.solidAt&&C.solidAt(p.x,p.z))&&!(C.gridOK&&!C.gridOK(p.x,p.z));/* 걸어갈 수 있는 바닥(격자)인지도 — 전용구역 동쪽 밖 등 */
 for(const p of [C.vehDoor(g,side,lz,gap),C.vehDoor(g,-side,lz,gap)])if(ok(p))return p;const b=C.vehBox(g);return g.localToWorld(V(side*.8,0,(b?b.z1:g.userData.zmax)+.6)).setY(0)}
function* pumpOpGen(u,m){const g=u.g;const panel=S.freeV(sideSpot(g,1,-.4,.45));/* 펌프 조작반 앞: 차 옆면(거울 포함 1.63m) 밖 0.45m — 옛 1.7m는 몸이 차체에 박힘 */const inlet=g.localToWorld(V(1.28,.7,.3));
 yield* walkT(m,panel);S.lookAtP(m,g.position);
 const hy=OHYD.filter(h=>!h.by&&D2(h.p,panel)<10).sort((a,b)=>D2(a.p,panel)-D2(b.p,panel))[0];
 if(hy&&fireLive()){hy.by=u;const hs=hydSide(hy,panel);S.replay(m,'PickUp');yield* S.sleep(.6);const h=hose2(inlet,g.localToWorld(V(1.4,0,.3)).setY(0),'#ece3cb');u.supply=h;h.carrier=m;
  yield* walkT(m,hs.stand);S.lookAtP(m,hy.p);S.replay(m,'PickUp');yield* S.sleep(1);h.carrier=null;h.endP=hs.out;h.dirty=true;hy.open=true;h.want=1;u.hyd=hy;u.hydS=hs;S.log(`${u.name} 펌프 조작 — 옥외소화전에 급수 호스 연결, 소화전 개방`,'bad');yield* S.sleep(.5);yield* walkT(m,panel)}
 S.lookAtP(m,g.position);S.play(m,'Idle');u.opReady=true;
 while(D.phase==='ops'){const ln=u.line;if(ln&&ln.atSpot&&!ln.charged&&fireLive()){S.replay(m,'PickUp');yield* S.sleep(.9);ln.charged=true;ln.h.want=1;S.log(`${u.name} 펌프 조작 — 펌프 가압, ${u.supply||u.fed?'급수받아':'차량 물탱크로'} 송수 시작`,'bad');S.play(m,'Idle')}yield}
 yield* S.until(()=>D.phase!=='ops'&&D.phase!=='check');if(u.line&&u.line.h){S.replay(m,'PickUp');yield* S.sleep(.6);u.line.h.want=0}
 if(u.line&&u.line.h)S.log(`${u.name} 펌프 조작 — 방수 중지, 펌프 정지·호스 배수`);
 yield* S.until(()=>D.phase==='roll'||D.phase==='leave');
 if(u.supply){yield* walkT(m,u.hydS.stand);S.lookAtP(m,u.hyd.p);S.replay(m,'PickUp');yield* S.sleep(.9);u.hyd.open=false;u.supply.want=0;S.log(`${u.name} 펌프 조작 — 소화전 잠금, 급수 호스 분리`);yield* S.sleep(.5);yield* rollUp(m,u.supply,panel);u.hyd.by=null;u.supply=null}
 yield* walkT(m,S.freeV(crewSpot(u,1)));m._done=true;S.play(m,'Idle');while(true)yield}
function* tankOpGen(u,m){const g=u.g;const out=g.localToWorld(V(-1.3,.7,g.userData.zmin+1)),outG=g.localToWorld(V(-1.5,0,g.userData.zmin+1)).setY(0);
 yield* walkT(m,S.freeV(outG));
 const tgt=D.units.filter(x=>x.kind==='pump'&&x.state==='park'&&!x.supply&&!x.fed).sort((a,b)=>D2(a.g.position,g.position)-D2(b.g.position,g.position))[0];
 if(tgt&&D.phase==='ops'){tgt.fed=u;S.replay(m,'PickUp');yield* S.sleep(.6);const h=hose2(out,outG,'#ece3cb');h.carrier=m;u.feed=h;const st=S.freeV(tgt.g.localToWorld(V(1.7,0,.6)).setY(0));
  yield* walkT(m,st);S.lookAtP(m,tgt.g.position);S.replay(m,'PickUp');yield* S.sleep(1);h.carrier=null;h.endP=tgt.g.localToWorld(V(1.28,.7,.9));h.dirty=true;h.want=1;S.log(`${u.name} — ${tgt.name}에 급수 중계 호스 연결, 물 보충 시작`,'bad');yield* walkT(m,S.freeV(outG))}
 S.lookAtP(m,g.position);S.play(m,'Idle');yield* S.until(()=>D.phase==='roll'||D.phase==='leave');
 if(u.feed){u.feed.want=0;yield* rollUp(m,u.feed,outG);u.feed=null;if(tgt)tgt.fed=null}yield* walkT(m,S.freeV(crewSpot(u,0)));m._done=true;S.play(m,'Idle');while(true)yield}
function* ladderGen(u,m){const g=u.g;yield* walkT(m,S.freeV(sideSpot(g,1,-u.g.userData.len*.3,.45)));S.lookAtP(m,g.position);S.replay(m,'PickUp');yield* S.sleep(.8);
 const lad=g.userData.ladder;if(lad&&D.phase==='ops'){S.log(`${u.name} — 아웃트리거 고정, 사다리 전개 (지붕 배연구 개방 대기)`,'bad');for(let t=0;t<1;t+=G.dt/4){lad.rotation.x=-.75*t;yield}}
 S.play(m,'Idle');yield* S.until(()=>D.phase==='roll'||D.phase==='leave');if(lad&&lad.rotation.x<-.01){for(let t=1;t>0;t-=G.dt/3.5){lad.rotation.x=-.75*t;yield}lad.rotation.x=0;S.log(`${u.name} — 사다리 수납`)}m._done=true;while(true)yield}
// 구조대: 인명 검색 → 요구조자 있으면 바스켓 들것으로 구출 → 환자 분류소까지
function rescueTeam(u){const [L,a,b]=u.crew;const st={a,b,searched:false,busy:false};u.rst=st;
 const unres=()=>D&&D.trapped.find(w=>w.cas&&!w.cas.rescued);
 L.override=(function*(){yield* walkT(L,S.freeV(V(D.inside?-1.6:D.base.x,0,D.inside?24.4:D.base.z+5)),true);S.lookAtP(L,D.base);S.play(L,'Idle');yield* S.until(()=>D.phase==='leave'||(st.searched&&!st.busy&&!unres()&&D.phase==='roll'));yield* m_done(L)})();
 a.override=(function*(){const ent=S.freeV(V(-1,0,24));const home=S.freeV(crewSpot(u,1));
  while(true){const vic=unres();
   if(vic){st.busy=true;vic.cas.rescued=true;st.vic=vic;S.log(`${u.name} — 요구조자 ${vic.name} 정보 받음, 2인 1조 공기호흡기 착용 후 진입`,'bad');yield* walkT(a,ent,true);
    const vp=vic.root.position.clone().setY(0);const d=a.root.position.clone().sub(vp).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();
    yield* walkT(a,S.freeV(vp.clone().addScaledVector(d,1)),true);S.lookAtP(a,vp);st.ready=true;yield* S.until(()=>st.bReady);if(S.RESP&&S.RESP.crouch){S.RESP.crouch(a,true);S.RESP.crouch(b,true)}
    S.log(`${u.name} — 쓰러진 ${vic.name} 발견, 의식 없음 · 호흡 약함 → 바스켓 들것으로 구출`,'bad');yield* S.sleep(2.2);if(S.RESP&&S.RESP.crouch){S.RESP.crouch(a,false);S.RESP.crouch(b,false)}
    const str=S.EMS.mkStretcher('#ff6d00');S.EMS.lie(vic);S.EMS.placeStr(a,b,str,vp,Math.atan2(vp.x-a.root.position.x,vp.z-a.root.position.z));S.EMS.load(vic,str);
    yield* S.EMS.carry(a,b,str,S.freeV(TRIAGE.clone().add(V(.8,0,1.6))));S.EMS.unload(vic,str,TRIAGE);vic.cas.atT=true;st.attend=vic;S.log(`${u.name} — ${vic.name} 건물 밖 환자 분류소로 옮김, 구급대 올 때까지 대원 1명이 곁에서 기도·호흡 확인`,'bad');scene.remove(str);
    st.ready=false;st.bReady=false;st.busy=false;st.searched=true;continue}
   if(!st.searched&&D.phase==='ops'){S.log(`${u.name} — 구조대원 2인 1조, 공기호흡기 착용 후 인명 검색 진입`,'bad');yield* walkT(a,ent,true);
    for(const k of [0,1]){if(unres())break;const sp=spot(D.base,6.5+k,a.root.position,D.taken);yield* walkT(a,sp,true);S.lookAtP(a,D.base);S.replay(a,'PickUp');yield* S.sleep(.9);S.play(a,'Idle')}
    if(!unres())S.log(`${u.name} — 1차 내부 검색 완료, 남은 사람 없음 (계속 대기)`,'flow');st.searched=true;continue}
   st.searched=true;if(D2(a.root.position,home)>1)yield* walkT(a,home);S.lookAtP(a,u.g.position);S.play(a,'Idle');
   if(D.phase==='leave'||(D.phase==='roll'&&!unres()))break;yield}
  yield* m_done(a)})();
 b.override=(function*(){const home=S.freeV(crewSpot(u,2));yield* clearTriageCarts(u,b);
  while(true){if(st.attend&&!st.ready){/* 분류소에 눕힌 요구조자 곁을 지킴(구급대원이 맡거나 실을 때까지) */const v=st.attend,vp=v.root.position.clone().setY(0);yield* walkT(b,S.freeV(vp.clone().add(V(.85,0,.45))),true);S.lookAtP(b,vp);if(S.RESP&&S.RESP.crouch)S.RESP.crouch(b,true);
    while(!st.ready&&D.phase!=='leave'){const q=S.EMS&&S.EMS.inc&&S.EMS.inc.pats.find(x=>x.w===v);if(!q||q.assigned||q.loaded||!v.root.visible)break;S.lookAtP(b,vp);yield}if(S.RESP&&S.RESP.crouch)S.RESP.crouch(b,false);st.attend=null;continue}
   if(st.ready&&!st.bReady&&st.vic){const p=st.vic.root.position.clone().setY(0);const d=a.root.position.clone().sub(p).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();yield* walkT(b,S.freeV(p.clone().addScaledVector(d,-1)),true);S.lookAtP(b,p);st.bReady=true}
   else if(!st.ready&&(st.busy||(!st.searched&&D.phase==='ops'))){const tg=a.root.position.clone().add(V(.9,0,.9));if(D2(b.root.position,tg)>2.2){const gg=walkT(b,S.freeV(tg.setY(0)),true);for(let i=0;i<40;i++){if(gg.next().done||st.ready)break;yield}}}
   else if(!st.busy&&st.searched){if(D2(b.root.position,home)>1)yield* walkT(b,home);S.lookAtP(b,u.g.position);S.play(b,'Idle');if(D.phase==='leave'||(D.phase==='roll'&&!unres()))break}
   yield}
  yield* m_done(b)})()}
function* m_doneG(){while(true)yield}
function m_done(m){m._done=true;S.play(m,'Idle');return m_doneG()}
// 출발: 대원 탑승 → 후진으로 빠져나와 도로로
function* depart(u){const g=u.g;for(const m of u.crew){const p=crewSpot(u,u.crew.indexOf(m));m.override=(function*(){/* 차 옆 통로로 자기 문 앞까지 걸어간 뒤에만 탐(순간이동 없음) */if(window.CROWD&&CROWD.vehBoard)yield* CROWD.vehBoard(m,g,p,{maxT:240});else yield* walkT(m,S.freeV(p));m._board=true;crewFree(m)})()}
 yield* S.until(()=>u.crew.every(m=>!m.inUse)||!u.crew.length);yield* S.sleep(.8);
 {let t=0;while(exitBlocked(u)&&t<240){t+=G.dt;yield}}
 yield* leaveGate(u,g,u.slot);
 g.visible=false;const i=MOVERS.indexOf(g);if(i>=0)MOVERS.splice(i,1);freeSlot(u.slot);scene.remove(g);u.state='gone'}
function* deptDir(D){
 while(true){D.t+=G.dt;
  if(D.phase==='ops'&&!fireLive()&&D.units.some(u=>u.ready)){const c=D.cmd;const lines=D.units.some(u=>u.line&&u.line.h);
   if(lines){S.log(`${c?c.name:'소방대'} — 초진, 불길 잡힘 · 잔화 정리와 배연`,'bad');D.phase='over';yield* S.sleep(5);S.log(`${c?c.name:'소방대'} — 완진 선언 (화재 완전 진압)`,'bad');yield* S.sleep(2.5);D.phase='roll'}
   else{D.phase='check';const u=D.units.find(x=>x.kind==='pump'&&x.ready);if(u){const m=u.crew[2];if(u.line)u.line.done=true;m.override=checkGen(u,m)}else D.checkDone=true}}
  if(D.phase==='check'&&D.checkDone){D.phase='roll'}
  if(D.phase==='roll'){
   if(!D.insideClear&&D.units.every(u=>!u.line||!u.line.h||u.line.done)&&D.units.every(u=>u.kind!=='rescue'||u.state!=='park'||u.crew.every(m=>m._done))){D.insideClear=true;S.log(`${D.cmd?D.cmd.name:'소방대'} — 호스·장비 철수 완료, 관계자에게 현장 인계 (화재 구역 통제 유지)`,'flow')}
   const ems=S.EMS&&S.EMS.busy&&S.EMS.busy();const allDone=D.units.every(u=>u.state!=='park'||u.crew.every(m=>m._done||m===D.cmd));
   if(D.insideClear&&allDone&&!D.trapped.some(w=>w.cas&&!w.cas.atT&&!w.cas.done)){D.phase='leave';if(D.cmd)D.cmd._done=true;S.log('소방대 — 철수, 귀소','flow');
    const order=D.units.filter(u=>u.state==='park').sort((a,b)=>(b.slot.p.z-a.slot.p.z));for(let i=0;i<order.length;i++){PAR.push(depart(order[i]));yield* S.sleep(5.5)}}}
  if(D.phase==='leave'&&D.units.every(u=>u.state==='gone'||u.state==='wait')){if(D.units.every(u=>u.state==='gone')){D.phase='done';deptClear();return}}
  yield}}
function deptClear(){D=null}
function deptReset(){if(!D)return;D.units.forEach(u=>{gateFree(u);u.crew.forEach(crewFree);if(u.g){u.g.visible=false;scene.remove(u.g);const i=MOVERS.indexOf(u.g);if(i>=0)MOVERS.splice(i,1)}freeSlot(u.slot)});HOSE2.forEach(h=>h.dead=true);OHYD.forEach(h=>{h.by=null;h.open=false});D=null}
// 화재 부상자(대피 중 연기 흡입 등)
function* collapseGen(w,F){dropMine(w);const p=w.root.position.clone();const ex=EXITS.reduce((a,b)=>b.distanceTo(p)<a.distanceTo(p)?b:a);const mid=S.freeV(p.clone().lerp(ex.clone(),.35).setY(0));
 yield* walkT(w,mid,true);S.replay(w,'RecieveHit');yield* S.sleep(.6);S.replay(w,'Death');w.state='down';
 yield* S.sleep(4);if(D&&!D.trapped.includes(w))D.trapped.push(w);S.log(`반장 — 대피 인원 세는 중 ${w.name} 안 보임, 마지막에 ${F.T.where} 쪽에 있었음 → 119에 요구조자 1명 알림`,'bad');if(S.EMS)S.EMS.incident([{w,sev:'red',trapped:true}],{T:TRIAGE,where:F.T.where});while(true)yield}

// ================= 매 프레임 =================
let last=performance.now(),blink=0,rcheck=0;
function sprinklers(){if(!F||!F.inside)return [];return HEADS.map(h=>[h,Math.hypot(h.x-F.base.x,h.z-F.base.z)]).filter(a=>a[1]<6.5).sort((a,b)=>a[1]-b[1]).slice(0,4).map(a=>a[0])}
function loop(now){requestAnimationFrame(loop);const rdt=Math.min((now-last)/1000,.05);last=now;const vdt=rdt*Math.min(Math.max(G.speed,1),2.5);blink+=rdt;
 const cv=$('c');if(cv)POOLS.forEach(p=>p.mat.uniforms.uS.value=cv.height*.5);
 // 무작위 화재 (작업시간, 사고 없을 때, 1/900 per 분)
 if(!F&&!G.ev&&S.working()&&S.gridP&&G.fireDay!==G.day){const dm=rdt*.5*G.speed;if(Math.random()<dm/900)trigger()}
 /* 밤도 실제 빠르기라 16:50에 소방대가 갑자기 사라지던 것 → 저녁 18:30 안전장치 뒤에만(가 제안) */
 if(F&&(S.eveAfter?S.eveAfter(S.EVE.HARD):S.PH()==='밤')){hardReset()}
 if(!F&&D&&(S.eveAfter?S.eveAfter(S.EVE.HARD):S.PH()==='밤')){deptReset()}
 if(F){const f=F;f.t+=G.dt;if(f.phase==='evac'&&!f.tEv)f.tEv=f.t;
  if(f.dir){const r=f.dir.next();if(r.done)f.dir=null}
  if(F===f){
  if(f.kind==='forklift')f.base.copy(f.T.base());
  // 감지기
  if(!f.det&&f.t>f.detAt){f.det=true;if(f.inside||f.alarm)alarmOn('det');else{f.alarm=true;S.log('연기 확인 — 경비실에서 비상벨 울림','bad')}}
  // 스프링클러
  if(!f.sprOn&&f.inside&&f.size>f.T.spr&&f.phase!=='ext'){f.sprOn=true;f.spr=true;S.log('스프링클러 헤드 개방 — 물 뿌림','bad')}
  // 크기 변화: 성장 - 진화
  let sup=0;f.noz.forEach(n=>{if(n.k==='powder')sup+=f.outcome==='early'?.095:.04;else if(n.big)sup+=.17;else sup+=f.outcome==='hydrant'?.17:.02});if(f.spr)sup+=f.outcome==='evac'?.012:.03;if(f.cannon&&f.phase==='evac')sup+=.25;
  if(!f.out){f.size=Math.max(0,Math.min(f.T.max,f.size+(f.grow-sup)*G.dt));f.maxS=Math.max(f.maxS,f.size);if(f.size<=.03&&sup>0){f.out=true;f.size=0;f.tail=10}}
  }}
 PAR.forEach((g,i)=>{let d=false;try{d=g.next().done}catch(e){console.warn('fire PAR',e&&e.stack||e);d=true}if(d)PAR[i]=null});for(let i=PAR.length-1;i>=0;i--)if(!PAR[i])PAR.splice(i,1);
 for(let i=LATER.length-1;i>=0;i--){const l=LATER[i];l.s-=Math.max(G.dt,rdt);if(l.s<=0){LATER.splice(i,1);l.fn()}}
 visuals(rdt,vdt);POOLS.forEach(p=>stepPool(p,vdt));
 for(let i=HOSES.length-1;i>=0;i--)if(!updHose(HOSES[i]))HOSES.splice(i,1);
 for(let i=HOSE2.length-1;i>=0;i--)if(!updHose2(HOSE2[i],Math.max(G.dt,rdt*.5)))HOSE2.splice(i,1);
 for(let i=TAGS.length-1;i>=0;i--){const o=TAGS[i];o.s-=G.dt||rdt;const p=o.w.root.position;o.t.position.set(p.x,p.y+2.6,p.z);if(o.s<=0){scene.remove(o.t);TAGS.splice(i,1)}}
 HELM.forEach(o=>{let hb=o.m._hb;if(!hb){o.m.g.traverse(b=>{if(!hb&&b.isBone&&/head/i.test(b.name))hb=b});o.m._hb=hb||o.m.root}hb.getWorldPosition(TV);o.hm.position.set(TV.x,TV.y+.1,TV.z)});
}
function visuals(rdt,vdt){const f=F||FIRE.last;const live=F;
 // 경보
 const on=live&&live.alarm&&Math.sin(blink*12)>0;aLight.intensity=on?1.3:0;BTN.forEach(b=>{b.lamp.material.emissiveIntensity=on?2:(live&&live.alarm?.2:.5);b.bell.rotation.z=live&&live.alarm?Math.sin(blink*60)*.25:0});
 MOVERS.forEach((g,i)=>{const u=g.userData;if(!g.visible||!u.lbR)return;const on=Math.sin(blink*13+i*1.7)>0;u.lbR.forEach(m=>m.material.emissive.set(on?'#ff1010':'#000'));(u.lbB||[]).forEach(m=>m.material.emissive.set(on?'#000':'#1f4dff'))});
 if(truck.visible)truck.userData.lb.forEach((m,i)=>m.material.emissive.set(Math.sin(blink*14+i*PI)>0?(i?'#2244ff':'#ff0000'):'#000'));
 if(!f){fireG.visible=false;fLight.intensity=0;return}
 const s=live?f.size*Math.min(1,f.t/3):0;const b=f.base;fireG.position.copy(b);fireG.visible=s>.02;
 CL.forEach((c,k)=>{const need=[0,.6,1.1,1.7][k];const vis=s>need;c.g.visible=vis;if(!vis)return;const cs=(k?.7:1)*Math.min(2.3,.45+s*.6)*(k?Math.min(1,(s-need)*1.5+.3):1);
  const R=k?f.T.spread*(.6+s*.4):0;c.g.position.set(Math.cos(k*2.1)*R,0,Math.sin(k*2.1)*R);
  c.cs.forEach((m,j)=>{const r=[.55,.4,.24][j]*cs,h=[1.5,1.15,.75][j]*cs*(1+.28*Math.sin(blink*17+k*1.7+j*2.3)+.14*Math.sin(blink*29+j));m.scale.set(r*(1+.1*Math.sin(blink*23+j)),h,r);m.rotation.y+=rdt*(2+j);m.position.y=-.05})});
 fLight.position.set(b.x,b.y+1.2,b.z);fLight.intensity=s>.02?(1+s)*(1.1+.25*Math.sin(blink*21)+.15*Math.sin(blink*37)):0;
 if(live){scorch.position.set(b.x,b.y>1.2?.172:Math.max(.172,b.y-.3),b.z);scorch.scale.setScalar(.6+f.maxS*.9);scorch.material.opacity=Math.min(.75,.15+f.maxS*.4)}
 const ceil=f.inside?8.4:99;
 // 불꽃 입자
 if(s>.02){f.emA+=vdt*(18+28*s);while(f.emA>=1){f.emA--;const R=f.T.spread*(.4+s*.4);TV.set(b.x+rnd(-R,R),b.y+rnd(0,.3),b.z+rnd(-R,R));emit(FLAME,{p:TV,v:V(rnd(-.3,.3),1.6+s*.9+rnd(0,.8),rnd(-.3,.3)),life:rnd(.45,.85),s0:.35+.3*s,s1:.08,a0:.95,a1:0,c0:'#ffd54a',c1:'#ff3300',dr:.5})}
  if(f.T.sparks&&f.t<6){f.emC+=vdt*25;while(f.emC>=1){f.emC--;emit(FLAME,{p:b,v:V(rnd(-2,2),rnd(1,3.5),rnd(-.5,2)),life:rnd(.3,.6),s0:.12,s1:.05,a0:1,a1:.3,c0:'#fff3a0',c1:'#ffb300',g:9})}}}
 // 연기
 const sr=s>.02?(5+9*s):(f.tail>0?f.tail*.8:0);if(f.tail>0&&s<=.02)f.tail-=vdt;
 f.emB+=vdt*sr;while(f.emB>=1){f.emB--;const st=s<=.02;const R=f.T.spread*.6;TV.set(b.x+rnd(-R,R),b.y+.8+s*.5,b.z+rnd(-R,R));
  emit(SMOKE,{p:TV,v:V(rnd(-.35,.35)+.15,(st?.8:1.0+.35*s)+rnd(0,.4),rnd(-.35,.35)),life:rnd(5,7),s0:.7+.2*s,s1:2.6+1.2*s,a0:st?.35:.6,a1:0,fin:.12,c0:st?'#c8c8c8':'#3a3a3a',c1:st?'#e0e0e0':'#777',ceil,dr:.15})}
 if(!live)return;
 // 분사(분말·물)
 live.noz.forEach(n=>{const w=n.w;const o=w.root.localToWorld(V(0,1.0,.7));const tg=V(b.x,b.y+.35,b.z);const d=tg.clone().sub(o);const L=d.length();d.normalize();
  n.em=(n.em||0)+vdt*(n.k==='powder'?65:n.big?55:45);while(n.em>=1){n.em--;
   if(n.k==='powder')emit(SPRAY,{p:o,v:d.clone().multiplyScalar(L*1.7+rnd(0,1)).add(V(rnd(-.6,.6),rnd(-.3,.6),rnd(-.6,.6))),life:rnd(.9,1.2),s0:.3,s1:1.7,a0:.95,a1:0,c0:'#f4f7ff',c1:'#cfd6de',dr:1.5,g:.3});
   else{const sp=n.big?11:9;const tt=L/sp;emit(SPRAY,{p:o,v:d.clone().multiplyScalar(sp).add(V(rnd(-.35,.35),9.8*tt*.5+rnd(-.3,.3),rnd(-.35,.35))),life:Math.min(1.2,tt*1.15),s0:.22,s1:.42,a0:.95,a1:.5,c0:'#3d9be9',c1:'#a6d6f7',g:9.8,floor:true})}}});
 if(live.spr){sprinklers().forEach(h=>{h.em=(h.em||0)+vdt*12;while(h.em>=1){h.em--;emit(SPRAY,{p:h,v:V(rnd(-1.6,1.6),rnd(-1,0),rnd(-1.6,1.6)),life:1.6,s0:.2,s1:.24,a0:.95,a1:.6,c0:'#4aa8ec',c1:'#8cc8f0',g:9.8,floor:true})}})}
 if(live.cannon){const o=truck.localToWorld(V(0,3.4,-3.8));const d=V(b.x,b.y+.5,b.z).sub(o);const L=d.length();d.normalize();live.emK=(live.emK||0)+vdt*40;while(live.emK>=1){live.emK--;const tt=L/16;emit(SPRAY,{p:o,v:d.clone().multiplyScalar(16).add(V(0,9.8*tt*.5,0)),life:tt,s0:.3,s1:.5,a0:.95,a1:.5,c0:'#3d9be9',c1:'#a6d6f7',g:9.8,floor:true})}}
}
function hardReset(){const f=F;if(!f)return;busy.forEach((st,w)=>{restoreCarry(w,st);w.exempt=false});busy.clear();S.extras.forEach(e=>{if(e.role==='구급대원'&&e.override&&!G.ev){e.override=null;e.root.visible=false;e.exempt=false}});HELM.forEach(o=>scene.remove(o.hm));HELM.length=0;
 PAR.length=0;truck.visible=false;f.hoses.forEach(h=>h.dead=true);deptReset();endFire(true);if(FIRE.last)FIRE.last.tail=0}
requestAnimationFrame(loop);

// 소방차·구급차 자리 사람 통로 검사(RULES 1.2m): 대원이 내리는 옆면 중 적어도 한쪽 + 뒤(호스) — 전용구역 P는 옆이 다른 소방차라 앞(마당 쪽)
function slotClearance(MIN=1.2){const C=window.CROWD;if(!C||!C.spotClear)return [];const dim=sl=>sl.amb?[1.15,2.9,2.8]:sl.id==='D1'?[1.18,2.33,2.39]:[1.63,4.33,4.4];
 return PS.map(sl=>{const [hw,zf,zb]=dim(sl);const r=C.spotClear(sl.p.x,sl.p.z,-PI,hw,zf,zb);r.name=sl.id;r.ok=Math.max(r.L,r.R)>=MIN&&(sl.lane==='P'?r.F>=MIN:true);return r})}
const FIRE={slotClearance,PS,RP,GL,spawnClear,gateIn,gateFree,leaveGate,waitSlot,enterBlocked,exitBlocked,trigger,kinds:KLIST,get active(){return !!F},get state(){return F},last:null,HYD,BTN,EXT,truck,get trucks(){return MOVERS},claimSlot,freeSlot,routeIn,routeOut,drv,vModel,unbusy:w=>busy.delete(w),walkT,TRIAGE,OHYD,get dept(){return D},HOSE2};
S.FIRE=FIRE;window.__fire=(k,o)=>trigger(k,Object.assign({force:true},o||{}));
})();
