#!/usr/bin/env node
/* 푸드홀 물건 묶기: node tools/food_pack.cjs <결과.js> <propsBCD 폴더>
   쟁반·그릇·컵·숟가락은 GLB(C01·C02·C04)에서, 의자는 packs/market.js 를 화면 없이 돌려 게임이 그리는 꼭짓점 그대로 뽑음.
   점 하나 16바이트(props6 와 같은 틀). 재질 칸에 '먹으면 줄어드는 차례'를 같이 적어, 그리는 쪽이 남은 양(0~1) 하나로 국물 높이·건더기 수를 정함. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),vm=require('vm')
const [out,dir,hall,food4]=process.argv.slice(2);if(!dir){console.log('쓰기: node tools/food_pack.cjs <결과.js> <propsBCD 폴더> [hall26.js] [foods26.js]');process.exit(2)}
const RANGE=1.2,V=[],I=[],items={},{sin,cos,PI,min,max,abs,round,hypot}=Math
const oct=n=>{const l=abs(n[0])+abs(n[1])+abs(n[2])||1;let x=n[0]/l,y=n[1]/l;if(n[2]<0)[x,y]=[(1-abs(y))*(x<0?-1:1),(1-abs(x))*(y<0?-1:1)];return [x,y].map(v=>round((v*.5+.5)*255))}
/* 덩이 = {P,N,C(밝기 그대로인 색),U,I,m(재질 0~7),clear(비치면 짙기 0~1),code}
   code: 0 그대로 · 1 국물 · 2~11 건더기(차례로 없어짐, 국물 따라 내려감) · 12~14 반찬·휴지(.35/.7/.03 아래면 없음) · 15 다 먹은 뒤에만 */
function item(id,lods,extra={}){items[id]={...extra,l:lods.map(parts=>{const runs=[];for(const clear of [0,1]){const s=I.length;for(const p of parts)if(+(p.clear!=null)===clear){const base=V.length
  for(let i=0;i<p.P.length;i++){const h=p.P[i].map(v=>round(v/RANGE*32767)),c=p.C[i].map(v=>round(min(1,max(0,v))**(1/2.2)*255)),mat=p.m===6?6:p.clear!=null?128+(p.water?64:0)+round(p.clear*63):p.m|(p.code||0)<<3
   V.push([...h,...(p.U?.[i]||[.99,.99]).map(v=>round(v*65535)),...c,...oct(p.N[i]),mat])}
  for(const k of p.I)I.push(k+base)}
  if(I.length>s)runs.push([s/3,(I.length-s)/3,clear])}return runs})}}
// ───── GLB 읽기 → {장면이름:{부품이름:[덩이…]}} (이어진 세모끼리 나눔, 좌우는 이 엔진 손잡이에 맞춰 뒤집음)
function glb(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),R={}
 const acc=k=>{const a=j.accessors[k],w={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],[s,nm,q]={5126:[4,1,'readFloatLE'],5125:[4,1,'readUInt32LE'],5123:[2,65535,'readUInt16LE'],5121:[1,255,'readUInt8']}[a.componentType],v=j.bufferViews[a.bufferView],st=v.byteStride||w*s,o=(v.byteOffset||0)+(a.byteOffset||0),r=[];for(let i=0;i<a.count;i++){const e=[];for(let c=0;c<w;c++)e.push(bin[q](o+i*st+c*s)/(a.normalized?nm:1));r.push(e)}return r}
 for(const sc of j.scenes){const S=R[sc.name]={};const walk=k=>{const nd=j.nodes[k],t=nd.translation||[0,0,0],q=nd.rotation||[0,0,0,1],rot=v=>{const [x,y,z,w]=q,a=[2*(y*v[2]-z*v[1]),2*(z*v[0]-x*v[2]),2*(x*v[1]-y*v[0])];return [v[0]+w*a[0]+y*a[2]-z*a[1],v[1]+w*a[1]+z*a[0]-x*a[2],v[2]+w*a[2]+x*a[1]-y*a[0]]}
  if(nd.mesh!=null)for(const p of j.meshes[nd.mesh].primitives){const M=j.materials[p.material]||{},F=M.pbrMetallicRoughness||{},bf=F.baseColorFactor||[1,1,1,1],P=acc(p.attributes.POSITION).map(rot),N=acc(p.attributes.NORMAL).map(rot),C=acc(p.attributes.COLOR_0),U=acc(p.attributes.TEXCOORD_0),ix=acc(p.indices).map(v=>v[0]),rough=F.roughnessFactor??.8
   const m=(F.metallicFactor??0)>.5?4:rough<.3?3:rough<.5?2:rough<.7?1:0,clear=M.alphaMode==='BLEND'?bf[3]:null,id=new Map(),up=[],w=P.map(v=>{const k=v.map(x=>x.toFixed(5)).join();if(!id.has(k)){id.set(k,up.length);up.push(up.length)}return id.get(k)}),f=v=>{while(up[v]!==v)v=up[v]=up[up[v]];return v}
   for(let i=0;i<ix.length;i+=3){up[f(w[ix[i+1]])]=f(w[ix[i]]);up[f(w[ix[i+2]])]=f(w[ix[i]])}
   const G=new Map();for(let i=0;i<ix.length;i+=3){const r=f(w[ix[i]]);if(!G.has(r))G.set(r,{P:[],N:[],C:[],U:[],I:[],m,clear,see:new Map()});const g=G.get(r);for(let e=0;e<3;e++){const v=ix[i+e];if(!g.see.has(v)){g.see.set(v,g.P.length);g.P.push([-P[v][0],P[v][1],P[v][2]]);g.N.push([-N[v][0],N[v][1],N[v][2]]);g.C.push(C[v].slice(0,3).map((c,k)=>c*bf[k]));g.U.push([.99,.99])}g.I.push(g.see.get(v))}}
   const L=S[nd.name]||(S[nd.name]=[]);L.at=[-t[0],t[1],t[2]];for(const g of G.values())L.push(info(g))}
  for(const c of nd.children||[])walk(c)};for(const k of sc.nodes)walk(k)}
 return R}
function info(g){const lo=[9,9,9],hi=[-9,-9,-9],c=[0,0,0];for(const p of g.P)p.forEach((v,i)=>{lo[i]=min(lo[i],v);hi[i]=max(hi[i],v)});for(const q of g.C)q.forEach((v,i)=>c[i]+=v/g.C.length);return Object.assign(g,{lo,hi,c,mid:lo.map((v,i)=>(v+hi[i])/2),wide:max(hi[0]-lo[0],hi[2]-lo[2]),tall:hi[1]-lo[1],tri:g.I.length/3})}
const put=(L,at=L.at,f=null)=>L.map(g=>{const o={...g,P:g.P.map(p=>p.map((v,i)=>v+at[i]))};return info(f?f(o)||o:o)})
const paint=(g,c,k=.75)=>{const m=g.c.reduce((a,b)=>a+b)/3||1;g.C=g.C.map(q=>{const r=(q[0]+q[1]+q[2])/3/m;return c.map(v=>v*(1+(r-1)*k))});return info(g)}
// ───── 작은 모양 만들기
const mesh=(c,m=1,code=0)=>({P:[],N:[],C:[],I:[],m,clear:null,code,c})
function tri(g,a,b,c,col=g.c){const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...n)||1,k=g.P.length;for(const p of [a,b,c]){g.P.push(p);g.N.push(n.map(v=>v/l));g.C.push(col)}g.I.push(k,k+1,k+2)}
const quad=(g,a,b,c,d,col)=>{tri(g,a,b,c,col);tri(g,a,c,d,col)}
function box(g,x,y,z,w,h,d,ry=0,col,top=1){const C=cos(ry),S=sin(ry),p=(i,j,k)=>{const a=i*w/2*(j?top:1),b=k*d/2*(j?top:1);return [x+C*a+S*b,y+j*h,z-S*a+C*b]};const q=[[-1,1],[1,1],[1,-1],[-1,-1]];for(let e=0;e<4;e++){const [a,b]=q[e],[c,f]=q[(e+1)%4];quad(g,p(a,0,b),p(c,0,f),p(c,1,f),p(a,1,b),col)}quad(g,p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1),col)}
function lathe(g,x,z,prof,n,col,a0=0,a1=2*PI){const at=(r,y,t)=>[x+r*sin(t),y,z+r*cos(t)];for(let i=0;i<prof.length-1;i++)for(let k=0;k<n;k++){const t=a0+(a1-a0)*k/n,u=a0+(a1-a0)*(k+1)/n,[r,y]=prof[i],[s,v]=prof[i+1];if(r>1e-5)tri(g,at(r,y,t),at(r,y,u),at(s,v,u),col);if(s>1e-5)tri(g,at(r,y,t),at(s,v,u),at(s,v,t),col)}
 if(a1-a0<6.28)for(const [t,f] of [[a0,1],[a1,-1]])for(let i=1;i<prof.length-1;i++){const q=[at(prof[0][0],prof[0][1],t),at(prof[i][0],prof[i][1],t),at(prof[i+1][0],prof[i+1][1],t)];if(f<0)q.reverse();tri(g,...q,col)}}
function rod(g,x,y,z,len,r,ry,n,col,cap=col){const C=cos(ry),S=sin(ry),p=(e,t)=>{const a=e*len/2,h=r*sin(t),b=r*cos(t);return [x+C*a+S*b,y+h,z-S*a+C*b]};for(let k=0;k<n;k++){const t=2*PI*k/n,u=2*PI*(k+1)/n;quad(g,p(-1,t),p(-1,u),p(1,u),p(1,t),col);tri(g,p(1,0),p(1,t),p(1,u),cap);tri(g,p(-1,0),p(-1,u),p(-1,t),cap)}}
// ───── 쟁반과 그릇
const A=glb(path.join(dir,'models/C01_menu.glb')),B=glb(path.join(dir,'models/C02_used.glb')),PG=glb(path.join(dir,'models/C04_pager.glb')),BOWL=A['L0.gukbap'].bowl.at,LV=[0,1,2]
const scene=(k,l)=>A[`L${l}.${k}`]
// 그릇 덩이 나누기: 넓고 바닥까지 닿으면 그릇, 넓고 얇으면 테두리(어두움) 또는 국물
function dish(k,l,ink){const L=put(scene(k,l).bowl,[0,0,0]),w=max(...L.map(g=>g.wide)),bowl=[],solid=[];let soup=null
 for(const g of L){if(g.wide>w*.9&&g.lo[1]<.001||g.wide>w*.965)bowl.push(g);else if(g.wide>w*.7&&g.tall<.02&&k!=='donkatsu')soup=g;else solid.push(g)}
 const big=solid.filter(g=>g.tri>=(l===2?1:20)&&!(g.tall<.005)).sort((a,b)=>(a.mid[0]*1.3+a.mid[2])-(b.mid[0]*1.3+b.mid[2]));big.forEach((g,i)=>g.code=2+round(i/max(1,big.length-1)*8))
 for(const g of solid)if(!g.code){const n=big.slice().sort((a,b)=>hypot(a.mid[0]-g.mid[0],a.mid[2]-g.mid[2])-hypot(b.mid[0]-g.mid[0],b.mid[2]-g.mid[2]))[0];g.code=n?n.code:6}
 if(soup)soup.code=1;const o={bowl,solid,soup};ink?.(o,l);return [...bowl,...solid,...(soup?[soup]:[])].map(g=>info({...g,P:g.P.map(p=>p.map((v,i)=>v+BOWL[i]))}))}
const lum=g=>(g.c[0]+g.c[1]+g.c[2])/3,noodle=g=>g.c[0]>.85&&g.c[1]>.6&&g.c[1]<.75
const bowlTone=c=>o=>{for(const g of o.bowl)if(lum(g)>.2||g.tri>200||g.wide&&g.lo[1]<0)paint(g,c)}
const D={ // 이름: [바탕, 색 바꾸기, 국물 깊이, 바닥 폭 비율]
 gomtang:['gukbap',o=>{paint(o.soup,[.80,.70,.50])},.040,.62],
 kalguksu:['guksu',o=>{paint(o.soup,[.74,.55,.27])},.044,.60],
 ramen:['guksu',o=>{for(const g of o.bowl)paint(g,g.tall>.02?[.045,.05,.075]:[.55,.05,.03]);paint(o.soup,[.70,.40,.08])},.044,.60],
 jajang:['guksu',o=>{for(const g of o.solid)if(noodle(g))paint(g,[.085,.040,.018]);paint(o.soup,[.035,.016,.008])},.044,.60],
 jjamppong:['guksu',o=>{paint(o.soup,[.60,.085,.018]);for(const g of o.bowl)if(g.tall<.02)paint(g,[.02,.02,.02])},.044,.60],
 pho:['gukbap',o=>{for(const g of o.bowl)paint(g,g.tall>.02?[.03,.24,.18]:[.55,.72,.5]);paint(o.soup,[.78,.50,.17])},.040,.62],
 grill:['donkatsu',o=>{for(const g of o.solid)if(g.c[0]>.4&&g.c[1]<.5&&g.c[2]<.2&&g.lo[0]>-.12)paint(g,[g.c[0]*.55,g.c[1]*.5,g.c[2]*.5])},0,1],
 donkatsu:['donkatsu',null,0,1],
 naengmyeon:['guksu',o=>{for(const g of o.bowl)paint(g,[.55,.57,.60],.3);for(const g of o.solid)if(noodle(g))paint(g,[.40,.27,.17]);paint(o.soup,[.66,.58,.42])},.044,.60]}
const plate=l=>dish('donkatsu',l).filter(g=>!g.code)
const Y0=BOWL[1]+.004,own={
 tteokbokki(l){const L=plate(l),red=[.62,.055,.012],n=[14,10,6][l],s=mesh([.42,.03,.006],3,1);lathe(s,0,0,[[.081,Y0+.004],[.074,Y0+.013],[0,Y0+.014]],n);L.push(s)
  for(let i=0;i<9;i++){const g=mesh(i%3?red:[.72,.10,.03],2,2+i),t=i*2.4,r=.016+.046*Math.sqrt(i/9);rod(g,r*sin(t),Y0+.018+(i%2)*.006,r*cos(t),.052,.0095,t*1.7,[8,5,4][l],g.c);L.push(g)}
  for(let i=0;i<3;i++){const g=mesh([.66,.30,.07],1,4+i*3);box(g,.045*cos(i*2.1+.5),Y0+.02,.045*sin(i*2.1+.5),.045,.005,.034,i*1.3);L.push(g)}
  if(l<2){const g=mesh([.95,.90,.78],2,9),y=mesh([.95,.50,.05],1,9);lathe(g,.018,-.03,[[.021,Y0+.014],[.020,Y0+.026],[.012,Y0+.036],[0,Y0+.038]],10);lathe(y,.018,-.03,[[.010,Y0+.0378],[0,Y0+.0395]],8);L.push(g,y);for(let i=0;i<8;i++){const q=mesh([.10,.32,.05],1,3+i%6);box(q,.05*sin(i*2),Y0+.030,.05*cos(i*2.6),.009,.003,.005,i);L.push(q)}}
  return L},
 gimbap(l){const L=plate(l);for(let i=0;i<8;i++){const c=2+i,x=(i%4-1.5)*.043,z=i<4?-.026:.026,n=[12,8,6][l],g=mesh([.012,.028,.012],2,c),r=mesh([.93,.90,.80],1,c),y=Y0+.001;lathe(g,x,z,[[.021,y],[.021,y+.020],[.0195,y+.0205]],n);lathe(r,x,z,[[.0195,y+.0202],[0,y+.0206]],n);L.push(g,r);if(l<2)for(let k=0;k<4;k++){const f=mesh([[.88,.30,.04],[.92,.68,.10],[.10,.30,.04],[.70,.18,.12]][k],1,c);box(f,x+.007*sin(k*1.57+.5),y+.0205,z+.007*cos(k*1.57+.5),.008,.0012,.008,k);L.push(f)}}return L},
 burger(l){const L=plate(l),n=[5,3,2][l],bun=[.62,.27,.055];
  for(let q=0;q<4;q++){const a=q*PI/2,c=3+q*2,x=-.030,z=.004,y=Y0,add=(p,col,m)=>{const g=mesh(col,m,c);lathe(g,x,z,p,n,col,a,a+PI/2);L.push(g)}
   add([[0,y],[.040,y],[.043,y+.012],[0,y+.012]],bun,1);add([[0,y+.012],[.047,y+.012],[.046,y+.017],[0,y+.017]],[.16,.42,.05],1);add([[0,y+.017],[.043,y+.017],[.043,y+.029],[0,y+.029]],[.115,.045,.018],1);if(l<2)add([[0,y+.029],[.046,y+.029],[.045,y+.032],[0,y+.032]],[.95,.52,.04],2);add([[0,y+.032],[.045,y+.032],[.043,y+.048],[.030,y+.060],[.012,y+.065],[0,y+.066]],bun,2)}
  const k=mesh([.60,.05,.03],1);box(k,.048,Y0,.0,.050,.040,.032,1.35,k.c,1.2);L.push(k);for(let i=0;i<[14,8,4][l];i++){const g=mesh([.90,.58,.12],1,2+i%10);box(g,.048+(i%3-1)*.009,Y0+.02,((i*5)%7-3)*.0065,.007,.045+.012*sin(i*3),.007,i,g.c);L.push(g)}
  return L},
 // 7층·위층 식당 음식(가게마다 다르게): 초밥·딤섬·파스타·피자·솥밥·케이크
 sushi(l){const L=plate(l),top=[[.90,.32,.14],[.62,.04,.05],[.93,.60,.42],[.93,.66,.10],[.88,.80,.74],[.30,.11,.04]];for(let i=0;i<8;i++){const c=2+i,x=(i%4-1.5)*.040,z=i<4?-.027:.027,y=Y0+.001,r=mesh([.94,.92,.85],1,c),t=mesh(top[(i*5+(i>3?1:0))%6],3,c);box(r,x,y,z,.022,.016,.043,.18,r.c,.88);box(t,x,y+.0155,z,.025,.007,.052,.18,t.c,.90);L.push(r,t);if(l<2&&i%4===3){const n=mesh([.012,.028,.012],2,c);box(n,x,y+.004,z,.0262,.0195,.009,.18);L.push(n)}}
  const w=mesh([.32,.52,.12],1,9),g=mesh([.94,.55,.45],1,9);box(w,-.066,Y0,.0,.012,.010,.012,.5,w.c,.6);box(g,.070,Y0,.0,.013,.008,.020,.9,g.c,.7);L.push(w,g);return L},
 dimsum(l){const L=plate(l),n=[20,12,7][l],b=mesh([.62,.40,.17],1),f=mesh([.74,.56,.30],1);lathe(b,0,0,[[.083,Y0],[.083,Y0+.034],[.079,Y0+.034],[.079,Y0+.010]],n);lathe(f,0,0,[[.079,Y0+.010],[0,Y0+.0105]],n);if(l<2)lathe(b,0,0,[[.0842,Y0+.012],[.0842,Y0+.018],[.083,Y0+.018]],n,[.40,.23,.09]);L.push(b,f);
  for(let i=0;i<7;i++){const c=2+i,t=i*PI/3,r=i===6?0:.047,x=r*sin(t),z=r*cos(t),y=Y0+.011,m=[11,7,5][l],kind=i%3,g=mesh([[.95,.92,.86],[.93,.72,.60],[.90,.78,.30]][kind],kind===1?3:1,c);lathe(g,x,z,[[.019,y],[.023,y+.010],[.018,y+.021],[.006,y+.027],[0,y+.027]],m);L.push(g);if(l<2){const q=mesh(kind===2?[.90,.40,.05]:[.80,.70,.58],1,c);box(q,x,y+.0262,z,.007,.004,.007,i,q.c,.6);L.push(q)}}
  return L},
 pasta(l){const L=plate(l),n=[14,10,6][l],s=mesh([.58,.10,.02],3,1);lathe(s,0,0,[[.076,Y0+.002],[.070,Y0+.008],[0,Y0+.009]],n);L.push(s);
  for(let i=0;i<[30,18,9][l];i++){const c=2+i%9,t=i*2.4,r=.052*Math.sqrt((i%10)/10),g=mesh([.86,.55,.20],2,c);for(let k=-1;k<=1;k++){const a=t*1.3+k*.55;rod(g,r*sin(t)+k*.020*cos(t*1.3),Y0+.012+(i%5)*.0055-abs(k)*.003,r*cos(t)-k*.020*sin(t*1.3),.027,[.0026,.0032,.0055][l],a,[5,4,3][l],g.c)}L.push(g)}
  const m=mesh([.66,.085,.02],2,9);lathe(m,.004,-.002,[[.034,Y0+.030],[.028,Y0+.040],[.010,Y0+.045],[0,Y0+.045]],n);L.push(m);for(let i=0;i<4;i++){const q=mesh([.08,.33,.04],1,4+i);box(q,.018*cos(i*1.9),Y0+.044,.020*sin(i*1.9),.016,.0025,.010,i*1.3);L.push(q);const h=mesh([.92,.52,.32],3,3+i*2);rod(h,.050*cos(i*1.7+.4),Y0+.034,.050*sin(i*1.7+.4),.024,.0065,i*2,[7,5,4][l],h.c);L.push(h)}
  return L},
 pizza(l){const L=plate(l),n=[4,3,2][l],bd=mesh([.42,.24,.10],1);lathe(bd,0,0,[[.106,Y0-.002],[.106,Y0+.005],[0,Y0+.0052]],[22,14,8][l]);L.push(bd);for(let i=0;i<8;i++){const c=2+i,a=i*PI/4+.012,b=(i+1)*PI/4-.012,y=Y0+.0055,g=mesh([.75,.44,.15],1,c),q=mesh([.93,.62,.16],2,c),r=mesh([.60,.08,.02],2,c);lathe(g,0,0,[[.100,y],[.102,y+.008],[.096,y+.012],[.088,y+.009],[.0,y+.006]],n,g.c,a,b);lathe(r,0,0,[[.089,y+.0092],[.086,y+.0098],[0,y+.0070]],n,r.c,a,b);lathe(q,0,0,[[.083,y+.0102],[.006,y+.0082]],n,q.c,a,b);L.push(g,r,q);
   for(let k=0;k<(l<2?2:1);k++){const t=(a+b)/2+(k?-.17:.12),R=k?.038:.066,p=mesh([.55,.06,.03],2,c);lathe(p,R*sin(t),R*cos(t),[[.0125,y+.0105],[.0115,y+.0135],[0,y+.0138]],[9,7,5][l]);L.push(p)}if(l<2&&i%2){const t=(a+b)/2,e=mesh([.07,.31,.04],1,c);box(e,.052*sin(t),y+.012,.052*cos(t),.014,.0022,.009,i);L.push(e)}}
  return L},
 sotbap(l){const L=plate(l),n=[20,12,7][l],p=mesh([.020,.019,.021],3),e=mesh([.05,.047,.05],3);lathe(p,0,0,[[.050,Y0],[.074,Y0+.012],[.080,Y0+.048],[.084,Y0+.050],[.084,Y0+.055],[.075,Y0+.055],[.072,Y0+.030],[.050,Y0+.012],[0,Y0+.011]],n);lathe(e,0,0,[[.0855,Y0+.0515],[.0855,Y0+.0535],[.0845,Y0+.0552]],n);for(const s of [-1,1])box(p,s*.092,Y0+.040,0,.022,.010,.030,0);L.push(p,e);
  const r=mesh([.93,.89,.78],1,1);lathe(r,0,0,[[.073,Y0+.040],[.050,Y0+.047],[0,Y0+.050]],n);L.push(r);for(let i=0;i<14;i++){const c=2+i%9,t=i*2.4,R=.056*Math.sqrt((i+.4)/14),k=i%5,g=mesh([[.24,.09,.03],[.86,.42,.05],[.12,.34,.05],[.93,.72,.16],[.55,.33,.14]][k],1,c);k===1||k===3?lathe(g,R*sin(t),R*cos(t),[[.009,Y0+.047],[.008,Y0+.055],[0,Y0+.057]],[7,5,4][l]):box(g,R*sin(t),Y0+.047,R*cos(t),.022,.007,.012,t);L.push(g)}
  return L},
 cake(l){const L=plate(l),W=.078,H=.062;for(let k=0;k<5;k++){const c=9-k*1|0,x0=-.052+k*.021,x1=x0+.021,w0=W*(.10+.90*k/5)/2,w1=W*(.10+.90*(k+1)/5)/2;for(const [y,h,col] of [[0,.013,[.72,.42,.16]],[.013,.007,[.96,.93,.86]],[.020,.013,[.72,.42,.16]],[.033,.007,[.96,.93,.86]],[.040,.011,[.72,.42,.16]],[.051,.011,[.97,.94,.89]]]){const g=mesh(col,1,5+(4-k)),a=[x0,Y0+y,-w0],b=[x0,Y0+y,w0],d=[x1,Y0+y,w1],e=[x1,Y0+y,-w1],u=v=>[v[0],v[1]+h,v[2]];quad(g,b,d,u(d),u(b));quad(g,e,a,u(a),u(e));quad(g,d,e,u(e),u(d));quad(g,a,b,u(b),u(a));quad(g,u(b),u(d),u(e),u(a));L.push(g)}}
  const q=mesh([.70,.03,.04],3,9);lathe(q,.028,0,[[.011,Y0+.061],[.012,Y0+.068],[.004,Y0+.080],[0,Y0+.081]],[10,7,5][l]);L.push(q);for(let i=0;i<5;i++){const z=mesh([.62,.05,.05],2,2+i%3);lathe(z,-.030+.018*(i%3),.052+.012*(i>2),[[.006,Y0],[.007,Y0+.006],[0,Y0+.011]],[7,5,4][l]);L.push(z)}
  return L}}
// 쟁반 바탕: 판 + 반찬 그릇 + 젓가락 + 접은 휴지(다 먹으면 구긴 휴지)
function tray(l,soupy=true){const S=scene('gukbap',l),L=[...put(S.body)]
 if(S.side)for(const g of put(S.side)){if(g.tri<40&&g.wide<.05)g.code=12+(g.mid[0]*37+g.mid[2]*91&1);L.push(g)}
 for(const k of ['stick_1','stick_2'])if(S[k])L.push(...put(S[k]))
 const nx=-.135,nz=.070,y=.0205,f=mesh([.93,.91,.86],1,14);box(f,nx,y,nz,.075,.003,.095,.06);if(l<2)box(f,nx,y+.003,nz-.022,.074,.0015,.048,.06,[.86,.83,.77]);L.push(f)
 const c=mesh([.95,.94,.90],0,15),n=[9,6,5][l],R=i=>.021+.008*sin(i*2.3+1);for(let i=0;i<n;i++){const t=i*2*PI/n,u=(i+1)*2*PI/n,p=(t,i,h)=>[nx+.01+R(i%n)*sin(t),y+h,nz+.01+R(i%n)*cos(t)],a=p(t,i,.002),b=p(u,i+1,.002),d=p(t,i+3,.017+.006*sin(i*1.9)),e=p(u,i+4,.017+.006*sin(((i+1)%n)*1.9)),top=[nx+.012,y+.026,nz+.008];quad(c,a,b,e,d,[.88,.87,.82]);tri(c,d,e,top)}L.push(c)
 return L}
const crumbs=l=>{const L=[];if(l<2)for(let i=0;i<5;i++){const g=mesh([[.45,.2,.06],[.10,.25,.05],[.7,.4,.12]][i%3],1,15);box(g,BOWL[0]+.05*sin(i*2.4),Y0+.004,BOWL[2]+.045*cos(i*3.1),.006,.003,.005,i);L.push(g)}return L}
item('tray',LV.map(l=>tray(l)));item('board',LV.map(l=>put(scene('gukbap',l).body)))
for(const [k,[b,ink,deep,narrow]] of Object.entries(D))item('dish_'+k,LV.map(l=>[...dish(b,l,ink),...(deep?[]:crumbs(l))]),{deep,narrow})
for(const k in own)item('dish_'+k,LV.map(l=>[...own[k](l).map(g=>g.lo?g:{...g,P:g.P.map(p=>[p[0]+BOWL[0],p[1],p[2]+BOWL[2]])})/* 음식을 접시 가운데로(전에는 접시 옆 8 cm 에 떠 있었음) */,...crumbs(l).map(g=>g)].map(g=>g)),{deep:0,narrow:1,own:1})
// 컵·숟가락은 손에 따라 움직이므로 제 원점 그대로. 물은 비치는 덩이 가운데 컵 벽보다 좁은 것
item('cup',LV.map(l=>{const L=put(scene('gukbap',l).cup,[0,0,0]),w=max(...L.map(g=>g.wide));for(const g of L)if(g.wide<w*.97&&g.lo[1]<.02&&g.hi[1]<.07)g.water=1;return L}),{at:scene('gukbap',0).cup.at})
item('spoon',LV.map(l=>put(scene('gukbap',l).spoon,[0,0,0])),{at:scene('gukbap',0).spoon.at})
// 굽는 직원의 손: 집게 · 뒤집는 꼬챙이(송곳) · 국자. 손끝에서 앞(+y)으로 뻗음
item('tongs',LV.map(l=>{const g=mesh([.62,.64,.66],4),h=mesh([.05,.05,.055],1),L=[g,h];for(const s of [-1,1]){const a=[s*.004,-.05,0],b=[s*.017,.10,0],c=[s*.006,.205,0];for(const [p,q,m,w] of [[a,b,h,.011],[b,c,g,.010]])for(const z of [-1,1])quad(m,[p[0]-.0022,p[1],z*w/2],[p[0]+.0022,p[1],z*w/2],[q[0]+.0022,q[1],z*w/2],[q[0]-.0022,q[1],z*w/2]);for(const [p,q,m,w] of [[a,b,h,.011],[b,c,g,.010]])for(const x of [-1,1])quad(m,[p[0]+x*.0022,p[1],-w/2],[p[0]+x*.0022,p[1],w/2],[q[0]+x*.0022,q[1],w/2],[q[0]+x*.0022,q[1],-w/2])}return L}))
item('pick',LV.map(l=>{const h=mesh([.40,.19,.07],1),g=mesh([.66,.68,.70],4),n=[7,5,4][l];lathe(h,0,0,[[0,-.055],[.0085,-.05],[.0095,.0],[.007,.055],[0,.056]],n);lathe(g,0,0,[[.0026,.05],[.0022,.16],[0,.19]],n);return [h,g]}))
item('ladle',LV.map(l=>{const h=mesh([.05,.05,.055],1),g=mesh([.62,.64,.66],4),n=[12,8,5][l];lathe(h,0,0,[[0,-.05],[.008,-.045],[.0075,.05],[0,.051]],5);lathe(g,0,0,[[.0042,.05],[.0040,.18]],4);lathe(g,0,.026,[[.030,.205],[.028,.188],[.016,.178],[0,.176]],n);return [h,g]}))
// 설거지 통: 회색 네모 통 + 받침
item('tub',LV.map(l=>{const g=mesh([.20,.23,.25],1),w=.56,d=.40,h=.26,y=.46,t=.012;box(g,0,0,0,w-.06,y,d-.06,0,[.10,.11,.12]);quad(g,[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2],[.12,.14,.15]);for(const [x,z,a,b] of [[0,d/2,w,t],[0,-d/2,w,t],[w/2,0,t,d],[-w/2,0,t,d]])box(g,x,y,z,a,h,b);return [g]}))
// 깨끗한 쟁반 받침대, 식탁에 남는 것(구긴 휴지·물 얼룩), 김
item('stand',LV.map(l=>{const g=mesh([.30,.31,.32],1);for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])box(g,x*.19,0,z*.12,.025,.80,.025,0,[.08,.08,.09]);box(g,0,.80,0,.42,.02,.28);return [g]}))
item('tissue',LV.map(l=>{const L=tray(l).filter(g=>g.code===15);return L.map(g=>info({...g,code:0,P:g.P.map(p=>[p[0]+.125,p[1]-.0205,p[2]-.08])}))}))
const soft=(w,d,c,m,y=0,up=0)=>({P:up?[[-w/2,y,0],[w/2,y,0],[w/2,y+d,0],[-w/2,y+d,0]]:[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]],N:[0,0,0,0].map(()=>[0,1,0]),C:[c,c,c,c],U:[[0,0],[.999,0],[.999,.999],[0,.999]],I:[0,1,2,0,2,3],m,clear:.35})
item('stain',LV.map(()=>[soft(.17,.11,[.30,.36,.40],6,.002),{...soft(.09,.07,[.30,.36,.40],6,.0025),P:soft(.09,.07,[0,0,0],6,.0025).P.map(p=>[p[0]+.10,p[1],p[2]+.05])}]))
item('steam',LV.map(()=>[soft(.10,.13,[1,1,1],6,0,1)]))
// ───── 소품(hall26.js): 가방·번호판·진동벨·휴지. 멀리 쓸 모양은 점을 칸으로 모아 줄임
if(hall){const w={};w.window=w;new Function('window','THREE',fs.readFileSync(hall,'utf8'))(w,undefined);const H=w.Hall26
 const take=(k,o={},m=1,pick=null)=>H.build(k,o).parts.filter(p=>!pick||pick(p)).map(p=>{const V3=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]],n=p.position.length/3,g={P:[],N:[],C:[],I:Array.from(p.index),m,clear:null};for(let i=0;i<n;i++){g.P.push(V3(p.position,i));g.N.push(V3(p.normal,i));g.C.push(V3(p.color,i))}return g})
 const far=(L,cell)=>L.map(g=>{const id=new Map(),o={...g,P:[],N:[],C:[],I:[]},at=i=>{const k=g.P[i].map(v=>round(v/cell)).join()+'|'+g.N[i].map(v=>round(v*.8)).join();if(!id.has(k)){id.set(k,o.P.length);o.P.push(g.P[i].map(v=>round(v/cell)*cell));o.N.push(g.N[i]);o.C.push(g.C[i])}return id.get(k)},see=new Set();for(let i=0;i<g.I.length;i+=3){const [a,b,c]=[at(g.I[i]),at(g.I[i+1]),at(g.I[i+2])],P=o.P,e=x=>P[x].join();if(e(a)===e(b)||e(b)===e(c)||e(a)===e(c))continue;const q=[e(a),e(b),e(c)].sort().join(';');if(see.has(q))continue;see.add(q);o.I.push(a,b,c)}return o})
 const three=(id,L,a,b)=>item(id,[L,far(L,a),far(L,b)])
 const chairOf={seat:.445,back:.849,width:.42,backZ:-.165,thickness:.104,color:'#ffffff'}
 three('coat',take('coat',chairOf,5),.035,.085);three('puffer',take('shortPuffer',chairOf,5),.035,.085)
 for(const k of [1,2,3])three('tissue'+k,take('tissue'+k),.012,.03);three('ring',take('waterRing').map(g=>({...g,clear:.30})),.01,.03);three('sign',take('cleanSign'),.02,.05);three('cloth',take('cloth'),.02,.05);three('call',take('callBoard',{number:88,lit:false}),.02,.05)
 // 번호판 숫자: 십의 자리·일의 자리를 따로 떼어 번호마다 둘을 붙임
 {const dg=n=>take('callBoard',{number:n,lit:true},7,p=>/digits/.test(p.group)),box=dg(88)[0].P.map(p=>p[0]),mid=(Math.min(...box)+Math.max(...box))/2;for(let d=0;d<10;d++)for(const [u,n] of [['t',d*10],['o',d]]){const L=dg(n).map(g=>({...g,I:g.I.filter((_,i)=>{const k=i-i%3,x=(g.P[g.I[k]][0]+g.P[g.I[k+1]][0]+g.P[g.I[k+2]][0])/3;return (x<mid)===(u==='t')})}));item('n'+u+d,[L,L,L])}}
 three('bag',take('handbag',{seat:.445,back:.849,color:'#ffffff'},5),.03,.075);three('pack',take('backpack',{seat:.445,back:.849,color:'#ffffff'},5),.035,.08)
 three('bell',[...take('pager',{lit:false},2,p=>p.group!=='signal'),...take('pager',{lit:false},5,p=>p.group==='signal').map(g=>({...g,m:5,C:g.C.map(()=>[1,1,1])}))],.012,.03)
}
// ───── 음식 더(foods26.js): 그릇과 내용물이 나뉜 것에서 음식 자리만 떼어 우리 쟁반에 올림. 남은 양 4단계 = 물건 넷
let art=null
if(food4){const w={};w.window=w;new Function('window','THREE',fs.readFileSync(food4,'utf8'))(w,undefined);const F=w.Foods26,{execFileSync}=require('child_process'),t=out+'.webp'
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(t,Buffer.from(F.atlases[0].split(',')[1],'base64'));execFileSync('python3',['-c','import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").resize((512,512),Image.LANCZOS).save(sys.argv[1],"WEBP",quality=82,method=6)',t]);art='data:image/webp;base64,'+fs.readFileSync(t).toString('base64');fs.unlinkSync(t)
 const split=p=>{const n=p.position.length/3,V3=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]],id=new Map(),up=[],f=v=>{while(up[v]!==v)v=up[v]=up[up[v]];return v},w=[];for(let i=0;i<n;i++){const k=V3(p.position,i).map(v=>v.toFixed(5)).join();if(!id.has(k)){id.set(k,up.length);up.push(up.length)}w.push(id.get(k))}
  for(let i=0;i<p.index.length;i+=3){up[f(w[p.index[i+1]])]=f(w[p.index[i]]);up[f(w[p.index[i+2]])]=f(w[p.index[i]])}
  const G=new Map();for(let i=0;i<p.index.length;i++){const v=p.index[i],r=f(w[v]);if(!G.has(r))G.set(r,{P:[],N:[],C:[],U:[],I:[],m:1,clear:null,see:new Map()});const g=G.get(r);if(!g.see.has(v)){g.see.set(v,g.P.length);g.P.push(V3(p.position,v));g.N.push(V3(p.normal,v));g.C.push(V3(p.color,v));g.U.push([Math.min(.98,p.uv[v*2]),p.uv[v*2+1]])}g.I.push(g.see.get(v))}return [...G.values()].map(info)}
 for(const [id,key,k] of [['skewers','skewers',.80],['bibimbap','bibimbap',.92]]){const lods=['near','near','far'].map(lod=>{const fix=split(F.buildFixed(key,{lod}).parts[0]).filter(g=>g.wide<.3),ar=g=>(g.hi[0]-g.lo[0])*(g.hi[2]-g.lo[2]),dish=fix.reduce((a,b)=>ar(b)>ar(a)?b:a),inD=g=>g.mid[0]>dish.lo[0]&&g.mid[0]<dish.hi[0]&&g.mid[2]>dish.lo[2]&&g.mid[2]<dish.hi[2],put4=L=>L.map(g=>info({...g,P:g.P.map(p=>[BOWL[0]-(p[0]-dish.mid[0])*k,.0205+(p[1]-dish.lo[1])*k,BOWL[2]-(p[2]-dish.mid[2])*k])}));return {fix:put4(fix.filter(inD)),stage:[0,1,2,3].map(s=>put4(split(F.buildContents(key,s,{lod}).parts[0]).filter(inD)))}})
  for(let s=0;s<4;s++)item('dish_'+id+(s?'_'+s:''),lods.map(o=>[...o.fix,...o.stage[s]]),{deep:0,narrow:1,stages:4})}
}
// ───── 의자: 게임이 그리는 그대로
const {sandbox,patch,read}=require('./people_touch.cjs')
;(async()=>{
 const e=sandbox(),s=patch(read('market'),[['const api={market26,','const api={raw26:{start,done,detail},market26,']]);vm.runInContext(s,e,{filename:'market'})
 const U=await e.ANSMarket21(e.THREE,new e.THREE.Group(),null),ch=U.data.objs.filter(v=>v.kind==='chair'&&/마당|CRÉMOLLE\(/.test(v.room)),v={...ch[0],basis:[0,0,0,-1,ch[0].basis[4],ch[0].basis[5]]}
 const get=L=>{U.raw26.start(1,L);U.raw26.detail(v);const parts=U.raw26.done().parts,out=[];for(const p of parts)if(p){const by={};for(let i=0;i<p.I.length;i+=3){const f=p.V[p.I[i]*9+8],k=f===-1?6:7,g=by[k]||(by[k]={P:[],N:[],C:[],U:[],I:[],m:k,clear:k===6?.35:null});for(let c=0;c<3;c++){const o=p.V.subarray(p.I[i+c]*9,p.I[i+c]*9+9);g.I.push(g.P.length);g.P.push([o[0],o[1],o[2]]);g.N.push([0,1,0]);g.U.push([min(1,max(0,o[3])),min(1,max(0,o[4]))]);g.C.push([o[5],o[6],o[7]].map(x=>min(1,x)**2.2))}}out.push(...Object.values(by))}return out}
 const near=get(3),mid=get(2),far=get(1);item('chair',[near,mid,far]);let lo=[9,9,9],hi=[-9,-9,-9];for(const g of near)for(const p of g.P)p.forEach((x,i)=>{lo[i]=min(lo[i],x);hi[i]=max(hi[i],x)})
 items.chair.min=lo;items.chair.max=hi;items.chair.ids=ch.map(v=>v.id)
 // 줄별로 모아 차이만
 const nv=V.length,cols=[];for(let c=0;c<11;c++){const wide=c<5,a=new Uint8Array(nv),b=new Uint8Array(wide?nv:0);let p=0;for(let i=0;i<nv;i++){const d=(V[i][c]-p)&(wide?65535:255);p=V[i][c];a[i]=d&255;if(wide)b[i]=d>>8&255}cols.push(a,b)}
 const ni=I.length,z=[0,1,2].map(()=>new Uint8Array(ni));let p=0;for(let i=0;i<ni;i++){const d=I[i]-p;p=I[i];const u=(d<<1)^(d>>31);z[0][i]=u&255;z[1][i]=u>>8&255;z[2][i]=u>>16&255}
 const raw=Buffer.concat([...cols,...z].map(u=>Buffer.from(u))),bin=zlib.deflateSync(raw,{level:9}),js='/* 푸드홀 물건 자료 — tools/food_pack.cjs 가 만듦(손으로 고치지 않음) */\nglobalThis.FOODS6_DATA='+JSON.stringify({v:1,range:RANGE,nv,ni,bowl:BOWL,items,atlas:art,bin:bin.toString('base64')})+';\n'
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,js)
 for(const k in items)console.log(k.padEnd(18),items[k].l.map(r=>r.map(q=>q[1]+(q[2]?'비침':'')).join('+')).join(' / '))
 console.log(`점 ${nv} · 세모 ${ni/3} · 파일 ${(js.length/1024).toFixed(0)} KB (압축 ${(zlib.gzipSync(js).length/1024).toFixed(0)} KB) · 의자 ${ch.length}개`,lo.map(v=>+v.toFixed(3)),hi.map(v=>+v.toFixed(3)))
})()
