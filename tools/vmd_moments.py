#!/usr/bin/env python3
"""행동 자리(packs/moments17-<층>*.js 의 점)를 새 진열 자리로 옮김. python3 tools/vmd_moments.py 4F [2F …]
점마다 가장 가까운 집기를 찾아(고치기 전 판의 처음 자리·놓인 자리 모두 봄) 그 집기의 새 자리로. 없어진 집기는 같은 매장 같은 종류의 가장 가까운 것으로.
늘 고치기 전 판(BASE)에서 다시 계산하므로 몇 번 돌려도 같음. shops26_vmd.py 다음에"""
import json,math,os,re,subprocess,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');BASE='190d43333';A='lab/gpt/a26/packs/'
old=lambda f:subprocess.run(['git','show',BASE+':'+f],cwd=R,capture_output=True,check=True).stdout.decode()
dat=lambda t:json.JSONDecoder().raw_decode(t[t.index('const DATA=')+11:])[0]
D0=dat(old(A+'shops26.js'));D1=dat(open(R+'/'+A+'shops26.js',encoding='utf8').read());M0=json.loads(old('tools/shops26_items.json'));M1=json.load(open(R+'/tools/shops26_items.json'))
for F in sys.argv[1:]:
    if not D1.get(F,{}).get('vmd'):print(F,'새 배치 아님');continue
    I0,I1=M0[F]['items'],M1[F]['items'];o,n=D0.get(F,{'it':{}}),D1[F];gone={str(i) for i in n['rm']};src={str(a):str(b) for a,b,_ in n['nw']};P0=[];P1={}
    for k,q in I0.items():
        if q.get('x') is None:continue
        P0.append((q['x'],q['y'],k))
        if k in o['it']:P0.append((*o['it'][k][:2],k))
    for k,q in I1.items():
        if q.get('x') is not None and k not in gone:P1[k]=n['it'].get(k,[q['x'],q['y']])[:2]
    for k in src:
        if k in n['it']:P1[k]=n['it'][k][:2]
    kind=lambda k:(I1.get(src.get(k,k)) or I0[k])['kind'];room=lambda k:(I1.get(k) or I0.get(k) or {}).get('zone') or ''
    near={i:room(str(i)) for a,b,i in n['nw']};rm_of={str(a):room(str(c)) for a,b,c in n['nw']};moved=0;far=0;tot=0
    def go(p):
        global moved,far,tot
        x,y=p[0]-260,18-p[1];d,k=min((math.hypot(x-a,y-b),k) for a,b,k in P0);tot+=1
        if not room(k) and k not in gone or d>2.5:far+=d>2.5;return p
        if k in P1:X,Y=P1[k]
        else:
            z=room(k);c=[v for v in P1 if rm_of.get(v,room(v))==z and kind(v)==kind(k)] or [v for v in P1 if rm_of.get(v,room(v))==z]
            if not c:return p
            X,Y=min((P1[v] for v in c),key=lambda v:math.hypot(v[0]-x,v[1]-y))
        moved+=1;return [round(260+X,3),round(18-Y,3),*p[2:]]
    for f in (f'moments17-{F}.js',f'moments17-{F}-b.js'):
        if not os.path.exists(f'{R}/{A}{f}'):continue
        t=old(A+f);i=t.index('`,{')+2 if '-b' in f else t.index('=',t.index('"%s"'%F))+1;d,e=json.JSONDecoder().raw_decode(t[i:])
        def walk(v):
            for k,q in (v.items() if isinstance(v,dict) else enumerate(v)):
                if k=='points':v[k]=[go(p) for p in q]
                elif k=='places' and isinstance(q,dict):
                    for s in q:q[s]=[go(p) for p in q[s]]
                elif isinstance(q,(dict,list)) and k not in('models','stage'):walk(q)
        walk(d);open(f'{R}/{A}{f}','w',encoding='utf8').write(t[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+t[i+e:])
    print(F,'점',tot,'옮김',moved,'집기에서 먼 점(그대로)',far)
