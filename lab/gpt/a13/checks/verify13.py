"""Offline post-build checks. The image records are recreated with capture13.cjs."""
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
nav=read('nav13')
test('시험 손님 10명과 실제 문',nav['pass'] and nav['seconds']==600 and nav['actors']==10 and not any(nav[k] for k in ('wallHits','bodyHits','doorHits','routeFailures')) and nav['entered']==nav['departed']>0)
play=read('integration13')
test('실행본과 검사본 일치',play['sha256']==current and play['pass'] and not play['errors'])
test('지상 1–17층 단면',len(play['levels'])==17 and all(f['world'] and f['gl']==0 and abs(f['cut']-f['expected'])<.001 and f['cached']['triangles']>1000 and f['slice']['wallCaps']>0 for f in play['levels']))

import runpy,contextlib,io
test('실행 첫 화면 DPR',play['start']['dpr']==2 and play['start']['scale']==1 and not play['start']['errors'])
test('외부 복귀',play['restore']['exterior'] and not play['restore']['gl'] and not play['restore']['localClip'])
test('실내 둘러보기와 단면 전환',play['navigation']['ref']=='14a' and not play['navigation']['inside'])
b1=play['gate']
test('지하 1층',not b1['gl'] and not b1['errors'] and len(b1['wc'])==5)
gate=b1['gate']
test('식품관 바닥·소파·사인벽·직원실 철거',not any(gate[k] for k in ['overlay','oldLandings','staffRoom','wideLight','sofas','signWall']) and gate['letters']=='CINEMA')
test('유리 승강기·에스컬레이터',len(read('gate13')['checks'])==42 and read('gate13')['realWC'])
xy=[[295,14.2,296.9,16.4],[303.1,14.2,305,16.4]]
for floor,ls in [('B1',b1['ev']),('1F',play['levels'][0]['service']['EV'])]:
 glass=[x for x in ls if x.get('kind')=='glass-D']
 test(floor+' 유리 승강기 위치', [x['world'] for x in glass]==xy and all([t[0]for t in x['stops']]==[-5,0]for x in glass))
 test(floor+' 기존 승강기 정차',all(not any(t[0]<0 for t in x['stops']) for x in ls if x not in glass))
pack=json.loads((D/'B1/pack13.json').read_text('utf8'))['r13']
test('식탁 복원·통로',len(pack['foodHall']['tables'])==4 and pack['foodHall']['seats']==16 and pack['obstructions']==0 and pack['checkedVolumes']>=58)
test('E2 화물 통로와 화장실 개구부',pack['freight']['door']==[332.68,-41.6] and pack['freight']['wall']==[[325.5,-39.11],[332,-40.67]] and len(pack['entries'])==9 and all(d['w']==1.4 for d in pack['entries']))
with contextlib.redirect_stdout(io.StringIO()): table=runpy.run_path(str(D/'checks/wc13.py'))['data']
wc=b1['wc']+[w for f in play['levels']for w in f['wc']if w['key']!='cinema' or f['k']=='1F']
test('화장실 장소 수',len(wc)==42 and len({(q['key'],q['num'])for q in wc})==42)
test('1~3층 영화관 동일 좌표',all([w for w in f['wc'] if w['key']=='cinema']==[w for w in wc if w['key']=='cinema'] for f in play['levels'][:3]))
test('12층 원안 유지',not play['levels'][11]['wc'])
for b in wc:
 key=b['key'];num=b['num'];source=table.get(key,table['standard'])
 expected=[q for q in source if q['num']==num]
 same=len(b['rooms'])==len(expected) and all(all(r.get(k)==v for k,v in q.items()) for r,q in zip(b['rooms'],expected))
 test(key+' '+str(num)+' 기구 위치·방향과 가림벽',same)
test('한 장 상판과 세면대',all(len(b['screens'])==len(b['rooms']) and all(s['height']==2.1 and .49<=s['counterDepth']<=.53 for s in b['screens']) for b in wc))
test('0.7m 안여닫이',all(len(b['doors'])==b['male']+b['female'] and all(d['inward'] and d['width']==.7 for d in b['doors'])for b in wc))
def totals(v):return [sum(q[k]for q in v) for k in ('female','male','urinal','washF','washM','accessible')]
test('B1 31·16·34',totals(b1['wc'])[:3]==[31,16,34])
for q in wc:
 if q['key'] not in ['cinema','terrace4','terrace6']:continue
 counts={1:[14,6,13,4,5,2],2:[9,3,9,3,2,1],3:[14,6,13,4,5,2],4:[6,3,4,2,2,1],'4F':[5,5,6,2,3,2],'6F':[2,1,1,1,1,1]}
 test('영화관·카페 '+str(q['num'])+' 수량',totals([q])==counts[q['num']])
upper=read('upper13')
test('문 199곳과 폐쇄 10곳',sum(r['checks']for r in upper)==209 and sum(r['doorsChecked'] for r in upper)==199 and all(not r['issues'] for r in upper))
for i,f in enumerate(play['levels'][12:]):
 x=f['slice']
 test(f['k']+' 단면과 벽·문',x['walls']==[172,167,175,134,117][i] and x['sumDoors']==[42,33,33,26,21][i] and x['wallCaps']>0)
 test(f['k']+' 가구와 좌석',f['decor']['specSeats']==[312,166,73,120,71][i] and not read('decor13')[i]['bad'])
 test(f['k']+' 소방 모형',x['extinguishers']==[12,10,9,9,7][i] and x['hydrants']==2 and min(x[a] for a in ['emergencyLights','detectors','sprinklers','exits'])>0)
test('테라스 좌석',[r['cafe'][:2] for r in play['levels'][3:7]]==[[160,24],[160,36],[84,36],[42,36]])
yard=play['levels'][3]['yard']
test('마당 좌석·나무·스크린',[yard[x]for x in ('capacity','beanbags','mats','trees','northTrees','westTrees','screenPanels','pendants')]==[240,100,0,13,8,5,5,11])
y=read('yard13')
test('나무 13그루 시야',len(y['treesTested'])==13 and all(k['testedEyes']==248 and k['panelsPerEye']==5 and k['treeIntersections']==0 for k in y['lods']))
test('회랑 위쪽 시야와 조명',all(k['openVerticalLines']==80 for k in y['lods'])and y['lightRows']==list(range(15,56,4)))
media=read('media13')
test('미디어 체크섬',all(digest(D/'cinema'/k)==v for k,v in media.items()))
test('영상 8편과 포스터 11장',len([k for k in media if k.endswith('.mp4')])==8 and len([k for k in media if k.startswith('posters/')])==11)
test('3·4관 최신 원본',all(media[k]==v for k,v in read('origin13')['media'].items()))
test('불의 능선만 표시','북방의 깃발'.encode() not in (D/'index.html').read_bytes() and '불의 능선'.encode() in (D/'index.html').read_bytes())
a,b=read('frames-a12'),read('frames-a13')
test('촬영 오류 없음',not a['errors'] and not b['errors'] and b['sha256']==current and a['sha256']==read('origin13')['base'])
qs=read('poses13')
test('전후 64쌍과 추가 21장',len(qs)==len(b['frames'])==85 and len(a['frames'])==64)
for q in qs:
 k=q['key']
 for tag,r in [('a12',a),('a13',b)]:
  if q.get('individual') and tag=='a12':continue
  f=r['frames'][k]
  assert f['p']==q['p'] and f['sha256']==digest(D/'comparisons'/tag/(k+'.jpg')) and f['gl']==0 and f['result']['base']['triangles']>0,(tag,k)
test('화장실 42곳 북쪽 위',sum(q.get('group')=='wc' and q['p'][3]==0 and q['p'][4]>1.5707 for q in qs)==42)
test('위층 층별 4장',all(sum(q['level']==str(i)+'F'and q.get('group') in ('floor','interior')for q in qs)==4 for i in range(13,18)))
test('3·4관 영상 재생',all(any(s[0]=='S-HALL'+k and s[1]=='hall'+k and s[3]=='video' and s[4]>=2 and s[5]>0 and not s[6] for s in b['frames']['H'+k]['result']['media'])for k in ('3','4')))
test('비교판 34장',len(list((D/'comparisons/boards').glob('R13_*.jpg')))==34)
res={'sha256':current,'a12':a['sha256'],'assertions':rows,'wcTotals':totals(wc),'notes':['측정하지 않은 실기 성능과 건축법 적합성은 검사 대상이 아닙니다.','회랑 끝 보의 시야 중첩은 나무 검사와 별도로 기록했습니다.']}
(D/'checks/r13.json').write_text(json.dumps(res,ensure_ascii=False,indent=1),'utf8')
print(len(rows),'PASS',current,res['wcTotals'])
