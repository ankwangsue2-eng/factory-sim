// 조사용: dept_build.js 과속방지턱 놓는 법을 그대로 따라 해서(코드 안 고침) 턱 길이·띠/건널목 침범·교차로 위 여부를 잼
const fs=require('fs'),path=require('path');global.window=global;
const REPO=process.argv[2],n=process.argv[3];
const T=require(path.join(REPO,'vendor','three.min.js'));const DB=require(path.join(REPO,'dept_build.js'));
eval(fs.readFileSync(path.join(REPO,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];
const r=DB.build(T,F,{});const nav=r.nav;const {W,H,code,x0,z0,cs}=nav;
const at=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?-1:j*W+i};
const inR=(q,px,pz)=>{const [x,z,dx,dz,L,Wd]=q;const a=(px-x)*dx+(pz-z)*dz,b=(px-x)*-dz+(pz-z)*dx;return Math.abs(a)<=L/2&&Math.abs(b)<=Wd/2};
const BQ=nav.bandQ.filter(q=>!q[8]),XQ=nav.xw.map(x=>[x.x,x.z,x.ux,x.uz,x.L,x.W]);
const out=[];
for(const sg of F.park.oneway){const a=sg[0],b=sg[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<20)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;const m=[a[0]+dx*L*.5,a[1]+dz*L*.5];const k=at(m[0],m[1]);if(k<0||code[k]!==3){out.push(`  (${m.map(v=>v.toFixed(1))}) 턱 없음(가운데가 차로 칸 아님)`);continue}
 let wl=0,wr=0;for(let t=.25;t<6;t+=.25){const k1=at(m[0]-dz*t,m[1]+dx*t);if(k1>=0&&code[k1]===3)wl=t;else break}for(let t=.25;t<6;t+=.25){const k2=at(m[0]+dz*t,m[1]-dx*t);if(k2>=0&&code[k2]===3)wr=t;else break}
 const Wt=wl+wr;let band=0,xw=0;for(let v=-wl;v<=wr;v+=.1)for(const u of [-.17,0,.17]){const px=m[0]+(-dz)*(-v)+dx*u,pz=m[1]+dx*(-v)+dz*u;/* v 방향: 왼(+)=(-dz,dx) */const qx=m[0]-dz*(-v)+dx*u,qz=m[1]+dx*(-v)+dz*u;if(BQ.some(q=>inR(q,qx,qz))){band++;break}if(XQ.some(q=>inR(q,qx,qz))){xw++;break}}
 // 앞뒤 12 m 안 교차로(옆으로 트임) · 건널목 거리
 const dX=Math.min(...nav.xw.map(x=>Math.hypot(x.x-m[0],x.z-m[1])));
 out.push(`  차로 (${a})→(${b}) 가운데 (${m.map(v=>v.toFixed(1))}) 턱 길이 ${Wt.toFixed(2)} m(왼 ${wl}·오 ${wr}) · 띠 칠 위 ${(band*.1).toFixed(1)} m · 건널목 칠 위 ${(xw*.1).toFixed(1)} m · 가까운 건널목 ${dX.toFixed(1)} m`)}
console.log(n);console.log(out.join('\n'));
