// 곡선 가구 모양 중 curve26.js(챗GPT)에 아직 없는 것(클로드 12/26). curve26.js 에 같은 이름이 생기면 저절로 그쪽을 씀(shops26.js NAME). 약속: r26/E/결과.md 3·6장
// Curve26T.build(kind,{R,w,d,h,levels,...}) → {parts:[{mat,position,normal,uv,index}], shelves:[{y,top,v0,v1}], tri}
// 좌표: 원점 = 가구 가운데 바닥, +X 가로(u), +Y 위, +Z 손님 쪽(v). R>0 오목(뒤 호 반지름), R<0 볼록, 0 곧음. 둥근 것(disc…)은 w = 지름.
;(function(G){
'use strict'
const {PI,abs,cos,sin,max,min,ceil,acos,hypot}=Math
function maker(o){
 const {R=0,d}=o,P={}
 const at=(u,v)=>{ // [X,Z,φ] φ = 가로 방향이 도는 각
  if(!R)return [u,v,0]
  if(R>0){const f=u/(R-d),r=R-(v+d/2);return [r*sin(f),R-d/2-r*cos(f),f]}
  const f=u/-R,r=-R+(v+d/2);return [r*sin(f),R-d/2+r*cos(f),-f]
 }
 const part=m=>P[m]||(P[m]={mat:m,position:[],normal:[],uv:[],index:[]})
 const push=(p,x,y,z,n,u,v)=>{p.position.push(x,y,z);p.normal.push(n[0],n[1],n[2]);p.uv.push(u,v);return p.position.length/3-1}
 const quad=(p,a,b,c,e,rev)=>rev?p.index.push(a,c,b,a,e,c):p.index.push(a,b,c,a,c,e)
 // 나누기: 호 가운데 어긋남 2 mm 안
 const cuts=(u0,u1)=>{if(!R)return 1;const r=abs(R)+(R<0?d:0),L=abs(u1-u0)/(R>0?R-d:-R);return max(1,ceil(L/(2*acos(max(-1,1-(o.tol||.002)/r)))))}
 // 단면(prof = [[v,y]…], 가로 +v·위 +y 로 볼 때 시계 반대)을 가로로 민 덩어리. skip = 안 그리는 변 번호
 function sweep(mat,prof,u0,u1,{skip=[],caps=true,open=false}={}){
  const p=part(mat),n=cuts(u0,u1),N=prof.length
  for(let i=0;i<N-(open?1:0);i++){
   if(skip.includes(i))continue
   const [v,y]=prof[i],[V,Y]=prof[(i+1)%N],L=hypot(V-v,Y-y);if(L<1e-6)continue
   const nv=(Y-y)/L,ny=-(V-v)/L;let prev=null
   for(let k=0;k<=n;k++){
    const u=u0+(u1-u0)*k/n,a=at(u,v),b=at(u,V),f=a[2],nn=[-sin(f)*nv,ny,cos(f)*nv]
    const A=push(p,a[0],y,a[1],nn,u,y+v),B=push(p,b[0],Y,b[1],nn,u,y+v+L)
    if(prev)quad(p,prev[0],A,B,prev[1]);prev=[A,B]
   }
  }
  if(caps&&!open)for(const s of [-1,1]){
   if(s<0&&caps==='right'||s>0&&caps==='left')continue
   const u=s<0?u0:u1,f=at(u,0)[2],nn=[s*cos(f),0,s*sin(f)],id=prof.map(([v,y])=>{const a=at(u,v);return push(p,a[0],y,a[1],nn,v,y)})
   for(let i=1;i<N-1;i++)s>0?p.index.push(id[0],id[i+1],id[i]):p.index.push(id[0],id[i],id[i+1])
  }
 }
 const box=(mat,u,v,y,W,D,H,o2)=>sweep(mat,[[v-D/2,y],[v+D/2,y],[v+D/2,y+H],[v-D/2,y+H]],u-W/2,u+W/2,o2)
 // 돌림 덩어리(가운데 cu,cv). prof = [[r,y]…] 아래→위로 적으면 겉이 바깥
 function turn(mat,prof,cu=0,cv=0,f0=0,f1=2*PI,cap=false){
  const p=part(mat),rm=max(...prof.map(a=>a[0])),n=max(rm<.05?8:12,ceil((f1-f0)/(2*acos(max(-1,1-.002/max(rm,.03))))))
  const [ox,oz,g]=at(cu,cv)
  for(let i=0;i<prof.length-1;i++){
   const [r,y]=prof[i],[S,Y]=prof[i+1],L=hypot(S-r,Y-y);if(L<1e-6)continue
   const nr=(Y-y)/L,ny=-(S-r)/L;let prev=null
   for(let k=0;k<=n;k++){
    const f=f0+(f1-f0)*k/n+g,c=sin(f),s=cos(f),nn=[c*nr,ny,s*nr]
    const A=push(p,ox+r*c,y,oz+r*s,nn,f*rm,y+r),B=push(p,ox+S*c,Y,oz+S*s,nn,f*rm,y+r+L)
    if(prev)quad(p,prev[0],A,B,prev[1]);prev=[A,B]
   }
  }
  if(cap)for(const [f,s] of [[f0+g,-1],[f1+g,1]]){ // 잘린 끝면
   const nn=[s*cos(f),0,-s*sin(f)],id=prof.map(([r,y])=>push(p,ox+r*sin(f),y,oz+r*cos(f),nn,r,y))
   for(let i=1;i<id.length-1;i++)s>0?p.index.push(id[0],id[i],id[i+1]):p.index.push(id[0],id[i+1],id[i])
  }
 }
 const post=(mat,u,v,y,r,H)=>turn(mat,[[r,y],[r,y+H],[0,y+H]],u,v)
 // 봉: 가로로 휜 둥근 막대
 function bar(mat,u0,u1,v,y,r=.013){const q=[];for(let i=0;i<8;i++)q.push([v+r*cos(i*PI/4),y+r*sin(i*PI/4)]);sweep(mat,q,u0,u1)}
 // 둥근 고리 봉
 function hoop(mat,rad,y,r=.013,cu=0,cv=0){const q=[];for(let i=8;i>=0;i--)q.push([rad+r*cos(i*PI/4),y-r*sin(i*PI/4)]);turn(mat,q.reverse().map(([a,b])=>[a,b]),cu,cv)}
 return {at,sweep,box,turn,post,bar,hoop,P}
}
const slab=(M,mat,w,d,y0,y1,v=0,o)=>M.box(mat,0,v,y0,w,d,y1-y0,o)
// 몸통 밑: 들어간 걸레받이
const toe=(M,w,d,h=.08,t=.045)=>slab(M,'dark',w-2*t,d-2*t,.008,h,0,{skip:[0,2]})
// 유리 상자 테: 위 모서리 금속 가는 띠 + 유리 네 면 + 윗유리
function vitrine(M,w,d,z,h){
 const t=.012
 for(const s of [-1,1]){
  M.sweep('glass',s>0?[[d/2-.004,z],[d/2-.004,h]]:[[-d/2+.004,h],[-d/2+.004,z]],-w/2,w/2,{open:true})
  M.box('metal',0,s*(d/2-t/2),h-t,w,t,t)
  for(const k of [-1,1])M.box('metal',k*(w/2-t/2),s*(d/2-t/2),z,t,t,h-z-t)
  M.box('metal',s*(w/2-t/2),0,h-t,t,d-2*t,t)
  M.box('light',0,s*(d/2-.03),h-t-.012,w-.06,.012,.01)
 }
 const [a,b]=[-w/2+.004,w/2-.004]
 for(const u of [a,b])M.sweep('glass',[[-d/2+t,z],[d/2-t,z],[d/2-t,h-t],[-d/2+t,h-t]],u-.0005,u+.0005,{skip:[0,1,2,3],caps:u===a?'left':'right'})
 M.sweep('glass',[[d/2-t,h-.003],[-d/2+t,h-.003]],-w/2+t,w/2-t,{open:true})
}
const K={
 // 양면 유리 진열장: 세로 홈 몸통 + 검은 천 바닥 + 위 유리
 case2(M,{w,d,h,levels}){
  const z=levels?.[0]?.[2]??h-.299
  toe(M,w,d,.075);slab(M,'wood',w-.02,d-.02,.075,z-.034,0,{skip:[2]})
  slab(M,'metal',w,d,z-.034,z-.018);slab(M,'velvet',w-.012,d-.012,z-.018,z,0,{skip:[0]})
  const n=max(2,Math.round(w/.6)) // 문짝 사이 가는 홈
  for(let i=1;i<n;i++)for(const s of [-1,1])M.box('dark',-w/2+w*i/n,s*(d/2-.0095),.09,.006,.003,z-.14,{skip:[0,2,s>0?3:1]})
  if(d>1)M.box('metal',0,0,z,w-.03,.008,.03)
  vitrine(M,w,d,z,h);return [{y:z,top:h-.02,v0:-d/2+.03,v1:d/2-.03}]
 },
 // 둥근 유리장
 discGlass(M,{w,h,levels}){
  const r=w/2,zs=(levels||[[0,0,h-.299]]).map(l=>l[2]).sort((a,b)=>a-b),z=zs[0]
  M.turn('dark',[[r-.06,.008],[r-.06,.08]]);M.turn('wood',[[r-.012,.08],[r-.012,z-.034]])
  M.turn('metal',[[r-.012,z-.034],[r,z-.034],[r,z-.018],[r-.006,z-.018]]);M.turn('velvet',[[r-.006,z-.018],[r-.006,z],[0,z]])
  for(const y of zs.slice(1)){const q=r*.56;M.turn('glass',[[0,y-.008],[q,y-.008],[q,y],[0,y]]);M.post('metal',0,0,z,.012,y-z)}
  M.turn('glass',[[r-.004,z],[r-.004,h-.012]]);M.turn('metal',[[r-.012,h-.012],[r,h-.012],[r,h],[r-.012,h]]);M.turn('light',[[r-.03,h-.02],[r-.018,h-.02],[r-.018,h-.012]])
  M.turn('glass',[[r-.012,h-.003],[0,h-.003]]);return zs.map((y,i)=>({y,top:h,v0:-r+.03,v1:r-.03}))
 },
 // 원형 2단(3단) 섬
 disc2(M,{w,h,levels,open}){
  const r=w/2,zs=(levels||[[0,0,h*.55],[0,0,h]]).map(l=>l[2]).sort((a,b)=>a-b),n=zs.length
  M.turn('dark',[[r-.07,.008],[r-.07,.07]])
  zs.forEach((z,i)=>{const q=i===0?r:(levels?.[i]?.[1]||r*(1-i/n*.8)),b=i===0?.07:zs[i-1]
   M.turn('paint',[[q-.03,b],[q-.03,z-.05]]);M.turn('metal',[[q-.03,z-.05],[q-.012,z-.05],[q-.012,z-.04]]);M.turn('wood',[[q-.03,z-.04],[q,z-.04],[q,z-.006],[q-.006,z],[i<n-1?(levels?.[i+1]?.[1]||r*(1-(i+1)/n*.8))-.04:0,z]])})
  return zs.map((y,i)=>({y,top:9,v0:-r,v1:r}))
 },
 // 원형 낮은 단
 podium(M,{w,h}){
  const r=w/2;M.turn('light',[[r-.05,.02],[r-.05,.04]]);M.turn('stone',[[r-.02,.04],[r-.02,.04],[r,.05],[r,h-.01],[r-.01,h],[0,h]]);M.turn('dark',[[r-.06,.005],[r-.06,.04]]);return [{y:h,top:9,v0:-r,v1:r}]
 },
 // 부채꼴 평대
 fan(M,{w,d,h}){
  toe(M,w,d,.08,.07);slab(M,'paint',w-.1,d-.1,.08,h-.06,0,{skip:[0,2]});slab(M,'metal',w-.04,d-.04,h-.06,h-.05)
  const e=.008;M.sweep('wood',[[-d/2+e,h-.05],[d/2-e,h-.05],[d/2,h-.05+e],[d/2,h-e],[d/2-e,h],[-d/2+e,h],[-d/2,h-e],[-d/2,h-.05+e]],-w/2,w/2);return [{y:h,top:9,v0:-d/2,v1:d/2}]
 },
 // 양면 화장품 카운터: 세로 골 서랍 몸통 + 돌 앞턱(.806) + 가운데 색 띠 몸 위 돌 윗단(1.049). 옛 네모 섬과 같은 높이·깊이라 상품이 제 높이에 놓임
 cosm(M,{w,d,levels}){
  const lo=levels?.[0]?.[2]??.806,hi=levels?.[1]?.[2]??1.049,D=.83,n=max(2,Math.round(w/.62)),x=w/2
  toe(M,w,d,.085,.05);slab(M,'paint',w-.03,d-.03,.085,lo-.036,0,{skip:[0,2]});slab(M,'dark',w-.02,d-.02,lo-.036,lo-.026,0,{skip:[2]});slab(M,'stone',w,d,lo-.026,lo)
  slab(M,'back',w-.09,D-.05,lo,hi-.028,0,{skip:[0,2]});slab(M,'light',w-.1,D-.03,hi-.034,hi-.028,0,{skip:[2]});slab(M,'stone',w-.05,D,hi-.028,hi)
  for(const s of [-1,1]){
   const v=s*(d/2-.0135),face=(m,u,W,y0,y1,q=v)=>M.sweep(m,s>0?[[q,y0],[q,y1]]:[[q,y1],[q,y0]],u-W/2,u+W/2,{open:true}),k=Math.round((w-.06)/.075)
   for(let i=0;i<k;i++)face('groove',-x+.03+(w-.06)*(i+.5)/k,.014,.1,lo-.05)
   for(let i=0;i<n;i++){const u=-x+w*(i+.5)/n;if(i)face('dark',u-w/n/2,.007,.09,lo-.038,v+s*.0008);M.box('metal',u+w/n*.36,s*(d/2-.006),lo-.19,.014,.016,.085)}
  }
  M.box('metal',0,0,hi,w-.09,.01,.022);return [{y:lo,top:9,v0:-d/2,v1:d/2},{y:hi,top:9,v0:-D/2,v1:D/2}]
 },
 // 양면 낮은 진열장(8·9층): 가운데 등판 + 양끝 옆판 + 앞뒤로 트인 선반(levels = 상품이 놓이는 높이) + 윗판
 gond2(M,{w,d,h,levels}){
  const zs=(levels||[[0,0,.112],[0,0,.454],[0,0,.796]]).map(l=>l[2]),t=.026
  toe(M,w,d,.085,.03);M.box('back',0,0,.085,w-2*t,.021,h-.029-.085,{skip:[0,2],caps:false})
  for(const s of [-1,1])M.box('wood',s*(w/2-t/2),0,.085,t,d,h-.029-.085,{skip:[0,2]})
  for(const z of zs){M.box('wood',0,0,z-.023,w-2*t,d-.012,.023,{skip:[0],caps:false});for(const s of [-1,1]){const v=s*(d/2-.0055);M.sweep('metal',s>0?[[v,z-.018],[v,z-.006]]:[[v,z-.006],[v,z-.018]],-w/2+t,w/2-t,{open:true})}}
  slab(M,'wood',w,d,h-.029,h);return [...zs.map((y,i)=>({y,top:zs[i+1]||h,v0:-d/2,v1:d/2})),{y:h,top:9,v0:-d/2,v1:d/2}]
 },
 // 부채꼴 이단평대: 아랫단 + 가운데 윗단
 fan2(M,{w,d,h,levels}){
  const lo=levels?.[0]?.[2]??h-.2,D=levels?.[1]?.[3]??d*.42,v=levels?.[1]?.[4]??0
  K.fan(M,{w,d,h:lo});slab(M,'paint',w-.06,D-.04,lo,h-.045,v,{skip:[0,2]});M.box('wood',0,v,h-.045,w-.02,D,.045);for(const s of [-1,1])M.box('metal',0,v+s*(D/2-.004),h-.052,w-.03,.006,.007);return [{y:lo,top:9,v0:-d/2,v1:d/2},{y:h,top:9,v0:v-D/2,v1:v+D/2}]
 },
 // 앞 낮은 단 + 뒤 높은 단(통판 몸, 나무 상판)
 step(M,{w,d,h,levels}){
  const lo=levels[0][2],D=levels[1][3],v=levels[1][4]
  K.fan(M,{w,d,h:lo});M.box('paint',0,v-.004,lo,w-.05,D-.03,h-.045-lo,{skip:[0,2]})
  M.box('metal',0,v+D/2-.012,h-.054,w-.03,.012,.009);const e=.008,b=v-D/2,f=v+D/2
  M.sweep('wood',[[b+e,h-.045],[f-e,h-.045],[f,h-.045+e],[f,h-e],[f-e,h],[b+e,h],[b,h-e],[b,h-.045+e]],-w/2,w/2);return [{y:lo,top:9,v0:v+D/2,v1:d/2},{y:h,top:9,v0:b,v1:f}]
 },
 // 호 행거
 rail(M,{w,d,h,levels}){
  const z=levels?.[0]?.[2]??h-.06,n=max(2,Math.round(w/1.5)+1),e=w/2-.05
  for(const s of [-1,1])M.box('metal',s*e,0,.012,.05,d-.04,.03)
  M.sweep('stone',[[-.17,.04],[.17,.04],[.17,.062],[.155,.07],[-.155,.07],[-.17,.062]],-w/2+.02,w/2-.02)
  for(let i=0;i<n;i++)M.post('metal',-e+2*e*i/(n-1),0,.07,.016,z-.07-.012);M.bar('metal',-w/2+.02,w/2-.02,0,z-.012,.0155);return [{y:z,top:9,v0:0,v1:0,rail:true},{y:.07,top:9,v0:-.17,v1:.17}]
 },
 // 원형 행거
 discRail(M,{w,h,levels}){
  const z=levels?.[0]?.[2]??h-.06,q=levels?.[0]?.[1]||w/2-.27,r=min(q+.02,w/2-.05)
  M.turn('stone',[[r-.02,.01],[r,.02],[r,.045],[r-.01,.055],[0,.055]]);M.post('metal',0,0,.055,.028,h-.055);M.hoop('metal',q,z-.012,.0155)
  for(let i=0;i<4;i++){const f=i*PI/2+PI/4;M.spoke('metal',0,q,f,z-.012)};M.turn('wood',[[0,h-.02],[.12,h-.02],[.12,h],[0,h]]);return [{y:z,top:9,v0:0,v1:0,rail:true}]
 },
 // 반달장: 평평한 등이 뒤(-v), 둥근 쪽이 손님 쪽
 half(M,{w,h,levels}){
  const r=w/2,zs=(levels||[[0,0,h]]).map(l=>l[2]).sort((a,b)=>a-b),v=-r/2
  zs.forEach((z,i)=>{const b=i?zs[i-1]:.07,q=levels?.[i]?.[1]||r*(1-.28*i);M.turn('paint',[[0,b],[q-.03,b],[q-.03,z-.04],[0,z-.04]],0,v,-PI/2,PI/2,true);M.turn('wood',[[0,z-.04],[q,z-.04],[q,z],[0,z]],0,v,-PI/2,PI/2,true)})
  M.turn('dark',[[r-.08,.008],[r-.08,.07]],0,v,-PI/2,PI/2);return zs.map(y=>({y,top:9,v0:v,v1:v+r}))
 },
 // 쇼윈도 낮은 단
 win(M,{w,d,h}){
  if(h>.2){slab(M,'dark',w-.1,d-.1,.005,.05,0,{skip:[0,2]});for(const s of [-1,1])M.box('light',0,s*(d/2-.045),.04,w-.1,.008,.012)}
  slab(M,'stone',w,d,h>.2?.05:.008,h-.012,0,{skip:[2]});const e=.012;M.sweep('stone',[[-d/2,h-e],[d/2,h-e],[d/2-e,h],[-d/2+e,h]],-w/2,w/2,{skip:[0]});return [{y:h,top:9,v0:-d/2,v1:d/2}]
 },
 // 원호 계산대: 앞판 세로 홈 + 돌 상판, 직원 쪽은 빈 선반
 desk(M,{w,d,h}){
  slab(M,'dark',w-.06,d-.08,.008,.08,-.01,{skip:[0,2]})
  M.sweep('wood',[[d/2-.05,.08],[d/2-.02,.08],[d/2-.02,h-.06],[d/2-.05,h-.06]],-w/2+.02,w/2-.02)
  const n=Math.round(w/.075);for(let i=0;i<n;i++)M.box('groove',-w/2+w*(i+.5)/n,d/2-.0195,.1,.014,.004,h-.2,{skip:[0,2,3]})
  for(const s of [-1,1])M.box('wood',s*(w/2-.02),-.01,.08,.03,d-.08,h-.14)
  for(const y of [.1,.46])M.box('paint',0,-.03,y,w-.07,d-.1,.022);if(w>1.5)M.box('paint',0,-.03,.122,.022,d-.12,h-.185)
  M.box('metal',0,d/2-.018,h-.075,w-.02,.012,.012);const e=.006
  M.sweep('stone',[[-d/2+e,h-.06],[d/2-e,h-.06],[d/2,h-.06+e],[d/2,h-e],[d/2-e,h],[-d/2+e,h],[-d/2,h-e],[-d/2,h-.06+e]],-w/2,w/2);return [{y:h,top:9,v0:-d/2,v1:d/2}]
 },
 // 양면 선반장(가운데 등판)
 shelf2(M,{w,d,h,levels}){
  const ys=[...new Set((levels||[[0,0,.12],[0,0,.5],[0,0,.86]]).map(l=>l[2]))].sort((a,b)=>a-b)
  toe(M,w,d,.08,.04);M.box('back',0,0,.08,w-.04,.024,h-.12)
  for(const s of [-1,1])M.box('wood',s*(w/2-.012),0,.08,.024,d-.02,h-.12)
  const m=Math.round(w/1.2);for(let i=1;i<m;i++)M.box('wood',-w/2+w*i/m,0,.08,.018,d-.06,h-.12)
  for(const y of ys)for(const s of [-1,1]){M.box('wood',0,s*(d/4+.004),y-.022,w-.048,d/2-.028,.022);M.box('metal',0,s*(d/2-.009),y-.03,w-.048,.006,.032)}
  M.box('wood',0,0,h-.04,w,d,.04);return ys.map((y,i)=>({y,top:(ys[i+1]||h)-.04,v0:-d/2+.02,v1:d/2-.02}))
 },
 // 낮은 책장·한 면 선반장
 shelf1(M,{w,d,h,levels,first=true,last=true}){
  const ys=[...new Set((levels||[]).map(l=>l[2]))].sort((a,b)=>a-b),m=Math.max(1,Math.round(w/1.2))
  slab(M,'dark',w-.02,d-.06,.008,.08,-.01,{skip:[0,2]});M.box('back',0,-d/2+.014,.08,w-.02,.026,h-.12)
  for(let i=0;i<=m;i++){if(i===0&&!first||i===m&&!last)continue;M.box('wood',-w/2+.014+(w-.028)*i/m,0,.08,.028,d-.008,h-.12)}
  for(const y of ys){M.box('wood',0,.012,y-.024,w-.056,d-.034,.024);M.box('metal',0,d/2-.007,y-.03,w-.056,.008,.03)}
  M.box('wood',0,0,h-.04,w,d,.04);M.box('light',0,d/2-.05,h-.046,w-.1,.02,.006);return ys.map((y,i)=>({y,top:(ys[i+1]||h)-.04,v0:-d/2+.03,v1:d/2-.01}))
 },
 rail1(M,o){ // 벽장(옷 봉)
  const {w,d,h,rails=[h-.3]}=o,s=K.shelf1(M,o);for(const y of rails)M.bar('metal',-w/2+.05,w/2-.05,0,y-.014,.014);return s
 },
 glass1(M,o){const s=K.shelf1(M,o),{w,d,h}=o;M.sweep('glass',[[d/2-.002,.1],[d/2-.002,h-.05]],-w/2+.03,w/2-.03,{open:true});return s},
 // 가림벽
 part(M,{w,d,h}){slab(M,'metal',w,d+.01,.004,.07);slab(M,'paint',w,d,.07,h-.03);slab(M,'metal',w,d+.01,h-.03,h);const n=Math.round(w/1.2);for(let i=1;i<n;i++)for(const s of [-1,1])M.box('metal',-w/2+w*i/n,s*(d/2+.001),.07,.008,.004,h-.1);return []},
 // 곡선 벤치
 bench(M,{w,d,h}){
  slab(M,'wood',w-.12,d-.12,.06,h-.11,0,{skip:[0,2]});slab(M,'dark',w-.2,d-.2,.006,.06,0,{skip:[0,2]});const e=.03,z=h-.11
  M.sweep('cloth',[[-d/2+.01,z],[d/2-.01,z],[d/2,z+.02],[d/2,h-e],[d/2-e,h],[-d/2+e,h],[-d/2,h-e],[-d/2,z+.02]],-w/2,w/2);return [{y:h,top:9,v0:-d/2,v1:d/2}]
 },
 // 둥근 도넛 화장품 바: gap = 드나드는 틈(라디안, 뒤 -v 쪽)
 ring(M,{w,d,h,levels,gap=.46}){
  const r=w/2,q=r-d,z=levels?.[0]?.[2]??.9,a=-PI+gap/2,b=PI-gap/2,m=r-d*.42
  M.turn('dark',[[q+.05,.01],[r-.05,.01],[r-.05,.08],[q+.05,.08]],0,0,a,b,true)
  M.turn('paint',[[q+.02,.08],[r-.02,.08],[r-.02,z-.05],[q+.02,z-.05],[q+.02,.08]],0,0,a,b,true)
  M.turn('metal',[[r-.03,z-.05],[r-.008,z-.05],[r-.008,z-.04]],0,0,a,b)
  M.turn('stone',[[q,z-.04],[r,z-.04],[r,z],[q,z],[q,z-.04]],0,0,a,b,true)
  if(h>z+.1){M.turn('paint',[[q+.01,z],[q+.16,z],[q+.16,h-.02],[q+.01,h-.02],[q+.01,z]],0,0,a,b,true);M.turn('metal',[[q,h-.02],[q+.18,h-.02],[q+.18,h],[q,h],[q,h-.02]],0,0,a,b,true)}
  return [{y:z,top:h,v0:0,v1:0}]
 }
}
// 원형 행거 살
function build(kind,opt){
 if(opt.lv)opt={...opt,levels:opt.lv}
 const M=maker(opt)
 M.spoke=(mat,r0,r1,f,y)=>{const p=M.P[mat],w=.008,c=sin(f),s=cos(f);if(!p)return
  const q=[[-w,-w],[w,-w],[w,w],[-w,w]];for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],nx=(a[0]+b[0])/2/w,ny=(a[1]+b[1])/2/w,k=p.position.length/3
   for(const [r,e] of [[r0,a],[r1,a],[r1,b],[r0,b]]){p.position.push(r*c+e[0]*s,y+e[1],r*s-e[0]*c);p.normal.push(nx*s,ny,-nx*c);p.uv.push(r,e[0])}
   p.index.push(k,k+1,k+2,k,k+2,k+3)}}
 const f=K[kind];if(!f)throw Error('곡선 가구 이름 모름: '+kind)
 const shelves=f(M,opt),parts=Object.values(M.P).filter(p=>p.index.length)
 return {parts,shelves,tri:parts.reduce((n,p)=>n+p.index.length/3,0)}
}
G.Curve26T={list:Object.keys(K),build}
})(typeof window==='undefined'?globalThis:window)
