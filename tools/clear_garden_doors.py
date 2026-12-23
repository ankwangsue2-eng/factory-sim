#!/usr/bin/env python3
"""중정(정원·푸드코트)으로 나가는 문 앞을 비웁니다. 4~7층 공통.
쓰는 법: python3 clear_garden_doors.py <a26 폴더> 4F 5F 6F 7F   (여러 번 돌려도 결과가 같습니다)
packs/floor-NF.js 첫 줄 자료의 긴 의자·쓰레기통·화분만 만집니다. 새 층 파일을 받은 뒤 다시 돌리면 됩니다.
좌표는 도면 x,y (화면 x=260+x, z=18-y)."""
import json,sys,re
root,floors=sys.argv[1],sys.argv[2:]
# 문: (벽 방향, 벽 자리, 시작, 끝) — 위에서 찍은 사진으로 잼. 앞뒤 0.3 m 더 비움
N=('x',62.36,38.1,41.9);W1=('y',19.64,52.45,55.8);E1=('y',60.36,52.5,55.7);W2=('y',19.64,15.4,18.55);E2=('y',60.36,15.4,18.55)
DOORS={'4F':[N,W1,E1,W2,E2],'5F':[N,W1,E1],'6F':[N,W1,E1],'7F':[N,W1,E1]}
def shift(q,dx,dy):
    q['x']=round(q['x']+dx,4);q['y']=round(q['y']+dy,4);q['게임']=[round(260+q['x'],3),round(18-q['y'],3)]
    q['poly']=[[round(a+dx,3),round(b+dy,3)] for a,b in q['poly']]
for f in floors:
    p=f'{root}/packs/floor-{f}.js';s=open(p,encoding='utf-8').read();st=s.index('{')
    d,end=json.JSONDecoder().raw_decode(s[st:]);U=next(v for k,v in d.items() if re.fullmatch(r'unit\d+',k) or k==f'unit{f[:-1]}')
    items=U['items'];kill=[];log=[]
    for ax,wall,a,b in DOORS[f]:
        i=0 if ax=='x' else 1;o=1-i
        for pair in items:
            j,q=pair
            if q.get('kind') not in('cbench','recy','plant') or q.get('room')!='복도':continue
            c=(q['x'],q['y'])
            if abs(c[o]-wall)>.6:continue
            v=[r[i] for r in q['poly']];lo,hi=min(v),max(v)
            if hi<=a or lo>=b:continue
            half=(hi-lo)/2;moved=False
            if q['kind']=='recy':   # 쓰레기통은 없애지 않고 문 옆 빈자리로
                for t in (b+.15+half,a-.15-half):
                    busy=[r for r in items if r is not pair and r[0] not in kill and r[1].get('room')=='복도' and abs((r[1]['x'],r[1]['y'])[o]-wall)<.6 and min(w[i] for w in r[1]['poly'])<t+half and max(w[i] for w in r[1]['poly'])>t-half and not (min(w[i] for w in r[1]['poly'])<b+.05 and max(w[i] for w in r[1]['poly'])>a-.05)]
                    if any(r[1]['kind']!='plant' for r in busy):continue
                    kill+=[r[0] for r in busy];dt=t-c[i];shift(q,dt if i==0 else 0,dt if i==1 else 0);log.append(f'쓰레기통 {j} → {t:.2f}');moved=True;break
            if not moved:kill.append(j);log.append(f"{q['kind']} {j} 뺌")
    for j,q in items:   # 서쪽 벽 소화기함(도면 y 50.6)에 파묻힌 화분을 옆으로
        if q.get('kind')=='plant' and q.get('room')=='복도' and abs(q['x']-19.64)<.1 and 50<q['y']<50.6:
            shift(q,0,51.75-q['y']);log.append(f'화분 {j} → 소화기함 옆으로')
    U['items']=[r for r in items if r[0] not in kill]
    if log:
        open(p,'w',encoding='utf-8').write(s[:st]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+s[st+end:])
    print(f,len(items),'→',len(U['items']),log or '이미 비어 있음')
