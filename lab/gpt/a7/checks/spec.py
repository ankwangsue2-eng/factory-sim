"""Check frozen data for the three parking floors. Run with Python 3.10+."""
from pathlib import Path
from collections import Counter
from hashlib import sha256
from math import dist,floor
import json

qa=Path(__file__).resolve().parent
root=qa.parent
levels=root/'levels'
base='https://raw.githubusercontent.com/ankwangsue2-eng/factory-sim/main/'
hashes={
  "B5/src/spec/B5_floor_marks.json": "8aed0ec939b57fada6853e841cc0ff6d61fed81a00a7a4acbf726a8d59fdaa4c",
  "B5/src/spec/B5_signs_objects.json": "ec9e1e0b1f18b47cd4614d560e29e4fc34a6b70c0449534ceb9bfd3c4afcddc4",
  "B5/src/spec/B5_walls_doors.json": "fe5c0a9b6e41533335dff79ff04c933d6507e18fe2030ee27c09da7c3743279a",
  "levels/B3.js": "774a68585eb10b7212376ccd3615c2b3d538ca8e5414e21650179be6947c2e81",
  "levels/B3_floor_marks.json": "0f2fe7dd3ee760639639443df40648b04aa4591630b1bd2971ff908baba6a566",
  "levels/B3_signs_objects.json": "3d4a3c1fae45d0dc79a0814a39e65d6eb5c69f2b186936cb2e2aec73bfd974d8",
  "levels/B3_walls_doors.json": "9d247c01914c7a7b8bc73a224df05b7fe9e979ec0964e046fa19373502a890e5",
  "levels/B4.js": "d140f969d2e1759dbff85ade87d82f75620c78b292209f656fbfe405b9756eae",
  "levels/B4_floor_marks.json": "e95b1abc1b315dd99f4c2a0137860de50aaecfb65565930042817e0a17259d04",
  "levels/B4_signs_objects.json": "c221a9c0f79da144b5ee73d4382cacc48f3eceeada28660a40a381017559168b",
  "levels/B4_walls_doors.json": "39e13fd4020f679a15df5b33f913c2d54e444708da2f65645f782d0def31c4db",
  "levels/B5.js": "b4ca1cbaf927cb44eba74cde7cf0328d7b7fac7373b482b51340944dcce720be",
  "levels/dept.js": "df4345ce14a1c1eb9cab71f632d1defd208c9420bb5de397fa11124603bcf72f",
  "levels/dept_build.js": "172511b981a460a6e9dc3ab60bd53bfc70a218ddd6844023bf3795bc02fdb16b",
  "levels/dept_park.js": "901f5950cc7c963848a50f4cddca5b31b6bb0cbfb12d41a6c3b85521c756957d",
  "levels/dept_pguide.js": "611900f1d56a273b151b56938cf8f1650b20dec5b92ccc44813bf06675e9109e",
  "levels/floorview.js": "4a5416fd20029f964a6c07190de2e7b5af28931b68ff42efd72a20f66f901514"
}
expected={
'B4':[490,68,8,3,9,23,4,21,264,227,10,14,8,5,56,25,25,14,15,1227,883,35,309,68,83,47,6,4],
'B3':[498,67,8,3,8,23,4,21,347,300,10,18,12,7,58,25,25,14,15,1520,1085,35,400,68,80,47,6,4],
'B5':[481,69,8,3,10,23,4,21,265,228,10,14,8,5,57,25,25,14,15,1236,891,37,308,68,85,49,6,4]}
fields='walls doors auto open staff fire wc ev stalls normal compact electric accessible expectant zebras arrowLines arrows noEntry speedBumps labels wall sign paint hangs wallAttach objs protect restroomEntries'.split()
titles='벽 문 자동문 트임 직원문 방화문 화장실문 엘리베이터문 주차칸 일반 경차 전기차 장애인 임산부 횡단보도 화살표선 화살표 진입금지 과속방지턱 글씨 벽글씨 표지글씨 바닥글씨 매단판 벽부착물 대표물건 보호범위 화장실입구'.split()
errors=[]
def check(test,what):
 if not test:errors.append(what)
files={}
for name,h in hashes.items():
 file=root/name
 digest=sha256(file.read_bytes()).hexdigest()
 check(digest==h,name+' hash')
 p=file.name
 url=base+('lab/gpt/spec/' if p.endswith('.json') else 'dept/' if p.startswith('B') else '')+p
 files[name]={'sha256':digest,'url':url}
def get(level,kind):
 path=(root/'B5/src/spec' if level=='B5' else levels)/(level+'_'+kind+'.json')
 return json.loads(path.read_text('utf-8-sig'))
def audit(level):
 plan=json.loads((levels/(level+'.js')).read_text('utf-8-sig').split(']=',1)[1].strip().rstrip(';'))
 w,m,s=[get(level,k) for k in ('walls_doors','floor_marks','signs_objects')]
 check(level==w['floor']==m['floor']==s['floor']==plan['n'],level+' identity')
 cnt=Counter(q['type'] for q in w['doors'])
 walls=Counter(f"{q['thick_m']}m/h{q['height_m']}" for q in w['walls'])
 check(cnt==w['door_type_count'] and walls==w['wall_type_count'],level+' wall/door types')
 for src in (m,s):
  for k,n in src['counts'].items():
   value=Counter(q['kind'] for q in s['labels']) if k=='labelKinds' else len(src['speedBumps' if k=='bumps' else k])
   check(value==n,level+' count '+k)
 dups={}
 for src in (w,m,s):
  for k,v in src.items():
   if not isinstance(v,list):continue
   counts=Counter(json.dumps(q,sort_keys=True) for q in v)
   repeats=[(json.loads(k),n) for k,n in counts.items() if n>1]
   dups[k]=len(v)-len(counts)
   if k=='labels':
    check(len(repeats)==72 and all(q['kind']=='wall' and q['t']==level and n==2 for q,n in repeats),level+' source label repeats')
   else:check(not repeats,level+' duplicates '+k)
 check([r[:2] for r in m['arrowLines']]==m['arrows'],level+' arrow centers')
 check(all(q['sx']==-q['uz'] and q['sz']==q['ux'] and q['ux']**2+q['uz']**2==1 and min(q['L'],q['W'])>0 for q in m['zebras']),level+' crosswalk axes')
 stalls=m['stalls'];park=plan['park']
 check(len(stalls)==park['count']==len(park['stalls'])==len({q['num'] for q in stalls})==len({tuple(q['c']) for q in stalls}),level+' stall identity')
 types=Counter(q['type'] or '일반' for q in stalls)
 paints=Counter(q['t'] for q in s['labels'] if q['kind']=='paint')
 conversions=[]
 for a,b in zip(park['stalls'],stalls):
  x,z=zip(*a['p'][0])
  width,depth=max(x)-min(x),max(z)-min(z)
  if b['face'][0]:width,depth=depth,width
  label=level+' '+b['num']
  check(dist((sum(x)/4,sum(z)/4,width,depth),(*b['c'],b['width'],b['depth']))<1e-7,label+' dimensions')
  t=a['t']
  if t=='경차' and width>=2.499 and depth>=4.999:
   t='';conversions.append(b['num'])
  check(t==b['type'] and paints[b['num']]==1,label+' paint/type')
 kinds=Counter(v['kind'] for v in s['labels'])
 values=[len(w['walls']),len(w['doors']),*[cnt[k] for k in fields[2:8]],len(stalls),*[types[k] for k in titles[9:14]],*[len(m[k]) for k in fields[14:19]],len(s['labels']),*[kinds[k] for k in fields[20:23]],*[len(s[k]) for k in fields[23:]]]
 checks={k:{'expected':n,'actual':v,'passed':n==v} for k,n,v in zip(fields,expected[level],values,strict=True)}
 for k,v in checks.items():check(v['passed'],level+' '+k)
 return dict(counts=dict(zip(fields,values)),checks=checks,y=plan['y'],h=plan['h'],normalisedCompact=conversions,wallTypes=walls,zones=Counter(q['num'].split('-')[0] for q in stalls),boardTypes=Counter(q['n'] for q in s['hangs']),attachmentTypes=Counter(q['n'] for q in s['wallAttach']),objects=list(s['objs']),sourceRepeats=dups,rampIds=[r['id'] for r in park['rampList']])
data={l:audit(l) for l in expected}
report=dict(passed=not errors,errors=errors,floors=data,sources=files)
(qa/'spec.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf8')
lines=['# 지하 주차층 원본 대조표','','지하4층과 지하3층은 신규 층입니다. 지하5층은 6차와 비교하기 위한 기준입니다. 표에는 명세의 배열을 직접 센 값을 적었습니다. 게임에서 생성한 화면의 검사는 별도 실행 결과를 참조하세요.','','| 항목 | B4 기준 / 집계 | B3 기준 / 집계 | B5 집계 |','|---|---:|---:|---:|']
for i,(t,k) in enumerate(zip(titles,fields,strict=True)):
 lines.append('| '+t+' | '+' | '.join((f'{expected[l][i]} / ' if l!='B5' else '')+str(d['counts'][k]) for l,d in data.items())+' |')
for name,key in [('주차 구역','zones'),('벽 두께와 높이','wallTypes'),('매단 판 종류','boardTypes'),('벽 부착물 종류','attachmentTypes')]:
 lines+=['','## '+name,'','| 종류 | B4 | B3 | B5 |','|---|---:|---:|---:|']
 for item in sorted({k for d in data.values() for k in d[key]}):
  lines.append('| '+item+' | '+' | '.join(str(d[key][item]) for d in data.values())+' |')
lines+=['','## 수량을 해석할 때','','- 주차칸의 번호와 중심 좌표는 각 층 안에서 한 번씩 나타납니다. 각 칸의 번호를 바닥에 한 번만 표시하는지, 도면 네 꼭짓점에서 구한 중심과 치수가 일치하는지 검사했습니다.',
'- 게임은 폭 2.5 m, 깊이 5 m 이상인 경차 칸을 일반 칸으로 바꿉니다. 도면의 경차 표기에서 B4는 6칸, B3는 5칸을 전환해 두 층 모두 실제 경차는 10칸입니다. 기준은 dept_build.js 1092행입니다.',
'- 각 층의 원본 글씨 목록에는 같은 층 이름이 위치와 속성까지 동일한 쌍으로 72곳에 기록돼 있습니다. 원본 개수를 지키기 위해 각 쌍을 두 건으로 집계했습니다. 다른 목록의 완전 중복은 없었습니다.',
'- 횡단보도 줄은 JSON 설명보다 본 게임을 우선했습니다. dept_build.js 133행과 1427행에 따라 긴 축은 차 진행 방향으로, 줄 사이 간격은 보행 방향으로 둡니다.',
'- 대표 물건 수는 objs의 키 개수입니다. 지하3층 램프에 있는 B2 방향 표기는 원본에 들어 있습니다. B2 층은 이번 범위에서 제외됩니다.',
'','## 출처와 재검사','','[게임 저장소](https://github.com/ankwangsue2-eng/factory-sim) · [본 게임](https://ankwangsue2-eng.github.io/factory-sim/) · [도면 코드](https://github.com/ankwangsue2-eng/factory-sim/tree/main/dept) · [명세 원본](https://github.com/ankwangsue2-eng/factory-sim/tree/main/lab/gpt/spec)',
'','[B4 원본 평면도]('+base+'lab/gpt/spec/B4_plan.png) · [B3 원본 평면도]('+base+'lab/gpt/spec/B3_plan.png)','',
'검사 대상은 ZIP에 보존된 도면과 코드, 명세 파일입니다. [검사 기록](checks/spec.json)에 각 원본 주소와 SHA-256, 층별 집계 및 전환된 칸 번호를 실었습니다. 루트에서 `python -B checks/spec.py`를 실행하면 파일 해시와 수량을 다시 대조합니다.','']
(root/'00_Spec.md').write_text('\n'.join(lines),'utf8')
print('spec',len(hashes),'inputs',len(data)*len(fields),'counts',errors)
if errors:raise SystemExit(1)
