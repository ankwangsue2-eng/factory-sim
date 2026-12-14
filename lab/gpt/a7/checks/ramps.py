"""Run from any directory. Prints a JSON report on stdout. Python 3 + Node.js.

The game stores ramp control points as (X,Z,absolute height). Its renderer
generates float32 (X,local height,Z) meshes. Check both source and mesh.
The B3 side of the connections to B2 is retained, without loading a B2 plan.
"""
from pathlib import Path
import hashlib, json, math, struct, subprocess, sys

ROOT=Path(__file__).resolve().parents[1]
FLOORS=('B5','B4','B3')

def need(ok,context):
    if not ok:
        raise ValueError(context)

def floor(n):
    src=ROOT/'levels'/(n+'.js')
    if not src.exists() and n=='B5':
        src=ROOT/'B5/src/game/B5.js'
    s=src.read_text(encoding='utf8')
    return json.JSONDecoder().raw_decode(s[s.index('={"n"')+1:])[0]

def knots(r):
    pts=r['pts']
    q=[pts[0]]
    for b,c in zip(pts[1:],pts[2:]):
        a=q[-1]
        u=(b[0]-a[0],b[1]-a[1])
        v=(c[0]-b[0],c[1]-b[1])
        turn=abs(math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))
        l,m=math.hypot(*u),math.hypot(*v)
        grade=abs((b[2]-a[2])/max(l,1e-6)-(c[2]-b[2])/max(m,1e-6))
        if turn>.105 or grade>.003 or l>30:
            q.append(b)
    return q+[pts[-1]]

def covered(slab,x,z):
    inside=False
    for ring in slab:
        for i,a in enumerate(ring):
            b=ring[i-1]
            if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]:
                inside=not inside
    return inside

def panels(f,q):
    slabs=f['park']['floor'] or f['plate']
    for i,(a,b) in enumerate(zip(q,q[1:])):
        lo=min(a[2],b[2])-f['y']
        hi=max(a[2],b[2])-f['y']
        x,z=((a[j]+b[j])/2 for j in [0,1])
        if lo<-6.2 or hi>f['h']-.35:
            continue
        if (lo+hi)/2<=-.3 and any(covered(s,x,z) for s in slabs):
            continue
        yield i

def local32(height,base):
    return base+struct.unpack('<f',struct.pack('<f',height-base))[0]

def check(floors,mesh):
    routes=[]
    for hi,lo in (('B4','B5'),('B3','B4')):
        upper,lower=floors[hi],floors[lo]
        need(upper['yb']==lower['y'] and lower['ya']==upper['y'],lo+' vertical adjacency')
        need(abs(upper['y']-lower['y']-lower['h'])<1e-8,lo+' floor height')
        for way in ('up','down'):
            start,end=(lo,hi) if way=='up' else (hi,lo)
            name=way[0].upper()+start[1]+end[1]
            def route(f):
                group=[r for r in f['park']['rampList'] if r['id']==name]
                need(len(group)==1,name+' record count')
                return group[0]
            r=route(upper)
            need(r==route(lower),name+' coordinate, width or grade mismatch')
            need((r['lo'],r['hi'],r['way'])==(lo,hi,way),name+' direction')
            need(r['kind']=='spiral' and r['w']==10.9 and r['r_mid']==12,name+' profile')
            need((r['y_hi'],r['y_lo'],r['rise'])==(upper['y'],lower['y'],lower['h']),name+' elevation')
            pts=r['pts']
            need(pts[0]==r['start']+[floors[start]['y']] and pts[-1]==r['end']+[floors[end]['y']],name+' endpoints')
            length=0
            for a,b in zip(pts,pts[1:]):
                s=math.dist(a[:2],b[:2])
                need(s>0 and (b[2]-a[2])*(1 if way=='up' else -1)>0,name+' monotonicity')
                length+=s
            need(abs(r['L']-length)<=.051,name+' rounded length')
            q=knots(r)
            part={}
            for f in (lower,upper):
                key=f['n']
                part[key]=set(panels(f,q))
                got=next(z for z in mesh[key]['paths'] if z['id']==name)
                need(sorted(part[key])==got['drawn'] and len(q)-1==got['panels'],name+' independently computed clip')
                need((got['from'],got['to'],got['grade'])==(pts[0],pts[-1],r['g']),name+' mesh endpoint or grade')
            both=part[lo]&part[hi]
            need(part[lo]|part[hi]==set(range(len(q)-1)),name+' missing panel')
            need(len(both)>0,name+' adjacent view has no common segment')
            dz=max(abs(local32(q[i+j][2],lower['y'])-local32(q[i+j][2],upper['y'])) for i in both for j in [0,1])
            need(dz<.000001,name+' submicron representation error')
            routes.append(dict(id=name,start=start,end=end,way=way,width=r['w'],length=r['L'],rise=r['rise'],
                               grade=r['g'],fromXYZ=[pts[0][0],pts[0][2],pts[0][1]],toXYZ=[pts[-1][0],pts[-1][2],pts[-1][1]],
                               points=len(pts),panels=len(q)-1,shared=len(both),missing=0,planDeltaM=0,localFloat32DeltaM=dz))
    return routes

# Use upstream three.js + dept_build.js, without a browser, textures or renderer.
# Keep checkRamps7 identical to the version in the single-file viewer. Exercise
# its failure branches by changing one real rendered vertex, path or pit at a time.
NODE=r"""
const fs=require('node:fs'), T=require('./B5/src/three.js')
global.window=global
for(const n of ['B5','B4','B3']){
 const path='./levels/'+n+'.js'
 require(fs.existsSync(path)?path:'./B5/src/game/'+n+'.js')
}
const src=fs.existsSync('./levels/dept_build.js')?'./levels/':'./B5/src/game/'
const DEPT_BUILD=require(src+'dept_build.js')
require(src+'dept_park.js')
const template=fs.readFileSync('./src/source/dept.js','utf8')
const pitCode=template.slice(template.indexOf('const PIT=['),template.indexOf('const PITM='))
 .replace('scene.add(pit)','S.add(pit)').replace('scene.remove(pit)','S.remove(pit)')
const inspect=fs.readFileSync('./B5/src/ramp7.js','utf8')
function run(LEVEL){
 const plan=DEPT_FLOORS[LEVEL],game=DEPT_BUILD.build(T,plan,{walls:true,cutWalls:true})
 const boot={debug:true}, S=new T.Scene(),PITM=new T.MeshLambertMaterial()
 S.add(game.group)
 window.b5Quality={errors:[],pass:true}
 const probe=eval(pitCode+'\n'+inspect+'\nsetupRamps7();({pit,checkRamps7})')
 const report=window.b5Quality.ramps
 const rejected={}
 function change(key,test,undo){
  test()
  try{rejected[key]=probe.checkRamps7(report.bottom).errors.length>0}
  finally{undo()}
 }
 const link=game.nav.links.find(l=>l.k==='ramp'),grade=link.g
 change('linkGrade',()=>{link.g+=.01},()=>{link.g=grade})
 const pp=probe.pit.geometry.attributes.position,y=pp.getY(24)
 change('coveringPit',()=>pp.setY(24,plan.y-.05),()=>pp.setY(24,y))
 const deck=[]
 game.group.traverse(o=>{
  const a=o.geometry?.attributes
  if(!a?.tid)return
  for(let i=0;i<a.tid.count;i+=3)if(a.tid.getX(i)===5){
   const p=a.position
   if(Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))-Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))>.05)
    deck.push([p,i,p.getY(i)])
  }
 })
 change('wrongSlopes',()=>deck.forEach(([p,i,y])=>p.setY(i,y+.05)),()=>deck.forEach(([p,i,y])=>p.setY(i,y)))
 const back=probe.checkRamps7(report.bottom)
 if(back.errors.length)throw Error('Restored geometry mismatch')
 return {...report,rejected}
}
console.log(JSON.stringify(Object.fromEntries(['B5','B4','B3'].map(k=>[k,run(k)]))))
"""

def main():
    native=subprocess.run(['node','-'],input=NODE,cwd=ROOT,encoding='utf8',stdout=subprocess.PIPE,check=True)
    mesh=json.loads(native.stdout.strip().splitlines()[-1])
    for key,m in mesh.items():
        need(not m['errors'],key+' actual triangles '+str(m['errors'][:3]))
        need(all(m['rejected'].values()),key+' mutation not detected')
    paths=check({n:floor(n) for n in FLOORS},mesh)
    summary=dict(passed=True,units='m',graph='B5 <-> B4 <-> B3',
                 pairs=len(paths),sharedPanels=sum(r['shared'] for r in paths),
                 panels=sum(r['panels'] for r in paths),points=sum(r['points'] for r in paths),
                 maxLocalFloat32DeltaM=max(r['localFloat32DeltaM'] for r in paths),
                 mismatches=0,paths=paths,mesh=mesh,
                 checkerSHA256=hashlib.sha256((ROOT/'B5/src/ramp7.js').read_bytes()).hexdigest())
    sys.stdout.write(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')

if __name__=='__main__':
    main()
