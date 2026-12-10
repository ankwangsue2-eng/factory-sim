// 경비실·경비원·차단기 + 사무동 실내 꾸미기·사무직 행동 (site.js) — index.html 본 스크립트 뒤(fire.js 다음)에 불러옴
(function(){
const S=window.SIM;if(!S)return;
const {THREE,V}=S;const G=S.G,scene=S.scene;const PI=Math.PI;
const rnd=(a,b)=>a+Math.random()*(b-a);

// 사람 모형이 다 불러와질 때까지 기다림
const ready=()=>S.OFF&&S.OFF.length>=5&&S.TPL&&S.TPL.suit&&S.gridP;
if(ready())init();else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},300)}

function init(){
// ================= 공용 도우미 =================
const GC={};const geo=(k,f)=>GC[k]||(GC[k]=f());
const MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
const std=(c,r=.7,m=0,o={})=>mat('s'+c+r+m+JSON.stringify(o),()=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}));
const basic=(k,o)=>mat('b'+k,()=>new THREE.MeshBasicMaterial(o));
function tex(w,h,draw,rep){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
// 모서리 둥근 상자 (윗면에서 본 둥근 사각형 + 얇은 베벨)
function rrGeo(w,h,d,r){return geo(`rr${w}_${h}_${d}_${r}`,()=>{const b=Math.min(r*.6,h*.3,.02);const ww=w-2*b,dd=d-2*b,rr=Math.max(.001,Math.min(r,ww/2-.001,dd/2-.001));
 const s=new THREE.Shape();const x0=-ww/2,y0=-dd/2;s.moveTo(x0+rr,y0);s.lineTo(x0+ww-rr,y0);s.quadraticCurveTo(x0+ww,y0,x0+ww,y0+rr);s.lineTo(x0+ww,y0+dd-rr);s.quadraticCurveTo(x0+ww,y0+dd,x0+ww-rr,y0+dd);s.lineTo(x0+rr,y0+dd);s.quadraticCurveTo(x0,y0+dd,x0,y0+dd-rr);s.lineTo(x0,y0+rr);s.quadraticCurveTo(x0,y0,x0+rr,y0);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.rotateX(-PI/2);g.translate(0,-(h-2*b)/2,0);
 // 윗면 UV를 미터 단위로
 return g})}
function add(g,m,x,y,z,p,ry=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o}
const B=(w,h,d,m,x,y,z,p,ry)=>add(geo(`b${w}_${h}_${d}`,()=>new THREE.BoxGeometry(w,h,d)),m,x,y,z,p,ry);
const RB=(w,h,d,r,m,x,y,z,p,ry)=>add(rrGeo(w,h,d,r),m,x,y,z,p,ry);
const C=(r1,r2,h,m,x,y,z,p,seg=14)=>add(geo(`c${r1}_${r2}_${h}_${seg}`,()=>new THREE.CylinderGeometry(r1,r2,h,seg)),m,x,y,z,p);
const PL=(w,h,m,x,y,z,p,ry=0,rx=0)=>{const o=add(geo(`p${w}_${h}`,()=>new THREE.PlaneGeometry(w,h)),m,x,y,z,p,ry);o.rotation.x=rx;return o};
function dyn(o){o.userData.dyn=true;o.traverse&&o.traverse(c=>c.userData.dyn=true);return o}
// 정적 물건을 재질별로 합쳐 그리기 호출을 줄임
function mergeStatic(root){root.updateMatrixWorld(true);const bk=new Map();const v=new THREE.Vector3(),sc=new THREE.Vector3();
 root.traverse(o=>{if(!o.isMesh||o.userData.dyn)return;let p=o.parent,skip=false;while(p&&p!==root){if(p.userData.dyn)skip=true;p=p.parent}if(skip)return;
  o.geometry.computeBoundingBox();const s=o.geometry.boundingBox.getSize(v);o.getWorldScale(sc);const big=Math.max(s.x*sc.x,s.y*sc.y,s.z*sc.z)>=.55&&!o.material.transparent&&!o.userData.noShadow;
  const k=o.material.uuid+(big?'s':'n');if(!bk.has(k))bk.set(k,{m:o.material,sh:big,list:[]});bk.get(k).list.push(o)});
 const out=new THREE.Group();
 bk.forEach(({m,sh,list})=>{let n=0;const gs=list.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);n+=g.attributes.position.count;return g});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;
  gs.forEach(g=>{const c=g.attributes.position.count;P.set(g.attributes.position.array,i*3);if(g.attributes.normal)N.set(g.attributes.normal.array,i*3);if(g.attributes.uv)U.set(g.attributes.uv.array,i*2);i+=c;g.dispose()});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();
  const me=new THREE.Mesh(bg,m);me.castShadow=sh;me.receiveShadow=!m.transparent;out.add(me)});
 // 움직이는 것들은 그대로 옮김
 const dyns=[];const findD=o=>{o.children.forEach(c=>{if(c.userData.dyn)dyns.push(c);else findD(c)})};findD(root);
 scene.add(out);dyns.forEach(o=>{const wp=new THREE.Vector3(),wq=new THREE.Quaternion();o.getWorldPosition(wp);o.getWorldQuaternion(wq);scene.add(o);o.position.copy(wp);o.quaternion.copy(wq);o.traverse(c=>{if(c.isMesh){c.castShadow=!!c.userData.cast;c.receiveShadow=true}})});
 return out}
function boneOf(p,n){let b=null;p.g.traverse(o=>{if(!b&&o.name===n)b=o});return b}
// 손에 쥐기 (뼈 크기 보정)
function toHand(p,obj,bone='FistR'){const b=boneOf(p,bone)||p.root;const s=new THREE.Vector3();b.getWorldScale(s);const g=new THREE.Group();g.scale.setScalar(1/s.x);g.add(obj);b.add(g);p._hand=g;return g}
function freeHand(p){if(p._hand){p._hand.parent&&p._hand.parent.remove(p._hand);p._hand=null}}
function hookMixer(p,fn){const u=p.mixer.update.bind(p.mixer);const bones=[];p.g.traverse(o=>{if(o.isBone)bones.push(o)});const snap=bones.map(b=>b.quaternion.clone());let dirty=false;p.mixer.update=dt=>{if(dirty){bones.forEach((b,i)=>b.quaternion.copy(snap[i]));dirty=false}const r=u(dt);bones.forEach((b,i)=>snap[i].copy(b.quaternion));fn(p,dt);dirty=true;return r}}

// ----- 재질 -----
const woodT=tex(256,256,(g,W,H)=>{g.fillStyle='#b48a62';g.fillRect(0,0,W,H);for(let i=0;i<70;i++){g.strokeStyle=`rgba(${90+Math.random()*40|0},${60+Math.random()*25|0},35,${.08+Math.random()*.12})`;g.lineWidth=1+Math.random()*2;g.beginPath();const y=Math.random()*H;g.moveTo(0,y);for(let x=0;x<=W;x+=32)g.lineTo(x,y+Math.sin(x*.03+i)*4);g.stroke()}},[1,1]);
const MW={
 wood:new THREE.MeshStandardMaterial({map:woodT,roughness:.55,metalness:0}),
 woodD:std('#6b4a35',.5),woodL:std('#d9c3a1',.6),
 alu:std('#b9c2ca',.32,.75),steel:std('#7c8790',.38,.7),chrome:std('#d7dde2',.18,.9),
 plast:std('#24292e',.45),plastG:std('#4a535b',.5),white:std('#f4f4f1',.55),offW:std('#e6e3dc',.7),
 fabG:std('#5f6b75',.95),fabB:std('#3a5878',.95),fabT:std('#6f8f8a',.95),leather:std('#3b2820',.42),
 glass:std('#bfe0f2',.05,.15,{transparent:true,opacity:.28,depthWrite:false}),
 paper:std('#fbfbf8',.9),green:std('#3f8f4a',.85,0,{flatShading:true}),greenD:std('#2e6b39',.85,0,{flatShading:true}),pot:std('#c9b8a2',.8),potD:std('#5b4a3f',.75),
 yel:std('#f2c230',.6),red:std('#d32f2f',.55),navy:std('#243247',.7),gold:std('#d4af37',.3,.8),concrete:std('#c9c6bf',.9),panel:std('#e9e6de',.75)};

// ================= 숨길 옛 물건 =================
const near=(o,x,y,z,t=.015)=>Math.abs(o.position.x-x)<t&&Math.abs(o.position.y-y)<t&&Math.abs(o.position.z-z)<t;
function hideAt(list){scene.children.forEach(o=>{if(!o.isMesh)return;for(const [x,y,z] of list)if(near(o,x,y,z)){o.visible=false;o.userData.siteHidden=true}})}
// 옛 경비실
hideAt([[8,1.3,42],[8,2.7,42],[8,2,43.52]]);
// 옛 사무동 가구
{const L=[[-43,.95,37.4],[-43,.55,36.98],[-43.3,1.2,37.6],[-43,.5,38.45],[-43,.85,38.75],[-45,.45,35],[-43.6,.35,35],[-45.7,1.2,37.8],[-41,.45,38.4],[-41,1.05,38.4],[-43,1.03,36.92],
  [-37,.78,36],[-38.3,.4,36],[-35.7,.4,36],[-34.2,1.6,36],[-34.25,1.95,36],[-35,.55,32.2],[-35,1.05,31.94],[-36.2,.55,25.5],[-35.6,1.25,25.5],[-36.6,1.2,25.5],[-36.2,1.8,25.12]];
 for(let i=0;i<3;i++)L.push([-45.6,.75,26+i*.7]);
 [[-44.5,27.2],[-44.5,30.6],[-40.8,27.2],[-40.8,30.6]].forEach(([x,z])=>L.push([x,.78,z],[x+.4,.4,z],[x+.3,1.1,z],[x,.82,z],[x+.46,.6,z]));
 hideAt(L)}
// 북쪽 벽(z=39)을 1.2m로 낮추고 위를 유리로 → 위에서 방 안이 보이게
scene.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&near(o,-40,1.4,39,.05)){const p=o.geometry.parameters;if(Math.abs(p.height-2.4)<.01){o.scale.y=.5;o.position.y=.8}}});

// ================= 1) 사무동 실내 =================
const off=new THREE.Group();
const FY=.2; // 사무동 바닥 윗면
// 카펫
const carpetT=(a,b,rep)=>tex(256,256,(g,W,H)=>{g.fillStyle=a;g.fillRect(0,0,W,H);for(let i=0;i<4000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;g.fillRect(Math.random()*W,Math.random()*H,2,2)}g.strokeStyle=b;g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,H);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(W,i*64);g.stroke()}},rep);
const cm=(t,o={})=>new THREE.MeshStandardMaterial({map:t,roughness:.98,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o});
PL(7.2,7.6,cm(carpetT('#56646e','rgba(0,0,0,.18)',[3.6,3.8])),-42.2,FY+.005,29.0,off,0,-PI/2);
PL(3.0,2.0,cm(tex(256,170,(g,W,H)=>{g.fillStyle='#7a2f2f';g.fillRect(0,0,W,H);g.strokeStyle='#d9b77a';g.lineWidth=8;g.strokeRect(14,14,W-28,H-28);g.lineWidth=2;g.strokeRect(30,30,W-60,H-60)})),-44.3,FY+.006,35.1,off,0,-PI/2);
PL(4.6,3.0,cm(tex(256,170,(g,W,H)=>{g.fillStyle='#3b4b5e';g.fillRect(0,0,W,H);g.strokeStyle='#6c7f93';g.lineWidth=6;g.strokeRect(10,10,W-20,H-20)})),-37,FY+.006,36,off,0,-PI/2);

// 사무용 의자: 앉는 사람 엉덩이 자리(seat)에 맞춰 놓음. f=앉은 사람이 보는 방향
function chair(x,z,f,kind='mesh'){const g=new THREE.Group();g.position.set(x,FY,z);g.rotation.y=f;off.add(g);
 const fab=kind==='boss'?MW.leather:kind==='meet'?MW.fabT:MW.fabG;
 for(let i=0;i<5;i++){const a=i/5*PI*2;const l=B(.03,.03,.3,MW.plast,Math.sin(a)*.15,.06,Math.cos(a)*.15,g);l.rotation.y=a;C(.025,.025,.04,MW.plast,Math.sin(a)*.29,.025,Math.cos(a)*.29,g,8)}
 C(.03,.03,.28,MW.chrome,0,.22,0,g,8);
 RB(.48,.08,.46,.06,fab,0,.4,0,g);
 const bh=kind==='boss'?.75:.52;RB(.46,bh,.07,.05,fab,0,.42+bh/2+.04,-.25,g);B(.04,.18,.04,MW.plast,0,.48,-.22,g);
 if(kind!=='meet'){[-1,1].forEach(s=>{B(.03,.16,.03,MW.plast,s*.25,.5,-.02,g);RB(.06,.03,.26,.015,MW.plast,s*.25,.59,-.02,g)})}
 return g}
// 앉는 자리(p, f) → 의자는 엉덩이 쪽(뒤로 .27)
function chairFor(p,f,kind){return chair(p.x-Math.sin(f)*.27,p.z-Math.cos(f)*.27,f,kind)}

// 사무 책상 4개 (앉는 사람은 -x를 봄, 모니터는 +x를 향해 보이게)
// 2026-12-10 2단계: 8개(두 줄 × 4, 책상 길이 1.35 m — 붙여 놓은 줄책상). 보건관리자는 복지관 3층 보건실 책상(아래 OSEAT.desk에 따로)
const DL=1.35,DZ=[26.55,27.9,29.25,30.6];
const DESKS=[['생산팀장',-44.5,DZ[0]],['품질팀장',-44.5,DZ[1]],['생산관리',-44.5,DZ[2]],['구매·자재',-44.5,DZ[3]],['안전관리자',-40.8,DZ[0]],['경리',-40.8,DZ[1]],['영업',-40.8,DZ[2]],['인사·총무',-40.8,DZ[3]]];
const OSEAT={boss:{p:V(-43,0,38.3),f:PI},desk:{},meet:[[-38.2,35.1,0],[-37,35.1,0],[-35.8,35.1,0],[-38.2,36.9,PI],[-37,36.9,PI],[-35.8,36.9,PI],[-39.05,36,PI/2],[-34.95,36,-PI/2]]/* 끝자리 2(2026-12-10 사무직 늘림 — 회의 8명) */.map(([x,z,f])=>({p:V(x,0,z),f,used:null}))};
const SCREENS=[];const deskCup={},deskPaper={};
function screenTex(kind){return tex(256,160,(g,W,H)=>{g.fillStyle='#0e1a26';g.fillRect(0,0,W,H);
 if(kind==='xls'){g.fillStyle='#f5f7fa';g.fillRect(6,16,W-12,H-22);g.fillStyle='#1e7145';g.fillRect(6,6,W-12,10);g.strokeStyle='#c9d1d9';for(let x=6;x<W;x+=30){g.beginPath();g.moveTo(x,16);g.lineTo(x,H-6);g.stroke()}for(let y=16;y<H;y+=10){g.beginPath();g.moveTo(6,y);g.lineTo(W-6,y);g.stroke()}g.fillStyle='#2e7d32';for(let i=0;i<8;i++)g.fillRect(40+i*24,H-20-Math.random()*60,14,8)}
 else if(kind==='chart'){g.fillStyle='#ffffff';g.fillRect(6,6,W-12,H-12);g.fillStyle='#1565c0';for(let i=0;i<7;i++){const h=30+Math.random()*80;g.fillRect(24+i*30,H-16-h,18,h)}g.strokeStyle='#e53935';g.lineWidth=3;g.beginPath();g.moveTo(20,90);for(let i=0;i<8;i++)g.lineTo(20+i*30,40+Math.random()*60);g.stroke()}
 else if(kind==='safety'){g.fillStyle='#fff8e1';g.fillRect(6,6,W-12,H-12);g.fillStyle='#2e7d32';g.fillRect(6,6,W-12,18);g.fillStyle='#fff';g.font='bold 13px sans-serif';g.fillText('안전점검 체크리스트',14,20);g.fillStyle='#37474f';for(let i=0;i<7;i++){g.fillRect(28,34+i*16,150,4);g.fillStyle=i%3?'#2e7d32':'#e53935';g.fillRect(14,31+i*16,9,9);g.fillStyle='#37474f'}}
 else{g.fillStyle='#eceff1';g.fillRect(6,6,W-12,H-12);g.fillStyle='#455a64';g.fillRect(6,6,60,H-12);g.fillStyle='#90a4ae';for(let i=0;i<9;i++)g.fillRect(74,14+i*14,150-Math.random()*60,5)}
 g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,0,W,H*.35)})}
function monitor(x,z,ry,kind,p=off,w=.56){const g=new THREE.Group();g.position.set(x,FY+.76,z);g.rotation.y=ry;p.add(g);
 RB(.2,.015,.16,.03,MW.plast,0,.008,0,g);B(.035,.22,.03,MW.plast,0,.12,-.03,g);RB(w,.34,.03,.012,MW.plast,0,.33,-.01,g);
 const s=PL(w-.04,.3,new THREE.MeshBasicMaterial({map:screenTex(kind),toneMapped:false}),0,.335,.007,g);s.userData.noShadow=true;SCREENS.push(s);return g}
DESKS.forEach(([role,x,z],k)=>{
 // 상판·다리·서랍
 RB(.92,.045,DL,.04,MW.wood,x,FY+.74,z,off);
 [[-.4,-.6],[-.4,.6],[.4,-.6],[.4,.6]].forEach(([a,b])=>B(.04,.72,.04,MW.alu,x+a,FY+.36,z+b,off));
 RB(.45,.55,.4,.03,MW.steel,x-.05,FY+.3,z-.48,off);[.12,.3,.46].forEach(y=>B(.3,.012,.01,MW.chrome,x+.18,FY+y,z-.48,off,PI/2));
 // 앞 칸막이(천) + 알루미늄 테두리
 RB(.05,.62,DL,.02,MW.fabB,x-.47,FY+.92,z,off);B(.06,.03,DL+.02,MW.alu,x-.47,FY+1.24,z,off);
 // 모니터·키보드·마우스·전화·서류·스탠드
 monitor(x-.2,z+.05,PI/2,['xls','chart','xls','mail','safety','xls','chart','mail'][k]);if(role==='경리')monitor(x-.2,z-.5,PI/2+.35,'xls',off,.46);
 RB(.14,.02,.42,.01,MW.plastG,x+.12,FY+.775,z+.05,off);B(.11,.004,.38,MW.plast,x+.12,FY+.788,z+.05,off);
 RB(.06,.02,.035,.012,MW.plastG,x+.15,FY+.775,z+.38,off);
 RB(.13,.04,.18,.02,MW.plast,x-.05,FY+.78,z-.42,off);B(.035,.03,.16,MW.plastG,x-.07,FY+.81,z-.42,off);
 const pp=dyn(new THREE.Group());pp.position.set(x+.08,FY+.77,z-.25);off.add(pp);for(let i=0;i<4;i++){const s=B(.21,.006,.3,MW.paper,0,i*.007,0,pp);s.rotation.y=(Math.random()-.5)*.25}deskPaper[role]=pp;
 B(.17,.06,.24,MW.plast,x-.28,FY+.8,z+.55,off);// 서류꽂이
 [0,1,2].forEach(i=>B(.012,.18,.22,std(['#1e88e5','#fbc02d','#e53935'][i],.8),x-.33+i*.04,FY+.88,z+.55,off));
 C(.06,.07,.02,MW.plast,x-.3,FY+.78,z-.58,off,10);const arm=C(.01,.01,.36,MW.plast,x-.3,FY+.96,z-.56,off,6);arm.rotation.x=.35;const hd=C(.03,.07,.08,MW.plast,x-.27,FY+1.12,z-.46,off,10);
 const bulb=dyn(C(.05,.05,.01,new THREE.MeshStandardMaterial({color:'#fff8e1',emissive:'#ffe9a8',emissiveIntensity:.25}),x-.27,FY+1.08,z-.46,off,10));bulb.userData.lamp=true;
 // 컵 (커피 다녀오면 보임)
 const cup=dyn(new THREE.Group());cup.position.set(x+.22,FY+.77,z-.45);off.add(cup);C(.035,.03,.09,MW.white,0,.045,0,cup,10);C(.03,.03,.005,std('#4e342e',.3),0,.088,0,cup,10);cup.visible=k%2===0;deskCup[role]=cup;
 // 이름표
 const nt=tex(256,64,(g,W,H)=>{g.fillStyle='#263238';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(role,W/2,H/2+2)});
 const np=PL(.26,.065,new THREE.MeshStandardMaterial({map:nt,roughness:.6}),x+.42,FY+.81,z+.45,off,PI/2,-.35);
 // 의자 (앉는 자리: 책상 동쪽, -x를 봄)
 const seat={p:V(x+.88,0,z),f:-PI/2};OSEAT.desk[role]=seat;chairFor(seat.p,seat.f);
});
// 서류장 (서쪽 벽 남쪽 끝, 옛 장 자리 장애물 안)
// (2026-12-10) 책상이 8개로 늘어 서쪽 벽 앞을 막아 → 동쪽 벽(출입문 북쪽 z 26.2~27.5)으로 옮김, 서랍은 서쪽(-x)을 봄
for(let i=0;i<2;i++){const z=26.5+i*.62;RB(.46,1.25,.6,.03,MW.steel,-34.37,FY+.63,z,off);for(let j=0;j<4;j++){B(.005,.26,.52,std('#9aa4ad',.5,.5),-34.61,FY+.2+j*.3,z,off);B(.01,.025,.14,MW.chrome,-34.62,FY+.3+j*.3,z,off)}}
RB(.3,.25,.22,.02,std('#1565c0',.6),-34.35,FY+1.38,26.45,off);RB(.3,.25,.22,.02,std('#e0e0e0',.6),-34.35,FY+1.38,27.0,off);
// 화이트보드: 생산 현황 (서쪽 벽, +x를 봄)
let wbTex,wbDraw;{wbDraw=(g,W,H)=>{g.fillStyle='#fdfdfd';g.fillRect(0,0,W,H);g.fillStyle='#1b1f24';g.font='bold 30px sans-serif';g.fillText('주간 생산 현황',18,40);g.font='16px sans-serif';g.fillStyle='#555';g.fillText(`${G.day}일차 · 오늘 생산 ${G.made} · 출고 ${G.shipped}`,18,66);
  const days=['월','화','수','목','금','토'];g.strokeStyle='#90a4ae';g.lineWidth=2;g.beginPath();g.moveTo(40,90);g.lineTo(40,H-34);g.lineTo(W-20,H-34);g.stroke();
  g.setLineDash([6,6]);g.strokeStyle='#e53935';g.beginPath();g.moveTo(40,120);g.lineTo(W-20,120);g.stroke();g.setLineDash([]);g.fillStyle='#e53935';g.fillText('목표',W-60,114);
  const vals=wbTex&&wbTex.userData.vals||days.map(()=>.45+Math.random()*.45);days.forEach((d,i)=>{const h=(H-130)*vals[i];g.fillStyle=i===days.length-1?'#43a047':'#1e88e5';g.fillRect(58+i*70,H-34-h,40,h);g.fillStyle='#333';g.fillText(d,70+i*70,H-12)});
  g.fillStyle='#1565c0';g.font='bold 18px sans-serif';g.fillText('무재해 '+G.safe+'일',W-150,40);if(wbTex)wbTex.userData.vals=vals;else wbDraw.vals=vals};
 wbTex=tex(512,300,wbDraw);wbTex.userData.vals=wbDraw.vals;
 RB(.05,1.04,2.04,.02,MW.alu,-45.88,FY+1.62,29.0,off);const wb=PL(1.96,.98,new THREE.MeshStandardMaterial({map:wbTex,roughness:.3}),-45.85,FY+1.62,29.0,off,PI/2);wb.userData.noShadow=true;
 B(.08,.03,1.2,MW.alu,-45.82,FY+1.1,29,off);[0,1,2].forEach(i=>B(.02,.02,.12,std(['#e53935','#1e88e5','#212121'][i],.5),-45.8,FY+1.13,28.6+i*.18,off,PI/2))}
// 벽시계 (G.t 따라 바늘이 돎)
const clk=new THREE.Group();clk.position.set(-45.88,FY+1.95,31.9);clk.rotation.y=PI/2;off.add(clk);
{const ct=tex(128,128,(g,W,H)=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#263238';g.lineWidth=6;g.stroke();g.fillStyle='#263238';for(let i=0;i<12;i++){const a=i/12*PI*2;g.fillRect(64+Math.sin(a)*50-2,64-Math.cos(a)*50-5,4,10)}});
 const face=add(geo('clkF',()=>new THREE.CircleGeometry(.2,24)),new THREE.MeshStandardMaterial({map:ct,roughness:.4}),0,0,.02,clk);C(.21,.21,.03,MW.plast,0,0,0,clk,24).rotation.x=PI/2;face.userData.noShadow=true}
const hH=dyn(new THREE.Group()),hM=dyn(new THREE.Group());[hH,hM].forEach((h,i)=>{h.position.set(-45.84,FY+1.95,31.9);h.rotation.y=PI/2;off.add(h);const m=B(.014,i?.17:.11,.006,MW.plast,0,i?.08:.05,0,h);m.userData.dyn=true});
// 화분
function plant(x,z,s=1,p=off,y=FY){C(.16*s,.12*s,.34*s,MW.pot,x,y+.17*s,z,p,12);C(.15*s,.15*s,.02,std('#4e342e',.9),x,y+.33*s,z,p,12);
 for(let i=0;i<6;i++){const a=i/6*PI*2;const l=add(geo('leaf',()=>new THREE.IcosahedronGeometry(.16,0)),i%2?MW.green:MW.greenD,x+Math.sin(a)*.1*s,y+(.55+Math.random()*.25)*s,z+Math.cos(a)*.1*s,p);l.scale.set(s*.9,s*1.5,s*.9)}
 add(geo('leafT',()=>new THREE.IcosahedronGeometry(.2,0)),MW.green,x,y+.85*s,z,p).scale.setScalar(s)}
plant(-45.55,32.5);plant(-39.4,25.45,.9);plant(-39.45,38.45);plant(-34.55,38.45,1.1);plant(-41.95,38.45,1.1);/* 사장실 동쪽 1.5m는 화장실 복도(officewc.js) */plant(-34.5,32.6,.8);
// 탕비실: 싱크대 겸 조리대 + 커피머신·정수기·냉장고
RB(2.0,.86,.6,.03,MW.offW,-36.2,FY+.43,25.5,off);RB(2.06,.04,.64,.02,std('#3c4348',.35,.2),-36.2,FY+.88,25.5,off);
[-36.9,-36.2,-35.5].forEach(x=>B(.005,.6,.55,std('#cfcac0',.6),x,FY+.43,25.81,off,PI/2));
B(.42,.02,.34,MW.chrome,-35.65,FY+.9,25.5,off);B(.36,.03,.28,std('#9aa3aa',.2,.8),-35.65,FY+.89,25.5,off);const tap=C(.015,.015,.25,MW.chrome,-35.65,FY+1.02,25.3,off,8);const sp=B(.02,.02,.14,MW.chrome,-35.65,FY+1.14,25.37,off);
RB(.3,.4,.32,.03,MW.plast,-36.85,FY+1.1,25.45,off);B(.24,.08,.02,std('#c0c6cc',.3,.7),-36.85,FY+1.2,25.62,off);C(.04,.035,.08,MW.white,-36.85,FY+.94,25.55,off,10);
const cmL=dyn(B(.03,.03,.01,new THREE.MeshBasicMaterial({color:'#4caf50'}),-36.75,FY+1.25,25.62,off));
C(.05,.04,.1,MW.white,-36.35,FY+.95,25.4,off,10);C(.05,.04,.1,std('#ef5350',.5),-36.22,FY+.95,25.45,off,10);
// 정수기
RB(.32,1.0,.32,.03,MW.white,-37.85,FY+.5,25.38,off);C(.12,.12,.36,std('#90caf9',.1,0,{transparent:true,opacity:.65}),-37.85,FY+1.2,25.38,off,14);B(.1,.06,.02,std('#2196f3',.4),-37.9,FY+.75,25.55,off);B(.1,.06,.02,MW.red,-37.8,FY+.75,25.55,off);
// 냉장고
RB(.66,1.6,.62,.04,std('#dfe3e6',.35,.3),-34.6,FY+.8,25.45,off);B(.66,.01,.01,std('#9aa3aa',.4,.5),-34.6,FY+1.12,25.77,off);B(.03,.35,.03,MW.chrome,-34.35,FY+1.35,25.79,off);B(.03,.25,.03,MW.chrome,-34.35,FY+.8,25.79,off);
// 복합기
RB(.72,.85,.56,.04,std('#e8eaec',.5),-35,FY+.42,32.2,off);RB(.74,.12,.58,.03,std('#cfd4d8',.5),-35,FY+.9,32.2,off);B(.5,.02,.32,MW.plast,-35,FY+.97,32.25,off);
B(.36,.05,.25,MW.paper,-35,FY+.62,31.85,off);B(.2,.08,.02,new THREE.MeshBasicMaterial({color:'#4fc3f7'}),-35.2,FY+.98,31.92,off);
// 사장실: 큰 원목 책상, 가죽 의자, 책장, 소파, 액자
RB(1.9,.06,.9,.05,MW.woodD,-43,FY+.75,37.4,off);RB(1.84,.66,.06,.03,MW.woodD,-43,FY+.38,36.98,off);RB(.06,.66,.84,.02,MW.woodD,-43.92,FY+.38,37.4,off);RB(.06,.66,.84,.02,MW.woodD,-42.08,FY+.38,37.4,off);
monitor(-43.25,37.5,0,'chart');RB(.4,.02,.13,.01,MW.plastG,-43.1,FY+.79,37.75,off);
const bnp=tex(256,64,(g,W,H)=>{g.fillStyle='#3e2723';g.fillRect(0,0,W,H);g.fillStyle='#d4af37';g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('대표이사',W/2,H/2+2)});
PL(.36,.08,new THREE.MeshStandardMaterial({map:bnp,roughness:.4}),-42.6,FY+.82,36.97,off,0,0);
chairFor(OSEAT.boss.p,OSEAT.boss.f,'boss');
RB(.4,2.0,1.0,.02,MW.woodD,-45.75,FY+1.0,37.8,off);
{const bc=['#b71c1c','#1565c0','#2e7d32','#f9a825','#4e342e','#37474f','#6a1b9a'];for(let s=0;s<4;s++){B(.36,.02,.94,MW.woodL,-45.72,FY+.3+s*.45,37.8,off);let z=37.35;while(z<38.2){const w=.04+Math.random()*.05,h=.25+Math.random()*.12;B(.24,h,w,std(bc[Math.random()*bc.length|0],.8),-45.66,FY+.31+s*.45+h/2,z+w/2,off);z+=w+.005}}}
// 소파 + 탁자
RB(.85,.42,2.0,.08,MW.leather,-45.3,FY+.21,35,off);RB(.25,.55,2.0,.08,MW.leather,-45.66,FY+.55,35,off);RB(.85,.5,.2,.06,MW.leather,-45.3,FY+.35,34.0,off);RB(.85,.5,.2,.06,MW.leather,-45.3,FY+.35,36.0,off);
RB(.9,.05,.55,.04,MW.wood,-43.6,FY+.38,35,off);[[-.38,-.22],[.38,-.22],[-.38,.22],[.38,.22]].forEach(([a,b])=>B(.03,.36,.03,MW.chrome,-43.6+a,FY+.18,35+b,off));
C(.04,.035,.08,MW.white,-43.75,FY+.45,35.1,off,10);C(.12,.12,.015,std('#f5f5f5',.3),-43.4,FY+.41,34.9,off,16);
// 회사 액자·사훈 (서쪽 벽, +x)
{const ft=tex(320,200,(g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle='#3e2723';g.textAlign='center';g.font='bold 30px serif';g.fillText('사 훈',W/2,48);g.font='22px serif';['안전은 모든 일의 시작','품질로 신뢰를 쌓는다','함께 성장하는 일터'].forEach((s,i)=>g.fillText(s,W/2,96+i*36))});
 RB(.04,.66,1.0,.015,MW.gold,-45.89,FY+1.75,35.1,off);PL(.9,.56,new THREE.MeshStandardMaterial({map:ft,roughness:.5}),-45.865,FY+1.75,35.1,off,PI/2).userData.noShadow=true}
// 회의실: 원목 테이블, 의자 6개, TV(서쪽 칸막이 벽, +x)
RB(3.0,.06,1.3,.25,MW.wood,-37,FY+.74,36,off);[-38.2,-35.8].forEach(x=>{C(.05,.05,.7,MW.chrome,x,FY+.36,36,off,10);RB(.6,.03,.4,.08,MW.chrome,x,FY+.02,36,off)});
OSEAT.meet.forEach(s=>chairFor(s.p,s.f,'meet'));
[[-38.2,35.6],[-36.4,36.4],[-35.6,35.6]].forEach(([x,z])=>{B(.21,.006,.3,MW.paper,x,FY+.775,z,off).rotation.y=Math.random()-.5;C(.035,.03,.09,MW.white,x+.25,FY+.82,z,off,10)});
C(.12,.12,.02,MW.plast,-37,FY+.78,36,off,16);// 회의용 전화
let tvTex;{tvTex=tex(320,180,(g,W,H)=>{g.fillStyle='#0d47a1';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 22px sans-serif';g.fillText('생산 회의',16,32);g.font='14px sans-serif';g.fillText('1. 금일 생산 목표 · 실적',18,64);g.fillText('2. 품질 불량 현황',18,88);g.fillText('3. 안전 — 지게차 동선 준수',18,112);g.fillStyle='#ffca28';g.fillRect(200,60,90,90);g.fillStyle='#0d47a1';g.font='bold 30px sans-serif';g.fillText('98%',212,118)});
 RB(.07,.62,1.06,.02,MW.plast,-39.84,FY+1.32,36,off);const tv=PL(1.0,.56,new THREE.MeshBasicMaterial({map:tvTex,toneMapped:false}),-39.80,FY+1.32,36,off,PI/2);tv.userData.noShadow=true;SCREENS.push(tv);
 RB(.36,.5,1.2,.03,MW.woodD,-39.72,FY+.25,36,off)}
// 출입문 매트 + 우산꽂이
PL(1.0,1.4,cm(tex(64,64,(g,W,H)=>{g.fillStyle='#37474f';g.fillRect(0,0,W,H);g.fillStyle='#455a64';for(let i=0;i<W;i+=6)g.fillRect(i,0,3,H)})),-34.7,FY+.007,29.2,off,0,-PI/2);
mergeStatic(off);

// ================= 2) 경비실 =================
const GH=new THREE.Group();GH.position.set(8,0,42);
const GY=.15;// 경비실 바닥 윗면
RB(3.3,.15,3.3,.06,MW.concrete,0,.075,0,GH);
const ghFloorM=cm(tex(128,128,(g,W,H)=>{g.fillStyle='#d8d3c8';g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,H);g.stroke();g.beginPath();g.moveTo(0,i*32);g.lineTo(W,i*32);g.stroke()}},[3,3]),{emissive:'#ffe2a8',emissiveIntensity:0});PL(2.9,2.9,ghFloorM,0,GY+.003,0,GH,0,-PI/2);
// 벽: 아래 판넬 + 유리 + 위 테두리, 모서리 기둥
const HW=1.5,TH=.14;
function sideWall(axis,c,a0,a1,glass=true){// axis 'x'면 x 방향 벽 (z=c 고정)
 const L=a1-a0,m=(a0+a1)/2;const put=(w,h,y,mt,thick=TH)=>axis==='x'?RB(w,h,thick,.03,mt,m,y,c,GH):RB(thick,h,w,.03,mt,c,y,m,GH);
 if(!glass){put(L,2.27,GY+1.135,MW.panel);return}
 put(L,.82,GY+.41,MW.panel);put(L,.05,GY+.84,MW.alu,TH+.04);
 put(L,1.16,GY+1.45,MW.glass,.03);put(L,.22,GY+2.16,MW.panel,TH+.02);put(L,.03,GY+2.04,MW.alu,.06);
 const n=Math.max(1,Math.round(L/.8));for(let i=1;i<n;i++){const t=a0+L*i/n;axis==='x'?B(.04,1.16,.06,MW.alu,t,GY+1.45,c,GH):B(.06,1.16,.04,MW.alu,c,GY+1.45,t,GH)}}
sideWall('x',-HW,-HW,HW);sideWall('x',HW,-HW,HW);sideWall('z',HW,-HW,HW);
sideWall('z',-HW,-HW,-.4);RB(TH,2.27,.78,.03,MW.panel,-HW,GY+1.135,-.01,GH);// 서쪽: 창 + 키함 벽 + 문(z .38~1.32)
B(TH+.02,.22,1.0,MW.panel,-HW,GY+2.16,.85,GH);B(TH+.02,.05,.96,MW.alu,-HW,GY+2.03,.85,GH);B(TH,.22,.18,MW.panel,-HW,GY+2.16,1.41,GH);B(TH,2.27,.18,MW.panel,-HW,GY+1.135,1.41,GH);
[[-HW,-HW],[HW,-HW],[-HW,HW],[HW,HW]].forEach(([x,z])=>RB(.2,2.42,.2,.05,MW.alu,x,GY+1.21,z,GH));
// 문 (열려 있음): 경첩 z=1.32
const door=dyn(new THREE.Group());door.position.set(-HW,GY,1.32);door.rotation.y=-1.25;GH.add(door);
B(.05,2.0,.92,MW.alu,0,1.0,-.46,door);B(.02,1.2,.74,MW.glass,0,1.3,-.46,door);C(.015,.015,.14,MW.chrome,-.05,1.0,-.82,door,8);
// 책상 (L자): 북쪽 CCTV 책상 + 서쪽 근무일지 책상
RB(1.95,.05,.58,.03,MW.wood,-.3,GY+.75,-1.12,GH);RB(.5,.05,1.15,.03,MW.wood,-1.13,GY+.75,-.25,GH);
RB(.4,.7,.5,.02,MW.steel,.42,GY+.36,-1.12,GH);B(.04,.72,.5,MW.alu,-1.25,GY+.36,-1.12,GH);B(.46,.72,.04,MW.alu,-1.13,GY+.36,.3,GH);
// CCTV 모니터 2x2 (화면은 남쪽 +z = 앉은 경비원 쪽)
const CCTV=[];{const rack=new THREE.Group();rack.position.set(-.38,GY+.78,-1.25);GH.add(rack);B(.9,.04,.2,MW.plast,0,.02,0,rack);B(.06,.75,.06,MW.plast,0,.4,-.05,rack);
 for(let r=0;r<2;r++)for(let c=0;c<2;c++){RB(.44,.29,.04,.01,MW.plast,(c-.5)*.45,.3+r*.3,0,rack);const cv=document.createElement('canvas');cv.width=128;cv.height=84;const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;
  const s=dyn(PL(.4,.25,new THREE.MeshBasicMaterial({map:t,toneMapped:false}),(c-.5)*.45,.3+r*.3,.022,rack));CCTV.push({cv,t,k:r*2+c})}}
// 전화기·근무일지·무전기·펜·컵
RB(.17,.05,.2,.02,MW.plast,-1.15,GY+.8,-.68,GH);B(.04,.035,.18,MW.plastG,-1.19,GY+.84,-.68,GH);C(.005,.005,.12,MW.plast,-1.08,GY+.8,-.56,GH,4).rotation.x=PI/2;
{const lt=tex(256,160,(g,W,H)=>{g.fillStyle='#fdfcf6';g.fillRect(0,0,W,H);g.fillStyle='#b0bec5';g.fillRect(W/2-2,0,4,H);g.fillStyle='#37474f';g.font='bold 14px sans-serif';g.fillText('출입 기록부',14,18);g.fillText('근무 일지',W/2+14,18);g.strokeStyle='#cfd8dc';for(let y=28;y<H;y+=12){g.beginPath();g.moveTo(8,y);g.lineTo(W-8,y);g.stroke()}g.fillStyle='#455a64';for(let i=0;i<7;i++){g.fillRect(12,32+i*12,40+Math.random()*60,3);g.fillRect(W/2+12,32+i*12,30+Math.random()*70,3)}});
 B(.3,.015,.42,std('#1a3d7c',.6),-1.1,GY+.78,-.1,GH);PL(.4,.27,new THREE.MeshStandardMaterial({map:lt,roughness:.9}),-1.1,GY+.79,-.1,GH,PI/2,-PI/2);
 B(.006,.006,.14,MW.plast,-1.0,GY+.795,.05,GH,.4);}
RB(.05,.16,.04,.01,MW.plast,-.95,GY+.85,-.95,GH);C(.004,.004,.08,MW.plast,-.94,GY+.97,-.95,GH,4);
C(.035,.03,.09,std('#fafafa',.4),.15,GY+.82,-.95,GH,10);
// 키 보관함 (동쪽 벽)
{const kb=new THREE.Group();kb.position.set(-HW+TH/2+.045,GY+1.5,-.01);kb.rotation.y=PI/2;GH.add(kb);RB(.5,.6,.08,.02,std('#78909c',.4,.5),0,0,0,kb);B(.46,.56,.01,MW.glass,0,0,.045,kb);
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){C(.006,.006,.03,MW.chrome,(c-1.5)*.1,.18-r*.17,.05,kb,4).rotation.x=PI/2;B(.03,.07,.01,std(['#e53935','#1e88e5','#43a047','#fbc02d'][c],.6),(c-1.5)*.1,.12-r*.17,.052,kb)}}
// 게시판·벽시계 (동쪽 벽)
{const nb=tex(256,180,(g,W,H)=>{g.fillStyle='#f5f5f5';g.fillRect(0,0,W,H);g.fillStyle='#1d3557';g.fillRect(0,0,W,44);g.fillStyle='#fff';g.font='bold 26px sans-serif';g.textAlign='center';g.fillText('방문객 출입 안내',W/2,31);g.fillStyle='#263238';g.font='18px sans-serif';['1. 경비실에서 출입 기록','2. 방문증·안전모 착용','3. 차량은 일단정지 후 진입'].forEach((t,i)=>g.fillText(t,W/2,78+i*34))});
 PL(.7,.5,new THREE.MeshStandardMaterial({map:nb,roughness:.9}),.55,GY+.45,HW+.075,GH,0)}
const gclk=new THREE.Group();gclk.position.set(-HW+TH/2+.015,GY+2.0,-.01);gclk.rotation.y=PI/2;GH.add(gclk);C(.12,.12,.025,MW.plast,0,0,0,gclk,20).rotation.x=PI/2;add(geo('gcf',()=>new THREE.CircleGeometry(.105,20)),MW.white,0,0,.014,gclk);
// 캐비닛 + 선풍기, 난로
RB(.45,.75,.45,.02,MW.steel,1.05,GY+.375,-1.05,GH);
{const fan=new THREE.Group();fan.position.set(1.05,GY+.75,-1.05);GH.add(fan);C(.09,.11,.03,MW.white,0,.015,0,fan,12);C(.015,.015,.3,MW.white,0,.17,0,fan,8);const hd=new THREE.Group();hd.position.set(0,.36,0);hd.rotation.y=PI*.8;fan.add(hd);C(.13,.13,.07,std('#e3f2fd',.3,0,{transparent:true,opacity:.55}),0,0,0,hd,16).rotation.x=PI/2;C(.04,.04,.08,MW.white,0,0,-.05,hd,10).rotation.x=PI/2;
 const bl=dyn(new THREE.Group());bl.position.set(0,0,.01);hd.add(bl);for(let i=0;i<3;i++){const b=B(.05,.2,.008,std('#90caf9',.4),0,0,0,bl);b.rotation.z=i*PI*2/3;b.position.set(Math.sin(i*PI*2/3)*.06,Math.cos(i*PI*2/3)*.06,0)}GH.userData.fanBlade=bl}
{RB(.4,.55,.22,.04,std('#eceff1',.4),1.05,GY+.3,1.05,GH);const glow=dyn(B(.3,.3,.01,new THREE.MeshStandardMaterial({color:'#ff7043',emissive:'#ff5722',emissiveIntensity:.6}),1.05,GY+.32,.935,GH));GH.userData.heater=glow;for(let i=0;i<4;i++)B(.32,.012,.012,MW.chrome,1.05,GY+.2+i*.08,.925,GH)}
// 경비원 의자 (앉는 자리: 북쪽 책상 앞, -z를 봄)
const GSEAT={p:V(-.35,0,-.7),f:PI};
{const c=new THREE.Group();c.position.set(GSEAT.p.x,GY,GSEAT.p.z+.27);c.rotation.y=PI;GH.add(c);
 for(let i=0;i<5;i++){const a=i/5*PI*2;const l=B(.03,.03,.3,MW.plast,Math.sin(a)*.15,.06,Math.cos(a)*.15,c);l.rotation.y=a}C(.03,.03,.28,MW.chrome,0,.22,0,c,8);RB(.48,.08,.46,.06,MW.navy,0,.4,0,c);RB(.46,.55,.07,.05,MW.navy,0,.72,-.25,c)}
// 천장 대신 위 테두리에 형광등 (밤에 켜짐)
const tube=dyn(B(1.6,.05,.08,new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#fff6d8',emissiveIntensity:.2}),0,GY+2.1,-HW+.12,GH));B(1.7,.04,.12,MW.alu,0,GY+2.14,-HW+.12,GH);
// 간판
{const st=tex(512,128,(g,W,H)=>{g.fillStyle='#1d3557';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='900 78px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('경 비 실',W/2,H/2+4)});const sm=new THREE.MeshStandardMaterial({map:st,roughness:.6});
 PL(1.6,.36,sm,0,GY+2.17,HW+.085,GH,0);PL(1.0,.22,sm,-HW-.085,GY+2.17,.85,GH,-PI/2)}
// CCTV 카메라 (모서리 기둥)
function camAt(x,y,z,ry,p){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);B(.04,.04,.18,MW.white,0,0,.08,g);RB(.12,.1,.24,.03,MW.white,0,-.06,.24,g);C(.035,.035,.03,MW.plast,0,-.06,.37,g,10).rotation.x=PI/2}
camAt(-HW-.1,GY+2.32,HW+.1,-PI*.75+PI,GH);camAt(HW+.1,GY+2.32,HW+.1,PI*.25,GH);
// 바깥: 화분, 소화기, 일단정지 표시
plant(-2.0,1.75,.8,GH,0);
{const fe=new THREE.Group();fe.position.set(-1.72,0,-.6);GH.add(fe);C(.08,.08,.45,MW.red,0,.25,0,fe,12);C(.04,.06,.06,MW.plast,0,.5,0,fe,8)}
mergeStatic(GH);
// 정지선·"일단정지" 바닥 글씨 (정문 바깥, 트럭 입구 바깥)
{const stopM=new THREE.MeshStandardMaterial({color:'#f4f1e6',roughness:.9,polygonOffset:true,polygonOffsetFactor:-2});
 const sT=tex(512,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='#f4f1e6';g.font='900 96px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('일단정지',W/2,H/2+6)});
 const sM=new THREE.MeshStandardMaterial({map:sT,transparent:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
 [[0,9.6],[20,15.6]].forEach(([x,w])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,.3),stopM);m.rotation.x=-PI/2;m.position.set(x,.08,47.15);scene.add(m);const t=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),sM);t.rotation.x=-PI/2;t.position.set(x,.081,48.0);scene.add(t)})}

// ================= 3) 차단기 =================
const stripeT=tex(256,16,(g,W,H)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffffff':'#e53935';g.fillRect(i*32,0,32,H)}},[1,1]);
const BAR=[];
function barrier(px,dir,L,cx,name){// dir: +1 팔이 +x로, -1 팔이 -x로
 const base=new THREE.Group();base.position.set(px,0,46.5);scene.add(base);
 const hm=std('#f2c230',.5,.2);const housing=RB(.42,1.05,.42,.06,hm,0,.525,0,base);housing.castShadow=true;B(.44,.12,.44,MW.plast,0,.98,0,base);B(.44,.08,.44,MW.plast,0,.3,0,base);RB(.5,.06,.5,.04,MW.concrete,0,.03,0,base);
 const led=new THREE.Mesh(geo('led',()=>new THREE.SphereGeometry(.05,10,8)),new THREE.MeshStandardMaterial({color:'#b71c1c',emissive:'#ff1744',emissiveIntensity:.9}));led.position.set(0,1.1,0);base.add(led);
 const t=stripeT.clone();t.needsUpdate=true;t.repeat.set(L/2,1);t.wrapS=THREE.RepeatWrapping;
 const arm=new THREE.Group();arm.position.set(px,1.0,46.5);scene.add(arm);
 const a=new THREE.Mesh(new THREE.BoxGeometry(L,.1,.07),new THREE.MeshStandardMaterial({map:t,roughness:.45}));a.position.x=dir*(L/2+.15);a.castShadow=true;arm.add(a);
 const cw=new THREE.Mesh(geo('cw',()=>new THREE.BoxGeometry(.35,.18,.12)),MW.plast);cw.position.x=-dir*.25;arm.add(cw);
 const tip=new THREE.Mesh(geo('tip',()=>new THREE.BoxGeometry(.12,.12,.09)),std('#e53935',.4));tip.position.x=dir*(L+.15);arm.add(tip);
 // 끝 받침대
 const rest=new THREE.Group();rest.position.set(px+dir*(L+.1),0,46.5);scene.add(rest);C(.04,.04,.92,MW.steel,0,.46,0,rest,8);B(.18,.06,.16,MW.yel,0,.95,0,rest);
 const b={name,px,dir,cx,arm,led,ang:0,want:0,x0:Math.min(px,px+dir*L),x1:Math.max(px,px+dir*L),veh:null};BAR.push(b);return b}
const gateBar=barrier(5.55,-1,10.2,0,'정문');
const truckA=barrier(11.55,1,8.1,20,'입출고'),truckB=barrier(28.45,-1,8.1,20,'입출고');

// ================= 4) 경비원 =================
const gd=S.makePerson('guard',{Black:'#1b2230',Shirt:'#2e3a4f',Details:'#dfe6ea',Skin:'#e2ae84',Hair:'#222'});
Object.assign(gd,{role:'경비원',name:'박경비',absent:0,dead:false,state:'in',exempt:true});
gd.root.visible=true;S.extras.push(gd);
// 모자 (머리뼈에 붙임, 서 있는 자세 기준으로 바로 세움)
{S.play(gd,'Idle');gd.mixer.update(.5);gd.root.position.set(0,0,0);gd.root.rotation.set(0,0,0);gd.root.updateMatrixWorld(true);
 const hb=boneOf(gd,'Head');if(hb){const hw=new THREE.Vector3();hb.getWorldPosition(hw);const q=new THREE.Quaternion();hb.getWorldQuaternion(q);const s=new THREE.Vector3();hb.getWorldScale(s);
  const cap=new THREE.Group();const cm2=std('#1f2b3d',.6),bm=std('#141c28',.5);
  const crown=new THREE.Mesh(geo('capC',()=>new THREE.CylinderGeometry(.15,.135,.1,18)),cm2);crown.position.y=.05;cap.add(crown);
  const band=new THREE.Mesh(geo('capB',()=>new THREE.CylinderGeometry(.137,.137,.035,18)),bm);band.position.y=.015;cap.add(band);
  const brim=new THREE.Mesh(geo('capR',()=>{const g=new THREE.CylinderGeometry(.12,.12,.012,16,1,false,-PI/2,PI);g.scale(1,1,.8);return g}),bm);brim.position.set(0,.0,.1);cap.add(brim);
  const badge=new THREE.Mesh(geo('capG',()=>new THREE.BoxGeometry(.045,.04,.01)),MW.gold);badge.position.set(0,.05,.142);cap.add(badge);
  cap.traverse(o=>{if(o.isMesh)o.castShadow=true});
  cap.scale.setScalar(1.7);const g=new THREE.Group();g.add(cap);hb.add(g);g.scale.setScalar(1/s.x);g.quaternion.copy(q.invert());
  const pos=hw.clone().add(V(0,.44,.02));const lp=hb.worldToLocal(pos.clone());g.position.copy(lp);gd.cap=g;gd.headGear=g/* ppe.js headOff/headOn: 잘 때·쉴 때 벗어 둠 */}}
const H2W=(x,z)=>V(8+x,0,42+z);
const SEATW=H2W(GSEAT.p.x,GSEAT.p.z);
const PTS={stand:H2W(.25,-.25),mid:H2W(.0,.75),doorIn:H2W(-1.15,.86),doorOut:V(5.85,0,42.86),gate:V(4.65,0,45.0),greet:V(-3.4,0,44.5),truckSpot:V(11.0,0,44.6)};
function inHouse(p){const x=p.root.position.x,z=p.root.position.z;return x>6.45&&x<9.55&&z>40.45&&z<43.55}
function seated(){return gd.cur==='SitDown'&&gd.root.position.distanceTo(SEATW.clone().setY(gd.root.position.y))<.15}
function placeSeated(){const p=gd.root.position;p.set(SEATW.x,.15,SEATW.z);S.face(gd,PI);S.replay(gd,'SitDown');gd.mixer.update(3)}
placeSeated();
// 집 안에서는 길찾기 대신 직선으로 걸음
function* stepTo(p,to,run=false){while(true){const pos=p.root.position;const d=to.clone().sub(pos);d.y=0;const L=d.length();if(L<.05){pos.x=to.x;pos.z=to.z;break}
 const dt=G.dt||0;S.play(p,run?'Run':'Walk');const s=Math.min(L,(run?3:1.3)*dt);pos.addScaledVector(d,s/L);pos.y=.15;const a=Math.atan2(d.x,d.z);let df=a-p.root.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));p.root.rotation.y+=df*Math.min(1,dt*12);yield}}
// 중단 가능한 걷기/기다리기
function* walkI(p,to,stop,run=false){const g=S.walk(p,to,run);while(true){if(stop&&stop())return false;const r=g.next();if(r.done)return true;yield}}
function* waitI(sec,stop){let a=0;while(a<sec){if(stop&&stop())return false;a+=G.dt;yield}return true}
function* standUp(){if(gd.cur==='SitDown'){S.replay(gd,'StandUp');yield* S.sleep(.8)}S.play(gd,'Idle')}
function* goOut(run){if(!inHouse(gd))return;yield* standUp();const p=gd.root.position;if(p.distanceTo(SEATW)<.6)yield* stepTo(gd,PTS.stand,run);yield* stepTo(gd,PTS.mid,run);yield* stepTo(gd,PTS.doorIn,run);yield* stepTo(gd,PTS.doorOut,run)}
function* goDesk(stop){if(seated())return true;if(!inHouse(gd)){const ok=yield* walkI(gd,PTS.doorOut,stop);if(!ok)return false;yield* stepTo(gd,PTS.doorIn);yield* stepTo(gd,PTS.mid)}
 yield* stepTo(gd,PTS.stand);yield* stepTo(gd,SEATW);S.face(gd,PI);S.replay(gd,'SitDown');gd.mixer.update(0);return true}
// 상태 판정
const EMV=()=>[S.amb,S.pol,S.insp,S.FIRE&&S.FIRE.truck,...(S.MOVERS||[])].filter(c=>c&&c.visible);
const VEH=()=>[S.truck,S.amb,S.pol,S.insp,...(S.SITE_VEHICLES||[]),...(S.MOVERS||[])].filter(c=>c&&c.visible);
function emergNear(){for(const c of EMV()){const d=Math.hypot(c.position.x,c.position.z-46.5);if(d<32&&!c.userData.gdDone)return c}return null}
const crisis=()=>!!(G.fire||G.ev);
const commute=()=>{const ph=S.PH();return ph==='출근'||ph==='퇴근'};
gd.nextPatrol=Math.max(G.t+20,8*60);gd.greeted=new Set();
function interrupt(){return (S.PH()==='작업'&&gd.brkDay!==G.day+'_'+(G.t<12*60?'a':'p')&&(G.t>=10*60&&G.t<10*60+40||G.t>=15*60&&G.t<15*60+30))||!!emergNear()||!!gd.outEvt||crisis()&&!gd.inCrisis||commute()&&!gd.inCommute||gd.truckEvt||(S.PH()!=='밤'&&!crisis()&&G.t>=gd.nextPatrol&&!commute())}
function* gateDuty(kind){gd.inCommute=kind==='greet';gd.inCrisis=kind==='guide';yield* goOut(kind==='guide');
 const spot=kind==='greet'?PTS.greet:PTS.gate;if(gd.root.position.distanceTo(spot)>.3)yield* walkI(gd,spot,()=>!!emergNear()||(kind==='greet'&&crisis()),kind==='guide');
 let wave=0;const cond=()=>kind==='greet'?commute()&&!crisis():crisis();
 while(cond()&&!emergNear()&&!gd.outEvt){const pos=gd.root.position;S.play(gd,gd.cur==='Victory'&&wave>0?'Victory':'Idle');
  if(kind==='greet'){let best=null,bd=7;for(const w of S.W){if(!w.root.visible||w.dead)continue;const d=w.root.position.distanceTo(pos);if(d<bd){bd=d;best=w}}
   if(best){S.lookAtP(gd,best.root.position);if(bd<3.4&&!gd.greeted.has(best)){gd.greeted.add(best);gd.nodT=.9;if(!gd.greetLog){gd.greetLog=1;S.log(S.PH()==='출근'?'경비원 박경비 — 정문에서 출근 인사 "안전하게 일하세요"':'경비원 박경비 — 퇴근 인사 "수고하셨습니다"','flow')}}}
   else S.face(gd,0)}
  else{// 비상: 길 쪽을 보고 차가 오면 손짓
   const c=VEH().find(v=>v.position.distanceTo(pos)<24);if(c){S.lookAtP(gd,c.position);wave-=G.dt;if(wave<=0){S.replay(gd,'Victory');wave=4}}else{S.face(gd,0);if(gd.cur==='Victory'&&wave<=0)S.play(gd,'Idle');wave-=G.dt}}
  yield}
 gd.inCommute=false;gd.inCrisis=false;gd.greetLog=0;S.play(gd,'Idle');yield}// 끝에 한 번은 쉼(바로 끝나도 guardBrain이 한 프레임에 계속 돌지 않게)
function* emergency(c){c.userData.gdDone=true;gd.inCrisis=true;yield* goOut(true);yield* walkI(gd,PTS.gate,null,true);
 const nm=c.userData.label||(c===S.amb?'구급차':c===S.pol?'경찰차':(S.FIRE&&c===S.FIRE.truck)?'소방차':'감독관 차량');S.log(`경비원 박경비 — ${nm} 정문 안내, 차단기 올림`,c===S.amb||/소방|펌프|구급|구조|물탱크|사다리|지휘/.test(nm)?'bad':'flow');
 let t=0;while(t<10&&c.visible){S.lookAtP(gd,c.position);if(gd.cur!=='Victory'||t%3.2<G.dt)S.replay(gd,'Victory');t+=G.dt;yield}
 S.play(gd,'Idle');gd.inCrisis=false}
function* truckCheck(){const c=S.truck;gd.truckEvt=0;
 if(inHouse(gd)){yield* standUp();yield* stepTo(gd,PTS.stand);S.lookAtP(gd,c.position);yield* waitI(1.2,()=>!!emergNear());S.replay(gd,'PickUp');yield* S.sleep(1.1)}
 else{S.lookAtP(gd,c.position);S.replay(gd,'PickUp');yield* S.sleep(1.1)}
 S.log('경비원 박경비 — 트럭 출입 확인, 출입 기록부 작성','flow');S.play(gd,'Idle')}
// 출고 트럭 출문 확인 (production.js가 S.SITE.checkOut(n)으로 요청 — 정지선에 선 트럭 조수석 쪽에서 반출증·거래명세서와 적재물 대조)
function* truckOut(){const ev=gd.outEvt;yield* goOut();const c=S.truck;if(c&&c.visible){const spot=S.freeV(c.localToWorld(V(-2.2,0,3.0)).setY(0));yield* walkI(gd,spot,()=>!!emergNear()||crisis());S.lookAtP(gd,c.position);S.replay(gd,'PickUp');yield* S.sleep(1.6);S.replay(gd,'PickUp');yield* S.sleep(1.0)}
 S.log(`경비원 박경비 — 출문 확인: 반출증·거래명세서와 적재물 대조${ev&&ev.n?` (완제품 ${ev.n}팔레트·결박 상태 이상 없음)`:' (빈 차)'} → 출문 기록부 작성, 차단기 올림`,'flow');if(ev)ev.done=true;gd.outEvt=null;S.play(gd,'Idle')}
const PATROL=[[V(-9,0,44.6),V(-9,0,40.5),V(3.6,0,39.8)],[V(12,0,44.4),V(27,0,44.4),V(27,0,40.2),V(12.2,0,39.6)]];
function* patrol(){gd.nextPatrol=G.t+rnd(80,100);const route=PATROL[gd.patK=(gd.patK||0)^1];const stop=()=>interrupt();
 if(!gd.patLog||Math.random()<.5){gd.patLog=1;S.log('경비원 박경비 — 울타리 순찰 '+(gd.patK?'(입출고 쪽)':'(정문 쪽)'),'flow')}
 yield* goOut();for(const p of route){const ok=yield* walkI(gd,S.freeV(p),()=>!!emergNear()||crisis()||gd.truckEvt);if(!ok)return;S.play(gd,'Idle');const base=gd.root.rotation.y;for(const d of [.9,-.9,0]){gd.root.rotation.y=base+d;yield* S.sleep(.4)}}}
function* deskWork(){const ok=yield* goDesk(()=>interrupt());if(!ok)return;gd.typing=true;
 while(!interrupt())yield;gd.typing=false}
// ----- 경비 전용실(facilities.js FAC.guardRoom, 2026-12-10): 낮 휴게(10:00·15:00 무렵 약 15분), 밤 교대(수면 ↔ 대기) -----
// 경비는 지금 1명(gd). STAGE2 3-4처럼 늘면 GUARDS에 넣으면 밤 시간을 나눠 한 명씩 잠(늘 한 명은 경비실 대기).
// 1명일 때: 격일 24시간 근무의 야간 휴게시간 00:00~04:00에 전용실 침대에서 잠(CCTV 경보는 대기실 모니터로).
// 2026-12-10: 밤도 낮과 같은 빠르기라 경비원은 밤에도 걸어 다님 — 경비실 의자로 걸어가 앉고, 밤 순찰(18:30·21:00·23:00·04:30·05:30)을 실제로 돌고,
// 수면실 침대 옆까지 걸어가 침대에 앉았다 눕고(약 1.2초), 일어날 때도 침대 옆에 서서 걸어 나옴(자리만 옮기는 순간이동 없음).
const GUARDS=[gd];
function sleepSlot(k,n){if(n<=1)return [0,240];const L=480/n,a=(22*60+k*L)%1440;return [a,(a+L)%1440]}
const inSlot=(t,[a,b])=>a<b?t>=a&&t<b:t>=a||t<b;
function wantSleep(w){const k=GUARDS.indexOf(w),n=GUARDS.length;if(k<0||S.PH()!=='밤')return false;if(n>1&&GUARDS.filter(o=>o!==w&&!o.sleeping).length<1)return false;return inSlot(G.t,sleepSlot(k,n))}
const LIE_Q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,-1),V(-1,0,0),V(0,1,0)));// 누운 자세(머리 -x, 얼굴 위)
function lieAt(bed){return V(bed.p.x+.85,.86,bed.p.z)}
function bedSide(bed){return V(bed.side.x,0,bed.side.z)}
// 침대 옆(side)에 서서 침대 쪽(+z)을 보고 → 앉았다 눕기: 자리·자세를 1.2초 동안 이어서 바꿈
function* lieDown(w,bed){S.play(w,'Idle');S.face(w,0);const q0=w.root.quaternion.clone(),p0=w.root.position.clone(),p1=lieAt(bed);S.replay(w,'SitDown');
 let t=0;while(t<1.2){t+=G.dt||.016;const k=Math.min(1,t/1.2),e=k*k*(3-2*k);w.root.position.lerpVectors(p0,p1,e);w.root.position.y=p0.y+(p1.y-p0.y)*Math.min(1,e*1.6);w.root.quaternion.slerpQuaternions(q0,LIE_Q,Math.max(0,(e-.25)/.75));w._yT=null;yield}
 S.play(w,'Idle');w.sleeping=true}
function* getUpW(w,bed){if(!w.sleeping)return;const q0=w.root.quaternion.clone(),p0=w.root.position.clone(),st=bedSide(bed).setY(.15);const q1=new THREE.Quaternion();// 서서 침대(+z) 보는 자세 = 회전 0
 let t=0;while(t<1.2){t+=G.dt||.016;const k=Math.min(1,t/1.2),e=k*k*(3-2*k);w.root.position.lerpVectors(p0,st,e);w.root.quaternion.slerpQuaternions(q0,q1,Math.min(1,e/.75));w._yT=null;yield}
 w.root.rotation.set(0,0,0);w.root.position.copy(st);w.sleeping=false;S.replay(w,'StandUp');yield* S.sleep(.8);S.play(w,'Idle')}
function getUp(w){if(!w.sleeping)return;w.sleeping=false;w.root.rotation.set(0,0,0);w.root.position.y=.15}// 비상(사고·화재)으로 바로 일어나야 할 때만
// 밤 순찰 시각(분) — 각 시각부터 30분 안에 시작, 하루 한 번씩
const NIGHT_PAT=[18*60+30,21*60,23*60,4*60+30,5*60+30];
const isNight=()=>S.nightAt?S.nightAt(G.t):S.PH()==='밤';
function patDue(){if(!isNight()||wantSleep(gd))return null;const d=G.t<12*60?G.day-1:G.day;/* 자정 넘어도 같은 밤 */for(const m of NIGHT_PAT){const k=d+'_'+m;if(G.t>=m&&G.t<m+30&&!(gd.npDone||(gd.npDone={}))[k])return k}return null}
const nStop=()=>!!emergNear()||crisis()||!isNight();
function* nightPatrol(){const L=[...PATROL[0],...PATROL[1]];S.log('경비원 — 야간 순찰(정문·입출고 쪽 울타리, 손전등)','flow');yield* goOut();
 for(const p of L){const ok=yield* walkI(gd,S.freeV(p),nStop);if(!ok)return;S.play(gd,'Idle');const base=gd.root.rotation.y;for(const d of [.9,-.9,0]){gd.root.rotation.y=base+d;yield* S.sleep(.5)}}}
// 모자 벗어 두는 곳(2026-12-10 광수 '경비원이 모자 쓴 채로 잠'): 잘 땐 수면실 머리맡 탁자(윗면 0.65), 낮 휴게 땐 CCTV 책상(윗면 0.89) 모니터 왼쪽 빈 곳.
// route = 경비실 밖(옆문)에서 그 자리까지 걷는 점들 — 비상으로 끊겨 모자를 두고 나왔으면 capBack이 이 길로 가서 다시 씀
const CAP_BED={p:V(5.95,.65,32.6),f:PI/2,stand:V(6.5,0,32.6),route:()=>[FAC.guardRoom.sideOut,FAC.guardRoom.sideIn,V(8.9,0,30.4)]};
const CAP_DESK={p:V(10.15,.89,25.55),f:-PI/2,route:()=>[FAC.guardRoom.sideOut,FAC.guardRoom.sideIn]};
function* capOffAt(pl){if(!window.PPE||!PPE.headOff)return;yield* PPE.headOff(gd,pl)}
function* capOnHere(){if(window.PPE&&PPE.headOn&&PPE.headAt&&PPE.headAt(gd))yield* PPE.headOn(gd)}
function* capBack(){const pl=window.PPE&&PPE.headPlace&&PPE.headPlace(gd);if(!pl){yield* capOnHere();return}const st=()=>!!emergNear()||crisis();
 yield* goOut();for(const q of pl.route())if(!(yield* walkI(gd,q,st)))return;if(!(yield* walkI(gd,pl.stand||V(R0().stand.x,0,R0().stand.z),st)))return;S.lookAtP(gd,pl.p);yield* capOnHere();
 const back=pl.route().reverse();for(const q of back)if(!(yield* walkI(gd,q,st)))return}
const R0=()=>FAC.guardRoom;
function* nightSleep(bed){const R=FAC.guardRoom;const stop=()=>!!emergNear()||crisis()||!wantSleep(gd);
 yield* goOut();if(!(yield* walkI(gd,R.sideOut,stop)))return;if(!(yield* walkI(gd,R.sideIn,stop)))return;if(!(yield* walkI(gd,V(8.9,0,30.4),stop)))return;
 if(!(yield* walkI(gd,CAP_BED.stand,stop)))return;S.face(gd,-PI/2);yield* capOffAt(CAP_BED);/* 머리맡 탁자에 모자 벗어 둠 */
 if(!(yield* walkI(gd,bedSide(bed),stop)))return;
 yield* lieDown(gd,bed);if(gd.sleepLog!==G.day){gd.sleepLog=G.day;S.log('경비원 — 야간 휴게시간(00~04시), 경비 전용실 수면실 침대에서 잠 · CCTV 경보 연결','life')}
 while(wantSleep(gd)&&!emergNear()&&!crisis())yield;
 if(emergNear()||crisis()){getUp(gd);gd.root.position.copy(bedSide(bed)).setY(.15);yield* walkI(gd,CAP_BED.stand,null,true);S.face(gd,-PI/2);yield* capOnHere();return}/* 비상: 뛰어가 모자 집어 쓰고 나감(약 2초) */
 yield* getUpW(gd,bed);yield* walkI(gd,CAP_BED.stand,()=>!!emergNear()||crisis());S.face(gd,-PI/2);yield* capOnHere();/* 머리맡 탁자 모자 집어 씀 */S.log('경비원 — 휴게 끝, 모자 다시 쓰고 세수하고 경비실로','life');yield* walkI(gd,V(8.9,0,30.4),()=>!!emergNear()||crisis());yield* walkI(gd,R.sideIn,()=>!!emergNear()||crisis());yield* walkI(gd,R.sideOut,()=>!!emergNear()||crisis())}
const brStop=()=>!!emergNear()||!!gd.outEvt||crisis()||!!gd.truckEvt||commute()||S.PH()!=='작업';
function* roomBreak(){const R=window.FAC&&FAC.guardRoom;gd.brk=(gd.brk||0)+1;if(!R)return;yield* goOut();
 if(!(yield* walkI(gd,R.sideOut,brStop)))return;if(!(yield* walkI(gd,R.sideIn,brStop)))return;
 /* 2026-12-10 광수: 의자를 껴안고 앉음 → 의자 옆(stand)까지 걸어와 의자 쪽으로 미끄러져 앉음. 엉덩이 위치는 index.html sitFix가 모든 사람 공통으로 맞춤 */const seat=V(R.chair.x,0,R.chair.z),st0=V(R.stand.x,0,R.stand.z);if(!(yield* walkI(gd,st0,brStop)))return;S.face(gd,PI/2);{const a=gd.root.position.clone();let t=0;while(t<.5){t+=G.dt||.016;const k=Math.min(1,t/.5);gd.root.position.x=a.x+(seat.x-a.x)*k;gd.root.position.z=a.z+(seat.z-a.z)*k;yield}}S.replay(gd,'SitDown');
 yield* S.sleep(.9);yield* capOffAt(Object.assign({stand:st0},CAP_DESK));/* 앉아서 모자 벗어 책상에 */S.log('경비원 박경비 — 경비 전용실에서 잠깐 휴게 (모자 벗어 책상에 두고 CCTV 모니터 보며 물 한 잔)','life');yield* waitI(30,brStop);if(!emergNear()&&!crisis())yield* capOnHere();/* 일어나기 전에 책상 모자 집어 씀(비상이면 두고 나감 → capBack) */S.replay(gd,'StandUp');yield* S.sleep(.9);{const a=gd.root.position.clone();let t=0;while(t<.5){t+=G.dt||.016;const k=Math.min(1,t/.5);gd.root.position.x=a.x+(st0.x-a.x)*k;gd.root.position.z=a.z+(st0.z-a.z)*k;yield}}S.play(gd,'Idle');
 yield* walkI(gd,R.sideIn,()=>!!emergNear()||crisis());yield* walkI(gd,R.sideOut,()=>!!emergNear()||crisis())}
function* guardBrain(){while(true){
  if(window.PPE&&PPE.headAt&&PPE.headAt(gd)&&!gd.sleeping&&!emergNear()&&!crisis()){yield* capBack();yield;continue}/* 비상으로 끊겨 모자를 두고 나왔으면 가서 다시 씀 */
  if(isNight()&&!emergNear()&&!crisis()){gd.typing=false;gd.nightOK=true;
   if(wantSleep(gd)&&window.FAC&&FAC.guardRoom&&FAC.guardRoom.beds.length){yield* nightSleep(FAC.guardRoom.beds[GUARDS.indexOf(gd)%FAC.guardRoom.beds.length]);yield;continue}
   if(gd.sleeping)getUp(gd);
   {const k=patDue();if(k){gd.npDone[k]=1;yield* nightPatrol();yield;continue}}
   if(!(yield* goDesk(()=>nStop()||wantSleep(gd)||!!patDue()))){yield;continue}
   gd.typing=true;while(isNight()&&!emergNear()&&!crisis()&&!wantSleep(gd)&&!patDue())yield;gd.typing=false;
   if(!isNight()){gd.nightOK=false;if(G.t<12*60)gd.nextPatrol=8*60}yield;continue}/* 밤인데 사고·구급차가 남아 있으면 아래 비상 처리로 */
  const c=emergNear();if(c){gd.typing=false;yield* emergency(c);continue}
  // 출문 요청이 먼저: 비상(사고·화재) 중 트럭 출문 요청(outEvt)이 오면 gateDuty('guide')가 한 번도 yield 없이 바로 끝나 이 루프가 같은 프레임에서 끝없이 돌아 화면이 멈췄음(3일차 15:40)
  if(gd.outEvt){gd.typing=false;yield* truckOut();continue}
  if(crisis()){gd.typing=false;yield* gateDuty('guide');yield;continue}
  if(commute()){gd.typing=false;if(S.PH()==='출근'&&gd.greetDay!==G.day){gd.greetDay=G.day;gd.greeted.clear()}if(S.PH()==='퇴근'&&gd.byeDay!==G.day){gd.byeDay=G.day;gd.greeted.clear()}yield* gateDuty('greet');continue}
  if(gd.outEvt){gd.typing=false;yield* truckOut();continue}
  if(gd.truckEvt){gd.typing=false;yield* truckCheck();continue}
  if(G.t>=gd.nextPatrol){gd.typing=false;yield* patrol();continue}
  if(S.PH()==='작업'&&gd.brkDay!==G.day+'_'+(G.t<12*60?'a':'p')&&(G.t>=10*60&&G.t<10*60+40||G.t>=15*60&&G.t<15*60+30)){gd.brkDay=G.day+'_'+(G.t<12*60?'a':'p');gd.typing=false;yield* roomBreak();continue}
  yield* deskWork();yield}}
gd.brain=guardBrain();
// 모자 높이·인사·글쓰기 몸짓
const gHead=boneOf(gd,'Head'),gArmR=boneOf(gd,'LowerArmR'),gArmL=boneOf(gd,'LowerArmL');
hookMixer(gd,(p,dt)=>{p._tt=(p._tt||0)+dt;
 if(p.nodT>0&&gHead){p.nodT-=dt;gHead.rotateX(Math.sin((.9-p.nodT)/.9*PI)*.45)}
 if(p.typing&&seated()&&gArmR){const k=Math.sin(p._tt*3.1)>.2?1:0;gArmR.rotateX(Math.sin(p._tt*9)*.07*k);if(gHead)gHead.rotateY(Math.sin(p._tt*.4)*.25)}});

// ================= 5) 사무직 하루 (원래 일정 그대로 + 자리 일·복합기·커피) =================
const OFF=S.OFF;const inMeeting=()=>G.t>=13*60+30&&G.t<13*60+55;
function* sitAt(w,seat,sec,stopIf){yield* S.walk(w,seat.p.clone());S.face(w,seat.f);S.replay(w,'SitDown');w.atSeat=seat;let a=0;while(a<sec&&!(stopIf&&stopIf())){a+=G.dt;yield}w.atSeat=null;S.replay(w,'StandUp');yield* S.sleep(.9);S.play(w,'Idle')}
function* tour(w,pts,stopSec=2,act2){for(const p of pts){if(S.PH()!=='작업'||G.stop)return;yield* S.walk(w,S.freeV(p));S.play(w,'Idle');if(act2)yield* act2(p);yield* S.sleep(stopSec)}}
const ERR={printer:{p:V(-35,0,31.3),f:0,item:'paper',msg:'복합기에서 서류 출력'},coffee:{p:V(-36.75,0,26.4),f:PI,item:'cup',msg:'탕비실에서 커피 한 잔'},water:{p:V(-37.85,0,26.15),f:PI,item:'cup',msg:'정수기 물 한 잔'},fridge:{p:V(-34.6,0,26.45),f:PI,item:'can',msg:'냉장고에서 음료'},shelf:{p:V(-45.05,0,37.75),f:-PI/2,item:'book',msg:'책장에서 자료 찾음'},cabinet:{p:V(-35.15,0,26.8),f:PI/2,item:'file',msg:'서류장에서 파일 꺼냄'}};
function mkItem(k){const g=new THREE.Group();if(k==='paper'||k==='file'){const m=new THREE.Mesh(geo('ip',()=>new THREE.BoxGeometry(.21,.02,.3)),k==='file'?std('#1e88e5',.7):MW.paper);m.position.set(0,-.02,.08);g.add(m)}
 else if(k==='book'){const m=new THREE.Mesh(geo('ib',()=>new THREE.BoxGeometry(.05,.24,.17)),std('#b71c1c',.8));m.position.set(0,0,.06);g.add(m)}
 else{const m=new THREE.Mesh(geo('ic',()=>new THREE.CylinderGeometry(.035,.03,.1,10)),k==='can'?std('#e53935',.3,.6):MW.white);m.position.set(0,0,.05);g.add(m)}g.traverse(o=>o.castShadow=false);return g}
function* errand(w,desk){const keys=w.role==='사장'?['shelf','coffee']:w.role==='경리'?['printer','printer','cabinet','coffee','water']:['printer','coffee','water','fridge','cabinet'];const k=keys[Math.random()*keys.length|0];const e=ERR[k];
 yield* S.walk(w,e.p.clone());S.face(w,e.f);if(k==='coffee'){S.play(w,'Idle');cmL.material.color.set('#ff9800');yield* S.sleep(2.2);cmL.material.color.set('#4caf50')}
 S.replay(w,'PickUp');yield* S.sleep(1.1);const it=mkItem(e.item);toHand(w,it);it.userData.site=true;w.siteItem=it;S.play(w,'Idle');
 if(Math.random()<.25)S.log(`${w.role} ${w.name} — ${e.msg}`,'flow');
 yield* S.walk(w,desk.p.clone());S.face(w,desk.f);freeHand(w);w.siteItem=null;
 if(e.item==='cup'&&deskCup[w.role])deskCup[w.role].visible=true;if(e.item==='paper'&&deskPaper[w.role]){const pp=deskPaper[w.role];if(pp.children.length<9){const s=new THREE.Mesh(geo('b0.21_0.006_0.3',()=>new THREE.BoxGeometry(.21,.006,.3)),MW.paper);s.position.y=pp.children.length*.007;s.rotation.y=(Math.random()-.5)*.3;pp.add(s)}}}
// 보건관리자 자리: 복지관 3층 보건실 책상(welfare.js, 의자 (-23.25, 38.9) 북쪽 책상을 봄) — 법정 보건관리자는 보건실에서 상담·응급처치(산안법 시행령 별표6)
function clinicDesk(){if(OSEAT.desk['보건관리자'])return OSEAT.desk['보건관리자'];const L=window.WELFARE&&WELFARE.LV;if(!L)return null;const d={p:V(-23.25,L[2],38.85),f:0};OSEAT.desk['보건관리자']=d;return d}
const A2=()=>window.STAGE2&&STAGE2.A;
function* visit(w,p,look,sec,msg){yield* S.walk(w,S.freeV(p));if(look)S.lookAtP(w,look);S.play(w,'Idle');yield* S.act(w,'PickUp',1.1);yield* S.sleep(sec||3);if(msg)S.log(msg,'flow')}
function* officeWork(w){const R=w.role;const desk=R==='사장'?OSEAT.boss:R==='보건관리자'?(clinicDesk()||OSEAT.desk['인사·총무']):OSEAT.desk[R];
 const deskSit=function*(sec,stop){yield* sitAt(w,desk,sec,stop);if(S.PH()==='작업'&&!G.stop&&!G.fire&&!G.ev&&!inMeeting()&&Math.random()<.4&&!(G.t>11*60+50&&G.t<12*60)&&G.t<15*60+50)yield* errand(w,desk)};
 while(true){
  if(G.stop){yield;continue}
  if(inMeeting()&&R!=='경리'&&R!=='보건관리자'){const s2=OSEAT.meet.find(x=>!x.used||x.used===w);if(s2){s2.used=w;if(!w.noteMeet&&R==='사장'){S.log('생산 회의 — 사장·팀장들 회의실 모임','flow')}w.noteMeet=1;yield* sitAt(w,s2,999,()=>!inMeeting());s2.used=null;continue}}
  if(R==='사장'){const h=Math.floor(G.t/60);if((h===10||h===14)&&w.tourH!==h){w.tourH=h;S.log('사장 — 공장 둘러봄','flow');yield* tour(w,S.PATROL?S.PATROL.ceo:[V(-6,0,17),V(-17,0,-5),V(-6,0,-11),V(8,0,-9),V(12,0,-2),V(21,0,8),V(8,0,16)],2.5);yield* S.walk(w,OSEAT.boss.p.clone());continue}
   yield* deskSit(30,()=>inMeeting())}
  else if(R==='생산팀장'){yield* deskSit(35,()=>inMeeting());if(S.PH()!=='작업')continue;
   yield* S.walk(w,S.freeV(V(-20,0,-19.5)));S.face(w,PI);S.play(w,'Idle');yield* S.sleep(2);
   const b=S.W.find(o=>o.role==='반장'&&o.root.visible&&!o.override);if(b){const p=b.root.position.clone();yield* S.walk(w,S.freeV(p.clone().add(V(1.2,0,0))));S.lookAtP(w,b.root.position);yield* S.sleep(3);if(Math.random()<.4)S.log('생산팀장 — 반장에게 오늘 목표량 확인','flow')}
   yield* S.walk(w,desk.p.clone())}
  else if(R==='품질팀장'){yield* deskSit(35,()=>inMeeting());if(S.PH()!=='작업')continue;
   yield* S.walk(w,S.PATROL?S.PATROL.qc.clone():S.freeV(V(16.8,0,-8.6)));S.lookAtP(w,S.PATROL?V(S.CONV_END,1.2,S.CONV_Z):S.PAL_ROBOT);yield* S.act(w,'PickUp',1.2);/* 지게차 구역 밖 라인 끝에서 샘플 */const ok=Math.random()<.9;S.log(ok?'품질팀장 — 완제품 샘플 검사, 합격':'품질팀장 — 샘플 불량 발견, 조립 라인에 재확인 지시','flow');
   if(!ok){yield* S.walk(w,S.freeV(V(0,0,-11)));yield* S.sleep(3)}yield* S.walk(w,desk.p.clone())}
  else if(R==='안전관리자'){yield* deskSit(25,()=>inMeeting());if(S.PH()!=='작업')continue;
   const pts=S.PATROL?S.PATROL.safety:[V(-17.5,0,-12),V(-26,0,-6),V(-6,0,-11),V(3,0,4),V(12.5,0,-6),V(21,0,7.5),V(20,0,20),V(-8,0,19)];let note=null;
   yield* tour(w,pts,1.6,function*(p){yield* S.act(w,'PickUp',.9);if(!note&&Math.random()<.2){note=['통로 적재물 정리 지시','안전모 턱끈 미착용 지적','소화기 앞 적재물 치움','프레스 방호장치 작동 확인','지게차 운전원 안전띠 확인'][Math.random()*5|0]}});
   S.log('안전관리자 순회점검 — '+(note||'이상 없음'),'flow');yield* S.walk(w,desk.p.clone())}
  else if(R==='경리'){if(S.TR.state==='docked'&&!w.didTruck){w.didTruck=1;yield* S.walk(w,S.freeV(V(14,0,26.5)));S.lookAtP(w,S.truck.position);yield* S.act(w,'PickUp',1.2);S.log('경리 — 트럭 기사에게 납품서·거래명세서 받음','flow');yield* S.walk(w,desk.p.clone())}
   if(S.TR.state==='away')w.didTruck=0;yield* deskSit(20,()=>S.TR.state==='docked'&&!w.didTruck)}
  // ---- 2단계 사무직(2026-12-10 2-b2) ----
  else if(R==='생산관리'){yield* deskSit(40,()=>inMeeting());if(S.PH()!=='작업')continue;const h=Math.floor(G.t/60);
   if((h===9||h===14)&&w.pmH!==h){w.pmH=h;const d=A2()&&A2().days&&A2().days[G.day]||{};yield* visit(w,V(74.5,0,-8.5),V(84,1.2,-8.5),4,`생산관리 ${w.name} — 2동 라인 진도 확인(오늘 브래킷 ${d.B||0}상자·레일 지그 ${d.R||0}개), 납기·출하 계획표 고침`);yield* S.walk(w,desk.p.clone())}
   else if((h===10||h===15)&&w.pmH1!==h){w.pmH1=h;yield* visit(w,V(-20,0,-19.5),V(-20,1.2,-21),3,`생산관리 ${w.name} — 1공장 생산 현황판(오늘 ${G.made}상자) 보고 내일 작업 지시서 준비`);yield* S.walk(w,desk.p.clone())}}
  else if(R==='구매·자재'){const tk=A2()&&A2().truck&&A2().truck();
   if(tk&&tk.state==='docked'&&w._tk!==tk.t0){w._tk=tk.t0;yield* visit(w,V(91.8,0,29.2),V(92.6,1,31),4,`구매·자재 ${w.name} — 2동 용차 입고: 협력사 거래명세서와 수량 대조, 입고 전표`);yield* S.walk(w,desk.p.clone());continue}
   yield* deskSit(30,()=>inMeeting()||!!(tk&&tk.state==='docked'&&w._tk!==tk.t0));const h=Math.floor(G.t/60);
   if(S.PH()==='작업'&&(h===11||h===15)&&w.mtH!==h){w.mtH=h;const kd=OSEAT.desk['경리'];yield* visit(w,kd.p.clone().add(V(.9,0,.7)),kd.p,3,`구매·자재 ${w.name} — 원자재(코일·시트)·2동 단품 재고표 보고 발주서 작성, 경리에게 결재 넘김`);/* 1공장 안(지게차·잭 길)으로는 안 감 — 생산 방해 안 되게 */yield* S.walk(w,desk.p.clone())}}
  else if(R==='영업'){yield* deskSit(45,()=>inMeeting());const h=Math.floor(G.t/60);
   if(S.PH()==='작업'&&(h===10||h===15)&&w.slH!==h){w.slH=h;S.log(`영업 ${w.name} — ${['한빛시트 아산공장 구매 담당과 다음 주 납기 통화','시트레일 추가 물량 견적서 작성','고객사 품질 문의 회신(출하 검사 성적서 첨부)','월말 매출 마감·세금계산서 확인'][(G.day+h)%4]}`,'flow')}}
  else if(R==='인사·총무'){yield* deskSit(30,()=>inMeeting());const h=Math.floor(G.t/60);
   if(S.PH()==='작업'&&h===10&&w.hrH!==G.day){w.hrH=G.day;yield* visit(w,V(5.5,0,40.2),V(8,1,42),3,`인사·총무 ${w.name} — 경비실 출입 기록·방문증 대장 확인, 근태 마감`);yield* S.walk(w,desk.p.clone())}
   else if(S.PH()==='작업'&&h===14&&w.hrH2!==G.day){w.hrH2=G.day;yield* visit(w,V(-20.0,0,36.8),V(-23,1,38),3,`인사·총무 ${w.name} — 복지관 사물함 배정표·식수 인원 확인(2동 인원 포함)`);yield* S.walk(w,desk.p.clone())}}
  else if(R==='보건관리자'){yield* deskSit(35,()=>false);if(S.PH()!=='작업')continue;const h=Math.floor(G.t/60);
   if((h===9||h===14)&&w.hmH!==h){w.hmH=h;const two=h===14;if(!two&&S.PATROL&&S.PATROL.safety){yield* tour(w,S.PATROL.safety.slice(0,3),2);/* 1공장은 안전관리자 순회 길(보행로)로만 */S.log(`보건관리자 ${w.name} — 프레스 쪽 순회: 소음 작업 귀마개 착용·청력 이상 호소 확인`,'flow')}else yield* visit(w,two?V(74.5,0,1):V(-17.5,0,-12),two?V(84,1.2,1):V(-20,1.4,-12),4,two?`보건관리자 ${w.name} — 2동 라인 순회: 반복 작업 근골격계 부담 확인, 스트레칭 안내`:`보건관리자 ${w.name} — 프레스 쪽 순회: 소음 작업 귀마개 착용·청력 이상 호소 확인`);yield* S.walk(w,desk.p.clone())}}
  yield}}
function* officeDay(w){while(true){const ph=S.PH(),t=G.t;
  const arrive=w.arrive,leave=window.COMMUTE&&COMMUTE.ready()?16*60+12:16*60+25;/* 차로 퇴근(주차장까지 걷고 진입로로 나감)하니 조금 일찍 나섬 */
  if(ph==='밤'||t<arrive||t>=leave){if(w.root.visible&&t>=leave&&!G.closedToday){if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.go(w);/* 차 타고 진입로로(commute.js) */else{yield* S.walk(w,w.car.clone());w.root.visible=false}}yield;continue}
  if(!w.root.visible){if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.come(w,{dest:V(-33,0,29.2)});/* 지도 끝에서 차로 와서 주차(commute.js) */else{w.root.visible=true;w.root.position.copy(w.car).setY(.15);S.play(w,'Idle');yield* S.walk(w,V(-33,0,29.2))}}
  if(w.role==='안전관리자'&&(ph==='출근'||ph==='TBM')){yield* S.walk(w,S.tbmP.clone());S.face(w,0);S.play(w,'Idle');while(S.PH()==='출근'||S.PH()==='TBM')yield;continue}
  if(ph==='점심'){const s2=OSEAT.meet.find(x=>!x.used||x.used===w);if(s2){s2.used=w;yield* sitAt(w,s2,999,()=>S.PH()!=='점심');s2.used=null}else yield;continue}
  if(ph==='작업'){const b=officeWork(w);while(S.PH()==='작업'){const r=b.next();if(r.done)break;yield}continue}
  yield}}
OFF.forEach(w=>{w.brain=officeDay(w);w.atSeat=null;
 const aR=boneOf(w,'LowerArmR'),aL=boneOf(w,'LowerArmL'),hd=boneOf(w,'Head');
 hookMixer(w,(p,dt)=>{if(!p.atSeat||p.cur!=='SitDown'||p.override||p.atSeat.p.distanceTo(p.root.position.clone().setY(0))>.2)return;p._tt=(p._tt||0)+dt;
  const desk=p.atSeat===OSEAT.boss||Object.values(OSEAT.desk).includes(p.atSeat);
  if(desk){const burst=Math.sin(p._tt*.9+(p.name.length))>-.2?1:0;if(aR)aR.rotateX(Math.sin(p._tt*16)*.09*burst);if(aL)aL.rotateX(Math.sin(p._tt*16+1.9)*.09*burst);if(hd)hd.rotateY(Math.sin(p._tt*.35)*.18)}
  else if(hd){hd.rotateY(Math.sin(p._tt*.5+p.name.length)*.35)}})});

// ================= 매 프레임 =================
let last=performance.now(),cctvT=0,wbT=0;
const nightF=()=>{const ph=S.PH();return ph==='밤'?1:ph==='퇴근'?.45:0};
function drawCCTV(c,now){const g=c.cv.getContext('2d'),W=c.cv.width,H=c.cv.height;const k=c.k;
 g.fillStyle=['#55606a','#4c5761','#5a646b','#3f4a52'][k];g.fillRect(0,0,W,H);
 const n=nightF();g.fillStyle=`rgba(0,10,20,${n*.5})`;
 if(k===0){g.fillStyle='#3b3f44';g.beginPath();g.moveTo(40,H);g.lineTo(60,20);g.lineTo(70,20);g.lineTo(100,H);g.fill();g.fillStyle=gateBar.ang>.3?'#7cfc00':'#ff5252';g.fillRect(20,50,40,4)}
 else if(k===1){g.fillStyle='#3b3f44';g.fillRect(0,40,W,22);g.fillStyle='#ddd';for(let x=(now/40)%32-32;x<W;x+=32)g.fillRect(x,50,14,2)}
 else if(k===2){g.fillStyle='#8d9aa5';g.fillRect(10,14,W-20,50);g.fillStyle='#2b4e7e';g.fillRect(50,40,28,24)}
 else{g.fillStyle='#6f7b84';g.fillRect(0,50,W,34);g.fillStyle='#c0392b';g.fillRect(20,52,18,10);g.fillStyle='#ecf0f1';g.fillRect(48,52,18,10);g.fillStyle='#2c3e50';g.fillRect(76,52,18,10)}
 // 움직이는 사람 점
 g.fillStyle='#ffeb3b';const vs=[...S.W,...OFF].filter(w=>w.root.visible).slice(0,6);vs.forEach((w,i)=>{const x=((w.root.position.x+50)*1.3+k*17)%W,y=20+((w.root.position.z+30)*.6+k*9)%(H-30);g.fillRect(x,y,3,5)});
 g.fillStyle=`rgba(0,0,0,${.15+n*.35})`;g.fillRect(0,0,W,H);for(let y=0;y<H;y+=3){g.fillStyle='rgba(255,255,255,.04)';g.fillRect(0,y,W,1)}
 g.fillStyle='#fff';g.font='bold 9px monospace';const tm=`${String(Math.floor(G.t/60)).padStart(2,'0')}:${String(Math.floor(G.t%60)).padStart(2,'0')}`;g.fillText(`CAM${k+1} ${tm}`,4,10);
 if(Math.floor(now/500)%2){g.fillStyle='#ff1744';g.beginPath();g.arc(W-10,7,3,0,7);g.fill()}c.t.needsUpdate=true}
function wantUp(b){if(crisis())return 'crisis';if(b===gateBar&&commute())return 'commute';
 for(const c of VEH()){const sx=Math.sin(c.rotation.y),sz=Math.cos(c.rotation.y);for(let a=-5;a<=5;a+=1.25){const px=c.position.x+sx*a,pz=c.position.z+sz*a;if(Math.abs(pz-46.5)<1.3&&px>b.x0-1.2&&px<b.x1+1.2)return c}}// 차체가 아직 차단기 밑에 있으면 내리지 않음(QA 수정)
 for(const c of VEH()){const dx=c.position.x-b.cx,dz=c.position.z-46.5;const d=Math.hypot(dx,dz);if(d>16)continue;
  if(c.position.z<50.2)return c;const f=V(Math.sin(c.rotation.y),0,Math.cos(c.rotation.y));const to=V(-dx,0,-dz).normalize();if(f.dot(to)>.7&&Math.abs(dx)<9)return c}
 for(const w of [...S.W,...S.extras]){if(w===gd||!w.root.visible||w.root.parent!==scene)continue;const p=w.root.position;if(Math.abs(p.z-46.5)<1.6&&p.x>b.x0-.3&&p.x<b.x1+.3)return 'ped'}return null}
const truckLog={vis:false,done:false};
function loop(now){requestAnimationFrame(loop);const rdt=Math.min((now-last)/1000,.05);last=now;
 // 차단기
 BAR.forEach(b=>{const w=wantUp(b);b.want=w?1.35:0;if(w&&typeof w==='object'&&w.isObject3D)b.veh=w;const sp=rdt*1.6*Math.max(1,Math.min(G.speed,12));b.ang+=Math.max(-sp,Math.min(sp,b.want-b.ang));b.arm.rotation.z=b.dir*b.ang;
  const up=b.ang>1.2;b.led.material.color.set(up?'#1b5e20':'#b71c1c');b.led.material.emissive.set(up?'#00e676':'#ff1744')});
 // 트럭 출입 확인 (방문당 한 번)
 const tr=S.truck;if(tr&&tr.visible){if(!truckLog.vis){truckLog.vis=true;truckLog.done=false}
  if(!truckLog.done&&Math.hypot(tr.position.x-20,tr.position.z-46.5)<16){truckLog.done=true;gd.truckEvt=1}}else truckLog.vis=false;
 // 경비원: 사고·화재 대피 뒤 사라졌으면 밤에 복귀
 if(!gd.root.visible&&isNight()&&!crisis()){gd.root.visible=true;gd.override=null;placeSeated()}/* 사라진 채로 밤이 되면(드묾) 경비실 의자에 다시 보이게 */
 gd.exempt=true;
 if(!isNight()&&gd.nightOK&&!gd.sleeping)gd.nightOK=false;
 if(isNight()&&!gd.nightOK&&!gd.override&&!crisis()){gd.inCommute=gd.inCrisis=false;freeHand(gd);gd.nightOK=true;gd.brain=guardBrain()}/* 밤이 되면 낮 일(인사 등)을 접고 밤 일로 — 정문 잠그기(closing.js override) 중이면 끝날 때까지 기다림 */
 // 사무직: 남이 강제로 끌고 가면 손에 든 것 내려놓기
 OFF.forEach(w=>{if(w.siteItem&&w.override){freeHand(w);w.siteItem=null}if(w.override&&w.atSeat)w.atSeat=null});
 // 시계 바늘
 const t=G.t;hM.rotation.z=-(t%60)/60*PI*2;hH.rotation.z=-((t/60)%12)/12*PI*2;
 // 선풍기·불빛
 if(GH.userData.fanBlade)GH.userData.fanBlade.rotation.z-=rdt*Math.min(G.speed,4)*14;
 const n=nightF();tube.material.emissiveIntensity=.2+n*2.2;ghFloorM.emissiveIntensity=n*.32;cmL.visible=true;
 // 밤엔 책상 스탠드 끔 (사무실은 비어 있음), 낮엔 은은하게
 // CCTV 화면 (0.5초마다)
 cctvT+=rdt;if(cctvT>.5){cctvT=0;CCTV.forEach(c=>drawCCTV(c,now))}
 wbT+=rdt;if(wbT>20){wbT=0;const c=wbTex.image.getContext('2d');wbDraw(c,wbTex.image.width,wbTex.image.height);wbTex.needsUpdate=true}}
requestAnimationFrame(loop);
S.SITE={guard:gd,barriers:BAR,OSEAT,raiseAll:()=>BAR.forEach(b=>b.ang=1.35),checkOut:n=>{const ev={n,done:false};gd.outEvt=ev;return ev}};
window.__site=S.SITE;
}
})();
