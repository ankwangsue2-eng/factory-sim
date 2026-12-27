/* walk21 — 주차층 바닥 표시를 평면에서 계산하는 공용 함수 하나(지하 2~5층 모두 같은 함수, 광수 12/20 11:46 지적·15:11 '알아서 다 해').
   손 목록(plan_Bn.json links20)은 쓰지 않는다 — 옛 자료는 levels/1910/보관_links20/ 에 보관.
   규칙(RULES 5장 '주차장 횡단보도 규칙'·'바닥 표시 되돌림 금지'):
   ① 하늘색 보행로(폭 1.8 m) = 차로 줄마다 양옆 경계(주차칸 줄 앞·벽·코어 앞)를 따라 곧게, 경계 선은 그 줄에서 가장 흔한 자리(최빈값).
      벽·코어가 튀어나온 곳·램프·마당·바깥 판 밖은 칠하지 않음. 로비 앞 좁은 한 방향 찻길도 양쪽 다(광수 12/22 19:26) — 두 줄을 깔면 차 자리가 2.35 m도 안 남는 곳만 문이 있는 쪽 한 줄.
      가로 띠 끝은 섬 모서리에서 1.8 m 더 늘려 세로 띠와 ㄱ자로 이어지게.
   ② 횡단보도 = 교차로(차로 줄 두 개가 만나는 점)의 갈래마다 하나 — 교차로에서 가장 가까운 '양쪽 띠가 다 있는 자리'(광수 12/22, 전에는 띠가 끝나는 곳만 봐서 ㅗ·ㅏ 모양에서 빠졌음).
      길이 = 차로 폭(띠 끝~띠 끝, 빈칸 0), 폭 1.8 m(띠 폭), 차로와 직각. 출입구 앞이라고 따로 두지 않음.
   ③ 진입금지 바닥 글씨 자리 = 들어오는 다리마다 교차로 상자 끝(+건널목) + 2 m 고정 한 자리, 차로 가운데(parking.js noEntry 가 이 규칙으로 놓음).
   ④ 화살표 = 블록마다 교차로 상자 끝 + 8 m에서 시작, 20 m마다(건널목·진입금지 글씨 자리와 겹치면 그 한 개만 뒤로 비킴).
   이 파일은 parking.js 에 같은 글자로 들어가고(tools/주차표시_검사.py 가 같은지 확인), 검사 매크로가 node 로 직접 돌린다. */
function walk21(o){
 const BW=1.8,ST=.25,DMIN=2.35,code=o.code,C=o.C;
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
  // 2. 자리마다 띠 켜기(그 자리 덩어리의 경계 선). o.off = 일부러 빼는 줄 [{hz,c,sd,a,b}] — 광수가 '그 줄 빼'라고 하면 parking.js OFF21 에 한 줄만 적음
  const off=(u,sd)=>(o.off||[]).some(k=>k.hz===s.hz&&Math.abs(k.c-s.c)<.5&&k.sd===sd&&u>=k.a&&u<=k.b);
  for(const q of st){if(!q)continue;q.on={};for(const sd of [-1,1]){const E=q['E'+sd];if(E==null||off(q.u,sd)){q.on[sd]=0;continue}const d=q.e[sd];
    let ok=d>=E-.55&&d<=E+3;if(ok)for(const v of [E-BW+.15,E-BW/2,E-.6]){const p=P(s,q.u,sd*v);if(!lane(p[0],p[1])){ok=false;break}}q.on[sd]=ok?1:0}}
  // 3. 좁은 곳(두 줄이면 차 자리 2.35 m 미만): 문(LINK) 쪽 한 줄만 — 문 수를 세서 정함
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
   const meet=out.bands.some(V=>!V.s.hz&&Math.abs(V.s.c+V.lo-x0)<.5&&Math.abs(V.s.c+V.hi-x1)<.5&&V.a<=zH+.6&&V.b>=zL-.6);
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
   if(hitD==null){/* 곧게 못 닿으면: 문 앞 1.2 m 나가서 옆으로(ㄱ자) */const bx=fx+ux*BW/2,bz=fz+uz*BW/2;/* 12/25: 옆으로 가는 띠(1.8 m)가 문 앞 벽에 붙게 — 문 쪽으로 0.3 m 튀어나온 꼬리 0 */let best=null;
    if(march(fx,fz,ux,uz,1.2)==null&&[0,.6,1.2,1.7].every(t=>lane(fx+ux*t,fz+uz*t)))for(const sg of [-1,1]){const vx=-uz*sg,vz=ux*sg;const d=march(bx,bz,vx,vz,6);if(d!=null&&(!best||d<best.d))best={d,vx,vz}}
    if(!best){/* 옆으로 가다 띠 끝 줄(3 m 안)에 닿으면 그 띠를 늘려 이음 */
     for(const sg of [-1,1]){if(best)break;const vx=-uz*sg,vz=ux*sg;for(let d=.1;d<=6&&!best;d+=.1){const x=bx+vx*d,z=bz+vz*d;if(![-.5,0,.5].every(w=>lane(x-vz*w,z+vx*w)))break;
       for(const B of BANDS){const r=B.r;const vert=r[3]-r[1]>r[2]-r[0];if(vert&&x>=r[0]&&x<=r[2]&&(z>r[3]&&z-r[3]<=3||z<r[1]&&r[1]-z<=3)){const z0=Math.min(z-.6,r[1]),z1=Math.max(z+.6,r[3]);let ok=true;for(let zz=z0;zz<=z1&&ok;zz+=.25)for(const xx of [r[0]+.15,r[2]-.15])if(!lane(xx,zz)&&!(zz>=r[1]&&zz<=r[3])){ok=false;break}if(ok){r[1]=z0;r[3]=z1;best={d,vx,vz,ext:1}}break}
        if(!vert&&z>=r[1]&&z<=r[3]&&(x>r[2]&&x-r[2]<=3||x<r[0]&&r[0]-x<=3)){const x0=Math.min(x-.6,r[0]),x1=Math.max(x+.6,r[2]);let ok=true;for(let xx=x0;xx<=x1&&ok;xx+=.25)for(const zz of [r[1]+.15,r[3]-.15])if(!lane(xx,zz)&&!(xx>=r[0]&&xx<=r[2])){ok=false;break}if(ok){r[0]=x0;r[2]=x1;best={d,vx,vz,ext:1}}break}}}}}
    if(!best){door.res='띠 못 닿음';continue}
    const w=BW/2;/* 12/25: ㄱ자 짧은 띠도 1.8 m(전에는 1.2 m) */BANDS.push({r:ux?[Math.min(fx,bx),cz-w,Math.max(fx,bx)+(ux>0?w:0)-(ux<0?0:0),cz+w]:[cx-w,Math.min(fz,bz),cx+w,Math.max(fz,bz)],spur:1,a:0,b:1.2,s:{hz:!!ux,c:ux?cz:cx}});
    const ex=bx+best.vx*best.d,ez=bz+best.vz*best.d;let lx=bx,lz=bz;/* 12/25: 옆으로 가는 띠가 같은 방향 띠 끝에 닿으면 그 띠와 한 줄로(어긋난 턱 0) */
    for(const B of BANDS){const r=B.r,hzB=(r[2]-r[0])>(r[3]-r[1]);if(B.spur||hzB!==!!best.vx)continue;
     if(best.vx){const c=(r[1]+r[3])/2;if(Math.abs((r[3]-r[1])-BW)<.01&&Math.abs(c-bz)<=BW&&ex>=r[0]-.3&&ex<=r[2]+.3){lz=c;break}}
     else{const c=(r[0]+r[2])/2;if(Math.abs((r[2]-r[0])-BW)<.01&&Math.abs(c-bx)<=BW&&ez>=r[1]-.3&&ez<=r[3]+.3){lx=c;break}}}
    BANDS.push({r:best.vx?[Math.min(bx,ex)-w,lz-w,Math.max(bx,ex)+w,lz+w]:[lx-w,Math.min(bz,ez)-w,lx+w,Math.max(bz,ez)+w],spur:1,a:0,b:best.d,s:{hz:!!best.vx,c:best.vx?lz:lx}});
    door.res='ㄱ자 짧은 띠 '+(1.2+best.d).toFixed(1)+' m';continue}
   const crossC=segs.some(S=>{if(ux&&!S.hz){return S.c>Math.min(fx,fx+ux*hitD)&&S.c<Math.max(fx,fx+ux*hitD)&&fz>=S.u0-1&&fz<=S.u1+1}if(uz&&S.hz){return S.c>Math.min(fz,fz+uz*hitD)&&S.c<Math.max(fz,fz+uz*hitD)&&fx>=S.u0-1&&fx<=S.u1+1}return false});
   if(crossC){door.res='차로 가운데를 건넘 — 안 둠';continue}
   let w2=BW/2;for(const ww of [BW/2,.6]){/* 12/25 광수 '길 너비 다 똑같이': 문이 넓어도 띠는 1.8 m 한 값(벽에 걸릴 때만 1.2 m — basement_lane_check 가 셈) */w2=ww;let ok=true;for(let d=.1;d<hitD&&ok;d+=.2)for(const l of [-ww+.1,ww-.1])if(!lane(fx+ux*d-uz*l,fz+uz*d+ux*l)){ok=false;break}if(ok)break}const a=Math.min(0,ux*hitD+uz*hitD),b=Math.max(0,ux*hitD+uz*hitD);
   const r=ux?[Math.min(fx,fx+ux*hitD),cz-w2,Math.max(fx,fx+ux*hitD),cz+w2]:[cx-w2,Math.min(fz,fz+uz*hitD),cx+w2,Math.max(fz,fz+uz*hitD)];
   door.res='짧은 띠 '+hitD.toFixed(1)+' m';if(hitD>=.25)BANDS.push({r,spur:1,a:0,b:hitD,s:{hz:!!ux,c:ux?cz:cx}})/* 12/25: 0.25 m도 안 되는 실 같은 조각은 안 칠함(문이 띠에 바로 닿은 것) */}}
 // 5c. 띠 끝 모서리가 램프 마당·바깥 판 밖에 걸치면(칸 반쪽 차이) 끝을 0.05 m씩 줄임
 for(const B of BANDS){const r=B.r;const along=(r[2]-r[0])>=(r[3]-r[1])?0:1;for(const end of [0,1]){for(let k=0;k<40;k++){const u=along?(end?r[3]-.02:r[1]+.02):(end?r[2]-.02:r[0]+.02);const c=along?[[r[0]+.02,u],[r[2]-.02,u]]:[[u,r[1]+.02],[u,r[3]-.02]];if(!c.some(p=>o.bad(p[0],p[1])))break;if(along){if(end)r[3]-=.05;else r[1]+=.05}else{if(end)r[2]-=.05;else r[0]+=.05}}}}
 const inBand=(x,z,ex)=>BANDS.some(B=>B!==ex&&x>=B.r[0]-1e-6&&x<=B.r[2]+1e-6&&z>=B.r[1]-1e-6&&z<=B.r[3]+1e-6);
 // 5d. 정해 둔 자리(o.zone: 지하2층 발렛 마당처럼 광수가 확정한 배치): 네모 안 띠는 잘라 내고 확정 띠·건널목을 넣은 뒤, 나머지 모서리는 똑같이 계산
 const Zn=o.zone&&o.zone.rect;
 if(Zn){const ov=r=>Math.min(r[2],Zn[2])-Math.max(r[0],Zn[0])>.05&&Math.min(r[3],Zn[3])-Math.max(r[1],Zn[1])>.05;
  const clip=r=>{if(!ov(r))return [r];const q=[];if(r[1]<Zn[1])q.push([r[0],r[1],r[2],Zn[1]]);if(r[3]>Zn[3])q.push([r[0],Zn[3],r[2],r[3]]);if(r[0]<Zn[0])q.push([r[0],Math.max(r[1],Zn[1]),Zn[0],Math.min(r[3],Zn[3])]);if(r[2]>Zn[2])q.push([Zn[2],Math.max(r[1],Zn[1]),r[2],Math.min(r[3],Zn[3])]);return q.filter(t=>t[2]-t[0]>.5&&t[3]-t[1]>.5)};
  const keep=BANDS.flatMap(B=>clip(B.r).map(r=>({...B,r})));BANDS.length=0;BANDS.push(...keep,...o.zone.bands.map(r=>({r,fix:1,a:0,b:1,s:{hz:r[2]-r[0]>r[3]-r[1],c:0}})));
  for(const q of o.zone.cross)out.cross.push({...q})}
 // 5e. 끊긴 띠 끝 잇기(광수 12/22 '기역자로 꺾이는 데까지 연결'): 다른 띠에 안 닿는 끝마다
 //     ⓐ 같은 줄로 곧게 4 m 안에 띠가 있으면 늘려 붙임 ⓑ 옆 줄 띠와 모서리만 닿으면 1.8 m 겹치게 늘림 ⓒ 벽을 따라가다 벽 모서리에서 ㄱ자로 꺾어 8 m 안의 띠(또는 마주 오는 끊긴 끝)에 붙임.
 //     찻길(차로 줄)을 건너야 하면 띠가 아니라 횡단보도 몫이라 잇지 않음. 확정 배치(o.zone) 안은 안 건드림.
 out.joins=[];
 {const box=(f,a,b,lo,hi)=>f.hz?[Math.min(a,b),lo,Math.max(a,b),hi]:[lo,Math.min(a,b),hi,Math.max(a,b)];/* 줄 방향 a~b, 옆 lo~hi */
  const inZ=r=>Zn&&Math.min(r[2],Zn[2])-Math.max(r[0],Zn[0])>.01&&Math.min(r[3],Zn[3])-Math.max(r[1],Zn[1])>.01;
  const open=r=>{const S=(a,b)=>{const m=Math.min(.16,(b-a)/2),q=[];for(let v=a+m;v<b-m;v+=.12)q.push(v);q.push(b-m);return q};for(const x of S(r[0],r[2]))for(const z of S(r[1],r[3]))if(!lane(x,z)&&!inR(x,z))return false;return true};/* 띠 자리가 모두 차로(가장자리 0.16 m는 격자 반 칸으로 봐 줌) */
  const inR=(x,z,ex)=>BANDS.some(B=>B!==ex&&x>=B.r[0]-.02&&x<=B.r[2]+.02&&z>=B.r[1]-.02&&z<=B.r[3]+.02);
  const road=r=>segs.some(S=>S.hz?S.c>r[1]-1&&S.c<r[3]+1&&r[3]-r[1]>r[2]-r[0]-1e-6&&S.u0-6<r[2]&&S.u1+6>r[0]:S.c>r[0]-1&&S.c<r[2]+1&&r[2]-r[0]>r[3]-r[1]-1e-6&&S.u0-6<r[3]&&S.u1+6>r[1]);
  const E=(B,hi)=>{const r=B.r,hz=r[2]-r[0]>=r[3]-r[1];return {B,hz,d:hi?1:-1,u:hz?(hi?r[2]:r[0]):(hi?r[3]:r[1]),lo:hz?r[1]:r[0],hi:hz?r[3]:r[2]}};
  const at2=(e,u,v)=>e.hz?[u,v]:[v,u];
  const dead=e=>{if(e.hi-e.lo<1||e.hi-e.lo>2.6||inZ(e.B.r))return false;for(const f of [.1,.3,.5,.7,.9])for(const d of [.03,-.3,-.9,-1.5]){const p=at2(e,e.u+e.d*d,e.lo+(e.hi-e.lo)*f);if(inR(p[0],p[1],e.B))return false}
   for(const v of [e.lo-.04,e.hi+.04,e.lo-.3,e.hi+.3])for(const d of [-.3,-.9,-1.5]){const p=at2(e,e.u+e.d*d,v);if(inR(p[0],p[1],e.B))return false}return true};
  const grow=(e,u)=>{const r=e.B.r;if(e.hz){if(e.d>0)r[2]=u;else r[0]=u}else{if(e.d>0)r[3]=u;else r[1]=u}};
  const list=()=>BANDS.flatMap(B=>[E(B,0),E(B,1)]).filter(dead);
  const straight=(e,mx)=>{for(let d=.05;d<=mx;d+=.05){let n=0;for(const f of [.1,.5,.9]){const p=at2(e,e.u+e.d*d,e.lo+(e.hi-e.lo)*f);if(inR(p[0],p[1],e.B))n++}if(n>=2){const r=box(e,e.u,e.u+e.d*d,e.lo,e.hi);return inZ(r)||d>.3&&road(r)||!open(r)?null:e.u+e.d*d}}return null};
  const note=(e,how,m)=>{const p=at2(e,e.u,(e.lo+e.hi)/2);out.joins.push({x:+p[0].toFixed(2),z:+p[1].toFixed(2),how,m:+m.toFixed(2)})};
  for(const e of list()){const u=straight(e,4);if(u!=null){note(e,'곧게',Math.abs(u-e.u));grow(e,u)}}
  for(const e of list()){/* ⓑ */let g=0,a=0;for(let d=.1;d<=1&&!g;d+=.05)for(const q of [-1,1]){const p=at2(e,e.u+e.d*d,(q<0?e.lo:e.hi)+q*.3);if(inR(p[0],p[1],e.B)){g=q;a=d;break}}
   if(!g)continue;const n=e.u+e.d*(a+1.2),r=box(e,e.u,n,e.lo,e.hi);if(inZ(r)||!open(r))continue;note(e,'옆 줄과 겹침',Math.abs(n-e.u));grow(e,n)}
  for(const e of list()){if(!dead(E(e.B,e.d>0)))continue;/* ⓒ */for(const g of [-1,1]){const ve=g<0?e.lo:e.hi;const blk=u=>{const p=at2(e,u,ve+g*.3);return !pass(p[0],p[1])};if(!blk(e.u-e.d*.3))continue;
    let c=null;for(let d=0;d<=8;d+=.05){const u=e.u+e.d*d;const p=[.1,.5,.9].map(f=>at2(e,u+e.d*.05,e.lo+(e.hi-e.lo)*f));if(!p.every(q=>lane(q[0],q[1])))break;if(!blk(u+e.d*.05)){c=u;break}}
    if(c==null)continue;const n=c+e.d*BW,r1=box(e,e.u,n,e.lo,e.hi);if(inZ(r1)||!open(r1)||road(r1))continue;
    /* 꺾은 뒤 g 쪽으로: 띠에 닿거나, 마주 오는 끊긴 끝의 줄에 닿을 때까지 */
    const f={hz:!e.hz,d:g,u:ve,lo:Math.min(c,n),hi:Math.max(c,n),B:null};let end=null,mate=null;
    for(let d=.05;d<=6&&end==null;d+=.05){let k=0;for(const q of [.1,.5,.9]){const p=at2(f,ve+g*d,f.lo+BW*q);if(inR(p[0],p[1],e.B))k++}if(k>=2)end=ve+g*(d>.06?d:0)}
    if(end==null){for(const m of list()){if(m.B===e.B||m.hz!==e.hz||m.d===e.d)continue;const gap=(f.lo+f.hi)/2-m.u;if(gap*m.d<=0||Math.abs(gap)>5)continue;const far=g<0?m.lo:m.hi;if((far-ve)*g<=0||(far-ve)*g>6)continue;const u=m.d>0?f.lo:f.hi,rm=box(m,m.u,u,m.lo,m.hi);if(inZ(rm)||!open(rm)||road(rm))continue;end=far;mate=[m,u];break}}
    if(end==null)continue;const r2=box(f,ve,end,f.lo,f.hi);if(Math.abs(end-ve)>.01&&(inZ(r2)||!open(r2)||road(r2)))continue;
    note(e,'벽 모서리 ㄱ자',Math.abs(n-e.u)+Math.abs(end-ve));grow(e,n);if(Math.abs(end-ve)>.01)BANDS.push({r:r2,patch:1,a:0,b:1,s:{hz:f.hz,c:0}});if(mate){note(mate[0],'마주 이음',Math.abs(mate[1]-mate[0].u));grow(...mate)}break}}
  for(const e of list()){const u=straight(e,4);if(u!=null){note(e,'곧게',Math.abs(u-e.u));grow(e,u)}}
  /* ⓓ 벽 모서리에서 어긋나 끝난 두 띠(서로 마주 보고 옆으로 1 m 안): 한쪽을 상대 끝 줄까지 늘리고 모서리에 폭 1.2 m 조각 */
  {const all=BANDS.flatMap(B=>[E(B,0),E(B,1)]);for(const e of list())for(const m of all){if(m.B===e.B||m.hz!==e.hz||m.d===e.d||m.hi-m.lo>2.6)continue;const g=(m.u-e.u)*e.d;if(g<.3||g>2)continue;const q=e.lo>m.hi-1e-6?1:m.lo>e.hi-1e-6?-1:0;if(!q)continue;const gap=q>0?e.lo-m.hi:m.lo-e.hi;if(gap>1)continue;
    const r1=box(e,e.u,m.u,e.lo,e.hi),v0=q>0?m.hi:m.lo,r2=box(e,m.u,m.u+e.d*1.2,v0,v0+q*(gap+.8));if(!open(r1)||!open(r2))continue;note(e,'모서리 조각',g+1.2);grow(e,m.u);BANDS.push({r:r2,patch:1,a:0,b:1.2,s:{hz:e.hz,c:0}});break}}
  /* ⓔ 모서리 딱 맞춤(광수 12/22 '미세하게 튀어나온 모서리'): 직각 띠의 바깥 변에서 0.5 m 안으로 넘치거나 모자란 끝은 그 변에 맞추고, 같은 줄에 이어진 두 띠가 옆으로 0.3 m 안에서 어긋나면 긴 쪽 줄에 맞춤 */
  const len=r=>Math.max(r[2]-r[0],r[3]-r[1]);
  for(const A of BANDS)for(const B of BANDS){if(A===B||inZ(A.r)||inZ(B.r)||A.fix||B.fix)continue;const a=A.r,b=B.r,ha=a[2]-a[0]>a[3]-a[1],hb=b[2]-b[0]>b[3]-b[1];if(ha!==hb||len(a)>len(b))continue;const i=ha?1:0,j=ha?0:1,g=b[i]-a[i];if(Math.abs(g)<.01||Math.abs(g)>.3||Math.abs(a[i+2]+g-b[i+2])>.01)continue;if(Math.min(a[j+2],b[j+2])-Math.max(a[j],b[j])<-.06)continue;const r=a.slice();r[i]+=g;r[i+2]+=g;if(open(r)){A.r=r;out.joins.push({x:+((r[0]+r[2])/2).toFixed(2),z:+((r[1]+r[3])/2).toFixed(2),how:'줄 맞춤',m:+Math.abs(g).toFixed(3)})}}
  for(const B of BANDS)for(const h of [0,1]){const e=E(B,h);if(e.hi-e.lo<1.5||inZ(B.r)||B.fix)continue;let best=null;for(const P of BANDS){if(P===B||P.fix)continue;const q=P.r,hz=q[2]-q[0]>q[3]-q[1];if(len(q)<2.5?Math.abs((e.hz?q[2]-q[0]:q[3]-q[1])-BW)>.06||Math.min(q[2]-q[0],q[3]-q[1])<1:hz===e.hz)continue;const w=e.hz?[q[1],q[3],q[0],q[2]]:[q[0],q[2],q[1],q[3]];if(w[0]>e.hi+.3||w[1]<e.lo-.3)continue;const u=e.d>0?w[3]:w[2];const g=u-e.u;if(Math.abs(g)>.5||Math.abs(g)<.004)continue;if(best==null||Math.abs(g)<Math.abs(best-e.u))best=u}
   if(best==null)continue;if((best-e.u)*e.d>0&&!open(box(e,e.u,best,e.lo,e.hi)))continue;note(e,'모서리 맞춤',Math.abs(best-e.u));grow(e,best)}
  /* ⓕ·ⓖ 12/25 광수 '파란 길 너비 다 똑같이·반듯하게'(검사 tools/basement_lane_check.py — 좁음·넓음·턱 0):
     ⓕ 직각으로 만나는 모서리에서 끝이 상대 띠 바깥 변에 0.3 m 안으로 모자라거나 넘치면 그 변에 딱 맞춤(격자 반 칸 때문에 ⓔ가 못 맞춘 것).
     ⓖ 나란히 붙어 옆으로 갈아타는 두 띠가 겹치는 길이가 1.8 m에 모자라면 겹침을 1.8 m로(갈아타는 곳도 폭 1.8 m). */
  for(const B of BANDS)for(const h of [0,1]){if(inZ(B.r)||B.fix)continue;const e=E(B,h);if(e.hi-e.lo<1.5)continue;
   for(const P of BANDS){if(P===B||P.patch)continue;const q=P.r,hzP=q[2]-q[0]>q[3]-q[1];if(hzP===e.hz)continue;const p0=e.hz?q[0]:q[1],p1=e.hz?q[2]:q[3],l0=e.hz?q[1]:q[0],l1=e.hz?q[3]:q[2];
    if(Math.abs(p1-p0-BW)>.06||e.hi<l0-.02||e.lo>l1+.02)continue;/* 겹치거나 맞닿은 직각 띠 */const far=e.d>0?p1:p0,near=e.d>0?p0:p1;if((e.u-near)*e.d<=BW/2)continue;const g=Math.abs(far-e.u);if(g<.005||g>.3)continue;note(e,'모서리 딱 맞춤',g);grow(e,far);break}}
  for(const A of BANDS)for(const B of BANDS){if(A===B||A.patch||B.patch||A.spur||B.spur||inZ(A.r)||inZ(B.r))continue;const a=A.r,b=B.r,ha=a[2]-a[0]>a[3]-a[1],hb=b[2]-b[0]>b[3]-b[1];if(ha!==hb)continue;const i=ha?1:0,j=ha?0:1;
   if(Math.abs(a[i+2]-a[i]-BW)>.06||Math.abs(b[i+2]-b[i]-BW)>.06)continue;const g=b[i]-a[i+2];if(g<-.01||g>.35)continue;/* B가 A 바로 옆 줄(틈 0.35 m 안) */
   const lo=Math.max(a[j],b[j]),hi=Math.min(a[j+2],b[j+2]),ov=hi-lo;if(ov<.3||ov>BW-.01)continue;
   /* 겹친 구간 안에서 끝나는 끝 두 개(A 것 하나, B 것 하나) 가운데, 다른 띠 변과 줄이 안 맞는 쪽을 늘림 */
   const ends=[[A,a],[B,b]].map(([Q,r])=>Math.abs(r[j]-lo)<1e-6&&r[j+2]>hi+1e-6?{Q,r,k:j,to:hi-BW}:Math.abs(r[j+2]-hi)<1e-6&&r[j]<lo-1e-6?{Q,r,k:j+2,to:lo+BW}:null);if(!ends[0]||!ends[1])continue;
   const tied=t=>BANDS.some(P=>P!==A&&P!==B&&!P.patch&&(Math.abs(P.r[j]-t.r[t.k])<.011||Math.abs(P.r[j+2]-t.r[t.k])<.011)&&Math.min(P.r[i+2],Math.max(a[i+2],b[i+2])+BW)-Math.max(P.r[i],Math.min(a[i],b[i])-BW)>0);
   const t=!tied(ends[0])?ends[0]:!tied(ends[1])?ends[1]:ends[0];out.joins.push({x:+((t.r[0]+t.r[2])/2).toFixed(2),z:+((t.r[1]+t.r[3])/2).toFixed(2),how:'갈아타는 곳 1.8 m',m:+(BW-ov).toFixed(2)});t.r[t.k]=t.to}
  /* 나란한 두 띠 사이 가는 틈(0.35 m 이하)은 메움 */
  const add=[];for(const A of BANDS)for(const B of BANDS){if(A===B)continue;const a=A.r,b=B.r;for(const [i,j] of [[0,1],[1,0]]){const g=b[i]-a[i+2],lo=Math.max(a[j],b[j]),hi=Math.min(a[j+2],b[j+2]);if(g<.06||g>.35||hi-lo<.6)continue;const r=i?[lo,a[3],hi,b[1]]:[a[2],lo,b[0],hi];if(!inZ(r)&&open(r)&&!inR((r[0]+r[2])/2,(r[1]+r[3])/2))add.push(r)}}
  for(const r of add)BANDS.push({r,patch:1,a:0,b:1,s:{hz:r[2]-r[0]>r[3]-r[1],c:0}});
 }
 // 6. 횡단보도(광수 12/22 '끝 모서리에 횡단보도 다 있게'): 교차로 상자에서 시작 — 차로 줄 두 개가 만나는 점마다 네 갈래를 보고,
 //    갈래마다 교차로에서 가장 가까운 '양쪽 띠가 다 있는 자리'에 띠에서 띠까지 하나. 맞은편 띠가 끊기지 않고 지나가는 ㅗ·ㅏ 모양도 똑같이 생김.
 //    한쪽 띠가 바로 그 모서리에서 끝나면 그 띠를 1.8 m까지 늘려 닿게 함. 한쪽에라도 띠가 없으면 두지 않고 까닭을 out.arms 에 남김.
 const LMIN=2,LONE=8,LMAX=12.1,TMAX=12.5;
 const NX=[];for(const S of segs)if(S.hz)for(const T of segs)if(!T.hz&&T.c>=S.u0-.5&&T.c<=S.u1+.5&&S.c>=T.u0-.5&&S.c<=T.u1+.5&&!NX.some(p=>Math.hypot(p[0]-T.c,p[1]-S.c)<1))NX.push([T.c,S.c]);
 const arms=[];
 for(const [X,Z] of NX)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const pt=(t,v)=>[X+dx*t-dz*v,Z+dz*t+dx*v];/* t = 갈래 앞으로, v = 옆으로 */
  const la=(t,v)=>lane(...pt(t,v));
  const Q=BANDS.map(B=>{const r=B.r,f=(x,z)=>[(x-X)*dx+(z-Z)*dz,-(x-X)*dz+(z-Z)*dx],p=f(r[0],r[1]),q=f(r[2],r[3]);return [Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]}).filter(r=>r[2]>-2&&r[0]<TMAX+4&&r[3]>-15&&r[1]<15);
  const inQ=(t,v)=>Q.some(r=>t>=r[0]-1e-6&&t<=r[2]+1e-6&&v>=r[1]-1e-6&&v<=r[3]+1e-6);
  const free=(t,v)=>la(t,v)&&!inQ(t,v);const OFF=[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5];
  /* 갈래(길)인가: 교차로에서 앞으로 6 m까지 띠 없는 차로가 한 줄로 이어짐 */
  const road=OFF.some(v=>{for(let t=0;t<=6;t+=.5)if(!free(t,v)&&!(t<1&&la(t,v)))return false;return true});
  if(!road){/* 앞이 램프 마당이면(차로지만 칠하지 않는 곳) 까닭만 남김 */if([1.5,2.5,3.5,4.5,6].some(t=>{const p=pt(t,0);return raw(p[0],p[1])&&o.bad(p[0],p[1])})&&la(1,0))arms.push({X,Z,dx,dz,cand:[],no:['램프 입구(마당)']});continue}
  const A={X,Z,dx,dz,cand:[]};arms.push(A);
  /* 띠가 없는 쪽과 그 까닭(교차로에서 4~8 m 앞, 옆으로 재서) */
  A.no=[-1,1].flatMap(sg=>{const h={};for(const t of [4,5,6,7,8]){let v=0;for(;v<9;v+=.1)if(inQ(t,sg*v)||!la(t,sg*v))break;const p=pt(t,sg*(v+.05)),k=kind(p[0],p[1]);const w=v>=9?'트인 곳':inQ(t,sg*v)?'':raw(p[0],p[1])?'램프 마당·발렛 칸':k===C.STALL?'주차칸':k===C.LINK||k===C.WALK?'로비·문':'벽';h[w]=(h[w]||0)+1}
   const w=Object.keys(h).sort((p,q)=>h[q]-h[p])[0];return w?[(sg*dz<0||sg*dx>0?(dz?'동':'남'):(dz?'서':'북'))+'쪽 '+w]:[]});
  const starts=[...new Set(Q.flatMap(r=>[r[0],r[2],r[2]-BW]).filter(t=>t>-.4&&t+BW<=TMAX).map(t=>+t.toFixed(3)))].sort((p,q)=>p-q);
  const main=Q.filter(r=>Math.abs(r[2]-r[0]-BW)<.06&&r[3]-r[1]>BW+.5&&r[1]<9&&r[3]>-9).map(r=>r[0]);/* 옆 길 띠와 한 줄로 맞춤(격자 반 칸 차이는 그쪽으로) */
  for(const t0 of starts){if(main.some(m=>Math.abs(m-t0)>.001&&Math.abs(m-t0)<.5))continue;const t1=t0+BW,T=t0+BW/2;const v0=OFF.find(v=>free(T,v));if(v0==null)continue;
   if(![v0,0,1,-1,2,-2,3,-3].some(v=>{for(let t=1;t<T;t+=.5)if(!la(t,v))return false;return true}))continue;/* 교차로와 이어진 곳만 */
   const ends=[],ext=[];
   for(const sg of [-1,1]){const w=[-.85,-.6,-.3,0,.3,.6,.85].map(d=>{let e=null;for(const r of Q)if(T+d>=r[0]&&T+d<=r[2]){const v=sg>0?r[1]:r[3];if((v-v0)*sg>=0&&(e==null||(v-e)*sg<0))e=v}return e});
    if(w[3]!=null&&w.every((e,i)=>e!=null&&Math.abs(e-w[3])<.03||i<2&&(e==null||(e-w[3])*sg>.03)&&[.1,.9,1.7].every(u=>la(T-.85,w[3]+sg*u)))){ends.push(w[3]);continue}/* 안쪽 0.5 m까지 모자란 것은 7단계가 채움 */
    /* 띠가 이 모서리에서 끝남 → 같은 줄로 늘림(늘릴 자리가 모두 차로일 때만) */
    let hit=null;if(t0>=.5)for(const r of Q){if(r[3]-r[1]>BW+.05||r[2]-r[0]<BW-.05)continue;const v=sg>0?r[1]:r[3];if((v-v0)*sg<0)continue;if(r[2]>=t1-.001||r[2]<t0-.1||r[0]>t0+.001)continue;/* 바깥쪽으로만 늘림(안쪽은 옆 갈래 건널목 자리) */
     if(w.some(e=>e!=null&&(e-v)*sg<-.03))continue;const p=r[2],q=t1;let ok=true;for(let t=p+.05;t<q&&ok;t+=.1)for(const u of [r[1]+.1,(r[1]+r[3])/2,r[3]-.1])if(!la(t,u)){ok=false;break}
     if(ok&&(!hit||(v-hit.v)*sg<0))hit={v,box:[p,r[1],q,r[3]]}}
    if(!hit)break;ends.push(hit.v);ext.push(hit.box)}
   if(ends.length<2)continue;
   /* 줄무늬 끝 귀가 벽 모서리에 닿으면 띠를 0.25 m씩 더 내밀고 거기서 시작 */
   for(const i of [0,1]){const sg=i?1:-1;let g=0;while(g<.6&&[-1,1].some(q=>!pass(...pt(T+q*(BW/2+.12),ends[i]-sg*(g+.02)))))g+=.25;if(g>0&&g<.6){const a=ends[i],b=a-sg*g;ext.push([t0,Math.min(a,b),t1,Math.max(a,b)]);ends[i]=b}}
   const L=ends[1]-ends[0];if(L<LMIN||L>LMAX)continue;
   let ok=true;for(let v=ends[0]+.1;v<ends[1]-.05&&ok;v+=.1){for(const d of [-BW/2+.15,0,BW/2-.15])if(!free(T+d,v)){ok=false;break}if(ok&&v>ends[0]+.4&&v<ends[1]-.4)for(const d of [-BW/2-.2,BW/2+.2])if(!pass(...pt(T+d,v))){ok=false;break}}/* 옆 0.2 m까지 벽·설비 없음 */
   if(!ok)continue;const c=pt(T,(ends[0]+ends[1])/2);
   A.cand.push({x:c[0],z:c[1],far:ext.some(b=>b[2]-b[0]<BW-.01),ux:Math.abs(dz),uz:Math.abs(dx),L,t:T,ext:ext.map(b=>{const p=pt(b[0],b[1]),q=pt(b[2],b[3]);return [Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]})})}}
 for(const A of arms)A.cand=A.cand.filter(c=>!(c.far&&A.cand.some(d=>!d.far&&Math.abs(d.t-c.t)<=1)));/* 늘리지 않아도 되는 자리가 1 m 안에 있으면 그쪽 */
 const half=q=>[q.ux*q.L/2+q.uz*BW/2,q.uz*q.L/2+q.ux*BW/2];
 /* 이미 있는 건널목이 갈래 안에 있으면 그것이 그 갈래 몫(확정 배치) */
 const own=()=>{for(const A of arms)if(!A.q)A.q=out.cross.find(q=>q.ux===Math.abs(A.dz)&&(q.x-A.X)*A.dx+(q.z-A.Z)*A.dz>.9&&(q.x-A.X)*A.dx+(q.z-A.Z)*A.dz<TMAX&&Math.abs(-(q.x-A.X)*A.dz+(q.z-A.Z)*A.dx)<q.L/2);};
 if(Zn)own();
 for(const lim of [LONE,LMAX]){/* 한 차로 갈래를 먼저, 넓은 갈래(램프 입구 두 줄)는 나중 */
  const todo=arms.filter(A=>!A.q&&A.cand.some(c=>c.L<=lim)).sort((p,q)=>p.cand[0].t-q.cand[0].t);
  for(const A of todo)for(const c of A.cand){if(c.L>lim)continue;
   const twin=out.cross.find(q=>q.ux===c.ux&&Math.hypot(q.x-c.x,q.z-c.z)<.5);if(twin){A.q=twin;if(!twin.why)twin.why='코너 '+A.X+','+A.Z;break}
   const h=half(c);if(out.cross.some(q=>{const g=half(q);return q.ux!==c.ux&&h[0]+g[0]-Math.abs(q.x-c.x)>.6&&h[1]+g[1]-Math.abs(q.z-c.z)>.6}))continue;/* 옆 갈래 건널목 위로 지나감 → 다음 자리 */
   const near=out.cross.find(q=>q.ux===c.ux&&Math.abs((q.x-c.x)*c.ux+(q.z-c.z)*c.uz)<1.52&&Math.abs((q.x-c.x)*c.uz-(q.z-c.z)*c.ux)<3+BW);if(near){A.q=near;break}
   const q={x:+c.x.toFixed(3),z:+c.z.toFixed(3),ux:c.ux,uz:c.uz,L:+c.L.toFixed(3),W:BW,why:'코너 '+A.X+','+A.Z};
   out.cross.push(q);A.q=q;for(const r of c.ext)BANDS.push({r,patch:1,a:0,b:1,s:{hz:!!c.uz,c:0}});break}}
 own();
 for(const A of arms)if(A.q&&!A.q.why)A.q.why='코너 '+A.X+','+A.Z;for(const q of out.cross)if(!q.why)q.why='발렛 확정';/* 교차로 갈래가 아닌 확정 건널목(발렛 줄 앞) */
 out.arms=arms.map(A=>({X:A.X,Z:A.Z,dx:A.dx,dz:A.dz,x:A.q?A.q.x:null,z:A.q?A.q.z:null,no:A.q?null:A.no}));
 // 6a. 건널목 옆에서 끝나는 띠는 끝을 건널목 바깥 선에 맞춤(광수 12/22 '3시 방향 끝이 반대쪽과 달라'): 1.5 m 안으로 남는 꼬리(다른 띠·건널목·문에 안 닿는 것)만 잘라 냄
 out.trims=[];
 for(const q of out.cross){const j=q.ux?1:0,i=1-j;/* j = 띠 줄 방향 축 */const c=j?q.z:q.x,o1=(j?q.x:q.z);
  for(const sg of [-1,1])for(const d of [-1,1]){const side=o1+sg*(q.L/2+.05),edge=c+d*BW/2;
   for(const B of BANDS){const r=B.r;if(B.fix||!(r[i]<=side&&r[i+2]>=side&&r[j]<=c&&r[j+2]>=c)||r[j+2]-r[j]<BW+.02)continue;const end=d>0?r[j+2]:r[j],k=(end-edge)*d;if(k<.03||k>1.5)continue;
    const t=j?[r[0],Math.min(edge,end),r[2],Math.max(edge,end)]:[Math.min(edge,end),r[1],Math.max(edge,end),r[3]];const hitR=(b,m)=>Math.min(b[2],t[2])-Math.max(b[0],t[0])>-m&&Math.min(b[3],t[3])-Math.max(b[1],t[1])>-m;
    if(BANDS.some(P=>P!==B&&hitR(P.r,.3)&&!(j?P.r[3]<=edge+.01&&d>0||P.r[1]>=edge-.01&&d<0:P.r[2]<=edge+.01&&d>0||P.r[0]>=edge-.01&&d<0))||out.cross.some(p=>p!==q&&hitR([p.x-p.ux*p.L/2-p.uz*BW/2,p.z-p.uz*p.L/2-p.ux*BW/2,p.x+p.ux*p.L/2+p.uz*BW/2,p.z+p.uz*p.L/2+p.ux*BW/2],.05)))continue;
    let door=false;for(let x=t[0]-.4;x<=t[2]+.4;x+=.2)for(let z=t[1]-.4;z<=t[3]+.4;z+=.2)if(kind(x,z)===C.LINK)door=true;if(door)continue;
    out.trims.push({x:+((t[0]+t[2])/2).toFixed(2),z:+((t[1]+t[3])/2).toFixed(2),m:+k.toFixed(3)});r[d>0?j+2:j]=edge}}}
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
