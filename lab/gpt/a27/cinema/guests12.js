// A few of the cinema's original visitors. Resolve every pose against a real
// chair or beanbag. The coordinates below only select a seat, never create one.
function guests12(C,{exterior=false,floor=4}={}){
 C.guests12=[]
 C.guestMetrics={placed:0,visible:0,triangles:0}
 C.layer('roof')
 return null
}
