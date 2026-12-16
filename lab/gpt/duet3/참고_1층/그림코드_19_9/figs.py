exec(open('/tmp/draw/render.py').read())
def grid_in(g,step,off=.9):
  x0,z0,x1,z1=g.bounds; out=[]
  nx=int((x1-x0-2*off)/step)+1; nz=int((z1-z0-2*off)/step)+1
  sx=x0+((x1-x0)-(nx-1)*step)/2; sz=z0+((z1-z0)-(nz-1)*step)/2
  for i in range(nx):
    for j in range(nz):
      p=Point(sx+i*step,sz+j*step)
      if g.buffer(-.5).contains(p): out.append(p)
  return out
LIGHTS=[]   # (종류, 모양)
for n,v in SP.items():
  g=v['g'];k=v['kind']
  if k=='lux': LIGHTS+=[('dl',p) for p in grid_in(g,2.4)]
  elif k=='cos': LIGHTS+=[('dl',p) for p in grid_in(g,1.8)]
  elif k in('pop','svc','hall'): LIGHTS+=[('dl',p) for p in grid_in(g,2.4)]
  elif k=='cor':
    for p in grid_in(g,4.25,1.0):
      if g.buffer(-1.0).contains(p): LIGHTS.append(('lin_v' if (p.x<281 or p.x>319) else 'lin_h',p))
  elif k in('evh','wc','cwc'): LIGHTS.append(('cove',g.buffer(-.3).exterior if g.buffer(-.3).geom_type=='Polygon' else None))
  elif k in('back','cback'): LIGHTS+=[('panel',p) for p in grid_in(g,5.0,1.5)] or [('panel',g.representative_point())]
  elif k=='car':
    for z in (-58.5,-55.5,-52.5,-49.5): LIGHTS.append(('line',LineString([(290.5,z),(309.5,z)])))
    for (f,hexc,m,col,a,x,zz,L) in CARF:
      for dx in (-1.5,1.5):
        for dz in (-.9,.9): LIGHTS.append(('spot',Point(x+dx,zz+dz)))
  elif k=='lounge': LIGHTS+=[('pend',Point(299.6,-42.0)),('pend',Point(304.2,-42.0)),('dl',Point(294.7,-42.5))]
  elif k in('cpath','cshop'):
    x0,z0,x1,z1=g.bounds
    if (x1-x0)>(z1-z0): LIGHTS.append(('line',LineString([(x0+.5,(z0+z1)/2),(x1-.5,(z0+z1)/2)])))
    else: LIGHTS.append(('line',LineString([((x0+x1)/2,z0+.5),((x0+x1)/2,z1-.5)])))
  elif k=='clob':
    for s in (.55,.7,.85):
      t=[i/60*math.pi for i in range(61)]
      rl=LineString([(300+20*s*math.cos(a),4+10*s*math.sin(a)) for a in t]).intersection(g.buffer(-.3))
      for q in lines(rl): LIGHTS.append(('ring',q))
def draw_lights(ax,sc):
  for kind,g in LIGHTS:
    if g is None: continue
    if kind=='dl': ax.plot(g.x,g.y,'o',ms=3*sc,mfc='#FFE6C7',mec='#8D6E63',mew=.5,zorder=22)
    elif kind=='spot': ax.plot(g.x,g.y,'*',ms=4.5*sc,mfc='#FFF59D',mec='#F57F17',mew=.4,zorder=22)
    elif kind=='pend': ax.plot(g.x,g.y,'o',ms=6*sc,mfc='#FFCC80',mec='#E65100',mew=.6,zorder=22)
    elif kind=='panel': ax.plot(g.x,g.y,'s',ms=4*sc,mfc='#E3F2FD',mec='#1565C0',mew=.5,zorder=22)
    elif kind in('lin_h','lin_v'):
      if kind=='lin_h': ax.plot([g.x-.9,g.x+.9],[g.y,g.y],color='#FB8C00',lw=1.6*sc,zorder=22)
      else: ax.plot([g.x,g.x],[g.y-.9,g.y+.9],color='#FB8C00',lw=1.6*sc,zorder=22)
    elif kind in('line','cove'): ax.plot(*g.xy,color='#FB8C00' if kind=='line' else '#FFB74D',lw=1.0*sc,zorder=22,ls='-' if kind=='line' else (0,(3,1)))
    elif kind=='ring': ax.plot(*g.xy,color='#2E6BFF',lw=1.2*sc,zorder=22)
LEG_PLAN=[Patch(fc='#212121',label='벽 (방 0.2 m · 바깥 0.4 m)'),Line2D([],[],color='#00ACC1',lw=3,label='유리벽·큰 유리창'),
 Patch(fc='#E0F7FA',ec='#37474F',label='바깥 쇼윈도 상자 (6.0×1.2 m, 닫힘)'),Line2D([],[],color='#D81B60',ls='--',lw=1.5,label='트인 입구 (문짝 없음)'),
 Line2D([],[],color='#1565C0',lw=1,label='여닫이 문 + 여는 방향 호'),Line2D([],[],color='#2E7D32',lw=2.5,label='자동문·미닫이 (↔)'),
 Line2D([],[],color='#F9A825',lw=3,label='EV 문'),Patch(fc='#616161',label='EV (흰 X)·샤프트'),Patch(fc='#BDBDBD',hatch='---',label='계단 칸'),
 Patch(fc='#9E9E9E',hatch='////',label='에스컬 (흰 = 내려감, 노랑 = 올라감)'),
 Patch(fc='#A1887F',ec='#4e342e',label='벽 진열장 (깊이 0.6 m)'),Patch(fc='#D7CCC8',ec='#4e342e',label='진열대 (섬)'),Patch(fc='#6D4C41',label='계산대·데스크'),
 Line2D([],[],marker='o',ls='',mfc='#1E88E5',mec='#0d47a1',ms=8,label='직원 서는 자리'),Line2D([],[],marker='o',ls='',mfc='#90CAF9',ms=6,label='직원 의자'),
 Patch(fc='none',ec='#1E88E5',ls='--',label='직원 자리 1.2 m'),Line2D([],[],marker='o',ls='',mfc='#F5F5F5',mec='k',ms=7,label='마네킹 (복도를 봄)'),
 Line2D([],[],marker='o',ls='',mfc='#FFD54F',mec='#E65100',ms=8,label='포스터·제품 빛상자'),Patch(fc='#111',label='키오스크'),Patch(fc='none',ec='#C62828',ls='--',label='줄 서는 자리'),
 Patch(fc='#1F3A6B',label='의자·긴 의자'),Patch(fc='#BDBDBD',ec='#424242',label='탁자'),Patch(fc='#78b729',ec='k',label='차 (빨간 화살표 = 차 앞)'),
 Patch(fc='#455A64',label='회전 받침대'),Patch(fc='#ECEFF1',ec='#999',label='빛 받침대'),Patch(fc='#8D6E63',label='색상·가죽 견본 벽'),Patch(fc='#B39DDB',label='굿즈·모형 진열장'),
 Line2D([],[],marker='o',ls='',mfc='#D32F2F',mec='none',ms=4,label='스프링클러 (3.08 m)'),Line2D([],[],marker='^',ls='',mfc='none',mec='#6A1B9A',ms=6,label='연기 감지기'),
 Line2D([],[],marker='s',ls='',mfc='#FFF176',mec='#F57F17',ms=6,label='비상조명'),Line2D([],[],marker='s',ls='',mfc='#1E9E55',ms=7,label='피난구 유도등 (문 위)'),
 Line2D([],[],marker='D',ls='',mfc='#E53935',ms=6,label='소화기 (벽 매립 함)'),Line2D([],[],marker='h',ls='',mfc='none',mec='#B71C1C',ms=9,label='소화전 (소화기 겸용)'),
 Line2D([],[],color='#D32F2F',ls='--',lw=1.5,label='방화셔터 줄'),Line2D([],[],color='#D32F2F',ls=':',lw=1.5,label='영화관 방화구획 벽'),
 Line2D([],[],marker='s',ls='',mfc='#FFFFFF',mec='#6A1B9A',ms=8,label='간판 자리 (정면)'),Line2D([],[],marker='v',ls='',mfc='#6A1B9A',ms=8,label='천장 매단 간판'),
 Line2D([],[],marker='P',ls='',mfc='#00897B',ms=8,label='안내도 (층·피난)'),Line2D([],[],color='#00695C',lw=1,label='치수선 (m)'),Line2D([],[],color='#EF6C00',lw=2,ls='--',label='영화 끝난 손님 나가는 길 (광수 확인 대기)')]
for k,(fc,h,lab) in FLOOR.items():
  if lab: LEG_PLAN.append(Patch(fc=fc,hatch=h,ec='#555',label='바닥: '+lab))
LEG_CEIL=[Line2D([],[],marker='o',ls='',mfc='#FFE6C7',mec='#8D6E63',ms=7,label='다운라이트 Ø0.15 (매장)'),Line2D([],[],color='#FB8C00',lw=3,label='선형 등 1.8 m (복도 4.25 m 간격)'),
 Line2D([],[],color='#FB8C00',lw=1.5,label='줄 조명 (쇼룸·영화관 길)'),Line2D([],[],color='#FFB74D',lw=1.5,ls='--',label='둘레 간접등 (EV 홀·화장실)'),
 Line2D([],[],marker='*',ls='',mfc='#FFF59D',mec='#F57F17',ms=10,label='차 스포트 (차마다 4개)'),Line2D([],[],marker='o',ls='',mfc='#FFCC80',mec='#E65100',ms=9,label='펜던트 (라운지)'),
 Line2D([],[],marker='s',ls='',mfc='#E3F2FD',mec='#1565C0',ms=8,label='평판 등 0.6×0.6 (뒤 공간)'),Line2D([],[],color='#2E6BFF',lw=2,label='천장 빛 고리 3줄 (영화관 로비)'),
 Line2D([],[],marker='o',ls='',mfc='#D32F2F',mec='none',ms=4,label='스프링클러'),Line2D([],[],marker='^',ls='',mfc='none',mec='#6A1B9A',ms=6,label='감지기'),
 Line2D([],[],marker='s',ls='',mfc='#FFF176',mec='#F57F17',ms=6,label='비상조명'),Line2D([],[],marker='s',ls='',mfc='#1E9E55',ms=7,label='유도등'),Line2D([],[],color='#D32F2F',ls='--',lw=1.5,label='방화셔터 줄')]
def labels(ax,view,sc,ceiling=False,zoom=False):
  x0,x1,z0,z1=view
  inside=lambda x,z:x0+.5<x<x1-.5 and z0+.5<z<z1-.5
  place={'B2':(296,-45.8),'C1':(296,12.3),'C2':(308.2,-25),'C4':(311.9,-0.2),'C3':(290,-19.45),'C17':(281.25,-30),'B1':(300,22.5),'B13':(300,-58.9),'C5':(315,-25),'B14':(300,-40.6)}
  for n,v in SP.items():
    g=v['g']; p=g.representative_point() if not g.centroid.within(g) else g.centroid
    x,z=place.get(n,(p.x,p.y))
    if not inside(x,z): continue
    fs=max(7,min(13,(10 if g.area>30 else 7)*sc**.5))
    T(ax,x,z,n+' '+v['name'] if zoom else n,fs,'#b00020' if n[0]=='B' else '#0d47a1','bold',35,True)
  for nm,k in (('B25 ESC-W','ESC-W'),('B26 ESC-E','ESC-E'),('C18 ESC-C ↓B1','ESC-C(↓B1)')):
    p=ESC[k].centroid
    if inside(p.x,p.y): T(ax,p.x,p.y,nm if zoom else nm.split()[0],max(7,9*sc**.3),'#b00020' if nm[0]=='B' else '#0d47a1','bold',36,True,rot=90 if k!='ESC-C(↓B1)' else 0)
  if zoom:
    for bx,host,wn,face in WINBOX:
      p=bx.centroid
      if inside(p.x,p.y): T(ax,p.x,p.y,'쇼윈도 '+wn,6.5,'#006064',z_=36)
  if not ceiling:
    for x,z,t,_ in SIGNS:
      if inside(x,z): ax.plot(x,z,'s',ms=5*sc,mfc='white',mec='#6A1B9A',mew=1,zorder=33)
    for x,z,t in HANG:
      if inside(x,z): ax.plot(x,z,'v',ms=5*sc,mfc='#6A1B9A',mec='k',mew=.4,zorder=33)
    for x,z,t in BOARD:
      if inside(x,z): ax.plot(x,z,'P',ms=5*sc,mfc='#00897B',mec='k',mew=.4,zorder=33)
    if zoom:
      for x,z,t in HANG+BOARD:
        if inside(x,z): T(ax,x,z+.9,t,7,'#4A148C',z_=34)
      for x,z,t in CIN_SIGN:
        if inside(x,z): T(ax,x,z,t,6.5,'#004D40',z_=34,box_=True)
      for (f,hexc,m,col,a,x,z,L) in CARF:
        if inside(x,z): T(ax,x,z+1.7 if z>-54 else z-1.7,f'{m} {col}',8,'#000',z_=36,box_=True)
      seen=set()
      for g,kind,n in FIX:
        if kind in('island','wallcase','queue','staffzone','chair','seat','table','kiosk','bench','plinth','staff','mannequin'): continue
        p=g.centroid
        if inside(p.x,p.y) and (n,round(p.x),round(p.y)) not in seen:
          seen.add((n,round(p.x),round(p.y)))
          if kind in('swatch','goods') and (p.x<290 or p.x>310): T(ax,p.x+(1.0 if p.x<300 else -1.0),p.y,n,6.5,'#3E2723',z_=34,box_=True,rot=90); continue
          T(ax,p.x,p.y+(.75 if n=='직원 데스크' else -.75),n,6.5,'#3E2723',z_=34)
      for d in DOORS:
        x,z,w,a,kind,n=d
        if kind in('slide',) and inside(x,z) and '장애인' not in n: T(ax,x+(.0),z-1.0,f'{n} {w:.1f} m',6.5,'#1B5E20',z_=34,box_=True)
  for d in DIMS:
    x1_,z1_,x2_,z2_,off,t=d
    if inside(x1_,z1_) and inside(x2_,z2_): dim(ax,x1_,z1_,x2_,z2_,off,t,7 if zoom else 6)
def fig(view,title,fname,ceiling=False,leg_cols=2,zoom=False):
  x0,x1,z0,z1=view; w=x1-x0; h=z1-z0
  sc=84/w
  W=16; H=W*h/w+0.2
  fig=plt.figure(figsize=(W+7.5,max(H,10)+1.2))
  ax=fig.add_axes([0.01,0.02,W/(W+7.5),0.9])
  draw(ax,view,sc,ceiling)
  if ceiling: draw_lights(ax,sc)
  labels(ax,view,max(sc,1.6) if zoom else sc,ceiling,zoom)
  ax.set_xlim(x0,x1); ax.set_ylim(z1,z0); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
  ax.text(x0+.3,z0+.3,'↑ 북쪽\n좌표 X(동+) Z(남+) m',fontsize=8,va='top',zorder=50,bbox=dict(fc='white',ec='k',lw=.5))
  fig.suptitle(title,fontsize=15,weight='bold',y=.985)
  lax=fig.add_axes([W/(W+7.5)+.005,0.02,7.3/(W+7.5),0.9]); lax.axis('off')
  lax.legend(handles=LEG_CEIL if ceiling else LEG_PLAN,loc='upper left',fontsize=8.2,ncol=1,frameon=True,title='범례',title_fontsize=11,handlelength=2.2,labelspacing=.55)
  fig.savefig(OUT+fname,dpi=130); plt.close(fig)
VIEWS=[((258,342,-66,34),'19.9 1층 전체 평면 (26차 v5 + 27차 A + 광수 12/16)','도면_01_1층전체.png'),
 ((262,338,4,32),'확대 ① 정문·남쪽','도면_02_정문남쪽.png'),
 ((262,286,-50,16),'확대 ② 서쪽 (VALDREN·paleyne·ONYVÈRE)','도면_03_서쪽.png'),
 ((314,338,-50,16),'확대 ③ 동쪽 (ORLAVIN·HALVIQUE·FERNOLÉ)','도면_04_동쪽.png'),
 ((282,318,-62,-38),'확대 ④ 북쪽 람보르기니 쇼룸 + 라운지','도면_05_북쪽쇼룸.png'),
 ((279,321,-14,15),'확대 ⑤ 영화관 로비·카페 (27차 안 A)','도면_06_영화관로비.png'),
 ((279,321,-45,-12),'확대 ⑥ 영화관 안쪽 길 (출구 길·화장실 앞)','도면_07_영화관안쪽.png')]
if __name__=='__main__':
  import sys
  which=sys.argv[1:] or [str(i) for i in range(len(VIEWS)+1)]
  for i,(v,t,f) in enumerate(VIEWS):
    if str(i) in which: fig(v,t,f,zoom=i>0)
  if str(len(VIEWS)) in which: fig((258,342,-66,34),'19.9 1층 천장도 (조명·소방)','도면_08_천장조명.png',ceiling=True)
