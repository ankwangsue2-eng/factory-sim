mobi=get(R/'proof6'/'mobile.json')
rows6=mobi['rows']
fits=' / '.join(str(q['fps']) for q in rows6)
links6='<a href="proof6/index.html">원화와 5명 비교 ↗</a><a href="../index.html?portrait=1">인물 돌려보기</a>'+links6
read6=f'''**[대표 5명 원화·네 방향·머리 확대](report/proof6/index.html)**　[입체 인물 회전](index.html?portrait=1)

동네의 ⓘ → 다섯 사람 자세히 보기 → 5명 시험을 누르면 기기에서 직접 측정합니다. PC 소프트웨어 렌더러의 폰 해상도 모사에서 대표 5명만 {fits} FPS 순으로 측정했습니다. 고정·회전·확대 순이고 삼성폰의 속도는 미확인입니다.

[6차-E용 시장 간판 준비표](report/market24.csv) · 신규 간판 미적용

'''+read6
r6=f'''<section id="neighbors"><small>대표 5명　/　실폰 검수용</small><h2>뒤돌아선 사람들</h2>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px">'''+''.join(f'<figure>{shot("proof6/%02d-135-head.webp"%i)}<figcaption>{name}</figcaption></figure>' for i,name in [(1,'양갈래 아이'),(30,'학생'),(20,'아주머니'),(13,'할머니'),(24,'아저씨')])+f'''</div>
<p>옆얼굴부터 뒤통수까지 형태를 직접 만들고, 옷의 결을 각각의 재단선에 맞췄습니다. 38명 중 이 다섯 명을 먼저 바꿨습니다. 원화와 비교하는 페이지에는 전신과 머리 확대, 걷기, 단계별 삼각형 수가 있습니다.</p>
<nav><a href="proof6/index.html">원화와 네 방향 나란히 보기 ↗</a><a href="../index.html?portrait=1">5명 직접 돌리기 ↗</a><a href="proof6/checks.json">옆·뒤 늘어남 검사</a><a href="market24.csv">간판 24종 준비표</a></nav>
<p>인물만 한 번에 그린 모사 시험에서 정밀 삼각형 {rows6[0]['triangles']:,}개, 고정·회전·확대 순으로 {fits} FPS입니다. 아래의 동네 전체 시험과 구분합니다. 삼성폰에서 ⓘ → 다섯 사람 자세히 보기 → 5명 시험으로 확인할 수 있습니다.</p></section>'''+r6
r6+='''<section><small>도안팀　/　5차-D 눈검사 30건</small><h2>실폰에서 다시 볼 부분</h2>
<div class="scroll"><table><tr><th>원표 번호</th><th>확인할 곳</th><th>현재 범위와 제안</th></tr>
<tr><td>1–8, 27, 28</td><td>옆얼굴·팔·등판·소매·손·머리 비례</td><td>다섯 명에 새 모델을 적용했습니다. 나머지 33명은 기존 방식입니다. 새 모델이 사람마다 원화를 얼마나 닮았는지는 별도 검수 대상입니다.</td></tr>
<tr><td>9, 10</td><td>상인 접지와 사람 사이</td><td>6차-B부터 네 자리의 문턱을 신발에 맞췄습니다. 이동 검사는 중심 간격과 차량 외곽으로 합니다. 손과 옷자락까지의 접촉이나 사진상 가림은 남을 수 있습니다.</td></tr>
<tr><td>11, 21</td><td>나무와 자전거, C14 계단 아래</td><td>배치 문제로 분류했습니다. 현재 골목 검사 범위는 보행로와 집 대문·현관입니다. 자전거 바퀴와 나무의 교차 또는 모든 계단에서 골목까지의 이동은 별도 확인이 필요합니다.</td></tr>
<tr><td>14, 15</td><td>평상 위 한복과 놀이·장사 자세</td><td>평상 한복은 이번 다섯 명과 다른 주민입니다. 나머지 인물에 앉은 자세용 치마와 손·발 동작을 적용하는 것이 좋겠습니다.</td></tr>
<tr><td>18, 20, 26, 29</td><td>극장 가림·하단 띠·첫 화면·하늘</td><td>6차-E에서 촬영 위치와 카메라 앞쪽 가림을 먼저 점검할 것을 권합니다. 비교용 C1–C14의 위치는 바꾸지 않았습니다.</td></tr>
<tr><td>12, 13, 16, 17, 19, 22–25, 30</td><td>고무줄·개·간판과 포스터·집·상품·잎과 소품</td><td>6차-E의 미술 보완 대상으로 남겼습니다. 시장 간판은 24종과 점포 53칸의 대응표만 첨부했습니다.</td></tr>
</table></div></section>'''
