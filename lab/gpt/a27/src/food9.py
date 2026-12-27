"""B1 offline resource bundle for the same r147 renderer."""
from pathlib import Path
import base64,json,hashlib
src=Path(__file__).resolve().parent
b=src.parent/'B1'
def pack(f):return base64.b64encode((b/f).read_bytes()).decode('ascii')
def read(f):return (b/f).read_text('utf-8-sig')
def loads(f):return json.loads(read(f))
def compact(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
def generate():
 d=read('dept.js')
 atlas=loads('atlas.json')
 rows=loads('placements.json')
 assert len(rows)==18 and [i['id']for i in rows]==list(range(18))
 for f,meta in atlas['pages'].items():
  assert hashlib.sha256((b/f).read_bytes()).hexdigest()==meta['sha256']
 for rec in atlas['records']:
  assert hashlib.sha256((b/'art'/rec['name']).read_bytes()).hexdigest()==rec['sha256']
 spec=loads('B1_signs_objects.json')
 survey=loads('B1_walls_doors.json')
 meta=loads('pack13.json')
 assert hashlib.sha256((b/'food.gz').read_bytes()).hexdigest()==meta['sha256']
 assets={'geomTriangles':meta['native']['triangles'],'surfaces':{p.name:pack(p) for p in sorted((b/'tex').glob('*.jpg'))},'pack':pack('food.gz'),
   'pages':{n:pack(n+'.jpg')for n in ('logo0','logo1','food0','food1')},'rows':rows,
   'light':pack('light.png') if (b/'light.png').exists() else '',
   'counts':dict(spec['counts'],walls=len(survey['walls']),doors=len(survey['doors'])),
   'walls':[[w[k]for k in ('cx','cz','dx','dz','length_m','thick_m','height_m')] for w in survey['walls']]}
 assert len(assets['surfaces'])==12
 from foodArrow19 import paint19
 paint19(assets)
 # Keep original symbols, offsets, wall normals and ground-level coordinates.
 labels=d[d.index('const AW='):d.index('const big=scene.children.find')]
 pit=d[d.index('const PIT='):d.index('function ground(')].replace('scene.add(pit)','S.add(pit)').replace('scene.remove(pit)','S.remove(pit)')
 mat=read('dept_mat.js').replace('encodeURI(TEX_BASE + filename)',"'data:image/jpeg;base64,'+hallTextures[filename]")
 sc=(src/'foodScene.js').read_text('utf8')
 for k,v in {'ASSETS':"const data="+compact(assets),'UNPACK':(src/'foodUnpack.js').read_text('utf8'),'BRAND':(src/'foodBrand.js').read_text('utf8'),'TEXT':labels,'PIT':pit,'MAT':mat}.items():
  assert sc.count('/*_'+k+'_*/')==1
  sc=sc.replace('/*_'+k+'_*/',v)
 return sc
