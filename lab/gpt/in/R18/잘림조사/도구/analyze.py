import json,re,collections,sys
D=json.load(open('/tmp/cut14/raw_all.json'))
# (패턴, 분류, 구조여부)  — 함수 이름 사슬(만든 함수<부른 함수<…)로 나눔
RULES=[
 (r'EV-G',None,'유리 엘리베이터(카·유리 통)',False),
 (r'착석 손님',None,'앉은 손님(합친 덩어리)',False),
 (r'tailored figure',None,'사람(마네킹/직원)',False),
 (None,r'screen11|masking','영화관 스크린·검은 테',False),
 (None,r'outdoorScreen','야외 큰 스크린',False),
 (None,r'escalatorPair','에스컬레이터',False),
 (None,r'branch<planting|planting|plant<|Object\.add<plant','나무·화분',False),
 (None,r'chair<seatsFacingWest|chair<premium|seatsFacingWest<buildHalls|accessibleF','영화관 객석 의자',False),
 (None,r'sconce|wallWash<sconce','벽 조명 기둥(브론즈)',False),
 (None,r'houseLights','객석 조명',False),
 (None,r'B<tickets|wall<tickets|tickets','매표소',False),
 (None,r'lounge','라운지 가구',False),
 (None,r'premium','프리미엄관 가구',False),
 (None,r'B<book|book<','책장',False),
 (None,r'library','카페 책장(라이브러리)',False),
 (None,r'stage','무대·조형',False),
 (None,r'culture','문화홀 가구',False),
 (None,r'backbar|backBar|restaurants|kitchen|pizza|pass<|canteen|snacks|checkIn|drive<snacks','주방·바·진열장',False),
 (None,r'(?<![a-z])lock','사물함',False),
 (None,r'board12|C\.media','미디어 보드(사인)',False),
 (None,r'cafe12<buildRoofYard|shell<cafe12','옥상 카페 간판·부스',False),
 (None,r'finish<yard12|yard12','옥상 정원 덩어리',False),
 (None,r'Object\.cab<fireSystems|cab<terraceSystem|cab<safety|extinguisher','소화전함·소방',False),
 (None,r'projector|rack<|consoleDesk|speaker','영사·음향 장비',False),
 (None,r'vanity|basin|urinal|inlay','화장실 세면대·거울',False),
 (None,r'safeguards13','안전 난간 장치',True),
 (None,r'banister|rail<seats|rail<accessibleF|rowMarker|stepLight|hallSafety|steelRun|rail<steelRun','객석 계단 난간·표시',True),
 (None,r'^(b|panel)<lift|lift<|throughLifts','승강로·승강기 문(구조)',True),
 (None,r'flush','바닥·벽 붙임 장식(합친 덩어리)',True),
 (None,r'.','구조(벽·문·칸막이·계단)',True),
]
def classify(r):
 for nm,fn,cat,st in RULES:
  if nm and re.search(nm,r['name'] or ''):return cat,st
  if fn and r['fn'] and re.search(fn,r['fn']):return cat,st
 return '구조(벽·문·칸막이·계단)',True
def vis(f):
 if f<4: return {'slice','main','entry','low'} if f==1 else {'slice','main','entry','high'}
 return {'slice','roof'}
out={}
for k,d in D.items():
 f=int(k[:-1]);cut=d['cut'];V=vis(f);els=[]
 for r in d['recs']:
  if r['layer'] not in V or r['skinned']:continue
  b=r['b']
  if not(b[1]<cut-.01 and b[4]>cut+.01):continue
  if r['type']=='PlaneGeometry' and b[4]-b[1]<.02:continue
  cat,st=classify(r);els.append(dict(cat=cat,st=st,b=b,fn=r['fn'],name=r['name'],tr=r['tr'],layer=r['layer']))
 # 묶기: 같은 분류 + 바닥 상자 0.15 m 안
 par=list(range(len(els)))
 def find(a):
  while par[a]!=a: par[a]=par[par[a]];a=par[a]
  return a
 g=.15
 for i in range(len(els)):
  a=els[i]['b']
  for j in range(i):
   if els[j]['cat']!=els[i]['cat']:continue
   c=els[j]['b']
   if a[0]-g<=c[3] and c[0]-g<=a[3] and a[2]-g<=c[5] and c[2]-g<=a[5]:
    ri,rj=find(i),find(j)
    if ri!=rj: par[ri]=rj
 groups=collections.defaultdict(list)
 for i,e in enumerate(els): groups[find(i)].append(e)
 objs=[]
 for gl in groups.values():
  bb=[min(e['b'][0] for e in gl),min(e['b'][1] for e in gl),min(e['b'][2] for e in gl),max(e['b'][3] for e in gl),max(e['b'][4] for e in gl),max(e['b'][5] for e in gl)]
  fns=collections.Counter(e['fn'].split('<')[0] if e['fn'] else e['name'] for e in gl)
  objs.append(dict(floor=k,cut=round(cut,3),cat=gl[0]['cat'],st=gl[0]['st'],n=len(gl),b=[round(x,2) for x in bb],over_cm=round((bb[4]-cut)*100),
   x=round((bb[0]+bb[3])/2,2),z=round((bb[2]+bb[5])/2,2),w=round(bb[3]-bb[0],2),d=round(bb[5]-bb[2],2),h_cm=round((bb[4]-bb[1])*100),
   glass=any(e['tr'] for e in gl),fn=gl[0]['fn'][:60],name=gl[0]['name']))
 out[k]=objs
json.dump(out,open('/tmp/cut14/objs.json','w'),ensure_ascii=False,indent=0)
for k,objs in out.items():
 o=[x for x in objs if not x['st']];s=[x for x in objs if x['st']]
 print(k,'cut',objs[0]['cut'] if objs else D[k]['cut'],'물건',len(o),'구조',len(s),'30cm+물건',sum(1 for x in o if x['over_cm']>30))
