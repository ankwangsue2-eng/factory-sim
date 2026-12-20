#!/bin/sh
# 사용: sh tools/d29_16F판검사.sh lab/gpt/in/16F/정식도면/16F_v5h_안.json
# v5g 검사기 4개를 다른 판(json)으로 돌림. 검사기 안 경로(/home/claude/review/…)만 바꿔 /tmp 에 복사해서 씀 — 원본 안 고침.
set -e
J=$(readlink -f "$1"); R=$(cd "$(dirname "$0")/.." && pwd); W=/tmp/d29검사; rm -rf "$W"; mkdir -p "$W"
for f in 가구검사_v5g.py 대칭검사_v5g.py; do
  sed "s#/home/claude/review/16F_완성/정식도면/16F_v5g_안.json#$J#g; s#/home/claude/review/16F_완성/정식도면/#$R/lab/gpt/in/16F/정식도면/#g" "$R/lab/gpt/in/16F/정식도면/$f" > "$W/$f"
  echo "== $f"; (cd "$R/lab/gpt/in/16F/정식도면" && python3 "$W/$f" 2>&1 | tail -15) || echo "(실패)"
done
echo "== 모서리검사.py"; (cd "$R" && python3 tools/모서리검사.py "$J" 2>&1 | tail -8) || echo "(실패)"
echo "== a25_16F_검사.py (도면 자체: 기준=대상=같은 판)"; (cd "$R" && python3 tools/a25_16F_검사.py --기준 "$J" --판 a25 --자료 "$J" 2>&1 | tail -4) || echo "(실패)"
