// 층 보기(floorview.js) — 여러 층 건물 공용. welfare.js 앞에 불러옴. 2026-12-10 welfare.js에서 떼어 냄.
// 쓰는 법: FLOORVIEW.register({id,name,rect:[x0,z0,x1,z1],near:m,floors:['1층',..],apply(k|null),floorOf(person)→층|-1, behind:[x0,z0,x1,z1]?, minZoom?, cols?(버튼 여러 줄 — 층이 많을 때), ready?(k)→false면 버튼 흐리게}) — cols 건물은 이름표를 누르면 버튼 판이 펼쳐지고, 층을 고르면 접혀서 고른 층 버튼만 남음(2026-12-11)
//  - 카메라 중심이 rect+near 안에 오면 오른쪽에 층 버튼. 고른 층 k(안 누르면 null = '전체').
//  - 약속(광수 2026-12-10): apply(null) = 전체 모습이되 **지붕은 안 보임**(1공장·사무동처럼 맨 위층 안이 보임). apply(k) = k층보다 위는 완전히 숨김, k층 윗벽(1.2 m 위)은 잘라 냄(2026-12-10 C_patch8 — 반투명으로 겹쳐 뿌옇던 것).
//  - 사람: 고른 층보다 위층에 있으면 안 그림(재질 visible=false, 몸은 시뮬에 그대로). 매 프레임 step은 이 파일이 부름.
(function(){const S=window.SIM;if(!S)return;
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
  for(const b of B_){let k=b===act?sel:null;if(k==null&&b.behind&&ctl){const t=ctl.target,r=b.behind;if(t.x>r[0]&&t.x<r[2]&&t.z>r[1]&&t.z<r[3])k=0}b.k=k;b.apply(k)
   for(const o of ppl){const f=b.floorOf(o);const dim=k!=null&&f>k;if(dim||o._fvG&&o._fvB===b){o._fvB=b;ghost(o,dim)}}}}
 /* 나침반(광수 2026-12-11): 층을 고른 동안 누르면 공장 처음 화면과 같은 각도로 그 건물 가운데를 봄 — 전에는 공장 쪽 처음 자리로 가다가 건물 범위에 걸려 옆 가장자리에서 멈췄음 */
 function home(ctl,cam,H){if(!act||sel==null||!ctl||!cam)return false;const r=act.rect;const cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2;ctl.target.set(cx,0,cz);cam.position.set(cx+H.p.x-H.t.x,H.p.y-H.t.y,cz+H.p.z-H.t.z);cam.zoom=act.homeZoom||act.lockZoom||act.minZoom||.9;cam.updateProjectionMatrix();return true}
 return{register(b){B_.push(b);return b},step,home,get active(){return act},get sel(){return sel},set sel(v){sel=v;mark()},list:B_,ghost}})();

const PPL=[];function people(){PPL.length=0;for(const a of [S.W,S.extras,S.OFF,window.FAC&&FAC.people])if(a)for(const o of a)if(o&&o.root&&o.root.visible&&o.root.parent===S.scene)PPL.push(o);return PPL}
{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);try{if(FLOORVIEW.list.length)FLOORVIEW.step(S.ctl,S.cam,people())}catch(e){if(!sc._fvE){sc._fvE=1;console.warn('floorview',e)}}}}
})();
