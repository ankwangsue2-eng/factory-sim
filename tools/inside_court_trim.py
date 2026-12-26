"""밖에서 보이는 실내 모형(packs/inside-<층>.bin·-far.bin)에서 중정 유리 자리(곡선 안쪽 0.16 m)에 구워져 있는 옛 창살·턱을 뺌(12/27 중정 유리 통일).
  python3 tools/inside_court_trim.py [층…]        기본 14F 15F 17F. 다시 돌려도 같음. 뒤에 node tools/packs_stamp.cjs
중정 창살·테는 겉 모형(building.js COURT26_OPEN.glaze)만 그림. 새로 구울 때는 inside26.py 가 같은 규칙(near_court)으로 뺌."""
import sys,json,gzip,struct
from pathlib import Path
import numpy as np
A=Path(__file__).resolve().parent.parent/'lab/gpt/a26'
def ring():
 s=(A/'index.html').read_text(encoding='utf8');i=s.index('window.JYP_DATA=')+16;return np.array([p[:2] for p in json.JSONDecoder().raw_decode(s[i:])[0]['inner']],'f8')
def near_court(P,lim=.16):
 """P = 세모 꼭짓점 (n,3,3) [x, y, 바닥에서 높이]. 세 점이 다 중정 곡선 lim 안에 있고 창살·턱·테인 것"""
 q=P.reshape(-1,3)[:,:2];d=np.full(len(q),9.);R=ring()
 for a,b in zip(R,np.roll(R,-1,0)):
  e=b-a;l=e@e
  if l<1e-9:continue
  t=np.clip(((q-a)@e)/l,0,1);d=np.minimum(d,np.hypot(*(q-a-t[:,None]*e).T))
 z=P[...,2];lo,hi=z.min(1),z.max(1)
 return (d.reshape(-1,3).max(1)<lim)&(hi>.02)&((hi-lo>1.2)|(hi<.32)|(lo>2.9)) # 세로살·아래 턱·위 테만. 유리 앞 벤치·화분은 둠
def trim(k,suf):
 f=A/f'packs/inside-{k}{suf}.bin';b=gzip.decompress(f.read_bytes());m,V,F,s,n=struct.unpack('<IIIfI',b[:20]);al=lambda v:v+3&~3
 c=32+al(V*6);i=c+al(V*3);w=2 if V<65536 else 4;J=json.loads(b[-n:]);p=np.frombuffer(b,'<i2',V*3,32).reshape(-1,3)*s;ix=np.frombuffer(b,f'<u{w}',F*3,i).reshape(-1,3)
 o=al(i+F*3*w);P=np.stack([p[:,0],-p[:,2],p[:,1]],1)[ix];cut=near_court(P);keep=~cut;tail=o;mk=b''
 if J.get('side'):mk=np.frombuffer(b,'u1',F,o)[keep].tobytes();mk+=b'\0'*(-len(mk)%4);tail=al(o+F)
 raw=ix[keep].tobytes();raw+=b'\0'*(-len(raw)%4);out=struct.pack('<IIIf',m,V,int(keep.sum()),s)+b[16:i]+raw+mk+b[tail:]
 col=np.frombuffer(b,'u1',V*3,c).reshape(-1,3)[ix[cut]].reshape(-1,3)
 print(k+suf,'세모',F,'→',int(keep.sum()),'· 뺀 것 높이',np.round([P[cut][...,2].min(),P[cut][...,2].max()],2).tolist() if cut.any() else '-','색',np.unique(col//32*32,axis=0,return_counts=True)[0][:6].tolist() if len(col) else '-')
 if cut.any():f.write_bytes(gzip.compress(out,9,mtime=0))
if __name__=='__main__':
 for k in sys.argv[1:] or ['14F','15F','17F']:
  for s in('','-far'):trim(k,s)
