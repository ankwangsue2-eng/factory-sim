"""R18. Presentation first. File:// uses separate local packs for images and video.
On HTTP(S) the browser streams the native videos by Range request.
Requires Pillow with WebP. No server, installation, runtime credentials or CDN."""
import re,base64,io,hashlib
from PIL import Image
R18=s.parent
packs=R18/'packs';packs.mkdir(exist_ok=True)
def compact(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
def safe18(t):
 for q in ("'", '"'):
  call='getContext('+q+'2d'+q;t=t.replace(call+')',call+',{willReadFrequently:true})')
 for getter in ('a.getProgramInfoLog(x)','a.getShaderInfoLog(S)','a.getShaderInfoLog(w)'):
  t=t.replace(getter+'.trim()', '('+getter+"||'').trim()")
 return t
def write18(f,raw):
 if not f.exists() or f.read_bytes()!=raw:f.write_bytes(raw)
def emit(n,*a):
 raw=safe18('\n;\n'.join(a)+'\n').encode()
 if n.startswith('model-'):raw=raw.rstrip(b'\r\n')+b'\r\n'  # preserve main's R18.1 pack bytes
 write18(packs/(n+'.js'),raw)
# Exterior assets independent of floor data. Load face before custom text atlases.
first.insert(-2,read('loader18.js'))
first.append(read('matching.js'))
first[first.index(asset)]='window.YARD_JSON='+compact(json.loads(read('source/외부_yard.json')))+';'
emit('grounds',asset.split('window.YARD_JSON=')[0]+ 'window.FACADE_JSON='+asset.split('window.FACADE_JSON=')[1],*parts[:3])
emit('building',*parts[3:6])
exec(read('../retail/compile19.py'))
emit('plaza',extra19,*parts[6:],*(read(n+'.js') for n in ['lift18','safety18','retail18','show18'] if (s/(n+'.js')).exists()))
# Approved stall, logo, object and plan data is fetched for selected basement only.
rawtables=garage18['tables']
rows18=json.loads(rawtables.split('=',1)[1].rstrip(';'))
plans18=garage18['plans']
split18=plans18.split(';\n// 자동 생성')
if len(split18)<4:
 ids=[m.start() for m in re.finditer(r'(?m)^\(window.DEPT_FLOORS=',plans18)]
 assert len(ids)==4,ids
 split18=[plans18[i:j] for i,j in zip(ids,ids[1:]+[len(plans18)])]
else:split18=[('' if n==0 else '// 자동 생성')+p for n,p in enumerate(split18)]
assert len(split18)==len(rows18)
from art8 import _media
media18=compact(_media())
chassis18=basement[basement.index('function createParking(LEVEL)'):].replace(media18,'globalThis.B2Art18')
assert media18 not in chassis18
ramp18={}
for st18 in split18:
 rec18=json.JSONDecoder().raw_decode(st18[st18.index(']={')+2:])[0]
 ramp18[rec18['n']]={'n':rec18['n'],'h':rec18['h'],'plate':rec18.get('plate',[]),'y':rec18['y'],'park':{'floor':rec18['park'].get('floor',[]),'rampList':rec18['park']['rampList']}}
emit('parking','const floorSource={}; window.DEPT_FLOORS=Object.assign('+compact(ramp18)+',window.DEPT_FLOORS)',chassis18)
for (level,val),plan18 in zip(rows18.items(),split18):
 assert ('["'+level+'"]') in plan18, level
 emit(level,plan18,'floorSource["'+level+'"]='+compact(val),'window.B2Art18='+media18 if level=='B2' else '')
cars18=json.loads(read(b+'models17.json'))
for i,c in enumerate(cars18):
 emit('model-'+str(i),'(window.valetData18??=[] )['+str(i)+']='+compact(c))
emit('valet','window.valetSource18=()=>window.valetData18.map(c=>({...c,colors:c.colors.slice()}))')
first.append('window.valetPacks18='+compact(['model-'+str(i) for i in range(len(cars18))]+['valet']))
first.append(read('valet-ui.js'))
import food9
emit('market',food9.generate())
# Theatre code and part of the CAD for each floor are independent from exterior.
from pathlib import Path
theatre=R18/'cinema'
def cinema18(k):return (theatre/(k+'.js')).read_text('utf-8-sig')
section18=cinema18('section12')
logic18,arr18=section18.split('const sectionFloors12=',1)
depts18=json.loads(arr18.strip().rstrip(';'))
from access18 import adjust18
fire18=json.loads(read('fire18.json')) if (s/'fire18.json').exists() else {}
for i,r in enumerate(depts18):
 rec={k:(depts18[v][k] if k in ('zones','cores','edges','doors') and isinstance(v,int) else v) for k,v in r.items()}
 rec=adjust18(i+1,json.loads(compact(rec)))
 rec['safety18']=fire18.get(str(i+1),[])
 emit('floor-'+str(i+1)+'F','window.sectionFloors12['+str(i)+']='+compact(rec))
# Local images must not taint a WebGL canvas opened from disk.
images18={'cinema':{},'street':{}};byName={};checks18={}
for d in ['art','video','posters','frames','brands']:
 for p in sorted((theatre/d).glob('*')):
  if p.suffix.lower() not in ('.jpg','.png','.mp4','.webp','.jpeg'):continue
  raw=p.read_bytes()
  checks18[d+'/'+p.name]=hashlib.sha256(raw).hexdigest()
  if d=='brands' and p.name.endswith('_캠페인포스터_모델.jpg'):continue # Retain sources, skip the 3 retired runtime overlays.
  if d=='video':
   byName[p.name]='cinema/video/'+p.name
   emit('clip-'+p.stem,'window.videoCache18['+compact(p.stem)+']="'+base64.b64encode(raw).decode()+'"')
  else:
   dest=packs/('asset-'+hashlib.sha256(raw).hexdigest()[:14]+'.webp')
   if not dest.is_file():
    a=Image.open(io.BytesIO(raw));a.thumbnail((2048,2048),Image.Resampling.LANCZOS)
    a.save(dest,'WEBP',quality=93,method=4)
   group='street' if d=='brands' or p.name.startswith(('로고','logo_','ad_winter','ident_cinema','hall1_end','upcoming_02','upcoming_01','시간표_01','메뉴판_')) else 'cinema'
   byName[p.name]='packs/'+dest.name
   images18[group][p.name]='data:image/webp;base64,'+base64.b64encode(dest.read_bytes()).decode()
   m=re.match('포스터_상영_0([1-4])',p.name)
   if m:
    alias='hall'+m[1]+'_poster.jpg'
    byName.setdefault(alias,byName[p.name]);images18[group].setdefault(alias,images18[group][p.name])
for group,med in images18.items():emit('art-'+group,'Object.assign(window.cinemaAssets18,'+compact(med)+')')
# Reduced disk-only cue sheets. No file: images enter Canvas 2D from disk directly.
for dest in {byName[name] for name in images18['cinema']}:
 group={name:v for name,v in images18['cinema'].items() if byName[name]==dest}
 emit('still-'+Path(dest).stem,'Object.assign(window.cinemaAssets18,'+compact(group)+')')
write18(R18/'checks/media18.json',compact(checks18).encode())
offload='halls street nav'.split()
# Inject a namespace rather than eval or workers. Registration is deferred to 1-3F.
bound='PLAN linear11 face11 kit11 cinemaStrip12 makePerson screen11 board12 shape11 wc13 reflect12 cin11 still12 fireKit12 GATE14 reel12 cinemaAssets'.split()
funcs='buildNav buildStreet buildHalls cinemaGrid cinemaCrowd'.split()
wrap='const {'+','.join(bound)+'}=globalThis.theatreImports18;\n'
emit('theatres',';(()=>{\n'+wrap,*[cinema18(k) for k in offload],'globalThis.theatreFns18={'+','.join(funcs)+'}\n})()')
commons=[';(()=>{',"""const offline18=location.protocol==='file:',videoCache18=window.videoCache18={},asked18=new Set()
const sectionFloors12=window.sectionFloors12="""+compact([{k:q[k] for k in ("h","rise")} for q in depts18])+"""
const cinemaAssets=window.cinemaAssets18="""+compact(byName)+"""
window.loadArt18=group=>offline18?Loader18.run('사진',['art-'+group]):Promise.resolve()""",
 'const reel12='+read('../cinema/video/playlist.json'),
 *[cinema18(k) for k in 'plan kit finish12 batch projection foyer passages person wc13 decor13 service'.split()],
 logic18,
 *[cinema18(k) for k in 'yard12 cafe12 guests12 cutview12 runtime'.split()],
 'window.theatreImports18={'+','.join(bound)+'}',
 *['function '+n+'(...args){return window.theatreFns18.'+n+'(...args)}' for n in funcs],
 'window.createCinema=createCinema','})();']
emit('commons',*commons)
page=read('head').replace('<!--font-->','')+script(j,'data-jyp')+''.join(script(k) for k in first)+"""</template></body></html>"""
out=safe18(page).encode()
write18(R18/'index.html',out)
print('Built',len(out),sha256(out).hexdigest())
print(' '.join(f'{p.stem} {p.stat().st_size//1000}k' for p in sorted(packs.glob('*.js')) if not p.name.startswith(('clip-','floor-'))))

