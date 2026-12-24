#!/usr/bin/env python3
"""1층·지하 1층 벽 윤곽(D.walls)의 짧은 단(두께·자리가 조금 다른 벽끼리 만난 턱)을 한 면으로 맞춘다.
층마다 덧대지 않고 두 층이 같은 함수 하나를 쓴다. 면을 옮기는 거리는 10 cm까지(MAX), 넘으면 옮기지 않고 목록으로 낸다.
휜 벽이 곧은 벽과 만나는 턱은 휜 벽 쪽 2.4 m 동안 조금씩 옮겨 단 없이 잇는다.
  python3 tools/wall_smooth.py [-v] [--write]   (벽 자료가 바뀌면 다시 돌린다. 이미 맞춘 자료에 또 돌려도 됨)
"""
import json,math,re,sys,os
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lab/gpt/a26/packs')
FLOORS={'1F':'floor-1F.js','B1':'market.js'}
MAX=.1001;STEP=.27;TAPER=2.4
def style(k,x,y):
    if k=='1F':
        if 19.45<x<60.36 and 5.2<y<58.1:return 1
        if 29<=x<=51 and y>62:return 2
        return 0
    return 1 if (y<-12 or y>78 or x>76 or x<4) else 0
sub=lambda a,b:(a[0]-b[0],a[1]-b[1])
def unit(a,b):
    d=sub(b,a);l=math.hypot(*d);return (d[0]/l,d[1]/l,l) if l>1e-9 else (0,0,0)
def cross(p,u,q,v):
    d=u[0]*v[1]-u[1]*v[0]
    if abs(d)<.05:return None
    t=((q[0]-p[0])*v[1]-(q[1]-p[1])*v[0])/d
    return (p[0]+u[0]*t,p[1]+u[1]*t)
def steps(R,lim=STEP):
    """(i, 어긋난 거리): i번 변이 나란한 두 변 사이의 짧은 턱"""
    n=len(R);out=[]
    for i in range(n):
        a,b,c,e=R[i-1],R[i],R[(i+1)%n],R[(i+2)%n]
        u,w,v=unit(a,b),unit(b,c),unit(c,e)
        if not(.002<w[2]<=lim and u[2]>.002 and v[2]>.002):continue
        if u[0]*v[0]+u[1]*v[1]<.94:continue
        d=abs((c[0]-b[0])*-v[1]+(c[1]-b[1])*v[0])
        if d<.0035 or abs(u[0]*w[0]+u[1]*w[1])>.8:continue
        out.append((i,d))
    return out
def curve(R,i,s):
    """i번 꼭짓점에서 s 방향으로 휜 벽이 이어지는가"""
    n=len(R);p,q,r=R[i],R[(i+s)%n],R[(i+2*s)%n];u,v=unit(p,q),unit(q,r)
    c=u[0]*v[0]+u[1]*v[1]
    return u[2]<1.2 and .75<c<.99999 and v[2]>.08
def clean(P,L):
    """겹친 점·한 줄 위의 점 정리(면 색이 같은 것만)"""
    ch=True
    while ch and len(P)>3:
        ch=False;n=len(P)
        for i in range(n):
            a,b,c=P[i-1],P[i],P[(i+1)%n];u,v=unit(a,b),unit(b,c)
            if v[2]<.002 or u[2]>0 and L[i-1]==L[i] and abs(u[0]*v[1]-u[1]*v[0])<.0004 and u[0]*v[0]+u[1]*v[1]>0:
                P.pop(i);L.pop(i);ch=True;break
def solve(key,D,room):
    walls=[Polygon(P[0],P[1:]).buffer(0) for P in D['walls']]
    whole=unary_union(walls)
    pts=[]
    for d in D['doors']:
        if d.get('a'):pts+=[tuple(d['a']),tuple(d['b'])]
    pane=[LineString(g[0]) for g in D['glass']]
    gaps=[LineString([d['a'],d['b']]) for d in D['doors'] if d.get('a') and math.dist(d['a'],d['b'])>.3]
    things=[(o,Polygon(o['poly']).buffer(0) if len(o.get('poly') or [])>2 else box(*o['box'])) for o in D['objs'] if o.get('box')]
    tree=STRtree([t[1] for t in things])
    log={'before':0,'after':0,'moved':[],'left':[],'things':[]};W=[]
    faces={}
    for wi,P in enumerate(D['walls']):
        rings=[];orig=walls[wi];others=unary_union([w for j,w in enumerate(walls) if j!=wi and w.distance(orig)<.5])
        for ri,ring in enumerate(P):
            R=[tuple(p) for p in ring];n=len(R)
            L=[(room.get(f'{wi}/{ri}/{k}'),style(key,(R[k][0]+R[(k+1)%n][0])/2,(R[k][1]+R[(k+1)%n][1])/2)) for k in range(n)]
            log['before']+=len(steps(R));dead=set()
            def test(Q,lim=MAX):
                rest=[list(map(tuple,r)) for r in P];rest[ri]=Q
                try:new=Polygon(rest[0],rest[1:])
                except Exception:return '모양'
                if not new.is_valid:return '모양 꼬임'
                if new.difference(orig.buffer(lim+.002,join_style=2)).area>2e-5 or orig.difference(new.buffer(lim+.002,join_style=2)).area>2e-5:return '10 cm 넘음'
                add,cut=new.difference(orig),orig.difference(new)
                if others and new.distance(others)<orig.distance(others)-.02 and new.distance(others)<.02:return '옆 벽과 닿음'
                for g in gaps:
                    if g.buffer(.02,cap_style=2).intersection(add).area>.001:return '문 구멍 좁아짐'
                    for q in (g.coords[0],g.coords[-1]):
                        a=Point(q);
                        if orig.distance(a)<.06 and new.distance(a)>orig.distance(a)+.012:return '문틀 떨어짐'
                for g in pane:
                    for q in (g.coords[0],g.coords[-1]):
                        a=Point(q)
                        if orig.distance(a)<.06 and new.distance(a)>orig.distance(a)+.012:return '유리 끝 떨어짐'
                for z,tag in ((add,'물건 묻힘'),(cut,'물건 뜸')):
                    if z.area<1e-6:continue
                    for k in tree.query(z.buffer(.03)):
                        o,g=things[k]
                        if tag=='물건 묻힘':
                            if g.intersection(add).area>.0008+.012*min(g.length/4,1):return tag+' '+o['label'][:18]
                        elif orig.distance(g)<.03 and new.distance(g)>.03 and max(o['basis'][4:]or[1])<9 if o.get('basis') else False:return tag+' '+o['label'][:18]
                return None
            for _ in range(400):
                S=[s for s in steps(R) if (round(R[s[0]][0],3),round(R[s[0]][1],3)) not in dead]
                if not S:break
                i,d=min(S,key=lambda s:s[1]);n=len(R)
                a,b,c,e=R[i-1],R[i],R[(i+1)%n],R[(i+2)%n];u,v=unit(a,b),unit(c,e)
                cand=[];why=[]
                # 휜 벽 쪽을 조금씩 옮김
                for s,at,to in ((1,(i+1)%n,b),(-1,i,c)):
                    if curve(R,at,s):
                        Q=list(R);dx,dy=to[0]-R[at][0],to[1]-R[at][1];run=0;j=at
                        while run<TAPER:
                            t=run/TAPER;f=1-t*t*(3-2*t);Q[j]=(R[j][0]+dx*f,R[j][1]+dy*f)
                            k=(j+s)%n
                            if k==at or not curve(R,j,s) and run>0:break
                            run+=math.dist(R[j],R[k]);j=k
                        lab=list(L);Q[(i+1)%n]=Q[i];cand.append((d*.2,Q,lab,'휜 벽 이어 붙임',.165))
                # 짧은 쪽 면을 긴 쪽 면에 맞춤
                h=R[(i-2)%n];g=R[(i+3)%n]
                q=cross(h,unit(h,a),c,v)          # a-b 면을 c-e 줄로
                if q and math.dist(q,a)<d*3+.01:
                    Q=list(R);Q[i-1]=q;Q[i]=c
                    cand.append((u[2],Q,list(L),'면 맞춤',MAX))
                q=cross(a,u,e,unit(e,g))
                if q and math.dist(q,e)<d*3+.01:
                    Q=list(R);Q[(i+2)%n]=q;Q[(i+1)%n]=b
                    cand.append((v[2],Q,list(L),'면 맞춤',MAX))
                if d<.03:                          # 휜 벽에 벽이 꽂힌 자리의 1~2 cm 턱: 가운데 한 점으로
                    m=((b[0]+c[0])/2,(b[1]+c[1])/2);Q=list(R);Q[i]=Q[(i+1)%n]=m;cand.append((99,Q,list(L),'가운데 맞춤',MAX))
                done=False
                for w,Q,lab,kind,lim in sorted(cand,key=lambda t:t[0]):
                    if d>lim:why.append('10 cm 넘음');continue
                    x=test(Q,lim)
                    if x:why.append(x);continue
                    clean(Q,lab);R,L=Q,lab
                    log['moved'].append((kind,round(260+b[0],2),round(18-b[1],2),round(d*100,1)));done=True;break
                if not done:
                    dead.add((round(b[0],3),round(b[1],3)));log['left'].append((round(260+b[0],2),round(18-b[1],2),round(d*100,1),' / '.join(sorted(set(why))) or '맞출 면 없음'))
            clean(R,L)
            # 꺾인 모서리에 벽 끝 모가 삐져나온 것: 양쪽 긴 면을 그대로 늘려 만나는 한 점으로
            i=0
            while i<len(R):
                n=len(R)
                for m in (3,2,1):
                    if n<m+4:continue
                    E=[(R[(i+t)%n],R[(i+t+1)%n]) for t in range(m)];ln=[math.dist(*e) for e in E]
                    A,B0,C0,F=R[i-1],R[i],R[(i+m)%n],R[(i+m+1)%n]
                    if max(ln)>.29 or math.dist(A,B0)<.45 or math.dist(C0,F)<.45:continue
                    ua,uc=unit(A,B0),unit(C0,F)
                    q=cross(A,ua,C0,uc)
                    if not q or ua[0]*uc[0]+ua[1]*uc[1]<-.3 or max(math.dist(q,R[(i+t)%n]) for t in range(m+1))>.3:continue
                    if (q[0]-A[0])*ua[0]+(q[1]-A[1])*ua[1]<.2 or (F[0]-q[0])*uc[0]+(F[1]-q[1])*uc[1]<.2:continue
                    # 원래 둥근 모서리(고른 각으로 도는 것)는 그대로
                    tn=[unit(R[(i+t-1)%n],R[(i+t)%n]) for t in range(m+2)]
                    cr=[tn[t][0]*tn[t+1][1]-tn[t][1]*tn[t+1][0] for t in range(m+1)]
                    if m>1 and (min(cr)>0 or max(cr)<0) and max(map(abs,cr))<.6:continue
                    Q=list(R);lab=list(L);Q[i]=q
                    for t in range(1,m+1):Q[(i+t)%n]=None
                    lab=[l for l,z in zip([L[k] if k!=i else L[(i+m)%n] for k in range(n)],Q) if z];Q=[z for z in Q if z]
                    if test(Q):continue
                    log['moved'].append(('모서리 맞물림',round(260+q[0],2),round(18-q[1],2),0));R,L=Q,lab;break
                i+=1
            clean(R,L)
            log['after']+=len(steps(R))
            r=[[round(x,4),round(y,4)] for x,y in R]
            for k,(f,_) in enumerate(L):
                if f is not None:faces[f'{wi}/{ri}/{k}']=f
            rings.append(r)
        W.append(rings)
    # 문 위 벽 두께: 문 양옆 벽의 두 면을 재서 [뒤, 앞](문 방향 기준)으로 적어 둠
    solid=[Polygon(P[0],P[1:]).buffer(0) for P in W];SI=STRtree(solid)
    for d in D['doors']:
        if not d.get('a'):continue
        (x,y),(X,Y)=d['a'],d['b'];w=math.hypot(X-x,Y-y)
        if w<.3:continue
        ux,uy=(X-x)/w,(Y-y)/w;nx,ny=uy,-ux
        if d.get('sv') and nx*d['sv'][0]+ny*d['sv'][1]<0:nx,ny=-nx,-ny
        best=[]
        for px,py in ((x-ux*.05,y-uy*.05),(X+ux*.05,Y+uy*.05)):
            ray=LineString([(px-nx*.25,py-ny*.25),(px+nx*.25,py+ny*.25)])
            for k in SI.query(ray):
                g=solid[k].intersection(ray)
                for h in getattr(g,'geoms',[g]):
                    if h.is_empty or h.length<.05:continue
                    t=sorted((q[0]-px)*nx+(q[1]-py)*ny for q in h.coords)
                    if t[0]<.06 and t[-1]>-.06 and t[-1]-t[0]<.3:best.append((t[0],t[-1]))
        d.pop('wall26',None)
        if best:d['wall26']=[round(max(b[0] for b in best),4),round(min(b[1] for b in best),4)]
    new=unary_union([Polygon(P[0],P[1:]).buffer(0) for P in W])
    log['area']=(round(whole.area,3),round(new.area,3),round(new.symmetric_difference(whole).area,3));log['pts']=(sum(len(r) for P in D['walls'] for r in P),sum(len(r) for P in W for r in P))
    return W,faces,log
if __name__=='__main__':
    for key,name in FLOORS.items():
        path=os.path.join(ROOT,name);src=open(path,encoding='utf8').read()
        at=src.index('const deck={"key":"%s"'%key)+len('const deck=')
        D,end=json.JSONDecoder().raw_decode(src[at:])
        m=re.search(r'const faced24=(\{[^}]*\})',src);room=json.loads(m.group(1)) if m else {}
        W,faces,log=solve(key,D,room)
        print(key,'턱',log['before'],'→',log['after'],'꼭짓점',log['pts'],'벽 넓이',log['area'])
        for t in log['left']:print('  남김',t)
        if '-v' in sys.argv:
            for t in log['moved']:print('  옮김',t)
        if '--write' in sys.argv:
            k=src.index('"walls":',at)+8;_,n=json.JSONDecoder().raw_decode(src[k:])
            out=src[:k]+json.dumps(W,separators=(',',':'))+src[k+n:]
            j=out.index('"doors":',at)+8;_,n=json.JSONDecoder().raw_decode(out[j:])
            out=out[:j]+json.dumps(D['doors'],ensure_ascii=False,separators=(',',':'))+out[j+n:]
            if m:out=out.replace(m.group(1),json.dumps(faces,separators=(',',':')),1)
            open(path,'w',encoding='utf8').write(out)
