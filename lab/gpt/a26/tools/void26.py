"""12층 통 공간(미디어아트관·큰 전시실) 아래로 보이는 11층 속 굽기 → packs/inside-11F-open.bin · .webp
쓰기: 깃허브에서 python3 tools/void26_dump.py <폴더> → 여기서 python3 tools/void26.py <폴더>/11F   (11층 통 공간 안이 바뀌면 다시)
밖에서 보는 실내 모형(inside-11F)은 유리 너머로 보이는 것만 남기고 빛을 새로 구워서, 위에서 보면 바닥이 하얗고 북쪽 문·흰 벽이 없었음(광수 12/27 '그냥 하얗고')."""
import sys,json,struct,gzip,math,numpy as np
from pathlib import Path
from PIL import Image
import inside26 as B
from void26_dump import VOID
D_=Path(sys.argv[1]);A=Path(__file__).resolve().parent.parent;info=json.loads((D_/'info.json').read_text());inf=info['info']
P=np.fromfile(D_/'pos.bin','f4').reshape(-1,3,3).astype('f8');M=np.fromfile(D_/'mi.bin','u2');ci=np.fromfile(D_/'ci.bin','u4');n=len(P)
bad=np.array([bool(B.SKIP.search(a['name']) or B.SKIP.search(a['path'])) or a['op']<.6 or '바닥·빛 지도' in a['name'] or (a['name'].startswith('미디어아트관 ') and '43' in a['name']) for a in inf])[M]
c=P.mean(1);inn=np.zeros(n,bool);E=.3;lo=P.min(1);hi=P.max(1)
for v in VOID:inn|=(hi[:,0]>v[0]-E)&(lo[:,0]<v[2]+E)&(hi[:,1]>v[1]-E)&(lo[:,1]<v[3]+E)
# 안 계단(디딤·계단판·난간·밑 창고 벽)과 미디어아트관 영상(장부 43)은 12층 장면이 진짜로 그림(index.html STAIR42 와 같은 자리) → 여기서는 뺌. 벽 면(x 한 값)은 남김
STAIR=[[8.02,53,9.6,60.52],[65.86,51.36,69.14,55.92]]
def stair(P,C): # C = 세모마다 평균 색(0~255)
    lo=P.min(1);hi=P.max(1);o=np.zeros(len(P),bool);ar=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)/2
    # 서쪽 벽(계단 바로 뒤, x 8.04~8.08)은 남김: x 가 한 값인 면 가운데 놋쇠·밤색 난간이 아닌 것과 큰 면
    wall=(hi[:,0]<8.1)&(hi[:,0]-lo[:,0]<.004)&(((np.ptp(C,1)<45)&(C.mean(1)>100))|(ar>.05))
    for v in STAIR:o|=(lo[:,0]>v[0])&(hi[:,0]<v[2])&(lo[:,1]>v[1])&(hi[:,1]<v[3])&(hi[:,2]>.05)
    o&=~wall
    # 정면 스크린 테두리·빛줄(남쪽 벽 앞, 장부 47)도 12층 장면이 진짜로 그림
    return o|(lo[:,0]>8.1)&(hi[:,0]<16.9)&(lo[:,1]>49.085)&(hi[:,1]<49.21)&(lo[:,2]>.2)&(hi[:,2]<3.75)
use=np.nonzero(inn&~bad&(hi[:,2]>.03)&(lo[:,2]<4.1))[0]
# 고운 마감(finish)은 민 벽(R11 solid) 앞 0.6 mm 에 붙어 있어 1/300 m 로 적으면 한 면이 됨 → 앞으로 8 mm. 문짝 같은 '여럿 찍은 물건'은 뒤집혀 놓인 것이 많아 양쪽 면을 다 담음(안 그러면 문 자리가 비어 뒤 벽이 보였음)
nrm=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);nrm/=np.maximum(np.linalg.norm(nrm,axis=1),1e-9)[:,None];fin=np.array([a['name'].endswith('finish') for a in inf])[M];P[fin]+=nrm[fin][:,None]*.008;twin=np.array(['instances' in a['name'] for a in inf])
G=6;out=[];cols=[];two=[]
lin=lambda a:np.where(a/255.<=.04045,a/255./12.92,((a/255.+.055)/1.055)**2.4)
cells={}
def clip(poly,ax,s,lim): # poly = [x,y,z,r,g,b]
    o=[]
    for i in range(len(poly)):
        a=poly[i];b=poly[(i+1)%len(poly)];fa=s*(a[ax]-lim);fb=s*(b[ax]-lim)
        if fa>=0:o.append(a)
        if (fa>=0)!=(fb>=0):t=fa/(fa-fb);o.append(a+(b-a)*t)
    return o
for i in use:
    m=M[i];a=inf[m]
    if m not in cells:
        f=D_/f'cell_{m}.bin';cells[m]=np.fromfile(f,'u1').reshape(-1,a.get('cols',128)*8,4) if f.exists() else None
    im=cells[m]
    if im is None:continue
    k=a.get('cols',128);x0=ci[i]%k*8;y0=ci[i]//k*8;t=im[y0:y0+8,x0:x0+8].astype('f8');xx,yy=np.meshgrid(range(8),range(8));ins=(xx+yy<7);op=ins&(t[...,3]>127)
    if op.sum()<4:continue
    mean=t[op][:,:3].mean(0);var=np.ptp(t[op][:,:3],0).max();ar=np.linalg.norm(np.cross(P[i,1]-P[i,0],P[i,2]-P[i,0]))/2
    g=G if (var>26 and ar>.01) else 3 if (var>10 and ar>1.) else 1
    pt=lambda p,q:P[i,0]+(P[i,1]-P[i,0])*p/g+(P[i,2]-P[i,0])*q/g
    def co(p,q):
        x=min(int(p/g*6+.3),6);y=min(int(q/g*6+.3),6-x);v=t[y,x];return lin(v[:3] if v[3]>127 else mean)
    T=[((p,q),(p+1,q),(p,q+1)) for p in range(g) for q in range(g-p)]+[((p+1,q),(p+1,q+1),(p,q+1)) for p in range(g) for q in range(g-1-p)]
    for tr in T:
        if g==G and t[min(int(sum(q for _,q in tr)/3/g*6+.3),6),min(int(sum(p for p,_ in tr)/3/g*6+.3),6),3]<128:continue
        pg=[np.concatenate([pt(p,q),co(p,q)]) for p,q in tr]
        for v in VOID:
            r=pg
            for ax,s,l in((0,1,v[0]-E),(0,-1,v[2]+E),(1,1,v[1]-E),(1,-1,v[3]+E),(2,-1,4.12)):
                r=clip(r,ax,s,l)
                if len(r)<3:break
            else:
                for j in range(1,len(r)-1):out.append([r[0],r[j],r[j+1]]);two.append(twin[m])
Q=np.array(out);to8=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)*255;_k=~stair(Q[...,:3],to8(Q[...,3:]).mean(1));Q=Q[_k];two=np.array(two)[_k].tolist();print('세모',n,'→ 고른',len(use),'→ 자른',len(Q))
seen,_=B.visible(Q[...,:3].astype('f4'),np.zeros((0,3,3),'f4'),np.arange(16)*math.pi/8,px=.04,pitches=(.6,.85,1.05,1.25,1.5));Q=np.concatenate([Q[seen>=2],Q[(seen>=2)&np.array(two)][:,::-1]]);print('위에서 보이는 것',len(Q))
key=np.concatenate([np.round(Q[...,:3].reshape(-1,3)*300),np.round(np.sqrt(np.clip(Q[...,3:].reshape(-1,3),0,1))*255)],1).astype(int)
U,ix=np.unique(key,axis=0,return_inverse=True);ix=ix.reshape(-1,3);ix=ix[(ix[:,0]!=ix[:,1])&(ix[:,1]!=ix[:,2])&(ix[:,0]!=ix[:,2])]
# 자리: x, 높이, -y (층 모형과 같은 축)
p=np.stack([U[:,0],U[:,2],-U[:,1]],1).astype('<i2');b=struct.pack('<III',0x36324e4f,len(U),len(ix))+p.tobytes();b+=b'\0'*(-len(b)%4);b+=U[:,3:].astype('u1').tobytes();b+=b'\0'*(-len(b)%4);b+=ix.astype('<u4').tobytes()
(A/'packs/inside-11F-open.bin').write_bytes(gzip.compress(b,9))
fl=Image.open(D_/'floor.png').convert('RGB');W=sum(round((v[2]-v[0])*30) for v in VOID);H=max(round((v[3]-v[1])*30) for v in VOID);S=Image.new('RGB',(W,H));x=0;R=[]
for v in VOID:
    w,h=round((v[2]-v[0])*30),round((v[3]-v[1])*30);X=round((v[0]-6)*30);Y=round((62-v[3])*30);S.paste(fl.crop((X,Y,X+w,Y+h)),(x,0));R.append([v,[x/W,1-h/H,(x+w)/W,1]]);x+=w
S.save(A/'packs/inside-11F-open.webp',quality=90);print('점',len(U),'세모',len(ix),'파일',len(gzip.compress(b,9))//1024,'KB','그림',S.size,json.dumps(R))
