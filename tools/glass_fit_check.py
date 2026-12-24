"""유리 곡선과 실내가 맞는지 재는 검사 (광수 2026-12-25 "실제 곡면에 맞게 설계된 건지도 확인했나").
쓰기:  python3 tools/glass_fit_check.py            → 1~17층 모두 다시 재고 표
      python3 tools/glass_fit_check.py 7F 11F      → 그 층만
      python3 tools/glass_fit_check.py --show      → 지난번에 잰 것으로 표만
      CUE='bash /tmp/mg/cue.sh wt_G /tmp/gl' …     → 브라우저를 줄 서서 씀
재는 것: ① 층 보기 실내(바닥·벽·가구)가 바깥 유리·벽 곡선이나 중정 곡선 밖으로 3 cm 넘게 나온 세모 = 불합격
        ② 유리 끝과 바닥 사이 뜬 틈(0.5 m 마다) ③ 밖에서 보이는 실내 모형(packs/inside-*)도 같은 자로 잼
정원 갑판·다리·바깥 카페처럼 원래 밖에 있는 것은 이름으로 빼고 셈(tools/glass_fit_check.js 의 OUTER)."""
import sys,os,json,struct,math
from pathlib import Path
R=Path(__file__).resolve().parent.parent;A=Path(os.environ.get('LAB',R/'lab/gpt/a26'));sys.path.insert(0,str(A/'tools'));import inside26_dump as D
import numpy as np
S=A/'checks/glass_fit';S.mkdir(parents=True,exist_ok=True);LIM=.03
def measure(fl):
 D.OUT=S;D.JS=A/'tools/glass_fit_check.js'
 for i in range(0,len(fl),6):D.run(D.JS,[('fit_'+k,[[k],None]) for k in fl[i:i+6]])
def pack(name,cur):
 b=(A/f'packs/inside-{name}.bin').read_bytes();_,V,F,sc,n=struct.unpack('<IIIfI',b[:20]);p=np.frombuffer(b,'<i2',V*3,32).reshape(-1,3)*sc;x,y=p[:,0],-p[:,2];fl=json.loads(b[-n:])['floors'][0]['h']
 def pip(x,y,r):
  c=np.zeros(len(x),bool);j=len(r)-1
  for i in range(len(r)):
   (a,b_),(c_,d)=r[i][:2],r[j][:2]
   with np.errstate(all='ignore'):c^=((b_>y)!=(d>y))&(x<(c_-a)*(y-b_)/(d-b_)+a)
   j=i
  return c
 def dist(x,y,r):
  v=np.full(len(x),1e9)
  for i in range(len(r)):
   a,b_=np.array(r[i][:2]),np.array(r[(i+1)%len(r)][:2]);e=b_-a;L=max(e@e,1e-9);t=np.clip(((x-a[0])*e[0]+(y-a[1])*e[1])/L,0,1);v=np.minimum(v,np.hypot(x-a[0]-t*e[0],y-a[1]-t*e[1]))
  return v
 o=~pip(x,y,cur['outer']);i=pip(x,y,cur['inner'])&~o;do=dist(x[o],y[o],cur['outer']) if o.any() else np.zeros(1);di=dist(x[i],y[i],cur['inner']) if i.any() else np.zeros(1)
 
 if name=='1F':di=np.zeros(1) # 1층은 중정이 없음
 return V,int((do>LIM).sum()),float(do.max()),int((di>LIM).sum()),float(di.max())
def show(fl):
 bad=0;print('| 층 | 잰 세모 | 바깥 유리·벽 밖 | 가장 멀리 | 중정 유리 밖 | 가장 멀리 | 바깥 끝 바닥 틈(3 cm 넘음/잰 곳) | 중정 끝 바닥 틈 | 판정 |\n|---|---|---|---|---|---|---|---|---|')
 for k in fl:
  f=S/f'fit_{k}.json'
  if not f.exists():print(f'| {k} | 안 잼 |');continue
  j=json.loads(f.read_text());a,b=j['바깥'],j['중정쪽'];g=j['틈'];ok=a[0]==0 and b[0]==0;bad+=not ok;q=lambda n:f"{g[n]['3cm넘게뜸']}/{g[n]['바닥있음']} (최대 {g[n]['최대']})"
  print(f"| {k} | {j['세모']} | {a[0]} | {a[1]:.2f} m | {b[0]} | {b[1]:.2f} m | {q('outer')} | {q('inner')} | {'합격' if ok else '불합격'} |")
  if not ok or '-v' in sys.argv:
   for n in('바깥것','중정것'):
    for nm,v in j[n][:5]:print(f'|  | {n[:2]} | {nm} {v[0]}개, {v[1]} m, 자리 x{v[2]} y{v[3]} 높이{v[4]} |')
 if True:
  cur=D.curve();print('\n밖에서 보이는 실내 모형(packs/inside-*)\n| 묶음 | 꼭짓점 | 바깥 유리 밖 | 최대 | 중정 유리 밖 | 최대 |\n|---|---|---|---|---|---|')
  for n in('1F','7F','11F','14F','15F','16F','17F'):
   if (A/f'packs/inside-{n}-far.bin').exists():
    v=pack(n,cur);print(f'| {n} | {v[0]} | {v[1]} | {v[2]:.3f} m | {v[3]} | {v[4]:.3f} m |');bad+=v[1]>0 or v[3]>0
 print('불합격',bad);return bad
if __name__=='__main__':
 a=[x for x in sys.argv[1:] if not x.startswith('-')] or [f'{i}F' for i in range(1,18)]
 if '--show' not in sys.argv:measure(a)
 sys.exit(1 if show(a) else 0)
