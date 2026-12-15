// AN'S • EV6 study. The embedded GLBs use a narrow subset of glTF 2.0.
function makeEV6(T,dataNear,dataFar,fit) {
 const root=new T.Group(),axis=new T.Vector3(...fit.wheelAxis).normalize()
 const pieces=['FL','FR','RL','RR']
 function read(text) {
  const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),dv=new DataView(bytes.buffer)
  const jl=dv.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jl)))
  const a=(i)=>{
   const s=g.accessors[i],v=g.bufferViews[s.bufferView],start=28+jl+(v.byteOffset||0)
   const New=({5126:Float32Array,5121:Uint8Array,5123:Uint16Array})[s.componentType],d={SCALAR:1,VEC3:3,VEC4:4}[s.type]
   return new T.BufferAttribute(new New(bytes.buffer,start,d*s.count),d,s.normalized||false)
  }
  const group=new T.Group(),nodes={},mats=g.materials.map(d=>{
   const p=d.pbrMetallicRoughness,glass=d.name==='glass',shell=d.name==='shell'
   const m=new T.MeshStandardMaterial({name:d.name,vertexColors:true,side:T.DoubleSide,metalness:p.metallicFactor,roughness:p.roughnessFactor,transparent:glass,opacity:p.baseColorFactor[3],depthWrite:!glass})
   if(glass||shell||d.name==='metal') {
    m.customProgramCacheKey=()=>d.name
    m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>') 
     .replace('#include <output_fragment>',[
      'vec3 er=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
      'float sky=smoothstep(-.12,.45,er.y);',
      'float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.5);',
      'float strip=exp(-pow(abs(er.y-.48-.08*er.x)*9.,2.))+ .55*exp(-pow(abs(er.y-.77+.12*er.x)*14.,2.));',
      'vec3 refl=vec3(.79,.90,1.)*(.16*sky+.44*strip+.24*rim+.1*exp(-abs(er.y)*6.));',
      'outgoingLight+=refl*'+(glass?'(.32+rim*.58);':shell?'(.135+.21*rim);':'.18;'),
      glass?'diffuseColor.a+=rim*.33;':'',
      '#include <output_fragment>'
     ].join('\n'))
    }
   } return m
  })
  for (const node of g.nodes){
   const obj=new T.Group();obj.name=node.name;obj.position.fromArray(node.translation);nodes[node.name]=obj;group.add(obj)
   for(const p of g.meshes[node.mesh].primitives){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',a(p.attributes.POSITION));geo.setAttribute('normal',a(p.attributes.NORMAL));geo.setAttribute('color',a(p.attributes.COLOR_0));geo.setIndex(a(p.indices))
    const mesh=new T.Mesh(geo,mats[p.material]);mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=!mesh.material.transparent
    obj.add(mesh)
   }
  }
  root.add(group);return {nodes,group}
 }
 const near=read(dataNear),far=read(dataFar)
 const c=document.createElement('canvas');c.width=c.height=128;const cx=c.getContext('2d')
 const im=cx.createImageData(128,128)
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const x=(i-63.5)/64,z=(j-63.5)/64,f=Math.pow(x,6)+Math.pow(z,6)
  im.data.set([255,255,255,Math.round(210*Math.max(0,1-Math.pow(f,.44))**1.25)],4*(i+128*j))
 }
 cx.putImageData(im,0,0)
 const shadow=new T.Mesh(new T.PlaneGeometry(fit.width*1.47,fit.length*1.19),new T.MeshBasicMaterial({color:0x081016,transparent:true,depthWrite:false,map:new T.CanvasTexture(c)}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.004;shadow.renderOrder=-10;root.add(shadow)
 const gs=new T.BufferGeometry(),verts=[],uv=[],ind=[]
 for(const id of pieces){
  const {x,z}=near.nodes['Wheel_'+id].position,i=verts.length/3
  verts.push(x-.278,.006,z-.355,x+.278,.006,z-.355,x+.278,.006,z+.355,x-.278,.006,z+.355)
  uv.push(0,1,1,1,1,0,0,0);ind.push(i,i+2,i+1,i,i+3,i+2)
 }
 gs.setAttribute('position',new T.Float32BufferAttribute(verts,3));gs.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gs.setIndex(ind)
 const foot=new T.Mesh(gs,shadow.material);foot.renderOrder=-9;root.add(foot)
 const state={lod:0,angle:{FL:0,FR:0,RL:0,RR:0},distance:0,steer:0}
 function draw(){
  near.group.visible=state.lod===0||pieces.some(k=>state.angle[k]>.0001);far.group.visible=!near.group.visible
  for(const l of [near,far]){
   for(const q of pieces){
    const s=q[1]==='L'?1:-1,w=l.nodes['Wheel_'+q]
    const turn=q[0]==='F'?Math.atan2(fit.wb*Math.tan(state.steer),fit.wb-s*fit.trackF*.5*Math.tan(state.steer)):0
    w.rotation.set((state.roll?.[q]??state.distance)/fit.radius,turn,0,'YXZ')
    if(l.nodes['Door_'+q])l.nodes['Door_'+q].rotation.y=-s*state.angle[q]
   }
   if(l.nodes.Steering)l.nodes.Steering.quaternion.setFromAxisAngle(axis,state.steer*12.6)
  }
 }
 function setDoor(q,fraction){if(!pieces.includes(q))throw Error('Door '+q);state.angle[q]=Math.min(1,Math.max(0,fraction))*(q[0]==='F'?fit.frontDoor:fit.rearDoor)*Math.PI/180;draw()}
 function drive(distance,steer=0,roll=null){if(Math.abs(distance-state.distance)>.00001&&pieces.some(q=>state.angle[q]>.001))return false;Object.assign(state,{distance,steer,roll});draw();return true}
 function detail(value){state.lod=value?0:1;draw()}
 draw();return {root,near,far,setDoor,detail,drive,state,draw}
}

