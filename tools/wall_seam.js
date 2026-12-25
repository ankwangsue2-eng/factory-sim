// 벽 틈 검사(광수 12/25 "벽마다 다 벌어져 있고"): 게임이 실제로 그리는 세로면(마감판·모서리 띠·유리·칸막이·피팅룸·문틀까지)을
// 높이 0.3·1.1·2.2 m에서 자른 선분 위에서 잰다. 자료 = tools/wall_faces.js 가 뽑은 faces_<층>.json
//   node tools/wall_seam.js [-v] faces_3F.json ...
//  ① 틈   : 벽 끝마다 0.5 m 앞에서 촘촘히 쏜 선이 두 벽 사이(3 mm~40 cm)로 빠져나가는 자리. 벽 다 선 상태 + 앞벽이 낮아지는 여덟 방향
//  ② 샘   : 방 안 점들에서 빙 돌려 쏜 선으로 같은 것을 한 번 더(①이 놓친 것까지)
//  ③ 턱   : 벽·마감판 끝이 옆 벽 앞면 밖으로 12 mm~12 cm 삐져나온 것
//  ④ 높이 : 맞닿은 두 마감판(또는 두 벽)의 윗선이 8 mm~25 cm 다른 것
const fs=require('fs'),path=require('path'),{abs,hypot,sin,cos,atan2,PI,min,max,floor,round,ceil}=Math
const SIDE=process.argv.includes('--side') // 곁틈: 문틀·칸막이 문·유리벽·진열장과 벽 사이 5 mm~10 cm
const DEEP=SIDE?.05:.2 // 이만큼 더 깊어야 틈으로 침(가구 뒤 얕은 틈까지)
const V=process.argv.includes('-v'),files=process.argv.slice(2).filter(a=>a!=='-v'&&!a.startsWith('--'))
const allow=(()=>{try{return JSON.parse(fs.readFileSync(path.join(__dirname,'wall_seam_ok.json'),'utf8'))}catch(e){return{}}})()
function load(f){
 const WH=/_B1/.test(f)?2.6:/_B/.test(f)?2.35:2.9 // 벽 윗선: 지하 1층 2.66, 지하 2~5층 2.4 m
 const low15=/_15F/.test(f) // 15층은 벽이 늘 1.2 m
 const d=JSON.parse(fs.readFileSync(f,'utf8')),S=[[],[],[]]
 for(let [x,z,X,Z,h,fv,id,nx,nz,y0,y1,al]of d.out){
  if(/_B1/.test(f)&&/shell|prop/.test(d.names[id][0])){nx=-nx;nz=-nz} // 지하 1층 벽은 면이 뒤집혀 있음(양면으로 그림)
  const n=d.names[id],L=hypot(X-x,Z-z);if(L<.002)continue
  const glass=n[4]||al<0,wall=low15?/마감/.test(n[0])&&y0<.1&&y1>1.15:y0<.6&&y1>1.9&&(y1-y0>1.4)
  // 앞벽 낮추기: 1~4 = 그 방향 벽(1.2 m로), 5~8 = 문 위 벽, 13~16 = 걸린 것
  const k=floor((fv-1)/4),low=!/faces_B/.test(f)&&fv>.5&&fv<16.5&&k!==2?round(fv-4*k):0
  S[h].push({esc:/^(ESC|EV)\b|lift banks|escal|진열품/i.test(n[0]),tall:low15?/마감/.test(n[0])&&y1>1.15:y1>=WH,skin:n[3]===0&&!glass&&/finish/.test(n[0]),x,z,X,Z,L,u:(X-x)/L,v:(Z-z)/L,nx,nz,one:n[3]===0&&!glass,back:n[3]===1&&!glass,low,glass,wall:wall||glass&&y1-y0>1.4,y0,y1,id,inC:n[6]})
 }
 // 같은 줄에 겹친 조각을 하나로(세모 둘로 나뉜 네모, 가까이/멀리 두 벌)
 for(let h=0;h<3;h++){const M=new Map(),O=[]
  for(const s of S[h]){const ax=abs(s.Z-s.z)<.00016?0:abs(s.X-s.x)<.00016?1:-1;if(ax<0){O.push(s);continue}
   const k=[ax,round((ax?s.x:s.z)*1000),s.one?round(s.nx*4)+'_'+round(s.nz*4):'',s.low,s.id,s.wall,round(s.y1*50),round(s.y0*5)].join();if(!M.has(k))M.set(k,[]);M.get(k).push(s)}
  for(const L of M.values()){const ax=abs(L[0].u)<.5,P=L.map(s=>ax?[min(s.z,s.Z),max(s.z,s.Z),s]:[min(s.x,s.X),max(s.x,s.X),s]).sort((p,q)=>p[0]-q[0]);let c=null
   const put=()=>{const b=c[2],w=ax?(b.x+b.X)/2:(b.z+b.Z)/2;O.push({...b,x:ax?w:c[0],X:ax?w:c[1],z:ax?c[0]:w,Z:ax?c[1]:w,u:ax?0:1,v:ax?1:0,L:c[1]-c[0]})}
   for(const p of P){if(c&&p[0]<=c[1]+.0004)c[1]=max(c[1],p[1]);else{if(c)put();c=[p[0],p[1],p[2]]}}put()}
  S[h]=O}
 return {S,names:d.names,outer:d.outer,cell:null}
}
function grid(S,c=1){
 const H=new Map()
 S.forEach((s,i)=>{const n=max(1,ceil(s.L/(c*.5))),q=new Set();for(let k=0;k<=n;k++)q.add(floor((s.x+s.u*s.L*k/n)/c)*4096+floor((s.z+s.v*s.L*k/n)/c)+2048);for(const k of q){if(!H.has(k))H.set(k,[]);H.get(k).push(i)}})
 return (x,z,r)=>{const o=new Set();for(let a=floor((x-r)/c);a<=floor((x+r)/c);a++)for(let b=floor((z-r)/c);b<=floor((z+r)/c);b++)for(const i of H.get(a*4096+b+2048)||[])o.add(i);return o}
}
// 선 하나 [ox,oz] 방향 (dx,dz): 가장 가까운 선분
const vis=(s,dx,dz)=>s.one?dx*s.nx+dz*s.nz<0:s.back?dx*s.nx+dz*s.nz>0:true
function fan(S,idx,ox,oz,a0,a1,step,R,off){
 const n=round((a1-a0)/step)+1,D=new Float64Array(n).fill(R),W=new Int32Array(n).fill(-1),full=a1-a0>2*PI-.01
 for(const i of idx){
  const s=S[i];if(off&&s.low&&off[s.low])continue
  const e=.0008,px=s.x-s.u*e-ox,pz=s.z-s.v*e-oz,qx=s.X+s.u*e-ox,qz=s.Z+s.v*e-oz/* 자리 반올림(0.1 mm)만큼 이어 봄 */
  let t0=atan2(pz,px),t1=atan2(qz,qx),d=t1-t0;if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI
  let b=d<0?t0+d:t0,w=abs(d);while(b<a0)b+=2*PI;while(b-2*PI>=a0)b-=2*PI
  for(const g of [b-2*PI,b]){
   const i0=max(0,ceil((g-a0)/step-1e-7)),i1=min(n-1,floor((g+w-a0)/step+1e-7))
   for(let k=i0;k<=i1;k++){
    const dx=cos(a0+k*step),dz=sin(a0+k*step);if(!vis(s,dx,dz))continue
    const c=dx*s.v-dz*s.u;if(abs(c)<1e-9)continue
    const r=(px*s.v-pz*s.u)/c;if(r>.0005&&r<D[k]){D[k]=r;W[k]=i}
   }}
 }
 return {D,W,n}
}
// 부채꼴에서 좁은 틈: 양옆이 벽인데 사이만 0.25 m 넘게 더 멀리 가는 구간
function slits(S,F,ox,oz,a0,step,cb,at,fine){
 const {D,W,n}=F
 for(let i=1;i<n;i++){
  if(!(D[i]>D[i-1]+DEEP)||W[i-1]<0||!S[W[i-1]].wall)continue
  const A=i-1,ax=ox+D[A]*cos(a0+A*step),az=oz+D[A]*sin(a0+A*step)
  for(let j=i+1;j<n;j++){
   const bx=ox+D[j]*cos(a0+j*step),bz=oz+D[j]*sin(a0+j*step),g=hypot(bx-ax,bz-az)
   if((j-A)*step*D[A]>.6)break
   const face=(k)=>{const s=S[W[k]];return cos(a0+k*step)*s.nx+sin(a0+k*step)*s.nz<.02}/* 벽 속에서 본 것은 뺌 */
   if(W[j]>=0&&g<.4&&D[j]<D[j-1]-DEEP/2&&S[W[j]].wall&&face(A)&&face(j)){
    // 사이 선들이 정말 두 끝을 잇는 줄보다 0.2 m 넘게 뒤로 가나
    let deep=true;for(let k=i;k<j;k++){const t=(k-A)/(j-A);if(D[k]<D[A]*(1-t)+D[j]*t+DEEP){deep=false;break}}
    // 거의 나란히 스친 선: 뒤에 맞은 면이 양 끝 가운데 하나와 같은 면이면 틈이 아님
    if(deep)for(let k=i;k<j&&deep;k++){const m=S[W[k]];if(m)for(const [X,Z]of [[ax,az],[bx,bz]]){const t=max(0,min(m.L,(X-m.x)*m.u+(Z-m.z)*m.v));if(hypot(m.x+t*m.u-X,m.z+t*m.v-Z)<.012)deep=false}}
    if(deep&&g>.003){const p=at(ax,az,ox,oz),q=p&&at(bx,bz,ox,oz);if(q&&p){const G=fine?fine(a0+A*step,a0+j*step):g;if(G>.003)cb((ax+bx)/2,(az+bz)/2,min(g,G),p,q)}}
    break
   }
   if(W[j]>=0&&D[j]<D[A]+DEEP)break
  }
 }
}
// 찾은 틈을 120배 촘촘히 다시 재서 진짜 벌어진 폭(비스듬히 스친 선이 부풀린 값이 아닌)을 낸다
const finer=(S,I,ox,oz,R,off)=>(a,b)=>{const n=160,st=(b-a)/n,F=fan(S,I,ox,oz,a,b,st,R,off),D=F.D,m=F.n;let best=0
 for(let i=1;i<m;i++)if(D[i]>D[i-1]+DEEP*.75){for(let j=i;j<m;j++)if(D[j]<D[i-1]+DEEP*.75||j===m-1){const p=a+(i-1)*st,q=a+j*st;best=max(best,hypot(D[i-1]*cos(p)-D[j]*cos(q),D[i-1]*sin(p)-D[j]*sin(q)));i=j;break}}
 return best}
function pip(x,z,P){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r}
// 카메라 방위 0~7(45°씩): 낮아지는 벽 방향
const states=[null];for(let q=0;q<8;q++){const o=[0,0,0,0,0];for(let k=0;k<4;k++)if(cos(q*PI/4-k*PI/2)>.5)o[k+1]=1;o.q=q;states.push(o)}
function check(f){
 const G=load(f),level=path.basename(f).replace(/^faces_|\.json$/g,''),hits=new Map(),ok=(allow[level]||[]),out={틈:[],턱:[],높이:[],예외:0}
 const HN=[.3,1.1,2.2]
 // 벽으로 칠 것: 바닥부터 2.9 m 넘게 서고 0.35 m 넘게 이어진 면(진열장·유리 살·에스컬레이터 뺌). 띠는 뒤 마감판이 이어지면 벽
 const solidAt=(S,near,x,z,off,ox,oz)=>{let r=null;for(const i of near(x,z,.05)){const s=S[i];if(!vis(s,x-ox,z-oz)||s.esc||s.glass||off&&s.low&&off[s.low]||s.y0>.6||!s.tall||s.L<.35)continue
   const t=max(0,min(s.L,(x-s.x)*s.u+(z-s.z)*s.v));if(hypot(s.x+t*s.u-x,s.z+t*s.v-z)<.009){if(s.skin)return s;r=r||s}}return r}/* 마감판이 있으면 마감판으로 */
 const sideAt=(S,near,x,z,off,ox,oz)=>{let r=null;for(const i of near(x,z,.05)){const s=S[i];if(!vis(s,x-ox,z-oz)||s.esc||s.y0>.35||s.y1-s.y0<1.4||s.y1<1.75)continue
   const t=max(0,min(s.L,(x-s.x)*s.u+(z-s.z)*s.v));if(hypot(s.x+t*s.u-x,s.z+t*s.v-z)<.004&&(!r||s.tall&&!r.tall))r=s}return r}
 // 두 면이 실제로 떨어진 거리(비스듬히 본 폭이 아니라)
 const apart=(a,b)=>{const d=(p,q,s)=>{const t=max(0,min(s.L,(p-s.x)*s.u+(q-s.z)*s.v));return hypot(s.x+t*s.u-p,s.z+t*s.v-q)};return min(d(a.x,a.z,b),d(a.X,a.Z,b),d(b.x,b.z,a),d(b.X,b.Z,a))}
 const add=(kind,x,z,g,a,b,h,st)=>{
  if(SIDE){g=min(g,apart(a,b));if(kind!=='틈'||g<.005||g>.1||!(a.tall&&!a.glass)&&!(b.tall&&!b.glass)||(a.tall&&!a.glass)&&(b.tall&&!b.glass))return
   // 일부러 있는 여유: 지하 문짝 둘레(문틀 판 두께 포함 8 cm까지)·벽에 붙인 문틀 판의 안 그려진 뒷면(판 두께 2~4 cm), 지하 창고 선반 기둥(3 cm 굵기·높이 1.91 m)이 벽 앞에 선 것
   if(/^B[2-5]$/.test(level)&&(g<=.04||g<=.08&&[a,b].some(s=>/\.leaf\.solid/.test(G.names[s.id][0]))||[a,b].some(s=>abs(s.y0-.025)<.004&&abs(s.y1-1.91)<.006)))return}
  if(kind==='틈'&&st==='낮춤'&&!(a.skin&&b.skin)&&(g>.06||!a.skin&&!b.skin))return // 낮아진 벽 위로 보이는 것(벽 두께만큼)은 틈이 아님
  if(ok.some(o=>hypot(o[0]-x,o[1]-z)<(o[2]||.4))){out.예외++;return}
  const k=round(x/.35)+','+round(z/.35);let c=null
  for(const [m,v]of hits)if(v.kind===kind&&hypot(v.x-x,v.z-z)<.42){c=v;break}
  if(!c)hits.set(kind+k,c={kind,x,z,g:0,h:new Set(),st:new Set(),n:0,a:G.names[a.id][0],b:G.names[b.id][0]})
  c.n++;if(g>c.g){c.g=g;c.a=G.names[a.id][0]||G.names[a.id][7];c.b=G.names[b.id][0]||G.names[b.id][7]}c.h.add(HN[h]);c.st.add(st)
 }
 for(let h=0;h<3;h++){
  const S=G.S[h],near=grid(S),R=6
  // ① 벽 끝마다
  const ends=new Map();S.forEach((s,i)=>{if(!s.wall||!s.inC||s.glass)return;for(const e of [0,1]){const x=e?s.X:s.x,z=e?s.Z:s.z,k=round(x*200)+','+round(z*200);if(!ends.has(k))ends.set(k,{x,z})}})
  const from=(ox,oz,R)=>{if(G.outer&&!pip(ox,oz,G.outer))return null;const I=near(ox,oz,R);for(const i of near(ox,oz,.1)){const s=S[i],t=max(0,min(s.L,(ox-s.x)*s.u+(oz-s.z)*s.v));if(hypot(s.x+t*s.u-ox,s.z+t*s.v-oz)<.06)return null}
   // 벽 속(양쪽 면 사이)에서 쏜 것은 뺌: 여덟 방향 가운데 셋 넘게 가장 가까운 벽을 뒤에서 봄
   let back=0;const I0=near(ox,oz,.8);for(let q=0;q<8;q++){const dx=cos(q*PI/4+.2),dz=sin(q*PI/4+.2);let b=.8,m=null;for(const i of I0){const s=S[i];if(s.one||s.glass||!s.tall&&s.y1<2.5)continue;const c=dx*s.v-dz*s.u;if(abs(c)<1e-6)continue
     const r=((s.x-ox)*s.v-(s.z-oz)*s.u)/c,t=((s.x-ox)*dz-(s.z-oz)*dx)/c;if(r>0&&r<b&&t>=-.001&&t<=s.L+.001){b=r;m=dx*s.nx+dz*s.nz}}if(m>0)back++}
   return back>2?null:I}
  const done=new Set()
  for(const {x,z}of ends.values()){
   const kk=round(x/.03)+','+round(z/.03);if(done.has(kk))continue;done.add(kk)
   for(let q=0;q<8;q++){
    const a=q*PI/4+.13,ox=x-cos(a)*.62,oz=z-sin(a)*.62,I=from(ox,oz,1.9);if(!I)continue
    const st=.0022,w=.42
    for(const off of h===2&&!SIDE?states:[null]){
     if(off){// 이 선 방향(a)을 보는 카메라는 반대쪽(a+π)에 있다. 그 카메라에서 낮아지는 벽만 뺀다
      if(cos(a+PI-off.q*PI/4)<.6)continue}
     const F=fan(S,I,ox,oz,a-w,a+w,st,1.9,off);slits(S,F,ox,oz,a-w,st,(X,Z,g,A,B)=>{if(hypot(X-x,Z-z)<.45&&A.inC)add('틈',X,Z,g,A,B,h,off?'낮춤':'섬')},(p,q,X0,Z0)=>(SIDE?sideAt:solidAt)(S,near,p,q,off,X0,Z0),finer(S,I,ox,oz,1.9,off))
    }
   }
  }
  // ② 방 안 점 (1.5 m 간격)
  const xs=S.map(s=>s.x),zs=S.map(s=>s.z);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const s of S)if(s.inC){x0=min(x0,s.x);x1=max(x1,s.x);z0=min(z0,s.z);z1=max(z1,s.z)}
  for(let x=x0+.71;x<x1;x+=1.5)for(let z=z0+.67;z<z1;z+=1.5){
   const I=from(x,z,6);if(!I)continue
   for(const off of h===2&&!SIDE?[null,states[2],states[4],states[6],states[8]]:[null]){
    const c=off?off.q*PI/4+PI:0,a0=off?c-PI/4:-PI,a1=off?c+PI/4:PI,F=fan(S,I,x,z,a0,a1,.0035,R,off)
    slits(S,F,x,z,a0,.0035,(X,Z,g,A,B)=>{if(g>.02&&A.inC)add('틈',X,Z,g,A,B,h,off?'낮춤':'섬')},(p,q,X0,Z0)=>(SIDE?sideAt:solidAt)(S,near,p,q,off,X0,Z0),finer(S,I,x,z,6,off))
   }
  }
  // ③ 삐져나온 끝 · ④ 윗선 (서 있는 벽·마감판만, 1.1 m에서)
  if(h===1){
   const plain=s=>s.wall&&!s.esc&&s.inC&&!s.glass&&s.L>.15&&s.tall
   S.forEach((s,i)=>{if(!plain(s))return
    for(const e of [0,1]){const x=e?s.X:s.x,z=e?s.Z:s.z,D=e?1:-1
     for(const j of near(x,z,.2)){const o=S[j];if(o===s||!plain(o))continue
      const c=s.u*o.v-s.v*o.u
      const E=min(hypot(o.x-x,o.z-z),hypot(o.X-x,o.Z-z))
      if(E<.012&&s.id===o.id&&abs(s.y1-o.y1)>.008&&!(abs(min(s.y1,o.y1)-3.5)<.002&&abs(max(s.y1,o.y1)-3.554)<.003)/* 13층 글판 뒤를 파낸 벽: 위 5.4 cm 조각을 따로 그림 */&&abs(s.y1-o.y1)<.25)add('높이',x,z,abs(s.y1-o.y1),s,o,h,'섬')
      if(abs(c)<.3||!o.one||!s.one)continue
      const k=((o.x-x)*o.v-(o.z-z)*o.u)/c*D,w=((o.x-x)*s.v-(o.z-z)*s.u)/c // 끝에서 상대 면까지(음수 = 이미 지나침)
      if(k<-.012&&k>-.12&&w>.02&&w<o.L-.02&&(s.u*o.nx+s.v*o.nz)*D>0
       // 끝이 다른 벽 면에 닿아 있거나(맞댄 줄) 벽 속이면 안 보임
       &&![...near(x,z,.05)].some(q=>{const m=S[q];if(m===s||!plain(m)||hypot(m.x-x,m.z-z)<.01||hypot(m.X-x,m.Z-z)<.01)return false;const t=(x-m.x)*m.u+(z-m.z)*m.v;return t>0&&t<m.L&&abs((x-m.x)*m.v-(z-m.z)*m.u)<.002}))add('턱',x,z,-k,s,o,h,'섬')
     }}})
  }
 }
 for(const v of hits.values())out[v.kind].push({x:+v.x.toFixed(2),z:+v.z.toFixed(2),cm:+(v.g*100).toFixed(1),h:[...v.h],st:[...v.st],a:v.a,b:v.b,n:v.n})
 for(const k of ['틈','턱','높이'])out[k].sort((a,b)=>b.cm-a.cm)
 return [level,out]
}
if(require.main===module){const all={};for(const f of files){const [l,o]=check(f);all[l]=o
 console.log(`${l.padStart(4)}  틈 ${String(o.틈.length).padStart(3)} (낮춤 보기에서만 ${o.틈.filter(t=>!t.st.includes('섬')).length})  삐져나옴 ${o.턱.length}  높이 ${o.높이.length}  예외 ${o.예외?'있음':'없음'}`)
 if(V)for(const k of ['틈','턱','높이'])for(const t of o[k])console.log('     ',k,t.x,t.z,t.cm+'cm',t.h.join('/'),t.st.join('/'),t.a,'|',t.b,'x'+t.n)}
 const j=process.argv.find(a=>a.startsWith('--json='));if(j)fs.writeFileSync(j.slice(7),JSON.stringify(all))}
module.exports={check}
