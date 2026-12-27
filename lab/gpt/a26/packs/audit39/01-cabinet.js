// Remove overlapping faces at the joints, leaving the outer envelope intact.
;(function(G){
 const Q=G.Audit39
 if(!Q?.enabled)return
 Q.cabinet=(q,w,d,h)=>{
  if(q.kind!=='shelf'||!/직원 수납/.test(q.label)||!(w>.24&&d>.21&&h>.36))return null
  // Inside span between the two 40 mm side panels. The 32 mm back
  // board and the inset shelf have separate front planes.
  return {width:w-.080,depth:d-.034,tape:d*.3975+.0024,label:d*.3975+.0028}
 }
})(globalThis)
