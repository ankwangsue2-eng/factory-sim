#!/usr/bin/env python3
"""곡선 매대 위 상품 묶음 검사·고침 (광수 12/27 "공중에 떠 있다 … 전 층, 싹 다 확인"). 화면 없이 자리 자료로 계산
  python3 tools/float_lots.py [층…]      세기만: 뜸(받치는 면 0)·걸침(밖으로 30% 넘게)·파묻힘(묶음끼리 1.5 cm 넘게)·봉밑뜸(고리 없는 옷이 봉에서 7 cm 넘게 떨어짐). 하나라도 있으면 끝값 1
  python3 tools/float_lots.py --고침     같은 매대 위 빈자리로 옮김 → 없으면 같은 매장 다른 매대(같은 꼴) 빈자리 → 그래도 없으면 남은 것으로 알림(지우지 않음)
까닭: shops26_make 가 긴 평대 하나에 여러 집기 상품을 나눠 놓은 뒤, shops26_rest 가 그 평대를 집기 하나씩으로 쪼개면 끝에 있던 작은 상품의 바닥이 없어짐
순서: shops26_make → shops26_tills → shops26_rest → 이것(--고침)"""
import json,math,os,re,sys,collections
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
from shapely import affinity
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P=R+'/lab/gpt/a26/packs/shops26.js';src=open(R+'/tools/shops26_make.py').read()
g={'__file__':R+'/tools/shops26_make.py','__name__':'읽기'};exec(src[:src.index('def rectp')],g);LOTS,M,frame=g['LOTS'],g['MAP'],g['frame']
s=open(P).read();m=re.search(r'(?m)^const DATA=(.*?);?(//@자료.*)?$',s);D,_=json.JSONDecoder().raw_decode(m[1]);HANG=('rail','discRail');HOOK=('3F','4F')   # 고리를 따로 그리는 층
def face(f,w,d,v=0,m=0):
    """매대 한 단의 윗면(도면). 가로 w, 깊이 d, 앞뒤 치우침 v, m = 가장자리 안쪽 여유"""
    if re.match('disc|podium',f['k']):return Point(f['x'],f['y']).buffer(w-m,32)
    w=w/2-m;a,b=v-d/2+m,v+d/2-m;n=14;q=lambda u,t:frame(f['x'],f['y'],f['a'],f['d'],f.get('R') or 0,u,t)[:2]
    return Polygon([q(-w+2*w*i/n,a) for i in range(n+1)]+[q(w-2*w*i/n,b) for i in range(n+1)])
def decks(f,m=0):
    k=f['k'];L=f.get('L') or [];o=[]
    if k=='discRail':o=[(.12,face(f,f['L'][0][1]+.015,0,0,m))]   # 바닥 원판은 봉 원만큼(자료의 w 보다 작게 그려짐)
    elif re.match('disc|podium',k):o=[(l[2],face(f,l[1],0,0,m)) for l in L] or [(f['h'],face(f,f['w']/2,0,0,m))]
    else:
        o=[(l[2],face(f,l[1],l[3] if len(l)>3 else f['d'],l[4] if len(l)>4 else 0,m)) for l in L]
        if k=='rail':o.append((.12,face(f,f['w'],f['d'],0,m)))   # 옷걸이 봉 밑 낮은 발판
        if k in('fan','win','gond2','case2'):o.append((f['h'],face(f,f['w'],f['d'],0,m)))
    return o
def lots(F,d,only=None):
    s26={str(n[0]):str(n[1]) for n in d.get('nw',[])};o=[]
    for i,G in d['gr'].items():
        r=d['it'].get(i)
        if not r or len(r)<7:continue
        for q in LOTS.get(F,{}).get(s26.get(i,i),[]):
            v=G.get(str(q[0])) or G.get('*')
            if not v:continue
            b=q[1:];c,t=math.cos(v[2]),math.sin(v[2]);o.append(dict(i=i,n=str(q[0]) if str(q[0]) in G else '*',lot=q[0],v=v,z=b[2]+v[3],h=b[5]-b[2],p=Polygon([(v[0]+c*u+t*w,v[1]+t*u-c*w) for u,w in((b[0]-v[4],b[1]-v[5]),(b[3]-v[4],b[1]-v[5]),(b[3]-v[4],b[4]-v[5]),(b[0]-v[4],b[4]-v[5]))])))
    return o
def pile(A,k):
    """묶음 k 와 그 위에 얹힌 것들(한 더미로 같이 옮김)"""
    U=[o for o in A if (o['i'],o['n'])==k];go=True
    while go:
        go=False;ks={(o['i'],o['n']) for o in U}
        for o in A:
            if (o['i'],o['n']) in ks or o['i']!=k[0] or o['n']=='*':continue
            if any(abs(o['z']-u['z']-u['h'])<.03 and o['p'].intersection(u['p']).area>.3*min(o['p'].area,u['p'].area) for u in U):U+=[x for x in A if (x['i'],x['n'])==(o['i'],o['n'])];go=True;break
    return U
def same(p,q):
    """처음 만든 집기 안 자리 그대로 같이 옮겨진 짝(옷 묶음과 그 부속)"""
    a,b=p['v'],q['v'];c,t=math.cos(a[2]),math.sin(a[2]);u,w=b[4]-a[4],b[5]-a[5];return abs(a[2]-b[2])<.02 and abs(a[3]-b[3])<.004 and math.hypot(a[0]+c*u+t*w-b[0],a[1]+t*u-c*w-b[1])<.006
def scan(F,d):
    A=lots(F,d);K=[(f,decks(f)) for f in d['fx']];bad=[];hangers=[face(f,f['w']/2+.1 if re.match('disc',f['k']) else f['w'],f['d'],0,-.25) for f in d['fx'] if f['k'] in HANG];hang=unary_union(hangers) if hangers else None
    for q in A:
        if q['p'].area<1e-6:continue
        f=d['fx'][d['it'][q['i']][6]]
        if hang is not None and hang.intersection(q['p']).area>.5*q['p'].area and q['z']>.12:   # 봉에 건 옷
            t=max((h['h'] for h in d['fx'] if h['k'] in HANG and math.dist((h['x'],h['y']),(q['p'].centroid.x,q['p'].centroid.y))<max(h['w'],h['d'])),default=0)-q['z']-q['h']
            if t<.45:
                if t>.07 and F not in HOOK:bad.append(('봉밑뜸',q,round(t,2)))   # 옷걸이 고리가 없는 층은 봉에 바로 닿아야 함
                continue
        near=[pz for g_,D_ in K if abs(g_['x']-q['p'].centroid.x)<4 and abs(g_['y']-q['p'].centroid.y)<4 for pz in D_ if -.03<=q['z']-pz[0]<=.03]
        S=[p.buffer(.01) for z,p in near]+[o['p'].buffer(.012) for o in A if o is not q and -.02<=q['z']-(o['z']+o['h'])<=.03 and abs(o['p'].centroid.x-q['p'].centroid.x)<1.5]
        fr=1-(unary_union(S).intersection(q['p']).area/q['p'].area if S else 0)
        if q['z']<.03:   # 바닥에 놓인 것이 행거 발판에 반쯤 박힘
            if f['k'] in HANG and decks(f)[-1][1].intersection(q['p']).area>.1*q['p'].area:bad.append(('파묻힘',q,.12))
            continue
        if fr>.3 and any(o is not q and o['i']==q['i'] and o['z']<q['z']<o['z']+o['h'] and o['p'].buffer(.012).intersection(q['p']).area>.9*q['p'].area for o in A):continue   # 상자·쟁반 안에 담긴 것
        if fr>.3:bad.append(('뜸' if fr>.97 else '걸침',q,round(fr,2)))
    for a in range(len(A)):
        for b in range(a):
            p,q=A[a],A[b];z=min(p['z']+p['h'],q['z']+q['h'])-max(p['z'],q['z'])
            if z<.015 or abs(p['v'][0]-q['v'][0])>3 or abs(p['v'][1]-q['v'][1])>3 or p['i']==q['i'] and (p['n']==q['n'] or same(p,q)):continue
            x=p['p'].intersection(q['p'])
            if x.is_empty or x.area<1e-4:continue
            if d['fx'][d['it'][p['i']][6]]['k'] in HANG and d['fx'][d['it'][q['i']][6]]['k'] in HANG:continue   # 봉에 나란히 건 옷은 서로 닿음
            r=x.minimum_rotated_rectangle.exterior.coords;t=min(math.dist(r[0],r[1]),math.dist(r[1],r[2])) if len(r)>3 else 0
            if t>.015 and x.area>.05*min(p['p'].area,q['p'].area):bad.append(('파묻힘',p,round(t,3),q))
    return A,bad
if __name__=='__main__':
    T=0;fixing='--고침' in sys.argv;OPEN=('fan','disc2','podium','step','win')
    only=[a for a in sys.argv[1:] if a in D]
    for F,d in D.items():
        if only and F not in only:continue
        A,B=scan(F,d)
        for turn in range(6 if fixing else 0):
            n=0;done=set();lost=[];ill={(b[1]['i'],b[1]['n']) for b in B if b[0]!='파묻힘'}
            for b in sorted(B,key=lambda b:-b[1]['z']):   # 위에 있는 것부터
                q=b[1]
                if b[0]=='파묻힘' and len(b)>3 and b[3]['p'].area<q['p'].area and b[3]['n']!='*':q=b[3]
                k=(q['i'],q['n'])
                if k in done:continue
                if b[0]=='봉밑뜸':q['v'][3]=round(q['v'][3]+b[2]-.01,4);done.add(k);n+=1;A=lots(F,d);continue
                f0=d['fx'][d['it'][q['i']][6]];grp=pile(A,k);ks={(o['i'],o['n']) for o in grp}
                if f0['k'] in HANG and q['n']!='*' and .03<q['z']<.12 and q['h']<.6:q['v'][3]=round(q['v'][3]+.12-q['z'],4);done.add(k);n+=1;A=lots(F,d);continue   # 발판 속에 묻힌 것은 발판 위로
                own=f0['k'] in('cosm','gond2','discRail')   # 화장품대·곤도라는 같은 윗면 안에서만 비켜 놓음
                if (b[0]=='뜸' or b[0]=='파묻힘' and q['z']<.03) and f0['k'] in HANG and q['n']!='*':   # 행거 발판 위 상품: 그 자리에서 발판까지 내림
                    zlo=min(o['z'] for o in grp);dk=next((z for z,p in decks(f0) if z<.2 and p.buffer(.01).intersection(q['p']).area>.7*q['p'].area),None)
                    if dk is not None and not any((o['i'],o['n']) not in ks and o['z']<dk+q['h']-.005 and o['z']+o['h']>dk+.012 and o['p'].intersection(q['p']).area>.03*q['p'].area for o in A):
                        for kk in ks:w=d['gr'][kk[0]][kk[1]];w[3]=round(w[3]+dk-zlo,4);done.add(kk)
                        n+=1;A=lots(F,d);continue
                if q['n']=='*' or f0['k'] not in OPEN and not own:lost.append(b);continue
                v=q['v'];o0=(v[0],v[1]);G0=[affinity.translate(o['p'],-v[0],-v[1]) for o in grp];zlo=min(o['z'] for o in grp);H=max(o['z']+o['h'] for o in grp)-zlo;best=None
                for f in [f0] if own else sorted((f for f in d['fx'] if f['s']==f0['s'] and f['k'] in OPEN and (f['k']!='win' or f is f0) and math.dist((f['x'],f['y']),o0)<10),key=lambda f:(f is not f0 and math.dist((f['x'],f['y']),o0)>.9,math.dist((f['x'],f['y']),o0))):
                    if best:break
                    D0=[(z,p) for z,p in decks(f,.004) if not own or abs(z-zlo)<.03]
                    # 자리가 없으면 납작한 것(상자·쟁반·접은 옷) 위에 제대로 얹음
                    if f is f0 and turn>0:D0+=[(o['z']+o['h'],o['p'].buffer(.03,join_style=2)) for o in A if (o['i'],o['n']) not in ks and o['h']<.3 and o['p'].distance(q['p'])<1.2 and o['p'].area>=.7*q['p'].area and (o['i'],o['n']) not in ill]
                    for z,p in D0:
                        W=[o['p'].buffer(.003) for o in A if (o['i'],o['n']) not in ks and o['z']<z+H-.005 and o['z']+o['h']>z+.005 and o['p'].distance(p)<.01]
                        up=[pp for zz,pp in decks(f) if z+.02<zz<z+H]   # 위 단이 있으면 그 밑은 못 씀
                        W=unary_union(W+up) if W+up else Polygon();x0,y0,x1,y1=p.bounds
                        turns=[0,math.pi/2] if len(ks)==1 else [0]
                        aim=(f['a']-v[2]) if f is not f0 and not re.match('disc|podium',f['k']) else 0
                        for t in turns:
                            Q=unary_union([affinity.rotate(r,aim+t,origin=(0,0),use_radians=True) for r in G0]);bx=Q.bounds;y=y0-bx[1]
                            while y<=y1-bx[3]:
                                x=x0-bx[0]
                                while x<=x1-bx[2]:
                                    e=math.hypot(x-o0[0],y-o0[1])+(.15 if t else 0)
                                    if best is None or e<best[0]:
                                        r=affinity.translate(Q,x,y)
                                        if p.contains(r) and not W.intersects(r):best=(e,x,y,aim+t,z,f)
                                    x+=.03
                                y+=.03
                if not best:lost.append(b);continue
                e,x,y,t,z,f=best;c_,s_=math.cos(t),math.sin(t);n+=1
                for kk in ks:
                    w=d['gr'][kk[0]][kk[1]];X,Y=w[0]-o0[0],w[1]-o0[1];w[0],w[1],w[2],w[3]=round(x+c_*X-s_*Y,3),round(y+s_*X+c_*Y,3),round(w[2]+t,4),round(w[3]+z-zlo,4);done.add(kk)
                print('   옮김',F,f0['s'],b[0],'집기',*k,f"{e:.2f} m",f['k'],'' if f is f0 else '다른 매대로');A=lots(F,d)
            A,B=scan(F,d)
            if not n and turn:break
        c=collections.Counter(b[0] for b in B);T+=len(B);print(F,'묶음',len(A),dict(c))
        if '--표' in sys.argv:
            for b in B:
                q=b[1];f=d['fx'][d['it'][q['i']][6]];print('  ',b[0],b[2],'집기',q['i'],'묶음',q['n'],q['lot'],'자리',round(q['p'].centroid.x,2),round(q['p'].centroid.y,2),'높이',round(q['z'],3),'키',round(q['h'],2),f['k'],f['h'],f['s'],('↔ '+b[3]['i']+' '+b[3]['n']) if len(b)>3 else '')
    print('모두',T)
    if fixing:open(P,'w').write(s[:m.start()]+'const DATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+(';' if m[0].split('//@')[0].rstrip().endswith(';') else '')+(m[2] or '')+s[m.end():])
    sys.exit(1 if T else 0)
