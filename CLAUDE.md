# 공장 구경 시뮬레이션 — 이어서 작업하는 Claude에게

광수(사용자)의 폰 구경용 3D 공장 생활 시뮬레이션입니다. 어느 계정의 Claude든 이 저장소만 보면 이어서 할 수 있게 정리해 둡니다.

## 먼저 읽을 것 (순서대로)
0. **여러 작업자(본계정·부계정·Duet)가 같이 씀** — 시작 전 `git pull` → `python3 tools/worklock.py status`, 내 영역 잠금을 잡고(claim) 시작, 끝나면 release. 처음 한 번 `sh tools/install_hooks.sh <이름>`. 자세히 HANDOFF.md 맨 위.
1. `RULES.md` — 고정 규칙(말 안 해도 항상 지킴). 3D 80%, 겹침·순간이동 금지, 맵 끝 출근, 지게차·보행자 분리, 현실 생산량, 마스터플랜 기준.
2. `HANDOFF.md` — 지금 상태, 남은 일, 정한 것.
3. `docs/masterplan/PLAN.md` + 그림 — 최종 연매출 500억까지 단계별 배치(지금은 1단계 끝).
4. `FINANCE_RULES.md` — 기존 시설은 빚 없음, 새 시설·장비는 시세로 빚 장부에 적고 할부 상환.
5. `THROUGHPUT.md` — 생산량 계산 근거(부풀리기 금지).

## 광수와 일하는 법
- 존댓말, "광수"라고 부름, 3살도 알아듣게 아주 쉽고 짧게. 보고 맨 앞에 [일 이름].
- 광수가 말을 이어서 보내는 중이면 다 듣고, 할 일을 먼저 말한 뒤 OK 받고 시작.
- "보고"라고 하면 오래 걸리는 시험을 먼저 돌리지 말고 그 자리에서 바로 아는 만큼 보고.
- 자잘한 버그는 묻지 말고 바로 고침. 실패한 부분은 덧대지 말고 지우고 새로 만듦.
- 확실하지 않은 원인은 단정하지 않음. 걸리는 시간은 어림 말고 실제로 확인해서 말함.

## 구조
- `index.html` — 본체(Three.js r147 UMD, CDN). 스크립트 순서는 index.html 아래쪽 `<script src>` 순서 그대로.
- 주요 모듈: `forklift.js`(새로 만든 지게차 주행 부품, 다른 동에서도 재사용 가능), `crowd.js`(겹침·벽·차량 충돌), `commute.js`(출퇴근: 버스·자가용·자전거·도보, 모두 맵 끝에서), `staffing.js`(인원·일용직·면접), `finance.js`(손익 화면 ₩), `response.js`(사고 대응·119·들것·출입문), `production.js`, `life.js`, `ppe.js`, `facilities.js`, `site.js`, `kitchen.js`, `maintenance.js`(설비보전실), `welfare.js`(복지 신관 3층 — 식당·탈의실·교육장, 계단 걷기, 층 보기 버튼 `FLOORVIEW`: 다른 여러 층 건물도 `FLOORVIEW.register`로 재사용), `jyp.js`(이웃 사옥 겉), `dept.js`·`dept_build.js`(사옥 = 백화점 층 보기, 3D와 길찾기 격자를 같은 함수로, 검사 `node tools/dept_check.js`) 등.
- `assets/` 3D 모델, `vendor/` three.js 사본(시험용).
- 공용 API: `window.SIM`(SIM.now() = 단조 증가 시계, 타이머는 꼭 이것), `FAC`, `HUD`, `CROWD`, `SAVE.register`.

## 시험
- `tools/` 안 스크립트는 원래 작업 공간 경로(/home/claude/...)를 씁니다. 경로를 맞춰서 쓰세요.
- 최소 확인: 로컬 서버(`python3 -m http.server`)로 index.html 열어 콘솔 오류 0, 여러 날(빠르게) 돌려 생산·출고·지게차 멈춤 확인, 가까이 찍은 화면으로 눈으로 확인.

## 배포
- GitHub Pages(main 브랜치 루트)로 폰 주소: https://ankwangsue2-eng.github.io/factory-sim/
- main에 올리면 1~2분 뒤 폰 주소에 반영됩니다. 반쯤 된 기능은 올리지 않습니다.
