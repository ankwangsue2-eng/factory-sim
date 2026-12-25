#!/bin/sh
# 쓰는 법: sh tools/install_hooks.sh <이름: 본계정|부계정|Duet>
# push 할 때마다 tools/worklock.py check 를 자동 실행 → 잠금 없으면 push 막힘
[ -z "$1" ] && echo "이름을 넣으세요: 본계정 / 부계정 / Duet" && exit 1
git config worklock.name "$1"
cat > .git/hooks/pre-push <<'H'
#!/bin/sh
N=$(git config worklock.name)
git fetch -q origin main
python3 tools/worklock.py check "$N" origin/main || exit 1
# 백화점 파일(dept*·car_models·jyp*·docs/dept·tools/dept_*)이 바뀌었으면 층 완료 검사(tools/floor_gate.py) — 실패하면 push 막힘. 급할 때 FLOOR_GATE_FAST=1(화면 검사 뺌)
if git diff --name-only origin/main...HEAD | grep -Eq '^(dept|car_models|jyp|docs/dept/|tools/dept_|tools/floor_gate)'; then
  F=$(python3 -c "import re;s=open('dept.js',encoding='utf-8').read();m=re.search(r\"const READY=new Set\\(\\[([^\\]]*)\\]\\)\",s);print(re.findall(r\"'([^']+)'\",m.group(1))[-1])")
  if [ "$FLOOR_GATE_FAST" = "1" ]; then python3 tools/floor_gate.py check "$F" --fast --name "$N" || exit 1; else python3 tools/floor_gate.py check "$F" --name "$N" || exit 1; fi
fi
# ChatGPT 판 층 평면(lab/gpt/<판>/src/layout20/floor-*.json)이 바뀌었으면 바닥판 밖 방·코어 검사 — 새로 생긴 X면 push 막힘(a24 M 12/20)
if git diff --name-only origin/main...HEAD | grep -Eq '^lab/gpt/a[0-9]+/src/layout20/floor-'; then
  python3 tools/plate_검사.py --판들 --기준 origin/main >/tmp/plate_check.txt 2>&1 || { tail -15 /tmp/plate_check.txt; exit 1; }
  tail -1 /tmp/plate_check.txt
fi
# 백화점 a26 이 바뀌었으면 자료 검사 9가지(tools/a26_gate.py) — 하나라도 넘으면 push 막힘(광수 12/25 "앞으로 내가 이런 거 찾지 못하게")
if git diff --name-only origin/main...HEAD | grep -Eq '^lab/gpt/a26/'; then python3 tools/a26_gate.py || exit 1; fi
# 주차층 바닥 표시(lab/gpt/<판>/packs/parking.js·levels/1910/walk21.js)가 바뀌었으면 규칙 검사(tools/주차표시_검사.py) — 위반 있으면 push 막힘(부계정 12/20, 광수 11:46). 급할 때 PARK_MARK_FAST=1(화면 검사 뺌)
if git diff --name-only origin/main...HEAD | grep -Eq '^lab/gpt/a[0-9]+/(packs/parking\.js|levels/1910/walk21\.js)'; then
  python3 tools/주차표시_검사.py || exit 1
  if [ "$PARK_MARK_FAST" != "1" ]; then python3 tools/주차표시_검사.py --화면 >/tmp/park_mark.txt 2>&1 || { grep -v '(평면)' /tmp/park_mark.txt | tail -20; exit 1; }; tail -1 /tmp/park_mark.txt; fi
fi
H
chmod +x .git/hooks/pre-push
echo "설치함: $1 (push 전 잠금 검사 + 백화점 파일이 바뀌면 층 완료 검사)"
