function makeStage(){
 const stone=mat(0xe6dfd2),brass=mat(0xc5a167,.28,.45),oak=mat(0x855940)
 const tile=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#f3ede1';c.fillRect(0,0,w,h)
  let s=431,ran=()=>((s=(s*16807)%2147483647)/2147483647)
  for(let i=0;i<50000;i++){c.fillStyle=i%2?'#8a6a4510':'#fffcf922';c.fillRect(w*ran(),h*ran(),ran()*4,ran()*2)}
  for(let x of [0,512]){c.fillStyle='#d4cdbe';c.fillRect(x,0,2,h);c.fillRect(0,x,w,2)
   c.fillStyle='#fffbee';c.fillRect(x+2,0,2,h);c.fillRect(0,x+2,w,2)}
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(1.5,1.5);tile.offset.set(.14,.25)
 platform=group(scene,'Stone turntable')
 const top=mat(0xffffff,.74,.01,{map:tile})
 let base=cylinder(platform,stone,0,-23,0,831,827,42,96)
 cylinder(platform,brass,0,-48,0,826,823,10,96)
 cylinder(platform,stone,0,-61,0,818,812,17,96)
 let surf=add(platform,new T.CircleGeometry(831,96),top);surf.rotation.x=-PI/2
 const haze=texture(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,1,64,64,64)
  for(let [t,v] of [[0,.88],[.16,.77],[.38,.43],[.69,.12],[1,0]])g.addColorStop(t,'rgba(50,34,30,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function shade(p,x,y,z,w,h,alpha){
  let s=plane(p,unlit(0xffffff,{map:haze,opacity:alpha,transparent:true,depthWrite:false}),x,y,z,w,h)
  s.rotation.x=-PI/2;s.receiveShadow=s.castShadow=false;return s
 }
 shade(platform,0,-71,0,2150,2140,.34);shade(platform,0,.8,35,720,560,.22)
 footprints=[0,1].map(()=>shade(platform,0,2,0,155,302,.68))
 const fixture=group(scene,'Display · walnut & limestone')
 let rose=mat(0xa1655f,.48,.08),petal=mat(0xe2b8ac,.36,.07),bone=mat(0xfff0d9,.46,.08)
 cube(fixture,oak,-427,465,316,409,868,246)
 cube(fixture,brass,-427,32,316,392,57,237)
 for(let i=0;i<25;i++){let x=-621+i*16
  for(let z of [192,440])cube(fixture,mat(i%3===1?0xa17454:0xac7959),x,456,z,12,794,9)}
 for(let i=0;i<15;i++)for(let x of [-632,-222])cube(fixture,oak,x,455,204+i*16,8,790,12)
 cube(fixture,brass,-427,873,316,442,13,303)
 cube(fixture,stone,-427,905,316,459,50,318)
 shade(fixture,-427,1,316,700,480,.42)
 function jar(parent,x,y,z,m=petal,r=27.5){
  let part=group(parent,'Cosmetic');part.position.set(x,y,z)
  cylinder(part,m,0,-12,0,r,r,56,32)
  cylinder(part,bone,0,-41.5,0,r,r-2,3,32)
  cylinder(part,brass,0,18,0,r,r,4,32)
  cylinder(part,bone,0,31,0,r-.5,r-.5,22,32)
  cylinder(part,bone,0,42.5,0,r-1.5,r-.5,1,32)
  cylinder(part,brass,0,-19,0,r+.45,r+.45,2.5,32)
  return part
 }
 const held=jar(fixture,-275,973,289,rose),under=shade(fixture,0,931,0,104,100,.48)
 for(let i=0;i<3;i++){
  let x=-617+68*i
  jar(fixture,x,973,387,i===0?rose:petal);shade(fixture,x,931,387,107,109,.32)
 }
 for(let i=0;i<2;i++){
  let x=-586+i*65
  cube(fixture,i?petal:bone,x,1014,236,54,168,55)
  cube(fixture,brass,x,1070,236,55,5,56)
  cylinder(fixture,rose,x,989,303,22,22,118,28);cylinder(fixture,brass,x,1053,303,16,16,12,22)
  cylinder(fixture,bone,x,1077,303,15,15,36,22)
 }
 const parts=group(fixture,'fixed');for(let o of fixture.children.slice())if(o!==held&&o!==under&&o!==parts)parts.add(o)
 batchRigid(parts);batchRigid(held)
 // Front-facing counter, near edge z=276 mm. The shoe tip clears the wood fascia.
 parts.rotation.y=PI;parts.position.set(-457,0,751)

 display=(mode,time,data,view)=>{
  platform.visible=!view.bare;fixture.visible=mode==='stock'&&!view.personOnly
  tile.offset.y=.25-(mode==='walk'?time*1080/sizes.walk*1.5/1662:0)
  if(fixture.visible){
   held.position.copy(data.jar);under.position.set(data.jar.x,931,data.jar.z)
   under.material.opacity=.5-.44*data.lift
  }
  for(let i=0;i<2;i++){
   let [x,y,z]=data.feet[i],s=footprints[i];s.position.set(x,1.4,z+39)
   s.rotation.z=model.userData.legs[i].shoe.rotation.y;s.material.opacity=.68*sat(1-(y-95)/80)
  }
 }
}
