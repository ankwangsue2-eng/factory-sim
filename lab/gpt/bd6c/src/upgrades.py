from subprocess import run
run([__import__('sys').executable,'tree_audit.py'],cwd='inspect',check=True)
a=info('trees');q=a['after'];pr=a['probes']
check('A01 차도·통행 폭 안 나무 0',a['count'],a['count']==220 and q['total']==0 and a['graphEdges']==5115)
check('A02 횡단보도·정류장·대문·점포 앞 줄기 침범 없음',220,not any(q['byZone'].get(v,0)for v in ['횡단보도','정류장','대문 앞','점포 앞','극장 앞']))
check('A03 금지 구역별 시험용 나무 검출',len(pr),len(pr)>=9 and all(pr.values()))
check('A04 5차-D 본채·필지·대문·차로 좌표 유지',413,a['layout']==a['approved'])
run(['node','details.cjs'],check=True)
details=info('details')
pl=json.load(open('plan.json'))
market={j['uid'] for b in pl['b'] if b['family']=='M'for j in b.get('shops',[])}
M=details['counters']
check('B01 시장 원도·상품 좌판 일대일',53,len(M)==53 and set(z[1]for z in M)==market and len(set(z[6]for z in M))==53 and min(z[5] for z in M)>20)
check('B02 상호 24종과 대표 상인 네 곳의 품목',24,len(set(z[2] for z in M))==24 and all(any(z[1]==k and z[3]==v for z in M)for k,v in [('B202','fish'),('B194','fruit'),('B193','greens'),('B237','apple')]))
check('B03 일반 점포·시장 안쪽 진열부 생성',120,len(details['rooms'])==120 and min(z[3]for z in details['rooms'])>0)
check('B04 지붕 노후도와 창틀 조합 생성',412,len(set(details['lots']))==412 and len(set(details['ages']))==7 and len(details['apertures'])>=30)
run([__import__('sys').executable,'pose_survey.py'],check=True)
orientation=info('pose')
check('C01 주민 도감 앞·옆·뒤 45도·뒤 촬영',32,len(orientation)==8 and all(q['unique']==4 for q in orientation) and sorted(sum((v['people']for v in orientation),[]))==list(range(38)))
hour=info('hour')
check('C02 60분 동안 차량별 1회 이상 완주와 장기 교착 없음',9,hour['seconds']==3600 and len(hour['journeys'])==9 and min(hour['journeys'])>0 and max(hour['stops'])<120)
check('C03 60분 차량·보행자·구조물 충돌 없음',36001,all(hour[k]==0 for k in ('staticCar','staticPerson','carPair','pairs','pedCar')))
check('C04 60분 내 정류장 승하차 반복',hour['events']['stops'],hour['events']['stops']>=20 and min(hour['events']['rides'],hour['events']['alights'])>2)
check('C05 60분 길찾기에서 방문한 주택 수 증가',314,hour['houses']>74 and hour['houses']<=314)
check('C06 기존 도면 184개 통행 표본과 미통행 수 감소',184,hour['roads']==len(hour['coverage'])==184 and len(hour['empty'])<30)
L=info('lenses')
UI=info('control')
check('V01 산책 카메라 14개 구분·실행 오류 없음·호출 60회 이내',14,
 set(L)==set(str(j)for j in range(1,15)) and len(set(tuple(x['view']) for x in L.values()))==14 and
 all(x['gl']==0 and 0<x['calls']<=60 and (R/('Visit'+k+'.webp')).stat().st_size>15000 for k,x in L.items()))
check('V02 극장과 시장 산책에서 필지 단위 숨김 없음',2,L['8']['cut']==L['9']['cut']==0)
check('V03 세로 화면 주민 선택·이동 추적·터치로 해제',1,UI['count']==38 and UI['follow']==2 and UI['before'][:2]!=UI['after'][:2] and UI['released'] and not UI['gl'])
check('V04 촬영 중 메뉴 숨김·정상 PNG 저장·복귀',1,UI['hidden'] and UI['pixels']==[768,1404] and UI['png']=='PNG' and UI['sigma']>12 and UI['restored'])
shown=[q['drawn']for q in L.values()]
check('V05 주행차의 고해상도 바퀴를 시야에 맞춰 선별',14,
 all(v['wheels']%4==0 and 0<=v['wheels']<=4*v['vehicles'] for v in shown) and
 any(v['vehicles']==v['wheels']==0 for v in shown) and any(v['wheels']>0 for v in shown))
w=pl['w'];au=pl['revision6'];edges={tuple(sorted(z[:2])) for z in w['선']}
def entire(lst):return all(tuple(sorted([a,b]))in edges for a,b in zip(lst,lst[1:]))
check('Z01 골목 점검 목록 중복 없음과 물리적 연결',176,len(w['alleys'])==len(set(s['id']for s in w['alleys']))==176 and all(len(s['route'])>=2 and entire(s['route'])for s in w['alleys']))
check('Z02 끊김 5곳 · 누락 4곳 연결',9,len(au['ids'])==9 and all(entire(u) for u in au['walks'].values()))
check('Z03 이설 4곳과 잘못 난 옥상 방향 통과선 제거',5,len(au['cuts'])==5 and all(not entire(z)for z in au['cuts']))
orig=json.load(open('inspect/original5.json'))
check('Z04 담 조정 필지와 계단 변경 위치 대조',len(au['wallChanges']),{b['id']for a,b in zip(orig['b'],pl['b'])if a['walls']!=b['walls']}==set(au['wallChanges']) and [b['id']for a,b in zip(orig['b'],pl['b'])if a.get('access2')!=b.get('access2')]==['P252'])
check('Z05 가로수 이동 대조',2,[i+1 for i,(a,b) in enumerate(zip(orig['trees'],pl['trees']))if a!=b]==[46,50])
routeTest=info('alley6')
check('Z06 6차-A 보행 점검 60분 · 지정 구간 176곳 완전 통과',176,routeTest['seconds']==3600 and not routeTest['missing'] and routeTest['alleyHits']==len(routeTest['alleyVisit'])==176 and max(q[0] for q in routeTest['alleyVisit'].values())<=3600)
from long6_report import long6_checks
long6_checks(info,check)
ledger=info('ledger6')
check('L09 12초 재생 시 위치·방향·승차·원본 보존',ledger['seen'],ledger['bad']==ledger['gl']==0 and ledger['seen']==2867 and ledger['max']<=.01 and ledger['originals']==12 and ledger['play'] and ledger['finished'])
meet=info('opposition')
check('L10 굽은 길 엇갈린 진입 순서와 맞대면 통과',meet['attempts'],meet['attempts']==meet['passed']==144 and meet['maxSeconds']<30)
proof=json.loads((R/'proof6'/'checks.json').read_text())
for j,c6 in enumerate(proof,1):check('P%02d '%j+c6['test'],c6['n'],c6['ok'])
check('P12 도감·동네·부하 시험의 대표 인물 일치',5,len(proof)==11 and pilot['bodies']['near']==sum(x['triangles'][0] for x in json.loads((R/'proof6'/'comparison.json').read_text())['geometry']) and pilot['people']==5)

check('L11 시장 상인 네 명 제자리 신발과 문턱의 높이차 2mm 이내',4,len(details['soles'])==4 and all(r['edge']>.18 and r['diffmm']<2 for r in details['soles']))
