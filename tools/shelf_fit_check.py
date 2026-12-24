#!/usr/bin/env python3
"""벽 진열장 검사(광수 12/25 "진열장 신발 엉망", "곡선인데 저 장식장 배치들이 왜 저렇지").
python3 tools/shelf_fit_check.py [--base 커밋]   2~6층 자료(.js·.bin)를 재서 숫자로.
 줄: 같은 벽에 이어진 장 사이 틈(1.5~60 cm)·높이 다름·폭 다름(한 줄 안에서 0.25 m 넘게)
 신발(2·3층 구운 상품): 앞 방향 안 맞음(10도 넘게) / 크기 제각각 / 앞을 가린 소품 / 칸 밖·선반에 잘림·서로 겹침"""
import sys,os,json,subprocess,math,re,gzip,struct
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));P='lab/gpt/a26/packs/'
base=sys.argv[sys.argv.index('--base')+1] if '--base' in sys.argv else None
def rd(p):return subprocess.check_output(['git','-C',H,'show',f'{base}:{P}{p}']) if base else open(f'{H}/../{P}{p}','rb').read()
JS=r"""const s=require('fs').readFileSync(0,'utf8'),src=s.split('\n'),win={sectionFloors12:[]};new Function('window',src[0])(win)
const o=win.sectionFloors12.find(Boolean),F=win.sectionFloors12.indexOf(o)+1,p=o['unit'+F],what=null
const a=s.match(/\/\/@한줄1225a[^\n]*\n([\s\S]*?)\/\/@끝한줄/);if(a)new Function('p',a[1])(p)
let S=null;if(F<4){const L=src.find(l=>/^\s*const stock[23]=\{/.test(l)),n=L.match(/const (stock\d)/)[1],pn=L.match(/,\s*(projection\d)=/)[1],b=s.match(/\/\/@한줄1225b[^\n]*\n([\s\S]*?)\/\/@끝한줄/);S=new Function(L+';'+(b?b[1]:'')+';return '+n)()}
console.log(JSON.stringify({items:p.items,S}))"""
def load(d):
    if d[0]==31:d=gzip.decompress(d)
    m,nv,ni,ng=struct.unpack('<4I',d[:16]);vo=16+28*ng;w=np.frombuffer(d,'<u2');u=vo//2
    V=np.cumsum(w[u:u+7*nv].reshape(7,nv),1,dtype=np.uint16).T
    R=[struct.unpack('<HHIII',d[16+28*i:32+28*i]) for i in range(ng)];return [(r[0],r[1],V[r[2]:(R[i+1][2] if i+1<ng else nv),:3].astype(np.int16)*1e-4) for i,r in enumerate(R)]
tot={}
def add(f,k,n=1):tot.setdefault(f,{}).setdefault(k,0);tot[f][k]+=n
for F in(2,3,4,5,6):
    src=rd(f'floor-{F}F.js');D=json.loads(subprocess.run(['node','-e',JS],input=src,stdout=subprocess.PIPE,check=True).stdout);f=f'{F}층'
    Q=[(i,q) for i,q in D['items'] if q and q['kind']=='shelf' and re.search('벽|골프채',q.get('label') or '') and not re.search('유리 쪽|가림벽',q['label'])]
    add(f,'장',len(Q))
    for k in('사이 틈','높이 다름','폭 다름'):add(f,k,0)
    for i,q in Q:
        s=np.array([math.cos(q['a']),math.sin(q['a'])]);fw=np.array([s[1],-s[0]]);best=None
        for j,r in Q:
            if i==j or abs((q['a']-r['a']+math.pi)%(2*math.pi)-math.pi)>.2:continue
            d=np.array([r['x']-q['x'],r['y']-q['y']])-fw*(q['d']-r['d'])/2;u=d@s;v=abs(d@fw)
            if u>0 and v<.3:
                g=u-(q['w']+r['w'])/2
                if g<.6 and(best is None or g<best[0]):best=(g,r)
        if best:
            add(f,'이어진 짝')
            if best[0]>.015:add(f,'사이 틈')
            if abs(best[1]['h']-q['h'])>.02:add(f,'높이 다름')
            if abs(best[1]['w']-q['w'])>.25:add(f,'폭 다름')
    if D['S']:
        G=load(rd(re.search(rb'shopview/f\d-displays-\w+\.bin',src).group(0).decode()));q=dict(D['items'])
        for i,st in D['S'].items():
            it=q[int(i)]
            if it['kind']!='shelf' or st['kind']!='앞':continue
            shoe='신발벽' in it['label'];lv=sorted({l[2] for l in st['levels']});w,d,h=it['w'],it['d'],it['h'];B=[]
            for k in('칸 밖','선반에 잘림','서로 겹침'):add(f,k,0)
            for row,num,p in G:
                if row!=int(i):continue
                a,b=p.min(0),p.max(0);z=max([z for z in lv if z<=a[2]+.012],default=lv[0]);up=min([x-.025 for x in lv if x>z+.01],default=h-.04)
                if a[0]<-w/2+.03 or b[0]>w/2-.03 or b[1]>d/2+.004 or a[1]<-d/2+.015:add(f,'칸 밖');print(i,num,w,d,a.round(3),b.round(3)) if '-v' in sys.argv else 0
                if b[2]>up+.002:add(f,'선반에 잘림')
                for z2,a2,b2 in B:
                    if z2==z and min(b[0],b2[0])-max(a[0],a2[0])>.006 and min(b[1],b2[1])-max(a[1],a2[1])>.006 and min(b[2],b2[2])-max(a[2],a2[2])>.004:add(f,'서로 겹침')
                B.append((z,a,b))
                if not shoe:continue
                sp=b-a
                for k in('신발 켤레','옆 보는 켤레','크기 1.2배+','앞을 가린 소품'):add(f,k,0)
                if sp[1]<.1:
                    if a[1]>.1:add(f,'앞을 가린 소품')
                    continue
                if sp[1]<.2:continue
                add(f,'신발 켤레')
                # 뒤축(높은 곳)이 옆으로 치우치면 옆을 보는 켤레
                c=(a+b)/2;m=p[p[:,2]>a[2]+.6*sp[2]].mean(0)-c
                if abs(m[0])>.028 and abs(m[0])>abs(m[1]):add(f,'옆 보는 켤레')
                if max(sp[0],sp[1])>.33:add(f,'크기 1.2배+')
print('기준' ,base or '지금')
for f,t in tot.items():print(f,t)
