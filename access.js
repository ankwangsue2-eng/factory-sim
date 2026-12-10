// 출입 구역 표(access.js) — "누가 어디에 들어가도 되나"를 한 곳에서 정함
// - ZONES: 층(0=1층·바깥, 1=2층, 2=3층) + 사각형들 + 들어가도 되는 사람(allow). 새 방(경비원 전용 방 등)은 여기 한 줄만 넣으면 됨
// - 1층: 사람마다 길찾기 막음 칸(p.navBlk, index.html astar의 ABLK)을 만들어 줌 → 허락 안 된 구역은 길을 안 지나감
// - 2·3층: welfare.js 층 길찾기(gpath)가 ACCESS.denyUp(p,f,x,z)로 같은 표를 씀
// - 목표나 출발점이 그 구역 안이면(예: 조리원 아닌 사람이 이미 안에 있음) 그 구역은 그 걸음에서만 안 막음(갇히지 않게) — 대신 아래 점검이 기록
// - 점검: 매 0.5초 허락 안 된 사람이 구역 안에 있으면 ACCESS.log에 남김(시험에서 0인지 셈)
(function(){
const S=window.SIM;if(!S)return;const G=S.G;
const role=p=>p&&p.role||'',sex=p=>p&&p.sex||(p&&p.kind==='worker_f'?'F':'M');
const isCook=p=>role(p)==='조리원'||role(p)==='영양사';
const isClean=p=>role(p)==='청소원';
const isHealth=p=>/보건|안전관리자|간호|119|구급/.test(role(p));
const isGuard=p=>/경비/.test(role(p));
// 사각형: [x0,z0,x1,z1]
const ZONES=[
 // 복지관 2층 주방(위생구역 — 배식 준비·세척실·위생 전실·조리원 탈의·조리원 화장실 포함): 조리원·영양사만. 배식대는 식당 쪽에서만
 {id:'wfKitchen',name:'복지관 주방',floor:1,rects:[[-31,35.6,-19.86,40.4],[-19.86,35.6,-14.8,38.1],[-36,35.42,-31,40.38],[-31,40.45,-25.05,42.95],[-22.4,40.45,-19.86,42.95]],allow:p=>isCook(p)},
 // 복지관 1층 검수 통로(짐 승강기 앞): 조리원·영양사·청소원
 {id:'wfDock',name:'복지관 검수 통로',floor:0,rects:[[-14.6,35.4,-10.75,37.45]],allow:p=>isCook(p)||isClean(p)},
 // 출입동 1층 화장실(남·여)
 {id:'wcM0',name:'출입동 남자 화장실',floor:0,rects:[[-24.6,31.4,-21.0,35.2]],allow:p=>sex(p)==='M'||isClean(p)},
 {id:'wcF0',name:'출입동 여자 화장실',floor:0,rects:[[-31.0,31.6,-27.4,35.2]],allow:p=>sex(p)==='F'||isClean(p)},
 // 복지관 1층: 남자 탈의실·샤워(ㄱ자), 여자 탈의실·샤워, 서쪽 화장실, 온수 기계실
 {id:'lkM1',name:'복지관 1층 남자 탈의실·샤워',floor:0,rects:[[-30.8,35.6,-22.46,39.84],[-30.8,39.84,-25.0,41.69]],allow:p=>sex(p)==='M'||isClean(p)},
 {id:'lkF1',name:'복지관 1층 여자 탈의실·샤워',floor:0,rects:[[-30.8,41.81,-25.06,45.2]],allow:p=>sex(p)==='F'||isClean(p)},
 {id:'wcMW1',name:'복지관 1층 서쪽 남자 화장실',floor:0,rects:[[-58.3,43.06,-55.3,45.2]],allow:p=>sex(p)==='M'||isClean(p)},
 {id:'wcFW1',name:'복지관 1층 서쪽 여자 화장실',floor:0,rects:[[-55.2,43.06,-52.2,45.2]],allow:p=>sex(p)==='F'||isClean(p)},
 {id:'boiler',name:'복지관 온수 기계실',floor:0,rects:[[-55.55,35.6,-52.2,40.35]],allow:p=>/보전|정비|설비/.test(role(p))},
 // 복지관 2층: 화장실(서쪽), 세제·청소도구 방
 {id:'wcM2',name:'복지관 2층 남자 화장실',floor:1,rects:[[-58.55,39.9,-55.45,42.95]],allow:p=>sex(p)==='M'||isClean(p)},
 {id:'wcF2',name:'복지관 2층 여자 화장실',floor:1,rects:[[-55.35,39.9,-52.25,42.95]],allow:p=>sex(p)==='F'||isClean(p)},
 {id:'chem2',name:'복지관 2층 세제·청소도구 방',floor:1,rects:[[-54.2,35.6,-52.2,37.8]],allow:p=>isClean(p)||isCook(p)},
 // 복지관 3층: 여성 휴게실·수유실 = 여자만, 화장실 남·여, 보건실 = 아픈 사람·보건 담당
 {id:'restF3',name:'복지관 3층 여성 휴게실·수유실',floor:2,rects:[[-19.8,35.6,-14.8,38.1]],allow:p=>sex(p)==='F'||isClean(p)},
 {id:'wcF3',name:'복지관 3층 여자 화장실',floor:2,rects:[[-30.8,38.05,-27.26,40.45]],allow:p=>sex(p)==='F'||isClean(p)},
 {id:'wcM3',name:'복지관 3층 남자 화장실',floor:2,rects:[[-30.8,40.55,-27.26,42.95]],allow:p=>sex(p)==='M'||isClean(p)},
 {id:'health3',name:'복지관 3층 보건실',floor:2,rects:[[-25,35.6,-22.46,39.85]],allow:p=>isHealth(p)||isClean(p)||!!(p&&(p._sick||p._inj||p.state==='down'||p._minorK))}
 ,// 정문 동쪽 경비 전용실(facilities.js FAC.guardRoom, 2026-12-10): 경비원만(청소원은 경비원이 부탁할 때만 — 지금은 안 감). 불 날 땐 풀림(fireopen.js)
 {id:'workDoor',name:'1공장 작업용 출입문(스크랩 운반)',floor:0,rects:[[26.3,22.2,28.9,24.4]],allow:p=>!!(p&&((p._jack&&p._jack.parent===p.root)||p._scrJob||(p.carry&&/검수|운반/.test(role(p)))))||/보전|AS|청소|수거|경비|관창|구조|소방|구급|119/.test(role(p))},/* 2026-12-10 바: 잭·스크랩함·폐기품 상자 나르는 사람(+보전·청소·경비)만 — 맨손 직원이 점심·퇴근 지름길로 쓰지 않게(도크 마당 옆) */
 {id:'guard',name:'경비 전용실',floor:0,rects:[[5.67,23.67,10.93,35.53]],allow:p=>isGuard(p)}
];
const inR=(r,x,z)=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3];
const zoneAt=(f,x,z)=>ZONES.filter(Z=>Z.floor===f&&Z.rects.some(r=>inR(r,x,z)));
// 1층 길찾기 막음 칸(gridP와 같은 0.5 m 칸) — 사람 종류(허락 묶음)마다 하나 만들어 나눠 씀
const GW=window.NAVG.GW,GX0=window.NAVG.GX0,GZ0=-27,CS=.5;const MASKS=new Map();
function maskFor(p){const ids=ZONES.filter(Z=>Z.floor===0&&!Z.allow(p)).map(Z=>Z.id);if(!ids.length)return null;const key=ids.join(',');let m=MASKS.get(key);if(m)return m;
 const g=S.gridP;if(!g)return null;const GH=g.length/GW|0;m=new Uint8Array(GW*GH);
 for(const Z of ZONES)if(ids.includes(Z.id))for(const r of Z.rects)for(let j=0;j<GH;j++){const z=GZ0+j*CS;if(z<r[1]-.05||z>r[3]+.05)continue;for(let i=0;i<GW;i++){const x=GX0+i*CS;if(x>=r[0]-.05&&x<=r[2]+.05)m[j*GW+i]=1}}
 m.key=key;MASKS.set(key,m);return m}
// 한 걸음 동안만: 출발·목표가 들어 있는 구역은 안 막음
function maskWalk(p,from,to){if(window.FIREOPEN&&FIREOPEN.on)return null;/* 불: 대피는 아무 문이나 지나감(fireopen.js) */const m=maskFor(p);if(!m)return null;const zs=[...zoneAt(0,from.x,from.z),...(to?zoneAt(0,to.x,to.z):[])].filter(Z=>!Z.allow(p));if(!zs.length)return m;
 const g=S.gridP;const GH=g.length/GW|0;const m2=m.slice();for(const Z of zs)for(const r of Z.rects)for(let j=0;j<GH;j++){const z=GZ0+j*CS;if(z<r[1]-.05||z>r[3]+.05)continue;for(let i=0;i<GW;i++){const x=GX0+i*CS;if(x>=r[0]-.05&&x<=r[2]+.05)m2[j*GW+i]=0}}return m2}
// 2·3층(welfare.js gpath): 막힘이면 true. skip = 이 걸음에서 안 막을 구역 id들
function denyUp(p,f,x,z,skip){if(window.FIREOPEN&&FIREOPEN.on)return false;for(const Z of ZONES){if(Z.floor!==f||skip&&skip.includes(Z.id))continue;if(Z.rects.some(r=>inR(r,x,z))&&!Z.allow(p))return true}return false}
function skipUp(p,f,from,to){return [...zoneAt(f,from.x,from.z),...zoneAt(f,to.x,to.z)].filter(Z=>!Z.allow(p)).map(Z=>Z.id)}
// S.walk를 감싸 1층 막음 칸을 걸음마다 맞춰 줌(사람 자신의 navBlk는 그대로 두고 그 위에 겹침)
const W1=S.walk;
S.walk=function*(p,to,run){const own=p.navBlk;const m=p&&p.root?maskWalk(p,p.root.position,to):null;if(!m){yield* W1(p,to,run);return}
 let use=m;if(own&&own!==m&&own.length===m.length){use=m.slice();for(let k=0;k<own.length;k++)if(own[k])use[k]=1}
 p.navBlk=use;try{yield* W1(p,to,run)}finally{p.navBlk=own}};
// 점검: 허락 안 된 사람이 구역 안에 있으면 기록(시험용 숫자)
const LOGA=[];const seen=new Map();let acc=0;
function lvOf(y){return y>6?2:y>2.5?1:0}// 층 높이 3.6 m(복지관)
(function tick(){requestAnimationFrame(tick);acc++;if(acc%20)return;const ppl=[...(S.W||[]),...(S.OFF||[]),...(S.extras||[])];
 for(const p of ppl){if(!p||!p.root||!p.root.visible||p._hid)continue;const q=p.root.position;const f=lvOf(q.y);const dep=(Z)=>{const r=Z.rects.find(r=>inR(r,q.x,q.z));return r?Math.min(q.x-r[0],r[2]-q.x,q.z-r[1],r[3]-q.z):0};const bad=zoneAt(f,q.x,q.z).find(Z=>!Z.allow(p)&&dep(Z)>.25);/* 문간 0.25 m 안은 '문 앞에 선 것'으로 셈 안 함 */const k=bad&&bad.id;
  if(k&&seen.get(p)!==k+G.day){seen.set(p,k+G.day);if(LOGA.length<200)LOGA.push(`${G.day}일 ${Math.floor(G.t/60)}:${String(Math.floor(G.t%60)).padStart(2,'0')} ${p.name||'?'}(${role(p)}) — ${bad.name} 안 (${q.x.toFixed(1)},${q.z.toFixed(1)})`)}
  else if(!k)seen.delete(p)}})();
// 1층 몸 밀림 막기(크라우드가 줄 선 사람을 주방 통문 안으로 밀어 넣는 경우 등): 허락 안 된 구역 가장자리 0.8 m 안이면 매 프레임 들어온 만큼(몇 cm) 바로 바깥으로 되돌림 — 문간에 보이지 않는 선이 있는 것처럼. 더 깊이 들어온 사람은 기록만
(function nudge(){requestAnimationFrame(nudge);const dt=Math.min(G.dt||0,.1);if(!dt||window.FIREOPEN&&FIREOPEN.on)return;for(const p of [...(S.W||[]),...(S.OFF||[]),...(S.extras||[])]){if(!p||!p.root||!p.root.visible||p._hid)continue;const q=p.root.position;if(q.y>1)continue;
 for(const Z of ZONES){if(Z.floor!==0)continue;const r=Z.rects.find(r=>inR(r,q.x,q.z));if(!r||Z.allow(p))continue;const d=[q.x-r[0],r[2]-q.x,q.z-r[1],r[3]-q.z];const m=Math.min(...d);if(m>.8)continue;const k=d.indexOf(m);const s=m+.08;/* 한 프레임에 들어온 만큼(몇 cm)만 바로 되돌림 = 벽처럼 */if(k===0)q.x-=s;else if(k===1)q.x+=s;else if(k===2)q.z-=s;else q.z+=s;break}}})();
// ---------- 생활시설 표(잭·작업 짐 금지 구역) — 2026-12-10 광수 '핸드파렛트를 밀고 생활시설 안까지 들고 다님 — 위험' ----------
// 잭(핸드파렛트)을 민 사람은 여기 들어가지 않음(index.html JACKRULE: 목표가 이 안이면 먼저 잭을 자기 칸에 세워 두고, 잭 민 채 걷는 동안은 길찾기에서 막음).
// 새 생활시설(2동 휴게실·화장실 등)은 한 줄 넣으면 같은 규칙. 1공장 밖 2층 이상(복지관 2·3층)은 모두 생활시설.
const LIFE=[
 {name:'출입동(복도·로비·1공장 휴게실·화장실·세탁실)',r:[-31,23.45,-8.5,35.2]},
 {name:'사무동',r:[-46.2,24.8,-33.8,43.8]},
 {name:'경비 전용실',r:[5.6,23.6,11,35.6]},
 {name:'동쪽 복지동(화장실·보건실·교육장)',r:[33.3,-22.8,41.3,22.8]},
 {name:'복지관 1층(탈의실·샤워·계단)',r:[-31,35.4,-14.6,45.4]},
 {name:'복지관 서쪽 1층(화장실·계단)',r:[-64,35.4,-52,45.4]},
 {name:'복지관 검수 통로',r:[-14.6,35.4,-10.6,37.6]},
 {name:'1공장 간이 휴게 공간',r:[-10.1,-10.1,2.9,-6.7]}];
const inPlant1=(x,z)=>Math.abs(x)<33.2&&z>-23.2&&z<23.4;
function lifeAt(x,z,y){if((y||0)>2&&!inPlant1(x,z))return {name:'복지관 위층'};return LIFE.find(L=>inR(L.r,x,z))||null}
let LMASK=null;function lifeMask(){const g=S.gridP;if(!g)return null;if(LMASK&&LMASK.length===g.length)return LMASK;const GH=g.length/GW|0;const m=new Uint8Array(GW*GH);
 for(const L of LIFE){const r=L.r;for(let j=0;j<GH;j++){const z=GZ0+j*CS;if(z<r[1]-.05||z>r[3]+.05)continue;for(let i=0;i<GW;i++){const x=GX0+i*CS;if(x>=r[0]-.05&&x<=r[2]+.05)m[j*GW+i]=1}}}return LMASK=m}
window.ACCESS={ZONES,zoneAt,maskFor,denyUp,skipUp,log:LOGA,isCook,isGuard,LIFE,isLife:(x,z,y)=>!!lifeAt(x,z,y),lifeAt,lifeMask};
})();
