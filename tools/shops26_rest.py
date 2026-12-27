#!/usr/bin/env python3
"""휜 매대 위에서 받침 없이 떠 있는 상품을 내려놓음 (광수 12/26 "겹침·뜬 물건"). python3 tools/shops26_rest.py [--보기]
  shops26_make.py → shops26_tills.py → 이것 순서로 돌림(몇 번 돌려도 같음). --보기 = 세기만 하고 안 씀, 하나라도 있으면 끝값 1
① 옛 양면곤도라·끝매대의 칸 상품을 평대에 올려 윗칸이 허공에 떴던 곳 → 그 칸만 같은 굽음의 양면 곤도라(gond2)로 바꾸고 상품은 제 칸으로
② 평대(fan) 위 상품 묶음마다 바로 밑(상판 또는 아래 상품 윗면)까지 3 cm 넘게 비면 그만큼 내림
상품 크기 = 2·3층 .bin, 나머지 tools/shops26_lots.json"""
import json,math,os,re,sys,collections
from shapely.geometry import Polygon
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P=R+'/lab/gpt/a26/packs/shops26.js';src=open(R+'/tools/shops26_make.py').read()
g={'__file__':R+'/tools/shops26_make.py','__name__':'읽기'};exec(src[:src.index('def clusters')],g);LOTS,M=g['LOTS'],g['MAP']
s=open(P).read();m=re.search(r'(?m)^const DATA=(.*?);?(//@자료.*)?$',s);D,_=json.JSONDecoder().raw_decode(m[1]);total=0;G=.03
LV=[.1,.5,.9]
for F,d in D.items():
    src26={str(n[0]):str(n[1]) for n in d.get('nw',[])};item=lambda k:M[F]['items'].get(src26.get(k,k),{});lots=lambda k:{str(q[0]):q[1:] for q in LOTS.get(F,{}).get(src26.get(k,k),[])}
    by=collections.defaultdict(list)
    for k,r in d['it'].items():
        if len(r)>6:by[r[6]].append(k)
    n1=n2=0;most=0
    for gi in list(by):
        f=d['fx'][gi]
        if f['k']!='fan' or not any(re.search('곤도라|끝매대',item(k).get('label','')) and any(lots(k).get(n) and lots(k)[n][2]+v[3]>f['h']+.2 for n,v in d['gr'].get(k,{}).items()) for k in by[gi]):continue
        for k in [k for k in by[gi] if k.isdigit() and 4000<=int(k)<9000]:d['it'].pop(k);d['gr'].pop(k,0);d['nw']=[q for q in d['nw'] if str(q[0])!=k];by[gi].remove(k)   # 빈틈 채운 상품(shops26_vmd.py)은 곤도라로 나뉘면 뺌
        # 이 매대를 집기 하나씩으로 나눔(같은 호 위라 이어져 보임)
        for j,k in enumerate(by[gi]):
            r=d['it'][k];go=re.search('곤도라|끝매대',item(k).get('label',''));q=dict(f,x=r[0],y=r[1],a=r[2],w=r[3])
            if go:q.update(k='gond2',h=1.35,L=[[0,r[3],z] for z in LV])
            if j:d['fx'].append(q);r[6]=len(d['fx'])-1
            else:d['fx'][gi]=q
            if not go:continue
            r[5]=1.35;n1+=1;c,t=math.cos(r[2]),math.sin(r[2]);L=lots(k)
            for n,v in d['gr'].get(k,{}).items():
                if n not in L:continue
                z=L[n][2];to=min(LV+[1.35],key=lambda q:abs(q-z));cu,cv=v[4],v[5]
                v[:4]=[round(r[0]+c*cu+t*cv,3),round(r[1]+t*cu-c*cv,3),r[2],round(to-z,4)]
    by=collections.defaultdict(list)
    for k,r in d['it'].items():
        if len(r)>6:by[r[6]].append(k)
    for gi,ks in by.items():
        f=d['fx'][gi]
        if f['k']!='fan':continue
        S=[]
        for k in ks:
            L=lots(k)
            for n,v in d['gr'].get(k,{}).items():
                if n not in L:continue
                b=L[n];c,t=math.cos(v[2]),math.sin(v[2]);p=[(v[0]+c*u+t*w,v[1]+t*u-c*w) for u,w in((b[0]-v[4],b[1]-v[5]),(b[3]-v[4],b[1]-v[5]),(b[3]-v[4],b[4]-v[5]),(b[0]-v[4],b[4]-v[5]))]
                S.append([b[2]+v[3],b[5]-b[2],Polygon(p),v])
        S.sort(key=lambda q:q[0]);put=[]
        for q in S:
            z,h,p,v=q;top=f['h']
            for z2,h2,p2 in put:
                if z2+h2>top and z2<z-.01 and p.intersection(p2).area>.25*min(p.area,p2.area):top=z2+h2
            gap=z-top
            if gap>G:v[3]=round(v[3]-gap,4);z-=gap;n2+=1;most=max(most,gap)
            put.append((z,h,p))
    total+=n1+n2;print(F,'곤도라로 바꾼 칸',n1,'· 내려놓은 묶음',n2,'· 가장 많이 뜬 것',round(most*100),'cm')
if '--보기' in sys.argv:print('뜬 상품',total,'건');sys.exit(1 if total else 0)
line='const DATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+(';' if m[0].split('//@')[0].rstrip().endswith(';') else '')+(m[2] or '')
open(P,'w').write(s[:m.start()]+line+s[m.end():])
