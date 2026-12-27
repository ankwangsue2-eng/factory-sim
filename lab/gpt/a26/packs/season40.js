/* One clock and one climate per visit. Floor scenes are weak keys, never a retained itinerary. */
;(function(G){
'use strict'
if(G.Season40)return
const names=['봄','여름','가을','겨울'],rise=[381,318,411,465],set=[1135,1197,1085,1035]
const idx=()=>{const i=names.indexOf(G.ANS_SEASON);return i>=0?i:1}
function sunlight(m,i=idx()){
 const x=(m%1440+1440)%1440
 return x<rise[i]-22||x>=set[i]+24?2:x<rise[i]+28||x>=set[i]-42?1:0
}
const env=new WeakMap(),overcast={value:0}
let rev=0,climate='',busy=false
function sync(force=false){
 if(busy)return
 const weather=G.Weather35?.now(),next=idx()+'/'+(weather?.kind||'맑음')
 if(!force&&next===climate)return
 busy=true
 try{
  climate=next;rev++
  overcast.value=weather?.snow ? .91 : weather?.rain ? 1 : 0
  G.ANS_WARDROBE?.world?.sync?.()
  G.Identity36?.current?.dress40?.()
  G.SeasonStore40?.sync()
  G.CourtRain38?.tick?.(0,weather)
  G.Day33?.sync?.(false)
  G.ANSSeason34?.refresh40?.()
 }finally{busy=false}
}
function inside(C,day,dark){
 if(!C||dark)return
 const i=idx(),f=overcast.value
 const v=day===2?[0xffe7d1,0xffe1c1,0xffd7ab,0xffcf9f]:day===1?[0xffb386,0xffc388,0xff914e,0xffa18c]:[0xffe2d5,0xfff6dc,0xffce98,0xc9ddff]
 const c=new G.THREE.Color(v[i]).lerp(new G.THREE.Color(0xced9ec),f*.4)
 C.keyLamp?.color.lerp(c,day===2?.23:.64)
 C.env?.color.lerp(c,day===2?.09:.17)
 if(C.keyLamp)C.keyLamp.intensity*=1-.13*f
}
function changed(obj){
 if(!obj||env.get(obj)===rev)return false
 env.set(obj,rev);return true
}
// The same roof plant geometry also belongs to the rain pass. Always derive
// the final wet tint from its immutable dry sample, never from the previous tint.
function garden40(g,id,rgb,wet,reset){
 const a=g.attributes.color.array,pos=g.attributes.position,normal=g.attributes.normal
 const j=idx()
 for(let k=0;k<id.length;k++){
  const b=id[k],n=b/3,y=pos.getY(n),u=pos.getX(n),v=pos.getZ(n)
  const wave=Math.sin(1.84*u+1.13*v)+.4*Math.cos(y*7.46+v*.58)
  let r=rgb[3*k],green=rgb[3*k+1],blue=rgb[3*k+2]
  const d=Math.min(1.15,.41+green*1.65)
  const top=normal?normal.getY(n)>.24:true
  if(!reset){
   if(!j){
    if(top&&wave>.02){r=.91*d;green=(.41+.12*wave)*d;blue=.542*d}
    else{r=.227*d;green=.437*d;blue=.058*d}
   }else if(j===1){r*=.64;green*=.89;blue*=.79}
   else if(j===2){
    const w=Math.min(1,Math.max(0,.48+wave*.42))
    r=d*(.63+.27*w);green=d*(.044+.342*w*w);blue=d*(.016+.019*w)
   }else{
    r=d*(top?.81:.255);green=d*(top?.87:.194);blue=d*(top?.932:.128)
   }
  }
  a[b]=r*(1-.46*wet);a[b+1]=green*(1-.36*wet);a[b+2]=blue*(1-.29*wet)
 }
 g.attributes.color.needsUpdate=true
}

G.Season40={garden40,names,idx,rise,set,sunlight,overcast,inside,changed,sync,get version(){return rev}}
})(globalThis)
