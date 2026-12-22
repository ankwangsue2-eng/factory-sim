import json
NM={'2F-02':'OSTRÉVAL','2F-04':'VEXHOLM(시계)','2F-07':'AUVRENN','2F-09':'ISQUELLE','2F-20':'MAUVERIN','2F-31':'CASTELVÉ','2F-34':'VELRIQUE','2F-36':'LIORAND(주얼리)','2F-39':'BRENZAIRE(39)','2F-40':'BRENZAIRE(40)','3F-02':'PIOLÉ','3F-04':'SOLEVANT','3F-07':'NÉOLISSE','3F-10':'SACQUELLE','3F-19':'CALIENNE','3F-30':'OHRIN','3F-33':'LETHOIR','3F-35':'LISSANDE','3F-38':'DUNELLE(38)','3F-39':'DUNELLE(39)','4F-02':'올리브영','4F-04':'MOLLÉA','4F-07':'WENFOLD','4F-10':'PLAINWAVE','4F-19':'무신사 스탠다드','4F-30':'리바이스','4F-33':'SELVORN','4F-35':'유니클로','4F-38':'RIPPLO(38)','4F-39':'RIPPLO(39)','5F-02':'나이키','5F-04':'노스페이스','5F-07':'TREKKORN','5F-10':'뉴발란스','5F-19':'HARTGROVE','5F-30':'BRISTMORE','5F-33':'HEDMERE','5F-35':'FAIRLOFT','5F-38':'아디다스','5F-39':'GREENHALO'}
K={'shelf':'벽 선반','isle':'평대·섬','wallc':'벽 진열장','island':'섬 진열대','fridge':'냉장고 칸','wash':'세탁·건조 탑','bookw':'벽 책장','gui':'악기 벽','win':'쇼윈도','gond':'진열장','shelfb':'벽 선반','figure':'마네킹','count':'판매대','case':'쇼케이스','dine':'상차림 식탁','casein':'유리 진열대','cage':'기다리는 칸','playt':'놀이탁자','stage':'전시 단'}
res={}
for D in 'LH':
    r=json.load(open(D+'_res.json'))+json.load(open('H3_res1F,B1.json'))
    res[D]={(str(x['n']),x['room']):x for x in r if x['n'] not in(7,12,13)}
def nm(k):
    f=k[0]+('F' if k[0] not in('1F','B1') else '');return f,(f"{NM.get(k[1])} {k[1]}" if k[1] in NM else k[1])
key=lambda x:(-(x['N']-x['g'])/x['N'],-x['nbs'])
rows=sorted(res['L'].items(),key=lambda t:key(t[1]))
o=[]
def cell(x):return f"{x['N']} / {x['g']} / {x['max']} / {x['nbs']}(옆 짝 {x['nb']})"
o.append('| 순서 | 층 | 매장 | 폰 판: 진열대 / 다른 모습 / 최다 되풀이 / 옆끼리 같음 | 다음 판 | 되풀이 몫(폰→다음) | 가장 많이 되풀이된 것 |\n|---|---|---|---|---|---|---|')
for i,(k,x) in enumerate(rows,1):
    h=res['H'][k];f,n=nm(k);p=lambda q:round(100*(q['N']-q['g'])/q['N'])
    o.append(f"| {i} | {f} | {n} | {cell(x)} | {cell(h) if (h['g'],h['max'],h['nbs'])!=(x['g'],x['max'],x['nbs']) else '같음'} | {p(x)}%→{p(h)}% | {K.get(x['maxk'].split()[0],x['maxk'].split()[0])} {x['max']}개 |")
T='\n'.join(o)
fl=['| 층 | 진열대 | 다른 모습 폰→다음 | 되풀이 폰→다음 | 옆끼리 같음 폰→다음 / 옆 짝 |\n|---|---|---|---|---|']
S={}
for f in ['11','10','9','8','6','5','4','3','2','1F','B1','합']:
    v={D:[x for k,x in res[D].items() if f=='합' or k[0]==f] for D in 'LH'};s=lambda D,q:sum(x[q] for x in v[D])
    N=s('L','N');S[f]=(N,s('L','g'),s('H','g'),s('L','nbs'),s('H','nbs'),s('L','nb'))
    fl.append(f"| {f if f in('1F','B1','합') else f+'F'} | {N} | {s('L','g')}→{s('H','g')} | {N-s('L','g')}→{N-s('H','g')} | {s('L','nbs')}→{s('H','nbs')} / {s('L','nb')} |")
json.dump({'T':T,'F':'\n'.join(fl)},open('t.json','w'));print('\n'.join(fl));print(T)
