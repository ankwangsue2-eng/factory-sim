#!/bin/sh
# 깃허브용 긴 걷기 시험: sh tools/people_long.sh <층…>  → 층마다 화면 자국을 새로 뽑아 견주고(10분 × 시작값 3), 합격이면 packs/people-<층>.js 를 out/ 에 넣음
python3 tools/people_drawn.py /tmp/drawn26 "$@"
for f in "$@"; do echo $f; done | xargs -P4 -I{} sh -c 'node tools/people_floor.cjs {} --minutes ${MIN:-10} --seeds ${SEEDS:-3} --make --log --against /tmp/drawn26 > out/{}.txt 2>&1; cp lab/gpt/a26/packs/people-{}.js lab/people/floors/{}.json out/; sed -i "/^쟁반/d;/^시뮬레이션/d;/^튐/d" out/{}.txt; echo "[{}]"; grep -aE "시작값|파묻힘|옆걸음|남녀|^썼음|^합격|^불합격|Error|몸 겹침|^lock" out/{}.txt | cut -c1-900'
