#!/usr/bin/env python3
"""지하 1층 와인 매장 섬 58개를 휜 바깥벽과 같은 중심의 호 줄로 (광수 12/27). python3 tools/vmd_wine.py
packs/market.js 의 자리(basis·poly·box·fv)와 tools/shops26_items.json 을 고침. 늘 고치기 전 자리에서 계산(몇 번 돌려도 같음). 상품·개수는 그대로"""
import json,math,os,subprocess
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P='lab/gpt/a26/packs/market.js';BASE='190d43333'
old=json.JSONDecoder().raw_decode((lambda t:t[t.index('{"key":"B1"'):])(subprocess.run(['git','show',BASE+':'+P],cwd=R,capture_output=True,check=True).stdout.decode()))[0]
s=open(R+'/'+P,encoding='utf8').read();i=s.index('{"key":"B1"');d,n=json.JSONDecoder().raw_decode(s[i:])
wine={v['id']:v['basis'] for v in old['objs'] if v['kind']=='island' and v['room'].startswith('CAVELIAN')};assert len(wine)==58
# 짝(등 맞댄 두 개) 29쌍: 벽 쪽 줄부터, 북쪽부터
pair={}
for k,b in wine.items():pair.setdefault((round((b[0]-66.33)/2.2),b[1]),[]).append((b[0],k))
L=[sorted(v,reverse=True) for _,v in sorted(pair.items(),key=lambda t:(-t[0][0],-t[0][1]))];assert len(L)==29 and all(len(v)==2 for v in L)
O=(40.,24.);A=(.061,.292)   # 두 덩어리가 시작하는 방사선(모든 줄 같은 선)
slot=[(r,t0,j) for r,c in ((33.8,(5,5)),(31.6,(5,4)),(29.4,(4,3)),(27.2,(3,0))) for t0,m in zip(A,c) for j in range(m)];assert len(slot)==29
to={}
for (r,t0,j),v in zip(slot,L):
    for (x,k),e in zip(v,(1,-1)):
        t=t0+(j+.5)*1.215/r;q=r+e*.253;to[k]=(O[0]+q*math.cos(t),O[1]-q*math.sin(t),t)
f=lambda v:round(v,4)
for v in d['objs']:
    if v['id'] in to:
        x,y,t=to[v['id']];c,z=math.cos(t),math.sin(t);v['basis'][:4]=[f(x),f(y),f(-z),f(-c)];v['fv']=[f(-z),f(-c)];v['poly']=[[round(x+u*c+w*z,3),round(y-u*z+w*c,3)] for u,w in((-.25,.6),(.25,.6),(.25,-.6),(-.25,-.6))];X=[p[0] for p in v['poly']];Y=[p[1] for p in v['poly']];v['box']=[min(X),min(Y),max(X),max(Y)]
open(R+'/'+P,'w',encoding='utf8').write(s[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+s[i+n:])
J=R+'/tools/shops26_items.json';M=json.load(open(J))
for k,(x,y,t) in to.items():
    q=M['B1']['items'].get(str(k))
    if q:v=next(v for v in d['objs'] if v['id']==k);q.update(x=f(x),y=f(y),poly=v['poly'])
json.dump(M,open(J,'w'),ensure_ascii=False,separators=(',',':'));print('와인 섬',len(to),'개, 줄 4')
