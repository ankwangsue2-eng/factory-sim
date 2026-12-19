def extra_cast():
 mv=tests('movement')['events'][-1][1]
 ct=tests('cast');p=tests('pilot')
 hour=tests('hour')
 s=f"""<section><small>이동　/　60분</small><h2>동쪽 굽은 길을 지나서</h2>
 <p>주민 38명 중 동네를 오가도록 배정한 {18 if idx==0 else 22}명은 한 번씩 가 본 곳을 기억합니다. 모든 집에 길이 이어진다는 것과 한 시간 안에 지나간 골목 수를 구분해 확인했습니다. 집 방문은 이동 기록의 도착 노드 기준이며, 주민이 집 안에서 머무는 장면을 뜻하지 않습니다.</p>
 <div class="scroll"><table><tr><th>60분 기록</th><th>4차 도안팀 자료</th><th>{label} 자체 시험</th></tr>
 <tr><td>방문한 주택</td><td>74 / 314</td><td>{hour['houses']} / 314</td></tr>
 <tr><td>절반 넘게 지난 골목</td><td>76 / 184</td><td>{hour['half']} / 184</td></tr>
 <tr><td>표본이 없던 골목</td><td>30 / 184</td><td>{len(hour['empty'])} / 184</td></tr>
 <tr><td>차량별 최종 완주 횟수</td><td>약 11분 뒤 전부 정지</td><td>{min(hour['journeys'])}~{max(hour['journeys'])}회</td></tr></table></div>
 <p>위 184곳은 1992년 대조 이전의 도면에 따른 참고치로, 수정한 골목 176개와 집계 방법이 다릅니다. 도안팀의 측정_골목범위/결과.md에 맞춰 골목 중심선을 1m 간격으로 나누고, 0.5초마다 폭의 절반에 0.6m를 더한 범위에서 통행을 집계했습니다. 최소 반경 1.6m를 썼으며 입구 옆을 가로질러도 표본이 잡힐 수 있습니다. 새 길을 내거나 담을 옮기지 않았습니다.</p>
 <p>기존 도면에서 통행 표본이 없는 골목은 {len(hour['empty'])}곳입니다. 가장 긴 정지는 차량별 0.5초 표본 기준 {max(hour['stops']):g}초였습니다. 충돌은 0.1초 간격으로 36,001회 확인했습니다. <a href="tests/hour.json">골목별 기록 ↗</a></p></section><section id="ride"><small>대봉로　 /　 정류장 두 곳</small><h2>내리는 문과 타는 문</h2><div class="duo">
 <figure>{shot('bus1.png')}<figcaption>일반 7번　·　상아색과 녹색 띠</figcaption></figure>
 <figure>{shot('bus0.png')}<figcaption>좌석 377번　·　파란 띠와 날개 무늬</figcaption></figure></div>
 <p>180초 중 버스 정차 {mv['stops']}회, 승차 {mv['rides']}회, 하차 {mv['alights']}회, 대문 통과 {mv['trips']}회입니다. 먼저 중문으로 내리고 앞문으로 타며 승객은 버스에 탄 동안 거리에서 사라집니다. 출발 시 차내 승객 두 명을 포함합니다. ⓘ에서 승하차 보기를 고르면 정류장을 찾습니다.</p>
 <p>도안팀 자료의 7번을 기준으로 잡았습니다. 377번은 당시 좌석버스 도색과 번호 체계를 보여 주기 위한 추정입니다. 봉덕시장 경유는 확인되지 않았습니다.</p></section>
 <section><small>D01 – D10　 /　 주민 도감</small><h2>골목에서 만나는 38명</h2>
 <p>대표 5명은 세 단계의 모형과 최대 14개 관절을 씁니다. 나머지 33명은 5차와 동일한 원화 투영 방식입니다. 신장은 모형 기준입니다. 인물 도감의 동네에서 찾기로 각 사람이 있는 곳을 볼 수 있습니다.</p>
 <p>6차-C의 대표 5명 시험은 근거리 {p['bodies']['near']:,}삼각형입니다. 고정·회전·확대별 속도는 위의 대표 5명 비교 페이지에 실었습니다. 현재 38명만 따로 모으면 근거리 {ct['bodies']['near']:,}삼각형, 원거리 {ct['bodies']['far']:,}삼각형이며 화면 안 인물을 한 번에 그립니다. <a href="tests/pilot.json">시험 기록 ↗</a></p>"""
 for j,ids in enumerate(ct['groups']):
  caption='　·　'.join(res[i][0]+' '+res[i][-1]for i in ids)
  s+='<article><div class="duo">'+shot('Group%d.webp'%j)+shot('Group%dSide.webp'%j)+shot('Group%dQuarter.webp'%j)+shot('Group%dRear.webp'%j)+'</div><figcaption>'+caption+'</figcaption></article>'
 return s+'</section>'
