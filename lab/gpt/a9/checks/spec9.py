"""Check frozen data for B1 and the four preserved parking floors. Run with Python 3.10+."""
from pathlib import Path
from collections import Counter
from hashlib import sha256
from math import dist
from urllib.parse import unquote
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
hashes.update({
  "B1/art/BUN__BRICK_로고.jpg": "9370be0c718a3eaf1af375b133b7df8dfdacf26aff8e0a459dafaf61b88d83ec",
  "B1/art/BUN__BRICK_음식사진.jpg": "c93866a7da589af2d9633c1757467dc2a9dc62443efeef3d56917724dc5770df",
  "B1/art/CAVELIAN_로고.jpg": "86ce11a708523c92495456a0c83fa47309f35d76406034713c00a54ed67d48d3",
  "B1/art/CAVELIAN_음식사진.jpg": "99f13bf35bba577e1d648f24a72ea8b4b49d725b2556b3ac85e4b56be8ad2fcf",
  "B1/art/CRÉMOLLE_로고.jpg": "2aa578f0fffa8c07ef4a9f8b16fe48a04177b09fa2865abf65714f9d8e241c93",
  "B1/art/CRÉMOLLE_음식사진.jpg": "2b03370a7d1417820d0deaf2ea4b8b673dfda0952ea29f672243b682dad8556c",
  "B1/art/노을_마당_로고.jpg": "ef3891daefd75e8b194ac3329cab7059d89b95b7eb31fba45bf4952862e48d51",
  "B1/art/노을_마당_음식사진.jpg": "73cc47d11e1b35fdb5f891baaf536d4e1537a71230e5bc65c4563ac5cc73d1f3",
  "B1/art/도롱_분식_로고.jpg": "07e6885c7378164d7c06c8fc67564539e32ee3592ce46e6dcf8b7fb2498040b5",
  "B1/art/도롱_분식_음식사진.jpg": "8eb4be9582c8297e7e8ccba8c2205331346744ff49ca0a37a677434296d4486f",
  "B1/art/면가락_칼국수_로고.jpg": "7d556994eb0733376b981a8a7cd2ca742614d4cccab32058851a53bac152cca7",
  "B1/art/면가락_칼국수_음식사진.jpg": "4269e696f21bff4b3711a75e2c90e7c5a3972a76d341efa6fe89c9f54f7dd8af",
  "B1/art/무쇠솥_곰탕_로고.jpg": "10aa233ad810b2e8b7381bc66c89aa892317eec6561fff3b76e2a7816fab6322",
  "B1/art/무쇠솥_곰탕_음식사진.jpg": "cd933210378e4f25c30cfbdfa6ecb01e775cd675dc2e2e301e77f170ad8ef050",
  "B1/art/물비늘_수산_로고.jpg": "8625070881acbfc55de375b67916017ef43e891506f95be62d12a38053c0c022",
  "B1/art/물비늘_수산_음식사진.jpg": "ead78f3a41a9ba3052aeb6e5a3f4a8c8487b9c84014a78cb4468f6ae6d1b33f7",
  "B1/art/밀결_베이커리_로고.jpg": "5ecdd704c58d9a72c51c706c29366a4c78718fe9356e2fa968702c401e1a1711",
  "B1/art/밀결_베이커리_음식사진.jpg": "dc71082d51a54108123b23961b19c4f2e78cf27370799e033d1e5701d88b001c",
  "B1/art/보드레_과자점_로고.jpg": "a67bbcf58bb3e03542a7d782ffa59a5bd562e9bf034df1d05eeb5c3b255d09d8",
  "B1/art/보드레_과자점_음식사진.jpg": "d73194fd105217e025c54ed65b89ee6e1dc15267cd8a7e281421c0b5f31fa423",
  "B1/art/붉은등_반점_로고.jpg": "f54392045f37d89d10d6da3f3e45209a7e3a72a46de82cc881e242d8d9ce315b",
  "B1/art/붉은등_반점_음식사진.jpg": "e00402d32bb3c8542f2c2517aa5493fd77cda02fda1c9e41db540339a90da89d",
  "B1/art/사테라_쌀국수_로고.jpg": "d92dfef352e4da460d645c815419329d3d1e6ad01cdf9d8a115fae3837581cdf",
  "B1/art/사테라_쌀국수_음식사진.jpg": "df9e155e0bd3920cc2f7fae1c1360c6b981a85c5d2fc2ebc9be1b13c121db07a",
  "B1/art/새곳간_그로서리_로고.jpg": "49bef60a4a0fb48e4b6a68f00fca2158c958a229efcc859ddd8a3934f04e6032",
  "B1/art/새곳간_그로서리_음식사진.jpg": "5c609da792c22d0cf25e9fa95b65c3a11d6934bc579f9c073088723f812f4c47",
  "B1/art/오늘찬_델리_로고.jpg": "5b4f022618a8abf5af789bbb3ae53b742dd9ae787f2997a504fa101f90c8ba5b",
  "B1/art/오늘찬_델리_음식사진.jpg": "2c5e7be2222736076717785e32b2c119b15b4b5450fb36ee4329a36dd91b9dac",
  "B1/art/유즈나미_라멘_로고.jpg": "a7384e26d15951dc48cd37c18fa9779231ce2a367f0586032a9452a70d011ea9",
  "B1/art/유즈나미_라멘_음식사진.jpg": "c1172e1abf76310f7a3b852c289d3186a5a58f372b5dd7b03a8e3798a2838ec6",
  "B1/art/푸른장_신선마켓_로고.jpg": "a7ac61ffbca70bc1e4ac58886490483ea8c1605c4d9b6edfb7595b61c5fef369",
  "B1/art/푸른장_신선마켓_음식사진.jpg": "24086b320667f6cb790df72f4c07d45d39ce4c2175410d1a0f5da1901b241970",
  "B1/art/한상마루_푸드홀_로고.jpg": "f9a43ed3ef817f29bd47bf6ef21545b1c0bee49a974d483da00933af3ffe59bc",
  "B1/art/한상마루_푸드홀_음식사진.jpg": "3ea9359d4f703a427638196ae2bd092e24e01c6b6ce4268226ce7d8f851ffcfc",
  "B1/art/해돋이_마당_로고.jpg": "1ea511ffac8b2e59f9af04bd41aa32e8cd22803d2e2861105f967cb8da3e2421",
  "B1/art/해돋이_마당_음식사진.jpg": "0dc643ac6d626cf3b0ddf9688b5fc47d50aa9f51c88c04ec0e5c23dc45a29a50",
  "B1/B1.js": "fa5ea7a968c1dd2fadb5dfb971cafcee5ea91173bcffb47e221335ad2db37a25",
  "B1/B1_plan.png": "67be75f4234c8606800a14ea9afecde2052ba2eec024ce8cb67fdd0988784e08",
  "B1/B1_signs_objects.json": "b48de8cb1d73f5619817f55fe5b84536bee6e29f11edf4e981e8a7ad877874e3",
  "B1/B1_walls_doors.json": "0bc6c2f7a204cf6cb2fb844692ffde7c904358b2872a2d49c9a21a327cdfb4fe",
  "B1/dept.js": "445a6097863819bac52f0db3f00c727d68a3755a90838a5fb34eccc53b4c99bc",
  "B1/dept_b1back.js": "999ab0065519fbdbd0a7e8fde1aa64d7db224472644284a739273afc03e5b5fc",
  "B1/dept_b1fire.js": "6c8d97b5bd4be9d7e24f32fceed85618e61b424e0465995445c7326ef7b6d88b",
  "B1/dept_b1staff.js": "45f854761d7df5062969c22cccb038022a8153a1077d14787f8fa087c1122d12",
  "B1/dept_b1store.js": "d10dcbcbfad6694112ac1505697cd3f8c33ffeffb9af97df734a59b7854522ed",
  "B1/dept_b1wc.js": "aa198ac5f8f3cd55d201b33b9d3402b37df089b9d28b4f0171fc8d79028c3011",
  "B1/dept_build.js": "4505d87c91961fe25d7f304ef57ccf95f3fd3a4b9ebdd52dcfc1882eaf62ef13",
  "B1/dept_food.js": "7b3a937760c9c77b80c670c4907ccaff1dc70c9ac38778fa4147e5f74f275792",
  "B1/dept_light.js": "000104716640f557c3055f819297264b0dc1791f663cf9632f466ee875b5a559",
  "B1/dept_mat.js": "04d60d3480d63f442b80fa3f3a4d4b4dd2847cdd431372d894ec133522c57d44",
  "B1/dept_park.js": "c63ef32af71375991ca066b6842efe6a8db835d9f4ea0bba2376fd11f5755a6c",
  "B1/floorview.js": "4a5416fd20029f964a6c07190de2e7b5af28931b68ff42efd72a20f66f901514",
  "B1/images.json": "ee7b64bbf4fe879a693d0f3aa7e4447326b253415740f359f9b4ac43db4d2b15",
  "B1/그림목록.md": "448710dacc31b3fe11af35e842cbcd4a39bcb120b3e8158213b306392d6d9cd2",
  "B1/매장_브랜드표.md": "ff563aee131e20a8a4316fadb15c21ea1328e20728375d2b014bbcac0c8cc5e1"
})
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
 if name.startswith('B1/'):
  if p in ('B1_plan.png','B1_signs_objects.json','B1_walls_doors.json'):url=base+'lab/gpt/spec/'+p
  elif p=='images.json':url='https://github.com/ankwangsue2-eng/factory-sim/tree/main/docs/dept/브랜드/그림/B1'
  elif p.endswith('.md'):url=base+'docs/dept/브랜드/'+p
  elif p.endswith('.jpg'):url=base+'docs/dept/브랜드/그림/B1/'+p
  elif p=='B1.js':url=base+'dept/B1.js'
  else:url=base+p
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
keys=['B1','B2','B3','B4','B5']
data={l:audit(l) for l in keys[1:]}
for d in data.values():
 d['counts']['cold']=0
 d['checks']['cold']=dict(expected=0,actual=0,passed=True)
fields.append('cold');titles.append('냉장·냉동문')
expected['B1']=[556,78,0,2,26,18,6,21,*([None]*11),227,189,19,19,11,109,149,0,6,None,5]
b1=root/'B1'
w=json.loads((b1/'B1_walls_doors.json').read_bytes())
s=json.loads((b1/'B1_signs_objects.json').read_bytes())
plan=json.loads((b1/'B1.js').read_text('utf-8-sig').split(']=',1)[1].strip().rstrip(';'))
runtime=json.loads((qa/'audit9.json').read_bytes())
check(runtime['passed'] and not runtime['errors'],'game build')
for key,r in runtime['groups'].items():
 check(r['expected']==r['actual']==r['matched'] and not r['changed'] and r['expectedSHA256']==r['actualSHA256'],key+' game records')
check(s['floor']==w['floor']==plan['n']=='B1' and plan['h']==5 and plan['y']==-5,'B1 floor')
check(not (b1/'B1_floor_marks.json').exists() and not plan.get('park'),'B1 floor marks absent')
cnt=Counter(v['type'] for v in w['doors'])
walls=Counter(f"{q['thick_m']}m/h{q['height_m']}" for q in w['walls'])
kinds=Counter(v['kind'] for v in s['labels'])
check(cnt==w['door_type_count'] and walls==w['wall_type_count'],'B1 wall and door type')
for k,n in s['counts'].items():
 check((kinds if k=='labelKinds' else len(s[k]))==n,'B1 '+k)
values=[len(w['walls']),len(w['doors']),*[cnt[k] for k in fields[2:8]],*([None]*11),len(s['labels']),*[kinds[k] for k in fields[20:23]],*[len(s[k]) for k in fields[23:28]],None,cnt['cold']]
checks={k:{'expected':n,'actual':v,'passed':n==v} for k,n,v in zip(fields,expected['B1'],values,strict=True) if n is not None}
for k,v in checks.items():check(v['passed'],'B1 '+k)
for k in ('walls','doors','labels','hangs','wallAttach','objs','protect','restroomEntries'):
 check(runtime['groups'][k]['actual']==checks[k]['actual'],'B1 game count '+k)
types=Counter(r['c'] for r in plan['rooms'])
check(types==runtime['game']['roomTypes'] and len(plan['rooms'])==41,'B1 41 rooms')
check(len(plan['cores'])==15 and plan['corr']['w']==5.5,'B1 cores and circulation')
rooms={}
for room in plan['rooms']:
 points=[v for pg in room['p']for ring in pg for v in ring]
 xs,zs=zip(*points)
 rooms[room['id']]=dict(name=room['n'],category=room['c'],bounds=[min(xs),min(zs),max(xs),max(zs)],vertices=len(points),polySHA256=sha256(json.dumps(room['p'],separators=(',',':')).encode()).hexdigest())
check(len(rooms)==41 and len(set(r['polySHA256']for r in rooms.values()))==41,'B1 unique room footprints')
data['B1']=dict(counts=dict(zip(fields,values)),checks=checks,y=plan['y'],h=plan['h'],area=plan['area'],wallTypes=walls,doorTypes=cnt,zones={},boardTypes=Counter(v['n'] for v in s['hangs']),attachmentTypes=Counter(q['n'] for q in s['wallAttach']),objects=list(s['objs']),roomTypes=types,employeeLot=runtime['employeeLot'],customerCorridorWidth=plan['corr']['w'])
data={k:data[k] for k in keys}
def jpeg_size(p):
 b=p.read_bytes()
 if b[:2]!=b'\xff\xd8':raise ValueError('JPEG '+p.name)
 i=2
 while i<len(b):
  while i<len(b) and b[i]==255:i+=1
  code=b[i];i+=1
  if code in (0xC0,0xC1,0xC2,0xC3):
   return int.from_bytes(b[i+5:i+7],'big'),int.from_bytes(b[i+3:i+5],'big')
  if code==0xDA:break
  i+=int.from_bytes(b[i:i+2],'big')
 raise ValueError('JPEG dimensions '+p.name)
def mdrows(p,start):
 return [[q.strip()for q in line.strip().split('|')[1:-1]] for line in (b1/p).read_text('utf8').splitlines()if line.startswith(start)]
inventory=mdrows('그림목록.md','| B1 |')
brands=mdrows('매장_브랜드표.md','| B1-')
manifest=json.loads((b1/'images.json').read_bytes())
paths=[unquote(url.split('/')[-1])for url in manifest]
actual={p.name for p in (b1/'art').glob('*.jpg')}
check(len(inventory)==len(paths)==len(actual)==36 and set(paths)==actual,'36 JPEGs')
check(len(brands)==len(set(b[2] for b in brands))==19 and len(set(b[0]for b in brands))==12,'19 names, 12 rooms')
check(len({q[1] for q in inventory})==18,'18 pictured brands')
check(all(q[4]=='✅'for q in inventory),'complete image list')
rows=json.loads((b1/'placements.json').read_bytes())
placements={q['name']:q for q in rows}
check(len(rows)==len(placements)==18 and sorted(q['id']for q in rows)==list(range(18)),'18 unique placement references')
check(len({tuple(q[t][:3]) for t in ['logo','food'] for q in rows})==36,'unique image centres')
atlas=json.loads((b1/'atlas.json').read_bytes())
tex={q['name']:q for q in atlas['records']}
check(len(tex)==len(atlas['records'])==36 and set(tex)==actual,'all original files in atlas')
check(len({(q['kind'],q['page'],q['cell']) for q in tex.values()})==36,'unique atlas tiles')
check(set(atlas['pages'])=={'logo0.jpg','logo1.jpg','food0.jpg','food1.jpg'},'paired sheets')
for fileName,meta in atlas['pages'].items():
 path=b1/fileName
 width,height=jpeg_size(path)
 check(width==meta['width'] and height==meta['height'] and max(width,height)<=2048 and path.stat().st_size==meta['size'] and sha256(path.read_bytes()).hexdigest()==meta['sha256'],fileName+' embedded source')
assets=[]
for i,entry in enumerate(brands):
 room,roomTitle,name=entry[:3]
 name=name.strip('*')
 check(room in rooms and roomTitle==rooms[room]['name'],name+' room')
 filesHere={}
 for fileLine in (q for q in inventory if q[1]==name):
  kind=fileLine[2]
  stem=name.replace(' ','_').replace('&','')
  fileName=stem+'_'+kind+'.jpg'
  check(fileName in actual,name+' image exists')
  file=b1/'art'/fileName
  size=jpeg_size(file)
  rh,rv=map(int,fileLine[3].split(':'))
  check(size[0]*rv==size[1]*rh,name+' JPEG ratio')
  filesHere[kind]=dict(name=fileName,size=size,sha256=sha256(file.read_bytes()).hexdigest())
 if room=='B1-26':
  check(not filesHere and name not in placements and name=='든든 직원식당','staff canteen has no retail images')
  row=None;role='직원 식당'
 else:
  row=placements.get(name)
  check(set(filesHere)=={'로고','음식사진'} and row and row['room']==room,name+' correct assignment')
  for j,key in enumerate(['로고','음식사진']):
   check(filesHere[key]['name']==paths[2*row['id']+j],name+' atlas tile '+key)
   ref=tex[filesHere[key]['name']]
   check(ref['kind']==('logo','food')[j] and ref['id']==row['id'] and (ref['page'],ref['cell'])==divmod(row['id'],9),name+' sheet index '+key)
   check(ref['sha256']==filesHere[key]['sha256'] and tuple(ref['original'])==filesHere[key]['size'],name+' hash '+key)
   meta=atlas['pages'][ref['kind']+str(ref['page'])+'.jpg']
   check(3*ref['gpu'][0]==meta['width'] and 3*ref['gpu'][1]==meta['height'],name+' sheet dimensions '+key)
   filesHere[key]['page']=ref['page'];filesHere[key]['cell']=ref['cell']
  role='좌석 광장' if room in ('B1-14','B1-15') else '푸드홀 입구' if name=='한상마루 푸드홀' else entry[-1] if room=='B1-05' else '식품 매장'
  if role.startswith('주방 '):check(role=='주방 '+str(row['kitchen'])+'번',name+' kitchen assignment')
  for k,expectedRatio in [('logo',1),('food',4/3)]:
   x,y,z,nx,nz,width,height=row[k]
   check(abs(nx*nx+nz*nz-1)<1e-4 and min(width,height)>0 and abs(width/height-expectedRatio)<.005 and 0<y<5,name+' '+k+' panel')
   a,b,c,d=rooms[room]['bounds']
   check(a-2<x<c+2 and b-2<z<d+2,name+' '+k+' room bounds')
 assets.append(dict(name=name,room=room,role=role,images=filesHere,placement=row))
check(len({q['room']for q in assets if q['images']})==11 and len([q for q in assets if q['room']=='B1-05'])==8,'11 customer rooms including 7 kitchens and hall heading')
report=dict(passed=not errors,errors=errors,floors=data,sources=files,brands=assets,rooms=rooms,game=runtime['groups'])
(qa/'spec9.json').write_bytes((json.dumps(report,ensure_ascii=False,indent=2)+'\n').encode())
def table(head,rows):
 return ['| '+' | '.join(head)+' |','|'+('|'.join(['---']*len(head)))+'|',*['| '+' | '.join(map(str,row))+' |'for row in rows]]
lines=['# 9차 대조표 · 지하 1층 식품관과 지하 2~5층','','왼쪽 숫자는 기준값, 오른쪽은 명세를 직접 집계한 값입니다. —는 해당 층의 독립 명세가 없는 항목입니다. 지하 2~5층은 8차 자료를 보존했습니다. 실행 성능과 평가 결과는 [검사 보고서](02_Report.html)에서 확인할 수 있습니다.','','## 공통 구조와 표지','']
def row(i):
 k=fields[i]
 return [titles[i],*[f"{data[l]['checks'][k]['expected']:,} / {data[l]['counts'][k]:,}"if k in data[l]['checks']else '—'for l in keys]]
lines+=table(['항목',*keys],[row(i) for i in [0,1,29,*range(2,8),*range(19,28)]])
lines+=['','## 주차층 전용 바닥 표시','']+table(['항목',*keys],[row(i)for i in [*range(8,14),28,*range(14,19)]])
lines+=['','## 지하 1층 원본 실행 대조','',
 '게임 원본의 높이는 지하 1층 바닥 −5 m, 층고 5 m입니다. 지하 1층 평면은 41개 방과 15개 코어로 구성되며 도면에 표시한 면적은 21,552 m²입니다. 손님과 직원의 통로는 원본 평면과 방 경계를 따릅니다. 손님 복도의 기준 폭은 5.5 m입니다.','',
 '원본에 기록된 문 후보 141개 중 게임은 63개를 생략하고 78개를 그립니다. 벽의 중심·길이·방향·두께·높이, 문의 양쪽 방·위치·폭·방향·종류를 대조했습니다. 글씨는 문자열을 포함한 전체 기록, 물건은 종류별 대표 위치를 비교했습니다. 대표 물건 수는 기준점이 기록된 종류 수입니다.','']
gn=['벽','문','글씨','매단 판','벽 부착물','대표 물건','보호 구역','화장실 입구','방 분류']
lines+=table(['항목','기준','게임 생성','모든 필드 일치','차이'],[[name,r['expected'],r['actual'],r['matched'],r['changed']]for name,r in zip(gn,runtime['groups'].values(),strict=True)])
lines+=['','### 직원 전용 구역','',
 '지하 1층에는 별도의 바닥 표시 명세가 없습니다. B1-27의 직원 전용 주차 구역은 게임의 dept_b1back.js에서 생성합니다. 주차할 수 없는 빗금 구역을 제외하면 91칸이며 일반 74칸, 경차 9칸, 전기차 5칸, 장애인 3칸입니다. 이 구역을 지하 2~5층 주차장 합계에 더하지 않았습니다. 게임에 이미 있는 바닥 글씨 19개는 표지 명세 수에 포함했습니다.','',
 '## 식품관 배치와 그림','',
 '브랜드표 19행은 12개 방을 가리킵니다. 손님 구역 11개 방에 그림 18쌍이 배정됩니다. 식품 매장 8곳, 푸드홀 주방 7곳, 푸드홀 전체 1곳, 좌석 광장 2곳입니다. B1-26의 든든 직원식당은 원본 그림 목록에 없어 별도 광고를 넣지 않았습니다.','',
 '아래 좌표는 층 바닥 기준 X, Y, Z 순서이며 단위는 m입니다. 매장 윤곽은 게임 방 경계이고 그림 중심은 해당 매장 앞의 9차 배치값입니다. 로고와 사진의 원본 파일명·해시·방향·표시 크기는 [검사 원자료](checks/spec9.json)에 기록했습니다.','']
def xyz(e,t):return ', '.join(f'{v:.2f}'for v in e['placement'][t][:3]) if e['placement'] else '—'
lines+=table(['방','용도','이름','로고 중심','음식 사진 중심'],[[e['room'],e['role'],e['name'],xyz(e,'logo'),xyz(e,'food')]for e in assets])
lines+=['','## 지하 1층 방과 부서','',
 '아래 분류는 게임의 방 코드입니다. 부서별 방 개수와 매장 수는 구분했습니다. 막힌 공간도 원본의 방 개수에 포함합니다.','']
cat={'store':'창고·부속 공간','food':'식품 매장','staff':'직원 시설','fnb':'식당·주방·좌석','wc':'화장실','dock':'하역·물류','service':'고객 편의'}
lines+=table(['분류','코드','방 수'],[[cat[k],k,v]for k,v in types.items()])
lines+=['']+table(['방 번호','방 이름','분류','X 범위 m','Z 범위 m'],[[id,q['name'],q['category'],f'{q["bounds"][0]:.2f} ~ {q["bounds"][2]:.2f}',f'{q["bounds"][1]:.2f} ~ {q["bounds"][3]:.2f}']for id,q in rooms.items()])
for name,key_ in [('벽 종류','wallTypes'),('매단 판','boardTypes'),('벽 부착물','attachmentTypes'),('주차 구역','zones')]:
 lines+=['','## '+name,'']+table(['종류',*keys],[[item,*['—'if key_=='zones'and l=='B1'else data[l][key_].get(item,0) for l in keys]] for item in sorted({k for d in data.values()for k in d[key_]})])
lines+=['','## 확인 자료','',
 '- [지하 1층 평면](B1/B1_plan.png) · [벽·문](B1/B1_walls_doors.json) · [표지·물건](B1/B1_signs_objects.json)',
 '- [매장 브랜드표](B1/매장_브랜드표.md) · [그림 목록](B1/그림목록.md) · [간판과 홍보판 좌표](B1/placements.json)',
 '- [게임 빌드 대조](checks/audit9.json) · [집계와 원본 해시](checks/spec9.json)',
 '- 지하 2층은 원본 칸 배열과 실제 게임 수량 139칸을 적용했습니다. 기존 주차층의 반복 표기와 경차 크기 보정도 8차와 같습니다.']
(root/'00_Spec.md').write_bytes(('\n'.join(lines)+'\n').encode())
print('B1–B5 sources',len(hashes),'counts',sum(len(q['checks'])for q in data.values()),'brand rows',len(assets),'errors',errors[:8])
if errors:raise SystemExit(1)
