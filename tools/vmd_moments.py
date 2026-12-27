#!/usr/bin/env python3
"""행동 자리(packs/moments17-<층>*.js 의 점)를 새 진열 자리로 옮김. python3 tools/vmd_moments.py 4F [2F …]
점마다 가장 가까운 집기를 찾아(고치기 전 판의 처음 자리·놓인 자리 모두 봄) 그 집기의 새 자리로. 없어진 집기는 같은 매장 같은 종류의 가장 가까운 것으로.
늘 고치기 전 판(BASE)에서 다시 계산하므로 몇 번 돌려도 같음. shops26_vmd.py 다음에"""
import json,math,os,re,subprocess,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');BASE='3608530af';A='lab/gpt/a26/packs/'
old=lambda f:subprocess.run(['git','show',BASE+':'+f],cwd=R,capture_output=True,check=True).stdout.decode()
dat=lambda t:json.JSONDecoder().raw_decode(t[t.index('const DATA=')+11:])[0]
D0=dat(old(A+'shops26.js'));D1=dat(open(R+'/'+A+'shops26.js',encoding='utf8').read());M0=json.loads(old('tools/shops26_items.json'));M1=json.load(open(R+'/tools/shops26_items.json'))
def pose(D,M,F,i):
    d=D.get(F,{});q=M[F]['items'].get(str(i));r=d.get('it',{}).get(str(i))
    return tuple(r[:3]) if r else (q['x'],q['y'],q.get('a') or 0) if q and q.get('x') is not None else None
def carry(F,i,x,z,yaw=0):
    """집기 i 에 붙은 점을 집기와 함께 통째로 옮김"""
    a,b=pose(D0,M0,F,i),pose(D1,M1,F,i)
    if not a or not b or max(abs(u-v) for u,v in zip(a,b))<1e-6:return None
    t=b[2]-a[2];c,s=math.cos(t),math.sin(t);X,Y=x-260-a[0],18-z-a[1];return round(260+b[0]+X*c-Y*s,3),round(18-(b[1]+X*s+Y*c),3),round((yaw+t+math.pi)%(2*math.pi)-math.pi,4)
def rects(F):
    """새 매대와 그대로인 집기의 네모 [x,y,각,폭,깊이,번호]"""
    d=D1[F];on=set(d['it'])|{str(v) for v in d.get('rm',[])};o=[(q['x'],q['y'],q['a'],q['w'],q['d'],None) for q in d['fx']]
    for k,q in M1[F]['items'].items():
        if k in on or not q.get('poly') or q['kind'] in('chair','stool','zone','exitsign','sign','rug','tv','mat','plant') or q.get('h',1)<.05:continue
        v=q['poly'][:4];w=math.dist(v[0],v[1]);e=math.dist(v[1],v[2]) if len(v)>2 else .1;o.append((sum(c[0] for c in v)/len(v),sum(c[1] for c in v)/len(v),math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0]),w,e,k))
    return o
def gap(L,x,y,skip=None):
    def g(q):X,Y=x-q[0],y-q[1];c,s=math.cos(q[2]),math.sin(q[2]);return math.hypot(max(abs(X*c+Y*s)-q[3]/2,0),max(abs(Y*c-X*s)-q[4]/2,0))
    return min((g(q) for q in L if skip is None or q[5]!=skip),default=9)
def upper(F,f,t):   # 8~10층: 자리마다 집기 번호가 있음
    i=t.index('const D=')+8;d,e=json.JSONDecoder().raw_decode(t[i:]);n=fix=0;j=t.index('const approaches38=');k=t.index('\n',j);A3={int(a):[float(x),float(z)] for a,x,z in re.findall(r'\[(\d+),\[([\d.-]+),([\d.-]+)\]\]',t[j:k])};L=rects(F);FX=[q for q in L if q[5] is None]
    for s in d['slots']:
        for p in s['places']:
            had=p['i'] in A3
            if had:p['x'],p['z']=A3[p['i']]
            q=carry(F,p['id'],p['x'],p['z'],p['r'])
            if q:p['x'],p['z'],p['r']=q;n+=1
            if p['i']<0:continue
            o=pose(D1,M1,F,p['id'])
            if (q or gap(FX,p['x']-260,18-p['z'])<.42) and gap(L,p['x']-260,18-p['z'])<.42 and o:   # 매대에 닿음 → 같은 집기 둘레의 빈 자리
                r=D1[F]['it'].get(str(p['id']));I=M1[F]['items'][str(p['id'])];w,h=(r[3],r[4]) if r and len(r)>4 else (I['w'],I['d']);c=[]
                for a in range(4):
                    ang=o[2]+a*math.pi/2;dep,wid=(h,w) if a%2==0 else (w,h)
                    for u in [k*.1-wid/2 for k in range(int(wid/.1)+1)]:
                        for off in (.44,.5,.6):
                            X=o[0]+math.sin(ang)*(dep/2+off)+math.cos(ang)*u;Y=o[1]-math.cos(ang)*(dep/2+off)+math.sin(ang)*u
                            if gap(L,X,Y)>=.43:c.append((math.hypot(X-p['x']+260,Y-18+p['z']),260+X,18-Y,math.atan2(o[0]-X,-(18-o[1])+(18-Y)) if 0 else math.atan2(o[0]-X,(18-o[1])-(18-Y))))
                if c:_,x,z,r_=min(c);p['x'],p['z'],p['r']=round(x,3),round(z,3),round(r_,4);fix+=1;q=1
                else:print('  ',F,'빈 자리 없음',p['i'],p['label'])
            if q or had:A3[p['i']]=[p['x'],p['z']]
    t=t[:j]+'const approaches38=new Map('+json.dumps([[a,b] for a,b in A3.items()],separators=(',',':'))+')'+t[k:]
    open(R+'/'+A+f,'w',encoding='utf8').write(t[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+t[i+e:]);print(F,'놀이 자리',sum(len(s['places']) for s in d['slots']),'옮김',n,'빈 자리로',fix)
def touch(F):   # 8~10층 손 닿는 자리(손으로 적은 표): 상품이 놓인 자리(gr '*')와 함께
    f=f'people-touch-{F}.js';t=old(A+f);i=t.index('"spots":')+8;d,e=json.JSONDecoder().raw_decode(t[i:]);n=0;L=rects(F)
    at=lambda D,M,k:(D[F]['gr'].get(k) or {}).get('*') or [*(pose(D,M,F,k) or (0,0,0)),0]
    for s in d:
        k=str(s[14]);a,b=at(D0,M0,k),at(D1,M1,k)
        if max(abs(u-v) for u,v in zip(a[:4],b[:4]))<1e-6:continue
        r=b[2]-a[2];c,z=math.cos(r),math.sin(r);n+=1
        def g(x,y,yaw):X,Y=x-260-a[0],18-y-a[1];return [round(260+b[0]+X*c-Y*z,5),round(18-(b[1]+X*z+Y*c),5),round((yaw+r+math.pi)%(2*math.pi)-math.pi,5)]
        s[0:3]=g(*s[:3]);bad=gap(L,s[0]-260,18-s[1])
        Q=g(s[3],s[5],0);X,Z=s[0]-Q[0],s[1]-Q[1];H=math.hypot(X,Z) or 1   # 매대에 닿으면 상품에서 뒤로 조금 물러섬
        for k in range(1,21):
            if bad>=.36:break
            x,z=s[0]+X/H*k*.01,s[1]+Z/H*k*.01;v=gap(L,x-260,18-z)
            if v>=.36:s[0],s[1],bad=round(x,5),round(z,5),v
        if bad<.36:print('  ',F,'손 자리가 매대에 닿음',s[14],round(bad,2))
        q=g(s[3],s[5],s[9]);s[3],s[5],s[9]=q;h=b[3]-a[3]
        if h:s[4]=round(s[4]+h,5)
    open(R+'/'+A+f,'w',encoding='utf8').write(t[:i]+'[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in d)+'\n]'+t[i+e:]);print(F,'손 자리',len(d),'옮김',n)
def wine(f,t):
    n=0
    def g(m):
        nonlocal n
        q=carry('B1',m[4],float(m[1]),float(m[2]));r=carry('B1',m[4],float(m[5]),float(m[6]),float(m[7]))
        if not q:return m[0]
        n+=1;return '[%s,%s,%s,%s,%s,%s,%s]'%(q[0],q[1],m[3],m[4],r[0],r[1],r[2])
    t=re.sub(r'\[([\d.]+),(-?[\d.]+),(0,0),(\d+),([\d.]+),(-?[\d.]+),(-?[\d.]+)\]',g,t);open(R+'/'+A+f,'w',encoding='utf8').write(t);print('B1 옮김',n)
for F in sys.argv[1:]:
    if F in('8F','9F','10F'):touch(F)
    I0,I1=M0[F]['items'],M1[F]['items'];o,n=D0.get(F,{'it':{}}),{'rm':[],'it':{},'nw':[],**D1.get(F,{})};gone={str(i) for i in n['rm']};src={str(a):str(b) for a,b,_ in n['nw']};P0=[];P1={}
    for k,q in I0.items():
        if q.get('x') is None:continue
        P0.append((q['x'],q['y'],k))
        if k in o['it']:P0.append((*o['it'][k][:2],k))
    for k,q in I1.items():
        if q.get('x') is not None and k not in gone:P1[k]=n['it'].get(k,[q['x'],q['y']])[:2]
    for k in src:
        if k in n['it']:P1[k]=n['it'][k][:2]
    kind=lambda k:(I1.get(src.get(k,k)) or I0[k])['kind'];room=lambda k:(I1.get(k) or I0.get(k) or {}).get('zone') or ''
    near={i:room(str(i)) for a,b,i in n['nw']};rm_of={str(a):room(str(c)) for a,b,c in n['nw']};moved=0;far=0;tot=0
    def go(p):
        global moved,far,tot
        x,y=p[0]-260,18-p[1];d,k=min((math.hypot(x-a,y-b),k) for a,b,k in P0);tot+=1
        if not room(k) and k not in gone or d>2.5:far+=d>2.5;return p
        if k in P1:X,Y=P1[k]
        else:
            z=room(k);c=[v for v in P1 if rm_of.get(v,room(v))==z and kind(v)==kind(k)] or [v for v in P1 if rm_of.get(v,room(v))==z]
            if not c:return p
            X,Y=min((P1[v] for v in c),key=lambda v:math.hypot(v[0]-x,v[1]-y))
        moved+=1;return [round(260+X,3),round(18-Y,3),*p[2:]]
    for f in (f'moments17-{F}.js',f'moments17-{F}-b.js'):
        if not os.path.exists(f'{R}/{A}{f}'):continue
        t=old(A+f)
        if F in('8F','9F','10F'):upper(F,f,t);continue
        if F=='B1':wine(f,t);continue
        i=(t.index('`,{')+2 if '`,{' in t else t.index('const places=')+13) if '-b' in f else t.index('=',t.index('"%s"'%F))+1;d,e=json.JSONDecoder().raw_decode(t[i:])
        def walk(v):
            for k,q in (v.items() if isinstance(v,dict) else enumerate(v)):
                if k=='points':v[k]=[go(p) for p in q]
                elif k=='places' and isinstance(q,dict):
                    for s in q:q[s]=[go(p) for p in q[s]]
                elif isinstance(q,(dict,list)) and k not in('models','stage'):walk(q)
        walk(d if 'const places=' not in t else {'places':d});open(f'{R}/{A}{f}','w',encoding='utf8').write(t[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+t[i+e:])
    print(F,'점',tot,'옮김',moved,'집기에서 먼 점(그대로)',far)
