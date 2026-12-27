/* Optional People6 adapter. K34 native cut, independent of the common distributor.
   The pose solver, skin, face, finger targets and family props belong to ci/18. */
;(function(G){
'use strict'
const K=G.ANS_WEAR34_K,W=G.ANS_WARDROBE
if(!K)throw Error('wardrobe34-K.js 먼저')
if(K.attach)return
const clamp=t=>Math.max(0,Math.min(1,t)),sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]
const linear=h=>rgb(h).map(v=>Math.pow(v,2.2))
const channels='aP aD aT aJ aW aN aC aM'.split(' ')
const scale=32767/16000
function frame(p,x,y,z){
 const j=p.관절,leg=x<0?3:6
 switch(p.bind){
  case 'arm':{
   const blend=sm(1.214,1.305,y)
   return [j===9?2:3,[1,j,0,0],[blend,1-blend,0,0]]
  }
  case 'body':{
   const high=sm(.93,1.2,y),low=sm(.912,.749,y)*.86,u=sm(-.078,.078,x)
   return [1,[0,1,3,6],[1-high-low,high,low*(1-u),low*u]]
  }
  case 'tailored':{
   if(y<.7)return frame({관절:leg,bind:'leg'},x,y,z)
   const u=sm(-.058,.058,x),hip=sm(.765,.926,y)
   return [1,[0,3,6,0],[hip,(1-hip)*(1-u),(1-hip)*u,0]]
  }
  case 'leg':{
   const a=sm(.804,.965,y),b=sm(.563,.423,y)
   return [1,[leg,leg+1,0,0],[1-a-b,b,a,0]]
  }
  default:return [0,[j,0,0,0],[1,0,0,0]]
 }
}
function geom(T,parts){
 let I=[],P=[],D=[],UV=[],J=[],weights=[],classes=[],C=[],M=[],trim=[],regions=[]
 for(const p of parts){
  const offset=P.length/3,col=rgb(p.색),[pat,span,secondary]=p.fabric||[0,.04,0],tone=linear(secondary)
  for(let i of p.index)I.push(i+offset)
  for(let i=0;i<p.position.length;i+=3){
   const x=p.position[i],y=p.position[i+1],z=p.position[i+2],[cls,j,w]=frame(p,x,y,z)
   P.push(x,y,z);classes.push(cls)
   J.push(...j);weights.push(...w)
   // Sit target: lift the front hem, distribute the back over the seat.
   const d=p.bind==='body'?sm(.958,.76,y):0,v=sm(-.048,.082,z)
   D.push(x*.022*d/scale,(.017+.067*v)*d/scale,(.094*v-.012)*d/scale)
   C.push(...col,0);M.push(.83,0,.865,.018);UV.push(pat,span);trim.push(...tone)
   regions.push(p.bind)
  }
 }
 const g=new T.InstancedBufferGeometry(),attr=(k,v,n)=>g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 g.setIndex(I);attr('position',P,3);g.computeVertexNormals()
 let normal=g.getAttribute('normal').array,N=[]
 for(let i=0;i<normal.length;i+=3){
  let x=normal[i],y=normal[i+1],z=normal[i+2],l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1
  x/=l;y/=l
  if(z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)]
  N.push((x+1)*.5,(y+1)*.5,0,classes[i/3]/255)
 }
 g.deleteAttribute('normal')
 attr('aP',P.map(v=>v/scale),3);attr('aN',N,4);attr('aD',D,3);attr('aT',UV,2)
 attr('aJ',J,4);attr('aW',weights,4);attr('aC',C,4);attr('aM',M,4);attr('aTrim',trim,3)
 attrRow(T,g);return g
}
function attrRow(T,g){g.setAttribute('iR',new T.InstancedBufferAttribute(new Float32Array(1),1).setUsage(T.DynamicDrawUsage));g.instanceCount=1}
function base(T,t,id){
 const src=t.g,{aJ,aC}=src.attributes,I=src.index.array,keep=[]
 const good=i=>{
  const zone=(aC.array[i*4+3]%128/10)|0,j=aJ.array[i*4]
  return (zone===1&&j!==5&&j!==8)||zone===2||zone===8||(zone===7&&j===2&&!['guest_21','guest_16','cook','valet','parking','tech'].includes(id))
 }
 for(let i=0;i<I.length;i+=3)if(good(I[i])&&good(I[i+1])&&good(I[i+2]))keep.push(I[i],I[i+1],I[i+2])
 if(keep.length<900)throw Error('K34 · 머리·손 자료 확인 '+id)
 const g=new T.InstancedBufferGeometry()
 for(let k of [...channels,'position'])g.setAttribute(k,src.attributes[k])
 g.setIndex(keep);attrRow(T,g);return g
}
const declare='varying vec3 vK34; varying vec3 vLine34; varying vec2 vPat34;\n'
const print=`
float bar34(float v,float w){float q=max(.004,min(.2,fwidth(v)*.48));return 1.-smoothstep(w-q,w+q,abs(fract(v+.5)-.5));}
vec3 weave34(vec3 a,vec3 b,vec3 p,float kind,float len){
 int k=int(kind+.5);if(k==0)return a;
 vec2 uv=vec2(p.x+.39*p.z,p.y)/max(.003,len);
 float x=uv.x,y=uv.y,weight=0.;
 if(k==1)weight=bar34(y,.145)*.91;
 if(k==2)weight=bar34(x,.061)*.46;
 if(k==3)weight=(bar34(y,.13)+bar34(x,.13))*.32+bar34(x+.23,.027)*.19;
 vec2 f=fract(uv+.5)-.5;float r=length(f);
 if(k==4)weight=1.-smoothstep(.108,.146,r);
 if(k==5)return a*(.94+.058*cos(6.283*x));
 if(k==6)return a*(1.-.23*max(bar34(x+y,.048),bar34(x-y,.048)));
 if(k==7)weight=smoothstep(1.242,1.251,p.y)*.68;
 if(k==8)return a*(.966+.049*sin(12.566*(y+abs(f.x))));
 if(k==9){float t=.146+.051*cos(5.*atan(f.y,f.x));weight=(1.-smoothstep(t-.024,t+.018,r))*.8;if(r<.055)b=vec3(.91,.61,.23);}
 return mix(a,b,weight);
}
`
function shader(T,t,cloth,set){
 const m=t.mesh.material[0]
 let vs=m.vertexShader,fs=m.fragmentShader,u={...m.uniforms}
 if(cloth){
  vs='attribute vec3 aTrim;'+declare+vs.replace('p+=d*k;','vK34=p;vLine34=aTrim;vPat34=aT;p+=d*k;')
  fs=declare+print+fs.replace(/vec4 t=texture2D\(map,vT.xy\);[^\n]*/,'vec4 t=vec4(1.);').replace('vec3 al=vC*pow(t.rgb,vec3(2.2))','vec3 al=weave34(vC,vLine34,vK34,vPat34.x,vPat34.y)')
  if(!fs.includes('al=weave34'))throw Error('K34 · ci/18 셰이더 확인')
 }else{
  vs='uniform vec3 dyeK34;\n'+vs.replace('if(iT.w>.5&&zone>0','if(false&&zone>0').replace('if(iT.w>.5&&zone==8)','if(false&&zone==8)').replace('vC=c;vT=vec3(tri?', 'if(zone==2)c=dyeK34*clamp(dot(c,vec3(.3,.55,.15))/max(.005,dot(REF(2),vec3(.3,.55,.15))),.4,1.8);vC=c;vT=vec3(tri?')
  u.dyeK34={value:new T.Vector3(...linear(set.hair.색))}
 }
 return new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,defines:{TWO:1,NEAR:1},toneMapped:false})
}
function asMesh(T,g,m,name){
 const obj=new T.Mesh(g,m);obj.name=name;obj.frustumCulled=false;return obj
}
// The seated baby's idle clip can move a knee above the palm. Flex the original elbow,
// together with the cuff and hand, about the transverse axis of the seat. No scale.
function lapClearance(bones,row,e){
 const {data:A,width}=bones.image,M=e.M
 if(!M||!e.on)return
 const coord=(k,l,x,y,z)=>{let i=row*width*4+k*12+l*4;return A[i]*x+A[i+1]*y+A[i+2]*z+A[i+3]}
 const point=(k,x,y,z)=>[0,1,2].map(l=>coord(k,l,x,y,z)),axis=[M[0],M[4],M[8]],up=[M[1],M[5],M[9]],fwd=[M[2],M[6],M[10]]
 const norm=Math.hypot(...axis)||1
 const proj=(P,U)=>(P[0]*U[0]+P[1]*U[1]+P[2]*U[2])/(norm*norm)
 for(const side of [-1,1]){
  const j=side<0?10:13,k=side<0?3:6
  const center=point(j,side*.088,.146,.046),palm=point(j+1,side*.067,.115,.169)
  const height=Math.max(proj(point(k,side*.07,.108,.128),up),proj(point(k+1,side*.068,.101,.157),up))
  const cy=proj(center,up),Y=proj(palm,up)-cy,Z=proj(palm,fwd)-proj(center,fwd)
  const delta=Math.asin(Math.min(.995,Math.max(-.995,(height+.046-cy)/Math.max(.01,Math.hypot(Y,Z)))))-Math.atan2(Y,Z)
  const angle=Math.min(1.10,Math.max(0,delta))
  if(angle<1e-5)continue
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let n=j;n<=j+1;n++)for(let a=0;a<4;a++){
   const i=row*width*4+n*12+a,P=[0,1,2].map(l=>A[i+l*4]-(a===3?center[l]:0)),y=proj(P,up),z=proj(P,fwd)
   for(let l=0;l<3;l++)A[i+l*4]+=up[l]*((c-1)*y+s*z)+fwd[l]*((c-1)*z-s*y)
  }
 }
 bones.needsUpdate=true
}
function babyAdapter(T,b){
 const source=b.herd.mesh.getObjectByName('baby0')
 if(!source)return null
 const g=source.geometry,old=source.material,u=old.uniforms,n=g.attributes.aP.count,zone=new Float32Array(n)
 const {aW:w,aJ:j,aC:c}=g.attributes
 for(let i=0;i<n;i++){
  let k=i*4,h=k;for(let r=1;r<4;r++)if(w.array[k+r]>w.array[h])h=k+r
  const q=j.array[h],skin=c.array[k]>c.array[k+1]+8
  zone[i]=q===5||q===8?3:[2,15,11,14].includes(q)||skin?0:q>=3&&q<=7||q===0?2:1
 }
 g.setAttribute('zoneK',new T.BufferAttribute(zone,1))
 const pos=g.attributes.aP.array,dy=new Float32Array(n)
 for(let i=0;i<n;i++)if(zone[i]===1||zone[i]===2){
  const x=pos[i*3]/16000,y=pos[i*3+1]/16000,z=pos[i*3+2]/16000
  dy[i]=zone[i]===1?K.babyY(x,y,z)-y-.011*sm(.237,.263,y)*(1-sm(.028,.046,Math.abs(x)))*sm(.018,.039,z)
   :-.007*sm(.089,.145,z)*sm(.04,.099,y)
 }
 g.setAttribute('slopeK',new T.BufferAttribute(dy,1))
 let props=[]
 for(const key of ['coat','leg','sock','mark']){
  let a=new T.InstancedBufferAttribute(new Float32Array(g.attributes.iR.count*4),4).setUsage(T.DynamicDrawUsage)
  props.push(a);g.setAttribute(key+'K',a)
 }
 const vs='attribute float slopeK,zoneK;attribute vec4 coatK,legK,sockK,markK;'+declare+old.vertexShader.replace('vec4 l=vec4(p,1.);','if(markK.w>0.)p.y+=slopeK;vec4 l=vec4(p,1.);').replace('vT=vec3(aT,0.);',`vT=vec3(aT,0.);vK34=p;vPat34=vec2(0.,.025);vLine34=markK.rgb;
 if(zoneK>.5&&markK.w>0.){vec4 selected=zoneK<1.5?coatK:zoneK<2.5?legK:sockK;vC=selected.rgb*(.95+.07*aC.g);vPat34.x=selected.w;vPat34.y=markK.w;if(zoneK>2.5&&p.y<-.077)vC=markK.rgb;}`)
 const fs=declare+print+old.fragmentShader.replace('vec3 al=vC*pow(t.rgb,vec3(2.2))','vec3 al=weave34(vC,vLine34,vK34,vPat34.x,vPat34.y)*pow(t.rgb,vec3(2.2))')
 const mat=source.material=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,defines:{TWO:1},toneMapped:false})
 return {update(){
  let row=0,i=0
  for(const e of b.herd.list){
   if(!e.shown)continue
   if(e.kind==='baby'&&source.visible&&i<g.instanceCount&&g.attributes.iR.array[i]===row){
    const set=e.owner?.infant34
    props[3].array[i*4+3]=0
    if(set){
     lapClearance(u.bones.value,row,e)
     ;[set.top,set.bottom,set.shoes].forEach((a,n)=>props[n].array.set([...linear(a.색),W.patterns.indexOf(a.무늬)],i*4))
     props[3].array.set([...linear(set.top.배색),set.top.간격],i*4)
    }
    i++
   }
   row++
  }
  if(i)for(let p of props)p.needsUpdate=true
 },dispose(){mat.dispose();source.material=old;for(let k of ['slope','zone','coat','leg','sock','mark'])g.deleteAttribute(k+'K')}}
}
// Use the native free wrist IK only during unoccupied strides. Controls and grips take precedence.
K.swing=function(a){
 const saved=a.hold6
 if(a.sit4>.03||a.look34.pram||a.pram6||a.carry6||a.reach6?.k>0||a.play6||a.f6||a.target||a.hasBag||a.draw?.phone||a.draw?.tote||a.pose===14||a.pose===16)return saved
 if(a.state!=='fitting'&&a.state!=='famWalk'&&(!a.walk||a.pose!==10&&a.pose!==0))return saved
 const walk=Math.min(1,a.walk||0),swing=Math.sin(2*Math.PI*(a.phase||0))*walk
 a.hold6=[-1,1].map((s,i)=>{
  if(saved?.[i]?.k||a.own7?.[i]?.k)return saved?.[i]||null
  const dz=.024+s*swing*.159
  const w=a.body6?a.build:(G.STAFF6_DATA.models[a.look34.person].W0||1)*(1+((a.build||1)-1)*.35)
  const free=(!a.look34.job||a.goal||['valet','ship'].includes(a.look34.job))?1:sm(.025,.36,walk),side=w*(.223+.012*free)+.012+.007*free
  return {k:1,q:true,wrist:[s*side,.777+.016*free+.89*dz*dz,dz],dir:[s*.015,-.985,.046+s*swing*.25]}
 })
 return saved
}
function attach(T,b,{limit=80}={}){
 const cache=new Map(),root=new T.Group();root.name='K34';b.mesh.add(root)
 let infant,stamp=0
 function remove(item){
  for(let m of [item.skin,item.cloth]){root.remove(m);m.geometry.dispose();m.material.dispose()}
 }
 async function prepare(list){
  await Promise.all([b.loaded,b.herd.loaded])
  if(!infant)infant=babyAdapter(T,b)
  const targets=[...new Set(list.map(a=>a.look34?.person).filter(Boolean))]
  await b.prefetch(targets)
  for(let id of targets)if(!b.models[id]?.tiers[0]?.g)throw Error('K34 · 원본 누락 '+id)
 }
 function update(list,hi,time,mid){
  const selected=[],heights=[],hidden=new Set(),people=new Set(list.map(x=>x.id))
  for(let i=0;i<list.length;i++){
   const a=list[i],set=a.look34
   if(!set)continue
   if(set.who==='c'&&!people.has(set.guardian))throw Error('K34 · 보호자를 같은 묶음에 넣어 주세요')
   if(set.person!==(a.body6||a.work6))throw Error('K34 · 몸 번호 불일치 '+set.person)
   if(!b.models[set.person]?.tiers[0]?.g)throw Error('K34 · prepare 필요 '+set.person)
   heights.push(a.screenHeight);selected.push(i);a.screenHeight=1e6;hidden.add(i)
  }
  let stat
  const saved=selected.map(i=>K.swing(list[i]))
  try{stat=b.update(list,hi,time,mid)}
  finally{selected.forEach((index,k)=>{list[index].screenHeight=heights[k];list[index].hold6=saved[k]})}
  for(let item of cache.values())item.skin.visible=item.cloth.visible=false
  const unique=new Set(selected.map(i=>list[i].body6))
  for(let id of unique){
   const t=b.models[id].tiers[0]
   let n=0
   for(let r=0;r<t.n;r++)if(!hidden.has(t.inst.array[r]))t.inst.array[n++]=t.inst.array[r]
   t.mesh.visible=n>0;t.g.instanceCount=n;t.inst.needsUpdate=true
   if(!n&&t.n)stat.calls-=t.calls
   stat.triangles-=(t.n-n)*t.tri
  }
  stamp++;let report=[]
  for(let j of selected){
   const a=list[j],look=a.look34,id=a.body6,t=b.models[id].tiers[0]
   let item=cache.get(a)
   if(!item||item.look!==look||item.source!==t.g){
    if(item)remove(item)
    const ref=G.STAFF6_DATA.models[id].ref[1],skin=ref.reduce((s,v)=>s*256+Math.round(Math.pow(v/1.3,1/2.2)*255),0)
    const parts=K.cut(look,{skin,build:a.build,stature:a.stature})
    const A=asMesh(T,base(T,t,id),shader(T,t,false,look),'K34.identity.'+id)
    const B=asMesh(T,geom(T,parts),shader(T,t,true,look),'K34.cloth.'+id)
    root.add(A,B)
    item={skin:A,cloth:B,look,source:t.g,pieces:parts.length};cache.set(a,item)
   }
   item.stamp=stamp
   for(let obj of [item.skin,item.cloth]){
    const g=obj.geometry;obj.visible=true;g.attributes.iR.array[0]=j;g.attributes.iR.needsUpdate=true
    stat.triangles+=g.index.count/3;stat.calls++
   }
   report.push({id:a.id,body:id,identity:item.skin.geometry.index.count/3,clothing:item.cloth.geometry.index.count/3,pieces:item.pieces})
  }
  if(cache.size>limit)for(const [a,item]of cache)if(item.stamp!==stamp){remove(item);cache.delete(a);if(cache.size<=limit)break}
  if(infant)infant.update()
  stat.K34=report
  return stat
 }
 function dispose(){for(let item of cache.values())remove(item);cache.clear();infant?.dispose();b.mesh.remove(root)}
 return {prepare,update,dispose,root,cache}
}
// Optional inspection accessories. Existing property owners may omit this call.
K.supportPose=function(a,mode){
 const H=a.stature
 if(mode==='chair'){
  a.hold6=[-1,1].map(s=>({k:1,wrist:[s*.195,.716/H,.229],dir:[-s*.48,-.29,.85]}))
 }else if(mode==='cane'){
  a.hold6=[{k:1,wrist:[-.236,.876/H,.138],dir:[.085,-.65,.75]},null]
  a.own7=[{k:1,grip:.88},null]
 }
}
K.support=function(T,mode){
 const G=new T.Group(),metal=0x969d9d,black=0x293038,grip=0x533e32,teal=0x31545b
 const mats=new Map(),geo=new Set(),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,12)
 function obj(c,x,y,z,g){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
  let m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);G.add(m);geo.add(g);return m
 }
 function beam(c,a,b,r){
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),q=p.addScaledVector(v,.5),m=obj(c,q.x,q.y,q.z,cyl)
  m.scale.set(r,v.length(),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
 }
 function plate(c,x,y,z,w,h,d){
  let m=obj(c,x,y,z,box);m.scale.set(w,h,d);return m
 }
 function ring(c,x,y,z,d,r){
  const m=obj(c,x,y,z,new T.TorusGeometry(d,r,8,36));m.rotation.y=Math.PI/2
 }
 let pole
 if(mode==='chair'){
  plate(teal,0,.425,.079,.431,.046,.421)
  plate(teal,0,.648,-.129,.42,.398,.041).rotation.x=-.08
  for(let s of [-1,1]){
   let x=s*.278
   ring(black,x,.305,-.039,.287,.018)
   ring(metal,x+s*.031,.305,-.039,.24,.008)
   beam(metal,[x-.046,.305,-.039],[x+.046,.305,-.039],.035)
   for(let k=0;k<14;k++){let a=k*Math.PI/7;beam(metal,[x,.305,-.039],[x,.305+.272*Math.cos(a),-.039+.272*Math.sin(a)],.0027)}
   ring(black,s*.207,.083,.314,.068,.014)
   beam(metal,[s*.207,.083,.314],[s*.207,.328,.259],.012)
   beam(metal,[s*.212,.272,-.047],[s*.212,.887,-.167],.014)
   beam(black,[s*.212,.886,-.16],[s*.212,.886,-.286],.017)
   beam(metal,[s*.212,.261,-.049],[s*.212,.26,.307],.014)
   beam(metal,[s*.212,.412,.281],[s*.212,.267,.281],.014)
   beam(metal,[s*.212,.26,.294],[s*.175,.058,.433],.012)
   plate(black,s*.105,.044,.485,.187,.023,.211)
   beam(metal,[s*.216,.391,.1],[s*.216,.607,.163],.012)
   plate(black,s*.22,.615,.061,.045,.038,.27)
  }
 }else if(mode==='cane'){
  pole=beam(0x715039,[0,-1,0],[0,0,0],.011)
  beam(grip,[0,0,-.06],[0,0,.064],.018)
  beam(0xc9a365,[0,-.057,0],[0,-.033,0],.014)
  beam(black,[0,-1,0],[0,-.963,0],.016)
 }else throw Error('chair / cane')
 if(mode==='chair'){
  // The chair is rigid. Pack seat, frame, wheels and spokes into one opaque submission.
  const merged=new T.BufferGeometry(),p=[],n=[],c=[],ix=[]
  for(const o of G.children){
   o.updateMatrix()
   const g=o.geometry.clone().applyMatrix4(o.matrix),off=p.length/3
   p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)
   for(let i=0;i<g.attributes.position.count;i++)c.push(o.material.color.r,o.material.color.g,o.material.color.b)
   for(const i of g.index.array)ix.push(i+off)
   g.dispose()
  }
  merged.setAttribute('position',new T.Float32BufferAttribute(p,3))
  merged.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  merged.setAttribute('color',new T.Float32BufferAttribute(c,3));merged.setIndex(ix)
  const paint=new T.MeshLambertMaterial({vertexColors:true})
  G.clear();G.add(new T.Mesh(merged,paint));mats.set('chair',paint);geo.add(merged)
 }
 function pose(a,b,j){
  const m=b.matrices,r=288*j,zero=a.lift6||0
  G.rotation.y=a.ra
  if(mode==='chair'){
   G.position.set(m[r+3],m[r+7]-.52,m[r+11])
  }else{
   const q=r+132,at=i=>m[q+i+3]+m[q+i+1]*.49+m[q+i]*.017
   G.position.set(at(0),at(4),at(8))
   const h=G.position.y-zero
   pole.scale.y=h;pole.position.y=-h/2;G.children[3].position.y=-h+.0185
  }
 }
 return {mesh:G,pose,dispose(){for(let m of mats.values())m.dispose();for(let g of geo)g.dispose();G.removeFromParent()}}
}

K.attach=attach
})(typeof window==='undefined'?globalThis:window)
