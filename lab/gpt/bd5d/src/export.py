"""Finish schedules, connections to gates and delivery of the compact runtime plan."""
from buildings import *
from PIL import Image,ImageDraw,ImageFilter
import colorsys
from scipy.optimize import linear_sum_assignment
def colLight(c):
 a=[int(c[i:i+2],16)/255 for i in [0,2,4]]
 return sum(((v+.055)/1.055)**2.4*l for v,l in zip(a,[.2126,.7152,.0722]))**(1/3)*116-16
def finishes(H):
 rng=random.Random(1989);L=list(H.values())
 tree=s.STRtree([Polygon(*[r[0],r[1:]]) for h in L for r in [h['parcel']]])
 for i,h in enumerate(L):
  p=h['parcel'];z=Polygon(p[0],p[1:])
  h['nbr']=[L[j]['id']for j in sorted(tree.query(z,predicate='dwithin',distance=.046))if j!=i and tree.geometries[j].boundary.intersection(z.buffer(.055)).length>1.]
  h['win']=rng.randrange(4);h['wall']=rng.randrange(6);h['set']=rng.randrange(5);h['iron']=rng.randrange(4)
  h['bh']=rng.uniform(1.705,1.895)
 def assign(arr,k,values):
  rng.shuffle(arr);j=0
  for v,r in values:
   for h in arr[j:][:round(r*len(arr))]:h[k]=v
   j+=round(r*len(arr))
  for h in arr[j:]:h[k]=values[-1][0]
 for tile in [True,False]:
  for hero in [True,False]:
   A=[h for h in L if (h['t'][0]=='H')==tile and h['hero']==hero]
   assign(A,'open',[(1,.7 if tile else .4),(0,.3 if tile else .6)])
   assign(A,'change',[(0,.75),(1,.086),(2,.078),(3,.086)])
 for k,h in H.items():
  if h['hero']:
   h['open']=int(k in {'C1','C2','M1','M2','N1','E2','S1','E5','N2','W4','E3'})
   h['change']={'C1':1,'C2':2,'M1':3}.get(k,0)
 for hero in [True,False]:
  A=[h for h in L if h['hero']==hero]
  assign(A,'fence',[(0,.45),(1,.40),(2,.15)])
  assign([h for h in A if h['t']=='Y1'],'tank',[(1,.70),(0,.30)])
  assign([h for h in A if h['t']=='Y2'],'hut',[(1,.30),(0,.70)])
  assign([h for h in A if h['t'][0]=='H'],'hip',[('pal',.6),('hip',.3),('gable',.1)])
 for k,v in {'C1':[0,0,0,1],'C2':[1,1,1,2],'N2':[2,2,2,3],'M1':[3,1,2,0],'M2':[1,0,3,1],'E2':[0,1,0,3],'N1':[0,2,1,2]}.items():
  H[k]['wall'],H[k]['fence'],H[k]['win'],H[k]['iron']=v
 H['N2']['tank']=1;H['W5']['hut']=1
 H['C1']['hip']='hip';H['C2']['hip']='pal';H['M1']['hip']='pal';H['M2']['hip']='hip';H['N1']['hip']='gable'
 # Keep the three tile families but alternate luminance steps on adjacent lots.
 base=['4F5866','8A4A38','3E6A6C','6E8C66','B7B2A6']
 order=sorted(L,key=lambda h:(-h['hero'],-len(h['nbr'])))
 count=Counter();forced={'C1':1,'C2':0,'N2':3,'M1':0,'M2':2,'E2':2,'E4':0,'E5':1,'N1':1,'S1':0,'S2':2,'W5':4,'W4':4}
 for h in order:
  adj=[H[k]for k in h['nbr']if 'tone'in H[k]]
  options=[0,1,2]if h['t'][0]=='H'else [3,4]
  quota=[.60,.2,.2,.4,.6]
  def merit(i):
   return (count[i]+1)/quota[i]+sum(v['tone']==i for v in adj)*1.34+rng.random()*2.
  idx=forced.get(h['id'],min(options,key=merit));count[idx]+=1
  h['tone']=idx
  def variant(g):
   c=base[idx]
   return ''.join('%02X'%min(249,int(int(c[i:i+2],16)*g))for i in [0,2,4])
  candidates=[1.,.96,1.045,.912,1.095,1.16,.79,1.247,.693,1.32,.55,1.553]
  for g1 in candidates:
   cc=variant(g1);delta=min([abs(colLight(a['colour'])-colLight(cc))for a in adj]+[99])
   if delta>=8.02:break
  h['colour']=cc
  for v in adj:
   if sum(h[a]!=v[a]for a in ['t','tone','iron','fence','win','change','set','wall'])<2:h['iron']=(v['iron']+1)%4;h['set']=(v['set']+2)%5
def forest(H):
 rng=random.Random(41401);T=[]
 # Explicit garden corners are in metres. Reject places inside a wing or a street.
 anchors={'C1':(15.45,121.66,1),'C2':(31.67,121.19,0),'M1':(16.1,136.0,2),'M2':(25.04,136.66,1),'N1':(17.06,149.54,3),'N2':(33.41,147.85,1),'E2':(36.37,121.98,2),'E5':(40.41,157.62,0),'E4':(48.64,135.48,2),'E1':(35.42,109.54,0),'W3':(9.91,130.19,2),'W4':(10.78,142.27,4),'W5':(10.58,156.9,5),'S1':(14.41,115.56,3),'S2':(29.59,105.86,5)}
 world=s.STRtree([polyHouse(h)for h in H.values()]+[theatre])
 def add(p,kind,key,hero):
  x,y=xy(p)
  if any(hypot(x-a,y-b)<(3.75 if hero else 5.74) for a,b,*_ in T):return False
  if not(1.58<x<262.4 and 1.58<y<233.62)or len(world.query(Point(x,y),predicate='dwithin',distance=.274)):return False
  r=rng.uniform(1.58,2.62) if hero else rng.uniform(1.65,3.15)
  if key in ('C2','C1','N2','E2'):r={'C2':1.82,'C1':1.87,'N2':1.76,'E2':1.68}[key]
  h=(1.2 if kind==1 else 1.47)*r+1.92+(1 if kind==0 else 0)
  T.append([x,y,round(h,3),round(r,3),kind,key]);return True
 def corner(h,anchor=None):
  key=h['id'];hero=h['hero'];q=Polygon(h['parcel'][0],h['parcel'][1:]);z=polyHouse(h)
  space=q.buffer(-.354).difference(z.buffer(.411)).difference(fac(h['gate']).buffer(1.486))
  if space.is_empty:return
  for b in pp(space,.002):
   if anchor:pt=nearest_points(b,Point(*anchor[:2]))[0];i=anchor[2]
   else:pt=b.representative_point();i=kinds[len(T)]
   if add((pt.x,pt.y),i,key,hero):break
 for key,anchor in anchors.items():corner(H[key],anchor)
 kinds=[]
 for i,m in enumerate([55,33,55,22,33,22]):kinds.extend([i]*(m-sum(v[4]==i for v in T)))
 rng.shuffle(kinds)
 # Boulevard plane trees are chosen on the sidewalk, clear of crossing lines and stops.
 for k in [0,1]:
  for sign in [-1,1]:
   for l in np.arange(6,roads[k].length-6,10.4):
    if sum(t[4]==4 for t in T)>=33:break
    p=roads[k].interpolate(l);a=az(p.coords[0],roads[k].interpolate(l+.1).coords[0]);d=sign*(6.617 if k==0 else 4.943)
    pt=(p.x+sin(a)*d,p.y-cos(a)*d)
    if roads[1-k].distance(Point(pt))<13.2 or min(dist(pt,t['위치'])for t in survey['stops'])<6 or len(pedtree.query(Point(pt),predicate='dwithin',distance=.344)):continue
    add(pt,4,'road',False)
 kinds=[None]*len(T)
 out=[]
 for i,m in enumerate([55,33,55,22,33,22]):out.extend([i]*(m-sum(v[4]==i for v in T)))
 rng.shuffle(out);kinds+=out
 a=[h for h in H.values() if not h['hero']];rng.shuffle(a)
 for h in a:
  if len(T)>=220:break
  corner(h)
 return T
def connect(H):
 W=survey['w'];v=W['노드'];E=W['선'];n=len(v)
 # Add short links only, retaining the original 1,167 nodes and all edges.
 walls=s.STRtree([polyHouse(h)for h in H.values()]+[theatre])
 def append(pt):v.append(xy(pt));return len(v)-1
 def join(i,j):
  if i!=j:E.append([i,j,round(dist(v[i],v[j]),5)])
 def snap(pt,nmax):
  for j in sorted(range(nmax),key=lambda j:dist(pt,v[j])):
   if dist(pt,v[j])>7.84:break
   r=LineString([pt,v[j]])
   if len(walls.query(r,predicate='dwithin',distance=.16))==0:return j
 near=snap(link[-1],n);prev=near
 for x in [33.74,31.96,29.41,25.34,21.18,19.2,16.43]:
  i=append((x,118.16+.055*(x-15.11)));join(prev,i);prev=i
 count=len(v)
 for key,h in H.items():
  if not h['open'] or not h['hero']:continue
  gate=h['gate'];end=loc(gate,0,.234)
  j=snap(end,count)
  if j is None:continue
  k=append(end);join(j,k);h['node']=k
def mask(H,T):
 res=2048
 def px(p):return round(p[0]*res/264),round((235.2-p[1])*res/235.2)
 M=Image.new('L',(res,res),255);d=ImageDraw.Draw(M)
 for q in [polyHouse(h)for h in H.values()]+[theatre]:
  for w in pp(q):d.polygon(list(map(px,w.exterior.coords)),fill=0)
 for h in H.values():
  a=h['parcel'][0];d.line(list(map(px,a+[a[0]])),fill=44,width=2)
 for x,y,*_ in T:
  a,b=px((x,y));d.ellipse((a-3,b-3,a+3,b+3),fill=36)
 img=Image.blend(M.filter(ImageFilter.GaussianBlur(1.85)),M.filter(ImageFilter.GaussianBlur(9)),.55)
 img.save('ao.webp',quality=91)
def easements(H):
 # The survey rounds some elbow corners. Set only their boundary wall back.
 for h in H.values():
  q=Polygon(h['parcel'][0],h['parcel'][1:])
  lines=pedtree.query(q,predicate='intersects')
  if len(lines):
   p=q.difference(s.union_all([ped[i].buffer(.264,quad_segs=2)for i in lines]))
   h['fenceRing']=loops(max(pp(p),key=lambda b:b.area))[0]
def records(H,D):
 def write(name,data):
  with open(report/name,'w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows(data)
 a=[['원본','용도','원본 층','귀속 필지','틀','완성 층','귀속 겹침 m²','동일 조각에 걸친 필지','처리']]
 V=list(H.values());ps=[Polygon(h['parcel'][0],h['parcel'][1:])for h in V];tree=s.STRtree(ps)
 for j,g in enumerate(P[:-1]):
  idx=tree.query(g,predicate='intersects');edges=sorted([(g.intersection(ps[i]).area,i) for i in idx],reverse=True)
  if not edges or edges[0][0]<.007:edges=[(0,tree.nearest(g))]
  area,i=edges[0];h=V[i]
  h.setdefault('sourceIDs',[]).append(B[j]['id'])
  memo='최대 겹침' if area else '공터·도로, 가까운 필지 참조'
  a.append([B[j]['id'],survey['b'][j]['u'],survey['b'][j]['n'],h['id'],h['t'],h['levels'],round(area,4),' '.join(V[i]['id']for z,i in edges if z>.003),memo])
 a.append(['T01','남도극장',1,'T01','T01',1,round(theatre.area,3),'T01','원위치'])
 # Small residual areas belong to an existing gate. No second standalone house or doorway.
 annexes=[['여분','면적 m²','기존 필지','사용','공유 경계 m','외곽 좌표 m']]
 for k,(q,reason) in D.items():
  if q.area>=20 or reason=="빈터":continue
  length,t=max([(q.boundary.intersection(p.buffer(.002)).length,h['id'])for p,h in zip(ps,V)])
  if length<.005:t=min(H,key=lambda key:Polygon(H[key]['parcel'][0]).distance(q))
  annexes.append([k,round(q.area,3),t,'부속 터',round(length,3),json.dumps(loops(q))])
 write('annexed.csv',annexes)
 write('trace637.csv',a);write('height_review.csv',[a[0]]+[v for v in a[1:]if v[2]>=4 and v[2]!=v[5]])
 write('lots.csv',[['키','대표','틀','m²','원본 면적비','용도','층수 중앙값','면적 가중 중앙값','층수','마당 m²','대문 x','대문 y','문폭','열림','외곽 원본']]+[[h['id'],int(h['hero']),h['t'],round(h['site'],3),h['match'],h['use'],h['med'],h['wmed'],h['levels'],round(h['yard'],2),*xy(h['gate']),h['gate'][3],h['open'],' '.join(h['ids'])]for h in H.values()])
 write('vacant.csv',[['후보','면적 m²','사유','원본']]+[[k,round(q.area,2),v,' '.join(identity(q)['ids'])]for k,(q,v) in D.items()])
if __name__=='__main__':
 H,D,rr,extra,lines=pickle.load(open('build.cache','rb'))
 finishes(H);easements(H);trees=forest(H);connect(H);records(H,D);mask(H,trees)
 print('trees',len(trees),Counter(t[4]for t in trees),'doors',[(k,h['node'])for k,h in H.items() if 'node'in h])
 print([q for q in trees if q[-1] in demoStyle])
 for r,w in zip(street,roadWidths):r['폭_m']=w
 survey.update(b=list(H.values()),market=d['market'],trees=trees,spurs=[list(map(xy,l.coords))for l in lines],link=link)
 Path('plan.json').write_text(json.dumps(cleanNum(survey),ensure_ascii=False,separators=(',',':')),encoding='utf8')
 Path(report/'tests'/'retries.json').write_text(json.dumps(rr,ensure_ascii=False,indent=1),encoding='utf8')
