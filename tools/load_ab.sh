#!/bin/sh
# 층 뜨는 시간 전·후를 같은 컴퓨터에서 번갈아 잼: sh tools/load_ab.sh <전 커밋> <층…>  → out/ab_*.txt (초·모형 지문·사진 점 차이). 깃허브(look/)용
set -e; B=$1; shift; H=$PWD
git fetch -q --depth=1 origin "$B"; git worktree add -q ../ab_base "$B"; (cd ../ab_base/lab/gpt && python3 -m http.server 8978 >/dev/null 2>&1 &) ; sleep 1
for f in "$@"; do
 PORT=8978 SHOT=1 python3 tools/load_deep.py out/before1 "$f"; PORT=8977 SHOT=1 python3 tools/load_deep.py out/after1 "$f"
 python3 - "$f" <<'P' | tee "out/ab_$f.txt"
import json,sys
import numpy as np
from PIL import Image
L=lambda d,f:json.load(open(f'out/{d}/깊이_{f}.json'))
for f in sys.argv[1:]:
  b,a=[[L(d+str(k),f) for k in (1,)] for d in('before','after')];m=lambda r:dict(r['marks'])['층 모형 조립']
  g=lambda r:round(sum(x[1] for x in r['gl'] if x[0] in('getProgramInfoLog','getProgramParameter'))/1000,2)
  px=[]
  for n in (0,1):
    p,q=[np.asarray(Image.open(f'out/{d}1/{f}_{n}.png').convert('RGB')).astype(int) for d in('before','after')];e=abs(p-q).max(2);px.append((int((e>0).sum()),int(e.max())))
  R=lambda r:{(x.split(' ')[0]) for x in r['fp']['rows']}
  print(f,'전',[round(r['total'],2) for r in b],'후',[round(r['total'],2) for r in a],'| 그림까지 전',[round(r.get('gpu',0),2) for r in b],'후',[round(r.get('gpu',0),2) for r in a],'| 바깥 한 장 전',[round(r.get('outside',0),2) for r in b],'후',[round(r.get('outside',0),2) for r in a],'| 조립부터 전',[round(r['total']-m(r),2) for r in b],'후',[round(r['total']-m(r),2) for r in a],'| 셰이더',[g(r) for r in b],[g(r) for r in a],'| 지문','같음' if b[0]['fp']['set']==a[0]['fp']['set'] else '다름 '+str([x[17:80] for x in a[0]['fp']['rows'] if x.split(' ')[0] not in R(b[0])][:6]),'| 사진 다른 점',px,'오류',a[0]['err'][:2])
P
done
