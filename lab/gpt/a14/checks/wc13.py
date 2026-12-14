from pathlib import Path
import json,re
def src(p):return (Path(__file__).resolve().parents[1]/'cinema/sources/R13'/(p+'.md')).read_text('utf8')
def json_areas(t):return json.loads(re.search(r'json 화장실\n(\[.*?\])\n',t,re.S)[1])
def rect(p):return [min(v[0] for v in p),min(v[1] for v in p),max(v[0] for v in p),max(v[1] for v in p)]
def parse(t,key,meta=None):
 res=[]
 if not meta:
  meta=[]
  for r in json_areas(t):
   name=r['곳'];id=name.split(' ')[-1] if key!='cinema' or '테라스' in name else ' ①②③④'.index(name[0])
   x,X,y,Y=r['영역']; xx,yy=r['입구']
   meta.append([id,'M' if r['성별']=='남' else 'F', x,y,X,Y,xx,yy] + ([1 if r['성별']=='남' else 1.35] if id=='6F' else []))
 def p(x,y):
  return [x,y] if key=='cinema' else [round(x-260,4),round(18+(-y if key in ['B1','11F','reg'] else y),4)]
 for l in t.splitlines():
  if l.startswith('| 입구 가림벽('):
   num,sex,x,y,X,Y,xx,yy,*w=meta[len(res)]
   r=dict(num=num,sex=sex,bounds=rect([p(x,y),p(X,Y)]),entrance=[*p(xx,yy),w[0] if w else 1.4],stalls=[],urinals=[],islands=[])
   res.append(r)
  if not l.startswith('| ') or not res:continue
  cells=[i.strip() for i in l.split('|')[1:-1]]
  if len(cells)!=4:continue
  kind,s,d,kid=cells
  pts=[p(float(a),float(b)*(-1 if key=='upper' else 1)) for a,b in re.findall(r'\(([\d.-]+), ([-\d.]+)\)',s)]
  if not pts:continue
  rec=rect(pts)
  if kind=='소변기' or kind=='대변기 칸':
   face={'동':'E','서':'W','남':'S','북':'N'}[d[-2]] if key=='cinema' else d[-1].upper()
   if kind=='소변기':r['urinals'].append([*pts[0],face,int(bool(kid))])
   else:r['stalls'].append([*rec,face])
  elif kind.startswith('입구 가림벽'):r['privacy']=rec
  elif kind.startswith('세면대 상판'):
   r['counter']=rec;n=int(d[-1]);x,y,X,Y=rec;w=X-x;h=Y-y
   r['basins']=[[round(x+w*((i+.5)/n if w>h else .5),3), round(y+h*(.5 if w>h else (i+.5)/n),3)] for i in range(n)]
  elif kind.startswith('청소도구실'):
   r['clean']=rec
   if len(pts)>2:r['polygon']=pts
  elif kind.startswith('소변기 가벽'):r['islands'].append(rec)
 assert len(res)==len(meta),(len(res),len(meta))
 if key in ('cinema','upper'):
  for r,q in zip(res,json_areas(t)):
   assert r['basins']==[p(*b) for b in q['세면대']],(r['basins'],q['세면대'])
   assert len(r['stalls'])==len(q['대변기'])
   for (a,b,c,d,f),(x,y,s) in zip(r['stalls'],q['대변기']):
    X,Y=p(x,y)
    assert abs((a+c)/2-X)<.01 and abs((b+d)/2-Y)<.01 and f=='NESW'['북동남서'.index(s)]
   assert len(r['urinals'])==len(q.get('소변기',[]))
   for (a,b,f,k),(x,y,s) in zip(r['urinals'],q.get('소변기',[])):
    assert [a,b]==p(x,y) and f=='NESW'['북동남서'.index(s)]
 return res
b1=[['A','M',271.8,-47.6,275.2,-54.6,273.45,-47.6],['A','F',269,-47.6,271.8,-54.6,270.7,-47.6],
    ['B','M',324.8,-47.6,328.2,-54.6,326.55,-47.6],['B','F',328.2,-47.6,331,-54.6,329.3,-47.6],
    ['추가','F',325.5,-36,332,-40.67,325.5,-38.1],
    ['서','M',264,-17,268,-22.4,264,-21.5],['서','F',264,-22.4,268,-28,264,-27.1],
    ['동','M',336,12,346,17.7,336,16.9],['동','F',336,17.7,346,24,336,21]]
f11=[['서','M',264.05,-12,267.45,-16,264.95,-16],['서','F',267.45,-12,270.5,-16,268.35,-16],
    ['동','M',332.55,-12,335.95,-16,335.05,-16],['동','F',329.5,-12,332.55,-16,331.65,-16]]
raw=src('좌표_B1_17F')
data={'B1':parse(raw.split('## 1~10F')[0],'B1',b1),'11F':parse(raw.split('## 11F')[1].split('## 13')[0],'11F',f11)}
data['standard']=parse(src('명세_13F'),'upper')
for i in (14,15,16):assert data['standard']==parse(src(f'명세_{i}F'),'upper')
reg=[[r['num'],r['sex'],r['bounds'][0]+260,18-r['bounds'][1],r['bounds'][2]+260,18-r['bounds'][3],r['entrance'][0]+260,18-r['entrance'][1]] for r in data['standard']]
assert data['standard']==parse(raw.split('## 1~10F')[1].split('## 11F')[0],'reg',reg)
data['17F']=parse(src('명세_17F'),'upper')
cin=parse(src('명세_7_보완'),'cinema')
data['cinema']=cin[:8];data['terrace4']=cin[8:10];data['terrace6']=cin[10:]
data['terrace6'][0]['clean']=[32,55.2,34,56.8]
for k,v in data.items():
 for r in v:print(k,r['num'],r['sex'],r['bounds'],r['entrance'],len(r['stalls']),len(r['urinals']),r.get('clean',''))

path=Path(__file__).resolve().parents[1]/'cinema/wc13.js'
s=path.read_text('utf8').split('const wc13Rooms = {',1)[1].split('\n}',1)[0]
code=json.loads('{'+s.replace(chr(39),chr(34)).rstrip(',')+'}')
assert code==data
print('WC source-vs-compiled coordinates PASS')
