// ================= 지게차 주행 유닛 (2026-12 새로 만듦 — 예전 덧댄 주행 코드 전부 걷어냄) =================
// 다시 쓰는 부품: 동마다 자기 지게차·견인차를 ForkliftUnit({...})로 하나씩 만들면 됨(자기 구역 격자·주차 자리·보행자 검사 함수를 넘김).
// 원칙
//  1) 길 = 격자 길(지게차 전용 칸 + 일방통행) → 몇 개의 직선으로 줄임 → 모서리는 원호로 부드럽게(안 들어가면 그 자리 제자리 회전)
//  2) 따라가기 = 길 위를 거리(s)로만 전진 — 차 위치는 언제나 길 위(되먹임 조향 없음 → 흔들림·맴돌기·빙빙 돌기 원천 없음)
//  3) 고정 계산 간격 0.05초(H) — 1배속·4배속·12배속 모두 같은 궤적. 남은 시간은 다음 동작으로 넘김(프레임마다 한 번만 더함)
//  4) 화면 표시는 앞뒤 계산 결과 사이를 보간(1배속에서도 매끄럽게)
//  5) 기다릴 이유(비상정지·다른 동작이 운전 중·운전원 없음·정지 신호·앞 보행자·트럭 미도착·할 일 없음)가 없는데
//     게임 1분 넘게 진척이 없으면 감시자가 이유를 기록하고 복구(길 다시 찾기 → 1m 물러나 다시 → 작업 중단·팔레트 내려놓기)
(function(){
const H=.05;                                   // 고정 계산 간격(시뮬 초)
const RS=[2.6,2.2,1.8,1.4,1.05,.75];             // 모서리 원호 반지름 후보(큰 것부터)
const PIV=1.75;                                 // 이보다 크게 꺾이면(약 100°) 멈춰 제자리 회전
const ALAT=1.8,ACC=1.7,DEC=2.1,DEC_HARD=3.2,VMIN=.25;
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
class FkFail extends Error{constructor(m){super(m);this.fk=true}}
window.FkFail=FkFail;
window.ForkliftUnit=function(cfg){
 const {obj,carriage,F,G,V}=cfg;const now=cfg.now,log=cfg.log||(()=>{});
 const free0=cfg.freeAt;let AV=null;/* 오래 서 있는 사람 둘레(반지름 1.9m)를 잠깐 막힌 칸으로 보고 비켜 가는 길 */
 cfg={...cfg,freeAt:(x,z)=>{if(AV&&Math.hypot(x-AV.x,z-AV.z)<AV.r)return false;return free0(x,z)}};
 const U={cfg,F,obj,carriage,H,
  pose:{x:obj.position.x,z:obj.position.z,y:obj.rotation.y},prev:{x:obj.position.x,z:obj.position.z,y:obj.rotation.y},out:{x:obj.position.x,z:obj.position.z,y:obj.rotation.y},
  acc:0,stamp:-1,v:0,prog:0,wait:null,pedT:0,pedMax:0,replan:false,backoff:false,path:null,ctx:null,lastPlaced:null,
  sup:{t0:null,p0:0,n:0,log:[],lastAt:null,recov:0},stats:{replans:0,backoffs:0,aborts:0,maxNoProg:0,maxPed:0,planFail:0}};
 // ---------- 자세(내부 계산값) ↔ 화면 ----------
 function sync(){const o=obj.position;if(Math.abs(o.x-U.out.x)>1e-4||Math.abs(o.z-U.out.z)>1e-4||Math.abs(ang(obj.rotation.y-U.out.y))>1e-4){/* 다른 코드가 직접 옮김(사고 장면 등) → 그 자리에서 이어감 */U.pose.x=U.prev.x=U.out.x=o.x;U.pose.z=U.prev.z=U.out.z=o.z;U.pose.y=U.prev.y=U.out.y=obj.rotation.y;U.replan=true;U.v=0}}
 function render(alpha){const a=Math.max(0,Math.min(1,alpha)),P=U.pose,Q=U.prev;const x=Q.x+(P.x-Q.x)*a,z=Q.z+(P.z-Q.z)*a,y=Q.y+ang(P.y-Q.y)*a;obj.position.x=x;obj.position.z=z;obj.rotation.y=y;U.out.x=x;U.out.z=z;U.out.y=y}
 function snap(){U.prev.x=U.pose.x;U.prev.z=U.pose.z;U.prev.y=U.pose.y;render(1)}
 function savePrev(){U.prev.x=U.pose.x;U.prev.z=U.pose.z;U.prev.y=U.pose.y}
 function front(){return {x:Math.sin(U.pose.y),z:Math.cos(U.pose.y)}}
 // ---------- 기다릴 이유(정당한 대기) ----------
 function blocked(){if(G.stop&&!F.ignorePeds)return 'stop';if(F.override&&!F.inOverride)return 'override';if(!F.driverIn&&!F.inOverride&&!F.ignorePeds)return 'nodriver';if(F.hold&&F.hold>now()&&F.hold-now()<3&&!F.ignorePeds)return 'hold';return null}
 // 고정 간격 실행기: step(h)는 true(끝)·false(계속)·문자열(이번 간격 대기 이유)을 돌려줌
 function* run(step,tag){sync();while(true){const why=blocked();if(why){U.wait=why;U.v=0;if(why!=='override')U.acc=0;snap();yield;sync();continue}
   if(U.stamp!==G.simT){U.stamp=G.simT;U.acc+=G.dt}
   let r=false;U.wait=null;
   while(U.acc>=H-1e-9){savePrev();r=step(H);if(cfg.onStep)cfg.onStep(U,r);if(r===true){U.acc-=H;break}if(typeof r==='string'){U.wait=r;U.acc=0;break}U.acc-=H}
   if(r===true){snap();return}
   render(typeof r==='string'?1:U.acc/H);yield;sync()}}
 // ---------- 보행자 ----------
 function pedCheck(dir,h){if(F.ignorePeds){F.stopFor=null;return null}const p=cfg.pedAhead?cfg.pedAhead(U.pose,dir):null;if(p){if(F.stopFor!==p){U.pedT=0;U.pedAt={x:p.root.position.x,z:p.root.position.z}}F.stopFor=p;U.pedT+=h;
   /* 6초 넘게 같은 자리에 서 있으면(길 막고 일하는 사람 등) 그 사람 둘레를 빼고 비켜 가는 길을 찾음 — 길이 없으면 계속 기다림 */
   if(U.path&&U.pedT>14&&U.detourFor===p&&!U.detour2&&Math.hypot(p.root.position.x-U.pedAt.x,p.root.position.z-U.pedAt.z)<1){U.detour2=true;U.replan=true;AV={x:p.root.position.x,z:p.root.position.z,r:1.25}}/* 좁은 통로: 더 가까이 비켜 가기 */
   if(U.path&&U.pedT>6&&!U.detourFor&&Math.hypot(p.root.position.x-U.pedAt.x,p.root.position.z-U.pedAt.z)<1){U.detourFor=p;U.replan=true;AV={x:p.root.position.x,z:p.root.position.z,r:1.9}}if(U.path&&U.pedT>30&&U.pedBackFor!==p){U.pedBackFor=p;U.backoff=true;U.stats.pedBack=(U.stats.pedBack||0)+1;log('지게차 — 앞 사람이 오래 못 비켜 1m 물러나 길 내줌','flow')}/* 서로 막힘(사람은 지게차 때문에, 지게차는 사람 때문에 못 감 — 보전기사와 하루 넘게 마주 서 있던 것) */
   F.wait=U.pedT;if(U.pedT>U.stats.maxPed)U.stats.maxPed=U.pedT;if(cfg.onPedWait)cfg.onPedWait(p,U.pedT);return p}if(F.stopFor){F.stopFor=null}U.pedT=0;F.wait=0;U.detourFor=null;U.detour2=false;U.pedBackFor=null;return null}
 function vCap(){let v=F.load?(cfg.vLoad||3.6):(cfg.vEmpty||4.2);if(!F.ignorePeds&&cfg.slowAt&&cfg.slowAt(U.pose))v=Math.min(v,1.8);return v}
 // ---------- 길 만들기 ----------
 const P2=(x,z)=>({x,z});const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
 function segOK(a,b,loose){const L=dist(a,b);const n=Math.max(1,Math.ceil(L/.25));const dx=(b.x-a.x)/L,dz=(b.z-a.z)/L;
  for(let k=0;k<=n;k++){const t=k/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;const de=Math.min(t*L,(1-t)*L);if(!cfg.freeAt(x,z)&&!(loose&&de<loose))return false;if(cfg.dirOK&&!cfg.dirOK(x,z,dx,dz)&&de>.6)return false}return true}
 function devMax(Q,i,j){const a=Q[i],b=Q[j],L=dist(a,b)||1e-6;let m=0;for(let k=i+1;k<j;k++){const p=Q[k];const d=Math.abs((b.x-a.x)*(a.z-p.z)-(a.x-p.x)*(b.z-a.z))/L;if(d>m)m=d}return m}
 function simplify(Q,startLoose){if(Q.length<3)return Q.slice();const o=[Q[0]];let i=0;while(i<Q.length-1){let j=Q.length-1;for(;j>i+1;j--){if(devMax(Q,i,j)<.6&&segOK(Q[i],Q[j],i===0?startLoose:(j===Q.length-1?.9:0)))break}o.push(Q[j]);i=j}return o}
 // 원호 자리 검사: 원호 점이 막힌 칸이면, 같은 자리의 원래 꺾인 길도 막혀 있을 때만 봐줌(시작·끝이 격자 밖인 경우)
 function arcAt(c,R,ph0,sg,s){const ph=ph0+sg*s/R;return {x:c.x+R*Math.cos(ph),z:c.z+R*Math.sin(ph),y:Math.atan2(-sg*Math.sin(ph),sg*Math.cos(ph))}}
 function buildPrims(Q,yaw0,endYaw){const pr=[];let cur=Q[0];
  const line=(a,b)=>{const L=dist(a,b);if(L<1e-3)return;pr.push({k:'L',a,ux:(b.x-a.x)/L,uz:(b.z-a.z)/L,len:L,y:Math.atan2(b.x-a.x,b.z-a.z)})};
  const piv=(p,y0,y1)=>{if(Math.abs(ang(y1-y0))<.004)return;pr.push({k:'P',x:p.x,z:p.z,y0,y1:y0+ang(y1-y0),len:0})};
  if(Q.length>=2){const y1=Math.atan2(Q[1].x-Q[0].x,Q[1].z-Q[0].z);piv(Q[0],yaw0,y1)}
  const used=new Array(Q.length).fill(0);// 각 구간에서 앞 모서리가 쓴 길이
  for(let i=1;i<Q.length-1;i++){const A=Q[i-1],B=Q[i],C=Q[i+1];const lu=dist(A,B),lw=dist(B,C);const ux=(B.x-A.x)/lu,uz=(B.z-A.z)/lu,wx=(C.x-B.x)/lw,wz=(C.z-B.z)/lw;
   const th=Math.acos(Math.max(-1,Math.min(1,ux*wx+uz*wz)));const yu=Math.atan2(ux,uz),yw=Math.atan2(wx,wz);
   if(th<.02){continue}
   let done=false;
   if(th<=PIV){const availIn=lu-used[i-1]-(i===1?0:.05),availOut=(i+1===Q.length-1?lw-.25:lw*.5);
    const cr=ux*wz-uz*wx;// 왼쪽(+)/오른쪽(-) 꺾임(x,z 평면)
    const nx=cr>0?-uz:uz,nz=cr>0?ux:-ux;// 꺾는 쪽 법선
    for(const R of RS.concat(th<.6?[.45,.3]:[])){const t=R*Math.tan(th/2);if(t>availIn||t>availOut)continue;const T1={x:B.x-ux*t,z:B.z-uz*t};const c={x:T1.x+nx*R,z:T1.z+nz*R};const ph0=Math.atan2(T1.z-c.z,T1.x-c.x);
     const tpx=-Math.sin(ph0),tpz=Math.cos(ph0);const sg=(tpx*ux+tpz*uz)>0?1:-1;const len=R*th;
     let ok=true;if(R>.46){const n=Math.max(3,Math.ceil(len/.25));for(let k=0;k<=n;k++){const q=arcAt(c,R,ph0,sg,len*k/n);if(!cfg.freeAt(q.x,q.z)){const f=k/n;const o=f<.5?{x:B.x-ux*t*(1-2*f),z:B.z-uz*t*(1-2*f)}:{x:B.x+wx*t*(2*f-1),z:B.z+wz*t*(2*f-1)};if(cfg.freeAt(o.x,o.z)){ok=false;break}}}}
     if(!ok)continue;line(cur,T1);pr.push({k:'A',c,R,ph0,sg,len,y0:yu,y1:yw});cur={x:B.x+wx*t,z:B.z+wz*t};used[i]=t;done=true;break}}
   if(!done){line(cur,B);piv(B,yu,yw);cur=B;used[i]=0}}
  if(Q.length>=2)line(cur,Q[Q.length-1]);
  if(endYaw!=null){const ly=pr.length?(pr[pr.length-1].k==='P'?pr[pr.length-1].y1:pr[pr.length-1].k==='A'?pr[pr.length-1].y1:pr[pr.length-1].y):yaw0;piv(Q[Q.length-1],ly,endYaw)}
  return pr}
 // 목적지 앞 정렬 점: 마지막 구간이 집는 방향과 나란하게(도킹은 직선으로 들어감)
 function plan(to,dock){const from=P2(U.pose.x,U.pose.z);const goal=P2(to.x,to.z);
  if(dist(from,goal)<.03){if(!dock)return [];const y1=U.pose.y+ang(Math.atan2(dock.x,dock.z)-U.pose.y);return Math.abs(y1-U.pose.y)<.004?[]:[{k:'P',x:from.x,z:from.z,y0:U.pose.y,y1,len:0}]}
  let pre=null;if(dock){for(const dq of [2.2,1.5,1.0]){const q=P2(goal.x-dock.x*dq,goal.z-dock.z*dq);if(cfg.freeAt(q.x,q.z)&&segOK(q,goal,.9)&&dist(from,q)>.6){pre=q;break}}}
  const tgt=pre||goal;let pts=cfg.plan(from,tgt,true);if(!pts){pts=cfg.plan(from,tgt,false);if(pts)log('지게차 — 일방통행 길이 없어 후진·역방향으로 빠져나감','flow')}
  if(!pts){if(dist(from,tgt)<2.5)pts=[tgt];else return null}
  let Q=[from,...pts.map(p=>P2(p.x,p.z))];if(dist(Q[Q.length-1],tgt)>.01)Q.push(tgt);
  // 출발점이 길 가운데 칸과 살짝 어긋나면 생기는 짧은 꺾임 없애기
  Q=Q.filter((p,i)=>i===0||dist(p,Q[i-1])>.05);Q=simplify(Q,1.0);
  if(pre)Q.push(goal);
  return buildPrims(Q,U.pose.y,dock?Math.atan2(dock.x,dock.z):null)}
 // ---------- 길 따라가기(거리 s만 늘림) ----------
 function poseOn(p,s){if(p.k==='L')return {x:p.a.x+p.ux*s,z:p.a.z+p.uz*s,y:p.y};if(p.k==='A')return arcAt(p.c,p.R,p.ph0,p.sg,s);return {x:p.x,z:p.z,y:p.y0}}
 function vLim(p){return p.k==='P'?0:p.k==='A'?Math.sqrt(ALAT*p.R):1e9}
 function* follow(prims){let i=0,s=0;U.path=prims;
  const step=h=>{if(U.replan||U.backoff)return true;
   while(i<prims.length&&prims[i].k!=='P'&&s>=prims[i].len-1e-9){i++;s=0}
   if(i>=prims.length)return true;const p=prims[i];
   if(p.k==='P'){U.v=0;const err=ang(p.y1-U.pose.y);if(Math.abs(err)<.003){U.pose.y=p.y1;i++;s=0;return false}const w=Math.min(1.6,Math.max(.4,2.4*Math.abs(err)));const d=Math.sign(err)*Math.min(Math.abs(err),w*h);U.pose.y+=d;U.prog+=Math.abs(d);return false}
   const fr={x:Math.sin(U.pose.y),z:Math.cos(U.pose.y)};if(pedCheck(fr,h)){U.v=0;return 'ped'}
   // 앞으로 12m 안의 제한(굽은 곳·회전 점·끝)까지 제동 거리로 속도 정함
   let vt=Math.min(vCap(),vLim(p));let d=p.len-s;for(let k=i+1;k<prims.length&&d<12;k++){const q=prims[k];vt=Math.min(vt,Math.sqrt(vLim(q)**2+2*DEC*d));if(q.k==='P')break;d+=q.len}
   if(i===prims.length-1||d<12){let rest=p.len-s;for(let k=i+1;k<prims.length;k++){if(prims[k].k==='P'){rest=-1;break}rest+=prims[k].len}if(rest>=0)vt=Math.min(vt,Math.sqrt(2*DEC*rest))}
   U.v=U.v<vt?Math.min(vt,U.v+ACC*h):Math.max(vt,U.v-DEC_HARD*h);const v=Math.max(U.v,VMIN);
   let ds=v*h;while(ds>0&&i<prims.length){const q=prims[i];if(q.k==='P')break;const rem=q.len-s;if(ds<rem){s+=ds;U.prog+=ds;ds=0}else{s=q.len;U.prog+=rem;ds-=rem;if(i+1<prims.length&&prims[i+1].k!=='P'){i++;s=0}else break}}
   U.curK=prims[i].k;U.curF=prims[i].len?s/prims[i].len:0;const ps=poseOn(prims[i],s);U.pose.x=ps.x;U.pose.z=ps.z;U.pose.y=ps.y;return false};
  yield* run(step,'follow');U.path=null}
 // ---------- 공개 동작 ----------
 // go(to,{dock:방향}): 격자 길로 이동(dock이면 마지막에 그 방향으로 정렬). 길이 아예 없으면 FkFail
 U.go=function*(to,o={}){let tries=0;while(true){U.replan=false;sync();
   if(U.backoff){U.backoff=false;yield* backOff();continue}
   const d0=Math.hypot(U.pose.x-to.x,U.pose.z-to.z);
   if(d0<.5){/* 바로 앞(0.5m 안): 방향 그대로 살짝 맞추고 끝 방향만 돌림 — 짧은 거리 때문에 크게 도는 일 없음 */yield* U.straight(to);if(U.replan||U.backoff)continue;if(o.dock)yield* U.rotateTo(Math.atan2(o.dock.x,o.dock.z));if(U.replan||U.backoff)continue;return true}
   let pr=plan(to,o.dock);if(AV){if(!pr){AV=null;pr=plan(to,o.dock)}else{U.stats.detours=(U.stats.detours||0)+1;log('지게차 — 앞에 서 있는 사람을 비켜 가는 길로 돌아감','flow')}AV=null}
   if(!pr){U.stats.planFail++;tries++;if(tries>2)throw new FkFail(`길 없음 (${to.x.toFixed(1)},${to.z.toFixed(1)})`);U.backoff=true;continue}
   yield* follow(pr);if(U.replan||U.backoff){U.stats.replans++;continue}
   const d1=Math.hypot(U.pose.x-to.x,U.pose.z-to.z);if(d1>.05){if(d1<1){yield* U.straight(to);if(o.dock)yield* U.rotateTo(Math.atan2(o.dock.x,o.dock.z))}else{tries++;if(tries>2)throw new FkFail('도착 못 함');continue}}return true}};
 // 직선 이동(방향 그대로 — 도킹 넣기·빼기, 바깥 마당). 앞/뒤는 목표가 차 앞인지 뒤인지로
 U.straight=function*(to,o={}){const a=P2(U.pose.x,U.pose.z);const L=dist(a,to);if(L<.005){U.pose.x=to.x;U.pose.z=to.z;snap();return}
  const fr=front();const fwd=((to.x-a.x)*fr.x+(to.z-a.z)*fr.z)>=0;const ux=(to.x-a.x)/L,uz=(to.z-a.z)/L;let s=0;U.v=0;const vmx=o.v||(fwd?1.6:1.5);
  yield* run(h=>{if(pedCheck(fwd?fr:{x:-fr.x,z:-fr.z},h)){U.v=0;return 'ped'}const rest=L-s;let vt=Math.min(vmx,o.v?vCap():9,Math.sqrt(2*DEC*rest));U.v=U.v<vt?Math.min(vt,U.v+ACC*h):Math.max(vt,U.v-DEC_HARD*h);const ds=Math.min(rest,Math.max(U.v,VMIN*.8)*h);s+=ds;U.prog+=ds;U.pose.x=a.x+ux*s;U.pose.z=a.z+uz*s;if(L-s<1e-6){U.pose.x=to.x;U.pose.z=to.z;return true}return false},'straight')};
 U.rotateTo=function*(yaw){const y1=U.pose.y+ang(yaw-U.pose.y);yield* run(h=>{const err=y1-U.pose.y;if(Math.abs(err)<.003){U.pose.y=y1;return true}const w=Math.min(1.6,Math.max(.4,2.4*Math.abs(err)));const d=Math.sign(err)*Math.min(Math.abs(err),w*h);U.pose.y+=d;U.prog+=Math.abs(d);return false},'rot')};
 U.lift=function*(h){const y0=carriage.position.y;if(Math.abs(h-y0)<.003){carriage.position.y=h;return}const rate=cfg.liftRate||1.2;yield* run(dt=>{const c=carriage.position.y,e=h-c;if(Math.abs(e)<1e-4){carriage.position.y=h;return true}const d=Math.sign(e)*Math.min(Math.abs(e),rate*dt);carriage.position.y=c+d;U.prog+=Math.abs(d);if(Math.abs(h-carriage.position.y)<1e-4){carriage.position.y=h;return true}return false},'lift')};
 // 1m 물러나기(감시자 복구 2단계): 뒤쪽이 막혔으면 앞쪽, 둘 다 막혔으면 제자리
 function* backOff(){U.stats.backoffs++;const fr=front();for(const d of [-1,1,-.5,.5]){const q=P2(U.pose.x+fr.x*d,U.pose.z+fr.z*d);if(cfg.freeAt(q.x,q.z)){log(`지게차 — 막힌 자리에서 ${d<0?'후진':'전진'} ${Math.abs(d)}m 빼고 길 다시 찾음`,'flow');yield* U.straight(q);return}}}
 // 기다리기(정당한 이유를 감시자에게 알림)
 U.waitFor=function*(why,cond){while(!cond()){U.wait=why;U.v=0;snap();yield}U.wait=null};
 // 집기/놓기: T=팔레트 자리, dir=포크 넣는 방향, h=높이, take=집을 때 팔레트 꺼내는 함수(null이면 놓기)
 U.pick=function*(T,dir,h,take){const FORK=cfg.fork||2.05;const P=V(T.x-dir.x*4.2,0,T.z-dir.z*4.2),O=V(T.x-dir.x*FORK,0,T.z-dir.z*FORK);U.lastPlaced=null;
  F.task='go P '+T.x.toFixed(1)+','+T.z.toFixed(1);U.ctx={P,dir,T,inDock:false};
  yield* U.go(P,{dock:dir});
  F.task='lift1';yield* U.lift(take?h-.12:h+.2);F.task='in';U.ctx.inDock=true;yield* U.straight(O);F.task='xfer';
  if(take){const p=take();if(!p){F.task='out';yield* U.straight(P);U.ctx.inDock=false;yield* U.lift(.15);F.task='done';U.ctx=null;return null}carriage.attach(p.g);F.load=p;yield* U.lift(h+.25)}
  else{const p=F.load;if(!p){F.task='out';yield* U.straight(P);U.ctx.inDock=false;yield* U.lift(.15);F.task='done';U.ctx=null;return null}
   cfg.scene.attach(p.g);p.g.position.set(T.x,h,T.z);p.g.rotation.set(0,0,0);F.load=null;U.lastPlaced=p;yield* U.lift(h-.1)}
  F.task='out';yield* U.straight(P);U.ctx.inDock=false;F.task='down';yield* U.lift(.15);F.task='done';U.ctx=null;return U.lastPlaced};
 // ---------- 감시자: 매 프레임 ----------
 // 정당한 대기(U.wait) 없이 진척(U.prog)이 게임 1분 넘게 없으면: 1차 길 다시 찾기 → 2차 1m 물러나기 → 3차 작업 중단 요청(U.abort)
 U.supervise=function(active){const S=U.sup;const t=now();if(!active||U.wait){S.t0=null;return}
  if(S.t0==null||U.prog!==S.p0){S.t0=t;S.p0=U.prog;return}const dt=t-S.t0;if(dt*60>U.stats.maxNoProg)U.stats.maxNoProg=dt*60;
  if(dt<1)return;const here=P2(U.pose.x,U.pose.z);if(S.lastAt&&dist(S.lastAt,here)>2)S.n=0;S.lastAt=here;S.n++;U.stats.recov=(U.stats.recov||0)+1;
  const rec={day:G.day,t:Math.round(G.t),x:+here.x.toFixed(1),z:+here.z.toFixed(1),task:F.task,lvl:S.n,why:U.path?'길 위에서 진척 없음':'동작 밖에서 진척 없음'};S.log.push(rec);
  if(S.n===1){U.replan=true;log(`[지게차 감시] 게임 1분 진척 없음(${rec.why}) — 길 다시 찾음`,'flow')}
  else if(S.n===2){U.backoff=true;log('[지게차 감시] 또 진척 없음 — 1m 빼고 다시','flow')}
  else{U.abort=true;U.stats.aborts++;S.n=0;log('[지게차 감시] 계속 진척 없음 — 하던 작업 중단, 팔레트 안전하게 내려놓음','flow')}
  S.t0=t;S.p0=U.prog};
 U.front=front;U.snap=snap;U.sync=sync;
 return U}
})();
