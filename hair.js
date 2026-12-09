// 머리카락 (hair.js) — ppe.js 뒤에 불러옴. 모든 사람 머리뼈에 저폴리 머리카락을 붙임(이름으로 정해져 저장·불러오기 뒤에도 같음).
// 안전모·위생모를 쓰면 모자 위로 나올 부분(윗부분)은 숨기고, 챙 아래 옆·뒷머리만 보임. 모자를 벗으면 전체가 보임.
(function(){
const HAIR=window.HAIR={styleOf:null,refresh:null};
const wait=()=>{const S=window.SIM;if(S&&S.THREE&&S.W&&S.W.length>=13&&S.OFF&&S.OFF.length>=5)init();else setTimeout(wait,300)};wait();

function init(){
const S=window.SIM,THREE=S.THREE,G=S.G;
const KS=1/0.516;     // 남자 모형 미터 단위(여자 모형은 뼈 크기에 따라 자동 0.915배)
const BRIM=.272;
const CAPY=.37;      // 위생모 아래 끝(ppe.js cap y .30)보다 살짝 위 — 모자 밑 머리 채움 높이      // 안전모 아래 끝(머리뼈 기준 y .283)보다 살짝 아래

// ---------- 이름 → 고정 난수 ----------
function hash(s){let h=2166136261;s=String(s||'x');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- 재질(색깔별 공유) ----------
const MC={};const mat=c=>MC[c]||(MC[c]=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.92,metalness:0}));
const BLACK=['#15110f','#1b1512','#211813','#120f0e'],BROWN=['#2e2017','#3a281b'],GRAY=['#6e6a66','#55514d','#8a8580'];

// ---------- 도형: 상자 목록을 '윗부분(U)/아랫부분(L)'으로 나눠 합침 ----------
// b(x0,x1,y0,y1,z0,z1) : 머리뼈 기준 남자 모형 미터. 머리 피부 x±.254 y-.05~.50 z±.255, 얼굴 앞 z.26
const GC={};
function build(key,boxes){if(GC[key])return GC[key];const U=[],L=[];
 for(const bx of boxes){let [x0,x1,y0,y1,z0,z1,ry=0,rx=0,ox=0,oy=0,oz=0,keep]=bx;
  const push=(arr,a,b)=>{const g=new THREE.BoxGeometry(x1-x0,b-a,z1-z0);g.translate((x0+x1)/2,(a+b)/2,(z0+z1)/2);if(rx||ry){g.translate(-ox,-oy,-oz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(ox,oy,oz)}arr.push(g)};
  if(keep==='L'){push(L,y0,y1);continue}if(keep==='U'){push(U,y0,y1);continue}
  if(y1<=BRIM)push(L,y0,y1);else if(y0>=BRIM)push(U,y0,y1);else{push(L,y0,BRIM);push(U,BRIM,y1)}}
 const merge=list=>{if(!list.length)return null;let n=0;const gs=list.map(g=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return q});
  const P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;gs.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count;g.dispose()});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.computeBoundingSphere();return bg};
 return GC[key]={U:merge(U),L:merge(L)}}
// ---------- 머리 모양에 딱 맞는 껍데기: 머리 피부(얼굴 빼고) 삼각형을 바깥으로 살짝 띄움 ----------
// 스타일: t=두께, front/side/back=앞·옆·뒤 머리선 높이(머리뼈 기준 y), extra=모자 챙 아래 덧붙임(상자)
const ST={
 crew:{t:.022,front:.375,side:.17,back:.07},
 part:{t:.032,front:.36,side:.16,back:.06,swoop:1},
 buzz:{t:.01,front:.385,side:.16,back:.05,shade:1},
 receding:{t:.02,front:.46,side:.15,back:.05,top:.41},
 bob:{t:.036,front:.355,side:-.06,back:-.06},   // 단발: 머리 모양 껍데기만(뒤에 붙던 납작한 상자는 '등 뒤 검은 판자'로 보여서 뺌)
 pony:{t:.024,front:.38,side:.13,back:.05,extra:[[-.06,.06,.17,.27,-.31,-.25,'L'],[-.055,.055,-.17,.2,-.35,-.28,'L',.3]]},
 bun:{t:.022,front:.385,side:.12,back:.04,extra:[[-.1,.1,.02,.2,-.36,-.25,'L'],[-.075,.075,0,.22,-.385,-.3,'L']]},
 long:{t:.036,front:.365,side:-.06,back:-.06,extra:[[-.293,-.258,-.24,.02,-.22,.08,'L'],[.258,.293,-.24,.02,-.22,.08,'L'],[-.26,.26,-.27,.04,-.3,-.25,'L']]}};
function hairline(st,x,y,z){// 이 점이 머리카락 영역인가
 const f=Math.max(0,Math.min(1,(z+.14)/.28));let yl=st.back+(st.front-st.back)*f;
 if(Math.abs(x)>.19&&z<.14)yl=Math.min(yl,st.side+(z>.06?(z-.06)*2.5:0));
 if(st.top&&z>.05&&Math.abs(x)<.13)yl=Math.min(yl,st.top);
 if(st.swoop&&z>.1&&x<-.05)yl-=.04;     // 가르마 반대쪽 앞머리를 조금 더 내림
 return y>yl}
const _v=new THREE.Vector3();
function shell(p,key,st,split){split=split||BRIM;const ck=key+'|'+p._hairTplKey+(split!==BRIM?'|'+split:'');if(GC[ck])return GC[ck];
 const b=boneOf(p,'Head');let mesh=null,grp=null;p.g.traverse(o=>{if(mesh||!o.isSkinnedMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];const gi=o.geometry.groups.findIndex(g=>ms[g.materialIndex]&&ms[g.materialIndex].name==='Skin');if(gi>=0||(!o.geometry.groups.length&&ms[0].name==='Skin')){mesh=o;grp=o.geometry.groups[gi]||{start:0,count:o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}}});
 if(!mesh||!b)return null;const g=mesh.geometry,pos=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,idx=g.index;const bi=mesh.skeleton.bones.indexOf(b);const ni=mesh.skeleton.bones.findIndex(x=>x.name==='Neck');
 // 기본 자세에서 루트 기준 위치 → 머리뼈 기준(남자 모형 미터)
 p.root.updateMatrixWorld(true);const toRoot=new THREE.Matrix4().copy(p.root.matrixWorld).invert().multiply(p.g.matrixWorld).multiply(mesh.bindMatrix);
 const bm=new THREE.Matrix4().copy(p.root.matrixWorld).invert().multiply(p.g.matrixWorld).multiply(new THREE.Matrix4().copy(mesh.skeleton.boneInverses[bi]).invert());
 const bp=new THREE.Vector3(),bq=new THREE.Quaternion(),bs=new THREE.Vector3();bm.decompose(bp,bq,bs);const k=1/(bs.x*KS);
 const dom=i=>{let m=-1,j=0;const W=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)],I=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)];for(let q=0;q<4;q++)if(W[q]>m){m=W[q];j=I[q]}return j};
 const loc=i=>_v.fromBufferAttribute(pos,i).applyMatrix4(toRoot).sub(bp).multiplyScalar(k).clone();
 const C=new THREE.Vector3(0,.22,-.01);const U=[],L=[];
 for(let t=grp.start;t<grp.start+grp.count;t+=3){const ia=idx?idx.getX(t):t,ib=idx?idx.getX(t+1):t+1,ic=idx?idx.getX(t+2):t+2;const okb=(i,v)=>{const d=dom(i);return d===bi||(d===ni&&Math.hypot(v.x,v.z)>.15)};
  const A=loc(ia),B=loc(ib),Cc=loc(ic);if(!okb(ia,A)||!okb(ib,B)||!okb(ic,Cc))continue;if(!(hairline(st,A.x,A.y,A.z)&&hairline(st,B.x,B.y,B.z)&&hairline(st,Cc.x,Cc.y,Cc.z)))continue;
  const out=[A,B,Cc].map(v=>{const n=v.clone().sub(C);n.y*=.6;n.normalize();return v.clone().addScaledVector(n,st.t)});
  const cy=(out[0].y+out[1].y+out[2].y)/3;(cy>=split?U:L).push(...out)}
 const geo=arr=>{if(!arr.length)return null;const P=new Float32Array(arr.length*3);arr.forEach((v,i)=>{P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z});const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.computeVertexNormals();bg.computeBoundingSphere();return bg};
 return GC[ck]={U:geo(U),L:geo(L)}}
// 머리끈 색
const TIE='#3a2a4a';
// 머리망(검은 망사): 쪽머리 위에 성긴 그물선으로 덮음
let _netm=null;const NETM=()=>_netm||(_netm=new THREE.MeshBasicMaterial({color:new THREE.Color('#0b0908').convertSRGBToLinear(),wireframe:true,transparent:true,opacity:.75}));

// ---------- 뼈 묶음(기본 자세 기준 방향 보정) ----------
function boneOf(p,n){let b=null;p.g.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o});return b}
function headGroup(p){const b=boneOf(p,'Head');if(!b)return null;p.root.updateMatrixWorld(true);const g=new THREE.Group();g.name='hair';b.add(g);let mesh=null;p.g.traverse(o=>{if(!mesh&&o.isSkinnedMesh&&o.skeleton&&o.skeleton.bones.includes(b))mesh=o});
 if(mesh){const i=mesh.skeleton.bones.indexOf(b);const m=new THREE.Matrix4().copy(p.root.matrixWorld).invert().multiply(p.g.matrixWorld).multiply(new THREE.Matrix4().copy(mesh.skeleton.boneInverses[i]).invert());
  const pp=new THREE.Vector3(),q=new THREE.Quaternion(),ss=new THREE.Vector3();m.decompose(pp,q,ss);g.quaternion.copy(q.invert())}
 g.scale.setScalar(KS);return g}
function mats(p){const a=[];p.g.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>a.push(m))});return a}

// ---------- 사람마다 머리 정하기 ----------
const OLD=new Set(['사장','반장','보전반장','경비원','품질팀장','생산팀장']);
function decide(p){const r=rng(hash(p.name||p.role||'x'));const ms=mats(p);const hasHair=ms.some(m=>m.name==='Hair');
 const tpl=ms.some(m=>m.name==='Vest')?(hasHair?'F':'M'):'other';
 const old=OLD.has(p.role)?r()<.7:r()<.08;
 const col=old?GRAY[r()*GRAY.length|0]:(r()<.78?BLACK[r()*BLACK.length|0]:BROWN[r()*BROWN.length|0]);
 let style=null;
 if(tpl==='M'||(!hasHair&&tpl==='other')){style=old&&r()<.6?'receding':['crew','crew','part','part','buzz'][r()*5|0]}
 else if(tpl==='F'){style=(p.sex==='M')?['crew','part','buzz'][r()*3|0]:(/사무|경리|대표|사장|팀장|영양사|품질/.test(p.role||'')?['bob','pony','bun','bob'][r()*4|0]:['pony','bun','bun'][r()*3|0])}
 if(p.role==='경비원')style='crew';                    // 경비원: 모자 아래 짧은 머리(모형 기본 장발 대신)
 if(p.role==='경리')style='bob';                       // 경리: 단발
 if(p._hairStyle!==undefined)style=p._hairStyle;
 return {style,col,old,builtin:hasHair}}
const OFFICE_F=p=>(S.OFF||[]).includes(p)&&p.role!=='안전관리자';
function setup(p){if(p._hair||!p.g||!p.root)return;const d=decide(p);const H=p._hair={...d,U:null,L:null,hatOn:null};
 // 사무직(경리 등): 모형에 붙은 안전모(Hat 재질)를 숨김 — 사무실에선 모자 안 씀
 if(OFFICE_F(p))mats(p).forEach(m=>{if(m.name==='Hat')m.visible=false});
 // 원래 모형 머리카락: 색만 바꿔 쓰거나(정장·경비·구급대원), 내 머리를 쓸 때는 숨김
 mats(p).forEach(m=>{if(m.name==='Hair'){if(d.style){m.visible=false}else{m.color.set(d.col).convertSRGBToLinear()}}});
 if(!d.style)return;const g=headGroup(p);if(!g)return;const st=ST[d.style];p._hairTplKey=p._hairTplKey||String(mats(p).length)+(d.builtin?'f':'m');
 const sh=shell(p,d.style,st);if(!sh)return;const M=mat(d.col);
 if(sh.U){H.U=new THREE.Mesh(sh.U,M);g.add(H.U)}if(sh.L){H.L=new THREE.Mesh(sh.L,M);g.add(H.L)}
 // 위생모(천 모자) 아래: 모자 끝(y .30)보다 조금 위(CAPY)까지 옆·뒷머리를 채워 피부 띠가 안 보이게(앞머리는 위생 규정대로 모자 속으로 넣음 — 이마는 보임)
 {// 위생모 아래: 머리카락은 모두 모자(머리망) 속 — 모자 끝 바로 밑 가는 띠와 귀 앞 짧은 구레나룻만 보임. 묶은 머리·뒷머리 덧붙임(extra)은 숨김
  // 여자: 관자놀이 쪽 머리선을 부드럽게·구레나룻 조금 길게 + 뒤통수 아래(모자 끝 밑)에 머리망 씌운 낮은 쪽머리 → 여자로 보이게. 남자는 짧은 띠만.
  const fem=d.style==='bob'||d.style==='pony'||d.style==='bun'||d.style==='long';
  const st2=fem?{t:.016,front:.35,side:.23,back:.26}:{t:.014,front:.36,side:.27,back:.29};
  const sc=shell(p,fem?'tuck_capF':'tuck_cap',st2,CAPY);if(sc&&sc.L){H.C=new THREE.Mesh(sc.L,M);H.C.visible=false;H.C.castShadow=false;H.C.frustumCulled=false;g.add(H.C)}
  if(fem){const N=H.N=new THREE.Group();N.visible=false;g.add(N);
   const bun=new THREE.Mesh(GC.netBun||(GC.netBun=(()=>{const q=new THREE.SphereGeometry(1,16,12);q.scale(.15,.105,.085);q.translate(0,.185,-.315);return q})()),M);
   const net=new THREE.Mesh(GC.netBun2||(GC.netBun2=(()=>{const q=new THREE.SphereGeometry(1,10,7);q.scale(.158,.112,.092);q.translate(0,.185,-.316);return q})()),NETM());
   const band=new THREE.Mesh(GC.netBand||(GC.netBand=(()=>{const q=new THREE.CylinderGeometry(.27,.268,.03,20,1,true,Math.PI*.62,Math.PI*.76);q.translate(0,.283,-.005);return q})()),NETM());
   [bun,net,band].forEach(m=>{m.castShadow=false;m.frustumCulled=false;N.add(m)})}}
 if(st.extra){const ex=build('ex_'+d.style,st.extra.map(e=>[e[0],e[1],e[2],e[3],e[4],e[5],0,e[7]||0,0,e[3],(e[4]+e[5])/2,e[6]]));if(ex.L){const m=new THREE.Mesh(ex.L,M);g.add(m);H.X=m}if(ex.U){const m=new THREE.Mesh(ex.U,M);g.add(m);H.XU=m}}
 [H.U,H.L,H.X,H.XU].forEach(m=>{if(m){m.castShadow=false;m.frustumCulled=false}});
 if(d.style==='pony'){const t=H.T=new THREE.Mesh(GC.tie||(GC.tie=(()=>{const b=new THREE.BoxGeometry(.13,.035,.075);b.translate(0,.205,-.29);return b})()),mat(TIE));g.add(t)}
 // 경비원 모자(site.js가 머리뼈에 붙인 것): 머리 모양 기준 자리에 다시 앉힘 — 모자 아래 끝이 머리 위쪽(y .30)에 닿고 정수리를 덮음
 if(p.cap&&p.role==='경비원'&&!p._capSeated){p._capSeated=1;const c=p.cap;g.add(c);c.position.set(0,.268,.0);c.quaternion.identity();c.rotation.x=-.06;c.scale.setScalar(1);const inner=c.children[0];if(inner)inner.scale.set(2.05,2.6,2.05)}
 H.g=g;refresh(p)}
// 모자를 쓰고 있나? (모형 안전모·소방 헬멧 'Hat' 재질이 보임 / ppe.js 위생모·방문자 안전모 / 경찰 모자 등)
function hatOn(p){if(p._ppe&&p._ppe.worn&&(p._ppe.worn.cap||p._ppe.worn.helmet))return true;if(p.cap&&p.cap.visible&&p._capSeated)return true;
 let on=false;p.g.traverse(o=>{if(on||!o.isMesh||!o.visible)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.name==='Hat'&&m.visible)on=true})});return on}
function softCap(p){const w=p._ppe&&p._ppe.worn;return !!(w&&w.cap&&!w.helmet)}
function refresh(p){const H=p._hair;if(!H||!H.style)return;const on=hatOn(p),soft=on&&softCap(p)&&!!H.C;// 위생모·안전모 모두: 모자 끝까지 옆·뒷머리 채움(모자 속 부분은 모자에 가려짐)const k=on?(soft?'cap':'hat'):'none';if(k===H.hatOn)return;H.hatOn=k;
 if(H.U)H.U.visible=!on;if(H.XU)H.XU.visible=!on;if(H.L)H.L.visible=!soft;if(H.C)H.C.visible=soft;if(H.X)H.X.visible=!soft;if(H.T)H.T.visible=!soft;if(H.N)H.N.visible=soft}
HAIR.styleOf=p=>p._hair&&(p._hair.style||'builtin');HAIR.refresh=refresh;

// ---------- 모든 사람 찾기(나중에 생기는 사람 포함) ----------
function everyone(){const a=new Set();[S.W,S.extras,S.OFF,S.FFS,S.medics,S.officials].forEach(l=>(l||[]).forEach(p=>{if(p&&p.g&&p.root)a.add(p)}));return a}
function scan(){everyone().forEach(p=>{try{setup(p)}catch(e){console.warn('hair',e)}})}
scan();setInterval(scan,1500);
// 모자 상태 확인(가볍게: 보이는 사람만 0.25초마다)
setInterval(()=>{everyone().forEach(p=>{if(p._hair&&p.root.visible)refresh(p)})},250);
HAIR.debug={ST,build,decide,everyone,shell,setup};
}
})();
