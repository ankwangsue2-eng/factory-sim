# 차량 겹침 감사 상태 (2026-12-09)
Audit tool: /home/claude/vaudit/mon_va.js (run: cd /home/claude/vaudit && python3 mk.py && MON=/home/claude/vaudit/mon_va.js python3 run.py 3 ; report: python3 rep.py OUT)
Results: base.txt (before), after1/after2.txt. Orig file backups: /home/claude/vaudit/*.orig, commute.orig.js. Mirror of the original code: factory/_vaorig/ (symlinks; can delete)

## Fixed, with seconds over 3 days, before → after (after2)
- Commuter car in the south stall stuck into the factory SW corner wall: 2537 → 0 (commute.js: per-stall shorter back-in st.bk, drop-off point moved too)
- Bus driving through commuter cars at 06:05–06:12: 96.5 → 2.4 (roadx.js busHold + ROADX.ahead/waitCar; commute.js: no fresh car placed at bus spawn x≥52)
- Parking barrier arm dropping on cars: 25 → 0 (commute.js barTick checks the whole car body)
- Bikes: old leave-generator kept running next morning (bikes stuck/fighting at gate and x -105, workers stuck in 'arr' for hours) → bikeAway clears gen; bikes stop for pedestrians; pushed bike moves to the free side (fence/rack hits 43 → 19); bikes are solid in crowd.js (owner exempt via userData.crOwn, no grid stamp)
- Collect trucks and kitchen food truck now stop for vehicles ahead/behind (ROADX.waitCar; only gives up on a mutual head-on after 40 s)
- Collect truck crew door/rear points moved outside the real model box (fitHL, doorX)
- crowd.js boarding exemption now only applies while walking (standing inside a parked truck no longer exempt)
- Spawn guard: cars/bikes don't appear on top of another vehicle (commute.js carIn wait, SPN reservation). Car×car spawn overlap 30 s seen in after2, before this guard; not yet re-verified.
- commute.js exports CM.BARS (for the audit)

## Not done / not mine
- Forklift: parked into east wall [29.9,-12.9..12.3] at FK_PARK (~500–1100 s/day); forklift vs truck bed at dock ~25 s/day; forklift vs dock edge and racks → forklift agent
- fire.js: fire trucks park on the guard spot / food truck spot; fire crews stand inside their truck boxes (pvB 100–500 s when a fire happens)
- Not re-verified yet: last audit (after3) and crowdtest.py after-run were interrupted. mktest+qt.py → ERR [] OK
- Screenshots: vaudit/shots/after_*.png (taken at 06:09, not yet reviewed)


## 2026-12-10 이어서 (수거차 끼임·지게차 주차·소방차)
감사 도구는 그대로(docs/tools-audit). 3일 감사 합계(초, 같은 도구·12배속), 수정 전(9f32307) → 수정 후:
- vs(차↔벽·물건) 2179 → 383 — 지게차 주차 자리(28.5,-9) 동쪽 벽 박힘 1655 → 8 (index.html: 주차 때 방향 지정 FK_PDIR, 포크 북쪽(-z))
- vv(차↔차) 83.6 → 45.9, pv 8.5 → 0.05, pvB 470 → 8.7 (수정 전 감사엔 2일차 화재가 있었고, 수정 후엔 3일차 화재 — 화재만 따로 아래)
- 화재 강제(대형, 같은 시나리오) 한 번: pvB 218 → 11.8, pv 0.3 → 0, vv 0 → 0, 차단기 0
고친 것
- 수거차 작업자 끼임·순간이동(광수 발견): crowd.js CROWD.vehWalk/vehBoard/vehDoor — 세워 둔 차 둘레 통로(차 상자+0.55m)를 따라 걷고, 문 옆(차 상자 밖 0.3m)에 선 뒤에만 탐. 원인은 세밀 길찾기가 벽만 보고 차를 가로질러 길을 그림 → 차가 단단해서 차 뒤에 끼고, 30초 시간초과 뒤 그 자리에서 사라짐(=운전석 순간이동). collect.js(4대 전부)·kitchen.js(식자재 냉장차 기사)·fire.js(대원 철수) 같은 부품 사용.
- fire.js 소방차 자리: C1 x -2.1 → 1.0(식자재차 자리·비상구→집결지 대피 동선에서 뺌), C2 없앰, 물탱크차는 경비실 옆 A2(구급차 자리)에서 빼고 입출고장 Y2(26.2,39.5), 구조공작차 Y1(16,39.5), 지휘차 D1(22.4,38.6) — 트럭 게이트 칸으로 똑바로 들어와 섬(S자 없음). 화재 출동 중에는 입출고 트럭·수거차·식자재차가 들어오지도 나가지도 않고 대기(나가는 길에 소방차가 서 있음).
- fire.js 대원 자리: 차 옆면 밖 0.55m(옛 ±1.6m는 차폭 안), 옆 차·벽에 막히면 반대쪽 → 차 뒤. 펌프 조작반 자리도 차 밖 0.45m.
남은 것
- 지게차 × 트럭 짐칸(도크 옆 상차) 하루 약 10~20초: 포크가 짐칸 바닥 위로 들어가는 정상 동작(상자 검사에 포크가 들어감) — 마스트는 짐칸 옆면 앞에서 멈춤. 실제 박힘인지 눈으로 더 볼 것.
- 지게차가 도크 앞 울타리 [17.4,12.1..18.5] 옆에서 사람 기다리며 72초 모서리 걸침(한 번), 랙·가드레일 모서리 주행 중 스침(하루 수십 초) — 지게차 길 원호가 모서리를 깎음. 도크 문 선 [17.4,23.4,24.3,23.8]은 보행자만 막는 가상 선(물체 없음)이라 지게차 통과는 정상.
- 소방차가 큰길(z 50.8)에서 길 위에 서 있는 출퇴근 자가용(x≈106)을 지나칠 때 약 7초 겹침(3일차 화재 1번) — fire.js blocked()가 출퇴근차를 안 봄. 원인(자가용이 왜 길 위에 서 있었나)부터 볼 것.
- 전용구역 P 칸 사이 0.7m라 가운데 차 대원은 차 뒤에서 내림/섬.

## 2026-12-10 눈검사 뒤 고친 것
- 관창수가 펌프차 뒤 호스베드에서 출발할 때 차 뒤에 끼어 진입을 못 하고(호스가 차 뒤에만 깔림) 대원들이 차 앞에 모여 서 있던 것: fire.js walkT — 출발점이 자기 차 바로 옆이면 차 둘레 통로로 빠져나감. 이제 관창수가 호스를 끌고 건물 안 불 쪽까지 들어감.
- 진압팀장: 자기 대 관창수·보조 옆에서 불 쪽을 보고 무전(옛: 3개 대 팀장이 차 앞 한 점). 관창 보조: 관창 뒤에서 호스를 받쳐 듦(호스가 보조 손을 지나감).
- 대피 때 진입로에 남겨진 청소 카트: 관창 보조가 먼저 호스 길 밖으로 옮김(다른 소방차·구급차 자리·정문 길목은 피함) — 호스가 카트를 뚫던 것.
- 분류소에 혼자 누운 사람: 구조대가 건물에서 꺼내 분류소에 눕힌 중증(빨강) 요구조자 — 정상 시나리오. 구급대 올 때까지 구조대원 1명이 곁에 쪼그려 앉아 지킴. 부상 숫자는 부상자가 확인되는 때 바로 셈(옛: 병원 이송 뒤에야 세서 화면은 부상 0).
- 경비원이 차단기 올리러 가다 물탱크차(Y2)에 붙음: Y2 x 26.2 → 25.6, 지휘차 D1 22.4 → 22.0. C1 펌프차 x 1.0 → 1.6(들것 운반·대피 통로 2.5m).
- 구조공작차: 빈 화물칸 → 장비 수납함(양옆 셔터 3칸)·지붕 난간·접힌 크레인 붐·사다리·뒤 발판.
- 지게차 주차 방향 주석: 포크는 북쪽(-z, site.js 기준 +z = 남쪽·큰길). 동작은 그대로(벽 안 박힘).
- 화재 중 출입 통제: 입출고 트럭·수거차·식자재차는 소방대(S.FIRE.dept)가 다 떠날 때까지 안 들어오고 안 나감. 이미 출발하던 입출고 트럭은 세워 둔 소방차·구급차를 20초 뒤에도 뚫고 가지 않고 기다림(index.html tFollow).
- 전용구역 P 차: 칸 사이 0.7m·뒤는 울타리라 호스를 앞 범퍼 방수구에서 연결, 조작 자리(펌프 조작반·사다리)는 막히면 반대쪽 → 차 앞. 대원 자리 후보는 걸을 수 있는 바닥(격자)만.
- 걷기 부품 안전장치: 둘레 양쪽이 막히면 일반 걷기로(최대 30초), 호스 감기는 막히면 0.9초마다 다음 점 — 사다리 조작원·관창수가 몇 시간씩 걷는 시늉만 하며 철수가 밤까지 안 끝나던 것.
