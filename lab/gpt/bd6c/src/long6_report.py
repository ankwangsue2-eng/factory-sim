"""6B and later. Embed after the photographs, keeping the raw CSV links adjacent."""
def long6_checks(info,check):
 d=info('long6')
 rows=d['runs']
 hour=[i for i in rows if i['group']=='60분']
 stress=[i for i in rows if i['group']=='180분']
 extra=[i for i in rows if i['group']=='놀이 옆 추가']
 seeds=[3311308543,11,22,33,44,55,66,77]
 count=len(rows)
 check('L01 기본 60분 4회와 3시간 8회 및 고무줄 추가 난수 2회',14,
   [i['seed']for i in hour]==seeds[:4]and [i['seed']for i in stress]==seeds and
   [i['seed']for i in extra]==[19911015,20261219]and all(i['useEngine']and i['seconds']==(10800 if i in stress else 3600) for i in rows))
 check('L02 60분 안에 실제 골목 표의 모든 지정 구간 통과',len(hour+extra),d['alleyTotal']>0 and
   all(i['alleyTotal']==i['alleyHits']==len(i['alleyVisit']) and not i['missing'] and max(v[0]for v in i['alleyVisit'].values())<=3600 for i in hour+extra))
 check('L03 정체 180초 이상 또는 종료 직전 120초 정지한 차 없음',9*count,
   d['longCars']==d['lostCars']==0 and all(len(i['carSummary'])==9 and min(v['completed']for v in i['carSummary'])>0 for i in rows))
 check('L04 외출 중 90초 정체 및 후반 저속 주민 없음',count,d['longWalkers']==d['slowWalkers']==0)
 check('L05 사람·사람, 사람·차, 차·차 동적 충돌 없음',sum(i['collisionSamples']for i in stress+extra),d['collisionCount']==0)
 check('L06 주민 수 및 버스 승하차 장부 일치',sum(i['ledgerSamples']for i in stress+extra),
   d['ledgerErrors']==d['longRiders']==0 and all(i['events']['rides']>0 and i['events']['alights']>0 and i['events']['stops']>=30 for i in rows))
 check('L07 도보 급변 0건 및 동네를 순회하는 인원 18명 초과',count,d['jumps']==0 and d['rovingMin']>18)
 check('L08 6차 장시간 시험 모든 조건 통과',count,d['passCount']==d['total']==14)
def long6_report(tests):
 d=tests('long6')
 def row(k):
  result='통과' if k['pass']else'미통과'
  c=k['carSummary']
  return '<tr>'+''.join(f'<td>{x}</td>'for x in [
   k['group'],k['seed'],f"{k['alleyHits']} / {k['alleyTotal']}",len(k['roving']),k['houses'],
   f"{min(a['completed']for a in c)}~{max(a['completed']for a in c)}",k['events']['stops'],f"{max(k['carHold']):g}",
   f"{max(k['walkHold']):g}",len(k['longWalkers']),len(k['lostCars']),result])+'</tr>'
 return f"""<section id="long6"><small>6차-B　/　장시간 이동 시험</small><h2>세 시간 뒤의 동쪽 갈림길</h2>
 <p>차량 9대와 주민 38명이 움직이는 시간을 0.05초씩 진행했습니다. 3시간 시험 8회 가운데 처음 네 번은 첫 60분에도 결과를 저장했습니다. 고무줄 놀이 옆에서 주민이 멈췄던 두 난수로 60분씩 더 확인했습니다. 이전 판의 교착이 나타났던 난수 33과 22는 각각 92분과 139분 이후도 포함합니다.</p>
 <div class="scroll"><table><tr><th>구분</th><th>난수</th><th>통과 골목</th><th>순회 인원</th><th>도달 주택</th><th>차량별 완주</th><th>버스 정차</th><th>차 최장 정지 초</th><th>주민 최장 정체 초</th><th>끼임</th><th>끝까지 멈춘 차</th><th>판정</th></tr>
 {''.join(row(r)for r in d['runs'])}</table></div>
 <p>실제 골목 표에서 지정한 구간의 모든 점을 한 주민이 걸어서 순서대로 방문했을 때만 통과로 셌습니다. 반대 방향도 인정합니다. 고무줄 옆은 놀이를 피해 걷는 통로의 점을 씁니다. 각 점과 실제 위치의 오차는 최대 67cm입니다. 도달 주택은 대지 안 현관 앞의 목적지 노드 기준입니다. 이 수치로 골목 전체 길이의 통행률을 판단할 수는 없습니다.</p>
 <p>순회 인원은 도보로 300m 넘게 여러 골목을 다닌 사람입니다. 놀이 중인 아이, 평상에 앉은 이웃, 매대를 지키는 상인, 승하차 및 차 안 이동은 정체 측정에서 뺐습니다. 배달을 나간 상인은 다시 포함했습니다. 0.5초마다 표본을 남겨 반경 1m에 90초 이상 머문 경우를 주민 끼임으로 봤습니다. 후반부에는 30초 이상 외출한 분을 모아 이동 거리 5m 미만 또는 범위 2m 미만인 분이 절반 이상인지도 확인했습니다. 이 비율은 외출한 분이 다섯 번 이상일 때 적용합니다.</p>
 <p>차량은 0.5초 동안 진행한 거리가 1.5cm 미만인 정지 상태가 180초 이상 지속되거나 종료 전 120초 동안 풀리지 않으면 실패입니다. 동적 충돌은 0.1초마다 사람 중심 간격 35cm 미만, 차량 사각형 사이의 접촉, 주민 중심과 차체 사이 28.4cm 이내를 집계했습니다. 차에 타고 있거나 승하차 중인 사람은 접촉 집계에서 제외합니다. 주민 38명의 합과 최초 탑승자 수에 승차를 더하고 하차를 뺀 인원도 매초 대조했습니다. 한 번에 300초 이상 탑승하거나 승하차에 8초를 넘긴 주민도 따로 검사했습니다.</p>
 <nav><a href="long6.csv">난수별 결과</a><a href="long6_people.csv">인물별 이동·정체</a><a href="long6_alleys.csv">골목별 첫 통행</a><a href="tests/long6.json">원시 요약</a></nav></section>"""
