// AN'S 백화점 · 주차장 하루(D46): 차와 사람의 움직임만 계산한다. 화면 그리기는 없다.
// 단위 m, 초, 라디안. yaw 0 = +z, 앞 방향 = (sin yaw, cos yaw), 차의 왼쪽 = (cos yaw, -sin yaw).
// 자료 = data/cars_floor.json (tools/cars_floor.cjs 가 뽑음). 바깥 파일은 쓰지 않는다.
const PARKING=(()=>{
'use strict'
const {sin,cos,abs,min,max,hypot,atan,atan2,sqrt,ceil,floor,round,PI}=Math
const RAD=PI/180,wrap=a=>atan2(sin(a),cos(a))

// ── 차 크기 4가지. ro 뒤축~뒤끝, wb 축간거리, r0 뒤축 가운데가 그리는 가장 작은 원 ──
// 바깥 앞바퀴 반지름 sqrt((r0+tw/2)^2+wb^2) = 5.2~6.0 m (지시서 값)
const KINDS=[
 {n:'경차',  l:3.60,w:1.60,h:1.50,wb:2.40,ro:.58,tw:1.40,r0:3.92,wr:.28,share:.12},
 {n:'준중형',l:4.60,w:1.80,h:1.45,wb:2.70,ro:1.00,tw:1.56,r0:4.02,wr:.32,share:.33},
 {n:'중형',  l:4.90,w:1.86,h:1.46,wb:2.84,ro:1.10,tw:1.60,r0:4.25,wr:.33,share:.30},
 {n:'SUV',   l:4.72,w:1.90,h:1.68,wb:2.74,ro:1.04,tw:1.62,r0:4.32,wr:.36,share:.25}]
const SPEED={lane:10/3.6,ramp:8/3.6,park:3/3.6,corner:7/3.6}

// ── 길 그리개: 곧은 길과 '서서히 꺾고 서서히 푸는' 굽은 길만 쓴다(옆으로 미끄러지지 않음) ──
// 굽은 길: 곡률이 0→1/R→0 으로 이어짐(Lc 동안 핸들을 돌림)
function bend(angle,R,Lc){
 const th=abs(angle);if(th<Lc/R)return {k:th/Lc,Lc,arc:0,len:2*Lc,sg:Math.sign(angle)}
 return {k:1/R,Lc,arc:(th-Lc/R)*R,len:2*Lc+(th-Lc/R)*R,sg:Math.sign(angle)}
}
function bendK(b,s){return b.sg*b.k*(s<b.Lc?s/b.Lc:s>b.len-b.Lc?max(0,(b.len-s)/b.Lc):1)}
const spans=new Map()
// 굽은 길이 앞으로 간 거리 f, 옆으로 간 거리 g(도는 쪽 +)
function span(angle,R,Lc){
 const key=angle.toFixed(5)+'|'+R.toFixed(4)+'|'+Lc.toFixed(3);let v=spans.get(key);if(v)return v
 const b=bend(abs(angle),R,Lc),n=ceil(b.len/.01),d=b.len/n;let h=0,f=0,g=0
 for(let i=0;i<n;i++){const k=bendK(b,(i+.5)*d);f+=cos(h+k*d/2)*d;g+=sin(h+k*d/2)*d;h+=k*d}
 v={f,g};if(spans.size>4000)spans.clear();spans.set(key,v);return v
}
// ops: ['L',거리] 곧게, ['T',각도(라디안, +왼쪽),R,Lc]
function trace(start,ops,ds=.2){
 let [x,z,h]=start;const X=[x],Z=[z],H=[h],K=[0],S=[0];let s=0
 for(const o of ops){
  if(o[0]==='L'){
   if(o[1]<1e-6)continue
   const n=max(1,round(o[1]/ds)),d=o[1]/n
   for(let i=1;i<=n;i++){X.push(x+sin(h)*d*i);Z.push(z+cos(h)*d*i);H.push(h);K.push(0);S.push(s+d*i)}
   x+=sin(h)*o[1];z+=cos(h)*o[1];s+=o[1]
  }else{
   const b=bend(o[1],o[2],o[3]),n=max(2,round(b.len/ds)),d=b.len/n,m=20,e=d/m,h0=h
   for(let i=1;i<=n;i++){
    for(let j=0;j<m;j++){const k=bendK(b,(i-1)*d+(j+.5)*e);x+=sin(h+k*e/2)*e;z+=cos(h+k*e/2)*e;h+=k*e}
    X.push(x);Z.push(z);H.push(h);K.push(bendK(b,i*d));S.push(s+i*d)
   }
   h=h0+o[1];s+=b.len
  }
 }
 return {X,Z,H,K,S,n:X.length,len:s,end:[x,z,h]}
}
const trimOf=(angle,R,Lc)=>{const v=span(angle,R,Lc);return v.f+v.g/Math.tan(PI-abs(angle))}
const CORNER=[5.3,2.2],trim90=trimOf(PI/2,...CORNER)

// ── 주차 동작 하나: 칸에서 차로까지의 곡선(칸 → 차로 순서). 들어올 때는 같은 선을 거꾸로 간다 ──
// m 0 = 앞으로 들어가 뒤로 나옴, 1 = 뒤로 들어가 앞으로 나옴
function stallPose(st,kind,m,lat=0){
 const k=KINDS[kind],fx=st.fx,fz=st.fz,gap=m?st.gapF:st.gapF
 const back=st.d/2-gap                                  // 칸 가운데에서 차로 쪽 끝까지
 const q=m?back-(k.l-k.ro):back-k.ro                    // 칸 가운데에서 뒤축까지(차로 쪽 +)
 const yaw=m?atan2(fx,fz):atan2(-fx,-fz)
 return [st.x+fx*q-fz*lat*0+st.sx*lat,st.z+fz*q+st.sz*lat,yaw]
}
function manoeuvre(st,kind,m,p,line){
 // p = {t:비켜 도는 각, a:곧은 길, r:반지름, lat:칸 안 옆 치우침}
 const [x,z,yaw]=stallPose(st,kind,m,p.lat||0),t0=atan2(st.fx,st.fz)
 const ux=line.ux,uz=line.uz,lane=atan2(ux,uz),end=m?lane:lane+PI
 const dq=(line.x-x)*st.fx+(line.z-z)*st.fz               // 뒤축에서 차로 가운데까지
 const sg=Math.sign(wrap(end-t0)),big=PI/2+p.t,Lc=1.05
 const A=span(big,p.r,Lc),B=p.t>1e-6?span(p.t,p.r+1.2,Lc):{f:0,g:0}
 // 옆 거리: 곧은 L2 + 큰 굽이의 앞거리 - 되돌아오는 부분
 const back=p.t>1e-6?p.a*sin(p.t)+(B.f*sin(p.t)-B.g*cos(p.t)):0
 const L2=dq-A.f+back
 if(L2<.25)return null
 const ops=[['L',L2],['T',sg*big,p.r,Lc]];if(p.t>1e-6)ops.push(['L',p.a],['T',-sg*p.t,p.r+1.2,Lc])
 const c=trace([x,z,t0],ops)
 const [ex,ez]=c.end;c.a=(ex-line.x)*ux+(ez-line.z)*uz;c.off=(ex-line.x)*-uz+(ez-line.z)*ux
 c.m=m;c.back=!m                                          // back: 차 머리가 선의 방향과 반대
 return c
}

// ── 바둑판(0.25 m): 차가 지나갈 자리를 먼저 잡고 간다. 잡은 자리엔 다른 차도 사람도 못 들어온다 ──
const CG=.25,GX=238,GZ=-94,NX=560,NZ=680,NN=NX*NZ
const FLOORS=['B2','B3','B4','B5']
// 층 4 + 램프 3겹(위아래로 안 겹치는 램프끼리 한 겹)
const LAYER={IN:4,D23:4,D34:4,D45:5,U54:5,U43:5,U32:5,OUT:6},LAYERS=7
const STEPS=.125,GAP=2.05,BRAKE=1.25,ACC=.95
const rng=seed=>{let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// 걸리는 시간(초) [최소, 보통, 최대] — 지시서의 어림값
const TIMES={pay:[15,45,120],load:[10,35,90],start:[15,40,100],bagSeat:[8,14,30],key:[10,20,40]}

function create(D,opt={}){
 const random=rng(opt.seed??1226),any=a=>a[floor(random()*a.length)]
 const tri=([l,m,h])=>{const r=random();return r<(m-l)/(h-l)?l+sqrt(r*(h-l)*(m-l)):h-sqrt((1-r)*(h-l)*(h-m))}
 const own=new Uint16Array(NN*LAYERS),resv=new Uint16Array(NN*LAYERS),pedc=new Uint8Array(NN*4),cwAt=new Uint8Array(NN*4)
 const stamp=new Uint16Array(NN*LAYERS),first=new Uint16Array(NN*LAYERS),last=new Uint16Array(NN*LAYERS);let tick=0
 const parked=new Uint8Array(65536)
 const slots=[null],freeSlots=[],cars=[],peds=[],F=[],log={}
 let time=0,acc=0,carId=0,pedId=0,steps=0
 const stats={in:0,out:0,turned:0,peds:0,maxWait:0,waits:[],floors:{},redo:0,longPed:0}
 const count=(k,n=1)=>log[k]=(log[k]||0)+n

 // ── 층 준비 ──
 const ramps=Object.fromEntries(D.ramps.map(r=>{const s=[0];for(let i=1;i<r.pts.length;i++)s.push(s[i-1]+hypot(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]));return [r.id,{...r,s,L:s.at(-1)}]}))
 FLOORS.forEach((key,fi)=>{
  const d=D.floors[key],f={key,fi,y:d.y,d,lines:d.lines,moves:d.moves,cw:[],nodes:[]};F.push(f)
  const walk=new Uint8Array(NN),t=d.walk.split(' ');let q=0
  for(let i=0;i<t.length;i+=2){const v=parseInt(t[i],36),n=parseInt(t[i+1],36);if(v)walk.fill(v,q,q+n);q+=n}
  f.walk=walk
  d.cross.forEach((c,i)=>{const a=c.ux?c.L/2:c.W/2,b=c.ux?c.W/2:c.L/2,o={i,id:key+'-'+(i+1),x0:c.x-a,x1:c.x+a,z0:c.z-b,z1:c.z+b,x:c.x,z:c.z,ux:c.ux,on:0,want:-9,hold:-9,cells:[]}
   for(let z=floor((o.z0-GZ+.01)/CG);z<ceil((o.z1-GZ-.01)/CG);z++)for(let x=floor((o.x0-GX+.01)/CG);x<ceil((o.x1-GX-.01)/CG);x++){const k=x+NX*z;o.cells.push(k+fi*NN);cwAt[k+fi*NN]=i+1}
   f.cw.push(o)})
  // 갈림길: 차로 두 줄이 만나는 곳. 둘레 횡단보도까지 한 덩어리로 보고, 다 빠져나갈 수 있을 때만 들어간다
  const L=d.lines
  for(let i=0;i<L.length;i++)for(let j=0;j<L.length;j++){const A=L[i],B=L[j];if(!A.ux||B.ux)continue
   const x=B.x,z=A.z,a=(x-A.x)*A.ux,b=(z-B.z)*B.uz;if(a<-4||a>A.L+4||b<-4||b>B.L+4)continue
   let n=f.nodes.find(n=>hypot(n.x-x,n.z-z)<4.5)
   if(!n)f.nodes.push(n={x,z,x0:x-3.1,x1:x+3.1,z0:z-3.1,z1:z+3.1})
   n.x0=min(n.x0,x-3.1);n.x1=max(n.x1,x+3.1);n.z0=min(n.z0,z-3.1);n.z1=max(n.z1,z+3.1)
  }
  for(const n of f.nodes)for(const c of f.cw){const dx=abs(c.x-n.x),dz=abs(c.z-n.z);if((dx<3.4&&dz<6.8)||(dz<3.4&&dx<6.8)){n.x0=min(n.x0,c.x0);n.x1=max(n.x1,c.x1);n.z0=min(n.z0,c.z0);n.z1=max(n.z1,c.z1)}}
  f.stalls=d.stalls.map((s,i)=>({...s,i,f,gapF:.12,car:null,lock:[null,null]}))
  f.free=f.stalls.length
  stats.floors[key]={in:0,out:0,peak:0}
 })

 // ── 차가 갈 길 ──
 function route(f,li,a0,goal){
  // 다익스트라: 상태 = 방금 돈 꺾기. goal(line,a) 는 {cost,...} 또는 null
  const M=f.moves,best=M.map(()=>1e9),from=M.map(()=>-1),done=M.map(()=>false);let win=null
  const see=(line,a,c,m)=>{const g=goal(line,a);if(g&&(!win||c+g.cost<win.cost))win={...g,cost:c+g.cost,m}
   M.forEach((q,i)=>{if(q[0]!==line||q[2]<a-.02)return;const v=c+q[2]-a+13+M_[i];if(v<best[i]){best[i]=v;from[i]=m}})}
  const M_=M.map(()=>random()*3)
  see(li,a0,0,-1)
  for(;;){let k=-1;for(let i=0;i<M.length;i++)if(!done[i]&&best[i]<1e9&&(k<0||best[i]<best[k]))k=i
   if(k<0||win&&best[k]>win.cost)break
   done[k]=true;see(M[k][1],M[k][3],best[k],k)}
  if(!win)return null
  win.list=[];for(let k=win.m;k>=0;k=from[k])win.list.unshift(k)
  return win
 }
 const poseOn=(l,a)=>[l.x+l.ux*a,l.z+l.uz*a,atan2(l.ux,l.uz)]
 function laneTrace(f,li,a0,list,a1){
  const ops=[];let line=li,a=a0
  for(const k of list){const m=f.moves[k];ops.push(['L',max(0,m[2]-a)],...m[4]);line=m[1];a=m[3]}
  ops.push(['L',max(0,a1-a)])
  return trace(poseOn(f.lines[li],a0),ops)
 }
 const curves=new Map()
 function wayCurve(st,w){const key=st.f.key+st.i+'|'+w[0]+w[1]+w[2];let c=curves.get(key);if(!c){c=manoeuvre(st,w[0],w[1],{t:w[3]*RAD,a:w[4],r:w[5],lat:st.lat},st.f.lines[w[2]]);if(curves.size>900)curves.clear();curves.set(key,c)}return c}
 const chains={}
 function chain(f,dir){return chains[f.key+dir]??=trace(f.d[dir].start,f.d[dir].ops)}

 // 조각들을 하나로 잇는다. 조각 = {c, rev(선을 거꾸로), back(차 머리가 선 반대), v(빠르기), f(층) 또는 ramps}
 function compose(kind,parts){
  let n=0;for(const p of parts)n+=p.c.n
  const P={kind,n:0,X:new Float64Array(n),Z:new Float64Array(n),H:new Float64Array(n),K:new Float32Array(n),Y:new Float32Array(n),V:new Float32Array(n),S:new Float64Array(n),G:new Int8Array(n),A:new Int8Array(n),B:new Int8Array(n).fill(-1),turn:[],marks:{},zones:[]}
  let k=0,s=0
  for(const p of parts){
   const c=p.c,gear=(!!p.rev===!!p.back)?1:-1
   if(p.mark)P.marks[p.mark]=max(0,k-1)
   let r=0,seg=1
   for(let q=0;q<c.n;q++){
    const i=p.rev?c.n-1-q:q
    if(q)s+=abs(c.S[i]-c.S[p.rev?i+1:i-1])
    else if(k&&gear===P.G[k-1])continue
    else if(k)P.turn.push(k-1)
    P.X[k]=c.X[i];P.Z[k]=c.Z[i];P.H[k]=c.H[i]+(p.back?PI:0);P.K[k]=p.back?-c.K[i]:c.K[i];P.S[k]=s;P.G[k]=gear
    if(p.ramps){
     // 램프 위 어디쯤인지 재서 높이와 겹을 정한다
     let R=ramps[p.ramps[r]],t=0
     for(;;){
      let bd=1e9;for(let e=max(1,seg-1);e<R.pts.length&&e<seg+4;e++){const a=R.pts[e-1],b=R.pts[e],L=R.s[e]-R.s[e-1]||1e-6,u=((c.X[i]-a[0])*(b[0]-a[0])+(c.Z[i]-a[1])*(b[1]-a[1]))/L/L,uu=e===1?u:max(0,u),v=e===R.pts.length-1?uu:min(1,uu),d=hypot(a[0]+(b[0]-a[0])*v-c.X[i],a[1]+(b[1]-a[1])*v-c.Z[i]);if(d<bd-1e-9){bd=d;seg=e;t=R.s[e-1]+v*L}}
      if(t>R.L+3.5&&r+1<p.ramps.length){r++;R=ramps[p.ramps[r]];seg=1;continue}
      break
     }
     const e=max(1,min(R.pts.length-1,seg)),u=max(0,min(1,(t-R.s[e-1])/(R.s[e]-R.s[e-1]||1)))
     P.Y[k]=t<0?R.pts[0][2]:t>R.L?R.pts.at(-1)[2]:R.pts[e-1][2]+(R.pts[e][2]-R.pts[e-1][2])*u
     const down=R.way==='down',lo=FLOORS.indexOf(R.lo),hi=FLOORS.indexOf(R.hi),fa=down?hi:lo,fb=down?lo:hi,ly=LAYER[R.id]
     let A=ly,B=-1
     if(t<14&&fa>=0){A=fa;if(t>8)B=ly}else if(t>R.L-14&&fb>=0){A=fb;if(t<R.L-8)B=ly}
     P.A[k]=A;P.B[k]=B
     P.V[k]=t>-1&&t<R.L+1?SPEED.ramp:SPEED.lane
     if(abs(c.K[i])>.11)P.V[k]=min(P.V[k],SPEED.corner)
    }else{P.Y[k]=p.f.y;P.A[k]=p.f.fi;P.V[k]=abs(c.K[i])>.09?min(p.v,SPEED.corner):p.v}
    k++
   }
  }
  P.n=k;P.len=s
  // 서는 곳에서 0, 미리 줄이기
  const V=P.V,stop=new Set([k-1]);for(const t of P.turn){stop.add(t)}
  for(let i=k-1;i>=0;i--){if(stop.has(i))V[i]=0;else if(P.S[i+1]>P.S[i])V[i]=min(V[i],sqrt(V[i+1]**2+2*BRAKE*.8*(P.S[i+1]-P.S[i])))}
  if(parts.at(-1).open){for(let i=k-1;i>=0&&V[i]<SPEED.ramp-.01;i--)V[i]=SPEED.ramp}
  for(const t of P.turn)V[t+1]=max(V[t+1],.5)
  return P
 }
 // 차가 덮는 칸을 처음 덮는 때/마지막 덮는 때로 정리한다
 function cover(P){
  const k=KINDS[P.kind],hw=k.w/2+.02,f=k.l-k.ro+.02,b=k.ro+.02,n=P.n,list=[];if(++tick>65000){tick=1;stamp.fill(0)}
  const px=[0,0,0,0],pz=[0,0,0,0]
  for(let i=0;i<n;i++){
   const s=sin(P.H[i]),c=cos(P.H[i]),x=P.X[i],z=P.Z[i]
   px[0]=x+c*hw+s*f;pz[0]=z-s*hw+c*f;px[1]=x-c*hw+s*f;pz[1]=z+s*hw+c*f;px[2]=x-c*hw-s*b;pz[2]=z+s*hw-c*b;px[3]=x+c*hw-s*b;pz[3]=z-s*hw-c*b
   const j0=max(0,floor((min(...pz)-GZ)/CG)),j1=min(NZ-1,floor((max(...pz)-GZ)/CG))
   for(let j=j0;j<=j1;j++){
    const z0=GZ+j*CG,z1=z0+CG;let lo=1e9,hi=-1e9
    for(let q=0;q<4;q++){const r=(q+1)&3,ax=px[q],az=pz[q],bx=px[r],bz=pz[r]
     if(az>=z0&&az<=z1){if(ax<lo)lo=ax;if(ax>hi)hi=ax}
     if((az<z0)!==(bz<z0)){const v=ax+(bx-ax)*(z0-az)/(bz-az);if(v<lo)lo=v;if(v>hi)hi=v}
     if((az<z1)!==(bz<z1)){const v=ax+(bx-ax)*(z1-az)/(bz-az);if(v<lo)lo=v;if(v>hi)hi=v}}
    if(hi<lo)continue
    const i0=max(0,floor((lo-GX)/CG)),i1=min(NX-1,floor((hi-GX)/CG))
    for(let L=0;L<2;L++){const ly=L?P.B[i]:P.A[i];if(ly<0)continue
     const o=ly*NN+j*NX;for(let e=i0;e<=i1;e++){const q=o+e;if(stamp[q]!==tick){stamp[q]=tick;first[q]=last[q]=i;list.push(q)}else last[q]=i}}
   }
  }
  const E0=P.E0=new Uint32Array(n+1),L0=P.L0=new Uint32Array(n+1),E=P.E=new Uint32Array(list.length),Q=P.Q=new Uint32Array(list.length)
  for(const q of list){E0[first[q]+1]++;L0[last[q]+1]++}
  for(let i=0;i<n;i++){E0[i+1]+=E0[i];L0[i+1]+=L0[i]}
  const e=E0.slice(),l=L0.slice();for(const q of list){E[e[first[q]]++]=q;Q[l[last[q]]++]=q}
  return P
 }
 const idxAt=(P,s)=>{let a=0,b=P.n-1;while(a<b){const m=(a+b)>>1;if(P.S[m]<s)a=m+1;else b=m}return a}
 function boxHit(P,i,r){ // 차 네모와 똑바른 네모가 겹치나
  const k=KINDS[P.kind],hw=k.w/2+.1,s=sin(P.H[i]),c=cos(P.H[i]),m=(k.l/2-k.ro),x=P.X[i]+s*m,z=P.Z[i]+c*m,hl=k.l/2+.1
  const rx=(r.x0+r.x1)/2,rz=(r.z0+r.z1)/2,a=(r.x1-r.x0)/2,b=(r.z1-r.z0)/2,dx=rx-x,dz=rz-z
  return abs(dx)<=a+hl*abs(s)+hw*abs(c)&&abs(dz)<=b+hl*abs(c)+hw*abs(s)&&abs(dx*s+dz*c)<=hl+a*abs(s)+b*abs(c)&&abs(dx*c-dz*s)<=hw+a*abs(c)+b*abs(s)
 }
 function zone(P,a,b,why){if(b>a)P.zones.push({a:max(0,a),b:min(P.n-1,b),why,t0:-1,on:false,off:0,cw:null,done:false})}
 function finish(P,f,span){
  // 갈림길
  const [ia,ib]=span
  for(const n of f.nodes){let a=-1;for(let i=ia;i<=ib+1;i++){const h=i<=ib&&boxHit(P,i,n);if(h&&a<0)a=i;if(!h&&a>=0){zone(P,a,idxAt(P,P.S[i-1]+GAP+.1),'갈림길');a=-1}}}
  P.zones.sort((p,q)=>p.a-q.a)
  const Z=[];for(const z of P.zones){const l=Z.at(-1);if(l&&z.a<=l.b+1){l.b=max(l.b,z.b);l.why+='+'+z.why}else Z.push(z)}
  P.zones=Z;P.zi=0
  cover(P)
  for(const z of Z){const set=new Set();for(let e=P.E0[z.a];e<P.E0[z.b+1];e++){const q=P.E[e];if(q<4*NN&&cwAt[q])set.add(floor(q/NN)*1000+cwAt[q]-1)}z.cw=[...set].map(v=>F[floor(v/1000)].cw[v%1000])}
  return P
 }

 // 들어와서 칸까지
 function pathIn(kind,st,w,start){
  const f=st.f,I=f.d.in,line=start?start.line:I.line,a0=start?start.a:I.a,[,m,li,,,,aj]=w
  const r=route(f,line,a0,(l,a)=>{if(l!==li)return null
   if(!m)return aj>=a?{cost:aj-a,to:aj}:null
   const to=max(aj,a);return to-aj<6&&to<=f.lines[li].L+1?{cost:to-a+(to-aj)*3,to}:null})
  if(!r)return null
  const lane=laneTrace(f,line,a0,r.list,r.to),c=wayCurve(st,w),parts=start?[]:[{c:chain(f,'in'),ramps:I.ramps}]
  parts.push({c:lane,f,v:SPEED.lane,mark:'floor'})
  if(m&&r.to-aj>.01)parts.push({c:trace(poseOn(f.lines[li],aj),[['L',r.to-aj]]),rev:1,f,v:SPEED.park,mark:'man'})
  parts.push({c,rev:1,back:c.back,f,v:SPEED.park,mark:m&&r.to-aj>.01?undefined:'man'})
  const P=compose(kind,parts);P.cost=r.cost
  // 주차 동작 덩어리: 뒤로 들어가면 지나쳐 갈 때부터 통째로 잡는다
  let a=P.marks.man
  if(m){const s0=P.S[a]-(r.to-(st.x-f.lines[li].x)*f.lines[li].ux-(st.z-f.lines[li].z)*f.lines[li].uz)-5.5;a=max(P.marks.floor,idxAt(P,s0))}else a=max(0,idxAt(P,P.S[a]-.4))
  zone(P,a,P.n-1,'주차')
  return finish(P,f,[P.marks.floor,P.n-1])
 }
 // 칸에서 땅 위까지
 function pathOut(kind,st,w){
  const f=st.f,O=f.d.out,[,m,li,,,,aj]=w,L=f.lines[li]
  let best=null
  const tryFrom=(a,ext)=>{const r=route(f,li,a,(l,b)=>l===O.line&&O.a>=b-.01?{cost:O.a-b}:null);if(r&&(!best||r.cost+ext*5<best.cost))best={...r,cost:r.cost+ext*5,a,ext}}
  tryFrom(aj,0)
  if(!m)for(const q of f.moves)if(q[0]===li&&q[2]<aj&&aj-q[2]<5.5&&q[2]>=0)tryFrom(q[2],aj-q[2])
  if(!m&&O.line===li&&O.a<aj&&aj-O.a<5.5)tryFrom(O.a,aj-O.a)
  if(!best)return null
  const c=wayCurve(st,w),parts=[{c,back:c.back,f,v:SPEED.park}]
  if(best.ext>.01)parts.push({c:trace([L.x+L.ux*aj,L.z+L.uz*aj,atan2(-L.ux,-L.uz)],[['L',best.ext]]),back:1,f,v:SPEED.park})
  parts.push({c:laneTrace(f,li,best.a,best.list,O.a),f,v:SPEED.lane,mark:'lane'})
  parts.push({c:chain(f,'out'),ramps:O.ramps,mark:'ramp',open:1})
  const P=compose(kind,parts);P.cost=best.cost
  zone(P,0,idxAt(P,P.S[P.marks.lane]+GAP+.15),'출차')
  // 올라오는 차 줄에 끼어드는 곳
  if(f.fi<3){const ops=f.d.out.ops,q=ops[0][0]==='L'&&ops[0][1]<1?0:0;let len=0,turns=0;for(const o of ops){len+=o[0]==='L'?o[1]:bend(o[1],o[2],o[3]).len;if(o[0]==='T'&&abs(o[1])>1.5){turns++;break}}
   zone(P,idxAt(P,P.S[P.marks.ramp]+(f.fi===1?10:0)),idxAt(P,P.S[P.marks.ramp]+len+GAP+.5),'합류')}
  return finish(P,f,[0,P.marks.ramp])
 }

 // ── 자리 잡기 ──
 const inside=(car,by)=>{const P=car.path;if(!P)return false;for(let e=P.L0[car.rel];e<P.L0[P.n]&&e<P.L0[car.rel]+60000;e++){const q=P.Q[e];if(own[q]===car.slot&&resv[q]===by)return true}return false}
 function cwBlocked(c,car){return c.on>0||(time-c.want<.4&&time>c.hold)}
 function cellBlock(q,car,memo){
  const o=own[q];if(o&&o!==car.slot&&!parked[o]){car.by=o;return 'car'}   // 서 있는 차는 칸 곡선을 뽑을 때 이미 피해 두었다
  if(q<4*NN&&pedc[q]){car.by=-1;return 'ped'}
  const r=resv[q];if(r&&r!==car.slot){if(memo.ok!==r){if(inside(car,r))memo.ok=r;else{car.by=r;return 'wait'}}}
  return null
 }
 function markResv(car,z,on){const P=car.path;for(let e=P.E0[z.a];e<P.E0[z.b+1];e++){const q=P.E[e];if(on){if(!resv[q])resv[q]=car.slot}else if(resv[q]===car.slot)resv[q]=0}z.on=on}
 function tryZone(car,z){
  const P=car.path,memo={};let bad=null
  for(const c of z.cw)if(cwBlocked(c,car)){bad='횡단';car.by=-1;if(car.wait>14&&c.hold<time-12){c.hold=time+7}break}
  if(!bad)for(let e=P.E0[z.a],n=P.E0[z.b+1];e<n;e++){bad=cellBlock(P.E[e],car,memo);if(bad){car.where=P.E[e];break}}
  if(!bad&&z.a===0)for(let e=0;e<P.E0[1];e++)if(P.E[e]<4*NN&&pedc[P.E[e]]){bad='ped';break}
  car.why=bad
  if(bad){
   if(z.t0<0)z.t0=time
   const w=time-z.t0
   if(!z.on&&w>5&&time>z.off){markResv(car,z,true);z.until=time+26}
   else if(z.on&&time>z.until){markResv(car,z,false);z.off=time+4+random()*4}
   return false
  }
  if(z.on)markResv(car,z,false)
  for(let e=P.E0[z.a],n=P.E0[z.b+1];e<n;e++)own[P.E[e]]=car.slot
  return true
 }
 function claim(car,sWant){
  const P=car.path;car.why=null
  while(car.c<P.n-1&&P.S[car.c]<sWant){
   const j=car.c+1;while(P.zi<P.zones.length&&P.zones[P.zi].b<j)P.zi++
   const z=P.zones[P.zi]
   if(z&&j>=z.a){if(!tryZone(car,z))return;car.c=z.b;P.zi++;continue}
   const memo={};let bad=null
   for(let e=P.E0[j];e<P.E0[j+1];e++){bad=cellBlock(P.E[e],car,memo);if(bad){car.where=P.E[e];break}}
   if(bad){car.why=bad;return}
   for(let e=P.E0[j];e<P.E0[j+1];e++)own[P.E[e]]=car.slot
   car.c=j
  }
 }
 function release(car,to){const P=car.path;for(;car.rel<to;car.rel++)for(let e=P.L0[car.rel];e<P.L0[car.rel+1];e++)if(own[P.Q[e]]===car.slot)own[P.Q[e]]=0}
 function dropAll(car){const P=car.path;for(let e=P.L0[car.rel];e<P.L0[P.n];e++)if(own[P.Q[e]]===car.slot)own[P.Q[e]]=0;for(const z of P.zones)if(z.on)markResv(car,z,false)}
 function setPath(car,P,force){
  if(car.path)dropAll(car)
  car.path=P;car.s=0;car.i=0;car.c=0;car.rel=0;car.ti=0;car.v=0;car.wait=0;car.hold=0;P.zi=0
  if(force)for(let e=0;e<P.E0[1];e++)own[P.E[e]]=car.slot
 }
 function pose(car){
  const P=car.path,i=car.i,u=P.S[i+1]>P.S[i]?(car.s-P.S[i])/(P.S[i+1]-P.S[i]):0,j=min(P.n-1,i+1),g=(a)=>a[i]+(a[j]-a[i])*u
  car.x=g(P.X);car.z=g(P.Z);car.y=g(P.Y);car.yaw=P.H[i]+wrap(P.H[j]-P.H[i])*u;car.k=g(P.K);car.gear=P.G[j]
  car.pitch=P.S[j]>P.S[i]?-atan2((P.Y[j]-P.Y[i])*car.gear,P.S[j]-P.S[i]):0
  const A=P.A[i];car.layer=A
 }
 // 차 한 대 한 걸음
 function drive(car,dt){
  const P=car.path,k=KINDS[car.kind]
  if(car.hold>0){car.hold-=dt;car.v=0;return}
  claim(car,car.s+car.v*car.v/(2*BRAKE)+car.v*dt*2+GAP+.8)
  const end=car.c===P.n-1?P.S[P.n-1]:max(car.s,P.S[car.c]-GAP),gs=car.ti<P.turn.length?P.S[P.turn[car.ti]]:1e9
  const stop=min(end,gs),d=stop-car.s
  const lim=P.V[car.i]+(P.V[min(P.n-1,car.i+1)]-P.V[car.i])*(P.S[car.i+1]>P.S[car.i]?(car.s-P.S[car.i])/(P.S[car.i+1]-P.S[car.i]):0)
  let v=min(car.v+ACC*dt,max(lim,.1),end<P.S[P.n-1]-.01?sqrt(2*BRAKE*max(0,d)):9)
  let ds=min(v*dt,d)
  car.brake=v<car.v-.02||ds<.004
  car.v=ds/dt;car.s+=ds;car.roll+=ds*P.G[min(P.n-1,car.i+1)]/k.wr;car.dist+=ds
  if(gs-car.s<.012&&car.ti<P.turn.length){car.s=gs;car.i=P.turn[car.ti]+1;car.ti++;car.hold=.9;car.v=0}
  while(car.i<P.n-2&&P.S[car.i+1]<=car.s&&!(car.ti<P.turn.length&&car.i+1>P.turn[car.ti]))car.i++
  release(car,car.i)
  if(ds/dt<.05&&car.s<P.S[P.n-1]-.02){car.wait+=dt;if(car.wait>stats.maxWait)stats.maxWait=car.wait}else if(car.wait>0){if(car.wait>30)stats.waits.push([round(time),car.id,round(car.wait),car.lastWhy]);car.wait=0}
  if(car.wait>0)car.lastWhy=car.why
  pose(car)
 }
 // ══ 사람 ══
 const cell=(x,z)=>floor((x-GX)/CG)+NX*floor((z-GZ)/CG)
 const NEAR=[],BODY=[];for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){if(hypot(i,j)*CG<=.56)NEAR.push(i+NX*j);if(hypot(i,j)*CG<=.3)BODY.push(i+NX*j)}
 const DIRS=[1,NX,-1,-NX,1+NX,-1+NX,-1-NX,1-NX]
 for(const f of F){
  // 몸 가운데가 다닐 수 있는 칸(가장자리에서 0.25 m 안쪽)만 추려 길을 만든다
  const w=f.walk,E=f.E=new Uint8Array(NN),id=f.id=new Int32Array(NN).fill(-1),at=[]
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=i+NX*j;if(w[k]&&w[k+1]&&w[k-1]&&w[k+NX]&&w[k-NX]&&w[k+1+NX]&&w[k-1+NX]&&w[k+1-NX]&&w[k-1-NX])E[k]=1}
  for(let k=0;k<NN;k++)if(E[k]){id[k]=at.length;at.push(k)}
  f.at=Int32Array.from(at);f.n=at.length;f.peds=[];f.fields=new Map()
  f.cost=new Uint8Array(f.n);for(let a=0;a<f.n;a++){const k=at[a];let e=0;for(let q=0;q<8;q++)if(!E[k+DIRS[q]])e++;f.cost[a]=e?16:10;if(w[k]===2)f.cost[a]+=5;if(w[k]===3)f.cost[a]+=6}
 }
 const cx=k=>GX+(k%NX+.5)*CG,cz=k=>GZ+(floor(k/NX)+.5)*CG
 function nearCell(f,x,z,r=6){const c=cell(x,z);if(f.id[c]>=0)return f.id[c];let b=-1,bd=1e9;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=c+i+NX*j,a=f.id[k];if(a===undefined||a<0)continue;const d=hypot(cx(k)-x,cz(k)-z);if(d<bd){bd=d;b=a}}return b}
 const buckets=Array.from({length:64},()=>[])
 function field(f,x,z,keep){
  const a=nearCell(f,x,z);if(a<0)throw Error('걷는 길에 안 닿음 '+f.key+' '+x.toFixed(1)+','+z.toFixed(1))
  let g=f.fields.get(a);if(g){g.used=steps;return g}
  const d=new Uint16Array(f.n).fill(65535);d[a]=0;buckets[0].push(a);let left=1,v=0
  while(left){const b=buckets[v&63];if(!b.length){v++;continue}
   const q=b.pop();left--;if(d[q]!==v)continue
   const k=f.at[q]
   for(let e=0;e<8;e++){const n=f.id[k+DIRS[e]];if(n<0)continue
    if(e>3&&(f.id[k+DIRS[e-4]]<0||f.id[k+DIRS[(e-3)&3]]<0))continue
    const c=v+round(f.cost[n]*(e>3?1.414:1));if(c<d[n]){d[n]=c;buckets[c&63].push(n);left++}}}
  g={d,a,used:steps,keep:!!keep}
  if(f.fields.size>140){let o=null,ok=null;for(const [k,q]of f.fields)if(!q.keep&&(!o||q.used<o.used)){o=q;ok=k}if(o)f.fields.delete(ok)}
  f.fields.set(a,g);return g
 }
 // 승강기 문 앞·정산기·기다리는 자리
 for(const f of F){
  const d=f.d;f.ev=[];f.pay=[];f.spots=[]
  for(const o of d.doors)if(o.ev){for(const s of [1,-1]){const x=o.x+(o.v?s*.75:0),z=o.z+(o.v?0:s*.75);if(f.walk[cell(x,z)]===4){f.ev.push({n:o.n,x,z,yaw:o.v?atan2(-s,0):atan2(0,-s),busy:0});break}}}
  for(const m of d.pay){const x=m[0]+m[2]*.75,z=m[1]+m[3]*.75;f.pay.push({x,z,nx:m[2],nz:m[3],yaw:atan2(-m[2],-m[3]),q:[]})}
  for(const m of f.pay){m.f=field(f,m.x,m.z,1)}
  // 정산기 옆 기다리는 자리
  for(const [n,x0,z0,x1,z1]of d.rooms){for(let x=x0+.8;x<x1-.6;x+=.95)for(let z=z0+.8;z<z1-.6;z+=.95){
   if(d.doors.some(o=>hypot(o.x-x,o.z-z)<1.7)||f.pay.some(m=>{const u=(x-m.x)*m.nx+(z-m.z)*m.nz,v=abs((x-m.x)*m.nz-(z-m.z)*m.nx);return v<.75&&u>-1&&u<5}))continue
   const a=f.id[cell(x,z)];if(a<0)continue
   let m=null,b=1e9;f.pay.forEach((p,i)=>{const e=p.f.d[a];if(e<b){b=e;m=i}})
   if(b<460)f.spots.push({x,z,m,d:b,by:null})}}
  for(const e of f.ev){e.f=field(f,e.x,e.z,1);const a=nearCell(f,e.x,e.z);let b=1e9;f.pay.forEach((p,i)=>{if(p.f.d[a]<b){b=p.f.d[a];e.m=i}});e.md=b}
  for(const s of f.stalls){
   const q=s.d/2+.62;s.px=s.x+s.fx*q;s.pz=s.z+s.fz*q
   const a=nearCell(f,s.px,s.pz);s.walk=1e9;if(a>=0)for(const e of f.ev)s.walk=min(s.walk,e.f.d[a])
   // 옆에 문 열 자리가 되는가(이웃 칸엔 가장 넓은 차가 서 있다고 봄). side[0]=칸이 보는 쪽에서 왼쪽
   s.room=s.side.map((o,i)=>{const sg=i?-1:1;let r=s.w/2-sg*s.lat;if(o.n!==undefined){const t=f.stalls[o.n];r+=t.w/2-.95+sg*t.lat}else r+=min(.8,o.free);return r})
  }
 }
 const gapKey=(st,i)=>{const n=st.side[i].n;return n===undefined?st.f.key+st.i+'s'+i:st.f.key+min(n,st.i)+'-'+max(n,st.i)}
 const locks=new Map()

 function mark(p){const f=p.f;if(!f){unmark(p);return}
  const k=cell(p.x,p.z)+f.fi*NN;if(p.mk===k)return
  unmark(p);for(const o of NEAR)pedc[k+o]++;p.mk=k}
 function unmark(p){if(p.mk>=0){for(const o of NEAR)pedc[p.mk+o]--;p.mk=-1}}
 function enter(p,f,x,z,yaw){p.f=f;p.x=x;p.z=z;if(yaw!==undefined)p.yaw=yaw;f.peds.push(p);mark(p)}
 function leave(p){if(!p.f)return;if(p.cw){p.cw.on--;p.cw=null}unmark(p);const a=p.f.peds;a.splice(a.indexOf(p),1);p.f=null}
 const crowdAt=(f,x,z,me,r)=>{for(const o of f.peds)if(o!==me&&abs(o.x-x)<r&&abs(o.z-z)<r&&hypot(o.x-x,o.z-z)<r)return o;return null}
 // 움직이는 차가 잡은 자리인가
 function carHere(f,x,z,p){
  const k=cell(x,z)+f.fi*NN;for(const o of BODY){const s=own[k+o];if(s&&!parked[s])return true}
  const r=resv[k];if(r&&!resv[cell(p.x,p.z)+f.fi*NN])return true
  return false
 }
 const WIDE=.47
 const HEADS=[0,.22,-.22,.5,-.5,.85,-.85,1.25,-1.25,1.7,-1.7]
 // 목표(gx,gz)까지 한 걸음. 도착하면 true
 function step(p,g,gx,gz,dt,slow){
  const f=p.f,dx=gx-p.x,dz=gz-p.z,D=hypot(dx,dz),vm=slow??p.pace
  if(D<.03){p.v=0;return true}
  let tx=gx,tz=gz
  if(D>1.1&&g){
   let a=nearCell(f,p.x,p.z,4);if(a<0)a=g.a
   let n=0;while(n++<6&&g.d[a]>0){const k=f.at[a];let b=a;for(let e=0;e<8;e++){const q=f.id[k+DIRS[e]];if(q>=0&&g.d[q]<g.d[b])b=q}if(b===a)break;a=b}
   if(g.d[a]>0){tx=cx(f.at[a]);tz=cz(f.at[a]);const L=hypot(tx-p.x,tz-p.z)||1,ox=tx-(tz-p.z)/L*.34,oz=tz+(tx-p.x)/L*.34
    // 오른쪽으로 걷기
    if(f.E[cell(ox,oz)]&&f.walk[cell(ox,oz)]===f.walk[f.at[a]]){tx=ox;tz=oz}}
  }
  const want=atan2(tx-p.x,tz-p.z),near=[]
  for(const o of f.peds)if(o!==p&&abs(o.x-p.x)<1.9&&abs(o.z-p.z)<1.9)near.push(o)
  let best=null,bs=-1e9
  const sp=min(vm,D/dt),tries=p.stuck>2.5?HEADS.length+6:HEADS.length
  for(let q=0;q<tries;q++){
   const h=want+(q<HEADS.length?HEADS[q]:(random()-.5)*2*PI),sx=sin(h),cz_=cos(h)
   for(let r=1;r>.3;r-=.55){
    const l=sp*r*dt,x=p.x+sx*l,z=p.z+cz_*l,k=cell(x,z),w=f.walk[k]
    if(!w)continue
    let c=null
    if(w===2){c=f.cw[cwAt[k+f.fi*NN]-1];if(c!==p.cw&&!cross(p,c))continue}
    if(carHere(f,x,z,p))continue
    let bad=false,soft=0
    const need=p.stuck>7?.41:WIDE
    for(const o of near){const d0=hypot(o.x-x,o.z-z);if(d0<need&&d0<hypot(o.x-p.x,o.z-p.z)+1e-6){bad=true;break}
     const ax=o.x+sin(o.yaw)*o.v*.55-(x+sx*sp*.55),az=o.z+cos(o.yaw)*o.v*.55-(z+cz_*sp*.55),d1=hypot(ax,az);if(d1<.62)soft+=(.62-d1)*2.6}
    if(bad)continue
    const e=wrap(h-want),score=cos(e)*r*1.35-soft-(f.E[k]?0:.25)-abs(wrap(h-p.yaw))*.12
    if(score>bs){bs=score;best={x,z,h,c,l}}
   }
  }
  if(!best||bs<-.55&&p.stuck<4){p.v=0;p.stuck+=dt;if(p.stuck>stats.longPed)stats.longPed=p.stuck;turnTo(p,want,dt);return false}
  if(best.c!==p.cw){if(p.cw)p.cw.on--;p.cw=best.c;if(best.c)best.c.on++}
  if(hypot(gx-best.x,gz-best.z)<D-.2*best.l)p.stuck=max(0,p.stuck-dt*2);else p.stuck+=dt*.4
  p.x=best.x;p.z=best.z;p.v=best.l/dt;p.walked+=best.l;turnTo(p,best.h,dt);mark(p)
  return false
 }
 function turnTo(p,h,dt){const d=wrap(h-p.yaw),m=5.5*dt;p.yaw=wrap(p.yaw+max(-m,min(m,d)))}
 // 횡단보도: 차가 잡고 있으면 기다린다. 기다리는 사람이 있으면 새 차는 못 들어온다
 function cross(p,c){
  let mine=false
  for(const q of c.cells){if(own[q]&&!parked[own[q]]){c.want=time;return false}if(resv[q])mine=true}
  if(c.on>0&&time>c.hold)return true
  if(mine)return false
  if(time<c.hold)return false
  return true
 }
 // 칸 옆 좁은 틈: 곧은 줄로만 걷는다
 function line(p,x,z,dt,v){
  const dx=x-p.x,dz=z-p.z,D=hypot(dx,dz);if(D<.02){p.x=x;p.z=z;p.v=0;mark(p);return true}
  const l=min(D,v*dt),nx=p.x+dx/D*l,nz=p.z+dz/D*l
  const o=crowdAt(p.f,nx,nz,p,.45);if(o&&hypot(o.x-nx,o.z-nz)<hypot(o.x-p.x,o.z-p.z)-1e-6&&!(o.car===p.car&&p.stuck>6)){p.v=0;p.stuck+=dt;return false}
  const k=cell(nx,nz)+p.f.fi*NN;for(const q of BODY){const s=own[k+q];if(s&&!parked[s]){p.v=0;p.stuck+=dt;return false}}
  p.stuck=0;p.x=nx;p.z=nz;p.v=l/dt;p.walked+=l;turnTo(p,atan2(dx,dz),dt);mark(p);return D-l<.02
 }

 // ── 차 옆 자리 계산: 차 안 좌석, 문 밖, 칸 앞 ──
 const world=(car,l,v)=>[car.x+cos(car.yaw)*l+sin(car.yaw)*v,car.z-sin(car.yaw)*l+cos(car.yaw)*v]
 function seats(car){
  const k=KINDS[car.kind],st=car.stall,out=car.mode===1            // out: 차 머리가 차로 쪽
  // 차의 왼쪽이 칸의 side 0 인가 1 인가
  const rl=st.room[out?0:1]-k.w/2,rr=st.room[out?1:0]-k.w/2
  const okL=rl>=.5||rl>=rr,okR=rr>=.5||rr>rl
  return {k,rl,rr,okL,okR,side:s=>s==='L'?(out?0:1):(out?1:0)}
 }
 const SEAT=[['L',1],['R',1],['R',0],['L',0],['R',0]]              // 운전석, 조수석, 뒤 오른쪽, 뒤 왼쪽, 뒤 가운데
 function spot(car,seat){
  const g=seats(car),k=g.k;let [sd,front]=SEAT[seat];if(sd==='L'?!g.okL:!g.okR)sd=sd==='L'?'R':'L'
  const sg=sd==='L'?1:-1,room=sd==='L'?g.rl:g.rr,v=front?k.wb*.5:k.wb*.13,lat=sg*(k.w/2+max(.24,min(room/2,.42)))
  const st=car.stall,out=car.mode===1,ends=out?k.l-k.ro:-k.ro,edge=(st.d/2+.1)
  const [ox,oz]=world(car,lat,v-.22),[ix,iz]=world(car,sg*k.w*.22,v)
  // 칸 앞(보행로 위) 점
  const u=(ox-st.x)*st.sx+(oz-st.z)*st.sz,q=st.d/2+.62
  return {sd,door:(sd==='L'?0:1)+(front?0:2),ox,oz,ix,iz,fx:st.x+st.fx*q+st.sx*u,fz:st.z+st.fz*q+st.sz*u,gap:gapKey(st,g.side(sd)),open:Math.asin(min(.9,(min(room,1)-.05)/(front?1.05:.95)))}
 }

 // ── 할 일 목록: 사람마다 순서대로 하나씩 ──
 const T={
  wait:(p,t,dt)=>(t.t-=dt)<=0,
  until:(p,t)=>t.f(p),
  call:(p,t)=>{t.f(p);return true},
  lock:(p,t)=>{const o=locks.get(t.k);if(o&&o!==p)return false;locks.set(t.k,p);return true},
  unlock:(p,t)=>{if(locks.get(t.k)===p)locks.delete(t.k);return true},
  door:(p,t,dt)=>{const c=p.car,i=t.i,to=t.to,d=dt/1*max(.35,abs(t.open||.6));c.doors[i]+=max(-d,min(d,to-c.doors[i]));p.v=0;return abs(c.doors[i]-to)<1e-3},
  trunk:(p,t,dt)=>{const c=p.car,d=dt/1.3;c.trunk+=max(-d,min(d,t.to-c.trunk));p.v=0;return abs(c.trunk-t.to)<1e-3},
  out:(p,t,dt)=>{const o=t.o;if(!p.f){if(crowdAt(p.car.stall.f,o.ox,o.oz,p,.45)||carHere(p.car.stall.f,o.ox,o.oz,{x:o.ox,z:o.oz}))return false;enter(p,p.car.stall.f,o.ix,o.iz,p.car.yaw+(o.sd==='L'?PI/2:-PI/2));p.x0=o.ix;p.z0=o.iz;t.u=0;p.inside=true;p.pose='out'}
   t.u=min(1,t.u+dt/t.t);const e=t.u*t.u*(3-2*t.u);p.x=o.ix+(o.ox-o.ix)*e;p.z=o.iz+(o.oz-o.iz)*e;mark(p);if(t.u>=1){p.inside=false;p.pose='walk';return true}return false},
  in:(p,t,dt)=>{const o=t.o;if(t.u===undefined){t.u=0;p.inside=true;p.pose='in'}
   t.u=min(1,t.u+dt/t.t);const e=t.u*t.u*(3-2*t.u);p.x=o.ox+(o.ix-o.ox)*e;p.z=o.oz+(o.iz-o.oz)*e;turnTo(p,p.car.yaw,dt);mark(p);if(t.u>=1){leave(p);p.inside=false;p.pose='sit';return true}return false},
  line:(p,t,dt)=>line(p,t.x,t.z,dt,t.v||.75),
  walk:(p,t,dt)=>{if(!t.g)t.g=field(p.f,t.x,t.z,t.keep);if(t.hold&&t.hold(p)){p.v=0;return false}return step(p,t.g,t.x,t.z,dt)},
  face:(p,t,dt)=>{turnTo(p,t.h,dt);p.v=0;return abs(wrap(p.yaw-t.h))<.05},
  load:(p,t,dt)=>{p.v=0;p.pose='load';turnTo(p,t.h,dt);t.t-=dt;if(t.t<=0){p.pose='walk';p.bag=false;p.car.bag=true;return true}return false},
  emerge:(p,t)=>{const e=t.e;if(crowdAt(p.home,e.x,e.z,p,.6))return false;enter(p,p.home,e.x,e.z,wrap(e.yaw+PI));p.pose='walk';return true},
  vanish:(p,t)=>{leave(p);p.pose='away';return true},
  pay:(p,t,dt)=>{const m=t.m,i=m.q.indexOf(p),x=m.x+m.nx*.72*i,z=m.z+m.nz*.72*i
   if(i>0||t.left===undefined){if(t.gi!==i){t.gi=i;t.g=field(p.f,x,z,1)}if(!step(p,t.g,x,z,dt))return false;turnTo(p,m.yaw,dt);p.v=0;if(i>0)return false;t.left=t.t}
   turnTo(p,m.yaw,dt);p.v=0;p.pose='pay';if((t.left-=dt)>0)return false
   p.pose='walk';m.q.shift();return true},
 }
 function run(p,dt){
  for(let n=0;n<8&&p.todo.length;n++){const t=p.todo[0];if(!T[t.k0](p,t,dt))return;p.todo.shift();if(['walk','line','out','in','load','pay','door','trunk','face','wait'].includes(t.k0)&&n)return}
 }
 const task=(k0,o={})=>({k0,...o})
 function person(car,seat){const p={id:++pedId,car,seat,f:null,home:car.stall?.f||null,x:car.x,z:car.z,yaw:car.yaw,v:0,pace:1.12+random()*.28,stuck:0,walked:0,todo:[],mk:-1,cw:null,pose:'sit',bag:false,inside:false,role:'손님'};peds.push(p);stats.peds++;return p}

 // 차가 다 선 뒤: 한 명씩 내려 로비로
 function unload(car){
  const st=car.stall,f=st.f;car.turn=0
  car.people.forEach((p,i)=>{
   const o=spot(car,p.seat);p.home=f
   const a=nearCell(f,o.fx,o.fz);let e=null,b=1e9
   if(!i){for(const q of f.ev){const v=q.f.d[a]*(1+random()*.12);if(v<b){b=v;e=q}}car.ev=e}else e=car.ev
   p.todo=[task('until',{f:()=>car.turn===i}),task('lock',{k:o.gap}),task('door',{i:o.door,to:o.open,open:o.open}),task('out',{o,t:1.9+random()*.8}),task('door',{i:o.door,to:0,open:o.open}),
    task('call',{f:()=>car.turn++}),task('line',{x:o.fx,z:o.fz}),task('unlock',{k:o.gap}),task('walk',{x:e.x,z:e.z,keep:1}),task('face',{h:e.yaw}),task('wait',{t:.5}),task('vanish'),task('call',{f:()=>{car.away++;if(car.away===car.people.length){car.state='away';car.back=time+car.stay}}})]
  })
 }
 // 돌아오기: 승강기 → 정산기(한 명) → 다 같이 차로 → 짐 → 타기
 function comeBack(car){
  const st=car.stall,f=st.f,a=nearCell(f,st.px,st.pz);let m=null,b=1e9
  f.pay.forEach((q,i)=>{const v=q.f.d[a]+q.q.length*260;if(v<b){b=v;m=q;m.i=i}})
  const free=f.spots.filter(s=>s.m===m.i&&!s.by).sort((p,q)=>p.d-q.d),need=car.people.length-1
  if(free.length<need||m.q.length>5)return false
  const evs=f.ev.filter(e=>e.m===m.i).sort((p,q)=>p.md-q.md),e=evs[floor(random()*min(2,evs.length))]||f.ev[0]
  const bagged=random()<.8,rear=car.mode===0                       // rear: 짐칸이 차로 쪽이라 뒤에 설 수 있다
  car.state='return';car.aboard=0;car.paid=false
  const g=field(f,st.px,st.pz)
  car.people.forEach((p,i)=>{
   const o=spot(car,p.seat);p.bag=i===0&&bagged||random()<.25&&bagged;const todo=p.todo=[task('wait',{t:.2+i*1.3}),task('emerge',{e})]
   if(!i){todo.push(task('call',{f:()=>m.q.push(p)}),task('pay',{m,t:tri(TIMES.pay)}),task('call',{f:()=>{car.paid=true}}))}
   else{const s=free[i-1];s.by=p;todo.push(task('walk',{x:s.x,z:s.z}),task('until',{f:p=>{p.v=0;return car.paid}}),task('wait',{t:.4+i*.5}),task('call',{f:()=>{s.by=null}}))}
   const board=[]
   const line2=(l,v)=>{const q=world(car,l,v);return {x:q[0],z:q[1]}}
   const busy=p=>{const h=locks.get(o.gap);return h&&h!==p&&hypot(p.x-o.fx,p.z-o.fz)<1.3+.5*i}
   if(!i&&bagged&&rear){
    // 짐칸 뒤에 서서 싣는다
    const q=line2(0,-KINDS[car.kind].ro-.62)
    board.push(task('walk',{x:q.x,z:q.z}),task('face',{h:car.yaw}),task('trunk',{to:1}),task('load',{t:tri(TIMES.load),h:car.yaw}),task('trunk',{to:0}))
   }
   board.push(task('walk',{x:o.fx,z:o.fz,hold:busy}),task('lock',{k:o.gap}))
   if(!i&&bagged&&!rear){
    // 뒤로 댄 차는 짐칸이 벽 쪽이라 뒷문으로 뒷자리에 싣는다
    const b=spot(car,o.sd==='L'?3:2);board.push(task('line',{x:b.ox,z:b.oz}),task('door',{i:b.door,to:b.open,open:b.open}),task('load',{t:tri(TIMES.bagSeat),h:car.yaw+(b.sd==='L'?-PI/2:PI/2)}),task('door',{i:b.door,to:0,open:b.open}))
   }
   board.push(task('line',{x:o.ox,z:o.oz}),task('door',{i:o.door,to:o.open,open:o.open}),task('in',{o,t:2+random()*.8}),task('door',{i:o.door,to:0,open:o.open}),task('unlock',{k:o.gap}),
    task('call',{f:()=>{if(++car.aboard===car.people.length){car.state='start';car.until=time+tri(TIMES.start)}}}))
   todo.push(...board)
  })
  return true
 }

 // ── 손님 차 만들기 ──
 const street=[]
 const kindOf=()=>{let r=random();for(let i=0;i<4;i++){r-=KINDS[i].share;if(r<0)return i}return 3}
 const sizeOf=()=>{const r=random();return r<.2?1:r<.65?2:r<.87?3:r<.97?4:5}
 function pickStall(f,kind,o={}){
  let best=null
  for(const s of f.stalls){
   if(s.car||s.t==='승차'||o.stall&&s.id!==o.stall)continue
   if(!o.stall){
    if(s.t==='경차'&&kind!==0)continue
    if(s.t==='장애인'&&o.need!=='장애인'||s.t==='임산부'&&o.need!=='임산부'||s.t==='전기차'&&o.need!=='전기차'||s.t==='VIP'&&o.need!=='VIP')continue}
   if(!s.way.some(w=>w[0]===kind&&(o.mode===undefined||w[1]===o.mode)))continue
   const score=s.walk*.03+random()*o.pickNoise-(s.t&&s.t===o.need?60:0)
   if(!best||score<best.score)best={s,score}
  }
  return best?.s
 }
 function arrive(o={}){
  const kind=o.kind??kindOf(),n=o.n??sizeOf(),r=random(),need=o.need??(r<.035?'장애인':r<.06?'임산부':r<.12?'전기차':r<.14?'VIP':'')
  // 층 고르기: 위층부터, 많이 찼으면 아래로
  let fs=o.floor?[F[FLOORS.indexOf(o.floor)]]:F.slice(1).map(f=>({f,w:f.free/f.stalls.length+random()*.28-f.fi*.09})).filter(q=>q.f.free/q.f.stalls.length>.06).sort((a,b)=>b.w-a.w).map(q=>q.f)
  for(const f of fs)for(let t=0;t<4;t++){
   const st=pickStall(f,kind,{...o,need,pickNoise:o.pickNoise??16});if(!st)break
   const ways=st.way.filter(w=>w[0]===kind&&(o.mode===undefined||w[1]===o.mode)).sort((a,b)=>(a[1]-b[1])*(random()<.6?1:-1))
   for(const w of ways){const p=pathIn(kind,st,w);if(!p)continue
    const out=pathOut(kind,st,w);if(!out)continue
    const car={id:++carId,slot:0,kind,stall:st,mode:w[1],way:w,n,state:'in',path:null,s:0,i:0,v:0,roll:0,dist:0,wait:0,hold:0,doors:[0,0,0,0],trunk:0,people:[],away:0,stay:(o.stay??7200+random()*3600)*(opt.stay??1),paint:floor(random()*12),lamp:{},cin:p}
    st.car=car;f.free--;street.push(car);return car}
   if(o.stall)break
   st.dud=(st.dud||0)+1
  }
  stats.turned++;return null
 }
 function spawnStreet(){
  const car=street[0];if(!car)return
  const P=car.cin;for(let e=P.E0[0],m=P.E0[min(P.n-1,14)];e<m;e++)if(own[P.E[e]])return
  street.shift();car.slot=freeSlots.length?freeSlots.pop():slots.length;slots[car.slot]=car
  setPath(car,P,1);car.cin=null;car.v=1.4;cars.push(car);stats.in++;stats.floors[car.stall.f.key].in++
  for(let i=0;i<car.n;i++)car.people.push(person(car,i))
  pose(car)
 }
 function gone(car){dropAll(car);car.path=null;slots[car.slot]=null;freeSlots.push(car.slot);cars.splice(cars.indexOf(car),1);stats.out++;stats.floors[car.stall.f.key].out++
  for(const p of car.people){const i=peds.indexOf(p);if(i>=0)peds.splice(i,1)}}
 function carTick(car,dt){
  switch(car.state){
   case 'in':drive(car,dt)
    if(car.s>=car.path.S[car.path.n-1]-.012&&car.v<.03){car.state='settle';car.until=time+2.2;car.v=0;parked[car.slot]=1;const P=car.path;release(car,P.n-1);car.i=P.n-2;car.s=P.len;pose(car);car.k=0}
    break
   case 'settle':if(time>=car.until){car.state='unload';unload(car)}break
   case 'away':if(time>=car.back&&steps%8===car.id%8)comeBack(car);break
   case 'start':if(time>=car.until){const P=pathOut(car.kind,car.stall,car.way);if(!P)throw Error('나갈 길 없음 '+car.stall.f.key+car.stall.id);
     setPath(car,P);car.state='out';car.left=false}break
   case 'out':{const b=car.c;drive(car,dt);if(car.c>0)parked[car.slot]=0
    if(!car.left&&car.i>=car.path.marks.lane+8){car.left=true;car.stall.car=null;car.stall.f.free++}
    if(car.s>=car.path.len-.3){parked[car.slot]=0;gone(car)}break}
  }
 }
 // 하루 손님 수(시간당 대수). open = 0 초 = 10:20
 const RATE=opt.rate??[[0,150],[1,230],[2.2,300],[4,300],[5.5,280],[7,200],[8.3,90],[8.7,0]]
 const lam=t=>{const h=t/3600;for(let i=1;i<RATE.length;i++)if(h<RATE[i][0]){const a=RATE[i-1],b=RATE[i];return a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0])}return 0}
 const plan=(opt.plan||[]).slice().sort((a,b)=>a.t-b.t)
 function tickAll(){
  const dt=STEPS;time+=dt;steps++
  while(plan.length&&plan[0].t<=time)arrive(plan.shift())
  if(!opt.plan&&random()<lam(time)*dt/3600*(opt.scale??1))arrive()
  spawnStreet()
  for(let i=cars.length-1;i>=0;i--)carTick(cars[i],dt)
  for(let i=0;i<peds.length;i++)if(peds[i].todo.length)run(peds[i],dt)
  if(steps%80===0)for(const f of F){const n=f.stalls.length-f.free;if(n>stats.floors[f.key].peak)stats.floors[f.key].peak=n}
 }
 // ── 바깥에서 쓰는 것 ──
 const live=()=>cars.map(c=>{const k=KINDS[c.kind],moving=c.state==='in'||c.state==='out',P=c.path,j=moving?min(P.n-1,c.i+12):0,t=moving?P.K[j]:0
  return {id:c.id,kind:k.n,floor:c.stall.f.key,x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch||0,v:c.v*(c.gear||1),gear:moving?c.gear:0,steer:atan((moving?c.k:0)*k.wb),roll:c.roll,doors:c.doors,trunk:c.trunk,state:c.state,stall:c.stall.id,mode:c.mode?'뒤로':'앞으로',paint:c.paint,
   lamp:{brake:moving&&!!c.brake,back:moving&&c.gear<0,hazard:c.state==='start'&&c.until-time<4||c.state==='out'&&!c.left&&c.gear<0,left:moving&&t>.05,right:moving&&t<-.05,head:moving||c.state==='start'},l:k.l,w:k.w,h:k.h,wb:k.wb,ro:k.ro,wait:c.wait}})
 const folk=()=>peds.filter(p=>p.f).map(p=>({id:p.id,car:p.car.id,role:p.role,floor:p.f.key,x:p.x,y:p.f.y,z:p.z,yaw:p.yaw,v:p.v,walked:p.walked,pose:p.pose,bag:p.bag,inside:p.inside,seat:p.seat,cw:p.cw?p.cw.id:null}))
 return {step(dt){if(!(dt>=0)||!isFinite(dt))return;acc+=dt;while(acc>=STEPS-1e-9){tickAll();acc-=STEPS}},
  cars:live,people:folk,stats,log,get time(){return time},get street(){return street.length},get waiting(){return cars.length},
  arrive,floors:F,_:{cars,peds,slots,own,resv,pedc,parked,pathIn,pathOut,F,locks,street}}
}
return {KINDS,SPEED,TIMES,bend,bendK,span,trace,trimOf,trim90,CORNER,stallPose,manoeuvre,wrap,create,FLOORS,CG,GX,GZ,NX,NZ,NN}
})()
