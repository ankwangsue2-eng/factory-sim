# 대조.py — 완성된 지시서의 표를 다시 읽어 json 원본과 맞춰 보고, 자료 자체도 검사한다.
# (표만들기.py 의 계산을 쓰지 않고 따로 셈)
import json,math,re,os,subprocess
W='/home/claude/wt6/lab/gpt/duet3/2F14F/';R='/home/claude/factory-sim/';A=R+'lab/gpt/a19/';H=os.path.dirname(os.path.abspath(__file__))
J=lambda p:json.load(open(p,encoding='utf-8'))
md=open(H+'/../지시서_2_4F.md',encoding='utf-8').read()
T={k:[[c.strip() for c in l.strip('|').split('|')] for l in b.strip().split('\n')[2:]] for k,b in re.findall(r'<!--표:(.+?)-->\n(.+?)\n<!--끝-->',md,re.S)}
bad=[];cnt={}
def eq(k,w,a,b,tol=.0051):
    cnt[k]=cnt.get(k,0)+1
    if (abs(float(a)-float(b))>tol) if isinstance(b,(int,float)) else a!=b: bad.append((k,w,a,b))
nums=lambda s:[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?',s)]
def rng(s): a,b=s.split(' / '); x0,x1=a.split('~'); y0,y1=b.split('~'); return [float(v) for v in(x0,x1,y0,y1)]
def box(mp):
    X=[p[0] for g in mp for r in g for p in r];Y=[p[1] for g in mp for r in g for p in r];return min(X),max(X),min(Y),max(Y)
def wbox(mp): a,b,c,d=box(mp); return 260+a,260+b,18-d,18-c
P={f:J(W+f'{f}/plan_{f}.json')['plan'] for f in('2F','3F','4F')};K={f:J(W+f'{f}/집기_{f}.json') for f in P}
sk=P['4F']['skeleton']; assert len(T['뼈대'])==len(sk)==47
for f in P: eq('뼈대 세 층 같음',f,json.dumps(P[f]['skeleton']),json.dumps(sk))
for r,s in zip(T['뼈대'],sk):
    eq('뼈대','이름',r[0]+r[1],s['id']+s['name'])
    for a,b in zip(rng(r[2]),box(s['poly'])): eq('뼈대',r[0]+r[1],a,b)
    for a,b in zip(rng(r[3]),wbox(s['poly'])): eq('뼈대',r[0]+r[1],a,b)
F1=J(A+'src/layout198/floor-1F.json')['cores']; m1={(c[0],c[1],c[2]):box([[c[3]]]) for c in F1}; n1=0
for s in sk:
    k=(s['kind'],s['id'],s['name'])
    if k in m1:
        n1+=1
        for a,b in zip(box(s['poly']),m1[k]): eq('뼈대 = 1층 코어',k,a,b)
for f in P:
    Z={z['id']:z for z in P[f]['zones']}; M={m['id']:m for m in K[f]['매장']}; seen=set()
    for r in T[f+'매장']:
        z=Z[r[0]];m=M[r[0]];seen.add(r[0]); eq('매장',r[0],m['이름'] in r[1],True); eq('매장',r[0],r[2],z['name']); eq('매장',r[0],r[4],z['area'],.051); eq('매장',r[0],m['넓이'],z['area'],.051)
        for a,b in zip(rng(r[6]),wbox(z['poly'])): eq('매장',r[0],a,b)
        d=z['door']
        for a,b in zip(nums(r[7]),(260+d['x'],18-d['y'],d['w'])): eq('매장 문',r[0],a,b)
        eq('매장 문',r[0],m['주입구']['x'],d['x']);eq('매장 문',r[0],m['주입구']['y'],d['y'])
    for r in T[f+'방']:
        z=Z[r[0]];seen.add(r[0]); eq('방',r[0],r[1],z['name']);eq('방',r[0],r[2],z['area'],.051);d=z['door']
        for a,b in zip(rng(r[3]),wbox(z['poly'])): eq('방',r[0],a,b)
        for a,b in zip(nums(r[4]),(260+d['x'],18-d['y'],d['w'])): eq('방 문',r[0],a,b)
    void={z['id'] for z in P[f]['zones'] if z['kind']=='void'}
    eq('방 빠짐 0',f,len(seen|void),len(Z)); eq('방 빠짐 0',f,len(seen&void),0)
    for v in void: eq('방 빠짐 0',v,v+'(' in md,True)
    tot=0
    for r in T[f+'집기']:
        m=M[r[0]];c={};g={}
        for q in m['집기']:
            c[q['집기']]=c.get(q['집기'],0)+1
            for a,b in q.get('상품',{}).get('개수',{}).items(): g[a]=g.get(a,0)+b
        t={x.rsplit(' ',1)[0]:int(x.rsplit(' ',1)[1]) for x in r[3].split(' · ')}; u={x.rsplit(' ',1)[0]:int(x.rsplit(' ',1)[1]) for x in r[4].split(' · ')}
        eq('집기 개수',r[0],json.dumps(t,sort_keys=True),json.dumps(c,sort_keys=True)); eq('상품 개수',r[0],json.dumps(u,sort_keys=True),json.dumps(g,sort_keys=True)); eq('집기 개수',r[0],int(r[2]),len(m['집기'])); tot+=len(m['집기'])
        eq('집기 개수',r[0],int(r[5]),sum('탈의실' in q['집기'] for q in m['집기']));eq('집기 개수',r[0],int(r[6]),sum(q['집기'] in('계산대','셀프계산대','포스대') for q in m['집기']))
        # 도면팀 md 표와도 맞춤
        l=next(x for x in open(W+f'{f}/집기_{f}.md',encoding='utf-8') if x.startswith(f'| {r[0]} |')); w=[x.strip() for x in l.strip().strip('|').split('|')]
        eq('집기_층.md 와',r[0],int(w[3]),len(m['집기']));eq('집기_층.md 와',r[0],json.dumps(dict((a.rsplit(' ',1)[0],int(a.rsplit(' ',1)[1])) for a in w[7].split(', ')),sort_keys=True),json.dumps(g,sort_keys=True))
    eq('집기 합',f,tot,K[f]['합계']['집기'])
o=json.loads(subprocess.check_output(['node',H+'/ev_바꿔보기.js',A]))
S={s['id']:s for s in o['바꿈']['4F']['shafts']};Q={s['id']:s for s in o['지금']['4F']['shafts']}
for r in T['EV']:
    for c,s in((1,S),(3,Q)):
        b=s[r[0]]['bay']
        for x,y in zip(rng(r[c]),(b[0],b[2],b[1],b[3])): eq('EV',r[0],x,y)
        d=s[r[0]]['faces'][0]
        for x,y in zip(nums(r[c+1]),(d['x'],d['z'],d['w'])): eq('EV 문',r[0],x,y)
for s in sk:
    if s['kind']!='ev': continue
    b=S['S.고객 EV 2' if s['id']=='SE' else s['id']+'.'+s['name']]['bay']
    for x,y in zip(wbox(s['poly']),(b[0],b[2],b[1],b[3])): eq('EV = 도면',s['id'],x,y)
for l in o['지금']:
    if l not in P: eq('다른 층 EV 변화 0',l,json.dumps(o['지금'][l]),json.dumps(o['바꿈'][l]))
for r in T['브랜드개수']:
    m=next(m for m in K['4F']['매장'] if m['id']==r[0]); eq('브랜드 개수',r[1]+r[2],int(r[4]),sum(q['집기']==r[2] for q in m['집기']))
for m in K['4F']['매장']:
    if m['실제브랜드']:
        b=J(W+'브랜드/'+m['이름'].replace(' ','')+'.json'); eq('브랜드 json = 층 json',m['이름'],json.dumps(b['집기'],sort_keys=True),json.dumps(m['집기'],sort_keys=True))
# 자료 자체: 좌표식·매장 밖·겹침
def pip(x,y,mp):
    c=False
    for g in mp:
        for r in g:
            for i in range(len(r)):
                (a,b),(u,v)=r[i-1],r[i]
                if (b>y)!=(v>y) and x<(u-a)*(y-b)/(v-b)+a: c=not c
    return c
def dist(x,y,mp):
    best=9
    for g in mp:
        for r in g:
            for i in range(len(r)):
                a,b=r[i-1],r[i];dx,dy=b[0]-a[0],b[1]-a[1];L=dx*dx+dy*dy;t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/L)) if L else 0
                best=min(best,math.hypot(x-a[0]-t*dx,y-a[1]-t*dy))
    return best
def rect(q):
    a=math.radians(q['앞면각도']);c,s=math.cos(a),math.sin(a);w,d=q['가로']/2,q['깊이']/2
    return [(q['x']-i*w*s+j*d*c,q['y']+i*w*c+j*d*s) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]
def deep(p,q):
    best=9
    for Pp in(p,q):
        for i in range(4):
            ex,ey=Pp[i][0]-Pp[i-1][0],Pp[i][1]-Pp[i-1][1];L=math.hypot(ex,ey);a=[(v[1]*ex-v[0]*ey)/L for v in p];b=[(v[1]*ex-v[0]*ey)/L for v in q]
            best=min(best,min(max(a),max(b))-max(min(a),min(b)))
    return best
mx=0;r1=0
for f in P:
    Z={z['id']:z for z in P[f]['zones']}
    for m in K[f]['매장']:
        for q in m['집기']:
            e=max(abs(q['X']-260-q['x']),abs(18-q['y']-q['Z'])); mx=max(mx,e); r1+=e>.006; eq('집기 좌표식',m['id']+q['번호'],e,0.,.0101)
            a=math.radians(q['앞면각도']); eq('집기 회전식',m['id']+q['번호'],math.sin((math.atan2(math.cos(a),-math.sin(a))-q['rotY'])/2),0.,.002)
            eq('집기 매장 안',m['id']+q['번호'],max([0]+[dist(x,y,Z[m['id']]['poly']) for x,y in rect(q) if not pip(x,y,Z[m['id']]['poly'])]),0.,.03)
        F=m['집기']
        for i in range(len(F)):
            for j in range(i): eq('집기 겹침',m['id']+F[i]['번호']+F[j]['번호'],max(0,deep(rect(F[i]),rect(F[j]))),0.,.03)
print('맞춰 본 수 (모두 '+str(sum(cnt.values()))+')');[print(f'  {k}: {v}') for k,v in cnt.items()]
print('1층과 같은 코어',n1,'칸 · 집기 X/Z 와 x/y 가 1 cm 어긋난 집기',r1,'개(최대',round(mx,3),'m)')
print('안 맞음',len(bad));[print('  ',b) for b in bad[:40]]
