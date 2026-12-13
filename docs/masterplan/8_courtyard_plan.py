# 8_courtyard_plan.py — 중정(마당) 중심 최종 배치 초안 (2026-12-10, 추정)
# 좌표 = 시뮬 그대로 (x 오른쪽=동, z 아래=남, 단위 m). 그림은 북쪽(-z)이 위.
# 이미 지은 것(회색 테두리 굵게): 1공장·복지동·출입동·사무동·복지관·2동·트럭 마당·주차장②(짓는 중)·큰길 — 안 옮김.
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fm.fontManager.addfont(fp); plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
OUT='/home/claude/factory-sim/docs/masterplan/8_courtyard_plan.png'

fig,ax=plt.subplots(figsize=(15,15.5),dpi=110)
ax.set_xlim(-112,170); ax.set_ylim(112,-182); ax.set_aspect('equal'); ax.axis('off')

def R(x0,z0,x1,z1,fc,ec='#555',lw=1.2,ls='-',t='',fs=10,tc='#222',z=2,a=1):
    ax.add_patch(Rectangle((x0,z0),x1-x0,z1-z0,fc=fc,ec=ec,lw=lw,ls=ls,zorder=z,alpha=a))
    if t: ax.text((x0+x1)/2,(z0+z1)/2,t,ha='center',va='center',fontsize=fs,color=tc,zorder=z+5,linespacing=1.2)
def T(x,z,t,fs=8,c='#222',z_=12,bg=True,**k):
    ax.text(x,z,t,fontsize=fs,color=c,zorder=z_,ha=k.pop('ha','center'),va=k.pop('va','center'),
            bbox=dict(fc='white',ec='none',pad=.15,alpha=.85) if bg else None,**k)
def path(pts,c='#2e7d32',lw=2.2,ls='-',z=9):
    xs=[p[0] for p in pts]; zs=[p[1] for p in pts]; ax.plot(xs,zs,color=c,lw=lw,ls=ls,zorder=z,solid_capstyle='round')
def plen(pts): return sum(abs(a[0]-b[0])+abs(a[1]-b[1]) for a,b in zip(pts,pts[1:]))

# ---------- 땅 ----------
SITE=(-104,-166,160,47.6)
R(-112,-182,170,47.6,'#f4f6ef',ec='none',z=0)
R(*SITE,'#eef2e6',ec='#c62828',ls=(0,(5,3)),lw=1.4,z=0.3)
T(-100,-170,'새 최종 부지 경계 (x -104~160, z -166~47.6 ≈ 56,400㎡)',fs=8.5,c='#b71c1c',ha='left')
# 큰길
R(-112,47.6,170,52.4,'#6b6f76',ec='none',z=1)
for x in range(-110,168,10): ax.plot([x,x+5],[50,50],color='w',lw=1.2,zorder=2)
ax.text(-20,50,'큰길 (시내버스·통근버스)',fontsize=9,color='w',ha='center',va='center',zorder=12,bbox=dict(fc='#6b6f76',ec='none',pad=.3))

# ---------- 바깥 둘레 차 길 (트럭·견인차·소방) ----------
ROAD='#8a8f96'
R(-60,-166,160,-158,ROAD,ec='none',z=1); T(60,-162,'북쪽 순환로 8 m (트럭·소방) — 사람 안 다님',fs=8.5,c='w',bg=False)
R(152,-166,160,47.6,ROAD,ec='none',z=1); ax.text(156,-100,'동\n쪽\n길\n8m\n(트럭\n·\n소방)',ha='center',va='center',fontsize=7.5,color='w',zorder=6)
R(-104,-125,-98,47.6,'#a3a8af',ec='none',z=1); ax.text(-101,-10,'서\n쪽\n길\n6m\n(승용차\n·\n소방)',ha='center',va='center',fontsize=7,color='w',zorder=6)
R(-104,43,-98,47.6,'#455a64',ec='none',z=3)
T(-101,40,'서쪽 차문(차단기)',fs=6.5,c='#263238')
ax.plot([-98,-98],[-125,-158],color='#c62828',lw=2.5,zorder=6); T(-90,-140,'차단기\n(트럭 못 들어옴)',fs=6.5,c='#b71c1c')
R(-98,-166,-60,-158,'#a3a8af',ec='none',z=1)

# ---------- 이미 있는 것 (그대로) ----------
EX=dict(ec='#37474f',lw=2.2)
R(-33,-23,33,23,'#d9dde3',t='1공장 (기존)\n식당: 남쪽 복지관',fs=12,**EX)
R(33.2,-23,41.3,23,'#cfd4db',t='복\n지\n동',fs=8,**EX)
R(-31,23.2,-8.5,35.2,'#dfe3e8',t='출입동',fs=8,**EX)
R(-46,25,-34,35.4,'#e3d2f7',t='사무동',fs=7.5,**EX)
R(-31,35.4,-14.6,45.4,'#ffd8a8',**EX); R(-64,35.4,-52,45.4,'#ffd8a8',**EX)
R(-64,28.4,-14.6,45.4,'none',ec='#e07b00',lw=1.2,ls='--',z=3)
T(-40,41,'복지관(기존)·식당 140석',fs=6.5,c='#8a4b00')
R(-46.6,-24.4,-33.4,24.8,'#b0b6be',ec='#777',z=1); ax.text(-40,0,'사\n무\n동\n주\n차\n장',ha='center',va='center',fontsize=7,color='w',zorder=6)
R(-51.4,-2,-46.6,47.6,'#a3a8af',ec='none',z=1); ax.text(-49,-6,'진입로',fontsize=6,ha='center',color='#333',zorder=6)
R(5.5,23.6,11,35.6,'#cfd8dc',t='경\n비',fs=6.5,**EX)
R(14,24,29.4,47,'#b9bec6',ec='none',t='1공장\n입출고',fs=7,z=1)
R(29.4,32.4,41.6,47,'#ffcdd2',ec='#c62828',t='소방\n전용',fs=6.5,tc='#b71c1c',z=1)
R(54,-26,114,40,'#c7dcf5',t='2동 조립·출하동 (기존)\n60×66',fs=12,tc='#0d47a1',ec='#1e5bb8',lw=2.4)
R(115.2,-26,150,44,'#b0b6be',ec='none',t='트럭 마당\n도크 6',fs=9,tc='w',z=1)
for i in range(6): R(113.6,-14+i*9,115.2,-10+i*9,'#0d47a1',ec='none',z=4)
R(136,44,150,47.6,'#455a64',ec='none',t='트럭문',fs=6.5,tc='w',z=3)
R(56,41.5,80,46,'#2e9b4a',ec='none',t='집결지③',fs=7,tc='w',z=3)
R(-96,-20,-66,26,'#9aa0a8',ec='#555',ls='--',t='주차장②\n(지금 짓는 중)\n약 70면\n※ 칸 좌표는\n담당 작업 확인',fs=8,tc='w',z=2)
# 지붕 보행로(기존) + 1층 연결 복도(기존)
R(46,-20,48.4,40,'#a5d6a7',ec='#2e7d32',z=3)
R(41.3,-4.7,54,-1.7,'#8fd694',ec='#2e7d32',lw=1.2,z=4)

# ---------- 새로 짓는 것 ----------
NEW=dict(ec='#d9771a',lw=2)
PR=(-23,-128,42,-68); WD=(54,-128,114,-68)
R(*PR,'#fde0bf',t='프레스동 (새)\n65 × 60\n코일 600t·800t',fs=12,**NEW)
R(*WD,'#fde0bf',t='용접동 (새)\n60 × 60\n로봇 셀 8→16',fs=12,**NEW)
R(42,-112,54,-96,'#fbc995',t='연결\n동①',fs=7,**NEW)
for x in (42.2,53.8): R(x-.4,-112,x+.4,-96,'#c62828',ec='none',z=5)
R(100,-68,108,-26,'#fbc995',ec='#d9771a',lw=1.5,ls='-',z=4)
# 중정
CY=(-23,-64,98,-27)
R(*CY,'#cfe8c0',ec='#4caf50',lw=1.5,z=1.5)
# 지붕 보행로 고리 (중정 둘레)
for seg in [(-23,-66.5,98,-64),(-23,-29.5,46,-27),(56,-29.5,98,-27),(-23,-66.5,-20.5,-27),(95.5,-66.5,98,-27)]:
    R(*seg,'#a5d6a7',ec='#2e7d32',lw=.8,z=3)
R(46,-27,48.4,-20,'#a5d6a7',ec='#2e7d32',lw=.8,z=3)   # 기존 지붕 보행로를 북쪽으로 이음
T(37,-68.5,'중정 둘레 지붕 보행로 2.4 m (초록 아치 지붕)',fs=7,c='#1b5e20')
# 허브
HB=(4,-50,44,-36)
R(*HB,'#ffe0b2',ec='#e65100',lw=2.4,t='복지 허브 (새, 2층)\n1층 식당 120석 + 분식·카페 24석\n2층 휴게(남·여)·응급처치실·화장실',fs=7.3,z=6)
# 중정 안 쉼터
for (x,z) in [(-10,-55),(-8,-40),(58,-55),(72,-40),(86,-56),(30,-58),(-15,-33),(88,-33)]:
    ax.add_patch(Circle((x,z),3.2,fc='#66bb6a',ec='#2e7d32',lw=.8,zorder=4))
R(60,-48,84,-36,'#fff9c4',ec='#f9a825',lw=1,ls='--',z=4)
T(72,-42,'그늘막·벤치',fs=7,c='#8d6e00',bg=False)
R(-14,-52,0,-42,'#fff9c4',ec='#f9a825',lw=1,ls='--',z=4); T(-7,-47,'벤치',fs=7,c='#8d6e00',bg=False)
T(72,-58.5,'중정(마당 쉼터) · 잔디 = 집결지①',fs=9,c='#1b5e20')
# 코일 마당·유틸
R(-23,-158,42,-130,'#b9bec6',ec='none',z=1); ax.add_patch(Circle((9.5,-144),14,fc='none',ec='#455a64',ls='--',lw=1,zorder=3))
T(9.5,-144,'코일 입고 마당\n트럭 회차 지름 30 m',fs=8,c='#263238')
R(-60,-156,-34,-132,'#c9b597',t='스크랩장',fs=8)
R(46,-158,70,-142,'#fde0bf',t='변전·컴프',fs=7.5,**NEW)
R(84,-158,100,-146,'#fde0bf',t='폐유\n폐수',fs=7,**NEW)
# 주차③, 기숙사
R(-96,-125,-66,-75,'#9aa0a8',ec='#555',t='주차장③ (새)\n약 60면\n프레스·용접\n2교대',fs=8,tc='w')
R(-98,-102,-96,-98,'#a3a8af',ec='none',z=1)
R(-96,30,-71,45,'#f8bbd0',ec='#c2185b',lw=2,t='기숙사 4층\n60명',fs=8.5,tc='#880e4f',z=4)
T(-83.5,27.5,'↑ 프레스동에서 약 110 m',fs=6.5,c='#880e4f')
# 다음에 키울 땅
R(-55,-128,-26,-72,'none',ec='#6d4c41',lw=1.6,ls=(0,(4,3)),z=3,t='다음에\n키울 땅 (b)\n프레스동\n서쪽 늘림\n≈1,600㎡',fs=7.5,tc='#6d4c41')
R(118,-128,148,-68,'none',ec='#6d4c41',lw=1.6,ls=(0,(4,3)),z=3,t='다음에\n키울 땅 (a)\n용접동\n동쪽 늘림\n≈1,800㎡',fs=7.5,tc='#6d4c41')
R(-96,-70,-60,-26,'none',ec='#6d4c41',lw=1.2,ls=(0,(4,3)),z=3,t='빈 땅 (c)\n≈1,600㎡',fs=7.5,tc='#6d4c41')
# 흡연
for (x,z,l) in [(-50,-48,'흡연①'),(132,-50,'흡연②')]:
    T(x,z,l,fs=7.5,c='#424242',bg=False); ax.add_patch(Rectangle((x-6,z-3),12,6,fc='#e0e0e0',ec='#757575',zorder=3))
# 비상 소방 진입 (평소 볼라드)
R(-98,-38,-23,-32,'none',ec='#c62828',lw=1.2,ls=(0,(2,2)),z=3)
T(-62,-35,'비상 소방 진입 6 m (잔디블록·평소 볼라드, 사람 길)',fs=6.5,c='#b71c1c')

# ---------- 물건 흐름 ----------
def arr(a,b,c='#d81b60',lw=2.6,rad=0):
    ax.annotate('',xy=b,xytext=a,arrowprops=dict(arrowstyle='-|>',color=c,lw=lw,connectionstyle=f'arc3,rad={rad}',mutation_scale=16),zorder=11)
arr((9.5,-133),(9.5,-115)); arr((30,-104),(68,-104)); arr((104,-75),(104,-30)); arr((112,8),(124,8))
T(-14,-121,'① 코일 입고',fs=8,c='#d81b60'); T(48,-118,'② 프레스→용접',fs=7.5,c='#d81b60')
T(126,-36,'③ 용접→2동\n연결동② = 2층\n컨베이어 다리',fs=7.5,c='#d81b60'); T(134,15,'④ 출하',fs=8,c='#d81b60')

# ---------- 사람 길 · 거리 ----------
G='#1b5e20'
P_press=[(10,-68),(10,-60),(24,-60),(24,-50)]
P_weld=[(75,-68),(75,-60),(50,-60),(50,-43),(44,-43)]
P_2dong=[(54,-15),(47.2,-15),(47.2,-31),(44,-31),(44,-40)]
P_1f=[(0,-23),(0,-31),(24,-31),(24,-36)]
for p in (P_press,P_weld,P_2dong,P_1f): path(p,c='#00897b',lw=2.4,ls=(0,(1,1.2)),z=10)
d=dict(press=plen(P_press),weld=plen(P_weld),d2=plen(P_2dong),f1=plen(P_1f))
T(-2,-64.5,f"프레스동 문→식당 {d['press']:.0f} m",fs=7.5,c='#00695c')
T(76,-63,f"용접동 문→식당 {d['weld']:.0f} m",fs=7.5,c='#00695c')
T(64,-21,f"2동 문→식당 {d['d2']:.0f} m",fs=7.5,c='#00695c')
T(-14,-26,f"1공장 북문(새)→허브 {d['f1']:.0f} m",fs=7.5,c='#00695c')
for (x,z) in [(10,-68),(75,-68),(54,-15),(0,-23),(-10,-68),(95,-68)]:
    R(x-1.6,z-1.0,x+1.6,z+1.0,'#43a047',ec='#1b5e20',lw=.8,z=8)
# 주차장 → 동
P_p3=[(-66,-100),(-55,-100),(-55,-70),(-23,-70),(-10,-68)]
path(P_p3,c='#5e35b1',lw=1.8,ls='--')
T(-75,-70,f"주차③→프레스 {plen(P_p3):.0f} m",fs=7,c='#4527a0')

# ---------- 제목·범례 ----------
ax.text(-110,-178,'공장 최종(연매출 500억) 새 배치 초안 — 가운데 중정(마당) 중심 · 2026-12-10 (추정, 승인 전)',fontsize=14,ha='left',zorder=20)
ax.plot([110,160],[-174,-174],color='k',lw=3,zorder=20); ax.text(135,-177,'50 m',ha='center',fontsize=9,zorder=20)
ax.annotate('북',xy=(166,-181),xytext=(166,-170),ha='center',fontsize=11,arrowprops=dict(arrowstyle='-|>',color='k'),zorder=20)
notes=[
 '굵은 회색 테두리 = 이미 지은 것(안 옮김) · 주황 = 새로 짓는 것 · 갈색 점선 = 다음에 키울 땅 · 좌표는 시뮬 그대로(m)',
 '빨간 화살표 = 물건 한 방향: ① 코일 입고(북) → 프레스동 → ② 연결동① → 용접동 → ③ 2층 컨베이어 다리 → 2동 → ④ 동쪽 도크 출하',
 '사람 = 중정·지붕 보행로만(초록), 차 = 바깥 둘레만(회색). 트럭·견인차·지게차 길을 건너는 사람 길 = 0곳',
 '  사람이 건너는 곳: 승용차 길 2곳(기존 사무동 진입로 횡단보도 · 서쪽 차문 앞 보도) + 비상 소방 진입 1곳(평소 볼라드로 닫힘)',
 '청록 점선 = 동 출입문 → 식당까지 사람 길(모두 100 m 안, 1.1 m/s로 1분 안). 1공장·사무는 남쪽 복지관 식당, 프레스·용접·2동은 허브 식당',
 '건물 사이: 허브↔1공장 13 m · 허브↔2동 14 m · 프레스↔용접 12 m(연결동① 양 끝 방화셔터) · 모두 10 m 이상',
 '소방: 북·동 8 m + 서 6 m + 큰길 = 한 바퀴. 동마다 바깥 두 면에 소방차가 닿음, 중정은 서쪽 비상 진입으로',
 '집결지: ① 중정 잔디(벽에서 15 m+) · ② 서쪽 빈 땅(c) · ③ 2동 남쪽(기존) — 불난 동 쪽이면 다른 곳으로 · 흡연 2곳 = 건물·중정에서 10 m+',
 '주의: 주차장② 자리·크기는 지금 짓는 작업 기준으로 다시 맞춰야 함. 1공장 북문은 벽에 문만 새로 냄(확인 필요). 2동 그림의 북쪽 공장 안 도로(z -34~-26)는 안 만들고 중정으로 씀.',
]
ax.text(-110,58,'\n'.join(notes),fontsize=9,va='top',ha='left',color='#333',linespacing=1.65,zorder=20)
plt.savefig(OUT,bbox_inches='tight',facecolor='white')
print(d, plen(P_p3))
