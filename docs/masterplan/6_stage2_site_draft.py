import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fm.fontManager.addfont(fp); plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
fig,ax=plt.subplots(figsize=(17,10.5),dpi=105)
ax.set_xlim(-38,158);ax.set_ylim(62,-46);ax.set_aspect('equal');ax.axis('off')
def R(x0,z0,x1,z1,fc,ec='#444',lw=1.2,ls='-',t='',fs=10,tc='#222',z=2):
    ax.add_patch(Rectangle((x0,z0),x1-x0,z1-z0,fc=fc,ec=ec,lw=lw,ls=ls,zorder=z))
    if t: ax.text((x0+x1)/2,(z0+z1)/2,t,ha='center',va='center',fontsize=fs,color=tc,zorder=z+5,linespacing=1.2)
def dim(x0,z0,x1,z1,txt,col='#6a1b9a'):
    ax.annotate('',xy=(x1,z1),xytext=(x0,z0),arrowprops=dict(arrowstyle='<->',color=col,lw=1),zorder=12)
    ax.text((x0+x1)/2,(z0+z1)/2,txt,fontsize=8,color=col,ha='center',va='center',zorder=13,bbox=dict(fc='white',ec='none',pad=.3))
R(-38,-46,158,47.6,'#eef2e6',ec='none',z=0)
R(43,-40,152,47.6,'#fff8e1',ec='#b08a3a',ls='--',lw=1.5,z=0.5); ax.text(97,-42.5,'새로 사는 땅 (약 x 43~152, z -40~47.6 ≈ 9,900㎡)',ha='center',fontsize=10,color='#8a6a20')
R(-38,47.6,158,52.4,'#6b6f76',ec='none',z=1); ax.text(60,50,'큰길',ha='center',va='center',color='w',fontsize=10,zorder=3)
# existing
R(-33,-23,33,23,'#d9dde3',t='1공장 (기존)\nx -33~33, z -23~23',fs=12)
R(33.2,-22.8,41.3,23,'#cfd4db',t='복\n지\n동',fs=9)
R(-31,35.4,-8.8,45.4,'#ffd8a8',ec='#e07b00',t='복지 신관\n(넓히는 중)',fs=8)
R(14,24,29.4,47,'#b9bec6',ec='none',t='1공장\n입출고 마당',fs=8)
R(29.4,32.4,41.6,47,'#ffcdd2',ec='#c62828',t='소방차\n전용',fs=8,tc='#b71c1c')
R(33,24,39.3,31.6,'#c8e6c9',ec='#2e7d32',t='분리\n수거장',fs=7)
# new hall
HX0,HX1,HZ0,HZ1=54,114,-26,40
R(HX0,HZ0,HX1,HZ1,'#c7dcf5',ec='#1e5bb8',lw=2.5,t='',z=2)
ax.text((HX0+HX1)/2,-6,'2동 조립·출하동\n60 × 66 m',ha='center',va='center',fontsize=14,color='#0d47a1',zorder=8)
# interior lines
for i,(z,lab) in enumerate([(2,'브래킷 3라인'),(10,'브래킷 4라인'),(18,'시트레일 라인')]):
    R(60,z,96,z+2,'#90caf9',ec='#1565c0',t=lab,fs=8,z=3)
R(98,-20,112,34,'#bbdefb',ec='#1565c0',ls='--',t='완제품\n랙\n(도크 앞)',fs=8,z=3)
R(56,24,66,38,'#e8f5e9',ec='#2e7d32',t='화장실(남·여)\n휴게실',fs=7.5,z=3)
R(104,-25,113,-19,'#fff3e0',ec='#ef6c00',t='배터리\n충전실',fs=7,z=3)
R(104,35,113,39.6,'#fff3e0',ec='#ef6c00',t='기사 대기실',fs=7,z=3)
R(56,-25,70,-20,'#eceff1',ec='#607d8b',t='견인차 입고구',fs=7,z=3)
# docks
for i in range(6):
    z=-14+i*9
    R(113.6,z,115.2,z+4,'#0d47a1',ec='none',z=4)
ax.text(116.5,-17,'도크 6',fontsize=9,color='#0d47a1',zorder=8)
# yard
R(115.2,-26,150,44,'#b0b6be',ec='none',z=1,t='트럭 마당\n(35 m)',fs=11,tc='white')
R(140,-24,150,-6,'#90a4ae',ec='#455a64',ls='--',t='트럭\n대기\n·계근대',fs=7.5,z=2)
dim(115.2,-30,150,-30,'35 m')
# truck gate
R(136,44,150,47.6,'#455a64',ec='none',t='트럭 전용문',fs=8,tc='w',z=3)
# service road north (tugger + fire)
R(33,-34,152,-26,'#d8b98c',ec='none',z=1,t='북쪽 공장 안 도로 8 m (견인차 + 소방차 길, 사람 울타리)',fs=9,tc='#5d4037')
R(28,-34,33,-23,'#d8b98c',ec='none',z=1)
ax.annotate('',xy=(60,-23),xytext=(20,-30),arrowprops=dict(arrowstyle='->',color='#d81b60',lw=2.5,connectionstyle='arc3,rad=-.15'),zorder=9)
ax.text(35,-37,'제품: 1공장 → 2동 (견인차)',fontsize=9,color='#d81b60',zorder=9)
# fire lane south & gap
R(41.3,-23,54,40,'#e8f5e9',ec='none',z=1)
R(46,-20,48.4,40,'#a5d6a7',ec='#2e7d32',z=3); ax.text(47.2,18,'지\n붕\n보\n행\n로\n2.4m',ha='center',va='center',fontsize=8,color='#1b5e20',zorder=8)
dim(41.3,-12,54,-12,'12.7 m(방화 간격)')
R(41.3,-4.7,54,-1.7,'#8fd694',ec='#2e7d32',lw=1.5,z=4)
R(45.2,-5.2,49.2,-1.2,'#8fd694',ec='#2e7d32',lw=1.5,z=4.5)
ax.text(47.6,-6.2,'1층 연결 복도 3.0 m · 만나는 곳 4×4 m',ha='center',fontsize=7.5,color='#1b5e20',zorder=9,bbox=dict(fc='white',ec='none',pad=.2))
for xx in (41.5,53.8): R(xx-.25,-4.9,xx+.25,-1.5,'#c62828',ec='none',z=5)
ax.text(47.6,0.6,'양 끝 방화문(빨강)',ha='center',fontsize=7,color='#b71c1c',zorder=9)
R(56,41.5,80,46,'#2e9b4a',ec='none',t='집결지③ (벽에서 1.5m+, 트럭 길 밖)',fs=7.5,tc='w',z=3)
R(54,40,115.2,47.6,'#eeeeee',ec='none',z=1); R(82,40.8,115.2,47.4,'#9e9e9e',ec='none',t='남쪽 소방차 길 6 m',fs=8,tc='w',z=2)
ax.annotate('',xy=(47,40.5),xytext=(47,46.8),arrowprops=dict(arrowstyle='->',color='#2e7d32',lw=2),zorder=9)
ax.text(47,57,'사람: 정문·큰길 보도 → 지붕 보행로 → 2동 서쪽 문 / 1공장 → 복지동 → 1층 연결 복도 → 2동',ha='center',fontsize=9,color='#1b5e20')
ax.text(-36,-43,'2동 배치 설계 초안 — 실제 시뮬 좌표(x 오른쪽, z 아래, 단위 m) · 2026-12-10',fontsize=13,ha='left')
ax.text(-36,61,'규칙 반영: 방화 간격 10 m+, 트럭 마당 35 m, 도크 6, 소방차 길(북·남·동), 지붕 보행로 2.4 m(차 길과 안 만남), 통로 한 칸 넓게, 배터리 충전실·기사 대기실',fontsize=9.5,ha='left',color='#333')
plt.savefig('/home/claude/draw/2동_배치_초안.png',bbox_inches='tight',facecolor='white')
