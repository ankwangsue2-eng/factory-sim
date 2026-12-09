import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fm.fontManager.addfont(fp); plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
W,H=227,174
fig,ax=plt.subplots(figsize=(13,12.5),dpi=110)
ax.set_xlim(-30,W+12);ax.set_ylim(H+30,-22);ax.set_aspect('equal');ax.axis('off')
def R(x0,y0,x1,y1,fc,ec='#555',lw=1.2,ls='-',txt='',fs=11,tc='#222',z=2,a=1):
    ax.add_patch(Rectangle((x0,y0),x1-x0,y1-y0,fc=fc,ec=ec,lw=lw,ls=ls,zorder=z,alpha=a))
    if txt: ax.text((x0+x1)/2,(y0+y1)/2,txt,ha='center',va='center',fontsize=fs,color=tc,zorder=z+5,linespacing=1.25)
# ground & new land
R(-28,-20,W+10,H,'#eef2e6',ec='none',z=0)
R(-28,-20,0,H,'#f6ecd2',ec='#b08a3a',ls='--',lw=1.5,z=0.5)
ax.text(-14,8,'새로 사는\n서쪽 땅',ha='center',fontsize=9,color='#8a6a20',zorder=9)
# main road south
R(-30,H,W+12,H+14,'#6b6f76',ec='none',z=1)
for x in range(-28,W+10,10): ax.plot([x,x+5],[H+7,H+7],color='w',lw=1.5,zorder=2)
ax.text(W/2-10,H+11.5,'큰길 (시내버스)',ha='center',color='w',fontsize=11,zorder=3)
# bus stops
for x,lab in [(150,'시내버스\n정류장'),(150,'')]:
    pass
R(140,H+0.5,158,H+3,'#1e88e5',ec='#0d47a1',z=3); ax.text(149,H+20,'시내버스 정류장(길 양쪽)',ha='center',fontsize=9,color='#0d47a1')
R(140,H+11,158,H+13.5,'#1e88e5',ec='#0d47a1',z=3)
# site roads
R(0,0,W,6,'#8a8f96',ec='none',z=1); ax.text(W/2,3.4,'북쪽 순환도로 (트럭·소방)',ha='center',va='center',color='w',fontsize=10,zorder=3)
R(0,0,6,H,'#8a8f96',ec='none',z=1); ax.text(3,40,'소\n방\n순\n환\n로',ha='center',va='center',color='w',fontsize=9,zorder=3)
R(W-6,0,W,H,'#8a8f96',ec='none',z=1); ax.text(W-3,40,'트\n럭\n길',ha='center',va='center',color='w',fontsize=9,zorder=3)
ax.add_patch(Rectangle((-1,-1),W+2,H+1,fc='none',ec='#c62828',ls=(0,(4,3)),lw=1.3,zorder=4))
# buildings
R(45,103,110,148,'#d9dde3',txt='1공장\n(기존)',fs=14)
R(111,103,118,148,'#cfd4db',txt='복\n지\n동',fs=9)
R(129,93,189,166,'#c7dcf5',ec='#1e5bb8',lw=1.6,txt='조립·출하동\n(2단계)',fs=14)
R(189,93,W-6,170,'#b9bec6',ec='none',txt='입고·출하\n마당\n도크 6',fs=10)
R(33,22,97,81,'#fde0bf',ec='#d9771a',lw=1.6,txt='프레스동\n(3단계)',fs=13)
R(109,22,169,81,'#fde0bf',ec='#d9771a',lw=1.6,txt='용접동\n(3~4단계)',fs=13)
R(97,46,109,58,'#fbc995',ec='#d9771a',txt='연결',fs=8)
R(150,81,165,93,'#fbc995',ec='#d9771a',txt='연결',fs=8)
R(43,89,129,97,'#d8b98c',ec='none',txt='공장 안 도로 (견인차·지게차 전용)',fs=9)
R(10,10,30,21,'#b9bec6',txt='트럭 회차',fs=9)
R(67,10,95,21,'#c9b597',txt='스크랩장',fs=9)
R(10,27,23,44,'#fde0bf',ec='#d9771a',txt='변전\n컴프',fs=8)
R(10,50,23,60,'#fde0bf',ec='#d9771a',txt='폐유\n폐수',fs=8)
R(172,47,202,66,'#2e9b4a',ec='none',txt='집결지②',fs=10,tc='w')

# 1공장 연결: 2층 보행다리(1공장↔프레스동), 제품 흐름(견인차, 공장 안 도로)
R(74,81,80,103,'#cdeccf',ec='#43a047',z=3); ax.text(82,92,'',fontsize=1)
ax.text(66,85,'2층 보행다리',ha='center',va='center',fontsize=7.5,color='#1b5e20',zorder=9)
ax.annotate('',xy=(130,95),xytext=(100,102),arrowprops=dict(arrowstyle='->',color='#d81b60',lw=2.2),zorder=8)
ax.text(100,106.5,'제품(견인차)',fontsize=7.5,color='#d81b60',zorder=9)
ax.annotate('',xy=(115,40),xytext=(85,40),arrowprops=dict(arrowstyle='->',color='#d81b60',lw=2.2),zorder=8)
ax.annotate('',xy=(160,95),xytext=(160,70),arrowprops=dict(arrowstyle='->',color='#d81b60',lw=2.2),zorder=8)

# parking west (bigger, north end gate)
R(-20,30,-4,126,'#9aa0a8',ec='#555',txt='직원\n주차장\n(서쪽)\n약 100대',fs=10.5,tc='w')
R(-28,30,-21,174,'#7d828a',ec='none',z=1)
ax.text(-24.5,100,'주\n차\n장\n진\n입\n로',ha='center',va='center',fontsize=7.5,color='w',zorder=9)
R(8,66,28,146,'#9aa0a8',ec='#555',txt='주차장\n70대',fs=10,tc='w')
# staff back gate
R(-4,34,8,40,'#43a047',ec='#1b5e20',z=6); ax.text(-1,27,'직원 후문(사람만)\n경비·출근 확인',ha='center',fontsize=8.5,color='#1b5e20',zorder=9)
# south side: office, rest, welfare annex
R(33,150,45,162,'#e3d2f7',ec='#7b3fbf',txt='사무',fs=9)
R(33,162,45,171,'#e3d2f7',ec='#7b3fbf',ls='--',txt='사무 증축',fs=7.5)
R(47,149,69,160,'#d9dde3',txt='큰 휴게실\n(옛 식당)',fs=8)
R(84,152,106,171,'#ffd8a8',ec='#e07b00',lw=2,txt='복지 신관\n3층',fs=10)
R(48,162,63,172,'#2e9b4a',ec='none',txt='집결지①',fs=8,tc='w')
R(131,167,155,172.5,'#2e9b4a',ec='none',txt='집결지③',fs=8,tc='w')
R(120,104,127,171,'#cdeccf',ec='#43a047',txt='',z=2)
R(118,123.5,129,129,'#8fd694',ec='#2e7d32',lw=1.4,txt='',z=6)
ax.text(123.5,121.5,'1층 연결 복도',ha='center',va='center',fontsize=6.5,color='#1b5e20',zorder=9,bbox=dict(fc='white',ec='none',pad=.2))
ax.text(123.5,147,'지\n붕\n보\n행\n로',ha='center',va='center',fontsize=8,color='#1b5e20',zorder=9)
# main gate & bus bay
R(70,166,82,174,'#455a64',ec='none',txt='정문',fs=9,tc='w',z=5)
R(-2,166,30,173,'#ffe082',ec='#f9a825',txt='통근버스 승하차장(지붕)',fs=8,z=5)
R(30,168,33,173,'#bbb',ec='#888',z=5); ax.text(31.5,164,'자전거',fontsize=7,ha='center')
R(200,170,214,174,'#455a64',ec='none',txt='트럭문',fs=8,tc='w',z=5)
# dormitory
R(-20,143,-3,165,'#f8bbd0',ec='#c2185b',lw=2.2,txt='기숙사\n4층\n60명',fs=10,tc='#880e4f',z=6)
R(-20,130,-3,142,'#f3e5f5',ec='#c2185b',ls='--',txt='마당\n쉼터',fs=7.5,z=6)
ax.plot([-3,-3,84],[160,175.5,175.5],color='#c2185b',lw=1.8,ls='--',zorder=8)
# smoking
for x,y in [(150,12),(-15,120)]:
    ax.text(x,y,'흡연',fontsize=8,color='#555',bbox=dict(fc='#e0e0e0',ec='#999',boxstyle='round,pad=.2'),zorder=9)
# scale & north
ax.plot([170,220],[-14,-14],color='k',lw=3); ax.text(195,-17,'50 m',ha='center',fontsize=9)
ax.annotate('북',xy=(225,-19),xytext=(225,-8),ha='center',fontsize=11,arrowprops=dict(arrowstyle='-|>',color='k'))
ax.text(-28,-17,'공장 최종(연매출 500억) 배치도 — 기숙사·출입문·버스 추가안 (2026-12-09 밤, 추정)',fontsize=13.5,ha='left')
# legend notes
notes=['분홍 = 기숙사(새로 추가) · 연노랑 = 새로 사는 서쪽 땅','초록 네모 = 직원 후문(사람만) · 노랑 = 통근버스 승하차장','트럭은 동쪽 트럭문·마당만, 직원 차는 서쪽 주차장만 → 사람·차 안 섞임','기숙사: 프레스동(소음)에서 약 80 m 떨어진 남서쪽, 큰길에서 바로 드나듦','분홍 점선 = 기숙사 → 식당 걷는 길(약 90 m, 1분 반) · 복지 신관 = 식당80·탈의·샤워·보건·교육','기숙사 땅은 새로 사서 빚 장부에 올림(공짜 아님)','빨간 화살표 = 제품 흐름(1공장 → 조립·출하동은 공장 안 도로로 견인차) · 연초록 = 사람 길(2층 다리·지붕 통로·1공장↔조립동 1층 연결 복도)']
for i,n in enumerate(notes): ax.text(-28,H+24+i*0*0+0,'' ,fontsize=1)
ax.text(-28,H+27,'\n'.join(notes),fontsize=9.5,va='top',color='#333',linespacing=1.6)
ax.set_ylim(H+46,-22)
plt.savefig('/home/claude/draw/공장_최종배치_기숙사안.png',bbox_inches='tight',facecolor='white')
