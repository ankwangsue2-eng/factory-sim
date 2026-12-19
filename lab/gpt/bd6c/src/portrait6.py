"""Read-only comparison against supplied model sheets and automated turntable QA.

Invoke from src with python portrait6.py. The original JPEGs copied to
../report/proof6/original are the complete sheets. No tracing or image
retouching is used to make the evidence; all model images come from WebGL.
"""
from pathlib import Path
import argparse,base64,hashlib,io,json,os,shutil,time
from PIL import Image
from playwright.sync_api import sync_playwright
src=Path(__file__).resolve().parent;root=src.parent
parser=argparse.ArgumentParser()
parser.add_argument('--page',type=Path,default=root/'index.html')
parser.add_argument('--out',type=Path,default=root/'report'/'proof6')
parser.add_argument('--part',choices=['all','photo','phone','report','draft'],default='all')
parser.add_argument('--ids',type=int,nargs='*')
parser.add_argument('--quick',action='store_true')
args=parser.parse_args()
out=args.out.resolve();out.mkdir(exist_ok=True,parents=True);org=out/'original';org.mkdir(exist_ok=True)
ids=[1,30,20,13,24];angles=[0,90,180,135]
def read(n):return json.loads((out/(n+'.json')).read_text())
def save(n,records):(out/(n+'.json')).write_text(json.dumps(records,ensure_ascii=False,indent=1))
def checksum(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def prepare():
 for d in 'D01 F08 F06 F04 F07 R01 R08 R06 R04 R07'.split():
  target=org/(d+'.jpg')
  if target.exists():continue
  locs=[root/'report'/'proof6'/'original'/target.name,Path('/tmp/bd6q')/target.name,src.parents[3]/'test'/'new'/target.name]
  locs+=list((root.parent/'bongdeok90'/('사람원화' if d[0]=='D'else'사람원화2')).glob(d+'_*.jpg'))
  source=next((s for s in locs if s.is_file()),None)
  if source is None:raise FileNotFoundError(target.name)
  assert Image.open(source).size==(1344,756)
  shutil.copyfile(source,target)
 save('references',{p.name:checksum(p) for p in sorted(org.glob('*.jpg'))})
def launch(pw,phone=False):
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium' if Path('/tmp/chromium').is_file() else None),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
 p=b.new_page(viewport={'width':384,'height':702} if phone else {'width':768,'height':432},device_scale_factor=2 if phone else 1,is_mobile=phone,has_touch=phone,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:print('ERROR',e.stack,flush=True)or errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:220]) if m.type=='error' else None)
 p.on('request',lambda q:errors.append(q.url[:180])if q.url.startswith('http')else None);p.context.set_offline(True)
 p.set_default_timeout(150000)
 p.goto(args.page.resolve().as_uri()+'?still');p.wait_for_function('!!window.BD && !!window.Portrait6')
 p.wait_for_timeout(520)
 print('start',b.version,errors,flush=True)
 return b,p,errors
def capture(pw):
 b,p,errors=launch(pw)
 try:
  version=p.evaluate((src/'inspect_portrait6.js').read_text())
  data={'app':version,'geometry':p.evaluate('Still6.audit()'),'reference':read('references'),'records':[],'sweep':[],'motion':[]}
  print(data['geometry'],flush=True)
  data['control']=p.evaluate('Still6.capture(0,0,false,true,false)')
  print('control',data['control'],flush=True)
  for id in args.ids or ids:
   for angle in angles:
    for zoom in (False,True):
     img=p.evaluate('([i,r,h])=>Still6.capture(i,r,h)',[id,angle,zoom])
     file=('%02d-%03d'%(id,angle))+('-head'if zoom else'')+'.webp'
     raw=base64.b64decode(img.pop('url').split(',')[1])
     photo=Image.open(io.BytesIO(raw))
     assert photo.size==(img['width'],img['height'])
     (out/file).write_bytes(raw);img['file']=file;img['sha256']=hashlib.sha256(raw).hexdigest()
     data['records'].append(img)
    print('photo',id,angle,[(q['changed'],q['trim'],q['voids'])for q in data['records'][-2:]],flush=True)
   if args.part!='draft'and not args.quick:
    data['sweep'].extend(p.evaluate('id=>Still6.sweep(id)',id))
    motion=p.evaluate('id=>Still6.motion(id)',id)
    for shot in motion:
     img=shot.pop('url',None)
     if img:
      name='walk-%02d-%03d.webp'%(shot['id'],shot['angle'])
      raw=base64.b64decode(img.split(',')[1]);(out/name).write_bytes(raw)
      shot['file']=name;shot['sha256']=hashlib.sha256(raw).hexdigest()
    data['motion'].extend(motion)
    print('sweep',id,{key:sum(v[key]for v in data['sweep']if v['id']==id)for key in ['changed','voids','dark','bleach','gl']},flush=True)
   save('comparison',data)
  if errors:raise RuntimeError(errors)
 finally:b.close()
def phone(pw):
 b,p,errors=launch(pw,True)
 try:
  def tap(q):p.locator(q).tap();p.wait_for_timeout(300)
  def snap(name):
   p.screenshot(path=out/(name+'.jpg'),quality=94,timeout=60000)
  tap('#help');tap('#openFive')
  assert p.evaluate('Portrait6.active')
  tap('#turn6 button:last-child');tap('#zoom6')
  snap('phone-head');tap('#next6');tap('#zoom6');tap('#walk6')
  p.wait_for_timeout(380);snap('phone-step')
  tap('#walk6')
  # Record the lineup outside the measured interval.
  p.evaluate('Portrait6.beginTest(60000)');p.wait_for_timeout(480);snap('phone-group')
  p.evaluate('Portrait6.beginTest()');p.wait_for_timeout(250)
  if args.quick:p.evaluate('Portrait6.beginTest(1010)')
  else:tap('#load6')
  p.wait_for_function('!!Portrait6.result',timeout=180000)
  result=p.evaluate('Portrait6.result')
  result.update(p.evaluate('({gpu:BD.stats.gpu,fit:BD.stats.fitted,inner:[innerWidth,innerHeight],allocated:BD.lodCounts})'))
  result['browser']=b.version
  snap('phone-result')
  tap('#end6')
  result['closed']=p.evaluate('!Portrait6.active')
  result['touch']=True
  if errors:raise RuntimeError(errors)
  print(result,flush=True);save('mobile',result)
 finally:b.close()
def bright_spans(frame):
 # Components are tracked by sign and 8-connectivity. Keep raw tip coordinates
 # for inspection even for single glints in the silver curls.
 frontier=set(tuple(v)for v in frame.get('extrema',[]))
 assert len(frontier)==frame['dark']+frame['bleach']
 while frontier:
  points=[frontier.pop()]
  for u,v,t in points:
   for a in range(u-1,u+2):
    for b in range(v-1,v+2):
     if (a,b,t)in frontier:
      frontier.remove((a,b,t));points.append((a,b,t))
  xx,yy,kind=zip(*points)
  yield max(1+max(xx)-min(xx),1+max(yy)-min(yy))/frame['width']
def examine():
 c=read('comparison');m=read('mobile')
 frames=c['records']+c['motion']+c['sweep']
 geom=c['geometry']
 checks=[
  ('다섯 주민과 세 가지 정밀도',5,sorted(i['id']for i in geom)==sorted(ids) and all(len(x['triangles'])==3 and x['triangles'][0]>x['triangles'][1]>x['triangles'][2]>0 and x['bad']==0 for x in geom)),
  ('모든 정밀도에서 예전 그림의 좌표를 색으로 읽는 꼭짓점 없음',sum(x['points']for x in geom),not any(x['mapped']for x in geom)),
  ('네 방향 전신과 머리의 서로 다른 사진',40,len(c['records'])==40 and len(set(x['sha256']for x in c['records']))==40 and all(x['trim']==0 for x in c['records'])),
  ('예전 그림을 자홍색으로 바꿔도 새 모델의 색 변화 없음',len(frames),len(frames)==280 and all(x['changed']==0 and x['painted']>1000 and x['gl']==0 for x in frames)),
  ('기존 방식 인물에 같은 시험을 하면 색 변화 검출',1,c['control']['changed']>1000),
  ('15° 간격 머리 안쪽의 중심 타원에 빈 픽셀 없음',120,len(c['sweep'])==120 and not any(x['voids']for x in c['sweep'])),
  ('머리 위쪽에서 흰색·검은색이 사진 폭의 1% 이상 이어진 곳 없음',140,len(c['sweep'])==120 and not any(a>=.01 for x in frames if x['head']for a in bright_spans(x))),
  ('검은 줄과 흰 줄을 가정한 좌표를 넣으면 검출',2,len([s for s in bright_spans({'width':240,'dark':8,'bleach':8,'extrema':[(35+j,60+j*t,t)for t in (0,1)for j in range(8)]})if s>=.01])==2),
  ('세 단계별 여덟 걸음 자세의 실제 그리기',120,len(c['motion'])==120 and all(x['calls']==1 and x['triangles']==next(y['triangles'][['high','mid','low'].index(x['key'])]for y in geom if y['id']==x['id']) for x in c['motion'])),
  ('여덟 방향의 걸음 사진에 잘린 팔·다리 없음',40,len(set(x['sha256']for x in c['motion']if 'sha256'in x))==40 and not any(x['trim']for x in c['motion'])),
  ('세로 화면 회전·확대와 실폰 시험 버튼',3,m['gl']==0 and m['closed'] and m['pixels']==[768,1404] and len(m['rows'])==3 and all(row['samples']>=5 and row['calls']==1 and row['triangles']==sum(y['triangles'][0]for y in geom)for row in m['rows']))
 ]
 results=[{'test':k,'n':n,'ok':ok}for k,n,ok in checks]
 save('checks',results);print('gates',results,flush=True)
 return results
if __name__=='__main__':
 prepare()
 if args.part!='report':
  with sync_playwright() as pw:
   if args.part in ['photo','draft','all']:capture(pw)
   if args.part in ['phone','all']:phone(pw)
 if args.part in ['all','report']:
  gates=examine()
  from portrait_report6 import publish
  publish(out,read('comparison'),read('mobile'),gates)
  if not all(c['ok']for c in gates):raise ValueError('One or more checks failed')
