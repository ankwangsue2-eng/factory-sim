# 9_compare.py — 지금안(5_final_dorm_draft) vs 새 중정안(8_courtyard_plan) 비교표 + 짓는 순서 (2026-12-10, 추정)
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyBboxPatch
from matplotlib import font_manager as fm
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fm.fontManager.addfont(fp); plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
OUT='/home/claude/factory-sim/docs/masterplan/9_compare.png'

# ---- 숫자 (근거는 COURTYARD.md) ----
U_LAND=40e4; U_STEEL=110e4; U_WELF=120e4           # PLAN.md 단가(원/㎡)
old_site=227*174+28*194                             # 5번 그림 부지 상자 + 서쪽 띠
new_site=(160+104)*(47.6+166)                       # 8번 그림 부지 경계
d_land=new_site-old_site
hub=40*14*2; con1=12*16; con2=8*42; old_con=2*12*12; old_off=12*9
d_bld=hub*U_WELF+(con1+con2-old_con)*U_STEEL-old_off*U_WELF
eok=lambda w: w/1e8

rows=[
 ('식당까지 가장 먼 걸음\n(동 안 가장 먼 자리에서)','217 m (용접동, 3.5분)\n프레스 192 · 2동 165','약 151 m (용접동 구석, 2.3분)\n프레스 121 · 2동 146 · 1공장 99','좋아짐'),
 ('동 출입문 → 식당','그림에 숫자 없음\n(2층 다리 거쳐 감)','프레스 32 · 용접 56 · 2동 35 m\n1공장 북문→허브 37 m (모두 1분 안)','좋아짐'),
 ('사람 길이 차 길을 건너는 곳','4곳 (육교 2 + 땅 2)\n공장 안 도로 육교 2, 후문 앞 소방로,\n기숙사 길↔진입로','트럭·지게차·견인차 길 0곳\n승용차 길 2곳(횡단보도+차단기)\n+ 비상 소방 진입 1곳(평소 닫힘)','좋아짐'),
 ('2층 다리 오르내림\n(프레스·용접 사람 점심 왕복)','하루 2번 오르고 2번 내림\n(높이 약 5 m)','0번 (모두 1층 중정 길)','좋아짐'),
 ('새 건물 사이 거리\n(불 번짐 10 m)','프레스↔용접 12 · 용접↔2동 12\n프레스↔1공장 22 m','프레스↔용접 12 · 허브↔1공장 13\n허브↔2동 14 · 용접↔2동 42 m','같음(모두 10 m+)'),
 ('주차 → 동 걸음','서쪽 주차장→프레스 약 100 m\n주차장→2동 약 170 m','주차③→프레스 88 m\n주차장②→2동 약 165 m (2동은 버스·정문 쪽)','조금 좋아짐'),
 ('쉼터(마당) 넓이','기숙사 옆 작은 마당 약 200 ㎡','중정 약 3,900 ㎡ (허브 빼고)\n그늘막·벤치·나무, 집결지 겸용','좋아짐'),
 ('다음에 키울 빈 땅','거의 없음','약 5,000 ㎡ (용접 동쪽·프레스 서쪽·서쪽 빈 땅)','좋아짐'),
 ('부지 넓이','약 %s ㎡'%f'{old_site:,.0f}','약 %s ㎡ (+%s ㎡)'%(f'{new_site:,.0f}',f'{d_land:,.0f}'),'나빠짐'),
 ('더 드는 돈 (추정)','—','땅 +%.0f억 (㎡당 40만, 취득세 빼고)\n건물 +%.0f억 (허브 2층·연결동②, 사무 증축·연결 2개 뺌)\n2층 다리 2개·승강기는 안 지어도 됨(값 확인 필요)'%(eok(d_land*U_LAND),eok(d_bld)),'나빠짐\n합 약 +%.0f억'%(eok(d_land*U_LAND+d_bld))),
]
fig=plt.figure(figsize=(15,15),dpi=105)
ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,100); ax.set_ylim(100,0); ax.axis('off')
ax.text(2,2.5,'지금안(5번 그림) vs 새 중정안(8번 그림) — 비교 (2026-12-10, 숫자는 그림에서 잰 어림·추정)',fontsize=15,va='center')
cols=[(2,22),(22,49),(49,82),(82,98)]
hdr=['항목','지금안 (끼워 맞춘 모양)','새 안 (가운데 중정)','판단']
y=5; h0=3.2
for (x0,x1),t in zip(cols,hdr):
    ax.add_patch(Rectangle((x0,y),x1-x0,h0,fc='#37474f',ec='white')); ax.text((x0+x1)/2,y+h0/2,t,color='w',ha='center',va='center',fontsize=11)
y+=h0
for i,r in enumerate(rows):
    n=max(c.count('\n') for c in r)+1; h=1.9*n+1.4
    for j,((x0,x1),t) in enumerate(zip(cols,r)):
        fc='#fafafa' if i%2 else '#eef2f5'
        if j==3: fc={'좋':'#c8e6c9','같':'#fff9c4','조':'#dcedc8','나':'#ffcdd2'}[t[0]]
        ax.add_patch(Rectangle((x0,y),x1-x0,h,fc=fc,ec='white',lw=1.5))
        ax.text(x0+.8 if j<3 else (x0+x1)/2,y+h/2,t,ha='left' if j<3 else 'center',va='center',fontsize=9.6,linespacing=1.35)
    y+=h
ax.text(2,y+1.6,'줄이는 방법(선택): 중정 깊이 37 m → 25 m로 줄이면 부지 약 -3,200 ㎡(약 -13억). 걸음은 10 m쯤 줄고, 쉼터는 약 2,600 ㎡로 작아짐.',fontsize=10,color='#b71c1c')
# ---- 짓는 순서 (작은 그림) ----
y0=y+5
ax.text(2,y0,'짓는 순서 (새 안)',fontsize=13)
steps=[('지금 (이미)','1공장·복지동·출입동·사무동\n복지관·2동·트럭 마당\n주차장②(짓는 중)','#d9dde3'),
       ('3단계 앞쪽','북쪽 순환로·동쪽 길·서쪽 길\n코일 마당·변전·스크랩장\n프레스동 + 연결동①\n복지 허브 + 중정 남쪽 절반\n주차장③ · 기숙사(광수 결정: 3단계와 함께)','#fde0bf'),
       ('3단계 뒤쪽','용접동 + 연결동②(2층 컨베이어)\n중정 나머지·지붕 보행로 고리\n폐유·폐수 창고\n2교대 시작','#ffe0b2'),
       ('4단계','코일 3라인째·로봇 셀 16\n조립 5라인째\n허브 2층 현장 사무실(사무동 증축 대신)\n다음: 빈 땅 (a)(b)(c)','#c8e6c9')]
w=23; x=2
for i,(t,b,c) in enumerate(steps):
    ax.add_patch(FancyBboxPatch((x,y0+2),w-2,16,boxstyle='round,pad=.3',fc=c,ec='#555'))
    ax.text(x+(w-2)/2,y0+4,t,ha='center',va='center',fontsize=11.5)
    ax.text(x+(w-2)/2,y0+11,b,ha='center',va='center',fontsize=9.2,linespacing=1.45)
    if i<3: ax.annotate('',xy=(x+w+.2,y0+10),xytext=(x+w-2.2,y0+10),arrowprops=dict(arrowstyle='-|>',color='#d81b60',lw=2))
    x+=w+1.5
plt.savefig(OUT,bbox_inches='tight',facecolor='white')
print(old_site,new_site,d_land,eok(d_land*U_LAND),eok(d_bld))
