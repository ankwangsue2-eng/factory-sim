"""Measure coverage on emitted edge intervals in world xyz metres, including partial overlaps."""
from pathlib import Path
from collections import defaultdict,Counter
import json,csv,math
R=Path(__file__).resolve().parents[1]/'report'
data=json.loads((R/'tests/edges.json').read_text())
plan=json.loads((R.parent/'src/plan.json').read_text())
A=plan['b']
def segments(q):
 return zip(q,q[1:]+q[:1])
by=defaultdict(list)
for i,(house,kind,q)in enumerate(data['floors']):
 for a,b in segments(q):by[house].append((i,kind,a,b,None))
for h,name,a,b,z in data['walls']:by[h].append((-1,name,a,b,z))
for h,name,a,b in data['rails']:by[h].append((-2,name,a,b,None))
def scan(remove=None):
 rows=[];heights=[];length=0;closed=0
 for i,(house,kind,q)in enumerate(data['floors']):
  for edge,(a,b) in enumerate(segments(q)):
   L=math.dist(a[:2],b[:2]);Z=a[2];u,v=(b[0]-a[0])/L,(b[1]-a[1])/L
   def proj(p):return (p[0]-a[0])*u+(p[1]-a[1])*v,(p[1]-a[1])*u-(p[0]-a[0])*v
   parts=[];elsewhere=[]
   for ix,name,c,d,z in by[house]:
    if ix==i or (ix==-2 and remove==(house,name,tuple(c))):continue
    t,x=proj(c);s,y=proj(d)
    if max(abs(x),abs(y))>(.025 if ix==-1 else .0015):continue
    lo=max(0,min(t,s));hi=min(L,max(t,s))
    if hi-lo<1e-6:continue
    if ix>=0 and abs(c[2]-Z)<=.600001:elsewhere.append((lo,hi,'연결',None,None))
    if ix==-1 and z-Z>=.9:elsewhere.append((lo,hi,name,None,None))
    if ix==-2:
     z0=c[2]-Z+(d[2]-c[2])*(lo-t)/(s-t)
     z1=c[2]-Z+(d[2]-c[2])*(hi-t)/(s-t)
     if min(z0,z1)>=.9-1e-6 and max(z0,z1)<=1.1+1e-6:parts.append((lo,hi,name,min(z0,z1),max(z0,z1)))
   if Z<=.6:elsewhere.append((0,L,'낮음',None,None))
   intervals=elsewhere+parts
   cuts=sorted({0,L,*[k for item in intervals for k in item[:2]]})
   names=set();miss=0;Hs=[];exposed=0
   for s,t in zip(cuts,cuts[1:]):
    if t-s<1e-6:continue
    fit=next((item for item in intervals if item[0]<=(s+t)/2<=item[1]),None)
    if fit is None:miss+=t-s;continue
    names.add(fit[2])
    if fit[3] is not None:Hs+=fit[3:];exposed+=t-s
   length+=exposed;closed+=int(bool(Hs))
   heights+=Hs
   rows.append([house,kind,i+1,edge+1,round(Z,4),round(L,4),'+'.join(sorted(names)),round(exposed,4),round(min(Hs),5)if Hs else '',round(max(Hs),5)if Hs else '',round(miss,6)])
 return rows,heights,length,closed
rows,H,length,n=scan()
probe=next((h,name,tuple(c)) for h,name,c,d in data['rails'] if h=='N2' and name=='위참')
bad=[r for r in rows if r[-1]]
fault=[r for r in scan(probe)[0] if r[-1]]
ladder=[i for i,(h,a,b,r) in enumerate(data['ladders']) if not any(h==h2 and math.dist(a[:2],c[:2])<.01 and c[2]-a[2]<.80 and d[2]-b[2]>.9 and q>=4 and w>=5 for h2,c,d,q,w in data['cages'])]
def saveCSV(name,rows):
 with open(R/(name+'.csv'),'w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows(rows)
saveCSV('rail_edges',[['필지','보행면','면 번호','변 번호','바닥 m','변 길이 m','접속 또는 보호','난간 길이 m','유효 최소 m','유효 최대 m','미보호 m']]+rows)
report={'surfaces':len(data['floors']),'edges':len(rows),'byKind':dict(Counter(r[1]for r in rows)),'railSegments':len(data['rails']),'openEdges':n,'railLength':round(length,2),'min':round(min(H),5),'max':round(max(H),5),'ladders':len(data['ladders']),'cageFailures':ladder,'unprotected':len(bad),'missing':bad,'negativeControl':fault}
(R/'tests/rail.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print({k:v for k,v in report.items() if k!='missing'},bad[:4])
with open(R/'checks.csv',encoding='utf-8-sig')as f:rows0=list(csv.reader(f))[:44]
assert len(rows0)==44 and not sum(int(r[3])for r in rows0[1:])
def check(name,N,errors,low='',high=''):
 rows0.append([name,N,N-len(errors),len(errors),low,high,' '.join(str(x)for x in errors[:20])])
check('42 보행면 열린 변 낙차 0.6 m 초과 보호 높이 0.9~1.1 m',len(rows),[r[0]for r in bad],report['min'],report['max'])
check('43 사다리 둘레 등받이와 보호틀',len(data['ladders']),ladder)
check('44 N2 위참 난간 1개 제거 시 미보호 검출',1,[]if len(fault)==1 and fault[0][1]=='위참'else['N2'])
ids=[s[1] for s in data['shops']if s[2]]
check('45 독립 시장 점포 원도 일대일 배정',53,[i for i in plan['market']if ids.count(i)!=1])
assert len(ids)==len(set(ids))==53
a=data['apertures'];check('46 주택 유리 0.278 m와 창턱 돌출 0.108 m',len(a),[h for h,t,s in a if abs(t-.278)>.001 or abs(s-.108)>.001])
check('47 전 필지 상세 모형 생성과 극장',413,[h['id'] for h in A if not any(j==h['id']and m==2 and t>0 for j,m,t,*_ in data['parts'])]+(['T01']if not data['cinema']else[]))
aux=[h for h in A if h['family']=='H']
check('48 한옥 부속채 또는 벽붙이 광',len(aux),[h['id'] for h in aux if not(h.get('lean') or any(w[5]=='A1'for w in h['wings']))])
# Check the onggi stands are fully inset from a roof with four independently verified parapets.
from shapely.geometry import Polygon
roofs={h:Polygon([p[:2]for p in q]) for h,n,q in data['floors'] if n=='옥상'}
jars=data['jarZones']
jar_errors=[h for h,q in jars if h not in roofs or not roofs[h].covers(Polygon([p[:2]for p in q])) or sum(1 for r in rows if r[0]==h and r[1]=='옥상' and '파라펫'in r[6] and not r[-1])!=4]
check('49 장독대가 네 변을 보호한 옥상 안에 위치',len(jars),jar_errors)
gates=[h for h in A if h['open'] and not h.get('shops')]
check('50 대문 안쪽 주동까지 1.5 m 이상 시야선',len(gates),[h['id']for h in gates if h['sight'][0]<1.5],min(h['sight'][0]for h in gates),max(h['sight'][0]for h in gates))
saveCSV('checks',rows0)
assert not sum(int(r[3])for r in rows0[1:]),rows0[-7:]
