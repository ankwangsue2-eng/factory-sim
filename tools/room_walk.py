#!/usr/bin/env python3
# 층마다 바닥을 빠짐없이 덮는 사진 자리(장면 json)를 만든다. 브라우저는 띄우지 않음.
#   node tools/facility_dump.cjs lab/gpt/a26 /tmp/dump.json          (방·벽 자료)
#   node tools/parking_headless.cjs …  → /tmp/nav_B2~B5.json          (주차장 바닥 · 없으면 방만)
#   python3 tools/room_walk.py /tmp/dump.json /tmp/mg 1F --찍음 <찍은 json …>  → 이미 찍은 자리에서 모자란 곳만 _더 로
#   python3 tools/room_walk.py /tmp/dump.json /tmp/mg [층 …]          → /tmp/mg/W_<층>.json(40장 안쪽) + 모자라면 W_<층>_더.json
# 보임 판정: 화면 안 + 단추에 안 가림 + 카메라 쪽 벽에 안 가림(벽 높이와 기울기로 계산).
# 가구 뒤·천장·벽 윗부분은 계산에 없음. 숫자는 '바닥이 화면에 나오는가' 만 말한다.
import json,sys,os,re,math
import numpy as np
from PIL import Image,ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER=['B5','B4','B3','B2','B1']+[f'{i}F' for i in range(1,18)]
MAX=40
W0,H0=780,1688
UI=[(0,0,780,130),(555,130,780,445),(0,680,105,1010),(170,1465,610,1565),(0,1580,255,1675)]  # 단추 자리(사진 화소)
SKIP=re.compile('막음|흙|램프 구멍')

def poly_mask(polys,x0,y0,w,h,cs,holes=()):
    im=Image.new('1',(w,h));d=ImageDraw.Draw(im);t=lambda p:[((x-x0)/cs-.5,(y-y0)/cs-.5) for x,y in p]
    for p in polys:
        if len(p)>2:d.polygon(t(p),fill=1)
    for p in holes:
        if len(p)>2:d.polygon(t(p),fill=0)
    return np.array(im)

def floor_area(F,dump,plan,cs):
    """덮어야 할 칸, 벽 칸, 방 목록"""
    toXY=lambda p:[(q[0]-260,18-q[1]) for q in p]
    x0,y0,x1,y1=(-18,-54,116,111) if F[0]=='B' else (2,-14,78,80)
    w,h=int((x1-x0)/cs),int((y1-y0)/cs);A=(x0,y0,w,h,cs)
    area=np.zeros((h,w),bool);rooms=[];d=dump[F]
    for r in d['rooms']:
        if SKIP.search(r['n']) or r['t']=='shaft':continue
        m=poly_mask(r['r'],*A);rooms.append([r['n'],m]);area|=m
    if F=='B1':
        for r in plan['rooms']:
            if SKIP.search(r['name']) or r.get('void'):continue
            m=np.zeros_like(area)
            for p in r['poly']:m|=poly_mask([toXY(p['outer'])],*A,[toXY(q) for q in p['holes']])
            if m.sum()and (m&~area).sum()>m.sum()*.3:rooms.append([r['name'],m&~area])
            area|=m
    elif F[0]=='B':
        f=f'/tmp/nav_{F}.json'
        if os.path.exists(f):
            n=json.load(open(f));c=np.array(n['code'],np.uint8).reshape(n['H'],n['W'])>=2
            m=np.zeros_like(area);yy,xx=np.mgrid[0:h,0:w]
            j=((18-(y0+(yy+.5)*cs)-n['z0'])/n['cs']).astype(int);i=((260+x0+(xx+.5)*cs-n['x0'])/n['cs']).astype(int)
            ok=(i>=0)&(j>=0)&(i<n['W'])&(j<n['H']);m[ok]=c[j[ok],i[ok]]
            rooms.append(['주차장 길·칸',m&~area]);area|=m
        else:print(F,'주차장 바닥 자료 없음: 방만 덮음')
    else:
        m=np.zeros_like(area)
        for p in plan['plate']:m|=poly_mask([toXY(p['outer'])],*A,[toXY(q) for q in p['holes']])
        rest=m&~area
        rooms.append(['복도·홀·둘레',rest]);area|=m
        if F in('2F','3F','4F','5F','6F','7F'):   # 가운데: 2·3층 영화관, 4~7층 중정
            c=poly_mask([[(20,4),(60,4),(60,62),(20,62)]],*A)&~area
            rooms.append(['영화관' if F in('2F','3F') else '중정',c]);area|=c
    wall=Image.new('1',(w,h));D=ImageDraw.Draw(wall);t=lambda p:((p[0]-x0)/cs-.5,(p[1]-y0)/cs-.5)
    for a,b in d['walls']:D.line([t(a),t(b)],fill=1)
    if not d['walls']:
        for r in d['rooms']:
            for p in r['r']:D.line([t(q) for q in p]+[t(p[0])],fill=1)
    wall=np.array(wall)
    return A,area&~wall,wall,rooms

def wall_height(F):
    if F=='B1':return 2.4
    if F[0]=='B':return 3.
    return 1.2 if F=='15F' else 3.6

def options(F):
    if F=='B1':return [30.3,43.],3.5
    if F[0]=='B':return [43.,54.],4.
    return [22.,30.3],2.5

def run(F,dump,plan,shot=()):
    cs=.75 if F[0]=='B' else .5
    A,area,wall,rooms=floor_area(F,dump,plan,cs);x0,y0,w,h,_=A
    iy,ix=np.nonzero(area);X=x0+(ix+.5)*cs;Y=y0+(iy+.5)*cs;N=len(X)
    weight=np.ones(N);member=np.full(N,-1)
    for k,(n,m) in enumerate(rooms):
        v=m[iy,ix];a=v.sum()*cs*cs
        weight[v&(member<0)]=1+min(5,60/max(a,10));member[v&(member<0)]=k
    yaws=[.6+k*math.pi/2 for k in range(4)];tilts=[1.,1.2,1.4];hw=wall_height(F);free={}
    for a in yaws:
        for e in tilts:   # 카메라 쪽(sin a, cos a)으로 벽이 바닥 눈길을 막는가
            hid=np.zeros(N,bool)
            for t in np.arange(cs*.5,hw/math.tan(e),cs*.5):
                i=((X+math.sin(a)*t-x0)/cs).astype(int);j=((Y-math.cos(a)*t-y0)/cs).astype(int)
                ok=(i>=0)&(j>=0)&(i<w)&(j<h);hid[ok]|=wall[j[ok],i[ok]]
            free[a,e]=~hid
    can=np.any(list(free.values()),0)
    sizes,step=options(F);Z=-Y
    def seen(c):
        cx,cy,a,e,s=c;dx=X-cx;dz=Z+cy
        px=W0/2+(dx*math.cos(a)-dz*math.sin(a))/s*H0
        py=H0/2+(dx*math.sin(a)+dz*math.cos(a))*math.sin(e)/s*H0
        v=(px>12)&(px<W0-12)&(py>130)&(py<H0-12)&free[a,e]
        for l,t,r,b in UI:v&=~((px>l)&(px<r)&(py>t)&(py<b))
        return np.nonzero(v)[0]
    cand=[]
    for cx in np.arange(x0,x0+w*cs+.1,step):
        for cy in np.arange(y0,y0+h*cs+.1,step):
            if np.min(np.abs(X-cx)+np.abs(Y-cy))<4:
                cand+=[(cx,cy,a,e,s) for a in yaws for e in tilts for s in sizes]
    from scipy.sparse import csr_matrix
    vs=[seen(c).astype(np.int32) for c in cand]
    keep=[i for i,v in enumerate(vs) if len(v)*cs*cs>25];cand=[cand[i] for i in keep];vs=[vs[i] for i in keep]
    M=csr_matrix((np.ones(sum(map(len,vs)),np.float32),np.concatenate(vs),np.cumsum([0]+[len(v) for v in vs])),(len(vs),N))
    yk=np.array([yaws.index(c[2]) for c in cand]);near=np.array([c[4]==sizes[0] for c in cand]);pen=np.array([(sizes[-1]/c[4])**.35*(.7 if c[3]>1.3 else 1) for c in cand])   # 거의 바로 위(1.4)는 좁은 방에만   # 가까운 사진이 조금 유리
    one=np.zeros(N,np.int16);side=np.zeros((4,N),np.int16);sel=[]
    def gains():
        g=M@(weight*(one==0)).astype(np.float32)
        for k in range(4):g[yk==k]+=(M[yk==k]@(weight*(side[k]==0)).astype(np.float32))*.03   # 다른 쪽에서 한 번 더 본 것도 조금 셈
        return g*pen
    def put(i,d):one[vs[i]]+=d;side[yk[i]][vs[i]]+=d
    def add():
        i=int(np.argmax(gains()));sel.append(i);put(i,1)
    for q in shot:   # 이미 찍은 자리: 그대로 두고 모자란 곳만 '_더' 로
        X0,_,Z0,a,e,s=q['pose'];c=(X0-260,18-Z0,min(yaws,key=lambda y:abs(math.remainder(y-a,2*math.pi))),e,s)
        cand.append(c);vs.append(seen(c).astype(np.int32));yk=np.append(yk,yaws.index(c[2]));sel.append(len(vs)-1);put(sel[-1],1)
    while not shot and len(sel)<MAX and (len(sel)<12 or (one>0).mean()<.9995 or (side>0).sum(0).clip(max=2).mean()<1.9):add()
    score=lambda:(weight*(one>0)).sum()+.03*(weight*(side>0)).sum()
    best=score();bad=0;rng=np.random.default_rng(1)
    for turn in range(0 if shot else 160):   # 가장 쓸모 적은 사진을 빼고 더 나은 자리로 바꿈
        if bad>40:break
        lose=np.array([(weight[vs[i]]*(one[vs[i]]==1)).sum() for i in sel]);r=np.argsort(lose+rng.random(len(lose))*lose.mean()*.8)[:1+turn%3]
        old=list(sel);out_=[sel[j] for j in r]
        for i in out_:put(i,-1);sel.remove(i)
        for _ in out_:add()
        z=score()
        if z>best+1e-6:best=z;bad=0
        else:
            bad+=1
            for i in sel:put(i,-1)
            sel[:]=old
            for i in sel:put(i,1)
    first=len(sel);had=one>0;had2=(side>0).sum(0)>1;fine=near*np.where(pen<pen.max()*.8,.8,1.)   # 40장으로 모자란 곳은 '더' 묶음(가까운 폭만)
    while len(sel)<first+MAX:
        rest=(one==0)&can
        if rest.mean()<.003 and all((one[member==k]>0).mean()>=min(.95,can[member==k].mean()-.02) for k in range(len(rooms)) if (member==k).any()):break
        g=(M@(weight*rest).astype(np.float32))*fine;i=int(np.argmax(g))
        if g[i]<=0:break
        sel.append(i);put(i,1)
    one=one>0;side=side>0;pick=[];got=np.zeros(N,bool)
    for i in sel:pick.append((cand[i],vs[i],vs[i][~got[vs[i]]]));got[vs[i]]=True
    # 이름: 그 장면에 가장 많이 나온 방, 전체 목록은 rooms
    out=[];clean=lambda s:re.sub(r'[^0-9A-Za-z가-힣]+','_',s).strip('_')[:22]
    total=np.array([max(1,(member==k).sum()) for k in range(len(rooms))])
    def order(left):
        cur=min(left,key=lambda n:pick[n][0][0]+pick[n][0][1]*.3);seq=[]
        while left:
            left.remove(cur);seq.append(cur)
            if left:cur=min(left,key=lambda n:math.dist(pick[n][0][:2],pick[seq[-1]][0][:2]))
        return seq
    seq=order(list(range(first)))+order(list(range(first,len(pick))))if len(pick)>first else order(list(range(first)))
    base=(0 if F=='B1' else 1) if F[0]=='B' else plan['y']
    for i,n in enumerate(seq):
        (cx,cy,a,e,s),v,new=pick[n];cnt=np.bincount(member[v][member[v]>=0],minlength=len(rooms))
        cn=np.bincount(member[new][member[new]>=0],minlength=len(rooms))
        best=int(np.argmax(cn*(1+(cnt/total>.8)*2)+cnt*.01))
        names=[rooms[k][0] for k in np.argsort(-cnt/total) if cnt[k]/total[k]>.35 or k==best]
        out.append({'name':f'W_{F}_{i+1:02d}_{clean(rooms[best][0])}','floor':F,
          'pose':[round(260+cx,2),base,round(18-cy,2),round(a if a<math.pi else a-2*math.pi,4),e,s],
          'wait':250 if i not in(0,first) else 1500,'rooms':names})
    def rate(seen_):
        q=[(rooms[k][0],round(100*seen_[member==k].mean()),round(100*can[member==k].mean()),round((member==k).sum()*cs*cs,1)) for k in range(len(rooms)) if (member==k).any()]
        return round(100*seen_.mean(),1),len(q),sum(r[1]>=90 for r in q),sorted((r for r in q if r[1]<90),key=lambda r:r[1])
    p1,n,g1,_=rate(had);p2,_,g2,miss=rate(one);f=[round(p['pose'][5]*W0/H0,1) for p in out]
    stat=f'{F} 바닥 {N*cs*cs:.0f}㎡ | {first}장 → {p1}% (방 {n}곳 중 90% 넘게 보이는 곳 {g1}, 두 쪽에서 본 바닥 {100*had2.mean():.0f}%) | 더 {len(out)-first}장까지 → {p2}% ({g2}/{n}) | 폭 {min(f)}~{max(f)} m'
    return out[:first],out[first:],stat,miss

if __name__=='__main__':
    dump=json.load(open(sys.argv[1]));dst=sys.argv[2];plans={x['name']:x for x in json.load(open(ROOT+'/docs/dept/floors.json'))['floors']}
    args=sys.argv[3:];shot=[]
    if '--찍음' in args:i=args.index('--찍음');shot=[q for f in args[i+1:] for q in json.load(open(f)) if q['name'].startswith('W_')];args=args[:i]
    for F in args or ORDER:
        out,more,st,miss=run(F,dump,plans[F],shot)
        for tail,q in((('_더',more),) if shot else (('',out),('_더',more))):
            f=f'{dst}/W_{F}{tail}.json'
            if q:json.dump(q,open(f,'w'),ensure_ascii=False,indent=0)
            elif os.path.exists(f):os.remove(f)
        print(st,flush=True)
        for m in miss:print('   덜 보임(더 묶음까지 봐도): %s %d%% (벽 때문에 될 수 있는 최대 %d%%) %.1f㎡'%m)
