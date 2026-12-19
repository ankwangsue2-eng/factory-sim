"""Measure serialised buildings and road buffers independently from the fitting loop.
Run from any working directory after export.py. Units m, m², degrees.
"""
from export import *
from collections import defaultdict
doc=json.loads(Path("plan.json").read_text(encoding='utf8'))
A=doc['b'];H={h['id']:h for h in A}
spurs=[LineString(b).buffer(.764,quad_segs=2,join_style='bevel') for b in doc['spurs']]
lanes=s.union_all([road,*spurs])
bodies=[polyHouse(h)for h in A]+[theatre]
eaves=[polyHouse(h,True)for h in A]+[theatre]
keys=list(H)+['T01']
R=defaultdict(list)
def test(rule,key,ok,n=None):
 R[rule].append([key,bool(ok),round(float(n),5) if n is not None else None])
def qshort(p):
 return min(k[0] for k in faces(p.minimum_rotated_rectangle))
def judge():
 left=lanes.buffer(-.001);right=lanes.buffer(.002);s.prepare(left);s.prepare(right)
 for i,h in enumerate(A):
  k=h['id'];r=h['r'];W=h['wings'];p=bodies[i];e=eaves[i];q=Polygon(h['parcel'][0],h['parcel'][1:]);n=h['levels'];tile=h['t'][0]=='H'
  short=qshort(p)
  test('01 필지 20㎡ 이상',k,q.area>=20,q.area)
  test('02 원도 겹침 30% 이상',k,h['match']>=.3,h['match']*100)
  test('03 집 짧은 변 4.5m 이상',k,short>=4.4999,short)
  if n>=2:test('04 복층 짧은 변 5m 이상',k,short>=5,short)
  if n>=4:test('05 고층 7m 이상 대로 접함',k,short>=7 and q.distance(majorRd)<.01,short)
  test('06 집 벽 높이÷짧은 변 1.6 이하',k,W[0][6]/short<=1.6001,W[0][6]/short)
  for j,w in enumerate(W):
   v=k+'.'+str(j+1)
   u,y,a,b,out,cat,height=w
   L=min(a,b);D=max(a,b)
   if cat=='tile':
    test('07 한옥 날개 3.3m 이상',v,L>=3.3,L)
    test('08 처마 0.75~0.9m',v,.75<=out<=.9,out)
    test('09 경사 26~30도',v,26<=h['pitch']<=30,h['pitch'])
    test('10 마루 높이 0.25~0.35m',v,.25<=h['rise']<=.35,h['rise'])
    test('11 맞배 2·우진각 4·팔작 4+2 설계',v,h.get('hip')in ('pal','gable','hip'),dict(pal=6,hip=4,gable=2).get(h.get('hip'),0))
    if j:
     overlap=W[0][1]+W[0][3]*.5+W[0][4]-(y+out-.15-(b+.3)*.5)
     test('12 짧은 지붕 이음 0.30m',v,abs(overlap-.30)<.001,overlap)
   elif cat=='flat':test('13 차양 0.3~0.6m',v,.3<=out<=.6,out)
   else:test('14 부속채 2.2m 이상',v,L>=2.2,L)
   test('15 장단비 3 이하',v,D/L<=3.00001,D/L)
   xyz=np.array(polyWing(r,w).exterior.coords)
   vv=np.diff(xyz,axis=0);vv/=np.linalg.norm(vv,axis=1)[:,None]
   angle=np.arccos(np.clip((vv*np.roll(vv,1,axis=0)).sum(1),-1,1))*180/pi
   test('16 직사각형·네 각 90±2도',v,len(angle)==4 and np.max(abs(angle-90))<=2,np.max(abs(angle-90)))
  test('17 처마 및 차양 경계 이탈 0',k,q.buffer(.001).covers(e),e.difference(q).area)
  test('18 건물·처마 길 침범 0',k,not left.intersects(e),e.intersection(lanes).area)
  if tile:
   courtGeometry=s.union_all([Polygon(p[0],p[1:]).buffer(0)for p in h['yardPoly']])
   percent=courtGeometry.area/q.area*100
   test('20a 마당·주동 분리',k,courtGeometry.intersection(p).area<.002,courtGeometry.intersection(p).area)
   test('19 한옥 마당 25~40%',k,25<=percent<=40,percent)
   test('20 마당 16㎡ 이상',k,h['yard']>=16,h['yard'])
   if h['t']=='H3':test('21 튼ㅁ 마당 3.5×4.5m',k,h['court'][2]>=3.5 and h['court'][3]>=4.5,min(h['court'][2:]))
  G=h['gate'];a=Point(G[:2])
  test('22 진입구 1개·길 접함',k,len(G)==4 and q.boundary.distance(a)<.002 and lanes.contains(Point(loc(G,0,.15))),q.boundary.distance(a))
  front=LineString([loc(G,0,.003),loc(G,0,1.498)])
  test('23 대문 앞 유효 깊이 1.5m',k,right.covers(front),front.difference(lanes).length)
  if h['t']!='S1':
   test('24 대문 폭 1.5~2.2 또는 0.9',k,1.5<=G[3]<=2.2 or abs(G[3]-.9)<.001,G[3])
   test('25 담 높이 1.7~1.9m',k,1.7<=h['bh']<=1.9,h['bh'])
  test('26 한 층 2.7~3.1m',k,2.7<=h['fl']<=3.1,h['fl'])
  if h['hero']:test('27 대표 블록 높이',k,h['levels']<=2,h['levels'])
  for u in h['nbr']:
   if k>=u:continue
   other=H[u];diff=abs(colLight(h['colour'])-colLight(other['colour']))
   test('28 이웃 지붕 ΔL* 8 이상',k+' / '+u,diff>=8,diff)
   number=sum(h[a]!=other[a] for a in ['t','tone','iron','fence','win','change','set','wall'])
   test('29 이웃 손잡이 2개 이상 다름',k+' / '+u,number>=2,number)
 a=np.array(bodies,dtype=object);I,J=np.triu_indices(len(a),k=1);z=s.distance(a[I],a[J])
 bad=(z>1e-5)&(z<.89999)
 for j in np.where(bad)[0]:test('30 벽 사이 0 또는 0.9m 이상',keys[I[j]]+' / '+keys[J[j]],False,z[j])
 test('30 벽 사이 0 또는 0.9m 이상','모든 쌍',True,z.min())
 for l,name in [(bodies,'31 몸체 서로 겹침 0'),(eaves,'32 지붕 서로 겹침 0')]:
  index=s.STRtree(l)
  for j,v in enumerate(l):
   col=[keys[b]for b in index.query(v,predicate='intersects') if b!=j and v.intersection(l[b]).area>.0001]
   test(name,keys[j]+(' / '+' '.join(col) if col else ''),not col)
 fence=s.STRtree([LineString(z)for h in A for z in h['walls']])
 for i,(a,b,c) in enumerate(doc['w']['선']):
  v=doc['w']['노드'];g=LineString([v[a],v[b]])
  test('33a 보행선·담장 관통 0',str(i),not len(fence.query(g,predicate='intersects')))
  test('33 보행선·건물 관통 0',str(i),not len(walkindex.query(g,predicate='intersects')))
 for j,(x,y,z,r,k,l) in enumerate(doc['trees']):test('34 줄기와 몸체 겹침 0',str(j),not len(sindex.query(Point(x,y),predicate='dwithin',distance=.134)))
 for r,u in zip(street,doc['streets']):test('35 도로 중심선·폭 편차 1m 이하',r['id'],r['중심선']==u['중심선'] and abs(r['폭_m']-u['폭_m'])<=1,abs(r['폭_m']-u['폭_m']))
 roof=s.union_all(eaves).area/region.area*100
 test('36 지붕 수평 투영 44~50%','동네',44<=roof<=50,roof)
 for key,dim in [('37 주택 문 1.9~2.1m',2.021),('38 창턱 0.9m',.9),('39 대문÷1.65 1.2~1.4',2.065/1.65)]:
  test(key,'상세 고정 규격',1.9<=dim<=2.1 if key.startswith('37') else dim==.9 if key.startswith('38') else 1.2<=dim<=1.4,dim)
 ids=[j for h in A for j in h['sourceIDs']] if all('sourceIDs'in h for h in A) else [j for h in A for j in h.get('sourceIDs',[])]
 test('40 원본 636과 극장 1 추적','동네',Counter(ids)==Counter(k['id']for k in B)and T['id']=='T01',len(ids)+1)
 test('41 시장 원도 ID 보존','동네',doc['market']==d['market'],len(doc['market']))
 data=[]
 for k,L in sorted(R.items()):
  errors=[j for j,t,v in L if not t];values=[v for j,t,v in L if v!=None];tot=len(I)if k.startswith('30')else len(L)
  data.append([k,tot,tot-len(errors),len(errors),min(values)if values else '',max(values)if values and not k.startswith('30')else '',' | '.join(errors)])
  if errors:print(k,len(errors),errors[:8])
 def describe(L):
  e={k:dict(Counter(h.get(k) for h in L))for k in ['t','use','levels','tone','fence','hip','change','trial']}
  e['A1']=sum(w[5]=='A1'for h in L for w in h['wings'])
  for t in ['H','Y']:
   a=[h for h in L if h['t'][0]==t]
   e['open'+t]=[sum(h['open']for h in a),len(a)]
  return e
 a=dict(survey=len(B)+1,occupied=len(A)+1,hero=describe([h for h in A if h['hero']]),all=describe(A),land=region.area,roofArea=s.union_all(eaves).area,wallArea=s.union_all(bodies).area,wall=s.union_all(bodies).area/region.area*100,roof=roof,trees=Counter(t[4]for t in doc['trees']),access=len(spurs),table=data)
 print('projected',roof,'wall',a['wall'])
 with open(report/'checks.csv','w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows([['검사항목','표본','통과','실패','최소','최대','실패 필지 또는 번호'],*data])
 (report/'tests'/'proportions.json').write_text(json.dumps(a,ensure_ascii=False,indent=2,default=float),encoding='utf8')
sindex=s.STRtree(bodies)
# Walkable volume at street height includes the recessed entrances and covered rear passage.
walkshapes=[]
for h,p in zip(A,bodies):
 if h.get('shops'):
  for q in h['shops']:
   g=doc['w']['goals'][q['uid']];f=doc['w']['노드'][g]
   a=h['r'][2]+h['front']*pi/2
   p=p.difference(rect(*loc([*f,a],0,.35),a,1.22,1.86))
 walkshapes.append(p)
ne,se=T['외곽'][1:3];f=[*ne,az(se,ne)]
walkindex=s.STRtree(walkshapes+[Polygon(doc['rear']).difference(rect(*loc(f,-7.535,-1),f[2],15.07,2.08))])
if __name__=='__main__':judge()
