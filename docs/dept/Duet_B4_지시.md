# Duet — 지하 4층(B4) 지시 (2026-12-11, 부장=부계정)

광수 허락: docs/dept/승인/B4_먼저시작.md ("램프 빼고 가운데부터 먼저").

## 시작 전
1. `git pull` → `python3 tools/worklock.py status`
2. `python3 tools/worklock.py claim Duet dept:B4 4 "백화점 지하 4층(램프 빼고)"` → WORKLOCK.md 커밋·push
3. `git config worklock.name Duet` · `sh tools/install_hooks.sh Duet`
4. `python3 tools/floor_gate.py start B4` → ⑱ O(먼저시작 기록) 확인
5. 읽기: HANDOFF.md 맨 위 "먼저 읽기", `docs/dept/디자인_기준서.md`(2판), `docs/dept/기준.json`, `docs/dept/회의/3차/`(두 전문가 의견서), 지하 5층 결과(`docs/dept/검사/B5_눈검사.json`)

## 맡은 것 (dept:B4)
- 지하 4층에서 **램프 자리를 뺀 전부**: 주차 칸·기둥·차로 표시·보행 띠·화장실·EV 홀·계단·설비실·창고·표지·조명·설비 — 지하 5층(8차)과 같은 수준·같은 공통 틀(화장실·홀은 공통 틀 그대로 재사용).
- 층 색: B4 테라코타 #A3624A (기준서 2판). 그 밖의 색·재질은 기준서 2판·기준.json 그대로.
- 물건 하나하나 지게차 수준 80%. 떠 있는 이름표·큰 글자 금지, 화살표는 도형. 차·사람 넣지 않음.

## 손대지 않는 것 (dept:램프 = 부계정이 만드는 중)
- 램프 자리: 옛 곧은 램프 띠(서 x 254.5~264, 동 x 336~345.5, z -48~-19)와 새 둥근 램프(서 중심 약 (250,-30), 동 약 (350,-30), 안쪽 반지름 9 m). 이 자리의 자료·3D·길 격자는 고치지 않기.
- `dept_build.js`의 램프 함수, `tools/dept_ramp_check.py`.
- 같은 파일(dept_build.js·floors.json)을 둘이 고치니: **작게 자주 커밋**, 층 전용 값은 B4 자료 쪽에, 공용 함수를 바꿔야 하면 HANDOFF에 한 줄 남기고 B5가 안 깨지는지 `floor_gate.py check B5 --fast`도 돌리기.

## 끝낼 때
- `python3 tools/floor_gate.py check B4` 통과(램프 ㉓은 경고만이면 됨) → 사진 `python3 tools/dept_photos.py B4` → 눈검사(같은 기준, 물건마다 80↑, docs/dept/검사/B4_눈검사.json) → push → 광수에게 폰 주소로 확인 요청(밤 23~06시는 보내지 말고 아침 6시에).
- 크레딧: 주 450달러·하루 67.5달러 넘으면 멈추고 보고. 플랜 사용량이 오르면 멈춤.
