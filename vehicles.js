// 차량 3D 모형 교체 (Blender 제작 저폴리 모형) — 기존 차량 그룹의 위치·로직은 그대로, 겉모습만 바꿈
(function(){const S=window.SIM;if(!S)return;const THREE=window.THREE||S.THREE;
const NAMES=['sedan','suv','police','ambulance','fire','bus','porter','mighty'];
// ---------- 아틀라스(바퀴 휠·번호판·그릴·반사띠·셔터·글씨) — 캔버스로 그림(CSP 안전) ----------
const TXT={
 police:{T1:['POLICE  경찰','#14336e','#fff',.62,'#f2c200'],T2:['경 찰','#f7f7f7','#14336e',.7],MISC:['112','#14336e','#fff',.8]},
 ambulance:{T1:['119 구급대','#ffffff','#d71920',.7],T2:['119','#d71920','#fff',.78],MISC:['구 급','#ffffff','#d71920',.75],T3:['AMBULANCE','#ffffff','#d71920',.62,null,true]},
 fire:{T1:['119 소방','#c8161d','#fff',.72],T2:['119','#c8161d','#fff',.8],MISC:['소방','#f4f4f4','#c8161d',.75]},
 bus:{T1:['통근버스','#1554a8','#ffffff',.72],T3:['통근 · 공장','#0b0b0b','#ffb020',.72]},
 porter:{},mighty:{},sedan:{},suv:{}};
const PLATE={porter:'경기80바1234',mighty:'경북90사5678',bus:'경북70자1004',ambulance:'경북99구1190',fire:'경북99소1190'};
function atlas(name){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,512);
 const cx=128,cy=128;g.fillStyle='#2a2d31';g.beginPath();g.arc(cx,cy,124,0,7);g.fill();
 for(let k=0;k<5;k++){const a=k*2*Math.PI/5;g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='#9aa1a8';g.beginPath();g.moveTo(26,-17);g.lineTo(118,-27);g.lineTo(118,27);g.lineTo(26,17);g.fill();g.fillStyle='#d0d5da';g.beginPath();g.moveTo(26,-11);g.lineTo(118,-19);g.lineTo(118,19);g.lineTo(26,11);g.fill();g.restore()}
 g.strokeStyle='#b8bec4';g.lineWidth=10;g.beginPath();g.arc(cx,cy,116,0,7);g.stroke();g.fillStyle='#d7dbe0';g.beginPath();g.arc(cx,cy,38,0,7);g.fill();g.strokeStyle='#8f969d';g.lineWidth=4;g.stroke();
 g.fillStyle='#555';for(let k=0;k<5;k++){const a=k*2*Math.PI/5+Math.PI/5;g.beginPath();g.arc(cx+22*Math.cos(a),cy+22*Math.sin(a),5,0,7);g.fill()}g.fillStyle='#6d747b';g.beginPath();g.arc(cx,cy,10,0,7);g.fill();
 const box=(x0,y0,x1,y1,t,bg,fg,sc,line,bold)=>{if(bg){g.fillStyle=bg;g.fillRect(x0,y0,x1-x0,y1-y0)}let s=Math.round((y1-y0)*sc);g.font=`900 ${s}px sans-serif`;while(g.measureText(t).width>(x1-x0)*.92&&s>6){s-=2;g.font=`900 ${s}px sans-serif`}
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,(x0+x1)/2,(y0+y1)/2+s*.04);if(line){g.fillStyle=line;g.fillRect(x0,y0,x1-x0,6);g.fillRect(x0,y1-6,x1-x0,6)}};
 // 번호판
 g.fillStyle='#f4f4f0';g.fillRect(256,0,256,64);g.strokeStyle='#222';g.lineWidth=4;g.strokeRect(258,2,252,60);box(262,4,506,60,PLATE[name]||'12가 3456',null,'#111',.7);
 // 그릴
 g.fillStyle='#16191c';g.fillRect(256,64,128,128);g.fillStyle='#3a4046';for(let y=70;y<190;y+=10)g.fillRect(260,y,120,4);
 // 반사띠(빨강/흰색)
 for(let k=0;k<8;k++){g.fillStyle=k%2?'#f6f6f6':'#e01b1b';g.fillRect(384+k*16,64,16,32)}
 // 셔터
 g.fillStyle='#c3c8cd';g.fillRect(384,96,128,96);g.fillStyle='#8d949b';for(let y=98;y<190;y+=8)g.fillRect(384,y,128,2);g.fillStyle='#55595e';g.fillRect(436,176,24,8);
 const R={MISC:[256,192,512,256],T1:[0,256,512,352],T2:[0,352,512,448],T3:[0,448,512,512]};const tc=TXT[name]||{};
 for(const k in tc){const [t,bg,fg,sc,line,bold]=tc[k];box(...R[k],t,bg,fg,sc,line,bold)}
 const tx=new THREE.CanvasTexture(c);tx.flipY=false;tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;return tx}
// ---------- 반사용 환경맵(하늘·땅 그라데이션) — 차량 재질에만 씀 ----------
const env=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,128);
 gr.addColorStop(0,'#7fa7d6');gr.addColorStop(.42,'#dfeaf5');gr.addColorStop(.5,'#f4f1ea');gr.addColorStop(.53,'#8b8678');gr.addColorStop(1,'#4a463e');g.fillStyle=gr;g.fillRect(0,0,256,128);
 g.fillStyle='rgba(255,255,255,.85)';[[20,30],[90,22],[160,34],[215,26]].forEach(([x,y])=>g.fillRect(x,y,26,14));const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;return t})();
// ---------- 불러오기 (index.html loadOne과 같은 방식: JSON → GLB 재조립 → GLTFLoader.parse) ----------
function loadVeh(name){return fetch('assets/veh_'+name+'.json').then(r=>{if(!r.ok)throw new Error('veh_'+name);return r.text()}).then(txt=>new Promise((ok,bad)=>{
 const j=JSON.parse(txt);const b64=j.buffers[0].uri.split(',')[1];delete j.buffers[0].uri;const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4,bp=(4-bin.length%4)%4;
 const total=28+js.length+jp+bin.length+bp,buf=new ArrayBuffer(total),dv=new DataView(buf),u8=new Uint8Array(buf);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,js.length+jp,true);dv.setUint32(16,0x4E4F534A,true);u8.set(js,20);u8.fill(32,20+js.length,20+js.length+jp);
 const o=20+js.length+jp;dv.setUint32(o,bin.length+bp,true);dv.setUint32(o+4,0x004E4942,true);u8.set(bin,o+8);new THREE.GLTFLoader().parse(buf,'',ok,bad)})).then(gl=>{const s=gl.scene;const tx=atlas(name);
 s.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=false;const a=m.material;const n=a.name||'';
  if(n==='DECO'){a.map=tx;a.color.set('#fff');a.metalness=.15;a.roughness=.33;a.envMap=env;a.envMapIntensity=.9}
  if(n==='GLASS'){a.transparent=true;a.opacity=.5;a.depthWrite=false;a.metalness=.45;a.roughness=.05;a.envMap=env;a.envMapIntensity=1.5}
  else if(n==='BODY'){a.envMap=env;a.envMapIntensity=.9}else if(n==='CHROME'||n==='RIM'){a.envMap=env;a.envMapIntensity=1.3}
  else if(n.startsWith('LB_')){a.envMap=env;a.envMapIntensity=.6;a.emissive.set('#000')}m.matrixAutoUpdate=false;m.updateMatrix()});
 return {name,scene:s}})}
// ---------- 사본 만들기: 차체색·경광등 재질은 차마다 따로 ----------
function make(name,o={}){const t=VEH.tpl[name];if(!t)return null;const s=t.scene.clone(true);const lb={r:[],b:[]};
 s.traverse(m=>{if(!m.isMesh)return;const n=m.material.name;if(n==='BODY'&&o.color){m.material=m.material.clone();m.material.color.set(o.color);if(o.metal!=null)m.material.metalness=o.metal}
  if(n==='LB_R'||n==='LB_B'){m.material=m.material.clone();lb[n==='LB_R'?'r':'b'].push(m)}});
 s.userData.lbR=lb.r;s.userData.lbB=lb.b;s.name='veh_'+name;if(!o.parked)wheelRig(s);return s}
// ---------- 바퀴: 이동 거리만큼 굴리고(앞·뒤), 앞바퀴는 회전(요) 변화로 조향 ----------
const RIGS=[],MAXST=45*Math.PI/180,_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(),_f=new THREE.Vector3();
function wheelRig(s){const ws=[];s.traverse(n=>{if(/^wheel_[A-Z0-9]+$/.test(n.name)&&!/^wheel_/.test(n.parent&&n.parent.name||""))ws.push(n)});if(!ws.length)return;
 const fz=Math.max(...ws.map(w=>w.position.z)),rz=ws.filter(w=>w.position.z<fz-.3).map(w=>w.position.z);
 const wb=rz.length?fz-rz.reduce((a,b)=>a+b,0)/rz.length:2.5;
 ws.forEach(w=>{w.matrixAutoUpdate=true;w.rotation.order='YXZ';w.userData.R=Math.max(w.position.y,.1);w.userData.front=w.position.z>fz-.3});
 const rig={s,ws,wb,last:null,yaw:0,steer:0,spin:0};s.userData.wheels=rig;RIGS.push(rig)}
function visibleUp(o){for(;o;o=o.parent)if(!o.visible)return false;return true}
let lastT=0;
function wheelLoop(t){requestAnimationFrame(wheelLoop);const dt=Math.min(Math.max((t-lastT)/1000,0),.1);lastT=t;
 for(const r of RIGS){const s=r.s;if(!s.parent){r.last=null;continue}
  s.updateWorldMatrix(true,false);s.matrixWorld.decompose(_p,_q,_s);_f.set(0,0,1).applyQuaternion(_q);const yaw=Math.atan2(_f.x,_f.z),sc=_s.x||1;
  if(!r.last||!visibleUp(s)){r.last=_p.clone();r.yaw=yaw;continue}
  const dx=_p.x-r.last.x,dz=_p.z-r.last.z,L=Math.hypot(dx,dz);r.last.copy(_p);let dy=yaw-r.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));r.yaw=yaw;
  if(L>8*sc){continue}// 순간이동(재배치)은 무시
  const fwd=dx*_f.x+dz*_f.z,ds=(fwd<0?-1:1)*L;
  let tgt=r.steer;if(L>1e-3*sc){tgt=Math.atan(r.wb*sc*dy/ds);tgt=Math.max(-MAXST,Math.min(MAXST,tgt))}else if(Math.abs(dy)<1e-5)tgt=r.steer*Math.max(0,1-dt*1.5);
  r.steer+=(tgt-r.steer)*Math.min(1,dt*6);
  for(const w of r.ws){w.rotation.x+=ds/(w.userData.R*sc);if(w.rotation.x>1e4||w.rotation.x<-1e4)w.rotation.x%=Math.PI*2;w.rotation.y=w.userData.front?r.steer:0}}}
requestAnimationFrame(wheelLoop);
// 경광등 하나짜리(index.html 깜빡이 코드가 lb.material.emissive.set(색)을 부름) → 빨강·파랑 번갈아 깜빡이게 대리 객체
function lbProxy(model,old){const R=model.userData.lbR,B=model.userData.lbB,tmp=new THREE.Color();
 return {get visible(){return old?old.visible:true},set visible(v){R.concat(B).forEach(m=>m.visible=v)},material:{emissive:{set(c){const on=tmp.set(c).getHex()!==0;
  R.forEach(m=>m.material.emissive.set(on?'#ff1010':'#000'));B.forEach(m=>m.material.emissive.set(on?'#000':'#1f4dff'))}}}}}
// 소방차(fire.js: lb.forEach(m=>m.material.emissive.set(...)))용 배열
function lbArray(model){const R=model.userData.lbR,B=model.userData.lbB;const one=(arr)=>({material:{emissive:{set(c){arr.forEach(m=>m.material.emissive.set(c))}}}});return [one(R),one(B)]}
function swap(g,name,o={}){if(!g||g.userData.vehModel)return null;const m=make(name,o);if(!m)return null;
 g.children.slice().forEach(c=>{if(c.isMesh||(o.all&&c.isGroup))c.visible=false});g.add(m);g.userData.vehModel=m;return m}
const VEH={tpl:{},make,ready:false,rigs:RIGS};S.VEH=VEH;
Promise.all(NAMES.map(n=>loadVeh(n).then(t=>{VEH.tpl[n]=t;VEH[n]=t.scene}).catch(e=>console.warn('vehicle',n,e)))).then(()=>{
 let m;
 if((m=swap(S.amb,'ambulance')))S.amb.userData.lb=lbProxy(m,null);
 if((m=swap(S.pol,'police')))S.pol.userData.lb=lbProxy(m,null);
 swap(S.insp,'sedan',{color:'#2a2f35',metal:.55});
 swap(S.bus,'bus');
 swap(S.truck,'mighty');
 const PC={'#c0392b':['suv','#a3161c'],'#ecf0f1':['sedan','#f0f0f0'],'#2c3e50':['sedan','#15191e'],'#7f8c8d':['suv','#8b9298']};
 (S.PARKED||[]).forEach((g,i)=>{const p=PC[(g.userData.color||'').toLowerCase()]||[i%2?'suv':'sedan',g.userData.color];swap(g,p[0],{color:p[1],parked:true})});
 const ft=S.FIRE&&(S.FIRE.truck||S.FIRE.ftruck);if(ft&&(m=swap(ft,'fire',{all:true})))ft.userData.lb=lbArray(m);
 VEH.ready=true});
})();
