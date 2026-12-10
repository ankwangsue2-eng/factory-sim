// 생활 (life.js) — 식당 직원·점심 흐름, 편의시설 이용(화장실·탈의실·흡연·휴게·보건실), 직장 연애(건전한 수준만)
// facilities.js 다음에 불러옴. index.html·behavior.js는 건드리지 않고 window.SIM · window.FAC · w.brain/w.override만 씀
(function(){
const S=window.SIM;if(!S)return;
const ready=()=>S.W&&S.W.length>=13&&S.OFF&&S.OFF.length>=5&&S.gridP&&S.TPL&&S.TPL.worker_f&&S.BH&&S.W[0]._bh;
if(ready())init();else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},300)}

function init(){
const {THREE,V,G,W,OFF}=S;const PI=Math.PI;const PH=()=>S.PH();const BH=S.BH;
const R=Math.random;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const fwdV=f=>V(Math.sin(f),0,Math.cos(f));
const rightV=f=>V(-Math.cos(f),0,Math.sin(f));
const angTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const okG=(x,z)=>{if(!S.gridP)return true;const c=S.cell(x,z);return S.free(S.gridP,c[0],c[1])};
const ZONES=[[-31,8.2,29,12.2],[15.5,5.3,29,8.2],[8,-10.5,13.5,8.2],[13.5,-10.5,23.5,-6.5],[17.5,12.2,25.5,27.5],[-31,-8.5,-26.6,8.2]];
const inZone=(x,z)=>ZONES.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])&&!(S.inBay&&S.inBay(x,z));/* 출고대 작업 칸은 사람 칸(index.html BAYS) */
{const st=document.createElement('style');st.textContent='.log li.love{color:#f8a5c2}.log li.life{color:#b9e6c9}';document.head.appendChild(st)}
const LOG=(t,c)=>S.log(t,c||'life');
const LOVE=t=>S.log(t,'love');
// 받침에 맞는 조사: jo('민수','와') → '민수와', jo('준기','이랑')…
const JO={'와':['과','와'],'과':['과','와'],'랑':['이랑','랑'],'이랑':['이랑','랑'],'가':['이','가'],'이':['이','가'],'를':['을','를'],'을':['을','를'],'는':['은','는'],'은':['은','는']};
function jo(n,j){const c=String(n).charCodeAt(String(n).length-1);const has=c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0;const p=JO[j];return n+(p?(has?p[0]:p[1]):j)}
const NOBREAK=new Set(['지게차 운전','지게차 유도','반장']);
// 성별: worker_f 모형에만 Hair 재질이 있음
function sexOf(w){let f=false;w.g.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];if(ms.some(m=>m.name==='Hair'))f=true}});return f?'F':'M'}
W.forEach(w=>{w.sex=sexOf(w)});

// ================= 시설 위치 (window.FAC → 표준 모양으로) =================
const num=v=>typeof v==='number'&&isFinite(v)?v:null;
const pick=(o,...ks)=>{if(!o||typeof o!=='object')return null;for(const k of ks){let v=o;for(const s of k.split('.')){v=v!=null&&typeof v==='object'?v[s]:undefined}if(v!=null)return v}return null};
function fin(r,x){const f=num(x.f)??num(x.face)??num(x.ry)??num(x.rot)??num(x.yaw)??num(x.angle)??num(x.facing);if(f!=null)r.f=f;
 const lk=x.look||x.lookAt||x.target||x.faceTo;if(r.f==null&&lk&&lk!==x){const l=pt(lk,3);if(l)r.f=angTo(r.p,l.p)}r.src=x;return r}
function pt(x,d){d=d||0;if(x==null||d>3||typeof x!=='object'||x.isObject3D)return null;
 if(x.isVector3)return{p:V(x.x,x.y>2?x.y:0,x.z),f:null,src:x};
 if(Array.isArray(x)){if(typeof x[0]==='number'&&typeof x[1]==='number')return{p:V(x[0],0,x[1]),f:num(x[2]),src:x};return null}
 if(typeof x.x==='number'&&typeof x.z==='number')return fin({p:V(x.x,x.y>2?x.y:0,x.z),f:null},x);
 const p=x.p||x.pos||x.position||x.at||x.stand||x.spot||x.front||x.door||x.entry||x.entrance;
 if(p&&p!==x){const r=pt(p,d+1);if(r)return fin(r,x)}return null}
function lst(x){if(!x||typeof x!=='object')return[];if(Array.isArray(x)){if(typeof x[0]==='number'){const r=pt(x);return r?[r]:[]}return x.map(e=>pt(e)).filter(Boolean)}
 for(const k of['list','spots','spaces','pts','points','seats','items','slots','stations','bins','booths']){if(Array.isArray(x[k]))return lst(x[k])}const r=pt(x);return r?[r]:[]}
function deep(x,d,out){d=d||0;out=out||[];if(!x||typeof x!=='object'||d>4||x.isObject3D||x.isMaterial)return out;
 if(x.isVector3||Array.isArray(x)&&typeof x[0]==='number'||typeof x.x==='number'||x.p&&(x.p.isVector3||Array.isArray(x.p))){const r=pt(x);if(r)out.push(r);return out}
 if(Array.isArray(x)){x.forEach(e=>deep(e,d+1,out));return out}for(const k in x){if(k==='g'||k==='mesh'||k==='group'||k==='door')continue;deep(x[k],d+1,out)}return out}
function qnorm(q,c){
 if(Array.isArray(q)&&q.length>=2&&typeof q[0]!=='number'){const a=pt(q[0]),b=pt(q[1]);if(a&&b&&d2(a.p,b.p)>.05)return{front:a.p,dir:b.p.clone().sub(a.p).setY(0).normalize()}}
 if(q&&typeof q==='object'){const fr=pt(pick(q,'front','head','start'))||pt(q);if(fr){const dd=pick(q,'dir','direction','back');let dir=null;
   if(dd&&dd.isVector3)dir=dd.clone().setY(0).normalize();else if(num(dd)!=null)dir=fwdV(dd);else if(fr.f!=null)dir=fwdV(fr.f).negate();
   else if(c.serve[0])dir=fr.p.clone().sub(c.serve[0].p).setY(0).normalize();if(dir&&dir.lengthSq()>.5)return{front:fr.p,dir}}}
 if(c.serve[0]&&c.door){const s=c.serve[0].p,dir=c.door.p.clone().sub(s).setY(0);if(dir.lengthSq()<.01)dir.set(1,0,0);dir.normalize();return{front:s.clone().addScaledVector(dir,1),dir}}
 return null}
function norm(f){const n={};
 const toilet=o=>{if(!o||typeof o!=='object')return null;const t={door:pt(pick(o,'door','entry','entrance'))||null,stalls:lst(pick(o,'stalls','stall','cubicles','booths')),urinals:lst(pick(o,'urinals','urinal')),sinks:lst(pick(o,'sinks','sink','basins','washbasins')),stallIn:lst(pick(o,'stallIn','stallsIn','inside'))};
  if(!t.door)t.door=pt(o)||t.stalls[0]||t.sinks[0]||null;return t.door&&(t.stalls.length||t.urinals.length)?t:null};
 n.toilet={M:toilet(pick(f,'toiletM','toilet.M','toilet.m','toilet.male','toilets.M','wcM','restroomM')),F:toilet(pick(f,'toiletF','toilet.F','toilet.f','toilet.female','toilets.F','wcF','restroomF'))};
 // 화장실 여러 곳(FAC.toilets) → 가장 가까운 곳 고르기용 목록
 n.toiletList=[];if(Array.isArray(f.toilets))f.toilets.forEach((o,i)=>{const t=toilet(o);if(t){t.src=o;t.sex=o.sex||(o===f.toiletF?'F':'M');t.id='t'+i;n.toiletList.push(t)}});
 const room=o=>{if(!o||typeof o!=='object')return null;const door=pt(pick(o,'door','entry','entrance'))||pt(o);if(!door)return null;return{door,bench:lst(pick(o,'bench','benches')),inn:pt(pick(o,'inside','center','interior'))||null,spots:lst(pick(o,'spots','booths','benches','lockers','bed','beds','seats')),hideAt:lst(pick(o,'boothIn','stallIn','hideAt'))}};
 const mf=(base,...al)=>{const mo=pick(f,base+'M',base+'.M',base+'.m',base+'.male',...al.map(a=>a+'M')),fo=pick(f,base+'F',base+'.F',base+'.f',base+'.female',...al.map(a=>a+'F'));const one=pick(f,base,...al);
  const M=room(mo)||room(one),F=room(fo)||(one&&one.F?room(one.F):(one&&!one.M?room(one):null));return{M,F}};
 n.locker=mf('locker','lockerRoom','changing');n.shower=mf('shower','showers');
 const rs=pick(f,'rest','lounge','restRoom','breakRoom','restroom');
 n.rest=rs&&typeof rs==='object'?{door:pt(pick(rs,'door','entry'))||pt(rs),seats:lst(pick(rs,'seats','sofas','sofa','benches','couches')),vend:lst(pick(rs,'vendings','vending','vend','machines','vendingMachines','vm'))}:null;
 if(n.rest&&!n.rest.door)n.rest.door=n.rest.seats[0]||n.rest.vend[0]||null;if(n.rest&&!n.rest.door)n.rest=null;
 {const r2=f.rest2;n.rest2=r2&&r2.door?{door:pt(r2.door),seats:lst(r2.seats||[]),vend:lst(r2.vendings||[])}:null}/* 2동 휴게실(stage2b.js) — 2동 사람은 여기서 쉼 */
 n.smoke=lst(pick(f,'smoke','smoking','smokeSpots','smokingArea','smokingSpots'));
 const cf=pick(f,'cafe','cafeteria','canteen','restaurant','dining');
 if(cf&&typeof cf==='object'){const c={door:pt(pick(cf,'door','entry','entrance'))};
  c.serve=lst(pick(cf,'serve','serving','counter','line'));c.seats=lst(pick(cf,'seats','chairs'));if(!c.seats.length)c.seats=deep(pick(cf,'tables'));
  if(!c.door)c.door=c.serve[0]||null;
  c.tray=pt(pick(cf,'trayReturn','tray','return','dishReturn','returnSpot'));
  const kk=pick(cf,'kitchen.spots','kitchen.stations','kitchen.pts','kitchen');c.kitchen=lst(kk);if(c.kitchen.length<2)c.kitchen=deep(pick(cf,'kitchen'));
  c.nutri=pt(pick(cf,'nutri','nutritionist','dietitian','office','desk'));
  c.staff=lst(pick(cf,'staffServe','serveStaff','behind','staffSpots'));
  c.trays=pt(pick(cf,'trayStack','trays'));
  c.Q=c.door&&c.serve.length?qnorm(pick(cf,'queue','line','queueFront','wait'),c):null;
  {const ql=lst(pick(cf,'queue'));c.qpts=ql.length>=3?ql:null;const tr=pt(pick(cf,'tray','trayStack'));c.trayAt=tr&&c.tray&&d2(tr.p,c.tray.p)>.5?tr:null}
  // 배식대 앞에서 바라보는 방향이 없으면 주방 쪽
  const kc=c.kitchen.length?c.kitchen.reduce((a,b)=>a.add(b.p),V(0,0,0)).multiplyScalar(1/c.kitchen.length):null;
  if(!c.staff.length&&c.kitchen.length>=c.serve.length&&c.serve.every((s,i)=>Math.abs(c.kitchen[i].p.z-s.p.z)<.3&&d2(c.kitchen[i].p,s.p)<3))c.staff=c.serve.map((s,i)=>({p:c.kitchen[i].p.clone(),f:c.kitchen[i].f!=null?c.kitchen[i].f:s.f+PI}));
  c.serve.forEach((s,i)=>{if(s.f==null)s.f=kc?angTo(s.p,kc):(c.seats[0]?angTo(c.seats[0].p,s.p):0);if(!c.staff[i]){const sp=pick(s.src,'staff','behind','server');const r=sp?pt(sp):null;c.staff[i]=r||{p:s.p.clone().addScaledVector(fwdV(s.f),1.25),f:s.f+PI}}if(c.staff[i].f==null)c.staff[i].f=s.f+PI});
  const sc=c.seats.length?c.seats.reduce((a,b)=>a.add(b.p),V(0,0,0)).multiplyScalar(1/c.seats.length):null;
  c.seats.forEach(s=>{if(s.f==null)s.f=(s.src&&typeof s.src.f==='number')?s.src.f:sc?angTo(s.p,sc):0});// 의자마다 식탁 쪽(facilities .f)을 봄
  if(!c.kitchen.length)c.kitchen=c.staff.map(s=>({p:s.p.clone(),f:s.f}));
  if(!c.nutri)c.nutri=c.kitchen[0];
  n.cafe=c.door&&c.serve.length&&c.seats.length&&c.Q?c:null}
 n.clinic=room(pick(f,'clinic','infirmary','nurse','health','medical'));
 n.parking=lst(pick(f,'parking','park','carPark','parkingSpots'));
 {const ws=pick(f,'waste','trash','garbage','recycle');n.waste=null;if(ws&&Array.isArray(ws.bins)){const k=(ws.binKinds||[]).indexOf('음식물');n.waste=pt(ws.bins[k>=0?k:0])}if(!n.waste)n.waste=pt(ws);
  if(f.cafe&&f.cafe.foodWaste&&f.cafe.foodWaste.isVector3)n.waste=pt(f.cafe.foodWaste)}// 주방 뒷문 옆 음식물 수거통이 있으면 그쪽
 n.quiet=lst(pick(f,'quiet','quietSpots','secret','corner','corners'));
 return n}
let N={toilet:{},locker:{},shower:{},smoke:[],parking:[],quiet:[]},FACsig='';
function refreshFAC(){const f=window.FAC;if(!f||typeof f!=='object')return;let sig='';try{sig=Object.keys(f).join(',')+'|'+Object.keys(f).map(k=>{const v=f[k];return v&&typeof v==='object'?Object.keys(v).length+(Array.isArray(v)?'a'+v.length:''):''}).join(',')+(f.ready?'R':'')}catch(e){}
 if(sig===FACsig)return;FACsig=sig;try{N=norm(f);if(N.toilet.M||N.toilet.F)wcTakeover()}catch(e){console.warn('life FAC',e)}}
// behavior.js의 화장실 칸 하나 → 시설이 생기면 life.js가 남녀 화장실로 데려감 (SPOT.wc를 늘 '사용 중'으로)
const WC_TAKEN={root:{position:V(0,0,0),visible:true},name:'(life)'};
function wcTakeover(){if(BH.SPOT&&BH.SPOT.wc&&!BH.SPOT.wc.by)BH.SPOT.wc.by=WC_TAKEN}
setInterval(refreshFAC,1500);refreshFAC();

// ================= 자리 예약 =================
const RES=new Map();
const taken=k=>{const o=RES.get(k);if(!o)return false;if(!o.root.visible&&!o._hid||o.dead){RES.delete(k);return false}return true};
const take=(k,w)=>{if(taken(k)&&RES.get(k)!==w)return false;RES.set(k,w);return true};
const drop=k=>RES.delete(k);
const dropAll=w=>{for(const [k,o] of [...RES])if(o===w)RES.delete(k)};
function freeOf(prefix,arr,w,sortFrom){const ids=arr.map((_,i)=>i).filter(i=>!taken(prefix+i)||RES.get(prefix+i)===w);if(!ids.length)return -1;if(sortFrom)ids.sort((a,b)=>d2(arr[a].p,sortFrom)-d2(arr[b].p,sortFrom));return ids[0]}

// ================= 뼈 몸짓 (믹서·behavior 몸짓 다음에 덧입힘) =================
const UP=new THREE.Vector3(0,1,0),_FW=new THREE.Vector3(),_RW=new THREE.Vector3(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_d=new THREE.Vector3(),_t=new THREE.Vector3(),_t2=new THREE.Vector3();
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_P=new THREE.Quaternion(),_I=new THREE.Quaternion();
function bonesOf(w){const b=n=>{const x=S.boneOf(w,n);return x===w.g?null:x};return{head:b('Head'),torso:b('Torso'),abd:b('Abdomen'),uaR:b('UpperArmR'),laR:b('LowerArmR'),fR:b('FistR'),uaL:b('UpperArmL'),laL:b('LowerArmL'),fL:b('FistL')}}
function applyL(L,bn,q){bn.parent.getWorldQuaternion(_P);_q2.copy(_P).invert().multiply(q).multiply(_P);bn.quaternion.premultiply(_q2);const u=bn.userData;if(!u.lD){u.lD=new THREE.Quaternion();L.touched.push(bn)}u.lD.premultiply(_q2);u.lOn=true}
function undoL(L){const T=L.touched;for(let i=0;i<T.length;i++){const u=T[i].userData;if(u.lOn){_q.copy(u.lD).invert();T[i].quaternion.premultiply(_q);u.lD.identity();u.lOn=false}}}
function rotW(L,bn,ax,ang){if(!bn||Math.abs(ang)<1e-4)return;_q.setFromAxisAngle(ax,ang);applyL(L,bn,_q)}
function aimDir(L,bn,ch,dir,k){if(!bn||!ch||k<=0)return;bn.getWorldPosition(_a);ch.getWorldPosition(_b);_b.sub(_a);if(_b.lengthSq()<1e-8)return;_b.normalize();_q3.setFromUnitVectors(_b,dir);if(k<1)_q.slerpQuaternions(_I,_q3,k);else _q.copy(_q3);applyL(L,bn,_q)}
function aimAt(L,bn,ch,p,k){if(!bn)return;bn.getWorldPosition(_a);_d.copy(p).sub(_a);if(_d.lengthSq()<1e-6)return;_d.normalize();aimDir(L,bn,ch,_d.clone(),k)}
function dirL(w,x,y,z,out){return out.set(x,y,z).normalize().applyQuaternion(w.root.quaternion)}
function headPt(L,fw,up,rt,out){L.bn.head.getWorldPosition(out);return out.addScaledVector(_FW,fw).addScaledVector(UP,up).addScaledVector(_RW,rt)}
function chestPt(L,fw,up,rt,out){(L.bn.torso||L.bn.head).getWorldPosition(out);return out.addScaledVector(_FW,fw).addScaledVector(UP,up).addScaledVector(_RW,rt)}
const env=(t,d,f=.35)=>Math.max(0,Math.min(1,t/f,(d-t)/f));
function hookL(w){if(w._L)return w._L;const L=w._L={touched:[],bn:bonesOf(w),g:null};const u=w.mixer.update.bind(w.mixer);
 w.mixer.update=dt=>{undoL(L);const r=u(dt);if(L.g&&L.bn.head&&w.root.visible){try{postL(w,L,dt)}catch(e){L.g=null}}return r};return L}
function gst(w,k,d,data){const L=hookL(w);if(L.g&&L.g.k==='smoke'&&k!=='smoke')propVis(w,'cig',false);L.g={k,t:0,d:d||0,data:data||{}};if(k==='smoke')propVis(w,'cig',true)}
function gEnd(w,k){const L=w._L;if(!L||!L.g)return;if(k&&L.g.k!==k)return;if(L.g.k==='smoke')propVis(w,'cig',false);L.g=null}
const PROPG={cig:new THREE.CylinderGeometry(.008,.008,.09,6)};const PROPM={cig:new THREE.MeshStandardMaterial({color:'#f5f5f5',emissive:'#ff7043',emissiveIntensity:.15})};
function propVis(w,k,on){const L=hookL(w);L.props=L.props||{};let m=L.props[k];if(!m&&on){const f=L.bn.fR;if(!f)return;m=new THREE.Mesh(PROPG[k],PROPM[k]);w.g.updateMatrixWorld(true);f.getWorldScale(_t);m.scale.set(1/_t.x,1/_t.y,1/_t.z);m.position.set(0,.05/_t.y,.04/_t.z);m.rotation.x=PI/2;f.add(m);L.props[k]=m}if(m)m.visible=!!on}
function postL(w,L,dt){const g=L.g;g.t+=dt;if(g.d>0&&g.t>=g.d){gEnd(w);return}
 const n=L.bn,t=g.t,e=g.d>0?env(t,g.d):Math.min(1,t/.35),D=g.data||{};dirL(w,0,0,1,_FW);dirL(w,-1,0,0,_RW);
 const po=D.o&&D.o.root?D.o:null;
 switch(g.k){
 case 'stir':{dirL(w,-.25,-.55,.8,_d);aimDir(L,n.uaR,n.laR,_d,.85*e);chestPt(L,.42+Math.sin(t*4.5)*.07,-.38,-.06+Math.cos(t*4.5)*.07,_t);aimAt(L,n.laR,n.fR,_t,.95*e);dirL(w,.25,-.6,.7,_d);aimDir(L,n.uaL,n.laL,_d,.7*e);rotW(L,n.head,_RW,-.35*e);break}
 case 'chop':{dirL(w,-.2,-.6,.75,_d);aimDir(L,n.uaR,n.laR,_d,.85*e);chestPt(L,.4,-.32+(Math.sin(t*13)>0?.07:-.05),-.05,_t);aimAt(L,n.laR,n.fR,_t,.95*e);dirL(w,.2,-.6,.75,_d);aimDir(L,n.uaL,n.laL,_d,.8*e);chestPt(L,.38,-.4,.12,_t);aimAt(L,n.laL,n.fL,_t,.9*e);rotW(L,n.head,_RW,-.4*e);break}
 case 'wipe':{rotW(L,n.torso,_RW,-.38*e);rotW(L,n.abd,_RW,-.15*e);dirL(w,-.2,-.5,.85,_d);aimDir(L,n.uaR,n.laR,_d,.85*e);w.root.getWorldPosition(_t);_t.addScaledVector(_FW,.62).addScaledVector(UP,.82).addScaledVector(_RW,Math.sin(t*3.6)*.22);aimAt(L,n.laR,n.fR,_t,.95*e);rotW(L,n.head,_RW,-.25*e);break}
 case 'wash':{rotW(L,n.torso,_RW,-.18*e);for(const s of[-1,1]){const ua=s<0?n.uaR:n.uaL,la=s<0?n.laR:n.laL,f=s<0?n.fR:n.fL;dirL(w,s*-.2,-.55,.8,_d);aimDir(L,ua,la,_d,.8*e);w.root.getWorldPosition(_t);_t.addScaledVector(_FW,.42).addScaledVector(UP,.92+Math.sin(t*9+s)*.025).addScaledVector(_RW,s*.05*(1+Math.sin(t*7)));aimAt(L,la,f,_t,.9*e)}rotW(L,n.head,_RW,-.35*e);break}
 case 'serve':{for(const s of[-1,1]){const ua=s<0?n.uaR:n.uaL,la=s<0?n.laR:n.laL,f=s<0?n.fR:n.fL;dirL(w,s*-.12,-.25,1,_d);aimDir(L,ua,la,_d,.85*e);dirL(w,s*-.05,.05,1,_d);aimDir(L,la,f,_d,.85*e)}rotW(L,n.head,_RW,-.15*e);break}
 case 'eat':{// 앉아서: 오른손 수저 입으로, 가끔 옆사람 보며 말
  const k=Math.max(0,Math.sin(t*1.9+(D.ph||0)));const talk=D.look&&Math.sin(t*.35+(D.ph||0))>.55;dirL(w,-.3,-.45,.7,_d);aimDir(L,n.uaR,n.laR,_d,.7*e);
  headPt(L,.12,-.06,0,_t);w.root.getWorldPosition(_t2);_t2.addScaledVector(_FW,.45).addScaledVector(UP,.8);_t2.lerp(_t,talk?0:k*.9);aimAt(L,n.laR,n.fR,_t2,.9*e);
  dirL(w,.3,-.5,.7,_d);aimDir(L,n.uaL,n.laL,_d,.55*e);
  if(talk){lookAt(L,w,D.look.root.position,.9*e)}else rotW(L,n.head,_RW,-.28*e*(1-k*.5));break}
 case 'clip':{dirL(w,.25,-.7,.55,_d);aimDir(L,n.uaL,n.laL,_d,.85*e);chestPt(L,.35,-.08,.05,_t);aimAt(L,n.laL,n.fL,_t,.9*e);dirL(w,-.2,-.7,.6,_d);aimDir(L,n.uaR,n.laR,_d,.7*e);chestPt(L,.33,-.05,-.02,_t);aimAt(L,n.laR,n.fR,_t,.8*e);rotW(L,n.head,_RW,-.4*e+Math.sin(t*.8)*.06);break}
 case 'smoke':{const k=Math.pow(Math.max(0,Math.sin(t*.8)),.6);dirL(w,-.35,-.75,.3,_d);aimDir(L,n.uaR,n.laR,_d,.8*e);headPt(L,.14,-.05,-.02,_t);w.root.getWorldPosition(_t2);_t2.addScaledVector(_FW,.3).addScaledVector(UP,1).addScaledVector(_RW,.18);_t2.lerp(_t,k);aimAt(L,n.laR,n.fR,_t2,.9*e);rotW(L,n.head,_RW,.1*k*e);if(D.look)lookAt(L,w,D.look.root.position,.6*e*(1-k));break}
 case 'hold':{if(!po)break;const rel=_t.copy(po.root.position).sub(w.root.position);const side=rel.dot(_RW)>0?1:-1;const ua=side>0?n.uaR:n.uaL,la=side>0?n.laR:n.laL,f=side>0?n.fR:n.fL;
  w.root.getWorldPosition(_t2);_t2.y+=.82;_t2.lerp(_a.copy(po.root.position).setY(_t2.y),.5);_t2.addScaledVector(_FW,.06);aimAt(L,ua,la,_t2,.8*e);aimAt(L,la,f,_t2,.9*e);if(D.talk)lookAt(L,w,po.root.position,.6*e);break}
 case 'hug':{if(!po)break;const pc=_t.copy(po.root.position);pc.y+=1.15;const toP=_b.copy(pc).sub(w.root.position).setY(0).normalize();
  for(const s of[-1,1]){const ua=s>0?n.uaR:n.uaL,la=s>0?n.laR:n.laL,f=s>0?n.fR:n.fL;_t2.copy(pc).addScaledVector(_RW,s*.22).addScaledVector(UP,-.05);aimAt(L,ua,la,_t2,.85*e);_t2.copy(pc).addScaledVector(toP,.14).addScaledVector(_RW,s*.06);aimAt(L,la,f,_t2,.85*e)}
  rotW(L,n.head,UP,.45*e);rotW(L,n.torso,_RW,-.06*e);break}
 case 'kiss':{if(!po)break;const ph=po._L&&po._L.bn.head?po._L.bn.head.getWorldPosition(_t):_t.copy(po.root.position).setY(1.5);n.head.getWorldPosition(_a);const dy=ph.y-_a.y,dd=Math.max(.2,Math.hypot(ph.x-_a.x,ph.z-_a.z));
  rotW(L,n.torso,_RW,-.1*e);rotW(L,n.head,_RW,Math.atan2(dy,dd)*.8*e);rotW(L,n.head,_FW,.18*e*(D.tilt||1));for(const s of[-1,1]){const ua=s>0?n.uaR:n.uaL,la=s>0?n.laR:n.laL,f=s>0?n.fR:n.fL;_t2.copy(po.root.position).setY(1.05).addScaledVector(_RW,s*.2);aimAt(L,ua,la,_t2,.6*e);aimAt(L,la,f,_t2,.5*e)}break}
 case 'shy':{dirL(w,-.45,.75,.1,_d);aimDir(L,n.uaR,n.laR,_d,.8*e);headPt(L,-.08,.06,-.06,_t);aimAt(L,n.laR,n.fR,_t,.9*e);rotW(L,n.head,_RW,-.3*e);rotW(L,n.head,UP,Math.sin(t*1.6)*.12*e);break}
 case 'confess':{rotW(L,n.torso,_RW,-.3*e);rotW(L,n.head,_RW,-.3*e);for(const s of[-1,1]){const ua=s>0?n.uaR:n.uaL,la=s>0?n.laR:n.laL,f=s>0?n.fR:n.fL;dirL(w,s*-.12,-.5,.85,_d);aimDir(L,ua,la,_d,.85*e);dirL(w,s*.05,.15,1,_d);aimDir(L,la,f,_d,.8*e)}break}
 case 'yes':{for(const s of[-1,1]){const ua=s>0?n.uaR:n.uaL,la=s>0?n.laR:n.laL,f=s>0?n.fR:n.fL;dirL(w,s*-.4,-.3,.6,_d);aimDir(L,ua,la,_d,.8*e);headPt(L,.1,-.08,s*.11,_t);aimAt(L,la,f,_t,.9*e)}rotW(L,n.head,_RW,(-.15+Math.abs(Math.sin(t*5))*.12)*e);break}
 case 'no':{rotW(L,n.head,UP,Math.sin(t*8)*.42*e);dirL(w,-.25,-.4,.85,_d);aimDir(L,n.uaR,n.laR,_d,.8*e);dirL(w,-.05,.85,.45,_d);aimDir(L,n.laR,n.fR,_d,.8*e);break}
 case 'sad':{rotW(L,n.head,_RW,-.55*e);rotW(L,n.torso,_RW,-.22*e);break}
 case 'surp':{rotW(L,n.torso,_RW,.18*e);rotW(L,n.head,_RW,.12*e);for(const s of[-1,1]){const ua=s>0?n.uaR:n.uaL,la=s>0?n.laR:n.laL,f=s>0?n.fR:n.fL;dirL(w,s*-.55,-.1,.55,_d);aimDir(L,ua,la,_d,.85*e);headPt(L,.28,-.05,s*.17,_t);aimAt(L,la,f,_t,.9*e)}break}
 case 'argue':{for(const s of[-1,1]){const ua=s>0?n.uaR:n.uaL,la=s>0?n.laR:n.laL;const ph=s>0?0:PI;dirL(w,s*-.45,-.35,.8,_d);aimDir(L,ua,la,_d,.8*e);dirL(w,s*-.25,.25+Math.sin(t*6.5+ph)*.55,1,_d);aimDir(L,la,s>0?n.fR:n.fL,_d,.8*e)}rotW(L,n.head,_RW,Math.sin(t*5.5)*.1*e);if(po)lookAt(L,w,po.root.position,.8*e);break}
 case 'cross':{for(const s of[-1,1]){const ua=s>0?n.uaR:n.uaL,la=s>0?n.laR:n.laL,f=s>0?n.fR:n.fL;dirL(w,s*-.1,-.85,.5,_d);aimDir(L,ua,la,_d,.85*e);chestPt(L,.2,-.12,-s*.14,_t);aimAt(L,la,f,_t,.9*e)}rotW(L,n.head,UP,.55*e*(D.away||1));rotW(L,n.head,_RW,.1*e);break}
 case 'bow':{rotW(L,n.torso,_RW,-.5*e);rotW(L,n.abd,_RW,-.2*e);rotW(L,n.head,_RW,-.2*e);break}
 case 'talk':{if(po)lookAt(L,w,po.root.position,.9*e);if(D.spk&&D.spk()===w){rotW(L,n.head,_RW,Math.sin(t*5)*.08*e);dirL(w,-.4,-.5,.75,_d);aimDir(L,n.uaR,n.laR,_d,(.5+.2*Math.sin(t*2.3))*e)}else rotW(L,n.head,_RW,-Math.max(0,Math.sin(t*2.4+(D.ph||0)))*.18*e);break}
 case 'point':{if(!D.at)break;_t.copy(D.at);_t.y+=1.1;n.uaR.getWorldPosition(_a);_d.copy(_t).sub(_a).normalize();aimDir(L,n.uaR,n.laR,_d.clone(),e);aimDir(L,n.laR,n.fR,_d.clone(),e);lookAt(L,w,D.at,1*e);if(D.shake)rotW(L,n.head,UP,Math.sin(t*7)*.2*e);break}
 case 'look':{if(D.at)lookAt(L,w,D.at,e);break}
 }}
function lookAt(L,w,p,k){const want=wrapA(Math.atan2(p.x-w.root.position.x,p.z-w.root.position.z)-w.root.rotation.y);const c=Math.max(-1.1,Math.min(1.1,want));rotW(L,L.bn.head,UP,c*k)}

// ================= 머리 위 표시 (하트·느낌표 등) =================
const ICT={};
function iconTex(k){if(ICT[k])return ICT[k];const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
 const heart=(c,s=1)=>{g.save();g.translate(64,66);g.scale(s,s);g.translate(-64,-66);g.beginPath();g.moveTo(64,112);g.bezierCurveTo(8,72,6,22,38,18);g.bezierCurveTo(54,16,64,30,64,40);g.bezierCurveTo(64,30,74,16,90,18);g.bezierCurveTo(122,22,120,72,64,112);g.closePath();g.fillStyle='#fff';g.lineWidth=12;g.strokeStyle='#fff';g.stroke();g.fillStyle=c;g.fill();g.restore()};
 const txt=(s,c,sz=96)=>{g.font=`900 ${sz}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#fff';g.strokeText(s,64,70);g.fillStyle=c;g.fillText(s,64,70)};
 if(k==='heart')heart('#ff4f8b');else if(k==='hearts'){heart('#ff4f8b',.8);g.save();g.translate(30,-6);g.scale(.45,.45);heart('#ff86b0');g.restore()}
 else if(k==='heart_s')heart('#ff8fb6',.7);
 else if(k==='broken'){heart('#9e6a7d');g.strokeStyle='#222';g.lineWidth=7;g.beginPath();g.moveTo(64,34);g.lineTo(54,58);g.lineTo(72,74);g.lineTo(58,104);g.stroke()}
 else if(k==='!')txt('!','#e53935',110);else if(k==='!?')txt('!?','#e53935',84);else if(k==='?')txt('?','#1e88e5',100);else if(k==='...')txt('…','#455a64',90);
 else if(k==='anger'){g.strokeStyle='#e53935';g.lineWidth=13;g.lineCap='round';for(let i=0;i<4;i++){g.save();g.translate(64,64);g.rotate(i*PI/2);g.beginPath();g.moveTo(14,-40);g.quadraticCurveTo(14,-14,40,-14);g.stroke();g.restore()}}
 else if(k==='note')txt('♪','#43a047',100);else if(k==='zz')txt('z','#5c6bc0',90);
 const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;return ICT[k]=tx}
const ICONS=[];
function icon(w,k,dur){dur=dur||2.4;const m=new THREE.SpriteMaterial({map:iconTex(k),transparent:true,depthTest:false});const sp=new THREE.Sprite(m);sp.renderOrder=20;sp.scale.set(.75,.75,1);S.scene.add(sp);ICONS.push({sp,w,t:0,d:dur,ox:(R()-.5)*.2});return sp}
function iconStep(dt){for(let i=ICONS.length-1;i>=0;i--){const c=ICONS[i];c.t+=dt;const p=c.w.root.position;c.sp.position.set(p.x+c.ox,p.y+2.15+Math.min(.35,c.t*.18),p.z);c.sp.material.opacity=Math.min(1,c.t/.25,(c.d-c.t)/.5);
  if(c.t>=c.d||!c.w.root.visible||c.w._hid){S.scene.remove(c.sp);c.sp.material.dispose();ICONS.splice(i,1)}}}

// ================= 걷기·기다리기 도우미 =================
const halted=()=>G.ev||G.fire||G.closedToday;
function* walkT(w,to,max,stop,run){stop=stop||halted;let e=0;const g=S.walk(w,to,run);const P=w.root.position;try{while(true){if(stop()||e>max)return false;if(e>.3&&Math.abs(P.x-to.x)+Math.abs(P.z-to.z)<.3&&Math.abs(P.y-to.y)<1.5)return true;const r=g.next();if(r.done)return d2(P,to)<1.7;e+=G.dt;yield}}finally{try{g.return()}catch(_){}}}
function* waitT(s,stop){let a=0;while(a<s){if(stop&&stop())return false;a+=G.dt;yield}return true}
function* turnTo(w,ang){S.face(w,ang);let a=0;while(w._yT!=null&&a<1.5){a+=G.dt;yield}}
// 몇 cm 남은 자리까지 천천히 밀착(앉기 직전·포옹 직전)
function* nudge(w,to,spd,max){spd=spd||.7;const P=w.root.position;let a=0;while(a<(max||3)){const dx=to.x-P.x,dz=to.z-P.z,L=Math.hypot(dx,dz);if(L<.03){P.x=to.x;P.z=to.z;break}const s=Math.min(L,spd*G.dt);P.x+=dx/L*s;P.z+=dz/L*s;S.gaitAnim(w,false,s/Math.max(1e-4,G.dt));a+=G.dt;yield}S.play(w,'Idle')}
function* sit(w,seat){if(d2(w.root.position,seat.p)>.04){w.pin=true;yield* nudge(w,seat.p,.8,2.5)}yield* turnTo(w,seat.f);S.replay(w,'SitDown');yield* waitT(.8);w.pin=false}
function* stand(w){if(w.cur==='SitDown'){S.replay(w,'StandUp');yield* waitT(.9)}S.play(w,'Idle')}
// 방 안으로 들어간 것처럼(모습만 감춤 — 버스는 root.visible을 보므로 root는 그대로)
function hide(w,inside){w._hid={back:w.root.position.clone()};w.g.visible=false;w.pin=true;if(inside)w.root.position.set(inside.x,w.root.position.y,inside.z);gEnd(w)}
function unhide(w){const h=w._hid;if(!h)return;w._hid=null;w.root.position.x=h.back.x;w.root.position.z=h.back.z;w.g.visible=true;w.pin=false;S.play(w,'Idle')}
function cleanup(w){if(w._hid)unhide(w);dropAll(w);gEnd(w);w.pin=false;if(w._tray){if(w.carry===w._tray)w.carry=null;if(w._tray.parent)w._tray.parent.remove(w._tray);w._tray=null}if(w._spd0){w.spd=w._spd0;w._spd0=null}S.releaseSlot(w)}

// ---- 근무 중 자리 비우기 (override, behavior.js의 B.gen 방식과 맞춤: 사고·화재 때 behavior가 알아서 끊음) ----
const workStop=()=>halted()||PH()!=='작업';
function runW(w,kind,body,opt){opt=opt||{};const B=w._bh;const home=B&&B.ret?B.ret.p.clone():w.root.position.clone(),ry=B&&B.ret?B.ret.ry:w.root.rotation.y;
 if(B&&B.gen&&w.override===B.gen){const g=B.gen;w.override=null;try{g.return()}catch(e){}}
 if(B)B.ret={p:home,ry};
 const gen=(function*(){if(B)B.busy=kind;try{yield* body(home);if(workStop())return;
   if(!opt.stay){const ok=yield* walkT(w,home,70,workStop,opt.run&&opt.run());if(ok){yield* turnTo(w,ry)}if(ok&&B&&!workStop())B.ret=null}S.play(w,'Idle')}
  finally{cleanup(w);if(B){B.busy=null;if(B.gen===gen)B.gen=null}w.replan=true}})();
 if(B)B.gen=gen;w.override=gen;return gen}
function freeAtStation(w){const B=w._bh;if(!B||B.gen||w.override||w.exempt||w.dead||w.absent>0||!w.root.visible||w.state!=='work'||w.carry||w.holding||w.fixed)return false;
 if(w.role==='프레스'){const pr=S.presses[w.idx];if(pr&&pr.state==='loaded')return false}return B.stillT>.3}

// ---- 하루 흐름 가로채기 (brain 교체: 끝나면 brain=null → index.html dayBrain이 새로 이어감) ----
function hijack(w,body,tag){S.seats.forEach(s=>{if(s.used===w)s.used=null});S.releaseSlot(w);
 const g=(function*(){try{yield* body()}finally{cleanup(w)}if(w.brain===g)w.brain=null})();w.brain=g;w._hj=tag;return g}

// ================= 식당 직원 =================
const SKIN=['#e8b98f','#f0c9a4','#e2ae84','#d9a37a'];
const STAFF=[];
const MENU=['제육볶음·된장국·계란말이','닭갈비·미역국·감자조림','돈까스·크림스프·샐러드','고등어구이·김치찌개·멸치볶음','소불고기·콩나물국·잡채','카레라이스·유부장국·깍두기','비빔밥·순두부찌개·김치전'];
let todayMenu='';
function boneAdd(w,name,obj,localPos){// 기본 자세 기준으로 뼈에 붙임
 const b=S.boneOf(w,name);if(b===w.g)return;const r=w.root;const keep={p:r.position.clone(),ry:r.rotation.y,v:r.visible};r.position.set(0,0,0);r.rotation.set(0,0,0);r.updateMatrixWorld(true);
 obj.position.copy(localPos);r.add(obj);r.updateMatrixWorld(true);b.attach(obj);r.position.copy(keep.p);r.rotation.y=keep.ry}
function makeStaff(kind,i){const isN=kind==='nutri';
 const col=isN?{Shirt:'#ffffff',Vest:'#f7f9fb',Pants:'#cfd8dc',Hat:'#fafafa',Skin:SKIN[i%4],Hair:'#3b2a20',Shoes:'#eceff1',Pocket:'#e0e0e0',Badge:'#1565c0'}
  :{Shirt:'#fbfbfb',Vest:'#d9ecf7',Pants:'#f4f4f4',Hat:'#ffffff',Skin:SKIN[i%4],Hair:'#2b1d14',Shoes:'#f5f5f5',Pocket:'#ffffff',Badge:'#ffffff'};
 const p=S.makePerson('worker_f',col);
 p.mixer.update(0);p.g.updateMatrixWorld(true);
 const white=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8});
 // 위생모(머리 위 둥근 모자)
 {const cap=new THREE.Mesh(new THREE.CylinderGeometry(.165,.15,.15,16),white);const hb=S.boneOf(p,'Head');hb.getWorldPosition(_t);cap.userData.kitchenWear=1;boneAdd(p,'Head',cap,V(0,_t.y+.13,0.0))}
 if(!isN){// 앞치마(가슴~무릎) · 장화
  const ap=new THREE.Mesh(new THREE.BoxGeometry(.34,.62,.02),new THREE.MeshStandardMaterial({color:'#e8f1f8',roughness:.85}));const tb=S.boneOf(p,'Torso');tb.getWorldPosition(_t);ap.userData.kitchenWear=1;boneAdd(p,'Abdomen',ap,V(0,_t.y-.32,.17));
  for(const sd of['L','R']){const lb=S.boneOf(p,'Foot'+sd);if(lb===p.g)continue;lb.getWorldPosition(_t);const bt=new THREE.Mesh(new THREE.CylinderGeometry(.075,.07,.3,10),new THREE.MeshStandardMaterial({color:'#f2f2f2',roughness:.4}));bt.userData.kitchenWear=1;boneAdd(p,'LowerLeg'+sd,bt,V(_t.x,_t.y+.13,_t.z))}}
 else{// 흰 가운 아래자락
  const gw=new THREE.Mesh(new THREE.CylinderGeometry(.2,.25,.4,14,1,true),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:THREE.DoubleSide}));const hb=S.boneOf(p,'Hips');hb.getWorldPosition(_t);gw.userData.kitchenWear=1;boneAdd(p,'Hips',gw,V(0,_t.y-.12,0))}/* kitchenWear: 위생모·앞치마·장화·가운 — 사복일 때 숨김(staffPlain) */
 const names=isN?['정미숙']:['박순자','이옥희','김말순'];
 const w=Object.assign(p,{role:isN?'영양사':'조리원',name:names[isN?0:i],sex:'F',absent:0,dead:false,state:'home',staffIdx:i,
  arrive:isN?6*60+40:6*60+12+i*4,leave:isN?16*60+20:15*60+5+i*6});/* 2026-12-10 광수 '출근 너무 늦음': 점심 140석 준비(밥·국·반찬 손질 4~5시간) → 조리원 06:30쯤부터, 영양사 07:20쯤 주방(탈의 자리) 도착.
   arrive = 맵 끝에 나타나는 시각 — 걸어서 주방 탈의 자리까지 출근 시간대(1초=12초)에 약 15분, 작업 시간대(1초=30초)에 약 35분 */
 w.spd=1.3;hookL(w);w.brain=staffDay(w);S.extras.push(w);STAFF.push(w);return w}
function carPt(w){// 출퇴근 나타나는/사라지는 곳: 실제 차가 있는 칸의 운전석 옆 보행로(walk) — 사무직 칸(office)은 빼고, 차 있는 칸이 없으면 보행자 출입문 밖(버스·도보 출근)
 const F=window.FAC,PK=F&&F.parking;const k=w.staffIdx+(w.role==='영양사'?3:0);
 if(PK&&Array.isArray(PK.spaces)){const mine=PK.spaces.filter(s=>s.car&&!s.office&&(s.staff||s.kitchen||!s.visitor));if(mine.length){const s=mine[k%mine.length];const p=s.walk||s.p;return S.freeV(V(p.x,0,p.z))}}
 const A=F&&F.annex;if(A&&A.gateOut)return S.freeV(V(A.gateOut.x-.5*(k%4),0,A.gateOut.z+.4*(k%2)));
 return V(-15+w.staffIdx*1.2-(w.role==='영양사'?3:0),0,30.5)}
const CF=()=>N.cafe;
// 주방 뒷문(FAC.cafe.kitchenDoor) — 직원은 식당 홀 문이 아니라 이 문으로 드나듦
const kDoor=()=>{const f=window.FAC&&window.FAC.cafe;const v=f&&(f.staffDoor||f.kitchenDoor||f.kitchenOut);/* staffDoor: 신관 주방 뒷문(조리원 출근) */return v&&v.isVector3?V(v.x,0,v.z):null};
const kOut=()=>{const f=window.FAC&&window.FAC.cafe;const v=f&&(f.kitchenOut||f.kitchenDoor);return v&&v.isVector3?V(v.x,0,v.z):null};
const SERVE={};// 배식대 i번에 지금 와 있는 사람
let staffLog={};
function slog(k,t){if(staffLog[k]===G.day)return;staffLog[k]=G.day;LOG(t)}
// 2026-12-10 광수: 이모님·영양사도 사복으로 출근 → 직원 칸(조리원 휴게·탈의)에서 위생복·위생모·마스크로 갈아입고, 퇴근 때 다시 사복
const SP_TOP=['#b0717a','#7f8fa6','#a1887f','#6d8b74','#9c7bb0','#c49a6c'],SP_BOT=['#4a4a55','#3b4a66','#5b4a3a','#2f3640'];
function staffPlain(w,on){if(!w.g||w._sp===on)return;w._sp=on;const k=(w.staffIdx||0)+(w.role==='영양사'?3:0);
 w.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{const n=m.name;if(n!=='Shirt'&&n!=='Pants'&&n!=='Vest'&&n!=='Apron')return;if(!m.userData.c0)m.userData.c0=m.color.clone();
  if(on){m.color.set(n==='Pants'?SP_BOT[k%SP_BOT.length]:SP_TOP[k%SP_TOP.length]).convertSRGBToLinear()}else m.color.copy(m.userData.c0)})});
 const K=w._ppe;if(K&&K.worn){K.worn.cap=!on;K.worn.mask=!on;K.worn.apron=false;/* 앞치마는 몸에 붙인 것(kitchenWear) 하나만 — 보호구 앞치마까지 켜면 두 겹 */try{window.PPE&&PPE.sync&&PPE.sync(w)}catch(e){}}
 w.g.traverse(o=>{if(o.userData&&o.userData.kitchenWear)o.visible=!on})}
/* 조리원 탈의 자리(FAC.cafe.cookRoom, 복지관 2층 직원 칸)까지 걸어가 갈아입음. 자리 높이(y)를 그대로 써야 2층으로 감 — 전엔 y 0으로 걸어 1층 같은 x·z(남자 탈의실 쪽)에서 갈아입었음.
   못 가면(길 막힘) 세 번까지 다시 걸음 — 도착한 뒤에만 갈아입음(길 위에서 옷이 바뀌지 않게) */
const crSpot=w=>{const CR=window.FAC&&FAC.cafe&&FAC.cafe.cookRoom;if(!CR||!CR.length)return null;const sp=CR[(w.staffIdx||0)%CR.length];const v=V(sp.x,sp.y||0,sp.z);v.f=sp.f;return v};
function* toCR(w,max){const sp=crSpot(w);if(!sp)return true;const P=w.root.position;for(let k=0;k<3;k++){yield* walkT(w,sp.clone(),max||200,()=>false);if(Math.hypot(P.x-sp.x,P.z-sp.z)<1.2&&Math.abs(P.y-sp.y)<1)break}if(sp.f!=null)yield* turnTo(w,sp.f);return Math.hypot(P.x-sp.x,P.z-sp.z)<1.2&&Math.abs(P.y-sp.y)<1}
function* staffChange(w,plain){const ok=yield* toCR(w);if(!ok)slog('crFail'+w.name,`${w.name} — 탈의 자리까지 못 가서 가까운 곳에서 갈아입음(길 확인 필요)`);gst(w,'clip',4);yield* waitT(4);gEnd(w);staffPlain(w,plain)}
function* staffDay(w){while(true){const t=G.t,ph=PH();const c=CF();
  if(!c||ph==='밤'||t<w.arrive||t>=w.leave||G.closedToday){if(w.root.visible&&(t>=w.leave||G.closedToday)){if(G.closedToday)w.exempt=true;if(!w._sp){yield* staffChange(w,true);slog(w.role==='영양사'?'nutOut':'cookOut',w.role==='영양사'?'영양사 — 사복으로 갈아입고 퇴근':'조리원 이모님들 — 위생복 벗고 사복으로 갈아입고 퇴근')}else staffPlain(w,true);if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.go(w);/* 지도 끝으로(commute.js) */else{yield* walkT(w,carPt(w),120,()=>false);w.root.visible=false}w.state='home'}yield;continue}
  if(!w.root.visible){staffPlain(w,true);if(window.COMMUTE&&COMMUTE.ready()){w.g.visible=true;yield* COMMUTE.come(w,{});/* 지도 끝에서 걸어오거나 차로(commute.js) */}else{w.root.visible=true;w.g.visible=true;w.root.position.copy(carPt(w)).setY(.15)}w.state='in';S.play(w,'Idle');
   if(w.role==='영양사'){todayMenu=S.MENU?S.MENU.today().name:MENU[(G.day*3+hash(String(G.day)))%MENU.length]}// kitchen.js 메뉴와 같게
   {const sp=crSpot(w);if(!sp||sp.y<1)yield* walkT(w,(kDoor()||c.door.p).clone(),120,()=>false)}/* 탈의 자리가 복지관 2층이면 옛 출입동 뒷문으로 돌지 않고 바로 */
   {yield* staffChange(w,false);slog(w.role==='영양사'?'nutCh':'cookCh',w.role==='영양사'?'영양사 — 사복에서 위생복·위생모로 갈아입음':'조리원 이모님들 — 사복에서 위생복·모자·앞치마로 갈아입음(직원 칸 휴게·탈의실)')}/* 조리원 휴게·탈의실(신관 직원 칸, 주방에서만 들어감) */
   if(w.role==='조리원')slog('cookIn','식당 — 조리원 이모님들 출근, 점심 준비 시작 (쌀 씻기·재료 손질)');else slog('nutIn',`영양사 출근 — 오늘 점심 메뉴: ${todayMenu||MENU[0]}`);continue}
  if(t<11*60+48){yield* (w.role==='영양사'?nutriWork(w):cook(w));continue}
  if(t<12*60+50||servingBusy()){yield* (w.role==='영양사'?nutriServe(w):serveShift(w));continue}
  if(t<13*60+18&&!w.ate){yield* staffEat(w);continue}
  if(w.role==='조리원'&&t<13*60+40&&w._crD!==G.day){w._crD=G.day;const CR=window.FAC&&FAC.cafe&&FAC.cafe.cookRoom,BN=window.FAC&&FAC.cafe&&FAC.cafe.cookBench;if(BN&&BN.length){/* C_patch9: 쉴 땐 휴게실 긴 의자에 앉음 */const k=(w.staffIdx||0)%BN.length;const sp=BN[k];take('cookBn'+k,w);try{const okB=yield* walkT(w,V(sp.x,sp.y||0,sp.z),80,()=>false);if(okB&&d2(w.root.position,sp)<.6)yield* sit(w,{p:V(sp.x,sp.y,sp.z),f:sp.f});/* 의자 앞까지 못 왔으면 앉지 않음(엉뚱한 자리에 주저앉지 않게) */slog('cookRest','조리원 이모님들 — 늦은 점심 뒤 휴게실 긴 의자에 앉아 잠깐 쉼');const t0=G.t;while(G.t<t0+8&&G.t<13*60+40){yield}yield* stand(w)}finally{drop('cookBn'+k)}}else if(CR&&CR.length){const sp=CR[(w.staffIdx||0)%CR.length];yield* walkT(w,V(sp.x,sp.y||0,sp.z),80,()=>false);if(sp.f!=null)yield* turnTo(w,sp.f);slog('cookRest','조리원 이모님들 — 늦은 점심 뒤 휴게·탈의실에서 잠깐 쉼');const t0=G.t;while(G.t<t0+8&&G.t<13*60+40){yield}}continue}/* 점심 뒤 잠깐 쉼(조리원 휴게실) */
  if(t<14*60+20){yield* (w.role==='영양사'?nutriWork(w,true):clean(w));continue}
  yield* (w.role==='영양사'?nutriWork(w,true):cook(w,true))}}
/* 늦은 점심(13:00~13:30): 12~13시에 식당에 못 온 사람은 식당이 13:30까지 더 열고 조리원이 배식 — 그 사람의 쉬는 시간만 뒤로 밀림(근로기준법 제54조: 8시간이면 1시간 이상, 근로시간 도중에 휴게). 13:30까지도 못 오면 도시락 */
const LATE_END=13*60+30;
const lateOne=o=>o._lateD===G.day&&o._eatDay!==G.day;
const lateLunchOn=()=>PH()==='작업'&&G.t<LATE_END+15&&[...W,...(S.OFF||[])].some(o=>(o._lateD===G.day||o._sit2D===G.day)&&o._lunchSt&&o._lunchSt!=='free');
window.__lateLunch=lateLunchOn;// index.html 시계: 늦은 점심 먹는 사람이 있는 동안은 점심 시계(시뮬 1초 = 6초)
function servingBusy(){const c=CF();if(!c)return false;const q=W.some(o=>o._lunchSt==='queue'||o._lunchSt==='serve');return q&&G.t<12*60+58||G.t<LATE_END&&[...W,...(S.OFF||[])].some(lateOne)}
function* cook(w,light){const c=CF();const K=c.kitchen;let i=freeOf('k',K,w);if(i<0){yield* waitT(2);return}if(R()<.5&&K.length>1){const j=(w.staffIdx+(R()*K.length|0))%K.length;if(!taken('k'+j))i=j}
 take('k'+i,w);const s=K[i];yield* walkT(w,s.p.clone(),40,()=>false);if(s.f!=null)yield* turnTo(w,s.f);
 const kinds=light?['wipe','wash']:['stir','chop','stir','wash'];const k=kinds[R()*kinds.length|0];gst(w,k,6+R()*8);let a=0;const d=w._L.g.d;while(a<d&&w._L.g){a+=G.dt;yield}gEnd(w);
 if(!light&&R()<.25){S.replay(w,'PickUp');yield* waitT(1.1);S.play(w,'Idle')}drop('k'+i);
 if(!light&&G.t>10*60+30&&R()<.15)slog('cook2','식당 — 국 끓는 냄새, 이모님들 반찬 담기 시작')}
function* nutriWork(w,after){const c=CF();const t=G.t;
 if(!after&&t>=11*60&&staffLog.taste!==G.day){const K=c.kitchen;const s=K[R()*K.length|0];yield* walkT(w,s.p.clone().addScaledVector(fwdV((s.f||0)+PI/2),.8),40,()=>false);if(s.f!=null)yield* turnTo(w,s.f);gst(w,'stir',4);yield* waitT(4);gst(w,'clip',3);yield* waitT(3);gEnd(w);slog('taste','영양사 — 검식(맛·간·온도 확인) 끝, 배식 준비 완료');return}
 if(R()<.45&&STAFF.length>1){const o=STAFF.filter(x=>x!==w&&x.root.visible&&!x._hid&&d2(x.root.position,w.root.position)<7)[0|R()*3];if(o){const tp=o.root.position.clone();const off=w.root.position.clone().sub(tp).setY(0);if(off.lengthSq()<.01)off.set(1,0,0);off.normalize().multiplyScalar(1.1);yield* walkT(w,S.freeV(tp.clone().add(off)),30,()=>false);S.lookAtP(w,o.root.position);gst(w,'talk',4,{o,spk:()=>w});yield* waitT(4);gEnd(w);return}}
 const NS=window.FAC&&FAC.cafe&&FAC.cafe.nutriSeat;if(NS){/* C_patch9: 영양사실 책상 의자에 앉아 서류 봄 */const okN=yield* walkT(w,V(NS.x,NS.y,NS.z),60,()=>false);if(okN&&d2(w.root.position,NS)<.6){yield* sit(w,{p:V(NS.x,NS.y,NS.z),f:NS.f});const d=8+R()*6;gst(w,'clip',d);yield* waitT(d);gEnd(w);yield* stand(w);return}}
 const n=c.nutri;yield* walkT(w,n.p.clone(),40,()=>false);if(n.f!=null)yield* turnTo(w,n.f);gst(w,'clip',8+R()*6);yield* waitT(8+R()*6);gEnd(w)}
function* serveShift(w){const c=CF();const st=c.staff;let i=Math.min(st.length-1,w.staffIdx+(st.length>3?1:0))%st.length;
 if(w.staffIdx>=st.length){yield* cook(w);return}
 /* 배식 칸은 이모님마다 하나씩(자리 표 'cookSt') — 번호가 겹쳐 두 분이 한 칸에 겹쳐 서던 문제 */if(!take('cookSt'+i,w)){const ord=[1,2,3,0].filter(j=>j<st.length);let ok=false;for(const j of ord)if(take('cookSt'+j,w)){i=j;ok=true;break}if(!ok){yield* cook(w);return}}
 try{
 slog('serveOn','식당 배식 시작 — 이모님들 배식대에 섬');
 const s=st[i];yield* walkT(w,s.p.clone(),40,()=>false);yield* turnTo(w,s.f);S.play(w,'Idle');w._srv=i;
 while(G.t<12*60+50||servingBusy()){const cu=SERVE[i];if(cu&&cu.root.visible&&cu._want===i){gst(w,'serve',1.3);cu._want=-1;cu._got=i;relOf(w,cu.name).f+=.01;if(fr(w,cu)>.3&&mind(w).fl['xtra'+cu.name]!==G.day&&R()<.3){mind(w).fl['xtra'+cu.name]=G.day;LOG(`조리원 ${w.name} — ${cu.name}에게 "많이 먹어요" 고기 한 국자 더`);remember(cu,'xtra',w,.4,`${w.name} 이모님이 반찬 더 주심`)}yield* waitT(1.3)}else if(!w._L.g&&R()<.004)gst(w,'stir',3);yield}
 }finally{w._srv=null;gEnd(w);drop('cookSt'+i)}slog('serveOff','배식 끝 — 조리원·영양사 늦은 점심')}
function* nutriServe(w){const c=CF();const st=c.staff;const inK=kDoor()&&st.length>1;
 const sp=inK?st[st.length-1].p.clone().addScaledVector(st[st.length-1].p.clone().sub(st[st.length-2].p).setY(0).normalize(),1.1):c.tray?c.tray.p.clone().lerp(c.serve[c.serve.length-1].p,.5):c.serve[0].p.clone().add(V(1.5,0,0));
 const pos=S.claimSlot('nutriS',w,S.freeV(sp),1.6);yield* walkT(w,pos,60,()=>false);if(inK)yield* turnTo(w,st[st.length-1].f);
 const t0=G.t;while(G.t<12*60+50||servingBusy()){if(R()<.004){const sat=W.filter(o=>o._lunchSt==='eat');if(sat.length){S.lookAtP(w,sat[R()*sat.length|0].root.position)}}if(!w._L.g&&R()<.003)gst(w,'clip',4);
  if(G.t-t0>8&&staffLog.nsay!==G.day&&W.some(o=>o._lunchSt==='eat')){slog('nsay','영양사 — 식당 돌며 "국 더 드릴까요? 반찬 모자라면 말씀하세요"')}yield}
 S.releaseSlot(w,'nutriS')}
function* staffEat(w){const c=CF();const order=STAFF.indexOf(w);
 {const t0=G.t;while(G.t<t0+order*1.6&&G.t<13*60+10)yield}// 한꺼번에 나가지 않게 순서대로
 let i=-1;const base=c.seats[c.seats.length-1].p;const ids=c.seats.map((_,k)=>k).filter(k=>!taken('seat'+k)).sort((a,b)=>d2(c.seats[a].p,base)-d2(c.seats[b].p,base));i=ids[0];
 if(i==null){w.ate=G.day;return}take('seat'+i,w);const s=c.seats[i];yield* walkT(w,s.p.clone(),60,()=>false);yield* sit(w,s);
 const nb=STAFF.find(o=>o!==w&&o._lunchSt==='eat'&&d2(o.root.position,w.root.position)<2.5);w._lunchSt='eat';gst(w,'eat',0,{ph:R()*6,look:nb});
 while(G.t<13*60+16+order)yield;gEnd(w);w._lunchSt=null;yield* stand(w);drop('seat'+i);w.ate=G.day;
 if(order===0)slog('stfEat','조리원·영양사 점심 끝 — 설거지·식당 청소 시작')}
function* clean(w){const c=CF();const r=R();
 // 식당 홀 탁자 닦기: 주방 뒷문이 따로 있으면 하루 한 사람(돌아가며)이 한 번에 몰아서 닦고 돌아옴(왔다 갔다 줄지어 다니지 않게)
 const cooks=STAFF.filter(o=>o.role==='조리원');const mine=!kDoor()||cooks.indexOf(w)===G.day%Math.max(1,cooks.length);
 if(mine&&w._dine!==G.day&&c.seats.length){w._dine=G.day;const tb=[];for(let k=0;k<c.seats.length;k+=4)tb.push(k);for(let i=tb.length-1;i>0;i--){const j=R()*(i+1)|0;[tb[i],tb[j]]=[tb[j],tb[i]]}
  let n=0;for(const k of tb){if(n>=6||G.t>=14*60+15)break;if(taken('seat'+k))continue;const s=c.seats[k];const p=s.p.clone().addScaledVector(fwdV(s.f),-.35);
   if(!(yield* walkT(w,S.freeV(p),kDoor()?80:40,()=>false)))continue;yield* turnTo(w,s.f);gst(w,'wipe',4+R()*2);yield* waitT(5);gEnd(w);n++}
  if(n)slog('dineWipe',`조리원 ${w.name} — 식당 탁자 ${n}곳 행주로 닦음`);return}
 if(r<.5&&!kDoor()){const k=c.seats.length?(R()*c.seats.length|0):-1;if(k<0){yield* waitT(2);return}if(taken('seat'+k)){yield* waitT(1);return}const s=c.seats[k];const p=s.p.clone().addScaledVector(fwdV(s.f),-.35);
  yield* walkT(w,S.freeV(p),40,()=>false);yield* turnTo(w,s.f);gst(w,'wipe',4+R()*2);yield* waitT(5);gEnd(w)}
 else if(r<.8||!N.waste||staffLog.trash===G.day){yield* cook(w,true)}
 else{staffLog.trash=G.day;const bag=new THREE.Mesh(new THREE.BoxGeometry(.32,.32,.28),new THREE.MeshStandardMaterial({color:'#263238',roughness:.6}));S.holdItem(w,bag);
  yield* walkT(w,N.waste.p.clone(),150,()=>false);if(N.waste.f!=null)yield* turnTo(w,N.waste.f);S.replay(w,'PickUp');yield* waitT(.9);const o=S.dropItem(w,null);if(o&&o.parent)o.parent.remove(o);S.play(w,'Idle');
  LOG(`조리원 ${w.name} — 음식물 쓰레기·잔반 분리배출`);yield* walkT(w,(crSpot(w)||kDoor()||c.door.p).clone(),200,()=>false)}}/* 돌아올 땐 복지관 2층 직원 칸으로(옛 출입동 뒷문 말고) */

// ================= 점심 흐름 (근로자) =================
const TRAYG={b:new THREE.BoxGeometry(.44,.025,.32),bowl:new THREE.CylinderGeometry(.055,.04,.045,12),food:new THREE.CylinderGeometry(.05,.05,.012,12),side:new THREE.BoxGeometry(.09,.02,.07)};
const TRAYM={b:new THREE.MeshStandardMaterial({color:'#b0bec5',roughness:.5,metalness:.2}),bowl:new THREE.MeshStandardMaterial({color:'#eceff1',roughness:.4}),rice:new THREE.MeshStandardMaterial({color:'#fffdf5'}),soup:new THREE.MeshStandardMaterial({color:'#b5652b'}),g:new THREE.MeshStandardMaterial({color:'#7cb342'}),r:new THREE.MeshStandardMaterial({color:'#e53935'}),y:new THREE.MeshStandardMaterial({color:'#fbc02d'})};
function makeTray(){if(S.TRAYK)return S.TRAYK.make();// kitchen.js 6칸 식판(메뉴·잔반)
 const g=new THREE.Group();const b=new THREE.Mesh(TRAYG.b,TRAYM.b);g.add(b);g.userData.food=[];
 const add=(geo,m,x,z,y)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.visible=false;g.add(o);g.userData.food.push(o);return o};
 add(TRAYG.bowl,TRAYM.bowl,-.1,.07,.035);add(TRAYG.food,TRAYM.rice,-.1,.07,.056);add(TRAYG.bowl,TRAYM.bowl,.1,.07,.035);add(TRAYG.food,TRAYM.soup,.1,.07,.054);
 add(TRAYG.side,TRAYM.g,-.13,-.08,.022);add(TRAYG.side,TRAYM.r,0,-.08,.022);add(TRAYG.side,TRAYM.y,.13,-.08,.022);return g}
function trayFill(tr,stage){if(tr.userData.trayK&&S.TRAYK){S.TRAYK.fill(tr,stage);return}const f=tr.userData.food;f.forEach((o,i)=>{o.visible=stage>=4?false:(i<[0,4,7,7][stage])});if(stage>=4){f[0].visible=f[2].visible=true}}
const lunchStop=()=>halted()||PH()!=='점심';
function seatOpp(c,i){const s=c.seats[i];const fw=fwdV(s.f);let best=-1,bd=9;c.seats.forEach((o,j)=>{if(j===i)return;const dv=o.p.clone().sub(s.p);const L=dv.length();if(L<.8||L>2.4)return;if(Math.abs(wrapA(o.f-s.f-PI))>.5)return;const al=dv.dot(fw)/L;if(al<.8)return;if(L<bd){bd=L;best=j}});return best}
function seatNb(c,i){const s=c.seats[i];return c.seats.map((o,j)=>j).filter(j=>j!==i&&Math.abs(wrapA(c.seats[j].f-s.f))<.4&&d2(c.seats[j].p,s.p)<1.05)}
function chooseSeat(w){const c=CF();const free=c.seats.map((_,i)=>i).filter(i=>!taken('seat'+i)||RES.get('seat'+i)===w);if(!free.length)return -1;
 const P=pairOf(w);const mate=P&&P.st>=2&&P.fight!==G.day?other(P,w):null;
 if(mate){const ms=mate._seat;if(ms!=null){const o=seatOpp(c,ms);if(o>=0&&free.includes(o))return o}else{const ok=free.filter(i=>{const o=seatOpp(c,i);return o>=0&&!taken('seat'+o)});if(ok.length){const i=ok[R()*Math.min(3,ok.length)|0];RES.set('seat'+seatOpp(c,i),mate);return i}}}
 // 자리마다 점수: 가까이 앉은 사람과의 사이(친구+, 앙금·헤어진 사이−) · 늘 앉던 자리 · 오늘 목표 · 약간의 무작위
 const m=mind(w);const occ=everyone().filter(o=>o!==w&&o._seat!=null);const goalWith=m.goal&&m.goal.k==='lunchWith'?m.goal.who:null;
 let best=free[0],bs=-1e9;for(const i of free){const sp=c.seats[i].p;let s=R()*.3+(m.habit.seat[i]||0)*.12;
  for(const o of occ){const d=d2(sp,c.seats[o._seat].p);if(d>2.2)continue;const k=d<1.3?1:.4;let f=fr(w,o);const P2=PAIRS[pairKey(w,o)];if(P2&&(P2.st<0||P2.fight===G.day))f-=1.2;if(o.name===goalWith)f+=1;s+=f*k}
  if(!occ.length)s-=d2(sp,c.door.p)*.02;if(s>bs){bs=s;best=i}}
 return best}
// 식당 줄: FAC가 준 줄 자리(꺾인 줄)를 앞에서부터 차례로
const CQ=[];const rmQ=w=>{const i=CQ.indexOf(w);if(i>=0)CQ.splice(i,1)};
function* cafeQueue(w,stop){const pts=CF().qpts;let g=null,gi=-1,gd=false;
 const last=pts[pts.length-1].p,dirT=last.clone().sub(pts[pts.length-2].p).setY(0).normalize();
 /* 줄 근처(줄 점에서 7 m 안, 같은 층)에 와야 줄 순서를 받음 — 공장 안에서 길이 막혀 못 오는 사람이 맨 앞 순서를 붙잡아 식당 안 사람 모두가 기다리던 문제 */
 const near=()=>{const q=w.root.position;return Math.abs(q.y-last.y)<1.2&&pts.some(o=>d2(q,o.p)<7)};
 {const q0=w.root.position;if(q0.y<1&&q0.x>-26.7&&q0.x<-18.6&&q0.z>-19&&q0.z<8.2)yield* viaBridge(w,stop);
  let ga=null,bd=1e9,bt=G.simT;rmQ(w);while(!near()){if(stop())return false;if(!ga){ga=S.walk(w,last.clone());bd=1e9;bt=G.simT}const dn=d2(w.root.position,last);if(dn<bd-1){bd=dn;bt=G.simT}const r=G.simT-bt>25?(ga.return(),{done:true}):ga.next();/* 25초 동안 1 m도 못 가까워지면(계단 밑 등에서 막힘) 걷기를 끊고 돌아갈 길로 */if(r.done){ga=null;if(!near()){(window.__qFail=window.__qFail||[]).push(w.name+'@'+w.root.position.x.toFixed(1)+','+w.root.position.z.toFixed(1)+' far t'+G.t.toFixed(0));yield* viaBridge(w,stop);yield* waitT(1)}}yield}}
 if(CQ.indexOf(w)<0)CQ.push(w);
 while(true){if(stop()){rmQ(w);return false}for(let k=CQ.length-1;k>=0;k--){const o=CQ[k];if(!o.root.visible||o.dead||o._lunchSt!=='queue')CQ.splice(k,1)}if(CQ.indexOf(w)<0)CQ.push(w);
  const i=CQ.indexOf(w);const tg=i<pts.length?pts[i].p:last.clone().addScaledVector(dirT,(i-pts.length+1)*.8);if(i!==gi){gi=i;g=null;gd=false}
  if(d2(w.root.position,tg)>.15&&!gd){if(!g)g=S.walk(w,tg.clone());const r=g.next();if(r.done){gd=true;if(d2(w.root.position,tg)>1.2){/* 길이 막혀 줄 자리에 못 감 — 앞자리를 붙잡고 서 있지 않게 줄 맨 뒤로 돌려 다시 걸음(뒤 사람이 영원히 기다리던 문제) */(window.__qFail=window.__qFail||[]).push(w.name+'@'+w.root.position.x.toFixed(1)+','+w.root.position.z.toFixed(1)+' i'+i+' t'+G.t.toFixed(0));const k=CQ.indexOf(w);if(k>=0)CQ.splice(k,1);CQ.push(w);gi=-1;g=null;gd=false;yield* viaBridge(w,stop);yield* waitT(1)}}yield;continue}
  if(i===0&&(d2(w.root.position,tg)<.6||gd&&d2(w.root.position,tg)<1.3))return true;/* 맨 앞: 줄 자리 근처까지 왔는데 사람·문에 밀려 딱 못 서도 배식대로 나감(맨 앞이 0.7 m 앞에서 멈춰 줄 전체가 서던 문제) */
  if(w.cur!=='Idle'&&!w.carry)S.play(w,'Idle');const f=i<pts.length&&pts[i].f!=null?pts[i].f:(i>0?angTo(w.root.position,(i-1<pts.length?pts[i-1].p:tg)):null);if(f!=null&&Math.abs(wrapA(f-w.root.rotation.y))>.2&&w._yT==null)S.face(w,f);yield}}
/* 식당 가는 길을 못 찾았을 때(공장 안 컨베이어·지게차 통로·보행교 계단 밑에서 막힘): 보행교 입구를 차례로 직접 걸어 건넌 뒤 다시 찾음.
   2라인 서쪽(컨베이어 서쪽) → 건널다리 D → 보행교 C(식당 가는 사람은 처음부터 이 길로 — 길찾기가 공장 바깥을 크게 도는 길을 고르기도 해서), C 남쪽 계단 밑에서 두 번 넘게 막히면 가운데 보행교 A로 돌아감. 신관 2·3층은 그 층 계단 문 안쪽부터. 그 밖은 몇 m 옆 빈 곳으로 비켜 선 뒤 다시 */
function* viaBridge(w,stop){const BR=k=>(S.BRIDGES||[]).find(b=>b.k===k);const D=BR('D'),C=BR('C'),A=BR('A');const q=w.root.position;
 if(q.y>2){const WF=window.WELFARE;if(WF&&WF.levelOf){const lv=WF.levelOf(q);if((lv===1||lv===2)&&WF.DI&&WF.DI[lv])yield* walkT(w,WF.DI[lv].clone(),40,stop)}return}
 if(w._vbD!==G.day){w._vbD=G.day;w._vbN=0}const n=++w._vbN;const ch=[];
 if(q.z<12.4&&C){
  if(q.z>8.0)ch.push(V(q.x<-18.6?-25:-15,0,6.5));// 지게차 통로 안이면 먼저 남쪽 보행로로
  if(q.x<-18.6&&D)ch.push(D.a,D.b);
  if(A&&(q.x>-6||n>=2||d2(q,C.b)<3))ch.push(A.b,A.a);else ch.push(C.b,C.a)}
 else{const a=n*2.4,r=2+n%3*1.5;const t=S.freeV?S.freeV(V(q.x+Math.cos(a)*r,0,q.z+Math.sin(a)*r)):null;if(t)ch.push(t)}
 for(const t of ch){if(stop&&stop())return;yield* walkT(w,V(t.x,0,t.z),90,stop)}}
const TRQ=[0,0];const OFFP=w=>(S.OFF||[]).indexOf(w)>=0;const LUNCH_OFF={'2동 조립':20,'2동 지게차':20,프레스:0,반장:0,조립:0,'2층 작업발판':0,포장:20,검수:20,'지게차 유도':20,'지게차 운전':20,운반:20};const SIT2=15;/* 점심 2부제(광수 2026-12-10): 1부 12:00(프레스·조립·2층·반장·사무직), 2부 12:20(포장·검수·지게차·운반) — 2부는 13:20까지 쉬고 돌아감(쉬는 시간 1시간 그대로, 근로기준법 제54조). 그래도 못 먹은 사람은 늦은 점심(13:30까지)·도시락 */// 팀별로 나눠 출발(줄 짧게): 사무직·프레스 12:00 / 조립 12:03 / 포장·물류 12:06
/* 점심 + 마지막 안전장치: 13:30 늦은 배식까지도 식당에 못 온 사람은 조리원이 챙긴 도시락을 그 자리에서 먹음(못 먹는 사람 0) */
function* lunchAll(w){yield* lunchW(w);if(w._lateD===G.day&&w._eatDay!==G.day&&!halted()&&!G.closedToday){w._eatDay=G.day;w._boxD=G.day;LOG(`${w.name} — 늦은 배식 시간도 놓쳐 조리원이 챙겨 둔 도시락으로 점심`);if(w.cur!=='Idle'&&!w.carry)S.play(w,'Idle');w._lunchSt='eat';gst(w,'eat',0,{ph:R()*6});const t0=G.t;try{while(G.t<t0+12&&!halted()){yield}}finally{gEnd(w);w._lunchSt=null}}}
const LWAVE={day:-1,n:{}};
function* lunchW(w){const c=CF();const B=w._bh;w._lunchSt='go';w._seat=null;
 const lunchStop=()=>{if(halted())return true;if(PH()==='점심')return false;if(w._sit2D===G.day&&PH()==='작업'){if(w._eatDay!==G.day&&w._lateD!==G.day)w._lateD=G.day;/* 2부인데 13시까지 못 먹음 → 늦은 점심 표시(끝까지 못 오면 도시락) */if(G.t<13*60+35&&w._eatDay!==G.day||G.t<13*60+22)return false}/* 2부: 13:20까지 */if(PH()==='작업'&&w._lateD!==G.day&&w._eatDay!==G.day&&G.t<LATE_END){w._lateD=G.day;LOG(`${w.name} — 점심시간에 식당까지 못 와서 늦은 점심(13:30까지 배식) — 쉬는 시간을 뒤로 미룸`)}return !(w._lateD===G.day&&PH()==='작업'&&G.t<LATE_END+15)};// 이 사람만의 점심 끝 판단(늦은 점심이면 13:45까지)
 try{
 {const off0=OFFP(w)?0:LUNCH_OFF[w.role]!=null?LUNCH_OFF[w.role]:(/^2동/.test(w.role||'')?20:0);const off=w._lOff=(window.STAFFING&&STAFFING.lunchOff)?STAFFING.lunchOff(w,off0):off0;/* staffing.js: 식당 혼잡 시 팀별 시간차(12:00/12:12/12:24) */if(off>=SIT2)w._sit2D=G.day;if(LWAVE.day!==G.day){LWAVE.day=G.day;LWAVE.n={}}const wk=LWAVE.n[off]=(LWAVE.n[off]||0)+1;const wave=Math.floor((wk-1)/20);w._lWave=wave;/* 복지관 2층 식당(검토 2026-12-10): 한 번에 20명씩, 다음 20명은 2.5분 뒤 — 기다리는 사람은 일하던 자리(휴게 자리)에서 기다림(계단·복도에서 기다리지 않게) */while(G.t<12*60+off+wave*2.5&&!lunchStop()){if(w.cur!=='Idle'&&!w.carry)S.play(w,'Idle');yield}}
 // 안전모·귀덮개는 출입동 이름표 걸이에, 장갑은 벗고 식당으로
 if(window.PPE&&window.PPE.lunchOff&&w._ppe&&!lunchStop()){const g=window.PPE.lunchOff(w);let e=0;try{while(!lunchStop()&&e<90){if(g.next().done)break;e+=G.dt;yield}}finally{try{g.return()}catch(_){}}}/* 안전모 걸이까지 길이 막혀 90초 넘게 못 가면 그만두고 식당으로 — 배식대 앞에서 PPE.trayReady가 가까운 걸이(1공장 휴게실 등)에 걺(걸이 가다 점심을 통째로 놓치던 문제) */
 {const q0=w.root.position;if(!lunchStop()&&q0.y<1&&q0.x>-26.7&&q0.x<-18.6&&q0.z>-19&&q0.z<8.2)yield* viaBridge(w,lunchStop)}/* 2라인 서쪽(컨베이어 서쪽)에서는 건널다리 D → 보행교 C로 바로 — 길찾기가 공장 바깥을 크게 도는 길을 골라 13시 전에 못 오던 문제 */
 // 다친 사람은 보건실부터
 // (다친 사람 보건실은 점심 뒤 — 점심 전에 복지동 끝 보건실까지 가면 밥을 못 먹음)
 // (화장실은 밥 먹고 나서 — 점심 전에 먼 복지동 화장실까지 가면 밥을 못 먹음)
 // 줄 끝으로 (연인이면 같이 가서 바로 뒤에 섬)
 const P=pairOf(w),mate=P&&P.st>=2&&P.fight!==G.day?other(P,w):null;
 if(mate&&mate._lunchSt==='queue')yield* waitT(.6);
 const Q=c.Q;const qback=Q.front.clone().addScaledVector(Q.dir,3);const stg=window.FAC&&FAC.cafe&&FAC.cafe.stage;/* 복지 신관: 줄 앞 한 점에 모이지 않게 식당 안 대기 자리(흩어 섬)에 먼저 옴 → 온 순서대로 줄 */if(stg&&CQ.length>=3){if(d2(w.root.position,stg)>3){const sp=S.claimSlot('cafeStg',w,V(stg.x,0,stg.z),1.4);yield* walkT(w,sp,150,lunchStop);if(d2(w.root.position,stg)>8&&!lunchStop()){yield* viaBridge(w,lunchStop);yield* walkT(w,sp,150,lunchStop)}S.releaseSlot(w,'cafeStg')}/* 줄 자리가 다 차 있으면 대기 자리에서 기다림(줄이 통로·출입문으로 넘치지 않게) */const np=(c.qpts||[]).length;while(np&&CQ.filter(o=>o._lunchSt==='queue').length>=np-1&&!lunchStop()){if(w.cur!=='Idle'&&!w.carry)S.play(w,'Idle');yield}}else if(d2(w.root.position,qback)>6)yield* walkT(w,S.freeV(qback.clone().addScaledVector(Q.dir,2)),120,lunchStop);
 if(lunchStop())return;
 w._lunchSt='queue';
 // 줄서기 → 맨 앞에서 배식대 첫 칸이 비면 나감
 const tray=makeTray();w._tray=tray;
 if(c.qpts){if(!(yield* cafeQueue(w,lunchStop)))return;
  if(c.trayAt){if(window.PPE&&PPE.trayReady&&w._ppe)yield* PPE.trayReady(w);yield* turnTo(w,c.trayAt.f!=null?c.trayAt.f:w.root.rotation.y);S.replay(w,'PickUp');yield* waitT(.5);S.holdItem(w,tray);yield* waitT(.5);S.play(w,'Idle')}
  while(!take('srv0',w)){if(lunchStop()){rmQ(w);return}yield}rmQ(w)}
 else{const qg=S.queueAt('cafe',w,Q.front,Q.dir,c.serve[0].p);while(true){if(lunchStop())return;const r=qg.next();if(r.done)break;yield}
  while(!take('srv0',w)){if(lunchStop())return;yield* S.queueAt('cafe',w,Q.front,Q.dir,c.serve[0].p);yield}S.leaveQueue('cafe',w)}
 w._lunchSt='serve';
 for(let i=0;i<c.serve.length;i++){const s=c.serve[i];if(i>0){while(!take('srv'+i,w)){if(lunchStop())return;yield}drop('srv'+(i-1))}
  yield* walkT(w,s.p.clone(),20,lunchStop);if(lunchStop())return;yield* turnTo(w,s.f);
  if(i===0&&w.carry!==tray){if(window.PPE&&PPE.trayReady&&w._ppe)yield* PPE.trayReady(w);S.replay(w,'PickUp');yield* waitT(.5);S.holdItem(w,tray);yield* waitT(.5);S.play(w,'Idle')}
  // 이모님이 서 있으면 담아 줄 때까지 잠깐
  SERVE[i]=w;w._want=i;w._got=-1;const hasStaff=STAFF.some(o=>o._srv===i&&o.root.visible&&d2(o.root.position,c.staff[i].p)<1.2);let a=0;while(hasStaff&&w._got!==i&&a<4){a+=G.dt;yield}if(!hasStaff)yield* waitT(.9);
  trayFill(tray,Math.min(3,Math.ceil((i+1)/c.serve.length*3)));if(SERVE[i]===w)SERVE[i]=null}
 trayFill(tray,3);drop('srv'+(c.serve.length-1));
 // 자리 고르기
 w._lunchSt='seat';let si=chooseSeat(w);if(si<0){si=-1}
 let seat=null;if(si>=0){take('seat'+si,w);seat=c.seats[si];w._seat=si;habitAdd(mind(w),'seat',si)}
 if(seat){yield* walkT(w,seat.p.clone(),60,lunchStop);if(lunchStop())return;yield* turnTo(w,seat.f);
  const tp=seat.p.clone().addScaledVector(fwdV(seat.f),.42);tp.y=(seat.src&&num(seat.src.tableY))||.895;// 식탁 윗면(FY+.74) 위S.dropItem(w,tp);tray.rotation.y=seat.f;
  yield* sit(w,seat)}
 else{const sp=S.claimSlot('cafeStand',w,c.door.p.clone(),3);yield* walkT(w,sp,60,lunchStop);S.play(w,'Idle')}
 // 먹기
 w._lunchSt='eat';w._eatDay=G.day;const ateFrom=G.t;const dur=10+R()*6+(B&&B.type==='느긋'?3:0)-(B&&B.type==='성실'?2:0);// (게임 시간이 빨라 실제 15~20분 식사를 압축)
 const eatEnd=w._lateD===G.day?Math.min(ateFrom+dur,LATE_END+12):w._sit2D===G.day?Math.min(ateFrom+dur,13*60+15):Math.min(ateFrom+dur,Math.min(12*60+54,12*60+30+Math.max(0,(w._lOff||0)-6)+R()*12));// 다 같이 12:45에 일어나 퇴식구가 막히지 않게
 const nb=()=>{const m=mate&&mate._lunchSt==='eat'&&d2(mate.root.position,w.root.position)<2.6?mate:null;if(m)return m;let b=null,bd=1.4;for(const o of W){if(o===w||o._lunchSt!=='eat')continue;const d=d2(o.root.position,w.root.position);if(d<bd){bd=d;b=o}}return b};
 gst(w,'eat',0,{ph:R()*6,look:nb()});let lt=0;
 if(mate&&mate._lunchSt==='eat'&&P)loveLunchLog(P);
 gossipAt(w);
 while(G.t<eatEnd){if(lunchStop())return;lt+=G.dt;if(lt>6){lt=0;const L=w._L;if(L.g&&L.g.k==='eat')L.g.data.look=nb()}yield}
 gEnd(w);trayFill(tray,4);yield* stand(w);
 // 식판 반납
 w._lunchSt='return';drop('seat'+si);w._seat=null;
 const tp2=tray.parent?tray.getWorldPosition(V()):null;if(tray.parent){S.holdItem(w,tray)}
 if(c.tray){const tf=c.tray.f!=null?c.tray.f:angTo(c.tray.p,kDoor()||c.serve[c.serve.length-1].p.clone().add(V(2,0,0)));const dir=c.tray.p.clone().sub(c.serve[c.serve.length-1].p).setY(0).normalize();// 퇴식구 선반(주방) 쪽을 보고, 줄은 배식대 반대쪽 빈 통로(벽 따라)로 — 식탁에 막히지 않게
  // 반납 줄 2개(선반 앞 0.7m 간격) — 짧은 쪽에 섬
  const lane=TRQ[0]<=TRQ[1]?0:1;TRQ[lane]++;const qk='tray'+lane;const TL=FAC.cafe&&FAC.cafe.trayLanes;let fr=lane?c.tray.p.clone().add(V(0,0,.2)).addScaledVector(fwdV(tf),-.7):c.tray.p;if(TL&&TL[lane]){fr=V(TL[lane].front.x,TL[lane].front.y||0,TL[lane].front.z);dir.copy(TL[lane].dir)}/* 복지관 2층: 반납 줄 두 개는 퇴식 공간 안에서 동쪽으로(주 통로를 막지 않게) */
  try{const qg=S.queueAt(qk,w,fr,dir,fr.clone().addScaledVector(fwdV(tf),1));let a=0;while(a<40){if(lunchStop())break;const r=qg.next();if(r.done)break;a+=G.dt;yield}
  S.face(w,tf);if(S.TRAYK&&tray.userData.trayK&&!lunchStop())yield* S.TRAYK.ret(w,tray);else{S.replay(w,'PickUp');yield* waitT(.7)}}finally{TRQ[lane]--;S.leaveQueue(qk,w)}}// 잔반 털기·수저·식판 쌓기는 kitchen.js
 if(w.carry===tray)w.carry=null;if(tray.parent)tray.parent.remove(tray);w._tray=null;S.play(w,'Idle');
 w._lunchSt='free';
 // 남은 점심시간
 yield* lunchFree(w);
 }finally{w._lunchSt=null;w._seat=null;w._want=-1;rmQ(w);S.leaveQueue('cafe',w);S.leaveQueue('tray',w);if(window.PPE&&window.PPE.lunchOn)window.PPE.lunchOn(w)}// 들고 온 안전모 다시 씀
 while(PH()==='점심'&&!halted())yield}
function* lunchFree(w){const m=mind(w),n=m.need;const P=pairOf(w);const mate=P&&P.st>=2&&P.fight!==G.day?other(P,w):null;const lim=()=>lunchStop()||G.t>=12*60+57;
 // 연애 일정(고백·다툼·재결합) → 연인과 산책
 if(P&&P.plan&&P.planAt==='lunch'){const o=other(P,w);if(o._lunchSt==='free'||o._lunchSt==='return'||o._lunchSt==='eat'){yield* duoAt(w,o,P,lim,'lunch');if(lim())return}}
 {const C=liveOf(w);if(C&&C.st===1&&C.plan==='confess'&&C.planAt==='lunch'){const o=other(C,w);if(o._lunchSt){yield* duoAt(w,o,C,lim,'lunch');if(lim())return}}}
 if(mate&&!P.plan&&(mate._lunchSt==='free'||mate._lunchSt==='return'||mate._lunchSt==='eat')&&n.love+mind(mate).need.love>.25){yield* duoAt(w,mate,P,lim,'stroll');if(lim())return}
 // 남은 시간 할 일: 점수로 고름
 const k=choose(w,'lunch');m.lastAct.lunch=k;habitAdd(m,'spot','L_'+k);
 if(k==='smoke'){yield* smokeAt(w,lim,()=>G.t>=12*60+55);return}
 if(k==='rest'||k==='vend'){yield* restAt(w,lim,k==='vend');return}
 if(k==='wc'){yield* toiletTrip(w,lim)}
 if(k==='treat'){yield* treatAt(w,lim);return}
 // 식당 밖에서 잡담 (친한 사람 쪽으로)
 const c=CF();const bf=bestFriend(w,o=>o._lunchSt==='free'&&vis(o));const base=bf?bf.root.position.clone():c.door.p.clone().addScaledVector(c.Q.dir,-1).add(V(R()*2-1,0,R()*2-1));
 const sp=S.claimSlot('afterLunch',w,S.freeV(base),3.2);yield* walkT(w,sp,60,lim);
 const grp=()=>everyone().filter(o=>o!==w&&o._lunchSt==='free'&&o.root.visible&&d2(o.root.position,w.root.position)<2.6);let spk=w,sw=0;
 const g0=grp()[0];if(g0)S.lookAtP(w,g0.root.position);gst(w,'talk',0,{o:g0||null,spk:()=>spk,ph:R()*6});
 while(!lim()){sw+=G.dt;if(sw>2.5){sw=0;const g=grp();spk=R()<.5?w:(g[0]||w);const L=w._L;if(L.g&&L.g.k==='talk')L.g.data.o=g[0]||null;
   if(g[0]&&mind(w).stress>65&&R()<.04)snap(w,g[0])}yield}gEnd(w);S.releaseSlot(w,'afterLunch')}
// 고마운 사람에게 자판기 커피 한 잔
function* treatAt(w,lim){const m=mind(w);let to=null,bg=.3;for(const nm in m.rel){const r=m.rel[nm];if(r.gr>bg){const o=byName(nm);if(o&&vis(o)&&o._lunchSt){bg=r.gr;to=o}}}
 const RS=restFor(w);if(!to||!RS||!RS.vend.length){yield* restAt(w,lim);return}
 const v=RS.vend[0];yield* walkT(w,v.p.clone(),90,lim);if(v.f!=null)yield* turnTo(w,v.f);gst(w,'serve',1.2);yield* waitT(1.4);S.replay(w,'PickUp');yield* waitT(.9);S.play(w,'Idle');
 const tp=to.root.position;const off=w.root.position.clone().sub(tp).setY(0);if(off.lengthSq()<.01)off.set(1,0,0);off.normalize().multiplyScalar(1.1);
 yield* walkT(w,S.freeV(tp.clone().add(off)),60,lim);S.lookAtP(w,to.root.position);gst(w,'serve',1.4);yield* waitT(1.4);
 LOG(`${w.name} — ${to.name}에게 자판기 커피 한 잔 건넴 ("지난번엔 고마웠어요")`);remember(to,'treat',w,.6,`${jo(w.name,'가')} 커피 사 줌`);m.rel[to.name].gr*=.4;relOf(to,w.name).f+=.1;icon(to,'note',2);
 gst(w,'talk',0,{o:to,spk:()=>((G.t*.8|0)%2?w:to)});while(!lim())yield;gEnd(w)}
const restFor=w=>(w&&w.site2&&N.rest2)||N.rest;
function* restAt(w,lim,vendF){const RS=restFor(w);let vend=RS.vend.length&&(vendF!=null?vendF:R()<.5);
 if(vend){const i=freeOf('vend',RS.vend,w,w.root.position);if(i>=0){take('vend'+i,w);const v=RS.vend[i];yield* walkT(w,v.p.clone(),90,lim);if(v.f!=null)yield* turnTo(w,v.f);gst(w,'serve',1.2);yield* waitT(1.5);S.replay(w,'PickUp');yield* waitT(1);S.play(w,'Idle');drop('vend'+i);BH.startG(w,'drink',3,true);yield* waitT(3);BH.endG(w);if(R()<.2)LOG(`${w.name} — 휴게실 자판기 커피 한 잔`)}}
 const i=freeOf('rs',RS.seats,w,w.root.position);if(i<0){const sp=S.claimSlot('restStand',w,S.freeV(RS.door.p.clone()),3);yield* walkT(w,sp,90,lim);while(!lim())yield;return}
 take('rs'+i,w);const s=RS.seats[i];yield* walkT(w,s.p.clone(),90,lim);if(lim()){drop('rs'+i);return}yield* sit(w,s);
 const B=w._bh;if(B&&B.need.fatigue>.3&&R()<.5){gst(w,'sad',0);if(R()<.3)icon(w,'zz',3)}else BH.startG(w,'phone',0,true);
 while(!lim())yield;BH.endG(w);gEnd(w);yield* stand(w);drop('rs'+i)}
function* smokeAt(w,lim,done){const sm=N.smoke;let best=0,bd=1e9;sm.forEach((s,i)=>{const d=d2(s.p,w.root.position);if(d<bd){bd=d;best=i}});const s=sm[best];
 const sp=S.claimSlot('smoke'+best,w,s.p.clone(),2.4);const ok=yield* walkT(w,sp,90,lim);if(!ok&&lim())return;
 const mates=()=>W.filter(o=>o!==w&&o._smk===best&&o.root.visible&&d2(o.root.position,w.root.position)<3);w._smk=best;
 const m0=mates()[0];S.lookAtP(w,m0?m0.root.position:s.p.clone().addScaledVector(fwdV(s.f||0),1));yield* waitT(.5);
 gst(w,'smoke',0,{look:m0||null});{const mm=mind(w);mm.fl.smk=(mm.fl.smk||0)+1;mm.stress=Math.max(0,mm.stress-4);if(m0){habitAdd(mm,'buddy',m0.name);relOf(w,m0.name).f+=.03}}if(R()<.3)LOG(`${w.name} — 흡연 구역에서 담배 한 대${m0?` (${jo(m0.name,'와')} 같이)`:''}`);
 let a=0;while(!lim()&&!(done&&done()&&a>6)){a+=G.dt;yield}gEnd(w);w._smk=null;S.releaseSlot(w,'smoke'+best)}
function* clinicVisit(w,stop){const C=N.clinic;if(!C)return;
 /* 2026-12-10 광수: 운반 홍석진이 빈 팔레트를 든 채로 보건실 침대에 누움 → 다쳐서 보건실 갈 때는 든 물건을 그 자리 바닥에 내려놓고 감(빈 팔레트는 minor.js가 나중에 제자리로 돌려놓음) */
 if(w.carry&&w.carry!==w._tray){try{S.replay(w,'PickUp');yield* waitT(.6);const pp=w.root.position;const at=S.freeV?S.freeV(V(pp.x,0,pp.z)):V(pp.x,0,pp.z);S.dropItem(w,V(at.x,.02,at.z));S.play(w,'Idle');LOG(`${w.name} — 들고 있던 물건을 바닥에 내려놓고 보건실로`)}catch(e){w.carry=null}}if(S.EDU&&S.EDU.clinicVisit){yield* S.EDU.clinicVisit(w,stop);w._inj=null;return}// edu.js: 안전관리자 응급처치·침대에 눕기const ok=yield* walkT(w,C.door.p.clone(),120,stop);if(!ok)return;if(C.door.f!=null)yield* turnTo(w,C.door.f);yield* waitT(.4);
 const k=freeOf('clin',C.spots.length?C.spots:[C.door],w);const sp=C.spots[k]||null;take('clin'+k,w);
 // 보건실 안에서 보이게: 침대 끝에 앉아 구급함으로 소독·밴드(냉찜질) — 숨기지 않음
 const FC=window.FAC&&window.FAC.clinic;const cab=FC&&FC.cabinet&&FC.cabinet.isVector3?FC.cabinet:null,chairP=FC&&FC.desk&&FC.desk.isVector3?FC.desk:null;
 try{if(cab){if(yield* walkT(w,S.freeV(cab.clone()),40,stop)){if(cab.f!=null)yield* turnTo(w,cab.f);S.replay(w,'PickUp');yield* waitT(1,()=>halted());S.play(w,'Idle')}}// 구급함 꺼냄
  if(chairP&&!taken('clinChair')){take('clinChair',w);if(yield* walkT(w,chairP.clone(),30,stop))yield* sit(w,{p:chairP.clone(),f:chairP.f!=null?chairP.f:0})}
  else if(sp){yield* walkT(w,S.freeV(sp.p.clone()),40,stop)}
  gst(w,'wipe',5);yield* waitT(5,()=>halted());gEnd(w);gst(w,'clip',4+R()*3);yield* waitT(4+R()*3,()=>halted());gEnd(w);yield* stand(w)}finally{drop('clin'+k);if(RES.get('clinChair')===w)drop('clinChair')}
 LOG(`보건실 — ${w.name} 다친 곳 소독하고 밴드 새로 붙임 (응급처치 기록 작성)`);w._inj=null}
function pickToilet(w){const L=N.toiletList||[];const f=window.FAC;
 if(L.length&&f&&typeof f.nearestToilet==='function'){try{const src=(w.site2&&(f.toilets||[]).find(t=>t.site2&&t.sex===w.sex))||f.nearestToilet(w.root.position,w.sex);/* 2동 사람은 2동 화장실(stage2b.js) */const t=L.find(x=>x.src===src);if(t)return t}catch(e){}}
 if(L.length){let best=null,bd=1e9;for(const t of L){if(t.sex!==w.sex)continue;const d=d2(t.door.p,w.root.position);if(d<bd){bd=d;best=t}}if(best)return best}
 return N.toilet[w.sex]||(w.sex==='F'?null:N.toilet.M)}
function* toiletTrip(w,stop){const T=pickToilet(w);if(!T)return false;const tk=w.sex+(T.id||'');
 const ok=yield* walkT(w,T.door.p.clone(),120,stop);if(!ok)return false;
 let use=null,key=null;let a=0;
 while(!use&&a<25){if(stop())return false;
  if(w.sex==='M'&&T.urinals.length&&R()<.8){const i=freeOf('ur'+tk,T.urinals,w,w.root.position);if(i>=0){use={kind:'u',s:T.urinals[i]};key='ur'+tk+i}}
  if(!use){const i=freeOf('st'+tk,T.stalls,w,w.root.position);if(i>=0){use={kind:'s',s:T.stalls[i],inn:T.stallIn[i]};key='st'+tk+i}}
  if(!use){if(a===0){const sp=S.claimSlot('wcWait'+tk,w,T.door.p.clone(),2);yield* walkT(w,sp,10,stop);S.play(w,'Idle')}a+=G.dt;yield}}
 S.releaseSlot(w,'wcWait'+tk);if(!use)return false;take(key,w);
 yield* walkT(w,use.s.p.clone(),30,stop);if(use.s.f!=null)yield* turnTo(w,use.s.f);
 if(use.kind==='u'){yield* waitT(4+R()*3,stop)}else{yield* waitT(.3);hide(w,use.inn?use.inn.p:use.s.p.clone().addScaledVector(fwdV(use.s.f||0),.5));yield* waitT(5+R()*6,()=>halted());unhide(w)}
 drop(key);
 if(T.sinks.length){const i=freeOf('sk'+tk,T.sinks,w,w.root.position);if(i>=0){take('sk'+tk,w);take('sk'+tk+i,w);const s=T.sinks[i];yield* walkT(w,s.p.clone(),20,stop);if(s.f!=null)yield* turnTo(w,s.f);gst(w,'wash',3.2);yield* waitT(3.2,stop);gEnd(w);drop('sk'+tk+i);drop('sk'+tk)}}
 if(w._bh)w._bh.need.bathroom=0;return true}

// ================= 탈의실 (출근·퇴근) =================
function lockerOf(w){return N.locker[w.sex]||null}
// 걸어서 몇 분 걸리는지 대충 (직선×1.35, 1 dt초 = 0.5분)
const walkMin=(w,a,b)=>d2(a,b)*1.35/Math.max(.8,w.spd||1.4)*.5;
function* lockerIn(w){const Lk=lockerOf(w);const stop=()=>halted()||!(PH()==='출근'||PH()==='TBM');
 if(Lk&&G.t<6*60+50){/* 2026-12-10 광수: 출근하면 반드시 탈의실 → 안전모 → TBM 순서(전엔 탈의실이 멀면 건너뛰고 맨머리로 TBM 장소에 모였음) */const ok=yield* walkT(w,lkGo(w,Lk),90,stop);if(!ok)Lk.spots.forEach((_,i)=>{if(RES.get(lkK(w)+i)===w)drop(lkK(w)+i)});if(ok&&!stop()){/* 문 한 점이 아니라 빈 사물함 앞(없으면 문 안쪽 흩어진 자리)으로 바로 — 문 앞에 몰려 겹치지 않게 */if(yield* lockerUse(w,Lk,true,3+R()*4,stop))w._lkReal=G.day;/* 실제로 사물함에서 갈아입음(점검용) */
   if(w===W.find(o=>o._lkIn===G.day))0;w._lkIn=G.day;if(!lkLog.inn||lkLog.inn!==G.day){lkLog.inn=G.day;LOG('출근 — 탈의실에서 작업복·안전화로 갈아입고 TBM 장소로')}}}
 {/* 안전모·보호구를 다 쓰기 전에는 TBM 장소로 가지 않음(ppe.js donSeq가 걸이에서 씌움) — 06:58까지만 기다림. 탈의실에 못 들어갔어도(길 막힘 등) 바로 보호구부터(전엔 06:44까지 맨머리로 TBM 장소에 섰다가 다시 쓰러 감) */const K=w._ppe;if(K&&K.managed&&w._lkIn!==G.day&&G.t<6*60+50)w._lkIn=G.day;while(K&&K.managed&&!K.donned&&G.t<6*60+58&&!halted())yield}
 const i=W.indexOf(w);
 if(w.role==='반장'){yield* walkT(w,S.tbmP.clone().add(V(1.3,0,0)),90,()=>halted());yield* turnTo(w,0)}
 else{const tp=window.TBM_AT&&TBM_AT(w);/* 다른 동 작업자는 자기 동 TBM 자리(stage2a.js) */if(tp){const sp=S.claimSlot('tbm2',w,tp.p,1.0);yield* walkT(w,sp,90,()=>halted());S.lookAtP(w,tp.c)}else{const a=i/Math.max(13,W.length-1)*PI*1.7+PI*.65;const sp=S.claimSlot('tbm',w,V(S.tbmP.x+Math.cos(a)*2.8,0,S.tbmP.z+Math.sin(a)*2.8),1.2);yield* walkT(w,sp,90,()=>halted());S.lookAtP(w,S.tbmP)}}
 S.play(w,'Idle');while(PH()==='출근'||PH()==='TBM')yield;S.releaseSlot(w)}
const lkLog={};
// 사물함 앞에서 보이게: 자기 칸 앞에 서서 문 여는 몸짓 → 가방 넣기/꺼내기 → (긴 의자 잠깐 앉아 안전화) — 옷 갈아입는 모습은 없음
const BAGM=new THREE.MeshStandardMaterial({color:'#37474f',roughness:.7});
const lkK=w=>'lk'+(w.sex||'M');// 남녀 탈의실 자리 이름 따로(전엔 같은 'lk'+번호를 같이 써서 서로 자리를 뺏음)
function lkGo(w,Lk){const K=lkK(w);Lk.spots.forEach((_,i)=>{if(RES.get(K+i)===w)drop(K+i)});const k=Lk.spots.length?freeOf(K,Lk.spots,w,w.root.position):-1;if(k>=0){take(K+k,w);return Lk.spots[k].p.clone()}/* 고른 자리는 바로 찜(두 사람이 같은 사물함 앞으로 겹쳐 가던 것) */const f=fwdV(Lk.door.f||0),o=(((w.root.id||0)*37)%7-3)*.6;return Lk.door.p.clone().addScaledVector(f,.7).add(V(f.z*o,0,-f.x*o))}/* 문 안쪽 0.7 m, 사람마다 옆으로 0.6 m씩 다른 자리 */
function* lockerUse(w,Lk,inn,dur,stop){stop=stop||halted;let k=Lk.spots.length?freeOf(lkK(w),Lk.spots,w,w.root.position):-1;
 if(k<0&&Lk.spots.length){/* 자리가 다 찼으면 문 안쪽에서 기다렸다가(최대 40초) 빈 자리로 — 문간 한 점에서 겹쳐 갈아입지 않음 */let a=0;while(k<0&&a<40&&!stop()){if(w.cur!=='Idle')S.play(w,'Idle');yield* waitT(.5);a+=.5;k=freeOf(lkK(w),Lk.spots,w,w.root.position)}}
 const s=k>=0?Lk.spots[k]:null;if(k>=0)take(lkK(w)+k,w);
 try{if(s){const ok=yield* walkT(w,s.p.clone(),40,stop);if(!ok)return false;if(s.f!=null)yield* turnTo(w,s.f)}
  S.replay(w,'PickUp');yield* waitT(.8,stop);
  const bag=new THREE.Mesh(new THREE.BoxGeometry(.3,.22,.14),BAGM);if(!inn)S.holdItem(w,bag);
  gst(w,'clip',Math.max(1.5,dur*.45));yield* waitT(Math.max(1.5,dur*.45),stop);gEnd(w);
  if(inn){S.holdItem(w,bag);yield* waitT(.4,stop);S.replay(w,'PickUp');yield* waitT(.8,stop)}
  const o=S.dropItem(w,null);if(o&&o.parent)o.parent.remove(o);S.play(w,'Idle');
  const B=Lk.bench||[];if(B.length&&R()<.6){const j=freeOf('lkb',B,w,w.root.position);if(j>=0){take('lkb'+j,w);const b=B[j];if(yield* walkT(w,b.p.clone(),15,stop)){yield* sit(w,b);yield* waitT(Math.max(1,dur*.35),stop);yield* stand(w)}drop('lkb'+j)}}
  return true}finally{if(k>=0)drop(lkK(w)+k);const o=w.carry||w.holding;if(o&&o.geometry&&o.material===BAGM){const d=S.dropItem(w,null);if(d&&d.parent)d.parent.remove(d)}}}
function lockInside(Lk,w){if(Lk.hideAt&&Lk.hideAt.length){const k=freeOf('lh',Lk.hideAt,w);if(k>=0)return Lk.hideAt[k].p}if(Lk.spots.length){const k=freeOf(lkK(w),Lk.spots,w);if(k>=0)return Lk.spots[k].p}if(Lk.inn)return Lk.inn.p;return Lk.door.p.clone().addScaledVector(fwdV(Lk.door.f||0),1.2)}
function* lockerOut(w){let Lk=lockerOf(w);const stop=()=>halted()||PH()!=='퇴근'||G.t>=16*60+41;if(Lk&&G.t+walkMin(w,w.root.position,Lk.door.p)+walkMin(w,Lk.door.p,S.busStop)+4>16*60+36)Lk=null;
 const P=pairOf(w),mate=P&&P.st>=2&&P.fight!==G.day?other(P,w):null;
 if(Lk){const ok=yield* walkT(w,lkGo(w,Lk),120,stop);if(ok&&!stop()){
   // 마지막 한 명이면(버스가 빈 줄 알고 떠나지 않게) 안 숨고 짐만 챙김
   const shower=(w.role==='프레스'||w.role==='2층 작업발판')&&R()<.5&&N.shower[w.sex]&&!(window.COMMUTE&&COMMUTE.mode(w)!=='bus');/* 차·자전거 출퇴근자는 주차장까지 멀어 샤워 생략 */
   if(shower){hide(w,lockInside(N.shower[w.sex],w));yield* waitT(10+R()*4,()=>halted());unhide(w)}// 샤워: 칸 문 닫힘(안 보임)
   yield* lockerUse(w,Lk,false,4+R()*3,stop);if(shower&&R()<.5)LOG(`${w.name} — 퇴근 전 샤워실에서 땀 씻고 나옴`);
   if(lkLog.out!==G.day){lkLog.out=G.day;LOG('퇴근 — 탈의실에서 작업복 벗어 사물함에 넣고 버스로')}}}
 w._lkOut=G.day;
 if(mate&&W.indexOf(mate)>=0&&!stop()){// 먼저 나온 사람이 기다렸다가 손잡고 버스까지
  const sc=P.home||(P.home={day:G.day,a:null,b:null,go:false,done:false});if(sc.day!==G.day)Object.assign(sc,{day:G.day,a:null,b:null,go:false,done:false});
  if(!sc.a){sc.a=w;let a=0;const sp=S.claimSlot('lkWait',w,S.freeV(w.root.position.clone().add(V(1,0,1))),2);yield* walkT(w,sp,10,stop);S.play(w,'Idle');while(!sc.b&&a<40&&!stop()){a+=G.dt;yield}S.releaseSlot(w,'lkWait');
   if(sc.b){sc.go=true;S.lookAtP(w,mate.root.position);icon(w,'heart_s',2);yield* waitT(.8);LOVE(`[연애] ${w.name}·${mate.name} — 손잡고 같이 퇴근 버스로`);yield* duoWalk(w,mate,S.freeV(S.busStop.clone().add(V(-2.5,0,0))),stop,sc);sc.done=true}}
  else if(sc.a!==w){sc.b=w;let a=0;while(!sc.go&&a<5&&!stop()){a+=G.dt;yield}if(sc.go){while(!sc.done&&!stop())yield}}}}

// ================= 두 사람 같이 걷기 (손잡기) =================
function* duoWalk(ld,fo,to,stop,sc){const st={fdone:false};const spd0=ld.spd;ld._spd0=ld._spd0||spd0;ld.spd=Math.min(ld.spd||1.4,fo.spd||1.4,1.35)*.92;
 const side=1;const fg=followGen(fo,ld,st,side);fo._follow=fg;if(window.CROWD)CROWD.pair(ld,fo,.5);
 gst(ld,'hold',0,{o:fo,talk:true});
 const g=S.walk(ld,to);let e=0;try{while(true){if(stop()||e>90)break;const r=g.next();fg.next();if(r.done)break;e+=G.dt;yield}}finally{try{g.return()}catch(_){};st.fdone=true;fo._follow=null;if(window.CROWD)CROWD.unpair(ld,fo);ld.spd=ld._spd0||spd0;ld._spd0=null;gEnd(ld,'hold');gEnd(fo,'hold')}
 S.play(ld,'Idle');S.play(fo,'Idle')}
function* followGen(f,ld,st,side){const P=f.root.position;let holding=false;
 while(!st.fdone){const lp=ld.root.position,ly=ld.root.rotation.y;const fw=fwdV(ly),rt=rightV(ly);
  let tg=lp.clone().addScaledVector(rt,side*.78);if(!okG(tg.x,tg.z)||inZone(tg.x,tg.z)&&!inZone(lp.x,lp.z))tg=lp.clone().addScaledVector(fw,-.9);
  const dx=tg.x-P.x,dz=tg.z-P.z,L=Math.hypot(dx,dz);const lv=Math.max(0,ld.v||0);const vT=Math.min(2.3,lv*1.05+L*1.8);const s=Math.min(L,vT*G.dt);
  if(L>.02){P.x+=dx/L*s;P.z+=dz/L*s}const v=s/Math.max(1e-4,G.dt);
  if(lv>.2||v>.3)S.face(f,L>.6&&v>.3?Math.atan2(dx,dz):ly);
  S.gaitAnim(f,false,v>.15?v:0);
  const inPos=L<.35;if(inPos&&!holding){holding=true;gst(f,'hold',0,{o:ld,talk:true})}else if(!inPos&&holding&&L>.8){holding=false;gEnd(f,'hold')}
  yield}gEnd(f,'hold')}

// ================= 사람 마음: 욕구·기분·스트레스·기억·관계 (모든 NPC 공통) =================
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtT=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
const GUARD=()=>S.SITE&&S.SITE.guard;
function everyone(){const a=[...W,...OFF,...STAFF];const g=GUARD();if(g&&a.indexOf(g)<0)a.push(g);return a}
const KIND=p=>W.indexOf(p)>=0?'worker':OFF.indexOf(p)>=0?'office':STAFF.indexOf(p)>=0?'staff':'guard';
function pid(p){if(p._pid)return p._pid;const k=KIND(p);return p._pid=k==='worker'?'W:'+p.role+':'+p.idx:k==='office'?'O:'+p.role:k==='staff'?'S:'+p.role+':'+(p.staffIdx||0):'G:'+(p.role||'경비')}
const byName=nm=>everyone().find(o=>o.name===nm);
const NEEDK=['hunger','fatigue','bathroom','rest','social','lonely','love','fun'];
const NEEDL={hunger:'배고픔',fatigue:'피로',bathroom:'화장실',rest:'휴식',social:'수다',lonely:'외로움',love:'연애 욕구',fun:'재미'};
const HOBBY=['낚시','등산','조기축구','당구','요리','드라마 정주행','게임','자전거','헬스','캠핑','화초 키우기','노래방'];
const typeOf=p=>p._bh?p._bh.type:(p.role==='영양사'?'성실':STAFF.indexOf(p)>=0?'수다':'베테랑');
function srng(s){let a=hash(s);return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mind(p){if(p._m)return p._m;const r=srng(p.name+'m');const k=KIND(p),t=typeOf(p);
 const older=t==='베테랑'||p.role==='반장'||k==='staff'||/팀장|사장/.test(p.role||'');
 const spouse=p.role==='사장'||k==='staff'||(older&&r()<.7)||(k==='guard');
 const m=p._m={need:{hunger:.15+r()*.1,fatigue:r()*.15,bathroom:r()*.3,rest:r()*.1,social:r()*.3,lonely:r()*.3,love:spouse?.05:.25+r()*.35,fun:r()*.3},
  mood:62+r()*16,stress:12+r()*18,boost:0,rel:{},mem:[],fear:{},care:0,habit:{seat:{},spot:{},buddy:{}},
  life:{spouse,kids:spouse?(r()<.7?1+(r()*2|0):0):0,debt:r()<.3,hobby:HOBBY[r()*HOBBY.length|0],outside:p.role==='안전관리자',bday:1+(hash(p.name)%9)},
  goal:null,hiDays:0,quit:null,late:null,leave:null,smoker:false,next:0,lastAct:{},yAct:{},fl:{},scoldT:-99,vio0:p.vio||0};
 return m}
function relOf(p,nm){const m=mind(p);return m.rel[nm]||(m.rel[nm]={f:(hash(p.name+'|'+nm)%100)/100*.3-.05,g:0,gr:0})}
function fr(p,q){const r=mind(p).rel[q.name];if(!r)return (hash(p.name+'|'+q.name)%100)/100*.3-.05;return r.f+r.gr*.5-r.g*.8}
function friend(a,b){return fr(a,b)}
function bestFriend(p,filt){let b=null,bs=.15;for(const o of everyone()){if(o===p||(filt&&!filt(o)))continue;const s=fr(p,o);if(s>bs){bs=s;b=o}}return b}
function fsum(p){let s=0;const m=mind(p);for(const k in m.rel)s+=Math.max(0,m.rel[k].f);return Math.min(1,s/2)}
// 기억: 누가 무엇을 했는지 · 무게는 날마다 줄어듦
function remember(p,k,who,v,txt,wt){if(!p||!p.name)return;const m=mind(p);const wn=who&&who.name?who.name:(typeof who==='string'?who:null);
 m.mem.unshift({d:G.day,t:Math.round(G.t),k,who:wn,v,txt,w:wt||1});if(m.mem.length>40)m.mem.length=40;
 if(wn&&wn!==p.name){const r=relOf(p,wn);if(v<0)r.g=Math.min(1,r.g+(-v)*.3);else r.gr=Math.min(1,r.gr+v*.2);r.f=clamp(r.f+v*.08,-1,1)}
 m.boost=clamp(m.boost+v*8,-40,30);if(v<0)m.stress=clamp(m.stress+(-v)*12,0,100);else m.stress=clamp(m.stress-v*4,0,100)}
function habitAdd(m,k,key){const h=m.habit[k];h[key]=Math.min(20,(h[key]||0)+1)}
// 효용 점수로 행동 고르기 (욕구·성격·기분·기억·습관·어제 한 일·무작위)
function choose(p,ctx){const m=mind(p),n=m.need,T=typeOf(p),B=p._bh;const o=[];
 const add=(k,s)=>{if(!isFinite(s))return;s+=R()*.25+(m.habit.spot[(ctx==='lunch'?'L_':'B_')+k]||0)*.03;if(m.yAct[ctx]===k)s-=.1;o.push({k,s})};
 const smokeOK=m.smoker&&N.smoke.length;
 if(ctx==='brk'){
  add('circle',.4+n.social*.5+n.lonely*.35+(T==='수다'?.2:0)-m.stress*.003+fsum(p)*.2);
  if(smokeOK)add('smoke',.55+m.stress*.006+n.fun*.2-(m.goal&&m.goal.k==='quitSmoke'?.45:0)+(m.habit.buddy&&Object.keys(m.habit.buddy).length?.05:0));
  if(restFor(p)&&d2(restFor(p).door.p,p.root.position)<30)add('rest',.2+n.fatigue*.7+n.rest*.4);
  if(p._inj&&N.clinic)add('clinic',1);
  add('alone',.05+n.fun*.3+m.stress*.005-n.lonely*.3+(T==='신입'?.18:0)+(m.mood<40?.2:0));
  if(n.bathroom>.55&&N.toilet[p.sex])add('wc',n.bathroom)}
 else if(ctx==='lunch'){
  add('chat',.45+n.social*.4+n.lonely*.4+(T==='수다'?.2:0)+fsum(p)*.3-m.stress*.002);
  if(smokeOK)add('smoke',.6+m.stress*.005-(m.goal&&m.goal.k==='quitSmoke'?.45:0));
  if(N.rest){add('rest',.25+n.fatigue*.6+n.rest*.3+(m.mood<45?.15:0));if(N.rest.vend.length)add('vend',.2+n.fun*.4+(T==='느긋'?.1:0))}
  if(n.bathroom>.4&&N.toilet[p.sex])add('wc',.2+n.bathroom*.6);
  let g=0;for(const k in m.rel)g=Math.max(g,m.rel[k].gr);if(g>.35&&N.rest&&N.rest.vend.length)add('treat',.3+g*.6)}
 o.sort((a,b)=>b.s-a.s);return o.length?o[0].k:null}

// ---- 욕구·기분·스트레스 (0.25분마다) ----
function mindTick(dm){const ph=PH();const work=ph==='작업';
 for(const p of everyone()){const m=mind(p);if(!p.root.visible||p.dead||p.absent>0)continue;const n=m.need,B=p._bh,T=typeOf(p);
  n.hunger=Math.min(1,n.hunger+dm*.0026);
  if(B){n.fatigue=B.need.fatigue;n.bathroom=B.need.bathroom;n.social=Math.min(1,B.need.social);n.fun=Math.min(1,B.need.boredom)}
  else{n.fatigue=Math.min(1,n.fatigue+dm*(work?.0016:.0005));n.bathroom=Math.min(1,n.bathroom+dm*.0018);n.social=Math.min(1,n.social+dm*.004);n.fun=Math.min(1,n.fun+dm*.0022)}
  const g=p._L&&p._L.g;const talking=!!(g&&(g.k==='talk'||g.k==='hold'||g.k==='eat'&&g.data.look))||(B&&B.g==='chat');
  const resting=p.cur==='SitDown'&&!p.atSeat||p._lunchSt==='eat'||p._lunchSt==='free'||(B&&/brk|smoke|rest|alone/.test(B.busy||''));
  n.rest=resting?Math.max(0,n.rest-dm*.03):Math.min(1,n.rest+dm*(work?.0022:.0008));
  if(talking){n.lonely=Math.max(0,n.lonely-dm*.025);if(!B)n.social=Math.max(0,n.social-dm*.03)}else n.lonely=Math.min(1,n.lonely+dm*.0011*(1-fsum(p)*.6));
  if(g&&(g.k==='smoke'||g.k==='talk')&&!B)n.fun=Math.max(0,n.fun-dm*.03);
  const P=pairOf(p);if(P&&P.st>=2)n.love=Math.max(.05,n.love-dm*.0015);else if(!m.life.spouse&&!m.life.outside&&p.role!=='사장')n.love=Math.min(1,n.love+dm*.0005*(T==='수다'?1.3:T==='베테랑'?.7:1));
  if(work&&n.fatigue>.85)m.stress+=dm*.025;if(n.hunger>.85)m.stress+=dm*.015;if(resting)m.stress-=dm*.035;if(talking&&fsum(p)>.2)m.stress-=dm*.02;
  m.stress=clamp(m.stress,0,100);m.boost*=Math.pow(.993,dm*4);
  let tgt=74-m.stress*.45+m.boost+(P&&P.st>=2&&P.fight!==G.day?6:0);for(const k of NEEDK){if(k==='love')continue;tgt-=Math.max(0,n[k]-.6)*16}
  m.mood+=(clamp(tgt,0,100)-m.mood)*Math.min(1,dm*.12);
  if(KIND(p)==='worker')p.vio=clamp(m.vio0+m.stress/100*.16-m.care*.12,0,.4)}}
// ---- 같이 있는 시간 → 친해짐 · 같이 먹은 사람 기억 ----
function relTick(dm){const A=everyone().filter(p=>p.root.visible&&!p._hid&&!p.dead);const k4=dm*4;
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];const pa=a.root.position,pb=b.root.position;if(Math.abs(pa.y-pb.y)>1.2)continue;const d=Math.hypot(pa.x-pb.x,pa.z-pb.z);if(d>5)continue;
  const soc=a._lunchSt==='eat'||a._lunchSt==='free'||(a._bh&&a._bh.busy==='brk')||(a._L&&a._L.g&&a._L.g.k==='talk');const c=comp(typeOf(a),typeOf(b));
  const g=(d<2.6&&soc?.004:.0004)*c*k4;const ra=relOf(a,b.name),rb=relOf(b,a.name);ra.f=Math.min(1,ra.f+g*(1-mind(a).stress/200));rb.f=Math.min(1,rb.f+g*(1-mind(b).stress/200));
  if(d<1.6&&a._lunchSt==='eat'&&b._lunchSt==='eat'){const ka='ate_'+b.name,kb='ate_'+a.name;const ma=mind(a),mb=mind(b);if(ma.fl[ka]!==G.day){ma.fl[ka]=G.day;remember(a,'lunch',b,.15,`${jo(b.name,'랑')} 점심`,.5)}if(mb.fl[kb]!==G.day){mb.fl[kb]=G.day;remember(b,'lunch',a,.15,`${jo(a.name,'랑')} 점심`,.5)}}}}
// ---- 짜증 (스트레스 높을 때) ----
function snap(p,o){const m=mind(p);if(m.fl.snap===G.day)return;m.fl.snap=G.day;icon(p,'anger',2);
 LOG(`${p.name} — 예민해서 ${o.name}에게 "아 좀 조용히 해요" 짜증 (스트레스 ${m.stress|0})`);remember(o,'snap',p,-.5,`${jo(p.name,'가')} 괜히 짜증 냄`);relOf(p,o.name).f-=.08}

// ---- 기록 줄 읽어서 기억에 넣기 (혼남·칭찬·잔사고·아차사고) ----
const BAD=['넣고','건널','위반','턱끈','늦','끝났','지적','1:1','안 돼','마세요','매요','쓰세요','치워','하세요','합시다','올려 쓰지','숙이지'];const GOOD=['좋아요','유지','잘했','수고','좋음'];
function readLine(txt){try{const nm=W.concat(OFF,STAFF).map(o=>o.name).filter(n=>txt.indexOf(n)>=0);if(!nm.length)return;
 const by=/^(반장|안전관리자|생산팀장|품질팀장|사장)/.exec(txt);
 if(by){const sup=by[1]==='반장'?W.find(o=>o.role==='반장'):OFF.find(o=>o.role===by[1]);
  for(const n of nm){const p=byName(n);if(!p||p===sup)continue;const good=GOOD.some(k=>txt.indexOf(k)>=0),bad=BAD.some(k=>txt.indexOf(k)>=0);
   if(bad){remember(p,'scold',sup,-.35,`${by[1]}에게 지적받음`);mind(p).scoldT=G.t}else if(good)remember(p,'praise',sup,.5,`${by[1]}에게 칭찬받음`)}}
 const mi=/^\[잔사고\] \S+ (\S+)/.exec(txt);if(mi){const p=byName(mi[1]);if(p){const thing=/프레스|금형/.test(txt)?'press':/지게차/.test(txt)?'forklift':/선반|적재/.test(txt)?'rack':/컨베이어/.test(txt)?'conv':/계단|발판/.test(txt)?'stair':'tool';
   const m=mind(p);m.care=Math.min(1,m.care+.35);m.fear[thing]=Math.min(1,(m.fear[thing]||0)+.35);remember(p,'hurt',null,-.7,'작업 중 다침 — '+txt.split('— ')[1]);
   for(const o of W){if(o!==p&&vis(o)&&d2(o.root.position,p.root.position)<8){remember(o,'saw',p,-.2,`${p.name} 다치는 걸 봄`,.6);mind(o).fear[thing]=Math.min(1,(mind(o).fear[thing]||0)+.1)}}}}
 const nm2=/^\[아차사고\] (\S+)/.exec(txt);if(nm2){const p=byName(nm2[1]);if(p){mind(p).fear.forklift=Math.min(1,(mind(p).fear.forklift||0)+.3);remember(p,'nearmiss',null,-.4,'지게차에 치일 뻔함')}}
 const fd=/^동료 (\S+) 발견/.exec(txt);if(fd&&G.ev&&G.ev.w){const p=byName(fd[1]);if(p)remember(G.ev.w,'help',p,.9,`${jo(p.name,'가')} 쓰러진 나를 발견하고 알림`)}
 }catch(e){}}
{const lg=document.getElementById('lg');if(lg)new MutationObserver(ms=>{for(const mu of ms)for(const nd of mu.addedNodes){if(nd.nodeType===1){const t=nd.lastChild&&nd.lastChild.nodeType===3?nd.lastChild.textContent:nd.textContent;readLine(t)}}}).observe(lg,{childList:true})}
// ---- 큰 사고 목격·사망 ----
let evSeen=null;
function evTick(){const ev=G.ev;if(!ev||ev===evSeen)return;evSeen=ev;const v=ev.w;if(!v)return;const thing=/끼임|프레스/.test(ev.T.k)?'press':/부딪힘|지게차/.test(ev.T.k)?'forklift':/맞음|떨어/.test(ev.T.k)?'rack':'machine';
 const mv=mind(v);mv.care=1;mv.fear[thing]=1;remember(v,'accident',null,-1,`큰 사고 — ${ev.T.k} (${ev.inj?ev.inj.part:''})`,2);
 for(const o of everyone()){if(o===v||!vis(o))continue;const d=d2(o.root.position,v.root.position);const m=mind(o);
  if(d<15){m.fear[thing]=Math.min(1,(m.fear[thing]||0)+.6);m.care=Math.min(1,m.care+.3);remember(o,'witness',v,-.9,`${v.name} ${ev.T.k} 사고 목격`,1.6)}
  else remember(o,'news',v,-.4,`${v.name} 사고 소식`,.8)}
 if(ev.death)setTimeout(()=>{for(const o of everyone()){if(o===v)continue;const m=mind(o);m.stress=Math.min(100,m.stress+20+Math.max(0,fr(o,v))*30);m.boost-=25;remember(o,'grief',v,-1,`동료 ${v.name} 사망 — 큰 충격`,3)}},100)}

// ================= 행동: 쉬는 시간 계획 · 근무 중 생각 (사람마다 0.6~2초 간격) =================
for(const w of W){if(w.sex==='M'&&!w.fixed){const r=hash(w.name+'s')%100;if(r<38)mind(w).smoker=true}}
OFF.forEach(o=>{if(o.role==='사장'||o.role==='생산팀장')mind(o).smoker=true});
const SMOKER={has:n=>{const p=byName(n);return!!(p&&mind(p).smoker)}};
let brkPlan={};
function avail(p){if(W.indexOf(p)>=0)return freeAtStation(p);return p.root.visible&&!p.override&&!p.dead&&!p.exempt&&PH()==='작업'&&!G.stop&&!inMeet(p)&&!p._hid}
function inMeet(p){const q=p.root.position;return p.cur==='SitDown'&&q.x>-39&&q.x<-35&&q.z>34.5&&q.z<37.5}
function breakTick(t){const BRK=[10*60,15*60];
 for(const t0 of BRK){const key=G.day+'_'+t0;
  if(t>=t0-1.2&&t<t0&&!brkPlan[key]){brkPlan[key]={};const plan=brkPlan[key];
   for(const P of Object.values(PAIRS)){const a=P.a,b=P.b;if(NOBREAK.has(a.role)||NOBREAK.has(b.role))continue;
    if(P.plan==='confess'&&P.st!==1)P.plan=null;if(P.plan==='reunion'&&P.st!==-2)P.plan=null;
    if(P.plan&&P.planAt==='lunch'&&t0===15*60)P.planAt='brk';
    if(P.st===1&&P.plan==='confess'&&P.planAt!=='lunch'){}
    else if(P.plan&&P.planAt==='brk'){}
    else if(P.st>=2&&P.fight!==G.day&&R()<.25+(mind(a).need.love+mind(b).need.love)*.4){P.plan='meet';P.planAt='brk'}
    else continue;
    plan[a.name]={kind:'duo',P};plan[b.name]={kind:'duo',P}}
   for(const w of W){if(NOBREAK.has(w.role)||plan[w.name])continue;const k=choose(w,'brk');mind(w).lastAct.brk=k;if(k&&k!=='circle')plan[w.name]={kind:k}}
   for(const n in plan){const w=byName(n);if(w&&w._bh&&W.indexOf(w)>=0)w._bh.brk=key}
   // 휴게실 의자보다 쉬러 갈 사람이 많으면 두 번에 나눠 쉼(넘치는 사람은 10분 뒤 2차) — staffing.js 인원 연동
   {const cap=N.rest&&N.rest.seats?N.rest.seats.length:99,rs=Object.keys(plan).filter(n=>plan[n].kind==='rest');const lim=window.STAFFING&&STAFFING.restCap?STAFFING.restCap(cap):cap;if(rs.length>lim){rs.slice(lim).forEach(n=>plan[n].wave=1);LOG(`[휴식] 휴게실 혼잡(${rs.length}명/의자 ${cap}) — ${rs.length-lim}명은 ${Math.floor(t0/60)}:10에 2차 휴식`);if(window.STAFFING)STAFFING.noteBreak&&STAFFING.noteBreak(rs.length,lim)}}
   // 사무실 사람: 친한 작업자가 있으면 쉬는 시간에 내려가서 수다
   for(const o of OFF){if(plan[o.name])continue;const m=mind(o);const bf=bestFriend(o,x=>W.indexOf(x)>=0&&vis(x));if(bf&&(m.need.social+m.need.lonely)>.6&&R()<.6)plan[o.name]={kind:'visit',to:bf}}}
  if(t>=t0&&t<t0+17&&brkPlan[key]){const plan=brkPlan[key];
   for(const n in plan){const it=plan[n];if(it.started)continue;if(it.wave?t<t0+10:t>=t0+7)continue;const tw=it.wave?10:0;const w=byName(n);if(!w||!avail(w))continue;
    if(it.kind==='duo'){const P=it.P,o=other(P,w);if(!o||!avail(o))continue;if(plan[o.name])plan[o.name].started=true;it.started=true;launchDuoBreak(P,t0);continue}
    it.started=true;const m=mind(w);habitAdd(m,'spot','B_'+it.kind);
    if(it.kind==='smoke')runW(w,'smoke',function*(){yield* smokeAt(w,()=>workStop()||G.t>t0+16,()=>G.t>=t0+9);if(G.t>t0+12.5&&!workStop())lateSmoke(w)});
    else if(it.kind==='rest')runW(w,'rest',function*(){yield* restAt(w,()=>workStop()||G.t>=t0+9+tw)});
    else if(it.kind==='clinic')runW(w,'clinic',function*(){yield* clinicVisit(w,workStop)});
    else if(it.kind==='wc')runW(w,'wc2',function*(){yield* toiletTrip(w,workStop)});
    else if(it.kind==='alone')runW(w,'alone',function*(){S.play(w,'Idle');BH.startG(w,'phone',0,true);yield* waitT(1);while(G.t<t0+9.5&&!workStop())yield;BH.endG(w)},{stay:true});
    else if(it.kind==='visit'){const to=it.to;runW(w,'visit',function*(){if(!vis(to))return;const tp=to.root.position;const off=w.root.position.clone().sub(tp).setY(0);if(off.lengthSq()<.01)off.set(1,0,0);off.normalize().multiplyScalar(1.15);
      const ok=yield* walkT(w,S.freeV(tp.clone().add(off)),60,()=>workStop()||G.t>t0+9);if(!ok)return;S.lookAtP(w,to.root.position);gst(w,'talk',0,{o:to,spk:()=>((G.t*.7|0)%2?w:to)});
      if(R()<.4)LOG(`${w.role} ${w.name} — 쉬는 시간에 현장 내려와 ${jo(to.name,'와')} 수다`);while(G.t<t0+9.5&&!workStop())yield;gEnd(w)})}}}}}
function lateSmoke(w){const b=W.find(o=>o.role==='반장'&&o.root.visible&&!o.dead);if(!b||R()<.4)return;LOG(`반장 — "${w.name} 씨, 담배 피우고 늦게 들어오면 안 돼요" (쉬는 시간 넘김)`)}
// 근무 중 급한 화장실 → 남녀 화장실
function wcTick(){if(!(N.toilet.M||N.toilet.F))return;wcTakeover();let busy=0;for(const w of W)if(w._bh&&w._bh.busy==='wc2')busy++;
 for(const w of W){const B=w._bh;if(!B||NOBREAK.has(w.role)||busy>=2)continue;if(B.need.bathroom<.88||B.cool>0||!freeAtStation(w))continue;const T=N.toilet[w.sex];if(!T)continue;
  busy++;B.cool=15;if(R()<.5)LOG(`${w.name} — 화장실 다녀올게요 (${w.sex==='F'?'여자':'남자'} 화장실)`);runW(w,'wc2',function*(){yield* toiletTrip(w,workStop)})}}
// 잔사고로 다친 사람 표시 → 점심·오후 쉬는 시간에 보건실
let minorSeen=0;const prevOv=new Map();
function injTick(){const m=G.minor||0;if(m>minorSeen){for(const w of W){const ov=w.override;if(ov&&ov!==prevOv.get(w)&&!(w._bh&&ov===w._bh.gen)&&!w.dead){w._inj=G.day}}minorSeen=m}for(const w of W)prevOv.set(w,w.override)}
// 사람마다 따로 생각 (낮은 빈도)
function supNearP(p,r){for(const o of [...W.filter(x=>x.role==='반장'),...OFF.filter(x=>x.role==='안전관리자')]){if(o===p||!vis(o))continue;if(d2(o.root.position,p.root.position)<r)return o}return null}
function think(p){const m=mind(p),n=m.need,k=KIND(p),ph=PH();if(!vis(p)||halted())return;
 // 기분 표시 (가끔)
 if(R()<.02&&p.cur==='Idle'&&!(p._L&&p._L.g)){if(m.mood<30)icon(p,'...',2);else if(m.mood>82)icon(p,'note',1.8)}
 // 무서운 기계: 지게차가 가까이 오면 움찔
 if((m.fear.forklift||0)>.3&&S.fk&&d2(S.fk.position,p.root.position)<5&&p.cur==='Idle'&&!p.override&&!(p._L&&p._L.g)){gst(p,'surp',1);if(m.fl.fk!==G.day&&R()<.5){m.fl.fk=G.day;LOG(`${p.name} — 지난번 일 뒤로 지게차만 가까이 오면 움찔`)}}
 // 앙금·헤어진 사이: 가까이 서 있으면 외면
 if(p.cur==='Idle'&&!p.override&&!(p._L&&p._L.g)&&R()<.3){for(const o of everyone()){if(o===p||!vis(o))continue;if(d2(o.root.position,p.root.position)>3.2)continue;const r=m.rel[o.name];if(r&&(r.g>.45||r.f<-.35)){gst(p,'cross',2.5,{away:R()<.5?1:-1});if(m.fl['av'+o.name]!==G.day&&R()<.4){m.fl['av'+o.name]=G.day;LOG(`${p.name} — ${o.name} 보자 슬쩍 외면 (${r.g>.45?'지난번 일로 서운':'사이 안 좋음'})`)}break}}}
 if(k==='worker'&&ph==='작업'){const B=p._bh;if(!B||NOBREAK.has(p.role))return;
  // 스트레스 → 몰래 딴짓 · 담배 한 대 더
  if(m.stress>58&&freeAtStation(p)&&!supNearP(p,12)&&B.cool<=0&&R()<.12){B.cool=12;BH.microSlack(p);if(m.fl.slk!==G.day){m.fl.slk=G.day;LOG(`${p.name} — 스트레스 쌓여 몰래 휴대폰 (스트레스 ${m.stress|0})`)}return}
  if(m.smoker&&m.stress>66&&N.smoke.length&&freeAtStation(p)&&B.cool<=0&&(m.fl.xs||0)<2&&R()<.06){m.fl.xs=(m.fl.xs||0)+1;B.cool=30;const t0=G.t;LOG(`${p.name} — 머리 식히러 담배 한 대 (근무 중)`);runW(p,'smoke',function*(){yield* smokeAt(p,()=>workStop()||G.t>t0+8,()=>G.t>t0+5)});return}
  // 다치고 나서·사고 본 뒤로 조심
  if(m.care>.3&&m.fl.care!==G.day&&R()<.1){m.fl.care=G.day;LOG(`${p.name} — ${m.fear.press>.3?'프레스 방호장치':'주변'} 한 번 더 확인하고 작업 (지난번 일 뒤로 조심)`)}
  return}
 if(k==='office'&&ph==='작업')officeThink(p)}
// ---- 사무실 사람 일과 덧붙이기 (커피·흡연·통화·야근·식당 점심) ----
const PANTRY={p:V(-36.2,0,26.25),f:PI};
function* backToSeat(p,st){if(!st)return;yield* walkT(p,st.p.clone(),90,()=>halted());if(st.sit){yield* turnTo(p,st.f);S.replay(p,'SitDown');yield* waitT(.8)}}
function runO(p,kind,body){if(p.override)return;const st={p:p.root.position.clone(),f:p.root.rotation.y,sit:p.cur==='SitDown'};const B=p._bh;
 const gen=(function*(){if(B)B.busy=kind;try{yield* stand(p);yield* body();yield* backToSeat(p,st)}finally{cleanup(p);if(B){B.busy=null;if(B.gen===gen)B.gen=null}}})();if(B)B.gen=gen;p.override=gen}
const CALLS={'생산팀장':'협력사와 자재 납기 통화','품질팀장':'고객사 품질 담당과 통화','경리':'은행에 거래 대금 확인 전화','사장':'거래처 사장과 통화','안전관리자':'안전보건공단에 교육 일정 문의 전화'};
function officeThink(p){const m=mind(p),n=m.need,B=p._bh;if(p.override||G.stop||inMeet(p))return;const t=G.t;
 if(t>11*60+50&&t<12*60)return;
 // 화장실(사무동 화장실 — FAC.nearestToilet로 가장 가까운 곳): 1~2시간에 한 번쯤
 if(p._wcDay!==G.day){p._wcDay=G.day;p._wcNext=t+30+R()*90}
 if(t>=p._wcNext&&(N.toiletList||[]).length&&R()<.35){p._wcNext=t+70+R()*80;runO(p,'wc',function*(){if(R()<.35)LOG(`${p.role} ${p.name} — 잠깐 화장실 (${p.sex==='F'?'여자':'남자'} 화장실)`);yield* toiletTrip(p,workStop)});return}
 if(p.cur==='SitDown'&&p.atSeat&&B&&!B.g&&R()<.035){BH.startG(p,'phone',5+R()*4,true);if(R()<.35)LOG(`${p.role} ${p.name} — ${CALLS[p.role]||'업무 통화'}`);return}
 const sc={coffee:.05+n.fatigue*.5+n.fun*.3+(m.mood<50?.1:0),smoke:m.smoker?.05+m.stress*.004+n.fun*.25:-1};
 if(m.fl.cof===G.day&&R()<.7)sc.coffee-=.3;
 const k=sc.smoke>sc.coffee?'smoke':'coffee';if(Math.max(sc.smoke,sc.coffee)+R()*.2<.55||R()>.06)return;
 if(k==='coffee'){m.fl.cof=G.day;runO(p,'coffee',function*(){const ok=yield* walkT(p,PANTRY.p.clone(),60,workStop);if(!ok)return;yield* turnTo(p,PANTRY.f);gst(p,'serve',1.2);yield* waitT(1.5);gEnd(p);BH.startG(p,'drink',3,true);yield* waitT(3.2);BH.endG(p);
   const o=OFF.find(x=>x!==p&&vis(x)&&d2(x.root.position,p.root.position)<3);if(o){S.lookAtP(p,o.root.position);gst(p,'talk',4,{o,spk:()=>p});yield* waitT(4)}m.need.fun=Math.max(0,m.need.fun-.3);if(R()<.3)LOG(`${p.role} ${p.name} — 탕비실에서 커피 한 잔${o?` (${jo(o.name,'와')} 잠깐 수다)`:''}`)})}
 else runO(p,'smoke',function*(){const t0=G.t;yield* smokeAt(p,()=>workStop()||G.t>t0+9,()=>G.t>t0+5);if(R()<.3)LOG(`${p.role} ${p.name} — 흡연장에서 담배 한 대`)})}
function officeTick(){const t=G.t;if(halted())return;
 // 점심: 식당에서 먹는 사무실 사람(안전관리자·연인/친구 따라가는 사람)
 if(t>=11*60+59.3&&t<12*60+3&&CF())for(const o of OFF){const m=mind(o);if(m.fl.cafe===G.day||o.override||!vis(o)||inMeet(o))continue;
  const P=pairOf(o);const goes=o.role==='안전관리자'||o.role==='경리'&&R()<.6||(P&&P.st>=2&&W.indexOf(other(P,o))>=0)||bestFriend(o,x=>W.indexOf(x)>=0)&&R()<.25;m.fl.cafe=G.day;if(!goes)continue;
  runO(o,'lunch',function*(){yield* lunchAll(o)})}
 // 야근
 if(t>=16*60+14&&t<16*60+20)for(const o of OFF){const m=mind(o);if(m.fl.ot===G.day||!vis(o)||o.override)continue;m.fl.ot=G.day;const pr={'생산팀장':.3,'경리':.25,'품질팀장':.2,'사장':.1,'안전관리자':.15}[o.role]||0;if(R()>pr+m.stress*.002)continue;
  const desk=(S.SITE&&S.SITE.OSEAT&&(o.role==='사장'?S.SITE.OSEAT.boss:S.SITE.OSEAT.desk[o.role]))||null;
  runO(o,'ot',function*(){LOG(`${o.role} ${o.name} — 오늘 야근 (${{생산팀장:'내일 생산계획',경리:'월말 정산',품질팀장:'검사 성적서',사장:'견적서',안전관리자:'위험성평가 서류'}[o.role]||'서류'} 마감)`);m.stress=Math.min(100,m.stress+5);remember(o,'ot',null,-.2,'야근');
   if(desk){yield* walkT(o,desk.p.clone(),90,()=>halted());yield* turnTo(o,desk.f);S.replay(o,'SitDown');while(G.t<16*60+40&&!halted())yield;yield* stand(o)}
   yield* walkT(o,o.car.clone(),120,()=>G.closedToday);o.root.visible=false})}}

// ================= 집에서 생긴 일 (밤사이) · 지각·휴가 · 결혼 · 퇴사 =================
const PEND=[];// 아침·점심에 내보낼 기록
function pend(at,txt,cls){PEND.push({at,txt,cls:cls||'life'})}
function flushPend(){const ph=PH();for(let i=PEND.length-1;i>=0;i--){const e=PEND[i];if((e.at==='am'&&(ph==='출근'||ph==='TBM'||ph==='작업'))||(e.at==='noon'&&ph==='점심')){S.log(e.txt,e.cls);PEND.splice(i,1)}}}
const NEWNAMES=['권도윤','남궁현','송지훈','문태양','백승호','하준서','유민재','황보석','진우성','표건우'];let newNameI=0;
const NEWNAMES_F=['권지민','송하은','문서연','백수빈','유다인','황보미'];let newNameFI=0;
// 이름-성별: 모형(worker_f/worker_m)과 이름이 어긋나지 않게
const nameSex=nm=>{const X=window.NAME_SEX||{M:[],F:[]};if(X.F.indexOf(nm)>=0||NEWNAMES_F.indexOf(nm)>=0||['정미숙','박순자','이옥희','김말순','김지은'].indexOf(nm)>=0)return 'F';if(X.M.indexOf(nm)>=0||NEWNAMES.indexOf(nm)>=0)return 'M';return null};
function privateNight(){let shown=0;const say=(p,t,force)=>{remember(p,'home',null,0,t,.8);if(force||shown<3){shown++;pend('am',`[사생활] ${p.name} — ${t}`)}};
 for(const p of everyone()){const m=mind(p);if(p.dead||p.absent>0&&!(m.leave===G.day-1))continue;const L=m.life,k=KIND(p);const r=R();
  m.late=null;
  if(L.kids&&r<.07){m.stress+=10;remember(p,'kid',null,-.4,'아이가 밤새 열이 남');const r2=R();
   if(r2<.3&&k!=='guard'){setLeave(p,1);say(p,'아이가 아파 오늘 연차 — 병원 데려감',true);continue}
   if(r2<.75){m.late=7*60+5+R()*25;say(p,'아이가 밤새 열이 나서 소아과 들렀다 출근 예정 (지각)',true)}else say(p,'아이가 밤새 열이 나 잠을 못 잠')}
  else if(L.debt&&r<.2){m.stress+=9;say(p,'대출 이자 날짜라 돈 걱정에 잠 설침')}
  else if(r<.42){m.boost+=10;m.stress-=7;say(p,`어제 퇴근하고 ${L.hobby} — 기분 전환`)}
  else if(L.spouse&&r<.55){m.boost+=6;say(p,'어제 가족이랑 외식, 기분 좋게 출근')}
  else if(r<.6&&k!=='guard'){m.need.fatigue=Math.min(1,m.need.fatigue+.25);if(p._bh)p._bh.need.fatigue=Math.min(1.2,p._bh.need.fatigue+.25);say(p,'어젯밤 잠을 설쳐 아침부터 피곤')}
  else if(r<.62&&k==='worker'){setLeave(p,1);say(p,'부모님 병원 진료 모시고 가느라 하루 연차',true);continue}
  if(G.day%9===m.life.bday%9&&m.fl.bd!==G.day){m.fl.bd=G.day;m.boost+=12;pend('noon',`[생일] 오늘 ${p.name} 생일 — 식당에서 동료들이 생일 축하, 영양사님이 미역국 따로 챙김`)}
  const P=pairOf(p);if(P&&P.st>=2&&P.a===p&&R()<.45&&P.fight!==G.day-1){remember(P.a,'date',P.b,.4,'퇴근 후 영화 보고 저녁');remember(P.b,'date',P.a,.4,'퇴근 후 영화 보고 저녁');mind(P.b).need.love*=.5;m.need.love*=.5;if(R()<.5)pend('am',`[연애] ${P.a.name}·${P.b.name} — 어제 퇴근 후 같이 영화 보고 저녁 먹음`,'love')}
  // 기분이 아주 나쁘면 지각
  if(!m.late&&k==='worker'&&m.mood<25&&R()<.3){m.late=7*60+3+R()*12;say(p,'늦잠 — 지각 예정')}
  if(k==='office'||k==='staff'){if(m.late){p.arrive0=p.arrive0||p.arrive;p.arrive=Math.max(p.arrive0,m.late)}else if(p.arrive0){p.arrive=p.arrive0}}}}
function setLeave(p,days){const m=mind(p);m.leave=G.day+days-1;p.absent=W.indexOf(p)>=0?days+1:days;if(W.indexOf(p)<0){p.root.visible=false}}
function leaveTick(){for(const p of everyone()){const m=mind(p);if(m.leave!=null&&G.day>m.leave&&p.absent>0&&!m.quit){p.absent=0;m.leave=null}}}
function* lateIn(w){const m=mind(w);const AM=window.BUSPTS?BUSPTS.am:S.busStop;hide(w,AM.clone().add(V(-30,0,3)));const lead=window.COMMUTE&&COMMUTE.ready()?12:0;while(G.t<m.late-lead&&!halted())yield;unhide(w);if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.walkIn(w);/* 늦은 사람은 서쪽 끝 보도에서 걸어옴(commute.js) */else w.root.position.copy(AM).setY(.15).add(V(.6,0,0));/* 늦은 버스도 공장 쪽(북쪽) 정류장에 내림 */
 const b=W.find(o=>o.role==='반장');LOG(`[지각] ${w.name} — ${fmtT(G.t)} 도착, 뛰어 들어와 반장에게 "죄송합니다" 사과`);remember(w,'late',b,-.2,'지각해서 반장에게 사과');
 if(PH()==='출근'||PH()==='TBM'){yield* lockerIn(w);return}
 const Lk=lockerOf(w);if(Lk){yield* walkT(w,lkGo(w,Lk),90,()=>halted(),true);yield* lockerUse(w,Lk,true,2)}}
function wedTick(){for(const P of Object.values(PAIRS)){const W2=P.wed;if(!W2)continue;
  if(W2.inv===G.day&&!W2.invd){W2.invd=1;pend('noon',`[경사] ${P.a.name}·${P.b.name} — 식당에서 동료들에게 청첩장 돌림 ("꼭 와 주세요")`)}
  if(W2.date===G.day&&!W2.wd){W2.wd=1;setLeave(P.a,3);setLeave(P.b,3);P.st=3;mind(P.a).life.spouse=mind(P.b).life.spouse=true;
   const gv=everyone().filter(o=>o!==P.a&&o!==P.b&&!o.dead).map(o=>({o,f:Math.max(fr(o,P.a),fr(o,P.b))})).sort((x,y)=>y.f-x.f).slice(0,6);
   const list=gv.map(g=>`${g.o.name} ${g.o.role==='사장'?20:g.f>.35||g.o.role==='반장'?10:5}만 원`).join(', ');
   pend('am',`[경사] 오늘 ${P.a.name}·${P.b.name} 결혼식 — 동료들 축의금: ${list} (경리가 모아서 전달). 신혼여행 사흘`,'love');
   gv.forEach(g=>{remember(P.a,'gift',g.o,.3,`${g.o.name} 축의금`,.7);relOf(g.o,P.a.name).f+=.05})}
  if(W2.date+3===G.day&&!W2.back){W2.back=1;pend('am',`[경사] ${P.a.name}·${P.b.name} — 신혼여행 다녀와 동료들에게 기념품(제주 감귤 초콜릿) 돌림`,'love')}}}
function quitTick(){for(const w of W){const m=mind(w);if(w.dead||w.role==='반장')continue;
  if(m.quit){if(G.day===m.quit.day){w.absent=99;pend('am',`[인사] ${w.name} 퇴사 — 빈자리는 반장이 당분간 메움`)}
   else if(G.day===m.quit.day+2&&!window.STAFFING){/* staffing.js가 있으면 채용(면접→합격→입사)으로 채움 */const old=w.name;const nn=(w.sex||sexOf(w))==='F'?NEWNAMES_F[newNameFI++%NEWNAMES_F.length]:NEWNAMES[newNameI++%NEWNAMES.length];rename(w,nn);w.absent=0;pend('am',`[인사] 신입 ${nn} 첫 출근 (${w.role}) — 반장이 신규자 안전교육, ${old} 자리 이어받음`)}continue}
  if(m.stress>=86)m.hiDays++;else m.hiDays=Math.max(0,m.hiDays-1);
  if(m.hiDays>=3&&w.absent<=0&&R()<.5){m.quit={day:G.day+1};pend('am',`[인사] ${w.name} — 반장에게 사직서 제출. "요즘 너무 힘들어서… 오늘까지만 할게요" (스트레스 ${m.stress|0})`)}}}
function rename(w,nn){const old=w.name;for(const k of Object.keys(PAIRS)){const P=PAIRS[k];if(P.a===w||P.b===w)delete PAIRS[k]}for(const o of everyone()){const m=o._m;if(m&&m.rel[old])delete m.rel[old]}
 w.name=nn;w._m=null;const m=mind(w);m.stress=15;m.mood=70;if(w._bh){w._bh.type='신입';w._bh.P=BH.TYPES['신입']||w._bh.P}w.sex=sexOf(w);if(w.sex==='M'&&hash(nn+'s')%100<30)m.smoker=true;makePairsFor(w)}
// 하루 작은 목표
function pickGoal(p){const m=mind(p);const o=[];const bf=bestFriend(p);const C=liveOf(p);
 if(m.care>.25)o.push({k:'careful',txt:'오늘은 실수 없이 안전하게',s:.5+m.care});
 if(m.smoker)o.push({k:'quitSmoke',txt:'담배 줄이기',s:.25+R()*.3});
 if(bf)o.push({k:'lunchWith',who:bf.name,txt:`${jo(bf.name,'랑')} 점심 같이`,s:.3+fr(p,bf)*.5});
 if(C&&C.st===1&&m.need.love>.55)o.push({k:'confess',txt:`${other(C,p).name}에게 마음 전하기`,s:.4+m.need.love*.5});
 if(m.mem.some(e=>e.k==='scold'&&e.d===G.day-1))o.push({k:'noScold',txt:'오늘은 반장한테 안 혼나기',s:.6});
 const P=pairOf(p);if(P&&P.fight===G.day-1)o.push({k:'makeup',txt:`${jo(other(P,p).name,'랑')} 화해하기`,s:.9});
 o.push({k:'steady',txt:'오늘도 무사히 퇴근',s:.2});o.forEach(x=>x.s+=R()*.3);o.sort((a,b)=>b.s-a.s);m.goal=Object.assign({ok:true,day:G.day},o[0]);
 if(m.goal.k==='careful')m.care=Math.min(1,m.care+.15);if(m.goal.k==='confess'&&C){C.plan='confess';C.planAt=R()<.6?'lunch':'brk'}}
function goalEnd(){let n=0;for(const p of everyone()){const m=mind(p),g=m.goal;if(!g||g.day!==G.day)continue;let ok=null;
  if(g.k==='noScold')ok=!m.mem.some(e=>e.k==='scold'&&e.d===G.day);else if(g.k==='quitSmoke')ok=(m.fl.smk||0)<=1;else if(g.k==='lunchWith')ok=m.fl['ate_'+g.who]===G.day;else if(g.k==='careful')ok=!m.mem.some(e=>e.k==='hurt'&&e.d===G.day);
  if(ok==null)continue;remember(p,'goal',null,ok?.3:-.2,`목표 '${g.txt}' ${ok?'성공':'실패'}`,.6);if(n<2&&(R()<.25)){n++;LOG(`${p.name} — 오늘 목표 '${g.txt}' ${ok?'성공':'실패'}`)}}}

// ================= 연애 (건전: 고백·데이트·포옹·짧은 입맞춤까지만) =================
const PAIRS={};
const pairKey=(a,b)=>a.name<b.name?a.name+'|'+b.name:b.name+'|'+a.name;
const other=(P,w)=>P.a===w?P.b:P.a;
function pairOf(w){for(const k in PAIRS){const P=PAIRS[k];if((P.a===w||P.b===w)&&(P.st>=2||P.st<0))return P}return null}
function liveOf(w){let best=null;for(const k in PAIRS){const P=PAIRS[k];if((P.a===w||P.b===w)&&P.st>=1&&(!best||P.st>best.st))best=P}return best}
const COMP={'성실':{'성실':.6,'느긋':.5,'수다':.75,'덜렁':.7,'베테랑':.6,'신입':.8},'느긋':{'느긋':.5,'수다':.8,'덜렁':.55,'베테랑':.6,'신입':.6},'수다':{'수다':.55,'덜렁':.8,'베테랑':.6,'신입':.75},'덜렁':{'덜렁':.45,'베테랑':.7,'신입':.6},'베테랑':{'베테랑':.5,'신입':.7},'신입':{'신입':.65}};
const comp=(x,y)=>(COMP[x]&&COMP[x][y])||(COMP[y]&&COMP[y][x])||.55;
const single=p=>{const m=mind(p);return!m.life.spouse&&!m.life.outside&&p.role!=='사장'&&!p.dead};
function makePairsFor(p){if(!single(p))return;for(const o of everyone()){if(o===p||o.sex===p.sex||!o.sex||!single(o))continue;const a=p.sex==='M'?p:o,b=p.sex==='M'?o:p;const k=pairKey(a,b);if(PAIRS[k])continue;
  const h=hash(k);const c=comp(typeOf(a),typeOf(b))*(.65+(h%1000)/1000*.55);PAIRS[k]={a,b,c,aff:Math.min(.3,c*.33),st:0,plan:null,planAt:null,tension:0,fight:-1,cd:0,pub:false,log:{},dd:0,wed:null}}}
OFF.forEach(o=>{o.sex=o.sex||(o.role==='경리'?'F':['사장','생산팀장','품질팀장','안전관리자'].includes(o.role)?'M':sexOf(o))});/* 정장(suit) 모형에도 Hair 재질이 있어 여자로 잘못 잡히던 것 */{const g=GUARD();if(g)g.sex=g.sex||sexOf(g)}
everyone().forEach(makePairsFor);
{const list=Object.values(PAIRS).filter(p=>W.indexOf(p.a)>=0&&W.indexOf(p.b)>=0).sort((x,y)=>y.c-x.c);const used=new Set();const pickP=()=>{const P=list.find(p=>!used.has(p.a)&&!used.has(p.b));if(P){used.add(P.a);used.add(P.b)}return P};
 const P1=pickP();if(P1){P1.st=2;P1.aff=.86;P1.since=-60;P1.dd=40}
 const P2=pickP();if(P2){P2.st=1;P2.aff=.55;mind(P2.a).need.love=Math.max(mind(P2.a).need.love,.6)}}
function vis(w){return w.root.visible&&!w._hid&&!w.dead}
function loveTick(dm){const ph=PH();const k4=dm*4;
 for(const k in PAIRS){const P=PAIRS[k];const a=P.a,b=P.b;if(!vis(a)||!vis(b))continue;const d=d2(a.root.position,b.root.position);if(Math.abs(a.root.position.y-b.root.position.y)>1.2)continue;
  const ma=mind(a),mb=mind(b);const soc=a._lunchSt==='eat'||a._lunchSt==='free'||(a._bh&&a._bh.busy==='brk');
  if(P.st===0||P.st===1){const lv=.35+(ma.need.love+mb.need.love)/2;let g=0;if(d<2.6)g=(soc?.0016:.0003)*P.c*lv;else if(d<6)g=.00006*P.c*lv;P.aff=Math.min(1,P.aff+g*k4);
   // 짝사랑은 한 사람에 하나만
   if(P.st===0&&P.aff>=.4&&!liveOf(a)&&!liveOf(b)){P.st=1;if(!P.log.n){P.log.n=1;LOVE(`[연애] ${a.name} — 요즘 자꾸 ${b.name} 쪽을 힐끔힐끔 (짝사랑)`);remember(a,'crush',b,.2,`${b.name}에게 마음이 감`)}}
   if(P.st===1&&P.aff>=.62&&!P.plan&&ma.need.love>.45){P.plan='confess';P.planAt=ph==='작업'&&G.t<12*60?'lunch':'brk'}}
  if((P.st===1||P.st>=2&&P.fight!==G.day)&&d<14&&R()<(P.st===1?.04:.015)*k4){const who=R()<.5?a:b,to=other(P,who);const B=who._bh;
   if(B&&!B.g&&who.cur==='Idle'&&!(who._L&&who._L.g)){B.look=to.root.position;B.lookT=3;B.idleT=Math.max(B.idleT,4.2);if(R()<.6)icon(who,'heart_s',1.8);if(P.st===1)P.aff=Math.min(1,P.aff+.004)}}
  // 질투: 연인이 다른 이성과 오래 붙어 웃고 있으면
  if(P.st>=2&&soc){for(const who of[a,b]){const mate=other(P,who);for(const x of everyone()){if(x===who||x===mate||x.sex===mate.sex||!vis(x))continue;if(d2(x.root.position,mate.root.position)<1.8&&d2(who.root.position,mate.root.position)>3&&d2(who.root.position,mate.root.position)<12&&R()<.01*k4){const mw=mind(who);if(mw.fl.jl===G.day)continue;mw.fl.jl=G.day;
     icon(who,'anger',2);P.tension=Math.min(1,P.tension+.2);remember(who,'jealous',x,-.5,`${jo(mate.name,'가')} ${jo(x.name,'랑')} 웃는 걸 보고 질투`);LOVE(`[연애] ${who.name} — ${jo(mate.name,'가')} ${jo(x.name,'랑')} 웃으며 얘기하는 걸 보고 질투, 표정 굳음`)}}}}}}
function dayStartLove(){for(const k in PAIRS){const P=PAIRS[k];P.plan=null;P.planAt=null;
  if(P.st===-1&&G.day>=P.cd){P.st=0;P.aff*=.45}
  if(P.st>=2){P.dd=(P.dd||0)+1;if(P.fight===G.day-1){P.makeup=G.day}P.tension=Math.max(0,P.tension-.12);
   const r=R();if(r<.14+P.tension*.4+(mind(P.a).stress+mind(P.b).stress)/1000){P.plan=P.tension>.75&&P.st===2?'breakup':'quarrel';P.planAt=R()<.6?'lunch':'brk'}
   else if(P.st===2&&!P.wed&&P.dd>=4&&P.tension<.3&&R()<.25){P.wed={ann:G.day,inv:G.day+1,date:G.day+3};pend('am',`[경사] ${P.a.name}·${P.b.name} 결혼 발표 — 사흘 뒤 결혼식! 동료들 박수`,'love');remember(P.a,'wed',P.b,.8,'결혼 발표');remember(P.b,'wed',P.a,.8,'결혼 발표')}}
  if(P.st===-2&&G.day-(P.since||0)>=3&&mind(P.a).need.love>.5&&mind(P.b).need.love>.5&&P.aff>.6&&R()<.2){P.plan='reunion';P.planAt='lunch'}}}
function loveLunchLog(P){if(P.log.lu===G.day)return;P.log.lu=G.day;
 if(P.makeup===G.day){LOVE(`[연애] ${P.a.name}·${P.b.name} — 어제 다툰 거 화해, 다시 마주 보고 점심`);icon(P.a,'hearts',2.5);icon(P.b,'hearts',2.5);remember(P.a,'makeup',P.b,.4,'화해');remember(P.b,'makeup',P.a,.4,'화해')}
 else{LOVE(`[연애] ${P.st===3?'부부':'사내 커플'} ${P.a.name}·${P.b.name} — 식당에서 마주 보고 점심`);icon(P.b,'heart_s',2)}}
let gossip=[];function gossipAt(w){const g=gossip.find(x=>x.day===G.day&&!x.done&&x.by===w);if(!g)return;g.done=true;
 LOG(`[소문] 식당에서 ${w.name} — "${jo(g.P.a.name,'랑')} ${g.P.b.name} 사귄대요" 수군수군, 금세 다 알게 됨`,'love');g.P.pub=true;const ear=everyone().filter(o=>o!==w&&o._lunchSt==='eat'&&d2(o.root.position,w.root.position)<2.6);ear.slice(0,2).forEach(o=>icon(o,'!?',2))}
const QDEF=[[44,29,'식당 뒤편 담벼락'],[31.5,29.5,'식당 옆 골목'],[43.5,-2,'복지동 뒤'],[42.6,15,'복지동 뒤편 모퉁이'],[-14,-20.4,'공장 뒤편 구석'],[7,-20.4,'라인 뒤 창고 모퉁이'],[28.5,-19.5,'창고 뒤 모퉁이'],[-30,-17.5,'공장 뒤편 왼쪽 구석'],[30.2,16,'출하장 옆 구석']];
function quietSpot(a,b){const mid=a.root.position.clone().lerp(b.root.position,.5).setY(0);const yMz=a.root.position.y>2||b.root.position.y>2;
 const raw=(N.quiet.length?N.quiet.map(q=>({p:q.p,name:(q.src&&q.src.name)||'조용한 구석'})):QDEF.map(q=>({p:V(q[0],0,q[1]),name:q[2]}))).filter(c=>d2(c.p,mid)<20);
 const NM=['자재 더미 뒤','기둥 뒤 구석','빈 팔레트 쌓인 뒤','벽 쪽 구석'];
 for(const r of[4,7,10])for(let k=0;k<12;k++){const an=k/12*PI*2;raw.push({p:V(mid.x+Math.cos(an)*r,0,mid.z+Math.sin(an)*r),name:NM[(k+r)%4]})}
 const cands=raw.map(c=>{const f=S.freeV(c.p.clone());return{p:f,name:c.name,ok:d2(f,c.p)<1.2&&!inZone(f.x,f.z)&&okG(f.x+.7,f.z)&&okG(f.x-.7,f.z)}}).filter(c=>c.ok);
 if(!cands.length)return null;let best=null,bs=1e9;
 for(const c of cands){let n=0;for(const o of everyone())if(o!==a&&o!==b&&vis(o)&&d2(o.root.position,c.p)<6)n++;const wall=(Math.abs(c.p.z)>18||Math.abs(c.p.x)>28)?3:0;
  // 지게차 구역을 가로질러야 하면 감점
  let cross=0;for(const o of[a,b]){const q=o.root.position;for(let t=.1;t<1;t+=.15){const x=q.x+(c.p.x-q.x)*t,z=q.z+(c.p.z-q.z)*t;if(inZone(x,z))cross+=12}}
  const s=n*4+d2(c.p,mid)*.6-wall+cross;if(s<bs){bs=s;best=c}}return best}
// 두 사람 장면 (쉬는 시간)
function launchDuoBreak(P,t0){const a=P.a,b=P.b;const kind=P.plan;P.plan=null;const sp=quietSpot(a,b);if(!sp)return;
 const sc={P,kind,spot:sp,bar:{},abort:false,t0,end:t0+10,where:'brk'};
 const ends=()=>workStop()||sc.abort;
 const late=()=>sc.caughtBoss;
 runW(a,'love',function*(){yield* scene(a,sc)},{run:late});runW(b,'love',function*(){yield* waitT(1.2);yield* scene(b,sc)},{run:late})}
// 점심 남는 시간 장면 (lunchFree 안에서 각자 호출)
function* duoAt(w,o,P,lim,why){let sc=P.lsc;if(!sc||sc.day!==G.day||sc.why!==why){sc=P.lsc={day:G.day,why,kind:why==='stroll'?'stroll':P.plan,P,spot:null,bar:{},abort:false,where:'lunch',end:12*60+56}}
 if(!sc.spot)sc.spot=quietSpot(P.a,P.b);if(!sc.spot)return;if(why!=='stroll')P.plan=null;
 // 상대가 아직 먹는 중이면 잠깐 기다림
 let a=0;while(o._lunchSt==='eat'||o._lunchSt==='return'){if(lim()||a>30){sc.abort=true;return}a+=G.dt;yield}
 yield* scene(w,sc,lim)}
const DBG=[];function* bar(sc,name,w,max){(sc.bar[name]=sc.bar[name]||new Set()).add(w);let t=0;while(sc.bar[name].size<2){if(sc.abort||t>(max||40)){sc.abort=true;return false}t+=G.dt;yield}return true}
function* scene(w,sc,lim){const P=sc.P,o=other(P,w),A=w===P.a;lim=lim||(()=>workStop()||G.t>sc.end+(sc.linger?9:8));
 const stop=()=>lim()||sc.abort;
 const c=sc.spot.p;let dir=sc.dir;if(!dir){dir=sc.dir=V(1,0,0);for(const dv of[V(1,0,0),V(0,0,1),V(.7,0,.7),V(.7,0,-.7)]){if(okG(c.x+dv.x*.7,c.z+dv.z*.7)&&okG(c.x-dv.x*.7,c.z-dv.z*.7)){dir=sc.dir=dv.normalize();break}}}
 const gap=sc.kind==='quarrel'||sc.kind==='breakup'?.75:.6;const my=c.clone().addScaledVector(dir,A?-gap:gap);
 if(sc.kind==='stroll'){yield* strollScene(w,o,sc,stop);return}
 const ok=yield* walkT(w,my,90,stop);if(!ok||stop()){sc.abort=true;return}
 S.lookAtP(w,o.root.position);S.play(w,'Idle');if(!(yield* bar(sc,'arr',w,40)))return;S.lookAtP(w,o.root.position);yield* waitT(.6);
 const k=sc.kind;
 if(k==='confess'||k==='reunion'){const conf=sc.conf||(sc.conf=(mind(P.b).need.love>mind(P.a).need.love+.15)&&R()<.6?P.b:P.a);const rec=other(P,conf);
  if(sc.yes==null)sc.yes=k==='reunion'?R()<.75:R()<.15+P.aff*.6+mind(rec).need.love*.3;
  if(w===conf){gst(w,'shy',2.6);yield* waitT(2.6);gst(w,'confess',3.2);if(!sc.logd){sc.logd=1;LOVE(k==='reunion'?`[연애] ${sc.spot.name} — ${jo(conf.name,'가')} ${rec.name}에게 "우리 다시 만나 볼래요?"`:`[연애] ${sc.spot.name} — ${jo(conf.name,'가')} ${rec.name}에게 "저… 좋아해요" 고백`)}icon(w,'heart',3);yield* waitT(3.4)}
  else{gst(w,'look',2.6,{at:o.root.position});yield* waitT(2.6);icon(w,'!?',2);gst(w,'surp',1.4);yield* waitT(3.4)}
  if(!(yield* bar(sc,'ans',w,10)))return;
  if(sc.yes){gst(w,'yes',2.6);icon(w,'hearts',2.6);if(w===rec){const re=k==='reunion';P.st=2;P.plan=null;P.aff=Math.max(P.aff,.78);P.since=G.day;P.tension=0;P.dd=0;[conf,rec].forEach(x=>{mind(x).need.love*=.4;remember(x,re?'reunion':'couple',other(P,x),.9,re?`${jo(other(P,x).name,'와')} 다시 만나기로`:`${jo(other(P,x).name,'와')} 사귀기 시작`,1.5)});if(re){LOVE(`[연애] ${P.a.name}·${P.b.name} — 다시 만나기로, 재결합`)}else LOVE(`[연애] ${rec.name} — 수줍게 고개 끄덕임, 고백 수락! ${P.a.name}·${P.b.name} 오늘부터 사귐`)}yield* waitT(2.6);gst(w,'hold',3,{o,talk:true});yield* waitT(3)}
  else{if(w===rec){gst(w,'no',2.4);yield* waitT(2.4);gst(w,'bow',1.4);yield* waitT(1.4);P.st=-1;P.cd=G.day+3;remember(conf,'rejected',rec,-.6,`${rec.name}에게 고백했다 거절당함`,1.5);remember(rec,'declined',conf,-.1,`${conf.name}의 고백을 거절`);LOVE(`[연애] ${rec.name} — "미안해요, 좋은 동료로 지내요" 정중히 거절. 둘 사이 당분간 어색`)}
   else{yield* waitT(1.2);gst(w,'sad',4);icon(w,'broken',3);yield* waitT(4)}}
  return}
 if(k==='meet'){// 짧은 포옹·가벼운 입맞춤·손잡고 이야기
  w.pin=true;if(window.CROWD)CROWD.pair(P.a,P.b,.4);const close=c.clone().addScaledVector(dir,A?-.23:.23);yield* nudge(w,close,.5,2);S.lookAtP(w,o.root.position);if(!(yield* bar(sc,'close',w,6))){w.pin=false;if(window.CROWD)CROWD.unpair(P.a,P.b);return}
  if(A&&!sc.logd){sc.logd=1;LOVE(`[연애] ${sc.spot.name} — ${P.a.name}·${P.b.name} 쉬는 시간에 몰래 만남, 꼭 안아 줌`)}
  gst(w,'hug',4.2,{o});{const mm=mind(w);mm.need.love*=.5;mm.stress=Math.max(0,mm.stress-6);remember(w,'meet',o,.4,`${jo(o.name,'와')} 몰래 만남`,.6)}if(A)icon(w,'hearts',3);yield* waitT(4.2,()=>sc.caught);
  if(!sc.caught){gst(w,'kiss',1.5,{o,tilt:A?1:-1});yield* waitT(1.5,()=>sc.caught)}
  // 목격자
  if(A&&!sc.caught&&!sc.wit&&R()<.35)sc.wit=sendWitness(sc);
  const back=c.clone().addScaledVector(dir,A?-.4:.4);yield* nudge(w,back,.5,1);w.pin=false;if(window.CROWD)CROWD.unpair(P.a,P.b);S.lookAtP(w,o.root.position);
  if(sc.linger==null)sc.linger=!sc.caught&&R()<.2+(((P.a._bh?P.a._bh.P.lazy:.3)+(P.b._bh?P.b._bh.P.lazy:.3))/2)*.35;
  const spk=()=>((G.t*.8|0)%2?P.a:P.b);gst(w,'talk',0,{o,spk,ph:A?0:2});
  while(!stop()&&!sc.caught){if(sc.where==='brk'&&G.t>=sc.end-.6&&!sc.linger)break;if(sc.linger&&A&&G.t>sc.end+.8&&!sc.boss){sc.boss=sendBoss(sc)}if(sc.caughtBoss)break;yield}
  gEnd(w);
  if(sc.caught){gst(w,'surp',1.5);icon(w,'!',1.8);yield* waitT(1.5);gst(w,'shy',2);yield* waitT(2)}
  if(sc.caughtBoss){let a=0;while(!sc.scolded&&a<12){a+=G.dt;yield}gst(w,'bow',1.4);yield* waitT(1.4);gEnd(w)}
  if(!A)yield* waitT(1.5);return}
 if(k==='quarrel'||k==='breakup'){const ang=w===P.a?P.a:P.b;
  if(A){gst(w,'argue',4.5,{o});icon(w,'anger',3)}else{gst(w,'cross',4.5,{o})}yield* waitT(4.5);
  if(!A){gst(w,'argue',3,{o});icon(w,'anger',2.4)}else{gst(w,'cross',3,{o})}yield* waitT(3);
  if(!(yield* bar(sc,'end',w,8)))return;
  if(k==='breakup'){if(!A){gst(w,'no',2.2);yield* waitT(2.2);P.st=-2;P.since=G.day;[P.a,P.b].forEach(x=>{remember(x,'breakup',other(P,x),-1,`${jo(other(P,x).name,'와')} 헤어짐`,2);mind(x).stress=Math.min(100,mind(x).stress+15)});LOVE(`[연애] ${P.a.name}·${P.b.name} — 또 크게 다툰 끝에 결국 헤어짐. 이제 서로 피해 다님`)}else{yield* waitT(1);gst(w,'sad',4);icon(w,'broken',3);yield* waitT(4)}}
  else{if(A){P.fight=G.day;P.tension=Math.min(1,P.tension+.45);[P.a,P.b].forEach(x=>remember(x,'quarrel',other(P,x),-.6,`${jo(other(P,x).name,'와')} 말다툼`,1.2));LOVE(`[연애] ${sc.spot.name} — ${P.a.name}·${P.b.name} 말다툼, 오늘은 서로 모른 척`)}gst(w,'cross',2,{o,away:A?1:-1});yield* waitT(2)}
  // 반대 방향으로 흩어짐
  const away=c.clone().addScaledVector(dir,(A?-1:1)*3.5);yield* walkT(w,S.freeV(away),10,stop);return}}
function* strollScene(w,o,sc,stop){const P=sc.P,A=w===P.a;
 // 손잡고 걷다가 벤치(휴게실 붙은 자리)에 나란히, 없으면 조용한 곳에 서서 이야기
 if(A){let seats=null;const RS=N.rest;if(RS&&RS.seats.length>1&&d2(RS.door.p,w.root.position)<45){for(let i=0;i<RS.seats.length&&!seats;i++)for(let j=0;j<RS.seats.length;j++){if(i===j||taken('rs'+i)||taken('rs'+j))continue;const si=RS.seats[i],sj=RS.seats[j];if(d2(si.p,sj.p)<1.0&&Math.abs(wrapA((si.f||0)-(sj.f||0)))<.4){seats=[i,j];break}}}
  sc.seats=seats;if(seats){take('rs'+seats[0],w);take('rs'+seats[1],o)}
  const goal=seats?RS.seats[seats[0]].p.clone().lerp(RS.seats[seats[1]].p,.5).addScaledVector(fwdV(RS.seats[seats[0]].f||0),1.0):sc.spot.p.clone();
  if(!(yield* bar(sc,'go',w,30)))return;sc.walk=true;
  if(!sc.logd){sc.logd=1;LOVE(`[연애] ${P.a.name}·${P.b.name} — 점심 먹고 손잡고 산책${seats?', 휴게실 소파에 나란히 앉음':''}`)}
  yield* duoWalk(w,o,S.freeV(goal),stop,sc);sc.walked=true}
 else{if(!(yield* bar(sc,'go',w,30)))return;let a=0;while(!sc.walked&&!stop()){const fg=w._follow;a+=G.dt;yield}}
 if(stop())return;
 if(sc.seats){const s=N.rest.seats[sc.seats[A?0:1]];yield* walkT(w,s.p.clone(),15,stop);yield* sit(w,s);gst(w,'talk',0,{o,spk:()=>((G.t*.7|0)%2?P.a:P.b),ph:A?0:2});if(A&&R()<.5)icon(w,'heart_s',2);
  while(!stop())yield;gEnd(w);yield* stand(w);drop('rs'+sc.seats[A?0:1])}
 else{S.lookAtP(w,o.root.position);gst(w,'hold',0,{o,talk:true});while(!stop())yield;gEnd(w)}}
function sendWitness(sc){const P=sc.P;const c=sc.spot.p;
 const cand=W.filter(o=>o!==P.a&&o!==P.b&&!NOBREAK.has(o.role)&&vis(o)&&o._bh&&(o._bh.busy==='brk'||freeAtStation(o))&&d2(o.root.position,c)<35&&o.root.position.y<2);if(!cand.length)return null;
 const x=cand[R()*cand.length|0];
 runW(x,'witness',function*(){const dv=x.root.position.clone().sub(c).setY(0);if(dv.lengthSq()<.01)dv.set(0,0,1);dv.normalize();const p=S.freeV(c.clone().addScaledVector(dv,3.6));
  const still=()=>[P.a,P.b].every(y=>y._bh&&y._bh.busy==='love'&&d2(y.root.position,c)<3);const ok=yield* walkT(x,p,40,()=>workStop()||!still());if(!ok||!still())return;S.lookAtP(x,c);yield* waitT(.4);sc.caught=true;remember(x,'sawCouple',P.a,0,`${P.a.name}·${P.b.name} 껴안은 걸 봄`);[P.a,P.b].forEach(y=>remember(y,'caught',x,-.2,`${x.name}에게 들킴`));gst(x,'surp',1.6);icon(x,'!',2);
  LOG(`[목격] ${x.name} — 화장실 가다 ${sc.spot.name}에서 ${P.a.name}·${P.b.name} 껴안은 걸 보고 깜짝`,'love');yield* waitT(1.6);gst(x,'shy',1.5);yield* waitT(1.5);gEnd(x);
  if(!P.pub)gossip.push({day:G.day,by:x,P,done:false})});return x}
function sendBoss(sc){const P=sc.P;const b=W.find(o=>o.role==='반장'&&vis(o)&&!o.override&&!o.exempt&&o.state==='work');if(!b)return null;const c=sc.spot.p;
 runW(b,'scold',function*(){const dv=b.root.position.clone().sub(c).setY(0);if(dv.lengthSq()<.01)dv.set(1,0,0);dv.normalize();const ok=yield* walkT(b,S.freeV(c.clone().addScaledVector(dv,1.8)),40,workStop);if(!ok){sc.caughtBoss=true;sc.scolded=true;return}
  sc.caughtBoss=true;[P.a,P.b].forEach(y=>remember(y,'scold',b,-.6,'쉬는 시간 넘겨 반장에게 혼남'));S.lookAtP(b,c);yield* waitT(.4);gst(b,'point',3,{at:c.clone(),shake:true});icon(b,'anger',2.4);
  LOG(`반장 — "${P.a.name} 씨, ${P.b.name} 씨! 쉬는 시간 끝났어요. 연애는 퇴근하고 하세요" (자리 비운 커플 잔소리)`,'love');yield* waitT(3);sc.scolded=true;gEnd(b)});return b}

// ================= 매 프레임 / 주기 =================
let lastDay=G.day,tickT=G.t;
function dayReset(){RES.clear();for(const k in SERVE)SERVE[k]=null;CQ.length=0;W.forEach(w=>{w._lunchSt=null;w._seat=null;w._hj=null;if(w._hid)unhide(w)});
 STAFF.forEach(w=>{w.ate=null;w._srv=null;w._lunchSt=null;cleanup(w);w.root.visible=false;w.state='home';w.override=null;w.exempt=false;w.brain=staffDay(w)});brkPlan={};gossip=[];
 // 기억·감정 하루치 정리
 for(const p of everyone()){const m=mind(p);m.mem.forEach(e=>e.w*=.8);m.mem=m.mem.filter((e,i)=>e.w>.08||i<6);for(const k in m.rel){const r=m.rel[k];r.g*=.85;r.gr*=.9;r.f*=.995}
  for(const k in m.fear)m.fear[k]*=.85;m.care*=.88;m.stress=clamp(m.stress*.72+8,0,100);m.boost*=.3;m.yAct=m.lastAct;m.lastAct={};m.fl={bd:m.fl.bd};
  m.need.hunger=.12;m.need.rest=0;m.need.fun*=.4;m.need.lonely*=.7}
 leaveTick();quitTick();privateNight();dayStartLove();wedTick();everyone().forEach(p=>{if(!p.dead)pickGoal(p)})}
function hijackTick(){if(G.ev||G.fire||G.closedToday)return;const ph=PH();
 if(ph==='점심'&&CF())for(const w of (S.OFF||[])){if(w.dead||w.override||!w.root.visible||w._hj==='lu'+G.day||w.carry)continue;const prev=w.brain;w._hj='lu'+G.day;S.seats.forEach(s=>{if(s.used===w)s.used=null});
  const g=(function*(){try{yield* lunchAll(w)}finally{cleanup(w)}if(w.brain===g)w.brain=prev})();w.brain=g}// 사무직(사장·팀장·경리 등)도 같은 구내식당에서
 for(const w of W){if(w.dead||w.absent>0||w.override||w.exempt||w.fixed)continue;
  if(ph==='출근'&&w.state==='in'&&w.root.visible&&w._hj!=='in'+G.day){const m=mind(w);if(m.late)hijack(w,()=>lateIn(w),'in'+G.day);else if(lockerOf(w))hijack(w,()=>lockerIn(w),'in'+G.day)}
  else if(ph==='점심'&&w.root.visible&&w.state!=='home'&&w._hj!=='lu'+G.day&&CF()&&!w._hid&&!w._fkOp&&!w._scrJob/* 스크랩함 끄는 중이면 끝내고 감(index.html scrapCart) *//* 지게차 타고 내리는 중(운전원 출입문까지)에는 점심으로 가로채지 않음 */&&!(w.role==='지게차 운전'&&S.inZone&&S.inZone(w.root.position.x,w.root.position.z))/* 지게차 운전원은 운전원 출입문 밖으로 나온 뒤에 점심(구역 안에서 가로채면 가드레일에 갇힘) */&&(!w.carry||G.t>=12*60+1)){if(w.carry&&!(w.carry.userData&&w.carry.userData.trayK)){const o=w.carry;w.carry=null;if(o.parent)o.parent.remove(o);LOG(`${w.name} — 들고 있던 자재를 제자리에 내려놓고 점심 먹으러 감`)}hijack(w,()=>lunchAll(w),'lu'+G.day)}
  else if(ph==='퇴근'&&w.state==='out'&&w.root.visible&&!w._hid&&w._hj!=='out'+G.day&&lockerOf(w))hijack(w,()=>lockerOut(w),'out'+G.day)}}
function watch(){// 숨은 채로 사고·화재에 끌려가면 바로 다시 보이게
 for(const w of [...W,...STAFF]){if(w._hid&&(G.ev||G.fire||w.exempt||(w.override&&!(w._bh&&w.override===w._bh.gen)&&STAFF.indexOf(w)<0)))unhide(w)}
 eveSweep()
 if(G.closedToday)STAFF.forEach(w=>{if(w.root.visible&&!w.override){w.exempt=true;/* 중대재해로 G.stop이 켜진 채 귀가 — 복지관 걷기는 G.stop이면 exempt 아닌 사람을 세워 둬 2층에서 못 나왔음 */w.override=(function*(){cleanup(w);if(!w._sp)yield* staffChange(w,true);/* 작업 중지(큰 사고·화재)로 일찍 퇴근해도 1층 조리원 탈의 자리까지 걸어가 사복으로 — 전엔 2층에서 바로 출퇴근 길을 찾다 못 나가 18:30에 그 자리에서 사라짐 */if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.go(w);else{yield* walkT(w,carPt(w),120,()=>false);w.root.visible=false}w.state='home';while(G.closedToday)yield})()}})}
// 저녁 정리(2026-12-10 — 밤도 낮과 같은 빠르기): 예전엔 밤에 시뮬이 멈춰서 16:44에 남은 작업자를 그 자리에서 '버스 탄 것'으로 지웠음(화면에서 갑자기 사라짐).
// 이제는 퇴근 버스가 17:15까지 기다리고, 17:20(S.EVE.SWEEP)에도 남은 작업자는 걸어서 집으로(자가용이면 차로, 아니면 큰길 서쪽 끝 보도로 — commute.js go).
// 18:30(S.EVE.HARD)에도 남은 사람(길이 막혀 못 나감 등)만 마지막 안전장치로 집 처리(S.NIGHT_LOG에 남김 — 시험에서 0이어야 함).
// 밤에 남아도 되는 사람: 경비원, p.nightStay(나중 2교대 야간조), 사고·화재 대응 중인 사람(그동안은 정리 안 함)
const EVE=S.EVE||{SWEEP:17*60+20,HARD:18*60+30};const eveAfter=t0=>S.eveAfter?S.eveAfter(t0):(PH()==='밤'&&(G.t>=t0||G.t<6*60+5));
const stays=p=>!p||p.nightStay||(S.SITE&&p===S.SITE.guard)||p._crew||p.role==='경비 교대';
function* walkHome(w){try{cleanup(w);w.exempt=false;if(window.COMMUTE&&COMMUTE.ready())yield* COMMUTE.go(w);else yield* walkT(w,carPt(w),200,()=>false)}finally{w.root.visible=false;w.state='home';w.brain=null}}
S.NIGHT_LOG=S.NIGHT_LOG||[];
function eveSweep(){if(G.ev||G.fire)return;
 if(eveAfter(EVE.SWEEP)&&!eveAfter(EVE.HARD))for(const w of W){if(!w.root.visible||w.dead||w.fixed||stays(w)||w.root.parent!==S.scene)continue;if(w._ghGen&&w.override===w._ghGen)continue;
   if(w._hid)unhide(w);if(w.override&&w.override.return)try{w.override.return()}catch(e){}w.brain=null;w._ghGen=walkHome(w);w.override=w._ghGen;if(!S.NIGHT_LOG.some(x=>x.d===G.day&&x.k==='walk')){LOG('퇴근 버스를 놓친 사람은 걸어서 큰길로 — 집으로')}S.NIGHT_LOG.push({d:G.day,k:'walk',n:w.name,t:G.t})}
 if(eveAfter(EVE.HARD))for(const w of [...W,...STAFF,...(S.OFF||[]),...(S.extras||[]),...((window.FAC&&FAC.people)||[])]){if(!w||!w.root||!w.root.visible||w.dead||stays(w)||w.root.parent!==S.scene)continue;
   if(W.includes(w)||STAFF.includes(w)){cleanup(w)}w.override=null;if(W.includes(w))w.brain=null;w.root.visible=false;w.state='home';S.NIGHT_LOG.push({d:G.day,k:'hard',n:w.name,r:w.role,t:G.t,x:+w.root.position.x.toFixed(1),z:+w.root.position.z.toFixed(1)});console.warn('night hard home',w.name,w.role)}}
let spawned=false,goalLogged=-1;
function loop(){requestAnimationFrame(loop);try{
 if(G.day!==lastDay){lastDay=G.day;dayReset()}
 if(!spawned&&CF()){spawned=true;makeStaff('nutri',0);for(let i=0;i<3;i++)makeStaff('cook',i);STAFF.forEach(s=>{mind(s);if(window.FAC&&Array.isArray(window.FAC.people))window.FAC.people.push(s)});everyone().forEach(p=>{if(!mind(p).goal)pickGoal(p)})}
 iconStep(G.dt>0?G.dt:0.016);watch();hijackTick();flushPend();evTick();
 const now=performance.now();if(!halted())for(const p of everyone()){const m=mind(p);if(now>=m.next){m.next=now+600+R()*1400;try{think(p)}catch(e){}}}
 if(G.t-tickT>=.25||G.t<tickT){const dm=Math.max(0,Math.min(5,G.t-tickT));tickT=G.t;const ph=PH();
  if(!halted()&&ph==='작업'){breakTick(G.t);wcTick();officeTick()}injTick();if(!halted()){mindTick(dm);relTick(dm);loveTick(dm)}
  if(ph==='퇴근'&&goalLogged!==G.day){goalLogged=G.day;goalEnd()}}
 cardStep(now);boxTick();
 }catch(e){console.warn('life',e)}}
/* 마지막 안전장치(2026-12-10 복지관 2층 식당): 13:35까지 아무 이유로든(다른 일·길 막힘) 점심을 못 먹은 사람은 조리원이 챙긴 도시락을 그 자리에서 먹음 — 하던 일이 있으면 끝나고(14:30까지) */
function boxTick(){if(halted()||G.closedToday||G.t<LATE_END+5||G.t>14*60+30)return;for(const w of [...W,...(S.OFF||[])]){if(!w.root.visible||w.dead||w._eatDay===G.day||w.ate===G.day||w._boxGo===G.day)continue;if(w.override||w._lunchSt&&!(w._lunchSt==='go'||w._lunchSt==='queue'))continue;/* 아직 식당 가는 중·줄인데 13:35가 지났으면 도시락으로 */
  w._boxGo=G.day;w.override=(function*(){w._eatDay=G.day;w._boxD=G.day;LOG(`${w.name} — 점심을 놓쳐 조리원이 챙겨 둔 도시락을 받아 그 자리에서 먹음`);if(w.cur!=='Idle'&&!w.carry)S.play(w,'Idle');gst(w,'eat',0,{ph:R()*6});const t0=G.t;try{while(G.t<t0+12&&!halted())yield}finally{gEnd(w)}})()}}
requestAnimationFrame(loop);
everyone().forEach(p=>{if(!mind(p).goal)pickGoal(p)});dayStartLove();

// ================= 사람 눌러서 상태 카드 =================
let CAM=null;{const R0=THREE.WebGLRenderer.prototype.render;THREE.WebGLRenderer.prototype.render=function(s,c){if(c&&c.isCamera&&s===S.scene)CAM=c;return R0.call(this,s,c)}}
{const st=document.createElement('style');st.textContent=`#pcard{position:fixed;right:8px;top:96px;width:min(272px,74vw);max-height:56vh;overflow:auto;background:rgba(255,255,255,.97);color:#1b1f24;border-radius:12px;border-top:5px solid #5c6bc0;padding:9px 11px;display:none;font:12px/1.35 sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35);z-index:30}
#pcard h4{margin:0 0 2px;font-size:15px}#pcard .sub{color:#607080;margin-bottom:6px}#pcard .row{display:flex;align-items:center;gap:6px;margin:2px 0}#pcard .row b{width:58px;font-weight:600;color:#37474f;flex:none}
#pcard .bar{flex:1;height:7px;background:#eceff1;border-radius:4px;overflow:hidden}#pcard .bar i{display:block;height:100%}#pcard .sec{margin-top:7px;font-weight:700;color:#3949ab}#pcard ul{margin:2px 0 0;padding-left:16px}#pcard li{margin:1px 0}#pcard .x{position:absolute;right:9px;top:6px;color:#90a4ae;font-size:16px}`;document.head.appendChild(st)}
const card=document.createElement('div');card.id='pcard';document.body.appendChild(card);let SEL=null,cardT=0;
const ring=new THREE.Mesh(new THREE.RingGeometry(.42,.52,28),new THREE.MeshBasicMaterial({color:'#5c6bc0',transparent:true,opacity:.85,depthTest:false,side:THREE.DoubleSide}));ring.rotation.x=-PI/2;ring.renderOrder=15;ring.visible=false;S.scene.add(ring);
function barH(v,col){return `<div class="bar"><i style="width:${Math.round(clamp(v,0,1)*100)}%;background:${col}"></i></div>`}
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function relWord(p,o){const P=PAIRS[pairKey(p,o)];if(P){if(P.st===3)return'배우자';if(P.st===2)return'연인';if(P.st===-2)return'헤어진 사이';if(P.st===-1)return'어색한 사이';if(P.st===1&&P.a===p)return'짝사랑'}const r=mind(p).rel[o.name];if(!r)return'';if(r.g>.45)return'서운함';if(r.f<-.35)return'라이벌';if(r.gr>.4)return'고마운 사람';if(r.f>.55)return'친한 친구';if(r.f>.3)return'친구';return''}
function renderCard(){const p=SEL;if(!p){card.style.display='none';return}const m=mind(p),n=m.need;const P=pairOf(p);
 const moodW=m.mood>75?'좋음':m.mood>55?'보통':m.mood>35?'별로':'나쁨';
 let h=`<span class="x">✕</span><h4>${esc(p.name)}</h4><div class="sub">${esc(p.role||'')} · 성격 ${esc(typeOf(p))}${m.smoker?' · 흡연':''}${p.absent>0?' · <b>오늘 자리 비움</b>':''}</div>`;
 h+=`<div class="row"><b>기분</b>${barH(m.mood/100,m.mood>55?'#43a047':m.mood>35?'#fbc02d':'#e53935')}<span>${moodW}</span></div><div class="row"><b>스트레스</b>${barH(m.stress/100,'#e53935')}<span>${m.stress|0}</span></div>`;
 h+='<div class="sec">욕구</div>';for(const k of NEEDK){h+=`<div class="row"><b>${NEEDL[k]}</b>${barH(n[k],k==='love'?'#f06292':'#5c6bc0')}</div>`}
 const close=Object.keys(m.rel).map(nm=>({o:byName(nm),r:m.rel[nm]})).filter(x=>x.o).map(x=>({o:x.o,s:fr(p,x.o),w:relWord(p,x.o)})).filter(x=>x.w&&!(P&&x.o===other(P,p)));close.sort((a,b)=>Math.abs(b.s)-Math.abs(a.s));
 h+='<div class="sec">사람들</div>';
 if(P){const o=other(P,p);h+=`<div>${P.st===3?'배우자':P.st>=2?'연인':P.st===-2?'헤어진 사람':'어색한 사람'}: <b>${esc(o.name)}</b>${P.fight===G.day?' (오늘 다툼)':''}</div>`}else{const C=liveOf(p);if(C&&C.st===1)h+=`<div>${C.a===p?'마음에 둔 사람':'관심 받는 중'}: <b>${esc(other(C,p).name)}</b></div>`;else if(m.life.spouse)h+='<div>가정 있음</div>'}
 h+='<ul>'+close.slice(0,4).map(x=>`<li>${esc(x.o.name)} — ${x.w}</li>`).join('')+'</ul>';
 const L=m.life;h+=`<div class="sec">집</div><div>${L.spouse?'기혼':'미혼'}${L.kids?` · 자녀 ${L.kids}명`:''}${L.debt?' · 대출 걱정':''} · 취미 ${esc(L.hobby)}</div>`;
 if(m.goal)h+=`<div class="sec">오늘 목표</div><div>${esc(m.goal.txt)}</div>`;
 const fears=Object.entries(m.fear).filter(e=>e[1]>.3).map(e=>({press:'프레스',forklift:'지게차',rack:'선반 적재물',conv:'컨베이어',stair:'계단·발판',tool:'공구',machine:'기계'}[e[0]]||e[0]));if(fears.length)h+=`<div>조심하는 것: ${fears.join(', ')}</div>`;
 h+='<div class="sec">최근 일</div><ul>'+m.mem.slice(0,6).map(e=>`<li>${e.d}일 ${fmtT(e.t)} ${esc(e.txt)}</li>`).join('')+'</ul>';
 card.innerHTML=h;card.style.display='block'}
function cardStep(now){if(!SEL)return;if(!SEL.root.visible&&!SEL._hid&&SEL.absent<=0&&PH()!=='밤'){}ring.visible=SEL.root.visible&&!SEL._hid;if(ring.visible){const q=SEL.root.position;ring.position.set(q.x,q.y+.2,q.z)}if(now-cardT>500){cardT=now;renderCard()}}
card.addEventListener('click',()=>{SEL=null;ring.visible=false;card.style.display='none'});
{const cv=()=>document.querySelector('canvas');let down=null;
 const pickAt=(x,y)=>{if(!CAM)return null;const rect=cv().getBoundingClientRect();let best=null,bd=30;const v=new THREE.Vector3();
  for(const p of everyone()){if(!p.root.visible||p._hid||p.root.parent!==S.scene)continue;for(const hy of[.5,1.1,1.6]){v.copy(p.root.position);v.y+=hy;v.project(CAM);const sx=rect.left+(v.x+1)/2*rect.width,sy=rect.top+(1-v.y)/2*rect.height;const d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;best=p}}}return best};
 const onDown=e=>{const t=e.touches?e.touches[0]:e;down={x:t.clientX,y:t.clientY,t:performance.now(),n:e.touches?e.touches.length:1}};
 const onUp=e=>{if(!down)return;const t=e.changedTouches?e.changedTouches[0]:e;const dd=Math.hypot(t.clientX-down.x,t.clientY-down.y),dt=performance.now()-down.t;const n=down.n;down=null;if(n!==1||dd>9||dt>450)return;
  if(e.target!==cv())return;const p=pickAt(t.clientX,t.clientY);if(p){SEL=p;cardT=0;renderCard()}else if(SEL)card.click()};// 빈 곳 톡 → 카드 닫기(HUD)
 /* 2026-12-10: 사람 누르기는 inspect.js가 맡음(폰 톡 판정). 이 카드는 inspect 카드의 [자세히]로 열림 */
 window.LIFECARD={has:p=>everyone().indexOf(p)>=0,show:p=>{SEL=p;cardT=0;renderCard()}}}

// ================= 저장 (savegame.js의 window.SAVE) =================
function saveGet(){const ppl={};for(const p of everyone()){const m=mind(p);ppl[pid(p)]={name:p.name,need:m.need,mood:m.mood,stress:m.stress,boost:m.boost,rel:m.rel,mem:m.mem.slice(0,30),fear:m.fear,care:m.care,habit:m.habit,life:m.life,goal:m.goal,hiDays:m.hiDays,quit:m.quit,leave:m.leave,smoker:m.smoker,yAct:m.yAct,inj:p._inj||null}}
 const pairs=Object.values(PAIRS).filter(P=>P.st!==0||P.aff>.2).map(P=>({a:pid(P.a),b:pid(P.b),aff:P.aff,st:P.st,tension:P.tension,fight:P.fight,cd:P.cd,pub:P.pub,dd:P.dd,since:P.since,wed:P.wed,makeup:P.makeup}));
 return{v:1,ppl,pairs,newNameI,newNameFI}}
function saveSet(d){if(!d||d.v!==1)return;try{const byId={};everyone().forEach(p=>byId[pid(p)]=p);
 const remap={};if(typeof d.newNameFI==='number')newNameFI=d.newNameFI;
 for(const id in d.ppl){const p=byId[id];if(!p)continue;const s=d.ppl[id];const ps=p.sex||(p.g?sexOf(p):null);const bad=s.name&&s.name!==p.name&&ps&&nameSex(s.name)&&nameSex(s.name)!==ps;if(bad)remap[s.name]=p.name;// 옛 저장의 성별 어긋난 이름은 버림(나머지 기억은 이어받음)
  if(s.name&&s.name!==p.name&&!bad){const old=p.name;for(const k of Object.keys(PAIRS)){const P=PAIRS[k];if(P.a===p||P.b===p)delete PAIRS[k]}p.name=s.name}
  const m=mind(p);Object.assign(m,{need:Object.assign(m.need,s.need||{}),mood:s.mood??m.mood,stress:s.stress??m.stress,boost:s.boost||0,rel:s.rel||{},mem:s.mem||[],fear:s.fear||{},care:s.care||0,habit:s.habit||m.habit,life:Object.assign(m.life,s.life||{}),goal:s.goal,hiDays:s.hiDays||0,quit:s.quit||null,leave:s.leave??null,smoker:!!s.smoker,yAct:s.yAct||{}});if(s.inj)p._inj=s.inj}
 if(Object.keys(remap).length)everyone().forEach(o=>{const r=o._m&&o._m.rel;if(r)for(const a in remap)if(r[a]&&!r[remap[a]]){r[remap[a]]=r[a];delete r[a]}});
 everyone().forEach(makePairsFor);
 if(Array.isArray(d.pairs)){for(const k in PAIRS){const P=PAIRS[k];if(P.st!==0){P.st=0;P.aff=Math.min(P.aff,.3)}}
  for(const s of d.pairs){const a=byId[s.a],b=byId[s.b];if(!a||!b)continue;const P=PAIRS[pairKey(a,b)];if(!P)continue;Object.assign(P,{aff:s.aff,st:s.st,tension:s.tension||0,fight:s.fight??-1,cd:s.cd||0,pub:!!s.pub,dd:s.dd||0,since:s.since,wed:s.wed||null,makeup:s.makeup})}}
 newNameI=d.newNameI||0}catch(e){console.warn('life load',e)}}
{let reg=false;const tryReg=()=>{if(reg)return true;const SV=window.SAVE;if(SV&&typeof SV.register==='function'){reg=true;try{SV.register('life',saveGet,saveSet)}catch(e){console.warn('life save',e)}return true}return false};if(!tryReg()){const iv=setInterval(()=>{if(tryReg())clearInterval(iv)},1000)}}

// 시험용
window.__life={PAIRS,api:{runW,runO,freeAtStation,avail,gst,gEnd,walkT,waitT,sit,stand,turnTo,take,drop,taken,halted,LOG,vis,icon},// edu.js(교육장 강의·보건실)용
 get N(){return N},DBG,qs:(a,b)=>quietSpot(byName(a),byName(b)),QDEF,get brkPlan(){return brkPlan},avail:n=>{const p=byName(n);const B=p&&p._bh;return p&&{av:avail(p),gen:!!(B&&B.gen),busy:B&&B.busy,ov:!!p.override,st:p.state,carry:!!p.carry,hold:!!p.holding,still:B&&B.stillT,brk:B&&B.brk,cur:p.cur}},PAIRS,STAFF,RES,mind,everyone,remember,saveGet,saveSet,
 force(kind,when){const P=Object.values(PAIRS).find(p=>kind==='confess'?p.st===1:kind==='reunion'?p.st===-2:p.st>=2);if(!P)return null;if(kind==='confess')P.aff=Math.max(P.aff,.62);if(kind==='wed'){P.wed={ann:G.day,inv:G.day,date:G.day+1};return P.a.name+'·'+P.b.name}P.plan=kind;P.planAt=when||'brk';return P.a.name+'·'+P.b.name},
 select(n){SEL=byName(n)||null;cardT=0;renderCard();return !!SEL},
 state:()=>({pairs:Object.values(PAIRS).filter(p=>p.st!==0).map(p=>p.a.name+'·'+p.b.name+':'+p.st+':'+p.aff.toFixed(2)+(p.plan?':'+p.plan:'')),staff:STAFF.map(s=>s.role+(s.root.visible?'@'+s.root.position.x.toFixed(1)+','+s.root.position.z.toFixed(1):'-')+(s._L&&s._L.g?':'+s._L.g.k:'')),lunch:everyone().filter(w=>w._lunchSt).map(w=>w.name+':'+w._lunchSt),res:[...RES.keys()].join(' '),
  minds:everyone().map(p=>{const m=mind(p);return p.name+' '+(m.mood|0)+'/'+(m.stress|0)})})};
S.LIFE=window.__life;
}
})();
