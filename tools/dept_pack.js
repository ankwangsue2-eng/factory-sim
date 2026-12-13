// 백화점 층 자료 만들기 — node tools/dept_pack.js [floors.json 경로]
// 원본: /home/claude/ws/JYP/평면/floors.json (1.2MB, 평면/tools/build.py가 만든 확정 평면, 시뮬 좌표 [X,Z])
// 층마다 작은 파일 dept/<층>.js 하나(고른 층만 그때 불러옴). 시뮬이 안 쓰는 것(길 그래프·방화구획·면적 등)은 뺌 — 길찾기는 dept.js가 3D와 같은 자료로 격자를 새로 만듦.
const fs=require('fs'),path=require('path');
const src=process.argv[2]||'/home/claude/ws/JYP/평면/floors.json';
const J=JSON.parse(fs.readFileSync(src,'utf8'));
const r2=v=>Math.round(v*100)/100;
const R=a=>Array.isArray(a)?a.map(R):(typeof a==='number'?r2(a):a);
// 다각형 {outer,holes} → [outer, ...holes] (점은 [X,Z])
const PG=p=>[R(p.outer),...(p.holes||[]).map(R)];
const out=process.argv[3]||path.join(__dirname,'..','dept');/* 2번째 인자 = 다른 폴더에 쓰기(floor_gate.py 평면 대조용) */fs.mkdirSync(out,{recursive:true});
const sizes=[];
for(const f of J.floors){
 const vl=J.vlinks.filter(v=>v.floors.includes(f.name)).map(v=>{const i=v.floors.indexOf(f.name);return{id:v.id,k:v.kind,sv:v.service||'',ex:!!v.express,fl:v.floors,p:R(v.pos[i])}});
 // 자료 보정(2026-12-11): 지하 2~5층 W2 화물 EV 문 빠짐 → 평면/tools/spec.py에서 고침(동쪽 면 복도 문). 아래는 혹시 또 빠졌을 때만 쓰는 안전장치(북쪽 면).
 const ids=new Set(f.doors.flatMap(d=>[d.a,d.b]));const w2=f.cores.find(c=>c.id==='W2');const fe=w2&&w2.parts.find(q=>q.name==='화물 EV');
 if(fe&&!ids.has('W2.화물 EV')){const o=fe.poly[0].outer;const x0=Math.min(...o.map(p=>p[0])),x1=Math.max(...o.map(p=>p[0])),z0=Math.min(...o.map(p=>p[1]));f.doors.push({a:'W2.화물 EV',b:'corridor',pos:[r2((x0+x1)/2),r2(z0-.2)],w:1.8,fix:1}/* EV 북쪽 면과 복도 사이 0.4 m 틈 가운데 — 두 벽을 같이 뚫음 */)}
 // 지하 1층 문 보정(2026-12-11 Duet2, dept:B1 단계 1 — 벽·방 모양은 그대로, 문 자리만): 옛 검사 실패 고침
 if(f.name==='B1'){const DROP=new Set(['B1-12|B.여자 화장실','B1-12|B.남자 화장실','B1-12|B.화장실 앞','E2.화물 EV|B1-11'/* 화물 EV가 여자 화장실(추가)로 열리지 않게 — 둘레 뒷문만(12/12 수용인원) */]);/* 손질실 → 화장실로 바로 난 문(위생) 뺌 — 복도 문은 그대로 */
  f.doors=f.doors.filter(d=>!DROP.has(d.a+'|'+d.b));
  const MV={'S.부속실|S.S 홀':{pos:[291.75,19.4]}/* 홀 쪽이 1 m 쐐기 → 부속실 서쪽으로 */,'S.S 홀|corridor':{pos:[291.3,17.96],w:4.4}/* 홀 쐐기까지 복도로 트임 */,
   'W2.화물 EV|B1-03':{pos:[268,-40.3]}/* 남쪽 0.8 m 틈 → 동쪽 면(수산 뒤 작업 자리) */,'E2.화물 EV|B1-11':{pos:[332,-40.3]},'B1-02|B1-03':{pos:[268.1,-44.6],w:1.2}/* 손질실 → 수산 매대 뒤 직원 문(1.8 m 목 가운데, 문 폭 1.2 — 12/13 광수 06:27) */};
  for(const d of f.doors){const m=MV[d.a+'|'+d.b];if(m){if(f.doors.filter(e=>e.a===d.a&&e.b===d.b).length>1)continue;/* 평면에서 이미 조각 문 여러 개로 다 트임(S 홀 door_open, EV 넓히기 12/12) — 옮기지 않음 */d.pos=m.pos;if(m.w)d.w=m.w;d.fix=1}}
  /* 둘레 창고(B1-13) 문 — 평면 이름 '사람 안 감 — B1 단계에서 문'대로 B1 단계에서 냄(Duet2 2026-12-11): 화물 EV 뒷문(양쪽 열림)·검품 창고 뒷문 */
  f.doors.push({a:'W2.화물 EV',b:'B1-13',pos:[263.9,-40.3],w:1.8,fix:1},{a:'E2.화물 EV',b:'B1-13',pos:[336.1,-40.3],w:1.8,fix:1},{a:'B1-01',b:'B1-13',pos:[304.6,-59.89],w:1.8,fix:1},
   /* 뒤통로 1안(광수 12/12 16:04): 가게 뒷문 — 둘레 대차 통로 → 손질실·보충 창고·포장 판매(직원 쪽 방) */{a:'B1-02',b:'B1-13',pos:[271.51,-56.26],w:1.8,fix:1},{a:'B1-12',b:'B1-13',pos:[328.51,-56.25],w:1.8,fix:1},{a:'B1-10',b:'B1-13',pos:[336.0,-22.5],w:1.8,fix:1});/* 같은 두 방·같은 자리 문이 평면에서도 왔으면 하나만(보충 창고 문 = 평면 door_at, 광수 12/13) */{const seen=new Set();f.doors=f.doors.filter(d=>{const k=[d.a,d.b].sort().join('|')+'@'+Math.round(d.pos[0]*10)+','+Math.round(d.pos[1]*10);if(seen.has(k))return false;seen.add(k);return true})}}
 const fi=J.floors.indexOf(f),fb=J.floors[fi-1],fa=J.floors[fi+1];
 // 층 종류(디자인 기준 — docs/dept/기준.json의 종류 이름과 같게)
 const KIND={B5:'주차',B4:'주차',B3:'주차',B2:'주차',B1:'식품관','1F':'명품','2F':'패션','3F':'패션','4F':'패션','5F':'패션','6F':'패션','7F':'식당가','8F':'패션','9F':'패션','10F':'패션','11F':'영화관','12F':'영화관','13F':'문화층','14F':'직원후방','15F':'직원후방','16F':'식당가','17F':'식당가',RF:'옥상'};
 const D={n:f.name,kind:KIND[f.name],l:f.label,t:f.title,y:f.y,h:f.h,area:f.area,yb:fb?fb.y:null,ya:fa?fa.y:null,pb:!!(fb&&fb.parking),
  plate:f.plate.map(PG),
  rooms:f.rooms.map(r=>Object.assign({id:r.id,n:r.name,c:r.cat,nw:r.nowalk?1:0,od:r.outdoor?1:0,vd:r.void?1:0,q:r.queue?1:0,p:r.poly.map(PG)},r.open?{op:1}:{}/* 손님 쪽 트인 매장(벽·문 없음 — 리모델링 1안 12/12) */,r.glass_front?{gf:1}:{}/* 통로 쪽 앞면 유리(1~17층 매장 벽 정리 12/12) */)),
  doors:f.doors.map(d=>Object.assign({a:d.a,b:d.b,p:R(d.pos),w:d.w},d.fix?{fix:1}:{},d.exit?{ex:1}:{}/* 비상구(방화문·비상구 표지) */)),
  cores:f.cores.map(c=>({id:c.id,parts:c.parts.map(q=>Object.assign({n:q.name,k:q.kind,sv:q.service||'',st:q.stops_here===false?0:1,p:q.poly.map(PG)},q.esc?{esc:R(q.esc)}:{}/* 에스컬레이터 교차형·방향(docs/dept/tools/esc.py) */,q.open?{op:1}:{}/* 통로로 트인 홀(벽 없음, EV 넓히기 12/12) */))})),
  corr:{p:f.corridors.polys.map(PG),w:f.corridors.width},
  bridges:R(f.bridges),features:R(f.features),keep:R(f.keep_clear),vl};
 if(f.parking){const P=f.parking;D.park={stalls:P.stalls.map(s=>({p:PG(s.poly),t:s.t,s:s.size.startsWith('확장')?1:0})),cols:P.columns.map(c=>R(c.outer)),oneway:R(P.one_way),ramps:Object.fromEntries(Object.entries(P.ramp_polys).map(([k,v])=>[k,PG(v)])),rampList:R(P.ramp_list||[]),bandLanes:(P.band_lanes||[]).map(PG),islands:(P.islands||[]).map(PG),moto:(P.moto||[]).map(PG),dd:P.double_deck||0,count:P.count,floor:P.floor?P.floor.map(PG):null/* 바닥판(나선 램프 구멍 뺀 것) */}}
 if(!f.parking){/* 이 층 높이를 지나가는 차 램프(지하1층 = 땅↔지하2층 IN·OUT 나선) — 이 층에 그리게 같이 실음(dept_b1back.js, 팀장 12/12 광수 16:59) */const seen=new Set(),pr=[];for(const g of J.floors){if(!g.parking)continue;for(const r of (g.parking.ramp_list||[])){if(seen.has(r.id)||r.lo===f.name||r.hi===f.name)continue;const hs=(r.pts||[]).map(q=>q[2]);if(!hs.length)continue;if(Math.min(...hs)<f.y+f.h-.01&&Math.max(...hs)>f.y+.01){seen.add(r.id);pr.push({id:r.id,way:r.way,lo:r.lo,hi:r.hi,w:r.w,pts:R(r.pts)})}}}if(pr.length)D.passRamps=pr}
 if(f.staff_ramp)D.staffRamp=R(f.staff_ramp);
 if(f.truck_dock)D.dock=R(f.truck_dock);/* 지하 하역장 1안(11톤, 광수 12/13 18:12) — 3D = dept_dock.js *//* 지하1층 직원 전용 램프(직원 주차 3안, 광수 12/12 18:43) */
 if(f.name==='1F'&&J.site_ramps)D.siteRamps=R(J.site_ramps);/* 땅 ↔ B2 큰 곡선 2개(1안) — 땅 위 모양 */
 const s='// 자동 생성(tools/dept_pack.js, '+J.version+') — 백화점 '+f.label+' 평면. 손으로 고치지 말 것.\n(window.DEPT_FLOORS=window.DEPT_FLOORS||{})['+JSON.stringify(f.name)+']='+JSON.stringify(D)+';\n';
 fs.writeFileSync(path.join(out,f.name+'.js'),s);sizes.push(f.name+' '+(s.length/1024).toFixed(1)+'KB');
}
console.log(sizes.join(', '));
