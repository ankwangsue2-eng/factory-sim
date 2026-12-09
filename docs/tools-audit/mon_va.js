// 차량 겹침 감사(audit): 모든 차량의 회전 상자(OBB)를 매 프레임 재서
//  1) 차↔차 겹침  2) 차↔정적 장애물 사각형(S.OB+FAC.obstacles, crowd가 쓰는 목록)  3) 차↔차단기 팔(내려가 있을 때)  4) 사람↔차(몸 0.15m 포함)
// 시간은 G.dt(시뮬 초)로 누적. 결과: 종류별 합계 + 상위 사례(위치·시각)
()=>{const S=SIM,G=S.G,THREE=S.THREE;window.__BURST=6;window.__STEP=50;window.__noAcc=!window.__ACC;S.setSpeed(12);
const M=window.__MON={vv:{},vs:{},vb:{},pv:{},pvB:{},tot:{vv:0,vs:0,vb:0,pv:0,pvB:0},ev:[],days:{},frames:0};
const SH=.06;// 닿기만 하는 건 빼려고 상자를 이만큼 줄임
const BOX=new WeakMap();
function vis(o){for(;o;o=o.parent){if(!o.visible)return false;if(o===S.scene)return true}return false}
function lbox(o){const inv=new THREE.Matrix4();o.updateMatrixWorld(true);inv.copy(o.matrixWorld).invert();const b=new THREE.Box3(),tb=new THREE.Box3(),m=new THREE.Matrix4();let any=false;
 o.traverse(c=>{if(!c.isMesh||c.isSkinnedMesh||!c.geometry||c.isSprite)return;for(let q=c;q&&q!==o;q=q.parent){if(!q.visible)return;if(q.userData&&q.userData.__person)return}if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();m.multiplyMatrices(inv,c.matrixWorld);tb.copy(c.geometry.boundingBox).applyMatrix4(m);if(tb.max.y<.15||tb.min.y>3.2)return;b.union(tb);any=true});
 if(!any)return null;const s=o.scale;return {x0:b.min.x*s.x,x1:b.max.x*s.x,z0:b.min.z*s.z,z1:b.max.z*s.z,h:b.max.y*s.y}}
function list(){const L=[];const seen=new Set();const add=(o,n,k)=>{if(!o||!o.isObject3D||seen.has(o))return;seen.add(o);L.push({o,n,k})};
 add(S.fk,'지게차','fk');add(S.truck,'트럭(용차/2호차)','truck');add(S.bus,'통근버스','bus');add(S.amb,'구급차','emv');add(S.pol,'경찰차','emv');add(S.insp,'감독관차','emv');
 (S.PARKED||[]).forEach((o,i)=>add(o,'주차차'+i,'parked'));if(S.FIRE&&S.FIRE.truck)add(S.FIRE.truck,'소방차','emv');
 (S.MOVERS||[]).forEach(o=>add(o,'출동:'+(o.name||o.userData.label||'?'),'emv'));(S.SITE_VEHICLES||[]).forEach(o=>add(o,'현장:'+(o.name||o.userData.label||'?'),'site'));
 const C=window.COMMUTE;if(C){C.cars.forEach(c=>add(c.g,'출퇴근차','car'));C.bikes.forEach(b=>{if(!b.docked)add(b.g,'자전거','bike')})}
 if(S.VEH&&S.VEH.rigs)for(const r of S.VEH.rigs){let o=r.s;while(o&&o.parent&&o.parent!==S.scene)o=o.parent;if(o&&o.parent===S.scene)add(o,'기타차:'+(o.name||'?'),'other')}
 return L}
let LST=[],lt=-9;
function obb(v){const o=v.o;let b=BOX.get(o);if(!b||v.k==='fk'&&(G.simT-b.t>3)||!b.ok){const nb=lbox(o);if(!nb)return null;b=nb;b.t=G.simT;b.ok=vis(o);BOX.set(o,b)}
 const c=Math.cos(o.rotation.y),s=Math.sin(o.rotation.y),px=o.position.x,pz=o.position.z;const W=(lx,lz)=>[px+lx*c+lz*s,pz-lx*s+lz*c];
 const x0=b.x0+SH,x1=b.x1-SH,z0=b.z0+SH,z1=b.z1-SH;return {P:[W(x0,z0),W(x1,z0),W(x1,z1),W(x0,z1)],c,s,px,pz,b,r:Math.hypot(Math.max(-b.x0,b.x1),Math.max(-b.z0,b.z1))}}
function proj(P,a,b){let n=1e9,x=-1e9;for(const p of P){const v=p[0]*a+p[1]*b;if(v<n)n=v;if(v>x)x=v}return [n,x]}
function sat(A,B){for(const C of [A,B])for(let i=0;i<2;i++){const dx=C[i+1][0]-C[i][0],dz=C[i+1][1]-C[i][1];const a=-dz,b=dx;const [n1,x1]=proj(A,a,b),[n2,x2]=proj(B,a,b);if(x1<n2||x2<n1)return false}return true}
function rq(r){return [[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]}
function inside(Q,x,z,m){const lx=(x-Q.px)*Q.c-(z-Q.pz)*Q.s,lz=(x-Q.px)*Q.s+(z-Q.pz)*Q.c,b=Q.b;return lx>b.x0-m&&lx<b.x1+m&&lz>b.z0-m&&lz<b.z1+m}
const hm=()=>Math.floor(G.t/60)+':'+String(Math.floor(G.t%60)).padStart(2,'0');
M.dT={};function accT(cat,type,dt){const d=M.dT[G.day]||(M.dT[G.day]={});const k=cat+'|'+type;d[k]=+((d[k]||0)+dt).toFixed(2)}
function acc(T,key,dt,info){let e=T[key];if(!e){e=T[key]={sec:0,n:0,first:G.day+' '+hm(),pos:info,last:-9};}if(G.simT-e.last>1.5)e.n++;e.last=G.simT;e.sec+=dt}
function day(){return M.days[G.day]||(M.days[G.day]={vv:0,vs:0,vb:0,pv:0,pvB:0})}
const LAST=new WeakMap();
function people(){const out=[];const set=new Set();const add=a=>{if(a)for(const p of a)if(p&&p.root&&!set.has(p)){set.add(p);out.push(p)}};add(S.W);add(S.extras);add(S.OFF);add(S.medics);add(S.FFS);add(S.officials);add(window.FAC&&FAC.people);if(window.CROWD&&CROWD.list)add(CROWD.list());return out}
function pvis(p){const r=p.root;if(!r.visible||r.parent!==S.scene)return false;if(p.g&&!p.g.visible)return false;if(p._hid||p.dead||p.cur==='Death'||p.state==='down'||p.state==='falling')return false;if(r.position.y>.6||r.position.y<-5)return false;return true}
function boardingP(p,Q,v){const t=p._wTo;if(t&&inside(Q,t.x,t.z,1.0)){const q=p.root.position;if(Math.hypot(q.x-t.x,q.z-t.z)<2.5)return true}if(window.CROWD&&p._vEx&&p._vEx.o===v.o)return true;return false}
function bars(){const out=[];if(S.SITE&&S.SITE.barriers)for(const b of S.SITE.barriers)out.push({name:'정문차단기:'+b.name,z:46.5,x0:b.x0,x1:b.x1,px:b.px,ang:b.ang,y0:1.0});
 const C=window.COMMUTE;if(C&&C.BARS)for(const b of C.BARS)out.push({name:'주차장차단기:'+b.name,z:41.0,x0:b.x0,x1:b.x1,px:b.g.position.x,ang:b.ang,y0:.88});return out}
const f=()=>{requestAnimationFrame(f);const dt=G.dt||0;if(dt<=0||!(window.FAC&&FAC.navReady))return;M.frames++;
 {const B=S.BUS,b=S.bus;if(B&&b){const k=B.state+'|'+(b.visible?1:0)+'|'+((b.userData._rxW||0)>2?'H':'');if(k!==M._bk){M._bk=k;(M.bus=M.bus||[]).push(G.day+' '+hm()+' '+k+' @'+b.position.x.toFixed(1)+','+b.position.z.toFixed(1)+(b.userData._rxWo?' by '+(b.userData._rxWo.name||'?'):''));if(M.bus.length>300)M.bus.shift()}}}
 if(G.simT-lt>1||lt>G.simT){lt=G.simT;LST=list()}
 const D=day();const V=[];
 for(const v of LST){if(!vis(v.o)||v.o.position.y>1)continue;const Q=obb(v);if(!Q)continue;const p=v.o.position;let L=LAST.get(v.o);if(!L){L={x:p.x,z:p.z,mt:-9};LAST.set(v.o,L)}const mv=Math.hypot(p.x-L.x,p.z-L.z);if(mv>1e-3&&mv<6)L.mt=G.simT;L.x=p.x;L.z=p.z;v.Q=Q;v.mov=G.simT-L.mt<1.0;V.push(v)}
 // 1) 차↔차
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i],b=V[j];if(!a.mov&&!b.mov&&!(a.k==='car'||b.k==='car'))continue;const dx=a.Q.px-b.Q.px,dz=a.Q.pz-b.Q.pz;if(dx*dx+dz*dz>(a.Q.r+b.Q.r)**2)continue;
  if(!sat(a.Q.P,b.Q.P))continue;const k=[a.n,b.n].sort().join(' × ');const key=k+' @'+Math.round((a.Q.px+b.Q.px)/2)+','+Math.round((a.Q.pz+b.Q.pz)/2);accT('vv',k,dt);acc(M.vv,key,dt,[+a.Q.px.toFixed(1),+a.Q.pz.toFixed(1),+b.Q.px.toFixed(1),+b.Q.pz.toFixed(1)]);M.tot.vv+=dt;D.vv+=dt}
 // 2) 차↔정적 사각형
 const RS=window.CROWD&&CROWD.rects?CROWD.rects():[];
 for(const v of V){const Q=v.Q;let hit=null;for(const r of RS){if(r[2]<Q.px-Q.r||r[0]>Q.px+Q.r||r[3]<Q.pz-Q.r||r[1]>Q.pz+Q.r)continue;if((r[2]-r[0])<.02||(r[3]-r[1])<.02)continue;if(sat(Q.P,rq(r))){hit=r;break}}
  if(hit){const key=v.n+(v.mov?' (주행)':' (정차)')+' ⟂ ['+hit.map(x=>+x.toFixed(1)).join(',')+']';accT('vs',v.n.replace(/\d+/g,'')+(v.mov?' 주행':' 정차'),dt);acc(M.vs,key,dt,[+Q.px.toFixed(1),+Q.pz.toFixed(1),+v.o.rotation.y.toFixed(2)]);M.tot.vs+=dt;D.vs+=dt}}
 // 3) 차↔차단기 팔(팔 높이가 차 높이보다 낮은 곳을 차체가 덮음)
 for(const b of bars()){if(b.ang>1.25)continue;for(const v of V){if(v.k==='bike')continue;const Q=v.Q;if(Math.abs(Q.pz-b.z)>Q.r)continue;
   // 팔 선(z=b.z) 위 x0..x1을 0.25m 간격으로
   let hit=false;const Lh=(b.x1-b.x0)*Math.cos(b.ang),dir=Math.abs(b.x0-b.px)<Math.abs(b.x1-b.px)?1:-1;for(let d=.2;d<=Lh;d+=.25){const x=b.px+dir*d;const hy=b.y0+d*Math.tan(b.ang);if(hy>Math.min(2.0,Q.b.h))continue;if(inside(Q,x,b.z,-SH)){hit=true;break}}
   if(hit){const key=v.n+' ⟂ '+b.name;accT('vb',v.n+' ⟂ '+b.name,dt);acc(M.vb,key,dt,[+Q.px.toFixed(1),+Q.pz.toFixed(1),+b.ang.toFixed(2)]);M.tot.vb+=dt;D.vb+=dt}}}
 // 4) 사람↔차(몸 반지름 0.15m 포함 — 중심이 상자+0.15 안이면 몸이 차체에 박힘)
 const P=people().filter(pvis);
 for(const p of P){const q=p.root.position;for(const v of V){const Q=v.Q;if(Math.abs(q.x-Q.px)>Q.r+.5||Math.abs(q.z-Q.pz)>Q.r+.5)continue;if(v.k==='fk'&&p.role==='지게차 운전')continue;if(v.k==='bike'){if(p._cmRider)continue;const C=window.COMMUTE;const bk=C&&C.bikes.find(b=>b.g===v.o);if(bk&&(p===bk.w||p===bk.holder||p===bk.rider))continue}if(!inside(Q,q.x,q.z,.15))continue;
   const brd=boardingP(p,Q,v);const ex=window.CROWD&&CROWD.isExempt&&CROWD.isExempt(p);const key=(p.role||p.tpl||'?')+(ex?'[ex]':'')+' in '+v.n+(v.mov?' (주행)':' (정차)')+' @'+Math.round(Q.px)+','+Math.round(Q.pz);
   if(brd){acc(M.pvB,key,dt,[+q.x.toFixed(1),+q.z.toFixed(1)]);M.tot.pvB+=dt;D.pvB+=dt}else{accT('pv',v.n.replace(/:.*/,''),dt);acc(M.pv,key,dt,[+q.x.toFixed(1),+q.z.toFixed(1),p.cur||'',p.override?'ov':'',(p.__stk||'')]);M.tot.pv+=dt;D.pv+=dt}break}}};
f();
const top=(T,n)=>Object.entries(T).map(([k,e])=>[k,+e.sec.toFixed(1),e.n,e.first,e.pos]).sort((a,b)=>b[1]-a[1]).slice(0,n);
const byType=T=>{const o={};for(const [k,e] of Object.entries(T)){const t=k.replace(/ @.*$/,'').replace(/ ⟂ \[.*$/,' ⟂ 사각형').replace(/\d+/g,'');o[t]=+((o[t]||0)+e.sec).toFixed(1)}return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,30)};
M.status=()=>({day:G.day,t:hm(),vv:+M.tot.vv.toFixed(1),vs:+M.tot.vs.toFixed(1),vb:+M.tot.vb.toFixed(1),pv:+M.tot.pv.toFixed(1),pvB:+M.tot.pvB.toFixed(1)});
M.report=()=>({bus:M.bus,cst:window.ROADX&&ROADX.CST,tot:M.tot,days:M.days,frames:M.frames,vvType:byType(M.vv),vsType:byType(M.vs),vbType:byType(M.vb),pvType:byType(M.pv),pvBType:byType(M.pvB),vv:top(M.vv,80),vs:top(M.vs,50),dT:M.dT,vb:top(M.vb,15),pv:top(M.pv,30),pvB:top(M.pvB,15)});
}
