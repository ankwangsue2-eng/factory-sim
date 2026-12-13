// Match the archived game-camera positions, on demand in inspection mode only.
if(debugMode && new URLSearchParams(location.search).has('shot')){
 const params=new URLSearchParams(location.search),key=params.get('shot')
 const cameras=/*CAMERAS*/{}
 const underground={b5:['accessible',2.3835],zone:['zone',9.91],floor:['floor',9.91]}
 const record=params.get('record')==='1'
 if(Object.hasOwn(cameras,key)||Object.hasOwn(underground,key)){
  window.ready.then(async ok=>{
   if(!ok)throw Error('기동 실패')
   paused=true;armed=false;follow=null;view=-2;dirty=false;toggles()
   await document.fonts.ready
   if(record)document.body.classList.add('recording')
   if(Object.hasOwn(cameras,key)){
    const v=cameras[key];setPose([v.x,v.y,v.z,v.az,v.el,v.size]);draw()
    await boot.frame();dirty=true;draw()
   }else{
    select(0);await window.enterB5()
    if(!window.B5)throw Error('지하5 진입 실패')
    const [id,time]=underground[key]
    b5Time=time;setPose(B5.b5Guide.views[id]);drawB5(0)
    await boot.frame();dirty=true;drawB5(0)
   }
   if(record&&parent!==window){
    const pic=el.toDataURL('image/jpeg',.96)
    parent.postMessage({kind:'model',key,pic},'*')
   }
   document.body.dataset.ready='1'
  }).catch(e=>{document.body.dataset.error=e.message})
 }
}
