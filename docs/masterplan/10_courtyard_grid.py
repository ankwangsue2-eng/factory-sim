import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fm.fontManager.addfont(fp);plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
fig,ax=plt.subplots(figsize=(12,12));ax.set_aspect('equal');ax.axis('off')
def R(x,y,w,h,c,t,ec='#333',fs=13,ls='-'):
    ax.add_patch(Rectangle((x,y),w,h,fc=c,ec=ec,lw=2,ls=ls));ax.text(x+w/2,y+h/2,t,ha='center',va='center',fontsize=fs)
# site & ring road
ax.add_patch(Rectangle((-10,-10),260,260,fc='#eef2e6',ec='#c62828',lw=2,ls='--'))
for (x,y,w,h) in [(0,0,240,8),(0,232,240,8),(0,0,8,240),(232,0,8,240)]:
    ax.add_patch(Rectangle((x,y),w,h,fc='#8d939a',ec='none'))
ax.text(120,236,'바깥 순환로 8 m (트럭·지게차·소방) — 사람 안 다님',ha='center',va='center',color='w',fontsize=11)
# courtyard
R(85,85,70,70,'#cfe8c4','',fs=14);ax.text(120,146,'가운데 중정',ha='center',fontsize=14);ax.text(120,93,'쉼터·잔디·집결지',ha='center',fontsize=11)
R(102,105,36,26,'#ffe0b2','복지 허브\n식당·카페·휴게\n보건·화장실',ec='#e65100',fs=11)
# ring walkway
ax.add_patch(Rectangle((78,78),84,84,fill=False,ec='#2e7d32',lw=4,ls=':'))
ax.text(120,80,'중정 둘레 지붕 보행로 (사람 길)',ha='center',fontsize=10,color='#2e7d32')
# buildings around (regular)
R(85,170,70,55,'#fde0c0','프레스동 (북)\n65×55')
R(170,170,55,55,'#fde0c0','용접동 (북동)')
R(170,85,55,70,'#c5dcf5','조립·출하동\n= 2동 (동)\n60×66',ec='#1e5aa8')
R(85,15,70,55,'#d9dde2','1공장 (남)\n66×46 기존 크기')
R(15,85,55,70,'#ffd8a8','복지관·사무동 (서)\n탈의·교육·사무')
R(15,170,55,55,'#b0b6bc','주차장 (북서)')
R(15,15,55,55,'#b0b6bc','주차장·버스 (남서)')
R(170,15,55,55,'#d9cfc0','출하 도크\n트럭 마당 (남동)')
# flow arrows
for a,b in [((155,210),(170,210)),((197,170),(197,155)),((225,120),(240,120))]:
    ax.add_patch(FancyArrowPatch(a,b,arrowstyle='-|>',mutation_scale=22,color='#d81b60',lw=3))
ax.add_patch(FancyArrowPatch((155,42),(170,42),arrowstyle='-|>',mutation_scale=22,color='#d81b60',lw=3))
ax.text(120,-18,'큰길',ha='center',fontsize=14)
ax.add_patch(Rectangle((-10,-26),260,12,fc='#6b6f74',ec='none'))
ax.set_title('공장 최종 배치 초안 — 가운데 중정 + 둘레에 공장 (규칙 배치, 추정)',fontsize=16)
ax.text(-8,-40,'빨간 화살표 = 물건 흐름: 프레스 → 용접 → 조립·출하동 → 도크 출하 / 1공장 → 도크 출하\n초록 점선 = 사람 길(중정 둘레) · 회색 = 차 길(바깥 순환로) — 사람과 차가 안 만남',fontsize=11)
ax.set_xlim(-15,255);ax.set_ylim(-45,255)
plt.savefig('plan.png',dpi=110,bbox_inches='tight')
