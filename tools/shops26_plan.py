# 매장마다 줄·상품 모음 (shops26_make.py 가 읽음). 휨 = RM 하나(가운데 줄 반지름 m, 0 = 벽과 같은 곡선)
RM=float(os.environ.get('RM','15'));N=lambda j,b:0
def curved(F,zone,name,e,take,ds,rows,mid=(30.97,195.6),talk=None,axis=None,end=None,win=None,windeg=(187.2,194.7,202.2),grid=None,W=None,O=(40.,24.),pre=None,bench=None,swap={},P=None,at=None,line=False,far=()):
    if at:O=(at[0]+31*math.cos(at[2]*D2),at[1]+31*math.sin(at[2]*D2));mid=(31.,(at[2]+180)%360)
    """휜 방. ds = 줄 깊이(바깥→안), rows = 줄마다 (종류,높이,모음), axis = 입구~계산대 축 원형, end = 줄 끝 원형, win = 쇼윈도 단 상품"""
    def build(RM,SH,HALF,TM,NB,AIS):
        s=Shop(F,zone,name,take=take,east=e,O=O)
        if pre:pre(s)
        if line:s.line=11.7
        if RM:s.round_(ds,2000. if line else RM,mid[0],TM,HALF,NB,AIS,shift=SH)
        else:
            s.A=AIS;s.ds=ds;r=mid[0]+SH+sum(ds)/2+(len(ds)-1)*AIS/2;s.r=[]
            for d in ds:s.r.append(r-d/2);r-=d+AIS
            w=HALF/mid[0]/D2;s.g=1.2/mid[0]/D2;s.t0=TM-w;s.nb=NB;s.b=(2*w-(NB-1)*s.g)/NB
        L=s.b*D2*s.r[len(ds)//2]
        if not (1.4 if at else 2.2)<=L<=4.2:return None
        if axis:   # 축 위에서 들어가는 첫 자리
            for q in(axis[0],2.7,2.8,3.0,3.3,3.6):
                n=len(s.note)
                if s.axis_disc(q,axis[1],axis[2],axis[3],src=axis[4],face=DOORFACE(s) if axis[3]=='podium' else None):break
                s.note=s.note[:n]
            else:s.note.append('축 원형 자리 없음')
        if win:s.win(*(W or (WE if e else WW)),[],win[2] if len(win)>2 else 2.4,.5 if e else .6,win[0],win[1],at=list(windeg),bend=s.b,off=.2 if e else .3)
        hold={}
        if bench and L<3.28:return None
        if talk:
            j,sets=talk;hold[(j,0)]=lambda j,b:s.talk(sets,j,b)
        if bench:
            for q in range(0,len(bench[1]),2):hold[(bench[0],q//2)]=lambda j,b,q=q:s.bench(j,b,bench[1][q:q+2])
            if len(bench)>2:hold.update({(bench[0],b):N for b in range(-1,9) if (bench[0],b) not in hold})
        s.rows(rows,hold=hold,swap=swap)
        if far and s.ends('podium',1.2,.3,lim=len(far),each=[[i] for i in far],face=DOORFACE(s) if s.doors else 0)<len(far):s.note.append('마네킹 단 자리 모자람')
        if end:s.ends(end[0],end[1],end[2],few=end[3],lim=end[4] if len(end)>4 else 9)
        return s
    g=dict(SH=(0,.15,.3,.45),HALF=(5.4,5.8,6.2,6.6,7.0,7.6),TM=(193.5,194.5,195.6,196.6),NB=(3,4),AIS=(1.05,1.1));g.update(grid or {})
    return search(F+name,build,RM,g,P or {})
def DOORFACE(s):
    d=s.doors[0];return round(math.atan2(-d['n'][0],d['n'][1])%(2*math.pi),4)   # 마네킹은 문을 봄
@shop('2F','LIORAND')
def _(n):
    P={'보석':[*I_(409,427),464,465,467,468,469,471]}
    return curved('2F','주얼리 1','LIORAND',False,[*I_(200,205),*I_(405,427),*I_(464,472)],[1.2]*3,[('case2',.95,'보석')]*3,talk=(2,[(200,201,202),(203,204,205)]),
        axis=(2.63,1.2,1.1,'discGlass',[466,470]),end=('discGlass',1.2,1.1,'보석'),win=(.4,[[405],[406,407],[472,408]]),P=P).fill(P,n)
def sort_(F,zone,skip=(),mv={}):
    """방 안 섬 집기를 이름으로 나눔 → dict(유리장,행거,큰평대,평대,마네킹,단,상담,벤치)"""
    M=MAP[F]['items'];o={k:[] for k in('유리장','행거','큰평대','평대','마네킹','단','상담','벤치','낮은평대')}
    for i,q in M.items():
        if q.get('zone')!=zone or 'w' not in q or q.get('staff') or not i.isdigit() or int(i) in skip:continue
        L,k,i=q['label'],q['kind'],int(i)
        if k=='win':
            if '모서리' not in L:o['단'].append(i)
        elif k=='stage':o['마네킹'].append(i)
        elif k=='isle':
            c=clusters(F,i);dep=max(x['b'][4] for x in c)-min(x['b'][1] for x in c) if c else q['d']
            if '행거' in L:o['행거'].append(i)
            elif '진열장' in L and dep<=.55:o['유리장'].append(i)
            elif '신발평대' in L or q['h']<.6:o['낮은평대'].append(i)
            elif dep>.93:o['큰평대'].append(i)
            else:o['평대'].append(i)
        elif k=='table':o['상담'].append([i])
        elif k=='sofa' and '피팅' not in L:o['벤치'].append(i)
        elif k=='chair' and '상담' in L and o['상담']:o['상담'][-1].append(i)
    for k,ids in mv.items():
        for a in o:
            if a!='상담':o[a]=[i for i in o[a] if i not in ids]
        o[k]+=ids
    return o
def wins(P,F,n=3):
    """마네킹 단·쇼윈도 단을 유리 앞 세 자리에(모자라면 본뜸)"""
    L=P['마네킹']+P['단'];w=[[] for _ in range(n)];z=[0]*n
    wd=lambda i:(lambda c:max(q['b'][3] for q in c)-min(q['b'][0] for q in c) if c else MAP[F]['items'][str(i)]['w'])(clusters(F,i))
    for i in sorted(L,key=lambda i:-wd(i)):k=z.index(min(z));w[k].append(i);z[k]+=wd(i)+.05
    P['_w']=max(z)
    for k in range(n):
        if not w[k] and L:   # 모자라면 평대 상품 한 벌을 유리 앞에
            q=next((P[a] for a in('평대','낮은평대','큰평대') if len(P[a])>3),None);w[k]=[q.pop(min(range(len(q)),key=lambda n:MAP[F]['items'][str(q[n])]['w']*MAP[F]['items'][str(q[n])]['d']))] if q else [-L[k%len(L)]]
    return w
def big(F,zone,name,e,ds,rows,axis,end,talk=None,hold=0,ax=2.63,wh=.3,**o):
    """2~6층 큰 휜 방. axis = 축 원형에 얹을 상품"""
    P=sort_(F,zone,o.pop('skip',()),o.pop('mv',{}));axi=axis[1] if callable(axis[1]) is False else axis[1](P)
    for k in P:
        if k!='상담':P[k]=[i for i in P[k] if i not in axi]
    if o.get('windeg',1) is None:   # 유리 앞에 이미 있는 단은 그대로, 가운데 떠 있던 마네킹 단은 줄 끝 원형으로
        o.pop('windeg');M=MAP[F]['items'];r=max((r for r in MAP[F]['rooms'] if r['n']==zone),key=lambda r:r['a'] or 0);ex=Polygon(r['r'][0]).exterior
        far=[i for i in P['마네킹']+P['단'] if ex.distance(Point(M[str(i)]['x'],M[str(i)]['y']))>1.1];P['마네킹']=[];P['단']=[];o['far']=far
    take=list(o.get('far',()))+[i for k,v in P.items() if k not in('상담','벤치') for i in v]+axi+[i for t in P['상담'] if talk is not None and t in talk[1] for i in t]+[i for b in (o.get('bench') or (0,[]))[1] for i in b]
    use={p for _,_,p in list(rows)+list(o.get('swap',{}).values())}|({end[3]} if end else set())
    for a,b in(('큰평대','평대'),('낮은평대','평대'),('유리장','평대'),('평대','큰평대'),('평대','낮은평대'),('행거','평대')):   # 줄이 없는 종류는 이웃 종류에 섞음
        if a not in use and b in use:P[b]=P[b]+P[a];P[a]=[]
    k={'discGlass':(1.2,1.1),'disc2':(1.2,.9),'podium':(1.2,.3)}[axis[0]];k=(o.pop('aw',k[0]),k[1])
    return curved(F,zone,name,e,take,ds,rows,talk=talk,axis=(ax,*k,axis[0],axi),end=end,win=(wh,wins(P,F,len(o.get('windeg',(0,0,0)))),2.4 if P.get('_w',0)<2.35 else 2.9) if P['마네킹']+P['단'] else None,P={p:P[p] for p in use},**o),{p:P[p] for p in use}
G4=dict(NB=(3,4),AIS=(.98,1.05,1.1),SH=(-.15,0,.15,.3,.45,.6))
def reg(F,name,fn):SHOPS.append((F,name,fn))
def R_(F,zone,name,e,*a,**k):
    def f(n):
        s,P=big(F,zone,name,e,*a,**k)
        if '축 원형 자리 없음' in s.note:   # 축에 못 놓으면 그 상품은 평대로
            q=next((p for p in P if '평대' in p),next(iter(P)));P[q]=P[q]+a[2][1];s.note.remove('축 원형 자리 없음')
        return s.fill(P,n)
    reg(F,name,f)
EG=dict(SH=(-.9,-.75,-.6,-.45,-.3),AIS=(1.0,1.05,1.1))   # 동쪽 방은 바깥벽 설비 칸 때문에 안쪽으로
R_('2F','주얼리 2','VEXHOLM',True,[1.1]*3,[('case2',.95,'유리장')]*3,('discGlass',[442,443]),('discGlass',1.2,1.1,'유리장'),swap={(2,1):('fan',.9,'평대'),(2,0):('fan',.9,'평대')},talk=(0,[[176,177,178]]),grid=EG,wh=.4)
R_('3F','여성 컨템포러리 3','LISSANDE',False,[.6,.6,.9,.9],[('rail',1.45,'행거')]*2+[('fan',.75,'평대')]*2,('podium',[366]),mv={'단':[432,431]},end=('discRail',1.25,1.45,'행거'),swap={(2,2):('rail',1.45,'행거')},grid=G4,wh=.15)
R_('3F','슈즈 2','SOLEVANT',True,[.8,1.0,.8],[('fan',.45,'낮은평대')]*3,('disc2',[330]),('disc2',1.2,.6,'낮은평대'),mv={'낮은평대':[329,331]},bench=(1,[I_(123+4*k,126+4*k) for k in(4,0,1,2,3,6)],1),grid=dict(EG,NB=(3,),AIS=(1.15,1.2,1.25),HALF=(6.4,6.7,7.0,7.3)),wh=.3)
R_('4F','영패션 1','유니클로',False,[1.2,1.2,.9],[('fan',.75,'큰평대')]*2+[('fan',.75,'평대')],('disc2',[439]),('disc2',1.2,.9,'평대'),mv={'단':[438]},grid=G4,wh=.3)
R_('5F','골프 1','FAIRLOFT',False,[1.2,.9,.6],[('fan',.75,'큰평대'),('fan',.75,'평대'),('rail',1.45,'행거')],('disc2',[448]),('discRail',1.2,1.4,'행거'),grid=G4,wh=.15)
R_('5F','스포츠 2','노스페이스',True,[.6,1.2,.9],[('rail',1.45,'행거'),('fan',.8,'큰평대'),('fan',.8,'평대')],('disc2',[423]),('disc2',1.2,.9,'평대'),grid=EG,wh=.15)
R_('6F','아동 신발','깡총발',True,[.9,.9,.9],[('fan',.8,'평대'),('fan',.8,'평대'),('fan',.5,'낮은평대')],('disc2',[245]),('disc2',1.2,.6,'낮은평대'),bench=(1,[[207,208],[209,210]]),grid=EG,wh=.15,windeg=(195.7,202.2),skip=(143,),far=[143])

def SQ(M,deg,**k):
    """네모 방: 가운데 M, 앞(손님 쪽) deg. 줄은 곧고 매대는 같은 휨"""
    t=(deg+180)%360;return dict(at=(*M,deg),line=True,grid=dict(dict(SH=(-.6,-.3,0,.3,.6),TM=(t-2,t-1,t,t+1,t+2),HALF=(1.5,2.,2.5,3.,3.6,4.2,5.),NB=(1,2,3),AIS=(.97,1.05,1.15)),**k))
def ARC(M,deg,**k):
    t=(deg+180)%360;return dict(at=(*M,deg),grid=dict(dict(SH=(-.6,-.3,0,.3,.6),TM=(t-2,t-1,t,t+1,t+2),HALF=(2.5,3.,3.6,4.2,5.,5.8),NB=(1,2,3),AIS=(.97,1.05,1.15)),**k))
READY=('1F','2F','3F','4F','5F','6F','8F','9F','10F')   # 화면까지 이은 층. 나머지 층은 이름을 주어 숫자만 볼 때 돎
def A_(F,zone,name,Rm=0,mv={},skip=(),merge={},disc=(),stand=(),**k):
    """작은 방·네모 방: 벽·유리 앞 단과 상담·벤치는 그대로, 섬은 모두 휜 매대 줄로, 가운데 떠 있던 마네킹 단은 원형 단으로"""
    if F not in READY and name not in sys.argv and F not in sys.argv:return
    def f(n):
        P=sort_(F,zone,skip,mv);M=MAP[F]['items'];r=max((r for r in MAP[F]['rooms'] if r['n']==zone),key=lambda r:r['a'] or 0);ex=Polygon(r['r'][0]).exterior
        far=[i for i in P['마네킹']+P['단'] if i in stand or ex.distance(Point(M[str(i)]['x'],M[str(i)]['y']))>1.1];G={a:list(P[a]) for a in('유리장','행거','큰평대','평대','낮은평대') if P[a]}
        for a,b in merge.items():
            if a in G:G.setdefault(b,[]).extend(G.pop(a))
        tw=lambda k:sum(sum(W_(c) for c in clusters(F,i)) if len(clusters(F,i))<4 else M[str(i)]['w'] for i in G[k])
        for a in [a for a in('큰평대','낮은평대','평대','유리장') if a in G]:   # 몇 개 안 되는 종류는 이웃 평대에 섞음
            o=[b for b in('평대','큰평대','낮은평대') if b in G and b!=a]
            if o and tw(a)<1.6:G[max(o,key=tw)]+=G.pop(a)
        h=G.pop('행거') if not disc and len(G.get('행거',()))==1 and len(G)>1 and len(clusters(F,G['행거'][0]))<=6 else list(disc)   # 행거 하나는 원형 행거로
        n0=n[0];C=[]
        for once in(False,True):   # 다 못 올리면 두 번째 벌 없이 한 번 더
            n[0]=n0;s=auto(F,zone,name,G,far=far,Rm=Rm,hang=h,**k).fill({a:list(v) for a,v in G.items()},n,once);C.append(s)
            if not s.left:break
        if C[-1].left and len(C[0].left)<=len(C[-1].left):n[0]=n0;s=auto(F,zone,name,G,far=far,Rm=Rm,hang=h,**k).fill(G,n)
        if disc:s.dense(list(disc),.5,.04,9)   # 원형에 올린 작은 소품은 같은 것을 더
        return s
    reg(F,name,f)
A_('2F','해외 명품 A(앵커)','MAUVERIN',degs=[90.])
A_('2F','해외 명품 E','BRENZAIRE',merge={'큰평대':'평대'})
A_('2F','해외 명품 E·서쪽 칸','BRENZAIRE서',Rm=15)
def SHOES(s,c=(57.2,-4.75),a=.55):
    """시착 의자 셋·거울 셋·발 재는 기계를 신발벽 앞 한 줄로(통째로 자리·방향만)"""
    e=(math.cos(a),math.sin(a));n=(-e[1],e[0])
    for i,u,v,b in((131,-.85,-.26,a),(132,-.85,.26,a+math.pi),(135,.85,-.26,a),(137,.42,.3,a),(136,1.3,.3,a),(134,-1.95,0,a+math.pi/2),(133,1.95,-.26,a-math.pi/2)):
        s.move([i],c[0]+e[0]*u+n[0]*v,c[1]+e[1]*u+n[1]*v,b-(s.items[str(i)].get('a') or 0))
A_('2F','해외 명품 F','OSTRÉVAL',merge={'큰평대':'평대'},pre=SHOES,stand=(339,340),lo=1.6)
A_('2F','해외 명품 G','AUVRENN')
A_('2F','해외 명품 D','VELRIQUE')
A_('3F','여성 컨템포러리(앵커)','CALIENNE')
A_('3F','여성 컨템포러리 4','DUNELLE',Rm=15)
A_('3F','여성 컨템포러리 4·서쪽 칸','DUNELLE서',Rm=15)
A_('3F','여성 컨템포러리 5','PIOLÉ',Rm=15)
A_('3F','여성 컨템포러리 6','NÉOLISSE',discs=0,lo=1.2)
A_('3F','핸드백 1','LETHOIR',want=1.8)
A_('3F','여성 컨템포러리 7','SACQUELLE')
A_('3F','여성 컨템포러리 2','OHRIN')
A_('4F','영패션 편집숍(앵커)','무신사')
A_('4F','란제리 1','MOLLÉA',Rm=15)
A_('4F','영패션 2','RIPPLO')
A_('4F','영패션 2·서쪽 칸','RIPPLO서',Rm=15)
A_('4F','영패션 3','올리브영',want=1.3,lo=1.95,skip=(403,),disc=(403,),dk=('disc2',.9))
A_('4F','캐주얼 3','WENFOLD',discs=0,lo=1.2,hi=1.5,skip=(414,),disc=(414,),dk=('disc2',.9))
A_('4F','데님','SELVORN')
A_('4F','캐주얼 4','PLAINWAVE')
A_('4F','캐주얼 2','리바이스')
A_('5F','남성 편집숍(앵커)','HARTGROVE',want=1.25)
A_('5F','골프 2','아디다스',Rm=15)
A_('5F','골프 2·서쪽 칸','GREENHALO')
A_('5F','스포츠 1','나이키',Rm=15)
A_('5F','아웃도어 2','TREKKORN',discs=0,lo=1.4,hi=1.9,skip=(427,),disc=(427,),dk=('disc2',.9))
A_('5F','남성 캐주얼 1','HEDMERE')
A_('5F','스포츠 3','뉴발란스')
A_('5F','남성 정장 2','BRISTMORE',want=1.3,lo=1.9)
A_('6F','완구 큰 매장(앵커)','뭉게토이')
A_('6F','키즈 체험','말랑',stand=(136,))
A_('6F','아동복 4','몽글자두',want=1.6,lo=1.9)
A_('6F','아동복 2','솜비숲')
A_('6F','아동복 5','Puffin',skip=(250,),disc=(250,),dk=('disc2',.9),want=1.2)
A_('6F','아동복 1','도토리옷장',want=1.35)
def C_(zone,name,degs,twin='',panel=None,**k):
    """1층 화장품: 섬(서랍장)은 곡면 양면 카운터 줄로. 벽장·상담 탁자·쇼윈도는 그대로. twin = 좌우로 맞보는 짝 매장(x 를 80-x 로 뒤집어 같은 배치). panel = 그림 칸막이 (번호,x,y): 그 자리에서 가장 가까운 매대 끝에 등뼈처럼 이어 세움"""
    def f(n):
        ids=[int(i) for i,q in MAP['1F']['items'].items() if q.get('zone')==zone and q['kind']=='island'];n0=n[0];a,b='1F%s@auto'%name,'1F%s@auto'%twin
        if twin and b in GC:
            g=dict(GC[b]);g.update(deg=180-g['deg'],mx=-g['mx'],s=-g['s'],swap=[[j,-c,q] for j,c,q in g['swap']])
            if GC.get(a)!=g:GC[a]=g;keep(a)
        for once in(False,True):
            n[0]=n0;s=auto('1F',zone,name,{'화장품':list(ids)},Rm=15,degs=degs,discs=0,gs=(1.15,1.2,1.25,1.3),**k).fill({'화장품':list(ids)},n,once)
            if not s.left:break
        i,X,Y=panel;q=s.items[str(i)];C=[]
        for f in s.fx:
            if f['k']=='cosm':
                for e in(1,-1):x,y,fi=frame(f['x'],f['y'],f['a'],f['d'],f['R'],e*(f['w']/2+(q['w']/2+.012)*(f['R']-f['d'])/(f['R']-f['d']/2)),0);C.append((math.hypot(x-X,y-Y),x,y,f['a']+fi))
        _,x,y,a=min(C);s.move([i],x,y,a);z=rectp(x,y,q['w'],q['d'],a);o=min((z.distance(p),j) for j,k_,p in s.kept() if k_['kind'] not in('ext','fire','exitsign','shopsign'));print('   칸막이',i,round(x,2),round(y,2),'이웃과',round(o[0],2),o[1])
        return s
    reg('1F',name,f)
C_('ONYVÈRE(화장품 2)','ONYVÈRE',[7.,10.,13.,16.],panel=(99,13.8,11.),lo=2.9,hi=4.2,want=1.02,seed=dict(deg=10.,rows=['화장품']*3,A=.97,g=1.2,L=3.4,s=-1.06,mx=-.85,my=-1.27,q=4.,fx=0,ln=1,free=0))
C_('FERNOLÉ(화장품 3)','FERNOLÉ',[161.],'ONYVÈRE',(166,66.2,11.))
C_('QUIVELLE(화장품 2-2)','QUIVELLE',[45.,50.,55.,60.,65.,135.,145.,155.],panel=(253,15.6,1.5),lo=2.4)
C_('TALVÉO(화장품 3-2)','TALVÉO',[115.],'QUIVELLE',(281,64.4,1.5))
def L_(F,zone,name,pools,Rm=0,**k):
    """8·9층: 상품은 매대 한 칸(진열장·평대 하나 몫)을 통째로 새 곡선 가구에. pools = 종류 → 번호들"""
    if F not in READY and name not in sys.argv and F not in sys.argv:return
    def f(n):
        n0=n[0]
        for once in(False,True):
            n[0]=n0;P={a:list(v) for a,v in pools.items()};s=auto(F,zone,name,P,Rm=Rm,discs=0,**k).fill({a:list(v) for a,v in P.items()},n,once)
            if not s.left:break
        return s
    reg(F,name,f)
L_('8F','그릇 1','그릇',{'양면장':[*I_(228,250),*I_(260,268)],'리빙평대':I_(211,227)},Rm=15,degs=[75.,80.,85.,90.,95.,100.],lo=1.9,hi=4.4,want=1.02,gs=(1.15,1.2,1.25,1.3))
def M_(F,zone,name,pools,parts,pre=None,**o):
    """좁은 방: 자리를 하나씩 적음. parts = (종류,x,y,앞쪽 각도,길이)"""
    if F not in READY and name not in sys.argv and F not in sys.argv:return
    def f(n):
        s=Shop(F,zone,name,take=[i for v in pools.values() for i in v]);s.r=[];s.A=0
        if pre:pre(s)
        for k,x,y,deg,L in parts:K=KIND[k];s.piece(K[0],x,y,deg,L,K[2],K[1],pool=k)
        return s.fill({a:list(v) for a,v in pools.items()},n)
    reg(F,name,f)
M_('8F','주방 2','주방',{'양면섬':[*I_(111,115),122],'체험대':[116]},[('양면섬',74.02,42.05,180,3.66),('양면섬',74.02,37.75,180,2.5),('양면섬',70.03,34.7,180,1.29),('체험대',71.32,38.05,270,2.54)])
L_('8F','인테리어 소품','소품',{'양면섬':[52],'리빙평대':[50,51]},degs=[0.,90.],lo=1.62,hi=1.7,want=1.6)
M_('9F','IT 2','LUMITREN',{'단섬':I_(126,130),'체험대':[131]},[('단섬',74.02,42.05,180,3.66),('단섬',74.02,37.75,180,2.5),('체험대',71.32,38.05,270,2.54)])
M_('9F','소형 가전','소형가전',{'리빙평대':I_(67,70)},[('리빙평대',68.07,52.7,180,1.64),('리빙평대',70.02,52.7,180,1.64),('리빙평대',70.02,56.82,180,2.52)])
M_('9F','대형 가전 2','대형가전2',{'단섬':[92,93]},[('단섬',6.38,38.3,0,2.5)])
M_('9F','대형 가전 1','대형가전1',{'단섬':[47],'높은섬':[48]},[('단섬',10.35,54.5,0,1.29),('높은섬',10.35,57.0,0,1.29)])
M_('9F','가전·IT 체험관(통합, 중정 다리 앞)','체험관',{'단섬':[186,188],'높은섬':[185,187]},[('단섬',18.35,22.85,270,2.5),('높은섬',19.28,18.85,180,2.5)])
M_('9F','IT 1','IT1',{'단섬':[236],'높은섬':[233,234,235]},[('단섬',61.35,22.85,270,1.29),('높은섬',60.75,19.18,0,3.66)])
M_('10F','서점','서점',{'열린섬':[19,20,23],'책평대':[17,18]},[('책평대',11.1,52.65,90,2.54),('열린섬',10.02,55.98,0,3.72)])
M_('10F','문구','문구',{'열린섬':[55,56,57,58,59,62,63,64],'책평대':[60,61]},[('열린섬',5.99,42.32,0,3.72),('열린섬',5.99,37.9,0,2.5),('열린섬',8.65,36.78,90,2.5),('열린섬',9.97,34.6,0,1.33),('책평대',9.1,38.56,90,2.54)])
M_('10F','반려동물 2','반려동물2',{'열린섬':[90,92,93,94,97,98],'단섬7':[91,99],'책평대':[95,96]},[('열린섬',74.01,42.32,180,3.72),('단섬7',74.01,37.9,180,2.5),('열린섬',71.35,36.78,90,2.5),('열린섬',70.03,34.6,180,1.33),('책평대',70.9,38.56,90,2.54)])
M_('10F','반려동물 1','반려동물1',{'책평대':[118,119,120]},[('책평대',70.05,52.8,180,2.54),('책평대',68.03,52.9,180,1.32)])
