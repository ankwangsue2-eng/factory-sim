#!/usr/bin/env node
/* 마트 식품 설비 묶기: node tools/market_food_pack.cjs <food26.js>   → lab/gpt/a26/packs/market-food.js
   설비(냉동고·정육·수산·음료·꽃)와 그 안의 상품 모양을 한 덩어리로. 세모 32개 조각 표 하나 + 그림 두 장 → 불투명 1번·비침 1번에 모두 그림.
   상품은 가까이 = 원래 모양, 멀리 = 상자에 앞·윗면 그림을 붙인 모양(세모 10여 개). */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{execFileSync}=require('child_process'),src=process.argv[2]||'/home/claude/k6/r26/G/food2/food26.js',ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'lab/gpt/a26/packs/market-food.js')
const w={};w.window=w;new Function('window',fs.readFileSync(src,'utf8'))(w);const F=w.Food26,{min,max,abs,round,hypot}=Math,RANGE=2.1,V=[],I=[],items={}
const UNITS=['freezer','chest','butcher','seaIce','coolerGlass','flowers','houseA','houseB']
const ALPHA={glass:.13,frost:.34,bottle:.72,clear:.42,film:.09,shine:.26},ATL={print:1,foil:1,label:2,paper:2,frost:1},KIND={coat:0,petal:0,paper:0,print:1,label:1,foil:2,glaze:2,steel:3,light:4}
const tmp=OUT+'.tmp',avg=[];F.atlases.forEach((a,i)=>{fs.writeFileSync(tmp+i,Buffer.from(a.split(',')[1],'base64'))})
const info=JSON.parse(execFileSync('python3',['-c',`
import sys,json,base64,io
from PIL import Image
o=[]
for f in sys.argv[1:]:
  im=Image.open(f).convert('RGB');s=im.resize((128,128),Image.BOX);b=io.BytesIO();im.resize((1024,1024),Image.LANCZOS).save(b,'WEBP',quality=80,method=6)
  o.append({'size':im.size,'px':base64.b64encode(s.tobytes()).decode(),'w':base64.b64encode(b.getvalue()).decode()})
print(json.dumps(o))`,tmp+0,tmp+1],{maxBuffer:1e8}).toString());F.atlases.forEach((a,i)=>fs.unlinkSync(tmp+i));info.forEach(o=>avg.push(Buffer.from(o.px,'base64')))
const texel=(a,u,v)=>{const x=min(127,max(0,Math.floor(u*128))),y=min(127,max(0,Math.floor((1-v)*128))),o=(y*128+x)*3;return [0,1,2].map(i=>(avg[a][o+i]/255)**2.2)}
const oct=n=>{const l=abs(n[0])+abs(n[1])+abs(n[2])||1;let x=n[0]/l,y=n[1]/l;if(n[2]<0)[x,y]=[(1-abs(y))*(x<0?-1:1),(1-abs(x))*(y<0?-1:1)];return [x,y].map(v=>round((v*.5+.5)*255))}
const code=m=>ALPHA[m]!=null?128|round(ALPHA[m]*31)<<2|(ATL[m]||0):KIND[m]|(ATL[m]||0)<<3
// 조각 모음 = [{m, tri:[[점3개]…]}], 점 = {p,n,c,u}
const read=(parts,off=[0,0,0])=>parts.map(q=>{const at=i=>({p:[0,1,2].map(k=>q.position[i*3+k]-off[k]),n:[0,1,2].map(k=>q.normal[i*3+k]),c:[0,1,2].map(k=>q.color?q.color[i*3+k]:1),u:q.uv?[q.uv[i*2],q.uv[i*2+1]]:[0,0]}),n=q.index?q.index.length:q.position.length/3,tri=[];for(let i=0;i<n;i+=3)tri.push([0,1,2].map(k=>at(q.index?q.index[i+k]:i+k)));return {m:q.mat,tri}})
function item(id,lods,extra={}){items[id]={...extra,l:lods.map(L=>{const runs=[];for(const clear of [0,1]){const s=I.length;for(const g of L)if(+(ALPHA[g.m]!=null)===clear){const seen=new Map(),mc=code(g.m);for(const t of g.tri)for(const v of t){const row=[...v.p.map(x=>round(x/RANGE*32767)),...v.u.map(x=>round(min(1,max(0,x))*65535)),...v.c.map(x=>round(min(1,max(0,x))**(1/2.2)*255)),...oct(v.n),mc],k=row.join();if(!seen.has(k)){seen.set(k,V.length);V.push(row)}I.push(seen.get(k))}}if(I.length>s)runs.push([s/3,(I.length-s)/3,clear])}return runs})}}
const area=t=>{const a=t[1].p.map((v,i)=>v-t[0].p[i]),b=t[2].p.map((v,i)=>v-t[0].p[i]);return hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])/2},norm=t=>{const s=[0,1,2].map(i=>t[0].n[i]+t[1].n[i]+t[2].n[i]),l=hypot(...s)||1;return s.map(v=>v/l)}
// 멀리 쓸 설비: 이어진 덩이 가운데 작은 것(가장 긴 변 7 cm 아래)과 아주 작은 세모를 뺌
function rough(L){return L.map(g=>{const id=new Map(),up=[],f=v=>{while(up[v]!==v)v=up[v]=up[up[v]];return v},k=v=>{const s=v.p.map(x=>x.toFixed(4)).join();if(!id.has(s)){id.set(s,up.length);up.push(up.length)}return id.get(s)};for(const t of g.tri){const a=k(t[0]);for(const v of [t[1],t[2]])up[f(k(v))]=f(a)}const B=new Map();for(const t of g.tri){const r=f(k(t[0])),b=B.get(r)||[9,9,9,-9,-9,-9];for(const v of t)for(let i=0;i<3;i++){b[i]=min(b[i],v.p[i]);b[i+3]=max(b[i+3],v.p[i])}B.set(r,b)}
 return {m:g.m,tri:g.tri.filter(t=>{const b=B.get(f(k(t[0])));return max(b[3]-b[0],b[4]-b[1],b[5]-b[2])>.07&&area(t)>1.2e-5})}}).filter(g=>g.tri.length)}
// 멀리 쓸 상품: 상자 다섯 면(면마다 그쪽을 보는 세모들의 평균 색) + 앞·위를 보는 큰 그림 세모
function box(L){const lo=[9,9,9],hi=[-9,-9,-9],all=L.filter(g=>!/film|shine/.test(g.m));for(const g of all)for(const t of g.tri)for(const v of t)v.p.forEach((x,i)=>{lo[i]=min(lo[i],x);hi[i]=max(hi[i],x)})
 const dirs=[[0,0,1],[0,1,0],[1,0,0],[-1,0,0],[0,0,-1]],out=[],pic=[]
 for(const d of dirs){let s=0,c=[0,0,0];for(const g of all)for(const t of g.tri){const n=norm(t),k=n[0]*d[0]+n[1]*d[1]+n[2]*d[2];if(k<.5)continue;const a=area(t)*k,m=[0,1,2].map(i=>(t[0].u[i]+t[1].u[i]+t[2].u[i])/3),tx=ATL[g.m]?texel(ATL[g.m]-1,m[0],m[1]):[1,1,1];s+=a;for(let i=0;i<3;i++)c[i]+=a*(t[0].c[i]+t[1].c[i]+t[2].c[i])/3*tx[i]
   if((d[2]===1||d[1]===1)&&ATL[g.m]&&k>.75)pic.push({m:g.m,t,a})}
  c=s?c.map(v=>v/s):[.6,.6,.6];const u=.94,P=(x,y,z)=>({p:[(lo[0]+hi[0])/2+(hi[0]-lo[0])/2*u*x,lo[1]+(hi[1]-lo[1])*(y+1)/2*(y>0?.985:1),(lo[2]+hi[2])/2+(hi[2]-lo[2])/2*u*z],n:d,c,u:[0,0]})
  const e=d[0]?[[d[0],-1,1],[d[0],-1,-1],[d[0],1,-1],[d[0],1,1]]:d[1]?[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]:[[-1,-1,d[2]],[1,-1,d[2]],[1,1,d[2]],[-1,1,d[2]]],q=e.map(v=>P(...v));out.push([q[0],q[1],q[2]],[q[0],q[2],q[3]])}
 pic.sort((a,b)=>b.a-a.a);const L2=[{m:'coat',tri:out}],face=(hi[0]-lo[0])*max(hi[1]-lo[1],hi[2]-lo[2]);for(const p of pic.slice(0,8))if(p.a>face*.035)L2.push({m:p.m,tri:[p.t.map(v=>({...v,p:v.p.map((x,i)=>x+norm(p.t)[i]*.001)}))]})
 return L2}
// 생활용품 진열대(폭 1.2 깊이 0.6 높이 1.6): 옆 식료품 진열대와 같은 나무색, 선반 넷. A 휴지·키친타월, B 세제·장갑·수세미·랩
function house(k){const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2),P=[],N=[],C=[],box=(x,y,z,w,h,d,col)=>{const c=lin(col);for(const [a,b,e] of [[0,1,2],[1,2,0],[2,0,1]])for(const q of [-1,1]){const m=[x,y+h/2,z],r=[w/2,h/2,d/2],n=[0,0,0];n[a]=q;const v=(i,j)=>{const o=[...m];o[a]+=q*r[a];o[b]+=i*r[b];o[e]+=j*r[e];return o},f=q>0?[[-1,-1],[1,-1],[1,1],[-1,1]]:[[-1,-1],[-1,1],[1,1],[1,-1]],g=f.map(t=>v(...t));for(const t of [0,1,2,0,2,3]){P.push(...g[t]);N.push(...n);C.push(...c)}}}
 const wood='#C9B496',dark='#8A6B47',H=[.15,.51,.87,1.23],slots=[];box(0,0,0,1.2,.13,.56,dark);box(0,.13,-.285,1.2,1.47,.03,wood);for(const x of [-.588,.588])box(x,.13,-.03,.024,1.47,.54,dark)
 H.forEach((y,i)=>{const d=i<2?.54:.44,z=-.27+d/2;box(0,y-.02,z,1.15,.02,d,wood);box(0,y-.032,-.27+d+.006,1.15,.036,.012,'#F1ECDF')
  const L=(k==='houseA'?[['tissue'],['tissue'],['kitchen'],['kitchen']]:[['detergent'],['detergent','cling'],['scrub','gloves'],['cling','scrub']])[i],w=1.13/L.length
  L.forEach((id,g)=>{const q=F.info[id],n=Math.floor((w-.01)/(q.w+.012)),up=max(1,min(id==='cling'?4:3,Math.floor(.31/(q.h+.002)))),deep=max(1,min(3,Math.floor((d-.03)/(q.d+.01))));for(let c=0;c<n;c++)for(let e=0;e<deep;e++)for(let u=0;u<up;u++)slots.push({x:-.565+w*g+w*(c+.5)/n,y:y+.001+u*(q.h+.001),z:-.27+d-.02-q.d/2-e*(q.d+.01),yaw:((c*7+e*3+u*5)%5-2)*.012,item:id,variant:(L.length>1?0:c<n/2?0:1)+i,w:q.w,h:q.h,d:q.d})})})
 return {w:1.2,h:1.6,d:.6,joints:[],slots,parts:[{mat:'coat',group:'body',position:P,normal:N,color:C}]}}
const used=new Set(),units={}
for(const u of UNITS){const b=/^house/.test(u)?house(u):F.build(u),groups=[...new Set(b.parts.map(p=>p.group))],J=Object.fromEntries((b.joints||[]).map(j=>[j.name,j])),doors=[]
 for(const g of groups){const L=read(b.parts.filter(p=>p.group===g),J[g]?.pivot||[0,0,0]),id='u_'+u+(g==='body'?'':'_'+g);item(id,[L,rough(L)]);if(g!=='body')doors.push({item:id,name:g,type:J[g].type,pivot:J[g].pivot,axis:J[g].axis,range:J[g].range})}
 const S=b.slots,top=/chest|butcher|seaIce|flowers/.test(u),front=S.map((s,i)=>!S.some((o,k)=>k!==i&&(abs(o.x-s.x)<(o.w+s.w)*.27&&(!top&&abs(o.y-s.y)<max(o.h,s.h)*.5&&o.z>s.z+.01||top&&abs(o.z-s.z)<max(o.d,s.d)*.4&&o.y>s.y+.01))))
 // 뒤에 숨은 것이 몇 번째 뒤인지(앞의 것이 빠지면 드러남)
 units[u]={w:b.w,h:b.h,d:b.d,doors,slots:S.map((s,i)=>[+s.x.toFixed(4),+s.y.toFixed(4),+s.z.toFixed(4),+(s.yaw||0).toFixed(3),+(s.pitch||0).toFixed(3),s.item,s.variant||0,+s.w.toFixed(3),+s.h.toFixed(3),+s.d.toFixed(3),+front[i]])};for(const s of S)used.add(s.item)}
for(const k of used)for(let v=0;v<F.info[k].variants;v++){const L=read(F.build(k,{variant:v}).parts);item('p_'+k+'_'+v,[L,box(L)],{n:F.info[k].name})}
// 직원이 싸 주는 포장: 고기 = 흰 종이 꾸러미, 생선 = 좁고 긴 꾸러미, 펴 놓은 종이. 끝을 접어 넣은 모서리와 값표
function parcel(w,h,d,tape){const g=[],lin=x=>[1,3,5].map(i=>(parseInt(x.slice(i,i+2),16)/255)**2.2),quad=(a,b,c,e,col)=>{const u=b.map((v,i)=>v-a[i]),v=e.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1,V=p=>({p,n:n.map(x=>x/l),c:lin(col),u:[0,0]});g.push([V(a),V(b),V(c)],[V(a),V(c),V(e)])}
 const W=w/2,D=d/2,t=.86,P=(x,y,z)=>[x,y,z],lo=[[-W,0,D],[W,0,D],[W,0,-D],[-W,0,-D]],mid=lo.map(q=>[q[0],h*.62,q[2]]),up=[[-W*t,h,D*t],[W*t,h,D*t],[W*t,h,-D*t],[-W*t,h,-D*t]],col='#F3EFE6'
 for(const [a,b,c] of [[lo,mid,col],[mid,up,'#E9E3D6']])for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],c)}quad(...up,'#F7F4EC')
 const y=h+.0012;quad(P(-W*.1,y,D*t),P(W*.1,y,D*t),P(W*.1,y,-D*t),P(-W*.1,y,-D*t),tape);quad(P(W*.2,y+.0008,D*.55),P(W*.76,y+.0008,D*.55),P(W*.76,y+.0008,-D*.35),P(W*.2,y+.0008,-D*.35),'#FFFFFF');for(const k of [0,1,2])quad(P(W*.27,y+.0016,D*(.42-k*.24)),P(W*(.69-k*.12),y+.0016,D*(.42-k*.24)),P(W*(.69-k*.12),y+.0016,D*(.33-k*.24)),P(W*.27,y+.0016,D*(.33-k*.24)),'#3B3B3B')
 return [{m:'coat',tri:g}]}
{const a=parcel(.215,.058,.16,'#B5282E'),b=parcel(.112,.062,.27,'#1F5E86'),c=parcel(.36,.003,.28,'#F3EFE6').map(q=>({...q,tri:q.tri.slice(0,18)}));for(const [k,L,n] of [['wrapM',a,'정육 포장'],['wrapF',b,'생선 포장'],['sheet',c,'포장 종이']])item('p_'+k+'_0',[L,L],{n})}
const nv=V.length,cols=[];for(let c=0;c<11;c++){const wide=c<5,a=new Uint8Array(nv),b=new Uint8Array(wide?nv:0);let p=0;for(let i=0;i<nv;i++){const d=(V[i][c]-p)&(wide?65535:255);p=V[i][c];a[i]=d&255;if(wide)b[i]=d>>8&255}cols.push(a,b)}
const ni=I.length,z=[0,1,2].map(()=>new Uint8Array(ni));let p=0;for(let i=0;i<ni;i++){const d=I[i]-p;p=I[i];const u=(d<<1)^(d>>31);z[0][i]=u&255;z[1][i]=u>>8&255;z[2][i]=u>>16&255}
const bin=zlib.deflateSync(Buffer.concat([...cols,...z].map(u=>Buffer.from(u))),{level:9}),run=fs.readFileSync(path.join(ROOT,'lab/market/market_food.js'),'utf8')
const js='/* 마트 식품 설비 — tools/market_food_pack.cjs 가 만듦(여기서 고치지 않음). 그리는 코드 원본: lab/market/market_food.js */\n;(function(){"use strict";const DATA='+JSON.stringify({range:RANGE,nv,ni,items,units,atlas:info.map(o=>'data:image/webp;base64,'+o.w),bin:bin.toString('base64')})+';\n'+run+'\n})();\n'
fs.writeFileSync(OUT,js);for(const u of UNITS){const S=units[u].slots;console.log(u.padEnd(12),'몸통',items['u_'+u].l.map(r=>r.map(q=>q[1]+(q[2]?'비침':'')).join('+')).join(' / '),'문',units[u].doors.length,'칸',S.length,'보이는 칸',S.filter(s=>s[10]).length)}
const near=[],far=[];for(const k in items)if(k[0]==='p'){near.push(items[k].l[0].reduce((n,r)=>n+r[1],0));far.push(items[k].l[1].reduce((n,r)=>n+r[1],0))}
console.log('상품',near.length,'가까이',min(...near),'~',max(...near),'멀리',min(...far),'~',max(...far),'그림',info.map(o=>o.size+' '+(o.w.length/1366|0)+'KB').join(', '),'파일',(js.length/1024|0)+'KB')
