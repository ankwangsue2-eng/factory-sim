// 빈 바닥 찾기(조사용): 주차 구역 안 칸(4)·칠한 띠·건널목 아닌 '띠 코드(7)' 칸 = 아무 칠 없는 바닥
const fs=require('fs'),path=require('path');global.window=global;
const REPO=process.argv[2],n=process.argv[3],out=process.argv[4];
const T=require(path.join(REPO,'vendor','three.min.js'));const DB=require(path.join(REPO,'dept_build.js'));
eval(fs.readFileSync(path.join(REPO,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];
const r=DB.build(T,F,{});const nav=r.nav;const {W,H,code,x0,z0,cs}=nav;
const painted=new Uint8Array(W*H);
const fillQ=(x,z,dx,dz,L,Wd,v)=>{const nx=-dz,nz=dx;for(let t=-L/2;t<=L/2;t+=cs/2)for(let o=-Wd/2;o<=Wd/2;o+=cs/2){const px=x+dx*t+nx*o,pz=z+dz*t+nz*o;const i=Math.floor((px-x0)/cs),j=Math.floor((pz-z0)/cs);if(i>=0&&j>=0&&i<W&&j<H)painted[j*W+i]=v}};
for(const q of nav.bandQ){if(q[8])continue;fillQ(q[0],q[1],q[2],q[3],q[4],q[5]+.3,1)}
const isPark=k=>{const o=nav.REG[nav.reg[k]];return o&&o.t==='room'&&o.c==='parking'};const E=k=>(code[k]===7&&!painted[k])||(code[k]===2&&isPark(k));
const out_=[];const seen=new Uint8Array(W*H);const mask=new Uint8Array(W*H);
for(let k=0;k<W*H;k++){if(seen[k]||!E(k))continue;const st=[k];seen[k]=1;const cells=[];
 while(st.length){const q=st.pop();cells.push(q);const i=q%W;for(const d of [1,-1,W,-W]){const p=q+d;if(p<0||p>=W*H||seen[p]||!E(p))continue;if((d===1&&i===W-1)||(d===-1&&i===0))continue;seen[p]=1;st.push(p)}}
 const a=cells.length*cs*cs;if(a<6)continue;let mi=1e9,ma=-1e9,mj=1e9,mJ=-1e9;for(const q of cells){const i=q%W,j=(q/W)|0;mi=Math.min(mi,i);ma=Math.max(ma,i);mj=Math.min(mj,j);mJ=Math.max(mJ,j);mask[q]=1}
 out_.push({area:+a.toFixed(1),x0:+(x0+mi*cs).toFixed(2),x1:+(x0+(ma+1)*cs).toFixed(2),z0:+(z0+mj*cs).toFixed(2),z1:+(z0+(mJ+1)*cs).toFixed(2)})}
out_.sort((a,b)=>b.area-a.area);
// 가장 가까운 EV 문(코어 ev 링크)
const evs=nav.links.filter(l=>l.k==='ev'||/EV|홀/.test(l.a+l.b));
for(const o of out_){const cx=(o.x0+o.x1)/2,cz=(o.z0+o.z1)/2;let best=1e9;for(const d of nav.doors){if(!/hall|EV|홀|로비|lobby/i.test(String(d.a)))continue;best=Math.min(best,Math.hypot(d.p[0]-cx,d.p[1]-cz))}o.w=+(o.x1-o.x0).toFixed(1);o.l=+(o.z1-o.z0).toFixed(1);o.toDoor=+best.toFixed(1)}
fs.writeFileSync(out+'_empty.json',JSON.stringify({x0,z0,cs,W,H,empty:out_}));
const PAL={0:[40,40,40],1:[60,60,60],2:[235,225,200],3:[236,233,227],4:[205,202,195],5:[200,180,150],6:[230,200,90],7:[169,203,227],8:[60,130,210]};
const b=Buffer.alloc(W*H*3);for(let k=0;k<W*H;k++){let p=PAL[code[k]]||[255,0,255];if(mask[k])p=[240,120,120];b[k*3]=p[0];b[k*3+1]=p[1];b[k*3+2]=p[2]}
fs.writeFileSync(out+'_empty.ppm',Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),b]));
console.log(n,'stalls',nav.stalls.length,'dis',nav.stalls.filter(s=>s.t==='장애인').length,'types',JSON.stringify(nav.stalls.reduce((h,s)=>(h[s.t||'일반']=(h[s.t||'일반']||0)+1,h),{})));
console.log(n,'빈 바닥',out_.length,out_.map(o=>`${o.area}㎡ ${o.w}x${o.l} @x${o.x0}~${o.x1} z${o.z0}~${o.z1} 문${o.toDoor}m`).join('\n '));
