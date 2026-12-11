// 램프 검사용 자료 뽑기 — node tools/dept_ramp_dump.js  → JSON(stdout)
// dept_build.js로 지하층 + 1층을 만들어(3D와 같은 함수) 길찾기 격자에서 램프 둘레의 차 길 연결을 잼.
// 램프 판 높이 식은 dept_build.js 램프 부분과 같음: 올라가는 판 y = rise·(z1−z)/L (북쪽 z0가 높음), 내려가는 판 y = −drop·(z−z0)/L.
const fs=require('fs'),path=require('path');global.window=global;const R=path.join(__dirname,'..');
const T=require(path.join(R,'vendor','three.min.js'));const DB=require(path.join(R,'dept_build.js'));
const NAMES=['B5','B4','B3','B2','B1','1F'];const out={floors:[]};
const bb=rs=>{const p=rs[0];const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]};
for(const n of NAMES){eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];const r=DB.build(T,F,{});const N=r.nav;
 const fo={n,y:F.y,h:F.h,ya:F.ya,yb:F.yb,pb:!!F.pb,park:!!F.park,oneway:F.park?F.park.oneway:null,ramps:{}};
 if(F.park){const {W,H,cs,drive}=N;const ci=x=>Math.floor((x-N.x0)/cs),cj=z=>Math.floor((z-N.z0)/cs),cx=i=>N.x0+(i+.5)*cs,cz=j=>N.z0+(j+.5)*cs;
  const rects=Object.entries(F.park.ramps).map(([k,p])=>[k,bb(p)]);const inR=(x,z)=>rects.some(([,b])=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]);
  // 주 차로 덩어리: 한 방향 고리 첫 점에서 시작, 램프 칸은 빼고 퍼짐
  const seen=new Uint8Array(W*H);const s0=F.park.oneway[0][0];let q=[cj(s0[1])*W+ci(s0[0])];if(!drive[q[0]])q=[];for(const k of q)seen[k]=1;
  while(q.length){const k=q.pop(),i=k%W,j=k/W|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const i2=i+di,j2=j+dj;if(i2<0||j2<0||i2>=W||j2>=H)continue;const k2=j2*W+i2;if(seen[k2]||!drive[k2]||inR(cx(i2),cz(j2)))continue;seen[k2]=1;q.push(k2)}}
  for(const [k,b] of rects){const [x0,z0,x1,z1]=b;const L=z1-z0,rise=F.ya!=null?F.ya-F.y:F.h,drop=F.pb?F.y-F.yb:null;
   // 램프 칸(안)과 맞닿은 바깥 차 길 칸 = 들고나는 자리
   const con=[];for(let j=cj(z0)-1;j<=cj(z1)+1;j++)for(let i=ci(x0)-1;i<=ci(x1)+1;i++){if(i<0||j<0||i>=W||j>=H)continue;const k2=j*W+i;if(!drive[k2]||inR(cx(i),cz(j)))continue;
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const i2=i+di,j2=j+dj;const k3=j2*W+i2;if(i2<0||j2<0||i2>=W||j2>=H||!drive[k3]||!inR(cx(i2),cz(j2)))continue;con.push({x:cx(i),z:cz(j),zr:Math.min(Math.max(cz(j2),z0),z1),side:di?(di>0?'W':'E'):(dj>0?'N':'S'),main:!!seen[k2]});break}}
   // 램프 옆에 붙은 바닥 차 길(벽이 있어도) — 원래 들고나려던 자리(연결 띠)
   const touch=[];for(let j=cj(z0);j<=cj(z1);j++){const z=cz(j);if(z<z0||z>z1)continue;for(const [xs,sd] of [[x1+.3,'E'],[x0-.3,'W']]){const k2=j*W+ci(xs);if(drive[k2]&&!inR(xs,z))touch.push({side:sd,zr:z,main:!!seen[k2]})}}
   // 이어진 자리끼리 묶기(같은 쪽, z 0.6 m 안)
   const grp=[];con.sort((a,b)=>a.side.localeCompare(b.side)||a.zr-b.zr);for(const c of con){const g=grp[grp.length-1];if(g&&g.side===c.side&&c.zr-g.zb<.6){g.zb=c.zr;g.n++;g.main=g.main||c.main}else grp.push({side:c.side,za:c.zr,zb:c.zr,n:1,main:c.main})}
   const tg=[];for(const c of touch){const g=tg[tg.length-1];if(g&&g.side===c.side&&c.zr-g.zb<.6){g.zb=c.zr;g.n++;g.main=g.main||c.main}else tg.push({side:c.side,za:c.zr,zb:c.zr,n:1,main:c.main})}
   const up=z=>rise*(z1-z)/L,dn=z=>drop==null?null:-drop*(z-z0)/L;
   for(const g of [...grp,...tg]){let mx=0,mn=1e9;for(let z=g.za;z<=g.zb+1e-6;z+=.25){const s=Math.min(Math.abs(up(z)),dn(z)==null?1e9:Math.abs(dn(z)));mx=Math.max(mx,s);mn=Math.min(mn,s)}g.stepMax=+mx.toFixed(2);g.stepMin=+mn.toFixed(2);g.za=+g.za.toFixed(2);g.zb=+g.zb.toFixed(2)}
   fo.ramps[k]={rect:b,L,rise,drop,contacts:grp,touch:tg}}}
 out.floors.push(fo)}
// 판 크기(dept_build.js 램프 연석 줄에서 읽음 — 코드가 바뀌면 같이 바뀜)
const src=fs.readFileSync(path.join(R,'dept_build.js'),'utf8');const m=src.match(/\[x0\+\.35,(\.\d+),(\.\d+),COL\.curb\]/);const mw=src.match(/const xa=x0\+(\.\d+),xb=x1-(\.\d+)/);const mt=src.match(/const t=(\.\d+);face\(A\.solid,\[V3\(xa,yAt/);
out.curb={w:m?+m[1]:null,h:m?+m[2]:null,inset:mw?+mw[1]:null};out.slabT=mt?+mt[1]:null;
console.log(JSON.stringify(out));
