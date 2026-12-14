// Run after the requested level is ready in debug mode. No screenshots.
module.exports=async function(page){
 return await page.evaluate(()=>{
  const B=window.B5,G=B.b5Guide,L=B.level,cap={B5:265,B4:264,B3:347,B2:139}[L],valet=L==='B2'
  const result={level:L,capacity:cap,errors:[],frames:0,spaces:0,lights:0,faces:0,bodies:0,outdoor:0,samples:[]}
  const check=(test,msg)=>{if(!test&&result.errors.length<20)result.errors.push(msg)}
  const old=readPose(),time=b5Time,st=G.raw().state
  const lamps={free:'#3BFF7A',full:'#FF3B30',special:'#4D8DFF'}
  const pose=G.views.accessible
  const cases=G.timeline.flatMap(x=>['reverse','parked','depart'].map(k=>({t:x[k],num:x.name,k})))
  for(let i=0;i<24;i++)cases.push({t:(i+.37)*G.period/24})
  try{
   check(B.capacity===cap&&st.stalls.length===cap&&st.F.n===L,'level identity')
   const matrix=new THREE.Color()
   for(const {t,k,num} of cases){
    B.shot(pose,t)
    syncVacancies(t)
    const info=G.inspect(),raw=G.raw()
    const cars=raw.parked.concat(raw.moving).map(o=>[o.elements[12],o.elements[14]])
    const zones={},log=L+' @ '+t.toFixed(3)+' '
    result.frames++;result.bodies+=cars.length
    check(!info.errors.length,log+info.errors.join(' / '))
    check(cars.length===({B5:176,B4:174,B3:231,B2:85}[L]+3)&&raw.moving.length===3,log+'body count')
    check(valet?(!info.lights.length&&!st.lights.length&&!st.mesh&&!raw.sensors):(info.lights.length===cap&&st.mesh.count===cap),log+'lamp count')
    let free=0,condition=null
    const byID=new Map
    for(let i=0;i<cap;i++){
     const light=(valet?st.stalls:st.lights)[i],q=raw.stalls.find(s=>Math.hypot(s.c[0]-light.c[0],s.c[1]-light.c[1])<.001)
     if(!q){check(false,log+'missing stall '+i);continue}
     const parked=cars.filter(p=>(q.c[0]-p[0])**2+(q.c[1]-p[1])**2<.09).length
     const expected=parked?lamps.full:q.type==='장애인'?lamps.special:lamps.free
     let color=null
     if(valet){
      check(light.t==='발렛'&&q.type==='발렛'&&light.occ===!!parked,log+'valet space '+q.num)
     }else{
      st.mesh.getColorAt(i,matrix)
      color='#'+matrix.getHexString().toUpperCase()
      check(color===expected&&!!light.q.occ===!!parked,log+'lamp '+q.num)
      result.lights++
     }
     check(!byID.has(q.num)&&parked<=1,log+'unique space '+q.num)
     byID.set(q.num,color)
     if(!parked){free++;zones[q.num[0]]=(zones[q.num[0]]||0)+1}
     if(q.num===num)condition={color,parked:!!parked,type:q.type||'일반'}
     result.spaces++
    }
    check(info.free===free&&B.free===free&&vacancy(t,L)===free,log+'free')
    check(st.signs.length===(valet?1:49)&&st.smesh.visible&&st.tex.image===st.cv,log+'signs')
    for(const face of st.signs){
     const floor=face.kind==='floor',n=floor?free:(zones[face.zone]||0)
     const ink=face.ink,stamp=ink.at(-1)
     if(floor)check(ink[0].text===L,log+'floor label')
     if(valet)check(floor&&face.valet&&ink[1].text==='발렛'&&ink[1].color.toUpperCase()==='#C9AE7C',log+'valet caption')
     check(stamp.text===(n?(floor?String(n):'빈자리 '+n):'만차')&&stamp.color.toUpperCase()===(n?lamps.free:lamps.full),log+'sign '+face.zone)
     result.faces++
    }
    for(const [i,name] of ['B2','B3','B4','B5'].entries()){
     check(yard.stat.board[i]===(name===L?free:vacancy(t,name)),log+'outside '+name)
     result.outdoor++
    }
    if(num){
     check(condition&&condition.parked===(k==='parked'),log+'parking transition '+num)
     result.samples.push({t,num,phase:k,...condition,free,zones,board:yard.stat.board.slice(0,4)})
    }
   }
   check(result.samples.length===6&&(valet?result.samples.every(v=>v.color===null):new Set(result.samples.map(v=>v.color)).size===3),'parking transitions and lamp policy')
   check(!R.getContext().getError(),'WebGL')
  }catch(e){result.errors.push(e.message)}
  finally{B.shot(old,time);syncVacancies(time)}
  result.pass=result.errors.length===0
  return result
 })
}
