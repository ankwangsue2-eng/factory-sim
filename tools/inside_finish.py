#!/usr/bin/env python3
"""밖에서 보이는 실내를 새로 구운 뒤 마무리를 늘 같은 순서로 (12/28): python3 tools/inside_finish.py <구운 층…>
① 중정 유리 자리 옛 창살 빼기(inside_court_trim, 14층은 멀리 화분 띠까지) ② 겹친 면 앞뒤 가르기(zfight_inside --쓰기, 전 층)
③ zopfli 로 다시 묶기(15% 작음, 없으면 pip install zopfli — 없이도 되지만 파일이 커짐), 안 구운 층은 원래 파일 그대로 ④ 번호표(packs_stamp --정리) ⑤ 크기 전·후"""
import sys,subprocess,gzip,struct
from pathlib import Path
R=Path(__file__).resolve().parent.parent;P=R/'lab/gpt/a26/packs';run=lambda *a:subprocess.run(a,cwd=R,check=True)
try:from zopfli import gzip as z;pack=lambda b:z.compress(b,numiterations=15)
except ImportError:print('zopfli 없음 — 보통으로 묶음');pack=lambda b:gzip.compress(b,9,mtime=0)
floors=sys.argv[1:];court=[k for k in floors if k in('8F','9F','10F','14F','15F','16F','17F')]
if not floors:sys.exit(__doc__)
F=sorted(p for p in P.glob('inside-*F*.bin') if '-open' not in p.name);old={p:p.read_bytes() for p in F}
if court:run('python3','tools/inside_court_trim.py',*court)
run('node','tools/zfight_inside.cjs','--쓰기')
def head(p):
 q=subprocess.run(['git','show','HEAD:'+str(p.relative_to(R))],cwd=R,capture_output=True);return q.stdout if q.returncode==0 else None
tri=lambda b:struct.unpack('<I',gzip.decompress(b)[8:12])[0]
for p in F:
 k=p.name.split('-')[1].split('.')[0];b=gzip.decompress(p.read_bytes())
 if k not in floors: # 안 구운 층은 그대로(가르기는 층끼리 안 섞임)
  p.write_bytes(old[p]);continue
 p.write_bytes(pack(b));h=head(p)
 if h:print(p.name,'세모',tri(h),'→',tri(p.read_bytes()),'크기',len(h),'→',p.stat().st_size)
run('node','tools/packs_stamp.cjs','--정리')
