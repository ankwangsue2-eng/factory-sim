/* walk21 — 주차층 바닥 표시를 평면에서 계산하는 공용 함수 하나(지하 2~5층 모두 같은 함수, 광수 12/20 11:46 지적·15:11 '알아서 다 해').
   손 목록(plan_Bn.json links20)은 쓰지 않는다 — 옛 자료는 levels/1910/보관_links20/ 에 보관.
   규칙(RULES 5장 '주차장 횡단보도 규칙'·'바닥 표시 되돌림 금지'):
   ① 하늘색 보행로(폭 1.8 m) = 차로 줄마다 양옆 경계(주차칸 줄 앞·벽·코어 앞)를 따라 곧게, 경계 선은 그 줄에서 가장 흔한 자리(최빈값).
      벽·코어가 튀어나온 곳·램프·마당·바깥 판 밖은 칠하지 않음. 두 줄을 다 깔면 차로가 4.5 m보다 좁아지는 곳(로비 앞)은 문이 있는 쪽 한 줄만.
      가로 띠 끝은 섬 모서리에서 1.8 m 더 늘려 세로 띠와 ㄱ자로 이어지게.
   ② 횡단보도 = 보행로 띠가 끝나는 곳에서 그 띠를 곧게 이어 차로(띠 사이 칠 안 한 차로 폭 전부)를 건너 맞은편 띠에 닿으면 놓음 — 교차로 모서리마다 자동.
      길이 = 차로 폭(띠 끝~띠 끝, 빈칸 0), 폭 1.8 m(띠 폭), 차로와 직각. 출입구 앞이라고 따로 두지 않음.
   ③ 진입금지 바닥 글씨 자리 = 들어오는 다리마다 교차로 상자 끝(+건널목) + 2 m 고정 한 자리, 차로 가운데(parking.js noEntry 가 이 규칙으로 놓음).
   ④ 화살표 = 블록마다 교차로 상자 끝 + 8 m에서 시작, 20 m마다(건널목·진입금지 글씨 자리와 겹치면 그 한 개만 뒤로 비킴).
   이 파일은 parking.js 에 같은 글자로 들어가고(tools/주차표시_검사.py 가 같은지 확인), 검사 매크로가 node 로 직접 돌린다. */
function walk21(o){
 const BW=1.8,ST=.25,DMIN=4.5,code=o.code,C=o.C;
 const raw=(x,z)=>{const k=o.at(x,z);return k>=0&&(code[k]===C.LANE||code[k]===C.BAND||code[k]===C.XWALK)};
 const pass=(x,z)=>{const k=o.at(x,z);return k>=0&&(code[k]===C.LANE||code[k]===C.BAND||code[k]===C.XWALK||code[k]===C.LINK)};/* 문턱(LINK)은 띠가 지나감 */
 const lane=(x,z)=>pass(x,z)&&!o.bad(x,z);
 /* 얇은 막힘 = 기둥: 줄 따라 앞뒤 1 m 안에서 끝나는 것(벽 줄이 아님) */
 const thin=(s,u,sd,d)=>{let n=0;for(const du of [-1,-.5,.5,1]){const p=P(s,u+du,sd*(d+.3));if(pass(p[0],p[1]))n++}return n>=2};
 const kind=(x,z)=>{const k=o.at(x,z);return k<0?-1:code[k]};
 const segs=o.segs.map(s=>{const a=s[0],b=s[1];const hz=Math.abs(b[1]-a[1])<1e-6;/* 가로 줄(z 같음) */
  return {a,b,hz,c:hz?a[1]:a[0],u0:Math.min(hz?a[0]:a[1],hz?b[0]:b[1]),u1:Math.max(hz?a[0]:a[1],hz?b[0]:b[1])}}).filter(s=>s.u1-s.u0>3);
 const P=(s,u,v)=>s.hz?[u,s.c+v]:[s.c+v,u];/* u = 줄 따라, v = 옆(+ = x·z 큰 쪽) */
 const out={bands:[],cross:[],sides:[],narrow:[],skip:[],spurs:[]};
 // 1. 줄마다 양옆 경계 재기
 for(const s of segs){
  const st=[];for(let u=s.u0-12;u<=s.u1+12+1e-6;u+=ST){const c=P(s,u,0);if(!raw(c[0],c[1])){st.push(null);continue}
   const e={};for(const sd of [-1,1]){let d=0;
     for(;;){let lk=0,l0=0;while(d<14&&pass(...P(s,u,sd*(d+.125)))){if(kind(...P(s,u,sd*(d+.125)))===C.LINK){if(!lk)l0=d;lk+=ST;if(lk>1){d=l0;break}}else lk=0;d+=ST}if(lk>1)break;if(d>=14)break;/* 기둥(1 m 안 얇은 막힘)은 건너뜀 */let t=ST;while(t<=1&&!pass(...P(s,u,sd*(d+t+.125))))t+=ST;if(t>1||!thin(s,u,sd,d))break;d+=t}
     e[sd]=d;e['door'+sd]=[.2,.7,1.2,1.7].some(t=>kind(...P(s,u,sd*(d+t)))===C.LINK)||[.25,.75].some(t=>d-t>0&&kind(...P(s,u,sd*(d-t)))===C.LINK);e['k'+sd]=kind(...P(s,u,sd*(d+.2)));e['m'+sd]=[.2,.7,1.2].some(t=>{const k=kind(...P(s,u,sd*(d+t)));return k===C.STALL||k===C.LINK||k===C.WALK||k===C.STAFF})}
   st.push({u,e})}
  s.st=st;s.E={'-1':[],'1':[]};
  // 경계 덩어리(옆이 7 m 안에서 막힌 자리가 이어진 곳 — 2 m 넘게 트이면 끊음)마다 따로 최빈값
  for(const sd of [-1,1]){let grp=null,gap=0;const grps=[];
   for(const q of st){const adj=q&&q.e[sd]<=10;if(adj){if(!grp||gap>2){grp={qs:[]};grps.push(grp)}grp.qs.push(q);gap=0}else gap+=ST}
   /* 한 덩어리 안에서 경계가 1 m 넘게 바뀌어 1.5 m 넘게 이어지면(코어 면 ↔ 칸 줄 앞) 따로 나눔 */
   const split=[];for(const g of grps){let cur={qs:[]};const parts=[cur];for(const q of g.qs){const ref=cur.qs.length?cur.qs[Math.max(0,cur.qs.length-4)].e[sd]:q.e[sd];if(cur.qs.length&&Math.abs(q.e[sd]-ref)>1){cur={qs:[]};parts.push(cur)}cur.qs.push(q)}
    for(let i=0;i<parts.length;i++){if(parts[i].qs.length<6&&split.length&&i>0){split[split.length-1].qs.push(...parts[i].qs)}else split.push(parts[i])}}
   grps.length=0;grps.push(...split);
   for(const g of grps){const h={};let n=0,need=0;for(const q of g.qs){const d=q.e[sd];const k=q.e['k'+sd];if(q.e['m'+sd])need++;if(k!==C.STALL&&k!==C.BLK&&k!==C.WALK&&k!==C.LINK&&k!==C.STAFF)continue;h[d]=(h[d]||0)+1;n++}
    if(need<4)continue;/* 칸·문·로비가 없는 맨벽(바깥벽)은 띠 없음 */
    let best=null;for(const d in h)if(best==null||h[d]>h[best]||h[d]===h[best]&&+d>+best)best=d;if(n<8||best==null)continue;
    const E=+best;s.E[sd].push(E);for(const q of g.qs)q['E'+sd]=E}}
  // 2. 자리마다 띠 켜기(그 자리 덩어리의 경계 선)
  for(const q of st){if(!q)continue;q.on={};for(const sd of [-1,1]){const E=q['E'+sd];if(E==null){q.on[sd]=0;continue}const d=q.e[sd];
    let ok=d>=E-.55&&d<=E+3;if(ok)for(const v of [E-BW+.15,E-BW/2,E-.6]){const p=P(s,q.u,sd*v);if(!lane(p[0],p[1])){ok=false;break}}q.on[sd]=ok?1:0}}
  // 3. 좁은 곳(두 줄이면 차로 4.5 m 미만): 문(LINK) 쪽 한 줄만 — 문 수를 세서 정함
  /* 좁은 구간(이어진 자리)마다 문 수를 따로 셈 */
  const isN=q=>q&&q.on[-1]&&q.on[1]&&q['E-1']+q.E1-2*BW<DMIN;const nruns=[];let nr=null;
  for(const q of st){if(isN(q)){if(!nr||q.u-nr.b>1.01){nr={a:q.u,b:q.u,qs:[]};nruns.push(nr)}nr.b=q.u;nr.qs.push(q)}}
  for(const R of nruns){const doors={'-1':0,'1':0};for(const q of st)if(q&&q.u>=R.a-2&&q.u<=R.b+2)for(const sd of [-1,1])if(q.e['door'+sd])doors[sd]++;
   const keep=doors[1]>=doors[-1]?1:-1;for(const q of R.qs){q.on[-keep]=0;q.narrow=1}}
  // 4. 켜진 자리를 이어 띠 조각으로(1 m 안 빈틈은 메움, 1.5 m 미만 조각은 버림)
  for(const sd of [-1,1]){const runs=[];let r=null;
   const gapOK=(u0,u1,E)=>{for(let u=u0;u<=u1+1e-6;u+=ST)for(const v of [E-BW+.15,E-BW/2,E-.6]){const p=P(s,u,sd*v);if(!lane(p[0],p[1]))return false}return true};
   for(const q of st){if(q&&q.on[sd]){const E=q['E'+sd];if(r&&r.E===E&&(q.u-r.b<=1+1e-6||q.u-r.b<=3+1e-6&&gapOK(r.b,q.u,E)))r.b=q.u;else{r={a:q.u,b:q.u,E};runs.push(r)}}}
   for(const r of runs){const E=r.E;let a=r.a-ST/2,b=r.b+ST/2;if(b-a<1.5)continue;
    const nar=st.some(q=>q&&q.narrow&&q.u>=a&&q.u<=b);
    out.sides.push({seg:s.hz?'z'+s.c:'x'+s.c,sd,E,a,b,narrow:nar?1:0});
    const v0=sd*(E-BW),v1=sd*E;s.bandsd=s.bandsd||{};
    out.bands.push({s,sd,a,b,lo:Math.min(v0,v1),hi:Math.max(v0,v1)})}}
 }
 // 4b. 같은 줄 같은 쪽에서 경계가 바뀌어 띠가 옆으로 꺾이면(코어 면↔칸 줄) 안쪽 조각을 1.8 m 늘려 겹쳐 이음
 for(const A of out.bands)for(const B of out.bands){if(A===B||A.s!==B.s||A.sd!==B.sd)continue;const EA=Math.max(Math.abs(A.lo),Math.abs(A.hi)),EB=Math.max(Math.abs(B.lo),Math.abs(B.hi));if(EA>=EB-.3)continue;/* A = 안쪽(경계가 차로 쪽으로 나온 조각) */
  for(const dir of [-1,1]){const ua=dir<0?A.a:A.b,ub=dir<0?B.b:B.a;if(Math.abs(ua-ub)>1.2)continue;let ok=true;for(let t=.1;t<=BW+1e-6&&ok;t+=.1)for(const v of [A.lo+.15,(A.lo+A.hi)/2,A.hi-.15]){const p=P(A.s,ua+dir*t,v);if(!lane(p[0],p[1])){ok=false;break}}
   if(ok){if(dir<0)A.a-=BW;else A.b+=BW}}}
 // 5. 가로 띠 끝을 섬 모서리 쪽으로 1.8 m 늘림(세로 띠와 ㄱ자) — 늘린 칸이 차로일 때만
 for(const B of out.bands){if(!B.s.hz)continue;for(const dir of [-1,1]){const u=dir<0?B.a:B.b;let ext=0;
   for(let t=.1;t<=BW+1e-6;t+=.1){let ok=true;for(const v of [B.lo+.15,(B.lo+B.hi)/2,B.hi-.15]){const p=P(B.s,u+dir*t,v);if(!lane(p[0],p[1])){ok=false;break}}if(!ok)break;ext=t}
   if(ext<BW-.05)continue;
   /* 그 모서리에 만날 세로 띠가 있을 때만 */const x0=dir<0?u-BW:u,x1=dir<0?u:u+BW,zL=B.s.c+B.lo,zH=B.s.c+B.hi;
   const meet=out.bands.some(V=>!V.s.hz&&Math.abs(V.s.c+V.lo-x0)<.3&&Math.abs(V.s.c+V.hi-x1)<.3&&V.a<=zH+.6&&V.b>=zL-.6);
   if(!meet)continue;if(dir<0)B.a-=BW;else B.b+=BW;B['x'+dir]=1}}
 const rect=B=>{const p=P(B.s,B.a,B.lo),q=P(B.s,B.b,B.hi);return [Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]};
 for(const B of out.bands)B.r=rect(B);
 // 세로 띠가 늘린 가로 띠 모서리와 겹치면 겹친 만큼 줄임(칠 겹침 0)
 for(const B of out.bands){if(B.s.hz)continue;for(const H of out.bands){if(!H.s.hz)continue;const r=B.r,h=H.r;const w=Math.min(r[2],h[2])-Math.max(r[0],h[0]),d=Math.min(r[3],h[3])-Math.max(r[1],h[1]);if(w<.05||d<.05)continue;
   if(h[1]<=r[1]+.05&&h[3]<r[3]){B.a=Math.max(B.a,h[3])}else if(h[3]>=r[3]-.05&&h[1]>r[1]){B.b=Math.min(B.b,h[1])}B.r=rect(B)}}
 const BANDS=out.bands.filter(B=>B.b-B.a>=.9);
 // 5b. 문(LINK 칸) 앞이 띠에 안 닿으면 문에서 곧게 가장 가까운 띠까지 짧은 띠(차로 가운데 선을 건너지 않을 때만 — 건너야 하면 문 앞 건널목은 두지 않음)
 if(o.W&&o.H&&o.cell){const {W,H}=o;const seen=new Uint8Array(W*H);const isLink=k=>k>=0&&code[k]===C.LINK;
  for(let k0=0;k0<W*H;k0++){if(seen[k0]||code[k0]!==C.LINK)continue;const q=[k0],cl=[];seen[k0]=1;while(q.length){const k=q.pop();cl.push(k);const i=k%W,j=(k/W)|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=W||jj>=H)continue;const kk=jj*W+ii;if(!seen[kk]&&code[kk]===C.LINK){seen[kk]=1;q.push(kk)}}}
   let sx=0,sz=0,ox=0,oz=0,nL=0;for(const k of cl){const p=o.cell(k);sx+=p[0];sz+=p[1];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p[0]+dx*.25,z=p[1]+dz*.25;const kk=o.at(x,z);if(kk>=0&&code[kk]===C.LANE&&!o.bad(x,z)){ox+=dx;oz+=dz;nL++}}}
   const cx=sx/cl.length,cz=sz/cl.length;if(!nL)continue;let ux=0,uz=0;if(Math.abs(ox)>=Math.abs(oz))ux=Math.sign(ox);else uz=Math.sign(oz);
   const xs=cl.map(k=>o.cell(k)[0]),zs=cl.map(k=>o.cell(k)[1]);const dw=ux?Math.max(...zs)-Math.min(...zs)+.25:Math.max(...xs)-Math.min(...xs)+.25;if(dw<.7||dw>3.2)continue;/* 3.2 m 넘는 LINK 덩어리는 문이 아님(트인 면) */
   const isL=(x,z)=>{const k=o.at(x,z);return k>=0&&code[k]===C.LANE&&!o.bad(x,z)};
   let f=0;while(f<3&&!isL(cx+ux*(f+.13),cz+uz*(f+.13)))f+=.25;if(f>=3)continue;/* 문턱 끝 */
   const fx=cx+ux*f,fz=cz+uz*f;const near=(x,z,m)=>BANDS.some(B=>x>=B.r[0]-m&&x<=B.r[2]+m&&z>=B.r[1]-m&&z<=B.r[3]+m);
   if([.35,.7,1.05].every(t=>near(fx+ux*t,fz+uz*t,0)))continue;/* 문 바로 앞(0.35~1.05 m)이 띠면 이어짐 */
   const march=(px,pz,vx,vz,mx)=>{for(let d=.1;d<=mx;d+=.1){const x=px+vx*d,z=pz+vz*d;if([0,-.5,.5].some(w=>near(x-vz*w,z+vx*w,0)))return d;let ok=true;for(const w of [-.5,0,.5]){if(!lane(x-vz*w,z+vx*w)){ok=false;break}}if(!ok)return null}return null};
   let hitD=march(fx,fz,ux,uz,8);
   const door={x:+cx.toFixed(2),z:+cz.toFixed(2),ux,uz,res:''};out.spurs.push(door);
   if(hitD==null){/* 곧게 못 닿으면: 문 앞 1.2 m 나가서 옆으로(ㄱ자) */const bx=fx+ux*1.2,bz=fz+uz*1.2;let best=null;
    if(march(fx,fz,ux,uz,1.2)==null&&[0,.6,1.2].every(t=>lane(fx+ux*t,fz+uz*t)))for(const sg of [-1,1]){const vx=-uz*sg,vz=ux*sg;const d=march(bx,bz,vx,vz,6);if(d!=null&&(!best||d<best.d))best={d,vx,vz}}
    if(!best){/* 옆으로 가다 띠 끝 줄(3 m 안)에 닿으면 그 띠를 늘려 이음 */
     for(const sg of [-1,1]){if(best)break;const vx=-uz*sg,vz=ux*sg;for(let d=.1;d<=6&&!best;d+=.1){const x=bx+vx*d,z=bz+vz*d;if(![-.5,0,.5].every(w=>lane(x-vz*w,z+vx*w)))break;
       for(const B of BANDS){const r=B.r;const vert=r[3]-r[1]>r[2]-r[0];if(vert&&x>=r[0]&&x<=r[2]&&(z>r[3]&&z-r[3]<=3||z<r[1]&&r[1]-z<=3)){const z0=Math.min(z-.6,r[1]),z1=Math.max(z+.6,r[3]);let ok=true;for(let zz=z0;zz<=z1&&ok;zz+=.25)for(const xx of [r[0]+.15,r[2]-.15])if(!lane(xx,zz)&&!(zz>=r[1]&&zz<=r[3])){ok=false;break}if(ok){r[1]=z0;r[3]=z1;best={d,vx,vz,ext:1}}break}
        if(!vert&&z>=r[1]&&z<=r[3]&&(x>r[2]&&x-r[2]<=3||x<r[0]&&r[0]-x<=3)){const x0=Math.min(x-.6,r[0]),x1=Math.max(x+.6,r[2]);let ok=true;for(let xx=x0;xx<=x1&&ok;xx+=.25)for(const zz of [r[1]+.15,r[3]-.15])if(!lane(xx,zz)&&!(xx>=r[0]&&xx<=r[2])){ok=false;break}if(ok){r[0]=x0;r[2]=x1;best={d,vx,vz,ext:1}}break}}}}}
    if(!best){door.res='띠 못 닿음';continue}
    const w=.6;BANDS.push({r:ux?[Math.min(fx,bx),cz-w,Math.max(fx,bx)+(ux>0?w:0)-(ux<0?0:0),cz+w]:[cx-w,Math.min(fz,bz),cx+w,Math.max(fz,bz)],spur:1,a:0,b:1.2,s:{hz:!!ux,c:ux?cz:cx}});
    const ex=bx+best.vx*best.d,ez=bz+best.vz*best.d;BANDS.push({r:[Math.min(bx,ex)-w,Math.min(bz,ez)-w,Math.max(bx,ex)+w,Math.max(bz,ez)+w],spur:1,a:0,b:best.d,s:{hz:!!best.vx,c:best.vx?bz:bx}});
    door.res='ㄱ자 짧은 띠 '+(1.2+best.d).toFixed(1)+' m';continue}
   const crossC=segs.some(S=>{if(ux&&!S.hz){return S.c>Math.min(fx,fx+ux*hitD)&&S.c<Math.max(fx,fx+ux*hitD)&&fz>=S.u0-1&&fz<=S.u1+1}if(uz&&S.hz){return S.c>Math.min(fz,fz+uz*hitD)&&S.c<Math.max(fz,fz+uz*hitD)&&fx>=S.u0-1&&fx<=S.u1+1}return false});
   if(crossC){door.res='차로 가운데를 건넘 — 안 둠';continue}
   let w2=Math.max(BW,dw)/2;for(const ww of [w2,.9,.6]){w2=ww;let ok=true;for(let d=.1;d<hitD&&ok;d+=.2)for(const l of [-ww+.1,ww-.1])if(!lane(fx+ux*d-uz*l,fz+uz*d+ux*l)){ok=false;break}if(ok)break}const a=Math.min(0,ux*hitD+uz*hitD),b=Math.max(0,ux*hitD+uz*hitD);
   const r=ux?[Math.min(fx,fx+ux*hitD),cz-w2,Math.max(fx,fx+ux*hitD),cz+w2]:[cx-w2,Math.min(fz,fz+uz*hitD),cx+w2,Math.max(fz,fz+uz*hitD)];
   door.res='짧은 띠 '+hitD.toFixed(1)+' m';BANDS.push({r,spur:1,a:0,b:hitD,s:{hz:!!ux,c:ux?cz:cx}})}}
 // 5c. 띠 끝 모서리가 램프 마당·바깥 판 밖에 걸치면(칸 반쪽 차이) 끝을 0.05 m씩 줄임
 for(const B of BANDS){const r=B.r;const along=(r[2]-r[0])>=(r[3]-r[1])?0:1;for(const end of [0,1]){for(let k=0;k<40;k++){const u=along?(end?r[3]-.02:r[1]+.02):(end?r[2]-.02:r[0]+.02);const c=along?[[r[0]+.02,u],[r[2]-.02,u]]:[[u,r[1]+.02],[u,r[3]-.02]];if(!c.some(p=>o.bad(p[0],p[1])))break;if(along){if(end)r[3]-=.05;else r[1]+=.05}else{if(end)r[2]-=.05;else r[0]+=.05}}}}
 const inBand=(x,z,ex)=>BANDS.some(B=>B!==ex&&x>=B.r[0]-1e-6&&x<=B.r[2]+1e-6&&z>=B.r[1]-1e-6&&z<=B.r[3]+1e-6);
 // 6. 횡단보도: 띠 끝에서 띠를 곧게 이어 차로를 건너 맞은편 띠에 닿으면
 const key=new Set();
 for(const B of BANDS)for(const dir of [-1,1]){const r=B.r;const along=B.s.hz?0:1;/* 띠가 놓인 축: 가로 띠 = x 따라 */
  const mid=B.s.hz?(r[1]+r[3])/2:(r[0]+r[2])/2;const ux=B.s.hz?dir:0,uz=B.s.hz?0:dir;
  let t=(dir<0?(along?r[1]:r[0]):(along?r[3]:r[2]));/* 띠 끝 좌표(줄 따라) */
  const pt=u=>B.s.hz?[u,mid]:[mid,u];
  // 다른 띠 안이면 그 띠 끝까지 지나감
  let u=t,guard=0;while(guard++<200&&inBand(...pt(u+dir*.05),B))u+=dir*.05;
  const s0=u;let L=0,hit=false;
  for(let d=.05;d<=10.5;d+=.05){const p=pt(s0+dir*d);if(inBand(p[0],p[1],B)){hit=true;L=d-.05;break}let ok=true;for(const w of [-BW/2+.15,0,BW/2-.15]){const q=B.s.hz?[p[0],p[1]+w]:[p[0]+w,p[1]];if(!lane(q[0],q[1])){ok=false;break}}if(!ok)break}
  if(!hit||L<2)continue;
  // 맞은편 띠 끝 좌표로 정확히 맞춤
  const s1=s0+dir*L;let e2=s1;{const p=pt(s1+dir*.05);for(const D of BANDS){if(D===B)continue;const q=D.r;if(p[0]>=q[0]-1e-6&&p[0]<=q[2]+1e-6&&p[1]>=q[1]-1e-6&&p[1]<=q[3]+1e-6){e2=B.s.hz?(dir>0?q[0]:q[2]):(dir>0?q[1]:q[3]);break}}}
  const lo=Math.min(s0,e2),hi=Math.max(s0,e2);const Lm=hi-lo;if(Lm<2)continue;
  const c=(lo+hi)/2;const x=B.s.hz?c:mid,z=B.s.hz?mid:c;const k=x.toFixed(1)+','+z.toFixed(1);if(key.has(k))continue;
  /* 교차로 모서리만: 건너는 차로(띠와 직각인 줄)의 가운데 선이 건널목 안을 지나고, 띠가 붙은 줄과 만나는 점이 2.35~6.2 m 옆 */
  let corner=null;
  for(const S of segs){if(S.hz===B.s.hz)continue;if(S.c<lo-2||S.c>hi+2)continue;/* 차로 가운데 선이 띠 쪽으로 치우친 곳(띠가 선을 덮음)은 2 m까지 봐 줌 */if(mid<S.u0-8||mid>S.u1+8)continue;
   const T=segs.find(T=>T.hz===B.s.hz&&Math.abs(T.c-mid)>=1.5&&Math.abs(T.c-mid)<=7&&S.c>=T.u0-.5&&S.c<=T.u1+.5&&T.c>=S.u0-.5&&T.c<=S.u1+.5);
   if(!T)continue;corner=B.s.hz?[S.c,T.c]:[T.c,S.c];break}
  if(corner&&out.cross.some(q=>{const hx=q.ux*q.L/2+q.uz*q.W/2,hz=q.uz*q.L/2+q.ux*q.W/2,HX=ux?Lm/2:BW/2,HZ=ux?BW/2:Lm/2;return Math.abs(q.x-x)<hx+HX-.05&&Math.abs(q.z-z)<hz+HZ-.05||Math.hypot(q.x-x,q.z-z)<3}))continue;
  if(corner){/* 건널목 옆 0.2 m까지 벽·설비가 없어야(줄무늬가 벽에 붙지 않게) */const half=BW/2+.2;for(let d=.1;d<Lm-.1&&corner;d+=.25){const along=lo+d;for(const w of [-half,half]){const p=B.s.hz?[along,mid+w]:[mid+w,along];if(!pass(p[0],p[1])){corner=null;break}}}}
  if(!corner){out.skip.push({x:+x.toFixed(2),z:+z.toFixed(2),L:+Lm.toFixed(2),why:'교차로 모서리 아님'});continue}
  key.add(k);
  out.cross.push({x:+x.toFixed(3),z:+z.toFixed(3),ux:Math.abs(ux),uz:Math.abs(uz),L:+Lm.toFixed(3),W:BW,why:'코너 '+corner[0]+','+corner[1]})}
 // 6b. 직각 건널목 둘이 모서리에서 겹치면 겹친 만큼 긴 쪽 끝을 줄임(맞닿게)
 const qr=q=>{const hx=q.ux*q.L/2+q.uz*q.W/2,hz=q.uz*q.L/2+q.ux*q.W/2;return [q.x-hx,q.z-hz,q.x+hx,q.z+hz]};
 for(const A of out.cross)for(const B of out.cross){if(A===B||A.ux===B.ux)continue;const a=qr(A),b=qr(B);const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w<=.001||h<=.001)continue;
  const T=A.L>=B.L?A:B,O=T===A?b:a,t=qr(T);if(T.ux){const cut=Math.min(t[2],O[2])-Math.max(t[0],O[0]);if(T.x<(O[0]+O[2])/2){T.L-=cut;T.x-=cut/2}else{T.L-=cut;T.x+=cut/2}}else{const cut=Math.min(t[3],O[3])-Math.max(t[1],O[1]);if(T.z<(O[1]+O[3])/2){T.L-=cut;T.z-=cut/2}else{T.L-=cut;T.z+=cut/2}}
  T.L=+T.L.toFixed(3);T.x=+T.x.toFixed(3);T.z=+T.z.toFixed(3)}
 // 7. 건널목 양 끝이 띠에 빈칸 없이 닿게: 끝 너머 1.8 m 깊이로 안 덮인 곳만 작은 띠를 채움
 for(const q of out.cross)for(const sg of [-1,1]){const ex=q.x+sg*q.ux*q.L/2,ez=q.z+sg*q.uz*q.L/2;let miss=false;for(let l=-.9;l<=.9+1e-6;l+=.05){const x=ex+sg*q.ux*.02-q.uz*l,z=ez+sg*q.uz*.02+q.ux*l;if(!inBand(x,z)){miss=true;break}}
  if(!miss)continue;const r=q.ux?[Math.min(ex,ex+sg*BW),q.z-BW/2,Math.max(ex,ex+sg*BW),q.z+BW/2]:[q.x-BW/2,Math.min(ez,ez+sg*BW),q.x+BW/2,Math.max(ez,ez+sg*BW)];
  BANDS.push({r,patch:1,a:0,b:BW,s:{hz:!!q.ux,c:q.ux?q.z:q.x}})}
 out.bandRects=BANDS.map(B=>B.r.map(v=>+v.toFixed(3)));
 out.segs=segs.map(s=>({hz:s.hz,c:s.c,u0:s.u0,u1:s.u1,E:s.E}));
 for(const B of out.bands){delete B.s}
 return out}
if(typeof module!=='undefined')module.exports={walk21};
