"""유도등 길찾기 틀: 층 자료(packs)에서 벽·문·물건·출구를 읽어 10 cm 격자를 만들고 가장 가까운 출구까지 걷는 거리를 잰다.
exit_sign_make.py(자리·화살표 정하기)와 exit_sign_check.py(검사)가 같이 쓴다. 좌표 = 도면 x(동), y(북). 게임 X=260+x, Z=18-y."""
import json,math,os,re
import numpy as np
from PIL import Image,ImageDraw
from skimage.graph import MCP_Geometric
A26=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lab','gpt','a26')
CS=.1;X0,Y0=-24.,-56.;NX,NY=1400,1660
H=[0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5]
_c={}
def rd(f):
    if f not in _c:_c[f]=open(os.path.join(A26,f),encoding='utf8').read()
    return _c[f]
def jat(s,i):return json.JSONDecoder().raw_decode(s[i:])[0]
def base(key):
    if key[0]=='B':
        s=rd(f'packs/{key}.js');return jat(s,s.index('["%s"]='%key)+7)
    s=rd(f'packs/floor-{key}.js').split('\n')[0];return jat(s,s.find('{'))
def deck(key):
    s=rd({'1F':'packs/floor-1F.js','B1':'packs/market.js'}[key]);return jat(s,s.index('const deck={"key":"%s"'%key)+11)
def furn16():
    s=rd('packs/floor-16F.js');return jat(s,s.index('})({"walls":')+3)
class Grid:
    def __init__(g,key):
        g.key=key;g.walk=Image.new('1',(NX,NY),0);g.d=ImageDraw.Draw(g.walk);g.wall=Image.new('1',(NX,NY),0);g.w=ImageDraw.Draw(g.wall)
        g.ob=Image.new('1',(NX,NY),0);g.o=ImageDraw.Draw(g.ob);g.exits=[];g.doors=[];g.shop=Image.new('1',(NX,NY),0);g.s=ImageDraw.Draw(g.shop)
        {'1F':g.low,'B1':g.low}.get(key,g.park if key[0]=='B' else g.up)()
        w=np.array(g.walk)&~np.array(g.wall);g.open=w
        c=g.wall.copy();cd=ImageDraw.Draw(c)
        for q in g.doors:g.seg(cd,q[0],q[1],q[2],q[3]+.1,.3,1)
        g.shut=w&~np.array(c);g.wall0=np.array(c);g.walk0=np.array(g.walk)
        g.free=w&~np.array(g.ob);g.shopa=np.array(g.shop)
        g.solve()
    def P(g,p):return [((x-X0)/CS,(y-Y0)/CS) for x,y in p]
    def poly(g,d,p,v):
        if len(p)>2:d.polygon(g.P(p),fill=v)
    def seg(g,d,x,y,a,L,t,v):
        c,s=math.cos(a)*L/2,math.sin(a)*L/2;u,w=-math.sin(a)*t/2,math.cos(a)*t/2
        g.poly(d,[(x-c-u,y-s-w),(x+c-u,y+s-w),(x+c+u,y+s+w),(x-c+u,y-s+w)],v)
    def up(g):
        n=int(g.key[:-1]);D=g.D=base(g.key)
        if n>=8:
            for r in D['plate']+D['bridges']:
                for p in ([r] if not isinstance(r[0][0],list) else r[:1]):g.poly(g.d,p,1)
        else:
            s=rd('src/source/jyp_data.js');i=s.index('"outer":')+8;g.poly(g.d,[q[:2] for q in jat(s,i)],1)
            B=[[40-20*math.cos(i*math.pi/80),14-10*math.sin(i*math.pi/80)] for i in range(81)]+[[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]
            g.court=B;g.poly(g.d,B,0)
        for v in D.get('voids',[]):
            q=v[2] if len(v)>2 and isinstance(v[2],list) else v
            while isinstance(q[0][0],list):q=q[0]
            g.poly(g.d,q,0)
        for z in D['zones']:
            p=z[2][0] if isinstance(z[2][0][0],list) else z[2]
            if z[0]=='wall':g.poly(g.w,p,1)
            elif z[0] in('outdoor','corridor','hall'):pass
            else:g.poly(g.s,p,1)
        for r in D['solids']:
            p=r
            while isinstance(p[0][0],list):p=p[0]
            g.poly(g.w,p,1)
        stairs=[]
        for c in D['cores']:
            if c[0] in('ev','shaft','esc'):g.poly(g.w,c[3],1)
            if c[0]!='hall':g.poly(g.s,c[3],1)
            if c[0]=='stair':stairs.append(c[3])
        for X,Z,a,L,t,*_ in D['edges']:g.seg(g.w,X-260,18-Z,a,L,max(t,.14),1)
        for q in D['doors']:
            X,Z,a,w,k=q[:5];x,y=X-260,18-Z;g.doors.append((x,y,a,w,k,q[5] if len(q)>5 else ''))
            if k not in('ev','shaft'):g.seg(g.w,x,y,a,w-.1,.6,0)
        if n>=14 and D.get({14:'staff14',15:'office26',17:'vip17'}.get(n)):
            V=D[{14:'staff14',15:'office26',17:'vip17'}[n]];its=V['objs']
        else:its=[]
        for q in g.doors:
            if q[4]=='fire' and any(np.hypot(*np.subtract(near(s,q[:2]),q[:2]))<.35 for s in stairs):g.exits.append(q[:2])
        u=D.get(f'unit{n}') or {}
        g.items=[(j,q) for j,q in u.get('items',[])]
        for j,q in g.items:
            if q.get('poly') and not q.get('ceil') and not q.get('wall') and q.get('h',1)>.25 and q['kind'] not in('exitsign','guide','sign','net','mesh','mirror'):g.poly(g.o,q['poly'],1)
        for o in its:
            if o.get('box') and o.get('kind') not in('exitsign','guide','fire','ext','rug','tv') and not(isinstance(o.get('h'),(int,float)) and o['h']<.25):
                a,b,c,d=o['box'];g.poly(g.o,[(a,b),(c,b),(c,d),(a,d)],1)
        for c in u.get('columns',[]):
            if isinstance(c,list) and len(c)>1 and isinstance(c[0],(int,float)):g.poly(g.w,[(c[0]+.4*math.cos(t),c[1]+.4*math.sin(t)) for t in np.arange(0,6.28,.5)],1)
    def low(g):
        D=g.D=deck(g.key)
        for r in D['ground']:
            g.poly(g.d,r[0],1)
            for h in r[1:]:g.poly(g.d,h,0)
        if g.key=='B1':
            for r in D['walls'][:3]:
                for h in r[1:]:g.poly(g.d,h,1)
        for r in D['walls']:
            m=Image.new('1',(NX,NY),0);d=ImageDraw.Draw(m);d.polygon(g.P(r[0]),fill=1)
            for h in r[1:]:d.polygon(g.P(h),fill=0)
            g.wall.paste(1,(0,0),m)
        g.w=ImageDraw.Draw(g.wall)
        for r in D['floor']:
            if not re.search('길|홀|로비|마당|광장',str(r[1])):g.poly(g.s,r[0][0],1)
        for r in D['glass']:
            for a,b in zip(r[0],r[0][1:]):g.w.line(g.P([a,b]),fill=1,width=2)
        for k,p,*_ in D['core']:
            if k in('ev','shaft','esc'):g.poly(g.w,p,1)
            g.poly(g.s,p,1)
        for d in D['doors']:
            a=math.atan2(d['b'][1]-d['a'][1],d['b'][0]-d['a'][0]);g.doors.append((d['x'],d['y'],a,d['w'],d['typ'],(d['frm'] or '')+'|'+(d['to'] or '')))
            if d['typ'] not in('ev','shaft'):g.seg(g.w,d['x'],d['y'],a,d['w']-.1,.7,0)
            if g.key=='1F' and d['typ']=='out' and d['to'] is None:g.exits.append((d['x'],d['y']))
            if g.key=='B1' and '계단 방화문' in d['label']:g.exits.append((d['x'],d['y']))
        for o in D['objs']:
            if o['kind'] in('exitsign','guide','fire','ext','flat','sign','shopsign','wcsign','hang','arrow','walk','xwalk','acc','drain','part','stage','figure','grab','panic','campaign') or o.get('h',1)<.25:
                if o['kind'] not in('part','stage'):continue
            g.poly(g.o,o['poly'],1)
    def park(g):
        D=g.D=base(g.key);q=lambda p:[(x-260,18-z) for x,z in p]
        g.poly(g.d,q(D['plate'][0][0]),1)
        for r in D['rooms']:
            for p in r['p']:
                g.poly(g.s,q(p[0]),1);pts=q(p[0])
                for a,b in zip(pts,pts[1:]+pts[:1]):g.w.line(g.P([a,b]),fill=1,width=2)
        kinds={}
        for c in D['cores']:
            for part in c.get('parts',c.get('p',[])) if isinstance(c,dict) else []:
                if isinstance(part,dict):
                    kinds[c['id']+'.'+part['n'].replace(' ','')]=part
                    for p in part['p']:
                        pts=q(p[0]);g.poly(g.s,pts,1)
                        if part.get('k') in('ev','shaft','esc'):g.poly(g.w,pts,1)
                        for a,b in zip(pts,pts[1:]+pts[:1]):g.w.line(g.P([a,b]),fill=1,width=2)
        for d in D['doors']:
            x,y=d['p'][0]-260,18-d['p'][1];r=d.get('w',1)/2
            if d.get('kind')!='ev':g.poly(g.w,[(x-r,y-r),(x+r,y-r),(x+r,y+r),(x-r,y+r)] if 0 else [(x+r*.8*math.cos(t),y+r*.8*math.sin(t)) for t in np.arange(0,6.28,.4)],0)
            g.doors.append((x,y,0,d.get('w',1),d.get('kind',''),d['a']+'|'+d['b']))
            if any((kinds.get(d[k]) or {}).get('k')=='stair' for k in 'ab'):g.exits.append((x,y))
        for s in D['park']['stalls']:
            for p in s['p'][:1]:g.poly(g.o,q(p),1)
        for c in D['park']['cols']:g.poly(g.w,q(c),1)
        # 건물 밖 흙 속과 차 경사로는 걷는 바닥이 아님(12/25 눈검사 I2: 전에는 판 전체를 바닥으로 봐서 흙 속·경사로에 유도등이 80개 매달렸음). 실제로 만든 바닥 칸(코드 1 = 막힘)을 벽으로
        import subprocess,tempfile
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'parking_headless.cjs'),g.key,t],check=True,stdout=subprocess.DEVNULL)
            n=json.load(open(f'{t}/nav_{g.key}.json'))
        c=np.array(n['code']).reshape(n['H'],n['W']);solid=c==1
        from scipy.ndimage import binary_opening
        solid=binary_opening(solid,np.ones((7,7)))  # 벽·기둥처럼 얇은 것은 위에서 이미 그림
        for i,j in np.argwhere(solid):
            x,y=n['x0']+j*n['cs']-260,18-n['z0']-i*n['cs'];g.poly(g.w,[(x,y),(x+n['cs'],y),(x+n['cs'],y-n['cs']),(x,y-n['cs'])],1)
    def ij(g,x,y):return int(round((y-Y0)/CS)),int(round((x-X0)/CS))
    def solve(g):
        # 벽에서 0.25 m 안은 비싸게(사람 몸), 물건 위는 많이 비싸게 — 물건 때문에 길이 끊기지 않게
        from scipy.ndimage import distance_transform_edt as edt
        g.clear=edt(g.open)*CS
        g.cost=np.where(g.open,1.+(g.clear<.3)*2.+(~g.free)*6.,-1.)
        g.src=[]
        for x,y in g.exits:
            i,j=g.ij(x,y);w=np.argwhere(g.open[i-4:i+5,j-4:j+5])
            if len(w):
                k=w[np.argmin(((w-4)**2).sum(1))];g.src.append((i-4+k[0],j-4+k[1]))
        g.mcp=MCP_Geometric(g.cost);g.dist,_=g.mcp.find_costs(g.src);g.dist*=CS
    def near_open(g,x,y,r=1.,free=False):
        i,j=g.ij(x,y);n=int(r/CS);m=(g.free if free else g.open)[max(0,i-n):i+n+1,max(0,j-n):j+n+1]&np.isfinite(g.dist[max(0,i-n):i+n+1,max(0,j-n):j+n+1]);w=np.argwhere(m)
        if not len(w):return None
        o=np.array([min(i,n),min(j,n)]);k=w[np.argmin(((w-o)**2).sum(1))];return (i-o[0]+k[0],j-o[1]+k[1])
    def xy(g,c):return (c[1]*CS+X0,c[0]*CS+Y0)
    def D_(g,x,y,r=.5):
        c=g.near_open(x,y,r);return math.inf if c is None else float(g.dist[c])
    def path(g,x,y):
        c=g.near_open(x,y,1.2)
        if c is None:return None
        return [g.xy(k) for k in g.mcp.traceback(c)][::-1]
    def path_ahead(g,x,y,h,R=5.):
        """(x,y)에서 h 쪽으로 가는 사람: 등 뒤(반지름 R 안)로는 못 돌아감. 가장 가까운 출구까지 (길, 거리)."""
        c=g.near_open(x+.3*math.cos(h),y+.3*math.sin(h),1.)
        if c is None:return None,math.inf
        if not hasattr(g,'half'):  # 20 cm 격자(빠르게): 네 칸 중 하나라도 막히면 막힘
            q=g.cost.reshape(NY//2,2,NX//2,2);g.half=np.where(q.min((1,3))<0,-1.,q.mean((1,3)));g.hsrc=[(i//2,j//2) for i,j in g.src]
            for i,j in g.hsrc:g.half[i,j]=max(1.,g.half[i,j])
        S=CS*2;cost=g.half.copy();n=int(R/S);i0,j0=(v//2 for v in g.ij(x,y));a,b=max(0,i0-n),max(0,j0-n)
        I,J=np.mgrid[a:min(NY//2,i0+n+1),b:min(NX//2,j0+n+1)];dx,dy=(J+.5)*S+X0-x-CS/2,(I+.5)*S+Y0-y-CS/2
        back=(dx*math.cos(h)+dy*math.sin(h)<-.05)&(np.hypot(dx,dy)<=R);cost[a:a+I.shape[0],b:b+I.shape[1]][back]=-1
        w=np.argwhere(cost[max(0,c[0]//2-4):c[0]//2+5,max(0,c[1]//2-4):c[1]//2+5]>0)
        if not len(w):return None,math.inf
        o=np.array([min(4,c[0]//2),min(4,c[1]//2)]);k=w[np.argmin(((w-o)**2).sum(1))];c=(c[0]//2-o[0]+k[0],c[1]//2-o[1]+k[1])
        ends=[s for s in g.hsrc if cost[s]>0]
        if not ends:return None,math.inf
        m=MCP_Geometric(cost);D,_=m.find_costs([c],ends,find_all_ends=False)
        e=min(ends,key=lambda s:D[s])
        if not np.isfinite(D[e]):return None,math.inf
        return [((k[1]+.5)*S+X0-CS/2,(k[0]+.5)*S+Y0-CS/2) for k in m.traceback(e)],float(D[e])*S
    def ray(g,x,y,a,m=30.,ob=False):
        A=g.shut if not ob else g.free;t=0
        while t<m:
            i,j=g.ij(x+t*math.cos(a),y+t*math.sin(a))
            if not(0<=i<NY and 0<=j<NX) or not A[i,j]:return t
            t+=.05
        return m
def near(poly,p):
    best=None
    for a,b in zip(poly,poly[1:]+poly[:1]):
        dx,dy=b[0]-a[0],b[1]-a[1];l=dx*dx+dy*dy or 1;t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));q=(a[0]+t*dx,a[1]+t*dy)
        if best is None or math.dist(q,p)<math.dist(best,p):best=q
    return best
def at(path,s):
    """길을 s m 걸은 자리"""
    t=0
    for a,b in zip(path,path[1:]):
        l=math.dist(a,b)
        if t+l>=s:return b
        t+=l
    return path[-1]
KEYS=['B5','B4','B3','B2','B1']+[f'{i}F' for i in range(1,18)]
def fire_items(g):
    """소화기·소화전함: (번호, 종류, x, y, 앞쪽 각, 벽 면까지 거리, 기둥 여부, 설명)"""
    if g.key[0]=='B' or g.key=='1F':
        if g.key not in('B1','1F'):return []
        return [(o['id'],o['kind'],o['basis'][0],o['basis'][1],math.atan2(o['basis'][3],o['basis'][2]),-o['basis'][5]/2,0,o['label']) for o in g.D['objs'] if o['kind'] in('fire','ext')]
    n=int(g.key[:-1]);u=g.D.get(f'unit{n}') or {};L=u.get('wallFire') or u.get('signals') or [];out=[]
    L=[(j,q) for j,q in L if q['kind'] in('fire','ext')]
    if n in(14,17):L=[(i,o) for i,o in enumerate(g.D[{14:'staff14',17:'vip17'}[n]]['objs']) if o.get('kind') in('fire','ext') and not(n==14 and i<270)]
    for j,q in L:
        if 'x' in q:x,y,a,d=q['x'],q['y'],q['a']-math.pi/2,q['d']
        else:
            b=q.get('box') or [min(p[0] for p in q['poly']),min(p[1] for p in q['poly']),max(p[0] for p in q['poly']),max(p[1] for p in q['poly'])]
            x,y=(b[0]+b[2])/2,(b[1]+b[3])/2;d=min(b[2]-b[0],b[3]-b[1])
            if q.get('fv'):
                a=math.atan2(q['fv'][1],q['fv'][0]);P=q['poly'];d=min(math.dist(P[0],P[1]),math.dist(P[1],P[2]))
            else:a={'E':0,'N':math.pi/2,'W':math.pi,'S':-math.pi/2}[q.get('face') or ('E' if b[3]-b[1]>b[2]-b[0] else 'S')]
        out.append((j,q['kind'],x,y,a,-d/2,q.get('기둥',0),q.get('label','')))
    return out
def leans(g,f):
    """등 뒤 0.14 m 안에 벽·기둥이 있나(바깥벽은 두께 0.3 m 라 건물 끝선까지 0.36 m) — 폭 0.24 m 가운데와 양 끝 가운데 둘 넘게"""
    j,k,x,y,a,back,col,lab=f
    if col:return True
    if not hasattr(g,'lines'):  # 격자에 없는 얇은 벽: 지하 1층 칸막이, 층 자료의 설비 벽·돌벽(part), 14·17층 벽
        g.lines=[]
        if g.key=='B1':
            w=rd('packs/market.js');g.lines=[(X-260-dx*l/2,18-Z+dz*l/2,X-260+dx*l/2,18-Z-dz*l/2,t/2) for X,Z,dx,dz,l,t,*_ in jat(w,w.index(' const data={"walls":')+12)['walls']]
        for _,q in getattr(g,'items',[]):
            if q['kind']=='part' and q.get('h',0)>1.2 and q.get('poly'):g.lines+=[(*A,*B,.02) for A,B in zip(q['poly'],q['poly'][1:]+q['poly'][:1])]
        for w in (g.D.get('vip17') or {}).get('walls',[]):g.lines.append((*w['a'],*w['b'],.06))
    bx,by=x+back*math.cos(a),y+back*math.sin(a)
    for x0,y0,x1,y1,t in g.lines:
        if math.dist(near([(x0,y0),(x1,y1)],(bx,by)),(bx,by))<t+.14:return True
    for z in g.D.get('zones') or []:  # 바깥벽 안쪽 마감은 방 자료 선에서 0.26 m 안
        if g.key[0]!='B' and g.key!='1F' and z[0]!='wall':
            for q in (z[2] if isinstance(z[2][0][0],list) else [z[2]]):
                if math.dist(near(q,(bx,by)),(bx,by))<.3:return True
    wall=~g.wall0;ok=0
    for u in(-.1,0,.1):
        for r in(.04,.09,.14,.2,.28,.36):
            X=x+(back-r)*math.cos(a)-u*math.sin(a);Y=y+(back-r)*math.sin(a)+u*math.cos(a);i,j2=g.ij(X,Y)
            if not g.walk0[i,j2] or r<.15 and not wall[i,j2]:ok+=1;break
    return ok>=2
