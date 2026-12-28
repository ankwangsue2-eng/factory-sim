"""밖에서 유리로 보이는 실내 모형 굽기 (2026-12-25). 층 모형이 바뀌면 이 명령 하나로 다시 만든다.
쓰기:  python3 tools/inside26.py                  → 전부(4F 7F 8F 9F 10F 11F 14F 15F 16F 17F 1층로비) 뽑고 구움
      python3 tools/inside26.py 7F 1F            → 그 층만
      python3 tools/inside26.py --bake 7F        → 이미 뽑아 둔 것으로 굽기만
      CUE='bash /tmp/mg/cue.sh wt_G /tmp/gl' …   → 브라우저를 줄 서서 씀
하는 일: ① 층 보기를 열어 지금 모형의 모든 세모와 '층 보기에 보이는 진짜 색', 바닥 그림을 뽑음(inside26_dump.py)
        ② 유리 밖(내려보는 각 16° 위)에서 한 번이라도 보이는 세모만 남김 ③ 천장 조명·창 하늘빛·구석 어두움을 색에 구움
        ④ packs/inside-<이름>.bin(가까이) · -far.bin(멀리, 큰 것만) · .webp(바닥) 저장, index.html 의 번호(PACK26)도 내용대로 바꿈
필요: numpy numba pillow playwright. 무거우니 nice 로 돌림."""
import sys,os,re,json,math,struct,time,hashlib,gzip
from pathlib import Path
import numpy as np, numba as nb
from PIL import Image,ImageFilter
os.nice(10);sys.path.insert(0,str(Path(__file__).resolve().parent));import inside26_dump as D
A=Path(__file__).resolve().parent.parent;W=D.OUT
SKIP=re.compile(r'노을 언덕|바깥벽 채움|단면 유리|S-OUT|손님|사람|actor|Lid|supper|food|음식|유리|· AO$|[gG]lass(?!ware)')
CELL=8;COLS=128;G=4;BARY=[(a,b) for a in range(G+1) for b in range(G+1-a)];BI={b:i for i,b in enumerate(BARY)}
SOUTH=np.linspace(-1.35,1.35,15);ROUND=np.arange(24)*2*math.pi/24
# 이름: 층, 뽑기 상자, 볼 방향, 천장 높이, 멀리용 세모 수, 큰 면 나누는 길이(m), 그림 있는 면 나누는 길이
CFG={'7F':dict(z=3.62,far=8000,edge=2.8,fine=1.3,least=9),'11F':dict(z=3.62,far=4000,edge=2.6,fine=1.2,least=8),'16F':dict(z=3.62,far=4000,edge=2.6,fine=1.2,least=9),'17F':dict(z=3.6,far=4215,edge=2.6,fine=1.2,least=7),
 '14F':dict(z=3.2,far=3500,edge=2.6,fine=1.2,least=8),'15F':dict(z=3.2,far=2950,edge=2.6,fine=1.2,least=4),'1F':dict(z=3.4,far=2500,edge=2.6,fine=1.2,az=SOUTH)}
for f in D.COURT:CFG[f]=dict(z=3.6,far=2650,edge=2.6,fine=1.2,least=11) # 중정 쪽만 뚫린 층(12/25)
CFG['4F']=dict(z=3.6,far=700,edge=2.6,fine=1.2,least=6) # 마당 문 두 곳으로 보이는 만큼
for f in(4,5,6,7):CFG[f'cafe{f}']=dict(z=3.58,far=1100,edge=1.8,fine=.5,az=SOUTH)
lin=lambda a:np.where(a/255.<=.04045,a/255./12.92,((a/255.+.055)/1.055)**2.4).astype('f4')
enc=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-9,1)**(1/2.4)-.055)
@nb.njit(cache=True)
def raster(u,v,z,ids,buf,idb):
    H,Wd=buf.shape
    for t in range(len(ids)):
        x0,x1,x2=u[t];y0,y1,y2=v[t];a=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(a)<1e-9:continue
        lx=max(0,int(np.ceil(min(x0,x1,x2)-.5)));hx=min(Wd-1,int(np.floor(max(x0,x1,x2)-.5)))
        ly=max(0,int(np.ceil(min(y0,y1,y2)-.5)));hy=min(H-1,int(np.floor(max(y0,y1,y2)-.5)))
        for j in range(ly,hy+1):
            for i in range(lx,hx+1):
                w1=((i+.5-x0)*(y2-y0)-(x2-x0)*(j+.5-y0))/a;w2=((x1-x0)*(j+.5-y0)-(i+.5-x0)*(y1-y0))/a
                if w1<-1e-6 or w2<-1e-6 or w1+w2>1+1e-6:continue
                d=z[t,0]*(1-w1-w2)+z[t,1]*w1+z[t,2]*w2
                if d<buf[j,i]:buf[j,i]=d;idb[j,i]=ids[t]
def visible(P,occ,az,px=.05,pitches=(.085,.17,.275,.45,.75)):
    """→ 보인 화소 수, 방향 표(45도씩 8칸, 칸마다 ±30도에서 한 번이라도 보이면 1비트)"""
    n=len(P);seen=np.zeros(n,'i8');msk=np.zeros(n,'u1');Q=np.concatenate([P,occ]);ids=np.arange(len(Q)).astype('i4');ids[n:]=-2
    x,y,h=Q[...,0]-40,Q[...,1]-33,Q[...,2]
    for p in pitches:
        for a in az:
            u=x*math.cos(a)+y*math.sin(a);f=-x*math.sin(a)+y*math.cos(a);v=h*math.cos(p)+f*math.sin(p);z=f*math.cos(p)-h*math.sin(p)
            u=(u/px).astype('f4');v=(v/px).astype('f4');u-=u.min();v-=v.min();b=np.full((int(v.max())+2,int(u.max())+2),1e9,'f4');idb=np.full(b.shape,-1,'i4')
            raster(u,v,z.astype('f4'),ids,b,idb);k_=np.bincount(idb[idb>=0],minlength=n)[:n];seen+=k_
            for q in range(8):
                if abs((a-q*math.pi/4+math.pi)%(2*math.pi)-math.pi)<math.pi/6+.01:msk[k_>0]|=1<<q
    return seen,msk
@nb.njit(cache=True)
def voxel(P,g,o,s):
    nx,ny,nz=g.shape
    for t in range(len(P)):
        a,b,c=P[t,0],P[t,1],P[t,2];e=max(np.sqrt(((b-a)**2).sum()),np.sqrt(((c-a)**2).sum()),np.sqrt(((c-b)**2).sum()));n=int(e/(s*.6))+1
        for i in range(n+1):
            for j in range(n+1-i):
                q=a+(b-a)*(i/n)+(c-a)*(j/n);x=int((q[0]-o[0])/s);y=int((q[1]-o[1])/s);z=int((q[2]-o[2])/s)
                if 0<=x<nx and 0<=y<ny and 0<=z<nz:g[x,y,z]=1
@nb.njit(cache=True)
def shoot(Q,N,g,o,s,inside,zc,R):
    """점마다 반구로 빛살: 천장에 닿으면 조명 1, 유리 밖이면 하늘빛 .9, 물건에 닿으면 되비침 .5"""
    nx,ny,nz=g.shape;out=np.zeros(len(Q),'f4')
    for i in range(len(Q)):
        n=N[i];t=np.array([0.,1.,0.]) if abs(n[0])>.7 else np.array([1.,0.,0.]);a=np.cross(n,t);a/=np.sqrt((a**2).sum());b=np.cross(n,a);S=0.
        for r in R:
            d=a*r[0]+b*r[1]+n*r[2];q=Q[i]+n*(s*1.3);k=0;res=.45
            while k<int(9./s):
                q=q+d*s;k+=1
                if q[2]>=zc:res=1.;break
                if q[2]<=.0:res=.57;break
                x=int((q[0]-o[0])/s);y=int((q[1]-o[1])/s);z=int((q[2]-o[2])/s)
                if not(0<=x<nx and 0<=y<ny) or not inside[x,y]:res=.9;break
                if z<nz and k>1 and g[x,y,z]:res=.5;break
            S+=res
        out[i]=S/len(R)
    return out
def hemi(n):
    i=np.arange(n);u=(i+.5)/n;ph=i*2.399963;return np.stack([np.sqrt(u)*np.cos(ph),np.sqrt(u)*np.sin(ph),np.sqrt(1-u)],1)
def pip(x,y,r):
    c=np.zeros(x.shape,bool);j=len(r)-1
    for i in range(len(r)):
        a,b=r[i],r[j]
        with np.errstate(all='ignore'):c^=((a[1]>y)!=(b[1]>y))&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])
        j=i
    return c
def infl(x,y,polys):
    r=np.zeros(x.shape,bool)
    for p in polys:
        q=pip(x,y,p[0])
        for h in p[1:]:q&=~pip(x,y,h)
        r|=q
    return r
def survey(k):
    s=(A/'packs/building.js').read_text(encoding='utf8');i=s.index('const survey26=')+15;return [f for f in json.JSONDecoder().raw_decode(s[i:])[0] if f'{f[0]}F'==k][0]
def outline(k,info):
    if k in('14F','15F'):return [[survey(k)[1]]]
    if k in D.COURT:return [[q] for q in D.court(k)]
    if k=='4F':return [[q] for q in D.yard4()]
    if k=='1F':return [[[[35.1,-11.59],[36.321,-11.75],[38.162,-11.89],[39.036,-11.9],[41.318,-11.9],[42.778,-11.83],[44.615,-11.64],[44.9,-11.597],[44.9,-7.95],[56.358,-7.95],[58.462,-6.827],[60.018,-5.849],[61.0,-5.147],[61,15.9],[19,15.9],[19.0,-5.147],[19.242,-5.329],[20.774,-6.35],[22.343,-7.298],[23.615,-7.95],[35.1,-7.95]]]]  # 외벽 곡선 안쪽 6 cm까지만(네모 모서리가 정문 양옆 벽 밑으로 나와 검은 세모로 보였음, 12/27)
    if k.startswith('cafe'):
        f=int(k[4]);y={4:51.98,5:51.98,6:51.98,7:51.98}[f]
        P=info.get('cafe') or [[22.55,y],[57.45,y],[57.45,61.6],[55,62],[25,62],[22.55,61.6]];return [[P]]
    P=[[list(map(list,r)) for r in p] for p in D.plans()[k][2]]
    if k=='17F':b=[list(q) for q in info['bay']];b[0][1]=b[-1][1]=62.7;P.append([b])
    return P
def sheet(z,polys):
    out=[];xs=np.arange(-1,81,.5);ys=np.arange(-13,79,.5);X,Y=np.meshgrid(xs+.25,ys+.25,indexing='ij');I=infl(X,Y,polys)
    for y in range(len(ys)):
        run=None
        for x in range(len(xs)+1):
            v=x<len(xs) and I[x,y]
            if v and run is None:run=x
            if not v and run is not None:a,b,c,d=xs[run],xs[x-1]+.5,ys[y],ys[y]+.5;out+=[[[a,c,z],[b,c,z],[b,d,z]],[[a,c,z],[b,d,z],[a,d,z]]];run=None
    return np.array(out,'f4')
quadv=lambda x0,x1,y,z0,z1:[[[x0,y,z0],[x1,y,z0],[x1,y,z1]],[[x0,y,z0],[x1,y,z1],[x0,y,z1]]]
def join(n,a,b):
    """a[i]–b[i] 를 이은 묶음 번호"""
    g=np.arange(n)
    while len(a):
        x=np.minimum(g[a],g[b]);h=g.copy();np.minimum.at(h,g[a],x);np.minimum.at(h,g[b],x);np.minimum.at(h,a,x);np.minimum.at(h,b,x)
        while True:
            q=h[h]
            if (q==h).all():break
            h=q
        if (h==g).all():break
        g=h
    return np.unique(g,return_inverse=True)[1].ravel()
def edges(P):
    """세모 모서리 번호(세모×3): 자리(1 mm)가 같은 모서리는 같은 번호"""
    if not len(P):return np.zeros((0,3),int)
    v=np.unique(np.round(P.reshape(-1,3)*1000).astype('i8')@np.array([1,2000003,4000012000009]),return_inverse=True)[1].reshape(-1,3);w=np.roll(v,-1,1)
    return np.unique(np.minimum(v,w).astype('i8')*(v.max()+1)+np.maximum(v,w),return_inverse=True)[1].reshape(-1,3)
def pairs(P,N,M,dot=.9995):
    """모서리를 같이 쓰고 거의 한 면에 있는 세모 쌍(같은 물건끼리), 그 모서리 길이"""
    e=edges(P).ravel();t=np.repeat(np.arange(len(P)),3);ln=np.linalg.norm(np.roll(P,-1,1)-P,axis=2).ravel();o=np.argsort(e,kind='stable');e,t,ln=e[o],t[o],ln[o];A=[];B=[];L=[]
    for k in(1,2,3):
        m=(e[k:]==e[:-k]);A.append(t[:-k][m]);B.append(t[k:][m]);L.append(ln[k:][m])
    a,b,l=map(np.concatenate,(A,B,L));m=(a!=b)&(M[a]==M[b])&(np.abs((N[a]*N[b]).sum(1))>dot);return a[m],b[m],l[m]
def mates(P,N,M):
    """네모를 이루는 짝 세모(가장 긴 변을 같이 쓰는 것), 없으면 자기"""
    a,b,l=pairs(P,N,M);mx=np.linalg.norm(np.roll(P,-1,1)-P,axis=2).max(1);ce=P.mean(1);m=(l>mx[a]*.98)&(l>mx[b]*.98)&(np.linalg.norm(ce[a]-ce[b],axis=1)>.005)&((N[a]*N[b]).sum(1)>0) # 똑같이 겹친 세모·등을 맞댄 뒷면은 짝이 아님
    w=np.arange(len(P));a,b=np.concatenate([a[m],b[m]]),np.concatenate([b[m],a[m]]);o=np.argsort(-b,kind='stable');w[a[o]]=b[o];return w
def planes(P,N,ar,M):
    """한 벽·한 판을 이루는 세모 묶음(물건이 달라도 같은 면에 맞닿으면 하나, 굽은 벽은 이어서 하나)"""
    a,b,_=pairs(P,N,M);c,d,_=pairs(P,N,np.zeros(len(P),int),.97);m=(np.abs(N[c,2])<.1)&(np.abs(N[d,2])<.1)&(ar[c]>.12)&(ar[d]>.12);A=[a,c[m]];B=[b,d[m]]
    k=np.nonzero(ar>.02)[0];n=N[k]*np.sign(N[k][np.arange(len(k)),np.abs(N[k]).argmax(1)])[:,None];of=(n*P[k,0]).sum(1);kk=np.concatenate([np.round(n*40),np.round(of/.006)[:,None]],1).astype(int);_,g=np.unique(kk,axis=0,return_inverse=True);g=g.ravel();o=np.argsort(g,kind='stable');lo=P[k].min(1)-.012;hi=P[k].max(1)+.012
    for v in np.split(o,np.nonzero(np.diff(g[o]))[0]+1):
        for i in range(len(v)-1):
            h=v[i+1:][((lo[v[i+1:]]<hi[v[i]])&(hi[v[i+1:]]>lo[v[i]])).all(1)]
            if len(h):A.append(np.full(len(h),k[v[i]]));B.append(k[h])
    return join(len(P),np.concatenate(A),np.concatenate(B))
def flat(X,Y,w,g,n):
    """묶음마다 Y 를 자리 X 의 곧은 기울기로 맞춤 → (가운데, 계수 n×4×채널). 곧은 기울기라 세모를 어떻게 나눠도 대각선이 안 비침"""
    W_=np.maximum(np.bincount(g,w,n),1e-9);c=np.stack([np.bincount(g,w*X[:,j],n)/W_ for j in range(3)],1);x=np.concatenate([np.ones((len(X),1)),X-c[g]],1);A_=np.zeros((n,4,4));R_=np.zeros((n,4,Y.shape[1]))
    for i in range(4):
        for j in range(4):A_[:,i,j]=np.bincount(g,w*x[:,i]*x[:,j],n)/W_
        for j in range(Y.shape[1]):R_[:,i,j]=np.bincount(g,w*x[:,i]*Y[:,j],n)/W_
    A_[:,[1,2,3],[1,2,3]]+=.05;return c,np.linalg.solve(A_,R_) # .05 = 좁은 판이 가파르게 기울지 않게
at_=lambda F_,g,X:(F_[1][g]*np.concatenate([np.ones((len(X),1)),X-F_[0][g]],1)[:,:,None]).sum(1)
def holed(k,polys):
    """바닥·천장 판: 에스컬레이터 구멍을 뚫음"""
    if k not in D.COURT:return polys
    return [p+[[[x0,y0],[x1,y0],[x1,y1],[x0,y1]] for x0,y0,x1,y1 in D.WELLS if pip(np.array([(x0+x1)/2]),np.array([(y0+y1)/2]),p[0])[0]] for p in polys]
def closed(k):
    """중정으로 안 뚫린 가장자리(바깥 돌벽·지붕·아치 쪽)의 선분들"""
    I=np.array([q[:2] for q in D.curve()['inner']],'f8');out=[];rs=[np.array(q,'f8') for q in(D.court(k) if k in D.COURT else D.yard4())]
    def far(m,r):
        b=9.
        for a_,b_ in zip(r,np.roll(r,-1,0)):
            e=b_-a_;t=min(1,max(0,((m-a_)@e)/max(e@e,1e-9)));b=min(b,np.hypot(*(m-a_-t*e)))
        return b
    for j,r in enumerate(rs):
        for a,b in zip(r,np.roll(r,-1,0)):
            n=max(1,int(np.hypot(*(b-a))/1.))
            for i in range(n): # 1 m 씩: 중정 곡선 위이거나 옆 판과 맞닿은 곳은 열림
                p,q=a+(b-a)*i/n,a+(b-a)*(i+1)/n;m=(p+q)/2
                if (far(m,I)>.35 or k=='4F' and abs(m[1]-17)>2.9) and not any(far(m,o)<.2 for h,o in enumerate(rs) if h!=j):out.append((p,q))
    return out
def part(P,N,ar,M,inf,light,say):
    """같은 자리에 겹친 두 면(벽 위 마감판·글자·붙인 그림)을 떼어 놓음 — 안 그러면 번갈아 비쳐 검은 격자·세모가 됨.
    방 쪽(빛 많은 쪽)에 있는 면, 차이가 없으면 덧붙인 것·작은 것을 9 mm 앞으로."""
    k=np.nonzero(ar>.004)[0];n=N[k].copy();n*=np.sign(n[np.arange(len(k)),np.abs(n).argmax(1)])[:,None];d=(n*P[k,0]).sum(1);B={}
    for i in range(len(k)):B.setdefault(tuple(np.round(n[i]*30).astype(int))+(int(np.floor(d[i]/.012)),),[]).append(i)
    pr=[]
    for key,v in B.items():
        w=np.array(v+B.get(key[:3]+(key[3]+1,),[]))
        if len(w)<2:continue
        u=[x for x in range(3) if x!=int(np.abs(n[w[0]]).argmax())];Q=P[k[w]][:,:,u];lo=Q.min(1);hi=Q.max(1);mw=M[k[w]];dw=d[w]
        for a in range(len(v)):
            for c in np.nonzero((np.abs(dw-dw[a])<.007)&((mw!=mw[a])|(np.abs(dw-dw[a])>.0007))&(np.minimum(hi,hi[a])-np.maximum(lo,lo[a])>.012).all(1)&((np.arange(len(w))>a)))[0]:
                hit=False
                for S,L in((Q[a],Q[c]),(Q[c],Q[a])):
                    e1,e2=L[1]-L[0],L[2]-L[0];D=e1[0]*e2[1]-e1[1]*e2[0]
                    if abs(D)<1e-9:continue
                    for q in((1/3,1/3),(.6,.2),(.2,.6),(.12,.12),(.45,.45),(.45,.08),(.08,.45)):
                        z=S[0]*(1-q[0]-q[1])+S[1]*q[0]+S[2]*q[1]-L[0];x=(z[0]*e2[1]-z[1]*e2[0])/D;y=(e1[0]*z[1]-e1[1]*z[0])/D
                        if x>.01 and y>.01 and x+y<.99:hit=True;break
                    if hit:break
                if hit:pr.append((w[a],w[c]))
    if not pr:return P
    pr=np.array(pr);us=np.unique(pr);ct=P[k[us]].mean(1);side=np.where(light(ct,n[us])>=light(ct,-n[us]),1.,-1.);sd=dict(zip(us,side))
    tot=np.bincount(M,weights=ar,minlength=len(inf));rank=lambda i:(0 if inf[M[k[i]]]['name'] in('','R11 solid') else 1 if not re.search(r'type|tex|decal|sign|간판|유도등|· pic|leaves|menu',inf[M[k[i]]]['name']) else 2,-ar[k[i]] if False else -tot[M[k[i]]])
    P=P.copy();a_,b_,_=pairs(P,N,M);q_=(N[a_]*N[b_]).sum(1)>0;cp=join(len(P),a_[q_],b_[q_]);lv=np.zeros(cp.max()+1,int);cs=np.zeros(len(lv));vo={} # 이어진 한 면은 같은 만큼(세모 하나만 나와 틈이 벌어지지 않게)
    for i in us:cs[cp[k[i]]]+=sd[i]*ar[k[i]]
    for a,c in pr: # 두 면의 앞뒤는 겹친 세모들의 넓이로 한 번만 정함(세모마다 다르면 서로 밀어 끝이 없음)
        x,y=cp[k[a]],cp[k[c]]
        if x==y:continue
        g_=(d[c]-d[a])*(1 if cs[x]+cs[y]>=0 else -1);f=(g_>0) if abs(g_)>.0007 else (rank(c)>rank(a));q_=min(ar[k[a]],ar[k[c]]);x,y,f=(x,y,f) if x<y else (y,x,not f);vo[x,y]=vo.get((x,y),0)+(q_ if f else -q_)
    for it in range(4): # 여러 겹이면 겹마다 한 칸씩
        for (x,y),f in vo.items():
            if f<0:x,y=y,x
            if lv[y]<=lv[x]:lv[y]=min(lv[x]+1,4)
            cs[y]=cs[y] if abs(cs[y])>abs(cs[x]) else np.copysign(cs[y],cs[x])
    nn=N*np.sign(N[np.arange(len(N)),np.abs(N).argmax(1)])[:,None];m=np.nonzero(lv[cp])[0];P[m]+=(nn[m]*(lv[cp[m]]*np.where(cs[cp[m]]>=0,1,-1)*.009)[:,None])[:,None]
    say('겹친 면',len(pr),'앞으로 뺀 것',len(m));return P
def ride(P,P0,N,ar,say):
    """앞으로 뺀 판 위에 붙은 작은 것(사물함 통풍구·손잡이, 0.004 m² 밑 — part 가 안 다룸)을 그 판 앞 5 mm 로 같이 옮김. 안 그러면 판 속에 묻힘(16층, 12/29)"""
    n=N*np.sign(N[np.arange(len(N)),np.abs(N).argmax(1)])[:,None];d0=(n*P0[:,0]).sum(1);d1=(n*P[:,0]).sum(1);sg=(N*n).sum(1);key=np.round(n*30).astype(int);B={}
    for i in np.nonzero(ar>.02)[0]:B.setdefault(tuple(key[i])+(int(np.floor(d0[i]/.02)),),[]).append(i)
    S={}
    for i in np.nonzero((ar<=.004)&(ar>1e-5))[0]:S.setdefault(tuple(key[i])+(int(np.floor(d0[i]/.02)),),[]).append(i)
    P=P.copy();k_=0;on=np.full(len(P),-1)
    for q,sm in S.items():
        L=np.array([i for e in(-1,0,1) for i in B.get(q[:3]+(q[3]+e,),[])],int)
        if not len(L):continue
        u=[x for x in range(3) if x!=int(np.abs(q[:3]).argmax())];A=P0[L][:,0][:,u];e1=P0[L][:,1][:,u]-A;e2=P0[L][:,2][:,u]-A;D=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0];ok=np.abs(D)>1e-9;L,A,e1,e2,D=L[ok],A[ok],e1[ok],e2[ok],D[ok]
        for i in sm:
            z=P0[i].mean(0)[u]-A;x=(z[:,0]*e2[:,1]-z[:,1]*e2[:,0])/D;y=(e1[:,0]*z[:,1]-e1[:,1]*z[:,0])/D;g=(d0[i]-d0[L])*sg[i];h=L[(x>-.001)&(y>-.001)&(x+y<1.001)&(g>-.0003)&(g<.012)&(sg[L]*sg[i]>0)]
            if len(h):
                on[i]=h[0];w=(d1[h]*sg[i]).max()+.005-d1[i]*sg[i]
                if w>0:P[i]+=N[i]*w;k_+=1
    say('판과 같이 옮긴 작은 것',k_);return P,on
def edge0(im,C):
    """칸의 첫 줄(왼쪽·위)이 점 가운데와 꼭 겹쳐 안 찍힌 것을 바로 옆 점으로 채움. 안 그러면 구멍 난 면으로 잘못 알고 벽을 세모로 잘라 냄(11층 서쪽 창 안 베이지 세모들, 12/29)"""
    for ax in(0,1):
        a=im if ax else im.transpose(1,0,2);p=a[:,0::C];q=a[:,1::C];m=(p[...,3]<128)&(q[...,3]>127);p[m]=q[m]
def box(z,b):
    z=np.pad(z.astype('f4'),b,mode='constant')
    for ax in(0,1):
        c=np.cumsum(np.insert(z,0,0,ax),ax);n=z.shape[ax];z=np.take(c,range(2*b+1,n+1),ax)-np.take(c,range(0,n-2*b),ax)
    return z/(2*b+1)**2
def turn(t,r):
    """세모 그림 칸을 돌려 가장 긴 변(네모의 대각선)이 빗변에 오게"""
    if r==0:return t
    C=t.shape[0];yy,xx=np.mgrid[0:C,0:C];m=C-2.;a=np.clip(xx/m,0,1);b=np.clip(yy/m,0,1);e=np.clip(a+b-1,0,None)/2;a=a-e;b=b-e;w=[1-a-b,a,b];o=[w[(i-r)%3] for i in range(3)]
    return t[np.clip(np.round(o[2]*m).astype(int),0,C-1),np.clip(np.round(o[1]*m).astype(int),0,C-1)]
def atlas(k,d,info,on,seen,say,mate,paint,plain,rot,ar):
    """그림 있는 면을 층마다 그림 한 장에 모음 → (세모마다 자리 번호 -1 없음, 세모 꼭짓점의 그림 자리, 그림)"""
    H={};F={}
    for q in info.get('hi',[]):
        for n,c in q['at']:H[n]=(q['id'],q['C'],q['cols'],c)
    cand=[i for i in range(len(on)) if i not in paint and on[i] in H and max(seen[i],seen[mate[i]])>=40];tile={};use={};keep={};mesh=set()
    for i,t in paint.items():tile[('p',i)]=[turn(t,rot[i]),1e9,t.shape[0]];use[i]=('p',i)
    for i in cand:
        id,C,cols,c=H[on[i]];f=(id,C)
        if f not in F:F[f]=np.memmap(d/f'hi_{id}_{C}.bin','u1','r').reshape(-1,cols*C,4)
        y,x=c//cols*C,c%cols*C;t=np.array(F[f][y:y+C,x:x+C]);edge0(t,C);t=turn(t,rot[i]);yy,xx=np.mgrid[0:C,0:C];ins=xx+yy<C-1;a=t[ins]
        if len(a)==0 or (a[:,3]>127).mean()<.08:continue
        c3=a[a[:,3]>127][:,:3].astype(int);cv=(a[:,3]>127).mean()
        if cv<.97: # 촘촘한 구멍(그물·타공판)은 멀리서 지글거리니 고른 색으로
            w_=ins.astype('f4');b_=max(2,C//8);q_=box((t[...,3]>127)*w_,b_)/np.maximum(box(w_,b_),1e-3)
            if ((q_[ins]>.12)&(q_[ins]<.9)).mean()>.85:t=t.copy();t[...,:3]=(c3.mean(0)*cv+45*(1-cv)).astype('u1');t[...,3]=255;a=t[ins];keep[i]=(t,int(seen[i]));mesh.add(i);use[i]=(C,'g',i);tile[use[i]]=[t,int(seen[i])*.05,32];tile[use[i]][0]=t[:32,:32].copy();continue
        # 글자·선처럼 잘게 바뀌는 것만(벽에 진 부드러운 그늘은 꼭짓점 색으로 충분)
        w_=(ins&(t[...,3]>127)).astype('f4');b_=max(1,C//10)
        den=np.maximum(box(w_,b_),1e-3);res=max(np.percentile(np.abs(t[...,q].astype('f4')*w_-box(t[...,q]*w_,b_)/den*w_)[w_>0],92) for q in range(3));cut=(a[:,3]>127).mean()<.97
        if (res<11 or ar[i]>5 and res<25) and not cut:keep[i]=(t,int(seen[i])*(max(res,4)/20)**2);continue
        s_=C//8;key=(C,hash((np.round(np.where(ins[...,None],t,0).reshape(8,s_,8,s_,4).mean((1,3))/6)).astype('u1').tobytes()))
        if key not in tile:tile[key]=[t.copy(),0,C]
        tile[key][1]+=int(seen[i])*(min(res,60)/20)**2;use[i]=key
    for i in cand: # 네모의 한쪽 세모만 그림이면 다른 쪽도 같이(반쪽만 밝기가 달라 대각선이 보였음)
        m_=mate[i]
        if i in use and m_!=i and m_ not in use and m_ not in keep:use[m_]=key=(32,'c',m_);tile[key]=[turn(plain(m_),rot[m_]),tile[use[i]][1],32]
        if i in keep and mate[i] in use and mate[i]!=i and i not in use:t,w_=keep[i];key=(t.shape[0],'m',i);tile[key]=[t.copy(),max(w_,tile[use[mate[i]]][1]),t.shape[0]];use[i]=key
    pr_={}
    for i,q in use.items():
        w_=use.get(mate[i])
        if w_ and w_!=q and q not in pr_ and w_ not in pr_:pr_[q]=w_;pr_[w_]=q;tile[q][2]=tile[w_][2]=max(tile[q][2],tile[w_][2]);tile[q][1]=tile[w_][1]=max(tile[q][1],tile[w_][1])
    W_=1024;K=sorted(tile,key=lambda q:-tile[q][1]);area=lambda:sum(tile[q][2]**2/2 for q in K);h=256
    while h<1024 and area()>W_*h*.94:h*=2
    while area()>W_*h*.94: # 덜 보이는 것부터 반으로, 16칸보다 작아지면 뺌
        q=min(K,key=lambda q:tile[q][1]/tile[q][2]**2)
        for w_ in {q,pr_.get(q,q)}:
            if tile[w_][2]>32:tile[w_][2]//=2
            else:K.remove(w_)
    dn=set();K_=[]
    for q in sorted(K,key=lambda q:(-tile[q][2],q not in pr_)): # 짝 세모는 한 네모 칸에 같이(멀리서 옆 칸 색이 새지 않게)
        if q in dn:continue
        w_=[q,pr_[q]] if q in pr_ else [q];dn.update(w_);K_+=w_
    K=K_;im=np.zeros((h,W_,4),'u1');pos=0;at={}
    def morton(n):
        x=y=0
        for b in range(8):x|=(n>>(2*b)&1)<<b;y|=(n>>(2*b+1)&1)<<b
        return x,y
    cells=h//256*4;half=0;cur=None
    for q in K:
        t,_,S=tile[q]
        if half and cur[2]!=S:half=0
        if not half:
            n=pos;pos+=(S//16)**2;sq=(256//16)**2;blk=n//sq;mx,my=morton(n%sq);cur=(blk%4*256+mx*16,blk//4*256+my*16,S)
        X,Y,_=cur;E=S-7;C=t.shape[0];yy,xx=np.mgrid[0:S,0:S];mine=xx+yy<S
        u=np.clip((xx+.5-2)/E,0,1);v=np.clip((yy+.5-2)/E,0,1);ov=np.clip(u+v-1,0,None)/2;u=np.clip(u-ov,0,1);v=np.clip(v-ov,0,1)
        big=np.asarray(Image.fromarray(t).resize((max(8,E),)*2,Image.BOX)) if E<C*.7 else t;Cb=big.shape[0];px=np.clip((u*Cb).astype(int),0,Cb-1);py=np.clip((v*Cb).astype(int),0,Cb-1);o=px+py>=Cb-1;px=np.where(o,np.maximum(px-1,0),px);py=np.where(o,np.maximum(py-1,0),py);px=np.clip(np.where(px+py>=Cb-1,Cb-2-py,px),0,Cb-1)
        sp=big[py,px]
        if half:mine=xx+yy>=S;sp=sp[::-1,::-1]
        im[Y:Y+S,X:X+S][mine]=sp[mine];w=np.array([[2,2],[2+E,2],[2,2+E]],'f8');w=S-w if half else w;at[q]=(w+[X,Y])/[W_,h];half^=1
    id=np.full(len(on),-1);uv=np.zeros((len(on),3,2))
    for i,q in use.items():
        if q in at and (mate[i]==i or use.get(mate[i],q) in at):id[i]=1;uv[i][(np.arange(3)+rot[i])%3]=at[q]
    im[...,:3][im[...,3]<128]=im[im[...,3]>127][:,:3].mean(0).astype('u1') if (im[...,3]>127).any() else 0
    say('그림 면',int((id>=0).sum()),'그림 조각',len(at),'/',len(tile),'한 장',(W_,h));return id>=0,uv,Image.fromarray(im)
def bake(k):
    t0=time.time();c=CFG[k];d=W/k;info=json.loads((d/'info.json').read_text());inf=info['info'];polys=outline(k,info)
    say=lambda *a:print(f'  {k}',*a,f'({time.time()-t0:.0f}초)',flush=True)
    P=np.fromfile(d/'pos.bin','f4').reshape(-1,3,3);C=(np.fromfile(d/'col.bin','u1').reshape(-1,3,3).astype('f4')/255)**2;M=np.fromfile(d/'mi.bin','u2');ci=np.fromfile(d/'ci.bin','u4')
    if k=='15F': # 층 보기용으로 1.2 m 에서 자른 벽·유리 칸막이 → 천장까지
        w_=np.array([bool(re.match('15F · 마감 · (faces|cube|pane)$',a['name'])) for a in inf])[M];z_=P[...,2];z_[w_[:,None]&(z_>1.14)&(z_<1.27)]=3.2
    if k in D.OPEN: # 3.2 m 에서 끝난 벽 → 천장(3.6 m)까지
        w_=np.array([bool(re.search('^R11 solid|· finish',a['name'])) for a in inf])[M]&(np.ptp(P[...,2],1)>.3)&(P[...,2].max(1)>3.1);z_=P[...,2];z_[w_[:,None]&(z_>3.1)&(z_<3.6)]=3.6
    n=len(P);on=np.arange(n);keep=np.ones(n,bool);keep[np.array([a_.get('tile',0)>0 and bool(re.match('EV · |ESC · |Wide · EV',a_['name'])) for a_ in inf])[M]]=False;col=np.zeros((n,len(BARY),3),'f4');al=np.ones((n,len(BARY)),'f4')
    sk=SKIP if k.startswith('cafe') or k=='1F' else re.compile(SKIP.pattern+'|테라스 카페'+('|A25 · 단면' if k in D.OPEN or k=='16F' else '')) # 중정 난간·바닥판 옆면은 겉 모형 것
    for id,a in enumerate(inf):
        m=np.nonzero(M==id)[0]
        if not len(m):continue
        f=d/f'cell_{id}.bin'
        if sk.search(a['name']) or sk.search(a['path']) or a['op']<.6:keep[m]=False;continue
        if not f.exists(): # 화면색을 못 구운 것은 원래 칠로
            for j,(p,q) in enumerate(BARY):col[m,j]=C[m,0]*(1-p/G-q/G)+C[m,1]*p/G+C[m,2]*q/G
            continue
        Cn=a.get('cols',COLS);im=np.fromfile(f,'u1').reshape(-1,Cn*CELL,4);edge0(im,CELL);cx=(ci[m]%Cn)*CELL;cy=(ci[m]//Cn)*CELL
        for j,(p,q) in enumerate(BARY):
            x=min(int(p/G*(CELL-2)+.3),CELL-2);y=min(int(q/G*(CELL-2)+.3),CELL-2-x);v=im[cy+y,cx+x];col[m,j]=lin(v[:,:3].astype('f4'));al[m,j]=v[:,3]>=128
        w=al[m].sum(1);q=(w>0)&(w<len(BARY))
        if q.any():mq=m[q];mean=(col[mq]*al[mq][...,None]).sum(1)/w[q][:,None];col[mq]=np.where(al[mq][...,None]>0,col[mq],mean[:,None])
        keep[m[w<2]]=False
    if k in('14F','15F'): # 문 위 벽(층 보기에는 없음)
        wall=np.array([a['name'] in('R11 solid','15F · 마감 · faces') for a in inf])[M]&(np.ptp(P[...,2],1)>1.);wc=np.median(col[wall].mean(1),0);add=[]
        for x,y,u_,v_,kd in survey(k)[2]:
            if kd not in('door','leaf','ev'):continue
            l_=math.hypot(u_-x,v_-y);dx,dy=(v_-y)/l_*.045,-(u_-x)/l_*.045
            for sx in(-1,1):A_=(x+dx*sx,y+dy*sx);B_=(u_+dx*sx,v_+dy*sx);z0=2.12 if kd=='leaf' else 2.26;add+=[[[*A_,z0],[*B_,z0],[*B_,3.2]],[[*A_,z0],[*B_,3.2],[*A_,3.2]]]
        q_=len(add);P=np.concatenate([P,np.array(add,'f4')]);col=np.concatenate([col,np.tile(wc,(q_,len(BARY),1)).astype('f4')]);al=np.concatenate([al,np.ones((q_,len(BARY)),'f4')]);M=np.concatenate([M,np.full(q_,int(np.nonzero([a['name']=='R11 solid' for a in inf])[0][0]))]).astype(int);on=np.concatenate([on,np.full(q_,-1)]);keep=np.concatenate([keep,np.ones(q_,bool)])
    N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);L=np.linalg.norm(N,axis=1);N=N/np.maximum(L,1e-12)[:,None];ar=L/2;Z=c['z'];ctr=P.mean(1)
    # 안쪽 유리(난간·칸막이·진열장): 투명 판으로 따로. 겉 유리와 겹치는 가장자리 0.35 m, 깊은 곳은 뺌
    gn=np.array([bool(re.search(r'유리|[gG]lass(?!ware)|pane',a['name']) and not re.search('단면 유리|그림자|손님|사람',a['name']+a['path'])) for a in inf])[M]&(np.abs(N[:,2])<.9)&(ar>.02)&(P[...,2].min(1)<Z)&(P[...,2].min(1)>-.3)&infl(ctr[:,0],ctr[:,1],polys)
    rd=np.full(len(P),9e9);gi=np.nonzero(gn)[0]
    for r_ in [np.array(q,'f8') for p_ in polys for q in p_]:
        for a_,b_ in zip(r_,np.roll(r_,-1,0)):
            e=b_-a_;t=np.clip(((ctr[gi,:2]-a_)@e)/max(e@e,1e-9),0,1);rd[gi]=np.minimum(rd[gi],np.hypot(*(ctr[gi,:2]-a_-t[:,None]*e).T))
    gn&=(rd>(.35 if k!='1F' else 0))&(rd<10)
    if k=='1F':gn&=(ctr[:,1]>-11.5)&(np.abs(ctr[:,0]-40)<9)&(ctr[:,1]<6)&(np.hypot(ctr[:,0]-40,ctr[:,1]+12)>2.25)
    gp=np.clip(np.round(P[gn].reshape(-1,3)*300),-32767,32767).astype('i2');gu,gx=np.unique(gp,axis=0,return_inverse=True) if len(gp) else (gp,np.zeros(0,int));np.savez(d/'glass.npz',p=gu,i=gx.reshape(-1,3));say('안쪽 유리 세모',int(gn.sum()))
    ok=keep&~(P[...,2].max(1)<.045)&(N[:,2]>-.35)&(ar>1e-6)&(P[...,2].min(1)<Z-.06)&(P[...,2].min(1)>(-.6 if k not in D.COURT else np.where(np.any([(ctr[:,0]>w_[0]-.5)&(ctr[:,0]<w_[2]+.5)&(ctr[:,1]>w_[1]-1.5)&(ctr[:,1]<w_[3]+1.5) for w_ in D.WELLS],0),-4.25,-.6)))
    in_=infl(ctr[:,0],ctr[:,1],polys);w_=np.nonzero(ok&(ar>.02))[0];m_=w_[mates(P[w_],N[w_],M[w_])];in_[w_]|=in_[m_];ok&=in_ # 곡선에 걸친 네모의 반쪽만 남지 않게(17층 서쪽 벽의 비스듬한 그늘)
    if k=='1F':ok&=(ctr[:,1]>-11.5)&(np.hypot(ctr[:,0]-40,ctr[:,1]+12)>2.25) # 회전문·바깥 자동문은 겉 모형이 가짐
    if k in('14F','15F'):
        dd=np.full(len(P),9.)
        for sk_ in survey(k)[3]:
            for a_,b_ in zip(np.array(sk_,'f8'),np.array(sk_[1:],'f8')):
                e=b_-a_;t=np.clip(((ctr[:,:2]-a_)@e)/max(e@e,1e-9),0,1);dd=np.minimum(dd,np.hypot(*(ctr[:,:2]-a_-t[:,None]*e).T))
        ok&=~(dd<.33)
    if k=='14F': # 층 모형이 따로 가진 유리 세로살 — 겉 모형 살과 겹쳐 두 줄로 보임
        r_=np.array(polys[0][0],'f8');dd=np.full(len(P),9.)
        for a_,b_ in zip(r_,np.roll(r_,-1,0)):
            e=b_-a_;t=np.clip(((ctr[:,:2]-a_)@e)/max(e@e,1e-9),0,1);dd=np.minimum(dd,np.hypot(*(ctr[:,:2]-a_-t[:,None]*e).T))
        rs=np.array([a_['name']=='R11 solid' for a_ in inf]);ok&=~(rs[M]&(dd<.15)&(np.ptp(P[...,2],1)>1.2)&(np.ptp(P[...,0],1)+np.ptp(P[...,1],1)<.3))
    if k in D.COURT+('14F','15F','16F','17F'): # 중정 창살·테는 겉 모형(COURT26_OPEN.glaze)만 그림(12/27)
        sys.path.insert(0,str(A.parents[2]/'tools'));import inside_court_trim as ict;ok&=~ict.near_court(P,k)
    P,col,al,N,ar,M,on=[x[ok] for x in(P,col,al,N,ar,M,on)]
    # 유리 곡선 밖으로 나온 꼭짓점은 곡선 1 cm 안으로 당김(밖으로 0)
    cur=(W/'curve.json');cur=json.loads(cur.read_text()) if cur.exists() else D.curve()
    def tuck(P):
        F_=P.reshape(-1,3).copy();O_=[[p[0],p[1]] for p in cur['outer']];I_=[[p[0],p[1]] for p in cur['inner']]
        for ring,want in((O_,True),)+(((I_,False),) if k!='1F' else ()):
            bad=pip(F_[:,0],F_[:,1],ring)!=want
            if bad.any():
                q=F_[bad];best=np.full(len(q),1e9);to=q[:,:2].copy()
                for a_,b_ in zip(ring,ring[1:]+ring[:1]):
                    a_=np.array(a_);e=np.array(b_)-a_;L_=e@e
                    if L_<1e-9:continue
                    t=np.clip(((q[:,:2]-a_)@e)/L_,0,1);c_=a_+t[:,None]*e;dd=np.hypot(*(q[:,:2]-c_).T);m_=dd<best;best[m_]=dd[m_];to[m_]=c_[m_]
                near=best<.6;dr=to-q[:,:2];l_=np.maximum(np.linalg.norm(dr,axis=1),1e-6)[:,None];q[near,:2]=(to+dr/l_*.01)[near];F_[bad]=q;say('곡선 안으로 당긴 점',int(near.sum()),'최대',round(float(best[near].max()) if near.any() else 0,3))
        return F_.reshape(-1,3,3).astype('f4')
    P=tuck(P)
    S_=.1;o=np.array([-1.,-13.,0.]);g=np.zeros((830,920,37),'u1');voxel(P.astype('f8'),g,o,S_)
    xx,yy=np.meshgrid(o[0]+(np.arange(830)+.5)*S_,o[1]+(np.arange(920)+.5)*S_,indexing='ij');ins=infl(xx,yy,polys);R=hemi(36);tone=lambda L:np.clip((L-.18)/.66,0,1.12)**.8
    fin_=np.array([a_['name'].endswith('· finish') for a_ in inf])[M]&(np.abs(N[:,2])<.1);a_,b_,_=pairs(P,N,M);q_=join(len(P),a_,b_);fin_&=np.bincount(q_,ar)[q_]>2.5 # 넓은 벽 마감만(사물함 문처럼 작은 판까지 밀면 손잡이·통풍구가 묻힘)
    P=P.astype('f8');P[fin_]+=N[fin_][:,None]*.004 # 고운 마감은 늘 제 벽 앞으로 4 mm(민 벽이 이기지 않게)
    P0_=P.copy();cap=np.array([.002 if a_['name']=='R11 solid' else .002 if a_['name'].endswith('· finish') else .028 for a_ in inf])[M][:,None,None];cap[(np.bincount(q_,ar)[q_]>.15)&(cap[:,0,0]>.02)]=.008 # 사물함 문·냉장고 앞판 같은 판은 0.8 cm 까지(손잡이를 덮지 않게)
    for it in range(6):P=part(P.astype('f8'),N,ar,M,inf,lambda Q,n_:shoot(Q,n_,g,o,S_,ins,Z-.06,R[::3]),say);m_=np.linalg.norm(P-P0_,axis=2,keepdims=True);P=(P0_+(P-P0_)*np.minimum(1,cap/np.maximum(m_,1e-9))).astype('f4') # 모두 합쳐 민 벽 0.2 · 벽 마감 0.2 · 물건 판 0.8 · 작은 것 2.8 cm 까지만(벽 마감이 겹겹이 밀려 12 cm 나와 진열장 뒤판을 덮었음, 12/28). 한 번 빼면 원래 9 mm 떨어져 있던 면과 새로 겹칠 수 있어 여러 번
    P,ride_=ride(P.astype('f8'),P0_,N,ar,say);P=P.astype('f4')
    P=tuck(P)
    # 가리개 = 천장·바닥, 정문은 문 옆 벽도
    pl_=holed(k,polys);occ=[sheet(Z,polys if k=='10F' else pl_),sheet(0.,pl_)]
    if k=='1F':occ.append(np.array(quadv(10,35.2,-12,0,6)+quadv(44.8,70,-12,0,6)+quadv(35,45,-12,3.45,6),'f4'))
    if k in D.OPEN:occ.append(np.array([t for p_,q_ in closed(k) for t in([[*p_,-.1],[*q_,-.1],[*q_,Z]],[[*p_,-.1],[*q_,Z],[*p_,Z]])],'f4'))
    if k in('14F','15F'): # 직원 방 앞 가림벽(유리 0.3 m 안) 뒤는 안 보임
        occ.append(np.array([t for sk_ in survey(k)[3] for p_,q_ in zip(sk_,sk_[1:]) for t in([[*p_,0],[*q_,0],[*q_,3.2]],[[*p_,0],[*q_,3.2],[*p_,3.2]])],'f4'))
    seen,msk=visible(P,np.concatenate(occ),c.get('az',ROUND))
    key=np.unique(np.round(P.reshape(-1,3)*200).astype('i8')@np.array([1,40000,1600000000]),return_inverse=True)[1].reshape(-1,3)
    strong=seen>=c.get('least',3);kv=np.zeros(key.max()+1,bool);kv[key[strong].ravel()]=True;line=np.array([bool(re.search('계단|난간',a_['name'])) for a_ in inf])[M] # 가는 난간·손잡이는 조금만 보여도 통째로(끊겨 떠 보이지 않게)
    vis=strong|line&(seen>0)|line&(ar<.02)&kv[key].any(1)|(seen>0)&(((kv[key].sum(1)==3)&(seen>1))|(ar>.02))
    mt=mates(P,N,M);vis|=vis[mt]&(ar>.03) # 네모의 반쪽만 남지 않게
    ctr_=P.mean(1)
    if k=='15F': # 회의실 의자는 등받이 살이 겹쳐 조각조각 빠짐 → 한 의자는 한 번이라도 보인 면 + 그 이웃 면까지
        rg=np.full(len(P),9e9)
        for r_ in [np.array(q,'f8') for p_ in polys for q in p_]:
            for a_,b_ in zip(r_,np.roll(r_,-1,0)):e=b_-a_;t=np.clip(((ctr_[:,:2]-a_)@e)/max(e@e,1e-9),0,1);rg=np.minimum(rg,np.hypot(*(ctr_[:,:2]-a_-t[:,None]*e).T))
        ch=np.array([bool(re.search('근경 · faces|Workstation',a_['name'])) for a_ in inf])[M]&(ar<.03)&(P[...,2].max(1)<1.4)&(rg<5.5);c_=np.nonzero(ch)[0];vk=np.unique(np.round(P[c_].reshape(-1,3)*500).astype('i8')@np.array([1,100003,10000600009]),return_inverse=True)[1].reshape(-1,3);on_=seen[c_]>0
        for it in range(2):
            t_=np.zeros(vk.max()+1,bool);t_[vk[on_].ravel()]=True;on_=t_[vk].any(1)
        vis[c_[on_]]=True;msk[c_[on_&(msk[c_]==0)]]=255
    # 둥근 방석·화분처럼 잘게 나뉜 면은 5 cm 점으로 재면 띄엄띄엄 빠져 구멍이 남(10층 창가 의자 방석, 12/28) → 남은 면에 두 변이 닿은 작은 세모는 채움. 유리에서 2.2 m 안 의자의 윗면은 한 변만 닿아도(전부 그러면 파일이 40% 커짐)
    ed=edges(P);sm=np.nonzero(~vis&(ar>.00005)&(ar<.006)&(N[:,2]>-.2)&(P[...,2].max(1)<2.2))[0];n0=int(vis.sum());gd=np.full(len(sm),9e9)
    for r_ in [np.array(q,'f8') for p_ in polys for q in p_]:
        for a_,b_ in zip(r_,np.roll(r_,-1,0)):e=b_-a_;t=np.clip(((ctr_[sm,:2]-a_)@e)/max(e@e,1e-9),0,1);gd=np.minimum(gd,np.hypot(*(ctr_[sm,:2]-a_-t[:,None]*e).T))
    by_=(gd<2.2)&(seen[sm]>0)&(P[sm][...,2].max(1)<.8)&(N[sm,2]>.25)&(ar[sm]>.0001)
    for it in range(5):
        ke=np.zeros(ed.max()+1,bool);ke[ed[vis].ravel()]=True;nk=ke[ed[sm]].sum(1);q_=(nk>=2)|(nk>=1)&by_;vis[sm[q_]]=True;sm=sm[~q_];by_=by_[~q_]
    q_=(ride_>=0)&(ar>.0005)&(P[...,2].max(1)<2.2)&(seen[ride_]>150);vis|=q_&vis[ride_] # 판이 잘 보이면 그 위 손잡이·통풍구도 반쪽 없이
    say('구멍 채움',int(vis.sum())-n0)
    say('보이는 세모',int(vis.sum()),'/',len(P));msk|=msk[mt];msk[msk==0]=255;P,col,al,N,ar,M,seen,on,msk=[x[vis] for x in(P,col,al,N,ar,M,seen,on,msk)]
    def cg(t,b,col):
        u=np.clip(b[:,0]*G,0,G);v=np.clip(b[:,1]*G,0,G);iu=np.minimum(np.floor(u+1e-6),G-1).astype(int);iv=np.clip(np.minimum(np.floor(v+1e-6),G-1-iu),0,None).astype(int);fu=u-iu;fv=v-iv;T=np.zeros((G+2,G+2),int)
        for (x,y),z in BI.items():T[x,y]=z
        c00=col[t,T[iu,iv]];c10=col[t,T[np.minimum(iu+1,G-iv),iv]];c01=col[t,T[iu,np.minimum(iv+1,G-iu)]];q=iu+iv+2<=G;c11=col[t,T[np.where(q,iu+1,iu),np.where(q,iv+1,iv)]]
        return np.where((fu+fv<=1.0001)[:,None],c00*(1-fu-fv)[:,None]+c10*fu[:,None]+c01*fv[:,None],c11*(fu+fv-1)[:,None]+c10*(1-fv)[:,None]+c01*(1-fu)[:,None])
    paint={}
    m_=(N[:,2]>.9)&(P[...,2].min(1)>2.2)&(np.minimum(np.ptp(P[...,0],1),np.ptp(P[...,1],1))<.12)&(np.ptp(P,axis=1).max(1)>.6);col[m_]*=.6 # 칸막이 얇은 윗면이 밝은 점선으로 끊겨 보이지 않게 벽 색에 가깝게
    if k=='11F': # 안내 그림은 층 모형(retail-upper.js back26)에 있는 것을 그대로. 유리 가까이 등을 보이고 선 진열장: 새하얀 빈 뒤판을 나무 마감 색으로
        ce=P.mean(1);bd=np.full(len(P),9.);bn=np.zeros((len(P),2));w_=np.nonzero((np.abs(N[:,2])<.1)&(ar>.2)&(P[...,2].max(1)<2.3)&(col.mean((1,2))>.42))[0]
        for r_ in [np.array(q,'f8') for p_ in polys for q in p_]:
            for a_,b_ in zip(r_,np.roll(r_,-1,0)):
                e=b_-a_;t=np.clip(((ce[w_,:2]-a_)@e)/max(e@e,1e-9),0,1);v_=a_+t[:,None]*e-ce[w_,:2];h_=np.hypot(*v_.T);m_=h_<bd[w_];bd[w_[m_]]=h_[m_];bn[w_[m_]]=v_[m_]/np.maximum(h_[m_],1e-6)[:,None]
        m_=w_[(bd[w_]>.2)&(bd[w_]<2.4)&(np.abs((bn[w_]*N[w_][:,:2]).sum(1))>.97)];col[m_]=col[m_]*np.array([.42,.29,.19],'f4');say('나무색 뒤판',len(m_))
    if k!='1F' and k not in D.OPEN:
        hs={n_ for q in info.get('hi',[]) for n_,_ in q['at']};f_=np.nonzero(np.array([o_ in hs for o_ in on])&(np.abs(N[:,2])<.1)&(ar>.15))[0];r_=[np.array(q,'f8') for p_ in polys for q in p_];new=[]
        for i in f_:
            m_=P[i].mean(0);bd=9;bn=None
            for q in r_:
                for a_,b_ in zip(q,np.roll(q,-1,0)):
                    e=b_-a_;t=np.clip(((m_[:2]-a_)@e)/max(e@e,1e-9),0,1);v_=a_+t*e-m_[:2];h_=np.hypot(*v_)
                    if h_<bd:bd=h_;bn=v_/max(h_,1e-6)
            if bd<.45 and bn@N[i][:2]<-.97 and bd>.06 and re.search(r'pic|tex|type|decal|sign|간판|menu',inf[M[i]]['name']):new.append((i,bd,bn))
        lo_=[P[i].min(0)+.02 for i,_,_ in new];hi_=[P[i].max(0)-.02 for i,_,_ in new];wa=lambda a_,b_:[q for q in range(3) if q!=int(np.abs(N[new[a_][0]]).argmax())]
        new=[new[a_] for a_ in range(len(new)) if not any(new[b_][1]>new[a_][1]+.003 and new[b_][2]@new[a_][2]>.97 and all(lo_[a_][q]<hi_[b_][q] and lo_[b_][q]<hi_[a_][q] for q in wa(a_,b_)) for b_ in range(len(new)))] # 두 장이 겹쳐 걸린 곳은 방에서 보이는 앞 장만
        if new: # 붙은 판끼리 묶어 그 판 가운데로 좌우를 뒤집음(글자가 바로 보이게)
            grp={}
            for i,bd,bn in new:grp.setdefault((int(M[i]),*np.round(bn*4).astype(int),round(bd/.03)),[]).append((i,bd,bn))
            ad=[];src=[]
            for g_ in grp.values():
                bn=g_[0][2];tn=np.array([-bn[1],bn[0]]);S1=np.array([[P[i][:,:2]@tn for i,_,_ in g_]])[0];od=np.argsort(S1.min(1));cl=[];hi_=-9e9
                for j in od:
                    if S1[j].min()>hi_+.02:cl.append([])
                    cl[-1].append(j);hi_=max(hi_,S1[j].max())
                for q in cl:
                    c0=S1[q].min()+S1[q].max()
                    for j in q:
                        i,bd,_=g_[j];T_=P[i].copy();T_[:,:2]+=(c0-2*S1[j])[:,None]*tn+bn*(bd-.045);ad.append(T_);src.append(i)
            P=np.concatenate([P,np.array(ad,'f4')]);col,al,N,ar,M,on=[np.concatenate([x_,x_[src]]) for x_ in(col,al,N,ar,M,on)];seen=np.concatenate([seen,np.full(len(src),4000)]);msk=np.concatenate([msk,np.full(len(src),255,'u1')]);P=tuck(P);say('밖에도 보이는 그림',len(src))
    def cell32(i): # 잔무늬 없는 세모를 그림 칸으로(짝이 그림일 때)
        yy,xx=np.mgrid[0:32,0:32];b=np.stack([xx.ravel()/30.,yy.ravel()/30.],1);e_=b.sum(1);b=np.where((e_>1)[:,None],b/np.maximum(e_,1e-6)[:,None],b)
        return np.concatenate([np.clip(enc(cg(np.full(1024,i),b,col))*255,0,255).reshape(32,32,3),np.full((32,32,1),255)],2).astype('u1')
    if len(msk)<len(P):msk=np.concatenate([msk,np.full(len(P)-len(msk),255,'u1')])
    mate=mates(P,N,M);art,auv,aim=atlas(k,d,info,on,seen,say,mate,paint,lambda i:cell32(i),np.stack([np.linalg.norm(P[:,(i+2)%3]-P[:,(i+1)%3],axis=1) for i in range(3)],1).argmax(1),ar)
    # 벽·문·상판처럼 넓고 평평한 면: 빛과 칠을 면 하나에 곧은 기울기 하나로
    gp_=planes(P,N,ar,M);ng=gp_.max()+1;big=np.bincount(gp_,ar)[gp_]>.05
    ns=np.clip(np.ceil(ar*5),1,10).astype(int);ti=np.repeat(np.arange(len(P)),ns);h_=np.random.default_rng(7).random((len(ti),2));h_=np.where(h_.sum(1,keepdims=True)>1,1-h_,h_);h_=h_*.94+.02;X_=P[ti,0]*(1-h_.sum(1))[:,None]+P[ti,1]*h_[:,:1]+P[ti,2]*h_[:,1:];X_=X_.astype('f8');n_=N[ti].astype('f8')
    la=shoot(X_,n_,g,o,S_,ins,Z-.06,R);lb=shoot(X_,-n_,g,o,S_,ins,Z-.06,R);ma=np.bincount(ti,la)/ns;mb=np.bincount(ti,lb)/ns;L_=np.where(np.where(np.abs(N[:,2])>.35,N[:,2]>0,ma>=mb)[ti],la,lb)
    LF=flat(X_,np.sqrt(.30+.78*tone(L_))[:,None],ar[ti]/ns[ti],gp_[ti],ng)
    by=np.array(BARY,'f8')/G;sc_=np.sqrt(np.maximum(col,0));qm=sc_.mean(1);qm=(qm+qm[mate])/2;bx=np.concatenate([np.ones((len(by),1)),by],1);dv=np.sqrt(((sc_-(bx@np.linalg.pinv(bx))@sc_)**2).mean((1,2)));flatc=big&(al.min(1)==1)&(np.maximum(dv,dv[mate])<.075)&~art;sub=np.full(len(P),-1);ns_=0;key_=gp_.astype('i8')*70000+M;left=flatc.copy()
    for it in range(12): # 같은 면·같은 물건 안에서 색이 다른 네모는 따로
        t_=np.nonzero(left)[0]
        if not len(t_):break
        _,q_=np.unique(key_[t_],return_inverse=True);q_=q_.ravel();od=np.lexsort((-ar[t_],q_));fr=od[np.unique(q_[od],return_index=True)[1]];ok_=np.abs(qm[t_]-qm[t_[fr]][q_]).max(1)<.06;sub[t_[ok_]]=ns_+q_[ok_];ns_+=len(fr);left[t_[ok_]]=False
    flatc&=sub>=0;t_=np.nonzero(flatc)[0];xb=(P[t_,0][:,None]*(1-by.sum(1))[None,:,None]+P[t_,1][:,None]*by[None,:,:1]+P[t_,2][:,None]*by[None,:,1:]).reshape(-1,3);tb=np.repeat(t_,len(by))
    CF=flat(xb,(sc_[t_]).reshape(-1,3),ar[tb],sub[tb],ns_);CF=flat(xb,at_(CF,sub[tb],xb)*at_(LF,gp_[tb],xb),ar[tb],sub[tb],ns_);say('고른 면 세모',len(t_),'/',len(P),'면',len(np.unique(sub[t_])));aim.save(d/'art.png')
    def build(sel,edge,fine,fname,pic=False):
        tid=np.nonzero(sel)[0];V=P[tid].copy();B=np.tile(np.array([[0,0],[1,0],[0,1]],'f4'),(len(tid),1,1));std=col.std(1).mean(1);hole=al.min(1)<1
        lim=np.where((std>.05)&(seen>60)|hole,fine,edge);lim=np.where(flatc|art&big,1e9,lim)
        q_=(std>.05)&~hole&(np.stack([np.linalg.norm(P[:,(q+1)%3]-P[:,q],axis=1) for q in range(3)],1).max(1)<=lim) # 안 나누는 작은 그림 면은 가운데 색에 가깝게(세모 무늬가 비치지 않게)
        cc_=np.where(art[:,None,None],col.mean(1,keepdims=True),np.where(q_[:,None,None],col.mean(1,keepdims=True)*.75+col*.25,col))
        for it in range(7): # 긴 모서리를 가운데서 나눔(이웃 세모와 맞음)
            e=np.stack([np.linalg.norm(V[:,(q+1)%3]-V[:,q],axis=1) for q in range(3)],1);ek=edges(V);le=np.zeros(ek.max(initial=0)+1);np.maximum.at(le,ek,np.repeat(lim[tid][:,None],3,1));sp=e>le[ek];nn=sp.sum(1) # 맞닿은 두 세모는 모서리를 똑같이 나눔(틈 없게)
            if not nn.any():break
            out=[(V[nn==0],B[nn==0],tid[nn==0])];add=lambda v,b,t,tr:out.append((np.stack([v[x] for x in tr],1),np.stack([b[x] for x in tr],1),t))
            for q in range(3):
                for cc in(1,2):
                    m=(nn==cc)&(sp[:,q] if cc==1 else ~sp[:,q])
                    if not m.any():continue
                    a,b_,d_=q,(q+1)%3,(q+2)%3;v={x:V[m][:,x] for x in range(3)};w={x:B[m][:,x] for x in range(3)};t=tid[m];mv=lambda x,y:((v[x]+v[y])/2,(w[x]+w[y])/2)
                    if cc==1:v[3],w[3]=mv(a,b_);add(v,w,t,(a,3,d_));add(v,w,t,(3,b_,d_))
                    else:v[3],w[3]=mv(b_,d_);v[4],w[4]=mv(d_,a);add(v,w,t,(4,3,d_));add(v,w,t,(a,b_,3));add(v,w,t,(a,3,4))
            m=nn==3
            if m.any():
                v={x:V[m][:,x] for x in range(3)};w={x:B[m][:,x] for x in range(3)};t=tid[m]
                for x in range(3):v[3+x]=(v[x]+v[(x+1)%3])/2;w[3+x]=(w[x]+w[(x+1)%3])/2
                for tr in((0,3,5),(3,1,4),(5,4,2),(3,4,5)):add(v,w,t,tr)
            V,B,tid=[np.concatenate([o_[x] for o_ in out]) for x in range(3)]
        if hole[tid].any() and not pic:
            h=np.nonzero(hole[tid])[0];av=cg(np.repeat(tid[h],3),B[h].reshape(-1,2),al[...,None].repeat(3,2))[:,0].reshape(-1,3).mean(1);kp=np.ones(len(V),bool);kp[h[av<.45]]=False;V,B,tid=V[kp],B[kp],tid[kp]
        cl=cg(np.repeat(tid,3),B.reshape(-1,2),cc_);Q=V.reshape(-1,3).astype('f8');NN=np.repeat(N[tid],3,0).astype('f8');mid=np.repeat(V.mean(1),3,0);dl=mid-Q
        Qi=Q+dl*np.minimum(.4,.06/np.maximum(np.linalg.norm(dl,axis=1),1e-6))[:,None]
        _,u,inv=np.unique(np.round(np.concatenate([Qi*50,NN*4],1)).astype('i4'),axis=0,return_index=True,return_inverse=True);la=shoot(Qi[u],NN[u],g,o,S_,ins,Z-.06,R);lb=shoot(Qi[u],-NN[u],g,o,S_,ins,Z-.06,R)
        nz=NN[u][:,2];L_=np.where(nz>.35,la,np.where(nz<-.35,lb,np.maximum(la,lb)))[inv.ravel()];fl_=.30+.78*tone(L_);t3=np.repeat(tid,3);m_=big[t3];fl_[m_]=np.clip(at_(LF,gp_[t3[m_]],Q[m_])[:,0],.4,1.05)**2;rgb=np.clip(cl*fl_[:,None],0,1);m_=flatc[t3];rgb[m_]=np.clip(at_(CF,sub[t3[m_]],Q[m_]),0,1)**2
        if pic: # 그림 자리(uv)와 밝기만
            bb=B.reshape(-1,2);t3=np.repeat(tid,3);uv=auv[t3,0]*(1-bb.sum(1))[:,None]+auv[t3,1]*bb[:,:1]+auv[t3,2]*bb[:,1:];pi=np.round(Q*300).astype('i4');kk=np.concatenate([pi,np.round(uv*65535).astype('i4'),np.round(np.sqrt(np.clip(fl_,0,1))*255/6).astype('i4')[:,None]],1)
            _,first,inv=np.unique(kk,axis=0,return_index=True,return_inverse=True);np.savez(d/fname,p=pi[first],uv=np.round(uv[first]*65535).astype('u2'),f=np.clip(fl_[first],0,1),i=inv.reshape(-1,3));say(fname,'꼭짓점',len(first),'세모',len(tid));return
        pi=np.round(Q*300).astype('i4');kk=np.concatenate([pi,np.round(np.sqrt(rgb)*255/11).astype('i4')],1);_,first,inv=np.unique(kk,axis=0,return_index=True,return_inverse=True);ix=inv.reshape(-1,3)
        ok_=(ix[:,0]!=ix[:,1])&(ix[:,1]!=ix[:,2])&(ix[:,0]!=ix[:,2]);ix=ix[ok_];mk=msk[tid[ok_]];uq,fi=np.unique(ix.ravel(),return_index=True);uq=uq[np.argsort(fi)];od=np.full(len(first),-1);od[uq]=np.arange(len(uq));ix=od[ix];vs=first[uq]
        np.savez(d/fname,p=pi[vs],c=rgb[vs],i=ix,m=mk);say(fname,'꼭짓점',len(vs),'세모',len(ix))
    build(~art,c['edge'],c['fine'],'near.npz');build(art,c['edge'],c['edge'],'art.npz',True)
    q=np.zeros(len(P),bool);q[np.argsort(-seen)[:c['far']]]=True;build(q,1e9,1e9,'far.npz')
    # 바닥 그림 = 층 보기 바닥 × 빛
    F=np.asarray(Image.open(d/'floor.png').convert('RGB')).astype('f4');mg=(F[...,0]>240)&(F[...,1]<20)&(F[...,2]>240) if k not in D.COURT else (np.minimum(F[...,0],F[...,2])-F[...,1]>70);h,w=F.shape[:2];X=24
    GX,GY=np.meshgrid(-1+(np.arange(0,w,3)+1.5)/X,79-(np.arange(0,h,3)+1.5)/X);fl=infl(GX,GY,polys);qq=np.stack([GX[fl],GY[fl],np.full(fl.sum(),.03)],1);a=np.ones(GX.shape,'f4')
    a[fl]=.34+.74*tone(shoot(qq,np.tile([0.,0.,1.],(len(qq),1)),g,o,S_,ins,Z-.06,R));e=np.pad(a,1,mode='edge');a=sum(e[1+i:e.shape[0]-1+i,1+j:e.shape[1]-1+j] for i in(-1,0,1) for j in(-1,0,1))/9
    a=np.asarray(Image.fromarray(a.astype('f4')).resize((w,h),Image.BILINEAR));F=F.copy();F[mg]=[64,60,55] if k not in D.COURT else np.median(F[~mg],0);I=(np.clip(enc(lin(F)*a[...,None]),0,1)*255).astype('u1')
    m=np.asarray(Image.fromarray(infl(*np.meshgrid(-1+(np.arange(w)+.5)/X,79-(np.arange(h)+.5)/X),polys).astype('u1')*255).filter(ImageFilter.MaxFilter(15)))>0;I[~m]=I[m].mean(0).astype('u1')
    ys,xs=np.nonzero(m);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;Image.fromarray(I[y0:y1,x0:x1]).save(d/'baked.png')
    (d/'floor.json').write_text(json.dumps(dict(poly=pl_,rect=[round(float(v),4) for v in(-1+x0/X,79-y1/X,-1+x1/X,79-y0/X)],lv=info['lv'])));say('바닥')
def write(name,parts):
    """parts = [층…] 을 한 묶음으로. 카페는 네 층을 한 파일에"""
    fs=[json.loads((W/k/'floor.json').read_text()) for k in parts];base=fs[0]['lv'];ims=[Image.open(W/k/'baked.png') for k in parts];w=max(i.width for i in ims);h=sum(i.height for i in ims);S=min(1,20/24 if len(parts)==1 else 1)
    T=Image.new('RGB',(w,h));y=0;floors=[]
    for f,i in zip(fs,ims):
        T.paste(i,(0,y));r=f['rect'];u1=i.width/w
        for p in f['poly']:floors.append(dict(h=round(f['lv']-base,3),poly=[[[round(a,3),round(b,3)] for a,b in q] for q in p],rect=r,uv=[0,round(1-(y+i.height)/h,5),round(u1,5),round(1-y/h,5)]))
        y+=i.height
    T=T.resize((round(w*S),round(h*S)),Image.LANCZOS);T.save(A/f'packs/inside-{name}.webp',quality=84,method=6);out={}
    for kind,suf in(('near',''),('far','-far')):
        p=[];c=[];i=[];n=0
        for k,f in zip(parts,fs):q=np.load(W/k/f'{kind}.npz');z=q['p'].copy();z[:,2]+=round((f['lv']-base)*300);p.append(z);c.append(q['c']);i.append(q['i']+n);n+=len(z)
        p,c,i=map(np.concatenate,(p,c,i));ex=b'';J_={'floors':floors}
        if parts[0]!='1F' and not parts[0].startswith('cafe'):mk=np.load(W/parts[0]/f'{kind}.npz')['m'].tobytes();ex=mk+b'\0'*(-len(mk)%4);J_['side']=1 # 방향 표: 지금 보는 쪽에서 안 보이는 세모는 안 그림
        if parts[0] in D.OPEN:J_['ceil']=3.6
        if kind=='near':
            q=np.load(W/parts[0]/'art.npz')
            if len(q['i']):
                ap=np.stack([q['p'][:,0],q['p'][:,2],-q['p'][:,1]],1).astype('<i2').tobytes();ap+=b'\0'*(-len(ap)%4);small=len(q['p'])<65536
                ex+=ap+q['uv'].astype('<u2').tobytes()+(lambda x:x+b'\0'*(-len(x)%4))(np.round(np.sqrt(q['f'])*255).astype('u1').tobytes())+q['i'].astype('<u2' if small else '<u4').tobytes();J_['art']=[len(q['p']),len(q['i'])]
            ex+=b'\0'*(-len(ex)%4) # 유리 칸도 4의 배수에서 시작(그림 번호 칸 끝을 안 채워 2바이트 밀렸음, 12/25)
            q=np.load(W/parts[0]/'glass.npz')
            if len(q['i']) and len(q['p'])<65536:
                gp=np.stack([q['p'][:,0],q['p'][:,2],-q['p'][:,1]],1).astype('<i2').tobytes();ex+=gp+b'\0'*(-len(gp)%4);ix_=q['i'].astype('<u2').tobytes();ex+=ix_+b'\0'*(-len(ix_)%4);J_['glass']=[len(q['p']),len(q['i'])]
        # 빨강·초록 칠은 4 단계씩(2/255 이하, 안 보임) — 묶은 크기가 줄어듦(12/28). 파랑 끝 두 자리는 겹친 면 층수(zfight_inside)
        js=json.dumps(J_).encode();pp=np.stack([p[:,0],p[:,2],-p[:,1]],1).astype('<i2').tobytes();cc=np.round(np.sqrt(c)*255);cc[:,:2]=np.minimum(np.round(cc[:,:2]/4)*4,252);cc=cc.astype('u1').tobytes();cc+=b'\0'*(-len(cc)%4)
        b=struct.pack('<IIIfIIII',0x36324e49,len(p),len(i),1/300,len(js),0,0,0)+pp+b'\0'*(-len(pp)%4)+cc+(lambda x:x+b'\0'*(-len(x)%4) if ex else x)(i.astype('<u2' if len(p)<65536 else '<u4').tobytes())+ex+js;b=gzip.compress(b,9,mtime=0);(A/f'packs/inside-{name}{suf}.bin').write_bytes(b);out[kind]=(len(i),len(b))
    Image.open(W/parts[0]/'art.png').save(A/f'packs/inside-{name}-art.webp',quality=70,method=6)
    s=(A/'index.html').read_text(encoding='utf8');v='26'+hashlib.md5(b''.join((A/f'packs/inside-{name}{x}').read_bytes() for x in('.bin','-far.bin','.webp','-art.webp'))).hexdigest()[:8]
    m=re.search(r"Object\.assign\(PACK26,(\{[^}]*\})\)/\* 밖에서 보이는 실내[^\n]*\n",s);cur=json.loads(m[1].replace("'",'"')) if m else {};cur['inside-'+name]=v
    line='Object.assign(PACK26,'+json.dumps(cur).replace('"',"'")+')/* 밖에서 보이는 실내 — tools/inside26.py 가 내용대로 적음 */\n'
    if m:s=s[:m.start()]+line+s[m.end():]
    else:j=s.index('const Loader18=');s=s[:j]+line+s[j:]
    (A/'index.html').write_text(s,encoding='utf8');old=A/f'packs/inside-{name}.json';old.unlink(missing_ok=True)
    print(f'  {name}: 가까이 {out["near"]} 멀리 {out["far"]} 바닥 {T.size} {(A/f"packs/inside-{name}.webp").stat().st_size} 그림 {(A/f"packs/inside-{name}-art.webp").stat().st_size} 번호 {v}',flush=True)
def main(a):
    only='--bake' in a;a=[x for x in a if not x.startswith('--')] or ['4F','7F','8F','9F','10F','11F','14F','15F','16F','17F','1F'];todo=[]
    for x in a:todo+=[f'cafe{f}' for f in(4,5,6,7)] if x=='cafe' else [x]
    if not only:D.dump(todo)
    for k in todo:bake(k)
    for x in a:write(x,[f'cafe{f}' for f in(4,5,6,7)] if x=='cafe' else [x])
    st=[str(W/x/'stamp.json') for x in a if (W/x/'stamp.json').exists()]
    if st:import subprocess;subprocess.run(['node',str(A.parents[2]/'tools/inside_fresh_check.cjs'),'--적기',*st],check=True) # 뽑을 때의 진열 지문(문지기가 옛 그림을 잡음)
    print('다음: python3 tools/inside_finish.py',*[x for x in a if x!='cafe'])
if __name__=='__main__':main(sys.argv[1:])
