// B5 도면 검수. 색 교체와 독립적으로 실제 렌더 버퍼의 좌표(m)를 역대조한다.
// 평면 JSON은 mm, 본체 주차칸/턱 일부는 cm 반올림. Float32 양자화 여유 0.04 mm.
function auditMarks(game, MARKS, PRINT, printMesh) {
  const {nav, group, labels} = game, errors = [], eps = 0.00004;
  const eq = (a,b,tol=eps) => Math.abs(a-b) <= tol;
  const test = (ok,n) => { if (!ok) errors.push(n) };
  const count = (a,b,k) => test(a===b, k+' '+a+' / '+b);
  const list = (a,b,k) => {
    count(a.length,b.length,k);
    for(let i=0;i<b.length;i++) test(JSON.stringify(a[i])===JSON.stringify(b[i]), k+'['+i+']');
  };
  for(const [k,name] of [['arrowL','arrowLines'],['arrows','arrows'],['zebras','zebras'],
                         ['noEntry','noEntry'],['bumps','speedBumps']]) list(nav[k],MARKS[name],name);
  for(const [k,n] of Object.entries({arrowL:25,arrows:25,zebras:57,noEntry:14,bumps:15,stalls:265}))
    count(nav[k].length,n,k);
  const paint = labels.filter(q=>q.kind==='paint');
  list(paint,PRINT.labels.filter(q=>q.kind==='paint'),'paint');
  count(paint.length,308,'paint');
  const denied = paint.filter(q=>q.t==='진입금지'), discs=nav.hangs.filter(q=>q.n==='진입금지');
  count(discs.length,14,'진입금지 원판');
  count(denied.length,3,'진입금지 바닥');
  count(nav.noEntry.filter(q=>q.text).length,denied.length,'진입금지 글씨 자리');
  for(const q of MARKS.noEntry) {
    test(discs.some(d=>eq(d.x,q.x,.00501)&&eq(d.z,q.z,.00501)&&eq(d.y,2.35)
         &&eq(d.nx,q.ux)&&eq(d.nz,q.uz)&&eq(d.w,.62)&&eq(d.h,.62)), '원판 '+q.x+','+q.z);
    if(q.text) test(denied.some(d=>eq(d.x,q.text[0],.00501)&&eq(d.z,q.text[1],.00501)
         &&eq(Math.sin(d.rot),q.ux)&&eq(Math.cos(d.rot),q.uz)), '글씨 '+q.text);
  }

  // 렌더 순서 1인 도색 면과 방지턱 윗면을 각각 읽는다. 한 삼각형은 한 번만 소비한다.
  const sets={stall:[],line:[],ev:[],stripe:[],stop:[],pad:[],arrow:[],edge:[],bump:[]};
  const box = (name,x,z,w,d) => ({name,x,z,w,d});
  const bounds = (pts,name) => {
    const X=pts.map(p=>p[0]), Z=pts.map(p=>p[1]);
    const l=Math.min(...X),r=Math.max(...X),t=Math.min(...Z),b=Math.max(...Z);
    return box(name,(l+r)/2,(t+b)/2,r-l,b-t);
  };
  const flat = (name,x,z,u,v,L,W) => box(name,x,z,Math.abs(u*L)+Math.abs(v*W),Math.abs(v*L)+Math.abs(u*W));
  group.traverse(o=>{
    const a=o.geometry?.attributes;
    if(!o.isMesh || !a?.normal || !a.position || (o.renderOrder!==1 && o.name!=='fine')) return;
    const p=a.position.array, n=a.normal.array, fine=o.name==='fine';
    for(let j=0;j+8<p.length;j+=9) {
      if(n[j+1]<.9999 || !eq(p[j+1],p[j+4]) || !eq(p[j+1],p[j+7])) continue;
      const y=p[j+1];
      if(fine ? !eq(y,.05) : y<.00799||y>.01601) continue;
      const pts=[[p[j],p[j+2]],[p[j+3],p[j+5]],[p[j+6],p[j+8]]], b=bounds(pts);
      const lo=Math.min(b.w,b.d), hi=Math.max(b.w,b.d);
      let kind;
      if(fine && eq(lo,.35)) kind='bump';
      else if(eq(y,.008)&&lo>2) kind='stall';
      else if(eq(y,.0125)) kind='pad';
      else if(eq(y,.014)&&eq(lo,.1)) kind='line';
      else if(eq(y,.014)&&eq(lo,.45)) kind='stripe';
      else if(eq(y,.0145)&&eq(lo,.08)&&hi>1) kind='ev';
      else if(eq(y,.015)&&eq(lo,.30)) kind='stop';
      else if(eq(y,.014)&&(eq(lo,.70)||eq(lo,1.01))) kind='edge';
      else if(eq(y,.016)&&(eq(lo,.60)||eq(lo,.90))) kind='arrow';
      if(kind) sets[kind].push({...b,pts,used:false});
    }
  });
  // 직사각형의 두 삼각형은 서로 다른 꼭짓점 4개를 쓰며 대각선만 공유해야 한다.
  const rect = (kind,b,margin=eps) => {
    const candidates=sets[kind].filter(t=>!t.used&&eq(t.x,b.x,margin)&&eq(t.z,b.z,margin)
                                            &&eq(t.w,b.w)&&eq(t.d,b.d));
    const mask=t=>t.pts.reduce((m,[x,z])=>m|(1<<((x>t.x?1:0)+(z>t.z?2:0))),0);
    const first=candidates[0], second=first&&candidates.find(t=>t!==first&&[6,9].includes(mask(first)&mask(t))
                                                              &&(mask(first)|mask(t))===15);
    if(!second) { errors.push('면 불일치 '+b.name); return b }
    first.used=second.used=true;
    for(const t of [first,second]) for(const [x,z] of t.pts)
      test(eq(Math.abs(x-t.x),t.w/2)&&eq(Math.abs(z-t.z),t.d/2),'꼭짓점 '+b.name);
    return bounds(first.pts.concat(second.pts),b.name);
  };
  const occupied=[], classes={}, stallBoxes=[];
  for(const q of nav.stalls){
    const key=q.t||'일반';
    classes[key]=(classes[key]||0)+1;
  }
  for(const [i,s] of MARKS.stalls.entries()) {
    const q=nav.stalls[i], [x,z]=s.c, [u,v]=s.face;
    test(q&&q.num===s.num&&q.t===s.type&&eq(q.c[0],x)&&eq(q.c[1],z)&&eq(q.f[0],u)
      &&eq(q.f[1],v)&&eq(q.wid,s.width)&&eq(q.depth,s.depth),'주차칸 '+s.num);
    stallBoxes.push(rect('stall',flat(s.num,x,z,u,v,s.depth,s.width)));
    // 칸 입구는 열려 있고 옆 두 변과 뒤 한 변에만 100 mm 선이 있다.
    for(const side of [-1,1]) rect('line',flat(s.num+' 측면',x-v*s.width/2*side,z+u*s.width/2*side,u,v,s.depth,.1));
    rect('line',flat(s.num+' 후면',x-u*s.depth/2,z-v*s.depth/2,u,v,.1,s.width));
    if(s.type==='전기차') for(const side of [-1,1]) {
      rect('ev',flat(s.num+' 충전구역',x-v*(s.width/2-.13)*side,z+u*(s.width/2-.13)*side,u,v,s.depth-.26,.08));
      rect('ev',flat(s.num+' 충전구역',x+u*(s.depth/2-.13)*side,z+v*(s.depth/2-.13)*side,u,v,.08,s.width-.26));
    }
    const num=paint.filter(l=>l.t===s.num),off=s.depth/2-.45;
    test(num.length===1&&eq(num[0].x,x+u*off)&&eq(num[0].z,z+v*off)&&eq(num[0].h,.36)
         &&eq(Math.sin(num[0].rot),u)&&eq(Math.cos(num[0].rot),v),'주차 번호 '+s.num);
  }
  for(const [k,v] of Object.entries({일반:228,전기차:14,임산부:5,장애인:8,경차:10})) count(classes[k]||0,v,k);
  let stripes=0, stops=0;
  for(const [i,q] of MARKS.zebras.entries()) {
    const {x,z,ux,uz,sx,sz,L,W}=q,n=Math.max(2,Math.floor(L/.9));
    test(eq(-uz,sx)&&eq(ux,sz)&&eq(Math.hypot(ux,uz),1),'횡단보도 축 '+i);
    for(let k=0;k<n;k++) {
      const t=-L/2+(k+.5)*L/n;
      const b=rect('stripe',flat('횡단보도 '+i+' / '+k,x+ux*t,z+uz*t,sx,sz,W,.45),.00054);
      test(eq(b.w*Math.abs(sx)+b.d*Math.abs(sz),W)&&eq(b.w*Math.abs(ux)+b.d*Math.abs(uz),.45),'줄 방향 '+i);
      occupied.push(b); stripes++;
    }
    for(const side of [-1,1]) {
      const a=x+sx*(W/2+1)*side,b=z+sz*(W/2+1)*side;
      const parts=sets.stop.filter(t=>!t.used&&eq((t.x-a)*sx+(t.z-b)*sz,0,.00054)
        &&Math.abs((t.x-x)*ux+(t.z-z)*uz)+(t.w*Math.abs(ux)+t.d*Math.abs(uz))/2<=L/2+.00054);
      let total=0;
      for(const t of parts) if(!t.used) {
        const seg=rect('stop',box('정지선 '+i+' / '+side,t.x,t.z,t.w,t.d));
        seg.stop=true;occupied.push(seg);total+=Math.max(seg.w,seg.d);stops++;
      }
      test(total>=.39995&&eq(total,nav.xw[i]?.stop[side<0?0:1],.00504),'정지선 '+i+' / '+side);
    }
  }
  count(stripes,296,'줄무늬');count(stops,114,'정지선');
  for(const [i,line] of MARKS.arrowLines.entries()) {
    const [x,z,ax,az,u,v,off]=line;
    test(eq(x,MARKS.arrows[i][0])&&eq(z,MARKS.arrows[i][1])&&eq(Math.hypot(u,v),1)
         &&eq(-(x-ax)*v+(z-az)*u,off),'화살표선 '+i);
    // 본체 arrow(...,1.2)의 속면과 짙은 테두리 면을 따로 검사. 삼각형의 꼭짓점은 차로 진행 방향이다.
    const all=[];
    for(const [kind,a,b,c,d,e,h] of [['arrow',-1.44,.36,.30,1.20,.30,.84],['edge',-1.49,.36,.35,1.28,.27,.91]]) {
      const stem=rect(kind,flat('화살표 몸통 '+i,x+u*(a+b)/2,z+v*(a+b)/2,u,v,b-a,c*2));
      const tri=sets[kind].find(t=>!t.used&&[[d,0],[e,h],[e,-h]].every(([s,tan])=>
        t.pts.some(([X,Z])=>eq(x+u*s-v*tan,X)&&eq(z+v*s+u*tan,Z))));
      test(!!tri,'화살촉 '+i+' '+kind);
      if(tri){tri.used=true;all.push(...tri.pts)}
      all.push([stem.x-stem.w/2,stem.z-stem.d/2],[stem.x+stem.w/2,stem.z+stem.d/2]);
    }
    occupied.push(bounds(all,'화살표 '+i));
  }
  for(const [i,{x,z,W,dx,dz}] of MARKS.speedBumps.entries()) {
    const m=Math.max(3,Math.round(W/.5)), pts=[];
    for(let k=0;k<m;k++){
      const t=-W/2+(k+.5)*W/m;
      const part=rect('bump',flat('방지턱 '+i+' / '+k,x-dz*t,z+dx*t,dx,dz,.35,W/m),.00504);
      pts.push([part.x-part.w/2,part.z-part.d/2],[part.x+part.w/2,part.z+part.d/2]);
    }
    const b=bounds(pts,'방지턱 '+i);
    test(eq(Math.max(b.w,b.d),W)&&eq(Math.min(b.w,b.d),.35),'방지턱 폭 '+i);
    occupied.push(b);
  }
  for(const q of denied) occupied.push(rect('pad',flat('진입금지 '+q.x,q.x,q.z,Math.cos(q.rot),-Math.sin(q.rot),3.2,1)));

  // 주차칸과 차로 표시의 교차를 먼저 검사. 칸 번호, 심벌은 자기 칸의 도색이므로 다음 단계에서 따로 검사한다.
  let joins=0,pairs=0;
  const overlaps=[];
  const check=(a,b)=>{
    pairs++;
    const dx=(a.w+b.w)/2-Math.abs(a.x-b.x), dz=(a.d+b.d)/2-Math.abs(a.z-b.z);
    if(dx<=eps||dz<=eps) return;
    // 정지선이 ㄱ자로 만나는 양 끝의 동일 잉크 한 칸만 허용. 두 선 중간의 십자 교차는 오류다.
    if(a.stop&&b.stop&&(a.w>a.d)!==(b.w>b.d)&&eq(dx,.30)&&eq(dz,.30)){joins++;return}
    overlaps.push([a.name,b.name,dx,dz]);
  };
  const eachPair=arr=>{for(let i=1;i<arr.length;i++)for(let j=0;j<i;j++)check(arr[i],arr[j])};
  eachPair(occupied.concat(stallBoxes));
  const glyphs=[];
  for(const [i,q] of labels.entries()) if(q.kind==='paint') {
    const width=q.t[0]==='@'?q.h*1.28:q.h*1.04+([...q.t].length-1)*(q.adv||q.h*.62);
    let b=flat(q.t+' #'+i,q.x,q.z,Math.cos(q.rot),-Math.sin(q.rot),width,q.h);
    if(printMesh){
      const entry=printMesh.userData.entries.find(v=>v.i===i),attr=printMesh.geometry.attributes.position;
      test(entry&&entry.count>0,'인쇄 버퍼 누락 #'+i);
      if(entry&&entry.count){
        const pts=[];
        for(let v=entry.first;v<entry.first+entry.count;v++)pts.push([attr.getX(v),attr.getZ(v)]);
        const actual=bounds(pts,b.name);
        test(eq(actual.x,b.x)&&eq(actual.z,b.z)&&eq(actual.w,b.w)&&eq(actual.d,b.d),'인쇄 좌표 #'+i);
        b=actual;
      }
    }
    if(q.t==='진입금지'){
      test(occupied.some(t=>t.name.startsWith('진입금지 ')&&Math.abs(b.x-t.x)+b.w/2<=t.w/2+eps
             &&Math.abs(b.z-t.z)+b.d/2<=t.d/2+eps),'진입금지 글씨 이탈 '+i);
      continue; // 글씨와 바탕은 하나의 표시. 더 큰 바탕을 위에서 이미 대조했다.
    }
    if(q.t!=='B4')test(stallBoxes.some(t=>Math.abs(b.x-t.x)+b.w/2<=t.w/2+eps
                         &&Math.abs(b.z-t.z)+b.d/2<=t.d/2+eps),'칸 내부 도색 이탈 '+i);
    for(const o of occupied)check(b,o);
    glyphs.push(b);
  }
  eachPair(glyphs);
  for(const pair of overlaps) errors.push('표시 겹침 '+pair[0]+' ↔ '+pair[1]);
  const triangles={};
  for(const [k,arr] of Object.entries(sets)) {
    triangles[k]=arr.length;
    count(arr.filter(t=>!t.used).length,0,'미대응 삼각형 '+k);
  }
  return {errors,arrows:nav.arrows.length,arrowLines:nav.arrowL.length,zebras:nav.zebras.length,
    stripes,stops,stopCornerJoins:joins,noEntry:discs.length,noEntryPaint:denied.length,
    speedBumps:nav.bumps.length,stalls:stallBoxes.length,classes,paint:paint.length,
    printBufferChecked:!!printMesh,triangles,pairs,overlaps};
}
