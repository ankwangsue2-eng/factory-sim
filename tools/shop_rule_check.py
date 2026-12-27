#!/usr/bin/env python3
"""매장 진열 규칙 검사 (광수 12/27: 좌우 거울 · 매대 방향은 건물 바깥벽을 따라 · 계산대 자리). 게임이 실제로 읽는 packs/shops26.js 를 잼.
  python3 tools/shop_rule_check.py [층…] [-v]     끝값 = 불합격 매장 수
층마다: 거울 % (x=40 짝, 0.15 m·3° 안) · 줄 방향(바깥벽 선과 어긋난 각, 3° 아래) · 휨(반지름이 그 줄 선과 0.6 m 안, 네모 방엔 휜 매대 0) · 계산대(입구에서 방 깊이 55 % 넘게, 앞 1.2 m·입구 앞 1.2 m 비움) · 상품이 덮은 몫
다르게 보는 매장과 까닭은 아래 SKIP 에만 적음. 규칙 원본 = 진열 회의 확정본(HANDOFF 매장 진열)"""
import json,math,sys,os,warnings;warnings.filterwarnings('ignore')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import shops26_vmd as V
from shapely.geometry import Point,Polygon
from shapely.ops import unary_union
mk=V.mk;t=open(mk.A+'shops26.js',encoding='utf8').read();DATA=json.JSONDecoder().raw_decode(t[t.index('const DATA=')+11:])[0]
VB='-v' in sys.argv;FL=[a for a in sys.argv[1:] if a[-1:]=='F'] or ['1F','2F','3F','4F','5F','6F','8F','9F','10F']
SKIP={('5F','골프 1','거울'):'왼쪽에만 골프 시타 칸(4.5×5.5 m)이 있어 그 자리 매대 3개가 오른쪽에만 있음',**{('1F',n,'계산대'):'진열 회의에서 1층은 기준 층이라 벽·계산대를 그대로 둠: 사방에서 보는 화장품 섬이라 계산대가 앞쪽' for n in('paleyne(화장품 1)','ONYVÈRE(화장품 2)','VALDREN(명품 가방 1)','QUIVELLE(화장품 2-2)','쇼룸 상담·계약 라운지')}}   # (층,매장,항목):'까닭'
DISC=('disc2','discGlass','discRail','podium')
dg=lambda a:abs((a+math.pi/2)%math.pi-math.pi/2)*180/math.pi
def pose(q):
    if q.get('x') is not None:return q['x'],q['y'],q.get('a') or 0
    p=q['poly'];v=q.get('fv') or q.get('basis',[0,0,0,-1])[2:4];return sum(a for a,b in p)/len(p),sum(b for a,b in p)/len(p),math.atan2(v[0],-v[1])
def things(F):
    """[종류, x, y, 각, 폭, 깊이, 휨] — 매대는 fx, 나머지는 옮긴 자리(없으면 처음 자리)"""
    D=DATA.get(F,{});I=mk.MAP[F]['items'];gone={str(i) for i in D.get('rm',[])};src={str(a):str(b) for a,b,_ in D.get('nw',[])};o=[]
    for f in D.get('fx',[]):o.append(['둥근' if f['k'] in DISC else '단' if f['k']=='win' else '매대',f['x'],f['y'],f['a'],f['w'],f.get('d') or f['w'],f.get('R') or 0,f['k']])
    for i in list(I)+list(src):
        q=I.get(src.get(i,i));r=D.get('it',{}).get(i)
        if not q or i in gone or r and len(r)>6 or i in src and not r:continue
        k={'counter':'계산대','count':'계산대','count2':'계산대','fit':'시착실','shelf':'벽장','till':'계산대','sofa':'다른것','table':'다른것','chair':'다른것','playt':'다른것','isle':'다른것','stage':'다른것'}.get(q['kind'])
        if k=='다른것' and not r:continue
        if not k or k=='벽장' and q.get('staff') or '계산대 뒤' in q['label'] or not(r or q.get('x') is not None or q.get('poly')):continue
        x,y,a=r[:3] if r else pose(q);o.append([k,x,y,a,D.get('w',{}).get(i,q.get('w') or 0),q.get('d') or 0,0,k])
    return o
def fill(F):
    D=DATA[F];src={str(a):str(b) for a,b,_ in D['nw']};A=C=0
    for f in D['fx']:
        if f['k']=='fan':A+=f['w']*f['d']
    dim={i:{str(g[0]):(g[4]-g[1])*(g[5]-g[2]) for g in v} for i,v in mk.LOTS.get(F,{}).items()}
    for i,g in D['gr'].items():
        r=D['it'].get(i)
        if r and len(r)>6 and D['fx'][r[6]]['k']=='fan':C+=sum(dim.get(src.get(i,i),{}).get(k,0) for k in g)
    return C/A if A else 0
bad=0
for F in FL:
    R,P=V.pairs(F);T=things(F);ms=[];w0=0;n0=0;worst=0
    for names in P:
        if R[names[0]].area<40:continue
        S=[V.Store(F,n,R,False) for n in names];G=[[q for q in T if R[n].buffer(.05).contains(Point(q[1],q[2]))] for n in names];er=[]
        no=lambda k:(F,names[0],k) in SKIP
        # ① 거울
        if len(names)==2:
            hit=tot=0;miss=[];other=lambda x,y,g:any(q[0]=='다른것' and math.dist((x,y),q[1:3])<1. for q in g)   # 그 칸에 신어 보는 의자·상담 탁자·전시 받침이 놓임(업종 차이)
            for K,tol in (('매대',.15),('둥근',.15),('계산대',.35)):
                a=[(80-q[1],q[2],-q[3]) for q in G[0] if q[0]==K];b=[(q[1],q[2],q[3]) for q in G[1] if q[0]==K];ok=l=0
                for p in a:
                    j=next((j for j in b if math.dist(p[:2],j[:2])<tol and (K=='둥근' or dg(p[2]-j[2])<3)),None)
                    if j:b.remove(j);ok+=1
                    elif K=='매대' and other(p[0],p[1],G[1]):ok+=1
                    else:l+=1;miss.append('%s 왼쪽만 %.1f,%.1f'%(K,80-p[0],p[1]))
                e=[j for j in b if not(K=='매대' and other(80-j[0],j[1],G[0]))];ok+=len(b)-len(e);miss+=['%s 오른쪽만 %.1f,%.1f'%(K,j[0],j[1]) for j in e];hit+=ok;tot+=ok+max(l,len(e))
            m=100*hit/max(1,tot);n0+=tot;w0+=hit
            if m<95 and not no('거울'):er.append('거울 %d%%(%d/%d)'%(m,hit,tot)+(' ['+', '.join(miss)+']' if VB else ''))
        # ② 방향 ③ 휨
        for n,g in zip(names,G):
            fr=V.frame_of(R[n])
            for q in g:
                if q[0]!='매대':continue
                a=dg(q[3]-math.atan2(fr.O[0]-q[1],-(fr.O[1]-q[2])));worst=max(worst,a)
                if a>3 and not no('방향'):er.append('%s 매대 방향 %.0f° (%.1f,%.1f)'%(n,a,q[1],q[2]))
                if q[6] and not no('휨'):
                    rr=fr.R-fr.inv(q[1],q[2])[1]+q[5]/2
                    if fr is not V.SOUTH:er.append('%s 네모 방에 휜 매대 (%.1f,%.1f)'%(n,q[1],q[2]))
                    elif abs(abs(q[6])-rr)>.6:er.append('%s 휨 %.1f≠%.1f (%.1f,%.1f)'%(n,q[6],rr,q[1],q[2]))
        # ④ 계산대
        for s,n,g in zip(S,names,G):
            if not s.gate:continue
            d=s.gate[0];dep=lambda x,y:(x-d['x'])*d['n'][0]+(y-d['y'])*d['n'][1];far=max(dep(*p) for p in R[n].exterior.coords);c=[q for q in g if q[0]=='계산대']
            if not c:er.append(n+' 계산대 없음') if not no('계산대') else 0;continue
            if max(dep(q[1],q[2]) for q in c)<.55*far and not no('계산대'):er.append('%s 계산대가 입구 쪽(%d%%)'%(n,100*max(dep(q[1],q[2]) for q in c)/far))
            isl=[(q,V.rect(*q[1:6])) for q in g if q[0] in('매대','둥근','단')];door=V.zone_of(d,1.2,0)
            for q in c:
                z=V.rect(q[1]+math.sin(q[3])*(q[5]/2+.6),q[2]-math.cos(q[3])*(q[5]/2+.6),q[3],q[4]*.9,1.2)
                for o,p in isl:
                    if p.intersection(z).area>.03 and not no('줄'):er.append('%s 계산대 앞이 막힘(%s %.1f,%.1f)'%(n,o[0],o[1],o[2]))
                if z.intersection(unary_union([V.zone_of(e,1.,0) for e in s.doors])).area>.05 and not no('줄'):er.append('%s 계산 줄이 문 앞을 막음 (%.1f,%.1f)'%(n,q[1],q[2]))
            for o,p in isl:
                if p.intersection(door).area>.03 and not no('입구'):er.append('%s 입구 앞 물건(%s %.1f,%.1f)'%(n,o[0],o[1],o[2]))
        if er:
            bad+=1;print('X',F,'↔'.join(names),'|',' · '.join(er if VB else er[:3])+('' if VB or len(er)<4 else ' … %d'%len(er)))
    f=fill(F) if F in V.WANT else None
    if f is not None and f<.6*V.WANT[F]:bad+=1;print('X',F,'매대 상품이 성김 %.2f'%f)
    print(F,'매장',sum(len(p) for p in P),'· 거울 %d%%'%(100*w0/max(1,n0)),'· 가장 어긋난 방향 %.1f°'%worst,'· 매대 상품 %.2f'%f if f is not None else '')
print('불합격 매장',bad);sys.exit(1 if bad else 0)
