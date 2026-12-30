#!/usr/bin/env node
/* 사람 엔진 묶기: lab/people/src → packs/people6.js.  쓰기: node tools/people_build.cjs [몸 폴더]
   몸 폴더(staff6.js · staff6_data.js)를 주면 몸을 새로 받아 lab/people/body/staff6.js 와 packs/people-body.js(쓰는 몸만)를 만든다. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),root=path.join(__dirname,'..'),pk=f=>path.join(root,'lab/gpt/a26/packs',f),src=n=>fs.readFileSync(path.join(root,'lab/people/src',n+'.js'),'utf8')
const kb=s=>(Buffer.byteLength(s)/1024).toFixed(0)+' KB, 압축 '+(zlib.gzipSync(s).length/1024).toFixed(0)+' KB'
const body=path.join(root,'lab/people/body/staff6.js')
if(process.argv[2]&&!process.argv[2].startsWith('--')){
 fs.copyFileSync(path.join(process.argv[2],'staff6.js'),body)
 const w={};new Function('window',fs.readFileSync(path.join(process.argv[2],'staff6_data.js'),'utf8'))(w)
 const D=w.STAFF6_DATA,guests=Object.keys(D.models).filter(k=>D.models[k].sex),keep=Object.keys(D.models),bin=Buffer.from(D.bin,'base64'),parts=[];let at=0
 const models={};keep.forEach((k,i)=>{const m=models[k]=JSON.parse(JSON.stringify(D.models[k]));for(const l of m.lods)for(const b in l.b){const [o,n]=l.b[b];parts.push(bin.subarray(o,o+n));l.b[b]=[at,n];at+=n}})
 const out='/* 사람 몸 자료 — tools/people_build.cjs 가 staff6_data.js 에서 쓰는 몸만 골라 만듦 */\nwindow.STAFF6_DATA='+JSON.stringify({...D,models,bin:Buffer.concat(parts).toString('base64')})+';\n'
 fs.writeFileSync(pk('people-body.js'),out);console.log('몸',keep.join(' '),kb(out))
 // 가까이서 볼 때만 하나씩 받는 큰 몸
 const near=path.join(process.argv[2],'near');if(fs.existsSync(near))for(const f of fs.readdirSync(near).filter(f=>/^people-near-\w+\.js$/.test(f)))fs.copyFileSync(path.join(near,f),pk(f))
}
// 가족(--family <게임용_가족포함 폴더>): 보통 손님 몸(people-body.js)은 그대로 두고, 가족 여섯 몸만 따로 묶음(people-family.js) + 유모차·아기·아기띠(people-herd.js) + 가까운 몸 6개. 주소에 &family=1 일 때만 받음
const fa=process.argv.indexOf('--family');if(fa>0){
 const dir=process.argv[fa+1],load=(f,k)=>{const w={};new Function('window',fs.readFileSync(f,'utf8'))(w);return w[k]},D=load(path.join(dir,'staff6_data.js'),'STAFF6_DATA'),B=load(pk('people-body.js'),'STAFF6_DATA'),bin=Buffer.from(D.bin,'base64')
 for(const k in B.models)if(!D.models[k])throw Error('보통 손님 몸이 다름 '+k)
 const models={},parts=[];let at=0;for(const k of Object.keys(D.models).filter(k=>!B.models[k])){const m=models[k]=JSON.parse(JSON.stringify(D.models[k]));delete m.sex/* 보통 손님에게는 안 씀 */;for(const l of m.lods)for(const b in l.b){const [o,n]=l.b[b];parts.push(bin.subarray(o,o+n));l.b[b]=[at,n];at+=n}
  fs.copyFileSync(path.join(dir,'near','people-near-'+k+'.js'),pk('people-near-'+k+'.js'))}
 const out='/* 가족 여섯 몸 — tools/people_build.cjs --family 가 만듦 */\nwindow.STAFF6_FAMILY='+JSON.stringify({models,bin:Buffer.concat(parts).toString('base64')})+';\n';fs.writeFileSync(pk('people-family.js'),out)
 fs.copyFileSync(path.join(dir,'staff6_herd.js'),pk('people-herd.js'));console.log('가족',Object.keys(models).join(' '),kb(out),'· 유모차·아기',kb(fs.readFileSync(pk('people-herd.js'),'utf8')))
}
// 물건 자료: 드는 물건 한 묶음 + 층마다 손 닿는 자리(tools/people_touch.cjs 결과 폴더를 --touch 로 주면 새로 만듦)
fs.copyFileSync(path.join(root,'lab/people/props/props6_data.js'),pk('people-props.js'));fs.copyFileSync(path.join(root,'lab/people/props/foods6_data.js'),pk('people-food.js'))
const ti=process.argv.indexOf('--touch');if(ti>0)for(const k of ['B1','1F','2F','3F','4F','5F','6F']){const f=path.join(process.argv[ti+1],'touch-'+k+'.json');if(!fs.existsSync(f))continue;const d=JSON.parse(fs.readFileSync(f));if(d.floor!==k||!d.spots.length)throw Error('손 자리 자료 오류 '+f);fs.writeFileSync(pk('people-touch-'+k+'.js'),'/* 손 닿는 자리 — tools/people_touch.cjs 가 만듦 */\n(window.PEOPLE_TOUCH||={})["'+k+'"]='+JSON.stringify(d)+';\n')}
// 몸 부품을 이 엔진에 맞추는 곳(원본 staff6.js 는 그대로 둠). 못 찾는 줄이 있으면 멈춤.
let staff=fs.readFileSync(body,'utf8')
staff=staff.replace("if(a.play6&&!batch.freeze)play(","if(!a.wc33&&a.play6&&!batch.freeze)play(")
 .replace("const px=(a.screenHeight||0)/ease;let l=","const px=a.wc33?Infinity:(a.screenHeight||0)/ease;let l=")
 .replace("herd.update(time,a=>a.t6===time","herd.update(time,a=>!(a.wc33&&a.pram6)&&a.t6===time")
if(!staff.includes('vec3 hang=vec3(hand.x,hand.y-.055,hand.z);'))throw Error('손가방은 늘 손 자리에 매달아야 함(몸 가운데서 얼마로 밀면 손에서 떨어져 떠 다님, 12/28)')
const fit=(a,b)=>{if(staff.split(a).length!==2)throw Error('몸 부품이 바뀌어 맞출 수 없음: '+a.slice(0,60));staff=staff.replace(a,()=>b)}
fit("const old=personBatch(T),solve=createRig()","const old=personBatch(T,W),solve=createPose()")
fit("const pv=vertexPerson.replace(","const pv=vertexPerson.replaceAll('/ROWS','/float(textureSize(bones,0).y)');0&&vertexPerson.replace(")
fit("m.uniforms={marks:old.mesh.material[0].uniforms.marks,bones,ward:{value:ward},block:{value:0}}","m.defines.ROWS=W.toFixed(1);m.uniforms={marks:old.mesh.material[0].uniforms.marks,bones,wear:{value:ward},block:{value:0}}")
fit("sin((a.id+1)*12.9898","sin((a.id+1+a.seed*31)*12.9898")
fit("const n=ordered.length;if(n>W)throw Error('People budget exceeded')","const n=min(W,ordered.length)")
fit("{carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time)}","{if(!reuse6(a,j,matrices,styles,time)){carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time);keep6(a,j,matrices,styles,time)}}")
fit("const free=!(a.f6>.1)","const free=!(a.reach6?.k>.01)&&!(a.hold6?.[m]?.k>.01)&&!(a.f6>.1)")
fit("const f=batch.freeze?0:min(1,max(0,time-(a.t6??-9))*9)","if(a.own7)for(let m=0;m<2;m++){const o=a.own7[m];if(o?.k>.2){goal[m]=o.grip;goal[m+2]=0}}if(a.reach6?.k>.2){const r=a.reach6,i=r.side<0?0:1;goal[i]=r.grip;goal[i+2]=0;if(r.other?.k>.2){goal[1-i]=r.other.grip;goal[3-i]=0}}const f=batch.freeze?0:min(1,max(0,time-(a.t6??-9))*9)") // 물건 쥐는 정도(0 편 손~1 주먹)와 손바닥 방향
// 같은 얼굴이라도 사람마다 얼굴 폭·길이(±4%)와 머리색이 조금씩 다름
fit("if(j==2)a=1.;","float tall=1.;if(j==2){a=iE.x;tall=iE.y;}")
fit("vec4 l=vec4((p.x-o.x)*a,(p.y-o.y)*o.w,","vec4 l=vec4((p.x-o.x)*a,(p.y-o.y)*o.w*tall,")
fit("per[o+4]=0;per[o+5]=0;","per[o+4]=.96+.08*hash(a,31);per[o+5]=.97+.06*hash(a,32);")
fit("c[9+i]=f[2][i]*(.85+.3*hash(a,7))}","c[9+i]=f[2][i]*(.85+.3*hash(a,7))*(f[2][0]>.12?1:HAIR6[floor(hash(a,8)*HAIR6.length)][i])}")
fit("const lin=(a,o,s,k)=>","const HAIR6=[[1,1,1],[1,1,1],[1,1,1],[.4,.42,.5],[.4,.42,.5],[1.9,1.5,1.2],[1.9,1.5,1.2],[3,2.2,1.6]],lin=(a,o,s,k)=>")
fit("wrist6(j,m,cfg.wrist*.01745)}}","if(!(a.reach6?.k>.01))wrist6(j,m,cfg.wrist*.01745)}}")
fit("m.defines.ROWS=W.toFixed(1);","m.defines.ROWS=W.toFixed(1);if(typeof PROPS6_DATA!=='undefined')m.defines.NOTOTE=1;if(NOTRAY6)m.defines.NOTRAY=1;if(NOTRAY6===2)m.defines.NOSERVE=1;")
staff=staff.replace(/gl_FragColor=vec4\(mix\(c\*12\.92,.*?,1\.\);/,m=>'${LINEAR6?"gl_FragColor=vec4(c,1.);":`'+m+'`}')
if(!/LINEAR6\?/.test(staff))throw Error('몸 색 줄을 못 찾음')
fit("max:W,mode:'normal'","max:W,cap:W,mode:'normal'")
// '쇼핑백 건네기'도 진짜 받을 봉투로 그림(props6.js 의 give). 동작하는 동안 봉투·외투는 감추지 않고 팔에 걸어 둠
fit("O6.scale.setScalar(H);O6.updateMatrix();Z.mesh.setMatrixAt(Z.n++,O6.matrix)}}","if(p.type==='bag'&&a.new6&&typeof PROPS6_DATA!=='undefined')a.give8={t:time,P:PA.slice(),yaw:ry+a.ra};else{O6.scale.setScalar(H);O6.updateMatrix();Z.mesh.setMatrixAt(Z.n++,O6.matrix)}}}")
fit("if(['hand','cup','forearm','phone','umbrella'].includes(c.how))","if(['cup','phone','umbrella'].includes(c.how))")
// 발밑 그림자는 깊이를 안 남기고 따로 그림. 전에는 그림자 판이 깊이를 남겨, 구석을 어둡게 하는 효과가 판의 네모 테두리를 그렸음(광수 12/26)
fit("keep=new Set([13,14,16,22])","keep=new Set([13,14,22]),si=[]")
fit("const xt={position:[],normal:[],part:[]}","{const g=raw.groups[0];for(let i=g.start;i<g.start+g.count;i+=3)if(part.getX(ix[i])===16)si.push(ix[i],ix[i+1],ix[i+2])}\n const xt={position:[],normal:[],part:[]}")
fit("props.count=pc[q.materialIndex]};group.add(props)","props.count=pc[q.materialIndex]};group.add(props)\n // 소품을 하나도 안 든 사람(셰이더가 통째로 감추던 사람)은 소품 줄에 넣지 않음. 보이는 것은 그대로, 세모만 줄어듦(12/27 빠름공통)\n const rowA=new T.InstancedBufferAttribute(new Float32Array(W),1).setUsage(T.DynamicDrawUsage),dF=pm[0].defines,held7=g=>{const p=floor(g/2)%8,eats=p===5||p===6,tote=dF.NOTOTE===undefined&&(p===2||floor(g/256)%2===1),bare=dF.NOTRAY!==undefined\n  return tote||!bare&&(p===1||eats)||p===3&&!(dF.NOTOTE!==undefined&&g>=512)||p>=4&&!(bare&&eats)&&!(dF.NOSERVE!==undefined&&p===4)}\n const sg6=new T.BufferGeometry();for(const k in raw.attributes)sg6.setAttribute(k,raw.attributes[k]);sg6.setIndex(si);raw.setAttribute('rid',rowA);const sm6=pm[2].clone();sm6.uniforms={...pm[0].uniforms,block:{value:0}};sm6.depthWrite=false;const shade6=new T.InstancedMesh(sg6,sm6,W);shade6.frustumCulled=false;shade6.renderOrder=-1;shade6.name='발밑 그림자';group.add(shade6)")
// 소품은 든 사람만(줄 번호를 그대로 적음). 셰이더의 '감춤' 조건(hidden)을 바꾸면 held7 도 같이
fit(" for(let i=0;i<3;i++){pm[i].visible=pc[i]>0;if(pc[i]){calls++;tris+=pc[i]*pg[i][1]/3}}","  {const A=rowA.array;let k=0;for(let j=0;j<n;j++)if(held7(styles[j*20+18]))A[k++]=j;pc[0]=k;pc[1]=pc[2]=0 // 든 사람 모두 온 모양 하나로(줄 번호를 그대로 적으므로 묶음 밀기 없음)\n  rowA.updateRange.count=k;rowA.needsUpdate=true}\n for(let i=0;i<3;i++){pm[i].visible=pc[i]>0;if(pc[i]){calls++;tris+=pc[i]*pg[i][1]/3}}")
fit("props.visible=n>0;props.count=n;","props.visible=shade6.visible=n>0;props.count=shade6.count=n;if(n){calls++;tris+=n*si.length/3}")
// 층을 떠날 때 몸 그림·모양을 모두 버림(원본에는 버리는 함수가 없음)
fit("per[o+11]=a.role==='guest'&&cfg.guestTint?1:0","per[o+11]=a.role==='guest'&&!a.fam6&&cfg.guestTint?1:0") // 가족은 광수님이 통과시킨 옷 색 그대로
fit("e.ra+=arc(a.ra-e.ra)*(1-Math.exp(-dt*7))","e.ra=a.pram6?a.pram6.ry:e.ra+arc(a.ra-e.ra)*(1-Math.exp(-dt*7))") // 유모차 방향은 움직임 계산(family6.js)이 정한 그대로
fit("const batch={herd,","function kill6(){if(window.PETS6&&window.PETS6.list===herd.list)window.PETS6=null;PLAY6.live.clear();if(window.PLAY6===PLAY6)window.PLAY6=null;if(window.STAFF6_CFG===cfg)window.STAFF6_CFG=null/* 옵션 속 함수가 엔진 전체를 붙잡고 있었음 */;old.dispose?.();const X=new Set();group.traverse(m=>{if(m.geometry)X.add(m.geometry);for(const t of [].concat(m.material||[])){X.add(t);for(const k in t.uniforms||{}){const v=t.uniforms[k].value;if(v&&v.isTexture)X.add(v)}}});for(const id in M){const m=M[id];if(m.u?.map?.value)X.add(m.u.map.value);if(m.small)X.add(m.small);delete M[id]}for(const x of X)x.dispose();group.clear()}\n const batch={dispose:kill6,play6:PLAY6,herd,")
fit("const multi6=(()=>{try{return","const multi6=window.MULTI6??=(()=>{try{return")
fit("for(let m=0;m<2;m++){const s=m?1:-1,q=11+m*3,kh=k0+q*12;get(j,q,Wr);const d=","const all8=two;for(let m=0;m<2;m++){const s=m?1:-1,q=11+m*3,kh=k0+q*12;two=a.reach6?.k&&(a.reach6.side===s||a.reach6.other?.k)?all8*(1-a.reach6.k):all8;get(j,q,Wr);const d=") // 쟁반을 한 손으로 받치고 다른 손으로 의자를 밀 때
// 8층 이후 장면. 원래 props6와 같은 인스턴스·재질·폐기 경로를 쓴다.
fit("upper=UP6.has(q.name)","upper=UP6.has(q.name)||P.upperScene")
fit("if(!this.names[name])throw","if(!this.names[name]&&!window.Upper26?.has(name))throw")
fit("['phone','garment','bag','taste'].map(k=>","['phone','garment','bag','taste',...(window.Upper26?.items()||[])].map(k=>")
fit("if(k==='phone'){box(","window.Upper26?.fill(k,p,n,c);if(k==='phone'){box(")
fit("const p=o.prop,Z=p&&pin6[p.type]","const p=P.upperScene?window.Upper26.prop(P,o,t,q.T):o.prop,Z=p&&pin6[p.type]")
fit("if(o.pair||own){const r=o.root","if((o.pair||own)&&!P.item){const r=o.root")
fit("p.rotation[1]-(o.pair?","p.rotation[1]-(o.pair&&!P.item?")
const extra=['body/motions27','body/motions28','props/upper26_data','src/upper26'].map(f=>fs.readFileSync(path.join(root,'lab/people/'+f+'.js'),'utf8')).join('\n;\n')
// 재생기와 실제 동작 목록의 이름이 다르면 사람이 통째로 꺼진다.
// 빌드 때 각 층의 연기와 물건이 정말 있는지, 주요 관절은 수치인지 확인한다.
{
 const w={}
 new Function('window',fs.readFileSync(body,'utf8'))(w)
 new Function('window',extra)(w)
 w.Upper26.select({choices:[]})
 for(const [floor,[,,events]] of Object.entries(require('./people_upper.cjs').plans)){
  for(const [,name,item] of events){
   if(!w.Upper26.has(name)||item&&item!=='phone'&&!w.UPPER26_DATA[item])throw Error(floor+' 장면에 없는 동작 또는 물건 '+name+' '+item)
   const p={stature:1,sex:'F',age:32,seed:.17,item}
   const q=w.Motions26.sample(name,.85,p,{}),prop=w.Upper26.prop(p,q,.85,q.duration)
   if(!(q.duration>0)||![0,1,2,9,10,11,12,13,14,21,22,23].every(j=>q.joints[j].position.every(Number.isFinite))||prop&&!prop.position.every(Number.isFinite))throw Error(floor+' 장면의 좌표 '+name)
  }
 }
}
fs.writeFileSync(pk('people-upper.js'),extra)
// 31. 원본 staff6의 이미지·관절·LOD 순서는 유지. 줄이 바뀌면 자동 수정 대신 fit에서 잡는다.
fit("async function build(id,lods,base,bin)","async function build(id,lods,base,bin,prepared31)")
fit("B={};for(const k in s.b)B[k]=await inflate(bin.subarray(s.b[k][0],s.b[k][0]+s.b[k][1]))","B=await (prepared31?prepared31[i]:blocks31(s,bin,inflate))")
fit("0,Uint8Array.from(atob(N.bin),c=>c.charCodeAt(0))","0,bytes31(N.bin)")
fit("const loaded=(async()=>{const bin=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0))\n  for(const id of IDS){const src=D.models[id],im=new Image;im.src=src.atlas;await im.decode();","const loaded=(async()=>{\n  const bin=bytes31(D.bin),images=[],queue=[]\n  let since31=performance.now()\n  const preload=i=>{\n    if(i>=IDS.length)return\n    const src=D.models[IDS[i]],im=images[i]=new Image;im.src=src.atlas\n    // 풀린 조각은 두 사람분까지만 유지. 화면에 올리는 순서는 원래대로.\n    const task=Promise.all(src.lods.map(l=>blocks31(l,bin,inflate)))\n    task.catch(()=>{});queue[i]=task\n  }\n  preload(0);preload(1)\n  for(let j=0;j<IDS.length;j++){\n   const id=IDS[j],src=D.models[id],im=images[j]\n   const [prepared31]=await Promise.all([queue[j],im.decode()]);\n   ")
fit("await build(id,src.lods,base,bin)}","await build(id,src.lods,base,bin,prepared31)\n   images[j]=queue[j]=null;preload(j+2)\n   if(performance.now()-since31>5){await rest31();since31=performance.now()}\n  }")
fit("batch.solveCount+=n;data.needsUpdate=true}","batch.solveCount+=n;rows31(data,n)}else if(n&&batch.replay47){const q=batch.replay47;matrices.set(q.m);per.set(q.p);rows31(data,n)}")
// 두 박자(rest26.js)의 쉬는 장: 관절·손은 다시 안 풀고 지난 장에 다 된 표를 도로 놓음(한 묶음을 층 사람과 시간표 사람이 번갈아 써서, 사이에 덮어쓰임)
fit("if(!batch.freeze)globalThis.Wallet38?.paint(","if(!batch.freeze||batch.replay47)globalThis.Wallet38?.paint(")
fit("data,styles,matrices,solve,update,max:W","data,styles,matrices,per47:per,replay47:null,pre48(a,time){model(a);const m=a.mat6,j=W-1;if(m&&m.pre48===time&&m.kind===kind6(a))return;now6=clock6=time;carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time);keep6(a,j,matrices,styles,time,true)},solve,update,max:W")
fit("perT.needsUpdate=ward.needsUpdate=true","if(n){rows31(perT,n);rows31(ward,n)}")
fit("F.rowT.needsUpdate=true;calls+=","rows31(F.rowT,F.used);calls+=")
// 물건 만지기·드는 물건(다른 담당이 만든 부품, 원본 그대로 + 색 줄만)
const plain=n=>src(n).replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,''),reach=plain('reach'),touch=['touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','leaf6','doors','foods6','foodhall','table6'].filter(n=>fs.existsSync(path.join(root,'lab/people/src',n+'.js'))).map(plain).join('\n')
let props=plain('props6');{const n=props.length;props=props.replace(/gl_FragColor=vec4\(mix\(c\*12\.92,(.*?)step\(\.0031308,c\)\),/,(m,x)=>'gl_FragColor=vec4(${LINEAR6?"c":`mix(c*12.92,'+x+'step(.0031308,c))`},');if(props.length===n)throw Error('물건 색 줄을 못 찾음')}
let js='/* 사람 엔진 — lab/people/src 와 lab/people/body 를 tools/people_build.cjs 로 묶음(여기서 고치지 않음) */\n;(function(){\n"use strict";\n'+[...['body','attention','rig','shader','render'].map(src),staff,reach,touch,props,...['nav','motion','seats9','chairs9','family6','party','daybook','life27','sim','people','game'].map(src)].join('\n')+'\n})();\n'
// 챗GPT가 지은 파일(people6.js)에 낸 고침을 지을 때마다 다시 붙임: tools/people6_post.json = [[옛 글, 새 글]…]. 한 곳이라도 안 맞으면 멈춤
{const pj=path.join(__dirname,'people6_post.json');if(fs.existsSync(pj))for(const [a,b] of JSON.parse(fs.readFileSync(pj,'utf8'))){if(js.split(a).length!==2)throw Error('people6_post 줄이 안 맞음: '+a.slice(0,120));js=js.replace(a,()=>b)}}
new Function(js);fs.writeFileSync(pk('people6.js'),js);console.log('썼음 packs/people6.js',kb(js))
// 30번 동작과 물건은 지상층에서 함께 사용한다. 원본의 classic script 경계를 보존한다.
const acts30=[src('motions30'),fs.readFileSync(path.join(root,'lab/people/props/props30.js'),'utf8')].join('\n;\n')
new Function(acts30);fs.writeFileSync(pk('motions30.js'),acts30)

// 35. 물류와 층 주방은 같은 공급 장부와 시계를 쓴다.
for(const [name,files] of [
 ['supply33',['../floors/routes33','../floors/menuB133','../floors/sites33','supply33','kitchen33','cart34']],
 ['kitchen35',['kitchen33-7F','kitchen33-14F','kitchen33-16F','kitchen35-B1']]
]){
 const content=files.map(src).join('\n;\n')
 new Function(content)
 fs.writeFileSync(pk(name+'.js'),content)
}
