"""밖에서 보이는 실내 모형(packs/inside-<층>.bin·-far.bin)에서 중정 유리 자리(곡선 안쪽 0.16 m)에 구워져 있는 옛 창살·턱을 뺌(12/27 중정 유리 통일).
  python3 tools/inside_court_trim.py [층…]        기본 8~10·14~17층. 다시 돌려도 같음. 뒤에 node tools/packs_stamp.cjs
중정 창살·테는 겉 모형(building.js COURT26_OPEN.glaze)만 그림. 새로 구울 때는 inside26.py 가 같은 규칙(near_court)으로 뺌."""
import sys,json,gzip,struct
from pathlib import Path
import numpy as np
A=Path(__file__).resolve().parent.parent/'lab/gpt/a26'
def curve():
 s=(A/'index.html').read_text(encoding='utf8');i=s.index('window.JYP_DATA=')+16;return json.JSONDecoder().raw_decode(s[i:])[0]
SIDE={14:(48.939,49.042),15:(53.694,54.5)} # building.js COURT26_OPEN 과 같은 시작 자리
def near_court(P,k,lim=.16,part=True):
 """P = 세모 꼭짓점 (n,3,3) [x, y, 바닥에서 높이], k = 층. 유리가 있는 중정 곡선 lim 안에 세 점이 다 있는 것(part: 그중 창살·턱·테 모양만)"""
 f=int(k[:-1]);D=curve();R=np.array(D['inner'],'f8');lo=D['levels'][f-1]+D['rim'];q=P.reshape(-1,3)[:,:2];d=np.full(len(q),9.);ok=np.zeros(len(q),bool)
 for a,b in zip(R,np.roll(R,-1,0)):
  e=(b-a)[:2];l=e@e
  if l<1e-9:continue
  t=np.clip(((q-a[:2])@e)/l,0,1);g=np.hypot(*(q-a[:2]-t[:,None]*e).T);h=a[2]+(b[2]-a[2])*t;x=a[0]+t*e[0];y=a[1]+t*e[1];n=g<d
  o=y>np.where(x<40,*SIDE[f])-.2 if f in SIDE else (h>70 if f==17 else h-lo>1.2)
  if f<14:o=o&~((y>50)&(np.abs(x-40)<7.4))
  d[n]=g[n];ok[n]=o[n]
 z=P[...,2];lo,hi=z.min(1),z.max(1);r=(d.reshape(-1,3).max(1)<lim)&ok.reshape(-1,3).all(1)
 return r&(hi>.02)&((hi-lo>1.2)|(hi<.32)|(lo>2.9)) if part else r # 유리 앞 벤치·화분은 둠
class Bin:
 def __init__(o,k,suf):
  o.k,o.f=k,A/f'packs/inside-{k}{suf}.bin';b=gzip.decompress(o.f.read_bytes());o.m,V,F,o.s,n=struct.unpack('<IIIfI',b[:20]);al=lambda v:v+3&~3;c=32+al(V*6);i=c+al(V*3);w=2 if V<65536 else 4
  o.J=json.loads(b[-n:]);o.p=np.frombuffer(b,'<i2',V*3,32).reshape(-1,3);o.c=np.frombuffer(b,'u1',V*3,c).reshape(-1,3);o.i=np.frombuffer(b,f'<u{w}',F*3,i).reshape(-1,3).astype('u4');e=al(i+F*3*w)
  o.side=np.frombuffer(b,'u1',F,e) if o.J.get('side') else None;o.rest=b[al(e+F) if o.side is not None else e:-n]
 @property
 def P(o):p=o.p*o.s;return np.stack([p[:,0],-p[:,2],p[:,1]],1)[o.i]
 def keep(o,k):
  o.i=o.i[k]
  if o.side is not None:o.side=o.side[k]
 def save(o):
  pad=lambda x:x+b'\0'*(-len(x)%4);js=json.dumps(o.J).encode();V=len(o.p)
  b=struct.pack('<IIIfIIII',o.m,V,len(o.i),o.s,len(js),0,0,0)+pad(o.p.astype('<i2').tobytes())+pad(o.c.tobytes())+pad(o.i.astype('<u2' if V<65536 else '<u4').tobytes())+(pad(o.side.tobytes()) if o.side is not None else b'')+o.rest+js
  o.f.write_bytes(gzip.compress(b,9,mtime=0))
def trim(k,suf):
 b=Bin(k,suf);q=near_court(b.P,k);n=len(q)
 if q.any():b.keep(~q);b.save()
 print(k+suf,'세모',n,'→',n-int(q.sum()))
def strip(k):
 """멀리 모형의 유리 앞 화분 띠가 톱니로 뭉개져 있던 것 → 가까이 모형의 같은 자리(유리에서 1 m, 높이 1.3 m 밑)로 바꿈"""
 a,b=Bin(k,''),Bin(k,'-far')
 if b.J.get('strip'):return
 pick=lambda o:near_court(o.P,k,1.,False)&(o.P[...,2].max(1)<1.3)
 q,r=pick(b),pick(a);b.keep(~q);u,x=np.unique(a.i[r],return_inverse=True);n=len(b.p)
 b.p=np.concatenate([b.p,a.p[u]]);b.c=np.concatenate([b.c,a.c[u]]);b.i=np.concatenate([b.i,x.reshape(-1,3).astype('u4')+n])
 if b.side is not None:b.side=np.concatenate([b.side,a.side[r]])
 b.J['strip']=1;b.save();print(k,'멀리 화분 띠',int(q.sum()),'→',int(r.sum()),'세모, 모두',len(b.i))
if __name__=='__main__':
 for k in sys.argv[1:] or ['8F','9F','10F','14F','15F','16F','17F']:
  for s in('','-far'):trim(k,s)
  if k=='14F':strip(k)
