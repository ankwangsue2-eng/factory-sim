"""6층 뒤에 만드는 층(9·8·10층 …) 매대표를 5층 꼴로 짜는 공통 묶음. 층 스크립트가 매대 목록 B를 만들어 build()를 부름.
B 한 칸 = 번호·도면번호·진열번호·매장·종류·가구·길이·깊이·높이·가운데·상품[번호 이름 꼴 무리 크기 색 모양 도면품목] + 아래 '틀잡기' 가 넣는 것.
틀: 앞(벽장) · 위(평대) · 단(두 단 섬: 앞 절반 아랫단, 뒤 절반 윗단) · 양면(앞·뒤·위 따로) · 몸통(큰 가전, 문 칸 안에 물건)"""
import json,os,re,sys,random
IN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[IN+'/1F/매대표',IN+'/상품진열']
import 매대_공통틀 as G
from 매대_공통틀 import K,W,SEE,RZ,r2,np,place
from 되풀이세기 import repeats
def shapes(D):
    for k,(a,c,h,g,how,t) in D.items():K[k]=(a,c,h,g,how,t)
def group(g,ways,see,rests=None):
    W[g]=ways;SEE[g]=see
    if rests:RZ[g]=rests
def item(b,j,name,k,colors,mo,plan,**x):
    return dict(번호=f"{b['번호']}-{j}",이름=name,꼴=k,무리=K[k][3],크기=list(x.pop('크기',None) or K[k][:3]),색=colors,모양=mo,도면품목=plan,**x)
def center(o):return [r2(np.mean([p[0] for p in o['poly']])),r2(np.mean([p[1] for p in o['poly']]))]
def body(b,R):
    """큰 가전: 문칸 가운데 하나둘을 열고 그 안(또는 윗면)에 곁 물건을 둠. 몸통 줄은 build가 붙임"""
    P=b['상품'][1:];R.shuffle(P);C=b['문칸'];n=R.choice([1,2,2]) if len(C)>1 else 1;O=R.sample(C,n);S=[];st=[]
    for c in O:
        a,z=c['바닥'],c['위'];lv=[a+.03]
        if c['여닫이']!='서랍' and R.random()<.55:
            while lv[-1]+R.uniform(.26,.36)<z-.15:lv.append(lv[-1]+R.uniform(.26,.36))
        w=(c['가로'][1]-c['가로'][0]);cols=2 if w>.70 else 1
        for i,h in enumerate(lv):
            for q in range(cols):S.append((c['가로'][0]+q*w/cols,c['가로'][0]+(q+1)*w/cols,h,(lv[i+1] if i+1<len(lv) else z)-h-.02))
        st.append(f"{c['이름']} "+{'문':f"{R.choice([60,75,90,110])}도 엶",'서랍':f"{R.choice([18,25,32,40])} cm 빼 둠",'아래':f"아래로 {R.choice([60,90])}도 눕혀 엶",'뚜껑':f"뚜껑 {R.choice([50,75])}도 들어 올림",'열린 칸':'그대로 열린 칸'}[c['여닫이']])
    if b.get('윗면'):S+=[(0,b['길이']/2,b['윗면'],.7),(b['길이']/2,b['길이'],b['윗면'],.7)]
    if len(S)<len(P):return None
    R.shuffle(S);out=[]
    for p in P:
        a,c,h=p['크기'];ok=0
        for t in S:
            top=b.get('윗면')==t[2]
            if a>t[1]-t[0]-.02 or h>t[3] or c>b['깊이']-.12:continue
            w=t[1]-t[0];x=t[0]+.01+R.random()*(w-a-.02);y=(.06 if top else .10)+R.random()*max(0,min(.22,b['깊이']-c-.14))
            out.append({'것':p['번호'],'방식':'윗면에 하나' if top else R.choice(['칸 안에 하나','칸 안 앞쪽에 하나','칸 안 비스듬히']),'받침':'칸 안 옷걸이 봉' if h>.35 else '세탁기 윗면' if top else '칸 선반','받침크기':[r2(a),r2(c),0],'가로':[r2(x),r2(x+a)],'안쪽':[r2(y),r2(y+c)],'바닥':r2(t[2]),'위':r2(t[2]+h),'한줄':1,'줄':1,'층':1,'개수':1,'돌림':R.choice([-15,-8,0,0,8,15]),'면':'위' if top else '안'});S.remove(t);ok=1;break
        if not ok:return None
    b['문상태']=st;out.sort(key=lambda e:(-e['바닥'],e['가로'][0]));b['_문'].append((out,st));return out
G.EXTRA['몸통']=body
def rows(b,R):
    """큰 물건이 빽빽한 섬: 뒷줄·앞줄로 나누고 줄마다 폭을 고르지 않게 가름"""
    P=b['상품']+b['연출'];R.shuffle(P);W_,D=b['길이'],b['깊이'];k=R.choice([len(P)//2,(len(P)+1)//2]);z=b['상판'];out=[]
    d1=max(p['크기'][1] for p in P[:k])*1.08+.01;d2=max(p['크기'][1] for p in P[k:])*1.08+.01
    if d1+d2>D:return None
    cut=R.uniform(d1,D-d2)
    for L,y0,y1 in((P[:k],0,cut),(P[k:],cut,D)):
        need=[p['크기'][0]*1.10+.01 for p in L];free=W_-sum(need)
        if free<0:return None
        g=[R.random() for _ in need];x=0
        for p,n,q in zip(L,need,g):
            w=n+free*q/sum(g);e=place(p,R,x,x+w,y0,y1,z,b['천장']-z)
            if not e:return None
            out.append(e);x+=w
    return out
def window(b,R):
    """앞 유리: 대표 모형 하나와 곁 물건 셋. 모형은 왼쪽·가운데·오른쪽, 곁 물건은 남은 자리에 앞뒤로"""
    M,L=b['상품'][0],b['상품'][1:]+b['연출'];R.shuffle(L);W_,D,z=b['길이'],b['깊이'],b['상판'];mw,md=M['크기'][0]/.93+.01,M['크기'][1]/.95+.01;x=R.choice([0,W_-mw,R.uniform(.22,max(.22,W_-mw-.22))]);y=R.uniform(0,max(0,D-md))
    e=place(M,R,x,x+mw,y,min(D,y+md),z,b['천장']-z)
    if not e:return None
    out=[e];Z=[(0,x),(x+mw,W_)];Z=[t for t in Z if t[1]-t[0]>.13];S=[]
    for a,c in Z:
        h=R.uniform(.16,D-.16) if D>.33 else D;S+=[(a,c,0,h),(a,c,h,D)] if (c-a)<.42 or R.random()<.5 else [(a,(a+c)/2,0,D),((a+c)/2,c,0,D)]
    R.shuffle(S)
    for p in L:
        for t in S:
            e=place(p,R,t[0],t[1],t[2],t[3],z+R.choice([0,0,.04,.10,.18]),1.0)
            if e:out.append(e);S.remove(t);break
        else:return None
    return out
def tall(b,R):
    """긴 막대 청소기 벽: 막대는 바닥 받침이나 고리에 세로로, 나머지는 위 선반과 옆 칸"""
    P=b['상품']+b['연출'];T=[p for p in P if p['크기'][2]>.9];S=[p for p in P if p['크기'][2]<=.9];R.shuffle(T);R.shuffle(S);W_=b['길이'];need=[p['크기'][0]*1.06+.02 for p in T];side=W_-sum(need);out=[];x=R.choice([0,side]) if side>.25 else 0;Z=[]
    for p,n in zip(T,need):
        n+=0 if side>.25 else side/len(T);lo=R.choice([.08,.12,.20,.28]);e=place(p,R,x,x+n,0,b['깊이']-.04,lo,1.35);
        if not e:return None
        e['받침']=R.choice(['벽 고리와 바닥 받침','낮은 세움대']);e['바닥']=r2(lo);e['위']=r2(lo+p['크기'][2]);e['받침크기'][2]=0;out.append(e);x+=n
    tx0=min(e['가로'][0] for e in out);top=max(e['위'] for e in out)+.06
    if side>.25:
        a,c=(0,side) if tx0>side-.05 else (W_-side,W_);z=b['상판']
        while z<b['천장']-.30:h=R.uniform(.34,.62);Z.append((a,c,z,min(h,b['천장']-z)));z+=h
        Z.append(((0 if a else side),(W_-side if a else W_),top,b['천장']-top))
    else:m=R.uniform(.38,.62)*W_;Z=[(0,m,top,b['천장']-top),(m,W_,top,b['천장']-top)]
    R.shuffle(Z);b['_칸']=[(t[2],t[2]+t[3],t[0],t[1],0) for t in Z]+[(.02,top-.02,min(e['가로'][0] for e in out),max(e['가로'][1] for e in out),0)]
    for p in S:
        for t in Z:
            e=place(p,R,t[0]+.01,t[1]-.01,0,b['깊이']-.04,t[2],t[3]-.03)
            if e:out.append(e);Z.remove(t);break
        else:return None
    b['_빈']=[{'가로':[r2(t[0]),r2(t[1])],'바닥':r2(t[2]),'위':r2(t[2]+t[3])} for t in Z];out.sort(key=lambda e:(-e['바닥'],e['가로'][0]));return out
G.EXTRA.update({'두줄':rows,'창':window,'긴벽':tall})
def frame(b,kind,lo=None):
    """틀잡기: 가구 갈래마다 놓는 높이와 가장 적은 개수"""
    w,d,h=b['길이'],b['깊이'],b['높이'];b['위쪽']=False;b['틀'],b['보기']={'앞':('앞','앞'),'위':('위','위'),'단':('위','위'),'양면':('앞','앞'),'몸통':('몸통','앞'),'창':('창','위'),'두줄':('두줄','위'),'긴벽':('긴벽','앞')}[kind];b['_갈래']=kind
    if kind in('앞','긴벽'):b['상판'],b['천장'],b['최소'],b['꽉']=.15,h-.08,int(11*w/1.2),1
    elif kind=='양면':b['상판'],b['천장'],b['위쪽'],b['위칸'],b['최소']=.10,h-.03,True,.40,int(9*w/1.2)
    elif kind=='단':b['단차']=lo or .25;b['상판'],b['단나눔'],b['천장'],b['최소']=r2(h-b['단차']),True,h+.60,int(11*min(1.4,w*d))
    elif kind=='몸통':b['상판'],b['천장'],b['최소'],b['_문']=0,h,0,[]
    else:b['상판'],b['천장'],b['최소']=h,h+(1.3 if kind in('창','두줄') else .85),(0 if kind=='창' else int(9*min(1.5,w*d)))
def dense(b,full=1.0):
    """아트박스처럼 꽉 찬 느낌: 상품 크기를 보고 선반 줄 수·칸 수·가장 적은 개수·덮는 넓이를 정함. 완전히 빈 칸은 많아야 하나"""
    P=b['상품'];w,d=b['길이'],b['깊이'];av=float(np.mean([p['크기'][0]*p['크기'][2] for p in P]));ft=float(np.mean([p['크기'][0]*p['크기'][1] for p in P]))
    if b['틀']=='앞':
        H=b['천장']-b['상판'];mh=float(np.median([p['크기'][2] for p in P]));b['꽉']=1;n=int(min(7,max(2,H/max(.26,mh+.17))));b['줄수']=[max(2,n-1),n,n] if H>1.2 else [1,2,2];b['칸많이']=14
        b['덮기앞']=min(.42,max(.16,.10+av*9))*full;b['최소']=int(min(46,w*H*.36/max(.006,av))*full)
    elif b['틀']=='위':b['칸더'],b['칸넓이'],b['자리수']=9,max(.055,min(.13,ft*1.9)),3;b['덮기']=min(.50,.26+ft*3)*full;b['최소']=int(min(34,w*d*.5/max(.012,ft))*full)
def props(L,PR):
    a,z=PR;pairs=[(x,y) for x in a for y in z];random.Random('연출'+L[0]['매장']).shuffle(pairs)
    for b in L:
        b['연출']=[]
        if b['_갈래'] in('몸통','창','두줄'):continue
        x,y=pairs.pop();b['연출']=[dict(번호=b['번호']+'-연1',꼴='연출',무리='연',도면품목=False,이름=f'{x}·{y}',색=[],모양='곁 연출',크기=[.13,.10,.14])]
FN={'위':G.plane,'앞':G.shelf}
def ready(b):
    """놓을 수 있는지 미리 보고, 안 되면 줄 수·칸 수를 조금씩 느슨하게"""
    if b['틀'] not in FN:return
    R=random.Random('미리'+b['번호']);ok=lambda n:sum(bool(FN[b['틀']](b,R)) for _ in range(n))
    if ok(2500)>=3:pass
    else:
        for ch in({'칸많이':16,'줄수':[3,4,5]} if b['틀']=='앞' else {'칸더':4},{'줄수':[2,3,3,4],'꽉':0} if b['틀']=='앞' else {'칸더':1,'칸넓이':.13},{'줄수':[2,3],'꽉':0,'최소':0}):
            b.update(ch)
            if ok(2500)>=3:break
        print('느슨하게',b['번호'],ch)
    b.pop('_빈',None);b.pop('_칸',None)
CT={1:'하나',2:'둘',3:'셋',4:'넷',5:'다섯',6:'여섯',7:'일곱',8:'여덟',9:'아홉',10:'열'}
def fill(b):
    """fill1을 여러 번 해 보고 60%를 처음 넘은 것(없으면 가장 많이 찬 것)을 씀"""
    best=None;src=json.dumps(b['진열'],ensure_ascii=False)
    for n in range(60):
        b['진열']=json.loads(src);b.pop('윗면채움',None);fill1(b,n)
        if '윗면채움' not in b:return
        if not best or b['윗면채움']>best[0]:best=(b['윗면채움'],b['진열'])
        if best[0]>=62:break
    b['윗면채움'],b['진열']=best
def blanks(b,keep):
    """완전히 빈 칸은 매대마다 많아야 하나: 넘는 칸에 상품 한 무리를 더함"""
    L=b.get('일부러비운칸',[]);R=random.Random('빈칸'+b['번호'])
    for u in L[:]:
        if len(L)<=keep:break
        P=b['상품'][:];R.shuffle(P)
        for p in P+b['연출']:
            e=place(p,R,u['가로'][0]+.01,u['가로'][1]-.01,0,min(.36,b['깊이']-.04),u['바닥'],u['위']-u['바닥']-.03)
            if e:b['진열'].append(e);L.remove(u);break
    b['진열'].sort(key=lambda e:(-e['바닥'],e['가로'][0]))
def fill1(b,n,goal=.64):
    """위에서 보이는 윗면(평대·두 단 섬·양면 진열장 위)을 60% 넘게 채움: 놓은 무리를 옆·앞뒤로 늘리고, 남은 빈자리에 작은 무리를 더함"""
    R=random.Random('채움'+b['번호']+str(n));W_,D=b['길이'],b['깊이'];P={p['번호']:p for p in b['상품']};k=b['_갈래'];S=[]
    if k in('위','두줄'):S=[(0,D,b['상판'],b['진열'],None)]
    elif k=='단':S=[(0,D/2,b['상판'],[e for e in b['진열'] if e.get('단')=='아랫단'],'아랫단'),(D/2,D,b['상판']+b['단차'],[e for e in b['진열'] if e.get('단')=='윗단'],'윗단')]
    elif k=='양면':S=[(0,D,b['높이'],[e for e in b['진열'] if e.get('면')=='위'],'위')]
    area=got=0
    for y0,y1,z,L,tag in S:
        L=list(L);A=W_*(y1-y0);box=lambda e:(e['가로'][0],e['가로'][1],e['안쪽'][0],e['안쪽'][1]);cov=lambda:sum((q[1]-q[0])*(q[3]-q[2]) for q in map(box,L))/A
        free=lambda q,me=None:q[0]>=-1e-6 and q[1]<=W_+1e-6 and q[2]>=y0-1e-6 and q[3]<=y1+1e-6 and all(e is me or q[1]<=c[0]+.004 or c[1]<=q[0]+.004 or q[3]<=c[2]+.004 or c[3]<=q[2]+.004 for e in L for c in [box(e)])
        if n:                                            # 놓은 무리를 한쪽으로 바짝 붙여 큰 빈자리를 만듦
            sx,sy=R.choice([-1,1]),R.choice([-1,1])
            for e in sorted(L,key=lambda e:(sx*-e['가로'][0],sy*-e['안쪽'][0])):
                for ax,s in(('안쪽',sy),('가로',sx)):
                    for _ in range(90):
                        o=e[ax];e[ax]=[r2(o[0]+s*.01),r2(o[1]+s*.01)]
                        if not free(box(e),e):e[ax]=o;break
        def grow(e):
            p=P.get(e['것'])
            if not p or e['개수']>=12 or e['받침']=='봉':return False
            a,c=[v*1.06 for v in (e.get('_발') or p['크기'][:2])];o=box(e);T=[(o[0],o[1]+a,o[2],o[3],1),(o[0]-a,o[1],o[2],o[3],1),(o[0],o[1],o[2],o[3]+c,0),(o[0],o[1],o[2]-c,o[3],0)];R.shuffle(T)
            for q in T:
                if (e['한줄'] if q[4] else e['줄'])>=5 or not free(q[:4],e):continue
                e['가로'],e['안쪽']=[r2(q[0]),r2(q[1])],[r2(q[2]),r2(q[3])];e['한줄']+=q[4];e['줄']+=1-q[4];e['개수']=e['한줄']*e['줄']*e['층'];e['_늘림']=1;e['받침크기'][0]=r2(q[1]-q[0]);e['받침크기'][1]=r2(q[3]-q[2]);return True
            return False
        for turn in range(60):
            if cov()>=goal:break
            M=L[:];R.shuffle(M);M.sort(key=lambda e:e['개수'])
            if any(grow(e) for e in M[:]):continue
            ok=False
            for _ in range(700):
                p=R.choice(b['상품']);a,c,h=p['크기'];flat=None
                if p['무리'] in('봉옷','옷'):a,c,h,flat=min(.24,c+.02),.18,.06,'개켜서 놓기'            # 걸이 물건은 윗면에 세우지 않고 개키거나 눕힘
                elif p['무리']=='걸이':a,c,h,flat=a,h,c,'눕혀 놓기'
                if h>.45 or sum(e['것']==p['번호'] for e in b['진열'])>=(7 if a*c>.004 else 14):continue
                a,c=a*1.02+.005,c*1.02+.005
                if a>W_ or c>y1-y0:continue
                x=R.uniform(0,W_-a);y=R.uniform(y0,y1-c)
                if free((x,x+a,y,y+c)):
                    e={'것':p['번호'],'방식':flat or '빈자리에 하나','_발':[a,c],'_평':flat,'받침':'바닥에 바로','받침크기':[r2(a),r2(c),0],'가로':[r2(x),r2(x+a)],'안쪽':[r2(y),r2(y+c)],'바닥':r2(z),'위':r2(z+h),'한줄':1,'줄':1,'층':1,'개수':1,'돌림':R.choice([-8,-4,0,4,8])}
                    if tag in('아랫단','윗단'):e['단']=tag
                    if tag=='위':e['면']='위'
                    L.append(e);b['진열'].append(e);ok=True;break
            if not ok:break
        area+=A;got+=cov()*A
    for e in b['진열']:
        e.pop('_발',0);fl_=e.pop('_평',0)
        if e.pop('_늘림',0):
            n=e['한줄'];m=e['줄'];e['방식']=(f"{CT[n]}씩 {CT[m]} 줄".replace('하나 줄','한 줄').replace('둘 줄','두 줄').replace('셋 줄','세 줄').replace('넷 줄','네 줄').replace('다섯 줄','다섯 줄') if m>1 and n>1 else f"앞뒤로 {CT[m]}" if m>1 else f"옆으로 {CT[n]}")+(f", {e['층']}겹" if e['층']>1 else '')+(' '+fl_ if fl_ else ' 붙여 놓기');e['돌림']=max(-6,min(6,e['돌림'])) if abs(e['돌림'])<90 else e['돌림']
    if S:b['진열'].sort(key=lambda e:(0 if e.get('면')=='위' else 1 if e.get('면')=='앞' else 2,-e['안쪽'][0] if k!='양면' else -e['바닥'],e['가로'][0]));b['윗면채움']=round(got/area*100)
def build(H,fl,B,SHEET,TITLE,NOTES,CH,plan,stores,prefix,head,room='넉넉하게 여백을 둠.'):
    BACK=[]
    for b in B:
        if b['_갈래']=='양면':
            D=b['깊이'];b['깊이']=r2(D/2);f=json.loads(json.dumps(b));f['번호']+='뒤';f['위쪽']=False;f['_원']=b;BACK.append(f);b['_온깊이']=D
    for b in B+BACK:ready(b)
    G.layout(B+BACK,fl+'매대');G.colors(B,fl+'색');SH={};CV={}
    for b in B:blanks(b,1)
    for f in BACK:blanks(f,max(0,1-len(f['_원'].get('일부러비운칸',[]))))
    NW={1:'하나',2:'둘',3:'셋',4:'넷',5:'다섯',6:'여섯',7:'일곱',8:'여덟',9:'아홉',10:'열'}
    for b in B+BACK:
        if '_칸들' in b:b['문칸'],b['문상태']=next(q[1:] for q in b.pop('_칸들') if q[0] is b['진열'])
        P={p['번호']:p['무리'] for p in b['상품']+b['연출']}
        for e in b['진열']:                                 # 방식 이름 속 개수를 실제 개수로
            v=next((v for v in W.get(P[e['것']],[]) if v[0]==e['방식']),None);q=re.search('다섯|여섯|일곱|여덟|셋|넷',e['방식'])
            if v and q and v[1]*v[2]*v[3]>e['개수']:e['방식']=e['방식'].replace(q[0],NW[e['개수']],1)
        if b['_갈래']=='몸통':
            b['문상태']=next(s for o,s in reversed(b.pop('_문')) if o is b['진열'])
        if '칸' in b:SH[b['번호']]=b.pop('칸')
        CV[b['번호']]=sum((e['가로'][1]-e['가로'][0])*((e['안쪽'][1]-e['안쪽'][0]) if b['보기']=='위' else e['위']-e['바닥']) for e in b['진열'])/(b['길이']*(b['깊이'] if b['보기']=='위' else max(.3,b['천장']-b['상판'])))
        for e in b['진열']:
            if b['보기']=='위':
                z=b['상판']+(b.get('단차',0) if e.get('단')=='윗단' else 0);e['받침크기'][2]=r2(e['바닥']-z)
                if e['받침크기'][2]>.005 and e['받침']=='바닥에 바로':e['받침']='네모 단'
        if b.get('단나눔'):b['단']={'아랫단':dict(높이=b['상판'],안쪽=[0,r2(b['깊이']/2)]),'윗단':dict(높이=r2(b['상판']+b['단차']),안쪽=[r2(b['깊이']/2),b['깊이']])}
        if b['_갈래']=='몸통':
            p=b['상품'][0];b['진열'].append({'것':p['번호'],'방식':', '.join(b['문상태']),'받침':'바닥에 바로','받침크기':[p['크기'][0],p['크기'][1],0],'가로':[0,p['크기'][0]],'안쪽':[0,p['크기'][1]],'바닥':0,'위':p['크기'][2],'한줄':1,'줄':1,'층':1,'개수':1,'돌림':0,'면':'몸통'})
    for f in BACK:
        b=f['_원'];D=b.pop('_온깊이');b['깊이']=D;Wd=b['길이'];mir=lambda t:[r2(Wd-t[1]),r2(Wd-t[0])]
        for e in b['진열']:e['면']='앞' if e['바닥']<b['높이'] else '위'
        for e in f['진열']:y=e['안쪽'];b['진열'].append(dict(e,가로=mir(e['가로']),안쪽=[r2(D-y[1]),r2(D-y[0])],돌림=e['돌림']+180,면='뒤'))
        for t in SH[b['번호']]:t['면']='앞' if t['바닥']<b['높이'] else '위'
        SH[b['번호']]+=[dict(바닥=t['바닥'],위=t['위'],가로=mir(t['가로']),면='뒤') for t in SH.pop(f['번호'])]
        b['뒤비운칸']=[dict(t,가로=mir(t['가로'])) for t in f.get('일부러비운칸',[])]
        for k in('가장닮음','자리만닮음'):b[k]=max(b[k],f[k])
        CV[b['번호']]=(CV[b['번호']]+CV[f['번호']])/2
    for b in B:fill(b)
    for b in B:                                              # 늘린 뒤 닮음 다시 셈
        if '윗면채움' in b and b['_갈래']!='양면':b['가장닮음'],b['자리만닮음']=0,0
    G_=[b for b in B if '윗면채움' in b and b['_갈래']!='양면'];RA=[G.ras(b,b['진열']) for b in G_]
    for i,b in enumerate(G_):
        for j in range(i):
            if G_[j]['매장']==b['매장']:
                for q,k in((0,'가장닮음'),(1,'자리만닮음')):
                    v=round(float(G.sm(RA[i][q],RA[j][q])),2);b[k]=max(b[k],v)
    for b in B:
        for e in b['진열']:
            for a_,z_ in(('투명 물결 단','흰 물결 돌 단'),('투명 원통 단','둥근 크림 가죽 단'),('투명 두 단','흰 돌 두 단'),('투명 단','크림 가죽 단'),('흰 아크릴 단','흰 돌 단'),('투명','흰 돌')):e['받침']=e['받침'].replace(a_,z_)
    kinds={b['번호']:b.pop('_갈래') for b in B}
    for b in B:
        for k in('줄수','칸많이','칸더','칸넓이','자리수','덮기','덮기앞'):b.pop(k,None)
    err=G.finish(B,H,fl,{},SHEET,TITLE,NOTES,CH,plan,stores,prefix)
    rp=[t for t in repeats([(b['매장'],p['이름'],p['도면품목']) for b in B for p in b['상품']])[0] if not t[3]]
    if rp:err+=rp;print('되풀이 고칠 것',len(rp),*[t[:3] for t in rp],sep='\n ')
    j=json.load(open(H+'/매대표.json'));t=open(H+'/매대표.md').read()
    for b in j['매대']:
        v=max(0,round((1-CV[b['번호']])*100));b['빈틈']=v;t=re.sub(rf"(### {b['번호']} .*빈틈 )\d+%",lambda m:m[1]+f'{v}%',t);i=t.index(f"### {b['번호']} ");e=min(x for x in(t.find('\n### ',i+5),t.find('\n## ',i+5),len(t)) if x>0);q=t[i:e].split('\n');add=[]
        if any('면' in g for g in b['진열']):
            for n,g in zip([n for n,l in enumerate(q) if re.match(r'- \d+\.\d\d~',l)],b['진열']):q[n]=q[n].replace('- ',f"- [{g['면']}] ",1)
        if '윗면채움' in b:add.append(f"- 윗면 채움: {b['윗면채움']}%")
        if '단' in b:add.append('- 단: '+', '.join(f"{k} 윗면 {v['높이']:.2f} m, 안쪽 {v['안쪽'][0]:.2f}~{v['안쪽'][1]:.2f}" for k,v in b['단'].items()))
        if '문칸' in b and b['종류']=='가구':add.append('- 놓는 자리: '+', '.join(f"{c['이름']} 높이 {c['바닥']:.2f}, 가로 {c['가로'][0]:.2f}~{c['가로'][1]:.2f}, 안쪽 {c['안쪽'][0]:.2f}~{c['안쪽'][1]:.2f}" for c in b['문칸'])+' · '+', '.join(b['문상태']))
        elif '문칸' in b:add.append('- 문 칸: '+', '.join(f"{c['이름']}({c['여닫이']}) 높이 {c['바닥']:.2f}~{c['위']:.2f}, 가로 {c['가로'][0]:.2f}~{c['가로'][1]:.2f}" for c in b['문칸']))
        if b.get('뒤비운칸'):add.append('- 뒤쪽 일부러 비운 칸: '+', '.join(f"{u['바닥']:.2f}~{u['위']:.2f} 높이의 {u['가로'][0]:.2f}~{u['가로'][1]:.2f}" for u in b['뒤비운칸']))
        q=[l for l in q if l.strip()]+add+[''];t=t[:i]+'\n'.join(q)+t[e:]
    t=re.sub('명품답게 여백을 둠.',room,t).replace("`매대표_만들기.py`가 도면 품목 + `자료_*.txt`로 만듦. 고칠 때는 자료를 고치고 다시 돌림.",head+f' 그다음 `../../상품진열/매대그림_잇기.py {fl}`를 꼭 돌림.')
    json.dump(j,open(H+'/매대표.json','w'),ensure_ascii=False,indent=1);open(H+'/매대표.md','w').write(t)
    json.dump({'설명':json.load(open(IN+'/5F/매대표/선반.json'))['설명']+' 양쪽에서 보는 섬은 면(앞·뒤·위)을 함께 적고 가로는 모두 앞면 손님 자.','칸':SH},open(H+'/선반.json','w'),ensure_ascii=False,indent=1)
    return err
