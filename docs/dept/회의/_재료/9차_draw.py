import sys, math, json
sys.path.insert(0,'/tmp/r8'); sys.path.insert(0,'/tmp/r9')
import plan9 as P9
import plan8 as P
P.RES=P9.RES
from shapely.geometry import Point
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, FancyArrowPatch
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; fm.fontManager.addfont(fp); plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
R=P.R
C_CUST='#f4ecd8'; C_AISLE='#f3df97'; C_SERV='#c9d3de'; C_ROOM='#aab7c6'; C_CORR='#7d93ad'; C_LOB='#f0c96a'; C_CORE='#5d636b'; C_BAND='#dfe6ee'
C_IN='#2f6fd0'; C_OUT='#d0432f'
def rect(ax,g,fc,ec='none',lw=0,z=2,**k):
    x0,y0,x1,y1=g.bounds; ax.add_patch(Rectangle((x0,y0),x1-x0,y1-y0,fc=fc,ec=ec,lw=lw,zorder=z,**k))
def T(ax,x,y,s,fs=11,c='#111',rot=0,bg=None,z=20):
    kw=dict(fontsize=fs,color=c,ha='center',va='center',zorder=z,rotation=rot)
    if bg: kw['bbox']=dict(fc=bg,ec='none',pad=1.2,alpha=.9)
    ax.text(x,y,s,**kw)
def arrow(ax,p,q,c,w=3,ms=20,z=15): ax.add_patch(FancyArrowPatch(p,q,arrowstyle='-|>',mutation_scale=ms,color=c,lw=w,zorder=z))
def ground(ax,s):
    ax.add_patch(Rectangle((-40,-62),170,192,fc='#e3efd8',zorder=0))
    ax.add_patch(Rectangle((-28.5,-62),9,192,fc='#5a5d62',zorder=1)); T(ax,-24,20,'서쪽 도로(그대로)',s,'w',rot=90)
    ax.add_patch(Rectangle((-19.5,112.4),150,7,fc='#8a8d92',zorder=1)); T(ax,48,115.9,'북쪽 새 길',s,'w')
    ax.add_patch(Rectangle((-19.5,-62.0),150,7,fc='#8a8d92',zorder=1)); T(ax,48,-58.5,'남쪽 새 길',s,'w')
    x0,y0,x1,y1=P.EXT.bounds; ax.add_patch(Rectangle((x0,y0),x1-x0,y1-y0,fc=C_BAND,ec='#1d2733',lw=2.5,zorder=2))
    for g,c in ((P.NB,C_IN),(P.SB_,C_OUT),(P.EBi,C_IN),(P.EBo,C_OUT)): rect(ax,g,c,'#7a8796',.6,3,alpha=.2)
def common(ax,fl,big):
    F,st,co=P.RES[fl]
    fs=1 if big else .6
    rect(ax,F['field'],C_CUST,z=3)
    if F['serv'] is not None: rect(ax,F['serv'],C_SERV,z=3)
    for g in F['A'].values(): rect(ax,g,C_AISLE,z=4)
    for d in P.DOORS_USED[fl]: rect(ax,F['doors'][d],C_AISLE,z=4)
    for g in F['lob'].values(): rect(ax,g,C_LOB,'#a07a10',1,7)
    for g in P.CORES.values(): rect(ax,g,C_CORE,z=8)
    for g in P.ESC.values():
        rect(ax,g,'#7f7f7f','k',.6,9); x0,y0,x1,y1=g.bounds
        arrow(ax,(x0+1,y0+1),(x0+1,y1-1),'#ffd27a',2,10,10); arrow(ax,(x1-1,y1-1),(x1-1,y0+1),'#cfe3ff',2,10,10)
    for g in P.NEWFRT: rect(ax,g,'#1c1c1c','w',.6,9)
    rect(ax,R(4.1,57.0,8.0,59.6),'#1c1c1c','w',.6,9)
    for g in F['shaft'].values(): rect(ax,g,'#6d6d6d',z=8)
    for g in F['corr']: rect(ax,g,C_CORR,z=6)
    for nm,g in F['rooms']:
        rect(ax,g,C_ROOM,'#56606b',.6,6); x0,y0,x1,y1=g.bounds
        if big: T(ax,(x0+x1)/2,(y0+y1)/2,nm,7.5,'#1d2733',rot=90 if (y1-y0)>(x1-x0)*1.5 else 0)
    # 칸 종류
    lobpts=[Point(14.6,42),Point(63.2,42),Point(27.6,65.6),Point(52.4,65.6),Point(29,1.6),Point(9.4,23),Point(9.4,60.8),Point(31.9,42)]
    order=sorted(range(len(st)),key=lambda i: min(st[i][0].centroid.distance(p) for p in lobpts))
    n=len(st); nd=math.ceil(n*.03); npg=math.ceil(n*.02); nv=6 if fl=='B2' else 0
    kind={}
    for j,i in enumerate(order[:nd+npg+nv]): kind[i]='dis' if j<nd else ('preg' if j<nd+npg else 'vip')
    ev=sorted([i for i,(g,f) in enumerate(st) if g.centroid.x>84.9 and g.centroid.y<-12 or (g.centroid.x<-11 and g.centroid.y<-12)],key=lambda i: st[i][0].centroid.y)[:math.ceil(n*.05)]
    for i in ev: kind[i]='ev'
    CK={'dis':'#3A5F8F','preg':'#e9a0b8','vip':'#c9b27e','ev':'#5E8F76'}
    for i,(g,f) in enumerate(st): rect(ax,g,CK.get(kind.get(i),'white'),'#6f7d8c',.3,6)
    for p in co: ax.add_patch(Rectangle((p.x-.3,p.y-.3),.6,.6,fc='#333',zorder=7))
    ax.set_xlim(-30,118); ax.set_ylim(-63,121); ax.set_aspect('equal'); ax.axis('off')
    return {k:sum(1 for v in kind.values() if v==k) for k in CK}
exec(open('/tmp/r9/draw9_head.py').read())
C_VAL='#b07ad6'; C_VALS='#ead9f5'
fig=plt.figure(figsize=(10.8,36))
fig.text(0.5,0.99,'9차 지하 도안 — B2 발렛 + 큰 설비 / B3~B5 손님 직접 주차',ha='center',fontsize=22,weight='bold')
# ---- B2
ax=fig.add_axes([0.01,0.585,0.98,0.385]); ground(ax,12); common(ax,'B2',True)
F,st,co=P.RES['B2']
for g,f in st: rect(ax,g,C_VALS,'#7a5a96',.35,6)       # 모든 칸 = 발렛 전용
for g in (P9.DROP,P9.PICK,F['A']['찾는 줄 나감']): rect(ax,g,'#e7c6f2','#7a3fa0',1.2,6)
rect(ax,P9.LOUNGE,'#f0c96a','#a07a10',1.5,7)
T(ax,53.4,36,'발렛 라운지\n접수대 · 키 보관\n기다리는 곳(의자 40)\n→ 동 큰 로비·에스컬레이터',9,'#5a3d00')
for y in (15,18.5): ax.plot([45,75],[y,y],'--',color='#7a3fa0',lw=1,zorder=7)
ax.plot([45,62],[55.1,55.1],'--',color='#7a3fa0',lw=1,zorder=7)
T(ax,66,13.2,'맡기는 줄 3줄 (약 18대 대기)',8,'#4a1a6a',bg='white'); T(ax,53.4,57.6,'찾는 줄 2줄',8,'#4a1a6a',bg='white')
BIG=[('냉동기·\n보일러실',R(-16.9,-35.4,-1.9,-5.0)),('저수조·\n소화수조',R(-16.9,-5.0,-1.9,25.0)),('소화·급수\n펌프실',R(-16.9,25.0,-1.9,45.0)),('전기실\n(수배전·\n변압기)',R(-16.9,45.0,-1.9,75.0)),('창고·\n쓰레기',R(-16.9,75.0,-1.9,97.3)),
     ('비상\n발전기실',R(4.1,-35.4,23.3,-18.0)),('연료\n탱크실',R(4.1,-18.0,23.3,-8.4)),('방재실·\n주차 관제실',R(4.1,-8.4,24.2,8.0)),('대차·\n매장 창고',R(4.1,8.0,24.2,24.0)),('팬룸',R(9.0,77.7,23.3,91.3))]
for nm,g in BIG:
    rect(ax,g,C_ROOM,'#56606b',.8,6); x0,y0,x1,y1=g.bounds; T(ax,(x0+x1)/2,(y0+y1)/2,nm,8.5,'#1d2733')
rect(ax,R(-1.9,-41,4.1,97.3),'#e3e9f0',z=5); T(ax,1.1,20,'큰 뒷통로 6 m',8,'#1d2733',rot=90)
# 흐름: 빨강 = 직접 세우는 차(B2 지나감), 보라 = 발렛
for p,q in [((80.4,80),(80.4,30)),((80.4,5),(80.4,-25)),((75,-31.2),(45,-31.2)),((39.1,-20),(39.1,80)),((45,87.5),(70,87.5))]: arrow(ax,p,q,'#b22222',3.2,20)
for p,q in [((80,26),(66,17)),((62,16.7),(46,16.7)),((46,55.1),(62,55.1)),((64,62.6),(76,62.6))]: arrow(ax,p,q,'#7a3fa0',3.5,22)
DL={'북서':('B3로 내려감',C_IN,(0,8.5)),'북동':('들어옴 1',C_IN,(0,8.5)),'동북':('나감 2→',C_OUT,(13,0)),'동남':('들어옴 2',C_IN,(13,0)),'남동':('나감 1',C_OUT,(0,-8.5)),'남서':('B3에서 올라옴',C_OUT,(0,-8.5))}
for nm,(t,c,o) in DL.items():
    g=F['doors'][nm]; x0,y0,x1,y1=g.bounds; rect(ax,g,c,z=6,alpha=.55); T(ax,(x0+x1)/2+o[0],(y0+y1)/2+o[1],t,10,c,bg='white')
arrow(ax,(-15,103.9),(78,103.9),C_IN,4,24); T(ax,30,106.4,'들어감 1 (땅→B2, 3줄)',9,C_IN,bg='white')
arrow(ax,(78,-47),(-15,-47),C_OUT,4,24); T(ax,30,-49.4,'나감 1 (B2→땅, 3줄, 게이트 3)',9,C_OUT,bg='white')
arrow(ax,(96.8,107),(96.8,6),C_IN,4,24); T(ax,96.8,75,'들어감 2',9,C_IN,rot=90,bg='white')
arrow(ax,(108.8,54),(108.8,-50),C_OUT,4,24); T(ax,108.8,20,'나감 2 (게이트 3)',9,C_OUT,rot=90,bg='white')
T(ax,21,42,'서 큰 로비',8,'#5a3d00'); T(ax,55.6,62.6,'B 로비',7,'#5a3d00')
ax.set_title('B2 — 발렛 칸 124 (손님 직접 칸 0) + 큰 설비 · 빨강 = 직접 세우는 차는 지나감, 보라 = 발렛',fontsize=14,pad=4)
# ---- B3~B5 틀
ax3=fig.add_axes([0.01,0.19,0.98,0.385]); ground(ax3,12); common(ax3,'B3',True)
F3=P.RES['B3'][0]
for p,q in [((-7.1,-20),(-7.1,75)),((0,87.5),(70,87.5)),((80.4,75),(80.4,-20)),((70,-31.2),(0,-31.2)),
            ((19.3,50),(19.3,-15)),((39.1,70),(39.1,-15)),((58.7,-15),(58.7,50)),((0,12.5),(70,12.5)),((55,61.1),(25,61.1))]: arrow(ax3,p,q,'#b22222',3.2,20)
for g in (R(-2.6,8.0,75.9,9.5),R(14.6,56.6,63.2,58.1)): rect(ax3,g,'#7fbf7f',z=5)
for nm,(t,c,o) in {'북서':('내려감 →아래층',C_IN,(0,8.5)),'북동':('위층에서 내려옴',C_IN,(0,8.5)),'남동':('올라감 →위층',C_OUT,(0,-8.5)),'남서':('아래층에서 올라옴',C_OUT,(0,-8.5))}.items():
    g=F3['doors'][nm]; x0,y0,x1,y1=g.bounds; rect(ax3,g,c,z=6,alpha=.55); T(ax3,(x0+x1)/2+o[0],(y0+y1)/2+o[1],t,10,c,bg='white')
T(ax3,20.5,70,'A 로비(EV4)',8,'w'); T(ax3,52.4,70,'B 로비(EV4)',8,'w'); T(ax3,29.3,1.6,'S 로비',8,'#5a3d00')
ax3.set_title('B3·B4·B5 같은 틀 — B3 320 · B4 320 · B5 330 (B5는 남서·북서 문 없음 + 집수정)',fontsize=14,pad=4)
L=fig.add_axes([0.03,0.0,0.94,0.185]); L.axis('off'); L.set_xlim(0,100); L.set_ylim(0,100)
items=[(C_CUST,'손님 주차 구역'),(C_VALS,'발렛 전용 칸(B2)'),('#e7c6f2','발렛 줄'),(C_LOB,'로비·라운지'),(C_ROOM,'설비 방'),(C_CORE,'코어'),('#7fbf7f','보행 띠'),('#1c1c1c','화물 EV')]
for i,(c,t) in enumerate(items):
    x=2+(i%4)*25; y=95-(i//4)*9
    L.add_patch(Rectangle((x,y-3),3.5,6,fc=c,ec='#555',lw=.5)); L.text(x+5,y,t,fontsize=12.5,va='center')
lines=['대수: 손님 직접 B3 320 · B4 320 · B5 330 = 970 (법정 535 넘음) + B2 발렛 124 = 1,094',
 '발렛: 입구 1로 들어와 링동에서 오른쪽 → 맡기는 줄 3줄 → 라운지 → 직원이 발렛 칸에',
 '직접 세우는 차: B2 링(빨강)만 지나 북서 문으로 B3 — 발렛 줄과 안 겹침',
 '큰 설비 B2(전기·발전기 위로 → 침수에 유리), 집수정만 B5 · B4 층 높이 3.9 m']
for i,t in enumerate(lines): L.text(2,70-i*15,t,fontsize=13,va='center')
plt.savefig('/home/claude/ws/JYP/회의/9차_지하도안.png',dpi=100)
