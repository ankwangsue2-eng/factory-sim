// 조사용: 한 방향 차로 끝에서 앞으로(시작은 뒤로) 차 다니는 칸(drive=1)을 따라 가서 다른 차로 줄을 만나는지
const fs=require('fs'),path=require('path');global.window=global;
const REPO=process.argv[2],n=process.argv[3];
const T=require(path.join(REPO,'vendor','three.min.js'));const DB=require(path.join(REPO,'dept_build.js'));
eval(fs.readFileSync(path.join(REPO,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];
const r=DB.build(T,F,{});const nav=r.nav;const {W,H,x0,z0,cs}=nav;const drv=nav.drive;
const dv=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?0:drv[j*W+i]};
if(process.argv[4]){const i=+process.argv[4];F.park.oneway[i]=[F.park.oneway[i][1],F.park.oneway[i][0]]}const ow=F.park.oneway;const U=s=>{const L=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]);return [(s[1][0]-s[0][0])/L,(s[1][1]-s[0][1])/L,L]};
const near=(p,i)=>{const res=[];ow.forEach((o,j)=>{if(j===i)return;const [ux,uz,L]=U(o);const t=(p[0]-o[0][0])*ux+(p[1]-o[0][1])*uz,d=Math.abs((p[0]-o[0][0])*-uz+(p[1]-o[0][1])*ux);if(d<1.2&&t>-6&&t<L+6)res.push({j,t,L,ux,uz})});return res};
const rows=[];let bad=0;
ow.forEach((s,i)=>{const [ux,uz]=U(s);
 for(const [k,p,sg] of [['끝',s[1],1],['시작',s[0],-1]]){let found=null,stop=null;for(let t=.5;t<20;t+=.25){const x=p[0]+ux*sg*t,z=p[1]+uz*sg*t;if(dv(x,z)!==1){stop=t;break}const h=near([x,z],i);if(h.length){found={h,t};break}}
  let st;if(found){const h=found.h[0];const o=ow[h.j];const ou=U(o);const dot=ux*ou[0]+uz*ou[1];
    if(k==='끝'){st=(dot<-.9)?`정면 충돌(차로 ${h.j}와 마주 봄)`:`차로 ${h.j}로 이어짐(${found.t.toFixed(1)} m)`;
      // 끝이 다른 차로의 '끝'에 닿고 그 차로도 거기서 끝나면 → 둘 다 갈 곳 없음
      if(h.t>h.L-1.5&&dot>-.9&&Math.abs(dot)<.5){st=`막힘: 차로 ${h.j} 끝과 만남(둘 다 들어오기만 함)`}}
    else{st=(dot<-.9)?`정면 충돌(차로 ${h.j}와 마주 봄)`:`차로 ${h.j}에서 들어옴(${found.t.toFixed(1)} m)`;if(h.t<1.5&&Math.abs(dot)<.5)st=`막힘: 차로 ${h.j} 시작과 만남(둘 다 나가기만 함)`}}
  else st=`벽/끝 ${stop!=null?stop.toFixed(1)+' m 앞':''} — 다른 차로 못 만남`;
  if(!/이어짐|들어옴/.test(st))bad++;rows.push(`  ${i}${k} (${p.map(v=>+v.toFixed(1))}) ${st}`)}});
console.log(`${n}: 한 방향 차로 ${ow.length}개, 문제 끝 ${bad}`);console.log(rows.join('\n'));
