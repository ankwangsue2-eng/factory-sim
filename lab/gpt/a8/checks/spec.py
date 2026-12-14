"""Check frozen data for the four parking floors. Run with Python 3.10+."""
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
  "B5/src/spec/B5_walls_doors.json": "0688ed68e7661d8c35a82d0efedfcaf08a0cbebc826a1c692a0987b353d181de",
  "levels/B3.js": "774a68585eb10b7212376ccd3615c2b3d538ca8e5414e21650179be6947c2e81",
  "levels/B3_floor_marks.json": "0f2fe7dd3ee760639639443df40648b04aa4591630b1bd2971ff908baba6a566",
  "levels/B3_signs_objects.json": "3d4a3c1fae45d0dc79a0814a39e65d6eb5c69f2b186936cb2e2aec73bfd974d8",
  "levels/B3_walls_doors.json": "f84ddb7c0db6e3d9afba436c31c65d059cc24fb5da15855abc938889db3ab4a2",
  "levels/B4.js": "d140f969d2e1759dbff85ade87d82f75620c78b292209f656fbfe405b9756eae",
  "levels/B4_floor_marks.json": "e95b1abc1b315dd99f4c2a0137860de50aaecfb65565930042817e0a17259d04",
  "levels/B4_signs_objects.json": "c221a9c0f79da144b5ee73d4382cacc48f3eceeada28660a40a381017559168b",
  "levels/B4_walls_doors.json": "708f81fe89654356f2feb2f2f0e1e2dcc1bef2f7be773aaf4dd7380e105177c5",
  "levels/B5.js": "b4ca1cbaf927cb44eba74cde7cf0328d7b7fac7373b482b51340944dcce720be",
  "levels/dept.js": "df4345ce14a1c1eb9cab71f632d1defd208c9420bb5de397fa11124603bcf72f",
  "levels/dept_build.js": "4595ceda91e8c2494099609499a8fa15f517debd7876ceb91a3312c7b6317ef5",
  "levels/dept_park.js": "c63ef32af71375991ca066b6842efe6a8db835d9f4ea0bba2376fd11f5755a6c",
  "levels/dept_pguide.js": "611900f1d56a273b151b56938cf8f1650b20dec5b92ccc44813bf06675e9109e",
  "levels/floorview.js": "4a5416fd20029f964a6c07190de2e7b5af28931b68ff42efd72a20f66f901514",
  "levels/B2.js": "ba3ae01ab779e4a6b4c9c3d90420cf8a67d88b2be2d3c49984585e1d790bdafc",
  "levels/B2_walls_doors.json": "e830b1428d0b000eec50947c8aabdac8ec96e754355d32ce73d45e8263e683c6",
  "levels/B2_floor_marks.json": "571ca164b803d4daae2c39b2681cba2559385857f9482ad05a8a7886c9ae339f",
  "levels/B2_signs_objects.json": "0bb950acaac1fe67def67b7625d9f105244f9df532286ac6d6c96c7e8956f131",
  "levels/dept_food.js": "7b3a937760c9c77b80c670c4907ccaff1dc70c9ac38778fa4147e5f74f275792",
  "levels/B2_plan.png": "c6bcba18601bd535d76f7105650b5a4c64e73b518ea93899adf78e3b1679a74b",
  "levels/exit.md": "3549ed1038cae85a495fbc8fb9e7eaeff0faee0ec7570379eabba74404c3a8c9",
  "levels/exit.jpg": "1596ebea6a863affd9af2fca8705b19c347aca7d9369b34c7a3f7cc03ad5b1d3",
  "levels/art/광고판1_VALDREN.jpg": "3dc673af33471fe171bcab30df9acb3a3cc5037be65a52f5aed73c86b4eb35a6",
  "levels/art/광고판2_ONYVERE.jpg": "bb47bcaf91b38125f43a7305290627c8b5e3ec3c805020bfdb576eef252bb3e3",
  "levels/art/이름.md": "424e585a4d6a27945e959f95ebbd07037f78fe23c0f9551a077e84a4a0949af5",
  "levels/art/팝업1_베이커리.jpg": "a1de0a2d1b5bd43e7d3b24cca20d8fb9eefcb503b4579611236805d07f732e74",
  "levels/art/팝업2_화장품.jpg": "d5a407d2dbb497613a7b8df94f2d0146b877e63894f26a5af936a32e930ce0cb"
}
expected={
'B2':[566,102,12,6,31,27,4,22,139,0,0,0,0,0,40,18,18,10,3,790,600,43,147,41,117,99,5,4,139],
'B4':[490,68,8,3,9,23,4,21,264,227,10,14,8,5,56,25,25,14,15,1227,883,35,309,68,83,47,6,4],
'B3':[498,67,8,3,8,23,4,21,347,300,10,18,12,7,58,25,25,14,15,1520,1085,35,400,68,80,47,6,4],
'B5':[481,69,8,3,10,23,4,21,265,228,10,14,8,5,57,25,25,14,15,1236,891,37,308,68,85,49,6,4]}
for key in ('B3','B4','B5'):expected[key].append(0)
fields='walls doors auto open staff fire wc ev stalls normal compact electric accessible expectant zebras arrowLines arrows noEntry speedBumps labels wall sign paint hangs wallAttach objs protect restroomEntries valet'.split()
titles='벽 문 자동문 트임 직원문 방화문 화장실문 엘리베이터문 주차칸 일반 경차 전기차 장애인 임산부 횡단보도 화살표선 화살표 진입금지 과속방지턱 글씨 벽글씨 표지글씨 바닥글씨 매단판 벽부착물 대표물건 보호범위 화장실입구 발렛'.split()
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
 if p.startswith("exit."):url=base+"lab/gpt/spec/표지_2026-12-14_출구방향"+("_시안" if p.endswith('.jpg') else '')+file.suffix
 if p=='B2_plan.png':url=base+'lab/gpt/spec/'+p
 if '/art/' in name:url=base+'lab/gpt/spec/B2_그림/'+('팝업_이름.md' if p=='이름.md' else p)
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
    check(len(repeats)==(24 if level=="B2" else 72) and all(q['kind']=='wall' and q['t']==level and n==2 for q,n in repeats),level+' source label repeats')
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
 values=[len(w['walls']),len(w['doors']),*[cnt[k] for k in fields[2:8]],len(stalls),*[types[k] for k in titles[9:14]],*[len(m[k]) for k in fields[14:19]],len(s['labels']),*[kinds[k] for k in fields[20:23]],*[len(s[k]) for k in fields[23:28]],types['발렛']]
 checks={k:{'expected':n,'actual':v,'passed':n==v} for k,n,v in zip(fields,expected[level],values,strict=True)}
 for k,v in checks.items():check(v['passed'],level+' '+k)
 return dict(counts=dict(zip(fields,values)),checks=checks,y=plan['y'],h=plan['h'],normalisedCompact=conversions,wallTypes=walls,zones=Counter(q['num'].split('-')[0] for q in stalls),boardTypes=Counter(q['n'] for q in s['hangs']),attachmentTypes=Counter(q['n'] for q in s['wallAttach']),objects=list(s['objs']),sourceRepeats=dups,rampIds=[r['id'] for r in park['rampList']])
data={l:audit(l) for l in expected}
report=dict(passed=not errors,errors=errors,floors=data,sources=files)
(qa/'spec.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf8')
lines=['# 8차 대조표 · 게임의 네 주차층','','각 칸 왼쪽은 기준, 오른쪽은 원본 명세의 직접 집계입니다. 생성된 모형은 02_Report.html에서 비교합니다.','','| 항목 | B2 | B4 | B3 | B5 |','|---|---:|---:|---:|---:|']
for i,(t,k) in enumerate(zip(titles,fields,strict=True)):
 lines.append('| '+t+' | '+' | '.join(f"{expected[l][i]} / {d['counts'][k]}" for l,d in data.items())+' |')
for name,key in [('주차 구역','zones'),('벽 종류','wallTypes'),('매단 판','boardTypes'),('벽 부착물','attachmentTypes')]:
 lines+=['','## '+name,'','| 종류 | B2 | B4 | B3 | B5 |','|---|---:|---:|---:|---:|']
 for item in sorted({k for d in data.values() for k in d[key]}):
  lines.append('| '+item+' | '+' | '.join(str(d[key].get(item,0)) for d in data.values())+' |')
lines+=['','- B2 도면 제목에 예전 수량 124가 남아 있습니다. 실제 칸 139개와 별도 추출표 139개가 일치합니다.','- 게임 원본에 같은 층 이름이 겹쳐 기록된 표기가 B2 24쌍, 다른 세 층은 각각 72쌍 있습니다. 원본 수량 그대로 보존합니다.','- B2 발렛의 화살표 18개는 대기줄에 붙은 방향 표시와 따로 집계합니다. 횡단보도의 긴 축은 본 게임의 xwBars와 같습니다.','- 본 게임의 발렛 칸은 개별 유도등 없이 층 안내판에만 수량을 표시합니다.','- 원본 주차칸 분류는 dept_build.js의 경차 칸 크기 보정을 거칩니다.','- 원본 해시와 주소는 checks/spec.json을 참조하세요.']
(root/'00_Spec.md').write_bytes(('\n'.join(lines)+'\n').encode())
print('spec',len(hashes),'inputs',len(data)*len(fields),'counts',errors[:6])
if errors:raise SystemExit(1)
