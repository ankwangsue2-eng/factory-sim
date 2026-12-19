from subprocess import run
run([__import__('sys').executable,'tree_audit.py'],cwd='inspect',check=True)
a=info('trees');q=a['after'];pr=a['probes']
check('A01 차도·통행 폭 안 나무 0',a['count'],a['count']==220 and q['total']==0 and a['graphEdges']==5047)
check('A02 횡단보도·정류장·대문·점포 앞 줄기 침범 없음',220,not any(q['byZone'].get(v,0)for v in ['횡단보도','정류장','대문 앞','점포 앞','극장 앞']))
check('A03 금지 구역별 시험용 나무 검출',len(pr),len(pr)>=9 and all(pr.values()))
check('A04 4차와 집·필지·골목·동선 좌표 동일',413,a['layout']==a['approved'])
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
check('C06 도면 골목 184개 통행 표본과 미통행 수 감소',184,hour['roads']==len(hour['coverage'])==184 and len(hour['empty'])<30)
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
