#!/usr/bin/env python3
"""곡선 매장 배치표 만들기 (12/26): docs/dept/전시기준/매장배치_1226.json → lab/gpt/a26/packs/shops26.js 의 자료 줄.
옛 상품은 하나씩(묶음째) 자리·방향·높이만 옮김. 넘침·빈 단·겹침을 숫자로 찍음.
  python3 tools/shops26_make.py            다시 만들기
  python3 tools/shops26_make.py --표        숫자만
상품 크기 = 2·3층은 구운 .bin 머리, 다른 층은 tools/shops26_lots.json(node tools/shops26_lots.js 가 화면 자료에서 뽑음)."""
import json,math,re,sys,os,gzip,struct,random,time
LIMIT=float(os.environ.get('LIMIT','9'))
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=os.path.join(R,'lab/gpt/a26/packs/')
PLAN=json.load(open(R+'/docs/dept/전시기준/매장배치_1226.json'));ITEMS=json.load(open(R+'/tools/shops26_items.json'))
LOTS=json.load(open(R+'/tools/shops26_lots.json')) if os.path.exists(R+'/tools/shops26_lots.json') else {}
OUT=(40.,24.)
BIN={'2F':'shopview/f2-displays-ce43af82f3a1.bin','3F':'shopview/f3-displays-b89cafbbd36e.bin'}
def bins(F):
    b=open(A+BIN[F],'rb').read()
    if b[0]==31:b=gzip.decompress(b)
    _,nv,ni,ng=struct.unpack('<4I',b[:16]);o={}
    for i in range(ng):
        r=struct.unpack('<HHIII6h',b[16+i*28:44+i*28]);o.setdefault(str(r[0]),[]).append([r[1]]+[t/1e4 for t in r[5:]])
    return o
for F in BIN:LOTS[F]=bins(F)
def clusters(F,i):
    """받침과 그 위 물건은 한 묶음"""
    L=[dict(n=[g[0]],b=list(g[1:])) for g in LOTS.get(F,{}).get(str(i),[])]
    go=True
    while go:
        go=False
        for a in range(len(L)):
            for b in range(a+1,len(L)):
                p,q=L[a]['b'],L[b]['b'];u=min(p[3],q[3])-max(p[0],q[0]);v=min(p[4],q[4])-max(p[1],q[1])
                s=min((p[3]-p[0])*(p[4]-p[1]),(q[3]-q[0])*(q[4]-q[1]))
                if u>0 and v>0 and u*v>.35*s and (min(p[5],q[5])-max(p[2],q[2])<.03 or abs(p[2]-q[2])<.02):
                    L[a]=dict(n=L[a]['n']+L[b]['n'],b=[min(p[k],q[k]) for k in(0,1,2)]+[max(p[k],q[k]) for k in(3,4,5)]);del L[b];go=True;break
            if go:break
    L.sort(key=lambda c:c['b'][0]+c['b'][3]);return L
def columns(L):
    """가로가 겹치는 묶음은 한 줄로(앞뒤 자리 그대로)"""
    o=[]
    for c in L:
        for p in o:
            u=min(p['b'][3],c['b'][3])-max(p['b'][0],c['b'][0])
            if p['i']==c['i'] and u>.3*min(p['b'][3]-p['b'][0],c['b'][3]-c['b'][0]):p['n']+=c['n'];p['b']=[min(p['b'][k],c['b'][k]) for k in(0,1,2)]+[max(p['b'][k],c['b'][k]) for k in(3,4,5)];break
        else:o.append(dict(c,n=list(c['n'])))
    return o
KIND=[('이은 벽장','row'),('계산대 뒷장|자리만 옮김|상담 자리|피팅룸|거울\\(','keep'),('원호 계산대','desk'),('계산대','keep'),('메이크업 바','ring'),('양면 화장품','case2'),('양면 유리 진열장|양면 시계','case2'),
 ('원형 유리','discGlass'),('원형 단|원형 전시 단','podium'),('원형 행거','discRail'),('원형','disc2'),('이단평대|겹평대','step'),('행거','rail'),('쇼윈도 낮은 단','win'),
 ('가림벽','part'),('곡면 벽장','rail1'),('벤치','bench'),('반달','half'),('와인 섬|낮은 진열장|낮은 책장','shelf2'),('평대|꾸미기대|체험대','fan')]
def kindof(q):
    if not q['옛집기']:return 'new'
    if q['새로늘림'] and not q['휨반지름'] and not q.get('휨중심선') and not re.search('평대',q['가구']):return 'keep'
    for p,k in KIND:
        if re.search(p,q['가구']):return k
    return 'keep'
def corners(c,m=0):
    x,y,a,w,d=c;co,s=math.cos(a),math.sin(a);w,d=w/2+m,d/2+m
    return [(x+co*u-s*v,y+s*u+co*v) for u,v in((-w,-d),(w,-d),(w,d),(-w,d))]
def sat(a,b,m=0):
    """겹침 깊이와 미는 방향(a 를 b 에서)"""
    P,Q=corners(a,m/2),corners(b,m/2);best=9;ax=None
    for c in(a,b):
        for t in(c[2],c[2]+math.pi/2):
            n=(math.cos(t),math.sin(t));p=[u*n[0]+v*n[1] for u,v in P];q=[u*n[0]+v*n[1] for u,v in Q]
            o=min(max(p)-min(q),max(q)-min(p))
            if o<=0:return 0,None
            if o<best:best=o;ax=n if max(q)-min(p)>max(p)-min(q) else n;sgn=1 if (sum(p)-sum(q))>0 else -1;ax=(n[0]*sgn,n[1]*sgn)
    return best,ax
CF='/tmp/shops26_cache.json';CA=json.load(open(CF)) if os.path.exists(CF) else {}
def relax(C,inside,tries=60,it=500,gap=.012,rot=None,seed=1,init=None):
    """C=[(w,d)] 를 inside(모서리들)->(밖으로 나간 깊이,안쪽 방향) 안에. 돌림은 rot(x,y,k)"""
    rnd=random.Random(seed);best=(9e9,None);RR=[math.hypot(*c)/2+gap for c in C];tot=0
    for t in range(tries):
        S=[list(init[k]) if init and t==0 else [rnd.gauss(0,.25),rnd.gauss(0,.25)] for k in range(len(C))];ang=[0]*len(C)
        for n in range(it):
            tot=0
            for k,(w,d) in enumerate(C):ang[k]=rot(S[k][0],S[k][1],k,n,t) if rot else 0
            if n==60 and tot>1.2:break
            B=[(S[k][0],S[k][1],ang[k],C[k][0],C[k][1]) for k in range(len(C))]
            for i in range(len(C)):
                for j in range(i):
                    if (B[i][0]-B[j][0])**2+(B[i][1]-B[j][1])**2>(RR[i]+RR[j])**2:continue
                    o,ax=sat(B[i],B[j],gap)
                    if o>0:
                        tot+=o
                        for q,s in((i,.5),(j,-.5)):S[q][0]+=ax[0]*o*s;S[q][1]+=ax[1]*o*s
                o,ax=inside(B[i])
                if o>0:tot+=o;S[i][0]+=ax[0]*o;S[i][1]+=ax[1]*o
            if tot<1e-4:break
        if tot<best[0]:best=(tot,[(S[k][0],S[k][1],ang[k]) for k in range(len(C))])
        if best[0]<1e-3 and t>=(0 if init else 6):break
    return best
def disc_in(r,r0=0):
    def f(b):
        o=0;ax=(0,0)
        for x,y in corners(b):
            h=math.hypot(x,y)
            if h-r>o:o=h-r;ax=(-x/h,-y/h)
        if r0:
            c,s=math.cos(b[2]),math.sin(b[2]);X=-b[0]*c-b[1]*s;Y=b[0]*s-b[1]*c # 원점을 상자 안 좌표로
            qx=max(-b[3]/2,min(b[3]/2,X));qy=max(-b[4]/2,min(b[4]/2,Y));g=math.hypot(X-qx,Y-qy)
            if r0-g>o:
                h=math.hypot(b[0],b[1]) or 1;return r0-g,(b[0]/h,b[1]/h)
        return o,ax
    return f
def outward(x,y,k,n,t):  # 앞(+v)이 바깥. 안쪽 좌표(u,v)에서 돌림각 = v축이 (x,y) 를 봄
    return math.atan2(-x,y) if math.hypot(x,y)>.05 else 0
rep=[];DATA={};NEW=[2600]
def solve(F,s,q,k,items):
    R0=q['휨반지름'];a=math.radians(q['각도']);w,d,h=q['폭'],q['깊이'],q['높이'];x,y=q['x'],q['y'];ids=[i for i in q['옛집기']]
    disc=k in('disc2','discGlass','podium','discRail','ring');fx=dict(k=k,x=x,y=y,w=w,d=d,h=h)
    vx,vy=math.sin(a),-math.cos(a)
    m=re.search(r'원 중심\(([-\d.]+),([-\d.]+)\)',q.get('메모') or '');O=(float(m[1]),float(m[2])) if m else OUT
    toC=(O[0]-x)*vx+(O[1]-y)*vy
    cl=[]
    for i in ids:
        for c in clusters(F,i):c['i']=i;c['H']=items[str(i)]['h'];cl.append(c)
    note=[];lev=[]
    tab=k in('fan','step','win','bench')
    if tab and (any(c['b'][4]-c['b'][1]>d*.55 for c in cl) or not any(abs(c['b'][1]+c['b'][4])>.12 for c in cl)):tab=False
    if not disc and not tab and k!='shelf2':cl=columns(cl)
    if disc:
        fx['a']=round(a if k=='ring' else 0,4);r=w/2-.022
        if k=='ring':fx['a']=round(a,4)
        # 한 단·두 단: 되는 것 중 첫째
        base=sorted(cl,key=lambda c:-(c['b'][5]-c['b'][2]))
        C=lambda L:[(c['b'][3]-c['b'][0],c['b'][4]-c['b'][1]) for c in L]
        opts=[]
        key=json.dumps([k,w,[c['b']+c['n']+[c['i']] for c in cl],'v3'])
        if k=='podium' and len(cl)>2 and any(items[str(i)]['kind']=='isle' for i in ids):k=fx['k']='disc2'
        mm=k=='discGlass'
        hit=CA.get(key)
        if k=='discRail':
            # 옷 묶음은 고리 봉에 고르게, 옷 폭은 가운데를 향함. 위에 얹힌 소품은 가운데 판
            top=[c for c in cl if c['b'][2]>=c['H']-.06];g=[c for c in cl if c not in top];n=len(g);th=max(min(c['b'][3]-c['b'][0],c['b'][4]-c['b'][1]) for c in g);wd=max(max(c['b'][3]-c['b'][0],c['b'][4]-c['b'][1]) for c in g)
            rc=max(.30,(n*(th+.015)/(2*math.pi))+wd/2) if n>2 else .3;S=[]
            for j,c in enumerate(g):
                t=2*math.pi*j/n;S.append((rc*math.sin(t),rc*math.cos(t),-t+(math.pi/2 if c['b'][3]-c['b'][0]>c['b'][4]-c['b'][1] else 0)))
            for j,c in enumerate(top):S.append(((j-(len(top)-1)/2)*.2,0,0))
            rl=rc;hit=(max(0,rc+wd/2-w/2),[(list(range(len(g)))+[len(g)+j for j in range(len(top))],S)],[w/2]);cl=g+top
        if hit:opts=[(hit[0],[([cl[a] for a in A],S) for A,S in hit[1]],hit[2])]
        elif k=='podium' or len(cl)<=1 or mm:
            e,S=relax(C(cl),disc_in(r),rot=outward if len(cl)>1 else None);opts.append((e,[(cl,S)],[w/2]))
        if not hit and k!='podium' and len(cl)>1 and (not opts or opts[0][0]>.004):
            ar=lambda c:(c['b'][3]-c['b'][0])*(c['b'][4]-c['b'][1]);ht=lambda c:c['b'][5]-c['b'][2]
            orders=[sorted(cl,key=lambda c:-ht(c)),sorted(cl,key=ar),sorted(cl,key=lambda c:-ar(c)),sorted(cl,key=lambda c:(ids.index(c['i']),ar(c))),sorted(cl,key=lambda c:(-ids.index(c['i']),ar(c)))]
            def two(L,R0,frs,depth):
                """L 을 반지름 R0 원에: 아랫단 고리 + 위(더 있으면 다시 나눔)"""
                best=(9,None,None)
                for od in range(len(orders)):
                    if time.time()-t0>LIMIT:break
                    M=[c for c in orders[od] if c in L]
                    for n in range(1,len(M)):
                        for fr in frs:
                            if time.time()-t0>LIMIT:break
                            r1=round(R0*fr,3);top=M[:n];rest=M[n:]
                            if sum(map(ar,top))>.62*math.pi*r1*r1 or sum(map(ar,rest))>.8*(math.pi*(R0*R0-(0 if mm else r1*r1))):continue
                            if max(min(c['b'][3]-c['b'][0],c['b'][4]-c['b'][1]) for c in rest)>R0-(0 if mm else r1):continue
                            e2,S2=relax(C(top),disc_in(r1-.015),rot=outward if n>1 else None,tries=8,it=250);T2=[(top,S2)];rr=[r1]
                            if e2>.004 and depth>1 and n>1:
                                b=two(top,r1,frs,depth-1)
                                if b[1]:e2,T2,rr=b
                            if e2>.01:continue
                            e1,S1=relax(C(rest),disc_in(R0-.022,0 if mm else r1),rot=outward,tries=12,it=250)
                            if e1+e2<best[0]:best=(e1+e2,[(rest,S1)]+T2,[R0]+rr)
                            if best[0]<.003:return best
                return best
            t0=time.time();b=two(cl,w/2,(.6,.75,.88) if mm else (.35,.42,.5,.58,.66),2 if len(ids)>1 else 1)
            if b[1]:opts.append(b)
            if not b[1] or b[0]>.01:e,S=relax(C(cl),disc_in(r),rot=outward,tries=20);opts.append((e+.002,[(cl,S)],[w/2]))
        e,T,r1=min(opts,key=lambda o:o[0]);CA[key]=[e,[[[cl.index(c) for c in A],S] for A,S in T],r1];json.dump(CA,open(CF,'w'));note.append(('넘침',round(e,3)) if e>.004 else ('들어감',0))
        if k=='discRail':ys=[h];fx['L']=[[0,round(rl,3),h-.03]]
        elif k=='podium':ys=[h]
        elif k=='discGlass':
            z=round(min(.701,h-.299) if len(T)==1 else .6,3);ys=[z]
            for L,_ in T[:-1]:ys.append(round(ys[-1]+max(c['b'][5]-c['b'][2] for c in L)+.07,3))
            fx['h']=h=round(max(h if len(T)>1 else z+.299,ys[-1]+max(c['b'][5]-c['b'][2] for c in T[-1][0])+.06),3)
        else:
            H=min(h,1.0);ys=[min(h,.85)] if len(T)==1 else [round(max(.3,H-.34),3),H] if len(T)==2 else [round(H*.42,3),round(H*.7,3),H];fx['h']=h=ys[-1]
        lev=fx.get('L') or [[0,round(r1[t],3),y0] for t,y0 in enumerate(ys)]
        tiers=[(L,S,ys[t]) for t,(L,S) in enumerate(T)]
        fx['a']=0;a=0
        if k=='podium':fx['a']=a=q.get('문쪽',0)   # 마네킹은 문(손님이 오는 쪽)을 봄
        rows=[(c,sx,sy,sa,z) for L,S,z in tiers for c,(sx,sy,sa) in zip(L,S)]
    else:
        con=toC>0
        if R0:fx['R']=round((math.hypot(O[0]-x,O[1]-y) if m else abs(R0))*(1 if con else -1)+(d/2 if con else d/2),3) if m else -abs(R0)
        if m and not con:fx['R']=round(-(math.hypot(O[0]-x,O[1]-y)-d/2),3)
        if q.get('휨중심선'):
            Rm=q['휨중심선'];fx['R']=round(Rm+d/2,3);con=True;w=round(w*(1-d/(2*abs(Rm))),3);fx['w']=w   # w = 안쪽 호 길이. 앞(+v) = 복도 쪽
        fx['a']=round(a,4)
        two=k in('case2','shelf2') and d>=.7
        face=1 if con else -1            # 한쪽만 보는 것: 원 중심(복도) 쪽
        if k in('rail','rail1'):face=1 if con else -1
        z=h
        if k=='case2':z=round(h-.299,3);lev=[[0,w,z]]
        L=w-.11;sc=1;W=lambda c:(c['b'][3]-c['b'][0])/sc;D=lambda c:c['b'][4]-c['b'][1];rows=[];over=0
        def lay(row,v,sgn,turn,z=z):
            nonlocal over,sc
            Rr=fx.get('R',0);v0=v-(max([D(c) for c in row] or [0])/2)*(1 if Rr<0 else -1);sc=1 if not Rr else (abs(Rr)+v0+d/2)/abs(Rr) if Rr<0 else (Rr-v0-d/2)/(Rr-d);sc=max(1,sc)   # 바깥 호는 그만큼 김
            tot=sum(W(c) for c in row);g=(L+.012/sc-tot)/len(row) if row else 0
            if g<.004:over=max(over,tot+.004*len(row)-L)
            u=-L/2+g/2
            for c in (row if sgn>0 else row[::-1]):rows.append((c,u+W(c)/2,v,turn,z));u+=W(c)+g
        if two:
            sc=1;tt=sum(map(W,cl));ff=[];bb=[];u=0;far=fx.get('R',0)>0;share=.5*d/(2*abs(fx['R'])-d*(1 if far else -1)) if fx.get('R') else 0;tt*=1-share*(1 if far else -1)   # 바깥 호 쪽에 더
            for c in cl:
                (ff if u+W(c)/2<tt/2 else bb).append(c);u+=W(c)
            lay(ff,d/4+.004,1,0);lay(bb,-d/4-.004,-1,math.pi)
        elif k=='shelf2':
            pass
        elif tab:
            f=[c for c in cl if c['b'][1]+c['b'][4]>=0];b=[c for c in cl if c not in f]
            if k=='step':
                lo=round(h-.2,3);df=max([D(c) for c in f] or [.3]);db=max([D(c) for c in b] or [.3]);cut=min(d/2-df-.03,d/2-.3)   # 앞 낮은 단 | 뒤 높은 단
                Db=round(cut+d/2,3);lev=[[0,w,lo],[0,w,h,Db,round(cut-Db/2,3)]];lay(f,(d/2+cut)/2,1,0,lo);lay(b,cut-Db/2,1,0,h)
            else:lay(f,d/4+.003,1,0);lay(b,-d/4-.003,1,0)
        else:
            tot=sum(W(c) for c in cl);deep=max([D(c) for c in cl] or [0])
            if tot>L-.004*len(cl) and 2*deep<d-.04:
                f=[];b=[];t=0
                for c in cl:
                    if t<tot/2:f.append(c)
                    else:b.append(c)
                    t+=W(c)
                for row,v in((f,d/4),(b,-d/4)):lay(row,v*face,1,0 if face>0 else math.pi)
            else:lay(cl,0,1,0 if face>0 else math.pi)
        note.append(('넘침',round(over,3)) if over>.0 else ('들어감',0))
    if lev:fx['L']=lev
    # 묶음마다 → 도면 자리
    gr={};box=[]
    def P(u,v):
        Rr=fx.get('R',0)
        if disc or not Rr:X,Z,f=u,v,0
        elif Rr>0:f=u/(Rr-d);r=Rr-(v+d/2);X,Z=r*math.sin(f),Rr-d/2-r*math.cos(f)
        else:f=u/-Rr;r=-Rr+v+d/2;X,Z=r*math.sin(f),Rr-d/2+r*math.cos(f);f=-f
        return x+X*math.cos(a)+Z*math.sin(a),y+X*math.sin(a)-Z*math.cos(a),f
    for c,u,v,t,z in rows:
        X,Y,f=P(u,v);b=c['b'];cu,cv=(b[0]+b[3])/2,(b[1]+b[4])/2
        # 안쪽 좌표에서 돌림 t(u→v 쪽으로 +) = 도면 각 a - t ... 오목은 -φ, 볼록은 +φ 로 이미 f 에 들어감
        A=(a+f if fx.get('R',0)>0 else a+f) if not disc else a
        A=a+(f if not disc else 0)-t if not disc else a-t
        dz=h-c['H'] if k in('rail','discRail','rail1') else z-b[2]
        for n in c['n']:gr.setdefault(str(c['i']),{})[n]=[round(X,3),round(Y,3),round(A%(2*math.pi),4),round(dz,4),round(cu,4),round(cv,4)]
        c['zz']=z
    # 옛 집기(상품을 담는 칸)의 새 자리: 묶음이 차지한 구간
    sl={}
    for i in ids:
        me=[r for r in rows if r[0]['i']==i]
        if me and not disc:sd=max((1,-1),key=lambda g:sum(1 for r in me if r[2]*g>=0));me=[r for r in me if r[2]*sd>=0]
        if not me or disc:sl[i]=None;continue
        u0=min(r[1]-(r[0]['b'][3]-r[0]['b'][0])/2.3 for r in me);u1=max(r[1]+(r[0]['b'][3]-r[0]['b'][0])/2.3 for r in me);sl[i]=(u0,u1,sum(r[2] for r in me)/len(me),me[0][3])
    it={}
    n=len(ids)
    for j,i in enumerate(ids):
        o=items[str(i)]
        if disc or not sl[i]:
            S=w*.886;ww=S/n;it[i]=[*[round(t,3) for t in (P(-S/2+ww*(j+.5),0)[:2] if disc else P(-w/2+w*(j+.5)/n,0)[:2])],round(a,4),round(ww if disc else w/n,3),round(S if disc else d,3),h]
        else:
            u0,u1,v,t=sl[i];side=[k2 for k2 in ids if sl[k2] and abs(sl[k2][2]-v)<.05];side.sort(key=lambda k2:sl[k2][0]);p=side.index(i)
            e0=-w/2 if p==0 else (sl[side[p-1]][1]+u0)/2;e1=w/2 if p==len(side)-1 else (u1+sl[side[p+1]][0])/2
            dd=d if abs(v)<.05 else d/2;X,Y,f=P((e0+e1)/2,v if dd==d else math.copysign(d/4,v));it[i]=[round(X,3),round(Y,3),round((a+f-t)%(2*math.pi),4),round(e1-e0,3),round(dd,3),h]
    rep.append((F,s['브랜드'],q['번호'],q['가구'],k,len(cl),note[0] if note else '',round(sum((c['b'][3]-c['b'][0])*(c['b'][4]-c['b'][1]) for c in cl)/max(.01,(math.pi*w*w/4 if disc else w*d))*100)))
    return fx,it,gr
def run():
    only=set(x for x in sys.argv[1:] if not x.startswith('-'))
    for s in PLAN['매장']:
        F=s['층']
        if F not in ON or not any(b in s['브랜드'] for b in ON[F]):continue
        items=ITEMS[F];D=DATA.setdefault(F,dict(fx=[],it={},gr={}))
        for q in s['집기']:
            for j,i in enumerate(q['옛집기']):
                if str(i).startswith('n'):   # 본떠 늘림
                    src=int(re.sub(r'\D','',str(i)));NEW[0]+=1;D.setdefault('nw',[]).append([NEW[0],src,s['가까운집기']]);q['옛집기'][j]=NEW[0];items[str(NEW[0])]=dict(items[str(src)]);LOTS[F][str(NEW[0])]=LOTS[F].get(str(src),[])
            k=kindof(q)
            if k=='new':continue
            if k=='row':
                # 옛 장 그대로 호를 따라 이어 세움
                Rm=q['휨중심선'];n=len(q['옛집기']);a=math.radians(q['각도'])
                for j,i in enumerate(q['옛집기']):
                    f=(j-(n-1)/2)*q['폭']/n/abs(Rm);r=abs(Rm);X,Z=r*math.sin(f),(r-r*math.cos(f))*(1 if Rm>0 else -1);D['it'][i]=[round(q['x']+X*math.cos(a)+Z*math.sin(a),3),round(q['y']+X*math.sin(a)-Z*math.cos(a),3),round(a+(f if Rm>0 else -f),4)]
                continue
            if k=='keep':
                # 몸통 그대로, 묶음째 자리만: 첫째 것 기준
                o=[items[str(i)] for i in q['옛집기'] if str(i) in items]
                cx=sum(t['x'] for t in o)/len(o);cy=sum(t['y'] for t in o)/len(o);a0=o[0]['a'] or 0
                if '상담' in q['가구']:cx,cy=o[0]['x'],o[0]['y'];da=0
                else:da=math.radians(q['각도'])-a0
                for i,t in zip([i for i in q['옛집기'] if str(i) in items],o):
                    X,Y=t['x']-cx,t['y']-cy;D['it'][i]=[round(q['x']+X*math.cos(da)-Y*math.sin(da),3),round(q['y']+X*math.sin(da)+Y*math.cos(da),3),round((t['a'] or 0)+da,4)]
                continue
            if k=='desk':
                # 계산대: 몸통 = 원호, 의자·낮은 문 = 계산대에 붙어 같이
                cid=next(i for i in q['옛집기'] if items[str(i)]['kind'] in('counter','count'));c=items[str(cid)];cx,cy,ca=c['x'],c['y'],c.get('a') or 0
                q2=dict(q,옛집기=[cid]);fx,it,gr=solve(F,s,q2,k,items);a=fx['a']
                for i in q['옛집기']:
                    if i==cid or str(i) not in items:continue
                    t=items[str(i)];X,Y=t['x']-cx,t['y']-cy;u=X*math.cos(ca)+Y*math.sin(ca);v=X*math.sin(ca)-Y*math.cos(ca)
                    if t['kind'] in('swing','sgate','wicket'):u=math.copysign(q['폭']/2-.035,u)
                    D['it'][i]=[round(q['x']+u*math.cos(a)+v*math.sin(a),3),round(q['y']+u*math.sin(a)-v*math.cos(a),3),round(a+(t.get('a') or 0)-ca,4)]
            else:fx,it,gr=solve(F,s,q,k,items)
            fx['s']=s['브랜드'];n=len(D['fx']);D['fx'].append(fx)
            for i,v in it.items():D['it'][i]=v+[n]
            D['gr'].update(gr)
    print('층 매장 번호 가구 | 종류 | 상품묶음 | 넘침(m) | 덮은 %')
    for r in rep:print(*r[:4],'|',r[4],'|',r[5],'|',*r[6],'|',r[7],'%')
    if '--표' in sys.argv:return
    f=A+'shops26.js';t=open(f).read();line='const DATA='+json.dumps(DATA,ensure_ascii=False,separators=(',',':'))+' //@자료 tools/shops26_make.py 가 만듦'
    t=re.sub(r'(?m)^const DATA=.*//@자료.*$',lambda m:line,t);open(f,'w').write(t);print('shops26.js 자료',len(line)//1024,'KB')
ON={}   # 3D에 넣을 매장(광수 OK 난 것만). 물결 배치는 12/26 12:11 불합격 → 지움
if __name__=='__main__':run()
