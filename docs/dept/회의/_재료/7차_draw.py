import sys, json, math
sys.path.insert(0,'/tmp/r7')
import plan as P
from shapely.geometry import Point, box
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, FancyArrowPatch, Circle
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; fm.fontManager.addfont(fp); plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
R=P.R
C_CUST='#f4ecd8'; C_AISLE='#f3df97'; C_SERV='#c9d3de'; C_ROOM='#aab7c6'; C_CORR='#e3e9f0'; C_NOCAR='#8d8d8d'; C_LOB='#f0c96a'; C_CORE='#5d636b'
C_RAMP_IN='#2f6fd0'; C_RAMP_OUT='#d0432f'; C_BAND='#dfe6ee'
def rect(ax,g,fc,ec='none',lw=0,z=2,**k):
    x0,y0,x1,y1=g.bounds; ax.add_patch(Rectangle((x0,y0),x1-x0,y1-y0,fc=fc,ec=ec,lw=lw,zorder=z,**k))
def T(ax,x,y,s,fs=11,c='#111',z=20,rot=0,w='bold',bg=None):
    kw=dict(fontsize=fs,color=c,ha='center',va='center',zorder=z,rotation=rot)
    if bg: kw['bbox']=dict(fc=bg,ec='none',pad=1.2,alpha=.9)
    ax.text(x,y,s,**kw)
def arrow(ax,p,q,c,w=3,ms=22,z=15): ax.add_patch(FancyArrowPatch(p,q,arrowstyle='-|>',mutation_scale=ms,color=c,lw=w,zorder=z))
# 방(층별 이름) — 뒷구역 칸
ROOMBOX={'Wa':R(-16.9,-35.4,-1.9,-10.0),'Wb':R(-16.9,-10.0,-1.9,15.0),'Wc':R(-16.9,15.0,-1.9,40.0),'Wd':R(-16.9,40.0,-1.9,65.0),'We':R(-16.9,65.0,-1.9,91.3),
         'Ea':R(4.1,-35.4,23.3,-8.4),'Eb':R(4.1,-8.4,24.2,24.0),'Ec':R(9.0,77.7,23.3,91.3),'Ed':R(4.1,77.7,9.0,91.3)}
NAMES={'B2':{'Wa':'매장 창고 1','Wb':'매장 창고 2','Wc':'쓰레기 보관\n(분리수거)','Wd':'대차·카트\n보관','We':'직원 휴게\n· 탈의','Ea':'방재실 ·\n주차 관제실','Eb':'매장 창고 3\n· 청소 도구실','Ec':'급기 팬룸','Ed':''},
       'B5':{'Wa':'집수정 ·\n배수 펌프실','Wb':'저수조 ·\n소화수조','Wc':'소화·급수\n펌프실','Wd':'기계실\n(냉동기)','We':'보일러실','Ea':'비상\n발전기실','Eb':'연료 탱크실\n· 배기 팬룸','Ec':'전기실\n(저압)','Ed':''}}
CORR=[R(-1.9,-41.0,4.1,97.3),R(-16.9,-41.0,29.3,-35.4),R(-16.9,91.3,29.3,97.3),R(23.3,-35.4,29.3,-8.4),R(23.3,77.7,29.3,91.3),R(4.1,59.6,9.0,77.7)]
NEWFRT=[R(4.6,79.0,8.6,83.0),R(4.6,84.0,8.6,88.0)]   # 새 화물 EV 2대(1층 하역장 바로 밑)
def floorplan(ax,fl,big):
    s=1 if big else .62
    # 땅·도로
    ax.add_patch(Rectangle((-40,-62),170,192,fc='#e3efd8',zorder=0))
    ax.add_patch(Rectangle((-28.5,-62),9,192,fc='#5a5d62',zorder=1)); T(ax,-24,20,'서쪽 도로(그대로)',11*s+2,'w',rot=90)
    ax.add_patch(Rectangle((-19.5,112.4),150,7,fc='#8a8d92',zorder=1)); T(ax,48,115.9,'북쪽 새 길(대지 안)',10*s+2,'w')
    ax.add_patch(Rectangle((-19.5,-62.0),150,7,fc='#8a8d92',zorder=1)); T(ax,48,-58.5,'남쪽 새 길(대지 안)',10*s+2,'w')
    x0,y0,x1,y1=P.EXT.bounds; ax.add_patch(Rectangle((x0,y0),x1-x0,y1-y0,fc=C_BAND,ec='#1d2733',lw=2.5,zorder=2))
    # 띠(램프) — 층마다 지나가는 램프
    for g in (P.NB,P.SB_,P.EBi,P.EBo): rect(ax,g,C_BAND,'#7a8796',.8,3)
    if fl=='B1':
        lab=[(P.NB,'들어감 1 (땅→B2) 지나감',C_RAMP_IN),(P.SB_,'나감 1 (B2→땅) 지나감',C_RAMP_OUT),(P.EBi,'',C_RAMP_IN),(P.EBo,'',C_RAMP_OUT)]
    for g,c in ((P.NB,C_RAMP_IN),(P.SB_,C_RAMP_OUT),(P.EBi,C_RAMP_IN),(P.EBo,C_RAMP_OUT)): rect(ax,g,c,alpha=.18,z=3)
    # 뒷구역 바탕
    rect(ax,P.SERV,C_SERV,z=3)
    for g in CORR: rect(ax,g,C_CORR,z=4)
    if fl=='B1':
        # 식품관(옛 자리) + 넓어진 곳
        rect(ax,P.FIELD,'#dfe3d2',z=3)
        import json as J
        d=J.load(open('/home/claude/factory-sim/docs/dept/floors.json'))
        f=[f for f in d['floors'] if f['name']=='B1'][0]
        o=[(X-260,18-Z) for X,Z in f['plate'][0]['outer']]
        ax.add_patch(MP(o,closed=True,fc='#f7e6c4',ec='#8a6d3b',lw=2,zorder=5)); T(ax,40,40,'식품관\n(매장 그대로)',20*s+4,'#6b4e1e')
        T(ax,82,-20,'식품 후방\n(검품·냉장\n·냉동 창고)',12*s+3,'#333',bg='#ffffffaa')
        T(ax,82,85,'식품 창고\n· 가공실',12*s+3,'#333',bg='#ffffffaa')
        T(ax,-9,40,'기계·전기\n(B1 몫)',11*s+3,'#333',bg='#ffffffaa')
        T(ax,12,-22,'직원 출입\n· 보안 검색',11*s+3,'#333',bg='#ffffffaa')
        for (g,t,c) in [(P.NB,'들어감 1 지나감 (땅→B2)',C_RAMP_IN),(P.SB_,'나감 1 지나감 (B2→땅)',C_RAMP_OUT)]:
            x0,y0,x1,y1=g.bounds; T(ax,(x0+x1)/2,(y0+y1)/2,t,11*s+3,c,bg='white')
        T(ax,96.8,30,'들어감 2',11*s+3,C_RAMP_IN,rot=90,bg='white'); T(ax,108.8,30,'나감 2',11*s+3,C_RAMP_OUT,rot=90,bg='white')
        for g in P.CORES.values(): rect(ax,g,C_CORE,z=8)
        for g in P.ESC.values(): rect(ax,g,'#7f7f7f','k',.6,9)
        for g in NEWFRT: rect(ax,g,'#2b2d30','w',.6,9)
        ax.set_title('B1 (작게) — 식품관 그대로 + 둘레는 식품 후방·뒷통로·램프 띠',fontsize=15*s+6,pad=6)
        ax.set_xlim(-30,118); ax.set_ylim(-63,121); ax.set_aspect('equal'); ax.axis('off'); return
    # 손님 주차 구역
    rect(ax,P.FIELD,C_CUST,z=3)
    for k,g in P.A.items(): rect(ax,g,C_AISLE,z=4)
    for nm,g in P.DOORS.items():
        if nm in P.FLOORDOORS[fl]: rect(ax,g,C_AISLE,z=4)
    # 램프 뒤·밑 = 차 못 감(뒷구역 창고): 띠의 x<35 부분(북·남), 동 띠 아랫층
    for g in (R(-17.5,97.9,35.0,109.9),R(-17.5,-53.0,35.0,-41.0)):
        rect(ax,g,C_NOCAR,z=5,alpha=.55); x0,y0,x1,y1=g.bounds; T(ax,(x0+x1)/2,(y0+y1)/2,'램프 밑 창고(직원 문·차 못 감)',9*s+3,'w')
    # 방
    for k,g in ROOMBOX.items():
        rect(ax,g,C_ROOM,'#56606b',.8,6); x0,y0,x1,y1=g.bounds
        nm=NAMES.get(fl,NAMES['B2'])[k]
        if nm: T(ax,(x0+x1)/2,(y0+y1)/2,nm,(10 if big else 7)*s+3,'#1d2733')
    T(ax,1.1,30,'큰 뒷통로 6 m (직원·대차)',(10 if big else 7)*s+3,'#1d2733',rot=90)
    for g in NEWFRT: rect(ax,g,'#2b2d30','w',.6,9)
    if big: T(ax,6.6,90.5,'화물EV\n2대(새)',8,'#1d2733')
    # 코어·로비·에스컬레이터
    for g in P.LOB.values(): rect(ax,g,C_LOB,'#a07a10',1.2,7)
    for nm,g in P.CORES.items(): rect(ax,g,C_CORE,z=8)
    for g in P.ESC.values():
        rect(ax,g,'#7f7f7f','k',.6,9); x0,y0,x1,y1=g.bounds
        arrow(ax,(x0+1,y0+1),(x0+1,y1-1),'#ffd27a',2,12,10); arrow(ax,(x1-1,y1-1),(x1-1,y0+1),'#cfe3ff',2,12,10)
    rect(ax,P.FRT['W2 화물'],'#2b2d30','w',.6,9)
    for nm,g in P.SHAFT.items(): rect(ax,g,'#6d6d6d',z=8)
    # 칸(종류 색)
    st,co=P.res[fl]
    lobpts=[Point(31.9,42),Point(63.2,42),Point(52.5,59.6),Point(34.6,1.6),Point(19,62.6)]
    order=sorted(range(len(st)),key=lambda i: min(st[i][0].centroid.distance(p) for p in lobpts))
    n=len(st); kind={}
    nd=max(1,math.ceil(n*0.03)); npg=max(1,math.ceil(n*0.02)); nvip=6 if fl=='B2' else 0
    for j,i in enumerate(order[:nd+npg+nvip]): kind[i]='dis' if j<nd else ('preg' if j<nd+npg else 'vip')
    ev=[i for i,(g,f) in enumerate(st) if g.centroid.x>84.9 and g.centroid.y<-12]
    ev=sorted(ev,key=lambda i: st[i][0].centroid.y)[:math.ceil(n*0.05)]
    for i in ev: kind[i]='ev'
    CK={'dis':'#3A5F8F','preg':'#e9a0b8','vip':'#c9b27e','ev':'#5E8F76'}
    for i,(g,f) in enumerate(st): rect(ax,g,CK.get(kind.get(i),'white'),'#6f7d8c',.35,6)
    for p in co: ax.add_patch(Rectangle((p.x-.3,p.y-.3),.6,.6,fc='#333',zorder=7))
    cnt={k:sum(1 for v in kind.values() if v==k) for k in CK}
    # 차 흐름(시계 방향)
    for p,q in [((40,25),(40,75)),((45,87.5),(70,87.5)),((80.4,75),(80.4,25)),((75,-31.2),(45,-31.2)),((58.7,-20),(58.7,45)),((50,16.5),(70,16.5)),((70,-9.5),(50,-9.5)),((61,55.1),(47,55.1))]:
        arrow(ax,p,q,'#b22222',3.5 if big else 2.5,22 if big else 14)
    # 보행 띠·건널목
    for g in (R(43.6,12.0,75.9,13.5),R(43.6,-14.0,75.9,-12.5),R(43.6,50.6,63.2,52.1),R(68.5,-26.7,70.6,24.0)): rect(ax,g,'#7fbf7f',z=5)
    for g in (R(34.6,40,43.6,44),R(54.2,40,63.2,44),R(52.5-2,50.6,52.5+2,59.6),R(34.6,0,43.6,3.2),R(75.9,37,84.9,41)):
        rect(ax,g,'white',z=5,hatch='||',ec='#888',lw=.3)
    # 램프 문 표시(이 층)
    DL={'B2':{'북서':('②내려감→B3',C_RAMP_IN),'북동':('①들어옴 1',C_RAMP_IN),'동북':('나감 2→',C_RAMP_OUT),'동남':('①들어옴 2',C_RAMP_IN),'남동':('나감 1→',C_RAMP_OUT),'남서':('③B3에서 올라옴',C_RAMP_OUT)},
        'B5':{'북동':('B4에서 내려옴',C_RAMP_IN),'남동':('B4로 올라감',C_RAMP_OUT)}}[fl]
    for nm,(t,c) in DL.items():
        g=P.DOORS[nm]; x0,y0,x1,y1=g.bounds; rect(ax,g,c,z=6,alpha=.55)
        cx,cy=(x0+x1)/2,(y0+y1)/2
        off={'북서':(0,8.5),'북동':(0,8.5),'남서':(0,-8.5),'남동':(0,-8.5),'동북':(14,0),'동남':(14,0)}[nm]
        T(ax,cx+off[0],cy+off[1],t,(11 if big else 8)*s+3,c,bg='white')
    # 띠 안 램프 화살표(B2만 크게)
    if fl=='B2':
        arrow(ax,(-5,103.9),(78,103.9),C_RAMP_IN,4,26); T(ax,15,106.6,'들어감 1: 북쪽 새 길(서쪽) → B2 · 3줄 · 약 90 m · 약 13%',10,C_RAMP_IN,bg='white')
        arrow(ax,(96.8,107),(96.8,6),C_RAMP_IN,4,26); T(ax,96.8,80,'들어감 2: 북쪽 새 길\n→ B2 · 3줄 · 약 103 m',9,C_RAMP_IN,rot=90,bg='white')
        arrow(ax,(78,-47),(-15,-47),C_RAMP_OUT,4,26); T(ax,15,-49.6,'나감 1: B2 → 서쪽 도로 · 3줄 · 정산 게이트 3',10,C_RAMP_OUT,bg='white')
        arrow(ax,(108.8,54),(108.8,-50),C_RAMP_OUT,4,26); T(ax,108.8,25,'나감 2: B2 → 남쪽 새 길\n3줄 · 게이트 3',9,C_RAMP_OUT,rot=90,bg='white')
        T(ax,62,101.5,'아래층: 내려가는 램프 3개 겹침(북서→북동)',9,'#333',bg='#ffffffcc'); T(ax,62,-44.3,'아래층: 올라가는 램프 3개 겹침(남동→남서)',9,'#333',bg='#ffffffcc')
        # 입구 대기 줄·게이트
        rect(ax,R(-19.5,112.4,25,119.4),'#cfd8e3',z=2); T(ax,3,115.9,'입구 1 대기 줄 40 m + 만차 전광판',8,'#1d2733')
        rect(ax,R(55,112.4,100,119.4),'#cfd8e3',z=2); T(ax,77,115.9,'입구 2 대기 줄 40 m + 만차 전광판',8,'#1d2733')
        T(ax,3,-58.5,'출구 1 정산 게이트 3',8,'w'); T(ax,100,-58.5,'출구 2 정산 게이트 3',8,'w')
    # 글자(로비)
    T(ax,22.5,42,'서 큰 로비\n에스컬레이터\nB5→1층\n정산기2·등록기2\n의자·안내판·카트',(12 if big else 8)*s+3,'#5a3d00'); T(ax,19,62.6,'A 로비 (EV 4)',(9 if big else 7)*s+3,'#5a3d00')
    T(ax,65,52,'동 큰\n로비',(10 if big else 7)*s+3,'#5a3d00'); T(ax,59.5,62.6,'B 로비(+화장실)',(9 if big else 7)*s+3,'#5a3d00'); T(ax,87.5,-25,'SE\n로비',(8 if big else 6)*s+3,'#5a3d00'); T(ax,29.4,1.6,'S 로비',(9 if big else 7)*s+3,'#5a3d00')
    if big:
        T(ax,6.0,58.3,'화물',7,'w'); T(ax,60,30,'',1)
        T(ax,47,-31.2,'',1)
    ax.set_xlim(-30,118); ax.set_ylim(-63,121); ax.set_aspect('equal'); ax.axis('off')
    return cnt
fig=plt.figure(figsize=(10.8,32))
ax=fig.add_axes([0.01,0.545,0.98,0.41]); c2=floorplan(ax,'B2',True)
ax.set_title('B2 (B3·B4·B5 같은 틀) — 손님 칸 138대 · 한 대당 61 ㎡(주차 구역)',fontsize=19,pad=6)
fig.text(0.5,0.985,'7차 지하 도안 — 넓힌 지하(위 건물 그대로)',ha='center',fontsize=24,weight='bold')
ax2=fig.add_axes([0.01,0.30,0.49,0.22]); floorplan(ax2,'B1',False)
ax3=fig.add_axes([0.50,0.30,0.49,0.22]); c5=floorplan(ax3,'B5',False); ax3.set_title('B5 (작게) — 159대 · 맨 아래 설비',fontsize=15)
# 범례 + 표
L=fig.add_axes([0.03,0.0,0.94,0.28]); L.axis('off'); L.set_xlim(0,100); L.set_ylim(0,100)
items=[(C_CUST,'손님 주차 구역'),(C_AISLE,'차로 9 m(차 3대)'),(C_LOB,'로비(손님)'),(C_SERV,'뒷구역(직원·물건)'),(C_ROOM,'방·설비'),(C_CORR,'큰 뒷통로'),(C_NOCAR,'차 못 감(램프 밑)'),(C_CORE,'코어(계단·EV)'),
       ('#3A5F8F','장애인'),('#e9a0b8','임산부'),('#c9b27e','VIP(B2)'),('#5E8F76','전기차'),('#7fbf7f','보행 띠')]
for i,(c,t) in enumerate(items):
    x=2+(i%4)*25; y=96-(i//4)*6.5
    L.add_patch(Rectangle((x,y-2),4,4,fc=c,ec='#555',lw=.5)); L.text(x+5.5,y,t,fontsize=13,va='center')
lines=['층별 대수: B2 138 · B3 149 · B4 149 · B5 159 = 595대 (법정 535 넘음, 야외 주차장 필요 없음)',
       '한 대당 면적: 주차 구역만 53~61 ㎡ / 층 전체(띠·뒷구역 포함) 136~156 ㎡ — 기준 40 ㎡ 이상',
       '칸 2.7×5.3 m 한 가지 · 기둥 3칸마다 칸 선 뒤 끝 · 막다른 길 0 · 못 들어가는 칸 0(검사)',
       '빨간 화살표 = 차 한 방향(시계) · 가로 길 3개(+둘레 길) · 로비 앞 건널목 5곳 · 램프 문 12 m',
       '층마다 램프 문: B2 6곳(들어옴 2·나감 2·내려감·올라옴) / B3·B4 4곳 / B5 2곳 — 모두 다른 자리',
       '직원: 큰 뒷통로 6 m 고리 · 화물 EV 3대(W2 + 하역장 밑 새 2대) · 직원 계단(W1·W2 뒤 문)']
lines.append('직원 에스컬레이터는 실제 근거 못 찾아 없음 · 피난: 어느 칸이든 계단까지 38 m 이하, 로비까지 47 m 이하')
for i,t in enumerate(lines): L.text(2,66-i*9.0,t,fontsize=13.5,va='center')
plt.savefig('/home/claude/ws/JYP/회의/7차_지하도안.png',dpi=100)
print(c2)
