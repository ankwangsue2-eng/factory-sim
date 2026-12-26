// 손 하나하나 시키기: hand.to(...) 로 "이 점에 손끝을 대라"고 하면 지금 자세에서 부드럽게 옮겨 감. 결과는 rig.js 가 읽는 a.reach6 (touch.js 와 같은 꼴).
// 어깨 기준으로 섞으므로 두 끝이 닿으면 가는 길도 닿음. 점은 세상 좌표(m)로 들고 있어 몸이 조금 돌아도 손끝은 그 점에 붙어 있음. 서 있는 동안만 씀.
function createHands(ground=0){
 const K=reachKit(),{min,max}=Math,mj=u=>u<=0?0:u>=1?1:u*u*u*(10-15*u+6*u*u),lp=(a,b,t)=>a+(b-a)*t
 const N={drop:0,pitch:0,yaw:0},stat={n:0,miss:0,worst:0,far:{}}
 const mixB=(p,q,u)=>({drop:lp(p.drop,q.drop,u),pitch:lp(p.pitch,q.pitch,u),yaw:lp(p.yaw,q.yaw,u)})
 const local=(a,p)=>K.toLocal([p[0],p[1]-ground,p[2]],a.rx,a.ry,a.ra,a.stature),world=(a,p)=>{const q=K.toWorld(p,a.rx,a.ry,a.ra,a.stature);q[1]+=ground;return q}
 const rest=(s,W)=>({p:[s*.225*W,.72,.13],d:K.unit([0,-.96,.28]),g:0})
 function make(a,side=-1,from=null){ // from = 이미 손을 들고 있을 때 그 자세 {p,d,g}(사람 기준)
  const W=a.build,H=a.stature,S=side,h0=rest(S,W),o0=rest(-S,W)
  const one=(b,m,s)=>({at:m.at||null,rel:K.sub(m.p,K.socketAt(b,s,W)),d:m.d,g:m.g}),relOf=(m,b,s)=>m.at?K.sub(local(a,m.at),K.socketAt(b,s,W)):m.rel
  let B={b:N,m:one(N,from||h0,S),o:one(N,o0,-S),k:from?1:0,ok:0},A=B,t0=0,t1=0,look=null;const out={},V={side:S,to,sample,out,miss:0,tip:(pin=0)=>out.tip&&world(a,K.add(out.tip,out.dir,-pin/H)),done:t=>t>=t1,get end(){return t1},get k(){return B.k||out.k}}
  function now(t){const u=t>=t1?1:mj((t-t0)/(t1-t0)),fast=min(1,u*2.4)
   const x=(p,q,s)=>({rel:u>=1?relOf(q,B.b,s):K.swing(relOf(p,A.b,s),relOf(q,B.b,s),u),d:u>=1?q.d:K.unit(K.mix(p.d,q.d,u)),g:lp(p.g,q.g,u)})
   return {b:u>=1?B.b:mixB(A.b,B.b,u),m:x(A.m,B.m,S),o:x(A.o,B.o,-S),k:B.k>A.k?lp(A.k,B.k,fast):lp(A.k,B.k,max(0,u*2.4-1.4)),ok:B.ok>A.ok?lp(A.ok,B.ok,fast):lp(A.ok,B.ok,max(0,u*2.4-1.4))}}
  /* t 지금, dur 걸릴 초. at = 큰손 손끝 자리(없으면 내림), dir = 손 방향(사람 기준), grip 0~1, other = 다른 손 {at,dir,grip}, front/top = 앞 집기 */
  function to(t,dur,{at=null,dir=null,grip=0,other=null,look:lk=null,front=null,top=9,tag='',pin=0}={}){ // pin = 손잡이가 손끝에서 이만큼(m) 안쪽에 걸림: at 은 그때 손잡이 자리
   const f=now(t),want=dir&&K.unit(dir),oat=other?.at||null;let b=N,m=h0,o=o0,cut=0
   if(at||oat){
    let p=at?local(a,at):null,q=oat?local(a,oat):null,F=front==null?null:front/H,r,p0=p
    for(let i=0;i<(pin?2:1);i++){if(pin&&p)p=K.add(p0,i?r.dir:want||[0,-.4,.9],pin/H);r=K.solve({tip:p||q,hand:p?S:-S,front:F,top:top/H,want:p?want:other.dir&&K.unit(other.dir),W,two:p&&q?q:null,stiff:p&&p[1]>.62?5:1})}if(pin&&p){p=K.add(p0,r.dir,pin/H);at=world(a,p)}b={drop:r.drop,pitch:r.pitch,yaw:r.yaw}
    if(p){const v=K.pose(b,S,p,r.dir,W);m={p,at,d:v.dir,g:grip};cut=max(cut,K.len(K.sub(v.tip,p)))}
    if(q){const v=K.pose(b,-S,q,p?other.dir?K.unit(other.dir):K.unit([-r.dir[0],r.dir[1],r.dir[2]]):r.dir,W);o={p:q,at:oat,d:v.dir,g:other.grip??0};cut=max(cut,K.len(K.sub(v.tip,q)))}
    stat.n++;if(cut*H>.02){stat.miss++;stat.worst=max(stat.worst,cut*H);const L=stat.far[tag]||(stat.far[tag]=[0,0]);L[0]++;L[1]=max(L[1],+(cut*H).toFixed(3))}
   }
   A={b:f.b,m:{rel:f.m.rel,d:f.m.d,g:f.m.g},o:{rel:f.o.rel,d:f.o.d,g:f.o.g},k:f.k,ok:f.ok};B={b,m:one(b,m,S),o:one(b,o,-S),k:at||oat?1:0,ok:oat?1:0};t0=t;t1=t+dur;look=lk;V.miss=cut*H;return V}
  function sample(t){const q=now(t),R=K.pose(q.b,S,K.add(K.socketAt(q.b,S,W),q.m.rel),q.m.d,W)
   out.phase='hand';out.k=q.k;out.grip=q.m.g;out.side=S;out.drop=q.b.drop;out.pitch=q.b.pitch;out.yaw=q.b.yaw;out.back=K.hipAt(q.b)[2];out.tip=R.tip;out.dir=R.dir;out.wrist=R.wrist;out.elbow=R.elbow
   const v=K.pose(q.b,-S,K.add(K.socketAt(q.b,-S,W),q.o.rel),q.o.d,W),o=out.other||(out.other={});o.k=q.ok;o.tip=v.tip;o.dir=v.dir;o.wrist=v.wrist;o.elbow=v.elbow;o.grip=q.o.g;out.look=look;return out}
  return V}
 return {make,stat,K,local,world}
}
// 위에서·옆에서 쥐는 자리(물건 가운데에서 손끝까지, 세상 좌표). s 손, ra 사람 방향
function holdOf(size,s,ra){
 const [w,h]=size,c=Math.cos(ra),n=Math.sin(ra),R=(x,y,z)=>[x*c+z*n,y,z*c-x*n]
 return w>.12?{off:R(0,h*.5+.012,-.01),dir:[-s*.06,-.62,.78],grip:.35}:{off:R(s*(w*.5+.011),Math.min(.05,h*.12),.012),dir:[-s*.42,-.18,.9],grip:Math.min(.9,Math.max(.3,1.1-w*7))}
}
// 걸으면서도 쥐고 있는 것: 카트 손잡이(두 손) · 손에 든 물건 하나. props6 의 hold6 뒤에 덮어 씀
const PUSH7={back:.815,rail:.465} // 카트 가운데 ↔ 사람, 카트 가운데 ↔ 손잡이
function grasp7(a,t){
 const L=a.hold6||(a.hold6=[null,null]),O=a.own7||(a.own7=[null,null]),H=a.stature
 const set=(m,wrist,dir,grip)=>{const h=L[m]=O[m]||(O[m]={k:a.hand7?1:0,t});h.k=Math.min(1,h.k+Math.max(0,t-h.t)*3.4);h.t=t;h.wrist=wrist;h.dir=dir;h.grip=grip}
 if(a.cart7){const k=a.cart7,q=k.obj,y=(k.high??.975)/H,w=k.wide??.178,b=k.rail??PUSH7.rail,cs=Math.cos(q.yaw),sn=Math.sin(q.yaw),ca=Math.cos(a.ra),sa=Math.sin(a.ra) // 그려진 손잡이의 진짜 자리(몸이 덜 돌았어도 손은 손잡이에)
  for(let m=0;m<2;m++){const s=m?1:-1,u=q.x+cs*s*w-sn*b-a.rx,v=q.z-sn*s*w-cs*b-a.ry,x=(ca*u-sa*v)/H,z=(sa*u+ca*v)/H,d=[-s*.10,-.30,.95],l=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=l;set(m,[x-d[0]*.088,y+.022-d[1]*.088,z-d[2]*.088],d,.85)}}
 else if(a.hand7){const q=a.hand7,s=q.side,d=[-s*.42,.14,.9],l=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=l;const tip=[s*.05,1.13-q.size[1]*.2/H,.39];set(s>0?1:0,tip.map((v,i)=>v-d[i]*.137),d,q.grip)}
}
if(typeof module!=='undefined')module.exports={createHands,holdOf,grasp7}
