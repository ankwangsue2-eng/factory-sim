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
 const mesh=new T.Group()
 const local=Object.create(base)
 Object.assign(local,{mesh,shared37:true,props:key==='DAY'?{material:plain}:base.props,
  update(list,hi,clock,mid){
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
   mesh.removeFromParent()
  }
 })
 return local
}
G.Shared37={lease,get batch(){return base},get owner(){return owner}}
})(globalThis)
