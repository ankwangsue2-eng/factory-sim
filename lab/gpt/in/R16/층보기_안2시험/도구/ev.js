(async()=>{
 const P=document.body.dataset.pose.split(',').map(Number)
 const cars=B5.C.liftCars12; if(cars['EV-G2'])cars['EV-G2'].offset=9
 B5.C.seekLift14(window.__LIFT)
 window.__R=B5.shot(P,9.91)
 const d=document.getElementById('debug');if(d)d.style.display='none'
 await new Promise(r=>setTimeout(r,300))
 return {r:window.__R,cars:Object.values(cars).filter(c=>c.id).map(c=>[c.id,c.h,c.open])}
})()
