// Share a live interactive floor, without a debug overlay.
{
 const a=new URLSearchParams(location.search),k=a.get('level')
 if(parkingNames.includes(k)&&!a.has('pose'))window.ready.then(async ok=>{if(ok){if(a.has('sky'))setDay(limit(Number(a.get('sky'))||0,0,2));await enterFloor(k)}})
}
// Fixed-pose comparisons are available in inspection mode only.
if(debugMode&&new URLSearchParams(location.search).has('pose')){
 const args=new URLSearchParams(location.search)
 const key=args.get('level'),record=args.get('record')==='1'&&parent!==window
 const failure=e=>{
  document.body.dataset.error=e.message||String(e)
  if(record)parent.postMessage({kind:'model',key,error:document.body.dataset.error},'*')
 }
 async function compareAt(p){
  if(!Array.isArray(p)||p.length!==6||!p.every(Number.isFinite)||p[5]<=0)throw Error('촬영 위치 오류')
  delete document.body.dataset.ready
  b5Time=9.91;armed=false;view=-2;follow=null;paused=true
  setPose(p);drawB5(0)
  await boot.frame();setPose(p);B5.shot(p,b5Time);dirty=false
  if(record)parent.postMessage({kind:'model',key,pic:el.toDataURL('image/jpeg',.96)},'*')
  document.body.dataset.pose=p.join(',')
  document.body.dataset.ready='1'
 }
 let seq=window.ready.then(async ok=>{
  if(!ok)throw Error('지상 초기화 실패')
  if(record)document.body.classList.add('recording')
  paused=true;armed=false;view=-2;follow=null;toggles()
  if(args.has("sky"))setDay(limit(Number(args.get("sky"))||0,0,2))
  if(!await window.enterFloor(key))throw Error('지하 초기화 실패')
  if(args.has('lift')&&B5.C?.seekLift14)B5.C.seekLift14(+args.get('lift'))
  await compareAt(args.get('pose').split(',').map(Number))
 }).catch(failure)
 addEventListener('message',e=>{
  if(parent!==window&&e.source===parent&&e.data?.action==='pose'&&!document.body.dataset.error)
   seq=seq.then(()=>compareAt(e.data.pose)).catch(failure)
 })
}
