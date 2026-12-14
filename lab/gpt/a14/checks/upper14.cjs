// node checks/upper14.cjs. Exercise actual R14 mesh vertices, not only bounding boxes.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..')
global.window=global;global.T=require(path.join(root,'B5/src/three.js'));global.V=T.Vector3
const read=p=>fs.readFileSync(path.join(root,p),'utf8')
require(path.join(root,'src/source/jyp_data.js'))
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={createElement:()=>({getContext:()=>fake})}
global.innerWidth=1680;global.innerHeight=960
const parts=['plan','kit','finish12','batch','section12','wc13','decor13','cutview12'].map(k=>read('cinema/'+k+'.js'))
const [create,section,floors,trim]=new Function(parts.join('\n')+'\nreturn [kit11,section12,sectionFloors12,cutGlazing17]')()
const issues=[],rows=[],verify=(x,err)=>{if(!x)issues.push(err)}
const {abs,min,max,hypot}=Math,round=v=>+v.toFixed(5)
function rim(){
 const D=JYP_DATA,base=D.levels[16],south=min(...floors[16].plate.flat().map(p=>p[1]))
 const jyp=read('src/source/jyp.js').split(/\r?\n/).filter(line=>/^function (Acc\(|toGeo\(|nrm2\()/.test(line)).join('\n')
 const quad=read('src/source/jyp.js').split('function quad(')[1].split('const mesh=')[0]
 const make=new Function('D','T',jyp+'\nfunction quad('+quad+'\nconst LV=D.levels,RR=D.rimR,ROOF_ZD=Math.max(...D.outer.map(p=>p[2]))-1.2,HT=ROOF_ZD+1.2,trace={};\n'+read('src/facade_joints.js')+'\nlet a=Acc();rimBehind(a);return toGeo(a)')
 const g=make(D,T),p=g.attributes.position,clip=trim(g,base,south),ids=new Set(clip.index.array)
 const out={boundaryWorldZ:18-south,originalTriangles:p.count/3,remainingTriangles:ids.size/3,westRemoved:0,eastRemoved:0,remainingBeyondSlab:0}
 for(let i=0;i<p.count;i+=3){
  if(!ids.has(i)){out[p.getX(i)<40?'westRemoved':'eastRemoved']++;continue}
  if(max(p.getZ(i),p.getZ(i+1),p.getZ(i+2))> -south+.002)out.remainingBeyondSlab++
 }
 verify(!g.index&&out.westRemoved>0&&out.eastRemoved>0&&!out.remainingBeyondSlab&&out.remainingTriangles>0,'17F glass cut')
 return out
}
function seams(m){
 const p=m.geometry.attributes.position,seen=new Map()
 const v=i=>[p.getX(i),p.getY(i),p.getZ(i)].join('/')
 for(let i=0;i<p.count;i+=3)for(let j=0;j<3;j++){
  let k=[v(i+j),v(i+(j+1)%3)].sort().join(';')
  seen.set(k,(seen.get(k)||0)+1)
 }
 return [...seen.values()].filter(v=>v!==2).length
}
function points(m){
 m.updateMatrix()
 const p=m.geometry.attributes.position
 return Array.from({length:p.count},(_,i)=>new V().fromBufferAttribute(p,i).applyMatrix4(m.matrix))
}
for(let f=13;f<=17;f++){
 const level=f+'F',C=create(level),s=section(C,level),group=C.groups.slice.children,upper=C.groups.sliceLid.children
 const d=floors[f-1],walls=group.filter(m=>m.userData.divider13)
 const info={level,doors:d.doors.length,seats:C.decorMetrics.totalSeats}
 if(f<17){
  const a=group.find(m=>m.userData.ribs14),b=upper.find(m=>m.userData.ribs14)
  const ribs=a.userData.ribs14,high=b.userData.ribs14
  let minRun=Infinity,breaks=0
  for(let i=0;i<ribs.length;i++){
   for(let k=0;k<2;k++)if(ribs[i][3-k].some((v,s)=>abs(v-high[i][k][s])>1e-6))breaks++
   if(!i)continue
   const [x,,z]=ribs[i][0],[u,,w]=ribs[i-1][0],l=hypot(x-u,z-w)
   for(let r of [ribs,high])for(let j=0;j<4;j++){
    const [X,,Z]=r[i][j],[U,,W]=r[i-1][j]
    minRun=min(minRun,((X-U)*(x-u)+(Z-W)*(z-w))/l)
   }
  }
  Object.assign(info,{segments:ribs.length-1,openEdges:seams(a)+seams(b),cutMismatches:breaks,minForwardRun:round(minRun)})
  verify(!info.openEdges&&!breaks&&minRun>0,level+' roof fold or gap')
 }
 if(f<=15){
  const sloped=walls.filter(m=>abs(Math.sin(m.rotation.y))>.22&&abs(Math.sin(m.rotation.y))<.24&&(m.position.x<13||m.position.x>67)&&-m.position.z>59.6&&-m.position.z<61.6)
  info.splays=sloped.length
  info.minSplayGap=round(min(...sloped.flatMap(m=>points(m).map(p=>-p.z-18-(f===13?41.65:41.8)))))
  const full=walls.filter(m=>abs(18+m.position.z+(f===13?41.6:41.7))<.0001&&abs(Math.sin(m.rotation.y))<1e-5&&m.position.x<13)
  info.westReturns=full.length
  verify(full.length===1&&sloped.length>=2&&info.minSplayGap>=-.001&&info.minSplayGap<.01,level+' classroom edge')
 }else if(f===16){
  const tee=walls.find(m=>abs(m.position.x-16.89)<.001)
  info.teeGap=round(min(...points(tee).map(p=>-p.z-18))-39.936)
  const bar=C.decorAudit.filter(([k,x,y])=>k==='counter'&&x>329&&y<41)
  info.barGap=round(min(...bar.map(([,x,y,a,w,d])=>y-d*.5))-39.936)
  verify(info.teeGap>0&&info.teeGap<.01&&bar.length===2&&info.barGap>.02,'16F bar or partition')
 }else info.glass=rim()
 rows.push(info)
}
fs.writeFileSync(path.join(__dirname,'upper14.json'),JSON.stringify({units:'metres',rows,issues},null,2))
console.log(rows,issues)
if(issues.length)process.exitCode=1
