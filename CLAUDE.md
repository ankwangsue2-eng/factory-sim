# 공장 구경 시뮬레이션 — 이어서 작업하는 Claude에게

광수(사용자)의 폰 구경용 3D 공장 생활 시뮬레이션입니다. 어느 계정의 Claude든 이 저장소만 보면 이어서 할 수 있게 정리해 둡니다.

## 먼저 읽을 것 (순서대로)
★ **지금 광수가 보는 판은 ChatGPT 판(`lab/gpt/aN`)뿐 — 광수에게 주소는 `python3 tools/latest_gpt.py`만. 본판은 화면으로 안 쓰지만 도면 명세·AI 엔진 원본으로 계속 씀(`docs/dept/ai/어댑터_규격.md`). `docs/지금_쓰는_판.md` 먼저.**
0. **팀장이 바뀌었으면 `docs/인수인계_팀장_1213.md` → `docs/인수인계_부장_1213.md` → `docs/dept/소장_첫지시_합친방식.md` 먼저.** 여러 작업자(본계정·부계정·Duet·도안팀)가 같이 씀** — 시작 전 `git pull` → `python3 tools/worklock.py status`, 내 영역 잠금을 잡고(claim) 시작, 끝나면 release. 처음 한 번 `sh tools/install_hooks.sh <이름>`. 자세히 HANDOFF.md 맨 위.
1. `RULES.md` — **규칙 원본은 이 파일 하나**(말 안 해도 항상 지킴). 3D·공간, 단계마다 보여 주기, 검사, 백화점, 직원 운영, 말하는 법. 광수가 새 규칙을 말하면 여기에만 적음.
   - 직원(에이전트)에게 일을 줄 땐 지시문을 손으로 쓰지 말고 `python3 tools/brief.py <작업자> <영역> <역할> "<할 일>"` 결과를 그대로 넘김.
   - 한 일은 단계마다 `[<영역>] 단계 n: …` 커밋으로 올리고 광수에게 사진 보고. 늦으면 `python3 tools/worklock.py status`에 ⚠.
2. `HANDOFF.md` — 지금 상태, 남은 일, 정한 것.
3. `docs/masterplan/PLAN.md` + 그림 — 최종 연매출 500억까지 단계별 배치(지금은 1단계 끝).
4. `FINANCE_RULES.md` — 기존 시설은 빚 없음, 새 시설·장비는 시세로 빚 장부에 적고 할부 상환.
5. `THROUGHPUT.md` — 생산량 계산 근거(부풀리기 금지).

## 광수와 일하는 법
- RULES.md 7장(말하는 법)·2장(보여 주기)을 따름.

## 구조
- `index.html` — 본체(Three.js r147 UMD, CDN). 스크립트 순서는 index.html 아래쪽 `__mod('x.js')` 줄 순서 그대로(새 js도 이 꼴, 넣은 뒤 `python3 tools/vstamp.py` → ver.js 같이 커밋. 자세히 HANDOFF 12/12 19:4x 줄).
- 주요 모듈: `forklift.js`(새로 만든 지게차 주행 부품, 다른 동에서도 재사용 가능), `crowd.js`(겹침·벽·차량 충돌), `commute.js`(출퇴근: 버스·자가용·자전거·도보, 모두 맵 끝에서), `staffing.js`(인원·일용직·면접), `finance.js`(손익 화면 ₩), `response.js`(사고 대응·119·들것·출입문), `production.js`, `life.js`, `ppe.js`, `facilities.js`, `site.js`, `kitchen.js`, `maintenance.js`(설비보전실), `welfare.js`(복지 신관 3층 — 식당·탈의실·교육장, 계단 걷기, 층 보기 버튼 `FLOORVIEW`: 다른 여러 층 건물도 `FLOORVIEW.register`로 재사용), `jyp.js`(이웃 사옥 겉), `dept.js`·`dept_build.js`(사옥 = 백화점 층 보기, 3D와 길찾기 격자를 같은 함수로, 검사 `node tools/dept_check.js`) 등.
- `assets/` 3D 모델, `vendor/` three.js 사본(시험용).
- 공용 API: `window.SIM`(SIM.now() = 단조 증가 시계, 타이머는 꼭 이것), `FAC`, `HUD`, `CROWD`, `SAVE.register`.

## 시험
- `tools/` 안 스크립트는 원래 작업 공간 경로(/home/claude/...)를 씁니다. 경로를 맞춰서 쓰세요.
- 최소 확인: 로컬 서버(`python3 -m http.server`)로 index.html 열어 콘솔 오류 0, 여러 날(빠르게) 돌려 생산·출고·지게차 멈춤 확인, 가까이 찍은 화면으로 눈으로 확인.

## 배포
- GitHub Pages(main 브랜치 루트)로 폰 주소: https://ankwangsue2-eng.github.io/factory-sim/
- main에 올리면 1~2분 뒤 폰 주소에 반영됩니다. 반쯤 된 기능은 올리지 않습니다.
