# 배치 틀 8종 — 가상 모양에 같은 생성기를 돌려 그림으로
import math,json,sys
from shapely.geometry import Polygon,box as sbox,Point
import gen as G, templates as TT
OUT=sys.argv[1]
def sector(c,r0,r1,t0,t1,n=40):
  pts=[(c[0]+r1*math.cos(t0+(t1-t0)*k/n),c[1]+r1*math.sin(t0+(t1-t0)*k/n)) for k in range(n+1)]
  pts+=[(c[0]+r0*math.cos(t1-(t1-t0)*k/n),c[1]+r0*math.sin(t1-(t1-t0)*k/n)) for k in range(n+1)]
  return Polygon(pts)
C=[]
# (키, 이름, 매장 다각형, 복도 다각형, 문[x,y,w,각], 창고문[(x,y,w)], 업종틀, 곡선중심, 설명)
C.append(('틀1','넓고 얕은 직사각(앞면이 긴 매장)',sbox(0,0,16,8),sbox(-6,-8,22,0),[8,0,1.8,0],[(13,8,0.9)],'여성복',None))
C.append(('틀2','좁고 깊은 직사각(앞 8 m·깊이 16 m)',sbox(0,0,8,16),sbox(-6,-8,14,0),[4,0,1.8,0],[(6.5,16,0.9)],'핸드백',None))
C.append(('틀3','큰 앵커(250 ㎡ 이상, 문 1~2곳)',sbox(0,0,24,11),sbox(-6,-8,30,0),[12,0,2.4,0],[(3,11,0.9)],'명품종합',None))
C.append(('틀4','코너 매장(두 면이 복도)',sbox(0,0,10,10),Polygon([(-6,-8),(18,-8),(18,16),(10,16),(10,0),(-6,0)]),[5,0,1.8,0],[(1.5,10,0.9)],'명품부티크',None))
C.append(('틀5','좁고 긴 매장(앞 4.5 m, 깊이 14 m)',sbox(0,0,4.6,14),sbox(-6,-8,11,0),[2.3,0,1.6,0],[(2.3,14,0.9)],'여성슈즈',None))
P6=sector((0,0),24,35,math.radians(-110),math.radians(-70))
C.append(('틀6','곡선 벽 매장(뒤벽이 둥근 바깥벽, 앞이 안쪽 곡선)',P6,Point(0,0).buffer(24.02).difference(Point(0,0).buffer(18)),[0,-24,2.0,0],[(8.5,-33.5,0.9)],'시계주얼리',(0,0)))
P7=Polygon([(0,0),(3.6,0),(3.6,4),(9,4),(9,12),(-5.4,12),(-5.4,4),(0,4)])
C.append(('틀7','병목형(앞이 좁고 뒤가 넓음)',P7,sbox(-8,-8,12,0),[1.8,0,1.6,0],[(-5.4,8,0.9)],'명품부티크',None))
C.append(('틀8','아주 작은 부티크(25 ㎡ 이하)',sbox(0,0,6,3.4),sbox(-4,-6,10,0),[3,0,1.6,0],[],'소품부티크',None))
rows=[]
for key,name,P,corr,door,sd,tp,arc in C:
  sid='T-'+key
  d={'retail20':[{'id':sid,'name':key+' '+name,'door':[door[0],door[1],2.65,door[2],door[3]],'fixtures':[]}],
     'doors':[(x+260,18-y,0,w,'card','x') for x,y,w in sd]}
  allp=[(sid,'shop',name,P)]
  G.load=lambda fl,d=d,allp=allp,corr=corr:(d,allp,corr.buffer(0.05))
  st=dict(이름=key,틀=tp,종류=name)
  if arc: st['곡선']=arc
  G.STORE[('틀',sid)]=st
  res,PP,al,s,bs=G.run('틀',sid)
  Rg=res.pop('_Rg',None)
  res['틀이름']=name
  json.dump(res,open(f'{OUT}/{key}_{name.split("(")[0].strip().replace(" ","_")}.json','w'),ensure_ascii=False,indent=1)
  G.draw(res,PP,al,s,bs,f'{OUT}/{key}_{name.split("(")[0].strip().replace(" ","_")}.png')
  q=res['숫자']; rows.append((key,name,tp,round(P.area),q)); print(key,name,round(P.area),q,flush=True)
json.dump([[r[0],r[1],r[2],r[3],r[4]] for r in rows],open(f'{OUT}/_틀_숫자.json','w'),ensure_ascii=False,indent=1)
