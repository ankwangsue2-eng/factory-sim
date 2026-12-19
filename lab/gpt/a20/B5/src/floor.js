let parkingLight=null
let layer='',ceiling=false,testDoors=false,people=[],doors=[],cubicles=[],doorStep=0,game
let F
const dims=q=>{let X=q.map(v=>v[0]),Z=q.map(v=>v[1]),a=Math.min(...X),b=Math.min(...Z),w=Math.max(...X)-a,d=Math.max(...Z)-b;return [a+w/2,b+d/2,w,d]}
const plan=window.DEPT_FLOORS[LEVEL]
function addCars(){
 for(let [i,s] of MARKS.stalls.entries()){
  if(manoeuvres.includes(s.num)||i%7===1||i%5===0||s.depth<4.45||s.width<2.12)continue
  const [fx,fz]=s.face,r=Math.atan2(fx,fz),shift=s.type==='전기차'?.12:0
  let x=s.c[0]+fx*shift,z=s.c[1]+fz*shift
  const special=valetFleet14?.spaces.get(s.num)
  if(special){
   x+=fx*special.offset;z+=fz*special.offset
   valetFleet14.park(special,x,z,r)
  }else car(x,z,r,i)
  parked.push([x,z,r])
 }
}
walks=[[270.03,-41.4,8,0],[269.37,-33,8,pi],[273.36,-42,4.6,0],[274.78,-30.2,4.03,pi],[270.69,-40,7,0],[275.53,-42.45,3.65,0],[272.55,-33,8,pi],[274.01,-34.94,5.65,0],[329.99,-41,8,0],[330.67,-33,8,pi],[327.66,-41,8,0]]
function animate(t){
 rigI=0;rigN=0
 B5Guide.draw(t,!hideCars)
 people=[]
 const overview=boot.mobile&&size>Math.max(40,R.domElement.height/34)
 function walk(x,z,r,i,phase){people.push([x,z]);if(frustum.intersectsSphere(sphere.set(unit.position.set(x,.86,z),1.45)))person(x,z,r,i,phase,0,overview)}
 routes.forEach((q,i)=>{let [x,z,r,phase]=walker(q,t);walk(x,z,r,i,phase)})
 updateDoors(t);pushRig(!!overview&&!!walkSamples);flush()
}
async function b5Step(label,stage){
 globalThis.R6Health?.watch?.(label)
 meter.textContent=label+' · 준비 중'
 boot.event(LEVEL+'-'+stage)
 await boot.frame()
}
async function startB5(){
 const full=boot.debug
 boot.stats.heavyChecks=full
 const skip=()=>({errors:[],skipped:'debug-only'})
 const fonts=PRINT.labels.map(x=>x.t).join('')
 await Promise.all([500,600,700].map(w=>document.fonts.load(w+' 64px Pretendard',fonts)))
 await Promise.all([document.fonts.ready,B5Atlas.ready])
 await b5Step('바닥과 벽','plan')
 boot.stats.planFrames=0
 // B2 has two lavatory doors opening onto low walls. Upstream wcSign deliberately
 // omits the 1.6 m plaque on 1.2 m walls in the cutaway mode used by its spec.
 game=await DEPT_BUILD.build(T,plan,{walls:LEVEL!=='B2',cameraWalls:true,full,frame:()=>{boot.stats.planFrames++;return boot.frame()}})
 // libm atan2 may differ from the reference runtime by a few ULP on a curved ramp.
 // Snap only indistinguishable rotations. Never change any text or position.
 const angleSnaps=[]
 for(const [i,v] of game.labels.entries()){
  const a=v.rot,b=PRINT.labels[i]?.rot
  if(a!==b&&Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=4*Number.EPSILON*Math.abs(b)){
   angleSnaps.push({i,actual:a,reference:b,delta:Math.abs(a-b)});v.rot=b
  }
 }
 S.add(game.group)
 await b5Step('도면 대조','records')
 const architecture=auditArchitecture(game,SPEC,PRINT,full)
 await b5Step('층별 표지','type')
 const printMesh=buildSigns(game.labels)
 if(full)await b5Step('바닥 검사','floor-check')
 const floor=full?auditMarks(game,MARKS,PRINT,printMesh):skip()
 if(full)await b5Step('표지 검사','type-check')
 const signs=full?signAudit():skip()
 await b5Step('문과 통로','doors')
 buildDoors(game)
 const doorsCheck=full?doorAudit():skip(),gait=full?gaitAudit():skip()
 await b5Step('차량','cars')
 addCars();B5Guide.setup();exhibit(308.65,-10.45,132.3,162.9)
 if(valetFleet14)await valetFleet14.finish()
 await b5Step('조명','lights')
 const field=parkingLight=lightField()
 boot.stats.lighting=[F.canvas.width,F.canvas.height]
 await b5Step('조명','light-upload')
 // This sampler is bound by onBeforeCompile and invisible to material traversal.
 R.initTexture(field)
 boot.stats.maxTexture=Math.max(boot.stats.maxTexture,F.canvas.width)
 boot.stats.uploads++
 await b5Step('석재와 유리','materials')
 finishMaterials(field)
 await b5Step('실내 설비','fixtures')
 const fixtures=buildFixtures()
 await b5Step('보행 동선','paths')
 const paths=buildRoutes(full)
 if(full)await b5Step('주차 안내','guidance')
 const guidance=full?B5Guide.audit():{...skip(),state:DEPT_PGUIDE.state()}
 const errors=[architecture,floor,signs,doorsCheck,gait,fixtures,paths,guidance].flatMap(q=>q.errors)
 window.quality={angleSnaps,level:LEVEL,full,architecture,floor,signs,doors:doorsCheck,gait,fixtures,paths,guidance,cars:parked.length,people:routes.length,errors,pass:!errors.length}
 B5Atlas.status(errors)
 window.b5Quality.parkingLighting=structure.lighting
 flush();baked=batches;batches=new Map;scene=D;staticBatches=baked
}
