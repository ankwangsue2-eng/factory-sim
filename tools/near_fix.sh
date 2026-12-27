#!/bin/sh
# 눈검사 고정 자리(합친 판마다 같은 곳을 가까이·비스듬히): sh tools/near_fix.sh <이름-번호> [층…]
#  층을 안 적으면 전 층(B2·B1·1~17F) = 6줄(3~4개 층씩, 곳 16). 층을 적으면 3개 층씩 한 줄. 깃허브 자리를 아끼려면 층을 골라 2줄 안으로.
#  지금 HEAD 위에 보기 줄만 얹어 look/<이름-번호> 로 올림(작업 가지·작업 폴더는 안 건드림). 결과 /home/claude/k6/look/<이름-번호>/근_<층>_<번호>.jpg + 근_<층>.json
set -e; N=$1; [ -n "$N" ] || { echo "이름-번호가 필요함 (예: near-3)"; exit 2; }; shift
F="$*"; [ -n "$F" ] || F="B2 B1 1F 2F 3F 4F 5F 6F 7F 8F 9F 10F 11F 12F 13F 14F 15F 16F 17F"
T=$(mktemp -d); set -- $F; n=$#; per=3; [ $n -gt 18 ] && per=4
: > $T/look.txt; while [ $# -gt 0 ]; do L=""; i=0; while [ $i -lt $per ] && [ $# -gt 0 ]; do L="$L $1"; shift; i=$((i+1)); done; echo "FIX=1 python3 tools/near_look.py out 16$L" >> $T/look.txt; done
[ "$(wc -l < $T/look.txt)" -le 6 ] || { echo "6줄을 넘음: 층을 줄이기"; exit 2; }
export GIT_INDEX_FILE=$T/idx; git read-tree HEAD; git update-index --add --cacheinfo 100644,$(git hash-object -w $T/look.txt),tools/look.txt
C=$(git commit-tree $(git write-tree) -p HEAD -m "[눈검사] 고정 자리 보기 줄 $N"); unset GIT_INDEX_FILE; cat $T/look.txt; rm -rf $T
git push -q origin "$C:refs/heads/look/$N"; D=/home/claude/k6/look/$N; mkdir -p "$D"
i=0; while [ $i -lt 150 ]; do git fetch -q origin "refs/heads/look-out/$N:refs/remotes/origin/look-out/$N" 2>/dev/null && { git archive "origin/look-out/$N" | tar x -C "$D"; ls "$D" | wc -l; exit 0; }; sleep 20; i=$((i+1)); done; echo "50분 안에 결과가 안 옴 — 나중에 sh /tmp/v17/got.sh $N"; exit 1
