# 매장마다 줄·칸·상품 모음 (shops26_make.py 가 읽음). 서쪽 큰 방 = 벽 앞면에서 유리 단까지 같은 통로, 동쪽 큰 방 = 바깥벽 설비 칸 때문에 바깥줄 끝을 33.2 로
N=lambda j,b:0
def west(F,zone,name,ds,take,**o):
    g=dict(t0=184.4,t1=207.0,nb=3);g.update(o);return Shop(F,zone,name,take=take).grid(ds,g.pop('t0'),g.pop('t1'),g.pop('nb'),**g)
def east(F,zone,name,ds,take,**o):
    g=dict(t0=184.4,t1=207.0,nb=3,edge=33.2,inner=26.75);g.update(o);return Shop(F,zone,name,take=take,east=True).grid(ds,g.pop('t0'),g.pop('t1'),g.pop('nb'),**g)
@shop('2F','LIORAND')
def _(n):
    v=os.environ.get('ANG','');T_=[*I_(200,205),*I_(405,427),*I_(464,472)];K=3
    if v=='가':s=west('2F','주얼리 1','LIORAND',[1.2]*3,T_,t1=float(os.environ.get('T1',207.4)),nb=2);K=2
    elif v=='나':s=Shop('2F','주얼리 1','LIORAND',take=T_).round_([1.2]*3,float(os.environ.get('RM',15)),30.97,195.6,float(os.environ.get('HALF',6.1)),3,float(os.environ.get('AIS',1.05)),shift=float(os.environ.get('SH',.3)))
    else:s=west('2F','주얼리 1','LIORAND',[1.2]*3,T_)
    s.rows([('case2',.95,'보석')]*3,hold={(2,0):lambda j,b:s.talk([(200,201,202),(203,204,205)],j,b),(2,K):N})
    s.axis_disc(float(os.environ.get('AX',2.6)),1.2,1.1,'discGlass',src=[466,470]);s.disc_at(2,K,1.2,1.1,'discGlass',src=[469,471])
    s.win(*WW,[0,1,2],2.4,.6,.4,[[405],[406,407],[472,408]],at=[187.2,194.7,202.2] if v=='나' else [187.6,196.2,204.8] if v else None,bend=s.b)
    return s.fill({'보석':[*I_(409,427),464,465,467,468]},n)
@shop('2F','VEXHOLM')
def _(n):
    s=east('2F','주얼리 2','VEXHOLM',[1.2]*3,[*I_(341,366),*I_(440,444),*I_(176,178),*I_(445,449)])
    s.rows([('case2',.95,'시계')]*3,hold={(2,3):N,(2,0):lambda j,b:s.talk([(176,177,178)],j,b)})
    s.axis_disc(2.6,1.2,1.1,'discGlass',src=[442,443]);s.disc_at(2,3,1.2,.9,'disc2',src=[365,444])
    s.win(*WE,[0,1,2],2.4,.6,.4,[[446,449],[447,448],[445,341]])
    return s.fill({'시계':[*I_(342,364),440,441,366]},n)
@shop('3F','LISSANDE')
def _(n):
    s=west('3F','여성 컨템포러리 3','LISSANDE',[.6,.6,.9,.9],[*I_(365,392),431,432])
    s.rows([('rail',1.45,'옷')]*2+[('fan',.75,'갠옷')]*2,hold={(3,3):N,(2,3):N})
    s.axis_disc(2.7,1.3,.3,'podium',src=[366]);s.disc_at(3,3,1.3,.95,'disc2',src=[431,432])
    s.win(*WW,[0,1,2],2.4,.6,.15,[[365],[367],[-365]])
    return s.fill({'옷':[*I_(368,375),*I_(384,390)],'갠옷':[*I_(376,383),391,392]},n)
@shop('4F','유니클로')
def _(n):
    s=west('4F','영패션 1','유니클로',[1.2,1.2,.9],[*I_(369,386),*I_(435,440)])
    s.rows([('fan',.75,'큰평대')]*2+[('fan',.75,'평대')],hold={(2,3):N})
    s.axis_disc(2.6,1.2,.9,'disc2',src=[439]);s.disc_at(2,3,1.2,.9,'disc2',src=[438])
    s.win(*WW,[0,1,2],2.4,.6,.3,[[369],[440],[-369]])
    return s.fill({'큰평대':[*I_(378,386),*I_(435,437)],'평대':I_(370,377)},n)
