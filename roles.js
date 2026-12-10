// 역할별 모습(roles.js) — 2026-12-10, docs/masterplan/STAGE2.md 2-1 '모든 사람 역할 구분'.
// 한 표(LOOK)만 고치면 됨: 역할 이름 → 모습. 새 역할은 표에 한 줄 넣거나, 사람에게 p.look='표의 키'를 달면 같은 틀로 입혀짐.
// 멀리서도 구별되게 안전모·조끼 색은 진하게. 공장 안(1공장 건물)에서는 모두 안전모(정장 입은 사람도 들어오면 흰 안전모를 씀).
// 사람을 누르면 이름·역할은 기존 사람 카드(life.js)가 보여 줌.
(function(){
'use strict';
const boot=()=>{const S=window.SIM;if(!S||!S.W||S.W.length<13||!S.OFF||S.OFF.length<5||!S.THREE){setTimeout(boot,400);return}try{init(S)}catch(e){console.warn('roles',e)}};boot();
function init(S){const THREE=S.THREE,G=S.G;
// ---------- 표: 역할 → 모습 ----------
// hat: 안전모 색(작업복 모델은 모자 재질 색, 정장 모델은 안전모를 씌움) · band: 안전모 띠 색 · bandTxt: 띠 앞 글씨 · cross: 안전모 앞 초록 십자
// shirt/pants/vest: 옷 색(작업복 모델) · suit/tie: 정장 색·넥타이(정장 모델) · hair · vestTxt: 등·가슴 글씨 · arm: 완장 색, armTxt
// glasses·folder·belt(공구 벨트)·tag(가슴 이름표)·badge(방문증 목걸이) · inPlantOnly: 공장 안에서만 안전모
const PROD={hat:'#ffd600',shirt:'#7a838e',pants:'#4b5260',vest:'#6b737d'};
const LOOK={
 '사장':     {hat:'#ffffff',band:'#d4af37',bandTxt:'대표',suit:'#14213d',shirt:'#ffffff',tie:'#c62828',hair:'#9e9e9e',glasses:1,folder:1,inPlantOnly:1,desc:'흰 안전모 + 금색 띠 대표, 남색 정장, 빨간 넥타이'},
 '생산팀장':  {hat:'#ffffff',suit:'#2c374a',tag:1,inPlantOnly:1,desc:'흰 안전모, 정장, 가슴 이름표'},
 '품질팀장':  {hat:'#ffffff',suit:'#3a3f4a',tag:1,inPlantOnly:1,desc:'흰 안전모, 정장, 가슴 이름표'},
 '안전관리자':{hat:'#ffffff',cross:1,shirt:'#33415c',pants:'#2b3445',vest:'#1b8a2e',vestTxt:'안전',arm:'#1b8a2e',armTxt:'안전',desc:'흰 안전모 + 초록 십자, 초록 조끼 안전, 초록 완장'},
 '보건관리자':{hat:'#ffffff',cross:1,shirt:'#33415c',pants:'#2b3445',vest:'#1b8a2e',vestTxt:'보건',arm:'#1b8a2e',armTxt:'보건',desc:'흰 안전모 + 초록 십자, 초록 조끼 보건'},
 '경리':     {hat:'#ffffff',inPlantOnly:1,office:1,desc:'사무복, 공장 들어갈 때만 흰 안전모'},
 '생산관리':{hat:'#ffffff',suit:'#34404f',tag:1,inPlantOnly:1,desc:'흰 안전모(공장 안), 정장, 가슴 이름표'},'영업':{hat:'#ffffff',suit:'#263238',tag:1,inPlantOnly:1,desc:'흰 안전모(공장 안), 정장, 가슴 이름표'},
 '구매·자재':{hat:'#ffffff',inPlantOnly:1,office:1,desc:'사무복, 공장 들어갈 때만 흰 안전모'},'인사·총무':{hat:'#ffffff',inPlantOnly:1,office:1,desc:'사무복, 공장 들어갈 때만 흰 안전모'},
 '반장':     {hat:'#ffd600',band:'#d32f2f',shirt:'#7a838e',pants:'#4b5260',vest:'#6b737d',arm:'#d32f2f',armTxt:'반장',desc:'노랑 안전모 + 빨간 띠, 회색 작업복, 반장 완장'},
 '프레스':PROD,'조립':PROD,'2층 작업발판':PROD,'포장':PROD,'운반':PROD,
 '지게차 유도':{hat:'#ffd600',shirt:'#7a838e',pants:'#4b5260',vest:'#c6ff00',desc:'노랑 안전모, 형광 연두 조끼(신호수), 경광봉'},
 '지게차 운전':{hat:'#ffd600',shirt:'#7a838e',pants:'#4b5260',vest:'#ff6d00',desc:'노랑 안전모, 형광 주황 조끼'},
 '견인차 운전':{hat:'#ffd600',shirt:'#7a838e',pants:'#4b5260',vest:'#ff6d00',desc:'노랑 안전모, 형광 주황 조끼'},
 '보전반장': {hat:'#ff6f00',shirt:'#1f2a44',pants:'#18213a',vest:'#1f2a44',belt:1,desc:'주황 안전모, 남색 작업복, 공구 벨트'},
 '보전기사': {hat:'#ff6f00',shirt:'#1f2a44',pants:'#18213a',vest:'#1f2a44',belt:1,desc:'주황 안전모, 남색 작업복, 공구 벨트'},
 '검수':     {hat:'#1565c0',shirt:'#7a838e',pants:'#4b5260',vest:'#1e88e5',desc:'파란 안전모, 파란 조끼(품질 검사)'},
 '경비원':   {keep:1,desc:'경비 모자·제복(그대로)'},'야간 경비':{keep:1,desc:'경비 모자·제복, 손전등(그대로)'},
 '조리원':   {keep:1,desc:'위생모·흰 위생복(그대로)'},'영양사':{keep:1,desc:'위생모·흰 위생복(그대로)'},
 '청소원':   {keep:1,desc:'하늘색 작업복(그대로)'},
 '방문자':   {hat:'#9e9e9e',badge:1,desc:'회색 안전모, 방문증 목걸이'},
 '트럭 기사':{hat:'#9e9e9e',badge:1,desc:'회색 안전모, 방문증(협력업체)'},
 'AS 기사':  {hat:'#9e9e9e',badge:1,desc:'회색 안전모, 방문증(협력업체)'}};
const NEWBIE={sticker:'#2ecc40',days:7};// 신입 첫 1주: 안전모 옆 초록 스티커(현장 관행)
// ---------- 도우미 ----------
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5});
const MB=c=>new THREE.MeshBasicMaterial({color:c});
function bone(p,n){let b=null;p.g.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o});return b}
function attach(p,bn,obj,off){const b=bone(p,bn);if(!b)return null;p.g.updateMatrixWorld(true);const s=new THREE.Vector3();b.getWorldScale(s);obj.scale.multiplyScalar(1/s.x);obj.position.set(off[0]/s.x,off[1]/s.y,off[2]/s.z);b.add(obj);return obj}
function txtMat(t,bg,fg,w=256,h=112){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`900 ${Math.round(h*.7)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+3);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;return new THREE.MeshBasicMaterial({map:tx})}
function plate(t,bg,fg,w,h){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),txtMat(t,bg,fg))}
function setMat(p,name,col){if(!col)return;p.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.name===name)m.color.set(col).convertSRGBToLinear()})})}
const inPlant=v=>(Math.abs(v.x)<33.2&&v.z>-23.2&&v.z<23.4)||(v.x>54&&v.x<114&&v.z>-26&&v.z<32.8&&v.y<2);/* 2동 작업장(화장실·휴게실 z 33~ 빼고)도 안전모 */
// 안전모 위(머리뼈 기준) 높이·크기 — 작업복 모델은 모자가 몸에 붙어 있음, 정장 모델은 씌움
const HY=.42,HR=.335;// 이 모형들은 머리가 커서(머리뼈 위 약 0.39m가 안전모 테두리, 반지름 약 0.32m — ppe.js 안전모와 같은 치수)
function suitHelmet(p,col){const g=new THREE.Group();const m=M(col);const dome=new THREE.Mesh(new THREE.SphereGeometry(HR,16,10,0,Math.PI*2,0,Math.PI/2),m);dome.scale.y=.92;g.add(dome);
 const rim=new THREE.Mesh(new THREE.CylinderGeometry(HR+.02,HR+.02,.02,18),m);g.add(rim);const brim=new THREE.Mesh(new THREE.BoxGeometry(.4,.02,.16),m);brim.position.set(0,0,HR+.05);g.add(brim);
 const ridge=new THREE.Mesh(new THREE.BoxGeometry(.06,.04,.56),m);ridge.position.set(0,HR*.86,0);g.add(ridge);return attach(p,'Head',g,[0,HY-.04,0])}
function band(p,col,txt){const wk=p.tpl!=='suit';/* 작업복 모델은 몸에 붙은 안전모가 조금 낮고 작음 */const r=wk?.305:HR+.012;const g=new THREE.Group();const t=new THREE.Mesh(new THREE.TorusGeometry(r,.022,6,28),MB(col==='#d32f2f'?'#c00000':col));/* 빛 계산 없는 색(분홍으로 안 보이게) */t.rotation.x=Math.PI/2;g.add(t);
 if(txt){const pl=plate(txt,col,col==='#d4af37'?'#1a1a1a':'#ffffff',.22,.09);pl.position.set(0,.02,r+.04);g.add(pl)}return attach(p,'Head',g,[0,wk?.31:HY+.03,0])}
function cross(p){const g=new THREE.Group();const m=MB('#1b8a2e');const a=new THREE.Mesh(new THREE.BoxGeometry(.15,.05,.014),m),b=new THREE.Mesh(new THREE.BoxGeometry(.05,.15,.014),m);g.add(a,b);
 const bg=new THREE.Mesh(new THREE.CircleGeometry(.1,16),MB('#ffffff'));bg.position.z=-.002;g.add(bg);g.rotation.x=-.55;return attach(p,'Head',g,[0,HY+.14,HR-.03])}
function armband(p,col,txt){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.09,14,1,true),new THREE.MeshBasicMaterial({color:col==='#d32f2f'?'#c00000':col,side:THREE.DoubleSide}));/* 빛 계산 없는 진한 색 */g.add(t);
 if(txt){const pl=plate(txt,col==='#d32f2f'?'#c00000':col,'#ffffff',.11,.05);pl.position.set(-.078,0,0);pl.rotation.y=-Math.PI/2;g.add(pl)}return attach(p,'UpperArmL',g,[0,.14,0])}
function glasses(p){const g=new THREE.Group();const m=MB('#1a1a1a');[-.075,.075].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.045,.009,5,14),m);r.position.x=x;g.add(r)});const br=new THREE.Mesh(new THREE.BoxGeometry(.06,.009,.009),m);g.add(br);return attach(p,'Head',g,[0,.16,.3])}
function folder(p){const g=new THREE.Mesh(new THREE.BoxGeometry(.03,.3,.22),M('#0d47a1'));return attach(p,'FistL',g,[0,-.02,.06])}
function toolBelt(p){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.TorusGeometry(.19,.025,5,20),M('#4e342e'));t.rotation.x=Math.PI/2;g.add(t);
 [[.17,0],[-.17,0],[0,-.18]].forEach(([x,z])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.08,.11,.06),M('#6d4c41'));b.position.set(x,-.05,z);g.add(b)});
 const w=new THREE.Mesh(new THREE.BoxGeometry(.02,.12,.02),M('#b0bec5'));w.position.set(.19,.03,.04);g.add(w);return attach(p,'Hips',g,[0,.06,0])}
function chest(p,txt,bg,fg,w,h,y,z){const m=plate(txt,bg,fg,w,h);m.position.set(0,y,z);p.root.add(m);return m}
function backTxt(p,txt,bg){const a=chest(p,txt,bg,'#ffffff',.3,.14,.86,-.2);a.rotation.y=Math.PI;const b=chest(p,txt,bg,'#ffffff',.2,.09,.98,.19);return [a,b]}
function sticker(p,col){const g=new THREE.Group();const st=new THREE.Mesh(new THREE.CircleGeometry(.075,16),MB(col));st.rotation.y=Math.PI/2;g.add(st);const st2=st.clone();st2.rotation.y=-Math.PI/2;st2.position.x=-.6;g.add(st2);/* 양옆 큰 초록 스티커 */return attach(p,'Head',g,p.tpl!=='suit'?[.305,.36,0]:[HR,HY+.1,0])}
function badge(p){const g=new THREE.Group();const card=plate('방문증','#ffeb3b','#1a1a1a',.11,.07);card.position.set(0,.8,.27);card.scale.setScalar(1.5);g.add(card);
 const s1=new THREE.Mesh(new THREE.BoxGeometry(.008,.32,.004),MB('#1565c0'));s1.position.set(-.06,.98,.24);s1.rotation.z=.25;const s2=s1.clone();s2.position.x=.05;s2.rotation.z=-.25;g.add(s1,s2);p.root.add(g);return g}
// ---------- 입히기 ----------
const DONE=new WeakSet();
function lookOf(p){if(p.look&&LOOK[p.look])return LOOK[p.look];return LOOK[p.role]||null}
function apply(p){if(!p||!p.g||DONE.has(p))return;const L=lookOf(p);if(!L||L.keep){DONE.add(p);return}DONE.add(p);const R=p._roles={};
 const suitM=p.tpl==='suit';
 if(suitM){if(L.suit)setMat(p,'Black',L.suit);if(L.shirt)setMat(p,'Shirt',L.shirt);if(L.tie)setMat(p,'Details',L.tie);if(L.hair)setMat(p,'Hair',L.hair);if(L.hat)R.helm=suitHelmet(p,L.hat)}
 else{const c=p.colors||(p.colors={});const kv={Hat:L.hat,Shirt:L.shirt,Pants:L.pants,Vest:L.vest};for(const k in kv)if(kv[k]&&!(L.office&&k!=='Hat')){c[k]=kv[k];setMat(p,k,kv[k])}if(L.hair)setMat(p,'Hair',L.hair)}
 if(L.band)R.band=band(p,L.band,L.bandTxt);if(L.cross)R.cross=cross(p);if(L.arm)R.arm=armband(p,L.arm,L.armTxt);if(L.glasses)R.gl=glasses(p);if(L.folder)R.fold=folder(p);if(L.belt)R.belt=toolBelt(p);
 if(L.vestTxt)R.vt=backTxt(p,L.vestTxt,L.vest);if(L.tag)R.tag=chest(p,p.name||'',('#ffffff'),'#14213d',.12,.045,.98,.2);if(L.badge)R.bdg=badge(p);
 R.L=L;R.hatM=[];if(!suitM)p.g.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.name==='Hat')R.hatM.push(m)})})}
// 2026-12-10 광수: 안전모를 벗었는데 반장 띠·초록 십자·신입 스티커만 머리 위에 떠 있던 것 → 안전모가 보일 때만 같이 보임
function headOn(p){const R=p._roles;if(!R)return false;if(p.tpl==='suit')return !!(R.helm&&R.helm.visible);return R.hatM&&R.hatM.length?R.hatM.some(m=>m.visible):true}
function syncHead(p){const R=p._roles;if(!R||!(R.band||R.cross||R.st))return;const on=headOn(p);if(R.band&&p.tpl!=='suit')R.band.visible=on;if(R.cross)R.cross.visible=on;if(R.st&&!on)R.st.visible=false}
// 공장 안에서만 안전모(정장·사무직), 신입 스티커(첫 1주)
let warned=0;function tick(){const all=new Set([...S.W,...S.OFF,...S.extras]);for(const p of all){try{tick1(p)}catch(e){if(!warned++)console.warn('roles tick',p.role,e)}}}
function tick1(p){apply(p);const R=p._roles;if(!R||!R.L)return;
  if(R.L.inPlantOnly){const on=p.root.visible&&(inPlant(p.root.position)||p._patrol);if(p.tpl==='suit'){if(R.helm)R.helm.visible=on;if(R.band)R.band.visible=on}else{p.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.name==='Hat')m.visible=on})})}}
  const nh=p._newHire&&G.day-p._newHire.day<NEWBIE.days;if(nh&&!R.st)R.st=sticker(p,NEWBIE.sticker);if(R.st)R.st.visible=!!nh;syncHead(p)}
tick();setInterval(()=>{try{tick()}catch(e){}},1500);
// 사무직·정장 안전모는 공장 문턱에서 바로 쓰게 자주 확인(사람 몇 명뿐이라 가벼움)
(function hl(){requestAnimationFrame(hl);try{for(const p of S.OFF)if(p._roles&&p._roles.L&&p._roles.L.inPlantOnly)tick1(p);for(const p of S.W)syncHead(p);for(const p of S.OFF)syncHead(p);for(const p of S.extras)syncHead(p)}catch(e){}})();
window.ROLES={LOOK,NEWBIE,apply,lookOf,table:()=>Object.entries(LOOK).map(([k,v])=>[k,v.desc||'생산직: 노랑 안전모, 회색 작업복'])};
}
})();
