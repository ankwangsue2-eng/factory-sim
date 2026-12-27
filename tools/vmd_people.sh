#!/bin/sh
# 새 진열 뒤 사람 자료 다시 뽑기(깃허브에서): sh tools/vmd_people.sh <나올 폴더> <층[:손님 수]> …  → 손 닿는 자리 → 사람 길(합격해야 새 자료). 여러 층은 나란히
O=$1; shift
for K in "$@"; do F=${K%%:*}; mkdir -p $O/$F; case $F in B1|[1-6]F) node tools/people_touch.cjs $F --out $O/$F > $O/$F/touch.txt 2>&1 & ;; esac; done; wait
for K in "$@"; do F=${K%%:*}; case $F in B1|[1-6]F) node tools/people_build.cjs --touch $O/$F >> $O/$F/touch.txt 2>&1 ;; esac; done
for K in "$@"; do F=${K%%:*}; G=${K#*:}; [ "$G" = "$F" ] && G=; (node tools/people_floor.cjs $F $G --make > $O/$F/floor.txt 2>&1; echo "끝값 $?" >> $O/$F/floor.txt) & done; wait
for K in "$@"; do F=${K%%:*}; for f in lab/gpt/a26/packs/people-$F.js lab/gpt/a26/packs/people-touch-$F.js lab/people/floors/$F.json; do cp $f $O/$F/; done; cp lab/people/doors/$F.json $O/$F/doors.json
rm -f $O/$F/touch-*.json; echo "== $F"; tail -2 $O/$F/touch.txt 2>/dev/null | cut -c1-300; tail -4 $O/$F/floor.txt | cut -c1-300; done
