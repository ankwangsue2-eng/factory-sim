// 층 보기(floorview.js) — 여러 층 건물 공용. welfare.js 앞에 불러옴. 2026-12-10 welfare.js에서 떼어 냄.
// 쓰는 법: FLOORVIEW.register({id,name,rect:[x0,z0,x1,z1],near:m,floors:['1층',..],apply(k|null),floorOf(person)→층|-1, behind:[x0,z0,x1,z1]?, minZoom?, cols?(버튼 여러 줄 — 층이 많을 때), ready?(k)→false면 버튼 흐리게}) — cols 건물은 이름표를 누르면 버튼 판이 펼쳐지고, 층을 고르면 접혀서 고른 층 버튼만 남음(2026-12-11)
//  - 카메라 중심이 rect+near 안에 오면 오른쪽에 층 버튼. 고른 층 k(안 누르면 null = '전체').
//  - 약속(광수 2026-12-10): apply(null) = 전체 모습이되 **지붕은 안 보임**(1공장·사무동처럼 맨 위층 안이 보임). apply(k) = k층보다 위는 완전히 숨김, k층 윗벽(1.2 m 위)은 잘라 냄(2026-12-10 C_patch8 — 반투명으로 겹쳐 뿌옇던 것).
//  - 사람: 고른 층보다 위층에 있으면 안 그림(재질 visible=false, 몸은 시뮬에 그대로). 매 프레임 step은 이 파일이 부름.
(function(){const S=window.SIM;if(!S)return;
// R19.7 • One decision for basement shops, kiosks, floor plans & theatre counters.
// Angles are measured downward from the horizon. 1.2 m cut mode can also
// be pinned for inspections via ?lowWalls=1. The floor inlay is never masked.
globalThis.ANSsign197=(()=>{
 const cache=new WeakMap(),show={value:1}
 const state={show,low:new URLSearchParams(location.search).get('lowWalls')==='1',current:null}
 const sideOf=a=>Number.isFinite(a)?globalThis.FLOORVIEW.wallGroup(-Math.sin(a),-Math.cos(a)):0
 const D=Math.PI/180
 function pick(group){
  let record=cache.get(group)
  if(record)return record
  record={list:[],on:null,above:null,coded:0}
  group.traverse(o=>{
   if(o.userData.wallSign197)record.list.push([o,sideOf(o.userData.signYaw197)])
   if(o.geometry?.attributes.fvw){
    const a=o.geometry.attributes.fvw.array
    for(let i=0;i<a.length;i++)if(a[i]>=21&&a[i]<=25){record.coded++;break}
   }
  })
  cache.set(group,record)
  return record
 }
 function apply(scene,tilt,W,cut,settle=false,more=null){
  const s=pick(scene),inside=!cut
  const high=Math.abs(tilt)>(settle||s.above==null?50:s.above?48:52)*D
  const low=state.low||cut&&(W?.isFar||Math.abs(tilt)>=42*D&&W?.front?.length>0)
  const on=!high&&!low
  let diff=s.on!==on||show.value!==+on,visible=0
  show.value=+on
  s.on=on;s.above=high
  const applyGroup=(entry)=>{
   for(const [o,side]of entry.list){
    const keep=on&&(inside||side===0||!W||W.cur[side-1]>=.999)
    if(o.visible!==keep){o.visible=keep;diff=true}
    if(keep)visible++
   }
  }
  applyGroup(s)
  const other=more?pick(more):null
  if(other)applyGroup(other)
  state.current={on,high,low:!!low,cut,tilt,visible,objects:s.list.length+(other?.list.length||0),packed:s.coded,heights:W?.cur?.slice(0,4)}
  return diff
 }
 return Object.assign(state,{sideOf,apply})
})()

const FLOORVIEW=window.FLOORVIEW=(function(){const B_=[];let act=null,sel=null,el=null;
 const css=document.createElement('style');css.textContent='.fv{position:fixed;right:10px;top:168px;display:none;flex-direction:column;gap:6px;z-index:3}.fv button{min-width:52px}.fv .fvn{font-size:11px;opacity:.75;text-align:center;background:#0d1116aa;border-radius:6px;padding:2px 4px}.fv.fvg{grid-template-columns:repeat(var(--fvc),auto);gap:4px}.fv.fvg .fvn{grid-column:1/-1;font-size:12px;opacity:.95;padding:6px 8px;cursor:pointer;background:#2a3038ee;border:1px solid #ffffff33}.fv.fold{grid-template-columns:auto}.fv.fold button:not(.on){display:none}.fv.fvg{top:120px}.fv.fvg button{min-width:40px;min-height:26px;font-size:11px;padding:0 3px;border-radius:6px}.fv button:disabled{opacity:.3}.fv .fvout{min-height:44px;font-size:15px;font-weight:800;background:#c62828ee;border-color:#ff8a80;color:#fff;grid-column:1/-1}.fv.fold button.fvout{display:block}';document.head.appendChild(css);
 function ui(b){if(!el){el=document.createElement('div');el.className='fv';document.body.appendChild(el)}el.innerHTML='';el.classList.toggle('fvg',!!b.cols);el.style.setProperty('--fvc',b.cols||1);const nm=document.createElement('div');nm.className='fvn';el.appendChild(nm);const head=()=>{nm.textContent=b.cols?b.name+(b._open?' ▴ 접기':' ▾ 층 고르기'):b.name;el.classList.toggle('fold',!!b.cols&&!b._open)};if(b.cols){nm.onclick=e=>{e.stopPropagation();b._open=!b._open;head()}}head();b._head=head;
  for(let k=b.floors.length-1;k>=0;k--){const bt=document.createElement('button');bt.textContent=b.floors[k];bt.dataset.k=k;bt.onclick=e=>{e.stopPropagation();sel=sel===k?null:k;if(b.cols){b._open=false;head()}mark()};/* 층 많은 건물: 고르면 판을 접어 고른 층만 남김(화면 덜 가림) */if(b.ready&&!b.ready(k)){bt.disabled=true;bt.title='준비 중'}el.appendChild(bt)}
  /* '밖으로' 큰 버튼(층을 고른 동안만): 누르면 층 보기 끝 — 그 전까지는 줌·끌기·돌려도 층 보기 유지(광수 2026-12-11) */const ob=document.createElement('button');ob.className='fvout';ob.textContent='밖으로 ✕';ob.onclick=e=>{e.stopPropagation();sel=null;if(b.cols){b._open=false;head()}mark()};el.insertBefore(ob,el.firstChild);mark()}
 function mark(){if(!el)return;el.querySelectorAll('button[data-k]').forEach(bt=>bt.classList.toggle('on',+bt.dataset.k===sel));const ob=el.querySelector('.fvout');if(ob)ob.style.display=sel!=null?'':'none'}
 /* 고른 층보다 위층 사람: 안 그림(재질 visible=false) — 0.05로 남기면 위층 사람이 아래층 위에 떠 보였음(C_patch8). 몸은 시뮬에 그대로(root.visible 안 건드림) */
 const GH=new Map();function ghostMat(m){let g=GH.get(m);if(!g){g=m.clone();g.visible=false;GH.set(m,g)}return g}
 function ghost(o,on){if(!on&&!o._fvG)return;if(on&&o._fvG&&(o._fvN=(o._fvN||0)+1)%15)return;/* 흐린 사람도 15번에 한 번은 다시 훑음 — 나중에 붙은 안전모·손에 든 물건까지 흐리게(몸 없는 안전모만 떠 보이던 문제) */o._fvG=on;o.root.traverse(c=>{if(!c.isMesh)return;if(on){if(!c.userData._fvM){c.userData._fvM=c.material;c.material=Array.isArray(c.material)?c.material.map(ghostMat):ghostMat(c.material)}}else if(c.userData._fvM){c.material=c.userData._fvM;c.userData._fvM=null}})}
 function step(ctl,cam,ppl){let best=null;
  /* 층을 골랐으면 그 건물에 묶음: 다른 건물로 안 넘어가고, 화면 가운데는 건물(+2 m) 안, 줌 아웃은 층 전체가 보이는 만큼(minZoom)까지 */
  if(act&&sel!=null&&ctl){const r=act.rect,t=ctl.target,m=2;const nx=Math.max(r[0]-m,Math.min(r[2]+m,t.x)),nz=Math.max(r[1]-m,Math.min(r[3]+m,t.z));if(nx!==t.x||nz!==t.z){cam.position.x+=nx-t.x;cam.position.z+=nz-t.z;t.x=nx;t.z=nz}
   const zmin=act.lockZoom||act.minZoom||.9;if(cam&&cam.zoom<zmin){cam.zoom=zmin;cam.updateProjectionMatrix()}best=act}
  else if(ctl){const t=ctl.target;for(const b of B_){const r=b.rect,m=b.near||8;const dx=Math.max(r[0]-t.x,0,t.x-r[2]),dz=Math.max(r[1]-t.z,0,t.z-r[3]);if(dx*dx+dz*dz<m*m&&(!cam||cam.zoom>=(b.minZoom||.9))){best=b;break}}}
  if(best!==act){act=best;sel=null;if(act)ui(act);if(el)el.style.display=act?(act.cols?'grid':'flex'):'none'}
  for(const b of B_){let k=b===act?sel:null;if(k==null&&b.behind&&ctl){const t=ctl.target,r=b.behind;if(t.x>r[0]&&t.x<r[2]&&t.z>r[1]&&t.z<r[3])k=0}b.k=k;b.apply(k);if(b._fvw&&k!=null)wallStep(b,cam,ctl)
   for(const o of ppl){const f=b.floorOf(o);const dim=k!=null&&f>k;if(dim||o._fvG&&o._fvB===b){o._fvB=b;ghost(o,dim)}}}}
 /* 나침반(광수 2026-12-11): 층을 고른 동안 누르면 공장 처음 화면과 같은 각도로 그 건물 가운데를 봄 — 전에는 공장 쪽 처음 자리로 가다가 건물 범위에 걸려 옆 가장자리에서 멈췄음 */
 function home(ctl,cam,H){if(!act||sel==null||!ctl||!cam)return false;const r=act.rect;const cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2;ctl.target.set(cx,0,cz);cam.position.set(cx+H.p.x-H.t.x,H.p.y-H.t.y,cz+H.p.z-H.t.z);cam.zoom=act.homeZoom||act.lockZoom||act.minZoom||.9;cam.updateProjectionMatrix();return true}
 /* ---------- 벽 보기 '심즈식'(2026-12-11, 광수 OK 16:55 · 부장 조언 docs/dept/회의/벽보기/) ----------
  카메라 쪽(앞쪽) 벽 묶음만 낮게(y0 = 1.2 m에서 자름), 뒤쪽 벽은 제 높이. 벽은 바깥 법선 4방위 묶음(g 1 = +x, 2 = +z, 3 = −x, 4 = −z; 둥근 벽은 가까운 방위).
  방식: 재질 셰이더에 꼭짓점 값 fvw와 높이 값(방위 4 + 층 가운데에서 본 쪽 8)만 넘김 → 그리기 수 +0, 삼각형 그대로.
   fvw: 0 = 상관없음 · 1~4 = 바깥 둘레 벽(방위 g) · 5~8 = 그 벽에 붙은 표지 · 16 + 4·k + (g−1) = 안쪽 칸막이(k = 층 가운데에서 본 그 벽 쪽 8칸) · +32 = 그 칸막이에 붙은 표지.
   벽: y0보다 높은 꼭짓점을 y0 + (y − y0)·s 로(s 1 = 제 높이, 0 = y0). 안쪽 칸막이는 s = min(방위, 쪽) — 카메라 쪽 절반(±1칸)에 있으면 통째로 낮춤. 붙은 표지: 같이 눌리고 s < 0.5면 안 그림.
  쓰는 법: (1) 건물이 벽을 만들 때 FLOORVIEW.wallTag(A, ranges, walls, y0)로 꼭짓점 값을 만들어 geometry에 'fvw' 속성으로 넣음
           (2) FLOORVIEW.walls(building, {mats:[재질…], y0:1.2, far:줌}) — 재질에 셰이더 고리 + 층 고른 동안 카메라 방위로 높이 바꿈.
  방위는 45° 칸(8칸) + ±10° 여유(화면 돌릴 때 깜빡임 없게), 바뀔 때만 앞쪽 묶음을 다시 정하고 높이는 0.2초에 걸쳐 바뀜. 줌 < far(층 전체 윤곽)면 모두 낮춤. */
 const wallGroup=(nx,nz)=>((Math.round(Math.atan2(nz,nx)/(Math.PI/2))%4)+4)%4+1;
 /* 벽 값: 둘레 벽 = g, 안쪽 칸막이 = 16 + 4·k + g − 1(k = 층 가운데 c에서 벽 가운데 쪽 방위 8칸) */const wallCode=(nx,nz,inner,x,z,c)=>{const g=wallGroup(nx,nz);if(!inner)return g;const k=((Math.round(Math.atan2(z-c[1],x-c[0])/(Math.PI/4))%8)+8)%8;return 16+4*k+g-1};const wallAtt=v=>v<16?v+4:v+32;
 /* 꼭짓점 값 만들기: A = {이름:{p:[…]}} 모으개, ranges = [[모으개 이름, 첫 꼭짓점, 끝 꼭짓점, 벽 값]](벽 자체), walls = [{x,z,dx,dz,L,t,v(벽 값),h,ya?(이 높이 위만 — 문 자리)}](붙은 표지 찾기용).
    붙은 표지 = 세 꼭짓점이 모두 y0 위 + 벽 면에서 0.15 m 안 + 벽 길이 안(벽 꼭대기 +0.8 m까지) 삼각형. 각 모으개에 .w(Float32Array) 붙임 */
 function wallTag(A,ranges,walls,y0,names){const H=new Map(),C=1.5,key=(i,j)=>i*65536+j;
  walls.forEach((w,wi)=>{const r=w.L/2+.3,ex=Math.abs(w.dx)*r+Math.abs(w.dz)*(w.t/2+.3),ez=Math.abs(w.dz)*r+Math.abs(w.dx)*(w.t/2+.3);for(let i=Math.floor((w.x-ex)/C);i<=Math.floor((w.x+ex)/C);i++)for(let j=Math.floor((w.z-ez)/C);j<=Math.floor((w.z+ez)/C);j++){const k=key(i,j);(H.get(k)||H.set(k,[]).get(k)).push(wi)}});
  for(const [nm,i0,i1,g] of ranges){const a=A[nm];if(!a)continue;const w=a.w||(a.w=new Float32Array(a.p.length/3));w.fill(g,i0,i1)}
  let n=0;for(const nm of names||Object.keys(A)){const a=A[nm];if(!a||!a.p||!a.p.length)continue;const P=a.p,nv=P.length/3;const w=a.w||(a.w=new Float32Array(nv));
   for(let v=0;v+2<nv;v+=3){if(w[v]||w[v+1]||w[v+2])continue;const y1=P[v*3+1],y2=P[v*3+4],y3=P[v*3+7];if(y1<=y0+.01||y2<=y0+.01||y3<=y0+.01)continue;
    const cx=(P[v*3]+P[v*3+3]+P[v*3+6])/3,cz=(P[v*3+2]+P[v*3+5]+P[v*3+8])/3,ym=Math.min(y1,y2,y3);const l=H.get(key(Math.floor(cx/C),Math.floor(cz/C)));if(!l)continue;
    for(const wi of l){const q=walls[wi],ox=cx-q.x,oz=cz-q.z,u=ox*q.dx+oz*q.dz,s=-ox*q.dz+oz*q.dx;if(Math.abs(u)<=q.L/2+.05&&Math.abs(s)<=q.t/2+.15&&ym<q.h+.8&&ym>(q.ya||0)){w[v]=w[v+1]=w[v+2]=wallAtt(q.v);n++;break}}}}
  return n}
 /* 점 하나(글씨판 등)가 어느 벽에 붙었나: 4+g 또는 0 */
 function wallAt(walls,x,y,z,y0){if(!walls||y<=y0+.01)return 0;for(const q of walls){const ox=x-q.x,oz=z-q.z,u=ox*q.dx+oz*q.dz,s=-ox*q.dz+oz*q.dx;if(Math.abs(u)<=q.L/2+.05&&Math.abs(s)<=q.t/2+.15&&y<q.h+.8&&y>(q.ya||0))return wallAtt(q.v)}return 0}
 function wallPatch(m,U){if(!m||m.userData.fvw)return;m.userData.fvw=1;m.defaultAttributeValues=Object.assign({},m.defaultAttributeValues,{fvw:[0]});/* 속성 없는 그리기(인스턴스·다른 층)는 0 = 그대로 */
  const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);sh.uniforms.fvS=U.fvS;sh.uniforms.fvK0=U.fvK0;sh.uniforms.fvK1=U.fvK1;sh.uniforms.fvY=U.fvY;
   sh.vertexShader='attribute float fvw;\nuniform vec4 fvS,fvK0,fvK1;\nuniform float fvY;\nvarying float fvH;\nfloat fvP(vec4 a,float k){return k<.5?a.x:k<1.5?a.y:k<2.5?a.z:a.w;}\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tfvH=0.;if(fvw>.5){float fv=fvw,fa=0.,fs=1.;if(fv<15.5){if(fv>4.5){fa=1.;fv-=4.;}fs=fvP(fvS,fv-1.);}else{fv-=16.;if(fv>31.5){fa=1.;fv-=32.;}float fk=floor(fv/4.+.01);fs=min(fvP(fvS,fv-fk*4.),fk<3.5?fvP(fvK0,fk):fvP(fvK1,fk-4.));}if(fa<.5&&transformed.y>fvY)transformed.y=fvY+(transformed.y-fvY)*fs;if(fa>.5&&fs<.5)fvH=1.;}');
   sh.fragmentShader='varying float fvH;\n'+sh.fragmentShader.replace('void main() {','void main() {\n\tif(fvH>.5)discard;')};
  const pk=m.customProgramCacheKey;m.customProgramCacheKey=function(){return(pk?pk.call(this):'')+'|fvw'};m.needsUpdate=true}
 function walls(b,o){const T=S.THREE||window.THREE;let W=b._fvw;if(!W){W=b._fvw={U:{fvS:{value:new T.Vector4(1,1,1,1)},fvK0:{value:new T.Vector4(1,1,1,1)},fvK1:{value:new T.Vector4(1,1,1,1)},fvY:{value:o.y0!=null?o.y0:1.2}},y0:o.y0!=null?o.y0:1.2,far:o.far||0,q:null,isFar:false,tgt:Array(12).fill(1),cur:Array(12).fill(1),t:0,front:[],changes:0}}
  for(const m of o.mats||[])wallPatch(m,W.U);return W}
 const PI4=Math.PI/4;
 function wallStep(b,cam,ctl){const W=b._fvw;if(!W||!cam||!ctl)return;const now=performance.now(),dt=Math.min(.1,W.t?(now-W.t)/1000:0);W.t=now;
  const a=Math.atan2(cam.position.z-ctl.target.z,cam.position.x-ctl.target.x);
  if(W.q==null||Math.abs(Math.atan2(Math.sin(a-W.q*PI4),Math.cos(a-W.q*PI4)))>PI4/2+10*Math.PI/180){W.q=((Math.round(a/PI4)%8)+8)%8;const ac=W.q*PI4;W.front=[];for(let k=0;k<4;k++){const f=Math.cos(ac-k*Math.PI/2)>.5;W.tgt[k]=f?0:1;if(f)W.front.push(k+1)}for(let k=0;k<8;k++){const d=Math.abs(((k-W.q)%8+12)%8-4);W.tgt[4+k]=d<=1?0:1}/* 안쪽 칸막이: 카메라 쪽 ±1칸(135°)은 통째로 낮춤 */W.changes++}
  if(globalThis.ANSsign197.low)W.isFar=true;else if(W.far){if(cam.zoom<W.far-.03)W.isFar=true;else if(cam.zoom>W.far+.03)W.isFar=false}
  const v=W.U.fvS.value,st=dt/.2;for(let k=0;k<12;k++){const t=W.isFar?0:W.tgt[k],c=W.cur[k];W.cur[k]=t>c?Math.min(t,c+st):Math.max(t,c-st)}const C=W.cur;v.set(C[0],C[1],C[2],C[3]);W.U.fvK0.value.set(C[4],C[5],C[6],C[7]);W.U.fvK1.value.set(C[8],C[9],C[10],C[11])}
 return{register(b){B_.push(b);return b},step,home,get active(){return act},get sel(){return sel},set sel(v){sel=v;mark()},list:B_,ghost,walls,wallTag,wallAt,wallGroup,wallCode,wallStep}})();

const PPL=[];function people(){PPL.length=0;for(const a of [S.W,S.extras,S.OFF,window.FAC&&FAC.people])if(a)for(const o of a)if(o&&o.root&&o.root.visible&&o.root.parent===S.scene)PPL.push(o);return PPL}
{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);try{if(FLOORVIEW.list.length)FLOORVIEW.step(S.ctl,S.cam,people())}catch(e){if(!sc._fvE){sc._fvE=1;console.warn('floorview',e)}}}}
})();
