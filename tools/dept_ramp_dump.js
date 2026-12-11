// 램프 검사용 자료 뽑기 — node tools/dept_ramp_dump.js  → JSON(stdout)
// dept_build.js로 지하 주차층(B5~B2)을 만들어(3D와 같은 함수) 길찾기 격자에서 램프 끝 연결·옆 새는 곳을 잼. 램프 모양은 floors.json(1안).
const fs=require('fs'),path=require('path');global.window=global;const R=path.join(__dirname,'..');
const T=require(path.join(R,'vendor','three.min.js'));const DB=require(path.join(R,'dept_build.js'));
const J=JSON.parse(fs.readFileSync(path.join(R,'docs','dept','floors.json'),'utf8'));
const out={floors:[],site:J.site_ramps||[],plan:J.ramp_plan||null};
const pip=(poly,x,z)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
for(const fj of J.floors){if(!fj.parking)continue;const n=fj.name;eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];const r=DB.build(T,F,{});const N=r.nav;
 const {W,H,cs,drive}=N;const ci=x=>Math.floor((x-N.x0)/cs),cj=z=>Math.floor((z-N.z0)/cs),cx=i=>N.x0+(i+.5)*cs,cz=j=>N.z0+(j+.5)*cs;const at=(x,z)=>{const i=ci(x),j=cj(z);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
 // 주 차로 덩어리(램프 칸 포함, 차가 갈 수 있는 칸 전부): 한 방향 고리 첫 점에서
 const seen=new Uint8Array(W*H);const s0=F.park.oneway[0][0];const q=[];const k0=at(s0[0],s0[1]);if(k0>=0&&drive[k0]){seen[k0]=1;q.push(k0)}
 while(q.length){const k=q.pop(),i=k%W,j=k/W|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const i2=i+di,j2=j+dj;if(i2<0||j2<0||i2>=W||j2>=H)continue;const k2=j2*W+i2;if(seen[k2]||drive[k2]!==1)continue;seen[k2]=1;q.push(k2)}}
 const links=(N.links||[]).filter(l=>l.k==='ramp');
 const fo={n,y:F.y,h:F.h,oneway:F.park.oneway,ramps:F.park.rampList,links:[]};
 for(const l of links){const rr=F.park.rampList.find(x=>x.id===l.id);let u,sg,pin;
  if(rr.kind==='spiral'){/* 나선: 이 층 끝에서 길(path)을 따라 들어간 쪽 */const P=l.path,st=Math.hypot(P[0][0]-l.at[0],P[0][1]-l.at[1])<.05;const a=st?P[0]:P[P.length-1];let k=st?1:P.length-2;while(Math.hypot(P[k][0]-a[0],P[k][1]-a[1])<.5)k+=st?1:-1;const b=P[k],ul=Math.hypot(b[0]-a[0],b[1]-a[1]);u=[(b[0]-a[0])/ul,(b[1]-a[1])/ul];sg=1;pin=[a[0]+u[0]*1.0,a[1]+u[1]*1.0]}
  else{const ux=rr.end[0]-rr.start[0],uz=rr.end[1]-rr.start[1],ul=Math.hypot(ux,uz);u=[ux/ul,uz/ul];sg=(l.at[0]===rr.start[0]&&l.at[1]===rr.start[1])?1:-1;pin=[l.at[0]+u[0]*sg*1.0,l.at[1]+u[1]*sg*1.0]}
  const kin=at(pin[0],pin[1]);const LEAK_AT=rr.kind==='spiral'?3.0:2.0;/* 나선: 끝 2.5 m는 마당과 겹침 */
  // 옆으로 새는 곳: 램프 칸 ↔ 램프 밖 차 칸이 맞닿은 곳 중 바닥 끝(2 m 안) 아닌 것
  const poly=F.park.ramps[l.id][0];let leak=0,leakP=null;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(drive[k]!==1||!pip(poly,cx(i),cz(j)))continue;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const i2=i+di,j2=j+dj;if(i2<0||j2<0||i2>=W||j2>=H)continue;const k2=j2*W+i2;if(!drive[k2]||pip(poly,cx(i2),cz(j2)))continue;
    const along=Math.abs((cx(i)-l.at[0])*u[0]+(cz(j)-l.at[1])*u[1]);if(along>LEAK_AT){leak++;leakP=[+cx(i).toFixed(1),+cz(j).toFixed(1)]}}}
  fo.links.push({id:l.id,way:l.way,at:l.at,other:l.other,main:kin>=0&&!!seen[kin]&&drive[kin]===1,leak,leakP})}
 out.floors.push(fo)}
const src=fs.readFileSync(path.join(R,'dept_build.js'),'utf8');const m=src.match(/const HW=\(r\.w\|\|([\d.]+)\)\/2,WT=([\d.]+),CB=([\d.]+),CH=([\d.]+),PH=([\d.]+)/);/* 9차: 램프 판 폭 = 자료 r.w(없으면 5.2) */
out.body=m?{W0:+m[1],WT:+m[2],CB:+m[3],CH:+m[4],PH:+m[5]}:null;
console.log(JSON.stringify(out));
