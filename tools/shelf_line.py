#!/usr/bin/env python3
"""벽 진열장 한 줄로 잇기 + 신발 정돈 (광수 12/25). 2·3층(구운 상품 묶음 .bin을 쓰는 층).
쓰는 법: python3 tools/shelf_line.py 2F|3F [--plan]
 ① 벽(휜 벽은 매끈한 곡선으로)을 따라 붙은 장을 순서대로 모아, 사이에 문·소화전·다른 물건이 없으면 틈 0으로 이음.
    한 줄 안은 폭 0.6 m 칸 배수·같은 높이·같은 깊이·같은 선반 높이. 짧은 장(0.6·0.9)은 칸 수로 흡수.
 ② 신발장은 칸(0.3 m)마다 한 켤레, 앞코가 손님 쪽, 두 짝 나란히, 같은 길이. 부츠는 높은 맨 아랫단, 굽 → 로퍼 → 납작, 색 순서.
 ③ 결과: packs/floor-NF.js 의 //@한줄1225 묶음 + 새 .bin + 새 먼 그림(elevations).
원본(고치기 전 .bin·자료)은 git의 BASE 커밋에서 읽으므로 몇 번 돌려도 같다."""
import sys,os,json,subprocess,gzip,struct,math,re,io,hashlib
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial.transform import Rotation
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
HERE=os.path.dirname(os.path.abspath(__file__));A26=HERE+'/../lab/gpt/a26'
BASE='960f89a0'
FL=sys.argv[1];N=int(FL[0]);PLAN='--plan' in sys.argv
def git(p):return subprocess.check_output(['git','-C',HERE,'show',f'{BASE}:lab/gpt/a26/{p}'])
SRC=git(f'packs/floor-{FL}.js').decode()
JS=r"""
const fs=require('fs'),src=fs.readFileSync(0,'utf8').split('\n'),win={sectionFloors12:[]};new Function('window',src[0])(win)
const o=win.sectionFloors12.find(Boolean),F=win.sectionFloors12.indexOf(o)+1;if(F>3){const u=o['unit'+F];console.log(JSON.stringify({items:u.items,rooms:u.rooms,op:o.doors.map(d=>({x:d[0]-260,y:18-d[1],w:d[3],typ:d[4]})),fire:u.wallFire||[],edges:o.edges}))}else{
const L=src.find(l=>/^\s*const stock[23]=\{/.test(l)),n=L.match(/const (stock\d)/)[1],pn=L.match(/,\s*(projection\d)=/)[1]
const [S,P]=new Function(L+';return ['+n+','+pn+']')();const u=o['unit'+(o===win.sectionFloors12[1]?2:3)]
console.log(JSON.stringify({items:u.items,rooms:u.rooms,op:u.openings,fire:u.wallFire,cols:u.columns,edges:o.edges,S,P,n,pn}))}"""
D=json.loads(subprocess.run(['node','-e',JS],input=SRC.encode(),stdout=subprocess.PIPE,check=True).stdout)
IT={i:q for i,q in D['items'] if q};S={int(k):v for k,v in D['S'].items()} if 'S' in D else {i:{'kind':'봉' if '행거' in q['label'] else '앞','name':q['label']} for i,q in IT.items() if q['kind']=='shelf' and re.search('벽|신발벽|골프채 벽',q.get('label') or '') and '가림벽' not in q['label']}
if N<4:BIN=re.search(r'shopview/f\d-displays-\w+\.bin',SRC).group(0);ELEV=re.search(r'shopview/f\d-elevations-\w+\.webp',SRC).group(0)
def load(d):
    if d[0]==31:d=gzip.decompress(d)
    m,nv,ni,ng=struct.unpack('<4I',d[:16]);vo=16+28*ng;io_=vo+14*nv
    w=np.frombuffer(d,'<u2');u=vo//2;assert m==0x38464944
    V=np.cumsum(w[u:u+7*nv].reshape(7,nv),1,dtype=np.uint16).T.copy();ix=np.cumsum(w[io_//2:io_//2+ni],dtype=np.uint16)
    R=[struct.unpack('<HHIII',d[16+28*i:32+28*i]) for i in range(ng)];out=[]
    for i,(row,num,v,off,l) in enumerate(R):
        e=R[i+1][2] if i+1<ng else nv;X=V[v:e]
        out.append(dict(row=row,num=num,p=X[:,:3].astype(np.int16)*1e-4,c=X[:,3:].copy(),ix=ix[off:off+l].reshape(-1,3).astype(int)))
    return out
BY={}
if N<4:
    G=load(git('packs/'+BIN))
    for g in G:BY.setdefault(g['row'],[]).append(g)
def fwd(a):return np.array([math.sin(a),-math.cos(a)])   # 장의 앞(손님 쪽)
def side(a):return np.array([math.cos(a),math.sin(a)])
def poly_of(x,y,a,w,d):
    s,f=side(a),fwd(a);return [[round(x+s[0]*u+f[0]*v,3),round(y+s[1]*u+f[1]*v,3)] for u,v in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]
# ---- 벽선: 방 고리를 12도보다 크게 꺾인 곳에서 끊고, 짧은 마디가 이어지면 매끈한 곡선으로
def chains():
    out=[]
    for rid,r in D['rooms'].items():
        for rings in r['rings']:
            for ring in rings:
                q=[np.array(p,float) for k,p in enumerate(ring) if k==0 or math.dist(p,ring[k-1])>.05]
                if math.dist(q[0],q[-1])<.05:q.pop()
                n=len(q);tn=[]
                for i in range(n):
                    a,b=q[i]-q[i-1],q[(i+1)%n]-q[i];tn.append(abs(math.degrees(math.atan2(a[0]*b[1]-a[1]*b[0],a@b))))
                cut=[i for i in range(n) if tn[i]>12] or [0]
                for k,i in enumerate(cut):
                    j=cut[(k+1)%len(cut)];idx=[i]
                    while True:
                        idx.append((idx[-1]+1)%n)
                        if idx[-1]==j:break
                    P=np.array([q[z] for z in idx]);L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
                    if L[-1]<.5:continue
                    if len(P)>2:
                        t=np.linspace(0,L[-1],int(L[-1]/.02)+2);C=CubicSpline(L,P,bc_type='natural')(t)
                    else:
                        t=np.linspace(0,1,int(L[-1]/.02)+2)[:,None];C=P[0]*(1-t)+P[1]*t
                    out.append((rid,C,len(P)>2))
    return out
if isinstance(D['rooms'],list):D['rooms']={r[0]:{'rings':[[r[2]]]} for r in D['rooms']}
CH=chains()
WALL=[i for i,q in IT.items() if q['kind']=='shelf' and i in S and '유리 쪽' not in q['label']]
LOW=[i for i,q in IT.items() if q['kind']=='shelf' and i in S and '유리 쪽' in q['label']]
def attach(i):
    q=IT[i];b=np.array([q['x'],q['y']])-fwd(q['a'])*q['d']/2;best=None
    for k,(rid,C,cv) in enumerate(CH):
        d=np.hypot(*(C-b).T)+(.12 if rid!=(q.get('shop') or q['room']) else 0);j=int(d.argmin())
        if j in(0,len(C)-1) and d[j]>.24:continue
        t=C[min(j+2,len(C)-1)]-C[max(j-2,0)];t=t/np.hypot(*t)
        if abs(t@fwd(q['a']))>.12 or d[j]>.35:continue
        if best is None or d[j]<best[0]:best=(d[j],k,j,rid)
    return best
at={i:attach(i) for i in WALL};lost=[i for i in WALL if not at[i]]
OB=[]   # 막는 것: (이름, 다각형)
for i,q in IT.items():
    if i in WALL or q['kind'] in('shopsign','cbench','guide','plant','win','isle','stage','chair','table') or q.get('z0',0)>2:continue
    if len(q.get('poly',[]))>2:OB.append((f"{q['kind']}{i}",Polygon(q['poly']).buffer(0)))
for i,q in (D['fire'] if D['fire'] and isinstance(D['fire'][0],list) and isinstance(D['fire'][0][0],int) else enumerate(D['fire'])):
    if len(q.get('poly',[]))>2 and q['kind'] in('ext','hyd','fire','hydrant','bell'):OB.append((f"{q['kind']}F{i}",Polygon(q['poly']).buffer(.03)))
for o in D['op']:
    if o['typ'] in('ev','esc','shutter'):continue
    OB.append((f"문{o['typ']}{o['w']}",Point(o['x'],o['y']).buffer(o['w']/2+.12)))
runs=[]
for k,(rid,C,cv) in enumerate(CH):
  for sgn in(1,-1):
    t=np.gradient(C,axis=0);nv0=np.stack([-t[:,1],t[:,0]],1)*sgn
    m=sorted([i for i in WALL if at[i] and at[i][1]==k and nv0[at[i][2]]@fwd(IT[i]['a'])>0],key=lambda i:at[i][2])
    if not m:continue
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]
    # 안쪽 = 장이 있는 쪽
    f=fwd(IT[m[0]]['a']);t=C[1]-C[0];nl=np.array([-t[1],t[0]]);sg=1 if nl@f>0 else -1
    T=np.gradient(C,axis=0);T/=np.hypot(*T.T)[:,None];NV=np.stack([-T[:,1],T[:,0]],1)*sg
    clr=min(float(np.hypot(*(C[at[i][2]]-np.array([IT[i]['x'],IT[i]['y']])+fwd(IT[i]['a'])*IT[i]['d']/2))) for i in m)
    def zone(a,b,dep,s=s,C=C,NV=NV,clr=clr):   # s 구간이 차지하는 띠
        i0,i1=np.searchsorted(s,[a,b]);X=C[i0:i1+1];Y=NV[i0:i1+1]
        return Polygon(np.r_[X+Y*(clr+.01),(X+Y*(clr+dep))[::-1]]).buffer(0) if len(X)>1 else Polygon()
    grp=[[m[0]]]
    for a,b in zip(m,m[1:]):
        ea=s[at[a][2]]+IT[a]['w']/2;sb=s[at[b][2]]-IT[b]['w']/2
        hit=[n for n,p in OB if sb-ea>.03 and zone(ea-.0,sb+.0,.5).intersection(p).area>.004 and not n.startswith('mirror')]
        if hit or sb-ea>2.2:grp.append([b]);  hits=hit or [f'빈벽 {sb-ea:.1f}']
        else:grp[-1].append(b)
        if grp[-1]==[b]:runs.append(('사이',a,b,hits))
    for g in grp:runs.append(dict(ch=k,room=rid,m=g,s=s,C=C,NV=NV,clr=clr,curve=cv,zone=zone))
R=[r for r in runs if isinstance(r,dict)]
if PLAN:
    print('벽을 못 찾은 장',lost)
    for r in runs:
        if isinstance(r,tuple):print('   끊김',r[1:]);continue
        q=[IT[i] for i in r['m']];sp=[r['s'][at[i][2]] for i in r['m']]
        gaps=[round(sp[j+1]-q[j+1]['w']/2-sp[j]-q[j]['w']/2,3) for j in range(len(q)-1)]
        print(r['room'],'휨' if r['curve'] else '곧음',[f"{i}:{S[i]['kind']}{IT[i]['w']}x{IT[i]['d']}x{IT[i]['h']}" for i in r['m']],'틈',gaps)
    sys.exit()
exec(open(HERE+'/shelf_line_build.py').read())
