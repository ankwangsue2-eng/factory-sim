def live_review():
 L=tests('lenses')
 control=tests('control')
 calls=[j['calls'] for j in L.values()]
 titles=['동네 전경','집과 골목','기와 너머','처마와 마당','골목 눈높이','은행나무 아래','붉은 벽돌집 평상','남도극장 정면','생선과 과일 가게','대봉로의 상점','녹색 쇠난간','옥상과 물탱크','붉은 지붕','층계참']
 contents=''
 for j,name in enumerate(titles,1):
  cam=L[str(j)]
  contents+=f'<figure>{shot("Visit"+str(j)+".webp")}<figcaption><a href="../index.html?view={j}"><b>{j:02d}　{name} ↗</b></a>　·　그리기 {cam["calls"]}회</figcaption></figure>'
 return f"""<section id="lenses"><small>{label}　/　산책</small><h2>은행잎이 떨어진 골목에서 출발하기</h2>
 <div class="duo"><div><p>오른쪽 위 ⓘ에서 인물 도감을 열고 주민을 고릅니다. 따라가기를 누르면 그 사람의 이동에 맞춰 시선이 움직입니다. 화면을 건드리거나 아래 이름을 누르면 멈춥니다. 동네가 움직이는 동안에도 ⓘ에서 버튼을 숨기고 사진을 남길 수 있습니다.</p>
 <p>세로 시험에서 세 번째 아이의 위치 변화를 따라가고 터치로 해제했습니다. 저장된 {control["png"]}는 {control['pixels'][0]} × {control['pixels'][1]} px입니다. 아래 사진과 달리 저장된 파일에는 버튼이 없습니다.</p>
 <p>아래 14장은 실행 화면의 새 구도입니다. 가로 사진을 누르면 크게 열립니다. 사진 밑 제목을 누르면 해당 위치에서 산책을 시작합니다. <a href="#gallery">5차-C와 같은 자리의 사진 비교</a>는 뒤에 따로 실었습니다.</p><p>시점별 본화면 그리기 {min(calls)}~{max(calls)}회입니다. C6은 놀이터 앞 건물 두 채를 낮춰 보여 줍니다. ⓘ의 앞쪽 복원으로 되돌릴 수 있습니다. C8 극장은 모든 집을 그대로 두었습니다. C9 시장에서는 가까운 평면으로 시야를 제한해 가게 앞 공간을 보여 줍니다.</p>
 <nav><a href="tests/lenses.json">시점과 그리기 기록</a><a href="tests/control.json">따라가기와 저장 시험</a></nav></div>
 <div class="phones"><figure>{shot('Opening.webp')}<figcaption>처음 만나는 골목</figcaption></figure><figure>{shot('Follow.webp')}<figcaption>술래잡기 따라가기</figcaption></figure></div></div>
 <article class="duo">{contents}</article></section>"""
