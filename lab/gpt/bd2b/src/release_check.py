"""Cross-check the approved building shells, original 43 rules, runtime renders, and survey IDs."""
from pathlib import Path
import csv, json, math, base64, re
from collections import Counter
from PIL import Image
P=Path(__file__).resolve().parent
R=P.parent/'report';T=R/'tests'
def get(f):return json.loads(f.read_text(encoding='utf8'))
def table(f):return list(csv.reader(f.open(encoding='utf-8-sig')))
A=get(P/'approved.json');B=get(P/'plan.json')
checks=table(R/'checks.csv')[1:];previous=table(R/'compare/A_checks.csv')[1:]
assert len(previous)==43 and [r[0] for r in previous]==[r[0]for r in checks[:43]]
assert all(int(r[1])==int(r[2])and int(r[3])==0 for r in checks)
a={h['id']:h for h in A['b']};b={h['id']:h for h in B['b']}
assert set(a)==set(b)and len(b)==412 and A['theatre']==B['theatre']
for i,h in a.items():
 k=b[i];assert all(h[n]==k[n]for n in ('parcel','r','levels','gate','t'))
 assert [w[:6]for w in h['wings']]==[w[:6]for w in k['wings']]
assert all(A[n]==B[n]for n in ['g','w','streets','cross','stops','park','market'])
market=table(R/'market53.csv')[1:]
assert len(market)==len(set(r[1]for r in market))==len(set((r[2],r[3])for r in market))==53
assert set(B['market'])==set(r[1]for r in market)
for n,raw,h,j,*_ in market:assert b[h]['shops'][int(j)-1]['uid']==raw
edges=get(T/'edges.json');rails=get(T/'rail.json')
assert len(rails['negativeControl'])==1 and not rails['missing'] and not rails['cageFailures']
assert len(edges['jarZones'])==212
assert len(set(r[0] for r in edges['parts']if r[1]==2 and r[2]>0))==412 and edges['cinema']>0
html=(P.parent/'index.html').read_text(encoding='utf8')
assert html.count('data:image/webp;base64,')==15 and 'chalkMat'not in html and 'bool plain='not in html
assert (P/'plan.json').read_text(encoding='utf8') in html
Aviews=get(T/'cameras_A.json');Bviews=get(T/'cameras.json')
locations=[]
for n in range(1,15):
 c='C'+str(n);s=Bviews[c];m=s['stats']
 assert s['renderPixels']==[1920,1080]and not s['glError'] and m['coldCalls']<=60 and s['clock']==0
 assert Image.open(R/(c+'.png')).size==(1920,1080)
 if n<=7:
  v=Aviews[c];assert v['view']==s['view']and v['clock']==s['clock'] and v['renderPixels']==s['renderPixels']
  assert Image.open(R/'compare'/('A_'+c+'.png')).size==(1920,1080)
  locations.append([c,*s['view'],max(abs(x-y)for x,y in zip(v['view'],s['view']))])
s=Bviews['C1']['stats']
assert s['lod']['count']==412 and s['total']==413 and s['people']==40 and s['trees']==220
assert 14<=get(T/'palette.json')['C1']['median']<=20
people=get(T/'residents.json')
assert len(people)==len({tuple(row[1:])for row in people})==40
size=len(html.encode());assert size<=15000000
with (R/'camera_match.csv').open('w',encoding='utf-8-sig',newline='')as f:
 csv.writer(f).writerows([['시점','동 m','북 m','높이 m','방위각','고도각','보기 폭 또는 눈높이 화각 계수','A와 최대 차이'],*locations])
trees=[]
for x,y,z,r,k,i in B['trees']:
 if i not in b:continue
 h=b[i];w=h['wings'][0]
 base=w[6]+((min(w[2:4])*.5+w[4])*math.tan(h['pitch']*math.pi/180)+.39 if h['t'][0]=='H'else(1.93 if h['french']else 1.09))
 trees.append(z/base)
treeMid=round(sorted(trees)[len(trees)//2],3)
report=dict(sizeBytes=size,unchangedParcels=len(b)+1,complete=len(b)+1,priorBlocks=sum(1 for h in a.values()if h['hero']),formerWhite=sum(1 for h in a.values()if not h['hero'])+1,
 white=0,proportions=len(previous),extra=len(checks)-len(previous),failures=sum(int(r[3]) for r in checks),
 families=Counter(h['family']for h in b.values()),marketLots=len(set(r[2]for r in market)),marketBays=len(market),nonOverlappingSource=[r[1]for r in market if float(r[-1])==0],
 sightLines=len([h for h in b.values() if h['open'] and not h.get('shops')]),trackedTreeMedian=treeMid,treeCount=len(B['trees']),treeCap=sum(1 for t in B['trees']if t[2]==14.8),treeRelocations=sum(x[:2]!=y[:2] for x,y in zip(A['trees'],B['trees'])),viewsMatched=len(locations),
 maxColdCalls=max(v['stats']['coldCalls']for v in Bviews.values()),maxColdTriangles=max(v['stats']['coldTriangles']for v in Bviews.values()),
 residents=Counter(h[1]for h in people),gear=s['infrastructure'],yard=Counter(k for h in b.values()for k,*_ in h['yardItems']))
(T/'release.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(report)
