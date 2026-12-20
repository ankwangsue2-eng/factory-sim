#!/bin/sh
# D20 상품 모양 겹침 그림(브라우저 없이): 저장소 맨 위에서  sh tools/상품그림24/run.sh
# 1) goods_audit24와 같은 방법으로 매장·모양 표(shops.json) 2) 묶음·매장 다각형(plan.py)
# 3) audit_doors19와 같은 층 만들기로 매장마다 같은 각도 그림 + 상품 한 개씩 줄 세움(render.cjs, 소프트웨어 그리기)
# 4) 묶음마다 한 장(docs/duet/그림/D20_상품겹침_NN.png). 묶음(어느 매장을 한 장에)은 plan.py 의 groups.
set -e
T=$(cd "$(dirname "$0")" && pwd); W=${D20_WORK:-/tmp/상품그림24}; mkdir -p "$W/out"; cd "$W"
node "$T/mk.cjs" "$T/dump.cjs" rundump.cjs && node rundump.cjs
python3 "$T/plan.py"
python3 -c "
import sys;T=sys.argv[1];A=T+'/../../lab/gpt/a24/tools/audit_doors19.cjs'
src=open(A,encoding='utf-8').read().split('\n')
head='\n'.join(src[:39]).replace(\"const root=path.join(__dirname,'..')\",\"const root=path.resolve('\"+T+\"/../../lab/gpt/a24')\")
open('render.cjs','w',encoding='utf-8').write(head+'\n'+open(T+'/body.cjs',encoding='utf-8').read())" "$T"
D20_JOB=job_all.json D20_OUT=out node render.cjs
python3 "$T/sheet.py" sheets.json
