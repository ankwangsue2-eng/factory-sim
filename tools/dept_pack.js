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
// 중정 영화관 1층 방·문(안 A) — 계획 파일의 1층 높이 방만(영사실·리클라이너관은 위층 높이 → 명세 note로)
function CINEMA(){const P=JSON.parse(fs.readFileSync(path.join(__dirname,'..','docs','dept','인수인계','wip_1214','회의_중정영화관','plan.json'),'utf8'));
 const CAT={cinema:'culture',lobby:'lobby',lobby2:'lobby',slot:'outdoor',mech:'mech',staff:'staff',wc:'wc',core:'service'};const rooms=[],id={};let n=30;
 const ORDER=['빛 골목','북쪽 틈','IMAX 북쪽 복도','IMAX 남쪽 복도','IMAX 뒤 복도','IMAX관 객석','4D관 뒤·옆 복도','4D관 객석','4D 설비실','영화관 직원실','영화관 계단','시네마 거리','영화관 화장실','매표·매점 로비'];
 const ks=Object.keys(P.rooms).filter(k=>P.rooms[k].lvl==='1F');ks.sort((a,b)=>ORDER.findIndex(o=>a.startsWith(o))-ORDER.findIndex(o=>b.startsWith(o)));
 for(const k of ks){const r=P.rooms[k];const rid='1F-'+(n++);id[ORDER.find(o=>k.startsWith(o))]=rid;rooms.push({id:rid,name:k,cat:CAT[r.cat]||'lobby',nowalk:false,outdoor:r.cat==='slot',void:false,queue:false,poly:[{outer:r.poly,holes:[]}]})}
 // 벽 틈(0.45 m) 메움: 객석 사각형을 둘레 복도에 붙임(문이 바로 복도로) + 북쪽 틈을 동쪽 끝(시네마 거리·화장실 뒤, 복도 곡선까지)으로 이어 빈 칸 없앰
 const RM=o=>rooms.find(r=>r.id===id[o]);RM('IMAX관 객석').poly=[{outer:[[282.95,-24],[305.6,-24],[305.6,-3.1],[282.95,-3.1]],holes:[]}];/* 앞뒤 복도 손님 폭 2.0 m(계획 1.6 → 객석 쪽으로 0.4씩, 벽 두께 빼고 1.8 m 남게) */RM('IMAX 북쪽 복도').poly=[{outer:[[282.5,-26],[309.8,-26],[309.8,-24],[282.5,-24]],holes:[]}];RM('IMAX 남쪽 복도').poly=[{outer:[[282.5,-3.1],[309.8,-3.1],[309.8,-1.1],[282.5,-1.1]],holes:[]}];RM('IMAX 뒤 복도').poly=[{outer:[[306.05,-24],[309.8,-24],[309.8,-3.1],[306.05,-3.1]],holes:[]}];RM('4D관 객석').poly=[{outer:[[284.45,-41.3],[300.5,-41.3],[300.5,-32.45],[284.45,-32.45]],holes:[]}];
 /* 문 앞 벽·둥근 벽 이음(floor_gate 66~69): 직원실 북쪽을 복도에 붙이고, 빛 골목 북쪽 끝을 북쪽 틈 선(-41.75)에서 자름 */RM('영화관 직원실').poly=[{outer:[[290,-30.85],[305.9,-30.85],[305.9,-26],[290,-26]],holes:[]}];
 {const o=RM('빛 골목').poly[0].outer;const keep=o.filter(p=>!(p[1]<-41.74&&p[0]>281.6));const i=keep.findIndex(p=>p[0]<281.4&&p[1]<-41);keep.splice(i,0,[281.7,-41.75]);keep.unshift([284.45,-41.75]);keep.push([284.45,-41.75]);RM('빛 골목').poly[0].outer=keep}
 RM('영화관 계단').poly=[{outer:[[305.9,-41.75],[309.8,-41.75],[309.8,-26],[305.9,-26]],holes:[]}];/* 계단·EV 북쪽 끝 = 복도에 붙임 */
 RM('4D관 뒤·옆 복도').poly=[{outer:[[303.6,-41.75],[303.6,-32.45],[290,-32.45],[290,-30.85],[305.9,-30.85],[305.9,-41.75]],holes:[]}];/* 남쪽 끝 = 북쪽 틈에 붙임 */
 RM('북쪽 틈').poly.push({outer:[[309.8,-40],[319.68,-40],[319.49,-40.46],[318.95,-41.21],[318.25,-41.81],[317.44,-42.24],[316.55,-42.48],[315.64,-42.65],[311.98,-43.21],[309.23,-43.53],[307.39,-43.7],[305.9,-43.79],[305.9,-41.75],[309.8,-41.75]],holes:[]});
 rooms.push({id:'1F-'+(n++),name:'4D관 영사실 밑 통로(영사실 +3.1 아래)',cat:'lobby',nowalk:false,outdoor:false,void:false,queue:false,poly:[{outer:[[300.5,-41.3],[303.6,-41.3],[303.6,-32.45],[300.5,-32.45]],holes:[]}]});id['4D 밑']=rooms[rooms.length-1].id;
 // 시네마 거리는 동쪽 1층 매장(복도)과 바로 이어짐 = 트인 경계
 rooms.find(r=>r.id===id['시네마 거리']).open=true;
 const D=(a,b,x,z,w)=>({a:id[a]||a,b:id[b]||b,pos:[x,z],w:w||1.8,fix:1});
 const doors=[
  D('매표·매점 로비','1F-18',300,13.99),D('매표·매점 로비','corridor',290.98,11.83),D('매표·매점 로비','corridor',309.02,11.83),
  D('매표·매점 로비','IMAX 남쪽 복도',296,-1.1,4),D('매표·매점 로비','시네마 거리',314.5,-1.1,4),
  D('IMAX관 객석','IMAX 남쪽 복도',303.5,-3.1)/*뒤-남*/,D('IMAX관 객석','IMAX 북쪽 복도',303.5,-24)/*뒤-북*/,D('IMAX관 객석','IMAX 북쪽 복도',285,-24)/*앞-북*/,D('IMAX관 객석','IMAX 남쪽 복도',285,-3.1)/*앞-남*/,
  D('IMAX 남쪽 복도','IMAX 뒤 복도',307.9,-3.1,3),D('IMAX 북쪽 복도','IMAX 뒤 복도',307.9,-24,3),D('IMAX 뒤 복도','시네마 거리',309.8,-13.5),
  D('빛 골목','corridor',280,-17),D('빛 골목','corridor',280,-33),
  D('4D관 객석','4D 밑',300.5,-40)/*뒤*/,D('4D 밑','4D관 뒤·옆 복도',303.6,-37),D('4D관 객석','4D관 뒤·옆 복도',291,-32.45)/*앞*/,D('4D관 객석','빛 골목',284.45,-36.5),
  D('4D 설비실','4D관 뒤·옆 복도',290,-31.65,1.2),D('4D 설비실','영화관 직원실',290,-29,1.2),D('영화관 직원실','4D관 뒤·옆 복도',304.7,-30.85),D('영화관 직원실','IMAX 북쪽 복도',298,-26,1.2),
  D('영화관 계단','4D관 뒤·옆 복도',305.9,-36.5),D('영화관 계단','시네마 거리',309.8,-34),D('영화관 계단','IMAX 북쪽 복도',307.9,-26.2),D('4D관 뒤·옆 복도','북쪽 틈',304.7,-41.5),
  D('북쪽 틈','corridor',299.95,-44),D('북쪽 틈','corridor',288.18,-43.2),
  D('영화관 화장실','시네마 거리',313.5,-36),D('시네마 거리','corridor',320,-17.13),D('시네마 거리','corridor',320,-9),D('시네마 거리','corridor',320,-26)];
 return {rooms,doors}}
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
 // 중정 영화관 안 A(광수 12/14 16:17, Duet2 dept:1F~4F 단계 1): 1층 바닥~4층 바닥(0~+17) 한 덩어리. 1층 = 영화관 방(docs/dept/인수인계/wip_1214/회의_중정영화관/plan.json 1층 높이 방), 2·3층 = 같은 덩어리 윤곽만(빈 칸, 못 감), 4층 = 지붕 위 마당. 테라스동은 4~7층(2·3층 테라스 방 뺌). 스크린 = 마당 위 남쪽 곡면 +18~+30.5.
 {const CIN=CINEMA();const inC=(x,z)=>x>279&&x<321&&z>-45.5&&z<15;const holesC=()=>{const out=[];for(const pg of f.plate){const keep=[];for(const h of (pg.holes||[])){const xs=h.map(q=>q[0]),zs=h.map(q=>q[1]);if(inC((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2))out.push(h);else keep.push(h)}pg._keep=keep}return out};
  const dropRooms=ids=>{const S=new Set(ids);f.rooms=f.rooms.filter(r=>!S.has(r.id));f.doors=f.doors.filter(d=>!S.has(d.a)&&!S.has(d.b))};
  if(f.features)f.features=f.features.filter(x=>!(x.type==='screen'&&['1F','2F','3F'].includes(f.name))).map(x=>x.type==='screen'?Object.assign({},x,{name:'중정 대형 스크린(투명 LED, 마당 위 남쪽 곡면)',z_from:18,z_to:30.5,note:'남쪽 낮은 곡면 안쪽 유리벽 +18~+30.5 — 아치 맞은편, 4층 마당(영화관 지붕 +17)에서 봄. 영화관(0~+17) 위라 1~3층에는 없음(안 A 12/14)'}):x);
  if(f.name==='1F'){dropRooms(['1F-14','1F-15','1F-16','1F-17']);const at=f.rooms.findIndex(r=>r.id==='1F-18');f.rooms.splice(at,0,...CIN.rooms);f.doors.push(...CIN.doors)}
  if(f.name==='2F'||f.name==='3F'){const ids=f.name==='2F'?['2F-11','2F-12']:['3F-10','3F-11'];const old=f.rooms.filter(r=>ids.includes(r.id)).flatMap(r=>r.poly);/* 옛 테라스 방 자리는 바닥판이 있음 → 덩어리에 같이 넣음 */dropRooms(ids);const H=holesC();f.rooms.push({id:f.name+'-C1',name:'중정 영화관(1~3층 한 덩어리 — 윤곽만, 지붕 = 4층 마당)',cat:'culture',nowalk:true,outdoor:false,void:true,queue:false,poly:[...H.map(h=>({outer:h,holes:[]})),...old]})}
  if(f.name==='4F'){const H=holesC();for(const pg of f.plate)pg.holes=pg._keep;f.rooms.unshift({id:'4F-C1',name:'중정 마당(영화관 지붕 위 +17)',cat:'outdoor',nowalk:false,outdoor:true,void:false,queue:false,poly:H.map(h=>({outer:h,holes:[]}))});
   const t=f.rooms.find(r=>r.id==='4F-10');if(t){t.name='테라스 카페(실내, 테라스동 4층)';t.cat='fnb'}
   f.doors.push({a:'4F-C1',b:'corridor',pos:[280,-15],w:1.8},{a:'4F-C1',b:'corridor',pos:[320,-15],w:1.8},{a:'4F-C1',b:'corridor',pos:[300,13.99],w:1.8},{a:'4F-C1',b:'4F-10',pos:[292,-32],w:1.8},{a:'4F-C1',b:'4F-11',pos:[307.5,-28.8],w:1.8})}
  for(const pg of f.plate)delete pg._keep}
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
 if(f.staff_ramp)D.staffRamp=R(f.staff_ramp);/* 지하1층 직원 전용 램프(직원 주차 3안, 광수 12/12 18:43) */
 if(f.name==='1F'&&J.site_ramps)D.siteRamps=R(J.site_ramps);/* 땅 ↔ B2 큰 곡선 2개(1안) — 땅 위 모양 */
 const s='// 자동 생성(tools/dept_pack.js, '+J.version+') — 백화점 '+f.label+' 평면. 손으로 고치지 말 것.\n(window.DEPT_FLOORS=window.DEPT_FLOORS||{})['+JSON.stringify(f.name)+']='+JSON.stringify(D)+';\n';
 fs.writeFileSync(path.join(out,f.name+'.js'),s);sizes.push(f.name+' '+(s.length/1024).toFixed(1)+'KB');
}
console.log(sizes.join(', '));
