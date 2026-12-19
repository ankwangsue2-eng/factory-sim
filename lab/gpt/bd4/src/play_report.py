def play_review():
 m=tests('movement')['counters'];run=tests('stress');a=tests('assets');cam=tests('cameras')
 moments=[
 ('고무줄','잡는 두 사람 사이에서 여섯 박자를 뛰며 세 단계로 높이를 올립니다. 걸리거나 마지막 단계를 마치면 차례가 바뀝니다.'),
 ('사방치기','돌을 던져 놓은 칸을 피합니다. 한 칸은 한 발, 나란한 두 칸은 두 발로 디디고 돌아오며 돌을 줍습니다. 선을 밟은 돌은 실수로 칩니다.'),
 ('술래잡기','가까운 아이를 쫓습니다. 손이 닿는 거리에서 술래를 바꾸고 잠시 기다립니다.'),
 ('숨바꼭질','세는 동안 담장 뒤와 마당으로 흩어집니다. 시야가 열리고 두 발짝 안에 들어와야 찾을 수 있습니다. 처음 발견된 아이가 다음 술래가 됩니다.'),
 ('대문 너머 평상','두 집에 두 명씩 앉았습니다. 곁을 지나는 이웃을 돌아보고 서로 말할 차례를 바꿉니다.'),
 ('남도극장 매표소','대기열 앞사람이 표를 받으면 한 자리씩 앞으로 갑니다. 표를 받은 관객은 왼쪽 정문으로 이동합니다.'),
 ('봉덕시장','판매대 앞에 도착한 손님에게 상인이 몸을 기울입니다. 계산을 마치면 다른 가게로 가거나 집에 돌아갑니다.'),
 ('대봉로 정류장','두 버스가 각 정류장에 6초씩 섭니다. 오는 중이면 잠시 기다려 주세요.')]
 s='<section id="afternoon"><small>1991　/　10월의 오후</small><h2>골목 풍경 여덟 곳</h2><p>각 제목을 누르면 그 자리에서 동네를 엽니다. 사진은 플레이 시작 후 0.4초부터 5.05초 사이의 모습입니다.</p><div class="duo">'
 for j,(title,why) in enumerate(moments,1):
  s+=f'<figure>{shot("Scene"+str(j)+".png")}<figcaption><a href="../index.html?scene={j}">{j:02d}　{title} ↗</a>　{why}</figcaption></figure>'
 s+=f'''</div></section>
 <section><small>움직임 기록　/　180초와 600초</small><h2>먼저 온 이웃이 길을 건너면</h2>
 <p>브라우저 180초 시험에서 술래잡기 {m["tags"]}회 교대, 숨바꼭질 {m["found"]}회 발견, 고무줄 {m["bandJumps"]}회 착지, 사방치기 {m["recovered"]}회 돌 줍기를 기록했습니다. 극장 입장 {m["entered"]}회, 시장 계산 {m["purchases"]}회, 새 목적지 선택 {m["choices"]}회, 정지 신호 대기 {m["redStops"]}회였습니다.</p>
 <p>별도의 10분 시험에서는 화면을 그리지 않고 같은 이동 코드를 0.05초씩 실행했습니다. 0.1초마다 검사한 보행 {run["actorSamples"]:,}개와 차량 {run["carSamples"]:,}개 표본에서 충돌이 없었습니다. 숨바꼭질은 매분 {min(run['cycles'])}~{max(run['cycles'])}판을 새로 시작했습니다. 차량 9대가 한 대당 {min(run['journeys'])}~{max(run['journeys'])}회 경로를 완주했습니다. 10초 간격으로 같은 자리에 머문 최장 시간은 {max(run['longestWait'])}초였습니다.</p>
 <p>보행자끼리는 중심 간격 35cm, 보행자와 구조물은 30cm, 보행자와 차량은 28.4cm를 검사했습니다. 승하차 중에는 해당 버스와 의도적으로 겹칩니다. 길의 유효폭 90cm는 고정 장애물 사이를 지나는 그래프 기준입니다. 시간과 초기 상태를 바꾼 모든 경우까지 보장할 수는 없습니다.</p>
 <nav><a href="tests/stress.json">10분 기록</a><a href="tests/movement.json">브라우저 기록</a><a href="tests/touch.json">터치 시험</a></nav></section>
 <section><small>그림 재료　/　{a["commit"][:8]}</small><h2>대봉로의 새 간판</h2><div class="duo">'''
 for k,n in zip(['B03','B04','B06','B09','B13'],['보건약국','청자다방','신흥이용원','대흥반점','대성사진관']):
  s+=f'<figure>{shot("Shop"+k+".webp")}<figcaption>{n} · {k}</figcaption></figure>'
 s+='''</div><p>지붕과 벽, 길바닥에 재질 18장을 나눠 썼습니다. 전봇대 쪽지, 담장 안내판과 뜯긴 전단, 우편함, 이용원·담배·사이다·약국·다방 표지를 추가했습니다.</p><nav><a href="art.csv">필지와 상호</a><a href="tests/assets.json">교체한 원본 33장</a><a href="tests/signs.json">표지 적용 확인</a></nav></section>'''
 return s
