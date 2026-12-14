(async()=>{
 const P=document.body.dataset.pose.split(',').map(Number)
 const cars=B5.C.liftCars12; if(cars&&cars['EV-G2'])cars['EV-G2'].offset=9
 if(B5.C.seekLift14)B5.C.seekLift14(window.__LIFT)
 const d=document.getElementById('debug');if(d)d.style.display='none'
 B5.shot(P,9.91);if(window.S2U)window.S2U.s2F.value=1
 window.__R=B5.shot(P,9.91)
 await new Promise(r=>setTimeout(r,300))
 return {r:window.__R,s2:window.S2STATE||null}
})()
