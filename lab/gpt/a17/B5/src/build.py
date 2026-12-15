"""Build the offline viewer from the frozen inputs with Python 3."""
from pathlib import Path
from base64 import b64encode
from doorpatch import patch
from parallel import parallel
from stages import stages
import hashlib
s=Path(__file__).resolve().parent
read=lambda f:(s/f).read_text(encoding='utf-8-sig')
font='<style>@font-face{font-family:Pretendard;src:url(data:font/woff2;base64,'+b64encode((s/'P.woff2').read_bytes()).decode()+') format("woff2");font-weight:100 900;font-display:block}</style>'
def script(code):
 return '<script>\n'+code.replace('</script','<\\/script')+'\n</script>\n'
# R14. Fit the planted dividers beside both groups of armchairs. Narrow
# the east check-in kiosk without moving its screen or labels.
# The in-memory survey and the release use exactly these same substitutions.
import json
fits14=json.loads(read('fit14.json'))
def fit14(kind):
    text=read('game/dept_'+kind+'.js')
    for old,new in fits14[kind]:
        if text.count(old)!=1:
            raise RuntimeError('R14 placement anchor changed: '+old)
        text=text.replace(old,new)
    return text
build,park=patch(fit14('build'),fit14('park'))
build=stages(build)
# The read-only source snapshot contains the original text painter. Only the
# executable patch replaces it, keeping all quad coordinates and UVs intact.
png=(s/'ans.png').read_bytes()
sha=hashlib.sha256(png).hexdigest()
if sha!='9e0afc18cc18341facb70717b63c4780a23f1a9a6dd94654d9383939cb3392a6':
 raise ValueError('The approved embedded B5 logo PNG has changed')
atlas=read('atlas.js').replace('__ANS_PNG__',b64encode(png).decode('ascii')).replace('__ANS_SHA__',sha)
begin=park.index("const cv=document.createElement('canvas');cv.width=1024;cv.height=512;",park.index('function logoTex(T)'))
end=park.index('map=new T.CanvasTexture(cv);',begin)
park=park[:begin]+'const cv=B5Atlas.draw();'+park[end:]
# Keep the seat footprint and steel section of the standalone fallback.
# Use its two side rails and four legs, as specified in the bench() comment.
needle='obox(c[0]+dx*e,c[1]+dz*e,dx,dz,.06,.42,0,.42,PAL.steel,{blk:false})'
assert park.count(needle)==1
park=park.replace(needle,"""{
   obox(c[0]+dx*e,c[1]+dz*e,dx,dz,.06,.42,.364,.056,PAL.steel,{blk:false});
   for(const k of [-.18,.18])obox(c[0]+dx*e+nx*k,c[1]+dz*e+nz*k,dx,dz,.06,.06,0,.364,PAL.steel,{blk:false})
 }""")
# Keep the original ceiling services in independently switchable material batches.
start='if(PKU)PK.ceiling('
end='CEILNET=n}}));'
assert build.count(start)==1 and build.count(end)==1
build=build.replace(start,'''if(PKU){ const before=Object.fromEntries(Object.entries(A).map(([k,a])=>[k,a.p.length/3])); PK.ceiling(''').replace(end,end+'''
    for(const [k,t] of Object.entries(before)){
      const a=A[k];if(a.p.length/3===t)continue;
      const c=ACC();for(const [field,step] of Object.entries({p:3,n:3,c:3,ti:1,u:2}))
        c[field]=a[field].splice(t*step);
      B5CEIL.push([k,c])
    }}''')
build=build.replace('const nav3d=!opt.navOnly;','const B5CEIL=[];const nav3d=!opt.navOnly;').replace('const ms=mkS(A.solid',"""for(const [key,c] of B5CEIL){
    const obj=mk(c,M[key==='fine'?'solid':key==='fineG'?'glow':key]);
    if(obj)obj.name='B5.services'
  }
  const ms=mkS(A.solid""")
# Explicitly tag only the top edge of the 1.2m cut walls. Other objects sharing this height stay fixed.
build=build.replace('sideTid:wSideTid,ext:', 'topTid:9,sideTid:wSideTid,ext:')
from guidepatch import patch_guidance
build,park,guide=patch_guidance(build,park,read("game/dept_pguide.js"))
# Separate the source survey height from the full geometry driven by FLOORVIEW.
# The original WC plaque predicate still reads opt.walls for each floor.
build=build.replace('fvW=!!opt.walls&&nav3d','fvW=!!opt.cameraWalls&&nav3d').replace('fvW||privW(w)?2.7:WALLH','privW(w)?2.7:WALLH')

import json
def standard(floor,part):
 base=s/'spec' if floor=='B5' else s.parent.parent/'levels'
 return json.loads((base/(floor+'_'+part+'.json')).read_text(encoding='utf8'))
records={n:[standard(n,k) for k in ('walls_doors','floor_marks','signs_objects')] for n in ('B5','B4','B3','B2')}
tables='const floorSource='+json.dumps({n:json.dumps(v,ensure_ascii=False,separators=(',',':')) for n,v in records.items()},ensure_ascii=False,separators=(',',':'))+';'
plans=';\n'.join(read('../../levels/'+n+'.js') for n in records)
e=read('engine.js')
engine='const S=new T.Scene,D=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,.1,640),meter=document.getElementById("status");\n'+e[e.index('for(let scene of [S,D])'):]
v=read('viewer.js')
viewer=v[:v.index('function resize()')]+v[v.index('function allocateBake()'):v.index('function fitHeight')]+v[v.index('function updateCamera()'):v.index('function draw(t)')].replace(' ruler()','')
pit='\n'.join(read('../../src/source/dept.js').splitlines()[61:76]).replace('scene.add(pit)','S.add(pit)').replace('scene.remove(pit)','S.remove(pit)')

# Per-floor Three.js caches, guide state, nav and paints must never cross levels.
scope="""const T=Object.create(THREE)
const window={FLOORVIEW:globalThis.FLOORVIEW,DEPT_FLOORS:globalThis.DEPT_FLOORS,THREE:T,devicePixelRatio:globalThis.devicePixelRatio}
const [SPEC,MARKS,PRINT]=JSON.parse(floorSource[LEVEL])"""
from actors_lod import optimize
engine,people=optimize(engine,read('people.js'))
# Far walkers use the same triangle topology and positions, amortized across frames.
people=people.replace('function pushRig(){','function pushRig(cached=false){').replace(' let p=rigPos,m=rigNorm',' if(!cached){\n let p=rigPos,m=rigNorm').replace(' for(let a of Object.values(rigGeo.attributes))',' }\n for(let a of Object.values(rigGeo.attributes))')
people=people.replace(' const hip=torso(',''' let twist=.021*cos(t*2*pi)
 const cached=overview&&!probe&&walkSamples
 let hip,low,top
 if(cached)sampleWalker(x,z,r,id,phase)
 else{
 hip=torso(''').replace(' let twist=.021*cos(t*2*pi)\n if(!overview)trunk(Y+.036,',' if(!overview)trunk(Y+.036,').replace(' let low=trunk',' low=trunk').replace(' let top=trunk',' top=trunk').replace(' const fork=[point',' hip.push(point(sway,Y-.075,-.054,pants),point(sway,Y-.108,0,pants),point(sway,Y-.075,.054,pants))\n }\n const fork=cached?null:hip.splice(-3)\n // [point')
people=people.replace(' let n=N/2+4,sx=side*.083',' let sx=side*.083\n if(!cached){\n let n=N/2+4').replace(' let a=-az*1.39,el=', ' }\n let a=-az*1.39,el=').replace(' const armN=N/2+2,armRing=', ' if(!cached){\n let row;const armN=N/2+2,armRing=').replace(' if(probe)continue',' }\n if(probe)continue')
from art8 import patch_art
park,art8=patch_art(park)
food="if(LEVEL==='B2'){\n"+read('../../levels/dept_food.js')+'\n}'
directions=read('directions.js').replace('__EXIT_ROWS__',read('../../levels/exit_rows.json')).replace('__EXIT_IMAGE__',b64encode((s/'../../levels/exit.jpg').read_bytes()).decode())
parts=[scope,atlas,art8,directions,food,park,'const DEPT_PARK=window.DEPT_PARK',guide,'const DEPT_PGUIDE=window.DEPT_PGUIDE',build,'const DEPT_BUILD=window.DEPT_BUILD',engine,read('details.js'),people]+[read(f+'.js') for f in ('signs','doors','objects','marks','materials','fixtures','routes','guidance','walkCache','floor','overview')]+[viewer,pit,read('ramp7.js'),read('wallView.js'),read('bridge.js')]
exec((s/'../../lobby/install.py').read_text(encoding='utf8'))
exec(read('park11.py'))
# R17. Sources and model data remain separate until the final inline build.
fleet17='\n'.join(read(n+'17.js') for n in ('safety','driver','rig','kit','fleet'))
assert fleet17.count('__CARS__')==1
parts.insert(-1,fleet17.replace('__CARS__',read('models17.json').strip()))
combined=plans+';\n'+tables+'\nfunction createParking(LEVEL){\n'+(';\n'.join(parts)).replace('window.quality={','window.b5Quality={').replace(';exhibit(308.65,-10.45,132.3,162.9)','')+'\n}'
