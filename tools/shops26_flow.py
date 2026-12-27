import json,math,sys
from shapely.geometry import Polygon,LineString,Point,MultiLineString,box
from shapely.ops import unary_union,substring,linemerge
from shapely.affinity import scale
from PIL import Image,ImageDraw,ImageFont
import glob
F=sys.argv[1] if len(sys.argv)>1 else '4F'
R='/home/claude/ws/m36/';M=json.load(open(R+'tools/shops26_items.json'));s=open(R+'lab/gpt/a26/packs/shops26.js',encoding='utf8').read();D,_=json.JSONDecoder().raw_decode(s[s.index('const DATA=')+11:])
rs={r['n']:unary_union([Polygon(x).buffer(0) for x in r['r'] if len(x)>2]) for r in M[F]['rooms']}
import shapely
allr=unary_union([p.buffer(.3) for p in rs.values()]).buffer(3).buffer(-3.3)
hull=max(getattr(allr,'geoms',[allr]),key=lambda g:g.area);hull=Polygon(hull.exterior)
# 바깥벽 모양: 볼록 껍질(가운데 빈 곳은 무시), 매끈하게
hull=unary_union(list(rs.values())).convex_hull
shops=sorted({n for n,p in rs.items() if any(p.contains(Point(q['x'],q['y'])) for q in D[F]['fx'])})
mir=lambda g:scale(g,-1,1,origin=(40,0))
stores=[p for n,p in rs.items() if n not in shops]
ex=unary_union([p.buffer(.9) for p in stores])
DEP,AIS=1.0,1.35
def lay(p):
  out=[];core=p.buffer(-.95).difference(unary_union([q.buffer(1.0) for n,q in rs.items() if n.startswith('매장 창고') and p.buffer(.5).intersects(q)]) if 1 else None)
  B=hull.exterior;xs=[B.distance(Point(c)) for c in p.exterior.coords];d0=max(0,min(xs));d1=max(xs)
  n=0;d=d0+.55+1.15+DEP/2
  while d<d1:
    c=hull.buffer(-d,join_style=1).exterior;I=LineString(c.coords).intersection(core)
    segs=[g for g in getattr(I,'geoms',[I]) if g.geom_type=='LineString' and g.length>.2]
    if segs:
      m=linemerge(MultiLineString([list(g.coords) for g in segs])) if len(segs)>1 else segs[0]
      for g in getattr(m,'geoms',[m]):
        L=g.length
        if L<1.5:continue
        k=max(1,round((L+1.2)/(3.3+1.2)));w=(L-1.2*(k-1))/k
        if w>4.4:k+=1;w=(L-1.2*(k-1))/k
        for i in range(k):
          a=i*(w+1.2);q=substring(g,a,a+w).buffer(DEP/2,cap_style=2)
          if core.buffer(.45).contains(q):out.append(q)
          else:
            q2=q.intersection(core.buffer(.45))
            if q2.geom_type=='Polygon' and q2.area>1.4*DEP*.9 and False:out.append(q2)
    d+=DEP+AIS
  return out
def wall(p):  # 바깥벽 쪽 벽장 띠
  B=hull.exterior;xs=[B.distance(Point(c)) for c in p.exterior.coords];d0=min(xs)
  return p.buffer(-.05).difference(hull.buffer(-(d0+.55)))
A={}
for n in shops:
  p=rs[n];l=lay(p);A[n]=l
# 좌우 대칭: 왼쪽을 뒤집어 오른쪽에
left=[n for n in shops if rs[n].centroid.x<38];mid=[n for n in shops if 38<=rs[n].centroid.x<=42]
new=[]
for n in left:
  new+=[(n,q) for q in A[n]]+[(n+'짝',mir(q)) for q in A[n]]
for n in mid:new+=[(n,q) for q in A[n]]
S=17;P=[c for p in rs.values() for c in p.exterior.coords] if 0 else [c for p in rs.values() for c in p.convex_hull.exterior.coords]
x0,x1=min(p[0] for p in P)-1,max(p[0] for p in P)+1;y0,y1=min(p[1] for p in P)-1,max(p[1] for p in P)+1
ff=[f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'CJK' in f and 'Bold' in f or 'NanumGothicBold' in f][0];ft=lambda z:ImageFont.truetype(ff,z)
W,H=int((x1-x0)*S),int((y1-y0)*S)
def base():
  im=Image.new('RGB',(W,H),'white');g=ImageDraw.Draw(im);T=lambda p:((p[0]-x0)*S,(y1-p[1])*S)
  for n,p in rs.items():
    for q in getattr(p,'geoms',[p]):g.polygon([T(c) for c in q.exterior.coords],outline=(130,130,130),fill=(255,253,246) if n in shops else (240,240,240))
  return im,g,T
im,g,T=base()
for n in shops:
  w=wall(rs[n])
  for q in getattr(w,'geoms',[w]):
    if q.geom_type=='Polygon':g.polygon([T(c) for c in q.exterior.coords],fill=(196,196,196),outline=(90,90,90))
for n,q in new:g.polygon([T(c) for c in q.exterior.coords],fill=(240,150,60),outline=(120,60,0))
# 흐름선
for d in (3.4,8.5,13.6):
  c=hull.buffer(-d,join_style=1).exterior;pts=[T(q) for q in c.coords]
im.save(f'/tmp/v17/shop/flow_{F}.png');print({n:len(A[n]) for n in shops})
