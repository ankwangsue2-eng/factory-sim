import json,math,numpy as np
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Polygon as MP,Rectangle,Circle,FancyArrowPatch
from shapely.geometry import Polygon,Point,LineString,box
fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
import os
if not os.path.exists(fp):fp='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
fm.fontManager.addfont(fp);plt.rcParams['font.family']=fm.FontProperties(fname=fp).get_name()
J=json.load(open('jyp.json'));O=J['outer'];I=J['inner'];CAP=J['cap']
R=json.load(open('calc.json'));F=json.load(open('flows.json'))
yard=json.load(open('yard.json'))['yard']
OUT='/home/claude/factory-sim/docs/dept/배수설계/'
def crossing(poly,g,west):
  pts=[p for p in poly]
  best=None
  for i in range(len(pts)):
    a=pts[i];b=pts[(i+1)%len(pts)]
    if (a[0]<40)!=west or (b[0]<40)!=west:continue
    if (a[2]-g)*(b[2]-g)<=0 and a[2]!=b[2]:
      t=(g-a[2])/(b[2]-a[2]);p=(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]))
      best=p
  return best
G=[38.9,47.3,55.7,64.1,72.5]
def base(ax,full):
  ax.add_patch(MP([(x,y) for x,y,h in O],closed=True,fc='#EFE9DD',ec='#555',lw=1.2))
  ax.add_patch(MP([(x,y) for x,y,h in I],closed=True,fc='#FFFFFF',ec='#555',lw=1.2))
  ax.set_aspect('equal')
# ---------- 1) 전체 ----------
fig,ax=plt.subplots(figsize=(13,15),dpi=110)
base(ax,True)
# ring height colouring
from scipy.spatial import cKDTree
H=np.array([[x,y,h] for x,y,h in O]+[[x,y,h] for x,y,h in CAP]);tr=cKDTree(H[:,:2])
po=Polygon([(x,y) for x,y,h in O]);pi=Polygon([(x,y) for x,y,h in I])
xs=np.arange(4,76,.5)+.25;ys=np.arange(-12,78,.5)+.25;X,Y=np.meshgrid(xs,ys)
import shapely
m=shapely.contains_xy(po,X,Y)&~shapely.contains_xy(pi,X,Y)
_,idx=tr.query(np.c_[X[m],Y[m]]);hh=H[idx,2]
sc=ax.scatter(X[m],Y[m],c=hh,s=3,marker='s',cmap='YlOrBr',vmin=34,vmax=77,zorder=1)
cb=fig.colorbar(sc,ax=ax,shrink=.35,pad=.01);cb.set_label('지붕 높이(m, 땅에서)')
ax.add_patch(MP([(x,y) for x,y,h in I],closed=True,fc='#FFFFFF',ec='#555',lw=1.2,zorder=2))
# deck
ax.text(40,72.5,'옥상 데크(평지붕 +79.7)\n644㎡ · 기울기 1/100\n루프드레인 D1~D4 (100A)',ha='center',va='center',fontsize=9,zorder=6,bbox=dict(fc='white',ec='#888',alpha=.85))
for i,(x,y) in enumerate([(14.5,69.5),(31,75.5),(49,75.5),(65.5,69.5)]):
  ax.add_patch(Circle((x,y),.9,fc='#1f5aa6',ec='k',zorder=7));ax.text(x,y-2.1,f'D{i+1}',ha='center',fontsize=8,zorder=7)
# gutters
for west in [True,False]:
  for k,g in enumerate(G):
    a=crossing(O,g,west);b=crossing(CAP,g,west)
    if a and b:
      ax.plot([a[0],b[0]],[a[1],b[1]],color='#c0392b',lw=4,zorder=5,solid_capstyle='butt')
      mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
      lab=f'G{k+1} +{g}'
      ax.text(mx+(-9 if west else 9),my,lab+'\n가로홈통 W300·16m',ha='center',va='center',fontsize=7.5,color='#c0392b',zorder=8,bbox=dict(fc='white',ec='none',alpha=.8))
      for t in (.25,.75):
        ax.add_patch(Circle((a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])),.55,fc='#1f5aa6',ec='k',zorder=9))
# G0 south box gutter along outer edge h<38.9
g0=[(x,y) for x,y,h in O if h<38.9]
g0.sort(key=lambda p:math.atan2(p[1]-14,p[0]-40))
ax.plot([p[0] for p in g0],[p[1] for p in g0],color='#8e44ad',lw=5,zorder=5)
ax.text(40,-16.5,'G0 남쪽 상자홈통(바깥 테두리 안쪽) 약 %.0f m · 출구 4개(125A)\n지붕 가장 낮은 곳 +34.7 — 두 팔 물이 여기서 만남'%sum(math.dist(g0[i],g0[i+1]) for i in range(len(g0)-1)),ha='center',fontsize=9,color='#8e44ad')
# flow arrows on arms (down toward south)
for west in [True,False]:
  s=-1 if west else 1
  for y in [66,52,40,28]:
    x=40+s*28
    ax.add_patch(FancyArrowPatch((x,y+4),(x,y-4),arrowstyle='-|>',mutation_scale=18,color='#2c3e50',zorder=6))
  for ang in [200,235]:
    a=math.radians(ang if west else 360-ang+180)
ax.add_patch(FancyArrowPatch((15,5),(22,-4),arrowstyle='-|>',mutation_scale=18,color='#2c3e50',zorder=6))
ax.add_patch(FancyArrowPatch((65,5),(58,-4),arrowstyle='-|>',mutation_scale=18,color='#2c3e50',zorder=6))
ax.text(-8,40,'서쪽 팔\n경사 12→82%\n(남쪽 낮고\n북쪽 높음)',ha='center',va='center',fontsize=9)
ax.text(88,40,'동쪽 팔\n(서쪽과\n거울 대칭)',ha='center',va='center',fontsize=9)
# courtyard zones simple
yp=MP(yard,closed=True,fc='#dfe9f3',ec='#2e86c1',lw=1,zorder=3);ax.add_patch(yp)
ax.add_patch(Rectangle((22.5,37.4),35,24.6,fc='#f6e2c8',ec='#a0522d',hatch='//',zorder=3))
ax.text(40,50,'테라스동 카페(4~7층 계단식)\n데크·지붕 841㎡\nRL-C1·C2 (150A)',ha='center',va='center',fontsize=8.5,zorder=6)
for k,(x0,y0,x1,y1) in {'TW':(20.6,12,20.6,59),'TE':(59.4,14,59.4,59),'TN':(22.5,37.1,57.5,37.1),'TS':(24.5,13,55.5,13)}.items():
  ax.plot([x0,x1],[y0,y1],color='#117a65',lw=3,zorder=7)
ax.text(40,25,'중정 바닥 +17.0 (영화관 지붕 위)\n1,351㎡ · 홈 배수구 4줄',ha='center',va='center',fontsize=9,zorder=7,bbox=dict(fc='white',ec='#888',alpha=.85))
# north arrow & scale
ax.annotate('북',xy=(90,82),xytext=(90,74),ha='center',fontsize=11,arrowprops=dict(arrowstyle='-|>',lw=2))
ax.plot([0,20],[-22,-22],'k',lw=3);ax.text(10,-24.5,'20 m',ha='center')
ax.set_xlim(-12,95);ax.set_ylim(-27,85);ax.axis('off')
ax.set_title('AN\'S 백화점 지붕·중정 빗물 배수 — 전체 평면(위에서, 북쪽 위)\n빨강 = 경사 지붕 가로홈통 G1~G5(팔마다) · 보라 = 맨 아래 상자홈통 G0 · 파란 점 = 빗물 출구(수직관) · 초록 = 중정 홈 배수구',fontsize=11)
fig.savefig(OUT+'배수_전체평면.png',bbox_inches='tight');plt.close(fig)

# ---------- 2) 중정 확대 ----------
fig,ax=plt.subplots(figsize=(12,16),dpi=110)
ax.add_patch(MP([(x,y) for x,y,h in I],closed=True,fc='#EFE9DD',ec='#555',lw=1.5))
Z={'TW':'#d6eaf8','TE':'#d5f5e3','TN':'#fdebd0','TS':'#f9e79f','SP':'#e8daef'}
T={'TW':LineString([(20.6,12.0),(20.6,59.0)]),'TE':LineString([(59.4,14.0),(59.4,59.0)]),'TN':LineString([(22.5,37.1),(57.5,37.1)]),'TS':LineString([(24.5,13.0),(55.5,13.0)])}
yP=Polygon(yard)
d=.25;xs=np.arange(19,61,d)+d/2;ys=np.arange(3,63,d)+d/2;X,Y=np.meshgrid(xs,ys)
m=shapely.contains_xy(yP,X,Y);P=np.c_[X[m],Y[m]]
keys=list(T);D=np.vstack([[T[k].distance(Point(p)) for p in P] for k in keys]);near=D.argmin(0)
zone=np.array([keys[i] for i in near],dtype=object);zone[(P[:,1]<12.5)&(zone=='TS')]='SP'
for k,c in Z.items():
  mm=zone==k;ax.scatter(P[mm,0],P[mm,1],s=4,marker='s',c=c,zorder=1)
ax.add_patch(MP(yard,closed=True,fc='none',ec='#2e86c1',lw=1.2,zorder=2))
# objects
ax.add_patch(Rectangle((31,15),18,20,fc='#a9cf8f',ec='#4f7a3a',alpha=.8,zorder=3))
ax.text(40,25,'잔디 계단석 18×20 m (360㎡)\n흙 밑 배수판+유공관 → TN·TS\n유출 50%(설계)',ha='center',va='center',fontsize=8,zorder=6)
for x in (23.25,56.75):
  for y in (19.4,22.4,25.4,28.4,31.4):ax.add_patch(Circle((x,y),.7,fc='#6e9a4e',ec='#333',zorder=4))
ax.text(26.9,17.2,'느티 화분 지름 1.4\n밑 배수구멍',ha='center',fontsize=7,zorder=6)
ax.add_patch(Rectangle((25.6,4.1),28.8,3.5,fc='#555',zorder=3));ax.text(40,5.8,'야외 스크린 받침',color='w',ha='center',va='center',fontsize=8,zorder=6)
ax.add_patch(Rectangle((30,7.6),20,2.9,fc='#7b5238',alpha=.8,zorder=3));ax.text(40,9,'무대 (+0.6)',color='w',ha='center',va='center',fontsize=8,zorder=6)
ax.add_patch(Rectangle((26,10.5),28,2,fc='#8a6a4c',alpha=.6,zorder=3))
for (a,b,c,dd) in [(24.5,29.5,14,37.4),(50.5,55.5,14,37.4)]:ax.add_patch(Rectangle((a,c),b-a,dd-c,fc='#DCD3C4',ec='#999',alpha=.7,zorder=3))
ax.add_patch(Rectangle((22.5,37.4),35,24.6,fc='#f6e2c8',ec='#a0522d',hatch='//',zorder=3))
ax.add_patch(Rectangle((22.5,37.6),35,2.4,fc='#7E9270',alpha=.85,zorder=4))
ax.text(40,38.8,'4층 카페 차양 35×2.4 (세이지) — 앞 홈통 → 양끝 빗물 체인 2줄',ha='center',va='center',fontsize=7.5,color='w',zorder=6)
ax.text(40,51,'테라스동 카페 (4~7층 계단식 데크)\n데크마다 뒤쪽 바닥배수구 → 뒤벽 속 RL-C1·C2 150A\n맨 위 지붕 넘침구 2개',ha='center',va='center',fontsize=8.5,zorder=6)
# trenches
lab={'TW':'TW 서쪽 홈 배수구\nW150 · 47 m · 덮개 주철 격자','TE':'TE 동쪽 홈 배수구\nW150 · 45 m','TN':'TN 북쪽(카페 문턱) W150 · 35 m','TS':'TS 남쪽(무대 앞) W150 · 31 m'}
for k,l in T.items():
  (x0,y0),(x1,y1)=l.coords;ax.plot([x0,x1],[y0,y1],color='#117a65',lw=5,zorder=7,solid_capstyle='butt')
ax.text(17.5,47,lab['TW'],rotation=90,ha='center',va='center',fontsize=8,color='#117a65')
ax.text(62.5,47,lab['TE'],rotation=90,ha='center',va='center',fontsize=8,color='#117a65')
ax.text(40,36.2,lab['TN'],ha='center',fontsize=8,color='#117a65',zorder=8,bbox=dict(fc='white',ec='none',alpha=.8))
ax.text(40,13.4,lab['TS'],ha='center',fontsize=8,color='#117a65',zorder=8,bbox=dict(fc='white',ec='none',alpha=.8))
# fall arrows: sample points -> nearest trench
for x in np.arange(23,58,4.5):
  for y in np.arange(15.5,36,5):
    if not yP.contains(Point(x,y)) or (31<x<49 and 15<y<35):continue
    k=keys[int(np.argmin([T[t].distance(Point(x,y)) for t in keys]))]
    p=T[k].interpolate(T[k].project(Point(x,y)));dx,dy=p.x-x,p.y-y;L=math.hypot(dx,dy)
    if L<1.5:continue
    ax.add_patch(FancyArrowPatch((x,y),(x+dx/L*1.6,y+dy/L*1.6),arrowstyle='-|>',mutation_scale=9,color='#1b4f72',zorder=6))
ax.text(44.5,31.7,'바닥 기울기 1/100 →\n가장 가까운 홈으로',fontsize=7,color='#1b4f72',zorder=8)
# leaders
RLW=[(19.6,y) for y in (21,28,41,58)];RLE=[(60.4,y) for y in (21,28,41,58)]
for i,(x,y) in enumerate(RLW):ax.add_patch(Circle((x,y),.55,fc='#1f5aa6',ec='k',zorder=9));ax.text(x-1.0,y,f'RL-W{i+1}',ha='right',va='center',fontsize=7)
for i,(x,y) in enumerate(RLE):ax.add_patch(Circle((x,y),.55,fc='#1f5aa6',ec='k',zorder=9));ax.text(x+1.0,y,f'RL-E{i+1}',ha='left',va='center',fontsize=7)
for i,(x,y) in enumerate([(24.0,9.0),(55.5,8.8)]):
  ax.add_patch(Rectangle((x-.3,y-.3),.6,.6,fc='#1f5aa6',ec='k',zorder=9));ax.text(x,y-1.4,f'SP{i+1} 바닥배수구\n→RL-S{i+1} 125A',ha='center',fontsize=7)
for i,(x,y) in enumerate([(25,61.3),(55,61.3)]):ax.add_patch(Circle((x,y),.55,fc='#1f5aa6',ec='k',zorder=9));ax.text(x,y+1.0,f'RL-C{i+1}',ha='center',fontsize=7)
for i,(x,y) in enumerate([(21.6,25),(58.4,25),(21.6,50),(58.4,50)]):
  ax.add_patch(Circle((x,y),.5,fc='#f39c12',ec='k',zorder=9));ax.text(x+(1 if x<40 else -1),y-1.2,f'OF{i+1}',ha='left' if x<40 else 'right',fontsize=7,color='#b9770e')
for x in (23,57):ax.add_patch(Circle((x,37.6),.35,fc='#7f8c8d',ec='k',zorder=9))
# doors
for x,y,w in [(20,54,3),(20,34,3.6),(20,17,3),(60,54,3),(60,34,3.6),(60,17,3)]:
  ax.plot([x,x],[y-w/2,y+w/2],color='#c0392b',lw=6,zorder=8)
ax.text(40,1.0,'범례: 빨간 굵은 선 = 링 건물로 가는 문(문턱 앞이 곧 홈 배수구) · 파란 점 = 빗물 수직관 · 주황 = 넘침 배수구(50 mm 턱, 따로 관) · 회색 = 빗물 체인',ha='center',fontsize=8)
for k,c in Z.items():pass
zl={'TW':'서쪽 몫 %.0f㎡'%R['yard_zones']['TW']['area'],'TE':'동쪽 몫 %.0f㎡'%R['yard_zones']['TE']['area'],'TN':'북쪽 몫 %.0f㎡'%R['yard_zones']['TN']['area'],'TS':'남쪽 몫 %.0f㎡'%R['yard_zones']['TS']['area'],'SP':'스크린·무대 몫 %.0f㎡'%R['yard_zones']['SP']['area']}
for i,(k,c) in enumerate(Z.items()):
  ax.add_patch(Rectangle((64,10+i*3),2,2,fc=c,ec='#555'));ax.text(66.6,11+i*3,zl[k],va='center',fontsize=8)
ax.annotate('북',xy=(66,60),xytext=(66,54),ha='center',fontsize=11,arrowprops=dict(arrowstyle='-|>',lw=2))
ax.plot([20,30],[-1.5,-1.5],'k',lw=3);ax.text(25,-3,'10 m',ha='center')
ax.set_xlim(14,80);ax.set_ylim(-4,64);ax.set_aspect('equal');ax.axis('off')
ax.set_title('중정(+17.0) 확대 — 구역별 집수 넓이·홈 배수구·수직관·넘침 배수구',fontsize=12)
fig.savefig(OUT+'배수_중정확대.png',bbox_inches='tight');plt.close(fig)
print('ok')
