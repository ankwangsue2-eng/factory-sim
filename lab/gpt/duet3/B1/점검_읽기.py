# B1 점검표용 읽기 스크립트 (a19 코드 안 고침, 읽기만). 실행: python3 lab/gpt/duet3/B1/점검_읽기.py
import json,collections,sys,os
R=os.path.join(os.path.dirname(__file__),'../../a19/B1/')
s=open(R+'B1.js',encoding='utf-8').read()
F=json.loads(s[s.index('={')+1:].rstrip().rstrip(';'))
def area(poly):
    a=0
    for ring_i,ring in enumerate(poly):
        t=0
        for i in range(len(ring)):
            x1,y1=ring[i];x2,y2=ring[(i+1)%len(ring)];t+=x1*y2-x2*y1
        a+=abs(t)/2*(1 if ring_i==0 else -1)
    return a
def bbox(p):
    xs=[q[0] for pol in p for r in pol for q in r];ys=[q[1] for pol in p for r in pol for q in r]
    return min(xs),max(xs),min(ys),max(ys)
rooms={}
for r in F['rooms']:
    A=sum(area(pol) for pol in r['p']);b=bbox(r['p'])
    rooms[r['id']]=dict(n=r['n'],c=r['c'],A=A,b=b,op=r.get('op',0),nw=r['nw'])
print('== 방', len(rooms))
for k,v in rooms.items(): print(k,v['n'],v['c'],'op' if v['op'] else '','nw' if v['nw'] else '',round(v['A'],1),'X %.1f~%.1f Z %.1f~%.1f'%v['b'])
print('== 문', len(F['doors']))
D=collections.defaultdict(list)
for d in F['doors']:
    D[d['a']].append(d);D[d['b']].append(d)
for d in F['doors']: print(d['a'],'<->',d['b'],d['p'],d.get('w'),{k:v for k,v in d.items() if k not in('a','b','p','w')})
print('== 코어')
for c in F['cores']:
    for p in c['parts']: print(c['id'],p['n'],p['k'],p.get('sv'),round(sum(area(x) for x in p['p']),1),'X %.1f~%.1f Z %.1f~%.1f'%bbox(p['p']))
print('== 복도 넓이', round(sum(area(x) for x in F['corr']['p']),1))
print('== vl');[print(v) for v in F['vl']]
print('== keep',len(F['keep']))

# ---- 대칭(X 300 거울) : 방·코어 칸마다 거울 자리에 같은 종류가 있는지 (겹침 비율 IoU)
items=[(k,v['n'],v['c'],v['b'],v['A']) for k,v in rooms.items() if not v['nw']]
for c in F['cores']:
    for p in c['parts']: items.append((c['id']+'.'+p['n'],p['n'],p['k'],bbox(p['p']),sum(area(x) for x in p['p'])))
def iou(a,b):
    ix=max(0,min(a[1],b[1])-max(a[0],b[0]));iz=max(0,min(a[3],b[3])-max(a[2],b[2]));I=ix*iz
    U=(a[1]-a[0])*(a[3]-a[2])+(b[1]-b[0])*(b[3]-b[2])-I;return I/U if U else 0
print('== 대칭')
for k,n,c,b,A in items:
    m=(600-b[1],600-b[0],b[2],b[3])
    best=max(((iou(m,b2),k2,n2) for k2,n2,c2,b2,A2 in items if c2==c),default=(0,'',''))
    print('%-14s %-28s %-7s 거울짝=%s(%s) IoU=%.2f'%(k,n[:26],c,best[1],best[2][:14],best[0]))
# ---- 방마다 들어가는 문
print('== 방 들어가기')
for k,v in rooms.items():
    ds=D.get(k,[]);to=[(d['b'] if d['a']==k else d['a']) for d in ds]
    print(k,v['n'],'문',len(ds),'→',sorted(set(to)))
