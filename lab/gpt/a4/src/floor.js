let layer='',ceiling=false,testDoors=false,people=[],doors=[],cubicles=[],doorStep=0,game
const F=canvas(4096,4096)
const dims=q=>{let X=q.map(v=>v[0]),Z=q.map(v=>v[1]),a=Math.min(...X),b=Math.min(...Z),w=Math.max(...X)-a,d=Math.max(...Z)-b;return [a+w/2,b+d/2,w,d]}
const plan=window.DEPT_FLOORS.B5
function addCars(){
 for(let [i,s] of MARKS.stalls.entries()){
  if(i%7===1||i%5===0||s.depth<4.45||s.width<2.12)continue
  const [fx,fz]=s.face,r=Math.atan2(fx,fz),shift=s.type==='전기차'?.12:0
  let x=s.c[0]+fx*shift,z=s.c[1]+fz*shift
  parked.push([x,z,r]);car(x,z,r,i);DEPT_PGUIDE.park(s.c,true)
 }
}
walks=[[270.03,-41.4,8,0],[269.37,-33,8,pi],[273.36,-42,4.6,0],[274.78,-30.2,4.03,pi],[270.69,-40,7,0],[275.53,-42.45,3.65,0],[272.55,-33,8,pi],[274.01,-34.94,5.65,0],[329.99,-41,8,0],[330.82,-33,8,pi],[327.66,-41,8,0]]
function animate(t){
 rigI=0;rigN=0
 let distance=t*2.4+drive.offset,[X,Z,A]=drive.sample(distance)
 if(!hideCars){
 car(X,Z,A,8,distance)
 origin(X,Z,A)
 for(let s of [-1,1])for(let k of [-1,1])place(flat,s*.91,.022,1.31*k,.84,1.26,1,0xffffff,0,-H,0,shadow)
 place(flat,0,.02,0,4.12,7.5,1,0xffffff,0,-H,0,shadow)
 origin()
 }
 people=[]
 function walk(x,z,r,i,phase){people.push([x,z]);if(frustum.intersectsSphere(sphere.set(unit.position.set(x,.86,z),1.45)))person(x,z,r,i,phase)}
 routes.forEach((q,i)=>{let [x,z,r,phase]=walker(q,t);walk(x,z,r,i,phase)})
 updateDoors(t);pushRig();flush()
}
async function startB5(){
 await Promise.all([500,600,700].map(w=>document.fonts.load(w+' 64px Pretendard',PRINT.labels.map(x=>x.t).join(''))))
 await document.fonts.ready
 game=DEPT_BUILD.build(T,plan,{walls:true})
 const architecture=auditArchitecture(game,SPEC,PRINT)
 S.add(game.group)
 let printMesh=buildSigns(game.labels)
 let floor=auditMarks(game,MARKS,PRINT,printMesh)
 let signs=signAudit()
 buildDoors(game)
 let doorsCheck=doorAudit(),gait=gaitAudit()
 addCars();exhibit(308.65,-10.45,132.3,162.9);finishMaterials()
 const fixtures=buildFixtures(),paths=buildRoutes()
 const errors=[architecture,floor,signs,doorsCheck,gait,fixtures,paths].flatMap(q=>q.errors)
 window.quality={architecture,floor,signs,doors:doorsCheck,gait,fixtures,paths,cars:parked.length,people:routes.length,errors,pass:!errors.length}
 if(errors.length){document.body.classList.add('failed');document.getElementById('fault').textContent='명세 검사 실패 · '+errors[0]}
 flush();baked=batches;batches=new Map;scene=D;staticBatches=baked
}
