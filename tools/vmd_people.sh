#!/bin/sh
# 새 진열 뒤 사람 자료 다시 뽑기(깃허브에서): sh tools/vmd_people.sh <나올 폴더> <층> [손님 수]  → 손 닿는 자리 → 사람 길(합격해야 새 자료)
O=$1; F=$2; mkdir -p $O/$F
node tools/people_touch.cjs $F --out $O/$F > $O/$F/touch.txt 2>&1; node tools/people_build.cjs --touch $O/$F >> $O/$F/touch.txt 2>&1
node tools/people_floor.cjs $F $3 --make > $O/$F/floor.txt 2>&1; echo "끝값 $?" >> $O/$F/floor.txt
for f in lab/gpt/a26/packs/people-$F.js lab/gpt/a26/packs/people-touch-$F.js lab/people/floors/$F.json lab/people/doors/$F.json; do cp $f $O/$F/; done
tail -3 $O/$F/touch.txt; tail -4 $O/$F/floor.txt | cut -c1-300
