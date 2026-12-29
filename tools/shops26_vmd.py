#!/usr/bin/env python3
"""전 층 매장 진열을 한 번에 다시 깔기 (광수 12/27: 매대는 건물 바깥벽 모양을 따라, 왼쪽을 x=40 거울로 오른쪽에 똑같이. 규칙 = 진열 회의 확정본)
  python3 tools/shops26_vmd.py 4F […]          packs/shops26.js 자료 줄에서 그 층만 새로 씀(상품은 지금 것을 옮겨 놓음)
  --보기                                        계산하고 숫자만(안 씀)
집기 번호표 = tools/shops26_items.json, 상품 크기·올리는 법 = tools/shops26_make.py(Shop.fill/place). 이 뒤에 tools/shops26_rest.py
매장마다 손으로 적는 자리 0. 치수는 아래 RULE 하나.
12/28: 문 안쪽 비움이 1.5 m 라 문지기(안쪽 2 m)에 걸리고, 쇼윈도 단에 마네킹을 단 길이보다 많이 올림 → 걸린 자리는 tools/shops26_clear.py 가 옮김.
  door 를 2 m 로 올려 다시 깔아 보니 작은 매장은 행거·평대가 통째로 못 들어가 그대로 둠. 다시 깔면 a26_gate.py 매장 검사 다섯(입구·받침·매대 앞·계산대·뜬 상품)과 shops26_clear.py 의 자리를 꼭 다시 볼 것"""
import subprocess,sys,os,math,json,re,collections,random,itertools
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import shops26_make as mk,shops26_case
from shapely.geometry import Polygon,Point,LineString,box,MultiPolygon
from shapely.ops import unary_union,transform
from shapely.affinity import scale
MAP=mk.MAP;D2=math.pi/180;AX=40.
RULE=dict(aisle=1.0,cross=1.2,front=.92,lane=1.5,lane_s=1.2,door=1.5,till=1.5,small=120,bay=(2.4,2.7,3.0),bay_s=(1.2,1.5,1.8),d=.9)
mirror=lambda g:scale(g,-1,1,origin=(AX,0))
def geoms(g):return [q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and not q.is_empty]
def big(g):return max(geoms(g),key=lambda q:q.area)
def rect(x,y,a,w,d):return Polygon(mk.corners((x,y,a,w,d)))
class Frame:
    """바깥벽 틀: s = 벽을 따라 간 거리(m), q = 벽에서 안쪽으로 들어온 깊이"""
    def __init__(f,ox,oy,R,t0):f.O=(ox,oy);f.R=R;f.t0=t0
    def P(f,s,q):t=f.t0+s/f.R;return f.O[0]+(f.R-q)*math.cos(t),f.O[1]+(f.R-q)*math.sin(t)
    def inv(f,x,y):
        X,Y=x-f.O[0],y-f.O[1];t=(math.atan2(Y,X)-f.t0+math.pi)%(2*math.pi)-math.pi;return t*f.R,f.R-math.hypot(X,Y)
    def flat(f,g):
        """평면 → 편 자리(s,q)"""
        def fn(x,y,z=None):
            r=[f.inv(a,b) for a,b in zip(x,y)];return [v[0] for v in r],[v[1] for v in r]
        return unary_union([transform(fn,p.segmentize(.25)).buffer(0) for p in geoms(g)]) if geoms(g) else Polygon()
    def poly(f,s0,s1,q0,q1):
        n=max(2,int((s1-s0)/.25));S=[s0+(s1-s0)*k/n for k in range(n+1)];return Polygon([f.P(s,q0) for s in S]+[f.P(s,q1) for s in S[::-1]])
SOUTH=Frame(40,24,36,math.pi*1.25);WEST=Frame(2004,48,2000,math.pi);NORTH=Frame(40,-1932,2010,math.pi/2)   # 6시 쪽 반원 / 9시 곧은 벽 / 12시(곧은 줄: 광수 12/27 허락)
def frame_of(p):
    c=p.centroid;return SOUTH if c.y<24 else NORTH if c.y>62 and 25<c.x<55 else WEST
FIX=('fire','ext','window','bench','golf','net','rope','tee','fill')   # 못 옮기는 것
def rooms(F):
    o={}
    for r in MAP[F]['rooms']:
        for x in r['r'][:1]:
            if len(x)>2:
                p=Polygon(x,[h for h in r['r'][1:] if len(h)>2]);p=p if p.is_valid else p.buffer(0);o[r['n']]=big(o[r['n']].union(p)) if r['n'] in o else big(p)
    return o
class Store:
    """매장 하나의 자료(왼쪽 자리로 뒤집어 봄)"""
    def __init__(s,F,zone,R,east):
        s.F,s.zone,s.e=F,zone,east;m=mirror if east else (lambda g:g);s.m=m;s.items=MAP[F]['items'];s.full=m(R[zone]);s.area=R[zone].area
        inner=[R[n] for n in R if n!=zone and R[zone].buffer(.02).contains(R[n])]
        s.hole=[m(q) for q in inner];s.room=big(s.full.difference(unary_union(s.hole)).buffer(0)) if inner else s.full
        s.near=[m(R[n]) for n in R if n!=zone and R[n].distance(R[zone])<.5 and R[n] not in inner]
        s.own={i:q for i,q in s.items.items() if q.get('zone')==zone and 'w' in q and q.get('x') is not None}
        for i,q in s.own.items():
            if q['kind']=='shelf' and '계산대 뒤' in q['label'] and not q.get('staff'):s.own[i]=dict(q,staff=True)
        s.fix=[(i,m(Polygon(q['poly']) if q.get('poly') else rect(q['x'],q['y'],q.get('a') or 0,q['w'],q['d'])),q) for i,q in s.items.items() if q['kind'] in FIX and 'w' in q and q.get('x') is not None and R[zone].buffer(.3).contains(Point(q['x'],q['y']))]
        s.doors=[]
        for d in MAP[F]['doors']:
            p=m(Point(d['x'],d['y']))
            if min(s.full.exterior.distance(p),s.room.exterior.distance(p))>.35:continue
            tx=-d['tx'] if east else d['tx'];s.doors.append(dict(x=p.x,y=p.y,tx=tx,ty=d['ty'],w=d['w'],open='open' in d['name'] or '들어가는' in d['name'],name=d['name']))
        for d in s.doors:
            n=(-d['ty'],d['tx'])
            if not s.room.contains(Point(d['x']+n[0]*.4,d['y']+n[1]*.4)):n=(d['ty'],-d['tx'])
            d['n']=n
        s.gate=[d for d in s.doors if d['open'] and s.room.contains(Point(d['x']+d['n'][0]*.4,d['y']+d['n'][1]*.4))]
def zone_of(d,deep,side=0.):
    return Polygon([(d['x']+d['tx']*u+d['n'][0]*v,d['y']+d['ty']*u+d['n'][1]*v) for u,v in((-d['w']/2-side,-.1),(d['w']/2+side,-.1),(d['w']/2+side,deep),(-d['w']/2-side,deep))])
def runs(C,stores):
    """안쪽 벽을 따라 곧은(또는 고르게 휜) 줄로 나눔 → [[점…]]. 복도 쪽 유리는 front, 짝에 없는 벽은 뺌"""
    ring=C.exterior.segmentize(.1);P=list(ring.coords)[:-1];area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))
    if area<0:P=P[::-1]
    o=[];cur=None;n=len(P)
    def kind(a,b):
        L=math.dist(a,b) or 1e-9;mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2;nx,ny=-(b[1]-a[1])/L,(b[0]-a[0])/L;m=Point(mx,my)
        if any(s.room.exterior.distance(m)>.07 for s in stores):return 'none'
        out=Point(mx-nx*.35,my-ny*.35);back=[any(q.contains(out) for q in s.near+s.hole) or HULL.distance(out)>.01 or HULL.exterior.distance(m)<.3 for s in stores]
        return 'back' if all(back) else 'front' if not any(back) else 'none'
    E=[(P[k],P[(k+1)%n]) for k in range(n)];K=[kind(*e) for e in E];A=[math.atan2(e[1][1]-e[0][1],e[1][0]-e[0][0]) for e in E]
    dif=lambda a,b:abs((a-b+math.pi)%(2*math.pi)-math.pi)
    k0=next((k for k in range(n) if K[k]!=K[k-1] or dif(A[k],A[k-1])>.35),0)
    for j in range(n):
        k=(k0+j)%n
        if cur and cur[0]==K[k] and dif(A[k],cur[2])<.35:cur[1].append(E[k][1]);cur[2]=A[k]
        else:
            if cur:o.append(cur)
            cur=[K[k],[E[k][0],E[k][1]],A[k]]
    o.append(cur);return [(k,LineString(p)) for k,p,_ in o if k!='none' and LineString(p).length>.55]
def spot(line,u0,u1,d,gap=.06):
    """벽 줄의 u0~u1 에 깊이 d 의 네모: 가운데 x,y, 각(앞 = 방 안쪽)"""
    a,b=line.interpolate(u0),line.interpolate(u1);L=math.dist((a.x,a.y),(b.x,b.y)) or 1e-9;tx,ty=(b.x-a.x)/L,(b.y-a.y)/L;nx,ny=-ty,tx
    m=line.interpolate((u0+u1)/2);sag=max(0,((m.x-(a.x+b.x)/2)*nx+(m.y-(a.y+b.y)/2)*ny))
    return (a.x+b.x)/2+nx*(d/2+gap+sag),(a.y+b.y)/2+ny*(d/2+gap+sag),math.atan2(nx,-ny)
def free_runs(line,bad,d,step=.05):
    """벽 줄에서 깊이 d 띠가 bad 에 안 걸리는 구간들"""
    n=int(line.length/step);ok=[]
    for k in range(n):
        x,y,a=spot(line,k*step,(k+1)*step,d);ok.append(not rect(x,y,a,step*.9,d-.02).intersects(bad))
    o=[];s=None
    for k in range(n+1):
        if k<n and ok[k]:s=k if s is None else s
        elif s is not None:o.append((s*step,k*step));s=None
    return o
def pick_till(C,R_,gate,W,D,bad,small):
    """계산대 자리: 입구 맞은편 안쪽 벽, 앞이 입구를 봄(±30°), 방 깊이 60 % 넘는 곳. 입구 앞 곧은 선에 가까울수록 좋음"""
    g=(gate['x'],gate['y']);N_=gate['n'];dep=lambda x,y:(x-g[0])*N_[0]+(y-g[1])*N_[1];far=max(dep(*p) for p in C.exterior.coords);best=(-1e9,None)
    for k,l in R_:
        if k!='back':continue
        for u0,u1 in free_runs(l,bad,.6):
            u=u0
            while u+W<=u1+1e-6:
                x,y,a=spot(l,u,u+W,D,gap=.05);body=rect(x,y,a,W,D);u+=.1
                if not C.buffer(.03).contains(body) or body.intersects(bad):continue
                fx,fy=math.sin(a),-math.cos(a);ex,ey=x+fx*D/2,y+fy*D/2;L=math.dist((ex,ey),g);cs=(fx*(g[0]-ex)+fy*(g[1]-ey))/L;ang=math.degrees(math.acos(max(-1,min(1,cs))))
                q=rect(x+fx*(D/2+RULE['till']/2),y+fy*(D/2+RULE['till']/2),a,W*.9,RULE['till'])
                if q.difference(C).area>.35*q.area:continue
                v=-ang/6-(20 if ang>35 else 0)-(15 if dep(ex,ey)<.5*far or dep(x,y)<.6*far else 0)-abs((ex-g[0])*gate['tx']+(ey-g[1])*gate['ty'])*3.+L*.35-6*(q.intersection(bad).area>.2)
                if v>best[0]:best=(v,(x,y,a,W,D))
    return best[1]
def lay_rows(fr,U,small,area,d,fast=False,wide=0,Ls=None):
    """편 자리에서 줄·칸 깔기. 끝선은 벽에 직각인 한 선, 줄 사이 1.0. → [(줄,s0,s1,q0,q1)]"""
    if U.is_empty:return -99,[]
    x0,q0,x1,q1=U.bounds;best=(-1e9,[])
    per=lambda q:(fr.R-q)/fr.R
    for A in {0:((1.0,1.1),(1.0,.95)),1:((1.2,1.1),(1.2,1.05,1.0)),2:((1.2,1.1),(1.2,1.1))}[wide][small]:
        for o in [k*(.2 if fast else .1) for k in range(0,int((d+A)*(5 if fast else 10)))]:
            rows=[];q=q0+o
            while q+d<=q1+.001:
                st=box(x0-1,q,x1+1,q+d);miss=st.difference(U);iv=[]
                bx=sorted((g.bounds[0],g.bounds[2]) for g in geoms(miss));x=x0-1
                for a,b in bx:
                    if a>x+.05:iv.append((x,a))
                    x=max(x,b)
                if x<x1+1:iv.append((x,x1+1))
                rows.append((q,iv));q+=d+A
            for Lb in Ls or (RULE['bay_s']+RULE['bay'] if small else RULE['bay']):
                pitch=(Lb+RULE['cross'])/per((q0+q1)/2);mm=per((q0+q1)/2)
                for ph in ([-1,-2,-3] if small else [])+[k/8*pitch for k in range(8)][::2 if fast else 1]:
                    out=[];tot=0;pen=0;W=[]
                    for r,(q,iv) in enumerate(rows):
                        m=per(q+d/2);n0=0
                        for a,b in iv:
                            L=(b-a)*m
                            if L<1.2:continue
                            if small and (L<=Lb+1.2+RULE['cross'] or ph<0):
                                n=1 if L<Lb+1.2+RULE['cross'] else max(1,round((L+RULE['cross'])/(Lb+RULE['cross'])));w=(b-a-(n-1)*RULE['cross']/m)/n
                                w=min(w,Lb/m)
                                if Ls and small:w=(math.floor((w*m-.045)/1.232)*1.235+.05)/m   # 8~10층 상품은 1.2 m 칸이 통째
                                if w*m<1.2:continue
                                gap_=0 if n==1 else (b-a-n*w)/(n-1);s0=b-w if ph==-2 and n==1 else (a+b-w)/2 if ph==-3 and n==1 else a
                                for k in range(n):t0=s0+k*(w+gap_);out.append((r,t0,t0+w,q,q+d));tot+=w*m*d;n0+=1;W.append(w*m)
                                continue
                            k=math.floor((a-ph)/pitch)
                            while ph+k*pitch<b:
                                s0,s1=max(a,ph+k*pitch),min(b,ph+k*pitch+Lb/mm);w=(s1-s0)*m;k+=1
                                if w<(1.2 if small else 1.5):continue
                                out.append((r,s0,s1,q,q+d));tot+=w*d;n0+=1;W.append(w*mm/m)
                        pen+=.15*(n0==0)
                    if not small:
                        c=collections.Counter(z[0] for z in out);mx=max(c.values(),default=0);pen+=sum(1.6*(v*2<=mx) for v in c.values())
                    pen+=sum(.4*(w<Lb*.93) for w in W)+.5*(Lb<1.4)
                    v=min(tot,area*.18)-pen-.1*len(out)
                    if v>best[0]:best=(v,out)
    return best
def tills_of(s):
    """계산대 묶음 [(번호, 집기, (옆, 앞, 돌림), 새 폭)] … 통째로 옮김. 기계(셀프·포장대)는 따로. 남는 직원 것은 셋째로"""
    C=[(i,q) for i,q in s.own.items() if q['kind'] in('counter','count','count2')];G=[[(i,q,(0,0,0),None)] for i,q in C];spare=[]
    for i,q in s.own.items():
        if not(q.get('staff') or q['kind'] in('swing','sgate','stool','wicket') or q['kind']=='chair' and '상담' not in q['label']):continue
        o=[(math.dist((q['x'],q['y']),(c[1]['x'],c[1]['y'])),n) for n,c in enumerate(C)]
        if o and min(o)[0]<2.6:n=min(o)[1];G[n].append((i,q,local(C[n][1],q),None))
        else:spare.append(i)
    if s.F=='6F':
        for n,g in enumerate(G):
            c=g[0][1];gt=[t for t in g if t[1]['kind']=='sgate'];sf=[t for t in g if t[1]['kind']=='shelf'][:2];rest=[t for t in g[1:] if t[1]['kind'] not in('sgate','shelf')]
            spare+=[t[0] for t in gt[2:]]+[t[0] for t in g if t[1]['kind']=='shelf'][2:]
            two=gt[:2] or [];W_=sum(t[1]['w'] for t in sf);u=-W_/2;N=[(i,q,(e*(c['w']/2-.035),-c['d']/2-.5,math.pi/2),1.) for (i,q,_,_),e in zip(two,(1,-1))]
            if len(two)==1:N.append((two[0][0],two[0][1],(-(c['w']/2-.035),-c['d']/2-.5,math.pi/2),'본뜸'))
            for i,q,_,_ in sf:N.append((i,q,(u+q['w']/2,-c['d']/2-1.-q['d']/2-.02,0),None));u+=q['w']
            G[n]=[g[0]]+N+rest
    return G,[(i,q) for i,q in s.own.items() if q['kind'] in('self','pack')],spare
def local(c,q):
    a=c.get('a') or 0;X,Y=q['x']-c['x'],q['y']-c['y'];return X*math.cos(a)+Y*math.sin(a),X*math.sin(a)-Y*math.cos(a),(q.get('a') or 0)-a
def back_of(g):
    """계산대 가운데에서 묶음 뒤끝까지, 묶음 반폭"""
    c=g[0][1];b=c['d']/2;w=c['w']/2
    for i,q,(u,v,a),nw_ in g[1:]:
        wd=nw_ if isinstance(nw_,float) else 1. if nw_ else q['w'];h=abs(math.cos(a))*q['d']/2+abs(math.sin(a))*wd/2;W=abs(math.cos(a))*wd/2+abs(math.sin(a))*q['d']/2;b=max(b,-v+h);w=max(w,abs(u)+W)
    return b,w
WALLU=('work2','tailor','locker','sink','sorting','stroller2')
def units(s):
    """매장의 의자·탁자 묶음 → (벽에 붙일 것, 매대 칸에 놓을 것). 하나 = (번호들, 가로, 깊이)"""
    own=s.own;wall=[([i],q['w'],q['d']) for i,q in own.items() if q['kind'] in WALLU];isl=[];used=set()
    for i,q in own.items():
        if q['kind']=='sofa' and ('기다리는' in q['label'] or '보호자' in q['label'] or '1인' in q['label'] or '2인' in q['label']):wall.append(([i],q['w'],q['d']));used.add(i)
        elif q['kind']=='playt':isl.append(([i],q['w'],q['d']))
        elif q['kind']=='foot':wall.append(([i],q['w'],q['d']))
        elif q['kind']=='table':
            c=sorted((math.dist((q['x'],q['y']),(k['x'],k['y'])),j) for j,k in own.items() if k['kind']=='chair' and '상담' in k['label'] and j not in used)[:2];used|={j for _,j in c};isl.append(([i]+[j for _,j in c],1.5,.8))
    B=[i for i,q in own.items() if q['kind']=='sofa' and i not in used]
    while B:
        i=B.pop(0);q=own[i];j=min(B,key=lambda j:math.dist((q['x'],q['y']),(own[j]['x'],own[j]['y'])),default=None)
        if j and math.dist((q['x'],q['y']),(own[j]['x'],own[j]['y']))<1.1 and abs(own[j]['w']-q['w'])<.1:B.remove(j);isl.append(([i,j],q['w'],q['d']+own[j]['d']+.02))
        else:isl.append(([i],q['w'],q['d']))
    wall.sort(key=lambda u:-u[1]);return wall,isl
def low(q):return (q.get('h') or 9)<1.5
def build(F,names,R):
    """짝(왼쪽, 오른쪽) 또는 혼자인 매장 → 왼쪽 자리의 놓을 곳 모음"""
    S=[Store(F,n,R,k==1 or (len(names)==1 and R[n].centroid.x>44)) for k,n in enumerate(names)];full=S[0].full
    for s in S[1:]:full=full.intersection(s.full.buffer(.03))
    full=big(full);cx=full.centroid.x;mid=len(S)==1 and 36<cx<44;gate=dict(S[0].gate[0]) if S[0].gate else None
    ax=gate['x'] if mid and gate else None;flip=(lambda g:scale(g,-1,1,origin=(ax,0))) if mid else None
    area=S[0].area;small=area<RULE['small'];fr=frame_of(full)
    if mid:fr=Frame(ax,fr.O[1],fr.R,fr.t0) if fr is NORTH else Frame(ax,fr.O[1],fr.R,math.pi*1.5)
    holes=[h for s in S for h in s.hole if h.area>.5]
    C=big(full.difference(unary_union(holes)).buffer(0)) if holes else full
    allhole=holes+[flip(h) for h in holes] if mid else holes
    fix=[p.buffer(.05) for s in S for i,p,q in s.fix];dz=[zone_of(d,RULE['door'] if d['open'] else .95,.12) for s in S for d in s.doors]
    bad=unary_union(fix+dz+[h.buffer(.02) for h in holes]);RN=runs(C,S)
    L=dict(F=F,S=S,C=C,full=full,fr=fr,gate=gate,runs=RN,area=area,small=small,mid=mid,ax=ax,flip=flip,note=[],wall=[],till=[],fit=[],rows=[],disc=[],win=[],lowf=[],mirror=[],own=[[] for s in S],holes=holes)
    solid=[]   # 놓은 것들(왼쪽 자리)
    # ① 계산대: 입구 맞은편 안쪽 벽
    T=[tills_of(s) for s in S];g0=[t[0][0] if t[0] else None for t in T];W=max([2*back_of(g)[1]+.06 for g in g0 if g] or [2.4]);D=max([back_of(g)[0]+g[0][1]['d']/2+.02 for g in g0 if g] or [1.9])
    mach=max([len(t[1]) for t in T]);n2=2 if area>150 else 1;pos=None
    if gate:
        for n in range(n2,0,-1):   # 두 곳을 붙일 벽이 입구 맞은편에 없으면 한 곳 + 셀프는 옆 벽
            w=n*W if not mach or n==1 else W+mach*.95+.3
            pos=pick_till(C,RN,gate,w,D,bad,small)
            if pos:
                x,y,a,_,_=pos;off=abs(fr.inv(x,y)[0]-fr.inv(gate['x'],gate['y'])[0])
                if n==1 or off<=2.2:break
        if not pos:L['note'].append('계산대 자리 없음')
    lane=Polygon();tillz=Polygon()
    if pos:
        x,y,a,w,D=pos;c,t=math.cos(a),math.sin(a);n=1 if w<W+.2 else 2;u0=-w/2;L['tillbox']=rect(x,y,a,w,D);solid.append(L['tillbox']);L['tillpos']=pos
        L['till'].append((x+c*(u0+W/2),y+t*(u0+W/2),a,W,D,'계산대'))
        if n==2:L['till'].append((x+c*(u0+W+(w-W)/2),y+t*(u0+W+(w-W)/2),a,w-W,D,'기계' if mach else '계산대'))
        fx,fy=math.sin(a),-math.cos(a);ex,ey=x+fx*(D/2+.05),y+fy*(D/2+.05);tillz=rect(x+fx*(D/2+RULE['till']/2),y+fy*(D/2+RULE['till']/2),a,w,RULE['till']);L['lane_w']=lw=RULE['lane_s'] if area<100 else RULE['lane'];g=(gate['x'],gate['y'])
        lane=LineString([g,(ex,ey)]).buffer(lw/2,cap_style=2).intersection(C);L['off']=fr.inv(ex,ey)[0]-fr.inv(*g)[0]
    elif gate:lane=zone_of(gate,3.,0)
    L['lane']=lane;L['mach']=[]
    if mach and len(L['till'])<2 and pos:
        w=mach*.95;best=(1e9,None);bb=unary_union([bad,tillz.buffer(-.3)]+[p.buffer(.3) for p in solid])
        for k,l in RN:
            if k!='back':continue
            for u0,u1 in free_runs(l,bb,.7):
                u=u0
                while u+w<=u1+.001:
                    x,y,a=spot(l,u,u+w,.75);z=rect(x+math.sin(a)*.85,y-math.cos(a)*.85,a,w,.95);v=math.dist((x,y),pos[:2])+4*z.intersection(lane).area/w
                    if v<best[0] and C.buffer(.05).contains(rect(x,y,a,w,.7)):best=(v,(x,y,a,w,.75))
                    u+=.1
        if best[1]:L['mach']=[best[1]];solid.append(rect(*best[1]));L['front2']=rect(best[1][0]+math.sin(best[1][2])*.85,best[1][1]-math.cos(best[1][2])*.85,best[1][2],w,.95)
        else:L['note'].append('셀프 자리 없음')
    elif len(L['till'])>1 and mach:x,y,a,w,D=L['till'][1][:5];L['mach']=[(x-math.sin(a)*(D/2-.4),y+math.cos(a)*(D/2-.4),a,w,.75)];L['till']=L['till'][:1]
    occ=lambda:unary_union([bad,lane.buffer(-.05),tillz.buffer(-.05)]+[p.buffer(.04) for p in solid])
    # ② 시착실: 짝의 창고가 있는 자리에 먼저(덩어리 자리가 좌우 같아짐), 남는 것은 그 옆이나 가장 안쪽 벽에 같이
    fits=[sorted([(i,q) for i,q in s.own.items() if q['kind']=='fit'],key=lambda t:-t[1]['w']) for s in S];rest=[]
    for n,s in enumerate(S):
        other=[h for m,o in enumerate(S) if m!=n for h in o.hole if h.area>.5]+([flip(h) for h in holes] if mid else []);left=list(fits[n]);mine=unary_union([h.buffer(.02) for h in s.hole]+fix+dz+([L['tillbox']] if pos else []))
        for h in other:
            if not s.room.buffer(.1).contains(h.centroid) or any(h.intersects(q.buffer(.3)) for q in s.hole):continue
            for k,l in runs(s.room,[s]):
                if k!='back' or l.distance(h)>.3 or l.intersection(h.buffer(.25)).length<1.2:continue
                U=[u*.05 for u in range(int(l.length/.05)) if h.buffer(.25).contains(l.interpolate(u*.05))]
                if not U:continue
                u=min(U);e=max(U)+.05
                for it in list(left):
                    w,d=it[1]['w']+.04,it[1]['d'];v=u
                    while v+w<=e+.35:
                        x,y,a=spot(l,v,v+w,d);b=rect(x,y,a,w-.04,d)
                        if not b.intersects(mine) and s.room.buffer(.05).contains(b):break
                        v+=.05
                    else:continue
                    if v-u>.62:L['own'][n].append(('gap',l,u,v))
                    L['own'][n].append(('fit',it[0],x,y,a,it[1]['w'],d,b));u=v+w;left.remove(it)
                if e-u>.62:L['own'][n].append(('gap',l,u,e))
                break
        rest.append(left)
    nf=max(len(r) for r in rest);sizes=[max([r[k][1]['w'] for r in rest if k<len(r)]) for k in range(nf)];deep=[max([r[k][1]['d'] for r in rest if k<len(r)]) for k in range(nf)];L['restfit']=rest
    def score_fit(b,x,y):return math.dist((x,y),(gate['x'],gate['y'])) if gate else 0
    while nf:
        w=sum(sizes)+.04*nf;best=(-1e9,None);dm=max(deep)
        for grp in ([list(range(nf))],[[k] for k in range(nf)]):   # 한 벽에 모두, 안 되면 하나씩
            done=[];tmp=list(solid)
            for ks in grp:
                w=sum(sizes[k]+.04 for k in ks);d=max(deep[k] for k in ks);best=(-1e9,None);bb=unary_union([bad,lane.buffer(-.05),tillz.buffer(-.05)]+[p.buffer(.04) for p in tmp])
                for k,l in RN:
                    if k!='back':continue
                    for u0,u1 in free_runs(l,bb,.6):
                        u=u0
                        while u+w<=u1+.001:
                            x,y,a=spot(l,u,u+w,d);b=rect(x,y,a,w,d);v=None
                            if C.buffer(.04).contains(b) and not b.intersects(bb):
                                v=score_fit(b,x,y)-3*min(u-u0,u1-u-w,.8)-(2.5*min(1.5,min([b.distance(h) for h in holes] or [1.5])))
                                fz=rect(x+math.sin(a)*(d/2+.45),y-math.cos(a)*(d/2+.45),a,w,.9)
                                if fz.intersection(unary_union(tmp) if tmp else Polygon()).area>.1 or fz.difference(C).area>.1:v=None
                            if v is not None and v>best[0]:best=(v,(l,u,ks,b))
                            u+=.1
                if not best[1]:done=None;break
                l,u,ks,b=best[1]
                for k in ks:x,y,a=spot(l,u,u+sizes[k]+.04,deep[k]);z=rect(x,y,a,sizes[k],deep[k]);done.append((k,x,y,a,sizes[k],deep[k],z));tmp.append(z);u+=sizes[k]+.04
            if done:break
        if done:L['fit']=done;solid+=[f[6] for f in done];break
        L['note'].append('시착실 %d칸 가운데 하나 줄임'%nf);nf-=1;sizes=sizes[:-1];deep=deep[:-1]
    # ③ 전신 거울: 시착실 옆 벽
    nm=max(sum(q['kind']=='mirror' for q in s.own.values()) for s in S);fc=[f[6].centroid for f in L['fit']]+[o[7].centroid for o in L['own'][0] if o[0]=='fit']
    for _ in range(min(nm,4 if area>200 else 3 if area>100 else 2)):
        best=(1e9,None);bb=occ()
        for k,l in RN:
            if k!='back':continue
            for u0,u1 in free_runs(l,bb,.3):
                for u in (u0,u1-.7):
                    if u1-u0<.7:continue
                    x,y,a=spot(l,u,u+.7,.1);v=min([Point(x,y).distance(c) for c in fc] or [0])+(0 if u1-u0<1.3 else .4)
                    if v<best[0]:best=(v,(x,y,a))
        if best[1]:x,y,a=best[1];L['mirror'].append(best[1]);solid.append(rect(x,y,a,.62,.12))
    L['wk']=[];WU=[units(s)[0] for s in S]
    for k in range(max(len(u) for u in WU)):
        w=max(u[k][1] for u in WU if k<len(u))+.03;dp=max(u[k][2] for u in WU if k<len(u));best=(1e9,None);bb=unary_union([bad,lane.buffer(-.1),tillz.buffer(-.3)]+[p.buffer(.02) for p in solid])
        for q_,l in RN:
            if q_!='back':continue
            for u0,u1 in free_runs(l,bb,max(.5,dp)):
                for u in (u0,u1-w):
                    if u1-u0<w:continue
                    x,y,a=spot(l,u,u+w,dp);b=rect(x,y,a,w-.02,dp);F_=[f[6].centroid for f in L['fit']];v=min([Point(x,y).distance(c) for c in F_] or [math.dist((x,y),pos[:2]) if pos else 0])
                    if v<best[0] and C.buffer(.05).contains(b):best=(v,(x,y,a,w,dp,b))
        if best[1]:L['wk'].append(best[1]);solid.append(best[1][5])
        else:L['wk'].append(None);L['note'].append('벽 자리 없음(%.1f m)'%w)
    # ④ 벽장: 남은 안쪽 벽 전부, 같은 폭으로 틈 없이
    flex=F in('4F','5F','6F');sd=.5 if F not in('2F','3F') else .6;bb=unary_union([bad,lane.buffer(-.32),tillz.buffer(-.4)]+[p.buffer(.01) for p in solid])
    tot=sum(u1-u0 for k,l in RN if k=='back' for u0,u1 in free_runs(l,bb,sd) if u1-u0>.6);most=max(sum(q['kind']=='shelf' and not q.get('staff') and not (low(q) and '유리 쪽' in q['label']) for q in s.own.values()) for s in S);w0=min(1.27,max(.92,tot/max(1,most)))   # 벽장이 많은 매장은 칸을 조금 좁게
    order=sorted([(l.length,k,l) for k,l in RN if k=='back'],key=lambda t:-t[0]);
    for _,k,l in order:
        bb=unary_union([bad,lane.buffer(-.32),tillz.buffer(-.4)]+[p.buffer(.01) for p in solid])
        for u0,u1 in free_runs(l,bb,sd):
            Len=u1-u0
            if Len<.6:continue
            if flex:
                n=max(1,round(Len/w0));w=Len/n
                if w>1.31:n+=1;w=Len/n
                ws=[w]*n
            else:
                ws=[];r=Len
                for w in(1.2,.9,.6):
                    while r>=w-.005 and (w==1.2 or r<1.2):ws.append(w);r-=w
                    if r<.6:break
                u0+=0 if not ws else r/2 if r<.2 else 0
            u=u0
            for w in ws:
                x,y,a=spot(l,u,u+w,sd);z=rect(x,y,a,w-.004,sd-.02);u+=w
                if C.buffer(.05).contains(z) and not any(z.intersection(q).area>.016 for q in solid):L['wall'].append((x,y,a,w,l,u-w));solid.append(z)
    # ⑤ 복도 유리 쪽: 낮은 장(있는 매장만), 쇼윈도 단
    nlow=max(sum(q['kind']=='shelf' and not q.get('staff') and low(q) and '유리 쪽' in q['label'] for q in s.own.values()) for s in S);nw=3 if area>150 else 2
    fronts=[l for k,l in RN if k=='front'];gz=zone_of(gate,2.2,.35) if gate else Polygon()
    if nlow:
        for l in sorted(fronts,key=lambda l:l.distance(Point(gate['x'],gate['y'])),reverse=True):
            bb=unary_union([occ(),gz])
            for u0,u1 in free_runs(l,bb,.5):
                n=min(nlow,int((u1-u0)/1.2));u=(u0+u1-n*1.2)/2
                for k in range(n):x,y,a=spot(l,u,u+1.2,.5);z=rect(x,y,a,1.19,.5);u+=1.2;nlow-=1;L['lowf'].append((x,y,a));solid.append(z)
    cand=[];bb=unary_union([occ(),gz])
    for l in fronts:
        for u0,u1 in free_runs(l,bb,.95):
            Lw=2.4 if u1-u0>=2.5 else 1.8 if u1-u0>=1.9 else 0
            if not Lw:continue
            m=int((u1-u0+1.2)/(Lw+1.2));pit=(u1-u0)/m
            for k in range(m):cand.append((l,u0+pit*(k+.5)-Lw/2,Lw))
    if mid:
        cand=[];wb=unary_union([bb]+[p.buffer(.85) for p in solid if p.area<.7])
        for l in fronts:
            for Lw in (2.4,2.1,1.8,1.5,1.2):
                for u in [k*.1 for k in range(int(max(0,l.length-Lw)*10)+1)]:
                    x,y,a=spot(l,u,u+Lw,.6,gap=.3);z=rect(x,y,a,Lw,.62)
                    if x<ax and not z.intersects(wb) and not flip(z).intersects(wb) and C.contains(z) and C.contains(flip(z)):cand.append((l,u,Lw))
                if cand:break
            if cand:break
    cand.sort(key=lambda c:math.dist((c[0].interpolate(c[1]).x,c[0].interpolate(c[1]).y),(gate['x'],gate['y'])) if gate else 0)
    for l,u,w in cand[:1 if mid else nw]:
        x,y,a=spot(l,u,u+w,.6,gap=.3);z=fr.poly(fr.inv(x,y)[0]-w/2*fr.R/(fr.R-fr.inv(x,y)[1]),fr.inv(x,y)[0]+w/2*fr.R/(fr.R-fr.inv(x,y)[1]),fr.inv(x,y)[1]-.3,fr.inv(x,y)[1]+.3) if fr is not WEST else rect(x,y,a,w,.6)
        if z.difference(C.buffer(.08)).area>.02:continue
        L['win'].append((x,y,w,z));solid.append(z)
    if mid:L['win']+=[(2*ax-x,y,w,flip(z)) for x,y,w,z in L['win']];solid+=[w[3] for w in L['win'][len(L['win'])//2:]]
    # ⑥ 둥근 진열대(입구 비움 바로 뒤, 큰길 옆)와 ⑦ 줄: 둥근 자리 후보마다 줄을 깔아 보고 가장 잘 차는 것
    nd=2 if area>150 or mid else 1;wallz=unary_union([p.buffer(.9) for p in solid]);R0=C.buffer(-.6-.9);sets=[[]]
    dz2=unary_union(dz+[lane,tillz]+([zone_of(gate,RULE['door'],.3)] if gate else []))
    fitz=[o[7] for own in L['own'] for o in own if o[0]=='fit']
    F0=C.difference(C.exterior.buffer(.9)).difference(unary_union([p.buffer(.9,join_style=2) for p in solid+holes+fitz]+[p.buffer(.9 if p.area>1 else .6) for p in fix])).difference(dz2)
    if mid:F0=F0.intersection(flip(F0)).intersection(box(-9,-99,ax,199))
    U0=fr.flat(F0)
    if gate:
        cand=[]
        for v in [2.15+.2*k for k in range(20)]:
            for u in [sg*(L.get('lane_w',1.2)/2+.65+.25*k) for k in range(14) for sg in(-1,1)]:
                x,y=gate['x']+gate['tx']*u+gate['n'][0]*v,gate['y']+gate['ty']*u+gate['n'][1]*v;p=Point(x,y).buffer(.6,24)
                if mid and x>ax or not R0.contains(Point(x,y)) or p.intersects(wallz) or p.intersection(lane).area>.01 or p.intersects(gz) or p.intersection(tillz).area>.05:continue
                cand.append((v+abs(u),x,y,p))
        cand.sort(key=lambda c:c[0]);sets=[]
        for c in cand[:40]:
            if mid or nd==1:sets.append([c])
            else:sets+=[[c,e] for e in cand[:40] if e[3].distance(c[3])>=1.0 and e[0]>=c[0]][:5]
        sets=sets[:60] or [[]]
    best=(-1e9,None);half=area/(2 if mid else 1);wide=int(F=='6F' or any(q['kind']=='sofa' and '신발' in q['label'] for s in S for q in s.own.values()))
    gl=[sum(q['kind']=='isle' and '진열장' in q['label'] for q in s.own.values())/max(1,sum(q['kind']=='isle' for q in s.own.values())) for s in S] if F=='2F' else [0]
    if max(gl)>.25:wide=2
    if small:sets.append([])
    for d0 in ((RULE['d'],.75) if small else (1.1 if max(gl)>.6 else RULE['d'],)):
        for q in sets:
            U=U0.difference(unary_union([fr.flat(c[3].buffer(.95)) for c in q])) if q else U0
            v,_=lay_rows(fr,U,small,half,d0,True,wide);v+=len(q)*1.6-.12*sum(c[0] for c in q)+.2*(d0>.8)
            if v>best[0]:best=(v,q,U,d0)
    _,q,U,d0=best;L['disc']=[(x,y,p) for _,x,y,p in q];v,rows=lay_rows(fr,U,small,half,d0,False,wide)
    if small and U.area>0:   # 작은 방에 남는 빈 바닥: 같은 방향의 짧은 칸, 안 되면 둥근 것 하나 더(통로는 그대로)
        V=U
        for r,s0,s1,q0,q1 in rows:V=V.difference(box(s0-.95*fr.R/(fr.R-q0),q0-.95,s1+.95*fr.R/(fr.R-q0),q1+.95))
        for _ in range(2):
            hit=None
            for w in (2.4,2.1,1.8,1.5,1.2):
                for d1 in (d0,.75,.6):
                    x0,y0,x1,y1=V.bounds if not V.is_empty else (0,0,0,0)
                    for q in [y0+.05*k for k in range(int(max(0,y1-y0-d1)/.05)+1)]:
                        k=fr.R/(fr.R-q-d1/2)
                        for s_ in [x0+.1*j for j in range(int(max(0,x1-x0-w*k)/.1)+1)]:
                            if V.contains(box(s_+.01,q+.01,s_+w*k-.01,q+d1-.01)):
                                al=min([abs(q+d1/2-(r[3]+r[4])/2) for r in rows]+[abs(s_-r[1]) for r in rows]+[abs(s_+w*k-r[2]) for r in rows]+[9])
                                if hit is None or al<hit[0]:hit=(al,s_,s_+w*k,q,q+d1)
                    if hit:break
                if hit:break
            if not hit:break
            _,a_,b_,q_,e_=hit;n=max([r[0] for r in rows] or [-1])+1;rows.append((n,a_,b_,q_,e_));V=V.difference(box(a_-.95*1.1,q_-.95,b_+.95*1.1,e_+.95))
        if not mid and len(L['disc'])<1 or not rows:
            for v,x,y,p in (cand if gate else []):
                if fr.flat(p).buffer(-.02).difference(V).area<.02:L['disc'].append((x,y,p));break
    if mid:L['disc']+=[(2*ax-x,y,flip(p)) for x,y,p in L['disc']]
    solid+=[q[2] for q in L['disc']];L['free']=F0;L['rows']=[(r,fr.poly(s0,s1,q0,q1),s0,s1,q0,q1) for r,s0,s1,q0,q1 in rows]
    if mid:L['rows']+=[(r,flip(p),-s1,-s0,q0,q1) for r,p,s0,s1,q0,q1 in L['rows']]
    # 한쪽에만 있는 큰 붙박이(골프 시타 칸)의 거울 자리: 다른 쪽 매장은 그 자리에 제 매대를
    L['ownrows']=[[] for s in S]
    for n,s_ in enumerate(S):
        big_=[p for m,o in enumerate(S) if m!=n for i,p,q in o.fix if p.area>6]
        if not big_:continue
        reg=unary_union(big_).buffer(1.3);mine=unary_union([p.buffer(.95) for i,p,q in s_.fix]+[r[1].buffer(.95,join_style=2) for r in L['rows']]+[p.buffer(.9,join_style=2) for p in solid]+[o[7].buffer(.9) for o in L['own'][n] if o[0]=='fit'])
        z=s_.room.difference(s_.room.exterior.buffer(1.45)).intersection(reg).difference(mine).difference(dz2)
        if z.is_empty:continue
        v,rr=lay_rows(fr,fr.flat(z),1,area,RULE['d']);k=max([r[0] for r in L['rows']] or [0])+1;L['ownrows'][n]=[(k+r,fr.poly(s0,s1,q0,q1),s0,s1,q0,q1) for r,s0,s1,q0,q1 in rr]
    # ⑧ 점원 자리: 입구 맞이(안 2 m, 큰길 옆 1.4 m) · 시착실 앞 · 줄 끝에서 도는 사람. 계산대 안은 사람 자료가 계산대에서 뽑음
    U_=unary_union(solid+[r[1] for r in L['rows']]);ok_=lambda x,y,g=.42:C.contains(Point(x,y).buffer(g)) and U_.distance(Point(x,y))>=g;L['staff']=[]
    walk=C.buffer(-.27).difference(U_.buffer(.27));main_=max(geoms(walk),key=lambda g:g.area) if geoms(walk) else walk
    def stay(q):   # 사람이 서 있어도 옆으로 지나갈 길이 남나
        z=main_.difference(Point(q).buffer(.56));a=[g.area for g in geoms(z)];return bool(a) and sum(a)-max(a)<.25
    if gate:
        c_=[(gate['x']+gate['tx']*u*sg+gate['n'][0]*v,gate['y']+gate['ty']*u*sg+gate['n'][1]*v) for v in (2.,1.8,2.2,2.5,1.6) for u in (1.4,1.6,1.2,1.8) for sg in (1,-1)]
        z=next((q for q in c_ if ok_(*q) and stay(q)),None)
        if z:L['staff'].append((*z,-gate['n'][0],-gate['n'][1],'맞이'))
        far=lambda q:all(math.dist(q,t[:2])>3.5 for t in L['staff'])
        if area>=100:
            F_=[f[6] for f in L['fit']] or ([L['tillbox']] if pos else []);best=(9e9,None);x0,y0,x1,y1=C.bounds;grid=[(x0+.25*i,y0+.25*j) for i in range(int((x1-x0)*4)) for j in range(int((y1-y0)*4))]
            for q in grid:
                if F_ and ok_(*q) and far(q):
                    v=abs(unary_union(F_).distance(Point(q))-.75)+.02*math.dist(q,g if pos else q)
                    if v<best[0] and stay(q):best=(v,q)
            if best[1]:c0=unary_union(F_).centroid;d_=math.dist(best[1],(c0.x,c0.y)) or 1;L['staff'].append((*best[1],(best[1][0]-c0.x)/d_,(best[1][1]-c0.y)/d_,'시착실'))
            for k in range(1 if 150<=area<250 else 2 if area>=250 else 0):   # 줄 끝 통로가 만나는 넓은 곳
                best=(-1,None)
                for q in grid:
                    if ok_(*q,.45) and far(q) and not lane.contains(Point(q)):
                        v=min(U_.distance(Point(q)),.8)*3+min(2.5,min(math.dist(q,t[:2]) for t in L['staff'])*.25)
                        if v>best[0] and stay(q):best=(v,q)
                if best[1]:L['staff'].append((*best[1],-gate['n'][0],-gate['n'][1],'순회'))
    L['solid']=solid;isl=sum(p[1].area for p in L['rows'])+sum(q[2].area for q in L['disc']);back=sum(l.length for k,l in RN if k=='back')
    L['num']=dict(넓이=round(area),줄=len({r[0] for r in L['rows']}),매대=len(L['rows']),둥근=len(L['disc']),덮음=round(100*isl/C.area,1),벽장=len(L['wall']),시착=len(L['fit']),단=len(L['win']),낮은장=len(L['lowf']),계산대=[t[5] for t in L['till']],큰길어긋=round(L.get('off',9),1))
    return L
HULL=None
def pairs(F):
    global HULL
    R=rooms(F);HULL=unary_union(list(R.values())).convex_hull;Z=[]
    for n in R:
        if any(q.get('zone')==n and isinstance(q['kind'],str) and q['kind'] in('counter','count','count2') for q in MAP[F]['items'].values()):Z.append(n)
    o=[];used=set()
    for n in sorted(Z,key=lambda n:R[n].centroid.x):
        if n in used:continue
        used.add(n);t=mirror(R[n]);m=next((k for k in Z if k not in used and t.intersection(R[k]).area>.8*t.union(R[k]).area),None)
        if m:used.add(m);o.append([n,m])
        else:o.append([n])
    return R,o
KIND={'행거':('rail',1.45,.7),'유리장':('case2',.95,1.1),'큰평대':('fan',.75,None),'평대':('fan',.75,None),'낮은평대':('fan',.45,None)}
def windows(P,F,n):
    """마네킹 단·전시 단을 유리 앞 n 자리에 고르게. 모자란 자리는 마네킹을 더 세우지 않고(세모가 무거움) 평대 상품 한 벌"""
    I=MAP[F]['items'];L=P['마네킹']+P['단'];w=[[] for _ in range(n)];z=[0]*n
    wd=lambda i:(lambda c:max(q['b'][3] for q in c)-min(q['b'][0] for q in c) if c else I[str(i)]['w'])(mk.clusters(F,i))
    for i in sorted(L,key=lambda i:-wd(i)):k=z.index(min(z));w[k].append(i);z[k]+=wd(i)+.05
    for k in range(n):
        if not w[k]:
            q=next((P[a] for a in('평대','낮은평대','큰평대') if len(P[a])>2),None)
            if q:w[k]=[q.pop(min(range(len(q)),key=lambda j:I[str(q[j])]['w']*I[str(q[j])]['d']))]
            else:
                c=[i for a in('평대','낮은평대','큰평대') for i in P[a]] or L
                if c:w[k]=[-min(c,key=lambda i:len(mk.clusters(F,i)))]
    return w
WANT={'2F':.57,'3F':.68,'4F':.58,'5F':.75,'6F':.5};IDN2={}   # 매대 윗면이 상품으로 덮이는 몫(고치기 전 층마다 잰 값에 맞춤)
KEEP={('2F',223),('3F',317)}   # 상품 그림 본보기로 쓰는 칸(goods40A)
def put(D,L,n,idn):
    """매장 하나: 지금 상품을 새 자리에. L = 왼쪽 자리의 놓을 곳, n = 짝의 몇째(1 = 오른쪽, 거울)"""
    s=L['S'][n];F=s.F;zone=s.zone;own=s.own;m=(lambda x,y,a:(round(2*AX-x,3),round(y,3),round(-a%(2*math.pi),4))) if s.e else (lambda x,y,a:(round(x,3),round(y,3),round(a%(2*math.pi),4)))
    P=mk.sort_(F,zone);iso=[i for i,q in own.items() if q['kind'] in('isle','stage','win')];fr=L['fr'];rep=[];rm=[];W={}
    def island(whole,once=False):
        nonlocal P
        P=mk.sort_(F,zone,skip=whole);sh=mk.Shop(F,zone,zone,take=iso);sh.r=[];sh.A=0
        P0=P['마네킹']+P['단'] if not L['win'] else []
        if L['win'] and not any(P[k] for k in('유리장','행거','큰평대','평대','낮은평대')):   # 섬 상품이 없는 매장: 남는 전시 단을 칸에
            z=P['마네킹']+P['단'];n_=len(L['win']);P0=[None]*len(L['disc'])+z[n_:];P['마네킹']=[];P['단']=z[:n_]
        # 종류 나누기: 몇 개 안 되는 종류는 이웃에 섞음
        G={k:list(P[k]) for k in('행거','유리장','큰평대','평대','낮은평대') if P[k]}
        if '큰평대' in G:G['평대']=G.pop('큰평대')+G.get('평대',[])
        P['평대']=G.get('평대',[]);wins=windows(P,F,len(L['win'])) if L['win'] else [];G={k:v for k,v in G.items() if v}
        if not L['win'] and P['마네킹']+P['단']:   # 쇼윈도 자리가 없으면 원형 단에
            L_=P['마네킹']+P['단']
        else:L_=[]
        sh.src={};sh.idn=idn
        tw=lambda k:sum(sum(b[2]-b[1]+.02 for b in sh.blocks(i,k=='행거')) for i in G[k])/(2 if k=='유리장' else 1)
        for k in [k for k in('낮은평대','유리장') if k in G]:
            if tw(k)<1.8 and len(G)>1 and '평대' in G:G['평대']+=G.pop(k)
        rows=sorted(L['rows']+L['ownrows'][n],key=lambda r:(r[0],r[2]));org=[]
        IU=[([str(i)],own[str(i)]['w'],own[str(i)]['d']) for i in (P0[len(L['disc']):] if P0 else []) if i]+units(s)[1];talk=[];t0=L['till'][0][:2] if L['till'] else (0,0)
        while IU and rows:
            r=min(rows,key=lambda r:(r[0]*2+math.dist(fr.P((r[2]+r[3])/2,(r[4]+r[5])/2),t0)));w=(r[3]-r[2])/fr.R*(fr.R-(r[4]+r[5])/2);got=[];z=0
            while IU and z+IU[0][1]<=w+.35:got.append(IU.pop(0));z+=got[-1][1]+.12
            if not got:break
            rows.remove(r);talk.append((r,got))
        lostu=IU
        for i in whole:
            q=own[str(i)];z=[r for r in rows if (r[3]-r[2])/fr.R*(fr.R-(r[4]+r[5])/2)>=max(q['w'],q['d'])-.1] or rows
            if not z:continue
            r=min(z,key=lambda r:r[3]-r[2]);rows.remove(r);org.append((i,r))
        need={k:tw(k) for k in G};cap=sum((r[3]-r[2]) for r in rows) or 1;T=sum(need.values()) or 1;ks=[k for k in('행거','유리장','평대','낮은평대') if k in G];lim=[];c=0
        for k in ks:c+=need[k]/T*cap;lim.append(c)
        seq=[];c=0
        for r in rows:
            c+=(r[3]-r[2])/2;seq.append(ks[min(len(ks)-1,next((j for j,v in enumerate(lim) if c<=v+1e-6),len(ks)-1))]) if ks else seq.append(None);c+=(r[3]-r[2])/2
        ln=lambda t:rows[t][3]-rows[t][2]
        for j in sorted({r[0] for r in rows}):   # 한 줄은 한 종류(그 종류 자리가 크게 줄면 섞어 둠)
            ix=[t for t,r in enumerate(rows) if r[0]==j];maj=collections.Counter(seq[t] for t in ix).most_common(1)[0][0]
            if any(k!=maj and sum(ln(t) for t in ix if seq[t]==k)>.4*sum(ln(t) for t in range(len(rows)) if seq[t]==k) for k in {seq[t] for t in ix}):continue
            for t in ix:
                if len({seq[u] for u in range(len(rows)) if u not in ix}|{maj})>=len(ks):seq[t]=maj
        for t,k in enumerate(ks):
            if k not in seq and seq:seq[[0,len(seq)//2,len(seq)-1][min(2,t)]]=k
        for (j,p,s0,s1,q0,q1),k in zip(rows,seq):
            if not k:continue
            K,h,d=KIND[k];d=d or round(q1-q0,3);q=(q0+q1)/2;rr=fr.R-q;x,y=fr.P((s0+s1)/2,q);a=math.atan2(fr.O[0]-x,-(fr.O[1]-y));w=(s1-s0)/fr.R*(rr-d/2);X,Y,A=m(x,y,a);f=sh.add(K,X,Y,A,round(w,3),d,h,round(rr+d/2,3),None,pool=k)
        for (x,y,w,p),src in zip(L['win'],wins):
            q=fr.inv(x,y)[1];rr=fr.R-q;a=math.atan2(fr.O[0]-x,-(fr.O[1]-y));X,Y,A=m(x,y,a);sh.add('win',X,Y,A,round(w*(rr-.3)/rr,3),.6,.4,round(rr+.3,3),None,src=src)
        main=max((k for k in G if k!='행거'),key=lambda k:need[k],default='행거' if '행거' in G else None)
        for n_,(x,y,p) in enumerate(L['disc']):
            X,Y,A=m(x,y,0)
            if n_<len(L_):sh.add('podium',X,Y,0,1.2,1.2,.3,0,None,src=[L_[n_]],face=mk.DOORFACE(sh));continue
            if main:sh.add('discGlass' if main=='유리장' else 'discRail' if main=='행거' else 'disc2',X,Y,0,1.2,1.2,1.1 if main=='유리장' else 1.35 if main=='행거' else .9 if main=='평대' else .6,0,None,few=main)
        dense_=sh.dense
        def dense(ids,**k):   # 성긴 매대 채우기(12/27: 4층 3D 사진에서 상품이 듬성듬성). 번호는 4000번대 따로 = 다른 본뜬 집기 번호가 안 밀림
            keep=sh.idn;sh.idn=idn2
            try:dense_(ids,WANT.get(F,.5),most=8)
            finally:sh.idn=keep
        idn2[0]=k2_;sh.dense=dense;sh.idn2=idn2
        sh.fill(G,idn,once)
        for r,got in talk:
            qm=(r[4]+r[5])/2;W0=sum(g[1]+.12 for g in got)-.12;u=-W0/2;mid_=(r[2]+r[3])/2
            for ids,w,d in got:
                c=u+w/2;u+=w+.12;x,y=fr.P(mid_+c*fr.R/(fr.R-qm)*(-1),qm);a=math.atan2(fr.O[0]-x,-(fr.O[1]-y));q0_=own[ids[0]]
                if q0_['kind']=='table':
                    sh.it[ids[0]]=[*m(x,y,a)]
                    for k,j in enumerate(ids[1:]):
                        e=1 if k==0 else -1;X,Y=x+e*math.cos(a)*.56,y+e*math.sin(a)*.56;c_=own[j];was=math.atan2(q0_['y']-c_['y'],q0_['x']-c_['x']);X,Y,_=m(X,Y,0);tx,ty,_=sh.it[ids[0]];now=math.atan2(ty-Y,tx-X);sh.it[j]=[X,Y,round(((c_.get('a') or 0)+now-was)%(2*math.pi),4)]
                elif len(ids)==2:
                    for e,j in((1,ids[0]),(-1,ids[1])):h=own[j]['d']/2+.01;sh.it[j]=[*m(x+math.sin(a)*h*e,y-math.cos(a)*h*e,a+(math.pi if e<0 else 0))]
                else:sh.it[int(ids[0]) if ids[0].isdigit() else ids[0]]=[*m(x,y,a)]
        sh.lostu=[i for g in lostu for i in g[0]]
        for i,r in org:
            q=own[str(i)];qm=(r[4]+r[5])/2;x,y=fr.P((r[2]+r[3])/2,qm);sh.it[i]=[*m(x,y,math.atan2(fr.O[0]-x,-(fr.O[1]-y)))]
        return sh,seq
    P=None;k0=idn[0];whole=[];idn2=IDN2.setdefault(F,[4000]);k2_=idn2[0]
    for _ in range(4):
        idn[0]=k0;sh,seq=island(whole)
        if sh.left:idn[0]=k0;sh,seq=island(whole,True)
        new=[i for i in sh.left if i not in whole and max(q['b'][4] for q in sh.cl(i))-min(q['b'][1] for q in sh.cl(i))>.93]   # 깊어서 못 올라간 것만 몸통째
        if not new:break
        whole+=new
    if sh.left:rep.append('못 올린 상품 %s'%sh.left)
    if whole:rep.append('몸통째 놓은 것 %s'%whole)
    rm+=[int(i) for i in sh.lostu]
    # 섬·쇼윈도에서 빠진 집기(본뜬 것만 놓인 경우는 없음)
    for i in iso:
        if int(i) not in sh.it and i not in sh.it:rm.append(int(i))
    def move(i,x,y,a,w=None,keep=False):
        X,Y,A=m(x,y,a);sh.it[i]=[X,Y,A]
        if w:W[i]=round(w,3)
    def dup(i,near=None):
        idn[0]+=1;sh.nw.append([idn[0],int(i),int(near or sh.near)]);return idn[0]
    WU_,IU_=units(s)
    # 계산대 묶음
    TG,MC,SP=tills_of(s);rm+=[int(i) for i in SP if i.isdigit()]
    for k,t in enumerate(L['till']):
        x,y,a,w,Dp,_=t;fx,fy=math.sin(a),-math.cos(a);src=TG[k] if k<len(TG) else None;cp=src is None
        if cp:src=TG[0] if TG else None
        if not src:rep.append('계산대 없음');continue
        bk=back_of(src)[0];cx,cy=x+fx*(bk-Dp/2),y+fy*(bk-Dp/2);X,Y,A=m(cx,cy,a);c0=src[0][1]
        for i,q,(u,v,da),nw_ in src:
            j=dup(i) if cp or nw_=='본뜸' else int(i)
            if nw_:W[j]=1.
            sh.it[j]=[round(X+u*math.cos(A)+v*math.sin(A),3),round(Y+u*math.sin(A)-v*math.cos(A),3),round((A+da)%(2*math.pi),4)]
    for g in TG[len(L['till']):]:rm+=[int(t[0]) for t in g]
    for x,y,a,w,Dp in L['mach'][:1]:
        MM=MC or next((tills_of(o)[1] for o in L['S'] if tills_of(o)[1]),[])
        for k,(i,q) in enumerate(MM):
            u=(k-(len(MM)-1)/2)*.95;bk=Dp/2-q['d']/2;move(int(i) if MC else dup(i,sh.near),x+u*math.cos(a)-math.sin(a)*bk,y+u*math.sin(a)+math.cos(a)*bk,a)
    if not L['mach']:rm+=[int(i) for i,q in MC]
    # 시착실·거울
    for o in L['own'][n]:
        if o[0]=='fit':move(int(o[1]),*o[2:5])
    left=list(L['restfit'][n]);allf=[i for i,q in own.items() if q['kind']=='fit']
    for k,x,y,a,w,d,z in L['fit']:
        c=next((t for t in left if abs(t[1]['w']-w)<.05),left[0] if left and left[0][1]['w']<=w+.05 else None)
        if c:left.remove(c);i=int(c[0]);q=c[1]
        else:
            z_=[i for i in allf if own[i]['w']<=w+.05] or [i for o in L['S'] for i,q in o.own.items() if q['kind']=='fit' and q['w']<=w+.05]
            if not z_:continue
            i=dup(z_[0]);q=s.items[str(z_[0])]
        bk=(d-q['d'])/2;move(i,x-math.sin(a)*bk,y+math.cos(a)*bk,a)
    rm+=[int(t[0]) for t in left];MI=[i for i,q in own.items() if q['kind']=='mirror']
    for k,(x,y,a) in enumerate(L['mirror']):
        if not MI:break
        i=int(MI[k]) if k<len(MI) else dup(MI[0]);q=s.items[MI[min(k,len(MI)-1)]];bk=(.1-q['d'])/2;move(i,x-math.sin(a)*bk,y+math.cos(a)*bk,a)
    rm+=[int(i) for i in MI[len(L['mirror']):]]
    rm+=[int(i) for i,q in own.items() if q['kind']=='part']
    # 벽장: 지금 놓인 차례대로 새 칸에, 모자라면 본뜸(멀리 떨어진 것끼리)
    c=s.full.centroid;ang=lambda x,y:math.atan2(y-c.y,x-c.x);sd=.6 if F in('2F','3F') else .5
    mx=lambda q:2*AX-q['x'] if s.e else q['x'];SH=sorted([(ang(mx(q),q['y']),i,q) for i,q in own.items() if q['kind']=='shelf' and not q.get('staff') and not (low(q) and '유리 쪽' in q['label'])],key=lambda t:t[:1]+(int(t[1]),))
    LW=[i for i,q in own.items() if q['kind']=='shelf' and not q.get('staff') and low(q) and '유리 쪽' in q['label']]
    flex=F in('4F','5F','6F');gap=[];short=len(SH)-len(L['wall'])
    if short>0:
        isl_=unary_union([r[1] for r in L['rows']+L['ownrows'][n]]+[q[2] for q in L['disc']]+[w[3] for w in L['win']]);block=unary_union([p.buffer(.05) for i,p,q in s.fix]+[z[7].buffer(.01) for z in L['own'][n] if z[0]=='fit']+[zone_of(d,1.5 if d['open'] else .95,.12) for d in s.doors]+[h.buffer(.02) for h in s.hole]+[p.buffer(.01) for p in L['solid']]+[L['lane'].buffer(-.32)]+[isl_.buffer(.84)])
        for k_,l in sorted(runs(s.room,[s]),key=lambda t:-t[1].length):
            if k_!='back':continue
            for a0,a1 in free_runs(l,block,sd):
                Len=a1-a0
                if Len<.6 or short<=0:continue
                if flex:k=max(1,round(Len/1.1));ws=[min(1.3,Len/k)]*k
                else:
                    ws=[]
                    while Len>=.6:ws.append(1.2 if Len>=1.2 else .9 if Len>=.9 else .6);Len-=ws[-1]
                for w in ws:
                    if short<=0:break
                    x,y,a_=spot(l,a0,a0+w,sd);a0+=w;z=rect(x,y,a_,w-.01,sd-.02)
                    if s.room.buffer(.05).contains(z):gap.append((x,y,a_,w));short-=1;block=block.union(z)
    slot=sorted([(ang(x,y),x,y,a,w) for x,y,a,w,*_ in L['wall']]+[(ang(x,y),x,y,a,w) for x,y,a,w in gap]);flex=F in('4F','5F','6F')
    for k,z in enumerate(L['wk']):
        U_=WU_[k] if k<len(WU_) else None
        if not z:
            if U_:rm+=[int(i) if i.isdigit() else i for i in U_[0]]
            continue
        x,y,a,w,d_,_=z
        if U_:i=U_[0][0];q=own[i];bk=(d_-q['d'])/2;move(int(i) if i.isdigit() else i,x-math.sin(a)*bk,y+math.cos(a)*bk,a)
        elif w<=1.35:slot.append((ang(x,y),x-math.sin(a)*(d_-sd)/2,y+math.cos(a)*(d_-sd)/2,a,w if F in('4F','5F','6F') else min((1.2,.9,.6),key=lambda v:(v>w,w-v))));slot.sort()
    N=len(slot);use=[]
    if SH:
        if flex:
            use=[SH[k*len(SH)//N] if len(SH)>=N else SH[k%len(SH)] for k in range(N)] if N else []
            light=[t for t in SH if '행거' not in t[2]['label'] and '골프' not in t[2]['label']] or SH
            if len(SH)<N:   # 같은 것이 이웃하지 않게: 원래 것은 고르게, 사이에 본뜬 것
                at={round(k*N/len(SH)):SH[k] for k in range(len(SH))};z=len(SH)//2;use=[]
                for k in range(N):
                    if k in at:use.append((at[k],False))
                    else:use.append((light[z%len(light)],True));z+=1
            else:use=[(u,False) for u in use]
        else:
            pool=list(SH)
            for _,x,y,a,w in slot:
                c_=[t for t in pool if abs(t[2]['w']-w)<.06]
                if c_:use.append((c_[0],False));pool.remove(c_[0])
                else:
                    c_=[t for t in SH if abs(t[2]['w']-w)<.06 and '행거' not in t[2]['label']] or [t for t in SH if abs(t[2]['w']-w)<.06];use.append((c_[len(use)%len(c_)],True) if c_ else None)
    done=set()
    for z,u in zip(slot,use):
        if not u:continue
        (_,i,q),cp=u;_,x,y,a,w=z;j=dup(i) if cp else int(i);bk=(sd-q['d'])/2;move(j,x-math.sin(a)*bk,y+math.cos(a)*bk,a,w-.004 if flex else None);done.add(i)
        if cp and F in('2F','3F'):
            X,Y,A=sh.it[j];sh.gr[str(j)]={g[0]:[X,Y,A,0,0,0] for g in mk.LOTS[F].get(str(i),[])}
    lost=[t[1] for t in SH if t[1] not in done];rm+=[int(i) for i in lost]
    for k,(x,y,a) in enumerate(L['lowf']):
        if LW:i=int(LW[k]) if k<len(LW) else dup(LW[k%len(LW)]);q=s.items[LW[k%len(LW)]];bk=(.5-q['d'])/2;move(i,x-math.sin(a)*bk,y+math.cos(a)*bk,a)
    rm+=[int(i) for i in LW[len(L['lowf']):]]
    n0=len(D['fx']);sh.data(D);
    for f in D['fx'][n0:]:
        if f.get('R',0)>500:f.pop('R')
    rm=[i for i in dict.fromkeys(rm) if (F,i) not in KEEP]
    D.setdefault('w',{}).update({str(k):v for k,v in W.items()});D.setdefault('rm',[]).extend(rm)
    for x,y,fx,fy,k in L['staff']:
        X,Y,_=m(x,y,0);D.setdefault('staff',[]).append([X,Y,round(math.atan2(-fx if s.e else fx,-fy),3),k,next((q['room'] for i,q in own.items() if q['kind'] in('counter','count','count2')),zone)])
    lots=sum(len(v) for v in sh.gr.values());hung=sum(1 for i in rm if str(i) in own and own[str(i)]['kind']=='shelf')
    print('   ',zone,'칸',collections.Counter(seq),'벽장 %d칸/%d개'%(N,len(SH)),'본뜸',len(sh.nw),'상품묶음',lots,'뺀 것',[(i,s.items[str(i)]['label'][:8]) for i in rm],rep,sh.note)
    return sh
def sketch(F,LL,R,out,S=26):
    from PIL import Image,ImageDraw,ImageFont;import glob
    ff=[f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'CJK' in f and 'Bold' in f][0];x0,y0,x1,y1=HULL.bounds;x0-=.5;x1+=.5;y0-=.5;y1+=.5;im=Image.new('RGB',(int((x1-x0)*S),int((y1-y0)*S)),'white');g=ImageDraw.Draw(im);T=lambda p:((p[0]-x0)*S,(y1-p[1])*S)
    def f(p,c,o='#333333'):
        for q in geoms(p):g.polygon([T(v) for v in q.exterior.coords],fill=c,outline=o)
    for n,p in R.items():f(p,'#f0f0f0','#888888')
    for L in LL:
        for n,s in enumerate(L['S']):
            m=s.m;f(m(s.room),'#fffdf4')
            for h in s.hole:f(m(h),'#e4e4e4')
            f(m(L['lane']),'#e8f6e0','#c0e0b0')
            f(m(L['free']),'#fff0c0','#eed080')
            for w in L['wall']:f(m(rect(*w[:3],w[3],.5)),'#bfbfbf')
            for w in L['lowf']:f(m(rect(*w,1.2,.5)),'#dcdcdc')
            for q in L['fit']:f(m(q[6]),'#c9c9ea')
            for o in L['own'][n]:
                if o[0]=='fit':f(m(o[7]),'#b0b0e8')
            for w in L['win']:f(m(w[3]),'#9fd8b8')
            for w in L['disc']:f(m(w[2]),'#f0963c')
            for t in L['till']:f(m(rect(*t[:5])),'#55aa55' if t[5]=='계산대' else '#99cc77')
            for t in L['mach']:f(m(rect(*t)),'#99cc77')
            for q in L['mirror']:f(m(rect(*q,.6,.1)),'#33bbee')
            for r in L['rows']+L['ownrows'][n]:f(m(r[1]),'#f0963c','#663300')
            for i,p,q in s.fix:f(m(p),'#ff4040')
            for d in s.doors:g.line([T(m(Point(d['x']+d['tx']*d['w']*k,d['y']+d['ty']*d['w']*k)).coords[0]) for k in(-.5,.5)],fill='#119933' if d['open'] else '#cc6600',width=4)
    im.save(out)
def upper_pools():
    """8~10층 섬 상품 모음: 앞 도구(shops26_plan.py)의 L_·M_ 줄에서 그대로 읽음"""
    t=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shops26_plan.py')).read();o={}
    t=re.sub(r"(?m)^(def [LM]_\(F,zone,name,pools,[^\n]*:)\n",r"\1\n    POOLS[(F,zone)]=(name,pools);return\n",t);g=dict(mk.__dict__,POOLS=o,SHOPS=[]);exec(t,g);return o
def stands(F,skip,r):
    """8~10층에서 사람이 서는 자리(놀이·계산 직원): 섬이 막지 않게. 섬에 딸린 자리는 섬과 같이 옮겨지므로 뺌"""
    t=subprocess.run(['git','show',f'190d43333:lab/gpt/a26/packs/moments17-{F}.js'],cwd=os.path.dirname(os.path.abspath(__file__)),capture_output=True,check=True).stdout.decode();d=json.JSONDecoder().raw_decode(t[t.index('const D=')+8:])[0];j=t.index('const approaches38=')
    ap={int(a):(float(x),float(z)) for a,x,z in re.findall(r'\[(\d+),\[([\d.-]+),([\d.-]+)\]\]',t[j:t.index('\n',j)])};o=[]
    for s in d['slots']:
        for p in s['places']:
            if str(p['id']) not in skip:x,z=ap.get(p['i'],(p['x'],p['z']));o.append(Point(x-260,18-z).buffer(r))
    return o
def tills8(F):   # 계산대마다 직원·손님이 서는 자리
    t=json.loads(subprocess.run(['git','show',f'190d43333:lab/people/floors/{F}.json'],cwd=os.path.dirname(os.path.abspath(__file__)),capture_output=True,check=True).stdout)['F']['counters']
    return [Point(p[0]-260,18-p[1]).buffer(r) for c in t for p,r in ((c['staff'],.55),(c['counter'],.5))]
def upper(F,names,R,PO,D,idn,lv=0):
    """8~10층: 벽장·계산대·가구 장면은 그대로 두고 섬만 바깥벽과 나란한 줄로(네모 방은 곧은 매대). 짝은 거울 자리에서 앞에서부터"""
    has=[n for n in names if (F,n) in PO]
    if not has:print(F,names,'섬 상품 없음 — 그대로');return
    if any(R[n].area>250 for n in names):names=has=[n for n in has if R[n].centroid.x>44 or len(names)<2] or has[:1]
    S=[Store(F,n,R,R[n].centroid.x>44) for n in names];C=S[0].full
    for s in S[1:]:C=C.intersection(s.full.buffer(.03))
    holes=[h for s in S for h in s.hole if h.area>.5];C=big(big(C).difference(unary_union(holes)).buffer(0)) if holes else big(C);fr=frame_of(C);area=C.area;ob=[];lane=[]
    for s in S:
        ids={str(i) for v in PO.get((F,s.zone),('',{}))[1].values() for i in v}
        ob+=[s.m(Polygon(q['poly'])).buffer(.9,join_style=2) for i,q in s.own.items() if i not in ids and q.get('poly') and isinstance(q['kind'],str) and q['kind'] not in mk.SOFT and q['kind'] not in('exitsign','plant')]
        ob+=[s.m(p) for p in tills8(F) if s.full.buffer(.1).intersects(s.m(p))]
        c=next((q for q in s.own.values() if q['kind'] in('count','count2')),None)
        if c and s.gate:p=s.m(Point(c['x'],c['y']));lane.append(LineString([(s.gate[0]['x']+s.gate[0]['n'][0]*.3,s.gate[0]['y']+s.gate[0]['n'][1]*.3),p]).buffer(.6,cap_style=2))
    SK={str(i) for z in {n for n in names} for v in PO.get((F,z),('',{}))[1].values() for i in v};ob+=[s.m(p) for s in S for p in (stands(F,SK,(.52,.42)[lv]) if lv<2 else []) if s.full.buffer(.1).intersects(s.m(p))]
    dz=[zone_of(d,RULE['door'] if d['open'] else .95,.12) for s in S for d in s.doors];U=fr.flat(C.difference(C.exterior.buffer(.9)).difference(unary_union(ob+[h.buffer(.9,join_style=2) for h in holes]+dz+lane)))

    cand=[]
    for dp in ((.8,.75,.65) if area<150 else (.8,)):
        for Ls in ((3.72,2.54,1.32),(3.72,2.54),(2.54,1.32),(2.54,),(1.32,)) if area<150 else ((3.72,),(2.54,),(3.72,2.54)):
            v,rows=lay_rows(fr,U,area<150,area*3,dp,Ls=Ls)
            if rows:cand.append((sorted(rows,key=lambda r:(r[0],r[1])),dp))
    LEN=lambda r:(r[2]-r[1])/fr.R*(fr.R-(r[3]+r[4])/2);cand.sort(key=lambda c:-sum(LEN(r) for r in c[0]));best=(-1,{})
    def fit2(n,rows):
        """짝과 똑같은 줄(자리·개수)을 전부 씀. 종류를 줄마다 나누고, 상품 칸이 짝보다 적으면 그 줄 가운데에 짧은 매대로"""
        name,pools=PO[(F,n)];st=next(s for s in S if s.zone==n);m=(lambda x,y,a:(round(2*AX-x,3),round(y,3),round(-a%(2*math.pi),4))) if st.e else (lambda x,y,a:(round(x,3),round(y,3),round(a%(2*math.pi),4)))
        W={k:sorted([mk.MAP[F]['items'][str(i)]['w']+.024 for i in v],reverse=True) for k,v in pools.items()};k0=idn[0];C_=[];N=len(rows)
        if N<len(W) or N>min(8,sum(map(len,W.values()))):return None
        for ks in itertools.product(W,repeat=N):
            if len(set(ks))<len(W):continue
            w=[0]*N
            for k,L_ in W.items():
                ix=[t for t in range(N) if ks[t]==k]
                for v in L_:
                    e=[t for t in ix if w[t]+v<=LEN(rows[t])-.045]
                    if not e:break
                    q=min(e,key=lambda t:(w[t]/LEN(rows[t]),t));w[q]+=v
                else:continue
                break
            else:
                if min(w)>0:C_.append((sum((1-a/LEN(r))**2 for a,r in zip(w,rows))+.1*sum(a!=b for a,b in zip(ks,ks[1:])),ks,w))
        for _,ks,w_ in sorted(C_,key=lambda c:c[0])[:12]:
            sh=mk.Shop(F,n,name,take=[i for v in pools.values() for i in v]);sh.r=[];sh.A=0;idn[0]=k0
            for (r,s0,s1,q0,q1),k,wn in zip(rows,ks,w_):
                K,h,d=mk.KIND[k][:3];d=min(d,q1-q0+.1);q=(q0+q1)/2;rr=fr.R-q;x,y=fr.P((s0+s1)/2,q);a=math.atan2(fr.O[0]-x,-(fr.O[1]-y));w=min((s1-s0)/fr.R*(rr-d/2),wn+.06);X,Y,A=m(x,y,a);sh.add(K,X,Y,A,round(w,3),d,h,round(rr+d/2,3),None,pool=k)
            sh.fill({k:list(v) for k,v in pools.items()},idn,True);on={r[6] for r in sh.it.values() if len(r)>6}
            if not sh.left and all(k in on for k in range(N)):return sh
        idn[0]=k0;return None
    def fit(n,rows,commit=False):
        name,pools=PO[(F,n)];st=next(s for s in S if s.zone==n);m=(lambda x,y,a:(round(2*AX-x,3),round(y,3),round(-a%(2*math.pi),4))) if st.e else (lambda x,y,a:(round(x,3),round(y,3),round(a%(2*math.pi),4)))
        need={k:sum(mk.MAP[F]['items'][str(i)]['w']+.03 for i in v) for k,v in pools.items()};k0=idn[0]
        for slack in (1.,1.08,1.2,1.4,1.7):
            for od in itertools.permutations(need):
                ks=[];z=0;it=iter(od);k=next(it)
                for r in rows:
                    if z>=need[k]*slack-.02:
                        z=0;k=next(it,None)
                        if k is None:break
                    ks.append(k);z+=LEN(r)
                if set(ks)!=set(need) or ks and k and z<need[k]-.02:continue
                sh=mk.Shop(F,n,name,take=[i for v in pools.values() for i in v]);sh.r=[];sh.A=0;idn[0]=k0
                for (r,s0,s1,q0,q1),k in zip(rows,ks):
                    K,h,d=mk.KIND[k][:3];d=min(d,q1-q0+.1);q=(q0+q1)/2;rr=fr.R-q;x,y=fr.P((s0+s1)/2,q);a=math.atan2(fr.O[0]-x,-(fr.O[1]-y));w=(s1-s0)/fr.R*(rr-d/2);X,Y,A=m(x,y,a);sh.add(K,X,Y,A,round(w,3),d,h,round(rr+d/2,3),None,pool=k)
                sh.fill({k:list(v) for k,v in pools.items()},idn,True)
                if not sh.left:return sh
        idn[0]=k0;return None
    if len(has)==2:   # 짝: 줄 자리·개수까지 똑같이
        k0=idn[0];more=[]
        if area<150:
            for dp in (.8,.75,.65):
                for Ls in ((2.85,),(2.85,1.32),(1.32,),(2.54,1.32)):
                    v,rows=lay_rows(fr,U,1,area*3,dp,Ls=Ls)
                    if rows:more.append((sorted(rows,key=lambda r:(r[0],r[1])),dp))
        # 매장마다 저만의 빈자리(짝의 가구가 안 막는 곳): 상품이 짝보다 많으면 남는 칸만 여기에
        def own(n):
            s=next(s for s in S if s.zone==n);ids={str(i) for v in PO[(F,n)][1].values() for i in v};h=[q for q in s.hole if q.area>.5]
            o=[s.m(Polygon(q['poly'])).buffer(.9,join_style=2) for i,q in s.own.items() if i not in ids and q.get('poly') and isinstance(q['kind'],str) and q['kind'] not in mk.SOFT and q['kind'] not in('exitsign','plant')]+[s.m(p) for p in tills8(F) if s.full.buffer(.1).intersects(s.m(p))]
            if lv<2:o+=[s.m(p) for p in stands(F,{str(i) for v in PO[(F,n)][1].values() for i in v},(.52,.42)[lv]) if s.full.buffer(.1).intersects(s.m(p))]
            c=big(s.full.difference(unary_union(h)).buffer(0)) if h else s.full
            return fr.flat(c.difference(c.exterior.buffer(.9)).difference(unary_union(o+[q.buffer(.9,join_style=2) for q in h]+dz+lane)))
        OWN={n:own(n) for n in has};T_=[];nl=min(len([i for v in PO[(F,n)][1].values() for i in v]) for n in has)
        for rows,dp in cand+more:
            for k in range(1,min(len(rows),6)+1):
                for sub in itertools.combinations(rows,k):
                    bay=sum(int((LEN(r)-.03)/1.22) for r in sub)
                    if bay<=nl:T_.append((-bay,k,0 if dp>.7 else 1,len(T_),list(sub)))
        T_.sort(key=lambda c:c[:4])
        for *_,rows in T_[:900]:
            idn[0]=k0;o={}
            for n in has:
                o[n]=fit2(n,rows)
                if not o[n]:
                    dq=rows[0][4]-rows[0][3];u=OWN[n].difference(unary_union([box(r[1]-1.05,r[3]-.95,r[2]+1.05,r[4]+.95) for r in rows]));X=[]
                    for Ls in ((2.54,),(1.32,),(2.85,),(1.62,),(3.72,)):
                        v,e=lay_rows(fr,u,1,area*3,dq,Ls=Ls)
                        X+=[(sum(LEN(r) for r in s),len(X)+z,list(s)) for k in range(1,4) for z,s in enumerate(itertools.combinations(e[:8],k))]
                    for _,_,e in sorted(X,key=lambda c:(len(c[2]),c[0],c[1]))[:40]:
                        o[n]=fit2(n,rows+[(90+r[0],)+tuple(r[1:]) for r in e])
                        if o[n]:break
                if not o[n]:break
            if len(o)==2 and all(o.values()):best=(2,o,rows);print('   ',names,'거울 줄',[round(LEN(r),2) for r in rows]);break
        else:idn[0]=k0
    for rows,dp in cand if best[0]<len(has) else []:
        o={n:fit(n,rows) for n in has};c=sum(v is not None for v in o.values())
        if c>best[0]:best=(c,o,rows)
        if c==len(has):break
    if best[0]<len(has) and lv<2:return upper(F,names,R,PO,D,idn,lv+1)
    if best[0]<len(has) and len(names)>1:   # 짝이 같이 못 놓이면(가구·체험대가 달라서) 매장마다 따로, 방향만 같게
        print('   ',names,'거울 자리에 같이 못 놓음 → 따로');[upper(F,[n],R,PO,D,idn) for n in has];return
    for n in has:
        ok=best[1].get(n)
        if not ok:print('   ',n,'못 올림 — 옛 자리 그대로 둠',[[round(LEN(r),2) for r in c[0]] for c in cand[:3]]);D.setdefault('old',[]).append(n);continue
        n0=len(D['fx']);ok.data(D);[f.pop('R') for f in D['fx'][n0:] if f.get('R',0)>500];print('   ',n,'매대',len(ok.fx),[(f['k'],f['w']) for f in ok.fx])
PANEL={'ONYVÈRE(화장품 2)':99,'FERNOLÉ(화장품 3)':166,'QUIVELLE(화장품 2-2)':253,'TALVÉO(화장품 3-2)':281}   # 그림 칸막이: 가장 가까운 매대 끝에 이어 세움
def first(F,names,R,D,idn):
    """1층 화장품: 기준 층이라 벽·계산대·상담은 그대로, 섬 줄만 바깥벽과 같은 중심의 호로(전에는 매대마다 15 m 로 더 휘어 줄 끝이 10~19도 틀어짐)"""
    S=[Store(F,n,R,R[n].centroid.x>44) for n in names];C=big(S[0].full.intersection(S[1].full.buffer(.03)));fr=SOUTH;isl=[{i for i,q in s.own.items() if q['kind']=='island'} for s in S];ob=[]
    for s,z in zip(S,isl):ob+=[s.m(Polygon(q['poly'])).buffer(.9,join_style=2) for i,q in s.own.items() if i not in z and q.get('poly') and q['kind'] not in mk.SOFT and q['kind'] not in('exitsign','plant') and int(i)!=PANEL[s.zone]]
    dz=[zone_of(d,RULE['door'],.1) for s in S for d in s.doors];U=fr.flat(C.difference(C.exterior.buffer(.9)).difference(unary_union(ob+dz)));area=C.area;best=(-9,None)
    for Ls in ((2.4,),(2.7,),(3.,),(3.3,),(2.,)):
        for d in (1.3,):
            v,rows=lay_rows(fr,U,0 if area>120 and len(isl[0])>3 else 1,area*3,d,Ls=Ls if len(isl[0])>3 else None)
            if v>best[0]:best=(v,sorted(rows))
    rows=best[1]
    while len(rows)>8 and len({r[0] for r in rows})>3:rows=[r for r in rows if r[0]!=max(q[0] for q in rows)]   # 세모가 늘지 않게 전과 같은 8개까지(옆문 앞도 비움)
    for s,z in zip(S,isl):
        n=s.zone;m=(lambda x,y,a:(round(2*AX-x,3),round(y,3),round(-a%(2*math.pi),4))) if s.e else (lambda x,y,a:(round(x,3),round(y,3),round(a%(2*math.pi),4)));k0=idn[0];ids=[int(i) for i in z]
        for nb in range(len(rows) if len(ids)>3 else 1,0,-1):
            for once in (False,True):
                sh=mk.Shop(F,n,n.split('(')[0],take=ids+[PANEL[n]]);sh.r=[];sh.A=0;idn[0]=k0
                for r,s0,s1,q0,q1 in (rows[:nb] if len(ids)>3 else sorted(rows,key=lambda r:r[1]-r[2])[:nb]):
                    q=(q0+q1)/2;rr=fr.R-q;x,y=fr.P((s0+s1)/2,q);a=math.atan2(fr.O[0]-x,-(fr.O[1]-y));d=q1-q0;w=(s1-s0)/fr.R*(rr-d/2);X,Y,A=m(x,y,a);sh.add('cosm',X,Y,A,round(w,3),round(d,3),1.05,round(rr+d/2,3),None,pool='화장품')
                sh.fill({'화장품':list(ids)},idn,once)
                if not sh.left:break
            if not sh.left:break
        q=s.items[str(PANEL[n])];old=(q['x'],q['y']);c=[]
        for f in sh.fx:
            for e in(1,-1):x,y,fi=mk.frame(f['x'],f['y'],f['a'],f['d'],f['R'],e*(f['w']/2+(max(q['w'],q['d'])/2+.012)*(f['R']-f['d'])/(f['R']-f['d']/2)),0);c.append((math.hypot(x-old[0],y-old[1]),x,y,f['a']+fi))
        c.sort();solid=unary_union([Polygon(o['poly']) for i,o in s.own.items() if i not in z and o.get('poly') and int(i)!=PANEL[n] and o['kind'] not in mk.SOFT])
        for _,x,y,a in c:
            if rect(x,y,a,1.24,.1).distance(solid)>.85 and s.room.buffer(-.8).contains(Point(x,y) if not s.e else mirror(Point(x,y))):break
        sh.it[PANEL[n]]=[round(x,3),round(y,3),round(a%(2*math.pi),4)];print('   ',n,'매대',len(sh.fx),[f['w'] for f in sh.fx],'남은 상품',sh.left);n0=len(D['fx']);sh.data(D)
def write(DATA):
    f=mk.A+'shops26.js';t=open(f).read();old=json.JSONDecoder().raw_decode(t[t.index('const DATA=')+11:])[0];old.update(DATA);shops26_case.apply(old,mk.LOTS)   # 유리 덮개 규칙(광수 12/29): 보석 매장은 모두, 다른 매장은 없음
    line='const DATA='+json.dumps(old,ensure_ascii=False,separators=(',',':'))+' //@자료 tools/shops26_vmd.py·shops26_make.py 가 만듦';open(f,'w').write(re.sub(r'(?m)^const DATA=.*//@자료.*$',lambda m:line,t));print('shops26.js 자료',len(line)//1024,'KB')
if __name__=='__main__':
    if '--넣기' in sys.argv:   # 다른 컴퓨터에서 계산한 D_<층>.json 을 넣음
        d_=next(a for a in sys.argv if '/' in a and 'vmd.py' not in a);write({F:json.load(open(d_+'/D_%s.json'%F)) for F in sys.argv[1:] if F[-1:]=='F' or F=='B1'});sys.exit()
    DATA={}
    for F in [a for a in sys.argv[1:] if not a.startswith('--') and '/' not in a]:
        R,P=pairs(F);LL=[];D=DATA[F]=dict(vmd=1,fx=[],it={},gr={},nw=[],w={},rm=[]);idn=[2600]
        if F=='1F':
            D.pop('w');D.pop('rm');D.pop('vmd')
            for n in P:
                if n[0] in PANEL:first(F,n,R,D,idn)
            if os.path.isdir('/tmp/v17/vmd'):json.dump(D,open('/tmp/v17/vmd/D_%s.json'%F,'w'))
            continue
        if F in('8F','9F','10F'):
            PO=upper_pools();Z=[n for f,n in PO if f==F];seen=set();D.pop('w');D.pop('rm');D.pop('vmd')
            for n in Z:
                if n in seen:continue
                t=mirror(R[n]);k=next((z for z in Z if z not in seen and z!=n and t.intersection(R[z]).area>.8*t.union(R[z]).area),None);seen|={n,k};upper(F,sorted([z for z in(n,k) if z],key=lambda z:R[z].centroid.x),R,PO,D,idn)
            if os.path.isdir('/tmp/v17/vmd'):json.dump(D,open('/tmp/v17/vmd/D_%s.json'%F,'w'))
            continue
        for n in P:
            if R[n[0]].area<40:print(F,n,'작은 칸 — 그대로');continue
            L=build(F,n,R);LL.append(L);print(F,n,json.dumps(L['num'],ensure_ascii=False),L['note'],flush=True)
            for k in range(len(n)):put(D,L,k,idn)
        if os.path.isdir('/tmp/v17/vmd'):sketch(F,LL,R,'/tmp/v17/vmd/s_%s.png'%F);json.dump(D,open('/tmp/v17/vmd/D_%s.json'%F,'w'))
    if '--보기' not in sys.argv:write(DATA)
