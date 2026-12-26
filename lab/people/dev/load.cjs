const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
module.exports=function(version){
 let js
 if(+version<6){
   const h=read('qa/reference/'+version+'.html')
   js=h.slice(h.indexOf("// AN'S · 사람 "+version+"차"),h.indexOf('function installBench('))
 }else js=['body','attention','rig','shader','render','nav','motion','sim','people','room'].map(n=>read('src/'+n+'.js')).join('\n')
 const lib=new Function(js+'\nreturn {createEngine,createRig,simulation,personBatch,rawBody,fitout,dress,rng32,strideFoot,arc,STEP,ROW,PI,TAU,poses,update:typeof updateMotion==="function"?updateMotion:null}')()
 const D=JSON.parse(read('data/layoutPeople.json')),P=JSON.parse(read('data/places.json'))
 return {...lib,D,P,build:(n=420,audit=false)=>lib.simulation(D,P,n,121921,audit)}
}
