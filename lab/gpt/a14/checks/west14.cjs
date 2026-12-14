// Complement to overlap14. Re-run B5 placement and record the installed west upgrade.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const reference=process.argv.includes('--reference')
const src=fs.readFileSync(path.join(__dirname,'overlap14.cjs'),'utf8').split('\nconst levels=[];')[0]
const kit=Function('require','__dirname',src.replace('return output.slice()','global.westFurn14=sandbox.window.DEPT_PARK.FURN[plan.n];return output.slice()')+'\nreturn {read,T,rect,check,boxset,sat,wallsFor,parkingFixtureSurvey,plateTest,root,mark}')(require,__dirname)
const {read,T,rect,check,boxset,sat,wallsFor,parkingFixtureSurvey,plateTest,root,mark}=kit
require(root+'levels/B5.js')
const plan=DEPT_FLOORS.B5,base=parkingFixtureSurvey()(plan),walls=wallsFor('B5')
const inWest=p=>p.x>=267.8&&p.x<=277&&p.y>30.2&&p.y<45
const furniture=base.filter(q=>q.parts.some(inWest))
const source=k=>read('lobby/'+k+'.js')
const install=source('west'),hook=read('lobby/install.py')
assert(hook.includes('hide(faces);out.planters++')&&hook.includes('B5')&&hook.includes('west=makeWest()'))
const match=install.match(/const dir=([.\d]+),pram=\[([.\d]+),(-[.\d]+)\],cart=A.local\(pram\[0\],([.\d]+),pram\[1\],dir\)/)
const [yaw,X,Z,Y]=match.slice(1).map(Number)
const pots=[],sleeves=[]
function sample(x,z,r,h,P){
 let l=Infinity,u=-l,b=0;
 for(const [a,y,c] of P){l=Math.min(l,y);u=Math.max(u,y);b=Math.max(b,Math.hypot(a-x,c-z))}
 assert(Math.abs(b-r)<1e-6&&Math.abs(u-h)<1e-6)
 pots.push({x,z,bottom:l,top:u,radius:r,vertices:P.length})
 const hull=rect(x,-z,0,2*r,2*r,l,u,true)
 const k=furniture.findIndex(q=>q.category==='pot'&&q.parts.some(p=>Math.hypot(p.x-x,p.y+z)<.002))
 if(k>=0){sleeves.push(furniture[k].parts.map(mark));furniture.splice(k,1)}
 furniture.push(boxset([hull],'west-vessel'))
}
let garden=source('planters')
 .replace('function vessel(x,z,r,h,stone){','function vessel(x,z,r,h,stone){const pts=[]; const save=[B.tri,B.quad];B.tri=(...p)=>pts.push(...p.slice(0,3));B.quad=(...p)=>pts.push(...p.slice(0,4));')
 .replace('return [x,h,z]','[B.tri,B.quad]=save;sample(x,z,r,h,pts);return [x,h,z]')
const [workshop,grow,pram]=Function('T','sample',[source('workshop'),garden,source('pram'),'return [westWorkshop,westGarden,westPram]'].join('\n'))(T,sample)
grow(workshop('plants'))
assert.equal(pots.length,5);assert.equal(sleeves.length,2)
const B=workshop('pram')
pram(B.local(X,Y,Z,yaw))
const verts=B.pattern().p
const bound=new T.Box3()
for(let k=0;k<verts.length;k+=3)bound.expandByPoint(new T.Vector3().fromArray(verts,k))
const low=bound.min,high=bound.max;
furniture.push(boxset([rect((low.x+high.x)/2,-(low.z+high.z)/2,0,high.x-low.x,high.z-low.z,low.y,high.y)],'pushchair'))
const details=source('details').split(' const d=doors.find')[0]+'\n}'
const benchDetails=Function('T','LEVEL','DEPT_PARK',details+'\nreturn westDetails')(T,'B5',{FURN:{B5:westFurn14}})
let trims=0
const seen=new Set()
benchDetails({local(x,y,z,a){
 const score=g=>Math.min(...g.parts.map(p=>Math.hypot(p.x-x,p.y+z)))
 const q=furniture.filter(g=>g.category==='bench').sort((p,r)=>score(p)-score(r))[0]
 assert(q&&score(q)<.24&&!seen.has(q))
 seen.add(q)
 const store=(kind,v)=>{const C=workshop('bench'),D=C.local(x,y,z,a)
  D[kind](...v)
  let box=new T.Box3().setFromArray(C.pattern().p),lo=box.min,hi=box.max
  q.parts.push(rect((lo.x+hi.x)/2,-(lo.z+hi.z)/2,0,hi.x-lo.x,hi.z-lo.z,lo.y,hi.y));trims++}
 return {loft(...v){store('loft',v)},box(...v){store('box',v)},blob(){}}
}})
assert(trims>0)
const wall=source('wall'),side=source('side')
const added=[]
const patch=wall.slice(0,wall.indexOf(' const tile='))+'\nconst au=1.23,ay=1.345,aw=1.75,ah=1.435;\n'+wall.slice(wall.indexOf(' function flutes('))
const trim=(x,y,z,w,t,d)=>added.push(boxset([rect(x,-z,0,w,d,y-t/2,y+t/2)],'wall-trim'))
const sheet=(a,b,c,d)=>{
 let box=new T.Box3().setFromPoints([a,b,c,d].map(p=>new T.Vector3(...p)))
 let m=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3())
 trim(m.x,m.y,m.z,s.x,s.y,s.z)
}
const props={box:trim,glow:trim,quad:sheet,fixture:{box(){},glow(){}}}
Function('B',patch+'\n'+side+'\nwestWall(B);westSide(B)')(props)
walls.push(...added)
assert(added.length>40)
const report=check('B5-west',furniture,walls,plateTest(plan.plate),'B5 lobby')
Object.assign(report,{removedPots:sleeves,actualPots:pots,pram:mark(furniture.at(-1).parts[0]),pramVertices:verts.length/3,benchTrimParts:trims,cladding:added.length})
assert.equal(report.objects,13)
assert.equal(report.benchTrimParts,54)
fs.writeFileSync(__dirname+(reference?'/west14.a13.json':'/west14.json'),JSON.stringify(report,null,2))
console.log(report.issues.slice(0,6),report.stats,report.cladding,report.pram)
if(!reference)assert.equal(report.issues.length,0)
