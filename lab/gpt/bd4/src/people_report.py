def extra_cast():
 mv=tests('movement')['events'][-1][1]
 ct=tests('cast');p=tests('pilot')
 s=f"""<section id="ride"><small>대봉로　 /　 정류장 두 곳</small><h2>내리는 문과 타는 문</h2><div class="duo">
 <figure>{shot('bus1.png')}<figcaption>일반 7번　·　상아색과 녹색 띠</figcaption></figure>
 <figure>{shot('bus0.png')}<figcaption>좌석 377번　·　파란 띠와 날개 무늬</figcaption></figure></div>
 <p>180초 중 버스 정차 {mv['stops']}회, 승차 {mv['rides']}회, 하차 {mv['alights']}회, 대문 통과 {mv['trips']}회입니다. 먼저 중문으로 내리고 앞문으로 타며 승객은 버스에 탄 동안 거리에서 사라집니다. 출발 시 차내 승객 두 명을 포함합니다. ⓘ에서 승하차 보기를 고르면 정류장을 찾습니다.</p>
 <p>도안팀 자료의 7번을 기준으로 잡았습니다. 377번은 당시 좌석버스 도색과 번호 체계를 보여 주기 위한 추정입니다. 봉덕시장 경유는 확인되지 않았습니다.</p></section>
 <section><small>D01 – D10　 /　 주민 도감</small><h2>골목에서 만나는 38명</h2>
 <p>정면과 옆면을 곡면에 투영하고 머리·몸통·팔다리에 사람마다 열 개의 회전축을 두었습니다. 그림에 없는 뒷모습과 실제 키는 추정입니다. 인물 도감의 동네에서 찾기로 각 사람이 있는 곳을 볼 수 있습니다.</p>
 <p>3차의 대표 5명 시험은 근거리 {p['bodies']['near']:,}삼각형입니다. 소프트웨어 렌더러에서 근접 {p['rows'][0]['fps']} FPS, 골목 {p['rows'][1]['fps']} FPS를 기록했습니다. 현재 38명만 따로 모으면 근거리 {ct['bodies']['near']:,}삼각형, 원거리 {ct['bodies']['far']:,}삼각형이며 화면 안 인물을 한 번에 그립니다. <a href="tests/pilot.json">시험 기록 ↗</a></p>"""
 for j,ids in enumerate(ct['groups']):
  caption='　·　'.join(res[i][0]+' '+res[i][-1]for i in ids)
  s+='<article><div class="duo">'+shot('Group%d.webp'%j)+shot('Group%dSide.webp'%j)+'</div><figcaption>'+caption+'</figcaption></article>'
 return s+'</section>'
