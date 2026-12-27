#!/usr/bin/env node
/* 번쩍임(깊이 싸움) 검사 — 광수 12/27 "각도에 따라서 계속 번쩍번쩍". 그려진 세모끼리 같은 평면에 겹친 짝을 찾음.
   쓰기: node tools/zfight_check.cjs <덤프.bin …> [--틈 0.003] [--넓이 0.01] [--모두] [--json 결과.json]
   덤프는 python3 tools/zfight_dump.py 가 만듦(화면이 그 자세에서 실제로 그린 세모 = 인스턴스·잘린 벽·고른 부품 그대로).
   짝 = 법선 거의 같음(0.5도), 평면 높이 차 틈 이하, 색·재료·그림이 다름, 겹친 넓이 합 0.01 m² 넘음, 위(눈 높이각 40~65도 여덟 쪽)에서 보임.
   polygonOffset·depthWrite=false·셰이더에서 깊이를 민 것은 덤프할 때 빠짐. 등지고 맞댄 두 면은 한쪽만 그려지므로 뺌.
   틈 값 근거: 직교 눈 near .1 far 640~790, 깊이 24비트 → 한 칸 0.038~0.047 mm. 셰이더 float32 로 300 m 자리를 돌리는 셈 오차 + 깊이 반올림 = 99.5%가 0.05 mm 안(가장 나쁠 때 0.09; float32 흉내 4만 번),
   눈 높이각 40도에서 높이 틈의 0.64 만 깊이로 남음 → 0.09×2/0.64 ≈ 0.3 mm 부터 안 싸움. 직교라 멀리 봐도 같음. 여유 10배로 새 틈은 3~4 mm. */
const fs=require('fs'),path=require('path'),{hypot,abs,min,max,floor,round,sin,cos}=Math
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf(k);return i<0?d:(+A.splice(i,2)[1])},GAP=opt('--틈',.003),AREA=opt('--넓이',.01)
let J=A.indexOf('--json');const out=J<0?null:A.splice(J,2)[1];const all=A.includes('--모두');if(all)A.splice(A.indexOf('--모두'),1)
// 화면 규칙(index.html FLAT26)과 똑같이: 묶음 차례 + 어두운 칠 뒤로. 그 뒤에도 남는 싸움만 '번쩍'으로 셈
const HTML=fs.readFileSync(path.join(__dirname,'../lab/gpt/a26/index.html'),'utf8'),RAW=A.includes('--규칙없이');if(RAW)A.splice(A.indexOf('--규칙없이'),1)
const RULE=RAW?null:new Function(HTML.slice(HTML.indexOf('const RULE26='),HTML.indexOf('/*끝 RULE26*/'))+';return RULE26')(),NOISE=.00006
let F14=0;const rankOf=n=>RULE?RULE.rank(n)+(F14&&n==='out'?RULE.OUT14||0:0):0
const push=(d,c,a,e)=>{if(!RULE)return 0;if(/^실내 \d+F · (멀리|가까이|그림)$/.test(d.leaf))return (d.rank??=rankOf(d.leaf))*RULE.STEP*640/2**24/1e0-(/그림$/.test(d.leaf)?0:a*RULE.LAYER/1e3);const r=(c>>16)/255,g=(c>>8&255)/255,b=(c&255)/255
 return (d.rank??=rankOf(d.leaf??d.name.split(' › ').pop()))*RULE.STEP*640/2**24-(d.tie?RULE.paint(r,g,b,/^Mesh/.test(d.mname)?0:a,e):!d.tex?RULE.one(r,g,b):0)/1e3}
const IN26=/^실내 \d+F · (멀리|가까이)$/
const PEOPLE=/people|사람|손님|직원 몸|herd|walker|crowd/i
function load(f){const b=fs.readFileSync(f),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n).toString()),F=new Float32Array(b.buffer.slice(b.byteOffset+4+n,b.byteOffset+b.length));return {h,F}}
function scan(file){F14=/_14F_/.test(file)
 const {h,F}=load(file),N=F.length/16,D=new Int32Array(N);let o=0;h.draws.forEach((d,i)=>{D.fill(i,o,o+d.n);o+=d.n})
 const nx=new Float32Array(N),ny=new Float32Array(N),nz=new Float32Array(N),pd=new Float64Array(N)
 for(let i=0;i<N;i++){const k=i*16,ax=F[k+3]-F[k],ay=F[k+4]-F[k+1],az=F[k+5]-F[k+2],bx=F[k+6]-F[k],by=F[k+7]-F[k+1],bz=F[k+8]-F[k+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=hypot(x,y,z)||1;x/=l;y/=l;z/=l
  if(h.draws[D[i]].side===1){x=-x;y=-y;z=-z}
  nx[i]=x;ny[i]=y;nz[i]=z;pd[i]=x*(F[k]+F[k+3]+F[k+6])/3+y*(F[k+1]+F[k+4]+F[k+7])/3+z*(F[k+2]+F[k+5]+F[k+8])/3}
 // 보이는지: 격자(0.5 m) 안 세모에 빛을 쏨
 const G=.5,grid=new Map(),gk=(x,y,z)=>(x+512)*4194304+(y+512)*2048+(z+512),clampR=(a,b)=>[floor(a/G),floor(b/G)]
 let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]
 for(let i=0;i<N;i++){const k=i*16,b=[0,1,2].map(a=>[min(F[k+a],F[k+3+a],F[k+6+a]),max(F[k+a],F[k+3+a],F[k+6+a])]);for(let a=0;a<3;a++){lo[a]=min(lo[a],b[a][0]);hi[a]=max(hi[a],b[a][1])}
  const [x0,x1]=clampR(...b[0]),[y0,y1]=clampR(...b[1]),[z0,z1]=clampR(...b[2]);const d=h.draws[D[i]];if(d.tr)continue
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){ // 큰 세모는 평면에서 먼 칸 뺌
   if((x1-x0)*(y1-y0)*(z1-z0)>8){const c=nx[i]*(x+.5)*G+ny[i]*(y+.5)*G+nz[i]*(z+.5)*G-pd[i];if(abs(c)>G*.87)continue}
   const q=gk(x,y,z);let a=grid.get(q);if(!a)grid.set(q,a=[]);a.push(i)}}
 function blocked(px,py,pz,dx,dy,dz){ // 0.5칸씩 걸어가며
  let x=floor(px/G),y=floor(py/G),z=floor(pz/G);const s=[dx,dy,dz].map(v=>v>0?1:-1),p=[px,py,pz],d=[dx,dy,dz],c=[x,y,z],t=[0,1,2].map(a=>abs(d[a])<1e-9?1e9:((c[a]+(s[a]>0?1:0))*G-p[a])/d[a]),dt=d.map(v=>abs(v)<1e-9?1e9:G/abs(v))
  for(let g=0;g<200;g++){const a=grid.get(gk(c[0],c[1],c[2]));if(a)for(const i of a){const den=nx[i]*dx+ny[i]*dy+nz[i]*dz;if(h.draws[D[i]].side!==2&&den>=0)continue;if(abs(den)<1e-6)continue
     const T=(pd[i]-nx[i]*px-ny[i]*py-nz[i]*pz)/den;if(T<.0022)continue;const X=px+dx*T,Y=py+dy*T,Z=pz+dz*T,k=i*16;let ok=1
     for(let j=0;j<3&&ok;j++){const u=k+j*3,v=k+((j+1)%3)*3,ex=F[v]-F[u],ey=F[v+1]-F[u+1],ez=F[v+2]-F[u+2],wx=X-F[u],wy=Y-F[u+1],wz=Z-F[u+2],cr=(ey*wz-ez*wy)*nx[i]+(ez*wx-ex*wz)*ny[i]+(ex*wy-ey*wx)*nz[i];if((h.draws[D[i]].side===1?-cr:cr)<0)ok=0}
     if(ok)return true}
   const m=t[0]<t[1]?(t[0]<t[2]?0:2):(t[1]<t[2]?1:2);c[m]+=s[m];t[m]+=dt[m];if(c[m]*G<lo[m]-1||c[m]*G>hi[m]+1)return false}
  return false}
 const eyes=[];for(const e of [.72,1.1])for(let a=0;a<8;a++)eyes.push([sin(a*Math.PI/4+.2)*cos(e),sin(e),cos(a*Math.PI/4+.2)*cos(e)])
 // 같은 평면 묶기: 주축으로 눌러 1 m 칸 + 평면 거리 칸
 const cell=new Map(),nq=v=>round(v*24),PL=max(GAP*2,.01)
 const small=[];for(let i=0;i<N;i++)small.push(i)
 const put=(key,i)=>{let a=cell.get(key);if(!a)cell.set(key,a=[]);a.push(i)}
 const ax=i=>{const x=abs(nx[i]),y=abs(ny[i]),z=abs(nz[i]);return y>=x&&y>=z?1:x>=z?0:2}
 for(let i=0;i<N;i++){const a=ax(i),k=i*16,[p,q]=a===1?[0,2]:a===0?[1,2]:[0,1],sg=[nx[i],ny[i],nz[i]][a]>0?1:-1
  const p0=floor(min(F[k+p],F[k+3+p],F[k+6+p])),p1=floor(max(F[k+p],F[k+3+p],F[k+6+p])),q0=floor(min(F[k+q],F[k+3+q],F[k+6+q])),q1=floor(max(F[k+q],F[k+3+q],F[k+6+q]))
  const two=h.draws[D[i]].side===2,n=[nx[i],ny[i],nz[i]]
  for(let u=p0;u<=p1;u++)for(let v=q0;v<=q1;v++){ // 그 칸 가운데에서 주축 높이
   const g=(pd[i]-n[p]*(u+.5)-n[q]*(v+.5))/n[a],b=floor(g/PL);for(const e of [b,floor((g+PL*.5)/PL)===b?b-1:b+1])put(a+'|'+u+'|'+v+'|'+e,i)}}
 const pairs=new Map(),uvAt=(i,x,y,z)=>0
 const poly=[new Float64Array(40),new Float64Array(40)]
 const done=new Set();let tests=0
 for(const [key,L] of cell){if(L.length<2)continue;const a=+key[0],[p,q]=a===1?[0,2]:a===0?[1,2]:[0,1]
  L.sort((i,j)=>min(F[i*16+p],F[i*16+3+p],F[i*16+6+p])-min(F[j*16+p],F[j*16+3+p],F[j*16+6+p]))
  for(let s=0;s<L.length;s++){const i=L[s],k=i*16,x1=max(F[k+p],F[k+3+p],F[k+6+p]),y0=min(F[k+q],F[k+3+q],F[k+6+q]),y1=max(F[k+q],F[k+3+q],F[k+6+q]),A1=h.draws[D[i]]
   for(let t=s+1;t<L.length;t++){const j=L[t],m=j*16;if(min(F[m+p],F[m+3+p],F[m+6+p])>=x1-1e-4)break
    if(min(F[m+q],F[m+3+q],F[m+6+q])>=y1-1e-4||max(F[m+q],F[m+3+q],F[m+6+q])<=y0+1e-4)continue
    const dot=nx[i]*nx[j]+ny[i]*ny[j]+nz[i]*nz[j],A2=h.draws[D[j]];if(abs(dot)<.99996)continue;if(dot<0&&A1.side!==2&&A2.side!==2)continue
    if(D[i]===D[j]&&F[k+9]===F[m+9]&&F[k+10]===F[m+10]&&!A1.tex)continue
    // 자르기
    let S=poly[0],Q=poly[1],n=3;for(let r=0;r<3;r++){S[r*2]=F[k+r*3+p];S[r*2+1]=F[k+r*3+q]}
    const B=[0,1,2].map(r=>[F[m+r*3+p],F[m+r*3+q]]);const or=(B[1][0]-B[0][0])*(B[2][1]-B[0][1])-(B[1][1]-B[0][1])*(B[2][0]-B[0][0])>0?1:-1
    for(let r=0;r<3&&n;r++){const [ux,uy]=B[r],[vx,vy]=B[(r+1)%3];let c=0;for(let g=0;g<n;g++){const X=S[g*2],Y=S[g*2+1],w=(g+1)%n,X2=S[w*2],Y2=S[w*2+1],d1=((vx-ux)*(Y-uy)-(vy-uy)*(X-ux))*or,d2=((vx-ux)*(Y2-uy)-(vy-uy)*(X2-ux))*or;if(d1>=0){Q[c*2]=X;Q[c*2+1]=Y;c++}if((d1>=0)!==(d2>=0)){const T=d1/(d1-d2);Q[c*2]=X+(X2-X)*T;Q[c*2+1]=Y+(Y2-Y)*T;c++}}[S,Q]=[Q,S];n=c}
    if(n<3)continue;let ar=0,cx=0,cy=0;for(let g=0;g<n;g++){const w=(g+1)%n;ar+=S[g*2]*S[w*2+1]-S[w*2]*S[g*2+1];cx+=S[g*2];cy+=S[g*2+1]}cx/=n;cy/=n
    const na=[nx[i],ny[i],nz[i]][a];ar=abs(ar)/2/abs(na);if(ar<1e-5)continue
    const at=(e)=>{const nn=[nx[e],ny[e],nz[e]];return (pd[e]-nn[p]*cx-nn[q]*cy)/nn[a]},h1=at(i),h2=at(j),gap=abs(h1-h2)*abs(na);if(gap>GAP)continue
    // 같은 칸에서 한 번만: 겹친 가운데가 든 칸일 때는 셈을 나눠 둘 필요 없이 중복 표시로 막음
    const dk=min(i,j)*N+max(i,j);if(done.has(dk))continue;done.add(dk)
    if(!A1.tex&&!A2.tex&&F[k+9]===F[m+9]&&A1.mname===A2.mname)continue // 같은 색 민무늬끼리는 겹쳐도 안 보임
    const same=D[i]===D[j]||A1.mat===A2.mat;let diff=!same||F[k+9]!==F[m+9]
    if(diff&&same){const c1=F[k+9],c2=F[m+9],dc=max(abs((c1>>16)-(c2>>16)),abs((c1>>8&255)-(c2>>8&255)),abs((c1&255)-(c2&255)));if(dc<9)diff=false}
    if(!diff&&F[k+10]!==F[m+10])diff=true
    if(!diff&&A1.tex){ // 그림 자리가 다르면 다른 그림
     const u=e=>[F[e*16+11],F[e*16+12],F[e*16+13],F[e*16+14]],U=u(i),W=u(j);if(hypot(U[0]-W[0],U[1]-W[1])>.06)diff=true}
    if(!diff)continue
    if(IN26.test(A1.leaf)&&IN26.test(A2.leaf)&&F[k+10]===F[m+10])continue // 유리 안 실내끼리 층수가 같으면 겹친 자리의 칠도 같음(tools/zfight_inside.cjs 가 센 나머지 0.3 m²)
    const c=[0,0,0];c[p]=cx;c[q]=cy;c[a]=max(h1*sign(na),h2*sign(na))*sign(na)
    const col=e=>'#'+F[e*16+9].toString(16).padStart(6,'0')+'/'+F[e*16+10].toFixed(2)
    const id=[A1.name+' '+col(i),A2.name+' '+col(j)].sort().join(' ⇄ ')+'|'+a+(na>0?'+':'-')+'|'+round(c[a]*20)+'|'+floor(cx/1.5)+'|'+floor(cy/1.5)
    let r=pairs.get(id);if(!r)pairs.set(id,r={a:A1.name,b:A2.name,ma:A1.mname,mb:A2.mname,ca:col(i),cb:col(j),area:0,gap:0,gmin:9,pts:[],n:[nx[i],ny[i],nz[i]].map(v=>+v.toFixed(2)),up:abs(ny[i])>.9,two:dot<0,one:dot<0&&A1.side!==2?[nx[i],ny[i],nz[i]]:dot<0&&A2.side!==2?[nx[j],ny[j],nz[j]]:0})
    {const f1=push(A1,F[k+9],F[k+10],F[k+15]),f2=push(A2,F[m+9],F[m+10],F[m+15]),lift=(h1-h2)*sign(na)*(dot<0?1:1)*.64*abs(na),sep=lift+f1-f2 // 40도 눈에서 깊이 차
     if(ar>(r.big||0)){r.big=ar;r.a=A1.name;r.b=A2.name;r.ma=A1.mname;r.mb=A2.mname;r.ca=col(i);r.cb=col(j);r.lift=+(lift*1000).toFixed(3);r.sep=+(sep*1000).toFixed(3);r.cls=[A1,A2].map(d=>[d.tie?d.inst?'낱개':'칠':d.tex?'그림':'한색',rankOf(d.leaf??d.name.split(' › ').pop()),d.mname]);r.cc=[F[k+9],F[m+9]];r.fx=[F[k+10],F[m+10]];r.each=[+F[k+15].toFixed(3),+F[m+15].toFixed(3)]}
     if(abs(sep)<NOISE)r.fight=(r.fight||0)+ar;else if(abs(h1-h2)*abs(na)>.0004&&sep*lift<0)r.flip=(r.flip||0)+ar}
    r.area+=ar;r.gap=max(r.gap,gap);r.gmin=min(r.gmin,gap);r.pts.push([ar,...c]);
   }}}
 const res=[];for(const r of pairs.values()){if(r.area<AREA)continue
  r.pts.sort((x,y)=>y[0]-x[0]);let see=0,tot=0;for(const [ar,x,y,z] of r.pts.slice(0,12)){tot+=ar;let n=r.n,ok=0;for(const e of eyes){let d=n[0]*e[0]+n[1]*e[1]+n[2]*e[2];if(abs(d)<.12)continue;if(r.one&&r.one[0]*e[0]+r.one[1]*e[1]+r.one[2]*e[2]<=0)continue;if(d<0&&!r.two&&!/2/.test(''))continue;if(!blocked(x+e[0]*1e-3,y+e[1]*1e-3,z+e[2]*1e-3,...e)){ok=1;break}}if(ok)see+=ar}
  r.seen=+(see/tot).toFixed(2);r.fight=+(r.fight||0).toFixed(4);r.flip=+(r.flip||0).toFixed(4);r.area=+r.area.toFixed(4);r.gap=+(r.gap*1000).toFixed(2);r.gmin=+(r.gmin*1000).toFixed(2);const c=r.pts[0];r.at=[c[1]+h.org[0],c[2]+h.org[1],c[3]+h.org[2]].map(v=>+v.toFixed(3));r.people=PEOPLE.test(r.a)||PEOPLE.test(r.b);delete r.pts;delete r.one;if(all||r.seen>.05)res.push(r)}
 return res}
const sign=v=>v<0?-1:1
const byFloor={};for(const f of A){const m=path.basename(f).match(/_([^_]+)_\d+\.bin$/),k=m?m[1]:f,t=Date.now(),r=scan(f);const L=byFloor[k]??=[];for(const x of r){const e=L.find(y=>y.ca===x.ca&&y.cb===x.cb&&y.a===x.a&&hypot(y.at[0]-x.at[0],y.at[1]-x.at[1],y.at[2]-x.at[2])<.8);if(!e)L.push(x);else if(e.area<x.area)Object.assign(e,x)}console.error(path.basename(f),r.length,(Date.now()-t)/1000+'초')}
let bad=0;console.log('층\t3mm안 짝\t넓이합m²\t번쩍 짝\t번쩍 넓이m²\t가려진 짝\t가려진 넓이m²');for(const [k,L] of Object.entries(byFloor)){L.sort((a,b)=>b.area-a.area);const s=L.filter(r=>!r.people&&r.fight>=AREA),q=L.filter(r=>!r.people&&r.flip>=AREA);bad+=s.length;console.log([k,L.length,L.reduce((s,r)=>s+r.area,0).toFixed(1),s.length,s.reduce((s,r)=>s+r.fight,0).toFixed(1),q.length,q.reduce((s,r)=>s+r.flip,0).toFixed(1)].join('\t'))}
if(out)fs.writeFileSync(out,JSON.stringify(byFloor,null,1))
process.exitCode=bad?1:0
