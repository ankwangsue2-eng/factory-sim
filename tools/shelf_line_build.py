# shelf_line.py 가 불러 씀(계획 R → 새 자리·새 상품 묶음·새 먼 그림)
from PIL import Image,ImageDraw
from collections import defaultdict
import colorsys
rng=np.random.default_rng(1225)
rgb=lambda c:np.stack([c[:,0]&255,c[:,0]>>8,c[:,1]&255],1).astype(float)
def setrgb(c,k):
    k=np.clip(np.round(k),0,255).astype(np.uint16);c=c.copy();c[:,0]=k[:,0]|(k[:,1]<<8);c[:,1]=(c[:,1]&0xff00)|k[:,2];return c
hexc=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)
A5=[.28,.69,1.10,1.51,1.92];B5=[.45,.83,1.21,1.59,1.97];SHOE=[.14,.60,.97,1.34,1.70,2.05]
isshoe=lambda i:'신발벽' in IT[i]['label']
OTHER=[(i,Polygon(q['poly']).buffer(0)) for i,q in IT.items() if i not in WALL and q['kind'] not in('shopsign','guide','sign','mirror') and not q.get('z0') and len(q.get('poly',[]))>2]
new={};log=[]
for r in R:
    m=r['m'];s=r['s'];C=r['C'];NV=r['NV'];clr=r['clr'];Z=r['zone']
    c0=[s[at[i][2]] for i in m];lo=min(c-IT[i]['w']/2 for c,i in zip(c0,m));hi=max(c+IT[i]['w']/2 for c,i in zip(c0,m))
    bar=[(n,p) for n,p in OB if not n.startswith('mirror')]+[(f'장{i}',Polygon(IT[i]['poly'])) for i in WALL if i not in m]+[(f'창가{i}',Polygon(q['poly'])) for i,q in IT.items() if q['kind']=='win' and all(Polygon(q['poly']).intersection(Polygon(IT[j]['poly'])).area<.001 for j in m)]
    hull=LineString(C[max(0,np.searchsorted(s,lo-2.5)):np.searchsorted(s,hi+2.5)+1]).buffer(2.2);bar=[t for t in bar if t[1].intersects(hull)];near_=[t for t in OTHER if t[1].intersects(hull)]
    def free(a,b):return not any(Z(a,b,.45).intersection(p).area>.0015 for n,p in bar)
    A,B=lo,hi
    while A>.06 and free(A-.05,A):A-=.05
    while B<s[-1]-.06 and free(B,B+.05):B+=.05
    ds=[IT[i]['d'] for i in m];d=max(ds) if len(set(ds))>1 else ds[0]
    if d in(.45,) and len(m)>1 and max(ds)==.5:d=.5
    ws=[IT[i]['w'] for i in m];mod=[1 if w<.75 else 2 for w in ws]
    if all(.75<w<.95 for w in ws):mod=[1.5]*len(m)
    room=B-A-.01;M=sum(mod);p=.6
    shoeline=N<4 and all(isshoe(i) for i in m)
    if (N>3 or shoeline) and len(m)>1:   # 상품을 그 자리에서 그리는 층: 한 줄 안 장 폭을 모두 똑같이
        mod=[1]*len(m);M=len(m);p=min(room/M,1.2 if shoeline else max(.86,min(1.3,(hi-lo)/M)))
    if M*p>room:p=room/M
    if N<4 and not shoeline and p<.52:
        mod=[1.5 if .75<IT[i]['w']<.95 else k for i,k in zip(m,mod)];M=sum(mod);p=min(.6,room/M)
    # 앞쪽 다른 집기와의 사이가 0.9 m보다 좁아지면 깊이를 원래 가장 얕은 값까지 줄임
    L=M*p;mid=min(max((lo+hi)/2,A+L/2),B-L/2);a0=[mid-L/2]
    def cases(d,a=None):
        out=[];x=a0[0] if a is None else a
        for i,k in zip(m,mod):
            q=[np.array([np.interp(t,s,C[:,0]),np.interp(t,s,C[:,1])]) for t in(x,x+k*p)];n=[np.array([np.interp(t,s,NV[:,0]),np.interp(t,s,NV[:,1])]) for t in(x,x+k*p)]
            E=[q[j]+n[j]*clr for j in(0,1)];F=[q[j]+n[j]*(clr+d) for j in(0,1)]
            t=E[1]-E[0];W=max(np.hypot(*t),np.hypot(*(F[1]-F[0])))+(.002 if len(m)>1 else 0);t/=np.hypot(*t);f=np.array([-t[1],t[0]]);f=f if f@n[0]>0 else -f
            ce=(E[0]+E[1])/2+f*d/2;an=math.atan2(f[0],-f[1]);out.append((i,k,ce,an,W));x+=k*p
        return out
    def gapto(d,cs=None):
        g=9
        for i,k,ce,an,W in cs or cases(d):
            P=Polygon(poly_of(*ce,an,W,d));g=min([g]+[P.distance(q) for n,q in near_ if fwd(an)@(np.array(q.centroid.coords[0])-ce)>d/2])
        return g
    was=min([9]+[Polygon(IT[i]['poly']).distance(q) for i in m for n,q in OTHER if fwd(IT[i]['a'])@(np.array(q.centroid.coords[0])-[IT[i]['x'],IT[i]['y']])>IT[i]['d']/2])
    for t in sorted({d,.5,.45,.35},reverse=True):
        if t>d or t<max([0]+[IT[i]['d'] for i in m if S[i]['kind']=='봉']):continue
        if t>=min(ds) and (gapto(t)>=min(.9,was)-.02 or t==min(ds)):d=t;break
    if gapto(d)<min(.9,was)-.03:   # 앞 집기와 좁아지면 벽을 따라 옆으로
        a0[0]=max(np.arange(A,max(A+.01,B-L),.05),key=lambda t:(round(min(gapto(d,cases(d,t)),min(.9,was)),2),-abs(t-mid+L/2)))
    for i,k,ce,an,W in cases(d):new[i]=dict(x=round(ce[0],4),y=round(ce[1],4),a=round(an,4),w=round(W,4),d=d,h=2.4 if N<4 else max(IT[j]['h'] for j in m),k=k,run=r)
    log.append((r['room'],len(m),round(L,2),round(p,3),d,'앞 여유 %.2f→%.2f'%(was,gapto(d))))
for l in log:print(l)
# 겹침 확인
P={i:Polygon(poly_of(v['x'],v['y'],v['a'],v['w'],v['d'])) for i,v in new.items()};bad=[]
for i,p in P.items():
    for j,q in P.items():
        if i<j and p.intersection(q).area>(.012 if new[i]['run'] is new[j]['run'] else .001):bad.append((i,j,round(p.intersection(q).area,3)))
    for n,q in OB+[(f'{IT[j]["kind"]}{j}',x) for j,x in OTHER]:
        if p.intersection(q).area>.004:bad.append((i,n,round(p.intersection(q).area,3)))
print('겹침',bad)
# 거울: 새 줄에 걸리면 줄 끝 옆으로
MV=[]
for i,q in IT.items():
    if i in {3:{129,133,137},5:{92}}.get(N,()):continue   # 낮은 신발 거울: 줄 끝 벽으로 밀지 않고 층 자료에 적은 의자 옆 자리 그대로(12/25 ChatGPT 검토)
    if q['kind']!='mirror' or not Polygon(q['poly']).is_valid:continue
    pm=Polygon(q['poly'])
    for j,p in list(P.items()):
        if isinstance(j,int) and p.buffer(-.005).intersects(pm):
            r=new[j]['run'];s=r['s'];bar=[z for n,z in OB if not n.startswith('mirror')]+[*P.values()]+[z for n,z in OTHER];best=None
            for t in np.arange(q['w']/2+.05,s[-1]-q['w']/2-.05,.05):
                c=np.array([np.interp(t,s,r['C'][:,0]),np.interp(t,s,r['C'][:,1])]);n=np.array([np.interp(t,s,r['NV'][:,0]),np.interp(t,s,r['NV'][:,1])]);e=c+n*(r['clr']+q['d']/2);an=math.atan2(n[0],-n[1]);z=Polygon(poly_of(*e,an,q['w']+.04,q['d']))
                if any(z.intersects(b) for b in bar):continue
                dd=math.dist(e,(q['x'],q['y']))
                if best is None or dd<best[0]:best=(dd,e,an)
            print('거울',i,'걸림',j,'→',best and (round(best[0],2),best[1].round(2)))
            if best:P[f'거울{i}']=Polygon(poly_of(*best[1],best[2],q['w'],q['d']));MV.append([i,round(best[1][0],4),round(best[1][1],4),round(best[2],4),q['w'],q['d'],q['h'],poly_of(*best[1],best[2],q['w'],q['d'])])
            break
# ---- 상품
if N>3:exec(open(HERE+'/shelf_line_move.py').read());sys.exit()
def tiers(i):return sorted({l[2] for l in S[i]['levels']})
out=[];NS={}
def emit(row,num,p,c,ix):
    out.append(dict(row=row,num=num,p=p,c=c,ix=ix))
def comps(g):
    q=np.round(g['p']/.0003).astype(int);_,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.ravel();par=list(range(inv.max()+1))
    def f(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for a,b,c in inv[g['ix']]:
        a,b,c=f(a),f(b),f(c);par[b]=a;par[f(c)]=a
    return np.array([f(x) for x in inv])
def pair(g):
    cp=comps(g);p=g['p'];z0=p[:,2].min();keep=np.ones(len(p),bool);L=[]
    for k in np.unique(cp):
        q=p[cp==k];sp=np.ptp(q,axis=0)
        if sp[0]>.2 and sp[1]>.2 or q[:,2].max()-z0<.034 and (sp[0]>.2 or sp[1]>.24):keep&=cp!=k
        else:L.append((k,q[:,0].min(),q[:,0].max()))
    if len(L)<2:return None
    cu=np.array([(a+b)/2 for _,a,b in L]);mid=(cu.min()+cu.max())/2;res=[]
    for sd in(0,1):
        ks=[k for (k,_,_),u in zip(L,cu) if (u>mid)==bool(sd)];mk=np.isin(cp,ks)&keep;q=p[mk].copy()
        if mk.sum()<60:return None
        sp=np.ptp(q,axis=0)
        if sp[1]<1.5*sp[0] or sp[1]<.15:return None
        # 바닥 자국의 가장 좁은 폭이 되는 각도 = 신발 방향
        best=min((np.ptp(q[:,0]*math.cos(t)-q[:,1]*math.sin(t)),t) for t in np.radians(np.arange(-14,14.1,.5)))[1]
        c_,s_=math.cos(best),math.sin(best);u=q[:,0]*c_-q[:,1]*s_;v=q[:,0]*s_+q[:,1]*c_
        q=np.stack([u-(u.min()+u.max())/2,v-v.max(),q[:,2]-q[:,2].min()],1)
        re=-np.ones(len(p),int);re[np.where(mk)[0]]=np.arange(mk.sum());ix=re[g['ix']];ix=ix[(ix>=0).all(1)]
        ix=ix[(q[ix][:,:,2]>.0055).any(1)];res.append((q,g['c'][mk],ix))   # 선반에 닿은 밑창 아랫면은 안 보임
    k=.262/np.ptp(res[0][0][:,1]);w=max(np.ptp(q[0][:,0]) for q in res)*k
    if w>.128:k*=.128/w;w=.128
    P=[];Cc=[];X=[];n=0
    for sd,(q,c,ix) in enumerate(res):
        q=q*k;q[:,0]+=(w/2+.006)*(1 if sd else -1);P.append(q);Cc.append(c);X.append(ix+n);n+=len(q)
    p,c,x=np.concatenate(P),np.concatenate(Cc),np.concatenate(X)
    # 5.5 mm 안에 모인 점은 하나로(눈으로 안 보임) → 삼각형 줄임. 그림 붙은 면(kind 7·11)은 그대로
    kd=c[:,1]>>8;key=np.concatenate([np.floor(p/.0055).astype(int),(rgb(c)//40).astype(int),kd[:,None].astype(int),np.where((kd==7)|(kd==11),np.arange(len(p)),-1)[:,None]],1)
    _,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();x=inv[x];x=x[(x[:,0]!=x[:,1])&(x[:,1]!=x[:,2])&(x[:,0]!=x[:,2])]
    x=x[np.unique(np.sort(x,1),axis=0,return_index=True)[1]]
    return p[fi],c[fi],x
def canre(p,c):   # 색을 바꿨을 때 눈에 띄게 달라지는 신발만 색을 바꿔 다시 씀
    up=p[:,2]>.02;k=rgb(c)[up];return min(np.abs(rgb(recol(p,c,h))[up]-k).mean() for h in('#e6dfd2','#25252a','#2f4437'))>27
PAL=['#e6dfd2','#cdb595','#a8703e','#7a4a2a','#4a2f22','#5e1f28','#27344d','#2f4437','#77736d','#25252a']
def lead(p,c):
    k=rgb(c);z=p[:,2];sel=(z>.25*z.max())&(z<.85*z.max());q=np.round(k[sel]/24);u,n=np.unique(q,axis=0,return_counts=True);return k[sel][(q==u[n.argmax()]).all(1)].mean(0)
def near(p,c):
    k=rgb(c);m=lead(p,c);return (np.abs(k/(k.max(1)+8)[:,None]-m/(m.max()+8)).max(1)<.16)&(p[:,2]>.012)
def recol(p,c,to):
    k=rgb(c);m=lead(p,c);lm=m.max()+8;l=k.max(1)+8;near=(np.abs(k/l[:,None]-m/lm).max(1)<.16)&(p[:,2]>.012);t=hexc(to)
    k[near]=t*np.clip(l[near]/lm,.55,1.45)[:,None];return setrgb(c,k)
def bucket(k):
    d=[np.abs(k-hexc(h)).sum() for h in PAL];return int(np.argmin(d))
shops=defaultdict(list)
for i in new:
    if isshoe(i):shops[IT[i]['shop'] if IT[i].get('shop') else IT[i]['room']].append(i)
shoes=[i for v in shops.values() for i in v]
stat=dict(before=0,after=0)
if shoes:
    single=[i for i in shoes if len(new[i]['run']['m'])==1 or len({id(new[j]['run']) for j in shoes})==1];acc=min(single or shoes,key=lambda i:new[i]['w'])
    pool={i:[] for i in shoes};extra=[]
    for i in shoes:
        for g in BY[i]:
            stat['before']+=1
            if np.ptp(g['p'][:,1])<.1:extra.append(g);continue
            q=pair(g)
            if q is not None:pool[i].append((i*100+len(q[0])%97,*q,float(q[0][:,2].max()),bucket(lead(q[0],q[1])),canre(q[0],q[1])))
    print('쓸 수 있는 켤레',{i:len(v) for i,v in pool.items()},'소품',len(extra),'소품 장',acc)
    runs2=defaultdict(list)
    for i in shoes:
        if i!=acc:runs2[id(new[i]['run'])].append(i)
    alls=[t for v in pool.values() for t in v];turn=0
    for g in runs2.values():
        g=[i for i in new[g[0]]['run']['m'] if i in g];M=[4 if new[i]['w']>1.09 else 3 if new[i]['w']>.85 else 2 for i in g];RW=sum(M);need=len(SHOE)*RW
        own=[t for i in g for t in pool[i]];own=own if len(own)>=need/2.5 else own+[alls[(turn+7*k)%len(alls)] for k in range(int(need/2.5)-len(own)+1)];turn+=31
        rng.shuffle(own) if False else None
        # 같은 신발·같은 색이 두 번 안 나오게: 한 바퀴 돌 때마다 색을 바꿈
        pick=[];seen=set();k=0
        while len(pick)<need and k<need*30:
            t=own[k%len(own)];b=(t[5]+3*(k//len(own)))%len(PAL);k+=1
            if not t[6]:b=t[5]
            tall=t[4]>.17
            if t[4]>.33 or (t[0],b) in seen and k<need*12 or tall and sum(x[0][4]>.17 for x in pick)>=RW:continue
            if not t[6] and sum(x[0][0]==t[0] for x in pick)>=2:continue
            seen.add((t[0],b));pick.append((t,b))
        pick.sort(key=lambda t:-t[0][4])
        for lv in range(len(SHOE)):
            line=sorted(pick[lv*RW:(lv+1)*RW],key=lambda t:(t[1],t[0][0]))
            # 줄 안에서 손님이 보는 왼쪽→오른쪽 = 색 순서
            slot=[(i,j) for i,n in zip(g,M) for j in range(n)];slot.sort(key=lambda t:0) 
            for (i,j),(t,b) in zip(slot,line):
                w=new[i]['w'];n=M[g.index(i)];u=(j-(n-1)/2)*(w-.075)/n;c=t[2] if b==t[5] else recol(t[1],t[2],PAL[b]);q=t[1].copy();z=SHOE[lv]
                hmax=(SHOE[lv+1]-.027 if lv<len(SHOE)-1 else 2.35)-z
                if t[4]>hmax:q*=hmax/t[4]*.99
                q=q+[u,new[i]['d']/2-.035,z];emit(i,lv*8+j,q,c,t[3]);stat['after']+=1
    w=new[acc]['w'];n=4 if w>1.05 else 2
    for k,g in enumerate(extra[:5*n]):
        q=g['p']-[(g['p'][:,0].min()+g['p'][:,0].max())/2,g['p'][:,1].max(),g['p'][:,2].min()];sp=np.ptp(q[:,0]);f=min(1,(w-.1)/n/sp);emit(acc,k,q*f+[(k%n-(n-1)/2)*(w-.075)/n,new[acc]['d']/2-.05,SHOE[4-k//n]],g['c'],g['ix'])
for i,v in new.items():
    st=S[i];q=IT[i];rx=v['w']/q['w'];w=v['w']
    if i in shoes:lv=SHOE
    elif st['kind']=='앞':
        old=tiers(i);base=[tiers(j)[0] for j in v['run']['m'] if S[j]['kind']=='앞' and not isshoe(j)];lv=B5 if np.median(base)>.4 else A5
        by=defaultdict(list)
        for g in BY[i]:by[max([k for k,z in enumerate(old) if z<=g['p'][:,2].min()+.02],default=0)].append(g)
        num=0
        for k in range(5):
            src=k if k in by else sorted(by)[(k*2+1)%len(by)];flip=-1 if k not in by else 1
            for g in by[src]:
                p=g['p'].copy();u0=(p[:,0].min()+p[:,0].max())/2;p[:,0]+=u0*(rx*flip-1);p[:,2]+=lv[k]-old[src];p[:,1]+=(v['d']-q['d'])/2
                cap=(lv[k+1]-.028 if k<4 else 2.35);top=p[:,2].max()
                if top>cap:
                    f=(cap-lv[k])/(top-lv[k]);c=[(p[:,0].min()+p[:,0].max())/2,(p[:,1].min()+p[:,1].max())/2,lv[k]];p=(p-c)*f+c
                emit(i,num,p,g['c'],g['ix']);num+=1
    else:
        for g in BY[i]:
            p=g['p'].copy();u0=(p[:,0].min()+p[:,0].max())/2;f=1 if np.ptp(p[:,0])<.7*q['w'] or rx>=1 else rx;p[:,0]=(p[:,0]-u0)*f+u0*rx;emit(i,g['num'],p,g['c'],g['ix'])
    e=dict(st);f0=S[v['run']['m'][len(v['run']['m'])//2]];e['back'],e['tone']=f0['back'],f0['tone']   # 한 줄은 뒤판·선반 색도 하나
    if st['kind']=='앞':
        e['levels']=[[.036,round(w-.036,3),z] for z in lv];e['posts']=[];e['foot']=[];e['tags']=[]
        for g in out:
            if g['row']!=i:continue
            a,b=g['p'].min(0),g['p'].max(0);z=max([z for z in lv if z<=a[2]+.02],default=lv[0]);e['foot'].append([round((a[0]+b[0])/2,3),round((a[1]+b[1])/2,3),z,round(b[0]-a[0],3),round(b[1]-a[1],3)]);e['tags'].append([round((a[0]+b[0])/2,3),z])
    else:
        for k in('levels','rails'):e[k]=[[round(x[0]*rx,3),round(x[1]*rx,3),*x[2:]] for x in st[k]]
        e['posts']=[[round(x[0]*rx,3),*x[1:]] for x in st['posts']];e['foot']=[[round(x[0]*rx,3),*x[1:]] for x in st['foot']]
    e.pop('source',None);NS[i]=e
print('신발 묶음',stat)
rows=[*new];keep=[g for g in G if g['row'] not in new];allg=sorted(keep+out,key=lambda g:(g['row'],g['num']))
def save(gs):
    head=[];VV=[];IX=[];v=o=0
    for g in gs:
        p=np.round(g['p']*1e4).astype(np.int16);box=[*p.min(0),*p.max(0)];head.append(struct.pack('<HHIII6h',g['row'],g['num'],v,o,g['ix'].size,*map(int,box)));VV.append(np.concatenate([p.astype(np.uint16),g['c']],1));IX.append(g['ix'].ravel().astype(np.uint16));v+=len(p);o+=g['ix'].size
    V=np.concatenate(VV);I=np.concatenate(IX);dv=np.diff(V,axis=0,prepend=np.zeros((1,7),np.uint16)).astype(np.uint16);di=np.diff(I,prepend=np.uint16(0)).astype(np.uint16)
    return gzip.compress(struct.pack('<4I',0x38464944,v,o,len(gs))+b''.join(head)+dv.T.tobytes()+di.tobytes(),9,mtime=0),v,o
data,nv,ni=save(allg);on=sum(len(g['p']) for g in G);ot=sum(len(g['ix']) for g in G);print('점',on,'→',nv,'삼각형',ot,'→',ni//3,'%.1f%%'%(100*(ni/3/ot-1)))
name=f"shopview/f{N}-displays-{hashlib.sha1(data).hexdigest()[:12]}.bin"
# ---- 멀리서 보는 그림(정면 칸만 다시)
at0=Image.open(io.BytesIO(git('packs/'+ELEV))).convert('RGBA');PR={r[0]:r for r in D['P']};det=Image.open(io.BytesIO(git('packs/'+re.search(rf'shopview/f{N}-details-\w+\.webp',SRC).group(0)))).convert('RGBA');DT=np.asarray(det)
byr=defaultdict(list)
for g in out:byr[g['row']].append(g)
def tile(i,W,H,K=12):
    v=new[i];w,h=v['w'],2.4;im=Image.new('RGB',(W*K,H*K),NS[i]['back']);d=ImageDraw.Draw(im);tint=D['rooms'].get(IT[i]['room'],{}).get('tints',[0,0,['','#dfc9b0']])[2][1];X=lambda u:(u+w/2)/w*W*K;Y=lambda z:(h-z)/h*H*K
    T=[];Cc=[];Zd=[]
    for g in byr[i]:
        t=g['p'][g['ix']];kind=g['c'][g['ix'][:,0],1]>>8;c=rgb(g['c'])[g['ix']].mean(1);ok=np.ones(len(t),bool)
        for kk in np.unique(kind):
            if kk in(7,11):
                m=kind==kk;uv=g['c'][g['ix'][m],2:].astype(float).mean(1)/32768;px=DT[np.clip((uv[:,1]*DT.shape[0]).astype(int),0,DT.shape[0]-1),np.clip((uv[:,0]*DT.shape[1]).astype(int),0,DT.shape[1]-1)].astype(float);al=px[:,3:]/255
                if kk==7:ok[m]=al[:,0]>.34;c[m]=px[:,:3]
                else:c[m]=c[m]*(1-al)+px[:,:3]*al
        T.append(t[ok]);Cc.append(c[ok])
    T=np.concatenate(T);Cc=np.concatenate(Cc);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;sh=.8+.2*np.abs(n[:,1])
    for k in np.argsort(T[...,1].mean(1)):d.polygon([(X(T[k,j,0]),Y(T[k,j,2])) for j in range(3)],fill=tuple(int(x) for x in np.clip(Cc[k]*sh[k],0,255)))
    for l in NS[i]['levels']:d.rectangle([0,Y(l[2]),W*K,Y(l[2]-.025)],fill=NS[i]['tone'])
    f=min([l[2] for l in NS[i]['levels']] or [.1])-.025 if NS[i]['kind']=='앞' else .09
    for q in((-w/2,2.4,w/2,2.36),(-w/2,2.4,-w/2+.04,0),(w/2-.04,2.4,w/2,0),(-w/2,f,w/2,0)):d.rectangle([X(q[0]),Y(q[1]),X(q[2]),Y(q[3])],fill=tint)
    return im
if '--preview' in sys.argv:
    os.makedirs('/tmp/jj/pvw',exist_ok=True)
    for r in R:
        ims=[tile(i,int(new[i]['w']*30),72,6) for i in r['m'] if i in byr]
        if len(ims)<1:continue
        if new[r['m'][0]]['run']['m'] and side(new[r['m'][0]]['a'])@(np.array([new[r['m'][-1]]['x'],new[r['m'][-1]]['y']])-[new[r['m'][0]]['x'],new[r['m'][0]]['y']])<0:ims=ims[::-1]
        W=Image.new('RGB',(sum(x.width for x in ims),432));x=0
        for m_ in ims:W.paste(m_,(x,0));x+=m_.width
        W.save(f"/tmp/jj/pvw/{FL}_{r['m'][0]}.png")
patch=[]
for i,v in new.items():
    r=list(PR[i]);W=round(v['w']*500);Dd=round(v['d']*500);r[1:7]=[-W,-Dd,r[3],W,Dd,2400];patch.append(r)
    x,y,a,b=r[7];at0.paste(tile(i,a,b).resize((a,b),Image.LANCZOS).convert('RGBA'),(x,y))
buf=io.BytesIO();at0.save(buf,'WEBP',quality=92,alpha_quality=100,method=6);eb=buf.getvalue();ename=f"shopview/f{N}-elevations-{hashlib.sha1(eb).hexdigest()[:12]}.webp"
print('먼 그림',len(git('packs/'+ELEV)),'→',len(eb),'묶음',len(git('packs/'+BIN)),'→',len(data))
if '--write' in sys.argv:
    for f in os.listdir(A26+'/packs/shopview'):
        if re.match(rf'f{N}-(displays|elevations)-',f) and f'shopview/{f}' not in(BIN,ELEV):os.remove(A26+'/packs/shopview/'+f)
    open(A26+'/packs/'+name,'wb').write(data);open(A26+'/packs/'+ename,'wb').write(eb)
    p=A26+f'/packs/floor-{FL}.js';t=open(p,encoding='utf8').read()
    t=re.sub(r"[ \t]*//@한줄1225[^\n]*\n.*?//@끝한줄\n",'',t,flags=re.S);t=re.sub(rf'shopview/f{N}-displays-\w+\.bin',name,t);t=re.sub(rf'shopview/f{N}-elevations-\w+\.webp',ename,t)
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    items=[[i,v['x'],v['y'],v['a'],v['w'],v['d'],v['h'],poly_of(v['x'],v['y'],v['a'],v['w'],v['d'])] for i,v in new.items()]+MV
    a=f''' //@한줄1225a  벽 진열장을 벽(휜 벽은 휜 대로)을 따라 틈 없이 한 줄로(광수 12/25). tools/shelf_line.py 가 만듦 — 손으로 고치지 말 것
 if(!p.line1225){{p.line1225=true
  const at=new Map(p.items)
  for(const [i,x,y,a,w,d,h,poly]of {J(items)}){{const q=at.get(i);if(q)Object.assign(q,{{x,y,a,w,d,h,poly,'게임':[260+x,18-y]}})}}
 }}
 //@끝한줄
'''
    k=re.search(r"^ const root=new T\.Group\(\);root\.name='",t,re.M).start();t=t[:k]+a+t[k:]
    L=re.search(rf'^\s*const {D["n"]}=\{{.*$',t,re.M).end()
    b=f'''
 //@한줄1225b  칸·선반·앞턱 값표와 멀리서 볼 때의 크기. tools/shelf_line.py 가 만듦
 Object.assign({D["n"]},{J(NS)})
 {{const m=new Map({J([[r[0],r[:7]] for r in patch])});for(const r of {D["pn"]}){{const q=m.get(r[0]);if(q)for(let k=1;k<7;k++)r[k]=q[k]}}}}
 //@끝한줄'''
    t=t[:L]+b+t[L:];open(p,'w',encoding='utf8').write(t);print('씀',name,ename)
