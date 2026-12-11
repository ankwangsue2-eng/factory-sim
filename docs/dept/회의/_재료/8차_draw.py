import sys, math, json
sys.path.insert(0,'/tmp/r8')
import plan8 as P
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
fig=plt.figure(figsize=(10.8,33))
fig.text(0.5,0.988,'8차 지하 도안 — 큰 설비는 B5 한 층, B2~B4는 주차만',ha='center',fontsize=23,weight='bold')
# ---- B2 큰 그림
ax=fig.add_axes([0.01,0.56,0.98,0.40]); ground(ax,12); kinds=common(ax,'B2',True)
F=P.RES['B2'][0]
for p,q in [((-7.1,-20),(-7.1,75)),((0,87.5),(70,87.5)),((80.4,75),(80.4,-20)),((70,-31.2),(0,-31.2)),
            ((19.3,50),(19.3,-15)),((39.1,70),(39.1,-15)),((58.7,-15),(58.7,50)),((0,12.5),(70,12.5)),((55,61.1),(25,61.1))]:
    arrow(ax,p,q,'#b22222',3.2,20)
for g in (R(-2.6,8.0,75.9,9.5),R(14.6,56.6,63.2,58.1)): rect(ax,g,'#7fbf7f',z=5)
for g in (R(14.6,40,24.0,44),R(54.2,40,63.2,44),R(75.9,37,84.9,41),R(14.6,-0.5,24.0,3.5),R(34.6,-0.5,43.6,3.5),R(24,65.6-9,28,65.6),R(50,56.6,54,65.6)):
    rect(ax,g,'white','#888',.3,5,hatch='||')
DL={'북서':('②내려감→B3',C_IN,(0,8.5)),'북동':('①들어옴 1',C_IN,(0,8.5)),'동북':('나감 2→',C_OUT,(13,0)),'동남':('①들어옴 2',C_IN,(13,0)),'남동':('나감 1',C_OUT,(0,-8.5)),'남서':('③B3에서 올라옴',C_OUT,(0,-8.5))}
for nm,(t,c,o) in DL.items():
    g=F['doors'][nm]; x0,y0,x1,y1=g.bounds; rect(ax,g,c,z=6,alpha=.55); T(ax,(x0+x1)/2+o[0],(y0+y1)/2+o[1],t,10,c,bg='white')
arrow(ax,(-15,103.9),(78,103.9),C_IN,4,24); T(ax,30,106.4,'들어감 1 (땅→B2, 3줄) · 그 밑에 내려가는 램프 3개 겹침',9,C_IN,bg='white')
arrow(ax,(78,-47),(-15,-47),C_OUT,4,24); T(ax,30,-49.4,'나감 1 (B2→땅, 3줄, 게이트 3) · 그 밑에 올라가는 램프 3개',9,C_OUT,bg='white')
arrow(ax,(96.8,107),(96.8,6),C_IN,4,24); T(ax,96.8,75,'들어감 2 (3줄)',9,C_IN,rot=90,bg='white')
arrow(ax,(108.8,54),(108.8,-50),C_OUT,4,24); T(ax,108.8,20,'나감 2 (3줄·게이트 3)',9,C_OUT,rot=90,bg='white')
rect(ax,R(-19.5,112.4,25,119.4),'#cfd8e3',z=2); T(ax,3,115.9,'입구 1 대기 줄 40 m · 만차 전광판',8,'#1d2733')
rect(ax,R(55,112.4,100,119.4),'#cfd8e3',z=2); T(ax,77,115.9,'입구 2 대기 줄 40 m · 만차 전광판',8,'#1d2733')
T(ax,3,-58.5,'출구 1 정산 게이트 3',8,'w'); T(ax,100,-58.5,'출구 2 정산 게이트 3',8,'w')
T(ax,9.4,42,'서 큰 로비\n(대기실)',7.5,'#5a3d00'); T(ax,72.7,39,'동 대기실',7,'#5a3d00'); T(ax,29.3,1.6,'S 로비',8,'#5a3d00')
T(ax,-14.2,-25,'SW\n로비',6.5,'#5a3d00'); T(ax,87.5,-25,'SE\n로비',6.5,'#5a3d00'); T(ax,20.5,70,'A 로비(EV4)',8,'w'); T(ax,52.4,70,'B 로비(EV4)',8,'w')
T(ax,3.4,30,'얇은 뒷통로 1.4 m',7,'w',rot=90)
T(ax,6.6,68.2,'화물',6.5,'w'); T(ax,6.6,73.2,'화물',6.5,'w')
ax.set_title('B2 (B3·B4 같은 틀) — 309대 (B3·B4 320대) · 한 대당 48 ㎡(주차 구역)',fontsize=17,pad=4)
# ---- B5 작게
ax5=fig.add_axes([0.50,0.31,0.49,0.23]); ground(ax5,7); common(ax5,'B5',False)
BIG=[('냉동기·\n보일러실',R(-16.9,-35.4,-1.9,-5.0)),('저수조·\n소화수조',R(-16.9,-5.0,-1.9,25.0)),('소화·급수\n펌프실',R(-16.9,25.0,-1.9,45.0)),('전기실\n(수배전·\n변압기)',R(-16.9,45.0,-1.9,75.0)),('창고·\n쓰레기',R(-16.9,75.0,-1.9,97.3)),
     ('비상\n발전기',R(4.1,-35.4,23.3,-18.0)),('연료\n탱크',R(4.1,-18.0,23.3,-8.4)),('집수정·\n배수펌프',R(4.1,-8.4,24.2,8.0)),('대차·\n매장 창고',R(4.1,8.0,24.2,24.0)),('팬룸',R(9.0,77.7,23.3,91.3))]
for nm,g in BIG:
    rect(ax5,g,C_ROOM,'#56606b',.6,6); x0,y0,x1,y1=g.bounds; T(ax5,(x0+x1)/2,(y0+y1)/2,nm,6,'#1d2733')
rect(ax5,R(-1.9,-41,4.1,97.3),'#e3e9f0',z=5); T(ax5,1.1,20,'큰 뒷통로',6,'#1d2733',rot=90)
for nm,t,c in (('북동','B4에서 내려옴',C_IN),('남동','B4로 올라감',C_OUT)):
    g=P.RES['B5'][0]['doors'][nm]; x0,y0,x1,y1=g.bounds; rect(ax5,g,c,z=6,alpha=.55); T(ax5,(x0+x1)/2,(y0+y1)/2+(8 if nm=='북동' else -8),t,7,c,bg='white')
ax5.set_title('B5 (작게) — 큰 설비 모두 + 159대',fontsize=14)
# ---- B1 작게
ax1=fig.add_axes([0.01,0.31,0.49,0.23]); ground(ax1,7)
rect(ax1,R(-16.9,-41,90.2,97.3),'#dfe3d2',z=3)
d=json.load(open('/home/claude/factory-sim/docs/dept/floors.json')); f=[f for f in d['floors'] if f['name']=='B1'][0]
ax1.add_patch(MP([(X-260,18-Z) for X,Z in f['plate'][0]['outer']],closed=True,fc='#f7e6c4',ec='#8a6d3b',lw=2,zorder=5)); T(ax1,40,35,'식품관\n(그대로)',12,'#6b4e1e')
for g in P.CORES.values(): rect(ax1,g,C_CORE,z=8)
for g in P.ESC.values(): rect(ax1,g,'#7f7f7f','k',.5,9)
for g in P.NEWFRT: rect(ax1,g,'#1c1c1c','w',.5,9)
for t,(x,y) in [('매장 창고',(-8,60)),('쓰레기·\n분리수거',(-8,0)),('검품·냉장·\n냉동 창고',(83,-20)),('식품 창고·\n가공실',(83,80)),('대차 보관',(40,-32)),('직원 출입·\n보안',(40,90))]:
    T(ax1,x,y,t,7,'#333',bg='#ffffffbb')
T(ax1,40,103.9,'들어감 1 지나감',7,C_IN,bg='white'); T(ax1,40,-47,'나감 1 지나감',7,C_OUT,bg='white')
ax1.set_title('B1 (작게) — 식품관 + 둘레 = 창고·쓰레기·대차',fontsize=14); ax1.set_xlim(-30,118); ax1.set_ylim(-63,121); ax1.set_aspect('equal'); ax1.axis('off')
# ---- 글
L=fig.add_axes([0.03,0.0,0.94,0.30]); L.axis('off'); L.set_xlim(0,100); L.set_ylim(0,100)
items=[(C_CUST,'손님 주차 구역'),(C_AISLE,'차로 9 m'),(C_LOB,'로비'),(C_CORE,'코어(계단·EV)'),(C_ROOM,'작은 방·설비'),(C_CORR,'얇은 뒷통로'),('#1c1c1c','화물 EV'),('#7fbf7f','보행 띠'),
       ('#3A5F8F','장애인'),('#e9a0b8','임산부'),('#c9b27e','VIP'),('#5E8F76','전기차')]
for i,(c,t) in enumerate(items):
    x=2+(i%4)*25; y=97-(i//4)*5.5
    L.add_patch(Rectangle((x,y-1.8),3.5,3.6,fc=c,ec='#555',lw=.5)); L.text(x+5,y,t,fontsize=12.5,va='center')
lines=['층별: B2 309 · B3 320 · B4 320 · B5 159 = 1,108대 (7차 595 → +513)',
 '한 대당(주차 구역): B2~B4 46~48 ㎡ · B5 53 ㎡ — 기준 40 ㎡ 이상 · 법정 535의 2배',
 '7차 대비 바뀐 점:',
 ' ① 큰 설비(냉동기·보일러·발전기·연료·저수조·소화수조·펌프·수배전·집수정) → B5 한 층',
 ' ② B2~B4 서쪽 뒷구역 없앰 → 주차 칸·차로로. 남은 건 얇은 뒷통로 1.4 m + 작은 방(분전반·통신·밸브·팬룸)',
 ' ③ 창고·쓰레기·대차 → B1 둘레·B5 / ④ 칸 줄 전부 남북 일자(가로 길 2 + 둘레 4)',
 ' ⑤ 피난: 남서·남동 구석에 계단+EV 작은 로비 → 어느 칸이든 계단 41 m·로비 43 m 이하',
 '그대로: 칸 2.7×5.3 · 차로 9 m · 막다른 길 0 · 못 들어가는 칸 0 · 램프 바깥 띠 3줄 · 들어감 2/나감 2 · 층마다 엇갈림']
for i,t in enumerate(lines): L.text(2,76-i*8.6,t,fontsize=12.8,va='center')
plt.savefig('/home/claude/ws/JYP/회의/8차_지하도안.png',dpi=100)
print(kinds)
