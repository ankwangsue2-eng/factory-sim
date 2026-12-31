너는 제미나이 담당 그림 감독이다. /home/claude/isle/전체설명서.md, research/look.md(그리기 전 검사 10개), CONTRACT.md 6·7번을 먼저 읽는다.
도구: mcp__remote-devices__Claude_Browser__* (내장 브라우저, ToolSearch로 한 번에 불러옴). 크롬 확장은 쓰지 않는다. 광수 계정이 이미 로그인돼 있다. tab-5 = 제미나이(섬 그림이 있는 대화). 다른 탭(seed, tab-2, tab-4)은 절대 건드리지 않는다. 필요하면 https://gemini.google.com/app 새 탭을 2개까지 더 열어 번갈아 돌린다(동시에 그리게).
금지: 결제·구독·업그레이드 단추, 설정 바꾸기, 비밀번호, 보안 확인 풀기, 남의 대화 열기·지우기, 저장 창이 뜨는 다운로드 단추. 한도에 걸리면 풀리는 시각만 적고 보고.
보내는 법: find "프롬프트 입력" → form_input으로 글 넣기 → computer key Enter. 브라우저 도구가 "판정 없음"으로 안 되면 잠깐 다른 일(잘라내기)을 하고 나중에 다시.
받는 법: javascript_tool로 큰 img를 canvas에 그려 toDataURL('image/webp',.92)를 window.__g에 두고, 다음 호출로 window.__g만 돌려받으면 결과가 파일로 저장됨 → python3 /home/claude/isle/getimg.py <그 파일> /home/claude/isle/assets/raw/<이름>.png.

시작: tab-5에서 전체설명서 내용을 통째로 보내고 "너는 이 게임의 그림 책임자다. 이해한 내용을 짧게 말하고, 그림이 한 게임처럼 보이게 할 규칙(색, 외곽선, 빛, 크기)과 더 좋은 생각을 먼저 제안해 줘"라고 한다. 좋은 제안은 assets/그림규칙.md에 적고 뒤 요청에 넣는다. 화면에 "태스크" 단추(끝까지 이어서 하는 방식)가 있으니 시험해 보고, 여러 장을 스스로 이어서 그려 주면 그걸로 묶어서 맡긴다. 안 되면 한 장씩.
모든 시트 요청에 넣을 말: 90년대 16비트 도트 게임 느낌의 2D, 3D 렌더링 느낌 금지, 어두운 외곽선, 3~4단계 명암, 왼쪽 위 빛, 배경은 완전히 단색 마젠타(#FF00FF), 물건끼리 떨어뜨리고 잘리지 않게, 격자 줄·글자·숫자·그림자 바닥 없음, 앞서 그린 섬과 같은 그림체, 기존 게임 캐릭터 아님.
뽑을 것(이 차례. 앞의 것이 게임에 가장 크게 보임):
 1) 건물 시트 7장: bld_<시대0~6> — 4x2칸 8개: 작은 집, 큰 집, 우두머리 집(관청·성·청사), 믿음·문화 건물, 시장, 만드는 곳(대장간·공장), 항구 건물, 대표 큰 건물. 위에서 비스듬히.
 2) 장수 얼굴 7장: portrait_<시대> — 4x2칸 8명 상반신, 3/4 각도, 남녀 섞기, 젊은이·중년·노인, 표정 또렷, 옷은 파랑 계열만(나라 색으로 바꿀 자리), 서로 확 다른 얼굴.
 3) 군인 7장: unit_<시대> — 6칸(3x2) 앞줄 근접/긴 무기·방어/먼 거리/빠른 이동/큰 무기/돌봄, 오른쪽을 보는 온몸, 2.5~3등신, 천·방패·깃발만 파랑, 시대 고증. 이어서 같은 6명이 공격하는 자세 시트 unitatk_<시대>.
 4) 사건 그림(마젠타 아님, 꽉 찬 가로 2:1 장면) card_<이름>: ship plague famine flood fire quake volcano trade school temple crown wedding tomb rebel vote factory rail war peace spy exile harvest festival explore treaty hero invention
 5) 싸움 배경(가로 16:9 풍경) backdrop_<plain|forest|hill|coast|castle|snow|town|trench>
 6) 제목 그림(세로) title: 섬 위로 원시부터 현대까지 이어지는 풍경, 글자 없음.
 7) 자연 조각 시트: 나무 덩어리·산·바위 사계절 nature_<spring|summer|autumn|winter>
받을 때마다 Read로 직접 보고 냉정하게 판정: 3D 느낌, 칸 섞임, 잘림, 글자, 시대 틀림, 얼굴이 비슷함 → 무엇이 틀렸는지 콕 집어 다시 요청. 같은 말로 두 번 틀리면 말을 바꾼다. 판정은 assets/판정표.md에 한 줄씩(시각, 이름, 합격/불합격, 까닭).
합격한 시트는 python(PIL, numpy)으로 assets/cut/에 잘라 넣는다: 마젠타 지우기(가장자리 보라 물 빼기), 칸별 여백 자르기, 진짜 도트로 줄이기(box 평균 뒤 색 32~48개로 줄임, 알파는 0/255), 크기는 bld 48~96, portrait 96x96, unit 48x48(발 아래 맞춤)과 big 96 높이, card 240x120, backdrop 320x180, title 360x640. 이름은 bld_<시대>_<0~7>.png, portrait_<시대>_<0~7>.png, unit_<cls>_<시대>_idle|attack.png(cls: melee guard range fast siege medic), big_…, card_…, backdrop_…, title.png, nature_…. 그리고 assets/manifest.js 에 `ISLE.IMG_LIST=[이름들]` 과 불러오는 코드 `ISLE.loadImages()`→Promise(assets/cut/<이름>.png를 캔버스로 ISLE.IMG에, 실패해도 계속)를 둔다. 한 장 끝날 때마다 manifest를 고쳐 바로 쓸 수 있게. 자른 결과도 한 장에 모아 Read로 보고 확인.
디스크가 3GB뿐이니 큰 중간 파일은 지운다(네가 만든 것만). 1)~3)이 끝나면 한 번 짧게 보고하고 끝내라(이어서 다시 부른다). 10줄 이하, 못 한 것은 못 했다고.
