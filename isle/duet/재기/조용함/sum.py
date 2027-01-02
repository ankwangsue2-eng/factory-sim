# python3 sum.py → 지도마다 앞(old)·뒤(now) 평균과 짝 차이(95% 흔들림). 씨앗이 같은 것끼리 짝
import json,glob,collections,math,sys
T=[2.04]*40
def ci(v):
    n=len(v);m=sum(v)/n
    if n<2:return m,float('nan')
    sd=math.sqrt(sum((x-m)**2 for x in v)/(n-1));t={5:2.78,8:2.36,10:2.26,20:2.09}.get(n,2.04 if n>=25 else 2.2);return m,t*sd/math.sqrt(n)
g=collections.defaultdict(dict)
for f in glob.glob('r/*.json'):
    r=json.load(open(f));k=f.split('/')[-1][:-5].split('_');g[(k[0],k[1],r['ver'])][r['seed']]=r
def gap(r,side):  # 전쟁이 시작된 해 사이의 가장 긴 틈(달력 햇수). side: 우리 전쟁만/온 세상
    y=sorted(w[0] for w in r['W'] if (w[1]>0 or not side));e=r['dead'] or 2030;p=[-4000]+y+[e];return max(b-a for a,b in zip(p,p[1:]))
def first(r,side): return min([w[0] for w in r['W'] if (w[1]>0 or not side)]+[r['dead'] or 2030])
def gap2(r,side):
    y=sorted(w[0] for w in r['W'] if (w[1]>0 or not side));p=y+[r['dead'] or 2030];return max([b-a for a,b in zip(p,p[1:])]+[0])
H=lambda r:max(1,((r['dead'] or 2030)+4000)/100)
M=[('전쟁/백 년',lambda r:r['wars']/H(r)),('걸려 온 전쟁/백 년',lambda r:r['onus']/H(r)),('걸려 온 전쟁 한 판',lambda r:r['onus']),('할 일 없는 해',lambda r:r['quiet']),('~기원전',lambda r:r['qB'][0]),('~1780',lambda r:r['qB'][1]),('1780~',lambda r:r['qB'][2]),('우리 전쟁 틈',lambda r:gap(r,1)),('세상 전쟁 틈',lambda r:gap(r,0)),('첫 세상 전쟁 해',lambda r:first(r,0)),('첫 우리 전쟁 해',lambda r:first(r,1)),('첫 전쟁 뒤 우리 틈',lambda r:gap2(r,1)),('첫 전쟁 뒤 세상 틈',lambda r:gap2(r,0)),('뺏긴 마을',lambda r:r['take']),('우리가 뺏김',lambda r:r['mine']),('1등 몫%',lambda r:r['top']*100),('남은 나라',lambda r:r['alive']),('내 마을',lambda r:r['my'])]
names={'small':'섬','big':'큰 대륙','earth':'여러 대륙','crumbs':'흩어진 섬들'}
if __name__=='__main__':
    other=sys.argv[1] if len(sys.argv)>1 else 'old';base='now'
    for (m,n) in sorted({(k[0],k[1]) for k in g}):
        A,B=g.get((m,n,other),{}),g.get((m,n,base),{});s=sorted(set(A)&set(B))
        if not s:continue
        print(f"## {names[m]} 나라 {A[s[0]]['ns']} · 짝 {len(s)}판 · 무너짐 {other} {sum(A[i]['dead'] is not None for i in s)} / {base} {sum(B[i]['dead'] is not None for i in s)} · 오류 {sum(A[i]['er']+B[i]['er'] for i in s)}")
        for t,f in M:
            a,ca=ci([f(A[i]) for i in s]);b,cb=ci([f(B[i]) for i in s]);d,cd=ci([f(B[i])-f(A[i]) for i in s])
            print(f"  {t:14} {a:8.2f} ±{ca:.2f} → {b:8.2f} ±{cb:.2f}  차이 {d:+.2f} ±{cd:.2f} {'모름' if abs(d)<=cd else ''}")
