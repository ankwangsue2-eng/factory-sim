#!/bin/sh
# 서성이는 자리를 다르게 섞어 뭉침을 견줌(깃허브용): sh tools/people_mix.sh <층> <섞기 번호…>  → out/<층>_<번호>.txt (시작값 26·27·28 의 뭉침), 자리 자료도 out/ 에
F=$1; shift; mkdir -p out
for m in "$@"; do node tools/people_floor.cjs $F --seeds 0 --mix $m > out/${F}_$m.gen.txt 2>&1; cp lab/people/floors/$F.json out/${F}_$m.json
 for s in 26 27 28; do echo $s; done | xargs -P3 -I{} sh -c "node tools/people_pack_check.cjs $F {} 600 > out/${F}_${m}_{}.tmp 2>&1"
 echo "$F 섞기 $m: $(cat out/${F}_${m}_*.tmp | grep -aoE '"(에스컬앞선|100명당|덩어리/순간)":[0-9.]+' | tr '\n' ' ')" | tee out/${F}_$m.txt; rm -f out/${F}_${m}_*.tmp; done
