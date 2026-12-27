#!/usr/bin/env python3
"""매장 매대 줄 깔기 (광수 12/26 12:17 OK: 벽과 같은 중심의 호 줄, 끝선은 방사선에 맞춤, 빽빽하게, 통로는 사람 다닐 만큼).
  ※ 이것을 돌리면 계산대 옮긴 것과 내려놓은 상품이 옛것으로 돌아감 → 바로 뒤에 shops26_tills.py, shops26_rest.py(0건 될 때까지)를 꼭 돌림(12/27)
  python3 tools/shops26_make.py [매장…]     배치 → lab/gpt/a26/packs/shops26.js 자료 줄 + 숫자표
  1F --층만                                  그 층 자료만 바꾸고 다른 층은 그대로(이미 광수님이 본 층이 조금이라도 달라지지 않게 늘 이것을 씀)
  --그림 <폴더>                              매장마다 전/새 안 평면 그림
매장 하나 = SHOP 함수 몇 줄(벽 원, 줄, 칸 각도, 상품 모음). 상품은 옛 것을 통째로 자리·방향·높이만 옮기고, 모자라면 같은 매장 것을 한 벌 더(멀리 떨어뜨려).
상품 크기 = 2·3층 .bin 머리, 나머지 층은 tools/shops26_lots.json(node tools/shops26_lots.js). 집기·방·문 = tools/shops26_items.json"""
import json,math,re,sys,os,gzip,struct,random,time,collections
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
    q=MAP[F]['items'].get(str(i),{});h=q.get('h',1)
    if F not in BIN and q.get('kind')=='isle':   # 행거의 짧은 봉, 탁자 아래 칸에 넣어 둔 재고는 가구 몫이라 뺌
        L=[c for c in L if not ('행거' in q['label'] and c['b'][5]-c['b'][2]<.03 and c['b'][2]>.7*h) and not ('행거' not in q['label'] and c['b'][5]<.72*h and c['b'][2]<.5*h and '곤도라' not in q['label'])]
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
        b=two(cl,w/2,(.93,) if mm else (.55,),2 if len(cl)>7 else 1)
        if b[1]:opts.append(b)
        if not b[1] or b[0]>.01:e,S=relax(C(cl),disc_in(r),rot=outward,tries=20);opts.append((e+.002,[(cl,S)],[w/2]))
    e,T,r1=min(opts,key=lambda o:o[0]);CA[key]=[e,[[[cl.index(c) for c in X],S] for X,S in T],r1];json.dump(CA,open(CF,'w'));return e,T,r1
def frame(x,y,a,d,Rs,u,v):
    """안쪽 (u,v) → 도면 x,y,φ. Rs = curve26 의 R(안 휨 0)"""
    if not Rs:X,Z,f=u,v,0
    elif Rs>0:f=u/(Rs-d);r=Rs-(v+d/2);X,Z=r*math.sin(f),Rs-d/2-r*math.cos(f)
    else:f=u/-Rs;r=-Rs+v+d/2;X,Z=r*math.sin(f),Rs-d/2+r*math.cos(f);f=-f
    return x+X*math.cos(a)+Z*math.sin(a),y+X*math.sin(a)-Z*math.cos(a),-f   # 도면에서 도는 각 = a-φ
def rectp(x,y,w,d,a):return Polygon(corners((x,y,a,w,d)))
for _M in MAP.values():   # 크기가 안 적힌 수선·가봉 접수대도 자리를 차지함
    for _q in _M['items'].values():
        if _q.get('kind')=='tailor' and 'w' not in _q:_q.update(w=.95,d=.6,h=.95,a=_q.get('a') or 0);_q['poly']=corners((_q['x'],_q['y'],_q['a'],.95,.6))
for _F in('8F','9F','10F'):   # 이 층들 자료의 가로·깊이는 바닥 네모 그대로라 누운 매대가 뒤바뀜 → 첫 변이 가로
    for _q in MAP[_F]['items'].values():
        if len(_q.get('poly') or ())==4 and _q['kind'] in('isle','dgon','flat','flat2','demo'):_p=_q['poly'];_q.update(w=round(math.dist(_p[0],_p[1]),3),d=round(math.dist(_p[1],_p[2]),3))
for _F in('10F',):   # 계산대 등은 같은 번호의 소품이 덮어써서 층 자료에서 다시 읽음
    _s=open(A+'floor-%s.js'%_F).readline();_d=json.JSONDecoder().raw_decode(_s[_s.index('={')+1:])[0]
    for _i,_q in _d['unit'+_F[:-1]]['items']:
        _m=MAP[_F]['items'].get(str(_i))
        if _m and not isinstance(_m['kind'],str) and _q.get('box'):_b=_q['box'];_m.update(kind=_q['kind'],label=_q['label'],x=(_b[0]+_b[2])/2,y=(_b[1]+_b[3])/2,w=round(_b[2]-_b[0],3),d=round(_b[3]-_b[1],3),h=_q['h'],poly=[[_b[0],_b[1]],[_b[2],_b[1]],[_b[2],_b[3]],[_b[0],_b[3]]])
    for _q in MAP[_F]['items'].values():
        if _q['kind'] in('isle','flat'):_q['w'],_q['d']=max(_q['w'],_q['d']),min(_q['w'],_q['d'])
NOCLONE={'10F':set(range(400)),'8F':{51,111,112,116},'9F':set(range(400))}   # 상품이 따로 구워져 있어 본뜰 수 없는 것
SOFT=('gate','swing','sgate','chair','stool','mirror','ext','fire','part','locker','exitsign','shopsign','queue','guide')
DOOR_IN={'6F':[dict(x=65.2,y=19.68,tx=-.1103,ty=.9939,w=2.27,name='open 뉴발란스키즈')]}   # 유리벽에 난 둘째 입구(매장 안 매장)
class Shop:
    def __init__(s,F,zone,name,take=(),kinds=(),O=(40.,24.),east=False,skip=()):
        M=MAP[F];s.F,s.name,s.O,s.O0,s.e=F,name,O,O,east;r=max((r for r in M['rooms'] if r['n']==zone),key=lambda r:r['a'] or 0);p=Polygon(r['r'][0],r['r'][1:]);s.room=p if p.is_valid else p.buffer(0)
        s.items=M['items'];s.all={i:q for i,q in s.items.items() if q.get('zone')==zone and 'w' in q};s.gone=set(map(str,take))|{i for i,q in s.all.items() if q['kind'] in kinds and int(re.sub(r'\D','',i) or 0) not in skip}
        s.fx=[];s.it={};s.gr={};s.nw=[];s.note=[];s.doors=[];s.side=[];s.near=next(i for i,q in s.all.items() if i not in s.gone and q.get('room'))
        for d in M['doors']+DOOR_IN.get(F,[]):
            if (F=='10F' and '유리 자동문' in d['name'] or 'open' in d['name'] or '들어가는' in d['name']) and s.room.exterior.distance(Point(d['x'],d['y']))<.6:
                n=(-d['ty'],d['tx'])
                if not s.room.contains(Point(d['x']+n[0]*.5,d['y']+n[1]*.5)):n=(d['ty'],-d['tx'])
                d=dict(d,n=n);d['zone']=rectp(d['x']+n[0],d['y']+n[1],d['w'],2,math.atan2(d['ty'],d['tx'])).intersection(s.room);s.doors.append(d)
        s.old=[(i,Polygon(q['poly'])) for i,q in s.all.items()]
        if F=='1F':s.doors.sort(key=lambda d:-d['w'])   # 넓은 입구 먼저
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
    line=0   # 네모 방: 줄은 곧게, 매대 하나하나만 같은 각도(line 도)로 휨
    def bent(s,r,d,t0,t1):
        x,y=s.P(r,(t0+t1)/2);L=(t1-t0)*D2*r;Rm=L/(s.line*D2);a=math.atan2(s.O[0]-x,-(s.O[1]-y));Rs=Rm+d/2;w=L*(1-d/2/Rm);n=12
        return x,y,a,w,Rs,Polygon([frame(x,y,a,d,Rs,(k/n-.5)*w,-d/2)[:2] for k in range(n+1)]+[frame(x,y,a,d,Rs,(k/n-.5)*w,d/2)[:2] for k in range(n,-1,-1)])
    def arc(s,r,d,t0,t1):
        if s.line:return s.bent(r,d,t0,t1)[5]
        n=20;T=[t0+(t1-t0)*k/n for k in range(n+1)];return Polygon([s.P(r+d/2,t) for t in T]+[s.P(r-d/2,t) for t in T[::-1]])
    def lane(s,w=1.5):
        o=[];c=[Point(q['x'],q['y']) for i,q,p in s.kept() if q['kind'] in('counter','count','count2')]+[Point(f['x'],f['y']) for f in s.fx if f['k']=='desk']
        for d in s.doors[:1]:
            for p in c[:1]:o.append(LineString([(d['x'],d['y']),p]).buffer(w/2,cap_style=2))
        return o
    def ok(s,p,gap=.95,lane=True,wall=.95,win=False):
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
            if p.distance(f['p'])<(.3 if win and f['k']=='win' else gap):return f['k']+str(f['no'])
        return ''
    def add(s,k,x,y,a,w,d,h,R=0,p=None,**o):
        f=dict(no=len(s.fx),k=k,x=x,y=y,a=a,w=w,d=d,h=h,R=R,p=p,**o);s.fx.append(f);return f
    def seg(s,r,t0,t1,d,k,h,**o):
        """중심에서 r, 각도 t0~t1 의 호 가구. 앞(+v) = 복도(중심) 쪽"""
        if s.line:x,y,a,w,Rs,p=s.bent(r,d,t0,t1);return s.add(k,round(x,3),round(y,3),round(a%(2*math.pi),4),round(w,3),d,h,round(Rs,3),p,**o)
        x,y=s.P(r,(t0+t1)/2);w=(t1-t0)*D2*(r-d/2);a=math.atan2(s.O[0]-x,-(s.O[1]-y));return s.add(k,round(x,3),round(y,3),round(a%(2*math.pi),4),round(w,3),d,h,round(r+d/2,3),s.arc(r,d,t0,t1),**o)
    def rows(s,spec,hold={},extra=3,swap={}):
        """줄마다 (종류,높이,모음). hold = {(줄,칸):함수}. 뒤 칸이 걸리면 칸을 건너뜀(원형이 받을 수 있게 s.free 에 적음)"""
        s.free=[];s.held=set(hold)
        for j,(k,h,pool) in enumerate(spec):
            for b in range(-extra,s.nb+extra):
                if (j,b) in hold:hold[(j,b)](j,b);continue
                t0,t1=s.bay(b);p=s.arc(s.r[j],s.ds[j],t0,t1);c=s.ok(p)
                if c:
                    if 0<=b:s.free.append((j,b,c))
                    continue
                K,H_0,pl=swap.get((j,b),(k,h,pool));f=s.seg(s.r[j],t0,t1,s.ds[j],K,H_0,pool=pl,rb=(j,b))
        return s
    def piece(s,k,x,y,deg,L,d,h,**o):
        """줄 없이 하나만: 앞이 deg 쪽을 보는 같은 휨의 매대"""
        O,l=s.O,s.line;s.O=(x+2000*math.cos(deg*D2),y+2000*math.sin(deg*D2));s.line=11.7;q=L/2/2000/D2;t=deg+180;e=s.e;s.e=False;p=s.arc(2000,d,t-q,t+q);c=s.ok(p,lane=False)
        if c:s.note.append('매대 걸림 %s(%s)'%(c,k))
        f=s.seg(2000,t-q,t+q,d,k,h,**o);s.O,s.line,s.e=O,l,e;return f
    def disc(s,x,y,w,h,k,src=None,pool=None,face=None,gap=.95,lane=False,force=False):
        p=Point(x,y).buffer(w/2,24);c=s.ok(p,gap,lane)
        if c and not force:s.note.append('원형 못 놓음(%s) %.1f,%.1f'%(c,x,y));return None
        return s.add(k,round(x,3),round(y,3),0,w,w,h,p=p,src=src,pool=pool,face=face)
    def disc_at(s,j,b,w,h,k,where='start',**o):
        """줄의 호 위, 칸 시작선에서 반지름만큼(같은 틈)"""
        t0,t1=s.bay(b);q=w/2/s.r[j]/D2;x,y=s.P(s.r[j],t0+q if where=='start' else t1-q if where=='end' else (t0+t1)/2);return s.disc(x,y,w,h,k,**o)
    def axis_disc(s,q,w,h,k,**o):
        d=s.doors[0];c=next((v for i,v,p in s.kept() if v['kind'] in('counter','count','count2')),None) or next(f for f in s.fx if f['k']=='desk');L=math.hypot(c['x']-d['x'],c['y']-d['y']);return s.disc(d['x']+(c['x']-d['x'])*q/L,d['y']+(c['y']-d['y'])*q/L,w,h,k,**o)
    def win(s,c,Rg,bays,L,d,h,srcs,off=.3,at=None,bend=None):
        """쇼윈도 단: 유리(중심 c, 반지름 Rg)와 나란히, 각 칸 가운데 선 위"""
        for b,src in zip(at or bays,srcs):
            O=s.O0 if at else s.O;t=s.T(b if at else sum(s.bay(b))/2)*D2;ux,uy=math.cos(t),math.sin(t);wx,wy=O[0]-c[0],O[1]-c[1];B=ux*wx+uy*wy;r=Rg+off+d/2;rr=-B+math.sqrt(B*B-(wx*wx+wy*wy-r*r));x,y=O[0]+rr*ux,O[1]+rr*uy
            a=math.atan2(c[0]-x,-(c[1]-y));c0=c
            if bend:r=L/(bend*D2);v=math.hypot(c[0]-x,c[1]-y);c0=(x+(c[0]-x)/v*r,y+(c[1]-y)/v*r)   # 다른 매대와 같은 각도로 휨
            q=L/2/r;th=math.atan2(y-c0[1],x-c0[0]);T=[th-q+2*q*i/10 for i in range(11)]
            p=Polygon([(c0[0]+(r+d/2)*math.cos(z),c0[1]+(r+d/2)*math.sin(z)) for z in T]+[(c0[0]+(r-d/2)*math.cos(z),c0[1]+(r-d/2)*math.sin(z)) for z in T[::-1]]);e=s.ok(p,.9,wall=.12,win=True)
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
            c=s.ok(rectp(x,y,1.45,.8,face),lane=False)
            if c and not c.startswith('talk'):s.note.append('상담 걸림 '+c)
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
        if isinstance(i,tuple):   # 상품 하나만 떼어 놓을 때 (집기, 몇째 줄)
            G=s.cl(i[0]);return [G[i[1]]] if i[1]<len(G) else []
        q=s.items[str(s.src.get(i,i))];o=clusters(s.F,s.src.get(i,i)) or [dict(n=['*'],b=[-q['w']/2+.02,-q['d']/2+.02,q['h'],q['w']/2-.02,q['d']/2-.02,q['h']+.3])]
        for c in o:c['i']=i;c['H']=s.items[str(s.src.get(i,i))]['h']
        return o
    def blocks(s,i,rail):
        """(묶음들,왼,오른,돌림). 사방 행거를 곧은 봉에 걸 때는 팔마다 떼어 옷 폭이 봉과 직각이 되게"""
        c=s.cl(i);i=i[0] if isinstance(i,tuple) else i
        if rail and '사방' in s.items[str(s.src.get(i,i))]['label']:
            o=[]
            for q in c:
                t=W_(q)>D_(q)+.04 and q['b'][2]<q['H']-.06;m=(q['b'][0]+q['b'][3])/2;w=(D_(q) if t else W_(q))/2;q['top']=q['b'][2]>=q['H']-.06;o.append(([q],m-w,m+w,math.pi/2 if t else 0))
            return o
        return [(c,min(q['b'][0] for q in c),max(q['b'][3] for q in c),0)] if c else []
    def ends(s,k,w,h,lim=9,**o):
        """줄 끝마다 같은 호 위에 원형 하나씩(칸 끝선에서 한 틈). 들어갈 자리에만"""
        n=0;each=o.pop('each',None)
        for j in range(len(s.r)-1,-1,-1):
            B=[f['rb'][1] for f in s.fx if f.get('rb') and f['rb'][0]==j]
            if not B:continue
            for b,wh in((max(B)+1,'start'),(min(B)-1,'end')):
                if n<lim and (j,b) not in s.held:
                    q=w/2/s.r[j]/D2;t0,t1=s.bay(b);x,y=s.P(s.r[j],t0+q if wh=='start' else t1-q);p=Point(x,y).buffer(w/2,24)
                    if not s.ok(p):
                        if each is not None:o['src']=each[n]
                        s.add(k,round(x,3),round(y,3),0,w,w,h,p=p,**o);n+=1
        return n
    def clone(s,i):
        s.idn[0]+=1;n=s.idn[0];s.src[n]=s.src.get(i,i);s.nw.append([n,s.src[n],int(s.near) if s.near.isdigit() else s.near]);return n
    def fill(s,pools,idn,once=False):
        """줄마다 상품 나눠 올리기. 모든 옛 상품을 한 번씩 먼저, 남는 자리는 한 벌 더(가장 오래전에 놓은 것부터)"""
        s.idn=idn;s.src={};s.rep=[];s.left=[]
        for f in s.fx:
            if f.get('src'):f['ids']=[s.clone(-i) if isinstance(i,int) and i<0 else i for i in f['src']];s.gone|=set(str(i) for i in f['src'] if not (isinstance(i,int) and i<0))
        lab=lambda i:s.items[str(s.src.get(i,i))]
        shelved=lambda i:s.F in NOCLONE   # 8층부터는 매대 한 칸을 통째로
        wrong=lambda i,p:s.F in NOCLONE and i not in pools[p[4]]   # 높이·선반이 맞는 제 종류 가구에만
        wd={}
        def width(i,rl=False):
            k=(i,rl)
            if k not in wd:c=s.blocks(i,rl);wd[k]=sum(b[2]-b[1]+.015 for b in c) if c else 9
            return wd[k]
        dep=lambda i:max(q['b'][4] for q in s.cl(i))-min(q['b'][1] for q in s.cl(i))
        plan=[]
        for f in s.fx:
            if f.get('pool'):
                for sd in ((1,-1) if f['k'] in('case2','shelf2','cosm') and f['d']>=1 else (0,)):plan.append([f,sd,[],f['w']-.045,f['pool']])
        def ring(cl):
            g=[c for c in cl if c['b'][2]<c['H']-.06];n=len(g);wd=max([max(W_(c),D_(c)) for c in g] or [9]);return max(.3,n*(max([min(W_(c),D_(c)) for c in g] or [9])+.015)/(2*math.pi)+wd/2 if n>2 else .3)+wd/2
        def packs(f,ids):return pack_disc(f['k'],f['w'],f['h'],[c for i in ids for c in s.cl(i)])[0]<=.012 if f['k']!='discRail' else True
        for name,ids in pools.items():
            if once:ids=sorted(ids,key=lambda i:-width(i,'행거' in lab(i)['label']))   # 큰 것부터
            Q=deque(ids);mine=[p for p in plan if p[4]==name];left=set(ids)
            for f in s.fx:   # 원형: 작은 것 하나~둘
                if f.get('few')==name:
                    small=sorted(Q,key=lambda i:(i not in left,lab(i)['w']*lab(i)['d']))
                    if f['k']=='discRail':small=sorted([i for i in small if '사방' in lab(i)['label']] or small,key=lambda i:(ring(s.cl(i))>f['w']/2+.18,-len(s.cl(i))))
                    take=next(([i] for i in small if packs(f,[i])),[small[0]] if small else [])
                    if f['k']!='discRail':
                        for i in small:
                            if i not in take and i in left and packs(f,take+[i]):take.append(i);break
                    for i in take:Q.remove(i);Q.append(i);left.discard(i)
                    plan.append([f,'원',take,0,name])
            for p in mine:
                rl=p[0]['k']=='rail'
                while Q and len(p[2])<12:
                    c=[i for i in Q if (not once and i not in NOCLONE.get(s.F,()) or i in left) and width(i,rl)+.008<=p[3] and i not in p[2] and (rl or dep(i)<=(p[0]['d']/2 if p[1] else p[0]['d']+.03))]
                    if not c and rl and not once and p[3]>.25:c=[i for i in Q if width(i,rl)+.008<=p[3] and p[2].count(i)<2 and p[2][-1:]!=[i]]   # 행거는 같은 옷 한 벌 더
                    if not c:break
                    i=next((i for i in c if i in left),c[0])
                    if p[3]-width(i,rl)<min(width(q,rl) for q in Q):i=max([q for q in c if q in left] or c[:max(5,len(c)//2)],key=lambda q:width(q,rl))
                    Q.remove(i);Q.append(i);p[2].append(i);p[3]-=width(i,rl)+.008;left.discard(i)
            s.left+=[i for i in ids if i in left and str(i) not in s.it]
        # 못 들어간 상품: 다른 매대의 두 번째 벌 자리에
        cnt=lambda j:sum(q[2].count(j) for q in plan)
        for i in list(s.left):
            hang='행거' in lab(i)['label']
            for p in plan:
                k=p[0]['k']
                if wrong(i,p):continue
                if p[1]=='원':
                    if k in('disc2','discGlass') and not hang and p[2] and all(cnt(j)>1 for j in p[2]) and packs(p[0],[i]):p[2][:]=[i];s.left.remove(i);break
                    if k=='discRail' and hang and '사방' in lab(i)['label'] and cnt(p[2][0])>1:p[2][:]=[i];s.left.remove(i);break
                    continue
                if (k=='rail')!=hang or k in('case2','cosm') or not p[1] and k!='rail' and dep(i)>p[0]['d']+.03:continue
                w=width(i,k=='rail')
                if w+.02<=p[3]:p[2].append(i);p[3]-=w+.02;s.left.remove(i);break
                D=[j for j in p[2] if cnt(j)>1]
                need=None
                for r in range(1,len(D)+1):
                    if sum(width(j,k=='rail')+.02 for j in D[:r])+p[3]>=w+.02:need=D[:r];break
                if need:
                    for j in need:p[2].remove(j);p[3]+=width(j,k=='rail')+.02
                    p[2].append(i);p[3]-=w+.02;s.left.remove(i);break
        # 그래도 남은 것은 상품 하나씩 떼어 빈틈에(자리가 없으면 두 번째 벌을 하나 뺌)
        for i in list(s.left):
            if s.F in NOCLONE:break
            hang='행거' in lab(i)['label'];m=0;todo=[]
            if sum(p[3] for p in plan if p[1]!='원' and p[0]['k']!='case2' and (p[0]['k']=='rail')==hang)<(width(i,hang) if width(i,hang)<9 else 2)*2.2:
                e=0
                for p in plan:
                    j=next((j for j in p[2] if p[1]!='원' and p[0]['k']!='case2' and (p[0]['k']=='rail')==hang and cnt(j)>1),None)
                    if j is not None:p[2].remove(j);p[3]+=width(j,hang)+.008;e+=1
                    if e>=3:break
            while s.cl((i,m)):todo.append((i,m));m+=1
            put=[]
            for t in todo:
                H=[p for p in plan if p[1]!='원' and p[0]['k']!='case2' and (p[0]['k']=='rail')==hang and p[3]>=width(t,hang)+.015 and (hang or dep(t)<=p[0]['d'])]
                if not H:
                    H=[p for p in plan if p[1]=='원' and p[0]['k'] in('disc2','podium') and not hang and packs(p[0],p[2]+[t])]
                    if not H:break
                    H[0][2].append(t);put.append((H[0],t));continue
                p=max(H,key=lambda p:p[3]);p[2].append(t);p[3]-=width(t,hang)+.015;put.append((p,t))
            if len(put)==len(todo):s.left.remove(i)
            else:
                for p,t in put:
                    p[2].remove(t)
                    if p[1]!='원':p[3]+=width(t,hang)+.015
        for p in plan if s.F in NOCLONE and not s.left else ():   # 통째 칸: 빈칸에는 같은 매장 것을 한 벌 더(다른 매대에 적게 놓인 것부터)
            while p[1]!='원':
                C=[i for i in pools[p[4]] if i not in NOCLONE[s.F] and i not in p[2] and width(i)+.008<=p[3]]
                if not C:break
                i=min(C,key=lambda i:(sum(q[2].count(i) for q in plan),pools[p[4]].index(i)*7%11));p[2].append(i);p[3]-=width(i)+.008
        for p in plan:   # 화장품 카운터의 빈틈: 같은 매장 상품을 하나씩 더(그쪽 면에 없는 것으로)
            if p[0]['k']!='cosm' or s.left:continue
            C=[(i,m) for i in pools[p[4]] if i not in p[2] for m in range(len(s.cl(i)))];random.Random(p[0]['no']*2+(p[1]>0)).shuffle(C)
            for i,m in C:
                w=width((i,m))+.015
                if w<=p[3]-.04*(len(p[2])>3):p[2].append((s.clone(i),m));p[3]-=w
        if getattr(s,'idn2',None):   # 빈 행거 채우기(광수 12/27 5층 12시: 옷 없는 행거 틀). 같은 매장 옷을 한 벌 더, 번호는 따로
            keep=s.idn;s.idn=s.idn2
            for p in plan:
                if p[0]['k']!='rail' or p[1]=='원':continue
                n_=0
                while p[3]>.12*p[0]['w'] and n_<14:
                    C=[i for i in pools[p[4]] if width(i,True)+.008<=p[3]]
                    if not C:break
                    src=lambda i:s.src.get(i,i);last=src(p[2][-1]) if p[2] else None
                    i=min(C,key=lambda i:(src(i)==last,sum(src(j)==src(i) for q in plan if q[0]['k']=='rail' for j in q[2]),pools[p[4]].index(i)));w=width(i,True)+.008;p[2].append(s.clone(i));p[3]-=w;n_+=1
            s.idn=keep
        seen=set()
        for p in plan:
            for n,i in enumerate(p[2]):
                if isinstance(i,tuple):continue
                if i in seen:p[2][n]=s.clone(i)
                seen.add(i)
            if p[1]=='원':p[0]['ids']=p[2]
            else:p[0].setdefault('sides',{})[p[1]]=(p[2],p[3])
        for ids in pools.values():s.gone|=set(map(str,ids))
        for f in s.fx:s.place(f)
        for i in list(s.left):   # 화장품: 상품 하나하나를 앞턱·윗단의 빈자리에
            C=sorted(s.cl(i),key=lambda c:-W_(c));put=[]
            for c in C:
                g=next((g for f in sorted([f for f in s.fx if f['k']=='cosm'],key=lambda f:len(f['flat'])/f['w']) if (g:=s.tier(f,c))),None)
                if not g:break
                g[0]['flat'].append((g[1],g[2],W_(c),D_(c)));put.append((c,*g))
            if not C or len(put)<len(C):
                for c,f,u,v,z in put:f['flat'].remove((u,v,W_(c),D_(c)))
                continue
            for c,f,u,v,z in put:
                X,Y,fi=frame(f['x'],f['y'],f['a'],f['d'],f['R'],u,v);b=c['b'];A=round((f['a']+fi-(math.pi if v<0 else 0))%(2*math.pi),4)
                for n in c['n']:s.gr.setdefault(str(i),{})[n]=[round(X,3),round(Y,3),A,round(z-b[2],4),round((b[0]+b[3])/2,4),round((b[1]+b[4])/2,4)]
                s.it[i]=[round(X,3),round(Y,3),A,round(W_(c),3),round(D_(c),3),f['h'],f['no']]
            s.left.remove(i)
        # 끝까지 남은 평대 상품: 상품 하나하나를 평대 윗면의 빈자리(가로·앞뒤 모두 봄)에
        for i in list(s.left):
            if '행거' in lab(i)['label'] or shelved(i):continue
            C=sorted(s.cl(i),key=lambda c:-W_(c)*D_(c));put=[]
            for c in C:
                hit=None
                for f in sorted([f for f in s.fx if f['k'] in('fan','win') and 'flat' in f],key=lambda f:sum(b[2]*b[3] for b in f['flat'])/f['w']/f['d']):
                    g=s.spot(f,c)
                    if g:hit=(f,*g);break
                if not hit:break
                f,u,v=hit;f['flat'].append((u,v,W_(c),D_(c)));put.append((c,f,u,v))
            if len(put)<len(C):
                for c,f,u,v in put:f['flat'].remove((u,v,W_(c),D_(c)))
                continue
            for c,f,u,v in put:
                X,Y,fi=frame(f['x'],f['y'],f['a'],f['d'],f['R'],u,v);b=c['b']
                for n in c['n']:s.gr.setdefault(str(i),{})[n]=[round(X,3),round(Y,3),round((f['a']+fi)%(2*math.pi),4),round(f['h']-b[2],4),round((b[0]+b[3])/2,4),round((b[1]+b[4])/2,4)]
            c,f,u,v=put[0];X,Y,fi=frame(f['x'],f['y'],f['a'],f['d'],f['R'],u,v);s.it[i]=[round(X,3),round(Y,3),round((f['a']+fi)%(2*math.pi),4),round(W_(c),3),round(D_(c),3),f['h'],f['no']];s.left.remove(i)
        s.dense([i for v in pools.values() for i in v if '행거' not in lab(i)['label']])
        return s
    def tier(s,f,c,m=.012):
        w,d=W_(c),D_(c)
        for lo,hi,z in((.045,.405,1.049),(.43,.64,.806)) if (c['b'][1]+c['b'][4])/2<.12 else ((.43,.64,.806),(.045,.405,1.049)):
            if d>hi-lo:continue
            U=f['w']/2-w/2-.03
            for sd in(1,-1):
                for v in((lo+hi)/2,lo+d/2,hi-d/2):
                    for a in range(int(2*U/.03)+1):
                        u=-U+a*.03
                        if all(abs(u-q[0])>=(w+q[2])/2+m or abs(sd*v-q[1])>=(d+q[3])/2+m for q in f['flat']):return f,u,sd*v,z
    def spot(s,f,c,m=.012,edge=.025):
        w,d=W_(c),D_(c);disc=not f['R'];lim=f['w']/2-edge;inn=f['L'][1][1]+.01 if disc and len(f.get('L') or [])==2 else 0;U,V=f['w']/2-w/2-edge-.005,f['d']/2-d/2-edge
        if U<0 or V<0:return None
        for b in sorted(range(int(2*V/.03)+1),key=lambda b:-abs(-V+b*.03)):   # 앞뒤 가장자리 줄부터
            v=-V+b*.03
            for a in range(int(2*U/.04)+1):
                u=-U+a*.04
                if disc and math.hypot(abs(u)+w/2,abs(v)+d/2)>lim:continue
                if inn and math.hypot(max(0,abs(u)-w/2),max(0,abs(v)-d/2))<inn:continue
                if all(abs(u-q[0])>=(w+q[2])/2+m or abs(v-q[1])>=(d+q[3])/2+m for q in f['flat']):return u,v
    def dense(s,ids,want=.6,dm=.1,most=3):
        """성긴 평대의 빈자리에 같은 매장 상품을 하나씩 더(그 평대에 없는 것으로)"""
        P=[(i,k,c) for i in ids for k,c in enumerate(s.cl(i)) if c['n']!=['*'] and W_(c)>dm+.02 and D_(c)>dm and .03<H_(c)<.45 and W_(c)*D_(c)<.3]
        if not P:return
        r=random.Random(5);r.shuffle(P);Q=deque(P);use={}
        for f in s.fx:
            if 'flat' not in f or not(f['k'] in('fan','win') or f['k']=='disc2' and len(f['L'])<3):continue
            if f['k']=='win' and any(s.items[str(s.src.get(b,b))]['kind']=='stage' or '모형' in s.items[str(s.src.get(b,b))]['label'] for b in (x[0] if isinstance(x,tuple) else x for x in f.get('ids',[]))):continue   # 마네킹 단은 그대로
            A0=f['w']*f['d'] if f['R'] else math.pi*f['w']**2/4
            have=set(s.src.get(i[0] if isinstance(i,tuple) else i,i[0] if isinstance(i,tuple) else i) for ids_,_ in f.get('sides',{}).values() for i in ids_);miss=0;mine={};rep_=0
            while sum(b[2]*b[3] for b in f['flat'])/A0<want:
                if miss>=len(Q):
                    if rep_>=most:break
                    rep_+=1;miss=0
                i,k,c=Q[0];Q.rotate(-1)
                if s.src.get(i,i) in have and rep_<1 or mine.get((i,k),0)>rep_:miss+=1;continue
                g=s.spot(f,c,.02,.03)
                if not g:miss+=1;continue
                miss=0;u,v=g;f['flat'].append((u,v,W_(c),D_(c)));mine[(i,k)]=n_=mine.get((i,k),0)+1
                if (f['no'],i,n_) not in use:use[(f['no'],i,n_)]=s.clone(i)
                j=use[(f['no'],i,n_)];X,Y,fi=frame(f['x'],f['y'],f['a'],f['d'],f['R'],u,v);b=c['b']
                for n in c['n']:s.gr.setdefault(str(j),{})[n]=[round(X,3),round(Y,3),round((f['a']+fi)%(2*math.pi),4),round((f['h'] if f['R'] else f['L'][0][2])-b[2],4),round((b[0]+b[3])/2,4),round((b[1]+b[4])/2,4)]
                s.it.setdefault(j,[round(X,3),round(Y,3),round((f['a']+fi)%(2*math.pi),4),round(W_(c),3),round(D_(c),3),f['h'],f['no']])
    def bench(s,j,b,pairs):
        """등 맞댄 의자 한 쌍씩, 줄의 호 위 같은 간격"""
        t0,t1=s.bay(b);n=2
        for q,pr in enumerate(pairs):   # pr = 의자 둘(+발 거울): 묶음째 돌려 옮김
            t=t0+(t1-t0)*(q+.5)/n;I=[s.items[str(i)] for i in pr];S_=[k for k in I if k['kind']=='sofa'];cx,cy=sum(k['x'] for k in S_)/len(S_),sum(k['y'] for k in S_)/len(S_);x,y=s.P(s.r[j],t);A_=math.atan2(s.O[0]-x,-(s.O[1]-y))
            da=(A_-(S_[0].get('a') or 0)+math.pi/2)%math.pi-math.pi/2
            d=sum(k['d'] for k in S_)
            for i,k in zip(pr,I):X,Y=k['x']-cx,k['y']-cy;s.it[i]=[round(x+X*math.cos(da)-Y*math.sin(da),3),round(y+X*math.sin(da)+Y*math.cos(da),3),round((k.get('a') or 0)+da,4)];s.gone.add(str(i))
            for m,i in enumerate(pr[len(S_):]):   # 발 거울: 의자 맞은편, 옆 줄 매대 밑에 기대어
                so=s.it[pr[m]] if len(S_)>1 else s.it[pr[0]];vx,vy=math.sin(so[2]),-math.cos(so[2]);e=1
                if len(S_)>1 and (so[0]-x)*vx+(so[1]-y)*vy<0:e=-1
                L=d/2+s.A-.1;s.it[i]=[round(x+vx*e*L,3),round(y+vy*e*L,3),round(so[2]+(math.pi if e>0 else 0),4)]
            p=rectp(x,y,S_[0]['w'],d,A_);c=s.ok(p,lane=False,gap=.9)
            if c and not c.startswith('talk'):s.note.append('의자 걸림 '+c)
            s.add('talk',x,y,A_,S_[0]['w'],d,.45,p=p)
    def place(s,f):
        k=f['k']
        if k in('keep','talk','desk'):return
        x,y,a,w,d,h=(f[t] for t in('x','y','a','w','d','h'));rows=[];z=round(h-.299,3) if k=='case2' else h;hang=k in('rail','discRail')
        if k=='case2':f['L']=[[0,w,z]]
        if k=='step':f['L']=[[0,w,.95],[0,w,1.2,d/2,-d/4]]
        if k=='gond2' and s.F=='10F':f['L']=[[0,w,.12 if s.name=='문구' else .1]]   # 칸 선반은 상품과 함께 옮김
        elif k=='gond2':f['L']=[[0,w,q] for q in(.112,.454,.796)]
        if k=='cosm':f['L']=[[0,w,.806],[0,w,1.049]]   # 앞턱·윗단(옛 섬과 같은 높이)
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
            for j,i in enumerate(f['ids']):
                if isinstance(i,tuple):
                    i=i[0]
                    if i in s.it:continue
                X,Y,_=frame(x,y,a,d,0,-S/2+S/n*(j+.5),0);s.it[i]=[round(X,3),round(Y,3),round(a,4),round(S/n,3),round(S,3),f['h'],f['no']]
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
                        if k=='rail' and tr is not None and '사방' in s.items[str(s.src.get(i[0] if isinstance(i,tuple) else i,i[0] if isinstance(i,tuple) else i))]['label'] and not q.get('top'):cv=0   # 봉 바로 아래
                        if k=='cosm':   # 앞쪽 것은 앞턱, 나머지는 윗단
                            vv=(q['b'][1]+q['b'][4])/2;D=D_(q)/2;up=vv<.12;vv=max(.045+D,min(.405-D,vv+.275)) if up else max(.43+D,min(.64-D,vv+.325));rows.append((q,uc+cu,sd*vv,turn+tr,1.049 if up else .806));continue
                        rows.append((q,uc+cu,v0+cv,turn+tr,z))
                    e0,e1=(-w/2 if n==0 else u-gap/2),(w/2 if n==len(B)-1 else u+r-l+gap/2);X,Y,fi=frame(x,y,a,d,f['R'],(e0+e1)/2,sd*d/4)
                    if isinstance(i,tuple):
                        i=i[0]
                        if i in s.it:u+=r-l+gap;continue
                    span.setdefault(i,[e0,e1]);span[i]=[min(e0,span[i][0]),max(e1,span[i][1])];e0,e1=span[i];X,Y,fi=frame(x,y,a,d,f['R'],(e0+e1)/2,sd*d/4)
                    s.it[i]=[round(X,3),round(Y,3),round((a+fi-turn)%(2*math.pi),4),round(e1-e0,3),round(d/2 if sd else d,3),h,f['no']];u+=r-l+gap
            s.rep.append((f,max(0,over),fillw/max(1,len(S))/w))
        if f['k']=='rail':s.out=getattr(s,'out',0)+sum(1 for c,u,v,t,q in rows if abs(u)+(W_(c) if abs(math.sin(t))<.7 else D_(c))/2>w/2+.005)
        f['flat']=[(u,v,*((W_(c),D_(c)) if abs(math.sin(t))<.7 else (D_(c),W_(c)))) for c,u,v,t,q in rows]
        for c,u,v,t,q in rows:
            X,Y,fi=frame(x,y,a,d,f['R'],u,v);b=c['b'];dz=(.125-b[2] if c.get('top') else h-c['H']) if hang else q-b[2]
            for n in c['n']:s.gr.setdefault(str(c['i']),{})[n]=[round(X,3),round(Y,3),round((a+fi-t)%(2*math.pi),4),round(dz,4),round((b[0]+b[3])/2,4),round((b[1]+b[4])/2,4)]
    # ── 재기 ──
    def main_ok(s):
        N=[f['p'] for f in s.fx if f['p'] is not None and not f.get('soft')];K=[(q,p) for i,q,p in s.kept()];d=s.doors[0] if s.doors else None;C=[p for q,p in K if q['kind'] in('counter','count','count2')]+[f['p'] for f in s.fx if f['k']=='desk']
        if not d or not C:return True,3
        U=unary_union(N+[p for q,p in K if q['kind'] not in SOFT]);free=s.room.buffer(-.67).difference(U.buffer(.745));gs=list(getattr(free,'geoms',[free]));e=Point(d['x']+d['n'][0],d['y']+d['n'][1])
        ok=bool(gs) and not free.is_empty and any(c.buffer(1.2).intersects(min(gs,key=lambda g:g.distance(e))) for c in C)
        tall=[f['p'] for f in s.fx if f['h']>=1.3 and f['k'] not in('desk','keep')]+[p for q,p in K if (q.get('h') or 0)>=1.3 and q['kind'] not in SOFT+('counter','count','count2')];see=0
        for t in(-.4,0,.4):
            L=LineString([(d['x']+d['tx']*d['w']*t+d['n'][0]*.1,d['y']+d['ty']*d['w']*t+d['n'][1]*.1),C[0].centroid]);see+=not any(L.intersection(p).length>.05 for p in tall)
        return ok,see
    def check(s):
        N=[(f,f['p']) for f in s.fx if f['p'] is not None];K=[(i,q,p) for i,q,p in s.kept()];bad=[];mn=9
        for a in range(len(N)):
            if N[a][0].get('soft'):continue
            for b in range(a):
                if N[b][0].get('soft') or N[a][0]['k']==N[b][0]['k'] and N[a][0]['k'] in('talk','keep','win'):continue
                x=N[a][1].distance(N[b][1]);mn=min(mn,x)
                if x<.945:bad.append((N[a][0]['k'],N[b][0]['k'],round(x,2)))
            for i,q,p in K:
                if q['kind'] in SOFT or N[a][0]['k'] in('desk','keep'):continue
                x=N[a][1].distance(p);mn=min(mn,x)
                if x<.945:bad.append((N[a][0]['k'],i,round(x,2)))
        U=unary_union([p for f,p in N if not f.get('soft')]+[p for i,q,p in K if q['kind'] not in SOFT]);main={}
        d=s.doors[0] if s.doors else None;C=[p for i,q,p in K if q['kind'] in('counter','count','count2')]+[f['p'] for f in s.fx if f['k']=='desk']
        for w in(1.5,1.2,.95):
            free=s.room.buffer(-w/2+.08).difference(U.buffer(w/2-.005));gs=list(getattr(free,'geoms',[free]))
            if d and C:
                e=Point(d['x']+d['n'][0],d['y']+d['n'][1]);g=min(gs,key=lambda g:g.distance(e));main[w]=any(c.buffer(w/2+.45).intersects(g) for c in C)
        tall=[f['p'] for f in s.fx if f['h']>=1.3 and f['k'] not in('desk','keep')]+[p for i,q,p in K if (q.get('h') or 0)>=1.3 and q['kind'] not in SOFT+('counter','count','count2')];tall0=[p for i,p in s.old if (s.all[i].get('h') or 0)>=1.3 and s.all[i]['kind'] not in SOFT+('counter','count','count2')]
        see=0;see0=0
        if d and C:
            for t in(-.4,0,.4):
                L=LineString([(d['x']+d['tx']*d['w']*t+d['n'][0]*.1,d['y']+d['ty']*d['w']*t+d['n'][1]*.1),C[0].centroid]);see+=not any(L.intersection(p).length>.05 for p in tall);see0+=not any(L.intersection(p).length>.05 for p in tall0)
        ar=lambda L:sum(p.area for p in L)/s.room.area*100;a0=ar([p for i,p in s.old if s.all[i]['kind'] not in SOFT]);a1=ar([p for f,p in N if not f.get('soft')]+[p for i,q,p in K if q['kind'] not in SOFT])
        cov={f['k']+str(f['no']):round(sum(b[2]*b[3] for b in f['flat'])/(f['w']*f['d'] if f['R'] else math.pi*f['w']**2/4)*100) for f in s.fx if f['k'] in('fan','disc2','win') and 'flat' in f};s.cov=cov
        ov=[(f['k'],f['no'],round(o,2)) for f,o,z in s.rep if o>.01];em=[(f['k'],f['no']) for f,o,z in s.rep if z<.35 and f['k'] not in('win','podium')]
        # 의자까지 막힌 것으로 보고 입구에서 1.0 m 폭으로 닿는 넓이(의자 옆이 막히면 안쪽 자리에 손님이 못 감 — 작은 방은 옛 넓이보다 크게 줄면 안 됨)
        def reach(L):
            g=s.room.buffer(-.45).difference(unary_union(L).buffer(.495));gs=list(getattr(g,'geoms',[g]));return round(min(gs,key=lambda q:q.distance(Point(d['x']+d['n'][0],d['y']+d['n'][1]))).area,1) if d and not g.is_empty else 0
        HARD=[p for i,q,p in K if q['kind'] not in SOFT or q['kind'] in('chair','part')];lanes='%s→%s'%(reach([p for i,p in s.old if s.all[i]['kind'] not in SOFT or s.all[i]['kind'] in('chair','part')]),reach(HARD+[f['p'] for f,_ in N]))
        nr=len(getattr(s,'r',[]));s.R=dict(닿는넓이=lanes,줄=nr,통로=getattr(s,'A',None),좁은곳=round(mn,2),걸림=bad,주통로=main,계산대보임='%d→%d/3'%(see0,see),덮음='%.1f→%.1f'%(a0,a1),가구=len([1 for f in s.fx if f['k'] not in('keep','talk','desk')]),본뜸=len(s.nw),넘침=ov,빈곳=em,남은상품=getattr(s,'left',[])+[i for i in s.gone if i not in set(map(str,s.it))])
        print(s.F,s.name,json.dumps(s.R,ensure_ascii=False),'·',s.note,'걸러진 칸',getattr(s,'free',''));print('   상판을 덮은 %',s.cov,'봉 밖으로 나간 옷',getattr(s,'out',0));print('   채움 %',[(f['k']+str(f['no']),round(z*100)) for f,o,z in s.rep]);return s
    def data(s,D):
        n0=len(D['fx']);m={}
        for f in s.fx:
            if f['k'] in('keep','talk'):continue
            m[f['no']]=len(D['fx']);D['fx'].append({k:v for k,v in dict(k=f['k'],x=f['x'],y=f['y'],a=f['a'],w=f['w'],d=f['d'],h=f['h'],R=f['R'],L=f.get('L'),s=s.name).items() if v or k=='a'})
        for i,v in s.it.items():D['it'][i]=v[:6]+[m[v[6]]] if len(v)>6 else v
        D['gr'].update(s.gr);D['nw']+=s.nw
GEO=os.path.join(R,'tools/shops26_geo.json');GC=json.load(open(GEO)) if os.path.exists(GEO) else {}
def keep(key):   # 여럿이 함께 돌려도 서로 안 지우게
    G=json.load(open(GEO)) if os.path.exists(GEO) else {};G[key]=GC[key];json.dump(G,open(GEO+'~','w'),ensure_ascii=False,indent=0);os.replace(GEO+'~',GEO)
def search(name,build,RM,grid,P):
    """줄 자리 고르기: 휨 RM 은 고정, 나머지(칸 수·길이·밀기)는 규칙을 지키며 가장 빽빽한 것. 결과는 shops26_geo.json 에 적어 두고 다시 씀"""
    key=name+'@%g'%RM
    if key not in GC:
        C=[];import itertools
        for v in itertools.product(*grid.values()):
            g=dict(zip(grid,v));s=build(RM=RM,**g)
            if s is None:continue
            A_=sum(f['p'].area for f in s.fx if f['k'] not in('talk','keep','win'));hole=0
            for j in range(len(s.r)):
                B=[f['rb'][1] for f in s.fx if f.get('rb') and f['rb'][0]==j]+[b for q,b in s.held if q==j]
                if B:hole+=max(B)-min(B)+1-len(set(B))
            c=A_-3*hole-4*len(s.note)
            C.append((c,len(C),g))
        C.sort(reverse=True);best=(-999,None);n=0
        for c,_,g in C:
            if n>=16 or c<best[0]:break
            s=build(RM=RM,**g);m=s.main_ok();c-=20*(not m[0])+30*(3-m[1])
            if c<best[0]:continue
            n+=1;s.fill({k:list(v) for k,v in P.items()},[9000]);c-=8*len(s.left)
            if c>best[0]:best=(c,g)
        GC[key]=best[1];keep(key)
    return build(RM=RM,**GC[key])
KIND={'열린섬':('gond2',1.2,.7),'단섬7':('step',1.2,.7),'책평대':('fan',.85,.8),'단섬':('step',1.2,.6),'높은섬':('fan',1.2,.6),'양면장':('gond2',1.2,.75),'양면섬':('gond2',1.2,.6),'리빙평대':('fan',.8,.9),'체험대':('fan',.9,.8),'화장품':('cosm',1.05,1.3),'유리장':('case2',.95,1.1),'행거':('rail',1.45,.6),'큰평대':('fan',.75,1.2),'평대':('fan',.75,.9),'낮은평대':('fan',.45,.8)}
def auto(F,zone,name,P,far=(),take=(),Rm=0,degs=None,pre=None,fixed=(),lo=1.4,discs=2,few=None,hang=(),dk=('discRail',1.45),want=1.12,hi=3.6,key='',gs=(1.1,1.2,1.55),seed=None):
    """작은 방·네모 방: 줄 방향·깊이·칸 길이·밀기를 섞어 보며 가장 빽빽하게(줄 간격 같음, 칸 끝선 같음, 통로 1.5 되고 좁은 곳 0.95 이상).
    Rm=0 줄은 곧고 매대만 같은 각도로 휨, Rm>0 줄도 그 반지름의 호(중심 하나). far = 원형 마네킹 단으로 옮길 받침"""
    ids=[i for v in P.values() for i in v]
    def base():
        s=Shop(F,zone,name,take=list(take)+list(far)+list(hang)+ids)
        if pre:pre(s)
        s.r=[];s.A=0;return s
    s0=base();gap=.96;U=[];M0=s0.room.centroid
    for i,q,p in s0.kept():U.append(p if q['kind'] in SOFT else p.buffer(gap,4))
    U+=[d['zone'] for d in s0.doors]+[f['p'].buffer(gap,4) for f in s0.fx if f['p'] is not None and not f.get('soft')]
    if degs is None:
        c=list(s0.room.simplify(.6).exterior.coords);E=sorted(((math.hypot(b[0]-a[0],b[1]-a[1]),math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))) for a,b in zip(c,c[1:])),reverse=True);degs=[]
        for L,g in E:
            for z in(g,g+90):
                z%=360
                if L>2.5 and all(min(abs(z-y)%180,180-abs(z-y)%180)>4 for y in degs):degs.append(z)
    if not ids:return None
    s0.idn=[9000];s0.src={}
    wd={k:sum(sum(b[2]-b[1]+.023 for b in s0.blocks(i,k=='행거')) for i in v) for k,v in P.items() if v}
    kinds=list(wd);D=s0.doors[0];Cq=next((q for i,q,p in s0.kept() if q['kind'] in('counter','count','count2')),None) or next((f for f in s0.fx if f['k']=='desk'),None)
    Dm={k:max([KIND[k][2]]+[max(q['b'][4] for q in s0.cl(i))-min(q['b'][1] for q in s0.cl(i))+.04 for i in P[k] if k in('평대','낮은평대')]) for k in kinds}
    from shapely.prepared import prep
    F0=s0.room.buffer(-.955,join_style=2).difference(unary_union(U));key=F+name+'@auto'+key
    def axis(q):
        L=math.hypot(Cq['x']-D['x'],Cq['y']-D['y']);return D['x']+(Cq['x']-D['x'])*q/L,D['y']+(Cq['y']-D['y'])*q/L
    need=len(hang);LN=unary_union(s0.lane()) if Cq else None;AX=[axis(q/10) for q in range(26,90,2)] if Cq else []
    fr={(None,0):prep(F0)};fz={(None,0):F0}
    def lay(g):
        """매개변수 → 조각들 [(줄,칸,종류,중심r,t0,t1,깊이,네모)]"""
        e=(g['q'] if far and g['fx'] else None,g['ln'])
        if e not in fr:
            z=F0.difference(LN) if e[1] and LN is not None else F0
            if e[0]:
                c=Point(*axis(e[0])).buffer(.6,24);z=z.difference(c.buffer(gap,8)) if F0.buffer(.003).contains(c) else 0
            fz[e]=z;fr[e]=prep(z) if z else 0
        if not fr[e]:return None
        s=s0;R=Rm or 2000.;a=g['deg']*D2;s.O=(M0.x+g['mx']+R*math.cos(a),M0.y+g['my']+R*math.sin(a));s.e=False;s.line=0 if Rm else 11.7
        ds=[Dm[k] for k in g['rows']];r=R+sum(ds)/2+(len(ds)-1)*g['A']/2;out=[];Z=g['L']/R/D2;G=g['g']/R/D2
        for j,(k,d) in enumerate(zip(g['rows'],ds)):
            rr=r-d/2;r-=d+g['A']
            for b in range(-4,5):
                t0=g['deg']+180+b*(Z+G)-Z/2+g['s']/R/D2;K=g['swap'].get((j,b),k);d_=min(d,Dm[K]) if K!=k else d
                if Dm[K]>d+.001:K=k;d_=d
                p=s.arc(rr,d_,t0,t0+Z)
                if fr[e].contains(p):out.append((j,b,K,rr,t0,t0+Z,d_,p))
        return out
    def spare(o,g):
        """줄 끝·줄 위·축 위에 원형(마네킹 단·원형 행거) 놓을 자리"""
        n=need+len(far)-(g['fx'] if far else 0);E=F0.difference(unary_union([q[7].buffer(gap,4) for q in o]));o_=[]
        if far and g['fx']:E=E.difference(Point(*axis(g['q'])).buffer(.6+gap,12))
        if g['ln'] and LN is not None:E=E.difference(LN)
        E=E.buffer(-.6);C=[]
        for r in sorted({q[3] for q in o}):
            T=[z for q in o if q[3]==r for z in q[4:6]]
            C+=[s0.P(r,t+sg*(g['g']+.6+m*.1)/r/D2) for t,sg in((max(T),1),(min(T),-1)) for m in range(12)]
        for r in sorted({q[3] for q in o}):C+=[s0.P(r,g['deg']+180+m*.2/r/D2) for m in range(-40,41)]
        x0,y0,x1,y1=s0.room.bounds;C+=AX;NC=len(C);C+=[(x0+.3*a,y0+.3*b) for a in range(int((x1-x0)/.3)) for b in range(int((y1-y0)/.3))]   # 끝으로 방 아무 데나(꼭 놓을 것만)
        for m_,q in enumerate(C):
            if len(o_)>=(n+discs if m_<NC else n):break
            z=Point(q)
            if E.contains(z):o_.append(q);E=E.difference(z.buffer(1.2+gap,12))
        return o_,n
    H0=s0.room.buffer(-.67).difference(unary_union([p for i,q,p in s0.kept() if q['kind'] not in SOFT]).buffer(.745)) if Cq else None
    dp=Point(D['x']+D['n'][0],D['y']+D['n'][1]);cz=(Polygon(Cq['poly']) if 'poly' in Cq else Cq['p']).buffer(1.2) if Cq else None
    def path(ps):
        z=H0.difference(unary_union([q.buffer(.757,8) for q in ps]));gs=list(getattr(z,'geoms',[z]))
        return not z.is_empty and min(gs,key=lambda q:q.distance(dp)).intersects(cz)
    def good(o,g):
        """마네킹 단·원형 행거 자리가 있고, 입구에서 계산대까지 1.5 m 길이 나는가"""
        q,n=spare(o,g)
        if len(q)<n and not g.get('free'):return False
        return H0 is None or path([z[7] for z in o]+[Point(z).buffer(.603,16) for z in q]+([Point(*axis(g['q'])).buffer(.6,8)] if far and g['fx'] else []))
    def score(o):
        cap=collections.Counter();A=0;hole=0;J={};waste=0;near=min((p[7].distance(q[7]) for n,p in enumerate(o) for q in o[:n] if p[0]==q[0]),default=9) if gs[0]>1.1 else 9
        for j,b,k,rr,t0,t1,d,p in o:
            W=((t1-t0)*D2*(rr-d/2)-.05)*(2 if k in('유리장','화장품') else 1)
            if F in NOCLONE:u=wd[k]/len(P[k]);v=int(W/u+.02)*u;waste+=W-v;W=v   # 통째 칸은 몇 칸 들어가는지로
            cap[k]+=W;A+=p.area;J.setdefault(j,[]).append(b)
        for B in J.values():hole+=max(B)-min(B)+1-len(B)
        return A-8*sum(max(0,wd[k]*want-cap[k]) for k in kinds)-1.*hole-.15*len(o)-99*(near<.96)-.8*waste
    def make(g,idn,do=True):
        o=lay(g);s=base()
        if o is None:return None
        for n,i in enumerate(far[:g['fx']]):
            x,y=axis(g['q']);s.disc(x,y,1.2,.3,'podium',src=[i],face=DOORFACE(s),force=True)
        R=Rm or 2000.;a=g['deg']*D2;s.O=(M0.x+g['mx']+R*math.cos(a),M0.y+g['my']+R*math.sin(a));s.line=0 if Rm else 11.7;s.A=g['A']
        J=sorted({q[0] for q in o});s.r=[next(q[3] for q in o if q[0]==j) for j in J]
        for j,b,k,rr,t0,t1,d,p in o:K=KIND[k];s.seg(rr,t0,t1,d,K[0],K[1],pool=k,rb=(J.index(j),b))
        Q,_=spare(o,g);rest=[('podium',.3,[i]) for i in far[g['fx']:]]+([(*dk,list(hang))] if hang else [])
        pool=few or max((k for k in kinds if k!='행거'),key=lambda k:wd[k],default=None)
        for k,h,src in rest:
            if not Q or not s.disc(*Q.pop(0),1.2,h,k,src=src,face=DOORFACE(s) if k=='podium' else None):s.note.append('원형 자리 모자람 '+k)
        for q in Q:
            if pool:
                f=s.disc(*q,1.2,1.1 if pool=='유리장' else .9,'discGlass' if pool=='유리장' else 'disc2')
                if f:f['few']=pool
        return s
    if key not in GC:
        rnd=random.Random(3);bb=s0.room.bounds;lim=float(os.environ.get('LIMIT2','25'));t0=time.time();best=(-1e9,None);top=[]
        def rand():
            if seed and rnd.random()<.8:return dict(seed,swap={},g=rnd.choice(gs),A=.97,L=round(rnd.uniform(lo,hi),2),deg=rnd.choice(degs),s=round(seed['s']+rnd.gauss(0,.5),2),mx=round(seed['mx']+rnd.gauss(0,.25),2),my=round(seed['my']+rnd.gauss(0,.4),2))   # 이미 좋은 꼴 둘레에서
            n=rnd.choice((1,2,2,3,3,4,5));return dict(deg=rnd.choice(degs)+rnd.choice((0,180)),rows=[rnd.choice(kinds) for _ in range(n)],A=rnd.choice((.97,1.0,1.05)),g=rnd.choice(gs),L=round(rnd.uniform(lo,min(hi,3.4)),2),s=round(rnd.uniform(-2.5,2.5),2),mx=round(rnd.uniform(-2.5,2.5),2),my=round(rnd.uniform(-2.5,2.5),2),swap={},q=round(rnd.uniform(2.66,4.5),2),fx=rnd.choice((0,1,1)) if far else 0,ln=0)
        def mut(g):
            g=dict(g,swap=dict(g['swap']),rows=list(g['rows']));z=rnd.random()
            if z<.3:k=rnd.choice(('mx','my','s'));g[k]=round(g[k]+rnd.gauss(0,.3),2)
            elif z<.45:g['L']=round(min(hi,max(lo,g['L']+rnd.gauss(0,.2))),2)
            elif z<.55:g['rows'][rnd.randrange(len(g['rows']))]=rnd.choice(kinds)
            elif z<.62:g['rows'].insert(rnd.randrange(len(g['rows'])+1),rnd.choice(kinds))
            elif z<.67 and len(g['rows'])>1:g['rows'].pop(rnd.randrange(len(g['rows'])))
            elif z<.77:g['swap'][(rnd.randrange(len(g['rows'])),rnd.randrange(-2,3))]=rnd.choice(kinds)
            elif z<.82:g['swap']={}
            elif z<.88:g['A']=rnd.choice((.97,1.0,1.05))
            elif z<.94:g['g']=rnd.choice(gs)
            else:g['q']=round(rnd.uniform(2.66,5.),2) if far else g['q']
            return g
        memo=[]
        while time.time()-t0<lim:
            c=None;loose=not memo and time.time()-t0>.6*lim
            for _ in range(60):
                g=rand();g['free']=int(loose);g['ln']=len(memo)%2;g['fx']=0 if g['ln'] else g['fx'];o=lay(g)
                if o:
                    v=score(o)
                    if (c is None or v>c[0]) and good(o,g):c=(v,g)
            if c is None:continue
            for n in range(500):
                g=mut(c[1]);o=lay(g)
                if o and score(o)>=c[0] and good(o,g):c=(score(o),g)
            memo.append(c)
        memo.sort(key=lambda c:-c[0])
        for v,g in memo[:80]:
            if v<best[0]:break
            if os.environ.get('DBG'):print(round(v,1),g,make(g,[9000]).main_ok(),make(g,[9000]).note)
            s=make(g,[9000]);ok=s.main_ok();v-=25*(not ok[0])+9*(3-ok[1])+12*len(s.note)
            if v<best[0]:continue
            s.fill({k:list(x) for k,x in P.items()},[9000])
            if s.left:s=make(g,[9000]);s.fill({k:list(x) for k,x in P.items()},[9000],True)
            v-=9*len(s.left)
            if v>best[0]:best=(v,g)
        g=dict(best[1]);g['swap']=[[*k,v] for k,v in g['swap'].items()];GC[key]=g;keep(key)
    g=dict(GC[key]);g['swap']={(a,b):k for a,b,k in g['swap']};s=make(g,[9000]);return s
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
    if (want and '--쓰기' not in sys.argv and '--층만' not in sys.argv) or '--표' in sys.argv:sys.exit()   # 일부만 볼 때는 자료를 안 씀
    f=A+'shops26.js';t=open(f).read()
    if '--층만' in sys.argv:DATA={**json.loads(re.search(r'(?m)^const DATA=(.*) //@자료',t)[1]),**DATA}   # 이름 준 층만 새로, 나머지 층은 지금 것 그대로
    line='const DATA='+json.dumps(DATA,ensure_ascii=False,separators=(',',':'))+' //@자료 tools/shops26_make.py 가 만듦'
    t=re.sub(r'(?m)^const DATA=.*//@자료.*$',lambda m:line,t);open(f,'w').write(t);print('shops26.js 자료',len(line)//1024,'KB')
