// 보호구(안전보호구) — ppe.js. behavior.js 뒤에 불러옴. 사람 뼈에 붙는 보호구 + 출근 때 착용·퇴근 때 벗기 + 미착용(성격) → 사고 위험 + 관리자 지적.
// 외부용: window.PPE.apply(person, kind)  kind = press|assembly|height|general|forklift|driver|supervisor|manager|kitchen|office|visitor
(function(){
const PPE=window.PPE={apply:(p,kind)=>{try{return apply(p,kind)}catch(e){console.warn('PPE',e);return p}},sync:p=>{try{sync(p)}catch(e){}},lunchOff:function*(w){try{yield* lunchOff(w)}catch(e){console.warn('PPE lunch',e)}},lunchOn:w=>{try{lunchOn(w)}catch(e){}},holdHelm:w=>{try{holdHelm(w)}catch(e){}},veto:()=>false,onAcc:()=>{}};

// ================= 종류별 보호구 =================
const KINDS={
 press:{hat:1,strap:1,glasses:1,ear:1,gloves:1,stripes:1},
 assembly:{hat:1,strap:1,glasses:1,gloves:1,stripes:1},
 height:{hat:1,strap:1,gloves:1,stripes:1,harness:1},
 general:{hat:1,strap:1,gloves:1,stripes:1},
 forklift:{hat:1,strap:1,gloves:1,stripes:1},
 driver:{hat:1,strap:1,stripes:1,seatbelt:1},
 supervisor:{hat:1,strap:1,stripes:1},
 manager:{hat:1,strap:1,stripes:1},
 kitchen:{cap:1,mask:1,apron:1,noHat:1},
 office:{},
 visitor:{helmet:1},
 medic:{hat:1,nitrile:1,medmask:1,stripes:1}};// 119 구급대원: 흰 안전모 + 파란 니트릴 장갑 + 의료용 마스크 + 반사띠
const ROLE_KIND={'프레스':'press','운반':'general','조립':'assembly','2층 작업발판':'height','포장':'general','검수':'general','지게차 유도':'general','지게차 운전':'forklift','반장':'supervisor'};
const ITEM_KO={strap:'턱끈',glasses:'보안경',ear:'귀덮개',gloves:'장갑',clip:'안전대 고리',hat:'안전모'};

let S=window.SIM||null,THREE=(window.SIM&&window.SIM.THREE)||window.THREE;
const KS=1/0.516;          // 남자 모형 기준 미터 → 뼈 단위 (여자 모형은 자동으로 0.915배)

// ================= 공용 재질·도형 =================
let MAT=null;const GC={};
function mats(){if(MAT)return MAT;
 MAT={vc:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:0}),
  lens:new THREE.MeshStandardMaterial({color:0xd6ecff,transparent:true,opacity:.42,roughness:.08,metalness:.1,depthWrite:false}),
  refl:new THREE.MeshStandardMaterial({color:0xe9eef2,emissive:0x5a5f63,roughness:.3,metalness:.25}),
  cable:new THREE.MeshStandardMaterial({color:0xff8f00,roughness:.6}),
  steel:new THREE.MeshStandardMaterial({color:0x9aa4ad,roughness:.4,metalness:.6}),
  yel:new THREE.MeshStandardMaterial({color:0xf2c230,roughness:.5})};
 return MAT}
const _c=()=>new THREE.Color();
// parts: [type, size[], color, pos[], rot[]]  type: b=상자 c=원기둥(축y) s=구 t=도넛(축z)
// 위생 입가리개: 얼굴에 닿지 않게 입·턱 앞 3cm에 뜬 얇은 투명 곡면 + 위아래 테두리 + 귀까지 가는 가는 띠
let SHG=null,SHB=null,SHM=null,SBM=null;
function shieldGeo(){if(SHG)return SHG;const R=.8,cz=-.5,th=.52,h=.13;const g=new THREE.CylinderGeometry(R,R,h,14,1,true,-th/2,th);g.translate(0,.095,cz);
 // 아래쪽을 살짝 턱 쪽으로 오므림(위 1cm 앞, 아래 1cm 뒤)
 const P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);const k=(y-.095)/h;P.setZ(i,P.getZ(i)+k*.02)}g.computeVertexNormals();return SHG=g}
function shieldBand(){if(SHB)return SHB;const parts=[];const R=.8,cz=-.5,th=.52;
 for(const yy of [.095-.065,.095+.065]){const r=new THREE.CylinderGeometry(R+.002,R+.002,.006,14,1,true,-th/2,th);r.translate(0,yy,cz+(yy>.095?.01:-.01));parts.push(r)}
 for(const sx of [-1,1]){const x0=sx*Math.sin(th/2)*R,z0=cz+Math.cos(th/2)*R;const a=new THREE.Vector3(x0,.07,z0),b=new THREE.Vector3(sx*.262,.15,.06);const d=b.clone().sub(a);const c=new THREE.BoxGeometry(.008,.008,d.length());const m=new THREE.Matrix4().lookAt(a,b,new THREE.Vector3(0,1,0));c.applyMatrix4(m);c.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);parts.push(c);
  const clip=new THREE.BoxGeometry(.02,.03,.025);clip.translate(x0,.07,z0-.005);parts.push(clip)}
 let n=0;const gs=parts.map(g=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return q});const P=new Float32Array(n*3),N=new Float32Array(n*3);let i=0;gs.forEach(q=>{P.set(q.attributes.position.array,i*3);N.set(q.attributes.normal.array,i*3);i+=q.attributes.position.count});
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));return SHB=bg}
function shieldMat(){return SHM||(SHM=new THREE.MeshStandardMaterial({color:'#e6f6ff',transparent:true,opacity:.35,roughness:.05,metalness:.1,side:THREE.DoubleSide,depthWrite:false,emissive:'#9fdcff',emissiveIntensity:.08}))}
function bandMat(){return SBM||(SBM=new THREE.MeshStandardMaterial({color:'#f4fbff',transparent:true,opacity:.75,roughness:.2,metalness:.2}))}
function build(key,parts){if(GC[key])return GC[key];const geos=[];let n=0;
 for(const [t,sz,col,pos,rot] of parts){let g;
  if(t==='b')g=new THREE.BoxGeometry(sz[0],sz[1],sz[2]);
  else if(t==='c')g=new THREE.CylinderGeometry(sz[0],sz[1],sz[2],sz[3]||10);
  else if(t==='s')g=new THREE.SphereGeometry(sz[0],sz[1]||10,sz[2]||8,0,Math.PI*2,0,sz[3]||Math.PI);
  else if(t==='t')g=new THREE.TorusGeometry(sz[0],sz[1],5,sz[2]||10);
  g=g.index?g.toNonIndexed():g;const m=new THREE.Matrix4().compose(new THREE.Vector3(...(pos||[0,0,0])),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0]))),new THREE.Vector3(...(sz[4]?[1,sz[4],1]:[1,1,1])));
  g.applyMatrix4(m);const c=_c().set(col).convertSRGBToLinear();const cnt=g.attributes.position.count;const ca=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){ca[i*3]=c.r;ca[i*3+1]=c.g;ca[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(ca,3));geos.push(g);n+=cnt}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
 geos.forEach(g=>{const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);C.set(g.attributes.color.array,o*3);o+=c;g.dispose()});
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('color',new THREE.BufferAttribute(C,3));bg.computeBoundingSphere();
 return GC[key]=bg}
// 한 선분을 상자로(끈·줄)
function seg(a,b,w,t,col){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=d.length();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());const e=new THREE.Euler().setFromQuaternion(q);
 return ['b',[w,L,t],col,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[e.x,e.y,e.z]]}

// 머리뼈 기준 좌표(남자 모형 미터, x=사람 왼쪽, y=위, z=앞). 머리 피부: x±.254 y-.05~.50 z±.255, 안전모 아래 끝 y.283, 얼굴 앞 z.26
const STRAP='#2b2b2b',BUCK='#111111';
const GEO={
 strapOn:()=>build('strapOn',[seg([.262,.29,-.01],[.2,-.02,.16],.022,.012,STRAP),seg([-.262,.29,-.01],[-.2,-.02,.16],.022,.012,STRAP),
   ['b',[.36,.012,.022],STRAP,[0,-.035,.165]],['b',[.06,.03,.026],BUCK,[.07,-.035,.17]],['b',[.03,.034,.03],'#e0e0e0',[.045,-.035,.172]]]),
 strapOff:()=>build('strapOff',[seg([.262,.29,-.01],[.27,.03,.03],.022,.012,STRAP),seg([.27,.03,.03],[.25,-.06,.07],.022,.012,STRAP),['b',[.03,.045,.026],BUCK,[.25,-.075,.075]],
   seg([-.262,.29,-.01],[-.27,.03,.03],.022,.012,STRAP),seg([-.27,.03,.03],[-.25,-.06,.07],.022,.012,STRAP)]),
 glassFrame:()=>build('glassFrame',[['b',[.43,.02,.02],'#30343a',[0,.272,.272]],['b',[.02,.08,.02],'#30343a',[0,.235,.276]],
   ['b',[.012,.018,.27],'#30343a',[.262,.262,.13]],['b',[.012,.018,.27],'#30343a',[-.262,.262,.13]]]),
 glassLens:()=>{if(GC.lens)return GC.lens;const g=new THREE.BoxGeometry(.42,.085,.01);g.translate(0,.228,.272);return GC.lens=g},
 ear:()=>build('ear',[['c',[.075,.075,.055,12],'#f6c400',[.29,.17,-.01],[0,0,Math.PI/2]],['c',[.068,.068,.016,12],'#151515',[.258,.17,-.01],[0,0,Math.PI/2]],seg([.3,.22,-.01],[.315,.33,-.03],.018,.03,'#202020'),
   ['c',[.075,.075,.055,12],'#f6c400',[-.29,.17,-.01],[0,0,Math.PI/2]],['c',[.068,.068,.016,12],'#151515',[-.258,.17,-.01],[0,0,Math.PI/2]],seg([-.3,.22,-.01],[-.315,.33,-.03],.018,.03,'#202020')]),
 // 귀덮개를 안전모 위로 젖혀 둔 모양(안 쓴 상태)
 earUp:()=>build('earUp',[['c',[.075,.075,.055,12],'#f6c400',[.3,.45,-.06],[0,0,Math.PI/2+.25]],seg([.315,.33,-.03],[.31,.4,-.05],.018,.03,'#202020'),
   ['c',[.075,.075,.055,12],'#f6c400',[-.3,.45,-.06],[0,0,-Math.PI/2-.25]],seg([-.315,.33,-.03],[-.31,.4,-.05],.018,.03,'#202020')]),
 cap:()=>build('cap',[['c',[.272,.262,.2,16],'#fbfbfb',[0,.4,0]],['s',[.272,16,6,Math.PI/2,.35],'#ffffff',[0,.5,0]],['b',[.24,.02,.03],'#d0e4ef',[0,.31,.243]]]),
 mask:()=>build('mask',[['b',[.3,.13,.02],'#f4f7fa',[0,.13,.268]],['b',[.012,.012,.27],'#e6e6e6',[.258,.16,.13]],['b',[.012,.012,.27],'#e6e6e6',[-.258,.16,.13]]]),
 helmet:()=>build('helmet',[['s',[.3,14,8,Math.PI/2,.95],'#f5f5f5',[0,.3,0]],['c',[.32,.32,.025,16],'#f5f5f5',[0,.3,0]],['b',[.3,.02,.14],'#f5f5f5',[0,.3,.3]],['b',[.06,.25,.02],'#e0e0e0',[0,.45,.27],[-.6,0,0]]]),
 // 장갑(오른손: 손가락 -x 방향). 회색 니트 + 손바닥·손가락 파란 코팅 + 손목 밴드
 gloveR:()=>build('gloveR',[['b',[.1,.108,.082],'#a7b0b6',[-.046,.015,.008]],['b',[.104,.058,.086],'#2e5ea8',[-.048,-.012,.008]],['b',[.032,.104,.086],'#2e5ea8',[-.084,.015,.008]],['b',[.032,.1,.084],'#7d878e',[.006,.012,.005]]]),
 // 119 구급대원 일회용 니트릴 장갑(파랑, 손목까지)
 nitR:()=>build('nitR',[['b',[.1,.108,.084],'#2f7fd8',[-.046,.015,.008]],['b',[.034,.104,.088],'#2f7fd8',[-.084,.015,.008]],['b',[.034,.1,.086],'#4a94e6',[.006,.012,.005]]]),
 nitL:()=>build('nitL',[['b',[.1,.108,.084],'#2f7fd8',[.046,.015,.008]],['b',[.034,.104,.088],'#2f7fd8',[.084,.015,.008]],['b',[.034,.1,.086],'#4a94e6',[-.006,.012,.005]]]),
 // 의료용 마스크(하늘색, 코·입 덮음) + 귀걸이 끈
 medmask:()=>build('medmask',[['b',[.3,.15,.03],'#bcd8ee',[0,.125,.272]],['b',[.26,.018,.032],'#9fc4e2',[0,.19,.276]],['b',[.012,.012,.27],'#f0f0f0',[.258,.16,.13]],['b',[.012,.012,.27],'#f0f0f0',[-.258,.16,.13]]]),
 gloveL:()=>build('gloveL',[['b',[.1,.108,.082],'#a7b0b6',[.046,.015,.008]],['b',[.104,.058,.086],'#2e5ea8',[.048,-.012,.008]],['b',[.032,.104,.086],'#2e5ea8',[.084,.015,.008]],['b',[.032,.1,.084],'#7d878e',[-.006,.012,.005]]]),
 // 반사띠: 가슴(몸통뼈) / 배(배뼈) — 앞·뒤·옆
 stripeT:()=>{if(GC.stT)return GC.stT;const g=build('_stT',[['b',[.192,.026,.008],'#fff',[0,.12,.131]],['b',[.192,.026,.008],'#fff',[0,.12,-.09]]]);return GC.stT=g},
 stripeA:()=>{if(GC.stA)return GC.stA;const g=build('_stA',[['b',[.34,.028,.008],'#fff',[0,.1,.146]],['b',[.28,.028,.008],'#fff',[0,.1,-.093]]]);return GC.stA=g},
 // 안전대(전신식): 몸통 — 어깨끈·가슴띠·등 D고리
 harnT:()=>build('harnT',[seg([.06,.265,.135],[.07,-.01,.135],.028,.012,'#1f1f1f'),seg([-.06,.265,.135],[-.07,-.01,.135],.028,.012,'#1f1f1f'),
   seg([.06,.27,.135],[.06,.27,-.095],.028,.012,'#1f1f1f'),seg([-.06,.27,.135],[-.06,.27,-.095],.028,.012,'#1f1f1f'),
   seg([.06,.265,-.095],[-.06,.08,-.095],.028,.012,'#1f1f1f'),seg([-.06,.265,-.095],[.06,.08,-.095],.028,.012,'#1f1f1f'),
   ['b',[.16,.026,.012],'#1f1f1f',[0,.14,.141]],['b',[.04,.034,.02],'#c7ccd0',[0,.14,.148]],['t',[.024,.006,10],'#c7ccd0',[0,.2,-.106]],['b',[.012,.012,.012],'#ffcc00',[0,.235,.142]]]),
 harnA:()=>build('harnA',[seg([.075,.17,.148],[.12,.02,.15],.028,.012,'#1f1f1f'),seg([-.075,.17,.148],[-.12,.02,.15],.028,.012,'#1f1f1f'),seg([.06,.17,-.095],[.12,.02,-.1],.028,.012,'#1f1f1f'),seg([-.06,.17,-.095],[-.12,.02,-.1],.028,.012,'#1f1f1f'),
   ['b',[.36,.03,.012],'#1f1f1f',[0,.02,.155]],['b',[.3,.03,.012],'#1f1f1f',[0,.02,-.1]]]),
 legLoop:()=>build('legLoop',[['t',[.1,.013,12],'#1f1f1f',[0,-.06,0],[Math.PI/2,0,0]]]),
 // 걸지 않았을 때 등에 매달린 죔줄+훅
 lanyard:()=>build('lanyard',[seg([0,.2,-.11],[0,-.2,-.13],.022,.012,'#3a3a3a'),['b',[.04,.07,.02],'#c7ccd0',[0,-.23,-.13]]]),
 seatT:()=>build('seatT',[seg([-.085,.265,.135],[.095,-.005,.14],.04,.012,'#222'),seg([-.085,.265,.135],[-.085,.27,-.05],.04,.012,'#222')]),
 seatA:()=>build('seatA',[['b',[.37,.04,.012],'#222',[0,.06,.152]],['b',[.04,.05,.02],'#b0b6ba',[.1,.06,.16]]]),
 apronT:()=>build('apronT',[['b',[.19,.24,.012],'#fafafa',[0,.13,.136]],seg([.09,.25,.134],[.07,.27,-.09],.02,.01,'#eeeeee'),seg([-.09,.25,.134],[-.07,.27,-.09],.02,.01,'#eeeeee')]),
 apronA:()=>build('apronA',[['b',[.36,.2,.012],'#fafafa',[0,.1,.15]]]),
 apronH:()=>build('apronH',[['b',[.34,.42,.012],'#fafafa',[0,-.06,.12]],['b',[.4,.025,.012],'#e8e8e8',[0,.14,.122]]])};

// ================= 뼈에 붙이기 (기본 자세 기준 방향 보정) =================
function boneOf(p,n){let b=null;p.g.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o});return b}
function boneGroup(p,name){const K=p._ppe;if(K.bg[name])return K.bg[name];const b=boneOf(p,name);if(!b)return null;p.root.updateMatrixWorld(true);
 const g=new THREE.Group();g.name='ppe_'+name;b.add(g);let mesh=null;p.g.traverse(o=>{if(!mesh&&o.isSkinnedMesh&&o.skeleton&&o.skeleton.bones.includes(b))mesh=o});
 if(mesh){const i=mesh.skeleton.bones.indexOf(b);const m=new THREE.Matrix4().copy(p.root.matrixWorld).invert().multiply(mesh.matrixWorld).multiply(mesh.bindMatrixInverse).multiply(new THREE.Matrix4().copy(mesh.skeleton.boneInverses[i]).invert());
  const pp=new THREE.Vector3(),q=new THREE.Quaternion(),ss=new THREE.Vector3();m.decompose(pp,q,ss);g.quaternion.copy(q.invert());g.scale.setScalar(KS)}
 else{const qb=new THREE.Quaternion();b.getWorldQuaternion(qb);const qr=new THREE.Quaternion();p.root.getWorldQuaternion(qr);g.quaternion.copy(qb.invert().multiply(qr));g.scale.setScalar(KS)}
 return K.bg[name]=g}
function addMesh(p,bone,geo,mat,vis){const g=boneGroup(p,bone);if(!g)return null;const m=new THREE.Mesh(geo,mat);m.castShadow=false;m.receiveShadow=false;m.visible=!!vis;m.frustumCulled=false;g.add(m);return m}
function anchor(p,bone,x,y,z){const g=boneGroup(p,bone);const o=new THREE.Object3D();o.position.set(x,y,z);g.add(o);return o}
function hatMats(p){const a=[];p.g.traverse(o=>{if(o.isMesh){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.name==='Hat')a.push(m)})}});return a}
function hatColor(p){const m=hatMats(p)[0];return m?'#'+m.color.clone().convertLinearToSRGB().getHexString():'#f5f5f5'}

// ================= 보호구 세트 만들기 =================
function makeKit(p,kind){mats();if(p._ppe&&p._ppe.kind===kind)return p._ppe;if(p._ppe)removeKit(p);
 const kit=KINDS[kind]||{};const K=p._ppe={kind,kit,bg:{},m:{},a:{},worn:{},skip:{},clipped:false,day:-1,vio:0,lastChk:0,cool:0};
 const M=MAT;
 if(kit.strap){K.m.strapOn=addMesh(p,'Head',GEO.strapOn(),M.vc);K.m.strapOff=addMesh(p,'Head',GEO.strapOff(),M.vc)}
 if(kit.glasses){K.m.gf=addMesh(p,'Head',GEO.glassFrame(),M.vc);K.m.gl=addMesh(p,'Head',GEO.glassLens(),M.lens);if(K.m.gl)K.m.gl.renderOrder=3}
 if(kit.ear){K.m.ear=addMesh(p,'Head',GEO.ear(),M.vc);K.m.earUp=addMesh(p,'Head',GEO.earUp(),M.vc)}
 if(kit.gloves){K.m.gR=addMesh(p,'FistR',GEO.gloveR(),M.vc);K.m.gL=addMesh(p,'FistL',GEO.gloveL(),M.vc)}
 if(kit.nitrile){K.m.nR=addMesh(p,'FistR',GEO.nitR(),M.vc);K.m.nL=addMesh(p,'FistL',GEO.nitL(),M.vc)}
 if(kit.medmask)K.m.mm=addMesh(p,'Head',GEO.medmask(),M.vc);
 if(kit.stripes){K.m.sT=addMesh(p,'Torso',GEO.stripeT(),M.refl,1);K.m.sA=addMesh(p,'Abdomen',GEO.stripeA(),M.refl,1)}
 if(kit.harness){K.m.hT=addMesh(p,'Torso',GEO.harnT(),M.vc);K.m.hA=addMesh(p,'Abdomen',GEO.harnA(),M.vc);K.m.hLL=addMesh(p,'UpperLegL',GEO.legLoop(),M.vc);K.m.hLR=addMesh(p,'UpperLegR',GEO.legLoop(),M.vc);K.m.lan=addMesh(p,'Torso',GEO.lanyard(),M.vc);K.a.dring=anchor(p,'Torso',0,.2,-.11)}
 if(kit.seatbelt){K.m.sbT=addMesh(p,'Torso',GEO.seatT(),M.vc);K.m.sbA=addMesh(p,'Abdomen',GEO.seatA(),M.vc)}
 if(kit.cap)K.m.cap=addMesh(p,'Head',GEO.cap(),M.vc);
 if(kit.mask)K.m.mask=addMesh(p,'Head',shieldGeo(),shieldMat());if(K.m.mask){K.m.mask.renderOrder=4;const b=new THREE.Mesh(shieldBand(),bandMat());b.frustumCulled=false;K.m.mask.add(b)}// 투명 위생 입가리개(마우스 쉴드)
 if(kit.apron){K.m.apT=addMesh(p,'Torso',GEO.apronT(),M.vc);K.m.apA=addMesh(p,'Abdomen',GEO.apronA(),M.vc);K.m.apH=addMesh(p,'Hips',GEO.apronH(),M.vc)}
 if(kit.helmet){K.m.helm=addMesh(p,'Head',GEO.helmet(),M.vc);if(K.m.helm){K.m.helm.position.y=.09;K.m.helm.scale.setScalar(1.08)}}
 // 몸짓 목표점
 if(boneOf(p,'Head')){const A=K.a;A.hatR=anchor(p,'Head',-.2,.47,.06);A.hatL=anchor(p,'Head',.2,.47,.06);A.chinR=anchor(p,'Head',-.05,-.04,.2);A.chinL=anchor(p,'Head',.05,-.04,.2);
  A.eyeR=anchor(p,'Head',-.22,.23,.28);A.earR=anchor(p,'Head',-.32,.18,0);A.earL=anchor(p,'Head',.32,.18,0);
  A.wristR=anchor(p,'FistR',.03,.01,.05);A.wristL=anchor(p,'FistL',-.03,.01,.05);A.shR=anchor(p,'Torso',-.08,.27,.16);A.shL=anchor(p,'Torso',.08,.27,.16);A.chest=anchor(p,'Torso',0,.14,.22);A.back=anchor(p,'Torso',-.12,.3,-.02)}
 hookMix(p);return K}
function removeKit(p){const K=p._ppe;if(!K)return;Object.values(K.bg).forEach(g=>g.parent&&g.parent.remove(g));hatMats(p).forEach(m=>m.visible=true);p._ppe=null}

// 보이는 것 맞추기
function sync(p){const K=p._ppe;if(!K)return;const w=K.worn,k=K.kit,m=K.m;const v=(o,b)=>{if(o)o.visible=!!b};
 if(k.hat||k.noHat){const on=k.noHat?false:!!w.hat;hatMats(p).forEach(x=>{if(x.visible!==on){x.visible=on}})}
 v(m.strapOn,w.hat&&w.strap);v(m.strapOff,w.hat&&!w.strap);
 v(m.gf,w.glasses);v(m.gl,w.glasses);
 v(m.ear,w.hat&&w.ear);v(m.earUp,w.hat&&!w.ear);
 v(m.gR,w.gloves);v(m.gL,w.gloves);v(m.nR,w.nitrile);v(m.nL,w.nitrile);v(m.mm,w.medmask);
 ['hT','hA','hLL','hLR'].forEach(n=>v(m[n],w.harness));v(m.lan,w.harness&&!K.clipped);
 v(m.sbT,w.seatbelt);v(m.sbA,w.seatbelt);v(m.cap,w.cap);v(m.mask,w.mask);['apT','apA','apH'].forEach(n=>v(m[n],w.apron));v(m.helm,w.helmet);
 // minor.js 잔사고와 맞물림: 쓰고 있으면 w._glass / w._ear 가 채워져 있음
 if(k.glasses){if(w.glasses){if(p._glass&&p._glass!==m.gf&&p._glass.parent)p._glass.parent.remove(p._glass);p._glass=m.gf}else if(p._glass===m.gf)p._glass=null}
 if(k.ear){if(w.ear){if(p._ear&&p._ear!==m.ear&&p._ear.parent)p._ear.parent.remove(p._ear);p._ear=m.ear}else if(p._ear===m.ear)p._ear=null}}
function wearAll(p){const K=p._ppe;const k=K.kit;['hat','strap','glasses','ear','gloves','harness','seatbelt','cap','mask','apron','helmet','nitrile','medmask'].forEach(n=>K.worn[n]=!!k[n]);sync(p)}
function wearNone(p){const K=p._ppe;K.worn={};K.clipped=false;sync(p)}
function apply(p,kind){if(!S)boot();makeKit(p,kind);wearAll(p);p._ppe.static=true;return p}

// ================= 몸짓(손을 머리·턱·얼굴로) — 믹서 다음에 팔뼈를 돌림 =================
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c2=new THREE.Vector3(),_t=new THREE.Vector3(),_q=new THREE.Quaternion(),_P=new THREE.Quaternion(),_q0=new THREE.Quaternion(),_q1=new THREE.Quaternion(),_tmp=new THREE.Quaternion();
function rotToward(b,eff,tgt){b.getWorldPosition(_a);eff.getWorldPosition(_b);_b.sub(_a);_c2.copy(tgt).sub(_a);if(_b.lengthSq()<1e-8||_c2.lengthSq()<1e-8)return;_b.normalize();_c2.normalize();_q.setFromUnitVectors(_b,_c2);
 b.parent.getWorldQuaternion(_P);_tmp.copy(_P).invert().multiply(_q).multiply(_P);b.quaternion.premultiply(_tmp);b.updateMatrixWorld(true)}
function reach(p,side,tgt,k){if(k<=0.001)return;const K=p._ppe;const ch=K.arm||(K.arm={R:[boneOf(p,'UpperArmR'),boneOf(p,'LowerArmR'),boneOf(p,'FistR')],L:[boneOf(p,'UpperArmL'),boneOf(p,'LowerArmL'),boneOf(p,'FistL')]});
 const [up,lo,fi]=ch[side];if(!up||!lo||!fi)return;_q0.copy(up.quaternion);_q1.copy(lo.quaternion);
 for(let i=0;i<3;i++){rotToward(lo,fi,tgt);rotToward(up,fi,tgt)}
 _tmp.copy(up.quaternion);up.quaternion.copy(_q0).slerp(_tmp,k);_tmp.copy(lo.quaternion);lo.quaternion.copy(_q1).slerp(_tmp,k);up.updateMatrixWorld(true)}
const GEST={ // 각 몸짓: 시간 비율 u(0~1)에 따라 [오른손 목표, 왼손 목표]
 hat:(K,u)=>[K.a.hatR,K.a.hatL],
 put:(K,u)=>[K.hookW,null],// 오른손을 놓을 곳(K.hookW)으로 — 모자·안전모 내려놓기/집기
 chin:(K,u)=>[K.a.chinR,K.a.chinL],
 eyes:(K,u)=>[K.a.eyeR,null],
 ears:(K,u)=>[K.a.earR,K.a.earL],
 earsUp:(K,u)=>[K.a.hatR,K.a.hatL],
 gloves:(K,u)=>u<.5?[K.a.chest,K.a.wristR]:[K.a.wristL,K.a.chest],
 harness:(K,u)=>u<.55?[K.a.shR,K.a.shL]:[K.a.chest,K.a.chest],
 clip:(K,u)=>[u<.55?K.hookW:K.a.back,null],
 unclip:(K,u)=>[K.a.back,null],
 cheer:(K,u)=>[K.cheerW,null],
 point:(K,u)=>[K.cheerW,null]};
function hookMix(p){if(p._ppeHook)return;p._ppeHook=true;const u=p.mixer.update.bind(p.mixer);
 p.mixer.update=dt=>{const r=u(dt);try{post(p)}catch(e){}return r}}
function post(p){const K=p._ppe;if(!K)return;
 if(K.gest){const g=K.gest;const t=(S.G.simT-g.t0)/g.dur;if(t>=1||t<0){K.gest=null}else{p.root.updateMatrixWorld(true);const env=Math.min(1,t/.28,(1-t)/.22);const k=env*env*(3-2*env);const tg=GEST[g.n](K,t);
   for(const [i,side] of [[0,'R'],[1,'L']]){const o=tg[i];if(!o)continue;const v=o.isVector3?o:o.getWorldPosition(_t.clone());reach(p,side,v,k)}}}
 if(K.line&&HOOKS.updLine)HOOKS.updLine(p)}
const HOOKS={};
function* gest(p,n,dur){const K=p._ppe;K.gest={n,t0:S.G.simT,dur};yield* S.sleep(dur);K.gest=null}

// ================= 시작 =================
let booted=false;
function boot(){if(booted)return true;S=window.SIM;if(!S||!S.THREE)return false;THREE=S.THREE;booted=true;return true}
// THREE를 위 상수들이 쓰므로, SIM이 준비되면 다시 초기화
(function wait(){if(window.SIM&&window.SIM.THREE&&window.SIM.W&&window.SIM.W.length>=13&&window.SIM.gridP&&window.SIM.OFF&&window.SIM.OFF.length>=5){try{init()}catch(e){console.warn('PPE init',e)}}else setTimeout(wait,300)})();

function init(){boot();
const {V,G,W,OFF}=S;const PI=Math.PI;
const PH=()=>S.PH();
const rnd=Math.random;
const isSup=o=>o.role==='반장'||o.role==='안전관리자';
const ptype=w=>(S.personality&&S.personality(w))||'성실';
const PT=w=>(w._bh&&w._bh.P)||{careful:.8,lazy:.3};
const L=(t,c)=>S.log(t,c||'flow');
const posOf=w=>w.root.position;
const onMz=w=>posOf(w).y>2;

// ---------- 2층 반입구: 안전블록(자동 감김 구명줄) 두 개 ----------
const MZ=S.MZ;const SRL=[];
{const M=mats();
 [[.45],[-3.75]].forEach(([x],i)=>{const g=new THREE.Group();g.position.set(x,MZ+.17,2.95);S.scene.add(g);
  const post=new THREE.Mesh(new THREE.BoxGeometry(.12,2.45,.12),M.yel);post.position.set(0,1.22,0);post.castShadow=true;g.add(post);
  const base=new THREE.Mesh(new THREE.BoxGeometry(.3,.04,.3),M.steel);base.position.y=.02;g.add(base);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.09,.09,1.45),M.yel);arm.position.set(0,2.4,-.68);g.add(arm);
  const blk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.1,14),new THREE.MeshStandardMaterial({color:0xff7a00,roughness:.5}));blk.rotation.z=PI/2;blk.position.set(0,2.24,-1.35);g.add(blk);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.03,.008,5,10),M.steel);ring.position.set(0,2.35,-1.35);g.add(ring);
  const cab=new THREE.Mesh(GC.unitCyl||(GC.unitCyl=(()=>{const c=new THREE.CylinderGeometry(.014,.014,1,6);c.translate(0,.5,0);return c})()),M.cable);S.scene.add(cab);
  const hook=new THREE.Mesh(new THREE.BoxGeometry(.05,.08,.025),M.steel);S.scene.add(hook);
  const top=V(x,MZ+.17+2.18,2.95-1.35),hang=V(x,MZ+1.5,2.95-1.35);
  SRL.push({g,cab,hook,top,hang,stand:V(x,MZ+.2,1.22),by:null})});
 S.label&&S.label('안전블록 — 고리 걸고 반입구 작업',2.2,.3,'#ff7a00','#fff',-1.65,MZ+1.95,2.98,PI)/* 2026-12-10: 천장크레인 거더(높이 약 6.8m)에 가려 잘리던 것 → 낮춤 */}
function lineTo(L,to){const d=_b.copy(to).sub(L.top);const len=Math.max(.05,d.length());L.cab.position.copy(L.top);L.cab.quaternion.setFromUnitVectors(_a.set(0,1,0),d.normalize());L.cab.scale.set(1,len,1);L.hook.position.copy(to);L.hook.quaternion.copy(L.cab.quaternion)}
function lineIdle(L){if(L.wire){L.cab.visible=false;L.hook.visible=false;return}lineTo(L,L.hang)}
SRL.forEach(lineIdle);
HOOKS.updLine=p=>updLine(p);
function updLine(p){const K=p._ppe;const L=K.line;if(!L)return;p.root.updateMatrixWorld(true);const v=K.a.dring.getWorldPosition(_t.clone());if(L.wire){L.top.x=Math.max(L.wire.x0,Math.min(L.wire.x1,v.x));L.cab.visible=L.hook.visible=true;lineTo(L,v);L.hook.position.copy(L.top)}else lineTo(L,v)}
const ZONE={x0:-4.7,x1:1.5,z0:-.1,z1:9};
const inZone=w=>{const p=posOf(w);return p.y>2&&p.z>ZONE.z0&&p.z<ZONE.z1&&p.x>ZONE.x0&&p.x<ZONE.x1};
const outZone=w=>{const p=posOf(w);return p.y<2||p.z<ZONE.z0-.6||p.z>ZONE.z1+.6||p.x<ZONE.x0-.5||p.x>ZONE.x1+.4};

// ---------- 사물함(보호구 보관) ----------
const LOCK=[];for(let i=0;i<6;i++){const x=-29.4+i*.5;const fz=[12.25,10.6].find(z=>{const c=S.cell(x,z);return S.free(S.gridP,c[0],c[1])})||12.25;LOCK.push({x,z:fz,look:V(x,0,11.4)})}
const lockerOf=w=>LOCK[(W.indexOf(w)+(w.idx||0))%6];

// ---------- 사람들에게 보호구 세트 ----------
W.forEach(w=>{const kind=ROLE_KIND[w.role]||'general';makeKit(w,kind);w._ppe.managed=true;wearNone(w)});
// 지게차에 앉아 있는 운전원(따로 있는 모형): 안전모·턱끈 + 안전벨트
S.extras.forEach(o=>{if(o.role==='지게차 운전'&&o.fixed&&o.root.parent!==S.scene){apply(o,'driver')}});
OFF.forEach(o=>{if(o.role==='안전관리자')apply(o,'manager')});
(S.medics||[]).forEach(o=>{if(!o._ppe)apply(o,'medic')});
PPE.apply=(p,kind)=>{try{return apply(p,kind)}catch(e){console.warn('PPE',e);return p}};

// ---------- 성격에 따른 '안 하고 넘어가기' 확률 ----------
const SKIPF={strap:1,glasses:.75,ear:.65,gloves:.3,clip:.9};
function pSkip(w,item){const P=PT(w);let p=(1-P.careful)*.55+P.lazy*.15;if(ptype(w)==='베테랑'&&(item==='glasses'||item==='ear'))p+=.12;if(w._ppe.warned)p*=.35;return Math.min(.75,p*SKIPF[item])}
function rollSkips(w){const K=w._ppe;K.skip={};['strap','glasses','ear','gloves'].forEach(n=>{if(K.kit[n]&&rnd()<pSkip(w,n))K.skip[n]=true})}

// ---------- 출근: 사물함에서 착용 ----------
// ---------- 보호구 보관(facilities.js: FAC.ppe = {helmetHooks[], harnessRack[], supplyCab}, FAC.rest.helmetHooks[]) — 없으면 예전 방식 ----------
const FACP=()=>{const F=window.FAC,P=F&&(F.ppe||(F.locker&&F.locker.helmetHooks&&{helmetHooks:F.locker.helmetHooks}));return P&&P.helmetHooks&&P.helmetHooks.length?P:null};
const RESTH=()=>{const F=window.FAC,r=F&&F.rest&&F.rest.helmetHooks;return r&&r.length?r:null};
function hookInfo(h){if(!h)return null;const v=h.isVector3?h:(h.hook||h.hang||h.top||h.pos||h.p||h.position||h.at||h);if(!v||typeof v.x!=='number')return null;
 const f=typeof h.f==='number'?h.f:typeof h.face==='number'?h.face:null;const hy=v.y>.6&&v.y<2.5?v.y:1.55;const hook=V(v.x,hy,v.z);
 let st=h.stand||h.spot||h.front;st=st&&typeof st.x==='number'?V(st.x,0,st.z):(f!=null?V(v.x-Math.sin(f)*.55,0,v.z-Math.cos(f)*.55):S.freeV(V(v.x,0,v.z)));
 return{hook,stand:st,f}}
const HOOKM=new Map();const RESTUSE=new Map();
function hatMesh(w){let m=HOOKM.get(w);if(m)return m;m=new THREE.Group();const h=new THREE.Mesh(GEO.helmet(),new THREE.MeshStandardMaterial({color:hatColor(w),roughness:.55}));h.position.y=-.32;h.scale.setScalar(.95);m.add(h);
 try{const t=S.label(w.name,.3,.09,'#ffffff','#1b1f24',0,-.06,.27,0,m);if(t)t.renderOrder=2}catch(e){}S.scene.add(m);m.visible=false;HOOKM.set(w,m);return m}
function hangHat(w,hk,rest){const K=w._ppe;const m=hatMesh(w);m.position.copy(hk.hook);
 // 모자 뒤챙(걸이 점에서 0.30m)이 걸이판·벽에 묻히지 않게 서는 쪽으로 9cm 띄움(걸이 끝이 모자 안쪽에 들어감)
 if(hk.stand){const dx=hk.stand.x-hk.hook.x,dz=hk.stand.z-hk.hook.z,L=Math.hypot(dx,dz);if(L>.01){m.position.x+=dx/L*.09;m.position.z+=dz/L*.09}}
m.rotation.set(0,hk.f!=null?hk.f+Math.PI:0,0);m.visible=true;K.hatAt={hk,rest:!!rest}}
// 점심: 식당 가는 길에 출입동 복도 자기 이름표 걸이에 안전모(귀덮개)를 걸고 장갑은 주머니에 — 점심 끝나면 휴게 걸이와 같은 규칙(hatAt.rest)으로 다시 가져가 씀
function* lunchOff(w){const K=w._ppe;if(!K||!K.worn)return;if(K.worn.gloves){K.worn.gloves=false;sync(w)}if(!K.worn.hat)return;
 // 사무동 사람(안전관리자 등, W 밖)은 이름표 걸이가 없음 → 식당까지는 쓰고 가서 식판 받기 직전(trayReady)에 벗어 손에 듦, 식판 반납 뒤 offHatTick이 손→머리로 다시 씀
 // (2026-12-10 광수 '안전관리자가 안전모를 손에 들고 다님': 예전엔 12:00 사무실에서 벗어 들고 나가, 다시 씌우는 순서가 W(작업자)에만 있어 퇴근까지 손에 들고 다녔음)
 if(W.indexOf(w)<0)return;
 const hk=myHook(w);
 if(hk){K.busy='lunch';try{yield* toSpot(w,hk,.6);if(K.worn.ear)yield* gest(w,'earsUp',.4);yield* gest(w,'hat',.7);K.worn.hat=false;K.worn.ear=false;K.worn.strap=false;sync(w);hangHat(w,hk,true)}finally{K.busy=null;if(!K.hatAt&&!K.worn.hat){K.worn.hat=true;sync(w)}}return}
 // 이름표 걸이가 없으면 가장 가까운 걸이(휴게실 등)에 — 안전모를 식당 식탁에 올려두지 않음
 yield* hangNearest(w)}
// 가장 가까운 빈 안전모 걸이(출입동 복도·휴게실)에 걸기, 걸이가 하나도 없을 때만 손에 듦
function* hangNearest(w){const K=w._ppe;if(!K.worn.hat)return;if(W.indexOf(w)<0){if(K.worn.ear)yield* gest(w,'earsUp',.4);yield* gest(w,'hat',.7);K.worn.hat=false;K.worn.ear=false;K.worn.strap=false;sync(w);holdHelm(w);return}const cand=[];const P=FACP();if(P)P.helmetHooks.forEach(h=>cand.push(h));const R=RESTH();if(R)R.forEach(h=>cand.push(h));
 let best=null,bd=1e9;const used=new Set([...HOOKM.entries()].filter(([o,m])=>m.visible&&o!==w).map(([o,m])=>m.position.x.toFixed(1)+','+m.position.z.toFixed(1)));
 for(const h of cand){const hi=hookInfo(h);if(!hi)continue;if(used.has((hi.hook.x).toFixed(1)+','+(hi.hook.z).toFixed(1)))continue;const d=hi.stand.distanceTo(posOf(w));if(d<bd){bd=d;best=hi}}
 if(!best){if(K.worn.ear)yield* gest(w,'earsUp',.4);yield* gest(w,'hat',.7);K.worn.hat=false;K.worn.ear=false;K.worn.strap=false;sync(w);holdHelm(w);return}
 K.busy='lunch';try{yield* toSpot(w,best,.6);if(K.worn.ear)yield* gest(w,'earsUp',.4);yield* gest(w,'hat',.7);K.worn.hat=false;K.worn.ear=false;K.worn.strap=false;sync(w);hangHat(w,best,true)}finally{K.busy=null;if(!K.hatAt&&!K.worn.hat){K.worn.hat=true;sync(w)}}}
// 식판 들기 직전 마지막 확인: 걸이 일이 끝나기를 잠깐 기다린 뒤에도 안전모가 머리에 있으면(걸이 동작이 끊겼거나 다시 썼거나) 벗어서 손에 듦 — 식판은 안전모 벗고만 받음
function* trayReady(w){const K=w._ppe;if(!K||!K.worn)return;let a=0;while(K.busy&&a<6){a+=S.G.dt;yield}if(K.worn.gloves){K.worn.gloves=false;sync(w)}if(!K.worn.hat)return;
 // 걸이 일이 끊겨 아직 쓰고 있으면: 가까운 걸이에 걸고 와서 식판 받음(식탁에 안전모 올리지 않음)
 const back=posOf(w).clone();yield* hangNearest(w);if(!K.worn.hat&&back.distanceTo(posOf(w))>.5){yield* S.walk(w,back);S.play(w,'Idle')}if(K.worn.hat){if(K.worn.ear)yield* gest(w,'earsUp',.4);yield* gest(w,'hat',.7);K.worn.hat=false;K.worn.ear=false;K.worn.strap=false;sync(w);if(!K.hatAt)holdHelm(w)}}
function carryHelm(w){const K=w._ppe;if(K.carryM)return K.carryM;const g=new THREE.Group();const h=new THREE.Mesh(GEO.helmet(),new THREE.MeshStandardMaterial({color:hatColor(w),roughness:.55}));h.position.y=-.32;h.scale.setScalar(.95);g.add(h);K.carryM=g;return g}
function holdHelm(w){const g=carryHelm(w);const bg=boneGroup(w,'FistL');if(!bg)return;bg.add(g);g.position.set(.02,-.12,.06);g.rotation.set(.3,0,1.2);g.visible=true}
function lunchOn(w){const K=w._ppe;if(!K||!K.carryM)return;if(K.kit.gloves)K.worn.gloves=true;sync(w)/* 2026-12-10 C_patch8: 점심 끝에 손에 든 안전모를 바로 머리에 씌우던 것 → 손에 든 채로 두고, pickHatSeq가 손→머리 몸짓 뒤에 씀 */}
function takeHat(w){const K=w._ppe;const m=HOOKM.get(w);if(m)m.visible=false;if(K.hatAt&&K.hatAt.rest)RESTUSE.forEach((v,k)=>{if(v===w)RESTUSE.delete(k)});K.hatAt=null}
function myHook(w){const P=FACP();if(!P)return null;const H=P.helmetHooks,n=H.length,k=W.indexOf(w);
 // 걸이 간격이 안전모보다 좁으면 한 칸 걸러 씀(두 줄이면 위·아래 엇갈리게)
 let i=k;if(n>=26){const half=n/2|0;i=k<half/2?k*2:half+((k-(half/2|0))*2+1)%half}i=Math.max(0,i)%n;return hookInfo(H[i])}
function rackSpot(w){const P=FACP();const r=P&&P.harnessRack;if(!r)return null;const a=Array.isArray(r)?r:[r];if(!a.length)return null;const hs=W.filter(o=>o._ppe&&o._ppe.kit.harness);return hookInfo(a[Math.max(0,hs.indexOf(w))%a.length])}
function cabSpot(){const P=FACP();const c=P&&P.supplyCab;return c?hookInfo(Array.isArray(c)?c[0]:c):null}
// 처음·매일 아침: 아직 안 쓴 안전모는 자기 이름표 걸이에 걸려 있음
function hangAllHome(){if(!FACP())return;W.forEach(w=>{const K=w._ppe;if(K&&K.managed&&!K.worn.hat&&!w.dead&&!K.hatAt&&!K.busy&&!K.donned){const hk=myHook(w);if(hk)hangHat(w,hk)}})}
function* toSpot(w,hk,dur,gn){yield* S.walk(w,hk.stand.clone());S.lookAtP(w,hk.hook);S.play(w,'Idle');const K=w._ppe;K.hookW=hk.hook;yield* gest(w,gn||'clip',dur||1.0)}

function* donSeq(w,inPlace){const K=w._ppe;K.busy='don';const back=(PH()==='출근'||PH()==='TBM')&&posOf(w).distanceTo(S.tbmP)<4.2?posOf(w).clone():null;
 try{rollSkips(w);if(!inPlace){const lk=lockerOf(w);const spot=S.claimSlot('locker',w,V(lk.x,0,lk.z),1.4);yield* S.walk(w,spot);S.lookAtP(w,lk.look);S.play(w,'Idle');yield* S.sleep(.35);
  S.replay(w,'PickUp');yield* S.sleep(1.0);S.play(w,'Idle',.3);yield* S.sleep(.3)}else{S.play(w,'Idle');yield* S.sleep(.4)}
  const hk=myHook(w);
  if(hk){// 출입동 복도: 자기 이름표 걸이에서 안전모를 내려 씀
   yield* toSpot(w,hk,.9);takeHat(w);yield* gest(w,'hat',.9);K.worn.hat=true;sync(w);
   if(K.kit.harness){const r=rackSpot(w);if(r){yield* toSpot(w,r,.8)}yield* gest(w,'harness',1.6);K.worn.harness=true;sync(w)}
   const cab=cabSpot();if(cab&&(rnd()<.18||K.needNew)){yield* S.walk(w,cab.stand.clone());S.lookAtP(w,cab.hook);S.replay(w,'PickUp');yield* S.sleep(1.0);S.play(w,'Idle');
    const it=K.kit.ear&&rnd()<.3?'귀덮개 패드':K.kit.glasses&&rnd()<.5?'보안경':'코팅장갑';L(`${w.name} — 보호구 지급함에서 새 ${it} 꺼냄 (지급대장에 서명, 재고 1개 줄어듦)`,'flow');K.needNew=false}
  }else{
  if(K.kit.harness){yield* gest(w,'harness',1.6);K.worn.harness=true;sync(w)}
  yield* gest(w,'hat',.9);K.worn.hat=true;sync(w);}
  if(K.kit.strap&&!K.skip.strap){yield* gest(w,'chin',1.0);K.worn.strap=true;sync(w)}
  if(K.kit.glasses&&!K.skip.glasses){yield* gest(w,'eyes',.7);K.worn.glasses=true;sync(w)}
  if(K.kit.ear&&!K.skip.ear){yield* gest(w,'ears',.75);K.worn.ear=true;sync(w)}
  if(K.kit.gloves&&!K.skip.gloves){yield* gest(w,'gloves',1.1);K.worn.gloves=true;sync(w)}
  K.donned=true;S.releaseSlot(w,'locker');
  const sk=Object.keys(K.skip);if(sk.length)L(`${w.name}(${ptype(w)}) — 보호구 대충 착용: ${sk.map(n=>ITEM_KO[n]+(n==='strap'?' 안 맴':' 안 씀')).join(', ')}`,'minor');
  if(back){yield* S.walk(w,back);S.lookAtP(w,S.tbmP);S.play(w,'Idle')}
 }finally{K.busy=null;K.donned=true;if(!K.worn.hat){takeHat(w);K.worn.hat=true;if(K.kit.harness)K.worn.harness=true;sync(w)}w.replan=true}}
// ---------- 퇴근: 사물함에 벗어 둠 ----------
function* doffSeq(w,inPlace){const K=w._ppe;K.busy='doff';
 try{if(K.clipped)yield* unclipSeq(w,true);if(!inPlace){const lk=lockerOf(w);const spot=S.claimSlot('locker',w,V(lk.x,0,lk.z),1.4);yield* S.walk(w,spot);S.lookAtP(w,lk.look)}S.play(w,'Idle');yield* S.sleep(.3);
  if(K.worn.gloves){yield* gest(w,'gloves',.9);K.worn.gloves=false;sync(w)}
  if(K.worn.ear||K.kit.ear){yield* gest(w,'ears',.6);K.worn.ear=false;sync(w)}
  if(K.worn.glasses){yield* gest(w,'eyes',.6);K.worn.glasses=false;sync(w)}
  if(K.worn.strap){yield* gest(w,'chin',.8);K.worn.strap=false;sync(w)}
  let hk=myHook(w);if(hk&&(G.t>16*60+22||hk.stand.distanceTo(posOf(w))>30||posOf(w).y>2))hk=null;   // 멀거나 늦으면 그 자리에서 벗고, 안전모는 나가는 길에 걸이에 걸어 둠(사라질 때 걸이에 나타남)
  if(hk){yield* S.walk(w,hk.stand.clone());S.lookAtP(w,hk.hook);S.play(w,'Idle')}
  yield* gest(w,'hat',.8);K.worn.hat=false;sync(w);
  if(hk){K.hookW=hk.hook;yield* gest(w,'clip',.8);hangHat(w,hk)}
  if(K.worn.harness){const r=hk&&rackSpot(w);yield* gest(w,'harness',1.2);if(r){yield* toSpot(w,r,.8)}K.worn.harness=false;sync(w)}
  if(!inPlace){S.replay(w,'PickUp');yield* S.sleep(.9);S.play(w,'Idle');S.releaseSlot(w,'locker')}}
 finally{K.busy=null;K.doffed=true;w.replan=true}}

// ---------- 2층 반입구: 고리 걸기·풀기 ----------
function freeLine(w){let best=null,bd=1e9;SRL.forEach(L=>{if(L.by&&L.by!==w)return;const d=L.stand.distanceTo(posOf(w));if(d<bd){bd=d;best=L}});return best}
function* clipSeq(w,why){const K=w._ppe;const L=freeLine(w);if(!L)return;K.busy='clip';L.by=w;
 try{if(L.wire){const x=Math.max(L.wire.x0+.2,Math.min(L.wire.x1-.2,posOf(w).x));L.stand=V(x,MZ+.2,L.top.z-.3);L.top.x=x;L.hang=V(x,L.top.y,L.top.z)}
  yield* S.walk(w,L.stand.clone());S.lookAtP(w,V(L.stand.x,0,L.stand.z+3));S.play(w,'Idle');K.hookW=L.hang;
  yield* gest(w,'clip',1.4);K.clipped=true;K.line=L;sync(w);if(why)L_(w,why)}
 finally{K.busy=null;if(!K.clipped)L.by=null;w.replan=true}}
function L_(w,t){L(t,'flow')}
function* unclipSeq(w,quiet){const K=w._ppe;K.busy='unclip';try{S.play(w,'Idle');yield* gest(w,'unclip',.7)}finally{dropLine(w);K.busy=null;w.replan=true}}
function dropLine(w){const K=w._ppe;if(K.line){lineIdle(K.line);K.line.by=null;K.line=null}K.clipped=false;sync(w)}

// ---------- 안전모가 벗겨져 떨어짐(턱끈 미체결) ----------
const LOOSE=[];
function hatFall(w,why){const K=w._ppe;if(!K.worn.hat)return;const hb=K.bg.Head;if(!hb)return;w.root.updateMatrixWorld(true);
 const m=new THREE.Mesh(GEO.helmet(),new THREE.MeshStandardMaterial({color:hatColor(w),roughness:.55}));const hp=new THREE.Vector3(),hq=new THREE.Quaternion(),hs=new THREE.Vector3();hb.matrixWorld.decompose(hp,hq,hs);
 m.position.copy(hp);m.quaternion.copy(hq);m.scale.copy(hs);S.scene.add(m);m.castShadow=true;
 const f=V(Math.sin(w.root.rotation.y),0,Math.cos(w.root.rotation.y));const side=V(-f.z,0,f.x).multiplyScalar(rnd()<.5?-1:1);
 const floor=(posOf(w).y>2?MZ+.17:.15)-.3*hs.y;LOOSE.push({m,w,v:side.multiplyScalar(1.2).addScaledVector(f,-.6).setY(2.2),floor,spin:V(rnd()*6-3,rnd()*4-2,rnd()*6-3),rest:false});
 K.worn.hat=false;K.worn.ear=false;K.lost=m;sync(w);L(`[아차사고] ${w.role} ${w.name} — ${why||'턱끈을 안 매서 부딪히는 순간 안전모가 벗겨져 바닥에 떨어짐'}`,'minor')}
function stepLoose(dt){for(const h of LOOSE){if(h.rest)continue;h.v.y-=9.8*dt;h.m.position.addScaledVector(h.v,dt);h.m.rotation.x+=h.spin.x*dt;h.m.rotation.z+=h.spin.z*dt;
  if(h.m.position.y<=h.floor){h.m.position.y=h.floor;if(Math.abs(h.v.y)>1.2){h.v.y*=-.3;h.v.x*=.5;h.v.z*=.5}else{h.rest=true;h.m.rotation.set(0,h.m.rotation.y,0);h.m.position.y=h.floor+.3*h.m.scale.y-.02}}}}
function killLoose(w){for(let i=LOOSE.length-1;i>=0;i--){if(LOOSE[i].w===w){S.scene.remove(LOOSE[i].m);LOOSE.splice(i,1)}}if(w._ppe)w._ppe.lost=null}
function* pickHatSeq(w){const K=w._ppe;const h=LOOSE.find(x=>x.w===w);K.busy='hat';
 try{if(h){const tp=h.m.position.clone();const tg=tp.y>2?V(tp.x,MZ+.2,tp.z):S.freeV(V(tp.x,0,tp.z));yield* S.walk(w,tg);S.lookAtP(w,tp);S.replay(w,'PickUp');yield* S.sleep(.8);killLoose(w)}
  else if(K.carryM){S.play(w,'Idle');yield* S.sleep(.3);if(K.carryM.parent)K.carryM.parent.remove(K.carryM);K.carryM=null}/* 손에 든 안전모 → 손→머리 몸짓(아래 gest) */
  else if(K.hatAt&&K.hatAt.hk){yield* toSpot(w,K.hatAt.hk,.8);takeHat(w)}/* 걸이에 건 안전모: 걸이까지 걸어가서 집음(전엔 그 자리에서 몸짓만 하고 머리에 생김 — 13시 '한꺼번에 생김') */
  S.play(w,'Idle');yield* gest(w,'hat',.8);K.worn.hat=true;K.worn.ear=false;sync(w);yield* gest(w,'chin',1.0);K.worn.strap=true;K.skip.strap=false;sync(w);
  if(K.kit.ear){yield* gest(w,'ears',.6);K.worn.ear=true;sync(w)}
  L(`${w.name} — 안전모 다시 쓰고 턱끈 '딸깍' 체결`,'flow')}
 finally{K.busy=null;K.lost=null;w.replan=true}}

// ---------- 일하다 슬쩍 벗기(답답·더움) ----------
function* slackSeq(w,item){const K=w._ppe;K.busy='slack';try{S.play(w,'Idle');
  if(item==='ear'){yield* gest(w,'earsUp',.7);K.worn.ear=false;sync(w);L(`${w.name}(${ptype(w)}) — 덥고 답답하다며 귀덮개를 안전모 위로 젖혀 둠`,'minor')}
  if(item==='glasses'){yield* gest(w,'eyes',.6);K.worn.glasses=false;sync(w);L(`${w.name}(${ptype(w)}) — 김 서린다며 보안경 벗어 주머니에 넣음`,'minor')}
  if(item==='strap'){yield* gest(w,'chin',.8);K.worn.strap=false;sync(w);L(`${w.name}(${ptype(w)}) — 턱이 갑갑하다며 턱끈 풀어 둠`,'minor')}
  if(item==='gloves'){yield* gest(w,'gloves',.8);K.worn.gloves=false;sync(w);L(`${w.name}(${ptype(w)}) — 작은 부품 집기 불편하다며 장갑 벗음`,'minor')}}
 finally{K.busy=null;w.replan=true}}

// ---------- 위반 목록 ----------
function violations(w){const K=w._ppe;if(!K||!K.managed||!K.donned||K.busy)return[];const out=[];
 if(!K.worn.hat){return out}
 if(K.kit.strap&&!K.worn.strap)out.push('strap');if(K.kit.glasses&&!K.worn.glasses)out.push('glasses');if(K.kit.ear&&!K.worn.ear)out.push('ear');if(K.kit.gloves&&!K.worn.gloves)out.push('gloves');
 if(K.kit.harness&&inZone(w)&&!K.clipped)out.push('clip');return out}
const FIXG={strap:['chin',1.0],glasses:['eyes',.7],ear:['ears',.7],gloves:['gloves',1.0]};
function* fixSeq(w,items,sup,st){const K=w._ppe;K.busy='fix';
 try{let t=0;while(st&&!st.arr&&t<14){t+=S.G.dt;yield}if(sup)S.lookAtP(w,posOf(sup));S.play(w,'Idle');yield* S.sleep(1.4);
  for(const n of items){if(n==='clip')continue;const [g,d]=FIXG[n];yield* gest(w,g,d);K.worn[n]=true;K.skip[n]=false;sync(w)}
  if(st)st.done=true}
 finally{K.busy=null;w.replan=true}
 if(items.includes('clip')&&!K.clipped&&inZone(w)){K.skipClip=false;yield* clipSeq(w,`${w.name} — 안전블록 고리를 등 D링에 걸고 '딸깍' 확인`)}}
function scold(sup,w,items){const K=w._ppe;K.vio++;K.cool=G.simT+45;sup._ppeCool=G.simT+18;K.warned=true;
 const what=items.map(n=>ITEM_KO[n]).join('·');const fromBelow=items.includes('clip')&&Math.abs(posOf(sup).y-posOf(w).y)>1.5;
 const lines={strap:'턱끈 매요, 부딪히면 모자 날아가요',glasses:'보안경 써요, 쇳가루 튀어요',ear:'귀덮개 내려요, 귀 상해요',gloves:'장갑 껴요, 철판에 베여요',clip:'고리 걸어! 거기 떨어지면 끝이에요'};
 L(`${sup.role} ${sup.name} — ${fromBelow?'아래에서 큰 소리로 ':''}"${w.name} 씨, ${lines[items[0]]}" (${what} 지적 · 오늘 ${K.vio}회)`,'flow');
 if(K.vio===3){const sm=OFF.find(o=>o.role==='안전관리자'&&o.root.visible);L(`${sm?'안전관리자 '+sm.name:'안전관리자'} — ${w.name} 보호구 위반 오늘 3회, 작업 끝나고 1:1 안전교육`,'minor')}
 const st={arr:fromBelow,done:false};
 if(!fromBelow&&!sup.override){const sp=posOf(w);let tg;if(sp.y>2){tg=V(sp.x+(sp.x<-1?1.1:-1.1),MZ+.2,Math.max(-4.5,Math.min(1.8,sp.z)))}else{const d=posOf(sup).clone().sub(sp).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize().multiplyScalar(1.15);tg=S.freeV(V(sp.x+d.x,0,sp.z+d.z))}
  sup.override=(function*(){try{yield* S.walk(sup,tg);S.lookAtP(sup,posOf(w));S.play(sup,'Idle');st.arr=true;let t=0;while(!st.done&&t<8){t+=S.G.dt;yield}yield* S.sleep(.6)}finally{st.arr=true;sup.replan=true}})()}
 else if(fromBelow){sup.override=(function*(){S.lookAtP(sup,posOf(w));S.play(sup,'Idle');yield* S.sleep(2.5);sup.replan=true})()}
 run(w,fixSeq(w,items,sup,st))}

// ---------- 큰 사고와 맞물림 ----------
PPE.veto=(T,w,force)=>{const K=w&&w._ppe;if(!K||force)return false;
 if(T.k==='추락'&&K.clipped&&!w.override){K.busy='nm';K.gen=w.override=(function*(){try{const e=V(posOf(w).x,MZ+.2,2.6);yield* S.walk(w,e);S.lookAtP(w,V(e.x,MZ,5));S.replay(w,'PickUp');yield* S.sleep(.6);S.replay(w,'RecieveHit');yield* S.sleep(.9);S.play(w,'Idle');
   L(`[아차사고] 2층 ${w.name} — 반입구 끝에서 짐 잡다 발이 미끄러졌지만 안전블록이 '척' 잠겨 잡아 줌 — 고리 걸어 둔 덕분에 무사`,'minor');yield* S.sleep(1.2)}finally{K.busy=null;w.replan=true}})();return true}
 return false};
PPE.onAcc=ev=>{const w=ev.w,K=w&&w._ppe;if(!K)return;const T=ev.T;
 if(T.k==='추락'&&K.clipped){dropLine(w);setTimeout(()=>L(`${w.name} — 크레인 짐 잡으려고 안전대 고리를 잠깐 풀었던 것으로 확인`,'bad'),2500)}
 const headRisk=T.k==='맞음'||T.k==='추락';if(!headRisk)return;
 const prot=K.worn.hat&&K.worn.strap;
 if(prot&&ev.death&&T.dinj[1]==='Head'&&rnd()<.5){ev.death=false;const h=T.inj.find(x=>x[1]==='Head')||T.inj[0];ev.inj={part:h[0],bone:h[1],kind:h[2],cut:!!h[3]};K.saved=true}
 else if(!prot&&!ev.death&&rnd()<.35){ev.death=true;const d=T.dinj;ev.inj={part:d[0],bone:d[1],kind:d[2],cut:!!d[3]};K.noStrapAcc=true}};

// ---------- 잔사고(minor.js)와 맞물림 ----------
const MI=S.MINOR;const wrapCond=(k,f)=>{const mi=MI.find(x=>x.k===k);if(!mi)return;const c=mi.cond;mi.cond=(w,s)=>(!c||c(w,s))&&f(w)};
const wrapRun=(k,after)=>{const mi=MI.find(x=>x.k===k);if(!mi)return;const r=mi.run;mi.run=function*(w,s){yield* r(w,s);after(w)}};
const wornOf=(w,n)=>w._ppe&&w._ppe.worn[n];
['eye_dust','air_eye'].forEach(k=>wrapCond(k,w=>!wornOf(w,'glasses')||rnd()<.25));
['press_cut','part_cut','scrap_cut','tape_cut','wrap_cut','splinter'].forEach(k=>wrapCond(k,w=>!wornOf(w,'gloves')||rnd()<.4));
wrapCond('no_glove',w=>!(w._ppe&&w._ppe.kit.gloves)||!wornOf(w,'gloves'));
wrapRun('no_glove',w=>{if(w._ppe&&w._ppe.kit.gloves){w._ppe.worn.gloves=true;w._ppe.needNew=true;sync(w)}});
wrapRun('no_glasses',w=>{if(w._ppe&&w._ppe.kit.glasses){w._ppe.worn.glasses=true;sync(w)}});
wrapRun('noise_ear',w=>{if(w._ppe&&w._ppe.kit.ear&&w._ppe.worn.hat){w._ppe.worn.ear=true;sync(w)}});
wrapRun('eye_dust',w=>{if(w._ppe&&w._ppe.kit.glasses){w._ppe.worn.glasses=true;sync(w)}});
// 보안경 없이 일하다 눈 다침 → 세안 → 안과
const EYE=V(-31.5,0,12.8),EYE_W=V(-33,0,12.8);
MI.push({k:'ppe_eye',name:'보안경 미착용 — 쇳조각이 눈에 튐',roles:['프레스','조립'],w:5,cond:w=>!!(w._ppe&&w._ppe.kit.glasses&&w._ppe.donned&&!w._ppe.worn.glasses&&!w._ppe.busy&&posOf(w).y<2),
 run:function*(w){const K=w._ppe;const home={p:posOf(w).clone(),r:w.root.rotation.y};const mk=S.minorMark(w,'Head');
  try{S.replay(w,'RecieveHit');yield* S.sleep(.8);L(`[잔사고] ${w.role} ${w.name} — 보안경 없이 작업하다 튄 쇳조각이 오른쪽 눈에 들어감`,'minor');
   yield* S.walk(w,EYE.clone());S.lookAtP(w,EYE_W);for(let i=0;i<3;i++){S.replay(w,'PickUp');yield* S.sleep(1.1)}S.play(w,'Idle');L(`${w.name} — 세안기로 15분 넘게 눈 씻음 (비비지 않음)`,'minor');
   if(rnd()<.45){mk.bandage();const sm=OFF.find(o=>o.role==='안전관리자'&&o.root.visible)||W.find(o=>o.role==='반장'&&o.root.visible);L(`${sm?sm.role:'반장'} — 이물감 계속됨, 근처 안과로 보냄(동료 동행) · 오늘 조퇴`,'minor');
    yield* S.walk(w,S.freeV(V(1.5,0,25)));w.root.visible=false;mk.remove();w.absent=Math.max(w.absent||0,1);K.donned=false;wearNone(w);return}
   mk.bandage();yield* gest(w,'eyes',.7);K.worn.glasses=true;K.skip.glasses=false;sync(w);L(`${w.name} — 다행히 괜찮음, 보안경 꼭 쓰고 복귀`,'minor');mk.remove();
   yield* S.walk(w,home.p.y<2?home.p.clone().setY(0):home.p.clone());w.root.rotation.y=home.r;S.play(w,'Idle')}
  finally{if(w.root.visible)mk.remove()}}});

function run(w,gen){w._ppe.gen=gen;w.override=gen}
// ---------- 작업자(W) 밖 사람의 손에 든 안전모 → 다시 쓰기(공통 틀) ----------
// 안전관리자·보전팀·구급대원처럼 W 밖에서 안전모를 쓰는 사람은 pickHatSeq(작업자 전용)가 안 돌아서, 점심·교육·보건실 등으로
// 벗어 손에 든 안전모(K.carryM)를 계속 들고 다녔음(2026-12-10 광수 '안전관리자가 안전모를 손에 들고 다님').
// → 식사 중(식판 받기~반납)·쓰러짐·사고 당사자·다른 벗기/쓰기 순서(headOff/On) 중이 아니면 손→머리 몸짓(0.8초, 중간에 머리로) → 턱끈 몸짓.
//   새 사람(W 밖)도 p._ppe(kit.hat)만 있으면 이 틀을 그대로 탐. 반대로 일부러 들고 있어야 하면 p._hatHold=true.
const HAT_SW=.4,HAT_D=.8,CHIN_D=.8;
function offHatTick(){const now=G.simT;
 for(const o of S.extras){const K=o._ppe;if(!K||!K.kit||!K.kit.hat||W.indexOf(o)>=0)continue;
  const st=K._rw;
  if(!st){if(K.worn.hat||!K.carryM||K.busy||(o._head&&o._head.at))continue;
   const lu=o._lunchSt&&o._lunchSt!=='free';const busy=!o.root.visible||o.dead||o.state==='down'||o.cur==='Death'||lu||o._eduHat||o._hatHold||(G.ev&&G.ev.w===o);
   if(busy)continue;K._rw={t0:now,ph:'hat'};K.gest={n:'hat',t0:now,dur:HAT_D};continue}
  if(!o.root.visible||o.dead){K._rw=null;continue}
  const t=now-st.t0;
  if(st.ph==='hat'){if(t>=HAT_SW&&K.carryM){if(K.carryM.parent)K.carryM.parent.remove(K.carryM);K.carryM=null;K.worn.hat=true;sync(o)}
   if(t>=HAT_D){if(!K.worn.hat){K._rw=null;continue}if(K.kit.strap&&!K.worn.strap){K._rw={t0:now,ph:'chin'};K.gest={n:'chin',t0:now,dur:CHIN_D}}else K._rw=null}}
  else if(st.ph==='chin'&&t>=CHIN_D){K.worn.strap=true;sync(o);K._rw=null}}}
// 식당 직원(life.js): 위생모·마스크 + 짧은 위생 점검 기록 / 사무동: 짧은 아침 회의 기록
let xT=0;const xLog={};
function extraTick(){xT+=G.dt;if(xT<1)return;xT=0;
 S.extras.forEach(o=>{if((o.role==='조리원'||o.role==='영양사')&&!o._ppe){try{makeKit(o,'kitchen');const K=o._ppe;K.static=true;K.worn=o._sp?{}:{cap:1,mask:1};/* 사복(life.js staffPlain)일 땐 안 씀 */K.kit=Object.assign({},K.kit,{noHat:1});sync(o)}catch(e){}}});
 const st=S.extras.filter(o=>(o.role==='조리원'||o.role==='영양사')&&o.root.visible&&!o.dead);
 if(st.some(o=>o.role==='영양사')&&st.length>=2&&xLog.k!==G.day){xLog.k=G.day;L(`식당팀 위생 점검(영양사 주관) — 위생모·마스크·앞치마, 손 씻기, 손 상처·설사·발열 확인 (인원 ${st.length}명) 이상 없음`,'flow')}
 const of=OFF.filter(o=>o.root.visible&&o.role!=='안전관리자');
 if(G.t>=8*60+30&&G.t<9*60&&of.length>=3&&xLog.o!==G.day){xLog.o=G.day;L(`사무동 아침 회의 — 생산계획·품질 불량·안전 이슈 공유 (인원 ${of.length}명, 안전관리자는 현장 순회 중)`,'flow')}}

// ================= 팀별 TBM (06:50 국민체조 끝나면 각자 작업장에서) =================
const TEAMS=[
 {name:'프레스팀',roles:['프레스','운반'],lead:'반장',C:V(-14.6,0,13.4),d:V(1,0,0),/* 가드레일(메인 통로) 남쪽 */
  work:'프레스 1~3호기 시트 브래킷(SB-2207) 블랭킹·성형 — 1호기 LH·3호기 RH, 오전 중 2호기 LH↔RH 금형 교체',haz:'금형 사이 손 끼임 — 광전자식 방호장치 작동 확인 후 시작, 금형 교체 때는 전원 차단·잠금(LOTO)·안전블록 설치; 소음 — 귀덮개',hl:'광전자 센서 손 넣어 정지 시험'},
 {name:'조립팀',roles:['조립'],C:V(-4.2,0,14.4),d:V(1,0,0),/* 가드레일 남쪽(보행교 A 계단 서쪽) */
  work:'시트 브래킷 조립 — 1라인 ① 보강판, ②-a 리벳, ②-b 볼트, ③ 검사·포장 / 2라인 ①②③ + 로봇 팔레타이저 2호기',haz:'컨베이어 롤러 말림 — 장갑 낀 손 롤러 쪽 금지, 비상정지 끈 위치 확인; 에어건 먼지 — 보안경; 반복 작업 손목 — 2시간마다 스트레칭',hl:'비상정지 끈 당겨 보기'},
 {name:'2층 작업발판팀',roles:['2층 작업발판'],C:V(-12.6,0,17.6),d:V(-1,0,0),
  work:'2층 보강판 소조립(너트 압입), 크레인으로 올라오는 부자재 받기',haz:'자재 반입구 추락 — 안전블록 고리 걸고 접근, 크레인 짐 아래 출입 금지, 신호는 한 사람만; 공구 낙하 — 발끝막이판 확인',hl:'안전대 죔줄·훅 잠금 확인'},
 {name:'설비보전팀',ext:true,roles:['보전반장','보전기사'],lead:'보전반장',C:V(30.5,0,18.4),d:V(0,0,-1),/* 설비보전실 안(maintenance.js) */
  work:'오전 예방점검(프레스·지게차·로봇), 프레스팀 2호기 금형 교체 지원',haz:'정비 중 기계 갑자기 작동 — LOTO(전원 차단·잠금장치·이름표) 후 잔류압력 빼고 작동 시험으로 확인, 2인 1조; 높은 곳 점검은 안전대',hl:'자물쇠·꼬리표(LOTO 키트) 지참 확인'},
 {name:'물류·지게차팀',roles:['포장','검수','지게차 유도','지게차 운전'],C:V(-2.6,0,17.6),d:V(1,0,0),
  work:'냉연강판 원자재 입고, 시트 브래킷 완제품 랩핑·한빛시트 출고 트럭 상차',haz:'지게차-보행자 충돌 — 지정 동선·유도자 배치, 짐으로 앞이 가리면 후진 운행, 경광등·후진 경보 확인; 랩핑기 회전부 끼임',hl:'지게차 운행 전 점검표(브레이크·포크·경적)'}];
const RANK={'베테랑':0,'성실':1,'신입':4,'수다':2,'느긋':3,'덜렁':5};
let TB=null;
function startTBM(){TB={day:G.day,t0:G.simT,teams:[]};
 for(const T of TEAMS){const pool=T.ext?S.extras.filter(w=>w._ppe&&w.root.visible&&!w.task&&!w.busy):W.filter(w=>w.state!=='home');const ms=pool.filter(w=>T.roles.includes(w.role)&&!w.dead&&!(w.absent>0));if(!ms.length)continue;
  let lead=T.lead?pool.find(w=>w.role===T.lead&&!w.dead&&!(w.absent>0)):null;const boss=!!lead;if(!lead)lead=ms.slice().sort((a,b)=>(RANK[ptype(a)]??3)-(RANK[ptype(b)]??3))[0];
  const mem=ms.filter(w=>w!==lead);const t={T,lead,boss,mem,arr:new Set(),fix:new Map(),fixed:new Set(),cheer:0,done:false,slots:new Map()};
  // 반원: 리더는 앞, 팀원은 리더를 보고 반원으로
  const C=T.C,d=T.d.clone().normalize(),mz=C.y>2;const R0=mz?.95:1.25;const lp=C.clone().addScaledVector(d,R0+.1);t.slots.set(lead,mz?lp:S.freeV(lp.setY(0)));
  const n=mem.length,base=Math.atan2(-d.z,-d.x);mem.forEach((w,i)=>{const a=base+(n>1?(i/(n-1)-.5)*2.2:0);const v=V(C.x+Math.cos(a)*R0,C.y,C.z+Math.sin(a)*R0);t.slots.set(w,mz?v:S.freeV(v.setY(0)))});
  t.cheerP=V(C.x,(mz?MZ+.17:0)+1.0,C.z);t.gen=teamGen(t);TB.teams.push(t)}}
function* standGen(w,t){const K=w._ppe;const me=t.lead===w;let did=false;
 try{const sp=t.slots.get(w);{const it=S.walk(w,sp.clone());while(!t.done){if(it.next().done)break;yield}}if(t.done)return;// TBM이 끝났는데 자리까지 못 갔으면 그만 걷고 작업으로(2층 자리에서 굳는 일 방지)
  if(me)S.lookAtP(w,t.T.C);else S.lookAtP(w,t.slots.get(t.lead));S.play(w,'Idle');t.arr.add(w);
  while(!t.done){
   if(me){if(t.look){S.lookAtP(w,posOf(t.look));t.look=null}}
   else if(t.fix.has(w)){const items=t.fix.get(w);t.fix.delete(w);for(const n of items){if(n==='harness')continue;const [g,d]=FIXG[n];yield* gest(w,g,d);K.worn[n]=true;K.skip[n]=false;sync(w)}t.fixed.add(w);S.lookAtP(w,t.slots.get(t.lead))}
   if(t.cheer&&!did){did=true;K.cheerW=t.cheerP;yield* gest(w,'cheer',1.8)}
   yield}}
 finally{w.replan=true}}
function* teamGen(t){let {T,lead}=t;let who=t.boss?`반장 ${lead.name}`:`조장 ${lead.name}`;
 const ok=w=>w.override===(w._ppe&&w._ppe.tgen)&&w.root.visible&&!w.dead;
 let e=0,e2=0;while(!(t.arr.has(lead)&&t.mem.every(w=>t.arr.has(w)||!w.root.visible||w.dead))){e+=G.dt;if(t.arr.has(lead)&&t.arr.size>=Math.ceil((t.mem.length+1)*.6))e2+=G.dt;if(e2>4||e>12)break;yield}// 체조 자리 바로 옆에서 모이므로 짧게 기다림(06:50~07:00 안에 끝나게)
 if(!t.arr.has(lead)){const nl=t.mem.find(w=>t.arr.has(w));if(!nl){t.done=true;return}t.mem=t.mem.filter(w=>w!==nl).concat([lead]);t.lead=nl;lead=nl;who=`조장 ${nl.name}`}
 const pres=t.mem.filter(w=>t.arr.has(w));
 // ① 오늘 작업·위험요인
 lead._ppe.cheerW=t.cheerP;lead._ppe.gest={n:'point',t0:G.simT,dur:2.2};
 L(`[TBM] ${T.name}(${who}) — 오늘 작업: ${T.work}`,'flow');yield* S.sleep(1.6);
 L(`[TBM] ${T.name} 위험요인·대책 — ${T.haz}`,'flow');yield* S.sleep(2);
 // ② 보호구 점검: 리더가 한 사람씩 훑어봄
 let caught=[];
 for(const w of pres){if(!ok(w))continue;t.look=w;yield* S.sleep(.6);const K=w._ppe;const v=[];
  if(K.kit.strap&&!K.worn.strap)v.push('strap');if(K.kit.glasses&&!K.worn.glasses)v.push('glasses');if(K.kit.ear&&!K.worn.ear)v.push('ear');if(K.kit.gloves&&!K.worn.gloves)v.push('gloves');
  if(v.length&&rnd()<.85){K.vio++;K.warned=true;caught.push(w.name+' '+v.map(n=>ITEM_KO[n]).join('·'));L(`[TBM] ${who} — "${w.name} 씨, ${v.map(n=>ITEM_KO[n]).join('·')} 하고 섭시다" → 그 자리에서 착용`,'minor');t.fix.set(w,v);let f=0;while(!t.fixed.has(w)&&f<7){f+=G.dt;yield}}}
 if(T.roles.includes('2층 작업발판'))L(`[TBM] ${T.name} — 안전대 어깨끈·다리끈 조임, 등 D링·죔줄 훅 잠금 서로 확인`,'flow');
 if(!caught.length)L(`[TBM] ${T.name} 보호구 점검 — 안전모 턱끈·${T.roles.includes('프레스')?'보안경·귀덮개·':T.roles.includes('조립')?'보안경·':''}장갑 이상 없음`,'flow');
 t.look=lead===null?null:t.look;S.lookAtP(lead,T.C);yield* S.sleep(.8);
 // ③ 건강 상태
 const tired=pres.filter(w=>w._bh&&w._bh.need&&w._bh.need.fatigue>.25);
 if(tired.length&&rnd()<.7){const w=tired[0];L(`[TBM] ${T.name} 건강 확인 — ${w.name} "어젯밤 잠을 설쳤어요" → ${who}: 무리한 작업 빼 주고 오전에 한 번 더 확인`,'flow')}
 else L(`[TBM] ${T.name} 건강 확인 — 컨디션·음주·복용약 물어봄, 이상 없음`,'flow');
 yield* S.sleep(1.6);
 // ④ 구호
 t.cheer=G.simT;lead._ppe.cheerW=t.cheerP;lead._ppe.gest={n:'cheer',t0:G.simT,dur:1.8};yield* S.sleep(.9);L(`[TBM] ${T.name} — 오른손 모아 "안전 좋아! 좋아!"`,'flow');yield* S.sleep(1.4);
 L(`${T.name} TBM 완료 (인원 ${pres.length+1}명) — ${T.hl} 후 작업 위치로`,'flow');t.done=true}
function tbmTick(ph,phChange){
 if(phChange&&ph==='TBM'&&!G.ev&&!G.fire&&!G.closedToday)startTBM();
 if(!TB)return;if(TB.day!==G.day||G.ev||G.fire||G.closedToday||G.simT-TB.t0>200||G.t>7*60+8){TB.teams.forEach(t=>t.done=true);TB=null;return}
 let live=false;
 for(const t of TB.teams){if(t.done)continue;live=true;
  for(const w of [t.lead,...t.mem]){const K=w._ppe;if(!K||w.dead||!w.root.visible||w._hid)continue;if(K.tgen&&w.override===K.tgen)continue;
   if(!w.override&&!K.busy&&!w.carry&&!w.task){K.tgen=standGen(w,t);run(w,K.tgen)}}
  t.gen.next()}
 if(!live)TB=null}

// ---------- 매 프레임 ----------
let lastPh='',lastDay=G.day,chkT=0;const lastCur=new Map();
function tick(){requestAnimationFrame(tick);try{step()}catch(e){console.warn('PPE',e)}}
function freeFor(w){return w.root.visible&&!w.override&&!w.dead&&w.absent<=0&&!w.carry&&!G.ev&&!G.fire&&!G.closedToday}
function step(){const ph=PH();const dt=G.dt;
 if(G.day!==lastDay){lastDay=G.day;W.forEach(w=>{const K=w._ppe;if(!K)return;killLoose(w);dropLine(w);K.donned=false;K.doffed=false;K.vio=0;K.warned=false;K.busy=null;K.gest=null;K.visT=0;wearNone(w)});SRL.forEach(l=>{l.by=null;lineIdle(l)})}
 stepLoose(Math.min(.05,dt));
 extraTick();offHatTick();
 const phChange=ph!==lastPh;lastPh=ph;
 for(const w of W){const K=w._ppe;if(!K)continue;
  // 퇴근 후·결근: 다 벗은 상태
  if(!w.root.visible){if(w.state==='home'&&(K.donned||K.worn.hat)){K.donned=false;K.doffed=false;wearNone(w);killLoose(w)}if(K.line)dropLine(w);if(w.state==='home'&&!K.hatAt&&!K.worn.hat&&!w.dead){const hk=myHook(w);if(hk)hangHat(w,hk)}continue}
  // 큰 사고: 넘어질 때 턱끈 안 맸으면 안전모가 날아감
  const cur=w.cur,pc=lastCur.get(w);if(cur!==pc){lastCur.set(w,cur);
   if(K.worn.hat&&!K.worn.strap&&K.managed){if(cur==='Death'){hatFall(w,K.noStrapAcc?'턱끈을 안 매고 있어 충격에 안전모가 벗겨짐 — 머리를 바로 부딪힘':'턱끈을 안 매고 있어 넘어지며 안전모가 벗겨짐')}
    else if((cur==='Defeat'||cur==='RecieveHit')&&!G.ev&&rnd()<(cur==='Defeat'?.9:.4))hatFall(w)}
   if(cur==='Death'&&K.saved){K.saved=false;setTimeout(()=>L(`${w.name} — 안전모·턱끈을 제대로 하고 있어 머리 충격이 크게 줄었음(목숨 건짐)`,'flow'),3000)}}
  if(K.busy&&w.override!==K.gen){const bz=K.busy;K.busy=null;K.gest=null;SRL.forEach(l=>{if(l.by===w&&K.line!==l)l.by=null});if(bz==='don'){K.donned=true;if(K.kit.harness)K.worn.harness=true;sync(w)/* 안전모는 아래 pickHatSeq가 걸이에서 집어 씀(즉시 착용 없앰) */}if(bz==='doff')K.doffed=true}
  if(G.ev&&G.ev.w===w)continue;
  // 출근: 버스에서 내리면 사물함으로
  if((ph==='출근'||ph==='TBM')&&!K.donned&&!K.busy&&w.state==='in'&&!w.override&&!w.dead&&!w._hid){K.visT=(K.visT||0)+dt;
   // 탈의실(life.js)에서 작업복으로 갈아입은 뒤 → 안전모 걸이·보호구함으로
   const room=w._hj==='in'+G.day;   // life.js가 탈의실로 데려가는 중
   if(room&&(w._lkIn===G.day||G.t>=6*60+44)){K.room=true;run(w,donSeq(w,true));continue}
   if(!room&&K.visT>4){K.room=false;run(w,donSeq(w,false));continue}}
  // 늦게 왔거나 놓친 경우: 작업 시작이면 그냥 착용
  if(ph==='작업'&&!K.donned&&!K.busy&&!w.override&&freeFor(w)&&!K.worn.hat&&(K.hatAt||K.carryM)){K.donned=true;rollSkips(w);run(w,pickHatSeq(w));continue}/* C_patch8: 걸이·손에 안전모가 있으면 걸어가 집어 씀(즉시 착용 대신) */
  if(ph==='작업'&&!K.donned&&!K.busy&&!w.override){rollSkips(w);takeHat(w);const k=K.kit;K.worn.hat=true;K.worn.strap=k.strap&&!K.skip.strap;K.worn.glasses=k.glasses&&!K.skip.glasses;K.worn.ear=k.ear&&!K.skip.ear;K.worn.gloves=k.gloves&&!K.skip.gloves;K.worn.harness=!!k.harness;K.donned=true;sync(w)}
  // 저녁 안전장치: 집에 갔는데(안 보임) 아직 쓰고 있거나, 17:20(S.EVE.SWEEP)이 지나도 다 못 벗었으면 벗은 상태로
  // (예전엔 밤에 시뮬이 멈춰 16:38에 보이는 채로 바로 벗겼음 — 이제 밤도 낮 빠르기라 사물함까지 걸어가 벗을 시간이 있음)
  if((ph==='퇴근'||ph==='밤')&&(!w.root.visible||(S.eveAfter?S.eveAfter(S.EVE.SWEEP):ph==='밤'))&&(K.donned||K.worn.hat)&&!(G.ev&&G.ev.w===w)){if(K.busy&&w.override===K.gen){w.override=null;w.replan=true}K.busy=null;K.gest=null;if(K.clipped)dropLine(w);K.doffed=true;K.donned=false;wearNone(w);{const hk=myHook(w);if(hk&&!K.hatAt)hangHat(w,hk)}continue}
  // 퇴근: 사물함에 벗어 두고 버스로
  if(ph==='퇴근'&&K.donned&&!K.doffed&&!K.busy&&freeFor(w)&&(w.state==='out'||G.t>=16*60+10)){run(w,doffSeq(w,!!K.room));continue}
  // 점심·휴식: 휴게실 안전모 걸이에 걸어 두고, 나갈 때 다시 씀
  if(ph==='점심'&&K.worn.hat&&K.donned&&!K.busy&&!w.override&&!w.carry&&RESTH()){const R=RESTH();let bi=-1,bd=1e9;R.forEach((h,i)=>{if(RESTUSE.has(i))return;const hi=hookInfo(h);if(!hi)return;const d=hi.stand.distanceTo(posOf(w));if(d<bd){bd=d;bi=i}});
   if(bi>=0&&bd<6){RESTUSE.set(bi,w);const hi=hookInfo(R[bi]);run(w,(function*(){K.busy='rest';try{S.play(w,'Idle');if(K.worn.ear){yield* gest(w,'earsUp',.5)}yield* gest(w,'hat',.8);K.worn.hat=false;K.worn.ear=false;sync(w);yield* toSpot(w,hi,.8);hangHat(w,hi,true)}finally{K.busy=null;w.replan=true;if(!K.hatAt){K.worn.hat=true;sync(w)}}})());continue}}
  if(K.hatAt&&K.hatAt.rest&&ph!=='점심'&&!K.busy&&!w.override&&!w.carry){const hi=K.hatAt.hk;run(w,(function*(){K.busy='rest';try{yield* toSpot(w,hi,.8);takeHat(w);yield* gest(w,'hat',.8);K.worn.hat=true;sync(w);if(K.kit.strap&&!K.skip.strap){yield* gest(w,'chin',.8);K.worn.strap=true;sync(w)}if(K.kit.ear){yield* gest(w,'ears',.6);K.worn.ear=true;sync(w)}if(K.kit.gloves&&!K.worn.gloves){K.worn.gloves=true;sync(w)}}finally{K.busy=null;w.replan=true;if(!K.worn.hat){takeHat(w);K.worn.hat=true;sync(w)}}})());continue}
  if(ph!=='작업'||G.stop)continue;
  // 떨어진 안전모 줍기
  if(!K.worn.hat&&K.donned&&!K.busy&&freeFor(w)&&w.state==='work'){run(w,pickHatSeq(w));continue}
  // 2층 반입구 고리
  if(K.kit.harness&&K.worn.harness){
   if(!K.clipped&&inZone(w)&&!K.busy&&freeFor(w)){if(K.skipClip===undefined)K.skipClip=rnd()<pSkip(w,'clip');if(!K.skipClip){run(w,clipSeq(w));continue}else if(!K.skipLogged){K.skipLogged=true;L(`[위반] 2층 ${w.name}(${ptype(w)}) — 안전대 고리 안 걸고 반입구 쪽에서 작업`,'minor')}}
   if(!inZone(w)&&outZone(w)){K.skipClip=undefined;K.skipLogged=false}
   if(K.clipped&&outZone(w)&&!K.busy&&freeFor(w)){run(w,unclipSeq(w));continue}
   if(K.clipped&&outZone(w)&&w.override&&posOf(w).y<2)dropLine(w);
   // 고리 안 걸고 반입구에 있으면 떨어질 위험
   if(!K.clipped&&inZone(w)&&!G.ev&&!w.override&&S.working()&&w.state==='work'){const edge=posOf(w).z>1.9;if(rnd()<dt/(edge?700:2600)){S.trigger(false,'추락',w)}}}
 }
 tbmTick(ph,phChange);
 if(ph!=='작업'||G.stop||G.ev||G.fire)return;
 chkT+=dt;if(chkT<1)return;const cd=chkT;chkT=0;
 // 일하다 슬쩍 벗기
 for(const w of W){const K=w._ppe;if(!K||!K.donned||K.busy||!freeFor(w)||w.state!=='work')continue;const P=PT(w);const base=P.lazy*(1-P.careful)*cd/650;if(base<=0)continue;
  const opts=[];if(K.worn.ear)opts.push('ear','ear');if(K.worn.glasses)opts.push('glasses');if(K.worn.strap)opts.push('strap');if(K.worn.gloves&&w.role==='조립')opts.push('gloves');
  if(opts.length&&rnd()<base){run(w,slackSeq(w,opts[rnd()*opts.length|0]));break}}
 // 관리자(반장·안전관리자)가 보고 지적
 const sups=[...W.filter(o=>o.role==='반장'),...OFF.filter(o=>o.role==='안전관리자')];
 for(const sup of sups){if(!sup.root.visible||sup.override||sup.dead||(sup._ppeCool||0)>G.simT)continue;
  for(const w of W){if(w===sup||!freeFor(w)||w.state!=='work')continue;const K=w._ppe;if(!K||K.cool>G.simT)continue;const v=violations(w);if(!v.length)continue;
   const a=posOf(sup),b=posOf(w);const dh=Math.hypot(a.x-b.x,a.z-b.z),dy=Math.abs(a.y-b.y);
   const see=v.filter(n=>n==='clip'?dh<11:dy<1.5&&(n==='gloves'?dh<3.2:dh<6.5));if(!see.length)continue;
   if(rnd()<.3*cd){scold(sup,w,see);break}}}}
// ---------- 저장(savegame.js) ----------
(function reg(){if(!window.SAVE||!window.SAVE.register){setTimeout(reg,500);return}
 window.SAVE.register('ppe',()=>({day:G.day,w:W.map(w=>{const K=w._ppe;return K?{n:w.name,d:!!K.donned,o:!!K.doffed,wn:K.worn,sk:K.skip,v:K.vio,wr:!!K.warned}:null})}),
  v=>{if(!v||!v.w)return;v.w.forEach(e=>{if(!e)return;const w=W.find(x=>x.name===e.n);const K=w&&w._ppe;if(!K)return;K.vio=e.v||0;K.warned=!!e.wr;K.skip=e.sk||{};
   if(v.day===G.day&&w.root.visible&&e.d){K.donned=true;K.doffed=!!e.o;K.worn=Object.assign({},e.wn||{});K.busy=null;K.clipped=false;sync(w)}else{K.donned=false;K.doffed=false;wearNone(w)}})})})();
// ---------- safetyfix.js 의 구명줄 고정점(window.ANCHORS)이 있으면 그걸 씀 ----------
(function anc(){const A=window.ANCHORS;if(!A||!A.length){if(G.day<3)setTimeout(anc,1000);return}
 try{const list=A.map(a=>a&&(a.pos||a.p||a)).filter(p=>p&&typeof p.x==='number');if(!list.length)return;
  SRL.forEach(L=>{L.g.visible=false;L.cab.visible=false;L.hook.visible=false});   // 내 안전블록 기둥은 숨김
  const M=mats();SRL.length=0;
  // 수평 구명줄: 고정점들이 한 줄이면 셔틀링처럼 줄을 따라 미끄러지게(2명분)
  const xs=list.map(p=>p.x),y=list[0].y,wz=list[0].z;const wire={x0:Math.min(...xs)-.4,x1:Math.max(...xs)+.3};
  for(let i=0;i<2;i++){const cab=new THREE.Mesh(GC.unitCyl,M.cable);S.scene.add(cab);const hook=new THREE.Mesh(new THREE.TorusGeometry(.035,.01,5,10),M.steel);S.scene.add(hook);
   const x=i?wire.x0+.8:wire.x1-.8;const L={g:new THREE.Group(),cab,hook,wire,top:V(x,y,wz),hang:V(x,y,wz),stand:V(x,MZ+.2,wz-.3),by:null};lineIdle(L);SRL.push(L)}
  const z=A.find(a=>a&&a.zone)&&A.find(a=>a&&a.zone).zone;
  if(z&&typeof z.x0==='number'&&typeof z.z0==='number'){ZONE.x0=Math.min(z.x0,z.x1);ZONE.x1=Math.max(z.x0,z.x1);ZONE.z0=Math.min(z.z0,z.z1);ZONE.z1=Math.max(z.z0,z.z1)}
  L('안전대 고리는 2층 반입구 구명줄 고정점에 걸도록 바뀜','flow')}catch(e){console.warn('PPE anchors',e)}})();
setInterval(()=>{try{if(PH()==='밤'||PH()==='출근')hangAllHome()}catch(e){}},2000);
tick();
// 점심 안전모 벗기·식판 전 확인·다시 쓰기 — 이 함수들은 init() 안에 있어 맨 위 PPE 껍데기에서는 안 보였음(ReferenceError를 삼켜 점심 때 안전모를 안 벗던 원인) → 여기서 연결
PPE.lunchOff=function*(w){try{yield* lunchOff(w)}catch(e){console.warn('PPE lunch',e)}};
PPE.trayReady=function*(w){try{yield* trayReady(w)}catch(e){console.warn('PPE tray',e);try{const K=w._ppe;if(K&&K.worn&&K.worn.hat){K.worn.hat=K.worn.ear=K.worn.strap=false;sync(w);holdHelm(w)}}catch(_){}}};
PPE.lunchOn=w=>{try{lunchOn(w)}catch(e){console.warn('PPE lunchOn',e)}};PPE.holdHelm=w=>{try{holdHelm(w)}catch(e){console.warn('PPE holdHelm',e)}};
// ===== 머리에 쓴 것 벗어 두기·다시 쓰기 — 잘 때·누울 때·실내 휴게 공통 틀 (2026-12-10 광수: 경비원이 모자 쓴 채로 잠) =====
// 대상: 보호구 안전모(kit.hat) 또는 따로 만든 모자(p.headGear — 경비 모자 등, 머리뼈에 붙은 Object3D). 위생모는 life.js staffPlain(갈아입기)이 맡음.
// 벗기: 손→머리 몸짓 중간에 모자가 오른손으로 → 놓을 곳(place={p: 놓는 점(세계, 윗면 높이), f: 방향})으로 손 뻗어 내려놓음.
// 쓰기: 놓은 곳으로 손 뻗어 집음 → 손→머리 몸짓 중간에 머리로. 어디서도 순간 생기기 없음 — 모자는 늘 머리·손·놓은 곳 중 한 곳에 보임.
// 끊겼을 때(비상 등 — 발생기가 멈춤): headKeep(p)가 놓아 둔 걸 손에 든 채로 둠(안전모는 K.carryM → 원래 pickHatSeq가 손→머리로 씀, 다른 모자는 다음 headOn이 씀).
function headKit(p){if(!p._ppe){makeKit(p,'office');p._ppe.static=true}return p._ppe}
function* gestSwap(p,n,dur,fn){const K=p._ppe;K.gest={n,t0:S.G.simT,dur};try{yield* S.sleep(dur*.5);fn();yield* S.sleep(dur*.5)}finally{K.gest=null}}/* 끊기면 fn 전이면 모자는 그대로 제자리 */
function headToHand(p,o){const bg=boneGroup(p,'FistR');if(!bg)return;p.root.updateMatrixWorld(true);bg.attach(o);o.position.set(.02,-.1,.08);o.visible=true}
function headToPlace(o,pl,gear){S.scene.attach(o);o.scale.set(1,1,1);o.quaternion.setFromEuler(new THREE.Euler(0,pl.f||0,0));o.position.copy(pl.p);if(!gear)o.position.y+=.32;/* 안전모 묶음은 원점이 모자 0.32 위 */o.visible=true}
function headHas(p){const K=p._ppe;return !!(p.headGear?!(p._head&&p._head.at):K&&K.kit&&K.kit.hat&&K.worn.hat)}
function* headOff(p,pl){const K=headKit(p);const H=p._head||(p._head={});if(H.at||!headHas(p))return false;const gear=p.headGear||null;
 if(gear&&!H.home)H.home={par:gear.parent,p:gear.position.clone(),q:gear.quaternion.clone(),s:gear.scale.clone()};
 const sit=p.cur==='SitDown';if(!sit)S.play(p,'Idle');if(!gear&&K.worn.ear)yield* gest(p,'earsUp',.4);
 H.gear=!!gear;H.obj=gear||carryHelm(p);if(!gear)K.busy='head';
 yield* gestSwap(p,'hat',.8,()=>{if(!gear){K.worn.hat=K.worn.ear=K.worn.strap=false;sync(p)}headToHand(p,H.obj);H.at='hand'});
 if(pl){K.hookW=pl.p.clone().setY(pl.p.y+.08);if(!sit)S.lookAtP(p,pl.p);yield* gestSwap(p,'put',.8,()=>{headToPlace(H.obj,pl,H.gear);H.at='place';H.pl=pl})}
 return true}
function* headOn(p){const K=p._ppe,H=p._head;if(!K||!H||!H.at)return;const sit=p.cur==='SitDown';if(!sit)S.play(p,'Idle');
 if(H.at==='place'){K.hookW=H.pl.p.clone().setY(H.pl.p.y+.08);if(!sit)S.lookAtP(p,H.pl.p);yield* gestSwap(p,'put',.8,()=>{headToHand(p,H.obj);H.at='hand'})}
 yield* gestSwap(p,'hat',.8,()=>{if(H.gear){const o=H.obj,h=H.home;h.par.add(o);o.position.copy(h.p);o.quaternion.copy(h.q);o.scale.copy(h.s);o.visible=true}else{if(H.obj.parent)H.obj.parent.remove(H.obj);if(K.carryM===H.obj)K.carryM=null;K.worn.hat=true;sync(p)}H.at=null;H.pl=null});
 if(!H.gear){if(K.kit.strap){yield* gest(p,'chin',.8);K.worn.strap=true;K.skip.strap=false;sync(p)}if(K.kit.ear){yield* gest(p,'ears',.5);K.worn.ear=true;sync(p)}if(K.busy==='head')K.busy=null;p.replan=true}}
function headKeep(p){const K=p._ppe,H=p._head;if(!K||!H||!H.at)return;if(K.gest&&(K.gest.n==='put'||K.gest.n==='hat'))K.gest=null;
 if(H.at==='place'){headToHand(p,H.obj);H.at='hand'}
 if(!H.gear){K.carryM=H.obj;H.at=null;H.pl=null;if(K.busy==='head')K.busy=null}}/* 안전모: 손에 든 것(carryM) → 원래 규칙(pickHatSeq)이 손→머리 몸짓 뒤에 씀 */
PPE.headOff=function*(p,pl){try{return yield* headOff(p,pl)}catch(e){console.warn('PPE headOff',e);return false}};
PPE.headOn=function*(p){try{yield* headOn(p)}catch(e){console.warn('PPE headOn',e)}};
PPE.headKeep=p=>{try{headKeep(p)}catch(e){console.warn('PPE headKeep',e)}};
PPE.headAt=p=>p._head&&p._head.at||null;PPE.headPlace=p=>p._head&&p._head.at==='place'?p._head.pl:null;
PPE.debug={HOOKM,updLine,post,get TB(){return TB},W,SRL,LOOSE,hatFall,violations,sync,wearAll,wearNone,slackSeq,clipSeq};
}
})();
