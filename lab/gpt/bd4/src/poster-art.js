// Gemini originals supplied with the project. On Pages only the five replaceable
// slots are revalidated. Offline the HTML carries all thirty maps itself.
const plateData=typeof suppliedArt==='object'?suppliedArt:Object.fromEntries(Array.from({length:30},(_,i)=>[(i<6?"A":"B")+String(i<6?i+1:i-5).padStart(2,"0"),""]));
const customSlots=['B03','B04','B06','B09','B13'],photoUV={},imagesT01={},boardsLoaded={},livePlates=new Set;
const plateCode=(n,kind='B')=>kind+(n<10?'0':'')+n
// Narrow slots and the free right margin below the marquee share the same draw pass.
const paperData=/*@@EXTRAS@@*/{},stampAreas={
 E01:[615,2230,252,756],E06:[1447,2230,252,756],E09:[2279,2230,252,756],E10:[3111,2230,252,756],
 E02:[3390,2222,165,110],E03:[3390,2358,165,55],E04:[3390,2439,165,110],E05:[3390,2575,165,165],E07:[3390,2766,165,165],E08:[3390,2957,168,28]
}
function boardUV(){
 for(let [key,[x,y,w,h]]of Object.entries(stampAreas)){
  let l=(x+.5)/3584,r=(x+w-.5)/3584,t=1-(y+.5)/3072,b=1-(y+h-.5)/3072
  photoUV[key]={x,y,w,h,uv:[[l,b],[r,b],[r,t],[l,t]]}
 }
 for(let k of Object.keys(plateData)){
  let n=+k.substring(1)-1,sign=k[0]==='B',big=!sign&&n<2;
  let x=sign?(n%4)*896+12:big?n*1760+30:57+((n-2)*832)
  let y=sign?floor(n/4)*240+11:big?1458:2230
  let w=sign?872:big?1694:528,h=sign?218:big?726:792
  let l=(x+.5)/3584,r=(x+w-.5)/3584,t=1-(y+.5)/3072,b=1-(y+h-.5)/3072
  photoUV[k]={x,y,w,h,uv:[[l,b],[r,b],[r,t],[l,t]]}
 }
}
boardUV()
async function loadPosters(){
 const host=/^https?:$/.test(location.protocol)
 const A=document.createElement('canvas')
 const scale=renderer?min(1,renderer.capabilities.maxTextureSize/3584):min(1,canvas.getContext('webgl2').getParameter(3379)/3584)
 A.width=round(3584*scale);A.height=round(3072*scale)
 const c=A.getContext('2d',{alpha:false});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.scale(A.width/3584,A.height/3072)
 let originals={...plateData,...paperData},ids=Object.keys(originals)
 async function load(k){
  let a=new Image
  if(host&&customSlots.includes(k)){
   let ctrl=new AbortController,t=setTimeout(()=>ctrl.abort(),3400)
   try{
    let r=await fetch('art/'+k+'.jpg',{cache:'no-cache',signal:ctrl.signal})
    if(!r.ok)throw new Error('fallback')
    let url=URL.createObjectURL(await r.blob())
    try{a.src=url;await a.decode();livePlates.add(k)}finally{URL.revokeObjectURL(url)}
   }catch(e){a=new Image}finally{clearTimeout(t)}
  }
  if(!a.naturalWidth&&!originals[k]){let {x,y,w,h}=photoUV[k];c.fillStyle='#dbd0b7';c.fillRect(x-10,y-10,w+20,h+20);return}
  if(!a.naturalWidth){a.src=originals[k];await a.decode()}
  let {x,y,w,h}=photoUV[k],W=a.naturalWidth,H=a.naturalHeight
  boardsLoaded[k]=[W,H]
  c.drawImage(a,x,y,w,h)
  // Extend the edge texels for several mip levels to avoid colour bleeding.
  let p=10
  for(let i of [0,1]){
   c.drawImage(a,i*(W-1),0,1,H,i?x+w:x-p,y,p,h)
   c.drawImage(a,0,i*(H-1),W,1,x,i?y+h:y-p,w,p)
   for(let j of [0,1])c.drawImage(a,i*(W-1),j*(H-1),1,1,i?x+w:x-p,j?y+h:y-p,p,p)
  }
 }
 await Promise.all(Array.from({length:4},async()=>{while(ids.length)await load(ids.pop())}))
 imagesT01.sheet=A
}
function plateTexture(){
 const t=new T.CanvasTexture(imagesT01.sheet)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true
 t.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy()||1)
 stats.art={count:Object.keys(boardsLoaded).filter(k=>k[0]!=="E").length,paper:Object.keys(boardsLoaded).filter(k=>k[0]==="E").length,atlas:[t.image.width,t.image.height],webSlots:[...livePlates].sort(),anisotropy:t.anisotropy,mips:t.generateMipmaps}
 return t
}
const paperUses={}
function paste(f,u,v,z,w,h,k){
 paperUses[k]=(paperUses[k]||0)+1
 const uv=photoUV[k].uv
 if(k==='E07'){
  const ring=a=>[.465*cos(a),.465*sin(a)]
  for(let i=0;i<24;i++){
   let pts=[[0,0],ring(TAU*i/24),ring(TAU*(i+1)/24)]
   g.emit(pts.map(([x,y])=>f(u+w*x,v,z+h*y)),0xffffff,36,pts.map(([x,y])=>[mix(uv[0][0],uv[1][0],x+.5),mix(uv[0][1],uv[2][1],y+.5)]))
  }return
 }
 g.emit([f(u-w*.5,v,z-h*.5),f(u+w*.5,v,z-h*.5),f(u+w*.5,v,z+h*.5),f(u-w*.5,v,z+h*.5)],0xffffff,36,uv)
}
function photo(f,u,v,z,w,h,k){
 const ps=[f(u-w*.5,v,z-h*.5),f(u+w*.5,v,z-h*.5),f(u+w*.5,v,z+h*.5),f(u-w*.5,v,z+h*.5)]
 g.emit(ps,0xffffff,36,photoUV[k]?.uv)
 if(typeof surveyEdges!=='undefined'&&surveyEdges&&surveyEdges.art)surveyEdges.art.push([k,activeLot?.id||'T01',f.a,[...f(u,v,z)],w,h])
}
