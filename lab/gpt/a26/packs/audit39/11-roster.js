;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const seen=new Set()
Q.onShift=(k,m,list,context,locals,local)=>{
 const service=G.Service38A3
 if(!service?.enabled){locals(k,m,list,local);return}
 const crew=[],working=service.collect(k,m,crew,context)
 const i=list.length
 locals(k,m,list,local,working)
 for(let j=list.length-1;j>=i;j--){
  const a=list[j],id=a.staffId??(a.id>=900000?a.id-900000:null)
  if(id!=null&&working.has(id))list.splice(j,1)
 }
 for(const p of crew){
  if(!list.some(a=>a.id===p.id))list.push(p)
 }
}
const shift=C.shift
C.shift=(f,t)=>f?.key==='B1'&&G.Service38A3?.enabled&&G.Day33?[]:shift(f,t)

})(globalThis)
