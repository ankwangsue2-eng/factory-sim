#!/bin/sh
# 사용: sh tools/d32_17F판검사.sh lab/gpt/in/17F/도면/17F_v3d_나_안.json
# ① 도면 쪽 17F_v3c_검사.py를 다른 판으로(안 경로·결과 파일만 바꿔 /tmp에 복사 — 원본·결과 json 안 고침)
# ② tools/a25_17F_검사.py 도면 자체(기준 = 대상 = 같은 판) — X 0이어야 함
set -e
J=$(readlink -f "$1"); R=$(cd "$(dirname "$0")/.." && pwd); D=$R/lab/gpt/in/17F/도면
V=$(basename "$J" | sed 's/^17F_\(v[0-9a-z]*\)_.*/\1/'); C=$D/17F_${V}_검사.py; [ -f "$C" ] || C=$D/17F_v3c_검사.py
sed "s#^PATH = DIR + '17F_v[0-9a-z]*_나_안.json'#import sys; PATH = sys.argv[1]#; s#open(DIR + '17F_v[0-9a-z]*_검사결과.json', 'w')#open('/tmp/d32_검사결과.json', 'w')#" "$C" > /tmp/d32_v3c검사.py
echo "== $(basename $C)"; (cd "$D" && python3 /tmp/d32_v3c검사.py "$J" 2>&1 | grep -E "문제 합계|Error|error" | head -5) || echo "(실패)"
echo "== a25_17F_검사.py (도면 자체)"; (cd "$R" && python3 tools/a25_17F_검사.py --기준 "$J" --자료 "$J" 2>&1 | grep -E "X |합계" | head -20) || echo "(실패)"
