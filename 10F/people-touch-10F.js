/* 손 닿는 자리 · kw/gpt41 · 원래 진열 상품과 일대일, 높이·거리 m, 방향 rad.
   spots는 기존 v1 순서, meta[i]는 같은 행의 상품 면과 동작. 층이 열린 뒤에만 읽는다. */
;(function(G){
'use strict'
// 10층. a = 문구 매대 안 조각 순번, f = cut10에서 만든 낱개 전체의 첫 꼭짓점.
// 화면에서 보이는 면 목록은 매번 달라진다. 집을 때만 원본 전체를 손 장면으로 옮긴다.
function adapter10(T,unit,root,data,scene){
 const U=unit?.unit10||unit,A=U?.artbox,F=U?.folio,vec=(x,y,z)=>new T.Vector3(x,y,z)
 const {sin,cos,PI,min,max}=Math
 const ramp=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
 // 문구·인형은 본체, 장식, 개별 인쇄물을 모두 같은 변환으로 옮긴다.
 function article(group,list,c){
  const by=new Map()
  for(const v of list){if(!by.has(v.type))by.set(v.type,[]);by.get(v.type).push(v)}
  for(const [k,parts] of by){
   const src=A.meshes[k],g=src.geometry,b=new T.BufferGeometry()
   b.setIndex(g.index.clone())
   for(const [name,a] of Object.entries(g.attributes))if(!a.isInstancedBufferAttribute)b.setAttribute(name,a.clone())
   const [ink,rect,meta]=['ink10','rect10','meta10'].map(key=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(4*parts.length),4)
    b.setAttribute(key,a);return a
   })
   const o=new T.InstancedMesh(b,src.material,parts.length)
   o.renderOrder=src.renderOrder;o.frustumCulled=false
   parts.forEach((v,i)=>{
    const offset=i*16,m=o.instanceMatrix.array
    m.set(v.mat,offset);m[offset+12]-=c.x;m[offset+13]-=c.y;m[offset+14]-=c.z
    ink.setXYZW(i,v.col[0],v.col[1],v.col[2],v.k)
    if(v.uv)rect.array.set(v.uv,i*4)
    meta.setXYZW(i,v.shape,v.page||0,v.top?1:0,.025)
   })
   // 정사영 상자의 앞 세 면을 고르는 방식은 원래 매장과 같다.
   if(k===0)o.onBeforeRender=(r,s,cam)=>b.setDrawRange(0,cam.isOrthographicCamera?18:36)
   group.add(o)
  }
 }
 function collection(group,m,c){
  const src=F.mesh.geometry,b=new T.BufferGeometry()
  for(const [name,a] of Object.entries(src.attributes)){
   const n=a.itemSize,p=a.isInterleavedBufferAttribute?a.data.array:a.array
   b.setAttribute(name,new T.BufferAttribute(p.slice(m.start*n,(m.start+m.count)*n),n,a.normalized))
  }
  b.translate(-c.x,-c.y,-c.z)
  // color10.w에 든 삽화 번호와 원본 UV를 그대로 옮긴다. 삽화는 늦게 도착해도 같은 재질에 반영된다.
  const o=new T.Mesh(b,F.mesh.material)
  o.frustumCulled=false;group.add(o)
  return b
 }
 // 원래 표지의 왼쪽 아래와 위 두 점이 책등. 비스듬히 진열된 책도 같은 축을 따른다.
 function book(group,g,own){
  const pos=g.attributes.position,p=pos.array.slice(),v=i=>vec().fromArray(p,3*i)
  const spine=v(0),axis=v(5).sub(spine).normalize(),normal=v(1).sub(spine).cross(axis).normalize()
  const tmp=vec()
  function leaf(color){
   const b=new T.BufferGeometry(),a=new T.BufferAttribute(p.slice(0,18),3)
   b.setAttribute('position',a)
   const o=new T.Mesh(b,own(color));o.frustumCulled=false;group.add(o);return o
  }
  const endpaper=leaf(0xefe3cc),page=leaf(0xfff9ed)
  function hinge(a,start,ang,margin){
   for(let j=0;j<6;j++){
    tmp.fromArray(p,3*(start+j)).sub(spine).addScaledVector(normal,margin).applyAxisAngle(axis,-ang).add(spine)
    a.setXYZ(start+j,tmp.x,tmp.y,tmp.z)
   }
   a.needsUpdate=true
  }
  return t=>{
   const u=ramp(t/.25)*ramp((1-t)/.24),k=ramp((t-.26)/.45)
   // 앞판과 제목·삽화가 있는 인쇄면을 한 경첩에 묶는다.
   hinge(pos,0,2.15*u,0);hinge(pos,36,2.15*u,0)
   endpaper.visible=page.visible=u>.025
   if(page.visible){hinge(page.geometry.attributes.position,0,u*(.045+2.05*k),.0005)}
  }
 }
 // 펜끝 아래 시험지에 같은 손 궤적을 남김. 펜 자체는 매 프레임 손의 변환을 그대로 받는다.
 function pen(group,m,parts,c,own){
  const a=parts[m.sku==='A01-4'?1:0].mat
  const tip=vec(a[12]-.5*a[4],a[13]-.5*a[5],a[14]-.5*a[6]).sub(c)
  const pad=new T.Group();group.add(pad)
  const paper=new T.Mesh(new T.BoxGeometry(.118,.002,.077),own(0xfff8e2))
  pad.add(paper);paper.position.y=-.001
  const dots=[],N=56
  for(let i=0;i<=N;i++){
   const x=.025*sin(2*PI*i/N),z=.006*sin(8*PI*i/N)
   dots.push(vec(x,.0007,z))
  }
  const trace=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(dots),N,.00088,4,false),own(0x263b68))
  pad.add(trace)
  return (t,act,turn)=>{
   pad.visible=t>0&&t<1
   if(!pad.visible)return
   const a=(act?.a||0)-turn,H=act?.H||1,x=.025*H*sin(2*PI*t),z=.006*H*sin(8*PI*t)
   pad.rotation.y=a;pad.scale.setScalar(H*ramp(t/.06)*ramp((1-t)/.06))
   pad.position.set(tip.x-x*cos(a)-z*sin(a),tip.y-.0007,tip.z+x*sin(a)-z*cos(a))
   trace.geometry.setDrawRange(0,Math.floor(t*N)*4*6)
  }
 }
 return data.spots.map((q,i)=>{
  const m=data.meta[i],art=m.src==='a',c=vec(q[3]-260,q[4]-data.ground,q[5]-18)
  // 탁상 거울은 손끝을 대고 들여다보기만 한다.
  if(m.action==='mirror'&&!q[20]){
   const item=A?.stock41?.(q[14])?.[m.start],none=()=>{}
   return item?.sku===m.sku?{begin:none,pose:none,hide:none,restore:none,dispose:none}:null
  }
  if(!scene||!m.count||!q[20])return null
  let parts,mask
  if(art){
   const row=A?.stock41?.(q[14])
   if(!row)return null
   parts=row.slice(m.start,m.start+m.count)
   if(parts.length!==m.count||!parts[0].main||parts.some((p,j)=>p.sku!==m.sku||p.solid||j&&p.main))return null
   const shade=row[m.start-1]
   mask=shade?.k===-1&&shade.sku===m.sku?[shade,...parts]:parts
  }else{
   const g=F?.stock41?.(m.start)
   if(!g||g.end-g.start!==m.count||g.sku!==m.sku)return null
   mask=[g]
  }
  let active=false,group=null,animate=null
  const mats=[]
  function own(color){
   const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide});mats.push(mat);return mat
  }
  function away(on){
   if(active===on)return
   active=on
   for(const p of mask)p.away41=on
   if(art)A.counts.set(m.sku,A.counts.get(m.sku)+(on?-1:1))
   else F.dirty41()
  }
  function begin(){
   if(active)return !!group
   if(mask.some(p=>p.away41))return false
   group=new T.Group();group.name=m.sku
   if(art){
    article(group,parts,c)
    if(m.action==='write')animate=pen(group,m,parts,c,own)
   }else{
    const b=collection(group,m,c)
    if(m.action==='book')animate=book(group,b,own)
    if(m.action==='squeeze')animate=t=>{group.scale.y=1-(t>0?.09*sin(2*PI*t)**2:0)}
   }
   pose(q.slice(3,6),q[9],-1)
   away(true);scene.add(group);return true
  }
  function pose(at,yaw,t,act){
   if(!group)return
   group.position.fromArray(at);group.rotation.y=yaw-q[9]
   if(animate)animate(t,act,group.rotation.y)
  }
  function hide(){
   if(!group)return
   group.removeFromParent()
   group.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose()})
   for(const m of mats)m.dispose()
   mats.length=0;group=animate=null
  }
  function restore(){hide();away(false)}
  return {begin,pose,hide,restore,dispose:restore}
 })
}

const data={"v":1,"floor":"10F","ground":43.1,"doors":[],"rooms":["아트박스(문구)","페이지뜰(서점)","보리꼬순(반려동물 용품)","꼬리구름 펫라운지(용품·미용)","율솔마루(취미·악기)"],"sorts":["만져보기","집었다놓기","눌러보기","거울보기"],"names":["장식 펜","나무 펜","마커","그림 다이어리","너구리 피규어","오리 인형","파인애플 인형","가지 인형","곰 인형","도시 밤 표지","찻잔 표지","산 능선 표지","꽃잎 표지","나뭇잎 표지","파도 표지 소설","별 표지","사다리 표지","격자 표지","구름 표지","줄무늬 표지","눈 표지","레몬 표지","동결건조 닭 봉지","닭가슴살 롤","사과칩 간식","고양이 사료 봉지","눈사람 삑삑이","흰살생선 사료","오트밀 사료","다이어트 사료","오징어 다리 껌","양말 인형","박자기","피크 통","기타 줄 묶음","탁상 거울"],
"spots":[
[264.91,-17.838,-1.571,264.362,44.223,-17.968,0.039,0.177,0.072,1.571,2,0,0,0,31,-1,0.114,0.47,45.2,-1,1],
[264.91,-18.111,-1.571,264.369,44.223,-18.241,0.05,0.177,0.071,1.571,2,0,0,0,31,-1,0.107,0.47,45.2,-1,1],
[264.91,-17.742,-1.571,264.296,44.247,-17.782,0.025,0.167,0.038,1.571,2,0,1,0,31,-1,0.163,0.47,45.2,-1,1],
[264.945,-21.735,-1.571,264.383,43.672,-21.865,0.134,0.184,0.06,1.571,1,1,3,0,35,-1,0.087,0.505,45.2,-1,1],
[265.195,-17.955,0,265.065,43.727,-17.294,0.079,0.066,0.071,3.142,1,1,4,0,42,-1,0.192,0.505,45.2,-1,1],
[268.915,-15.255,0,268.785,43.664,-14.641,0.167,0.201,0.156,3.142,1,0,5,0,51,-1,0.187,0.505,45.2,-1,1],
[269.105,-15.255,0,268.975,43.664,-14.616,0.178,0.201,0.168,3.142,1,0,5,0,51,-1,0.218,0.505,45.2,-1,1],
[269.821,-15.22,0,269.691,44.387,-14.599,0.164,0.298,0.184,3.142,2,0,6,0,52,-1,0.243,0.47,45.2,-1,1],
[269.74,-15.23,0,269.61,43.937,-14.651,0.119,0.242,0.139,3.142,1,0,7,0,52,-1,0.168,0.48,45.2,-1,1],
[266.75754,-19.33195,1.5758,267.34353,43.636,-19.20554,0.19,0.168,0.177,-1.5652,0,0,8,0,58,-1,0.222,0.452,44.408,-1,1],
[266.75632,-19.55322,1.5758,267.36633,43.636,-19.42675,0.19,0.168,0.175,-1.5652,0,0,8,0,58,-1,0.245,0.452,44.408,-1,1],
[272.145,-36.63,3.142,272.275,44.168,-37.145,0.169,0.263,0.042,0,2,1,9,1,14,-1,0.066,0.47,45.1,-1,1],
[272.355,-36.63,3.142,272.485,44.118,-37.185,0.116,0.237,0.047,0,2,1,10,1,14,-1,0.108,0.47,45.1,-1,1],
[272.703,-36.595,3.142,272.833,43.731,-37.165,0.165,0.222,0.047,0,1,1,11,1,14,-1,0.089,0.505,45.1,-1,1],
[272.731,-36.63,3.142,272.861,44.061,-37.145,0.165,0.222,0.047,0,2,1,12,1,14,-1,0.068,0.47,45.1,-1,1],
[272.675,-36.63,3.142,272.805,44.453,-37.165,0.165,0.206,0.047,0,2,1,13,1,14,-1,0.089,0.47,45.1,-1,1],
[272.304,-36.63,3.142,272.434,44.511,-37.145,0.128,0.222,0.047,0,2,1,14,1,14,-1,0.068,0.47,45.1,-1,1],
[273.105,-36.63,3.142,273.235,44.203,-37.145,0.116,0.206,0.047,0,2,1,15,1,15,-1,0.068,0.47,45.1,-1,1],
[273.105,-36.595,3.142,273.235,43.808,-37.165,0.121,0.237,0.047,0,1,1,16,1,15,-1,0.089,0.505,45.1,-1,1],
[273.661,-36.63,3.142,273.791,44.068,-37.144,0.171,0.237,0.047,0,2,1,17,1,15,-1,0.067,0.47,45.1,-1,1],
[273.438,-36.595,3.142,273.568,43.708,-37.145,0.147,0.237,0.047,0,1,1,18,1,15,-1,0.068,0.505,45.1,-1,1],
[273.47,-36.63,3.142,273.6,44.061,-37.144,0.171,0.222,0.047,0,2,1,17,1,15,-1,0.067,0.47,45.1,-1,1],
[273.602,-36.595,3.142,273.732,43.693,-37.145,0.147,0.206,0.047,0,1,1,18,1,15,-1,0.068,0.505,45.1,-1,1],
[273.52,-36.63,3.142,273.65,44.438,-37.164,0.171,0.237,0.047,0,2,1,19,1,15,-1,0.087,0.47,45.1,-1,1],
[273.8,-36.595,3.142,273.93,43.711,-37.185,0.121,0.222,0.047,0,1,1,20,1,15,-1,0.108,0.505,45.1,-1,1],
[273.184,-36.635,3.142,273.314,44.564,-37.145,0.202,0.248,0.042,0,3,1,21,1,15,-1,0.066,0.465,45.1,-1,1],
[335.14,-19.44,1.571,335.715,44.567,-19.2,0.135,0.23,0.059,-1.571,3,1,22,2,68,-1,0.185,0.42,45.2,-1,1],
[335.09,-21.895,1.571,335.635,44.14,-21.655,0.165,0.181,0.066,-1.571,2,1,23,2,71,-1,0.108,0.47,45.2,-1,1],
[335.14,-21.954,1.571,335.65,44.581,-22.074,0.11,0.162,0.08,-1.571,3,1,24,2,72,1,0.13,0.42,45.2,-1,1],
[330.483,-15.22,0,330.353,44.447,-14.675,0.147,0.194,0.066,-3.142,2,1,25,2,87,-1,0.108,0.47,45.2,-1,1],
[331.35969,-21.51209,-0.0044,331.22733,44.53,-20.95746,0.132,0.148,0.147,3.13679,2,2,26,2,91,-1,0.158,0.47,44.654,-1,1],
[330.16649,-20.48491,-1.5754,329.65489,44.19,-20.61681,0.164,0.207,0.077,1.5656,2,1,27,2,95,-1,0.08,0.47,44.413,-1,1],
[330.16453,-20.07942,-1.5754,329.63994,44.23,-20.21203,0.182,0.207,0.085,1.5656,2,1,28,2,95,-1,0.097,0.47,44.413,-1,1],
[328.42888,-21.09292,1.5656,328.93644,44.054,-20.96024,0.16,0.207,0.068,-1.5754,2,1,28,2,95,-1,0.072,0.47,44.413,-1,1],
[330.15686,-18.64256,-1.57639,329.64253,44.146,-18.77506,0.175,0.181,0.083,1.5658,2,1,29,2,96,-1,0.087,0.47,44.343,-1,1],
[330.15878,-18.93993,-1.57639,329.62258,44.051,-19.18258,0.184,0.203,0.111,1.5658,2,1,29,2,96,-1,0.122,0.47,44.343,-1,1],
[331.08,-34.285,1.571,331.687,44.294,-34.155,0.147,0.189,0.074,-1.571,2,1,30,3,108,-1,0.174,0.47,45.2,-1,1],
[331.09718,-35.58249,-1.5676,330.53854,44.074,-35.71066,0.157,0.148,0.149,1.5734,2,0,31,3,118,-1,0.163,0.47,44.268,-1,1],
[291.545,-53.538,1.571,292.15,43.84,-53.408,0.11,0.18,0.121,-1.571,1,1,32,4,144,-1,0.16,0.505,45.2,-1,1],
[291.545,-54.001,1.571,292.15,43.826,-53.871,0.109,0.153,0.121,-1.571,1,1,33,4,145,-1,0.16,0.505,45.2,-1,1],
[265.32177,-20.90635,1.5749,265.88626,44.439,-21.07476,0.122,0.108,0.094,-1.5661,2,3,35,0,57,1,0,0.28,44.627,-1,0]
],
"meta":[
{"action":"write","src":"a","sku":"A01-2","start":326,"count":4,"qty":8,"tip":[0.017018,-0.084861,0.000247],"doc":23,"pin":[[-0.01581,4e-05,-0.00102],[0.01783,0.00036,-0.00139]]},
{"action":"write","src":"a","sku":"A01-2","start":341,"count":4,"qty":8,"tip":[0.009422,-0.086095,0.001374],"doc":23,"pin":[[-0.02828,0.00164,-0.01408],[0.02128,0.00014,0.00016]]},
{"action":"write","src":"a","sku":"A01-4","start":294,"count":5,"qty":4,"tip":[0.011571,-0.082707,-0.004505],"doc":23,"pin":[[-0.01618,-0.00042,1e-05],[0.01667,0.00041,-0.0001]]},
{"sku":"A05-3","src":"a","start":192,"count":2,"qty":5,"action":"inspect","pin":[[-0.07419,-0.01472,0.00559],[0.07314,-0.01395,0.00188]]},
{"action":"inspect","src":"a","sku":"A12-1","start":384,"count":13,"qty":4,"pin":[[-0.04063,-0.00149,0.00371],[0.03787,0.00282,0.00187]]},
{"action":"doll","src":"a","sku":"A21-5","start":125,"count":4,"qty":4,"doc":1,"pin":[[-0.0846,-0.01608,0.00284],[0.08456,-0.01608,0.00286]]},
{"action":"doll","src":"a","sku":"A21-5","start":120,"count":4,"qty":4,"doc":1,"pin":[[-0.08684,-0.01608,-0.00237],[0.07975,-0.01608,-0.0004]]},
{"action":"doll","src":"a","sku":"A22-5","start":134,"count":5,"qty":3,"doc":1,"pin":[[-0.07851,-0.025,-0.00789],[0.07284,-0.02532,-0.00763]]},
{"action":"doll","src":"a","sku":"A22-4","start":222,"count":5,"qty":5,"doc":1,"pin":[[-0.0638,-0.00044,0.00292],[0.06181,-0.00065,0.00403]]},
{"action":"doll","src":"a","sku":"B04-5","start":250,"count":17,"qty":4,"doc":1,"pin":[[-0.09003,-0.01344,-0.01041],[0.09771,-0.01344,-0.01077]]},
{"action":"doll","src":"a","sku":"B04-5","start":232,"count":17,"qty":4,"doc":1,"pin":[[-0.09718,-0.01344,-0.00965],[0.09092,-0.01344,-0.00925]]},
{"action":"book","src":"f","sku":"P08-6","start":59748,"count":48,"qty":1,"doc":5,"pin":[[-0.08864,-0.02089,0.0065],[0.08674,-0.02104,-0.0027]]},
{"action":"book","src":"f","sku":"P08-9","start":59436,"count":48,"qty":2,"doc":5,"pin":[[-0.06252,-4e-05,-0.00352],[0.06251,4e-05,0.00352]]},
{"action":"book","src":"f","sku":"P08-2","start":60012,"count":48,"qty":4,"doc":5,"pin":[[-0.09131,-0.01776,0.0047],[0.0918,-0.01776,0.0047]]},
{"action":"book","src":"f","sku":"P08-7","start":59796,"count":48,"qty":4,"doc":5,"pin":[[-0.08668,-0.01763,0.00725],[0.08421,-0.01776,-0.00116]]},
{"action":"book","src":"f","sku":"P08-4","start":59304,"count":48,"qty":2,"doc":5,"pin":[[-0.08804,-0.01648,0.00686],[0.08599,-0.01648,0.00194]]},
{"action":"book","src":"f","sku":"P08-1","start":59064,"count":48,"qty":2,"doc":5,"pin":[[-0.06942,-0.01765,0.0067],[0.06618,-0.01776,-0.00104]]},
{"action":"book","src":"f","sku":"P09-2","start":62376,"count":48,"qty":2,"doc":5,"pin":[[-0.06276,0,0.00163],[0.06276,0,-0.00163]]},
{"action":"book","src":"f","sku":"P09-4","start":62652,"count":48,"qty":5,"doc":5,"pin":[[-0.06406,-0.01896,-0.00257],[0.06462,-0.0187,0.00556]]},
{"action":"book","src":"f","sku":"P09-8","start":62520,"count":48,"qty":3,"doc":5,"pin":[[-0.08801,-0.01896,0.00123],[0.09064,-0.01896,0.0073]]},
{"action":"book","src":"f","sku":"P09-5","start":62916,"count":48,"qty":2,"doc":5,"pin":[[-0.0764,-0.01898,-0.00332],[0.07676,-0.01863,0.00596]]},
{"action":"book","src":"f","sku":"P09-8","start":62472,"count":48,"qty":3,"doc":5,"pin":[[-0.08853,-0.01776,0.00206],[0.09126,-0.01776,0.00662]]},
{"action":"book","src":"f","sku":"P09-5","start":62964,"count":48,"qty":2,"doc":5,"pin":[[-0.07558,-0.01694,-0.00089],[0.07436,-0.01563,0.00397]]},
{"action":"book","src":"f","sku":"P09-1","start":62232,"count":48,"qty":3,"doc":5,"pin":[[-0.09371,-0.01896,0.00501],[0.09234,-0.01896,0.0043]]},
{"action":"book","src":"f","sku":"P09-9","start":62784,"count":48,"qty":2,"doc":5,"pin":[[-0.06583,-0.01773,0.00717],[0.06289,-0.01776,0.00073]]},
{"action":"book","src":"f","sku":"P09-10","start":62148,"count":48,"qty":1,"doc":5,"pin":[[-0.10372,-0.01984,-0.00237],[0.10556,-0.01975,0.00722]]},
{"action":"read","src":"f","sku":"B02-5","start":104706,"count":174,"qty":12,"pin":[[-0.07495,-0.01857,0.0055],[0.0761,-0.01844,0.00537]]},
{"action":"read","src":"f","sku":"B05-6","start":130008,"count":174,"qty":2,"pin":[[-0.09136,-0.01455,0.00585],[0.08979,-0.01457,0.00587]]},
{"action":"read","src":"f","sku":"B06-3","start":137346,"count":174,"qty":7,"pin":[[-0.0635,-3e-05,-0.00016],[0.0635,-3e-05,0.00016]]},
{"action":"read","src":"f","sku":"B20-2","start":265686,"count":174,"qty":2,"pin":[[-0.07904,-0.01577,0.00853],[0.07729,-0.01539,-0.00871]]},
{"action":"squeeze","src":"f","sku":"B24-1","start":312105,"count":522,"qty":3,"doc":31,"pin":[[-0.07328,-0.01184,0.00113],[0.06485,-0.01879,0.0137]]},
{"action":"read","src":"f","sku":"B28-4","start":399207,"count":174,"qty":11,"pin":[[-0.09008,-0.01664,0.00505],[0.08869,-0.01666,0.00542]]},
{"action":"read","src":"f","sku":"B28-3","start":400467,"count":174,"qty":11,"pin":[[-0.09479,-0.01669,0.00525],[0.09852,-0.01664,0.00597]]},
{"action":"read","src":"f","sku":"B28-3","start":408351,"count":174,"qty":11,"pin":[[-0.08789,-0.01663,0.00454],[0.08732,-0.01663,0.00455]]},
{"action":"read","src":"f","sku":"B29-6","start":409773,"count":174,"qty":11,"pin":[[-0.0952,-0.01459,0.00562],[0.09367,-0.01462,0.00611]]},
{"action":"read","src":"f","sku":"B29-6","start":409317,"count":174,"qty":11,"pin":[[-0.09905,-0.01636,0.00796],[0.09817,-0.01637,0.00974]]},
{"action":"read","src":"f","sku":"K03-6","start":527748,"count":174,"qty":10,"pin":[[-0.08114,-0.01521,0.00588],[0.08084,-0.01521,0.00643]]},
{"action":"doll","src":"f","sku":"K15-4","start":698700,"count":438,"qty":4,"doc":1,"pin":[[-0.08059,-0.0128,-0.00129],[0.07869,-0.00335,-0.00195]]},
{"action":"inspect","src":"f","sku":"Y07-6","start":796785,"count":174,"qty":4,"pin":[[-0.04367,-0.00485,-0.00067],[0.04438,-0.00469,0.00065]]},
{"action":"inspect","src":"f","sku":"Y08-2","start":811929,"count":192,"qty":12,"pin":[[-0.06119,0,-0.00068],[0.06042,0,-0.00097]]},
{"action":"mirror","src":"a","sku":"B03-6","start":12,"count":1,"qty":1,"doc":13}
],
}
data.adapter41=adapter10
;(G.PEOPLE_TOUCH||={})[data.floor]=data
})(window)
