# Executed after the 52 original, 25 spatial and 10 cast/transport tests.
log=info('movement')['counters'];run=info('stress');ts=info('transit');play=info('games');touch=info('touch');art=info('signs')
for i,(k,desc) in enumerate([
 ('tags','술래잡기 접촉 후 교대'),('countdowns','숨바꼭질 세기'),('hides','숨을 곳 도착'),('found','가림 없는 거리에서 발견'),('seekerChanges','숨바꼭질 술래 교대'),
 ('bandJumps','고무줄 착지'),('bandRaised','고무줄 높이 올리기'),('bandSwitch','고무줄 차례 교대'),('throws','사방치기 돌 던지기'),('skipped','사방치기 돌 자리 피하기'),('recovered','돌 줍기'),('turns','사방치기 교대'),
 ('tickets','매표구에서 표 받기'),('entered','정문 도착'),('purchases','시장 계산 마침'),('greetings','평상 이야기 차례'),('choices','다음 목적지 선택'),('passes','보행 중 비켜서기'),('retreats','좁은 길 양보'),('redStops','정지 신호 대기')],1):
 check('G%02d '%i+desc,log[k],log[k]>0)
check('G21 인물 간 중심 거리 35cm 미만 없음',int(ts['seconds']*10)+1,not ts['pairs'])
check('G22 차례·장소별 동네 장면 8개',8,len(play)==8 and all(not v['errors'] and v['calls']<=60 for v in play.values()))
check('G23 10분 보행자와 구조물',run['actorSamples'],run['seconds']==600 and run['hitCount']==0)
check('G24 10분 인물 간 중심 거리',6001,run['close']==0)
check('G25 10분 차량·사람·구조물',run['carSamples'],not any(run[k] for k in ['carStructure','carPair','pedCar']))
check('G26 10분 주행 차량별 1회 이상 완주',9,min(run['journeys'])>0 and len(run['journeys'])==9)
check('G27 숨바꼭질 매분 새 판 발생',10,len(run['cycles'])==10 and min(run['cycles'])>0)
check('G28 마지막 1분 이동 인물 전원 위치 변화',30,not run['stops'])
check('G29 폰 세로 메뉴와 다음 장면',8,touch['second']=='사방치기' and touch['buttons']==8 and touch['fits'][-1])
check('G30 회전·확대 중 렌더 크기 고정',8,all(a==[768,1404] for a in touch['buffers'])and not touch['gl']and all(v[0]!=v[1]for v in touch['controls']))
check('G31 실외 채도 중앙값 14~20%',5,all(14<=cs['C'+str(i)]['saturation']<=20 for i in [1,2,5,6,10]))
check('G32 새 간판 상호와 이미지',5,all((R/('Shop'+k+'.webp')).stat().st_size>1000 and any(r[0]==k and r[2]==n for r in csv.reader(open(R/'art.csv',encoding='utf-8-sig'))) for k,n in zip(['B03','B04','B06','B09','B13'],['보건약국','청자다방','신흥이용원','대흥반점','대성사진관'])))
check('G33 전단·표지·부착물 실사용',10,not art['gl'] and art['art']['paper']==10 and all(art['placements'].get('E%02d'%i,0)>0 for i in range(1,11)))
check('G34 재질 18장 아틀라스',18,len([i for i in info('assets')['records'] if i['id'][0]=='C'])==18 and Path('oldtown.webp').stat().st_size>200000)
check('G35 오프라인 실행 HTML 15MB 이내',1,(R.parent/'index.html').stat().st_size<=15000000)
