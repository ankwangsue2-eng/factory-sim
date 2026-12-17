import json,gzip,math
from shapely.geometry import box,Point,Polygon
from shapely.ops import unary_union
from shapely import affinity
R='/home/claude/wt_test/lab/gpt/a19/B1/r1910/'
L=json.load(open(R+'layout.json'));O=json.load(open(R+'outdoors.json'))['walk1911']
old=json.load(open('/home/claude/ws/시험B1_사진/기준자료/layout_before.json'))
fx=L['fixtures'];hall=lambda r:r in('B1-25','B1-26')
rect=lambda x,z,w,d:box(x-w/2,z-d/2,x+w/2,z+d/2)
T=[q for q in fx if hall(q[0]) and q[1]=='table'];C=[q for q in fx if hall(q[0]) and q[1]=='chair']
P=[q for q in fx if hall(q[0]) and q[2]=='앉은 손님'];W=[q for q in fx if hall(q[0]) and q[1]=='walker']
print('탁자',len(T),'의자',len(C),'앉은 손님',len(P),'걷는 손님',len(W),'등',sum(q[0]=='pend' for q in L['light']))
# 좌표
want=[(300,z) for z in(-2.2,.7,3.6,6.5,9.4,13)]+[(x,13) for x in(288.2,291.8,295.4,304.6,284.6,308.2,311.8,315.4)]
bad=0
for x,z in want:
  for s in(-1,1):
    t=min(T,key=lambda q:math.hypot(q[3]-x-s*.6,q[4]-z));bad=max(bad,math.hypot(t[3]-x-s*.6,t[4]-z))
    for u in(-.3,.3):
      for v in(-1,1):
        c=min(C,key=lambda q:math.hypot(q[3]-x-s*.6-u,q[4]-z-v*.625));bad=max(bad,math.hypot(c[3]-x-s*.6-u,c[4]-z-v*.625));assert abs(c[7]-(0 if v<0 else math.pi))<1e-4
print('지정 좌표와 가장 큰 차이 m',round(bad,5))
# 겹침
def ov(A,B,same=False):
  return sum(rect(*a[3:7]).intersection(rect(*b[3:7])).area>1e-5 for i,a in enumerate(A) for j,b in enumerate(B) if not same or i<j)
solid=[q for q in fx if len(q)>6 and 278<q[3]<322 and -11<q[4]<19 and q[1] not in('table','chair','person','walker','queue','menu','staff','pos','hood','poster')]
print('겹침 의자-의자',ov(C,C,1),'탁자-탁자',ov(T,T,1),'의자/탁자-다른집기',ov(C+T,solid),'의자-탁자 닿는 깊이는 원래 모양',ov(C,T),'옛판',ov([q for q in old['fixtures'] if hall(q[0]) and q[1]=='chair'],[q for q in old['fixtures'] if hall(q[0]) and q[1]=='table']))
esc=box(288.6,7.67,302.2,10.53);escLow=box(288.6,7.67,291.04+(2.3+.538)*3**.5,10.53)
ev=[box(283,6.3,285.6,8.9),box(314.4,6.3,317,8.9)];board=rect(300,15.6,.94,.32)
grp=unary_union([rect(*q[3:7]) for q in C+T]);units=[]
for x,z in want+[(x,z) for z in(-2.2,.7,3.6) for x in(284.6,288.2,291.8,295.4,304.6,308.2,311.8,315.4)]+[(308.2,6.5),(308.2,9.4)]:
  units.append(((x,z),unary_union([rect(*q[3:7]) for q in C+T if abs(q[3]-x)<1.3 and abs(q[4]-z)<1])))
d=sorted((round(a[1].distance(b[1]),3),a[0],b[0]) for i,a in enumerate(units) for b in units[:i]);print('묶음 수',len(units),'가장 좁은 묶음 사이',d[:3])
add=unary_union([u for (k,u) in units if k in want])
others=[(q[2][:14],rect(*q[3:7])) for q in solid]
m=min((add.distance(g),n) for n,g in others);print('새·옮긴 묶음 ↔ 가장 가까운 다른 집기',m)
print('묶음 ↔ 에스컬 낮은 쪽(머리위 2.3 미만)',round(add.distance(escLow),3),'아래 줄 ↔ 에스컬',round(unary_union([u for k,u in units if k[1]==13]).distance(esc),3))
for x in(298.8,297.6):print('에스컬 밑면 높이 X',x,round((x-291.04)/3**.5-.538,2))
print('↔ EV앞 1.5m 네모 겹침',[grp.intersects(b) for b in(box(285.6,6.5,287.1,8.7),box(312.9,6.5,314.4,8.7))],'안내판 앞',round(grp.distance(board),3))
Q=[rect(*q[3:7]) for q in fx if hall(q[0]) and q[1]=='queue'];print('↔ 줄 자리',round(min(grp.distance(q) for q in Q),3))
allsolid=unary_union([g for _,g in others]+[grp,esc.intersection(escLow)]+ev+[board])
for q in W:
  p=rect(*q[3:7]);print('걷는 손님',q[3],q[4],'가장 가까운 물건까지',round(p.distance(allsolid),3))
# 통로 1.2 이상으로 전부 이어짐
free=box(278,-11.7,322,17).difference(allsolid.buffer(.6,cap_style=3) if 0 else allsolid.buffer(.599))
parts=[free] if free.geom_type=='Polygon' else sorted(free.geoms,key=lambda g:-g.area)
print('폭 1.2m 사람 길 덩어리',[round(p.area,1) for p in parts][:6]);big=parts[0]
print('의자 중 큰 길에서 0.85m 넘게 먼 것',sum(rect(*q[3:7]).distance(big)>.85 for q in C))
# 주차장
S=json.load(open(R+'stats.json'))['parking'];pk=unary_union([Polygon(q[0],q[1:]) for q in O['parking']])
print('띠∩주차칸',round(sum(pk.intersection(box(s['x0'],s['z0'],s['x1'],s['z1'])).area for s in S['stalls']),4),'옛판 기둥만',[c[:2] for c in S['columns'] if pk.intersects(rect(*c).buffer(-.01))])
print('서쪽 띠',pk.contains(box(254.61,40.41,255.93,49.28)),'뺀 토막 남은 넓이',pk.intersection(box(362.13,40.4,367.49,42.2)).area+pk.intersection(box(369.31,40.4,374.56,42.2)).area,'세로 띠',pk.contains(box(367.51,30.01,369.29,48)))
for c in O['crossings']:
  g=rect(c[0],(c[1]+c[2])/2,c[3],c[2]-c[1]) if c[5]=='z' else rect((c[1]+c[2])/2,c[0],c[2]-c[1],c[3])
  e=[box(c[0]-.9,c[1]-.02,c[0]+.9,c[1]),box(c[0]-.9,c[2],c[0]+.9,c[2]+.02)] if c[5]=='z' else [box(c[1]-.02,c[0]-.9,c[1],c[0]+.9),box(c[2],c[0]-.9,c[2]+.02,c[0]+.9)]
  print('횡단보도',c[4],c[:4],'양 끝 띠에 닿음',[round(pk.intersection(x).area/x.area,2) for x in e])
a=json.load(gzip.open('/home/claude/ws/시험B1_사진/기준자료/food_before.gz'));b=json.load(gzip.open(R+'food.gz'))
tri=lambda o,c:sum(len(o['faces'][k]) and sum(t[4]==c for t in o['faces'][k]) for k in o['faces'])
print('흰 줄 삼각형',tri(b,0xF2F4F7),'(옛',tri(a,0xF2F4F7),') 하늘색',tri(a,0xA9CBE3),'->',tri(b,0xA9CBE3))
from collections import Counter
ca={r[6] for k in a['collections'] for r in a['collections'][k]};cb={r[6] for k in b['collections'] for r in b['collections'][k]};print('새로 생긴 물건 색',cb-ca)
# 바뀐 물건이 푸드홀 안인지
from collections import defaultdict
for k in a['collections']:
  X=Counter(map(json.dumps,a['collections'][k]));Y=Counter(map(json.dumps,b['collections'][k]));
  rows=[json.loads(v) for v in (X-Y)+(Y-X)]
  if rows:print(k,'바뀐 자리 X',min(r[0] for r in rows),max(r[0] for r in rows),'Z',min(r[1] for r in rows),max(r[1] for r in rows))
