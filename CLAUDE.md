# 공장 구경 시뮬레이션 — 이어서 작업하는 Claude에게

광수(사용자)의 폰 구경용 3D 공장 생활 시뮬레이션입니다. 어느 계정의 Claude든 이 저장소만 보면 이어서 할 수 있게 정리해 둡니다.

## 먼저 읽을 것 (이 순서대로)
1. `RULES.md` — **규칙 원본은 이 파일 하나.** 맨 위 "처음 읽는 사람용 요약" 한 화면부터. 광수가 새 규칙을 말하면 여기에만 적고 `python3 tools/규칙정리.py`로 확인.
2. `docs/지금_쓰는_판.md` — **광수가 보는 판 = ChatGPT 판(`lab/gpt/aN`)뿐.** 광수에게 주소는 `python3 tools/latest_gpt.py`가 주는 것만. 본판(index.html)은 화면으로 안 쓰고 도면 명세·AI 엔진 원본으로만 씀(`docs/dept/ai/어댑터_규격.md`).
3. `HANDOFF.md` 맨 위 — 지금 상태, 남은 일. 팀장이 바뀌었으면 맨 위에 적힌 최신 인수인계 글(`docs/dept/인수인계/`)도.
4. 시작: `git pull` → `python3 tools/worklock.py status` → 내 영역 잠금(claim) → 끝나면 release. 처음 한 번 `sh tools/install_hooks.sh <이름>`. 작업자 = 본계정·부계정·소장님계정·Duet·도안팀.
5. 본판(공장)을 고칠 때만: `docs/masterplan/PLAN.md`, `FINANCE_RULES.md`, `THROUGHPUT.md`.

옛 기록(읽을 필요 있을 때만, 규칙은 RULES.md가 우선): `docs/인수인계_팀장_1213.md`, `docs/인수인계_부장_1213.md`, `docs/dept/소장_첫지시_합친방식.md`, `docs/규칙/보관_옛규칙.md`.

## 도구 (자세히 RULES.md 3·4장)
- 만드는 도구: 평소 **ChatGPT Work(GPT-6.3 Astra Max)**, 대화창 "B5 디오라마 제작"(앱에서는 "작업 이어가기 안내"). **마지막 검사는 Pro가 아니라 클로드+도안팀**(RULES.md 4장). **코덱스는 광수가 "코덱스로"라고 할 때만.**
- 그림 = **제미나이 대화창**(내장 브라우저), 영상 = **Flow**. 도안팀 제민에게 맡기지 않음.
- 직원(에이전트) 지시문 = `python3 tools/brief.py <작업자> <영역> <역할> "<할 일>"` 결과 그대로. 회의 = `python3 tools/meeting.py`. 손으로 쓰지 않음.
- 한 일은 단계마다 `[<영역>] 단계 n: …` 커밋 + 광수에게 사진 보고. 늦으면 `worklock.py status`에 ⚠.
- 광수에게 물어봐야 풀리는 규칙 충돌: `docs/규칙/충돌_광수확인.md`.

## 광수와 일하는 법
- RULES.md 1장(말하는 법)·2장(보고·보여 주기)을 따름.

## 구조
- `index.html` — 본체(Three.js r147 UMD, CDN). 스크립트 순서는 index.html 아래쪽 `__mod('x.js')` 줄 순서 그대로(새 js도 이 꼴, 넣은 뒤 `python3 tools/vstamp.py` → ver.js 같이 커밋. 자세히 HANDOFF 12/12 19:4x 줄).
- 주요 모듈: `forklift.js`(새로 만든 지게차 주행 부품, 다른 동에서도 재사용 가능), `crowd.js`(겹침·벽·차량 충돌), `commute.js`(출퇴근: 버스·자가용·자전거·도보, 모두 맵 끝에서), `staffing.js`(인원·일용직·면접), `finance.js`(손익 화면 ₩), `response.js`(사고 대응·119·들것·출입문), `production.js`, `life.js`, `ppe.js`, `facilities.js`, `site.js`, `kitchen.js`, `maintenance.js`(설비보전실), `welfare.js`(복지 신관 3층 — 식당·탈의실·교육장, 계단 걷기, 층 보기 버튼 `FLOORVIEW`: 다른 여러 층 건물도 `FLOORVIEW.register`로 재사용), `jyp.js`(이웃 사옥 겉), `dept.js`·`dept_build.js`(사옥 = 백화점 층 보기, 3D와 길찾기 격자를 같은 함수로, 검사 `node tools/dept_check.js`) 등.
- `assets/` 3D 모델, `vendor/` three.js 사본(시험용).
- 공용 API: `window.SIM`(SIM.now() = 단조 증가 시계, 타이머는 꼭 이것), `FAC`, `HUD`, `CROWD`, `SAVE.register`.

## 시험
- `tools/` 안 스크립트는 원래 작업 공간 경로(/home/claude/...)를 씁니다. 경로를 맞춰서 쓰세요.
- 최소 확인: 로컬 서버(`python3 -m http.server`)로 index.html 열어 콘솔 오류 0, 여러 날(빠르게) 돌려 생산·출고·지게차 멈춤 확인, 가까이 찍은 화면으로 눈으로 확인.

## 배포
- GitHub Pages(main 브랜치 루트). main에 올리면 1~2분 뒤 반영됩니다. 반쯤 된 기능은 올리지 않습니다.
- 광수에게 주는 주소 = ChatGPT 판 최신(`python3 tools/latest_gpt.py`). 본판 주소(https://ankwangsue2-eng.github.io/factory-sim/)는 시험용이고 광수에게 주지 않습니다.
