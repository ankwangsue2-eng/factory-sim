"""Offline post-build checks. The image records are recreated with capture12.cjs."""
import hashlib,json
from pathlib import Path
D=Path(__file__).resolve().parents[1]
def read(k):return json.loads((D/'checks'/(k+'.json')).read_text(encoding='utf8'))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
current=digest(D/'index.html')
rows={}
def test(name,ok):
 if not ok: raise AssertionError(name)
 rows[name]=True
h=read('auditHalls')
c=h['counts']
test('4개 상영관',h['pass'] and len(h['rooms'])==4)
for room,coords,n in zip(h['rooms'],[(46,15.9,46,33.5),(40,56,40,44),(40,44.5,40,55.5),(50,36.2,50,32.6)],[123,57,55,96]):
 i=str(room['id'])
 test(i+'관 좌석',c['seats'+i]==n and c['wheelchair'+i]==2 and c['companion'+i]==2)
 for t,pos in [('in',coords[:2]),('out',coords[2:])]:
  v=[q for q in room['doors'] if q['use']==t]
  test(i+'관 '+t,len(v)==1 and (v[0]['x'],v[0]['y'])==pos and v[0]['w']==1.8)
test('영사실·스피커·반납대·전실',all(c[k]==v for k,v in dict(projectionRooms=4,projectors=5,projectionFireDoors=4,lightTraps=8,returnStations=4,projectionRacks=4,lensWindows=5,observationWindows=4,surroundSpeakers=58,subwoofers=8).items()))
nav=read('nav12')
test('시험 손님 10명과 실제 문',nav['pass'] and nav['seconds']==600 and nav['actors']==10 and not any(nav[k] for k in ('wallHits','bodyHits','doorHits','routeFailures')) and nav['entered']==nav['departed']>0)
play=read('integration12')
test('실행본과 검사본 일치',play['sha256']==current and play['pass'] and not play['errors'])
test('지상 1–17층 단면',len(play['levels'])==17 and all(f['world'] and f['gl']==0 and abs(f['cut']-f['expected'])<.001 and f['cached']['triangles']>1000 and f['slice']['wallCaps']>0 for f in play['levels']))
test('상층 사진 10장',all((D/'comparisons/floors'/f'{k}F.jpg').stat().st_size>23000 for k in range(8,18)))
# 1F, 2F and 3F are cuts through the same cinema group.
test('1~3층 절단 시 화장실 모델 일치',play['levels'][0]['wc']==play['levels'][1]['wc']==play['levels'][2]['wc'])
wc=[(q['female'],q['male'],q['urinal'],q['accessible']) for f in play['levels'] if f['k'] not in ('2F','3F') for q in f['wc']]
test('화장실 6곳',wc==[(10,3,6,2),(7,2,4,1),(8,2,4,1),(5,1,3,1),(7,2,4,2),(2,1,1,1)])
test('테라스 좌석',[r['cafe'][:2] for r in play['levels'][3:7]]==[[160,24],[160,36],[84,36],[42,36]])
yard=play['levels'][3]['yard']
test('마당 좌석·나무·스크린',[yard[x]for x in ('capacity','beanbags','mats','trees','screenPanels')]==[260,100,30,16,5])
media=read('media12')
test('미디어 체크섬',all(digest(D/'cinema'/k)==v for k,v in media.items()))
test('영상 8편과 포스터 11장',len([k for k in media if k.endswith('.mp4')])==8 and len([k for k in media if k.startswith('posters/')])==11 and not any('upcoming_05' in k for k in media))
a,b=read('frames-a11'),read('frames-a12')
test('촬영 오류 없음',not a['errors'] and not b['errors'] and b['sha256']==current)
ids=set()
for q in read('poses12'):
 k=q['key']
 if not q.get('individual'):ids.add(int(k[:2]))
 for tag,r in [('a11',a),('a12',b)]:
  if q.get('individual') and tag=='a11':continue
  f=r['frames'][k]
  assert f['p']==q['p'] and f['sha256']==digest(D/'comparisons'/tag/(k+'.jpg')) and f['gl']==0 and f['result']['base']['triangles']>0,(tag,k)
test('26개 번호와 같은 시점 41쌍',len(a['frames'])==41 and len(b['frames'])==49 and ids==set(range(1,27)))
test('실제 재생 프레임',all(any(v[0]==name and v[3]=='video' and v[4]>=2 for v in b['frames'][k]['result']['media']) for k,name in [('06b','S-HALL4'),('Rb','S-OUT')]))
test('비교판 11장과 요약 2장',len(list((D/'comparisons/boards').glob('*.jpg')))==13)
res={'sha256':current,'a11':a['sha256'],'assertions':rows,'note':'자동 검증 가능 항목만 집계. 도면 차이와 성능 해석은 00_Spec.md 및 02_Report.md 참고.'}
(D/'checks/r12.json').write_text(json.dumps(res,ensure_ascii=False,indent=1),encoding='utf8')
print('R12',len(rows),'checks passed',current)
