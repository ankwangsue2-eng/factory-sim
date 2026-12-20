# ㄱ자 꺾임 검사(광수 12/20 19:45): 선반·설비·카운터·사물함이 모서리에서 서로 겹치거나 맞닿으면 안쪽 칸을 못 꺼냄 → 걸러냄
# v5e(도안팀 검토 #2, 12/20): 옛판은 가로/세로 1.3배가 안 되는 '네모(S)' 물건을 빼서 숨은 ㄱ자(정수 필터 ↔ 개수대 5 cm)를 놓침.
#   이제는 두 물건이 0.3 m 안에서 만나는 방향을 본다:
#   - 옆으로 나란히(위아래 겹침 + 좌우 틈): 둘 다 가로줄(H)이거나 한쪽이 네모(S)면 한 줄 = 괜찮음
#   - 앞뒤로 포개짐(좌우 겹침 + 위아래 틈): 둘 다 세로줄(V)이거나 한쪽이 네모(S)+다른 쪽 V면 한 줄 = 괜찮음
#   - 그 밖(가로줄 앞에 다른 물건이 앞뒤로 포개짐, 대각선 모서리에서 H·V/S가 만남) = ㄱ자
import json,sys
from shapely.geometry import box as _bx, LineString as _LS
from shapely.ops import nearest_points as _np
d=json.load(open(sys.argv[1]))
# 벽(칸막이)을 사이에 둔 두 물건은 다른 칸 → ㄱ자 아님(v5f: 창고 선반 ↔ 칸막이 너머 휴게실 전자레인지)
_W=[_LS([w['a'],w['b']]) for w in d.get('walls',[]) if w.get('kind') in ('wall','glass_int','glass_ext')]
def _walled(A,B):
  p,q=_np(_bx(*A),_bx(*B)); ln=_LS([p,q]) if p.distance(q)>1e-6 else None
  if ln is None: return False
  return any(w.intersects(ln) for w in _W)
K={'shelf','equip','counter','locker','ledge'}
o=[x for x in d['objs'] if x['kind'] in K and x.get('box')]
def ori(b): w=b[2]-b[0]; h=b[3]-b[1]; return 'H' if w>h*1.3 else ('V' if h>w*1.3 else 'S')
def ov(a0,a1,b0,b1): return min(a1,b1)-max(a0,b0)
bad=[]; g=0.30
for i in range(len(o)):
  for j in range(i+1,len(o)):
    a,b=o[i],o[j]
    if a['room']!=b['room'] or a.get('side')!=b.get('side'): continue
    A,B=a['box'],b['box']
    if not (A[0]<B[2]+g and B[0]<A[2]+g and A[1]<B[3]+g and B[1]<A[3]+g): continue
    if _walled(A,B): continue
    oa,ob=ori(A),ori(B); s={oa,ob}
    xo=ov(A[0],A[2],B[0],B[2]); yo=ov(A[1],A[3],B[1],B[3])
    if yo>1e-6 and xo<=1e-6:   # 옆으로 나란히(좌우 틈)
      ok = s<= {'H','S'}
    elif xo>1e-6 and yo<=1e-6: # 앞뒤로 포개짐(위아래 틈)
      ok = s<= {'V','S'}
    elif xo>1e-6 and yo>1e-6:  # 겹침
      ok = False
    else:                      # 대각선 모서리
      ok = oa==ob and oa!='S'
    if not ok: bad.append((a['side'],a['room'],a['label'],b['label'],oa+ob))
for x in bad: print('ㄱ자 겹침:',*x)
print('합계',len(bad))
sys.exit(1 if bad else 0)
