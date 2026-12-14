"""Python 3.9+, stdlib. Reuse the R4 implementation from B5/src. No server or CDN."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
import json,sys
sys.dont_write_bytecode=True
s=Path(__file__).resolve().parent
def read(f):return (s/f).read_text(encoding='utf-8-sig')
def enc(f):return b64encode((s/f).read_bytes()).decode()
def script(code,id=''):
 return '<script'+(' id="'+id+'"' if id else '')+'>'+code.replace('</script','<\\/script')+'</script>\n'
def check(f,expected):
 if sha256((s/f).read_bytes()).hexdigest()!=expected:raise ValueError(f+' differs from approved source')
b='../B5/src/'
sys.path.insert(0,str(s/b))
from parallel import parallel
check('source/jyp_data.js','41b84b2c60ef401a2d9577f45a94fac51989462d3a919eb7aa2621c3dee9160c')
check(b+'ans.png','9e0afc18cc18341facb70717b63c4780a23f1a9a6dd94654d9383939cb3392a6')
# R4 instances, PBR car shell, wheels and projected paint. Replace ceiling
# reflection rays with a sky lobe and a moving highlight for the outdoor scene.
e=read(b+'engine.js')
def part(a,c):return e[e.index(a):e.index(c)]
core=part('let seed=','function flush').replace('scene=S','scene=D').replace('g.uuid+m.uuid+layer','g.uuid+m.uuid')
core+=part('let tint=', 'function rect')+part('function loft','// View-dependent')
core+=part('const carVertex=', ' vec2 hit=').replace('overhead:{value:null}','night:{value:0}').replace('uniform sampler2D overhead;', 'uniform float night;').replace('vec3(5.,8.2,-4.)','vec3(.86,1.5,.6)')
core+='''
 float led=.42*smoothstep(-.15,.55,ray.y)+1.35*pow(max(0., dot(ray, normalize(vec3(.86,1.5,.6)))),26.);
 if(worldP.x<218.0||worldP.x>397.0)discard;
'''
core+=part(' float horizon=', ' if(!carFinish.uniforms.').replace(' gl_FragColor=vec4(clamp(outC,0.,.905),1.);',''' float lampLight=badge(vec2(abs(p.x)-.63,y-.65),vec2(.245,.064),aa)*edge(1.94,z,aa);
 outC=outC*mix(vec3(1.03),vec3(.19,.24,.35),night)+night*lampLight*(p.z>0.?vec3(1.2,1.05,.78):vec3(.87,.025,.006));
 gl_FragColor=vec4(clamp(outC,0.,1.),1.);''')
core+=e[e.index(' origin(x,z,r)',e.index('function car(')):].replace('if(scene===S){','{').replace('-.025,.023,.04,3.23,5.97','-.23,.023,-.17,3.59,6.42')
# R4 continuous skin, rebase the actor and accessory Y coordinates on each surface.
people=read(b+'people.js').replace('150000','375000').replace('Uint16Array(300000)','Uint32Array(750000)').replace('rigPos[i+1]=v','rigPos[i+1]=v+floorY').replace('origin(x,z,r)','origin(x,z,r);root.position.y=floorY;root.updateMatrix()')
people=people.replace('x-.405,.023,z+.32','x-.405,.023+floorY,z-.28').replace('-.897-r','-.962-r').replace('-.897,-H',' .962,-H')
people=people.replace('step=strideSpeed/4','step=(stillPose?.17:1)*strideSpeed/4').replace('let a=-az*1.39','let a=-az*1.39').replace('if(med)place(flat','if(!stillPose&&med)place(flat').replace('origin()\n place(flat,x-.405','origin()\n if(!stillPose)place(flat,x-.405')
people=people.replace('if(!stillPose)place(flat,x-.405','if(!stillPose&&size<42)place(flat,x-.405')
# One WebGL context, single document. The basement's scope starts only on selection.
import runpy,building,yard,vacancy,os
if (s/'actors_lod.py').exists():
 import actors_lod
 core,people=actors_lod.optimize(core,people)
basement=runpy.run_path(str(s/b/'build.py'))['combined']
check('source/onyvere_billboard.jpg','18b851de98a5ae9a310839e72ca2d101032df36a43b8ca85ddcc0d96a1114bab')
asset='const logoImage=new Image();logoImage.src="data:image/png;base64,'+enc(b+'ans.png')+'";\n'
asset+='const onyvereImage=new Image();onyvereImage.src="data:image/jpeg;base64,'+enc('source/onyvere_billboard.jpg')+'";\n'
for n in ['yard','facade']:
 asset+='window.'+n.upper()+'_JSON='+json.dumps(json.loads(read('source/외부_'+n+'.json')),ensure_ascii=False,separators=(',',':'))+';\n'
font='<style>@font-face{font-family:Pretendard;src:url(data:font/woff2;base64,'+enc(b+'P.woff2')+') format("woff2");font-weight:100 900;font-display:swap}</style>\n'
j=read('source/jyp_data.js')
h=2166136261
for x in j.encode():h=((h^x)*16777619)&4294967295
asset+='const sourceHash='+str(h)+';\n'
gestures='\n'.join(read('source/game-index.html').splitlines()[84:88])
# Avoid parsing the 2MB typeface and basement in front of the preview.
if os.environ.get('ANS_RAW')=='1':
 sheet='const yardAtlas=null;'
else:
 check('yard_atlas.png','6e4b0ee0f60d3f1619871fd03e5c133f317157b915ad382b1c653a66af5a6801')
 sheet='const yardAtlas=new Image(),atlasLabels='+read('yard_atlas.json')+';yardAtlas.src="data:image/png;base64,'+enc('yard_atlas.png')+'";'
first=[parallel(read(b+'three.js')),read(b+'boot.js'),read('recovery.js'),read(b+'round.js'),read('OrbitControls.js'),asset,read('engine.js'),gestures,'window.SIM={THREE:T,scene:new T.Scene(),cam,ctl,now:()=>720};',read('source/floorview.js'),read('preview.js'),read('viewer.js')]
parts=[sheet,core,people,vacancy.generate(),yard.generate(),building.generate()]
parts.extend(read(k+'.js') for k in ('site','trees','road','traffic','crowd','actors','audit'))
parts.append(basement)
import food9
parts.append(food9.generate())
sys.path.insert(0,str(s.parent/'cinema'))
import package11
parts.append(package11.bundle())
parts.append(read('matching.js'))
page=read('head').replace('<!--font-->','')+script(j,'data-jyp')+''.join(script(k) for k in first)+font+''.join(script(k) for k in parts)+'</template></body></html>\n'
# Text and procedural maps are authored once, then read back for upload.
# Avoid allocating a GPU surface for each scratch Canvas2D during a level change.
# Do not change the WebGL2 renderer or explicitly configured video contexts.
for quote in ("'", '"'):
    call='getContext('+quote+'2d'+quote
    page=page.replace(call+')',call+',{willReadFrequently:true})')
# A lost context may return null logs. Don't mask the recovery event with trim().
for getter in ('a.getProgramInfoLog(x)','a.getShaderInfoLog(S)','a.getShaderInfoLog(w)'):
    page=page.replace(getter+'.trim()', '('+getter+"||'').trim()")
out=page.encode()
(s.parent/'index.html').write_bytes(out)
print('Built',len(out),sha256(out).hexdigest())
