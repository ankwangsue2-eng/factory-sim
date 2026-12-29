;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const tracks=new WeakMap()
Q.track=a=>tracks.get(a)
// 화면 밖에 있다 막 들어온 사람은 그리기 직전에 몸이 다시 풀려 위에서 맞춘 방향이 지워짐: 같은 장에 가던 쪽으로 다시 맞춤(12/27 7층 296)
Q.reface=(a,t)=>{const v=tracks.get(a);if(!v||v.t!==t||v.f!==a.f||v.h==null)return;const r=atan2(sin(a.ra-v.h),cos(a.ra-v.h));if(abs(r)>PI/8)a.ra=v.h+max(-PI/8,min(PI/8,r))}
// Correct rendered heading only after the simulation has selected a safe position.
Q.heading=(list,f,t)=>{
 for(const a of list){
  if(a.f!==f||globalThis.People40&&a.cart7?.follow40)continue
  let v=tracks.get(a),way=null
  // 일행은 갈 곳(goal) 없이 무리에 맞춰 걷기도 함: 그때도 가는 쪽을 봄. 1초에 7 라디안까지만 돌려 빠른 화면에서 안 튐(12/27 7층 옆걸음 4명)
  const loose=!a.goal||!(a.walk>.05)
  if(v&&v.f===f&&t>=v.t&&(a.goal||a.party29&&a.state==='partyWalk')&&!a.seat9&&!a.wheel36&&(!loose||hypot(a.rx-v.x,a.ry-v.z)>.12*(t-v.t))){
   const dx=a.rx-v.x,dz=a.ry-v.z
   if(dx*dx+dz*dz>1e-10){
    const h=way=atan2(dx,dz),r=atan2(sin(a.ra-h),cos(a.ra-h))
    if(abs(r)>PI/8){const to=h+max(-PI/8,min(PI/8,r)),k=(t-v.t)*7,e=atan2(sin(to-a.ra),cos(to-a.ra));a.ra=loose?a.ra+max(-k,min(k,e)):to}
   }
  }
  if(!v)tracks.set(a,v={})
  v.dt=t-v.t;v.d=hypot(a.rx-v.x,a.ry-v.z);v.x=a.rx;v.z=a.ry;v.f=f;v.t=t;v.r=a.ra;v.h=way
 }
}

// 막혀서 1 cm 씩 비비적거리는 사람은 그 작은 걸음마다 몸이 획획 돌았음(0.3초에 세 번 넘게 뒤돌아보는 사람이 1분에 7층 9명, 지하 1층 40명, 12/29).
// 제자리에서 비비적거리는 동안에는 1초에 3.5 라디안까지만 돎. 모든 방향 셈(heading · home38.face · People40)이 끝난 뒤 맨 마지막에 부름
const calmed=new WeakMap()
Q.calm=(list,f,t)=>{
 for(const a of list){
  if(a.f!==f||!Number.isFinite(a.ra))continue
  let v=calmed.get(a);if(!v)calmed.set(a,v={})
  const g=t-v.t
  if(v.f===f&&g>0&&g<.5&&!a.seat9&&!a.wheel36&&!(a.sit4>.05)&&!a.ride6&&!a.pram6&&!a.cart7){
   // 정말 가는 중 = 멈춰 있던 점에서 12 cm 넘게 벗어남(제자리에서 오가는 것은 10 cm 안)
   if(hypot(a.rx-v.ax,a.ry-v.az)>.12){v.ax=a.rx;v.az=a.ry;v.go=.35}else v.go=max(0,v.go-g)
   const e=atan2(sin(a.ra-v.r),cos(a.ra-v.r)),k=g*(v.go>0?12:3.5);if(abs(e)>k)a.ra=v.r+max(-k,min(k,e))
  }else if(!(g===0&&v.f===f)){v.go=.35;v.ax=a.rx;v.az=a.ry}
  v.f=f;v.t=t;v.x=a.rx;v.z=a.ry;v.r=a.ra
 }
}

})(globalThis)
