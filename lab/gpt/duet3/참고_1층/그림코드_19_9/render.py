exec(open('/tmp/draw/draw.py').read())
FC={'store':('#B0B0B0','#424242'),'counter':('#6D4C41','#3e2723'),'staff':('#1E88E5','#0d47a1'),'chair':('#90CAF9','#0d47a1'),'staffzone':('none','#1E88E5'),'wallcase':('#A1887F','#4e342e'),
 'island':('#D7CCC8','#4e342e'),'mannequin':('#F5F5F5','#212121'),'poster':('#FFD54F','#E65100'),'room':('#B3E5FC','#01579B'),'turntable':('#455A64','#B0BEC5'),
 'plinth':('#ECEFF1','#FFFFFF'),'swatch':('#8D6E63','#3E2723'),'goods':('#B39DDB','#311B92'),'table':('#BDBDBD','#424242'),'seat':('#1F3A6B','#0b1a33'),
 'kiosk':('#111111','#000'),'queue':('none','#C62828'),'bench':('#1F3A6B','#0b1a33'),'partition':('#111','#111'),'media':('#2E6BFF','#0d47a1')}
def P(ax,g,fc,ec,lw=.6,z=2,h=None,ls='-',alpha=1):
  for q in polys(g):
    from matplotlib.path import Path as MPath
    from matplotlib.patches import PathPatch
    from shapely.geometry.polygon import orient
    q=orient(q,1.0); vs=[];cs=[]
    for ring in [q.exterior]+list(q.interiors):
      pts=list(ring.coords); vs+=pts; cs+=[MPath.MOVETO]+[MPath.LINETO]*(len(pts)-2)+[MPath.CLOSEPOLY]
    ax.add_patch(PathPatch(MPath(vs,cs),fc=fc,ec=ec,lw=lw,zorder=z,hatch=h,ls=ls,alpha=alpha))
def T(ax,x,z,s,fs,col='k',w='normal',z_=30,box_=False,rot=0,ha='center'):
  kw=dict(fontsize=fs,color=col,weight=w,ha=ha,va='center',zorder=z_,rotation=rot)
  if box_: kw['bbox']=dict(fc='white',ec=col,lw=.6,pad=.12,alpha=.9)
  ax.text(x,z,s,**kw)
def dim(ax,x1,z1,x2,z2,off,txt,fs):
  L=math.hypot(x2-x1,z2-z1); nx,nz=-(z2-z1)/L*off,(x2-x1)/L*off
  a,b=(x1+nx,z1+nz),(x2+nx,z2+nz)
  ax.annotate('',xy=a,xytext=b,arrowprops=dict(arrowstyle='<|-|>',color='#00695C',lw=.7,mutation_scale=6),zorder=40)
  ax.plot([x1,a[0]],[z1,a[1]],color='#00695C',lw=.4,zorder=40); ax.plot([x2,b[0]],[z2,b[1]],color='#00695C',lw=.4,zorder=40)
  ang=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
  if ang>90: ang-=180
  if ang<-90: ang+=180
  ax.text((a[0]+b[0])/2,(a[1]+b[1])/2,txt,fontsize=fs,color='#00695C',ha='center',va='center',rotation=-ang,zorder=41,bbox=dict(fc='white',ec='none',pad=.05,alpha=.85))
DIMS=[(264,-62,336,-62,-1.5,'72.0 m'),(268,-47.6,332,-47.6,0,''),(272,-20,275,-20,0,'3.0 m'),(325,-20,328,-20,0,'3.0 m'),
 (289.04,-47.6,310.86,-47.6,1.2,'21.8 m'),(289.3,-47.6,289.3,-60,-1.0,'12.4 m'),(286.3,-50,289.3,-50,0,'3.0 m'),(310.7,-50,313.7,-50,0,'3.0 m'),
 (295.05,26,304.95,26,0,'9.9 m'),(275,-28,275,-13,-.8,'15.0 m'),(275,-30,279,-30,0,'4.0 m'),
 (282.5,-44,317.5,-44,-1.0,'35.0 m'),(282.5,-40,282.5,-44,-1,'4.0 m'),(268,-45,268,-47.6,1,'2.6 m'),(304,-47.6,304,-44,0,'3.6 m'),
 (306,-10,310.35,-10,0,'4.35 m'),(282.5,-19.45,282.5,-19.45,0,''),(313.2,0,315,0,0,'1.8'),(305.9,arcz(305.9)-.65,305.9,arcz(305.9)-2.15,.5,'1.5 m'),
 (264,-28,272,-28,-.8,'8.0 m'),(264,-44.96,277,-44.96,0,'13.0 m'),(284.5,9.5,295.05,9.5,0,''),(279,-13,279,-28,0,'')]
DIMS=[d for d in DIMS if d[6] if False] if False else [d for d in DIMS if d[5]]
def draw(ax,view,sc,ceiling=False):
  x0,x1,z0,z1=view
  # 바깥
  P(ax,BLD,'#FAFAF7','none',0,0)
  for n,v in SP.items():
    fc,h,_=FLOOR[v['kind']]
    if v['kind'] in('lux','cos'): fc=SHOPCOL.get(v['name'],fc)
    if ceiling: fc,h='#FFFFFF',None
    P(ax,v['g'],fc,'none',0,1,h if not ceiling else None)
  for k,q in CORES.items():
    stair='계단' in k and '부속' not in k
    P(ax,q,'#BDBDBD' if stair else '#616161','none',0,1,'---' if stair else None)
  for k,q in ESC.items(): P(ax,q,'#9E9E9E','#212121',.6,3,'////')
  # 벽 (두께): 방 경계 0.2 m, 바깥벽 0.4 m, 트인 입구·문은 뺌
  bounds=[v['g'].boundary for v in SP.values() if v['kind'] not in('cor','clob','cpath')]+[Cc.boundary]+[q.boundary for q in CORES.values()]
  W=unary_union([b.buffer(.1) for b in bounds]+[BLD.exterior.buffer(.2)])
  holes=[l.buffer(.16,cap_style=2) for l in OPEN]+[l.buffer(.16,cap_style=2) for l in CINOPEN]
  for d in DOORS:
    x,z,w,a,kind,n=d; dx,dz=math.cos(math.radians(a))*w/2,math.sin(math.radians(a))*w/2
    holes.append(LineString([(x-dx,z-dz),(x+dx,z+dz)]).buffer(.22,cap_style=2))
  for nm,l in GLASS: holes.append(l.buffer(.22,cap_style=2))
  for x,z in SHOPWIN: pass
  # 영화관 로비 남쪽 곡벽 9.6 m 입구, 정문 홀 북쪽 끝
  W=W.difference(unary_union(holes))
  # 복도 사이 가짜 경계 제거: 복도와 다른 열린 공간 사이
  W=W.difference(unary_union([SP['B1']['g'].boundary.intersection(R['Y'].buffer(.15)).buffer(.2)]))
  P(ax,W,'#212121','none',0,8)
  # 유리
  for nm,l in GLASS:
    for q in lines(l): ax.plot(*q.xy,color='#00ACC1',lw=2.6*sc,zorder=9,solid_capstyle='butt'); ax.plot(*q.xy,color='white',lw=.8*sc,zorder=9)
  for bx,host,wn,face in WINBOX:
    P(ax,bx,'#E0F7FA','#37474F',.9*sc,10)
    ax.plot(*face.xy,color='#00ACC1',lw=2.6*sc,zorder=11); ax.plot(*face.xy,color='white',lw=.7*sc,zorder=11)
  # 트인 입구 표시
  for l in OPEN+CINOPEN: ax.plot(*l.xy,color='#D81B60',lw=1.2*sc,ls=(0,(2,1.5)),zorder=9)
  # 문
  for x,z,w,a,kind,n in DOORS:
    ra=math.radians(a); dx,dz=math.cos(ra)*w/2,math.sin(ra)*w/2
    if kind=='swing':
      hx,hz=x-dx,z-dz
      ax.plot([hx,hx-math.sin(ra)*w],[hz,hz+math.cos(ra)*w],color='#1565C0',lw=.8*sc,zorder=12)
      ax.add_patch(Arc((hx,hz),2*w,2*w,theta1=a,theta2=a+90,color='#1565C0',lw=.6*sc,zorder=12))
    elif kind=='slide':
      ax.plot([x-dx,x+dx],[z-dz,z+dz],color='#2E7D32',lw=2.0*sc,zorder=12)
      ax.annotate('',xy=(x+dx*1.2,z+dz*1.2),xytext=(x-dx*1.2,z-dz*1.2),arrowprops=dict(arrowstyle='<->',color='#2E7D32',lw=.6),zorder=12)
    elif kind=='ev': ax.plot([x-dx,x+dx],[z-dz,z+dz],color='#F9A825',lw=2.2*sc,zorder=12)
    elif kind=='open': ax.plot([x-dx,x+dx],[z-dz,z+dz],color='#D81B60',lw=1.2*sc,ls=(0,(2,1.5)),zorder=12)
  # EV 기호 (X자) + 에스컬 화살표
  for k,q in CORES.items():
    if 'EV' in k and '부속' not in k and '승강장' not in k and '홀' not in k:
      x_,z_,u_,v_=q.bounds; ax.plot([x_,u_],[z_,v_],color='white',lw=.5,zorder=3); ax.plot([x_,u_],[v_,z_],color='white',lw=.5,zorder=3)
  for k,q in ESC.items():
    x_,z_,u_,v_=q.bounds
    if k=='ESC-C(↓B1)':
      ax.annotate('',xy=(x_+1,(z_+v_)/2),xytext=(u_-1,(z_+v_)/2),arrowprops=dict(arrowstyle='-|>',color='white',lw=1.5),zorder=13)
    else:
      cx=(x_+u_)/2
      ax.annotate('',xy=(cx-.9,z_+1),xytext=(cx-.9,v_-1),arrowprops=dict(arrowstyle='-|>',color='white',lw=1.4),zorder=13)
      ax.annotate('',xy=(cx+.9,v_-1),xytext=(cx+.9,z_+1),arrowprops=dict(arrowstyle='-|>',color='#FFEB3B',lw=1.4),zorder=13)
  if not ceiling:
    for g,kind,n in FIX:
      fc,ec=FC[kind]; ls='--' if kind in('queue','staffzone') else '-'
      P(ax,g,fc,ec,.5,14,None,ls)
    for (f,hexc,m,col,a,x,z,L) in CARF:
      P(ax,f,hexc,'#000',.8,16)
      ra=math.radians(a); ax.annotate('',xy=(x+math.cos(ra)*L*.45,z+math.sin(ra)*L*.45),xytext=(x,z),arrowprops=dict(arrowstyle='-|>',color='#E53935',lw=1.2),zorder=17)
  if not ceiling:
    for pts in ([(282.3,-6.7),(281.25,-6.7),(281.25,-19.45),(308.2,-19.45),(308.2,4.0),(304.2,7.3),(303.7,11.2),(300,13.6),(300,22.0)],[(282.3,-31.8),(281.25,-31.8),(281.25,-19.6)]):
      xs,zs=zip(*pts); ax.plot(xs,zs,color='#EF6C00',lw=1.6*sc,alpha=.75,zorder=18,ls=(0,(6,2)))
      ax.annotate('',xy=pts[-1],xytext=pts[-2],arrowprops=dict(arrowstyle='-|>',color='#EF6C00',lw=1.6),zorder=18)
  # 소방
  if True:
    for p in SPR: ax.plot(p.x,p.y,'o',ms=1.6*sc,mfc='#D32F2F',mec='none',zorder=20)
    for p in DET: ax.plot(p.x,p.y,'^',ms=2.4*sc,mfc='none',mec='#6A1B9A',mew=.6,zorder=20)
    for p in EMG: ax.plot(p.x,p.y,'s',ms=2.2*sc,mfc='#FFF176',mec='#F57F17',mew=.5,zorder=20)
    for x,z in EXITS: ax.plot(x,z,'s',ms=3.2*sc,mfc='#1E9E55',mec='#0b5e2c',mew=.5,zorder=21)
    for l in SHUT: ax.plot(*l.xy,color='#D32F2F',lw=1.1*sc,ls=(0,(4,2)),zorder=19)
    ax.plot(*Cc.exterior.xy,color='#D32F2F',lw=.8*sc,ls=(0,(1,2)),zorder=19)
  if not ceiling:
    for x,z in EXT_W+CIN_EXT: ax.plot(x,z,'D',ms=2.8*sc,mfc='#E53935',mec='#7f0000',mew=.5,zorder=21)
    for x,z in HYD: ax.plot(x,z,'h',ms=4.6*sc,mfc='none',mec='#B71C1C',mew=.9,zorder=21)
  return x0,x1,z0,z1
