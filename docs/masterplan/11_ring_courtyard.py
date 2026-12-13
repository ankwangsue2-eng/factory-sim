import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch, Ellipse
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fm.fontManager.addfont(fp);plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
fig,ax=plt.subplots(figsize=(12,12.5));ax.set_aspect('equal');ax.axis('off')
def R(x,y,w,h,c,t='',ec='#333',fs=12,lw=2,ls='-'):
    ax.add_patch(Rectangle((x,y),w,h,fc=c,ec=ec,lw=lw,ls=ls))
    if t:ax.text(x+w/2,y+h/2,t,ha='center',va='center',fontsize=fs)
ax.add_patch(Rectangle((-10,-10),280,270,fc='#eef2e6',ec='#c62828',lw=2,ls='--'))
for (x,y,w,h) in [(0,242,260,8),(0,0,8,250),(252,0,8,250)]:ax.add_patch(Rectangle((x,y),w,h,fc='#8d939a',ec='none'))
ax.text(130,246,'바깥 순환로 8 m (트럭·지게차·소방) — 사람 안 다님',ha='center',va='center',color='w',fontsize=10)
# ring buildings (connected)
R(40,180,90,55,'#fde0c0','프레스동 (북, 높음)\n65×55')
R(130,180,90,55,'#fde0c0','용접동 (북, 높음)\n로봇 셀')
R(160,60,60,120,'#c5dcf5','조립·출하동 = 2동\n(동)',ec='#1e5aa8')
R(40,60,55,120,'#ffd8a8','복지관·사무동\n(서, 3층)\n탈의·교육·사무')
R(40,20,70,40,'#d9dde2','1공장 (남, 낮음)')
R(150,20,70,40,'#d9dde2','출하 사무·검수\n(남, 낮음)')
# corner links
for (x,y) in [(95,180),(155,180)]:pass
# courtyard
R(95,60,65,120,'#cfe8c4','',ec='#2e7d32',lw=3)
ax.text(127.5,165,'가운데 큰 중정',ha='center',fontsize=15)
ax.text(127.5,152,'잔디·나무·벤치·그늘막',ha='center',fontsize=10)
R(108,100,40,28,'#ffe0b2','복지 허브\n식당·카페·휴게',ec='#e65100',fs=10)
for (x,y) in [(102,75),(152,75),(102,140),(152,140)]:ax.add_patch(Ellipse((x,y),9,9,fc='#66bb6a',ec='none'))
ax.text(127.5,85,'집결지 겸 쉼터',ha='center',fontsize=10,color='#2e7d32')
# south opening
R(110,20,40,40,'#e8f5e9','',ec='#2e7d32',lw=2,ls='--')
ax.text(130,40,'남쪽 열림\n(정문 → 중정)',ha='center',va='center',fontsize=10,color='#2e7d32')
ax.add_patch(FancyArrowPatch((130,8),(130,58),arrowstyle='-|>',mutation_scale=20,color='#2e7d32',lw=3))
# outside
R(-5,90,35,140,'#b0b6bc','주차장\n(서쪽 바깥)')
R(225,60,25,170,'#d9cfc0','트럭 마당\n도크',fs=10)
R(-5,20,35,60,'#b0b6bc','주차·버스\n승하차',fs=10)
# flow
for a,b in [((110,207),(150,207)),((190,180),(190,170)),((220,120),(240,120))]:
    ax.add_patch(FancyArrowPatch(a,b,arrowstyle='-|>',mutation_scale=22,color='#d81b60',lw=3))
ax.add_patch(Rectangle((-10,-26),280,12,fc='#6b6f74',ec='none'));ax.text(130,-20,'큰길 · 정문',ha='center',va='center',color='w',fontsize=13)
ax.set_title('공장 최종 배치 초안 — JYP 신사옥처럼 건물이 중정을 둘러싼 링 모양 (추정)',fontsize=15)
ax.text(-8,-45,'· 북쪽은 높은 공장동(프레스·용접), 남쪽은 낮은 동 + 열린 입구 → 햇빛·바람이 중정으로 (JYP안: 남쪽을 낮춰 중정을 엶)\n· 사람은 중정 안으로만, 차는 링 바깥 순환로로만 → 사람·차 안 만남 · 빨간 화살표 = 물건 흐름(프레스 → 용접 → 2동 → 도크)\n· 건물끼리 붙어 있어 비 맞지 않고 이동(코너는 연결동·방화셔터)',fontsize=10.5)
ax.set_xlim(-15,275);ax.set_ylim(-60,262)
plt.savefig('jyp.png',dpi=105,bbox_inches='tight')
