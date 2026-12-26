#!/usr/bin/env python3
"""매장 매대 줄 깔기 (광수 12/26 12:17 OK: 벽과 같은 중심의 호 줄, 끝선은 방사선에 맞춤, 빽빽하게, 통로는 사람 다닐 만큼).
  python3 tools/shops26_make.py [매장…]     배치 → lab/gpt/a26/packs/shops26.js 자료 줄 + 숫자표
  --그림 <폴더>                              매장마다 전/새 안 평면 그림
매장 하나 = SHOP 함수 몇 줄(벽 원, 줄, 칸 각도, 상품 모음). 상품은 옛 것을 통째로 자리·방향·높이만 옮기고, 모자라면 같은 매장 것을 한 벌 더(멀리 떨어뜨려).
상품 크기 = 2·3층 .bin 머리, 나머지 층은 tools/shops26_lots.json(node tools/shops26_lots.js). 집기·방·문 = tools/shops26_items.json"""
import json,math,re,sys,os,gzip,struct,random,time
from collections import deque
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
LIMIT=float(os.environ.get('LIMIT','8'))
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=os.path.join(R,'lab/gpt/a26/packs/')
MAP=json.load(open(R+'/tools/shops26_items.json'));LOTS=json.load(open(R+'/tools/shops26_lots.json')) if os.path.exists(R+'/tools/shops26_lots.json') else {}
D2=math.pi/180
BIN={'2F':'shopview/f2-displays-ce43af82f3a1.bin','3F':'shopview/f3-displays-b89cafbbd36e.bin'}
def bins(F):
    b=open(A+BIN[F],'rb').read()
    if b[0]==31:b=gzip.decompress(b)
    _,nv,ni,ng=struct.unpack('<4I',b[:16]);o={}
    for i in range(ng):
        r=struct.unpack('<HHIII6h',b[16+i*28:44+i*28]);o.setdefault(str(r[0]),[]).append([r[1]]+[t/1e4 for t in r[5:]])
    return o
for F in BIN:LOTS[F]=bins(F)
def clusters(F,i):
    """받침과 그 위 물건은 한 묶음"""
    L=[dict(n=[g[0]],b=list(g[1:])) for g in LOTS.get(F,{}).get(str(i),[])]
    go=True
    while go:
        go=False
        for a in range(len(L)):
            for b in range(a+1,len(L)):
                p,q=L[a]['b'],L[b]['b'];u=min(p[3],q[3])-max(p[0],q[0]);v=min(p[4],q[4])-max(p[1],q[1])
                s=min((p[3]-p[0])*(p[4]-p[1]),(q[3]-q[0])*(q[4]-q[1]))
                if u>0 and v>0 and u*v>.35*s and (min(p[5],q[5])-max(p[2],q[2])<.03 or abs(p[2]-q[2])<.02):
                    L[a]=dict(n=L[a]['n']+L[b]['n'],b=[min(p[k],q[k]) for k in(0,1,2)]+[max(p[k],q[k]) for k in(3,4,5)]);del L[b];go=True;break
            if go:break
    L.sort(key=lambda c:c['b'][0]+c['b'][3]);return L
def _columns(L):
    """가로가 겹치는 묶음은 한 줄로(앞뒤 자리 그대로)"""
    o=[]
    for c in L:
        for p in o:
            u=min(p['b'][3],c['b'][3])-max(p['b'][0],c['b'][0])
            if p['i']==c['i'] and u>.3*min(p['b'][3]-p['b'][0],c['b'][3]-c['b'][0]):p['n']+=c['n'];p['b']=[min(p['b'][k],c['b'][k]) for k in(0,1,2)]+[max(p['b'][k],c['b'][k]) for k in(3,4,5)];break
        else:o.append(dict(c,n=list(c['n'])))
    return o
def corners(c,m=0):
    x,y,a,w,d=c;co,s=math.cos(a),math.sin(a);w,d=w/2+m,d/2+m
    return [(x+co*u-s*v,y+s*u+co*v) for u,v in((-w,-d),(w,-d),(w,d),(-w,d))]
def sat(a,b,m=0):
    """겹침 깊이와 미는 방향(a 를 b 에서)"""
    P,Q=corners(a,m/2),corners(b,m/2);best=9;ax=None
    for c in(a,b):
        for t in(c[2],c[2]+math.pi/2):
            n=(math.cos(t),math.sin(t));p=[u*n[0]+v*n[1] for u,v in P];q=[u*n[0]+v*n[1] for u,v in Q]
            o=min(max(p)-min(q),max(q)-min(p))
            if o<=0:return 0,None
            if o<best:best=o;ax=n if max(q)-min(p)>max(p)-min(q) else n;sgn=1 if (sum(p)-sum(q))>0 else -1;ax=(n[0]*sgn,n[1]*sgn)
    return best,ax
CF='/tmp/shops26_cache.json';CA=json.load(open(CF)) if os.path.exists(CF) else {}
def relax(C,inside,tries=60,it=500,gap=.012,rot=None,seed=1,init=None):
    """C=[(w,d)] 를 inside(모서리들)->(밖으로 나간 깊이,안쪽 방향) 안에. 돌림은 rot(x,y,k)"""
    rnd=random.Random(seed);best=(9e9,None);RR=[math.hypot(*c)/2+gap for c in C];tot=0
    for t in range(tries):
        S=[list(init[k]) if init and t==0 else [rnd.gauss(0,.25),rnd.gauss(0,.25)] for k in range(len(C))];ang=[0]*len(C)
        for n in range(it):
            tot=0
            for k,(w,d) in enumerate(C):ang[k]=rot(S[k][0],S[k][1],k,n,t) if rot else 0
            if n==60 and tot>1.2:break
            B=[(S[k][0],S[k][1],ang[k],C[k][0],C[k][1]) for k in range(len(C))]
            for i in range(len(C)):
                for j in range(i):
                    if (B[i][0]-B[j][0])**2+(B[i][1]-B[j][1])**2>(RR[i]+RR[j])**2:continue
                    o,ax=sat(B[i],B[j],gap)
                    if o>0:
                        tot+=o
                        for q,s in((i,.5),(j,-.5)):S[q][0]+=ax[0]*o*s;S[q][1]+=ax[1]*o*s
                o,ax=inside(B[i])
                if o>0:tot+=o;S[i][0]+=ax[0]*o;S[i][1]+=ax[1]*o
            if tot<1e-4:break
        if tot<best[0]:best=(tot,[(S[k][0],S[k][1],ang[k]) for k in range(len(C))])
        if best[0]<1e-3 and t>=(0 if init else 6):break
    return best
def disc_in(r,r0=0):
    def f(b):
        o=0;ax=(0,0)
        for x,y in corners(b):
            h=math.hypot(x,y)
            if h-r>o:o=h-r;ax=(-x/h,-y/h)
        if r0:
            c,s=math.cos(b[2]),math.sin(b[2]);X=-b[0]*c-b[1]*s;Y=b[0]*s-b[1]*c # 원점을 상자 안 좌표로
            qx=max(-b[3]/2,min(b[3]/2,X));qy=max(-b[4]/2,min(b[4]/2,Y));g=math.hypot(X-qx,Y-qy)
            if r0-g>o:
                h=math.hypot(b[0],b[1]) or 1;return r0-g,(b[0]/h,b[1]/h)
        return o,ax
    return f
def outward(x,y,k,n,t):  # 앞(+v)이 바깥. 안쪽 좌표(u,v)에서 돌림각 = v축이 (x,y) 를 봄
    return math.atan2(-x,y) if math.hypot(x,y)>.05 else 0
CF='/tmp/shops26_cache2.json';CA=json.load(open(CF)) if os.path.exists(CF) else {}
W_=lambda c:c['b'][3]-c['b'][0]
D_=lambda c:c['b'][4]-c['b'][1]
H_=lambda c:c['b'][5]-c['b'][2]
def pack_disc(k,w,h,cl):
    """원형: 묶음을 한 단~세 단에. → 넘침, [(묶음들,[(u,v,돌림)]) …아래단부터], [단 반지름]"""
    key=json.dumps([k,w,h,[[round(t,3) for t in c['b']]+c['n'] for c in cl]])
    if key in CA:e,T,r=CA[key];return e,[([cl[a] for a in X],S) for X,S in T],r
    r=w/2-.022;mm=k=='discGlass';C=lambda L:[(W_(c),D_(c)) for c in L];opts=[]
    if k=='podium' or len(cl)<=1 or mm:
        e,S=relax(C(cl),disc_in(r),rot=outward if len(cl)>1 else None);opts.append((e,[(cl,S)],[w/2]))
    if k!='podium' and len(cl)>1 and (not opts or opts[0][0]>.004):
        ar=lambda c:W_(c)*D_(c);t0=time.time();orders=[sorted(cl,key=lambda c:-H_(c)),sorted(cl,key=ar),sorted(cl,key=lambda c:-ar(c))]
        def two(L,R0,frs,dep):
            best=(9,None,None)
            for od in orders:
                M=[c for c in od if c in L]
                for n in range(1,len(M)):
                    for fr in frs:
                        if time.time()-t0>LIMIT:return best
                        r1=round(R0*fr,3);top=M[:n];rest=M[n:]
                        if sum(map(ar,top))>.62*math.pi*r1*r1 or sum(map(ar,rest))>.8*math.pi*(R0*R0-(0 if mm else r1*r1)):continue
                        if max(min(W_(c),D_(c)) for c in rest)>R0-(0 if mm else r1):continue
                        e2,S2=relax(C(top),disc_in(r1-.015),rot=outward if n>1 else None,tries=8,it=250);T2=[(top,S2)];rr=[r1]
                        if e2>.004 and dep>1 and n>1:
                            b=two(top,r1,frs,dep-1)
                            if b[1]:e2,T2,rr=b
                        if e2>.01:continue
                        e1,S1=relax(C(rest),disc_in(R0-.022,0 if mm else r1),rot=outward,tries=12,it=250)
                        if e1+e2<best[0]:best=(e1+e2,[(rest,S1)]+T2,[R0]+rr)
                        if best[0]<.003:return best
            return best
        b=two(cl,w/2,(.6,.75,.88) if mm else (.35,.42,.5,.58,.66),2 if len(cl)>7 else 1)
        if b[1]:opts.append(b)
        if not b[1] or b[0]>.01:e,S=relax(C(cl),disc_in(r),rot=outward,tries=20);opts.append((e+.002,[(cl,S)],[w/2]))
    e,T,r1=min(opts,key=lambda o:o[0]);CA[key]=[e,[[[cl.index(c) for c in X],S] for X,S in T],r1];json.dump(CA,open(CF,'w'));return e,T,r1
def frame(x,y,a,d,Rs,u,v):
    """안쪽 (u,v) → 도면 x,y,φ. Rs = curve26 의 R(안 휨 0)"""
    if not Rs:X,Z,f=u,v,0
    elif Rs>0:f=u/(Rs-d);r=Rs-(v+d/2);X,Z=r*math.sin(f),Rs-d/2-r*math.cos(f)
    else:f=u/-Rs;r=-Rs+v+d/2;X,Z=r*math.sin(f),Rs-d/2+r*math.cos(f);f=-f
    return x+X*math.cos(a)+Z*math.sin(a),y+X*math.sin(a)-Z*math.cos(a),f
def rectp(x,y,w,d,a):return Polygon(corners((x,y,a,w,d)))
SOFT=('gate','swing','sgate','chair','stool','mirror','ext','fire','part','locker','exitsign','shopsign','queue','guide')
class Shop:
    def __init__(s,F,zone,name,take=(),kinds=(),O=(40.,24.),east=False,skip=()):
        M=MAP[F];s.F,s.name,s.O,s.O0,s.e=F,name,O,O,east;r=max((r for r in M['rooms'] if r['n']==zone),key=lambda r:r['a'] or 0);p=Polygon(r['r'][0],r['r'][1:]);s.room=p if p.is_valid else p.buffer(0)
        s.items=M['items'];s.all={i:q for i,q in s.items.items() if q.get('zone')==zone and 'w' in q};s.gone=set(map(str,take))|{i for i,q in s.all.items() if q['kind'] in kinds and int(re.sub(r'\D','',i) or 0) not in skip}
        s.fx=[];s.it={};s.gr={};s.nw=[];s.note=[];s.doors=[];s.side=[];s.near=next(i for i,q in s.all.items() if i not in s.gone and q.get('room'))
        for d in M['doors']:
            if ('open' in d['name'] or '들어가는' in d['name']) and s.room.exterior.distance(Point(d['x'],d['y']))<.6:
                n=(-d['ty'],d['tx'])
                if not s.room.contains(Point(d['x']+n[0]*.5,d['y']+n[1]*.5)):n=(d['ty'],-d['tx'])
                d=dict(d,n=n);d['zone']=rectp(d['x']+n[0],d['y']+n[1],d['w'],2,math.atan2(d['ty'],d['tx'])).intersection(s.room);s.doors.append(d)
        s.old=[(i,Polygon(q['poly'])) for i,q in s.all.items()]
    def kept(s):return [(i,s.all[i],Polygon(s.all[i]['poly'])) for i in s.all if i not in s.gone]
    T=lambda s,t:180-t if s.e else t
    def P(s,r,t):t=s.T(t)*D2;return s.O[0]+r*math.cos(t),s.O[1]+r*math.sin(t)
    # ── 줄 깔기 ──
    def grid(s,ds,t0,t1,nb,g=1.2,inner=26.72,front=None,aisle=None,edge=None):
        """ds = 줄마다 깊이(바깥→안). 통로를 똑같이 나눔. 칸 끝은 모두 중심에서 뻗은 선"""
        if front is None:
            q=[(x,y) for i,k,p in s.kept() if k['kind'] in('shelf','wallc','gond','shelfb') and not k.get('staff') for x,y in p.exterior.coords[:-1]]
            pol=[(math.hypot(x-s.O[0],y-s.O[1]),(180-math.degrees(math.atan2(y-s.O[1],x-s.O[0])) if s.e else math.degrees(math.atan2(y-s.O[1],x-s.O[0])))%360) for x,y in q];front=min(r for r,t in pol if r>inner+4 and t0<t<t1)
        n=len(ds)
        if edge:s.A=round((edge-inner-sum(ds))/n,3);front=edge+s.A   # 바깥줄 바깥 끝을 정해 줌
        else:s.A=round((front-inner-sum(ds))/(n+1),3) if aisle is None else aisle
        s.ds=ds;s.r=[];r=front
        for d in ds:r-=s.A+d/2;s.r.append(r);r-=d/2
        rm=sum(s.r)/n;s.g=g/rm/D2;s.b=(t1-t0-(nb-1)*s.g)/nb;s.t0=t0;s.nb=nb;s.front=front;return s
    def round_(s,ds,Rm,mid_r,t_mid,half,nb,aisle,g=1.2,shift=0):
        """더 둥근 줄: 가운데 줄 반지름 Rm. 모든 줄이 새 중심 하나를 같이 씀(간격 같음, 끝선은 새 중심에서 뻗은 선). half = 줄 절반 길이(m)"""
        x,y=s.P(mid_r+shift,t_mid);u=((s.O[0]-x),(s.O[1]-y));L=math.hypot(*u);s.O=(x+u[0]/L*Rm,y+u[1]/L*Rm);n=len(ds);s.A=aisle;s.ds=ds;r=Rm+sum(ds)/2+(n-1)*aisle/2;s.r=[]
        for d in ds:s.r.append(round(r-d/2,3));r-=d+aisle
        w=half/Rm/D2;s.g=g/Rm/D2;s.t0=t_mid-w;s.nb=nb;s.b=(2*w-(nb-1)*s.g)/nb;return s
    def bay(s,k):a=s.t0+k*(s.b+s.g);return a,a+s.b
    def arc(s,r,d,t0,t1):
        n=20;T=[t0+(t1-t0)*k/n for k in range(n+1)];return Polygon([s.P(r+d/2,t) for t in T]+[s.P(r-d/2,t) for t in T[::-1]])
    def lane(s,w=1.5):
        o=[];c=[Point(q['x'],q['y']) for i,q,p in s.kept() if q['kind'] in('counter','count','count2')]+[Point(f['x'],f['y']) for f in s.fx if f['k']=='desk']
        for d in s.doors[:1]:
            for p in c[:1]:o.append(LineString([(d['x'],d['y']),p]).buffer(w/2,cap_style=2))
        return o
    def ok(s,p,gap=.95,lane=True,wall=.95):
        """놓을 수 있나 → 걸린 것"""
        if not p.within(s.room.buffer(.02)):return '방 밖'
        if wall and p.distance(s.room.exterior)<wall:return '벽'
        for i,q,k in s.kept():
            if q['kind'] in SOFT:
                if p.intersects(k):return i
            elif p.distance(k)<gap:return i
        for d in s.doors:
            if p.intersection(d['zone']).area>.002:return '입구'
        if lane:
            for l in s.lane():
                if p.intersection(l).area>.01:return '주 통로'
        for f in s.fx:
            if p.distance(f['p'])<gap:return f['k']+str(f['no'])
        return ''
    def add(s,k,x,y,a,w,d,h,R=0,p=None,**o):
        f=dict(no=len(s.fx),k=k,x=x,y=y,a=a,w=w,d=d,h=h,R=R,p=p,**o);s.fx.append(f);return f
    def seg(s,r,t0,t1,d,k,h,**o):
        """중심에서 r, 각도 t0~t1 의 호 가구. 앞(+v) = 복도(중심) 쪽"""
        x,y=s.P(r,(t0+t1)/2);w=(t1-t0)*D2*(r-d/2);a=math.atan2(s.O[0]-x,-(s.O[1]-y));return s.add(k,round(x,3),round(y,3),round(a%(2*math.pi),4),round(w,3),d,h,round(r+d/2,3),s.arc(r,d,t0,t1),**o)
    def rows(s,spec,hold={},extra=1,trim=True):
        """줄마다 (종류,높이,모음). hold = {(줄,칸):함수}. 뒤 칸이 걸리면 칸을 건너뜀(원형이 받을 수 있게 s.free 에 적음)"""
        s.free=[]
        for j,(k,h,pool) in enumerate(spec):
            for b in range(-extra,s.nb+extra):
                if (j,b) in hold:hold[(j,b)](j,b);continue
                t0,t1=s.bay(b);p=s.arc(s.r[j],s.ds[j],t0,t1);c=s.ok(p)
                if c:
                    if 0<=b:s.free.append((j,b,c))
                    continue
                f=s.seg(s.r[j],t0,t1,s.ds[j],k,h,pool=pool,rb=(j,b))
        return s
    def disc(s,x,y,w,h,k,src=None,pool=None,face=None,gap=.95,lane=False,force=False):
        p=Point(x,y).buffer(w/2,24);c=s.ok(p,gap,lane)
        if c and not force:s.note.append('원형 못 놓음(%s) %.1f,%.1f'%(c,x,y));return None
        return s.add(k,round(x,3),round(y,3),0,w,w,h,p=p,src=src,pool=pool,face=face)
    def disc_at(s,j,b,w,h,k,where='start',**o):
        """줄의 호 위, 칸 시작선에서 반지름만큼(같은 틈)"""
        t0,t1=s.bay(b);q=w/2/s.r[j]/D2;x,y=s.P(s.r[j],t0+q if where=='start' else t1-q if where=='end' else (t0+t1)/2);return s.disc(x,y,w,h,k,**o)
    def axis_disc(s,q,w,h,k,**o):
        d=s.doors[0];c=next((v for i,v,p in s.kept() if v['kind'] in('counter','count')),None) or next(f for f in s.fx if f['k']=='desk');L=math.hypot(c['x']-d['x'],c['y']-d['y']);return s.disc(d['x']+(c['x']-d['x'])*q/L,d['y']+(c['y']-d['y'])*q/L,w,h,k,**o)
    def win(s,c,Rg,bays,L,d,h,srcs,off=.3,at=None,bend=None):
        """쇼윈도 단: 유리(중심 c, 반지름 Rg)와 나란히, 각 칸 가운데 선 위"""
        for b,src in zip(at or bays,srcs):
            O=s.O0 if at else s.O;t=s.T(b if at else sum(s.bay(b))/2)*D2;ux,uy=math.cos(t),math.sin(t);wx,wy=O[0]-c[0],O[1]-c[1];B=ux*wx+uy*wy;r=Rg+off+d/2;rr=-B+math.sqrt(B*B-(wx*wx+wy*wy-r*r));x,y=O[0]+rr*ux,O[1]+rr*uy
            a=math.atan2(c[0]-x,-(c[1]-y));c0=c
            if bend:r=L/(bend*D2);v=math.hypot(c[0]-x,c[1]-y);c0=(x+(c[0]-x)/v*r,y+(c[1]-y)/v*r)   # 다른 매대와 같은 각도로 휨
            q=L/2/r;th=math.atan2(y-c0[1],x-c0[0]);T=[th-q+2*q*i/10 for i in range(11)]
            p=Polygon([(c0[0]+(r+d/2)*math.cos(z),c0[1]+(r+d/2)*math.sin(z)) for z in T]+[(c0[0]+(r-d/2)*math.cos(z),c0[1]+(r-d/2)*math.sin(z)) for z in T[::-1]]);e=s.ok(p,.9,wall=.12)
            if e:s.note.append('쇼윈도 단 %s 걸림 %s'%(b,e));continue
            s.add('win',round(x,3),round(y,3),round(a%(2*math.pi),4),round(L*(r-d/2)/r,3),d,h,round(r+d/2,3),p,src=src)
    def move(s,ids,x,y,da=0,base=None):
        """통째로 자리만(몸통 그대로)"""
        o=[s.items[str(i)] for i in ids];cx,cy=(o[0]['x'],o[0]['y']) if base is None else base
        for i,t in zip(ids,o):
            X,Y=t['x']-cx,t['y']-cy;s.it[i]=[round(x+X*math.cos(da)-Y*math.sin(da),3),round(y+X*math.sin(da)+Y*math.cos(da),3),round((t.get('a') or 0)+da,4)];s.gone.add(str(i))
            s.add('keep',s.it[i][0],s.it[i][1],s.it[i][2],t['w'],t['d'],t.get('h',1),p=rectp(*s.it[i][:2],t['w'],t['d'],s.it[i][2]),soft=t['kind'] in SOFT)
    def talk(s,sets,j,b,tuck=.2):
        """상담 자리: 줄의 호 위, 의자는 줄과 직각"""
        t0,t1=s.bay(b);n=len(sets)
        for q,ids in enumerate(sets):
            t=t0+(t1-t0)*(q+.5)/n;x,y=s.P(s.r[j],t);T=s.items[str(ids[0])];face=s.T(t)*D2;s.it[ids[0]]=[round(x,3),round(y,3),round(face,4)]
            for m,i in enumerate(ids[1:]):
                c=s.items[str(i)];e=1 if m%2==0 else -1;r=T['d']/2+c['d']/2+.02-tuck;X,Y=x+e*r*math.cos(face),y+e*r*math.sin(face)
                # 의자 앞이 탁자를 보게: 옛 자리에서 탁자를 보던 방향과의 차이를 그대로
                was=math.atan2(T['y']-c['y'],T['x']-c['x']);now=math.atan2(y-Y,x-X);s.it[i]=[round(X,3),round(Y,3),round((c.get('a') or 0)+now-was,4)]
            for i in ids:s.gone.add(str(i))
            s.add('talk',x,y,face,1.45,.8,.85,p=rectp(x,y,1.45,.8,face))
    def desk(s,ids,x,y,a,w=2.0,back=(),R=-2.65,d=.7,h=.95):
        c=s.items[str(ids[0])];ca=c.get('a') or 0;s.it[ids[0]]=[x,y,round(a,4),w,d,h,None]
        for i in ids[1:]:
            t=s.items[str(i)];X,Y=t['x']-c['x'],t['y']-c['y'];u=X*math.cos(ca)+Y*math.sin(ca);v=X*math.sin(ca)-Y*math.cos(ca)
            if t['kind'] in('swing','sgate','wicket'):u=math.copysign(w/2-.035,u)
            s.it[i]=[round(x+u*math.cos(a)+v*math.sin(a),3),round(y+u*math.sin(a)-v*math.cos(a),3),round(a+(t.get('a') or 0)-ca,4)]
        s.gone|=set(map(str,ids));f=s.add('desk',x,y,a,w,d,h,R,p=rectp(x,y,w,d,a),desk=ids[0]);s.it[ids[0]][6]=f['no'];return f
    # ── 상품 채우기 ──
    def cl(s,i):
        o=clusters(s.F,s.src.get(i,i))
        for c in o:c['i']=i;c['H']=s.items[str(s.src.get(i,i))]['h']
        return o
    def blocks(s,i,rail):
        """(묶음들,왼,오른,돌림). 사방 행거를 곧은 봉에 걸 때는 팔마다 떼어 옷 폭이 봉과 직각이 되게"""
        c=s.cl(i)
        if rail and '사방' in s.items[str(s.src.get(i,i))]['label']:
            o=[]
            for q in c:
                t=W_(q)>D_(q)+.04 and q['b'][2]<q['H']-.06;m=(q['b'][0]+q['b'][3])/2;w=(D_(q) if t else W_(q))/2;q['top']=q['b'][2]>=q['H']-.06;o.append(([q],m-w,m+w,math.pi/2 if t else 0))
            return o
        return [(c,min(q['b'][0] for q in c),max(q['b'][3] for q in c),0)] if c else []
    def clone(s,i):
        s.idn[0]+=1;n=s.idn[0];s.src[n]=s.src.get(i,i);s.nw.append([n,s.src[n],int(s.near) if s.near.isdigit() else s.near]);return n
    def fill(s,pools,idn):
        s.idn=idn;s.src={};s.rep=[]
        for f in s.fx:
            if f.get('src'):f['ids']=[s.clone(-i) if isinstance(i,int) and i<0 else i for i in f['src']];s.gone|=set(str(i) for i in f['src'] if not (isinstance(i,int) and i<0))
        for name,ids in pools.items():
            Q=deque(ids);sides=[];rl=any(f.get('pool')==name and f['k']=='rail' for f in s.fx)
            for f in s.fx:
                if f.get('pool')==name:
                    if f['k'] in('case2','shelf2') and f['d']>=1:sides+=[(f,1),(f,-1)]
                    else:sides.append((f,0))
            wd={}
            def width(i):
                if i not in wd:
                    c=s.blocks(i,rl);wd[i]=sum(b[2]-b[1]+.015 for b in c) if c else 9
                return wd[i]
            plan=[]
            for f,sd in sides:
                C=f['w']-.07 if f['R']>=0 else f['w'];pick=[];rem=C
                while True:
                    c=[i for i in Q if width(i)+.02<=rem]
                    if not c or len(pick)>=9:break
                    i=c[0]
                    if pick and i in pick:break
                    # 마지막 자리는 꼭 맞는 것으로
                    if rem-width(i)<min(map(width,Q)):i=max(c[:max(5,len(c)//2)],key=width)
                    Q.remove(i);Q.append(i);pick.append(i);rem-=width(i)+.02
                plan.append([f,sd,pick,rem])
            left=[i for i in ids if not any(i in p[2] for p in plan)]
            for i in list(left):   # 못 들어간 첫 상품은 두 번 놓인 것 자리에
                for p in plan:
                    for n,j in enumerate(p[2]):
                        if sum(q[2].count(j) for q in plan)>1 and width(i)<=width(j)+p[3]:p[3]+=width(j)-width(i);p[2][n]=i;left.remove(i);break
                    else:continue
                    break
            seen=set()
            for p in plan:
                for n,i in enumerate(p[2]):
                    if i in seen:p[2][n]=s.clone(i)
                    seen.add(i)
                p[0].setdefault('sides',{})[p[1]]=(p[2],p[3])
            s.left=getattr(s,'left',[])+left;s.gone|=set(map(str,ids))
        for f in s.fx:s.place(f)
        return s
    def place(s,f):
        k=f['k']
        if k in('keep','talk','desk'):return
        x,y,a,w,d,h=(f[t] for t in('x','y','a','w','d','h'));rows=[];z=round(h-.299,3) if k=='case2' else h;hang=k in('rail','discRail')
        if k=='case2':f['L']=[[0,w,z]]
        if 'ids' in f and f['R']==0:   # 원형
            cl=[c for i in f['ids'] for c in s.cl(i)]
            if k=='discRail':
                top=[c for c in cl if c['b'][2]>=c['H']-.06];g=[c for c in cl if c not in top];n=len(g);th=max(min(W_(c),D_(c)) for c in g);wd=max(max(W_(c),D_(c)) for c in g);rc=max(.3,n*(th+.015)/(2*math.pi)+wd/2) if n>2 else .3
                for j,c in enumerate(g):t=2*math.pi*j/n;rows.append((c,rc*math.sin(t),rc*math.cos(t),-t+(math.pi/2 if W_(c)>D_(c) else 0),h))
                for j,c in enumerate(top):rows.append((c,(j-(len(top)-1)/2)*.2,0,0,h))
                f['L']=[[0,round(rc,3),h-.03]];over=max(0,rc+wd/2-w/2)
            else:
                e,T,r1=pack_disc(k,w,h,cl);over=e if e>.004 else 0
                if k=='podium':ys=[h];f['a']=a=f['face'] if f.get('face') is not None else a
                elif k=='discGlass':
                    q=round(min(.701,h-.299) if len(T)==1 else .6,3);ys=[q]
                    for L,_ in T[:-1]:ys.append(round(ys[-1]+max(H_(c) for c in L)+.07,3))
                    f['h']=round(max(h if len(T)>1 else q+.299,ys[-1]+max(H_(c) for c in T[-1][0])+.06),3)
                else:H=min(h,1.);ys=[min(h,.85)] if len(T)==1 else [round(max(.3,H-.34),3),H] if len(T)==2 else [round(H*.42,3),round(H*.7,3),H];f['h']=ys[-1]
                f['L']=[[0,round(r1[t],3),q] for t,q in enumerate(ys)]
                for (L,S),q in zip(T,ys):
                    for c,(u,v,t) in zip(L,S):rows.append((c,u,v,t,q))
            n=len(f['ids']);S=w*.886
            for j,i in enumerate(f['ids']):X,Y,_=frame(x,y,a,d,0,-S/2+S/n*(j+.5),0);s.it[i]=[round(X,3),round(Y,3),round(a,4),round(S/n,3),round(S,3),f['h'],f['no']]
            s.rep.append((f,over,sum(W_(c)*D_(c) for c in cl)/(math.pi*w*w/4)))
        else:
            S=f.get('sides') or {0:(f.get('ids',[]),None)};over=0;fillw=0;span={}
            for sd,(ids,rem) in S.items():
                B=[]
                for i in ids:
                    B+=[(i,*b) for b in s.blocks(i,k=='rail')]
                tot=sum(b[3]-b[2] for b in B);gap=(w-.05-tot)/(len(B)+1) if B else 0;over=max(over,-gap*(len(B)+1)-.05) if B else over;u=-w/2+.025+gap;fillw+=tot
                turn=math.pi if sd<0 else 0;v0=sd*(d/4+.002)
                for n,(i,c,l,r,tr) in enumerate(B if sd>=0 else B[::-1]):
                    m=(l+r)/2;uc=u+(r-l)/2
                    vs=(min(q['b'][1] for q in c)+max(q['b'][4] for q in c))/2 if sd else 0
                    for q in c:
                        cu,cv=(q['b'][0]+q['b'][3])/2-m,(q['b'][1]+q['b'][4])/2-vs
                        if sd<0:cu,cv=-cu,-cv
                        lim=(d/2 if sd else d)/2-D_(q)/2-.012;cv=max(-lim,min(lim,cv)) if lim>0 else 0
                        rows.append((q,uc+cu,v0+cv,turn+tr,z))
                    e0,e1=(-w/2 if n==0 else u-gap/2),(w/2 if n==len(B)-1 else u+r-l+gap/2);X,Y,fi=frame(x,y,a,d,f['R'],(e0+e1)/2,sd*d/4)
                    span.setdefault(i,[e0,e1]);span[i]=[min(e0,span[i][0]),max(e1,span[i][1])];e0,e1=span[i];X,Y,fi=frame(x,y,a,d,f['R'],(e0+e1)/2,sd*d/4)
                    s.it[i]=[round(X,3),round(Y,3),round((a+fi-turn)%(2*math.pi),4),round(e1-e0,3),round(d/2 if sd else d,3),h,f['no']];u+=r-l+gap
            s.rep.append((f,max(0,over),fillw/max(1,len(S))/w))
        for c,u,v,t,q in rows:
            X,Y,fi=frame(x,y,a,d,f['R'],u,v);b=c['b'];dz=(.125-b[2] if c.get('top') else h-c['H']) if hang else q-b[2]
            for n in c['n']:s.gr.setdefault(str(c['i']),{})[n]=[round(X,3),round(Y,3),round((a+fi-t)%(2*math.pi),4),round(dz,4),round((b[0]+b[3])/2,4),round((b[1]+b[4])/2,4)]
    # ── 재기 ──
    def check(s):
        N=[(f,f['p']) for f in s.fx if f['p'] is not None];K=[(i,q,p) for i,q,p in s.kept()];bad=[];mn=9
        for a in range(len(N)):
            if N[a][0].get('soft'):continue
            for b in range(a):
                if N[b][0].get('soft') or N[a][0]['k']==N[b][0]['k'] and N[a][0]['k'] in('talk','keep'):continue
                x=N[a][1].distance(N[b][1]);mn=min(mn,x)
                if x<.945:bad.append((N[a][0]['k'],N[b][0]['k'],round(x,2)))
            for i,q,p in K:
                if q['kind'] in SOFT or N[a][0]['k'] in('desk','keep'):continue
                x=N[a][1].distance(p);mn=min(mn,x)
                if x<.945:bad.append((N[a][0]['k'],i,round(x,2)))
        U=unary_union([p for f,p in N if not f.get('soft')]+[p for i,q,p in K if q['kind'] not in SOFT]);main={}
        d=s.doors[0] if s.doors else None;C=[p for i,q,p in K if q['kind'] in('counter','count')]+[f['p'] for f in s.fx if f['k']=='desk']
        for w in(1.5,1.2,.95):
            free=s.room.buffer(-w/2+.08).difference(U.buffer(w/2-.005));gs=list(getattr(free,'geoms',[free]))
            if d and C:
                e=Point(d['x']+d['n'][0],d['y']+d['n'][1]);g=min(gs,key=lambda g:g.distance(e));main[w]=any(c.buffer(w/2+.45).intersects(g) for c in C)
        tall=[f['p'] for f in s.fx if f['h']>=1.3 and f['k'] not in('desk','keep')]+[p for i,q,p in K if (q.get('h') or 0)>=1.3 and q['kind'] not in SOFT+('counter','count')]
        see=0
        if d and C:
            for t in(-.4,0,.4):
                L=LineString([(d['x']+d['tx']*d['w']*t+d['n'][0]*.1,d['y']+d['ty']*d['w']*t+d['n'][1]*.1),C[0].centroid]);see+=not any(L.intersection(p).length>.05 for p in tall)
        ar=lambda L:sum(p.area for p in L)/s.room.area*100;a0=ar([p for i,p in s.old if s.all[i]['kind'] not in SOFT]);a1=ar([p for f,p in N if not f.get('soft')]+[p for i,q,p in K if q['kind'] not in SOFT])
        ov=[(f['k'],f['no'],round(o,2)) for f,o,z in s.rep if o>.01];em=[(f['k'],f['no']) for f,o,z in s.rep if z<.35 and f['k'] not in('win','podium')]
        nr=len(getattr(s,'r',[]));s.R=dict(줄=nr,통로=getattr(s,'A',None),좁은곳=round(mn,2),걸림=bad,주통로=main,계산대보임='%d/3'%see,덮음='%.1f→%.1f'%(a0,a1),가구=len([1 for f in s.fx if f['k'] not in('keep','talk','desk')]),본뜸=len(s.nw),넘침=ov,빈곳=em,남은상품=getattr(s,'left',[])+[i for i in s.gone if i not in set(map(str,s.it))])
        print(s.F,s.name,json.dumps(s.R,ensure_ascii=False),'·',s.note,'걸러진 칸',getattr(s,'free',''));print('   채움 %',[(f['k']+str(f['no']),round(z*100)) for f,o,z in s.rep]);return s
    def data(s,D):
        n0=len(D['fx']);m={}
        for f in s.fx:
            if f['k'] in('keep','talk'):continue
            m[f['no']]=len(D['fx']);D['fx'].append({k:v for k,v in dict(k=f['k'],x=f['x'],y=f['y'],a=f['a'],w=f['w'],d=f['d'],h=f['h'],R=f['R'],L=f.get('L'),s=s.name).items() if v or k=='a'})
        for i,v in s.it.items():D['it'][i]=v[:6]+[m[v[6]]] if len(v)>6 else v
        D['gr'].update(s.gr);D['nw']+=s.nw
def draw(s,out):
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    from matplotlib import font_manager as fm
    fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
    if os.path.exists(fp):fm.fontManager.addfont(fp);plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
    x0,y0,x1,y1=s.room.bounds;W=(x1-x0+1);H=(y1-y0+1);fig,ax=plt.subplots(1,2,figsize=(14,7*H/W+.6))
    C=dict(case2='#4b9cc4',discGlass='#e08a3c',disc2='#e08a3c',podium='#e08a3c',discRail='#e08a3c',win='#8fcfae',talk='#c9a26b',desk='#d9534f',keep='#e3c9c9',rail='#7d6fc0',fan='#4b9cc4',shelf2='#3f7f9f')
    def fill(a,p,c,z=3):
        for g in getattr(p,'geoms',[p]):
            if not g.is_empty:a.fill(*g.exterior.xy,fc=c,ec='#333',lw=.8,zorder=z)
    for a in ax:fill(a,s.room,'#f7f3ea',1);a.set_aspect('equal');a.axis('off');[a.plot([d['x']-d['tx']*d['w']/2,d['x']+d['tx']*d['w']/2],[d['y']-d['ty']*d['w']/2,d['y']+d['ty']*d['w']/2],c='#1a9a3a',lw=6,zorder=6) for d in s.doors]
    for i,p in s.old:fill(ax[0],p,'#d9534f' if s.all[i]['kind']=='counter' else '#4b9cc4' if i in s.gone else '#cfcfcf')
    for i,q,p in s.kept():fill(ax[1],p,'#d9534f' if q['kind']=='counter' else '#cfcfcf')
    for f in s.fx:
        fill(ax[1],f['p'],C.get(f['k'],'#4b9cc4'),4);c=f['p'].centroid
        if f['k'] not in('talk','keep'):ax[1].text(c.x,c.y,f['no'],ha='center',va='center',fontsize=9,color='w',zorder=9)
    ax[0].set_title(s.F+' '+s.name+' — 지금',fontsize=15);ax[1].set_title('새 안',fontsize=15);fig.tight_layout();fig.savefig(out+'/%s_%s.png'%(s.F,s.name),dpi=80);plt.close(fig)
WW=((38.06,22.23),23.48);WE=((41.45,22.36),23.98)   # 2~6층 중정 유리 원(서·동)
SHOPS=[]
def shop(F,name):
    def g(fn):SHOPS.append((F,name,fn));return fn
    return g
I_=lambda a,b:list(range(a,b+1))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shops26_plan.py')).read())
if __name__=='__main__':
    want=[a for a in sys.argv[1:] if not a.startswith('--') and '/' not in a];pic=sys.argv[sys.argv.index('--그림')+1] if '--그림' in sys.argv else None;DATA={};idn={}
    for F,name,fn in SHOPS:
        if want and name not in want and F not in want:continue
        s=fn(idn.setdefault(F,[2600]));s.check();s.data(DATA.setdefault(F,dict(fx=[],it={},gr={},nw=[])))
        if pic:draw(s,pic)
    if (want and '--쓰기' not in sys.argv) or '--표' in sys.argv:sys.exit()   # 일부만 볼 때는 자료를 안 씀
    f=A+'shops26.js';t=open(f).read();line='const DATA='+json.dumps(DATA,ensure_ascii=False,separators=(',',':'))+' //@자료 tools/shops26_make.py 가 만듦'
    t=re.sub(r'(?m)^const DATA=.*//@자료.*$',lambda m:line,t);open(f,'w').write(t);print('shops26.js 자료',len(line)//1024,'KB')
