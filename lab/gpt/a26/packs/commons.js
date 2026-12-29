;(()=>{
;
const offline18=location.protocol==='file:',videoCache18=window.videoCache18={},asked18=new Set()
const sectionFloors12=window.sectionFloors12=[{"h":0,"rise":6},{"h":6,"rise":6},{"h":12,"rise":5},{"h":17,"rise":4.5},{"h":21.5,"rise":4.5},{"h":26,"rise":4.5},{"h":30.5,"rise":4.2},{"h":34.7,"rise":4.2},{"h":38.9,"rise":4.2},{"h":43.1,"rise":4.2},{"h":47.3,"rise":4.2},{"h":51.5,"rise":4.2},{"h":55.7,"rise":4.2},{"h":59.9,"rise":4.2},{"h":64.1,"rise":4.2},{"h":68.3,"rise":4.2},{"h":72.5,"rise":4.2}]
const cinemaAssets=window.cinemaAssets18={"logo_1.jpg":"packs/asset-8ff1eb7d2d99b3.webp","관사인_01.png":"packs/asset-8fb1539381f073.webp","관사인_02.png":"packs/asset-4162cf2402e2a8.webp","관사인_03.png":"packs/asset-a11a1c925785c6.webp","관사인_04.png":"packs/asset-c6bedabef216d4.webp","로고_01.png":"packs/asset-2f1ee0b239d4b3.webp","로고_01_dark.png":"packs/asset-a585b3cf9d38b4.webp","메뉴판_01.png":"packs/asset-89dad22a14d72f.webp","메뉴판_02.png":"packs/asset-01b3779f839b9d.webp","시간표_01.png":"packs/asset-3cc41f2361193c.webp","시간표_02.png":"packs/asset-291336706797b1.webp","ad_winter_1.mp4":"cinema/video/ad_winter_1.mp4","ad_summer_1.mp4":"cinema/video/ad_summer_1.mp4","hall1.mp4":"cinema/video/hall1.mp4","hall2.mp4":"cinema/video/hall2.mp4","hall3.mp4":"cinema/video/hall3.mp4","hall4.mp4":"cinema/video/hall4.mp4","ident_cinema.mp4":"cinema/video/ident_cinema.mp4","trailer_up02.mp4":"cinema/video/trailer_up02.mp4","trailer_up07.mp4":"cinema/video/trailer_up07.mp4","hall1_poster.jpg":"packs/asset-e7fed74533a190.webp","hall2_poster.jpg":"packs/asset-3487246eb7ab98.webp","hall3_poster.jpg":"packs/asset-f9bcf21c81b3d5.webp","hall4_poster.jpg":"packs/asset-9f7f3b32cae0cd.webp","upcoming_01.jpg":"packs/asset-5d70bdda472738.webp","upcoming_02.jpg":"packs/asset-62aa149cf0fb55.webp","upcoming_03.jpg":"packs/asset-59f923830f16fa.webp","upcoming_04.jpg":"packs/asset-df9dd509d6b3c0.webp","upcoming_06.jpg":"packs/asset-2bd2f450eb6831.webp","upcoming_07.jpg":"packs/asset-7507cb132ea187.webp","upcoming_08.jpg":"packs/asset-64e3b483a69f44.webp"}
// 자동 유리문 공용 (광수 12/25): 평소 닫힘, 사람이 1.8 m 안에 오면 열리고 지나가면 0.8초 뒤 닫힘.
// 사람 시스템은 AutoDoor26.people(()=>[{x,y,h}]) 한 줄로 이어 붙임(평면 좌표 m, h = 발 높이). 사람이 없으면 아무 일도 안 함.
const AutoDoor26=window.AutoDoor26={range:1.8,hold:.8,sources:[],
 people(fn){this.sources.push(fn);return()=>{const i=this.sources.indexOf(fn);if(i>=0)this.sources.splice(i,1)}},
 list(){return this.sources.flatMap(f=>f()||[])},
 near(d,list=this.list()){return list.some(a=>Math.abs((a.h||0)-(d.h||0))<1&&Math.hypot(a.x-d.x,a.y-d.y)<this.range+Math.max(0,(d.w||0)/2-.9))},
 step(doors,dt,list){list=list?list.concat(this.list()):this.list();let moved=false
  for(const d of doors){
   if(!d.portal195||d.rrHold33!=null)continue
   d.wait26=this.near(d,list)?this.hold:Math.max(0,(d.wait26||0)-dt)
   const v=d.wait26>0?Math.min(1,d.open+dt/.5):Math.max(0,d.open-dt/.7)
   if(v!==d.open){d.setOpen(v);moved=true}
  }return moved}}
window.loadArt18=group=>offline18?Loader18.run('사진',['art-'+group]):Promise.resolve()
;
const reel12={
 "night":["ident_cinema","hall1","ad_winter_1","ad_winter_2","ad_winter_3","hall2","trailer_up02","hall3","ad_cafe","hall4","trailer_up07","schedule","performance"],
 "day":["hall1","upcoming_02","hall2","ad_winter_3","hall3","upcoming_07","hall4"],
 "cafe":["ident_cinema","ad_cafe","trailer_up02","ad_winter_2","trailer_up07","ad_cafe"],
 "square":["hall1","hall2","hall3","hall4","trailer_up02","trailer_up07"],
 "gate":["upcoming_01","upcoming_02","upcoming_03","upcoming_04","upcoming_06","upcoming_07","upcoming_08","시각1"],
 "posters":{"ident_cinema":"시간표_01","ad_winter_1":"upcoming_02","ad_summer_1":"upcoming_02","ad_winter_2":"upcoming_03","ad_winter_3":"upcoming_08","ad_cafe":"upcoming_06","trailer_up02":"upcoming_02","trailer_up07":"upcoming_07","schedule":"시간표_01","시각1":"시간표_01","시각2":"시간표_02","menu":"메뉴판_01"},
 "titles":{"hall1":"1관 · 헤일로의 끝 · 12","hall2":"2관 4D · 바람의 협곡 · ALL","hall3":"3관 · 첫눈이 오는 시간 · 12","hall4":"4관 · 불의 능선 · 12"},
 "overlay":[
 {"file":"ident_cinema","t0":4.5,"t1":8,"logo":true,"text":"AN’S 백화점 4층 마당 · 영화관 1~3층","pos":"center","size":30},
 {"file":"ad_winter_2","t0":6,"t1":8,"text":"여름 선물 · 1층 ~ 3층","pos":"right","size":28},
 {"file":"ad_winter_3","t0":3.5,"t1":8,"logo":true,"text":"이번 여름, 4층 마당에서\n매일 17:00 ~ 22:00 야외 상영","pos":"center","size":32},
 {"file":"ad_cafe","t0":4,"t1":8,"text":"마당 커피 바\n4층 마당 카페 · 10:00 ~ 22:00","pos":"left","size":46},
 {"file":"trailer_up02","t0":5,"t1":8,"text":"꼬마 등대지기 루미\n2026년 8월 19일 개봉","rating":"ALL","pos":"left","size":42},
 {"file":"trailer_up07","t0":5,"t1":8,"text":"잃어버린 지도의 섬\n2026년 10월 14일 개봉","rating":"12","pos":"left","size":42},
 {"file":"schedule","t0":0,"t1":8,"text":"오늘 밤 상영 시간표","pos":"center","size":48},
 {"file":"performance","t0":0,"t1":8,"text":"주말 저녁 마당 공연","pos":"center","size":56}
 ]}

;
// All future yard modules consume this one public contract. Plan y increases north.
// AN'S 19.7.1 | plan metres north +y, true footprint, no projecting furniture.
window.ANS_Bridge1971=(()=>{
 const Z=[[2,"2F-C1-E",23.5,48.3,2.2],[2,"2F-C1-W",19.0,48.3,2.2],[4,"4F-E1-E",61,54,3],[4,"4F-E1-W",56.5,54,3],[4,"4F-E2-E",61,34,3.6],[4,"4F-E2-W",56.5,34,3.6],[4,"4F-E3-E",61,17,3],[4,"4F-E3-W",56.5,17,3],[4,"4F-W1-E",23.5,54,3],[4,"4F-W1-W",19,54,3],[4,"4F-W2-E",23.5,34,3.6],[4,"4F-W2-W",19,34,3.6],[4,"4F-W3-E",23.5,17,3],[4,"4F-W3-W",19,17,3],[5,"5F-E1-E",61,54,3],[5,"5F-E1-W",56.5,54,3],[5,"5F-W1-E",23.5,54,3],[5,"5F-W1-W",19,54,3],[6,"6F-E1-E",61,54,3],[6,"6F-E1-W",56.5,54,3],[6,"6F-W1-E",23.5,54,3],[6,"6F-W1-W",19,54,3],[7,"7F-E1-E",61,54,3],[7,"7F-E1-W",56.5,54,3],[7,"7F-W1-E",23.5,54,3],[7,"7F-W1-W",19,54,3],[8,"8F-A-E",48.5,63.7,3.4],[8,"8F-A-W",31.5,63.7,3.4],[9,"9F-A-E",48.5,63.7,3.4],[9,"9F-A-W",31.5,63.7,3.4],[9,"9F-M-E",61,26.0,5.0],[9,"9F-M-W",19,26.0,5.0],[10,"10F-A-E",48.5,63.7,3.4],[10,"10F-A-W",31.5,63.7,3.4],[11,"11F-A-E",48.5,63.7,3.4],[11,"11F-A-W",31.5,63.7,3.4]], index={}, state={};
 for(const v of Z){const [f,key,x,y,w]=v;(index[f]??=[]).push(Object.freeze({key,x,y,w,depth:2}));state[key]={tested:0,forbidden:[]}}
 for(const a of Object.values(index))Object.freeze(a);
 function ends(f){return index[parseInt(f)]||[]}
 function hit(o,x,y,w,d,a=0){
  const X=x-o.x,Y=y-o.y,U=w*.5,V=d*.5,H=o.w*.5,c=Math.cos(a),s=Math.sin(a),C=Math.abs(c),S=Math.abs(s),k=1e-5;
  return Math.abs(X)+k<1+U*C+V*S&&Math.abs(Y)+k<H+U*S+V*C&&Math.abs(X*c+Y*s)+k<U+C+H*S&&Math.abs(Y*c-X*s)+k<V+S+H*C
 }
 function canPlace(f,x,y,w,d,a=0){return [x,y,w,d,a].every(Number.isFinite)&&w>0&&d>0&&!ends(f).some(o=>hit(o,x,y,w,d,a))}
 function allow(f,id,x,y,w,d,a=0){
  if(!ends(f).length)return true;
  for(const z of ends(f)){const q=state[z.key];q.tested++;
   if(!hit(z,x,y,w,d,a))continue;
   if(q.forbidden.length<16)q.forbidden.push({id,x,y,w,d,a});
   return false
  }return true
 }
 return Object.freeze({ends,canPlace,allow,audit:()=>JSON.parse(JSON.stringify(state))})
})();
const PLAN = window.CINEMA_PLAN = Object.freeze({
  origin:[260,0,18],world:(x,y,h=0)=>[260+x,h,18-y],local:(X,Y,Z)=>[X-260,18-Z,Y],
  gate:-5,main:0,second:6,upper:7,third:12,rear:10.75,soffit:16.4,roof:17,
  arc:x=>14-10*Math.sqrt(Math.max(0,1-((x-40)/20)**2)),
  boundary:[...Array.from({length:81},(_,i)=>[40-20*Math.cos(i*Math.PI/80),14-10*Math.sin(i*Math.PI/80)]),[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]],
  alley:null, gallery:[],westBox:[29.55,33.95,40,58.5],walks:[[24.5,29.5,14,37.4],[50.5,55.5,14,37.4]],
  lift:[[54,56.2,9.8,12.8],[56.2,58.4,9.8,12.8]],liftDoors:[[55.1,12.8,1.1],[57.3,12.8,1.1]],
  terrace:[17,21.5,26,30.5],stairs:[47.6,50.35,47.85,52],secondLift:[47.6,50.35,55.35,58],coreLift:[47.6,50.35,52,55.35],coreDoor:[50.5,44,1.8],
  ports:[[20,54,3],[20,34,3.6],[20,17,3],[60,54,3],[60,34,3.6],[60,17,3]],bridges:[17,22.5],
  egress:[] // 12/25: 3관 나가는 문을 영화관 안 복도로 옮겨, 백화점 2층으로 내려가던 서쪽 계단은 없앰
})
// 12/25 광수 "안이랑 바깥이랑 오차 없이": 2~7층 중정 벽은 밖에서 보는 벽선(JYP_DATA.inner)을 그대로 씀.
// 전에는 PLAN.boundary(타원+깎은 모서리)로 따로 서 있어 남쪽 모서리 3.1 m, 북쪽 모서리 1.2 m 어긋났음. 옛 선은 1층 로비 안쪽 마감과 자료 옮기기에만 씀.
// 4층 마당 소화기(ABC)·소화전함(cab) 자리 [이름, 종류, x, y, 보는 쪽]. x<20 인 것은 백화점 복도 쪽 면에 붙음 → 복도 물건 놓기(COURT26.fit)가 피함
const MOUNTS26=[["02w1","ABC",19.728,50.1,"W"],["02w2","ABC",19.728,29.45,"W"],["02w3","ABC",19.728,21.1,"W"],["02e1","ABC",59.985,48.5,"W"],["02e2","ABC",59.985,21.65,"W"],["03w","cab",19.728,23.85,"W"],["03x","ABC",30.05,39.894,"S"],["03e1","cab",59.985,37,"W"],["03e2","cab",59.985,23.85,"W"],["05a","ABC",49.95,39.894,"S"],["05l","ABC",25.81,7.364,"N"],["05r","ABC",54.19,7.364,"N"]]
const COURT26=(()=>{
 const {hypot,sin,cos,atan2,min,max}=Math,old=PLAN.boundary,poly=[]
 const src=window.JYP_DATA.inner.map(([x,y])=>[x,y]).reverse()
 for(let i=0;i<src.length;i++){ // 곧은 구간은 한 장으로(1 mm 안에서만 합침)
  const a=poly.at(-1),q=src[i],b=src[(i+1)%src.length]
  if(a){const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);let ok=l>0
   if(ok)for(let j=i;j>=0&&src[j]!==a;j--)if(Math.abs((src[j][0]-a[0])*dy-(src[j][1]-a[1])*dx)/l>.001){ok=false;break}
   if(ok)continue}
  poly.push(q)
 }
 const path=P=>{let s=0;const L=P.map((a,i)=>{const b=P[(i+1)%P.length],l=hypot(b[0]-a[0],b[1]-a[1]),r={a,l,s,u:(b[0]-a[0])/l,v:(b[1]-a[1])/l};s+=l;return r})
  const find=(x,y)=>{let e=Infinity,k=0,o=1;for(const g of L){const t=max(0,min(g.l,(x-g.a[0])*g.u+(y-g.a[1])*g.v)),X=x-g.a[0]-t*g.u,Y=y-g.a[1]-t*g.v,d=hypot(X,Y);if(d<e){e=d;k=g.s+t;o=X*g.v-Y*g.u>=0?1:-1}}return [k,e*o]}
  // s 자리의 점에서 바깥(복도) 쪽으로 d. 꼭짓점에서 꺾이지 않게 방향은 앞뒤 25 cm로 잡음
  const pt=k=>{k=(k%s+s)%s;const g=L.find(g=>k<=g.s+g.l)||L.at(-1),t=k-g.s;return [g.a[0]+t*g.u,g.a[1]+t*g.v]}
  const at=(k,d)=>{const p=pt(k),a=pt(k-.25),b=pt(k+.25),l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];return [p[0]+n[0]*d,p[1]+n[1]*d,n]}
  return {find,at,get len(){return s}}}
 const A=path(old),B=path(poly),lines={}
 const anchors=B=>[[[20,25],[60,25]],[[60,54],[20,54]]].map(([p,q])=>[A.find(...p)[0],A.find(...q)[0],B.find(...p)[0],B.find(...q)[0]].map((v,i,a)=>i===1&&v<a[0]?v+A.len:i===3&&v<a[2]?v+B.len:v))
 const arcs=anchors(B)
 const inner=(x,y)=>B.find(x,y)[1]<0
 // 옛 벽선에 맞춰 놓인 자료(긴 의자·화분·분리수거함·소화전)를 새 벽선으로. 순서와 벽에서 떨어진 거리는 그대로, 겹치면 밀어냄
 function fit(f,data){
  const u=data['unit'+f];if(f<2||f>7||!u||u.court26)return
  u.court26=true
  const B=path(line(f,true)),arcs=anchors(B)
  const gaps=f<4?[]:[[20,54,3],[60,54,3],[40,62,3.6],...(f===4?[[20,17,3],[60,17,3]]:[])]
  if(f<5)gaps.push([58.75,61.9,1.1])/* 샤프트 점검문 */
  // 4층: 마당 소화전함·소화기가 서쪽 벽의 복도 쪽 면에 붙어 있음(MOUNTS26) → 그 앞에 의자·분리수거함을 두지 않음
  const posts=f===4?MOUNTS26.filter(m=>m[2]<20).map(m=>[wallX(m[2],m[3])-.2,m[3],m[1]==='cab'?.41:.21]):[]
  for(const [a0,a1,b0,b1] of arcs){
   const rows=[]
   for(const list of [u.items,u.wallFire])for(const row of list||[]){
    const q=row[1];if(q.room!=='복도'||q.ceil)continue
    let [s,d]=A.find(q.x,q.y);if(s<a0-.001)s+=A.len;if(d<.05||d>.62||s<a0||s>a1)continue
    if(rows.some(r=>r.q===q))continue
    const deep=min(q.w,q.d),wall=!!q.wall
    rows.push({q,s0:s,s:b0+(s-a0)*(b1-b0)/(a1-a0),hw:q.w/2+.05,d:wall?d+.127:.29+deep/2,wall})
   }
   rows.sort((p,q)=>p.s0-q.s0)
   const on=(x,y)=>{let s=B.find(x,y)[0];if(s<b0-3)s+=B.len;return s}
   for(const [x,y,w] of gaps){const k=y>60||x===58.75?{x,y,w}:port(x,y,w),s=on(k.x,k.y);if(s<b1+3)rows.push({s,hw:k.w/2+.3,fix:true})}
   for(const [x,y,w] of posts){const s=on(x,y);if(s>b0-1&&s<b1+1)rows.push({s,hw:w/2+.3,fix:true})}
   // 꺾인 모서리에는 물건을 두지 않음
   line(f,true).forEach((p,i,P)=>{const a=P.at(i-1),b=P[(i+1)%P.length],t=Math.abs(sin(atan2(b[1]-p[1],b[0]-p[0])-atan2(p[1]-a[1],p[0]-a[0])));if(t<.3)return;const s=on(...p);if(s>b0&&s<b1)rows.push({s,hw:.3,fix:true})})
   rows.sort((p,q)=>p.s-q.s)
   // 차례로 놓기: 앞 물건 뒤, 문·모서리와 겹치면 그 뒤로. 끝을 넘치면 반대쪽에서 되밀기
   const fix=rows.filter(r=>r.fix),mov=rows.filter(r=>!r.fix).sort((p,q)=>p.s0-q.s0)
   const hop=(r,s,k)=>{for(let n=0;n<fix.length+1;n++){const o=fix.find(o=>Math.abs(o.s-s)<o.hw+r.hw-.001);if(!o)break;s=o.s+k*(o.hw+r.hw)}return s}
   let e=b0;for(const r of mov){const go=max(r.s,e+r.hw);let s=hop(r,go,1);const back=hop(r,r.s,-1);if(back-r.hw>=e&&Math.abs(back-r.s)<Math.abs(s-r.s))s=back;r.s=s;e=s+r.hw}
   e=b1;for(const r of [...mov].reverse()){if(r.s+r.hw>e)r.s=hop(r,e-r.hw,-1);e=r.s-r.hw}
   for(const r of rows){if(r.fix)continue
    const {q}=r;let d=r.d
    let [x,y,n]=B.at(r.s,d)
    // 뒤이어 도는 '긴 의자 16 cm 옮기기'(unit 쪽)와 두 번 더해지지 않게
    if(q.kind==='cbench'&&!u.bench26&&y>12){d-=.16;[x,y,n]=B.at(r.s,d)}
    // 곡선 보정 후 남동 모서리에서 긴 의자 614 끝을 침범한 수거함과 옆 화분을 함께 내린다.
    if(f===4&&q.gid==='g615'&&Math.abs(x-54.81)<.002&&Math.abs(y-8.92)<.002){x=54.84;y=8.46}
    if(f===4&&q.gid==='g618'&&Math.abs(x-54.82)<.002&&Math.abs(y-8.15)<.002){x=54.87;y=7.70}
    q.a=atan2(n[0],-n[1]);q.x=x;q.y=y
    const c=cos(q.a),s=sin(q.a),w=q.w/2,g=min(q.w,q.d)/2
    if(q.kind==='cbench'){const N=8,arc=e=>Array.from({length:N+1},(_,i)=>B.at(r.s+(2*i/N-1)*w,d+e).slice(0,2));q.poly=[...arc(g),...arc(-g).reverse()]}
    else if(q.poly)q.poly=[[-w,-g],[w,-g],[w,g],[-w,g]].map(([l,v])=>[x+l*c-v*s,y+l*s+v*c])
    if(q['게임'])q['게임']=[260+x,18-y]
   }
  }
  // 넓어진 복도 천장에도 같은 3 m 줄로 스프링클러
  if(u.fire?.S)for(let x=18.5;x<62;x+=3)for(let y=.01;y<64;y+=3){const o=A.find(x,y)[1],d=B.find(x,y)[1];if(o<.3&&d>.6&&!u.fire.S.some(p=>hypot(p[0]-x,p[1]-y)<1.6))u.fire.S.push([x,y])}
 }
 // 옆벽 문: 밖의 석벽 구멍은 y 방향으로 폭을 재어 뚫림 → 휜 벽에서도 같은 자리·같은 폭
 function port(x,y,w){
  const on=v=>{for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[0]<40)!==(x<40)||(a[1]-v)*(b[1]-v)>0||a[1]===b[1])continue;const t=(v-a[1])/(b[1]-a[1]),X=a[0]+t*(b[0]-a[0]);return B.find(X,v)[0]}}
  let p=on(y-w/2),q=on(y+w/2);if(p==null||q==null)return
  if(p>q)[p,q]=[q,p];if(q-p>B.len/2){[p,q]=[q,p+B.len]}
  const s=(p+q)/2,c=B.at(s,0);return {s:s%B.len,w:q-p,x:c[0],y:c[1]}
 }
 // 층별 벽선. 곡선에서 벗어나는 '주머니'는 셋뿐:
 // ① 4~6층 야외 화면 벽감(밖의 석벽이 +17.81~+30.81 m로 뚫려 화면이 그 뒤에 들어앉음)
 // ② 2~4층 영화관 승강기 통(x 54~58.4, y 9.8~12.8) ③ 2·3층 4관 남동쪽 모서리(x 60, y 13). ②③은 방·승강기를 옮겨야만 맞는 곳이라 감싸기만 함
 const NICHE=[[25.69,6.99],[31.6,4.9],[37.2,4.01],[42.8,4.01],[48.4,4.9],[54.31,6.99]]
 // 승강기 통 둘레. 남동 귀퉁이는 옛 벽선(타원)으로 깎아 복도 폭을 그대로 둠
 const ell=(x,y)=>x!=null?PLAN.arc(x):40+20*Math.sqrt(1-((14-y)/10)**2)
 const tower=y=>[[ell(null,y),y],[58.43,ell(58.43)]]
 function line(f,desk){
  if(desk&&f>=2&&f<=4){const k='s'+f;if(lines[k])return lines[k];const P=line(f),i=P.findIndex((q,i)=>q[1]>50&&q[0]<57.6&&P.at(i-1)[0]>=57.6),Q=[...P.slice(i),...P.slice(0,i)].filter(([x,y])=>!(x>57.6&&y>57.9));return lines[k]=[...Q,[59.9,58],[59.9,61.9],[57.6,61.9],[57.6,cross(0,57.6,true)]]}
  const key=f===4?'e':f===5||f===6?'a':f===2||f===3?'d':'c';if(key==='c')return poly
  if(lines[key])return lines[key]
  let P=poly.slice(),i
  // 벽선 [a → b] 사이(반시계)를 다른 길로 바꿈
  const swap=(out,test,mid)=>{const n=P.length,k=P.findIndex((q,i)=>test(q)&&!test(P[(i+n-1)%n]));P=[...P.slice(k),...P.slice(0,k)];while(P.length&&test(P[0]))P.shift();P.push(...mid)}
  if(key==='a')swap(0,([x,y])=>y<20&&x>25.69&&x<54.31,[[25.69,cross(0,25.69,false)],...NICHE,[54.31,cross(0,54.31,false)]])
  if(key==='e')swap(0,([x,y])=>x>25.69&&y<20&&(x<54.31||y<12.88),[[25.69,cross(0,25.69,false)],...NICHE,[54.31,9.72],...tower(9.72),[58.43,12.88],[cross(1,12.88,true),12.88]])
  if(key==='d')swap(0,([x,y])=>x>53.9&&y<24.9,[[53.9,cross(0,53.9,false)],[53.9,9.78],...tower(9.78),[58.43,12.7],[ell(null,12.7),12.7],[ell(null,13.3),13.3],[60.004,14],[60.004,24.9]])
  return lines[key]=P
 }
 // 층마다 벽선 밖에 남겨 둘 볼록한 자리(주머니 안쪽)
 const keep=f=>[...(f>=4&&f<=7?[[...NICHE.map(([x,y])=>[x+(x<40?-.35:.35),y-.4]),[54.77,10.4],[25.23,10.4]]]:[]),
  ...(f<=4?[[[53.8,9.6],[58.18,9.6],[58.55,10.04],[58.55,12.98],[53.8,12.98]]]:[]),...(f<4?[[[50,12.6],[60.1,12.6],[60.1,26],[50,26]]]:[])]
 // 마당 바닥: 벽선에서 승강기 통(x 54~58.4, y 9.8~12.8)이 걸친 귀퉁이만 뺌
 function yard(){const x=54,y=12.8,P=poly.filter(q=>!(q[0]>=x&&q[1]<=y)),i=P.findIndex((q,k)=>q[0]<x&&q[1]<20&&P[(k+1)%P.length][0]>x);P.splice(i+1,0,[x,cross(0,x,false)],[x,y],[cross(1,y,true),y]);return P}
 // 볼록한 벽선 안쪽만 남기기(바닥·구멍 다각형)
 function clip(loop,inset=0){
  const P=inset?poly.map((_,i)=>B.at(B.find(...poly[i])[0],-inset)):poly
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],side=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),out=[]
   for(let j=0;j<loop.length;j++){const p=loop[j],q=loop[(j+1)%loop.length],m=side(p),n=side(q)
    if(m>=-1e-9)out.push(p);if((m>1e-9&&n<-1e-9)||(m<-1e-9&&n>1e-9)){const t=m/(m-n);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}}
   loop=out;if(!loop.length)break}
  return loop
 }
 // 벽선과 x=v(또는 y=v) 줄이 만나는 점의 다른 좌표. hi=true면 큰 쪽
 function cross(k,v,hi){const r=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[k]<=v)===(b[k]<=v))continue;r.push(a[1-k]+(v-a[k])/(b[k]-a[k])*(b[1-k]-a[1-k]))}return hi?max(...r):min(...r)}
 // ── 옛 벽선에 맞춰 만든 마당·카페·영화관 조각이 새 벽선 밖(복도)으로 나온 끝을 잘라 냄. 옛 벽선보다 더 바깥(원래 복도 것)은 안 건드림
 const grow=(P,d)=>{const Q=path(P);return P.map(p=>Q.at(Q.find(...p)[0],d).slice(0,2))},IN=grow(poly,.1),OUT=path(old)
 // 꼭짓점 = [x, y(평면), t0, t1, t2] (t = 원래 세모의 무게)
 const split=(loop,P,cut)=>{ // 볼록 P 안쪽을 돌려주고, 잘려 나간 볼록 조각은 cut에
  for(let i=0;i<P.length&&loop.length;i++){const a=P[i],b=P[(i+1)%P.length],side=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),D=loop.map(side)
   if(D.every(d=>d>=-1e-7))continue
   const I=[],O=[]
   for(let j=0;j<loop.length;j++){const p=loop[j],q=loop[(j+1)%loop.length],m=D[j],n=D[(j+1)%loop.length];(m>=-1e-7?I:O).push(p)
    if((m>=-1e-7)!==(n>=-1e-7)){const t=m/(m-n),r=p.map((v,k)=>v+t*(q[k]-v));I.push(r);O.push(r)}}
   if(O.length>2)cut.push(O);loop=I.length>2?I:[]}
  return loop
 }
 // 세모 하나 → null(그대로) 또는 남길 조각들
 function tri(a,b,c,f){
  const V=[[...a,1,0,0],[...b,0,1,0],[...c,0,0,1]]
  if(V.every(p=>insideIN(p[0],p[1])))return null
  const area=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])),flat=area<1e-6
  const cut=[];let loop
  if(flat){ // 선 벽(평면에서 선으로 보임): 가장 먼 두 점으로 잘라 폭을 나눔
   loop=split(V,IN,cut)
  }else loop=split(ccwV(V),IN,cut)
  const out=loop.length>2?[loop]:[];let gone=false
  for(const o of cut){
   const x=o.reduce((s,p)=>s+p[0],0)/o.length,y=o.reduce((s,p)=>s+p[1],0)/o.length
   if(OUT.find(x,y)[1]>.3){out.push(o);continue}
   if(f!==7&&keep(f).some(K=>o.every(p=>pin(p[0],p[1],K)))){out.push(o);continue} // 통째로 주머니 안이면 자를 것 없음
   gone=true
   keep(f).forEach((K,i)=>{const q=split(o,K,[]);if(q.length>2){q.under=f===7&&i===0;out.push(q)}})
  }
  return gone?out:null
 }
 const ccwV=V=>(V[1][0]-V[0][0])*(V[2][1]-V[0][1])-(V[1][1]-V[0][1])*(V[2][0]-V[0][0])>=0?V:[V[0],V[2],V[1]]
 const insideIN=(x,y)=>{if(x>23.5&&x<56.5&&y>13.2&&y<60)return true;for(let i=0;i<IN.length;i++){const a=IN[i],b=IN[(i+1)%IN.length];if((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])<-1e-7)return false}return true}
 // 그 층 화면에 나오는 것만: 바닥 0.4 m 아래까지 전부 내려간 것은 바닥판에 가려 안 보임
 function trim(C,f,groups,nodes=[]){
  if(f<2||f>7)return
  const T=C.THREE||THREE,h=window.JYP_DATA.levels[f-1]-.4,inv=new T.Matrix4(),M=new T.Matrix4(),v=new T.Vector3(),B=new T.Box3(),info={cut:0,gone:0,inst:0}
  C.scene.updateMatrixWorld(true);inv.copy(C.scene.matrixWorld).invert()
  const todo=[];for(const k of [...groups.map(k=>C.groups[k]),...nodes])k?.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position)todo.push(o)})
  for(const o of todo){
   const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox()
   M.multiplyMatrices(inv,o.matrixWorld)
   if(o.isInstancedMesh){let hit=false;const m=new T.Matrix4(),w=new T.Matrix4()
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);w.multiplyMatrices(M,m);v.setFromMatrixPosition(w);const x=v.x,y=-v.z;if(v.y<h||insideIN(x,y)||OUT.find(x,y)[1]>.3||keep(f).some(K=>pin(x,y,K)))continue;m.makeScale(0,0,0);o.setMatrixAt(i,m);hit=true;info.inst++}
    if(hit)o.instanceMatrix.needsUpdate=true;continue}
   if(g.userData.court26||o.userData.roof13||o.userData.spans195||o.isSkinnedMesh||/^S-OUT/.test(o.name))continue // 야외 화면은 벽감 안 제자리. 꼭짓점 번호표를 가진 모형(마당·카페)은 만들 때 trimIds로 자름
   B.copy(g.boundingBox).applyMatrix4(M);if(B.max.y<h)continue
   const q=[[B.min.x,-B.max.z],[B.max.x,-B.max.z],[B.max.x,-B.min.z],[B.min.x,-B.min.z]]
   if(q.every(p=>insideIN(...p)))continue
   if(B.max.x<19.8||B.min.x>60.2||-B.min.z<3.8||-B.max.z>62.2)continue
   const r=cutGeo(T,g,M,f);if(!r)continue
   if(!r.n){o.visible=false;o.userData.gone26=true;o.parent.remove(o);info.gone++}else{o.geometry=r.geo;info.cut++}
  }
  return info
 }
 const pin=(x,y,K)=>{for(let i=0;i<K.length;i++){const a=K[i],b=K[(i+1)%K.length];if((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])<-1e-7)return false}return true}
 function cutGeo(T,g,M,f){
  const P=g.attributes.position,X=g.index,n=X?X.count:P.count,v=new T.Vector3(),names=Object.keys(g.attributes).filter(k=>!g.attributes[k].isInstancedBufferAttribute)
  const at=i=>{v.fromBufferAttribute(P,i).applyMatrix4(M);return [v.x,-v.z]}
  const parts=g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}],out=Object.fromEntries(names.map(k=>[k,[]])),groups=[];let any=false,count=0
  const get=(k,i)=>{const a=g.attributes[k],r=[];for(let c=0;c<a.itemSize;c++)r.push(a.array[i*a.itemSize+c]);return r}
  for(const G of parts){const first=count
   for(let t=G.start;t+2<min(n,G.start+G.count);t+=3){const I=[0,1,2].map(j=>X?X.getX(t+j):t+j),R=tri(at(I[0]),at(I[1]),at(I[2]),f)
    const emit=W=>{for(const k of names){const A=I.map(i=>get(k,i));for(let c=0;c<A[0].length;c++)out[k].push(W[0]*A[0][c]+W[1]*A[1][c]+W[2]*A[2][c])}count++}
    if(!R){emit([1,0,0]);emit([0,1,0]);emit([0,0,1]);continue}
    any=true
    const a=at(I[0]),b=at(I[1]),c=at(I[2]),flip=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<-1e-9
    for(const L of R)for(let j=1;j+1<L.length;j++){const w=[L[0],L[j],L[j+1]].map(p=>p.slice(2));if(flip&&Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>=1e-6)w.reverse();w.forEach(emit)}
   }
   if(count>first)groups.push([first,count-first,G.materialIndex])
  }
  if(!any)return null
  const geo=new T.BufferGeometry();for(const k of names){const a=g.attributes[k];geo.setAttribute(k,new T.BufferAttribute(a.normalized||!(a.array instanceof Float32Array)?new a.array.constructor(out[k].map(q=>a.array instanceof Float32Array?q:Math.round(q))):new Float32Array(out[k]),a.itemSize,a.normalized))}
  if(g.groups.length)for(const q of groups)geo.addGroup(...q)
  geo.userData={...g.userData};geo.computeBoundingBox();geo.computeBoundingSphere()
  return {geo,n:count}
 }
 // 한 버퍼로 만드는 마당·카페: 세모 번호표(ids)만 바꾸고 새 점은 뒤에 붙임. A = [[배열, 칸 수], …] 첫째가 좌표 [x, 높이, −y]
 function trimIds(A,ids,f,low){
  const p=A[0][0],at=i=>[p[i*3],-p[i*3+2]],out=[]
  for(let t=0;t<ids.length;t+=3){const [i,j,k]=[ids[t],ids[t+1],ids[t+2]]
   const R=max(p[i*3+1],p[j*3+1],p[k*3+1])<low?null:tri(at(i),at(j),at(k),f)
   if(!R){out.push(i,j,k);continue}
   const a=at(i),b=at(j),c=at(k),ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
   for(const L of R){const base=p.length/3;for(const q of L)for(const [arr,n] of A)for(let c=0;c<n;c++){const v=q[2]*arr[i*n+c]+q[3]*arr[j*n+c]+q[4]*arr[k*n+c];arr.push(L.under&&arr===p&&c===1?min(v,low+.34):v)}
    for(let m=1;m+1<L.length;m++)ar<=-1e-6?out.push(base,base+m+1,base+m):out.push(base,base+m,base+m+1)}
  }
  return out
 }
 // 옛 옆벽(x 20·60)에 붙던 것을 휜 벽으로: x를 벽이 들어온 만큼 옮김
 const wallX=(x,y)=>y>62||y<4?x:x<40?x+max(0,cross(1,y,false)-20):x-max(0,60-cross(1,y,true))
 // ── 12/27 광수 "중정 라인 12시 방향에서 꺾이는 부분 … 의자나 이런 게 겹치는 게 다 있어": 옛 곧은 북쪽 선(y 62·깎은 모서리)에 맞춰 놓던 마당·카페·데크 물건을 휜 선에 맞춰 놓는 공용 함수.
 // 선 자체가 좌우로 2 cm쯤 다르므로(밖의 벽선 그대로) 물건 x 는 거울로 주고, y 는 저마다 제 쪽 선에서 잼.
 // edge(x, 들임): 북쪽(12시) 선에서 안으로 '들임'만큼 들어온 y.  north(x0, x1, 들임): 그 사이 선을 따라가는 점들(x 커지는 차례).
 // clear(x, y, 반지름, 틈, 쪽): 물건이 선에서 '틈' 넘게 떨어지게 옮긴 자리. 쪽 −1 = 중정 안(마당·데크·카페), +1 = 복도. 이미 떨어져 있으면 그대로.
 function edge(x,inset=0){let hi=cross(0,x,true),lo=hi-inset-1.5;if(!inset)return hi;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(B.find(x,m)[1]<=-inset)lo=m;else hi=m}return lo}
 function north(x0,x1,inset=0){const xs=[x0,...poly.filter(q=>q[1]>55&&q[0]>x0+.05&&q[0]<x1-.05).map(q=>q[0]).sort((a,b)=>a-b),x1];return xs.map(x=>[x,edge(x,inset)])}
 function clear(x,y,r=0,gap=.05,side=-1){const [k,d]=B.find(x,y),need=r+gap;if(side*d>=need)return [x,y];const p=B.at(k,side*need);return [p[0],p[1]]}
 return window.COURT26={trim,trimIds,wallX,poly,path,line,NICHE,cross,yard,fit,port,clip,inner,edge,north,clear,find:B.find,at:B.at,old:A,arcs}
})()
function buildRoofYard(scene,opts){
 const {C,exterior=false,floor=4}=opts
 if(C.scene!==scene)throw Error('마당 원점')
 const cfg={plan:PLAN,exterior,floor,layer:C.layer,add:C.add}
 yard12(C,cfg)
 cafe12(C,cfg)
 terraceService12(C,cfg)
 guests12(C,cfg)
}
window.buildRoofYard=buildRoofYard
function shape11(C,contour,holes,h,depth,color){
 const sh=new T.Shape(contour.map(([x,y])=>new T.Vector2(x,y)))
 for(const [x,r,y,t] of holes){
  // R19.10. Use one continuous gate cut through the lobby finish AND
  // the structural court apron. Keep the historical bore for other cuts.
  const classic=x>27.4&&x<=27.5&&y>7.5&&y<=7.6
  const now26=C.cine199?.void||C.lobbyVoid26,gate1910=now26&&(classic||x===30.98&&r===39.70&&y===7.56)
  let loop=gate1910?now26:classic?lifts18.slot():[[x,y],[x,t],[r,t],[r,y]]
  if(contour===COURT26.poly){loop=COURT26.clip(loop,.03);if(loop.length<3)continue}
  sh.holes.push(new T.Path(loop.map(a=>new T.Vector2(...a))))
 }
 const g=depth?new T.ExtrudeGeometry(sh,{bevelEnabled:false,depth}):new T.ShapeGeometry(sh)
 g.rotateX(-Math.PI/2);g.translate(0,h-depth,0)
 const m=new T.Mesh(g,C.mtl(color));C.add(m);return m
}
function buildRoof(C,opts={}){
 const p=PLAN,k=p.roof
 C.layer('roof')
 // The southeast shaft corner crosses the curved edge. Use an actual notch
 // through that edge instead of a self-intersecting polygon hole.
 const shell=COURT26.yard()
 const holes=[[p.lift[0][0],p.lift[1][1],p.lift[0][2],p.lift[0][3]],p.stairs,p.coreLift,p.secondLift]
 shape11(C,shell,[p.stairs,p.coreLift,p.secondLift],k,k-p.soffit,'#D9D0C2')
 // Flush landing sills only. No heads, canopies, railings or furniture above the slab.
 for(const [x,y,w] of p.liftDoors)C.box(x,y+.015,k-.085,w,.08,.085,'#a98b62')
 for(const [x,y,w] of [p.coreDoor,...p.ports])C.box(x,y,k-.11,.19,w,.11,'#b29874')
 window.buildRoofYard(C.scene,{C,...opts})
 // T28–30 · 옥외 상영관의 바닥과 같은 그룹에서만 그린다.
 if(window.Fable24?.eye40T){
  const trim=window.Fable24.make(C.THREE,C.groups.roof,'yard',k)
  trim.root.traverse(o=>{o.userData.live11=true})
 }
}
function outline11(C,k){
 const p=PLAN,h=k==='2F'?p.second:p.third
 C.layer('outline')
 shape11(C,p.boundary,[],h,.36,'#bdb5a6')
 const seg=(a,b,w,m)=>C.box((a[0]+b[0])*.5,(a[1]+b[1])*.5,h,Math.hypot(a[0]-b[0],a[1]-b[1])+.01,w,.035,m,Math.atan2(b[1]-a[1],b[0]-a[0]))
 p.boundary.forEach((a,i)=>seg(a,p.boundary[(i+1)%p.boundary.length],.14,'#4f4a43'))
 for(const [x,r,y,t] of [[22.5,46,13,36.4],[22.5,40,42,58],[50,60,13.5,37.5],[46,50.5,40,56],[50.5,60,46,57.5]]){
  let v=[[x,y],[x,t],[r,t],[r,y]];v.forEach((a,i)=>seg(a,v[(i+1)%4],.068,'#867868'))
 }
 if(k==='2F') bridges11(C,true)
}
function bridges11(C,highlight=false){
 // R19 #6. Preserve the west egress axis. The hall is at +7 and the retail
 // landing at +6. The west well ended 300 mm short of the plate at x=20.
 const upper=PLAN.upper,lower=PLAN.second,step=(upper-lower)/6
 for(const [x,r,y,t] of PLAN.egress){
  const east=x>45,start=east?x:r,dir=east?1:-1,Y=(y+t)/2,W=t-y
  const landing=1.59,tread=east?.31:.266,foot=landing+5*tread
  const stone=highlight?'#C98E3E':'#BDA889',trim=highlight?'#C98E3E':'#807263'
  const U=d=>start+dir*d
  const slab=(a,b,z)=>{
   const thickness=east?Math.min(.225,z-lower):.225
   C.box(U((a+b)/2),Y,z-thickness,b-a,W-.032,thickness,stone)
   C.box(U(b-.028),Y,z+.001,.044,W-.139,.004,trim)
   for(const yy of [y+.041,t-.041]){
    C.box(U((a+b)/2),yy,z,b-a,.06,.104,trim)
   }
  }
  slab(0,landing,upper)
  for(let i=1;i<=5;++i)slab(landing+(i-1)*tread,landing+i*tread,upper-i*step)
  // Handrail follows the nose line and finishes flush with the retail opening.
  for(const yy of [y+.041,t-.041]){
   for(const [d,z] of [[.153,upper],[landing,upper],[foot-.028,lower+step]]){
    C.box(U(d),yy,z+.015,.035,.035,1.01,trim)
   }
   for(const dz of [.48,1.03]){
    C.bar(U(.153),yy,upper+dz,U(landing),yy,upper+dz,.023,trim)
    C.bar(U(landing),yy,upper+dz,U(foot-.028),yy,lower+step+dz,.023,trim)
   }
  }
  ;(C.landings19||=[]).push({id:'H3-OUT',start,end:U(foot),landing,tread,step,width:W-.142,level:upper})
 }
}

;
// r147 in legacy color-management mode. Vertex and texture values use a linear working space.
const linear11=c=>c?.isColor?c.clone():new T.Color(c).convertSRGBToLinear()
const face11={S:0,N:Math.PI,E:Math.PI/2,W:-Math.PI/2}
function kit11(mode){
 const localPages=new Set()
 let layerName='main',scene=new T.Group(),groups={},stats={},obstacles=[],seats=[],hooks=[],doors=[],screens=[],pending=[],cache=new Map(),geos=new Map(),lights=[],flecks=[],sheets={}
 scene.position.set(...PLAN.origin)
 const layer=name=>{layerName=name;if(!groups[name]){let o=groups[name]=new T.Group();o.name=name;scene.add(o)}return groups[name]}
 layer(layerName)
 function add(mesh,dyn=false){
  if(dyn)mesh.userData.live11=true
  groups[layerName].add(mesh);return mesh
 }
 function dynamic(obj){obj.userData.live11=true;return obj}
 function tally(k,n=1){stats[k]=(stats[k]||0)+n}
 function memo(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
 function geo(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
 function mtl(c,o=1){
  if(c?.isMaterial)return c
  return memo('M'+(c?.isColor?c.getHexString():c)+'/'+o,()=>new T.MeshLambertMaterial({color:linear11(c),opacity:o,transparent:o<1,depthWrite:o>=1,side:T.DoubleSide}))
 }
 function glow(c,p=.8){return memo('G'+c+'/'+p,()=>new T.MeshBasicMaterial({color:linear11(c).multiplyScalar(p+.2),side:T.DoubleSide}))}
 // 유리는 한 가지(glass26.js). 색을 받아도 안 씀: 불투명 가림(투명도 .5 위)만 받은 색 그대로
 function glass(c,o=0){return o>=.5?mtl(c,o):memo('GLASS26',()=>GLASS26.mat(T))}
 function box(x,y,h,w,d,H,c,a=0,o=1){
  let m=new T.Mesh(geo('cube',()=>new T.BoxGeometry()),mtl(c,o));m.scale.set(w,H,d);m.position.set(x,h+H/2,-y);m.rotation.y=a;m.userData.block=true;return add(m)
 }
 function cyl(x,y,h,r,H,c,n=12,rTop=r){
  const t=rTop/(r||1);let m=new T.Mesh(geo('c'+n+'_'+t,()=>new T.CylinderGeometry(t,1,1,n)),mtl(c))
  m.scale.set(r,H,r);m.position.set(x,h+H/2,-y);return add(m)
 }
 function sphere(x,y,h,rx,ry,rh,c,n=10){
  let m=new T.Mesh(geo('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.6)))),mtl(c))
  m.scale.set(rx,rh,ry);m.position.set(x,h,-y);return add(m)
 }
 function bar(x,y,h,u,v,z,r,c,n=8){
  let dir=new T.Vector3(u-x,z-h,y-v),m=cyl((x+u)/2,(y+v)/2,0,r,dir.length(),c,n);m.position.y=(z+h)/2
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m
 }
 function obstacle(x,y,w,d){if(!['high','gate','roof','highLid','mainLid','lowLid'].includes(layerName))obstacles.push([x,y,Math.abs(w),Math.abs(d)])}
 function wall(x,y,u,v,h,H,c,t=.14){
  if(h>=-.03&&h<.13&&H>.2)obstacle((x+u)/2,(y+v)/2,Math.abs(x-u)||t,Math.abs(y-v)||t)
  const mesh=box((x+u)/2,(y+v)/2,h,Math.hypot(u-x,v-y),t,H,c,Math.atan2(v-y,u-x))
  mesh.userData.wall18=true
  return mesh
 }
 function plane(x,y,h,w,H,face,m){
  let o=new T.Mesh(geo('plane',()=>new T.PlaneGeometry()),m);o.position.set(x,h,-y);o.scale.set(w,H,1)
  if(face==='U'||face==='D')o.rotation.x=face==='U'?-Math.PI/2:Math.PI/2
  else o.rotation.y=typeof face==='number'?face:face11[face]||0
  return add(o)
 }
 // A single page for legible wall plates, pictograms & sign lettering.
 function label(key,x,y,h,w,H,face,draw){
  let iw=Math.min(1400,Math.max(90,Math.ceil(Math.abs(w)*250))),ih=Math.min(600,Math.max(48,Math.ceil(Math.abs(H)*250)))
  if(/^C[012]\d(\.|$)/.test(key)){
   iw=Math.max(iw,key==='C01'?400:key[1]==='2'?360:198)
   ih=Math.round(iw/(key==='C23'?Math.abs(w/H):key==='C01'?2:key.startsWith('C10.')?1.52:/^C2[123]$/.test(key)?4:3))
  }
  let ref=sheets[key]
  if(!ref){
   let page=sheets._page
   if(page&&page.x+iw+6>2048){page.y+=page.line;page.x=3;page.line=0}
   if(!page||page.y+ih+6>2048){
    let c=document.createElement('canvas');c.width=c.height=2048
    let tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
    localPages.add(c)
    page=sheets._page={c,tex,mat:Object.assign(new T.MeshBasicMaterial({map:tex,alphaTest:.42,side:T.FrontSide}),{userData:{text24:true}})/* L2 12/20: 글씨는 앞면만(text24) — 뒤·안에서 보면 거꾸로 된 글씨가 보이던 것(매단 판·실명판) 없앰. 양면 판은 앞뒤에 글씨를 따로 붙임. batch.js도 text24는 앞면만 */,x:3,y:3,line:0}
   }
   let g=page.c.getContext('2d',{willReadFrequently:true});g.save();g.translate(page.x,page.y);g.beginPath();g.rect(0,0,iw,ih);g.clip();draw(g,iw,ih);g.restore()
   page.tex.needsUpdate=true
   ref=sheets[key]={mat:page.mat,uv:[page.x/2048,1-(page.y+ih)/2048,iw/2048,ih/2048]}
   page.x+=iw+6;page.line=Math.max(page.line,ih+6)
  }
  let o=plane(x,y,h,w,H,face,ref.mat);o.geometry=o.geometry.clone()
  let attr=o.geometry.attributes.uv,[u,v,a,b]=ref.uv
  for(let i=0;i<4;i++)attr.setXY(i,u+a*attr.getX(i),v+b*attr.getY(i))
  return o
 }
 function text(str,x,y,h,w,H,face,ink='#ffe0aa',bg='#17253a'){
  const art11=globalThis.ANSPlate11,key11=art11?.lookup(str,w,H)
  if(key11)return label(key11,x,y,h,w,H,face,(g,a,b)=>art11.print(g,key11,0,0,a,b))
  return label([str,ink,bg,w,H].join('|'),x,y,h,w,H,face,(g,a,b)=>{
   const css=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c;if(bg){g.fillStyle=css(bg);g.fillRect(0,0,a,b)}
   g.fillStyle=css(ink);g.textAlign='center';g.textBaseline='middle'
   let lines=String(str).split('\n');let fs=b*.81/lines.length
   g.font='650 '+fs+'px Pretendard, "Malgun Gothic", sans-serif'
   let wide=Math.max(1,...lines.map(s=>g.measureText(s).width))
   fs*=Math.min(1,a*.95/wide)
   g.font='650 '+fs+'px Pretendard, "Malgun Gothic", sans-serif'
   lines.forEach((s,i)=>g.fillText(s,a/2,b*(i+.54)/lines.length,a*.98))
  })
 }
 function art(name,x,y,h,w,H,face){
  let file=cinemaAssets[name]
  if(!file&&name.startsWith('포스터_예정_'))file=cinemaAssets[name.replace('포스터_예정_','upcoming_').replace('.png','.jpg')]
  if(!file)return plane(x,y,h,w,H,face,glow('#1f2a44',.8))
  const mat=memo('a'+name,()=>{
   const image=new Image();image.src=file
   const tex=new T.Texture(image);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
   const material=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.05})
   material.posterReady26=image.decode().then(()=>{tex.needsUpdate=true}).catch(()=>{material.map=null;material.color.copy(linear11('#1f2a44'));material.needsUpdate=true})
   pending.push(material.posterReady26)
   return material
  })
  const o=plane(x,y,h,w,H,face,mat);o.userData.art11=name
  pending.push(mat.posterReady26.then(()=>{if(mat.map){let im=mat.map.image
   let k=Math.min(w/im.width,H/im.height);o.scale.set(im.width*k,im.height*k,1)}}))
  return o
 }
 function pool(x,y,h,w,d,c,o,dark){
  const tex=memo('fade',()=>{
   let can=document.createElement('canvas');can.width=can.height=96;let g=can.getContext('2d',{willReadFrequently:true})
   let f=g.createRadialGradient(48,48,0,48,48,48);for(let [i,s] of [[0,1],[.4,.48],[.78,.075],[1,0]])f.addColorStop(i,'rgba(255,255,255,'+s+')')
   g.fillStyle=f;g.fillRect(0,0,96,96);return new T.CanvasTexture(can)
  })
  const m=memo('pool'+[c,o,dark].join(','),()=>new T.MeshBasicMaterial({color:linear11(c),map:tex,depthWrite:false,transparent:true,opacity:o,blending:T.NormalBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  return plane(x,y,h+.012,w,d,'U',m)
 }
 function light(x,y,h,w,d,c='#ffcb79',o=.35){return pool(x,y,h,w,d,c,o,false)}
 function ao(x,y,h,w,d,o=.5){return pool(x,y,h,w,d,'#1b1213',o,true)}
 function exit(x,y,h,face){
  if(window.Sign26?.here(C,h,x,y))return window.Sign26.note(C,x,y,h,typeof face==='number'?face:face11[face]||0)/* 12/25 유도등은 packs/sign26.js 한 곳에서 */
  return label('exit',x,y,h,.36,.12,face,(g,a,b)=>{
   g.scale(a/360,b/120);g.fillStyle='#008f47';g.fillRect(0,0,360,120);g.fillStyle='#fff';g.fillRect(129,11,87,98)
   g.fillStyle='#008f47';g.beginPath();g.arc(186,29,10,0,7);g.fill()
   g.strokeStyle='#008f47';g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(144,58);g.lineTo(163,41);g.lineTo(178,48);g.lineTo(164,68);g.lineTo(185,75);g.lineTo(193,98);g.moveTo(164,68);g.lineTo(142,94);g.moveTo(178,48);g.lineTo(190,60);g.lineTo(204,58);g.stroke()
   // 문 위 피난구유도등 = 화살표 없음(12/25)
  })
 }
 function door(id,x,y,h,w,face,kind='hall',neutral1911=false){
  let a=face11[face]||0,u=Math.cos(a),v=Math.sin(a),r=kind==='auto'||kind==='glass',s=kind==='staff',H=r?2.6:2.3
  const exit1912=kind==='escape1910'&&id==='EX1912'
  let frame=exit1912?'#3B4045':'#9b7950',pan=exit1912?'#23252A':r?(neutral1911?glass('#F4F3EE',.085):glass('#F4FBF9',.10)):kind==='fire'?'#554f4b':'#473025'
  function block(l,b,q,width,d,z,c){const m=box(x+u*l+v*q,y+v*l-u*q,h+b,width,d,z,c,a);m.userData.door195=true;return m}
  for(let k of [-1,1])block(k*(w/2+.034),0,0,.068,exit1912?.09:.22,H+.06,frame)
  block(0,H,0,w+.15,.23,.075,frame)
  let leaves=[]
  for(let k of (s?[1]:[-1,1])){
   let parts=[],width=s?w:w/2
   function part(l,b,q,W,d,z,c){
    let m=block(k*(w/2-l),b,q,W,d,z,c);parts.push({m,l,q})
   }
   part(width/2,.038,0,r?width-.012:width-.018,.064,H-.053,pan)
   for(let l of (r?[.022,width-.022]:[.032,width-.032]))part(l,0,0,.044,.083,H,frame)
   for(let b of [0,H-.058])part(width/2,b,0,exit1912?width-.02:width,.095,.065,frame)
   if(!r&&!exit1912)for(let i=0;i<4;i++)part(width*(.2+i*.18),.16,.035,.016,.02,H-.32,'#69503b')
   if(r)part(width/2,1.36,0,width-.085,.086,.038,'#edded0')
   else if(!exit1912)for(let q of [-.08,.08])part(width-.11,.85,q,.031,.033,.39,'#cfa977')
   leaves.push({k,parts,width})
  }
  if(kind==='hall'||/^(H3W|H4E|D9|D11)/.test(id))exit(x-.126*v,y+.126*u,h+H+.17,{E:'W',W:'E',N:'S',S:'N'}[face]);else if(kind==='fire'&&id!=='D12'&&id!=='C-ST')exit(x+.126*v,y-.126*u,h+H+.17,face)
  if(s)text('직원 전용',x+.067*v,y-.067*u,h+1.56,.41,.13,face)
  let handle={id,x,y,h,w,face,kind,open:0,leaves,setOpen(value){
   let t=this.open=Math.max(0,Math.min(1,value))
   for(let {k,parts,width} of leaves)for(let {m,l,q} of parts){
    let b=kind==="auto"?0:-k*t*1.55,L=k*w/2-k*l*Math.cos(b)+Math.sin(b)*q+(kind==="auto"?k*width*t:0),Q=q*Math.cos(b)+k*l*Math.sin(b)
    
    m.rotation.y=a+b;m.position.x=x+u*L+v*Q;m.position.z=-y-v*L+u*Q;m.updateMatrix()
    m.userData.rewrite?.()
   }
  }}
  doors.push(handle);return handle
 }
 // The terrace is a different batch from the ground-floor pedestrian simulation.
 // Put its two real, full-width leaves in pack11's moving streams, outside the wall.
 function portal195(id,x,y,h,w,a,H,offset,solid26){
  // 문틀 안에서만 움직이는 문(12/25 손님 눈검사): 전에는 문짝이 문틀 밖 벽 앞으로 밀려 레일이 문 폭의 두 배라, 벽에 뜻 없는 막대로 보였음.
  // 바깥쪽 절반은 고정창, 가운데 절반이 그 앞으로 겹쳐 열림. 좁은 화장실 문(solid26)은 문짝이 벽 뒤로 들어가는 그대로 두고 레일만 문 폭.
  let u=Math.cos(a),v=Math.sin(a),leaves=[],W=w/2,go=solid26?W:W/2
  for(const k of [-1,1]){
   const parts=[]
   for(const [c0,span,still] of solid26?[[0,W,0]]:[[0,go,0],[go,go,1]]){
    const slip=solid26||still?0:.06*(Math.sign(offset)||1)
    const part=(l,b,width,t,c,d=.035,q=0)=>{
     const m=box(x,y,h+b,width,d,t,c,a)
     m.userData.door195=true
     parts.push({m,l:l+c0,q:q+offset+slip,still})
    }
    part(span/2,.081,span-.072,H-.138,solid26||glass('#F4FBF9',.10),solid26?.03:.018)
    if(!still)for(const s of [-1,1])part(.105,.82,.024,.62,'#D9BE8C',.022,s*.036) // 세로 손잡이(두 문짝이 만나는 가운데 쪽)
    for(const l of [.021,span-.021])part(l,.035,.042,H-.04,'#6E4D32',.05)
    part(span/2,.032,span,.064,'#7C573A',.052)
    part(span/2,H-.064,span,.059,'#7C573A',.052)
    part(span/2,1.086,span-.084,.037,'#E9DAC1',.024)
   }
   leaves.push({k,parts,width:go})
  }
  const handle={id,x,y,h,w,kind:'auto',leaves,open:0,portal195:true,setOpen(t){
   this.open=Math.min(1,Math.max(0,t))
   for(const {k,parts} of leaves)for(const {m,l,q,still} of parts){
    const L=k*(l+(still?0:go*this.open))
    m.position.x=x+u*L+v*q;m.position.z=-y-v*L+u*q
    m.updateMatrix();m.userData.rewrite?.()
   }
  }}
  // 문 옆 막이(12/25 광수 "벽마다 벌어져"): 문짝이 벽 앞 2~10 cm에 떠 있어 옆에서 그 사이로 안이 보였음 → 벽과 문짝 뒤 사이를 막는 세로대. 문짝 뒤 3 mm라 열려도 안 닿음
  {const d=Math.abs(offset)-.028,q=Math.sign(offset)*d/2;if(d>.03)for(const k of [-1,1]){const l=k*(w/2+.02);box(x+u*l+v*q,y+v*l-u*q,h+.002,.04,d,H-.008,'#6E4D32',a).userData.door195=true}}
  // 위 레일: 문 폭만큼만
  box(x+v*offset,y-u*offset,h+H-.004,w,solid26?.075:.13,.07,'#6E4D32',a).userData.door195=true
  handle.setOpen(0);doors.push(handle);globalThis.Restroom33?.register(handle);return handle
 }
 const C={portal195,THREE:T,scene,groups,stats,obstacles,pending,hooks,doors,screens,lights,seats,flecks,mode,layer,add,dynamic,tally,mtl,glow,glass,box,cyl,sphere,bar,obstacle,wall,plane,art,text,label,light,ao,door,exit,
  screen:(...args)=>screen11(C,...args),flicker:(id,m)=>{m.userData.hall=id;flecks.push([id,m]);return m}}
 // Once copied into an atlas, the cache no longer needs the original poster materials.
 C.packedArt26=(sheet,slots)=>{
  localPages.add(sheet)
  for(const key of slots.keys())cache.delete('a'+key)
 }
 C.releasePages26=()=>{
  for(const c of localPages)c.width=c.height=1
  localPages.clear();cache.clear();geos.clear();sheets={}
 }
 C.media=(...args)=>board12(C,...args); C.yardScreen=o=>board12(C,'S-OUT',40,5,24.25,28,12.5,'N',o)
 return C
}

;
function photoCamera12(id){
 const views={
  "s1":[[26.2, 24, 18.95], [36.4, 5, 23.85], 56],
  "s2":[[33.05, 29.03, 19.23], [38.65, 5, 23.8], 48],
  "s3":[[42.87, 34.5, 19.66], [40, 5, 23.75], 44],
  "g":[[54, 13.58, 18.83], [55, 34, 19.7], 64],
  "13a":[[40, 66.45, 57.28], [40, 75.4, 57.14], 65],
  "13b":[[13.69, 47.2, 57.3], [6.2, 54.5, 56.82], 65],
  "13c":[[13.95, 44.02, 57.18], [7.44, 44.18, 56.89], 72],
  "14a":[[40.5, 66.31, 61.45], [39.35, 74.14, 61.08], 66],
  "14b":[[16.1, 52.5, 61.5], [6.15, 51.35, 61.18], 66],
  "14c":[[7.53, 61.95, 61.46], [6.83, 66.52, 61.05], 66],
  "15a":[[15.15, 54.6, 65.68], [7.6, 55.3, 65.3], 64],
  "15b":[[47.28, 71.1, 65.65], [39.9, 75.9, 65.17], 61],
  "15c":[[7.92, 61.95, 65.78], [6.95, 66.55, 65.26], 68],
  "16a":[[40.25, 67.5, 69.84], [42.4, 76.2, 69.59], 63],
  "16b":[[71.4, 61.75, 69.85], [73.76, 65.25, 69.56], 64],
  "16c":[[13.28, 61.35, 69.83], [6.9, 63.2, 69.68], 64],
  "17a":[[40, 68.65, 73.9], [40, 75.4, 73.76], 61],
  "17b":[[5.43, 63.5, 74.04], [9.84, 68.5, 73.76], 65],
  "17c":[[73.23, 64.27, 74.05], [73.89, 67.21, 73.83], 64],
  a:[[39.8,14.7,22.2],[39,46,25.2],43],
  b:[[39.7,34.5,22.6],[40,5,23.3],52],
  c:[[29.9,47.15,18.52],[35.2,54.3,18.82],64],
  d:[[39,-5.5,53],[39,33,22.7],55],
  4:[[30.55,43.5,18.53],[39.1,45.76,18.43],65],
  5:[[29.28,48.29,23.00],[36.7,50.96,22.92],65],
  6:[[35.08,49.1,27.43],[39.8,53.68,27.20],62],
  7:[[30.24,52.66,31.92],[36.74,54.12,31.78],65]
 }
 const [at,to,fov]=window.sectionFloors12?.[16]?.vip17?.views?.[id]?.slice(1)||window.sectionFloors12?.[14]?.office26?.views?.[id]?.slice(1)||views[id],camera=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.08,330)
 camera.position.set(...PLAN.world(...at));camera.lookAt(...PLAN.world(...to))
 return camera
}
// Approved R12 base and accent swatches, in sRGB. R, M, environment, grain family.
const finishTable12={"a28357":[.39,.82,1,2],"977f68":[.45,.46,.8,2],"8c6a43":[0.4,0.85,1.0,2],"6e5233":[0.45,0.85,0.8,2],"7e5f3b":[0.35,0.85,1.0,2],"2b2a28":[0.4,0.4,0.6,2],"b89b6a":[0.5,0.0,0.3,0],"e8c58f":[0.2,0.0,0.8,0],"c9984f":[0.2,0.0,0.8,0],"f6ddb0":[0.2,0.0,0.8,0],"3a2f25":[0.4,0.85,1.0,2],"dce6e8":[0.5,0.0,0.5,1],"3c3a38":[0.95,0.0,0.2,0],"55524e":[0.95,0.0,0.2,0],"2a2826":[0.95,0.0,0.2,0],"2e2c2a":[1.0,0.0,0.0,0],"3b3733":[1.0,0.0,0.0,0],"2f2c29":[1.0,0.0,0.0,0],"5a3b26":[0.5,0.0,0.4,1],"3e2817":[0.5,0.0,0.4,1],"1e140c":[0.5,0.0,0.5,1],"d8cbb4":[0.8,0.0,0.3,3],"c8bba3":[0.8,0.0,0.3,3],"d9c7a7":[0.75,0.0,0.3,3],"bfae90":[0.75,0.0,0.3,3],"b9a47f":[0.75,0.0,0.3,3],"cdb892":[0.75,0.0,0.3,3],"f1ebdf":[0.9,0.0,0.2,0],"1b2238":[0.95,0.0,0.1,0],"fff4dc":[0.95,0.0,0.1,0],"cfc2aa":[0.8,0.0,0.3,3],"bbae95":[0.8,0.0,0.3,3],"6b4a31":[0.5,0.0,0.5,1],"4f3522":[0.5,0.0,0.5,1],"3a2717":[0.5,0.0,0.5,1],"7a563a":[0.5,0.0,0.5,1],"5b1f2b":[1.0,0.0,0.0,0],"3f1520":[1.0,0.0,0.0,0],"7a6a58":[0.1,0.9,1.0,0],"e6ded2":[0.75,0.0,0.3,2],"ffd6a5":[0.9,0.0,0.2,0],"2f4a3a":[0.45,0.0,0.5,3],"ede8e0":[0.9,0.0,0.2,3],"d8d0c4":[0.8,0.0,0.2,3],"1f2a44":[0.5,0.0,0.4,1],"18213a":[1.0,0.0,0.0,4],"2b2e3a":[1.0,0.0,0.0,1],"121318":[1.0,0.0,0.0,1],"151b2e":[1.0,0.0,0.0,4],"2a3757":[0.8,0.0,0.2,0],"6e5b4a":[0.55,0.0,0.4,0],"5c4b3c":[0.55,0.0,0.4,0],"2a1e22":[1.0,0.0,0.0,4],"22181b":[1.0,0.0,0.0,4],"2c2724":[1.0,0.0,0.0,4],"0a0a0a":[0.5,0.0,0.4,1],"111111":[1.0,0.0,0.0,4],"1a1a1a":[0.3,0.4,0.8,0],"22252b":[1.0,0.0,0.0,4],"26282c":[1.0,0.0,0.0,4],"1e1e1e":[1.0,0.0,0.0,4],"2b2420":[1.0,0.0,0.0,4],"3a2e26":[1.0,0.0,0.0,4],"7a5236":[1.0,0.0,0.0,4],"4a3020":[0.5,0.0,0.4,1],"0e1222":[1.0,0.0,0.0,0],"5e1f2a":[0.9,0.0,0.2,4],"f4f4f2":[1.0,0.0,0.0,0],"0b0b0d":[0.5,0.5,0.5,0],"8e8a84":[0.85,0.0,0.3,0],"cfc6b8":[0.8,0.0,0.2,0],"7a7670":[0.85,0.0,0.3,0],"bdb3a4":[0.85,0.0,0.3,0],"ede6da":[0.2,0.0,0.8,3],"e9e4da":[0.4,0.85,0.7,0],"4e4a47":[0.4,0.85,0.7,0],"4a4f57":[0.4,0.85,0.7,0],"edeae3":[0.4,0.85,0.7,0],"d6d0c4":[0.4,0.85,0.7,0],"3e3b38":[0.4,0.85,0.7,0],"3b3b3e":[0.95,0.0,0.0,0],"333336":[0.95,0.0,0.0,0],"d5ccbe":[0.2,0.0,0.8,3],"3a3633":[0.2,0.0,0.8,3],"6e6862":[0.2,0.0,0.8,3],"c9cccf":[0.15,0.0,0.8,0],"dceff5":[0.35,0.8,1.0,2],"14161a":[0.45,0.0,0.4,0],"2a1d14":[0.45,0.0,0.4,0],"b8923a":[0.45,0.0,0.4,0],"e9d2b0":[0.8,0.0,0.2,0],"ffd9a8":[0.8,0.0,0.2,0],"d9d0c2":[0.85,0.0,0.2,3],"8a6a4c":[0.8,0.0,0.2,0],"6e5238":[0.4,0.85,1.0,2],"3a2c20":[0.8,0.0,0.2,1],"6f8f4e":[1.0,0.0,0.0,0],"5a7840":[1.0,0.0,0.0,0],"86a35f":[1.0,0.0,0.0,0],"7b5238":[0.6,0.0,0.3,0],"5f3e2a":[0.6,0.0,0.3,0],"bfb39c":[0.95,0.0,0.1,0],"5b4a3c":[1.0,0.0,0.0,0],"4f7a3a":[0.9,0.0,0.1,3],"6e9a4e":[1.0,0.0,0.0,0],"4e6b3a":[1.0,0.0,0.0,0],"f2eee4":[1.0,0.0,0.0,0],"9c8fb8":[1.0,0.0,0.0,0],"a7a266":[0.9,0.0,0.1,3],"f4f1ea":[0.4,0.0,0.4,2],"e4dfd4":[0.5,0.0,0.3,0],"dcd3c4":[0.45,0.0,0.5,3],"c2b6a2":[0.45,0.0,0.5,3],"eee8dd":[0.45,0.0,0.5,3],"6e5a45":[0.4,0.85,1.0,2],"7e8a5a":[1.0,0.0,0.0,0],"9aa36a":[1.0,0.0,0.0,0],"a3594a":[1.0,0.0,0.0,0],"7a2e3b":[1.0,0.0,0.0,0],"151515":[0.15,0.0,1.0,0],"2a2018":[0.8,0.0,0.2,0],"ffc98a":[0.4,0.85,1.0,2],"1f5aa6":[0.8,0.0,0.2,0],"5a4329":[0.5,0.8,0.8,2],"009a44":[0.6,0.0,0.2,0],"ffb46b":[1.0,0.0,0.0,0],"d8cbb6":[0.8,0.0,0.3,1],"4a3a2c":[0.9,0.0,0.1,3],"2e1e12":[0.8,0.0,0.3,1],"5e5e60":[0.4,0.0,0.4,2],"3e3e40":[0.4,0.0,0.4,2],"b8613e":[0.45,0.0,0.5,3],"d99aa0":[0.45,0.0,0.5,3],"4a2a3c":[0.45,0.0,0.5,3],"b3202a":[0.45,0.3,0.5,0],"f2f2f2":[0.5,0.0,0.3,0],"d42a2a":[0.3,0.2,0.6,0],"ff3b30":[0.3,0.2,0.6,0],"c8202a":[0.3,0.4,0.8,0],"ededed":[0.8,0.0,0.2,0],"ffffff":[0.6,0.0,0.2,0],"5a5c60":[0.8,0.0,0.2,0],"2e2f33":[0.8,0.0,0.2,0],"3a3c40":[0.8,0.0,0.2,0],"8a8d92":[0.8,0.0,0.2,0],"1e1f22":[0.5,0.5,0.5,0],"3fa9f5":[0.5,0.5,0.5,0],"6b6e72":[0.6,0.4,0.4,0],"55585c":[0.6,0.4,0.4,0],"2fbf5a":[0.5,0.0,0.0,0],"d93a3a":[0.5,0.0,0.0,0],"f4f2ee":[0.15,0.0,0.8,0],"1a1a1c":[0.95,0.0,0.0,4]}
// A24 바닥색(광수 12/20 "바닥색이 방향에 따라 변함"): 아래 색은 lookup12가 '가까운 색'으로 금속(a28357·977f68·e9e4da·edeae3)을
// 붙여 보는 방향마다 env 반사가 바뀌던 넓은 바닥·벽. 정확한 열쇠로 무광(금속 0)·색 그대로. 가까운 색 후보(list12)에는 넣지 않아
// 다른 색(손잡이·황동 띠 등)이 이 색으로 끌려오지 않게 함. 전 층 조사 = ws/a24_층보기A/survey.py
const exact24={
 // 11·12층 미술관 바닥(gallery20 바닥색) — 무광 나무 결
 "9b7b55":[.66,0,.32,1],"8c7b64":[.66,0,.32,1],"b79e7c":[.66,0,.32,1],"a58a62":[.66,0,.32,1],
 // 11·12층 전시실 벽·11층 밝은 바닥 — 무광 칠
 "e8e2d6":[.88,0,.22,0],"eeebe5":[.88,0,.22,0],"d0d5dd":[.88,0,.22,0],"efebe3":[.88,0,.22,0],"e8e3da":[.85,0,.25,0],
 // 1층 영화관 벽·천장 아이보리 — 가까운 색으로 짙은 회색 금속이 되던 것 → 무광 칠(광수 승인, L2 12/20)
 "ecebe6":[.88,0,.22,0]
}
Object.assign(finishTable12,exact24)
const swatches12=new Map(),list12=Object.entries(finishTable12).filter(([k])=>!exact24[k]).map(([k,v])=>[linear11('#'+k),v])
function lookup12(c){
 const key=c.clone().convertLinearToSRGB().getHexString()
 let ref=swatches12.get(key)
 if(!ref){
  let select=finishTable12[key]?[c.clone(),finishTable12[key]]:null
  if(!select){
   let dist=Infinity
   for(const p of list12){
    let k=p[0],f=(Math.sqrt(c.r)-Math.sqrt(k.r))**2+1.3*(Math.sqrt(c.g)-Math.sqrt(k.g))**2+(Math.sqrt(c.b)-Math.sqrt(k.b))**2
    if(f<dist){select=p;dist=f}
   }
  }
  ref=select||[c.clone(),[.75,0,.3,0]];swatches12.set(key,ref)
 }
 c.copy(ref[0]);return ref[1]
}
let roomMap12
function reflect12(){
 if(roomMap12)return roomMap12
 const sides=Array.from({length:6},(_,i)=>{
  const c=document.createElement('canvas');c.width=c.height=32
  const g=c.getContext('2d',{willReadFrequently:true}),sky=g.createLinearGradient(0,0,0,32)
  sky.addColorStop(0,'#F4F1EA');sky.addColorStop(.42,'#C8BBA3');sky.addColorStop(.57,'#8C6A43');sky.addColorStop(1,'#3A2F25')
  g.fillStyle=i===2?'#F4F1EA':i===3?'#3A2F25':sky;g.fillRect(0,0,32,32)
  if(i!==2&&i!==3){g.fillStyle='#FFF8EE';g.fillRect(3,3,4,15);g.fillRect(11,3,1,15)}
  return c
 })
 roomMap12=new T.CubeTexture(sides);roomMap12.encoding=T.sRGBEncoding;roomMap12.needsUpdate=true;return roomMap12
}
const GGX12='reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometry.viewDir, geometry.normal, material.specularColor, material.specularF90, material.roughness );'
function coating12(C,exterior){
 let mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMap:reflect12(),envMapIntensity:.5})
 mat.userData.R12=true
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec4 finish;varying vec4 finish12;varying vec3 q12;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinish12=finish;q12=position;')
  shader.fragmentShader='varying vec4 finish12;varying vec3 q12;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=finish12.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=finish12.y;')
   .replace('#include <color_fragment>',[
    '#include <color_fragment>',
    'float mm12=max(length(dFdx(q12)),length(dFdy(q12)));',
    'float detail12=1.-smoothstep(.022,.09,mm12);',
    'float n12=fract(sin(dot(floor(q12*125.),vec3(12.31,45.52,31.74)))*4375.);',
    'n12=mix(n12,.5,smoothstep(.002,.008,mm12)); float t12=finish12.w, p12=q12.y*2.+q12.z+q12.x*.12,tex12=(n12-.5)*.051; float wood193=1.-smoothstep(.009,.034,fwidth(p12)); float metal193=1.-smoothstep(.0003,.001,fwidth(q12.y));',
    'if(t12==1.)tex12+=.044*wood193*sin(p12*86.+sin(q12.x*1.81)*2.+sin(p12*43.)*.3);',
    'if(t12==2.)tex12+=.039*metal193*sin(q12.y*3100.);',
    // 돌 물결은 눕힌 면에만: 선 벽에서는 0.7 m 간격 가로 줄무늬로 보여 옆 민벽과 두 가지 마감처럼 갈렸음(12/25 눈검사 I2)
    'if(t12==3.){vec3 up12=cross(dFdx(q12),dFdy(q12));tex12+=.038*step(.5,abs(up12.y)/max(length(up12),1e-9))*cos(p12*4.3+sin(q12.x+.3)*1.5);}',
    'if(t12==4.)tex12+=(n12-.5)*.094;',
    'diffuseColor.rgb*=1.+tex12*detail12;'].join('\n'))
   // a24 금속 반사(광수 12/20 "돌려도 균일하게 하는 3D 프로그램 자체를 만져"): 원인 = 해(평행광)의 넓은 반사 무늬.
   // 금속(거칠기 .35~.45)은 해 빛이 넓게 퍼져 비쳐, 카메라를 돌리면 해 쪽 반대에서 본 방향에서만 면 전체가 밝아짐
   // (11층 같은 자리 윗면 밝기 4방향 5.3배 차, 해를 끄면 1.02배). 재질값은 그대로 두고 렌더 계산만 바꿈:
   // 금속의 해 빛 = 보는 방향과 상관없는 고른 몫(금속 색 × 빛) + 아주 좁은 반짝임만(거칠기 .08 = 둥근 손잡이에 가는 빛줄).
   .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace(GGX12,
    'float mt12=step(.5,finish12.y);\n'+GGX12.replace('material.roughness )','mix( material.roughness, .08, mt12 ) )*mix( 1., .35, mt12 )')+
    '\nreflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.specularColor )*( .9*mt12 );'))
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectSpecular*=finish12.z*1.55;reflectedLight.indirectDiffuse*=.47;')
 }
 return mat
}

;
// Occlusion for the second-storey orthographic cut. Use the actual triangulated
// walkable slab after *all* the shaft cuts. A cell touching an unmatched edge
// is always open. A view of the atrium, stair or cinema therefore stays live.
function occluder22(g){
 const A=g.attributes.position,I=g.index?.array,n=I?.length??A.count
 const R=6,nx=544,nz=640,s=nx+1,keys=[],ids=new Map(),edges=new Map()
 const tile=document.createElement('canvas');tile.width=nx;tile.height=nz
 const ctx=tile.getContext('2d',{willReadFrequently:true})
 if(!ctx)return null
 let h=A.getY(0)
 for(let j=0;j<A.count;j++){
  if(Math.abs(A.getY(j)-h)>.0003)return null
  const x=A.getX(j),z=A.getZ(j),k=x+':'+z
  if(!ids.has(k))ids.set(k,j)
  keys[j]=ids.get(k)
 }
 const x=i=>(A.getX(i)+5)*R,z=i=>(A.getZ(i)+86)*R
 function edge(a,b){
  const k=keys[a]*A.count+keys[b],r=keys[b]*A.count+keys[a]
  if(!edges.delete(r))edges.set(k,[a,b])
 }
 ctx.beginPath()
 for(let i=0;i<n;i+=3){
  const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2
  ctx.moveTo(x(a),z(a));ctx.lineTo(x(b),z(b));ctx.lineTo(x(c),z(c));ctx.closePath()
  edge(a,b);edge(b,c);edge(c,a)
 }
 ctx.fillStyle='white';ctx.fill();ctx.beginPath()
 for(const [a,b]of edges.values()){ctx.moveTo(x(a),z(a));ctx.lineTo(x(b),z(b))}
 ctx.lineCap='square';ctx.lineWidth=2.6;ctx.strokeStyle='black';ctx.stroke()
 const mask=ctx.getImageData(0,0,nx,nz).data,prefix=new Int32Array((nz+1)*s)
 for(let j=0;j<nz;j++){
  let sum=0
  for(let i=0;i<nx;i++){
   if(mask[(j*nx+i)*4]!==255)sum++
   prefix[(j+1)*s+i+1]=prefix[j*s+i+1]+sum
  }
 }
 tile.width=tile.height=1
 return function(ax,az,bx,bz,margin){
  const a=Math.floor((ax+5-margin)*R),b=Math.floor((az+86-margin)*R),c=Math.floor((bx+5+margin)*R)+1,d=Math.floor((bz+86+margin)*R)+1
  return a>=0&&b>=0&&c<=nx&&d<=nz&&prefix[d*s+c]-prefix[d*s+a]===prefix[b*s+c]-prefix[b*s+a]
 }
}
// Batch immutable geometry into shared indexed buffers, retaining the authoring layers.
// At each new viewpoint cull entire objects and subpixel features, then select an index range.
async function pack11(C,keep,exterior=false){
 await Promise.all(C.pending)
 let buckets={},detail=[],seatSet=new Map(),moving=new Set(),deform=[]
 for(const d of C.doors)for(let l of d.leaves)for(let p of l.parts)moving.add(p.m)
 const materials=new Map(),byName=Object.entries(C.groups)
 // All supplied image proportions are retained. Images are decoded only once.
 const art=byName.filter(([k])=>keep.includes(k)).flatMap(([k,p])=>p.children).filter(o=>o.userData.art11&&o.material.map)
 if(art.length){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=2048
  const ctx=sheet.getContext('2d',{willReadFrequently:true}),atlas=new T.CanvasTexture(sheet);atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
  const slots=new Map(),cols=Math.ceil(Math.sqrt(new Set(art.map(o=>o.userData.art11)).size)),step=Math.floor(2048/cols)
  for(let o of art){
   const id=o.userData.art11
   if(!slots.has(id)){
    let img=o.material.map.image,f=(step-6)/Math.max(img.width,img.height)
    let x=(slots.size%cols)*step+3,y=Math.floor(slots.size/cols)*step+3,w=img.width*f,h=img.height*f
    ctx.drawImage(img,x,y,w,h);slots.set(id,[x/2048,1-(y+h)/2048,w/2048,h/2048])
   }
   o.geometry=o.geometry.clone()
   const uv=o.geometry.attributes.uv,[x,y,w,h]=slots.get(id)
   for(let i=0;i<4;i++)uv.setXY(i,x+w*uv.getX(i),y+h*uv.getY(i))
   o.material=o.material.clone();o.material.map=atlas
  }
  C.packedArt26?.(sheet,slots)
 }
 for(let [layer,parent] of byName){
  if(!keep.includes(layer)){C.scene.remove(parent);continue}
  // Compact only plain, unobserved floor groups. Retain the order and identity of children.
  const children=parent.children
  const bulk=!exterior&&children.length>=192&&parent.remove===T.Object3D.prototype.remove&&
   !children.some(o=>o._listeners?.removed?.length)
  const take=o=>{if(bulk)o.parent=null;else parent.remove(o)}
  for(let o of bulk?children:children.slice()){
   if(!o.isMesh||o.userData.live11||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible)continue
   let m=o.material
   if(m.map&&!m.transparent&&m.map?.image?.width<=2048&&!m.userData?.pool&&o.geometry.type==='PlaneGeometry'&&o.geometry.attributes.position.count===4){
    if(!m.map.image?.getContext||!m.alphaTest){/* picture glass stays luminous */}
   }
   if(m.map&&m.transparent&&!m.blending)continue
   if(m.isMeshStandardMaterial&&exterior)continue
   if(o.userData.articulated)moving.add(o)
   let q=m.map?'tex'+m.map.uuid+(m.blending||0):m.userData.glass26?'glass26':m.transparent?'glass':(m.isMeshBasicMaterial||m.isMeshStandardMaterial)?'lamp':'solid'
   if(o.userData.wc193)q='wc193.'+q
   if(o.userData.cinemaSeat){
    let k=o.userData.cinemaSeat
    if(!seatSet.has(k))seatSet.set(k,{layer,parent,list:[]})
    seatSet.get(k).list.push(o);take(o);continue
   }
   if(!materials.has(q)){
    let M=m.isMeshStandardMaterial?new T.MeshBasicMaterial():m.clone();M.vertexColors=true;M.color.setRGB(1,1,1);M.opacity=1;M.side=m.userData?.text24?T.FrontSide:T.DoubleSide/* L2: 글씨는 앞면만 */
    if(m.transparent){M.depthWrite=false;M.forceSinglePass=true}
    if(!m.map&&!m.transparent&&!m.isMeshBasicMaterial){
     M=coating12(C,exterior)
    }
    materials.set(q,M)
   }
   o.updateMatrix()
   ;(buckets[q]||=[]).push({o,layer,m})
   take(o)
  }
  if(bulk){
   let w=0
   for(let i=0;i<children.length;i++)if(children[i].parent===parent)children[w++]=children[i]
   children.length=w
  }
 }
 // Each class of chair uses one instanced mesh, with a matching distance mould.
 C.chairBatches=[]
 // a24 D: 확대·축소 공용 바뀜 거리(2~10층 매장과 같은 값): 정밀→중간 7.85~9 m, 중간→먼 모양 12~16 m.
 // 물건마다 고정된 값(자리로 정함)으로 바뀌는 순간을 띠 안에 고루 흩어 서서히 바뀌게 함. 작은 물건 빼기는 1.6 px 미만(안 보이는 크기)만.
 const lodKey24=(x,z,i)=>{const v=Math.sin(x*12.9898+z*78.233+i*.618)*43758.5453;return v-Math.floor(v)}
 const ease24=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)}
 for(let [id,group] of seatSet){
  let {parent,list}=group,obj=list[0],mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:17,specular:0x100d0b})
  let mesh=new T.InstancedMesh(obj.geometry,mat,list.length)
  list.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(1,1,1))})
  mesh.frustumCulled=false;parent.add(mesh)
  // a24 D: 먼 모양 의자는 따로 한 벌 — 의자마다 정해진 거리(12~16 m 사이)에서 하나씩 바뀜(한꺼번에 툭 바뀌지 않음).
  let farMesh=null
  if(obj.userData.farGeo){farMesh=new T.InstancedMesh(obj.userData.farGeo,mat,list.length);farMesh.frustumCulled=false;farMesh.count=0;parent.add(farMesh)}
  C.chairBatches.push({id,parent,mesh,farMesh,list,near:obj.geometry,far:obj.userData.farGeo||obj.geometry,key:list.map((o,i)=>lodKey24(o.position.x,o.position.z,i))})
 }
 for(let [q,items] of Object.entries(buckets)){
  const m=materials.get(q),alpha=m.transparent
  let total=0,indexCount=0
  for(let {o} of items){for(let g of [o.geometry,o.userData.farGeo])if(g){
   total+=g.attributes.position.count;indexCount+=g.index?.count||g.attributes.position.count
  }}
  const g=new T.BufferGeometry(),pos=new Float32Array(total*3),norm=new Float32Array(total*3),colors=new Float32Array(total*(alpha?4:3)),tex=m.map?new Float32Array(total*2):null
  const indices=new (total>65000?Uint32Array:Uint16Array)(indexCount)
  const rme12=m.userData.R12?new Float32Array(total*4):null
  const section18=C.section18?new Uint8Array(total):null
  if(section18)g.setAttribute('fvw',new T.BufferAttribute(section18,1))
  if(rme12)g.setAttribute('finish',new T.BufferAttribute(rme12,4))
  const pAtt=new T.BufferAttribute(pos,3),nAtt=new T.BufferAttribute(norm,3)
  g.setAttribute('position',pAtt);g.setAttribute('normal',nAtt);g.setAttribute('color',new T.BufferAttribute(colors,alpha?4:3))
  if(tex)g.setAttribute('uv',new T.BufferAttribute(tex,2))
  let k=0,it=0,vt=new V(),no=new V(),nm=new T.Matrix3(),b=new T.Box3(),dims=new V(),center=new V()
  const ranges=[]
  for(let {o,layer,m:original} of items){
   const item={layer,dark:o.userData.darkOnly}
   for(let pass=0;pass<2;pass++){
    let source=pass?o.userData.farGeo:o.geometry
    if(!source)continue
    if(!source.attributes.normal)source.computeVertexNormals()
    const {position:P,normal:N,color:K,uv:U}=source.attributes
    const first=k,L=P.count,c=original.color.clone();if(original.isMeshStandardMaterial)c.add(original.emissive.clone().multiplyScalar(.25))
    const finish=rme12?(C.lookup13||lookup12)(c):null
    let start=it,idx=source.index
    for(let j=0,M=idx?.count||L;j<M;j++)indices[it++]=k+(idx?idx.array[j]:j)
    function locate(){
     nm.getNormalMatrix(o.matrix)
     for(let j=0;j<L;j++){
      const offset=3*(first+j)
      vt.fromBufferAttribute(P,j).applyMatrix4(o.matrix)
      no.fromBufferAttribute(N,j).applyNormalMatrix(nm)
      pos[offset]=vt.x;pos[offset+1]=vt.y;pos[offset+2]=vt.z
      norm[offset]=no.x;norm[offset+1]=no.y;norm[offset+2]=no.z
     }
    }
    locate()
    if(o.userData.lamp26&&pass===0)o.userData.tint26=q=>{const A=g.attributes.color,Z=alpha?4:3;for(let j=0;j<L;j++){const i=(first+j)*Z;colors[i]=q.r;colors[i+1]=q.g;colors[i+2]=q.b}A.needsUpdate=true}
    if(moving.has(o))o.userData.rewrite=()=>{locate();GPU26.part(pAtt,3*first,3*L);GPU26.part(nAtt,3*first,3*L)}/* 문짝 몇 개 때문에 층 벽 전체(3 MB)를 다시 올리던 것 */
    if(!source.boundingBox)source.computeBoundingBox()
    if(pass===0){
     b.copy(source.boundingBox).applyMatrix4(o.matrix);b.getSize(dims);b.getCenter(center)
     const [z,y,x]=[dims.x,dims.y,dims.z].sort((a,b)=>a-b)
     item.x=center.x;item.y=center.y;item.z=center.z;item.key24=lodKey24(center.x,center.z,ranges.length);item.r=dims.length()*.5+(o.userData.articulated?4:moving.has(o)?1.4:0);item.thin=y;item.len=x
     item.small=!m.map&&!moving.has(o);
     // 잎·꽃: 한 장 한 장은 작아도 모이면 화분이라, 멀리서도 크기로 빼지 않음(12/25)
     {const r=c.r*(K?K.getX(0):1),g=c.g*(K?K.getY(0):1),b=c.b*(K?K.getZ(0):1);item.flora=!!o.userData.flora||g>r*1.04&&g>b*1.12}
     item.start=start;item.L=it-start;item.block=o.userData.block
     // A solid unit box has three pairs of opposite faces. Select only the
     // outward half for this orthographic eye. Leave dynamic parts intact.
     item.closed=!exterior&&!alpha&&(item.block||C.ground199||C.floor12===2||C.floor12===14||!!C.deck25)&&item.small&&!o.userData.articulated&&
       source.type==='BoxGeometry'&&item.L===36&&o.scale.x>0&&o.scale.y>0&&o.scale.z>0
    }else{item.far=start;item.fL=it-start}
    // Store one face group on every vertex, including the alternate LOD.
    // Doors keep their group as their matrices are rewritten at runtime.
    if(section18){
     if(!pass)item.fvw=C.section18.code(o,layer,b,dims,center)
     section18.fill(item.fvw,first,first+L)
     // The concourse atlas merges wall planks, floor tiles and foliage.
     for(const [a,b,x,y,angle] of o.userData.wallBands18||[]){
      const side=C.section18.group(x,y,angle)
      section18.fill((layer==='high'&&C.floor12===2?16:0)+side,first+a,first+b)
     }
    }
    for(let j=0;j<L;j++,k++){
     if(rme12){
      const n=k*4
      rme12[n]=finish[0];rme12[n+1]=finish[1];rme12[n+2]=finish[2];rme12[n+3]=finish[3]
     }
     let ci=k*(alpha?4:3)
     colors[ci]=c.r*(K?K.getX(j):1);colors[ci+1]=c.g*(K?K.getY(j):1);colors[ci+2]=c.b*(K?K.getZ(j):1)
     if(alpha)colors[ci+3]=original.opacity
     if(tex&&U){tex[k*2]=U.getX(j);tex[k*2+1]=U.getY(j)}
    }
   }
   ranges.push(item)
  }
  g.setIndex(new T.BufferAttribute(indices.slice(),1).setUsage(T.DynamicDrawUsage))
  g.computeBoundingSphere()
  let mesh=new T.Mesh(g,m);mesh.frustumCulled=!exterior;mesh.name='R11 '+q;C.scene.add(mesh)
  if(exterior){mesh.castShadow=!alpha&&!m.map;mesh.receiveShadow=!alpha}
  if(alpha)mesh.renderOrder=m.blending===T.AdditiveBlending?4:2
  detail.push({mesh,g,indices,ranges})
 }
 const inv=new T.Frustum(),mat=new T.Matrix4(),s=new T.Sphere()
 C.packed=detail
 C.refresh=(camera,span)=>{
  C.scene.updateMatrixWorld(true)
  inv.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld))
  const eye15=(C.floor12===14||C.floor12===15&&C.office26||C.floor12===17&&C.vip17)&&camera.isPerspectiveCamera?C.scene.worldToLocal(camera.position.clone()):null;
  // The plain copies are for the low-power mode only; zooming never swaps an object for one.
  const z24=0,far=false,mm=span/Math.max(innerHeight,650)
  const eye=camera.getWorldDirection(new V()).negate()
  const distant199=(C.ground199||!!C.section12?.schedule20)&&span>36,plan199=distant199&&eye.y>.99995
  let faces=0
  for(let {mesh,g,indices,ranges} of detail){
   let cursor=0,dst=GPU26.pad(g.index.array)/* 임시 칸에 모아 달라진 데만 올림 */
   for(let a of ranges){
    if(C.floor12===17&&camera.isPerspectiveCamera&&C.vip17?.hiddenCore(a,camera))continue;
    if(C.deck25&&camera.isPerspectiveCamera){
     const cx=camera.position.x-260,cy=18-camera.position.z
     // Interior eye. The rows of enclosed lift cores form an opaque occluder behind these rooms.
     if(a.r<8&&((cx<9&&cy>65.6&&a.x>13)||(cx>18.45&&cx<23.9&&cy>62.66&&cy<63.79&&a.x>26)||(cx<24&&cy<63.8&&a.x-a.r>32)||(cx>56&&cy<63.8&&a.x+a.r<48)))continue
     // Retain small objects inside the frustum.
    }
    if(!C.groups[a.layer].visible||a.dark&&C.night<.15)continue
    // mm = one CSS pixel, two dots of the phone screen. Only pieces under a dot are left out.
    // Preserve even sub-pixel parts.
    s.center.set(a.x,a.y,a.z);s.radius=a.r
    if(!inv.intersectsSphere(s)){
     // The shader presses the walls in front down by up to 2.4 m. Look for the wall top there too,
     // or its dark cap goes missing while it is still on screen.
     if(!(a.fvw>.5&&a.fvw<20.5))continue
     s.center.y-=2.37;if(!inv.intersectsSphere(s))continue
    }
    let f=a.far!==undefined&&a.key24<z24,l=f?a.fL:a.L,i=f?a.far:a.start
    // Upper floor perspective views. A closed, opaque box outside the near plane
    // cannot show its back faces. Dynamic, clipped or open surfaces keep both.
    if(eye15&&!f&&a.closed&&inv.planes[5].distanceToPoint(s.center)>s.radius+.001){
     const N=g.attributes.normal.array,P=g.attributes.position.array;
     for(let j=i;j<i+36;j+=6){
      const k=indices[j]*3;
      if((eye15.x-P[k])*N[k]+(eye15.y-P[k+1])*N[k+1]+(eye15.z-P[k+2])*N[k+2]<-.0001)continue;
      for(let b=0;b<6;b++)dst[cursor++]=indices[j+b]
     }
     continue
    }
    if(!f&&a.closed&&(far||span>=13||C.deck25&&camera.isOrthographicCamera)){
     const N=g.attributes.normal.array
     for(let j=i;j<i+36;j+=12){
      const k=indices[j]*3
      if(distant199&&Math.abs(N[k+1])<.001&&(Math.abs(eye.x*N[k]+eye.z*N[k+2])*a.len)<mm*.23)continue
      const start=j+(eye.x*N[k]+eye.y*N[k+1]+eye.z*N[k+2]<0?6:0)
      for(let b=0;b<6;b++)dst[cursor++]=indices[start+b]
     }
     continue
    }
    if(distant199&&a.small&&!a.flora&&!a.closed&&l>12&&a.len<mm*48){
     const p=g.attributes.position.array
     for(let k=i;k<i+l;k+=3){
      const u=indices[k]*3,v=indices[k+1]*3,h=indices[k+2]*3
      const x=p[v]-p[u],y=p[v+1]-p[u+1],z=p[v+2]-p[u+2]
      const X=p[h]-p[u],Y=p[h+1]-p[u+1],Z=p[h+2]-p[u+2]
      const area=(y*Z-z*Y)*eye.x+(z*X-x*Z)*eye.y+(x*Y-y*X)*eye.z
      if(Math.abs(area)<mm*mm*.28)continue
      dst[cursor++]=indices[k];dst[cursor++]=indices[k+1];dst[cursor++]=indices[k+2]
     }
     continue
    }
    dst.set(indices.subarray(i,i+l),cursor);cursor+=l
   }
   // Keep the people budget identical even when the visibility test
   // eliminates geometry from the site batch.
   const originalFaces22=cursor/3
   if(C.floor12===2&&camera.isOrthographicCamera&&cursor>0&&!exterior&&C.slab22){
    // Keep the authored order and test the full bounds, including the near
    // clipping plane. Upper wall vertices may move when a section opens.
    const P=g.attributes.position.array
    const view=C.slab22,dx=eye.x/eye.y,dz=eye.z/eye.y,margin=.02+1.5*mm/Math.max(.1,eye.y)
    const h=C.slabY22
    const near=inv.planes[5],sn=near.normal
    let doFloor=eye.y>.22&&C.slabMesh22.material.depthWrite
    for(let o=C.slabMesh22;o&&o!==C.scene;o=o.parent)doFloor=doFloor&&o.visible
    let L=Infinity,D=Infinity,U=-Infinity,F=-Infinity
    if(doFloor){
     // Viewport footprint at the actual slab height. Clip the coverage
     // query first; an off-screen shaft cannot reveal a hidden entrance.
     const M=mat.elements,det=M[0]*M[9]-M[1]*M[8]
     for(const u of [-1,1])for(const v of [-1,1]){
      const X=u-M[12]-h*M[4],Y=v-M[13]-h*M[5]
      const x=(X*M[9]-Y*M[8])/det,z=(Y*M[0]-X*M[1])/det
      L=Math.min(L,x);D=Math.min(D,z);U=Math.max(U,x);F=Math.max(F,z)
     }
    }
    let k=0
    for(let j=0;j<cursor;j+=3){
     const a=dst[j],b=dst[j+1],c=dst[j+2]
     const i=3*a,l=3*b,r=3*c
     const u=P[i+1],v=P[l+1],w=P[r+1]
     if(doFloor&&Math.max(u,v,w)<h-.02){
       const x0=P[i]+(h-u)*dx,x1=P[l]+(h-v)*dx,x2=P[r]+(h-w)*dx
       const z0=P[i+2]+(h-u)*dz,z1=P[l+2]+(h-v)*dz,z2=P[r+2]+(h-w)*dz
       const xL=Math.max(L,Math.min(x0,x1,x2)),xU=Math.min(U,Math.max(x0,x1,x2))
       const zD=Math.max(D,Math.min(z0,z1,z2)),zF=Math.min(F,Math.max(z0,z1,z2))
       if(xL>xU||zD>zF)continue
       if((sn.x>0?xL:xU)*sn.x+(sn.z>0?zD:zF)*sn.z+h*sn.y+near.constant>margin&&
          view(xL,zD,xU,zF,margin))continue
     }
     dst[k++]=a;dst[k++]=b;dst[k++]=c
    }
    cursor=k
   }
   mesh.visible=cursor>0;g.setDrawRange(0,cursor);if(cursor)GPU26.diff(g.index,dst,cursor);faces+=originalFaces22
  }
  for(const a of C.chairBatches){
   let mesh=a.mesh,k=0,fm=a.farMesh,q=0
   if(!fm)mesh.geometry=far?a.far:a.near
   a.list.forEach((j,n)=>{s.center.copy(j.position);s.center.y+=.55;s.radius=1.24;if(!inv.intersectsSphere(s))return
    if(fm&&a.key[n]<z24)fm.setMatrixAt(q++,j.matrix);else mesh.setMatrixAt(k++,j.matrix)})
   mesh.count=k;mesh.visible=!!k;mesh.instanceMatrix.needsUpdate=true
   if(fm){fm.count=q;fm.visible=!!q;fm.instanceMatrix.needsUpdate=true}
   const tri=g=>(g.index?.count||g.attributes.position.count)/3
   if(a.parent.visible)faces+=k*tri(mesh.geometry)+(fm?q*tri(fm.geometry):0)
  }
  C.peopleLimit=Math.max(0,44500-faces)
 }
 C.free=()=>{
  for(let s of C.screens){if(s.video){s.video.onerror=s.video.onloadedmetadata=null;s.video.pause();s.video.removeAttribute('src');s.video.load()}}
  for(const s of C.screens){s.texture?.dispose();s.card?.dispose()}
  if(C.warmFilm){C.warmFilm.v.removeAttribute('src');C.warmFilm.v.load()}
  C.nav?.dispose()
  let seen=new Set()
  C.scene.traverse(o=>{if(o.geometry)seen.add(o.geometry);if(o.isInstancedMesh)o.dispose()
   for(let m of [].concat(o.material||[])){seen.add(m);if(m.map)seen.add(m.map);if(m.alphaMap)seen.add(m.alphaMap)}
  })
  for(let a of C.chairBatches){seen.add(a.far);seen.add(a.near)}
  for(let item of seen)item.dispose()
  // r147's per-scene light list survives renderLists.dispose(). While viewing
  // a basement, S does not render again. Break the retired light -> room path.
  const lamps=[]
  C.scene.traverse(o=>{if(o.isLight)lamps.push(o)})
  for(const light of lamps){
   let p=light.target?.parent
   while(p&&p!==C.scene)p=p.parent
   if(p)light.target.removeFromParent()
   light.removeFromParent()
  }
  C.releasePages26?.()
  C.scene.removeFromParent()
 }
 return C
}

;
// Screen files are packed at build time. A missing file never causes a network request.
function screen11(C,id,x,y,h,w,H,face,r=0){
 const isEast=face==='E',a=face11[face]||0,n=r?36:1,g=new T.PlaneGeometry(w,H,n,1),p=g.attributes.position
 if(r)for(let i=0;i<p.count;i++)p.setZ(i,r-Math.sqrt(r*r-p.getX(i)**2))
 const m=new T.MeshBasicMaterial({color:linear11('#101522'),side:T.DoubleSide})
 const o=new T.Mesh(g,m);o.rotation.y=a;o.position.set(x,h,-y);C.add(o,true)
 const glow=new T.SpotLight(0xffd8a5,0,14,Math.PI/3,.7,1)
 glow.position.set(x+.06*Math.sin(a),h,-y+.06*Math.cos(a));glow.target.position.set(x+10*Math.sin(a),h-2,-y+10*Math.cos(a))
 C.add(glow,true);C.add(glow.target,true)
 const from=[null,[46.3,24.7,5.95],[40,50,4.85],[40,50,11.35],[55,15,14.35]][id]
 let A=new V(from[0],from[2],-from[1]),B=new V(x,h,-y)
 let cone=new T.Mesh(new T.CylinderGeometry(.04,H*.49,A.distanceTo(B),16,1,true),new T.MeshBasicMaterial({color:0xaabcd1,transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,side:T.FrontSide}))
 cone.position.lerpVectors(A,B,.5);cone.quaternion.setFromUnitVectors(new V(0,1,0),A.clone().sub(B).normalize())
 C.add(cone,true);cone.visible=false
 const s=board12(C,'S-HALL'+id,x,y,h,w,H,face,o)
 Object.assign(s,{id,glow,cone,from})
 return o
}
const reelImages=new Map(),reelURL=new Map()
function still12(k){
 if(!k)return
 const p=reel12.posters[k]||k
 const name=[k+'_end.jpg',p+'.jpg',p+'.png',p+'_poster.jpg'].find(n=>cinemaAssets[n])
 if(!name)return
 // A file: image may decode successfully but still taint both the canvas
 // and every dependent WebGL texture. Never cache a file: response here.
 if(typeof offline18!=='undefined'&&offline18&&!cinemaAssets[name].startsWith('data:')){
  const key=cinemaAssets[name].split('/').at(-1).replace('.webp','')
  Loader18.load('still-'+key).then(()=>{dirty=true}).catch(e=>R6Health.failure(e))
  return
 }
 if(!reelImages.has(name)){
  const img=new Image();img.src=cinemaAssets[name];reelImages.set(name,img)
  img.onload=()=>{dirty=true}
 }
 return reelImages.get(name)
}
function filmURL(name){
 if(!reelURL.has(name)){
  const data=cinemaAssets[name+'.mp4']
  if(!data)return
  if(!offline18)return data
  if(!videoCache18[name]){
   if(!asked18.has(name)){
    asked18.add(name)
    Loader18.load('clip-'+name).then(()=>{dirty=true}).catch(()=>{asked18.delete(name)})
   }
   return ''
  }
  const a=atob(videoCache18[name]),b=new Uint8Array(a.length)
  delete videoCache18[name]
  for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i)
  reelURL.set(name,URL.createObjectURL(new Blob([b],{type:'video/mp4'})))
 }
 return reelURL.get(name)
}
function player12(){
 const v=document.createElement('video')
 v.defaultMuted=true;v.muted=true;v.playsInline=true;v.preload='metadata';v.disablePictureInPicture=true
 return v
}
function board12(C,name,x,y,h,w,H,face,o){
 const yard=name==='S-OUT',hall=name.startsWith('S-HALL'),portrait=H>w
 const ctx=(width,height,read=false)=>{
  const cv=document.createElement('canvas');cv.width=width;cv.height=height
  return cv.getContext('2d',{willReadFrequently:read})
 }
 const paper=ctx(portrait?456:yard?1536:name==='S-LOBBY1'&&w>5?1200:1024,portrait?810:yard?686:name==='S-LOBBY1'&&w>5?675:hall?Math.round(1024*H/w):576)
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(paper.canvas),toneMapped:false,side:T.DoubleSide})
 mat.map.encoding=T.sRGBEncoding
 if(!o)o=C.plane(x,y,h,w,H,face,mat)
 else o.material=mat
 o.name=name;o.userData.live11=true
 // 모든 화면 공통(광수 12/24 "스크린이 각도에 따라 안 보인다"): 앞면에만 영상, 뒤에서 보면 꽉 찬 짙은 판. 자리·층·자르는 높이가 늘 화면과 같음.
 mat.side=T.FrontSide
 const rear=new T.Mesh(o.geometry,new T.MeshBasicMaterial({color:new T.Color('#2c3036').convertSRGBToLinear(),side:T.BackSide,toneMapped:false}))
 rear.name=name+' · 뒷면';rear.userData.live11=true
 // 화면의 자식으로 달면, 뒤에서 볼 때 앞판을 빼면서(안 보이는 면 빼기) 뒤판까지 같이 사라짐(12/25) → 옆에 나란히 두고 자리만 따라감.
 const rearBy=new T.Matrix4().makeTranslation(0,0,-.002),beside=()=>{if(o.parent&&rear.parent!==o.parent)o.parent.add(rear)}
 rear.updateMatrix=function(){if(o.matrixAutoUpdate)o.updateMatrix();this.matrix.multiplyMatrices(o.matrix,rearBy);this.matrixWorldNeedsUpdate=true}
 o.addEventListener('added',beside);o.addEventListener('removed',()=>rear.removeFromParent());beside()
 rear.onBeforeRender=()=>{const q=mat.clippingPlanes;if(rear.material.clippingPlanes!==q){rear.material.clippingPlanes=q;rear.material.needsUpdate=true}}
 const s={x,y,h,w,H,name,o,m:mat,yard,hall,ctx:ctx(16,9,true),paper,card:mat.map,visible:false,mode:'still',last:-10,failed:new Set(),dim:.4}
 if(yard){
  s.glow=new T.PointLight(0xffd8a5,0,29,2);s.glow.position.set(40,23,-14);C.add(s.glow,true)
 }
 C.screens.push(s)
 if(hall)s.id=Number(name.slice(-1));s.first=slot12(s,0,12*60)
 let image=still12(s.first.file)
 if(image)C.pending.push(image.decode().catch(()=>{}))
 return s
}
function time12(t){
 const external=window.SIM?.now?.()
 return window.CINEMA?.minutes??(external!==undefined&&external!==720?external:[720,1050,1260][Math.max(0,day)]+t/60)
}
function slot12(s,t,min){
 const break38=globalThis.Audit38?.showSlot?.(s,min);if(break38)return break38
 const n=s.name,night=min>=1020&&min<1320,sec=(min*60+86400)%86400,ok=file=>!!cinemaAssets[file+'.mp4']
 if(s.hall&&globalThis.Day33?.night362)return Day33.night362.screen.projector(s.id)
 if(s.hall)return {file:'hall'+s.id,play:true,pos:sec%8}
 if(min<600||min>=1320)return {file:'off'}
 let dur=8,movie=true,list
 if(s.yard){
  if(night)/* 눈 내리는 거리 영상은 겨울에만 */list=reel12.night.map(k=>k==='ad_winter_1'&&window.ANS_SEASON!=='겨울'?'ad_summer_1':k).filter(k=>ok(k)||['schedule','performance'].includes(k))
  else {movie=false;list=reel12.day;dur=10}
 }else if(n==='S-CAFE4')list=reel12.cafe
 else if(n==='S-LOBBY1'){
  let i=Math.floor(sec/28)%reel12.square.length,p=sec%28,k=reel12.square[i]
  return p<20?{file:'시각1',next:k}:{file:k,play:true,pos:p-20}
 }else{
  movie=false;dur=6
  list=n.startsWith('S-B1')?reel12.gate:n==='S-LOBBY7'?['시각2','hall4']:['menu','upcoming_0'+({5:2,6:6,7:7}[n.slice(-1)]||1)]
 }
 const i=(Math.floor(sec/dur)+(n==='S-B1-2'?4:0))%list.length,k=list[i],pos=sec%dur
 return {file:k,pos,play:movie,next:list[(i+1)%list.length],fade:movie?0:Math.max(0,pos-dur+1),last:k==='performance'&&min>=1315}
}
function paint12(s,q){
 const {paper:g,card}=s,w=g.canvas.width,h=g.canvas.height,off=q.file==='off',img=still12(q.file)
 let stamp=q.file+' '+Math.round((q.fade||0)*24)+' '+(img?.naturalWidth||0)
 if(stamp===s.frame)return
 s.frame=stamp
 function paint(im,k){
  g.fillStyle=off?'#000':'#1F2A44';g.fillRect(0,0,w,h)
  if(!im?.naturalWidth)return
  const iw=im.naturalWidth,ih=im.naturalHeight,f=((s.yard||s.hall)&&iw>ih?Math.max:Math.min)(w/iw,h/ih) // 관 스크린은 그림 비율 그대로 두고 넘치는 위아래만 자름(전에는 16:9 그림을 2.39:1로 잡아 늘림)
  if((s.yard||s.hall||s.name==='S-LOBBY1')&&iw<ih){ // 세로 포스터는 양옆을 같은 그림으로 옅게 채움(로비 전광판도 12/25)
   g.save();g.globalAlpha*=s.yard?.22:.38;let r=w/iw;g.drawImage(im,0,(h-ih*r)/2,w,ih*r);g.restore()
   if(s.yard&&(k==='upcoming_02'||k==='upcoming_07')){
    g.textAlign='center';g.font='600 38px Pretendard';g.fillStyle='#F4F1EA';g.fillText(k==='upcoming_02'?'8월 19일 개봉':'10월 14일 개봉',w*.19,h*.52)
   }
  }
  g.drawImage(im,(w-iw*f)/2,(h-ih*f)/2,iw*f,ih*f)
 }
 paint(img,q.file)
 if(q.fade>0){g.globalAlpha=q.fade;paint(still12(q.next),q.next);g.globalAlpha=1}
 card.needsUpdate=true
}
function overlay12(s,q){
 const k=q.file
 let cue=reel12.overlay.find(a=>a.file===k)
 if(!s.hall&&q.play&&reel12.titles[k])cue={text:reel12.titles[k],pos:'left',size:39,t0:5,t1:8}
 if(!cue||!q.play||q.pos<cue.t0||q.pos>=cue.t1){if(s.overlay)s.overlay.visible=false;return}
 if(!s.overlay){
  const b=document.createElement('canvas');b.width=1024;b.height=576
  s.g=b.getContext('2d',{willReadFrequently:true})
  const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(b),side:s.hall||s.m.side===T.FrontSide?T.FrontSide:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false})
  m.map.encoding=T.sRGBEncoding
  let o=s.overlay=new T.Mesh(s.o.geometry,m);o.position.copy(s.o.position);o.quaternion.copy(s.o.quaternion);o.scale.copy(s.o.scale)
  o.position.add(new V(0,0,.012).applyQuaternion(o.quaternion));if(s.yard)o.position.z=s.o.position.z-.014
  o.renderOrder=6;s.o.parent.add(o)
 }
 s.overlay.visible=true;s.overlay.material.opacity=Math.min(1,(q.pos-cue.t0)/.8)
 const logo=cue.logo&&still12('로고_01_dark')
 const stamp=k+String(q.last)+String(logo?.naturalWidth)
 if(s.stamp===stamp)return
 s.stamp=stamp
 let g=s.g;g.clearRect(0,0,1024,576)
 g.fillStyle='#F4F1EA';g.shadowColor='#000';g.shadowBlur=6;g.shadowOffsetY=1
 g.textAlign=cue.pos;g.textBaseline='middle'
 let x=cue.pos==='right'?950:cue.pos==='center'?512:68,y=cue.logo?386:cue.pos==='center'?285:418
 if(logo?.naturalWidth)g.drawImage(logo,321,136,382,153)
 let lines=(q.last?'오늘 상영 끝':cue.text).split('\n')
 lines.forEach((v,i)=>{g.font='600 '+(i?25:cue.size)+'px Pretendard,sans-serif';g.fillStyle=i?'#B89B6A':'#F4F1EA';g.fillText(v,x,y+47*i)})
 if(cue.rating){
  g.shadowBlur=0;g.beginPath();g.fillStyle=cue.rating==='12'?'#F3C82D':'#358855';g.arc(927,420,29,0,Math.PI*2);g.fill()
  g.fillStyle=cue.rating==='12'?'#1F2A44':'#F4F1EA';g.font='700 23px Pretendard';g.textAlign='center';g.fillText(cue.rating,927,420)
 }
 s.overlay.material.map.needsUpdate=true
}
function play12(C,s,q,active){
 let k=q.file,v=s.video
 if(!active||s.failed.has(k)){if(v&&!v.paused)v.pause();return false}
 if(!filmURL(k))return false
 if(s.loaded!==k){
  s.loaded=k;s.decoded=null;v?.pause()
  if(C.warmFilm?.key===k){
   let warm=C.warmFilm;C.warmFilm=null
   if(v){v.removeAttribute('src');v.load()}
   v=warm.v
  }else {v=v||player12();v.src=filmURL(k)}
  s.video=v;v.loop=!!s.hall
  s.texture?.dispose();s.texture=new T.VideoTexture(v);s.texture.encoding=T.sRGBEncoding
  v.onerror=()=>s.failed.add(k)
  v.onloadedmetadata=()=>{if(s.loaded===k&&Number.isFinite(v.duration))v.currentTime=Math.min(q.pos||0,v.duration-.05)}
  if(v.readyState>=1)v.onloadedmetadata()
 }

 if(v.paused&&!v.ended&&!s.starting){
  s.starting=v.play().catch(e=>{if(e.name!=='AbortError')s.failed.add(k)}).finally(()=>{s.starting=null})
 }
 if(v.readyState<2||v.paused||v.seeking||!v.videoWidth)return false
 // Some WebViews report ready while the compositor still has a blank frame.
 // Hold the printed programme until the decoder actually hands us an image.
 if(noread46&&s.decoded!==k){if(!(v.currentTime>.05))return false;s.decoded=k;s.texture.needsUpdate=true}
 if(s.decoded!==k){
  s.ctx.drawImage(v,0,0,16,9)
  const px=s.ctx.getImageData(0,0,16,9).data
  let lit=0
  for(let i=0;i<px.length;i+=4)if(px[i]+px[i+1]+px[i+2]>30)lit++
  if(!lit)return false
  s.decoded=k;s.texture.needsUpdate=true
 }
 let r=(v.videoWidth/v.videoHeight)/(s.w/s.H)
 s.texture.repeat.set(Math.min(1,1/r),Math.min(1,r))
 s.texture.offset.set((1-s.texture.repeat.x)/2,(1-s.texture.repeat.y)/2)
 return true
}
function stopReels12(C){
 for(let s of C.screens){s.video?.pause();if(s.glow)s.glow.intensity=0;if(s.cone)s.cone.visible=false}
 C.warmFilm?.v.pause()
}
function oTilt12(s){return s.o.quaternion}
// 화면이 내는 빛의 색(16×9 평균). 그림을 되읽는 일은 그래픽이 밀린 일을 다 끝낼 때까지 화면 고리를 세움(1층, 12/27)
// → 멈춘 그림은 바뀔 때 한 번만, 영상은 0.2초 칸마다 한 번만 일꾼에게 시키고 다음 바퀴부터는 적어 둔 값을 씀. 새 값이 올 때까지(한두 장)는 앞 색 그대로
const lights46=new Map();let eye46,ask46=0;const wait46=new Map()
function sum46(ctx,im){ctx.drawImage(im,0,0,16,9);const p=ctx.getImageData(0,0,16,9).data;let r=0,g=0,b=0;for(let i=0;i<p.length;i+=4){r+=p[i];g+=p[i+1];b+=p[i+2]}return [r,g,b]}
const noread46=/[?&]light46=0(&|$)/.test(location.search)/* 시험(12/29): 되읽기를 전혀 안 하고 정해 둔 따뜻한 색을 씀 */
function light46(s,on){
 if(noread46)return s.light46??=[21600,18400,14400]
 const v=s.video,key=on?s.loaded+'/'+Math.round(v.currentTime*5):s.name+'/'+s.frame,had=lights46.get(key)
 if(had)return s.light46=had
 if(eye46===undefined){
  eye46=null
  try{if(typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
   const url=URL.createObjectURL(new Blob(["const c=new OffscreenCanvas(16,9).getContext('2d',{willReadFrequently:true}),f="+sum46+";onmessage=e=>{const [n,im]=e.data;let q=null;try{q=f(c,im)}catch{}im.close();postMessage([n,q])}"],{type:'text/javascript'}))
   eye46=new Worker(url);URL.revokeObjectURL(url)
   eye46.onmessage=({data:[n,q]})=>{const k=wait46.get(n);wait46.delete(n);if(k&&q){if(lights46.size>4000)lights46.clear();lights46.set(k.key,q);if((k.s.at46||0)<n){k.s.at46=n;k.s.light46=q}}}
   eye46.onerror=()=>{eye46=null;wait46.clear()}
  }}catch{eye46=null}
 }
 if(!eye46||!s.light46&&!on){const q=sum46(s.ctx,on?v:s.paper.canvas);lights46.set(key,q);return s.light46=q}
 let asked=false;for(const k of wait46.values())if(k.key===key)asked=true
 if(!asked&&wait46.size<3){const n=++ask46;wait46.set(n,{key,s});createImageBitmap(on?v:s.paper.canvas).then(im=>eye46?eye46.postMessage([n,im],[im]):im.close()).catch(()=>wait46.delete(n))}
 return s.light46
}
function project11(C,camera,center,t,stopped,active){
 const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const minutes=time12(t),eye=camera.getWorldDirection(new V()),waiting=[]
 C.scene.updateMatrixWorld(true)
 for(let s of C.screens){
  let {o}=s
  s.visible=active&&o.parent.visible&&o.visible&&f.intersectsObject(o)&&(s.h-Half(s)<(C.cutHeight??Infinity))
  s.q=s.evac199?{file:'off'}:slot12(s,t,minutes)
  if(s.visible&&s.q.play&&!stopped&&cinemaAssets[s.q.file+'.mp4']&&!s.failed.has(s.q.file)){
   s.area=s.w*s.H*Math.abs(eye.dot(new V(0,0,1).applyQuaternion(o.quaternion)))
   s.rank=s.yard?4:s.hall?3:s.name==='S-CAFE4'?2:1
   waiting.push(s)
  }
 }
 function Half(s){return s.H/2}
 const chosen=waiting.sort((a,b)=>b.rank-a.rank||b.w*b.H-a.w*a.H||(a.name<b.name?-1:1)).slice(0,C.lite?1:2)
 for(const s of C.screens)if(!chosen.includes(s)&&s.video&&!s.video.paused)s.video.pause()
 for(let s of C.screens){
  if(s.evac199){
   if(s.video&&!s.video.paused)s.video.pause()
   if(s.overlay)s.overlay.visible=false
   if(s.frame!=='emergency199'){
    const g=s.paper,w=g.canvas.width,h=g.canvas.height
    g.fillStyle='#0B0D12';g.fillRect(0,0,w,h)
    g.fillStyle='#FFFFFF';g.font='bold '+Math.round(.32*h)+'px Pretendard,sans-serif';g.textAlign='center';g.textBaseline='middle'
    g.fillText('출구',w*.5,h*.32)
    g.strokeStyle='#FFFFFF';g.lineWidth=.056*h;g.lineJoin='round';g.beginPath()
    g.moveTo(w*.5,h*.54);g.lineTo(w*.5,h*.88);g.lineTo(w*.39,h*.70);g.moveTo(w*.5,h*.88);g.lineTo(w*.61,h*.70);g.stroke()
    s.card.needsUpdate=true;s.m.map=s.card;s.m.color.setScalar(1);s.m.needsUpdate=true;s.frame='emergency199'
   }
   s.mode='exit';continue
  }
  const q=s.q,on=play12(C,s,q,chosen.includes(s))
  if(!s.visible){if(s.glow)s.glow.intensity=0;if(s.cone)s.cone.visible=false;continue}
  if(!on)paint12(s,q)
  const matMap=on?s.texture:s.card
  if(s.m.map!==matMap){s.m.map=matMap;s.m.needsUpdate=true}
  s.mode=on?'video':q.file==='off'?'off':'still'
  s.emission=q.file==='off'?0:s.yard?(minutes>=1020?.5:.15):1
  s.m.color.setScalar(s.emission===0?0:s.yard?.63+s.emission:s.nit199?s.nit199/600:.99)
  overlay12(s,q)
  if(!s.glow)continue
  const shining=!!s.emission&&(s.hall||minutes>=1020)
  if(s.cone)s.cone.visible=shining&&Math.abs(eye.dot(new V(0,0,1).applyQuaternion(oTilt12(s))))<.89&&C.mode==='1F'&&C.floor12===1
  if(s.hall){
   let step=Math.max(0,Math.min(.2,t-(s.tick||0)))*.35/4
   s.tick=t;s.dim=Math.min(.4,Math.max(.05,s.dim+(on?-step:step)));C.hallDim?.(s.id,globalThis.Day33?.night362?.screen.lamps(s.id,globalThis.Day33.minute)??s.dim)
  }
  if(!shining){s.glow.intensity=0;continue}
  if(t>=s.last&&t-s.last<.2)continue
  s.last=t
  const got=light46(s,on);if(!got)continue
  const [r,g,b]=got;let d=255*144,l=(r*.2126+g*.7152+b*.0722)/d
  s.glow.color.setRGB(r/d,g/d,b/d);s.glow.intensity=s.hall?.6+l*1.4:.4+.5*l
  if(s.cone)s.cone.material.color.copy(s.glow.color).addScalar(.15)
 }
}

;
function buildEntry(C,street=false){
 const {box,wall,cyl,bar,glow,door,light,ao,art,sphere}=C
 C.layer('entry')
 const clear=C.ground199||street /* 밖에서 볼 때도 맑은 유리 + 안은 지금 1층 모형(packs/inside-1F, 12/25) */
 const bronze='#8c6a43',buff='#cbab74',dark='#6e5233',ash='#392d28',lit=glow('#ffd8a5',1.25)
 const warm=[],night=[],shade=[],pads=[]
 const m=new T.MeshStandardMaterial({color:linear11('#e8c58f'),emissive:linear11('#f2c27e'),emissiveIntensity:.15,roughness:.32})
 const granite='#8a8378' /* 정문 앞 돌바닥: 새까만 네모로 보이던 것(12/27) → 따뜻한 회색 돌 */
 box(40,-15.25,-.22,20,6.5,.22,granite)
 box(40,-19.75,-.26,20,2.5,.11,'#6f6a61')
 box(40,-18.48,-.15,20,.18,.153,'#827b72')
 for(let i=-9;i<10;i++)box(40+i,-15.25,.001,.012,6.45,.003,'#5f5a52')
 for(let i=0;i<8;i++)box(40,-12.25-i*.8,.001,19.96,.012,.002,'#5f5a52')
 const L=35,R=45
 if(!clear){
 function slab(x,y,u,v){
  box((x+u)/2,(y+v)/2,-.25,u-x,v-y,.25,'#d8c7a8')
  for(let i=36;i<45;i++)if(i>x&&i<u)box(i,(y+v)/2,.001,.009,v-y,.003,'#af9779')
  for(let j=-7;j<5;j++)if(j>=Math.max(y,-7)&&j<=v)box((x+u)/2,j,.002,u-x,.01,.002,'#af9779')
 }
 slab(L,-12,R,4)
 box(40,-2,.004,.05,12,.005,'#b89b6a')
 for(let x of [35.05,44.95]){
  wall(x,-12,x,-8,0,3.45,'#5a3b26',.16)
  for(let j=0;j<22;j++)box(x+(x<40?.097:-.097),-8.1-j*.17,.08,.025,.014,3.26,'#2c1b18')
  for(let y of [-6.5,-3.5,-.5]){
   box(x,y,0,.1,2.98,2.82,'#B6A994')
   box(x+(x<40?.064:-.064),y,.12,.08,2.79,2.61,C.glass('#D6CBB6',.55))
   for(let yy of [y-1.41,y+1.41])box(x,yy,0,.28,.055,2.95,bronze)
   let o=box(x+(x<40?.135:-.135),y,0,.04,2.76,2.85,'#4d4941')
   shade.push(o);o.userData.darkOnly=true
  }
  C.obstacle(x,-2,.24,12)
  // Keep the last shopfront return at its surveyed y = 1.6.
  const side=x<40?1:-1
  // Continuous entry reveal, including the skirting and architrave.
  box(x,2.7,0,.32,3.50,3.60,'#D8CBB4')
  box(x,2.7,.01,.326,3.50,.08,bronze)
  box(x,2.7,2.84,.326,3.50,.28,'#C3AC88')
  cyl(x,4.409,0,.126,3.6,'#D8CBB4',18)
  box(x,-3.525,2.84,.32,8.95,.28,'#c3ac88')
  box(x,-3.525,.01,.32,8.95,.08,bronze)
  box(x+side*.002,2.7,3.60,.10,3.5,1.40,'#d8cbb4')

 }
 }else{
  // 밖에서 볼 때 방풍실 안(벽·깔개·안쪽 문)은 실내 불빛으로 구운 1층 모형이 맡음(12/25)
  if(!street)for(const x of [35.05,44.95]){
    wall(x,-12,x,-8,0,3.40,'#5B4636',.16)
    for(let j=0;j<22;j++)box(x+(x<40?.097:-.097),-8.1-j*.17,.08,.025,.014,3.26,'#332619')
  }
  box(40,-10,-.21,10,4,.21,'#E8E3DA')
 }
 

 // Original showrooms remain visible on either side of the 10 m entrance.
 for(let x of [35.30,44.70]){
  box(x,-11.99,0,.6,.28,4.58,bronze)
  for(let side of [-1,1])box(x+side*.284,-12.144,0,.021,.022,4.58,buff)
 }
 box(40,-11.93,3.53,8.8,.14,1.07,ash)
 box(40,-11.93,4.60,10,.14,1.4,'#D8CBB4')
 box(40,-11.935,3.5,8.8,.12,.5,ash)
 box(40,-11.91,2.95,8.8,.12,.55,ash)
 for(let x of [37.69,42.31])box(x,-11.982,0,.36,.14,3.52,ash)
 if(!street)box(40,-9.98,.008,9.4,2.5,.011,'#3b3733')
 if(!street)for(let j=0;j<32;j++)box(40,-11.2+j*.077,.019,9.4,.012,.006,'#524940')
 for(let [id,x] of [['D2',36.6],['D3',43.4]]){
  door(id,x,-12,0,1.8,'S','auto',C.ground199)
  box(x,-11.995,2.6,1.86,.24,.34,bronze)
  for(let k of [-1,1])C.text(k<0?'◀':'▶',x+k*.45,-12.066,1.55,.13,.12,'S','#f5ebcd',null)
 }
 if(!street)for(let [j,x] of [37.5,40,42.5].entries()){
  door('D4'+j,x,-8,0,2,'S','auto',C.ground199)
  for(let d of [-1.14,1.14])box(x+d,-8,0,.21,.09,2.6,'#63513d')
 }
 if(!street)for(let x of [35.62,44.38])box(x,-8,0,1.18,.09,2.6,(clear?C.glass('#F4F3EE',.085):C.glass('#bed1d7',.35)))
 if(!street)box(40,-8,2.6,9.6,.23,.8,'#4a3322')
 if(!street)art('로고_01_dark.png',40,-8.128,3,1.6,.64,'S')
 for(let [x,y] of [[36.6,-11.73],[43.4,-11.73],...(street?[]:[[37.5,-7.79],[40,-7.79],[42.5,-7.79]])]){
  box(x,y,2.67,1.9,.25,.3,dark);box(x,y,2.659,1.79,.13,.012,'#241f1e')
  for(let j=-1;j<=1;j++)box(x,y+j*.043,2.65,1.72,.014,.015,buff)
  box(x,y,0,1.79,.012,2.64,C.mtl('#ffb070',.04))
 }
 C.obstacle(40,-12,4.2,4.2)
 cyl(40,-12,3,2.1,.5,ash,48)
 for(let z of [.018,2.98,3.44])cyl(40,-12,z,2.108,.037,buff,56)
 // 윗판(12/27 장부 39): 둘레 금속띠 · 방사형 이음선 12 · 안쪽 고리 · 축 덮개. 1층 보기는 floor-1F 의 1910-entrance 가 같은 치수로
 cyl(40,-12,3.5,2.1,.006,'#a5814f',48);cyl(40,-12,3.506,1.95,.007,ash,48);cyl(40,-12,3.513,.55,.006,'#a5814f',24);cyl(40,-12,3.519,.50,.007,ash,24)
 for(let i=0;i<12;i++){const u=Math.PI*2*(i+.5)/12;box(40+1.25*Math.cos(u),-12+1.25*Math.sin(u),3.513,1.4,.034,.006,'#17100d',u)}
 cyl(40,-12,3.526,.22,.055,bronze,16);cyl(40,-12,3.581,.1,.03,buff,12)
 cyl(40,-12,0,.077,3,bronze,16)
 let rotating=[],revolving=new T.Group()
 revolving.position.set(40,0,12)
 const push=(o)=>{o.userData.articulated=true;rotating.push({o,x:o.position.x-40,z:o.position.z-12,a:o.rotation.y})}
 for(let j=0;j<4;j++){
  let a=j*Math.PI/2
  push(box(40+1.03*Math.cos(a),-12+1.03*Math.sin(a),0,2.06,.04,3,(clear?C.glass('#F4F3EE',.085):C.glass('#c7dce8',.32)),a))
  for(let h of [.048,1.25,2.92])push(box(40+1.03*Math.cos(a),-12+1.03*Math.sin(a),h,2.06,.055,.053,bronze,a))
  push(cyl(40+2.05*Math.cos(a),-12+2.05*Math.sin(a),0,.036,3,dark))
 }
 for(let s of [-1,1])for(let i=-5;i<=5;i++){
  let a=i*.13+(s<0?Math.PI:0)
  box(40+2.1*Math.cos(a),-12+2.1*Math.sin(a),0,.274,.02,3,(clear?C.glass('#F4F3EE',.085):C.glass('#c9dfdf',.26)),a+Math.PI/2)
 }
 C.hooks.push(dt=>{if(C.nav?.actors.some(p=>Math.hypot(p.x-40,p.y+12)<3.8)){let a=revolving.rotation.y+=dt*Math.PI/3;for(let {o,x,z,a:b} of rotating){o.position.x=40+x*Math.cos(a)+z*Math.sin(a);o.position.z=12-x*Math.sin(a)+z*Math.cos(a);o.rotation.y=a+b;o.updateMatrix();o.userData.rewrite?.()}}})
 // The logo follows the revolving cap. Its alpha is sampled from the supplied artwork.
 const img=new Image(), cap=new T.CylinderGeometry(2.113,2.113,.34,64,1,true,-.756,1.512)
 const mat=new T.MeshStandardMaterial({color:linear11('#8C6A43'),roughness:.4,metalness:.85,emissive:linear11('#FFC98A'),emissiveIntensity:.36,alphaTest:.38})
 const letters=new T.Mesh(cap,mat);letters.position.set(40,3.228,12);C.add(letters,true)
 C.pending.push(new Promise((resolve,reject)=>{
  img.onload=()=>{
   let b=document.createElement('canvas');b.width=1536;b.height=164;let ctx=b.getContext('2d',{willReadFrequently:true})
   // Artwork has generous margins. Preserve the letter aspect, including the foil apostrophe.
   ctx.drawImage(img,img.width*.089,img.height*.395,img.width*.823,img.height*.21,0,0,b.width,b.height)
   let map=ctx.getImageData(0,0,b.width,b.height)
   for(let i=0;i<map.data.length;i+=4){
    let a=Math.max(0,Math.min(255,(232-map.data[i+2])*2.4))
    map.data[i]=map.data[i+1]=map.data[i+2]=a
   }
   ctx.putImageData(map,0,0);mat.alphaMap=new T.CanvasTexture(b);mat.alphaMap.anisotropy=4;mat.needsUpdate=true;resolve()
  }
  img.onerror=reject;img.src=cinemaAssets['logo_1.jpg']
 }))
 for(let x of [36.6,43.4]){
  cyl(x,-12.15,4.412,.096,.042,lit)
  light(x,-12.29,.01,2.46,2.06,'#FFC98A',.37)
 }
 C.stats.entryLogo='logo_1.jpg'
 C.entryNight=n=>{C.night=n;mat.emissiveIntensity=.36+.35*n}
 C.entryNight(0)
 C.heating={vestibule:true,plaza:true}
 C.layer('entryLid')
 box(40,-10,3.4,9.62,4,.12,'#e6ded2');if(!clear)box(40,-2,5,10,12,.18,'#ded5c6')
 for(let i=-3;i<=3;i+=2)for(let y of (clear?[-10]:[-10,-6,-3,0,3]))if(y!==3||Math.abs(i)===1)cyl(40+i,y,y===-10?3.37:4.97,.083,.05,lit)
}

;
// Reuse the radial light-map's middle column along a linear fixture. The
// warm and dark strips stay in the existing pool batch, even around corners.
function cinemaStrip12(C,x,y,u,v,h,width,color,opacity){
 const o=C.light((x+u)/2,(y+v)/2,h,Math.hypot(u-x,v-y),width,color,opacity)
 const g=o.geometry=o.geometry.clone(),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,.5)
 o.rotation.set(-Math.PI/2,Math.atan2(v-y,u-x),0,'YXZ')
 return o
}
// Cinema plan coordinates. Each slab ends at a change of finish, including
// the 1 m setback to the west of the ticket machines and the two stairwells.
function passages(C,upperOnly=false){
 const {THREE:T,layer,box,wall,cyl,bar,door,light,ao,text,art,glow}=C
 const gold='#b89b6a',wood='#5a3b26',bronze='#8c6a43',navy='#1f2a44',fabric='#2b2e3a',edge=glow('#ffc98a',.6)
 let rng=1241
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
 layer('main')
 if(!upperOnly){
 // R19.3. Continuous backing independent of which stack of halls is on.
 // Preserve lift shafts and the rounded escalator opening.
 const liner193=shape11(C,PLAN.boundary,[[27.5,36,7.6,10.2]],-.077,0,'#363133')
 const bores193=lifts18.survey('1F').shafts.map(({bay:[x,z,u,v]})=>[x-260,z-18,u-260,v-18])
 lifts18.cut(T,liner193.geometry,bores193)
 const arc=PLAN.boundary.slice(0,81),west=40-20*Math.sqrt(.99)
 const body=[[west,13],...arc.filter(([x,y])=>y<13),[80-west,13],[50,13],[50,11],[36.8,11],[36.8,12],[22.5,12],[22.5,13]]
 shape11(C,[[35,4],[45,4],[45,PLAN.arc(45)],...arc.filter(([x])=>x>35&&x<45).reverse(),[35,PLAN.arc(35)]],[],0,.25,'#d9c7a7')
 const ground18=shape11(C,body,[[27.5,36,7.6,10.2]],0,.36,'#d9c7a7')
 for(let i=1;i<arc.length;i++){
  let [x,y]=arc[i-1],[u,v]=arc[i],a=Math.atan2(v-y,u-x),l=Math.hypot(u-x,v-y)
  if(x>53.9&&x<58.5)continue
  if((x+u)/2>35&&(x+u)/2<45)continue
  box((x+u)/2,(y+v)/2,0,l+.01,.105,.48,'#f1ebdf',a)
  box((x+u)/2,(y+v)/2,.47,l+.005,.13,.035,gold,a)
 }
 function seam(x,y,u,v){
  if(x>u||y>v)return
  box((x+u)/2,(y+v)/2,.001,Math.hypot(u-x,v-y),.003,.002,'#bfae90',Math.atan2(v-y,u-x))
 }
 for(let x=21.4;x<60;x+=1.2){
  let y=PLAN.arc(x),top=x>50?13:x<36.8?12:11;if(y>=top)continue
  if(x>27.5&&x<36.22){seam(x,y,x,7.56);seam(x,10.24,x,top)}
  else if(x>54&&x<58.4){seam(x,y,x,9.8);seam(x,12.8,x,top)}else seam(x,y,x,top)
 }
 for(let y=4.4;y<13;y+=.6){
  let l=20*Math.sqrt(1-((14-y)/10)**2),x=40-l
  if(y>11){if(y<12)seam(x,y,36.8,y);seam(50,y,54,y);seam(58.4,y,40+l,y)}
  else{
   const finish=y>9.8?Math.min(54,40+l):40+l
   if(y>7.56&&y<10.24){seam(x,y,27.5,y);seam(36.22,y,finish,y)}else seam(x,y,finish,y)
   if(y>9.8)seam(58.4,y,40+l,y)
  }
 }
 }
 // Keep cuts open on EVERY storey, including the floor at +7.
 function carpet(x,r,y,t,h=0,alongY=true,left=true,right=true){
  let w=r-x,d=t-y,c=(x+r)/2,b=(t+y)/2
  box(c,b,h-.25,w,d,.25,navy)
  for(let k of [-1,1]){
   if(!(k<0?left:right))continue
   let ax=alongY?c+k*(w*.5-.4):c,ay=alongY?b:b+k*(d*.5-.4)
   box(ax,ay,h+.004,alongY?.04:w,alongY?d:.04,.006,gold)
  }
 }
 function passageLid(group,x,r,y,t,h){
  layer(group+'Lid')
  box((x+r)/2,(y+t)/2,h,r-x,t-y,.09,'#151b2e')
  let positions=[],colors=[]
  for(let i=0;i<6*(r-x)*(t-y);i++){
   let a=x+rand()*(r-x),b=-y-rand()*(t-y),k=.20+rand()*.50
   positions.push(a-.017,h-.012,b,a,h-.012,b-.027,a+.017,h-.012,b)
   for(let j=0;j<3;j++)colors.push(k,.76*k,.49*k)
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  C.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  layer(group)
 }
 // Recessed skirting and floor spill. Segment endpoints leave the thresholds free.
 function foot(x,y,u,v,h=0){
  const X=(x+u)/2,Y=(y+v)/2,w=Math.abs(u-x),d=Math.abs(v-y)
  box(X,Y,h+.008,w||.02,d||.02,.12,'#121318')
  box(X,Y,h+.075,w||.028,d||.028,.05,bronze)
  box(X,Y,h+.086,w||.032,d||.032,.028,edge)
  cinemaStrip12(C,x,y,u,v,h,1.2,'#ffc98a',.08)
  cinemaStrip12(C,x,y,u,v,h,.125,'#121318',.28)
  C.tally('corridorLightRuns')
 }
 function vertical(x,segments,h=0){for(let [y,t] of segments)foot(x,y,x,t,h)}
 if(!upperOnly){
 // The lower return is under the projection booth, not an enclosed hall.
 box(29.65,12.5,-.25,14.3,1,.25,'#5a5c60')
 box(41.4,12,-.25,9.2,2,.25,'#5a5c60')
 wall(22.5,12,22.5,13,0,3.5,fabric)
 passageLid('main',22.5,36.8,12,13,3.5);passageLid('main',36.8,46,11,13,3.5)
 layer('mainLid')
 for(let x=24.5;x<46;x+=5)box(x,12.5,3.47,.6,.35,.03,glow('#ffffff',.6))
 layer('main')
 for(let x=24.5;x<46;x+=5)light(x,12.5,0,6,1.45,'#ffffff',.08)
 carpet(46,50,13,36.4);carpet(22.5,50,36.4,38.5,0,false);carpet(46,50,38.5,40)
 carpet(42,44,38.5,42)
 for(const [x,r,y,t] of [[46,50,13,27.09],[46,47.59,27.09,28.37],[48.63,50,27.09,28.37],[46,50,28.37,36.4],[22.5,50,36.4,38.5],[46,50,38.5,40],[42,44,38.5,42]])passageLid('main',x,r,y,t,3.5)
 vertical(46.1,[[13.1,14.9],[16.9,32.5],[34.5,36.3]])
 vertical(49.9,[[25.4,36.4]])
 vertical(46.08,[[11.03,12.01],[38.52,39.89]])
 vertical(49.91,[[38.52,39.89]])
 foot(46.09,39.901,49.91,39.901)
 for(let x of [42.09,43.91])foot(x,38.53,x,41.97)
 foot(22.6,36.52,45.95,36.52)
 for(let [x,r] of [[22.55,25.12],[26.28,30.2],[31.8,36.8],[38.4,41.9],[44.1,44.48],[45.52,45.95]])foot(x,38.405,r,38.405)
 wall(46,38.5,46,40,0,3.5,fabric)
 wall(46,40,50,40,0,3.5,fabric)
 wall(50,38.5,50,40,0,3.5,fabric)
 // East side of R5 has walnut panelling towards the street. The structural
 // partition belongs to main (not low), so it also remains when viewing +7.
 // 12/24: 1층에는 이제 없는 벽. y 13~25.4는 3·4관 에스컬이 지나는 자리라 2층 화면에서도 뺌.
 wall(50,25.4,50,36.4,0,6,wood)
 box(49.921,30.9,0,.012,11,2.7,fabric)
 for(let i=11;i<=19;i++)box(49.912,13+i*1.2,0,.006,.02,2.7,'#121318')
 box(49.916,30.9,2.7,.022,11,.055,bronze)
 // Equipment room D18. Card access only, on the staff side of its return.
 box(25.75,40.25,-.27,6.5,3.5,.27,'#5a5c60')
 wall(22.5,38.5,25.2,38.5,0,3.5,fabric);wall(26.2,38.5,29,38.5,0,3.5,fabric)
 wall(22.5,38.5,22.5,42,0,3.5,wood)
 const service=door('D18',25.7,38.5,0,1,'S','staff')
 service.fireRated=true
 for(let leaf of service.leaves)for(let part of leaf.parts)part.m.material=C.mtl('#6b6e72')
 box(25.7,38.5,2.3,1.02,.14,1.2,fabric)
 box(25.035,38.409,1.08,.1,.046,.17,'#1e1f22')
 box(25.035,38.384,1.21,.065,.006,.012,glow('#2fbf5a'))
 layer('mainLid');box(25.75,40.25,3.5,6.5,3.5,.085,'#3a3c40')
 box(25.75,39.65,3.44,2.5,.24,.06,glow('#ffffff',.6));layer('main')
 for(let j=0;j<3;j++){
  ao(23.55+1.78*j,41.23,0,2.32,1.81,.61)
  box(23.55+1.78*j,41.23,0,1.47,1.1,1.35,'#6b6e72')
  cyl(23.55+1.78*j,41.23,1.35,.38,.035,'#3a3c40',16)
  for(let s=0;s<5;s++)box(23.55+1.78*j,40.659,.54+s*.117,1.17,.041,.059,'#1e1f22')
 }
 box(21.4,35.5,-.32,2.2,45,.32,'#3c3a38')
 // Match the two staff/service floor rebates exactly. No coplanar faces.
 shape11(C,[[22.5,58],[46,58],[46,58.5],[47.95,58.5],[47.95,58],[50,58],
   [50,58.51],[49.2,58.51],[49.2,60],[22.5,60]],[],0,.32,'#3c3a38')
 box(21.4,61,-.32,2.2,6,.32,'#3c3a38')
 box(21.4,63.989,.001,2.2,.022,.004,bronze)
 box(20.31,61.675,.001,.02,4.606,.004,bronze)
 box(22.49,62.775,.001,.02,2.406,.004,bronze)
 door('D12',22.5,37.4,0,2,'E','fire').setOpen(1)
 // The 2.00 clear opening and two 68 mm jambs fit inside a 2.20 m
 // passage. Return the remaining 32 mm at each reveal into full walls.
 for(const [id,y,face] of [['D15',64,'S'],['D16',13,'N']]){
  door(id,21.4,y,0,2,face,'fire')
  for(const x of [20.316,22.484])box(x,y,0,.032,.18,2.375,fabric).userData.wall18=true
  box(21.4,y,2.375,2.2,.18,1.125,fabric).userData.wall18=true
 }
 // The outer courtyard curves away from both sides of the D15 exit.
 // Continuous returns end on the existing corridor walls, clear of D11b.
 wall(20.23,58,20.23,64.09,0,3.5,fabric)
 wall(22.57,60,22.57,64.09,0,3.5,fabric)
 wall(20.23,13,20.23,14,0,3.5,fabric)
 box(20.206,13,0,.188,.18,3.5,fabric).userData.wall18=true
 for(let x of [28,40.8]){
  const y=36.625
  box(x,y,0,.68,.30,.83,wood);box(x,y,.82,.72,.32,.09,bronze)
  for(let k of [-1,1])cyl(x+.16*k,y,.91,.104,.013,'#121318')
  ao(x,y,0,1.23,.68,.47)
  C.obstacle(x,y,.72,.32);C.tally('bins')
 }
 art('시간표_01.png',46.117,18.8,1.73,1.15,.647,'E')
 }
 // Upper and lower rear passages have their own continuous clear strips.
 for(let h of (upperOnly?[7]:[0,7])){
  const key=h?'high':'low';layer(key)
  if(h){
   carpet(40,46,42,47,h);carpet(40,44.87,47,53,h);box(45.435,50,h-.25,1.13,6,.25,navy)/* 12/25: 3관 영사실 철계단 밑이 뚫려 1층까지 떨어지던 바닥 메움 */;carpet(40,46,53,58,h)
  }else carpet(40,46,42,58)
  for(const [y,t] of [[42,47],[53,58]])passageLid(key,40,46,y,t,h?9.6:2.9)
  wall(40,58,46,58,h,h?2.6:2.99,fabric)
  vertical(40.11,h?[[42.1,43.5],[45.5,54.5],[56.5,57.9]]:[[42,43],[45,55],[57,57.9]],h)
  vertical(45.89,[[42,46.96],[55,57.9]],h)
  foot(40,57.89,46,57.89,h)
  if(h){foot(40.1,42.1,40.9,42.1,h);foot(43.3,42.1,45.87,42.1,h)}
  else for(let x of [40.1,44.08])foot(x,42.1,x+1.82,42.1)
 }
 if(!upperOnly){layer('low');art('시간표_01.png',40.113,52.6,1.73,1.15,.647,'E')}
 layer('high')
 // Keep the lower threshold when the low group is hidden.
 if(!upperOnly)shape11(C,[[50,13],[60,13],[60,15],[50,15]],[],-.026,0,'#d9c7a7')
 carpet(46,50,31,40,7);passageLid('high',46,50,31,40,10)
 wall(40,42,40.9,42,7,2.6,fabric);wall(43.3,42,46,42,7,2.6,fabric)
 wall(46,31,46,37,7,3,wood);wall(46,39.4,46,40,7,3,wood)
 vertical(46.11,[[31,37],[39.4,40]],7);vertical(49.89,[[31,31.6],[33.6,35.2],[37.2,37.5]],7)
 
 foot(46.11,39.89,47.01,39.89,7);foot(48.99,39.89,49.96,39.89,7)
 bridges11(C)
 layer('main')
}


// 1층 로비 큰 전광판 8×4.5 m(광수 12/25, 전에는 12×8.4). 1층과, 2·3층에서 내려다보는 로비가 같이 씀 — 자리·크기는 여기 한 줄만 고침.
function lobbyBoard26(C){
 const M=C.media('S-LOBBY1',40,12.7,5.25,8,4.5,'S')
 M.nit199=600
 return M
}
window.lobbyBoard26=lobbyBoard26
// 19.10 | Cinema on Level 1. Coordinates in the local cinema datum (E,N).
// Shell/terrace, other sections, upper auditoria use their original builders.
function cinema199(C){
 const {THREE:T,box,cyl,wall,bar,door,art,text,glow,glass,light,ao,obstacle,layer}=C
 const ink='#D9DDE2',bg='#0B0D12',black='#1C1D21',coal='#23252A',fin='#8E949C',steel='#C0C4CA',velvet='#1F3A6B',white='#ECEBE6',epoxy='#9FA19E',arc=PLAN.arc
 const data=C.cine199={void:[[31.4,8.05],[31.4,11.11],[39.7,11.11],[39.7,8.05]],tills:[],seats:[],tables:[],waitTables:[],staff:[],alerts:[],zones:{},led:[]}
 const {cos,sin,sqrt,hypot,atan2,PI}=Math
 const polar=(x,y,a,l,q)=>[x+l*cos(a)-q*sin(a),y+l*sin(a)+q*cos(a)]
 const ring=[],strip=[],stars=[],line199=(arr,x,y,u,v,h,w=.045,d=.025)=>arr.push([x,y,u,v,h,w,d])
 const cut=(x,y,h,w,d,H,c,a=0)=>{let m=box(x,y,h,w,d,H,c,a);m.userData.wall18=true;return m}
 const lid=(l,r,y,t,h=3.5,c=black)=>{layer('mainLid');box((r+l)/2,(y+t)/2,h,r-l,t-y,.081,c);layer('main')}
 const bang=(str,x,y,h,w,H,f)=>{
  if(!str.endsWith('→'))return text(str,x,y,h,w,H,f,ink,bg)
  return C.label('cine-199:'+str,x,y,h,w,H,f,(g,W,V)=>{
   g.fillStyle=bg;g.fillRect(0,0,W,V)
   g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
   g.font='700 '+V*.76+'px Pretendard,sans-serif'
   const L=W-.99*V
   g.fillText(str.slice(0,-1).trim(),.5*L,.537*V,L-.12*V)
   g.beginPath()
   for(const [u,v] of [[.021,.43],[.523,.43],[.523,.215],[.891,.50],[.523,.785],[.523,.57],[.021,.57]])g.lineTo(L+u*V,v*V)
   g.closePath();g.fill()
  })
 }
 function beam(str,x,y,w,a=0,to=3.5,other){
  layer('sign199')
  box(x,y,2.40,w,.078,.35,bg,a)
  for(let k of [-1,1])cyl(...polar(x,y,a,w*k*.378,0),2.75,.012,to-2.75,fin,6)
  bang(str,...polar(x,y,a,0,-.041),2.575,w-.06,.295,a)
  if(other)bang(other,...polar(x,y,a,0,.041),2.575,w-.06,.295,a+PI)
  layer('main')
 }
 function portal(id,x,y,w,f,kind='staff',h=3.5,c=black){
  const escape=kind==='fire'&&id==='EX1912'
  const d=door(id,x,y,0,w,f,escape?'escape1910':kind),a=face11[f]||0
  if(escape){
   d.kind='fire';d.emergencyOnly=true
   // Swing-clear hinges: the fixed pin is 65 mm west of the leaf
   // centre plane and 134 mm beyond the clear opening. At 90 degrees
   // the moving leaf and push pad are entirely outside the 1.20 m path.
   const pinX=.065,pinY=.134
   d.swing1912=90
   for(const {k,parts} of d.leaves){
    const py=y+k*(w*.5+pinY)
    cut(x,y+k*(w*.5+.119),0,.102,.09,3,black,a)
    obstacle(x,y+k*(w*.5+.119),.09,.102)
    for(const z of [.20,1.16,2.03]){
     // The fixed saddle and pin stay on the jamb. Both straps move
     // with the leaf, including when pack11 batches the geometry.
     box(x-.054,py+k*.014,z,.032,.019,.108,fin,a)
     cyl(x-pinX,py,z-.007,.011,.122,steel,12)
     const strap=box(x,y,z+.019,.171,.01,.07,fin)
     const shoe=box(x,y,z+.009,.04,.018,.09,fin)
     strap.userData.door195=shoe.userData.door195=true
     strap.userData.hinge1912=shoe.userData.hinge1912=true
     parts.push({m:strap,l:-.0395,q:-.064},{m:shoe,l:.032,q:-.0505})
    }
   }
   d.setOpen=value=>{
    const t=d.open=Math.max(0,Math.min(1,value))
    for(const {k,parts} of d.leaves){
     const rot=-k*t*d.swing1912*PI/180,c=cos(rot),s=sin(rot)
     for(const {m,l,q} of parts){
      const L=k*(w*.5+pinY-(l+pinY)*c)+s*(q+pinX)
      const Q=(q+pinX)*c+k*(l+pinY)*s-pinX
      m.rotation.y=a+rot;m.position.x=x+Q;m.position.z=-y-L
      m.updateMatrix();m.userData.rewrite?.()
     }
    }
   }
   // A fixed luminous header and legend stay visible with either leaf open.
   window.Sign26?.here(C,2.5,x,y)||box(x+.091,y,2.406,.408,.062,.168,black,a)
   C.exit(...polar(x,y,a,0,-.127),2.49,f)
   for(const s of [-1,1])box(x+.11,y+s*.23,2.28,.014,.015,.121,fin)
   box(x+.11,y,2.11,.623,.032,.18,black,a)
   text('비상구',20.37,12.6,2.2,.6,.16,'E','#fff','#009A44')
  }
  if(id==='D12')d.egressOnly=true
  cut(x,y,2.377,w+.133,.14,h-2.377,c,a)
  if(kind==='fire'){
   for(const b of d.leaves){
    if(escape){
     // Recessed push pad on two steel saddles. No outside pull.
     for(const l of [.154,b.width-.154]){
      const mount=box(x,y,.946,.056,.013,.084,fin)
      mount.userData.door195=true;b.parts.push({m:mount,l,q:.0375})
     }
    }
    const panic=box(x,y,.96,b.width-(escape?.24:.16),escape?.022:.045,.055,steel)
    panic.userData.door195=true;b.parts.push({m:panic,l:b.width*.5,q:escape?.053:.094})
   }
   d.setOpen(0);data.alerts.push(id)
  }
  return d
 }
 const stripWall=(x,y,u,v,c=black,t=.14)=>{
  wall(x,y,u,v,0,2.4,c,t);wall(x,y,u,v,2.4,1.1,coal,t)
  box((x+u)/2,(y+v)/2,.075,hypot(x-u,y-v),t+.005,.026,glow('#FCE8CE',.42),atan2(v-y,u-x))
 }
 layer('main')
 const footprint=[...PLAN.boundary.slice(0,81),[60,58],[22.5,58],[22.5,62],[20,62]]
 const holes=[[23,25.6,9.1,11.7],[54.4,57,9.1,11.7],[31.4,39.70,8.05,11.11],[47.6,50.35,52,57.99]]
 const slab=shape11(C,footprint,holes,-.005,.25,new T.MeshStandardMaterial({color:linear11('#3B3C40'),metalness:0,roughness:.55,side:T.DoubleSide}))
 C.dynamic(slab);slab.receiveShadow=true
 slab.userData.cinema199={roughness:.55,metalness:0}
 data.zones.holes=holes
 // The ellipse stays in the lobby. The other joints stop at service boundaries.
 function joint(x,y,u,v,h=-.0035){box((x+u)/2,(y+v)/2,h,hypot(x-u,y-v),.01,.001,'#47494e',atan2(v-y,u-x))}/* 바닥 줄눈: 밝은 쇠색이면 폭 1 cm라 멀리서 흰 점선으로 끊겨 보임(12/24) → 바닥과 비슷한 색 */
 for(let k=1;k<=7;k++){
  let last
  for(let i=0;i<=96;i++){
   let t=PI*i/96,x=40-(20-1.2*k)*cos(t),y=14-(10-1.2*k)*sin(t)
   if(y>12.99||x>55||holes.some(([l,r,b,t])=>x>l-.3&&x<r+.3&&y>b-.25&&y<t+.25)){last=null;continue}
   if(last)joint(...last,x,y)
   last=[x,y]
  }
 }
 for(let [l,r,y,t] of [[46,55,13,30.5],[46,50.35,30.5,36.4],[22.5,50.35,36.4,38.5],[46,60,38.5,41.6],[40,60,41.6,48.5],[40,47.6,48.5,58],[50.35,60,38,38.5],[55,60,23,30.5]]){
  for(let x=l+1.2;x<r-.01;x+=1.2)joint(x,y,x,t)
  for(let k=y+1.2;k<t-.01;k+=1.2)joint(l,k,r,k,-.0022)
 }
 // Service return. The 255 mm-deep centres keep the five-bay return
 // stations off the walk, clear of the west jambs and extinguishers.
 const south17=14.38
 box(21.25,(south17+62)*.5,-.018,2.50,62-south17,.018,'#3C3A38')
 let start17=14
 for(const cy of [26.7,47.5]){
  wall(20.11,start17,20.11,cy-.887,0,3.5,coal,.22)
  wall(20.11,cy-.887,20.11,cy+.887,1.44,2.06,coal,.22)
  wall(20.008,cy-.887,20.008,cy+.887,0,1.44,coal,.016)
  start17=cy+.887
 }
 wall(20.11,start17,20.11,62.08,0,3.5,coal,.22)
 // R20. C17 opens directly to the lobby.
 const extension=[[20,south17],[20,14],[22.5,14],[22.5,south17]]
 data.end17=[20,22.5,south17]
 shape11(C,extension,[],0,.018,'#3C3A38')
 layer('mainLid');shape11(C,extension,[],3.581,.081,coal);layer('main')
 wall(22.5,58,22.5,62,0,3.5,coal)
 wall(20.11,62,22.50,62,0,3.5,coal,.18)
 obstacle(21.305,62,2.39,.18)
 box(21.305,61.906,.035,2.39,.009,.086,fin)
 data.end17b=[20.11,22.5,62]
 // Slight setback, same 2.00 m leaf span. Return the edge to the C3
 // reveals rather than letting its frame overlap Hall 1 and Store C16.
 portal('D12',22.30,37.45,2,'E','fire',3.5,coal)
 for(const y of [36.415,38.485])cut(22.409,y,0,.182,.070,3.5,coal)
 C.exit(22.17,37.45,2.512,'W')
 lid(20,22.5,south17,62,3.5,coal)
 for(let y=18;y<61;y+=5)line199(strip,21.25,y-.6,21.25,y+.6,3.475,.13)
 wall(40,58,60,58,0,3.5,coal,.18)
 // The east service recess is now a continuous wall, including its
 // collision surface. Keep its return clear of the ESC-E landing.
 stripWall(59.93,13.13,59.93,58)   // 12/25 가운데만 0.55 m 들어가 있던 벽을 한 줄로
 // The centre of the lobby remains its only public opening.
 const hull=[0,Math.acos(.25),Math.acos(-.25),Math.PI]
 data.lobbyDoors=[[35,45]]
 for(let i of [0,2]){
  const a=hull[i],b=hull[i+1]
  let count=Math.ceil(20*(b-a)/.45)
  for(let j=0;j<count;j++){
   let A=a+(b-a)*j/count,B=a+(b-a)*(j+1)/count,x=40-20*cos(A),y=14-10*sin(A),u=40-20*cos(B),v=14-10*sin(B),tilt=atan2(v-y,u-x),L=hypot(x-u,y-v)
   const at=z=>polar((x+u)/2,(v+y)/2,tilt,0,z)
   cut(...at(.03),0,L+.001,.060,3,'#6b564a',tilt)/* 로비 휜 벽: 새까만 덩어리로 보이던 것 → 1층 벽과 같은 갈색 */
   cut(...at(.03),3,L+.001,.060,2,'#5c493f',tilt)
   box(...at(.063),.074,L+.002,.008,.028,glow('#FFF1D4',.78),tilt)
   // The upper edge band belongs to the soffit, not to the low cut.
   layer('mainLid')
   box(...at(.063),4.92,L+.002,.008,.034,glow('#FFF1D4',.86),tilt)
   layer('main')
   obstacle((x+u)/2,(v+y)/2,Math.abs(x-u)+.025,Math.abs(v-y)+.025)
  }
  const sec=t=>10*sqrt(1+3*sin(t)**2)
  for(let t=a+.001;t<b;t+=.15/sec(t)){
   const x=40-20*cos(t),y=14-10*sin(t),tilt=atan2(-cos(t),2*sin(t))
   
   // Structural ellipse unchanged. Fins stop at the six recessed
   // backplates, never in front of a ticket screen or its printer.
   const over=x>=45.465&&x<=52.085&&Math.abs(x-(45.9+1.15*Math.round((x-45.9)/1.15)))<.435
   const h=over?1.748:0
   cut(...polar(x,y,tilt,0,.085),h,.023,.046,5-h,'#6b564a',tilt)/* 살: 밝은 쇠색이면 벽 위로 흰 점이 줄지어 보임 → 벽과 같은 갈색(12/24) */.userData.wall18={x,y,a:tilt}
  }
 }
 // C1 ticket machines and six clear queue pads measured along the inward normal.
 for(let i=0;i<6;i++){
  const x=45.9+i*1.15,t=x-40,a=Math.atan(t/40/sqrt(1-(t/20)**2)),y=arc(x)+.25/cos(a),at=(l,q)=>polar(x,y,a,l,q)
  const area=[...at(0,1.0),.8,1.5,a]
  data.tills.push({x,y,a,normal:.25,area})
  obstacle(x,y,.8*cos(a)+.5*sin(a),.5*cos(a)+.8*sin(a))
  ao(x,y,0,1.3,.82,.41);box(...at(0,.033),0,.8,.434,.075,black,a)
  box(...at(0,.01),.075,.695,.37,1.505,fin,a)
  box(...at(0,.199),.182,.62,.044,.64,black,a)
  box(...at(0,.194),.82,.68,.082,.744,bg,a)
  art(i%2?'시간표_02.png':'시간표_01.png',...at(0,.238),1.278,.633,.392,a+PI)
  box(...at(0,.228),.88,.56,.03,.03,glow('#d4e4fc',.85),a)
  box(...at(.155,.219),.686,.165,.051,.112,fin,a)
  box(...at(-.10,.223),.626,.245,.038,.053,steel,a)
  box(...at(-.10,.245),.644,.201,.009,.018,bg,a)
  box(...at(0,-.137),1.58,.67,.06,.164,bg,a)
  text('발권',...at(0,-.105),1.66,.56,.126,a+PI,ink,bg)
 }
 function cushion(x,y,a,width=1){
  data.seats.push([x,y])
  const at=(l,q)=>polar(x,y,a,l,q)
  box(x,y,.25,.57*width,.535,.12,'#142442',a)
  box(x,y,.367,.575*width,.545,.083,velvet,a)
  box(...at(0,.242),.38,.577*width,.106,.505,velvet,a)
  box(...at(0,.241),.887,.569*width,.091,.018,'#36588F',a)
  for(const s of [-1,1])box(...at(s*.218*width,.012),.02,.034,.418,.24,steel,a)
 }
 // Seven paired places and three satellite pairs on the west edge
 // of the new hall. Table tops stay clear of the one-way lanes.
 const centerY=9.72
 data.waiting=[45.22,9.12,49.3,10.32]
 obstacle(47.26,centerY,4.08,1.2);ao(47.26,centerY,0,4.72,1.82,.55)
 const arm=(x,y,a)=>{
  for(let t of [-.16,.16])box(...polar(x,y,a,0,t),.315,.018,.027,.257,steel,a)
  box(x,y,.567,.041,.393,.034,'#987858',a)
 }
 for(let j=0;j<7;j++)for(const side of [-1,1]){
  const x=45.52+j*.58,y=centerY+side*.30
  cushion(x,y,side>0?PI:0)
  if(j===0||j===3)arm(x-(j===0?.278:.29),y,0)
  if(j===6)arm(x+.278,y,0)
 }
 // The four pairs facing EV-C2 have 510 mm centres. Leave a
 // clear turn beyond the car even with the jamb and push button.
 const pitch1912=.51,bankX=50.8+2*pitch1912,bankY=10.65
 data.waitingWest=[bankX-2*pitch1912,bankY-.6,bankX+2*pitch1912,bankY+.6]
 obstacle(bankX,bankY,4*pitch1912,1.2);ao(bankX,bankY,0,4*pitch1912+.42,1.62,.52)
 for(let j=0;j<4;j++)for(const s of [-1,1]){
  const x=bankX+(j-1.5)*pitch1912,y=bankY+s*.30
  cushion(x,y,s>0?PI:0,pitch1912/.60)
  if(j===0||j===2)arm(x-pitch1912/2+.021,y,0)
  if(j===3)arm(x+pitch1912/2-.021,y,0)
 }
 for(let y of [21.6,19.6,17.6]){
  data.waitTables.push([49.11,y])
  for(let s of [-1,1]){
   cushion(49.92,y+s*.3,-PI/2);arm(49.92,y+s*.596,-PI/2)
  }
  obstacle(49.92,y,.6,1.2);obstacle(49.11,y,.44,.44)
  ao(49.11,y,0,.84,.83,.5)
  cyl(49.11,y,.012,.142,.034,fin,12);cyl(49.11,y,.045,.025,.586,steel,10)
  cyl(49.11,y,.63,.22,.031,'#887660',20)
  cyl(49.11,y,.661,.211,.006,'#CFBEA3',20)
 }
 obstacle(50.05,13.6,.6,.6);box(50.05,13.6,0,.6,.6,1.015,black)
 box(50.05,13.6,1.015,.595,.594,.046,steel)
 box(50.05,13.6,1.06,.27,.24,.1,bg);box(50.05,13.507,1.16,.24,.038,.008,glow('#e4ebff'))
 beam('1관 · 2관 입장',48.18,13.13,2.3)
 // Keep the poster gallery on the front of the actual hall wall.
 const artList=['hall1_poster.jpg','hall2_poster.jpg','hall3_poster.jpg','hall4_poster.jpg','upcoming_01.jpg','upcoming_02.jpg','upcoming_03.jpg']
 for(let i=0;i<7;i++){
  const x=25.91+i*2.925
  box(x,12.88,.33,1.445,.069,2.087,bg)
  art(artList[i],x,12.842,1.377,1.365,1.997,'S')
 }
 art('로고_01_dark.png',23.575,12.884,1.65,1.66,1.0,'S')
 art('시간표_01.png',46.091,19.25,1.60,1.83,1.05,'E')
 art('시간표_02.png',46.091,21.4,1.60,1.83,1.05,'E')
 bang('2관 →',46.091,34.75,1.60,1.05,.274,'E')
 // Display is physically suspended from its own truss, in front of the acoustic wall.
 layer('sign199')
 const M=lobbyBoard26(C)
 C.setCinemaEmergency199=value=>{
  M.evac199=C._alarm199=!!value
  for(const d of C.doors)if(d.canExit1910||d.emergencyOnly||d.kind==='fire')d.setOpen(C._alarm199?1:0)
  C.setSnackHatch1910?.(C._alarm199?1:0)
 }
 layer('low')   // 전광판 매단 틀: 3·4관 보기에서는 허공의 격자처럼 보여 숨김(12/24)
 for(let x of [36.11,38.05,40,41.95,43.89])box(x,12.771,3.07,.058,.069,13.33,fin)
 for(let h of [3.06,7.44,16.21])box(40,12.796,h,7.91,.063,.077,fin)
 layer('main')


 // C4. Clear width along the tiled side of the baffle is independent
 // of the banquettes. All glass terminates in a concealed light channel.
 for(const [x,y,u,v] of [[53.075,13,53.075,23],[53.075,23,54.95,23]]){
  wall(x,y,u,v,0,2.4,black,.085)
  wall(x,y,u,v,2.4,.292,glass(),.076)
  box((x+u)/2,(y+v)/2,2.692,hypot(x-u,y-v),.084,.010,glow('#FFF4D9',1),atan2(v-y,u-x))
 }
 stripWall(50.35,13,50.35,13.90,black,.116)
 stripWall(50.35,30.50,50.35,35.37,black,.116)
 stripWall(50.35,36.63,50.35,38,black,.116)
 function table(x,y,s){
  const r=s===1?.21:.25
  data.tables.push([x,y])
  cyl(x,y,.014,.151,.031,fin,12);cyl(x,y,.045,.031,.666,steel,10)
  cyl(x,y,.711,r,.037,steel,20)
  cyl(x,y,.748,r-.015,.003,'#D3D5D8',20)
  ao(x,y,0,.82,.82,.61);obstacle(x,y,.5,.5)
  for(let i of [-1,1]){
   const u=x+s*.334,v=y+i*.436,a=atan2(x-u,v-y)
   cushion(u,v,a)
   ;(data.dining1911??=[]).push([u,v,a,x,y])
  }
  layer('mainLid')
  cyl(x,y,2.49,.009,1.01,steel,6)
  cyl(x,y,2.34,.113,.16,fin,12,.046)
  cyl(x,y,2.334,.101,.009,glow('#FFEAC7',1.1),12)
  layer('main');light(x,y,0,1.27,1.27,'#FFE6C7',.22)
 }
 obstacle(50.695,18.2,.54,8.45);obstacle(50.695,27.4,.54,5.21) // 12/24 1층 눈검사 1번: 먹는 자리를 화장실 가림벽에서 떼어 가운데 줄로
 for(const [x,y,d] of [[50.465,18.2,8.45],[50.465,27.4,5.24]]){
  box(x,y,.235,.077,d,.657,velvet)
  box(x,y,.887,.084,d,.024,fin)
 }
 // Solid, low-backed furniture at the former wall line.
 box(50.421,27.4,.043,.022,5.24,.843,'#283446');box(50.421,18.2,.043,.022,8.45,.843,'#283446')
 for(let y of [21.8,19.4,17,14.6])table(51.16,y,-1)
 for(let y of [29.4,27.4,25.4])table(51.16,y,-1)
 // Entry pictograms from the same proportions as the shared WC mould.
 function wcplate(x,y,h,m,hang=false){
  if(hang){layer('sign199');for(const l of [-.169,.169])cyl(x+l,y,h+.2,.011,3.30-h,steel,6)}
  box(x,y,h-.20,.4,.038,.4,bg)
  C.label('cine.wc.'+m,x,y-.021,h,.39,.39,'S',(g,w,H)=>{
   g.scale(w/100,H/100);g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=7;g.lineCap='round'
   for(let i=0;i<m.length;i++){
    const xx=m.length===1?50:28+i*44
    g.beginPath();g.arc(xx,19,7.5,0,2*PI);g.fill()
    for(let s of [-1,1]){
     g.beginPath();g.moveTo(xx+5*s,62);g.lineTo(xx+6*s,85)
     g.moveTo(xx,34);g.lineTo(xx+10*s,35);g.lineTo(xx+16*s,54);g.stroke()
    }
    if(m[i]==='F'){g.beginPath();g.moveTo(xx-6,32);g.lineTo(xx+6,32);g.lineTo(xx+15,65);g.lineTo(xx-15,65);g.fill()}
    else g.fillRect(xx-8,33,16,32)
   }
  })
  layer('main')
 }
 wcplate(54.05,13.1,2.60,'FM',true)
 wcplate(52.33,48.411,1.60,'F');wcplate(56.82,48.411,1.60,'M')
 // C8. Two live staff stand between the counter and rear equipment.
 const counter=[55.35,27.35,.7,5.9],bay=[57.40,26.74,.8,6.58]
 obstacle(...counter);obstacle(...bay)
 box(counter[0],counter[1],0,counter[2],counter[3],.961,black)
 box(55.35,27.35,.961,.7,5.9,.057,steel)
 for(let h of [.094,.884])box(54.997,27.35,h,.006,5.87,.019,glow('#F4E7CB',.82))
 for(let i=0;i<37;i++)box(54.997,24.46+i*.159,.128,.007,.029,.711,'#37393E')
 // Lift the continuous metal worktop about its north pin. There is no
 // carcass or fixed trim below the swinging length. One transform drives
 // both the visible panel and the crossed-opening test.
 const hatch=data.hatch={x:55.35,hinge:24.393,south:23.2,lift:0,clear:false}
 const panel=box(55.35,23.797,.961,.7,1.192,.057,steel)
 panel.userData.articulated=true
 for(let x of [55.035,55.665])bar(x-.034,24.398,1.016,x+.034,24.398,1.016,.018,fin,8)
 C.setSnackHatch1910=v=>{
  const value=Math.max(0,Math.min(v,1)),ang=value*PI/2,c=cos(ang),s=sin(ang)
  panel.position.set(55.35,1.018-.0285*c+.596*s,-hatch.hinge+.596*c+.0285*s)
  panel.rotation.x=-ang;panel.updateMatrix();panel.userData.rewrite?.()
  hatch.lift=value;hatch.clear=value>=.98
  C.refreshSnackGrid1910?.()
 }
 hatch.setOpen=C.setSnackHatch1910
 C.setSnackHatch1910(0)
 for(let y of [24.80,28.96]){
  data.staff.push([56.34,y]);box(55.41,y,1.018,.209,.267,.038,fin)
  box(55.41,y,1.056,.055,.068,.11,black)
  box(55.41,y,1.166,.062,.36,.231,bg)
  box(55.444,y,1.184,.012,.324,.19,glow('#465773',.72))
  box(55.138,y+.21,1.018,.18,.124,.031,'#363B4C')
 }
 // Counter stock, fanned menu tags and concessions artwork.
 data.campaigns1911=[]
 for(const [j,y] of [[1,25.85],[2,28.85]]){
  data.campaigns1911.push([55.62,y,2.40,'W'])
  layer('sign199')
  for(const s of [-1,1])cyl(55.62,y+s*.67,3.326,.011,.174,fin,6)
  box(55.62,y,2.40,.07,2.02,.93,bg)
  art('메뉴판_0'+j+'.png',55.581,y,2.866,1.98,.895,'W')
  layer('main')
 }
 beam('매점 · 카페',56.40,23.04,1.77)
 box(57.40,26.74,0,.8,6.58,.857,fin)
 box(57.4,26.74,.857,.8,6.58,.068,steel)
 // Two glass kettles, then the soda dispensers. All controls face west.
 data.popcorn=[]
 for(let j=0;j<5;j++){
  const y=24.17+j*1.246
  if(j===3||j===4){
   data.popcorn.push([57.4,y])
   box(57.405,y,.925,.712,1.08,.876,glass('#CED9E8',.234))
   for(let sy of [-.53,.53])for(let sx of [-.349,.349])box(57.4+sx,y+sy,.925,.032,.036,.887,'#75262A')
   box(57.4,y,1.801,.744,1.124,.12,'#A23836')
   box(57.017,y,1.827,.012,1.032,.026,glow('#FFE2A0',1.07))
   box(57.4,y,.944,.665,1.033,.177,'#D3AE67')
   if(globalThis.Dining40){
    // 밝은 팝콘의 갈라진 세 쪽과 캐러멜 심지. 유리 안에서만 갈색을 섞는다.
    for(let i=0;i<31;i++){
     const X=57.165+.105*(i%5),Y=y-.393+Math.floor(i/5)*.142,Z=1.089+.03*sin(i*5.22)
     for(let j=0;j<3;j++)C.sphere(X+.025*cos(j*2.094+i),Y+.032*sin(j*2.094+i),Z+.033,.043,.05,.042,j===0?'#E9B959':'#FFF1CC',5)
     C.sphere(X,Y,Z+.046,.019,.021,.018,i%3?'#D9903A':'#975127',5)
    }
   }
   cyl(57.4,y,1.51,.22,.209,steel,14)
   cyl(57.4,y,1.716,.028,.082,fin,8)
   for(let i=0;i<31;i++)C.sphere(57.165+.105*(i%5),y-.393+Math.floor(i/5)*.142,1.089+.03*sin(i*5.22),.086,.127,.085,i%3?'#F9E8BA':'#EBC064',6)
  }else if(j===0){
   // Sleeves of paper cups, separate front lips and stainless pickup trays.
   box(57.72,y,.925,.12,1.13,.881,black)
   for(let i=0;i<3;i++){
    const h=.93+i*.287
    box(57.4,y,h,.74,1.139,.024,steel)
    for(let k=-2;k<3;k++){
     const q=y+k*.205
     cyl(57.215,q,h+.024,.068,.221,k%2?'#854540':'#D4CCBC',8,.085)
     for(let r=0;r<3;r++)cyl(57.215,q,h+.203+r*.018,.087,.008,white,8)
    }
   }
   box(57.4,y,1.786,.743,1.143,.031,fin)
  }else if(j===1){
   // Hot-dog roller tray and heated bun drawer. Matching hardware,
   // warning lamps and grill cover, independent of the beverage unit.
   box(57.416,y,.927,.63,.76,.358,'#898C8F')
   box(57.089,y,1.003,.033,.66,.232,'#474B4B')
   bar(57.062,y-.194,1.188,57.062,y+.194,1.188,.015,steel)
   box(57.34,y,1.285,.345,.62,.062,steel)
   for(let k=-2;k<=2;k++)bar(57.34+k*.055,y-.285,1.366,57.34+k*.055,y+.285,1.366,.026,steel)
   for(let k=0;k<4;k++)for(const s of [-1,1]){
    const u=57.2575+.055*k
    bar(u,y+.14*s-.108,1.408,u,y+.14*s+.108,1.408,.022,k%2?'#B76039':'#974126')
   }
   for(const s of [-1,1])box(57.34,y+s*.3,1.345,.353,.025,.146,'#AE3732')
   box(57.175,y,1.408,.012,.618,.203,glass('#F4F3EE',.16))
   box(57.488,y,1.42,.018,.618,.19,steel)
   box(57.33,y,1.61,.33,.618,.015,glass('#F4F3EE',.16))
   for(let i=0;i<3;i++){
    const t=y-.267+i*.262
    cyl(57.625,t,1.286,.085,.362,i===0?'#DDA957':i===1?'#865537':'#F0D8AA',10)
    cyl(57.625,t,1.648,.05,.086,steel)
    box(57.594,t,1.727,.129,.032,.025,'#393230')
   }
  }else{
   box(57.56,y,.925,.44,.985,.88,black);box(57.283,y,1.412,.35,.992,.38,fin)
   for(let idx=0;idx<6;idx++){
    const k=(idx-2.5)*.51
    box(57.196,y+k*.297,1.389,.046,.115,.053,steel)
    box(57.10,y+k*.297,1.494,.023,.133,.224,['#A64342','#294C75','#BF792E','#427960','#414955','#C98F4B'][idx])
    box(57.188,y+k*.297,.957,.31,.142,.021,steel)
   }
  }
 }
 for(let j=0;j<3;j++){
  const y=25.68+j*.986
  for(let i=-1;i<=1;i++){
   cyl(55.34,y+i*.223,1.018,.059,.191,j%2?'#F2E4D1':'#953033',8,.081)
   cyl(55.34,y+i*.223,1.209,.087,.017,white,8)
  }
 }
 // Cheese dispenser with pump, drip tray and backlit window. The
 // adjacent combo tray has a vented bucket, real kernels and two cups.
 box(55.40,29.84,1.018,.406,.254,.043,steel)
 box(55.494,29.84,1.061,.218,.254,.635,'#A52727')
 box(55.347,29.84,1.458,.115,.254,.238,'#D9A238')
 box(55.318,29.84,1.414,.032,.036,.055,steel)
 box(55.291,29.84,1.087,.134,.205,.016,'#55463C')
 box(55.403,29.84,1.695,.406,.254,.034,steel)
 box(55.405,28.221,1.02,.483,.403,.05,'#C09964')
 cyl(55.445,28.21,1.07,.094,.216,'#AD3533',14,.125)
 cyl(55.445,28.21,1.279,.126,.015,'#EFE5D3',14)
 for(let j=0;j<24;j++){
   const r=Math.sqrt(j/24)*.108
   C.sphere(55.445+r*cos(j*2.4),28.21+r*sin(j*2.4),1.33-r*.31,.021,.022,.022,j%3?'#F9EABB':'#E9B55E',6)
 }
 for(const s of [-1,1]){
   cyl(55.257,28.21+s*.094,1.07,.042,.14,'#334875',9,.055)
   cyl(55.257,28.21+s*.094,1.21,.061,.009,white)
 }
 data.concession1911={popcorn:2,grill:1,pump:1,drinks:6,registers:2,tray:1}
 // Goods case and stock rooms. Its rear access stays clear by the counter ends.
 function shelf(x,y,length,angle,goods=false){
  const d=goods?.39:.455,dye=goods?'#182237':fin
  if(!goods)(data.rack1911??=[]).push([x,y,length,d])
  const B=(u,q,h,w,d,H,c)=>box(...polar(x,y,angle,u,q),h,w,d,H,c,angle)
  B(0,.5*d-.019,.038,length,.038,1.918,dye)
  for(const k of [-1,1])B(k*(length/2-.019),0,.038,.038,d,1.918,dye)
  const n=Math.max(3,Math.floor(length/(goods?.185:.46)))
  for(let i=0;i<=4;i++){
   const h=.12+i*.452
   B(0,0,h,length,d,.027,goods?fin:steel)
   if(!i&&goods)B(0,-.15,.06,length-.032,.013,.027,glow('#F0D7AD'))
   if(i===4)break
   for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*(length-.09),color=goods?['#D9BF9D','#9B5146','#384F84','#D3D5D6','#282A3E'][(i+Math.floor(j/4))%5]:['#AD9068','#856849','#BFA67F'][((i*7+j*3)%11)%3]
    const bw=(length-.115)/n-.023,h2=goods?.215+i*.025:.301+.045*sin((i+j)*73)
    B(u,0,h+.027,bw,d-.09,h2,color)
    B(u,-(d-.088)/2-.002,h+.045,bw*.55,.005,.054,white)
   }
  }
  obstacle(x,y,Math.abs(cos(angle))*length+Math.abs(sin(angle))*d,Math.abs(sin(angle))*length+Math.abs(cos(angle))*d)
 }
 // Leave the cold equipment service side accessible from the hatch.
 // C14, 15. Staff and store both open directly onto customer circulation.
 for(const [l,r,y,t] of [[50.43,59.93,30.57,33.95],[50.43,59.93,34.05,37.93],[22.58,43.54,38.57,41.53]]){
  box((l+r)/2,(y+t)/2,-.019,r-l,t-y,.02,epoxy)
  lid(l-.03,r+.03,y-.03,t+.03,3.5,white)
  for(let x=l+2.5;x<r;x+=5){
   layer('mainLid')
   box(x,(y+t)/2,3.44,1.24,.50,.06,glow('#FCFCFF',.76))
   layer('main');light(x,(y+t)/2,.003,4.2,2.81,'#FFF8EE',.17)
  }
 }
 for(let [l,r] of [[50.35,52.134],[53.266,59.86]])stripWall(l,30.5,r,30.5)
 portal('C15',52.7,30.5,1,'S')
 bang('창고',53.61,30.425,1.6,.46,.16,'S')
 wall(50.413,34,59.86,34,0,3.5,white,.12)
 stripWall(50.35,38,59.86,38)
 portal('C14',50.35,36,1.13,'W')
 bang('직원실',50.271,34.91,1.6,.51,.16,'W')
 for(let [l,r] of [[50.495,52.122],[53.278,59.905]])cut((l+r)*.5,30.587,.011,r-l,.011,3.418,white)
 for(let b of [33.927,34.074,37.913])cut(55.2,b,.011,9.41,.011,3.418,white)
 for(let a of [59.852])cut(a,34.29,.011,.011,7.63,3.418,white)
 shelf(56.57,33.658,5.64,0)
 shelf(56.57,30.833,5.64,PI)
 for(let x of [52.13,54.58,57.03]){
  box(x,34.54,.719,1.94,.695,.054,'#B29570');obstacle(x,34.54,1.94,.695)
  for(let s of [-1,1])box(x+s*.85,34.54,.01,.048,.605,.712,fin)
  box(x,34.454,.774,.322,.236,.026,fin)
  box(x,34.447,.798,.055,.035,.136,black)
  box(x,34.46,.921,.535,.045,.331,black);box(x,34.485,.943,.486,.012,.28,'#344364')
  cyl(x,35.256,.026,.075,.415,steel,8)
  box(x,35.256,.44,.485,.446,.073,'#434955')
  box(x,35.443,.507,.489,.061,.488,'#434955')
  obstacle(x,35.256,.49,.45)
 }
 for(let j=0;j<4;j++){
  box(59.462,34.72+j*.85,.012,.675,.82,1.982,steel)
  box(59.109,34.72+j*.85,.82,.038,.074,.25,black)
 }
 // Store C16, one retained public-side staff door D18.
 // Set back only the first 1.61 m of the decorative face by 22 mm.
 // The doorway to C16 itself, centre line and neighbouring bay do not move.
 stripWall(22.5,38.51,24.11,38.51,black,.116)
 for(let [l,r] of [[24.11,28.934],[30.066,43.6]])stripWall(l,38.5,r,38.5)
 portal('D18',29.5,38.5,1,'S')
 bang('영화관 창고',30.656,38.426,1.6,.733,.152,'S')
 wall(22.5,38.5,22.5,41.6,0,3.5,coal)
 wall(40,41.6,43.6,41.6,0,3.5,coal)
 for(let [l,r] of [[22.59,28.922],[30.08,43.49]])cut((l+r)/2,38.583,.014,r-l,.014,3.42,white)
 cut(33.03,41.51,.014,20.87,.014,3.42,white)
 for(let j=0;j<3;j++){
  const x=23.55+1.78*j
  ao(x,40.851,0,2.32,1.81,.61)
  box(x,40.851,0,1.47,1.1,1.35,'#6b6e72')
  cyl(x,40.851,1.35,.38,.035,'#3a3c40',16)
  for(let s=0;s<5;s++)box(x,40.26,.54+s*.117,1.17,.041,.059,'#1e1f22')
  obstacle(x,40.851,1.47,1.1)
 }
 // Keep 99 mm clear of the third C16 machine. Retain the east end.
 shelf(30.32,41.22,4.752,0)
 for(let x of [35.35,40.56])shelf(x,41.22,5.112,0)
 for(let x of [33.54,39.59])shelf(x,38.87,5.94,PI)
 // Exit graphics are printed flush with the wall. Luminaires are shared with the 1F system.
 for(let x of [24,34,44]){
  const h=1.6
  C.label('cine.exit199',x,x===44?38.439:38.427,h,1.06,.245,'S',(g,w,H)=>{
   g.fillStyle=bg;g.fillRect(0,0,w,H);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font='700 '+H*.76+'px Pretendard, sans-serif';g.fillText('출구',.342*w,.531*H)
   g.beginPath();for(let [a,b] of [[.60,.43],[.773,.43],[.773,.214],[.896,.50],[.773,.786],[.773,.57],[.60,.57]])g.lineTo(w*a,H*b)
   g.closePath();g.fill()
  })
 }
 // The 1F threshold opens onto the flat north landing. The top end of
 // the last east flight lands on the same +7.000 slab as the 3/4 hall core.
 for(const [l,r] of [[49.60,52]])stripWall(47.60,l,47.60,r)
 portal('C-ST',47.6,49.1,1.0,'W','fire')
 wall(47.6,48.5,50.35,48.5,0,3.5,coal)
 
 // Isolate the stair from the hall and from the lower C4 walk grid.
 obstacle(48.975,50.25,2.75,3.5)
 // Each flight has its own visible tread edge and continuous rails.
 cinemaStair1910(C,'main')
 // Recesses. In plan/cut views the entire ceiling and its light sources
 // leave together, including the 120 pin lights and the three LED rails.
 // 3·4관 에스컬이 천장(3.5 m)을 지나는 자리(x 47.85~51.08, y 13~20.75)는 뚫림
 for(const [l,r,y,t] of [[46,47.85,13,20.75],[51.08,55,13,20.75],[46,55,20.75,30.5],[55,60,23,30.5],[46,50.35,30.5,38],[22.5,46,36.4,38.5],[46,60,38,41.6],[40,60,41.6,43.9],[40,47.6,43.9,58],[50.35,60,43.9,48.5]])lid(l,r,y,t)
 for(const [x,y,u,v] of [[48.175,20.8,48.175,37.45],[51.72,13,51.72,23],[54.05,13,54.05,23],[53.02,23,53.02,30.4],[56.35,23,56.35,30.45],[48.175,37.45,48.175,41.99],[48.175,41.99,43.82,41.99],[43.82,41.99,43.82,56],[43.82,56,40,56],[48.175,41.99,55.17,41.99],[55.17,41.99,55.17,48.5]])line199(strip,x,y,u,v,3.47,.079)
 const wave=[]
 for(let i=0;i<23;i++)line199(wave,22.5+i*1.115,37.45,22.5+(i+1)*1.115-.004,37.45,3.471,.079)
 layer('mainLid')
 const ends=40-20*sqrt(.99)
 shape11(C,[[ends,13],...PLAN.boundary.slice(0,81).filter(([x,y])=>y<13),[80-ends,13]],[],16.54,.14,'#1B2238')
 for(let i=0;i<120;i++){
  let t=2*PI*i*.61803399,d=sqrt((i+.5)/120),y=8.84+3.62*sin(t)*d,x=40+14.4*cos(t)*d
  let L=.018+.011*(i%4)
  line199(stars,x-L*.5,y,x+L*.5,y,16.38,L,.014)
 }
 for(const f of [.55,.7,.85])for(let i=0;i<112;i++){
  let at=j=>[40+20*f*cos(j*PI/56),8.82+4.45*f*sin(j*PI/56)]
  line199(ring,...at(i),...at(i+1),16.37,.067,.027)
 }
 function recessed(segments,sweep=false){
  const g=new T.BoxGeometry(),m=new T.MeshBasicMaterial({color:linear11('#FFF2D8')}),o=new T.InstancedMesh(g,m,segments.length),d=new T.Object3D()
  for(let i=0;i<segments.length;i++){
   const [x,y,u,v,h,b,t]=segments[i]
   d.position.set((x+u)/2,h,-(v+y)/2);d.rotation.y=atan2(v-y,u-x)
   d.scale.set(hypot(u-x,v-y)+.001,t,b);d.updateMatrix();o.setMatrixAt(i,d.matrix)
   if(sweep)o.setColorAt(i,new T.Color())
  }
  o.frustumCulled=false;C.add(o,true);return o
 }
 const guides=recessed([...strip,...ring]),pins=recessed(stars),motion=recessed(wave,true)
 data.led=[ring.length,strip.length,stars.length,wave.length]
 layer('main')
 for(const [l,r,y,t,w,d] of [[28,52,6.4,6.4,5.7,4.1],[27,52,11.8,11.8,5.7,3.4],[48,49,15,36,4.8,6.1],[52,54,14,29,3.1,5.8],[54,55,15,22,2.2,5.4],[25,47,37.36,37.36,6.1,2.47],[44,45,42.9,58,5.5,5.9],[50,58,41.6,47,5.7,5.3]]){
  for(let x=l;x<=r;x+=4.7)for(let k=y;k<=t;k+=4.94){
   if(holes.some(([a,b,c,d])=>x>=a&&x<=b&&k>=c&&k<=d))continue
   light(x,k,0,w,d,'#FFEED5',y===6.4?.18:.114)
  }
 }
 let colorDay=-1
 C.cineLight199=day=>{
  if(day===colorDay)return
  colorDay=day;M.nit199=day===2?300:day===1?450:600
  const tint=linear11(day===2?'#2E6BFF':day===1?'#FFE2C4':'#FFF1D9')
  guides.material.color.copy(tint);motion.material.color.copy(tint)
  pins.material.color.copy(linear11(day===2?'#FFF7E8':'#FFF1CF'))
 }
 C.cineLight199(0)
 const signal=new T.Color()
 let last=-1
 C.cineStep199=t=>{
  if(last>=0&&t-last<.084)return
  last=t
  for(let k=0;k<wave.length;k++){
   const q=C._alarm199?1:.72+.26*Math.cos(k*.147-t*.52)
   motion.setColorAt(k,signal.setRGB(q,q,q))
  }
  motion.instanceColor.needsUpdate=true
 }
 passages(C,true)
 Object.assign(data,{mural:[34,46,3,11.4],stars:stars.length,counter,staffGap:57-55.7})
 layer('main')
}
// Metric, not pixel-based. Measure the nearest point between all queue
// corners/edges and the actual bench footprint after its clearance change.
function distQueue199([x,y,w,d,a],box){
 const {cos,sin,hypot,max,min}=Math
 const p=[[-1,-1],[1,-1],[1,1],[-1,1]], [l,b,r,t]=box
 let A=p.map(([i,j])=>[x+i*w*.5*cos(a)-j*d*.5*sin(a),y+i*w*.5*sin(a)+j*d*.5*cos(a)]),B=[[l,b],[r,b],[r,t],[l,t]]
 function test(P,Q){
  let best=Infinity
  for(const [x,y] of P)for(let i=0;i<4;i++){
   const [u,v]=Q[i],[m,n]=Q[(i+1)%4],dx=m-u,dy=n-v
   const f=max(0,min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
   best=min(best,hypot(x-u-dx*f,y-v-dy*f))
  }
  return best
 }
 return min(test(A,B),test(B,A))
}
function auditCine199(C){
 const d=C.cine199
 const adjacency=(k)=>{const q=C.doors.find(e=>e.id===k);return q&&[q.id,260+q.x,18-q.y,q.w,q.kind]}
 const doors=['H1-IN','H1-OUT','D10','H2-OUT','D12','C14','C15','D18','C-ST']
 d.doors=doors.map(adjacency)
 d.counts={waiting:d.seats.length-2*d.tables.length,cafe:2*d.tables.length,tables:d.tables.length,kiosks:d.tills.length,counterStaff:d.staff.length,stars:d.stars}
 d.queueGaps=d.tills.flatMap(e=>[d.waiting,d.waitingWest].map(b=>distQueue199(e.area,b)))
 d.bankGap=d.waitingWest[0]-d.waiting[2]
 d.sideGaps1911=[]
 for(const [lo,hi,edge] of [d.end17b])
  for(let a=lo+.18;a<hi-.15;a+=.1)if(C.nav.grid.clearance(a,edge)>.001)d.sideGaps1911.push([a,edge])
 for(let b=40.5;b<=43.5;b+=.1)if(C.nav.grid.clearance(59.93,b)>.001)d.sideGaps1911.push([59.93,b])
 d.separation=Math.min(...d.queueGaps)
 d.testLanes=[]
 for(const [room,x,y,u,v] of [['C2',47.95,13,47.95,37.45],['C3',22.5,37.45,48,37.45],['C4 W',52.22,12.6,52.22,23],['C4 E',54.03,12.6,54.03,21.6],['C5',48,39.5,58.22,39.5],['C17',21.45,12.6,21.45,55.5],['ESC-C',42.70,8.9,44.60,8.9]]){
  let k=[999,x,y]
  for(let i=0;i<=200;i++){const a=x+i*(u-x)/200,b=y+i*(v-y)/200,r=C.nav.grid.clearance(a,b);if(r<k[0])k=[r,a,b]}
  d.testLanes.push([room,...k])
 }
 d.failures=doors.filter(k=>!adjacency(k))
 const exits=C.doors.filter(q=>q.emergencyOnly&&q.h<.05)
 if(exits.some(e=>e.id==='EX1912'))d.failures.push('C17 exterior opening')
 d.lobbyReturn20=C.nav.grid.clearance(21.32,14.38)
 if(d.lobbyReturn20<.35)d.failures.push('C17 lobby return')
 if(d.separation<1.8)d.failures.push('C1 queue')
 if(d.testLanes.some(k=>k[1]<.32))d.failures.push('walking axis')
 if(C.doors.some(q=>['D14','D15','D16','D9a','D9b','D11a','D11b','H3-EX','H4E'].includes(q.id)))d.failures.push('redundant hall openings')
 if(d.sideGaps1911.length||d.bankGap<1.45)d.failures.push('C17 or seating aisle')
 if(d.counts.waiting!==28||d.waitTables.length!==3||d.popcorn.length!==2||d.lobbyDoors.length!==1||d.counts.cafe!==14||d.counts.kiosks!==6||d.counts.counterStaff!==2||d.stars!==120)d.failures.push('furniture')
 return d
}



// Three landing flights share one metric definition across level views.
// East rises from lobby, west returns, east finishes on the +7 public deck.
// 13~16층 앞 비탈 지붕: 바닥판 앞끝과 지붕 사이 5 m가 비어, 등진 지붕 윗부분이 안 그려지고 아랫부분만 야외 화면 앞에 칼날처럼 떠 보였다.
// 지붕을 층 바닥 높이에서 반듯이 자른 윗면을 덮는다. 자른 선 = 겉 지붕(rim)과 바닥 높이 -6 cm의 교선(동쪽, 서쪽은 좌우 대칭)(12/25 눈검사 I2)
// 13·14·16층은 이 파일, 15층은 floor-15F.js 가 부름
const roofLine26={13:[[60,42.45],[60,39.13],[60,38.8],[60,38.44],[60,37.84],[60,37.31],[60.05,36.96],[60.14,36.64],[60.27,36.36],[60.52,36.1],[60.83,35.94],[61,35.9],[73.5,35.89],[74.21,36.09],[74.46,36.16],[74.75,36.45],[75.1,36.78],[75.27,36.94],[75.47,37.36],[75.63,37.71],[75.81,38.07],[75.86,38.4],[75.94,38.94],[75.95,42.45]],14:[[60,47.95],[60,44.68],[60,43.96],[60,43.01],[60.06,42.62],[60.17,42.32],[60.29,42.09],[60.51,41.9],[60.93,41.72],[61,41.7],[73.5,41.69],[74.02,41.83],[74.46,41.94],[74.65,42.11],[74.89,42.33],[75.1,42.52],[75.27,42.66],[75.43,42.98],[75.57,43.25],[75.68,43.47],[75.81,43.73],[75.88,44.18],[75.93,44.51],[76,44.96],[75.95,47.95]],15:[[60,53.1],[60,50.22],[60,49.58],[60,48.38],[60.05,48.06],[60.15,47.76],[60.29,47.49],[60.56,47.28],[60.88,47.16],[61,47.13],[73.5,47.14],[74.11,47.29],[74.46,47.38],[74.71,47.59],[75.05,47.88],[75.27,48.06],[75.48,48.45],[75.67,48.8],[75.81,49.06],[75.87,49.43],[75.92,49.72],[76,50.24],[75.95,53.1]],16:[[59.8,58.0],[59.99,55.38],[59.99,54.85],[60,54.1],[60,53.42],[60.08,53.03],[60.23,52.75],[60.45,52.52],[60.62,52.38],[61,52.29],[73.5,52.29],[74.35,52.5],[74.92,52.89],[75.27,53.16],[75.41,53.42],[75.64,53.71],[75.8,53.93],[75.89,54.34],[75.99,54.67],[75.95,58.0]]}
function roofCut26(C,T,f,h){
 const line=roofLine26[f],skin=line&&building.wallMeshes.find(q=>q.name==='rim')?.material
 if(!skin)return
 const mat=skin.clone();mat.side=T.DoubleSide;mat.color.setRGB(0.988,1.037,1.171);/* 비탈 지붕과 같은 톤 */mat.clippingPlanes=null
 mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=.74;')}
 mat.customProgramCacheKey=()=>'roofcut26'
 for(const west of [0,1]){
  const g=new T.ShapeGeometry(new T.Shape((west?line.map(([x,y])=>[80-x,y]).reverse():line).map(q=>new T.Vector2(...q))));g.rotateX(-Math.PI/2);g.translate(0,h-.06,0)
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,.756)   // 겉 지붕 납작한 면과 같은 색 자리
  C.add(new T.Mesh(g,mat),true).name='비탈 지붕 자른 면 26'
 }
}
window.roofCut26=roofCut26
function cinemaStair1910(C,zone,arrival=false){
 C.layer(zone)
 const children=C.groups[zone].children,begin=children.length
 const box=(x,u,y,v,z,t,c)=>C.box((x+u)/2,(y+v)/2,z,u-x,v-y,t-z,c)
 const bar=(a,b,r,c)=>C.bar(...a,...b,r,c,8)
 const r=7/42,st='#E4D9C2',ed='#8E7B58',wd='#A28357',sl='#787C7D';let z=0;
 const L=47.7,R=50.25,S=48.6,N=51.9,w=1.0,out=[];
 const tread=(x0,x1,y0,y1,ax,s)=>{box(x0,x1,y0,y1,Math.max(0,z-r-.055),z,st);const e=.035;/* 단끼리 5.5 cm 겹쳐 한 판으로 이음(전에는 단마다 7 mm 떠 있었음 · 장부 42) */
  if(ax=='y')box(x0+.03,x1-.03,s>0?y0:y1-e,s>0?y0+e:y1,z,z+.006,ed);else box(s>0?x0:x1-e,s>0?x0+e:x1,y0+.03,y1-.03,z,z+.006,ed)};
 const land=(x0,x1,y0,y1)=>{if(z>0)box(x0,x1,y0,y1,z-r-.055,z,st)};
 const seg=[['W',L,L+w],['N'],['E'],['S']];
 const rail=(a,b)=>{bar([a[0],a[1],a[2]+1.0],[b[0],b[1],b[2]+1.0],.025,wd);bar([a[0],a[1],a[2]+.5],[b[0],b[1],b[2]+.5],.012,sl);for(const p of [a,b])bar(p,[p[0],p[1],p[2]+1.0],.018,sl)};
 const il=L+w,ir=R-w,is=S+w,in_=N-w;
 const go=k=>{const z0=z;
  if(k==0){for(let i=0;i<5;i++){z+=r;tread(L,il,is+i*.26,is+(i+1)*.26,'y',1)}z+=r;land(L,il,in_,N);rail([il,is,z0],[il,in_,z])}
  if(k==1){const d=(ir-il)/2;for(let i=0;i<2;i++){z+=r;tread(il+i*d,il+(i+1)*d,in_,N,'x',1)}z+=r;land(ir,R,in_,N);rail([il,in_,z0],[ir,in_,z])}
  if(k==2){for(let i=0;i<5;i++){z+=r;tread(ir,R,in_-(i+1)*.26,in_-i*.26,'y',-1)}z+=r;land(ir,R,S,is);rail([ir,in_,z0],[ir,is,z])}
  if(k==3){const d=(ir-il)/2;for(let i=0;i<2;i++){z+=r;tread(ir-(i+1)*d,ir-i*d,S,is,'x',-1)}z+=r;land(L,il,S,is);rail([ir,is,z0],[il,is,z])}
  out.push([k,+z0.toFixed(2),+z.toFixed(2)])};
 box(L,R,S,N,0,.01,'#CFC2AA');

 for(let i=0;i<9;i++)go(i%4)
 const record=C.stair1910={origin:[47.6,49.1,0],top:[48.2,51.4,7],steps:42,rise:r,flights:out.map(([side,low,top])=>({side,low,top,n:side%2?3:6,width:1,tread:side%2?.275:.26})),rail:1}
 if(!arrival){
   C.text('↑  3·4관',48.21,49.15,.022,.86,.256,'U','#F3DEC1','#303743')
   C.cine199.stair=record
 }
 for(const m of children.slice(begin))m.userData.cinemaStair1910=true
}

;
/*
  Reusable visitors in metres. Y up, facing +Z, origin between both feet.
  makePerson(THREE, {id:1..10, shadow:true, castShadow:true, scale:1})
    .setPose({distance, speed, time, look, seated, hold, hand:[x,y,z]})
  Distance drives the gait and wheel rotation. Time is seconds. All animation
  runs on the caller's clock. No dependencies on the floor, scene or renderer.
  Change colours via options.coat/skin/hair/trousers/scarf/shoes (sRGB).
*/
function makePerson(THREE,options={}){
 const T=THREE,V=T.Vector3,pi=Math.PI,tau=pi*2,{cos,sin,sqrt,min,max,hypot,atan2}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const id=1+(((Math.floor(+options.id||1)-1)%10)+10)%10
 const group=new T.Group()
 group.name='visitor.'+id
 const cast=[
 // scale, coat, trousers, scarf, hair, complexion, shoes, cut, hat, style
 [1.018,0x293d54,0x4b4249,0xb64934,0x392520,0xe5ae87,0x633935,'bun',0,'swing'],
 [.634,0xe8a238,0x385166,0xf1e2c6,0x402720,0xf0b891,0xb34d33,'tails',0xb63522,'puff'],
 [1.005,0xb9694e,0x303743,0xf1e6d2,0x3d2b25,0xd8a17e,0x5d3623,'pony',0,'belt'],
 [1.061,0x604633,0x34465d,0xdacfbc,0x241c1c,0xd89d74,0xe6ddcd,'wavy',0,'flight'],
 [.992,0x8e3545,0x423c46,0xf2e2c5,0x432721,0xedb792,0x453331,'waves',0,'swing'],
 [1.034,0xb09a7b,0x39404e,0x66322e,0x8d8077,0xc98c68,0x573525,'salt',0,'mac'],
 [1.009,0x39534d,0x513f38,0xe2cca8,0x482e24,0xf0ba93,0xf3e7cb,'bob',0,'varsity'],
 [.969,0xc5ae93,0x424759,0x53736a,0x291e1a,0xb77e59,0x9a4c39,'crop',0,'puff'],
 [1.067,0x344761,0x5e5143,0x944030,0x35231f,0xd99a70,0xf3ecd8,'crop',0x445b76,'varsity'],
 [.997,0xd0ab82,0x493d47,0x704053,0x4c3026,0xe7b188,0x48322a,'bob',0x782f3e,'belt']
 ][id-1]
 const child=id===2,push=id===3,masc=[4,6,8,9].includes(id)
 const [h,k,p,s,c,f,l,style,hat,cut]=cast,scale=h*(options.scale||1)
 const coat=options.coat??k,hair=options.hair??c,skin=options.skin??f,pants=options.trousers??p,scarf=options.scarf??s,shoe=options.shoes??l
 const bronze=0xcba563,metal=0x96836a,pearl=0xf3e8d6,ink=0x26252d,sole=0x29242a
 const winter=['belt','swing','mac'].includes(cut),pack=id===8||id===9||child
 const wide=masc?.217:child?.207:.19,boot=winter&&id!==6
 const {dark,light}=(()=>{const tone=(k,t)=>[16,8,0].reduce((q,i)=>q+(min(255,Math.round((k>>i&255)*t))<<i),0)
 return {dark:(k,t=.755)=>tone(k,t),light:(k,t=1.24)=>tone(k,t)}})()
 const trim=dark(coat,.785),cloth=light(coat,1.15)
 const bones=[],part={},points=[],colours=[],faces=[],joints=[],weights=[],palette=new Map()
 let joint=0
 function bone(name){
  const b=new T.Bone();b.name=name;part[name]=b;bones.push(b);return bones.length-1
 }
 function section(name){joint=bone(name);return joint}
 const color=k=>{
  if(!palette.has(k)){
   const c=new T.Color(k);c.lerp(c.clone().convertSRGBToLinear(),.967).multiplyScalar(1.16)
   palette.set(k,c.toArray())
  }
  return palette.get(k)
 }
 const vector=a=>new V(a[0],a[1],a[2])
 function frame(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,size=1,mat=null){
  const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))
  M.scale(new V(size,size,size));M.setPosition(x,y,z);if(mat)M.premultiply(mat)
  const m=M.elements
  const local=(a,b,c,d,e,f,g)=>frame(a,b,c,d,e,f,g,M)
  function vertex(P,k,j=joint){
   const a=P[0],b=P[1],c=P[2],n=points.length/3
   points.push(a*m[0]+b*m[4]+c*m[8]+m[12],a*m[1]+b*m[5]+c*m[9]+m[13],a*m[2]+b*m[6]+c*m[10]+m[14])
   // The four lower corners drape independently over the moving knees.
   if(winter&&j===hem)j=hem+(points[n*3]>0?2:0)+(points[n*3+2]>0?1:0)
   colours.push(...color(k));joints.push(j,0,0,0);weights.push(1,0,0,0);return n
  }
  function tri(a,b,c,k){faces.push(vertex(a,k),vertex(b,k),vertex(c,k))}
  function quad(a,b,c,d,k){const i=vertex(a,k),j=vertex(b,k),l=vertex(c,k),t=vertex(d,k);faces.push(i,j,l,i,l,t)}
  function connect(rings,caps=true){
   const n=rings[0].length,A=rings[0],B=rings[rings.length-1]
   for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
    const h=(i+1)%n,a=rings[j-1],b=rings[j]
    faces.push(a[i],a[h],b[h],a[i],b[h],b[i])
   }
   if(caps)for(let i=1;i<n-1;i++)faces.push(A[0],A[i+1],A[i],B[0],B[i],B[i+1])
  }
  // Section rows are [local elevation, half width, depth, front, lateral,
  // superellipse exponent, optional bone, optional colour].
  function loft(rows,k,n=9,caps=true){
   connect(rows.map(([y,w,d,z=0,x=0,r=1,b=joint,col=k])=>Array.from({length:n},(_,i)=>{
    const a=tau*(i+.5)/n,warp=v=>Math.sign(v)*Math.pow(Math.abs(v),r)
    return vertex([x+w*warp(sin(a)),y,z+d*warp(cos(a))],col,b)
   })),caps)
  }
  function oval(x,y,z,w,h,d,k,n=8,slices=4){
   const a=vertex([x,y-h,z],k),b=vertex([x,y+h,z],k),rings=[]
   for(let j=1;j<slices;j++){
    const c=cos(pi*j/slices),s=sin(pi*j/slices)
    rings.push(Array.from({length:n},(_,i)=>vertex([x+w*s*sin(tau*i/n),y-h*c,z+d*s*cos(tau*i/n)],k)))
   }
   connect(rings,false)
   for(let i=0;i<n;i++){
    const t=(i+1)%n,A=rings[0],B=rings[rings.length-1]
    faces.push(a,A[t],A[i],B[i],B[t],b)
   }
  }
  function rod(a,b,r,k,n=5,R=r,caps=false){
   const A=vector(a),B=vector(b),ax=B.clone().sub(A).normalize()
   const u=Math.abs(ax.x)<.95?new V(1,0,0):new V(0,0,1)
   const v=u.clone().cross(ax).normalize();u.copy(ax).cross(v)
   connect([A,B].map((p,j)=>Array.from({length:n},(_,i)=>vertex(p.clone().addScaledVector(u,sin(tau*i/n)*(j?R:r)).addScaledVector(v,cos(tau*i/n)*(j?R:r)).toArray(),k))),caps)
  }
  function box(x,y,z,w,h,d,k){
   const A=[]
   for(const j of [-1,1])for(const [i,u] of [[-1,1],[1,1],[1,-1],[-1,-1]])A.push([x+i*w/2,y+j*h/2,z+u*d/2])
   for(const [a,b,c,d] of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]])quad(A[a],A[b],A[c],A[d],k)
  }
  return {local,loft,oval,rod,tri,quad,box,blob:()=>{}}
 }
 const B=frame(),{loft,oval,rod,box,tri,quad,local}=B
 const centre=section('coat'),hem=bone('hem')
 if(winter)for(const name of ['front-left','back-right','front-right'])bone(name)
 const neck=bone('head')
 const length=winter?(cut==='mac'?.28:.251):cut==='puff'?.085:.078
 const hw=wide+.025,hd=winter?.183:.163
 loft([[-.006,hw,hd,0,0,.73,hem,trim],[.002,hw+.002,hd+.002,0,0,.73,hem],[.019,hw,hd,0,0,.75,hem],
  [-.013,wide+.011,.151,0,0,.76],[.109,wide-.018,.127],[.215,wide-.016,.137,.007],
  [.317,wide-.014,.141,.007],[.388,wide,.132,.005],[.418,wide-.027,.104,.005],[.452,.088,.082]],coat,12)
 rod([0,.403,0],[0,.547,.026],.061,dark(skin,.89),10,.057,true)
 // A shaped collar. The fronts are separate from the inner layer.
 if(cut==='puff'){
  for(let i=0;i<4;i++){
   const y=-.064+.105*i,w=wide+(i===0?.011:0),d=.167-(i>0?.018:0)
   loft([[y,w-.014,d-.01],[y+.026,w+.009,d+.003],[y+.076,w+.007,d],[y+.102,w-.009,d-.011]],coat,10)
  }
  rod([0,-.06,.175],[0,.336,.151],.007,trim,5)
  box(0,.314,.165,.017,.046,.009,bronze)
 }else if(winter){
  tri([-.089,.423,.083],[.005,.177,.154],[.096,.418,.083],pearl)
  for(let i of [-1,1]){
   quad([i*.076,.437,.079],[i*.145,.353,.101],[i*.017,.145,.145],[i*.011,.204,.154],trim)
   tri([i*.124,.353,.12],[i*.079,.437,.087],[i*.017,.245,.155],cloth)
   rod([i*.10,.014,.13],[i*.17,.061,.075],.009,trim,4)
  }
  if(cut==='belt'){
   loft([[.075,wide-.004,.142],[.112,wide-.008,.14]],trim,10)
   box(.03,.096,.14,.073,.044,.01,bronze);box(.027,.096,.147,.055,.024,.009,coat)
   const knot=local(-.074,.096,.129,0,-.22,-.23)
   knot.box(0,-.08,0,.042,.17,.014,trim)
  }
  for(const i of [-1,1])for(let j=0;j<2;j++)oval(.05*i,.044+.078*j,j?.124:.139,.010,.01,.008,bronze,5,3)
  joint=hem
  for(const i of [-1,1])oval(.05*i,.083,hd-.014,.01,.01,.008,bronze,5,3)
  joint=centre
 }else{
  loft([[-.07,hw+.004,.17],[-.02,hw,.16]],trim,10)
  for(let i of [-1,1])rod([i*.097,.021,.127],[i*.156,.103,.077],.011,trim,5)
  rod([0,-.06,.168],[0,.158,.13],.006,bronze,5)
  rod([0,.158,.13],[0,.38,.148],.006,bronze,5)
  box(0,.333,.157,.016,.044,.008,metal)
  if(cut==='varsity'){
   for(let j of [0,1])loft([[-.056+.019*j,hw+.004,.173],[-.048+.019*j,hw+.003,.172]],scarf,10,false)
   for(const y of [.02,.11,.203,.275,.342])oval(.015,y,.15,.008,.008,.006,bronze,4,3)
  }
 }
 if(id!==9&&id!==4){
  loft([[.364,.126,.144,.019],[.403,.157,.157,.022],[.46,.148,.15,.012],[.488,.112,.114,.007]],scarf,12)
  const tail=local(id%2?-.069:.064,.414,.149,0,-.073,id%2?-.099:.12)
  tail.box(0,-.117,.012,.077,.23,.024,scarf)
  for(let j of [0,1])tail.box(0,-.209+.017*j,.012,.078,.008,.027,j?dark(scarf):id===1?0xdca75f:light(scarf))
  if(id===1||id===10){
   for(let j=-2;j<=2;j++)tail.rod([j*.014,-.223,.009],[j*.014+.004,-.25,.009],.004,scarf,4)
  }
 }else{
  oval(0,.405,-.084,.2,.096,.121,scarf,9,4)
  for(let i of [-1,1]){
   rod([.149*i,.41,-.088],[i*.06,.395,.13],.045,scarf,7,.033,true)
   rod([i*.05,.383,.15],[i*.05,.26,.157],.004,scarf,4)
  }
 }
 if(pack){
  const material=child?0x326f65:id===8?0x72383a:0x53382e
  const q=local(0,.212,-.175)
  q.loft([[-.198,.115,.066,0,0,.56],[-.171,.152,.091,0,0,.54],[.104,.156,.103,0,0,.58],[.171,.136,.085],[.206,.079,.046]],material,9)
  q.loft([[-.151,.109,.044,-.087,0,.56],[-.107,.134,.058,-.089,0,.59],[-.021,.126,.049,-.089,0,.56],[.004,.104,.035,-.089]],dark(material,.85),8)
  q.box(0,-.041,-.142,.196,.009,.009,bronze)
  if(child){
   for(const d of [-1,1]){
    q.tri([.021*d,.102,-.285+.175-.005],[.079*d,.139,-.111],[.075*d,.065,-.112],0xc87237)
    q.tri([.06*d,.067,-.117],[0,.037,-.117],[0,.088,-.117],pearl)
    q.oval(.028*d,.068,-.121,.007,.009,.006,ink,4,3)
   }
   q.oval(0,.081,-.10,.079,.058,.02,0xc87237,8,4)
   q.oval(0,.032,-.116,.011,.008,.007,ink,4,3)
  }
  for(let i of [-1,1]){
   let last=[i*.117,.07,-.211]
   for(const a of [[i*.124,.339,-.19],[i*.13,.438,-.086],[i*.129,.442,.036],[i*.144,.338,.105],[i*.169,.147,.074],[i*.18,.085,-.051],[i*.14,.056,-.164]]){
    rod(last,a,.022,material,6,.021,true);last=a
   }
   box(.154*i,.275,.098,.042,.029,.017,bronze)
  }
 }

joint=neck
 const G=local(0,child?.019:0,.006,0,0,0,child?1.29:1.018)
 G.loft([[-.117,.039,.049,.034],[-.092,.072,.078,.026],[-.055,.09,.092,.015],
         [-.014,.098,.103,.006],[.034,.102,.107,0],[.079,.085,.095,-.006],[.105,.04,.05,-.005]],skin,12)
 const brow=dark(hair,.86),hairHi=light(hair,1.24),long=style==='waves'||style==='bob',specs=id===4||id===6||id===8
 for(const i of [-1,1]){
  G.oval(i*.093,-.02,-.002,.018,.03,.02,skin,6,4)
  if(!masc&&!child)G.oval(i*.101,-.049,.004,.009,.012,.009,id===7?pearl:bronze,5,3)
  if(id!==8){
   G.oval(.035*i,-.017,.101,.0105,.009,.007,0x322124,6,3)
   G.oval(.034*i,-.014,.107,.0027,.0027,.0024,pearl,4,3)
  }else G.rod([.022*i,-.017,.106],[.048*i,-.017,.1],.005,ink,4,.003)
  G.rod([i*.017,.004,.106],[i*.042,.009,.1],.0032,brow,4,.005)
  G.rod([i*.042,.009,.1],[i*.062,.004,.087],.005,brow,4,.002)
  if(child)G.oval(.055*i,-.042,.087,.013,.006,.006,0xe89a79,5,3)
  if(specs){
   const N=id===6?10:8
   for(let j=0;j<N;j++){
    const pt=k=>[i*(.041+.032*cos(k*tau/N)),-.018+.023*sin(k*tau/N),.112-.01*cos(k*tau/N)]
    G.rod(pt(j),pt(j+1),.0033,id===6?0x714331:ink,4)
   }
   G.rod([i*.073,-.018,.102],[i*.103,.007,-.008],.0032,ink,4)
  }
 }
 if(specs)G.rod([-.01,-.015,.121],[.01,-.015,.121],.003,ink,4)
 G.oval(0,-.042,.105,.015,.018,.015,skin,6,4)
 const lip=masc?0x894b3a:0xa14e44
 for(const i of [-1,1])G.rod([i*.022,-.064,.102],[0,-.069,.104],.0027,lip,4,.004)
 // Tapered hairline follows the temples. Locks form a soft, asymmetric part.
 G.loft([[-.09,.074,.059,-.051],[-.031,.112,.083,-.04],[.04,.118,.122,-.023],[.095,.108,.114,-.009],[.12,.08,.085,-.005],[.132,.035,.043,-.001]],hair,12)
 if(!hat||id===10){
  const broad=style==='wavy'
  for(let i=0;i<4;i++){
   const lock=G.local(-.065+.043*i,.071+(i===0||i===3?-.011:0),.078-.025*Math.abs(i-1),.3-i*.22,0,.67-i*.25)
   lock.oval(.002,-.002,0,.057,broad?.049:.039,.057,i===0||i===2?hair:hairHi,7,4)
  }
 }
 for(let i of [-1,1]){
  G.oval(i*.094,.012,.046,.016,.048,.036,hair,6,4)
  if(long){
   const d=style==='waves'?.245:.146
   const q=G.local(i*.092,0,0,i*-.135,.05,i*.08)
   q.loft([[-d,.026,.059,-.039],[-d+.038,.045,.078,-.037],[-.077,.032,.069,-.017],[.021,.034,.068,-.021],[.065,.021,.046,-.023]],i===1?hairHi:hair,8)
   if(id===5)q.oval(-.002,-.131,.044,.027,.12,.043,hair,6,4)
  }
  if(child){
   G.oval(.094*i,-.037,-.079,.055,.059,.062,hair,7,4)
   G.rod([.093*i,-.004,-.068],[.096*i,-.014,-.076],.033,0xd79749,6)
  }
 }
 if(long)G.oval(0,style==='waves'?-.094:-.056,-.084,.124,style==='waves'?.185:.117,.075,hair,9,5)
 if(style==='bun'){
  G.oval(0,.074,-.089,.065,.044,.064,0x875641,7,4)
  G.oval(-.009,.113,-.11,.075,.072,.077,hair,9,5)
  G.oval(.017,.139,-.104,.058,.049,.065,hairHi,7,4)
  G.rod([-.096,.114,-.154],[.102,.136,-.064],.005,bronze,5)
  G.oval(.102,.136,-.064,.01,.011,.01,pearl,5,3)
 }
 if(style==='pony'){
  G.oval(0,.038,-.124,.055,.044,.052,scarf,7,4)
  G.loft([[-.244,.018,.032,-.178,.059],[-.199,.049,.047,-.159,.059],[-.135,.054,.047,-.172,.044],[-.029,.065,.059,-.166,-.004],[.032,.056,.047,-.145],[.066,.031,.04,-.136]],hair,8)
 }
 if(hat){
  if(child){
   G.loft([[.012,.127,.127],[.059,.135,.138],[.113,.116,.116,-.011],[.153,.072,.077,-.022],[.164,.026,.027,-.026]],hat,11)
   G.loft([[.014,.136,.138],[.049,.14,.147],[.061,.136,.143]],dark(hat,.875),11)
   G.oval(0,.181,-.022,.047,.044,.048,pearl,8,5)
   G.box(.024,.04,.143,.031,.021,.008,0xf6d995)
  }else if(id===9){
   G.loft([[.009,.12,.132,.002],[.076,.126,.129],[.126,.094,.096],[.15,.026,.034]],hat,12)
   G.oval(0,.015,.121,.114,.011,.094,hat,10,4)
   G.oval(0,.151,0,.014,.009,.014,trim,5,3)
   G.box(0,.058,.137,.057,.018,.006,0xcfb68c)
  }else{
   const cap=G.local(.008,.035,0,0,.049,.201)
   cap.loft([[0,.118,.13],[.029,.143,.147],[.065,.153,.149,0,.017],[.105,.118,.123,.002,.021],[.118,.045,.049,.008,.02]],hat,12)
   cap.rod([.025,.107,0],[.032,.14,.008],.01,dark(hat),6,.007,true)
  }
 }
 if(id===8){
  for(let j=0;j<10;j++){
   const pt=i=>[.125*cos(i*pi/10),.012+.135*sin(i*pi/10),-.006]
   G.rod(pt(j),pt(j+1),.015,0x414340,5,.015,true)
  }
  for(const i of [-1,1]){
   G.oval(i*.12,-.01,-.001,.036,.064,.06,ink,8,5)
   G.rod([i*.141,-.01,-.001],[i*.157,-.01,-.001],.041,0x927961,9,.039,true)
  }
 }

// The moving limbs are continuous contours across the shoulder, elbow,
 // knee and shin. Every row is evaluated in a moving joint's local frame.
 const sides=[-1,1],shoeBand=boot?dark(shoe):id===6?0x343134:0xe9e1d7
 const bagSide=id===1||id===6?-1:id===10?1:0
 const hands=[],feet=[]
 function shopping(q,w,d,h,k,r,offset=0){
  const a=w*.5,b=d*.5,t=-r
  for(const i of sides){
   q.quad([-i*a,t-h,b*i],[i*a,t-h,b*i],[i*a*.995,t,b*i*.93],[-i*a*.995,t,b*i*.93],k)
   q.quad([a*i,t-h,i*b],[a*i,t-h,-i*b],[a*i*.995,t,-i*b*.93],[a*i*.995,t,i*b*.93],dark(k,.77))
   q.box(0,t-.026,b*i*.96,w,.005,.004,k===0xf0e1c4?0x907451:bronze)
   for(const j of sides){
    const grip=[0,0,-offset],bend=[j*a*.212,-.035,b*.16*i-.72*offset]
    q.rod([j*a*.44,t-.008,b*i*.943],bend,.0056,0xb39865,5)
    q.rod(bend,grip,.0056,0xb39865,5)
   }
  }
  q.box(0,t-h,0,w,.007,d,dark(k,.75))
  q.box(0,t-.048,0,w*.98,.016,d*.881,dark(k,.63))
  for(const i of sides)q.tri([i*a*.85,t-.035,-b*.74],[0,t-.024,b*.66],[i*a*.7,t+.046,b*.3],pearl)
 }
 for(const i of sides){
  const thigh=section('hip'+i),knee=bone('knee'+i),calf=bone('shin'+i),foot=bone('sole'+i)
  const seat=masc?.095:.089,calfW=masc?.071:.063
  loft([[.012,calfW+.002,.068,0,0,.87,calf,dark(pants,.88)],
   [.026,calfW+.003,.071,0,0,.91,calf],[.132,calfW,.07,0,0,.94,calf],
   [.309,calfW+.013,.081,-.009,0,.92,calf],
   [0,calfW+.009,.08,0,0,1,knee],[-.348,calfW+.014,.087,0,0,1,thigh],
   [-.187,seat-.005,winter?.079:.093],[-.068,seat-.008,.093],[.011,seat-.012,.091]],pants,8)
  joint=foot
  const F=local(0,-.083,0,i*.075)
  F.loft([[.001,.063,.138,.052,0,.7],[.012,.069,.147,.051,0,.69],[.03,.069,.144,.053,0,.66]],shoeBand,9)
  F.loft([[.029,.069,.142,.053,0,.68],[.068,.064,.139,.052,0,.73],[.097,.065,.105,.023],[.121,.067,.079,.003]],shoe,9)
  if(boot){
   joint=calf
   loft([[-.036,.063,.082,.003,0,.84],[.012,.075,.083],[.116,.08,.084],[.159,.083,.084]],shoe,9)
   loft([[.142,.087,.088],[.159,.087,.09]],shoeBand,9)
   if(id===1||id===10)box(i*.083,.117,.016,.012,.043,.029,bronze)
  }else{
   for(let j of [0,1,2]){
    const z=.069+j*.022,y=.104-.007*j
    F.rod([-.041,y,z],[.041,y,z],.0047,id===6?sole:pearl,4,.0047,true)
   }
   F.box(0,.067,-.085,.074,.027,.013,id===6?shoe:trim)
  }
  const upper=section('arm'+i),elbow=bone('elbow'+i),fore=bone('wrist'+i),hand=bone('grip'+i)
  const armColor=cut==='varsity'?id===9?0x51667f:0xdbd0ae:coat
  loft([[.051,.05,.052,0,0,1,fore],[.099,.056,.059,0,0,1,fore],[.203,.062,.064,0,0,1,fore],
   [0,.066,.067,0,0,1,elbow],[-.246,.067,.067],[-.129,.078,.081],
   [-.042,.087,.087],[.016,.08,.078],[.051,.051,.055]],armColor,8)
  joint=fore
  loft([[.042,.05,.051],[.073,.055,.056],[.087,.057,.057]],trim,8)
  if(cut==='varsity'||cut==='flight')loft([[.051,.056,.058],[.061,.057,.059]],pearl,8,false)
  rod([0,.015,0],[0,.047,0],.033,dark(skin,.91),7,.037,true)
  joint=hand
  oval(0,0,0,.038,.049,.041,skin,7,4)
  oval(-i*.027,.014,.023,.017,.026,.019,skin,5,3)
  if(bagSide===i){
   const q=local(0,0,0,i*pi*.5)
   if(id===6)shopping(q,.362,.134,.25,0x40574e,.134)
   else{
    shopping(q.local(0,0,.03),.356,.121,.284,id===10?0x672e3e:0x934334,.133,.03)
    shopping(q.local(0,0,.155),.263,.101,.22,0xf0e1c4,.156,.155)
   }
  }
  hands.push(part['grip'+i]);feet.push(part['sole'+i])
 }
 const carries=[4,5,7].includes(id)
 if(carries)section('parcel')
 if(id===4){
  // Popcorn in a pleated two-tone carton, no printed marks.
  const slices=14,pt=(i,t)=>[(.084+t*.03)*sin(i*tau/slices),-.107+t*.226,(.084+t*.03)*cos(i*tau/slices)]
  for(let j=0;j<slices;j++){
   quad(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),j%2?0xb94834:0xf3e6ce)
   tri(pt(j,0),[0,-.107,0],pt(j+1,0),0x8e3a29)
  }
  rod([0,.113,0],[0,.128,0],.117,pearl,14,.118,true)
  oval(0,.132,0,.113,.042,.111,0xf2d392,9,4)
  for(let j=0;j<15;j++){
   const a=j*2.4,r=.09*sqrt(j/14)
   oval(r*sin(a),.166-r*.21,r*cos(a),.025,.021+.009*(j%3===0),.026,[0xf8e5b6,0xe7bb6f,0xffefc9][j%3],5,3)
  }
 }else if(id===5){
  box(0,0,0,.08,.161,.013,0x432c32)
  box(0,0,-.008,.072,.145,.004,0x859fa9);box(0,0,.007,.075,.156,.003,0x803743)
  box(.02,.056,.012,.027,.026,.006,0x30272a)
  for(const i of sides)oval(.02+i*.006,.058,.016,.004,.004,.004,metal,4,3)
 }else if(id===7){
  box(0,-.023,0,.326,.146,.231,0xc67d46)
  box(0,.044,0,.336,.047,.241,0xe2ac75)
  box(0,-.014,0,.036,.172,.246,0x803747)
  box(0,-.014,0,.341,.174,.031,0x803747)
  for(const j of sides){
   const a=[0,.073,0],b=[j*.044,.121,-j*.034],c=[j*.069,.094,-j*.042]
   rod(a,b,.011,0x914459,5);rod(b,c,.011,0x914459,6);rod(c,a,.013,0x7f3944,5)
  }
 }

 if(push){
  section('pushchair'); buildPram(B)
 }
 function buildPram(B){
 const tyre='#29282a',frame='#454344',alloy='#b39771',edge='#d3ba93',leather='#875840',
   lining='#d8c8ac',cord='#b69c79',cloth='#435f5b',fold='#314a47',hem='#70877b',
   cap='#b76140',ivory='#f2dfba',skin='#dda67d',shoe='#8b6752'
 const flat=p=>p
 let tilt=flat
 const Q=(a,b,c,d,k)=>B.quad(tilt(a),tilt(b),tilt(c),tilt(d),k),
       tri=(a,b,c,k)=>B.tri(tilt(a),tilt(b),tilt(c),k),
       rod=(a,b,r,c,n=5,R=r,end=false)=>B.rod(tilt(a),tilt(b),r,c,n,R,end)
 const tau=2*Math.PI, {cos,sin}=Math
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 function join(A,C,c,loop=true){
  for(let i=0;i<A.length-(loop?0:1);i++){
   let j=(i+1)%A.length
   Q(A[i],A[j],C[j],C[i],typeof c==='function'?c(i):c)
  }
 }
 function disk(R,P,c){for(let i=0;i<R.length;i++)tri(P,R[i],R[(i+1)%R.length],c)}
 function hoop(x,y,z,a,b,n){
  return seq(n,i=>[x+a*cos(i*tau/n),y,z-b*sin(i*tau/n)])
 }
 function soft(x,y,z,rx,ry,rz,c,n=7){
  const r0=hoop(x,y-.47*ry,z,rx*.88,rz*.88,n),r1=hoop(x,y+.47*ry,z,rx*.88,rz*.88,n)
  disk(r0.slice().reverse(),[x,y-ry,z],c);join(r0,r1,c);disk(r1,[x,y+ry,z],c)
 }
 // Rubber tread, sidewall, wheel disc, nested offset hub, and chamfered cap.
 for(const s of [-1,1]){
  for(const f of [-1,1]){
   const n=f<0?12:10,x=s*.262,z=f*.322,r=f<0?.147:.106
   const mount=joint
   section('wheel'+s+'_'+f)
   tilt=([X,Y,Z])=>[X-x,Y-r,Z-z]
   function ring(d,k){return seq(n,i=>[x+s*d,r*(1-k*cos(i*tau/n)),z+r*k*sin(i*tau/n)])}
   const inside=ring(-.023,1),outer=ring(.023,1),band=ring(.024,.68),hub=ring(.032,.28)
   disk(inside,[x-s*.024,r,z],frame)
   join(inside,outer,tyre);join(outer,band,'#343134')
   join(band,hub,(i)=>i%2?'#72726e':'#605e58')
   disk(hub,[x+s*.036,r,z],alloy)
   rod([x-s*.06,r,z],[x-s*.017,r,z],.021,frame,5)
   // Split polished spoke makes the direction of rotation visible at close range.
   for(let j of [-1,1])rod([x+s*.032,r,z],[x+s*.027,r-j*r*.59,z],.005,edge,4,.009)
   joint=mount;tilt=flat
  }
  const side=s*.208,H=[side,.499,-.011],grip=[side,1.018,-.564],elbow=[side,.759,-.294]
  // Crossing zinc-alloy chassis, steering forks, folding latch and leather grips.
  rod([side,.147,-.322],[side,.493,.132],.017,alloy,6)
  rod([s*.155,.493,.132],[s*.223,.493,.132],.022,frame,6,.024,true)
  rod([side,.106,.322],[side,.223,.301],.018,frame,5)
  rod([side,.223,.301],H,.018,alloy,6)
  rod(H,elbow,.016,frame,5);rod(elbow,grip,.014,alloy,5)
  rod([side,.17,-.293],elbow,.012,frame,5)
  rod([s*.176,.499,-.011],[s*.236,.499,-.011],.042,frame,8,.042,true)
  rod([s*.236,.499,-.011],[s*.241,.499,-.011],.026,edge,6,.023,true)
  rod([side,.606,-.065],H,.012,frame)
  rod([side,.954,-.498],grip,.017,leather)
  rod([side,.935,-.478],[side,.956,-.5],.018,edge)
  rod([side,.217,.303],[side,.248,.273],.022,frame)
  // Sling stays run from the four corners to the scissor frame.
  rod([side,.356,-.315],[s*.144,.182,-.257],.009,frame,4)
  rod([side,.325,.197],[s*.144,.182,.214],.009,frame,4)
 }
 rod([-.216,1.018,-.564],[.216,1.018,-.564],.018,leather,7,.018,true)
 rod([-.208,.147,-.322],[.208,.147,-.322],.014,frame)
 B.blob(0,.01,.32,.48,.24)
 // Sling under the seat with a folded blanket and a small kraft carrier.
 function basket(w,y,a,b){return [[-w,y,a],[w,y,a],[w,y,b],[-w,y,b]]}
 const bottom=basket(.142,.177,-.259,.214),rim=basket(.182,.305,-.296,.245)
 Q(...bottom,frame);join(bottom,rim,fold);join(rim,basket(.183,.318,-.296,.245),hem)
 B.box(.06,.31,-.132,.165,.159,.17,'#967359')
 B.box(.06,.389,-.132,.169,.012,.174,'#d5b88e')
 for(const z of [-.16,-.104]){
  rod([.02,.39,z],[.06,.436,z],.005,leather,4)
  rod([.06,.436,z],[.10,.39,z],.005,leather,4)
 }
 soft(-.082,.304,-.138,.074,.085,.122,lining)
 // Continuous seat sling with contrasting piping around padded cheek bolsters.
 const pan=[[-.26,.894,.144],[-.213,.759,.168],[-.11,.512,.165],[-.042,.476,.165],
            [.193,.471,.164],[.226,.445,.157],[.291,.335,.136],[.358,.326,.13]]
 const seatContour=([z,y,w],i)=>{const a=i<5?.079:.023
  return [[-w-.015,y-.026,z],[-w-.015,y+a,z],[-w+.023,y+a+.009,z],
          [-w+.041,y+.023,z],[w-.041,y+.023,z],[w-.023,y+a+.009,z],
          [w+.015,y+a,z],[w+.015,y-.026,z]]}
 const rows=pan.map(seatContour)
 for(let i=1;i<rows.length;i++)
  join(rows[i-1],rows[i],j=>j===1||j===5?cord:j===3?(i<6?lining:fold):j===2||j===4?hem:cloth)
 for(const i of [0,rows.length-1]){const [z,y]=pan[i];disk(rows[i],[0,y+.017,z],cloth)}
 // Infant in footed trousers and a knit jacket. The hood opens toward the face.
 soft(0,.74,-.121,.141,.162,.107,'#c1ac8b',8)
 const lower=hoop(0,.532,.093,.102,.095,8),waist=hoop(0,.6,.079,.11,.09,8),
       chest=hoop(0,.711,.033,.10,.079,8),neck=hoop(0,.748,.023,.061,.055,8)
 join(lower,waist,'#6b635e');join(waist,chest,ivory);join(chest,neck,lining);disk(neck,[0,.757,.022],lining)
 for(const s of [-1,1]){
  rod([s*.048,.566,.128],[s*.056,.536,.224],.045,'#665955',6,.041)
  soft(s*.056,.539,.217,.046,.044,.047,'#665955',6)
  rod([s*.056,.554,.212],[s*.063,.413,.248],.041,'#72635d',6,.033)
  soft(s*.063,.399,.272,.043,.048,.062,shoe,6)
  soft(s*.063,.374,.282,.043,.021,.067,'#5a4b43',6)
  // Reclining arms, ribbed cuffs and small hands on the grab rail.
  rod([s*.078,.696,.034],[s*.115,.623,.129],.043,ivory,6,.033)
  rod([s*.115,.623,.129],[s*.102,.649,.189],.034,lining,5,.028)
  soft(s*.114,.625,.129,.037,.037,.039,ivory,6)
  soft(s*.105,.651,.195,.026,.023,.028,skin,5)
  Q([s*.078,.721,.079],[s*.056,.721,.09],[s*.002,.62,.173],[s*.025,.606,.176],fold)
  Q([s*.078,.721,.079],[s*.056,.721,.09],[s*.056,.751,.027],[s*.078,.741,.028],fold)
  Q([s*.078,.741,.028],[s*.056,.751,.027],[s*.056,.711,-.055],[s*.078,.701,-.055],fold)
  rod([s*.164,.552,.145],[s*.147,.644,.194],.013,frame)
 }
 B.box(0,.615,.174,.039,.031,.012,alloy)
 rod([-.15,.645,.196],[.15,.645,.196],.013,leather,6,.013,true)
 rod([0,.711,.016],[0,.781,-.018],.044,skin,7,.039)
 const bib=hoop(0,.742,.013,.079,.077,8)
 join(hoop(0,.727,.023,.073,.076,8),bib,'#b76c49')
 join(bib,hoop(0,.764,.001,.062,.069,8),'#dc9161')
 tri([-.047,.741,.09],[.047,.741,.09],[.013,.681,.133],'#dc9161')
 // Small, tipped-up face, ears and cap with turned brim and pom-pom.
 // Reclining against the seat, looking up over the grab rail.
 const cp=cos(.52),sp=sin(.52)
 tilt=([x,y,z])=>[x,.8+cp*(y-.79)+sp*(z-.036),-.024+cp*(z-.036)-sp*(y-.79)]
 const chin=hoop(0,.766,.044,.058,.058,8),cheeks=hoop(0,.821,.048,.085,.085,8),
       temples=hoop(0,.866,.037,.077,.085,8)
 disk(chin,[0,.747,.048],skin);join(chin,cheeks,skin);join(cheeks,temples,skin)
 for(const s of [-1,1]){
  soft(s*.081,.812,.044,.017,.022,.012,skin,5)
  soft(s*.031,.838,.125,.007,.006,.005,'#372826',6)
  soft(s*.051,.817,.116,.011,.009,.007,'#d89376',6)
 }
 soft(0,.822,.132,.012,.011,.011,'#d89673',6)
 rod([-.012,.797,.116],[.012,.797,.116],.003,'#994d3b',4)
 const hat0=hoop(0,.859,.037,.089,.094,10),hat1=hoop(0,.88,.037,.093,.097,10),
       hat2=hoop(0,.926,.022,.067,.071,10)
 join(hat0,hat1,'#d28250');join(hat1,hat2,cap);disk(hat2,[0,.954,.016],cap)
 soft(-.01,.96,.013,.031,.031,.031,ivory,6)
 tilt=flat
 // Canvas hood. Each bay meets the next along a sewn rib, with a lined opening.
 const bow=(w,z,y,h,flare=0)=>seq(11,i=>{
  const a=i*Math.PI/10,p=sin(a)
  return [w*cos(a),y+h*p,z+flare*p]
 })
 const hood=[bow(.179,-.195,.665,.125,-.085),bow(.193,-.155,.669,.317,-.125),
             bow(.198,-.107,.672,.438,-.113),bow(.202,-.069,.675,.504,-.037),
             bow(.20,-.036,.677,.493,-.015),bow(.194,-.03,.678,.479,-.012)]
 const panels=['#304946','#3f6059','#587568','#476961',cord]
 for(let i=1;i<hood.length;i++)join(hood[i-1],hood[i],panels[i-1],false)
 for(const s of [-1,1]){
  const p=[s*.194,.624,-.064]
  for(let i=1;i<hood.length;i++)tri(p,hood[i-1][s<0?10:0],hood[i][s<0?10:0],panels[i-1])
  rod([s*.174,.627,-.064],[s*.209,.627,-.064],.026,alloy,6,.026,true)
 }
 for(const j of [2,3])for(let i=0;i<10;i++){
   const lift=([x,y,z])=>[x*1.004,y+.003,z]
   const a=lift(hood[j][i]),b=lift(hood[j][i+1])
   Q(a,b,[b[0],b[1],b[2]+.006],[a[0],a[1],a[2]+.006],hem)
 }
 // A parent organiser on the back of the seat. Webbing loops thread onto
 // the handle uprights, leaving the full top crossbar free for both hands.
 const pouchA=hoop(0,.613,-.336,.143,.046,8),pouchB=hoop(0,.736,-.336,.164,.059,8)
 disk(pouchA,[0,.61,-.336],fold);join(pouchA,pouchB,cloth)
 const pouchC=hoop(0,.755,-.336,.164,.059,8)
 join(pouchB,pouchC,hem);disk(pouchC,[0,.761,-.336],fold)
 for(const s of [-1,1]){
  rod([s*.147,.73,-.341],[s*.21,.814,-.352],.011,leather,4)
  rod([s*.208,.803,-.34],[s*.208,.827,-.365],.019,leather)
 }
 B.box(0,.724,-.395,.04,.055,.009,leather)
 B.box(0,.703,-.402,.032,.014,.011,edge)
}

const g=new T.BufferGeometry()
 const field=(key,attr,size)=>g.setAttribute(key,new T.Float32BufferAttribute(attr,size))
 field('position',points,3);field('color',colours,3)
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));field('skinWeight',weights,4)
 g.setIndex(faces);g.computeVertexNormals()
 // Joint-local vertices need a posed bounding volume, not the bind-pose box.
 g.boundingBox=new T.Box3(new V(-.68,0,-.55),new V(.68,2.03,push?1.5:.95))
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x090807,shininess:19})
 material.shadowSide=T.DoubleSide
 const mesh=new T.SkinnedMesh(g,material);mesh.name='tailored figure'
 const rig=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()))
 for(const j of bones)mesh.add(j)
 mesh.bind(rig,new T.Matrix4())
 mesh.castShadow=options.castShadow!==false;mesh.receiveShadow=options.receiveShadow!==false
 mesh.frustumCulled=true
 group.add(mesh);group.scale.setScalar(scale)
 let contact=null,coords=null,contactData=null
 if(options.shadow!==false){
  const count=push?8:3,i=[],uv=[],v=[]
  coords=new Float32Array(count*12);contactData=new Float32Array(count*4)
  for(let j=0;j<count;j++){
   const a=4*j
   i.push(a,a+1,a+2,a,a+2,a+3)
   uv.push(-1,1,1,1,1,-1,-1,-1)
  }
  const gg=new T.BufferGeometry()
  gg.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage))
  gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  gg.setAttribute('density',new T.BufferAttribute(contactData,1).setUsage(T.DynamicDrawUsage))
  gg.setIndex(i);gg.boundingSphere=g.boundingSphere
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'attribute float density; varying vec3 shade;void main(){shade=vec3(uv,density);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 shade; void main(){float r=dot(shade.xy,shade.xy);gl_FragColor=vec4(.075,.061,.098,shade.z*max(0.,exp(-3.8*r)-.024));}'
  })
  contact=new T.Mesh(gg,m);contact.name='sole contacts';group.add(contact)
 }
 function disk(j,x,z,w,d,t,lift=0){
  if(!contact)return
  const a=12*j,y=(options.shadowY??.017)/scale+lift
  coords[a]=x-w;coords[a+1]=y;coords[a+2]=z+d;coords[a+3]=x+w;coords[a+4]=y;coords[a+5]=z+d
  coords[a+6]=x+w;coords[a+7]=y;coords[a+8]=z-d;coords[a+9]=x-w;coords[a+10]=y;coords[a+11]=z-d
  contactData.fill(t,4*j,4*j+4)
 }
 const info=group.userData.r11={id,child,push,height:scale*(child?1.81:style==='bun'?1.735:1.67),scale,
  radius:scale*(child?.303:bagSide?.48:.302),front:scale*(push?1.41:.344),rear:scale*.29,
  triangles:faces.length/3+(contact?contact.geometry.index.count/3:0),draws:contact?2:1,
  palette:[coat,pants,hair,scarf,hat],hands:[[0,0,0],[0,0,0]],feet:[[0,0,0],[0,0,0]],planted:[false,false],seatY:.475}
 const axisY=new V(0,1,0),ground=options.footY||0
 const tmp=new V(),bend=new V(),base=new V(),pr=new V(),grip=new V(),from=new V(),to=new V()
 const rawHand=(child?[-.275,.803,.043]:[.425,.803,.083])
 const initialPhase=(id*.23606797)%1
 function align(b,origin,up){
  b.position.copy(origin)
  b.quaternion.setFromUnitVectors(axisY,tmp.copy(up).normalize())
 }
 function metrics(dest,v){
  dest[0]=v.x*scale;dest[1]=v.y*scale;dest[2]=v.z*scale
 }
 function step(pose={}){
  const {time=0,distance=0,speed=0,look=0}=pose
  const sit=clamp(pose.seatAlpha??(pose.seated?1:0),0,1),seated=sit>0
  const lean=(a,b)=>a+sit*(b-a),pushing=push&&pose.push!==false
  const walking=(!seated?clamp(Math.abs(speed)/.34,0,1):0)
  const d=distance/scale
  const cycle=pose.cycle?pose.cycle/scale:child?1.18:push?1.044:id===6?1.10:1.134
  let phase=pose.gait??(d/cycle+(options.phase??initialPhase));phase-=Math.floor(phase)
  const side=phase<.5?-1:1,u=phase*2%1,range=cycle*.25,arc=sin(pi*u),slow=sin(time*2.7+id)
  const stance=range*(1-2*u)
  const swing=range*(2*u*u*(3-2*u)-1)-.062*sin(tau*u)
  const hipX=-side*.016*arc*walking+(1-walking)*.006*slow
  const strideY=.083+sqrt(.857*.857-stance*stance-.00026)
  const hipY=ground+lean(.926+walking*(strideY-.926),.099+.475/scale)
  const sway=walking*cos(phase*tau)
  const theta=lean(pushing?.089:.037*walking,.128)+.007*slow+.189*sin(pi*sit)
  const yaw=push?.013*sway:.077*sway
  const chest=part.coat
  chest.position.set(hipX,hipY,0)
  chest.rotation.set(theta,yaw,.017*walking*sin(tau*phase)+.008*slow,'YXZ')
  if(!winter){
   part.hem.position.set(hipX,hipY-lean(length,.073),lean(-.006,.005))
   part.hem.rotation.set(lean(theta*.34,-.094),-.05*sway,walking*.021*sin(tau*phase),'YXZ')
  }
  const head=part.head
  head.position.set(0,.595+.003*slow,.031).applyQuaternion(chest.quaternion).add(chest.position)
  const glance=look+(id===1?.26:child?-.294:0)+.072*sin(time*1.41+id)+.021*sway
  const nod=id===5?.42:child?-.191:push?.213:id===1?.169:.036
  head.rotation.set(nod+.018*slow+.023*walking*(arc-.5),glance,.019*sin(time*1.31+id),'YXZ')
  disk(2,-.047,lean(.016,.281),.555,lean(.582,.68),.419,pose.terrain?pose.terrain(0,0)/scale:0)
  if(push){
   const z=.977
   part.pushchair.position.set(0,ground,z)
   let j=3
   for(const i of sides)for(const f of sides){
    const wheel=part['wheel'+i+'_'+f],r=f===-1?.147:.106
    wheel.position.set(i*.262,ground+r,z+f*.322);wheel.rotation.x=d/r
    disk(j++,i*.262,z+f*.322,.093,.164,.75)
   }
   disk(7,0,z,.483,.642,.311)
  }
  if(carries){
   const parcel=part.parcel
   parcel.position.set(0,hipY+(id===5?.251:.159),id===5?.369:.338)
   parcel.rotation.set(id===5?-.65:.044,.04*sway,0,'YXZ')
  }
  for(let j=0;j<2;j++){
   const i=sides[j],pass=side!==i,legX=i*lean(.094,.114)
   const z=lean(walking*(pass?swing:stance)+(1-walking)*i*.037,.431+i*.046)
   const rise=pass?walking*arc:0
   // Step on actual stair treads. The forward and rear portions of the
   // shoe are sampled independently so the toe clears the riser.
   const lift=pose.terrain?max(pose.terrain(legX*scale,(z-.078)*scale),pose.terrain(legX*scale,(z+.192)*scale))/scale:0
   const y=ground+.083+lift+(pose.terrain?.147:.104)*rise
   from.set(.094*i+hipX,hipY,0)
   to.set(legX,y,z)
   const dy=from.y-to.y,dz=z,norm=hypot(dy,dz)
   const b=pass||seated||lift>.025?sqrt(max(0,.857*.857-norm*norm))*.5:.005
   bend.set(lean((from.x+to.x)*.5,i*.115),lean((from.y+y)*.5+b*dz/norm,ground+.502),lean(z*.5+b*dy/norm,.425))
   if(winter){
    const drag=clamp(length*bend.z/(from.y-bend.y),-.116,.159)
    for(let f=0;f<2;f++){
     const edge=bones[hem+j*2+f]
     edge.position.set(hipX,hipY+lean(-length+.123*Math.abs(drag),f?.056:-.073),
       lean(drag*.61+(f?.025:-.032),f?.093:0))
     edge.rotation.x=lean(.01,f?-.49:0)
    }
   }
   align(part['hip'+i],from,base.subVectors(from,bend))
   align(part['shin'+i],to,base.subVectors(bend,to))
   align(part['knee'+i],bend,base.subVectors(from,to))
   const shoe=feet[j]
   shoe.position.copy(to)
   shoe.rotation.set(rise*(.16+.281*cos(pi*u)),0,0,'YXZ')
   disk(j,legX,z+.041,.181,.297,.89-.78*rise,lift)
   metrics(info.feet[j],to);info.planted[j]=rise<1e-6
   // Target wrists in the actor's own frame, with optional paired world contact
   // converted by the host. Elbows bend outward using a two-link pole vector.
   from.set(wide*i*.943,.37,.004).applyQuaternion(chest.quaternion).add(chest.position)
   const hold=pose.hold??options.hold
   const holding=hold!==false&&pose.hand!==null&&((typeof hold==='number'?hold:child?-1:id===1||hold||pose.hand?1:0)===i)
   const fixed=holding||pushing||carries
   if(holding){
    const h=pose.hand||options.hand||rawHand
    if(h.isVector3)grip.copy(h);else grip.fromArray(h)
    grip.multiplyScalar(1/scale)
   }else if(pushing){
    grip.set(i*.176,ground+1.018,.413)
   }else if(carries){
    grip.set(i*(id===5?.056:id===4?.112:.158),id===5?-.024:-.032,id===4?.004:.00)
    grip.applyQuaternion(part.parcel.quaternion).add(part.parcel.position)
   }else{
    const a=-z*(bagSide===i?.692:1.574)+.059
    grip.set(lean(i*(bagSide===i?.32:child?.28:.262)+hipX,i*(bagSide===i?.363:.139)),lean(from.y-.566*cos(a),bagSide===i?.55:.665),lean(.018+.546*sin(a),.326))
   }
   const len=from.distanceTo(grip),link=.295
   base.subVectors(grip,from).normalize()
   pr.set(i*(fixed?.59:.73),-.305,holding?-.56:-1)
   pr.addScaledVector(base,-pr.dot(base)).normalize()
   bend.lerpVectors(from,grip,.503).addScaledVector(pr,sqrt(max(.00026,link*link-len*len*.25)))
   align(part['arm'+i],from,base.subVectors(from,bend))
   align(part['wrist'+i],grip,base.subVectors(bend,grip))
   align(part['elbow'+i],bend,base.subVectors(from,grip))
   const hand=hands[j]
   hand.position.copy(grip)
   hand.rotation.set(bagSide===i?.087*sway:0,bagSide===i?.069*sway:0,0)
   metrics(info.hands[j],grip)
  }
  if(contact)for(const a of ['position','density'])contact.geometry.attributes[a].needsUpdate=true
  return group
 }
 group.setPose=step
 group.dispose=()=>{
  g.dispose();material.dispose();rig.dispose()
  if(contact){contact.geometry.dispose();contact.material.dispose()}
  group.removeFromParent()
 }
 return step(options)
}

;
// R13. Measured footprints in local cinema coordinates (x=X−260, y=18−Z, north up).
// R13/화장실/좌표_B1_17F.md (B1, 1–11); each upper level §5, 명세_7_보완 §2.
// Rectangles [west,south,east,north]. Urinal [x,y,facing,child], cubicle [rect...,exit].
// R18 adds one independent WC at 12F and keeps the 1–10 and 13–16 stall counts.
// 12/25 광수 "화장실 구조가": 영화관 북쪽(1·3번) 남자 칸의 소변기 13개가 칸 가운데 낮은 벽 세 줄에 앞뒤로 붙어 통로에 드러나 있던 것을 서쪽 벽 한 줄 8개로. 여자 14 = 남자 6 + 소변기 8.
const wc13Rooms = {
'B1':[
  {"num":"A","sex":"M","bounds":[11.8,65.6,15.2,72.6],"entrance":[13.45,65.6,1.4],"stalls":[[11.8,67.9,13.4,68.9,"E"],[11.8,68.9,13.4,69.9,"E"],[11.8,69.9,13.4,70.9,"E"],[11.8,70.9,13.4,71.9,"E"]],"urinals":[[14.95,68.35,"W",1],[14.95,69.25,"W",0],[14.95,70.15,"W",0],[14.95,71.05,"W",0],[14.95,71.95,"W",0]],"islands":[],"privacy":[12.8,66.52,15.1,66.68],"counter":[12.8,66.68,15.1,67.2],"basins":[[13.183,66.94],[13.95,66.94],[14.717,66.94]],"clean":[11.8,71.9,13.4,72.6]},
  {"num":"A","sex":"F","bounds":[9,65.6,11.8,72.6],"entrance":[10.7,65.6,1.4],"stalls":[[9.0,67.9,10.6,68.9,"E"],[9.0,68.9,10.6,69.9,"E"],[9.0,69.9,10.6,70.9,"E"],[9.0,70.9,10.6,71.9,"E"]],"urinals":[],"islands":[],"privacy":[10.0,66.52,11.7,66.68],"counter":[10.0,66.68,11.7,67.2],"basins":[[10.425,66.94],[11.275,66.94]],"clean":[9.0,71.9,10.6,72.6]},
  {"num":"B","sex":"M","bounds":[64.8,65.6,68.2,72.6],"entrance":[66.55,65.6,1.4],"stalls":[[66.6,67.9,68.2,68.9,"W"],[66.6,68.9,68.2,69.9,"W"],[66.6,69.9,68.2,70.9,"W"],[66.6,70.9,68.2,71.9,"W"]],"urinals":[[65.05,68.35,"E",1],[65.05,69.25,"E",0],[65.05,70.15,"E",0],[65.05,71.05,"E",0],[65.05,71.95,"E",0]],"islands":[],"privacy":[64.9,66.52,67.2,66.68],"counter":[64.9,66.68,67.2,67.2],"basins":[[65.283,66.94],[66.05,66.94],[66.817,66.94]],"clean":[66.6,71.9,68.2,72.6]},
  {"num":"B","sex":"F","bounds":[68.2,65.6,71,72.6],"entrance":[69.3,65.6,1.4],"stalls":[[69.4,67.9,71.0,68.9,"W"],[69.4,68.9,71.0,69.9,"W"],[69.4,69.9,71.0,70.9,"W"],[69.4,70.9,71.0,71.9,"W"]],"urinals":[],"islands":[],"privacy":[68.3,66.52,70.0,66.68],"counter":[68.3,66.68,70.0,67.2],"basins":[[68.725,66.94],[69.575,66.94]],"clean":[69.4,71.9,71.0,72.6]},
  {"num":"추가","sex":"F","bounds":[65.5,54,72,58.67],"entrance":[65.5,56.1,1.4],"stalls":[[67.3,54,68.33,55.6,"N"],[68.33,54,69.37,55.6,"N"],[69.37,54,70.4,55.6,"N"],[70.4,55.6,72,56.6,"W"],[70.4,56.6,72,57.6,"W"]],"urinals":[],"islands":[],"privacy":[66.42,55.3,66.58,57.25],"counter":[66.58,55.3,67.1,57.25],"basins":[[66.84,55.787],[66.84,56.763]],"clean":[70.4,57.6,72,58.19]},
  {"num":"서","sex":"M","bounds":[4,35,8,40.4],"entrance":[4,39.5,1.4],"stalls":[[4.0,35.0,5.2,36.6,"N"],[5.2,35.0,6.4,36.6,"N"]],"urinals":[[7.75,37.35,"W",0],[7.75,36.45,"W",0],[7.75,35.55,"W",0]],"islands":[],"privacy":[4.92,37.8,5.08,40.3],"counter":[5.08,37.8,5.6,40.3],"basins":[[5.34,38.217],[5.34,39.05],[5.34,39.883]],"clean":[6.4,37.8,8.0,40.4]},
  {"num":"서","sex":"F","bounds":[4,40.4,8,46],"entrance":[4,45.1,1.4],"stalls":[[6.4,42.4,8.0,43.4,"W"],[6.4,41.4,8.0,42.4,"W"],[6.4,40.4,8.0,41.4,"W"],[4.0,40.4,5.2,42.0,"N"],[5.2,40.4,6.4,42.0,"N"]],"urinals":[],"islands":[],"privacy":[4.92,43.4,5.08,45.9],"counter":[5.08,43.4,5.6,45.9],"basins":[[5.34,43.817],[5.34,44.65],[5.34,45.483]],"clean":[6.4,43.4,8.0,46.0]},
  {"num":"동","sex":"M","bounds":[76,0.3,86,6],"entrance":[76,1.1,1.4],"stalls":[[78.6,0.3,79.6,1.9,"N"],[79.6,0.3,80.6,1.9,"N"],[80.6,0.3,81.6,1.9,"N"],[81.6,0.3,82.6,1.9,"N"],[82.6,0.3,83.6,1.9,"N"],[83.6,0.3,84.6,1.9,"N"]],"urinals":[[78.98,5.55,"W",0],[78.98,4.65,"W",0],[78.98,3.75,"W",0],[79.5,5.55,"E",0],[79.5,4.65,"E",0],[79.5,3.75,"E",0],[81.17,5.55,"W",0],[81.17,4.65,"W",0],[81.17,3.75,"W",0],[81.69,5.55,"E",0],[81.69,4.65,"E",0],[81.69,3.75,"E",0],[83.36,5.55,"W",0],[83.36,4.65,"W",0],[83.36,3.75,"W",0],[83.88,5.55,"E",0],[83.88,4.65,"E",0],[83.88,3.75,"E",0],[85.76,5.55,"W",0],[85.76,4.65,"W",0],[85.76,3.75,"W",0]],"islands":[[79.16,3.2,79.32,6],[81.35,3.2,81.51,6],[83.54,3.2,83.7,6]],"privacy":[76.92,0.4,77.08,4.8],"counter":[77.08,0.4,77.6,4.8],"basins":[[77.34,0.84],[77.34,1.72],[77.34,2.6],[77.34,3.48],[77.34,4.36]],"clean":[84.6,0.3,86.0,1.9]},
  {"num":"동","sex":"F","bounds":[76,-6,86,0.3],"entrance":[76,-3,1.4],"stalls":[[78.6,-1.3,79.66,0.3,"S"],[79.66,-1.3,80.71,0.3,"S"],[80.71,-1.3,81.77,0.3,"S"],[81.77,-1.3,82.83,0.3,"S"],[82.83,-1.3,83.89,0.3,"S"],[83.89,-1.3,84.94,0.3,"S"],[84.94,-1.3,86.0,0.3,"S"],[78.6,-6.0,79.6,-4.4,"N"],[79.6,-6.0,80.6,-4.4,"N"],[80.6,-6.0,81.6,-4.4,"N"],[81.6,-6.0,82.6,-4.4,"N"],[82.6,-6.0,83.6,-4.4,"N"],[83.6,-6.0,84.6,-4.4,"N"]],"urinals":[],"islands":[],"privacy":[76.92,-4.7,77.08,0.2],"counter":[77.08,-4.7,77.6,0.2],"basins":[[77.34,-4.292],[77.34,-3.475],[77.34,-2.658],[77.34,-1.842],[77.34,-1.025],[77.34,-0.208]],"clean":[84.6,-6.0,86.0,-4.4]}
],
'11F':[
  {"num":"서","sex":"M","bounds":[4.05,30,7.62,34],"entrance":[4.95,34,1.4],"stalls":[[6.45,30.0,7.62,31.6,"N"]],"urinals":[[4.3,31.4,"E",1],[4.3,30.5,"E",0]],"islands":[],"privacy":[4.15,32.92,6.45,33.08],"counter":[4.15,32.4,6.45,32.92],"basins":[[4.533,32.66],[5.3,32.66],[6.067,32.66]]},
  {"num":"서","sex":"F","bounds":[7.62,32.4,10.5,36.4],"entrance":[8.52,36.4,1.4],"stalls":[[8.5,32.4,9.5,34.0,"N"],[9.5,32.4,10.5,34.0,"N"]],"urinals":[],"islands":[],"privacy":[7.72,35.32,9.5,35.48],"counter":[7.72,34.8,9.5,35.32],"basins":[[8.112,35.06],[9.087,35.06]],"clean":[7.62,32.4,8.5,34.0]},
  {"num":"동","sex":"M","bounds":[72.38,30,75.95,34],"entrance":[75.05,34,1.4],"stalls":[[72.38,30.0,73.55,31.6,"N"]],"urinals":[[75.7,31.4,"W",1],[75.7,30.5,"W",0]],"islands":[],"privacy":[73.55,32.92,75.85,33.08],"counter":[73.55,32.4,75.85,32.92],"basins":[[73.933,32.66],[74.7,32.66],[75.467,32.66]]},
  {"num":"동","sex":"F","bounds":[69.5,32.4,72.38,36.4],"entrance":[71.48,36.4,1.4],"stalls":[[70.5,32.4,71.5,34.0,"N"],[69.5,32.4,70.5,34.0,"N"]],"urinals":[],"islands":[],"privacy":[70.5,35.32,72.28,35.48],"counter":[70.5,34.8,72.28,35.32],"basins":[[70.912,35.06],[71.888,35.06]],"clean":[71.5,32.4,72.38,34.0]}
],
'standard':[
  {"num":"A","sex":"M","bounds":[9.0,65.6,12.4,72.6],"entrance":[10.4,65.6,1.4],"stalls":[[10.8,67.9,12.4,68.9,"W"],[10.8,68.9,12.4,69.9,"W"],[10.8,69.9,12.4,70.9,"W"],[10.8,70.9,12.4,71.9,"W"]],"urinals":[[9.25,68.35,"E",1],[9.25,69.25,"E",0],[9.25,70.15,"E",0],[9.25,71.05,"E",0],[9.25,71.95,"E",0]],"islands":[],"privacy":[9.1,66.52,11.4,66.68],"counter":[9.1,66.68,11.4,67.2],"basins":[[9.483,66.94],[10.25,66.94],[11.017,66.94]],"clean":[10.8,71.9,12.4,73.3],"polygon":[[10.8,71.9],[12.4,71.9],[12.4,73.3],[11.8,73.3],[11.8,72.6],[10.8,72.6]]},
  {"num":"A","sex":"F","bounds":[12.4,65.0,15.2,73.3],"entrance":[13.5,65.0,1.4],"stalls":[[13.6,67.3,15.2,68.3,"W"],[13.6,68.3,15.2,69.3,"W"],[13.6,69.3,15.2,70.3,"W"],[13.6,70.3,15.2,71.3,"W"],[13.6,71.3,15.2,72.3,"W"],[13.6,72.3,15.2,73.3,"W"]],"urinals":[],"islands":[],"privacy":[12.5,65.92,14.2,66.08],"counter":[12.5,66.08,14.2,66.6],"basins":[[12.925,66.34],[13.775,66.34]]},
  {"num":"B","sex":"M","bounds":[67.6,65.6,71.0,72.6],"entrance":[69.6,65.6,1.4],"stalls":[[67.6,67.9,69.2,68.9,"E"],[67.6,68.9,69.2,69.9,"E"],[67.6,69.9,69.2,70.9,"E"],[67.6,70.9,69.2,71.9,"E"]],"urinals":[[70.75,68.35,"W",1],[70.75,69.25,"W",0],[70.75,70.15,"W",0],[70.75,71.05,"W",0],[70.75,71.95,"W",0]],"islands":[],"privacy":[68.6,66.52,70.9,66.68],"counter":[68.6,66.68,70.9,67.2],"basins":[[68.983,66.94],[69.75,66.94],[70.517,66.94]],"clean":[67.6,71.9,69.2,73.3],"polygon":[[69.2,71.9],[67.6,71.9],[67.6,73.3],[68.2,73.3],[68.2,72.6],[69.2,72.6]]},
  {"num":"B","sex":"F","bounds":[64.8,65.0,67.6,73.3],"entrance":[66.5,65.0,1.4],"stalls":[[64.8,67.3,66.4,68.3,"E"],[64.8,68.3,66.4,69.3,"E"],[64.8,69.3,66.4,70.3,"E"],[64.8,70.3,66.4,71.3,"E"],[64.8,71.3,66.4,72.3,"E"],[64.8,72.3,66.4,73.3,"E"]],"urinals":[],"islands":[],"privacy":[65.8,65.92,67.5,66.08],"counter":[65.8,66.08,67.5,66.6],"basins":[[66.225,66.34],[67.075,66.34]]}
],
'17F':[
  {"num":"B","sex":"M","bounds":[68.2,65.6,72.2,72.6],"entrance":[69.6,65.6,1.4],"stalls":[[70.6,67.8,72.2,68.8,"W"],[70.6,68.8,72.2,69.8,"W"],[70.6,69.8,72.2,70.8,"W"],[70.6,70.8,72.2,71.8,"W"]],"urinals":[[68.45,68.35,"E",1],[68.45,69.25,"E",0],[68.45,70.15,"E",0],[68.45,71.05,"E",0],[68.45,71.95,"E",0]],"islands":[],"privacy":[68.3,66.52,70.0,66.68],"counter":[68.3,66.68,70.0,67.2],"basins":[[68.725,66.94],[69.575,66.94]],"clean":[70.6,71.8,72.05,72.6],"polygon":[[70.6,71.8],[72.05,71.8],[71.42,72.4],[71.16,72.6],[70.6,72.6]]},
  {"num":"B","sex":"F","bounds":[64.8,65.0,68.2,73.3],"entrance":[66.5,65.0,1.4],"stalls":[[64.8,67.3,66.4,68.3,"E"],[64.8,68.3,66.4,69.3,"E"],[64.8,69.3,66.4,70.3,"E"],[64.8,70.3,66.4,71.3,"E"],[64.8,71.3,66.4,72.3,"E"],[64.8,72.3,66.4,73.3,"E"]],"urinals":[],"islands":[],"privacy":[65.8,65.92,68.1,66.08],"counter":[65.8,66.08,68.1,66.6],"basins":[[66.183,66.34],[66.95,66.34],[67.717,66.34]]}
],
'cinema':[
  {"num":1,"sex":"M","bounds":[55,48,60,57.5],"entrance":[55.8,48,1.4],"stalls":[[58.4,50.3,60.0,51.3,"W"],[58.4,51.3,60.0,52.3,"W"],[58.4,52.3,60.0,53.3,"W"],[58.4,53.3,60.0,54.3,"W"],[58.4,54.3,60.0,55.3,"W"],[58.4,55.3,60.0,56.3,"W"]],"pitch1910":0.86,"urinals":[[55.27,50.95,"E",1],[55.27,51.81,"E",0],[55.27,52.67,"E",0],[55.27,53.53,"E",0],[55.27,54.39,"E",0],[55.27,55.25,"E",0],[55.27,56.11,"E",0],[55.27,56.97,"E",0]],"islands":[],"privacy":[55.1,48.92,59.0,49.08],"counter":[55.1,49.08,59.0,49.6],"basins":[[55.49,49.34],[56.27,49.34],[57.05,49.34],[57.83,49.34],[58.61,49.34]],"clean":[58.4,56.3,60.0,57.5]},
  {"num":1,"sex":"F","bounds":[50.5,48,55,57.5],"entrance":[51.3,48,1.4],"stalls":[[50.5,50.3,52.0,51.33,"E"],[53.5,50.3,55.0,51.33,"W"],[50.5,51.33,52.0,52.36,"E"],[53.5,51.33,55.0,52.36,"W"],[50.5,52.36,52.0,53.39,"E"],[53.5,52.36,55.0,53.39,"W"],[50.5,53.39,52.0,54.41,"E"],[53.5,53.39,55.0,54.41,"W"],[50.5,54.41,52.0,55.44,"E"],[53.5,54.41,55.0,55.44,"W"],[50.5,55.44,52.0,56.47,"E"],[53.5,55.44,55.0,56.47,"W"],[50.5,56.47,52.0,57.5,"E"],[53.5,56.47,55.0,57.5,"W"]],"urinals":[],"islands":[],"privacy":[50.6,48.92,54.0,49.08],"counter":[50.6,49.08,54.0,49.6],"basins":[[51.025,49.34],[51.875,49.34],[52.725,49.34],[53.575,49.34]]},
  {"num":3,"sex":"M","bounds":[55,48,60,57.5],"entrance":[55.8,48,1.4],"stalls":[[58.4,50.3,60.0,51.3,"W"],[58.4,51.3,60.0,52.3,"W"],[58.4,52.3,60.0,53.3,"W"],[58.4,53.3,60.0,54.3,"W"],[58.4,54.3,60.0,55.3,"W"],[58.4,55.3,60.0,56.3,"W"]],"pitch1910":0.86,"urinals":[[55.27,50.95,"E",1],[55.27,51.81,"E",0],[55.27,52.67,"E",0],[55.27,53.53,"E",0],[55.27,54.39,"E",0],[55.27,55.25,"E",0],[55.27,56.11,"E",0],[55.27,56.97,"E",0]],"islands":[],"privacy":[55.1,48.92,59.0,49.08],"counter":[55.1,49.08,59.0,49.6],"basins":[[55.49,49.34],[56.27,49.34],[57.05,49.34],[57.83,49.34],[58.61,49.34]],"clean":[58.4,56.3,60.0,57.5]},
  {"num":3,"sex":"F","bounds":[50.5,48,55,57.5],"entrance":[51.3,48,1.4],"stalls":[[50.5,50.3,52.0,51.33,"E"],[53.5,50.3,55.0,51.33,"W"],[50.5,51.33,52.0,52.36,"E"],[53.5,51.33,55.0,52.36,"W"],[50.5,52.36,52.0,53.39,"E"],[53.5,52.36,55.0,53.39,"W"],[50.5,53.39,52.0,54.41,"E"],[53.5,53.39,55.0,54.41,"W"],[50.5,54.41,52.0,55.44,"E"],[53.5,54.41,55.0,55.44,"W"],[50.5,55.44,52.0,56.47,"E"],[53.5,55.44,55.0,56.47,"W"],[50.5,56.47,52.0,57.5,"E"],[53.5,56.47,55.0,57.5,"W"]],"urinals":[],"islands":[],"privacy":[50.6,48.92,54.0,49.08],"counter":[50.6,49.08,54.0,49.6],"basins":[[51.025,49.34],[51.875,49.34],[52.725,49.34],[53.575,49.34]]},
  {"num":2,"sex":"M","bounds":[54,24.8,60,31],"entrance":[54,25.6,1.4],"stalls":[[56.0,29.0,57.0,31.0,"S"],[57.0,29.0,58.0,31.0,"S"],[58.0,29.0,59.0,31.0,"S"]],"urinals":[[57.3,25.3,"W",0],[57.3,26.2,"W",0],[57.3,27.1,"W",0],[57.9,25.3,"E",0],[57.9,26.2,"E",0],[57.9,27.1,"E",0],[59.83,25.3,"W",0],[59.83,26.2,"W",0],[59.83,27.1,"W",1]],"islands":[[57.52,24.8,57.68,27.6]],"privacy":[54.92,24.9,55.08,26.8],"counter":[55.08,24.9,55.6,26.8],"basins":[[55.34,25.375],[55.34,26.325]],"clean":[59.0,29.0,60.0,31.0]},
  {"num":2,"sex":"F","bounds":[54,19,60,24.8],"entrance":[54,23.6,1.4],"stalls":[[56.4,23.2,57.6,24.8,"S"],[57.6,23.2,58.8,24.8,"S"],[58.8,23.2,60.0,24.8,"S"],[54.0,19.0,55.0,20.6,"N"],[55.0,19.0,56.0,20.6,"N"],[56.0,19.0,57.0,20.6,"N"],[57.0,19.0,58.0,20.6,"N"],[58.0,19.0,59.0,20.6,"N"],[59.0,19.0,60.0,20.6,"N"]],"urinals":[],"islands":[],"privacy":[54.92,22.4,55.08,24.7],"counter":[55.08,22.4,55.6,24.7],"basins":[[55.34,22.783],[55.34,23.55],[55.34,24.317]]},
  {"num":4,"sex":"M","bounds":[36.5,38.5,42,42],"entrance":[37.3,38.5,1.4],"stalls":[[39.1,38.5,40.07,40.0,"N"],[40.07,38.5,41.03,40.0,"N"],[41.03,38.5,42.0,40.0,"N"]],"urinals":[[38.65,41.75,"S",1],[39.55,41.75,"S",0],[40.45,41.75,"S",0],[41.35,41.75,"S",0]],"islands":[],"privacy":[36.6,39.42,38.1,39.58],"counter":[36.6,39.58,38.1,40.1],"basins":[[36.975,39.84],[37.725,39.84]],"clean":[36.5,40.8,38.0,42.0]},
  {"num":4,"sex":"F","bounds":[29,38.5,36.5,42],"entrance":[35.7,38.5,1.4],"stalls":[[34.0,40.5,35.0,42.0,"S"],[33.0,40.5,34.0,42.0,"S"],[32.0,40.5,33.0,42.0,"S"],[31.0,40.5,32.0,42.0,"S"],[30.0,40.5,31.0,42.0,"S"],[29.0,40.5,30.0,42.0,"S"]],"urinals":[],"islands":[],"privacy":[35.0,39.42,36.4,39.58],"counter":[35.0,39.58,36.4,40.1],"basins":[[35.35,39.84],[36.05,39.84]],"clean":[35.0,40.7,36.5,42.0]}
],
'terrace4':[
  {"num":"4F","sex":"M","bounds":[25.6,40.2,29.5,52],"entrance":[26.5,52,1.4],"stalls":[[27.9,48.7,29.5,49.7,"W"],[27.9,47.7,29.5,48.7,"W"],[27.9,46.7,29.5,47.7,"W"],[27.9,45.7,29.5,46.7,"W"],[27.9,44.7,29.5,45.7,"W"],[27.9,43.7,29.5,44.7,"W"],[27.9,42.7,29.5,43.7,"W"]],"urinals":[[25.85,49.25,"E",1],[25.85,48.35,"E",0],[25.85,47.45,"E",0],[25.85,46.55,"E",0],[25.85,45.65,"E",0],[25.85,44.75,"E",0]],"islands":[],"privacy":[25.7,50.92,28.5,51.08],"counter":[25.7,50.4,28.5,50.92],"basins":[[26.167,50.66],[27.1,50.66],[28.033,50.66]],"clean":[27.9,40.2,29.5,42.7]},
  {"num":"4F","sex":"F","bounds":[22.5,40.2,25.6,52],"entrance":[24.8,52,1.4],"stalls":[[22.5,48.7,24.1,49.7,"E"],[22.5,47.7,24.1,48.7,"E"],[22.5,46.7,24.1,47.7,"E"],[22.5,45.7,24.1,46.7,"E"],[22.5,44.7,24.1,45.7,"E"],[22.5,43.7,24.1,44.7,"E"],[22.5,42.7,24.1,43.7,"E"],[22.5,41.7,24.1,42.7,"E"]],"urinals":[],"islands":[],"privacy":[23.5,50.92,25.5,51.08],"counter":[23.5,50.4,25.5,50.92],"basins":[[24.0,50.66],[25.0,50.66]],"clean":[22.5,40.2,24.1,41.7]}
],
'terrace6':[
  {"num":"6F","sex":"M","bounds":[22.6,40.1,25.75,52.4],"entrance":[24.9,52.4,1.4],"stalls":[[22.6,45.5,24.2,46.5,"E"],[22.6,44.5,24.2,45.5,"E"],[22.6,43.5,24.2,44.5,"E"],[22.6,42.5,24.2,43.5,"E"],[22.6,41.5,24.2,42.5,"E"]],"urinals":[[25.3,49.0,"W",1],[25.3,48.1,"W",0],[25.3,47.2,"W",0]],"islands":[],"privacy":[22.6,50.47,24.85,50.63],"counter":[22.6,50.63,24.85,51.07],"basins":[[23.2,50.85],[24.3,50.85]],"clean":[22.6,40.1,24.2,41.5]},
  {"num":"6F","sex":"F","bounds":[25.85,40.1,29.45,52.4],"entrance":[27.1,52.4,1.4],"stalls":[[27.85,48.9,29.45,49.9,"W"],[27.85,47.9,29.45,48.9,"W"],[27.85,46.9,29.45,47.9,"W"],[27.85,45.9,29.45,46.9,"W"],[27.85,44.9,29.45,45.9,"W"],[27.85,43.9,29.45,44.9,"W"],[27.85,42.9,29.45,43.9,"W"],[27.85,41.9,29.45,42.9,"W"]],"urinals":[],"islands":[],"privacy":[25.85,50.47,28.55,50.63],"counter":[25.85,50.63,28.55,51.07],"basins":[[26.4,50.85],[27.6,50.85]],"clean":[27.85,40.1,29.45,41.9]}
],

}

// A single builder in kit11. The circulation shell of retail levels is in
// section12 / the food hall. The cinema & terrace shells belong to this module.
// R19.3. One interaction layer per mounted floor. All points are in kit11 plan metres.
function controls193(C){
 if(C.autoWC193)return
 const T=C.THREE
 C.autoWC193=[]
 const active=new Set()
 C.startWC193=(d,open,now=performance.now())=>{
  d.phase193={open,from:d.open,start:now,duration:Math.max(80,(open?740:820)*Math.abs(open-d.open))}
  active.add(d);C.wakeWC193?.()
 }
 C.tickWC193=(now=performance.now())=>{
  if(!active.size)return
  for(const d of active){
   const a=d.phase193
   if(!a)continue
   // Do not close through a pedestrian who is still crossing the sill.
   if(!a.open&&C.nav?.actors.some(q=>Math.abs((q.h||0)-d.h)<1.4&&Math.hypot(q.x-d.x,q.y-d.y)<.91)){
    C.startWC193(d,1,now);continue
   }
   const k=Math.min(1,Math.max(0,(now-a.start)/a.duration))
   d.setOpen(a.from+(a.open-a.from)*k*k*(3-2*k))
   if(k===1){
    if(a.open&&now>=a.start+a.duration+5200)C.startWC193(d,0,now)
    if(!a.open){active.delete(d);d.phase193=null}
   }
  }
  if(active.size)C.wakeWC193?.()
 }
 C.bindWC193=(canvas,getCamera,wake)=>{
  C.unbindWC193?.()
  C.wakeWC193=wake
  let down=null
  function pointer(e){
   if(e.type==='pointercancel'||e.isPrimary===false||!C.scene.visible||C.photoExterior||
      (globalThis.PARKING&&globalThis.PARKING.floor?.C!==C)){down=null;return}
   if(e.type==='pointerdown'){
    down=e.button===0?[e.pointerId,e.clientX,e.clientY,e.timeStamp]:null
    return
   }
   if(!down||down[0]!==e.pointerId)return
   if(Math.hypot(down[1]-e.clientX,down[2]-e.clientY)>7||e.timeStamp-down[3]>560){down=null;return}
   if(e.type!=='pointerup')return
   down=null
   const camera=getCamera(),r=canvas.getBoundingClientRect()
   if(!camera||!r.width||!r.height)return
   const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld)
   const pixels=r.height*camera.zoom/(camera.top-camera.bottom)
   if(pixels<15)return
   const test=new T.Vector3()
   let best=Math.max(22,Math.min(64,pixels*.145)),found=null
   for(const d of C.autoWC193){
    if(!C.groups[d.zone]?.visible)continue
    for(const [x,y,h] of d.buttons){
     test.set(x,h,-y).applyMatrix4(vp)
     if(Math.abs(test.z)>1)continue
     const distance=Math.hypot(r.left+(1+test.x)*r.width/2-e.clientX,r.top+(1-test.y)*r.height/2-e.clientY)
     if(distance<=best){best=distance;found=d}
    }
   }
   if(found){e.wc193=true;found.press()}
  }
  const types=['pointerdown','pointermove','pointerup','pointercancel']
  for(const name of types)canvas.addEventListener(name,pointer,true)
  C.unbindWC193=()=>{
   for(const name of types)canvas.removeEventListener(name,pointer,true)
   C.wakeWC193=null;down=null;active.clear()
  }
 }
}
// Keep the compact cinema closet hardware, moulds, basins and accessible
// buttons. Use a separate immutable footprint schedule on ground level.
function cinemaWC199(){
 const result=[]
 for(const base of wc13Rooms.cinema.filter(a=>a.num===1)){
  const moved=JSON.parse(JSON.stringify(base)),walk=(a,b=false)=>{
   if(typeof a[0]==='number'){a[1]+=.5;if(b)a[3]+=.5}
   else for(const p of a)walk(p,b)
  }
  for(const k of ['entrance','urinals','basins'])walk(moved[k])
  for(const k of ['bounds','islands','privacy','counter','stalls','clean'])if(moved[k])walk(moved[k],true)
   // Existing rooms and numbers of fixtures remain intact. The screen
   // face starts 1.58 m inside the opening, and the turn around its end
   // is wider than the avatar grid radius (0.31 m) on both sides.
   for(const key of ['counter','privacy']){
    const b=moved[key]
    b[1]+=.66;b[3]+=.66;b[2]-=.20
   }
   for(let j=0;j<moved.basins.length;j++){
    const b=moved.basins[j],q=moved.privacy
    b[0]=q[0]+(j+.5)*(q[2]-q[0])/moved.basins.length;b[1]+=.66
   }
   const project=y=>51.66+(y-50.8)*(58-51.66)/(58-50.8)
   for(const r of [...moved.stalls,...moved.islands,...(moved.clean?[moved.clean]:[])]){
    r[1]=project(r[1]);r[3]=project(r[3])
   }
   moved.urinals.forEach((q,i)=>q[1]=51.82+.8*i)
   if(moved.urinals.length)moved.pitch1910=.8
  if(moved.sex==='F')moved.bounds[0]=50.35
  if(moved.sex==='M'){
    for(const b of moved.stalls)b[2]=Math.min(b[2],59.842)
    if(moved.clean)moved.clean[2]=59.842
   }
   result.push(moved)
 }
 result.push(
 {num:2,sex:'F',bounds:[55,11.7,60,18],entrance:[55,15.1,1.8],
  stalls:Array.from({length:5},(_,i)=>[58.34,12.8+i*1.03,59.842,13.83+i*1.03,'W']),
  urinals:[],islands:[],privacy:[56.11,13.96,56.27,16.27],counter:[56.27,13.96,56.81,16.27],basins:[[56.54,14.36],[56.54,15.12],[56.54,15.88]]},
 {num:2,sex:'M',bounds:[55,18,60,23],entrance:[55,20.9,1.8],
  stalls:[[58.33,20.74,59.842,21.82,'W'],[58.33,21.82,59.842,22.92,'W']],
  urinals:[[58.42,18.25,'N',0],[59.39,18.25,'N',1]],islands:[],
  privacy:[56.1,19.89,56.26,21.91],counter:[56.26,19.89,56.8,21.91],basins:[[56.53,20.38],[56.53,21.35]]}
 )
 for(const bank of result.filter(o=>o.num===2)){
  // Public 1F cinema bank 2. Compact rear basin deck keeps the full
  // door swing and at least 1.53 m in front of every cubicle.
  bank.privacy[0]=56.32;bank.privacy[2]=bank.counter[0]=56.48
  bank.counter[2]=56.794;bank.compact1910=true
  for(const b of bank.basins)b[0]=56.637
 }
 return result
}
// R19.10 | north service banks. The entrance and the back of the last
// compartment are fixed. Keep a continuous rear counter on the privacy screen.
function alignPrivacy1910(banks,key){
 // The four 11F rooms are only four metres deep. Keep a short privacy
 // screen on the entry axis but move the washstand to the side wall.
 if(key==='11F'&&banks)return banks.map(source=>{
  const r=JSON.parse(JSON.stringify(source)),east=r.num==='동',male=r.sex==='M'
  const mirror=x=>east?80-x:x, fix=v=>Math.round(v*1e5)/1e5
  const rect=(a,b,c,d)=>[mirror(east?c:a),b,mirror(east?a:c),d].map(fix)
  const Y=r.entrance[1],outer=male?7.555:10.432,inner=outer-.16
  const start=Y-(male?1.706:1.488),end=Y-.07
  r.screen1910=rect(male?4.264:7.688,Y-1.585,male?5.87:9.152,Y-1.532)
  r.privacy=rect(inner,start,outer,end)
  r.counter=rect(inner-.314,start,inner,end)
  r.basins=r.basins.map((_,i)=>[fix(mirror(inner-.157)),fix(start+(i+.5)*(end-start)/r.basins.length)])
  r.compact1910=true
  return r
 })
 if(!banks||!(banks===wc13Rooms.standard||key==='17F'))return banks
 const m=n=>Math.round(n*1e5)/1e5
 return banks.map(source=>{
  const r=JSON.parse(JSON.stringify(source))
  const [x,,X]=r.privacy,Y=m(r.entrance[1]+1.532)
  r.privacy=[x,Y,X,m(Y+.16)]
  r.counter=[x,m(Y+.16),X,m(Y+.474)]
  r.basins=r.basins.map(([u])=>[u,m(Y+.317)])
  r.compact1910=true
  const n=r.stalls.length,top=r.stalls[n-1][3]
  r.stalls=r.stalls.map(([a,,b,,face],i)=>[a,m(top-(n-i)*.9),b,m(top-(n-1-i)*.9),face])
  if(r.urinals.length){
   const end=r.urinals[r.urinals.length-1][1]
   r.pitch1910=.8
   r.urinals=r.urinals.map(([a,,face,child],i)=>[a,m(end-(r.urinals.length-i-1)*r.pitch1910),face,child])
  }
  return r
 })
}
// '사용 중' 표시(변기 칸·가족 화장실·수유실·피팅룸)는 어디서나 이 하나로 정함: 그 칸을 쓰는 사람이 있으면 그 사람, 없으면 null.
//  ① 칸 문을 맡은 쪽이 Occupied26.enter(칸 이름, 사람) / leave(칸 이름) 로 알림  ② 알림이 없어도 사람 몸이 그 칸 네모 안에 있으면 쓰는 중
//  칸 = {id, rect:[x0,y0,x1,y1](도면), h(바닥 높이), front:[x,y](문 앞), lamps:[표시등]}. 목록은 층마다 C.stalls26
window.Occupied26=window.Occupied26||(()=>{
 const claims=new Map(),G=window,mean=['#2FBF5A','#D93A3A'].map(c=>new THREE.Color(c).convertSRGBToLinear())
 const inside=(r,x,y,m=.06)=>x>r[0]+m&&x<r[2]-m&&y>r[1]+m&&y<r[3]-m
 // 여닫는 화장실 칸(restroom33): 사람이 들어가 문을 잠근 동안만 쓰는 중
 const moved=s=>{if(!s.rr)return null;const R=G.Restroom33?.current;if(!R)return null;if(s.rr33!==R){s.rr33=R;s.d33=null;for(const r of R.rooms)for(const d of r.parts||[])if(Math.hypot(d.p[0]-260-s.door[0],18-d.p[1]-s.door[1])<.3)s.d33=d}return s.d33}
 function who(s){
  if(G.Touch40&&s.rr){const leaf=moved(s);if(leaf&&leaf.occupant40!==undefined)return leaf.occupant40}
  if(claims.has(s.id))return claims.get(s.id)
  const live=G.People6?.live,f=live?.sim?.frames?.[live.key],mid=G.Life20?.center6
  if(s.native)return s.native.occupied?true:null
  const d33=moved(s);if(d33?.locked)return d33.user33||[...d33.refs][0]?.a||true
  if(!d33&&f&&Math.abs((G.PEOPLE_FLOOR?.[live.key]?.ground||0)-s.h)<1.6)for(const a of live.sim.active)if(a.f===f&&inside(s.rect,a.rx-260,18-a.ry))return a
  // 영화관 손님: 칸 안에 있는 동안(k='wc')은 안 그리고, 서 있던 문 앞에서 가장 가까운 칸을 씀
  for(const o of mid?.poses||[])if(o.k==='wc'&&Math.abs(o.h-s.h)<1.6&&nearest(o)===s)return o
  return null
 }
 let list=[]
 const nearest=o=>{let b=null,e=1.2;for(const s of list){if(moved(s)?.locked)continue;const d=Math.hypot(s.front[0]-o.x,s.front[1]-o.y);if(d<e){e=d;b=s}}return b}
 function tick(C){
  list=C?.stalls26||[];let n=0
  for(const s of list){const on=!!who(s);if(on===s.on)continue;s.on=on;n++;if(s.d33)s.d33.on26=on
   for(const m of s.lamps||[]){const c=mean[+on].clone();if(m.userData.tint26)m.userData.tint26(c);else{m.material=m.material.clone();m.material.color.copy(c)}}}
  if(n){C.wakeWC193?.();G.dirty=true;G.B5?.resize?.()}
  return n
 }
 return {who,tick,claims,enter(id,person=true){claims.set(id,person)},leave(id){claims.delete(id)},list:()=>list,
  forget(){list=[];claims.clear()}}
})()
;(globalThis.Left46??=[]).push(()=>Occupied26.forget())/* 칸마다 문 함수를 쥐고 있어 떠난 층이 통째로 남던 것(12/28) */
function wc13(C,key,hOverride){
 const movieBanks=key==='cinema'&&C.ground199
 const current=window.sectionFloors12?.[parseInt(key)-1]
 const revised=key.endsWith('F')&&(current?.a20||current?.wc20)
 const sourceRooms=revised?wc13Rooms.standard:movieBanks?cinemaWC199():key==='12F'?[]:wc13Rooms[key]||(/^(?:[1-9]|10|1[3-6])F$/.test(key)?wc13Rooms.standard:null)
 const rooms=alignPrivacy1910(sourceRooms,revised?'2F':key)
 if(revised)for(const r of rooms){
  r.bounds[1]=65.6;r.bounds[3]=r.sex==='F'?74.7:73.85
  r.entrance[1]=65.6
  for(const a of [r.privacy,r.counter]){let d=67.132-r.privacy[1];if(a===r.counter)d=67.292-a[1];a[1]+=d;a[3]+=d}
  r.basins.forEach(p=>p[1]=67.449)
  if(r.sex==='F'){r.stalls.forEach(p=>{p[1]+=.72;p[3]+=.72})}
  if(r.clean){r.clean[1]=r.stalls.at(-1)[3];r.clean[3]=r.clean[1]+.7}
 }
 if(!rooms)return []
 const results=C.wc13||(C.wc13=[])
 if(results.some(r=>r.key===key))return results.filter(r=>r.key===key)
 const T=C.THREE,retail=key!=='cinema'&&!key.startsWith('terrace'),under=key==='B1'
 const {layer,box,cyl,plane,bar,glow,ao,light,wall,obstacle,tally}=C
 const bronze='#8C6A43',navy='#1F2A44',chrome='#C9CCCF',porcelain='#F4F2EE',metal='#B89B6A'
 const lamp=glow('#FFE5B9',1.07),lightEdge=glow('#FFF4DB',.93)
 const bowlCache=new Map(),axis={N:[0,1],E:[1,0],S:[0,-1],W:[-1,0]},other={S:'N',W:'E',N:'S',E:'W'}
 const round=v=>Math.round(v*1e4)/1e4,centre=([x,y,X,Y])=>[(x+X)/2,(y+Y)/2]
 const union=rects=>[0,1,2,3].map(i=>(i<2?Math.min:Math.max)(...rects.map(v=>v[i])))
 const levelHeight=hOverride??(under?-5:retail?window.JYP_DATA.levels[parseInt(key,10)-1]:key==='terrace4'?17:key==='terrace6'?26:0)
 const annex={1:[[50.5,46,60,57.5]],3:[[50.5,46,60,57.5]],2:[[54,19,60,31]],4:[[29,38.5,42,42],[44,38.5,46,42]],'4F':[[22.5,40.2,29.5,52],[50.55,56.2,52.85,58.4]],/* 12/24: 6층 장애인 칸 바로 아래, 계단실 모서리에 붙임 */
   '6F':[[22.6,40.1,29.45,52.4],[50.55,56.2,52.85,58.4],[53,56.2,55.3,58.4]]} // 12/24 광수: 6층 장애인·가족 화장실을 케이크 진열대 앞에서 카페 앞 복도 쪽(4층 칸 바로 위)으로 옮김
 // The normal points out of the fixture, u to the observer's right.
 const south197=retail&&!under&&window.sectionFloors12?.[parseInt(key)-1]?.plan197?.accessible.find(e=>e.name.endsWith('(남측)'))
 const east197=retail&&!under&&window.sectionFloors12?.[parseInt(key)-1]?.plan197?.accessible.find(e=>e.name.endsWith('(동측)'))
 const groups197=!revised&&key==='12F'?['A']:[...new Set(rooms.map(r=>r.num))]
 if(movieBanks){annex[1]=[[50.35,48.5,60,58]];annex[2]=[[55,11.7,59.40,18],[59.40,14,60,18],[55,18,60,23]];annex[4]=[[43.6,38.5,46,41.6]];groups197.push(4)}
 if(south197)groups197.push('S197')
 if(east197)groups197.push('E197')
 for(const num of groups197){
  const banks=rooms.filter(r=>r.num===num),zone=retail?(under?'gate':'slice'):key!=='cinema'?'roof':num===3?'high':num===4?'main':'low'
  const H=num===3?7:levelHeight,roof=zone==='roof',up=roof||num===3
  const h=H+(roof?.043:.018),cap=retail?2.82:3
  const tile199=key==='1F',floor=tile199||movieBanks?'#CFC8BC':retail?'#CFC6B6':up?'#CFC6B6':'#8E8A84',grout=tile199||movieBanks?'#BDB5A9':retail?'#B8AE9C':up?'#B8AE9C':'#7A7670',
        stone=tile199?'#D9D1C3':retail?'#E4DCCD':up?'#E9E4DA':'#CFC6B8',seam=retail?'#B8AE9C':up?'#D6D0C4':'#BDB3A4',
        doorColor=tile199?'#5B4636':retail?'#E4DCCD':up?'#E4DCCD':navy,marble=up?'#EDEAE3':'#EDE6DA'
  const footprints=num==='E197'?[east197.room]:num==='S197'?[south197.room]:!revised&&key==='12F'?[[15.55,36.94,18.09,39.48]]:retail?banks.map(r=>r.bounds):annex[num]
  const a17=[71,65.6,73.2,67.8]
  const data={key,num,level:H,bounds:union(!revised&&key==='17F'?[...footprints,a17,[73.2,62.6,75.99,67.8]]:footprints),rooms:banks,
    female:0,male:0,urinal:0,dryer:0,childUrinal:0,washM:0,washF:0,washChild:0,cleaning:0,accessible:0,change:0,
    screens:[],doors:[],basins:[],family:[],warnings:[]}
  if(num===4)data.warnings.push('남 3칸 폭 0.965~0.970 m, 청소칸은 줄과 분리')
  if(roof){
   data.footprints=footprints
   data.bounds=footprints[0] // detached annexes have their own bounds
   data.familyRooms=0
  }
  results.push(data);tally('restrooms')
  function count(k){data[k]++;tally('wc'+num+'_'+k)}
  const seen=new Set()
  layer(zone)
  function along(x,y,f){
   const [a,b]=axis[f],p=(u=0,v=0,z=0)=>[x-b*u+a*v,y+a*u+b*v,h+z],theta=Math.atan2(a,-b)
   return {p,a,b,f,theta,
    B:(u,v,z,w,d,H,c)=>box(...p(u,v,z),a?d:w,a?w:d,H,c),
    V:(u,v,z,w,H,c)=>plane(...p(u,v,z),w,H,f,C.mtl(c)),
    A:(u,v,z,w,d,o)=>{let [X,Y,Z]=p(u,v,z);return ao(X,Y,Z,a?d:w,a?w:d,o)},
    L:(u,v,z,w,d,o)=>{let [X,Y,Z]=p(u,v,z);return light(X,Y,Z,a?d:w,a?w:d,'#FFE5B9',o)}
   }
  }
  function block([x,y,X,Y]){if(zone==='low'||zone==='main')obstacle((x+X)/2,(y+Y)/2,X-x,Y-y)}
  function flat([x,y,X,Y],z,c){if(X>x&&Y>y)plane((x+X)/2,(y+Y)/2,h+z,X-x,Y-y,'U',C.mtl(c))}
  function slab([x,y,X,Y],z,H,c){return box((x+X)/2,(y+Y)/2,h+z,X-x,Y-y,H,c)}
  function paving(r){
   const [x,y,X,Y]=r,dx=retail||up?.6:1.2
   slab(r,-.04,.04,floor)
   for(let i=x+dx;i<X-.03;i+=dx)flat([i-.0015,y,i+.0015,Y],.002,grout)
   for(let i=y+.6;i<Y-.03;i+=.6)flat([x,i-.0015,X,i+.0015],.0021,grout)
  }
  // Distinct, softly rounded inner and outer ceramic profiles share indexed
  // geometry. Vertex occlusion keeps the inner lip legible from directly above.
  function turnedCeramic(type,far){
   const id=type+(far?'-far':'')
   let g=bowlCache.get(id)
   if(!g){
    let P=[],K=[],I=[],n=far?8:14
    const rings=far?[[.64,-.97,.59],[1,0,1],[.68,.022,.89],[.001,type==='sink'?.012:-.39,.34]]
     :type==='sink'?[[.7,-.35,.65],[1,-.04,.87],[.99,.1,1],[.84,.12,.96],[.73,.013,.56],[.2,.011,.7],[.001,.012,.27]]
      :[[.52,-.99,.49],[.87,-.59,.79],[1,-.12,.91],[.98,.01,1],[.72,.035,.98],[.64,-.15,.72],[.35,-.47,.35],[.001,-.48,.29]]
    for(let j=0;j<rings.length;j++){
     let [radius,z0,k]=rings[j]
     for(let i=0;i<n;i++){
      const t=i/n*Math.PI*2,index=j*n+i,next=j*n+(i+1)%n
      P.push(Math.cos(t)*radius,z0,Math.sin(t)*radius)
      K.push(k,k,k)
      if(j)I.push(index-n,index,next,next,next-n,index-n)
     }
    }
    g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3))
    g.setIndex(I);g.computeVertexNormals();bowlCache.set(id,g)
   }
   return g
  }
  // 벽걸이 소변기 몸통 = 공용 모양 urinal26
  function urinalForm(){
   let g=bowlCache.get('urinal')
   if(g)return g
   const P=[],K=[],I=[]
   for(const {rows,k}of window.urinal26()){
    const n=rows[0].length,o=P.length/3
    rows.forEach((r,i)=>r.forEach(q=>{P.push(...q);K.push(k[i],k[i],k[i])}))
    for(let i=1;i<rows.length;i++)for(let j=1;j<n;j++){const a=o+(i-1)*n+j-1,b=a+n;I.push(a,a+1,b,b,a+1,b+1)}
   }
   g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3))
   g.setIndex(I);g.computeVertexNormals();bowlCache.set('urinal',g)
   return g
  }
  function basin(frame,u,v,z,rx,ry,dh,type){
   const m=new T.Mesh(turnedCeramic(type,false),C.mtl(porcelain))
   m.userData.farGeo=turnedCeramic(type,true)
   const [xx,yy,zz]=frame.p(u,v,z)
   m.scale.set(rx,dh,ry);m.position.set(xx,zz,-yy)
   m.rotation.y=frame.theta
   C.add(m)
  }
  function toilet(frame,v,accessible=false){
   const {B,V,A,p}=frame
   A(0,v,.002,.85,1.06,.59)
   B(0,v-.283,.135,.355,.17,.587,porcelain)
   V(0,v-.195,.635,.14,.063,chrome)
   B(0,v-.034,.06,.237,.298,.135,porcelain)
   basin(frame,0,v,accessible?.46:.425,accessible?.22:.197,.287,.32,'wc')
   B(0,v-.242,.721,.358,.143,.014,porcelain)
   cyl(...p(0,v-.249,.736),.033,.005,chrome,8)
  }
  function icon(x,y,z,f,types,hang=false,thickness=.035){
   const {p,B}=along(x,y,f),w=.308*types.length
   B(0,0,z-.146,w,thickness,.292,bronze)
   if(hang)for(let k of [-1,1])B(k*w*.35,0,z+.145,.015,.018,cap-z-.145,bronze)
   C.label('wc13.'+types,...p(0,thickness*.5+.002,z),w-.017,.272,f,(g,W,H)=>{
    g.fillStyle=navy;g.fillRect(0,0,W,H);g.scale(W/(types.length*100),H/100);g.strokeStyle=g.fillStyle='#F4F2EE';g.lineCap='round';g.lineWidth=7
    for(let i=0;i<types.length;i++){
     const type=types[i]
     g.save();g.translate(i*100,0)
     function line(...pairs){g.beginPath();pairs.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
     g.beginPath();g.arc(50,19,8,0,Math.PI*2);g.fill()
     if(type==='A'){
      line([47,33],[49,54],[71,54],[79,71]);line([49,42],[65,42]);g.beginPath();g.arc(44,61,21,.2,4.3);g.stroke()
     }else{
      const female=type==='F'
      line([31,54],[39,33],[61,33],[69,54])
      if(female){g.beginPath();g.moveTo(50,22);g.lineTo(66,66);g.lineTo(34,66);g.fill()}else g.fillRect(39,32,22,28)
      for(const dx of [-6,6])line([50+dx,52],[50+dx,83])
     }
     g.restore()
    }
   })
  }
  function wcWall(m){m.userData.wall18=true;return m}
  function edgeWall(x,y,X,Y,t=.108,H0=cap){
   // True metre extents. Terminal faces meet at an edge, not a double panel.
   wall(x,y,X,Y,h,H0,stone,t)
   const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy),a=Math.atan2(dy,dx)
   wcWall(box((X+x)/2,(Y+y)/2,h+.006,len,t+.013,.082,seam,a))
   wcWall(box((X+x)/2,(Y+y)/2,h+H0-.021,len,t+.002,.021,stone,a))
   if(roof)for(let z=.3;z<H0-.01;z+=.3)wcWall(box((x+X)/2,(y+Y)/2,h+z,len,t+.001,.003,seam,a))
   for(let s=.6;s<len-.01;s+=.6)box(x+dx*s/len,y+dy*s/len,h+.09,.003,t+.0015,H0-.1,seam,a).userData.wall18={x:(x+X)/2,y:(y+Y)/2,a}/* 줄눈은 폭보다 두께가 커서 직각 벽으로 잡혔고, 벽이 낮아져도 줄눈만 세로 막대로 남았음(12/25 눈검사) → 벽과 같은 값 */
  }
  function run(vertical,k,a,b,holes=[]){
   const segment=(x,X)=>{if(X-x>.005)vertical?edgeWall(k,x,k,X):edgeWall(x,k,X,k)}
   for(const [mid,width] of holes){
    let l=mid-width/2,r=mid+width/2
    segment(a,l);a=r
    box(vertical?k:mid,vertical?mid:k,h+2.35,vertical?.105:width,vertical?width:.105,cap-2.35,stone)
   }
   segment(a,b)
  }
  function ceiling(areas){
   layer(zone+'Lid')
   for(let [a,b,c,d] of areas){
    box((a+c)/2,(b+d)/2,H+3,c-a,d-b,.08,'#F3EEE4')
    for(let x=a+1.1;x<c-.32;x+=2.74)for(let y=b+1.47;y<d-.34;y+=2.69){
     cyl(x,y,H+2.976,.103,.024,chrome,8);cyl(x,y,H+2.974,.093,.003,lamp,8)
    }
    if(!movieBanks&&typeof fireKit12==='function'){
     const F=fireKit12(C)
     F.head(a,b,c,d,H+3)
     if(roof){
      // Detector and lamp locations in the west WC belong to its lower soffit.
      const main=a<30
      if(main&&num==='4F'){F.alarm(26,42.26,H+3);F.em(24.4,41.11,H+3)}
      else if(main){F.alarm(24.15,43,H+3);F.alarm(27.75,49.5,H+3);F.em(24.4,41.11,H+3)}
      else{F.alarm((a+c)/2,(b+d)/2,H+3);F.em(a+.43,b+.44,H+3)}
     }else{F.alarm((a+c)/2+.22,(b+d)/2+.23,H+3);F.em(a+.49,b+.44,H+3);F.em(c-.49,d-.44,H+3)}
    }
   }
   layer(zone)
  }


  // R19.3: two translating leaves, with telescopic pockets at the three 17F openings.
  function slider193(rect,x,y,face,w,id,opt={}){
   controls193(C)
   const role=opt.role||'A',family=role==='family',F=role==='F',M=role==='M'
   const pocket=F?1:M||family?-1:0
   if(family){
    // D21 cut is 1.20. A 20 cm return leaves a 1.00 m passage and two
    // 0.50 m panels within the surveyed 0.55 m pocket west of the opening.
    x-=.10;w=1
    wcWall(box(x+.603,y,h,.194,.108,2.35,stone))
   }
   const {p,B,a,b}=along(x,y,face),half=w*.5,leaves=[],buttons=[]
   const pad=F?[72.2,63.65]:M?[72.2,64.72]:family?[72.01,64.72]:[x+a*.95,y+b*.95]
   // The cinema return walls project into the outer track at x=59 and 45.
   const inner=M||key==='cinema'&&face==='S'
   const compact=key==='cinema'&&face==='S'
   const dark='#2E5A47',ring='#1E5AA8',ivory='#F7F4E8'
   function glyph(type){
    return (g,W,H)=>{
     g.scale(W/100,H/100)
     g.strokeStyle=g.fillStyle=ivory;g.lineCap='round';g.lineJoin='round'
     const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
     function line(w,...v){g.beginPath();g.lineWidth=w;for(let i=0;i<v.length;i+=2)i?g.lineTo(v[i],v[i+1]):g.moveTo(v[i],v[i+1]);g.stroke()}
     function person(x,y,k,skirt){
      g.save();g.translate(x,y);g.scale(k,k)
      dot(0,10,8);line(7,-19,49,-12,26,12,26,19,49)
      if(skirt){g.beginPath();g.moveTo(0,18);g.lineTo(18,59);g.lineTo(-18,59);g.fill()}
      else g.fillRect(-10,24,20,34)
      for(let s of [-6,6])line(7,s,54,s,78)
      g.restore()
     }
     if(type==='family'||type==='family198'){person(25,11,.90,false);person(76,11,.90,true);person(50,43,.51,false);return}
     if(type==='F'||type==='M'){person(22,8,1,type==='F');g.translate(39,12);g.scale(.67,.82)}
     dot(42,16,9)
     line(8,41,32,46,55,72,55,83,75);line(7,43,39,63,39)
     g.beginPath();g.lineWidth=8;g.arc(39,62,23,.16,4.31);g.stroke()
    }
   }
   for(const k of [-1,1]){
    B(k*(half+.015),0,0,.03,.124,2.264,bronze)
    // Hall 4 has a 0.43 m return, and the east aisle has a fixed light. Pairs of
    // 225 mm nested leaves park inside the existing side walls.
    for(const row of compact?[0,1]:[0]){
     const span=compact?half*.5:half,u=k*span*(.5+row),parts=[]
     const distance=compact?k*(half+span*.5+.006)-u:pocket?pocket*(half*1.5+(F?.003:.012))-u:k*(half+.002)
     const front=!pocket||k===-pocket
     const v=(inner?-1:1)*(front&&pocket||row?.139:.088)
     function piece(m,u,v){m.userData.wc193=true;parts.push({m,u,v})}
     function part(U,V,z,W,D,Z,c){piece(B(U,V,z,W,D,Z,c),U,V)}
     part(u,v,.019,span,.036,2.24,dark)
     part(u-k*(span*.5-.009),v,.021,.016,.040,2.234,'#B49866')
     part(u,v+.020,.034,span-.021,.004,.091,'#B4B9B7')
     part(u,v-.020,.034,span-.021,.004,.091,'#B4B9B7')
     if(!row&&(pocket?M?!front:front:k>0)){
      const t=compact?.182:role==='A'?.225:.33
      piece(C.label('wc193.door.'+role,...p(u,v+.022,1.415),t,role==='A'?t:.27,face,glyph(role)),u,v+.022)
     }
     leaves.push({k,parts,width:span,distance})
    }
   }
   // Header, short upper cover and warning beacon. Nothing crosses the sill.
   const rail=pocket||compact?1.5*w+.068:Math.min(2*w+.04,a?rect[3]-rect[1]:rect[2]-rect[0])
   const track=(inner?-1:1)*(pocket||compact?.112:.087)
   B(pocket*w*.25,track,2.269,rail,pocket||compact?.12:.084,.078,bronze)
   B(0,0,2.268,w+.046,.115,.082,stone)
   B(0,.109,2.285,.098,.118,.032,bronze)
   B(0,.18,2.286,.162,.035,.038,navy)
   const lamp26=B(0,.204,2.291,.074,.02,.028,glow('#2FBF5A',.8))// 문 위 등: 비면 초록, 사람이 들어가 잠기면 빨강(전에는 늘 호박색)
   if(pocket){
    const n=family?10:9
    for(let i=0;i<n;i++)for(let j=0;j<3;j++)
     cyl(...p((i-(n-1)/2)*.089,.312+j*.068,-.012),.021,.008,'#F2C200',8,.018)
   }
   for(const outer of [true,false]){
    // Pushplates and leaves use different depths, even at 100% opening.
    const u=outer?(F?-.63:M?-.5:half+.152):(F?-.59:M?-.68:half+.152)
    const v=outer?(F?.12:M?.20:family?.12:inner?.107:.165):M||compact?-.229:inner?-.165:-.107
    const r=outer&&M?.046:outer&&F?.067:.081,s=outer?1:-1
    const suspended=outer?!inner&&!pocket:inner
    if(suspended){
     const far=v-s*.041
     B(u,far,1.014,.032,.021,1.271,bronze)
     B(u,far-s*.024,2.272,.058,.072,.026,bronze)
    }else{
     const back=Math.abs(v)-.035
     B(u,s*(back+.05)/2,.855,r*.85,back-.05,.09,chrome)
    }
    B(u,v-s*.033,.786,2*r+.005,.021,.232,navy)
    bar(...p(u,v-s*.023,.90),...p(u,v-s*.011,.90),r,chrome,16)
    bar(...p(u,v-s*.011,.90),...p(u,v-s*.003,.90),r*.91,ring,20)
    C.label('wc193.push.'+(family?'family':'A'),...p(u,v,.90),r*1.36,r*1.36,outer?face:other[face],glyph(family?'family':'A'))
    buttons.push(p(u,v,.90))
   }
   // 14·15·17층 장애인 화장실은 표지를 문짝에 붙임. 문 위에 세우면 낮춘 벽 위로 갈색 뒷판이 보임
   if(!family&&!roof&&!(role==='A'&&(key==='14F'||key==='15F'||key==='17F'))){const extra=(retail&&!under&&key!=='17F'&&role==='A')?.484:0;icon(...p(-extra,.089,0).slice(0,2),2.515,face,role==='A'?'A':role+'A')}
   const d={id,key,num,zone,x,y,h,w,face,kind:'auto',role,privateWC:true,occupied:false,open:0,buttons,pad,leaves,
    press(){if(!this.occupied)C.startWC193(this,this.phase193?1-this.phase193.open:this.open>.5?0:1)},
    setOpen(v){
     const t=Math.max(0,Math.min(1,Number(v)||0))
     if(this.open===t)return
     this.open=t
     for(const {distance,parts} of leaves)for(const part of parts){
      const q=p(part.u+t*distance,part.v)
      part.m.position.x=q[0];part.m.position.z=-q[1]
      part.m.updateMatrix();part.m.userData.rewrite?.()
     }
     C.wakeWC193?.(true)
    }
   }
   C.doors.push(d);C.autoWC193.push(d)
   ;(C.stalls26||=[]).push({id:'등-'+id,kind:'가족·장애인 화장실 문',sex:'A',native:d,rect:[0,0,0,0],h:1e6,front:[1e6,1e6],door:[1e6,1e6],lamps:[lamp26],on:false})
   return d
  }
  function accessible(rect,x,y,face,w=.90,family198=false){
   const [l,s,r,n]=rect,entry=along(x,y,face),{p,B}=entry
   const width=entry.a?n-s:r-l,depth=entry.a?r-l:n-s
   const id='WC-'+key+'-'+num+'-A'+(data.accessible+1),occupied=false
   const opening193=slider193(rect,x,y,face,w,id,key==='17F'?{role:'family'}:family198?{role:'family198'}:{})
   count(family198?'familyRooms':'accessible');count('change')
   if(roof){
    const title=family198?'가족 화장실':'장애인 화장실'
    C.text(title,...p(0,.07,2.535),.94,.205,face,'#F4F2EE',navy)
   }
   // A compact wall-hung pan and basin share the rear service wall. One
   // grab rail is folded up. No wall, pan or rim projects into the turn.
   // Fixtures follow the room, not the door: an off-centre door used to push the pan or basin into the side wall.
   const mid=entry.a?((s+n)/2-y)*entry.a:(x-(l+r)/2)*entry.b
   const seat=mid+width/2-.455,sink=mid-width/2+.43,back=-depth+.067
   B(seat,back+.037,.209,.38,.073,.68,stone)
   B(seat,back+.14,.218,.289,.23,.207,porcelain)
   basin(entry,seat,back+.319,.452,.196,.242,.268,'wc')
   B(seat,back+.079,.711,.151,.018,.077,chrome)
   B(seat+.319,back+.312,.695,.038,.583,.04,chrome)
   B(seat+.319,back+.045,.595,.065,.075,.23,metal)
   B(seat-.319,back+.073,.698,.042,.039,.648,chrome)
   B(seat-.319,back+.038,.642,.077,.075,.116,metal)
   B(seat+.301,back+.035,1.002,.149,.052,.152,navy)
   B(seat+.301,back+.071,1.021,.106,.026,.11,'#D93A3A')
   B(seat+.301,back+.091,.185,.011,.012,.83,'#D93A3A')
   B(seat+.301,back+.091,.161,.06,.025,.04,'#D93A3A')
   B(sink,back+.179,.734,.601,.351,.064,marble)
   basin(entry,sink,back+.197,.803,.201,.138,.13,'sink')
   B(sink,back+.039,.80,.038,.044,.162,chrome)
   B(sink,back+.098,.942,.043,.155,.027,chrome)
   B(sink,back+.023,1.035,.566,.022,.793,chrome)
   const changer=along(...p(0,back,0).slice(0,2),face)
   // The folded changing table is above the rails, adjacent to the mirror.
   const table=mid+width*.5-.601
   changer.B(table,.054,1.414,.721,.102,.418,porcelain)
   changer.V(table,.108,1.623,.674,.37,marble)
   changer.V(table,.111,1.751,.226,.025,bronze)
   const turn=p(mid+(depth>2.28?0:-width/2+.827),-(depth>2.28?1.044:.823))
   data.family.push({id,...(roof?{type:family198?'family':'accessible'}:{}),bounds:rect,entry:[opening193.x,y,face,opening193.w],turn:[...turn.slice(0,2).map(round),1.5],
    toilet:[...p(seat,back+.319).slice(0,2).map(round),face],sink:p(sink,back+.197).slice(0,2).map(round),
    door:'opaque-automatic',occupied,alarm:true,rails:2})
   entry.L(mid,-depth/2,.003,width-.07,depth-.07,.20)
  }
  function familyShell18(){
   // Branch off solid slabs only. At 12F the upper void begins beyond
   // the W2 lift lobby. No partition enters the double-height space.
   const F=parseInt(key),survey=num==='E197'?[...east197.room,'N']:num==='S197'?[...south197.room,'N']:F>=8&&F<=10?[9.115,61.84,11.79,63.65,'E']:key==='B1'||F<=10?[9.115,62.72,11.79,64.53,'E']:
    F===11?[4.365,35.74,6.265,38.43,'S']:F===12?[15.55,36.94,18.09,39.48,'N']:
    [18.57,63.02,21.09,65.44,'S']
   const [l,s,r,n,f]=survey,x=f==='E'?r:(l+r)/2,y=f==='E'?(s+n)/2:f==='S'?s:n
   const rect=survey.slice(0,4),w=f==='E'?.90:F===11?.90:1.04
   paving(rect)
   run(true,l,s,n)
   run(true,r,s,n,f==='E'?[[y,w]]:[])
   run(false,s,l+.054,r-.054,f==='S'?[[x,w]]:[])
   run(false,n,l+.054,r-.054,f==='N'?[[x,w]]:[])
   accessible(rect,x,y,f,w)
   if(!under&&key!=='17F'&&key!=='14F'){
    const {p}=along(x,y,f)
    const placard='장애인 · 가족 화장실'
    const P=p(.172,.115,2.515)
    C.label('wc197.family',...P,.906,.276,f,(g,W,H)=>{
     g.fillStyle=navy;g.fillRect(0,0,W,H);g.fillStyle='#FFF8EB';g.textAlign='center';g.textBaseline='middle'
     g.font='600 '+Math.floor(W/10.9)+'px Pretendard, sans-serif'
     g.fillText(placard,W*.5,H*.5,W*.96)
    })
   }
   data.bounds=union([data.bounds,rect])
  }
  function cinemaShell(){
   const X=(y,x,X,t)=>run(false,y,x,X,t),Y=(x,y,Z,t)=>run(true,x,y,Z,t)
   for(const r of footprints)paving(r)
   if(movieBanks){
    if(num===1){
     X(48.5,50.35,59.946,[[51.3,1.4],[55.8,1.4]])
     Y(50.35,48.554,51.946);Y(55,48.554,57.934)
     icon(51.3,48.42,2.56,'S','F');icon(55.8,48.42,2.56,'S','M')
    }else if(num===2){
     Y(55,11.7,22.95,[[15.1,1.8],[20.9,1.8]])
     X(18,55.054,59.934);X(23,55.054,59.934)
     icon(54.93,15.1,2.56,'W','F');icon(54.93,20.9,2.56,'W','M')
     // The eastern glazing itself closes the south-east wedge. Finish it
     // right up to the EV return without drawing over the lift opening.
     const wedge=[[57,11.7],[57,PLAN.arc(57)]]
     for(let i=1;i<=24;i++){const x=57+3*Math.sin(i*Math.PI/48);wedge.push([x,PLAN.arc(x)])}
     wedge.push([59.4,14],[59.4,11.7])
     shape11(C,wedge,[],h,.04,floor)
    }else if(num===4){
     X(38.5,43.6,46,[[44.8,1.04]]);X(41.6,43.6,46)
     Y(43.6,38.554,41.546);Y(46,38.554,41.546)
     accessible([43.6,38.5,46,41.6],44.8,38.5,'S',1.04)
    }
    ceiling(footprints);return
   }
   if(num===1||num===3){
    X(46,50.5,60,[[53.2,2.4],[59,.9]]);X(57.5,50.5,60)
    Y(60,46,57.5);Y(50.5,46,57.5)
    X(48,50.5,60,[[51.3,1.4],[55.8,1.4]])
    Y(55,48,57.5);Y(56,46,48,[[47,.9]]);Y(58,46,48)
    accessible([56,46,58,48],56,47,'W')
    accessible([58,46,60,48],59,46,'S')
    icon(53.2,45.77,2.71,'S','FMA',true)
   }else if(num===2){
    X(19,54,60);X(31,54,60);Y(60,19,31)
    Y(54,19,31,[[23.6,1.4],[25.6,1.4],[30,.9]])
    X(24.8,54,60);X(29,54,56);Y(56,29,31)
    accessible([54,29,56,31],54,30,'W')
    icon(53.725,24.77,2.71,'W','FMA',true)
   }else if(num===4){
    X(38.5,29,42,[[35.7,1.4],[37.3,1.4]])
    X(42,29,42);Y(29,38.5,42);Y(36.5,38.5,42);Y(41.946,38.5,42)
    X(38.5,44,46,[[45,.9]]);X(42,44,46);Y(44.054,38.5,42);Y(45.946,38.5,42)
    accessible([44,38.5,46,42],45,38.5,'S')
    icon(36.5,38.23,2.71,'S','FMA',true)
   }else if(roof){
    // Both banks open north. The 6F divider occupies the surveyed 100 mm
    // between them. Flush jambs keep the west bridge's full 3 m approach.
    const [l,s,r,n]=footprints[0],middle=num==='6F'?25.8:25.6
    const entrances=banks.map(b=>[b.entrance[0],b.entrance[2]]).sort((a,b)=>a[0]-b[0])
    X(s+.054,l,r);X(n,l,r,entrances)
    Y(l+.054,s+.108,n-.054);Y(r-.054,s+.108,n-.054)
    edgeWall(middle,s+.108,middle,n-.054,num==='6F'?.10:.108)
    for(const b of banks)icon(b.entrance[0],n+.076,2.64,'N',b.sex)
    // The 4F accessible entrance faces the east bridge. On 6F, two distinct
    // north-facing entrances serve the accessible and family rooms.
    for(const [i,rect] of footprints.slice(1).entries()){
     const [u,v,U,V]=rect,x=(u+U)*.5,north=true/* 12/24: 4층도 문을 북쪽 복도로 */,gap=[[x,1]]
     X(v,u+.054,U-.054,north?[]:gap);X(V,u+.054,U-.054,north?gap:[])
     Y(u,v-.054,V+.054);Y(U,v-.054,V+.054)
     accessible(rect,x,north?V:v,north?'N':'S',1,i===1)
    }
    // 12/24: 칸의 카페 쪽 등 벽(남쪽 면)을 카페 벽 색으로. 벽 조각(wall18)이라 벽 낮춰 보기에서 칸 벽과 같이 낮아짐
    const back=footprints.slice(1)
    if(back.length){
     const a=Math.min(...back.map(r=>r[0]))-.054,b=Math.max(...back.map(r=>r[2]))+.054,y0=back[0][1]-.054,six=num==='6F'
     wcWall(box((a+b)/2,y0-.011,h+.02,b-a,.02,cap-.02,six?'#E8C4C0':'#EFE4D2'))
     wcWall(box((a+b)/2,y0-.018,h+.02,b-a,.034,six?.897:.12,six?'#F4EFEA':'#C9A577'))
     wcWall(box((a+b)/2,y0-.027,h+(six?.91:1),b-a,.05,.032,six?'#C2A06B':'#C9A577'))
    }
   }
   ceiling(footprints)
  }
  // R19.3 • 17F option 2. Metres on the 17F drawing, x = X-260, y = 18-Z.
  function twin193(){
   data.family[0].role='family'
   const curves=[
    [[75.99,62.6],[75.94,63.58],[75.841957,64.4]],
    [[75.841957,64.4],[75.83,64.5],[75.67,65.41],[75.42,66.3],[75.11,67.17],[74.850588,67.8]],
    [[74.850588,67.8],[74.76,68.02],[74.34,68.85],[73.86,69.64],[72.73,71.1],[72.2,71.66]]]
   const grab='#2B3A4A',alarm='#D7263D',service='#76766F',wash='#B1C5C6'
   const strip=glow('#FFBA79',.91)
   // The shelf encloses a wall outlet. No cut, pipe or riser runs below 17F.
   const rail=(p,q,d,c)=>bar(...p,...q,d,c,9)
   for(const [i,curve] of curves.entries()){
    const x=i===2?72.2:73.2,lo=curve[0][1],hi=curve[curve.length-1][1]
    const top=[[x,lo],...curve];if(i<2)top.push([x,hi])
    shape11(C,top,[],h,.027,i===2?service:floor)
    if(i===2)continue
    const depth=i?.20:.35
    function cutAt(y){
     const j=curve.findIndex(q=>q[1]>=y)
     if(j<=0)return curve[0][0]
     const [u,v]=curve[j-1],[U,V]=curve[j]
     return u+(U-u)*(y-v)/(V-v)
    }
    for(let j=1;j<9;j++){
     const xx=x+j*.6,yy=lo+j*.6
     if(yy<hi-.02)flat([x,yy-.0015,cutAt(yy)-depth,yy+.0015],.002,grout)
     if(xx>curve[0][0]-depth)continue
     let end=hi
     for(let n=1;n<curve.length;n++){
      const [u,v]=curve[n-1],[U,V]=curve[n]
      if(xx<=u-depth&&xx>=U-depth)end=v+(V-v)*(u-depth-xx)/(u-U)
     }
     flat([xx-.0015,lo,xx+.0015,end],.0021,grout)
    }
    // Mitered shelf follows the surveyed glass (no stepped box ends).
    const band=(d,D)=>[...curve.map(([x,y])=>[x-d,y]),...curve.map(([x,y])=>[x-D,y]).reverse()]
    shape11(C,band(depth,.152),[],h+.851,.852,stone)
    shape11(C,band(depth+.009,.145),[],h+.88,.029,marble)
    shape11(C,band(depth+.003,depth-.009),[],h+.076,.076,seam)
    shape11(C,band(.185,.153),[],h+.884,.004,strip)
    for(let j=1;j<curve.length;j++){
     const [u,v]=curve[j-1],[U,V]=curve[j]
     rail([u-(i?.168:.22),v,h+.23],[U-(i?.168:.22),V,h+.23],i?.027:.049,service)
    }
   }
   // Female pan backs onto curved service lining. Men's outlet into north PS.
   function pan(x,y,face){
    const frame=along(x,y,face),{B,p}=frame
    toilet(frame,.37,true)
    rail(p(0,.015,.24),p(0,.29,.24),.054,chrome)
    rail(p(-.402,.143,.714),p(-.402,.904,.714),.019,grab)
    for(const v of [.143,.904])rail(p(-.451,v,.714),p(-.40,v,.714),.019,grab)
    rail(p(-.402,.82,.71),p(-.402,.82,1.22),.019,grab)
    rail(p(-.451,.82,1.22),p(-.402,.82,1.22),.019,grab)
    B(.349,.039,.584,.088,.079,.19,chrome)
    for(let v of [.074,.159])rail(p(.349,v,.686),p(.349,v,1.341),.018,grab)
    rail(p(.349,.074,1.34),p(.349,.159,1.34),.018,grab)
    B(.349,.098,.685,.049,.157,.083,grab)
    for(const z of [.75,.20]){
     B(-.433,.505,z-.073,.035,.145,.146,porcelain)
     B(-.408,.505,z-.052,.018,.104,.104,alarm)
     B(-.398,.505,z-.024,.006,.012,.048,porcelain)
    }
   }
   function sink(x,y,face){
    const frame=along(x,y,face),{B,p,V}=frame
    // Knee space under the wall-hung vanity, with flush wall drain.
    B(0,.207,.746,.55,.412,.048,marble)
    basin(frame,0,.232,.795,.212,.149,.098,'sink')
    B(0,.055,.796,.029,.038,.132,chrome);B(0,.129,.917,.029,.177,.026,chrome)
    B(0,.205,.784,.034,.024,.047,chrome)
    B(0,.016,.983,.514,.031,.739,bronze)
    V(0,.034,1.352,.488,.713,wash)
    for(const u of [-.235,.235])B(u,.04,1.016,.012,.011,.676,lightEdge)
    return p(0,.232).slice(0,2)
   }
   const ladyPanX=75.94-.11*(63.90-63.58)/.92-.35
   pan(ladyPanX,63.9,'W');pan(73.7,67.75,'S')
   const fs=sink(73.25,62.925,'E'),ms=sink(75.166,64.45,'N')
   for(const [role,rect,entry,turn,seat,bowl] of [
    ['F',[73.25,62.6,75.6,64.35],63.70,[74.05,63.48,1.50],[round(ladyPanX-.37),63.9,'W'],fs],
    ['M',[73.25,64.45,75.6,67.75],65.00,[74.20,65.80,1.50],[73.7,67.38,'S'],ms]
   ]){
    const id='WC-17F-B-'+(role==='F'?'W':'M')
    slider193(rect,73.2,entry,'W',.9,id,{role})
    count('accessible')
    data.family.push({id,role,bounds:rect,entry:[73.2,entry,'W',.9],turn,toilet:seat,sink:bowl.map(round),
      door:'opaque-automatic',occupied:false,alarm:true,alarmHeights:[.75,.20],rails:2})
    light(turn[0],turn[1],h+.003,1.62,1.69,'#FFE5B9',.14)
   }
   // PS turns the two drains behind a sealed wall. Service side only.
   for(const [x,y,r]of [[72.58,68.19,.117],[72.964,68.19,.071],[73.7,68.19,.086],[72.48,69.37,.059]]){
    cyl(x,y,h,r,3.17,service,10)
    for(const z of [.08,.74,2.34,2.96])cyl(x,y,h+z,r+.012,.047,chrome,10)
   }
   rail([73.7,67.728,h+.24],[73.7,68.19,h+.24],.053,chrome)
   rail([74.68,67.8,h+.23],[74.48,68.19,h+.23],.046,service)
   rail([74.48,68.19,h+.23],[72.58,68.19,h+.23],.046,service)
   data.ps193={west:72.25,south:67.85,north:71.4,guestAccess:false,slabOpenings:0}
  }
  function retailShell(){
   // The gender partition terminates at the washroom footprint even when an independent room extends beyond it.
   const [a,b,c,d]=union(footprints)
   function customerFloor([x,y,X,Y]){
    if(y!==65)return paving([x,y,X,Y])
    paving([x,65.6,X,Y])
    paving([num==='A'?x:65.5,65,num==='A'?14.5:X,65.6])
   }
   // The B1 freight passage and 17F washrooms follow the diagonal outer wall.
   if(under&&num==='추가')shape11(C,[[65.5,54],[72,54],[72,58.67],[65.5,57.11]],[],h,.028,floor)
   else if(key==='17F'){
    customerFloor(banks[1].bounds);paving(a17)
    paving([68.2,65.6,71,67.8]);paving([68.2,67.8,70.6,72.6])
    shape11(C,[[70.6,67.8],[72.2,67.8],[72.2,71.7],[72.05,71.8],[71.42,72.4],[71.16,72.6],[70.6,72.6]],[],h,.028,floor)
    accessible(a17,72.1,65.6,'S',1.2)
    twin193()
   }else for(const r of footprints)customerFloor(r)
   if(under&&(num==='동'||num==='서')){
    const y=num==='동'?.3:40.4
    edgeWall(a,y,c,y)
   }else if(banks.length===2){
    const x=Math.min(...banks.map(v=>v.bounds[2]))
    if(!under&&parseInt(key,10)<=11){
     // Meet the faces of the two return walls, not their centre lines.
     // The through-wall continues only in the uncut view.
     const y0=b===65?65.644:30.255,y1=d-.044,limit=1.8-(h-H)
     edgeWall(x,y0,x,y1,.10,limit-.021)
     wcWall(box(x,(y0+y1)/2,H+1.779,.102,y1-y0,.021,'#3A2F25'))
     layer('sliceLid')
     wcWall(box(x,(y0+y1)/2,H+1.8,.10,y1-y0,cap-limit,stone))
     layer(zone)
    }else edgeWall(x,b===65?65.6:b,x,d,.10)
    if(wc13Rooms.standard===rooms){
     paving([num==='A'?11.8:67.6,72.6,num==='A'?12.4:68.2,73.3])
    }
   }
   if(num!=='동'&&num!=='서'&&num!=='추가'){
    const x=(banks[0].entrance[0]+banks[1].entrance[0])/2
    icon(x,b-.24,2.53,'S',key==='17F'?'FMA':'FM',true)
   }else if(key==='11F')for(const r of banks)icon(r.entrance[0],r.entrance[1]+.083,2.53,'N',r.sex,true)
  }
  function inlay(frame,u,v,z,w,H){
   const {p,f}=frame
   C.label('wc13.mirror',...p(u,v,z),w,H,f,(g,b,d)=>{
    let grad=g.createLinearGradient(0,d,b,0)
    for(let [r,c] of [[0,'#B8ACA0'],[.31,'#B4B6B6'],[.38,'#D8D7D0'],[.48,'#C9CCCF'],[.71,'#A3A6A9'],[1,'#CCC7C1']])grad.addColorStop(r,c)
    g.fillStyle=grad;g.fillRect(0,0,b,d)
    g.fillStyle='#FFF9E750';g.fillRect(0,0,b,d*.019)
    g.fillStyle='#FFF9E730'
    for(let i=0;i<4;i++)g.fillRect((.06+i*.27)*b,0,.017*b,d)
   })
  }
  function vanity(r){
   const {basins,sex,entrance}=r
   // 11-1. Only exposed terminal edges are scribed to the limestone.
   // The original basin and faucet centres remain in their plan positions.
   const scribe=([x,y,X,Y])=>key==='11F'?[Math.max(4.26,x),y,Math.min(75.74,X),Y]:[x,y,X,Y]
   const privacy=scribe(r.privacy),counter=scribe(r.counter),[x,y,X,Y]=privacy,[x0,y0,x1,y1]=counter
   const [mx,my]=centre(privacy),[cx,cy]=centre(counter)
   const f=X-x>Y-y?(cy>my?'N':'S'):(cx>mx?'E':'W'),out=other[f]
   const rear=along(mx,my,f),entry=along(mx,my,out),{B,V,A,L,p,a,b}=rear
   const w=Math.max(X-x,Y-y),d=Math.min(x1-x0,y1-y0),u=w/basins.length
   const entryMid=entrance[0],entryY=entrance[1]
   wcWall(slab(privacy,0,2.07,stone));wcWall(B(0,0,2.07,w,.164,.03,bronze))
   wcWall(B(0,0,.001,w,.175,.092,seam))
   // One continuous rear splash, mirror and stone counter per room.
   B(0,.095,.8,w-.006,.031,.198,marble)
   B(0,.099,1.019,w-.049,.028,.951,bronze)
   inlay(rear,0,.1145,1.502,w-.084,.885)
   B(0,.128,1.984,w-.08,.046,.035,lamp)
   V(0,.126,1.02,w-.09,.022,lamp)
   for(let i=1;i<basins.length;i++)V(-w/2+i*u,.116,1.505,.011,.9,metal)
   // §5 adds one 650 mm child station to the upper men's counter.
   // 2~5층 여자 화장실도 도면의 어린이 세면대(바깥벽 쪽 끝, 0.65 m)를 낮춘다. 전에는 두 개 다 0.8 m였다.
   const lowF=!under&&/^[2-5]F$/.test(key)&&r.sex==='F'&&basins.length>1
   const lowered=lowF||!under&&retail&&parseInt(key,10)>=13&&r.sex==='M'
   const kidAtFirst=lowF?Math.abs(basins[0][0]-40)>Math.abs(basins.at(-1)[0]-40):Math.abs(basins[0][0]-entryMid)<Math.abs(basins.at(-1)[0]-entryMid)
   const kidSign=((kidAtFirst?basins[0]:basins.at(-1))[0]-cx)*(-b)>0?1:-1
   const kad=lowered?u:0
   function top(U,W,z){
    B(U,.08+d*.5,z-.075,W,d,.075,marble)
    B(U,.08+d-.009,z-.075,W,.017,.014,bronze)
    B(U,.08+d*.5,z-.087,W-.058,d-.05,.014,lamp)
    B(U,.08+d*.38,.165,W-.02,d*.77,z-.252,stone)
    B(U,.08+d*.32,.022,W-.036,d*.62,.143,seam)
    B(U,.08+d-.009,z-.011,W,.021,.01,porcelain)
   }
   top(-kidSign*kad/2,w-kad,.8)
   if(lowered)top(kidSign*(w-u)/2,u,.65)
   for(let [i,[X0,Y0]] of basins.entries()){
    let t=(X0-mx)*(-b)+(Y0-my)*a,kid=lowered&&i===(kidAtFirst?0:basins.length-1),z=kid?.65:.8,s=kid?.75:1,
        q=(X0-mx)*a+(Y0-my)*b
    count('wash'+sex);if(kid)count('washChild')
    data.basins.push({pos:[X0,Y0,h+z],kid,face:f})
    basin(rear,t,q,z+.006,.226*s,(r.compact1910?.115:.154)*s,.17,'sink')
    cyl(...p(t,q,z+.009),.017,.004,chrome,8)
    B(t,.153,z,.045,.04,.165*s,chrome);B(t,.219,z+.15*s,.04,.157,.029,chrome)
    B(t,.288,z+.132*s,.036,.031,.024,chrome)
    if(i>0){
     const left=t-u*.5*Math.sign(a||-b)
     B(left,.175,.801,.071,.067,.105,porcelain)
     B(left,.195,.918,.019,.071,.02,bronze)
    }
   }
   A(0,.28,.001,w+.75,1.28,.37);L(0,.805,.001,w+.54,1.2,.245)
   if(!r.screen1910&&X-x>Y-y&&/^[EW]$/.test(r.stalls[0]?.[4])){
    const E=r.stalls[0][4]==='W',dry=along(E?r.bounds[0]+.054:r.bounds[2]-.054,cy>my?y1+.21:y0-.21,E?'E':'W')
    dry.B(0,.085,1.02,.27,.17,.36,'#D9DCDD');dry.B(0,.095,.985,.21,.12,.035,'#3A3F46');dry.B(0,.172,1.24,.07,.006,.03,glow('#7FD6FF',.7))
    count('dryer')
   }
   if(r.screen1910){
    const [l,b,h,t]=r.screen1910,mid=(l+h)*.5,Y=(b+t)*.5,span=h-l
    const front=along(mid,Y,'N')
    wcWall(slab(r.screen1910,0,2.07,stone))
    wcWall(front.B(0,0,2.07,span,.055,.03,bronze))
    wcWall(front.B(0,0,.001,span,.059,.092,seam))
    if(!(revised&&/^(14|15|16|17)F$/.test(key)))icon(mid,t+.006,1.51,'N',sex,false,.012)
    for(const k of [-1,1]){
     front.B(k*(span/2-.048),.03,.096,.026,.006,1.974,bronze)
     front.V(k*(span/2-.067),.034,1.07,.011,1.9,lamp)
    }
    data.screens.push({entrance:[entryMid,entryY],width:entrance[2],x:mid,y:Y,length:span,front:span,height:2.1,counterDepth:round(d),washstand:'side'})
    block(r.screen1910);block(union([privacy,counter]))
    return
   }
   // A flush 12 mm wall plaque leaves the full entrance depth clear.
   if(!(revised&&/^(14|15|16|17)F$/.test(key)))icon(mx+entry.a*.086,my+entry.b*.086,1.51,out,sex,false,.012)
   for(let k of [-1,1]){
    entry.B(k*(w/2-.048),.083,.096,.026,.009,1.974,bronze)
    entry.V(k*(w/2-.067),.09,1.07,.011,1.9,lamp)
   }
   data.screens.push({entrance:[entryMid,entryY],width:entrance[2],x:mx,y:my,length:w,front:w,height:2.1,counterDepth:round(d)})
   block(union([privacy,counter]))
  }


  let r26='' // 지금 만드는 화장실이 남자(M)·여자(F) 어느 쪽인가
  function cubicle(rect,clean=false,polygon=null){
   const [x,y,X,Y,face]=rect,[a,b]=axis[face],wide=a?Y-y:X-x,depth=a?X-x:Y-y
   const [cx,cy]=centre(rect),frame=along(cx,cy,face),{p,B,V}=frame
   const seat=depth>=1.85?.65:.577
   // The finished south face of the recessed 11F exterior wall is 250 mm in.
   const front=depth*.5-.024,back=-depth*.5+(key==='11F'?.254:0)
   const cut=key==='17F'&&Math.abs(Y-71.8)<.01&&X>72
   const half=wide*.5
   // Panel centre lines share a single mesh between adjacent stalls.
   function partition(P,Q){
    const [a,b]=P,[c,d]=Q
    const id=[P.slice(0,2).map(round).join(','),Q.slice(0,2).map(round).join(',')].sort().join('|')
    if(seen.has(id))return
    seen.add(id)
    const span=Math.hypot(c-a,d-b)
    if(span<.005)return
    const theta=Math.atan2(d-b,c-a)
    wcWall(box((a+c)/2,(b+d)/2,h+.004,span,.035,2.004,doorColor,theta))
    wcWall(box((a+c)/2,(b+d)/2,h+2.008,span,.036,.019,retail?seam:doorColor,theta))
   }
   if(polygon){
    const n=polygon.length
    for(let i=0;i<n;i++){
     const [u,v]=polygon[i],[U,V]=polygon[(i+1)%n]
     if(face==='W'&&u===x&&U===x||face==='E'&&u===X&&U===X)continue
     partition([u,v],[U,V])
    }
   }else{
    for(let side of [-1,1]){
     // Clip the tip of stall 4 to the 17F service bay boundary, as drawn.
     const k=cut&&side===-1?.15:0
     partition(p(side*half,back+k),p(side*half,front+.024))
    }
    if(cut)partition([72.05,71.8],[72.2,71.7])
    if(!clean){
     const frameBack=back+.056
     B(0,frameBack,.1,wide-.104,.017,1.12,stone)
     B(0,frameBack+.004,.068,wide-.103,.019,.045,seam)
    }
   }
   // Each 1 m terrace stall has fixed side panels around a 700 mm leaf.
   // The paired 54 mm jambs bound its 808 mm frame, independent of bay width.
   const span=roof?.808:wide,d=span-.108
   const jamb=(wide-d)/2
   B(0,front,2.0,wide,.054,.05,bronze)
   for(let side of [-1,1]){
    B(side*(half-jamb*.5),front,.004,jamb,.037,1.996,doorColor)
    B(side*d/2,front,.006,.009,.04,1.984,bronze)
   }
   const swing=0 // same closed pose for occupied and vacant stalls
   function position(t,z=0){return p(-d/2+t*Math.cos(swing),front-t*Math.sin(swing),z)}
   const [A,B0]=position(0),[A1,B1]=position(d),theta=Math.atan2(B1-B0,A1-A)
   const rrMoving=!clean&&globalThis.Restroom33?.replace(key,...position(d*.5).slice(0,2))
   if(!rrMoving){
   box(...position(d*.5,.004),d,.036,1.989,doorColor,theta)
   for(const k of [-1,1]){
    B(d/2-.077,front+k*.064,.855,.032,.03,.246,bronze)
    for(const z of [.868,1.069])B(d/2-.077,front+k*.036,z,.03,.042,.021,metal)
   }
   }
   if(clean){
    count('cleaning')
    ;(data.cupboards||=[]).push({face,door:p(0,front).slice(0,2).map(round),width:d})
    // Utility cupboards keep their own handles, rack, cart and mop.
    const size=Math.min(.37,(wide-.08)*.7),rack=back+(key==='17F'?.696:0)
    B(0,rack+.304,.131,size,.324,.53,seam)
    B(0,rack+.304,.655,size+.035,.352,.031,bronze)
    for(let k of [-1,1]){
     B(k*size*.39,rack+.31,.06,.055,.208,.077,chrome)
     B(k*size*.39,rack+.12,.724,.029,.036,.799,chrome)
    }
    B(0,rack+.12,1.49,size,.031,.067,bronze)
   }else{
    // 표시등은 늘 초록으로 그려 두고, 그 칸을 쓰는 사람이 있을 때만 빨강으로 칠함(Occupied26). 전에는 다섯 칸에 하나를 사람 없이 빨강으로 그렸음(광수 12/27)
    const lampColor=glow('#2FBF5A',.8),lampId='WC-'+key+'-'+num+'-'+r26+'-'+(data.doors.length+1)
    if(!rrMoving)B(0,front,2.05,.163,.067,.068,navy)
    const lamps=rrMoving?[]:[B(0,front+.036,2.063,.12,.009,.04,lampColor),B(0,front,2.118,.12,.04,.004,lampColor)]
    for(const m of lamps)m.userData.lamp26=lampId
    const stall26={id:lampId,kind:'변기 칸',sex:r26,rect:[rect[0],rect[1],rect[2],rect[3]],h:levelHeight,front:p(0,front+.35).slice(0,2),door:position(d*.5).slice(0,2),rr:!!rrMoving,lamps,on:false}
    ;(C.stalls26||=[]).push(stall26)
    data.doors.push({x:round(A),y:round(B0),width:round(d),span:round(span),post:.054,inward:true,get vacant(){return !stall26.on},stall26,angle:swing,face,centre:[round(cx),round(cy)]})
    toilet(frame,back+seat)
    B(half-.055,back+.79,.627,.064,.158,.126,chrome)
    B(half-.071,back+.789,.601,.076,.154,.079,porcelain)
    frame.L(0,0,.003,wide*.96,depth*.9,.107)
   }
   block(rect)
  }
  function urinal(r,[x,y,face,kid]){
   count('urinal');if(kid)count('childUrinal')
   const frame=along(x,y,face),{B,V,p,A,a,b}=frame
   const lip=kid?.35:.55,sz=kid?.75:1,half=(r.pitch1910||.9)*.5
   // Use the source centre, even where back-to-back banks differ by 5 mm.
   const backing=[r.bounds,...r.islands].map(([u,v,U,V])=>{
    if(a&&v<=y&&V>=y)return a>0?x-(u<x&&U>x?u+.054:U):((U>x&&u<x?U-.054:u)-x)
    if(b&&u<=x&&U>=x)return b>0?y-(v<y&&V>y?v+.054:V):((V>y&&v<y?V-.054:v)-y)
    return Infinity
   }).filter(t=>t>0).sort((x,y)=>x-y)[0]
   const reveal=key==='11F'&&a?Math.min(x-4.255,75.745-x):Infinity
   const back=roof&&Number.isFinite(backing)?backing:Math.min(.22,backing,reveal)
   // 12/25: 물통+둥근 그릇이라 위에서 보면 문 없는 앉는 변기로 보이던 모양 → 벽걸이 소변기(위는 얇고 아래로 앞이 트인 통, 감지기, 배수구). 전 층 공통.
   const w0=-back+.004
   A(0,w0+.22,.002,.60,.52,.42)
   const body=new T.Mesh(urinalForm(),C.mtl(porcelain)),[wx,wy,wz]=p(0,w0,lip)
   body.scale.setScalar(sz);body.position.set(wx,wz,-wy);body.rotation.y=frame.theta;C.add(body)
   for(const k of [-1,1]){
    const [a0,b0]=p(k*half,-back+.225)
    if(key==='11F'&&b0<30.28)continue
    if(a0<r.bounds[0]+.001||a0>r.bounds[2]-.001||b0<r.bounds[1]+.001||b0>r.bounds[3]-.001)continue
    const id=round(a0)+'/'+round(b0)+'/'+face
    if(seen.has(id))continue
    seen.add(id)
    B(k*half,-back+.205,.50,.026,.41,.78,'#D8CFBF')
    B(k*half,-back+.205,1.28,.03,.414,.014,bronze)
    for(let v of [.58,1.16])B(k*half,-back+.026,v,.05,.05,.05,bronze)
   }
   const [u,v]=p(0,-back+.225)
   block([u-(a?.225:half-.017),v-(a?half-.017:.225),u+(a?.225:half-.017),v+(a?half-.017:.225)])
  }
  if(num==='S197'||num==='E197'){familyShell18();continue}
  if(!revised&&retail&&key!=='1F'&&(num==='A'||key==='11F'&&num==='서'))familyShell18()
  if(!revised&&key==='12F')continue
  if(revised){
   for(const r of banks){
    const [u,v,w]=r.entrance
    // 15층은 벽이 늘 1.2 m라, 문 위(2.49 m) 남녀 표지가 허공에 뜨고 뒤에서는 갈색 뒷판만 보였다. 문 옆 낮은 벽에 붙인다.
    if(key==='15F')icon(u+(u<40?1:-1)*(w/2+.24),v-.067,1,'S',r.sex,false,.012)
    else icon(u,v-.08,2.49,'S',r.sex,false)
   }
   // E24(광수 22:06): 12층 앞 화장실은 바닥판 밖이라 없앰(북쪽 코어 화장실만) — 11층만 남김
   if(num==='A'&&key==='11F')for(const side of [-1,1]){
    const X=d=>side<0?12-d:68+d,DY=0
    const bay=(lo,hi,b,t)=>[Math.min(X(lo),X(hi)),b,Math.max(X(lo),X(hi)),t]
    slab(bay(.22,4.24,34.35+DY,34.45+DY),0,2.53,stone)
    for(const j of [0,1]){
     let y=32.55+DY+1.92*j
     for(let i=0;i<2;i++){
      cubicle([...bay(2.42,3.94,y+.87*i,y+.87*(i+1)),side<0?'E':'W'])
      count(j?'female':'male')
     }
     const z=y+(j?1.54:.19)
     slab(bay(.65,1.82,z-.188,z+.188),.71,.14,marble)
     for(const d of [.955,1.506]){cyl(X(d),z,h+.84,.154,.061,porcelain,10);count(j?'washF':'washM')}
    }
   }
   if(num==='A'&&!(key==='17F'&&current.vip17))for(const [role,name,p]of current.zones)if(role==='wc'&&/가족|장애/.test(name)){
    const xx=p[0].map(q=>q[0]),yy=p[0].map(q=>q[1]),r=[Math.min(...xx),Math.min(...yy),Math.max(...xx),Math.max(...yy)]
    const d=current.doors.find(d=>d[5]===current.zoneIDs[current.zones.findIndex(q=>q[2]===p)])
    if(!d)continue
    const x=d[0]-260,y=18-d[1],i=[x-r[0],y-r[1],r[2]-x,r[3]-y].map(Math.abs.bind(Math))
    const dir=['W','S','E','N'][i.indexOf(Math.min(...i))]
    accessible(r,x,y,dir,d[3])
   }
  }else if(retail)retailShell();else cinemaShell()
  for(let r of banks){
   vanity(r)
   for(let rect of r.islands){
    slab(rect,0,1.475,'#CFC6B8').userData.wall18=true;slab(rect,1.475,.025,bronze).userData.wall18=true;block(rect)
    const [u,v,U,V]=rect
    if(U-u>V-v)for(let i=u+.6;i<U;i+=.6)box(i,(V+v)/2,h,.004,.163,1.47,seam).userData.wall18={x:(u+U)/2,y:(v+V)/2,a:0}
    else for(let i=v+.6;i<V;i+=.6)box((U+u)/2,i,h,.163,.004,1.47,seam).userData.wall18={x:(u+U)/2,y:(v+V)/2,a:Math.PI/2}   // 줄눈도 벽과 같이 낮아지게
    tally('urinalIslands')
   }
   for(let unit of r.urinals)urinal(r,unit)
   r26=r.sex
   for(let panel of r.stalls){count(r.sex==='M'?'male':'female');cubicle(panel)}
   if(r.clean){
    const [x,y,X,Y]=r.clean
    let f=r.stalls[0][4],rect=[x,y,X,Y]
    if(under&&num==='서')f='W'
    if(under&&num==='동')f='N'
    if(num===4)f=r.sex==='M'?'E':'W'
    if(num==='추가')f='W'
    if(!revised&&sourceRooms===wc13Rooms.standard)rect[3]=72.6
    cubicle([...rect,f],true,r.polygon)
   }
  }
 }
 layer(key==='cinema'?'main':key==='B1'?'gate':retail?'slice':'roof')
 return results.filter(r=>r.key===key)
}


;
// Furniture for 13F–17F. Authoring plan uses X and NORTH distance (-Z), in metres.
// Heading zero faces south, +pi/2 faces east. All heights refer to finished floor.
function upperDecor13(C,f,data){
 if(f<13||f>17)return
 C.layer('slice')
 const T=C.THREE,H=data.h,{sin,cos,PI,abs,min,max,round}=Math,N=PI,E=PI/2,W=-E,S=0,pm=[-1,1]
 const at=(x,y,a,u=0,v=0)=>[x+u*cos(a)+v*sin(a),y+u*sin(a)-v*cos(a)]
 const place=(x,y)=>[x-260,18+y]
 const B=(x,y,h,w,d,t,c,a=0)=>C.box(...place(x,y),H+h,w,d,t,c,a)
 const D=(x,y,h,r,t,c,n=10,q=r)=>C.cyl(...place(x,y),H+h,r,t,c,n,q)
 const L=(x,y,h,w,d,s=.22)=>C.light(...place(x,y),H+h,w,d,'#ffcf8a',s)
 const A=(x,y,w,d,a=0,h=.033,s=.54)=>{let m=C.ao(...place(x,y),H+h,w,d,s);m.rotation.z=a;return m}
 const sign=(x,y,h,w,t,a,s,c,b)=>C.text(s,...place(x,y),H+h,w,t,a,c,b)
 const offset=(x,y,a)=>(u,v,h,w,d,t,c,r=0)=>B(...at(x,y,a,u,v),h,w,d,t,c,a+r)
 const gold='#B89B6A',walnut='#6B4A33',oak='#C8AE86',cream='#F2F0EB',birch='#DCC7A3',steel='#C9CBCC',ink='#212327',white='#F4F3EF',cherry='#8E4B32',green='#3E4A3D',navy='#26375A'
 const glow=C.glow('#FFE1AA',1.05),fire=C.glow('#FF9940',1.26),ivory=C.glow('#FFEFDC',1.05)
 // R19: upper retail
 const R19high=C.upper19
 const M=C.decorMetrics={floor:f,counters:{},seats:{},totalSeats:0}
 const tick=(k,n=1)=>M.counters[k]=(M.counters[k]||0)+n
 const seat=(k,n=1)=>{M.totalSeats+=n;M.seats[k]=(M.seats[k]||0)+n}
 const loc=(id,x,y,a,w,d)=>{if(C.decorAudit)C.decorAudit.push([id,x,y,a,w,d])}
 let seed=456+f
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 // Indexed horizontal rings: softly rolled upholstery, underside in local occlusion.
 const cache=new Map()
 // Subpixel details get an empty far range in pack11. Major silhouettes and
 // dishes survive the department-wide view; the model stays resident.
 const none=new T.BufferGeometry()
 for(let attr of ['position','normal'])none.setAttribute(attr,new T.Float32BufferAttribute([],3))
 const detail=o=>{o.userData.farGeo=none;return o}
 function mold(){
  const pos=[],rgb=[],ix=[]
  function ring(rows,color){
   const c=linear11(color);let start=pos.length/3,n
   rows.forEach(([z,x,y,w,d,r,light],j)=>{
    const prev=pos.length/3
    for(let [sx,sy]of [[1,1],[-1,1],[-1,-1],[1,-1]]){
     const points=r?[[sx*w/2,sy*(d/2-r)],[sx*(w/2-r),sy*d/2]]:[[sx*w/2,sy*d/2]]
     if(sx*sy<0)points.reverse()
     for(let [X,Y] of points){pos.push(x+X,z,y+Y);rgb.push(c.r*light,c.g*light,c.b*light)}
    }
    n=pos.length/3-prev
    if(j)for(let k=0;k<n;k++){let u=prev+k,v=prev+(k+1)%n;ix.push(u-n,u,v,v,v-n,u-n)}
   })
   let last=pos.length/3-n
   for(let k=1;k<n-1;k++)ix.push(start,start+k,start+k+1,last,last+k+1,last+k)
  }
  function roll(x,y,z,w,d,t,r,c,lean=0){
   r=min(r,w*.24,d*.24);const bevel=min(r*.68,t*.27)
   ring([[z,x,y,w-r,d-r,r*.55,.58],[z+bevel,x,y,w,d,r,.87],
    [z+t-bevel,x,y+lean,w,d,r,1.09],[z+t,x,y+lean,w-r,d-r,r*.55,1.12]],c)
  }
  function pole(x,y,z,w,d,t,c,u=0,v=0){ring([[z,x,y,w,d,0,.62],[z+t,x+u,y+v,w,d,0,.98]],c)}
  function bake(){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();return g
  }
  return {roll,pole,bake}
 }
 function stamp(id,x,y,h,a,build,inst=true){
  if(!cache.has(id))cache.set(id,[false,true].map(far=>{const m=mold();build(m,far);return m.bake()}))
  const [near,far]=cache.get(id),o=new T.Mesh(near,C.mtl('#FFFFFF'))
  o.position.set(x-260,H+h,-18-y);o.rotation.y=a;o.userData.farGeo=far
  if(inst)o.userData.cinemaSeat='r13'+id
  return C.add(o)
 }
 function chair(x,y,a,c,k,type='',scale=1){
  const desk=type==='office',high=type==='bar',lecture=type==='hall',w=lecture?.51:high?.45:desk?.49:.437,d=desk?.47:.43,t=high?.72:.445
  const leg=desk||lecture?ink:f===14||f===13?cream:high?gold:'#332C26'
  const o=stamp(type+c,x,y,0,a,({roll,pole},far)=>{
   if(far){pole(0,0,t-.09,w,d,.09,c);pole(0,-.19,t,w,.07,high?.24:.39,c);pole(0,0,0,.089,.09,t-.09,leg);return}
   roll(0,0,t-.084,w,d,.084,.052,c)
   roll(0,-.182,t+.035,w,.063,desk?.46:high?.23:.34,.062,c,-.065)
   for(let s of pm)pole(s*w*.36,-.178,t-.074,.022,.026,.204,leg,0,-.03)
   if(desk||high){
    pole(0,0,.055,.052,.052,t-.12,leg)
    if(high){
     pole(0,0,.018,.303,.303,.041,leg)
     pole(0,.16,.238,.3,.026,.022,gold)
     pole(0,.076,.238,.025,.16,.022,gold)
    }else{
     for(let s of pm){
      pole(0,s*.12,.009,.039,.26,.063,leg)
      pole(s*.12,0,.009,.26,.041,.063,leg)
      pole(s*.245,-.012,t,.043,.065,.164,leg)
      pole(s*.245,-.012,t+.16,.045,.215,.032,leg)
     }
    }
   }else for(let i of pm)for(let j of pm)pole(i*w*.42,j*.184,.011,.027,.026,t-.082,leg,-i*.021,-j*.034)
  },f!==16||type==='bar'||c==='#E4DCCD')
  o.scale.setScalar(scale);seat(k);loc('chair '+k,x,y,a,w*scale,.46*scale);A(x,y,.95*scale,.78*scale,a)
 }
 function sofa(x,y,a,w,d,n,c,key,k,arms=true){
  loc(key,x,y,a,w,d);tick(key);seat(k,n);A(x,y,w*1.56,d*1.8,a)
  const p=offset(x,y,a),pad=arms?.116:.022,t=d<.58?.7:.85
  stamp('sofa'+[w,d,c,n,arms],x,y,0,a,({roll,pole},far)=>{
   if(far){pole(0,0,.008,w,d,.422,c);pole(0,-d*.38,.4,w,d*.22,t-.4,c);return}
   pole(0,0,.007,w-.16,d-.15,.21,ink)
   roll(0,0,.197,w-.04,d-.04,.144,.056,c)
   const width=(w-pad*2)/n
   for(let i=0;i<n;i++){
    const u=width*(i-(n-1)/2)
    roll(u,.044,.316,width-.009,d-.127,.139,.064,c)
    roll(u,-d/2+.15,.371,width-.016,.181,t-.373,.06,c,-.062)
   }
   if(arms)for(let i of pm)roll(i*(w-pad)*.5,0,.213,pad,d,.436,.048,c)
  },false)
  p(0,0,.128,w-.135,d-.135,.031,gold)
  if(f===17&&arms&&w>1.9){
   for(let i of pm){
    const [U,V]=at(x,y,a,(w*.5-.382)*i,-.076)
    const cushion=stamp('pip'+i,U,V,.443,a-.13*i,({roll},far)=>{
     if(far)return
     roll(0,0,0,.39,.175,.365,.07,i===1?'#B89B6A':'#8C7A66',-.123)
    },false)
    cushion.rotation.order='YXZ';cushion.rotation.z=-i*.12
   }
  }
  if(key==='booth'){
   for(let i=0;i<8;i++)detail(p(-.704+i*.2,-.11,.469,.012,.011,.305,walnut))
  }
 }
 function bench(x,y,a,w,c,k,back=true,n=3){
  let p=offset(x,y,a);seat(k,n);tick('bench');loc('bench',x,y,a,w,.44)
  A(x,y,w*1.52,.95,a)
  p(0,0,.39,w,.414,.065,c)
  for(let s of pm){p(s*w*.37,0,.02,.064,.34,.37,ink);if(back)p(s*w*.37,-.187,.421,.04,.034,.31,ink)}
  if(back)p(0,-.174,.514,w,.065,.254,c)
 }
 function table(x,y,a,w,d,c,leg=ink,t=.755){
  const p=offset(x,y,a);loc('table',x,y,a,w,d)
  A(x,y,w*1.82,d*1.86,a)
  p(0,0,t-.049,w,d,.049,c);p(0,0,t-.066,w-.033,d-.036,.018,f>=16?gold:walnut)
  if(w<.9||t<.6){
   D(x,y,.009,.192,.055,leg);D(x,y,.045,.036,t-.094,leg,8)
  }else for(let u of pm)for(let v of pm)p(u*(w/2-.089),v*(d/2-.079),.01,.041,.041,t-.072,leg)
 }
 function lcd(x,y,a,h=.755){
  let p=offset(x,y,a)
  p(0,0,h,.26,.136,.023,ink);p(0,0,h,.054,.059,.228,ink)
  p(0,0,h+.16,.558,.042,.32,ink)
  p(0,.024,h+.176,.534,.008,.29,C.glow('#536879'))
  if(f===15){
   // A low-contrast dashboard with no fictitious names or readable text.
   const [u,v]=at(x,y,a,0,.029)
   C.label('desk'+Math.floor((x+y)%4),...place(u,v),H+h+.32,.528,.286,a,(g,w,z)=>{
    g.fillStyle='#9baeb6';g.fillRect(0,0,w,z)
    g.fillStyle='#526473';g.fillRect(0,0,w,z*.117)
    g.fillStyle='#dedfdd';g.fillRect(w*.045,z*.176,w*.91,z*.77)
    g.fillStyle='#829394'
    for(let i=0;i<5;i++)g.fillRect(w*.084,z*(.253+.113*i),w*(.15+rand()*.22),z*.05)
    for(let i=0;i<6;i++){let n=.158+rand()*.425;g.fillStyle=i%2?'#57867c':'#ad845e';g.fillRect(w*(.493+.067*i),z*(.815-n),w*.044,z*n)}
   })
  }
  p(-.068,.331,h,.415,.142,.023,'#434548')
  p(.22,.33,h,.066,.093,.025,ink)
 }
 function lamp(x,y,h,style='table'){
  const hanging=style==='pendant',r=hanging?.216:style==='floor'?.24:.117
  if(hanging){C.layer('sliceLid');D(x,y,h+.18,.012,3.04-h,gold,6)}
  else{D(x,y,h,r*.7,.022,gold,12);D(x,y,h,.014,style==='floor'?r*5.4:r*3,gold,6);h+=(style==='floor'?r*5.12:r*2.36)}
  D(x,y,h,r,r*1.09,hanging?gold:glow,12,r*.55)
  D(x,y,h-.015,r*.95,.024,ivory,12)
  if(hanging)C.layer('slice')
  L(x,y,style==='table'?.446:.04,r*11,r*11,.34);tick(style+'Lamps')
 }
 function plant(x,y,t=1.4){
  tick('plant');A(x,y,1.3,1.3);loc('plant',x,y,0,.46,.46)
  D(x,y,.01,.174,.405,cream,12,.23);D(x,y,.414,.22,.013,walnut,10)
  D(x,y,.41,.032,t*.57,walnut,6,.013)
  const pos=[],rgb=[],ix=[]
  const twigs=f===17?24:12
  for(let i=0;i<twigs;i++){
   const a=2.4*i,r=.204+rand()*.179,h=.488+(t-.62)*i/twigs
   let [u,v]=at(x,y,a,r*.86)
   C.bar(...place(x,y),H+min(h,.409+t*.54),...place(u,v),H+h+.162,.011,walnut,4)
   for(let j=0;j<10;j++){
    const b=a+j*2.17,l=.078+rand()*.092,p=rand()*.15,q=rand()*.126
    const [X,Y]=at(u,v,b,p*.46-.046,q*.56),z=h+.104+rand()*.134,k=pos.length/3
    const color=linear11(['#7E8A5A','#5A7840','#6F8F4E','#4E6B3A'][j%4])
    for(let [dx,dy,dz] of [[0,0,0],[l*.48,.036,.043],[l,0,.01+q],[l*.48,-.036,.041]]){
     pos.push(X-x+dx*cos(b)-dy*sin(b),z+dz,-Y+y-dx*sin(b)-dy*cos(b))
     const s=.65+dz*3.6;rgb.push(color.r*s,color.g*s,color.b*s)
    }
    ix.push(k,k+1,k+2,k,k+2,k+3)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals()
  const o=new T.Mesh(g,C.mtl('#ffffff'));o.position.set(x-260,H,-y-18);C.add(o)
 }


 function lock(x,y,a,cols,base=0){
  const w=.3*cols,p=offset(x,y,a)
  loc('locker',x,y,a,w,.5);tick('locker',cols*4)
  // R19.5. Door panels, catches and the two vents are separate solids.
  // Keep the pre-existing serial labels on their own thin transparent decal.
  p(0,0,.011,w,.459,1.458,'#757B7E')
  p(0,0,.018,w-.04,.485,.064,ink)
  for(let j=0;j<4;j++)for(let i=0;i<cols;i++){
   const u=(i-(cols-1)/2)*.3,b=.09+.34*(3-j)
   stamp('C195locker'+((j+i)%3),...at(x,y,a,u,.232),b,a,({pole},far)=>{
    pole(0,.007,.004,.295,.024,.332,(j+i)%3?'#D7D7D3':'#C7D0CB')
    pole(.106,.028,.145,.031,.021,.058,ink)
    if(!far)for(let z of [.058,.079])pole(0,.021,z,.138,.004,.006,'#757C80')
   })
  }
  C.label('locker'+cols+'/'+base,...place(...at(x,y,a,0,.254)),H+.77,w,1.36,a,(g,u,v)=>{
   g.clearRect(0,0,u,v)
   const dx=u/cols,dy=v/4
   for(let j=0;j<4;j++)for(let i=0;i<cols;i++){
    const X=i*dx,Y=j*dy
    g.fillStyle='#576065';g.fillRect(X+dx*.29,Y+8,dx*.42,16)
    g.fillStyle='#f3f1ea';g.font='bold 13px Arial';g.textAlign='center';g.fillText(String(base+j*cols+i+1).padStart(3,'0'),X+dx*.5,Y+20)
   }
  })
  A(x,y,w*1.44,1.02,a)
 }
 function queue(x,y,a,width,len){
  tick('queue');loc('queue',x,y,a,width+.218,len+.218)
  const n=Math.ceil(len/1.6),p=offset(x,y,a)
  for(let j of pm){
   for(let i=0;i<=n;i++){
    const [u,v]=at(x,y,a,j*width/2,len*(i/n-.5))
    D(u,v,.009,.134,.064,ink,8);D(u,v,.06,.028,.847,gold,7)
    D(u,v,.85,.044,.08,ink,7);A(u,v,.47,.47)
   }
   p(j*width/2,0,.842,.016,len,.056,navy)
  }
 }
 function cabinet(x,y,a,w,d,t,c,top,legs=false){
  const p=offset(x,y,a),n=max(1,round(w/.56))
  loc('counter',x,y,a,w,d);A(x,y,w*1.48,d*1.68,a)
  p(0,0,0,w-.095,d-.124,.123,ink)
  p(0,0,.105,w-.075,d-.076,t-.174,c);p(0,0,t-.082,w,d,.082,top)
  for(let j=0;j<n;j++){
   const u=(j+.5-n/2)*(w-.08)/n
   if(legs)p(u,d*.5-.035,t-.26,.194,.029,.038,gold)
   if(j)p(u-(w-.08)/n*.5,d*.5-.038,.114,.01,.006,t-.201,ink)
  }
 }
 function pantry(x,y,a,w){
  cabinet(x,y,a,w,.6,.91,oak,white,true);const p=offset(x,y,a)
  p(-w*.24,0,.91,.56,.41,.335,steel);p(-w*.24-.034,.21,.952,.427,.021,.247,ink)
  p(w*.23,0,.91,.404,.334,.47,ink);p(w*.23,.182,1.13,.33,.088,.208,steel)
  D(...at(x,y,a,w*.23,.225),.91,.069,.128,white)
  tick('pantry')
 }
 function stage(){
  // Reference drop is 6 × 3.4 m, its bottom 1.2 m above the deck datum.
  // Overhead roller hides the 1 m surplus above the 3.6 m finish line.
  B(300,57.946,0,15.88,3,.6,'#1F1F20');tick('stage')
  for(let s of pm){
   for(let i=0;i<3;i++)B(300+s*7.13,55.958+.164*i,0,1.21,.24,.149*(i+1),ink)
   for(let j=0;j<16;j++){
    const x=300+s*(3.22+j*.298)
    D(x,59.253,.6,.18,2.97,'#1E2A44',8)
    B(x,59.376,.6,.34,.055,3,navy)
   }
   for(let j=0;j<6;j++)for(let u of [.524,6.91]){
    const x=300+s*u,y=50.57+j*.95
    B(x,y,.042,.05,.135,.014,glow);L(x,y,.047,.32,.36,.36)
   }
  }
  const screenHeight=2.36
  B(300,59.54,1.16,6.1,.074,screenHeight+.065,ink)
  B(300,59.5,1.2,6,.031,screenHeight,C.glow('#F2F2F0',.84))
  C.bar(...place(296.959,59.49),H+3.554,...place(303.041,59.49),H+3.554,.039,steel,8)
  M.stageScreen={width:6,drop:3.4,exposed:screenHeight,media:'not supplied'}
  sign(300,59.476,2.4,3.2,.52,S,'문화홀',navy,null)
  B(297.62,57.52,.602,.45,.373,.985,cherry);B(297.62,57.52,1.568,.6,.5,.065,walnut)
  D(297.46,57.62,1.62,.014,.299,ink,6);D(297.46,57.62,1.91,.036,.068,ink,6);tick('lectern')
  C.layer('sliceLid')
  B(300,53.96,3.05,.436,.362,.142,steel)
  B(300,53.96,3.17,.056,.068,.42,ink)
  for(let y of [55.95,57.32]){
   B(300,y,3.415,12,.091,.082,ink)
   for(let d of [-5,-2,2,5]){
    D(300+d,y,3.207,.14,.22,ink,10,.094)
    D(300+d,y,3.19,.117,.021,ivory,10)
    L(300+d,57.73,.625,3.13,1.81,.24)
    tick('stageSpots')
   }
  }
  C.layer('slice')
  for(let s of pm)for(let i=0;i<12;i++)for(let j=0;j<6;j++)chair(300+s*(.859+i*.516),50.57+j*.95,N,navy,'hall','hall')
 }
 function culture(){
  stage()
  for(let x of [287.6,312.4]){
   for(let q of pm)B(x+.45*q,50.455,.036,.027,3.808,.003,gold)
   B(x,52.36,.036,.924,.027,.003,gold);tick('elevatorQueue')
  }
  // A room-side pocket keeps each accordion screen entirely clear of the plan opening.
  for(let [x,y,s] of [[274.5,43.55,-1],[274.5,33.74,-1],[274.5,26.02,-1],[325.5,26.02,1],[325.5,33.5,1]]){
   B(x+s*.139,y-.12,2.354,.105,2.15,.057,steel)
   for(let i=0;i<4;i++)B(x+s*.185,y-.964-i*.056,.075,.167,.041,2.278,i%2?oak:birch,i%2?.12:-.12)
   tick('foldingScreen')
  }
  // Foldable class tables: four people each. Grouped to preserve a free approach.
  function lesson(x,y,a,k){
   table(x,y,a,1.2,.50,'#D2B48C',steel);tick('foldingTable')
   const p=offset(x,y,a)
   for(let s of pm){
    // Folded course sheets and a pencil. No supplementary text.
    const u=s*.293,q=.138*s,b=(rand()-.5)*.127
    detail(p(u,q,.755,.221,.165,.007,s<0?navy:green,b))
    detail(p(u+.003,q,.762,.215,.16,.009,white,b))
    detail(p(u+s*.135,q,.755,.011,.164,.011,walnut,b+.06))
    if(s<0)detail(p(-.477,-.111,.755,.057,.069,.101,steel))
    for(let v of pm)detail(p(s*.38,v*.185,.495,.295,.016,.024,steel))
   }
   for(let i of pm)for(let j of pm)chair(...at(x,y,a,.313*i,.498*j),a+(j===1?N:0),white,k)
  }
  for(let i=0;i<3;i++)for(let s of pm)lesson(266.78+s*1.056,44.85+i*1.83,0,'class1')
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)for(let s of pm)lesson(300+s*(34.33-2.55*i),29.64+2.294*j,0,s===1?'class3':'class2')
  for(let i=0;i<2;i++){
   lesson([327.671,334.167][i],26.231,0,'class4')
   const x=[265.854,271.925][i],y=26.192
   cabinet(x,y,0,2,1,.884,steel,'#EDEBE6',true);tick('island')
   for(let s of pm){
    for(let j of pm)chair(x+j*.448,y+s*.75,s===1?S:N,white,'cooking')
    D(x-.435,y+s*.2,.885,.146,.014,ink,12)
   }
   B(x+.464,y,.884,.613,.55,.018,steel);B(x+.464,y,.897,.54,.46,.009,'#707477')
   for(let s of pm){
    detail(D(x-.435,y+s*.2,.901,.118,.078,steel,10,.126))
    detail(D(x-.435,y+s*.2,.98,.107,.008,ink,10))
    detail(B(x-.619,y+s*.2,.942,.159,.037,.028,ink))
    detail(D(x-.31,y+s*.402,.884,.025,.02,ink,6))
    detail(B(x+.001,y+s*.236,.884,.216,.276,.026,oak))
    detail(B(x+.001,y+s*.236,.91,.043,.201,.018,walnut,.19))
    detail(D(x+.001,y+s*.125,.91,.037,.036,walnut,8))
   }
   D(x+.807,y,.885,.022,.26,steel,7)
   B(x+.717,y,1.124,.19,.031,.03,steel)
   C.layer('sliceLid');B(x,y,2.55,1.74,.14,.065,ivory);C.layer('slice')
  }
  for(let [x,y,a] of [[268.82,47.51,W],[268.45,38.81,S],[331.6,38.81,S],[333.94,28.54,S]]){
   const p=offset(x,y,a);p(0,0,.792,3.18,.052,1.256,steel);p(0,.03,.824,3.12,.03,1.2,white)
   p(0,.07,.765,3.185,.16,.05,steel)
   p(0,.017,.826,3.09,.079,1.192,'#E9ECE7')
   for(let s of pm)p(s*.87,.1,.815,.17,.04,.03,s===1?navy:cherry)
   for(let u of [-1.36,-1.216,-1.07])p(u,.067,1.874,.087,.023,.087,u===-1.216?gold:green)
  }
  // Leave a continuous staff aisle and two end entries. The curved return
  // is part of the reception furniture, independent of the cut wall.
  const desk=332.56
  cabinet(desk,47.14,E,3,.7,.954,cherry,cream);tick('reception')
  lcd(desk-.1,47.9,W,.954)
  for(let j=0;j<29;j++)B(desk+.33,45.748+j*.099,.12,.028,.027,.754,walnut)
  for(let i=-1;i<=1;i++)lamp(desk,47.14+i,2.18,'pendant')
  for(let j=-7;j<=7;j++){
   const u=j*.224,x=331.105+.049*u*u,a=E-Math.atan(.098*u)
   B(x,47.14+u,.008,.224/Math.sin(a)+.002,.092,2.282,cherry,a)
   for(let z of [.08,2.26])B(x,47.14+u,z,.225/Math.sin(a),.095,.024,gold,a)
  }
  B(331.19,47.14,1.223,.032,1.948,.877,navy)
  sign(331.208,47.14,1.9,1.29,.207,E,'AN’S   /   13F',cream,navy)
  sign(331.208,47.14,1.52,1.721,.404,E,'문화센터 안내\n강좌 시간표   ·   문화홀',white,navy)
  tick('receptionScreen')
  queue(333.65,46.79,0,.9,4.04)
  lock(331.302,50.63,E,10)
  // Equal pitch along the curve. Orient the back to the chord joining
  // the two feet at the inside face of the perimeter lining.
  for(let [x,y,a] of [[335.469,45.035,-1.51716],[335.196,47.123,-1.36311],[334.593,49.117,-1.19225],[333.683,50.942,-1.0242]])sofa(x,y,a,2,.5,4,'#E4DCCD','waitingBench','waiting',false)
  for(let [x,y]of [[292.57,48.04],[307.43,48.04],[267.86,51.61],[264.67,28.09],[335.55,27.92],[332.12,52.43]])plant(x,y)
 }
 function hallBench(two){
  for(let s of pm)for(let x of (two?[9.4,15.4]:[15.4]))bench(300+s*x,47.872,N,1.8,birch,'elevator')
 }
 function canteen(){
  cabinet(294.58,55.22,E,8,.8,.91,steel,white,true);tick('serving')
  cabinet(294.89,48.235,N,3,.8,.91,steel,white);tick('returns')
  queue(295.55,55.22,S,.9,6.54)
  for(let i=0;i<9;i++){
   const y=52.19+i*.754
   B(294.55,y,.91,.5,.622,.026,steel)
   const dishes=['#A0652F','#7E8A5A','#B5653F','#F1EBDF','#934628'],c=dishes[i%5]
   B(294.55,y,.936,.424,.528,.015,c)
   for(let j=0;j<14;j++){
    const U=294.55+(rand()-.5)*.336,V=y+(rand()-.5)*.44
    detail(B(U,V,.95,.057+rand()*.044,.04,.01+rand()*.023,j%4?c:dishes[(i+2)%5],rand()*3.1))
   }
   detail(B(294.727,y+.2,.97,.274,.029,.024,steel,.566))
  }
  B(294.722,55.22,1.37,.268,7.89,.054,steel)
  B(294.722,55.22,1.35,.156,7.81,.02,ivory)
  for(let y of [51.36,53.94,56.52,59.08])B(294.75,y,.91,.035,.039,.46,steel)
  for(let y of [52.81,57.52]){
   cabinet(292.59,y,E,2.44,.678,.904,steel,steel,true);tick('dishRack')
   for(let j=0;j<4;j++)B(292.56,y,.89+.277*j,.47,2.42,.036,steel)
   for(let j of pm){
    B(292.46,y+j*1.154,.898,.041,.037,.89,steel)
    for(let n=0;n<3;n++)D(292.55,y+j*.53,.931+n*.277,.143,.122,white,10)
   }
   B(292.54,y+1.612,.009,.477,.49,1.135,cream);B(292.79,y+1.612,.71,.052,.37,.35,ink)
   D(292.54,y+1.612,1.139,.169,.38,'#9FB4BF',10);tick('waterCooler')
  }
  sign(294.98,55.22,1.581,1.33,.278,E,'식단표',white,ink)
  // 4 full rows of 5 plus a pair beside the south wall, clear of the central door.
  for(let [x,y]of [...Array.from({length:20},(_,i)=>[298.334+(i%5)*2.11,51.49+Math.floor(i/5)*2.355]),[297.938,48.94],[302.094,48.94]]){
   meal(x,y,0,'canteen',birch,'#9CAF94',4)
  }
  for(let s of [1,-1]){
   const mirror=x=>s===1?x:600-x,side=s===1?'west':'east'
   for(let [x,y,a]of [[264.954,46.054,E-.128],[265.34,48.142,E-.303],[268.38,45.93,W]]){
    sofa(mirror(x),y,s*a,2,.8,3,'#8FA08A','sofa','lounge')
   }
   for(let i=0;i<2;i++){
    const x=mirror(268.012),y=47.92+i*1.069,a=-s*E,p=offset(x,y,a)
    sofa(x,y,a,.8,1.4,1,'#7B7F84','recliner','massage')
    p(0,-.48,.578,.688,.34,.58,'#7B7F84');p(0,.554,.284,.62,.331,.281,'#7B7F84')
   }
   const tea=s===1?42.852:42.901
   pantry(mirror(268.216),tea,N-s*.23,2.4)
   for(let i=0;i<4;i++)chair(mirror(267.431+.5*i),tea+.976-.117*i,-.23*s,'#9CAF94','pantry')
   lamp(mirror(268.218),50.31,0,'floor');lamp(mirror(265.81),49.026,0,'floor')
   lock(mirror(264.502),34.26,E*s,20)
   lock(mirror(267.96),30.05,N,10,80)
   // A11. Two centre blocks with independent faces and a clear aisle
   // between the northern lobby door and eastern changing-room exit.
   for(const [k,axis] of [267.629,270.793].entries())for(const dir of pm)
    lock(mirror(axis+.251*dir),34.323,E*s*dir,17,120+k*136+(dir>0?68:0))
   bench(mirror(274.749),38.511,S,2.201,birch,'changing',true,4)
   bench(mirror(275.992),31.592,-E*s,2.13,birch,'changing',true,4)
   if(s===-1){
    cabinet(mirror(273.512),30.05,N,3,.5,.785,white,cream)
    B(mirror(273.512),29.849,.876,2.98,.05,1,'#A2BAC1')
    B(mirror(273.512),29.885,1.896,2.94,.073,.064,ivory)
    for(let j=0;j<4;j++)chair(mirror(272.467+j*.705),30.598,S,'#9CAF94','vanity')
   }
   if(s===1){
    cabinet(273.512,30.05,N,3,.5,.785,white,cream)
    B(273.512,29.849,.876,2.98,.05,1,'#A2BAC1');B(273.512,29.885,1.896,2.94,.073,.064,ivory)
    for(let j=0;j<4;j++)chair(272.467+j*.705,30.598,S,'#9CAF94','vanity')
   }
  }
  hallBench(true)
 }


 function book(x,y,a,sample=false){
  const p=offset(x,y,a),w=sample?1.2:.9,d=sample?.5:.4,t=1.475
  tick(sample?'samples':'bookcase');loc('bookcase',x,y,a,w,d)
  p(0,-d/2+.028,0,w,.051,t,walnut)
  for(let i of pm)p(i*(w/2-.024),0,0,.047,d,t,oak)
  for(let i=0;i<=4;i++)p(0,0,.03+i*(t-.08)/4,w,d,.046,oak)
  for(let j=0;j<4;j++){
   const num=sample?15:12, b=.077+j*(t-.08)/4, mix=(Math.floor(x*30)+j)%5
   for(let k=0;k<num;k++) {
    let u=(k-(num-1)*.5)*(sample?.071:.063),z=(mix+Math.floor(k*.33))%5
    stamp('bind195'+sample+z,...at(x,y,a,u,.014),b,a,({pole},far)=>{
     const w=sample?.068:.06,t=.269+.006*z,body=[white,'#718680','#68707D',navy,'#BC996E'][z]
     pole(0,0,0,w,.277,t,body)
     if(!far){
      pole(0,.141,.092,w*.81,.006,.161,cream)
      pole(0,.141,.034,.017,.006,.017,ink)
     }
    })
    tick('folder195')
   }
  }
  A(x,y,w*1.58,d*2,a)
 }
 function office(){
  const grey='#3C3F43'
  function desk(x,y,a,manager=false){
   const w=manager?1.8:1.4,d=manager?.8:.7,p=offset(x,y,a)
   table(x,y,a,w,d,manager?walnut:oak,white);tick(manager?'managerDesk':'teamDesk')
   chair(...at(x,y,a,0,d/2+.265),a+N,grey,manager?'manager':'staff','office')
   lcd(...at(x,y,a,-.05,-.154),a)
   p(w*.33,-.09,.016,.306,.45,.638,'#CFD2D3')
   for(let i=0;i<3;i++)p(w*.33,.148,.147+i*.171,.178,.022,.022,steel)
   p(-.482,.05,.76,.234,.315,.021,white,rand()*.1)
   if(rand()<.5)D(...at(x,y,a,.43,-.064),.76,.044,.108,cream,8)
  }
  function team(x,y,a){
   for(let i=0;i<5;i++)for(let j of pm)desk(...at(x,y,a,(i-2)*1.411,j*.379),a+(j>0?0:N))
   for(let j of pm){
    B(...at(x,y,a,j*1.804),.01,3.6,.05,1.19,'#9EA3A0',a)
    B(...at(x,y,a,j*1.804),1.19,3.6,.062,.017,oak,a)
    tick('divider')
   }
  }
  for(let s of pm){
   const m=x=>s>0?x:600-x
   team(m(267.039),48.058,s*(E-.147))
   team(m(267.95),36.773,S)
   // Shallow niches in the bottom team rooms leave the cargo entrance clear.
   for(let i=0;i<3;i++)book(m(268.55),45.69+i*.97,-s*E)
   for(let i=0;i<3;i++)book(m(265.063+i*.948),38.641,S)
   if(s===1)for(let i=0;i<4;i++)book(268.97+i*1.234,35.2,N,true)
   else{
    D(m(274.28),36.657,.704,.577,.046,oak,16)
    D(m(274.28),36.657,.02,.072,.684,steel)
   }
   pantry(m(268.076),s===1?42.89:42.944,N-.23*s,1.9)
   const X=m(269.52)
   B(X,42.726,.02,.62,.576,.991,steel);B(X,42.726,1.01,.63,.521,.106,ink)
   B(X,42.779,1.092,.596,.44,.117,white);tick('printer')
   plant(m(268.1),51.89,1.2)
  }
  // Free standing bookcase screen behind the manager's space.
  for(let i=0;i<4;i++)book(296.858,55.832+i*.92,W)
  desk(294.38,56.918,N,true)
  for(let j of pm)chair(294.38+.51*j,55.94,N,grey,'guest')
  table(302.486,56.274,0,6,1.4,walnut,ink);tick('largeMeeting')
  for(let j of pm){
   for(let i=0;i<9;i++)chair(302.486+(i-4)*.633,56.274+1.026*j,j===1?S:N,'#9EA3A0','board')
   chair(302.486+3.279*j,56.274,j===1?W:E,'#9EA3A0','board')
   B(302.486+j*1.267,56.274,.755,.445,.134,.014,steel)
  }
  for(let x of [295.94,304.06]){
   D(x,51.705,.698,.6,.057,walnut,18);D(x,51.705,.041,.073,.664,ink,8);D(x,51.705,.009,.294,.06,ink,12)
   A(x,51.705,2.5,2.5);tick('smallMeeting')
   for(let a of [S,N,E,W])chair(...at(x,51.705,a,0,.892),a+N,'#9EA3A0','small')
   sofa(x,48.266,N,2,.8,2,'#7B7F84','sofa','waiting')
   lamp(x+1.322,48.236,0,'floor')
  }
  for(let [x,y] of [[292.646,58.844],[307.252,58.833],[292.644,51.578],[307.236,51.655]])plant(x,y,1.2)
  hallBench(false)
  M.specSeats=M.totalSeats-M.seats.guest-M.seats.elevator
 }
 // Dishware: platter, ceramic plate with raised foot, folded cloth, glass and flatware.
 function setting(x,y,a,h=.755){
  const q=offset(x,y,a)
  q(0,0,h,.473,.309,.005,f===16?'#D9CDB8':'#8C7A66')
  D(x,y,h+.006,.097,.015,cream,10,.134)
  detail(D(x,y,h+.021,.098,.005,'#CFD2D3',10))
  if(R19high)R19high.meal(...place(x,y),a,h+.026)
  else detail(q(0,0,h+.026,.086,.167,.025,white,.102))
  for(let i of pm)detail(q(.171*i,.01,h+.007,.009,.198,.008,gold))
  detail(D(...at(x,y,a,.183,-.114),h+.006,.034,.084,'#9FB4BF',6,.04))
 }
 function meal(x,y,a,k,wood,c,n){
  const compactB197=k==='kairo'&&y<44
  table(x,y,a,n===4?1.2:.7,n===4?(compactB197?.63:.8):.7,wood,f===14?cream:ink)
  tick(k+'Tables'+n)
  for(let i of (n===2?[0]:pm))for(let j of pm){
   chair(...at(x,y,a,.306*i,(compactB197?.553:n===4?.668:.626)*j),a+(j>0?N:0),c,k)
   if(f>=16)setting(...at(x,y,a,.306*i,(compactB197?.155:n===4?.196:.169)*j),a+(j<0?N:0))
  }
  if(f>=16){
   detail(D(x,y,.755,.042,.118,gold,7,.029))
   detail(D(x,y,.871,.049,.064,glow,7,.036))
   L(x,y,.754,1.16,.72,.245)
  }
 }
 function bar(x,y,a,w,n,c,sushi=false){
  const p=offset(x,y,a),surface=sushi?'#E0CBA3':'#A88A4E'
  cabinet(x,y,a,w,.6,1.023,sushi?walnut:gold,surface)
  tick('barCounter')
  for(let i=0;i<n;i++){
   let u=w/n*(i+.5-n/2)
   chair(...at(x,y,a,u,.563),a+N,c,sushi?'sushi':'bar','bar')
   setting(...at(x,y,a,u,.065),a,1.023)
  }
  p(0,.267,.111,w-.1,.035,.024,glow);p(0,.274,.924,w-.051,.036,.022,glow)
  for(let i=0;i<w/.04-3;i++)detail(p(-w*.5+.072+i*.04,.258,.15,.014,.016,.75,sushi?oak:'#8C6A43'))
  for(let j=0;j<w;j++)L(...at(x,y,a,j+.5-w*.5,.381),.033,1.76,1.27,.25)
 }
 function backbar(x,y,a,w){
  const p=offset(x,y,a);tick('backbar')
  cabinet(x,y,a,w,.29,.914,walnut,gold,true)
  for(let i=0;i<=3;i++){
   const z=.93+i*.356;p(0,0,z,w,.29,.037,gold);p(0,.062,z-.016,w-.04,.112,.018,glow)
   if(i===3)break
   if(R19high){R19high.bottles(...place(x,y),a,w,z+.037,i);continue}
   for(let j=0;j<Math.floor(w/.147);j++){
    const [X,Y]=at(x,y,a,j*.147+.109-w/2,rand()*.088-.015),h=.113+rand()*.086,c=['#3E4A3D','#8E4B32','#9FB4BF','#C8AE86'][Math.floor(4*rand())]
    D(X,Y,z+.039,.045,h,c,6,.046)
    detail(D(X,Y,z+.039+h,.022,.059,c,6,.014))
    detail(D(X,Y,z+.074,.046,.062,cream,6))
   }
  }
 }
 function pass(x,y,a,low=false){
  tick(low?'sushiGate':'swingDoor')
  const p=offset(x,y,a),w=low?.7:.9,t=low?.869:2.049
  p(0,0,.048,w,.08,t,walnut)
  if(!low)for(let i of pm){
   p(0,i*.045,1.256,.314,.018,.508,steel)
   p(0,i*.057,1.286,.264,.014,.45,'#9FB4BF')
   p(w*.34,i*.054,.905,.067,.017,.347,gold)
  }
 }
 function kitchen(x,y,a,w){
  const p=offset(x,y,a)
  cabinet(x,y,a,w,.69,.956,steel,steel,true);tick('kitchen')
  p(-w*.36,0,.956,w*.245,.548,.034,ink)
  for(let i=0;i<12;i++)p(-w*.468+i*.098,0,.99,.022,.536,.024,steel)
  const hood=-w*.36+(f===16?.237:0)
  p(hood,0,1.948,1.452,.755,.245,steel)
  p(hood,.278,1.915,1.346,.085,.033,ivory)
  p(-w*.08,.327,.182,.987,.031,.513,ink);p(-w*.08,.37,.693,.942,.076,.034,steel)
  p(.189*w,.009,.956,.835,.527,.032,'#7B7F84')
  D(...at(x,y,a,.19*w,-.252),.971,.027,.295,steel,6);p(.19*w,-.109,1.226,.045,.313,.035,steel)
  p(.39*w,0,.955,.908,.697,1.063,steel);p(.46*w,.39,1.091,.032,.063,.754,white)
 }
 function plate(x,y,a,name,menu=true){
  // retailSigns195 now places the lettering on the actual door. Keep the freestanding menu.
  tick('brandSign')
  if(menu){
   const [u,v]=at(x,y,a,name==='NOCTA'?.607:0,.328)
   // A slimmer frame respects the 16F return beside the service cabinet.
   B(u,v,.009,.478,.318,.071,ink,a)
   B(u,v,.067,.047,.046,.705,gold,a)
   B(u,v,.554,.896,.067,.502,walnut,a)
   B(u,v,.567,.87,.071,.477,gold,a)
   R19high.frame(...place(u,v),a).art(f+'F_'+name+'_메뉴판',0,.037,.805,.85,.46)
   tick('menuBoard')
  }
 }


 function pizza(x,y,a){
  tick('oven')
  const p=offset(x,y,a)
  D(x,y,.016,.799,.878,'#8A4B33',16);D(x,y,.889,.84,.081,steel,16)
  const g=new T.SphereGeometry(.798,20,8,0,PI*2,0,PI/2)
  const o=new T.Mesh(g,C.mtl('#B5653F'));o.position.set(x-260,H+.966,-18-y);C.add(o)
  D(x,y,1.68,.212,1.268,steel,12)
  p(0,.753,.956,.846,.114,.428,ink)
  for(let i=0;i<11;i++){
   let z=PI*i/10,u=.449*cos(z),v=.428+.26*sin(z)
   let m=p(u,.74,.926+v,.147,.22,.114,'#8E4B32');m.rotation.order='YXZ';m.rotation.z=z-PI/2
  }
  p(0,.822,.959,.717,.061,.083,fire)
  for(let j=0;j<7;j++)D(...at(x,y,a,(j-3)*.083,.828),1.04,.064,.064+.189*rand(),j%2?fire:glow,5,.007)
  L(...at(x,y,a,0,.928),.044,2.27,2,.428)
 }
 function restaurants(){
  // SORAE: kitchen X292–297, Z −56…−51.3, bronze reveal surrounding the pass.
  const linen='#E4DCCD',ash='#B89F7C'
  for(let j=0;j<8;j++)meal(293.36+1.896*j,58.692,0,'sorae',ash,linen,2)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)meal(298.828+i*2.384,51.1+j*2.57,0,'sorae',ash,linen,4)
  cabinet(296.544,53.681,E,5,.8,.984,steel,'#3A3A38')
  kitchen(292.636,53.674,E,4.517)
  for(let j of pm)B(296.54,53.681+j*2.306,.973,.604,.347,1.957,'#EDE6D6')
  B(296.54,53.681,2.339,.593,4.351,.588,'#EDE6D6')
  B(296.46,53.681,2.285,.159,4.183,.052,ivory)
  // SORAE service entry and separate staff hatch belong to plan197.
  queue(304.58,48.48,E,.9,4.25)
  plate(301.951,47.429,S,'SORAE')
  // FORNELLA: refectory on south side, oven inside the curved western edge.
  for(let [x,y,a] of [[269.518,41.623,0],[265.619,43.61,0]]){
   meal(x,y,a,'fornella',white,'#6E7350',4);lamp(x,y,2.068,'pendant')
  }
  meal(271.449,41.623,0,'fornella',white,'#6E7350',2)
  lamp(271.449,41.623,2.068,'pendant')
  sofa(268.46,47.18,W,4,.6,6,'#6E7350','banquette','fornella',false)
  for(let i=0;i<3;i++)lamp(268,45.884+i*1.248,2.206,'pendant')
  pizza(265.706,47.469,E-.38)
  cabinet(265.345,46.035,E+.04,.970,.744,.906,steel,cream)
  R19high.pizza(...place(265.345,46.035),E+.04,.906)
  // FORNELLA receiving and service entries rendered by the section.
  queue(274.104,40.43,E,.9,3.614)
  plate(273.611,44.447,S,'FORNELLA')
  // KAIRO: separate receiving and dispatch for the open counter.
  bar(333.207,47.086,W,4.16,4,navy,true)
  B(335.08,46.116,.993,.365,.592,.018,ink)
  B(335.08,46.116,1.011,.314,.541,.012,steel)
  D(335.24,46.116,1.0,.017,.259,steel,7)
  B(335.146,46.116,1.221,.212,.031,.034,steel)
  for(const y of [46.885,47.294,47.715]){
   B(335.056,y,.986,.349,.321,.052,ink)
   B(335.056,y,1.038,.301,.278,.011,'#B6A079')
   B(335.056,y,1.049,.284,.261,.016,steel)
  }
  cabinet(335.067,46.682,W,3.131,.491,.978,steel,'#E0CBA3',true)
  // KAIRO north staff gate and south delivery entrance are on the floor sheet.
  C.layer('sliceLid');B(333.116,47.086,2.189,.104,4.12,.06,ivory);for(let s of pm)D(333.116,47.086+1.67*s,2.246,.009,.75,ink,5);C.layer('slice')
  for(let [x,y,a]of [[326.355,43.59,E],[327.943,43.79,E],[332.253,51.482,E]]){
   meal(x,y,a,'kairo','#E0CBA3',navy,4);lamp(x,y,2.097,'pendant')
  }
  // Floor-numbered waiting position. Keep the shared portal free of posts.
  tick('queueInlay198')
  for(let i of [-1,1])B(330.58,43.97+i*.32,.008,.93,.034,.004,gold)
  // Keep the second queue out of the lift-head exclusion and the receiving aisle.
  plate(327,44.467,S,'KAIRO')
  bar(331.714,40.505,N,1.626,2,'#6B2737')
  backbar(331.714,40.018,N,1.70)
  sofa(327.778,40.11,N,2.208,.546,4,'#6B2737','banquette','bar',false)
  for(let s of pm)table(327.778+s*.559,40.81,0,.642,.441,walnut,ink,.45)
  plate(331.609,42.495,N+.242,'NOCTA',false)
  R19high.frame(...place(331.732,40.166),N).art('16F_NOCTA_메뉴판',0,.02,2.398,.85,.46)
  tick('menuBoard')
  // Cove on the south frontage follows the actual arc rather than a false chord.
  for(let s of pm)for(let i=0;i<2;i++){
   const x=300+s*(8.661+i*7.184),n=i===0?43.99:43.015,a=N-s*(i?.182:.099)
   bench(x,n,a,1.8,ash,'waiting')
   B(...at(x,n,a,0,-.184),1.667,.29,.09,.27,gold,a)
   B(...at(x,n,a,0,-.129),1.698,.222,.036,.201,glow,a)
   L(x,n,.044,2.323,1.366,.221)
  }
  for(let [x,y]of [[292.529,57.159],[307.477,57.107],[297.378,48.447],[266.464,50.54],[273.93,43.916],[331.589,52.488],[282,45.998],[318,45.998]])plant(x,y,1.6)
 }
 function lounge(){
  const vel=green
  // One central pair viewed end-on, flanked by a pair on either side.
  const rug=(x,y,a)=>{
   D(x,y,.039,2.151,.017,gold,48)
   D(x,y,.056,2.051,.01,'#8C7A66',48)
   A(x,y,3.717,3.564,a,.057,.78)
  }
  for(let [x,y,a]of [[300,54.99,E],[295.466,54.835,S],[304.534,54.835,S]]){
   rug(x,y,a)
   for(let s of pm){
    sofa(...at(x,y,a,0,s*.479),a+(s===1?0:N),2.4,.95,2,vel,'velvetPairHalf','lounge')
   }
   table(...at(x,y,a,0,1.692),a,1.2,.6,walnut,gold,.447);tick('teaTable')
   lamp(...at(x,y,a,.396,1.688),.447)
  }
  for(let s of pm){
   sofa(300+s*7.464,54.967,-s*E,4,.7,6,vel,'wallSofa','lounge',false)
   for(let i=0;i<2;i++){
    const x=300+s*(1.878+i*3.779),n=58.792
    for(let v of pm)sofa(x+v*.799,n,-v*.214,1.243,.775,2,vel,'twinSeat','lounge')
    table(x,57.965,0,1.2,.6,'#D9CDB8',gold,.447);tick('teaTable')
    if(i===0||s===1)lamp(x+s*.379,57.966,.447)
    D(x,57.96,.447,.101,.049,cream,12,.129)
   }
  }
  cabinet(300,50.294,S,3,.8,1.013,gold,'#D9CDB8');tick('reception')
  for(let i=0;i<31;i++)B(298.61+i*.0926,49.93,.195,.021,.017,.636,'#A88A4E')
  lcd(300.656,50.211,N,1.013)
  R19high.frame(...place(300.656,50.211),N).art('17F_VIP_데스크화면',0,.031,1.334,.53,.29)
  for(let [x,y]of [[292.56,51.44],[307.44,51.44],[292.62,58.877],[307.514,58.877],[303.768,58.87],[296.232,58.87]])plant(x,y,1.8)
  M.loungeFurnitureCapacity=M.seats.lounge
  // R19.5 / EMBERLY. World X, north (-Z), in metres. Datum is the finished floor.
  const brick='#8A4B33',brass='#B89B6A',cognac='#A0652F',nut='#5A3E2B',stone='#393734'
  const plan=data.ember195,settings=[[265.55,48.04,S,4],[267.965,48.22,E,4],[270.148,48.46,S,4],[268.785,50.9,S,4],[269.565,53.692,E,4],[266.45,50.578,-.788,2],[270.665,51.115,S,2]]
  const ob=[],tables=[],places=[]
  function footprint(x,y,w,d,a=0){ob.push([x,y,w,d,a])}
  for(let [x,y,a,n] of settings){
   meal(x,y,a,'emberly','#AD8054',cognac,n)
   lamp(x,y,2.065,'pendant')
   footprint(x,y,n===4?1.2:.7,n===4?.8:.7,a)
   tables.push([x,y,n]);places.push([x,y,n])
   for(let i of (n===2?[0]:pm))for(let j of pm)footprint(...at(x,y,a,.306*i,(n===4?.668:.626)*j),.437,.46,a+(j>0?N:S))
  }
  // Seven stools and one free knee space. No stacked low/high top over that bay.
  for(const [x,w,h] of [[266.82,4.92,1.027],[269.939,1.314,.75]]){
   B(x,45.01,h-.067,w,.542,.067,nut)
   B(x,45.281,h-.041,w,.012,.024,brass)
   B(x,44.82,.065,w-.055,.092,h-.124,nut)
   footprint(x,45.01,w,.542)
   for(let end of pm)B(x+end*(w/2-.072),45.04,.02,.057,.357,h-.082,brass)
  }
  for(let j=0;j<7;j++){
   const x=264.741+.69*j;chair(x,45.647,S,cognac,'emberly','bar')
   setting(x,45.067,N,1.027);places.push([x,45.647,1]);footprint(x,45.647,.45,.46)
  }
  seat('emberly');places.push([269.939,45.739,1])
  for(let i=0;i<3;i++)L(265.46+i*2.04,45.2,.038,2.28,1.4,.21)
  // One checkout inside and a three-place bench outside. The full 3 m corridor stays clear.
  cabinet(271.8,45.2,S,.60,.9,.75,nut,oak,true)
  B(271.83,45.19,.75,.079,.09,.206,brass)
  B(271.83,45.194,.868,.305,.056,.179,ink)
  B(271.83,45.228,.886,.27,.014,.137,C.glow('#6B8186'))
  B(271.709,45.473,.75,.173,.169,.035,ink)
  footprint(271.8,45.2,.6,.9)
  sofa(273.45,45.005,N,1.818,.516,3,cognac,'bench','waiting',false)
  footprint(273.45,45.005,1.818,.516)
  M.specSeats=M.totalSeats-3
  // A flush menu and bronze entry plaque. No freestanding sign in the corridor.
  plate(272.453,46.55,E,'EMBERLY',false)
  C.groups.slice.children.slice(-2).forEach(o=>{o.position.y+=.67;o.userData.door195=true})
  for(let y of [45.62,47.48])B(272.453,y,.02,.071,.056,2.437,brass).userData.door195=true
  B(272.355,46.55,2.423,.11,1.846,.585,nut).userData.door195=true
  R19high.frame(...place(272.43,45.18),E).art('17F_EMBERLY_메뉴판',0,.015,1.427,.836,.458)
  tick('menuBoard')
  // Reuse the gear on the wall, with its maintenance face to the dining room.
  const service=(x,y,w,a)=>{
   const b=offset(x,y,a)
   b(0,0,.016,w,.108,1.001,brick)
   b(0,0,1.017,w,.17,.049,brass)
   b(0,0,.018,w,.118,.081,nut)
   for(let j=0;j<7;j++)detail(b(0,0,.194+j*.114,w,.11,.005,'#AA7056'))
   footprint(x,y,w,.108,a)
  }
  service(270.428,54.6,1.864,S)
  service(272.36,48.075,1.25,E)
  service(272.36,51.6,4,E)
  service(271.86,54.10,Math.SQRT2,-PI/4)
  // Door leaves swing toward +X. Service gate is half-height and the vestibule door is rated in the plan.
  const gates=[]
  for(const [x,y,full] of [[272.36,49.15,false],[275.2,48.80,true]]){
   let hi=full?2.206:1.013
   const pivot=new T.Group();pivot.position.set(x-260,H,-18-(y+.443));C.add(pivot,true)
   const leaf=(u,z,w,d,t,col)=>{
    const m=new T.Mesh(new T.BoxGeometry(),C.mtl(col));m.scale.set(w,t,d);m.position.set(u,z+t/2,.443);pivot.add(m)
   }
   leaf(0,.021,.061,.872,hi-.021,full?'#676B6B':nut)
   leaf(0,hi-.016,.07,.877,.028,full?steel:brass)
   leaf(0,.821,.133,.1,.125,steel)
   pivot.children.at(-1).position.z=.755
   if(full){
    B(x,y,hi+.019,.115,.927,.079,steel)
    for(let i of pm)B(x,y+i*.455,.012,.124,.023,hi,steel)
    C.layer('sliceLid');B(x,y,hi+.098,.10,.914,1.337,'#D2CBC3');C.layer('slice')
    sign(x+.037,y,1.509,.449,.116,E,'방화문',white,'#932A27')
    const label=C.groups.slice.children.at(-1);pivot.attach(label)
   }
   gates.push({x,y,pivot,setOpen(q){pivot.rotation.y=min(1,max(0,q))*E;C.wakeWC193?.()}})
  }
  // 45° pick-up and a separate return, each terminated on the customer side.
  const tray=offset(271.86,54.1,-PI/4)
  tray(0,-.012,1.066,1.40,.467,.048,steel)
  tray(0,.22,1.074,1.39,.034,.043,brass)
  for(let j of pm)tray(j*.68,0,1.114,.032,.044,.881,brass)
  tray(0,0,1.995,1.405,.276,.074,nut)
  tray(0,.034,1.965,1.378,.092,.03,glow)
  for(let u of [-.385,0,.385]){
   let q=at(271.86,54.1,-PI/4,u,.015)
   D(...q,1.114,.108,.026,white,12,.145)
   D(...q,1.14,.092,.053,'#985333',9,.069)
   detail(D(q[0]+.039,q[1]+.026,1.189,.041,.016,'#71924A',6))
  }
  L(271.58,53.87,.04,1.84,1.74,.262)
  B(272.355,48.035,1.066,.41,.727,.039,steel)
  for(let j=0;j<3;j++)D(272.327,48.14,1.106+j*.026,.111,.026,white,10,.146)
  // 0.60 × 0.60 m riser. No replacement for the old partition above the counter.
  const noFold195=C.groups.slice.children.length
  B(270.3,54.9,.025,.6,.6,2.579,'#736B5D');B(270.3,54.9,2.604,.6,.6,.024,brass)
  B(270.3,55.209,.267,.478,.021,.756,steel)
  footprint(270.3,54.9,.6,.6)
  // Cold preparation, dishwashing and hot equipment all face the working aisle.
  const unit=(x,y,a,w,d,h,c=steel)=>{
   cabinet(x,y,a,w,d,h,c,steel,true);footprint(x,y,w,d,a)
  }
  const wash=(x,y,a,w,n)=>{
   unit(x,y,a,w,.613,.859)
   const b=offset(x,y,a)
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*w/n
    b(u,0,.86,w/n-.083,.413,.009,'#727E82')
    b(u,0,.869,w/n-.11,.347,.008,'#8F999B')
    D(...at(x,y,a,u,-.213),.859,.018,.282,steel,6)
    b(u,-.116,1.119,.027,.220,.021,steel)
   }
  }
  wash(274.788,47.95,W,.54,1)
  unit(274.765,49.625,W,.491,.602,.818,'#747C7B')
  B(274.765,49.625,.818,.309,.335,.05,ink)
  for(let y of [50.567,51.833]){
   unit(274.711,y,W,1.196,.74,1.901)
   B(274.328,y,1.532,.041,.394,.14,ink)
   B(274.282,y-.451,.68,.049,.033,.60,steel)
   B(274.312,y+.208,1.17,.03,.152,.062,navy)
  }
  unit(274.716,53.202,W,1.386,.747,.879)
  B(274.697,53.15,.879,.54,.78,.03,birch)
  wash(272.838,50.372,E,1.214,2)
  unit(272.84,51.408,E,.748,.653,.863)
  B(273.161,51.41,.238,.019,.63,.419,'#7B868E')
  unit(272.838,52.691,E,1.693,.65,.882)
  for(let i of [0,1,2])for(let j=0;j<=i+2;j++)detail(D(272.853,52.285+i*.39,.882+j*.027,.114,.027,white,10,.141))
  unit(272.209,54.456,-PI/4,1.203,.474,.883)
  unit(273.223,55.95,0,1.47,.616,.85)
  unit(271.019,54.959,S,.68,.417,.81,nut)
  for(let j=0;j<3;j++)detail(D(270.813+j*.20,54.924,.81,.082,.209,birch,8))
  unit(274.704,55.10,W,2.2,.737,.889,'#555859')
  B(275.103,55.10,.886,.112,2.238,1.251,brick)
  B(274.689,55.709,.89,.603,.882,.04,ink)
  for(let i=0;i<10;i++)detail(B(274.69,55.331+i*.084,.931,.58,.026,.031,steel))
  for(let i of pm)detail(D(274.712,54.947+i*.159,.894,.143,.027,ink,10))
  B(274.707,54.261,.892,.56,.394,.035,stone)
  B(274.687,55.10,1.976,.959,2.548,.239,steel)
  B(274.234,55.10,1.951,.029,2.339,.026,ivory)
  B(274.807,55.1,2.215,.555,1.15,.536,'#90999B')
  B(275.027,55.1,2.751,.356,1.136,.367,steel)
  B(275.104,55.1,2.721,.048,1.211,.426,ink)
  const fireWall=(x,n,a,kind)=>{
   const b=offset(x,n,a)
   b(0,.039,.395,.31,.074,.583,'#713731')
   D(...at(x,n,a,0,.14),.459,.09,.409,'#BC3428',9)
   b(0,.135,.871,.149,.077,.053,ink)
   sign(...at(x,n,a,0,.081),.988,.242,.092,a,kind,white,'#A5372A')
  }
  C.groups.slice.children.slice(noFold195).forEach(m=>{if(m.position.y>H+1.03)m.userData.door195=true})
  fireWall(272.298,48.544,W,'ABC')
  fireWall(274.088,47.665,N,'K')
  const meta195=M.ember195={area:plan.area,prepArea:plan.prepArea,tables,waiting:3,restaurant:M.seats.emberly,counter:8,places,clearance:[1.2,1.2,3],obstacles:ob}


  // Half-open kitchen, independent delivery and accessible entrance. X / north (metres).
  // Build the 10 cm grid on demand, never on the first frame. Ignore the stationary
  // furniture above-head parts. Callers open the appropriate gate before crossing.
  const circle=(x,y,r)=>{
   for(const [u,v,w,d,a]of ob){
    if(abs(x-u)>w+d+r||abs(y-v)>w+d+r)continue
    const X=abs((x-u)*cos(a)+(y-v)*sin(a)),Y=abs((v-y)*cos(a)+(x-u)*sin(a))
    if(max(0,X-w/2)**2+max(0,Y-d/2)**2<r*r)return false
   }
   return true
  }
  let cells195
  function route195(start,goal,role='guest'){
   const Wd=225,Ht=132,Sz=Wd*Ht,idx=(x,y)=>round((x-264)*10)+Wd*round((y-44.5)*10)
   const atCell=i=>[264+i%Wd*.1,44.5+Math.floor(i/Wd)*.1]
   const inside=(p,x,y)=>{let flag=false
    for(let j=0,k=p.length-1;j<p.length;k=j++)if((p[j][1]>y)!==(p[k][1]>y)&&x<(p[k][0]-p[j][0])*(y-p[j][1])/(p[k][1]-p[j][1])+p[j][0])flag=!flag
    return flag
   }
   if(!cells195){
    cells195=new Uint8Array(Sz)
    const walls=data.edges.filter(e=>e[0]<281&&e[5]!=='servery195')
    for(let k=0;k<Sz;k++){
     const [x,y]=atCell(k)
     if(!inside(data.plate[0],x-260,y+18)||y<44.91||x>286||x>275.16&&y>51.32||!circle(x,y,.223))continue
     if(walls.some(([u,Z,a,L,w])=>abs((x-u)*cos(a)+(y+Z)*sin(a))<L*.5+.22&&abs((x-u)*sin(a)-(y+Z)*cos(a))<w*.5+.22))continue
     cells195[k]=inside(plan.kitchen[0],x-260,y+18)?2:x>275.16&&y>47.6?3:1
    }
   }
   const a=idx(...start),b=idx(...goal),q=[a],prev=new Int32Array(Sz).fill(-1)
   const walk=k=>k>=0&&k<Sz&&!!cells195[k]&&(role==='staff'||(role==='supply'?cells195[k]>=2:cells195[k]===1))
   if(!walk(a)||!walk(b))return []
   prev[a]=a
   for(let i=0;i<q.length&&prev[b]===-1;i++){
    for(const j of [1,-1,Wd,-Wd]){
     const k=q[i]+j;if(!walk(k)||prev[k]!==-1)continue
     prev[k]=q[i];q.push(k)
    }
   }
   if(prev[b]===-1)return []
   const path=[]
   for(let k=b;k!==a;k=prev[k])if(k===b||prev[k]-k!==prev[prev[k]]-prev[k])path.push(atCell(k))
   path.push(atCell(a));return path.reverse()
  }
  // Actual table capacities, not a timer-driven counter. A reservation holds its slot
  // during return. Parties that cannot sit together in the alcove roam on this floor.
  const visitors=new Map(),taken=new Map(),slots=places.map(([x,y,size],i)=>({id:i,x,y,size}))
  let serial=0,current=0,last=0
  const queueEvents=new Set()
  function signal(p,phase){
   p.phase=phase
   for(const fn of queueEvents)fn({...p})
  }
  function arrange(){
   let benchFree=3
   for(const p of visitors.values()){
    if(p.phase==='seated'||p.phase==='return')continue
    const slot=slots.filter(s=>!taken.has(s.id)&&s.size>=p.size&&(!p.wheel||s.id===14)&&(!p.wheel?s.id!==14:true)).sort((a,b)=>a.size-b.size)[0]
    if(slot){
     current=p.number;taken.set(slot.id,p.number);p.slot=slot.id;p.goal=[271.51,46.55];p.seat=[slot.x,slot.y]
     signal(p,'return')
    }else{
     const wait=benchFree>=p.size&&!p.wheel
     if(wait)benchFree-=p.size
     const phase=wait?'bench':'roam'
     p.goal=wait?[274.02-(benchFree+(p.size-1)*.5)*.59,45.38]:[281.86,45.42]
     if(phase!==p.phase)signal(p,phase)
    }
   }
   paint()
  }
  function ticket(size=1,wheel=false){
   if(!Number.isInteger(size)||size<1||size>4||wheel&&size!==1)return null
   const p={number:++serial,size,wheel,phase:'new'}
   visitors.set(p.number,p);last=p.number;arrange();return {...p}
  }
  function arrive(n){const p=visitors.get(n);if(p?.phase!=='return')return false;p.goal=p.seat;signal(p,'seated');paint();return true}
  function leave(n){const p=visitors.get(n);if(!p)return false;taken.delete(p.slot);visitors.delete(n);signal(p,'left');arrange();return true}
  function snapshot(){return [...visitors.values()].map(p=>({...p}))}
  const screen=document.createElement('canvas');screen.width=512;screen.height=256
  const texture=new T.CanvasTexture(screen);texture.encoding=T.sRGBEncoding
  const display=new T.Mesh(new T.PlaneGeometry(.547,.274),new T.MeshBasicMaterial({map:texture}))
  display.position.set(14.334,H+1.31,-65.414);C.add(display,true)
  B(274.334,47.483,1.005,.623,.129,.498,stone)
  B(274.334,47.404,1.081,.347,.042,.046,ink)
  B(274.334,47.381,1.066,.211,.033,.047,cream)
  footprint(274.334,47.46,.64,.16)
  function paint(){
   let p=screen.getContext('2d'),rows=snapshot(),pending=rows.filter(v=>v.phase==='return')
   p.fillStyle='#20252a';p.fillRect(0,0,512,256);p.textAlign='center'
   p.fillStyle='#EFBD80';p.font='bold 52px "Malgun Gothic"';p.fillText('번호표  ·  '+String(last||1).padStart(3,'0'),256,75)
   p.fillStyle='#FAF3E8';p.font='bold 49px "Malgun Gothic"'
   p.fillText(pending.length?'호출  '+String(pending.at(-1).number).padStart(3,'0'):'대기  '+(rows.length-taken.size)+'팀',256,155)
   p.fillStyle='#F7CC91';p.font='bold 36px "Malgun Gothic"';p.fillText('번호 받기           입장',256,226)
   texture.needsUpdate=true;C.wakeWC193?.()
  }
  const api=C.ember195={ticket,arrive,leave,snapshot,onChange(fn){queueEvents.add(fn);return ()=>queueEvents.delete(fn)},route:route195,gates,locations:{ticket:[274.334,46.84],entrance:[272.36,46.55],pickup:[271.233,53.313],delivery:[275.2,48.8]},meta:meta195}
  paint()
  const bind=C.bindWC193,prevTick=C.tickWC193
  C.tickWC193=now=>{
   prevTick?.(now)
   const t=performance.now()
   for(const g of gates)if(g.animation){
    let u=(t-g.animation)/710
    if(u>=4){g.setOpen(0);g.animation=0;continue}
    const k=min(1,u,4-u);g.setOpen(k*k*(3-2*k))
   }
  }
  C.bindWC193=(canvas,getCamera,wake)=>{
   bind?.(canvas,getCamera,wake)
   const undo=C.unbindWC193
   let down=null
   function tap(e){
    if(!C.groups.slice?.visible||!C.scene.visible||e.isPrimary===false||e.wc193||(globalThis.PARKING&&globalThis.PARKING.floor?.C!==C)){down=null;return}
    if(e.type==='pointerdown'){down=[e.clientX,e.clientY,e.timeStamp];return}
    if(!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>7||e.timeStamp-down[2]>550)return
    down=null
    const cam=getCamera(),r=canvas.getBoundingClientRect(),ppm=r.height*cam.zoom/(cam.top-cam.bottom)
    if(ppm<25)return
    const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(C.scene.matrixWorld)
    function match(x,y,h,R){
     const p=new T.Vector3(x-260,H+h,-18-y).applyMatrix4(vp)
     return abs(p.z)<1&&Math.hypot(r.left+(1+p.x)*r.width/2-e.clientX,r.top+(1-p.y)*r.height/2-e.clientY)<max(16,ppm*R)
    }
    if(match(274.334,47.414,1.31,.37)){
     const r=new T.Raycaster()
     const b=canvas.getBoundingClientRect()
     r.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam)
     const uv=r.intersectObject(display,false)[0]?.uv
     const p=snapshot().filter(x=>x.phase==='return').at(-1)
     if(p&&uv&&uv.x>.55&&uv.y<.4)arrive(p.number);else ticket()
    }else if(match(271.8,45.2,1,.33)){
     const p=snapshot().find(x=>x.phase==='seated');if(p)leave(p.number)
    }else for(const g of gates)if(match(g.x,g.y,.92,.37)){g.animation=performance.now();wake()}
   }
   canvas.addEventListener('pointerdown',tap,true);canvas.addEventListener('pointerup',tap,true)
   C.unbindWC193=()=>{canvas.removeEventListener('pointerdown',tap,true);canvas.removeEventListener('pointerup',tap,true);undo?.();texture.dispose();queueEvents.clear()}
  }


  // R19.3 • SE bay is now fitted by wc13. No bar, staff equipment or seats.
 }
 ;({13:culture,14:canteen,15:office,16:restaurants,17:lounge})[f]()
 C.layer('slice')
 if(M.specSeats==null)M.specSeats=M.totalSeats-(f===16?M.seats.waiting:0)
 C.tally('upperDecorSeats',M.specSeats)
 return M
}


;
// R12. All quantities in the fire schedule are provisional, pending review.
// h is a floor level, z is the device centre or the underside of its soffit.
function fireKit12(C) {
  if(C.fire12)return C.fire12;
  const {box,cyl,bar,text,glow,tally,light}=C, log=C.fireSchedule12=[];
  const white='#F2F2F2',brass='#B89B6A',red='#B3202A',rubber='#1A1A1A';
  const units={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]};
  function mark(type,x,y,z,f) {tally('fire_'+type);log.push({type,x,y,z,f})}
  function side(x,y,h,f){
    const [a,b]=units[f],p=(u,v,z)=>[x-b*u+a*v,y+a*u+b*v,h+z];
    return {p,rect:(u,v,z,w,d,H,c)=>box(...p(u,v,z),a?d:w,a?w:d,H,c),
      disc:(u,v,z,r,c)=>bar(...p(u,v,z),...p(u,v+.028,z),r,c,10)}
  }
  // a24 (광수 19): wall units keep the full door width + 0.3 m clear on the
  // same wall, at the same storey. Any door already built is respected.
  const moved=C.fireNudged12=[];
  function clearOfDoors(x,y,h,f,half){
    const along=f==='N'||f==='S';
    for(let pass=0;pass<4;pass++){
      let hit=false;
      for(const d of C.doors||[]){
        if(!Number.isFinite(d?.x)||!Number.isFinite(d?.y))continue;
        if(Math.abs((d.h??0)-h)>2)continue;
        const w=d.w??d.width??1;
        const off=along?y-d.y:x-d.x,run=along?x-d.x:y-d.y;
        if(Math.abs(off)>.5)continue;
        const need=w/2+.3+half;
        if(Math.abs(run)>=need)continue;
        const shift=(run<0?-1:1)*(need-Math.abs(run)+.01);
        if(along)x+=shift;else y+=shift;
        hit=true;
      }
      if(!hit)break;
    }
    return [x,y];
  }
  function ext(x,y,h,f,k=false){
    {const [u,v]=clearOfDoors(x,y,h,f,.2);if(u!==x||v!==y){moved.push(['ext',x,y,u,v,h]);x=u;y=v}}
    mark(k?'K':'ABC',x,y,h,f);
    const {p,rect}=side(x,y,h,f),paint='#C8202A';
    // Coordinates are surveyed at the wall surface. A solid, wall-hung
    // steel return backs the label so the reverse cannot show mirrored text.
    rect(0,.011,.41,.374,.022,.856,red);
    rect(0,.024,.46,.323,.012,.762,'#EEE9DD');
    for(const s of [-1,1])rect(s*.177,.096,.41,.02,.174,.856,red);
    for(const z of [.41,1.242])rect(0,.102,z,.337,.172,.024,red);
    cyl(...p(-.02,.105,.434),.074,.051,rubber,10);
    cyl(...p(-.02,.105,.485),.069,.448,paint,12);
    cyl(...p(-.02,.105,.933),.069,.054,paint,12,.024);
    cyl(...p(-.02,.105,.612),.070,.122,white,12);
    rect(-.02,.105,.997,.174,.043,.034,rubber);
    bar(...p(.047,.119,1.014),...p(.115,.118,.875),.014,rubber,7);
    bar(...p(.115,.118,.875),...p(.093,.118,.553),.014,rubber,7);
    rect(0,.013,1.385,.38,.026,.164,red);
    text(k?'K급 소화기':'소화기',...p(0,.028,1.467),.36,.145,f,white,red);
    if(h===0)C.obstacle(...p(0,.10).slice(0,2),units[f][0]?.20:.38,units[f][0]?.38:.20);
  }
  function cab(x,y,h,f){
    {const [u,v]=clearOfDoors(x,y,h,f,.4);if(u!==x||v!==y){moved.push(['cab',x,y,u,v,h]);x=u;y=v}}
    mark('cabinet',x,y,h,f);mark('call',x,y,h+1.34,f);
    const {p,rect,disc}=side(x,y,h,f);
    rect(0,-.012,.035,.75,.12,1.8,red);
    rect(0,.052,.068,.69,.012,1.088,'#D42A2A');
    rect(.277,.068,.567,.024,.024,.18,'#6B6E72');
    text('소화전',...p(0,.061,.68),.44,.15,f,white,red);
    disc(-.18,.048,1.43,.075,'#6B6E72');
    disc(-.18,.075,1.43,.065,'#D42A2A');
    disc(.144,.048,1.34,.077,white);
    disc(.144,.075,1.34,.051,red);
    disc(0,.048,1.696,.03,glow('#FF3B30',1));
    text('비상벨',...p(.144,.051,1.49),.22,.079,f,white,red);
  }
  function exit(x,y,z,f){mark('exit',x,y,z,f);C.exit(x,y,z,f);
    const [a,b]=units[f];if(z<17)light(x+a*.45,y+b*.45,z-2.46,1.2,1.2,'#009A44',.08)}
  function guide(x,y,z,f,dir=1) {mark('guide',x,y,z,f);if(window.Sign26?.here(C,z,x,y))return window.Sign26.note(C,x,y,z,{E:Math.PI/2,W:-Math.PI/2,N:Math.PI,S:0}[f],'g');text(dir>0?'→':'←',x,y,z,.36,.12,f,'#009A44','#FBFDF8')}/* 통로유도등 = 흰 바탕 초록(형식승인 9조 2항) */
  function head(x1,y1,x2,y2,z){
    const n=Math.ceil((x2-x1)/3.2),m=Math.ceil((y2-y1)/3.2);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=x1+(i+.5)*(x2-x1)/n,y=y1+(j+.5)*(y2-y1)/m;
      mark('sprinkler',x,y,z);
      cyl(x,y,z-.024,.04,.023,white,8);
      cyl(x,y,z-.048,.019,.024,brass,6);
    }
  }
  function alarm(x,y,z,heat=false){
    mark(heat?'heat':'smoke',x,y,z);
    cyl(x,y,z-.04,.055,.04,white,10);
    cyl(x,y,z-.045,.031,.005,heat?red:'#6B6E72',8);
  }
  function em(x,y,z){mark('emergency',x,y,z);box(x,y,z-.026,.15,.15,.025,'#EDEDED')}
  function baffle(x,y,u,v,z,shutter=false,drop=.6,opaque=false){
    const w=Math.hypot(x-u,y-v),angle=Math.atan2(v-y,u-x),a=(x+u)/2,b=(y+v)/2;
    if(shutter){
      box(a,b,z-.102,w,.18,.102,'#6B6E72',angle);
      box(a,b,z-.107,w,.038,.009,rubber,angle);
      mark('shutter',a,b,z);
    }
    if(drop){
      box(a,b,z-drop,w,.026,drop,opaque?'#F4F1EA':C.glass('#CFE3E8',.24),angle);
      box(a,b,z-drop,w,.04,.024,'#8C6A43',angle);
      mark('baffle',a,b,z);
    }
  }
  function high(x,y,z,f,type) {
    mark(type,x,y,z,f);
    const {p,rect}=side(x,y,z,f);
    rect(0,.15,-.16,.31,.26,.32,'#6B6E72');
    if(type==='monitor'){
      cyl(...p(0,.26,-.11),.11,.22,red);
      bar(...p(0,.27,.075),...p(0,.64,-.057),.062,red,8);
    }else rect(0,.29,-.064,.134,.036,.135,rubber);
  }
  function grille(x,y,z,f,w=.8){
    mark('grille',x,y,z,f);const {rect}=side(x,y,z,f);
    rect(0,.075,-.3,w,.04,.6,'#3A3C40');
    for(let i=0;i<6;i++)rect(0,.098,-.263+.096*i,w-.028,.026,.025,'#8A8D92')
  }
  return C.fire12={ext,cab,exit,guide,head,alarm,em,baffle,high,grille,log};
}


function service12(C,terrace){
  const {THREE:T,box,cyl,bar,wall,door,art,text,light,tally,obstacle}=C;
  const bronze='#8C6A43', gild='#C3A069', edge='#6E5233', navy='#1F2A44', stone='#D9C7A7',
        oak='#5A3B26', ivory='#ECE5D9', ink='#272728', porcelain='#F4F2EE', steel='#C9CCCF',
        lamp=C.glow('#FFDEAA',0.84), warm=C.glow('#FFC47D',.48), pane=C.glass('#CFE3E8',.25);
  const P=PLAN, B=P.gate, G=B+.01, roof=P.roof;
  const all=!C.mode||C.mode==='all',isRoof=all||C.mode==='roof',isGate=all||C.mode==='gate',
        isCinema=all||(!isGate&&!isRoof);
  const F=fireKit12(C);
  // pack11 clones each colour into the solid stream. The metal and WC panel
  // use the same sRGB grey with different finishes. Scope the distinction
  // to this terrace instance without changing the shared cinema palette.
  let storeMetal;
  if(terrace){
    class Steel198 extends T.Color {}
    storeMetal=C.mtl('#4A4F57').clone();
    storeMetal.color=new Steel198().copy(storeMetal.color);
    const prior=C.lookup13||lookup12;
    const finish={
      '8a8f94':[.5,.4,.4,0],'4a4d50':[.5,.4,.4,0],'3a3f44':[.5,.4,.4,0],
      '7e8a5a':[.9,0,0,0],'cfc2aa':[.85,0,.3,3],'e9e4da':[.4,0,.7,0],
      '4e4a47':[.85,0,.2,0],'4a4f57':[.7,0,.2,0],'edeae3':[.2,0,.8,3]
    };
    C.lookup13=color=>color instanceof Steel198?[.7,.3,.4,0]:
      finish[color.clone().convertLinearToSRGB().getHexString()]||prior(color)
  }
  const audit=C.service||={fire:F.log,provisional:true,wc:[],escalators:[],elevators:[],stairs:[],shutters:[],gateHeight:B};
  // Keep tiny physical details (inlays, icons, risers, etc.) as faces, not 3D cubes.
  let faces=new Map(),detail=0;
  function tri(c,...points) {
    if(!faces.has(c))faces.set(c,{near:[],far:[],changed:false});
    const arr=faces.get(c);
    if(detail)arr.changed=true;
    for(const [x,y,h] of points){
      if(detail>=0)arr.near.push(x,h,-y);
      if(detail<=0)arr.far.push(x,h,-y);
    }
  }
  function quad(c,a,b,d,e){tri(c,a,b,d,a,d,e)}
  function tile(x1,y1,x2,y2,h,c) {quad(c,[x1,y1,h],[x2,y1,h],[x2,y2,h],[x1,y2,h])}
  function flush() {
    function geom(p){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*p.length/3),2));
      g.computeVertexNormals();
      return g;
    }
    for(const [m,rec] of faces) {
      if(!rec.near.length)continue;
      const mesh=new T.Mesh(geom(rec.near),m&&m.isMaterial?m:C.mtl(m));
      if(rec.changed)mesh.userData.farGeo=geom(rec.far);
      mesh.name='Cinema service | inlays';
      C.add(mesh);
    }
    faces.clear();
  }
  function layer(name) {flush();C.layer(name)}
  // u along the wall to the viewer's right, v out of the wall toward the viewer.
  function onWall(x,y,h,f) {
    const [fx,fy]={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]}[f];
    function p(u,v,z=0){return [x-fy*u+fx*v,y+fx*u+fy*v,h+z]}
    function b(u,v,z,w,d,H,m) {return box(...p(u,v,z),fx?d:w,fx?w:d,H,m)}
    function q(u,v,z,w,H,m){quad(m,p(u-w/2,v,z),p(u+w/2,v,z),p(u+w/2,v,z+H),p(u-w/2,v,z+H))}
    return {p,b,q};
  }
  // Obstacle geometry and the solid parts of a wall are produced together.
  // A gap without an id is an open privacy entrance, not a dummy door.
  function boundary(axis,coord,start,end,h,H,c,gaps=[],depth=.12,foot=false){
    const xRun=axis==='x', pt=t=>xRun?[t,coord]:[coord,t];
    const segment=(a,b,z,hi,col,t=depth)=>{
      if(b-a>.001&&hi>.001)wall(...pt(a),...pt(b),z,hi,col,t);
    };
    let u=start;
    const body=(a,b)=>{
      segment(a,b,h,H,c);
      if(foot){
        segment(a,b,h+.015,.094,edge,depth+.018);
        segment(a,b,h+H-.046,.049,bronze,depth+.008);
      }
    };
    for(const [v,w,id,face,kind='fire'] of gaps) {
      body(u,v-w/2);
      const clear=kind==='auto'?2.6:2.32;
      segment(v-w/2,v+w/2,h+clear,H-clear,c);
      if(id){
        const handle=door(id,...pt(v),h,w,face,kind);
        // All automatic doors in this part of the plan serve private cubicles.
        // Keep the standard moving-door handle but use opaque sliding panels.
        const solid=kind==='store'||/^R12-E[4-7]$/.test(id);
        if(kind==='fire'||solid)for(const leaf of handle?.leaves||[])
          for(const part of leaf.parts)if(part.m.scale.y>.8){
            part.m.material=solid?storeMetal:C.mtl('#6B6E72');
            if(solid&&part.m.scale.x>.5)part.m.scale.x=leaf.width+.0002
          }
        if(kind==='auto')for(const leaf of handle?.leaves||[])
          for(const part of leaf.parts)if(part.m.material.transparent)part.m.material=C.mtl(navy);
      }
      u=v+w/2;
    }
    body(u,end);
  }
  const coreStops=[0,7,17,21.5,26,30.5], cinemaStops=[0,P.rear,17];
  const descriptions=[
    ...P.lift.map(([a,b,c,d],i)=>({id:'EV-C'+(i+1),bay:[a,c,b,d],through:true,speed:1.75,stops:cinemaStops})),
    {id:'EV-R1',bay:[47.6,52,50.35,55.35],speed:1.75,stops:coreStops},
    {id:'EV-R2',bay:[47.6,55.35,50.35,58],speed:1,stops:coreStops}];
  const liftsById=descriptions.map(({id,bay,speed,through=false,stops},i)=>{
    const existing=audit.elevators.find(v=>v.id===id);
    if(existing)return existing;
    const [a,c,b,d]=bay;
    const lift={id,bay,x:(a+b)/2,speed,through,capacity:through?17:15,kg:through?1150:1000,
      car:[1.6,through?2.1:1.4],doorWidth:through?1.1:.9,
      stops:stops.map(h=>(through?h>0:i===2)?[h,d,'N']:[h,c,'S']),landings:[]};
    audit.elevators.push(lift);
    return lift
  });
  // The same object is filled from the common shaft schedule by section12.
  const cars=C.liftCars12||(C.liftCars12={});
  audit.callLift=(id,stop,credentials)=>cars[id]?.call(stop,credentials)??false;
  function lift(i,h,name,H=3,shaftOnly=false) {
    const data=liftsById[i],{x,id,bay,through,doorWidth:d}=data;
    const [a,south,e,north]=bay,w=e-a,dep=north-south,
          [_,y,f]=data.stops.find(v=>v[0]===h),{p,b,q}=onWall(x,y,h,f);
    if(data.landings.includes(h))return;
    const onRoof=through&&h===17;
    if(onRoof){ // 4층 마당 탑: 승강기는 한 대(EV-C2, x 55.7)인데 옛 두 칸의 빈 문틀이 x 55.1·57.3 에 남아 뚫려 있고 진짜 문을 반쯤 가렸음(12/27) → 트인 자리 하나 + 유리 자동문(gates26.js)
      data.landings.push(h);tally('liftLandingDoors');
      if(data.landings.length===1)tally('cinemaLifts');
      if(i!==1)return;
      const g=window.Gate26.of(4)[0],W=1.9,X=55.7,T=2.5,Y=12.733;
      for(const [l,r] of [[54,X-W/2],[X+W/2,58.4]])box((l+r)/2,Y,h,r-l,.133,H,'#D8CBB4');
      box(X,Y,h+T,W,.133,H-T,'#D8CBB4');
      for(const s of [-1,1])box(X+s*(W/2+.02),Y+.02,h,.052,.14,T+.04,edge);
      box(56.2,12.27,h-.03,4.2,1.15,.045,edge);box(X,12.27,h+.013,W,1.1,.006,'#4A4744'); // 승강기 앞 바닥과 깔판
      box(X,Y+.02,h+T,W+.092,.14,.07,edge);box(X,12.827,h+2.808,1.289,.045,.027,warm);
      if(C.floor12!==4)for(const q of window.Gate26.parts(g)){const [x,y]=window.Gate26.place(g,q,0);box(x,y,h+q[4],q[5],q[6],q[7],q[8]?C.glass():GLASS26.frame)}
      return;
    }
    if(!onRoof){
      b(0,-dep+.064,0,w-.012,.124,H,stone);
      for(const s of [-1,1])b((w/2-.064)*s,-dep/2,0,.12,dep-.204,H,stone)
    }
    for(const s of [-1,1]){
      b((w+d)*s/4,-.067,0,(w-d)/2,.133,H,onRoof?'#D8CBB4':stone);
      b((d+.05)*s/2,-.016,0,.052,.102,2.31,edge);
      q((d+.05)*s/2,.038,.02,.012,2.29,gild);
    }
    b(0,-.065,2.307,d,.128,H-2.307,onRoof?'#D8CBB4':stone);
    b(0,-.034,2.273,d+.125,.154,.076,edge);
    // One travelling cab and the selected stop's leaves are drawn with
    // the department bank. Keep other visible stops physically closed.
    const active=C.floor12&&((h===0&&C.floor12===1)||
      (h===7||h===P.rear)&&C.floor12>1&&C.floor12<4||
      h===17&&C.floor12===4||h>17&&C.floor12===4+Math.round((h-17)/4.5))
    if(!active){
      b(0,-.192,.005,d+.088,.393,.018,gild);
      for(const s of [-1,1])b(d*.25*s,-.081,.022,d/2-.006,.039,2.258,bronze);
    }
    b(0,.027,2.808,1.289,.045,.027,warm);
    data.landings.push(h);tally('liftLandingDoors');
    if(data.landings.length===1)tally(through?'cinemaLifts':'coreLifts');
  }
  // R19.12 · 1F cinema's upper view. Use the actual 1F east cinema
  // car, not the former pair of dummy doors facing north at y=12.8.
  function cinemaLanding1912(){
    layer('high');
    const id='EV-C2',h=P.rear,shaft=lifts18.survey('1F').shafts.find(s=>s.id===id);
    const {x:X,z:Z,w}=shaft.faces[0],x=X-260,y=18-Z,L=52.47,R=58.4;
    const [a,b,c,d]=[shaft.bay[0]-260,18-shaft.bay[3],shaft.bay[2]-260,18-shaft.bay[1]];
    const cx=(a+c)/2,cy=(b+d)/2;
    const row=liftsById[1];
    Object.assign(row,{x:cx,doorWidth:w,through:false,car:[c-a-.58,d-b-.58],
      stops:shaft.cn.st.map(k=>[k,x,'W']),landings:[0,h]});
    // Two non-overlapping slabs. The east alcove is clear of the
    // projector stairs to the west and of both H4S door sweeps.
    const slabs=[[L,d,R,15],[L,b,x,d]];
    for(const [l,s,r,n] of slabs){
      box((l+r)/2,(s+n)/2,h-.22,r-l,n-s,.211,edge);
      box((l+r)/2,(s+n)/2,h-.009,r-l,n-s,.009,stone);
    }
    function guard(x1,y1,x2,y2){
      const dx=x2-x1,dy=y2-y1,N=Math.ceil(Math.hypot(dx,dy)/1.27);
      for(let j=0;j<N;j++){
        const q=(j+.5)/N;
        box(x1+q*dx,y1+q*dy,h+.064,dx?Math.abs(dx)/N-.018:.023,dy?Math.abs(dy)/N-.018:.023,1.011,pane);
      }
      for(let j=0;j<=N;j++)cyl(x1+j*dx/N,y1+j*dy/N,h,.021,1.10,bronze,10);
      bar(x1,y1,h+1.10,x2,y2,h+1.10,.023,gild,10);
      bar(x1,y1,h+.061,x2,y2,h+.061,.028,edge,8);
    }
    guard(L+.026,b+.026,x-.01,b+.026);
    guard(L+.026,b+.026,L+.026,12.28);
    guard(L+.026,13.615,L+.026,14.96);
    guard(c-.01,d+.026,R-.026,d+.026);
    guard(R-.026,d+.026,R-.026,14.96);
    // Honed stone returns, bronze jambs, flush steel threshold and
    // a two-stage centre-opening landing door driven by the actual cab.
    const sill=3.57; // Continue the 1F jambs up to the cinema landing.
    for(const k of [-1,1])box(cx,cy+k*((d-b)/2-.06),sill,c-a,.12,16.4-sill,stone);
    box(c-.06,cy,sill,.12,d-b-.24,16.4-sill,stone);
    box(a+.06,cy,sill,.12,d-b-.24,h-sill,edge);
    box(a+.06,cy,h+2.24,.12,d-b-.24,16.4-h-2.24,stone);
    const leaves=[];
    for(const k of [-1,1]){
      const span=(d-b-w)/2-.12;
      box(a+.06,y+k*(w+span)/2,h,.12,span,2.24,edge);
      box(a-.014,y+k*(w/2+.032),h,.064,.062,2.244,bronze);
      for(let j=0;j<2;j++){
        const dw=w/4,pos=y+k*dw*(j+.5);
        for(const [dx,dz,dep,len,col] of [[.072,0,.026,dw-.004,bronze],[.055,-k*(dw/2-.018),.008,.013,gild]]){
          const leaf=box(x+dx+j*.036,pos+dz,h+.004,dep,len,2.215,col);
          leaf.userData.live11=true;
          leaves.push([leaf,leaf.position.z,-k*dw*(2-j)]);
        }
      }
    }
    box(x+.151,y,h-.017,.332,w+.028,.017,steel);
    box(x-.016,y,h+2.222,.082,w+.135,.059,bronze);
    text('EV-C2   ·   1F ↓',x-.025,y,h+2.474,1.29,.235,'W',porcelain,navy);
    box(x-.036,y+.82,h+.87,.076,.144,.31,navy);
    text('↓',x-.079,y+.82,h+1.025,.112,.16,'W',porcelain,'#007D75');
    const rx=57.2,ry=13.37,side=1.72,green='#116663';
    C.label('H4S-refuge',rx,ry,h+.005,side,side,'U',(g,W,H)=>{
      g.fillStyle=green;g.fillRect(0,0,W,H);g.strokeStyle='#F7E9CA';g.lineWidth=5;
      g.strokeRect(9,9,W-18,H-18);g.translate(W/2,H*.38);g.scale(W/100,H/100);
      g.strokeStyle=g.fillStyle='#FFFFFF';g.lineWidth=3.1;g.lineCap='round';g.lineJoin='round';
      g.beginPath();g.arc(-5,-19,4.4,0,Math.PI*2);g.fill();
      g.beginPath();g.arc(-6,6,13,.48,4.24);g.stroke();
      g.beginPath();g.moveTo(-5,-12);g.lineTo(-3,2);g.lineTo(10,2);g.lineTo(16,15);
      g.lineTo(21,13);g.moveTo(-4,-6);g.lineTo(7,-6);g.stroke();
      g.font='700 10px Pretendard, sans-serif';g.textAlign='center';g.fillText('휠체어 대피공간',0,38,84);
    });
    text('←  EV',54.99,12.59,h+.006,1.03,.28,'U',porcelain,green);
    text('1F ↓',53.43,11.59,h+.006,.91,.30,'U',porcelain,green);
    const route=[[55,13.30,h],[53.4,13.30,h],[53.4,y,h],[x,y,h],[cx,y,h],[cx,y,0],[x,y,0],[53.55,y,0],[53.55,12.32,0]];
    audit.rearLanding=[L,d,R,15,h];
    const landing=audit.h4Landing1912={id,h,slabs,route,refuge:[rx,ry,side,side],door:w,clear:x-L-.049,
      shown:()=>C.groups.high.visible,open:0,slide(q){this.open=q;for(const [o,z,k] of leaves)o.position.z=z+k*q}};
    for(const r of C.wheelchairRoutes1912)if(r.hall===4){
      r.toLift=route;r.toRefuge=[route[0],[rx,ry,h]];
    }
    tally('liftLandingDoors');
    // A press at the landing calls the car. When fully open a second
    // press sends it to the opposite end of this wheelchair route.
    C.rideH41912=()=>{
      const car=cars[id],here=landing.shown()?h:0;
      if(!car)return false;
      return car.call(Math.abs(car.h-here)<.001&&car.open>.98?h-here:here);
    };
  }
  function throughLifts(upperOnly=false){
    for(let i=0;i<2;i++){
      if(isCinema){
        if(!upperOnly){layer('main');lift(i,0,'1F')}
        layer('high');lift(i,P.rear,'4관',C.floor12===2?2.65:3);   // 2층 보기: 승강장 벽이 그 높이(13.4 m)에서 깨끗이 끝나게
        const x=liftsById[i].x;
        for(const [a,d] of [[upperOnly?7:3,P.rear-(upperOnly?7:3)],[P.rear+3,17-P.rear-3]]){
          for(const y of [9.872,12.728])box(x,y,a,2.193,.142,d,stone);
          for(const sign of [-1,1])box(x+sign*1.035,11.3,a,.12,2.753,d,stone);
        }
      }
      if(isRoof){layer('roof');lift(i,17,'4F 마당',3.5)}
    }
    if(!isCinema)return;
    if(!upperOnly){
    layer('main');obstacle(56.2,11.3,4.4,3);
    for(const sign of [-1,1])box(56.2+sign*.797,9.582,2.934,.025,.523,.028,bronze);
    box(56.2,9.328,2.579,2.168,.063,.357,bronze);
    text('상영관 4 · 마당 ↑ EV',56.2,9.293,2.757,2.111,.307,'S','#FFC98A',navy);
    }
    layer('high');
    box(55.435,13.9,10.53,5.93,2.2,.22,'#BFB29B');
    tile(52.47,12.8,58.4,15,10.753,stone);
    box(58.378,13.9,10.752,.04,2.2,1.05,pane);
    box(58.378,13.9,11.79,.057,2.2,.048,bronze);
    // 영사실로 오르는 철계단(폭 1.3 m, y 12.29~13.59)의 첫 단이 바닥판 남쪽 끝(12.8)보다 0.51 m 밖에 나가 있었음(12/25)
    // → 계단이 닿는 자리만 바닥판을 승강기 벽 옆까지 넓히고, 난간도 그 끝으로 옮김.
    box(53.23,12.52,10.53,1.52,.56,.22,'#BFB29B');
    tile(52.47,12.24,53.99,12.8,10.753,stone);
    box(53.23,12.262,10.752,1.52,.042,1.05,pane);
    box(53.23,12.262,11.79,1.52,.057,.048,bronze);
    box(53.23,12.262,10.752,1.52,.057,.05,bronze);
    for(const x of [52.505,53.23,53.965])box(x,12.262,10.752,.045,.045,1.05,bronze);
    if(C.floor12===2)box(56.2,11.3,P.rear,.03,2.98,2.65,stone);   // 맞붙은 두 통로 벽 사이 12 mm 틈
    audit.rearLanding=[52.47,12.8,58.4,15,P.rear]
  }
  const shaftStone='#D8CBB4',coreFloor='#DCD3C4',slab='#CFC2AA';
  // 영화관 위·중정·서쪽 카페 계단: 백화점 계단과 같은 단·계단참·난간(Stair1910)으로 그린다(광수 12/25 00:51).
  // 가운데 계단은 1층에서 올라온 계단이 닿는 북서쪽 바닥(승강기 옆)에서 이어 올라가고, 서쪽 계단은 남쪽 문 앞에서 시작한다.
  function stair(zone,h,up,down,west=false){
    if(!west&&h===7){
      if(!C.ground199)cinemaStair1910(C,zone,true)
      // The ground-level section already carries the complete physical flight.
      text('↑ 1F',46.92,51.44,7.021,.93,.265,'U',ivory,navy).rotation.z=-Math.PI/2
    }
    layer(zone);
    const name=k=>k===7?'3·4관':(4+Math.round((k-17)/4.5))+'F'
    const flights=4,leg=q=>q&&{rise:q,flights:q>6?8:flights}
    const {shaft,wells}=window.Stair1910,Q=shaft({...(west?wells.west:wells.cinema),up:leg(up),down:leg(down)})
    const put=(X,Z,z,w,d,H,c)=>box(X-260,18-Z,h+z,w,d,H,c)
    const seg=(X,Z,z,U,V,H,r,c)=>bar(X-260,18-Z,h+z,U-260,18-V,h+H,r,c,7)
    const over=fn=>{layer(zone+'Lid');fn();layer(zone)}
    const kids=[zone,zone+'Lid'].map(k=>[k,C.groups[k]?.children.length||0])
    window.Stair1910.draw(Q,{box:put,rod(){},overhead:over});window.Stair1910.rails(Q,seg,over)
    if(!west){
      box(48.975,51.325,h-.18,2.75,1.25,.18,coreFloor) // 계단 앞 바닥(1층 계단이 닿는 자리)
      if(h===7)box(48.975,48.175,h-.18,2.75,.65,.18,coreFloor) // 1층 계단실 남쪽 벽 밖
      for(const [x,y,u,v] of [[47.56,47.85,47.56,50.66],[47.56,47.85,50.4,47.85]]){
        const n=Math.ceil(Math.hypot(u-x,v-y)/1.05)
        for(const [z,r,c] of [[.90,.027,'#A28357'],[.60,.011,'#4F463C'],[.30,.011,'#4F463C']])bar(x,y,h+z,u,v,h+z,r,c,7)
        for(let j=0;j<=n;j++)box(x+(u-x)*j/n,y+(v-y)*j/n,h,.034,.034,.9,'#4F463C')
      }
    }
    // 앞벽 낮춰 보기에서 난간이 반쯤 잘려 기둥만 서 있던 것: 계단 부재는 자르지 않음
    for(const [k,n] of kids)for(const o of (C.groups[k]?.children||[]).slice(n))o.userData.stair27=true
    const at=west?[23.29,56.45]:[49.69,51.33],to=west?[24.71,56.45]:[48.29,51.33]
    const put2=(m,[x,y])=>{const t=text(m,x,y,h+.03,1.0,.32,'U',ivory,navy);if(!west)t.rotation.z=Math.PI}
    if(up)put2('↑ '+name(h+up),at)
    if(down)put2('↓ '+name(h-down),to)
    if(Q.up)for(let k=0;k<Q.up.flights;k++){
      audit.stairs.push([west?24:48.975,h+k*Q.up.mid,h+(k+1)*Q.up.mid,Q.up.steps,west?'W':'R12']);tally('stairFlights')
    }
    layer(zone)
  }
  function core(zone,h,level,exterior=false){
    const upper=h===7,terrace=h>=17,rise=terrace?4.5:upper?10:7,
          levelName=terrace?level+'F':upper?'3·4관':'1F',m=terrace?shaftStone:'#CFC6B8';
    layer(zone);
    const doorW=terrace?[[45,1.8,'R12-W'+level,'W'],[57.2,1.8,'R12-EV'+level,'W']]
      :[[54,1.8,upper?'C7-W':'D21','W']];
    const doorE=terrace?[...(level===4?[[43,1.8,'R12-yard','E']]:[])]:[[43,1.8,upper?'C7-E':'D17','E']];
    if(h)boundary('x',40,46,50.5,h,3,m,upper?[[48,1.8,'C7-S','S']]:[]);
    boundary('y',46.05,40,58.5,h,3,m,doorW,.10);
    boundary('y',50.45,40,58.5,h,3,m,doorE,.1);
    boundary('x',58.45,46,50.5,h,3,m,[],.1);
    function deck(x,y,w,d){box(x+w/2,y+d/2,h-.18,w,d,.18,coreFloor)}
    if(!terrace||level!==4){
      const [a,b,y1,y2]=P.stairs;
      if(!h)deck(a,y1,b-a,y2-y1);
      deck(46,40,4.5,y1-40);deck(46,y1,a-46,y2-y1);deck(b,y1,50.5-b,y2-y1);
      deck(46,52,1.6,6.0);deck(50.35,52,.15,6.0)
      deck(46,58,4.5,.5)

    }
    if(!exterior){
      // 복도를 가로지르던 벽과 방화문(R12-3·4관, 4F~7F)은 없앰(광수 12/25 02:26 "이거 뭐냐"): 계단이 복도 쪽으로 트여 있어
      // 막아 주는 것이 없었고, 1.8 m 문의 동쪽 0.3 m가 계단 앞에 걸렸다. 승강기 앞과 남쪽 복도가 그대로 이어진다.
      if(!h)boundary('x',49.21,46,50.5,h,3,m,[[46.985,1.8,'R12-'+levelName,'S']],.1);
      if(!h){
        obstacle(48.975,50.25,2.75,3.5);obstacle(48.975,55,2.75,6)
      }
      lift(2,h,levelName);lift(3,h,levelName);
      F.grille(50.385,54.39,h+(terrace?2.69:2.42),'W'); // clear the new door head
      if(!terrace)light(48.86,54.22,h,3.85,3.4,'#FFE4B2',.156);
      for(const [x,y,f] of [[46.176,53.97,'E'],[50.32,43,'W']]){
        if(!terrace)F.exit(x,y,h+2.46,f)
      }
      for(const [x,y] of [[46.81,48.2],[49.742,54.11]])F.em(x,y,h+3);
      if(terrace||upper)stair(zone,h,level===7?0:rise,upper?0:level===4?10:4.5);
    }
    layer(zone+'Lid');
    const shared=exterior&&level===7,cap=shared?.9:rise-3;
    for(const x of [46.05,50.45])box(x,49.25,h+3,.1,18.5,cap,m);
    for(const y of [40.05,58.45])box(48.25,y,h+3,4.3,.1,cap,m);
    if(!exterior){
      for(const [s,n] of [[52,55.35],[55.35,58]]){
        for(const x of [48.01,50.29])box(x,(s+n)/2,h+3,.12,n-s,rise-3,stone);
        for(const y of [s+.06,n-.06])box(49.15,y,h+3,2.16,.12,rise-3,stone)
      }
      box(48.25,54.225,h+3,4.5,3.55,.08,coreFloor);
      for(const x of [46.9,49.28])cyl(x,54.23,h+2.968,.103,.031,lamp,8);
      F.head(46,52.45,50.5,56,h+3);F.alarm(47.79,54.01,h+3)
    }
    if(level===7)greenCap198(48.25,4.5,shared);
    layer(zone)
  }
  function westCore(h,level,exterior){
    layer('roof');
    const gap=[[24,1.32,'West-'+level,'S']];
    boundary('x',55.36,22.5,25.5,h,3,shaftStone,gap,.12);
    for(const [x,n] of [[22.56,60.28],[25.44,59.95]])wall(x,55.30,x,n,h,3,shaftStone,.12);
    wall(22.5,59.895,25.5,59.895,h,3,shaftStone,.11);
    // 12/25 F3: 계단 북쪽 벽과 휜 중정 벽 사이 쐐기(폭 0.3~0.9 m, 쓸 수 없는 막다른 틈)에 밝은 바닥만 깔려 벽선 밖 복도로 0.7 m 삐져나왔음 → 벽선까지 속을 채운 벽체
    const wedge195=[[22.5,59.95],[25.5,59.95],[25.5,COURT26.cross(0,25.5,true)-.01],...COURT26.poly.filter(q=>q[1]>55&&q[0]>22.5&&q[0]<25.5).sort((p,q)=>q[0]-p[0]).map(q=>[q[0],q[1]-.01]),[22.5,COURT26.cross(0,22.5,true)-.01]]
    shape11(C,wedge195,[],h+3,3.18,shaftStone);
    box(24,56.135,h-.18,3,1.55,.18,coreFloor);
    if(!exterior){
      if(level===4)box(24,58.425,h-.19,2.96,3.03,.19,coreFloor);
      stair('roof',h,level<7?4.5:0,level>4?4.5:0,true);
      F.em(24.28,56.41,h+(level<7?2.105:3)) // 12/25 F3: 7단 4줄이 되며 문 위 2.25 m에 참이 생김 → 비상등을 그 밑면에(전엔 3.56 m 허공)
    }
    layer('roofLid');
    const head195=level===7?(exterior?.615:.915):1.5
    for(const [x,n] of [[22.56,60.28],[25.44,59.95]])box(x,(55.3+n)/2,h+3,.12,n-55.3,head195,shaftStone)
    box(24,55.36,h+3,3,.12,head195,shaftStone)
    wall(22.5,59.895,25.5,59.895,h+3,head195,shaftStone,.11)
    shape11(C,wedge195,[],h+3+head195,head195,shaftStone)
    layer('roof')
  }
  // The sign of the incline and the sign of travel are independent. Every
  // mezzanine continues on the opposite lane at the same end of the opening.
  function escalator20(zone){
    layer(zone)
    const down=zone==='gate',gold='#C29A5B',rail='#252525',steel='#4B4B50',rise5=5,rise7=7
    const spec=[['A',8.82,42.54,40.10,31.44,29,-5,0],['B1',10.35,42.20,39.70,31.04,28.6,0,-5]]
    // 광수 12/24 14:27 "1층에서 2층 올라가는 영화관 에스컬레이터는 다른 곳에": 1층 ↔ 3·4관 한 쌍은 1관 옆 동쪽 로비(남북 방향)로.
    // 끝에 'N'이 붙은 줄은 남북 줄: 둘째 값이 가운데선 x, 나머지가 y. 북쪽(y 25.2)에서 타고 남쪽(y 8.4)에서 내림.
    if(!down)spec.push(['B',48.70,25.21,22.77,10.65,8.55,0,7,'N'],['C',50.23,8.55,10.65,22.77,25.21,7,0,'N'])
    // 광수 12/24 16:00 "기존 에스컬레이터 모양으로 통일": 백화점 동·서와 같은 줄 만들기(lifts18.lane)를 씀. 자리·높이·길이·방향은 그대로.
    // 폭 1.50 m(백화점 1.70 m의 0.8824), 전체를 16 mm 올려 1층 마감 바닥(.030) 위로 쇠 발판이 보이게.
    const rows=[]
    for(const [id,y,x0,x1,x2,x3,h0,h1,axis]of spec){
      const L=Math.abs(x2-x1),north=axis==='N',up=h1>h0,low=up?[x0,x1]:[x3,x2],high=up?[x3,x2]:[x0,x1],way=Math.sign(low[1]-low[0]),rise=Math.abs(h1-h0)
      const row={id:'ESC-20-'+id,y,heading:up?'up':'down',levels:[Math.min(h0,h1),Math.max(h0,h1)],rise,angle:Math.atan(rise/L)*180/Math.PI,direction:Math.sign(x2-x1),span:1.53,treadWidth:1,from:[x0,y,h0],to:[x3,y,h1],speed:.5,travel:0,top:up?[x2,x3]:[x0,x1],bottom:up?[x0,x1]:[x2,x3]}
      if(north)Object.assign(row,{axis:'N',y:undefined,x:y,from:[y,x0,h0],to:[y,x3,h1]})
      audit.escalators.push(row);tally('escalators')
      rows.push({id:row.id,x:north?y:low[0],z:north?-low[0]:-y,dx:north?0:way,dz:north?-way:0,h:Math.min(h0,h1)+.016,flat:Math.abs(low[1]-low[0]),far:down?0:Math.abs(high[1]-high[0]),rise,show:down?3.57:rise,limit:down?3.60:undefined,up})
    }
    const pair=lifts18.runs(T,down?'B1':'1F',rows,{k:.8824,low:!(C.floor12>1)})
    pair.mesh.name='Coupled escalators · '+zone
    C.add(pair.mesh,true);let prior=0,clock26=0
    C.hooks.push((dt,clock)=>{if(!dt&&Number.isFinite(clock))dt=Math.max(0,Math.min(.13,clock-prior));prior=clock;if(dt>0&&(!globalThis.Day33||Day33.state().escalator))pair.tick(clock26+=dt)})
    if(!down){
     obstacle(35.58,9.58,8.34,3.06);obstacle(49.465,21.27,3.06,7.88)
     // 남쪽·동쪽 끝(A줄 위 1.5 m, 전에 비어 있었음)·북쪽
     lifts18.guard(C,[[31.4,8.05],[39.7,8.05],[39.7,9.56]],.002);lifts18.guard(C,[[31.4,9.61],[31.4,11.11],[39.7,11.11]],.002)
     box(35.6,9.59,-5.22,20,5.63,.211,'#C4B9A7')
     text('3·4관  ↑',48.70,25.95,.026,1.035,.313,'U','#FFF1DC','#29282B').rotation.z=Math.PI
     text('B1  ↓',43.03,10.35,.024,1.01,.307,'U','#FFE1C4','#25232A').rotation.z=-Math.PI/2
    }
    // 겉판까지 여기서 다 만듦. 폰에 남은 옛 escalator26.js가 겉판을 또 그리지 않게 줄 자료(esc20)는 넘기지 않고 구멍 표시만 넘김.
    C.escWell26=true
  }
  function landing20(){
   layer('high')
   const slab=(x,u,y,v)=>box((x+u)/2,(y+v)/2,6.761,u-x,v-y,.238,'#B5A58B')
   // 광수 12/24: 옛 자리(1층 로비 위 y 7.9~13)는 걷어 냄. 새 내리는 곳 = 로비 남쪽 둥근 벽 안쪽, 거기서 서쪽 길(폭 1.8 m)로 3·4관 복도까지.
   const edge24=[[46.02,4.68],[46.907,4.82],[48.355,5.12],[49.75,5.47],[51.08,5.88]]
   shape11(C,[...edge24,[51.08,8.55],[47.92,8.55],[47.92,13],[46.02,13]],[],6.999,.238,'#B5A58B')
   slab(46.1,47.92,13,15.1);slab(46.1,49.9,15.1,31)
   const guard=path=>lifts18.guard(C,path,7.01,1.2)
   // a24 (부장 베이지 판): the +7 link west of the 3관 door is part of the
   // 2F passage. Same navy carpet and gold edge as the passage it joins,
   // butted to the 1관 north wall, a 1.2 m glass guard on its open west
   // edge, and a finished soffit seen from the 1F corridor below.
   box(43,39.185,6.75,6,5.63,.25,'#1F2A44')
   box(40.4,38,7.004,.04,3.1,.006,'#B89B6A')
   // 12/25 광수 "2층 영화관에 출구가 백화점으로": 3관 나가는 문(남쪽 벽 앞쪽, x 25) 뒤 영화관 안 복도, 폭 2.4 m. 동쪽 끝이 위 바닥과 이어져 3·4관 로비·에스컬레이터로 돌아감.
   box(31.3,40.785,6.75,17.4,2.43,.25,'#1F2A44')
   box(31.3,40.785,6.488,17.4,2.43,.012,'#E9E4DA')
   box(31.5,40.03,7.004,17,.04,.006,'#B89B6A');box(33.4,41.55,7.004,13.2,.04,.006,'#B89B6A')
   for(const x of [30.2,36.6]){
    box(x,41.9,7.62,2.3,.03,.36,'#0B0D12')
    text('나가는 길 · 로비  →',x,41.881,7.8,2.2,.29,'S','#F1E2C6','#0B0D12')
   }
   box(43,39.185,6.488,6,5.63,.012,'#E9E4DA')
   // 12/25 광수: 남쪽 끝(1관 북쪽 벽 옆)에도 난간. 그 벽은 '안쪽 보기'에서 4.6 m까지만 보여 7 m 바닥 끝이 뚫려 보였음
   guard([[45.93,36.49],[40.03,36.49],[40.03,39.63],[22.66,39.63],[22.66,41.9]])
   bar(40.03,36.49,8.21,40.03,39.63,8.21,.025,'#8C6A43',6)
   bar(40.03,39.63,8.21,22.66,39.63,8.21,.025,'#8C6A43',6)
   bar(22.66,39.63,8.21,22.66,41.9,8.21,.025,'#8C6A43',6)
   for(let i=1;i<12;i++)bar(40.03-i*17.37/12,39.63,7.01,40.03-i*17.37/12,39.63,8.2,.014,'#6B6E72',5)
   bar(45.93,36.49,8.21,40.03,36.49,8.21,.025,'#8C6A43',6)
   for(const x of [42,43.97,45.93])bar(x,36.49,7.01,x,36.49,8.2,.014,'#6B6E72',5)
   for(const y of [36.49,38.06,39.63])bar(40.03,y,7.01,40.03,y,8.2,.014,'#6B6E72',5)
   guard([[46.05,12.9],...edge24.map(([x,y],i)=>[i?i===4?51.05:x:46.05,y+.03]),[51.05,8.5]])
   guard([[47.9,8.62],[47.9,15.13],[49.88,15.13],[49.88,30.9]])
   guard([[46.12,13.05],[46.12,30.98]])
   for(const x of [46.2,47.43,48.75,49.8]){
    box(x,16.6,7,.133,.63,.93,'#554A41')
    box(x,16.6,7.93,.17,.65,.045,'#8A7256')
    box(x,16.45,7.981,.14,.22,.014,C.glow(x===49.8?'#C87954':'#7ACFA3',.85))
   }
   text('3관   ·   4관    ↑',48,16.6,9.43,2.44,.31,'S','#F1E2C6','#252430')
   for(const x of [46.32,49.68])bar(x,16.6,7,x,16.6,9.63,.035,'#927455',7)
   box(48,16.6,9.58,3.4,.08,.059,'#927455')
   for(let y=17.5;y<31;y+=2.5)box(48,y,7.004,3.69,.028,.005,'#997955')
   layer('main')
  }
  function escalatorPair(zone,floor,cutFloor){
    if(!floor&&(zone==='main'||zone==='gate')){
      escalator20(zone)
      if(zone==='main')landing20()
      return
    }
    layer(zone);
    const ground=C.ground199&&zone==='main',matched=ground||zone==='gate';
    const signal1910=lifts18.way1910(T,C.add(new T.Group(),true),zone==='gate'?'B1':'1F',lifts18.survey('1F').levels,true)
    ;(C.escWay1910||={})[zone]=signal1910.stats
    const t=floor>=4,h=t?17+(floor-4)*4.5:B,rise=t?4.5:-B,
      from=t?28:matched?28.6:25,to=t?40.8:matched?42.2:38.5,start=t?30.5:matched?39.7-rise*Math.sqrt(3):27.5,end=t?38.3:start+rise*Math.sqrt(3),
      n=t?23:25,step=(end-start)/n,a=start-3*step,b=end+3*step,
      lanes=t?[59.45,61.15]:[8.25,9.55],span=t?1.7:1.3;
    const records=lanes.map((y,k)=>{
      const highEast=matched||t&&k===1,up=t?k===(floor===5?0:1):k===1,sign=highEast?1:-1,
        direction=up?sign:-sign,heading=up?'up':'down',
        top=highEast?[end,to]:[from,start],bottom=highEast?[from,start]:[end,to],
        id=(t?'ESC-T'+floor:'ESC-B1')+(k?'-N':'-S');
      const zAt=x=>h+rise*Math.min(1,Math.max(0,(highEast?x-start:end-x)/(end-start)));
      const row={id,y,heading,top,bottom,levels:[h,h+rise],rise,direction,angle:30,
        treadWidth:1,span,flatTreads:3,from:[direction>0?from:to,y,up?h:h+rise],
        to:[direction>0?to:from,y,up?h+rise:h],speed:.2,hold:0,travel:0};
      if(!audit.escalators.some(v=>v.id===id)){audit.escalators.push(row);tally('escalators')}
      return {row,zAt}
    });
    const mid=t&&floor===cutFloor,cutLength=3.34*Math.sqrt(3);
    const sectionB1=zone==='gate'&&C.mode==='gate',ceilingB1=h+3.60;
    const clearSide=matched?C.glass('#F4F3EE',.085):pane;
    const geo=new T.BufferGeometry(),white=C.mtl('#FFFFFF').clone();white.vertexColors=true;
    const stripCount=n+7,per=18,count=2*stripCount*per,
          pos=new T.BufferAttribute(new Float32Array(3*count),3),
          nor=new T.BufferAttribute(new Float32Array(3*count),3),
          col=new T.BufferAttribute(new Float32Array(3*count),3);
    const colours=['#5E5E60','#3E3E40','#B89B6A'].map(v=>new T.Color(v).convertSRGBToLinear());
    for(let i=0;i<count;i++){
      const k=Math.floor((i%per)/6),m=colours[k],s=matched||t&&i>=per*stripCount?-1:1;
      nor.setXYZ(i,k===1?s:0,k===1?0:1,0);
      col.setXYZ(i,m.r,m.g,m.b)
    }
    geo.setAttribute('position',pos);geo.setAttribute('normal',nor);geo.setAttribute('color',col);
    let index=0;
    function strip(x,z,X,Z,y){
      const N=-y-.5,S=-y+.5;
      pos.setXYZ(index++,x,z,S);pos.setXYZ(index++,X,Z,S);pos.setXYZ(index++,X,Z,N);
      pos.setXYZ(index++,x,z,S);pos.setXYZ(index++,X,Z,N);pos.setXYZ(index++,x,z,N)
    }
    function move(dt){
      index=0;
      for(const {row:r,zAt} of records){
        const [xx,yy,zz]=r.from;
        if(C.nav?.actors?.some(o=>Math.abs(o.x-xx)<1.8&&Math.abs(o.y-yy)<span*.62&&Math.abs((o.h||0)-zz)<1)
           ||C.escSensor12?.(r.id))r.hold=32;
        r.hold=Math.max(0,r.hold-dt);
        const speed=r.hold>0?.5:.2;
        r.speed+=Math.max(-dt*.6,Math.min(dt*.6,speed-r.speed));
        r.travel=(r.travel+r.speed*Math.cos(Math.PI/6)*dt)%step;
        const phase=(r.direction*r.travel/step+1)%1;
        for(let i=-1;i<n+6;i++){
          const x=a+(i+phase)*step;
          let l=Math.max(a,x),e=Math.min(b,x+step);
          if(sectionB1){
            const limit=start+3.575*Math.sqrt(3);
            l=Math.min(l,limit);e=Math.min(e,limit);
            if(e<=l){for(let j=0;j<per;j++)pos.setXYZ(index++,l,zAt(l),-r.y);continue}
          }
          if(mid&&!(dt&&C.groups?.roofLid?.visible)){
            if(r.y>60)l=Math.min(l,start+cutLength),e=Math.min(e,start+cutLength);
            else l=Math.max(l,end-cutLength),e=Math.max(e,end-cutLength);
            if(e<=l){for(let j=0;j<per;j++)pos.setXYZ(index++,l,zAt(l),-r.y);continue}
          }
          const z=Math.max(t?h+.018:G+.021,zAt(x)+.018),v=Math.max(t?h+.018:G+.021,zAt(sectionB1?e:x+step)+.018);
          strip(l,z,e,z,r.y);strip(e,z,e,v,r.y);strip(Math.max(l,e-.023),z+.004,e,z+.004,r.y)
        }
      }
      pos.needsUpdate=true
    }
    move(0);geo.computeBoundingSphere();geo.boundingSphere.radius+=.5;pos.setUsage(T.DynamicDrawUsage);
    const band=new T.Mesh(geo,white);band.userData.stair18=true;band.name=t?'ESC-T '+floor+'F':'Coupled escalators · '+zone;
    // At an intermediate floor show both landing pairs at once. The upper
    // flight is behind the section, while the incoming one remains below.
    let gateTime=0;
    C.add(band,true);C.hooks.push((dt,clock)=>{
      for(let m=band;m;m=m.parent)if(!m.visible)return;
      // The B1 overlay passes absolute time only, including on paused frames.
      if(zone==='gate'&&Number.isFinite(clock)){
        if(!dt)dt=Math.max(0,Math.min(.25,clock-gateTime));
        gateTime=clock
      }
      if((dt>0||mid)&&(!globalThis.Day33||Day33.state().escalator))move(dt||0)
    });
    for(const {row:r,zAt} of records){
      const y=r.y,outer=t?.716:.572;
      function ramp(x1,x2,y,offset,d,H,c){
        if(sectionB1){
          if(zAt(x1)+offset+H>=ceilingB1)return;
          x2=Math.min(x2,start+(3.60-offset-H)*Math.sqrt(3));
          if(x2<=x1)return;
        }
        const u=zAt(x1)+offset,v=zAt(x2)+offset,s=y-d/2,q=y+d/2;
        quad(c,[x1,s,u],[x2,s,v],[x2,s,v+H],[x1,s,u+H]);
        quad(c,[x1,q,u+H],[x2,q,v+H],[x2,q,v],[x1,q,u]);
        quad(c,[x1,s,u+H],[x2,s,v+H],[x2,q,v+H],[x1,q,u+H]);
        quad(c,[x1,q,u],[x2,q,v],[x2,s,v],[x1,s,u])
      }
      const split=r.direction*(r.heading==='up'?1:-1)>0?start+cutLength:end-cutLength;
      const list=mid?[from+.35,start,split,end,to-.35]:[from+.35,start,end,to-.35];
      for(let i=1;i<list.length;i++){
        const x1=list[i-1],x2=list[i];
        if(mid)layer(zAt((x1+x2)/2)>h+3.38?'roofLid':'roof');
        ramp(x1,x2,y,-.53,outer*2,.312,edge);
        for(const s of [-1,1]){
          // Two 1.70 m flights share the same 3.40 m floor opening. The
          // housings end 6 mm inside their own bay, clear of the 1.8 m aisle.
          const yy=y+s*outer,d=t?.256:.143;
          ramp(x1,x2,yy,-.538,d,.721,bronze);
          ramp(x1,x2,yy,.18,.053,.787,t?'#F4F1EA':clearSide);
          ramp(x1,x2,yy,.939,.071,.042,warm);
          ramp(x1,x2,yy,.982,.092,.084,bronze)
        }
      }
      for(const s of [-1,1]){
        const west=s<0,x=west?from+.35:to-.35,z=zAt(x),enter=s*r.direction<0,
              ySign=y+(west?-1:1)*outer;
        if(sectionB1&&!west)continue;
        if(mid)layer(z>h+3.38?'roofLid':'roof');
        for(const v of [-1,1]){
          const yy=y+v*outer;
          for(let j=0;j<6;j++){
            const point=(j,d)=>[x+s*d*Math.sin(j*Math.PI/6),yy,z+.728+d*Math.cos(j*Math.PI/6)];
            quad(bronze,point(j,.255),point(j+1,.255),point(j+1,.337),point(j,.337));
          }
          box(x,yy,z,.126,.087,.976,bronze);
          box(x+s*.176,yy,z+.145,.026,.044,.368,t?'#F4F1EA':gild)
        }
        const u=west?from:b,v=west?a:to,finish=Math.max(t?h+.018:G+.021,z+.018);
        box((u+v)/2,y,finish-.106,v-u,1.033,.106,'#5E5E60');
        for(let j=0;j<12;j++)tile(u,y-.45+j*.079,v,y-.439+j*.079,finish+.002,'#3E3E40');
        const comb=west?v-.058:u+.006;
        tile(comb,y-.5,comb+.052,y+.5,finish+.003,gild);
        // Render just the landing belonging to this cut, never a floating
        // destination sign clipped out of the other storey.
        if(t||(zone==='gate'?z<B+.1:z>-.1)){
          for(const v of [-1,1])box(x+s*.306,y+v*outer,z+.829,.087,.132,.136,ink)
          const dest=t?(floor+(r.heading==='up'?1:0))+'F':r.heading==='up'?'1F':'B1'
          signal1910.landing(r.id,enter,r.heading==='up',dest,x+s*.352,z,-y,s,0,outer,.36,.041,matched?3.60:3.36)
          tally('escSignals',2)
        }
      }
      layer(zone)
    }
    signal1910.finish()
    if(ground){
      obstacle(35.4,8.9,13.6,2.86);
      lifts18.guard(C,C.cine199.void,.003);
      box(35.40,8.9,B-.21,14.12,3.42,.204,'#BDAC95');
      for(const s of [-1,1]){
        box(35.4,8.9+s*1.39,B-.04,13.57,.071,-B-.278,'#BEAF99');
        box(35.4,8.9+s*1.35,B+.123,13.56,.013,.05,warm)
      }
      // Lower west end opens onto B1. No cross-wall in the boarding lane.
    }else if(zone==='main'){
      obstacle(30.523,8.9,11.05,2.73);
      // The U-shaped glass and both slab cuts use the same tangent arcs.
      lifts18.guard(C,lifts18.slot(),.003);
      // Continue to the B1 concourse even when only this floor is loaded.
      box(31.75,8.9,B-.21,14.12,3.42,.204,'#BDAC95');
      for(const side of [-1,1]){
        box(31.75,8.9+side*1.39,B-.04,13.57,.071,-B-.278,'#BEAF99');
        box(31.75,8.9+side*1.35,B+.123,13.56,.013,.05,warm);
      }
      box(38.68,8.9,B-.01,.082,2.85,-B-.24,'#B0A38F');
      for(const y of [8.31,9.49])box(25.705,y,2.881,.019,.019,.319,bronze);
      box(25.705,10.391,3.179,.032,3.218,.041,bronze);
      box(25.705,8.9,2.572,.086,1.752,.321,bronze);
      text('B1 푸드홀 ↓',25.654,8.9,2.734,1.689,.282,'W','#FFC98A',navy)
    }else if(zone==='gate'){
      C.ao(35.4,8.9,G,12.22,4.5,.65);
    }
  }
  function fireRing(x1,y1,x2,y2,z,opaque=false){
    for(const y of [y1,y2])F.baffle(x1,y,x2,y,z,true,.5,opaque);
    for(const x of [x1,x2])F.baffle(x,y1,x,y2,z,true,opaque||x===x1?0:.5,opaque)
  }
  // Cafe22. The separate 8F lounge supplies the caps above the north seating
  // strip in exterior mode. Its coordinates already include the 0.30 m datum.
  function greenCap198(x,w,shared){
    if(shared){
      box(x,46,34.40,w,12,.10,shaftStone) // 윗면은 8층 하늘 마당의 쉼터 바닥(terrace195A roofs)
    }else box(x,49.25,34.81,w,18.5,.19,shaftStone)
  }
  function storeRacks26(h,mid){
    const steel='#7C868B',tray='#A9B2B5',kraft=['#C99F6A','#B98A54','#D6B383'],bins=['#4C7FA8','#5E8F5A','#D9A441'];
    // 물건 자리: 남 = 원두·차 / 가운데 = 컵·포장, 우유·음료, 시럽 / 북 = 청소·예비품
    for(const [s,n,name,kind] of [[40.35,44.15,'원두 · 차',0],[45.85,49.55,'컵 · 포장',1],[49.55,53.35,'음료 · 시럽',2],[55.05,58.2,'청소 · 예비품',3]]){
      const L=n-s,bay=Math.max(1,Math.round(L/1.25)),cy=(s+n)/2;
      for(let j=0;j<=bay;j++)for(const u of [-.58,0,.58])box(mid+u,s+.02+j*(L-.04)/bay,h,.04,.04,2.12,steel);
      for(let r=0;r<4;r++){
        const z=.14+r*.6;box(mid,cy,h+z,1.2,L,.03,tray);
        for(const u of [-.58,.58])box(mid+u,cy,h+z-.035,.03,L,.06,'#D08A3C');
        const N=Math.floor((L-.1)/.46);
        for(const side of [-1,1])for(let i=0;i<N;i++){
          const t=(i*7+r*5+(side>0?3:0)+kind)%9,X=mid+side*.3,Y=s+.05+(i+.5)*(L-.1)/N,H=[.3,.36,.25][t%3];
          if(t===8)continue; // 군데군데 빈 자리
          if(kind===0&&t%2){for(const k of [-1,1])box(X,Y+k*.1,h+z+.03,.34,.17,.34,k>0?'#5A3A26':'#2F5140');continue}
          if(kind===1&&t%3===0){for(const k of [-1,0,1])for(const m of [-.12,.12])cyl(X+m,Y+k*.13,h+z+.03,.05,.38,k?'#F3EEE2':'#E2D2B6',8);continue}
          if(kind===2&&t%2===0){box(X,Y,h+z+.03,.44,.36,.2,bins[t%3]);for(const k of [-1,0,1])for(const m of [-.12,.05])cyl(X+m,Y+k*.11,h+z+.1,.04,.24,['#F4F2EA','#B5653A','#8FA765'][(k+1+t)%3],8,.022);continue}
          if(kind===3&&t%3===1){box(X,Y,h+z+.03,.4,.36,.26,bins[(t>>1)%3]);continue}
          box(X,Y,h+z+.03,.46,.38,H,kraft[t%3]);box(X,Y,h+z+.03+H,.46,.06,.004,'#E9D9B8');
          box(X+side*.232,Y,h+z+.1,.004,.16,.1,'#F4F0E6')
        }
      }
      // 선반 끝(통로 쪽)과 옆에 무엇이 있는지 이름표
      for(const [Y,f] of [[s-.01,'S'],[n+.01,'N']])text(name,mid,Y,h+1.72,.95,.2,f,ivory,navy);
      for(const [X,f] of [[mid+.62,'E'],[mid-.62,'W']])text(name,X,cy,h+1.95,.95,.17,f,ivory,navy)
    }
    // 통로 바닥 띠와 글씨
    for(const c of [45,54.2]){
      for(const k of [-1,1])box(mid,c+k*.72,h+.004,4.1,.05,.004,'#5E8F5A');
      text('직원 통로',mid,c,h+.012,1.2,.28,'U','#2F5B3A',null)
    }
    // 화물용 손수레 한 대(동쪽 통로 북쪽 끝 벽)
    box(mid+1.7,51.2,h+.16,.55,.85,.04,'#4C7FA8');for(const u of [-1,1])for(const v of [-1,1])cyl(mid+1.7+u*.2,51.2+v*.33,h+.03,.06,.12,'#23272B',10);
    for(const u of [-1,1])box(mid+1.7+u*.24,50.8,h+.2,.03,.03,.8,'#A9B2B5');box(mid+1.7,50.8,h+.98,.51,.03,.03,'#A9B2B5');box(mid+1.7,51.3,h+.2,.4,.45,.3,kraft[0])
  }
  function westStore198(h,level,exterior){
    const [a,b,s,n]=P.westBox,mid=(a+b)/2,y=(s+n)/2,w=b-a,d=n-s;
    layer('roof');
    const west=[[54.2,1.8,'R12-Store'+level,'W','store']];
    const east=[[45,1.8,'R12-Staff'+level,'E','store'],[57.2,1.8,'R12-StaffN'+level,'E','store']];
    boundary('y',a,s,n,h,3,shaftStone,west,.10);
    boundary('y',b,s,n,h,3,shaftStone,east,.10);
    for(const v of [s+.05,n-.05])wall(a+.05,v,b-.05,v,h,3,shaftStone,.10);
    // 4·6층 화장실 남쪽(테라스 쪽) 뒤벽: 옆 창고 벽과 한 줄·같은 돌·같은 줄눈(광수 12/25)
    if(level===4||level===6)wall(22.5,40.05,a,40.05,h,3.6,shaftStone,.10);
    // 광수 12/25: 가운데 있던 것 = 창고 선반인데 속이 꽉 찬 18 m 상자로 그려져 무엇인지 모르고, 서쪽(창고 문)과 동쪽(카페 직원 문)을 막고 있었음.
    // → 물건이 보이는 열린 철제 선반 세 덩어리로 새로 만들고, 문 앞 두 곳(y 45, 54.2)에 폭 1.6 m 직원 통로를 냄.
    box(mid,y,h-.177,w+.10,d,.18,coreFloor);
    if(!exterior){
      storeRacks26(h,mid);
    }
    for(const [v,,id,f] of [...west,...east]){
      const staff=f==='E';
      text(staff?'직원 전용':'창고 · 직원 통로',staff?b+.08:a-.08,v,h+2.465,staff?.61:1.05,.155,f,ivory,navy)
      if(!exterior){ // 직원 카드 단말: 문 옆 1.1 m 높이
        const X=staff?b+.075:a-.075,Y=v+(staff?-1.08:1.08),s=staff?1:-1;
        box(X,Y,h+1.05,.03,.09,.14,'#23272B');box(X+s*.017,Y,h+1.15,.006,.05,.018,C.glow('#5BD08A',1))
      }
    }
    // The inspection panel is above the north staff door, never in its swing.
    const hatch=onWall(b+.073,57.5,h,'E');
    hatch.b(0,0,2.58,.6,.028,.6,'#6B6E72');
    hatch.q(0,.015,2.60,.56,.56,'#8A8F94');
    hatch.q(-.18,.017,2.81,.043,.142,'#4A4D50');
    // Limestone courses on the three exposed walls. The east side is finished
    // by the room-specific cafe12 lining. Joints stop at each reveal.
    for(const [x,v,f,L] of [[a-.051,y,'W',d],[mid,s-.001,'S',w+.1],[mid,n+.001,'N',w+.1],...(level===4||level===6?[[(22.5+a-.05)/2,s-.001,'S',a-.05-22.5]]:[])]){
      const {q}=onWall(x,v,h,f);
      // 12/27: 줄눈이 1 cm 라 위층에서 내려다보면 안 보여 탑이 민 판 같았음 → 4 cm·조금 짙게. 남쪽 면은 층 사이 띠(3~4.5 m)까지 같은 켜로 이어 9·11층 보기에서도 보이게
      for(let i=0;i<(f==='S'&&x===mid?6:4);i++){
        const z=i*.75,cut=f==='W',centre=y-54.2;
        for(const [u,U] of cut?[[-L/2,centre-.97],[centre+.97,L/2]]:[[-L/2,L/2]]){
          if(i)q((u+U)/2,.001,z-.02,U-u,.04,'#A99C86');
          for(let j=-L/2+(i%2?.75:1.5);j<U-.01;j+=1.5)if(j>u+.01)q(j,.001,z,.04,.75,'#A99C86')
        }
      }
    }
    // Sections above level 4 still see the lower tower from the courtyard.
    const lower=!exterior&&C.mode!=='all'&&level>4;
    if(lower){box(mid,y,17,w+.1,d,h-17,shaftStone);
      // 12/27: 5~7층에서 내려다보면 이 탑의 남쪽 면(4층 바닥까지 4.5~13.5 m)이 무늬 없는 민 판으로 보였음 → 위 3 m 와 같은 돌 켜(0.75 m)·세로 줄눈(1.5 m)
      const {q}=onWall(mid,s-.002,17,'S'),L=w+.1;
      for(let i=1;i*.75<h-17+.01;i++){const z=i*.75;q(0,.001,z-.02,L,.04,'#A99C86');for(let j=-L/2+(i%2?.75:1.5);j<L/2-.01;j+=1.5)q(j,.001,z-.75,.04,.75,'#A99C86')}
    }
    if(level===4||lower)box(mid,41,16.4,w+.124,2,.6,'#3A3F44');
    const belt=z=>{
      for(const x of [a-.05,b+.05])box(x,y,z,.018,d,.107,slab);
      for(const v of [s,n])box(mid,v,z,w+.10,.018,.107,slab)
    }
    if(lower)for(let k=4;k<level;k++)belt(17+4.5*(k-4)+4.39);
    layer('roofLid');
    const shared=exterior&&level===7;
    box(mid,y,h+3,w+.1,d,shared?.9:1.5,shaftStone);
    if(!shared)belt(h+4.39);
    if(level===7)greenCap198(mid,w+.10,shared);
    layer('roof')
  }
  function terraceSystem(level,exterior){
    const h=17+(level-4)*4.5;
    // Lower enclosed cores remain visible in the facade of a high floor cut.
    if(level>4&&!exterior&&C.mode!=='all'){
      layer('roof');
      const H=h-17;
      for(const [a,b,c,d] of [[46,40,50.5,58.5],[22.5,55.5,25.5,59.95]]){
        for(const x of [a+.06,c-.06])box(x,(b+d)/2,17,.12,d-b,H,shaftStone);
        for(const y of [b+.06,d-.06])box((a+c)/2,y,17,c-a-.24,.12,H,shaftStone);
        if(a===46)shape11(C,[[a+.12,b+.12],[c-.12,b+.12],[c-.12,d-.12],[a+.12,d-.12]],
          [[48.08,50.22,49.43,52.32],[48.08,50.22,56.13,58.37]],h-3.239,.091,'#4E4A47');
        else box((a+c)/2,(b+d)/2,h-3.33,c-a-.24,d-b-.24,.091,'#4E4A47');
        for(let r=0;r<level-4;r++){
          const z=21.39+r*4.5;
          for(const x of [a,c])box(x,(b+d)/2,z,.018,d-b,.107,slab);
          for(const y of [b,d])box((a+c)/2,y,z,c-a,.018,.107,slab)
        }
      }
      box(50.511,44,17,.049,1.8,2.3,'#6B6E72');
      for(const y of [43.1,44,44.9])box(50.548,y,17,.034,.043,2.31,bronze);
      F.exit(50.572,44,19.46,'E')
    }
    core('roof',h,level,exterior);westCore(h,level,exterior);
    // 환기 샤프트 C-PS(1~4층, 도면 x 57.5~60 · y 58~62, 중정 북동 모서리 벽 뒤)의 끝: 4층 마당 쪽 벽 앞 낮은 환기 출구(12/25 vertical_check — 전에는 나오는 곳이 없었음).
    // 벽선(59.1,59)~(57.89,60)에 나란히 붙인 1.2×0.45 m · 높이 0.88 m 쇠살 통. 동쪽 문(y 54)에서 4 m 넘게 떨어짐. 정원 쪽 벽선(COURT26)은 건드리지 않음.
    if(level===4){
      layer('roof');
      const VENT_CPS26={x:58.339,y:59.311,a:Math.atan2(.637,-.771),w:1.2,d:.45};const {x:vx,y:vy,a:va}=VENT_CPS26;
      box(vx,vy,h,1.2,.45,.82,'#6f7a86',va);box(vx,vy,h,1.26,.51,.1,'#b9b4aa',va);
      for(const z of [.22,.37,.52,.67])box(vx,vy,h+z,1.14,.47,.045,'#3a4148',va);
      box(vx,vy,h+.82,1.28,.53,.06,'#8b8f93',va);
    }
    westStore198(h,level,exterior);
    if(exterior)return;
    if(level===4||level===6){layer('roof');audit.wc.push(...wc13(C,'terrace'+level,h));layer('roof');
      // 문짝 없이 네모로 뚫려 안의 바닥이 보이던 남·여 입구: 안이 안 보이는 자동 미닫이문(평소 닫힘). 두 문이 같이 열려도 안 부딪히게 앞뒤로 비킴
      (level===4?[[26.5,52],[24.8,52]]:[[24.9,52.4],[27.1,52.4]]).forEach(([x,y],i)=>C.portal195('wc26-'+level+'-'+i,x,y,h,1.4,Math.PI,2.3,.11+.065*i,'#D9D0BF'))}
    layer('roof');
    // Numeric plates fixed to the west stair shaft.
    text(level+'F',25.526,59.36,h+1.77,.925,.6,'E',ivory,navy);
    const low=40+4*(level-4),wing=level===6?40:low;
    const zones=[],wc=audit.wc.find(w=>w.key==='terrace'+level)?.footprints||[];
    // The lower WC ceilings already have heads. Partition the high ceiling
    // by those exact footprints. No cell spans a room, stair or service core.
    function ceiling([a,b,c,d],index=0){
      if(c<=a||d<=b)return;
      for(let i=index;i<wc.length;i++){
        const [x,y,X,Y]=wc[i],l=Math.max(a,x),r=Math.min(c,X),s=Math.max(b,y),n=Math.min(d,Y);
        if(l>=r||s>=n)continue;
        ceiling([a,b,c,s],i+1);ceiling([a,n,c,d],i+1);
        ceiling([a,s,l,n],i+1);ceiling([r,s,c,n],i+1);
        return
      }
      zones.push([a,b,c,d])
    }
    ceiling([22.5,wing,29.55,55.5]);ceiling([25.5,55.5,29.55,58.5]);
    ceiling([33.95,low,46.05,58.5]);ceiling([50.45,wing,57.5,58.5]);
    ceiling([25.5,58.5,57.5,62]);
    audit.terrace198={level,zones,wc};
    // Keep the equipment on solid returns. Former y=44/53.5 east mounts and
    // y=57.9 staff mount now lie in working door openings.
    F.ext(25.126,55.491,h,'S');
    F.ext(45.972,55.546,h,'W');
    F.ext(45.972,level===5?46.45:low+1,h,'W');
    if(level===4)F.ext(34.02,50.7,h,'E',true);
    if(level===5)F.ext(22.647,44.46,h,'E');
    F.ext(50.505,level===4?45.5:level===7?52.57:low+1.5,h,'E');
    F.ext(57.4,level===4?52:level===7?56.5:level===6?60.3:58,h,'W');
    F.ext(34.02,55.7,h,'E');
    if(level===7)F.ext(34.02,52.5,h,'E');
    F.cab(45.972,54.59,h,'W');
    // The old 750 mm cabinet stopped 39 mm short of the west stair opening.
    // Turn it around that stair's east return, clear of both bridge approaches.
    F.cab(25.495,56.18,h,'E');
    F.cab(50.505,level===4?50:level===7?56:51.6,h,'E');
    layer('roofLid');
    const z=h+3.6;
    for(const p of zones)F.head(...p,z);
    const smoke=[[35,low+3.62],[43,57.145],[31.75,60.25],[54,level===4?44:low+3],[54,level===4?55:level===6?60.2:58]];
    if(level===4||level===6)smoke.push([27.3,54.5]);
    else smoke.push([26,low+2.26]);
    if(level===6)smoke.push([54,43]);
    for(const [x,y] of smoke)F.alarm(x,y,z);
    if(level===4)F.alarm(35.2,46,z,true);
    for(const x of [36,37.63,43.99])for(const y of [low+1.11,57.77])F.em(x,y,z);
    for(const x of [52.2,55.7])for(const y of [wing+1.11,57.77]){
      if(!wc.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d))F.em(x,y,z)
    }
    if(level===5||level===7)F.em(24.4,low+1.11,z);
    F.em(26.2,57.77,z);
    // Combination detector and light. Keep their common datum, separate faces.
    F.em(31.75,60.25,z-.046);
    for(const [x,f] of [[31.8,'E'],[48.2,'W']]){
      box(x,60.2,z-.91,.038,.40,.16,'#009A44');
      for(const y of [60.06,60.34])box(x,y,z-.75,.013,.013,.75,bronze);
      F.guide(x+(f==='E'?.020:-.020),60.2,z-.83,f,f==='E'?1:-1)
    }
    F.baffle(46.05,58.5,50.45,58.5,z,false,.6,true);
    layer('roof')
  }
  // One 27 m² room. The east door leads to a marked staff passage in the
  // court rather than directly into either bank of WC ①.
  function backOfHouse13(){
    layer('low');
    const a=50.65,c=57.85,s=57.60,n=61.35,t=3.00;
    const staff=audit.staff13={level:0,office:[a,s,c,n],area:27,passage:[49.2,58.51,a,60],
      entrance:[a+.05,59.23,.9],rear:[c-.05,58.45,.9],court:[60,58.45,1.1],
      lane:[[60.14,58.45],[58.84,58.45],[57.8,58.45],[54.45,58.45],[53.5,58.75],[53.2,59.565]],
      lockers:8,shelves:5,projection:C.projectionAccess18};
    box((a+c)/2,(s+n)/2,-.24,c-a,n-s,.243,'#918170');
    box((49.2+a)/2,59.255,-.24,a-49.2,1.49,.24,'#646056');
    for(const y of [s+.05,n-.05])boundary('x',y,a,c,0,t,ivory,[],.10);
    boundary('y',a+.05,s+.10,n-.10,0,t,oak,[[59.23,.9,'1F-Staff','W','staff']],.10,true);
    boundary('y',c-.05,s+.10,n-.10,0,t,ivory,[[58.45,.9,'1F-Staff-Rear','E','staff']],.10,true);
    // section12 opens the matching 1.1 m aperture in the inner façade.
    door('1F-Staff-Court',60.135,58.45,0,1.1,'E','staff');
    box(60.135,58.45,2.3,.255,1.1,.30,ivory);
    for(const [x,y,dir,width] of [[a+.05,59.23,-1,.9],[c-.05,58.45,1,.9],[60.135,58.45,1,1.1]]){
      const side=width>1?.134:.05,Y=y+width/2+.203;
      box(x+dir*(side+.031),Y,1.117,.06,.113,.213,ink);
      box(x+dir*(side+.063),Y,1.263,.008,.074,.021,C.glow('#2FBF5A',.70));
      box(x+dir*(side+.063),Y,1.163,.008,.071,.05,steel);
      box(x+dir*(side+.038),y,2.603,.075,width,.029,lamp);
      const d=C.doors.findLast(d=>Math.abs(d.x-x)<.001&&Math.abs(d.y-y)<.001);
      d.staffOnly=true;d.cardReader=[x+dir*(side+.063),Y,1.23];
      tally('staffDoors13')
    }
    // The two rear leaves swing into different spaces. Keep their sweeps,
    // and the 1.30 m strip bordering the WC wall, free of furniture.
    box(58.925,58.45,-.24,2.15,1.54,.24,'#595959');
    for(const y of [57.8,59.1])box(58.925,y,.002,2.15,.038,.003,gild);
    text('←   직원 전용',58.925,58.45,.007,1.31,.30,'U',porcelain,navy);
    text('영사실  ↑',53.1,59.18,.009,.78,.22,'U',porcelain,navy).rotation.z=-Math.PI/2;
    box(58.925,59.179,0,2.15,.105,1.05,'#777069');
    box(58.925,59.179,1.05,2.15,.112,.043,bronze);
    obstacle(58.925,59.179,2.15,.105);
    for(let i=0;i<8;i++){
      const x=50.96+.356*i,y=n-.396;
      box(x,y,.005,.35,.552,1.907,i%2?'#A69984':'#968875');
      box(x+.116,y-.297,.89,.025,.035,.212,edge);
      text('0'+(i+1),x,y-.278,1.44,.1,.07,'S',ivory,ink);
      for(let j=0;j<3;j++)box(x,y-.279,1.68+j*.042,.163,.01,.014,'#3A2F25');
    }
    obstacle(52.206,n-.396,2.842,.552);
    for(let i=0;i<5;i++)box(52.086,58.04,.155+i*.395,2.582,.64,.046,bronze);
    for(const x of [50.823,53.349])for(const y of [57.76,58.321])box(x,y,.006,.037,.037,1.789,steel);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      box(51.266+j*.82,58.04,.201+i*.395,.638,.49,.276,i%2?'#BD9E70':'#CCB896');
      box(51.266+j*.82,58.29,.373+i*.395,.17,.01,.068,ivory);
    }
    obstacle(52.086,58.04,2.582,.64);
    C.ao(52.206,n-.505,0,3,1.33,.55);
    C.ao(52.086,58.04,0,3.26,1.77,.51);
    for(const x of [52.23,55.79])light(x,59.35,0,3.36,3.8,'#FFE2B1',.18);
    F.ext(50.75,60.2,0,'E');
    layer('lowLid');
    box((a+53.71)/2,(s+n)/2,t,53.71-a,n-s,.089,'#E6DED2');
    box((53.71+c)/2,58.3,t,c-53.71,1.4,.089,'#E6DED2');
    box(52.23,59.4,t-.04,.45,1.31,.04,lamp);
    box(55.79,58.3,t-.04,1.31,.45,.04,lamp);
    F.head(a,s,53.71,n,t);F.head(53.71,s,c,59,t);F.alarm(52.23,59.84,t);
    layer('low')
  }
  function gate(){
    layer('gate');
    audit.gate=audit.gate13={floor:'foodHall',overlay:0,oldLandings:0,staffRoom:false,wideLight:0,
      sofas:0,signWall:false,letters:'CINEMA',source:'logo_1.jpg',escalator:[28.6,8.05,42.54,11.11]};
    // Use the inclined south bronze truss panel itself as the lettering wall.
    // Copy the CINEMA portion of the supplied revolving-door wordmark. No font,
    // extra sign wall, hanging sign, queue stanchions, wall washer or floor tint.
    const x=36.58,y=8.084,letterZ=-(x-31.44)/Math.sqrt(3)-.35,
      sheet=document.createElement('canvas'),im=new Image();
    sheet.width=768;sheet.height=140;
    const texture=new T.CanvasTexture(sheet);texture.anisotropy=4;texture.encoding=T.sRGBEncoding;
    const ink=new T.MeshBasicMaterial({map:texture,alphaTest:.28});
    const word=C.plane(x,y,letterZ,1.55,1.55*140/768,'S',ink);
    word.rotation.z=-Math.PI/6;
    word.name='CINEMA · B1';tally('gateLogo');
    im.src=cinemaAssets['logo_1.jpg'];
    C.pending.push(im.decode().then(()=>{
      const g=sheet.getContext('2d',{willReadFrequently:true}),w=sheet.width,h=sheet.height;
      g.drawImage(im,im.width*.420,im.height*.394,im.width*.497,im.height*.212,0,0,w,h);
      const pixels=g.getImageData(0,0,w,h);
      for(let i=0;i<pixels.data.length;i+=4){
        const a=(224-pixels.data[i+2])*1.36;
        pixels.data[i]=72;pixels.data[i+1]=52;pixels.data[i+2]=36;/* 옆판이 백화점과 같은 밝은 색이라 글씨는 짙은 갈색 */pixels.data[i+3]=a
      }
      g.putImageData(pixels,0,0);texture.needsUpdate=true
    }));
    
    // B1 market1910 owns the final B1 washroom geometry and entries.
    // Keep the overhead night shutter in its track in the normal open cut.
    // There are no split posts in the restored dining area.
    layer('gateLid');
    box(38.5,13.968,G+3.14,31,.146,.173,edge);
    audit.shutters.push([23,54,14]);tally('gateShutters');
    layer('gate');
    const shutter=C.dynamic(box(38.5,13.968,G+.018,30.99,.041,3.12,pane));
    const rail=C.dynamic(box(38.5,13.968,G+.012,31,.058,.055,bronze));
    C.serviceNight=on=>{shutter.visible=rail.visible=audit.night=!!on};
    C.serviceNight(false)
  }

  function fireSystems(){
    if(isGate){
      // B1's wall schedule belongs to the food hall. Suspend the direction
      // signs from the soffit, clear of both glass lifts and the stair well.
      layer('gate');
      for(const [x,dir] of [[32,-1],[48,1]]){
        for(const s of [-1,1])box(x+s*.14,5.6,G+2.83,.013,.013,1.65,bronze);
        box(x,5.6,G+2.659,.395,.044,.171,ink);
        F.guide(x,5.575,G+2.744,'S',dir);F.guide(x,5.625,G+2.744,'N',-dir)
      }
      layer('gateLid');
      const z=B+4.5;
      fireRing(26.5,6.6,37,11.2,z);
      F.baffle(23,13.74,54,13.74,z,true,0);
      for(const p of [[23,3.5,27.5,14],[27.5,3.5,36,7.6],[27.5,10.2,36,14],[36,3.5,60,14]])F.head(...p,z);
      for(const x of [25.8,42.9,53.32])F.alarm(x,8.26,z);
      for(const x of [25.7,33.47,42.21,51.64])for(const y of [5.9,11.754])F.em(x,y,z)
    }
    if(!isCinema)return;
    // Public front of house, staff passages and equipment room. Auditorium
    // devices and rooftop garden devices are placed in their own builders.
    layer('entry');
    F.ext(35.132,-10,0,'E');F.ext(44.868,-10,0,'W');
    F.cab(35.132,-9.15,0,'E');
    for(const x of [36.6,43.4])F.exit(x,-11.78,2.878,'N');
    box(40,3.902,3.782,.448,.084,.175,bronze);
    for(const x of [39.849,40.151])box(x,3.902,3.952,.012,.012,1.047,bronze);
    F.exit(40,3.854,3.866,'S');
    layer('entryLid');
    F.head(35.2,-12,44.8,-8,3.4);F.alarm(40.14,-10.28,3.4);F.head(35,-8,45,4,5);
    for(const x of [36.32,43.68])for(const y of [-6.69,1.38])F.em(x,y,5);
    layer('main');
    for(const p of [[26.06,11.92,'S'],[35.66,11.92,'S'],[46.056,10.79,'E'],
        [50.08,18.49,'E'],[53.943,21.16,'W'],[59.921,37.48,'W'],[59.921,45.41,'W'],
        [53.943,28.23,'W'],[34.15,38.445,'S'],[46.085,13.78,'E'],[46.085,27.16,'E'],
        [23.26,38.574,'N'],[22.427,25.06,'W'],[22.427,49.98,'W']])F.ext(p[0],p[1],0,p[2]);
    F.ext(56.34,13.048,0,'N',true);
    for(const [x,y,f,z=0] of [[26.75,11.92,'S',.126],[46.055,11.41,'E',.126],[49.913,24,'W',.126],[50.079,24,'E',.126],
         [59.922,43.98,'W',.126],[30,12.925,'S'],[28,38.445,'S']])F.cab(x,y,z,f);
    box(52,12.896,2.381,.465,.066,.162,bronze);
    for(const x of [51.84,52.16])box(x,12.896,2.544,.014,.014,.954,bronze);
    F.exit(52,12.854,2.46,'S');F.exit(59.783,42,2.926,'W');
    F.guide(50.107,25.43,.879,'E');F.guide(59.91,39.24,.84,'W',-1);
    F.guide(46.129,22.97,.882,'E');F.guide(34.62,38.419,.89,'S');
    layer('mainLid');   // 높이 8~10 m 로비 벽에 단 것: 벽이 4.6 m로 잘린 보기에서는 허공에 떠 보임(12/24) → 벽 위쪽·천장과 함께
    if(!(window.Lobby26&&C.floor12>1)){ // 2·3층에서 내려다보는 로비에도 지금 1층처럼 없음
    for(const x of [28.21,43.24])F.high(x,12.004,8,'S','monitor');
    F.high(24.21,10.9,10,'E','beamTx');F.high(53.983,10.9,10,'W','beamRx');}
    layer('main');
    F.grille(35.083,.841,3.946,'E');F.grille(44.917,.841,3.946,'W');
    layer('mainLid');
    // 14.5 m 높이 환기 살창은 천장과 함께만 보임(층 보기에서 객석 위에 떠 보였음, 12/24)
    for(const x of [24.78,29.23,33.68,38.13,42.58,47.03])F.grille(x,12.94,14.5,'S');
    F.baffle(59.897,40.46,59.897,43.54,3.5,true,0);
    fireRing(26.5,6.6,37,11.2,16.4);
    for(const x of [25.21,33.76,42.31,50.85])for(const y of [7,11.43])F.em(x,y,16.4);
    for(const [x,y,u,v,z] of [[22.5,12,46,13,3.5],[46,10,50,13,3.5],[46,13,50,36.4,3.5],
        [22.5,36.4,50,38.5,3.5],[22.5,38.5,29,42,2.8],[42,38.5,44,42,3.5]]){
      F.head(x,y,u,v,z);F.alarm((x+u)/2+.23,(v+y)/2,z,x===22.5&&v===42);
      for(const t of [.23,.77])F.em(x+t*(u-x),y+t*(v-y),z)
    }
    F.baffle(46,28.6,50,28.6,3.5);F.baffle(36.98,36.4,36.98,38.5,3.5);
    F.baffle(50,23.68,54,23.68,3.5);F.baffle(50.5,39.824,60,39.824,3.5);
    for(const b of [[50,13,60,19],[50,19,54,31],[50,31,60,40],[50.5,40,60,46]])F.head(...b,3.5);
    for(const [x,y] of [[52.34,14.337],[52.61,21.78],[52.32,28.31],[54.72,32.14],[57.43,39.74],[55.7,44.7]])F.alarm(x,y,3.5);
    for(const [x,y] of [[57.14,16.62],[58.04,33.3]])F.alarm(x,y,3.5,true);
    for(const x of [51.15,53.38])for(const y of [15.8,22.75,29.7,36.65,43.6])F.em(x,y,3.5);
    layer('low');
    F.ext(51.072,45.944,0,'S');F.ext(40.085,52.938,0,'E');
    // Solid divider on the lobby side, between the two WC entrances.
    F.ext(54.10,47.943,0,'S');
    // Keep the R11 staff stair landing clear of the cabinet.
    F.cab(46,45.94,0,'W');
    layer('lowLid');
    F.head(40,42,46,58,2.9);F.alarm(42.18,45.74,2.9);
    F.em(43.13,44.04,2.9);F.em(43.13,55.1,2.9);F.baffle(40,46,46,46,2.9);
    upperFire1910()
  }
  function upperFire1910(){
    layer('high');
    F.ext(51.16,45.944,7,'S');F.ext(59.921,40.42,7,'W');
    F.cab(55,45.944,7,'S');F.cab(46,46.48,7,'W');
    layer('highLid');
    for(const [x,y,u,v,z] of [[40,42,46,58,9.6],[46,31,50,40,10],[50.5,37.5,60,46,12.3]]){
      F.head(x,y,u,v,z);F.alarm(x+.37*(u-x),y+.37*(v-y),z);
      for(const t of [.19,.81])F.em(x+t*(u-x),y+t*(v-y),z)
    }
    layer('main')
  }
  if(C.ground199){
    // No inherited landing pair in front of the new C10 bank. The four
    // cinema lift jambs/cars come from the shared ground survey.
    // The alternate 3/4 view on 1F and the regular upper cut share one
    // core, one accessible landing and the same actual upper room doors.
    cinemaLanding1912()
    core('high',7,2)
    const surveyed=lifts18.survey('1F').shafts
    for(const row of audit.elevators){
      const source=surveyed.find(r=>r.id===row.id);
      if(source)row.bay=[source.bay[0]-260,18-source.bay[3],source.bay[2]-260,18-source.bay[1]]
    }
    layer('main'); audit.wc.push(...wc13(C,'cinema'));
    layer('main'); escalatorPair('main',0);
    layer('mainLid');
    for(const [x,y] of [[31,12.845],[52,14.77]])F.high(x,y,8,'S','monitor'); // 동쪽 것은 옛 문틀에서 4관 남쪽 벽으로
    for(const [x,f] of [[24.21,'E'],[53.983,'W']])F.high(x,10.9,10,f,'beam'+(f==='E'?'Tx':'Rx'));
    layer('mainLid');fireRing(30.1,6.6,40.8,11.2,16.4);
    // High-level smoke baffles are ceiling items. No upright dividers
    // or furnishings occupy the newly opened lobby circulation.
    for(const [x,y,u,v] of [[46,28.6,50.35,28.6],[36.98,36.4,36.98,38.5],[50.35,23.68,54.96,23.68],[50.5,39.824,59.86,39.824]])
      F.baffle(x,y,u,v,3.5)
    F.baffle(59.12,40.46,59.12,43.54,3.5,true,0)
    upperFire1910()
    layer('main');flush();return audit
  }
  if(terrace){
    for(const n of terrace.exterior?[4,5,6,7]:[Number(terrace.floor)||4])terraceSystem(n,!!terrace.exterior)
  }else{
    if(isCinema){
      
      backOfHouse13();
      layer('main');audit.wc.push(...wc13(C,'cinema'));layer('main');
      core('low',0,1);core('high',7,2);
    }
    throughLifts();
    if(isCinema)escalatorPair('main',0);
    if(isGate){escalatorPair('gate',0);gate()}
    fireSystems()
  }
  flush();
  return audit
}
function buildService(C){return service12(C,null)}
function terraceService12(C,opts={}){return service12(C,opts)}

;
// Above-ground retail ring, metres. The current plan replaces the old garden and stepped
// cafe. Original shop polygons, cores and door-cut wall segments come from dept/1F…17F
// via DEPT_BUILD.build(..., {navOnly:true}). The floor datum stays at current CAD Y.
// No geometry from this module is registered as an obstacle on the cinema navigation mesh.
// C #20 · 8F north deck and finished roof of the Sunset Bar.
function northBridge195(f,b){
 return f===8&&b.length===4&&b.every(([x,y])=>[32.5,47.5].includes(x)&&[62,65.4].includes(y))
}
function terrace195A(C){
 if(C.sky195)return C.sky195
 const T=C.THREE,root=new T.Group(),{PI,cos,sin}=Math
 const datum=34.70,finish=.008
 root.name='북쪽 아치 · 공용 라운지 8F'
 root.position.y=datum+finish-C.scene.position.y
 C.scene.add(root)
 const color={stone:'#D2C2A6',trim:'#8C6A43',teak:'#8A6A4C',frame:'#4B3A2C',fabric:'#EDE3CF',plum:'#4A2A3C',shade:'#E8DCC6',rug:'#CFC3AE',rim:'#4A4744',tile:'#D9CBB3',glass:'#CFE3E0',bronze:'#B89B6A'}
 const data={level:'8F',floor:datum,finish,west:32.5,east:47.5,south:62,north:78,thickness:.45,bridgeEnd:65.4,clearCircle:[40,69.65,4.25],islands:[35.6,40,44.4].map(x=>[x,76.4]),planters:[32.75,47.25].flatMap(x=>[68.1,70.5,72.9,75.3].map(y=>[x,y])),olives:[[33.19,77.055],[46.81,77.055]],seats:12,near:0,far:0}
 // Per-face PBR values stay in the existing instanced batches.
 function skyFinish(shader){
  shader.vertexShader='attribute vec2 finishSky198; varying vec2 surfaceSky198;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfaceSky198=finishSky198;')
  shader.fragmentShader='varying vec2 surfaceSky198;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=surfaceSky198.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=surfaceSky198.y;')
 }
 function skyPBR(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMapIntensity:.42})
  m.onBeforeCompile=skyFinish;m.customProgramCacheKey=()=> '8F-terrace-pbr-198'
  return m
 }
 const finishBySurface={teak:[.8,0],stone:[.85,0],tile:[.45,0],trim:[.4,.85],bronze:[.4,.85],plum:[.95,0],shade:[.95,0],fabric:[.95,0],frame:[.5,0],glass:[.05,0],'#7E8A5A':[.9,0],'#1A1A1A':[1,0],'#4F7A3A':[.9,0]}
 const lods=[],mat=skyPBR()
 const vec=(x,y,h)=>new T.Vector3(x,h,-y)
 const facade=(x)=>78-.23*((x-40)/7.5)**2
 function form(draw,near){
  const xyz=[],rgb=[],norm=[],idx=[],surface=[]
  const linear=c=>new T.Color(color[c]||c).convertSRGBToLinear()
  function part(g,x,y,h,c,axis){
   if(axis)g.applyQuaternion(axis)
   g.translate(x,h,-y)
   const a=g.attributes.position,n=g.attributes.normal,o=xyz.length/3,col=linear(c)
   for(let i=0;i<a.count;i++){
    xyz.push(a.getX(i),a.getY(i),a.getZ(i));norm.push(n.getX(i),n.getY(i),n.getZ(i));rgb.push(col.r,col.g,col.b);surface.push(...(finishBySurface[c]||[.85,0]))
   }
   if(g.index)for(const i of g.index.array)idx.push(o+i)
   else for(let i=0;i<a.count;i++)idx.push(o+i)
   g.dispose()
  }
  const box=(x,y,h,w,d,H,c,a=0)=>part(new T.BoxGeometry(w,H,d),x,y,h+H/2,c,a&&new T.Quaternion().setFromAxisAngle(vec(0,0,1),a))
  const pot=(x,y,h,r,H,c,N=8,t=r)=>part(new T.CylinderGeometry(t,r,H,near?N:Math.min(7,N),1),x,y,h+H/2,c)
  const rod=(x,y,h,X,Y,H,r,c)=>{const z=vec(X-x,Y-y,H-h);part(new T.CylinderGeometry(r,r,z.length(),near?5:3,1,true),(x+X)/2,(y+Y)/2,(h+H)/2,c,new T.Quaternion().setFromUnitVectors(vec(0,0,1),z.normalize()))}
  const leaf=(x,y,h,w,d,H,c)=>part(new T.IcosahedronGeometry(1,0).scale(w,H,d),x,y,h,c)
  const quad=(points,c,s=1)=>{
   const [a,b,d]=points.map(p=>vec(...p)),N=b.sub(a).cross(d.sub(a)).normalize()
   const C=linear(c).multiplyScalar(s),j=xyz.length/3
   for(const [x,y,z] of points){xyz.push(x,z,-y);norm.push(N.x,N.y,N.z);rgb.push(C.r,C.g,C.b);surface.push(...(finishBySurface[c]||[.85,0]))}
   idx.push(j,j+1,j+2);if(points.length===4)idx.push(j,j+2,j+3)
  }
  draw({near,box,pot,rod,leaf,quad})
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  g.setAttribute('finishSky198',new T.Float32BufferAttribute(surface,2))
  g.setIndex(idx);g.computeBoundingSphere();return g
 }
 function attach(name,list,draw,m=mat){
  const fine=form(draw,true),coarse=fine
  const o=list?new T.InstancedMesh(coarse,m,list.length):new T.Mesh(coarse,m)
  if(list){for(const [i,[x,y,h=0]]of list.entries())o.setMatrixAt(i,new T.Matrix4().makeTranslation(x,h,-y));o.frustumCulled=false}
  o.name=name;o.receiveShadow=true;o.castShadow=false;root.add(o);lods.push([o,coarse,fine]);globalThis.CourtRain38?.terrace(o,fine,list)
  data.near+=fine.index.count/3*(list?.length||1);data.far+=coarse.index.count/3*(list?.length||1)
 }
// C #20 · windward deck and roof share the 8F threshold, with a real shaft.
 const arc=(a,r,H=0)=>[40+r*cos(a),69.65+r*sin(a),H],segments=96
 const n=segments, A=2*PI/n
  const rimGlass=GLASS26.mat(T) /* 난간·통로 유리: 불투명 민트색 판 → 맑은 유리(12/25) */
 const duskMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const nightMat=duskMat.clone()
 const capH=34.81-datum-finish
 // 12/27: 북쪽 끝은 옛 깎은 모서리(61.58 → 62)가 아니라 중정 통유리가 서는 휜 선(안쪽 4 cm). 아치(x 32.5~47.5)만 y 62 까지 나가 북쪽 라운지와 만남
 const deck=[[22.5,52],[57.5,52],...COURT26.north(47.5,57.5,.04).reverse(),[47.5,62],[32.5,62],...COURT26.north(22.5,32.5,.04).reverse()]
 const caps=[[29.55,33.95,52,56.9],[46.05,50.45,52,56.9]]
 // 4~7층 테라스 카페의 서·동 코어 지붕 = 하늘 마당에서 걸어 나가는 쉼터(광수 12/27 02:31). [서, 동, 남, 북]
 const roofs=[[29.55,33.95,40,52],[46.05,50.45,40,52]]
 const duo=[30.56,32.94].flatMap(x=>[42.9,45.7,48.5].map(y=>[x,y])),nook=[43.2,46.2,49.2].map(y=>[48.79,y])
 const shrubs=[[49.6,44.7],[49.6,47.7],[48.3,51]],armE=[[30.63,41.1],[47.12,41.1]],armW=[[32.87,41.1],[49.38,41.1]],bins=[[30.4,51.2],[49.6,51.3]],ext=[[31,51.3],[49,51.4]]
 const bedLong=[29.895,33.605].flatMap(x=>[.8,2.4,4,5.6,7.2,8.8].map(k=>[x,40.62+k])).concat([.8,2.4,4,5.6,7.2,8.8].map(k=>[50.105,40.62+k]))
 const bedWide=[30.93,32.57,46.93,48.57].map(x=>[x,40.345])
 const least=(v,list)=>list.map(([x,y])=>`distance(${v},vec2(${x.toFixed(3)},${y.toFixed(3)}))`).reduce((a,b)=>`min(${a},${b})`)
 const stepX=[36.8,43.2]
 // Side approaches and the two crossways behind the riser meet the cap flush.
 const ramps=[[24.6,26.2,52.12,53.9],[27.95,29.55,53.9,56.9],[35.55,33.95,55.55,56.9]]
 ramps.push(...ramps.map(([x,u,y,v])=>[80-x,80-u,y,v]))
 const stripe=.008
 // 긴 테이블: 쉼터로 나가는 두 길(x 29.55~33.95 · 46.05~50.45, 폭 4.4 m) 사이만 채움(광수 12/27). 앞줄 소파와 같은 폭
 const barW=12.1,barL=40-barW/2,barR=40+barW/2
 // 쉼터 두 길의 북쪽 끝: 턱 대신 길 폭 전체가 완만한 경사로(1/16). [서, 동, 높은 쪽 y, 낮은 쪽 y]
 const slopes=caps.map(([a,b,,v])=>[a,b,v,v+1.6])
 // 앞줄 높이의 평평한 바닥. 양 끝은 휠체어 자리 2 + 동반자 의자 2(길 밖)
 const pads=[[26.2,29.55],[barL,barR],[50.45,53.8]]
 const deckFloor=({quad,box,rod,near,pot})=>{
  const border=[[32.5,62],[47.5,62]]
  for(let j=16;j>=0;j--){const x=32.5+15*j/16;border.push([x,facade(x)])}
  const hole=Array.from({length:n},(_,j)=>arc(-A*j,4.25).slice(0,2))
  const vec2=p=>p.map(([x,y])=>new T.Vector2(x,y))
  const q=border.concat(hole)
  for(let ijk of T.ShapeUtils.triangulateShape(vec2(border),[vec2(hole)])){
   quad(ijk.map(i=>[...q[i],0]),'tile')
   quad(ijk.map(i=>[...q[i],-.45]).reverse(),'#A37148')
  }
  for(let j=0;j<n;j++){
   const a=j*A,b=a+A
   quad([arc(a,4.25,0),arc(b,4.25,0),arc(b,4.25,-.45),arc(a,4.25,-.45)],'trim')
   quad([arc(a,4.25,.002),arc(a,4.55,.002),arc(b,4.55,.002),arc(b,4.25,.002)],'rim')
   if(near)quad([arc(a,4.49,.005),arc(a,4.502,.005),arc(b,4.502,.005),arc(b,4.49,.005)],'bronze')
  }
  // The soffit is split at the actual opening. No louvre crosses the void.
  if(near)for(let j=0;j<86;j++){
   const x=32.62+j*.174,half=Math.sqrt(Math.max(0,4.31**2-(x-40)**2))
   const r=(v,w)=>box(x,(v+w)/2,-.482,.089,w-v,.032,'#855938')
   if(!half)r(62.04,facade(x)-.07)
   else{r(62.04,69.65-half);r(69.65+half,facade(x)-.07)}
  }
  for(let j=0;j<16;j++){
   const x=32.5+j*15/16,u=x+15/16,y=facade(x),v=facade(u)
   quad([[x,y,0],[u,v,0],[u,v,-.60],[x,y,-.60]],'#D8CBB4')
   quad([[x,y-.30,.002],[u,v-.30,.002],[u,v,.002],[x,y,.002]],'rim')
   rod(x,y+.002,-.12,u,v+.002,-.12,.017,'trim')
   rod(x,y-.061,1.175,u,v-.061,1.175,.025,'trim')
   rod(x,y-.061,.042,u,v-.061,.042,.043,'frame')
  }
  for(const x of [32.50,47.50])quad([[x,62,0],[x,facade(x),0],[x,facade(x),-.45],[x,62,-.45]],'stone')
  // Single clipped slab. Its edge and the open north lounge share y=62.
  for(const ids of T.ShapeUtils.triangulateShape(vec2(deck),[])){
   quad(ids.map(i=>[...deck[i],0]),'stone')
   quad(ids.map(i=>[...deck[i],-.24]).reverse(),'stone')
  }
  for(let j=0;j<deck.length;j++){
   const p=deck[j],q=deck[(j+1)%deck.length]
   if(!(p[1]===62&&q[1]===62))quad([[...p,0],[...q,0],[...q,-.24],[...p,-.24]],'stone')
  }
  for(const x of [32.65,47.35])box(x,71.2,.001,.30,12.46,.002,'rim')
  // The bronze threshold and aisle inlay use the slab's own pixels.
  for(const [a,b,y,v] of caps)box((a+b)/2,(y+v)/2,capH-.19,b-a,v-y,.19,'stone')
  for(const [a,b] of pads){
   box((a+b)/2,52.95,0,b-a,1.90,capH,'stone')
  }
   // 쉼터 바닥: 하늘 마당과 같은 돌바닥(광수 12/27: 초록 없애고 통일), 가장자리 청동 띠. 하늘 마당 쪽(y 52)은 턱 없이 같은 높이
  for(const [a,b,y,v] of roofs){
   quad([[a,y,capH],[b,y,capH],[b,v,capH],[a,v,capH]],'stone')
   for(const x of [a,b])box(x,(y+v)/2,capH-.20,.05,v-y,.196,'trim')
   box((a+b)/2,y,capH-.20,b-a+.05,.05,.196,'trim')
  }
  for(const [a,b,y,v] of slopes){
   quad([[a,y,capH],[b,y,capH],[b,v,.001],[a,v,.001]],'stone')
   for(const x of [a,b])quad([[x,v,0],[x,y,0],[x,y,capH]],'stone')
  }
  for(const [a,b,y,v] of ramps){
   quad([[a,y,.001],[b,y,capH],[b,v,capH],[a,v,.001]],'stone')
   for(const Y of [y,v])quad([[a,Y,0],[b,Y,0],[b,Y,capH]],'stone')
  }
  box(40,54.7,.002,barW,1.6,.448,'#3A3633')
  box(40,54.7,.450,barW,1.6,.008,'rim')
  box(40,53.928,.458,barW,.055,.007,'bronze')
  for(let i=0;i<2;i++)for(const x of stepX)box(x,56.10-i*.30,.002,1.60+i*.002,.30,.15*(i+1),'#B9B2A6')
 }
 // [x, y, X, Y, 바닥 높이]: 어디서나 밟는 바닥에서 1.2 m
 const rails=[[33.89,52.065,46.11,52.065,capH]]
 for(const s of [-1,1]){
  const u=v=>40+s*v
  rails.push([u(17.44),52.065,u(13.8),52.065,0],[u(13.8),52.065,u(10.39),52.065,capH])
  rails.push([u(10.39),52.065,u(10.39),40.06,capH],[u(10.39),40.06,u(6.11),40.06,capH],[u(6.11),40.06,u(6.11),52.065,capH])
  const x=40+17.44*s,t=40+15*s
  rails.push([x,52.065,x,COURT26.edge(x,.07),0]) // 북쪽은 중정 통유리가 막음: 옛 난간(61.53 → 61.94)은 유리 밖 실내로 1.2 m 나가 있었음(12/27)
 }
 const halfGap=.217,step=(PI-2*halfGap)/28
 const stairs=Array.from({length:28},(_,i)=>{const a=PI*.5-step*i-(i>=14?2*halfGap:0);return [a,a-step,(i-27)*.15]})
 stairs.splice(14,0,[halfGap,-halfGap,-2.1])
 const tread=({quad,rod,box,near,pot})=>{
  for(let [i,[a,b,h]] of stairs.entries()){
   const landing=i===14,l=landing?5:1
   for(let j=0;j<l;j++){
    const p=a+(b-a)*j/l,q=p+(b-a)/l
    const band=(r,R,z,c)=>quad([arc(p,r,z),arc(q,r,z),arc(q,R,z),arc(p,R,z)],c)
    const skirt=(r,c)=>quad([arc(p,r,h),arc(q,r,h),arc(q,r,h-.218),arc(p,r,h-.218)],c)
    band(2.89,4.21,h,'#B9B2A6');band(2.89,4.21,h-.218,'frame')
    skirt(2.89,'trim');skirt(4.21,'trim')
    if(near)for(const r of [2.89,4.21])rod(...arc(p,r,h),...arc(p,r,h-.213),.012,'frame')
   }
   if(landing){
    for(let j=0;j<24;j++)rod(43.55+.176*cos(j*PI/12),69.65+.176*sin(j*PI/12),h+.003,43.55+.176*cos((j+1)*PI/12),69.65+.176*sin((j+1)*PI/12),h+.003,.008,'bronze')
   }else{
    quad([arc(a,2.89,h),arc(a,4.21,h),arc(a,4.21,h-.218),arc(a,2.89,h-.218)],'stone')
    for(const t of near?[0,.012,.017,.022]:[0]){
     let u=a-t,v=u-(t===0?.0075:.0012)
     quad([arc(u,2.89,h+.002),arc(v,2.89,h+.002),arc(v,4.21,h+.002),arc(u,4.21,h+.002)],'#3A2F25')
    }
   }
  }
  // Continue the last riser west into a flat return to the bridge.
  for(let i=0;i<6;i++){
   const a=-PI/2-i*A,b=a-A
   quad([arc(a,2.89),arc(b,2.89),arc(b,4.25),arc(a,4.25)],'#B9B2A6')
  }
  for(let i=0;i<42;i++){
   let a=PI/2+i*A,b=a+A
   rod(...arc(a,4.273,1.175),...arc(b,4.273,1.175),.025,'trim')
   rod(...arc(a,4.273,.034),...arc(b,4.273,.034),.032,'frame')
  }
  for(let i=0;i<48;i++){
   const a=PI/2-i*A,b=a-A
   rod(...arc(a,4.283,1.175),...arc(b,4.283,1.175),.025,'trim')
  }
  for(let r of [2.89,4.21])for(let [i,[a,b,h]] of stairs.entries()){
   const z=h-(i===14?0:.15)
   rod(...arc(a,r,z+1.17),...arc(b,r,h+1.17),.025,'trim')
   rod(...arc(a,r,z+.046),...arc(b,r,h+.046),.026,'frame')
  }
  // 맨 아래 단에서 손잡이가 공중에서 끝나지 않게 끝 기둥(12/25)
  {const [a,,h]=stairs.reduce((m,s)=>s[2]<m[2]?s:m);for(const r of [2.89,4.21]){rod(...arc(a,r,h-.2),...arc(a,r,h+1.045),.028,'trim');pot(...arc(a,r,h+1.03),.036,.03,'trim')}}
  for(let i=0;i<6;i++){
   const a=-PI/2-i*A,b=a-A
   rod(...arc(a,2.89,1.17),...arc(b,2.89,1.17),.025,'trim')
  }
  rod(...arc(-PI/2-6*A,2.89,1.17),...arc(-PI/2-6*A,4.273,1.175),.025,'trim')
  // A flush threshold from the pavement 30.5 to the first riser.
  box(40,73.865,-4.221,1.34,.956,.044,'stone')
 }
 const shaftGlass=({quad})=>{
  const pane=(a,b,r,H=0,L=0)=>quad([arc(a,r,H+.047),arc(b,r,L+.047),arc(b,r,L+1.165),arc(a,r,H+1.165)],'glass')
  for(let i=-48;i<42;i++)pane(PI/2+i*A,PI/2+(i+1)*A,i<0?4.283:4.273)
  for(let r of [2.89,4.21])for(let [i,[a,b,h]] of stairs.entries())pane(a,b,r,h-(i===14?0:.15),h)
  for(let i=0;i<6;i++)pane(-PI/2-i*A,-PI/2-(i+1)*A,2.89)
  const a=-PI/2-6*A
  quad([arc(a,2.89,.06),arc(a,4.273,.06),arc(a,4.273,1.17),arc(a,2.89,1.17)],'glass')
 }
 const terraceStone=skyPBR()
 terraceStone.customProgramCacheKey=()=> '8F-north-porcelain-v3'
 terraceStone.onBeforeCompile=sh=>{
  skyFinish(sh)
  sh.fragmentShader=sh.fragmentShader.replace('float roughnessFactor=surfaceSky198.x;', 'float roughnessFactor=mix(mix(surfaceSky198.x,.45,stripSky198),.4,trimSky198);')
   .replace('float metalnessFactor=surfaceSky198.y;', 'float metalnessFactor=mix(surfaceSky198.y,.85,trimSky198);')
  sh.vertexShader='varying vec3 skyUV195;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skyUV195=position;')
  sh.fragmentShader='varying vec3 skyUV195;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
   'vec2 uv=vec2(skyUV195.x-32.8,-skyUV195.z-62.0);vec2 t=uv/vec2(.60,1.20);vec2 edge=abs(fract(t-.5)-.5);vec2 width=max(fwidth(t),vec2(.00001));'+
   'vec2 q198=vec2(abs(skyUV195.x-40.),-skyUV195.z);vec2 dx198=max(fwidth(q198)*.5,vec2(.0001));'+
   'float deck198=1.-step(.0005,abs(skyUV195.y));float band198=deck198*step(56.48,q198.y)*step(q198.y,62.0);'+
   'float stripSky198=band198*(1.-smoothstep(1.2-dx198.x,1.2+dx198.x,q198.x));'+
   'float lip198=step(q198.x,6.)*deck198*(1.-smoothstep(.01-dx198.y,.01+dx198.y,abs(q198.y-62.)));'+
   'float trimSky198=max(lip198,band198*(1.-smoothstep(.01-dx198.x,.01+dx198.x,abs(q198.x-1.2))));'+
   'float fleck198=fract(sin(dot(floor(q198*110.),vec2(1.38,3.23)))*126.4);'+
   'diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*vec3(.693872,.597202,.450786)*(.94+.12*fleck198),stripSky198);'+
   'diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*vec3(.262251,.144128,.056128),trimSky198);'+
   'if(abs(skyUV195.y)<.0005 || abs(skyUV195.y+4.177)<.0005 || abs(skyUV195.y-'+capH.toFixed(4)+')<.004){vec2 line=1.-smoothstep(vec2(0.),width,edge);'+
   'vec2 fine=line*min(vec2(1.),vec2(.0033,.00166)/width);float hash=fract(sin(dot(floor(t),vec2(1.62,4.73)))*178.63);float seed=uv.x*16.+sin(uv.x*23.)*.65+cos(uv.y*4.+uv.x*3.)*.44;float veins=sin(seed)*sin(uv.y*3.1+uv.x*4.6)+.44*cos(seed*1.7-uv.y);'+
   'float terraceShade=1.-.16*step(62.,-skyUV195.z)*(1.-smoothstep(.17,1.35,7.5-abs(skyUV195.x-40.)))-.17*(1.-smoothstep(.0,.45,abs(uv.y-16.)));'+
   'float ix=clamp(floor((skyUV195.x-40.)/4.40+.5),-1.,1.);vec2 d=vec2(skyUV195.x-40.-ix*4.4,uv.y-14.4);'+
   'float shade=1.-smoothstep(.97,1.52,length(d+vec2(.34,-.22)));terraceShade-=.09*shade+.18*(1.-smoothstep(.96,1.21,max(abs(d.x),abs(d.y))));'+
   'vec2 aLoc=vec2(skyUV195.x,-skyUV195.z);vec2 parasol=vec2(abs(aLoc.x-40.),aLoc.y-59.6);float dTable=min(length(parasol-vec2(14.,0.)),length(parasol-vec2(10.5,0.)));terraceShade-=.16*(1.-smoothstep(.85,1.07,dTable));terraceShade-=.2*(1.-smoothstep(.22,.61,abs(aLoc.y-53.04)))*(1.-smoothstep(5.87,6.43,abs(aLoc.x-40.)));if(skyUV195.y< -4.)terraceShade*=.56+.34*(1.-smoothstep(2.55,4.55,length(aLoc-vec2(40.,69.65))));diffuseColor.rgb*=terraceShade*(1.-max(fine.x,fine.y)*.44+(.014*veins+.06*(hash-.5))*(1.-smoothstep(.035,.17,width.x)));}'+
   // 쉼터 바닥: 탁자·소파 밑과 화단 옆 그늘
   'vec2 pr27=vec2(skyUV195.x,-skyUV195.z);if(pr27.y<52.&&abs(skyUV195.y-'+(capH+.001).toFixed(4)+')<.003){float s27=.20*(1.-smoothstep(.40,1.15,'+least('pr27',duo)+'))+.20*(1.-smoothstep(.75,1.45,'+least('pr27',nook)+'));'+
   'float w27=pr27.x<40.?min(pr27.x-30.12,33.38-pr27.x):49.88-pr27.x;s27+=.16*(1.-smoothstep(-.05,.28,w27))*step(pr27.y,50.25);s27+=.16*(1.-smoothstep(-.05,.28,pr27.y-40.57));diffuseColor.rgb*=1.-min(.32,s27);}')
 }
 attach('하늘 마당 · 8층 다리와 데크',null,deckFloor,terraceStone)
 lods[lods.length-1][0].position.y=.004   // 8층 바닥판과 똑같은 높이라 난간 모서리에 가로줄이 생기던 것
 attach('북쪽 저철분 유리',null,({quad})=>{
  for(let i=0;i<16;i++){
   const x=32.5+15*i/16,u=x+15/16,y=facade(x)-.061,v=facade(u)-.061
   quad([[x,y,.058],[u,v,.058],[u,v,1.16],[x,y,1.16]],'glass')
  }
 },rimGlass)
 // Twelve raised ribs, with a sagging cloth pocket and a bound hem between each pair.
 // Reuse the terrace material and the same vertices in all views.
 function canopy42(quad,rod,pot,R,top,edge,hub){
  const peak=[0,0,top],mid=[],rim=[],hem=[],fold=[0,.63,1,.63]
  for(let j=0;j<48;j++){
   const a=j*PI/24,x=R*cos(a),y=R*sin(a),drop=fold[j%4],z=edge-.054*drop
   mid.push([x*.427,y*.427,top-(top-edge)*.31-.024*drop])
   rim.push([x,y,z])
   hem.push([x,y,z-.032])
  }
  const light=[.99,.82,.75,.93]
  for(let j=0;j<48;j++){
   const k=(j+1)%48,s=light[j%4]*(.96+.04*cos((j+.5)*PI/24))
   quad([peak,mid[j],mid[k]],'shade',s)
   quad([mid[j],rim[j],rim[k],mid[k]],'shade',.96*s)
   quad([rim[j],hem[j],hem[k],rim[k]],'shade',.72*s)
   if(j%4===0){
    rod(0,0,hub,...rim[j],pot ? .012 : .011,'trim')
    if(pot)pot(rim[j][0],rim[j][1],edge-.013,.019,.031,'trim',5)
   }
  }
 }
 // One instanced lounge prototype. The sofa looks to the north.
 function island({near,box,pot,rod,quad},arms=true,shade=1.5){
  box(0,0,0,2,2,.009,'rim');if(near)box(0,0,.009,1.919,1.919,.005,'rug')
  box(0,-.574,.092,1.4,.85,.179,'frame')
  box(0,-.503,.271,1.32,.656,.124,'fabric')
  box(0,-.914,.263,1.4,.17,.419,'fabric')
  if(near){
   for(const s of [-1,1]){
    if(arms)box(.661*s,-.535,.27,.078,.688,.19,'teak')
    box(.317*s,-.786,.407,.592,.13,.293,s>0?'fabric':'plum')
    box(.317*s,-.717,.427,.565,.008,.247,s>0?'#F3E9DA':'#59394A')
    if(arms)box(.661*s,-.535,.46,.082,.687,.014,'trim')
    for(const y of [-.9,-.263])box(.54*s,y,.014,.078,.078,.078,'frame')
   }
  }
  // 12/27 장부 38: 소파 앞끝(-0.175)과 돌 탁자 사이 4 cm, 둥근 의자는 탁자 모서리와 5 cm 겹쳐 앉은 사람 다리가 탁자·서로와 겹쳤음 → 탁자를 지름 0.4 m 로 줄여 소파에서 0.45 m 떼고(가운데 y 0.475), 둥근 의자는 0.15 m 씩 바깥으로. 파라솔 기둥·등도 새 탁자 위로
  for(const s of [-1,1]){
   const x=.767*s,y=.524
   pot(x,y,.014,.259,.212,'frame',10,.318)
   pot(x,y,.226,.37,.151,'fabric',12)
   const n=near?8:4
   for(let k=0;k<n;k++){
    const a=-1.16+2.26*(k+.5)/n
    box(x+s*.342*cos(a),y+.342*sin(a),.363,.061,.820/n,.323,'fabric',s*a)
    if(near)box(x+s*.344*cos(a),y+.344*sin(a),.686,.057,.827/n,.014,'#DBCEB3',s*a)
   }
  }
  pot(0,.475,.014,.16,.03,'stone',12)
  pot(0,.475,.044,.06,.28,'frame',9)
  pot(0,.475,.324,.20,.056,'stone',16)
  if(shade)pot(0,.475,.38,.025,2.22,'trim',7)
  if(near){
   pot(.09,.56,.38,.064,.034,'trim');pot(.09,.56,.414,.033,.156,'frame')
   pot(.09,.56,.57,.065,.098,'#F4EFEA',8,.047);pot(.09,.56,.668,.046,.012,'trim')
  }
  if(!shade)return
  // 파라솔 갓도 기둥(새 탁자 가운데)을 따라 0.475 m 같이 옮김
  canopy42((p,...r)=>quad(p.map(([x,y,h])=>[x,y+.475,h]),...r),(x,y,h,X,Y,H,...r)=>rod(x,y+.475,h,X,Y+.475,H,...r),null,shade,2.56,2.125,2.424)
 }
 attach('전망 라운지 · 3섬',data.islands,island)
 attach('양측 화단 · 8개',data.planters,({box,leaf,near,quad})=>{
  box(0,0,0,.5,2.398,.571,'stone');box(0,0,.571,.5,2.398,.029,'trim')
  if(near)box(0,0,.60,.427,2.31,.014,'frame')
  for(let k=0;k<(near?8:4);k++){
   const y=(k+.5)*(near?.3:.6)-1.2
   leaf(0,y,.707,.223,near?.235:.37,.224+.061*cos(k*1.54),k%3?'#4F7A3A':'#668146')
   if(near)for(let j=0;j<4;j++){
    const s=sin(k*3+j*2.951),h=.94+.182*(.5+.5*s),x=s*.165
    quad([[x-.045,y,.689],[x+.045,y+.064,.7],[x*.61,y+.12,h]],j===3?'#D8C9A3':'#9B9B53')
   }
  }
 })
 attach('올리브 · 2개',data.olives,({pot,leaf,near,rod})=>{
  pot(0,0,0,.338,.90,'#C9BFAE',12,.5)
  if(near){
   pot(0,0,.90,.441,.016,'frame',12)
   for(let i=0;i<7;i++)leaf(cos(i*2.2)*.252,sin(i*2.2)*.252,.925,.142,.147,.076,'#748453')
  }
  rod(0,0,.90,.053,0,1.86,.064,'#6B5A48')
  const n=near?8:3
  for(let k=0;k<n;k++){
   const a=2*PI*k/n,x=.29*cos(a),y=.24*sin(a),h=1.97+.18*sin(1.52*k)
   if(near)rod(.023,0,1.22,x,y,h,.03,'#6B5A48')
   leaf(x,y,h,.383,.322,.35,k%2?'#849560':'#97A777')
   if(near)leaf(x*1.27,y*1.25,h+.091,.247,.209,.229,k%2?'#A5B073':'#8A9A6B')
  }
 })
 const front=[],sides=[],wheel=[],rear=[],buddy=[]
 // 양 끝 두 조(4석)는 쉼터로 나가는 길(폭 1.8 m)을 비우려고 쉼터 남쪽 끝으로 옮김. 전체 18석 그대로
 for(let p=1;p<8;p++){
  const u=40+(p-4)*1.77
  front.push([u-.365,53.01],[u+.365,53.01]);if(p<7)sides.push([u+.885,53.01])
 }
 for(let i=0;i<20;i++)rear.push([40+(i-9.5)*.6,54.98])
 for(let s of [-1,1]){
  for(let i=0;i<2;i++)wheel.push([40+s*(11.1+1.224*i),53.01])
  // Mobile buddy chairs flank the level wheelchair approach.
  // 12/27 장부 30: 남쪽 의자(y 52.44)가 난간(y 52.065)에서 0.17 m 라 8~11층 보기에서 난간에 겹쳐 보였음. 0.45 m 로 떼어도 비스듬한 화면에서는 1.2 m 난간 손잡이 줄이 의자 위로 겹침(court-17) → 난간에서 0.7 m 넘게
  buddy.push([40+s*13.3,52.98],[40+s*13.3,53.62])
 }
 const bistro=[[26,59.6],[29.5,59.6],[50.5,59.6],[54,59.6]]
 // 12/27: 물 마시는 곳·분리수거함이 휜 유리를 1.2 m 뚫고 나가 있어 남쪽으로 1.3 m, 그 자리의 소화기함은 0.85 m 남쪽으로(양쪽 같이)
 const fire=[[32.75,66],[47.25,66],[22.75,56.65],[57.25,56.65]]
 const lanterns=[[34.34,61.68,0],[45.66,61.68,0],[23.5,58.6,0],[56.5,58.6,0]] /* 분리수거함에서 0.26 m 뗌 */.concat([[30.4,44.3],[33.1,44.3],[30.4,47.1],[33.1,47.1]].map(p=>[...p,capH]))
 const benches=[[36.8,58.21],[43.2,58.21]] // 무대 계단과 사이 1.65 m: 쉼터 두 곳으로 가는 하나뿐인 길이라 0.65 m 북쪽으로(12/27)
 const boards=[[34.6,61.3],[45.4,61.3]]
 // [x, y, 바닥, 줄 방향, 줄 반 길이]
 const lights=[]
 for(const [x,y,X,Y,h] of rails.filter(r=>r[1]<52.07&&r[3]<52.07)){
  const l=Math.hypot(X-x,Y-y),n=Math.max(1,Math.round(l/4.3)),u=(X-x)/l,v=(Y-y)/l
  if(l<3.5&&h)continue // 짧은 조각은 옆 줄이 이어서 덮음
  const cx=(x+X)/2,side=u?1:cx<40?(cx<31?1:-1):(cx>49?-1:1),nx=u?0:.089*side,ny=u?.089:0
  const a=y>52&&Y>52&&x!==33.89?[Math.min(x,X)-(cx>40?3.41:0),Math.max(x,X)+(cx<40?3.41:0)]:null
  const m=a?2:n,L=a?a[1]-a[0]:l
  for(let i=0;i<m;i++){const t=L*(i+.5)/m;lights.push(a?[a[0]+t,y+ny,Math.abs(a[0]+t-40)<13.8?capH:0,1,0,L/m/2]:[x+u*t+nx,y+v*t+ny,h,u,v,L/m/2])}
 }
 const joins=[[32.5,62,1],[47.5,62,-1]]
 const calls=fire.slice(2),exits=[[32.5,61.8],[47.5,61.8]]
 const emergency=[24,32,40,48,56].map(x=>[x,x===40?61.6:Math.min(61.6,COURT26.edge(x,.35))]).concat([[40,52.6]],[31.75,48.25].flatMap(x=>[41.95,46,50.9].map(y=>[x,y])))
 const hydrants=[[barL+.6,55.5],[barR-.6,55.5]]
 const raised=points=>points.map(([x,y])=>[x,y,capH])
 Object.assign(data,{terrace:[22.5,57.5,52,62],deck,caps,pads,slopes,roofs,capH,ramps,duo,nook,shrubs,bins,ext,armE,armW,rails,boards,calls,exits,emergency,hydrants,stair:{center:[40,69.65],shaft:4.25,radii:[2.89,4.21],steps:28,rise:.15,landing:32.6,start:[40,73.9],end:[40,65.4]},front,rear,sides,wheel,buddy,bistro,benches,fire,lanterns,lights,joins,water:[57.12,59.55],aisle:[38.8,41.2],screens:52,wheelchairs:4,doorways:[[32.5,63.7,3.4],[47.5,63.7,3.4]]})
 const furniture=()=>{
  const lounge=({near,box,rod,quad})=>{
   box(0,.004,.16,.702,.812,.103,'frame')
   box(0,-.043,.263,.655,.684,.117,'plum')
   for(let x of [-.33,.33]){
    box(x,.017,.392,.054,.683,.045,'teak')
    if(near)for(let y of [-.294,.301]){
     rod(x,y,.014,x*.945,y*.88,.409,.022,'frame')
    }
   }
   const L=[[-.32,.217,.28],[.32,.217,.28],[.32,.32,.69],[-.32,.32,.69]]
   const R=L.map(([x,y,h])=>[x,y+.094,h-.023])
   quad(L,'plum',1.06);quad(R.slice().reverse(),'plum')
   for(let i=0;i<4;i++){
    let j=(i+1)%4
    quad([L[i],R[i],R[j],L[j]],'plum',.9)
    if(near)rod(...L[i],...L[j],.01,'#714458')
   }
   if(!near)box(0,.02,.008,.54,.53,.155,'frame')
  }
  attach('자두색 라운지 14석',raised(front),lounge)
  // 같은 물건을 도면 위에서 90도 돌려 그림(s 1 = 왼쪽으로, -1 = 오른쪽으로)
  const turned=(draw,s)=>k=>draw({near:k.near,
   box:(x,y,h,w,d,H,c,a=0)=>k.box(-s*y,s*x,h,w,d,H,c,a+s*PI/2),pot:(x,y,...r)=>k.pot(-s*y,s*x,...r),
   rod:(x,y,h,X,Y,H,r,c)=>k.rod(-s*y,s*x,h,-s*Y,s*X,H,r,c),quad:(p,...r)=>k.quad(p.map(([x,y,h])=>[-s*y,s*x,h]),...r)})
  attach('쉼터 · 자두색 라운지(동쪽 봄) 2석',raised(armE),turned(lounge,1))
  attach('쉼터 · 자두색 라운지(서쪽 봄) 2석',raised(armW),turned(lounge,-1))
  attach('청동 테 사이드 테이블',raised(sides),({box,near})=>{
   box(0,0,0,.24,.34,.421,'stone');box(0,0,.421,.30,.40,.029,'trim')
   if(near)box(0,0,.45,.273,.373,.006,'tile')
  })
  attach('티크 스툴 20석',rear,({pot,near,rod,box,quad})=>{
   pot(0,0,1.148,.225,.034,'teak',14)
   pot(0,0,1.182,.211,.026,'plum',14)
   if(near){
    for(let x of [-1,1])for(let y of [-1,1])rod(x*.151,y*.151,.458,x*.112,y*.112,1.174,.017,'frame')
    for(let j=0;j<12;j++)rod(.188*cos(j*PI/6),.188*sin(j*PI/6),.702,.188*cos((j+1)*PI/6),.188*sin((j+1)*PI/6),.702,.013,'trim')
    for(let x of [-.159,.159])rod(x,.147,1.13,x,.147,1.37,.014,'frame')
    for(let j=-3;j<3;j++){
     const a=j*.32,b=a+.32
     box(.205*sin(a+.16),.205*cos(a+.16),1.314,.068,.038,.09,'teak',-(a+.16))
    }
   }else{
    pot(0,0,.458,.141,.69,'frame',4,.081)
    box(0,.177,1.19,.36,.07,.206,'teak')
   }
  })
  attach('동반자용 이동식 의자',raised(buddy),({pot,rod,near})=>{
   pot(0,0,.397,.196,.045,'teak',12);pot(0,0,.442,.191,.028,'plum',12)
   if(near)for(let j=0;j<3;j++)rod(.145*cos(j*2.094),.145*sin(j*2.094),0,.1*cos(j*2.094),.1*sin(j*2.094),.402,.019,'frame')
   else pot(0,0,0,.11,.397,'frame',4)
  })
  attach('휠체어 공간 · 황동 원',raised(wheel),({box,pot,rod,near,quad})=>{
   for(let i=0;i<36;i++){
    const a=i*PI/18,b=a+PI/18
    quad([[.588*cos(a),.588*sin(a),.005],[.6*cos(a),.6*sin(a),.005],[.6*cos(b),.6*sin(b),.005],[.588*cos(b),.588*sin(b),.005]],'bronze')
   }
   if(near){
    pot(-.049,.18,.004,.042,.003,'trim')
    const p=[[-.049,.116],[-.049,-.032],[.083,-.032],[.139,-.128],[.184,-.109]]
    for(let i=1;i<p.length;i++)rod(...p[i-1],.006,...p[i],.006,.014,'trim')
    for(let j=0;j<15;j++){const a=1.76+j*.274,b=a+.274;rod(-.067+.117*cos(a),-.056+.117*sin(a),.005,-.067+.117*cos(b),-.056+.117*sin(b),.005,.012,'trim')}
   }
   box(.36,-.772,.054,.024,.024,.59,'frame')
   pot(.36,-.745,.64,.074,.022,'trim',8)
  })
  attach('테라조 선반 · 발걸이 · 수납식 차양',null,({box,rod,near,quad})=>{
   box(40,54.132,.458,barW,.125,.983,'#3A3633')
   box(40,54.14,1.441,barW,.35,.067,'#E4DDD0')
   box(40,54.318,1.46,barW,.009,.022,'trim')
   rod(barL+.01,54.432,.696,barR-.01,54.432,.696,.02,'trim')
   if(near)for(let i=-5;i<=5;i++)rod(40+i*1.2,54.16,.696,40+i*1.2,54.43,.696,.014,'frame')
   box(40,55.451,.302,barW,.114,.106,'frame')
   box(40,55.512,.321,barW-.09,.012,.032,'shade')
   for(let [x,y,X,Y,h] of rails){
    const a=Math.atan2(Y-y,X-x)
    box((X+x)/2,(Y+y)/2,h+.004,Math.hypot(X-x,Y-y),.083,.096,'frame',a)
    rod(x,y,h+1.175,X,Y,h+1.175,.025,'trim')
   }
   // 난간이 꺾이거나 높이가 바뀌는 곳의 기둥
   for(const s of [-1,1])for(const [u,v,h] of [[13.8,52.065,0],[10.39,52.065,capH],[6.11,52.065,capH],[10.39,40.06,capH],[6.11,40.06,capH]])rod(40+s*u,v,h,40+s*u,v,capH+1.198,.028,'trim')
   for(const [x,y,h,u,v,d]of lights){
    potLight(x,y,h)
    rod(x,y,h+.594,x,y,h+1.25,.016,'frame')
    for(let i=-5;i<5;i++){
     const cable=t=>[x+u*d*t/5,y+v*d*t/5,h+1.25-.22*(1-(1-Math.abs(t/5))**2)]
     rod(...cable(i),...cable(i+1),.009,'#1A1A1A')
    }
   }
   function potLight(x,y,h){
    rod(x,y,h,x,y,h+.513,.075,'frame');rod(x,y,h+.513,x,y,h+.566,.064,'trim');rod(x,y,h+.566,x,y,h+.60,.075,'frame')
    quad([[x-.052,y-.052,h+.602],[x+.052,y-.052,h+.602],[x+.052,y+.052,h+.602],[x-.052,y+.052,h+.602]],'frame')
   }
  })
  attach('지붕 안전유리',null,({quad,near})=>{
   for(let [x,y,X,Y,h] of rails){
    const m=near?Math.ceil(Math.hypot(X-x,Y-y)/1.5):1
    for(let i=0;i<m;i++){
     const l=(i+.003)/m,r=(i+.997)/m
     quad([[x+(X-x)*l,y+(Y-y)*l,h+.10],[x+(X-x)*r,y+(Y-y)*r,h+.10],[x+(X-x)*r,y+(Y-y)*r,h+1.168],[x+(X-x)*l,y+(Y-y)*l,h+1.168]],'glass')
    }
   }
  },rimGlass)
  attach('물과 분리수거 · 소화기함 · 랜턴',null,({box,rod,near,pot,leaf,quad})=>{
   for(let [x,y]of fire){
    const s=x<40?1:-1,roof=y<60
    if(roof){
     box(x,y,0,.3,2,1.363,'stone');box(x,y,1.363,.315,2.012,.037,'trim')
    }
    const u=roof?x+.15*s:x-.163*s
    if(!roof)box(u-.067*s,y,.44,.143,.53,.835,'stone')
    box(u+.003*s,y,.457,.019,.45,.75,roof?'#B3261E':'frame')
    if(near){
     box(u+.016*s,y,.523,.012,.347,.568,roof?'#91322A':'#392F24')
     pot(u+.029*s,y,.617,.051,.281,'#B3261E',8)
     box(u+.082*s,y,.89,.025,.124,.031,'#EEE5CF')
     box(u+.037*s,y,1.14,.023,.29,.034,'#B3261E')
    }
    if(roof){
     // Enamel call point, stainless bezel and push button on the cabinet.
     box(u+.023*s,y,1.225,.040,.188,.121,'#EDEAE3')
     rod(u+.040*s,y,1.286,u+.063*s,y,1.286,.051,'#B3261E')
    }
   }
   for(const [x,y] of hydrants){
    box(x,y,.116,.844,.064,.297,'#B3261E')
    box(x,y+.034,.132,.803,.012,.262,'#91322A')
    box(x,y+.043,.231,.211,.014,.043,'#EDEAE3')
    box(x+.34,y+.045,.194,.025,.025,.132,'trim')
   }
   for(const [x,y] of boards){
    box(x,y,0,.56,.18,.035,'trim')
    for(const s of [-1,1])box(x+s*.206,y,.035,.041,.054,.233,'frame')
    box(x,y,.26,.6,.071,1.2,'trim')
   }
   for(const [x,y] of exits){
    box(x,y,0,.036,.052,.875,'trim')
    box(x,y,.875,.396,.049,.125,'#009A44')
    const s=x<40?-1:1
    rod(x-.115,y-.028,.938,x+.115,y-.028,.938,.009,'#FFFFFF')
    for(const d of [-1,1])rod(x+.115*s,y-.028,.938,x+.075*s,y-.028,.938+.038*d,.009,'#FFFFFF')
   }
   for(const [x,y] of emergency){
    const h=y<54?capH:0
    pot(x,y,h,.089,.008,'trim',12)
    pot(x,y,h+.008,.066,.004,'#F4F1EA',12)
   }
   for(let [x,y,h]of lanterns){
    box(x,y,h+.01,.30,.30,.047,'frame')
    box(x,y,h+.057,.247,.247,.34,'#F4EFEA')
    box(x,y,h+.397,.30,.30,.04,'frame')
    if(near)for(let i of [-.134,.134])for(let j of [-.134,.134])box(x+i,y+j,h+.04,.019,.019,.375,'trim')
   }
   // 쉼터 휴지통: 물 마시는 곳 옆 분리수거함과 같은 모양, 넣는 구멍 둘(일반·재활용)
   for(const [x,y] of bins){
    box(x,y,capH,.60,.36,.95,'frame');box(x,y,capH+.95,.62,.38,.02,'trim')
    for(const j of [-.15,.15]){pot(x+j,y,capH+.97,.105,.012,'trim',10);pot(x+j,y,capH+.982,.085,.002,'#211D17',10);box(x+j,y+.184,capH+.62,.12,.012,.10,j<0?'rug':'#7E9A6A')}
   }
   // Wall-mounted 1.2 m station. Its taps and cup return face the lounge.
   const [x,y]=data.water
   box(x,y,0,.5,1.2,.992,'frame')
   box(x,y,.992,.532,1.208,.058,'#E4DDD0')
   box(x-.251,y,.224,.012,.926,.39,'#211F1D')
   for(let j of [-.3,.3]){
    rod(x+.123,y+j,1.05,x+.123,y+j,1.392,.021,'trim')
    rod(x+.123,y+j,1.392,x-.115,y+j,1.392,.021,'trim')
    rod(x-.115,y+j,1.392,x-.115,y+j,1.315,.016,'trim')
    pot(x-.085,y+j,1.05,.121,.016,'frame',9)
   }
   box(x,y-1.2,0,.424,1.20,.95,'frame')
   for(let j of [-.4,0,.4]){
    pot(x,y-1.2+j,.95,.141,.016,'trim',10);pot(x,y-1.2+j,.966,.116,.002,'#211D17',10)
    box(x-.213,y-1.2+j,.61,.012,.084,.08,'rug')
   }
   for(let X of [33.88,46.12]){
    pot(X,76.94,0,.249,.14,'frame')
    box(X,76.94,.139,.365,.365,.716,'frame')
    box(X,76.94,2.079,.5,.5,.155,'frame')
    rod(X,76.94,.856,X,76.94,2.076,.111,'#CEA679')
    for(let i of [-.175,.175])for(let j of [-.175,.175])box(X+i,76.94+j,.842,.026,.026,1.248,'trim')
   }
  })
  const bistroSet=(sides,R)=>({box,pot,near,rod,quad,leaf})=>{
   pot(0,0,.675,.4,.065,'#E4DDD0',18)
   box(0,0,0,.6,.6,.108,'stone')
   pot(0,0,.108,.11,.567,'frame',8,.064)
   pot(0,0,.74,.028,1.855,'trim',9)
   canopy42(quad,rod,pot,R,2.59,2.1,2.53)
   pot(.2,.154,.74,.064,.049,'trim',8)
   rod(.2,.154,.785,.2,.154,.946,.014,'frame')
   pot(.2,.154,.946,.065,.094,'#F4EFEA',9,.045)
   if(R<1){pot(0,0,1.22,.05,.09,'frame',8);rod(.04,0,1.265,.13,0,1.265,.011,'trim');rod(.13,0,1.265,.13,0,1.19,.011,'trim');pot(0,0,2.04,.052,.07,'frame',8)} // 접는 손잡이와 살 고리
   for(const j of sides){
    let a=j*PI/2,c=cos(a),s=sin(a),u=(x,y)=>[x*c-y*s,x*s+y*c]
    box(...u(.829,0),.379,.512,.532,.076,'fabric',a)
    box(...u(1.063,0),.455,.056,.522,.337,'rug',a)
    if(near){
     for(let y of [-.251,.251]){
      for(let x of [.615,1.017])rod(...u(x,y),.005,...u(x,y*.91),.616,.018,'frame')
      box(...u(.85,y),.616,.476,.041,.035,'teak',a)
     }
     for(let i=-5;i<=5;i++)rod(...u(1.03,.041*i),.43,...u(1.03,.041*i),.789,.01,'fabric')
    }else box(...u(.811,0),0,.361,.421,.379,'frame',a)
   }
  }
  attach('파라솔과 비스트로 4조',bistro,bistroSet([0,1,2,3],1))
  // 쉼터 서쪽: 2인 탁자와 접는 파라솔 6조. 의자는 남북으로 마주 봄
  attach('쉼터 · 2인 탁자 6조',raised(duo),bistroSet([1,3],.95))
  // 쉼터 동쪽: 낮은 소파 3조. 하늘 마당 소파를 돌려 등을 바깥 난간 쪽으로(난간에서 0.6 m)
  attach('쉼터 · 낮은 소파 2조와 파라솔',raised([nook[0],nook[2]]),turned(k=>island(k,false,1.2),1))
  attach('쉼터 · 가운데 볕 드는 소파',raised([nook[1]]),turned(k=>island(k,false,0),1)) // 팔걸이 없는 소파: 옆에서 들어가 앉음
  // 가장자리 화단: 딛고 올라설 턱이 없게 테는 바닥에서 4 cm, 풀만 자람
  const bed=wide=>({box,leaf,quad,near})=>{
   const at=(u,v)=>wide?[u,v]:[v,u],size=(u,v)=>wide?[u,v]:[v,u]
   box(0,0,0,...size(1.6,.45),.036,'trim');box(0,0,.036,...size(1.56,.41),.006,'#3F3A2C')
   for(let k=0;k<8;k++){
    const u=(k+.5)*.2-.8,g=sin(k*2.7)
    for(const v of [-.105,.105])leaf(...at(u+v*.4,v),.135+.02*g,...size(.135,.115),.105+.03*sin(k*1.9+v*20),(k+(v>0))%3?'#668249':'#7E8A5A')
    if(near)for(let j=0;j<3;j++){const v=-.12+.12*j,[x,y]=at(u,v),[X,Y]=at(u+.07*g,v+.05*sin(k+j*2)),h=.33+.10*sin(k*1.3+j*2.2)
     quad([[x-.03,y-.012,.12],[x+.03,y+.012,.12],[X,Y,h]],j===1?'#8C7BB0':'#83957C')}
   }
  }
  attach('쉼터 · 긴 화단',raised(bedLong),bed(false))
  attach('쉼터 · 남쪽 화단',raised(bedWide),bed(true))
  attach('쉼터 · 큰 화분',raised(shrubs),({pot,leaf,near,rod})=>{
   pot(0,0,0,.21,.52,'#C9BFAE',12,.28);pot(0,0,.52,.245,.014,'frame',12)
   for(let i=0;i<4;i++)rod(0,0,.55,.17*cos(i*1.6),.17*sin(i*1.6),1.0,.018,'#6B5A48')
   for(let i=0;i<9;i++){const a=i*2.4,r=i?.18:0;leaf(r*cos(a),r*sin(a),1.02+.14*sin(i*1.7),.19,.18,.18,i%2?'#668340':'#849560')}
   if(near)for(let i=0;i<10;i++){const a=i*2.1;leaf(.27*cos(a),.27*sin(a),1.05+.16*sin(i*2.3),.06,.06,.05,i%3?'#F4EFEA':'#D9A9A0')}
  })
  // 소화기와 표지: 전 층 공통 모양(sign26.js) 등판형. 앞면이 앉은 사람 쪽(남)을 봄
  globalThis.Sign26?.post?.(T,root,capH,ext.map(([x,y])=>[x,y,-PI/2,'post',.4,0]))
  attach('허브 화단 벤치',benches,({box,near,leaf,quad})=>{
   box(0,.098,0,4,.402,.571,'stone');box(0,.098,.571,4,.407,.029,'trim')
   box(0,-.141,.056,3.724,.313,.282,'frame')
   box(0,-.141,.392,4,.319,.058,'teak')
   if(near)box(0,-.117,.337,3.70,.15,.055,'frame')
   for(let i=0;i<(near?17:9);i++){
    let x=-1.82+3.64*i/(near?16:8)
    leaf(x,.115,.715,.222,.147,.143+.056*cos(i*.78),i%3===0?'#83957C':'#668249')
    if(near&&i%2===0)for(let j of [-.06,.06])leaf(x+j,.115,.898,.033,.033,.14,'#8C7BB0')
   }
  })
  attach('곡선 입구와 반송',null,({box,near,pot,leaf,rod,quad})=>{
   for(let [x,y,s]of joins){
    for(let i=0;i<16;i++){
     let a=PI*i/32,b=a+PI/32
     const v=(u,r,z)=>[x+s*r*cos(u),y-r*sin(u),z]
     quad([v(a,1.5,0),v(b,1.5,0),v(b,1.5,.6),v(a,1.5,.6)],'stone')
     quad([[x,y,.599],v(a,1.5,.599),v(b,1.5,.599)],'frame')
     rod(...v(a,1.49,.599),...v(b,1.49,.599),.021,'trim')
     rod(...v(a,1.54,.007),...v(b,1.54,.007),.008,'bronze')
     if(near)leaf(...v(a,1.245,.683),.181,.181,.107,'#668340')
    }
    for(let a of [0,PI/2])quad([[x,y,0],[x+s*1.5*cos(a),y-1.5*sin(a),0],[x+s*1.5*cos(a),y-1.5*sin(a),.60],[x,y,.60]],'stone')
    const u=x+s*.64,v=y-.64
    rod(u,v,.591,u+.074,v,1.34,.077,'#6B5A48')
    for(let j=0;j<7;j++){
     let a=j*2.3,U=u+.392*cos(a),V=v+.381*sin(a),h=1.27+.37*sin(j*3.7)
     if(near)rod(u+.034,v,.8,U,V,h,.036,'#6B5A48')
     leaf(U,V,h,.373,.335,.222,j%2?'#486D3C':'#628253')
     if(near)leaf(U,V,h+.088,.247,.261,.135,'#6D8B52')
    }
   }
  })
 }
const outdoorLight={value:0}
 const baseStone=terraceStone.onBeforeCompile
 terraceStone.onBeforeCompile=sh=>{
  baseStone(sh)
  sh.uniforms.skyNight195=outdoorLight
  sh.fragmentShader='uniform float skyNight195;\n'+sh.fragmentShader.replace('#include <output_fragment>',[
   'if(skyNight195>.04){',
   'vec2 plan195=vec2(skyUV195.x,-skyUV195.z);',
   'float x195=plan195.x,y195=plan195.y,h195=skyUV195.y;',
   'float isNight195=smoothstep(.74,1.,skyNight195);',
   'float duo27='+least('plan195',duo)+',lan27='+least('plan195',lanterns.slice(4))+',sofa27='+least('plan195',nook)+';',
   'float entry195=min(distance(plan195,vec2(34.34,61.68)),distance(plan195,vec2(45.66,61.68)));',
   'float b195='+least('plan195',lights)+';',
   'float flower195=min(distance(plan195,vec2(23.5,58.6)),distance(plan195,vec2(56.5,58.6)));',
   'vec2 parasol195=vec2(abs(x195-40.),y195-59.6);float lamp195=min(length(parasol195-vec2(14.,0.)),length(parasol195-vec2(10.5,0.)));',
   'float w195=length(plan195-vec2(40.,69.65));',
   'float dark195=min(abs(x195-32.5),abs(x195-47.5));',
   'float pool195=.17*exp(-4.5*abs(w195-4.25))*step(62.,y195)+.21*exp(-2.9*dark195)*step(65.3,y195);',
   'pool195+=.24*exp(-1.63*entry195*entry195)+.25*exp(-1.84*flower195*flower195)+.12*exp(-1.29*lamp195*lamp195);',
   'pool195+=.13*exp(-3.2*b195)+.12*exp(-1.29*duo27*duo27)+.25*exp(-1.84*lan27*lan27)+.12*exp(-1.1*sofa27);',
   'pool195+=.12*exp(-4.6*abs(y195-57.94))*(1.-smoothstep(1.94,2.32,abs(abs(x195-40.)-3.2)));',
   'float behind195=clamp(floor((x195-40.)/4.4+.5),-1.,1.);',
   'pool195+=.19*exp(-1.1*distance(plan195,vec2(40.+4.4*behind195,76.4)));',
   'if(h195< -4.0)pool195=.04+.22*exp(-3.0*abs(w195-4.15));',
   'float edge195=.13*exp(-5.2*abs(y195-53.9))*(1.-smoothstep(6.05,6.5,abs(x195-40.)))+.12*exp(-4.2*abs(y195-77.6));',
   'outgoingLight+=vec3(1.,.55,.215)*(pool195*isNight195+edge195*min(1.,skyNight195*2.));',
   '}',
   '#include <output_fragment>'
  ].join('\n'))
 }
 terraceStone.customProgramCacheKey=()=> '8F-haneul-stone-198'


 furniture()
 // One shared G8-1 face, including the local file viewer before trade art loads.
 function boardMaterial(){
  const id='8F_하늘마당_안내판'
  if(window.R19Art?.has(id))return R19Art.texture(id)
  const c=document.createElement('canvas')
  c.width=512;c.height=1024
  const g=c.getContext('2d',{willReadFrequently:true})
  const ink='#332C28',gold='#AB824A',paper='#F4EFE4',plum='#4A2A3C'
  g.fillStyle=paper;g.fillRect(0,0,512,1024)
  g.lineCap='round';g.lineJoin='round';g.textAlign='center'
  const label=(v,x,y,n,c=ink,ff='"Malgun Gothic",sans-serif')=>{
   g.fillStyle=c;g.font='bold '+n+'px '+ff;g.fillText(v,x,y)
  }
  function stroke(c,w,...p){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath()
   for(const [x,y] of p)g.lineTo(x,y)
   g.stroke()
  }
  function circle(x,y,r,c,w=5){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  label('AN',221,100,84,ink,'Georgia,serif')
  label('’',292,100,84,gold,'Georgia,serif')
  label('S',332,100,84,ink,'Georgia,serif')
  stroke(gold,2,[151,116],[361,116]);label('백 화 점',256,153,24)
  label('하늘 마당',256,261,73,plum)
  stroke(gold,3,[42,310],[470,310])
  const captions=['금연 구역','남은 음식 가져가기','유리병 반입 금지','휠체어 전용 자리']
  for(let i=0;i<4;i++){
   const y=389+125*i
   circle(89,y,40,plum,4)
   label(captions[i],305,y+13,34)
   if(i===0){
    stroke(ink,7,[65,y+6],[101,y+6]);stroke(ink,7,[109,y+6],[112,y+6])
    stroke(ink,3,[111,y-4],[106,y-10],[112,y-18])
   }
   if(i===1){
    stroke(ink,5,[69,y-8],[109,y-8],[105,y+20],[73,y+20],[69,y-8])
    stroke(ink,4,[80,y-8],[83,y-19],[95,y-19],[98,y-8])
   }
   if(i===2)stroke(ink,5,[83,y-23],[95,y-23],[95,y-9],[102,y-1],[102,y+23],[76,y+23],[76,y-1],[83,y-9],[83,y-23])
   if(i===0||i===2)stroke('#B8613E',6,[63,y-26],[115,y+26])
   if(i===3){
    circle(84,y-22,5,ink,4);circle(83,y+8,15,ink,4)
    stroke(ink,5,[84,y-11],[87,y+1],[100,y+1],[107,y+15],[114,y+12])
   }
  }
  stroke(gold,3,[42,857],[470,857])
  label('이용 시간',256,912,29,plum)
  label('10:00 – 22:00',256,981,51,ink,'Georgia,serif')
  const texture=new T.CanvasTexture(c)
  texture.encoding=T.sRGBEncoding;texture.anisotropy=4
  return texture
 }
 const guides=new T.InstancedMesh(new T.PlaneGeometry(.577,1.176),new T.MeshBasicMaterial({map:boardMaterial(),toneMapped:false}),boards.length)
 guides.name='8F_하늘마당_안내판'
 boards.forEach(([x,y],i)=>guides.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.86,-y+.037)))
 guides.frustumCulled=false;root.add(guides)
 attach('회랑 · 7층 통로',null,({box,quad,near,rod})=>{
  for(let i=0;i<16;i++){
   const x=32.51+i*14.98/16,u=x+14.98/16,y=facade(x)-.075,v=facade(u)-.075
   quad([[x,62.16,-4.175],[u,62.16,-4.175],[u,v,-4.175],[x,y,-4.175]],'tile')
   rod(x,y,-3.015,u,v,-3.015,.024,'trim')
   rod(x,y,-4.13,u,v,-4.13,.036,'frame')
  }
 },terraceStone)
 attach('회랑 · 저철분 유리',null,({quad})=>{
  for(let i=0;i<16;i++){
   const x=32.51+i*14.98/16,u=x+14.98/16,y=facade(x)-.075,v=facade(u)-.075
   quad([[x,y,-4.104],[u,v,-4.104],[u,v,-3.02],[x,y,-3.02]],'glass')
  }
 },rimGlass)
 attach('계단 · 7층 → 8층',null,tread)
 attach('계단 · 곡면 유리',null,shaftGlass,rimGlass)
 attach('아치 · 트래버틴 홈판과 청동 액자',null,({box,quad,near,rod})=>{
  for(let s of [-1,1]){
   const x=40+s*7.5
   for(let [a,b]of [[61.78,62],[65.4,77.72]]){
    const h0=b-a
    box(x+s*.074,(a+b)/2,0,.14,h0,3.59,'#E4DACB')
    box(x,(a+b)/2,.025,.012,h0,2.375,'tile')
    box(x-s*.026,(a+b)/2,.025,.028,h0,.097,'frame')
    box(x-s*.016,(a+b)/2,3.59,.046,h0,.030,'trim')
    if(near&&h0>1)for(let y=a+.06;y<b;y+=.06)quad([[x-s*.007,y,.133],[x-s*.007,y+.009,.133],[x-s*.007,y+.009,2.373],[x-s*.007,y,2.373]],'#C5B395')
   }
   for(let y of [61.95,65.45])box(x,y,0,.218,.10,2.65,'frame')
   box(x,63.7,2.65,.217,3.6,.10,'frame')
   box(x+s*.074,63.7,2.75,.14,3.6,.84,'#E4DACB')
   box(x,63.7,2.74,.22,3.6,.05,'trim')
  }
 })
 attach('해질녘 · 단코와 손스침',null,({rod,near,quad})=>{
  for(let [i,[a,b,h]]of stairs.entries())if(i!==14)
   rod(...arc(a+.001,2.895,h-.028),...arc(a+.001,4.205,h-.028),.009,'#FFC98A')
  for(let r of [2.89,4.21])for(let [i,[a,b,h]] of stairs.entries())
   rod(...arc(a,r,h+1.134-(i===14?0:.15)),...arc(b,r,h+1.134),.009,'#FFC98A')
  rod(29.75,53.899,.427,50.25,53.899,.427,.009,'#FFC98A')
  for(let [x,y,X,Y,h] of rails)rod(x,y,h+1.141,X,Y,h+1.141,.009,'#FFC98A')
  for(let i=0;i<16;i++){
   const x=32.5+i*15/16,u=x+15/16
   rod(x,facade(x)-.061,1.142,u,facade(u)-.061,1.142,.009,'#FFC98A')
  }
 },duskMat)
 attach('밤 · 계단 테와 기둥 간접광',null,({rod,pot,near,box,quad})=>{
  for(let j=0;j<n;j++)rod(...arc(j*A,4.232,-.022),...arc((j+1)*A,4.232,-.022),.022,'#FFC98A')
  for(let x of [32.54,47.46]){
   rod(x,65.32,.102,x,77.7,.102,.012,'#FFC98A')
   rod(x,66.87,1.199,x,76.43,1.199,.013,'#FFC98A')
  }
  for(let i=-3;i<=3;i++)pot(40+2.05*i,76.57,-.493,.076,.011,'#FFD6A5',10)
  for(let [x,y] of bistro)pot(x+.2,y+.154,.948,.067,.091,'#FFE2B8',9,.046)
  for(let [x,y] of data.islands)pot(x+.09,y+.56,.569,.068,.098,'#FFE2B8',9,.049)
  for(let [x,y] of duo)pot(x+.2,y+.154,capH+.948,.067,.091,'#FFE2B8',9,.046)
  for(let [x,y] of nook)pot(x-.56,y+.09,capH+.569,.068,.098,'#FFE2B8',9,.049)
  for(const [x,y,h] of lanterns)box(x,y,h+.062,.25,.25,.328,'#FFB46B')
  for(const [x,y,H,u,v,L] of lights){
   pot(x,y,H+.514,.071,.048,'#FFB46B',8)
   for(let i=-4;i<4;i++){
    const d=L*(i+.5)/4,z=H+1.25-.22*(1-(1-Math.abs(d)/L)**2)
    pot(x+u*d,y+v*d,z-.076,.024,.079,'#FFB46B',6,.036)
   }
  }
  for(const [x,y] of emergency)pot(x,y,(y<54?capH:0)+.012,.065,.004,'#FFE2B8',10)
  for(let [x,y]of benches)rod(x-1.86,y-.274,.363,x+1.86,y-.274,.363,.01,'#FFC98A')
  rod(barL+.03,54.272,1.428,barR-.03,54.272,1.428,.012,'#FFC98A')
  for(let [x,y]of fire.slice(2))rod(x+(x>40?-.16:.16),y-.93,.065,x+(x>40?-.16:.16),y+.93,.065,.009,'#FFC98A')
 },nightMat)
 function lowerOnly(c){
  // 7F: the room itself is visible in the floor cut, sharing the exact stairs.
  const group=new T.Group()
  group.position.y=datum+finish-c.scene.position.y
  for(let [o,,detail]of lods)if(o.name.startsWith('계단 · ')||o.name==='회랑 · 7층 통로'){
   const m=new T.Mesh(detail.clone(),o.material.clone())
   if(o.name==='회랑 · 7층 통로'){
    m.material.onBeforeCompile=terraceStone.onBeforeCompile;m.material.customProgramCacheKey=terraceStone.customProgramCacheKey
    m.material.color.multiplyScalar(.7)/* 층을 자른 화면에서는 햇빛이 바로 닿아 바닥이 하얗게 날아가던 것 */
   }
   m.name=o.name+' 7F';group.add(m)
  }
  c.scene.add(group)
 }
 // Survey data for walking. Positions are in plan metres, use the same cut as the visible landing.
 function walk(x,y){
  const upper=x>=32.5&&x<=47.5&&y>=62&&y<=facade(x)
  const roof=x>=22.5&&x<=57.5&&y>=52&&y<=(x<32.5||x>47.5?COURT26.edge(x,.3):62)
  const yard=roofs.some(([a,b,s,n])=>x>=a&&x<=b&&y>=s&&y<=n)
  if(!upper&&!roof&&!yard)return false
  if(upper&&Math.hypot(x-40,y-69.65)<4.25)return false
  if(upper&&(x<33||x>47)&&y>66.9)return false
  if(joins.some(([u,v,s])=>y<62&&s*(x-u)>=0&&Math.hypot(u-x,v-y)<1.5))return false
  if(yard&&(rails.some(([a,b,c,d])=>x>=Math.min(a,c)-.05&&x<=Math.max(a,c)+.05&&y>=Math.min(b,d)-.05&&y<=Math.max(b,d)+.05)||[[bedLong,.45,1.6],[bedWide,1.6,.45],[duo,.8,2.18],[nook,2,2],[shrubs,.56,.56],[armE.concat(armW),.81,.70],[bins,.6,.4],[ext,.4,.4]].some(([p,w,d])=>p.some(([u,v])=>Math.abs(u-x)<=w/2&&Math.abs(v-y)<=d/2))))return false
  const check=(p,w,d)=>p.some(([u,v])=>Math.abs(u-x)<=w/2&&Math.abs(v-y)<=d/2)
  return !(check(front,.72,.85)||check(sides,.30,.4)||check(rear,.45,.45)||check(benches,4,.6)||check(data.islands,2,2)||check(bistro,2.19,2.19)||check(fire,.5,2)||check(buddy,.4,.4)||check([[data.water[0],data.water[1]-.6]],.54,2.54)||check([[40,54.15]],barW,.35)||check([[40,54.7]],barW,1.6)||check(stepX.map(u=>[u,55.95]),1.604,.6)||check(boards,.60,.18)||check(lanterns,.30,.30)||check(exits,.4,.06)||check(lights,.15,.15))
 }
 data.ribbon=stairs.map(([a,b,h])=>arc((a+b)/2,3.55,datum+h))
 data.paths=[[[32.5,63.7],[40,63.7],[40,58],[40,56.61]],[[47.5,63.7],[40,63.7]],[[33.5,63.7],[33.5,75.1]],[[46.5,63.7],[46.5,75.1]]]
 data.wheelPaths=wheel.map(([x,y])=>{
  const s=x<40?-1:1,X=40+s*16.4
  return [[40+s*7.5,63.7],[40,63.7],[40,56.63],[X,56.63],[X,y],[x,y]]
 })
 const clear=path=>path.every(([x,y],i)=>!i||Array.from({length:61},(_,j)=>{const [u,v]=path[i-1];return walk(u+(x-u)*j/60,v+(y-v)*j/60)}).every(Boolean))
 data.wheelTest=data.wheelPaths.every(clear)
 data.walkTest=data.paths.every(clear)&&data.wheelTest
 const refresh=C.refresh
 C.refresh=(cam,span)=>{
  outdoorLight.value=day===2?1:day===1?.56:0
  const fine=!!globalThis.CourtRain38?.enabled()||!C.lite
  for(const [o,coarse,detail] of lods){
   o.geometry=fine?detail:coarse
   if(o.material===nightMat)o.visible=day===2
   if(o.material===duskMat)o.visible=day!==0
  }
  return refresh(cam,span)
 }
 globalThis.CourtRain38?.packSky(T,root,lods,mat)
 return C.sky195={root,data,lods,datum,lowerOnly,walk}
}
// R19.5 C · The slot is permanent. Only its contents change on a fortnight boundary.
function kiosks195(C,f,h,info){
 const slots={"2":[{"id":"2F-P7","s":"S","t":2,"u":0.25,"x":28.3872,"y":4.2663,"a":2.806272,"delta":1.0,"gap":1.205},{"id":"2F-P8","s":"S","t":2,"u":0.75,"x":48.9338,"y":3.5059,"a":3.379517,"delta":-3.5,"gap":1.205},{"id":"2F-B5","s":"S","t":0,"u":0.5,"x":40.0147,"y":2.5451,"a":3.151411,"delta":0,"gap":1.205},{"id":"2F-R1","s":"W","t":0,"u":0,"x":15.76,"y":41.45,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R2","s":"W","t":0,"u":0,"x":15.76,"y":21.05,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R3","s":"E","t":0,"u":0,"x":64.07,"y":20.92,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R4","s":"W","t":0,"u":0,"x":15.76,"y":37.75,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"2F-R5","s":"E","t":0,"u":0,"x":64.24,"y":37.75,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"x":18.45,"y":52.7,"s":"W","a":1.570796,"t":2,"gap":1.25,"u":0.14,"id":"2F-P1","originalType":2},{"x":61.55,"y":53.1,"s":"E","a":-1.570796,"t":2,"gap":1.25,"u":0.131111,"id":"2F-P2","originalType":2}],"3":[{"id":"3F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":52.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"3F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":16.88,"a":1.570796,"delta":-0.5,"gap":1.21},{"id":"3F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":52.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"3F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":16.88,"a":-1.570796,"delta":-0.5,"gap":1.21},{"id":"3F-P7","s":"S","t":2,"u":0.25,"x":28.3872,"y":4.2663,"a":2.806272,"delta":1.0,"gap":1.205},{"id":"3F-P8","s":"S","t":2,"u":0.75,"x":48.9338,"y":3.5059,"a":3.379517,"delta":-3.5,"gap":1.205},{"id":"3F-B1","s":"N","t":0,"u":0.5,"x":40.0,"y":63.46,"a":0,"delta":0,"gap":1.21},{"id":"3F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":34.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"3F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":34.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"3F-B5","s":"S","t":0,"u":0.5,"x":40.0147,"y":2.5451,"a":3.151411,"delta":0,"gap":1.205},{"id":"3F-R1","s":"W","t":0,"u":0,"x":15.76,"y":35.6,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R2","s":"E","t":0,"u":0,"x":64.24,"y":35.6,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R3","s":"W","t":0,"u":0,"x":15.76,"y":50.73,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R4","s":"E","t":0,"u":0,"x":64.07,"y":50.73,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R5","s":"W","t":0,"u":0,"x":15.85,"y":56.91,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R6","s":"E","t":0,"u":0,"x":64.07,"y":56.91,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"3F-R7","s":"W","t":0,"u":0,"x":16.02,"y":21.05,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"x":18.15,"y":44.1,"s":"W","a":1.570796,"t":3,"gap":1.25,"u":0.331111,"id":"3F-P1","originalType":3},{"x":61.85,"y":44.1,"s":"E","a":-1.570796,"t":3,"gap":1.25,"u":0.331111,"id":"3F-P2","originalType":3}],"4":[{"id":"4F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"4F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":19.75,"a":1.570796,"delta":-3.5,"gap":1.21},{"id":"4F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":51.25,"a":-1.570796,"delta":-1.0,"gap":1.21},{"id":"4F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":19.75,"a":-1.570796,"delta":0.5,"gap":1.21},{"id":"4F-P7","s":"S","t":1,"u":0.25,"x":28.3338,"y":3.3744,"a":2.831825,"delta":1.0,"gap":2.07},{"id":"4F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":37.25,"a":1.570796,"delta":-3.0,"gap":1.21},{"id":"4F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":37.25,"a":-1.570796,"delta":3.0,"gap":1.21},{"id":"4F-B5","s":"S","t":0,"u":0.5,"x":40.0216,"y":1.8401,"a":3.151411,"delta":0,"gap":1.91},{"x":18.15,"y":43.1,"s":"W","a":1.570796,"t":3,"gap":1.25,"u":0.353333,"id":"4F-P1","originalType":3},{"x":61.85,"y":42.1,"s":"E","a":-1.570796,"t":3,"gap":1.25,"u":0.375556,"id":"4F-P2","originalType":3},{"x":61.55,"y":28.7,"s":"E","a":-1.570796,"t":1,"gap":1.25,"u":0.673333,"id":"4F-P8","originalType":1}],"5":[{"id":"5F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"5F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":17.75,"a":1.570796,"delta":-1.5,"gap":1.21},{"id":"5F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":51.25,"a":-1.570796,"delta":-1.0,"gap":1.21},{"id":"5F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":17.75,"a":-1.570796,"delta":-1.5,"gap":1.21},{"id":"5F-P7","s":"S","t":2,"u":0.25,"x":28.3338,"y":3.3744,"a":2.831825,"delta":1.0,"gap":2.07},{"id":"5F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":34.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"5F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":34.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"5F-B5","s":"S","t":0,"u":0.5,"x":40.0216,"y":1.8401,"a":3.151411,"delta":0,"gap":1.91},{"x":18.15,"y":43.1,"s":"W","a":1.570796,"t":3,"gap":1.25,"u":0.353333,"id":"5F-P1","originalType":3},{"x":61.85,"y":44.1,"s":"E","a":-1.570796,"t":3,"gap":1.25,"u":0.331111,"id":"5F-P2","originalType":3},{"x":61.55,"y":25.9,"s":"E","a":-1.570796,"t":2,"gap":1.25,"u":0.735556,"id":"5F-P8","originalType":2}],"6":[{"id":"6F-P3","s":"W","t":1,"u":0.15,"x":18.49,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"6F-P4","s":"W","t":1,"u":0.95,"x":18.49,"y":17.75,"a":1.570796,"delta":-1.5,"gap":1.21},{"id":"6F-P5","s":"E","t":1,"u":0.15,"x":61.51,"y":51.25,"a":-1.570796,"delta":-1.0,"gap":1.21},{"id":"6F-P6","s":"E","t":1,"u":0.95,"x":61.51,"y":17.75,"a":-1.570796,"delta":-1.5,"gap":1.21},{"id":"6F-B2","s":"W","t":0,"u":0.55,"x":18.54,"y":34.25,"a":1.570796,"delta":0,"gap":1.21},{"id":"6F-B3","s":"E","t":0,"u":0.55,"x":61.46,"y":34.25,"a":-1.570796,"delta":0,"gap":1.21},{"id":"6F-B5-1","s":"S","t":0,"u":0.5,"x":42.3964,"y":1.7488,"a":3.190799,"delta":0,"gap":2.07},{"id":"6F-B5-2","s":"S","t":0,"u":0.5,"x":38.6733,"y":1.6669,"a":3.151411,"delta":0,"gap":2.07},{"x":18.45,"y":43.1,"s":"W","a":1.570796,"t":1,"gap":1.25,"u":0.353333,"id":"6F-P1","originalType":1},{"x":61.55,"y":44.1,"s":"E","a":-1.570796,"t":1,"gap":1.25,"u":0.331111,"id":"6F-P2","originalType":1},{"x":18.4,"y":25.9,"s":"W","a":1.570796,"t":4,"gap":1.25,"u":0.735556,"id":"6F-P7","originalType":4},{"x":61.6,"y":25.9,"s":"E","a":-1.570796,"t":4,"gap":1.25,"u":0.735556,"id":"6F-P8","originalType":4}],"7":[{"id":"7F-P3","s":"W","t":4,"u":0.15,"x":18.44,"y":51.25,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"7F-P5","s":"E","t":4,"u":0.15,"x":61.56,"y":51.25,"a":-1.570796,"delta":0.0,"gap":1.21},{"id":"7F-P7","s":"S","t":4,"u":0.25,"x":28.3185,"y":3.3268,"a":2.831825,"delta":1.0,"gap":2.07},{"id":"7F-B2-1","s":"W","t":0,"u":0.55,"x":18.54,"y":31.99,"a":1.570796,"delta":0,"gap":1.21},{"id":"7F-B2-2","s":"W","t":0,"u":0.55,"x":18.54,"y":35.6,"a":1.570796,"delta":0,"gap":1.21},{"id":"7F-B3-1","s":"E","t":0,"u":0.55,"x":61.46,"y":36.51,"a":-1.570796,"delta":0,"gap":1.21},{"id":"7F-B3-2","s":"E","t":0,"u":0.55,"x":61.46,"y":32.9,"a":-1.570796,"delta":0,"gap":1.21},{"id":"7F-B5-1","s":"S","t":0,"u":0.5,"x":42.3964,"y":1.7488,"a":3.190799,"delta":0,"gap":2.07},{"id":"7F-B5-2","s":"S","t":0,"u":0.5,"x":38.6733,"y":1.6669,"a":3.151411,"delta":0,"gap":2.07},{"x":61.6,"y":21.5,"s":"E","a":-1.570796,"t":4,"gap":1.25,"u":0.833333,"id":"7F-P8","originalType":4}],"8":[{"id":"8F-P1","s":"W","t":1,"u":53,"x":18.49,"y":53.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-P2","s":"W","t":3,"u":25.4,"x":18.19,"y":25.4,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-P3","s":"W","t":1,"u":16.9,"x":18.49,"y":16.9,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-B1","s":"W","t":0,"u":39,"x":18.54,"y":39.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-B2","s":"W","t":0,"u":19.1,"x":18.54,"y":20.27,"a":1.570796,"delta":0,"gap":1.21},{"id":"8F-P4","s":"E","t":1,"u":53,"x":61.51,"y":53.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-P5","s":"E","t":3,"u":25.4,"x":61.81,"y":25.4,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-P6","s":"E","t":1,"u":16.9,"x":61.51,"y":16.9,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-B3","s":"E","t":0,"u":39,"x":61.46,"y":39.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-B4","s":"E","t":0,"u":19.1,"x":61.46,"y":20.27,"a":-1.570796,"delta":0,"gap":1.21},{"id":"8F-R1","s":"W","t":0,"u":0,"x":15.76,"y":35.6,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"8F-R2","s":"E","t":0,"u":0,"x":64.24,"y":35.6,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"8F-R3","s":"W","t":0,"u":0,"x":15.93,"y":50.99,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"8F-R4","s":"E","t":0,"u":0,"x":64.07,"y":50.99,"a":1.570796,"delta":0,"gap":3.99,"rest":true}],"9":[{"id":"9F-P1","s":"W","t":1,"u":53,"x":18.49,"y":53.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-P2","s":"W","t":1,"u":38,"x":18.49,"y":38.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-P3","s":"W","t":2,"u":19.4,"x":18.49,"y":19.4,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-B1","s":"W","t":0,"u":40,"x":18.54,"y":41.43,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-B2","s":"W","t":0,"u":17.6,"x":18.54,"y":33.46,"a":1.570796,"delta":0,"gap":1.21},{"id":"9F-P4","s":"E","t":1,"u":53,"x":61.51,"y":53.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-P5","s":"E","t":1,"u":38,"x":61.51,"y":38.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-P6","s":"E","t":2,"u":19.4,"x":61.51,"y":19.4,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-B3","s":"E","t":0,"u":40,"x":61.46,"y":41.43,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-B4","s":"E","t":0,"u":17.6,"x":61.46,"y":33.46,"a":-1.570796,"delta":0,"gap":1.21},{"id":"9F-R1","s":"W","t":0,"u":0,"x":15.76,"y":35.6,"a":-1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"9F-R2","s":"E","t":0,"u":0,"x":64.24,"y":35.6,"a":1.570796,"delta":0,"gap":3.99,"rest":true},{"id":"9F-R3","s":"W","t":0,"u":0,"x":15.93,"y":50.99,"a":-1.570796,"delta":0,"gap":3.99,"rest":true}],"10":[{"id":"10F-P1","s":"W","t":1,"u":53,"x":18.49,"y":53.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"10F-P2","s":"W","t":1,"u":26,"x":18.49,"y":32.41,"a":1.570796,"delta":1.0,"gap":1.21},{"id":"10F-B1","s":"W","t":0,"u":39,"x":18.54,"y":39.0,"a":1.570796,"delta":0,"gap":1.21},{"id":"10F-P3","s":"E","t":1,"u":53,"x":61.51,"y":53.0,"a":-1.570796,"delta":0,"gap":1.21},{"id":"10F-P4","s":"E","t":1,"u":26,"x":61.51,"y":32.41,"a":-1.570796,"delta":1.0,"gap":1.21},{"id":"10F-B2","s":"E","t":0,"u":39,"x":61.46,"y":39.0,"a":-1.570796,"delta":0,"gap":1.21}]}[f],T=C.THREE,kit=window.PRODKIT.create(T,{seed:1919+f})
 const {cos,sin,PI,hypot}=Math, group=new T.Group(),clock=window.SIM
 group.name='19 · 중정 휴식·기획전';C.layer('slice');C.groups.slice.add(group)
 const POPUP_SLOTS=slots.filter(s=>s.t), BENCH_SLOTS=slots.filter(s=>!s.t)
 const rules={
  2:'하이주얼리|시계 신작|스카프·향수|시즌 기프트',
  3:'핸드백|시즌 슈즈|스카프·모자|실버 주얼리|양산·우산',
  4:'캐릭터 굿즈|양말·모자|데님|홈웨어|스니커즈',
  5:'골프용품|러닝화|그루밍·향수|타이·지갑|캠핑 소품',
  6:'완구·블록|인형·캐릭터|아동 도서|유아 용품|시즌 기프트',
  7:'마카롱|베이커리|전통주·차|밀키트',
  8:['쿠션·베개|향초·디퓨저|러그','그릇·컵|주방 소품|테이블 매트'],
  9:'이어폰·시계|소형 가전|폰 케이스|카메라 소품',
  10:['신간|문구·수첩','반려 용품|여행 파우치']
 }
 const menus=typeof rules[f]==='string'?[rules[f],rules[f]]:rules[f]
 const sets=menus.map(s=>s.split('|')),pal=['#D6BA91','#BD7C60','#445461','#E8DAAD','#7D4544','#658574','#AC9985','#45372F','#D2979A','#D7D6D0','#7F6953','#5A566A']
 const metal='#A98457',wood='#56372A',cream='#F4EDDD',black='#292929'
 const Q=new T.Quaternion(),mat=new T.Matrix4(),Y=new T.Vector3(0,1,0),V=new T.Vector3(),scale=new T.Vector3()
 const bins=[[],[],[],[],[]],fx=[],glass=[],shade=[],sizes=[[1.8,.5,.45],[1.2,.6,.85],[1.2,.6,1],[2.4,1.2,.85],[1.5,.7,1]]
 const m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide})
 const itr=[],kcol=new T.Color()
 function position(s,u,v,y){return V.set(s.x+cos(s.a)*u-sin(s.a)*v,h+y,-s.y-sin(s.a)*u-cos(s.a)*v)}
 function add(o){o.frustumCulled=false;o.matrixAutoUpdate=false;o.updateMatrix();group.add(o);return o}
 function batch(g,material,n){
  let mesh=add(new T.InstancedMesh(g,material,n))
  mesh.count=0;return mesh
 }
 function stamp(mesh,s,u,v,y,w,d,H,c,a=0){
  Q.setFromAxisAngle(Y,s.a+a);mat.compose(position(s,u,v,y),Q,scale.set(w,H,d))
  const j=mesh.count++;mesh.setMatrixAt(j,mat);mesh.setColorAt(j,kcol.set(c))
 }
 function flush(mesh){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
 function build(list,material=m,g=kit.geo('box',0)){
  if(!list.length)return
  const o=batch(g,material,list.length)
  for(const e of list)stamp(o,...e)
  flush(o)
 }
 const nav=C.navBlocks||(C.navBlocks=[])
 for(const s of slots){
  let t=s.t,[w,d,H]=sizes[t]
  if(!window.ANS_Bridge1971.allow(f,s.id,s.x,s.y,w,d,s.a))continue
  const c=t?['',cream,'#423532','#AA8156','#B48048'][t]:f===2?'#BD9674':f===7?'#8D5A53':'#AC7952'
  const rect={id:s.id,x:s.x,y:s.y,w,d,a:s.a,h:H,role:t?'popup':'bench'}
  nav.push(rect)
  const q=(...args)=>bins[t].push([s,...args])
  shade.push([s,0,0,.013,w+.02,d+.024,.001,'#5E4630'])
  if(!t){
   if(f===2)fx.push([s,0,0,0,w,d,.45,c])
   else{q(0,0,.002,w-.16,d-.12,.337,wood);q(0,0,.339,w,d,.111,c)}
   continue
  }
  q(0,0,t===4?.11:0,w-.088,d-.078,t===4?.73:t===2?.584:.748,t===1?'#CAB497':t===2?wood:t===3?'#9A7854':cream)
  if(t===1||t===2||t===3)q(0,0,.02,w-.052,d-.049,.073,metal)
  q(0,0,t===4?.84:t===2?.584:.748,w,d,t===4?.16:t===2?.06:.102,t===4?wood:cream)
  if(t===2){
   glass.push([s,0,0,.644,w-.02,d-.02,.356,'#FFFFFF'])
   for(const u of [-1,1])q(u*.581,0,.644,.012,.581,.356,metal)
  }else if(t===3){
   q(0,0,.85,2.2,.051,.602,wood)
   q(0,0,1.452,2.31,.36,.042,cream)
  }else if(t===4){
   q(0,-.259,1,.034,.034,.437,metal)
   q(-.018,0,1.437,w-.036,d,.06,f===6?'#497164':'#75454F')
   q(0,0,.082,1.38,.5,.035,black)
  }
 }
 // Backless cushion over a recessed plinth. The low polygon LOD uses two cuboids per bench.
 build(bins[0]);build(bins.slice(1).flat())
 if(fx.length){
  const pts=[],ix=[],K=[]
  for(let x of [-.5,.5])for(const [z,y,t]of [[-.39,.003,.27],[-.39,.53,.38],[-.50,.62,.88],[-.50,.92,.94],[-.43,1,1],[.43,1,1],[.50,.92,1],[.5,.62,.9],[.39,.53,.41],[.39,.003,.27]].filter((_,i)=>![1,6,8].includes(i))){pts.push(x,y,z);K.push(t,t,t)}
  for(let j=0;j<7;j++){let n=(j+1)%7;ix.push(j,j+7,n+7,j,n+7,n)}
  for(let j=1;j<6;j++)ix.push(0,j,j+1,7,j+8,j+7)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(ix);g.computeVertexNormals()
  const velvet=m.clone();velvet.vertexColors=true;build(fx,velvet,g);itr.push(g,velvet)
 }
 const pc=GLASS26.mat(T)
 build(glass,pc)
 const cards=document.createElement('canvas');cards.width=1024;cards.height=512
 const g=cards.getContext('2d'),paper=new T.CanvasTexture(cards)
 paper.encoding=T.sRGBEncoding;paper.anisotropy=4
 const prints=new T.MeshBasicMaterial({map:paper,side:T.DoubleSide,vertexColors:true})
 let cycle=-1,selected='',art,weeklyWall197
 const cube=batch(kit.geo('box',0),m,1250),round=batch(kit.geo('cyl',1),m,720)
  // Scale the ink box, not the nominal CSS font. Layout includes Latin and Hangul.
  function ink1971(g,text,x,y,H,limit,ink,kind){
   g.save();g.font='700 120px Pretendard,"Malgun Gothic",sans-serif'
   g.textBaseline='alphabetic';g.textAlign='left'
   const b=g.measureText(text),bh=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent,
    bw=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,sy=H/Math.max(bh,1)
   g.translate(x,y);g.scale(Math.min(limit/Math.max(bw,1),sy),sy)
   const l=b.actualBoundingBoxLeft-bw*.5,t=b.actualBoundingBoxAscent-bh*.5
   if(kind==='front'){
    const bevel=g.createLinearGradient(0,-bh*.5,0,bh*.5)
    bevel.addColorStop(0,'#e1b36f');bevel.addColorStop(.43,'#fff7de');bevel.addColorStop(1,'#d7ae71')
    g.shadowColor='rgba(255,197,95,.64)';g.shadowBlur=2.6
    g.fillStyle=bevel
   }else g.fillStyle=ink
   g.fillText(text,l,t)
   g.restore()
  }
 // Section 19.7.1. One shared batch, no per-kiosk draw calls.
 const back1971=(s,d)=>s.t===3?0:-d*.5+.044
 const side1971=(s,d)=>s.t===3?0:-d*.5+.17
 const posts1971=batch(kit.geo('box',0),m,Math.max(1,POPUP_SLOTS.length*7))
 posts1971.userData.wallSign197=true;posts1971.name='기획전 · 측면과 뒷기둥'
 for(const s of POPUP_SLOTS){
  const [w,d]=sizes[s.t],fr=w*.60,r=fr*.5-.04,v=back1971(s,d)
  const z=[0,.846,.997,1.489,1.492][s.t]
  for(const q of [-1,1])stamp(posts1971,s,q*r,v,z,.029,.033,2.45-z,'#281908')
  stamp(posts1971,s,0,v,2.45,fr,.04,.4,black)
  // A small horizontal tie meets the terminal plate from the rear post.
  for(const z of [1.526,2.107])stamp(posts1971,s,(r+w*.5-.018)/2,v,z,w*.5-.018-r,.020,.030,'#281908')
  stamp(posts1971,s,w*.5-.018,side1971(s,d),1.25,.031,.30,.9,black)
 }
 flush(posts1971)
 function labels(week){
  g.clearRect(0,0,1024,512)
  const iSide=[0,0]
  for(const [i,s] of POPUP_SLOTS.entries()){
   const col=i%4*256,row=Math.floor(i/4)*256
   const side=sets[0][0]!==sets[1][0]&&s.s==='E'?1:0
   const z=sets[side],name=s.set=z[((iSide[side]++)+week)%z.length]
   s.rows=/주얼리|향수|시계|향초|전통주|마카롱/.test(name)?2:1
   s.n=/마카롱|블록|우산|신간|시계|주얼리|향수/.test(name)?6:4
   s.code=z.indexOf(name)+2*f+week
   // Independent regions in the existing atlas, including a vertical end-cap.
   function edged1971(x,y,W,H,color,line){
    g.fillStyle=color;g.fillRect(x-1,y-1,W+2,H+2)
    g.strokeStyle=line;g.lineWidth=1.9;g.strokeRect(x+2.5,y+2.5,W-5,H-5)
   }
   edged1971(col+3,row+4,204,120,black,'#bc985a')
   ink1971(g,name,col+105,row+64,60,189,cream,'front')
   edged1971(col+211,row+4,40,120,black,'#bc985a')
   const glyphs=Array.from(name.replace(/\s/g,'')),pitch=Math.min(24,102/glyphs.length)
   for(const [j,letter]of glyphs.entries())ink1971(g,letter,col+231,row+64+(j-(glyphs.length-1)*.5)*pitch,pitch*.752,29,cream,'side')
   edged1971(col+3,row+134,246,110,'#ecd4a4','#a7824c')
   ink1971(g,name,col+126,row+189,66,227,'#463225','floor')
  }
  g.fillStyle='#FFFFFF';g.fillRect(0,0,6,6)
  paper.needsUpdate=true
 }
 function refresh(p,mask){
  cube.count=round.count=0
  const P=[],K=[],U=[],WX=[],WK=[],WU=[]
  let storefront=false
  function face(s,fn,x,y,w,d,c){
   const pts=storefront?WX:P,colors=storefront?WK:K,maps=storefront?WU:U
   for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const v=fn(a,b);pts.push(v.x,v.y,v.z);colors.push(...kcol.set(c).toArray())
    maps.push((x+w*a)/1024,1-(y+d*(1-b))/512)
   }
  }
  for(const s of slots){
   let [w,d]=sizes[s.t]
   face(s,(a,b)=>position(s,(a-.5)*(w+.02),(b-.5)*(d+.024),.012),2,2,1,1,'#68594B')
   if(f===2&&!s.t)for(let k of [-1,1])face(s,(a,b)=>position(s,k*.305+(a-.5)*.006,(b-.5)*.411,.4507),2,2,1,1,'#885834')
   if(s.t===4)for(const k of [-1,1])for(const j of [-1,1]){
    Q.setFromAxisAngle(Y,s.a).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI/2))
    mat.compose(position(s,k*.599,j*.25-.024,.068),Q,scale.set(.135,.048,.135))
    round.setMatrixAt(round.count,mat);round.setColorAt(round.count++,kcol.set(black))
   }
  }
  for(const [i,s]of POPUP_SLOTS.entries()){
   const t=s.t,[w,d]=sizes[t],Y=t===2?.645:t===4?1.001:.851,B=i%4*256,R=Math.floor(i/4)*256
   const item=s.set
   const fr=w*.60,back=back1971(s,d),aux=side1971(s,d)
   face(s,(a,b)=>position(s,(.5-a)*fr,d*.5+.291+(.5-b)*.30,.031),B+3,R+134,246,110,'#ffffff')
   storefront=true
   for(const sign of [1,-1])
    face(s,(a,b)=>position(s,sign*(.5-a)*fr,back+sign*.0215,2.45+b*.40),B+3,R+4,204,120,'#ffffff')
   for(const sign of [1,-1])face(s,(a,b)=>position(s,w*.5-.018+sign*.017,aux+sign*(a-.5)*.30,1.25+b*.90),B+211,R+4,40,120,'#ffffff')
   storefront=false
   const unit=(w-.14)/s.n
   for(let k=0;k<s.n;k++)for(let j=0;j<(t===3?2:s.rows);j++){
    const x=unit*(k-(s.n-1)/2),y=t===3?(j-.5)*.61:s.rows===2?(j-.5)*.251:.074
    const c=pal[(s.code+k+3*j)%pal.length],r=Math.min(.207,unit*.84)
    const box=(z,u,v,q,l,a=0)=>stamp(cube,s,x,y,Y+z,u,v,q,l,a)
    const cyl=(z,u,v,q,l)=>stamp(round,s,x,y,Y+z,u,v,q,l)
    if(/모자/.test(item)){
      cyl(.002,r,r,.026,c);cyl(.026,r*.74,r*.74,.063,c)
      cyl(.031,r*.775,r*.775,.019,k%2?wood:cream)
      stamp(cube,s,x,y+.079,Y+.011,r*.76,.074,.017,c)
    }else if(/향수|향초|전통주|캠핑|우산/.test(item)){
      cyl(.002,.108,.108,.156,c);cyl(.158,.058,.058,.04,metal);cyl(.052,.111,.111,.071,cream)
    }else if(/주얼리|시계|카메라/.test(item)){
      box(.002,r,.175,.057,black);cyl(.061,.099,.099,.029,k%2?metal:cream);cyl(.09,.071,.071,.009,black)
    }else if(/베이커리|마카롱|그릇/.test(item)){
      cyl(0,r,r,.021,cream);cyl(.02,r*.78,r*.78,.04,c);cyl(.06,r*.75,r*.75,.015,cream);cyl(.075,r*.79,r*.79,.034,c)
    }else if(/슈즈|러닝화|스니커즈/.test(item)){
      box(0,r,.118,.029,cream,-.21);box(.029,r*.92,.114,.052,c,-.21)
      stamp(cube,s,x-r*.204,y-.012,Y+.078,r*.47,.119,.046,c,-.21)
    }else if(/백|파우치|가전/.test(item)){
      box(0,r,.12,.169,c)
      for(const u of [-1,1])stamp(cube,s,x+u*r*.25,y,Y+.169,.014,.021,.069,wood)
      box(.234,r*.55,.023,.017,wood)
    }else{
      const a=/데님|홈웨어|베개|타이|스카프|신간/.test(item)
      box(0,r,.196,a?.054:.144,c);box(a?.054:.144,r*1.022,.198,.021,cream)
      box(a?.075:.165,r*.993,.189,a?.04:.027,k%2?c:metal)
    }
   }
  }
  flush(cube);flush(round)
  if(art){art.removeFromParent();art.geometry.dispose()}
  let geo=new T.BufferGeometry()
  for(const [k,v,n]of [['position',P,3],['color',K,3],['uv',U,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n))
  art=add(new T.Mesh(geo,prints))
  if(weeklyWall197)weeklyWall197.geometry.dispose()
  const fronts=new T.BufferGeometry()
  for(const [k,v,n] of [['position',WX,3],['color',WK,3],['uv',WU,2]])fronts.setAttribute(k,new T.Float32BufferAttribute(v,n))
  if(weeklyWall197)weeklyWall197.geometry=fronts;else weeklyWall197=add(new T.Mesh(fronts,prints))
  weeklyWall197.userData.wallSign197=true;weeklyWall197.name='기획전 · 정면과 옆면'
  art.name='기획전 · 바닥 상감 '+POPUP_SLOTS.length

 }
 const state=C.pop195={POPUP_SLOTS,BENCH_SLOTS,sets,update,week:0,navBlocks:nav,day:null}
 info.popup195={kiosks:POPUP_SLOTS.length,benches:BENCH_SLOTS.length,seats:BENCH_SLOTS.length*3}
 state.setDay=n=>{state.day=n;selected='';update(last);if(typeof dirty!=='undefined')dirty=true}
 let last=[300,h,-15,0,.4,88]
 function update(p){
  last=p
  const d=state.day??Number(typeof window.SIM?.day==='function'?window.SIM.day():window.SIM?.day??Math.floor((window.SIM?.now?.()||0)/1440))
  const week=Math.max(0,Math.floor(d/14))
  const near=POPUP_SLOTS.map(()=>true) // 19.7 · persistent instanced stock
  const key=near.map(Number).join('.')+'/'+week
  if(key===selected)return
  selected=key;state.week=week
  if(cycle!==week){labels(week);cycle=week}
  refresh(p,near)
 }
 state.dispose=()=>{group.removeFromParent();group.children.forEach(o=>{if(o.isInstancedMesh)o.dispose();else o.geometry.dispose()});for(const a of [pc,m,prints,paper,kit,...itr])a.dispose()}
 update(last)
}


// 매장 입구 유도등(2~10층 한 모양). 전에는 문틀을 앞뒤로 뚫고 위로 솟아, 복도에서 보면 간판 글씨 뒤로 초록 판이 겹쳤음.
// 문틀 안쪽 면에 얇게 붙이고 초록 그림은 매장 안(나가는 쪽)에만. 뒤·옆·위·아래는 문틀 색. 문 자료에 매장 문이 없으면 false(다른 문은 전과 같음).
window.shopExit26=(floor,q,{place,F,face,point})=>{
 const data=sectionFloors12[floor-1],doors=Array.isArray(data.doors)?data.doors:sectionFloors12[data.doors].doors
 const at=q.box?[[q.box[0],q.box[1]],[q.box[2],q.box[3]]]:q.poly,X=at.reduce((s,p)=>s+p[0],0)/at.length,Y=at.reduce((s,p)=>s+p[1],0)/at.length
 const door=doors.find(d=>(d[4]==='open'||d[4]==='slide')&&/^\d+F-\d+$/.test(d[5])&&Math.hypot(d[0]-260-X,18-d[1]-Y)<.12)
 if(!door)return false
 // 미닫이는 문틀이 낮고(2.31 m) 안쪽에 레일이 있어 그만큼 내리고 앞으로
 const slide=door[4]==='slide',z=slide?2.19:2.355,v0=slide?.097:.089,v=v0+.036,u=.3,h=.085
 const green='#087547',ivory='#F4F1EA',rim='#8C6A43'
 place(door[0]-260,18-door[1],door[2])   // +v = 매장 안쪽
 F(0,v,z,2*u,2*h,green)
 F(0,v+.001,z,.143,.165,ivory,0,42)
 F(.002,v+.002,z+.046,.035,.031,green,0,42)
 F(-.008,v+.002,z+.006,.042,.045,green,0,42)
 for(const l of [-1,1]){
  face([point(.007*l,v+.003,z),point(.062*l,v+.003,z-.056),point(.03*l,v+.003,z-.062)],green,24)
  F(l*.157,v+.002,z,.085,.022,ivory,0,48)
  face([point(l*.187,v+.003,z-.052),point(l*.246,v+.003,z),point(l*.187,v+.003,z+.052)],ivory,44)
  face([point(l*u,v0,z-h),point(l*u,v,z-h),point(l*u,v,z+h),point(l*u,v0,z+h)],rim,22)
  face([point(-u,v0,z+l*h),point(u,v0,z+l*h),point(u,v,z+l*h),point(-u,v,z+l*h)],rim,22)
 }
 F(0,v0,z,2*u,2*h,rim,Math.PI)
 return true
}

// B24 · 계단 손잡이(광수 12/19 18:36 "법대로 다", 장애인등편의법 시행규칙 별표1 "계단의 양측면"):
// 트인 쪽(가운데 틈) = 난간(살·중간대) + 나무 손잡이, 벽 쪽 = 벽에 붙인 가는 손잡이(난간 없음).
// 양쪽 모두 시작~층계참~끝 끊김 없는 한 줄, 끝은 수평 0.3 m 뻗고 마감(위로 솟음·갈고리 0).
// seg(X,Z,y,U,V,Y,r,col): 세계 X/Z, 이 층 기준 높이. 반환값 = 검사 수(window.rail24QA).
function rails24(P,seg,overhead){return window.Stair1910.rails(P,seg,overhead)}

// B24 · 유리 난간·칸막이는 투명(광수 12/19 19:20 "왜 자꾸 하늘색이야, 투명이 아니고"):
// 옛 ESC·보이드 유리(#92BDCA 0.33 — 진한 하늘색)를 살짝 푸른 끼 투명(0.16)으로 바꾸고, 대신 위·아래 얇은 테로 유리인 걸 보이게.
function glassGuard24(){
 const L=typeof lifts18!=='undefined'?lifts18:null
 if(!L||!L.guard||L.guard.__b24)return
 const old=L.guard
 L.guard=function(C,path,h,H=1.14){
  const m=old(C,path,h,H)
  if(m&&m.material&&!(C.ground199||C.mode==='gate')){
   m.material=C.glass('#E4EBE6',.12)
   // 테두리: 위 0.04 m 손스침, 아래 0.03 m 바닥 테(같은 선)
   // 띠 모양·높이·색은 밖의 중정 난간과 한 함수(building.js COURT26_OPEN). 속이 찬 띠: 두께 없는 세로 띠는 위에서 보면 1점도 안 돼 바닥에 검은 점선으로 보였음(광수 12/25 '점선')
   const T=C.THREE,O=window.COURT26_OPEN
   for(const [y,t,c,w] of O.bars(h,H)){
    const p=O.band(path,y,t,w);if(!p.length)continue
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
    const e=new T.Mesh(g,C.mtl?C.mtl(c):new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));e.userData.stair18=true;e.name='유리 난간 테';C.add(e)}
  }
  return m
 }
 L.guard.__b24=true
}
// 12/25 광수 "안이랑 바깥이랑 오차 없이": 층 자료는 바깥·중정 곡선을 성긴 점으로 적어, 두 점 사이가 밖의 벽보다 최대 3 cm 안(중정은 밖)으로 들어갔음.
// 곡선에 닿은 두 점(4 cm 안) 사이에 밖 모형과 똑같은 곡선 점(JYP_DATA)을 끼워 안팎을 한 선으로 만듦. 자료 파일은 그대로, 층을 만들 때 한 번만.
const fitLine26=(()=>{
 const {hypot,abs,min,max}=Math
 let rings,stops=[] // stops = 중정 쪽이 열리고 닫히는 점(8·9·10층): 안팎 난간·벽이 같은 점에서 바뀌게
 const make=P=>{let s=0;const G=P.map(([x,y],i)=>{const [u,v]=P[(i+1)%P.length],l=hypot(u-x,v-y),g={x,y,u,v,l,s};s+=l;return g}).filter(g=>g.l>1e-6)
  return {G,len:s,find(x,y){let e=1e9,k=0,q=null;for(const g of G){const t=max(0,min(1,((x-g.x)*(g.u-g.x)+(y-g.y)*(g.v-g.y))/g.l/g.l)),X=g.x+t*(g.u-g.x),Y=g.y+t*(g.v-g.y),d=hypot(x-X,y-Y);if(d<e){e=d;k=g.s+t*g.l;q=[X,Y]}}return {d:e,s:k,q}}}}
 const get=()=>rings??=[make(window.JYP_DATA.outer),make(window.JYP_DATA.inner)]
 function fit(line,closed=true,tol=.04){
  const out=[],n=line.length
  for(let i=0;i<n;i++){
   const a=line[i],b=line[(i+1)%n];if(!closed&&i===n-1){out.push(out.at(-1)?.fit??a);break}
   let done=false
   for(const R of get()){
    const p=R.find(a[0],a[1]),q=R.find(b[0],b[1]),l=hypot(b[0]-a[0],b[1]-a[1]);if(p.d>tol||q.d>tol||l<.02)continue
    let w=q.s-p.s;if(w>R.len/2)w-=R.len;if(w<-R.len/2)w+=R.len
    if(abs(w)>l*1.2+.02||abs(w)<.02)continue
    out.push([...p.q,...a.slice(2)])
    const mid=[...R.G,...stops.map(z=>{const e=R.find(z[0],z[1]);return e.d<.001?{x:z[0],y:z[1],s:e.s}:null}).filter(Boolean)].map(g=>{let t=(g.s-p.s)*Math.sign(w);t=(t%R.len+R.len)%R.len;return [t,g]}).filter(([t])=>t>.01&&t<abs(w)-.01).sort((u,v)=>u[0]-v[0])
    for(const [,g] of mid)out.push([g.x,g.y])
    if(!closed&&i===n-2)Object.defineProperty(out[out.length-1],'fit',{value:[...q.q,...b.slice(2)]})
    done=true;break
   }
   if(!done){const p=tol>.04&&hypot(b[0]-a[0],b[1]-a[1])<.02&&get().map(R=>R.find(a[0],a[1])).find(p=>p.d<=tol);out.push(p?[...p.q,...a.slice(2)]:a)}
  }
  return out
 }
 // 바깥 곡선까지 거리와 그 자리 지붕 높이
 // 바깥 곡선 (x,y)에서 둥근 처마(반지름 2.5 m)가 안으로 넘어가기 시작하는 높이. d = 안으로 들어온 거리
 // 지붕 높이: 가운데는 밖의 윗면 세모 그대로, 가장자리는 둥근 띠(바깥 반지름 2.5 m, 중정 1 m).
 // 전에는 바깥선 높이만 봐서, 중정 쪽 앞 끝의 벽이 실제 지붕(4 m 위)보다 훨씬 낮게 계단처럼 깎였음(12/25)
 // 밖의 처마는 4분원을 4칸(폰)·6칸으로 꺾어 그림 → 같은 꺾은선(4칸)을 써야 겉으로 안 나옴
 // 2 m 칸마다 가까운 선분만 추려 둠(층 열 때 1초 넘게 걸리던 셈을 줄임)
 const cells=new Map(),around=(P,x,y,R)=>{const X=Math.floor(x/2),Y=Math.floor(y/2),k=R*1e8+(X+500)*1e4+Y+500;let c=cells.get(k);if(c)return c
  const cx=X*2+1,cy=Y*2+1,all=P.map((a,i)=>{const b=P[(i+1)%P.length],u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v,t=l<1e-12?0:max(0,min(1,((cx-a[0])*u+(cy-a[1])*v)/l));return [a,b,hypot(cx-a[0]-t*u,cy-a[1]-t*v)]}),m=min(...all.map(q=>q[2]))+2.9
  cells.set(k,c=all.filter(q=>q[2]<=m));return c}
 const band=(P,x,y,R)=>{let e=1e9,h=0;for(const [a,b] of around(P,x,y,R)){const u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v;if(l<1e-12)continue;const t=max(0,min(1,((x-a[0])*u+(y-a[1])*v)/l)),d=hypot(x-a[0]-t*u,y-a[1]-t*v);if(d<e){e=d;h=a[2]+t*(b[2]-a[2])}}
  let z=R;for(let k=1;k<=4;k++){const A=(k-1)*Math.PI/8,B=k*Math.PI/8,a=R*(1-Math.cos(A)),b=R*(1-Math.cos(B));if(e<=b){z=R*(Math.sin(A)+(Math.sin(B)-Math.sin(A))*(e-a)/(b-a));break}}
  return {d:e,z:window.ANS17.up(h)-R+z}}
 fit.eave=(x,y)=>{const o=band(window.JYP_DATA.outer,x,y,2.5),n=band(window.JYP_DATA.inner,x,y,1)
  if(o.d<2.5&&n.d<1)return o.z<n.z?o:n
  if(o.d<2.5)return o;if(n.d<1)return n;const top=window.ANS_ROOF26(x,y);return top===null?(o.z>n.z?o:n):{d:min(o.d,n.d),z:top}}
 fit.outer=(x,y)=>{const P=window.JYP_DATA.outer,R=get()[0],p=R.find(x,y);let e=1e9,h=0;for(const q of P){const d=hypot(q[0]-x,q[1]-y);if(d<e){e=d;h=q[2]}}return {d:p.d,top:h}}
 // 곡선 위 가장 가까운 점(tol 안일 때만). court=true면 중정 곡선
 fit.snap=(x,y,court,tol=.055)=>{const p=get()[court?1:0].find(x,y);return p.d<=tol?p.q:[x,y]}
 // 겉벽·유리에 직각으로 닿는 칸막이벽: 휜 곡선이라 모서리가 겉면 밖으로 3~9 cm 나왔음 → 두 모서리가 모두 2 cm 안에 들도록 그 끝만 줄임
 const outBy=(R,x,y,inner)=>{let c=false;const G=R.G;for(const g of G)if((g.y>y)!==(g.v>y)&&x<(g.u-g.x)*(y-g.y)/(g.v-g.y)+g.x)c=!c;const d=R.find(x,y).d;return c===inner?d:-d}
 fit.out=(x,y)=>outBy(get()[0],x,y,false) // 바깥 곡선 밖으로 나온 거리(안이면 음수)
 fit.trim=(x,y,a,len,depth,court)=>{
  const c=Math.cos(a),s=Math.sin(a),e=[len/2,len/2],w=depth/2+.002,R=get(),thin=[0,0] // thin = 곡선과 거의 나란한 벽: 길이 대신 겉쪽 두께를 깎음
  for(const [k,sign] of [[0,-1],[1,1]])for(const [r,inner] of court?[[R[0],false],[R[1],true]]:[[R[0],false]]){
   const out=u=>max(...[-w,w].map(v=>outBy(r,x+c*u*sign-s*v,y+s*u*sign+c*v,inner)))
   for(let n=0;n<4;n++){
    const o=out(e[k]);if(o<=-.0195||o>.35)break
    const slope=(o-out(e[k]-.05))/.05
    if(slope<.4){
     const side=outBy(r,x+c*e[k]*sign-s*w,y+s*e[k]*sign+c*w,inner)>=o-1e-6?1:0
     if(o>.004)thin[side]=max(thin[side],min(depth-.05,o+.008))
     const rest=o+.008-(depth-.05);if(rest>0)e[k]-=min(.4,rest/max(slope,.1)) // 다 깎아도 남으면 그만큼 끝을 줄임
     break
    }
    e[k]-=min(.4,(o+.02)/slope)
   }
  }
  const L=e[0]+e[1],m=(e[1]-e[0])/2
  if(L<=.02)return [x,y,len,depth]
  const v=(thin[0]-thin[1])/2 // 1 = +v 쪽을 깎음
  return [x+c*m-s*v,y+s*m+c*v,L,max(.05,depth-thin[0]-thin[1])]
 }
 fit.floor=data=>{if(data.fit26)return;data.fit26=true
  const O=window.COURT26_OPEN,r=O?.rows.find(r=>abs(r.lo-data.h)<.01&&r.f<14);stops=r?O.spans(r.f).flatMap(q=>[q[0],q.at(-1)]):[]
  if(data.plate)data.plate=data.plate.map(p=>fit(p,true,.055)) // 15층은 옆 유리 앞에서 바닥만 5 cm 물러나 있었음
  if(data.solids)data.solids=data.solids.map(rs=>rs.map(p=>fit(p)))
  stops=[]}
 return fit
})()
window.fitLine26=fitLine26
function section12(C,level){
 glassGuard24()
 const f=parseInt(level,10),data=sectionFloors12[f-1]
 if(data&&level===f+'F')fitLine26.floor(data)
 if(!data || level!==f+'F')return
 COURT26.fit(f,data)
 if(f===15&&data.office26)return window.Office26(C,data,{lifts18,rails24,wc13})
 const {h,rise}=data,first=f===1,upper=f>7
 const cut18=first?5.59:rise-.25,wallTop18=Math.min(3.6,cut18)
 const vip17=f===17&&data.vip17
 const get=k=>vip17&&k==='doors'?data.doors.filter(d=>d[5]==='core'):Array.isArray(data[k])?data[k]:sectionFloors12[data[k]][k]
 const zones=get('zones'),cores=get('cores'),edges=get('edges').map(q=>{
  // Keep the lift-side face at z=21.10. The landing side stops 10 mm before the jamb.
  if(first&&Math.abs(Math.abs(q[0]-300)-6.7)<.0001&&Math.abs(q[1]-21.2)<.0001&&Math.abs(q[3]-3.5)<.0001)return [q[0],21.17,q[2],q[3],.14,...q.slice(5)]
  // Both park-side exits now meet the lower landing, before the first tread.
  if(!first||Math.abs(Math.abs(q[0]-300)-8.45)>.0001||Math.abs(q[2]+Math.PI/2)>.001)return q
  const [x,z,a,len,...etc]=q
  if(Math.abs(z-21.35)<.001)return [x,19.725,a,3.05,...etc]
  if(Math.abs(z-26.15)<.001)return [x,24.525,a,3.75,...etc]
  return q
 }),doors=get('doors').map(q=>first&&q[4]==='fire'&&Math.abs(Math.abs(q[0]-300)-8.45)<.001&&Math.abs(q[1]-25.2)<.001?[q[0],21.95,...q.slice(2)]:q)
 const stairTowers1910=window.Stair1910.retail(level,cores)
 const P=window.JYP_DATA,F=window.FACADE_JSON
 const outside=P.outer.map(([x,y])=>[x,y]),court=first?[...PLAN.boundary.slice(0,81),[60,58],[22.5,58],[22.5,62],[20,62]]:COURT26.line(f)
 const {cos,sin,PI,atan2,hypot,abs,min,max,round,ceil,floor}=Math
 const void24=(x,y,a,L)=>{
  if(!data.a20||!data.voids?.length)return false
  const ends=[[x-cos(a)*L/2,y-sin(a)*L/2],[x+cos(a)*L/2,y+sin(a)*L/2],[x,y]]
  const near=(px,py,p)=>p.some((q,i)=>{const r=p[(i+1)%p.length],dx=r[0]-q[0],dy=r[1]-q[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-q[0])*dx+(py-q[1])*dy)/l)):0;return Math.hypot(px-q[0]-t*dx,py-q[1]-t*dy)<.13})
  return data.voids.some(([p])=>ends.every(([u,v])=>near(u,v,p)))
 }
 const a90=PI/2,limestone='#D8CBB4',walnut='#5A3B26',cream='#F4F1EA',gold='#B89B6A',bronze='#8C6A43',dark='#3A3633',cap='#3A2F25',jade='#2F4A3A',rose='#D99AA0',wine='#5B1F2B',plum='#4A2A3C',brick='#B8613E',chrome='#C9CCCF',charcoal='#1E1C1B',navy='#1F2A44',sage='#7D8B45',oak='#C9A577',white='#EDE8E0',copper='#8A4B2A'
 const guide=[null,navy,bronze,walnut,brick,jade,rose,plum][f]
 const info=C.section12={level,name:data.name,height:h,cut:h+cut18,columns:0,wallCaps:0,escalators:0,cars:0,shops:0,fixtures:0,downlights:0,linear:0,pendants:0}
 C.layer('slice')
 // Give cladding, cap and glass uprights the same normal as the parent wall.
 // Tag before pack11 merges these parts into independent material batches.
 // 2~7층 방 안쪽 벽에는 방마다 마감면(흰 벽·색 벽)이 따로 서 있고 늘 제 높이다. 벽만 1.2 m로 낮아지면 윗단 없는 종이벽처럼 보였음(12/25 눈검사)
 // → 마감면이 보이는 쪽에서는 벽도 제 높이: 한쪽만 마감이면 그 방을 기준으로 낮추고(방 밖에서 볼 때만 낮아짐), 양쪽 다 마감이면 낮추지 않음.
 const coated26=f>=2&&f<=7?(q=>Array.isArray(q)?q.filter(r=>r[1]!=='outdoor').map(r=>[r[2]]):Object.values(q||{}).flatMap(r=>r.rings))(data['unit'+f]?.rooms)
  .map(p=>({p,l:min(...p[0].map(q=>q[0])),r:max(...p[0].map(q=>q[0])),b:min(...p[0].map(q=>q[1])),t:max(...p[0].map(q=>q[1]))})):[]
 function sides26(x,y,a,len){
  const out=[]
  for(const v of [.21,-.21])for(const u of [0,-.3*len,.3*len]){
   const [X,Y]=at(x,y,a,u,v)
   if(coated26.some(q=>X>q.l&&X<q.r&&Y>q.b&&Y<q.t&&fits(X,Y,q.p))){out.push([X,Y]);break}
  }
  return out
 }
 const north41=globalThis.ANS_FIX41!==false&&(f===11||f===16)
  ?cores.filter(([k,,,ring])=>['ev','stair','vest','shaft'].includes(k)&&ring.some(p=>p[1]>65))
   .map(([,,,ring])=>bounds(ring)):[]
 const coreWall41=(x,y)=>north41.some(([l,b,r,t])=>x>=l-.18&&x<=r+.18&&y>=b-.18&&y<=t+.18)
 // Six long returns at the north toilets and gallery café fall outside the shaft boxes.
 const returns42=f===11?[29.3,67.6]:[9,12.4,67.6,71]
 function markWall18(x,y,a,outer=false,len=0){
  const group=C.groups.slice,start=group.children.length,tag={x,y,a,outer}
  const side42=north41.length&&!outer&&len>6&&y>68&&y<73&&abs(cos(a))<.001&&returns42.some(u=>abs(x-u)<.075)
  if(coreWall41(x,y)||side42)tag.north41=true
  if(!outer){
   // Two sides may have rooms. Pick the smaller as in the parking model.
   const samples=[at(x,y,a,0,.21),at(x,y,a,0,-.21)]
   for(const {p,box:[l,b,r,t]} of cells18){
    if(x<l-.22||x>r+.22||y<b-.22||y>t+.22)continue
    if(!samples.some(([u,v])=>fits(u,v,p)))continue
    tag.cx=(l+r)/2;tag.cy=(b+t)/2;break
   }
   const coat=len>.3&&coated26.length?sides26(x,y,a,len):[]
   if(coat.length===1){[tag.cx,tag.cy]=coat[0]}else if(coat.length===2)tag.still26=true
  }
  return ()=>{for(let i=start;i<group.children.length;i++)group.children[i].userData.wall18=tag}
 }
 const box=(x,y,z,w,d,t,c,a=0)=>C.box(x,y,h+z,w,d,t,c,a)
 const cyl=(x,y,z,r,t,c,n=10,r2=r)=>C.cyl(x,y,h+z,r,t,c,n,r2)
 const panel=(x,y,z,w,d,c,a=0)=>{const m=C.plane(x,y,h+z,w,d,'U',C.mtl(c));m.rotation.z=a;return m}
 const lit=C.glow('#FFC98A',1),glass=first?C.glass('#F4F3EE',.085):C.glass('#DCE6E8',.22)
 const at=(x,y,a,l=0,v=0)=>[x+l*cos(a)-v*sin(a),y+l*sin(a)+v*cos(a)]
 const line=(p,q,w,z,t,c)=>{
  let l=hypot(q[0]-p[0],q[1]-p[1]);if(l<.001)return
  const a=atan2(q[1]-p[1],q[0]-p[0]),x=(p[0]+q[0])/2,y=(p[1]+q[1])/2
  return t?box(x,y,z,l,w,t,c,a):panel(x,y,z,l,w,c,a)
 }
 function bounds(p){let x=Infinity,y=x,u=-x,v=-x;for(let [X,Y] of p){x=min(x,X);y=min(y,Y);u=max(u,X);v=max(v,Y)}return [x,y,u,v]}
 function pip(x,y,p){
  let on=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const A=p[i],B=p[j],b=A[1],v=B[1]
   if((b>y)!==(v>y)&&x<(B[0]-A[0])*(y-b)/(v-b)+A[0])on=!on
  }
  return on
 }
 function fits(x,y,rings){return pip(x,y,rings[0])&&!rings.slice(1).some(p=>pip(x,y,p))}
 const cells18=[...zones.filter(([k])=>k!=='void'&&k!=='hall').map(([,,p])=>p),
  ...cores.filter(([k])=>k!=='hall').map(([,,,p])=>[p])].map(p=>{
   const box=bounds(p[0]),[l,b,r,t]=box;return {p,box,area:(r-l)*(t-b)}
  }).sort((a,b)=>a.area-b.area)
 const ring=(x,y)=>upper?data.plate.some(p=>pip(x,y,p)):pip(x,y,outside)&&!pip(x,y,court)
 if(upper)Object.assign(info,{panels:0,displayBars:0,bridges:data.bridges.length,plateCount:data.plate.length})
 const width=first||f>=13?2048:1024,scale=width/96
 const canvas=document.createElement('canvas');canvas.width=canvas.height=width
 const g=canvas.getContext('2d',{willReadFrequently:true})
 g.setTransform(scale,0,0,scale,8*scale,14*scale)
 g.fillStyle=f>=4?'#DCD3C4':'#ECE8E1';g.fillRect(-8,-14,96,96)
 function field(x,y,w,d,a=0,power=.17,shade=false,tint=null){
  if(f>=13&&!shade)power*=.46
  g.save();g.translate(x,y);g.rotate(a);g.scale(w/2,d/2)
  let gradient=g.createRadialGradient(0,0,0,0,0,1)
  const rgb=shade?'36,21,12':tint?tint:f===7?'255,201,138':'255,222,168'
  for(const [t,k]of [[0,1],[.43,.61],[.78,.14],[1,0]])gradient.addColorStop(t,'rgba('+rgb+','+(power*k)+')')
  g.globalCompositeOperation=shade?'source-over':'lighter';g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore()
 }
 function tint(rings,fill,stroke){
  g.beginPath();for(let p of rings){g.moveTo(...p[0]);for(let q of p.slice(1))g.lineTo(...q);g.closePath()}
  g.fillStyle=fill;g.fill('evenodd')
  if(stroke){g.strokeStyle=stroke;g.lineWidth=.075;g.stroke()}
 }
 function stamp(x,y,w,d,a,c){
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d);g.restore()
 }
 const bayColors=['#D8CBB4','#DCD3C4','#CFC2AA','#EDE6DA','#D8D0C4','#D9D0C2']
 for(let [i,[type,name,polys]] of zones.entries()){
  const base=f===2&&data.a20&&['jew','lux','service'].includes(type)?'#ECE8E1':upper&&type==='culture'?f===11?'#574B49':name.includes('문화홀')?'#946441':'#D0C6AE':
   upper&&type==='lobby'?'#A78155':f===15?'#ADAFB0':f===14&&type==='staff'?'#A6ABA5':
   ['dock','staff','store'].includes(type)?'#9FA19E':type==='outdoor'?'#8A6A4C':type==='fnb'?i%2?'#B08A5C':'#C9A577':bayColors[(i+f)%6]
  const l1={'화장품 1':'#EADFD8','화장품 2':'#D8D2CA','화장품 3':'#DED9CF','고객센터·물품보관':'#E3DDD1','유모차·휠체어 대여':'#E3DDD1','정문 로비(동)·컨시어지':'#DED4C4'}
  if(!first)tint(polys,data.retail20?.find(s=>s.id===data.zoneIDs[i])?.style[2]||(first&&l1[name.replace(/-\d+$/,'')])||base,type==='shop'||type==='cos'||type==='lux'?gold:null)
 }
 if(!first)for(const [key,core,name,p] of cores)tint([p],key==='ev'?'#6E5B4A':key==='stair'?dark:key==='wc'?'#EDE6DA':'#C8BBA3')
 g.lineWidth=.027;g.strokeStyle='rgba(74,48,32,.22)';g.beginPath()
 for(let i=-10;i<67;i++){let l=i*1.2;g.moveTo(l,-12);g.lineTo(l,79);g.moveTo(4,l);g.lineTo(76,l)}g.stroke()
 // R19.9 • each inlay shares the plan polygon and uses its own joint module.
 let rough199
 const hall41=globalThis.ANS_FIX41!==false&&f>=2&&f<=4
 if(hall41){
  // 1층과 같은 바닥 마감 분리. 매장, 계단, 코어 위치는 도면에서 뺀다.
  const rc=document.createElement('canvas');rc.width=rc.height=384
  const a=rc.getContext('2d')
  a.fillStyle='#fff';a.fillRect(0,0,384,384);a.setTransform(4,0,0,4,32,56);a.fillStyle='#000'
  const keep=rings=>{
   a.beginPath()
   for(const ring of rings){a.moveTo(...ring[0]);for(const q of ring)a.lineTo(...q);a.closePath()}
   a.fill('evenodd')
  }
  for(const [type,,rings] of zones)if(!['hall','corr','corridor'].includes(type))keep(rings)
  for(const [type,,,ring] of cores)if(type!=='hall')keep([ring])
  rough199=new T.CanvasTexture(rc);rough199.flipY=false
 }
 if(first){
  const palette={
   B1:['#E8E3DA',1.2,1.2,.25],B3:['#E8DCC8',1.2,1.2,.25],B4:['#EFE9DE',1.2,1.2,.25],
   B5:['#EADFD8',.6,.6,.52],B6:['#D8D6D2',1.2,1.2,.25],B7:['#D8D2CA',.6,.6,.52],
   B8:['#DED9CF',.6,.6,.52],B9:['#D8D2CA',.6,.6,.52],B10:['#DED9CF',.6,.6,.52],
   B11:['#E3DDD1',1.2,1.2,.48],B12:['#EFE9DE',1.2,1.2,.25],B13:['#2A2B2E',1.2,1.2,.6],
   B14:['#3A3B3F',1.2,1.2,.54],B15:['#EFE9DE',1.2,1.2,.25],B16:['#EFE9DE',1.2,1.2,.25],
   B17:['#DCD6CB',.6,1.2,.44],B18:['#DCD6CB',.6,1.2,.44],B23:['#9FA19E',0,0,.72],B24:['#9FA19E',0,0,.72]
  }
  info.materials199=palette
  const rc=document.createElement('canvas');rc.width=rc.height=384
  const rg=rc.getContext('2d',{willReadFrequently:true});rg.fillStyle='#ffffff';rg.fillRect(0,0,384,384);rg.setTransform(4,0,0,4,32,56)
  for(const [i,[type,name,p]]of zones.entries()){
   const id=data.zones199[i],v=palette[id]; if(!v)continue
   const [color,dx,dy,rough]=v,[l,b,r,n]=bounds(p[0]),lux=['B3','B4','B6'].includes(id)
   g.save();tint(p,color,null);g.clip('evenodd')
   if(dx){g.beginPath();for(let x=l+dx;x<r;x+=dx){g.moveTo(x,b);g.lineTo(x,n)}
    for(let y=b+dy;y<n;y+=dy){g.moveTo(l,y);g.lineTo(r,y)}
    g.lineWidth=lux?.023:.019;g.strokeStyle=lux?'#AC966D':'rgba(83,73,61,.25)';g.stroke()}
   if(id==='B17'||id==='B18'){stamp(id==='B17'?l+.3:r-.3,b+3.55,.6,7.1,0,'#46423E')}
   if(lux||type==='popup'){
    g.beginPath();for(let q of p){g.moveTo(...q[0]);for(let x of q.slice(1))g.lineTo(...x);g.closePath()}
    g.lineWidth=type==='popup'?.20:.062;g.strokeStyle='#A88B5E';g.stroke()
   }
   g.restore()
   rg.beginPath();for(let q of p){rg.moveTo(...q[0]);for(let x of q.slice(1))rg.lineTo(...x);rg.closePath()}
   rg.fillStyle='rgb(0,'+Math.round(255*min(1,rough/.8))+',0)';rg.fill('evenodd')
  }
  for(const [key,core,name,p] of cores)if(key!=='esc')tint([p],key==='ev'?'#6E5B4A':key==='stair'?'#928777':key==='wc'?'#CFC8BC':key==='shaft'?'#7A7570':'#D6CEBF')
  rough199=new T.CanvasTexture(rc);rough199.flipY=false
 }


 // Survey coordinates in data come from
 // main/dept/*F.js, DEPT_BUILD, then the approved §3/§5 overrides.
 const high=f>=13
 // Retain the archived order for exit references while omitting the
 // four duplicate freight landings that opened into empty space.
 const outsideEV18=([X,Z,a,w,k])=>k==='ev'&&(f===13||f===15)&&(X<265||X>335)
 const countDoor={}
 for(let d of doors)if(!outsideEV18(d))countDoor[d[4]]=(countDoor[d[4]]||0)+1
 Object.assign(info,{doorCounts:countDoor,sumDoors:Object.values(countDoor).reduce((a,b)=>a+b,0),walls:edges.length,signSource:data.signSource})
 const hallFloor=['#E3D9C8','#C9C2B5','#C9C2B5','#E6DCCB','#E6DCCB'][f-13]
 const WALLS=['#F4F2EE','#F2F0EB','#F2F0EB','#EFE8DA','#EFE8DA'][f-13]
 // Keep the material assignments private to the storey. In particular the
 // champagne bronze of the lounge is deliberately different from R12's trim.
 if(high){
  const cache=new Map()
  C.lookup13=color=>{
   const hex=color.clone().convertLinearToSRGB().getHexString()
   if(cache.has(hex))return cache.get(hex)
   const result=data.finish[hex]||finishTable12[hex]||[.68,0,.22,0]
   cache.set(hex,result)
   return result
  }
 }
 function terrace13(){
  const floor={
   13:['#7C4029','#CBA27A','#CBA27A','#A4A6A8','#CBA27A','#CBA27A','#E3D9C8'],
   14:['#C4C1BA','#B9976E','#9C9A95','#9C9A95','#B9976E'],
   15:['#5F6166','#8A8C8E','#8A8C8E','#8A8C8E','#8A8C8E'],
   16:['#C9B392','#B5653F','#1E1E1F','#8D8A84'],
   17:['#5A3E2B','#3B3936']
  }[f]
  function stipple(x,y){return .5+.5*sin(x*471.9+cos(y*449.1)*134)}
  function tile(x,y,w,d,stepX,stepY,kind){
   const wood=kind==='wood',carpet=kind==='carpet',grout=kind==='stone'
   g.beginPath()
   for(let i=0;i<w/stepX;i++)for(let j=0;j<d/stepY;j++){
    let X=x+i*stepX,Y=y+j*stepY
    if(wood)X+=((j%3)-1)*stepX/3
    g.fillStyle='rgba(43,27,13,'+(stipple(i,j)*(wood?.139:.056)+.012)+')'
    g.fillRect(X,Y,stepX,stepY)
    if(grout||wood)g.rect(X,Y,stepX,stepY)
    if(carpet)for(let k=1;k<=4;k++)if((i+j)%2){
     g.moveTo(X+k*.1,Y);g.lineTo(X+k*.1,Y+.5)
    }else{
     g.moveTo(X,Y+k*.1);g.lineTo(X+.5,Y+k*.1)
    }
   }
   g.strokeStyle=wood?'rgba(43,26,16,.31)':carpet?'rgba(48,51,50,.2)':'rgba(83,78,63,.3)'
   g.lineWidth=carpet?.017:.012;g.stroke()
  }
  function pattern(p,t){
   const [x,y,u,v]=bounds(p[0])
   g.save();g.beginPath()
   for(let q of p){g.moveTo(...q[0]);for(let r of q.slice(1))g.lineTo(...r);g.closePath()}
   g.clip('evenodd')
   const w=u-x,d=v-y
   if(t==='hex'){
    const R=.11547
    g.beginPath()
    for(let i=-1;i<d/.2+1;i++)for(let j=-1;j<w/.1732+1;j++){
     const X=x+j*R*1.5,Y=y+i*.2+(j%2?.1:0)
     g.moveTo(X+R,Y)
     for(let k=1;k<4;k++)g.lineTo(X+R*cos(k*PI/3),Y+R*sin(k*PI/3))
    }
    g.lineWidth=.008;g.strokeStyle='#D9CBB3';g.stroke()
   }else if(t==='bone'){
    g.translate((x+u)/2,(y+v)/2);g.rotate(PI*.25)
    for(let i=-22;i<=22;i++)for(let j=-140;j<=140;j++){
     let X=i*.6+.09*j,Y=i*.6-.09*j
     if(abs(X)>12||abs(Y)>12)continue
     g.fillStyle='rgba(32,16,12,'+(stipple(i,j)*.24)+')';g.fillRect(X,Y,.599,.083)
     g.fillStyle='rgba(190,139,93,'+(stipple(j,i)*.16)+')';g.fillRect(X+.6,Y,.083,.599)
    }
   }else if(t==='NS'){
    g.translate(x,y);g.rotate(PI/2);tile(-2.2,-w,d+4.4,w,2.1,f===13?.12:.18,'wood')
   }else if(t==='WE')tile(x-2,y,w+4,d,1.8,.18,'wood')
   else if(t==='carpet')tile(x,y,w,d,.5,.5,t)
   else if(t==='cherry'){
    tile(x,y,w,d,1.2,1.2,'stone')
    g.fillStyle='#8E4B32'
    for(let i=0;i<w;i+=1.2)g.fillRect(x+i,y,.10,d)
   }else if(t==='stone')tile(x,y,w,d,1.2,.6,'stone')
   else if(t==='vinyl')tile(x,y,w,d,.45,.45,'vinyl')
   else if(typeof t==='number')tile(x,y,w,d,t,t,'stone')
   g.restore()
  }
  const tones={
   13:['NS','WE','WE',.3,'WE','WE','stone'],
   14:['vinyl','WE',null,null,'WE'],
   15:['carpet','carpet','carpet','carpet','carpet'],
   16:['NS','hex',null,.6],
   17:['bone',.8,null]
  }[f]
  g.fillStyle=hallFloor;g.fillRect(-8,-14,96,96)
  for(let p of data.plate)pattern([p],f===13?'cherry':f<=15?'vinyl':'stone')
  for(let [i,[type,name,p]] of zones.entries()){
   tint(p,floor[i]||'#6F6C64',null);pattern(p,tones[i])
  }
  const kitchen={14:[32,68.65,35,77.7],16:[32,69.3,37,74],17:[12.3,65.8,15.2,73.6]}[f]
  if(kitchen){
   const [x,y,u,v]=kitchen,p=data.ember195?.kitchen||[[[x,y],[u,y],[u,v],[x,v]]]
   tint(p,f===14?'#A7A9AB':f===17?'#9A9C9E':'#3A3A38');pattern(p,.2)
  }
  for(let [type,id,name,p]of cores){
   const cargo=name==='화물 홀'
   tint([p],cargo?'#8F9193':type==='wc'?'#CFC6B6':type==='shaft'?'#6F6C64':type==='stair'?'#C9C2B5':type==='ev'?'#494848':hallFloor)
   if(cargo&&f!==13){
    const [x,y,u,v]=bounds(p),cy=(y+v)/2
    for(let side of [-1,1])stamp((x+u)/2,cy+side*.94,u-x-.95,.06,0,'#D9B23A')
   }
  }
 }
 if(high&&!data.a20)terrace13()


 // Keep the stone slab open over the cinema, through the main passage and all three banks.
 // The 1F entrance notch meets the outer ring at the interpolated facade extremities.
 const arc=PLAN.arc
 const passageEdge=x=>{
  for(let j=0;j<outside.length;j++){
   let [a,b]=outside[j],[u,v]=outside[(j+1)%outside.length]
   if(b<0&&x>=a&&x<=u)return b+(v-b)*(x-a)/(u-a)
  }
  return -11.6
 }
 // R19.9 • south vestibule joins the continuous gallery. Cinema gets a dedicated cutout.
 const ringShape=first?[...outside.filter(([x,y])=>x<35||y>=0&&x<40),[35,passageEdge(35)],[35,-8],[45,-8],[45,passageEdge(45)],...outside.filter(([x,y])=>x>45||y>=0&&x>=40)]:outside
 const pts=loop=>loop.map(([x,y])=>new T.Vector2(x,y))
 const shape=new T.Shape(pts(ringShape))
 shape.holes.push(new T.Path(pts(court)))












 const esc=cores.filter(o=>o[0]==='esc'&&f<=11).map(lifts18.cut1910)
 const motion=C.lifts18=lifts18(T,level,C.scene)
 C.liftCars12=Object.assign(C.liftCars12||{},motion.cars)
 info.cars=motion.shafts.filter(s=>!s.cn).length
 info.passThrough=motion.shafts.filter(s=>!s.faces.length).length
 info.escalators=motion.lanes.length
 for(let [,,,p]of esc)shape.holes.push(new T.Path(pts(p)))
 const plates=upper?[...data.plate,...data.bridges.filter(b=>!northBridge195(f,b))].map(loop=>{
  const cut=new T.Shape(pts(loop))
  for(let [,,,p]of esc){
   const [x,y,u,v]=bounds(p)
   if(pip((x+u)/2,(y+v)/2,loop))cut.holes.push(new T.Path(pts(p)))
  }
  if(data.a20)for(const [p]of data.voids){
   const [x,y,u,v]=bounds(p)
   if(pip((x+u)/2,(y+v)/2,loop))cut.holes.push(new T.Path(pts(p)))
  }
  if(f===12)for(const [type,,[p]]of zones)if(type==='void'){
   // A narrow sill separates each two-storey opening from the facade.
   const [x,y,u,v]=bounds(p),cx=(x+u)/2,cy=(y+v)/2
   if(pip(cx,cy,loop))cut.holes.push(new T.Path(pts(p.map(([a,b])=>[cx+.947*(a-cx),cy+.947*(b-cy)]))))
  }
  return cut
 }):shape
 const geometry=new T.ShapeGeometry(plates),attr=geometry.attributes.position,uv=geometry.attributes.uv
 for(let i=0;i<attr.count;i++)uv.setXY(i,(attr.getX(i)+8)/96,(attr.getY(i)+14)/96)
 geometry.rotateX(-a90);geometry.translate(0,h+(upper?.008:0),0)
 // Shaft holes are cut after triangulation. Express bays skip landings,
 // never shafts. The cinema pair cuts across the curved court boundary.
 const bores18=motion.shafts.map(({bay:[x,z,u,v]})=>[x-260+.13,z-18+.13,u-260-.13,v-18-.13])



 for(const stair of stairTowers1910)for(const [X,Z,U,V] of stair.holes)bores18.push([X-260,Z-18,U-260,V-18])
 if(f===11||f===12){
  // 미술관은 본판과 연결판이 겹친다. 삼각분할 후 모든 판에 같은 구멍을 관통시킨다.
  const slots=f===11?esc.map(q=>q[3]):data.voids.map(q=>q[0])
  for(const p of slots){
   const [x,y,u,v]=bounds(p)
   bores18.push([x,-v,u,-y])
  }
 }
 lifts18.cut(T,geometry,bores18)
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;tex.encoding=T.sRGBEncoding;tex.anisotropy=2
 const floorMat=new T.MeshStandardMaterial({map:tex,roughness:high?[.5,.6,.93,.58,.54][f-13]:f<3?.25:.45,metalness:0,side:T.DoubleSide})
 // Allocate the cached pass next to its original, before trim and signs.
 // Coplanar escalator and lift pixels retain the original depth tie order.
 if(f===2)C.plate22=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{img:{value:null}},
  vertexShader:'void main(){gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));}',
  fragmentShader:'uniform highp sampler2D img;void main(){gl_FragColor=linearToOutputTexel(texelFetch(img,ivec2(gl_FragCoord.xy),0));}'
 })
 // The surface uses the direct textured material, outside coating12.
 // Compensate for hemispheric fill in linear colour before the local lamp pools.
 if(high)floorMat.color.setScalar(.397)
 else if(f>=7&&f<=12)floorMat.color.setScalar(.365) // 2026-12-22: 7~12층만 이 밝기 곱이 빠져 낮에 복도·매장·화장실·계단 앞방 바닥이 하얗게 날아갔음. 층 전체에 한 번만(새 층이 따로 얹는 바닥은 제 재질이라 안 겹침)
 else if(f>=2&&f<=6)floorMat.color.setRGB(.46,.455,.445) // Retail floor exposure like 1F
 else if(first){
  // Linear illumination compensation for the two directional fills, while
  // retaining the authored #ECE8E1 stone and satin commerce circulation map.
  floorMat.color.setRGB(.45,.44,.417)
  floorMat.roughness=.64;floorMat.envMapIntensity=.43
  floorMat.polygonOffset=true;floorMat.polygonOffsetUnits=1;floorMat.polygonOffsetFactor=0
 }
 if(hall41){
  floorMat.customProgramCacheKey=()=>'ANS41-hall'
  floorMat.addEventListener('dispose',()=>rough199.dispose())
 }
 floorMat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec2 q12 = vUv * 96.0;
  float g12 = fract(sin(dot(floor(q12 * 82.0),vec2(18.93,41.5)))*13838.57);
  float phase193=dot(q12,vec2(9.4,-11.3))+sin(q12.x*4.3+q12.y)*2.1; float v12 = abs(sin(phase193));
  float px193=max(length(dFdx(q12)),length(dFdy(q12))); g12=mix(g12,.5,smoothstep(.003,.013,px193)); float vein193=mix(smoothstep(.95,1.,v12),.139,smoothstep(.23,1.55,fwidth(phase193))); diffuseColor.rgb *= .976 + .046*g12 - .036*vein193;`)
  if(hall41){
   shader.uniforms.hall41={value:rough199}
   shader.fragmentShader='uniform sampler2D hall41;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float mask41=texture2D(hall41,vUv).r;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.80,.79,.77),mask41);
    roughnessFactor=mix(roughnessFactor,.64,mask41);
   `)
  }
  if(first){
   shader.uniforms.r199={value:rough199}
   shader.fragmentShader="uniform sampler2D r199;\n"+shader.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n float rFloor199=texture2D(r199,vUv).g; if(rFloor199<.99)roughnessFactor=rFloor199*.8;')
  }

 }
 const surf=C.add(new T.Mesh(geometry,floorMat),true);surf.name='AN’S '+level+' · 상업층 바닥·빛 지도';surf.receiveShadow=true
 // A closed stone edge has a separate solid cut material. The remaining facade below
 // the selected floor is supplied by the clipped exterior, so its display bays survive.
 function wall(x,y,a,len,depth,color=limestone,z0=0,outer=false){
  if(len<.004)return
  if(!outer&&len>.03)[x,y,len,depth]=fitLine26.trim(x,y,a,len,depth,f>7)
  const done=markWall18(x,y,a,outer,len),H=wallTop18
  const from195=C.groups.slice.children.length
  box(x,y,z0,len+.005,depth,H-z0-.046,color,a)
  // 매장 마감판은 벽에서 2 mm 앞. 윗면 덮개는 1 mm만 내밀어 낮췄을 때 마감판을 뚫지 않게 한다.
  box(x,y,H-.046,len+.007,depth+.002,.046,cap,a)
  if(first&&!outer&&z0===0&&len>1.21&&color==='#E2DACB'){
   let n=Math.floor(len/1.2)
   for(let j=0;j<n;j++)box(...at(x,y,a,(j-(n-1)*.5)*1.2),.045,.02,depth+.003,H-.092,'#A88B5E',a)
  }
  done()
  if(z0>=2.19)for(let i=from195;i<C.groups.slice.children.length;i++)C.groups.slice.children[i].userData.header195=true
  info.wallCaps++
 }
 const mullion20=[]
 function pane(x,y,a,len,rail=false){
  // The retail glazing resumes north of the 7F arch door jamb.
  if(f===7&&!rail&&abs(abs(x-40)-7.5)<.015&&abs(y-abs(sin(a))*len/2-61.69)<.02){
   const stop=65.56,end=y+abs(sin(a))*len/2
   if(end<=stop)return
   y=(end+stop)*.5;len=(end-stop)/abs(sin(a))
  }
  const high=rail?1.17:wallTop18,w=rail?.11:.12,done=markWall18(x,y,a)
  box(x,y,0,len,w,.13,bronze,a)
  box(x,y,.13,len,.025,high-.19,glass,a)
  box(x,y,high-.06,len,.072,.06,bronze,a)
  let count=max(1,round(len/2.4))
  if(data.a20&&!rail){
   // Survey segments include short arc subdivisions. Space supports by distance.
   const N=max(1,round(len/(f===2?2.7:1.36)))
   for(let i=0;i<=N;i++){
    const [u,v]=at(x,y,a,len*(i/N-.5))
    if(mullion20.some(([s,t])=>hypot(u-s,v-t)<(f===2?2.29:1.195)))continue
    if(doors.some(([X,Z,r,W])=>hypot(u+260-X,18-v-Z)<W/2+.22))continue
    mullion20.push([u,v]);box(u,v,.13,f===2?.013:.021,.043,high-.19,'#C1A77E',a)
   }
  }else for(let i=0;i<=count;i++)box(...at(x,y,a,len*(i/count-.5)),.13,.045,.079,high-.19,gold,a)
  if(!rail)done()
 }

 const soffit=[3,2.8,2.8,3.2,3.2][f-13]
 const bronze13='#B89B6A',graphite13='#343537',steel13='#B9BBBD',paper13='#F2F0EB',champ13='#9C7A4C'
 const down13=C.glow('#FFDAAB',.82),grid13=C.glow('#FFF7E5',.88)
 const inZone=(x,y)=>zones.findIndex(([type,name,p])=>fits(x,y,p))
 const lid=cb=>{C.layer('sliceLid');cb();C.layer('slice')}
 function skin(x,y,a,L,depth,side,z,t,color){
  if(t<.001)return
  C.plane(...at(x,y,a,0,side*depth),h+z+t/2,L,t,a+(side>0?PI:0),C.mtl(color))
 }
 function cladding(x,y,a,L,W,z0,t,outside=false){
  for(let s of [-1,1]){
   const [U,V]=at(x,y,a,0,s*(W*.5+.067)),k=inZone(U,V),code=f*10+k
   if(outside&&!ring(U,V))continue
   if(k<0&&cores.some(([kind,id,name,p])=>kind!=='hall'&&pip(U,V,p)))continue
   let depth=W*.5+.006
   const coat=(z,d,c)=>{
    const b=max(z0,z),e=min(z+d,z0+t)
    if(e>b)skin(x,y,a,L,depth,s,b,e-b,c)
    depth+=.004
   }
   if(k<0){
    const ship=cores.some(([type,id,n,p])=>n==='화물 홀'&&pip(U,V,p))
    if(ship)coat(.035,1.1,steel13)
    else if(f===13){
     coat(0,1.2,'#8E4B32');coat(1.18,.022,'#B89B6A')
    }else coat(.01,.1,f<16?'#8A8C8E':champ13)
    continue
   }
   if(zones[k][0]==='shaft')continue
   if(code===130){
    coat(0,4.1,'#8E4B32')
    const n=floor(L/.1)
    for(let j=0;j<n;j++)skin(...at(x,y,a,(j-(n-1)/2)*.10),a,.03,depth,s,z0,t,'#642E22')
   }else if(code===133){
    coat(0,3.25,'#F3F1EC')
    for(let m=.075;m<3;m+=.075)coat(m,.002,'#D8D5CF')
   }else if(code===140){
    coat(0,1.2,'#DCC7A3')
    for(let p=.6;p<L;p+=.6)if(z0===0)skin(...at(x,y,a,p-L/2),a,.006,depth,s,0,1.2,'#AB906D')
   }else if(code===141||code===144)coat(0,3.2,'#DAD4CA')
   else if(f===15&&k>0&&abs(sin(a))<.45)coat(0,3.1,['','#DCE3EA','#E8DFD3','#DDE6DA','#E6E1EA'][k])
   else if(code===160){coat(0,3.4,'#EDE6D6');coat(0,.9,'#3A3A38')}
   else if(code===161)coat(0,3.25,'#F1ECE2')
   else if(code===162){coat(0,3.25,'#2A2A2B');coat(1.1,.03,bronze13)}
   else if(code===163){
    coat(0,3.25,'#23314A')
    for(let j=.04;j<L;j+=.08)skin(...at(x,y,a,j-L/2),a,.04,depth,s,z0,t,'#D8C29C')
   }else if(code===170){
    coat(0,3.6,'#6B4A33')
    for(let j=.15;j<L;j+=.3)skin(...at(x,y,a,j-L/2),a,.008,depth,s,z0,t,champ13)
   }else if(code===171){
    coat(0,3.2,'#8A4B33');for(let j=.065;j<3.2;j+=.065)coat(j,.005,'#CDBFA8')
   }
   if(k>=0&&L>.3)coat(.012,.066,f<16?'#7B7F84':bronze13)
  }
 }
 function wall13(x,y,a,L,W,wet=false,facade=false){
  // R19.3 • Jamb clearance. The regular reveal adds 2 mm each end, cap 4.5.
  // Terminate under the 30 mm jamb rather than clipping either passage.
  if(f===17&&wet&&((abs(x-73.2)<.001&&y>62.6&&y<67.8)||
     (abs(y-65.6)<.001&&x>71&&x<73.2)))L-=.01
  if(!facade&&L>.03&&W>0)[x,y,L,W]=fitLine26.trim(x,y,a,L,W,true)
  const done=markWall18(x,y,a,facade),H=wallTop18
  let c=wet?'#E4DCCD':WALLS
  const shadow=abs(W)+.29
  stamp(x,y,L+.08,shadow+.14,a,'rgba(34,25,21,.085)')
  stamp(x,y,L+.05,shadow,a,'rgba(34,25,21,.136)')
  stamp(x,y,L+.03,shadow-.13,a,'rgba(34,25,21,.155)')
  box(x,y,0,L+.004,W,H-.012,c,a).userData.divider13=true
  box(x,y,H-.012,L+.009,W+.01,.012,wet?'#574E43':'#3A3633',a)
  cladding(x,y,a,L,W,0,H,facade)
  lid(()=>{
   box(x,y,H,L+.004,W,3.64-H,c,a)
   cladding(x,y,a,L,W,H,3.64-H,facade)
  })
  done()
  info.wallCaps++
 }
 // Merge room-return and core-return records sharing exactly one wall.
 // Only the drawing list changes. Door openings still use the CAD source.
 function wingEdges14(list){
  if(f<13||f>15)return list
  const axis=f===13?41.6:41.7,rest=[],spans=[]
  for(let e of list){
   const [X,Z,a,L,w]=e
   if(abs(Z+axis)<.0001&&abs(sin(a))<.0001&&(X<273||X>327)&&w>0){
    spans.push([X-L/2,X+L/2,w])
   }else rest.push(e)
  }
  const merged=[]
  for(let [l,r,d] of spans.sort((a,b)=>a[0]-b[0])){
   const prev=merged[merged.length-1]
   if(prev&&prev[2]===d&&l<=prev[1]+.002)prev[1]=max(prev[1],r)
   else merged.push([l,r,d])
  }
  return rest.concat(merged.map(([l,r,w])=>[(l+r)/2,-axis,PI,r-l,w]))
 }
 function wingWall14(x,y,a,L,W,wet){
  // Plane the actual oblique ends (including cap and cladding) flush with
  // the return face. Merely shortening each box would leave a wedge gap.
  const diagonal=f<=15&&abs(sin(a))>.22&&abs(sin(a))<.24&&y>59.6&&y<61.6&&(x<13||x>67)
  const tee=f===16&&abs(x-16.89)<.001&&abs(y-58.41)<.001
  if(!diagonal&&!tee){wall13(x,y,a,L,W,wet);return}
  const clip=18+(tee?39.938:f===13?41.652:41.802)
  const groups=['slice','sliceLid'].map(k=>[k,C.groups[k]?.children.length||0])
  wall13(x,y,a,L,W,wet)
  for(let [k,n] of groups)for(let m of C.groups[k].children.slice(n)){
   if(!m.geometry)continue
   m.geometry=m.geometry.clone()
   const pos=m.geometry.attributes.position,s=sin(m.rotation.y)*m.scale.x
   let live=false
   for(let i=0;i<pos.count;i++){
    const v=-m.position.z+pos.getX(i)*s-pos.getZ(i)*cos(m.rotation.y)*m.scale.z
    if(v<clip)pos.setX(i,pos.getX(i)+(clip-v)/s)
    else live=true
   }
   if(!live)m.parent.remove(m)
   else m.geometry.computeVertexNormals()
  }
 }
 // Only replace opaque linings coincident with an original, glazed
 // segment. Preserve the safety film and every return on the stepped floors.
 function hasGlass195(x,y){
  const p=P.outer
  for(let i=0;i<p.length;i++){
   const [u,v,r]=p[i],b=p[(i+1)%p.length],dx=b[0]-u,dy=b[1]-v
   const k=max(0,min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
   if(r+(b[2]-r)*k>=h+1&&hypot(x-u-dx*k,y-v-dy*k)<.282)return true
  }
  return false
 }
 function skyPane13(x,y,a,L,z0,z1){
  if((f===16||f===17)&&hasGlass195(x,y))return
  return C.plane(x,y,h+(z0+z1)/2,L+.008,z1-z0,a,C.glass()) // 하늘 그림을 바른 유리였음 → 맑은 유리 한 가지(광수 12/26)
 }
 function pitched14(x,y,a){
  return f===16?y<62.35&&abs(cos(a))>.2:f<16&&y<=62.15&&x>16.45&&x<63.55
 }
 // One mitered shell. Both the tread and upper return use the same rail of
 // vertices at the section cut. The 16F straight wings finish vertically
 // beside the backbar, then blend back into the inclined courtyard curve.
 function parapet14(spans,sign){
  if(!spans.length)return
  const path=[]
  for(const [i,[x,y,a,l]] of spans.entries()){
   const start=at(x,y,a,-l*.5),end=at(x,y,a,l*.5)
   path.push(start)
   if(f===16&&abs(sin(a))<.001&&l>10)path.push([x>40?63:17,y])
   else if(f<16&&l>3&&abs(cos(a))<.003)path.push(at(x,y,a,(x>40?-1:1)*(l*.5-2.8)))
   if(i===spans.length-1)path.push(end)
  }
  const N=path.length-1,dir=path.slice(1).map(([u,v],i)=>{
   let dx=u-path[i][0],dy=v-path[i][1],l=hypot(dx,dy)
   return [-sign*dy/l,sign*dx/l]
  })
  // Butt the fixed ends to the adjacent side glazing / 193 mm return wall.
  const stop=f===16?.13:.2265
  for(const [i,j] of [[0,1],[N,N-1]]){
   const p=path[i],q=path[j],k=stop/hypot(p[0]-q[0],p[1]-q[1])
   p[0]+=(q[0]-p[0])*k;p[1]+=(q[1]-p[1])*k
  }
  const joints=path.map(([x,y],i)=>{
   const [a,b]=dir[max(0,i-1)],[u,v]=dir[min(i,N-1)],m=1/(1+a*u+b*v)
   // Start pitching only past the two 16F corner tangents. Their shortest
   // edge is 155 mm, so a straight full-depth inset would fold back on itself.
   const factor=f===16?max(0,min(1,(y-58)/2.25)):1
   const tilt=i===0||i===N?0:Math.tan(.36)*factor
   return (z,s)=>{
    const d=(.13+z*tilt+s*.056*hypot(1,tilt))*m
    return [x+d*(a+u),h+z,-y-d*(b+v)]
   }
  })
  const run=(z0,z1)=>{
   const positions=[],quad=(A,B,D,E)=>positions.push(...A,...B,...D,...A,...D,...E)
   const sections=joints.map(p=>[p(z0,-1),p(z0,1),p(z1,1),p(z1,-1)])
   for(let i=0;i<N;i++){
    const a=sections[i],b=sections[i+1]
    for(let s=0;s<4;s++){
     let t=(s+1)%4
     quad(a[s],a[t],b[t],b[s])
    }
   }
   quad(...sections[0].slice().reverse());quad(...sections[N])
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,C.mtl('#464749'));mesh.name='R14 parapet '+level
   mesh.userData.panels14=N;mesh.userData.ribs14=sections
   C.add(mesh)
  }
  const done=markWall18(40,0,0,true)
  // 13층(2026-12-22): 이 기운 검은 벽은 위쪽이 1.3 m쯤 복도로 기울어, 위에서 보면 복도와 의자를 까만 띠로 덮었음.
  // 층을 잘라 볼 때는 다른 벽처럼 1.2 m 아래만 보이고, 안쪽 보기·천장 보기에서는 벽 전체가 보임.
  if(f===13){run(0,1.2);done();C.layer('court13');run(1.2,3.65);C.layer('slice');return}
  run(0,wallTop18);lid(()=>run(wallTop18,3.65));done()
 }
 function outer13(x,y,a,L){
  const north=y>62.4,service=f<=15
  const done=markWall18(x,y,a,true)
  if(!service){
   box(x,y,0,L+.04,.13,.088,bronze13,a)
   // R19.3 • East washrooms. Replace just the lower pane, never overlay
   // the clear pane. The original reflected horizon stays above 2.10 m.
   if(f===17&&x>72.18&&y>62.71&&abs(sin(a))>.1){
    const film=C.glass('#CEDAD7',.12)
    C.plane(x,y,h+1.094,L+.002,2.012,a,film)
    skyPane13(x,y,a,L,2.10,3.35)
    box(x,y,.901,L,.016,.024,C.glow('#FFBE83',.85),a)
   }else skyPane13(x,y,a,L,.088,3.35)
   box(x,y,3.35,L+.014,.076,.032,bronze13,a)
   done()
   return
  }
  if(f===13){ // 겉면을 밖의 벽선까지(전에는 3.4 cm 안). 안쪽 면은 그대로
   const k=pip(...at(x,y,a,0,.16),outside)?-1:1
   wall13(...at(x,y,a,0,k*.01475),a,L,.2225,false,true);return}
  if(!north){wall13(x,y,a,L,.193,false,true);return}
  box(x,y,0,L+.034,.174,.88,paper13,a)
  box(x,y,.88,L+.026,.22,.057,steel13,a)
  skyPane13(x,y,a,L,.937,2.22)
  box(x,y,2.22,L+.023,.18,1.32,paper13,a)
  done()
 }
 // The cut hides MAT.cw for this storey. Give the room the exact same
 // contour with a single clear, double-sided layer of its own. Miter
 // the interior stone strips at the original survey vertices to avoid
 // cracks at the east and west turns and flashing coplanar caps.
 function linedRim196(mat){
  const A=window.ANS17,z0=A.low,z1=A.high
  const D=P.outer,k=D.findIndex((v,j)=>v[1]>=A.south&&D[(j+D.length-1)%D.length][1]<A.south)
  let p=[[A.east,A.south]]
  for(let j=0;j<D.length;j++){
   const [x,y]=D[(k+j)%D.length]
   if(y<A.south)break
   if(y>A.south+.00001)p.push([x,y])
  }
  p.push([A.west,A.south])
  // One vertex at every change from unbacked to private glazing.
  for(let j=p.length-1;j>=1;j--){
   const [x,y]=p[j-1],[u,v]=p[j],left=A.private(x,y)
   if(left===A.private(u,v))continue
   let lo=0,hi=1
   for(let q=0;q<26;q++){
    const t=(lo+hi)*.5
    if(A.private(x+t*(u-x),y+t*(v-y))===left)lo=t;else hi=t
   }
   if(lo>.000001&&hi<.999999)p.splice(j,0,[x+lo*(u-x),y+lo*(v-y)])
  }
  const n=p.slice(1).map(([x,y],j)=>{
   const u=x-p[j][0],v=y-p[j][1],d=hypot(u,v)
   return [-v/d,u/d]
  })
  const m=p.map((_,j)=>{
   const a=n[j-1]||n[j],b=n[j]||a,q=1+a[0]*b[0]+a[1]*b[1]
   return [(a[0]+b[0])/q,(a[1]+b[1])/q]
  })
  const vertex=(j,d,z)=>[p[j][0]+d*m[j][0],h+z,-p[j][1]-d*m[j][1]]
  let phase=0
  for(let j=1;j<=k;j++)phase+=hypot(D[j][0]-D[j-1][0],D[j][1]-D[j-1][1])
  phase-=hypot(D[k][0]-A.east,D[k][1]-A.south)
  let closed=0,total=0,bars=0
  for(let j=1;j<p.length;j++){
   const [x,y]=p[j-1],[u,v]=p[j],xc=(x+u)/2,yc=(y+v)/2,a=atan2(v-y,u-x)
   const length=hypot(u-x,v-y)
   const finish=markWall18(xc,yc,a,true)
   const priv=!data.a20&&A.private(xc,yc)
   function strip(low,high,front,back,color,end=false){
    const faces=[],quad=(q,r,s,t)=>faces.push(...q,...r,...s,...s,...t,...q)
    const corners=(i)=>[vertex(i,front,low),vertex(i,back,low),vertex(i,back,high),vertex(i,front,high)]
    const L=corners(j-1),R=corners(j)
    for(let i=0;i<4;i++){const k=(i+1)%4;quad(L[i],R[i],R[k],L[k])}
    if(end)quad(...R)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(faces,3))
    g.computeVertexNormals()
    C.add(new T.Mesh(g,C.mtl(color)))
   }
   strip(0,z0,-.024,.123,'#D8C6AC')
   strip(z1,z1+.025,-.024,.123,'#D8C6AC')
   if(priv){
    strip(z0,z1,.016,.086,'#E7E0D5',!A.private(u-.001,v))
    closed+=length
   }else{
    for(const e of open25({x:xc,y:yc,a,L:length})){   // 메운 벽과 같은 면에는 유리판을 겹쳐 놓지 않는다
     const pane=C.plane(e.x,e.y,h+(z0+z1)/2,e.L,z1-z0,a,mat)
     pane.geometry=pane.geometry.clone()
     const uv=pane.geometry.attributes.uv,from=(e.x-xc)*cos(a)+(e.y-yc)*sin(a)+(length-e.L)/2
     for(let i=0;i<4;i++)uv.setX(i,(total+from+e.L*uv.getX(i))/(A.privateX-A.west))
    }
   }
   if(x===D[0][0]&&y===D[0][1])phase=-total
   const run=phase+total,posts26=priv?[]:[...open25({x:xc,y:yc,a,L:length})]
   for(let q=ceil((run-.000001)/A.step)*A.step;q<run+length-.000001;q+=A.step){
    const t=(q-run)/length
    if(total+q-run<.21||u===A.west&&v===A.south&&length-q+run<.21)continue
    // 막힌 벽(메운 벽·개인실 벽) 앞에는 유리가 없으니 창틀 막대도 세우지 않음(12/25 눈검사 I2)
    const postY=y+(v-y)*t
    if(priv||postY>69&&postY<72.72/* 17층 팬트리 곡면 벽 */||!posts26.some(e=>hypot(x+(u-x)*t-e.x,postY-e.y)<=e.L/2+.05))continue
    box(x+(u-x)*t-sin(a)*.05,y+(v-y)*t+cos(a)*.05,z0,.07,.09,z1-z0,'#6B5A48',a) // 창살은 유리 안쪽(전에는 반이 유리 밖)
    bars++
   }
   total+=length
   finish()
  }
  info.rim196={total,closed,bars,segments:p.length-1}
 }

 // 17F only, the flat inside return of the survey slab. Keep the real
 // world behind the pane. No sky atlas, second glass sheet or offscreen pass.
 function southView196(a){
  const {west:x0,east:x2,south:y,low:z0,high:z1,privateX:x1,courtWest:L,courtEast:R,southEnd}=window.ANS17
  const finish=markWall18((x0+x2)/2,y,a,true)
  const stone='#D8C6AC',{front,bay}=window.ANS17
  // The interior baseboard and ceiling fillet stay continuous behind v3i.
  for(const [l,r] of [[x0,L],[R,x2]]){
   box((l+r)/2,y+.03,0,r-l,.15,z0,stone,a)
   box((l+r)/2,y+.03,z1,r-l,.15,.025,stone,a)
  }
  // Keep the original inner lining and the v3i room panels. The outer
  // masonry ends 20 mm in front of the v3i datum, never on that face.
  box((x1+x2)/2,y+.029,z0,x2-x1,.082,z1-z0,'#E7E0D5',a)
  for(const [l,r] of [[x0,L],[R,southEnd]]){
   const w=l===x0?.024:0,e=r===southEnd?.014:0
   box((l+r+e-w)/2,y-.09,z0,r-l+w+e,.14,z1-z0,stone,a)
   // Side profile has 24 mm of outside relief and a 20 mm setback.
   const X=l===x0?x0:x2
   box(X+(l===x0?.0495:-.0495),y-.01,z0,.147,.02,z1-z0,stone,a)
  }
  // Use a distinct map key so pack11 can preserve this material through
  // clone() and still merge, mark and cut the wall like the other glazing.
  class SouthLight196 extends T.MeshBasicMaterial{
   customProgramCacheKey(){return 'south-196'}
   onBeforeCompile(sh){
    sh.uniforms.s196Dark={get value(){return typeof state==='undefined'?0:state.light||0}}
    sh.vertexShader='varying vec3 ray196;\n'+sh.vertexShader.replace('#include <project_vertex>',`
     vec3 dir196=isOrthographic?vec3(0.,0.,1.):normalize(-(modelViewMatrix*vec4(transformed,1.)).xyz);
     ray196=vec3(dot(dir196,normalMatrix[0]),dot(dir196,normalMatrix[1]),dot(dir196,normalMatrix*normal));
     #include <project_vertex>
    `)
    sh.fragmentShader='varying vec3 ray196; uniform float s196Dark;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
     // Reflection broadens at a grazing angle. Always transmit the site.
     vec3 eye196=normalize(ray196);
     float edge196=1.-abs(eye196.z);
     float fres196=edge196*edge196*(.3+.7*edge196);
     float t196=clamp(vUv.y*.79+.12+eye196.y*.13,0.,1.);
     float soft196=1.-smoothstep(.02,.36,abs(t196-.56));
     float streak196=abs(fract((vUv.x+eye196.x*.038)*21.+vUv.y*.18)-.5);
     float gleam196=1.-smoothstep(.008,.070,streak196);
     vec3 clear196=mix(vec3(.047,.105,.175),vec3(.40,.58,.71),t196);
     vec3 tone196=mix(clear196,vec3(.023,.045,.080),s196Dark);
     tone196+=mix(vec3(.34,.34,.31),vec3(.36,.20,.09),s196Dark)*(.63*soft196+.66*gleam196+.33*fres196);
     // The static pass converts the *premultiplied* target to sRGB
     // before compositing the CSS sky. Balance thin-film energy there.
     float alpha196=.22+.16*fres196+.041*soft196+.068*gleam196;
     float gain196=mix(.082,.48,s196Dark);
     diffuseColor=vec4(tone196*gain196,alpha196);
    `)
   }
  }
  const mask=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
  mask.needsUpdate=true
  const mat=new SouthLight196({map:mask,transparent:true,depthWrite:false,side:T.DoubleSide})
  // 창과 턱은 중정 안쪽 곡선을 따라감. 양 끝은 옛 끝선(y 62.6)의 돌벽에서 곡선 끝까지 돌아드는 벽.
  const lane=(p,q,d)=>{const l=hypot(q[0]-p[0],q[1]-p[1]);return [(p[0]+q[0])/2-(q[1]-p[1])/l*d,(p[1]+q[1])/2+(q[0]-p[0])/l*d,l,atan2(q[1]-p[1],q[0]-p[0])]}
  for(const [p,q,s] of [[bay[0],bay[1],-1],[bay[bay.length-1],bay[bay.length-2],1]]){
   const [cx,cy,l,b]=lane(p,q,s*.07),[X,Y,W]=fitLine26.trim(cx,cy,b,l+.05,.14,true) // 끝이 곡선 밖으로 1~2 cm 나왔음(12/25)
   box(X,Y,0,W,.14,z1+.025,stone,b)
  }
  // 유리·창살·위아래 테는 다른 층과 한 목록(COURT26_OPEN.glaze(17)) — 바닥판을 그릴 때 같이 그림(12/27)
  info.south196={clear:[front[0][0],front[front.length-1][0]],privacy:[x1,x2],stone:[[x0,L],[R,southEnd]],y,sill:0,head:window.COURT26_OPEN.H,bays:[window.COURT26_OPEN.glaze(17).length,0]}
  finish()
  return mat
 }

 function door13(x,y,a,w,k){
  const H=2.23
  const open=k==='open'||k==='wc',sliding=k==='auto'||k==='slide',ev=k==='ev',fire=k==='fire'
  const sch=sliding?bronze13:ev?steel13:fire?'#787A7B':'#ACAEAD'
  if(open){
   stamp(x,y,w,.048,a,bronze13)
   lid(()=>{box(x,y,2.4,w,.1,1.23,WALLS,a);box(x,y,2.37,w,.112,.03,bronze13,a)})
   return
  }
  for(let s of [-1,1])box(...at(x,y,a,s*(w/2-.021)),0,.042,.144,H,sch,a)
  function leaf(z,t){
   if(k==='auto'){
    for(let i of [-1,1]){
     box(...at(x,y,a,i*(w-.084)/4),z,(w-.084)/2,.032,t,C.glass('#F4FBF9',.12),a)
     box(...at(x,y,a,i*.018),z,.033,.051,t,bronze13,a)
     if(!z){
      box(...at(x,y,a,i*(w-.084)/4),.008,(w-.084)/2,.05,.085,bronze13,a)
      box(...at(x,y,a,i*(w-.084)/4),1.18,(w-.084)/2,.043,.038,cream,a)
     }
    }
   }else{
    box(x,y,z,w-.074,.061,t-(z?0:.012),ev?steel13:fire?'#6B6E72':k==='slide'?'#D8D0C4':'#CECDCA',a)
    if(!z)box(x,y,H-.012,w-.074,.068,.012,ev?'#655957':'#4A4440',a)
    if(k!=='slide')box(x,y,z,.016,.068,t,graphite13,a)
    if(!z&&!ev){
     for(let i of (k==='slide'?[1]:[-1,1])){
      box(...at(x,y,a,k==='slide'?-w*.35:i*.085),.853,.031,.156,.225,steel13,a)
      if(fire)box(...at(x,y,a,i*(w/4+.03)),1.47,.234,.068,.235,'#A9B6BC',a)
     }
    }
   }
  }
  leaf(0,H)
  box(x,y,2.23,w,.145,.092,sch,a)
  if(k==='auto')box(x,y,2.267,.156,.161,.037,graphite13,a)
  lid(()=>{
   box(x,y,2.322,w,.116,1.301,WALLS,a)
   if(ev)for(let side of [-1,1])C.text(level,...at(x,y,a,0,side*.078),h+2.364,.24,.146,a+(side>0?PI:0),'#FFF7D3',graphite13)
  })
 }
 function upperLid13(){
  // Fit the ceiling to each polygon. The upper surface of the ceiling is open.
  const sets=[],accent=f===13||f===17
  const height=accent?3.6:f===14?3.2:soffit
  const steps=accent||f===14
  const room=steps?zones[0][2][0]:null
  const ceilSheet=document.createElement('canvas')
  ceilSheet.width=2048;ceilSheet.height=1024
  const ctx=ceilSheet.getContext('2d',{willReadFrequently:true});ctx.setTransform(25.6,0,0,25.6,0,-40*25.6)
  function ceilingSurface(path,color,pitch,gap,slat,frame){
   const [x,y,u,v]=bounds(path)
   ctx.save();ctx.beginPath();ctx.moveTo(...path[0]);for(let p of path.slice(1))ctx.lineTo(...p)
   ctx.closePath();ctx.clip();ctx.fillStyle=color;ctx.fillRect(x-.1,y-.1,u-x+.2,v-y+.2)
   if(pitch){
    ctx.fillStyle=slat
    for(let U=x;U<u;U+=pitch)ctx.fillRect(U,y,gap,v-y)
    if(frame)for(let V=y;V<v;V+=pitch)ctx.fillRect(x,V,u-x,gap)
   }
   ctx.restore()
  }
  for(let p of data.plate)ceilingSurface(p,f===14||f===15?'#F4F3EF':'#F4F1EA',f===14||f===15?.6:0,.009,'#B5B4B0',true)
  for(let [i,[,name,[p]]]of zones.entries()){
   switch(f*10+i){
    case 130:ceilingSurface(p,'#3A3B3E',.6,.012,'#28292C',true);break
    case 131:case 132:case 133:case 134:case 135:ceilingSurface(p,'#F4F3EF',.6,.012,'#CFD2D3',true);break
    case 140:ceilingSurface(p,'#F4F3EF',.15,.05,'#DCC7A3');break
    case 141:case 144:ceilingSurface(p,'#F4F1EA');break
    case 160:ceilingSurface(p,'#F2EADB',.6,.037,'#B89F7C',true);break
    case 161:ceilingSurface(p,'#F1ECE2',1.2,.11,'#7A5A3C');break
    case 162:{
     ceilingSurface(p,'#151B26')
     for(let y=57.84;y<61.45;y+=.3)for(let x=63.33;x<76;x+=.3)if(pip(x,y,p)){
      ctx.fillStyle='#FFF8DB';ctx.fillRect(x,y,.051,.051)
     }
     break
    }
    case 163:ceilingSurface(p,'#23314A');break
    case 170:ceilingSurface(p,'#EDE3D2',0,0,'#B89B6A');break
    case 171:ceilingSurface(p,'#362617',.15,.05,'#4A3526');break
   }
  }
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(ceilSheet),side:T.BackSide,color:new T.Color(.929,.917,.884)})
  mat.map.flipY=false;mat.map.encoding=T.sRGBEncoding;mat.map.anisotropy=2
  function make(plate,z){
   const geo=new T.ShapeGeometry(plate),pos=geo.attributes.position
   for(let i=0;i<pos.count;i++)geo.attributes.uv.setXY(i,pos.getX(i)/80,(pos.getY(i)-40)/40)
   geo.rotateX(-a90);geo.translate(0,h+z,0)
   lifts18.cut(T,geo,bores18)
   const m=C.add(new T.Mesh(geo,mat),true)
   m.name='R13 '+level+' · ceiling'
  }
  C.layer('sliceLid')
  for(let p of data.plate){
   const path=new T.Shape(pts(p))
   if(f===17)for(const [type,id,n,poly] of cores)if(type==='stair'){
    const [x,y,u,v]=bounds(poly),cx=(x+u)/2,cy=(y+v)/2
    path.holes.push(new T.Path(pts([[cx-1.926,cy-3.872],[cx-1.926,cy+2.672],[cx+1.926,cy+2.672],[cx+1.926,cy-3.872]])))
   }
   if(steps){
    const inset=room.map(([x,y])=>[40+(x-40)*.991,71.6+(y-71.6)*.99])
    path.holes.push(new T.Path(pts(inset)))
    make(new T.Shape(pts(inset)),height)
    inset.forEach((pt,i)=>{
     const q=inset[(i+1)%inset.length]
     line(pt,q,.10,soffit,height-soffit,f===13?'#3A3B3E':f===14?'#DCC7A3':'#EDE3D2')
     if(f===17){
      line(pt,q,.12,soffit-.01,.08,bronze13)
      line(pt,q,.125,height-.072,.041,down13)
     }
    })
   }
   make(path,soffit)
  }
  const warm13=C.glow('#FFDAA1',.91),white13=C.glow('#FFF6E0',.97)
  const isOffice=f===14||f===15
  function light(X,Z,kind='downlights',l=.164,a=0,b=0,warm=false){
   const x=X-260,y=18+Z
   const z=b||((steps&&pip(x,y,room))?height:soffit)-.028
   if(!ring(x,y))return false
   const color=warm?warm13:white13
   info[kind]=(info[kind]||0)+1
   field(x,y,kind==='downlights'?3.35:l+2.47,3.27,a,warm?.205:.145,false,warm?'255,202,142':'255,244,227')
   if(kind==='downlights'){
    cyl(x,y,z-.045,.106,.049,graphite13,8)
    cyl(x,y,z-.052,.086,.012,color,8)
   }else{
    const d=kind==='panels'?.6:.11
    box(x,y,z-.066,l,d,.066,kind==='pendants'?bronze13:paper13,a)
    box(x,y,z-.079,l-.029,d-.018,.014,color,a)
    if(kind==='pendants')for(let s of [-1,1])cyl(...at(x,y,a,s*l*.39),z,.009,max(.01,soffit-z),graphite13,5)
   }
   return true
  }
  const corridor=f===17?46.1:45.68
  for(let i=0;i<17;i++)light(276+i*3,corridor,'downlights',.18,0,0,!isOffice)
  if(!isOffice)for(let dz of [-1.16,1.16])box(40,18+corridor+dz,soffit-.045,50.6,.057,.022,warm13)
  if(f<=15)for(let side of [0,1])for(let Z=43.9;Z>[24.4,29.6,34.8][f-13];Z-=3){
   const x=side?321.15:278.85
   if(inZone(x-260,18+Z)<0)light(x,Z,'downlights',.17,0,0,!isOffice)
  }
  if(f===13){
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)light(294.6+i*3.6,48.85+j*2.23,'downlights',.2,0,3.53,true)
   for(let i=1;i<=6;i++){
    const p=zones[i][2][0],[x,y,u,v]=bounds(p)
    for(let X=x+1.15;X<u-.5;X+=2.8)for(let Y=y+1.3;Y<v-.75;Y+=i===3?1.55:2.7){
     if(!pip(X,Y,p))continue
     light(260+X,Y-18,i===6?'downlights':i===3?'linear':'panels',i===3?1.6:.6,0,0,i===6)
    }
   }
  }else if(f===14){
   for(let i=0;i<8;i++)light(295.9+i*1.57,53.71,'linear',10.6,a90,3.12,true)
   for(let i=0;i<4;i++)light(293.54,51.74+i*2.26,'linear',1.83,a90,3.13)
   for(let s of [0,1]){
    for(let j=0;j<5;j++)light(s?329.46:270.54,30.79+j*1.73,'linear',9.12)
    for(let j=0;j<4;j++)light(s?333.02:266.98,43.81+2.21*j,'downlights',.15,0,0,true)
   }
  }else if(f===15){
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)light(294.6+i*3.6,49.62+3.88*j,'downlights',.15,0,0,true)
   for(let i of [-1,1])light(302.486+i*1.55,56.274,'pendants',2.562,0,2.326,true)
   for(let s of [0,1])for(let j=0;j<6;j++){
    light(s?333.06:266.94,43.75+1.405*j,'linear',j<4?3:1.95)
    light(s?334.91-j*1.918:265.09+j*1.918,36.9,'linear',3.51,a90)
   }
  }else if(f===16){
   for(let i=0;i<3;i++)light(293+i*1.44,53.6,'linear',3.56,a90)
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i||!j||j===3)light(294.68+3.6*i,49.21+3.04*j,'downlights',.136,0,0,true)
   for(let x of [265.25,334.5])light(x,46.93,'linear',3.24,a90)
   for(let i=0;i<4;i++)light(267.21+i*1.72,43.03,'downlights',.15,0,0,true)
   field(69,59.14,9,2.7,.1,.24,false,'255,178,92')
  }else{
   for(let i=0;i<4;i++)light(273.74,48.741+i*1.62,'linear',1.76)
   for(let s of [-1,1])for(let i=0;i<4;i++){
    const x=40+s*7.806,y=69.81+i*2.17
    box(x,y,1.84,.146,.29,.39,bronze13)
    box(x-s*.073,y,1.87,.129,.22,.326,warm13)
    field(x-s*.48,y,3.64,3.2,0,.243,false,'255,207,152')
   }
   for(let x of [34,37,40,43,46])for(let y of [69.1,73.46,75.82])field(x,y,5.01,4.22,0,.14,false,'255,217,177')
   for(let Z of [45.25,46.9,48.55,50.05]){
    const x=4.32+.079*(Z-45)**2
    box(x,Z+18,1.86,.093,.196,.25,bronze13)
    box(x+.035,Z+18,1.88,.109,.146,.199,warm13)
   }
  }
  for(let [kind,id,n,p]of cores){
   if(!['hall','vest','wc','stair'].includes(kind))continue
   const [x,y,u,v]=bounds(p),X=260+(x+u)/2,Z=(y+v)/2-18
   if(kind==='wc'){
    for(let z=y+.86;z<v;z+=2.04)if(pip(X-260,z,p))light(X,z-18,'downlights',.165,0,0,true)
   }else if(n==='화물 홀')light(X,Z,'linear',u-x-1.1)
   else if(n==='EV 홀')for(let z of [49.7,52.8,55.92,58.35])light(X,z,'downlights',.146,0,0,true)
   else light(X,Z,'downlights',.146,0,0,n==='화장실 앞')
  }
  C.layer('slice')
 }



 // R18. All positions are fixed at build time by fireGrid18.py.
 // World normal (sin a, cos a) becomes (sin a,-cos a) on the plan.
 function wallCabinets18(){
  C.layer('slice')
  info.hydrants=0;info.extinguishers=0
  const lamp=C.glow('#FF4231',1),red='#B72D27',darkRed='#7F2521',paper='#FFF8EB'
  // All plates share one front-only material per atlas page. Never mutate
  // the shared two-sided material used by the rest of the theatre.
  const sheets=new Map()
  for(const [X,Z,a,hydr,ref] of data.safety18||[]){
   // swing195. Reserve the complete sliding path at both 3.0-m north doors.
   const corrected195=(f===15&&ref===133&&abs(X-315.611)<.001)?316.054:
      (f===16&&ref===57&&abs(X-284.811)<.001)?284.040:X
   const x=corrected195-260,y=18-Z,w=hydr?.64:.45
   const b=(u,v,z,W,D,H,c)=>box(...at(x,y,a,u,-v),z,W,D,H,c,a)
   if(ref===-4){
    // A short stone service wall in the 8F display return or the 9F
    // observation bay, fully behind the clear circulation line.
    const [u,v]=at(x,y,a,0,.13)
    wall(u,v,a,1.20,.26,limestone)
   }
   const plate=(msg,z,width,height)=>{
    const sign=C.text(msg,...at(x,y,a,0,-.034),h+z,width,height,a,paper,red)
    if(!sheets.has(sign.material)){
     const face=sign.material.clone();face.side=T.FrontSide;sheets.set(sign.material,face)
    }
    sign.material=sheets.get(sign.material)
   }
   // Steel reveal set into the wall, two independent doors on a combined
   // cabinet. Only the fascia and the pull sit proud of the wall finish.
   const base=hydr?.19:.37,top=hydr?1.36:1.23
   b(0,-.024,base,w,.088,top-base,steel13)
   b(0,.021,base+.012,w-.024,.006,top-base-.024,darkRed)
   const leaf=(z,t)=>{
    b(0,.028,z,w-.043,.009,t,red)
    // Keep even the pull within 40 mm of the two new 1F wall faces.
    const flush1912=first&&!hydr&&(ref===130||ref===131)
    b(.5*w-.068,flush1912?.0295:.034,z+t*.46-.055,.031,.009,.11,graphite13)
    b(.5*w-.067,flush1912?.0335:.043,z+t*.46-.05,.015,.013,.10,chrome)
   }
   leaf(base+.023,hydr?.507:top-base-.046)
   if(hydr){
    leaf(.735,.602)
    plate('소화전',1.067,.394,.139)
    b(-.224,.035,1.217,.085,.014,.082,chrome)
    b(-.224,.046,1.228,.062,.014,.060,lamp)
    info.hydrants++
   }
   plate('소화기',hydr?.465:.796,hydr?.35:.268,.113)
   // Keep the enamel plate connected even while its backing wall is cut
   // to 1.2 m in floor view. The opaque return also masks the reverse.
   b(0,-.012,top-.016,.396,.028,1.428-top,steel13)
   b(0,.012,1.403,.417,.041,.184,red)
   plate('소화기',1.495,.374,.151)
   info.extinguishers++
  }
  C.layer('slice')
 }
 function hangExit18(x,y,a,top){
  const ceiling=high?soffit:wallTop18
  if(ceiling>top)for(let side of [-1,1])box(...at(x,y,a,side*.141),top,.013,.016,ceiling-top,steel13,a)
 }
 function safeguards13(){
  const red='#B23A2E',white='#F4F1EA',greenLamp=C.glow('#38B572',1)
  Object.assign(info,{hydrants:0,extinguishers:0,detectors:0,sprinklers:0,exits:0,emergencyLights:0,smokeVents:0})
  const pick=(z)=>C.layer(z>3.4?'sliceLid':'slice')
  for(let [k,X,Z,a]of data.hardware){
   const x=X-260,y=18-Z
   const b=(l,v,z,w,d,t,col)=>box(...at(x,y,a,l,-v),z,w,d,t,col,a)
   C.layer('slice')
   if(k==='호출버튼'){
    if(abs(Z+51.43)<.03)a=0
    b(0,0,.98,.16,.071,.34,steel13)
    for(let z of [1.065,1.22])b(0,.038,z,.053,.016,.047,down13)
   }else if(k==='카드리더'){
    b(0,0,1.101,.109,.245,.166,graphite13)
    for(let s of [-1,1])b(0,.128*s,1.223,.059,.01,.012,greenLamp)
   }else if(k==='CCTV'){
    lid(()=>{
     b(0,.084,2.664,.078,.244,.062,white)
     let [U,V]=at(x,y,a,0,-.244)
     cyl(U,V,2.632,.086,.082,white,7)
     cyl(U,V,2.57,.032,.062,graphite13,7,.078)
    })
   }else if(k==='화장실골목판'){
    if(abs(Z+47.16)<.01)a=X<300?a90:-a90
    else if(abs(Z+44.55)<.01)a=0
    else if(X>333)a=a90
    b(0,.017,1.411,.68,.034,.36,bronze13)
    C.text('남자   여자',...at(x,y,a,0,-.041),h+1.59,.64,.3,a,graphite13,white)
   }else if(k==='문옆판')b(0,0,1.446,.60,.026,.19,white)
   else if(k==='층안내판'){
    b(0,-.026,.893,.736,.091,1.161,graphite13)
    for(let j of [-1,1])b(j*.366,.005,.9,.018,.055,1.154,bronze13)
   }
  }
  for(let [msg,X,Z,z,a,w,d,fg,bg]of data.labels){
   const x=X-260,y=18-Z
   pick(z)
   if(msg==='@run'){
    if(!window.Sign26?.here(C,h+z,x,y)){box(x,y,z-.085,.407,.094,.17,white,a)
    hangExit18(x,y,a,z+.085)}
    C.exit(...at(x,y,a,0,-.05),h+z,a);info.exits++
    continue
   }
   if(msg==='차 번호 4자리'){
    box(x,y-.09,.02,.472,.191,1.776,graphite13,a)
    box(x,y-.09,.025,.544,.271,.059,steel13,a)
    box(x,y-.09,1.78,.471,.194,.094,graphite13,a)
   }
   if(msg==='소화전'||msg==='소화기')continue
   const fire=msg==='방화문',board=/^(RF|[0-9]+F|B[15])  /.test(msg)
   const offset=fire?.035:board?.012:.024
   C.text(msg,...at(x,y,a,0,-offset),h+z,w,board?.092:d,a,fg||graphite13,bg||(fire?white:board?graphite13:null))
  }
  C.layer('sliceLid')
  function exit(x,y,a,z){
   if(!window.Sign26?.here(C,h+z,x,y)){box(x,y,z,.406,.086,.17,white,a)
   hangExit18(x,y,a,z+.17)}
   C.exit(...at(x,y,a,0,-.048),h+z+.085,a)
   info.exits++
  }
  const counts=f===16&&data.deck25?0:[8,7,7,7,6][f-13]
  for(let i=0;i<counts;i++){
   const X=15.75+48.5*(i+.5)/counts
   exit(X,64.63,X<40?0:PI,2.41)
  }
  const doorIndex={13:[0,1,2],14:[0,3,7,9,12],15:[0,3,7,9,12],16:[0,1,2,3,5,6],17:[0,1,2,3]}
  for(let i of f===16&&data.deck25?[]:doorIndex[f]){
   let [X,Z,a]=doors[i];exit(...at(X-260,18-Z,a,0,-.112),a,2.483)
  }
  if(f===13){
   C.layer('slice')
   for(let x of [32.584,47.416])for(let y of [68.3,71,73.7])panel(x,y,.021,.18,.06,greenLamp)
   C.layer('sliceLid')
  }
  for(let x of [17.2,62.8]){
   box(x,67.5,soffit-.115,.68,.49,.062,steel13)
   for(let i=-3;i<=3;i++)box(x,67.5+i*.055,soffit-.118,.55,.028,.014,graphite13)
  }
  let alarms=[26,22,20,24,18][f-13]
  const cells=[]
  for(let p of data.plate){
   const [x,y,u,v]=bounds(p)
   for(let U=x+1.45;U<u;U+=3.08)for(let V=y+1.46;V<v;V+=3.08){
    if(!pip(U,V,p))continue
    if(cores.some(([k,,,q])=>(k==='ev'||k==='shaft')&&pip(U,V,q)))continue
    if(f===17&&U>73.2&&V>62.6&&V<67.8)continue
    const z=inZone(U,V)===0&&f===13?3.6:inZone(U,V)===0&&f===14?3.2:inZone(U,V)===0&&f===17?3.6:soffit
    cyl(U,V,z-.035,.041,.034,steel13,6)
    cyl(U,V,z-.065,.027,.033,red,5)
    cells.push([U,V,z])
    info.sprinklers++
   }
  }
  for(let i=0;i<cells.length;i+=4){
   const [x,y,z]=cells[i]
   cyl(x+.185,y,z-.051,.074,.051,white,7)
   cyl(x+.185,y,z-.068,.052,.019,graphite13,7)
   info.detectors++
  }
  for(let i=0;i<alarms;i++){
   const [x,y,z]=cells[floor((i+.5)*cells.length/alarms)]
   box(x,y+.19,z-.069,.318,.095,.064,steel13)
   box(x,y+.19,z-.081,.27,.054,.012,white)
   info.emergencyLights++
  }
  if(f===17)for(const [X,Y] of [[74.05,63.48],[74.2,65.8]]){
   cyl(X+.19,Y+.29,soffit-.037,.046,.036,steel13,8)
   cyl(X+.19,Y+.29,soffit-.059,.024,.023,red,7)
   cyl(X-.1,Y-.32,soffit-.033,.098,.033,white,10)
   cyl(X-.1,Y-.32,soffit-.113,.072,.081,'#D7263D',10)
   box(X-.36,Y+.33,soffit-.067,.283,.088,.062,steel13)
   box(X-.36,Y+.33,soffit-.079,.251,.065,.012,white)
   info.emergencyLights++;info.sprinklers++
  }
  for(let [k,n,[p]]of zones)if(k!=='shaft'&&!/강좌|교실|사무실|탈의|휴게|대기|팀|전망 바/.test(n)){
   const [x,y,u,v]=bounds(p)
   const z=n.includes('라운지')||f===13?3.6:f===14?3.2:soffit
   const U=(x+u)*.5,V=y+.68
   if(!pip(U,V,p))continue
   box(U,V,z-.039,.76,.29,.036,graphite13)
   for(let i=-3;i<=3;i++)box(U,V+i*.036,z-.05,.698,.019,.014,steel13)
   info.smokeVents++
  }
  C.layer('slice')
 }


 const entries=(first&&window.R199Facade?.doors||F.SHOP_DOOR.rows).map(([X,Z,w,t])=>[...PLAN.local(X,0,Z).slice(0,2),w+(t==='g'?(first?1.20:.60):.1),t])
 const showcases=window.ANS_BAYS14?window.ANS_BAYS14.map(({X,Z,w})=>[...PLAN.local(X,0,Z).slice(0,2),w,'w']):F.SHOP_WIN.rows.map(([X,Z])=>[...PLAN.local(X,0,Z).slice(0,2),6,'w'])
 // Snap opening ends to facade arclength. A slab of stone across a glazed door
 // would still read as a wall from above even with clipping enabled.
 function projected(polygon,holes){
  let s=0
  const pieces=polygon.map(([x,y],i)=>{
   let [u,v]=polygon[(i+1)%polygon.length],l=hypot(x-u,y-v),a=atan2(v-y,u-x),offset=s
   s+=l;return {x,y,l,a,offset}
  })
  let cuts=[]
  for(let [X,Y,w,t]of holes){
   let best=Infinity,mark=0
   for(let {x,y,l,a,offset}of pieces){
    let d=max(0,min(l,(X-x)*cos(a)+(Y-y)*sin(a))),[cx,cy]=at(x,y,a,d),err=hypot(X-cx,Y-cy)
    if(err<best){best=err;mark=offset+d}
   }
   for(let j=-1;j<=1;j++)cuts.push([mark+j*s-w/2,mark+j*s+w/2,t])
  }
  return pieces.flatMap(({x,y,l,a,offset})=>{
   let points=[offset,offset+l];for(let [p,q] of cuts)for(let d of [p,q])if(d>offset+.001&&d<offset+l-.001)points.push(d)
   points.sort((a,b)=>a-b)
   return points.slice(1).map((q,i)=>{
    let d=(q+points[i])/2,t=cuts.find(([p,r])=>p<d&&r>d)?.[2]
    return [...at(x,y,a,d-offset),a,q-points[i],t]
   })
  })
 }
 // Cut only the façade segments. Preserve the bridge joints, thresholds and the cinema openings.
 const cutSegments25=[]
 function cut25(x,y,a,L){
  if(L<.041)return
  // 밖이 돌벽인 층(2~6·8~10·12·13)에는 낮은 유리 띠를 두르지 않음: 밖에 없는 유리가 층 보기에서만 벽 앞에 보였음(12/25 안팎 맞춤)
  if(![7,11,14,15,16,17].includes(f))return // 1층은 돌벽·쇼윈도·문이라 유리 띠 없음(쇼윈도 유리는 floor-1F.js)
  if(f===16&&window.COURT26_OPEN.open(16,x,y)>0)return // 중정 쪽은 유리벽이 아니라 난간(12/25)
  if(f===16&&data.bays29)return // shared with the 16F room-side windows
  if(f!==16&&!hasGlass195(x,y))return
  // 단면 유리용 안전난간이 14층 돌벽과 같은 면을 차지하지 않도록 측량한 개구부에서 자른다.
  if(f===14){
   if(abs(y-47.55)<.001&&abs(sin(a))<.001)return
   if(abs(sin(a))>.999){
    const stop=abs(x-4)<.02?49.049:abs(x-20)<.02?48.939:abs(x-60)<.02?49.042:abs(x-76)<.02?49.538:0
    const trim=(stop-y)/abs(sin(a))+L*.5
    if(trim>0){
     if(L-trim<.041)return
     ;[x,y]=at(x,y,a,Math.sign(sin(a))*trim*.5)
     L-=trim
    }
   }
  }
  cutSegments25.push({x,y,a,L})
 }
 // 유리띠 한 토막에서, 안팎 2 cm 안에 메운 벽이 있는 구간을 뺀 나머지
 function open25({x,y,a,L}){
  const c=cos(a),s=sin(a),near=(data.a20&&data.solids||[]).filter(p=>{const [l,b,r,t]=bounds(p[0]);return x>l-L&&x<r+L&&y>b-L&&y<t+L})
  if(!near.length)return [{x,y,a,L}]
  const marks=[-L/2,L/2]
  for(const v of [-.02,.02])for(const p of near)for(const ring of p)for(let i=0;i<ring.length;i++){
   const [X,Y]=ring[i],[U,V]=ring[(i+1)%ring.length]
   const d=(Y-y)*c-(X-x)*s-v,e=(V-y)*c-(U-x)*s-v
   if(d>0===e>0)continue
   const k=d/(d-e),u=(X+(U-X)*k-x)*c+(Y+(V-Y)*k-y)*s
   if(abs(u)<L/2)marks.push(u)
  }
  marks.sort((p,q)=>p-q)
  const spans=[]
  for(let i=1;i<marks.length;i++){
   const l=marks[i-1],r=marks[i],m=(l+r)/2
   if(r-l<1e-6||near.some(p=>fits(...at(x,y,a,m,.02),p)||fits(...at(x,y,a,m,-.02),p)))continue
   const last=spans[spans.length-1]
   if(last&&l-last[1]<1e-5)last[1]=r;else spans.push([l,r])
  }
  return spans.filter(([l,r])=>r-l>min(.041,L*.99)).map(([l,r])=>{const [X,Y]=at(x,y,a,(l+r)/2);return {x:X,y:Y,a,L:r-l}})
 }
 function finishCut25(){
  if(f===16&&data.bays29)for(const [x,y,u,v,stone,open] of data.bays29){
   if(!stone&&!open)cutSegments25.push({x:(x+u)*.5,y:(y+v)*.5,a:atan2(v-y,u-x),L:hypot(u-x,v-y)})
  }
  // 메운 벽(solids)의 바깥면은 이 유리띠와 똑같은 외곽선이라, 겹치는 구간에서는 벽 위에 유리가 얼룩져 깜빡였다. 메운 구간은 유리띠를 잇지 않는다.
  cutSegments25.splice(0,cutSegments25.length,...cutSegments25.flatMap(e=>open25(e)))
  // 메운 벽 사이에 홀로 남은 18 cm 미만 유리 토막은 외벽에 세로 점선으로 보였음 → 옆에 이어지는 유리가 없으면 뺌(12/25 눈검사)
  if(f>=2&&f<=7){
   const ends=e=>[-1,1].map(k=>at(e.x,e.y,e.a,k*e.L/2)),all=cutSegments25.slice()
   cutSegments25.splice(0,all.length,...all.filter(e=>e.L>=.18||all.some(o=>o!==e&&o.L>=.18&&ends(o).some(p=>ends(e).some(q=>hypot(p[0]-q[0],p[1]-q[1])<.03)))))
  }
  if(!cutSegments25.length)return
  const T=C.THREE,group=new T.Group();group.name='A25 · 단면 유리 '+level
  const geo=[[],[]]
  function quad(j,p,q,low,top){
   const [x,y]=p,[u,v]=q
   geo[j].push(x,h+low,-y,u,h+low,-v,u,h+top,-v,x,h+low,-y,u,h+top,-v,x,h+top,-y)
  }
  function rail(p,q){
   quad(0,p,q,.023,.068);quad(1,p,q,.068,.762);quad(0,p,q,.762,.794)
   const u=q[0]-p[0],v=q[1]-p[1],m=.027/Math.hypot(u,v)
   quad(0,p,[p[0]+u*m,p[1]+v*m],.068,.762)
  }
  for(const {x,y,a,L} of cutSegments25){
   const n=Math.ceil(L/3.3)
   for(let j=0;j<n;j++)rail(at(x,y,a,L*(j/n-.5)),at(x,y,a,L*((j+1)/n-.5)))
  }
  for(let i=0;i<2;i++){
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(geo[i],3))
   const mat=i?GLASS26.mat(T):new T.MeshBasicMaterial({color:0x907557,side:T.DoubleSide})
   const m=new T.Mesh(mesh,mat);m.name=group.name+(i?' · 유리':' · 단부');group.add(m)
  }
  group.userData.segments=cutSegments25.length;group.userData.live11=true
  C.edge25=group;C.scene.add(group)
 }

 const seal=first?[[40,78,21.94,"pass"],...entries,...showcases,[40,-12,10.03,'pass']]:f===7?[[40,78,15.02,'deck']]:[]
 if(upper){
  // a26 · 14F: exact ext[] paths. Unit normals point into the shell.
  // These are the room-side surfaces. The exterior pane is discarded
  // while this section is live, leaving a single layer of glass.
  if(f===14) {
   const outline26=[["glass_ext",[[43.734,77.928],[42.76,77.97],[39.99,78.0],[37.22,77.97],[32.6,77.75],[29.272,77.446]]],["glass_ext",[[29.272,77.446],[28.0,77.33],[26.266,77.112]]],["skin_ext",[[26.266,77.112],[23.104,76.648]]],["skin_ext",[[23.104,76.648],[22.51,76.56],[19.78,76.08],[19.018,75.92]]],["skin_ext",[[19.018,75.92],[17.97,75.7],[17.06,75.54],[15.129,75.345]]],["skin_ext",[[15.129,75.345],[14.31,75.21],[13.41,74.99],[12.53,74.7],[12.275,74.592]]],["skin_ext",[[12.275,74.592],[11.68,74.34],[10.85,73.94],[10.05,73.48],[9.29,72.96],[8.786,72.554]]],["glass_ext",[[8.786,72.554],[8.57,72.38],[7.89,71.75],[7.25,71.09],[6.67,70.37],[6.13,69.62],[5.65,68.83],[5.24,68.0],[4.87,67.16],[4.57,66.28],[4.402,65.657]]],["skin_ext",[[4.402,65.657],[4.33,65.39],[4.16,64.48],[4.05,63.56],[4.0,62.64]]],["glass_ext",[[4.0,62.64],[4.0,59.642]]],["skin_ext",[[4.0,59.642],[4.0,57.044]]],["skin_ext",[[4.0,57.044],[4.0,49.049]]],["wall_ext",[[4.0,49.049],[4.0,48.949]]],["wall_ext",[[4.0,48.949],[4.0,47.55],[7.975,47.55]]],["wall_ext",[[7.975,47.55],[20.0,47.55]]],["wall_court",[[20.0,47.55],[20.0,48.939]]],["glass_court",[[20.0,48.939],[20.0,56.08],[20.04,57.0],[20.25,57.9],[20.67,58.72],[21.26,59.43],[22.01,59.98],[22.85,60.34],[23.76,60.53],[26.49,60.98],[29.24,61.36],[32.0,61.65],[33.84,61.79],[36.61,61.93],[40.0,62.0],[41.85,61.98],[45.54,61.83],[48.31,61.62],[51.07,61.32],[54.73,60.8],[56.55,60.48],[57.44,60.24],[58.25,59.81],[58.95,59.21],[59.49,58.46],[59.85,57.61],[59.99,56.7],[59.998,49.042]]],["wall_court",[[59.998,49.042],[60.0,47.55]]],["wall_ext",[[60.0,47.55],[72.025,47.55]]],["wall_ext",[[72.025,47.55],[76.0,47.55],[75.999,49.041]]],["wall_ext",[[75.999,49.041],[75.999,49.538]]],["skin_ext",[[75.999,49.538],[75.994,56.994]]],["skin_ext",[[75.994,56.994],[75.992,59.578]]],["glass_ext",[[75.992,59.578],[75.99,62.561]]],["skin_ext",[[75.99,62.561],[75.94,63.58],[75.83,64.5],[75.67,65.41],[75.595,65.677]]],["glass_ext",[[75.595,65.677],[75.42,66.3],[75.11,67.17],[74.76,68.02],[74.34,68.85],[73.86,69.64],[72.73,71.1],[72.1,71.77],[71.42,72.4],[71.201,72.568]]],["skin_ext",[[71.201,72.568],[70.69,72.96],[69.93,73.49],[69.13,73.95],[68.3,74.36],[67.705,74.612]]],["skin_ext",[[67.705,74.612],[67.45,74.72],[66.57,74.99],[65.67,75.21],[64.851,75.345]]],["skin_ext",[[64.851,75.345],[62.92,75.53],[60.977,75.923]]],["skin_ext",[[60.977,75.923],[60.2,76.08],[58.476,76.393],[56.918,76.646]]],["skin_ext",[[56.918,76.646],[55.65,76.85],[53.794,77.084]]],["glass_ext",[[53.794,77.084],[50.769,77.458]]],["skin_ext",[[50.769,77.458],[49.22,77.61],[46.46,77.81],[43.734,77.928]]]]
   const panel26=window.ANS_WINDOWS195?.back26
   const backing26=panel26?new T.MeshBasicMaterial({map:panel26.clone(),side:T.DoubleSide}):C.mtl('#B8B7B2')
   if(backing26.map)backing26.map.needsUpdate=true
   const glass26=C.glass('#FFFFFF',.102)
   let n=0,opaque=0,privateRuns=0
   // 14F · 한 날개당 한 몸. 꼭짓점은 측량 외곽선과 그 안쪽 132 mm 평행선의 교점이다.
   // 직선의 중간 이음은 없애고, 벽 끝은 유리를 만나는 두 자리만 닫는다.
   const stone=[],depth=.132
   function closeStone(){
    if(!stone.length)return
    const run=stone.splice(0),path=[run[0].p,...run.map(e=>e.q)],N=run.length
    const inner=path.map(([x,y],i)=>{
     const a=run[max(0,i-1)].normal,b=run[min(i,N-1)].normal
     const s=depth/(1+a[0]*b[0]+a[1]*b[1])
     return [x+s*(a[0]+b[0]),y+s*(a[1]+b[1])]
    })
    const P=[],K=[],I=[],H=wallTop18,cut=H-.046
    const point=([x,y],z)=>[x,h+z,-y],baseColor=C.mtl(limestone).color
    const quad=(a,b,c,d,tint)=>{
     const j=P.length/3
     P.push(...a,...b,...c,...d);I.push(j,j+1,j+2,j,j+2,j+3)
     for(let v=0;v<4;v++)K.push(tint.r/baseColor.r,tint.g/baseColor.g,tint.b/baseColor.b)
    }
    const top=C.mtl(cap).color
    for(let i=0;i<N;i++){
     const e=run[i]
     const ring=z=>[path[i],path[i+1],inner[i+1],inner[i]].map(p=>point(p,z))
     const lo=ring(0),mid=ring(cut),hi=ring(H)
     quad(lo[3],lo[2],lo[1],lo[0],e.tint);quad(...hi,top)
     for(const k of [0,1,2,3]){
      if(k===1&&i<N-1||k===3&&i>0)continue
      const l=(k+1)%4
      quad(lo[k],lo[l],mid[l],mid[k],e.tint)
      quad(mid[k],mid[l],hi[l],hi[k],top)
     }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('color',new T.Float32BufferAttribute(K,3))
    g.setIndex(I);g.computeVertexNormals()
    const m=C.add(new T.Mesh(g,C.mtl(limestone)))
    m.name='14F · 외벽 '+(path[0][0]<40?'서':'동')
    // 긴 남측 벽과 짧은 양쪽 귀를 같은 방향으로 잘라 회전 중에도 한 이음부의 높이는 하나다.
    const front=run.find(e=>abs(e.normal[1])>.999)
    m.userData.wall18={x:(front.p[0]+front.q[0])*.5,y:front.p[1],a:front.a,outer:true}
    info.wallCaps+=N
   }
   for(let [type,points] of outline26){
    points=fitLine26(points,false)
    const blocked=type==='wall_ext'||type==='wall_court'
    if(!blocked)closeStone()
    if(type==='skin_ext')privateRuns++
    for(let i=1;i<points.length;i++){
     if(type==='glass_court')continue // 중정 쪽은 전 층 한 목록(COURT26_OPEN.glaze) — 아래에서 그림(12/27)
     const [x0,y0]=points[i-1],[x1,y1]=points[i],a=atan2(y1-y0,x1-x0)
     const x=(x0+x1)/2,y=(y0+y1)/2,L=hypot(x1-x0,y1-y0)
     if(L<.0005)continue
     if(blocked){
      const tint=C.mtl(type==='wall_ext'?limestone:'#EDE8DF').color
      const prev=stone[stone.length-1],q=points[i]
      if(prev&&prev.tint===tint&&abs(prev.a-a)<1e-8)prev.q=q
      else stone.push({p:points[i-1],q,a,tint,normal:[-(y1-y0)/L,(x1-x0)/L]})
      opaque++;continue
     }
     const done=markWall18(x,y,a,true)
     const open26=[...open25({x,y,a,L})]
     for(const e of open26){   // 메운 벽과 같은 면에는 유리판·윗보를 겹쳐 놓지 않는다
      C.plane(e.x,e.y,h+1.65,e.L,3.1,a,glass26)
      box(...at(e.x,e.y,a,0,.043),3.13,e.L+.006,.085,.07,GLASS26.frame,a)
     }
     // Match the mullion width, reveal and spacing of the top floors.
     const centre=at(x,y,a,0,.043)
     const divisions=Math.max(1,Math.round(L/1.50))
     for(let j=0;j<divisions;j++){
      const u=L*(j/divisions-.5)
      const post=at(x,y,a,u)
      if(!open26.some(e=>hypot(post[0]-e.x,post[1]-e.y)<=e.L/2+.05))continue   // 메운 벽 앞에 창틀 막대만 남지 않게(12/25 눈검사 I2)
      box(...at(x,y,a,u,.046),.10,.07,.085,3.10,GLASS26.frame,a) // 창살은 유리 안쪽(중정 쪽은 유리 밖으로 5 cm 나와 있었음)
     }
     box(...centre,.085,L+.006,.105,.026,GLASS26.frame,a)
     box(...centre,0,L+.008,.09,.1,'#BFBBB3',a)
     // 이 구간은 유리 바로 뒤에 불투명한 칸막이·메움이 이미 있다(양쪽 끝 y 49.5~65.4).
     // 같은 자리에 유리 윗보와 가림판을 또 세우면 윗면이 겹쳐 톱니로 깨지므로 하나만 둔다.
     const lined26=abs(x-40)>35.5&&y>49&&y<65.45
     if(!lined26)box(...centre,3.2,L+.008,.09,wallTop18-3.2,'#EAE7E0',a)
     if(type==='skin_ext'&&!lined26){
      const back=at(x,y,a,0,.30),width=L+.054
      const m=C.plane(...back,h+1.65,width,3.18,a,backing26)
      m.geometry=m.geometry.clone()
      const tex=m.geometry.attributes.uv
      for(let j=0;j<tex.count;j++)tex.setXY(j,tex.getX(j)*width/1.2,tex.getY(j)*3.18/1.2)
      box(...at(x,y,a,0,.35),0,width,.094,wallTop18,'#EEEDEA',a)
      for(const sign of [-1,1])box(...at(x,y,a,sign*L/2,.154),0,.018,.299,wallTop18,'#B8B7B2',a)
     }
     n++;done()
    }
   }
   closeStone()
   info.glass26={panes:n,stone:opaque,privateRuns,opacity:.102,back:.3}
  }
  // The CAD steps back at each level. Bridge ends are the only openings
  // in the matching plate edges, including the 9F semicircular overlook.
  for(let p of data.plate){
   const cuts=high?doors.filter(d=>!outsideEV18(d)).filter(([X,Z,a,w,k])=>k==="ev"&&(X<265||X>335)).map(([X,Z,a,w])=>[X-260,18-Z,w,1]):[]
   const [x0,,x1]=bounds(p)
   for(const b of data.bridges){
    const [l,y,r]=bounds(b),u=x0>40?r:l
    const ys=b.filter(q=>abs(q[0]-u)<.01).map(q=>q[1])
    cuts.push([u,(min(...ys)+max(...ys))/2,max(...ys)-min(...ys),1])
   }
   const sign=Math.sign(p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0))
   const sloped=[]
   let glazing18=[]
   const flushRails=()=>{
    const G=glazing18,run=p=>{if(p.length>1)lifts18.guard(C,p,h+.008)};glazing18=[]
    if(f!==8)return run(G)
    // 8층 하늘 마당 데크(x 22.5~57.5) 위로는 둘레 난간을 안 그림: 데크 자기 난간이 있어, 파라솔 사이로 뜻 없는 유리 난간이 한 줄 더 지나갔음(12/25)
    let on=[]
    G.forEach((q,i)=>{
     const p=G[i-1],steps=[]
     if(p)for(const X of [22.5,57.5])if((p[0]-X)*(q[0]-X)<0){const t=(X-p[0])/(q[0]-p[0]);steps.push([t,[X,p[1]+(q[1]-p[1])*t]])}
     let last=p
     for(const [,z] of [...steps.sort((a,b)=>a[0]-b[0]),[1,q]]){
      const m=last?(last[0]+z[0])/2:z[0]
      if(m>22.5&&m<57.5&&z[1]>52){run(on);on=[]}else{if(!on.length&&last)on.push(last);on.push(z)}
      last=z
     }
    })
    run(on)
   }
   for(let [x,y,a,l,opening] of projected(p,cuts)){
    if(opening||l<.03){flushRails();continue}
    const [cx,cy]=at(x,y,a,0,sign*.13)
    // 8~10층 남쪽 휜 끝(x 5~7, 73~75)은 밖이 돌벽인데 난간만 있었음 → 바깥 곡선에 닿고 지붕이 천장보다 높은 곳은 모두 벽(12/25 안팎 맞춤)
    const skin26=fitLine26.outer(x,y),facade=y>67||x<5||x>75||f<11&&skin26.d<.05&&skin26.top>h+3.65
    if(f===8&&(abs(x-32.5)<.001||abs(x-47.5)<.001)&&y>65.4){flushRails();continue}
    cut25(x,y,a,l)
    if(f===11&&hasGlass195(x,y)){
     flushRails();box(cx,cy,0,l+.01,.15,.49,limestone,a)
     const ya=max(30,cy-l/2),yb=min(cx<40?38.6:34,cy+l/2)
     if((cx<4.6||cx>75.4)&&yb>ya&&abs(sin(a))>.999)box(cx,(ya+yb)/2,.489,yb-ya,.19,wallTop18-.489,limestone,a).userData.eave26=true
     continue
    }
    if(f===14)continue // a26 · measured glass above
    const court26=[8,9,10].includes(f)?window.COURT26_OPEN.open(f,x,y):null
    if(court26>0){flushRails();continue} // 중정 쪽 난간은 아래에서 밖과 같은 선으로
    if(f===16&&data.deck25)continue // v5g supplies its own measured perimeter glazing
    if(high&&pitched14(cx,cy,a))sloped.push([x,y,a,l])
    else if(f===17&&!info.south196&&abs(cy-62.73)<.004&&abs(sin(a))<.001){
     linedRim196(southView196(a))
    }else if(f===17)continue // curved wall lined as a single mitered return
    else if(high)outer13(cx,cy,a,l)
    else if(!facade&&court26!==0&&f!==11&&f!==12){
     if(!glazing18.length)glazing18.push(at(x,y,a,-l/2))
     glazing18.push(at(x,y,a,l/2))
    }else if(abs(abs(x-40)-7.5)<.02&&y>70){ // 아치 옆 벽의 북쪽 끝: 모서리가 휜 바깥선 밖으로 2 cm 나와 있었음
     flushRails();const [u,v]=at(x,y,a,0,sign*.127),[X,Y,W]=fitLine26.trim(u,v,a,l+.004,.246,false);wall(X,Y,a,W,.246,limestone,0,true)
    }else{flushRails();wall(...at(x,y,a,0,sign*.127),a,l+.004,.246,limestone,0,true)} // 겉면 = 밖의 벽선에서 4 mm 안(낮은 유리·메움과 같은 면에서 깜빡이지 않게). 전에는 바깥 1 cm 안, 중정 1.4 cm 밖
   }
   flushRails()
   // 중정 쪽 = 바닥부터 처마 밑까지 통유리(12/26). 밖과 같은 목록이라 자리·칸·문이 같음. 벽 낮춰 보기에서는 벽처럼 낮아짐
   if(window.COURT26_OPEN.has(f)&&p===data.plate[0])for(const q of window.COURT26_OPEN.glaze(f))for(const [v,m,name] of [[q.frame,C.mtl(GLASS26.frame),'중정 통유리 · 틀'],[q.glass,C.glass(),'중정 통유리']]){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
    const e=new T.Mesh(g,m);e.name=name;C.add(e);e.userData.wall18={x:q.x,y:q.y,a:q.a,outer:true}
   }
   // 열린 중정 쪽 앞 끝: 밖은 비스듬한 지붕 테가 내려와 개구부 위를 막음(이마). 안에도 같은 밑선으로 세움. 16층은 벽을 1.2 m까지만 그려 해당 없음(12/25)
   if([8,9,10,14].includes(f)&&p===data.plate[0])for(const span of window.COURT26_OPEN.spans(f)){
    const low=q=>q[2]-window.JYP_DATA.rim-h,T26=window.COURT26_OPEN.H,path=[]
    const flush26=()=>{
     const P=path.splice(0).filter((q,i,A)=>!i||hypot(q[0]-A[i-1][0],q[1]-A[i-1][1])>.003);if(P.length<2)return
     const J=window.JYP_DATA.inner,court=(x,y)=>{let c=false;for(let i=0,j=J.length-1;i<J.length;j=i++)if((J[i][1]>y)!==(J[j][1]>y)&&x<(J[j][0]-J[i][0])*(y-J[i][1])/(J[j][1]-J[i][1])+J[i][0])c=!c;return c}
     const nrm=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y);return [-y/l,x/l]},m=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2],n0=nrm(P[0],P[1]),side=court(m[0]+n0[0]*.02,m[1]+n0[1]*.02)?-1:1
     const off=P.map((q,i)=>{const A=nrm(P[max(0,i-1)],P[max(1,i)]),B=i<P.length-1?nrm(q,P[i+1]):A,k=side/max(.35,1+A[0]*B[0]+A[1]*B[1]);return [(A[0]+B[0])*k,(A[1]+B[1])*k]})
     const prism=(d0,d1,lo,hi,color)=>{
      const v=[],at3=(i,d,z)=>[P[i][0]+off[i][0]*d,h+z,-P[i][1]-off[i][1]*d]
      const quad=(a,b,c,d,o)=>{const u=b.map((t,i)=>t-a[i]),w=c.map((t,i)=>t-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];v.push(...n[0]*o[0]+n[1]*o[1]+n[2]*o[2]>0?[a,b,c,a,c,d].flat():[a,c,b,a,d,c].flat())}
      for(let i=1;i<P.length;i++){const k=i-1,o=[off[i][0],0,-off[i][1]],L=j=>lo(P[j])
       quad(at3(k,d0,L(k)),at3(i,d0,L(i)),at3(i,d0,hi),at3(k,d0,hi),o.map(t=>-t));quad(at3(k,d1,L(k)),at3(i,d1,L(i)),at3(i,d1,hi),at3(k,d1,hi),o)
       quad(at3(k,d0,hi),at3(i,d0,hi),at3(i,d1,hi),at3(k,d1,hi),[0,1,0]);quad(at3(k,d0,L(k)),at3(i,d0,L(i)),at3(i,d1,L(i)),at3(k,d1,L(k)),[0,-1,0])}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
      const e=new T.Mesh(g,C.mtl(color));C.add(e);e.userData.header195=e.userData.eave26=true;return e
     }
     const done=markWall18(m[0],m[1],atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]),true)
     prism(.004,.25,low,wallTop18-.046,limestone);prism(.003,.251,q=>max(low(q),wallTop18-.046),wallTop18,cap);done()
    }
    for(let i=1;i<span.length;i++){
     const A=span[i-1],B=span[i],a=low(A)-T26,b=low(B)-T26,cut=a*b<0?A.map((t,k)=>t+(B[k]-t)*a/(a-b)):null
     if(a<-.001){if(!path.length)path.push(A);path.push(cut??B)}
     if(cut){if(a<0)flush26();else path.push(cut,B)}else if(a>=-.001){flush26();if(b<-.001)path.push(A,B)}
    }
    flush26()
   }
   if(high)parapet14(sloped,sign)
   // 13층 중정: 기운 벽만 있어 밖의 벽선과 13~29 cm 떨어져 있었음 → 그 사이를 곧은 벽으로 채움
   if(f===13)for(const [x,y,a,l] of sloped)wall(...at(x,y,a,0,sign*.067),a,l+.004,.126,limestone,0,true)
  }
  for(let loop of data.bridges){
   if(northBridge195(f,loop)){
    // The café roof and 8F entrance are a continuous surface.
    continue
   }
   const [left,,right]=bounds(loop)
   const joint=i=>{
    const [x,y]=loop[i],[u,v]=loop[(i+1)%loop.length]
    return x===u&&(x===left||x===right)
   }
   const start=max(0,loop.findIndex((_,i)=>joint(i)))
   let points=[]
   for(let n=1;n<=loop.length;n++){
    const i=(start+n)%loop.length
    if(joint(i)){
     // 9~11층 아치 다리·9층 중정 다리: 밖과 같은 살대 난간(전에는 안에서만 유리 난간). 선은 밖과 같이 다리 끝에서 8 cm 안
     if(points.length>1&&f>=9&&f<=11){
      const up=y=>y===62?62.078:y===65.4?65.322:y<24?23.58:y-.08
      for(const q of window.COURT26_OPEN.metal(points.map(([x,y])=>[x,up(y)])))if(q[2]>=0)box(q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7])
     }else if(points.length>1)lifts18.guard(C,points,h+.008)
     points=[]
    }else{
     if(!points.length)points.push(loop[i])
     points.push(loop[(i+1)%loop.length])
    }
   }
  }
 }
 // R19.8. The open edge carries jambs and a header. Lowering a
 // partition removes the header together with its reveal.
 function frame198(x,y,w,top){
  const done=markWall18(x,y,a90,true)
  for(let s of [-1,1]){
   box(x,y+s*(w*.5+.058),0,.218,.112,top,'#514238')
   box(x,y+s*(w*.5+.058),0,.226,.026,top,gold)
  }
  done()
  const end=markWall18(x,y,a90,true)
  box(x,y,top,.237,w+.23,.155,'#514238').userData.header195=true
  box(x,y,top+.04,.245,w+.19,.026,gold).userData.header195=true
  end()
 }
 if(f===2){
  // 12/25: 3관 → 백화점 문틀 두 개(x 20, 22.5) 없앰
 }
 window.ANS_HOLES26={level:f,court:[],arch:[]} // 안팎 구멍 대조용(tools/glass_fit_check.py)
 if(f===7||f>=9&&f<=11)for(let x of [32.5,47.5]){
  frame198(x,63.7,3.4,2.65)
  window.ANS_HOLES26.arch.push([x,63.7,3.4,2.65])
  // 문 위 벽: 밖에는 아치 벽이 있는데 안에는 천장까지 비어 있었음(12/25 안팎 맞춤)
  wall(x+(x<40?-.12:.12),63.7,a90,3.4,.226,limestone,2.80,true)
 }
 if(f>1)window.Gate26.build(C,h,f) // 다리·하늘 마당·승강기 홀 유리 자동문(12/26). 자리 없는 층은 아무것도 안 함
 if(first)window.Show18?.wall(box,markWall18,wallTop18)
 if(!upper)for(let [x,y,a,l,type] of projected(outside,seal)){
  const [u,v]=at(x,y,a,0,.13)
  if(!type||type==="w")cut25(x,y,a,l)
  if(type==='deck'){pane(u,v,a,l,true);continue}
  if(f===7&&hasGlass195(x,y)){box(u,v,0,l+.012,.15,.49,limestone,a);continue}
  if(type==='w'){
   const done=markWall18(u,v,a,true)
   panel(u,v,wallTop18,l,.07,bronze,a)
   done()
  }else if(!type)wall(...at(x,y,a,0,.1255),a,l+.004,.243,limestone,0,true) // 겉면 = 밖의 벽선에서 4 mm 안
  else if(first&&window.ANS_DOORS26){
   // 문 위 벽: 밖에는 있는데 안에는 천장까지 뚫려 있었음(12/25 안팎 맞춤). 문 높이는 밖과 같은 표
   const e=entries.reduce((b,q)=>hypot(q[0]-x,q[1]-y)<hypot(b[0]-x,b[1]-y)?q:b),d=window.ANS_DOORS26().find(d=>abs(d.w-(e[2]-(e[3]==='g'?1.2:.1)))<.02&&d.k===e[3])
   if(d&&hypot(e[0]-x,e[1]-y)<e[2]&&d.top<wallTop18-.05)wall(...at(x,y,a,0,.1255),a,l+.004,.243,limestone,d.top-window.ANS_LIFT26,true)
  }
 }
 finishCut25()
 // Each height has its own list of apertures. The 3관 exit moved from y=50 to y=44.
 const courtHoles=k=>k===1?[[40,4,10.13,1],[60,58.45,1.10,1]]:
  k===4?[...PLAN.ports.map(([x,y,w])=>{const o=COURT26.port(x,y,w);return [o.x,o.y,o.w,1]}),[40,62,3.6,1],[55.7,12.88,1.9,1]/* 4층 마당 쪽 승강기 문 앞: 옛 두 칸 중 동쪽 칸(x 57.3) → 한 칸으로 맞춘 EV-C2 북쪽 문(x 55.7) */]:
  k>=5?[[20,54,3,1],[60,54,3,1],[40,62,3.6,1]]:[]
 window.ANS_HOLES26.court=upper?[]:courtHoles(f)
 // The two cinema lifts open south on 1F. Keep the wall continuous,
 // easing it around the shared landing and back into the surveyed arc.
 // The floor join and the mezzanine landing retain their own datums.
 const landingArc18=first?court.slice():PLAN.boundary.slice()
 for(let i=1;i<13;i++){
  const start=i<=6,p=start?PLAN.boundary[60]:[57.41,7.88],q=start?[55.46,7.55]:[58.93,8.30]
  const r=start?[56.24,7.52]:[58.66,10.32],end=start?[57.41,7.88]:PLAN.boundary[73]
  const t=start?i/6:(i-6)/7,s=1-t
  landingArc18[60+i]=p.map((v,j)=>s*s*s*v+3*s*s*t*q[j]+3*s*t*t*r[j]+t*t*t*end[j])
 }
 const courtPath26=first?null:COURT26.path(court)
 const inside=(k,z0,z1)=>{
  let current=k===f
  const ringK=k===1?landingArc18:current?court:COURT26.line(k),turn26=first?[]:ringK.map((p,i)=>{const A=ringK.at(i-1),B=ringK[(i+1)%ringK.length],t=((atan2(B[1]-p[1],B[0]-p[0])-atan2(p[1]-A[1],p[0]-A[0])+3*PI)%(2*PI))-PI;return [p,t>.25?.2605*Math.tan(t/2):0]}).filter(q=>q[1])
  const corner26=(X,Y)=>{for(const [p,e] of turn26)if(hypot(p[0]-X,p[1]-Y)<.004)return e;return 0}
  // 아래층의 긴 곧은 벽은 1 m씩 나눠, 이 층 바닥판 밑에 든 곳만 낮춤
  const parts26=projected(k===1?landingArc18:current?court:COURT26.line(k),courtHoles(k)).flatMap(q=>{const n=current||first||q[3]<1.5?1:Math.ceil(q[3]);return n<2?[q]:Array.from({length:n},(_,i)=>[...at(q[0],q[1],q[2],q[3]*((i+.5)/n-.5)),q[2],q[3]/n,q[4]])})
  for(let [x,y,a,l,gap] of parts26){
   // 중정 쪽 면을 14 mm 내밀어 바닥 판 끝을 덮음: 7 mm 삐져나온 바닥이 가는 흰 점선으로 보였음(12/24). 안쪽 면은 그대로.
   // 꺾인 모서리(주머니)는 벽 두께만큼 바깥이 비므로 두 벽 끝을 서로 물리게 늘림
   if(!first&&!gap){const e=[-1,1].map(k=>corner26(...at(x,y,a,k*l/2)));if(e[0]||e[1]){[x,y]=at(x,y,a,(e[1]-e[0])/2);l+=e[0]+e[1]}}
   const [u,v]=at(x,y,a,0,-.127)
   let z=gap?z0+(k===2?3.4:2.6):z0 // R19 #6. The 2F cinema deck is 1 m above the retail datum.
   if(z>z1)continue
   // 아래층 벽이 이 층 바닥판 밑에 있는 곳: 윗면이 바닥과 같은 높이라 얼룩으로 비침 → 6 cm 낮춤
   const z2=!current&&!first&&courtPath26.find(x,y)[1]>.15?z1-.06:z1
   if(current)wall(u,v,a,l+.014,.267,limestone,z,true)
   else box(u,v,z,l+.019,.267,z2-z,limestone,a)
   // 아래층 중정 문 구멍: 아래층 안쪽은 그리지 않아서 구멍 너머 건물 밖 잔디가 초록 조각으로 보였음 → 문 구멍 바깥 면을 벽 색 판으로 막음. 안쪽에 세우면 눈길이 판 밑(안 그린 바닥)으로 빠져 나감(12/25 자료로 확인)
   if(!current&&gap&&k>=4)box(...at(x,y,a,0,-.02),z0+.01,l+.02,.04,z-z0,'#DCCDB2',a)
   if(current&&!gap&&l>(first?1.5:.03)){
    box(...at(x,y,a,0,-.134),.002,l,.265,.095,bronze,a)/* 걸레받이는 복도 쪽만. 중정 쪽으로도 5 mm 나와, 아래층 마당에서 벽에 뜬 갈색 막대로 보였음(12/25) */
    // 12/24: 돌 이음 줄(높이 1.1 cm, 3 mm 튀어나옴)은 화면 점보다 가늘어 가로 흰 점선으로만 보였음 — 뺌
   }
  }
 }
 if(!upper&&!first)inside(f,0,wallTop18)
 // 야외 화면 벽감: 밖의 석벽은 +17.81 m부터 +30.81 m까지 뚫림 → 4층은 벽감 턱(0.8 m), 7층은 벽감 지붕(+30.83)이 바닥(+30.5)보다 0.33 m 높아, 층 보기에서는 바닥판 밑으로 눌러 그림(COURT26.trimIds)
 if(f===4)for(const [x,y,a,l] of projected(COURT26.poly,[]))if(y<20&&x>25.4&&x<54.6)box(...at(x,y,a,0,-.127),0,l+.019,.267,.8,limestone,a)

 // Through the atrium there is no pavement at 4F. Expose only the floors beneath
 // this cut, respecting lower-level bridge and door voids.
 if(!first&&!upper){
  // Only the current plan is loaded. Other floor datums are shared.
  for(let k=1;k<f;k++)inside(k,P.levels[k-1]-h,P.levels[k]-h)
  if(f>3)box(40,-4,-h-.35,10,16,.34,'#D8C7A8')
 }
 if(f<=3){
  // Cinema apron, with the stair and escalator apertures left unobstructed.
  const apron=shape11(C,court,[[27.46,36.04,7.56,10.24]],-.045,.27,'#CFC8BC')
  lifts18.cut(T,apron.geometry,bores18)
 }
 // R18. The three family-care rooms use the same surveyed edge data
 // as the retail fronts, but every partition on their boundary is solid.
 const nursed=zones.find(([,name])=>name.includes('수유실'))?.[2]?.[0]
 function nursingBoundary(x,y,a){
  if(!nursed)return false
  return nursed.some(([u,v],i)=>{
   const [X,Y]=nursed[(i+1)%nursed.length],dx=X-u,dy=Y-v,L=hypot(dx,dy)
   if(!L||abs(dy*cos(a)-dx*sin(a))>.08*L)return false
   const t=((x-u)*dx+(y-v)*dy)/L
   return t>=-.01&&t<=L+.01&&abs((x-u)*dy-(y-v)*dx)<.11*L
  })
 }
 // Original door returns and glazed fronts. NEVER use C.wall here, since its
 // walk obstacles belong to the independent ground-floor cinema pedestrian grid.
 for(let [X,Z,a,L,w,code] of (high&&!data.a20?wingEdges14(edges):edges)){
  if(first&&code==='gallery1911'&&!L)continue
  let [x,y]=PLAN.local(X,h,Z)
  // 2층 위 설비 샤프트(y 76.67)·비상용 승강기 통(y 75.2)의 바깥쪽 칸막이: 바로 뒤가 바깥벽 채움(solids)으로 꽉 차 있으면 겹친 벽이다. 앞벽을 낮춰 보면 이것만 낮은 쐐기 토막으로 남아 보여 그리지 않는다(12/25 눈검사)
  if(!first&&w>0&&L>1&&abs(sin(a))<.02&&(abs(y-76.67)<.02&&(code==='shaft'||f===14)||abs(y-75.2)<.01&&(code==='ev'||f===14)))continue
  // 계단실처럼 바깥벽에 붙은 칸막이가 건물 겉면보다 3 cm 나와 있어 외벽에 얇은 판과 검은 줄로 보였음 → 안쪽 면은 그대로, 겉면만 건물 안 1.2 cm로(12/25 눈검사)
  if(f>=2&&w>.05&&L>1)for(const k of [-1,1]){
   let d=0
   while(d<.12&&[-.42,0,.42].some(t=>!pip(...at(x,y,a,L*t,k*(w/2-d)),outside)))d+=.004
   if(d>0&&d<w-.03){d+=.012;[x,y]=at(x,y,a,0,-k*d/2);w-=d;info.skinTrim26=(info.skinTrim26||0)+1}
   if(f>7)continue
   // 중정 쪽: 환기 샤프트 벽이 중정 벽면보다 7 cm 나와 영화관 안에서 매달린 판으로 보였음 → 중정 벽 속으로
   let c26=0
   while(c26<.12&&[-.42,-.2,0,.2,.42].some(t=>pip(...at(x,y,a,L*t,k*(w/2-c26)),court)))c26+=.004
   if(c26>0&&c26<.116&&c26<w-.03){c26+=.012;[x,y]=at(x,y,a,0,-k*c26/2);w-=c26;info.courtTrim26=(info.courtTrim26||0)+1}
  }
  // 9층 서쪽 비상계단 앞벽(두께 160 mm, y 24) 속에 온전히 묻힌 10 cm 미만 톱니 조각은 그리지 않는다.
  if(f===9&&code==='shop'&&L<.1&&x>4&&x<8&&abs(y-23.974)<.007)continue
  if(data.a20){
   // B24 · 두 층 통 공간 둘레(보이드 가장자리) 벽은 세우지 않음 — 1.2 m 투명 유리 난간(아래 voids 반복)으로
   // 위·아래층이 서로 보이게(광수 12/19 19:35 "아래서도 위에서도 서로 볼 수 있게").
   // B24 · 벽 끝 마감(광수 지적 11): 칸막이 끝이 바깥벽(곡벽)·중정 벽 바로 앞(0.9 m 안)에서 끊겼으면 그 벽까지 늘려 틈 0
   // 부속실 문 옆 벽은 이미 외벽 속 50 mm까지 닿는다. 그리기에는 원 치수를 쓰고
   // 바닥의 접지 그림자와 보행 판정은 기존 연장 길이를 유지한다.
   const jamb14=f===14&&code==='partition14'&&abs(y-49)<.001&&abs(abs(x-40)-35.325)<.001&&abs(L-1.25)<.001?[x,y,a,L,w]:null
   if(w>=0&&L>.3){
    const loops=upper?data.plate:[outside,court],ux=cos(a),uy=sin(a)
    const hit=(px,py,dx,dy)=>{let best=Infinity
     for(const lp of loops)for(let i=0;i<lp.length;i++){const A=lp[i],B=lp[(i+1)%lp.length],ex=B[0]-A[0],ey=B[1]-A[1],den=dx*ey-dy*ex
      if(abs(den)<1e-9)continue
      const t=((A[0]-px)*ey-(A[1]-py)*ex)/den,u=((A[0]-px)*dy-(A[1]-py)*dx)/den
      if(t>-1e-4&&u>=-1e-6&&u<=1+1e-6&&t<best)best=t}
     return best}
    let e0=0,e1=0
    const t1=hit(x+ux*L/2,y+uy*L/2,ux,uy),t0=hit(x-ux*L/2,y-uy*L/2,-ux,-uy)
    // 양 끝 계단 옆 90 mm 칸막이는 외벽 132 mm 속에 전부 들어간다.
    // 도면과 보행 판정은 유지하고, 두 번째로 그려지던 몸체와 윗면만 생략한다.
    const stairReturn=f===14&&code==='partition14'&&abs(abs(x-40)-35.95)<.002&&abs(y-48.29)<.002
    if(stairReturn&&abs(L-1.42)<.002&&abs(w-.09)<.002&&abs(ux)<.001){
     stamp(x,y,L,w+.26,a,'rgba(55,36,22,.105)')
     continue
    }
    const far26=code==='shaft'&&f<=4&&abs(x-57.5)<.01?1.7:.9 // 환기 샤프트 서쪽 벽은 휜 중정 벽까지 1.4 m
    if(t1>.015&&t1<far26)e1=t1+.06
    if(t0>.015&&t0<far26)e0=t0+.06
    // 곡면 바깥벽에 비스듬히 닿는 칸막이는 늘린 끝의 모서리가 건물 겉면 밖으로 나와 외벽에 세로 띠로 보였음 → 두 모서리가 겉면 안에 들 때까지만 늘림(12/25 눈검사)
    if(f>=2&&f<=7)for(const k of [-1,1]){
     let e=k>0?e1:e0;if(!e)continue
     while(e>0&&[-1,1].some(s=>!pip(...at(x,y,a,k*(L/2+e+.012),s*(w/2+.012)),outside)))e-=.02
     e=max(0,e);if(e!==(k>0?e1:e0))info.endTrim26=(info.endTrim26||0)+1
     if(k>0)e1=e;else e0=e
    }
    if(e0||e1){x+=ux*(e1-e0)/2;y+=uy*(e1-e0)/2;L+=e0+e1;info.wallEnds24=(info.wallEnds24||0)+1}
   }
   if(w>=0&&void24(x,y,a,L)){C.obstacle(x,y,abs(L*cos(a))+.12,abs(L*sin(a))+.12);info.voidWalls24=(info.voidWalls24||0)+1;continue}
   if(w<0&&upper){
    // L2 12/20(도안팀 사진15·25 '유리 기둥이 벽 뚫음'): 유리 칸막이 끝이 바닥판 앞끝(앞 낮은 벽) 0.2 m 안이면 거기서 끝냄 — 끝 기둥이 낮춘 벽을 뚫고 서 있지 않게. 남는 길이 0.15 m 미만(꼭짓점 조각)은 안 세움
    const front24=Math.min(...data.plate.flat().map(q=>q[1])),ux=cos(a),uy=sin(a),near=(px,py,dx,dy)=>{let best=Infinity
     if(py>front24+.35)return Infinity   // 앞 낮은 벽(바닥판 앞끝) 근처 끝만 — 바깥 곡벽·중정 벽에 닿는 유리는 그대로
     for(const lp of data.plate)for(let i=0;i<lp.length;i++){const A=lp[i],B=lp[(i+1)%lp.length],ex=B[0]-A[0],ey=B[1]-A[1],den=dx*ey-dy*ex
      if(abs(den)<1e-9)continue
      const t=((A[0]-px)*ey-(A[1]-py)*ex)/den,u=((A[0]-px)*dy-(A[1]-py)*dx)/den
      if(t>-.3&&u>=-1e-6&&u<=1+1e-6&&abs(t)<abs(best))best=t}
     return best}
    const t1=near(x+ux*L/2,y+uy*L/2,ux,uy),t0=near(x-ux*L/2,y-uy*L/2,-ux,-uy)
    const c1=t1<.2?.2-t1:0,c0=t0<.2?.2-t0:0
    if(c0||c1){x+=ux*(c0-c1)/2;y+=uy*(c0-c1)/2;L-=c0+c1;info.paneTrim24=(info.paneTrim24||0)+1}
    if(L<.15)continue
   }
   if(jamb14)wall(...jamb14,'#E2DACB')
   // 14층 동·서 끝 벽: 바깥면이 메운 벽·유리와 거의 같은 면(0~5 mm)이라 얼룩졌다. 방 쪽 면은 그대로 두고 바깥면만 1 cm 들인다.
   else if(f===14&&code==='partition14'&&abs(abs(x-40)-35.95)<.001)wall(x+Math.sign(40-x)*.005,y,a,L,w-.01,'#E2DACB')
   else if(w<0)pane(x,y,a,L)
   else wall(x,y,a,L,w,code==='wc'?'#E4DCCD':code==='shaft'?'#CBC7BC':'#E2DACB')
   // 환기 샤프트(C-PS) 서쪽 0.37 m 토막: 이어진 북쪽 벽과 같이 낮아지게(혼자 기둥처럼 솟던 것, 12/25 눈검사)
   if(code==='shaft'&&L<.7&&abs(x-57.5)<.01){const g=C.groups.slice.children.at(-1)?.userData.wall18;if(g)g.a=0}
   if(L>.5)stamp(x,y,L,abs(w)+.26,a,'rgba(55,36,22,.105)')
   continue
  }
  if(!ring(x,y)&&!high&&!first)continue
  if(!first&&w<0&&nursingBoundary(x,y,a)){
   wall(x,y,a,L,.106,cream)
   continue
  }
  // The external stone reveals already occupy these two wall runs.
  if(f===11&&code==='wc'&&abs(abs(x-40)-35.95)<.001&&abs(y-32)<.001)continue
  if(f===11&&code==='wc'&&abs(y-30)<.001)continue
  if(f===11&&code==='wc'&&abs(y-34)<.001&&abs(abs(x-40)-35.85)<.001)continue
  if(f===11&&code==='wc'&&abs(abs(x-40)-29.50)<.001&&abs(y-34.4)<.001){
   wall(x,34.419,a,3.952,.082,"#E4DCCD");continue
  }
  if(first&&(code==='clear1910'||code==='gallery1911')){
   // The backing of the recessed fire station is structural. The rest
   // of a shared corridor edge is visible through clear laminated panes.
   ;(info.gallery1911??=[]).push([X,Z,L])
   const end=markWall18(x,y,a),metal='#AD9873'
   box(x,y,.036,L-.072,.021,2.327,glass,a)
   for(let d of [-1,1]){
    box(...at(x,y,a,d*(L-.043)*.5),0,.041,.067,2.40,metal,a)
    if(L>1.25)box(...at(x,y,a,d*L/6),.04,.014,.034,2.319,'#CAC6B7',a)
   }
   for(let Y of [0,2.36])box(x,y,Y,L,.069,.04,metal,a)
   // Keep the fire case off the glass. Only the metal recess and its
   // own anchor are opaque, no freestanding wall stubs.
   if(code==='gallery1911'){
    const stations=[[-44.6,269.72,330.28,0],[-31,268.98,331.02,1],[-6,269.55,330.45,1]]
    const row=stations.find(([z])=>abs(z-Z)<.001)
    if(row)box(row[X<300?1:2]-260,y,.03,row[3]?.68:.41,.177,1.32,'#8F8982',a)
    if(X===315.5)box(x,2,.03,.18,.68,1.32,'#8F8982',a)
   }
   end();continue
  }
  if(code==='voidrail18'){pane(x,y,a,L,true);continue}
  if(code==='hatch197'){
   // Below the counter is solid. A clear serving opening is cut above its bronze sill.
   const done=markWall18(x,y,a)
   box(x,y,0,L,.084,.811,'#DDCEB9',a)
   box(x,y,.811,L,.089,.043,bronze,a)
   box(x,y,.854,L,.115,.037,'#EADECD',a)
   for(const s of [-1,1])box(...at(x,y,a,s*(L-.027)/2),.89,.027,.089,1.311,bronze,a)
   done()
   wall(x,y,a,L,.084,'#E2DACB',2.2)
   continue
  }
  if(f===17&&code==='servery195')continue
  if(high&&!data.a20){wingWall14(x,y,a,L,abs(w),code==="wc");continue}
  // Do not run the exposed end of a jamb or the foot of a glazing
  // mullion through the stone skin. Only the visible return length is
  // scribed to the shell. All plan axes and openings stay unchanged.
  if(first&&code!=="wc"&&(x<19||x>61||y<6)){
   const side=(w<0?.124:w+.007)/2
   const limit=sign=>{
    const clear=s=>[-side,0,side].every(v=>pip(...at(x,y,a,sign*(L/2-s),v),outside))
    if(clear(-.045))return 0
    if(!clear(Math.min(L/2,.65)))return 0
    let lo=-.045,hi=Math.min(L/2,.65)
    for(let i=0;i<10;i++){let t=(lo+hi)*.5;if(clear(t))hi=t;else lo=t}
    return hi+.046
   }
   const left=limit(-1),right=limit(1)
   if(left+right>0){
    const len=L-left-right,[u,v]=at(x,y,a,(left-right)/2)
    if(len>.025){
     if(w<0)pane(u,v,a,len)
     else wall(u,v,a,len,w,'#E2DACB')
     if(len>.7)stamp(u,v,len,w+.34,a,'rgba(43,30,22,.12)')
    }
    continue
   }
  }
  if(code==="wc")wall(x,y,a,L,.082,"#E4DCCD")
  else if(w<0)pane(x,y,a,L)
  else wall(x,y,a,L,w,'#E2DACB')
  if(L>.7)stamp(x,y,L,w+.34,a,'rgba(43,30,22,.12)')
 }
 // A through-opening has a threshold, not a pair of freestanding posts.
 // The CAD door axes and every cut remain untouched. Attach decorative
 // trim only at jambs backed by a real wall or glazing return.
 const support14=(x,y)=>edges.some(([X,Z,a,L,w])=>{
  let u=x-(X-260),v=y-(18-Z)
  return abs(u*cos(a)+v*sin(a))<L/2+.035&&abs(v*cos(a)-u*sin(a))<abs(w)/2+.04
 })
 function markDoor195(x,y,a){
  const group=C.groups.slice,start=group.children.length
  return ()=>{const panels=group.children.slice(start),shared=globalThis.Cart34?.card(C,f,x,y,a,panels);globalThis.Service38A3?.card?.(C,f,x,y,a,panels,shared);
   if(f===12&&globalThis.ANSArm41){
    const X=Math.round((260+x)*100)/100,Z=Math.round((18-y)*100)/100
    const map=globalThis.ANSArm41.leaves??=new Map(),key='12F|'+X+'|'+Z
    const leaf=C.doors?.find(d=>d.kind==='fire'&&typeof d.setOpen==='function'&&Math.hypot(d.x-x,d.y-y)<.015)
    if(leaf)map.set(key,leaf);else map.delete(key)
   }for(let i=start;i<group.children.length;i++)if(!group.children[i].userData.header195)group.children[i].userData.door195=true}
 }
 // 키 큰 장과 벽 사이 6~7 cm: 장 양 끝에 마감 띠(12/25 "벽마다 벌어져") [가운데X, 가운데Z, 폭, 깊이, 높이]
 for(const [X,Z,W,D,H] of ({3:[[291.635,21.312,.045,.062,2.39],[292.185,21.312,.045,.062,2.39]],5:[[291.635,21.312,.04,.06,2.37],[292.06,21.312,.04,.06,2.37]],8:[[325.605,-44.484,.045,.072,2.19],[326.052,-44.484,.045,.072,2.19]],9:[[325.605,-44.485,.045,.07,2.19],[326.05,-44.485,.045,.07,2.19]]})[f]||[])box(X-260,18-Z,0,W,D,H,'#6E5A45')
 for(const [X,Z,a,w,k,issuer197] of doors){
  if(f===7&&k==='open'&&X===300&&Z===-47)continue // 12/25: 아치 데크 유리문(북 3 m 앞)과 겹치던 혼자 선 문틀 뺌. 간판·유도등은 유리문 위로
  if(f===16&&data.deck25&&String(issuer197).startsWith('a25/'))continue
  if(issuer197==="wc197"||issuer197==="front197")continue
  if(first&&issuer197==='hall199'){// 승강기 홀 자동문도 같은 막이(벽 속 1 cm ~ 유리 문짝 뒤 16 cm)
   if(k==='auto'){const [x,y]=PLAN.local(X,h,Z),q=abs(at(x,y,a,0,.1)[0]-40)<abs(x-40)?.125:-.125,done=markDoor195(x,y,a);for(const s of [-1,1])box(...at(x,y,a,s*(w/2+.02),q),.002,.04,.07,2.31,bronze,a);done()}
   continue
  }
  const H=2.23
  const [x,y]=PLAN.local(X,h,Z)
  if(data.a20){
   if(k==='ev')continue
   const close20=markDoor195(x,y,a),isOpen=k==='open'||k==='wc'
   for(const s of [-1,1])box(...at(x,y,a,s*(w/2+.021)),0,.042,.177,isOpen?2.43:H,'#6E5A45',a)
   if(!isOpen&&k!=='slide'&&!globalThis.supply33?.kitchens33?.[f+'F']?.staffDoor?.(issuer197,X,Z)){
    const double=w>1.29
    box(x,y,0,w-.012,.075,H-.02,k==='card'?'#767F7C':'#8A806E',a)
    if(double)box(x,y,.01,.022,.08,H-.026,dark,a)
    for(const j of double?[-1,1]:[1])box(...at(x,y,a,j*(double?.14:w/2-.132)),.83,.042,.147,.32,gold,a)
   }
   if(k==='fire'&&!first)for(const side of [-1,1]){
    C.text('방화문',...at(x,y,a,.24*w,-side*.041),h+1.58,.313,.102,side>0?a:a+PI)
   }
   if(isOpen)stamp(x,y,w,.094,a,gold)
   box(x,y,isOpen?2.43:H,w+.084,.174,.054,bronze,a)
   close20()
   if(k==='open'&&data.retail20?.some(t=>t.id===issuer197||hypot(t.door[0]-x,t.door[1]-y)<.03)){
    const done=markWall18(x,y,a);box(x,y,2.484,w,.026,wallTop18-2.485,glass,a);done()
   }else wall(x,y,a,w,.135,'#E2DACB',isOpen?2.484:H+.054)
   continue
  }
  if(first?issuer197==='nursing199':k==='open'&&nursingBoundary(x,y,a)){
   const close18=markDoor195(x,y,a)
   // Opaque paired leaves, two faces with flush returns and pulls.
   const post=.038,leaf=w/2-post
   for(let side of [-1,1]){
    box(...at(x,y,a,side*(w-post)/2),0,post,.132,2.266,bronze,a)
    box(...at(x,y,a,side*leaf/2),.009,leaf,.054,2.226,walnut,a)
    box(...at(x,y,a,side*leaf/2),.036,leaf-.02,.061,.095,bronze,a)
    box(...at(x,y,a,side*.082),.858,.026,.155,.324,gold,a)
    C.text('수유실',...at(x,y,a,leaf/2,side*.031),h+1.456,.396,.124,a+(side>0?PI:0),cream,walnut)
   }
   box(x,y,2.235,w,.13,.058,bronze,a)
   wall(x,y,a,w,.106,cream,2.293)
   close18()
   continue
  }
  if(f===17&&((k==='card'&&abs(X-272.36)<.001&&abs(Z+49.15)<.001)||(k==='fire'&&abs(X-275.2)<.001&&abs(Z+48.8)<.001)))continue
  if(f===17&&k==='slide'&&(abs(x-73.2)<.01||abs(x-72.1)<.01&&abs(y-65.6)<.01)){
   // Clear through 2.35 m. All moving leaves and handles live in wc13.
   const close=markWall18(x,y,a),head=2.368
   box(x,y,head,w,.10,wallTop18-head-.012,'#E4DCCD',a)
   box(x,y,wallTop18-.012,w,.11,.012,'#574E43',a)
   close();for(const o of C.groups.slice.children.slice(-2))o.userData.header195=true;continue
  }
  if(k!=='ev'&&k!=='open'&&k!=='wc'&&![-1,1].some(j=>support14(...at(x,y,a,j*w/2)))){
   // A floating leaf has no structural return. Keep the passage open.
   ;(info.unframed18??=[]).push([X,Z,k]);continue
  }
  if(k==='ev')continue // one coordinated set of landing and car leaves, including upper floors
  if(high){const close18=markDoor195(x,y,a);door13(x,y,a,w,k);close18();continue}
  if(!first&&!ring(x,y)||k==="wc")continue
  // The exterior fire door in the inherited schedule is completely buried
  // in the facade. Keep the schedule, omit only its false outside hardware.
  if(k==='fire'&&abs(abs(x-40)-35.95)<.001&&abs(Z+16.31)<.01)continue
  const close18=markDoor195(x,y,a)
  // Two card doors at each staff turn. Slim frames stay within the new partitions.
  const cornerDoors1910=f>=2&&f<=6&&k==='card'&&w===.95&&(
   abs(abs(X-300)-32.59)<.001&&abs(Z+50.215)<.001||abs(abs(X-300)-31.525)<.001&&abs(Z+51.98)<.001)
  if(cornerDoors1910){
   for(const j of [-1,1])box(...at(x,y,a,j*(w/2-.0125)),0,.025,.086,H,bronze,a)
   box(x,y,0,w-.056,.048,H-.024,'#6B6E72',a)
   box(x,y,H-.024,w-.056,.05,.024,cap,a)
   box(...at(x,y,a,w/2-.135),.79,.031,.086,.33,gold,a)
   close18();continue
  }
  for(let j of [-1,1]){
   const [u,v]=at(x,y,a,j*w/2)
   if(k==='open'){
    if(!support14(u,v))continue
    if(abs(x-30.54)<.01&&abs(Z-17.67)<.01)continue // flush EV return
    if(abs(abs(x-40)-25.5)<.015&&abs(Z+29.5)<.01&&v<47)continue
    if(abs(X-312.02)<.01&&abs(Z-16.47)<.01)continue
   }
   if(k==='card'&&abs(Z+42.5)<.01&&abs(abs(x-40)-25.24)<.01&&!support14(u,v))continue
   box(...at(x,y,a,j*(w/2-.025)),0,.05,.204,H,k==='ev'?chrome:bronze,a)
  }
  if(k==='open'){stamp(x,y,w,.11,a,gold);close18();continue}
  if(first&&(k==='fire'||k==='card'))wall(x,y,a,w,.2,'#E2DACB',H)
  const split=k==='ev'||w>1.5
  box(x,y,0,w-.055,.066,H-.024,k==='ev'?bronze:'#6B6E72',a)
  box(x,y,H-.024,w-.055,.07,.024,cap,a)
  if(split)box(x,y,0,.019,.083,H,dark,a)
  if(k!=='ev')for(let j of (split?[-1,1]:[1]))box(...at(x,y,a,j*(split?.103:w/2-.135)),.79,.031,.16,.33,gold,a)
  close18()
 }
 // Retail stair 1910. All walks use world X/Z and height relative to this storey.
 info.stair1910=[]
 for(const P of stairTowers1910){
  // B24: 손잡이는 rails24(양쪽·끊김 없음·끝 수평)로 새로 그림 — 옛 rod(한쪽·층계참 끊김·갈고리 끝)는 그리지 않음.
  const own24=!P.transfer
  const kids26=[C.groups.slice,C.groups.sliceLid].map(g=>[g,g?g.children.length:0])
  const stats=window.Stair1910.draw(P,{
   box:(X,Z,T,W,D,H,col)=>box(X-260,18-Z,T,W,D,H,col),
   rod:(X,Z,T,U,V,H,r,col)=>{if(!own24)C.bar(X-260,18-Z,h+T,U-260,18-V,h+H,r,col,6)},
   label:(X,Z,T,message,angle)=>{
    const sign=C.text(message,X-260,18-Z,h+T,1.06,.35,'U',cream,navy)
    sign.rotation.z=angle
   },
   overhead:fn=>lid(fn)
  })
  if(own24)stats.rails24=rails24(P,(X,Z,T,U,V,H,r,col)=>C.bar(X-260,18-Z,h+T,U-260,18-V,h+H,r,col,8),fn=>lid(fn),f<=1?3.60:Infinity)
  for(const [g,k] of kids26)for(const o of (g?.children||[]).slice(k))o.userData.stair26=true
  info.stair1910.push({id:P.id,up:P.up,down:P.down,opening:P.holes,stats,clear:P.clear,pass:P.pass})
  if(f===17&&P.up){
   const U=P.up,H=window.ANS17.roof
   ;(info.stairs196??=[]).push({id:P.id,from:h,to:H,flights:U.flights,count:U.steps*U.flights,tread:U.going,rise:U.dy,landing:[P.id==='A'?285.2:314.8,H,-48.8]})
  }
 }
 // A single world grid in metres. The offline survey excludes glazing, doors,
 // circulation, reserved fixtures and open wells before the floor is packaged.
 const posts={"1F":[[273.9,-10.3]],"2F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"3F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"4F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"5F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"6F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-46.3],[327.9,-28.3]],"7F":[[273.9,-28.3],[273.9,-10.3],[291.9,-46.3],[300.9,16.7],[309.9,-55.3],[309.9,-46.3],[327.9,-28.3]],"8F":[[273.9,-28.3],[273.9,-10.3],[327.9,-28.3]],"9F":[[273.9,-28.3],[273.9,-10.3],[327.9,-28.3]],"10F":[[273.9,-28.3],[273.9,-10.3],[327.9,-28.3]],"11F":[[273.9,-28.3],[327.9,-28.3]],"12F":[[273.9,-37.3],[273.9,-28.3],[327.9,-37.3],[327.9,-28.3]],"13F":[[273.9,-28.3],[291.9,-46.3],[309.9,-46.3],[327.9,-28.3]],"14F":[[291.9,-46.3],[309.9,-46.3]],"15F":[[291.9,-46.3],[309.9,-46.3]],"16F":[[291.9,-46.3],[309.9,-46.3]],"17F":[[291.9,-46.3]]}
 const gridLog20=(window.gridQA20??={})[level]=[]
 const occupied=[]
 const blocked=(x,y,r)=>occupied.some(([u,v,R])=>hypot(x-u,y-v)<r+R)
 const clearDoor=(x,y,c)=>!doors.some(([X,Z,a,w])=>{
  let [u,v]=PLAN.local(X,h,Z),dx=x-u,dy=y-v
  return abs(dx*cos(a)+dy*sin(a))<w*.5+c&&abs(dx*sin(a)-dy*cos(a))<c+1.25
 })
 for(const [X,Z]of vip17?[]:posts[level]||[]){
  const x=X-260,front=window.Shops26?.way41f?.post(f,x,18-Z),y=front??(18-Z)
  if(!ring(x,y)||!clearDoor(x,y,.7)||zones.some(([,,p])=>fits(x,y,p)))continue
  function soffit20(x,y){
   if(!data.roof20)return wallTop18
   const {positions:P,index:I}=data.roof20
   for(let i=0;i<I.length;i+=3){
    const j=3*I[i],k=3*I[i+1],l=3*I[i+2],X=x-P[j],Y=y-P[j+1],a=P[k]-P[j],b=P[k+1]-P[j+1],u=P[l]-P[j],v=P[l+1]-P[j+1],det=a*v-b*u
    if(abs(det)<1e-7)continue
    const s=(X*v-Y*u)/det,t=(a*Y-b*X)/det
    if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)return P[j+2]*(1-s-t)+s*P[k+2]+t*P[l+2]
   }
   return 0
  }
  const H=soffit20(x,y)
  if(H<2.6||[0,1,2,3].some(i=>abs(soffit20(x+.4*cos(i*a90),y+.4*sin(i*a90))-H)>.018))continue
  // 좁은 곳은 몸통·머리·받침 네 단을 유지하고 발치의 돌출 폭만 줄인다.
  const slim=front!=null,R=slim?.41:.65
  occupied.push([x,y,R]);field(x,y,2.1,2.1,0,R,true)
  cyl(x,y,0,slim?.365:.54,.115,bronze,16);cyl(x,y,.115,slim?.34:.482,.26,walnut,16)
  cyl(x,y,.375,slim?.4:.635,.069,oak,18);cyl(x,y,.444,slim?.384:.609,.024,'#CBAD84',18)
  cyl(x,y,.468,.318,H-.533,cream,14).userData.column18=true
  cyl(x,y,.468,.329,.036,gold,14)
  cyl(x,y,H-.065,.345,.065,bronze,14).userData.column18=true
  info.columns++;gridLog20.push([X,front==null?Z:18-y,H])
 }
 if(data.a20){
  // Zones of type "wall" are filled solids, including curved residual spaces.
  function shape20([outline,...holes]){
   const path=new T.Shape(pts(outline))
   for(const hole of holes)path.holes.push(new T.Path(pts(hole)))
   return path
  }
  const piles26=(f>=10&&f<=14||f===16||f===17)?new Map():null
  const mid26=piles26?(Math.min(...data.plate.flat().map(q=>q[1]))+78)/2:0
  function collect26(v,p,cap){
   const near41=north41.length&&p[0].some(([x,y])=>coreWall41(x,y))
   const side=p[0][0][1]>mid26?1:0,k=side+2*cap+(near41?6:0)
   if(!piles26.has(k))piles26.set(k,{parts:[],tag:{outer:true,x:p[0][0][0],y:p[0][0][1],a:0,north41:!!near41}})
   const g=v.index?v.toNonIndexed():v
   const bin=piles26.get(k)
   bin.parts.push(g.attributes)
   if(f!==14){v.computeBoundingSphere();(bin.ranges??=[]).push([v.boundingSphere,g.attributes.position.count])}
   if(g!==v)g.dispose()
   v.dispose()
  }
  // 채운 벽(따로 노는 재질)과 상자 벽(coating12)은 색은 같은데 둘레 빛 몫이 달라, 한 벽에서 밝은 칸·어두운 칸으로 갈렸음 → 같은 몫으로(12/25 눈검사 I2)
  const fill26=C.mtl(f===13||f===14?WALLS:limestone).clone()
  fill26.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=.68;')}
  fill26.customProgramCacheKey=()=>'fill26'
  // 2~7층: 건물 겉면 쪽은 바깥 돌벽과 같은 밝기라야 한 벽으로 보임(안쪽 면만 낮춤) — 겉면인지는 uv.x로 적어 둠(12/25 눈검사 I1)
  if(f>=2&&f<=7){
   fill26.onBeforeCompile=sh=>{
    sh.vertexShader='varying float skin26;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskin26=uv.x;')
    sh.fragmentShader='varying float skin26;\n'+sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\nif(skin26<.5)reflectedLight.indirectDiffuse*=.68;')
   }
   fill26.customProgramCacheKey=()=>'fill26skin'
  }
  for(let p of data.solids){
   // 14층 계단 옆 50 mm 메움은 돌벽이 끝나는 유리 경계부터만 남긴다.
   // 원 도면은 수정하지 않는다. 잘린 교점은 양쪽 모두 외곽선의 원래 선분 위에 둔다.
   if(f===14&&p.length===1){
    const ring=p[0],[l,b,r]=bounds(ring)
    if(abs(b-47.55)<.001&&r-l<.051&&(l<4.001||r>75.999)){
     const stop=l<5?49.049:49.538,keep=[]
     for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length]
      if(y>=stop)keep.push(ring[i])
      if((y<stop&&v>stop)||(v<stop&&y>stop))keep.push([x+(u-x)*(stop-y)/(v-y),stop])
     }
     if(keep.length<3)continue
     p=[keep]
    }
   }
   // 2~9층: 비상계단 앞벽(도면 y 23.92~24.08) 속에 남은 톱니 조각은 그리지 않는다.
   // 그 벽이 낮춰질 때 이 조각만 제 높이로 남아 세로 줄무늬로 보였다. 메움은 벽 속(y 24.02)에서 끝낸다.
   if(f>=2&&f<=9&&p.length===1){
    const ring=p[0],b=bounds(ring)[1],stop=24.02,keep=[]
    if(b>23.9&&b<23.9999){
     for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length]
      if(y>=stop)keep.push(ring[i])
      if((y<stop&&v>stop)||(v<stop&&y>stop))keep.push([x+(u-x)*(stop-y)/(v-y),stop])
     }
     if(keep.length<3)continue
     p=[keep]
    }
   }
   // 10층 이상 서쪽 승강기 홀 북쪽 창 앞: 바깥벽 안쪽에 한 겹 더 선 메움(동쪽에는 없음)이라 그리지 않는다. 벽이 낮춰져도 혼자 높게 남아 창과 바닥을 가렸다.
   if(piles26&&p.length===1){const q=bounds(p[0]);if(q[0]>26.29&&q[2]<28.01&&q[1]>77&&q[3]<77.4)continue}
   // 13층 W2·E2 승강기(12층이 끝): 통로 꼭대기 칸. 막힌 덩이로 덮지 않고 다른 층처럼 벽 테두리 + 어두운 통로로(12/25)
   if(f===13&&p.length===1){
    const [l,b,r,t]=bounds(p[0])
    if(abs(b-41.59)<.03&&abs(r-l-2.5)<.03||p.length===1&&abs(r-l-4)<.12&&abs(t-b-4)<.6){ // 승강로 옆 지붕 밑 4×4 m 덩이도 같게
     const g=.12
     // 12/25 F4: 안쪽 구멍을 네모로 뚫으면 둥글린 바깥 모서리(서북·동북)에서 구멍 꼭짓점이 바깥선 밖으로 8 cm 나가 윗면이 갈색 세모로 깨졌음 → 바깥선을 0.12 m 안으로 들인 모양으로 뚫음
     const R0=p[0],tw=Math.sign(R0.reduce((s,q,i)=>{const w=R0[(i+1)%R0.length];return s+q[0]*w[1]-w[0]*q[1]},0))||1
     const half26=(poly,nx,ny,d)=>{const out=[];for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length],da=A[0]*nx+A[1]*ny-d,db=B[0]*nx+B[1]*ny-d
       if(da>=0)out.push(A);if(da*db<0){const k=da/(da-db);out.push([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k])}}return out}
     let hole=[[l+g,b+g],[r-g,b+g],[r-g,t-g],[l+g,t-g]]
     for(let i=0;i<R0.length;i++){const A=R0[i],B=R0[(i+1)%R0.length],L=hypot(B[0]-A[0],B[1]-A[1]);if(L<.02)continue
      const nx=-(B[1]-A[1])/L*tw,ny=(B[0]-A[0])/L*tw;hole=half26(hole,nx,ny,A[0]*nx+A[1]*ny+g);if(hole.length<3)break}
     if(hole.length>=3){
      p=[p[0],hole]
      const dark26=new T.ShapeGeometry(new T.Shape(pts(hole)));dark26.rotateX(-a90);dark26.translate(0,h+1.35/* 라운지 쪽 붉은 허리벽이 안으로 비치지 않게 */,0)
      C.add(new T.Mesh(dark26,C.mtl('#A69A88'))) // 통로 속: 새까만 네모 → 다른 층 승강기 통로 돌색(12/27)
     }
    }
   }
   // 2~7층: 메움의 바깥면이 건물 겉면과 0.4 mm 차이로 겹쳐, 자른 자리 아래 1 m가 세로 줄·점무늬로 깨졌음 → 겉면 쪽 꼭짓점만 4 mm 밖으로(12/25 눈검사)
   if(f>=2&&f<=7)p=p.map(ring=>ring.map(([x,y])=>{
    for(let i=0;i<outside.length;i++){
     const [u,v]=outside[i],[U,V]=outside[(i+1)%outside.length],X=U-u,Y=V-v,L=hypot(X,Y);if(L<1e-6)continue
     const t=((x-u)*X+(y-v)*Y)/L,d=((x-u)*Y-(y-v)*X)/L
     if(t<-.002||t>L+.002||abs(d)>.006)continue
     const k=pip((u+U)/2+Y/L*.03,(v+V)/2-X/L*.03,outside)?-1:1
     return [x+Y/L*k*(.004-d*k),y-X/L*k*(.004-d*k)]
    }
    return [x,y]
   }))
   const volume=new T.ExtrudeGeometry(shape20(p),{depth:wallTop18-.015,bevelEnabled:false,steps:1})
   volume.rotateX(-a90);volume.translate(0,h+.015,0)
   if(f>=2&&f<=7){
    const P=volume.attributes.position,uv=volume.attributes.uv
    const skin=i=>{const x=P.getX(i),y=-P.getZ(i);return outside.some(([u,v],k)=>{const [U,V]=outside[(k+1)%outside.length],X=U-u,Y=V-v,L=hypot(X,Y);if(L<1e-6)return false
     const t=((x-u)*X+(y-v)*Y)/L;return t>-.01&&t<L+.01&&abs((x-u)*Y-(y-v)*X)/L<.012})}
    for(let i=0;i<P.count;i+=3){
     const flat=abs(P.getY(i)-P.getY(i+1))+abs(P.getY(i)-P.getY(i+2))<.001,on=!flat&&skin(i)&&skin(i+1)&&skin(i+2)?1:0
     for(let j=0;j<3;j++)uv.setXY(i+j,on,0)
    }
   }
   if(piles26){
    const lid26=new T.ShapeGeometry(shape20(p))
    lid26.rotateX(-a90);lid26.translate(0,h+wallTop18+.004,0)
    collect26(volume,p,0);collect26(lid26,p,1)
    // 13층 경사 지붕 밑 막힌 덩이(4×4 m): 윗면이 통째로 벽 윗단 색이라 큰 갈색 네모로 보였음 → 테두리만 벽 윗단, 안쪽은 지붕 돌색(12/25)
    const R26=p[0],turn26=R26.reduce((s,q,i)=>{const r=R26[(i+1)%R26.length];return s+q[0]*r[1]-r[0]*q[1]},0)/2
    if(p.length===1&&abs(turn26)>4){
     const ring=R26.filter((q,i)=>{const r=R26[(i+1)%R26.length];return hypot(q[0]-r[0],q[1]-r[1])>.004}),n=ring.length,g=.12*Math.sign(turn26)
     const inner=ring.map((q,i)=>{const u=ring[(i+n-1)%n],v=ring[(i+1)%n],A=hypot(q[0]-u[0],q[1]-u[1]),B=hypot(v[0]-q[0],v[1]-q[1])
      const a=[-(q[1]-u[1])/A,(q[0]-u[0])/A],b=[-(v[1]-q[1])/B,(v[0]-q[0])/B],m=max(.5,1+a[0]*b[0]+a[1]*b[1]);return [q[0]+g*(a[0]+b[0])/m,q[1]+g*(a[1]+b[1])/m]})
     const top=new T.ShapeGeometry(new T.Shape(pts(inner)));top.rotateX(-a90);top.translate(0,h+wallTop18+.009,0);collect26(top,p,2)
    }
    info.wallCaps++;continue
   }
   const m=C.add(new T.Mesh(volume,fill26),true)
   m.name='R20 · 바깥벽 채움'
   m.userData.wall18={outer:true,x:p[0][0][0],y:p[0][0][1],a:0}
   const upper=new T.ShapeGeometry(shape20(p));upper.rotateX(-a90);upper.translate(0,h+wallTop18+.004,0)
   C.add(new T.Mesh(upper,C.mtl(cap)),true).userData.wall18=m.userData.wall18
   info.wallCaps++
  }
  roofCut26(C,T,f,h)
  if(piles26)for(const [k,{parts,tag,ranges}] of piles26){
   const g=new T.BufferGeometry()
   for(const field of ['position','normal','uv']){
    const a=parts.map(p=>p[field]),data26=new Float32Array(a.reduce((r,q)=>r+q.array.length,0))
    let i=0;for(const q of a){data26.set(q.array,i);i+=q.array.length}
    g.setAttribute(field,new T.BufferAttribute(data26,a[0].itemSize))
   }
   const mesh=C.add(new T.Mesh(g,k%6<2?fill26:C.mtl(k%6<4?cap:'#CBBDA4')),true)
   if(k%6<2)mesh.name='R20 · 바깥벽 채움'
   mesh.userData.wall18=tag
   if(ranges)(C.wallParts26??=[]).push({mesh,ranges})
  }
  for(const [p] of data.voids){
   for(let i=0;i<p.length;i++){
    const [x,y]=p[i],[u,v]=p[(i+1)%p.length]
    let a=x,b=u
    if(f===12&&abs(y-v)<.001){
     if(abs(y-60.5)<.01&&min(x,u)<9){a=max(x,9.6);b=max(u,9.6)}
     if(abs(y-51.4)<.01&&max(x,u)>67){a=min(x,67.5);b=min(u,67.5)}
    }
    if(hypot(b-a,v-y)<.015)continue
    lifts18.guard(C,[[a,y],[b,v]],h+.01,1.19)
    box((a+b)/2,(y+v)/2,1.202,hypot(b-a,v-y)+.02,.07,.042,bronze,atan2(v-y,b-a))
   }
  }
  wc13(C,level,h)
  C.layer('slice')
  const counters={extinguisher:0,hydrant:0,alarm:0,sprinkler:0,detector:0,exit:0,emergency:0,smoke:0,fireDoor:0,shutter:0}
  const safety=[],fireGlow=C.glow('#E8FFF4',.93),ceiling=wallTop18-.08
  for(const [X,Z,a,w,k,id]of vip17?[]:doors){
   const x=X-260,y=18-Z
   if(f===7&&k==='open'&&X===300&&Z===-47)continue
   if(k==='fire'||k==='card'){
    if(k==='fire')counters.fireDoor++
    // Accept a door only if one side opens into a stair or its own
    // vestibule. The separate fire-service lift lobby has no stair.
    const stair22=k==='fire'&&cores.some(([type,,name,p])=>
      (type==='stair'||type==='vest'&&name==='부속실')&&
      [-.14,.14].some(t=>pip(x+sin(a)*t,y-cos(a)*t,p)))
    if(stair22){
     const close=markDoor195(x,y,a)
     // B24 · 피난구 유도등은 전 층 한 모양(사람 그림 초록 판, 광수 지적 4 — 글자 EXIT 판과 섞이지 않게)
     window.Sign26?.here(C,h+2.4,x,y)||box(x,y,2.32,.406,.17,.17,'#F4F1EA',a)
     for(const j of [-1,1])C.exit(...at(x,y,a,0,j*.087),h+2.405,a+(j>0?PI:0))
     close()
     counters.exit++
    }else if(k==='card'&&!(f===16&&data.deck25)&&!(f===14&&/^14F-(15|13|02|09|05|SW|SE)$/.test(id))){
     const q22=data.zones[data.zoneIDs.indexOf(id)],store22=q22?.[0]==='store'||/창고/.test(q22?.[1]||'')
     const text22=store22?'창고':'STAFF ONLY',w22=store22?.274:.342
     const close=markDoor195(x,y,a)
     box(x,y,2.392-w22/6-.01,w22+.028,.188,w22/3+.02,'#705e49',a)
     for(const j of [-1,1])C.text(text22,...at(x,y,a,0,j*.098),h+2.392,w22,w22/3,a+(j>0?PI:0),cream,'#453d34')
     close()
    }
   }
   if(k==='open'&&w>1.44||[14,15].includes(f)&&k==='card'&&w>=1.15){
    const close=markDoor195(x,y,a)
    box(x,y,3.317,w+.09,.175,.21,'#A49884',a)
    box(x,y,3.305,w,.14,.012,'#4C4843',a);close()
    counters.shutter++
   }
  }
  if(f===14){
   for(const s of [1,-1]){
    const x=40-s*13.7,a=s*PI/2
    box(x+s*.084,69.15,1.393,.814,.015,.414,'#64757c',a)
    C.text('직원 엘리베이터 / 복도 양쪽 끝',x+s*.094,69.15,h+1.60,.80,.40,a)
   }
  }
  // Host cabinets inside structural segments, flush with the finished wall.
  for(const [X,Z,a,L,d,k,id]of vip17?[]:edges.slice().sort((p,q)=>q[3]-p[3])){
   if(d<.13||L<1.08||!['vest','stair','staff','store','shaft','service','kitchen','gal','office','culture'].includes(k))continue
   let x=X-260,y=18-Z
   const fixed43=window.Shops26?.way41f?.cabinet43?.(f,x,y)
   if(fixed43){
    // 이미 그린 매립함 자리도 인접 자동 배치의 거리 검사에는 남긴다.
    if(!fixed43[2]){safety.push([x,y,a,1,id]);continue}
    x=fixed43[2];y=fixed43[3]
   }
   if(!clearDoor(x,y,.85)||safety.some(t=>hypot(t[0]-x,t[1]-y)<8))continue
   const clear=s=>{
    for(const u of [-.39,0,.39])for(const v of [.21,.63,1.14]){
     const [i,j]=at(x,y,a,u,v*s)
     if(!ring(i,j)||cores.some(([k,,,p])=>k!=='hall'&&pip(i,j,p))||zones.some(([k,,p])=>k!=='passage'&&fits(i,j,p))||data.solids.some(p=>fits(i,j,p))||(data.lounge24||[]).some(q=>i>q[1]-.15&&i<q[3]+.15&&j>q[2]-.15&&j<q[4]+.15))return false/* a24 L: 콘크리트로 막은 칸(solids) 안엔 함을 안 붙임 — 통로 쪽 벽만(광수 12/19 18:24) */
    }return true
   }
   const dir=clear(1)?1:clear(-1)?-1:0
   if(!dir)continue
   // 13층 강좌실 남벽은 전용 도면 383·390이 맡는다. 같은 면의 자동함만 제외.
   if(f===13&&cos(a)*dir<-.99&&data.unit13?.signals?.some(([i,q])=>
    (i===383||i===390)&&abs(y-q.box[3])<.01&&abs(x-(q.box[0]+q.box[2])/2)<.82)){
    safety.push([x,y,a,dir,id]);continue
   }
   // 동쪽 창고의 같은 벽면에 매장 도면의 소화전이 이미 있다. 자동함만 생략하고 이웃 간격은 보존.
   if((f===6||f===8||f===9)&&abs(x-65.5)<.001&&abs(y-61.1105)<.001&&
      data['unit'+f].wallFire?.some(([i,q])=>i===({6:3,8:446,9:375})[f]&&q.kind==='fire')){
    safety.push([x,y,a,dir,id]);continue
   }
   const hydr=f===13||L>1.55,done=markWall18(x,y,a),W=hydr?.74:.4
   const face=(z,width,depth,H,c,u=0,v=.004)=>box(...at(x,y,a,u,dir*(d*.5+v)),z,width,depth,H,c,a)
   if(window.Sign26)window.Sign26.fire(f+'F',x,y,a+dir*PI/2,hydr?'box':'ext',W,d*.5);else{
   face(.125,W,.015,1.28,'#6F6659')
   face(.145,W-.038,.014,1.24,'#D7CCB9',0,.019)
   face(.26,.24,.015,.68,'#753A36',.13-W/2,.03)
   face(.28,.184,.01,.57,'#B84738',.13-W/2,.042)
   face(1.048,.13,.02,.13,'#B22716',.13-W/2,.039)
   if(hydr){face(.23,.36,.011,.85,'#B6A48C',.145,.034);face(.58,.04,.03,.15,chrome,.275,.041)}}
   if(hydr)counters.hydrant++
   done();safety.push([x,y,a,dir,id]);counters.alarm++;counters.extinguisher++
  }
  // Roof underside is a clipped copy of the exterior triangles, in local metres.
  // 지붕 밑 52 mm 턱과 62 mm 금속 덮개. 외벽과 장애물 좌표는 유지한다.
  // 한 모서리에 물린 조각들은 같은 양만큼 안으로 넣어 이음과 기울기를 지킨다.
  function sill26(f,x,y,a,L){
   if(f===14&&abs(abs(x-40)-36)<.1&&y>=47.55&&y<48.05&&L<.35)return null
   const west=x<40
   if(f===7&&y> -7.06&&y< -6.60&&abs(abs(x-40)-18.55)<.46)
    return [x+(west?.008:-.008),y+.015]
   if(((f>=8&&f<=13)||f===15)&&abs(x-40)>31&&L<.71)
    return [x+(west?.017:-.017),y+.012]
   return [x,y]
  }
  const roof=data.roof20
  for(const [x,y,a,L] of roof?.runs||[]){
   const p=sill26(f,x,y,a,L)
   if(p){
    box(...p,.015,L,.052,.79,'#ADA08B',a);box(...p,.805,L,.062,.029,bronze,a)
   }
   C.obstacle(x,y,abs(L*cos(a))+.052,abs(L*sin(a))+.052)
  }
  function headroom(x,y){
   if(!roof)return ceiling
   const P=roof.positions,I=roof.index
   for(let i=0;i<I.length;i+=3){
    let j=3*I[i],k=3*I[i+1],l=3*I[i+2],X=x-P[j],Y=y-P[j+1],a=P[k]-P[j],b=P[k+1]-P[j+1],u=P[l]-P[j],v=P[l+1]-P[j+1],det=a*v-b*u
    if(abs(det)<1e-7)continue
    let s=(X*v-Y*u)/det,t=(a*Y-b*X)/det
    if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)return P[j+2]*(1-s-t)+s*P[k+2]+t*P[l+2]
   }
   return 0
  }
  lid(()=>{
   let lidG
   if(roof){
    lidG=new T.BufferGeometry()
    const p=roof.positions,xyz=[]
    for(let i=0;i<p.length;i+=3)xyz.push(p[i],h+p[i+2],-p[i+1])
    // F5 12/25: 14~17층 덮개 자료에 4 m 넘게 곧게 선 세모(중정 쪽·북쪽 끝, 위층 지붕까지 올라감)가 섞여 천장 보기에서 뾰족하게 솟음 → 덮개에서 뺌
    let idx=roof.index
    if(f>=10){const tall=f>=14?4:7/* 10~13층: 한 층 높이(5 m)의 테라스 끝 벽은 남기고, 위 지붕까지 12~30 m 솟는 것만 뺌 */;idx=[];for(let i=0;i<roof.index.length;i+=3){const [A,B,D]=[0,1,2].map(k=>3*roof.index[i+k]),ux=p[B]-p[A],uy=p[B+1]-p[A+1],uz=p[B+2]-p[A+2],vx=p[D]-p[A],vy=p[D+1]-p[A+1],vz=p[D+2]-p[A+2],nz=ux*vy-uy*vx,L=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,nz)||1,z0=Math.min(p[A+2],p[B+2],p[D+2]),z1=Math.max(p[A+2],p[B+2],p[D+2])
     if(!(Math.abs(nz)/L<.05&&z1-z0>tall))idx.push(roof.index[i],roof.index[i+1],roof.index[i+2])}}
    lidG.setAttribute('position',new T.Float32BufferAttribute(xyz,3));lidG.setIndex(idx);lidG.computeVertexNormals()
   }else{lidG=geometry.clone();lidG.translate(0,ceiling,0)}
   C.add(new T.Mesh(lidG,new T.MeshLambertMaterial({color:0xefe9de,side:T.DoubleSide})),true)
   for(let i=0,x=5.65;x<76;x+=3.3,i++)for(let j=0,y=-9.33;y<78;y+=3.3,j++){
    if(!ring(x,y)||cores.some(([k,,,p])=>k!=='hall'&&pip(x,y,p))||data.voids.some(p=>fits(x,y,p))||data.solids.some(p=>fits(x,y,p)))continue
    const ceiling=min(headroom(x,y),headroom(x-.59,y),headroom(x+.59,y),headroom(x,y-.29),headroom(x,y+.42))
    if(ceiling<2.23)continue
    box(x,y,ceiling-.075,.065,.065,.077,'#B69571');counters.sprinkler++
    if(i%2===0&&j%2===0){cyl(x+.23,y,ceiling-.085,.099,.078,cream,8);counters.detector++}
    if(i%4===1&&j%3===0){box(x,y+.25,ceiling-.05,.52,.32,.05,'#8F877D');counters.smoke++}
    if(i%3===1&&j%3===2){box(x-.44,y,ceiling-.08,.25,.135,.082,fireGlow);counters.emergency++}
    if((i+j)%2===0){cyl(x-.16,y,ceiling-.07,.115,.066,lit,8);field(x,y,4,4,0,.16);info.downlights++}
    else{box(x,y-.19,ceiling-.08,1.18,.072,.075,grid13);info.linear++}
   }
   for(const [kind,id,,p] of cores)if(kind==='esc'&&f<=11){
    const [x,y,u,v]=bounds(p)
    for(const side of [-1,1])C.text(level+'   ·   '+data.name,(x+u)/2,(side<0?y-1:v+1),h+2.7,3.4,.39,side<0?0:PI,cream,navy)
   }
  })
  // Data-driven placement from the latest schedule, with the A19 stock kit.
  if(data.retail20){
   const kit20=C.fashion19=window.createFashion19(C,{f,h,zones,cores,edges,doors,field,stamp,ring,pip,at,bounds,fits,info,retail20:true})
   // 매장 안벽 로고(높이 1.9 m)가 그 앞에 붙은 진열장·탈의실(2~2.4 m) 뒤에 가려져 글자 부스러기만 보였음 → 앞이 막힌 곳은 양옆 사진과 같은 높이(2.7 m)로 올림(12/25 눈검사)
   const tall26=(data['unit'+f]?.items||[]).map(q=>q[1]).filter(q=>q?.h>1.7&&q.poly&&/^(fit|shelf|rack|wallc|hang|case|closet)$/.test(q.kind))
   for(const s of data.retail20)if(s.wall&&s.posters&&s.wall[2]<2.3){
    const [X,Y,,A,,R]=s.wall,c=cos(R),n=sin(R)
    if(tall26.some(q=>{const u=q.poly.map(([x,y])=>(x-X)*c+(y-Y)*n),v=q.poly.map(([x,y])=>(x-X)*n-(y-Y)*c);return min(...u)<A*.5-.1&&max(...u)>.1-A*.5&&min(...v)<.6&&max(...v)>0}))s.logoZ=2.704
   }
   kit20.install20(data.retail20)
  }
  for(const [key,x,y,a,w,d] of data.support20||[]){
   const b=(u,v,z,W,D,H,col)=>box(x+u*cos(a)+v*sin(a),y+u*sin(a)-v*cos(a),z,W,D,H,col,a)
   const steel='#9EA7A9',birch='#C5AE89',ink='#344143',sand='#E8DFCC'
   if(key==='stock'){
    for(const i of [-1,1])b(i*(w/2-.021),0,.04,.04,d,1.88,steel)
    for(let j=0;j<4;j++){
     b(0,0,.135+j*.45,w,d,.043,'#748081')
     for(const s of [-1,1]){b(.328*s,0,.178+j*.45,.6,.46,.284,s>0?birch:sand);b(.328*s,.231,.25+j*.45,.225,.006,.09,'#FEFBF0')}
    }
   }else if(key==='rest'){
    b(0,0,.06,w-.11,d-.09,.33,'#7D624D');b(0,0,.39,w,d,.08,'#B8ADA0');b(0,-.19,.47,w,.1,.35,'#96A19A')
   }else if(key==='chair'||key==='stool'){
    // S24 직원 의자(휴게실·매장 창고 공용, 광수 12/20 18:38) — 등받이는 -v 쪽(벽·탁자 반대)
    const leg='#5E6466',seat=key==='stool'?'#6F7A7C':'#8E7B67'
    for(const u of [-1,1])for(const v of [-1,1])b(u*(w/2-.04),v*(d/2-.04),0,.03,.03,.43,leg)
    b(0,0,.43,w,d,.05,seat)
    if(key==='chair'){b(0,-d/2+.03,.48,w-.02,.035,.38,seat);for(const u of [-1,1])b(u*(w/2-.05),-d/2+.03,.48,.03,.03,.38,leg)}
   }else if(key==='table'){
    for(const u of [-1,1])for(const v of [-1,1])b(u*(w/2-.07),v*(d/2-.07),0,.045,.045,.69,'#5E6466')
    b(0,0,.69,w,d,.035,'#C9B99F');b(0,0,.725,w*.3,d*.3,.004,'#EDE6D8')
   }else if(key==='water'){
    b(0,0,.05,w,d,1.13,'#C9CED0');b(0,d/2-.012,.72,w*.7,.02,.3,'#3C4447');cyl(x,y,1.18,.12,.3,'#9CC5CD',10)
   }else if(key==='bin'){
    for(const u of [-1,1]){b(u*w/4,0,0,w/2-.04,d,.72,u<0?'#4F6B52':'#5C6E80');b(u*w/4,0,.72,w/2-.02,d+.02,.035,'#3A3F41')}
   }else if(key==='cold'){
    b(0,0,.06,w,d,1.96,steel);b(0,d/2,1.62,w,.012,.046,ink);b(-w*.33,d/2,.87,.034,.055,.5,sand)
   }else{
    b(0,0,.09,w-.02,d-.04,.74,steel);b(0,0,.83,w,d,.07,'#D0D7D5');b(0,-d/2+.018,.9,w,.035,.12,steel)
    for(let i=-1;i<=1;i++){b(w*.315*i,d*.5-.013,.14,w*.304,.022,.625,'#ADB6B3');b(w*.315*i,d*.5,.68,.18,.034,.025,ink)}
    if(key==='sink'){
     b(-.23,.03,.9,.75,.4,.011,ink);b(-.23,.03,.912,.675,.34,.009,'#7C969D');b(-.18,-.21,.9,.037,.037,.37,steel);b(-.18,-.10,1.24,.037,.24,.038,steel)
     for(let j=0;j<6;j++)b(.27+j*.072,0,.9,.014,.44,.008,steel)
    }else if(key==='oven'){
     b(0,0,.9,w-.12,.57,.055,ink)
     for(const s of [-1,1]){cyl(x+.35*s*cos(a),y+.35*s*sin(a),.955,.196,.152,steel,12);cyl(x+.35*s*cos(a),y+.35*s*sin(a),1.107,.177,.018,'#6D7679',12)}
     b(0,0,1.98,w,d,.24,steel);b(0,0,2.22,w*.42,d*.62,.84,'#829192')
    }else{b(.33,0,.9,.53,.37,.024,birch);b(-.32,0,.9,.29,.32,.11,sand)}
   }
  }
  for(const [kind,x,y,a,w,d]of data.niches20||[]){
   if(kind===4){
    cyl(x,y,.021,.154,.412,'#B28867',9,.17);cyl(x,y,.433,.035,.4,'#624532',6)
    for(const s of [-1,0,1])C.sphere(x+.032*s,y,h+.874+.153*s,.154,.142,.191,['#456344','#557854','#738C58'][s+1],6)
   }else if(kind===5){box(x,y,.051,w-.11,d-.08,.33,'#6D5441',a);box(x,y,.381,w,d,.099,'#B28F67',a)}
  }
  if(vip17)window.Vip17(C,data,info)
  else if(f===16&&data.deck25)window.Deck25(C,{data,h,T,headroom,info,surf})
  else if(data.units20)window.Upper20(C,{data,f,h,T,field,box,cyl,headroom})
  if(data.lounge24&&window.Lounge24)window.Lounge24(C,{data,f,h,box,cyl,occupied})/* a24 창가 라운지 — retail/lounge24.js */
  if(f>=5&&f<=9&&C['unit'+f])window.Eye40M?.(T,C['unit'+f],data['unit'+f],f)
  // B24 · 9~17층 지붕 경사 밑(광수 12/19 19:26~19:30, 20:06): 지붕이 낮은 앞 띠는 손님 공간이 아님.
  // ① 층 보기에서도 앞 지붕 경사를 그대로 보여 줌(경사 지붕판, 바깥 지붕과 같은 돌색) — 평평한 테라스처럼 안 보이게.
  // ② 경사 지붕이 3.4 m보다 낮은 띠는 무릎벽+붙박이 수납장(창고·설비 공간)으로 막음 — 매장 쪽에서는 낮은 수납장 문·점검문.
  // E24(광수 20:48 "경사 쪽 벽이 안에서 비스듬히 올라가 보여야"): 수납장 벽은 천장 2.1 m 선(손님 출입 최소 높이, 광수 19:29)에 두고,
  // 2.1 m~벽 높이(3.6) 사이는 매장 위 경사 천장(밑에서만 보이는 한쪽 면 — 위에서 내려다보는 층 보기는 안 가림).
  if(f>=9&&roof){
   const LIM=2.1,CEIL=Math.min(3.6,wallTop18),P=roof.positions,I=roof.index,top=[],wallSegs=[],ceil24=[]
   const v=i=>[P[3*i],P[3*i+1],P[3*i+2]]
   for(let i=0;i<I.length;i+=3){
    const tri=[v(I[i]),v(I[i+1]),v(I[i+2])]
    if(tri.every(q=>q[2]>=LIM-.002))continue
    // z<=LIM 쪽만 남김(삼각형 자르기), 자른 선 = 수납장 벽 자리
    const out=[],cut=[]
    for(let j=0;j<3;j++){
     const A=tri[j],B=tri[(j+1)%3],ia=A[2]<=LIM,ib=B[2]<=LIM
     if(ia)out.push(A)
     if(ia!==ib){const t=(LIM-A[2])/(B[2]-A[2]),X=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,LIM];out.push(X);cut.push(X)}
    }
    for(let k=1;k+1<out.length;k++){
     const A=out[0],B=out[k],Cc=out[k+1],ar=Math.abs((B[0]-A[0])*(Cc[1]-A[1])-(Cc[0]-A[0])*(B[1]-A[1]))
     if(ar>1e-5)top.push(A,B,Cc)
    }
    if(cut.length===2)wallSegs.push(cut)
    // LIM~CEIL 띠(경사 천장): 삼각형을 두 높이로 잘라 가운데만
    let poly=tri
    for(const [lo,keep] of [[LIM,1],[CEIL,-1]]){
     const o=[]
     for(let j=0;j<poly.length;j++){
      const A=poly[j],B=poly[(j+1)%poly.length],ia=(A[2]-lo)*keep>=0,ib=(B[2]-lo)*keep>=0
      if(ia)o.push(A)
      if(ia!==ib){const s=(lo-A[2])/(B[2]-A[2]);o.push([A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s,lo])}
     }
     poly=o;if(poly.length<3)break
    }
    if(poly.length>=3)for(let k=1;k+1<poly.length;k++){
     const A=poly[0],B=poly[k],Cc=poly[k+1],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=Cc[0]-A[0],vy=Cc[1]-A[1],vz=Cc[2]-A[2]
     // 넓이 0·납작 삼각형은 빼기(법선 NaN → 화면 검게 되는 것 막음)
     if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)>2e-4&&[A,B,Cc].every(q=>q.every(Number.isFinite)))ceil24.push(A,B,Cc)
    }
   }
   if(ceil24.length){
    // 법선은 삼각형마다 직접 계산(단위 길이, 아래 향함) — 0 길이 법선 없음(화면 검게 되는 것 막음)
    const xyz=[],nrm=[]
    for(let i=0;i<ceil24.length;i+=3){
     let P3=[ceil24[i],ceil24[i+1],ceil24[i+2]].map(q=>[q[0],h+q[2]-.01,-q[1]])
     const ux=P3[1][0]-P3[0][0],uy=P3[1][1]-P3[0][1],uz=P3[1][2]-P3[0][2],vx=P3[2][0]-P3[0][0],vy=P3[2][1]-P3[0][1],vz=P3[2][2]-P3[0][2]
     let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)
     if(!(l>1e-4))continue
     nx/=l;ny/=l;nz/=l
     if(ny>0){P3=[P3[0],P3[2],P3[1]];nx=-nx;ny=-ny;nz=-nz}
     for(const q of P3){xyz.push(...q);nrm.push(nx,ny,nz)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(nrm,3))
    const m=C.add(new T.Mesh(g,C.ceil24??=Object.assign(C.mtl('#EFE9DE').clone(),{side:T.FrontSide})),true);m.name='E24 · 경사 천장(밑에서만)';m.userData.slope24=true
    info.ceil24=ceil24.length/3
   }
   if(top.length){
    const xyz=[];for(const q of top)xyz.push(q[0],h+q[2]+.012,-q[1])
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals()
    const m=C.add(new T.Mesh(g,C.mtl('#CFC2AA')),true);m.name='B24 · 앞 지붕 경사판(층 보기)';m.userData.slope24=true
    // 지붕판 밑면(안쪽 천장 마감)도 같이 — 아래에서 보면 경사 천장
    const g2=g.clone();g2.translate(0,-.02,0)
    let lining41=C.mtl('#EFE9DE')
    if(globalThis.ANS_FIX41!==false&&f<=13){
     // 한쪽만 보이는 경사판 밑면. 원본 세모의 감김 방향이 달라도 밑을 향하게 한다.
     const idx=[],n=g2.attributes.normal
     for(let j=0;j<n.count;j+=3)idx.push(j,...(n.getY(j)>0?[j+2,j+1]:[j+1,j+2]))
     g2.setIndex(idx);g2.computeVertexNormals()
     lining41=C.ceil24??=Object.assign(lining41.clone(),{side:T.FrontSide})
    }
    C.add(new T.Mesh(g2,lining41),true).userData.slope24=true
    info.slope24={triangles:top.length/3,walls:wallSegs.length}
   }
   // 수납장 벽: 바닥~2.1 m(경사 지붕에 닿는 높이) 칸막이 + 매장 쪽 문짝 줄(0.6 m 간격)·점검문
   let run=0
   for(const [A,B] of wallSegs){
    const L=hypot(B[0]-A[0],B[1]-A[1]);if(L<.02)continue
    const cx=(A[0]+B[0])/2,cy=(A[1]+B[1])/2,a=atan2(B[1]-A[1],B[0]-A[0])
    box(cx,cy,0,L+.01,.12,LIM,'#E2DACB',a)
    box(cx,cy,0,L+.01,.13,.1,'#6E5A47',a)
    run+=L
   }
   // 문짝 무늬: 벽을 따라 0.6 m마다 세로 홈 + 1.2 m 높이 가로 홈(아래 = 낮은 수납장)
   let acc=0
   for(const [A,B] of wallSegs){
    const L=hypot(B[0]-A[0],B[1]-A[1]),a=atan2(B[1]-A[1],B[0]-A[0])
    for(let t=(.6-acc%.6);t<L;t+=.6){
     const x=A[0]+(B[0]-A[0])*t/L,y=A[1]+(B[1]-A[1])*t/L
     box(x,y,.1,.012,.135,1.1,'#8C7660',a)
    }
    acc+=L
   }
   for(const [A,B] of wallSegs){
    const L=hypot(B[0]-A[0],B[1]-A[1]),a=atan2(B[1]-A[1],B[0]-A[0]),cx=(A[0]+B[0])/2,cy=(A[1]+B[1])/2
    box(cx,cy,1.2,L+.01,.135,.012,'#8C7660',a)
   }
   info.storage24=+run.toFixed(1)
   ;(window.slope24QA??={})[level]={slopeTriangles:info.slope24?.triangles||0,ceilTriangles:info.ceil24||0,storageWall_m:info.storage24,storageWall_h:LIM}
  }
  tex.needsUpdate=true
  const stairs20=info.stair1910.map(q=>[q.id,q.pass,q.up?.going,q.down?.going])
  ;(window.ANS20??={}).last={level,cores:cores.length,zones:zones.length,filled:data.solids.length,openings:data.voids.length,stairs:stairs20,shafts:motion.shafts.map(q=>q.id),flights:motion.lanes.length,partitions:edges.length,doors:doors.length,safety,counters,retail:info.schedule20}
  Object.assign(C.stats,{retailFloor:f,sectionCaps:info.wallCaps+info.columns,retailLights:info.downlights+info.linear,shops:info.shops,fixtures:info.fixtures})
  C.layer('slice')
  return info
 }

// B09/B12. One continuous inlaid loop, straight door approaches. All distances in plan metres.
function route195(C,F,h,colour,info,posts){
 const {PI,cos,sin,hypot,atan2,abs,min,max}=Math
 const T=C.THREE,L=16.45,R=80-L,N=63.72,a=PI/2
 const points=[],add=(x,y,t)=>points.push([x,y,t])
 add(L,22,a);add(L,58.72,a)
 for(let j=1;j<=20;j++){
  const t=j*a/20;add(L+6*(1-cos(t)),58.72+5*sin(t),atan2(5*cos(t),6*sin(t)))
 }
 add(R-6,N,0)
 for(let j=1;j<=20;j++){
  const t=j*a/20;add(R-6+6*sin(t),N-5*(1-cos(t)),atan2(-5*sin(t),6*cos(t)))
 }
 add(R,22,-a)
 const shoulder=(t,k)=>{
  const u=(1-cos(PI*t))*.5
  add(40+k*(23.55-1.93*u),22-8*t,atan2(-8*k,-1.93*PI*.5*sin(PI*t)))
 }
 for(let j=1;j<=14;j++)shoulder(j/14,1)
 // Parallel to the surveyed half ellipse. Ease out to the two wider side lanes at each end.
 function south(t){
  const u=cos(t),v=sin(t),d=(1.62)/hypot(u,2*v)
  return [40+(20+d)*u,14-(10+2*d)*v]
 }
 for(let j=1;j<=112;j++){
  const t=j*PI/112,b=south(t-.00001),e=south(t+.00001)
  add(...south(t),atan2(e[1]-b[1],e[0]-b[0]))
 }
 for(let j=13;j>=0;j--)shoulder(j/14,-1)
 const ss=[0]
 for(let i=1;i<points.length;i++)ss.push(ss[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 const len=ss[ss.length-1],norm=s=>(s%len+len)%len,dist=(s,k)=>min(norm(s-k),norm(k-s))
 function point(s){
  s=norm(s);let i=1
  while(ss[i]<s)i++
  const [x,y]=points[i-1],u=points[i][0]-x,v=points[i][1]-y,t=(s-ss[i-1])/(ss[i]-ss[i-1])
  return [x+t*u,y+t*v,atan2(v,u)]
 }
 function nearest(x,y){
  let best=Infinity,w
  for(let i=1;i<points.length;i++){
   const [X,Y]=points[i-1],u=points[i][0]-X,v=points[i][1]-Y
   const t=min(1,max(0,((x-X)*u+(y-Y)*v)/(u*u+v*v))),d=hypot(X+t*u-x,Y+t*v-y)
   if(d<best){best=d;w=ss[i-1]+t*(ss[i]-ss[i-1])}
  }
  return w
 }
 // Each branch runs on the door normal. Endpoints and floor lettering
 // are paired about X=40 rather than projected onto the rounded corner.
 const branches=[
  ['W54',L,54,22.38,54,18.2,54,19.45,54,0,'→'],
  ['E54',R,54,57.62,54,61.8,54,60.55,54,PI,'←'],
  ['N40',40,N,40,62.15,40,64.6,40,62.9,-a,'↓']
 ]
 if(F===4)branches.push(
  ['W34',L,34,19.85,34,18.1,34,19.4,34,0,''],
  ['E34',R,34,60.15,34,61.9,34,60.6,34,PI,''],
  ['W17',17.78,17,19.85,17,18.8,17,19.3,17,0,''],
  ['E17',62.22,17,60.15,17,61.2,17,60.7,17,PI,''])
 const arrivals=[[12.6,30.15],[12.6,47.56],[67.4,30.15],[67.4,47.56]]
 const words=arrivals.map(([x,y])=>nearest(x,y))
 const others=[]
 for(const [x,y]of [[16.45,23],[16.45,40.8],[16.45,57],[28,63.72],[24,6]]){
  for(const X of [x,80-x])others.push(nearest(X,y))
 }
 const far=nearest(40,2.38)
 others.push(far)
 function direction(s){
  const k=branches.map(([,x,y])=>nearest(x,y)).sort((u,v)=>dist(s,u)-dist(s,v))[0]
  return norm(k-s)<len/2?1:-1
 }

 // The atlas is shared by all glyphs, arrow rings, the medal and constant colours.
 const p=[],uv=[],ix=[],normals=[],txt=[],paper=document.createElement('canvas')
 paper.width=1024;paper.height=512
 const g=paper.getContext('2d'),ink='#2B2D30',brass='#B89B6A',letter=F===6?ink:'#F4F1EA'
 function quad(A,D,E,G,u=8,v=8,w=0,d=0){
  const n=p.length/3
  for(const [x,y,z]of[A,D,E,G]){p.push(x,h+z,-y);normals.push(0,1,0)}
  for(const [x,y]of[[u,v+d],[u+w,v+d],[u+w,v],[u,v]])uv.push(x/1024,1-y/512)
  if((D[0]-A[0])*(E[1]-A[1])>(D[1]-A[1])*(E[0]-A[0]))ix.push(n,n+1,n+2,n,n+2,n+3)
  else ix.push(n,n+2,n+1,n,n+3,n+2)
  return n
 }
 const wd=[-.167,-.15,.15,.167],edge=(q,t,z=.003)=>[q[0]+t*sin(q[2]),q[1]-t*cos(q[2]),z]
 function strip(u,v,k,z=.003,Z=z){
  quad(edge(u,wd[k],z),edge(v,wd[k],Z),edge(v,wd[k+1],Z),edge(u,wd[k+1],z),k===1?8:40)
 }
 const rise=q=>F===7&&q[1]>=63.70?.044:F===4&&(q[0]<22.5||q[0]>57.5)&&q[1]>14.75&&q[1]<19.35?.024:.003
 for(let k=0;k<3;k++)for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i]
  strip(a,b,k,rise(a),rise(b))
 }
 function rect(x,y,z,w,d,t,u,v,b,H){
  const xy=(l,r)=>[x+l*w*cos(t)-r*d*sin(t),y+l*w*sin(t)+r*d*cos(t),z]
  return quad(xy(-.5,-.5),xy(.5,-.5),xy(.5,.5),xy(-.5,.5),u,v,b,H)
 }
 const audit=info.route195={f:F,name:['마당 라운지','책 정원','디저트 바','노을 바'][F-4],len,colour,branches:[],signs:[],arrows:[],suspended:[]}
 for(const [id,x,y,X,Y,tx,ty,ax,ay,t,dir] of branches){
  const side=id[0]!=='N',short=y===17,bridge=y===54
  const z=F===7&&!side?.044:F===4&&side?.024:.004
  const end=bridge?(F===4?.024:.021):z
  for(let k=0;k<3;k++){
   if(bridge){
    const u=x<40?19.86:60.14,v=x<40?19.96:60.04
    strip([x,y,t],[u,y,t],k,z)
    strip([u,y,t],[v,y,t],k,z,end)
    strip([v,y,t],[X,Y,t],k,end)
   }else strip([x,y,t],[X,Y,t],k,z)
  }
  const w=short?.62:side?1.46:.86,d=short?.35:side?.70:.44,r=short?.295:.55
  txt.push([rect(tx,ty,z+.005,w,d,t,4,38,620,300),t])
  rect(ax,ay,z+.005,r,r,t,640,36,180,180)
  audit.branches.push({id,line:[x,y,X,Y],width:.334,label:[tx,ty,t],arrow:[ax,ay,t]})
  if(dir)audit.suspended.push([x,y,dir])
 }
 // Keep the four arrival cues at the escalators separate from the
 // entrances. Their arrows follow the nearest active branch.
 for(const s of words){
  const [x,y,t]=point(s),e=x>40,angle=e?-a:a,X=x+(e?-.66:.66),Y=y,z=F===4?.029:.009
  const turn=t+(direction(s)<0?PI:0)
  rect(X,Y,z,.54,.54,turn,640,36,180,180)
  txt.push([rect(X,Y+1.17,z,1.52,.71,angle,4,38,620,300),angle])
  audit.signs.push({x,y,s,X,Y,angle,turn})
 }

 for(const s of others){
  const [x,y,t]=point(s),turn=t+(direction(s)<0?PI:0)
  rect(x,y,rise([x,y])+.004,.60,.60,turn,s===far?834:640,s===far?36:244,180,180)
  audit.arrows.push({x,y,s,turn,both:s===far})
 }
 const atlas=new T.CanvasTexture(paper)
 atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
 function draw(){
  g.clearRect(0,0,1024,512)
  g.fillStyle=colour;g.fillRect(0,0,26,26)
  g.fillStyle=brass;g.fillRect(27,0,28,26)
  function disk(x,y,r,c){g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()}
  function chevron(x,y,dir){
   g.beginPath();g.moveTo(x-18*dir,y-37);g.lineTo(x+18*dir,y);g.lineTo(x-18*dir,y+37)
   g.lineWidth=14;g.strokeStyle=letter;g.stroke()
  }
  for(let [x,y,type]of [[730,126,0],[924,126,2],[730,334,1]]){
   disk(x,y,90,brass);disk(x,y,87,ink);disk(x,y,type?82.5:79.5,colour)
   if(type===0){
    g.beginPath()
    for(const [u,v]of [[-57,-12],[3,-12],[3,-33],[57,0],[3,33],[3,12],[-57,12]])g.lineTo(x+u,y+v)
    g.closePath();g.fillStyle=letter;g.fill()
   }else{chevron(x-25,y,type===2?-1:1);chevron(x+25,y,1)}
  }
  disk(892,332,72,'#A88B5E')
  // Calibrate the actual Hangul ink height rather than the em square.
  function word(s,x,y,w,h,weight,c){
   g.save();g.textAlign='center';g.textBaseline='alphabetic';g.font=weight+' 128px Pretendard, sans-serif'
   const m=g.measureText(s),b=m.actualBoundingBoxDescent||0,top=m.actualBoundingBoxAscent||105
   g.translate(x,y);g.scale(min(w/m.width,h/(b+top)),h/(b+top));g.fillStyle=c
   g.fillText(s,0,(top-b)*.5);g.restore()
  }
  word(F+'F',892,332,109,48,700,ink)
  g.fillStyle='#F4F1EA';g.fillRect(4,38,620,300)
  g.lineWidth=5;g.strokeStyle=brass;g.strokeRect(8,42,612,292)
  word('카페',423,134,365,180,600,ink)
  word(audit.name,423,286,390,88,500,'#4A4A48')
  g.save();g.translate(94,188);g.strokeStyle=ink;g.lineWidth=10;g.lineJoin='round';g.lineCap='round'
  g.beginPath();g.moveTo(-75,-16);g.lineTo(43,-16);g.lineTo(40,23)
  g.quadraticCurveTo(37,67,7,68);g.lineTo(-39,68);g.quadraticCurveTo(-70,65,-72,22)
  g.closePath();g.moveTo(44,-9);g.bezierCurveTo(100,-14,88,41,39,37)
  g.moveTo(-84,85);g.lineTo(59,85);g.stroke()
  for(let a of [-49,-16,17]){g.beginPath();g.moveTo(a,-37);g.bezierCurveTo(a+22,-53,a-17,-65,a,-85);g.stroke()}
  g.restore();atlas.needsUpdate=true
 }
 draw()
 if(document.fonts?.load)C.pending.push(Promise.all([
  document.fonts.load('600 96px Pretendard','카페'),
  document.fonts.load('500 96px Pretendard',audit.name)
 ]).then(draw,()=>{}))
 const G=new T.BufferGeometry()
 G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(ix)
 const readAxis=new Float32Array(p.length/3*2)
 for(const [start,t] of txt)for(let i=start;i<start+4;i++)readAxis.set([cos(t),-sin(t)],i*2)
 G.setAttribute('textAxis198',new T.BufferAttribute(readAxis,2))
 const material=new T.MeshStandardMaterial({map:atlas,side:T.DoubleSide,roughness:.9,metalness:0,alphaTest:.38,
  envMapIntensity:0,polygonOffset:true,polygonOffsetFactor:-.4,polygonOffsetUnits:-2})
 material.color.setScalar(.47)
 const mesh=C.add(new T.Mesh(G,material),true)
 mesh.name='Cafe '+F+'F · inlay';mesh.receiveShadow=true
 // The renderer uploads buffers before onBeforeRender. Update orientation in
 // the vertex stage, so a still image never shows a stale previous camera.
 const visible195={value:1}
 material.onBeforeCompile=shader=>{
  shader.uniforms.word195=visible195
  shader.vertexShader='attribute vec2 textAxis198;uniform float word195;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   if(dot(textAxis198,textAxis198)>.5){
   bool flip=dot(textAxis198,vec2(viewMatrix[0][0],viewMatrix[2][0]))<0.;
   if(word195<.5)vUv=vec2(.607,.056);
   else if(flip)vUv=vec2(628./1024.,1.265625)-uv;
  }`)
 }
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  const ppm=renderer.domElement.height/(renderer.getPixelRatio?.()||1)*camera.projectionMatrix.elements[5]*.5
  visible195.value=ppm*.45>=6?1:0
 }
 audit.triangles=ix.length/3
}

 if(f>=4&&!upper)route195(C,f,h,guide,info,occupied)
 // Casework never closes an open frontage. Small zones receive one island at
 // most. Check the rotated footprint against the polygon, its holes, openings,
 // facade display depth and the other live circulation cells before furnishing.
 const lights=[],fixedDoor=entries.map(([x,y,w])=>[x,y,w])
 const nearShow=(x,y,r)=>first&&(window.Show18?.clearance(x,y,r)||showcases.some(([u,v])=>{
  const t=atan2(u-40,24-v),dx=x-u,dy=y-v
  return abs(dx*cos(t)+dy*sin(t))<3+r&&abs(dy*cos(t)-dx*sin(t))<1.35+r
 }))
 const keep=(x,y,r)=>!clearDoor(x,y,r+.13)||first&&fixedDoor.some(([u,v,w])=>hypot(x-u,y-v)<w*.5+r+1.23)
 const lamps=(x,y,w,d,a,power,style,tint=null)=>{
  field(x,y,w,d,a,power,false,tint)
  lights.push([x,y,a,style,tint])
  info[style]++
 }
 // R19: upper retail
 const r19u=(f>=7&&f<=11 || f>=16) ? window.R19Upper(C,{f,h,info,lamps,field,glass,lit,ring,fits,zones,cores,doors}) : null
 const cases={
  '화장품 1':['#F2EEEA','#B98A78','#EAD3CC','#F7F4F1','#E7B9AE','#C98C84','#F3E3DC'],
  '화장품 2':['#1F1F22','#B8964E','#2A2A2E','#3A3A3F','#B8964E','#E9E2D2','#7A1F2B'],
  '화장품 3':['#B08B62','#8FA08A','#DCE3D6','#E8E1D3','#8FA08A','#F1ECE0','#5F7A5A'],
  '명품 잡화 1':['#5B3F2A','#A88B5E','#E8DCC8','#6B4A32','#8A5530','#2B2D30','#C9A57A'],
  '명품 잡화 2':['#8E8A84','#C9CCCF','#D8D6D2','#A9A6A0','#2B2D30','#B8B4AE','#8C2F2F'],
  '명품 잡화 3':['#2B2D30','#A88B5E','#EFE9DE','#3A3C40','#EFE9DE','#A88B5E','#9C3B2E']
 }
 const palettes=[[walnut,bronze,cream,white,navy,brick,jade],[dark,gold,oak,'#DCD3C4',copper,plum,rose],[jade,bronze,oak,cream,cream,wine,oak],[oak,bronze,walnut,white,sage,rose,navy],[navy,gold,cream,walnut,plum,oak,copper]]
 const fashion19=f<=6?(C.fashion19=window.createFashion19(C,{occupied195:occupied.slice(),f,h,zones,cores,edges,doors,field,stamp,ring,pip,at,bounds,fits,nearShow,keep,clearDoor,info})):null
 function fitting(x,y,a,k,type,pal,name){
  if(r19u?.fit(x,y,a,k,type,pal,name))return
  if(fashion19?.fixture(x,y,a,k,type,name))return
  const [base,trim,pan,top,c1,c2,c3]=pal
  const b=(l,v,z,w,d,t,c)=>box(...at(x,y,a,l,v),z,w,d,t,c,a)
  const plinth=(w,d,t)=>{
   b(0,0,0,w-.12,d-.12,.092,trim);b(0,0,.092,w-.035,d-.035,t-.161,base)
   b(0,0,t-.069,w,d,.017,trim);b(0,0,t-.052,w,d,.052,top)
  }
  const colour=[c1,c2,c3]
  const cloth=[c3,c2,c1,c3,pan,white,trim]
  field(x,y,3.5,2.3,a,.48,true)
  if(upper&&type==='shop'){
   if(f===8&&!name.includes('가전')){
    if(/침구/.test(name)){
     b(0,0,0,2.08,1.21,.24,base)
     b(0,0,.24,2.04,1.18,.22,cream)
     b(-.99,0,.24,.11,1.22,.65,walnut)
     b(.36,0,.46,1.35,1.19,.065,pan)
     b(-.665,0,.46,.44,.82,.095,white)
    }else if(name.includes('가구')){
     b(0,.12,0,1.98,.85,.3,base)
     b(0,.495,.29,1.98,.18,.53,c1)
     for(const s of [-1,1]){
      b(.443*s,.03,.3,.86,.67,.16,c1)
      b(.937*s,.05,.26,.14,.81,.33,c1)
     }
     b(0,-.502,0,1.05,.23,.367,walnut)
    }else{
     plinth(1.95,.89,.84)
     for(let u of [-.6,0,.6])for(let j of [0,1,2])cyl(...at(x,y,a,u,0),.84+j*.07,.19,.066,[white,jade,white][j],8,.235)
    }
    lamps(x,y,1.95,1.95,0,.14,'pendants','255,217,168')
   }else if(f===9||name.includes('가전')){
    const tall=/대형|주방|스마트홈/.test(name)
    if(tall){
     b(0,0,0,1.96,.83,.084,base)
     for(let s of [-1,1]){
      b(s*.47,0,.084,.82,.73,1.51,chrome)
      b(s*.47,-.372,.17,.78,.022,.531,pan)
      b(s*.47,-.372,.726,.78,.022,.79,pan)
      b(s*.47,-.394,.798,.39,.022,.027,dark)
     }
    }else{
     plinth(2,.87,.805)
     for(let u of [-.634,0,.634]){
      b(u,0,.805,.28,.22,.027,chrome);b(u,0,.83,.047,.05,.199,dark)
      b(u,0,1.012,.581,.076,.357,charcoal)
      b(u,-.042,1.032,.542,.014,.32,[navy,plum,jade][k%3])
      b(u,-.241,.808,.36,.169,.022,dark)
     }
    }
    lamps(x,y,3.1,2.24,a,.2,'displayBars','255,255,255')
   }else{
    for(let u of [-.936,.936])b(u,0,0,.045,.65,1.57,base)
    for(let j of [0,1,2]){
     b(0,0,j?.076+j*.477:0,1.827,.63,j?.04:.116,trim)
     for(let i=-4;i<=4;i++)b(i*.203,0,.116+j*.477,.187,.531,.25+((i+k+j+4)%3)*.066,cloth[(i+4+2*j+k)%7])
    }
    b(0,0,1.57,1.925,.668,.054,base)
    lamps(x,y,3.12,2.4,a,.2,'displayBars','255,230,199')
   }
   info.fixtures++;return
  }
  if(upper&&(type==='culture'||f===15)){
   // Work surfaces, task chairs and classroom equipment.
   for(let s of [-1,1])b(s*.735,0,0,.065,.672,.722,trim)
   b(0,0,.722,1.82,.77,.055,white)
   b(-.48,.07,.777,.43,.29,.031,navy)
   if(name.includes('요리')){
    b(.34,0,.777,.679,.58,.032,chrome)
    cyl(...at(x,y,a,.34,0),.81,.17,.032,dark,10)
   }else if(f!==13){
    b(.368,.19,.777,.089,.11,.288,chrome)
    b(.368,.19,1.05,.65,.075,.39,dark)
    b(.368,.147,1.076,.615,.017,.342,navy)
    b(.33,-.168,.785,.475,.175,.019,dark)
   }
   for(let i of (f===13?[-1,1]:[0])){
    b(i*.465,-.5,0,.203,.21,.41,trim)
    b(i*.465,-.5,.41,.451,.447,.07,navy)
    b(i*.465,-.72,.44,.438,.068,.43,navy)
   }
   info.fixtures++;return
  }
  if(upper&&type==='staff'&&name.includes('사물함')){
   for(let i=-2;i<=2;i++){
    b(i*.39,0,0,.376,.58,1.716,pan)
    for(let j of [-1,1]){
     b(i*.39,j*.303,.897,.053,.025,.107,dark)
     for(let t of [1.52,1.57])b(i*.39,j*.303,t,.241,.025,.013,trim)
    }
   }
   info.fixtures++;return
  }
  if(upper&&type==='queue'){
   for(let i of [-1,1]){
    cyl(...at(x,y,a,i*.857),.008,.159,.048,chrome,7)
    cyl(...at(x,y,a,i*.857),.056,.031,.829,bronze,6)
   }
   b(0,0,.771,1.69,.027,.067,wine)
   info.fixtures++;return
  }
  if(upper&&type==='staff'&&name.includes('휴게'))type='service'
  if(upper&&type==='lobby'&&name.includes('매점'))lamps(x,y,1.9,1.9,a,.16,'pendants','255,217,168')
  if(type==='cos'){
   plinth(2.4,.90,.91)
   b(0,0,.91,1.65,.20,.22,pan)
   b(0,0,1.13,1.68,.22,.022,trim)
   for(let s of [-1,1])C.plane(...at(x,y,a,0,s*.106),h+1.108,1.61,.026,a,lit)
   for(let j of [-1,1])for(let m=-3;m<=3;m++){
    const z=.11+((m+4+k)%3)*.04
    b(m*.25,j*.254,.91,.127,.112,z,colour[(m+4+k)%3])
    b(m*.25,j*.254,.91+z,.084,.084,.044,trim)
   }
   for(let j of [-1,1]){
    let p=at(x,y,a,j*.98)
    cyl(...p,.91,.135,.071,trim,10);cyl(...p,.971,.119,.046,cream,10)
   }
  }else if(type==='lux'||type==='jew'){
   plinth(1.3,.8,.69)
   if(!k)stamp(x,y,2.94,2.1,a,pan)
   b(.16,0,.69,.63,.53,.11,trim)
   for(let j of [-1,1]){
    const l=j<0?-.42:.18,t=j<0?.70:.81,col=j<0?c1:c2
    if(type==='lux'){
     b(l,0,t,.37,.16,.233,col)
     b(l,-.087,t+.168,.366,.016,.094,col)
     b(l,-.101,t+.118,.055,.013,.046,gold)
     for(let s of [-1,1])b(l+s*.093,0,t+.25,.015,.025,.113,col)
     b(l,0,t+.36,.201,.026,.021,col)
    }else{
     b(l,0,t,.23,.24,.066,navy)
     cyl(...at(x,y,a,l,0),t+.074,.068,.029,gold,8)
    }
   }
   if(type==='jew'){
    b(0,0,.695,1.29,.79,.38,glass);b(0,0,1.074,1.30,.8,.021,trim)
   }
  }else if(type==='shop'){
   if(k%3===0||f===6){
    plinth(1.89,.87,.66)
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
     b(.56*i,.01,.67+.081*j,.446,.41,.076,cloth[(i+2+j+k)%7])
     if(f===6)b(.56*i,-.206,.674+.081*j,.182,.014,.052,cream)
    }
   }else{
    b(0,0,0,1.91,.66,.095,base)
    for(let j of [-1,1])b(.863*j,0,.09,.042,.052,1.31,trim)
    b(0,0,1.378,1.88,.042,.043,trim)
    for(let i=-4;i<=4;i++){
     const c=cloth[(floor((i+4)/2)+k)%7],t=.72+.14*((i+4)%3)
     b(i*.176,0,1.307,.026,.027,.071,trim)
     b(i*.176,0,1.295-t,.134,.45,t,c)
     b(i*.176,0,1.17,.158,.54,.134,c)
    }
   }
  }else if(type==='fnb'){
   const style=k%3
   cyl(x,y,0,.262,.08,dark,8);cyl(x,y,.08,.071,.627,trim,6)
   if(style)cyl(x,y,.707,.512,.06,top,10)
   else b(0,0,.707,1.05,.99,.062,top)
   for(let j of [-1,1]){
    const col=[copper,wine,jade,plum][k%4]
    b(j*.738,0,0,.312,.33,.354,base)
    b(j*.738,0,.354,.48,.46,.095,col);b(j*.956,0,.421,.056,.46,.39,col)
    cyl(...at(x,y,a,j*.298),.768,.101,.02,cream,7)
   }
   if(!style){cyl(x,y,.77,.043,.16,trim,6);cyl(x,y,.918,.094,.11,lit,7,.063)}
   lamps(x,y,2.58,2.58,a,upper&&(y>73||x<8||x>72)?.105:.154,'pendants',upper?'255,217,168':null)
  }else if(type==='staff'||type==='store'||type==='dock'){
   b(0,0,0,1.47,.72,.123,walnut)
   for(let l of [-.45,0,.45])for(let j=0;j<(k%2?3:2);j++){
    b(l,0,.13+j*.309,.43,.641,.303,j%2?oak:'#B08A5C');b(l,0,.433+j*.309,.052,.641,.005,cream)
   }
  }else if(k%3===0){
   plinth(1.75,.78,.92);b(.4,0,.927,.33,.135,.057,trim);b(.4,0,1.01,.41,.052,.248,dark)
   b(.4,0,.958,.056,.067,.13,trim);b(-.5,-.14,.925,.26,.29,.04,white)
  }else{
   for(let s of [-1,1]){
    b(0,.33*s,0,1.72,.56,.258,walnut);b(0,.33*s,.258,1.72,.56,.164,c1)
    b(0,.06*s,.4,1.72,.113,.424,c1)
   }
  }
  info.fixtures++
 }
 function planter(x,y,t=1){
  if(!window.ANS_Bridge1971.allow(f,'plant',x,y,1.06*t,1.06*t))return
  const pot='#CFC2AA'
  cyl(x,y,0,.291*t,.475*t,pot,9,.386*t)
  cyl(x,y,.475*t,.345*t,.035*t,'#4A3A2C',9)
  if(!upper)cyl(x,y,.5*t,.035*t,.62*t,'#6b5241',6,.022*t)   // 줄기(12/25): 위 잎 송이가 흙과 떨어져 보였음
  for(let i=0;i<4;i++){
   let a=i*2.4,x1=x+.205*cos(a)*t,y1=y+.19*sin(a)*t,z=.51+i*.086
   const o=cyl(x1,y1,z*t,.178*t,.508*t,i%2?'#4F7A3A':sage,6,.033*t)
   o.rotation.y=a;o.rotation.z=-.36
  }
  field(x,y,2.33*t,2.15*t,0,.42,true)
 }
 // Short backed counters along the *existing* shear walls. Nothing is added
 // across the two diagonal evacuation passages, the shop doors or the wells.



































 // 19.5/11. Two air-handling sections share the south service bay.
 // Local +v is north, toward the lift recess. All service panels face north.
 function plantRoom195(cx,south,name){
  const zinc='#A4B2B6',flange='#728287',rubber='#2D3C42',steel='#415762',panel='#D2D8D6',drain='#588790',rail='#66777A'
  const b=(x,y,z,w,d,H,c,a=0)=>box(cx+x,south+y,z,w,d,H,c,a)
  const pipe=(x,y,z,X,Y,Z,r,c,n=8)=>C.bar(cx+x,south+y,h+z,cx+X,south+Y,h+Z,r,c,n)
  const plant=info.plant195||(info.plant195=[])
  const area={name,units:[],headers:2}
  plant.push(area)
  // Header pair with supports, return and supply. Rise between the equipment
  // bases, not in front of the lift or any of the card readers.
  for(let side of [-1,1]){
   const y=.34+(side+1)*.092,z=.81+.158*side,col=side>0?'#486E81':'#9A614E'
   pipe(-3.98,y,z,3.98,y,z,.072,col)
   pipe(side*.19,y,.022,side*.19,y,z,.072,col)
   for(let sign of [-1,1]){
    pipe(3.93*sign,y,z,3.93*sign,1.15,z,.071,col)
    for(let x of [2.28,3.51])pipe(sign*(x-.03),y,z,sign*(x+.03),y,z,.094,flange)
   }
  }
  for(let x of [-3.08,0,3.08])b(x,.435,0,.065,.47,.587,steel)
  b(0,.43,.07,1.08,.61,.43,rubber)
  // Low common duct, with offset joints. Duct terminations land inside
  // equipment tops. Nothing projects through the storey or the outer wall.
  b(0,2.05,2.57,4.99,.72,.548,zinc)
  for(let x of [-2.43,-1.27,0,1.27,2.43])b(x,2.05,2.546,.042,.768,.596,flange)
  for(let sign of [-1,1]){
   const x=sign*3.062
   area.units.push({x:cx+x,y:south+1.864,width:3.26,depth:1.72})
   field(cx+x,south+1.864,4.93,3.1,0,.56,true)
   const u=(a,v,z,w,d,H,c)=>b(x+a*sign,1.864+v,z,w,d,H,c)
   // Anti-vibration feet, folded plinth and bead lines.
   u(0,0,0,3.26,1.72,.106,'#888E8F')
   for(let a of [-1.294,1.294])u(a,0,.106,.19,1.38,.083,rubber)
   u(0,0,.189,3.15,1.621,.103,steel)
   u(0,0,.292,3.05,1.544,1.43,'#8E9C9E')
   u(0,0,1.722,3.12,1.615,.072,flange)
   u(0,0,1.794,3.064,1.553,.021,panel)
   for(let a of [-1.494,-.453,.482,1.494])u(a,0,.292,.044,1.57,1.43,steel)
   // Three individual service bays, inset doors and lever catches.
   for(let j of [-1,0,1]){
    const a=j*.959
    u(a,.793,.351,.853,.056,1.311,panel)
    u(a+.32,.848,.877,.047,.064,.204,rubber)
    for(let z of [.55,1.395])u(a-.421,.822,z,.042,.03,.116,steel)
   }
   u(.92,.832,.602,.63,.022,.824,steel)
   for(let k=0;k<7;k++)u(.92,.853,.65+k*.114,.598,.047,.046,zinc)
   u(.05,.848,1.025,.411,.079,.476,flange)
   u(.05,.891,1.245,.299,.016,.146,'#173E49')
   for(let k of [-1,0,1])u(.045+k*.101,.896,1.112,.047,.016,.047,['#B55C3A','#C6AE74','#70B494'][k+1])
   // Galvanized intake and gasket. One roof grille per unit.
   u(.733,-.012,1.815,1.109,1.042,.044,steel)
   u(.733,-.012,1.859,1.006,.97,.016,rubber)
   for(let k=-4;k<=4;k++)u(.733+k*.109,-.012,1.876,.05,.974,.022,rail)
   u(-.894,.186,1.815,.97,.844,.073,steel)
   u(-.894,.186,1.888,.861,.72,.682,zinc)
   for(let z of [1.913,2.455])u(-.894,.186,z,.91,.779,.049,flange)
   // External coil branches. Short, aligned valve stems and handles.
   for(let j of [-1,1]){
    const y=1.837+j*.303,z=.827+j*.193,a=x+1.826*sign
    pipe(x+1.50*sign,y,z,a,y,z,.054,drain)
    pipe(a,y,.03,a,y,z,.054,drain)
    pipe(a,y,.41,a,y,.54,.083,flange)
    b(a,y,.521,.186,.045,.038,j<0?'#A4543D':'#4B788F',.37)
   }
   info.fixtures++
  }
 }
 // 11C — fit only the approved rooms. Their existing walls and access cards stay untouched.
 const shelfLayout195=({"2":{"11":[2,5.064,66.302,1.232,1.08,0.298],"12":[5,7.255,69.33,-1.570796,0.535,0.165],"13":[1,14.255,73.537,3.141593,1.418,0.234],"15":[2,74.811,66.83,-1.232,0.69,0.26],"16":[5,72.745,69.33,1.570796,0.535,0.165],"17":[1,65.745,73.537,3.141593,1.418,0.234],"18":[0,36.981006,77.060024,-1.528796,1.36,0.154],"19":[0,9.601176,6.511504,0.549204,1.36,0.154],"20":[0,37.416185,-10.988885,4.608796,1.36,0.154],"21":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"22":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"3":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,9.601176,6.511504,0.549204,1.36,0.154],"19":[0,37.416185,-10.988885,4.608796,1.36,0.154],"20":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"21":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"4":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,9.601176,6.511504,0.549204,1.36,0.154],"19":[0,37.416185,-10.988885,4.608796,1.36,0.154],"20":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"21":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"5":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,9.601176,6.511504,0.549204,1.36,0.154],"19":[0,37.416185,-10.988885,4.608796,1.36,0.154],"20":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"21":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"6":{"10":[2,5.064,66.302,1.232,1.08,0.298],"11":[5,7.255,69.33,-1.570796,0.535,0.165],"12":[1,14.255,73.537,3.141593,1.418,0.234],"14":[2,74.811,66.83,-1.232,0.69,0.26],"15":[5,72.745,69.33,1.570796,0.535,0.165],"16":[1,65.745,73.537,3.141593,1.418,0.234],"17":[0,36.981006,77.060024,-1.528796,1.36,0.154],"18":[0,60.882356,-4.176322,-4.043796,1.36,0.154],"19":[0,74.659978,18.614197,-0.182204,1.36,0.154]},"7":{"12":[3,5.064,66.302,1.232,1.08,0.298],"13":[4,6.24,67.817,3.141593,0.535,0.165],"14":[1,14.255,73.537,3.141593,1.418,0.234],"16":[3,74.811,66.83,-1.232,0.69,0.26],"17":[4,73.76,67.817,3.141593,0.535,0.165],"18":[1,65.745,73.537,3.141593,1.418,0.234]},"8":{"9":[1,5.996,65.84,3.141593,1.28,0.29],"11":[1,74.759,65.84,3.141593,0.688,0.198],"12":[0,11.757997,7.001584,1.571204,1.36,0.154],"13":[0,74.087777,15.729232,-3.346796,1.36,0.154]},"9":{"9":[1,6.4,65.84,3.141593,0.935,0.26],"11":[1,74.759,65.84,3.141593,0.688,0.198]},"10":{"7":[1,5.996,65.84,3.141593,1.28,0.29],"9":[1,74.759,65.84,3.141593,0.688,0.198]}})[f]
 const emptyParts195=new T.BufferGeometry()
 emptyParts195.setAttribute('position',new T.Float32BufferAttribute([],3))
 emptyParts195.setAttribute('normal',new T.Float32BufferAttribute([],3));emptyParts195.setIndex([])
 function stockShelf195(index,name){
  const row=shelfLayout195?.[index]
  if(!row)return false
  const [kind,x,y,a,W,D]=row,shelf=kind===0||kind>3,short=kind>3,food=kind===3||kind===4
  const zinc='#889392',graph='#44514F',ash='#B29B7B',white='#DFDFD5',linen='#D1C8B7',sand='#977F68'
  const palette=food?['#BECEC1','#CBD2C3','#81918A','#D6D8C8']:['#B99364','#B89C79','#D7C3A1','#987454','#99795B','#D3AF81']
  const z0=upper?.008:0
  let units=0,boxes=0
  function piece(u,v,z,w,d,r,c,base=false){
   const o=box(...at(x,y,a,u,v),z+z0,w,d,r,c,a)
   if(!base)o.userData.farGeo=emptyParts195
   units++;return o
  }
  if(shelf){
   const edge=short?.021:.026,H=short?1.458:1.824,R=short?3:4,U=short?2:5,step=(H-.148)/R
   // The metal backs, posts and rails remain one muted silhouette from the atrium.
   piece(0,D*.5-.012,.091,W-.002,.019,H-.102,food?zinc:'#726859',true)
   for(const i of [-1,1])piece((W-edge)*.5*i,-.002,0,edge,D-.006,H,graph,true)
   if(!short)piece(.02,D*.5-.038,.09,.036,.028,H-.092,zinc)
   for(let k=0;k<=R;k++){
    const top=.107+k*step
    piece(0,-.013,top-.032,W-2*edge,D-.03,.032,food?white:ash,true)
    piece(0,-D*.5+.005,top-.026,W-2*edge,.01,.023,food?zinc:'#646860')
    if(k===R)continue
    const slot=(W-.082)/U
    for(let n=0;n<U;n++){
     const seed=f*7+index*5+k*11+n*13
     // R19.10 | full storage. Retain all cartons and supports at both distances.
     const L=slot*(.855+.023*(seed%5)),A=(D-.065)*(.955-.033*(seed%3)),T=(short?.139:.169)+.021*(seed%6),u=(n-U/2+.5)*slot,v=-.024+.005*(seed%3)
     piece(u,v,top,L,A,T,palette[seed%palette.length],true)
     if(food)piece(u,v,top+T,L+.005,A+.008,.025,white)
     else piece(u,v-.003,top+T-.024,L+.004,A+.007,.031,seed%3?linen:sand)
     piece(u+L*.13,v-A*.5-.002,top+T*.37,L*.29,.004,.043,white)
     if((seed&1)&&!short)piece(u+L*.13,v-A*.5-.0045,top+T*.37+.012,L*.18,.002,.011,graph)
     boxes++
    }
   }
  }else if(kind===1){
   for(const s of [-1,1])piece(W*.355*s,0,0,.047,D-.068,.352,graph)
   piece(0,0,.352,W,D,.049,sand,true)
   piece(0,.001,.401,W-.008,D-.018,.075,f===7?'#566661':'#9C806A',true)
   piece(0,D/2-.015,.473,W-.024,.027,.244,ash)
   piece(0,D/2-.044,.518,W-.07,.041,.176,f===7?'#74897A':'#AE9381')
   for(const s of [-1,1])piece(W*.36*s,D/2-.017,.068,.027,.026,.639,graph)
  }else{
   const bins=food?1:2,w=W/bins
   for(let i=0;i<bins;i++){
    const u=w*(i-(bins-1)/2),c=food?zinc:i?'#687E77':'#56646C'
    piece(u,0,0,w-.05,D-.045,.054,graph)
    piece(u,0,.054,w-.036,D-.019,.65,c,true)
    piece(u,0,.704,w-.015,D,.052,food?white:graph,true)
    piece(u,.001,.756,w-.053,D-.046,.018,food?zinc:i?'#97A383':'#95A5AD')
    piece(u,-D*.5+.026,.769,.112,.016,.018,graph)
    if(food)for(let j=0;j<4;j++)piece(u,-D*.5+.005,.116+j*.019,w*.57,.011,.008,graph)
   }
  }
  ;(C.stockAudit195??=[]).push({index,name,kind,x,y,a,W,D,units,boxes})
  occupied.push([x,y,Math.hypot(W,D)*.5]);info.fixtures++
  return true
 }

 const details=[]
 if(!high&&!first)for(let [index,[type,name,p]]of zones.entries()){
  if(type==='wc')continue
  let [x,y,u,v]=bounds(p[0]),W=u-x,D=v-y
  const shop=['shop','jew','cos','lux'].includes(type),staff=['staff','store','dock'].includes(type)
  if(shop||type==='fnb')info.shops++
  if(upper){
   const dining=type==='fnb',hall=name.includes('문화홀'),tech=f===9||name.includes('가전')
   if(type==='void'||name.includes('EV 홀·뒷길')&&f<11){
    if(type==='staff'){
     const X=x<40?11.15:68.85
     lamps(X,61.04,4.2,2.6,0,.115,'panels','255,255,255')
    }
    continue
   }
   const flat=staff||type==='mech'||f===13&&type==='culture'&&!hall
   const grid=flat&&f<13?5:2.4
   const color=flat?'255,255,255':hall?'255,217,168':'255,230,199'
   if(!dining&&!(shop&&(tech||f===10))){
    for(let X=x+.9;X<u-.55;X+=grid)for(let Y=y+.9;Y<v-.55;Y+=grid){
     if(!fits(X,Y,p)||!ring(X,Y)||cores.some(([,,,q])=>pip(X,Y,q)))continue
     lamps(X,Y,grid*1.25,grid*1.25,0,hall?.162:flat?f>=13?.206:.112:type==='culture'?.095:.173,flat?'panels':'downlights',color)
    }
   }
   if(hall){
    const cx=(x+u)/2
    box(cx,v-1.675,0,12.1,2.51,.555,walnut)
    box(cx,v-1.675,.555,12.16,2.51,.054,oak)
    box(cx,v-2.978,0,6.34,.544,.282,walnut)
    for(let i of [-1,0,1])field(cx+i*3,v-2.92,3.92,3.57,0,.295,false,'255,217,168')
    for(let row=0;row<10;row++)for(let j=-7;j<=7;j++){
     const X=cx+j*.607+Math.sign(j)*(.76*(abs(j)>2)),Y=y+1.14+row*.796
     box(X,Y,0,.522,.44,.415,plum)
     box(X,Y-.2,.415,.528,.1,.394,wine)
     info.fixtures++
    }
    details.push([name,150]);continue
   }
   if(f===12&&type==='mech'){
    plantRoom195((x+u)/2,y,name)
    details.push([name,2]);continue
   }
   if(f===11&&type==='culture'){
    // Retain the original partitions and subdued perimeter lighting.
    for(let y1=y+1;y1<v-.4;y1+=1.8)for(let x1 of [x+.33,u-.33])if(fits(x1,y1,p)){
     box(x1,y1,.118,.086,.16,.055,lit);field(x1,y1,1.06,1.06,0,.14)
    }
    continue
   }
   if(dining&&!r19u){
    const sign=doors.map(([X,Z,a,w])=>[...PLAN.local(X,h,Z).slice(0,2),a,w])
     .find(([X,Y,a])=>[-.4,.4].some(t=>fits(...at(X,Y,a,0,t),p)))
    if(sign){
     const [X,Y,a,w]=sign
     field(X,Y,w*1.34,1.88,a,.12,false,'255,217,168')
     C.layer('sliceLid')
     box(X,Y,2.41,w+.042,.125,.306,bronze,a)
     C.plane(X,Y,h+2.401,w-.04,.075,'D',lit).rotation.z=-a
     for(let s of [-1,1])C.text(name,...at(X,Y,a,0,s*.067),h+2.561,w-.032,.267,a+(s>0?PI:0),cream,walnut)
     C.layer('slice')
    }
   }
  }
  const spacing=type==='cos'?1.8:2.4
  if(!upper&&type!=='outdoor'&&type!=='fnb')for(let X=x+.9;X<u-.64;X+=spacing)for(let Y=y+.9;Y<v-.64;Y+=spacing){
   if(!fits(X,Y,p)||!ring(X,Y)||cores.some(([,,,p])=>pip(X,Y,p)))continue
   lamps(X,Y,spacing*1.37,spacing*1.37,0,type==='cos'?.244:shop?.195:staff?.078:.14,'downlights')
  }
  if(type==='outdoor')continue
  if(first&&name==='고객센터·물품보관'){
   fitting(20.24,-3.68,PI-.12,0,type,palettes[0],name)
   occupied.push([20.24,-3.68,1.034])
   details.push([name,1]);continue
  }
  if(stockShelf195(index,name)){details.push([name,1]);continue}
  const palette=cases[name.replace(/-\d+$/,'')]||palettes[(index+f)%palettes.length]
  // 8-1. No public way reaches the sliver north of the WC. Retain
  // each shop's island in the wider west bay facing its own door.
  // A short side on the diagonal entrance gives a clear threshold.
  if(f>=8&&f<=10&&index===0&&type==='shop'){
   const [X,Y]=f===8?[8.22,69.89]:[8.21,69.96],a=-a90
   const half=f===8?[1.045,.61]:[.98,.42]
   if([-1,1].every(i=>[-1,1].every(j=>fits(...at(X,Y,a,i*half[0],j*half[1]),p)))){
    occupied.push([X,Y,1.21])
    fitting(X,Y,a,0,type,palette,name)
    details.push([name,1]);continue
   }
  }
  // Merchandising follows the tangent of the south crescent and then the long
  // axis of the two wings. Keep the central 3 m gallery completely unfurnished.
  let k=0,dx=type==='cos'?4.37:type==='fnb'?3.42:3.83,dy=type==='fnb'?2.77:3.035
  const longY=D>W&&D>9,ax=longY?dy:dx,ay=longY?dx:dy
  const countX=max(1,floor(W/ax)),countY=max(1,floor(D/ay))
  const canPlace=(X,Y,r)=>ring(X,Y)&&!blocked(X,Y,r)&&!nearShow(X,Y,r)&&!keep(X,Y,.48+r*.24)
  const place=(X,Y,forced,moved=false)=>{
   const bay=first&&!moved&&window.Show18?.clearance(X,Y,1.48)
   if(bay){
    const before=k
    for(const delta of [.55,1.1,1.65,2.2])for(const side of [1,-1]){
     const [u,v]=at(X,Y,bay.door.angle,delta*side)
     place(u,v,forced,true)
     if(k>before)return
    }
    return
   }
   // 6F_01. Pull both pieces back from the round facade and leave
   // a return at the glass tee between the two adjacent family rooms.
   if(f===6&&type==='service'){
    if(hypot(X-23.154375,Y-2.1925)<.25)X-=.105
    if(hypot(X-12.545,Y-1.963)<.03){X+=.30;Y+=.62}
    else if(hypot(X-15.207,Y+.959)<.03){X+=.55;Y+=.38}
   }
   if(!fits(X,Y,p)||!canPlace(X,Y,1.42))return
   let a=longY?a90:0
   if(Y<13&&abs(X-40)>9)a=atan2(X-40,25-Y)
   if(forced!==undefined)a=forced
   for(let i of [-1,0,1])for(let j of [-1,1]){
    const [cx,cy]=at(X,Y,a,i*(type==='cos'?1.29:1.12),j*.65)
    if(!ring(cx,cy)||!fits(cx,cy,p)||cores.some(([,,,q])=>pip(cx,cy,q)))return
   }
   if(first&&type==='dock'&&X>=32&&X<=48&&(Y>73||X>38.7&&X<41.3))return
   occupied.push([X,Y,1.255])
   if(k%6===4&&type==='service')planter(X,Y)
   else fitting(X,Y,a,k,type,palette,name)
   k++
  }
  for(let j=0;j<countY;j++)for(let i=0;i<countX;i++)place(x+(i+.5)*W/countX,y+(j+.5)*D/countY)
  if(!k&&W>2.5&&D>1.5)for(let o of [.31,.69])for(let l of [.35,.65])if(!k)place(x+W*o,y+D*l)
  if(upper&&(shop||type==='fnb'||f>=13||name.includes('휴게'))&&k<3){
   // Search along the curved outer walls, where a centred grid misses the bays.
   const sweep=[0,a90,Math.PI*.234,-Math.PI*.234]
   for(let Y=y+.82;Y<v-.7&&k<4;Y+=.43)for(let X=x+.81;X<u-.7&&k<4;X+=.43){
    if(!fits(X,Y,p)||blocked(X,Y,1.42))continue
    const before=k
    for(const a of sweep){place(X,Y,a);if(k>before)break}
   }
  }
  details.push([name,k+(first&&/화장품 [23]/.test(name)?1:0)])
 }
 if(first){
  info.shops=11
  C.layer('slice')
  window.Showroom199?.attach(C)
  C.layer('slice')
  C.fashion19?.staff199?.(294.7,-42.29,Math.PI,-1)
  for(const dx of [-.385,.385])C.fashion19?.staff199?.(300+dx,15.32,0,0)
 }
 fashion19?.finish(details)
 info.displays=details
 // First-floor fixtures outside the tenancies. Scope in world metres.
 if(first){
  C.layer('slice')
  // Floor-one EAS arrays. Count only doors into leased selling areas
  // and their branch entrances. Exclude the family room and showroom.
  const arrays=info.eas1911=[]
  for(const [X,Z,a,W,k,source] of doors){
   if(source!=='front197'||k!=='open'||X===282.67||Z===-47.6||X===300)continue
   const n=Math.floor((W-.084)/.972+1e-6),pitch=Math.min(1.18,(W-.084)/n)
   const record={X,Z,W,lanes:n,clear:pitch-.064,posts:[]};arrays.push(record)
   for(let j=0;j<=n;j++){
    const [u,v]=at(X-260,18-Z,a,(j-n*.5)*pitch)
    const part=(off,y,w,d,H,col)=>box(...at(u,v,a,0,off),y,w,d,H,col,a)
    part(0,.008,.064,.35,.091,'#454647')
    part(0,.099,.051,.289,.129,'#ACACA9')
    part(0,.228,.012,.251,1.205,glass)
    for(let s of [-1,1]){
     part(s*.133,.218,.045,.021,1.22,'#AAAAA6')
     part(s*.119,.259,.017,.006,1.132,'#9E855E')
    }
    part(0,1.435,.045,.284,.043,'#6C6964')
    part(0,1.478,.044,.197,.015,C.glow('#87E5C3',.71))
    record.posts.push([u+260,18-v])
    ;(C.navBlocks??=[]).push({x:u,y:v,a,w:.064,d:.35,h:1.50,id:'eas1-'+arrays.length+'-'+j,role:'gate',space:'plan'})
   }
  }
  const B=(X,Z,y,w,d,t,c,a=0)=>box(X-260,18-Z,y,w,d,t,c,a)
  const R=(X,Z,y,r,H,c,n=12)=>cyl(X-260,18-Z,y,r,H,c,n)
  const stick=(x,z,y,u,v,t,r,c,n=7)=>C.bar(x-260,18-z,y,u-260,18-v,t,r,c,n)
  const metal='#A88B5E',ivory='#F8F2E7',smoke='#2B2D30',board='#E2DACB',wood='#5B4636',steel='#A6A6A2'
  const tag=(str,X,Z,Y,l,d,a,c=ivory,bg=smoke)=>C.text(str,X-260,18-Z,Y,l,d,a,c,bg)
  // Stacked glass leaves slide into side pockets. Their matrices are re-used by pack11.
  const gates=info.slides199=[],moving=[]
  for(let s of [-1,1]){
   const x=300+s*4.95,z=16.7,a=-s*a90
   gates.push({X:x,Z:z,width:3,axis:'Z',stack:'2+2'})
   const done=markDoor195(x-260,1.3,a)
   for(const j of [-1,1]){
    B(x,z+j*1.49,.01,.19,.024,2.33,smoke)
    for(let k of [0,1]){
     const u=x-s*(.138+.037*k),v=z+j*(.375+k*.75),parts=[]
     function leaf(xx,zz,y,w,d,t,c){
      const o=B(xx,zz,y,w,d,t,c)
      o.userData.articulated=true;parts.push([o,o.position.z])
     }
     leaf(u,v,.018,.014,.746,2.298,glass)
     for(const dy of [-1,1])leaf(u,v+dy*.371,.026,.023,.012,2.299,steel)
     for(const y of [.016,2.28])leaf(u,v,y,.028,.751,.047,smoke)
     leaf(u,v,1.15,.022,.73,.028,metal)
     moving.push({s,j,k,parts})
    }
   }
   B(x,16.7,2.321,.24,3.07,.112,smoke)
   B(x-s*.128,16.7,2.353,.06,.26,.069,'#17191A')
   done();wall(x-260,1.3,a,3,.19,board,2.434)
   C.layer('sign199')
   for(const d of [-1,1]){
    B(x+d*.107,z,2.53,.026,2.63,.37,smoke)
    C.label('passage199.'+s+'.'+d,x-260+d*.124,1.3,2.716,2.53,.324,d*a90,(ctx,W,H)=>{
     ctx.fillStyle=ivory;ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.font='bold '+H*.69+'px Georgia,serif';ctx.fillText('AN’S',W*.257,H*.55)
     ctx.fillStyle=metal;ctx.fillRect(W*.119,H*.882,W*.277,.027*H)
     ctx.font='600 '+H*.60+'px Pretendard,sans-serif';ctx.fillText('백화점',W*.599,H*.54)
    })
   }
   C.layer('slice')
   const wx=x-s*.129
   for(let j=0;j<28;j++)B(wx,19.12+j*.251,.013,.041,.237,3.54,wood)
   for(let dx of [0,.018])B(wx-s*dx,22.45,.092,.041,6.95,.035,metal)
   planter(x-260-s*.87,18-24.58,.98)
  }
  // Two independent sensors with a short hold after the last crossing.
  // C.nav actors use cinema coordinates. The east and west thresholds
  // share the same glass and do not open one another.
  const setOpen=(amount,side=0)=>{
   let open=min(1,max(0,amount))
   for(const g of gates)if(!side||Math.sign(g.X-300)===side)g.open=open
   for(let r of moving)if(!side||side===r.s)for(let [o,t]of r.parts){
    o.position.z=t+open*r.j*(r.k?.77:1.513);o.updateMatrix();o.userData.rewrite?.()
   }
  }
  const sense1911=(dt,actors)=>{
   for(const g of gates){
    const hit=actors.some(a=>Math.abs(a.h||0)<.6&&Math.abs(a.x+260-g.X)<1.65&&Math.abs(18-a.y-g.Z)<1.68)
    g.hold=hit?.76:Math.max(0,(g.hold||0)-dt)
    const goal=g.hold>0||C._alarm199?1:0
    if(g.open!==goal)setOpen(g.open+(goal?dt/.56:-dt/.78),Math.sign(g.X-300))
   }
  }
  C.passages199={setOpen,sense1911};setOpen(0)
  C.hooks.push(dt=>sense1911(dt,C.nav?.actors||[]))
  // 19.10. Inward-facing workstations, public counter towards the south doors.
  const X=300, Z=15.27
  const arc1910=(rad,half,thick,H,Y,col,segments=32)=>{
    const step=2*half/segments, chord=2*rad*Math.tan(step/2)
    for(let k=0;k<segments;k++){
      const a=(k+.5)*step-half
      B(X+rad*sin(a),Z+rad*cos(a),Y,chord+.002,thick,H,col,a)
    }
  }
  arc1910(1.083,2.545,.078,.087,.015,smoke)
  arc1910(1.108,2.545,.078,.804,.098,wood)
  arc1910(1.152,2.545,.012,.021,.124,metal)
  arc1910(1.152,2.545,.012,.018,.86,metal)
  arc1910(1.024,2.545,.34,.061,.909,ivory)
  arc1910(1.176,2.545,.026,.024,.877,'#E4C18C')
  for(let i=-30;i<=30;i++){
   const a=i*.083
   if(abs(a)>.44)B(X+1.153*sin(a),Z+1.153*cos(a),.156,.024,.015,.69,'#927357',a)
  }
  B(X,Z+1.128,.29,.905,.078,.417,'#433528')
  tag('고객안내',X,Z+1.171,.495,.756,.198,0,'#F0D6A8',null)
  B(X,Z+.63,.723,1.5,.42,.055,wood)
  for(const side of [-1,1]){
   const x=X+side*.385
   B(x,Z+.637,.789,.19,.101,.099,metal)
   B(x,Z+.661,.847,.362,.07,.217,smoke,-side*.1)
   B(x,Z+.619,.857,.33,.01,.199,'#547080',-side*.1)
   B(x,Z+.478,.785,.31,.106,.015,smoke)
   const clear38=globalThis.Home38?.stage>=5,X38=clear38?X+side*.516:x,Z38=clear38?Z+.191:Z
   R(X38,Z38-.431,.002,clear38?.193:.201,.026,steel)
   R(X38,Z38-.431,.026,.034,.391,smoke)
   R(X38,Z38-.431,.411,.188,.064,'#584635')
   B(X38,Z38-.615,.412,.369,.054,.378,wood)
   B(X38,Z38-.584,.507,.346,.036,.268,'#907058')
  }
  info.concierge1910={center:[X,Z],diameter:2.4,staff:2,seats:2,front:'+Z'}
  // Existing inner service door now protects the enlarged family room.
  C.layer('sign199')
  B(284.39,15.06,1.44,.055,1.15,.246,smoke)
  tag('수유실',284.423,15.06,1.565,.78,.2,a90)
  C.layer('slice')
  B(280.168,15.59,.025,.568,.80,.341,'#9F795F')
  B(280.168,15.59,.366,.592,.798,.086,'#CCAD91')
  B(279.929,15.59,.45,.112,.80,.462,'#B99278')
  for(const s of [-1,1]) B(280.16,15.59+s*.371,.429,.531,.07,.156,'#BB9476')
  R(280.14,16.024,.021,.035,2.192,metal)
  B(280.151,16.037,2.2,.651,.028,.023,metal)
  for(let k=0;k<8;k++) B(279.94+k*.044,16.037,.233,.046,.031+(k%2)*.038,1.956,k%2?'#DED1BD':'#ECDFCC')
  info.nursing1910={old:2.6*3.75,area:2.6*4.90}

  // Nursing room, sink, chair, changing table.
  B(280.19,18.97,.022,.67,.85,.39,'#A1846D');B(280.19,19.31,.39,.67,.17,.58,'#C3A88E')
  B(280.19,18.904,.401,.638,.617,.094,'#CCB193')
  B(281.54,19.36,.045,1.29,.58,.78,wood);B(281.54,19.358,.83,1.32,.61,.061,cream)
  B(281.54,19.35,.895,1.13,.511,.064,'#F5E6D6')
  B(280.13,16.68,.04,.45,.75,.796,board);R(280.14,16.68,.831,.197,.07,ivory)
  stick(279.985,16.68,.87,279.985,16.68,1.06,.019,steel)
  stick(279.985,16.68,1.06,280.114,16.68,1.06,.019,steel)
  // Discrete wheels, frames, push-bars and seats, against the east wall.
  for(let j=0;j<3;j++){
   const x=283.90,z=16.59+j*1.242,pram=j<2,c=pram?'#765D50':'#32496B'
   for(let k of [-1,1]){
    const v=z+k*.242
    for(let i of [-1,1]){
     const r=!pram&&i===1?.274:.094
     stick(x+i*.267,v-.026,r+.017,x+i*.267,v+.026,r+.017,r,smoke,12)
     stick(x+i*.267,v-.03,r+.017,x+i*.267,v+.03,r+.017,r*.68,steel,12)
     stick(x+i*.268,v,r,x-i*.205,v,.574,.017,steel)
    }
    stick(x+.193,v,.39,x+.37,v,.936,.019,steel)
   }
   stick(x+.37,z-.25,.936,x+.37,z+.25,.936,.023,smoke)
   B(x,z,.438,.522,.477,.064,c);B(x+.2,z,.493,.081,.44,.372,c)
   if(pram){B(x-.224,z,.474,.053,.443,.145,c);B(x+.108,z,.855,.284,.455,.052,c)}
  }
  // Folded wall desk and clean-up closet, B23. Wall-attached stock rack, B24.
  B(268.44,-50.54,.04,.71,2.04,.744,wood);B(268.415,-50.54,.788,.792,2.15,.05,ivory)
  for(let i of [-1,0,1]){
   const v=-50.54+i*.615
   B(268.62,v,.836,.125,.152,.169,steel)
   B(268.58,v,.97,.077,.588,.371,smoke)
   B(268.536,v,.992,.016,.533,.314,'#3F5359')
   B(268.172,v,.847,.173,.38,.027,smoke)
  }
  B(267.63,-50.33,.402,.45,.49,.085,smoke);B(267.39,-50.33,.456,.07,.478,.416,smoke);R(267.64,-50.33,.055,.049,.36,steel)
  B(268.44,-52.327,.03,.6,.936,1.973,board)
  for(let i of [-1,1])B(268.129,-52.327+.229*i,.124,.033,.446,1.83,'#B8B4AC')
  // The round wall narrows beyond Z -51.675. Stop the shelf before
  // the turning pocket instead of carrying a full-depth bay into it.
  info.rack1911=[]
  for(let z of [-49.81,-51.06]){
   info.rack1911.push([331.425,z,.554,1.23])
   for(let j of [-1,1])B(331.425,z+.596*j,.018,.532,.035,1.978,steel)
   for(let k=0;k<4;k++){
    B(331.425,z,.1+.485*k,.554,1.23,.04,'#737C7D')
    for(let j=0;j<3;j++){
     B(331.42,z+.375*(j-1),.141+.485*k,.39,.35,.22+.082*((k+j)%3),['#C09B72','#AE835A','#C8AF8B'][(k+j)%3])
     B(331.62,z+.375*(j-1),.235+.485*k,.01,.115,.053,ivory)
    }
   }
  }
  for(let s of [-1,1]){const x=300+s*32.84
   C.layer('sign199')
   tag(s===-1?'방재센터 · 보안':'전시 준비 · 반입',x,-47.49,1.59,1.12,.174,0)
   C.layer('slice')
  }
 }















 // R19.5 A #18. 7F becomes the clear lower passage. The north lounge
 // sits on the 8F landing and shares its exterior mesh in every view.
 if(f===8)info.sky195=cin11.deck?.sky195?.data
 if(f===8)C.sky195=cin11.deck?.sky195
 // Cove washes continue around both turns, then a 3.6 m linear pendant rhythm
 // in each wing. No physical point lights or per-frame lighting updates.
 if(upper&&!high){
  const panels=false,step=panels?5:4.2
  const open=(x,y)=>ring(x,y)&&!zones.some(([,,p])=>fits(x,y,p))&&!cores.some(([,,,p])=>pip(x,y,p))
  const hallLamp=(x,y,a)=>{
   if(!open(x,y)||!open(...at(x,y,a,1.72))||!open(...at(x,y,a,-1.72)))return
   if(panels)lamps(x,y,3.9,3.9,a,.135,'panels','255,255,255')
   else lamps(x,y,4.89,2.92,a,.145,'linear','255,230,199')
  }
  for(let x of [17.42,62.58])for(let y=57;y>6;y-=step)hallLamp(x,y,a90)
  for(let x=17.6;x<65;x+=step)hallLamp(x,63.8,0)
  for(let x of [27.6,52.4])for(let y of [68,72.8])hallLamp(x,y,a90)
  for(let b of data.bridges){
   const [x,y,u,v]=bounds(b)
   for(let X=x+1.42;X<u-.3;X+=3.6)for(let Y of [y+.26,min(v,y+5)-.26]){
    if(pip(X,Y,b))field(X,Y,2.26,1.65,0,.127)
   }
  }
 }
 if(!upper&&!first)for(let j of [1,-1]){
  for(let y=13.8;y<60.5;y+=4.25)lamps(40-j*22.56,y,5.4,2.94,a90,.144,'linear')
  for(let x=20.2;x<40;x+=4.18)lamps(j>0?x:80-x,63.76,5.16,2.47,0,.141,'linear')
  for(let [x,y]of [[18.44,12.57],[21.44,9.02],[25.48,5.45],[30,3.22],[34.1,2.26]]){
   if(first&&x>33)continue
   const u=j>0?x:80-x;if(southEsc(u,y))continue
   lamps(u,y,4.63,2.56,atan2(u-40,21-y),.125,'linear')
  }
 }
 function southEsc(x,y){return !first&&pip(x,y,esc.find(e=>e[1]==='ESC-S')[3])}
 if(!high&&!first)for(let [x,y] of [[f>=4&&!upper?18.42:16.5,58.15],[f>=4&&!upper?61.58:63.5,58.15],[25.33,64.9],[54.67,64.9],[12.9,26.15],[67.1,26.15]]){
  if((!upper||ring(x,y)&&!zones.some(([,,p])=>fits(x,y,p)))&&!keep(x,y,.68)&&!blocked(x,y,.6)&&!cores.some(([,,,p])=>pip(x,y,p)))planter(x,y,1.13)
 }

 // Build the diffuser and its dark upper housing separately. Both buffers join
 // pack11, with no upward-facing light polygons. The map above remains on the
 // flooring while the physical ceiling fittings are hidden by the section cut.
 C.layer('sliceLid')
 const lens=[],hood=[]
 function coneLamp(x,y,z,lamp){
  const r=lamp?.18:.075,N=lamp?7:5,H0=lamp?.178:.032
  const low=[],high=[]
  for(let j=0;j<N;j++){
   const a=2*PI*j/N,dx=cos(a)*r,dy=sin(a)*r,shape=lamp?.36:1.14
   low.push([x+dx,h+z,-y-dy])
   high.push([x+dx*shape,h+z+H0,-y-dy*shape])
  }
  for(let j=1;j<N-1;j++){
   lens.push(...low[0],...low[j+1],...low[j])
   hood.push(...high[0],...high[j],...high[j+1])
  }
  for(let j=0;j<N;j++){
   const k=(j+1)%N
   hood.push(...low[j],...low[k],...high[k],...low[j],...high[k],...high[j])
  }
  if(lamp)cyl(x,y,z+H0,.013,rise-.35-z-H0,dark,5)
 }
 const neutral=upper?C.glow('#FFFFFF',1):null,warm=upper?C.glow('#FFE6C7',1):null
 for(let [x,y,a,type,tint]of lights){
  if(upper&&(type==='panels'||type==='displayBars'||type==='linear')){
   const W=type==='panels'?.6:type==='linear'?3.6:2,D=type==='panels'?.6:.14,Z=type==='panels'?3.57:2.92
   const lens=tint==='255,255,255'?neutral:warm
   box(x,y,Z,W,D,.05,type==='panels'?'#CFCECB':charcoal,a)
   const m=C.plane(x,y,h+Z-.002,W-.016,D-.018,'D',lens);m.rotation.z=-a
   for(let s of [-1,1])C.plane(...at(x,y,a,0,s*D/2),h+Z+.01,W-.025,.022,a+(s<0?PI:0),lens)
   continue
  }
  if(type==='linear'){
   const z=min(3.27,rise-.71)
   box(x,y,z,3.6,.105,.086,bronze,a)
   box(x,y,z-.018,3.54,.075,.02,lit,a)
   for(let s of [-1,1])C.plane(...at(x,y,a,1.49*s),h+z+.079+(rise-z-.42)/2,.015,rise-z-.42,a,C.mtl(dark))
  }else coneLamp(x,y,type==='downlights'?min(4.35,rise-.49):2.25,type==='pendants')
 }
 for(let [triangles,material]of [[lens,lit],[hood,C.mtl(bronze)]]){
  if(!triangles.length)continue
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(triangles,3))
  geo.computeVertexNormals()
  C.add(new T.Mesh(geo,material))
 }
 if(f>=4&&!upper){
  const title=['마당 라운지','책 정원','디저트 바','노을 바'][f-4]
  for(const [x,y,dir]of info.route195.suspended){
   const a=x===40?-a90:0
   // Both faces and the hanger are batched together by entrySign.
   for(let s of [-1,1]){
    const rot=a+(s>0?PI:0)
    const [px,py]=at(x,y,a,0,s*.043)
    C.entrySign195(C,{x:px,y:py,z:h+2.6625,face:rot,floor:f,name:title,sub:'영화관 지붕 정원 · 카페',color:guide,w:1.29,dir:s>0&&dir!=='↓'?(dir==='→'?'←':'→'):dir,hanger:s<0?rise-3.24:0})
   }
  }
 }
 C.finishEntry195?.()
 C.layer('slice')
 // 19.7 — one lift termination or riser per physical service space.
 // Keep maintenance cabinets, guides and furniture in the same metre grid.
 if(data.plan197){
  const plan=data.plan197
  info.plan197={doors:plan.customerDoors,heads:plan.heads,risers:plan.risers,
   shutters:plan.shutters.map(({id,line,closed})=>({id,segments:line.length-(closed?0:1)})),
   family:plan.accessible}
  C.layer('slice')
  function service197(rect,head,id){
   let [l,s,r,n]=rect
   if(f===11&&s===30)s+=.245
   if(f===16&&s===57.75)s+=.16
   if(f===13&&s===42.05)s+=.16
   const x=(l+r)/2,y=(s+n)/2,w=r-l,d=n-s,H=wallTop18
   const pale=head?'#D0C3AC':'#C5B9A3',edge='#665746',reveal='#8E816D',base='#B1A38F'
   const done=markWall18(x,y,0)
   // Full-height sealed upstand. No false opening on the storey above a lift.
   box(x,y,.016,w-.018,d-.018,H-.066,pale)
   box(x,y,H-.05,w-.01,d-.01,.05,head?'#998975':cap)
   if(head){
    const D=d*.62,W=w*.65
    box(x,y,H,W,D,.011,'#726456')
    box(x,y,H+.011,W-.055,D-.055,.016,'#B1A491')
    for(let j of [-1,1]){
     box(x+j*W*.216,y,H+.027,W*.356,D*.53,.009,'#6B6056')
     for(let k=0;k<6;k++)box(x+j*W*.216,y+D*(k-2.5)*.082,H+.036,W*.36,D*.048,.015,'#AD9D85')
    }
   }
   box(x,y,.02,w-.01,d-.01,.104,base)
   for(const sgn of [-1,1]){
    const Y=y+sgn*(d*.5-.006)
    if(head){
     for(let u of [-1,1])box(x+u*w*.234,Y,.13,.012,.009,H-.185,reveal)
     box(x,Y,1.03,.379,.013,.18,edge)
     C.text('승강로',x,Y+sgn*.009,h+1.12,.324,.119,sgn>0?PI:0,'#F6EFE0',edge)
    }else{
     const face=sgn>0?PI:0
     box(x,Y,.42,w*.655,.009,.56,reveal)
     box(x,Y+sgn*.005,.435,w*.655-.015,.01,.53,base)
     for(let k=0;k<4;k++)box(x,Y+sgn*.012,.764+.042*k,w*.477,.007,.017,edge)
    }
   }
   done()
  }
  // Permanently sealed pockets behind the angled partition and wet cores.
  for(const {polygon:ring} of plan.sealed||[]){
   const [x,y,u,v]=bounds(ring),end=markWall18((x+u)/2,(y+v)/2,0)
   const polygon=new T.Shape(ring.map(([x,y])=>new T.Vector2(x,y)))
   const solid=new T.ExtrudeGeometry(polygon,{depth:wallTop18-.105,steps:1,bevelEnabled:false})
   solid.rotateX(-a90);solid.translate(0,h+.014,0)
   const core=C.add(new T.Mesh(solid,C.mtl('#726559')),true)
   core.name='R19.7 · 설비 코어';end()
  }
  for(const t of plan.heads)service197(t.built,true,t.name)
  for(const t of plan.risers)if(!t.existing)service197(t.bounds,false,t.id)
  if(plan.branch17){
   const {route,invert}=plan.branch17
   for(let j=1;j<route.length;j++){
    const [x,y]=route[j-1],[u,v]=route[j]
    C.bar(x,y,h+invert-.01*(j-1),u,v,h+invert-.01*j,.05,'#918C80',8)
   }
  }
  if(f===11){
   for(const s of [-1,1]){
    for(const [y,x,n] of [[49,17.25,'손님 대기 라운지'],[63.4,12.50,'매점 창가 좌석']]){
     const X=s<0?x:80-x
     box(X,y,2.345,1.506,.101,.272,bronze)
     C.text(n,X,y-.054,h+2.481,1.405,.215,0,cream,bronze)
     for(const dx of [-.588,.588])box(X+dx,y,2.617,.017,.017,wallTop18-2.617,bronze)
    }
   }
  }
 }

 if(f===13){
  const a=-PI/2,x=65.5,y=61.425
  const tag=m=>{m.userData.wallSign197=true;m.userData.door195=true;return m}
  tag(box(x,y,2.45,.096,1.868,.4,walnut))
  for(const q of [-1,1])tag(box(x,y+q*.898,2.85,.026,.026,Math.max(.025,wallTop18-2.85),bronze))
  tag(box(x-.049,y,2.468,.009,1.842,.012,gold))
  let text198=C.text('문화센터 안내·대기',x-.052,y,h+2.65,1.63,.21,a,cream,walnut)
  if(text198?.userData)tag(text198)
  box(x,y,.008,.066,1.81,.004,gold)
 }
 wc13(C,level,h)
 if(f>=2&&f<=10)kiosks195(C,f,h,info)
 if(high){
  C.decorAudit=[]
  const decor=upperDecor13(C,f,data)
  info.fixtures=decor.totalSeats
  if(f===17)info.ember195=decor.ember195
  info.shops=f===16?4:f===17?1:0
  info.pendants+=decor.counters.pendantLamps||0
  upperLid13()
  safeguards13()
  tex.needsUpdate=true
 }
 r19u?.finish(g)

 // R19.9 First-floor ceiling and signs. Plan in metres X/Z. No shared floors modified.
 if(first){
  const p199={"exitSpots":[[300,-60,0],[300,30,180],[266.29,-51.84,54],[281.2,-49.8,0],[277.2,-47.6,0],[281.2,-47.6,0],[266,-31.0,0],[268,-29.5,90],[266,-9,0],[268,-7,90],[270.52,14.64,123.45],[295.05,16.7,-90],[289.65,18.2,180],[291.55,25.2,-90],[333.71,-51.84,-54],[318.8,-49.8,0],[322.8,-47.6,0],[318.8,-47.6,0],[334,-31.0,0],[332,-29.5,-90],[334,-9,0],[332,-7,-90],[329.48,14.64,-123.45],[304.95,16.7,90],[310.35,18.2,-180],[308.45,25.2,90]],"emerg":[[270.01,-46.0],[278.58,-46.0],[287.15,-46.0],[304.28,-46.0],[312.85,-46.0],[321.42,-46.0],[329.99,-46.0],[270.01,-36.34],[329.99,-36.34],[271.15,-26.68],[328.85,-26.68],[270.01,-16.99],[329.99,-16.99],[270.01,-7.33],[329.99,-7.33],[270.01,2.33],[329.99,2.33],[270.01,12.03],[329.99,12.03],[277.49,14.49],[322.51,14.49],[285.01,17.0],[314.99,17.0],[295.71,-46],[300,16],[300,26],[306.95,-7.1],[305.2,-29]],"spray":[[265.45,-49.3],[265.45,-43.14],[265.45,-40.06],[265.45,-27.74],[265.45,-24.66],[265.45,-21.58],[265.45,-18.5],[265.45,-3.1],[265.45,-0.02],[265.45,3.06],[268.53,-52.38],[268.53,-49.3],[268.53,-46.22],[268.53,-43.14],[268.53,-40.06],[268.53,-36.98],[268.53,-33.9],[268.53,-30.82],[268.53,-21.58],[268.53,-18.5],[268.53,-15.42],[268.53,-6.18],[268.53,-3.1],[268.53,-0.02],[268.53,3.06],[268.53,6.14],[268.53,9.22],[271.61,-55.46],[271.61,-52.38],[271.61,-49.3],[271.61,-46.22],[271.61,-43.14],[271.61,-40.06],[271.61,-36.98],[271.61,-33.9],[271.61,-30.82],[271.61,-27.74],[271.61,-24.66],[271.61,-21.58],[271.61,-18.5],[271.61,-15.42],[271.61,-12.34],[271.61,-9.26],[271.61,-6.18],[271.61,-3.1],[271.61,-0.02],[271.61,3.06],[271.61,6.14],[271.61,9.22],[271.61,12.3],[271.61,15.38],[274.69,-55.46],[274.69,-52.38],[274.69,-49.3],[274.69,-46.22],[274.69,-43.14],[274.69,-40.06],[274.69,-36.98],[274.69,-33.9],[274.69,-30.82],[274.69,-27.74],[274.69,-24.66],[274.69,-21.58],[274.69,-18.5],[274.69,-15.42],[274.69,-12.34],[274.69,-9.26],[274.69,-6.18],[274.69,-3.1],[274.69,-0.02],[274.69,3.06],[274.69,6.14],[274.69,9.22],[274.69,12.3],[274.69,15.38],[274.69,18.46],[277.77,-46.22],[277.77,-43.14],[277.77,-40.06],[277.77,-36.98],[277.77,-33.9],[277.77,-30.82],[277.77,-12.34],[277.77,-9.26],[277.77,-6.18],[277.77,-3.1],[277.77,-0.02],[277.77,3.06],[277.77,6.14],[277.77,9.22],[277.77,12.3],[277.77,15.38],[277.77,18.46],[277.77,21.54],[280.85,-46.22],[280.85,-43.14],[280.85,-40.06],[280.85,-36.98],[280.85,-33.9],[280.85,-30.82],[280.85,-27.74],[280.85,-24.66],[280.85,-21.58],[280.85,-18.5],[280.85,-15.42],[280.85,-12.34],[280.85,-9.26],[280.85,-6.18],[280.85,-3.1],[280.85,-0.02],[280.85,3.06],[280.85,6.14],[280.85,9.22],[280.85,12.3],[280.85,15.38],[280.85,18.46],[280.85,21.54],[283.93,-46.22],[283.93,-43.14],[283.93,-40.06],[283.93,-21.58],[283.93,-18.5],[283.93,6.14],[283.93,9.22],[283.93,12.3],[283.93,15.38],[283.93,18.46],[283.93,21.54],[283.93,24.62],[287.01,-58.54],[287.01,-55.46],[287.01,-52.38],[287.01,-49.3],[287.01,-46.22],[287.01,-43.14],[287.01,-40.06],[287.01,-21.58],[287.01,-18.5],[287.01,6.14],[287.01,9.22],[287.01,12.3],[287.01,15.38],[287.01,18.46],[287.01,21.54],[287.01,24.62],[290.09,-58.54],[290.09,-55.46],[290.09,-52.38],[290.09,-49.3],[290.09,-46.22],[290.09,-43.14],[290.09,-40.06],[290.09,-21.58],[290.09,-18.5],[290.09,6.14],[290.09,12.3],[290.09,15.38],[293.17,-58.54],[293.17,-55.46],[293.17,-52.38],[293.17,-49.3],[293.17,-46.22],[293.17,-43.14],[293.17,-40.06],[293.17,-21.58],[293.17,-18.5],[293.17,6.14],[293.17,12.3],[293.17,15.38],[296.25,-58.54],[296.25,-55.46],[296.25,-52.38],[296.25,-49.3],[296.25,-46.22],[296.25,-43.14],[296.25,-40.06],[296.25,-21.58],[296.25,-18.5],[296.25,6.14],[296.25,12.3],[296.25,15.38],[296.25,18.46],[296.25,21.54],[296.25,24.62],[296.25,27.7],[299.33,-58.54],[299.33,-55.46],[299.33,-52.38],[299.33,-49.3],[299.33,-46.22],[299.33,-43.14],[299.33,-40.06],[299.33,-21.58],[299.33,-18.5],[299.33,6.14],[299.33,12.3],[299.33,15.38],[299.33,18.46],[299.33,21.54],[299.33,24.62],[299.33,27.7],[302.41,-58.54],[302.41,-55.46],[302.41,-52.38],[302.41,-49.3],[302.41,-46.22],[302.41,-43.14],[302.41,-40.06],[302.41,-36.98],[302.41,-33.9],[302.41,-30.82],[302.41,-27.74],[302.41,-24.66],[302.41,-21.58],[302.41,-18.5],[302.41,6.14],[302.41,9.22],[302.41,12.3],[302.41,15.38],[302.41,18.46],[302.41,21.54],[302.41,24.62],[302.41,27.7],[305.49,-58.54],[305.49,-55.46],[305.49,-52.38],[305.49,-49.3],[305.49,-46.22],[305.49,-43.14],[305.49,-40.06],[305.49,-36.98],[305.49,-33.9],[305.49,-30.82],[305.49,-27.74],[305.49,-24.66],[305.49,-21.58],[305.49,-18.5],[305.49,6.14],[305.49,9.22],[305.49,12.3],[305.49,15.38],[308.57,-58.54],[308.57,-55.46],[308.57,-52.38],[308.57,-49.3],[308.57,-46.22],[308.57,-43.14],[308.57,-40.06],[308.57,-24.66],[308.57,-21.58],[308.57,-18.5],[308.57,-15.42],[308.57,-12.34],[308.57,-9.26],[308.57,-6.18],[308.57,-3.1],[308.57,-0.02],[308.57,3.06],[308.57,6.14],[308.57,9.22],[308.57,12.3],[308.57,15.38],[311.65,-58.54],[311.65,-55.46],[311.65,-52.38],[311.65,-49.3],[311.65,-46.22],[311.65,-43.14],[311.65,-40.06],[311.65,-36.98],[311.65,-33.9],[311.65,-30.82],[311.65,-27.74],[311.65,-24.66],[311.65,-21.58],[311.65,-18.5],[311.65,-15.42],[311.65,-12.34],[311.65,-9.26],[311.65,-6.18],[311.65,-3.1],[311.65,-0.02],[311.65,3.06],[311.65,6.14],[311.65,9.22],[311.65,12.3],[311.65,15.38],[314.73,-46.22],[314.73,-43.14],[314.73,-40.06],[314.73,-36.98],[314.73,-33.9],[314.73,-30.82],[314.73,-27.74],[314.73,-24.66],[314.73,-21.58],[314.73,-18.5],[314.73,-15.42],[314.73,-12.34],[314.73,-9.26],[314.73,-6.18],[314.73,-3.1],[314.73,-0.02],[314.73,3.06],[314.73,6.14],[314.73,9.22],[314.73,12.3],[314.73,15.38],[314.73,18.46],[314.73,21.54],[314.73,24.62],[317.81,-46.22],[317.81,-36.98],[317.81,-33.9],[317.81,-30.82],[317.81,-27.74],[317.81,-24.66],[317.81,-21.58],[317.81,-18.5],[317.81,-15.42],[317.81,-12.34],[317.81,-9.26],[317.81,-6.18],[317.81,-3.1],[317.81,-0.02],[317.81,3.06],[317.81,6.14],[317.81,9.22],[317.81,12.3],[317.81,15.38],[317.81,18.46],[317.81,21.54],[317.81,24.62],[320.89,-46.22],[320.89,-43.14],[320.89,-40.06],[320.89,-36.98],[320.89,-33.9],[320.89,-30.82],[320.89,-12.34],[320.89,-9.26],[320.89,-6.18],[320.89,-3.1],[320.89,-0.02],[320.89,3.06],[320.89,6.14],[320.89,9.22],[320.89,12.3],[320.89,15.38],[320.89,18.46],[320.89,21.54],[323.97,-46.22],[323.97,-43.14],[323.97,-40.06],[323.97,-36.98],[323.97,-33.9],[323.97,-30.82],[323.97,-12.34],[323.97,-9.26],[323.97,-6.18],[323.97,-3.1],[323.97,-0.02],[323.97,3.06],[323.97,6.14],[323.97,9.22],[323.97,12.3],[323.97,15.38],[323.97,18.46],[327.05,-55.46],[327.05,-52.38],[327.05,-49.3],[327.05,-46.22],[327.05,-43.14],[327.05,-40.06],[327.05,-36.98],[327.05,-33.9],[327.05,-30.82],[327.05,-27.74],[327.05,-24.66],[327.05,-21.58],[327.05,-18.5],[327.05,-15.42],[327.05,-12.34],[327.05,-9.26],[327.05,-6.18],[327.05,-3.1],[327.05,-0.02],[327.05,3.06],[327.05,6.14],[327.05,9.22],[327.05,12.3],[327.05,15.38],[330.13,-52.38],[330.13,-49.3],[330.13,-46.22],[330.13,-43.14],[330.13,-40.06],[330.13,-36.98],[330.13,-33.9],[330.13,-30.82],[330.13,-21.58],[330.13,-18.5],[330.13,-15.42],[330.13,-6.18],[330.13,-3.1],[330.13,-0.02],[330.13,3.06],[330.13,6.14],[330.13,9.22],[330.13,12.3],[333.21,-52.38],[333.21,-49.3],[333.21,-43.14],[333.21,-40.06],[333.21,-27.74],[333.21,-24.66],[333.21,-21.58],[333.21,-18.5],[333.21,-3.1],[333.21,-0.02],[333.21,3.06],[333.21,6.14]],"smoke":[[266.99,-50.84],[266.99,-26.2],[266.99,-20.04],[266.99,-1.56],[266.99,4.6],[273.15,-50.84],[273.15,-44.68],[273.15,-38.52],[273.15,-32.36],[273.15,-26.2],[273.15,-20.04],[273.15,-13.88],[273.15,-7.72],[273.15,-1.56],[273.15,4.6],[273.15,10.76],[273.15,16.92],[279.31,-44.68],[279.31,-38.52],[279.31,-32.36],[279.31,-7.72],[279.31,-1.56],[279.31,4.6],[279.31,10.76],[279.31,16.92],[279.31,23.08],[285.47,-44.68],[285.47,-20.04],[285.47,10.76],[285.47,16.92],[285.47,23.08],[291.63,-57.0],[291.63,-50.84],[291.63,-44.68],[291.63,-20.04],[291.63,10.76],[291.63,16.92],[297.79,-57.0],[297.79,-50.84],[297.79,-44.68],[297.79,-20.04],[297.79,10.76],[297.79,16.92],[297.79,23.08],[297.79,29.24],[303.95,-57.0],[303.95,-50.84],[303.95,-44.68],[303.95,-38.52],[303.95,-32.36],[303.95,-26.2],[303.95,-20.04],[303.95,10.76],[303.95,16.92],[303.95,23.08],[303.95,29.24],[310.11,-57.0],[310.11,-50.84],[310.11,-44.68],[310.11,-20.04],[310.11,-13.88],[310.11,-7.72],[310.11,-1.56],[310.11,4.6],[310.11,10.76],[310.11,16.92],[316.27,-44.68],[316.27,-38.52],[316.27,-32.36],[316.27,-26.2],[316.27,-20.04],[316.27,-13.88],[316.27,-7.72],[316.27,-1.56],[316.27,4.6],[316.27,10.76],[316.27,16.92],[316.27,23.08],[322.43,-44.68],[322.43,-38.52],[322.43,-32.36],[322.43,-7.72],[322.43,-1.56],[322.43,4.6],[322.43,10.76],[322.43,16.92],[328.59,-50.84],[328.59,-44.68],[328.59,-38.52],[328.59,-32.36],[328.59,-26.2],[328.59,-20.04],[328.59,-13.88],[328.59,-7.72],[328.59,-1.56],[328.59,4.6],[328.59,10.76],[334.75,-26.2],[334.75,-20.04],[334.75,-1.56]],"lamp":[[265.28,-26.56],[265.28,-24.76],[265.28,-22.96],[265.28,-21.17],[265.28,-19.33],[265.28,-17.53],[265.49,-4.4],[265.49,-2.61],[265.49,-0.77],[265.49,1.03],[265.7,-42.61],[265.7,-40.19],[267.08,-26.56],[267.08,-24.76],[267.08,-22.96],[267.08,-21.17],[267.08,-19.33],[267.08,-17.53],[267.33,-4.4],[267.33,-2.61],[267.33,-0.77],[267.33,1.03],[267.33,2.83],[267.33,4.63],[267.33,6.42],[268.08,-42.61],[268.08,-40.19],[268.92,-22.96],[268.92,-21.17],[268.92,-19.33],[268.92,-17.53],[268.92,-15.73],[269.13,-4.4],[269.13,-2.61],[269.13,-0.77],[269.13,1.03],[269.13,2.83],[269.13,4.63],[269.13,6.42],[269.13,8.22],[269.13,10.02],[270.51,-42.61],[270.51,-40.19],[270.51,-37.8],[270.51,-35.38],[270.51,-33.0],[270.72,-22.96],[270.72,-21.17],[270.72,-19.33],[270.72,-17.53],[270.72,-15.73],[270.93,-4.4],[270.93,-2.61],[270.93,-0.77],[270.93,1.03],[270.93,2.83],[270.93,4.63],[270.93,6.42],[270.93,8.22],[270.93,10.02],[270.93,11.82],[272.72,-4.4],[272.72,-2.61],[272.72,-0.77],[272.72,1.03],[272.72,2.83],[272.72,4.63],[272.72,6.42],[272.72,8.22],[272.72,10.02],[272.89,-42.61],[272.89,-40.19],[272.89,-37.8],[272.89,-35.38],[272.89,-33.0],[273.35,15.45],[273.35,17.25],[274.52,-4.4],[274.52,-2.61],[274.52,-0.77],[274.52,1.03],[274.52,2.83],[274.52,4.63],[274.52,6.42],[274.52,8.22],[275.15,15.45],[275.15,17.25],[275.15,19.05],[275.32,-42.61],[275.32,-40.19],[275.32,-37.8],[275.32,-35.38],[275.32,-33.0],[276.32,-4.4],[276.32,-2.61],[276.32,-0.77],[276.32,1.03],[276.32,2.83],[276.32,6.42],[276.95,13.66],[276.95,15.45],[276.95,17.25],[276.95,20.85],[278.74,11.82],[278.74,13.66],[278.74,15.45],[278.74,17.25],[278.74,19.05],[278.74,20.85],[280.54,20.85],[280.54,22.64],[280.79,13.28],[280.79,15.66],[280.79,18.09],[282.34,20.85],[282.34,22.64],[282.34,24.44],[283.22,15.66],[283.22,18.09],[283.63,-41.98],[284.14,22.64],[284.14,24.44],[285.93,22.64],[285.93,24.44],[285.93,26.24],[286.06,-41.98],[288.44,-41.98],[290.87,-41.98],[296.38,14.58],[296.38,17.0],[296.38,19.38],[296.38,21.76],[296.38,24.19],[296.38,26.57],[296.38,29.0],[298.81,14.58],[298.81,17.0],[298.81,19.38],[298.81,21.76],[298.81,24.19],[298.81,26.57],[298.81,29.0],[301.19,14.58],[301.19,17.0],[301.19,19.38],[301.19,21.76],[301.19,24.19],[301.19,26.57],[301.19,29.0],[303.62,14.58],[303.62,17.0],[303.62,19.38],[303.62,21.76],[303.62,24.19],[303.62,26.57],[303.62,29.0],[309.13,-41.98],[311.56,-41.98],[313.94,-41.98],[314.02,22.64],[314.02,24.44],[314.02,26.24],[315.82,22.64],[315.82,24.44],[316.37,-41.98],[316.83,15.66],[316.83,18.09],[317.62,20.85],[317.62,22.64],[317.62,24.44],[319.21,13.28],[319.21,15.66],[319.21,18.09],[319.46,20.85],[319.46,22.64],[321.26,11.82],[321.26,13.61],[321.26,15.45],[321.26,17.25],[321.26,19.05],[321.26,20.85],[323.05,13.61],[323.05,15.45],[323.05,17.25],[323.05,20.85],[323.68,-4.44],[323.68,-2.65],[323.68,-0.85],[323.68,0.95],[323.68,2.75],[323.68,6.34],[324.68,-42.61],[324.68,-40.19],[324.68,-37.8],[324.68,-35.38],[324.68,-33.0],[324.85,15.45],[324.85,17.25],[324.85,19.05],[325.48,-4.44],[325.48,-2.65],[325.48,-0.85],[325.48,0.95],[325.48,2.75],[325.48,4.54],[325.48,6.34],[325.48,8.18],[326.65,15.45],[326.65,17.25],[327.11,-42.61],[327.11,-40.19],[327.11,-37.8],[327.11,-35.38],[327.11,-33.0],[327.28,-4.44],[327.28,-2.65],[327.28,-0.85],[327.28,0.95],[327.28,2.75],[327.28,4.54],[327.28,6.34],[327.28,8.18],[327.28,9.98],[329.07,-4.44],[329.07,-2.65],[329.07,-0.85],[329.07,0.95],[329.07,2.75],[329.07,4.54],[329.07,6.34],[329.07,8.18],[329.07,9.98],[329.07,11.77],[329.49,-42.61],[329.49,-40.19],[329.49,-37.8],[329.49,-35.38],[329.49,-33.0],[329.62,-21.17],[329.62,-18.74],[329.62,-16.36],[330.87,-4.44],[330.87,-2.65],[330.87,-0.85],[330.87,0.95],[330.87,2.75],[330.87,4.54],[330.87,6.34],[330.87,8.18],[330.87,9.98],[331.92,-42.61],[331.92,-40.19],[332.0,-18.74],[332.67,-4.44],[332.67,-2.65],[332.67,-0.85],[332.67,0.95],[332.67,2.75],[332.67,4.54],[332.67,6.34],[334.3,-42.61],[334.3,-40.19],[334.42,-25.93],[334.42,-23.55],[334.42,-21.17],[334.42,-18.74],[334.47,-4.44],[334.47,-2.65],[334.47,-0.85],[334.47,0.95]],"linear":[[297.875,-46.55,0],[293.625,-46.55,0],[289.375,-46.55,0],[285.125,-46.55,0],[280.875,-46.55,0],[278.75,-46.55,1],[270.25,-46.55,1],[278.75,-42.3,1],[278.75,-38.05,1],[278.75,-33.8,1],[278.75,-29.55,1],[278.75,-8.3,1],[278.75,-4.05,1],[278.75,0.2,1],[278.75,4.45,1],[278.75,8.7,1],[274.5,-29.55,1],[270.25,-29.55,1],[274.5,-8.3,1],[287.25,12.95,0],[287.25,17.2,0],[291.5,17.2,0],[302.125,-46.55,0],[306.375,-46.55,0],[310.625,-46.55,0],[314.875,-46.55,0],[319.125,-46.55,0],[321.25,-46.55,1],[329.75,-46.55,1],[321.25,-42.3,1],[321.25,-38.05,1],[321.25,-33.8,1],[321.25,-29.55,1],[321.25,-8.3,1],[321.25,-4.05,1],[321.25,0.2,1],[321.25,4.45,1],[321.25,8.7,1],[325.5,-29.55,1],[329.75,-29.55,1],[325.5,-8.3,1],[312.75,12.95,0],[312.75,17.2,0],[308.5,17.2,0]],"cinemaDoors":[[280.24,5.4],[282.5,-31.8],[307.6,-33.05],[282.5,-26],[282.30,-19.45],[282.5,-15.5],[282.5,-6.7],[282.5,2.5]],"grilles":[[299.81,-53.72],[267.24,-52.34],[269.01,-38.5],[269.73,-18.35],[276.21,4.425],[276.51,18.963],[282.35,16.64],[318.35,16.64],[332.23,7.875],[322.3,18.273],[331.57,-21.11],[330.89,-38.5],[333.13,-50.96],[300.61,-41.98],[288.23,-40.6],[313.01,-43.36],[287.71,-53.72],[312.11,-53.72],[300.06,20.43]],"cabinets":[[271.8,-47.553,0.0,0,1],[279.0,-47.494,0.0,0,48],[285.54,-47.494,0.0,1,50],[283.28,-47.494,0.0,0,50],[316.72,-47.494,0.0,0,51],[314.46,-47.494,0.0,1,51],[321.0,-47.494,0.0,0,49],[328.2,-47.553,0.0,0,12],[269.72,-44.706,3.1415927,0,112],[330.28,-44.706,-3.1415927,0,113],[288.32,-40.106,3.1415927,0,-5],[311.68,-40.106,-3.1415927,0,-5],[301.18,-39.894,0.0,0,-5],[280.226,-38.0,1.5707963,0,-5],[282.41,-36.0,-1.5707963,0,-5],[320.006,-36.0,1.5707963,0,-5],[268.98,-30.894,0.0,1,116],[331.02,-30.894,0.0,1,117],[307.51,-26.75,-1.5707963,0,-5],[311.08,-20.09,3.1415927,0,-5],[270.606,-11.25,1.5707963,0,108],[329.394,-11.25,-1.5707963,0,109],[282.41,-12.0,-1.5707963,1,-5],[320.006,-12.0,1.5707963,1,-5],[280.226,-10.0,1.5707963,0,-5],[310.26,-14.2,-1.5707963,0,-5],[269.55,-6.106,3.1415927,1,120],[330.45,-6.106,-3.1415927,1,121],[281.5396,8.0116,-0.861668,0,-5],[318.4604,8.0116,0.861668,0,-5],[316.5222,9.7663,0.6269273,0,-5],[279.4,12.9,-1.5707963,0,130],[283.9916,10.1216,-0.5840187,0,-5],[320.6,12.9,1.5707963,0,131],[284.606,16.0,1.5707963,1,134],[315.394,16.0,-1.5707963,1,135]]}
  const local199=([X,Z])=>[X-260,18-Z], zone199=id=>zones.find(z=>z[3]?.bid===id)?.[2]?.[0]
  const audit199=info.fire199={heads:0,detectors:0,emergency:0,ducts:0,linear:0,spots:0,panels:0,
   cabinets:0,hose:0,bell:0,signs:0,doors:0,low:0,maps:0,boards:0,hanging:0,turns:0,curtains:0,segments:0,cinemaDoors:p199.cinemaDoors.length}
  const movie199=[[20,14],[20,62],[22.5,62],[22.5,58],[32,58],[32,62],[48,62],[48,58],[60,58],[60,14]]
  for(let i=1;i<80;i++)movie199.push([40+20*cos(i*PI/80),14-10*sin(i*PI/80)])
  // C1 has the high, star-lit lobby soffit. B14 is a separate fit-out, carried by the car showroom.
  const level199=(x,y)=>{
   if(x>=20&&x<=60&&y>=4&&y<=58&&pip(x,y,movie199))return y<13?16.4:3.5
   if(x>=20&&x<22.5&&y<=62&&y>58)return 3.5
   if((x>26.3&&x<29.3||x>50.7&&x<53.7)&&y>=65.6&&y<=76.7)return 3.35
   return 3.6
  }
  C.layer('sliceLid')
  // The opening has the same 80 arc edges as the cinema footprint. Keep EV and ESC cut-outs free.
  const ceiling199=new T.Shape(pts(outside)),base199='#EFE9DE'
  function hole199(ring,inset=0){
   const [l,b,r,t]=bounds(ring),cx=(l+r)/2,cy=(b+t)/2
   const path=ring.map(([x,y])=>[x-inset*(x-cx)/(r-l),y-inset*(y-cy)/(t-b)])
   ceiling199.holes.push(new T.Path(pts(path)))
  }
  hole199(movie199)
  hole199(zone199('B13'),.044)
  for(const [k,id,n,p] of cores)if(['ev','esc','shaft','stair'].includes(k))hole199(k==='esc'?lifts18.cut1910([k,id,n,p])[3]:p,.06)
  const cg199=new T.ShapeGeometry(ceiling199)
  cg199.rotateX(-a90);cg199.translate(0,h+3.6,0)
  const coat199=new T.MeshStandardMaterial({color:linear11(base199),metalness:0,roughness:.85,side:T.BackSide})
  C.add(new T.Mesh(cg199,coat199),true)
  const amber199=C.glow('#FFE0B2',.83),warm199=C.glow('#FFEBCE',.89),cool199=C.glow('#F5FAFF',.82)
  const trim199=(p,z,colour)=>{
   const [l,b,r,t]=bounds(p)
   for(let j=0;j<p.length;j++){
    const a=p[j],q=p[(j+1)%p.length],dx=q[0]-a[0],dy=q[1]-a[1],L=hypot(dx,dy)
    if(L<.41)continue
    const side=pip((a[0]+q[0])/2-.06*dy/L,(a[1]+q[1])/2+.06*dx/L,p)?1:-1
    const offset=(u,v,s)=>[u+.07*s*dx/L-.16*side*dy/L,v+.07*s*dy/L+.16*side*dx/L]
    line(offset(...a,1),offset(...q,-1),.043,z-.034,.028,colour)
   }
  }
  for(const id of ['B17','B18']){
   const p=zone199(id),[l,b,r,t]=bounds(p)
   box((l+r)/2,(b+t)/2,3.35,r-l,t-b,.25,base199)
   trim199(p,3.35,amber199)
   field((l+r)/2,(b+t)/2,r-l+.3,t-b,0,.128,false,'255,228,189')
  }
  for(const [k,id,n,p] of cores)if(k==='wc')trim199(p,3.6,amber199)
  for(const id of ['B3','B4','B6'])trim199(zone199(id),3.6,amber199)
  // B2 perimeter slots and warm indirect rail light. The moving handrail meshes stay in their own layer.
  for(const side of [-1,1]){
   for(const [u,y,v,z] of [[19.74,14,19.74,61.75],[19.74,61.75,17.4,62.88],[17.4,62.88,4.38,62.88],[17.24,48.7,8.38,48.7],[12.32,46.2,12.32,32.24],[12.32,32.24,8.4,32.24],[17.1,23.92,17.1,17.2],[17.1,17.2,17.94,7.9],[20.1,6.31,24.1,6.31],[22.5,62.28,39.94,62.28]])
    line([40+side*u,y],[40+side*v,z],.047,3.548,.027,warm199)
   for(const dx of [21.23,24.77])field(40+side*dx,38.5,1.16,15,0,.21,false,'255,222,175')
  }
  // Flush ceiling fittings share indexed r147 meshes. Omit buried top caps.
  const circles199=new Map()
  function recessed199(x,y,z,r,c,n){
   if(!circles199.has(n))circles199.set(n,new T.CircleGeometry(1,n).rotateX(a90))
   const m=new T.Mesh(circles199.get(n),C.mtl(c));m.position.set(x,h+z,-y);m.scale.set(r,1,r);C.add(m)
  }
  const lens199=new T.CylinderGeometry(1,1,1,5)
  lens199.setIndex([...lens199.index.array.slice(0,30),...lens199.index.array.slice(45)])
  lens199.clearGroups()
  const B199=zones.filter(z=>z[3]?.bid)
  for(const [X,Z] of p199.lamp){
   const x=X-260,y=18-Z,id=B199.find(z=>fits(x,y,z[2]))?.[3]?.bid
   const goldLight=['B3','B4','B6'].includes(id),cosmetics=['B5','B7','B8','B9','B10'].includes(id),power=goldLight?.195:cosmetics?.244:.16
   const top=level199(x,y)
   recessed199(x,y,top-.019,.106,goldLight?bronze:chrome,8)
   recessed199(x,y,top-.025,.082,goldLight?amber199:warm199,8)
   field(x,y,3.35,3.27,0,power,false,goldLight?'255,203,144':'255,231,194')
   audit199.spots++
  }
  for(const [X,Z,dir] of p199.linear){
   const x=X-260,y=18-Z,a=dir?a90:0,L=1.8
   box(x,y,2.75,L,.12,.063,steel13,a)
   box(x,y,2.744,L-.043,.096,.012,warm199,a)
   for(const u of [-.67,.67])cyl(...at(x,y,a,u),2.813,.009,3.6-2.813,steel13,5)
   field(x,y,L+2.47,3.27,a,.144,false,'255,229,189')
   audit199.linear++
  }
  for(const side of [-1,1])for(const y of [66.65,71.65]){
   const x=40+side*33.14
   box(x,y,3.567,.63,.63,.03,chrome);box(x,y,3.56,.60,.60,.014,cool199)
   field(x,y,5.25,5.23,0,.14,false,'245,250,255');audit199.panels++
  }
  info.downlights+=audit199.spots;info.linear+=audit199.linear;info.panels=audit199.panels
  tex.needsUpdate=true

  // safeguards13 fittings, using 1F-local mounting heights. Cinema auditoria retain fireKit12.
  C.layer('sliceLid')
  for(const pt of p199.spray){
   const [x,y]=local199(pt),z=level199(x,y)
   recessed199(x,y,z-.009,.041,steel13,6)
   cyl(x,y,z-.065,.027,.057,'#B23A2E',5).geometry=lens199
   audit199.heads++
  }
  for(const pt of p199.smoke){
   const [x,y]=local199(pt),z=level199(x,y)
   cyl(x,y,z-.051,.074,.051,white,7)
   recessed199(x,y,z-.056,.052,graphite13,7)
   audit199.detectors++
  }
  for(const pt of p199.emerg){
   const [x,y]=local199(pt),z=level199(x,y)
   box(x,y,z-.069,.318,.095,.064,steel13)
   box(x,y,z-.081,.27,.054,.012,cool199)
   audit199.emergency++
  }
  const grille199=(x,y,a=0)=>{
   const z=level199(x,y)
   box(x,y,z-.036,.76,.29,.036,graphite13,a)
   for(let i=-3;i<=3;i++)C.plane(...at(x,y,a,0,i*.036),h+z-.04,.698,.019,'D',C.mtl(steel13)).rotation.z=-a
   audit199.ducts++
  }
  for(const pt of p199.grilles)grille199(...local199(pt))
  for(const [x,y,a] of [[18.38,51,a90],[61.62,51,a90],[57.3,29,a90],[22.7,29,a90],[40,64.9],[28.5,1.18],[51.5,1.18],
   [21.28,48,a90],[47,25,a90],[52.5,28,a90],[34,36],[42,49],[48,52,a90],[41,8],[50,7],[53.6,46],[54.8,55.5],[36,54.5]])grille199(x,y,a)
  for(const [k,id,n,p] of cores)if(k==='wc'||k==='vest'){
   const [l,b,r,t]=bounds(p)
   if(pip((l+r)/2,(b+t)/2,p))grille199((l+r)/2,(b+t)/2)
  }
  // dept_b1fire customer-route detail. Use the paired groove and inspection lines without any upright guide in the walk zone.
  for(const sh of data.plan197.shutters){
   for(let j=1;j<sh.line.length;j++){
    const p=sh.line[j-1],r=sh.line[j],x=(p[0]+r[0])/2,y=(p[1]+r[1])/2,
      a=atan2(r[1]-p[1],r[0]-p[0]),L=hypot(r[0]-p[0],r[1]-p[1])
    C.layer('slice')
    panel(x,y,.021+j*.00015,L,.06,'#B9B6B0',a)
    for(const v of [-.045,.045])panel(...at(x,y,a,0,v),.0218+j*.00015,L-.09,.012,graphite13,a)
    C.layer('sliceLid')
    box(x,y,3.314,L-(j===2?.243:0),.24,.282,steel13,a)
    box(x,y,3.301,L-.277,.132,.024,graphite13,a)
    box(x,y,3.282,L-.30,.09,.033,steel13,a)
    for(const u of [-1,1])box(...at(x,y,a,u*(L/2-.36)),3.278,.08,.115,.044,graphite13,a)
    audit199.segments++
   }
   audit199.curtains++
  }
  data.safety18=p199.cabinets
  // The actual cabinet doors, recessed returns, identification and pulls are built by wallCabinets18().
  C.layer('slice')
  for(const [X,Z,a,hydr] of data.safety18){
   audit199.cabinets++
   if(!hydr)continue
   audit199.hose++
   const x=X-260,y=18-Z
   box(...at(x,y,a,-.127,-.042),1.199,.091,.021,.127,chrome,a)
   box(...at(x,y,a,-.127,-.057),1.236,.044,.022,.048,'#B72D27',a)
   C.text('비상벨',...at(x,y,a,-.034,-.05),h+1.267,.083,.036,a,'#FFF8EB','#B72D27')
   audit199.bell++
  }
  for(const [X,Z,a,w,k] of doors)if(k==='fire'){
   for(const side of [-1,1])C.text('방화문',...at(X-260,18-Z,a,.24*w,-side*.045),h+1.58,.313,.092,side>0?a:a+PI,graphite13,white)
   audit199.doors++
  }
  // Low-level evacuation pictograms on the south-facing wall of the C3 egress path.
  for(const [X,Z,a] of [[284,-20.41,0],[294,-20.41,0],[304,-20.41,0]]){
   C.exit(X-260,18-Z,h+.754,a)
   audit199.low++
  }
  C.layer('sign199')
  for(const [X,Z,degrees] of p199.exitSpots){
   const a=degrees*PI/180,[x,y]=at(X-260,18-Z,a,0,-.185)
   const z=abs(Z-16.7)<.01?2.955:2.483
   if(!window.Sign26?.here(C,h+z,x,y)){box(x,y,z,.406,.086,.17,white,a)
   hangExit18(x,y,a,z+.17)}
   C.exit(...at(x,y,a,0,-.048),h+z+.085,a)
   audit199.signs++
  }
  Object.assign(info,{detectors:audit199.detectors,sprinklers:audit199.heads,emergencyLights:audit199.emergency,exits:audit199.signs+audit199.cinemaDoors,smokeVents:audit199.ducts})

  // Directional family from entrySign195, with separate printed faces per tenant and vector arrows.
  const caption199=(g,s,x,y,size,ink,w,align='center')=>{
   g.font='600 '+size+'px Pretendard,"Malgun Gothic",sans-serif'
   g.fillStyle=ink;g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y,w)
  }
  const arrow199=(g,x,y,d,L,color)=>{
   g.save();g.translate(x,y);g.scale(L*d,L);g.fillStyle=color;g.beginPath()
   for(const [u,v] of [[-1,-.16],[.24,-.16],[-.11,-.54],[.12,-.76],[.89,0],[.12,.76],[-.11,.54],[.24,.16],[-1,.16]])g.lineTo(u,v)
   g.closePath();g.fill();g.restore()
  }
  const skin199='#282B30',iv199='#F4F1EA',br199='#C9AE7C'
  function board199(X,Z,title,direction,ev=false){
   const x=X-260,y=18-Z,W=ev?1.14:title.length>18?2.62:2.12,H=ev?.32:.365,t=ev?2.55:2.4
   C.layer('sign199')
   box(x,y,t,W,.085,H,skin199)
   for(const dz of [0,H-.012])box(x,y,t+dz,W,.095,.012,bronze13)
   for(const side of [-1,1]){
    box(x+side*W*.35,y,t+H,.019,.019,level199(x,y)-t-H,steel13)
    C.label('1F199-'+title+side+direction,x,y-.05*side,h+t+H/2,W-.05,H-.035,side===1?0:PI,(g,w,d)=>{
     g.fillStyle=skin199;g.fillRect(0,0,w,d)
     if(ev){
      caption199(g,'EV',w*.195,d*.5,d*.49,br199,w*.26)
      caption199(g,'엘리베이터',w*.646,d*.5,d*.358,iv199,w*.60)
      return
     }
     g.fillStyle=navy;g.fillRect(0,0,d,d)
     caption199(g,'1F',d/2,d*.51,d*.45,iv199,d*.84)
     const w1=w-1.93*d
     caption199(g,title,d+w1/2,d*.52,d*.415,br199,w1*.933)
     arrow199(g,w-.44*d,d*.5,direction*side,d*.328,iv199)
    })
   }
   if(!ev)audit199.hanging++
  }
  function turn199(X,Z,title,dir,a=0){
   C.layer('slice')
   const W=title.length>18?2.74:2.04
   const m=C.label('turn199.'+title+dir,X-260,18-Z,h+.0266,W,.306,'U',(g,w,t)=>{
    const mid=dir<0?t*.48:w-t*.48
    arrow199(g,mid,t*.5,dir,t*.452,navy)
    caption199(g,title,(w-dir*t)/2,t*.5,t*.67,navy,w-t*1.15)
   })
   m.rotation.z=a;audit199.turns++
  }
  for(const [X,Z,title,dir] of [[277,-30,'VALDREN',-1],[277,-11,'paleyne · ONYVÈRE',-1],[323,-30,'ORLAVIN',1],[323,-11,'HALVIQUE · FERNOLÉ',1]]){
   turn199(X,Z,title,dir)
  }
  // C17 opens east to the main entrance lobby.
  C.label('exit20.arrow',21.43,14.14,h+.006,.78,.55,'U',(g,w,t)=>{
   arrow199(g,w*.5,t*.5,1,t*.59,'#009A44')
  })
  audit199.turns++
  turn199(278.5,9.15,'ONYVÈRE · QUIVELLE',-1,.578)
  turn199(321.5,9.15,'FERNOLÉ · TALVÉO',1,-.578)
  // Draw a registered mini-plan of this section on the wall and freestanding maps.
  function renderMap199(g,x,y,w,d,fromX,fromZ,egress){
   const scale=min(w/74,d/92)
   g.save();g.translate(x+w*.5,y+d*.5);g.scale(scale,scale);g.translate(-40,33)
   const region=(ring,c)=>{
    g.beginPath();for(const [x,y] of ring)g.lineTo(x,-y)
    g.closePath();g.fillStyle=c;g.fill()
   }
   region(data.perimeter199.map(local199),egress?'#EFEFEA':iv199)
   for(const [k,,rings,b] of B199)region(rings[0],k==='showroom'?'#8F7963':b.bid==='B1'?'#DFC79C':'#B8ABA0')
   region(movie199,'#80919C')
   for(const [k,,,ring] of cores)region(ring,k==='esc'?'#B4884A':k==='stair'?'#2E7657':'#635D57')
   if(egress){
    for(const [X,Z] of [...p199.exitSpots,...p199.cinemaDoors]){
     g.fillStyle='#216844';g.fillRect(X-261,Z-19,2,2)
    }
    for(const [X,Z,a,b] of data.safety18)if(b){
     g.fillStyle='#C6443D';g.fillRect(X-261,Z-19,1.85,1.85)
    }
   }
   g.beginPath();g.arc(fromX-260,fromZ-18,2.3,0,2*PI);g.fillStyle='#DB3E2F';g.fill();g.lineWidth=.85;g.strokeStyle=iv199;g.stroke()
   g.restore()
  }
  // standBoard design from dept_park.js. Printed backs show the same floor index.
  C.layer('slice')
  for(const [X,Z] of [[287.8,-45.78],[312.2,-45.78],[302.22,15.27]]){
   const x=X-260,y=18-Z
   box(x,y,.005,.8,.30,.08,charcoal);box(x,y,.08,.94,.06,1.66,bronze13)
   for(const s of [-1,1])C.label('stand199'+X,x,y-s*.036,h+.92,.86,1.6,s===1?0:PI,(g,w,t)=>{
    g.fillStyle='#3A3836';g.fillRect(0,0,w,t)
    caption199(g,'층 안내',w*.5,t*.054,t*.059,iv199,w*.76)
    for(const v of [.103,.512,.908]){g.fillStyle=br199;g.fillRect(w*.09,t*v,w*.82,.006*t)}
    renderMap199(g,w*.11,t*.122,w*.78,t*.37,X,Z,false)
    const tiers=globalThis.ANSsign40?
     [['17F','VIP 라운지'],['16F','전망 레스토랑'],['13F','문화홀 · 문화센터'],['7F','하늘 정원 식당가'],['1F','명품 · 화장품 · 영화관'],['B1','식품관 · 푸드홀'],['B2–B5','주차장']]:
     [['RF','옥상 정원'],['16F','전망 레스토랑'],['13F','문화홀'],['7F','식당가'],['1F','명품 · 화장품'],['B1','식품관'],['B2–5','주차장']]
    tiers.forEach(([id,label],n)=>{
     const Y=t*(.547+.054*n)
     if(id==='1F'){g.fillStyle=navy;g.fillRect(w*.08,Y-t*.027,w*.84,t*.054)}
     caption199(g,id,w*.12,Y,t*.034,br199,w*.2,'left')
     caption199(g,label,w*.36,Y,t*.032,iv199,w*.54,'left')
    })
    caption199(g,'1F   현재 위치',w*.5,t*.952,t*.036,br199,w*.72)
   })
   audit199.boards++
  }
  // Printed escape-map symbols fall over an auditorium or a lift car; mount on their closest public return.
  C.layer('sign199')
  for(const [X,Z,a] of [[279.994,-12.57,-a90],[320.006,-12.57,a90],[270.60,-10.48,a90],[329.4,-10.48,-a90]]){
   const x=X-260,y=18-Z
   box(...at(x,y,a,0,-.016),1.365,.62,.033,.47,steel13,a)
   C.label('map199.'+X,...at(x,y,a,0,-.034),h+1.6,.6,.45,a,(g,w,t)=>{
    g.fillStyle='#FBFAF6';g.fillRect(0,0,w,t)
    g.fillStyle='#186449';g.fillRect(0,0,w,t*.19)
    caption199(g,'1F  피난 안내도',w*.5,t*.099,t*.13,'#FFFFFF',w*.91)
    renderMap199(g,w*.024,t*.224,w*.55,t*.731,X,Z,true)
    ;['현 위치','피난구','소화전'].forEach((s,i)=>{
     const color=['#DB3E2F','#216844','#C6443D'][i],y=t*(.373+.222*i)
     g.fillStyle=color;g.fillRect(w*.575,y-4,8,8);caption199(g,s,w*.68,y,t*.102,'#203128',w*.303,'left')
    })
   })
   audit199.maps++
  }

  C.layer("slice")
 }

 wallCabinets18()
 // R19.5 • S15. Local north is +Y; the top of each inlay points into the shop.
 function retailSigns195(list){
  if(!list)return
  const signFront197={"2F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"3F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"4F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"5F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"6F-01":[40,65.6,0,2.75,"북쪽 기둥 4개 전면 중앙"],"2F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"2F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"2F-09":[65.5,50.57,-1.570796,1.79,"동측 북서 기둥열과 면한 짧은 개방부"],"1F-03":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"1F-04":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"1F-05":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"1F-06":[20.548,7.554,2.275,1.55,"삼각 매장 곡면 복도 쪽 짧은 정면"],"1F-09":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"1F-10":[59.505,7.573,-2.275,1.55,"삼각 매장 곡면 복도 쪽 짧은 정면"],"1F-11":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"1F-12":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"2F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"2F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"2F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"2F-05":[38.87,-1.46,3.081593,2.38,"남측 중앙 기존 손님 출입구"],"2F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"3F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"3F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"3F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"3F-05":[39.54,-1.476,3.141593,2.63,"남측 중앙 복도, 코어 동쪽"],"3F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"3F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"3F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"3F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"4F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"4F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"4F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"4F-05":[39.54,-1.476,3.141593,2.63,"남측 중앙 복도, 코어 동쪽"],"4F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"4F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"4F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"4F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"5F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"5F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"5F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"5F-05":[39.54,-1.476,3.141593,2.63,"남측 중앙 복도, 코어 동쪽"],"5F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"5F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"5F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"5F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"6F-02":[14.5,53.95,1.570796,2.55,"서측 북동 기둥열 중앙"],"6F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"6F-04":[15.03,18.8,1.795,2.46,"서측 남서 곡면 기둥 사이"],"6F-06":[44.43,-1.1,-2.97,1.78,"남쪽 에스컬레이터 서단"],"6F-07":[64.94,18.74,-1.806,2.46,"동측 남동 곡면 기둥 사이"],"6F-08":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"6F-09":[65.5,53.96,-1.570796,2.55,"동측 북서 기둥열 중앙"],"8F-02":[14.5,53.95,1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"8F-07":[65.5,53.95,-1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"8F-04":[15.921,15.66,1.924,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"8F-05":[64.079,15.66,-1.924,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"9F-02":[14.5,53.95,1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"9F-07":[65.5,53.95,-1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"9F-04":[15.41,17.3,1.862,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"9F-05":[64.59,17.3,-1.862,2.62,"중정 곡면 기둥 사이 정면 · 기존 측문 보조"],"10F-02":[14.5,53.95,1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"10F-05":[65.5,53.95,-1.5707963267948966,2.51,"기둥 보행로 정면 중앙 · 기존 측문 보조"],"7F-02":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"7F-09":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"8F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"8F-06":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"9F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"9F-06":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"10F-03":[14.5,47.5,1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"10F-04":[65.5,47.5,-1.5707963267948966,1.78,"복도 전면 · 북측 공유 입구"],"1F-07":[24.32,3.95,2.3175926535897933,1.72,"고객센터 · 수유실 공용 정면"],"11F-05":[14.5,47.5,1.5707963267948966,1.78,"북측 복도 · 매점과 대기 좌석"],"11F-08":[65.5,47.5,-1.5707963267948966,1.78,"북측 복도 · 매점과 대기 좌석"],"16F-02":[16.26,60.5,3.141592653589793,1.63,"전망층 복도"],"16F-03":[63.02,60.5,3.141592653589793,1.53,"전망층 복도"],"16F-04":[64.62,60.5,3.141592653589793,1.53,"전망층 복도"]},returnSigns197={"1F-03":[11.25,49,0,1.46],"1F-05":[11.26,24,3.141592653589793,1.66],"1F-09":[68.74,24,3.141592653589793,1.66],"1F-12":[68.75,49,0,1.46],"2F-01":[32.0,67.57,-1.5707963267948966,1.83],"2F-02":[11.25,49,0,1.72],"2F-07":[68.74,24,3.141592653589793,1.79],"2F-09":[68.75,49,0,1.79],"1F-04":[6,46,3.141592653589793,1.8],"1F-11":[74,46,3.141592653589793,1.8],"2F-03":[6,46,3.141592653589793,1.8],"2F-08":[74,46,3.141592653589793,1.8],"2F-05":[25.6,1.44,1.5707963267948966,1.72],"3F-03":[6,46,3.141592653589793,1.8],"3F-08":[74,46,3.141592653589793,1.8],"3F-05":[25.6,1.88,1.5707963267948966,1.72],"4F-03":[6,46,3.141592653589793,1.8],"4F-08":[74,46,3.141592653589793,1.8],"4F-05":[25.6,1.88,1.5707963267948966,1.72],"5F-03":[6,46,3.141592653589793,1.8],"5F-08":[74,46,3.141592653589793,1.8],"5F-05":[25.6,1.88,1.5707963267948966,1.72],"6F-03":[6,46,3.141592653589793,1.8],"6F-08":[74,46,3.141592653589793,1.8],"6F-05":[25.6,1.88,1.5707963267948966,1.72],"7F-02":[6.88,46,3.141592653589793,1.68],"7F-09":[73.12,46,3.141592653589793,1.68],"8F-03":[6,46,3.141592653589793,1.8],"8F-06":[74,46,3.141592653589793,1.8],"9F-03":[6,46,3.141592653589793,1.8],"9F-06":[74,46,3.141592653589793,1.8],"10F-03":[6,46,3.141592653589793,1.8],"10F-04":[74,46,3.141592653589793,1.8],"7F-01":[11.25,49,0.0,1.88],"7F-10":[68.75,49,0.0,1.88],"7F-03":[11.26,24,3.141592653589793,1.88],"7F-08":[68.74,24,3.141592653589793,1.88]}
  const standards1971={"1F-03":[0.15,2.55,9.87,11.24996,48.929,0.000407,64,0.1],"1F-04":[0.18,1.78,3.0,4.75,46.071,3.141593,69,0.1],"1F-05":[0.18,2.46,14.165,11.26,24.071,3.141593,81,0.1],"1F-06":[0.18,1.01,1.688,15.728703,5.139256,-2.530593,83,0.1],"1F-09":[0.18,2.46,13.786,68.74,24.071,3.141593,96,0.1],"1F-10":[0.18,0.824,1.378,64.263021,5.141554,2.531593,98,0.1],"1F-11":[0.15,1.78,3.0,72.75,46.071,3.141593,104,0.1],"1F-12":[0.15,2.55,9.89,68.74996,48.929,0.000407,108,0.1],"2F-01":[0.15,2.75,16.0,31.929031,68.82002,-1.570593,57,0.1],"2F-02":[0.15,2.55,9.87,9.99996,48.929336,0.000407,65,0.1],"2F-03":[0.15,1.78,3.0,4.75,46.071,3.141593,70,0.1],"2F-04":[0.15,2.46,18.115,12.51,24.071,3.141593,82,0.1],"2F-05":[0.15,2.38,9.136,25.569831,3.083775,2.546,20,0.1],"2F-06":[0.15,1.78,17.495,63.896,2.715433,2.404593,112,0.1],"2F-07":[0.15,2.46,17.998,67.49,24.071,3.141593,118,0.1],"2F-08":[0.15,1.78,3.0,72.75,46.071,3.141593,126,0.1],"2F-09":[0.15,1.79,3.13,67.49996,48.929336,0.000407,128,0.1],"3F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,28,0.1],"3F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,35,0.1],"3F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,39,0.1],"3F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,51,0.1],"3F-05":[0.3,2.63,9.13,26.95,-0.229,3.141593,202,0.2],"3F-06":[0.3,1.78,17.495,62.001521,-2.129777,-2.473,64,0.2],"3F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,71,0.1],"3F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,79,0.1],"3F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,84,0.1],"4F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,28,0.1],"4F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,35,0.1],"4F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,39,0.1],"4F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,51,0.1],"4F-05":[0.3,2.63,9.13,26.95,-0.229,3.141593,202,0.2],"4F-06":[0.3,1.78,17.495,62.001521,-2.129777,-2.473,64,0.2],"4F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,71,0.1],"4F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,79,0.1],"4F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,84,0.1],"5F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,28,0.1],"5F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,35,0.1],"5F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,39,0.1],"5F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,51,0.1],"5F-05":[0.3,2.63,9.13,26.95,-0.229,3.141593,202,0.2],"5F-06":[0.3,1.78,17.495,62.001521,-2.129777,-2.473,64,0.2],"5F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,71,0.1],"5F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,79,0.1],"5F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,84,0.1],"6F-01":[0.3,2.75,16.0,31.929031,68.819986,-1.570593,40,0.1],"6F-02":[0.3,2.55,9.87,10.000029,48.929336,0.000407,47,0.1],"6F-03":[0.3,1.78,3.0,4.75,46.071,3.141593,51,0.1],"6F-04":[0.3,2.46,18.115,12.51,24.071,3.141593,59,0.1],"6F-06":[0.3,1.78,17.495,43.361241,-1.190641,-3.018593,75,0.1],"6F-07":[0.3,2.46,17.998,67.49,24.071,3.141593,85,0.1],"6F-08":[0.3,1.78,3.0,72.75,46.071,3.141593,93,0.1],"6F-09":[0.3,2.55,9.89,67.500029,48.929336,0.000407,98,0.1],"7F-01":[0.3,2.03,9.87,9.99996,48.929336,0.000407,66,0.1],"7F-02":[0.3,1.78,3.0,5.55,46.071,3.141593,312,0.1],"7F-03":[0.3,2.03,9.285,12.51,24.071,3.141593,79,0.1],"7F-04":[0.3,2.03,9.317,19.66694,8.752412,2.211,35,0.1],"7F-05":[0.3,2.03,9.13,34.670895,-4.427514,1.570593,225,0.1],"7F-06":[0.3,2.03,16.979,59.013931,7.138587,-2.312,31,0.1],"7F-07":[0.3,2.03,9.309,62.661705,12.512168,-2.041,27,0.1],"7F-08":[0.3,2.03,9.137,67.49,24.071,3.141593,104,0.1],"7F-09":[0.3,1.78,3.0,74.45,46.071,3.141593,112,0.1],"7F-10":[0.3,2.03,9.89,67.49996,48.929336,0.000407,118,0.1],"8F-01":[0.25,2.03,3.694,6.273596,67.993064,-0.522036,231,0.1],"8F-02":[0.25,2.51,9.87,10.000029,48.929336,0.000407,25,0.1],"8F-03":[0.25,1.78,3.0,4.75,46.071,3.141593,29,0.1],"8F-04":[0.25,2.62,18.302,12.51,24.071,3.141593,37,0.1],"8F-05":[0.25,2.62,18.148,67.49,24.071,3.141593,46,0.1],"8F-06":[0.25,1.78,3.0,72.75,46.071,3.141593,54,0.1],"8F-07":[0.25,2.51,9.89,67.500029,48.929336,0.000407,59,0.1],"8F-08":[0.25,2.03,4.215,73.87916,66.844497,0.24468,234,0.1],"9F-01":[0.25,2.03,3.694,6.273596,67.993064,-0.522036,223,0.1],"9F-02":[0.25,2.51,9.87,10.000029,48.929336,0.000407,24,0.1],"9F-03":[0.25,1.78,3.0,4.75,46.071,3.141593,28,0.1],"9F-04":[0.25,2.62,8.615,12.51,24.071,3.141593,36,0.1],"9F-05":[0.25,2.62,8.618,69.967971,24.07103,-3.141185,170,0.1],"9F-06":[0.25,1.78,3.0,72.75,46.071,3.141593,44,0.1],"9F-07":[0.25,2.51,9.89,67.500029,48.929336,0.000407,49,0.1],"9F-08":[0.25,2.03,4.215,73.87916,66.844497,0.24468,226,0.1],"10F-01":[0.25,2.03,3.694,6.273596,67.993064,-0.522036,215,0.1],"10F-02":[0.25,2.51,9.87,10.000029,48.929336,0.000407,24,0.1],"10F-03":[0.25,1.78,3.0,4.75,46.071,3.141593,28,0.1],"10F-04":[0.25,1.78,3.0,72.75,46.071,3.141593,39,0.1],"10F-05":[0.25,2.51,9.89,67.500029,48.929336,0.000407,44,0.1],"10F-06":[0.3,2.03,4.215,73.87916,66.844497,0.24468,218,0.1],"16F-01":[0.3,1.63,16.0,36.948,65.529,0.0,132,0.1],"16F-02":[0.3,1.63,5.5,12.825,62.671,3.141593,29,0.1],"16F-03":[0.3,1.53,13.195,73.201396,60.883031,-2.906323,32,0.1],"16F-04":[0.3,1.53,5.5,67.175,62.671,3.141593,34,0.1],"17F-02":[0.3,1.63,3.0,15.607,65.529,0.0,1,0.1],"17F-01":[0.15,1.63,16.0,43.1,65.529,0.0,6,0.1],"1F-07":[0.2,1.72,2.9,18.40102944943769,-0.08819051499645245,0.724,90,0.1],"11F-05":[0.3,1.78,3,7.46,46.071,3.141592653589793,31,0.1],"11F-08":[0.3,1.78,3,72.54,46.071,3.141592653589793,34,0.1]}
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),atlas=new T.CanvasTexture(canvas);atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
  const mat=new T.MeshBasicMaterial({map:atlas,alphaTest:.16,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.25,polygonOffsetUnits:-2})
  const ivory='#F4F0E8',brown='#5B3F2A',coal='#2B2A28',brass='#B89B6A',pale='#C9A577',wood='#8A6A4C'
  const builtPiers197=occupied.filter(([x,y,r])=>r===.47)
  const realWalls197=edges.filter(e=>e[3]>.085).map(([X,Z,a,L])=>[...PLAN.local(X,h,Z).slice(0,2),a,L])
  const fixedSoffits197=[]
  const cladding197=realWalls197.slice()
  for(const [kind,id,,poly] of cores)if(kind==='wc'&&id==='SW'){
   poly.forEach(([x,y],i)=>{
    const [u,v]=poly[(i+1)%poly.length]
    cladding197.push([(x+u)*.5,(y+v)*.5,Math.atan2(v-y,u-x),hypot(v-y,u-x)])
   })
  }
  const sidePier197={"7F-04":[19.61,8.71,2.211,1.206],"7F-05":[34.6,-2.907,1.570796,1.75],"7F-06":[47.426,-0.384,3.45,1.548],"7F-07":[62.725,12.48,-2.041,1.403],"16F-01":[36.948,65.6,0,1.607],"16F-02":[12.825,62.6,3.141592653589793,1.607],"16F-03":[73.218,60.814,-2.906,1.607],"16F-04":[67.175,62.6,3.141592653589793,1.607],"17F-01":[43.1,65.6,0,1.607],"17F-02":[14.357,65.6,0,1.607],"8F-01":[6.309000,68.054608,-0.522036,1.53],"8F-08":[73.862,66.913,0.245,1.687],"9F-01":[6.309000,68.054608,-0.522036,1.53],"9F-08":[73.862,66.913,0.245,1.687],"10F-01":[6.309000,68.054608,-0.522036,1.53],"10F-06":[73.862,66.913,0.245,1.687]}
  const bladeFrame197=(f>=3&&f<=8)||f===16||f===17,round=f===7,lux=f<=2||f>=16,ch=f===6
  const audit=C.retailSigns195=[]
  function inkBounds1971(x,y,w,t){
   // Read the actual glyph silhouette, not the em-box or the ligature metrics.
   const data=ctx.getImageData(x,y,w,t).data
   let first=t,last=-1
   for(let j=0;j<t;j++){
    const end=(j+1)*w*4
    for(let k=j*w*4+3;k<end;k+=4)if(data[k]>=128){first=min(first,j);last=j;break}
   }
   if(last<first)return null
   return [first,last+1,last-first+1]
  }
  function glyph(s,x,y,H,W,col,wide=false,lit=false){
   const g=ctx;g.save();g.translate(x,y)
   g.font=(lit?'600 ':'700 ')+'96px '+(lux&&/^[A-Z]/.test(s)?'Georgia,':'')+'Pretendard,sans-serif'
   const q=g.measureText(s),up=q.actualBoundingBoxAscent||76,down=q.actualBoundingBoxDescent||3
   const sp=wide?18:lit?4:0,m=g.measureText(s).width+sp*(s.length-1),sy=H/(up+down)
   g.scale(Math.min(W/m,sy),sy);g.translate(-m/2,(up-down)/2)
   function draw(y,c){
    g.fillStyle=c;let at=0
    for(const v of s){g.fillText(v,at,y);at+=g.measureText(v).width+sp}
   }
   if(lit){
    g.shadowBlur=5;g.shadowColor='rgba(255,226,181,.20)'
    // Shadow stays below 50% opacity and is excluded from ink bounds.
    const grad=g.createLinearGradient(0,-up,0,down)
    grad.addColorStop(0,ivory);grad.addColorStop(.19,col);grad.addColorStop(.54,col);grad.addColorStop(.61,'#FFE2B5');grad.addColorStop(.72,col);grad.addColorStop(1,col)
    draw(0,grad)
   }else draw(0,col)
   g.restore()
  }
  // Small enamel emblems follow the marks in retail/매장_브랜드표.
  function mark(m,x,y,r,col){
   const g=ctx;g.save();g.translate(x,y);g.scale(r,r)
   g.fillStyle=g.strokeStyle=col;g.lineWidth=.106;g.lineCap=g.lineJoin='round'
   const e=(x,y,r,t=r,fill=false)=>{g.beginPath();g.ellipse(x,y,r,t,0,0,PI*2);if(fill)g.fill();else g.stroke()}
   const l=(...v)=>{g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.stroke()}
   const arc=(x,y,r,i,j)=>{g.beginPath();g.arc(x,y,r,i,j);g.stroke()}
   if(/꽃잎/.test(m)){for(let i=0;i<5;i++){e(0,-.42,.23,.34);g.rotate(PI*.4)}}
   else if(/육각/.test(m)){l(-.76,0,-.38,-.64,.38,-.64,.76,0,.38,.64,-.38,.64,-.76,0);l(-.38,-.64,.38,.64,-.38,.64,.38,-.64)}
   else if(/마름모/.test(m)){l(0,-.84,.65,0,0,.84,-.65,0,0,-.84);if(m.includes('V'))l(-.29,-.21,0,.37,.29,-.21)}
   else if(/도토리|집|아치|성문|손잡이/.test(m)){arc(0,-.09,.57,PI,2*PI);l(-.57,-.09,-.57,.68,.57,.68,.57,-.09);e(0,.05,.09,.09,true)}
   else if(/발바닥|점 세|동그라미 세|구름|점 3/.test(m)){e(-.43,-.18,.29);e(.43,-.18,.29);e(0,.28,.38)}
   else if(/나뭇결|선 두|막대|사선 막대|바늘땀/.test(m)){for(let i of [-.38,.06,.50])l(i-.15,.59,i+.13,-.59)}
   else if(/잎|물방울|쌈|초승달/.test(m)){g.beginPath();g.moveTo(-.49,.68);g.bezierCurveTo(-.8,-.32,.19,-.41,.51,-.76);g.bezierCurveTo(.68,.05,.54,.53,-.49,.68);g.stroke();l(-.55,.74,.13,-.21)}
   else if(/겹친|겹침|매듭|토끼|두 알|귀/.test(m)){e(-.3,0,.42,.52);e(.3,0,.42,.52)}
   else if(/원 안 바늘|동그라미 안/.test(m)){e(0,0,.72);l(-.31,.15,0,0,.12,-.54)}
   else if(/그릇|찻잔|가마솥|찜통/.test(m)){arc(0,-.11,.72,0,PI);l(-.73,-.11,.73,-.11);for(const x of [-.23,0,.23])l(x,-.35,x+.08,-.63)}
   else if(/봉우리|능선|삼각|나무|화살촉/.test(m)){l(-.77,.53,0,-.72,.78,.53,-.77,.53);e(0,.14,.11)}
   else if(/네모|문양/.test(m)){g.strokeRect(-.49,-.49,.98,.98);e(0,0,.69)}
   else if(/긴 타원/.test(m)){e(0,0,.78,.43)}
   else if(/사선|리본|옷깃|고리|책/.test(m)){l(-.7,-.5,0,.51,.7,-.5);l(-.7,-.12,0,.78,.7,-.12)}
   else {e(0,0,.72);if(/이중|테|두 겹|조리개/.test(m))e(0,0,.49);else l(-.55,.32,.55,-.32)}
   g.restore()
  }
  function rect(x,y,w,d,r,c,border,b=.01){
   ctx.beginPath();ctx.roundRect(x,y,w,d,r);ctx.fillStyle=c;ctx.fill()
   if(border){ctx.lineWidth=b;ctx.strokeStyle=border;ctx.stroke()}
  }
  C.layer('slice')
  const farBlank=new T.BufferGeometry();farBlank.setAttribute('position',new T.Float32BufferAttribute([],3));farBlank.setAttribute('normal',new T.Float32BufferAttribute([],3));farBlank.setIndex([])
  let bladeShape
  if(bladeFrame197){
   const path=new T.Shape(),r=round?.225:ch?.08:.002,s=.225
   path.moveTo(-s+r,-s);path.lineTo(s-r,-s);path.absarc(s-r,-s+r,r,-PI/2,0,false)
   path.lineTo(s,s-r);path.absarc(s-r,s-r,r,0,PI/2,false)
   path.lineTo(-s+r,s);path.absarc(-s+r,s-r,r,PI/2,PI,false)
   path.lineTo(-s,-s+r);path.absarc(-s+r,-s+r,r,PI,1.5*PI,false)
   bladeShape=round||ch?new T.ExtrudeGeometry(path,{depth:round?.04:.05,bevelEnabled:false,curveSegments:round?3:2}).translate(0,0,round?-.02:-.025):new T.BoxGeometry(.45,.45,.05)
  }
  for(let j=0;j<list.length;j++){
   const [name,fg,markName,x,y,a,w,side,large,fire,key]=list[j],cafe=key.endsWith('-W')
   const blade=bladeFrame197&&!cafe&&key!=='17F-01'
   const anchor=large&&f>=3&&f<=6&&!cafe,food=round||cafe,base=lux?(f<3?2.8:2.6):food?2.6:anchor?3:2.8
   const rule=standards1971[key]
   const ht=rule?rule[0]:.22,W=lux?(f<3?1.6:1.4):anchor?2.6:1.8
   const title=name==='NOCTA'?ivory:food||f===8||f===10?wood:brass,shade=round?wood:ch?ivory:f===8||f===10?pale:coal
   const iw=cafe?3.6:lux?(f<=2?.6:.5):food?w:ch?.8:Math.min(.9,w-.4),ih=lux?iw:ch?.4:.3
   const L=680*(j%3),U=256*Math.floor(j/3)
   ctx.save();ctx.translate(L,U)
   glyph(name,338,53,85,649,title,f<=2,true)
   const ink1971=inkBounds1971(L,U,676,105)||[10,96,86]
   const letterH1971=ht*(ink1971[2]+2)/ink1971[2]
   let stripUV1971=[109,247],stripRows1971=0
   if(blade){
    rect(5,110,138,138,round?69:ch?24:1,shade,brass,3)
    mark(markName,74,180,65,fg)
    const paleMark=shade===coal||round
    if(paleMark){ctx.save();ctx.globalAlpha=.40;mark(markName,74,180,65,ivory);ctx.restore()}
   }
   if(!cafe){
    const ground=ch?'#EEE9DD':lux?'#DDD0BA':'#D8CEBA'
    const pigment=ch?fg:lux?'#584332':'#3B3530'
    glyph(name,455,178,82.8,353,pigment)
    const a0=inkBounds1971(L+267,U+106,385,146)||[31,114,83]
    stripRows1971=a0[2]
    const mid=106+(a0[0]+a0[1])*.5,half=stripRows1971*.30/.18*.5
    stripUV1971=[mid-half,mid+half]
    ctx.save();ctx.globalCompositeOperation='destination-over'
    rect(154,mid-half,506,half*2,ch?17:2,ground,'#AB8F66',4)
    ctx.restore()
    ctx.strokeStyle='#987855';ctx.lineWidth=2
    ctx.beginPath();ctx.moveTo(262,132);ctx.lineTo(262,224);ctx.stroke()
    mark(markName,210,179,39,fg)

   }else if(lux){
    ctx.beginPath();ctx.arc(227,178,68,0,2*PI);ctx.lineWidth=2;ctx.strokeStyle=brass;ctx.stroke()
    ctx.globalAlpha=f<=2?.66:1;mark(markName,227,178,63,f<=2?fg:brass);ctx.globalAlpha=1
   }else{
    rect(154,109,506,138,ch?32:1,food?'#C9A577':ch?ivory:'#D6C9B7')
    if(ch)mark(markName,200,179,42,fg)
    glyph(name,ch?440:407,178,138*(ch?.15:.12)/ih,ch?399:457,food||f===8||f===10?brown:ch?fg:coal)
   }
   ctx.restore()
   const tag={x,y,a,cx:x+sin(a),cy:y-cos(a)}
   const fix=o=>{o.userData.wall18=tag;o.userData.header195=true;o.userData.farGeo=farBlank;return o}
   function label(px,py,z,X,Y,rot,l,b,r,t,tint=1){
    const m=C.plane(px,py,h+z,X,Y,rot,mat)
    m.geometry=m.geometry.clone();const uv=m.geometry.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(L+l+(r-l)*uv.getX(i))/2048,1-(U+t+(b-t)*uv.getY(i))/1024)
    if(rot==='U')m.rotation.z=a
    else fix(m)
    if(tint!==1){m.material=mat.clone();m.material.color.setScalar(tint)}
    return m
   }
   const display197=signFront197[key]
   const link198=display197?.[4]==='복도 전면 · 북측 공유 입구'
   function linkInlay198(){
    // The principal threshold opens to the column aisle. No new post,
    // merchandiser or panel takes floor space on the escalator landing.
    const W=X0<40,X=t=>W?t:80-t, z=upper?.009:.006
    const gate1910=f===7?6.88:6,path=[[14.497,47.5],[8.13,47.5],[7.87,47.5],[gate1910+.34,47.5]]
    for(let i=1;i<=5;i++){
     let a=i*Math.PI*.1
     path.push([gate1910+.34-.34*Math.sin(a),47.16+.34*Math.cos(a)])
    }
    path.push([gate1910,46.525])
    // Keep the fire-door sill uninterrupted.
    const colour=guide||brass
    for(let i=1;i<path.length;i++){
     if(i===2)continue
     let [x1,y1]=path[i-1],[x2,y2]=path[i]
     x1=X(x1);x2=X(x2)
     box((x1+x2)/2,(y1+y2)/2,z-.003,Math.hypot(y2-y1,x2-x1),.059,.003,colour,Math.atan2(y2-y1,x2-x1))
    }
   }
   const [X0,Y0,R0,originalWidth1971]=display197||[x,y,a,W+.23]
   const B0=rule?rule[1]:originalWidth1971
   const projected=key.endsWith('-W')?0:.345
   const [u,v]=cafe?[40,61.70]:at(X0,Y0,R0,0,-projected)
   const sw=cafe?iw:min(1.68,originalWidth1971-.083),sd=cafe?ih:.30
   const inlay=label(u,v,cafe?.020:upper?.012:.008,sw,sd,'U',154,stripUV1971[0],660,stripUV1971[1])
   inlay.rotation.z=cafe?PI:R0
   if(link198)linkInlay198()
   if(key==='16F-03'||key==='16F-04'){
    // A single junction inside the portal. The brass pieces stop at the two sills.
    const path=key==='16F-03'?[[63.75,60.48],[63.75,59.95],[64.54,58.46],[65.45,58.51]]:[[63.75,59.95],[64.5,60.03],[66.52,60.03],[68.74,60.56],[70.51,60.96],[70.51,61.95]]
    for(let n=1;n<path.length;n++){
     const [a,b]=path[n-1],[u,v]=path[n]
     box((a+u)/2,(b+v)/2,.008,hypot(u-a,v-b),.045,.003,brass,atan2(v-b,u-a))
    }
   }
   const serviceInlay198=key==='1F-07'||key==='11F-05'||key==='11F-08'
   if(serviceInlay198){
    // Follow the existing shared corridor without crossing a fire-door sill.
    const path=(p,flip=false,skip=[])=>{
     const X=u=>flip?80-u:u
     for(let i=1;i<p.length;i++){
      if(skip.includes(i))continue
      let [x,y]=p[i-1],[u,v]=p[i];x=X(x);u=X(u)
      const b=hypot(u-x,v-y)
      if(b<.005)continue
      box((x+u)*.5,(y+v)*.5,upper?.006:.003,b,.059,.003,upper?brass:navy,atan2(v-y,u-x))
     }
    }
    if(first){
     path([[24.32,3.95],[21.17,1.11],[20.93,0.8],[20.56,0.08],[20.3,-0.62],[20.06,-1],[18.76,-2.09],[18.58,-2.17],[18.4,-2.13],[18.2,-1.91]])
     path([[20.06,-1],[20.08,-1.18],[20.14,-2.72]])
    }else{
     path([[14.495,47.5],[8.13,47.5],[7.87,47.5],[6.38,47.5],[6.2,47.452],[6.068,47.32],[6.02,47.14],[6.02,46.355],[6.02,46.166],[6.02,46.132],[6.02,45.868],[6.02,40.68],[6.068,40.5],[6.2,40.368],[6.38,40.32],[8.397,40.32],[8.397,40.002]],X0>40,[2,9])
    }
   }

   // At an escalator shop, the gallery front is glazing. Carry a second
   // inlay around the corner to the actual north door, clear of its jambs.
   let thresholdLogo197=null
   const second197=returnSigns197[key]
   if(!cafe&&second197&&Math.abs(second197[1]-46)<.04){
    const [sx,sy,sr]=second197,[du,dv]=at(sx,sy,sr,0,-.331)
    label(du,dv,upper?.012:.008,1.54,.30,'U',154,stripUV1971[0],660,stripUV1971[1]).rotation.z=sr
    thresholdLogo197=[du,dv,sr,1.54,.30]
   }
   // Each vertical part carries the same store-facing yaw as the complete
   // fixture. The floor inlay is never included in the vertical batches.
   function mounted197(obj,R){
    const d=obj.userData
    delete d.wall18;delete d.farGeo
    d.header195=true;d.door195=true;d.wallSign197=true;d.signYaw197=R
    return obj
   }
   const ty197=2.65
   const supports197=[]
   function fascia197(X,Y,R,width,principal){
    const H=.40
    const ty=ty197
    const tone=food||f===8||f===10?'#F4E8D1':ch?'#3F4C52':lux?'#362D27':'#302F2D'
    const out=.169,center=at(X,Y,R,0,-out)
    const rail=(offset,base,B,D,t,col,edge=out)=>mounted197(box(...at(X,Y,R,offset,-edge),base,B,D,t,col,R),R)
    // Solid non-emissive plaque, recessed wall shoe, brass arris and
    // two fine lintel hangers. Only the metal glyphs use soft backlight.
    if(principal)rail(0,ty-H*.5,width,.074,H,tone)
    if(principal)rail(0,ty-.052,width-.094,.128,.104,bronze,.065)
    // A real cut retaining wall needs a rear clamp only. On open fronts
    // bridge to the built columns or wall jambs, not to imaginary posts.
    const co=cos(R),si=sin(R),ends=[[],[]],D=width*.5-.105
    for(let id=0;id<2;id++){
     const k=id?1:-1,t=k*D
     const origin=at(X,Y,R,t,-.081)
     const push=(x0,y0,kind)=>{
      const rx=x0-X,ry=y0-Y,u=rx*co+ry*si,v=ry*co-rx*si
      const len=hypot(origin[0]-x0,origin[1]-y0)
      if(k*u<width*.08||len>4.36)return
      const score=len+.53*abs(v+.081)+.28*max(0,D-k*u)-(kind==='pier'?.20:0)
      ends[id].push({x:x0,y:y0,score,len,kind})
     }
     for(const [x0,y0] of builtPiers197)push(x0,y0,'pier')
     for(const [x0,y0,ar,l] of realWalls197){
      if(abs(x0-X)+abs(y0-Y)>l+9)continue
      const c=cos(ar),s=sin(ar),u=(origin[0]-x0)*c+(origin[1]-y0)*s
      const run=max(-l/2+.033,min(l/2-.033,u))
      push(x0+c*run,y0+s*run,'jamb')
     }
    }
    const joints=ends.map(g=>g.sort((s,t)=>s.score-t.score)[0]||null)
    if(!joints.some(Boolean)){
     // In the long open galleries take just one bearing. Prefer the nearest
     // existing header when another cantilever would cross the same facade.
     let best=null
     for(let i=0;i<2;i++){
      const p=at(X,Y,R,i?D:-D,-.081)
      const consider=(x,y,kind)=>{
       const len=hypot(x-p[0],y-p[1])
       if(!best||len<best.len)best={x,y,kind,len,i}
      }
      for(const [x,y]of builtPiers197)consider(x,y,'pier')
      for(const [x,y,a,l]of cladding197){
       const dx=cos(a),dy=sin(a),dt=max(.03-l/2,min(l/2-.03,(p[0]-x)*dx+(p[1]-y)*dy))
       consider(x+dx*dt,y+dy*dt,'jamb')
      }
      for(const [x,y]of fixedSoffits197)consider(x,y,'rail')
     }
     // ESC-S: the bearing runs along the public edge of the opening.
     // The west end of the primary rail meets the east end of the same
     // shop’s secondary rail. That rail already bears west to the pier.
     const alongESC197=false // southEnd198: the sign attaches to the side jamb or pier
     if(alongESC197){
      const aux=returnSigns197[key]||[x,y,a,min(2.03,W+.14)]
      const [u,v,b,ww]=aux
      const point=at(X,Y,R,D,-.081),target=at(u,v,b,-ww*.5+.105,-.081)
      best={x:target[0],y:target[1],i:1,kind:'rail',len:hypot(point[0]-target[0],point[1]-target[1])}
     }
     if(best)joints[best.i]=best
    }
    if((link198||serviceInlay198&&!first)&&principal){
     const idx=X<40?1:0
     joints[idx]={kind:'jamb',x:X+(X<40?-.087:.087),y:49,len:.72}
     joints[1-idx]=null
    }
    const mounted=joints.every(g=>g&&g.kind==='jamb'&&g.len<.184)
    const tied=joints.some(g=>g&&g.len<1.3)
    const top=ty+.314
    const beam=(x0,y0,x1,y1)=>{
     const q=hypot(x1-x0,y1-y0)
     if(q<.03)return
     mounted197(box((x0+x1)*.5,(y0+y1)*.5,top,q+.013,.083,.066,bronze,Math.atan2(y1-y0,x1-x0)),R)
    }
    const links=[]
    for(let id=0;id<2;id++){
     const side=id?1:-1,g=joints[id],t=D*side
     if(principal)rail(0,ty+side*(H*.5-.014)-.014*.5,width,.081,.014,pale)
     if(principal)rail(side*(width*.5-.012),ty-H*.5+.021,.014,.082,H-.042,pale)
     if(mounted){links.push('wall');continue}
     if(principal)rail(t,ty+H*.5-.043,.042,.118,top-ty-H*.5+.077,bronze,.126)
     if(g&&(!tied||g.len<2.76)){
      beam(...at(X,Y,R,t,-.081),g.x,g.y)
      links.push(g.kind)
     }else links.push('back')
    }
    if(!mounted){
     rail(0,top,2*D+.083,.083,.066,bronze,.081)
     if(links.every(x=>x==='back')){
      rail(0,ty+.048,width*.74,.049,top-ty-.05,tone,.041)
      rail(0,top-.010,width*.82,.416,.044,bronze,-.071)
     }
    }
    if(!mounted&&links.some(t=>t==='jamb'||t==='pier')){
     for(const side of [-1,1])fixedSoffits197.push(at(X,Y,R,side*D,-.081))
    }
    if(!principal)return
    supports197.push(links)
    const letter=(px,py,r)=>mounted197(label(px,py,ty,width-.118,letterH1971,r,0,ink1971[0]-1,676,ink1971[1]+1),R)
    letter(...at(X,Y,R,0,-out-.045),R)
    letter(...at(X,Y,R,0,-out+.045),R+PI)
    return [center[0],center[1],R,width,ty,H]
   }
   let board197=null,sideBoard197=null,blade197=null
   if(!cafe){
    const different=hypot(x-X0,y-Y0)>.48 || cos(a-R0)<.86
    board197=fascia197(X0,Y0,R0,B0,true)
    const return197=returnSigns197[key]||(different?[x,y,a,min(2.03,W+.14)]:sidePier197[key])
    // southEnd198: no rail over ESC-S
    // Small non-emissive return plates sit directly on a solid side wall,
    // never on a shop opening. The bronze tab bridges the 3 mm reveal.
    const sx=rule[3],sy=rule[4],sr=rule[5],th=1.70
    const plate=(u,yy,forward,w,dH,d,col)=>mounted197(box(...at(sx,sy,sr,u,-forward),yy,w,d,dH,col,sr),sr)
    plate(0,1.25,0,.30,.90,.036,food||f===8||f===10?'#F4E8D1':lux?'#362D27':'#302F2D')
    plate(0,1.308,-.020,.262,.784,.009,bronze)
    for(const u of [-1,1]){
     plate(.141*u,1.266,.019,.011,.868,.005,pale)
     plate(0,th+.438*u-.005,.019,.290,.010,.005,pale)
    }
    const letterSide=mounted197(label(...at(sx,sy,sr,0,-.023),th,.792,.154,sr,0,ink1971[0]-1,676,ink1971[1]+1),sr)
    letterSide.rotateZ(PI*.5)
    sideBoard197=[sx,sy,sr,.30,th,.90]
    supports197.push(['wall','wall'])
   }
   if(blade){
    // The perpendicular enamel medallion cantilevers from the public
    // face of the lintel. Its two printed sides inherit the lintel yaw.
    const bladeSetback1971=f>=3&&f<=6&&key===f+'F-01'?.037:.103
    const t=side*(B0*.5+bladeSetback1971),edge=.426,[bx,by]=at(X0,Y0,R0,t,-edge)
    const angle=R0+PI/2,level=2.625
    const obj=mounted197(C.add(new T.Mesh(bladeShape,C.mtl(shade))),R0)
    obj.rotation.y=angle;obj.position.set(bx,h+level,-by)
    mounted197(box(...at(X0,Y0,R0,t,-.336),level+.235,.034,.616,.026,bronze,R0),R0)
    mounted197(box(...at(X0,Y0,R0,t,-.081),level+.225,.026,.046,.128,bronze,R0),R0)
    mounted197(box(...at(X0,Y0,R0,(t+side*(B0*.5-.133))*.5,-.081),ty197+.270,bladeSetback1971+.162,.043,.030,bronze,R0),R0)
    mounted197(box(...at(X0,Y0,R0,side*(B0*.5-.133),-.115),ty197+.162,.033,.127,.135,bronze,R0),R0)
    for(const gap of [-.142,.142])mounted197(box(...at(X0,Y0,R0,t,-edge+gap),level+.217,.022,.021,.030,bronze,R0),R0)
    for(let s of [-1,1])mounted197(label(...at(X0,Y0,R0,t+s*(round?.022:.027),-edge),level,.449,.449,angle+(s<0?PI:0),3,108,145,250),R0)
    blade197=[bx,by,R0,level]
   }
   const ink1971Result=cafe?null:{
    rows:ink1971[2],height:letterH1971*ink1971[2]/(ink1971[2]+2),floorRows:stripRows1971,
    floorHeight:sd*stripRows1971/(stripUV1971[1]-stripUV1971[0]),faceSpan:rule[2],
    wall:rule[6],wallDepth:rule[7],bladeWidth:blade?.45:0,bladeBase:blade?2.4:null
   }
   audit.push({entry198:link198?[X0,Y0,second197[0],46]:null,key,name,board197,sideBoard197,blade197,thresholdLogo197,supports197,ink1971:ink1971Result,x,y,a,w,ht,W,metal:!cafe,blade,threshold:cafe?[40,62,PI]:[X0,Y0,R0],floor:[u,v,sw,sd],clearance:fire,side})
  }
  atlas.needsUpdate=true
 }
 if(!first)retailSigns195(({"1":[["VALDREN","#5B3F2A","마름모 안 V",14.5,53.95,1.571,1.8,1,0,4.586,"1F-03"],["paleyne","#B98A78","꽃잎 원 5개",14.5,47.5,1.5707963267948966,1.8,1,0,7.294,"1F-04"],["ONYVÈRE","#1F1F22","육각 보석",15.03,18.8,1.795,1.8,1,0,6.011,"1F-05"],["QUIVELLE","#8C6F7A","손톱 모양 둥근 네모",15.77,5.08,3.751593,1.8,1,0,9.601,"1F-06"],["FERNOLÉ","#4F6A4A","잎사귀 하나",64.94,18.74,-1.806,1.8,1,0,5.946,"1F-09"],["TALVÉO","#3A4148","세로 막대 + 점",64.22,5.08,2.531593,1.8,1,0,4.344,"1F-10"],["HALVIQUE","#8E8A84","겹친 고리 2개",65.5,47.5,-1.5707963267948966,1.8,-1,0,4.327,"1F-11"],["ORLAVIN","#2B2D30","아치 + 점",65.5,53.96,-1.57,1.8,1,0,8.128,"1F-12"],["고객센터 · 수유실","#8C6A43","",24.32,3.95,2.3175926535897933,2.9,1,0,2.3,"1F-07"]],"2":[["MAUVERIN","#2E2A28","이중 원",40,65.6,0.0,1.8,1,1,8.626,"2F-01"],["CASTELVÉ","#4A3A2E","성문 모양 아치",14.5,53.95,1.570593,1.8,1,0,5.856,"2F-02"],["VELRIQUE","#654032","서로 마주 보는 반원",14.5,47.5,1.5707963267948966,1.8,1,0,7.199,"2F-03"],["LIORAND","#1F2A33","물방울 하나",11.26,24,-3.141593,1.8,1,1,1.818,"2F-04"],["BRENZAIRE","#3B3B3D","세로 긴 마름모",38.87,-1.46,3.081593,1.8,1,1,4.835,"2F-05"],["OSTRÉVAL","#5A2F2B","가로 긴 타원",44.43,-1.1,-2.97,1.8,1,0,4.857,"2F-06"],["VEXHOLM","#22303A","원 안 바늘 두 개",62.92,3.5,-0.737,1.8,1,1,5.342,"2F-07"],["AUVRENN","#405460","비대칭 마름모",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.294,"2F-08"],["ISQUELLE","#6B4F58","반원 겹침 두 개",65.5,50.57,-1.570593,1.8,1,0,5.602,"2F-09"]],"3":[["CALIENNE","#4A4440","큰 원 하나",32,67.57,-1.570593,1.8,1,1,7.549,"3F-01"],["OHRIN","#6E6A63","가는 세로선 두 개",11.25,49,0.000407,1.8,1,0,3.683,"3F-02"],["LETHOIR","#795B44","고리와 사다리꼴",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"3F-03"],["LISSANDE","#8A6B5C","리본 없는 고리 하나",11.26,24,-3.141593,1.8,-1,1,2.081,"3F-04"],["DUNELLE","#3F4A52","모래 언덕 곡선",39.54,-1.476,3.141593,1.8,-1,1,5.25,"3F-05"],["PIOLÉ","#7B5E6A","점 세 개 삼각",44.43,-1.1,-2.97,1.8,-1,0,10.622,"3F-06"],["SOLEVANT","#5B4636","하이힐 굽 모양 사선",68.74,24,-3.141593,1.8,-1,1,4.283,"3F-07"],["NÉOLISSE","#8E6671","나뭇잎 두 장",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.17,"3F-08"],["SACQUELLE","#3D3431","손잡이 반원 + 네모",68.75,49,0.000407,1.8,-1,0,3.588,"3F-09"]],"4":[["LOOPSTAND","#2B2D30","고리 모양 원 테",32,67.57,-1.570593,1.8,1,1,7.549,"4F-01"],["DAYKNOT","#55636B","매듭 8자",11.25,49,0.000407,1.8,1,0,3.683,"4F-02"],["SELVORN","#354E69","바늘땀 사선",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"4F-03"],["KIRRO","#3A3A3A","번개 없는 사선 막대 두 개",11.26,24,-3.141593,1.8,1,1,1.777,"4F-04"],["RIPPLO","#2F4157","물결 한 줄",39.54,-1.476,3.141593,1.8,-1,1,5.25,"4F-05"],["HUSHMOB","#4A4A46","말풍선 네모",44.43,-1.1,-2.97,1.8,-1,0,10.622,"4F-06"],["MOLLÉA","#9C7B7F","초승달",68.74,24,-3.141593,1.8,-1,1,4.283,"4F-07"],["WENFOLD","#55715B","접은 리본",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.17,"4F-08"],["PLAINWAVE","#7A7F6E","수평선 + 반원",68.75,49,0.000407,1.8,-1,0,3.588,"4F-09"],["마당 라운지","#B8613E","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"4F-W"]],"5":[["HARTGROVE","#2E3A36","나무 한 그루(삼각)",32,67.57,-1.570593,1.8,1,1,7.549,"5F-01"],["BRISTMORE","#262B33","V자 옷깃",11.25,49,0.000407,1.8,1,0,3.683,"5F-02"],["HEDMERE","#415566","능선 두 개",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"5F-03"],["FAIRLOFT","#2F4A3A","깃발 삼각",11.26,24,-3.141593,1.8,-1,1,2.081,"5F-04"],["GREENHALO","#3E5A45","원 테(고리)",39.54,-1.476,3.141593,1.8,-1,1,5.25,"5F-05"],["STRIDEK","#33363A","화살촉 사선",44.43,-1.1,-2.97,1.8,-1,0,10.622,"5F-06"],["RIDGEHORN","#4B4A3E","산봉우리 두 개",68.74,24,-3.141593,1.8,-1,1,4.283,"5F-07"],["TREKKORN","#53715A","산봉우리 세 개",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.17,"5F-08"],["KORVA","#5A5560","동그라미 반쪽 겹침",68.75,49,0.000407,1.8,-1,0,3.588,"5F-09"],["책 정원","#2F4A3A","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"5F-W"]],"6":[["뭉게토이","#8FA3B8","구름 모양",32,67.57,-1.570593,1.8,1,1,1.95,"6F-01"],["도토리옷장","#9A7454","도토리",11.25,49,0.000407,1.8,1,0,3.648,"6F-02"],["솜비숲","#A45B50","나무 한 그루",14.5,47.5,1.5707963267948966,1.8,1,0,7.08,"6F-03"],["다온뜰 패밀리 라운지","#397065","큰 원과 작은 원",11.26,24,-3.141593,1.8,-1,1,1.865,"6F-04"],["말랑 플레이랩","#C99A82","말랑한 별(끝이 둥근 별)",44.43,-1.1,-2.97,1.8,-1,0,10.616,"6F-06"],["깡총발","#B58C8C","토끼 귀 두 개",68.74,24,-3.141593,1.8,-1,1,4.188,"6F-07"],["몽글자두","#865270","작은 자두 두 알",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.075,"6F-08"],["Puffin & Pip","#5F7A8C","작은 새 동그라미",68.75,49,0.000407,1.8,-1,0,3.648,"6F-09"],["디저트 바","#D99AA0","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"6F-W"]],"7":[["하늘결 냉면","#3E5866","그릇 반원 + 물결",14.5,53.95,1.571593,1.8,1,0,5.888,"7F-01"],["한소반 솥밥","#5A4632","가마솥 + 김 세 줄",14.5,47.5,1.5707963267948966,1.8,1,0,6.663,"7F-02"],["참숯마루 한우","#3A2E2A","숯 네모 + 불꽃 없는 점 3개",14.94,19.36,1.735,1.8,1,0,4.485,"7F-03"],["트라토리아 루첼로","#6B3B2E","올리브 잎 두 장",18.27,10.66,2.072,1.8,-1,0,7.234,"7F-04"],["숲창 카페","#4F6A4A","네모 창 안 나무",39.54,-1.476,3.141593,1.8,1,1,5.205,"7F-05"],["포실 디저트","#B9968A","눈송이 없는 동그라미 세 개",45.22,-0.95,3.373593,1.8,-1,0,10.347,"7F-06"],["스시 우미카제","#2C3A45","반원 파도",61.8,10.8,-2.110593,1.8,1,0,3.238,"7F-07"],["운해루 딤섬","#6E3A34","찜통 원 + 가로줄",65.07,19.43,-1.726593,1.8,-1,0,4.491,"7F-08"],["하루멘 라멘","#33363B","면 그릇 + 젓가락",65.5,47.5,-1.5707963267948966,1.8,-1,0,6.663,"7F-09"],["들녘 쌈밥","#6B7B4E","잎 쌈 모양 타원",65.5,53.96,-1.57,1.8,1,0,5.888,"7F-10"],["노을 바","#4A2A3C","찻잔 반원",22.5,54,-1.570796,3,1,0,-1,"7F-W"]],"8":[["SOMNÉREL","#646687","달과 한 점",8.07,67.45,0,1.42,-1,0,4.771,"8F-01"],["NUAGEL","#8A8F9A","구름 곡선 한 줄",11.25,49,0.000407,1.8,1,0,2.598,"8F-02"],["BRYNKELD","#684A35","의자 옆선",14.5,47.5,1.5707963267948966,1.8,1,0,7.075,"8F-03"],["OAKSTEDT","#6B5440","나뭇결 세 줄",11.26,24,-3.141593,1.8,1,1,4.188,"8F-04"],["KILNMERE","#5C6A72","접시 원 두 겹",68.74,24,-3.141593,1.8,-1,1,4.188,"8F-05"],["TAVIRUM","#5A6558","접시 위 두 줄",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.075,"8F-06"],["NOOKERY","#7C6A58","집 모양 오각형",68.75,49,0.000407,1.8,-1,0,2.598,"8F-07"],["HERVINOX","#40474E","둥근 네모와 점",71.94,66.434,0.244,1.16,1,0,2.989,"8F-08"]],"9":[["NESTRIVA","#336071","집과 작은 원",8.07,67.45,0,1.42,1,0,2.886,"9F-01"],["KELVARA","#2A3138","둥근 네모(화면)",11.25,49,0.000407,1.8,1,0,2.598,"9F-02"],["VOTRIXEN","#855A43","세로 막대 두 개",14.5,47.5,1.5707963267948966,1.8,1,0,7.094,"9F-03"],["FLUXEN 체험관","#2E3440","동그라미 안 사선",11.26,24,-3.141593,1.8,1,0,1.777,"9F-04"],["ZENTRIQ","#1F2328","삼각형 안 점",68.75,24,-3.141185,1.8,-1,0,1.783,"9F-05"],["LUMITREN","#526C7A","픽셀 네모 네 개",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.189,"9F-06"],["HUMMIO","#4A5560","작은 원 두 개 붙음",68.75,49,0.000407,1.8,-1,0,2.598,"9F-07"],["ORBYNEX","#414854","조리개 원 세 겹",71.94,66.434,0.244,1.16,1,0,2.894,"9F-08"]],"10":[["율솔마루","#584335","악보 두 줄과 음표",8.07,67.45,0,1.42,-1,0,4.771,"10F-01"],["페이지뜰","#4A4038","펼친 책(V)",11.25,49,0.000407,1.8,1,0,2.598,"10F-02"],["소담필결","#624445","연필 끝",14.5,47.5,1.5707963267948966,1.8,1,0,7.075,"10F-03"],["보리꼬순","#875349","강아지 귀 모양",65.5,47.5,-1.5707963267948966,1.8,-1,0,7.075,"10F-04"],["꼬리구름 펫라운지","#8C7A66","발바닥 점 4개",68.75,49,0.000407,1.8,-1,0,2.598,"10F-05"],["포옹정원","#53734F","찻잔 안 발바닥",71.94,66.434,0.244,1.16,1,0,4.993,"10F-06"]],"16":[["SORAE","#B89B6A","기하 문양",40,65.6,0.0,1.8,1,1,1.606,"16F-01"],["FORNELLA","#B89B6A","기하 문양",10.25,62.6,-3.141593,1.8,1,0,2.005,"16F-02"],["NOCTA","#B89B6A","기하 문양",69.57,59.94,-2.905993,1.8,1,0,2.044,"16F-03"],["KAIRO","#B89B6A","기하 문양",69.75,62.6,-3.141593,1.8,1,0,2.232,"16F-04"]],"17":[["EMBERLY","#B89B6A","기하 문양",12.36,64.55,1.570796,1.8,1,0,2.789,"17F-02"],["VIP 라운지","#B89B6A","기하 문양",40,65.6,0.0,1.8,1,1,1.606,"17F-01"]],"11":[["매점 · 대기","#8C6A43","",14.5,47.5,1.5707963267948966,3,1,0,2.3,"11F-05"],["매점 · 대기","#8C6A43","",65.5,47.5,-1.5707963267948966,3,-1,0,2.3,"11F-08"]]})[f])
 if(first){
  // Common S15 type line. All vertical elements are supported on a return or a ceiling hanger.
  const audit=C.retailSigns195=[],trim='#A88B5E'
  const colors={B3:['#5B3F2A','#F5E3BC'],B4:['#2B2D30','#E5C998'],B5:['#F2EEEA','#865D50'],B6:['#565654','#E5E6EA'],B7:['#1F1F22','#F1E3C7'],B8:['#F4F0E8','#4F6A4A'],B9:['#F3E6DF','#805664'],B10:['#EAE6DC','#4F6A4A']}
  const pop={B12:'ESKAVÉ',B15:'VALDREN',B16:'ONYVÈRE'}
  for(let {id:key,bid,name,face,entry} of data.plan197.frontage){
   if(bid==='B11')continue
   let [X,Z,a,w]=face,x=X-260,y=18-Z
   let lux=['B3','B4','B6'].includes(bid),H=lux?.15:.18
   let [bg,fg]=colors[bid]||['#E9DFCC','#5B4636'];name=pop[bid]||name
   let faceWidth=({B3:13.6,B4:13.6,B5:9.3,B6:9.3,B7:10.57,B8:10.57,B9:10,B10:10,B12:4.65,B15:9.5,B16:9.5})[bid]
   const length=min(w,faceWidth*(lux?1/3:.6)),fw=min(length-.1,name.length*.208+.48)
   const point=(u,v)=>at(x,y,a,u,v)
   const block=(u,v,z,l,d,t,c)=>box(...point(u,v),z,l,d,t,c,a)
   function word(plane,ww,hh,base,lift,lh){
    let [u,v]=plane
    return C.label('g199.'+key+'-'+base,u,v,h+lift,ww,hh,base==='floor'?'U':a,(ctx,W,H)=>{
     if(base==='floor'){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.strokeStyle=trim;ctx.lineWidth=3;ctx.strokeRect(1,1,W-2,H-2)}
     const face=' "Trebuchet MS",Pretendard,Arial,sans-serif'
     ctx.font='600 100px'+face
     let m=ctx.measureText(name),f=lh*H/hh*100/((m.actualBoundingBoxAscent||73)+(m.actualBoundingBoxDescent||1))
     ctx.font='600 '+f+'px'+face;m=ctx.measureText(name)
     const cy=.5*H+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5
     ctx.textAlign='center';ctx.fillStyle=fg
     if(base!=='floor'){
      ctx.shadowColor='#FFDA9D';ctx.shadowBlur=4;ctx.shadowOffsetY=2
      ctx.fillStyle='#6E5A45';ctx.fillText(name,W*.5+1,cy+1,W*.94)
      ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle=fg
     }
     ctx.fillText(name,W*.5,cy,W*.94)
    })
   }
   const floorSign=word(point(0,.254),fw,.30,'floor',.014,.18);floorSign.rotation.z=a
   C.layer('sign199')
   const shift=bid==='B5'||bid==='B6'?.137:.071
   block(0,-shift,2.45,length,.089,.4,bg);block(0,-shift,2.45,length+.01,.096,.013,trim)
   block(0,-shift,2.837,length+.01,.096,.013,trim)
   for(let s of [-1,1])block(s*(length*.5-.096),-shift,2.85,.025,.028,.75,trim)
   word(point(0,-shift-.048),length-.125,.34,'head',2.65,H)
   // The slim return is recessed to the shop side and supported on a vertical jamb.
   const edge=at(x,y,a,(entry[3]/2+.159)*(x<40?-1:1),.14)
   const [sx,sy]=edge
   box(sx,sy,.012,.038,.036,3.589,'#6E5A45',a)
   box(sx,sy,1.25,.30,.06,.90,bg,a)
   for(let j of [-1,1])box(...at(sx,sy,a,j*.147),1.25,.009,.066,.9,trim,a)
   C.label('returns199'+key,...at(sx,sy,a,0,-.034),h+1.7,.284,.882,a,(c,W,H)=>{
    c.translate(W/2,H/2);c.rotate(-PI/2);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    c.font='600 '+W*.50+'px Pretendard,Arial,sans-serif';c.fillText(name,0,0,H*.94)
   })
   C.layer('slice')
   audit.push({key,bid,name,x,y,a,w:length,ht:.4,faceWidth,threshold:[x,y,a],floor:[...point(0,.254),fw,.3],side:[sx,sy,.3,.9],ink1971:{height:H,floorHeight:.18},board197:[x,y,2.65],metal:true,supports197:2})
  }
 }


 Object.assign(C.stats,{retailFloor:f,sectionCaps:info.wallCaps+info.columns,retailLights:info.downlights+info.linear+info.pendants+(info.panels||0)+(info.displayBars||0)})
 C.layer('slice')
 return info
}

// dept/1F.js … 17F.js. For each storey, walls & doors use game X,Z and local yaw, loops use plan x,y.


;
// 4F • 노을 언덕. PLAN metres, north-positive y. Heights are relative to the slab.
// Geometry lives in one indexed opaque draw. Coarse and close index ranges share
// all structural vertices. Only S-OUT has its own continuously changing material.
function yard12(C,opts={}){
 const T=C.THREE,p=opts.plan||PLAN,h0=p.roof,group=C.layer('roof')
 const ROOF4={
  screenWidth:[5.95,5.67,5.60,5.67,5.95],screenU:[0,.2063,.4029,.5971,.7937,1],
  trees:[23.25,56.75].flatMap(x=>[19.4,22.4,25.4,28.4,31.4].map(y=>[x,y])),
  lawn:[31,49,15,35],aisle:[39.25,40.75],
  ramp:[[29.5,31,15,33],[49,50.5,15,33]],
  landing:[[31,33.5,33,35],[46.5,49,33,35]],
  walks:p.walks,ports:p.ports,
  emergency:[20.12,59.88].flatMap(x=>[26.5,38.5,46].map(y=>[x,y])),
  labels:[],rails:[]
 }
 const TAU=Math.PI*2,{cos,sin,abs,sqrt,atan2,hypot}=Math
 let seed=99281
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const seats=C.yardSeats=[],blocks=C.yardBlocks=[],metrics=C.yardMetrics={
  base:h0,trees:0,treePlanters:0,tiers:0,steps:0,backSteps:0,beanbags:0,mats:0,
  grass:0,wheelchairs:0,companions:0,stageBenches:0,gardenBenches:0,
  northTrees:0,westTrees:0,eastTrees:0,frontBeds:0,frontChairs:0,uplights:0,longBeams:0,crossBeams:0,pendants:0,
  galleryColumns:0,galleryBenches:0,galleryPots:0,bridges:0,doors:0,bollards:0,
  screenPanels:0,stage:0,stageLift:0,flowerBeds:0
 }
 function block(x,r,y,t,kind){blocks.push({x,r,y,t,kind})}
 function seat(x,y,z,type,yaw=Math.PI){
  seats.push({x,y,h:h0+z,yaw,type,floor:4})
 }
 const pos=[],color=[],props=[],uv=[],shared=[],near=[],far=[],shadows=[],treeRanges=[],rims26=[]
 const bedRanges=[],seatRanges=[]
 let list=shared
 function detail(fn,coarse=undefined){
  const old=list;list=near;fn();if(coarse){list=far;coarse()}list=old
 }
 const metal=(opts.environment||C.scene.environment)?.isTexture ? .85:.6
 // Palette = sRGB, roughness, metalness, environment response, surface channel.
 // Minus channels encode a type of luminaire, never a translucent overlay.
 function mat(s,r=.85,m=0,e=.2,t=0){
  const c=new T.Color(s).convertSRGBToLinear()
  return [c.r,c.g,c.b,r,m,e,t]
 }
 const paving=mat('#D9D0C2',.85,0,.2,1),limestone=mat('#CFC2AA',.85,0,.2,8),
  cutStone=mat('#CFC2AA',.8,0,.3,8),course=mat('#D8CBB4',.8,0,.3,8),
  base=mat('#BFB3A0',.9,0,.2,8),pot=mat('#BFB39C',.95,0,.1,8),
  earth=mat('#4A3A2C',1,0,0),grass=mat('#6F8F4E',1,0,0,4),
  teak=mat('#8A6A4C',.8,0,.2,2),path=mat('#8A6A4C',.8,0,.2,3),
  ramp=mat('#8A6A4C',.85,0,.2,11),recess=mat('#2A2018'),groove=mat('#6E5238'),
  walnut=mat('#5A3B26',.5,0,.4,3),stage=mat('#7B5238',.6,0,.3,2),
  bronze=mat('#8C6A43',.4,metal,1),rail=mat('#6E5A45',.4,metal,1),
  dark=mat('#6E5233',.4,metal,1),checker=mat('#6E5233',.5,.8,.8,12),
  seam=mat('#0B0B0D',1,0,0),terrazzo=mat('#DCD3C4',.45,0,.5,6),
  brass=mat('#B89B6A',.5,0,.3),
  leaf=mat('#4F7A3A',1,0,0,9),sunleaf=mat('#6E9A4E',1,0,0,9),
  hedge=mat('#4E6B3A',1,0,0,9),stems=mat('#A7A266',1,0,0),bark=mat('#5B4A3C',1,0,0,13),
  bloom=[mat('#F2EEE4',1,0,0),mat('#9C8FB8',1,0,0)],
  bags=[mat('#1F2A44',.95,0,0,10),mat('#2F4A3A',.95,0,0,10)],
  blue=mat('#1F5AA6',.75,0,.2),stepGlow=mat('#FFC98A',.5,0,0,-1),
  strip=mat('#FFC98A',.5,0,0,-2),under=mat('#FFC98A',.5,0,0,-3),
  treeLight=mat('#FFC98A',.5,0,0,-4),doorLight=mat('#FFC98A',.5,0,0,-5)
 // Authoring coordinate order is east, north, elevation. Vertex normals below are
 // generated on the final planes, avoiding rounded stone edges and muddy corners.
 function polygon(a,m,sh=1,tex=null){
  const k=pos.length/3
  for(let i=0;i<a.length;i++){
   const q=a[i],s=typeof sh==='number'?sh:sh[i]
   pos.push(q[0],h0+q[2],-q[1])
   color.push(m[0]*s,m[1]*s,m[2]*s)
   props.push(m[3],m[4],m[5],m[6])
   if(tex)uv.push(tex[i][0],tex[i][1]);else uv.push(0,0)
   if(i>=2)list.push(k,k+i-1,k+i)
  }
 }
 function top(x,r,y,t,z,m,sh=1,Z=z){
  polygon([[x,y,z],[r,y,z],[r,t,Z],[x,t,Z]],m,sh)
 }
 function wall(x,y,u,v,z,Z,m,sh=1){
  polygon([[x,y,z],[u,v,z],[u,v,Z],[x,y,Z]],m,sh)
 }
 function slab(x,r,y,t,z,Z,m,cap=m,bottom=false){
  top(x,r,y,t,Z,cap)
  wall(x,y,r,y,z,Z,m,.91);wall(r,y,r,t,z,Z,m,.95)
  wall(r,t,x,t,z,Z,m,.83);wall(x,t,x,y,z,Z,m,.9)
  if(bottom)top(x,r,y,t,z,m,.69)
 }
 function beam(x,y,u,v,z,Z,w,m,bottom=false){
  const f=w*.5/(hypot(v-y,u-x)||1),a=(v-y)*f,b=(x-u)*f
  const p0=[x+a,y+b],p1=[u+a,v+b],p2=[u-a,v-b],p3=[x-a,y-b]
  polygon([p0,p1,p2,p3].map(q=>[...q,Z]),m)
  if(bottom)polygon([p3,p2,p1,p0].map(q=>[...q,z]),m,.65)
  wall(...p0,...p1,z,Z,m,.96);wall(...p2,...p3,z,Z,m,.94)
  wall(...p1,...p2,z,Z,m,.8);wall(...p3,...p0,z,Z,m,.82)
 }
 function ring(x,y,z,r,n,phase=0){
  return Array.from({length:n},(_,i)=>[x+cos(i*TAU/n+phase)*r,y+sin(i*TAU/n+phase)*r,z])
 }
 function belt(a,b,m,s=1){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   polygon([a[i],a[j],b[j],b[i]],m,s)
  }
 }
 function potForm(x,y,z,Z,r,R,m,n=8){
  const a=ring(x,y,z,r,n),b=ring(x,y,Z,R,n)
  belt(a,b,m,[.66,.66,.95,.95]);polygon(b,m)
 }
 // A tapered branch, longitudinally shaded so its underside receives warm light.
 function twig(x,y,z,X,Y,Z,r,R,m,n=4){
  const f=atan2(Y-y,X-x),l=hypot(X-x,Y-y),L=hypot(l,Z-z)||1
  function end(a,b,c,d){
   return Array.from({length:n},(_,i)=>{
    const ca=cos(i*TAU/n)*d,sa=sin(i*TAU/n)*d
    return [a-sin(f)*ca-cos(f)*sa*(Z-z)/L,b+cos(f)*ca-sin(f)*sa*(Z-z)/L,c+l*sa/L]
   })
  }
  belt(end(x,y,z,r),end(X,Y,Z,R),m,[.78,.78,1,1])
 }
 // An alpha-tested *opaque* spray of leaves, never blended. Several intersecting
 // sprays and individual forks produce a different silhouette from each direction.
 function spray(x,y,z,w,d,h,f,m,variation=1){
  const a=w*cos(f),b=w*sin(f),c=d*sin(f),e=-d*cos(f)
  polygon([[x-a-c,y-b-e,z-h],[x+a-c,y+b-e,z-h],[x+a+c,y+b+e,z+h],[x-a+c,y-b+e,z+h]],m,
   [.59*variation,.71*variation,1.08*variation,1.2*variation],[[0,0],[1,0],[1,1],[0,1]])
 }
 function railLine(x,y,X,Y,z,w=.055,glow=true){
  beam(x,y,X,Y,z+1.14,z+1.2,w+.02,bronze)
  if(glow)wall(x,y,X,Y,z+1.115,z+1.14,strip)
  wall(x,y,X,Y,z+.04,z+.13,rail)
  const n=Math.ceil(hypot(y-Y,x-X)/1.4)
  for(let i=0;i<=n;i++){
   let a=x+(X-x)*i/n,b=y+(Y-y)*i/n
   slab(a-.022,a+.022,b-.022,b+.022,z,z+1.14,bronze)
  }
 }
 // The quarter ellipse is not a rectangular floor. Stop the finish at the
 // actual west slot, lift notch and cafe thresholds instead of bridging holes.
 function floors(){
  // 벽선 그대로, 카페가 앉은 자리(x 22.5~57.5, y 37.4 위)만 뺌
  const Y=COURT26.yard(),k=Y.findIndex(([x,y])=>y>37.4&&x<=22.5),ring=[...Y.slice(k),...Y.slice(0,k)],n=ring.findIndex(([x,y])=>y>50&&x>22.5&&x<57.5)
  const outline=[...ring.slice(0,n),[57.5,COURT26.cross(0,57.5,true)],[57.5,37.4],[22.5,37.4],[22.5,COURT26.cross(0,22.5,true)]]
  const poly=outline.map(a=>new T.Vector2(...a))
  for(const ids of T.ShapeUtils.triangulateShape(poly,[]))polygon(ids.map(i=>[poly[i].x,poly[i].y,.004]),paving)
  for(const [a,b,c,d] of ROOF4.walks){
   top(a,b,c,d,.021,terrazzo)
   for(const X of [a+.055,b-.055])top(X-.013,X+.013,c,d,.024,strip)
   top(a,b,d-.05,d,.025,brass)
  }
  top(26,54,10.5,12.5,.012,teak)
  for(const [a,b] of [[24.5,31],ROOF4.aisle,[49,55.5]])top(a,b,12.5,a===39.25?15:14,.012,path)
  for(const y of [10.52,12.45])top(30,50,y,y+.025,.017,strip)
  for(const side of [-1,1])for(const u of [22.72,24.09]){
   const x=side<0?u:80-u
   for(const y of [15.05,20.9,23.9,26.9,29.9,36.65]){
    slab(x-.047,x+.047,y-.045,y+.045,.012,.52,dark)
    slab(x-.07,x+.07,y-.072,y+.072,.52,.575,strip)
    slab(x-.077,x+.077,y-.079,y+.079,.575,.61,dark)
    metrics.bollards++
   }
  }
 }
 function bridges(){
  const [u,v]=p.bridges
  for(const [i,[x,y,w]] of ROOF4.ports.entries()){
   const a=y-w/2,b=y+w/2,west=x<40,dir=west?1:-1,end=west?v:80-v
   // Keep the west slab under the existing ring sill. The east strip
   // already has a structural slab, so only the matching finish is required.
   // y 17 문은 휜 벽 위: 밖의 석벽 구멍(y 15.5~18.5)과 같은 자리에 벽 방향대로 비스듬히 섬(12/25)
   const o=COURT26.port(x,y,w),xa=COURT26.cross(1,a,!west),xb=COURT26.cross(1,b,!west),bent=Math.abs(xa-xb)>.02
   if(bent)polygon((west?[[xa,a],[end,a],[end,b],[xb,b]]:[[end,a],[xa,a],[xb,b],[end,b]]).map(q=>[...q,.021]),terrazzo)
   else top(end,x,a,b,.021,terrazzo)
   if(bent)beam(xa+dir*.18,a,xb+dir*.18,b,.021,.026,.02,bronze)
   else top(x+dir*.18-.01,x+dir*.18+.01,a,b,.026,bronze)
   top(end-dir*.07-.01,end-dir*.07+.01,a,b,.026,bronze)
   metrics.bridges++;metrics.doors++
   if(y===54)continue // The cafe owns both pairs of sliding frames.
   const label=west?23.25:56.75
   top(west?v:55.5,west?24.5:80-v,a,b,.025,terrazzo)
   C.text('테라스동 카페',label,y,h0+.031,1.28,.22,'U','#2F4A3A','#DCD3C4')
   ROOF4.labels.push([label,y])
   if(bent){
    const t=atan2(b-a,xb-xa),n=[sin(t)*dir,-cos(t)*dir]
    for(const [X,Y] of [[xa,a-.047],[xb,b+.047]])slab(X-.105,X+.105,Y-.047,Y+.047,0,2.64,bronze)
    C.portal195('roof-'+i,o.x,o.y,h0,o.w,t,2.50,.18*dir)
    beam(xa,a-.1,xb,b+.1,2.5,2.64,.42,bronze,true)
    wall(xa+n[0]*.214,a,xb+n[0]*.214,b,2.51,2.532,doorLight)
    continue
   }
   for(let j of [a-.047,b+.047])slab(x-.105,x+.105,j-.047,j+.047,0,2.64,bronze)
   // The open E34 leaf passes the call button at y=37.
   C.portal195('roof-'+i,x,y,h0,w,Math.PI/2,2.50,.18*dir)
   slab(x-.21,x+.21,a-.1,b+.1,2.5,2.64,bronze,bronze,true)
   wall(x+dir*.214,a,x+dir*.214,b,2.51,2.532,doorLight)
  }

 }
 // UV left is plan east as viewed from the lawn facing south. Five planes
 // share one material, so no synchronisation step is needed at the seams.
 function outdoorScreen(){
  const [w,r]=ROOF4.screenWidth,d=sqrt(w*w-5.6*5.6),e=sqrt(r*r-5.6*5.6)
  const y=[4.3+d+e,4.3+e,4.3,4.3,4.3+e,4.3+e+d]
  // The existing facade's true inner profile differs from the ellipse of
  // the roof slab. Line the recess back to its +17.81 / +30.81 cut edges.
  const edge=(window.JYP_DATA?.inner||[]).filter(q=>q[1]<11).sort((a,b)=>a[0]-b[0])
  function revealY(x){
   const j=edge.findIndex(q=>q[0]>=x)
   if(j<=0)return 24-Math.sqrt(400-(x-40)**2)
   const [u,v]=edge[j-1],[U,V]=edge[j]
   return v+(V-v)*(x-u)/(U-u)
  }
  // 4·5·6층 보기에서는 화면 벽이 자르는 높이(층 +4.25 m)에서 잘려 속이 빈 통처럼 보였음(갈색 세모·점선) → 자르는 높이 바로 밑에 뚜껑(12/25 눈검사). 다른 때는 벽 속이라 안 보임
  const lid26=mat('#3A2F25',.85,0,.2),cuts26=C.floor12>=4&&C.floor12<=6?[C.floor12*4.5-13.7508]:[]   // 그 층에서만 만듦: 13~17층 멀리 보기 표(wide28)가 이 모형의 점 수를 확인함
  for(const [x,X] of [[25.7,26.03],[54.3,53.97]]){
   const a=y[0]-.31,b=revealY(x)+.12
   // 12/25 F3(부장 결정): 5·6층 보기에서는 벽감 옆 돌기둥을 안쪽 중정 벽과 같은 높이(층 +3.55 m)에서 끝냄.
   // 전에는 화면과 함께 +4.25 m에서 잘려 벽보다 0.7 m 높은 토막이 서서, 위에서 보면 모서리 윗면이 계단처럼 어긋나고 옆에서는 가는 검은 줄로 보였음. 밖 보기·4층·7층은 그대로
   const jamb26=C.floor12===5||C.floor12===6?cuts26[0]-.7:13.83
   wall(x,a,x,b,.787,jamb26,course,.77)
   wall(x,b,X,b,.787,jamb26,cutStone,.87)
   wall(x,a,X,a,.787,jamb26,course,.7)
   for(const z of [.81,13.81])if(z<jamb26)top(Math.min(x,X),Math.max(x,X),a,b,z,course,.72)
   for(const z of jamb26<13?[jamb26-.001]:cuts26)top(Math.min(x,X)-.004,Math.max(x,X)+.004,Math.min(a,b)-.004,Math.max(a,b),z,lid26,1)
  }
  const xyz=[],uvs=[],ids=[]
  for(let i=0;i<5;i++){
   const x=54-i*5.6,X=x-5.6,a=y[i],b=y[i+1],A=ROOF4.screenU[i],B=ROOF4.screenU[i+1]
   // A continuous non-combustible rear wall, with mitred soffit and sill.
   wall(x,a-.32,X,b-.32,.78,13.84,base,.78)
   const xs=[x,...edge.map(p=>p[0]).filter(u=>u>x-5.6&&u<x).reverse(),X]
   const back=u=>a+(b-a)*(x-u)/5.6-.32
   for(let j=1;j<xs.length;j++){
    const u=xs[j-1],v=xs[j],p=back(u),q=back(v)
    const f=Math.max(p+.054,revealY(u)+.19),g=Math.max(q+.054,revealY(v)+.19)
    for(const z of [.81,13.81])polygon([[u,p,z],[u,f,z],[v,g,z],[v,q,z]],course,.72)
   }
   for(const z of cuts26)polygon([[x,a-.324,z],[x,a-.014,z],[X,b-.014,z],[X,b-.324,z]],lid26,1)
   xyz.push(x,18,-a,X,18,-b,X,30.5,-b,x,30.5,-a)
   uvs.push(A,0,B,0,B,1,A,1);let j=i*4;ids.push(j,j+1,j+2,j,j+2,j+3)
   beam(x,a+.08,X,b+.08,0,1,.57,base)
   beam(x,a-.12,X,b-.12,1,13.5,.205,base)
   for(const z of [.6,13.5])beam(x,a-.02,X,b-.02,z,z+(z<1?.42:.4),.34,dark,true)/* 아래 테 윗면이 받침 윗면(1.0)과 같은 높이라 톱니로 깨져 보여 2 cm 올림(12/25 눈검사) */
   if(i)slab(x-.025,x+.025,a-.045,a+.037,1,13.5,seam)
   metrics.screenPanels++
  }
  for(const [x,Y] of [[54.19,y[0]],[25.81,y[5]]]){
   slab(x-.21,x+.21,Y-.19,Y+.15,.6,13.9,dark)
   for(const z of cuts26)top(x-.21,x+.21,Y-.19,Y+.15,z,lid26)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setIndex(ids);g.computeVertexNormals();g.computeBoundingSphere()
  const face=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color('#1A1C20').convertSRGBToLinear(),roughness:.45,
    metalness:0,envMapIntensity:.4,emissive:0xffffff,emissiveIntensity:0,toneMapped:false}))
  face.name='S-OUT · 5 LED panels';face.userData.panelU=ROOF4.screenU;face.userData.panels=5
  C.add(face,true);C.yardScreen(face)
  metrics.screenWidth=ROOF4.screenWidth.reduce((s,v)=>s+v,0)
  block(25.6,54.4,4.1,7.6,'스크린 받침')
  return face
 }
 function bench(x,y,z,w,d,m,direction=false){
  const start=pos.length/3
  const a=direction?d/2:w/2,b=direction?w/2:d/2
  shadows.push([x,y,a+.38,b+.38,.64])
  slab(x-a,x+a,y-b,y+b,z+.354,z+.45,m)
  for(let k of [-.34,.34]){
   const X=x+(direction?0:w*k),Y=y+(direction?w*k:0),A=direction?d*.37:.073,B=direction?.073:d*.37
   slab(X-A,X+A,Y-B,Y+B,z,z+.354,m)
  }
  if(direction)detail(()=>{
   for(let j of [-.15,-.05,.05,.15])top(x+j-.004,x+j+.004,y-b,y+b,z+.453,recess)
  })
  block(x-a,x+a,y-b,y+b,'벤치')
  seatRanges.push([start,pos.length/3])
 }
 function podium(){
  const deck=.6
  slab(30,50,6,9.05,.004,deck,limestone,stage)
  slab(30,48.36,9.05,9.54,.004,deck,limestone,stage)
  for(let i=0;i<3;i++){
   const t=10.5-.32*i,H=.2*(i+1)
   slab(30,48.36,t-.32,t,.004,H,limestone,stage)
   wall(30,t+.004,48.36,t+.004,H-.047,H-.026,stepGlow)
  }
  slab(48.36,49.97,9.05,10.49,.008,.59,dark,checker)
  for(let X of [48.39,49.94])beam(X,9.07,X,10.45,.59,.63,.045,bronze)
  metrics.stageLift++;metrics.stage++
  // The front row is on the +0.60 m deck, not the +0.004 m terrace.
  // Use the same datum for deck and legs, away from the tall screen return.
  for(let x of [33.6,40,46.4]){bench(x,8.4,deck,2.6,.5,walnut);metrics.stageBenches++} // 12/24 눈검사 4층 14번: 무대와 같은 색이라 그림자만 얼룩처럼 보이던 긴 의자 3개를 짙은 호두색으로
  block(30,50,6,10.5,'무대')
  // The stage lights are active only for a performance. The normal cinema
  // programme uses no stage lamps or auxiliary point lights.
  const spots=[]
  for(let i of [-1,1]){
   let x=40+i*14.19,y=8.56
   slab(x-.14,x+.14,y-.13,y+.13,6.26,6.46,dark)
   twig(x,y,6.4,x-i*.27,y+.04,6.26,.105,.14,seam,6)
   const light=new T.SpotLight(new T.Color('#FFD6A5').convertSRGBToLinear(),0,21,.51,.4,1.3)
   light.name='무대 스폿';light.position.set(x,h0+6.26,-y);light.target.position.set(40+i*4,h0+.6,-8.2)
   light.visible=false;C.add(light,true);C.add(light.target,true);spots.push(light)
  }
  C.yardPerformance=active=>{for(const q of spots){q.visible=!!active;q.intensity=active?3.3:0}}
 }
 // Beanbags have a dipped seat and a high seam on the back. Aim them at
 // the screen centre, allowing a few degrees of variation within each party.
 function beanbag(x,y,z,a,m){
  const u=cos(a),v=sin(a),r=.39+rand()*.055
  shadows.push([x,y,r+.35,.86,.89],[x-.22,y+.2,.76,.84,.39])
  function point(X,Y,Z){return [x+u*X-v*Y,y+v*X+u*Y,z+Z]}
  function model(n){
   const A=[],B=[],D=[]
   for(let j=0;j<n;j++){
    const f=TAU*j/n,c=cos(f),s=sin(f),k=(1+s)*.5
    A.push(point(r*c*.87,.395*s,.015))
    B.push(point(r*c,.48*s,.145+.19*k*k))
    D.push(point(r*c*.74,.405*s+.04,.22+.56*k*k*k))
   }
   belt(A,B,m,[.48,.48,.84,.84])
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    if(n>5){
     polygon([B[i],B[j],D[j],D[i]],m,[.84,.84,1.08,1.11])
     polygon([D[i],D[j],point(0,-.063,.245)],m,[1.05,1.04,.65])
    }else{
     polygon([B[i],B[j],D[j],D[i]],m,[.76,.83,1.02,1.1])
     polygon([D[i],D[j],point(0,-.06,.245)],m,[1.1,1.05,.6])
    }
   }
  }
  detail(()=>model(10),()=>model(5))
  seat(x,y,z+.24,'빈백',Math.PI+a);metrics.beanbags++
 }
 function party(x,r,y,z,num,i){
  // The two upper corners remain clear for the ramp landings.
  const n=6,d=(r-x)/n,slots=[],east=i%2===1
  for(let j=0;j<3;j++)for(let k=0;k<n;k++){
   if(i>=6&&k<3&&j===2)continue
   const D=d*(k+.5)+(rand()-.5)*.095
   const Y=y+1.21+1.4*j-(i>=6&&j===1?.26:0)
   slots.push([east?r-D:x+D,Y+(rand()-.5)*.13])
  }
  for(let k=slots.length-1;k>0;k--){
   const j=Math.floor(rand()*(k+1)),tmp=slots[k];slots[k]=slots[j];slots[j]=tmp
  }
  for(let k=0;k<slots.length;k++){
   const [X,Y]=slots[k],a=(east?-1:1)*(.73*atan2(abs(X-40),Y-4.3)+(rand()-.5)*.46)
   if(k<num)beanbag(X,Y,z,a,bags[(Math.floor(i/2)+k+Math.floor(k/3))%2])
   else{
    seat(X,Y,z,'잔디',Math.PI+a);metrics.grass++
   }
  }
  // 138 positions on the grass (100 beanbags) + 102 on the sitting edges.
  // The two top ledges are slightly looser beside the accessible landing.
  const ledge=i>=6?12:13
  for(let j=0;j<ledge;j++){
   seat(x+(j+.5)*(r-x)/ledge,y+.24,z,'잔디 턱');metrics.grass++
  }
 }
 function lawn(){
  const [x,r]=ROOF4.aisle
  for(let i=0;i<4;i++){
   const y=15+5*i,z=.3*(i+1)
   metrics.tiers++
   const pairSeed=seed
   for(const [k,[u,v]] of [[ROOF4.lawn[0],x],[r,ROOF4.lawn[1]]].entries()){
    seed=pairSeed
    const slot=i*2+k
    top(u,v,y+.45,y+5,z,grass,[1.13,1.08,.83,.88])
    top(u,v,y,y+.45,z,teak)
    wall(u,y,v,y,z-.3,z-.09,teak,.82)
    wall(u,y,v,y,z-.09,z-.035,recess)
    wall(u,y-.004,v,y-.004,z-.059,z-.04,under)
    wall(u,y-.01,v,y-.01,z-.035,z,teak)
    wall(u,y+5,u,y,0,z,limestone);wall(v,y,v,y+5,0,z,limestone)
    if(i===3)wall(v,y+5,u,y+5,0,z,limestone)
    party(u,v,y,z,[10,14,15,11][i],slot)
    if(i<3)for(const X of [u,v])block(X-.03,X+.03,y,y+5,'잔디 옆면')
    else{
     const side=k===0?u:v
     block(side-.03,side+.03,y,y+3,'잔디 옆면')
    }
   }
   for(let j=0;j<2;j++){
    const t=y+j*.3,H=z-(1-j)*.15
    top(x,r,t,j?y+5:t+.3,H,path)
    wall(x,t,r,t,H-.15,H,limestone)
    wall(x+.02,t-.004,r-.02,t-.004,H-.048,H-.022,stepGlow)
    detail(()=>{for(let q=0;q<3;q++)top(x,r,t+.03+.024*q,t+.036+.024*q,H+.003,groove)})
    metrics.steps++
   }
  }
  // Eight 150 mm rises back down to the main cafe landing.
  for(let j=0;j<8;j++){
   const t=35+.3*j,z=1.2-.15*j
   slab(x,r,t,t+.3,.004,z,limestone,path)
   wall(x+.02,t+.304,r-.02,t+.304,z-.044,z-.023,stepGlow);metrics.backSteps++
  }
  for(const [k,[a,b,y,t]] of ROOF4.ramp.entries()){
   const west=k===0,outer=west?a:b,inner=west?b:a,sign=west?1:-1
   const [left,right,low,high]=ROOF4.landing[k]
   top(a,b,y,t,.012,ramp,1,1.2)
   top(a,b,t,high,1.2,path)
   wall(b,high,a,high,0,1.2,limestone)
   polygon([[outer,y,.003],[outer,t,.003],[outer,t,1.2],[outer,y,.012]],limestone)
   wall(outer,t,outer,high,0,1.2,limestone)
   for(const [j,X] of [outer+sign*.03,inner-sign*.03].entries()){
    twig(X,y,.862,X,t,2.05,.028,.028,bronze,6)
    if(j===0)twig(X,t,2.05,X,high,2.05,.028,.028,bronze,6)
    for(let l=0;l<=12;l++){
     const Y=y+l*1.5,z=.012+l*.099
     slab(X-.017,X+.017,Y-.017,Y+.017,z,z+.85,bronze)
    }
   }
   const stop=west?x-.01:r+.01
   twig(outer,high,2.05,stop,high,2.05,.025,.025,bronze)
   for(let j=0;j<8;j++){
    const X=outer+(stop-outer)*j/7
    twig(X,high,1.2,X,high,2.05,.02,.02,bronze)
   }
   top(left-(west?0:1.6),right+(west?1.6:0),low,high,1.208,path)
   for(let i=0;i<2;i++){
    const X=inner+sign*(.625+1.25*i),Y=34,q=inner+sign*(2.94+.73*i)
    for(const X0 of [X-.594,X+.594])top(X0-.013,X0+.013,low+.02,high-.02,1.212,stepGlow)
    for(const Y0 of [low+.035,high-.035])top(X-.585,X+.585,Y0-.013,Y0+.013,1.212,stepGlow)
    top(X-.215,X+.215,Y-.215,Y+.215,1.214,blue)
    C.text('♿',X,Y,h0+1.219,.366,.355,'U','#F4F1EA','#1F5AA6')
    seat(X,Y,1.21,'휠체어');metrics.wheelchairs++
    slab(q-.22,q+.22,Y-.215,Y+.2,1.6,1.665,walnut,bags[1])
    slab(q-.22,q+.22,Y+.2,Y+.24,1.63,2.01,walnut)
    for(const t of [-.188,.188])slab(q+t-.018,q+t+.018,Y-.18,Y+.205,1.2,1.61,walnut)
    seat(q,Y,1.665,'동반');metrics.companions++
   }
  }
  metrics.capacity=metrics.beanbags+metrics.grass
  metrics.area=(ROOF4.lawn[1]-ROOF4.lawn[0])*(ROOF4.lawn[3]-ROOF4.lawn[2])
 }
 function zelkova(x,y,index){
  const west=x===23.25,size=.7,start=pos.length/3
  shadows.push([x,y,1.38,1.39,.95],[x-1.38,y+1.45,2.2,2.1,.36])
  // Planter diameter 1.4 m, clear of both 5 m terrazzo walks.
  const outline=(z,r)=>ring(x,y,z,r,12)
  const a=outline(.536,size),b=outline(.6,size),c=outline(.6,size-.30)
  belt(outline(.004,size*.97),a,pot,[.58,.58,1,1])
  belt(a,b,walnut);belt(b,c,walnut);belt(c,outline(.551,size-.30),walnut,.67)
  polygon(outline(.551,size-.30),earth);rims26.push([start,pos.length/3])
  block(x-size,x+size,y-size,y+size,'느티나무 화분')
  polygon(ring(x,y+.217,.566,.088,10),dark)
  polygon(ring(x,y+.217,.568,.067,10),treeLight)
  metrics.treePlanters++;metrics.trees++;metrics.uplights++
  if(west)metrics.westTrees++;else metrics.eastTrees++
  const baseZ=2.81+rand()*.42,dx=(rand()-.5)*.19
  twig(x,y,.544,x+dx,y,baseZ,.125,.076,bark,8)
  const f0=rand()*TAU,height=6+rand(),span=.96+rand()*.15
  const crown=pos.length
  for(let i=0;i<5;i++){
   const f=f0+i*2.4,xx=x+dx+cos(f)*span*.51,yy=y+sin(f)*.52,zz=baseZ+.65+.43*rand()
   const u=x+cos(f)*span,v=y+sin(f)*span
   const Z=Math.min(height-.68,zz+1.04+rand()*.57)
   twig(x+dx,y,baseZ-.33+i*.069,xx,yy,zz,.049,.026,bark,4)
   twig(xx,yy,zz,u,v,Z,.027,.013,bark,3)
   const m=(index+i)%3===0?sunleaf:leaf,K=span*(.95+rand()*.18)
   spray(u,v,Z,K,.28,(height-Z)*.82,f+.68,m)
   spray(u,v,Z+.1,K,.46,.69,f+2,m,.83)
   spray(u,v,Z+.26,K,K,.35,f+.4,m,.87)
   detail(()=>{
    for(let j=0;j<3;j++){
     const f1=f+1.6*j-.83,x1=u+.62*cos(f1)*K,y1=v+.62*sin(f1)*K,Z1=Z+rand()*.48
     twig(xx,yy,zz+.05,x1,y1,Z1,.014,.006,bark,3)
     spray(x1,y1,Z1,.69*K,.18,.49,f1+1.5,j===1?sunleaf:m,.92+j*.05)
     spray(x1,y1,Z1-.19,.41*K,.34,.27,f1+2.5,m)
    }
   })
  }
  spray(x+dx,y,height-.8,span*1.15,.4,.8,f0,leaf)
  spray(x,y,height-.68,span,.52,.68,f0+1.57,sunleaf)
  spray(x,y,height-.5,span,.95,.31,f0,leaf)
  // Bound even the transparent parts of each opaque alpha-tested leaf
  // spray to Ø4.5 m, so a conservative seating sightline test is possible.
  for(let j=crown;j<pos.length;j+=3){
   const X=pos[j]-x,Y=pos[j+2]+y,L=Math.max(1,hypot(X,Y)/2.25)
   pos[j]=x+X/L;pos[j+2]=-y+Y/L;pos[j+1]=Math.min(pos[j+1],h0+height)
  }
  treeRanges.push([start,pos.length/3])
 }
 function grassTuft(x,y,z,sz,n){
  for(let j=0;j<n;j++){
   const f=rand()*TAU,r=(.1+.78*rand())*sz,h=sz*(.74+.61*rand())
   const dx=cos(f)*r,dy=sin(f)*r
   polygon([[x+.04*sin(f),y-.04*cos(f),z],[x-.04*sin(f),y+.04*cos(f),z],[x+dx,y+dy,z+h]],stems,[.53,.6,1.36])
  }
 }
 function bed(poly,n){
  // R14. The four outside corners are surveyed against the *back* edge
  // of the screen's folded sill. Use real mitres, not overlapping boxes.
  const start=pos.length/3
  const inset=poly.map(([x,y],i)=>{
   const normal=(a,b)=>{
    const u=b[0]-a[0],v=b[1]-a[1],d=hypot(u,v)
    return [-v/d,u/d]
   }
   const a=normal(poly[(i+3)%4],poly[i]),b=normal(poly[i],poly[(i+1)%4])
   const k=.16/(1+a[0]*b[0]+a[1]*b[1])
   return [x+(a[0]+b[0])*k,y+(a[1]+b[1])*k]
  })
  const edge=poly.map(a=>[...a,.465]),inner=inset.map(a=>[...a,.465]),rim=inset.map(a=>[...a,.45])
  polygon(rim,earth);belt(poly.map(a=>[...a,.004]),edge,limestone)
  belt(edge,inner,limestone);belt(inner,rim,limestone,.84)
  const leaves=pos.length/3
  const [x,y]=poly.reduce(([u,v],[a,b])=>[u+a/poly.length,v+b/poly.length],[0,0])
  for(let j=0;j<n;j++){
   const i=j%poly.length,[a,b]=poly[i],[c,d]=poly[(i+1)%poly.length],k=rand(),r=.22+.61*rand()
   const X=x+r*(a+(c-a)*k-x),Y=y+r*(b+(d-b)*k-y),w=.33+rand()*.52
   spray(X,Y,.55+w*.42,w,.23,w*.6,j*2.31,hedge)
   spray(X,Y,.535+w*.44,w,w,.09,j,hedge,.9+rand()*.27)
   if(j%2)grassTuft(X,Y,.48,w*.78,7)
   detail(()=>{
    spray(X,Y,.57+w*.42,w,.34,w*.56,j*2.31+1.57,hedge)
    let m=bloom[j%2]
    for(let i=0;i<7;i++){
     const q=X+.58*w*cos(i),s=Y+.61*w*sin(i),Z=.62+w*(.55+.3*rand())
     polygon([[q-.042,s,Z],[q,s-.056,Z+.034],[q+.047,s,Z],[q,s+.052,Z+.042]],m)
    }
    grassTuft(X+.12,Y+.08,.45,w*.9,9)
   })
  }
  // Constrain whole leaf sprays and flower petals, including coarse LOD.
  // Keep the same random sequence so the trees remain identical to R13.
  const [[l,s],[r,t],[,v],[,u]]=poly
  for(let i=leaves*3;i<pos.length;i+=3){
   const a=pos[i]=Math.min(r-.04,Math.max(l+.04,pos[i])),f=(a-l)/(r-l)
   pos[i+2]=-Math.max(s+(t-s)*f+.055,Math.min(u+(v-u)*f-.04,-pos[i+2]))
  }
  bedRanges.push([start,pos.length/3])
  metrics.flowerBeds++
  block(Math.min(...poly.map(q=>q[0])),Math.max(...poly.map(q=>q[0])),
    Math.min(...poly.map(q=>q[1])),Math.max(...poly.map(q=>q[1])),'화단')
 }
 function gardens(){
  bed([[26.45,10.06],[29.55,7.68],[29.55,11.12],[26.45,11.55]],19)
  bed([[50.45,7.68],[53.55,10.06],[53.55,11.55],[50.45,11.12]],19)
  for(let x of [26.98,28.91,51.09,53.02]){
   bench(x,12.16,.012,1.8,.45,cutStone);metrics.gardenBenches++
  }
  const treeSeed=seed
  ROOF4.trees.forEach(([x,y],index)=>{
   if(index===5)seed=treeSeed
   const first=pos.length
   zelkova(x,y,index%5)
   if(index>=5)for(let j=first;j<pos.length;j+=3)pos[j]=2*x-pos[j]
  })
  // Clear 1.825 m cross route behind the railing. No objects at the centre steps.
  ROOF4.frontOption='flowers'
  for(const x of [33.68,36.635,43.365,46.32]){
   const y=35.35
   const a=x-1.128,b=x+1.128,lo=y-.225,hi=y+.225
   shadows.push([x,y,1.42,.46,.68])
   slab(a,b,lo,hi,.004,.239,pot,cutStone)
   top(a+.046,b-.046,lo+.041,hi-.041,.247,earth)
   block(a,b,lo,hi,'낮은 꽃 화단')
   const zero=pos.length/3
   for(let j=0;j<15;j++){
    const X=x+(j-7)*.14,Y=y+.054*sin(j*7.56+x),Z=.41+.089*cos(X*15+Y)
    const m=(j%4===1?bloom[1]:bloom[0])
    // Leaf masses in the low range, separate flowers and stems at close range.
    const c=j%2?leaf:hedge
    polygon([[X-.095,Y-.107,.25],[X+.104,Y-.109,.253],[X+.084,Y,.393],[X-.085,Y,.368]],c,[.53,.55,1,.9])
    polygon([[X-.085,Y,.368],[X+.084,Y,.393],[X+.09,Y+.107,.253],[X-.103,Y+.126,.251]],j%2?hedge:sunleaf,1)
    polygon(ring(X,Y,Z+.031,.05,5),m)
    detail(()=>{
     for(let k=-1;k<=1;k++){
      const dx=X+k*.046,dy=Y+k*.068,dz=Z+.014*cos(j+k)
      polygon([[dx-.014,dy+.004,.274],[dx+.015,dy,.274],[dx+.013,dy+.01,dz+.032],[dx-.013,dy+.01,dz+.032]],leaf)
      polygon(ring(dx,dy,dz+.044,.031,5),m)
      for(let h=0;h<3;h++){
       const w=h*2.094+j
       polygon([[dx,dy,dz+.019],[dx+.052*cos(w),dy+.052*sin(w),dz+.054],[dx+.044*cos(w+1.42),dy+.044*sin(w+1.42),dz+.058]],m)
      }
     }
    })
   }
   bedRanges.push([zero,pos.length/3])
   metrics.flowerBeds++;metrics.frontBeds++
  }
 }
 function liftHead(){
  // North wall and two real lift doors belong to service.js.
  slab(54,54.1,9.8,12.8,.001,3.38,course)
  slab(58.3,58.4,9.8,12.8,.001,3.38,course)
  slab(54.1,58.3,9.8,9.9,.001,3.38,course)
  slab(53.95,58.45,9.75,12.83,3.38,3.5,course)
  for(let i=0;i<18;i++){
   const f=i<10?0:1.5708,x=i<10?54.15+.46*i:i<14?53.94:58.46,y=i<10?9.73:10.27+.61*(i%4)
   const H=1.1+rand()*1.18
   for(let j=.3;j<H;j+=.48)spray(x,y,j,.46,.1,.514,f,j>1?sunleaf:leaf)
  }
  block(54,58.4,9.8,12.8,'EV')
 }
 function safety(){
  const F=fireKit12(C)
  // A 02·03·05. The west return is now covered.
  // Use the indoor face of the department wall, clear of BOTH moving leaves.
  for(const [x,y,w] of p.ports)F.exit(COURT26.wallX(x,y)+(x<40?.149:-.149),y,h0+2.76,x<40?'E':'W')
  const mounts195=MOUNTS26.map(m=>[...m])
  for(const m of mounts195)if(m[4]==='W'||m[4]==='E')m[2]=COURT26.wallX(m[2],m[3]) // 휜 벽을 따라 붙임
  ROOF4.mounts=mounts195
  for(const [id,k,x,y,f] of mounts195){
   const cab=k==='cab',w=cab?.41:.208
   if(f==='W'||f==='E'){
    // Backplate overlaps the existing 253 mm curved return by 5–8 mm.
    const n=f==='W'?1:-1
    slab(Math.min(x,x+.022*n),Math.max(x,x+.022*n),y-w,y+w,.135,cab?1.89:1.605,course)
   }else if(f==='S'){
    // The two mounts sit on stone tower faces. Keep their stems
    // clear of the nearest grid mullion at 40+1.5k.
    const fixed=40+1.5*Math.round((x-40)/1.5)
    slab(x-w,x+w,y,39.975,.025,2.574,bronze)
    beam(x,39.972,fixed,39.972,1.59,1.64,.048,bronze)
   }else{
    // Extend only the two side posts to the paving. Keep the whole display clear.
    slab(x-.21,x+.21,7.023,7.364,.004,.60,dark)
    slab(x-.203,x+.203,7.315,7.364,.596,1.60,dark)
   }
   if(cab)F.cab(x,y,h0,f)
   else F.ext(x,y,h0,f)
   if(f!=='N' && x>50 && x<60)block(x-.116,x,y-w,y+w,'마당 벽 소방함')
  }
  // Existing detector and the two low route signs follow the outside jambs.
  slab(25.705,25.915,7.32,7.49,3.32,3.375,dark)
  F.alarm(25.81,7.425,h0+3.32)
  for(const [x,y,f,dir=1] of [[20.04,22,'E',-1],[20.04,31,'E'],[59.78,22,'W'],[59.78,40,'W'],[59.78,51.6,'W',-1],
      [25.81,7.369,'N'],[54.19,7.369,'N',-1]].map(([x,y,...q])=>[COURT26.wallX(x,y),y,...q])){/* 화살표 = 가까운 마당 문(y 17·34·54) 쪽 */
   if(f==='N')slab(x-.19,x+.19,y-.023,y-.004,.175,.345,dark)
   else if(f==='W')slab(x+.007,COURT26.wallX(60,y),y-.19,y+.19,.255,.385,dark)
   else slab(COURT26.wallX(20,y),x-.007,y-.19,y+.19,.255,.385,dark)
   F.guide(x,y,h0+(f==='N'?.261:.32),f,dir)
  }
  // Each downlight has a wall bracket. No suspended devices in the open yard.
  for(const [x,y] of ROOF4.emergency){
   const side=x<40?20:60
   slab(Math.min(x-.09,side),Math.max(x+.09,side),y-.1,y+.1,2.9,2.955,bronze)
   F.em(x,y,h0+2.9)
  }
  metrics.fire={extinguishers:mounts195.filter(v=>v[1]==='ABC').length,hydrants:mounts195.filter(v=>v[1]==='cab').length,exitSigns:p.ports.length,emergencyLights:ROOF4.emergency.length,sprinklers:0}
 }
 // Four 128 px greyscale cells in one linear atlas. The otherwise unused
 // alpha plane stores a branching leaf silhouette for opaque cut-outs.
 function roofAtlas256(){
  const d=new Uint8Array(256*256*4)
  function noise(N){
   const a=Array.from({length:N*N},()=>rand()-.5)
   return (x,y)=>{
    let u=x*N/128,v=y*N/128,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j
    s*=s*(3-2*s);t*=t*(3-2*t)
    const at=(p,q)=>a[(p%N)+N*(q%N)]
    return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t
   }
  }
  const fine=noise(16),broad=noise(4)
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   let i=4*(x+256*y),u=x%128,v=y%128,f=fine(u,v),b=broad(u,v),v1=128
   if(x<128&&y>=128)v1+=33*f+27*b+13*(rand()-.5)
   else if(x<128)v1+=27*f+14*b+13*sin(1.8*v+9*b+f)+8*(rand()-.5)-(v%32<2?61:0)
   else if(y<128)v1+=24*f+17*b-(u%16<2?81:0)
   else {
    const q=u/16,t=v/16,k=Math.abs(t%Math.sqrt(3)-.866025)
    const r=Math.abs(q%3-1.5),l=Math.min(r,1.5-r),h=r>.75?k:.866025-k
    if(h>.79||.866025*l+.5*h>.79)v1=167
    else v1+=17*b+7*f
   }
   d[i]=d[i+1]=d[i+2]=v1
  }
  for(let i=0;i<172;i++){
   const f=rand()*TAU,r=sqrt(rand())*105*(.91+.085*sin(f*7)+.06*cos(f*11))
   const x=128+r*cos(f),y=128+r*sin(f)
   for(let k=0;k<8;k++){
    const a=rand()*TAU,sc=1.65+rand()*3.32,u=x+24*(rand()-.5),v=y+27*(rand()-.5)
    for(let yy=Math.max(1,Math.floor(v-sc));yy<Math.min(255,v+sc);yy++)for(let xx=Math.max(1,Math.floor(u-sc));xx<Math.min(255,u+sc);xx++){
     const l=(xx-u)*cos(a)+(yy-v)*sin(a),q=(xx-u)*sin(a)-(yy-v)*cos(a)
     if(l*l+3.8*q*q<sc*sc)d[4*(xx+yy*256)+3]=255
    }
   }
  }
  // The unused green channel contains the contact field for the full yard.
  // Bake from actual bag and planter positions, never from a camera image.
  for(let i=1;i<d.length;i+=4)d[i]=255
  for(const [x,y,w,h,k] of shadows){
   const xx=6.4*(x-20),yy=4.5*y,a=w*6.4,b=h*4.5
   for(let u=Math.max(0,Math.floor(xx-a));u<=Math.min(255,xx+a);u++){
    for(let v=Math.max(0,Math.floor(yy-b));v<=Math.min(255,yy+b);v++){
     const r=Math.max(0,1-((u+.5-xx)/a)**2-((v+.5-yy)/b)**2)
     d[4*(u+256*v)+1]*=1-k*r*r
    }
   }
  }
  const m=new T.DataTexture(d,256,256,T.RGBAFormat)
  m.name='roofAtlas256';m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter
  m.magFilter=T.LinearFilter;m.anisotropy=2;m.needsUpdate=true;return m
 }
 const night={value:0},show={value:0}
 function finish(){
  if(!opts.exterior&&C.floor12>=4&&C.floor12<=7)for(const l of [far,shared,near]){ // 새 벽선 밖(복도)으로 나온 바닥·배수로 끝을 자름
   const r=COURT26.trimIds([[pos,3],[color,3],[props,4],[uv,2]],l,C.floor12,window.JYP_DATA.levels[C.floor12-1]-.4);l.length=0;for(const i of r)l.push(i)}
  const geo=new T.BufferGeometry()
  for(const [name,a,n] of [['position',pos,3],['color',color,3],['finishYard',props,4],['uv',uv,2]]){
   geo.setAttribute(name,new T.Float32BufferAttribute(a,n))
  }
  geo.setIndex(far.concat(shared,near));geo.computeVertexNormals();geo.computeBoundingSphere()
  geo.userData.court26=true // 위에서 이미 벽선에 맞춰 잘랐음. COURT26.trim이 다시 자르면 꼭짓점 차례가 바뀌어 treeRanges(나무·화단·의자 번호)가 어긋남 → 층 보기에서 느티나무 잎이 잘려 앙상했음(12/25)
  const atlas=roofAtlas256(),material=new T.MeshStandardMaterial({
   vertexColors:true,side:T.DoubleSide,roughness:.82,metalness:0,envMapIntensity:.3,map:atlas
  })
  material.name='노을 언덕 · 석재 / 목재 / 잔디 / 청동'
  material.customProgramCacheKey=()=> 'roof13-pbr-2'
  material.onBeforeCompile=shader=>{
   shader.uniforms.yardNight=night;shader.uniforms.yardShow=show;shader.uniforms.yardCut26=globalThis.yardCut26||(globalThis.yardCut26={value:0});shader.uniforms.yardDim26=globalThis.yardDim26||(globalThis.yardDim26={value:0})
   const v='varying vec3 planYard;\nvarying vec4 finishY;\n'
   shader.vertexShader=v+'attribute vec4 finishYard;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nplanYard=vec3(position.x,-position.z,position.y-17.);finishY=finishYard;')
   shader.fragmentShader=v+'uniform float yardNight;\nuniform float yardShow;\nuniform float yardCut26;\nuniform float yardDim26;\n'+shader.fragmentShader
    .replace('#include <map_fragment>','')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=finishY.x;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=finishY.y;')
    .replace('#include <color_fragment>',yardSurface)
    .replace('#include <output_fragment>','outgoingLight=(totalDiffuse+totalSpecular*(.76+.24*finishY.z))*mix(vec3(1.),vec3(.33,.36,.44),yardNight)+totalEmissiveRadiance;\n#include <output_fragment>')
  }
  globalThis.CourtRain38?.greenery(geo);
  const mesh=new T.Mesh(geo,material);mesh.name='4F · 노을 언덕';mesh.receiveShadow=true
  mesh.userData.roof13={treeRanges,bedRanges,seatRanges,rims26}
  C.add(mesh,true)
  // 12/27 장부 40: 4층 남쪽 무대 윗면(#7B5238 한 장)이 무늬 없는 갈색 띠로 보였음 → 판자 줄(폭 4 cm, 1.2 m 간격)과 이음 한 줄.
  //  큰 묶음('4F · 노을 언덕')은 13~17층 넓게 보기 표(wide28.js)가 꼭짓점 수를 외우고 있어 그대로 두고, 줄만 작은 묶음 하나로 따로(이름이 '4F · 노을 언덕'으로 시작해 층마다 자르고 끄는 규칙을 같이 따름). 13층부터는 안 만듦
  if(!(C.floor12>=13)){
   const P=[],z=h0+.6+.006,quad=(x,r,y,t)=>P.push(x,z,-y,r,z,-y,r,z,-t,x,z,-y,r,z,-t,x,z,-t)
   for(let k=1;k<17;k++){const x=30+1.2*k;quad(x-.02,x+.02,6,x<48.36?9.54:9.05)}
   quad(30,50,7.5,7.54)
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3))
   const lines=new T.Mesh(g,C.mtl('#5A3B28'));lines.name='4F · 노을 언덕 · 무대 판자 줄';C.add(lines,true)
  }
  metrics.nearTriangles=(shared.length+near.length)/3;metrics.farTriangles=(shared.length+far.length)/3
  const yardRanges39=[far.length,shared.length,near.length]
  if(globalThis.ANS_MEMORY39)pos.length=color.length=props.length=uv.length=far.length=shared.length=near.length=0
  C.yardLight=(k=0,s=0,span=64)=>{
   night.value=k;show.value=s
   const fine=true // 멀리서도 같은 정원(광수 12/24)
   const [f,s0,n]=yardRanges39
   geo.setDrawRange(fine?f:0,s0+(fine?n:f))
  }
  C.yardLight()
  return mesh
 }
 const yardSurface=`
  #include <color_fragment>
  float ch=floor(finishY.w+.5);
  vec2 pY=planYard.xy;
  float hY=planYard.z;
  float dimY=1.-.5*yardShow;
  vec3 honeyY=vec3(1.,.5841,.2542);
  vec2 treeY=vec2(abs(pY.x-40.)-16.75,pY.y-(19.4+clamp(floor((pY.y-19.4)/3.+.5),0.,4.)*3.));
  float trunkY=length(treeY);
  vec2 coordY=pY*.5;
  vec2 tileY=vec2(0.,.5);
  if(ch==2.||ch==3.||ch==11.){
   coordY=(ch==2.?pY:pY.yx)/vec2(1.13,.56);
   tileY.y=0.;
  }else if(ch==8.||ch==13.)coordY=vec2(pY.x+pY.y,hY)*.5;
  vec2 atlasY=tileY+vec2(.0078125)+fract(coordY)*.484375;
  float grainY=texture2D(map,atlasY).r*2.;
  float kY=yardNight*(1.-.7*yardShow); vec2 dd193=fwidth(pY);
  if(ch==1.||ch==6.)diffuseColor.rgb*=1.-.3*yardDim26; // 층을 자른 화면(4층부터 — 12/27 광수: 4·5·6층 보기만 돌바닥이 하얗게 날아가 7층 보기와 색이 달랐음): 데크와 같은 .7
  if(ch>=1.&&ch<=6.&&hY<1.21){
   float contactY=texture2D(map,(pY-vec2(20.,0.))*vec2(6.4,4.5)/256.).g;
   diffuseColor.rgb*=.13+.87*contactY;
  }
  if(ch==9.){
   float maskY=texture2D(map,vUv).a;
   if(maskY<.315)discard;
   float leafY=texture2D(map,fract(vUv*vec2(2.,3.)+.26)).b;
   diffuseColor.rgb*=(.53+.52*maskY)*(.42+1.12*leafY);
   diffuseColor.rgb*=mix(vec3(.64,.77,.67),vec3(1.32,1.09,.75),smoothstep(4.,6.6,hY));
   float uplightY=(1.-smoothstep(3.6,6.4,hY))*step(2.6,hY);
   totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.058,.049,.022)+kY*uplightY*vec3(.86,.46,.17));
  }else if(ch<0.){
   float ampY=.24;
   if(ch==-1.)ampY=.225;
   if(ch==-2.)ampY=.26*dimY;
   if(ch==-3.)ampY=mix(.15,.05,yardShow);
   if(ch==-4.)ampY=.4*(1.-.7*yardShow);
   if(ch==-5.)ampY=.29;
   totalEmissiveRadiance+=diffuseColor.rgb*(.035+yardNight*ampY);
  }else if(ch==4.){
   float closeY=mod(pY.y-15.,5.);
   float grassY=texture2D(map,vec2(.01,.51)+fract(pY*2.)*.477).r;
   vec3 darkGrassY=vec3(.642,.683,.669);
   vec3 fairGrassY=vec3(1.502,1.336,1.523);
   float turfY=.42+1.27*(grainY-1.)+2.14*(grassY-.5)+.057*sin(3.8*pY.x+sin(pY.y*4.2));
   diffuseColor.rgb*=mix(darkGrassY,fairGrassY,clamp(turfY,.04,.96));
   diffuseColor.rgb*=.76+.24*smoothstep(0.,.4,5.-closeY);
    float edgeY=abs(pY.x-40.)-.75;
   totalEmissiveRadiance+=honeyY*yardNight*(.016*exp(-8.*edgeY)+.012*dimY*exp(-8.*(5.-closeY)));
  }else if(ch==2.||ch==3.||ch==11.){
   float alongY=coordY.x;
   float transverseY=coordY.y*4.;
   float gapY=min(fract(transverseY),1.-fract(transverseY));
   float aaY=min(.26,fwidth(transverseY));
   float jointY=smoothstep(0.,.046+aaY,gapY);
   diffuseColor.rgb*=mix(grainY*.84+.16,.95,smoothstep(.17,.58,aaY));
   diffuseColor.rgb*=mix(.76+.24*jointY,1.,smoothstep(.04,.22,aaY));
   if(ch==11.)diffuseColor.rgb*=.88+.12*mix(smoothstep(.01,.066,fract(pY.y*10.)),.962,smoothstep(.004,.035,dd193.y));
  }else if(ch==1.||ch==6.||ch==8.){
   vec2 tY=pY/vec2(1.2,.6);
   if(ch==6.)tY=pY/1.2;
   if(ch==8.)tY=vec2(pY.x+pY.y,hY)/vec2(1.5,.75);
   if(ch!=6.)tY.x+=.5*mod(floor(tY.y),2.);
   vec2 ddY=min(fract(tY),1.-fract(tY));
   vec2 epsY=max(.003*vec2(1.),fwidth(tY));
   vec2 jointY=1.-smoothstep(vec2(0.),.006+epsY,ddY);
   float jY=max(jointY.x,jointY.y);
   float sampleY=texture2D(map,vec2(.01,.51)+fract(floor(tY)*.2181)*.477).r;
   diffuseColor.rgb*=.98+.25*(grainY-1.)+.48*(sampleY-.5)-jY*(ch==6.?.14:.16);
    if(ch==6.){
     float laneY=abs(abs(abs(pY.x-40.)-13.)-2.445);
     float footY=step(14.,pY.y)*step(pY.y,37.4)*exp(-7.*laneY);
     totalEmissiveRadiance+=honeyY*yardNight*dimY*(.061+.12*footY);
    }
   if(ch==1.||ch==6.){
    float shadeY=1.-.21*exp(-.52*trunkY*trunkY);
    diffuseColor.rgb*=shadeY;
    totalEmissiveRadiance+=honeyY*kY*.051*exp(-1.35*trunkY);
   }
  }else if(ch==10.){
   diffuseColor.rgb*=.89+.14*grainY+.046*(1.-smoothstep(.009,.026,dd193.x))*sin(pY.x*120.);
  }else if(ch==12.){
   mat2 rotY=mat2(.707,-.707,.707,.707);
   vec2 k=fract(rotY*pY/.03);
   diffuseColor.rgb*=.7+.3*mix(step(.1,min(k.x,k.y)),.81,smoothstep(.002,.014,max(dd193.x,dd193.y)));
  }else if(ch==13.){
   float facingY=.54+.39*clamp(treeY.y*6.,-.9,1.);
   totalEmissiveRadiance+=honeyY*kY*facingY*.53*exp(-.6*max(0.,hY-.6));
  }
 `
 floors();bridges()
 const screen=outdoorScreen()
 podium();lawn();gardens();liftHead();safety()
 const structure=finish()
 C.yardViews={screen,structure,group,navBlocks:blocks,seats,plan:ROOF4,update:C.yardLight}
 return C.yardViews
}

;
// Rooftop cafés. Coordinates below are in metres, north = positive plan y.
// The shared shell and two alternative index ranges form one opaque draw per
// visible layer. Close views use turned furniture, distant views silhouettes.
function cafe12(C,opts={}){
 // Sightline 19.7.1 · rasterise the face once before any bevel or halo.
 // Original alpha bounds (including accents and the descenders) determine the ink height.
 const glyph1971=(()=>{
  const can=document.createElement('canvas');can.width=1280;can.height=192
  const raw=can.getContext('2d',{willReadFrequently:true}),measures=new Map()
  return function(g,k,label,x,y,w,h,W,H,height,bg,fg,halo=false,rotate=false){
   const face=/^[A-Z]/.test(label)?'bold 125px Georgia,serif':'600 125px Pretendard,"Malgun Gothic",sans-serif'
   raw.clearRect(0,0,1280,192);raw.textBaseline='alphabetic';raw.font=face;raw.fillStyle='#fff'
   raw.fillText(label,8,146,1256)
   let b=measures.get(label)
   if(!b){
    const px=raw.getImageData(0,0,1280,192).data
    let L=1280,U=192,R=-1,B=-1
    for(let j=0;j<192;j++)for(let i=0;i<1280;i++)if(px[(j*1280+i)*4+3]>=100){L=Math.min(L,i);R=Math.max(R,i);U=Math.min(U,j);B=Math.max(B,j)}
    if(L>R||U>B)throw Error('Ink '+label)
    b=[L,U,R-L+1,B-U+1];measures.set(label,b)
   }
   const [sx,sy,sw,sh]=b
   g.save();g.translate(x+w*.5,y+h*.5);if(rotate){g.rotate(-Math.PI*.5);[w,h]=[h,w];[W,H]=[H,W]}
   g.fillStyle=bg;g.fillRect(-w*.5,-h*.5,w,h)
   g.strokeStyle='#B69A70';g.lineWidth=2;g.strokeRect(-w*.5+4,-h*.5+4,w-8,h-8)
   const ph=Math.round(h*height/H),pw=Math.min(Math.floor(.925*w),Math.round(ph*sw/sh*w/h*H/W))
   raw.save();raw.globalCompositeOperation='source-in'
   let tone=raw.createLinearGradient(0,sy,0,sy+sh)
   tone.addColorStop(0,fg);tone.addColorStop(.62,fg==='#FFEDC4'?'#C8A464':fg);tone.addColorStop(1,fg)
   raw.fillStyle=tone;raw.fillRect(0,0,1280,192);raw.restore()
   if(halo){g.shadowColor='rgba(247,198,127,.58)';g.shadowBlur=4;g.shadowOffsetY=.85}
   g.drawImage(can,sx,sy,sw,sh,Math.round(-pw*.5),Math.round(-ph*.5),pw,ph)
   g.restore()
   const rise=ph*H/h,qa=globalThis.__Measured1971||(globalThis.__Measured1971={})
   qa[label+'/'+k]=[height,rise,sw,sh,pw,ph,rotate?H:W,rotate?W:H]
   if(Math.abs(rise-height)>.0021)throw Error('실측 글자 높이 '+label+' '+rise)
  }
 })()

 const T=C.THREE, exterior=!!opts.exterior, top=exterior?7:Number(opts.floor)||4
 const {sin,cos,PI,abs}=Math, TAU=PI*2, half=PI/2
 const bronze='#8C6A43',trim='#6E5A45',stone='#D8CBB6',base='#DCD3C4',teak='#8A6A4C'
 const clay='#B8613E',oak='#C9A577',olive='#7D8B45',cream='#EFE4D2',rattan='#D2B07A'
 const forest='#2F4A3A',nut='#4A3020',moss='#3E5A3A',ivory='#EDE3CF',brass='#B89B6A'
 const pink='#E8C4C0',rose='#D99AA0',pist='#B9CFA6',white='#F4EFEA',gold='#C2A06B'
 const plum='#4A2A3C',cedar='#2A2422',coal='#2E2B29',copper='#B26B3F',black='#1E1C1B',hide='#8A4B2A'
 const OAK26='#B58A5A',books26=[] // 5층 밝은 참나무
 const amber='#FFB46B',honey='#FFC98A',milk='#FFD6A5',leaf='#4F7A3A'
 const names=['마당 라운지','책 정원','디저트 바','노을 바'], accents=[clay,forest,rose,plum]
 const data=C.cafeMetrics={}, seats=C.cafeSeats=[], blocks=C.cafeBlocks=[], views=C.cafeViews={}
 const levels=[],colorMap=new Map(),light={value:0},show={value:0}

 // R19.5-08. Three substrates at each level, and both faces of the four
 // wayfinding blades. One common atlas, one matte shell and two glyph passes.
 function barName197(o){o.userData.live11=true;o.userData.wallSign197=true;o.userData.signYaw197=0;return o}
 const entryRows=[],entryState={night:0,span:30}
 function entrySign(C,{x,y,z,face,floor,name,sub,color,w,room=false,dir='',hanger=0}) {
  const a=typeof face==='number'?face:face11[face]
  const H=room?.12:dir?.365:.44
  entryRows.push({x,y,z,a,floor,name,sub,color,w,H,dir,room,hanger})
  C.tally(dir?'directionFaces195':room?'roomPlates195':'entryPlates195')
 }
 C.entrySign195=entrySign
 function finishEntries(){
  if(!entryRows.length)return
  const p=[],k=[],n=[],q=[],uv=[],ink=document.createElement('canvas'),bloom=document.createElement('canvas')
  ink.width=bloom.width=1024;ink.height=bloom.height=896
  const text=ink.getContext('2d'),mask=bloom.getContext('2d'),unit=new T.BoxGeometry(),indices=unit.index.array
  function paint(g,s,x,y,k,height,col,width,align='center'){
   g.save();g.font=k+' 100px Pretendard,"Malgun Gothic",sans-serif';g.textAlign=align
   let m=g.measureText(s),A=m.actualBoundingBoxAscent||79,D=m.actualBoundingBoxDescent||4
   const sy=height/(A+D),sx=Math.min(sy,width/m.width)
   g.translate(x,y);g.scale(sx,sy);g.fillStyle=col;g.fillText(s,0,(A-D)/2);g.restore()
  }
  const layers=new Map();let row=4
  for(const o of entryRows){
   const {x,y,z,a,floor,name,sub,color,w,H,dir,room}=o,u=cos(a),v=sin(a),halfW=w/2
   const base='#2B2D30',iv='#F4F1EA',champ='#A88B5E',sq=dir?.33:.44,dk=floor===6?base:iv
   const bar=dir?0:w*.044
   // Coordinates are measured from the visible face, with positive d toward the viewer.
   const put=(P,l,b,d)=>P.push(x+u*l+v*d,z+b,-y-v*l+u*d)
   function solid(l,b,d,W,Y,D,col){
    const c=linear11(col),r=unit.attributes.position,h=unit.attributes.normal
    for(let i of indices){
     put(p,l+r.getX(i)*W,b+r.getY(i)*Y,d+r.getZ(i)*D)
     k.push(c.r,c.g,c.b)
     n.push(u*h.getX(i)+v*h.getZ(i),h.getY(i),-v*h.getX(i)+u*h.getZ(i))
    }
   }
   if(!dir){
    solid(0,0,room?-.009:-.025,w,H,room?.018:.05,base)
    if(!room&&floor===4&&o.w===3.2){
     // The open bridge on 4F shares the vestibule's inner door. Its
     // outer sign needs an independent transom even in cutaway mode.
     solid(0,.01,-.162,3.14,.52,.232,'#D8CBB6')
     solid(0,-.311,-.162,3.18,.122,.183,'#6E5A45')
     for(const side of [-1,1])solid(side*1.541,-1.647,-.162,.078,2.578,.159,'#6E5A45')
    }
   }else if(o.hanger){
    solid(0,0,-.043,w,H,.086,base)
    for(const side of [-1,1])solid(side*.48,H/2+o.hanger/2,-.043,.016,o.hanger,.016,'#8C6A43')
   }
   if(!room){
    solid(-halfW+sq/2,0,.003,sq,sq,.006,color)
    for(const t of [-1,1])solid(0,t*(H/2-.006),.006,w,.012,.009,champ)
    if(!dir)solid(bar,0,.003,.008,.22,.006,'#B89B6A')
   }
   const id=room?'room':dir||String(w)
   if(!layers.has(id)){
    const W=room?192:dir?570:1024,Y=room?58:dir?142:140
    layers.set(id,{Y,W,row})
    text.save();text.translate(0,row+Y/2);text.scale(W/w,Y/H)
    if(room)paint(text,name,.20,0,600,.054,'#C9AE7C',.34)
    else {
     paint(text,floor+'F',sq/2,0,700,dir?.13:.20,dk,sq-.054)
     if(dir){
      paint(text,name+'  '+dir,.40,-.053,600,.102,'#C9AE7C',.828,'left')
      paint(text,sub,.40,.077,500,.056,'rgba(244,241,234,.85)',.819,'left')
     }else{
      paint(text,name,(sq+halfW+bar)/2,0,600,.16,'#C9AE7C',halfW+bar-sq-.15)
      paint(text,sub,(w+halfW+bar)/2,0,500,.08,'rgba(244,241,234,.85)',halfW-bar-.15)
     }
    }
    text.restore();row+=Y+12
   }
   const {W,Y,row:r}=layers.get(id)
   for(const [a,b]of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
    put(q,(a-.5)*w,(b-.5)*H,.015);uv.push(a*W/1024,1-(r+(1-b)*Y)/896)
   }
  }
  unit.dispose()
  mask.globalAlpha=.95;mask.filter='blur(3.8px)';mask.drawImage(ink,0,0)
  mask.filter='none';mask.globalCompositeOperation='source-in';mask.fillStyle='#FFE6C7';mask.fillRect(0,0,1024,896)
  const geom=new T.BufferGeometry(),letters=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(k,3))
  letters.setAttribute('position',new T.Float32BufferAttribute(q,3))
  letters.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  C.layer('roof')
  const shell=C.add(new T.Mesh(geom,new T.MeshStandardMaterial({roughness:.7,metalness:0,vertexColors:true})),true)
  shell.name='입구와 층 안내 · 차콜과 샴페인'
  const make=(canvas,name,order)=>{
   const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
   const mat=new T.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false,toneMapped:false})
   mat.addEventListener('dispose',()=>tex.dispose())
   const m=C.add(new T.Mesh(letters,mat),true);m.renderOrder=order;m.name=name
   return m
  }
  const halo=make(bloom,'입구 글자 뒤 간접광',6),glyph=make(ink,'입구 안내 · 층별 맞춤 활자',7)
  C.entries195=entryRows
  // Keep the halo and shell together when lowering the wall. Their internal range fade remains independent.
  if(!exterior)C.layer('slice')
  const cafeFront197=C.add(new T.Group(),true)
  cafeFront197.name='테라스 · 출입구와 유도판'
  cafeFront197.userData.wallSign197=true;cafeFront197.add(shell,halo,glyph)
  entryState.update=()=>{
   const H=C.viewHeight195||document.querySelector('canvas')?.clientHeight||window.innerHeight||720
   halo.visible=glyph.visible=H*.16>=entryState.span*1.2 // 0.16 m 글자가 한 점이 될 때까지
   halo.material.opacity=.25+.30*entryState.night
  }
  entryState.update()
 }

 C.finishEntry195=()=>C.pending.push(Promise.all([500,600,700].map(weight=>document.fonts.load(weight+' 64px Pretendard','4F마당라운지영화관지붕정원책디저트바노을').catch(()=>[]))).then(finishEntries))
 if(exterior)C.finishEntry195()
 let focused=false
 // The garden is also present in the background of high-floor slices.
 // Cull its exterior nameplates as a set when a 30 cm letter is < 5 px on an 800 px display.
 const farFascias1971=[]
 C.cafeLight=(night=0,screen=0,span=18,eye)=>{
  for(const plate of farFascias1971)plate.visible=true
  for(const fn of books26)fn(night)
  light.value=night;show.value=screen;entryState.night=night;entryState.span=span;entryState.update?.()
  focused=!!globalThis.CourtRain38?.enabled()||span<11&&!exterior
  for(const level of levels)level.select(focused,eye,span)
 }
 // One local light and contact map. The off-screen lower levels only need
 // their window silhouettes and gardens. Lamp output never adds real lights.
 const contact=document.createElement('canvas');contact.width=contact.height=512
 const ctx=contact.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#ff0000';ctx.fillRect(0,0,512,512)
 ctx.setTransform(512/44,0,0,-16,-18*512/44,67*16)
 const ao=new T.CanvasTexture(contact);ao.anisotropy=2
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.7})
 material.addEventListener('dispose',()=>ao.dispose())
 material.customProgramCacheKey=()=> 'terrace12-pbr'
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{nightCafe:light,filmCafe:show,contactCafe:{value:ao}})
  s.vertexShader='attribute vec4 finish12; varying vec4 mat12; varying vec3 plan12;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nmat12=finish12; plan12=vec3(position.x,-position.z,position.y);')
  s.fragmentShader=[
   'varying vec4 mat12; varying vec3 plan12; uniform float nightCafe,filmCafe; uniform sampler2D contactCafe;',
   'float noise12(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}',
   'float edge12(float d,float w,float pixel){return 1.-smoothstep(w,w+pixel,d);}',
   s.fragmentShader].join('\n')
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mat12.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=mat12.y;')
   .replace('#include <color_fragment>',[
    '#include <color_fragment>',
    'float cell=mat12.z, lamp=mat12.w, floor12=floor((plan12.z-16.94)/4.5);',
    'float ceiling12=mod(plan12.z-16.94,4.5);',
    'float facade12=(abs(plan12.x-40.)>10.44&&abs(floor12-2.)<.1)?40.:40.+4.*floor12;bool out12=plan12.y<facade12-.01;',
    'float shade12=1.;float warm12=0.; vec2 p12=plan12.xy;',
    'float pix=max(.001,length(fwidth(plan12)));',
    'vec2 uv12=vec2(dot(plan12.xy,vec2(1.)),plan12.z);',
    'if(cell>0.5 && cell<5.5){',
    ' vec2 stamp=texture2D(contactCafe,(p12-vec2(18.,35.))/vec2(44.,32.)).rg;',
    ' if(abs(floor12-'+(top-4).toFixed(1)+')<.1){shade12=mix(1.,stamp.r,.8);warm12=stamp.g;}',
    '}',
    'if(pix<.10 && cell>.5){',
    ' float fine=1.-smoothstep(.035,.10,pix); vec3 paint12=diffuseColor.rgb;',
    ' if(cell<1.5){', // Flat top hexagons, 120 mm sides
    '  vec2 g=vec2(.36,.207846),a=mod(p12,g)-g*.5,b=mod(p12+g*.5,g)-g*.5;',
    '  vec2 d=dot(a,a)<dot(b,b)?a:b;float seed=noise12(floor((p12-d)*50.+.5));d=abs(d);',
    '  float dist=.103923-max(dot(d,vec2(.8660254,.5)),d.y);',
    '  paint12=mix(vec3(0.485150,0.262251,0.147027) /*#B98C6B*/,vec3(0.630757,0.401978,0.258183) /*#D0AA8B*/,seed);paint12=mix(paint12,vec3(0.814847,0.715694,0.577580) /*#E9DCC8*/,edge12(dist,.003,max(.0001,pix*.23))*.72);',
    ' }else if(cell<2.5 || abs(cell-8.)<.3 || abs(cell-11.)<.3){',
    '  float pitch=cell>7.5?.14:.22;vec2 uv=vec2(p12.x,(cell>10.5?plan12.z:p12.y));',
    '  float plank=floor(uv.y/pitch);vec2 coord=vec2((uv.x+plank*.81)/2.1,uv.y/pitch);',
    '  vec2 seam=abs(fract(coord+.5)-.5)*vec2(2.1,pitch);',
    '  paint12*=.91+.18*noise12(floor(coord))+.055*(1.-smoothstep(.003,.009,pix))*sin(uv.y*382.+3.*sin(uv.x*3.+plank));',
    '  if(cell<2.5 || abs(cell-8.)<.25){bool deck198=cell>7.5;paint12=mix(paint12,deck198?vec3(0.155926,0.084376,0.039546) /*#6E5238*/:vec3(0.061246,0.033105,0.013702) /*#46331F*/,.13*noise12(floor(uv*vec2(7.,179.))));paint12=mix(paint12,deck198?vec3(0.042311,0.025187,0.014444) /*#3A2C20*/:vec3(0.027321,0.015209,0.007499) /*#2E2115*/,edge12(min(seam.x,seam.y),deck198?.004:.002,pix*.35));}',
    ' }else if(cell<3.5){',
    '  float n=noise12(floor(p12*20.));float r=length(fract(p12*20.)-.5);',
    '  paint12=mix(paint12,n<.38?vec3(0.485150,0.623960,0.381326) /*#B9CFA6*/:n<.73?vec3(0.693872,0.323143,0.351533) /*#D99AA0*/:vec3(0.904661,0.863157,0.822786) /*#F4EFEA*/,step(r,.03+.09*fract(n*6.7))*(1.-smoothstep(.005,.022,pix)));',
    ' }else if(cell<4.5){',
    '  vec2 seam=abs(fract(p12/vec2(1.2,.6)+.5)-.5)*vec2(1.2,.6);',
    '  paint12=mix(paint12,vec3(0.018500,0.016807,0.015209) /*#252321*/,step(.92,noise12(floor(p12*540.)))*(1.-smoothstep(.001,.003,pix)));paint12=mix(paint12,vec3(0.012983,0.011612,0.010960) /*#1E1C1B*/,edge12(min(seam.x,seam.y),.002,pix*.25));',
    ' }else if(abs(cell-5.)<.25 && abs(p12.y-54.)<=1.501 && abs(p12.x-40.)>17.48){',
    '  float a=noise12(floor(p12*31.));float d=length(fract(p12*31.)-.5);paint12=mix(paint12,a>.5?vec3(0.539479,0.467784,0.361307) /*#C2B6A2*/:vec3(0.854993,0.806952,0.723055) /*#EEE8DD*/,step(d,.047+.108*fract(a*3.7))*(1.-smoothstep(.003,.009,pix)));',
    ' }else if(abs(cell-6.)<.3){',
    '  float u=uv12.x/.12;paint12=mix(paint12,vec3(0.042311,0.031896,0.027321) /*#3A322E*/,.25*noise12(floor(uv12*vec2(85.,9.))));paint12=mix(paint12,vec3(0.006995,0.005605,0.005182) /*#141110*/,edge12(abs(fract(u)-.5),.02,.065));',
    ' }else if(abs(cell-7.)<.3){',
    '  bool plaster=paint12.r>paint12.g;float flute=fract(uv12.x/(plaster?.6:.06));paint12=mix(paint12,plaster?vec3(0.672443,0.428690,0.407240) /*#D6AFAB*/:vec3(0.366253,0.496933,0.274677) /*#A3BB8F*/,.5-.5*cos(flute*6.283));if(plaster&&ceiling12<.97)paint12=mix(vec3(0.904661,0.863157,0.822786) /*#F4EFEA*/,vec3(0.760525,0.701102,0.644480) /*#E2DAD2*/,.15+.15*sin(uv12.x*18.+sin(uv12.y*22.)));',
    ' }else if(abs(cell-9.)<.3){',
    '  vec2 uv=uv12*10.;vec2 d=abs(fract(uv+.5)-.5);paint12=mix(vec3(0.158961,0.201556,0.043735) /*#6F7C3B*/,vec3(0.262251,0.323143,0.084376) /*#8C9A52*/,noise12(floor(uv)));',
    '  paint12=mix(paint12,vec3(.82,.715,.58),.6*edge12(min(d.x,d.y),.015,.02));',
    ' }else if(abs(cell-10.)<.3){',
    '  vec2 uv=uv12*48.;paint12*=.82+(1.-smoothstep(.004,.011,pix))*(.16*cos(uv.x*6.28+sin(uv.y*3.14))+.18*cos(uv.y*6.28));',
    ' }else if(cell>14.5){',
    '  float n=.5+.5*sin(dot(uv12,vec2(9.4,4.7))+1.25*sin(uv12.x*14.+uv12.y*11.));',
    '  if(cell<15.5)paint12=mix(paint12,vec3(0.155926,0.138432,0.122139) /*#6E6862*/,smoothstep(.974,1.,n)*.69);',
    '  else if(cell<16.5)paint12=mix(paint12,vec3(0.035601,0.015996,0.004777) /*#35220F*/,.22*(.5+.5*sin(uv12.x*152.+n*5.)));',
    '  else if(cell<17.5)paint12=mix(paint12,mix(vec3(0.768151,0.665387,0.520996) /*#E3D5BF*/,vec3(0.921582,0.854993,0.745404) /*#F6EEE0*/,n),.30);',
    '  else if(cell<18.5)paint12=mix(paint12,vec3(0.018500,0.045186,0.028426) /*#253C2F*/,.22*n);',
    '  else{vec2 brick=uv12/vec2(1.5,.75);brick.x+=.5*mod(floor(brick.y),2.);vec2 edge=abs(fract(brick+.5)-.5)*vec2(1.5,.75);paint12=mix(vec3(0.814847,0.768151,0.672443) /*#E9E3D6*/,vec3(0.686685,0.597202,0.456411) /*#D8CBB4*/,edge12(min(edge.x,edge.y),.002,pix*.3));}',
    ' }else if(abs(cell-12.)<.3){',
    '  float n=noise12(floor(p12*9.));paint12=mix(paint12,vec3(.33,.10,.075),step(.958,n)*.68);paint12*=.86+.3*n;',
    ' }',
    ' float grit=noise12(floor(uv12*169.+p12*73.));diffuseColor.rgb=mix(diffuseColor.rgb,paint12*(1.+.08*(grit-.5)*(1.-smoothstep(.001,.005,pix))),fine);',
    '}'].join('\n'))
   .replace('#include <output_fragment>',[
    'float lv12=floor12<.5?1.:floor12<1.5?.95:floor12<2.5?.90:.75-.2*filmCafe;',
    'vec3 tint12=floor12>2.5?vec3(1.,.51,.29):vec3(1.,.83,.63);',
    'float base12=out12?.68:lv12;',
    'vec3 lay12=mix(vec3(1.),tint12*base12,nightCafe);',
    'float sky12=out12?0.:.10;float low12=mix(.76,1.,smoothstep(.0,.35,ceiling12));',
    'outgoingLight=(outgoingLight+diffuseColor.rgb*sky12)*lay12*low12*shade12;',
    'outgoingLight+=diffuseColor.rgb*tint12*(.24+.68*nightCafe)*warm12*shade12;',
    'if(!out12){',
    ' float depth12=plan12.y-facade12;',
    ' float pane12=abs(fract((plan12.x-40.+.46*depth12+.38*ceiling12)/1.5)-.5);',
    ' float light12=(1.-smoothstep(2.5,7.,depth12+.92*ceiling12))*smoothstep(.024,.094,pane12);',
    ' float sun12=light12*(1.-nightCafe);',
    ' float cove12=smoothstep(3.0,3.6,ceiling12);',
    ' float wall12=smoothstep(.0,.85,min(57.47-plan12.x,plan12.x-22.54));',
    // Protect highlights on the porcelain and tile. Window light falls away
    // towards the service wall, with occlusion along the high coves.
    ' float bounce12=mix(.48,.83,1.-smoothstep(.3,7.8,depth12));',
    ' outgoingLight*=mix(.75,1.0,wall12)*mix(1.,.73,cove12)*mix(bounce12,1.,nightCafe);',
    ' outgoingLight+=(.39*sun12+.085*cove12)*diffuseColor.rgb*vec3(1.,.89,.69);',
    ' if(floor12>2.5){float back12=1.-smoothstep(.05,1.2,abs(plan12.y-56.24));',
    ' outgoingLight+=back12*vec3(.16,.068,.018)*smoothstep(.65,2.5,ceiling12);}',
    '}',
    'outgoingLight+=diffuseColor.rgb*metalnessFactor*(.44+.22*nightCafe);',
    'if(abs(cell-13.)<.3)outgoingLight=mix(outgoingLight,vec3(1.,.675,.377),.35*nightCafe);',
    'if(lamp>.1){float dim=lamp>2.5?1.-.8*filmCafe:lamp>1.5?1.-.5*filmCafe:1.;',
    'outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.81+nightCafe*1.05)*dim,.91);}',
    'if(!out12&&lamp<.1){float lum12=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);',
    ' outgoingLight/=1.+.78*max(0.,lum12-.63);}',
    '#include <output_fragment>'].join('\n'))
 }
 const buffers={}
 function getBuffer(layer){
  if(!buffers[layer])buffers[layer]={p:[],k:[],s:[],i:[[],[],[]]}
  return buffers[layer]
 }
 let buf=getBuffer('roof'),mode=1,ox=0,oy=0,cs=1,sn=0,h=0,active=false,randState=1
 const rnd=()=>((randState=Math.imul(1664525,randState)+1013904223>>>0)/4294967296)
 const metal=new Set([gold,brass,bronze,trim,copper,black])
 const lacquer=new Set([white,'#FAF7F2','#3A3633'])
 const soft=new Set([rose,pist,moss,clay,rattan,olive,ivory,cream,leaf])
 const col=c=>{
  let a=colorMap.get(c)
  if(!a){a=linear11(c).toArray();colorMap.set(c,a)}
  return a
 }
 function at(x,y,a,fn){
  const u=ox,v=oy,c=cs,s=sn
  ox=x;oy=y;cs=cos(a);sn=sin(a)
  fn()
  ox=u;oy=v;cs=c;sn=s
 }
 // level of detail 0 wide, 1 shared, 2 close
 function detail(m,fn){
  const old=mode
  if(!active&&globalThis.CourtRain38?.enabled()){if(m===2)fn();return}
  if(old!==1&&m!==old||!active&&m===2)return
  mode=active?m:1;fn();mode=old
 }
 function face(pts,c,kind=0,lit=0,tone=1){
  const a=buf.p.length/3,idx=buf.i[mode],k=col(c)
  const isMetal=metal.has(c),r=kind===13?.05:kind===14?.5:kind===8||c===stone?.8:c==='#F4EFE4'?.85:c===base?.45:c==='#F4F1EA'?.4:isMetal?c===brass||c===gold?.35:.4:kind===9?.3:kind===3?.35:kind===6?.95:kind===1?.8:kind===2?.75:kind===4?.85:kind===10?.85:lacquer.has(c)?.2:soft.has(c)?.9:c===hide?.55:.64
  const m=kind===14?.3:isMetal?c===black?.8:.85:0
  for(let i=0;i<pts.length;i++){
   const [x,y,z]=pts[i]
   buf.p.push(ox+x*cs-y*sn,z+h,-oy-x*sn-y*cs)
   const sky=kind===13?col('#A9BFC2'):k,t=kind===13?Math.min(1,z/3.6):0
   buf.k.push((k[0]*(1-t)+sky[0]*t)*tone,(k[1]*(1-t)+sky[1]*t)*tone,(k[2]*(1-t)+sky[2]*t)*tone)
   // Different surface finishes stay in the same interleaved mesh.
   const fin=kind||(c==='#3A3633'?15:c===nut||c===OAK26?16:c===forest?18:0)
   buf.s.push(fin===19?.8:fin===16||c===pist&&kind===7?.5:fin===18?.55:r,m,fin,lit)
   if(i>1)idx.push(a,a+i-1,a+i)
  }
 }
 function flat(x,y,z,w,d,c,k=0,l=0){
  const a=x-w/2,b=y-d/2
  face([[a,b,z],[a+w,b,z],[a+w,b+d,z],[a,b+d,z]],c,k,l)
 }
 function panel(x,y,z,w,d,Z,c,k=0,l=0){
  face([[x-w/2,y-d/2,z],[x+w/2,y+d/2,z],[x+w/2,y+d/2,z+Z],[x-w/2,y-d/2,z+Z]],c,k,l)
 }
 function box(x,y,z,w,d,Z,c,k=0,l=0){
  const X=x-w/2,Y=y-d/2
  flat(x,y,z+Z,w,d,c,k,l);flat(x,y,z,w,d,c,k,l)
  panel(x,Y,z,w,0,Z,c,k,l);panel(x,Y+d,z,-w,0,Z,c,k,l)
  panel(X+w,y,z,0,d,Z,c,k,l);panel(X,y,z,0,-d,Z,c,k,l)
 }
 function line(x,y,z,X,Y,Z,r,c,l=0){
  const u=X-x,v=Y-y,q=Z-z,len=Math.hypot(u,v)||1
  let a=abs(q)>.02&&Math.hypot(u,v)<.02?r:-v*r/len,b=a===r&&abs(q)>.02&&Math.hypot(u,v)<.02?0:u*r/len
  face([[x-a,y-b,z],[x+a,y+b,z],[X+a,Y+b,Z],[X-a,Y-b,Z]],c,0,l)
  const v0=abs(q)>Math.hypot(u,v)?r:0,t=v0?0:r
  face([[x,y-v0,z-t],[x,y+v0,z+t],[X,Y+v0,Z+t],[X,Y-v0,Z-t]],c,0,l)
 }
 function ring(x,y,z,r,n,ry=r){
  const a=[]
  for(let i=0;i<n;i++)a.push([x+r*cos(i*TAU/n),y+ry*sin(i*TAU/n),z])
  return a
 }
 function turned(x,y,z,r,H,c,n=10,rt=r,l=0,k=0){
  let a=ring(x,y,z,r,n),b=ring(x,y,z+H,rt,n)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   face([a[i],a[j],b[j],b[i]],c,k,l)
  }
  face(b,c,k,l);if(z>.08)face(a,c,k,l)
 }
 function orb(x,y,z,r,c,l=0,n=8){
  const a=ring(x,y,z,r,n)
  for(const d of [-1,1]){
   const b=ring(x,y,z+r*d*.72,r*.705,n)
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    face([a[i],a[j],b[j],b[i]],c,0,l);face([b[i],b[j],[x,y,z+r*d]],c,0,l)
   }
  }
 }
 function stain(x,y,r,lamp=false){
  if(!active||mode===0)return
  const a=ox+x*cs-y*sn,b=oy+x*sn+y*cs
  const grad=ctx.createRadialGradient(a,b,0,a,b,r)
  grad.addColorStop(0,lamp?'rgba(0,255,0,.92)':'rgba(0,0,0,.73)')
  grad.addColorStop(.48,lamp?'rgba(0,255,0,.33)':'rgba(0,0,0,.38)')
  grad.addColorStop(1,'rgba(0,0,0,0)')
  ctx.globalCompositeOperation=lamp?'lighter':'source-over';ctx.fillStyle=grad;ctx.fillRect(a-r,b-r,r*2,r*2)
 }
 const yardGlass27=[]
 C.layer('roof')
 for(let f=4;f<=top;f++){
  const i=f-4,front=40+i*4,start=f===4?37.4:40,inside=f===top||exterior
  const accent=accents[i],name=names[i],floorColor=['#C39A7A','#B99368','#EBD3CF','#A9805A'][i]
  const wall=[cream,ivory,pink,'#E2CBB2'][i],shade=[milk,honey,milk,amber][i]
  const report=data[f]={level:17+i*4.5,front,indoor:0,outdoor:0,tables:0,seats:[],name}
  active=!exterior&&f===top
  randState=2404+f;h=report.level
  const portals=f===4?[[40,4.8]]:f===6?[[40,1.8]]:[[26,1.8],[40,1.8],[54,1.8]]
  const bays=[[22.5,29.55,f===6?40:front],[33.95,46.05,front],[50.45,57.5,f===6?40:front]]
  const sage='#7E9270'
  const dp=report.display198={entries:[],bays,portals,panes:[],lights:[],menus:[],showcases:[],counters:[],tables:[],shelves:[]}
  const eastWest=(left,right,fn)=>{for(const x of [left,right])fn(x)}
  const entryBand=(a,b)=>blocks.push([f,a,b])
  const addSeat=(x,y,a,z,type,out)=>{
   const v={floor:f,x,y,h:h+z,heading:a+half,type,outdoor:!!out}
   report[out?'outdoor':'indoor']++;report.seats.push(v);seats.push(v)
  }
  function routeFurniture(kind,draw,args){
   const [px,py]=args,G=window.ANS_Bridge1971
   if(!G.ends(f).some(z=>Math.abs(z.x-px)<6&&Math.abs(z.y-py)<6))return draw(...args)
   const b=buf,start=b.p.length,K=b.i.map(t=>t.length),N=seats.length,Q=report.tables
   draw(...args)
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
   for(let j=start;j<b.p.length;j+=3){const z=b.p[j+1]-h;if(z<.032||z>2.25)continue
    const x=b.p[j],y=-b.p[j+2];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   if(x1>x0&&y1>y0&&!G.allow(f,'cafe.'+kind,(x1+x0)/2,(y1+y0)/2,x1-x0,y1-y0)){
    b.p.length=b.k.length=start;b.s.length=start/3*4;b.i.forEach((t,i)=>t.length=K[i])
    while(seats.length>N){const v=seats.pop();report.seats.pop();report[v.outdoor?'outdoor':'indoor']--}report.tables=Q
   }
  }
  function plant(...args){return routeFurniture('plant',draw_plant,args)}
  function draw_plant(x,y,z,r,H,c=olive,tree=false){

   stain(x,y,r*1.75)
   const pot=f===4?clay:f===5?trim:f===6?white:copper
   turned(x,y,z,r*.69,H*.28,pot,8,r)
   if(tree)line(x,y,z+H*.24,x+.04,y,z+H*.79,.034,'#5B4A3C')
   // 배율·층에 상관없이 늘 이 한 모양(12/25: 세로 11 m를 넘으면 마름모 잎 세 장짜리로 바뀌어 줄기가 끊겨 보였음)
   {
    turned(x,y,z+H*.25,r*1.04,H*.042,pot,12)
    face(ring(x,y,z+H*.293,r*.91,12),'#4A3A2C')
    for(let j=0;j<(tree?18:9);j++){
     const a=j*2.399,d=r*(tree?1.52:f===7?.43:1.1)*(.25+.8*rnd()),u=x+d*cos(a),v=y+d*sin(a)
     const t=z+H*(.62+.35*rnd())
     line(x,y,z+H*(tree?.56:.28),u,v,t,tree?.014:.006,tree?'#5B4A3C':c)
     for(let j=0;j<(tree?18:4);j++){
      let b=j*2.4+a,w=r*(tree?.72:f===7?.224:.65)*(.5+.6*rnd()),q=tree?w*.37:w*.49
      let X=u+w*cos(b),Y=v+w*sin(b),Z=t+H*(rnd()-.5)*.27
      face([[u,v,t],[X-q*sin(b),Y+q*cos(b),Z],[X+w*cos(b),Y+w*sin(b),Z+q],[X+q*sin(b),Y-q*cos(b),Z]],j%3===0?(f===5?'#5E8A3E':'#9EA77A'):c,0,0,.66+.46*rnd())
     }
    }
   }
  }
  function pendant(x,y,z=2.26){
   dp.lights.push([x,y,z]);const r=[.175,.125,.15,.15][i],rim=[rattan,brass,gold,copper][i]
   line(x,y,z+.15,x,y,3.6,.011,trim)
   detail(0,()=>{
    const c=f===6?'#FAF7F2':rim
    for(let a of [0,half])face([[x-r*cos(a),y-r*sin(a),z],[x+r*cos(a),y+r*sin(a),z],[x+r*.65*cos(a),y+r*.65*sin(a),z+r*1.13],[x-r*.65*cos(a),y-r*.65*sin(a),z+r*1.13]],c,0,f===6?1:0)
    face(ring(x,y,z-.005,r,6),shade,0,1)
   })
   detail(2,()=>{
    turned(x,y,3.54,.068,.05,rim,8)
    if(f===6){
     orb(x,y,z+.13,r,'#FAF7F2',1,12)
     turned(x,y,z+.295,.041,.055,gold,8)
    }else if(f===7){
     turned(x,y,z,r,.31,copper,12)
     turned(x,y,z-.009,r*.92,.01,amber,12,r*.92,1)
    }else{
     turned(x,y,z,r,r*.78,rim,12,r*.84,0,f===4?10:0)
     turned(x,y,z+r*.78,r*.84,r*.31,rim,12,r*.27,0,f===4?10:0)
     turned(x,y,z-.006,r*.91,.005,shade,12,r*.91,1)
     if(f===4)for(let j=0;j<12;j++){
      const a=j*TAU/12
      line(x+r*cos(a),y+r*sin(a),z,x+r*.86*cos(a),y+r*.86*sin(a),z+.23,.006,'#A88650')
     }
    }
   })
   stain(x,y,1.52,true)
  }
  function tableLamp(x,y,z,reading=false){
   const r=reading?.115:.072
   detail(0,()=>panel(x,y,z,.14,0,.24,shade,0,1))
   detail(2,()=>{
    if(f===6){orb(x,y,z+.134,.104,'#FAF7F2',1);turned(x,y,z,r,.044,gold,8);return}
    const frame=f===5?brass:copper
    turned(x,y,z,r*1.25,.024,frame,10)
    if(reading){
     line(x,y,z,x,y,z+.38,.019,brass)
     turned(x,y,z+.32,.174,.13,'#2F5A3E',10,.115)
     turned(x,y,z+.314,.15,.007,honey,10,.15,1)
    }else{
     turned(x,y,z+.025,r*.77,.174,shade,8,r*.77,1)
     turned(x,y,z+.202,r*1.19,.047,frame,8,r*.37)
     if(f===5)for(let t of [-1,1])line(x+t*r*.88,y,z,x+t*r*.88,y,z+.215,.009,brass)
    }
   })
   stain(x,y,.89,true)
  }
  function stool(...args){return routeFurniture('stool',draw_stool,args)}
  function draw_stool(x,y,a,out=false){
   addSeat(x,y,a,.76,'bar',out)
   const seat=[olive,'#4F7A5C',rose,'#9A5F3C'][i],legs=f===6?gold:f===7?black:f===5?OAK26:nut
   stain(x,y,.49)
   at(x,y,a,()=>{
    detail(0,()=>{face(ring(0,0,.76,.226,6),seat);panel(0,0,0,.1,0,.72,legs);panel(0,-.18,.72,.39,0,.21,seat)})
    detail(2,()=>{
     turned(0,0,.69,.23,.07,seat,10,.224)
     for(let q of [-1,1])for(let r of [-1,1])line(q*.19,r*.19,0,q*.118,r*.118,.7,.022,legs)
     panel(0,-.197,.724,.38,0,.24,seat)
     for(let n=0;n<8;n++){
      const a=n*PI/4
      line(.219*cos(a),.219*sin(a),.245,.219*cos(a+PI/4),.219*sin(a+PI/4),.245,.014,f===7?copper:f===6?gold:brass)
     }
    })
   })
  }
  function chair(...args){const b=buf,i=b.p.length/3;routeFurniture('chair',draw_chair,args);if(args[3]&&globalThis.CourtRain38?.enabled())(b.chairs38??=[]).push([f,i,b.p.length/3,...args.slice(0,3)])}
  function draw_chair(x,y,a,out=false,wing=false){
   const low=f===7,seat=wing?.43:low?.38:.45,d=wing?.36:low?.32:.246
   const body=wing?'#55785A':[out?'#B8955E':rattan,out?moss:'#A87C4E',out?white:rose,hide][i]
   const cushion=wing?'#6F9270':[out?body:olive,out?moss:'#5F8765',rose,hide][i]
   const leg=[out?'#957443':'#C49A6C',out?moss:'#A87C4E',gold,black][i]
   const back=wing?1.06:[.76,.95,.86,.785][i]
   addSeat(x,y,a,seat,wing?'wing':['rattan','windsor','shell','lounge'][i],out)
   stain(x,y,d*1.75)
   at(x,y,a,()=>{
    detail(0,()=>{
     if(!wing&&f!==6){
      // a24 L: 멀리(바깥에서) 보는 의자도 진짜 의자 — 방석판 + 다리 4개 + 기운 등받이 기둥 2 + 등판 띠 2(옆 막힌 판 없음, 종이 상자처럼 안 보이게)
      const r=low?.03:.019,lean=low?.14:.07,top=back
      flat(0,0,seat,d*2,d*1.9,cushion);panel(0,d*.95,seat-.045,d*2,0,.045,cushion)
      for(const q of [-1,1])for(const v of [-1,1])line(q*d*.86,v*d*.84,0,q*d*.8,v*d*.78,seat-.045,r,leg)
      for(const q of [-1,1])line(q*d*.86,-d*.9,seat-.045,q*d*.88,-d*.9-lean,top,r*1.1,body)
      panel(0,-d*.9-lean*.92,top-.17,d*1.86,0,.15,body)
      if(top-seat>.3)panel(0,-d*.9-lean*.5,seat+(top-seat)*.42,d*1.8,0,.06,body)
      if(low)for(const q of [-1,1])line(q*d*1.02,d*.6,seat+.17,q*d*1.02,-d*.9,seat+.2,.024,body)
      return
     }
     flat(0,0,seat,d*2,d*1.93,cushion)
     for(const t of [-1,1])panel(t*d*.72,0,.012,.049,0,seat-.012,leg)
     if(f===5&&!wing){
      for(let j of [-1,1])panel(j*.146,-d,seat,.15,0,back-seat,body)
     }else if(f===6){
      for(let j=0;j<5;j++){
       const b=j*PI/5
       face([[0,-d*.6,seat],[-.34*cos(b),-d,seat+.4*sin(b)],[-.34*cos(b+PI/5),-d,seat+.4*sin(b+PI/5)]],j%2&&!out?'#C3848A':body)
      }
     }else{
      face([[-d,-d,seat],[d,-d,seat],[d,-d-(low?.14:0),back],[-d,-d-(low?.14:0),back]],body)
      if(!low)for(let j of [-1,1])face([[j*d,-d,seat],[j*d,.082,seat],[j*d,.082,seat+.157],[j*d,-d,back]],body)
     }
    })
    detail(2,()=>{
     if(low||wing)box(0,0,seat-.138,d*2,d*1.82,.138,cushion)
     else turned(0,0,seat-.078,d,.078,cushion,10,d*1.03)
     for(let q of [-1,1]){
      for(let v of [-1,1])line(q*d*.75,v*d*.78,.02,q*d*.55,v*d*.52,seat-.065,wing?.039:.023,leg)
      if(low)line(q*d*.75,-d*.78,.02,q*d*.75,d*.78,.02,.022,black)
     }
     if(wing){
      box(0,-.31,.3,.7,.16,.76,moss)
      for(let q of [-1,1]){
       box(q*.34,-.041,.27,.12,.58,.32,moss)
       box(q*.302,-.235,.55,.108,.27,.47,moss)
      }
     }else if(f===4){
      const rim=t=>[.282*cos(t),.048-.288*sin(t),.62+.142*sin(t)]
      for(let j=0;j<8;j++){
       let b=PI*j/8,p=rim(b),q=rim(b+PI/8)
       face([[p[0]*.87,p[1]*.91,.407],[q[0]*.87,q[1]*.91,.407],q,p],body,10)
       line(...p,...q,.017,body)
      }
     }else if(f===5){
      const bow=t=>[.247*cos(t),-.19-.074*sin(t),.706+.244*sin(t)]
      for(let j=0;j<10;j++)line(...bow(j*PI/10),...bow((j+1)*PI/10),.022,body)
      for(let j=-3;j<=3;j++)line(.05*j,-.15,.435,...bow(Math.acos(.244*j)),.012,body)
      for(let q of [-1,1]){
       line(.177*q,-.127,.405,.247*q,-.19,.71,.021,body)
       line(-.16,q*.148,.213,.16,q*.148,.213,.015,body)
      }
     }else if(f===6){
      const scallop=t=>[.342*cos(t),-.038-.256*sin(t),.612+.25*sin(t)]
      for(let j=0;j<7;j++){
       const a=PI*j/7,b=PI*(j+1)/7,p=scallop(a),q=scallop(b),m=scallop((a+b)*.5)
       m[2]+=.025;m[1]-=.016
       const l=[p[0]*.7,p[1]*.88,.42],r=[q[0]*.7,q[1]*.88,.42]
       face([l,r,q,m,p],body,0,0,j%2?.925:1.06)
       line(...p,...l,.007,out?white:'#C3848A')
      }
     }else{
      face([[-.35,-.26,.33],[.35,-.26,.33],[.35,-.425,.784],[-.35,-.425,.784]],hide)
      line(-.35,-.424,.784,.35,-.424,.784,.022,'#9E5C38')
      for(let q of [-1,1])line(.342*q,-.256,.34,.342*q,-.425,.78,.018,hide)
     }
    })
   })
  }
  function table(...args){return routeFurniture('table',draw_table,args)}
  function draw_table(x,y,r,z=.745,square=false,out=false,side=false){
   const c=[out?teak:oak,out?brass:OAK26,out?'#ECE6DD':white,out?'#6E5A48':'#9A6E48'][i]
   const leg=[out?teak:oak,out?brass:trim,gold,black][i]
   dp.tables.push([x,y,2*r,2*r]);report.tables++;stain(x,y,r*1.84)
   detail(0,()=>{
    if(square)flat(x,y,z,r*2,r*2,c)
    else face(ring(x,y,z,r,6),c)
    panel(x,y,0,.085,0,z,leg)
   })
   detail(2,()=>{
    if(square)box(x,y,z-.05,r*2,r*2,.05,c,8)
    else turned(x,y,z-.048,r*.985,.048,c,14,r,0,f<6?8:0)
    turned(x,y,.04,.047,z-.09,leg,6)
    if(f===4){
     box(x,y,.021,.56,.066,.058,leg);box(x,y,.019,.067,.56,.059,leg)
    }else turned(x,y,.012,r*.63,.038,leg,10,r*.51)
    if(!out&&!side&&rnd()<.82){
     const dx=x+r*.52,u=y+.018
     if(window.TABLE_FOOD){   // 손님이 없을 때는 잔도 없음(광수 12/23)
      turned(dx,u,z,.084,.012,white,8)
      turned(dx,u,z+.012,.045,.078,white,8,.054)
      face(ring(dx,u,z+.091,.045,8),nut)
     }
     if(f===5)box(x-.13,y+.05,z,.168,.236,.031,ivory)
     if(f===4&&rnd()<.61){
      turned(x-.087,y,z,.05,.15,'#E6DCCB',7,.026)
      for(let j=-1;j<=1;j++)line(x-.087,y,z+.149,x-.087+j*.083,y+.046*j,z+.285,.014,olive)
     }
    }
   })
   if(out&&f>4||f===7&&!side)tableLamp(x,y,z)
  }
  // R19.5 A06. Straight 1.08 x .72 m four-tops. Across from one another,
  // not with the chair backs poking diagonally into the approach lanes.
  function four(x,y){
   dp.tables.push([x,y,1.08,.72])
   const c=[oak,'#C39A68',white][i],leg=[oak,'#8C6A43',gold][i]
   report.tables++;stain(x,y,.82)
   detail(0,()=>{
    flat(x,y,.742,1.08,.72,c)
    for(const u of [-.364,.364])panel(x+u,y,.023,.052,0,.68,leg)
   })
   detail(2,()=>{
    box(x,y,.692,1.08,.72,.05,c,f<6?8:0)
    for(const u of [-.386,.386])for(const v of [-.244,.244])box(x+u,y+v,.021,.052,.052,.673,leg)
    if(window.TABLE_FOOD)for(const u of [-.297,.297]){
     turned(x+u,y+.142,.743,.076,.011,white,8)
     turned(x+u,y+.142,.754,.04,.074,white,8,.049)
     face(ring(x+u,y+.142,.829,.043,7),nut)
    }
    if(f===5)box(x-.136,y-.147,.742,.184,.228,.027,ivory)
   })
   for(const dx of (f===6?[-.352,.352]:[-.302,.302])){
    chair(x+dx,y-.599,0)
    chair(x+dx,y+.599,PI)
   }
  }
  function set(x,y,n=2,out=false,a=0){
   const r=n===4?.45:f===4?.35:.30,offset=n===4?.688:f===4?.547:f===7?.594:.511
   table(x,y,r,f===7?.48:.742,n===2&&f===4,out)
   for(let j=0;j<n;j++){
    const dir=a+j*TAU/n
    chair(x+cos(dir)*offset,y+sin(dir)*offset,dir+half,out)
   }

  }
  function couch(...args){return routeFurniture('couch',draw_couch,args)}
  function draw_couch(x,y,a,N,w,out=false){
   const color=out?'#9C8A76':clay
   at(x,y,a,()=>{
    box(0,0,.043,w,.565,.305,out?teak:clay)
    box(0,-.246,.295,w,.154,.465,color)
    for(let j=0;j<N;j++){
     const dx=w*((j+.5)/N-.5)
     stain(dx,0,.55)
     addSeat(x+cos(a)*dx,y+sin(a)*dx,a,.45,'sofa',out)
     detail(2,()=>{
      box(dx,.03,.349,w/N-.012,.476,.102,color)
      box(dx,-.166,.46,w/N-.02,.112,.272,color)
     })
    }
    detail(0,()=>flat(0,.04,.45,w,.47,color))
   })
  }
  function gardenBays(a,b,end){
   const w=b-a,x=(a+b)/2,d=end-40,y=40+d/2
   box(x,y,-.886,w,d,.887,stone)
   flat(x,y,.016,w,d,teak,8)
   box(x,40.404,.006,w,.808,.441,stone)
   flat(x,40.404,.45,w-.18,.65,'#4A3A2C')
   panel(x,39.996,.072,w-.04,0,.026,honey,0,2)
   const n=Math.ceil(w/1.5)
   for(let j=0;j<=n;j++)line(a+.04+j*(w-.08)/n,40.785,.41,a+.04+j*(w-.08)/n,40.785,1.1,.025,trim)
   for(const z of [.56,1.065])box(x,40.785,z,w,.051,.045,z>.6?bronze:trim)
   panel(x,40.758,1.037,w,0,.026,honey,0,2)
   if(a===22.5||b===57.5){
    const X=a===22.5?22.54:57.46
    for(let t=40.8;t<end;t+=1.45)line(X,t,0,X,t,1.12,.025,trim)
    for(const z of [.53,1.09])box(X,y+.4,z,.065,d-.8,.05,bronze)
   }
   const count=Math.ceil(w/.271)
   for(let j=0;j<count;j++){
    const X=a+(j+.5)*w/count,Y=40.14+rnd()*.47,H=.19+rnd()*.44,r=.12+.12*rnd()
    const L=.27+.78*Math.pow(rnd(),2),bend=.094*sin(j*1.23)
    face([[X-r,Y,.46],[X+r,Y,.46],[X+r*.54,Y+.071,.46+H],[X,Y,.37+H]],j%4?leaf:'#A7A266')
    face([[X-r,40.03,.61],[X+r,40.04,.56],[X+r*.64,39.94,.39],[X+bend,39.924,.55-L*.65],[X-r*.74,39.946,.32]],j%5?leaf:'#6E9A4E')
    for(let k=0;k<5;k++){
     const u=X+bend*k/5,z=.487-L*k/5,t=(k%2?1:-1)*(.125-.008*k)
     face([[u-t*.51,39.916,z+.089],[u+t,39.893,z+.071],[u+t*.6,39.889,z-.036],[u+t*.17,39.886,z-.16]],(k+j)%3?leaf:'#6E9A4E',0,0,.8+.058*k)
    }
    detail(2,()=>{for(let k=0;k<7;k++){
     const u=X+(rnd()-.5)*.36,v=Y+(rnd()-.5)*.26
     face([[u-.04,v,.43],[u+.05,v,.43],[u+.23*sin(k),v+.18*cos(k),.47+H*rnd()]],k%2?leaf:'#A7A266')
    }})
   }
   entryBand([a,b],[40,40.81])
  }
  function terrace(){
   if(f===4){
    flat(40,38.7,.024,35,2.6,teak,8)
    for(const dx of [4.35,6.65,10.14,13.18,16.16])for(const s of [-1,1])set(40+s*dx,38.54,2,true,half)
    for(const x of [52.2,57.4])box(x,40,0,.3,.3,3.6,sage,14)
    box(54,46,-.58,7.1,.46,.57,'#CFC2AA')
    const keep=buf
    if(active)buf=getBuffer('roofLid')
    box(40,38.8,2.88,35,2.4,.096,stone)
    // 12/27 광수 "초록 두 줄 바닥 없애 통일": 5·6·7층에서 내려다보면 차양 윗면(연두 sage)이 중정을 가로지르는 초록 띠로 보였음 → 건물 바깥 돌과 같은 베이지(돌바닥이 층 보기에서 0.7 로 그려지므로 그 0.7), 줄눈은 옅게
    box(40,38.8,2.976,35,2.4,.024,'#ACA499',14)
    box(40,37.608,2.88,35,.018,.12,'#ACA499',14)
    box(40,37.55,2.84,35,.1,.07,'#ACA499',14) // J24 차양 앞 끝 작은 홈통(배수설계 3-2)
    for(let j=-29;j<=29;j++)flat(40+j*.6,38.8,3.001,.02,2.4,'#A99E8B',14)
    for(const side of [-1,1])for(let j=0;j<6;j++)face(ring(40+side*(1.5+j*3),38.8,2.878,.06,10),milk,0,1)
    for(const y of [38.2,39.4]){
     const point=j=>[22.5+.5*j,y,2.875-.34*abs(sin(PI*j/10))]
     for(let j=0;j<=70;j++){
      const [x,v,z]=point(j)
      if(j)line(...point(j-1),x,v,z,.009,'#1A1A1A')
      detail(0,()=>panel(x,v,z-.094,.084,0,.086,amber,0,3))
      detail(2,()=>orb(x,v,z-.066,.049,amber,3,5))
     }
    }
    buf=keep
    // J24 차양 빗물 체인 2줄(배수설계 3-2: 양 끝 → 밑 TN 홈 쪽 자갈 받침): 멀리선 가는 줄, 가까이선 고리 하나하나 — 모양 같게
    for(const x of [23,57]){
     const y=37.55,top=2.84,bot=.09
     turned(x,y,top-.07,.035,.07,copper,10,.05) // 깔때기
     turned(x,y,.024,.2,.065,'#BDB6A9',14,.19) // 돌 받침
     face(ring(x,y,.09,.17,14),'#6B655C')
     for(let k=0;k<7;k++){const a=k*TAU/7;orb(x+.1*cos(a),y+.1*sin(a),.1,.022,'#8F887C',0,5)}
     // 고리 사슬(6 cm마다, 고리 방향 번갈아) — 멀리·가까이 같은 모양(바뀜 없음)
     const n=Math.floor((top-.07-bot)/.06)
     for(let k=0;k<n;k++){const z=bot+k*.06,pts=[[0,0],[.02,.035],[0,.07],[-.02,.035]]
      for(let j=0;j<4;j++){const p=pts[j],q=pts[(j+1)%4]
       if(k%2)line(x+p[0],y,z+p[1],x+q[0],y,z+q[1],.006,copper)
       else line(x,y+p[0],z+p[1],x,y+q[0],z+q[1],.006,copper)}}
     C.tally&&C.tally('rainChain24')
    }
    return
   }
   for(const bay of bays)if(bay[2]>40)gardenBays(...bay)
   if(f===7){
    for(const x of [24.1,28.0,36.5,43.5,52,55.9]){
     couch(x,42.5,0,2,1.94,true);couch(x,44.59,PI,2,1.94,true)
     table(x,43.55,.43,.424,true,true)
    }
    for(const x of [36.5,43.5])set(x,49.4,2,true)
   }else{
    // 12/27 장부 30: 6층만 바깥 줄이 0.5 m 안쪽(36.04·43.96)이라 등진 조개 의자 등 사이가 10 cm 였음 → 5층과 같은 자리(등 사이 0.6 m). 좌석 수 그대로, 마당 사람 자리표(garden6.js D[6].seats)도 같이 옮김
    const xs=[35.54,37.78,42.22,44.46]
    for(const x of xs)for(const y of f===5?[41.51,43.24]:[41.6,43.4,45.2,47.0]){
     if(x===xs[3]&&y===(f===5?43.24:47))continue // clear turning bay
     set(x,y,2,true)
    }
    if(f===5)for(const x of [24,28,52,56])for(const y of [41.51,43.24])set(x,y,2,true)
   }
  }
  function door(x,y,w,a,mall=false){
   const doorStart195=buf.p.length/3
   at(x,y,a,()=>{
    for(let j of [-1,1]){
     box(j*(w*.5+.041),0,.014,.078,.159,2.61,trim)
    }
    dp.entries.push([x,y,w,a])
    if(active)C.portal195('cafe-'+f+'-'+x+'-'+y,x,y,h,w,a,2.56,mall?(a===PI?.305:.305):.128)
    box(0,0,2.56,w+.18,.183,.126,trim)
    panel(0,-.092,2.567,w+.18,0,.018,honey,0,1)
    // 5F exterior and interior decks meet at y=44. A single load-bearing
    // saddle crosses that joint for both garden doors, under the brass sill.
    if(!mall)C.exit(x,y+.15,h+2.784,'N')
    flat(0,0,.035,w,.168,bronze)
    if(mall){
     box(0,.002,2.685,w+.17,.267,.914,stone)
     box(0,-.158,3.32,w+.19,.184,.253,'#6B6E72')
     panel(0,-.176,3.291,w+.09,0,.029,trim)
     // Portal plaques use entrySign only.
    }
   })
   ;(buf.door195??=[]).push([doorStart195,buf.p.length/3])
  }
  function wallFinish(x,y,a,w){
   at(x,y,a,()=>{
    panel(0,0,.025,w,0,3.57,wall,f===6?7:f===4?17:0)
    if(f===5){
     panel(0,-.014,.022,w,0,1.093,'#7C9A7E')
     for(let z of [.057,.21,.991,1.11])box(0,-.025,z,w,.059,.035,z<1?'#6B8A6E':'#8FAB8F')
     detail(2,()=>{for(let j=-w*.5+.073;j<w*.5;j+=.60)panel(j,-.03,.21,.04,0,.815,'#8FAB8F')})
    }
    if(f===6)panel(0,-.012,.023,w,0,.897,white)
    if(f>5)box(0,-.022,f===6?.91:1.09,w,.028,f===6?.032:.08,f===6?gold:copper)
   })
  }
  function shell(){
   // Each bay has its own front line. Only the centre is set back on 6F.
   const mullions=[22.55,...Array.from({length:23},(_,k)=>40+1.5*(k-11)),57.45]
   dp.mullions=mullions
   for(const [lo,hi,y] of bays){
    const w=hi-lo,x=(lo+hi)/2
    const cuts=portals.filter(([p])=>p>lo&&p<hi)
    // 4·6층 서쪽 = 화장실 뒤벽: 유리·초록 기둥을 걷고 옆 창고 벽과 같은 돌벽(cinema/service.js westStore198)
    const wall26=lo===22.5&&(f===4||f===6)
    // 카페 유리벽 (광수 12/25 "그린 게 아니고 입체적으로"): 이 층은 틀이 앞뒤로 8 cm 나오고, 맑은 유리가 그 사이로 들어감.
    // 유리는 칸마다 따로(안이 보임). 아래층·바깥 모습의 창은 옛 판 그대로(안을 안 그리니까).
    function sheet26(a,b,z,H){
     if(b-a<.05)return
     if(exterior){yardGlass27.push([a,b,y,h+z,H]);return} // 바깥 모습: 안(바닥·벽·가구)을 이미 그리므로 맑은 유리 한 장으로(민트색 판이라 안이 안 보였음, 12/25)
     if(!active){panel((a+b)/2,y,z,b-a,0,H,'#E9E4DA',13);return}
     const g26=C.box((a+b)/2,y,h+z,b-a,.02,H,C.glass('#F4FBF9',.11));g26.name='카페 유리벽 · 맑은 유리';g26.userData.wall18='S' // 벽 낮춰 보기에서 틀과 같이 낮아짐
     box((a+b)/2,y,z,b-a,.16,z<.5?.10:.06,GLASS26.frame,14)
     if(z<.5&&H>1.3){box((a+b)/2,y,1.0,b-a,.12,.055,GLASS26.frame,14);box((a+b)/2,y-.115,.0,b-a,.09,.13,stone);box((a+b)/2,y+.115,.0,b-a,.09,.13,stone)}
    }
    function pane(a,b){
     if(a>=b)return
     entryBand([a,b],[y-.046,y+.046])
     if(wall26)return
     dp.panes.push([a,b,y])
     // Split out the actual service opening. Glazing and frame do not run through it.
     if(f===4&&a>50){
      sheet26(a,51,.02,3.58)
      sheet26(51,54,.02,1.04)
      sheet26(51,54,2.17,1.43)
      sheet26(54,b,.02,3.58)
      for(const X of [51,54])box(X,y,1.06,.069,.18,1.13,GLASS26.frame,14)
      box(52.5,y,2.14,3.05,.16,.065,GLASS26.frame,14)
      box(52.5,y,1.02,3.12,.54,.061,oak,8)
     }else{
      sheet26(a,b,.02,3.58)
     }
    }
    let prev=lo
    for(const [cx,w] of cuts){pane(prev,cx-w/2);door(cx,y,w,0);prev=cx+w/2}
    pane(prev,hi)
    if(!wall26)for(const X of mullions)if(X>=lo&&X<=hi){
     const bottom=cuts.some(([p,d])=>abs(X-p)<d/2+.12)?2.69:f===4&&X>51&&X<54?2.17:.016
     box(X,y,bottom,active?.075:.065,active?.19:.142,3.6-bottom,GLASS26.frame,14)
    }
    if(!wall26){
     box(x,y,2.603,w,active?.18:.124,.078,GLASS26.frame,14)
     box(x,y,3.514,w,active?.19:.153,.086,GLASS26.frame,14)
    }
    const keep=buf
    if(active)buf=getBuffer('roofLid')
    box(x,y-.19,3.594,w,.415,.253,stone)
    panel(x,y-.398,3.613,w-.008,0,.026,honey,0,2)
    buf=keep
   }
   if(!inside)return
   const wing=bays[0][2],edge=62-2.5/6
   function plates(fn){
    fn(22.5,29.55,wing,55.5)
    fn(25.5,29.55,55.5,58.5)
    fn(33.95,46.05,front,58.5)
    fn(50.45,57.5,wing,58.5)
    fn(25.5,55,58.5,62)
    fn(55,57.5,58.5,edge)
   }
   const corner=[[55,edge],[57.5,edge],[55,62]],wedge=(z,c,k=0)=>face(corner.map(([x,y])=>[x,y,z]),c,k)
   plates((x,X,y,Y)=>{
    if(f>4)box((x+X)/2,(y+Y)/2,-.884,X-x,Y-y,.883,stone)
    flat((x+X)/2,(y+Y)/2,.02,X-x,Y-y,floorColor,f===7?2:i+1)
   })
   wedge(.02,floorColor,f===7?2:i+1)
   if(f>4){wedge(-.884,stone);panel(56.25,(62+edge)/2,-.884,-2.5,62-edge,.904,stone)}
   for(const side of [-1,1]){
    const X=40+18.75*side,x=40+20*side,a=-side*half
    if(f>4){
     box(X,54,-.30,2.5,3,.305,stone)
     flat(X,54,.018,2.5,3,base,5)
     for(const t of [-1,1]){
      const y=54+t*1.46
      box(X,y,.025,2.5,.07,1.1,'#F4F1EA')
      box(X,y,1.134,2.5,.095,.066,bronze)
      panel(X,y-t*.037,1.088,2.5,0,.038,honey,0,2)
      flat(X+t*1.232,54,.019,.02,3,bronze)
     }
     C.exit(x-side*.149,54,h+2.781,side>0?'W':'E')
    }
    door(x,54,3,a,true)
    door(40+side*17.5,54,3,-a,true)
    C.exit(40+side*17.34,54,h+2.79,side>0?'W':'E')
    box(40+side*17.455,(52.5+wing)/2,.01,.09,52.5-wing,3.59,'#F4EFE4')
    wallFinish(40+side*17.403,(52.5+wing)/2,a,52.5-wing)
   }
   box(57.455,(55.5+edge)/2,.01,.09,edge-55.5,3.59,'#E9E3D6',19)
   wallFinish(57.403,(55.5+edge)/2,-half,edge-55.5)
   for(const [a,b] of [[25.5,38.2],[41.8,55]])box((a+b)/2,61.97,0,b-a,.083,exterior?3.6:3.58,'#F4EFE4')   // 벽 뚜껑(3.6)과 같은 높이면 톱니처럼 비침
   at(56.25,(62+edge)/2-.035,-Math.atan(1/6),()=>box(0,0,0,Math.hypot(2.5,62-edge),.083,exterior?3.6:3.58,'#F4EFE4'))
   door(40,62,3.6,PI,true)
   C.exit(40,61.844,h+2.785,'S')
   // The perpendicular returns belong to the fixed service doors. Tag
   // their complete faces so lowering the glass cannot pull down one corner.
   const coreReturns198=buf.p.length/3
   // Preserve the paired 1.8 m clear openings on the service and lift faces.
   for(const [u,b] of [[front,44.04],[45.96,56.24],[58.16,58.5]]){
    const a=Math.max(u,front)
    if(b<=a)continue
    const w=b-a,y=(a+b)/2
    wallFinish(45.991,y,-half,w)
    if(f===5){
     panel(34.007,y,.02,0,w,3.58,'#7C9A7E')
     for(let z of [.15,1.12,3.42])panel(34.009,y,z,0,w,.035,brass)
    }else{
     wallFinish(34.007,y,half,w)
     if(f===4)panel(34.014,y,.024,0,w,2.376,olive,9)
    }
   }
   ;(buf.door195??=[]).push([coreReturns198,buf.p.length/3])
   // One face per approach. All three share a dimensionally measured glyph.
   if(!exterior)C.layer('slice')
   for(const [x,y,a] of [[19.819,54,-half],[60.181,54,half],[40,62.19,PI],[40,61.84,0]]){
    const room=y===61.84,W=room?1.2:1.78,H=room?.17:.4,z=h+(room?3.064:2.966)
    const g=C.add(new T.Group(),true)
    g.name='테라스 · '+name;g.userData.wallSign197=true;g.userData.signYaw197=a
    if(exterior)farFascias1971.push(g)
    g.add(C.box(x-.032*sin(a),y+.032*cos(a),z-H/2,W+.035,.061,H+.033,brass,a))
    g.add(C.label('terrace1971-'+(room?'room':'front')+f,x,y,z,W,H,a,(ctx,w,v)=>glyph1971(ctx,room?'room':'front',name,0,0,w,v,W,H,room?.09:.30,accent,'#F4F0E8',f===7)))
    C.tally(room?'roomPlates195':'entryPlates195')
   }
   if(!exterior)C.layer('roof')
   ceiling()
   function ceiling(){
    const keep=buf
    if(active)buf=getBuffer('roofLid')
    const c=['#F3EEE4','#2C4134','#F6EEE3',plum][i]
    plates((a,b,u,v)=>{
     const x=(a+b)/2,y=(u+v)/2,w=b-a,d=v-u
     flat(x,y,3.6,w,d,c)
     if(f===7)box(x,y,3.615,w,d,exterior?.052:.345,stone)
     if(f<=5){
      for(let j=-14;j<=14;j++){
       const X=40+j*(f===4?2.4:1.2)
       if(X<=a||X>=b)continue
       if(f===4)box(X,y,3.30,.15,d,.30,oak,8)
       else{box(X,y,3.483,.1,d,.117,'#26392E');flat(X,y,3.481,.022,d,brass)}
      }
      if(f===5)for(let t=u+.12;t<v;t+=1.2){
       box(x,t,3.479,w,.092,.119,'#26392E')
       flat(x,t,3.477,w,.021,brass)
      }
     }
     if(f===6&&d>4)for(const t of [u+.33,v-.33]){
      box(x,t,3.423,w,.6,.174,'#EADFCF')
      flat(x,t+.31,3.511,w,.038,milk,0,1)
      detail(2,()=>{for(let l=a+.32;l<b-.26;l+=.60)face(ring(l,t,3.419,.30,10),'#F6EEE3')})
     }
    })
    flat(40,58.75,3.597,5.2,.5,c)
    wedge(3.6,c)
    if(f===7){wedge(exterior?3.667:3.96,stone);/* 밖에서 볼 때 지붕 판(3.615+0.052)보다 0.29 m 높아 8층 바닥 위로 세모가 솟던 것(12/27) */box(24,58.7,3.615,3,6.4,exterior?.052:.345,stone)}
    buf=keep
   }
  }
  function counter(...args){return routeFurniture('counter',draw_counter,args)}
  function draw_counter(x,y,w,d,body,top,band,k=0){
   dp.counters.push([x,y,x+w,y+d]);const xx=x+w*.5,yy=y+d*.5
   entryBand([x,x+w],[y,y+d])
   box(xx,yy,.043,w-.062,d-.09,.922,body,k)
   box(xx,yy,.071,w-.035,d-.054,.075,band)
   box(xx,yy,.958,w,d,.062,top,top===oak?8:0)
   panel(xx,y+.023,.913,w-.05,0,.035,band)
   panel(xx,y+.022,.152,w-.05,0,.017,shade,0,1)
   if(w<d){
    panel(x+w-.023,yy,.913,0,d-.05,.035,band)
    panel(x+w-.02,yy,.152,0,d-.05,.017,shade,0,1)
    for(let Y=y+.47;Y<y+d;Y+=.9)stain(x+w,Y,.72)
   }else for(let X=x+.47;X<x+w;X+=.9)stain(X,y,.72)
  }
  function cupRack(x,y,z,w,color){
   box(x,y,z,w,.32,.041,color)
   detail(2,()=>{
    panel(x,y-.166,z-.006,w-.06,0,.014,shade,0,1)
    // Group the service pieces by use. Allow clear space beside each tray.
    for(let j=x-w*.5+.172;j<x+w*.5-.133;j+=.283+rnd()*.099){
     const height=.141+.096*rnd(),s=z+.043,t=rnd(),glaze=f===4?(rnd()<.49?'#E6DCCB':clay):(rnd()<.49?white:pist)
     if(t<.23){
      turned(j,y,s,.069,height*.64,glaze,9,.098)
      turned(j,y,s+height*.64,.098,height*.36,glaze,9,.041)
      turned(j,y,s+height,.042,.052,glaze,9)
     }else if(t<.46){
      for(let q=0;q<3;q++)turned(j,y,s+.038*q,.093,.034,white,9,.123)
     }else if(t<.72){
      turned(j,y,s,.076,height,nut,8)
      turned(j,y,s+height,.082,.023,color===oak?oak:gold,8)
      panel(j,y-.077,s+height*.31,.086,0,.056,ivory)
     }else{
      for(let q of [-1,1]){
       turned(j+q*.068,y,s,.043,.104,white,8,.056)
       face(ring(j+q*.068,y,s+.105,.043,8),'#CFC2A8')
       if(q===1)turned(j+q*.068,y,s+.106,.042,.085,white,8,.055)
      }
     }
    }
   })
  }
  function coffee(x,y,z){
   box(x,y,z,.752,.431,.125,black);box(x,y+.12,z+.125,.715,.146,.26,trim)
   box(x,y,z+.37,.789,.449,.146,bronze)
   for(let k of [-1,0,1]){
    const X=x+k*.216
    turned(X,y-.075,z+.124,.066,.107,white,7,.075)
    line(X,y-.075,z+.29,X,y-.075,z+.372,.035,black)
    panel(X,y-.225,z+.413,.118,0,.037,honey,0,1)
   }
  }
  // 12/24 눈검사 4층 6번: 7층 식당가 에스프레소 기계(espresso(0), 추출구 둘)와 그라인더, 4층 매장 계산대의 계산 화면·카드기를 같은 치수로 옮김(새 모양 아님)
  function espresso26(x,y,z){
   const w=.73,H=.47,col='#225A4D',tin='#C6D4D5',ink='#252528',iv='#FFF6DF',steel='#8E9DA1'
   box(x,y,z,w,.484,.052,ink);box(x,y+.113,z+.052,w*.93,.209,.017,tin)
   box(x,y-.118,z+.049,w,.238,H-.06,col)
   box(x,y+.001,z+H-.163,w,.467,.166,col)
   box(x,y+.233,z+H-.15,w*.934,.025,.112,tin)
   for(const n of [-1,1]){
    const u=x+n*.1325
    turned(u,y+.112,z+H-.212,.059,.055,tin,10)
    turned(u,y+.113,z+.074,.042,.085,iv,10,.045)
    detail(2,()=>{
     line(u,y+.14,z+H-.19,u+.067,y+.284,z+H-.199,.012,ink)
     face(ring(u,y+.113,z+.16,.038,10),'#613826')
     for(let j=-2;j<3;j++)line(u+j*.027,y+.245,z+H-.092,u+j*.027,y+.258,z+H-.092,.009,j?iv:'#C33F25')
    })
   }
   detail(2,()=>{
    for(let k=0;k<9;k++)box(x+w*(k-4)/10,y+.113,z+.07,w/21,.17,.005,steel)
    line(x-w*.386,y+.159,z+H-.168,x-w*.42,y+.249,z+.13,.009,'#F1F9F7')
    for(const a of [-1,1]){box(x,y+a*.1855,z+H,w,.009,.026,tin);box(x+a*(w-.009)*.5,y,z+H,.009,.362,.026,tin)}
    for(let j=0;j<3;j++)turned(x+(j-1)*.101,y,z+H,.039,.08,iv,9,.026)
   })
  }
  function grinder26(x,y,z){
   const col='#225A4D',ink='#252528',steel='#8E9DA1'
   box(x,y,z,.194,.302,.044,ink)
   turned(x,y-.041,z+.044,.094,.287,col,12,.086)
   turned(x,y-.041,z+.331,.052,.133,'#553729',12,.108)
   turned(x,y-.041,z+.464,.113,.022,ink,11)
   box(x,y+.079,z+.197,.106,.114,.072,steel)
   detail(2,()=>{turned(x,y+.109,z+.136,.026,.065,'#C6D4D5',8,.037);box(x,y+.089,z+.086,.094,.028,.015,steel)})
  }
  let dessertScreen42
  function till26(x,y,z){
   const ink='#2B2D30'
   box(x,y,z,.328,.23,.022,ink);box(x,y+.016,z+.022,.052,.06,.105,ink)
   box(x,y+.011,z+.123,.342,.037,.215,ink)
   panel(x,y-.009,z+.144,-.31,0,.178,'#588881',0,1)
   if(active&&f===6&&globalThis.Menu42)dessertScreen42={w:.31,h:.178,yaw:Math.atan2(sn,cs),
    xyz:[ox+x*cs-(y-.009)*sn,h+z+.233,-oy-x*sn-(y-.009)*cs]}
   panel(x,y+.031,z+.2185,.209,0,.027,brass)
   box(x+.262,y+.137,z,.132,.165,.063,'#333A3B')
   flat(x+.262,y+.108,z+.0634,.108,.071,'#83B5AC',0,1)
  }
  // ── 카페에서 메뉴를 실제로 만드는 시설 (광수 12/25). 필요한 것·메뉴별 표 = lab/gpt/in/카페_메뉴별_필요시설.md
  // 뒷벽(급수·배수가 지나는 창고 쪽 벽 x 34.02)에 붙인 조리대 한 줄. 칸 이름과 폭만 적으면 이어서 놓음. 앞 주문대와 사이 직원 길 0.9 m.
  const TIN26='#D5DDDD',STEEL26='#93A1A5',INK26='#2A2D30',PORC26='#F4F6F2'
  function clear26(x,y,z,w,d,H,o=.16){ // 맑은 유리·투명통
   if(!active)return
   C.box(ox+x*cs-y*sn,oy+x*sn+y*cs,h+z,w,d,H,C.glass('#F1FAF9',o),Math.atan2(sn,cs))
  }
  function tap26(x,y,z,c=STEEL26){ // 수전: 벽에서 앞으로 굽은 목
   turned(x,y,z,.026,.03,c,8);line(x,y,z,x,y,z+.27,.024,c);line(x,y,z+.27,x,y-.15,z+.27,.024,c);line(x,y-.15,z+.27,x,y-.15,z+.2,.022,c)
   line(x+.03,y,z+.06,x+.1,y-.02,z+.09,.016,c)
  }
  function works26(y0,D,items){
   const Z=.9,F=-D
   at(34.02,0,half,()=>{let u=y0
    for(const [k,w,opt]of items){
     const x=u+w/2,L=u,R=u+w,m=-D/2
     const body=c=>{box(x,m+.02,.1,w-.012,D-.05,Z-.14,c);box(x,m+.05,0,w-.03,D-.12,.1,INK26)}
     const top=(c=TIN26)=>box(x,m,Z-.04,w,D,.04,c)
     const doors=(n,c)=>{for(let j=0;j<n;j++){const X=L+w*(j+.5)/n;box(X,F+.036,.14,w/n-.03,.022,Z-.22,c);box(X+(j%2?-1:1)*(w/n/2-.055),F+.018,.5,.018,.02,.24,STEEL26)}}
     // 개수대: 상판을 구멍 둘레로만 깔고 속이 파인 통을 넣음
     const sink=holes=>{let a=L;const v0=F+.075,v1=-.13
      box(x,(F+v0)/2,Z-.04,w,v0-F,.04,TIN26);box(x,v1/2,Z-.04,w,-v1,.04,TIN26)
      for(const [q,r]of holes){box((a+q)/2,(v0+v1)/2,Z-.04,q-a,v1-v0,.04,TIN26);a=r
       flat((q+r)/2,(v0+v1)/2,Z-.2,r-q,v1-v0,STEEL26)
       panel(q,(v0+v1)/2,Z-.2,0,v1-v0,.2,'#B4C0C2');panel(r,(v0+v1)/2,Z-.2,0,v1-v0,.2,'#A6B3B6');panel((q+r)/2,v0,Z-.2,r-q,0,.2,'#9EABAE');panel((q+r)/2,v1,Z-.2,r-q,0,.2,'#BDC8CA')
       turned((q+r)/2,(v0+v1)/2,Z-.199,.028,.006,INK26,8);tap26((q+r)/2,-.07,Z)}
      box((a+R)/2,(v0+v1)/2,Z-.04,R-a,v1-v0,.04,TIN26)}
     box(x,-.012,Z,w,.024,.16,TIN26) // 물막이 등판
     if(k==='hand'){body(PORC26);doors(1,PORC26);sink([[L+.07,R-.07]])
      turned(L+.17,-.075,Z,.026,.11,'#7FC4D8',8,.022);turned(L+.17,-.075,Z+.11,.01,.04,PORC26,6);turned(L+.07,-.075,Z,.03,.12,'#7FB08A',8,.024);line(L+.07,-.075,Z+.12,L+.07,-.13,Z+.15,.012,INK26)
      box(R-.1,-.06,1.12,.16,.1,.12,PORC26);panel(R-.1,-.112,1.07,.1,0,.06,'#FFFFFF')
      C.text('손 씻는 곳',34.05,x,h+1.42,.4,.12,'E','#F4F2EE','#1F2A44')
     }else if(k==='sink2'){body(TIN26);doors(3,TIN26);sink(w>.8?[[L+.05,L+w*.32],[L+w*.36,L+w*.63]]:[[L+.05,R-.05]])
      if(w>.8){for(let j=0;j<6;j++)box(L+w*.7+j*w*.05,m,Z,.012,D-.2,.012,STEEL26)
       for(let j=0;j<4;j++)turned(L+w*.72+(j%2)*.12,m-.08+(j>1?.16:0),Z+.014,.038,.085,j%3?PORC26:'#C98A5E',9,.03)}
      turned(R-.07,-.09,Z,.034,.13,'#5BA3D0',8,.03);box(R-.07,-.1,Z+.13,.03,.07,.05,PORC26);for(let j=0;j<3;j++)box(R-.17,-.1,Z+j*.018,.13,.11,.016,['#F4F6F2','#8FC0A8','#F0D58A'][j]) // 소독 분무기 · 행주 세 장
     }else if(k==='wash'){body(TIN26);top();box(x,F+.03,.15,w-.05,.03,.5,'#C3CDCF');line(L+.09,F-.012,.6,R-.09,F-.012,.6,.016,STEEL26);box(x,F+.03,.69,w-.05,.03,.12,INK26)
      for(let j=0;j<3;j++)panel(L+.14+j*.07,F+.013,.735,.03,0,.03,j?'#E8C27A':'#69D39A',0,1)
      const n=w>.5?4:3;box(x,m,Z,w-.09,D-.16,.012,STEEL26) // 세척 바구니: 컵 엎어 둠
      for(let i=0;i<n;i++)for(let j=0;j<3;j++)turned(L+.1+(w-.2)*i/(n-1),F+.14+j*(D-.28)/2,Z+.014,.042,.09,(i+j)%3?PORC26:'#DDE9E8',9,.032)
      for(const s of [-1,1]){line(x-(w-.09)/2,m+s*(D-.16)/2,Z+.09,x+(w-.09)/2,m+s*(D-.16)/2,Z+.09,.01,'#4C7FA8');line(x+s*(w-.09)/2,m-(D-.16)/2,Z+.09,x+s*(w-.09)/2,m+(D-.16)/2,Z+.09,.01,'#4C7FA8')}
     }else if(k==='ice'){body(TIN26);for(let j=0;j<5;j++)box(x,F+.03,.17+j*.05,w-.12,.02,.022,INK26)
      box(x,-.08,Z-.04,w,.16,.04,TIN26);box(x,F+.03,Z-.04,w,.06,.04,TIN26);for(const s of [-1,1])box(x+s*(w/2-.02),m,Z-.04,.04,D,.04,TIN26)
      flat(x,m-.04,Z-.13,w-.06,D-.2,'#CFE6EE')
      const nx=Math.round((w-.1)/.075);for(let i=0;i<nx;i++)for(let j=0;j<4;j++)at(L+.07+i*.075,F+.1+j*.075,rnd()*1.4,()=>box(0,0,Z-.12+.02*rnd(),.055,.055,.055,(i+j)%3?'#EAF6FA':'#BFDDE8'))
      line(R-.12,m,Z-.03,R-.05,m+.12,Z+.05,.022,'#C9A26B')
      C.text('제빙기',34.05,x,h+1.2,.3,.11,'E','#F4F2EE','#1F2A44')
     }else if(k==='fridge'){body('#8E9B9E');top()
      const n=w>.8?2:1;for(let j=0;j<n;j++){const X=L+w*(j+.5)/n,W=w/n-.05
       panel(X,F+.034,.15,W,0,.62,'#DDEBEA',0,.6);for(let r=0;r<3;r++){box(X,F+.03,.17+r*.2,W-.02,.006,.012,STEEL26)
        for(let q=0;q<Math.floor(W/.09);q++)panel(X-W/2+.06+q*.09,F+.03,.19+r*.2,.065,0,.13,[['#F7F6EF','#6FA6C9'],['#E79A4A','#B84D3C'],['#EFE4CF','#87A96A']][r][q%2])}
       box(X-W/2,F+.02,.14,.024,.03,.66,TIN26);box(X+W/2,F+.02,.14,.024,.03,.66,TIN26);box(X,F+.02,.76,W,.03,.03,TIN26);line(X+W/2-.05,F-.006,.35,X+W/2-.05,F-.006,.65,.014,INK26)}
      // 위: 믹서기(블렌더) + 시럽 줄 + 우유 피처
      if(opt==='bar'){ // 셰이커·계량컵·레몬 짜개·도마와 칼·탄산수 꼭지
       turned(L+.09,m-.05,Z,.042,.16,'#C9D2D3',10,.05);turned(L+.09,m-.05,Z+.16,.05,.05,'#B4C0C2',10,.025);turned(L+.2,m-.08,Z,.026,.05,copper,8,.018)
       box(L+.38,m-.06,Z,.26,.18,.022,oak,8);box(L+.36,m-.06,Z+.022,.09,.07,.04,'#F0CF6E');turned(L+.44,m-.02,Z+.022,.032,.03,'#E8DFA6',9);line(L+.29,m-.12,Z+.026,L+.45,m-.13,Z+.026,.012,'#C9D2D3')
       turned(R-.08,-.13,Z,.05,.3,'#C9D2D3',10);line(R-.08,-.13,Z+.27,R-.08,-.27,Z+.27,.022,brass)
      }else{
       box(L+.16,-.2,Z,.17,.19,.14,INK26);turned(L+.16,-.2,Z+.14,.062,.21,'#CFE0E2',10,.08);turned(L+.16,-.2,Z+.35,.083,.03,INK26,10);turned(L+.16,-.2,Z+.145,.055,.1,'#E9B9A8',10,.066)
       const c5=['#C9803A','#7A3B22','#D9B86A','#A4553F','#8FA765','#E0C9A0'];const nB=Math.min(6,Math.floor((w-.42)/.085))
       for(let j=0;j<nB;j++){const X=L+.33+j*.085;turned(X,-.13,Z,.032,.2,c5[j%6],8);turned(X,-.13,Z+.2,.014,.07,PORC26,6);line(X,-.13,Z+.265,X,-.19,Z+.255,.01,PORC26)}
       turned(L+.36,F+.13,Z,.05,.11,TIN26,10,.04);turned(L+.49,F+.13,Z,.04,.09,TIN26,10,.033);if(w>.9)box(R-.2,F+.14,Z,.2,.14,.012,'#3B4246')
      }
     }else if(k==='water'){body(PORC26);doors(1,PORC26);top() // 정수기(찬물·뜨거운 물) + 물받이
      box(x,-.2,Z,w-.12,.26,.42,PORC26);panel(x,-.332,Z+.27,w-.2,0,.1,INK26);panel(x-.06,-.334,Z+.3,.04,0,.04,'#5BB8E8',0,1);panel(x+.06,-.334,Z+.3,.04,0,.04,'#F07A55',0,1)
      for(const s of [-1,1])line(x+s*.06,-.33,Z+.22,x+s*.06,-.37,Z+.17,.022,STEEL26);box(x,-.385,Z,w-.16,.1,.02,INK26);turned(x+.06,-.385,Z+.02,.038,.085,'#FFFFFF',9,.045)
     }else if(k==='waste'){body('#6B7A70');top('#6B7A70')
      const n=w>.4?3:2;for(let j=0;j<n;j++){const X=L+w*(j+.5)/n;turned(X,F+.16,Z,w/n*.4,.014,['#4C7FA8','#C98B3D','#5E8F5A'][j],12);turned(X,F+.16,Z+.014,w/n*.29,.002,INK26,12);panel(X,F+.018,.45,w/n-.05,0,.16,['#4C7FA8','#C98B3D','#5E8F5A'][j])}
      box(x,-.13,Z,.16,.15,.1,INK26);line(x-.08,-.13,Z+.105,x+.08,-.13,Z+.105,.026,'#7A5233') // 커피 찌꺼기 터는 통
     }else if(k==='tea'){body(opt||nut);doors(2,opt||nut);top(oak) // 차 통 여섯 + 유리 주전자 + 전기 물끓이개
      const cs6=['#8FA765','#C98B3D','#6E8FA0','#B25C48','#DDBF72','#7A5C86'];for(let j=0;j<6;j++){const X=L+.09+(w-.2)*j/6;turned(X,-.12,Z,.05,.15,cs6[j],10);turned(X,-.12,Z+.15,.052,.02,brass,10);panel(X,-.175,Z+.04,.06,0,.06,ivory)}
      turned(L+.17,F+.16,Z,.075,.02,INK26,12);turned(L+.17,F+.16,Z+.02,.07,.16,TIN26,12,.05);line(L+.24,F+.16,Z+.08,L+.33,F+.16,Z+.2,.02,TIN26);line(L+.1,F+.16,Z+.17,L+.1,F+.16,Z+.06,.018,INK26)
      if(w>.6){turned(R-.2,F+.16,Z,.06,.1,'#C98B3D',12,.075);turned(R-.2,F+.16,Z+.1,.05,.03,PORC26,12,.02);line(R-.13,F+.16,Z+.05,R-.06,F+.16,Z+.11,.016,PORC26)}
     }else if(k==='freezer'){body('#A9B6BA');top();box(x,F+.032,.14,w-.04,.03,.66,PORC26);line(L+.07,F-.004,.62,L+.07,F-.004,.76,.018,INK26);panel(x+.05,F+.013,.66,.12,0,.05,'#4FA7D8',0,1)
      C.text('냉동 생지',34.05,x,h+1.2,.36,.11,'E','#F4F2EE','#1F2A44')
      for(let j=0;j<2;j++)box(x,m-.02,Z+j*.06,w-.12,D-.2,.012,STEEL26);for(let i=0;i<3;i++)for(let j=0;j<2;j++)orb(L+.13+i*(w-.26)/2,F+.17+j*.15,Z+.09,.04,'#F1DDB4',0,7)
     }else if(k==='mixer'){body(TIN26);doors(1,TIN26);top()
      box(x,m,Z,.2,.32,.035,'#C5574A');box(x,-.15,Z+.035,.11,.1,.26,'#C5574A');box(x,m-.03,Z+.27,.14,.34,.12,'#C5574A');line(x,m-.09,Z+.27,x,m-.09,Z+.17,.03,TIN26);turned(x,m-.09,Z+.036,.07,.15,'#C9D4D5',12,.105);face(ring(x,m-.09,Z+.16,.09,12),'#FBF3E2')
     }else if(k==='oven'){body(TIN26);doors(2,TIN26);top()
      // 전기 컨벡션 오븐(불 없음, 위에 응축 배기 후드): 유리문 안에 굽는 판 두 장
      const W=w-.08;box(x,-.03,Z+.02,W,.05,.42,STEEL26);box(x,m+.02,Z+.02,W,D-.12,.03,STEEL26);box(x,m+.02,Z+.41,W,D-.12,.03,TIN26);for(const s of [-1,1])box(x+s*(W/2-.015),m+.02,Z+.02,.03,D-.12,.42,TIN26)
      box(R-.13,m+.02,Z+.05,.14,D-.12,.36,TIN26);for(let j=0;j<3;j++)turned(R-.13,F+.05,Z+.11+j*.1,.024,.03,INK26,8)
      panel(x-.07,-.07,Z+.05,W-.2,0,.36,'#F3A65A',0,1)
      for(let r=0;r<2;r++){box(x-.07,m+.02,Z+.12+r*.15,W-.2,D-.2,.01,INK26);for(let i=0;i<4;i++)orb(L+.14+i*(W-.32)/3,F+.14,Z+.15+r*.15,.038,'#D08A3F',0,7)}
      line(L+.07,F+.03,Z+.38,R-.24,F+.03,Z+.38,.02,INK26);clear26(x-.07,F+.075,Z+.05,W-.2,.012,.36,.14)
      box(x,m,Z+.44,W,D-.04,.09,STEEL26);for(let j=0;j<5;j++)box(L+.12+j*.12,m,Z+.53,.05,D-.16,.008,INK26)
     }else if(k==='prep'){body(TIN26);doors(2,TIN26);top()
      box(x-.05,m-.03,Z,w-.3,D-.18,.024,oak,8);at(x-.05,m-.02,.3,()=>{line(-.17,0,Z+.05,.17,0,Z+.05,.028,'#C9A26B')});for(let j=0;j<3;j++)orb(x-.2+j*.13,F+.12,Z+.045,.036,'#F1DDB4',0,7)
      turned(R-.09,-.16,Z,.055,.09,'#C9D4D5',10,.075);box(R-.1,F+.13,Z,.14,.16,.05,PORC26);panel(R-.1,F+.048,Z+.012,.08,0,.028,'#7FD6B0',0,1) // 볼 · 저울
     }else if(k==='stock'){box(x,-.01,0,w-.02,.02,1.75,STEEL26) // 열린 선반: 원두·컵·뚜껑·냅킨 상자
      for(const s of [-1,1])for(const v of [-.03,F+.03])box(x+s*(w/2-.02),v,0,.03,.03,1.75,STEEL26)
      for(let r=0;r<4;r++){const z=.12+r*.44;box(x,m,z,w-.03,D-.03,.022,TIN26)
       for(let j=0;j<4;j++){const X=L+.12+j*(w-.24)/3;if(r===1)for(let q=0;q<3;q++)turned(X,m,z+.022+q*.075,.045,.07,q%2?'#F7F3EA':'#EFE4CF',9,.055);else if(r===2)box(X,m,z+.022,.13,.2,.26,['#7A4A2C','#3D5B4B','#7A4A2C','#B98A4B'][j]);else box(X,m,z+.022,.15,.3,.2+.05*(j%2),['#C89E67','#B98B55'][j%2])}}
     }
     dp.shelves.push([34.02,x,half,w,k]);u=R
    }
    entryBand([34.02,34.02+D],[y0,u])
   })
  }
  // 위생·손 도구 걸이 (광수 12/25 "각 매대마다 조리도구·위생도구 다"): 앞치마·위생모·위생 장갑·손 소독제·타이머
  function rail26(a,b,z=1.52){
   at(34.02,0,half,()=>{
    box((a+b)/2,-.02,z,b-a,.03,.03,STEEL26)
    let u=a+.14;const wide=b-a>.9
    for(let j=0;j<(wide?3:1);j++){ // 앞치마
     const c=[accent,'#3B4A44','#8C6A43'][j%3];face([[u-.1,-.05,z-.02],[u+.1,-.05,z-.02],[u+.15,-.065,z-.5],[u-.15,-.065,z-.5]],c);line(u-.09,-.045,z,u,-.045,z+.08,.012,c);line(u+.09,-.045,z,u,-.045,z+.08,.012,c);panel(u,-.07,z-.36,.15,0,.1,'#F3EBDC');u+=.34}
    for(const [w,h,c,d]of wide?[[.2,.09,'#4C8FC0','#FFFFFF'],[.2,.09,'#F2F4F2','#DCE9E8'],[.09,.2,'#F2F4F2','#7FC4D8']]:[[.2,.09,'#4C8FC0','#FFFFFF']]){ // 장갑 상자 · 위생모 상자 · 손 소독제
     if(u+w>b)break;box(u+w/2,-.06,z-.02,w,.1,h,c);panel(u+w/2,-.112,z,w*.6,0,h*.45,d);u+=w+.05}
    turned(b-.05,-.05,z+.04,.035,.02,INK26,10)
   })
  }
  function hand26(x,y){ // 커피 손 도구: 탬퍼·고무 매트, 저울, 온도계 꽂은 우유 주전자, 숟가락 통
   at(x,y,half,()=>{
    box(-.13,0,1.02,.17,.2,.012,INK26);turned(-.13,0,1.032,.029,.02,'#C9D4D5',10);turned(-.13,0,1.052,.014,.06,'#7A5233',8,.02)
    box(.06,0,1.02,.13,.15,.026,INK26);panel(.06,.06,1.028,.07,0,.014,'#9FF0C0',0,1);turned(.06,-.015,1.046,.04,.09,TIN26,10,.034);line(.06,-.015,1.1,.085,-.015,1.24,.007,STEEL26);turned(.087,-.015,1.23,.018,.008,PORC26,8)
    turned(.2,0,1.02,.036,.1,PORC26,10);for(let j=0;j<4;j++)line(.2+.01*(j-1.5),0,1.08,.2+.024*(j-1.5),.02,1.2,.009,'#C9D4D5')
   })
  }
  // 주문대 위 기구(손님은 동쪽, 직원은 서쪽)
  // 음식만 공통 버퍼에 담아 배율에 따라 빠지거나 중복되지 않게 한다.
  function edible40(level,fn){
   if(!globalThis.Dining40)return detail(level,fn)
   if(level===2)fn()
  }
  function case26(x,y,w,kind){ // 유리 진열장: 받침·선반·뒤 미닫이, 안에 빵 또는 케이크
   at(x,y,half,()=>{
    box(0,0,1.02,w,.44,.05,TIN26);box(0,0,1.355,w,.44,.022,TIN26);box(0,0,1.205,w-.03,.3,.012,'#E6EEEE');panel(0,-.215,1.36,w-.03,0,.012,honey,0,1)
    for(const a of [-1,1])for(const b of [-1,1])box(a*(w/2-.01),b*.21,1.07,.02,.02,.29,brass)
    clear26(0,-.215,1.07,w-.03,.01,.285);for(const a of [-1,1])clear26(a*(w/2-.008),0,1.07,.01,.41,.285)
    for(let r=0;r<2;r++)for(let i=0;i<Math.floor(w/.15);i++){const X=-w/2+.1+i*.15,z=r?1.217:1.07,q=(i+r)%3
     if(globalThis.Dining40&&kind==='빵'){
      // 화이트 초콜릿, 크랜베리, 곡물 스콘. 선반 안에 머물고 옆 칸과 2cm 이상 띄움.
      const Y=-.04
      turned(X,Y,z,.061,.004,'#F6E6BD',10)
      turned(X,Y,z+.004,.049,.023,'#AB5D2C',9,.054)
      turned(X,Y,z+.027,.052,.009,'#F4C77F',9,.049)
      turned(X,Y,z+.036,.051,.022,['#CE8239','#CD9856','#BC6830'][q],9,.044)
      for(let m=0;m<7;m++){
       const a=TAU*m/7,R=m%2?.035:.022
       orb(X+R*cos(a),Y+R*sin(a),z+.059,m%2?.006:.008,['#FFDE9A','#803131','#64351B'][q],0,5)
      }
     }else if(kind==='빵'){if(q===0){orb(X,-.04,z+.04,.05,'#D69A50',0,8)}else if(q===1){box(X,-.04,z,.09,.07,.035,'#C98238');box(X,-.04,z+.035,.075,.055,.02,'#E5B56C')}else for(let m=-2;m<=2;m++)orb(X+m*.02,-.04+m*m*.005,z+.03,.032-.004*Math.abs(m),'#DFA052',0,6)}
     else{const c=['#F2B8BE','#C3D6A6','#F6EEDD'][q];turned(X,-.04,z,.058,.01,'#FFFFFF',12);turned(X,-.04,z+.01,.048,.03,'#F3DDB0',12);turned(X,-.04,z+.04,.048,.03,c,12);orb(X,-.04,z+.082,.018,q===1?'#7F9D4F':'#CF3E45',0,6)}}
   })
  }
  function drip26(x,y){ // 핸드드립: 나무 받침대에 드리퍼 셋, 유리 서버, 목 긴 주전자
   at(x,y,half,()=>{
    box(0,.03,1.02,.74,.24,.022,oak,8);box(0,.03,1.27,.74,.15,.024,oak,8);for(const a of [-1,1])box(a*.35,.03,1.04,.025,.13,.23,oak,8)
    for(const a of [-1,0,1]){const X=a*.22;turned(X,.03,1.25,.03,.09,PORC26,12,.072);turned(X,.03,1.338,.064,.004,'#5A3622',12);turned(X,.03,1.043,.055,.05,'#6B3E22',12,.06);turned(X,.03,1.093,.06,.05,'#DCE9E8',12,.04)}
    turned(.27,-.16,1.02,.055,.1,'#3D5B4B',12,.045);line(.32,-.16,1.05,.40,-.16,1.16,.014,'#3D5B4B');line(.2,-.16,1.12,.2,-.16,1.03,.014,INK26)
   })
  }
  function pickup26(x,y){ // 픽업대: 쟁반에 나갈 잔, 뚜껑·빨대·냅킨 통
   at(x,y,half,()=>{
    box(-.1,-.03,1.02,.42,.3,.02,'#8C6A43')
    if(active&&C.scene&&globalThis.SeasonStore40){
     for(const a of [-1,1])globalThis.SeasonStore40.sheet(C.scene).serve(x+.03,h+1.04,-y+.1-a*.1,half)
    }else for(const a of [-1,1]){turned(-.1+a*.1,-.03,1.04,.036,.11,PORC26,10,.045);turned(-.1+a*.1,-.03,1.15,.047,.014,INK26,10)}
    for(let j=0;j<3;j++){box(.26,-.12+j*.12,1.02,.1,.1,.1,INK26);if(j<2)for(let q=0;q<5;q++)line(.23+q*.015,-.12+j*.12,1.08,.225+q*.017,-.12+j*.12,1.22,.007,j?'#F7F3EA':'#C98B3D');else box(.26,.12,1.12,.08,.08,.03,'#FFFFFF')}
   })
  }
  function signFace(id,x,y,z,w,H,face,bg,ink,title,lines=[],size=.4,halo=false){
   const key='terrace198-'+f+'-'+id
   const o=C.label(key,x,y,h+z,w,H,face,(g,W,V)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,V)
    g.strokeStyle=ink;g.lineWidth=Math.max(1,V*.012)
    g.strokeRect(4,4,W-8,V-8)
    const r=Math.min(V*.33,W*.148)
    g.save();g.translate(r*1.32,lines.length&&V>W?.17*V:.5*V);g.scale(r,r)
    g.lineWidth=.076;g.beginPath()
    if(f===5){
     g.moveTo(0,.58);g.lineTo(-.79,.28);g.lineTo(-.79,-.38);g.lineTo(0,-.07);g.lineTo(.79,-.38);g.lineTo(.79,.28);g.lineTo(0,.58);g.lineTo(0,-.07)
     g.ellipse(.175,-.48,.13,.34,.69,0,TAU)
    }else if(f===6){
     g.moveTo(-.76,.36);g.lineTo(.69,.36);g.lineTo(.69,-.37);g.lineTo(-.76,-.08);g.closePath()
     g.moveTo(-.76,.13);g.lineTo(.69,.13);g.moveTo(.12,.36);g.lineTo(.12,-.46)
     for(let v of [-1,1])g.ellipse(.12+v*.17,-.52,.22,.12,.61*v,0,TAU)
    }else{
     g.arc(-.1,-.10,.59,PI,TAU);g.closePath()
     if(f===4){g.moveTo(-.78,.48);g.bezierCurveTo(-.74,-.24,.64,-.24,.69,.48);g.closePath()}
     else{g.moveTo(-.20,-.22);g.lineTo(.84,-.22);g.lineTo(.32,.29);g.closePath();g.moveTo(.32,.29);g.lineTo(.32,.8);g.moveTo(.08,.8);g.lineTo(.56,.8)}
    }
    g.stroke();g.restore()
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    if(halo){g.shadowColor='rgba(227,155,79,.5)';g.shadowBlur=3;g.fillStyle='#F6B97A'}
    const left=r*2.5
    g.font='700 '+Math.round(V*size)+'px Pretendard,"Malgun Gothic",sans-serif'
    g.fillText(title,(left+W)*.5,V*(lines.length?.21:.52),W-left-10)
    if(halo){g.shadowColor='transparent';g.shadowBlur=0;g.fillText(title,(left+W)*.5,V*.52,W-left-10)}
    const high=V*.56/Math.max(1,lines.length)
    g.font='500 '+Math.round(high*.73)+'px Pretendard,"Malgun Gothic",sans-serif'
    lines.forEach((line,j)=>g.fillText(line,W*.5,V*.354+(j+.5)*high,W*.88))
   })
   o.userData.signYaw197=face11[face]
   return o
  }
  function menu(id,x,y,z,w,H,bg,ink,items,face='E'){
   dp.menus.push([id,x,y,z,w,H,face])
   const a=face11[face]
   if(active&&id==='6F_디저트바_메뉴판'&&globalThis.Menu42){
    const menu={root:C.scene,lines:items,title:name,tone:'#773a44'}
    globalThis.Menu42.push({...menu,xyz:[x,h+z,-y],w,h:H,yaw:a,wall:true})
    if(dessertScreen42)globalThis.Menu42.push({...menu,...dessertScreen42})
   }
   if(active&&C.scene&&face==='E'){
    const b=Math.min(w*.88,1.26)
    globalThis.SeasonStore40?.sheet(C.scene).card(3,x+.014,h+z-H/2-.012-b*.125,-y,b,a)
   }
   at(x,y,a,()=>box(0,.022,z-H/2-.029,w+.054,.04,H+.058,[oak,brass,gold,copper][i]))
   if(window.R19Art?.has(id))C.add(R19Art.plane(null,id,x,h+z,-y,w,H,a),true)
   else signFace(id,x,y,z,w,H,face,bg,ink,name,items,.17)
  }
  function poster(x,y,face){
   const a=face11[face],id=f+'F_테라스카페_포스터'
   at(x,y,a,()=>box(0,.018,1.261,.79,.034,1.38,trim))
   if(window.R19Art?.has(id))C.add(R19Art.plane(null,id,x,h+1.952,-y,.727,1.302,a),true)
   else C.media?.('S-CAFE'+f,x,y,h+1.952,.727,1.302,face)
  }
  // 휜 북쪽 벽(12시)을 따라 놓기: 벽선에서 안으로 d 들어온 y, 그 자리 벽의 기울기
  const northIn=(x,d)=>COURT26.edge(x,d),northTilt=x=>Math.atan2(COURT26.edge(x+.3)-COURT26.edge(x-.3),.6)
  function niche(x,y,a){
   at(x,y,a,()=>{
    const pts=[[.3,-.014,.87]]
    for(let j=0;j<=12;j++)pts.push([.30*cos(j*PI/12),-.014,1.47+.3*sin(j*PI/12)])
    pts.push([-.3,-.014,.87]);face(pts,'#DCCDB5')
    box(0,-.111,.82,.617,.222,.05,cream)
    turned(0,-.108,.871,.068,.175,'#E6DCCB',10,.115)
    turned(0,-.108,1.046,.115,.112,clay,10,.051)
    turned(0,-.108,1.158,.048,.046,'#CFC2A8',10,.062)
    panel(0,-.031,1.691,.156,0,.016,milk,0,1)
   })
  }
  function queue(y,d){
   if(f===4){
    flat(35.975,y+d/2,.027,4.05,d,'#E9DCC8')
    detail(2,()=>{
     for(let x=34;x<38;x+=.4)flat(x,y+d/2,.029,.004,d,'#D6C7AE')
     for(let v=y;v<y+d;v+=.4)flat(35.975,v,.029,4.05,.004,'#D6C7AE')
    })
   }
   flat(37.15,y+d/2,.031,.036,d,bronze)
   for(let v=y+.3;v<y+d;v+=1.88){
    turned(37.15,v,.032,.096,.042,bronze,8)
    line(37.15,v,.064,37.15,v,.84,.02,brass)
    turned(37.15,v,.823,.031,.033,brass,8)
    if(v+1.88<y+d)panel(37.15,v+.94,.77,0,1.88,.05,trim)
   }
  }
  function market(){
   // Pairs of tables share a chair-back line. Retain the transverse route to R12-W.
   // 12/27 장부 30(5·6층과 같은 규칙): 줄 간격 1.87~1.95 m 라 등진 의자 등 사이가 0.16 m 였음(court_chair_gap.js 60쌍) → 줄을 줄여 등 사이 0.5 m 넘게(줄 간격 2.8 m 넘게, 식탁 사이로도 지나감). 식탁 6개·24석 줄어듦(실내 125 → 101)
   for(const x of [43.01,44.82])for(const y of [42.56,47.19,50.555,53.92])four(x,y)
   for(const y of [43.97,46.77,49.57,52.37,55.17])four(38.44,y)
   for(const y of [51.91,55.81])four(35.88,y)
   four(43.01,56.72)
   // 12/24 눈검사 4층 7번: 창가 바 의자 뒤 틈 0.78 → 1.06 m. 바 의자를 상판 쪽으로 0.13, 긴 의자 0.15·낮은 탁자 0.13 북쪽으로(식탁 줄은 동쪽 문 앞 띠에 걸려 못 옮김, 탁자 뒤 길 1.03 m)
   for(const x of [51.96,55.03])for(const y of [45.91,48.715,51.52])four(x,y)
   couch(54.27,42.99,0,6,4.02)
   for(const x of [52.94,54.27,55.60])table(x,43.69,.34,.475,true,false,true)
   for(const [x,y] of [[36.5,41],[43.5,41],[56.8,50.25],[56.8,46]])plant(x,y,0,.235,2.24,olive,true)
   for(const y of [43,46,49]){
    niche(57.386,y,-half)
    niche(29.483,y===43?55.96:y===46?56.96:57.96,-half)
   }
   queue(42,8.2)
   counter(35.45,42,.70,8.16,olive,oak,'#6F7C3B',9)
   works26(42.02,.53,[['hand',.4],['sink2',1.0],['wash',.58]])
   works26(46.03,.53,[['waste',.42],['ice',.48],['fridge',1.1,'milk'],['water',.42],['tea',.62,olive],['freezer',.55],['oven',.73]])
   rail26(42.45,43.98);hand26(35.8,49.2);pickup26(35.8,49.75)
   counter(50.6,40.3,6.7,.7,olive,oak,'#6F7C3B',9)
   for(let j=0;j<7;j++){
    stool(51.05+j*.965,41.38,PI)
    pendant(35.8,42.6+j*1.2,2.12) // 12/24 5번: 줄 서는 자리 위(36.4)에 매달려 위에서 보면 바 의자처럼 보이던 등을 바 상판 위로
   }
   for(const x of [52.6,55.4])pendant(x,40.91,2.16)
   for(let j=-1;j<=1;j++)at(35.8,45.5+j,half,()=>{
    const cx=0
    box(cx,0,1.02,.896,.57,.029,nut,8)
    for(let d of [-1,1]){
     box(cx+d*.436,0,1.048,.024,.566,.024,oak,8)
     box(cx,0+d*.269,1.048,.853,.024,.024,oak,8)
    }
    edible40(2,()=>{
     for(let k=-1;k<=1;k++)for(let r of [-1,1]){
      let X=cx+k*.261,Y=0+r*.119
      if(j<0){
       for(let m=-3;m<=3;m++)orb(X+m*.027,Y+m*m*.006,1.071+.018*(1-Math.abs(m)/3),.045-.0028*m*m,m%2?'#bb652c':'#e9a457',0,7)
      }else if(j===0){
       turned(X,Y,1.049,.069,.036,'#b86b31',10,.081)
       turned(X,Y,1.085,.073,.009,'#ffe3aa',10)
       for(let m=0;m<7;m++)orb(X+cos(m*.898)*.042,Y+sin(m*.898)*.042,1.104,.018,(m+k)%3?'#a3313b':'#4a3042',0,5)
      }else{
       turned(X,Y,1.049,.058,.069,'#804835',9,.072)
       turned(X,Y,1.118,.074,.028,'#bf8359',9,.06)
       for(let m=0;m<3;m++)orb(X+cos(m*2.094)*.034,Y+sin(m*2.094)*.034,1.144,.012,'#532e24',0,5)
      }
     }
    })
   })
   // 12/24 눈검사 4층 6번: 작은 상자 기계 대신 에스프레소 기계+그라인더 2벌(직원 쪽을 봄), 바 남쪽 끝(데크 문·테이크아웃 표지 옆)에 계산 화면·카드기(카드기는 손님 쪽)
   for(const y of [43.15,48.3])at(35.78,y,half,()=>{espresso26(0,0,1.022);grinder26(.56,.03,1.022)})
   at(35.8,42.4,-half,()=>till26(-.1,0,1.022))
   // Recess the shelving behind the service finish. The clear staff route extends to the counter.
   for(const y of [47.5,49.5])at(34.028,y,half,()=>{
    for(const z of [1.01,1.406,2.628,3.014]){
     box(0,-.021,z,1.96,.042,.04,oak)
     for(let j=-4;j<=4;j++){
      const x=j*.203
      face([[x-.049,-.021,z+.041],[x+.049,-.021,z+.041],[x+.077,-.021,z+.191],[x-.077,-.021,z+.191]],j%3?white:clay)
      panel(x,-.023,z+.169,.144,0,.012,gold)
     }
    }
    for(const j of [-1,1])box(j*.976,0,1.026,.038,.045,1.731,oak)
   })
   // 12/24 광수: 장애인 화장실 칸을 계단실 모서리로 붙이고 문은 북쪽 복도로. 칸 등 벽 앞 = 그릇 선반, 동쪽 벽 = 화분 모음(길 2.8 m 남김)
   counter(50.78,55.72,1.9,.38,olive,oak,'#6F7C3B',9)
   cupRack(51.73,55.9,1.021,1.7,oak)
   C.text('장애인 화장실 →',52.1,56.09,h+2.42,1.2,.2,'S','#F4F2EE','#1F2A44')
   for(const y of [56.6,58.1])plant(56.85,y,0,.235,2.24,olive,true)
   plant(56.1,57.35,0,.22,.7,olive)
   plant(53.2,55.95,0,.2,.6,olive)
   menu('4F_마당라운지_메뉴판',34.098,47.2,2.2,2.4,.6,'#2B2E2A',cream,['아메리카노 4,500  ·  라테 5,000  ·  플랫화이트 5,500','유자차 5,000  ·  보리차 4,000  ·  크루아상 3,800  ·  과일 타르트 6,500'])
   // 12/24 눈검사 4층 4번: 직원 자리가 없는 남동 창가에 붙어 있던 '테이크아웃' 표지·메뉴판을 바 남쪽 끝 앞 유리(데크 문 바로 서쪽)로 옮김
   menu('4F_마당라운지_테이크아웃',34.75,39.862,1.86,1.2,.512,clay,cream,['아메리카노 4,500  ·  라테 5,000','유자차 5,000  ·  보리차 4,000'],'S')
   signFace('takeout',36.25,39.835,2.46,1.2,.4,'S',clay,cream,'테이크아웃')
   signFace('main',40,39.834,2.69,2.4,.48,'S',cream,clay,name)
   poster(50.557,52,'E')
   // 12/24 눈검사 4층 3번: 북쪽 입구 안 빈 띠(지나는 길이라 자리는 못 둠) — 입구 양옆 큰 화분, 북쪽 벽에 벽감·낮은 화분(길 2.8 m 넘게 남김)
   // 12/27: 옛 곧은 벽(y 62)에 맞춘 자리라 휜 벽에 화분 넷·벽감 넷이 반쯤 묻혀 잘렸음 → 벽을 따라(COURT26.edge) 큰 화분 0.8 m(잎이 벽에 안 닿게), 낮은 화분 0.43 m 안, 벽감은 벽면에 붙여 벽 기울기만큼 돌림
   for(const x of [37.7,42.3])plant(x,northIn(x,.8),0,.235,2.24,olive,true)
   for(const x of [31.5,34.5,45.5,48.5])niche(x,northIn(x,.02),northTilt(x))
   for(const x of [30,33,36,44,47,50])plant(x,northIn(x,.43),0,.2,.62,olive)
   plant(28.2,northIn(28.2,.8),0,.235,2.24,olive,true)
   views[f]=[...PLAN.world(38,46,h+1.4),-.41,.314,8.8]
  }
  function library(){
   // 광수 12/25 "왜 이렇게 어둡고": 거의 검은 갈색(#4A3020) 가구 → 밝은 참나무. 책장도 같은 나무
   const nut=OAK26
   // Reading rooms flank the garden entrances. Keep both bridge approaches clear.
   // 12/27 장부 30: 4인 식탁 줄 간격 1.89~1.93 m 라 등진 의자 등 사이가 15~19 cm 였음 → 서쪽 방은 4줄 → 3줄(3.01 m). 동쪽·가운데는 아래 줄 참고
   for(const x of [23.94,28.1])for(const y of [45.5,48.51,51.52])four(x,y)
   for(let j=0;j<4;j++)chair(25.96,47.54+j*1.23,-half,false,true)
   // 12/27 19:2x 팀장: 등 사이 0.46 m 로는 비스듬히 본 화면에서 높은 등받이(0.95 m)가 뒷줄 의자를 덮어 아직 닿아 보임 → 동쪽 3줄 → 2줄, 가운데 4·3줄 → 3·2줄(줄 간격 3.3~4.5 m). 실내 좌석 104 → 88
   for(const x of [52.04,54.35])for(const y of [46.7,51.15])four(x,y)
   for(const x of [42.46,44.81])for(const y of [47.2,50.545])four(x,y)
   four(42.46,53.89)
   const tx=38.0,ty=51.7 // 주문대 뒤에 조리대 한 줄이 들어가 줄 자리를 비켜 줌
   box(tx,ty,.69,.9,7.16,.086,nut,8);report.tables++
   dp.tables.push([tx,ty,.9,7.16])
   for(const v of [ty-3.28,ty,ty+3.28])for(const j of [-1,1])box(tx+j*.33,v,.016,.113,.113,.676,nut)
   for(let j=-3;j<=3;j++){
    chair(tx-.73,ty+j,-half);chair(tx+.73,ty+j,half)
    if(j%2===0)detail(2,()=>box(tx-.19,ty+j,.78,.241,.356,.039,ivory))
   }
   for(const j of [-1,0,1])tableLamp(tx,ty+j*2.5,.779,true)
   // 12/24 눈검사: 주문대를 벽 쪽으로 0.3 m 붙임(긴 책상 의자 등과 주문대 사이 0.85 → 1.15 m, 줄 설 자리). 직원 자리는 0.8 m 남음
   counter(35.42,47,.58,8,forest,nut,brass)
   // 주문(남) → 핸드드립 → 에스프레소 → 픽업(북). 뒤 조리대 = works26
   case26(35.71,48.55,.9,'빵')
   for(const y of [49.75,50.75])drip26(35.71,y)
   for(const y of [52.4])at(35.70,y,half,()=>{espresso26(0,0,1.022);grinder26(.56,.03,1.022)})
   pickup26(35.71,54.5);hand26(35.71,53.6);rail26(46.5,47.45);rail26(52.9,54.3)
   works26(46.05,.5,[['hand',.42],['sink2',1.2],['wash',.6],['waste',.45],['ice',.5],['fridge',1.2,'milk'],['water',.45],['tea',.9,OAK26],['freezer',.6],['mixer',.55],['oven',.8],['prep',.8],['stock',.75]])
   for(const y of [47.6,49.4,51.2,53,54.6])pendant(35.71,y,2.2)
   // 식탁마다 위에서 내려오는 따뜻한 빛
   for(const [x,y] of [[23.94,45.5],[28.1,45.5],[23.94,48.51],[28.1,48.51],[23.94,51.52],[28.1,51.52],[52.04,46.7],[54.35,46.7],[52.04,51.15],[54.35,51.15],[42.46,47.2],[44.81,47.2],[42.46,50.545],[44.81,50.545],[42.46,53.89],[tx,ty-2.4],[tx,ty],[tx,ty+2.4]])pendant(x,y,2.35) // 12/27: 식탁 줄을 줄인 뒤 옛 식탁 사이 자리에 남은 등이 빈 바닥 위에 혼자 떠 보였음 → 식탁마다 바로 위 하나씩
   // 주문 · 픽업 글씨(뒷벽)와 반납대(남쪽 유리 앞, 직원 문을 피함. 그릇 선반은 4층 것 다시 씀)
   C.text('주문',34.062,47.75,h+1.95,.62,.24,'E','#EDE3CF','#2F4A3A')
   C.text('픽업',34.062,54.25,h+1.95,.62,.24,'E','#EDE3CF','#2F4A3A')
   counter(35.25,44.74,1.4,.45,nut,nut,brass)
   cupRack(35.95,44.965,1.021,1.2,nut)
   // Free-standing return sign in Fable24.
   // Wall bar. The return folds upward beyond y=58.5 so the north aisle stays clear.
   function bar(a,b,r=57.3){
    const x=(r+56.6)/2
    box(x,(a+b)/2,.972,r-56.6,b-a,.068,nut,8)
    panel(56.606,(a+b)/2,.949,0,b-a,.023,brass)
    for(let y=a+.16;y<b;y+=1.88)line(r,y,.48,56.66,y,.967,.027,brass)
   }
   bar(45,52);bar(56,57.7);bar(57.7,58.3,57.03);bar(58.3,58.5)
   box(57.354,59.25,1.032,.048,1.5,.7,nut,8)
   for(let j=0;j<7;j++)stool(56.058,45.48+j*1.003,-half)
   for(let y of [56.36,57.19,58.02])stool(56.058,y,-half)
   for(let y of [46,48,50,57])tableLamp(56.95,y,1.044,true)
   // 12/28 도안팀 "허공에 뜬 나무": 벽에서 0.44 m 나온 봉 끝에 책상용 초록 등 둘을 올려 둔 것(높이 2.2 m) → 벽에 딱 붙은 벽등(벽면 x 57.403, 등받이 판이 벽에 닿음)
   for(const y of [58.5,59.7]){
    box(57.389,y,1.83,.03,.13,.34,brass,8)
    line(57.38,y,1.9,57.262,y,1.9,.026,brass);line(57.262,y,1.9,57.262,y,1.99,.026,brass)
    turned(57.262,y,1.975,.088,.018,brass,10)
    turned(57.262,y,1.99,.082,.18,shade,10,.112,0,1)
    stain(57.05,y,.6,true)
   }
   for(const x of [24,27.4,37,43,52.6,56]){
    line(x,44.61,2.521,x,44.61,3.6,.011,trim)
    plant(x,44.61,2.405,.227,.596,'#3F6B35')
   }
   for(const x of [38.2,41.8])plant(x,44.8,0,.245,1.32,'#2F5A2A')
   // 책장 (광수 12/25 "책들이 다 그림 같고"): 책 한 권 한 권이 입체. 두께·키·깊이가 다르고 앞뒤로 들쭉날쭉, 몇 권은 기울고 눕고 표지가 앞을 봄.
   // 그리기 2번(표지 하나·종이와 금띠 하나), 가까이·멀리 같은 책. 선반 안쪽은 책보다 4~8 cm 깊어 보임.
   const inks=['#8E3B35','#3F6A50','#C79B58','#EFE4CF','#4C6286','#7C6650','#DFCAAA','#A9583A','#6E8FA0','#B9C2A0','#D9A9A0','#54465E'],V=[]
   let covers=0
   const titles=['초록의 시간','작은 숲 일기','비 오는 오후의 정원','고양이와 차 한잔']
   function stack(x,y,a,w,baseRow=0,offset=0,open=false){
    dp.shelves.push([x,y,a,w,baseRow])
    const z0=.193+baseRow*.35,u=cos(a),v=sin(a),bays=Math.ceil(w/1.22)
    const point=(l,d,z)=>[x+l*u-d*v,h+z,-y-l*v-d*u]
    const put=(l,d,z,W,H,D,ink,tilt=0,face=false)=>V.push([point(l,d,z),a,W,H,D,ink,tilt,face])
    at(x,y,a,()=>{
     box(w/2,.245,z0-.17,w,.018,3.395-z0+.17,nut,16)
     box(w/2,.1,3.35,w,.3,.05,nut,16)
     panel(w/2,-.056,3.213,w,0,.037,honey,0,1)
     panel(w/2,-.056,z0-.008,w,0,.028,honey,0,1)
     for(let j=0;j<=bays;j++)box(w*j/bays,.1,z0-.17,.035,.3,3.56-z0,nut,16)
     for(let row=baseRow;row<9;row++){
      const z=.193+row*.35,s=z+.038
      box(w/2,.1,z,w,.29,.038,nut,16)
      panel(w/2,.232,z+.045,w,0,.3,'#E9CFA4',0,0) // 선반 안 간접등을 받는 밝은 뒤판
      for(let j=0;j<bays;j++){
       let t=w*j/bays+.022;const end=w*(j+1)/bays-.022
       while(end-t>.026){
        const q=rnd(),left=end-t
        if(q<.05&&left>.3){ // 눕혀 쌓은 책
         let up=s,n=3+Math.floor(rnd()*3)
         for(let k=0;k<n;k++){const T=.026+.02*rnd(),W=.19+.05*rnd();put(t+.125,.095+.02*rnd(),up+T/2,W,T,.15+.02*rnd(),inks[Math.floor(inks.length*rnd())],0,'flat');up+=T+.001}
         t+=.262
        }else if(q<.085&&left>.2){ // 표지가 앞을 보게 세운 책
         const H=.23+.04*rnd();put(t+.09,.03,s+H/2,.165,H,.028,inks[Math.floor(inks.length*rnd())],0,'front');t+=.19
        }else if(q<.13&&left>.22){ // 기운 책 두세 권
         const n=2+Math.floor(rnd()*2),lean=.16+.1*rnd(),H=.22+.03*rnd()
         for(let k=0;k<n;k++){const W=.028+.012*rnd();put(t+.055+k*.044,.03+.075,s+H/2+.004,W,H,.15,inks[Math.floor(inks.length*rnd())],lean);}
         t+=.09+n*.044
        }else{ // 같은 전집 2~5권 또는 낱권
         const set=rnd()<.45?2+Math.floor(rnd()*4):1,W0=.024+.032*rnd(),H0=.185+.1*rnd(),D0=.125+.05*rnd(),ink0=inks[Math.floor(inks.length*rnd())]
         for(let k=0;k<set&&end-t>W0+.003;k++){
          const front=.004+(set>1?.012:.05)*rnd();put(t+W0/2,front+D0/2,s+H0/2,W0,H0,D0,ink0);t+=W0+.0025
         }
         if(end-t<=W0+.003&&end-t>.03){const W=end-t-.006,H=.2+.06*rnd();put(t+W/2,.02+.07,s+H/2,W,H,.14,inks[Math.floor(inks.length*rnd())]);t=end}
         if(rnd()<.05)t+=.05
        }
       }
      }
     }
     if(open)for(let j=0;j<6;j++){
      const t=(j+.5)*w/6,id=covers++,ink=['#8E3B35','#3F6A50','#C79B58','#EFE4CF','#4C6286'][id%5]
      box(t,-.065,1.281,.15,.042,.22,ink)
      C.text(titles[id%4],x+t,y-.089,h+1.39,.138,.054,'S',id%5===3?forest:ivory,ink)
     }
    })
   }
   stack(34.2,56.60,0,.95,8);stack(35.15,56.60,0,2.45,0,0,true)
   stack(42.4,56.60,0,1.42,0,0,true);stack(43.82,56.60,0,1.98,8)
   // 동쪽 책장: 승강기 통로 뒷벽으로 열리던 두 짝 문을 없애고(cinema/service.js core) 책장을 이어 붙임. 소화전함 위만 위쪽 세 칸
   stack(50.723,46,half,5.07,0);stack(50.723,51.07,half,1.43,6)
   stack(50.723,52.5,half,4.5,0)
   stack(37.6,57.12,PI,2.45,0);stack(43.82,57.12,PI,1.42,0) // 북쪽 문으로 들어와 보이는 등 맞댄 책장
   report.books195={count:V.length,covers,bypass:1.8,depth:.29,visible:V.length}
   if(active){
    const pick=(quads,col)=>{const p=[],c=[],ix=[];quads.forEach(([v,k],i)=>{v.forEach((q,j)=>{p.push(...q);const s=Array.isArray(k)?k[j]:k;c.push(s*col[0],s*col[1],s*col[2])});ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)})
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
    const e=.5,m=.502,cover=pick([ // 앞(책등) · 윗면 · 두 옆면. 뒤·밑은 안 보여서 안 그림
      [[[-e,-e,e],[e,-e,e],[e,e,e],[-e,e,e]],[.88,.88,1.04,1.04]],[[[-e,e,e],[e,e,e],[e,e,-e],[-e,e,-e]],.92],
      [[[e,-e,e],[e,-e,-e],[e,e,-e],[e,e,e]],.6],[[[-e,-e,-e],[-e,-e,e],[-e,e,e],[-e,e,-e]],.7]],[1,1,1])
    const cream=linear11('#F3E8D0').toArray(),gilt=linear11('#E6C77E').toArray()
    const paper=pick([[[[-.4,m,.46],[.4,m,.46],[.4,m,-.5],[-.4,m,-.5]],.95]],cream),bands=pick([.80].map(z=>[[[-e,z-.5,.503],[e,z-.5,.503],[e,z-.47,.503],[-e,z-.47,.503]],1]),gilt)
    const mats=[]
    const lay=(g,list,name,tint)=>{const mt=new T.MeshBasicMaterial({vertexColors:true});mats.push(mt)
     const o=new T.InstancedMesh(g,mt,list.length);o.name=name;o.frustumCulled=false
     const q=new T.Matrix4(),r=new T.Matrix4()
     list.forEach(([p,a,w,H,d,c,tilt],i)=>{q.makeRotationY(a);if(tilt)q.multiply(r.makeRotationZ(-tilt));q.scale(new T.Vector3(w,H,d));q.setPosition(...p);o.setMatrixAt(i,q);if(tint)o.setColorAt(i,linear11(c))})
     C.add(o,true);return o}
    lay(cover,V,'5F · 책 표지',true);lay(paper,V.filter(v=>!v[7]),'5F · 책 종이');lay(bands,V.filter(v=>v[7]!=='flat'),'5F · 책등 금띠')
    books26.push(n=>{for(const m of mats)m.color.setScalar(1-.42*n)})
   }
   for(const [x,y,a] of [[43.54,56.4,0],[50.91,56.6,half]])at(x,y,a,()=>{
    for(let t of [-1,1])line(t*.208,0,.035,t*.208,.142,3.18,.036,brass)
    for(let n=0;n<11;n++)line(-.209,n*.012,.211+n*.264,.209,n*.012,.211+n*.264,.027,oak)
   })
   menu('5F_책정원_메뉴판',34.058,50.4,2.2,1.6,.682,forest,brass,['핸드드립 5,500  ·  밀크티 6,000','허브차 5,000  ·  스콘 4,000'])
   signFace('main',40,43.811,2.65,1.8,.45,'S',forest,brass,name)
   views[f]=[...PLAN.world(40,51,h+1.41),-.27,.254,8.1]
  }
  function booth(...args){return routeFurniture('booth',draw_booth,args)}
  function draw_booth(x,y,a){
   const pt=t=>[x+cos(t+a)*.746,y+sin(t+a)*.746]
   for(let k=0;k<4;k++){
    const b=.197+k*(PI-.394)/3
    addSeat(...pt(b),b+a+half,.458,'booth',false)
   }
   at(x,y,a,()=>{
    const arc=(t,r,z)=>[cos(t)*r,sin(t)*r,z]
    function arcSeat(count){
     for(let j=0;j<count;j++){
      const t=j*PI/count,s=(j+1)*PI/count
      face([arc(t,.55,.46),arc(t,1,.46),arc(s,1,.46),arc(s,.55,.46)],pist)
      face([arc(t,.55,.05),arc(t,.55,.46),arc(s,.55,.46),arc(s,.55,.05)],'#A9C094')
      face([arc(t,.94,.46),arc(t,1.01,1.087),arc(s,1.01,1.087),arc(s,.94,.46)],j%2?'#A9C094':pist)
      if(mode===2){
       face([arc(t,1.01,1.087),arc(t,1.07,1.087),arc(s,1.07,1.087),arc(s,1.01,1.087)],pist)
       face([arc(t,1.07,1.087),arc(t,1.03,.055),arc(s,1.03,.055),arc(s,1.07,1.087)],pist)
       line(...arc(t,.937,.462),...arc(t,1.005,1.09),.006,'#A9C094')
      }
      stain(.78*cos(t),.78*sin(t),.56)
     }
    }
    detail(0,()=>arcSeat(6));detail(2,()=>arcSeat(18))
    detail(2,()=>{
     for(let q of [-1,1]){
      box(q*.78,.336,.465,.307,.131,.278,rose)
      panel(q*.78,.267,.477,.038,0,.244,ivory)
      panel(q*.78,.266,.588,.306,0,.037,ivory)
     }
    })
   })
   table(x,y,.446,.719)

  }
  function orchid(x,y,z){
   detail(2,()=>{
    turned(x,y,z,.063,.116,white,9,.086)
    for(let j of [-1,1]){
     const t=z+.313+.035*j
     line(x,y,z+.11,x+j*.067,y,t,.007,olive)
     for(let q=0;q<5;q++)orb(x+j*.067+.032*cos(q*TAU/5),y,t+.032*sin(q*TAU/5),.029,white,0,5)
     orb(x+j*.067,y-.025,t,.02,gold,0,4)
    }
   })
  }
  function dessert(){
   let seq=0
   // 12/27 장부 30(광수 "의자나 이런 게 겹치는 게 다 있어"): 줄 간격 1.91~2.10 m 에 조개 의자(등 끝이 가운데에서 0.31 m)를 등지게 놓아 등과 등 사이가 9~28 cm 뿐이었음 → 팀장 결정으로 4줄 → 3줄(간격 2.975 m, 등 사이 1.16 m). 좌석 12석 줄어듦(아래 실내 좌석 수 68 → 56)
   for(const x of [38.42,42.53,44.81])for(const y of [49.32,52.295,55.27]){ // 38.42: 줄 봉과 의자 사이 0.6 m (38.8 넘으면 가운데 큰 길)
    four(x,y)
    if(seq++%5===0)orchid(x,y,.744)
   }
   for(const y of [41.48,43.87]){
    booth(51.78,y,half)
    four(54.27,y)
   }
   for(const x of [52.08,54.92])set(x,51.18,2,false,half)
   queue(50.5,5.2)
   counter(35.44,50.5,.70,5.2,pist,white,gold,7)
   works26(50.0,.52,[['waste',.4],['ice',.4],['wash',.6],['sink2',1.0],['fridge',1.05,'milk'],['freezer',.45],['mixer',.45],['oven',.6],['hand',.35]])
   // 주문(북) → 커피 → 픽업(남). 커피 기계·케이크 돌림판·반죽기·시럽·저울 = packs/facility26.js terrace(6)
   at(35.79,55.5,-half,()=>till26(0,0,1.022));at(35.79,52.38,half,()=>grinder26(0,.03,1.022))
   pickup26(35.79,50.85);hand26(35.79,53.13);rail26(50.05,51.35)
   counter(51,49,4,.9,pist,white,gold,7)
   dp.showcases.push([51,49,55,49.9])
   for(let j=0;j<12;j++){
    const x=51.24+j*.318,c=[pink,pist,cream,rose][j%4]
    box(x,49.28,1.02,.20,.21,.108,c)
    box(x,49.28,1.119,.205,.213,.014,c)
    box(x,49.28,1.133,.022,.212,.004,gold)
    C.text(name,x,49.173,h+1.075,.151,.052,'S',trim,c)
    edible40(2,()=>{for(let q=0;q<3;q++){
     const X=x+(q-1)*.083
     for(let layer=0;layer<3;layer++)turned(X,49.63,1.023+.015*layer,.039,.015,layer===1?white:c,8)
    }})
   }
   // Case ends return before the employee and lift doors. Full-width upper
   // mouldings are supported on each cabinet, clear of the entry paths.
   for(const sign of [-1,1]){
    const a=sign<0?35.17:42.1,b=sign<0?37.9:43.83,w=b-a,X=(a+b)/2
    counter(a,56.72,w,.68,white,white,gold)
    dp.showcases.push([a,56.72,b,57.4])
    box(X,57.365,.017,w,.089,3.31,pink,7)
    box(40+sign*3.6,57.29,3.25,3,.25,.105,gold)
    for(let j=0;j<3;j++){
     const rowY=56.82+j*.2
     box(X,rowY,1.02,w-.05,.195,.064+j*.118,white)
     panel(X,rowY-.099,1.062+j*.118,w-.068,0,.019,gold)
     for(let k=0;k<6;k++){
      const x=a+(k+.5)*w/6,y=rowY,z=1.094+j*.118
     edible40(0,()=>turned(x,y,z,.082,.125,[rose,pist,ivory][(j+k)%3],6))
     edible40(2,()=>{
      turned(x,y,z-.01,.096,.017,'#FAF7F2',12,.105)
      const tint=[rose,pist,ivory][(j+k)%3]
      for(let l=0;l<5;l++)turned(x,y,z+.007+.021*l,.082,.021,l%2?white:tint,12)
      turned(x,y,z+.112,.083,.01,k%2?'#693d33':white,12)
      for(let m=0;m<6;m++)orb(x+.048*cos(m*1.047),y+.048*sin(m*1.047),z+.135,.019,m%2?ivory:k%2?'#972933':'#5c3335',0,5)
      orb(x,y,z+.15,.03,k%2?'#cc6143':rose,0,6)
     })
     }
    }
    for(const z of [1.605,2.083,2.561])cupRack(40+sign*3,57.06,z,1.86,white)
   }
   for(const x of [36,37.5,42.5,44])pendant(x,56.49,2.09)
   for(const x of [52,54])pendant(x,48.95,2.09)
   const plaque=(x,y,z,r,a,c)=>at(x,y,a,()=>{
    const disk=(R,o,C)=>face(Array.from({length:32},(_,i)=>[R*cos(i*TAU/32),o,z+R*sin(i*TAU/32)]),C)
    disk(r,0,gold);disk(r-.026,-.008,c)
   })
   for(const [x,y,z] of [[40,47.813,2.66],[37.48,57.18,3.02]]){
    plaque(x,y,z,.30,0,'#E8B4B4')
    barName197(C.text(name,x,y-.022,h+z,.485,.166,'S',gold,null))
   }
   for(const [x,y,a] of [[22.628,49.2,half],[22.628,51.4,half],[57.38,50,-half],[57.38,52,-half]]){
    plaque(x,y,1.953,.492,a,pink)
    at(x,y,a,()=>panel(0,-.025,1.92,.46,0,.023,gold))
   }
   // 12/24 광수: 화장실 2칸이 진열대 앞에서 북동쪽 복도 옆으로 감. 진열대 앞 빈 자리 = 선물 상자 둥근 진열 섬(줄 설 자리 1.8 m 남김)
   {
    const gx=53,gy=46.5,tints=[pink,pist,cream,rose]
    entryBand([gx-.68,gx+.68],[gy-.68,gy+.68])
    dp.showcases.push([gx-.65,gy-.65,gx+.65,gy+.65])
    stain(gx,gy,1.05)
    turned(gx,gy,.02,.54,.07,gold,16)
    turned(gx,gy,.09,.5,.66,pist,16)
    turned(gx,gy,.75,.65,.045,white,20)
    turned(gx,gy,.795,.17,.30,white,12)
    turned(gx,gy,1.095,.31,.03,white,16)
    turned(gx,gy,1.125,.3,.008,gold,16)
    for(let j=0;j<8;j++){
     const t=j*TAU/8+.2,c=tints[j%4],big=j%2?.2:.24
     at(gx+.45*cos(t),gy+.45*sin(t),t,()=>{
      box(0,0,.797,big,big,.11,c)
      detail(2,()=>{
       box(0,0,.798,.03,big+.004,.113,gold);box(0,0,.798,big+.004,.03,.113,gold)
       orb(0,0,.925,.022,gold,0,5)
      })
     })
    }
    for(let j=0;j<4;j++){
     const t=j*TAU/4+.6,c=tints[(j+1)%4]
     at(gx+.2*cos(t),gy+.2*sin(t),t,()=>{
      box(0,0,1.134,.13,.13,.08,c)
      detail(2,()=>{box(0,0,1.135,.022,.134,.082,gold);box(0,0,1.135,.134,.022,.082,gold)})
     })
    }
    orchid(gx,gy,1.133)
    pendant(gx-.42,gy,2.18);pendant(gx+.42,gy,2.32)
    plant(50.98,46.5,0,.26,1.75,'#A7A266',true)
    // 화장실 칸의 카페 쪽 등 벽: 문은 북쪽 복도에만. 카페에서는 분홍 벽 + 낮은 선물 진열 선반만 보임
    C.text('장애인 · 가족 화장실 →',54.42,56.09,h+2.42,1.5,.2,'S','#F4F2EE','#1F2A44')
    counter(51.33,55.7,3.2,.4,white,white,gold)
    dp.showcases.push([51.33,55.7,54.53,56.1])
    for(let j=0;j<9;j++){
     const x=51.6+j*.333,c=tints[j%4],tall=j%3===1
     box(x,55.9,1.02,.2,.2,tall?.2:.1,c)
     detail(2,()=>{
      box(x,55.9,1.021,.03,.204,tall?.203:.103,gold);box(x,55.9,1.021,.204,.03,tall?.203:.103,gold)
     })
    }
    for(const x of [50.93,54.93])plant(x,55.86,0,.195,.62,'#A7A266')
    // 서쪽 날개 북쪽 빈 바닥: 남·여 화장실 문 맞은편 = 유모차 두는 곳(아이 층). 계단 벽에 붙여 길 3 m 남김
    flat(26.03,58.75,.031,.94,3.1,pist)
    for(const [x,y,w,d] of [[26.03,57.2,.94,.04],[26.03,60.3,.94,.04],[26.5,58.75,.04,3.1]])flat(x,y,.033,w,d,white)
    entryBand([25.56,26.5],[57.2,60.3])
    C.text('유모차 두는 곳',25.53,58.0,h+1.72,1.2,.2,'E','#F4F2EE','#1F2A44') // 12/25 F3: 6F 층 번호판(y 58.9~59.8)에 맞닿아 한 판처럼 보여 0.3 m 띄움
    for(const [y,c] of [[57.75,rose],[58.75,pist],[59.75,cream]])at(26.02,y,0,()=>{
     stain(0,0,.5)
     box(.02,0,.36,.46,.4,.2,c)
     box(-.17,0,.56,.1,.4,.34,c)
     box(-.1,0,.9,.3,.42,.03,c)
     detail(2,()=>{
      for(const v of [-.2,.2]){
       line(-.2,v,.9,-.36,v,1.02,.012,gold);line(.22,v,.36,.3,v,.1,.012,gold);line(-.1,v,.36,-.24,v,.1,.012,gold)
       orb(.3,v,.09,.09,black,0,8);orb(-.24,v,.09,.09,black,0,8)
      }
      line(-.36,-.2,1.02,-.36,.2,1.02,.014,gold)
     })
     detail(0,()=>{for(const v of [-.2,.2])for(const u of [.3,-.24])panel(u,v,0,.16,0,.18,black)})
    })
    // 12/27: 세 화분 모두 휜 북쪽 벽 속·밖에 있었음(옛 곧은 벽 자리) → 벽 안쪽으로(큰 화분 0.8 m(잎이 벽에 안 닿게), 낮은 화분 0.43 m)
    plant(25.95,northIn(25.95,.8),0,.24,1.7,'#A7A266',true)
    // 카페 앞 복도 동쪽 끝 모서리: 화분 둘(화장실 문 앞·소화기 앞은 비움)
    plant(56.3,northIn(56.3,.8),0,.26,1.8,'#A7A266',true)
    plant(55.45,northIn(55.45,.43),0,.2,.62,'#A7A266')
   }
   // 12/24 눈검사: 주문 → 픽업 → 반납. 쇼케이스 쪽 = 주문·계산, 커피 기계 쪽 = 픽업, 덱 문으로 나가는 길 서쪽 벽 = 반납 선반(기존 counter 부품)
   C.text('주문 · 계산',34.09,55.0,h+2.42,1.0,.2,'E','#F4F2EE','#1F2A44')
   C.text('픽업',34.09,51.3,h+2.42,.6,.2,'E','#F4F2EE','#1F2A44')
   counter(34.1,48.55,.45,1.3,white,white,gold)
   C.text('반납',34.09,49.2,h+1.72,.6,.2,'E','#F4F2EE','#1F2A44')
   menu('6F_디저트바_메뉴판',34.076,53.5,2,1.2,.8,pink,trim,['딸기 생크림 케이크  7,500','피스타치오 무스  8,000','마카롱 3개  6,000','밀크티  5,500'])
   views[f]=[...PLAN.world(40,52.577,h+1.367),.429,.237,7.81]
  }
  function lounge(){
   counter(35.40,52.2,.5,3.5,'#7A563C','#A97C52',copper)
   if(active&&C.scene)globalThis.SeasonStore40?.sheet(C.scene).serve(35.81,h+1.02,-54.94,half)
   works26(52.88,.48,[['waste',.25],['hand',.34],['sink2',.45],['ice',.42],['fridge',.6,'bar'],['wash',.36]])
   at(35.65,52.5,-half,()=>till26(0,0,1.022))
   rail26(54.74,55.3)
   // 바 위: 얼음판·셰이커·잔·병 = packs/facility26.js terrace(7), 탄산수 꼭지 = 뒤 냉장 작업대. 여기는 치즈 덮개 접시만
   at(35.65,55.53,half,()=>{turned(0,0,1.02,.14,.02,oak,16);box(-.04,.02,1.04,.09,.06,.045,'#F0CF6E');turned(.05,-.03,1.04,.04,.03,'#F6EED6',10);for(let j=0;j<4;j++)orb(-.05+j*.03,-.075,1.055,.014,'#6B3A5A',0,5)
    if(globalThis.Dining40){
     for(let i=0;i<4;i++){
      box(-.082+.022*i,.02,1.085,.003,.06,.001,'#D89E31')
      turned(-.073+.018*i,i%2?.027:.005,1.085,.004,.001,'#C6832A',6)
      if(i===0)turned(.05,-.03,1.07,.033,.002,'#EFD398',14)
      orb(.048+.022*cos(i*1.57),-.03+.022*sin(i*1.57),1.074,.004,'#669343',0,5)
     }
     line(-.045,-.059,1.059,.04,-.059,1.062,.003,'#6B793C')
    }
    clear26(0,0,1.04,.24,.24,.13,.13);turned(0,0,1.17,.02,.03,copper,8)})
   counter(53.75,57.95,3.5,.55,'#7A563C','#A97C52',copper)
   box(36.04,53.95,.23,.046,3.36,.042,copper)
   box(55.5,57.84,.23,3.36,.046,.042,copper)
   flat(35.97,53.95,.028,.034,3.5,amber,0,1)
   flat(55.5,57.88,.028,3.5,.034,amber,0,1)
   for(let j=0;j<4;j++){stool(36.5,52.8+.8*j,half);stool(54.3+.8*j,57.5,0)}
   for(let j=0;j<3;j++)pendant(35.65,52.4+j,2.12)/* 메뉴판 앞은 비움 */
   function cabinet(x,y,a,w,z0){
    dp.shelves.push([x,y,a,w,z0])
    at(x,y,a,()=>{
     for(let j=0;j<4;j++){
      const z=z0+.36*j
      if(z0===2.015&&z<2.6)continue
      box(0,-.094,z,w,.185,.04,'#7A563C')
      panel(0,-.008,z+.042,w,0,.318,'#E39B4F',0,1)
      const n=Math.floor(w/.226)
      for(let k=0;k<n;k++){
       const X=w*((k+.5)/n-.5)+.018*(rnd()-.5),Y=-.112,Z=z+.044,c=['#5A2E1E','#2E4A2E','#8A6A2A'][Math.floor(rnd()*3)],H=.156+.104*rnd()
      detail(0,()=>turned(X,Y,Z,.046,H,c,5,.028))
      detail(2,()=>{
       const R=.04+.018*rnd()
       turned(X,Y,Z,R,H*.65,c,9,R)
       turned(X,Y,Z+H*.16,R+.001,H*.30,k%3?'#DEC79B':'#362922',9)
       turned(X,Y,Z+H*.93+.038,.024,.015,k%2?copper:brass,8)
       turned(X,Y,Z+H*.65,R,.038,c,6,.024)
       turned(X,Y,Z+H*.65+.038,.022,H*.28,c,6)
       panel(X,Y-.025,Z+H*.93+.037,.047,0,.013,rnd()<.42?copper:brass)
       line(X-R*.55,Y-R*.8,Z+.036,X-R*.55,Y-R*.8,Z+H*.56,.005,'#B89B6A')
      })
      }
     }
    })
   }
   cabinet(34.047,53.505,half,2.41,1.20)
   cabinet(45.92,54.25,-half,3.5,1.91)
   // Continue the first cabinet above its menu. Never cross the staff doorway.
   cabinet(34.047,55.46,half,1.46,2.015)
   for(const x of [38.1,42.78])for(const y of [53.29,55.11,57.26]){
    table(x,y,.44,1.05,true)
    for(const j of [-1,1])for(const q of [-1,1])stool(x+j*.613,y+q*.302,j*half)
   }
   table(52.25,57.12,.309,.461)
   chair(51.62,57.12,-half);chair(52.88,57.12,half)
   for(const x of [23,37,43,57])plant(x,(x===23||x===57)?52.263:52.42,0,.195,.51,'#A7A266')
   menu('7F_노을바_메뉴판',34.09,55.3,1.9,1.05,1.4,plum,'#E39B4F',['노을 하이볼  12,000','자두 사워  13,000','무알코올 오미자 스프리츠  9,000','치즈 플레이트  18,000'])
   signFace('main',40,51.807,2.98,1.42,.43,'S',plum,copper,name,[],.62,true)
   views[f]=[...PLAN.world(40,54.42,h+1.376),.221,.224,6.065]
  }
  terrace();shell()
  if(inside){
   ;[market,library,dessert,lounge][i]()
   if(f>4)poster(46.48,58.548,'N')
   if(report.seats.some(v=>v.y>=58.5||v.x>=38.8&&v.x<=41.2||v.x>=29.55&&v.x<=33.95&&v.y>=40||v.x>=46.05&&v.x<=50.45&&v.y>=40||v.y>=52.5&&v.y<=55.5&&(v.x<29.55||v.x>50.45)))throw Error(f+'F 카페 통로 좌석 간섭')
   if(report.indoor!==[101,88,56,34][i])throw Error(f+'F 실내 좌석 '+report.indoor) // 12/27: 4층 125 → 101(4인 식탁 6개), 5층 112 → 88(4인 식탁 6개: 서쪽 방 2·가운데 2·동쪽 2), 6층 68 → 56(4인 식탁 3개) — 등진 의자 사이를 0.45 m 넘게 벌리느라 줄을 줄임(장부 30)
  }
  if(report.outdoor!==[20,30,30,28][i])throw Error(f+'F 정원 좌석 '+report.outdoor)
 }
 for(const [layer,b] of Object.entries(buffers)){
  if(!b.p.length)continue
  if(!exterior&&C.floor12>=4&&C.floor12<=7)b.i=b.i.map(l=>COURT26.trimIds([[b.p,3],[b.k,3],[b.s,4]],l,C.floor12,window.JYP_DATA.levels[C.floor12-1]-.4))
  const geo=new T.BufferGeometry(),[far,shared,near]=b.i.map(v=>v.length)
  geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(b.k,3))
  geo.setAttribute('finish12',new T.Float32BufferAttribute(b.s,4));globalThis.CourtRain38?.chairs(geo,b.chairs38);globalThis.CourtRain38?.greenery(geo)
  geo.setIndex(b.i[0].concat(b.i[1],b.i[2]));geo.computeVertexNormals();geo.computeBoundingSphere()
  geo.userData.court26=true // 위에서 이미 잘랐음. 다시 자르면 번호표(spans195·cells)가 어긋남
  const o=new T.Mesh(geo,material)
  o.userData.door195=!!b.door195;o.userData.spans195=b.door195
  // Retain the old art and all portal indices. Only submit occupied bins the eye can see.
  const I=geo.index,P=geo.attributes.position,fr=new T.Frustum(),M=new T.Matrix4()
  const cells=exterior?[]:b.i.map(indices=>{
   const cache=new Map(),v=new T.Vector3()
   for(let k=0;k<indices.length;k+=3){
    const id=indices[k],key=Math.floor(P.getX(id)/1.6)*10000+Math.floor(-P.getZ(id)/1.6)*100+Math.floor(P.getY(id)/2.5)
    let entry=cache.get(key)
    if(!entry)cache.set(key,entry={box:new T.Box3(),list:[]})
    for(let q=k;q<k+3;q++){entry.list.push(indices[q]);entry.box.expandByPoint(v.fromBufferAttribute(P,indices[q]))}
   }
   const bins=[...cache.values()]
   for(const b of bins){b.list=I.array.constructor.from(b.list);b.box.expandByScalar(globalThis.CourtRain38?.enabled()?1.12:.12)}
   return bins
  })
  let spatial=false
  const select=(fine,eye)=>{
   if(!eye||exterior){if(!spatial)geo.setDrawRange(fine?far:0,shared+(fine?near:far));return}
   spatial=true
   M.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
   C.scene.updateMatrixWorld();M.multiply(C.scene.matrixWorld);fr.setFromProjectionMatrix(M)
   let n=0
   const mode=2   // 확대·축소 어느 때나 같은 가구·화분(12/25)
   function append(list){
    for(const {box,list:ids} of list)if(fr.intersectsBox(box)){
     I.array.set(ids,n);n+=ids.length
    }
   }
   append(cells[1]);append(cells[mode])
   I.updateRange.offset=0;I.updateRange.count=Math.max(1,n);I.needsUpdate=true
   geo.setDrawRange(0,n)
   o.userData.submitted195=n/3
  }
  // 39 · cells and BufferGeometry now own the data. door195 is separate.
  if(globalThis.ANS_MEMORY39){b.p.length=b.k.length=b.s.length=0;for(const a of b.i)a.length=0}
  levels.push({select})
  o.onBeforeRender=(renderer,scene,camera)=>{if(!spatial)select(focused||(!exterior&&camera.isPerspectiveCamera))}
  globalThis.CourtRain38?.cafe(o,exterior)

  o.name='테라스 카페 '+(exterior?'4–7F':top+'F')+(layer==='roofLid'?' 천장':'')
  o.receiveShadow=true;o.castShadow=false
  C.layer(layer);C.add(o,true)
 }
 C.layer('roof')
 if(yardGlass27.length){ // 바깥 모습의 카페 유리벽: 한 장으로 묶은 맑은 유리
  const p=[];for(const [a,b,y,z,H] of yardGlass27)for(const [x,q] of [[a,z],[b,z],[b,z+H],[a,z],[b,z+H],[a,z+H]])p.push(x,q,-y)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  const o=new T.Mesh(g,GLASS26.mat(T));o.name='카페 유리벽 · 바깥 맑은 유리';C.add(o,true)
 }
 C.cafeLight(0,0,30)
 C.tally('cafeInside',seats.filter(q=>!q.outdoor).length)
 C.tally('cafeOutside',seats.filter(q=>q.outdoor).length)
 return {metrics:data,seats,navBlocks:blocks,update:C.cafeLight}
}

;
// A few of the cinema's original visitors. Resolve every pose against a real
// chair or beanbag. The coordinates below only select a seat, never create one.
function guests12(C,{exterior=false,floor=4}={}){
 C.guests12=[]
 C.guestMetrics={placed:0,visible:0,triangles:0}
 C.layer('roof')
 return null
}

;
// Reuse the live department shell/site and the selected storey. Only the
// crossing surfaces receive a local clipping plane. No stencil or per-frame CSG.
// The sloped weather rim descends beyond the southern edge of the 17F slab.
// Its inward glazing is only useful outside. Remove its two returns from
// this section's draw index, without altering any original facade vertices.
function cutGlazing17(source,base,south){
 const p=source.attributes.position,index=[]
 for(let i=0;i<p.count;i+=3){
  const bottom=Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))
  const z=Math.max(p.getZ(i),p.getZ(i+1),p.getZ(i+2))
  if(bottom>=base-.001&&z> -south+.002)continue
  index.push(i,i+1,i+2)
 }
 const clipped=source.clone();clipped.setIndex(index);return clipped
}
// R18. The top plane removes the next slab. Only tagged wall assemblies
// respond to the bearing. Furniture never supplies lid triangles.
// One immutable visibility mask per outline, never keep a live texture or a floor.
const spansByFloor26=new Map()
function sectionWorld12(C,floor){
 const base=window.JYP_DATA.levels[floor-1],height=C.section12.cut
 const minY=floor>7?Math.min(...sectionFloors12[floor-1].plate.flat().map(q=>q[1])):-12
 const midY=(minY+78)*.5
 const view=globalThis.FLOORVIEW.section18(base+1.2),enabled={value:1}
 const stats={walls:0,faces:[0,0,0,0],furniture:0,hanging:0,columns:0,ceiling:height,front:1.2,rear:3.6,objectLimit:Math.min(base+3.4,height-.2),objectLids:0}
 // 1F is authored at y=0; the measured paving and leaf datum in the
 // site group is +0.29. Register the site once, retaining all local heights.
 const datum1910=floor===1?S.children.filter(o=>o!==C.scene&&!o.isLight&&
   (o===building.root||o.name==='dept_yard'||o.name==='Plinth shadow'||
   o.name==='Ground • west road • plinth'||/^(road\/|Planting)/.test(o.name)||
   (o.isGroup&&Math.abs(o.position.y-.3)<.001))).map(o=>[o,o.position.y]):[]
 function register1910(outdoor){
  for(const [o,y] of datum1910){
   const v=y-(outdoor?0:.29)
   if(o.position.y!==v){o.position.y=v;o.updateMatrix();o.updateMatrixWorld(true)}
  }
 }
 const shell=building.root,room=new T.Plane(new V(0,-1,0),height),outer=room.clone()
 const glaze=building.wallMeshes[4],uncut=glaze.geometry
 const reduced=floor===17?cutGlazing17(uncut,base,Math.min(...sectionFloors12[16].plate.flat().map(q=>q[1]))):null
 // Up to 7F the courtyard's inner wall and its lit windows are not drawn below
 // the section. Leave out their bronze frames as well: same buffers, shorter index.
 const frames26=floor<8?shell.children.find(o=>o.name==='vc')?.geometry:null
 function courtFrames26(show){
  if(!frames26?.userData.court26?.length)return
  if(!show&&!frames26.userData.open26){
   const n=frames26.attributes.position.count,hide=new Uint8Array(n),list=[]
   for(const [first,count] of frames26.userData.court26)hide.fill(1,first,first+count)
   for(let i=0;i<n;i++)if(!hide[i])list.push(i)
   frames26.userData.open26=new T.BufferAttribute(new Uint32Array(list),1)
  }
  frames26.setIndex(show?null:frames26.userData.open26)
 }
 const cut=[room],wall=[outer],surfaces=new Set(),mask=new Map(),changed=new Map()
 const remember=o=>{if(o&&!mask.has(o))mask.set(o,o.visible)}
 for(const o of [cin11.street.scene,cin11.deck.scene,ambient,sun]){remember(o);o.visible=false}
 // a24 H: 층 보기 넓게 볼 때(폭 30 m 넘음) 바깥 길 시설물(가로등·표지 기둥 등 한 덩어리 3.2만 △)은 몇 화소라 숨김 — 화면 차이 0.02 %, 가까이 보면 그대로.
 const furniture24=S.getObjectByName('road/street furniture');remember(furniture24)
 // 옥상 점검 사다리: 지붕을 걷어 낸 층 보기에서 허공에 남지 않게 함께 숨김
 const ladders26=window.FableRoof24?.root;if(ladders26){remember(ladders26);ladders26.visible=false}

 // Groups 1..4 are fixed outward normals (+X,+Z,-X,-Z). For interior
 // partitions use their own room centre, never the changing orbit target.
 const group=(x,y,a,cx=40,cy=midY)=>{
  let nx=Math.sin(a),nz=Math.cos(a)
  if((x-cx)*nx+(cy-y)*nz<0){nx=-nx;nz=-nz}
  return globalThis.FLOORVIEW.wallGroup(nx,nz)
 }
 // 바깥 곡벽 모서리. 벽 조각의 법선은 45° 근처에서 동·남이 번갈아 나와 한 조각만 높게 남았다.
 // 벽과 바깥 껍데기(광고판 포함)를 같은 45° 선 하나로 나눈다. 값 = 측량 외곽선 꼭짓점의 |x|-|y|.
 const split26={south:-7.14,north:-6.65}
 const cornerSide26=(x,y)=>{
  const X=x-40,Y=midY-y,t=Math.abs(X)-Math.abs(Y)-(Y>0?split26.south:split26.north)
  if(Math.abs(X)<23||Math.abs(t)>4)return 0
  return t>0?(X>0?1:3):(Y>0?2:4)
 }
 const radial=(x,y)=>globalThis.FLOORVIEW.wallGroup(x-40,midY-y)
 const normal={E:1,S:2,W:3,N:4}
 // A1(12/23) 벽에 걸린 것(그림·안내판·경보함)은 그 벽과 같은 조건으로 숨김.
 // 전에는 층 가운데에서 본 방향(radial)을 쓰거나 값이 없어, 벽은 낮아졌는데 걸린 것만 허공에 남았음.
 // 전시실처럼 벽 안쪽에 마감면이 따로 서 있으면(그 면은 뒤에서만 안 보임) 마감면이 등지는 방향을, 아니면 벽의 방향을 씀.
 // 계단 손잡이(#8C6A43)는 계단과 함께 남김.
 const hosts26=[],skins26=[],pics26=[],rail26=linear11('#8C6A43')
 // 그림이 걸린 안벽은 그림의 뒤쪽에서 볼 때만 낮춘다. 방 가운데 기준으로 나누면 계단실·승강기 쪽 벽이 전시실에서 볼 때 낮아져 그림만 허공에 남았음(12/25)
 const picWall26=new Map()
 const tagSide26=t=>{
  if(!pics26.length)return group(t.x,t.y,t.a,t.cx,t.cy)
  const key=[t.x,t.y,t.a].join();if(picWall26.has(key))return picWall26.get(key)
  let side=0,both=false
  for(const p of pics26){
   const dx=t.x-p.x,dy=t.y-p.y
   if(Math.abs(Math.sin(t.a)*p.c-Math.cos(t.a)*p.s)>.05||Math.abs(dx*p.s-dy*p.c)>.45||Math.abs(dx*p.c+dy*p.s)>p.W+1.6)continue
   if(side&&side!==p.side)both=true
   side=p.side
  }
  if(side)(window.PIC26??=[]).push([+t.x.toFixed(1),+t.y.toFixed(1),+t.a.toFixed(2),group(t.x,t.y,t.a,t.cx,t.cy),side,both])
  const v=side&&!both?side:group(t.x,t.y,t.a,t.cx,t.cy);picWall26.set(key,v)
  return v
 }
 const parts26=(g,fn)=>{   // 면 묶음에서 꼭짓점을 같이 쓰는 조각마다 상자를 구함
  const p=g.attributes.position,ix=g.index.array,b=new T.Box3(),v=new V()
  let a=0,z=-1
  const flush=()=>{if(z<a)return;b.makeEmpty();for(let i=a;i<=z;i++)b.expandByPoint(v.fromBufferAttribute(p,i));fn(b,a,z)}
  for(let i=0;i<ix.length;i+=3){
   const lo=Math.min(ix[i],ix[i+1],ix[i+2]),hi=Math.max(ix[i],ix[i+1],ix[i+2])
   if(lo>z){flush();a=lo;z=hi}else z=Math.max(z,hi)
  }
  flush()
 }
 const fits26=o=>floor>7&&!!o.geometry?.attributes.tone10&&!!o.material.vertexShader?.includes('surface=n;localPos=P.xyz;')&&!!(o.userData.solid26||o.userData.parts26)
 if(floor>7){
  for(const q of sectionFloors12[floor-1].pictures20||[])if(q[4]!==null){
   const c=Math.cos(q[4]),s=Math.sin(q[4])
   pics26.push({x:q[1],y:q[2],c,s,W:q[5]*.5+.42,side:globalThis.FLOORVIEW.wallGroup(-s,-c)})
  }
  for(const g of Object.values(C.groups))for(const o of g.children){
   const t=o.userData.wall18
   if(!t||!o.userData.block||o.userData.header195||o.scale.y<1.8||o.position.y-o.scale.y*.5>base+1)continue
   const a=o.rotation.y+(o.scale.x<o.scale.z?Math.PI/2:0),x=o.position.x,y=-o.position.z,D=Math.min(o.scale.x,o.scale.z)*.5
   if(D<.2)hosts26.push({x,y,c:Math.cos(a),s:Math.sin(a),L:Math.max(o.scale.x,o.scale.z)*.5,D,side:normal[t]||(t.a!=null?tagSide26(t):group(x,y,a))})
  }
  C.scene.traverse(o=>{
   if(!fits26(o)||o.isInstancedMesh)return
   const N=o.geometry.attributes.normal
   parts26(o.geometry,(b,i)=>{
    const L=Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)*.5,nx=N.getX(i),nz=N.getZ(i)
    if(b.max.y>2.9&&b.min.y<2.4&&L>.05&&Math.abs(N.getY(i))<.01&&Math.abs(Math.hypot(nx,nz)-1)<.01)
     skins26.push({x:(b.min.x+b.max.x)*.5,y:-(b.min.z+b.max.z)*.5,nx,ny:-nz,L,side:globalThis.FLOORVIEW.wallGroup(-nx,-nz)})
   })
  })
 }
 // 바닥에 선 상자들. 그 위에 이어진 조각(찬장 문·선반 물건)은 벽에 걸린 것이 아님.
 const feet26=[]
 if(floor>7)for(const g of Object.values(C.groups))for(const o of g.children){
  if(!o.userData.block||o.userData.wall18||Math.abs(o.rotation.x)+Math.abs(o.rotation.z)>.01)continue
  const lo=o.position.y-o.scale.y*.5-base,top=lo+o.scale.y
  if(lo<.3&&top>.6&&o.scale.x<4&&o.scale.z<4&&o.scale.x+o.scale.z>.3&&Math.min(o.scale.x,o.scale.z)>.06)feet26.push([o.position.x,o.position.z,Math.cos(o.rotation.y),Math.sin(o.rotation.y),o.scale.x*.5+.03,o.scale.z*.5+.03,top])
 }
 const rests26=(b,c)=>feet26.some(([x,z,cs,sn,L,D,top])=>{
  const dx=c.x-x,dz=c.z-z
  return top>b.min.y-base-.06&&Math.abs(dx*cs-dz*sn)<L&&Math.abs(dx*sn+dz*cs)<D
 })
 // 반환: 12 + 방향(그 벽이 낮아지면 숨김), 32 + 방향(마감면처럼 뒤에서 볼 때만 숨김), 0(그대로)
 function mount26(b,text=false){
  const lo=b.min.y-base,hi=b.max.y-base
  if(!hosts26.length||hi<=1.22||lo>2.75)return 0
  const x=(b.min.x+b.max.x)*.5,y=-(b.min.z+b.max.z)*.5,ex=(b.max.x-b.min.x)*.5,ey=(b.max.z-b.min.z)*.5
  for(const p of pics26){
   const dx=x-p.x,dy=y-p.y,v=dx*p.s-dy*p.c,thin=ex*Math.abs(p.s)+ey*Math.abs(p.c)
   // 그림 뒤판은 바닥부터 천장까지 한 장(두께 1 cm)이라 그림과 같이 숨김
   if(v>-.4&&v<.3&&Math.abs(dx*p.c+dy*p.s)<p.W&&thin<.2&&(lo>=.3||thin<.015&&thin>.001))return 32+p.side
  }
  // 화장실 거울·선반은 세면대와 한 벌이라 그대로 둠
  if((C.wc13||[]).some(r=>(r.rooms||[r]).some(({bounds:q})=>q&&x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])))return 0
  if(lo<.6||hi>2.95||hi<1.43&&lo>1&&!text)return 0   // 소화전·소화기함 윗부분(1~1.42 m)은 낮춘 벽에 그대로 둠
  let best=.2,side=0
  for(const w of skins26){
   const dx=x-w.x,dy=y-w.y,thin=ex*Math.abs(w.nx)+ey*Math.abs(w.ny)
   if(thin>.17||Math.abs(dx*w.ny-dy*w.nx)>w.L+.03)continue
   const gap=dx*w.nx+dy*w.ny-thin
   if(gap>-.06&&Math.abs(gap)<best){best=Math.abs(gap);side=w.side}
  }
  if(side)return 32+side
  best=.17
  for(const w of hosts26){
   const dx=x-w.x,dy=y-w.y,thin=ex*Math.abs(w.s)+ey*Math.abs(w.c)
   if(thin>.17||Math.abs(dx*w.c+dy*w.s)>w.L+.03)continue
   const gap=Math.abs(dy*w.c-dx*w.s)-thin-w.D
   if(gap>-.3&&Math.abs(gap)<best){best=Math.abs(gap);side=w.side}
  }
  return side?12+side:0
 }
 // 11~13층 진열·마감 묶음은 재질이 따로라 section18 값이 없었음. 면(또는 상자)마다 같은 값을 넣음.
 // 바닥에 선 가구(같은 번호에 바닥 가까운 조각이 있음)의 윗부분은 벽에 걸린 것이 아니므로 그대로 둠.
 const standing26=new Set()
 // 문 위 비상구 표지는 문과 한 몸(문은 낮아지지 않음)이라 벽이 낮아져도 그대로 보임
 // 11·12층 장애인 화장실의 세면대·거울·기저귀 갈이대는 벽 너머 전시실 그림에 딸린 것으로 잡혀 같이 사라졌음. 방 안 기구는 그대로 둠
 const wet26=new Set((sectionFloors12[floor-1]['unit'+floor]?.items||[]).filter(([,q])=>/화장실/.test(q.room)&&/^(sink|steel|toilet|grab)$/.test(q.kind)).map(([j])=>j))
 const exits26=new Set((sectionFloors12[floor-1]['unit'+floor]?.signals||[]).filter(([,q])=>q.kind==='exitsign').map(([j])=>j))
 // 8층 창고(x 11.4~14.2, y 6~8) 바깥 흰 마감판: 벽만 1.2 m로 낮아지고 판은 그대로라, 문 위만 뚫려 잔디가 보였음 → 판도 벽과 같이 낮춤(12/25 눈검사 I2)
 function panel26(o){
  const g=o.geometry,N=g.attributes.normal,m=o.material
  if(o.isInstancedMesh||!g.index||!N||!m.vertexShader?.includes('surface=n;localPos=P.xyz;'))return false
  const lift=o.getWorldPosition(new V()).y,ids=new Uint8Array(N.count);let n=0
  parts26(g,(b,i,z)=>{
   const x=(b.min.x+b.max.x)*.5,y=-(b.min.z+b.max.z)*.5,nx=N.getX(i),nz=N.getZ(i),off=b.max.y>base?0:base
   if(o.name==='8F · fire'){   // 그 벽에 걸린 비상벨·표지: 벽이 낮아지면 숨김
    if(x<10.9||x>14.7||y<5.9||y>8.5||b.min.y+off-base<1)return
    const W=Math.abs(x-11.4),E=Math.abs(x-14.16),S=Math.abs(y-7.98),k=Math.min(W,E)<.2?Math.min(W,E):S   // 상자 여섯 면이 한 벽으로 같이 숨게
    if(k<.5){ids.fill(4+(k===W?globalThis.FLOORVIEW.wallGroup(-1,0):k===E?globalThis.FLOORVIEW.wallGroup(1,0):globalThis.FLOORVIEW.wallGroup(0,-1)),i,z+1);n++}
    return
   }
   if(x<11.3||x>14.3||y<6||y>8.1||b.max.y+off-base<2.5||Math.min(b.max.x-b.min.x,b.max.z-b.min.z)>.06||Math.abs(Math.hypot(nx,nz)-1)>.02)return
   if((x-12.78)*nx-(y-7)*nz<0)return   // 방 안쪽을 보는 면은 그대로(벽이 낮아질 때는 등지고 있음)
   ids.fill(globalThis.FLOORVIEW.wallGroup(nx,nz),i,z+1);n++
  })
  if(!n)return false
  g.setAttribute('pan26',new T.BufferAttribute(ids,1));stats.panels26=n
  patch(m,'panel26',sh=>{uniforms(sh)
   sh.vertexShader=header+'attribute float pan26;\n'+sh.vertexShader.replace('surface=n;localPos=P.xyz;',`
    if(s18On>.5&&pan26>4.5){if(s18Side(pan26-4.)<.5)P.xyz=vec3(0.,-900.,0.);}
    else if(s18On>.5&&pan26>.5){float y0=s18Base-${lift.toFixed(3)},h=P.y-y0;if(h>1.2)P.y=y0+1.19+mix(.03,2.4,s18Side(pan26))*(min(h,3.6)-1.2)/2.4;}
    surface=n;localPos=P.xyz;`)})
  return true
 }
 function fit26(o){
  const g=o.geometry,lift=o.parent.position.y,b=new T.Box3(),v=new V(),p=g.attributes.position
  const ids=o.isInstancedMesh?null:new Uint8Array(p.count),ix=g.index?.array
  const solve=(q,measure,write)=>{
   b.makeEmpty();measure();b.min.y+=lift;b.max.y+=lift
   if(q.row>=0&&b.min.y<base+.3)standing26.add(q.row)
   const k=exits26.has(q.row)||wet26.has(q.row)||ids&&b.max.y-base>2.9?0:mount26(b)   // 벽 마감면 자체는 그대로
   tagged26.push([q.row,k,write,o.name.endsWith('fire')||exits26.has(q.row)])
  }
  if(!ids)for(const q of o.userData.solid26)solve(q,()=>{
   for(let i=0;i<8;i++)b.expandByPoint(v.set(i&1?.5:-.5,i&2?.5:-.5,i&4?.5:-.5).applyMatrix4(q.m))
  },k=>{q.fvw=k;if(q.last>=0)g.attributes.fvw.setX(q.last,k)})
  else{
   for(const q of o.userData.parts26)solve(q,()=>{
    for(let i=q.start;i<q.start+q.len;i++)b.expandByPoint(v.fromBufferAttribute(p,ix[i]))
   },k=>{for(let i=q.start;i<q.start+q.len;i++)ids[ix[i]]=k})
   g.setAttribute('fvw',new T.BufferAttribute(ids,1))
  }
 }
 const tagged26=[]
 const tagFits26=()=>{
  const rows=new Map()   // 한 안내판의 가는 테두리까지 같이
  for(const [row,k,,fire] of tagged26)if(k&&row>=0&&!fire&&!standing26.has(row))rows.set(row,k)
  for(const [row,k,write,fire] of tagged26){
   const v=standing26.has(row)?0:k||(fire?0:rows.get(row)||0)
   if(v)write(v)
  }
  tagged26.length=0
 }
 // 보는 방향이 그 면의 뒤쪽인지(마감면이 안 보이는 것과 똑같은 조건)
 const behind26=`
  bool s18Behind(float side){
   vec2 eye=vec2(viewMatrix[0][2],viewMatrix[2][2]);
   return (side<1.5?eye.x:side<2.5?eye.y:side<3.5?-eye.x:-eye.y)>0.;
  }
 `
 function fitShader26(sh){
  uniforms(sh)
  sh.vertexShader=header+behind26+'attribute float fvw;varying float s18Hide;\n'+sh.vertexShader.replace('surface=n;localPos=P.xyz;',`
   s18Hide=0.;
   if(s18On>.5&&fvw>.5){
    float k=floor((fvw-1.)*.25),s=s18Side(fvw-4.*k);
    if(fvw>32.5?s18Behind(fvw-32.):k>2.5&&s<.5)s18Hide=2.;
   }
   surface=n;localPos=P.xyz;`)
  sh.fragmentShader='varying float s18Hide;\n'+sh.fragmentShader.replace('void main(){','void main(){\n   if(s18Hide>1.)discard;')
 }
 // 내려가는 계단은 바닥 밑 한 층 깊이의 통 속에 있다. 층 보기에서는 그 통을 계단 구멍으로 들여다보이는 만큼만 그린다.
 // (구멍을 지나지 않는 눈길은 실제로는 바닥판에 막힌다. 그대로 두면 유리벽 너머로 바닥 밑에 매달린 상자가 보인다.)
 const wells26=floor>2?(C.section12.stair1910||[]).flatMap(s=>s.down?s.opening:[]).map(([x,z,u,v])=>new T.Vector4(x-260,z-18,u-260,v-18)):[]
 function code(o,layer,b,d,c){
  const data=o.userData,tag=data.wall18
  if(data.cinemaStair1910)return 31
  if(data.stair27)return 0
  if(data.wallSign197)return 20+(globalThis.ANSsign197.sideOf(data.signYaw197)||5)
  if(data.stair26)return wells26.length&&b.min.y<base-.03?40:0/* 계단·난간은 앞벽 낮춰 보기에서 자르지 않음(잘리면 난간 토막이 떠 보임) */
  if(data.door195||data.keep26)return 0/* keep26: 판이 남는 간판은 글자도 남김 */
  if(data.low26)return 26   // 15층: 벽·문이 늘 1.2 m라 그 위 표지는 단면에서 늘 숨김
  // 15층은 벽이 늘 1.2 m: 벽 윗부분에 걸린 작은 안내판·글자·손잡이등은 벽 없이 떠 보이므로 단면에서 숨김(12/25 눈검사 I2)
  if(floor===15&&layer==='slice'&&!data.cabin18&&!data.stair18&&b.min.y>=base+1.24&&d.y<1&&Math.max(d.x,d.z)<1.4&&!rests26(b,c))return 26
  if(data.cabin18||data.stair18||data.column18||data.row||data.articulated||data.cinemaSeat||layer.endsWith('Lid')){
   if(data.column18)stats.columns++
   return 0
  }
  if(b.max.y<=base+1.199||b.min.y>=height)return 0
  const x=c.x,y=-c.z,high=layer==='high'&&floor===2
  // 4관 뒷문 벽(y 15)과 문 안쪽 가림벽: 바닥이 +10.75 m라 2층 기준(+7 m)으로 낮추면 벽은 통째로 사라지고 문만 남았음(12/25)
  if(high&&tag&&x>49.8&&x<60.2&&y>14.9&&y<17&&(tag==='S'||b.min.y>10.6))return 0
  const facing=o.rotation.y+(data.block&&o.scale.x<o.scale.z?Math.PI/2:0)
  if(tag?.north41)return data.header195?26:27
  if(tag?.still26)return 0
  let side
  const corner26=tag?.outer&&floor<8?cornerSide26(tag.x,tag.y):0
  if(normal[tag])side=normal[tag]
  else if(corner26)side=corner26
  else if(tag?.a!=null)side=tagSide26(tag)
  else if(tag)side=group(x,y,facing)
  // Glazing returns and the narrow bronze pilasters of the main lobby.
  else if(layer==='entry'&&data.block&&d.y>1.7&&Math.abs(Math.abs(x-40)-5)<.41)
   side=x<40?3:1
  else if((layer==='low'||layer==='high')&&data.block&&d.y>3.3&&Math.min(d.x,d.z)<.2&&y>13&&y<46)
   side=group(x,y,facing)
  else if(layer==='main'&&data.block&&Math.abs(x-49.92)<.055&&y>=13&&y<=36.4&&d.x<.09&&b.max.y>=2.6)side=1
  else if(layer==='main'&&data.block&&d.y>3.5&&y>10&&y<=12&&Math.min(d.x,d.z)<.2)side=group(x,y,facing)
  if(side){
   stats.walls++;stats.faces[side-1]++
   // A lintel and its facing disappear as one unit. Never compress them over a void.
   if(data.header195||b.min.y>=base+2.19&&d.y>.24&&d.y<2.55)return 4+side
   return (high?16:0)+side
  }
  if(hosts26.length&&Math.abs((o.material.color?.r??1)-rail26.r)>.002){
   const hung=d.y<.06?0:mount26(b,data['unit'+floor+'Text'])
   if(hung&&!rests26(b,c)){stats.hanging++;return hung}
  }
  // Stacked auditorium seating, steel stair flights, projection booths
  // and screen surrounds follow the ceiling of the selected storey.
  if((layer==='main'||layer==='low'||layer==='high')&&
      (y>=12.8&&x>=22.3&&x<50.5||layer==='high'&&x>=50&&y>=12.7&&y<=37.7))return 0
  if(!data.block&&o.geometry.type!=='PlaneGeometry'&&o.geometry.type!=='CylinderGeometry'&&o.geometry.type!=='SphereGeometry')return 0
  const top=b.max.y-base,lo=b.min.y-base
  if(lo>2.2&&d.y<1.55&&Math.max(d.x,d.z)>.35){
   stats.hanging++
   return 12+radial(x,y)
  }
  if(top>2.2&&lo<3.4){
   stats.furniture++
   return 8+radial(x,y)
  }
  return 0
 }
 C.section18={code,group,uniforms:{s18Scale:view.W.U.fvS,s18On:enabled}}   // 14층 직원 층: 제 재질(한 장)도 같은 값으로 앞벽을 낮춤
 // One byte per vertex. The first pass packs the ID into both LODs.
 // The second handles the cafe and yard, which own pre-indexed meshes.
 function liveTags(o){
  const g=o.geometry,p=g.attributes.position
  if(g.attributes.fvw)return true
  if(!g.attributes.finish12&&!g.attributes.finishYard)return false
  const ids=new Uint8Array(p.count)
  if(g.attributes.finish12){
   const front=40+4*(floor-4),south=x=>floor===6&&Math.abs(x-40)>10.44?40:front
   // 꼭짓점마다 따로 값을 주면 모서리 꼭짓점만 다른 벽 값이 되어, 한쪽 끝만 낮아진 비스듬한 벽이 됐음(12/25 눈검사) → 면(네모)마다 통째로 한 값
   const tag12=(b,u,v)=>{
    if(b.max.y-base<.001)return
    const x=(b.min.x+b.max.x)*.5,l=b.min.x,r=b.max.x,s=-b.max.z,n=-b.min.z,near=(a,c,q,t)=>Math.abs(a-q)<t&&Math.abs(c-q)<t
    // 두 띠에 다 드는 작은 면(벽 끝)은 긴 쪽 방향으로
    const S=near(s,n,south(x),.13)&&r>22.39&&l<57.6,N=near(s,n,62,.16),W=near(l,r,22.5,.15)||floor===4&&near(l,r,29.6,.09)&&s>42&&n<52,E=near(l,r,57.5,.15)
    const k=(S||N)&&(W||E)&&n-s>r-l?W?3:1:S?2:N?4:W?3:E?1:0
    if(k)for(let q=u;q<=v;q++)if(p.getY(q)-base>=.001)ids[q]=k
   }
   if(g.index)parts26(g,tag12)
   else{const b=new T.Box3(),v=new V();for(let i=0;i+2<p.count;i+=3){b.makeEmpty();for(let q=0;q<3;q++)b.expandByPoint(v.fromBufferAttribute(p,i+q));tag12(b,i,i+2)}}
  }else{
   // The tree canopy starts above 3.4 m. Fit the entire tree to that
   // envelope in section view while keeping its planter and roots fixed.
   const targets=new Float32Array(p.count)
   for(const [a,b] of o.userData.roof13?.treeRanges||[]){
    let hi=-Infinity
    for(let j=a;j<b;j++)hi=Math.max(hi,p.getY(j))
    if(hi<=base+2.2)continue
    ids.fill(8+radial(p.getX(a),-p.getZ(a)),a,b)
    if(hi>stats.objectLimit){
     const root=base+.6,r=(stats.objectLimit-root)/(hi-root)
     for(let j=a;j<b;j++)if(p.getY(j)>root)targets[j]=root+(p.getY(j)-root)*r
     stats.crowns=(stats.crowns||0)+1
    }
   }
   g.setAttribute('treeY18',new T.BufferAttribute(targets,1))
  }
  for(const [a,b] of o.userData.spans195||[])ids.fill(0,a,b)
  g.setAttribute('fvw',new T.BufferAttribute(ids,1))
  return true
 }
 const original=new Map()
 function patch(m,name,fn){
  if(original.has(m))return
  const before=m.onBeforeCompile,cache=m.customProgramCacheKey,key=cache.call(m)
  original.set(m,{before,cache,side:m.side})
  m.onBeforeCompile=function(sh,r){before.call(this,sh,r);fn(sh)}
  m.customProgramCacheKey=()=>key+'|section18-'+name
  m.needsUpdate=true
 }
 function uniforms(sh){
  sh.uniforms.s18Scale=view.W.U.fvS
  sh.uniforms.s18Base={value:base}
  sh.uniforms.s18On=enabled
  sh.uniforms.sign197=globalThis.ANSsign197.show
 }
 const header=`
  uniform vec4 s18Scale;
  uniform float s18Base,s18On,sign197;
  float s18Side(float dir){
   return dir<1.5?s18Scale.x:dir<2.5?s18Scale.y:dir<3.5?s18Scale.z:s18Scale.w;
  }
 `
 // 2층은 11.75 m에서 자르는데 4관 뒷문 앞 승강장은 바닥이 10.75 m → 벽·문·유리 난간·철계단이 바닥 위 1 m에서 뚝 잘렸음(12/25).
 // 이 자리만 자르는 높이를 올림. [x, y, X, Y](도면 자리)와 높이: 승강기 / 철계단이 닿는 승강장(위 영사실 바닥 밑) / 4관 뒷벽·가림벽 / 철계단과 난간
 const raised26=floor===2?[[53.9,9.6,58.6,12.7997],[52.47,12.1,59.1,14.9297],[49.8,14.9297,60.2,15.08],[49.8,15.08,60.2,17],[49.1,12.1,52.47,14.9297]]:[],raisedTop26=[13.41,13.08,13.55,13.36,14.4]
 C.raised26=raised26.map((r,i)=>[...r,raisedTop26[i]])   // tools/cut_check.py 가 읽음
 function packShader(sh,trees=false){
  uniforms(sh)
  const well26=!trees&&wells26.length
  if(well26)sh.uniforms.s18Wells={value:wells26}
  if(!trees&&raised26.length)sh.uniforms.s18Raised={value:raised26.map(r=>new T.Vector4(...r))}
  sh.vertexShader=header+behind26+(trees?'attribute float treeY18;\n':'')+'attribute float fvw; varying vec2 s18Mask;\n'+(well26?'varying vec3 s18Well;\n':'')+(!trees&&raised26.length?'varying vec3 s18At;\n':'')+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   s18Mask=vec2(0.);
   ${well26?`s18Well=vec3(0.,0.,-1.);
   if(fvw>39.5){
    // 이 점에서 눈 쪽으로 간 선이 바닥 높이를 지나는 자리
    float below=s18Base-transformed.y;
    vec3 eye=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    if(s18On>.5)s18Well=vec3(transformed.xz+eye.xz*below/max(eye.y,.02),below);
   }else `:''}if(fvw>32.5){
    if(s18On>.5&&s18Behind(fvw-32.))s18Mask.x=2.;
   }else if(fvw>30.5){
    // Cut the first-floor stair at the same projected height as the
    // foreground walls. Discard fragments instead of flattening the treads.
    ${floor===1?'if(s18On>.5)s18Mask.y=transformed.y+2.2-2.4*min(min(s18Scale.x,s18Scale.y),min(s18Scale.z,s18Scale.w));':''}
   }else if(fvw>26.5){
    // 하단과 상단을 함께 낮추되 실제 실내와 천장 보기는 원높이.
    float z41=transformed.y-s18Base;
    if(s18On>.5&&z41>1.2)transformed.y=s18Base+1.196+.034*min((z41-1.2)/2.4,1.);
   }else if(fvw>25.5){
    if(s18On>.5)s18Mask.x=2.;
   }else if(fvw>20.5){
    // Wall lettering, brackets and halos use the same side code on both LODs.
    if(sign197<.5 || (s18On>.5 && fvw<24.5 && s18Side(fvw-20.)<.999))s18Mask.x=2.;
   }else if(s18On>.5&&fvw>.5){
    float k=floor((fvw-1.)*.25);
    float scale=s18Side(fvw-4.*k);
    float datum=s18Base+(k==4.?1.:0.);
    ${trees?'if(treeY18>0.)transformed.y=treeY18;':''}
    float h=transformed.y-datum;
    // A24 점묘(광수 12/20): 키 큰 가구(k==2)도 점 지우기(디더) 대신 벽(k==0)처럼 1.2 m 위를 눌러 낮춤. 3.4 m 위 버림은 그대로(y).
    if(k==0.||k==2.||k==4.){
     if(k==2.)s18Mask.y=h;
     // L2 12/20: 눌러 낮춘 윗면끼리 0.4 cm 안에 겹쳐 깜빡이던 줄무늬(낮은 벽 윗면 흰 점선) — 남는 높이 차를 3.4 cm로(맨 위 1.23 m)
     // 12/27 번쩍임: 갈색 벽 머리(위 4.6 cm)도 0.65 mm로 눌려 그 밑 크림색 벽 윗면이 각도 따라 비쳤음 → 머리만 1 cm 더 올림(화면 반의반 점)
     if(h>1.2)transformed.y=datum+1.196+mix(.034,2.404,scale)*(min(h,3.6)-1.2)/2.4+.01*(1.-scale)*clamp((h-3.5545)/.0455,0.,1.);
    }else if(scale<.5)s18Mask.x=2.;
   }
   ${!trees&&raised26.length?'s18At=transformed;':''}
  `)
  sh.fragmentShader='varying vec2 s18Mask;\n'+(!trees&&raised26.length?'varying vec3 s18At;uniform vec4 s18Raised['+raised26.length+'];uniform float s18On;\n':'')+(well26?'varying vec3 s18Well;uniform vec4 s18Wells['+wells26.length+'];\n':'')+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(s18Mask.x>1.||s18Mask.y>3.4001)discard;
   ${!trees&&raised26.length?`if(s18On>.5&&s18At.y>${height.toFixed(3)}){
    float top=0.;
    ${raised26.map((r,i)=>`{vec4 r=s18Raised[${i}];if(top==0.&&s18At.x>=r.x&&s18At.x<=r.z&&-s18At.z>=r.y&&-s18At.z<=r.w)top=${raisedTop26[i].toFixed(3)};}`).join('\n    ')}
    if(s18At.y>top)discard;
   }`:''}
   ${well26?`if(s18Well.z>.004){
    bool open=false;
    for(int i=0;i<${wells26.length};i++){vec4 r=s18Wells[i];if(s18Well.x>r.x-.012&&s18Well.x<r.z+.012&&s18Well.y>r.y-.012&&s18Well.y<r.w+.012)open=true;}
    if(!open)discard;
   }`:''}
  `)
 }
 // The exterior batch spans all storeys. Cutting its upper triangles by
 // fragment height avoids squeezing an entire facade into one floor.
 function facadeShader(sh,corner=false){
  uniforms(sh)
  // 1층은 새 매장 벽 높이까지만(그 위로 겉 쇼윈도 옆면이 막대처럼 솟던 것)
  sh.uniforms.s18Rear=floor===1&&window.Show18?window.Show18.state.rear:{value:2.4}
  sh.uniforms.s18Centre={value:new T.Vector2(18-midY,78-midY)}
  sh.vertexShader='varying vec3 s18World;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 s18p=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    s18p=instanceMatrix*s18p;
   #endif
   s18World=(modelMatrix*s18p).xyz;
  `)
  sh.fragmentShader=header+'uniform float s18Rear;uniform vec2 s18Centre; varying vec3 s18World;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(s18On>.5&&s18World.y>s18Base+1.2){
    vec2 d=s18World.xz-vec2(300.,s18Centre.x);
    float s=abs(d.x)-abs(d.y)>(d.y>0.?${split26.south.toFixed(2)}:${split26.north.toFixed(2)})?(d.x>0.?1.:3.):(d.y>0.?2.:4.);
    float low26=s18Side(s);
    ${corner?'if(abs(abs(d.x)-abs(d.y))<14.)low26=min(low26,min(s18Side(d.x>0.?1.:3.),s18Side(d.y>0.?2.:4.)));':''}   // 모서리 중정 창은 옆 벽이 낮아지면 같이 숨김
    if(s18World.y>s18Base+1.2+s18Rear*low26)discard;
   }
  `)
 }
 // Mask only the surveyed wells in the site grass, the plinth bottom
 // and the contact-shadow sheet. All three revert on exit from this floor.
 let span193=null
 function siteSpan193(){
  // Intersections of the original 300-vertex contour with horizontal rows.
  // A texel stores both ends of each linear interval. No scene-sized mask.
  const outline=window.JYP_DATA.outer,a=new Float32Array(2048*4)
  for(let i=0;i<2048;i++){a[4*i]=a[4*i+2]=100;a[4*i+1]=a[4*i+3]=-100}
  for(let i=0;i<outline.length;i++){
   let [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length]
   if(y>v){[x,u]=[u,x];[y,v]=[v,y]}
   if(v===y)continue
   for(let j=Math.ceil((y+12)*20);j<=Math.floor((v+12)*20);j++){
    const X=x+(u-x)*(j/20-12-y)/(v-y),idx=4*j
    a[idx]=Math.min(a[idx],X);a[idx+1]=Math.max(a[idx+1],X)
   }
  }
  for(let i=0;i<2047;i++){a[4*i+2]=a[4*i+4];a[4*i+3]=a[4*i+5]}
  const m=new T.DataTexture(a,2048,1,T.RGBAFormat,T.FloatType)
  m.minFilter=m.magFilter=T.NearestFilter;m.needsUpdate=true
  return m
 }
 // Candidate sets for the actual shaft rectangles. Exact floating-point
 // boundary comparisons follow the lookup. Most pixels test no rectangle.
 function wellGrid22(cuts){
  const nx=128,ny=128,list=Array.from({length:nx*ny},()=>[])
  let width=1
  for(const r of cuts)for(let z=Math.floor(r.y)+83;z<=Math.floor(r.w)+85;z++){
   for(let x=Math.floor(r.x)-237;x<=Math.floor(r.z)-235;x++){
    if(x<0||z<0||x>=nx||z>=ny)return null
    width=Math.max(width,list[z*nx+x].push(r))
   }
  }
  if(width>6)return null
  const dst=new Float32Array(nx*ny*4*width)
  for(let i=0;i<list.length;i++)for(let j=0;j<list[i].length;j++)list[i][j].toArray(dst,4*(i*width+j))
  const tex=new T.DataTexture(dst,nx*width,ny,T.RGBAFormat,T.FloatType)
  tex.minFilter=tex.magFilter=T.NearestFilter;tex.needsUpdate=true
  return {tex,width}
 }
 let grid22
 // Fast path only while rebuilding an orthographic 2F cell. The depth
 // target is exactly the same size and uses the same section and camera.
 // Retain a tolerance at common edges and the original shader for all
 // potentially visible fragments. Never use a previous camera's depth.
 function skipHidden22(sh,wall=false){
  sh.uniforms.useFront22=wall?C.nearFront22:C.useFront22
  sh.uniforms.front22=C.front22
  sh.fragmentShader='uniform bool useFront22;uniform highp sampler2D front22;\n'+sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,head=>head+`
    if(!useFront22 || gl_FragCoord.z<=texelFetch(front22,ivec2(gl_FragCoord.xy),0).x+.000002){
  `)
  const p=sh.fragmentShader.lastIndexOf('}')
  sh.fragmentShader=sh.fragmentShader.slice(0,p)+'} else {discard;}'+sh.fragmentShader.slice(p)
 }
 function wells(){
  if(floor>3)return
  const cuts=typeof lifts18==='undefined'?[]:lifts18.footprints(floor+'F').map(a=>new T.Vector4(...a))
  // On 1F cut both site meshes through the same holes as the stair slab.
  if(floor===1)for(const stair of C.section12.stair1910||[]){
   for(const rect of stair.opening)cuts.push(new T.Vector4(...rect))
  }
  if(!cuts.length)return
  if(floor===2)grid22=wellGrid22(cuts)
  // register1910 lowers the site by 29 cm. Identify the lawn in local Y.
  const height19=floor===1?'s19Height=position.y;':'s19Height=(modelMatrix*vec4(position,1.)).y;'
  for(const name of ['Ground • west road • plinth','Plinth shadow']){
   const o=S.getObjectByName(name)
   if(!o)continue
   const lawn193=name==='Ground • west road • plinth'
   if(lawn193)span193=siteSpan193()
   patch(o.material,(floor===1?'well1912':floor===2?'well22/'+(grid22?.width||0)+'/':'well193')+(+lawn193)+'/'+cuts.length,sh=>{
    if(lawn193){
     sh.uniforms.span193={value:span193}
     sh.fragmentShader='uniform highp sampler2D span193;\n'+sh.fragmentShader
    }
    const m=grid22?.width
    if(m)sh.uniforms.rect22={value:grid22.tex}
    else sh.uniforms.s18Rects={value:cuts}
    const declarations=m?'uniform highp sampler2D rect22;':'uniform vec4 s18Rects['+cuts.length+'];'
    sh.vertexShader='varying vec2 s18XZ; varying float s19Height;\n'+sh.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/,s=>s+'\ns18XZ=(modelMatrix*vec4(position,1.)).xz;'+height19+'\n')
    sh.fragmentShader='varying vec2 s18XZ; varying float s19Height; '+declarations+'\n'+sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,s=>s+`
     ${lawn193?`
     // The lawn is only 5 cm below the foyer. Keep it outside the slab.
     vec2 c19=vec2(s18XZ.x-260.,18.-s18XZ.y);
     if(abs(s19Height+.05)<.002 && c19.y>=-11.95 && c19.y<78.
        && (abs(c19.x-40.)>=5. || c19.y>=4.)){
      float j19=(c19.y+12.)*20.;
      vec4 slice19=texelFetch(span193,ivec2(int(j19),0),0);
      vec2 ends19=mix(slice19.xy,slice19.zw,fract(j19));
      if(c19.x>=ends19.x && c19.x<=ends19.y)discard;
     }
     `:''}
     ${m?`ivec2 q22=ivec2(floor(s18XZ))-ivec2(236,-84);
      if(all(greaterThanEqual(q22,ivec2(0)))&&all(lessThan(q22,ivec2(128))))
      for(int i=0;i<${m};i++){
       vec4 r=texelFetch(rect22,ivec2(q22.x*${m}+i,q22.y),0);
       if(r.x==0.)break;`:`for(int i=0;i<${cuts.length};i++){
       vec4 r=s18Rects[i];`}
      if(all(greaterThanEqual(s18XZ,r.xy))&&all(lessThanEqual(s18XZ,r.zw)))discard;
     }
    `)
    if(floor===2)skipHidden22(sh)
   })
  }
  stats.wells=cuts.length
 }
 const bounds=[]
 for(const o of shell.children){
  remember(o)
  const g=o.geometry
  if(!g)continue
  if(!g.boundingBox)g.computeBoundingBox()
  bounds.push([o,o.isInstancedMesh?-5:g.boundingBox.min.y,o.isInstancedMesh?99:g.boundingBox.max.y])
 }
 const facades=new Set()
 const cap195=[new T.Plane(new V(0,-1,0),base-.019)]
 const wall195=new Set(building.wallMeshes)
 const band195=[outer,new T.Plane(new V(0,1,0),-base)]
 const terrain195=[outer]
 const rimLow26=[new T.Plane(new V(0,-1,0),base+1.2),band195[1]]   // 7층: 비스듬한 겉 테두리가 낮춘 벽 위 허공(주방 앞)에 세모로 남지 않게
 // B24 지붕 고침(광수 12/20 10:12~11:32 "밖에서 본 지붕이 건물 없는 부위에 보여야, 투명 말고 진짜"):
 // 8층 이상 층 보기의 바깥 껍데기(out·inn·rim·cw·vc·logo)는 높이로 자르지 않는다.
 // 평면 위치가 '선택 층 + 그 위 층들 바닥판'(0.5 m 넓힘) 안이고 선택 층 바닥보다 높을 때만 버림.
 // 바닥판 밖(앞 지붕 고리·중정 쪽 테두리 등)은 밖에서 보는 진짜 지붕 높이·각도 그대로(옛 경사 깎기·투명 지붕 안 씀).
 const shell24=new Set(floor>=8?[...building.wallMeshes.filter((m,i)=>i!==3),...shell.children.filter(o=>o.name==='vc'||o.name==='logo')]:[])
 const plateOn24={value:0}
 // 다음 층 바닥판 앞끝(평면 y). 층 자료에 없으면(16층 → 17층 판 자료 없음) 도면 값 표(9~17층 앞끝 y).
 const front24=floor>=8&&floor<17?(()=>{const pl=sectionFloors12[floor]?.plate||outlines195[floor-7]?.plate;return pl?Math.min(...pl.flat().map(q=>q[1])):({8:15.45,9:23.4,10:30,11:36.5,12:42.05,13:47.55,14:52.7,15:57.75,16:62.6})[floor]})():floor===17?62.605:-1e4
 const frontClip29={value:front24}
 let span24=null
 function plateSpan24(){
  const rings=[...(sectionFloors12[floor-1]?.plate||[])]
  for(let k=floor+1;k<=17;k++){
   const own=sectionFloors12[k-1]?.plate||outlines195[k-8]?.plate
   if(own)rings.push(...own)
  }
  // 행(북쪽 y, 0.05 m 간격)마다 바닥판 안 x 구간(짝홀 규칙) — 행당 최대 4구간, 0.5 m 넓힘
  const signature=JSON.stringify(rings),entry=spansByFloor26.get(floor)
  const ROWS=2000
  function createMask(a){
   const t=new T.DataTexture(a,ROWS,2,T.RGBAFormat,T.FloatType)
   t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true
   return t
  }
  if(entry?.signature===signature)return createMask(entry.a)
  const Y0=-16,M=.5,raw=[]
  for(let j=0;j<ROWS;j++){
   const y=Y0+(j+.5)/20,iv=[]
   // 링마다 따로 짝지어 합침(겹치는 링도 안쪽으로)
   let at=0
   for(const ring of rings){
    const r=[]
    for(let i=0;i<ring.length;i++){
     const [x1,y1]=ring[i],[x2,y2]=ring[(i+1)%ring.length]
     if((y1<=y)!==(y2<=y))r.push(x1+(x2-x1)*(y-y1)/(y2-y1))
    }
    r.sort((p,q)=>p-q)
    for(let i=0;i+1<r.length;i+=2)iv.push([r[i],r[i+1]])
   }
   raw.push(iv)
  }
  const a=new Float32Array(ROWS*2*4).fill(0),K=Math.round(M*20)
  for(let j=0;j<ROWS;j++){
   let iv=[]
   for(let d=-K;d<=K;d++){const r=raw[j+d];if(r)for(const [l,h] of r)iv.push([l-M,h+M])}
   iv.sort((p,q)=>p[0]-q[0])
   const merged=[]
   for(const q of iv){const last=merged[merged.length-1];if(last&&q[0]<=last[1])last[1]=Math.max(last[1],q[1]);else merged.push([...q])}
   if(merged.length>4)console.warn('plate24 구간 많음',j,merged.length)
   for(let i=0;i<4;i++){
    const q=merged[i]||[1e4,-1e4],idx=((i>>1)*ROWS+j)*4+(i&1)*2
    a[idx]=q[0];a[idx+1]=q[1]
   }
  }
  if(floor>=8&&floor<=17)spansByFloor26.set(floor,{signature,a})
  return createMask(a)
 }
 // 앞 지붕 테: 윗면은 자르는 높이에서 끝나는데 더 낮은 바깥 어깨와 처마 띠가 뒤로 남아 뾰족하게 떨어져 보였음.
 // 윗면이 끝나는 평면 y(x)와, 거기서 다음 층 앞끝까지의 지붕 높이(이차식 yzw). 테는 지붕 높이에서 4.2 m 아래까지.
 let tail24=null
 function roofTail24(){
  const none=new T.Vector4(1e4,0,0,0)
  if(floor<10||floor>16)return none // 17층 앞 지붕은 모양이 달라 그대로 둠
  const edge=window.JYP_DATA.outer,limit=base+1.2,at=[]
  for(let i=0;i<edge.length;i++){
   const a=edge[i],b=edge[(i+1)%edge.length]
   if((a[2]>limit)!==(b[2]>limit))at.push(a[1]+(b[1]-a[1])*(limit-a[2])/(b[2]-a[2]))
  }
  const y0=Math.max(...at)
  if(!at.length||y0>=front24)return none
  const high=y=>{
   for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length]
    if((a[1]<=y)!==(b[1]<=y))return a[2]+(b[2]-a[2])*(y-a[1])/(b[1]-a[1])
   }
   return limit
  }
  const w=front24-y0,h1=high(y0+w/2),h2=high(front24-.01)
  return new T.Vector4(y0,limit,(4*h1-3*limit-h2)/w,2*(h2+limit-2*h1)/(w*w))
 }
 function plateShader24(sh,low=.019,south=-1e4){
  uniforms(sh)
  span24??=plateSpan24()
  sh.uniforms.span24={value:span24}
  sh.uniforms.plateOn24=plateOn24
  sh.uniforms.low24={value:low}
  sh.uniforms.south26={value:south}   // 9층: 바닥판 남쪽 끝보다 남쪽에서 바닥 위로 남는 지붕 턱 줄(vc)은 뺌 — 지붕은 잘렸는데 10 cm 턱만 남아 중정 잔디 위에 흰 줄로 떴음
  sh.uniforms.root24={value:new T.Vector3().copy(shell.position)}
  // L2 라운지(12/20): 선택 층 앞 띠를 가리는 껍데기만 자름 — 선택 층 바닥+1.2 m(벽 낮추기 높이)보다 높고, 평면 위치가 다음 층 바닥판 앞끝보다 앞(남)인 곳. 자른 끝 = 천장 높이 수평 한 줄. 그 밖 지붕은 진짜 높이 그대로.
  sh.uniforms.ceil24={value:floor===17?base+.012/* 17층 앞 납작한 지붕(바닥과 같은 높이)은 남김: 잘라 내면 비탈 지붕 끝이 칼날처럼 떠 보였음 */:base+1.2}   // 앞 띠 앞 껍데기는 벽 낮추기와 같은 1.2 m 높이에서 수평으로(유리 띠·창틀 아랫부분이 낮게 보임)
  sh.uniforms.front24=frontClip29
  sh.uniforms.tail24={value:tail24??=roofTail24()}
  sh.uniforms.lip26={value:floor===9?5.9:-1e4}   // 9층: 8층 지붕판 남쪽 끝(y 5.8)보다 앞은 밑에 바닥이 없어, 자르면 땅까지 뚫려 보임 → 앞 지붕을 그대로 둠
  sh.vertexShader='varying vec3 p24;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 q24=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    q24=instanceMatrix*q24;
   #endif
   p24=(modelMatrix*q24).xyz;
  `)
  sh.fragmentShader=header+'uniform highp sampler2D span24; uniform float plateOn24,ceil24,front24,low24,south26,lip26; uniform vec4 tail24; uniform vec3 root24; varying vec3 p24;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(plateOn24>.5){
    vec2 q=vec2(p24.x-root24.x,root24.z-p24.z);float past24=q.y-tail24.x;
    ${globalThis.ANS_FIX41!==false&&floor===8?'if(s18On>.5&&q.y<=6.101&&p24.y-root24.y>s18Base+.001)discard;':''}
    if(past24>0.&&q.y<front24&&abs(q.x-40.)>30.&&p24.y-root24.y>tail24.y+past24*(tail24.z+past24*tail24.w)-4.25)discard;
   }
   if(plateOn24>.5&&p24.y-root24.y>s18Base-low24){
    vec2 q=vec2(p24.x-root24.x,root24.z-p24.z);
    int j=int(floor((q.y+16.)*20.));
    if(j>=0&&j<2000){
     vec4 a=texelFetch(span24,ivec2(j,0),0),b=texelFetch(span24,ivec2(j,1),0);
     if(q.x>=a.x&&q.x<=a.y||q.x>=a.z&&q.x<=a.w||q.x>=b.x&&q.x<=b.y||q.x>=b.z&&q.x<=b.w)discard;
    }
    if(p24.y-root24.y>ceil24&&q.y<front24&&q.y>lip26)discard;
    if(p24.y-root24.y>s18Base+.02&&q.y<south26)discard;
   }
  `)
 }
 // The entrance soffit is coplanar with the second floor's +6.000 slab.
 const woodTop14=floor===2?[new T.Plane(new V(0,-1,0),base-.003)]:floor===1?[new T.Plane(new V(0,-1,0),5.59)]
  // 7층 데크 판(30.10~30.50)이 6층 자르는 높이 30.25에 반만 걸려 옆면이 매장 위에 줄로 뜸: 판째 뺌(wide28은 이 값 +0.1까지 그리므로 29.95)
  :floor===6?[new T.Plane(new V(0,-1,0),29.95)]:null
 function switchMat(m,planes){
  if(m.clippingPlanes===planes)return
  if(!changed.has(m))changed.set(m,[m.clippingPlanes,m.clipShadows])
  m.clippingPlanes=planes;m.clipShadows=true;m.needsUpdate=true
 }
 function init(){
  if(floor===2){
   const wall=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
   patch(wall,'wallZ22',sh=>packShader(sh,false))
   C.wallDepth22=wall
   C.front22={value:null};C.useFront22={value:false};C.nearFront22={value:false}
  }
  wells()
  if(floor===2&&C.plate22){
   const slab=C.slabMesh22=C.scene.getObjectByName('AN’S 2F · 상업층 바닥·빛 지도')
   if(slab){
    slab.renderOrder=390
    C.slab22=occluder22(slab.geometry)
    C.slabY22=slab.geometry.attributes.position.getY(0)
   }
  }
  const chairs=new Set(C.chairBatches.map(b=>b.mesh))
  C.scene.traverse(o=>{
   if(!o.material||!o.geometry||o.isSkinnedMesh||chairs.has(o)||o.geometry.attributes.guestHead)return
   for(let p=o;p&&p!==C.scene;p=p.parent)if(p.userData.cabin18)return
   if(fits26(o)){fit26(o);patch(o.material,'fit26',fitShader26);return}
   if(floor===8&&/^8F · (finish|fire)$/.test(o.name)&&panel26(o))return
   const marked=liveTags(o)
   for(let m of [].concat(o.material)){
    const zoned=marked&&raised26.length&&!o.geometry.attributes.treeY18   // 자르는 높이를 셰이더가 자리마다 정함(raised26)
    if(!zoned&&(!m.isShaderMaterial||m.clipping))surfaces.add(m)
    if(marked){
     const trees=!!o.geometry.attributes.treeY18
     const front=floor===2&&o.name==='R11 solid'
     patch(m,front?'solid22':trees?'yard':'packed'+(wells26.length?'/w'+wells26.length:''),sh=>{packShader(sh,trees);if(front)skipHidden22(sh,true)})
    }
   }
  })
  tagFits26()
  for(const [o,lo,hi] of bounds)if((shell24.has(o)||lo<height&&hi>base+1.2)&&o.material){   // db5fa748(지붕 담당) 되살림 — 4a2bdd58 묶을 때 빠졌음
   for(const m of [].concat(o.material))if(!m.isShaderMaterial){
    // 층 높이에 걸친 금색 턱(rim, 위아래 14 cm)은 턱째 자른다. 반만 자르면 앞면 한 줄만 남아 허공에 뜬다.
    // 8·9층 묶음이 이 이름(plate24)으로 재질을 찾으므로 이름은 그대로 두고 자르는 높이만 값으로 넘긴다.
    if(shell24.has(o)&&floor===9){patch(m,'plate24',sh=>plateShader24(sh,o.name==='rim'?.145:.019,o.name==='vc'?Math.min(...sectionFloors12[8].plate.flat().map(q=>q[1]))-.3:-1e4));m.side=T.DoubleSide}   // 9층: 앞 지붕 밑으로 땅이 비쳐 보이지 않게 안쪽 면도 그림(나갈 때 되돌림)
    else if(shell24.has(o))patch(m,'plate24',sh=>plateShader24(sh,o.name==='rim'?.145:.019,
     globalThis.ANS_FIX41!==false&&floor>=8&&floor<=13&&o.name==='vc'?run198[floor-8]:-1e4))
    else patch(m,o.name==='Courtyard.lights'?'outerLight':'outer',sh=>facadeShader(sh,o.name==='Courtyard.lights'))
   }
  }
 }
 // 8층부터 위층을 자른 화면에서 북쪽 데크 돌바닥 밝기를 낮춤(햇빛에 하얗게 날아감). 바깥 모습은 원래 밝기 그대로
 let deck26=null,deckBase26=null
 function deckTone26(low){
  if(!deck26&&low){let W=C.scene;while(W.parent)W=W.parent;deck26=W.getObjectByName('하늘 마당 · 8층 다리와 데크');deckBase26=deck26?.material.color.clone()}
  if(deck26)deck26.material.color.copy(deckBase26).multiplyScalar(low?.7:1)
 }
 function sync(result){
  const outdoor=['a','b','d','s1','s2','s3','g'].includes(result.referenceKey)
  register1910(outdoor)
  if(reduced)glaze.geometry=outdoor?uncut:reduced
  courtFrames26(outdoor)
  const bandGlass195=!outdoor&&[7,11,14,15,16,17].includes(floor)
  window.ANS_WINDOWS195?.setSection(outdoor?0:bandGlass195?floor:-1)
  plateOn24.value=outdoor?0:1
  if(floor===17)frontClip29.value=!outdoor&&!result.inside&&!result.lid?front24:-1e4
  C.photoExterior=outdoor;C.scene.visible=!outdoor;cin11.deck.scene.visible=outdoor||floor>7;C.cameraRef=result.referenceKey
  const cutAway=!result.inside&&!result.lid
  globalThis.yardCut26=globalThis.yardCut26||{value:0};globalThis.yardCut26.value=!outdoor&&floor>=7?1:0;(globalThis.yardDim26=globalThis.yardDim26||{value:0}).value=!outdoor&&floor>=4?1:0;deckTone26(!outdoor&&floor>=8)/* 9~17층에서 내려다볼 때도 8층과 같은 밝기 */
  enabled.value=cutAway?1:0
  C.cutHeight=cutAway?height:Infinity
  for(let m of surfaces)switchMat(m,cutAway?cut:null)
  for(let [o,lo,hi] of bounds){
   const atrium=building.wallMeshes.slice(1,4).includes(o)||['inn','Courtyard.lights','Courtyard.halo'].includes(o.name)
   if(bandGlass195&&o===glaze){
    o.visible=mask.get(o)&&lo<height
    switchMat(o.material,terrain195)
    continue
   }
   if(!outdoor&&floor>=7&&o===building.wallMeshes[3]){
    // Arch soffit and reveals, including the selected storey's wall height.
    o.visible=mask.get(o)&&lo<height
    // 11·12층은 아치가 휘어 벽에서 떨어지는 높이라, 벽을 낮춘 보기에서 벽 위로 회색 조각이 솟음 → 다른 껍데기처럼 바닥 높이에서 자름(12/24)
    if(o.visible&&hi>height)switchMat(o.material,cutAway&&(floor===11||floor===12)?cap195:terrain195)
    continue
   }
   if(!outdoor&&floor===7&&atrium){
    o.visible=mask.get(o)&&lo<height&&hi>base&&o.name!=='Courtyard.halo'&&o.name!=='Courtyard.lights'   // 7층 벽은 창 없는 돌벽
    if(o.visible)switchMat(o.material,o.name==='rim'&&cutAway?rimLow26:band195)
    continue
   }
   // The gallery shell now starts at 7F. Its landing and soffit yield
   // to the surveyed stair and route on this floor as on the floors above.
   if(floor===7&&!outdoor&&o.name==='vc'){
    o.visible=mask.get(o)&&lo<base-.019
    if(o.visible&&hi>base-.019)switchMat(o.material,cap195)
    continue
   }
   if(!outdoor&&shell24.has(o)){
    o.visible=mask.get(o)
    switchMat(o.material,null)
    continue
   }
   if(floor>=8&&!outdoor&&(wall195.has(o)||o.name==='Courtyard.lights'||o.name==='Courtyard.halo'||o.name==='vc'||o.name==='logo')){
    o.visible=mask.get(o)&&lo<base-.019
    if(o.name==='Courtyard.halo')o.visible=state.light>.9&&hi<base-.019
    if(o.visible&&hi>base-.019)switchMat(o.material,cap195)
    continue
   }
   o.visible=outdoor?mask.get(o)&&!(result.referenceKey==='d'&&lo>35):!atrium&&mask.get(o)&&lo<height
   if(woodTop14&&o.name==='wood')switchMat(o.material,outdoor||floor===6&&!cutAway?null:floor===1&&(!result.inside||result.lid)?wall:woodTop14)
   else if(o.visible&&hi>height)for(let m of [].concat(o.material))facades.add(m)
  }
  if(furniture24)furniture24.visible=mask.get(furniture24)&&(outdoor||!(typeof readPose==='function'&&readPose()[5]>30))
  outer.constant=result.inside&&floor===1?6:result.referenceKey&&floor>7?base+4.18:height
  if(result.referenceKey==='d')outer.constant=35.03
  for(let m of facades)switchMat(m,outdoor&&result.referenceKey!=='d'?null:wall)
  R.localClippingEnabled=true
 }
 function free(){
  deckTone26(false);if(globalThis.yardCut26)globalThis.yardCut26.value=0;if(globalThis.yardDim26)globalThis.yardDim26.value=0
  grid22?.tex.dispose();register1910(true)
  window.ANS_WINDOWS195?.setSection(0)
  span193?.dispose()
  span24?.dispose();plateOn24.value=0
  if(reduced){glaze.geometry=uncut;reduced.dispose()}
  courtFrames26(true)
  for(let [o,v] of mask)o.visible=v
  for(let [m,[p,shadow]] of changed){m.clippingPlanes=p;m.clipShadows=shadow;m.needsUpdate=true}
  // r147 retains the latest material uniforms when a previous program is
  // revisited. 1F -> 2F -> 1F otherwise reuses 32 well rectangles with a
  // 34-slot program. Release only the patched program bindings. Textures,
  // geometry and the source material stay alive for the next scene.
  for(let [m,{before,cache,side}] of original){
   m.onBeforeCompile=before;m.customProgramCacheKey=cache;m.side=side
   m.dispose();m.needsUpdate=true
  }
  original.clear()
  R.localClippingEnabled=false;R.shadowMap.needsUpdate=true
  building.night(state.light)
 }
 return {base,height,sync,free,init,stats,wallState:view.W,update:view.update,info:view.info,busy:view.busy}
}
function staff12(C){
 const staff=[]
 function add(x,y,h,yaw,id){
  const root=makePerson(T,{id,coat:0x1f2a44,trousers:0x1e1f22,shadowY:.02,scale:.98})
  root.position.set(x,h,-y);root.rotation.y=yaw;C.add(root,true)
  let e={root,x,y,h,yaw};staff.push(e);return e
 }
 C.layer('main');add(48,12.82,0,0,6)
 C.layer('low');C.snackStaff=[add(56.35,14.2,0,-Math.PI/2,10),add(56.35,16.5,0,-Math.PI/2,6)]
 C.layer('high');add(48,36.96,7,Math.PI,10) // R19 #6. Same usher, 820 mm behind the relocated reader.
 C.staff12=staff
 C.staffView=(camera,span,t)=>{
  const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld)),s=new T.Sphere(new V(),1.5)
  staff.forEach(({root},j)=>{
   s.center.copy(root.position);root.visible=f.intersectsSphere(s)
   staff[j].used21=root.visible&&root.parent.visible
   if(globalThis.Model21)root.visible=false
   if(root.visible&&(j===0||j===3))root.setPose({time:t,speed:0,distance:0,look:Math.sin(.56*t+j)*.25})
  })
 }
}

// Static environment colour + depth are refreshed only on view changes.
// A paused or moving viewpoint still uses the very same exterior render tree.
// R19.5. Preserve the actual exterior. Only new cuts across each wing and
// the bridge decks need closure. The horizontal slabs are cached with the site.
// R19.8. North-positive plan. Every centre course meets the level at its survey line.
const run198=[6.1,15.45,23.4,30,36.5,42.05,47.55,52.7,57.75,62.6]
function cutLimit198(){
 const h=window.JYP_DATA.levels
 return run198.slice(1).map((to,j)=>{
  const from=run198[j]
  return 'limit198+='+Number(h[j+8]-h[j+7]).toFixed(4)+'*clamp((n198-'+from.toFixed(4)+')/'+(to-from).toFixed(4)+',0.,1.);'
 }).join('\n')
}
// Section-only counterpart of the true rounded upper roof. It has no shadow,
// no written depth and no active materials borrowed from the façade.
function crown198(selected,base){
 const source=building.wallMeshes[2].geometry
 const a=source.attributes.position,n=source.attributes.normal
 const p=[],t=[],L=source.index?.count||a.count,at=i=>source.index?source.index.getX(i):i
 const edge=run198[selected-8]
 for(let j=0;j<L;j+=3){
  const q=[at(j),at(j+1),at(j+2)]
  if(q.every(i=>-a.getZ(i)<edge-.1)||q.every(i=>a.getY(i)<base+.34))continue
  if(q.every(i=>n.getY(i)<-.12))continue
  // Avoid glass ledge fragments, keeping the original rounded end returns.
  if(q.every(i=>n.getY(i)<.10))continue
  if(q.every(i=>n.getY(i)>.995)&&q.every(i=>a.getY(i)<76.)&&q.every(i=>Math.abs(a.getY(i)-a.getY(q[0]))<.00001))continue
  for(const i of q){
   p.push(a.getX(i),a.getY(i),a.getZ(i))
   t.push(n.getX(i),n.getY(i),n.getZ(i))
  }
 }
 // Two transparent return walls tie the high rim to the actual cut plane.
 // Their height is the survey height, not one tall solid elevator core.
 const dat=window.JYP_DATA
 for(const contour of [dat.inner,dat.outer]){
  const outer=contour===dat.outer
  for(let j=0;j<contour.length;j++){
   let A=contour[j],B=contour[(j+1)%contour.length]
   if(Math.max(A[1],B[1])<=edge)continue
   const cut=(l,r)=>l[1]>=edge?l:l.map((v,i)=>v+(r[i]-v)*(edge-l[1])/(r[1]-l[1]))
   const u=cut(A,B),v=cut(B,A)
   const P=r=>[r[0],Math.max(base+1.22,(window.ANS17?.up(r[2])??r[2])-(outer?2.5:1)), -r[1]]
   const a=P(u),b=P(v),c=[u[0],base+1.19,-u[1]],d=[v[0],base+1.19,-v[1]]
   for(const q of [c,d,b,c,b,a,b,d,c,a,b,c]){p.push(...q);t.push(0,-1,0)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(t,3))
 const show={value:.2},sky={value:null}
 const m=new T.ShaderMaterial({
  uniforms:{terrain198:sky,opacity198:show,cut198:{value:edge},level198:{value:base}},
  transparent:true,depthWrite:false,depthTest:true,side:T.FrontSide,
  // Keep clear-sky pixels premultiplied through the display transfer curve.
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec3 normal198,site198; void main(){normal198=normal;site198=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 normal198,site198; uniform sampler2D terrain198; uniform float opacity198,cut198,level198; void main(){'+
   'float edge198=-site198.z-cut198; if(edge198<-.01||site198.y<level198+.2)discard;'+
   'vec3 N=normalize(normal198);float panel198=clamp(N.y,0.,1.);float gloss=.63+.37*max(0.,dot(N,normalize(vec3(.35,.86,-.29))));'+
   'float strength198=opacity198*mix(1.,.50,smoothstep(.25,.95,panel198))*smoothstep(-.01,1.2,edge198);'+
   'vec3 tint=gloss*vec3(.54,.475,.397);'+
   'if(N.y<-.8){float tile=abs(fract((site198.y-level198)/4.2+.5)-.5);float bond=1.-smoothstep(.010,.012+fwidth(site198.y)/4.2,tile);'+
    'strength198=opacity198*(.26+bond*.5);tint=vec3(.185,.192,.2);}'+
   'float back=texelFetch(terrain198,ivec2(gl_FragCoord.xy),0).a;'+
   'vec3 clear198=pow(vec3(strength198),vec3(2.2))*tint;'+
   'gl_FragColor=vec4(mix(clear198,strength198*tint,back),strength198);}'
 })
 const obj=new T.Mesh(g,m)
 obj.name='R19.8 · surveyed roof above the visible section'
 obj.position.copy(building.root.position)
 obj.renderOrder=990;obj.visible=false;S.add(obj)
 return {obj,triangles:p.length/9,show(cam,photo,terrain){
  sky.value=terrain
  const span=cam.isOrthographicCamera?(cam.top-cam.bottom)/cam.zoom:0
  const f=Math.max(0,Math.min(1,(span-20)/37))
  show.value=f*.28;obj.visible=!photo&&f>0
 },free(){obj.removeFromParent();m.dispose();g.dispose()}}
}
// 9~17층 바닥판(층 보기 바깥 지붕 고침에서도 씀) — h = 층 높이
const outlines195=[{"h":34.7,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.22,6.1],[48.89,6.1],[50,6.7],[50.79,7.17],[51.56,7.69],[53.01,8.83],[53.7,9.44],[54.99,10.77],[56.15,12.21],[56.67,12.98],[57.62,14.56],[58.04,15.38],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.7,20.66],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20.01,23.72],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.85,18.26],[21.14,17.38],[21.83,15.67],[22.23,14.83],[22.67,14.02],[23.15,13.23],[24.22,11.72],[24.81,11.01],[25.42,10.32],[26.75,9.03],[28.19,7.87],[28.95,7.35],[29.73,6.85],[31.12,6.1],[8.78,6.1],[7.86,7.79],[7.07,9.47],[6.37,11.17],[6.05,12.04],[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":38.9,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.95,15.45],[58.07,15.45],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.05,22.8],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.61,19.15],[20.85,18.26],[21.14,17.38],[21.47,16.52],[21.93,15.45],[5.04,15.45],[4.62,17.39],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]],[[60,28.5],[60,23.5],[20,23.5],[20,28.5],[37.17,28.5],[37.35,28.91],[37.59,29.29],[37.88,29.62],[38.21,29.91],[38.59,30.15],[38.99,30.32],[39.56,30.47],[40,30.5],[40.44,30.47],[41.01,30.32],[41.41,30.15],[41.79,29.91],[42.12,29.62],[42.41,29.29],[42.65,28.91],[42.83,28.5]]]},{"h":43.1,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.98,23.4],[59.98,23.4],[60,24.34],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.02,23.4],[4.01,23.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":47.3,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,30],[60,30],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,30],[4,30],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":51.5,"plate":[[[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,36.5],[60,36.5],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[46.72,61.74],[46.72,77.79]],[[32,61.65],[28.32,61.24],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,36.5],[4,36.5],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[30.76,77.6],[33.28,77.79],[33.28,61.75]]],"bridges":[]},{"h":55.7,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,42.05],[60,42.05],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[31.08,61.56],[28.32,61.24],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,42.05],[4,42.05],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[35.37,77.9],[37.22,77.97]]],"bridges":[]},{"h":59.9,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,47.55],[60,47.55],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.07,61.32],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,47.55],[4,47.55],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":64.1,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,52.7],[60,52.7],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[47.39,61.7],[44.62,61.88],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,52.7],[4,52.7],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":68.3,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,57.75],[59.79,57.75],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[48.31,61.62],[44.62,61.88],[41.85,61.98],[40,62],[37.53,61.96],[35.69,61.89],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.21,57.75],[4,57.75],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":72.5}]
function roofs195(C){
 const selected=C.floor12
 if(selected<8||selected>17)return null
  const outlines=outlines195
 const geo=new T.BufferGeometry(),ps=[],ns=[],cs=[],ix=[]
 const tone=hex=>new T.Color(hex).convertSRGBToLinear()
 const cap=tone('#928778'),edge=tone('#796e61'),stone=tone('#E1D3BD')
 function put(x,y,z,n,c){ps.push(x,z,-y);ns.push(...n);cs.push(c.r,c.g,c.b)}
 function top(loop,H,shade=cap){
  const path=loop.map(([x,y])=>new T.Vector2(x,y))
  const faces=T.ShapeUtils.triangulateShape(path,[]),b=ps.length/3
  // B24: H는 숫자(평평) 또는 [y0,z0,y1,z1](앞에서 뒤로 비스듬한 지붕)
  if(Array.isArray(H)){
   const [y0,z0,y1,z1]=H,b24=(z1-z0)/(y1-y0),L=Math.hypot(1,b24)
   for(const q of path)put(q.x,q.y,z0+b24*Math.min(y1,Math.max(y0,q.y))-z0*0+0,[0,1/L,b24/L],shade)
  }else
  for(const q of path)put(q.x,q.y,H,[0,1,0],shade)
  for(const [i,j,k] of faces)ix.push(b+i,b+j,b+k)
 }
 function side(p,q,lo,hi,c=stone){
  let [x,y]=p,[u,v]=q,dx=u-x,dy=v-y,L=Math.hypot(dx,dy)
  if(L<.0001||hi<=lo)return
  const b=ps.length/3,n=[dy/L,0,dx/L]
  put(x,y,lo,n,c);put(u,v,lo,n,c);put(u,v,hi,n,c);put(x,y,hi,n,c)
  ix.push(b,b+1,b+2,b,b+2,b+3)
 }
 // The seventh-storey roof closes the toe of the arch. Keep the courtyard open.
 function clipFront(loop,maxY){
  const front=[]
  for(let i=0;i<loop.length;i++){
   let a=loop[i],b=loop[(i+1)%loop.length]
   if(a[1]<=maxY)front.push(a)
   if((a[1]<=maxY)!==(b[1]<=maxY))front.push([a[0]+(b[0]-a[0])*(maxY-a[1])/(b[1]-a[1]),maxY])
  }
  let j=front.findIndex(q=>q[1]===maxY)
  if(j>=0 && front[(j+1)%front.length][1]!==maxY)j=front.findIndex((q,i)=>q[1]===maxY&&front[(i+1)%front.length][1]===maxY)
  return [...front.slice(j+1),...front.slice(0,j+1)]
 }
 const plan=window.JYP_DATA
 let foot=[...clipFront(plan.outer,6.1),...clipFront(plan.inner,6.1)]
 // A single toe closes the south arc. The north side remains open.
 // B24 · 8층 앞 지붕(광수 12/19 19:30 "평지 같아, 각져 보여야"): 7층 위 앞 지붕을 평판 대신 앞이 낮고 뒤(8층 바닥 앞끝)로 올라가는 경사로
 // B24 지붕 고침(12/20): 7층 위 앞 지붕 임시 경사판은 안 그림 — 층 보기에서도 바깥 진짜 지붕(rim)이 그대로 보임
 // 8층 단면 아래, 남쪽 외벽과 중정 외곽 사이의 짧은 연결부만 막는다.
 // 앞쪽 실제 곡면과 중정 개구는 그대로 두고 바닥판 뒤까지 6 cm 물린다.
 const finish41=globalThis.ANS_FIX41!==false&&selected<=13
 if(finish41){
  // FIX41 ①② 실제 처마가 층 단면과 만나는 선. 양쪽 원호는 서로 반대 방향이다.
  // 어깨의 원호 안으로 물려, 경사면이 낮은 곳에서 수평 마감이 밖으로 나오지 않게 한다.
  const H=outlines[selected-8].h-.042, end=run198[selected-8]+(selected===8?0:.066)
  const cut=(loop,R)=>clipFront(loop.map((p,i)=>{
   const a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length]
   const dx=b[0]-a[0],dy=b[1]-a[1], t=Math.min(R,Math.max(0,H-p[2]+R))
   // 8층 남쪽은 마당을 향한 벽선에서 정확히 멈춘다. 잔디 위로 판을 연장하지 않는다.
   if(selected===8&&loop===plan.inner)return [p[0],p[1]]
   const d=((selected===8?.002:.018)+R-Math.sqrt(Math.max(0,R*R-t*t)))/Math.hypot(dx,dy)
   return [p[0]-dy*d,p[1]+dx*d]
  }),end)
  const outer=cut(plan.outer,plan.rimR||2.5),inner=cut(plan.inner,1)
  // 아래층을 가리는 한 장. 남·북 끝을 x=40에서 잘라 잇지 않는다.
  const contour=[...outer,...inner]
  const band=tone('#B6A78E')
  const close=path=>{
   if(path.length<3)return
   top(path,H,tone('#D5C8B3'))
   for(let i=0;i<path.length;i++)side(path[i],path[(i+1)%path.length],H-.19,H,band)
  }
  if(selected===8){
   // 분리된 두 띠를 닫으면서 생겼던 사선 쐐기 대신, 안쪽 원호의 모든 표본을 따라 한 번만 막는다.
   close(contour)
  }
  else{
   // 경사 지붕보다 높은 판이 남지 않도록 해당 층을 지나는 구간만 남긴다.
   const y0=run198[selected-9]+1.45
   for(const west of [true,false]){
    const path=[]
    for(let i=0;i<contour.length;i++){
     const a=contour[i],b=contour[(i+1)%contour.length]
     if(a[1]>=y0&&(a[0]<40)===west)path.push(a)
     if((a[1]>=y0)!==(b[1]>=y0)){
      const x=a[0]+(b[0]-a[0])*(y0-a[1])/(b[1]-a[1])
      if((x<40)===west)path.push([x,y0])
     }
    }
    close(path)
   }
  }
  // 앞쪽 단면에 돌 마구리와 안쪽 줄눈. 중정 양 날개 사이에는 만들지 않는다.
  if(selected!==8)for(const [A,B] of [[outer.at(-1),inner[0]],[inner.at(-1),outer[0]]]){
   const x=Math.min(A[0],B[0])+.10,u=Math.max(A[0],B[0])-.10
   if(u-x<.5)continue
   const line=(a,b,r,t,Q,col)=>top([[a,r],[b,r],[b,t],[a,t]],Q,col)
   line(x,u,end-.26,end-.105,H+.009,stone)
   line(x,u,end-.278,end-.26,H+.009,band)
  }
 }else if(selected===8){
  const sill=[...clipFront(plan.outer,6.16),...clipFront(plan.inner,6.16)]
  const front=5.30,strip=[]
  for(let i=0;i<sill.length;i++){
   const a=sill[i],b=sill[(i+1)%sill.length]
   if(a[1]>=front)strip.push(a)
   if((a[1]>=front)!==(b[1]>=front))strip.push([a[0]+(b[0]-a[0])*(front-a[1])/(b[1]-a[1]),front])
  }
  // 양 날개는 가운데에서 잇지 않는다.
  for(const left of [true,false]){
   const ring=strip.filter(p=>(p[0]<40)===left)
   if(ring.length>=3)top(ring,outlines[0].h-.055,stone)
  }
 }
 for(let k=8;k<selected;k++){
  const a=outlines[k-8],lo=a.h,hi=outlines[k-7].h-.025
  if(k===selected-1)for(const poly of a.plate){
   const limit=run198[selected-8]
   const part=[]
   for(let j=0;j<poly.length;j++){
    const A=poly[j],B=poly[(j+1)%poly.length]
    if(A[1]>=limit)part.push(A)
    if((A[1]>=limit)!==(B[1]>=limit))part.push([A[0]+(limit-A[1])*(B[0]-A[0])/(B[1]-A[1]),limit])
   }
   if(part.length>2)top(part,hi)
  }
  // Gallery floors belong to the shared exterior at the walking datum.
 }
 if(selected>8&&!finish41){
  const trim=terraces195(T,outlines,selected),b=ps.length/3
  for(let v of trim.attributes.position.array)ps.push(v)
  for(let v of trim.attributes.normal.array)ns.push(v)
  for(let v of trim.attributes.color.array)cs.push(v)
  for(let v of trim.index.array)ix.push(b+v)
  trim.dispose()
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(ps,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(ns,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 geo.setIndex(ix)
 // The upper-storey underlay sits 25 mm under the floor. Its joints may
 // close gaps along the facade but must never close a true stairwell.
 const esc24=[]
 if(selected>8){
  const wells=(C.section12.stair1910||[]).flatMap(s=>s.opening.map(([x,z,u,v])=>[x-260,z-18,u-260,v-18]))
  // K24: 2개 층 통 공간(11·12층 미술관 큰 전시실·미디어아트관)의 뚫린 곳 — 회색 밑판이 덮지 않게 아래층이 보이게
  for(const [loop] of window.sectionFloors12?.[selected-1]?.voids||[]){
   const xs=loop.map(p=>p[0]),ys=loop.map(p=>p[1])
   const well=[Math.min(...xs),-Math.max(...ys),Math.max(...xs),-Math.min(...ys)]
   wells.push(well)
   if(selected===12)esc24.push(well) // 11층 진열대·벤치의 발밑 바닥도 4.2 m 아래로.
  }
  // A24 에스컬레이터 구멍(광수 12/20 "아래층이 보여야"): 이 층 바닥판의 에스컬 구멍(section12와 같은 lifts18.cut1910 모양, 11층까지)만
  // 회색 밑판에서도 뚫어 내려가는 에스컬·아래가 보이게. 다른 틈은 그대로 덮음. 비스듬한 교차형은 볼록 다각형(poly)으로.
  const d24=window.sectionFloors12?.[selected-1]
  const cores24=d24?(Array.isArray(d24.cores)?d24.cores:window.sectionFloors12[d24.cores]?.cores)||[]:[]
  if(selected<=11)for(const c of cores24)if(c[0]==='esc'){
   let poly=lifts18.cut1910(c)[3].map(([x,y])=>[x,-y])
   let area=0
   for(let i=0;i<poly.length;i++){const [a,b]=poly[i],[u,v]=poly[(i+1)%poly.length];area+=a*v-u*b}
   if(area<0)poly=poly.reverse()
   const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1])
   wells.push(Object.assign([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],{poly}))
   esc24.push([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)])
  }
  C.esc24Wells=wells.filter(w=>w.poly).length
  if(wells.length)lifts18.cut(T,geo,wells)
 }
 geo.computeBoundingSphere()
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 // Only the broad horizontal infill on the two wings. The sloped roof,
 // its trim and joints, the underlay and all of 8F retain their materials.
 if(finish41&&selected>=9&&selected<=12){
  m.customProgramCacheKey=()=> 'wing-stone42'
  m.onBeforeCompile=sh=>{
   sh.uniforms.topY42={value:outlines[selected-8].h-.042}
   sh.vertexShader='uniform float topY42;varying vec3 stone42;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    stone42=vec3(position.xz,abs(position.y-topY42)<.001&&normal.y>.999?1.:0.);
   `)
   sh.fragmentShader='varying vec3 stone42;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(stone42.z>.99){
     vec2 p=stone42.xy;
     vec2 u=p/vec2(1.6,.8);
     u.x+=.5*mod(floor(u.y),2.);
     float tone42=fract(dot(floor(u),vec2(.38197,.75488)));
     float band42=p.y*6.3+p.x*1.4+1.2*sin(p.x*2.1+p.y*.75)+tone42*4.;
     float vein42=smoothstep(.74,1.,cos(band42+.32*sin(3.1*band42)));
     diffuseColor.rgb*=.91+.12*tone42-.09*vein42;
    }
   `)
  }
 }
 const o=new T.Mesh(geo,m);o.name='R19.8 · sloping eaves and links'
 o.position.copy(building.root.position)
 S.add(o)
 // A24 에스컬 구멍 밑 = 아래층 바닥: 아래층은 불러오지 않으므로, 구멍으로 보이는 곳(구멍+둘레 4 m)에 아래층 바닥 높이의 바닥판을 깔아
 // 땅·하늘이 비쳐 보이지 않게(내려가는 에스컬 아래 끝 발판과 이어짐). 구멍 밖은 회색 밑판이 덮어 안 보임.
 let low24=null
 if(esc24.length){
  const H=outlines[selected-9].h-.03,P=[],N=[],K=[],I=[],tile=tone('#D9D0C2')
  // 이 층 바닥판(밑판이 덮는 곳) 안에서만 — 중정·바깥으로 새지 않게. 삼각형을 구멍+4 m 네모로 잘라 씀.
  const clip=(poly,[x0,z0,x1,z1])=>{
   for(const [k,lim,sg] of [[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){
    const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=sg*(a[k]-lim),db=sg*(b[k]-lim)
     if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}
    poly=out;if(poly.length<3)return null}
   return poly
  }
  const tris=[]
  for(const loop of outlines[selected-8].plate){
   const pts=loop.map(([x,y])=>new T.Vector2(x,y))
   for(const [i,j,k] of T.ShapeUtils.triangulateShape(pts,[]))tris.push([pts[i],pts[j],pts[k]].map(q=>[q.x,-q.y]))
  }
  for(const [x,z,u,v] of esc24)for(const t of tris){
   const d=selected===12?1:4
   const poly=clip(t,[x-d,z-d,u+d,v+d]);if(!poly)continue
   const b=P.length/3
   for(const [X,Z] of poly){P.push(X,H,Z);N.push(0,1,0);K.push(tile.r,tile.g,tile.b)}
   for(let j=1;j<poly.length-1;j++)I.push(b,b+j,b+j+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3))
  g.setIndex(I);g.computeBoundingSphere()
  low24=new T.Mesh(g,m);low24.name='A24 · floor below escalator wells';o.add(low24)
  if(selected>8&&selected<12)low24.onBeforeRender=()=>g.setDrawRange(0,window.ESC_OPEN26?0:Infinity) // 아래층 진짜 바닥이 보이면 안 그림
 }
 // B24 지붕 고침: 투명 지붕(crown198)은 안 씀 — 바닥판 밖 진짜 지붕을 그대로 보여 줌(plateShader24)
 const ghost={obj:new T.Group(),triangles:0,show(){},free(){}}
 C.shell195={selected,triangles:(geo.index?.count??geo.attributes.position.count)/3,faces:building.wallMeshes.map(m=>m.name),crown:ghost.triangles,knots:run198.slice(0,selected-7)}
 return {mesh:o,ghost,free(){o.removeFromParent();geo.dispose();low24?.geometry.dispose();m.dispose();ghost.free()}}
}


// Exposed setbacks of the two wings only. Plan coordinates are X, north, elevation.
// The opaque slab below is the joint bed. No overlapping horizontal overlays.
function terraces195(T,outlines,selected){
 const P=[],N=[],C=[],I=[],cache=new Map()
 let seed=195
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function color(hex){
  if(!cache.has(hex)){
   const rgb=[hex>>16,hex>>8&255,hex&255]
   cache.set(hex,rgb.map(v=>v<11?v/3294.6:Math.pow((v/255+.055)/1.055,2.4)))
  }
  return cache.get(hex)
 }
 // Faces use flat normals. Positions and normals both use [x,elevation,-north].
 function face(hex,pts,shade=1,fade=1){
  const a=pts[0],b=pts[1],c=pts[2]
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2]
  let nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex,L=Math.hypot(nx,ny,nz)
  if(L<1e-7)return
  const k=P.length/3,[r,g,b0]=color(hex)
  for(let i=0;i<pts.length;i++){
   let w=shade*(i<2?1:fade),q=pts[i]
   P.push(q[0],q[2],-q[1]);N.push(nx/L,nz/L,-ny/L);C.push(w*r,w*g,w*b0)
  }
  I.push(k,k+1,k+2)
  if(pts.length===4)I.push(k,k+2,k+3)
 }
 const rect=(x,y,w,d,h,c)=>face(c,[[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]])
 function hedge(x,y,z,w){
  const d=.66
  const A=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],B=A.map(([a,b])=>[a,b,z+.39])
  for(let i=0;i<4;i++)face(0xb9ae99,[A[i],A[(i+1)%4],B[(i+1)%4],B[i]],.57,1.63)
  face(0x665948,B)
  const count=5,step=w/count
  for(let i=0;i<count;i++){
   const cx=x+(i+.5)*step,cy=y+.318+(rand()-.5)*.105,b=z+.392,t=b+.29+.19*rand()
   const r=.45*step,q=.267,stagger=(rand()-.5)*r
   const A=[[cx-r,cy,b],[cx,cy-q,b],[cx+r,cy,b],[cx,cy+q,b]],H=[cx+stagger,cy,t]
   const c=[0x6b8056,0x76865d,0x647959,0x80936c][Math.floor(4*rand())]
   for(let j=0;j<4;j++)face(c,[A[j],A[(j+1)%4],H],.66,1.58)
  }
 }
 // A short, opaque kerb and a fine two-sided steel handrail, no glass sheets.
 function rail(path,z,plinth=true){
  let S=0,left=0,post=0
  for(let i=1;i<path.length;i++)S+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  const gap=S/Math.max(1,Math.ceil(S/2.15))
  for(let i=1;i<path.length;i++){
   let a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)
   if(l<.001)continue
   u/=l;v/=l
   // Shared miter lines prevent coplanar patches at every corner of the cap.
   function joint(j){
    if(j===0||j===path.length-1)return [-v,u]
    const A=path[j-1],B=path[j],D=path[j+1]
    const m=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.hypot(D[0]-B[0],D[1]-B[1])
    if(m<.001||n<.001)return [-v,u]
    const ax=(B[0]-A[0])/m,ay=(B[1]-A[1])/m,bx=(D[0]-B[0])/n,by=(D[1]-B[1])/n
    const f=1/Math.max(.35,1+ax*bx+ay*by)
    return [-(ay+by)*f,(ax+bx)*f]
   }
   const A=joint(i-1),B=joint(i)
   function p(s,d,h){
    const Z=typeof z==='function'?z(a[1]+s*v):z
    if(s===0)return [a[0]+d*A[0],a[1]+d*A[1],Z+h]
    if(s===l)return [b[0]+d*B[0],b[1]+d*B[1],Z+h]
    return [a[0]+s*u-v*d,a[1]+s*v+u*d,Z+h]
   }
   if(plinth){
    face(0x918978,[p(0,-.106,-.064),p(l,-.106,-.064),p(l,-.106,.229),p(0,-.106,.229)])
    face(0xd6cbb3,[p(0,-.106,.229),p(l,-.106,.229),p(l,.106,.229),p(0,.106,.229)])
    face(0x9b9382,[p(l,.106,-.064),p(0,.106,-.064),p(0,.106,.229),p(l,.106,.229)])
   }
   face(0x615d52,[p(0,-.032,.973),p(l,-.032,.973),p(l,-.032,1.056),p(0,-.032,1.056)])
   face(0xb4afa2,[p(0,-.032,1.056),p(l,-.032,1.056),p(l,.042,1.056),p(0,.042,1.056)])
   face(0x847f74,[p(0,.006,.579),p(l,.006,.579),p(l,.006,.622),p(0,.006,.622)])
   while(post<=left+l+1e-4){
    const s=post-left,low=plinth ? .213 : -.01
    face(0x605e57,[p(s-.04,0,low),p(s+.04,0,low),p(s+.04,0,1.034),p(s-.04,0,1.034)])
    face(0x716f69,[p(s,-.032,low),p(s,.032,low),p(s,.032,1.034),p(s,-.032,1.034)])
    post+=gap
   }
   left+=l
  }
 }
 // Intersect the real plate at the paving courses. Exclude the arch void,
 // keep the wings separate even after their north ends join on 13F.
 const minY=s=>Math.min(...s.plate.flat().map(p=>p[1]))
 function span(s,y,east){
  let xs=[]
  for(const poly of s.plate){
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))
   }
  }
  xs.sort((a,b)=>a-b)
  return east?[Math.max(40,xs[xs.length-2]),xs[xs.length-1]]:[xs[0],Math.min(40,xs[1])]
 }
 function pave(z,a,b,edge,cols,rows){
  const row=(b-a)/rows
  for(let j=0;j<rows;j++){
   const y=a+j*row,Y=y+row-.046
   const [p,q]=edge(y),[r,s]=edge(Y)
   const u=(q-p)/cols,v=(s-r)/cols
   for(let i=0;i<cols;i++){
    const t=1+(rand()-.5)*.095
    face(0xa69d8d,[[p+u*i,y,z],[p+u*(i+1)-.046,y,z],[r+v*(i+1)-.046,Y,z],[r+v*i,Y,z]],t,j===rows-1 ? .73 : 1)
   }
  }
 }
 const plan17=typeof window!=='undefined'&&window.sectionFloors12&&window.sectionFloors12[16]
 for(let k=8;k<selected&&k<17;k++){
  const s=outlines[k-8],next=outlines[k-7]
  const y=run198[k-8],Y=run198[k-7]
  const z=next.h+.031
  // A welded, mirrored run underneath the sloping stone courses.
  // Only the central bridge still gets a horizontal deck.
  {
   const H=s.h,top=next.h,jump=top-H
   const rise=n=>H+jump*Math.min(1,Math.max(0,(n-y)/(Y-y)))
   const body=(x,n,q=0)=>[x,n,rise(n)+q]
   const westAt=n=>{
    const cut=arr=>{
     const at=[]
     for(let i=0;i<arr.length;i++){
      const a=arr[i],b=arr[(i+1)%arr.length]
      if((a[1]>n)!==(b[1]>n))at.push(a[0]+(b[0]-a[0])*(n-a[1])/(b[1]-a[1]))
     }
     if(at.length<2)return 40
     at.sort((a,b)=>a-b)
     return (at[0]+80-at[at.length-1])*.5
    }
    return [cut(window.JYP_DATA.outer),cut(window.JYP_DATA.inner)]
   }
   const n0=P.length/3,b0=I.length
   const A=[y,Y]
   const L=window.JYP_DATA
   for(const path of [L.outer,L.inner])for(const [x,n]of path){
    if(x>40||n<=y+.025||n>=Y-.025)continue
    if(n<23.6||n>=55.9)A.push(n)
   }
   const rows=Math.max(3,Math.ceil((Y-y)/1.65))
   for(let j=1;j<rows;j++)A.push(y+j*(Y-y)/rows)
   A.sort((a,b)=>a-b)
   const knots=A.filter((a,i)=>!i||a>A[i-1]+.008)
   const ladder=knots.map(n=>[n,...westAt(n)]),left=[],right=[]
   const cover=(a,b,da,db,topOffset,color)=>face(color,[body(a[1]+da,a[0],topOffset),body(a[2]-db,a[0],topOffset),body(b[2]-db,b[0],topOffset),body(b[1]+da,b[0],topOffset)])
   for(let i=1;i<ladder.length;i++){
    const a=ladder[i-1],b=ladder[i],na=a[0],nb=b[0]
    const nose=k===16&&na>=62-.001
    cover(a,b,-.055,nose?0:-.015,-.035,0xB9AB95)
    // Thickness covers the varying depth of the old sloped stone finish.
    for(const side of [1,2]){
     if(nose&&side===2)continue
     const sign=side===1?-1:1,xa=a[side]+sign*(side===1?.10:.03),xb=b[side]+sign*(side===1?.10:.03)
     const u=(h,i=0)=>body(xa-i*sign,na,h),v=(h,i=0)=>body(xb-i*sign,nb,h)
     face(0xb5a893,[u(-.36),v(-.36),v(-.064),u(-.064)],.71,1.36)
     face(0xe5d8bf,[u(-.064),v(-.064),v(.014),u(.014)])
     face(0xd7c9b5,[u(.014),v(.014),v(.014,.34),u(.014,.34)])
    }
    // Each joint terminates on a course, not on a separate storey riser.
    const cols=8,L1=a[1]+.402,L2=b[1]+.402,R1=a[2]-(nose?0:.402),R2=b[2]-(nose?0:.402)
    const row=Math.floor(((na+nb)*.5-y)/(Y-y)*rows)
    let v=nb
    if(Math.abs((nb-y)/(Y-y)*rows-Math.round((nb-y)/(Y-y)*rows))<.005&&nb-na>.07)v-=.022
    const f=(v-na)/(nb-na)
    for(let j=0;j<cols;j++){
     const X=L1+j*(R1-L1)/cols,U=L2+j*(R2-L2)/cols
     const Y1=X+(R1-L1)/cols-.028,Y2=U+(R2-L2)/cols-.028
     face(0xC8BBA7,[body(X,na),body(Y1,na),body(Y1+(Y2-Y1)*f,v),body(X+(U-X)*f,v)],.978+.036*Math.sin(j*4.7+row*2.2))
    }
    // Slot drain and two flush bronze edge caps.
    const drain=(x,u)=>face(0xA5927B,[body(x,na,.007),body(x+.066,na,.007),body(u+.066,nb,.007),body(u,nb,.007)])
    drain(a[1]+.298,b[1]+.298)
    if(!nose)drain(a[2]-.364,b[2]-.364)
   }
   // Splice the rails through the datum points without cross-rails.
   for(const [n,l,r] of ladder){
    left.push([l+.143,n])
    if(k!==16||n<=62.001)right.push([r-.171,n])
   }
   const grade=n=>rise(n)+.012
   // B24 · 지붕 경사면(광수 12/19 19:26 "밖에서 보면 지붕")에는 난간·화단·벤치를 두지 않음 — 사람이 나가는 테라스가 아님.
   if(false)rail(left,grade),rail(right,grade)
   const border=(n,d)=>westAt(n)[0]+d
   const form=(n,d,z)=>body(border(n,d),n,z)
   for(let j=0;j<0;j++){
    const m=y+(.145+.386*j)*(Y-y),M=m+.29*(Y-y)
    const floorVertices=[[m,.91],[m,1.64],[M,1.64],[M,.91]]
    const P=floorVertices.map(([n,d])=>form(n,d,.006)),Q=floorVertices.map(([n,d])=>form(n,d,.425))
    for(let i=0;i<4;i++)face(0xa29884,[P[i],P[(i+1)%4],Q[(i+1)%4],Q[i]],.68,1.42)
    face(0x544936,Q)
    const count=4,step=(M-m)/count
    for(let i=0;i<count;i++){
     const n=m+step*(i+.5),u=1.27+(rand()-.5)*.07
     const A=[form(n-step*.49,u,.426),form(n,u+.32,.426),form(n+step*.49,u,.426),form(n,u-.32,.426)]
     const h=.673+.187*rand(),B=form(n+step*.15,u,h)
     const c=[0x687c52,0x75865f,0x556e46,0x7a8d61][i]
     for(let j=0;j<4;j++)face(c,[A[j],A[(j+1)%4],B],.63,1.71)
    }
   }
   // Produce the opposite wing from identical courses and foliage, including the shading.
   const n1=P.length/3,b1=I.length
   for(let i=n0*3;i<n1*3;i+=3){
    P.push(80-P[i],P[i+1],P[i+2]);N.push(-N[i],N[i+1],N[i+2]);C.push(C[i],C[i+1],C[i+2])
   }
   for(let j=b0;j<b1;j+=3)I.push(I[j]+n1-n0,I[j+2]+n1-n0,I[j+1]+n1-n0)
  }
  // The central lookout and rails share the same cuts in all views.
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(I)
 if(P.length)g.computeBoundingSphere()
 return g
}

// Keep the 14F / 15F site culling and share one continuous exterior.
function view26(T,C){
 // Horizontal, upward-facing contact decals. From above there is no back
 // face to draw. From below or at cushion height keep the original two sides.
 let tops=null;
 function shadowSides(cam){
  if(!tops){
   tops=new Map();
   C.scene.traverse(o=>{
    if(!o.isMesh||!/^15F · .* · AO$/.test(o.name))return;
    const g=o.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    o.updateWorldMatrix(true,false);
    const y=g.boundingBox.clone().applyMatrix4(o.matrixWorld).max.y;
    tops.set(o.material,Math.max(y,tops.get(o.material)??-Infinity))
   })
  }
  const above=cam.isOrthographicCamera&&cam.getWorldDirection(new T.Vector3()).y<0;
  for(const [m,y] of tops){
   const side=above||cam.isPerspectiveCamera&&cam.position.y>y+.001?T.FrontSide:T.DoubleSide;
   if(m.side!==side){m.side=side;m.needsUpdate=true}
  }
 }

 const keep=/^(cars26[.]still|파라솔과 비스트로|올리브 · |out$|inn$|cw$|cw17$|rim$|lin$|glass$|Ground • west road|Plinth shadow|road\/(asphalt|paving|paint)$|yard\.(asphalt|paving)$|R19.8 · sloping|B13 · sealed|하늘 마당 · 8층|전망 라운지 · 3섬|양측 화단|5F · spine|Planting shrub$|Planting upright$|Planting broad$|yard.paint$|Courtyard\.lights$)/;
 return {
 draw(W,cam,R,cull195){
   if(C.floor12===15)shadowSides(cam);
   if(C.floor12===15&&cam.isPerspectiveCamera&&/^15[adejklmnopquy]$/.test(C.office26.ref26))return;
   // A fully covered view has no exterior pixels. The rectangle is convex
   // and contains neither lift shafts nor stair wells. No crop at a window.
   if(C.floor12===15&&cam.isOrthographicCamera){
    const dir=cam.getWorldDirection(new T.Vector3());
    if(dir.y<-.3){
     const test=[[26.45,65.72,53.55,76.78],[10.50,55.79,16.50,63.67],[63.5,55.79,69.50,63.67],[20.38,62.12,59.62,65.46],[4.17,52.86,7.95,56.87],[72.05,52.86,75.83,56.87]];
     const q=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,y])=>{const u=new T.Vector3(x,y,0).unproject(cam);u.addScaledVector(dir,(64.1-u.y)/dir.y);return [u.x-260,18-u.z]});
     if(test.some(([a,b,c,d])=>q.every(([x,y])=>x>a&&x<c&&y>b&&y<d)))return
    }
   }
   const hidden=[];
   W.traverseVisible(o=>{
    if(globalThis.ANSSeason38?.keep(o))return
    if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&(!keep.test(o.name)||((/^Planting broad|^yard.paint/.test(o.name))&&cam.isOrthographicCamera)||(/^Planting/.test(o.name)&&(cam.isOrthographicCamera&&(cam.top-cam.bottom)/cam.zoom<50))||(/^전망 라운지/.test(o.name)&&cam.isPerspectiveCamera))){o.visible=false;hidden.push(o)}
   });
   try{
    if(cam.isPerspectiveCamera){
     cull195(W,cam,24,()=>vista26.paint(W,cam,R),true,Infinity,false,C.floor12===14?14:3)
    }else if((C.floor12===13||C.floor12===14||C.floor12===15)&&cam.isOrthographicCamera&&(cam.top-cam.bottom)/cam.zoom>=33){
     cull195(W,cam,24,()=>vista26.paint(W,cam,R),true,Infinity,false,3)
    }else if(cam.isOrthographicCamera&&(cam.top-cam.bottom)/cam.zoom<33){
     cull195(W,cam,(cam.top-cam.bottom)/cam.zoom,()=>vista26.paint(W,cam,R),false,null,false)
    }else vista26.paint(W,cam,R);
   }finally{for(const o of hidden)o.visible=true}
 },
 dispose(){}
 }
}

// 14·15층 중정 벽을 밝히는 빛은 선 벽에만. 위에서(층 보기) 볼 때 위를 보는 면(지붕·처마 윗면)은 다른 층과 같은 돌색 그대로.
function wallOnly26(m){
// 층을 나가면 단면 처리가 재질을 원래대로 돌려놓으므로, 표시가 아니라 지금 재질을 보고 정함
 if(m.customProgramCacheKey().includes('|wallOnly26'))return
 const before=m.onBeforeCompile,key=m.customProgramCacheKey
 m.onBeforeCompile=function(s,r){
  before.call(this,s,r)
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  if(isOrthographic)totalEmissiveRadiance*=1.-smoothstep(.12,.5,dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));`)
 }
 m.customProgramCacheKey=function(){return key.call(this)+'|wallOnly26'}
 m.needsUpdate=true
}
function environmentCache12(W,C,rig){
 const still46=stillCache46(W,rig,C.floor12)
 function throughSouth17(cam){
   let r=C.vip17.apertureCamera(cam);
   if(!cam.isPerspectiveCamera)return r;
   const eye=cam.position,x=eye.x-260,north=18-eye.z;
   const {courtWest:L,courtEast:R,base,low,south}=window.ANS17;
   if(north<63.35||north>65.55||eye.y<base+low+.12||eye.y>base+2.65)return r;
   // Bound only the *exterior* submission. The room, furnishings and
   // the real drawing camera never use this plane. Across the straight
   // south strip all rays must pass above the sill. From either end a
   // ray also has to get past the respective stone jamb first.
   const d=north-south,side=x<L-1?1:x>R+1?-1:0;
   const dx=side>0?L-x-.12:x-R-.12;
   let h=eye.y-base+.12; // 중정 유리가 바닥부터라 턱 높이를 빼지 않음(12/27)
   if(r===cam){
     // A lengthwise view may pass a door. In this sector every corner
     // ray still stays within the building until the nearest jamb.
     // Use the floor (not sill) for the lower bound in that case.
     if(!side||x<9.5||x>70.5||dx<=d+.3)return cam;
     for(const u of [-1,1])for(const v of [-1,1]){
       const dir=new T.Vector3(u,v,0).unproject(cam).sub(eye);
       if(side*dir.x<=.002||-dir.z>.45*side*dir.x)return cam
     }
     h=eye.y-base+.08;
     r=cam.clone()
   }
   const a=side&&dx>d?side*h/dx:0,b=a?0:h/d;
   const p=new T.Plane(new T.Vector3(a,1,b),-eye.y-a*eye.x-b*eye.z).normalize().applyMatrix4(cam.matrixWorldInverse);
   const e=r.projectionMatrix.elements,u=p.normal;
   [u.x,u.y,u.z,p.constant].forEach((v,i)=>{e[i*4+2]=.012*v-e[i*4+3]});
   return r
 }
 // 15F. Retain the original CPU frustum tests, LOD choices, matrices,
 // vertex order and UVs. Submit adjacent, equal-material draws as one.
 // No baked texture or replacement model. Buffers live for this storey only.
 const officeGroups=new Map();
 function groupOffice(type,items){
  const first=items[0],boxes=type==='cube';
  const g=boxes?first.geometry.clone():new T.BufferGeometry();
  const n=items.reduce((n,m)=>n+(boxes?m.instanceMatrix.count:m.geometry.attributes.position.count),0);
  const joined=boxes?new T.InstancedMesh(g,first.material,n):new T.Mesh(g,first.material);
  const offset=new Map();
  joined.name='15F · 묶음 · '+type;joined.frustumCulled=false;
  joined.renderOrder=first.renderOrder;joined.matrixAutoUpdate=false;
  if(boxes){
   for(const a of ['cell','coat'])g.setAttribute(a,new T.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(T.DynamicDrawUsage));
   joined.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }else{
   let head=0,capacity=0;
   for(const m of items){
    const src=m.geometry;
    offset.set(m,head);
    for(const [key,a] of Object.entries(src.attributes)){
     if(!g.attributes[key])g.setAttribute(key,new T.BufferAttribute(new a.array.constructor(n*a.itemSize),a.itemSize,a.normalized));
     g.attributes[key].array.set(a.array,head*a.itemSize)
    }
    head+=src.attributes.position.count;capacity+=src.index.count
   }
   const Index=n>65534?Uint32Array:Uint16Array;
   g.setIndex(new T.BufferAttribute(new Index(capacity),1).setUsage(T.DynamicDrawUsage))
  }
  function updated(a,count){a.updateRange.offset=0;a.updateRange.count=a.itemSize*count;a.needsUpdate=true}
  function fill(src){
   let h=0;
   for(const m of src){
    if(boxes){
     const n=m.count;
     joined.instanceMatrix.array.set(m.instanceMatrix.array.subarray(0,n*16),h*16);
     for(const k of ['cell','coat'])g.attributes[k].array.set(m.geometry.attributes[k].array.subarray(0,n*4),h*4);
     h+=n
    }else{
     const a=m.geometry.index.array,{start,count}=m.geometry.drawRange,end=Math.min(a.length,start+count),base=offset.get(m);
     for(let j=start;j<end;j++)g.index.array[h++]=base+a[j]
    }
   }
   if(!h)return false;
   if(boxes){
    joined.count=h;updated(joined.instanceMatrix,h);updated(g.attributes.cell,h);updated(g.attributes.coat,h)
   }else{g.setDrawRange(0,h);updated(g.index,h)}
   joined.matrix.copy(src[0].matrix);joined.matrixWorldNeedsUpdate=true;
   return true
  }
  return {joined,items,fill,free(){joined.removeFromParent();if(boxes)joined.dispose();g.dispose()}}
 }
 function renderOffice(cam,transparent){
  if(!officeGroups.size){
   const bins=new Map();
   C.scene.traverse(m=>{
    if(!m.isMesh)return;
    const type=/^15F · .* · (cube|faces|AO)$/.exec(m.name)?.[1];
    if(!type)return;
    let group=bins.get(type);
    if(!group)bins.set(type,group=[]);
    group.push(m)
   });
   for(const [key,items] of bins)if(items.length>1)officeGroups.set(key,groupOffice(key,items))
  }
  const visible=new Set(),reset=[];
  C.scene.traverseVisible(o=>{if(o.isMesh)visible.add(o)});
  try{
   for(const [type,group] of officeGroups){
    if((type==='AO')!==transparent)continue;
    const src=group.items.filter(m=>visible.has(m)),q=src[0];
    if(src.length<2||src.some(m=>m.parent!==q.parent||m.material!==group.joined.material||!m.matrix.equals(q.matrix)))continue;
    if(!group.fill(src))continue;
    reset.push([group.joined,src]);
    for(const m of src)m.visible=false;
    q.parent.add(group.joined)
   }
   return R.render(W,cam)
  }finally{for(const [joined,src] of reset){joined.removeFromParent();for(const m of src)m.visible=true}}
 }

 // In perspective use the original unmixed solids' visibility tests.
 // The orthographic view keeps its direct, single-material buffers.
 function drawNear26(camera){
  const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const sphere=new T.Sphere(),restore=[]
  try{
   for(const part of C.wallParts26){
    const m=part.mesh
    if(!m.visible)continue
    const g=m.geometry
    m.updateWorldMatrix(true,false)
    if(!part.clip){
     const clip=part.clip=new T.BufferGeometry(),size=g.attributes.position.count
     for(const key in g.attributes)clip.setAttribute(key,g.attributes[key])
     clip.setIndex(new T.BufferAttribute(size>65535?new Uint32Array(size):new Uint16Array(size),1).setUsage(T.DynamicDrawUsage))
     if(!g.boundingSphere)g.computeBoundingSphere()
     clip.boundingSphere=g.boundingSphere
     g.addEventListener('dispose',()=>clip.dispose())
    }
    const clip=part.clip,ix=clip.index
    let start=0,n=0
    for(const [bounds,len]of part.ranges){
     const end=start+len
     if(fr.intersectsSphere(sphere.copy(bounds).applyMatrix4(m.matrixWorld)))
      for(let i=start;i<end;i++)ix.array[n++]=i
     start=end
    }
    if(n===start)continue
    restore.push([m,g])
    if(!n)m.visible=false
    else{ix.updateRange.count=n;ix.needsUpdate=true;clip.setDrawRange(0,n);m.geometry=clip}
   }
   return R.render(W,camera)
  }finally{for(const [m,g] of restore){m.geometry=g;m.visible=true}}
 }

 // 16F only. Preserve every local vertex and its original matrix on the GPU.
 // The same GPU buffers are reused until the visible poses change.
 let bench26=null
 // Fixed winding is meaningful only for the solids marked closed by Deck25.
 const normals29=new WeakMap()
 function faces29(s){
  if(normals29.has(s))return normals29.get(s)
  const p=s.attributes.position.array,I=s.index.array,f=new Float32Array(I.length)
  for(const [at,len] of s.closed25||[])for(let i=at;i<at+len;i+=3){
   const a=3*I[i],b=3*I[i+1],c=3*I[i+2]
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
   const X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2]
   f[i]=y*Z-z*Y;f[i+1]=z*X-x*Z;f[i+2]=x*Y-y*X
  }
  normals29.set(s,f)
  return f
 }
 function drawWide26(camera){
  const root=C.scene.getObjectByName('16F · a25')
  const src=root?.children.filter(m=>m.visible&&m.isInstancedMesh&&m.userData.bake05&&m.count)
  if(!src||src.length<4)return R.render(W,camera)
  const solid=src[0].material
  if(src.some(m=>m.material!==solid||!m.geometry.index)||!solid.vertexShader?.includes('instanceMatrix'))return R.render(W,camera)
  const nMax=32768,iMax=65536
  if(!bench26){
   const g=new T.BufferGeometry()
   const vs='attribute mat4 pose26;\n'+solid.vertexShader.replace('#ifdef USE_INSTANCING','#if 1').replaceAll('instanceMatrix','pose26')
   const mat=new T.ShaderMaterial({uniforms:solid.uniforms,vertexShader:vs,fragmentShader:solid.fragmentShader,side:solid.side,vertexColors:true})
   for(const [key,n] of [['position',3],['normal',3],['color',3],['attr25',2],['pose26',16]])
    g.setAttribute(key,new T.BufferAttribute(new Float32Array(nMax*n),n).setUsage(T.DynamicDrawUsage))
   g.setIndex(new T.BufferAttribute(new Uint16Array(iMax),1).setUsage(T.DynamicDrawUsage))
   bench26=new T.Mesh(g,mat);bench26.frustumCulled=false;bench26.visible=false
   bench26.name='A26 · 16F 원경 묶음';root.add(bench26)
  }
  const eye=camera.getWorldDirection(new T.Vector3()).negate()
  // Smooth camera changes only affect tiny faces of closed instances.
  // Keep every full-sized triangle in close shots and all open silhouettes.
  const width=(camera.top-camera.bottom)/camera.zoom
  const tiny=width>85?Math.min(1,(width-85)/60)*(width/1055)**2*.215:0
  const state=tiny+':'+eye.toArray().join(',')+':'+src.map(o=>[o.id,o.geometry.id,o.count,o.instanceMatrix.version].join('.')).join('/')
  if(bench26.userData.state!==state){
   const g=bench26.geometry,A=g.attributes,idx=g.index.array
   let n=0,k=0
   for(const m of src){
    const s=m.geometry,att=s.attributes,count=att.position.count,ix=s.index.array
    if(!ix.length)continue
    if(n+count*m.count>nMax||k+ix.length*m.count>iMax){bench26.userData.state=null;return R.render(W,camera)}
    for(let q=0;q<m.count;q++){
     for(const key of ['position','color','normal','attr25'])A[key].array.set(att[key].array,n*A[key].itemSize)
     const pose=m.instanceMatrix.array.subarray(q*16,q*16+16)
     for(let i=0;i<count;i++)A.pose26.array.set(pose,(n+i)*16)
     // All Deck25 poses are rotations around Y plus translation.
     const f=faces29(s),x=eye.x*pose[0]+eye.z*pose[2],z=eye.x*pose[8]+eye.z*pose[10]
     for(let i=0;i<ix.length;i+=3){
      const dot=f[i]*x+f[i+1]*eye.y+f[i+2]*z
      if(dot < -1e-10||dot>0&&dot<tiny)continue
      idx[k++]=ix[i]+n;idx[k++]=ix[i+1]+n;idx[k++]=ix[i+2]+n
     }
     n+=count
    }
   }
   for(const a of Object.values(A)){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}
   g.index.updateRange.count=k;g.index.needsUpdate=true;g.setDrawRange(0,k)
   bench26.userData.state=state
  }
  for(const m of src)m.visible=false
  bench26.visible=true
  try{return R.render(W,camera)}finally{bench26.visible=false;for(const m of src)m.visible=true}
 }

 let site26=null,far28=null
 let lower195=null
 // Cache the opaque, stationary part of the shop with the courtyard depth.
 // Glass, moving machinery and the live screens always draw against that depth.
 const fixed21=new Set()
 const zScene=new T.Scene(),solids22=new Map()
 let slabDepth=null
 // Reuse rt before its compositing pass. Its depth must never be sampled
 // while drawing to rt. MSAA retains the ordinary shading path.
 function prepass(camera){
  if(!camera.isOrthographicCamera||rt.samples||!rt.depthTexture)return
  // Match the packer’s change to distant199. At distant scale a long
  // raked cinema wall can cover less than a pixel. Keep its ordinary shading.
  C.nearFront22.value=(camera.top-camera.bottom)/camera.zoom<=36
  for(const m of solids22.values())m.visible=false
  for(const o of fixed21)if(C.nearFront22.value&&o.name==='R11 solid'||o===C.slabMesh22){
   let m=solids22.get(o)
   if(!m){
    m=new T.Mesh(o.geometry,o===C.slabMesh22?(slabDepth??=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})):C.wallDepth22)
    m.name='2F depth '+o.name;m.matrixAutoUpdate=false;m.frustumCulled=o.frustumCulled
    solids22.set(o,m);zScene.add(m)
   }
   o.updateWorldMatrix(true,false);m.matrix.copy(o.matrixWorld);m.matrixWorldNeedsUpdate=true;m.visible=true
  }
  R.setRenderTarget(rt);R.clear();R.render(zScene,camera);R.setRenderTarget(cell)
  C.front22.value=rt.depthTexture;C.useFront22.value=true
 }
 let state21=''
 function canBake21(o){
  if(!o.isMesh||o.material?.transparent||o.material?.map?.isVideoTexture||o.material?.depthWrite===false)return false
  if(C.floor12===15&&C.office26)return o.name.startsWith('15F · ')||o.name==='R11 solid'||o.name==='R11 lamp'
  if(C.deck25)return !!o.userData.bake05||o.name==='R11 solid'||o.name==='R11 lamp'
  return o===C.slabMesh22||o.name.startsWith('R19 ')||o.name==='R20 · 바깥벽 채움'||o.name==='R21 · 에스컬레이터 고정판'||
   o.name.startsWith("AN’s · 금속")||o.userData.wall18||
   o.name==='R11 solid'||o.name==='R11 lamp'
 }
 function still21(force){
  const list=[]
  C.scene.traverseVisible(o=>{if(canBake21(o))list.push(o)})
  const state05=C.deck25?[C.deck25.service.phase,C.deck25.service.alarm,day].join('/'):''
  const tag=state05+list.map(o=>[o.id,o.geometry.attributes.position.version,o.geometry.index?.version,o.instanceMatrix?.version,o.instanceColor?.version,o.material.version].join('.')).join('/')
  if(!force&&tag===state21)return false
  state21=tag;fixed21.clear()
  for(const o of list)fixed21.add(o)
  return true
 }
 function select21(inner,hold,fn){
  // Use the full floor shader once per static rebuild. During animation
  // reapply its colour at the original point in the opaque order, including
  // exact depth ties between the slab and the escalator threshold.
  const hidden=[],slab=C.slabMesh22,authored=slab?.material
  if(slab&&!hold){
   slab.material=C.plate22
   C.plate22.uniforms.img.value=cell.texture
   slab.renderOrder=0
  }
  try{
   inner.traverseVisible(o=>{if(o!==slab&&o.isMesh&&fixed21.has(o)!==hold){hidden.push(o);o.visible=false}})
   return fn()
  }finally{
   if(slab&&!hold){
    slab.material=authored
    slab.renderOrder=390
    C.plate22.uniforms.img.value=null
   }
   for(const o of hidden)o.visible=true
  }
 }
 // 실내 창밖용 카메라. 외부 화면에서 마지막으로 선택한 차량 행을 가져오지 않는다.
 const yardFr38=new T.Frustum(),yardVP38=new T.Matrix4(),yardEye38=new T.Vector3()
 let yardStamp38=-1
 // 지금 보는 층 바닥판 뒤에 통째로 숨은 1층 쇼윈도 마네킹은 안 그림(12/27). 세워 둔 차에도 걸어 봤으나 빠지는 차가 없어(247각도에서 2대) 뺌.
 // 바닥판 윗면을 0.5 m 칸 지도로 만들고, 물건을 감싼 공을 보는 방향으로 바닥판 높이까지 밀어 올린 자리가
 // 둘레 1 m 까지 모두 바닥판이면 = 화면에서 바닥판에 다 가림. 구멍·가장자리에 조금이라도 걸치면 그대로 그림. 끄기 ANS_HIDE41=false
 let plate41=null,dolls41=null
 function plateMap41(slab){
  const p=slab.geometry.attributes.position,ix=slab.geometry.index,n=ix?ix.count:p.count,q=[];slab.updateWorldMatrix(true,false)
  const v=new T.Vector3();let h=-Infinity,x0=1e9,z0=1e9,x1=-1e9,z1=-1e9
  for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(slab.matrixWorld);q.push(v.x,v.y,v.z);h=Math.max(h,v.y);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z)}
  const w=Math.ceil((x1-x0)*2)+1,d=Math.ceil((z1-z0)*2)+1,on=new Uint8Array(w*d),sum=new Int32Array((w+1)*(d+1))
  for(let i=0;i<q.length;i+=9){
   if(Math.min(q[i+1],q[i+4],q[i+7])<h-.02)continue
   const ax=(q[i]-x0)*2,az=(q[i+2]-z0)*2,bx=(q[i+3]-x0)*2,bz=(q[i+5]-z0)*2,cx=(q[i+6]-x0)*2,cz=(q[i+8]-z0)*2,area=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);if(Math.abs(area)<1e-9)continue
   for(let z=Math.max(0,Math.ceil(Math.min(az,bz,cz)));z<=Math.min(d-1,Math.max(az,bz,cz));z++)for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));x<=Math.min(w-1,Math.max(ax,bx,cx));x++){
    const a=((bx-ax)*(z-az)-(bz-az)*(x-ax))/area,b=((cx-bx)*(z-bz)-(cz-bz)*(x-bx))/area,c=((ax-cx)*(z-cz)-(az-cz)*(x-cx))/area
    if(a>=0&&b>=0&&c>=0)on[z*w+x]=1
   }
  }
  for(let z=0;z<d;z++)for(let x=0,r=0;x<w;x++){r+=on[z*w+x];sum[(z+1)*(w+1)+x+1]=sum[z*(w+1)+x+1]+r}
  return {slab,h,x0,z0,w,d,sum}
 }
 function hide41(camera){
  if(globalThis.ANS_HIDE41===false||!camera.isOrthographicCamera||C.floor12<3)return null
  let slab=plate41?.slab;if(!slab?.parent){slab=null;C.scene.traverse(o=>{if(!slab&&o.isMesh&&/ · 상업층 바닥·빛 지도$/.test(o.name))slab=o});plate41=slab&&plateMap41(slab)}
  if(!plate41||slab.material.transparent||!slab.material.depthWrite)return null
  for(let o=slab;o&&o!==C.scene;o=o.parent)if(!o.visible)return null
  const e=camera.matrixWorld.elements,gx=e[8],gy=e[9],gz=e[10],{h,x0,z0,w,d,sum}=plate41;if(gy<.2)return null
  return (x,y,z,r)=>{
   if(y+r>h-.3)return false
   const t=(h-y)/gy,R=r/gy+1,a=Math.floor((x+gx*t-R-x0)*2),b=Math.ceil((x+gx*t+R-x0)*2),u=Math.floor((z+gz*t-R-z0)*2),v=Math.ceil((z+gz*t+R-z0)*2)
   if(a<0||u<0||b>=w||v>=d)return false
   return sum[(v+1)*(w+1)+b+1]-sum[u*(w+1)+b+1]-sum[(v+1)*(w+1)+a]+sum[u*(w+1)+a]===(b-a+1)*(v-u+1)
  }
 }
 // 쇼윈도 마네킹 한 덩어리에서 보이는 것만 그림(이어진 것끼리 묶어서). 돌려주는 함수로 되돌림
 const ball41=new T.Sphere()
 function dollCut41(fr,hide){
  if(globalThis.ANS_HIDE41===false)return null
  if(!dolls41?.parent)dolls41=W.getObjectByName('옷장 35 · street')
  const m=dolls41,P=m?.userData.parts35;if(!P||!m.visible)return null
  const g=m.geometry,runs=[];let at=0;m.updateWorldMatrix(true,false)
  if(Array.isArray(m.material)||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity)return null
  for(const {n,ball} of P){
   ball41.copy(ball).applyMatrix4(m.matrixWorld);const c=ball41.center,last=runs[runs.length-1]
   if(fr.intersectsSphere(ball41)&&!hide?.(c.x,c.y,c.z,ball41.radius)){if(last&&last[0]+last[1]===at)last[1]+=n;else runs.push([at,n])}
   at+=n
  }
  if(at!==g.index.count)return null
  if(!runs.length){m.visible=false;return ()=>{m.visible=true}}
  if(runs[0][1]===at)return null
  if(runs.length===1||C.deck25){const e=runs[runs.length-1];g.setDrawRange(runs[0][0],e[0]+e[1]-runs[0][0]);return ()=>g.setDrawRange(0,Infinity)}
  const one=m.material;for(const [a,n] of runs)g.addGroup(a,n,0);m.material=[one]
  return ()=>{g.clearGroups();m.material=one}
 }
 let cell=null,backdrop=new T.Scene(),saved=[],previous=null
 const mat=fullPlane(backdrop,{bg:{value:null},zz:{value:null}},'varying vec2 v;uniform sampler2D bg;uniform highp sampler2D zz;void main(){gl_FragColor=linearToOutputTexel(texture2D(bg,v));gl_FragDepth=texelFetch(zz,ivec2(gl_FragCoord.xy),0).x;}')
 mat.depthWrite=true;mat.depthTest=true;mat.depthFunc=T.AlwaysDepth
 return {
  paint(camera,refresh,photo){
   if(!cell||cell.width!==rt.width||cell.height!==rt.height){
    cell?.dispose();cell=new T.WebGLRenderTarget(rt.width,rt.height,{depthTexture:new T.DepthTexture(rt.width,rt.height)})
    cell.texture.encoding=T.sRGBEncoding
    mat.uniforms.bg.value=cell.texture;mat.uniforms.zz.value=cell.depthTexture;refresh=true
   }
   if(C.floor12>=8){
    if(!lower195)lower195=roofs195(C)
    if(lower195){lower195.mesh.visible=!photo;lower195.ghost.obj.visible=false}
   }
   const inner=photo?cin11.deck.scene:C.scene
   const two=C.floor12===2&&!photo,span=(camera.top-camera.bottom)/camera.zoom
   if(C.useFront22){C.front22.value=null;C.useFront22.value=C.nearFront22.value=false}
   const wide=!photo&&camera.isOrthographicCamera&&(Number.isFinite(C.cutHeight)||span<40||C.floor12===15&&!window.B5?.lid&&!window.B5?.inside)&&(C.floor12<13&&C.floor12>2&&C.floor12!==6&&C.floor12!==7/* 7·6층은 층 파일이 스스로 줄임 */&&Number.isFinite(C.cutHeight)&&span>=33||C.floor12===13&&Number.isFinite(C.cutHeight)||C.floor12===14&&Number.isFinite(C.cutHeight)&&span>=14||C.floor12===17||C.floor12===16&&span>=16||C.floor12===15&&span>=54)&&(far28??=globalThis.ANSWide28?.start(C))
   // 14·15층 층 보기: 창밖용 간추린 바깥(view26)에는 중정 정원·테라스가 없으므로 13·16·17층과 같은 길로 그림
   const court26=!photo&&(C.floor12===14||C.floor12===15)&&camera.isOrthographicCamera&&Number.isFinite(C.cutHeight)&&(far28??=globalThis.ANSWide28?.start(C))
   const staffOnly=!!C.deck25&&!photo&&camera.isOrthographicCamera&&span<16
   const office=!!C.office26&&C.floor12===15&&!photo,plain46=Still46.at(C.floor12)&&camera.isOrthographicCamera&&!rt.samples,layered=(two||staffOnly||office)&&!plain46/* 2·15·16층의 옛 저장은 문·의자 하나만 움직여도 바깥까지 다시 그렸음 → 저장 그림(Still46)이 대신함(12/27) */
   const build21=layered&&still21(refresh||inner!==previous)
   const bakeClip05=fn=>staffOnly?cull195(W,camera,span,fn,false,Infinity,true):fn()
   const yard38=!photo&&typeof road26!=='undefined'&&road26?.stage
   const stamp38=yard38?(yard38.revision38||0):-1
   if(refresh||previous!==inner||build21||stamp38!==yardStamp38){
    yardStamp38=stamp38
    if(yard38){
     camera.updateMatrixWorld()
     yardFr38.setFromProjectionMatrix(yardVP38.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
     yardEye38.set(0,0,0).unproject(camera)
     // FIX41: 기존 차량 인스턴스와 그림자를 층 카메라로 갱신한다.
     if(globalThis.ANS_FIX41!==false&&C.floor12>=3)yardFr38.section41=camera
     try{road26.select(Number.isFinite(span)?span:40,yardFr38,yardEye38)}
     finally{yardFr38.section41=null}
    }
    const undoll41=yard38&&!photo?dollCut41(yardFr38,hide41(camera)):null
    still46.stale(refresh?'바깥 다시: '+Still46.cause:previous!==inner?'바깥: 다른 곳':build21?'바깥: 굽기':'바깥: 세워 둔 차');previous=inner
    inner.visible=false
    const oldAmbient=ambient.visible,oldSun=sun.visible,oldRig=rig.visible
    if((C.floor12>=8||globalThis.ANSSeason38)&&!photo){ambient.visible=sun.visible=true;rig.visible=false}
    // 14F/15F court daylight. Keep the real limestone and its relief on
    // both the surveyed rim and the sloping courses visible below it.
    const bounce26=!photo&&(C.floor12===14||C.floor12===15)?[1,.43,0][day]:0
    const rim26=bounce26&&building.wallMeshes.find(q=>q.name==='rim')?.material,tiles26=bounce26&&lower195?.mesh.material
    const rimLight26=rim26?.emissive,tilesLight26=tiles26?.emissive
    for(const m of [rim26,tiles26])if(m)wallOnly26(m)
    if(rimLight26)rim26.emissive=new T.Color(.362,.305,.212).multiplyScalar(bounce26)
    if(tilesLight26)tiles26.emissive=new T.Color(.323,.273,.193).multiplyScalar(bounce26)
    try{
     R.setRenderTarget(cell);R.info.reset();R.clear();if(two&&layered)prepass(camera);if(court26)court26.site(W,camera,span,()=>vista26.paint(W,camera,R));else if((C.floor12===13&&!wide||C.floor12===14||C.floor12===15||C.floor12===16&&camera.isPerspectiveCamera)&&!photo&&!(globalThis.ANS_HIGH35&&camera.isOrthographicCamera)/* 정밀 모드(same35)는 wide·court26 을 안 쓰므로 층 보기에서 간추린 바깥(view26: 큰 화면·램프·파라솔·다리가 없음)으로 떨어졌음 → 16·17층처럼 바깥 전부 그림(12/27) */)(site26??=view26(T,C)).draw(W,camera,R,wide?wide.site:cull195);
     else if(wide)wide.site(W,camera,span,()=>vista26.paint(W,camera,R))
     else if(!(!photo&&C.sealed29?.(camera))&&!(staffOnly&&C.covered05(camera))&&!(C.floor12===17&&!photo&&C.vip17?.covered(camera))){
      if(camera.isPerspectiveCamera&&!photo&&(C.floor12===7||C.floor12>=10)){
       // Conservatively bound stationary exterior geometry against the actual
       // window camera. Avoid submitting invisible yard and facade clusters.
       cull195(W,C.floor12===17&&C.vip17?throughSouth17(camera):camera,24,()=>vista26.paint(W,camera,R),true,Infinity,false,C.floor12===17&&C.vip17?3:2)
      }else cull195(W,camera,(camera.top-camera.bottom)/camera.zoom,()=>vista26.paint(W,camera,R),C.floor12===1&&!photo,two?C.cutHeight:C.deck25&&!photo?Infinity:null,!!C.deck25)
     }
     C.staticBatch={...R.info.render}
    }finally{
     undoll41?.()
     if(rimLight26)rim26.emissive=rimLight26
     if(tilesLight26)tiles26.emissive=tilesLight26
     ambient.visible=oldAmbient;sun.visible=oldSun;rig.visible=oldRig;inner.visible=true
    }
   }
   if(lower195)lower195.ghost.show(camera,photo,cell.texture)
   for(let child of W.children)if(child!==inner&&child!==rig&&child!==lower195?.ghost.obj&&child.visible){saved.push(child);child.visible=false}
   const color=W.background;W.background=null
   try{
    if(layered){
     if(build21){
      still46.stale('층 안 굽기')
      R.setRenderTarget(cell)
      if(office)R.info.reset()
      select21(inner,true,()=>bakeClip05(()=>office?(wide?wide.floor(W,camera,span,()=>renderOffice(camera,false)):renderOffice(camera,false)):R.render(W,camera)))
      if(office)C.office26.baked={...R.info.render}
     }
     if(two){C.front22.value=null;C.useFront22.value=C.nearFront22.value=false}
     still46.draw(camera,inner,()=>R.render(backdrop,screen),()=>select21(inner,false,()=>cull195(W,camera,span,()=>office?(wide?wide.floor(W,camera,span,()=>renderOffice(camera,true)):renderOffice(camera,true)):R.render(W,camera),false,Infinity,staffOnly,office)),lower195?.ghost.obj)
     if(office&&build21){
      for(const k of ['calls','triangles','lines','points'])R.info.render[k]+=C.office26.baked[k]
     }
    }else still46.draw(camera,inner,()=>R.render(backdrop,screen),()=>{
    if(wide&&C.floor12===16)cull195(W,camera,span,()=>wide.floor(W,camera,span,()=>drawWide26(camera)),false,Infinity,true)
    else if(wide)wide.floor(W,camera,span,()=>R.render(W,camera))
    else if(C.floor12===16&&!photo&&camera.isPerspectiveCamera){
     const pack=far28??=globalThis.ANSWide28.start(C)
     cull195(W,camera,span,()=>pack.close16(()=>R.render(W,camera)),false,Infinity,true)
    }
    else cull195(W,camera,span,()=>C.floor12===16&&!photo&&camera.isOrthographicCamera&&span>=16?drawWide26(camera):camera.isPerspectiveCamera&&!photo&&C.wallParts26?drawNear26(camera):R.render(W,camera),C.floor12===1&&!photo,(C.deck25||C.floor12===14&&camera.isPerspectiveCamera)&&!photo?Infinity:null,!!C.deck25,C.floor12===14&&!photo&&camera.isPerspectiveCamera?3:C.floor12===14&&!photo)
    },lower195?.ghost.obj)
   }finally{
    if(two){C.front22.value=null;C.useFront22.value=C.nearFront22.value=false}
    if(lower195)lower195.ghost.obj.visible=false
    W.background=color
    for(let q of saved)q.visible=true
    saved.length=0
   }
  },
  dispose(){still46.dispose();far28?.dispose();for(const q of officeGroups.values())q.free();officeGroups.clear();bench26?.geometry.dispose();bench26?.material.dispose();bench26?.removeFromParent();bench26=null;site26?.dispose();C.plate22?.dispose();slabDepth?.dispose();C.wallDepth22?.dispose();solids22.clear();zScene.clear();lower195?.free();cell?.dispose();mat.dispose();backdrop.children[0].geometry.dispose()}
 }
}


// R19.5 C. Preserve authored geometry and the source order of glass surfaces.
// Each chunk uses its exact object-space box. Filter with the orthographic
// camera before submission, then restore shared exterior buffers in finally.
// 중정 아래(정원·테라스 카페·계단·야외 자리)를 빼도 되는 때 = 방 안 눈높이에서 볼 때만.
// 위에서 보는 층 보기에서는 어느 층이든 그대로 보임. 16층(packs/floor-16F.js)도 이 함수를 씀.
// 휜 긴 의자 윗면: 귀 자르기로 나누면 2.5 m 길이에 1 mm짜리 바늘 세모가 생겨 윗면에 회색 점선이 보였음(12/25 눈검사) → 앞줄·뒷줄을 번갈아 잇는 고른 세모. 끝 두 변(양쪽이 직각에 가까운 변)을 못 찾으면 null.
globalThis.benchTop26=poly=>{
 const N=poly.length;if(N<5)return null
 const D=k=>{const a=poly[k%N],b=poly[(k+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 const sharp=k=>{const a=D((k+N-1)%N),b=D(k);return a[0]*b[0]+a[1]*b[1]<.5},ends=[]
 for(let k=0;k<N;k++)if(sharp(k)&&sharp((k+1)%N))ends.push(k)
 if(ends.length!==2)return null
 const [a,b]=ends,P=[],Q=[];for(let k=a+1;k<=b;k++)P.push(k);for(let k=b+1;k<=a+N;k++)Q.unshift(k%N)
 if(P.length<2||Q.length<2)return null
 const run=q=>{const d=[0];for(let i=1;i<q.length;i++)d.push(d[i-1]+Math.hypot(poly[q[i]][0]-poly[q[i-1]][0],poly[q[i]][1]-poly[q[i-1]][1]));return d.map(v=>v/d.at(-1))}
 const p=run(P),q=run(Q),out=[];let i=0,j=0
 const put=(x,y,z)=>{const [A,B,C]=[x,y,z].map(k=>poly[k]),s=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);out.push(s>0?[x,y,z]:[x,z,y])}
 while(i<P.length-1||j<Q.length-1){
  if(j===Q.length-1||i<P.length-1&&p[i+1]<=q[j+1]){put(P[i],P[i+1],Q[j]);i++}else{put(P[i],Q[j+1],Q[j]);j++}
 }
 return out
}
globalThis.courtBelow26=(name,cam)=>cam.isPerspectiveCamera&&/^(테라스 카페 4–7F|4F · 노을 언덕|티크 스툴|파라솔과 비스트로|테라조 선반 · 발걸이|자두색 라운지 18석|전망 라운지 · 3섬|계단 · 7층 → 8층)/.test(name)
function cull195(W,cam,span,render,atrium199=false,clip21=null,deck25=false,site26=false){
 const precise15=site26===3||site26===14,lens26=site26===2||precise15,upper21=clip21!==null
 if(upper21)atrium199=true
 const distant=atrium199&&span>=33,eye=cam.getWorldDirection(new T.Vector3()).negate(),flat=distant&&eye.y>.99995
 const pixel=span/Math.max(innerHeight,800)
 if(span>33&&!distant || !cam.isOrthographicCamera&&!site26)return render()
 const memo=cull195.memo||(cull195.memo=new WeakMap),undo=[]
 const fr=new T.Frustum(),mv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),local=new T.Matrix4()
 const ball=new T.Sphere(),M=new T.Matrix4()
 W.updateMatrixWorld(true)
 let sealed199=!upper21&&atrium199&&span<32&&eye.y>.45
 if(sealed199)for(const sx of [-1,1])for(const sy of [-1,1]){
  const q=new T.Vector3(sx,sy,0).unproject(cam)
  q.addScaledVector(eye,(.29-q.y)/eye.y)
  if(q.x<269||q.x>331||q.z< -(Math.abs(q.x-300)<19?57.8:53.4)||q.z>12)sealed199=false
 }
 function filter(o){
  if(!o.isMesh||o.geometry?.isInstancedBufferGeometry&&!o.isInstancedMesh)return
  if(globalThis.ANSSeason38?.keep(o))return
  if(deck25&&upper21&&clip21===Infinity){
   const low=courtBelow26(o.name,cam)
   const garden=o.parent?.name==='북쪽 아치 · 공용 라운지 8F'
   if(span>20&&cam.isPerspectiveCamera&&/^(Planting |yard\.|Ground •|Plinth shadow|road\/|grass$)/.test(o.name)){o.visible=false;undo.push(()=>o.visible=true);return}
   if(low||garden&&o.isInstancedMesh&&(flat||span<28&&eye.y>.42)){
    o.visible=false;undo.push(()=>o.visible=true);return
   }
  }
  if(deck25&&upper21&&clip21===Infinity&&o.parent?.userData.wallSign197&&o.parent?.name?.startsWith('테라스 · ')){
   o.visible=false;undo.push(()=>o.visible=true);return
  }
  if(sealed199&&/^(yard\.(paving|paint|asphalt)|Plinth shadow|Ground •|Planting •|road\/(asphalt|paint|paving)|grass$)/.test(o.name)){
   o.visible=false;undo.push(()=>o.visible=true);return
  }
  let g=o.geometry,p=g?.attributes?.position
  if(!p)return
  if(o.isInstancedMesh){
   // The storey is a true section. A vertical view sees only upper faces of the box instances.
   const cabin=!!o.userData.cabin18||!!((deck25||site26)&&/^EV · car/.test(o.name)),flora=/^Planting /.test(o.name)
   const roofSeat26=lens26&&o.parent?.name==='북쪽 아치 · 공용 라운지 8F'
   if(!roofSeat26&&!cabin&&!flora&&!(distant&&g.type==='BoxGeometry'))return
   if(flat&&!cabin&&g.type==='BoxGeometry'&&g.index?.count===36&&o.material.side===0){
    const {start,count}=g.drawRange
    g.setDrawRange(12,6)
    undo.push(()=>g.setDrawRange(start,count))
   }
   if(!roofSeat26&&!cabin&&!flora&&(!distant||flat))return
   fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
   if(!g.boundingSphere)g.computeBoundingSphere()
   const m=o.instanceMatrix,c=o.instanceColor,n=o.count,plant=flora
   let d=memo.get(o)
   if(!d){d={sm:m.clone(),sc:c?.clone()};memo.set(o,d)}
   // Keep the authored plants, placements and leaf atlas. Far LOD retains
   // the trunk and the larger sprays. It is scoped to this render pass.
   // Zoom never thins the leaves (the lawn seen from the 14F windows keeps its own light copy).
   if(site26===14&&cam.position.y>55&&!cam.isOrthographicCamera&&flora&&g.index&&g.attributes.uv){
    if(!d.index199)d.index199=new WeakMap()
    let lod=d.index199.get(g)
    const tied=g.index
    if(!lod){
     const old=tied.array,uv=g.attributes.uv,p=g.attributes.position.array,ids=[]
     const bloom=!!g.attributes.flowerHead,low=bloom||/shrub/.test(o.name)
     for(let j=0;j<old.length;j+=6){
      const a=old[j],b=old[j+1],r=old[j+2]
      const wood=uv.getX(a)>.751&&uv.getY(a)>.75&&uv.getY(b)>.75
      const w=(p[3*a]-p[3*r])**2+(p[3*a+1]-p[3*r+1])**2+(p[3*a+2]-p[3*r+2])**2
      if(wood){if(low||p[3*a+1]>3.3)continue}
      else if(low){if(!g.attributes.flowerHead?.getX(a)&&(Math.floor(a/4)%2))continue}
      else if(w<.79)continue
      ids.push(...old.subarray(j,j+6))
     }
     lod=new T.BufferAttribute(new tied.array.constructor(ids),1)
     d.index199.set(g,lod)
    }
    g.index=lod;undo.push(()=>g.index=tied)
   }
   // For opaque single-colour cuboids only: turn the three visible sides
   // onto +X +Y +Z using a determinant-positive signed permutation.
   // This uses the same positions, colours and normals in a single draw.
   const half=distant&&!flat&&!cabin/* 유리 승강기 문짝·벽판은 이렇게 바꾸면 멀리서 사라짐(12/25) */&&g.type==='BoxGeometry'&&g.index?.count===36&&o.material.side===0&&!o.material.map&&!o.material.transparent
   const dir=half&&eye.clone().transformDirection(M.copy(o.matrixWorld).invert())
   if(half){
    const full=g.index
    if(!d.half199)d.half199=new T.BufferAttribute(new Uint16Array([0,12,24].flatMap(j=>Array.from(full.array.slice(j,j+6)))),1)
    g.index=d.half199;undo.push(()=>g.index=full)
   }


   const {sm,sc}=d
   // Every per-item attribute moves with its item. Furniture finish and wood grain were left behind,
   // so cabinets took a neighbour's colour whenever the view or the zoom changed (2F, 12/24).
   const plantAttrib=atrium199&&Object.entries(g.attributes).filter(([k,v])=>v.isInstancedBufferAttribute)
   const aux=plantAttrib?plantAttrib.map(([k,v])=>[k,v,d[k]??(d[k]=v.clone())]):[]
   let k=0
   for(let i=0;i<n;i++){
    if(atrium199&&!plant&&m.array[i*16+13]<-100)continue
    M.fromArray(m.array,i*16)
    if(distant&&!plant){
     let b=M.elements,W=Math.abs(b[0])+Math.abs(b[2])+Math.abs(b[1]),D=Math.abs(b[8])+Math.abs(b[10]),H=Math.abs(b[4])+Math.abs(b[5])+Math.abs(b[6])
     if(Math.max(W,H,D)<pixel*.6||Math.max(W*D,W*H,D*H)<pixel*pixel*.3)continue // under one screen dot
    }
    ball.copy(g.boundingSphere).applyMatrix4(M)
    if(plant)ball.radius+=6
    if(!fr.intersectsSphere(ball))continue
    if(plant&&!atrium199)return
    for(let j=0;j<16;j++)sm.array[k*16+j]=m.array[16*i+j]
    if(half){
     const b=M.elements,t=16*k,B=sm.array
     const ax=(dir.x*b[0]+dir.y*b[1]+dir.z*b[2])<0?-1:1
     const ay=(dir.x*b[4]+dir.y*b[5]+dir.z*b[6])<0?-1:1
     const az=(dir.x*b[8]+dir.y*b[9]+dir.z*b[10])<0?-1:1
     const i0=AX(0),i1=AX(8)
     function AX(j){return t+(ax*ay*az<0?8-j:j)}
     for(let j=0;j<3;j++){B[i0+j]=ax*b[j];B[t+4+j]=ay*b[j+4];B[i1+j]=az*b[j+8]}
    }

    for(const [,old,small] of aux){const z=small.itemSize;for(let j=0;j<z;j++)small.array[k*z+j]=old.array[i*z+j]}
    if(c)for(let j=0;j<3;j++)sc.array[k*3+j]=c.array[3*i+j]
    k++
   }
   if(!k){o.visible=false;undo.push(()=>o.visible=true);return}
   if((!plant||atrium199)&&(k<n||half)){
    for(const [name,old,small] of aux){small.needsUpdate=true;g.setAttribute(name,small);undo.push(()=>g.setAttribute(name,old))}
    sm.needsUpdate=true;if(c)sc.needsUpdate=true
    o.count=k;o.instanceMatrix=sm;if(c)o.instanceColor=sc
    undo.push(()=>{o.count=n;o.instanceMatrix=m;if(c)o.instanceColor=c})
   }
   return
  }
  if(atrium199&&span<=28&&p.count>=3&&!o.isInstancedMesh&&/^(yard\.|road\/|out$|inn$|vc$|rim$|lin$|box$|grass$|wood$|lamp$|glass$|door$|쇼윈도|측문|Planting|1F • campaign)/.test(o.name)){
   if(!g.boundingBox)g.computeBoundingBox()
   fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
   if(!fr.intersectsBox(g.boundingBox)){o.visible=false;undo.push(()=>o.visible=true);return}
  }
  // Merging the 16F wall must not activate the large-mesh tiny-face filter.
  if(deck25&&o.name==='R20 · 바깥벽 채움')return
  if(p.count<(atrium199&&span<30?24:2500) || !(precise15&&/^(하늘 마당 · 8층|Courtyard\.lights)/.test(o.name))&&!(lens26&&/^(R19.8 · sloping|cw|inn$|rim$)/.test(o.name))&&!(deck25&&(p.count>870||span<16&&/^(A25 · (단면 유리|glass|leaves)|EV · )/.test(o.name)))&&!/^(측문|1F • campaign|Planting|glass$|door$|wood$|lamp$|yard\.|4F ·|road\/|쇼윈도|box$|vc$|rim$|lin$|out$|inn$|테라스 카페 4–7F|concourse\.)/.test(o.name)||!p.isBufferAttribute||p.itemSize!==3||Array.isArray(o.material)||g.index?.usage===T.DynamicDrawUsage)return
  const a=g.index,D=g.drawRange,s=D.start,n=Math.min(D.count,(a?a.count:p.count)-s)
  if(n<(atrium199&&span<30?24:600)||s%3||n%3)return
  let h=memo.get(g)
  if(!h||h.a!==a||h.version!==a?.version||h.p!==p||h.rev!==p.version){
   const orig=a?.array||((p.count>65534?new Uint32Array(p.count):new Uint16Array(p.count)).map((_,i)=>i))
   const temp=new T.BufferAttribute(new orig.constructor(orig.length),1).setUsage(T.DynamicDrawUsage)
   h={a,version:a?.version,p,rev:p.version,orig,temp,grid:[]};memo.set(g,h)
   for(let i=0;i<orig.length;i+=60){
    const end=Math.min(i+60,orig.length),b=new T.Box3(),V=new T.Vector3()
    const low=g.attributes.treeY18,wall=g.attributes.fvw
    for(let l=i;l<end;l++){
     b.expandByPoint(V.fromArray(p.array,orig[l]*3))
     // Same for trees and walls the shader sets lower than their stored height.
     if(low&&low.getX(orig[l])>0){V.y=low.getX(orig[l]);b.expandByPoint(V)}
     else if(wall&&wall.getX(orig[l])>.5&&wall.getX(orig[l])<20.5){V.y-=2.4;b.expandByPoint(V)}
    }
    h.grid.push(b.expandByScalar(.12))
   }
  }
  fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
  // On 1F the original exterior shader clips the building at <=3.60m.
  // For a distant view, drop those invisible triangles before GPU submission.
  const shell=distant&&/^(box|vc|out|inn|lin|rim)$/.test(o.name)
  const sight=eye.clone().transformDirection(M.copy(o.matrixWorld).invert())
  const cull=deck25&&distant&&upper21||distant&&(shell||/^(yard\.structure|road\/street furniture|쇼윈도)/.test(o.name))
  const one=o.material.side===0,vertices=p.array
  // 15F window cameras only. Adjacent facets of the same wall or deck
  // often straddle the frustum. A whole triangle has to be outside the
  // SAME plane, plus a 12 cm guard for joins, before we can omit it.
  function outside15(a,b,c){
   for(let i=0;i<6;i++){
    const pl=fr.planes[i],{x,y,z}=pl.normal,w=-pl.constant-.12;
    if(vertices[a]*x+vertices[a+1]*y+vertices[a+2]*z<w &&
       vertices[b]*x+vertices[b+1]*y+vertices[b+2]*z<w &&
       vertices[c]*x+vertices[c+1]*y+vertices[c+2]*z<w)return true
   }
   return false
  }
  let k=0
  const out46=GPU26.pad(h.temp.array)
  for(let j=Math.floor(s/60);j<h.grid.length&&j*60<s+n;j++){
   if(!fr.intersectsBox(h.grid[j]))continue
   const l=Math.max(s,60*j),u=Math.min(s+n,60*j+60)
   if(!precise15&&!(deck25&&span<16)&&!cull){out46.set(h.orig.subarray(l,u),k);k+=u-l;continue}
   for(let q=l;q<u;q+=3){
    const ai=h.orig[q],bi=h.orig[q+1],ci=h.orig[q+2],a=ai*3,b=bi*3,c=ci*3
    if(precise15){
     if(outside15(a,b,c))continue
     out46[k++]=ai;out46[k++]=bi;out46[k++]=ci;continue
    }
    if(deck25&&span<16){
     function f(i){
      const e=local.elements,x=vertices[i],y=vertices[i+1],z=vertices[i+2]
      const X=x*e[0]+y*e[4]+z*e[8]+e[12],Y=x*e[1]+y*e[5]+z*e[9]+e[13]
      return (X<-1.001?1:X>1.001?2:0)|(Y<-1.001?4:Y>1.001?8:0)
     }
     if(f(a)&f(b)&f(c))continue
     out46[k++]=ai;out46[k++]=bi;out46[k++]=ci;continue
    }
    if(shell&&Math.min(vertices[a+1],vertices[b+1],vertices[c+1])+o.matrixWorld.elements[13]>(upper21?clip21+.015:3.615))continue
    const x=vertices[b]-vertices[a],y=vertices[b+1]-vertices[a+1],z=vertices[b+2]-vertices[a+2]
    const X=vertices[c]-vertices[a],Y=vertices[c+1]-vertices[a+1],Z=vertices[c+2]-vertices[a+2]
    const area=(y*Z-z*Y)*sight.x+(z*X-x*Z)*sight.y+(x*Y-y*X)*sight.z
    if(one&&area<=0||Math.abs(area)<1e-10)continue // 크기로는 안 뺌(12/25): 33 m 를 넘으면 16층 술병·나무살·책상 물건이 이가 빠졌음. 뒷면·옆으로 선 면만 뺌
    out46[k++]=ai;out46[k++]=bi;out46[k++]=ci
   }
  }
  if(!k){o.visible=false;undo.push(()=>o.visible=true);return}
  if(k===n)return
  GPU26.diff(h.temp,out46,k)
  const count=D.count;g.index=h.temp;g.setDrawRange(0,k)
  undo.push(()=>{g.index=a;g.setDrawRange(s,count)})
 }
 try{W.traverseVisible(filter);return render()}finally{for(let i=undo.length-1;i>=0;i--)undo[i]()}
}

;
// R19.5 10. Join opaque straight walls and their matching caps *before* packing.
;(function(g){
 const ledger=g.ANS_JOINT195=g.ANS_JOINT195||{},abs=Math.abs,mm=x=>Math.round(x*10000)/10
 const fresh=()=>({walls:0,checked:0,before:0,after:0,maxGapMm:0,caps:0,records:[]})
 function pairs(walls,r,lower,layer){
  const P=[]
  r.walls+=walls.length
  for(let i=0;i<walls.length;i++){
   const a=walls[i]
   for(let j=i+1;j<walls.length;j++){
    const b=walls[j],x=b.x-a.x,y=b.y-a.y
    if(abs(x)+abs(y)>(a.L+b.L)*.72+1||abs(a.h-b.h)>.3||abs(a.u*b.u+a.v*b.v)>.003)continue
    const det=a.u*b.v-a.v*b.u,A=(x*b.v-y*b.u)/det,B=(x*a.v-y*a.u)/det
    const da=abs(A)-a.L/2,db=abs(B)-b.L/2
    if(da>b.w/2+.085||db>a.w/2+.085)continue
    let ea=da>=-b.w/2-.02,eb=db>=-a.w/2-.02
    if(!ea&&!eb)continue
    P.push({a,b,A,B,ea,eb,x:a.x+A*a.u,y:a.y+A*a.v,da,db,rank:Math.max(0,da-b.w/2,db-a.w/2)})
   }
  }
  P.sort((a,b)=>a.rank-b.rank)
  // At a staggered three-wall return the common crosspiece must span
  // both vertical cuts. Give it priority over the single-ended members.
  if(!lower)for(let {a,b,A,B,ea,eb} of P)if(ea&&eb&&a.cap&&b.cap){
   let sa=Math.sign(A),sb=Math.sign(B)
   a[sa]=(a[sa]||0)+1;b[sb]=(b[sb]||0)+1
  }
  function measure(a,t){let s=Math.sign(t)||1;return abs(t)-a.node.scale[a.axis]/2-s*((a.node.position.x-a.x)*a.u+(-a.node.position.z-a.y)*a.v)}
  function join(a,t,delta){
   let n=a.node,s=Math.sign(t)||1
   n.scale[a.axis]+=delta;n.position.x+=s*delta*a.u/2;n.position.z-=s*delta*a.v/2
  }
  for(let {a,b,A,B,ea,eb,da,db,x,y} of P){
   let before=0,after=0,cap=0
   if(lower){
    // Below grade: these spans already have a separate miter pass.
    before=Math.max(0,da-b.w/2,db-a.w/2)
    if(before>.003) {
     // Recover the actual leading corner, including miter offsets. Only extend
     // the terminating wall in its own local direction, never the door object.
     const bridge=(m,t,reach)=>{
       if(abs(t)-m.L/2-reach<.003)return 0
       let sign=Math.sign(t),edge=abs(t)-reach,pts=[]
       for(let [p,w] of lower){
        for(let i=0;i<w.count;i++){
         if(w.getX(i)!==m.code)continue
         const xx=p.getX(i)-m.x,yy=p.getZ(i)-m.y
         if(abs(abs(xx*m.v-yy*m.u)-m.w/2)>.0025)continue
         const d=(xx*m.u+yy*m.v)*sign
         if(d<m.L/2-.004||d>edge+2*reach+.012)continue
         pts.push([p,i,d])
        }
       }
       const read=()=>Math.max(0,edge-Math.max(m.L/2,...pts.map(([p,i])=>((p.getX(i)-m.x)*m.u+(p.getZ(i)-m.y)*m.v)*sign)))
       if(read()>.003){
        for(let [p,i,d] of pts){
         const delta=(edge-d+.0004)*sign
         if(abs(delta)>.09)continue
         p.setX(i,p.getX(i)+delta*m.u);p.setZ(i,p.getZ(i)+delta*m.v)
         p.needsUpdate=true
        }
       }
       return read()
     }
     after=Math.max(bridge(a,A,b.w/2),bridge(b,B,a.w/2))
    }else after=before
   }else{
    const prevA=ea&&a.used.has(Math.sign(A)),prevB=eb&&b.used.has(Math.sign(B))
    const nA=a[Math.sign(A)]||0,nB=b[Math.sign(B)]||0
    if((prevA||prevB)&&!(ea&&eb&&a.cap&&b.cap&&nA!==nB&&!(prevA&&prevB)&&((prevA&&nA>nB)||(prevB&&nB>nA))))continue
    if(ea)a.used.add(Math.sign(A))
    if(eb)b.used.add(Math.sign(B))
    const lead=ea&&eb&&(nA!==nB?nA>nB:da-db<-.004||abs(da-db)<=.004&&a.L>=b.L)
    for(let [m,n] of [[a,b],[a.cap,b.cap]]){
     if(!m||!n)continue
     const wa=n.w/2,wb=m.w/2,fa=lead?wa:-wa,fb=ea&&eb&&!lead?wb:-wb
     const gap=()=>Math.max(0,measure(m,A)+fa,measure(n,B)+fb)
     before=Math.max(before,gap())
     if(ea)join(m,A,Math.max(prevA?0:-Infinity,measure(m,A)+fa+.0003))
     if(eb)join(n,B,Math.max(prevB?0:-Infinity,measure(n,B)+fb+.0003))
     after=Math.max(after,gap())
     if(m!==a){r.caps++;cap=1}
    }
   }
   r.checked++
   if(before>.0100001)r.before++
   if(after>.0100001)r.after++
   r.maxGapMm=Math.max(r.maxGapMm,mm(after))
   r.records.push([layer,+x.toFixed(3),+y.toFixed(3),ea&&eb?'L':'T',mm(before),mm(after),cap])
  }
 }
 g.surveyLower195=(key,raw,scene)=>{
  let r=ledger[key]=fresh(),geo=[]
  scene.traverse(o=>{
   let p=o.geometry?.attributes
   if(p?.fvw&&!o.userData.entries)geo.push([p.position,p.fvw])
  })
  pairs(raw.filter(q=>q.ya==null&&!q.partition18&&q.L>.025&&q.t>0).map(q=>({x:q.x,y:q.z,L:q.L,w:q.t,u:q.dx,v:q.dz,h:0,code:q.v})),r,geo,'dept')
 }
 g.surveyInside195=(C,key,layers,more=false)=>{
  let r=ledger[key]=more&&ledger[key]||fresh()
  for(let layer of layers){
   let walls=[],caps=new Map(),ox=C.scene.position.x,oz=C.scene.position.z
   for(let m of C.groups[layer]?.children||[]){
    let d=m.userData
    if(!d.wall18||!d.block||d.header195||d.live11||d.door195||m.material?.transparent||abs(m.rotation.x)+abs(m.rotation.z)>.001)continue
    let axis=m.scale.x>=m.scale.z?'x':'z',w=Math.min(m.scale.x,m.scale.z),L=m.scale[axis],H=m.scale.y
    if(w<.044||w>.46||L<.18||H>.15&&H<1.4)continue
    let t=m.rotation.y-(axis==='z'?Math.PI/2:0),x=m.position.x,y=-m.position.z,h=m.position.y-H/2
    let a={x,y,u:Math.cos(t),v:Math.sin(t),node:m,L,w,h,H,axis,used:new Set(),k:x.toFixed(3)+','+y.toFixed(3)}
    if(H>=1.4)walls.push(a)
    else{if(!caps.has(a.k))caps.set(a.k,[]);caps.get(a.k).push(a)}
   }
   for(let a of walls)a.cap=caps.get(a.k)?.find(b=>abs(a.h+a.H-b.h)<.03&&abs(a.L-b.L)<.03&&abs(a.w-b.w)<.03&&a.axis===b.axis)
   let start=r.records.length
   pairs(walls,r,false,layer)
   for(let i=start;i<r.records.length;i++){let o=r.records[i];o[1]=+(ox+o[1]).toFixed(3);o[2]=+(oz-o[2]).toFixed(3)}
  }
 }
})(globalThis)
// 12/24 벽 이음새(광수 "벽마다 이음새가 다 튀어나와 있고 매끄럽지가 않아"): 2~17층 벽 상자들을 한 덩이로 묶기 전에
// 끝을 서로 맞물리게 자른다. 두 벽이 만나는 모서리는 비스듬히, 꽂힌 벽은 상대 벽 가운데까지, 한 줄로 이어진 벽은 사이 틈 없이.
// 벽의 자리·두께·높이·색은 그대로이고 끝 길이만 바뀐다(최대 34 cm, 벽 속에 묻히는 부분). 면 수도 그대로.
;(function(g){
 // walls=[{x,y,a,L,w}] → w.e = 끝마다 [뒤쪽 면, 앞쪽 면]의 길이(벽 가운데에서 잰 값), w.wide = 문 위 덮개의 새 폭
 // thin=false(주차층): 두께가 훨씬 얇은 칸막이는 맞출 상대로 치지 않음
 function wallEnds26(W,thin=true){
  const {cos,sin,hypot,abs,min,max}=Math,cell=new Map()
  for(const w of W){w.u=cos(w.a);w.v=sin(w.a);w.e=[[-w.L/2,-w.L/2],[w.L/2,w.L/2]];w.kind=[0,0]}
  const key=(x,y)=>Math.floor(x/2)+','+Math.floor(y/2)
  for(const w of W)if(!w.head){const n=max(1,Math.ceil(w.L/1.5)),seen=new Set();for(let k=0;k<=n;k++){const t=(k/n-.5)*w.L,q=key(w.x+t*w.u,w.y+t*w.v);if(!seen.has(q)){seen.add(q);if(!cell.has(q))cell.set(q,[]);cell.get(q).push(w)}}}
  const near=(x,y)=>{const o=new Set(),i=Math.floor(x/2),j=Math.floor(y/2);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const w of cell.get((i+a)+','+(j+b))||[])o.add(w);return o}
  const hit=(px,py,u,v,qx,qy,s,t)=>{const d=u*t-v*s;return abs(d)<.03?null:((qx-px)*t-(qy-py)*s)/d}
  for(const w of W){
   if(w.head)continue
   for(const s of [0,1]){
    const S=s?1:-1,tx=w.x+S*w.L/2*w.u,ty=w.y+S*w.L/2*w.v,dx=-S*w.u,dy=-S*w.v,h=w.w/2,E=[];let T=null
    for(const o of near(tx,ty)){
     if(o===w||!thin&&o.w<w.w*.7)continue
     const c=w.u*o.v-w.v*o.u,X=tx-o.x,Y=ty-o.y,t=X*o.u+Y*o.v,n=abs(Y*o.u-X*o.v)
     if(abs(c)>.12){
      // 끝이 다른 벽 몸통에 꽂힘
      const k=hit(tx,ty,w.u,w.v,o.x,o.y,o.u,o.v);if(k===null||abs(k)>.3)continue
      const at=(tx+k*w.u-o.x)*o.u+(ty+k*w.v-o.y)*o.v
      if(abs(at)<o.L/2-min(Math.max(.12,h+.03),o.L*.2)){if(!T||abs(k)<abs(T.k))T={o,k};continue}
     }
     for(const r of [0,1]){const R=r?1:-1,ox=o.x+R*o.L/2*o.u,oy=o.y+R*o.L/2*o.v,D=hypot(ox-tx,oy-ty)
      if(D<.02+(w.w+o.w)*.62)E.push({o,r,D,dx:-R*o.u,dy:-R*o.v})}
    }
    let out=null,kind=0
    // 상대 벽의 바깥 면 바로 안쪽(inset)까지 네모 끝으로: 한쪽 벽만 낮아져도 비스듬한 끝·틈이 드러나지 않는다
    const full=(o,inset)=>{
     let m=null
     for(const z of [-1,1]){let b=null
      for(const k of [-1,1]){const v=hit(w.x-w.v*z*h,w.y+w.u*z*h,w.u,w.v,o.x-o.v*k*o.w/2,o.y+o.u*k*o.w/2,o.u,o.v);if(v===null)return null;if(b===null||S*v>S*b)b=v}
      if(m===null||S*b<S*m)m=b}
     return [m-S*inset,m-S*inset]
    }
    const other=E.filter(e=>e.dx*dx+e.dy*dy<.94)
    const back=other.filter(e=>e.dx*dx+e.dy*dy<-.8).sort((a,b)=>a.D-b.D)[0]
    if(T&&!(back&&back.D<.35&&abs(back.o.w-w.w)<.04)){out=full(T.o,.015);kind=1}
    else{
     const dirs=[];for(const e of other)if(!dirs.some(d=>d.dx*e.dx+d.dy*e.dy>.985))dirs.push(e)
     const pick=back||(dirs.length===1?dirs[0]:null)
     if(pick){
      const o=pick.o,c=abs(w.u*o.v-w.v*o.u),dot=pick.dx*dx+pick.dy*dy;kind=2
      if(c<.03){   // 한 줄로 이어진 벽: 두 끝 가운데에서 만남(사이 틈은 꽂힌 벽이 메우던 것)
       const R=pick.r?1:-1,g=((o.x+R*o.L/2*o.u-tx)*w.u+(o.y+R*o.L/2*o.v-ty)*w.v)/2,m=S*w.L/2+g
       out=g*S>0?[m,m]:null
      }else if(o.w<w.w*.7)continue   // 훨씬 얇은 벽이 붙은 끝은 그대로
      else if(w.w<o.w*.7||dot>-.8)out=full(o,.0015)   // 꺾인 모서리: 두 벽 모두 상대 바깥 면까지
      else out=[-1,1].map(z=>{ // 휜 벽(조금씩 꺾임): 비스듬히 맞물림. w의 z쪽 면 ↔ 상대의 같은 쪽 면
       const oz=z*S,nx=-pick.dy*oz*o.w/2,ny=pick.dx*oz*o.w/2
       return hit(w.x-w.v*z*h,w.y+w.u*z*h,w.u,w.v,o.x+nx,o.y+ny,o.u,o.v)
      })
     }else if(dirs.length>1){
      let best=null;for(const a of dirs)for(const b of dirs){const d=a.dx*b.dx+a.dy*b.dy;if(d<-.8&&(!best||d<best[0]))best=[d,a.D<b.D?a:b]}
      if(best){out=full(best[1].o,.015);kind=3}
     }
    }
    if(!out||out.some(v=>v===null||abs(v-S*w.L/2)>.34||v*S<.01))continue
    w.e[s]=out;w.kind[s]=kind
   }
  }
  // 문 위 덮개(폭 0.137)가 옆 벽 덮개(0.162)보다 좁아 띠가 1.2 cm씩 들어가던 것: 이어진 벽과 같은 폭으로
  // 14층은 거꾸로 벽(0.09)이 문 위(0.135)보다 얇음 → 문 위를 벽 두께로
  for(const w of W)if(w.w>.13&&w.w<.15){
   for(const s of [-1,1])for(const o of near(w.x+s*w.L/2*w.u,w.y+s*w.L/2*w.v)){
    if(o===w||!(o.w>.15&&o.w<.17||o.w>.085&&o.w<.1)||abs(w.u*o.v-w.v*o.u)>.02)continue
    const x=o.x-w.x,y=o.y-w.y
    if(abs(y*w.u-x*w.v)<.012&&abs(x*w.u+y*w.v)<(w.L+o.L)/2+.2)w.wide=max(w.wide||0,o.w)
   }
  }
  return W
 }
 g.wallEnds26=wallEnds26
 // 12/25 벽 모서리(광수 "벽마다 다 벌어져 있고"): 매장 안쪽 마감판은 벽 앞면에 붙는데 길이는 벽 가운데 선에서 끊겨,
 // 튀어나온 모서리마다 두 판이 벽 두께 반씩 모자랐다(벽이 낮아지는 보기에서 그 틈으로 뒷방이 보임).
 // 방을 오른쪽에 두고 걸을 때 앞 판의 끝과 다음 판의 시작을 찾아, 두 판의 앞면이 만나는 점까지 똑같이 자르거나 늘인다.
 // list=[{x,y,a,l,r}] → l·r 고침, kl·kr = 판보다 δ 앞에 뜨는 띠·걸레받이의 끝 보정(끝 + δ×k)
 g.skinJoin26=list=>{
  const {cos,sin,hypot,abs,atan2,tan}=Math,P=[]
  for(const s of list){s.u=cos(s.a);s.v=sin(s.a);s.kl=s.kr=0;s.jl=s.jr=0}
  const cell=new Map(),key=(x,y)=>Math.floor(x)+','+Math.floor(y)
  for(const o of list){const k=key(o.x+o.l*o.u,o.y+o.l*o.v);if(!cell.has(k))cell.set(k,[]);cell.get(k).push(o)}
  for(const s of list){
   const ex=s.x+s.r*s.u,ey=s.y+s.r*s.v,i=Math.floor(ex),j=Math.floor(ey)
   for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(const o of cell.get((i+p)+','+(j+q))||[]){
    if(o===s)continue
    const ox=o.x+o.l*o.u,oy=o.y+o.l*o.v,D=hypot(ox-ex,oy-ey);if(D>.55)continue
    const c=s.u*o.v-s.v*o.u,dot=s.u*o.u+s.v*o.v
    if(abs(c)<.02){
     if(dot<0)continue
     const e=(ox-ex)*s.u+(oy-ey)*s.v,n=abs((oy-ey)*s.u-(ox-ex)*s.v)
     if(n<(list.extra&&s.L>.3&&o.L>.3?.06:.012)&&abs(e)<.42){
      // 12/25 F3: 턱 자리에 옆에서 와 닿는 벽 끝(T자)이 있으면, 더 나온 판이 그 벽 끝을 다 덮는 데서 턱을 둠
      // (가운데서 끊으면 벽 끝이 얇은 쪽 판보다 9 mm 나와 폭 7 cm 회색 세로 줄로 보였음: 6층 (24.43, -0.19))
      let j=e/2;const T=n>=.012&&list.tee&&list.tee(ex,ey,s.u,s.v)
      if(T){const proud=(ox-ex)*s.v-(oy-ey)*s.u>0;j=proud?Math.min(j,T[0]-.004):Math.max(j,T[1]+.004);if(abs(j-e/2)>.2)j=e/2}
      P.push({D,s,o,r:s.r+j,l:o.l-(e-j),k:0,step:n>=.012})}
     continue
    }
    const t=((o.x-s.x)*o.v-(o.y-s.y)*o.u)/c,w=((o.x-s.x)*s.v-(o.y-s.y)*s.u)/c
    if(abs(t-s.r)>.42||abs(w-o.l)>.42||t<=s.l+.002||w>=o.r-.002)continue
    P.push({D:D+abs(t-s.r)+abs(w-o.l),s,o,r:t,l:w,k:tan(atan2(c,dot)/2)})
   }
  }
  P.sort((a,b)=>a.D-b.D)
  for(const p of P){
   if(p.s.jr||p.o.jl)continue
   p.s.jr=p.o.jl=1;p.s.r=p.r;p.o.l=p.l;
   if(p.step){// 두께가 다른 벽이 한 줄로 이어진 2.5 cm 턱: 턱 옆면 판
    const ax=p.s.x+p.r*p.s.u,ay=p.s.y+p.r*p.s.v,bx=p.o.x+p.l*p.o.u,by=p.o.y+p.l*p.o.v;list.extra.push([(ax+bx)/2,(ay+by)/2,atan2(by-ay,bx-ax),hypot(bx-ax,by-ay)])}
   p.s.kr=p.o.kl=Math.max(-3,Math.min(3,p.k))
  }
  // 짝이 없는 끝(문 옆)은 문틀 밑으로 9 mm 들어가게 — 문틀과 판 사이 실금 없앰
  for(const s of list){if(!s.jl)s.l-=s.xl||.009;if(!s.jr)s.r+=s.xr||.009}
  return list
 }
 // 층 자료의 벽(edges)에서 한 방(inside)을 보는 마감판을 모아 끝을 맞춘다. Map(벽 번호+쪽 → [왼끝, 오른끝, 왼 보정, 오른 보정])
 g.skinEnds26=(edges,inside)=>{
  const {cos,sin,PI}=Math,list=[]
  edges.forEach(([X,Z,a,L,q],i)=>{
   if(q<.04||L<.02)return
   const xx=X-260,yy=18-Z
   for(const s of [-1,1]){
    const A=s===1?a:a+PI,u=sin(A),v=-cos(A),x=xx+u*(q*.5+.002),y=yy+v*(q*.5+.002)
    // 12/25 F3: 전에는 벽 가운데 한 점만 보고 이 방 벽인지 정해, 긴 벽의 한쪽 끝만 이 방에 닿으면(계단실 벽 옆 매장·주방, 문 옆 토막)
    // 판이 통째로 빠져 맨벽이 세로 띠로 보였음(5~7층 22곳). 벽을 따라 2 cm마다 보고 이 방에 닿는 가장 긴 구간에 붙임
    const ca=cos(A),sa=sin(A),face=t=>inside(xx+ca*t+u*.158,yy+sa*t+v*.158)&&!inside(xx+ca*t-u*.13,yy+sa*t-v*.13)
    const f0=face(0),f1=L>.3&&face(-.45*L),f2=L>.3&&face(.45*L);if(!f0&&!f1&&!f2)continue
    let l=-L*.5,r=L*.5
    if(L>.3&&!(f0&&f1&&f2)){
     let best=null,from=null;const n=Math.max(1,Math.round(L/.02))
     for(let k=0;k<=n;k++){const t=-L*.5+.01+k*.02,ok=k<n&&face(t)&&inside(x+ca*t,y+sa*t)
      if(ok){if(from===null)from=t}else if(from!==null){if(!best||t-from>best[1]-best[0])best=[from,t-.02];from=null}}
     if(!best||best[1]-best[0]<.04)continue
     l=Math.max(l,best[0]-.01);r=Math.min(r,best[1]+.03)
    }
    // 한 벽을 두 방이 나눠 쓰면 이 방 몫만
    while(l<r-.015&&!inside(x+ca*(l+.01),y+sa*(l+.01)))l+=.02
    while(r>l+.015&&!inside(x+ca*(r-.01),y+sa*(r-.01)))r-=.02
    if(r-l>=.015)list.push({x,y,a:A,l,r,L,id:i*2+(s>0?1:0)})
   }
  })
  // 옆 벽의 마구리(끝 면)와 나란히 이어지는 끝은 그 마구리 가운데까지 덮음
  for(const o of list)for(const e of [0,1]){
   const c=cos(o.a),n=sin(o.a),S=e?1:-1,px=o.x+(e?o.r:o.l)*c,py=o.y+(e?o.r:o.l)*n
   for(const [X,Z,a,L,q]of edges){
    if(q<.04||L<.3)continue
    const u=cos(a),v=sin(a),dx=X-260-px,dy=18-Z-py;if(Math.abs(u*c+v*n)>.2||Math.abs(Math.abs(dx*u+dy*v)-L/2)>.12)continue
    const k=S*(dx*c+dy*n)-q/2;if(k>-.005&&k<.03)o[e?'xr':'xl']=k+q/2
   }
  }
  // 판 끝점 (px, py)에서 판 방향 (u, v)로 잰, 옆에서 와 닿는 벽 끝의 폭 [앞, 뒤] (없으면 null)
  list.tee=(px,py,u,v)=>{let r=null
   for(const [X,Z,a,L,q]of edges){
    if(q<.04||L<.3)continue
    const c=cos(a),n=sin(a);if(Math.abs(c*u+n*v)>.2)continue
    for(const k of [-1,1]){const ex=X-260+k*c*L/2-px,ey=18-Z+k*n*L/2-py,t=ex*u+ey*v,d=Math.abs(ex*v-ey*u)
     if(Math.abs(t)<.15&&d<.2)r=r?[Math.min(r[0],t-q/2),Math.max(r[1],t+q/2)]:[t-q/2,t+q/2]}
   }
   return r}
  list.extra=[];g.skinJoin26(list)
  // 10 cm도 안 되는 토막은 양쪽이 다 이어질 때만 붙임(문 옆 3 cm 토막·잘게 꺾인 벽에 조각 판이 따로 서지 않게)
  const ends=new Map(list.filter(o=>o.L>=.1||o.jl&&o.jr).map(o=>[o.id,[o.l,o.r,o.kl,o.kr]]))
  ends.extra=list.extra;return ends
 }
 // 앞쪽 끝(비스듬한 지붕 밑): 바깥벽 윗부분이 둥근 처마보다 높이 솟지 않게 꼭짓점을 처마 밑면 모양대로 내림(8~17층, 12/25 안팎 맞춤)
 g.eaveClip26=C=>{
  const T=C.THREE,v=new T.Vector3(),inv=new T.Matrix4(),floorY=(C.section12?.height??0)+.02;let n=0
  let lift=0;const seen=new Map(),t0=performance.now(),roof=(x,z)=>{const k=Math.round(x*500)*1e6+Math.round(z*500);let r=seen.get(k);if(r===undefined)seen.set(k,r=fitLine26.eave(x,-z).z);return r},lim=(x,z)=>Math.max(roof(x,z)-.03+lift,floorY)
  for(const m of C.groups.slice?.children||[]){
   if(!m.isMesh||m.isInstancedMesh||!m.userData.wall18&&!m.userData.eave26||Array.isArray(m.material))continue
   m.updateMatrix()
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   const B=m.geometry.boundingBox.clone().applyMatrix4(m.matrix)
   if(B.max.z<-63)continue   // 북쪽(y 63 위)은 지붕이 높음
   lift=B.max.y-B.min.y<.1?.018:0 // 벽 윗면 덮개는 몸통보다 1.8 cm 위에 남겨 겹쳐 깨지지 않게
   const src=m.geometry.index?m.geometry.toNonIndexed():m.geometry,P=src.attributes.position,keys=Object.keys(src.attributes),W=[]
   let bad=false
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrix);W.push([v.x,v.y,v.z]);if(!bad&&v.y>floorY&&v.y>lim(v.x,v.z)+.002)bad=true}
   if(!bad)continue
   // 처마에 걸리는 세모만 12 cm까지 잘게 나눈 뒤 꼭짓점을 처마 밑으로(직각으로 닿는 벽은 겉에서 2.5 m 안쪽부터 둥글게 낮아짐)
   const out=Object.fromEntries(keys.map(k=>[k,[]])),at=(k,i)=>{const a=src.attributes[k];return Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize))}
   const mid=(a,b)=>({w:a.w.map((t,i)=>(t+b.w[i])/2),d:Object.fromEntries(keys.map(k=>[k,a.d[k].map((t,i)=>(t+b.d[k][i])/2)]))})
   inv.copy(m.matrix).invert()
   const over=p=>p.w[1]>floorY&&p.w[1]>lim(p.w[0],p.w[2])+.002
   const emit=(a,b,c,k)=>{
    const o=[a,b,c],e=[[0,1],[1,2],[2,0]].map(([i,j])=>Math.hypot(...o[i].w.map((t,q)=>t-o[j].w[q]))),l=e.indexOf(Math.max(...e))
    if(k<18&&e[l]>.12&&(o.some(over)||over(mid(o[l],o[(l+1)%3])))){const p=o[l],q=o[(l+1)%3],r=o[(l+2)%3],h=mid(p,q);emit(p,h,r,k+1);emit(h,q,r,k+1);return}
    for(const p of o)for(const key of keys){
     if(key!=='position'||!over(p)){out[key].push(...p.d[key]);continue}
     v.set(p.w[0],lim(p.w[0],p.w[2]),p.w[2]).applyMatrix4(inv);out[key].push(v.x,v.y,v.z)
    }
   }
   const vert=i=>({w:W[i],d:Object.fromEntries(keys.map(k=>[k,at(k,i)]))})
   for(let i=0;i<P.count;i+=3)emit(vert(i),vert(i+1),vert(i+2),0)
   const geo=new T.BufferGeometry();for(const k of keys)geo.setAttribute(k,new T.Float32BufferAttribute(out[k],src.attributes[k].itemSize))
   geo.computeBoundingSphere();m.geometry=geo;n++
  }
  g.eaveClip26.ms=performance.now()-t0;return n
 }
 g.wallJoin26=(C,layers)=>{
  const {abs,min,max,PI}=Math,stat={walls:0,ends:0,mitre:0,wide:0}
  for(const layer of layers){
   const all=[]
   for(const m of C.groups[layer]?.children||[]){
    const d=m.userData
    if(!m.isMesh||!d.wall18||!d.block||d.live11||d.door195||m.material?.transparent||m.geometry.type!=='BoxGeometry'||abs(m.rotation.x)+abs(m.rotation.z)>.001)continue
    all.push([m,m.position.y-m.scale.y/2,m.position.y+m.scale.y/2])
   }
   const tall=all.filter(q=>q[2]-q[1]>2);if(!tall.length)continue
   const base=tall.reduce((a,q)=>min(a,q[1]),1e9),body=[],caps=[]
   for(const [m,lo,hi] of all){
    const z=m.scale.x<m.scale.z,w=min(m.scale.x,m.scale.z),r={x:m.position.x,y:-m.position.z,a:m.rotation.y+(z?PI/2:0),L:max(m.scale.x,m.scale.z),w,m,z}
    if(hi-base<3.4)continue
    if(hi-lo<.1)caps.push(r);else if(lo-base<.3&&hi-lo>2.8&&r.L>.03)body.push(r)
   }
   // 벽 몸통은 윗면 덮개와 똑같은 자리에서 자른다(따로 계산하면 덮개 밑으로 몸통 모가 1~2 cm 비침)
   wallEnds26(caps)
   for(const w of body){
    w.u=Math.cos(w.a);w.v=Math.sin(w.a);w.e=[[-w.L/2,-w.L/2],[w.L/2,w.L/2]]
    for(const c of caps){
     const x=c.x-w.x,y=c.y-w.y,n=x*w.v-y*w.u
     if(abs(n)>.012||abs(w.u*c.v-w.v*c.u)>.01||abs(x*w.u+y*w.v)>(w.L+c.L)/2+.1||abs(c.w-w.w)>.03)continue
     const f=w.u*c.u+w.v*c.v>0?1:-1,t=x*w.u+y*w.v
     for(const k of [0,1]){
      const q=f>0?k:1-k,old=t+f*(q?1:-1)*c.L/2
      if(abs(old-(k?1:-1)*w.L/2)>.05)continue
      const [a,b]=c.e[q];if(abs(a-(q?1:-1)*c.L/2)+abs(b-(q?1:-1)*c.L/2)<.001)continue
      w.e[k]=f>0?[t+a,t+b]:[t-b,t-a]
     }
    }
   }
   for(const set of [body,caps]){
    stat.walls+=set.length
    for(const w of set){
     const m=w.m
     if(set===caps&&w.wide&&w.wide!==w.w){
      m.scale[w.z?'x':'z']=w.wide;stat.wide++
      if(w.wide<w.w)for(const [h,,top]of all)if(h!==m&&abs(h.position.x-w.x)+abs(h.position.z+w.y)<.004&&abs(top-m.position.y+m.scale.y/2)<.01)h.scale[w.z?'x':'z']=w.wide-.002
     }
     // 이은 끝이 휜 바깥선 밖으로 나가지 않게: 앞뒤 면마다 1 cm 안에 들 때까지 당김(12/25 안팎 맞춤)
     if(window.fitLine26&&fitLine26.out(w.x,w.y)<-.02)for(const k of [0,1])for(const f of [0,1]){
      const S=k?1:-1,z=f?1:-1,X=e=>w.x-w.v*z*w.w/2+e*w.u,Y=e=>w.y+w.u*z*w.w/2+e*w.v;let e=w.e[k][f],n=0
      if(fitLine26.out(X(e),Y(e))<=.004)continue // 겉벽 자신(겉면 0~4 mm 안)은 그대로
      while(n++<80&&e*S>.02&&fitLine26.out(X(e),Y(e))>-.0095)e-=S*.005
      w.e[k]=[...w.e[k]];w.e[k][f]=e;stat.skin=(stat.skin||0)+1
     }
     const [[a,b],[c,d]]=w.e
     if(abs(a+w.L/2)+abs(b+w.L/2)+abs(c-w.L/2)+abs(d-w.L/2)<.001)continue
     stat.ends++
     // 양 끝에서 더 긴 쪽으로 상자를 맞추고, 짧은 쪽 면만 안으로 당김
     const l=min(a,b),h=max(c,d),L=h-l,mid=(h+l)/2,ax=w.z?'z':'x'
     m.position.x+=mid*w.u;m.position.z-=mid*w.v;m.scale[ax]=L
     if(abs(a-b)+abs(c-d)<.0008)continue
     stat.mitre++
     const g=m.geometry.clone(),p=g.attributes.position
     // 상자 자체 좌표: 벽 길이 방향 t(-.5~.5), 앞뒤 s. w.a = 회전(+90도)이라 길이·앞뒤 부호를 맞춤
     for(let i=0;i<p.count;i++){
      const X=p.getX(i),Z=p.getZ(i),t=w.z?-Z:X,front=w.z?-X:-Z
      const e=t<0?(front<0?a:b):(front<0?c:d),v=(e-mid)/L
      if(w.z)p.setZ(i,-v);else p.setX(i,v)
     }
     p.needsUpdate=true;g.boundingBox=g.boundingSphere=null;m.geometry=g
    }
   }
  }
  (g.ANS_WALLJOIN26=g.ANS_WALLJOIN26||{})[C.section12?.level||'']=stat
  return stat
 }
})(globalThis)
const cin11=window.CINEMA={
 plan:PLAN,makePerson,street:null,project:project11,
 // The fitted 11-bay campaign and the door leaf share one moving surface in Case19.
 display(number,pose){},
 home(k){
  const f=parseInt(k),h=window.JYP_DATA.levels[f-1]
  if(f===15)return [300,h+.9,-47.4,.018,1.29,Math.max(30,76*innerHeight/innerWidth)]
  return [300,h+.95,-(f===1?4:15),.14,52*Math.PI/180,Math.max(f===1?97:88,88*innerHeight/innerWidth)]
 },
 async entrance(){
  const C=cin11.street=kit11('exterior')
  buildEntry(C,true)
  C.layer('entry')
  C.scene.position.y=.3
  globalThis.surveyInside195(C,'OUT',['entry'])
  await pack11(C,['entry','entryLid'],true)
  S.add(C.scene)
  window.Showroom199?.exterior(C,D)
  let roof=cin11.deck=kit11('roof')
  buildRoof(roof,{exterior:true,floor:4});buildService(roof)
  globalThis.surveyInside195(roof,'OUT',['roof'],true)
  await pack11(roof,['roof','roofLid'],true)
  roof.scene.position.y=.3;terrace195A(roof);roof.scene.updateMatrixWorld(true)
  S.add(roof.scene);S.environment=reflect12()
 },
 async gate(scene,view){
  const C=kit11('gate');buildService(C)
  C.partitionCount18=0
  if(view)C.section18={code(o,layer,b,d,c){
   if(!o.userData.wall18)return 0
   C.partitionCount18++
   const a=o.rotation.y+(o.scale.x<o.scale.z?Math.PI/2:0)
   const nx=Math.sin(a),nz=Math.cos(a),s=(c.x-40)*nx+(c.z+33)*nz<0?-1:1
   return globalThis.FLOORVIEW.wallGroup(nx*s,nz*s)
  }}
  globalThis.surveyInside195(C,'B1gate',['gate'])
  await pack11(C,['gate'])
  if(view){
   const materials=new Set()
   C.scene.traverse(o=>{if(o.geometry?.attributes.fvw)for(const m of [].concat(o.material))materials.add(m)})
   view.attach(materials,PLAN.gate)
  }
  C.scene.position.y=5;scene.add(C.scene);C.serviceNight(day>0);return C
 },
 outside(){
  window.Show18.tick(null,b5Time,day===2)
  window.Showroom199?.street(b5Time,size,day)
  const C=cin11.street
  if(!C)return
  const roof=cin11.deck
  C.entryNight(state.light);C.refresh(cam,size);roof.refresh(cam,size);roof.guestView?.(cam,size,b5Time)
  roof.cafeLight?.([0,.6,1][day],day>0?1:0,size);roof.yardLight?.([0,.6,1][day],day>0?1:0,size)
  roof.scene.visible=true
  if(roof.scene.visible)project11(roof,cam,target,b5Time,paused,true)
  else stopReels12(roof)
 },
 stopDeck(){if(cin11.deck)stopReels12(cin11.deck)},
 deckTick(dt){
  window.Showroom199?.street(b5Time+dt,size,day)
  if(day===2)window.Show18.tick(null,b5Time+dt,true)
  
  if(size<160&&pitch>.58&&Math.abs(target.x-300)<75&&Math.abs(target.z+11)<95){
   let k=Math.floor(b5Time*(day?20:3))
   if(cin11.lastReel!==k){cin11.lastReel=k;dirty=true}
  }else if(cin11.deck)stopReels12(cin11.deck)
 },
 menu(k,cin){
  window.Showroom199?.menu(k)
  const bar=$('film-strip'),first=k==='1F'
  bar.hidden=!k;document.body.classList.toggle('cinema11',!!k)
  if(!k){
   // A hidden strip still roots the entire previous cinema through its handlers.
   for(const id of ['film-flip','film-lid','film-section','film-focus','film-perf'])$(id).onclick=null
   return
  }
  const flip=$('film-flip'),lid=$('film-lid'),cut=$('film-section'),focus=$('film-focus'),perf=$('film-perf')
  flip.hidden=!first;flip.onclick=()=>cin.toggle()
  lid.onclick=()=>cin.toggleLid();cut.onclick=()=>cin.setInside(!cin.inside);focus.onclick=()=>cin.focus()
  perf.onclick=()=>cin.qualityMode(!cin.lite)
  flip.textContent=cin.high?'4D관':'3·4관';lid.textContent=cin.lid?'천장 걷기':'천장 보기'
  cut.textContent=cin.inside?'단면 보기':'안쪽 보기';focus.textContent=cin.next||'둘러보기 ›'
  perf.classList.toggle('on',cin.lite);perf.textContent=cin.lite?'기본 화질':'가볍게'
 }
}
window.makePerson=makePerson
function createCinema(level){
 let settled26=false
 const floor=parseInt(level),C=kit11(floor>=4?'roof':'1F'),W=S;C.floor12=floor
 let section=null,rig=new T.Group(),wasShadow=R.shadowMap.enabled
 let wall25=null,at25=0,replaced25=false
 let p=null,z=0,clock=0,base={},waiting=true,soft46=false,seen46='',disposed=false,focusIndex=-1,lastView='',camera=cam
 let original=cin11.home(level)
 const first=level==='1F',quality={level,pass:false,errors:[]},fixed=new URLSearchParams(location.search),high=fixed.has('deck')?fixed.get('deck')!=='low':floor>1
 const envCache=environmentCache12(W,C,rig)
 const result={level,get lifts18(){return C.lifts18},depth:0,capacity:0,free:0,quality,init,dispose,render,pose,resize,inner46,high,lid:fixed.get('lid')==='1',shot(p){pose(p);return render(b5Time,true)},C,world:W,home,inside:fixed.get('mode')==='inside'||fixed.get('lid')==='1',lite:fixed.has('lite'),
  get wallBusy(){return !!section?.busy()},wallInfo(){return section?.info()||null},
  reference(k){result.referenceKey=k;result.inside=true;result.lid=!!k&&!['a','b','d','s1','s2','s3','g'].includes(k);sync()},
  setInside(b){result.referenceKey=null;result.inside=b;result.lid=false;sync()},
  qualityMode(b){result.lite=b;clarity.scale=b?.75:1;allocateExterior();resize();sync()},
  toggle(){result.high=!result.high;result.mezzanine=result.high;result.inside=true;sync()},
  toggleLid(){result.referenceKey=null;result.lid=!result.lid;result.inside=true;sync()},
  focus(){
   result.referenceKey=null
   const list=first?[
    ['광장',300,1.6,9.53,.08,.65,12,0],
    ['매표소',301.67,1.57,8.65,-.384,.489,8.12,0],
    ['시네마 거리',312,1.5,-3,.84,.72,14,0],
    ['1관',293,4.1,-6.7,1.57,.94,23,0],
    ['2관',291.3,2.48,-32,1.57,.67,16.5,0],
    ['3관',292,9.1,-32,1.53,.65,15,1],
    ['4관',315,10,-7,.22,.85,22.5,1],
    ['정문',300,2.95,31,.08,.316,14.1,0],
    ['전체',...cin11.home(level),1]
   ]
   :floor===17&&C.vip17?[...C.vip17.focus,['전체',...cin11.home(level),1]]
   :floor===15&&C.office26?[...C.office26.focus,['전체',...cin11.home(level),1]]
   :floor===16&&C.deck25?[
    ['전망 카페',272.2,69.12,-42.7,-.33,.91,8.7,1],
    ['주문 · 픽업',279.6,69.43,-43.6,-.43,.47,4.2,1],
    ['전망 바',330.1,69.36,-42.4,-.4,.51,5.8,1],
    ['바 라운지',321.4,69.15,-43.65,.56,.78,6.1,1],
    ['전망 레스토랑',298.2,69.4,-54,-.53,.62,7,1],
    ['오픈 주방',306.86,69.3,-52.37,-.63,.66,6.3,1],
    ['동측 EV 홀',312.30,69.3,-51.4,-.7,.76,6,1],
    ['직원 휴게',332.8,69.3,-50.1,.85,.79,5.7,1],
    ['전체',...cin11.home(level),1]
   ]:floor>7?[
    ...(floor===8?[
     ['하늘 마당',300,35.31,-47.3,.205,1.18,30,0],
     ['반원 계단',300,33.7,-51.65,-.42,1.06,12,0],
     ['관람석',294.15,35.65,-36,3.11,.54,13,0],
     ['소파',300,35.62,-58.12,2.87,.29,8,0]
    ]:[]),
    ...(floor>=13&&floor<=17?['a','b','c'].map((l,i)=>['실내 '+(i+1),300,window.JYP_DATA.levels[floor-1]+1.5,-40,0,.55,11,0,floor+l]):[]),
    ['서쪽',274,window.JYP_DATA.levels[floor-1]+1,-14,-.16,.97,21,0],
    ['동쪽',326,window.JYP_DATA.levels[floor-1]+1,-13,.13,.88,21,0],
    ['화장실',floor===11?267.27:floor===12?276.82:floor===17?329:272.1,window.JYP_DATA.levels[floor-1]+1,floor===11?-15.9:floor===12?-20.22:-50.3,.01,1.47,floor===12?7:12,0],
    ['전체',...cin11.home(level),0]]
   :floor>=4?[
    ['카페',300,window.JYP_DATA.levels[floor-1]+1.5,-31,2.63,.37,8,0],
    ...(floor===4?[['정원',300,20,-7,.33,.61,38,0],['야외 스크린',300,23,8,3.32,.39,24,0]]:[]),
    ...(floor===4?[['관람석',299,19,-12,3.1,.3,22,0,'s2']]:[]),
    ['테라스',300,window.JYP_DATA.levels[floor-1]+1.6,-20,2.95,.49,18,0],['전체',...cin11.home(level),0]]
   :[['영화관',300,window.JYP_DATA.levels[floor-1]+1,-15,.25,1.25,62,1],['전체',...cin11.home(level),1]]
   let q=list[focusIndex=(focusIndex+1)%list.length]
   result.next=list[(focusIndex+1)%list.length][0]+' ›';result.lid=false;result.high=!!q[7];result.inside=q[0]!=='전체';sync()
   armed=false;stop();setPose(q.slice(1,7));if(q[8])result.reference(q[8])
  },
  get staff21(){return C.staff21||[]},get time(){return clock},get camera(){return camera},get actors(){return C.nav?.actors||[]},get doors(){return C.doors},
  seek(t){if(!C.nav)return;let rem=t-clock;if(rem<-.001)throw Error('rewind needs a fresh 1F')
   while(rem>.00001){const dt=Math.min(rem,1/30);advance(dt);rem-=dt}waiting=true;dirty=true},
  suspend(){stopReels12(C);cin11.stopDeck()}
 }
 function sync(){
  if(first&&!result.inside&&!result.lid){result.high=false;result.mezzanine=false}
  const want=floor<4?['slice','main','entry',result.high?'high':'low']:['slice','roof']
  for(let [name,grp] of Object.entries(C.groups)){
   let lid=name.endsWith('Lid'),key=name.replace(/Lid$/,'')
   grp.visible=name==='court13'?result.inside||result.lid:want.includes(key)&&(!lid||result.lid)
  }
  section?.sync(result);C.lite=result.lite
  cin11.menu(level,result);dirty=true;waiting=true
 }
 function home(){result.high=floor>1;result.mezzanine=false;result.setInside(false);setPose(cin11.home(level))}
 function pose(a){p=a.slice();waiting=true}
 // 상품을 집거나 문·의자가 바뀐 것뿐이면 층 안만 다시 고름: 바깥 그림(제일 무거움)은 그대로 둠
 function inner46(){if(Still46.at(C.floor12))soft46=true;else waiting=true}
 function resize(){waiting=true;boot.stats.bake={width:rt.width,height:rt.height,scale:clarity.scale}}
 function tap(e){
  if(e.wc193){result.press=null;return}
  if(activeKey!=='1F'||e.target!==el)return
  if(e.type==='pointercancel'||e.type==='pointerdown'&&(!e.isPrimary||e.button!==0)){result.press=null;return}
  if(e.type==='pointerdown'){result.press=[e.clientX,e.clientY,e.timeStamp,e.pointerId];return}
  if(e.type==='pointermove'){
   let q=result.press
   if(q&&Math.hypot(q[0]-e.clientX,q[1]-e.clientY)>5)result.press=null
   return
  }
  if(!result.press||result.press[3]!==e.pointerId)return
  let [x,y,t]=result.press;result.press=null;if(Math.hypot(x-e.clientX,y-e.clientY)>5||e.timeStamp-t>420)return
  const ray=new T.Raycaster();ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
  function inside(h,X,R,Y,F){let P=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-h),new V());if(!P)return false
   let [a,b]=PLAN.local(...P.toArray());return a>=X&&a<=R&&b>=Y&&b<=F}
  if(first&&C.service?.h4Landing1912){
   if(result.high){
    if(inside(11.7,53.95,56.05,14.05,15.35)){C.toggleHallAccess1912('H4S');dirty=true;return}
   }
   if(inside(result.high?11.77:1.02,54.05,56.95,9.14,11.69)){C.rideH41912();dirty=true;return}
  }
  if(inside(result.high?8:1,22.5,40,42,58)||inside(result.high?8:1,50,60,13,37.5))result.toggle()
 }
 async function init(){
  let begin=performance.now()
  W.add(C.scene,rig);R.shadowMap.enabled=false
  let fill=new T.HemisphereLight(0xfff4e2,0xc3cddc,.68),sun=new T.DirectionalLight(0xfff0d4,.76),rim=new T.DirectionalLight(0xc9d6ef,.28)
  sun.position.set(4.4,8,3.8);rim.position.set(-5,3,-4);rig.add(fill,sun,rim)
  C.env=fill;C.keyLamp=sun;C.fillEdge=rim
  await document.fonts.load('650 24px Pretendard','매표')
  if(floor<4){
   C.ground199=first
   if(!first&&window.Lobby26)C.lobbyVoid26=window.Lobby26.hole/* 2·3층 밑의 1층 바닥판 구멍도 지금 에스컬레이터 자리로 */
   buildEntry(C);if(first)cinema199(C);else passages(C);await boot.frame()
   const old26=first?null:new Set(C.groups.main.children)
   buildHalls(C);await boot.frame()
   if(!first)for(const o of C.groups.main.children)if(!old26.has(o))o.userData.hall26=true/* 관 안쪽·관 벽은 로비를 갈아 끼울 때 그대로 둠 */
   if(!first)buildStreet(C);await boot.frame()
   buildService(C)
   if(!first)window.Lobby26?.clear(C)
   if(first){
    // Retain the measured lobby clearance grid for the structure audit.
    C.nav=buildNav(C);auditCine199(C)
   }
   for(let id=1;id<=4;id++){
    if(C.seats.filter(q=>q[0]===id).length!==[0,119,57,56,96][id]||C.wheelchairSeats.filter(q=>q[0]===id).length!==2)quality.errors.push('좌석 '+id)
   }
   if(C.screens.filter(v=>v.id>0).length!==4)quality.errors.push('관 화면')
   if(first)for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.addEventListener(signal,tap)
  }else if(floor<=7){
   buildRoof(C,{floor});buildService(C)
  }
  await boot.frame()
  section12(C,level)
  // A26 upper floors don't run cinema navigation. Keep the two 5 cm masks
  // local to the loaded floor and decode only on a walk query. Plan +y is north.
  const source10=floor>=14&&window.sectionFloors12[floor-1]?.walk10
  if(source10){
   const {cs,y,rows,cols,customer}=source10,cache={}
   function grid(wide){
    const key=wide?'free60':'free'
    if(!cache[key]){
     const code=atob(source10[key]),out=new Uint8Array(rows*cols)
     let i=0,offset=0
     const read=()=>code.charCodeAt(i++)+256*code.charCodeAt(i++)
     while(i<code.length){
      const lines=read(),n=read()
      for(let j=0;j<n;j++)out.fill(1,offset+read(),offset+read())
      for(let j=1;j<lines;j++)out.copyWithin(offset+j*cols,offset,offset+cols)
      offset+=lines*cols
     }
     window.Shops26?.way41f?.grid(floor,out,wide,cols,y,cs)
     cache[key]=out
    }
    return cache[key]
   }
   C.walk10={cs,rows,cols,x:0,y,customer,grid,
    canWalk(x,n,wide=true){
     const a=Math.round(x/cs),b=Math.round((n-y)/cs)
     return a>=0&&b>=0&&a<cols&&b<rows&&grid(wide)[b*cols+a]===1
    }
   }
  }
  if(floor===17&&C.vip17)await C.vip17.init(R.domElement,()=>camera,()=>{dirty=true;waiting=true})
  if(floor===15&&C.office26)await C.office26.ready
  if(C.readyUpper20){await C.readyUpper20;quality.errors.push(...C.upper20Report.failures)}
  if(C.retailReady20){await C.retailReady20;quality.errors.push(...C.section12.schedule20.failures)}
  if(first){
   const landing=C.service.h4Landing1912,car=C.liftCars12[landing.id]
   car.rear1912=landing;car.bays[landing.h]={open:0}
  }
  // The shop promises include decals, sign lettering and any gallery replacement maps.
  const shop=C['unit'+floor]?.root
  if(shop)await Loader18.stage(shop)
  section=sectionWorld12(C,floor)
  globalThis.surveyInside195(C,level,['slice','main','entry','low','high','roof'])
  if(floor>1)globalThis.wallJoin26(C,['slice'])
  if(floor>=8&&floor<=17)quality.eave26=globalThis.eaveClip26(C)
  quality.court26=COURT26.trim(C,floor,['main','mainLid','entry','low','lowLid','high','highLid','roof','roofLid','gate','sign199'])
  if(window.__dump26)window.__dump26(C)   // tools/wall_joint_check.py가 벽 조각을 읽어 가는 자리(평소에는 비어 있음)
  await pack11(C,['sign199','slice','sliceLid','court13','main','mainLid','entry','entryLid','low','lowLid','high','highLid','roof','roofLid'])
  if(floor===7)cin11.deck?.sky195?.lowerOnly(C)
  section.init()
  C.bindWC193?.(R.domElement,()=>camera,()=>{if(paused)dirty=true})
  C.fashion19?.init()
  quality.cameraWalls=section.stats
  quality.structure={level,clip:section.height,world:W===S,doors:C.doors.length,facade:building.root.parent===W,rooms:C.groups.slice?.children.length}
  if(!quality.structure.facade||!C.groups.slice)quality.errors.push('건물 단면')
  const ref=fixed.get('ref')||''
  if(floor===17&&C.vip17?.hasView(ref)||floor===15&&C.office26?.hasView(ref)||floor>=4&&floor<=7&&/^([abcd4567g]|s[1-3])$/.test(ref)||floor>=13&&floor<=17&&/^(1[3-7])[abc]$/.test(ref)&&parseInt(ref)===floor)result.reference(ref)
  sync();resize();updateCamera()
  boot.stats.basementPreview=performance.now()
  C.fashion19?.update(p,cam);C.upper19View?.(cam,p[5]);C.refresh(cam,p[5]);await boot.frame()
  quality.stats=C.stats;quality.pass=!quality.errors.length;quality.ms=performance.now()-begin
  boot.stats.basementFull=performance.now()
  result.doorHandles=C.doors
  if(first&&debugMode&&fixed.get('time'))result.seek(Math.max(0,Math.min(360,Number(fixed.get('time'))||0)))
 }
 function advance(dt){
  clock+=dt
  C.nav?.update(dt,clock)
  for(let d of C.doors){
   if(d.privateWC||d.id==='D12'||d.kind==='staff'||d.kind==='fire'||d.h>=6||d.h<-.5)continue
   let hit=C.nav?.actors.some(a=>Math.hypot(a.x-d.x,a.y-d.y)<1.5)
   let val=hit?Math.min(1,d.open+dt/.38):Math.max(0,d.open-dt/.46)
   if(val!==d.open)d.setOpen(val)
  }
  AutoDoor26.step(C.doors,dt,C.nav?.actors)
  for(let f of C.hooks)f(dt,clock)
 }
 function render(t,settle=false){
  let dt=z?Math.min(.2,Math.max(0,t-z)):0;z=t
  C.tickWC193?.();advance(paused?0:dt)
  // 15·16층의 예전 그림은 새 층의 사람 준비가 끝난 뒤에만 교대한다.
  const crowd26=(floor===15||floor===16)&&!result.referenceKey&&globalThis.People6?.live
  const replace26=!!(crowd26&&crowd26.key===level&&crowd26.on)
  if(floor===16&&C.deck25){
   if(replaced25!==replace26){C.deck25.hidePeople(replace26);replaced25=replace26}
   // The controls cap physics dt at .17 s. Service schedules use elapsed active
   // seconds, including the remainder of a slow phone frame. No jumps on resume.
   const now=performance.now(), elapsed=wall25===null?0:(now-wall25)*.001
   if(!paused&&dt>0&&!document.hidden)at25+=elapsed>0&&elapsed<1.6?elapsed:dt
   wall25=paused?null:now
   C.deck25.clock25(globalThis.Day33?.minute??time12(at25),t);if(globalThis.Day33)C.deck25.hidePeople(true)
  }
  C.lifts18?.tick(t,result.inside||result.lid)
  const span=p[5]
  const changedWalls=section?.update(p[3],span,settle)
  if(first){
   const W=section?.wallState,angle=Math.abs(p[4]),cut=!result.inside&&!result.lid
   const sync199=angle<Math.PI*50/180&&!globalThis.ANSsign197?.low&&!(cut&&(W?.isFar||angle>=Math.PI*42/180&&W?.front?.length))
   const roof=sync199&&(result.lid||(angle<.265&&result.inside&&p[1]<3.5&&p[5]<18))
   for(let key of ['sign199','sliceLid','lowLid','mainLid']){
    const layer=C.groups[key],on=key==='sign199'?sync199:roof
    if(layer&&layer.visible!==on){layer.visible=on;waiting=true}
   }
   C.slide199?.(t)
  }
  if(first){
   const eye=result.inside&&p[4]<.53&&span<18
   // The north and south auditoria have opaque backs. B13/B14 cannot be
   // seen with the camera inside either hall, or through the service rooms.
   const inCore=eye&&p[0]>=281&&p[0]<319&&p[2]>=-29&&p[2]<=14
   const cellOcclusion199=inCore&&p[5]<15&&Math.abs(Math.sin(p[3]))<.51
   C.block199=cellOcclusion199
   const showroom=C.showroom199
   if(showroom){
    showroom.root.visible=!inCore
    if(!inCore)showroom.frame(t,span,day,result.inside||result.lid,p[4],result.lid,p)
   }
  }
  if(first)window.Show18.tick(C.scene,t,day===2,result.inside||result.lid?null:section.info().scale)
  const theatreDark=result.referenceKey==='b'||day===2&&/^(s[123]|g)$/.test(result.referenceKey)
  const cart46=!!globalThis.Cart34?.stage(C,level);if(cart46)inner46() // 수레가 다니는 동안: 문은 층 안에 있으므로 바깥은 그대로 둠
  const climate40=globalThis.Season40?.changed(C)
  let refresh=climate40||changedWalls||waiting||lastView!==[day,result.high,result.lid].join()
  Still46.cause=climate40?'철':changedWalls?'벽 높이':waiting?'깨움':refresh?'불빛·층 모드':''
  const softly=soft46;if(softly&&(C.photoExterior||result.referenceKey))refresh=true
  soft46=false
  if(climate40||waiting||softly||lastView!==[day,result.high,result.lid].join()){
   updateCamera()
   // An orthographic section: when zoomed in, discard architecture between
   // the selected room and the viewer, leaving details at the focal plane.
   camera=cam.clone()
   if(result.inside&&span<(floor>=4?28:31)){
    let reach=Math.max(2.05,span*(.63+.33*Math.sin(p[4])))
    if(p[2]>27||p[2]<-24&&p[1]>6)reach=Math.max(reach,span*.9)
    if(result.high&&p[1]>7&&p[0]>=310&&p[2]>-19.5&&p[2]<4.5)reach=Math.max(reach,9.5)
    if(fixed.has('reach'))reach=Number(fixed.get('reach'))
    reach=result.reach??reach
    camera.near=Math.max(.1,arm-reach);camera.far=camera.near+789.9
   }
   if(result.referenceKey)camera=photoCamera12(result.referenceKey)
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   {const at=camera.projectionMatrix.elements.join()+camera.matrixWorld.elements.join();if(at!==seen46){seen46=at;refresh=true}} // 층 안만 다시 고르는 장이라도 보는 자리가 바뀌었으면 바깥까지(옛 자리의 바깥이 남지 않게)
   C.cineLight199?.(day)
   C.entryNight?.(state.light);C.streetNight?.(day>0);C.serviceNight?.(day>0)
   // 매장등은 일몰 후에도 켜 둔다. 영화관 상영 장면의 낮은 조도는 유지한다.
   const darkHall=theatreDark
   const gain=floor>=13?.84:1
   C.env.color.setHex(darkHall?0x657899:[0xfff4e2,0xffead2,0xffefdf][day])
   C.env.groundColor.setHex(darkHall?0x454258:[0xc3cddc,0xb7b3ba,0xa5b7cf][day])
   C.env.intensity=gain*(darkHall?.08:[.655,.675,.598][day])
   C.keyLamp.color.set([0xfff0d4,0xffc485,darkHall?0x99b9ff:0xffdec1][day])
   C.keyLamp.intensity=gain*[.76,.615,darkHall?(floor>=4?.16:.45):.407][day]
   globalThis.Season40?.inside(C,day,darkHall)
   C.fillEdge.intensity=gain*(day===2?(darkHall?.12:.218):.28)
   C.cafeLight?.([0,.6,1][day],time12(clock)>=1020&&time12(clock)<1320?1:0,result.referenceKey?8:span,camera);C.yardLight?.([0,.6,1][day],time12(clock)>=1020&&time12(clock)<1320?1:0,span)
   if(C.edge25)C.edge25.visible=!result.lid&&!camera.isPerspectiveCamera
   C.snackView?.(camera,target,span);C.nav?.detail(span<12&&!result.lite);C.fashion19?.update(p,camera);C.upper19View?.(camera,span);C.pop195?.update(p);C.refresh(floor===17&&C.vip17?C.vip17.limit(camera):floor===15&&C.office26?C.office26.limit(camera,result):camera,span);if(floor===15&&C.office26)C.office26.view(camera,span,day,p,result);if(floor===16&&C.deck25){
    C.deck25.view(camera,span,day,p,result.lid)
    const crew=C.crew26??=C.scene.getObjectByName('16F · 운영');if(crew)crew.visible=false
   }
   if(floor===17&&C.vip17)C.vip17.view(camera,span,day,p,result)
   trees.view(target.x,target.z,span);section?.sync(result)
   window.ANS_CLOSE195?.sync() // 고른 층 아래 뚫린 층·유리 층의 안 모형(index.html below26)
   if(floor>7){
    const B=cin11.deck
    B.cafeLight?.([0,.6,1][day],day>0?1:0,span);B.yardLight?.([0,.6,1][day],day>0?1:0,span)
    B.refresh(camera,span);B.guestView?.(camera,span,clock)
    project11(B,camera,target,clock,true,true)
   }
   shared.light.value=state.light
   if(result.lite)C.peopleLimit=0
   lastView=[day,result.high,result.lid].join();waiting=false
  }
  C.nav?.cull?.(camera);C.staffView?.(camera,span,clock)
  if(C.photoExterior){
   stopReels12(C)
   const B=cin11.deck;B.cafeLight?.([0,.6,1][day],day>0?1:0,14);B.yardLight?.([0,.6,1][day],day>0?1:0,14)
   B.refresh(camera,14);B.guestView?.(camera,14,clock);project11(B,camera,target,clock,paused,true)
  }else {cin11.stopDeck();C.guestView?.(camera,span,clock);project11(C,camera,target,clock,paused,true)}
  if(result.referenceKey)W.background=linear11(['#C8D7E5','#eec29d','#142644'][day])
  refresh=globalThis.ANSsign197.apply(C.scene,p[4],section?.wallState,!result.inside&&!result.lid,settle)||refresh
  if(floor===17&&C.vip17){
   const shown=C.vip17.state.tv>=5.5
   refresh=C.vip17.tick(t)||refresh
   if(shown!==(C.vip17.state.tv>=5.5))C.vip17.view(camera,span,day,p,result)
  }
  if(floor>=4&&floor<=7)globalThis.SeasonStore40?.sheet(C.scene).build()
  refresh=window.ANSSeason34?.floor(C,camera,span,t,p,day)||refresh
  if(floor>=4&&globalThis.CourtRain38?.invalidate(C))refresh=true
  if(refresh&&!Still46.cause)Still46.cause='간판·비'
  if(!(floor>=4&&globalThis.CourtRain38?.enabled())&&Rest26.rest(C,camera,span,result,refresh||softly,settle))return {base,moving:{triangles:0,calls:0},held:true}
  R.info.reset();R.setRenderTarget(rt);R.clear()
  globalThis.CourtRain38?.prepare(camera,floor)
  envCache.paint(camera,refresh,C.photoExterior)
  // The custom sixth/seventh-floor batches settle after their first pass.
  // Resolve them into the existing offscreen target before presenting once.
  if((floor===6||floor===7)&&!settled26){
   settled26=true
   envCache.paint(camera,false,C.photoExterior)
  }
  if(globalThis.Day33&&!result.referenceKey)Day33.paint(level,R,camera,C);else if(replace26||floor!==15&&!result.referenceKey&&!C.deck25?.reservePeople)globalThis.Life20?.paint(level,R,camera,C);if(!result.referenceKey)globalThis.CourtRain38?.paint(R,camera,floor,day);W.background=null;base={...R.info.render}
  R.info.reset();R.setRenderTarget(null);R.clear();shared.mpp.value=span/rt.height
  const shop=shared.shopBand?.value
  if(shop&&day&&!C.photoExterior&&!theatreDark){
   shared.shopRay.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
   shop.set(C.section12.height,C.section12.cut-C.section12.height+.25)
   try{R.render(post,screen)}finally{shop.y=0}
  }else R.render(post,screen)
  return {base,moving:{...R.info.render}}
 }
 function dispose(){
  if(disposed)return;disposed=true
  globalThis.SeasonStore40?.free(C.scene)
  globalThis.ANSSeason34?.drop40(C)
  globalThis.Cart34?.release(C)
  C.unbindWC193?.();C.pop195?.dispose()
  if(first)window.Show18.detach()
  for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.removeEventListener(signal,tap)
  result.suspend();if(floor===17)C.vip17?.dispose();section?.free();C.deck25?.dispose();envCache.dispose();C.fashion19?.dispose();C.upper19Free?.();C.free?.();rig.removeFromParent();C.scene.removeFromParent();R.shadowMap.enabled=wasShadow;R.renderLists.dispose();cin11.menu(null)
 }
 return result
}

;
window.theatreImports18={PLAN,linear11,face11,kit11,cinemaStrip12,makePerson,screen11,board12,shape11,wc13,reflect12,cin11,still12,fireKit12,reel12,cinemaAssets}
;
function buildNav(...args){return window.theatreFns18.buildNav(...args)}
;
function buildStreet(...args){return window.theatreFns18.buildStreet(...args)}
;
function buildHalls(...args){return window.theatreFns18.buildHalls(...args)}
;
function cinemaGrid(...args){return window.theatreFns18.cinemaGrid(...args)}
;
function cinemaCrowd(...args){return window.theatreFns18.cinemaCrowd(...args)}
;
window.createCinema=createCinema
;
})();
