from pathlib import Path
import json,os,re,shutil,hashlib,sys,struct,base64
root=Path(__file__).resolve().parent; home=root.parent; game=home/'lab/gpt';src=game/'cars2'
out=root/'release';out.mkdir(exist_ok=True)
inp=Path(r'C:\Users\rhkdt\Desktop\포켓몬\cars_input')
names={'ev6':('EV6','기아 · GT-Line','car_EV6'),'tiguan':('티구안','폭스바겐 · 올스페이스','car_티구안'),'tucson':('투싼','현대 · 2015','kr_투싼2015'),'k5':('K5','기아 · 2021','car2_K5_2021'),'suv':('SUV','HardSurface3D','car2_SUV_hs'),'patrol':('패트롤','닛산','car2_패트롤')}
pick=lambda f:f.read_text('utf-8-sig')
def dumpGLB(p):
 data=p.read_bytes()
 assert data[:4]==b'glTF'
 g=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
 return g
def tri(g):return sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives'])
def b64(p):return base64.b64encode(p.read_bytes()).decode()
def tucson():
 os.chdir(root)
 old=home/'cars2w';sys.path.insert(0,str(old))
 for name in ['reuse','rider']:
  v=root/name;v.mkdir(exist_ok=True)
 if not (root/'reuse/src').exists():shutil.copytree(old/'reuse/src',root/'reuse/src')
 for f in ['scene.inc','reuse/LICENSE-Three.txt','rider/person.js','ui_ext.py','check.js','capture.js']:shutil.copyfile(old/f,root/f)
 m=root/'tucson';m.mkdir(exist_ok=True)
 for f in ('near.glb','far.glb','fit.json'):
  v=old/'tucson'/f;shutil.copyfile(v if v.exists()or f!='far.glb' else v.with_name('near.glb'),m/f)
 shutil.copyfile(old/'tucson/kr_투싼2015.json',root/'kr_투싼2015.json')
 ns={'__name__':'buildD','__file__':str(root/'work.py')}
 exec(compile(pick(old/'build.py'),str(old/'build.py'),'exec'),ns)
 ns['dest']=out;ns['build']('tucson','final')
def stage(key,preview=False):
 dest=out/key
 if key=='tucson':tucson()
 elif key=='ev6':
  for f in ['models','src']:shutil.copytree(home/'ev6/release'/f,dest/f,dirs_exist_ok=True)
  for f in ['CREDITS.md','index.html','LICENSE-Three.txt']:shutil.copyfile(home/'ev6/release'/f,dest/f)
  s=pick(dest/'index.html')
  s=s.replace('<div id="tools">','<div id="tools"><a href="../index.html" style="display:grid;place-items:center;color:white;text-decoration:none;padding:5px 12px;font-weight:700">목록</a>')
  (dest/'index.html').write_text(s,'utf8')
 else:
  for f in ('models','src'):shutil.copytree(src/key/f,dest/f,dirs_exist_ok=True)
  for f in ['index.html','CREDITS.md','LICENSE-Three.txt']:shutil.copyfile(src/key/f,dest/f)
  new=root/'lod'/key/'far.glb'
  if not preview or new.exists():
   a=dest/'models'/(key+'_far.glb')
   n=tri(dumpGLB(a));v=tri(dumpGLB(new))
   for f in ['index.html','src/fit.js']:
    p=dest/f;s=pick(p);assert b64(a) in s or f!='index.html'
    s=s.replace(b64(a),b64(new)).replace('"far":'+str(n),'"far":'+str(v))
    p.write_text(s,'utf8')
   shutil.copyfile(new,a)
 if key!='tucson' and key!='ev6':
  with (dest/'CREDITS.md').open('a',encoding='utf8')as f:f.write('\n\n19.5 D에서 원거리 모형을 한 번 더 감면하고 비교용 화면과 검사 동작을 추가했습니다.\n')
def data(key):
 p=out/key
 if key=='ev6':fit=dict(length=4.68,width=1.88,height=1.55,wheelAxis=[0,.30774,-.95147],trackF=1.59,wb=2.871,radius=.364,frontDoor=67,rearDoor=62,key=key)
 else:fit=json.loads(pick(p/'src/fit.js').split('=',1)[1].strip().rstrip(';'))
 title,sub,model=names[key]
 extras=dumpGLB(inp/(model+'.glb'))['asset']['extras']
 A,B=[next((p/'models').glob('*_'+x+'.glb')) for x in ('near','far')]
 fit.update(near=tri(dumpGLB(A)),far=tri(dumpGLB(B)))
 return dict(key=key,title=title,sub=sub,fit=fit,size=sum(f.stat().st_size for f in (A,B)),near=b64(A),far=b64(B),artist=extras['author'],link=extras['source'],license=extras['license'])
if __name__=='__main__':
 for k in sys.argv[1:]:
  if k in names:
   stage(k,'test' in sys.argv);d=data(k);print(k,d['fit']['near'],d['fit']['far'],d['artist'])

