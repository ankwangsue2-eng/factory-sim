#!/bin/sh
# 직원용: sh tools/look.sh <이름-번호>   (tools/look.txt 를 고쳐 커밋한 뒤) → 올리고, 끝나면 결과를 /home/claude/k6/look/<이름-번호>/ 에 풀어 둠. 크롬 차례(chrome6.lock) 필요 없음.
set -e; N=$1; [ -n "$N" ] || { echo "이름-번호가 필요함"; exit 2; }
if git grep -qE '^(<<<<<<<|>>>>>>>) ' HEAD -- lab/gpt/a26 lab/people tools; then echo '합침 충돌 표시가 남음'; git grep -lE '^(<<<<<<<|>>>>>>>) ' HEAD -- lab/gpt/a26 lab/people tools; exit 2; fi
git push -q origin "HEAD:refs/heads/look/$N"; D=/home/claude/k6/look/$N; mkdir -p "$D"
i=0; while [ $i -lt 400 ]; do git fetch -q origin "refs/heads/look-out/$N:refs/remotes/origin/look-out/$N" 2>/dev/null && { git archive "origin/look-out/$N" | tar x -C "$D"; ls "$D"; exit 0; }; sleep 12; i=$((i+1)); done; echo "20분 안에 결과가 안 옴"; exit 1
