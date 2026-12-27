// These fittings follow the locations of the actual seats and paired door sensors.
function westDetails(B){
 const gold=0xc6a672,edge=0x9b7d52,velvet=0x766049
 for(const s of DEPT_PARK.FURN[LEVEL]){
  if(s.k!=='bench'||s.x>273||s.z> -31||s.z< -42)continue
  const q=B.local(s.x,0,s.z,Math.atan2(s.nx,s.nz))
  const pad=s.x<269?0x575c50:0x975635,corner=s.x<269?0x838570:0xaf7852
  // Stitched leather seat split at two seams, arm caps and load-bearing rails.
  for(const p of [-.57,0,.57]){
   q.loft([[.458,.276,.171,.034,p,.15],[.502,.286,.183,.034,p,.165],[.519,.267,.168,.034,p,.18]],pad,8)
   q.box(p,.506,.211,.52,.006,.005,corner)
  }
  q.box(0,.864,-.17,1.80,.012,.05,edge)
  q.box(0,.406,.174,1.76,.018,.017,gold)
  q.box(0,.704,-.136,1.7,.235,.028,pad)
  q.box(0,.8,-.119,1.67,.006,.006,corner)
  for(const sign of [-1,1]){
   const x=sign*.86
   q.box(x,.557,.168,.037,.22,.04,edge)
   q.box(x,.561,-.146,.036,.23,.035,edge)
   q.box(x,.681,.015,.059,.044,.394,0x65412e)
   q.box(x,.659,.014,.053,.01,.389,gold)
   for(const z of [-.14,.14])q.blob(.75*sign,z,.185,.12,.61)
  }
  q.blob(0,0,1.4,.49,.64)
 }
 const d=doors.find(o=>o.sensors?.some(([x,z])=>Math.abs(x-276.9)<.01&&z===-36.5))
 const [[outside,Z],[inside]]=d.sensors,X=(inside+outside)/2
 const dk=0x464248,brass=0xa18b6c
 const v=B.local(X,0,Z)
 // A recessed ribbed insert follows the game's 2.9 × 1.7 m vestibule mat.
 v.box(0,.014,0,1.69,.002,2.89,brass)
 v.box(0,.016,0,1.638,.002,2.842,0x837a6f)
 for(let i=-18;i<=18;i++){
  const x=.044*i
  v.quad([x-.008,.018,1.414],[x+.008,.018,1.414],[x+.008,.018,-1.414],[x-.008,.018,-1.414],i%3?0x474347:0x504848)
 }
 for(let s of [-1,1]){
  v.box(0,.018,.942*s,1.63,.003,.018,brass)
  v.box(0,2.688,s*1.7,2.4,.012,.035,0xd8b77d)
  v.box(0,.132,s*1.7,2.196,.028,.027,edge)
  for(let a of [-1,1])v.box(1.11*a,1.34,s*1.7,.03,2.606,.032,brass)
  v.box(0,1.098,1.7*s,2.19,.009,.009,0xd6c4aa)
  for(let j=-11;j<=11;j++){
   const x=j*.093,z=1.703*s
   v.quad([x-.024,1.12,z],[x+.024,1.12,z],[x+.024,1.16,z],[x-.024,1.16,z],0xe5dbc6)
  }
 }
 for(let x of [outside,inside]){
  const m=B.local(x,0,Z)
  m.box(0,2.63,0,.218,.02,3.16,brass)
  m.box(0,2.642,0,.187,.008,3.13,dk)
  for(let k of [-1,1]){
   m.box(.112*k,2.567,0,.009,.021,3.142,gold)
   m.box(.112*k,2.329,0,.01,.03,3.14,brass)
   m.box(.126*k,2.41,0,.035,.07,.295,dk)
   m.box(.15*k,2.41,0,.036,.039,.166,0x252327)
   m.glow(.172*k,2.408,.06,.009,.012,.02,0xa5e6e0)
   m.box(0,.088,1.54*k,.126,.16,.089,brass)
   m.blob(0,1.54*k,.16,.155,.54)
  }
 }
 // Pay kiosks, the directory and both sides of the vestibule cast short contact shadows.
 for(let [x,z,w] of [[268.32,-33.7,.68],[268.32,-34.45,.68],[268.24,-35.65,.42],[268.18,-37.35,.82]]){
  B.blob(x,z,.64,w,.78);B.blob(x+.13,z,.52,w*1.24,.41)
 }
}
