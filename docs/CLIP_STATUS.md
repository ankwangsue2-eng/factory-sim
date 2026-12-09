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
- vs(차↔벽·물건) 2179 → 383 — 지게차 주차 자리(28.5,-9) 동쪽 벽 박힘 1655 → 8 (index.html: 주차 때 방향 지정 FK_PDIR, 포크 남쪽)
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
