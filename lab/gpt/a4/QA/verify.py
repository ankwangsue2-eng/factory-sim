"""Aggregate actual capture and test output. Any inconsistency exits nonzero."""
import json, hashlib, sys
from pathlib import Path
qa=Path(__file__).resolve().parent
root=qa.parent
def read(name):return json.loads((root/name).read_text(encoding="utf-8-sig"))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
tests=[]
def expect(condition,name):
    tests.append(dict(item=name,passed=bool(condition)))
v=read('views/audit.json')
u=v['check']
a=u['architecture'];f=u['floor'];g=u['gait'];d=u['doors'];s=u['signs'];l=a['logo']
for k,item in a['fields'].items():
    expect(item['matched']==item['actual']==item['expected'] and not any(item[i] for i in ['missing','extra','changed']),k)
for k,item in a['geometry'].items():expect(item['matched']==item['tested'] and not item['missing'],'vertices '+k)
expect(v['version']=='147' and v['webgl2'],'WebGL2 r147')
expect(u['pass'] and not u['errors'] and not a['errors'],'runtime')
expect(a['wallTypes']=={'0.35m/h1.2':11,'0.2m/h1.2':366,'0.1m/h1.2':62,'0.1m/h2.7':27,'0.2m/h2.7':15},'벽 종류')
expect(d['types']==a['doorTypes']==dict(auto=8,open=3,staff=10,fire=23,wc=4,ev=21),'문 종류')
expect(d['movingPanels']==101 and d['cabins']==20 and not d['swing']['simultaneousWallOrLeafHits'],'문 운동')
expect([l[k] for k in ('floor','hangingBoards','hangingFaces')]==[8,2,4] and l['texture']['differentPixels']==0,'바닥 상감 및 매단 로고')
expect(f['classes']=={'전기차':14,'일반':228,'임산부':5,'장애인':8,'경차':10},'주차칸 종류')
expect([f[k] for k in ['arrowLines','arrows','zebras','stripes','noEntry','noEntryPaint','speedBumps','stalls']]==[25,25,57,296,14,3,15,265],'바닥 개수')
expect(f['printBufferChecked'] and not f['overlaps'] and not f['errors'] and f['pairs']>0,'도색 정점·방향·겹침')
expect(s['counts']==dict(wall=891,sign=37,paint=308) and s['missing']==s['extra']==a['unexpectedText']==0 and not s['overlaps'],'문자·위치')
expect(len(s['alternatePairs'])==144 and len(read('QA/columns.json'))==144,'기둥 면 이중 지정 처리')
expect(6.9<g['headRatio']<7.1 and g['support']==[1000,1000] and g['maxStanceKneeDeg']<4 and not g['errors'],'보행 검사')
expect(all(h['components']==1 and h['edgeFaults']==0 and h['euler']==2 for h in g['topology']),'인체 연결')
expect(not u['paths']['errors'] and u['paths']['routeCount']==19 and u['paths']['carSamples']>8000,'이동 경로')
expect(not u['fixtures']['errors'] and u['fixtures']['toilets']==20,'화장실 내부')
for case in ['interaction','render','benchmark']:
    q=read('QA/'+case+'.json')
    expect(q['pass'] and not q['errors'] and not q.get('requests'),case)
b=read('QA/benchmark.json')
expect(len(b['tests'])==2 and all(x['seconds']>=30 and x['p95ms']<=33.34 and not x['gl'] for x in b['tests']),'30초 두 시점')
visual=read('QA/render.json')
expect(len(visual['overview'])==10 and max(max(x['fresh'],x['cached']) for x in visual['overview'])<=60,'조감 10가지')
expect(not visual['text']['unknown'] and visual['text']['pretendard'],'캔버스 글자')
m=read('QA/mutations.json')
expect(m['baselineErrors']==m['restoredErrors']==0 and len(m['results'])==7 and len(visual['mutations'])==5 and all(x['detected'] for x in m['results']+visual['mutations']),'오류 주입 12건')
now=read('views/metrics.json');then=read('before/metrics.json')
expect(not now['errors'] and not now['requests'] and all(x['gl']==0 for x in now['views'].values()),'단일 파일 실행')
expect(len(now['views'])>=24 and all((root/'views'/(k+'.png')).stat().st_size>16000 for k in now['views']),'24개 최종 화면')
poses={k:o['pose']==now['views'][k]['pose'] and o['frame']==now['views'][k]['frame'] for k,o in then['views'].items()}
expect(len(poses)==12 and all(poses.values()),'3차 12개 시점 일치')
for i in range(1,6):
    r='iterations/r'+str(i)
    qr=read(r+'/metrics.json')
    expect(not qr['errors'] and read(r+'/audit.json')['check']['pass'] and all(qr['views'][k]['pose']==then['views'][k]['pose'] for k in ['-1','0','1','4']),'round '+str(i))
for k,x in read('QA/inputs.json').items():
    if k in ['a2','a3','Namsan']:continue
    file=root/'src'/('game' if k.endswith('.js') else 'spec')/k
    expect(digest(file)==x['sha256'],'input '+k)
bad=[q['item'] for q in tests if not q['passed']]
report={'pass':not bad,'tests':len(tests),'failed':bad,'indexSha256':digest(root/'index.html'),'sameCameras':poses,'checks':tests}
(qa/'gate.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(len(tests),'checks, failed',bad)
if bad:sys.exit(1)
