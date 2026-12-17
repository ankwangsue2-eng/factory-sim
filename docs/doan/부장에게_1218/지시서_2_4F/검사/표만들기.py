# 표만들기.py — json 원본에서 표를 뽑아 지시서 틀(검사/틀.md)의 {{표}} 자리에 넣는다. 손으로 숫자를 적지 않음.
import json,math,os,re,subprocess
W='/home/claude/wt6/lab/gpt/duet3/2F14F/'; R='/home/claude/factory-sim/'; A=R+'lab/gpt/a19/'
H=os.path.dirname(os.path.abspath(__file__)); FL=('2F','3F','4F')
J=lambda p:json.load(open(p,encoding='utf-8'))
PL={f:J(W+f'{f}/plan_{f}.json')['plan'] for f in FL}; FX={f:J(W+f'{f}/집기_{f}.json') for f in FL}
OLD={f:J(A+f'src/layout198/floor-{f}.json') for f in('1F',)+FL+('5F',)}
EV=json.loads(subprocess.check_output(['node',H+'/ev_바꿔보기.js',A]))
n=lambda v:(f'{v:.2f}'.rstrip('0').rstrip('.') if abs(v)>=.005 else '0')
def bb(rings):
    p=[q for r in rings for q in r]; return min(q[0] for q in p),min(q[1] for q in p),max(q[0] for q in p),max(q[1] for q in p)
def pbb(mp): return bb([r for g in mp for r in g])
def rg(b): return f'{n(b[0])}~{n(b[2])} / {n(b[1])}~{n(b[3])}'
def XZ(b): return f'{n(260+b[0])}~{n(260+b[2])} / {n(18-b[3])}~{n(18-b[1])}'
def ar(r): return abs(sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r)))/2)
def tab(name,head,rows): return f'<!--표:{name}-->\n| '+' | '.join(head)+' |\n|'+'---|'*len(head)+'\n'+'\n'.join('| '+' | '.join(str(c) for c in r)+' |' for r in rows)+'\n<!--끝-->'
T={}
# 뼈대
old={f:{(c[0],c[1],c[2].split('(')[0]):bb([c[3]]) for c in OLD[f]['cores']} for f in OLD}
key=lambda s:(s['kind'],s['id'],s['name'])
rows=[]
for s in PL['4F']['skeleton']:
    b=pbb(s['poly']); o=old['4F'].get(key(s)); o5=old['5F'].get(key(s))
    if o is None: st='새로 생김'
    elif max(abs(x-y) for x,y in zip(b,o))<.02: st='같음'
    else: st=f'옮김 {n(math.hypot((b[0]+b[2]-o[0]-o[2])/2,(b[1]+b[3]-o[1]-o[3])/2))}'
    rows.append((s['id'],s['name'],rg(b),XZ(b),rg(o) if o else '없음',st))
T['뼈대']=tab('뼈대',['이름표','무엇','새 x / y','새 X / Z','a19 지금 x / y (2~4층 같음)','가운데 이동 m'],rows)
gone=[(c[1],c[2],rg(bb([c[3]])),XZ(bb([c[3]]))) for c in OLD['2F']['cores'] if not any(key(s)==(c[0],c[1],c[2].split('(')[0]) for s in PL['2F']['skeleton'])]
g4={(c[1],c[2]) for c in OLD['4F']['cores']}; g3={(c[1],c[2]) for c in OLD['3F']['cores']}
T['빼는뼈대']=tab('빼는뼈대',['이름표','무엇','지금 x / y','지금 X / Z','있는 층'],[g+('2·3·4층' if g[:2] in g4 and g[:2] in g3 else '2층만',) for g in gone])
# EV
rows=[]; N=EV['바꿈']['4F']['shafts']; O={s['id']:s for s in EV['지금']['4F']['shafts']}
fc=lambda s:', '.join(f"({n(d['x'])}, {n(d['z'])}) {'동' if d['nx']>0 else '서' if d['nx']<0 else '남' if d['nz']>0 else '북'} {n(d['w'])}" for d in s['faces']) or '문 없음'
by=lambda s:f"{n(s['bay'][0])}~{n(s['bay'][2])} / {n(s['bay'][1])}~{n(s['bay'][3])}"
for s in N:
    if s['id'].startswith('EV-'): continue
    o=O[s['id']]; mv=[(s['bay'][0]+s['bay'][2]-o['bay'][0]-o['bay'][2])/2,(s['bay'][1]+s['bay'][3]-o['bay'][1]-o['bay'][3])/2]
    rows.append((s['id'],by(s),fc(s),by(o),fc(o),f'{n(mv[0])} / {n(mv[1])}'))
T['EV']=tab('EV',['lift18 이름','새 X / Z','새 문 (X, Z) 보는 쪽 폭','지금 X / Z','지금 문','이동 X / Z'],rows)
T['EV뺌']=', '.join(i for i in O if i not in {s['id'] for s in N})
T['에스컬']=tab('에스컬',['이름','새 가운데 X','지금 가운데 X','Z','이동 X'],[(e['id'],n(e['x']),n(o['x']),'-28~-13',n(e['x']-o['x'])) for e in EV['바꿈']['4F']['flights'] for o in EV['지금']['4F']['flights'] if o['id']==e['id']])
# 층마다
bt=[b for b in J(A+'retail/매장_브랜드표.json')['brands']]
base=lambda s:s.replace('·서쪽 칸','')
for f in FL:
    Z={z['id']:z for z in PL[f]['zones']}; oz={z[1]:z for z in OLD[f]['zones']}
    rows=[];rows2=[]
    for m in FX[f]['매장']:
        z=Z[m['id']]; b=pbb(z['poly']); d=z['door']; q=oz[base(m['원래이름'])]
        B=next((x for x in bt if x['층']==f and x['지금이름']==base(m['원래이름'])),None)
        fr=next((x for x in OLD[f]['plan197']['frontage'] if x['name']==m['가상브랜드']),None)
        e=fr['entry']; mv=math.hypot(260+d['x']-e[0],18-d['y']-e[1])
        rows.append((m['id'],('**'+m['이름']+'** (자리: '+m['가상브랜드']+')') if m['실제브랜드'] else m['이름'],m['원래이름'],B['room_id'],n(z['area']),n(sum(ar(g[0]) for g in q[2] and [q[2]])),XZ(b),f"({260+d['x']:.2f}, {18-d['y']:.2f}) {n(d['w'])}",f'({n(e[0])}, {n(e[1])})',n(mv)))
        k=m['집기수'];c=m['검사']
        rows2.append((m['id'],m['이름'],sum(k.values()),' · '.join(f'{a} {v}' for a,v in k.items()),' · '.join(f'{a} {v}' for a,v in m['상품수'].items()),k.get('탈의실',0)+k.get('휠체어탈의실',0),sum(k.get(x,0) for x in('계산대','셀프계산대','포스대')),c['바닥 차지 %'],n(sum(k.values())/m['넓이']) ,m['a19상품수']))
    T[f+'매장']=tab(f+'매장',['새 번호','이름','방 이름','a19 옛 번호','새 ㎡','지금 ㎡(옛 방 전체)','새 X / Z 범위','새 주 입구 (X, Z) 폭','지금 앞문','앞문 이동 m'],rows)
    T[f+'집기']=tab(f+'집기',['번호','이름','집기','집기 내역','상품','피팅','계산대','바닥 %','개/㎡','a19 상품'],rows2)
    rows=[]
    for z in PL[f]['zones']:
        if z['kind'] in('void',) or any(m['id']==z['id'] for m in FX[f]['매장']): continue
        d=z['door']; rows.append((z['id'],z['name'],n(z['area']),XZ(pbb(z['poly'])),f"({260+d['x']:.2f}, {18-d['y']:.2f}) {n(d['w'])}",z['via']))
    T[f+'방']=tab(f+'방',['번호','방','㎡','X / Z 범위','문 (X, Z) 폭','들어오는 곳'],rows)
    v=[z for z in PL[f]['zones'] if z['kind']=='void']
    T[f+'빈칸']=', '.join(f"{z['id']}({n(z['area'])}㎡)" for z in v)
    T[f+'합']=f"매장 {FX[f]['합계']['매장']}곳 · 집기 {FX[f]['합계']['집기']}개 · "+', '.join(f'{a} {v}' for a,v in FX[f]['합계']['상품'].items())
    T[f+'복도']=n(sum(ar(g[0])-sum(ar(h) for h in g[1:]) for g in PL[f]['corridor']))
# 실제 브랜드
jin={m['이름']:m for m in J(R+'docs/doan/실제브랜드_진열표.json')['매장']}
rows=[];rr=[]
for m in FX['4F']['매장']:
    if not m['실제브랜드']: continue
    b=J(W+'브랜드/'+m['이름'].replace(' ','')+'.json'); w=jin[m['이름']]; c={}
    for x in w['배치']: c[x['집기']]=c.get(x['집기'],0)+x['개수']
    ks=list(c)+[k for k in m['집기수'] if k not in c]
    rows+= [(m['id'],m['이름'],k,c.get(k,0),m['집기수'].get(k,0)) for k in ks]
    t=b['재질']; rr.append((m['id'],m['이름'],t['벽'],t['바닥'],t['천장'],t['조명'],t['포인트'],t['근거']))
T['브랜드개수']=tab('브랜드개수',['번호','브랜드','집기','진열표(원래 넓이)','이 도면'],rows)
T['브랜드재질']=tab('브랜드재질',['번호','브랜드','벽','바닥','천장','조명','눈에 띄는 것','근거'],rr)
T['브랜드넓이']=' / '.join(f"{m['이름']} {jin[m['이름']]['넓이']} → {n(m['넓이'])}㎡" for m in FX['4F']['매장'] if m['실제브랜드'])
rows=[]
for f in FL:
    for m in FX[f]['매장']:
        if m['실제브랜드']: continue
        B=next(x for x in bt if x['층']==f and x['지금이름']==base(m['원래이름']))
        rows.append((m['id'],m['이름'],B['종류'],B['색1'],B['색2'],B['도형'],B['간판']))
T['가상브랜드']=tab('가상브랜드',['번호','이름','파는 것(브랜드표)','색1','색2','도형','간판'],rows)
# 집기 크기
sz={}
for f in FL:
    for m in FX[f]['매장']:
        for q in m['집기']: sz.setdefault(q['집기'],{}).setdefault((q['가로'],q['깊이'],q['높이']),0); sz[q['집기']][(q['가로'],q['깊이'],q['높이'])]+=1
T['집기크기']=tab('집기크기',['집기','가로×깊이×높이 (개수)','2~4층 합'],[(k,' / '.join('×'.join(n(x) for x in a)+f' ({c})' for a,c in v.items()),sum(v.values())) for k,v in sorted(sz.items(),key=lambda t:-sum(t[1].values()))])
# 4→5층 경계
rows=[]
for s in PL['4F']['skeleton']:
    b=pbb(s['poly']);o=old['5F'].get(key(s))
    if o and max(abs(x-y) for x,y in zip(b,o))>=.02: rows.append((s['id'],s['name'],XZ(b),XZ(o),n(math.hypot((b[0]+b[2]-o[0]-o[2])/2,(b[1]+b[3]-o[1]-o[3])/2))))
T['경계']=tab('경계',['이름표','무엇','새 4층 X / Z','지금 5층 X / Z','가운데 차 m'],rows)
t=open(H+'/틀.md',encoding='utf-8').read()
miss=set(re.findall(r'\{\{(.+?)\}\}',t))-set(T)
assert not miss,miss
print('안 쓴 표',set(T)-set(re.findall(r'\{\{(.+?)\}\}',t)))
for k,v in T.items(): t=t.replace('{{'+k+'}}',v)
open(H+'/../지시서_2_4F.md','w',encoding='utf-8').write(t)
