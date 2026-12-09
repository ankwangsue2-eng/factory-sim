// 사람 눌러서 보기(inspect.js) — 2026-12-10, 광수 폰에서 사람을 눌러도 아무것도 안 나와서 새로 만듦.
// - 톡(움직임 8px 미만 · 300ms 미만)만 '누름'으로 봄. 끌기(화면 돌리기·옮기기)·두 손가락은 무시.
// - 사람마다 발~머리 세로 막대(보이지 않는 판정 기둥)를 화면에 그려서 가장 가까운 사람을 고름. 폰은 손가락이라 판정 넓게(28px), 마우스는 16px.
//   (뼈대 모델을 직접 광선 검사하면 느리고 자주 빗나감 → 막대 판정이 빠르고 확실)
// - 복지관 층 보기로 위층을 흐리게 한 사람(_fvG)은 안 골라짐 → 고른 층 사람만 눌림.
// - 작은 카드: 이름 · 역할(색 칩, roles.js 표) · 지금 하는 일 · 있는 곳(건물·층) · [따라가기] [자세히] [✕]. 빈 곳 톡 → 닫기.
// - 고른 사람 발밑에 고리. 따라가기: 카메라가 그 사람을 계속 가운데에 둠(화면을 손으로 끌면 멈춤).
// - 기존 사람 카드(life.js 성격·욕구·관계)는 [자세히]로 엶.
(function(){
'use strict';
const boot=()=>{const S=window.SIM;if(!S||!S.W||!S.cam||!S.R||!S.scene||!S.THREE){setTimeout(boot,400);return}try{init(S)}catch(e){console.warn('inspect',e)}};boot();
function init(S){const THREE=S.THREE,G=S.G;const cv=S.R.domElement;
// ---------- 누가 사람인가 ----------
function people(){const set=new Set(),add=o=>{if(o&&o.root)set.add(o)};
 [S.W,S.OFF,S.extras,window.FAC&&FAC.people].forEach(a=>{if(a)a.forEach(add)});const g=S.SITE&&S.SITE.guard;if(g)add(g);return [...set]}
function shown(o){if(o.dead&&!o.root.visible)return false;let n=o.root;while(n){if(!n.visible)return false;if(n===S.scene)return true;n=n.parent}return false}
// ---------- 판정 ----------
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_w=new THREE.Vector3();
function toScr(v,r){v.project(S.cam);return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height,v.z]}
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;let t=L?((px-ax)*dx+(py-ay)*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
function pickAt(x,y,touch){const r=cv.getBoundingClientRect();let best=null,bs=1e9;
 for(const o of people()){if(!shown(o)||o._fvG)continue;o.root.getWorldPosition(_w);
  const lying=!!o.sleeping||Math.abs(o.root.rotation.x)>.6||Math.abs(o.root.rotation.z)>.6;
  _a.copy(_w);_a.y+=lying?.1:.15;_b.copy(_w);_b.y+=lying?.4:1.65;
  const A=toScr(_a,r),B=toScr(_b,r);if(A[2]>1||A[2]<-1)continue;
  const px=Math.hypot(B[0]-A[0],B[1]-A[1]),rad=Math.max(touch?28:16,px*.28);
  const d=lying?Math.hypot(x-(A[0]+B[0])/2,y-(A[1]+B[1])/2)*.8:segDist(x,y,A[0],A[1],B[0],B[1]);if(d>rad)continue;
  const s=d/rad+A[2]*.05;if(s<bs){bs=s;best=o}}return best}
// ---------- 하는 일 · 있는 곳 ----------
const ANIM={Walk:'걸어가는 중',Walk_Carry:'물건 들고 걷는 중',Run:'뛰어가는 중',SitDown:'앉아 있음',Sit:'앉아 있음',Idle:'서 있음',PickUp:'물건 집는 중',Interact:'손으로 작업 중',Punch:'두드리는 중',Wave:'손 흔드는 중',Death:'쓰러짐',Yes:'고개 끄덕임',No:'고개 저음'};
const PHW={'출근':'출근 시간','TBM':'아침 TBM','점심':'점심시간','퇴근':'퇴근 시간','밤':'밤'};
function where(o){const q=_w;o.root.getWorldPosition(q);const x=q.x,z=q.z,y=q.y;
 const WF=window.WELFARE;if(WF&&WF.rect){const r=WF.rect;if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]){const f=WF.view&&WF.view.floorOf?WF.view.floorOf(o):0;return '복지관 '+(f>=0?f+1:1)+'층'}}
 for(const A of AREAS)if(x>A[0]&&x<A[2]&&z>A[1]&&z<A[3]&&(A[5]==null||y>=A[5]))return typeof A[4]==='function'?A[4](q):A[4];
 return z>36?'정문 앞 마당·주차장':'공장 마당'}
// [x0,z0,x1,z1,이름, 최소 높이] — 위에서부터 먼저 맞는 것
const AREAS=[
 [-32.5,-22.5,32.5,22.5,'1공장 2층 작업발판',2.0],
 [-32.5,-22.5,32.5,22.5,'1공장 안'],
 [-31.2,23.0,-8.4,35.4,'출입동(1공장 휴게실·복도)'],
 [5.5,23.5,11.1,35.7,'정문 동쪽 방'],
 [5.0,39.0,11.0,45.0,'정문 경비실'],
 [32.5,-23,46,23,'동쪽 복지동(화장실·보건실)']];
const AWAY={home:'회사 밖(출근 전·퇴근 후)'};
function doing(o){if(o.dead)return '사망';if(o.absent>0)return '오늘 결근';if(o.sleeping)return '자는 중(야간 휴게)';
 const a=ANIM[o.cur]||(o.cur?'작업 중':'');const ph=S.PH?S.PH():'';let ctx='';
 if(o.carry||/Carry/.test(o.cur||''))ctx='물건 나르기';
 else if(ph==='작업'&&o.state==='work'&&!/Walk|Run|Sit/.test(o.cur||''))ctx=(o.role||'')+' 일';
 else if(PHW[ph]&&ph!=='작업')ctx=PHW[ph];
 if(o._patrol)ctx='현장 순회';if(o.override&&o.evtTxt)ctx=o.evtTxt;
 return ctx?a+' · '+ctx:a}
function roleColor(role){const R=window.ROLES&&ROLES.LOOK&&ROLES.LOOK[role];if(!R)return '#78909c';if(R.keep)return {'경비원':'#1d3557','조리원':'#eeeeee','영양사':'#eeeeee','청소원':'#81d4fa'}[role]||'#78909c';
 if(R.vest&&R.vest!=='#6b737d'&&R.vest!=='#1f2a44')return R.vest;return R.band||R.hat||'#78909c'}
// ---------- 카드 ----------
const css=document.createElement('style');css.textContent=`#icard{position:fixed;left:8px;top:110px;width:min(236px,62vw);background:rgba(255,255,255,.97);color:#1b1f24;border-radius:12px;padding:8px 10px 8px;display:none;font:12.5px/1.35 sans-serif;box-shadow:0 5px 18px rgba(0,0,0,.35);z-index:31;border-left:6px solid #78909c}
#icard .nm{font-size:16px;font-weight:700;margin-right:26px}#icard .chip{display:inline-flex;align-items:center;gap:5px;margin:3px 0 5px;padding:2px 8px 2px 4px;border-radius:10px;background:#eceff1;font-weight:600}
#icard .chip i{width:13px;height:13px;border-radius:50%;border:1px solid #0003;display:inline-block}#icard .r{margin:2px 0}#icard .r b{color:#546e7a;font-weight:600;margin-right:4px}
#icard .btns{display:flex;gap:6px;margin-top:6px}#icard button{flex:1;border:0;border-radius:8px;padding:7px 4px;font:600 12.5px sans-serif;background:#e3e8ee;color:#1b1f24}#icard button.on{background:#1d3557;color:#fff}
#icard .x{position:absolute;right:4px;top:2px;width:32px;height:32px;line-height:32px;text-align:center;color:#78909c;font-size:17px}`;document.head.appendChild(css);
const card=document.createElement('div');card.id='icard';document.body.appendChild(card);
const ring=new THREE.Mesh(new THREE.RingGeometry(.42,.56,32),new THREE.MeshBasicMaterial({color:'#ffeb3b',transparent:true,opacity:.95,depthTest:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.renderOrder=20;ring.visible=false;ring.frustumCulled=false;S.scene.add(ring);
let SEL=null,FOL=false,tR=0;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function render(){const o=SEL;if(!o){card.style.display='none';return}const col=roleColor(o.role);card.style.borderLeftColor=col;
 const d=shown(o)?doing(o):(o.dead?'사망':o.absent>0?'오늘 결근':AWAY[o.state]||'안 보이는 곳(건물 안·차 안)');
 card.innerHTML=`<span class="x" data-a="x">✕</span><div class="nm">${esc(o.name||'(이름 없음)')}</div><div class="chip"><i style="background:${col}"></i>${esc(o.role||'역할 없음')}</div>`+
  `<div class="r"><b>하는 일</b>${esc(d)}</div><div class="r"><b>있는 곳</b>${esc(shown(o)?where(o):'-')}</div>`+
  `<div class="btns"><button data-a="f" class="${FOL?'on':''}">${FOL?'따라가는 중':'따라가기'}</button>${window.LIFECARD&&window.LIFECARD.has(o)?'<button data-a="m">자세히</button>':''}</div>`;card.style.display='block'}
function select(o){SEL=o;FOL=false;tR=0;render()}
function close(){SEL=null;FOL=false;ring.visible=false;card.style.display='none'}
card.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;e.stopPropagation();const k=a.dataset.a;
 if(k==='x')close();else if(k==='f'){FOL=!FOL;render()}else if(k==='m'&&SEL){const o=SEL;close();window.LIFECARD.show(o)}});
// ---------- 톡 구분(끌기와 다름) ----------
const downs=new Map();let multi=false;
window.addEventListener('pointerdown',e=>{if(e.target!==cv){return}downs.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),mv:0});if(downs.size>1){multi=true;FOL=FOL&&false}},{capture:true,passive:true});
window.addEventListener('pointermove',e=>{const d=downs.get(e.pointerId);if(!d)return;d.mv=Math.max(d.mv,Math.hypot(e.clientX-d.x,e.clientY-d.y));if(d.mv>8&&FOL){FOL=false;render()}},{capture:true,passive:true});
const up=e=>{const d=downs.get(e.pointerId);if(!d)return;downs.delete(e.pointerId);const wasMulti=multi;if(!downs.size)multi=false;if(e.type==='pointercancel'||wasMulti)return;
 const dt=performance.now()-d.t,mv=Math.max(d.mv,Math.hypot(e.clientX-d.x,e.clientY-d.y));if(mv>=8||dt>=300)return;
 const el=document.elementFromPoint(e.clientX,e.clientY);if(el&&el!==cv)return;// 버튼·카드 위 톡은 그쪽 몫
 const o=pickAt(e.clientX,e.clientY,e.pointerType!=='mouse');if(o)select(o);else if(SEL)close()};
window.addEventListener('pointerup',up,{capture:true,passive:true});window.addEventListener('pointercancel',up,{capture:true,passive:true});
// ---------- 매 프레임: 고리·따라가기·카드 새로 고침 ----------
const _d=new THREE.Vector3();
function step(){if(!SEL)return;const vis=shown(SEL)&&!SEL._fvG;ring.visible=vis;if(vis){SEL.root.getWorldPosition(_w);ring.position.set(_w.x,_w.y+.06,_w.z);const s=1+.08*Math.sin(performance.now()/180);ring.scale.set(s,s,s)}
 if(FOL&&vis&&S.ctl){_d.set(_w.x,S.ctl.target.y,_w.z).sub(S.ctl.target);const k=.12;S.ctl.target.addScaledVector(_d,k);S.cam.position.addScaledVector(_d,k)}
 const now=performance.now();if(now-tR>500){tR=now;render()}}
{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);try{step()}catch(e){if(!sc._inE){sc._inE=1;console.warn('inspect',e)}}}}
window.INSPECT={pickAt,select,close,get sel(){return SEL},get follow(){return FOL},doing,where,people};
}
})();
