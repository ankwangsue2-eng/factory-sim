#!/bin/sh
# 새 진열 뒤 사람 자료 다시 뽑기(깃허브에서): sh tools/vmd_people.sh <나올 폴더> <층[:손님 수]> …  여러 층은 나란히
# 화면 자국(그려진 물건) → 앉는 쪽 → 손 닿는 자리 → 막힘(drawn/<층>.json) → 사람 길(화면 자국까지 견주어 합격해야 새 자료)
# 12/27: drawn/<층>.json 을 안 뽑아 옛 진열 자리가 막힘으로 남고 새 진열이 빠져 있었음(1·8층 '물건에 파묻힘') → 여기서 늘 같이 뽑음
O=$1; shift; D=/tmp/drawn26; export CHROME_EXE=${CHROME_EXE:-$(command -v google-chrome)}; L=; for K in "$@"; do L="$L ${K%%:*}"; done
python3 tools/people_drawn.py $D $L
node tools/chair_face.cjs $D $L --쓰기 > $O/의자방향.txt 2>&1
for F in $L; do mkdir -p $O/$F; case $F in B1|[1-6]F) node tools/people_touch.cjs $F --out $O/$F > $O/$F/touch.txt 2>&1 & ;; esac; done; wait
for F in $L; do case $F in B1|[1-6]F) node tools/people_build.cjs --touch $O/$F >> $O/$F/touch.txt 2>&1 ;; esac; done
for K in "$@"; do F=${K%%:*}; G=${K#*:}; [ "$G" = "$F" ] && G=; (node tools/people_floor.cjs $F $G --drawn $D --seeds 0 > $O/$F/drawn.txt 2>&1; node tools/people_floor.cjs $F $G --make --against $D > $O/$F/floor.txt 2>&1; echo "끝값 $?" >> $O/$F/floor.txt) & done; wait
for F in $L; do for f in lab/gpt/a26/packs/people-$F.js lab/gpt/a26/packs/people-touch-$F.js lab/people/floors/$F.json; do cp $f $O/$F/; done; cp lab/people/doors/$F.json $O/$F/doors.json; cp lab/people/drawn/$F.json $O/$F/drawn.json; cp $D/${F}_자국.* $O/$F/
node -e "const o=JSON.parse(require('fs').readFileSync('lab/people/drawn/의자.json'));require('fs').writeFileSync('$O/$F/의자.json',JSON.stringify(o['$F']||[]))"
rm -f $O/$F/touch-*.json; echo "== $F"; tail -2 $O/$F/touch.txt 2>/dev/null | cut -c1-300; tail -4 $O/$F/floor.txt | cut -c1-300; done
