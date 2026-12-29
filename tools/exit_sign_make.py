#!/usr/bin/env python3
"""유도등 자리·종류·화살표를 정해 packs/sign26.js 안 표(SIGNS)를 다시 씀 (광수 12/25 00:59 "비상구 방향이 다 대각선").
  python3 tools/exit_sign_make.py [층 ...]
기준 = lab/gpt/in/유도등_기준.md. 원래 자리는 층 자료(kind exitsign·guide)와 src/sign26_notes.json(모형이 직접 달던 것)에서 읽는다.
줄 = [꼴, x, y, z, 앞면이 보는 각, 앞면 그림, 뒷면 그림, 앞면까지 거리, 두께]
 꼴 D 문 위 피난구유도등(초록) · H 천장 걸이 통로유도등(흰) · W 벽 통로유도등(흰, 1 m 아래) · F 바닥 통로유도등
 그림 M 사람만 · L R U 사람+화살표(보는 사람 기준 왼쪽·오른쪽·앞으로) · B 양쪽 · '' 없음"""
import json,math,os,re,sys
import numpy as np
from exit_sign_lib import *
pi=math.pi
def norm(a):return (a+pi)%(2*pi)-pi
def raw(g):
    """원래 유도등: dict(k,x,y,a=판이 뻗은 방향,z,faces,old=옛 화살표가 가리킨 방향들)"""
    key,D=g.key,g.D;out=[]
    if key in('1F','B1'):
        for o in D['objs']:
            if o['kind'] not in('guide','exitsign'):continue
            x,y,fx,fy,w,d=o['basis'];hang='천장' in o['label'];n=math.atan2(fy,fx)
            out.append(dict(k='D' if o['kind']=='exitsign' else 'H' if hang else 'W',x=x,y=y,a=n-pi/2,n=n,z=2.33 if o['kind']=='exitsign' else 2.6 if hang else .347,src=o['id'],old=[n-pi/2 if 0 else n+pi/2],room=o['room']))
    elif key[0]!='B':
        n=int(key[:-1]);u=D.get(f'unit{n}') or {}
        L=u.get('wallFire') or u.get('signals') or []
        L=[(j,q) for j,q in L if q['kind'] in('guide','exitsign')]
        if n in(14,17):
            v=D[{14:'staff14',17:'vip17'}[n]]['objs'];L=[(i,o) for i,o in enumerate(v) if o.get('kind') in('exitsign','guide')]
        if n==16:L=[(o['index'],o) for o in furn16()['furniture'] if o['kind'] in('exitsign','guide')]
        for j,q in L:
            b=q.get('box') or [min(p[0] for p in q['poly']),min(p[1] for p in q['poly']),max(p[0] for p in q['poly']),max(p[1] for p in q['poly'])]
            x,y=q.get('x',(b[0]+b[2])/2),q.get('y',(b[1]+b[3])/2);a=q.get('a')
            if a is None:a=0. if b[2]-b[0]>=b[3]-b[1] else pi/2
            ex=q['kind']=='exitsign'
            hang=not ex and (q.get('ceil') or 2<=n<=7)
            k='D' if ex else 'H' if hang else 'F' if n>=16 else 'W'
            z={'D':2.387,'H':2.52,'W':.477,'F':.02}[k]
            if ex and n in(11,12) and re.match('(들어가는|나가는) 문',q.get('door') or ''):z=2.318
            if ex and n==13 and 395<=j<=397:z=2.335
            if n==14:z=2.417 if ex else .324
            if n==16 and ex:z=2.46 if j in(320,322) else 2.59
            if ex and n in(10,11,12,13):z=min(z,2.369)
            if n<=5 and not ex:old=[a]
            elif n in(6,7) and not ex:
                f=math.cos(a)*((18-x) if x<40 else (62-x))+math.sin(a)*((8-y) if y<38 else (68-y));old=[a if f>=0 else a+pi]
            else:old=[{'E':0,'N':pi/2,'W':pi,'S':-pi/2}.get(q.get('dir'),a)]
            if ex:old=[a,a+pi]
            out.append(dict(k=k,x=x,y=y,a=a,n=None,z=z,src=j,old=old,room=q.get('room',''),door=q.get('door')))
    f=os.path.join(A26,'src/sign26_notes.json')
    if os.path.exists(f):
        for x,y,z,a,k in json.load(open(f)).get(key,[]):
            n=a-pi/2  # 게임 회전 a의 앞쪽(+Z) = 도면 (sin a,-cos a)
            if any(math.hypot(x-o['x'],y-o['y'])<.75 and abs(o['z']-z)<1 for o in out if o['k']=='D') and z>1.5:continue
            out.append(dict(k='W' if z<1.5 else 'D' if k in'eh' else 'H',x=x,y=y,a=n+pi/2,n=n,z=z,src='모형',old=[n+pi/2],room='',note=k))
    if key=='1F':  # 바깥 철문을 겉과 같은 깊이(0.14 m 안)로 옮김 → 문 위 유도등도 같이(12/25 안팎 맞춤)
        for o in out:
            if o['k']=='D':
                if abs(o['x']-40)>35.9:o['x']+=.14 if o['x']<40 else -.14
                elif o['y']<-10.4 and abs(o['x']-40)>8:o['y']+=.14
                elif abs(o['y']-3.4)<.1 and abs(abs(o['x']-40)-29.43)<.1:  # 서문·동문: 겹겹이 미닫이 문틀(2.79~3.2 m) 안쪽 면에
                    o['x'],o['y']=[10.8991,3.6127] if o['x']<40 else [69.1046,3.6227];o['z']=2.7
    # 8·9·10층 중정 쪽은 벽 없이 난간(12/25 "뚫어") → 난간 선에 붙던 벽·문 유도등은 뺌
    if key in('8F','9F','10F'):out=[o for o in out if not(o['k'] in 'DW' and abs(abs(o['x']-40)-20)<.2 and o['y']<54)]
    return out
# 20 m 넘게 비던 곳에 새로 다는 것
EXTRA={'B1':[('H',99.3,96.7),('H',-4.9,96.7),('H',83.9,37.4),('H',75.4,96.7),('H',14.6,96.7),('H',54.5,95.7)],'15F':[('H',30.,64.),('H',50.,64.),('H',8.7,55.),('H',71.3,55.)],'9F':[('F',31.5,26.),('F',48.5,26.)]}
def lanes(g,limit=18.):
    """지하 주차장: 차로·보행로 어디서든 걸어서 20 m 안에 하나가 되게 걸이 자리를 고름(가장 먼 곳부터)"""
    from scipy.ndimage import distance_transform_edt as edt
    lane=g.free&~g.shopa&np.isfinite(g.dist);c=edt(lane)*CS;m=lane&(c>1.6);st=[g.near_open(x,y,2.) for x,y in g.exits];st=[q for q in st if q];out=[]
    while len(out)<60:
        d,_=MCP_Geometric(np.where(g.open,1.,-1.)).find_costs(st);d=np.where(m&np.isfinite(d),d,0)*CS
        if d.max()<=limit:break
        # 먼 곳에서 6 m 안쪽으로 당겨 차로 가운데(둘레가 가장 넓은 칸)
        i,j=np.unravel_index(d.argmax(),d.shape);a,b=max(0,i-60),max(0,j-60);w=c[a:i+61,b:j+61]*m[a:i+61,b:j+61];u,v=np.unravel_index(w.argmax(),w.shape);u+=a;v+=b
        x,y=g.xy((u,v));st.append((u,v));out.append(dict(k='H',x=float(x),y=float(y),a=0.,n=None,z=2.6,src='새로',old=[],room=''))
    return out
def corridor(g,x,y):
    """판이 뻗는 방향(복도를 가로지르는 각), 가운데 점, 너비. 곧은 복도는 벽과 나란하거나 직각만, 앞쪽 둥근 복도는 가운데 뚫린 곳 가장자리에 직각"""
    ob=g.key in('B2','B3','B4','B5')
    n=0 if g.key[0]=='B' else int(g.key[:-1])
    if y<20 and 2<=n<=9:
        B=getattr(g,'court',None) or [[40-20*math.cos(i*pi/80),14-10*math.sin(i*pi/80)] for i in range(81)]
        q=near(B,(x,y));t=math.atan2(q[1]-y,q[0]-x)%pi
        for r in(0,pi/2,pi):
            if abs(t-r)<math.radians(4):t=r%pi
    elif n>=2 and g.key!='x':t=pi/2 if y>60 else 0.
    else:t=min((0.,pi/2),key=lambda t:g.ray(x,y,t,ob=ob)+g.ray(x,y,t+pi,ob=ob))
    p,q=g.ray(x,y,t,ob=ob),g.ray(x,y,t+pi,ob=ob)
    return t,(x+(p-q)/2*math.cos(t),y+(p-q)/2*math.sin(t)),p+q
def fires(g):
    u=g.D.get('objs') or [q for v in g.D.values() if isinstance(v,dict) for n in('wallFire','signals') for _,q in v.get(n,[])]
    return [near(q['poly'],(0,0)) if 'x' not in q and 'basis' not in q else (q['x'],q['y']) if 'x' in q else q['basis'][:2] for q in u if isinstance(q,dict) and q.get('kind') in('fire','ext') and (q.get('poly') or 'x' in q)]
def arrow(g,x,y,h,look=3.):
    """h 쪽으로 걸어오는 사람이 볼 화살표, 그 길 길이"""
    p,d=g.path_ahead(x,y,h)
    if p is None:return None,math.inf
    e=at(p,look);t=norm(math.atan2(e[1]-y,e[0]-x)-h)
    if abs(t)<math.radians(42):return 'U',d
    return ('L' if t>0 else 'R'),d
def make(key,g=None):
    g=g or Grid(key);out=[];log=[];n=0 if key=='B1' else int(key[:-1]) if key[0]!='B' else -1
    shopdoor=[(x,y) for x,y,a,w,k,i in g.doors if k in('open','slide','auto')]
    hung=[];src=raw(g)+[dict(k=q[0],x=q[1],y=q[2],a=0.,n=None,z=2.6 if q[0]=='H' else .02,src='새로',old=[],room='') for q in EXTRA.get(key,[])]
    if n==-1:src=lanes(g)
    for o in src:
        x,y,a=o['x'],o['y'],o['a'];k=o['k']
        if k=='D':
            if 1.85<abs(abs(x-40)-23)<2.4 and 30.6<y<46.4 or key=='B1' and 28<x<43 and 7.5<y<11.5:continue  # 에스컬 둘레 옆문은 없앰(12/25) → 문 위 유도등도 없음(12/29)
            N=[a-pi/2,a+pi/2]
            d=[g.D_(x+.55*math.cos(t),y+.55*math.sin(t),.35) for t in N]
            if key=='1F':d=[-1 if v==math.inf else v for v in d]          # 1층: 건물 밖이 가장 안전한 쪽
            elif d[0]==d[1]==math.inf or o.get('note') in('e','h') and math.inf in d and o['n'] is not None:
                d=[1 if abs(norm(t-o['n']))<.1 else 0 for t in N]
            i=int(d[1]>d[0]);t=norm(N[i])
            door=min(g.doors,key=lambda q:math.hypot(q[0]-x,q[1]-y),default=None)
            z,off,th=o['z'],.129,.10
            if door and math.hypot(door[0]-x,door[1]-y)<.35 and 2<=n<=10 and door[4] in('open','slide') and re.match(r'\d+F-\d+$',str(door[5])):
                x,y=door[:2];z=2.19 if door[4]=='slide' else 2.355;off=.125;th=.036
            if o['src']=='모형':
                off,th=.012,.05
                if n>=14 and door and math.hypot(door[0]-x,door[1]-y)<.35:x,y=door[:2];off,th=.129,.10  # 계단 문은 문 가운데에 맞춤
            if n==14:off=.031
            if n in(11,12):off=.149
            if n==13:off=.15 if z<2.34 else .107
            if n==10 and off==.129:off=.107
            if n==16 and o['src']!='모형':off=.07
            if n==17:off=.079
            if n<=1:off=.072 if o['src']!='모형' else off
            out.append(['D',x,y,z,t,'M','',off,th]);continue
        if k=='H':
            t,c,w=corridor(g,x,y);cand=[]
            for s in np.arange(-6,6.01,.5) if n>=0 else np.arange(-1.5,1.51,.5):
                X,Y=x-s*math.sin(t),y+s*math.cos(t)
                if g.near_open(X,Y,.3) is None:continue
                T,C,W=corridor(g,X,Y)
                if W>14 and w<=14:continue
                if W<=14 and n>=0:X,Y=C
                if g.near_open(X,Y,.2) is None:continue
                pen=abs(s)*.4
                e=min((math.dist((X,Y),q) for q in shopdoor),default=9)
                if e<3.2:pen+=(3.2-e)*2
                i,j=g.ij(X,Y);
                if not g.free[i-6:i+7,j-6:j+7].all():pen+=2
                if g.clear[i,j]<.6:pen+=6
                v=min((math.dist((X,Y),q) for q in hung),default=99)
                if v<6:pen+=(6-v)*2
                cand.append((pen,X,Y,T,W))
            cand.sort();best=None
            for pen,X,Y,T,W in cand[:7]:
                A=arrow(g,X,Y,T+pi/2);B=arrow(g,X,Y,T-pi/2);back=g.D_(X,Y)
                p=pen
                for q in(A,B):
                    if q[0] is None:p+=30
                    elif q[1]>back+12:p+=(q[1]-back-12)*.35
                    if q[0] in('L','R') and g.ray(X,Y,(T+pi/2 if q is A else T-pi/2)+(pi/2 if q[0]=='L' else -pi/2))<1.2:p+=8
                if best is None or p<best[0]:best=(p,X,Y,T,A,B,back,W)
            if best is None:log.append(('자리 없음',o));continue
            p,X,Y,T,A,B,back,W=best;hung.append((X,Y))
            # 앞면이 보는 쪽 = 다가오는 사람 쪽 = 걷는 방향의 반대
            out.append(['H',float(X),float(Y),o['z'],norm(T-pi/2),A[0] or '',B[0] or '',.045,.09])
            log.append((f"{o['src']}",f"({x:.1f},{y:.1f})→({X:.1f},{Y:.1f}) 각 {math.degrees(a)%180:.0f}→{math.degrees(T)%180:.0f} 너비 {W:.1f}",A[0],round(A[1],1),B[0],round(B[1],1),'가까운 길',round(back,1)))
            continue
        if k=='F':
            p=g.path(x,y);e=at(p,2.5);t=math.atan2(e[1]-y,e[0]-x);t=round(t/(pi/2))*(pi/2)
            out.append(['F',x,y,o['z'],norm(t),'U','',0,.01]);continue
        # 벽: 사람 다니는 쪽(매장·방이 아닌 쪽)
        N=[o['n']] if o['n'] is not None else [a-pi/2,a+pi/2]
        def side(t):
            c=g.near_open(x+.7*math.cos(t),y+.7*math.sin(t),.3)
            return -9 if c is None else (0 if g.shopa[c] else 1)+min(g.ray(x+.6*math.cos(t),y+.6*math.sin(t),t),6)*.05
        t=max(N,key=side);X,Y=x+.6*math.cos(t),y+.6*math.sin(t);p=g.path(X,Y)
        if p is None:log.append(('길 없음',o));continue
        def code_(p,X,Y):
            for look in(3.,5.,8.,12.,20.):
                e=at(p,look);s=(e[0]-X)*math.cos(t+pi/2)+(e[1]-Y)*math.sin(t+pi/2) # +: 판을 마주 본 사람의 오른쪽
                if abs(s)>.35*min(look,math.dist(e,(X,Y))+.01) and abs(s)>.6:return 'R' if s>0 else 'L'
        code=code_(p,X,Y)
        for m in(2.5,-2.5,1.8,-1.8,4,-4):  # 나가는 문 바로 맞은편이면(화살표가 옆을 못 가리킴) 벽을 따라 옆으로
            if code:break
            q=(x+m*math.cos(t+pi/2),y+m*math.sin(t+pi/2));Q=(q[0]+.6*math.cos(t),q[1]+.6*math.sin(t))
            if g.near_open(*Q,.1) and abs(g.ray(*Q,t+pi)-g.ray(X,Y,t+pi))<.06 and all(math.dist(q,f)>1.1 for f in fires(g)):
                c=code_(g.path(*Q),*Q)
                if c:log.append((o['src'],'문 맞은편이라 옆으로',m));x,y=q;code=c
        if code is None:log.append((o['src'],'옆을 못 가리킴',x,y));code='L'
        if o['src']=='모형':off=.012
        elif n in(8,9):off=.096
        elif n in(10,13):off=.113
        elif n in(11,12):off=.148
        elif n==14:off=.031
        else:off=.03
        out.append(['W',x,y,o['z'],norm(t),code,'',off,.05 if off<.05 else .02])
    return out,log
def js(v):return json.dumps([[r[0],*[round(q,3) for q in r[1:5]],r[5],r[6],*[round(q,3) for q in r[7:]]] for r in v],ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    keys=[a for a in sys.argv[1:] if a in KEYS] or KEYS[4:]
    P=os.path.join(A26,'packs/sign26.js');s=open(P,encoding='utf8').read()
    for k in keys:
        out,log=make(k)
        for l in log:print(k,*l)
        import collections;print(k,len(out),dict(collections.Counter((r[0]+':'+r[5]+'/'+r[6]) for r in out)),flush=True)
        line=f" '{k}':{js(out)},\n"
        s=re.sub(r" '%s':\[.*\],\n"%k,lambda m:line,s) if f" '{k}':[" in s else s.replace('/*끝*/',line+'/*끝*/')
    open(P,'w',encoding='utf8').write(s)
