/* Store, garage and day actors are painted sequentially. Reuse one wardrobe
   and bone texture. Each client keeps its own scene root, callbacks and props.
   Do not attach this to an asynchronous background renderer. */
;(function(G){
'use strict'
const flags=new URLSearchParams(location.search)
if(flags.get('people')!=='1')return
const sharing=flags.get('share37')!=='0'
let base=null,settings=null,tote=null,plain=null,owner=null
function lease(T,opt,key,make){
 const I=G.Identity36?.current
 if(!sharing||!I)return make(T,opt)
 if(!base){
  const K=G.People6Kit
  K.family37?.()
  base=make(T,{...opt,pick:null,retail:!!opt.retail,only:undefined,near:K.nearBody,max:400,keep:64,up:[0,0,0,0],down:[0,0,0,0],budget:Infinity})
  settings=G.STAFF6_CFG
  I.attachBatch(T,base,key,settings)
  tote=base.props.material
  plain=tote.map(m=>{
   const v=m.clone();v.uniforms=m.uniforms
   return v
  })
 }
 const mesh=new T.Group(),{min}=Math,bank47={};let last47=null,snap47=null
 const local=Object.create(base)
 base.data.max48=base.matrices.length
 Object.assign(local,{mesh,shared37:true,props:key==='DAY'?{material:plain}:base.props,
  // 두 박자: keep47 = 지금 다 된 표를 적어 둠, again47 = 쉬는 장에 그 표를 도로 놓고 다시 그릴 준비(관절은 안 풂). 못 하면 false
  keep47(){
   if(!last47||owner!==key||!base.per47)return snap47=null
   const n=min(400,last47[0].length),R=base.matrices.length/base.max,cut=(k,a,w)=>{let v=bank47[k];if(!(v?.length>=n*w))v=bank47[k]=new Float32Array(n*w*1.25|0);v.set(a.subarray(0,n*w));return v.subarray(0,n*w)}
   return snap47={n,m:cut('m',base.matrices,R),p:cut('p',base.per47,24),s:cut('s',base.styles,20)}
  },
  again47(){
   if(!snap47||!last47||snap47.n!==min(400,last47[0].length))return false
   const freeze=base.freeze;base.freeze=true;base.replay47=snap47;base.matrices.set(snap47.m);base.styles.set(snap47.s);base.per47.set(snap47.p)
   try{local.update47(...last47)}finally{base.freeze=freeze;base.replay47=null}
   return true
  },
  update(list,hi,clock,mid){last47=[list,hi,clock,mid];snap47=null;return local.update47(list,hi,clock,mid)},
  // 나눠 셈하기(rest26.js Flow48): 관절만 미리 풂 · 다 된 자세를 적어 둠 · 이어 그림
  ready48(){settings.pick=opt.pick;settings.retail=opt.retail;if(key!=='DAY'&&key!=='GARAGE')G.People6Kit.setup(!key.startsWith('B'),G.PEOPLE_FLOOR[key]?.ground||0)},
  pre48(a,time){return base.pre48(a,time)},
  capture48(){if(!last47)return false;const n=min(400,last47[0].length);G.Flow48.capture(key,last47[0],base.matrices,base.matrices.length/base.max,n);return !!local.keep47()},
  show48(){if(base.mesh.parent!==mesh||base.last48!==key){if(!local.again47())return false}return G.Flow48.show(key,base.data,G.People6Kit.rows31)},
  update47(list,hi,clock,mid){
   base.last48=key;G.Flow48?.view(base.data,base.matrices)
   if(base.mesh.parent!==mesh)mesh.add(base.mesh)
   base.props.material=key==='DAY'?plain:tote
   settings.pick=opt.pick;settings.retail=opt.retail
   settings.budget=Infinity
   if(key!=='DAY'&&key!=='GARAGE')G.People6Kit.setup(!key.startsWith('B'),G.PEOPLE_FLOOR[key]?.ground||0)
   // One frame can contain all three passes. Keep the immutable body shared.
   base.stream37=key==='DAY'||key==='GARAGE'?key:'FLOOR'
   owner=key
   return base.update(list,hi,clock,mid)
  },
  dispose(){
   if(key!=='DAY'&&key!=='GARAGE')base.perf34?.leave44?.('FLOOR')
   if(owner===key||settings.pick===opt.pick){settings.pick=null;settings.retail=false;owner=null}
   if(base.mesh.parent===mesh)mesh.remove(base.mesh)
   mesh.removeFromParent();last47=snap47=null
  }
 })
 return local
}
G.Shared37={lease,get batch(){return base},get owner(){return owner}}
})(globalThis)
