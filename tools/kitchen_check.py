#!/usr/bin/env python3
"""주방·매장 기계 문 앞 검사 (광수 12/25 "오븐기가 저기 가리네, 안 열리겠지").
  python3 tools/kitchen_check.py [판 폴더, 기본 lab/gpt/a26] [--all] [--json 파일]
자료(층 도면)에서 문 달린 기계마다 '문이 열리는 깊이 + 사람 서는 자리'가 비었는지 재고,
지하 1층 손님 진열대는 앞면이 손님 복도(트인 입구) 쪽을 보는지 잰다. 진열대가 복도를 안 봐도 되는 까닭(벽·계산대 줄·등 맞댄 섬)은 표에 적는다.
"""
import json,math,re,subprocess,sys,os
A=[a for a in sys.argv[1:] if not a.startswith('--')]
J=sys.argv[sys.argv.index('--json')+1] if '--json' in sys.argv else None
if J in A:A.remove(J)
ROOT=A[0] if A else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'lab/gpt/a26')

def cut(s,i):
    """s[i] 에서 시작하는 { } 또는 [ ] 덩이"""
    d=q=0;k=i
    while k<len(s):
        c=s[k]
        if q:
            if c=='\\':k+=1
            elif c=='"':q=0
        elif c=='"':q=1
        elif c in '{[':d+=1
        elif c in '}]':
            d-=1
            if not d:return s[i:k+1]
        k+=1
def read(p):return open(os.path.join(ROOT,'packs',p),encoding='utf8').read()
def b1():
    s=read('market.js');deck=cut(s,s.index('const deck=')+11)
    f=s[s.index('function closeFronts26(D){'):s.index('async function fitOut(')]
    run='\nlet t="";process.stdin.on("data",d=>t+=d).on("end",()=>{const D=JSON.parse(t);closeFronts26(D);process.stdout.write(JSON.stringify({objs:D.objs,walls:D.walls,doors:D.doors}))})'
    pre='';got=[] # 이 함수가 쓰는 위쪽 표(way41b·drop42 …)는 없다고 할 때마다 market.js 에서 찾아 앞에 붙임 — 표가 새로 생겨도 검사가 멈추지 않게(12/27 way42 뒤로 멈춰 있었음)
    while 1:
        r=subprocess.run(['node','-e',pre+f+run],input=deck,capture_output=True,text=True)
        if not r.returncode:break
        m=re.search(r'ReferenceError: (?:Cannot access )?[\'"]?(\w+)[\'"]? (?:is not defined|before)',r.stderr);k=m and m[1];w=s.find('\nconst '+k+'=') if k else -1
        if w<0 or k in got:raise SystemExit('지하 1층 자료를 못 읽음: '+(m[0] if m else r.stderr[-300:]))
        w+=1;e=s.index('\n',w);line=s[w:e];got.append(k);pre=(line if line.rstrip()[-1]!='[' and line.count('[')==line.count(']') else s[w:s.index('\n]',w)+2])+'\n'+pre
    return json.loads(r.stdout)
def rect(x,y,a,b,w,d):
    return [(x-b*u*w/2+a*v*d/2,y+a*u*w/2+b*v*d/2) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
FACE={'N':(0,1),'S':(0,-1),'E':(1,0),'W':(-1,0)}
def norm(fl,o,i=None):
    o=dict(o);n={'floor':fl,'id':o.get('id',i),'room':str(o.get('room',o.get('area',''))),'kind':o.get('kind',''),'label':str(o.get('label','')),'h':o.get('h') or 0}
    if o.get('basis'):n['b']=o['basis'][:6]
    elif isinstance(o.get('a'),(int,float)) and 'x' in o and o.get('w'):
        n['b']=[o['x'],o['y'],math.sin(o['a']),-math.cos(o['a']),o['w'],o['d']]
    elif 'center' in o:
        w,d,n['h']=o['size'];n['b']=[*o['center'],0,1,w,d];n['auto']=1 # 16층은 앞 방향 자료가 없어 가장 트인 쪽을 앞으로 봄
    elif o.get('box') and len(o['box'])==4:
        x,y,X,Y=o['box'];f=o.get('fv') or FACE.get(o.get('face'));
        if not f:n['noface']=1;f=(0,1)
        w,d=((X-x),(Y-y)) if abs(f[1])>.7 else ((Y-y),(X-x))
        if abs(f[0])>.05 and abs(f[1])>.05 and o.get('poly'):
            p=o['poly'];w=math.dist(p[0],p[1]);d=math.dist(p[1],p[2])
        n['b']=[(x+X)/2,(y+Y)/2,f[0],f[1],w,d]
    elif o.get('c'):n['b']=[*o['c'],0,1,o['r']*2,o['r']*2]
    else:return None
    if o.get('open') and o.get('food26'): # 옆에 서서 위에서 꺼내는 설비(평대 냉동고): 앞 = 손님이 서는 긴 쪽
        x,y,a,b,w,d=n['b'];f=o['open'];n['b']=[x,y,*f,d,w] if abs(f[0]*a+f[1]*b)<.5 else [x,y,*f,w,d]
    if o.get('serve26'):n['serve']=1 # 직원이 뒤에 서서 건네주는 대면 진열대
    return n
def edge(e):
    x,y,a,l,t=e[0]-260,18-e[1],e[2],e[3],e[4];c,s=math.cos(a),math.sin(a)
    return [(x+c*u*l/2-s*v*t/2,y+s*u*l/2+c*v*t/2) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
def seg(a,b,t=.1):
    L=math.dist(a,b) or 1;c,s=(b[0]-a[0])/L,(b[1]-a[1])/L
    return [(a[0]-s*t/2,a[1]+c*t/2),(b[0]-s*t/2,b[1]+c*t/2),(b[0]+s*t/2,b[1]-c*t/2),(a[0]+s*t/2,a[1]-c*t/2)]
def load():
    out={}
    D=b1();out['B1']={'objs':[n for o in D['objs'] if(n:=norm('B1',o))],'walls':[[tuple(p) for p in r] for w in D['walls'] for r in w],'doors':D['doors']}
    for n in range(2,18):
        s=read(f'floor-{n}F.js');k=f'window.sectionFloors12[{n-1}]=';F=json.loads(cut(s,s.index(k)+len(k)));u=F.get(f'unit{n}') or {}
        L=[norm(f'{n}F',dict(v[1],id=v[0]) if isinstance(v,list) else v) for v in u.get('items',[])]
        W=[edge(e) for e in F['edges']]
        for key in('staff14','office26','vip17'):
            if F.get(key):
                L+=[norm(f'{n}F',o,f'{key}-{i}') for i,o in enumerate(F[key]['objs'])]
                W+=[seg(w['a'],w['b']) if isinstance(w,dict) else seg(w[0],w[1]) if isinstance(w[0],list) else seg(w[:2],w[2:4]) for w in F[key]['walls'] if not isinstance(w,dict) or w.get('a') and w.get('kind')!='door']
        if n==16:
            t=next(l for l in s.split('\n') if l.startswith('})({"walls":'));g=json.loads(cut(t,3))
            L+=[norm('16F',o) for o in g['furniture']];W+=[seg(w['a'],w['b']) for w in g['walls'] if w['kind']!='door']
        out[f'{n}F']={'objs':[o for o in L if o],'walls':W,'doors':F['doors']}
    return out
def ray(o,polys,back=False,span=.8,far=4):
    """앞면(또는 뒷면)에서 바깥으로 몇 m 비었나 → (거리, 막은 것)"""
    x,y,a,b,w,d=o['b']
    if back:a0,b0=-a,-b
    else:a0,b0=a,b
    best=(far,None)
    for k in range(9):
        u=(k/8-.5)*w*span;px,py=x-b*u+a0*d/2,y+a*u+b0*d/2
        for poly,who in polys:
            for i in range(len(poly)):
                (ax,ay),(bx,by)=poly[i-1],poly[i];ex,ey=bx-ax,by-ay;den=a0*ey-b0*ex
                if abs(den)<1e-9:continue
                t=((ax-px)*ey-(ay-py)*ex)/den;s=((ax-px)*b0-(ay-py)*a0)/den
                if -.02<=t<best[0] and 0<=s<=1:best=(max(0,t),who)
    return best
def best(o,polys):
    if not o.get('auto'):return ray(o,polys)
    x,y,_,_,w,d=o['b'];L=[]
    for a,b,W,D in((0,1,w,d),(0,-1,w,d),(1,0,d,w),(-1,0,d,w)):
        if W<min(w,d)*.99:continue
        L.append((*ray(dict(o,b=[x,y,a,b,W,D]),polys),[x,y,a,b,W,D]))
    r=max(L,key=lambda r:r[0]);o['b']=r[2];return r[:2]
# 문 종류: (이름, 문 열림 깊이 함수, 서는 자리)
def door(o):
    l,w=o['label'],o['b'][4]
    if re.search('평대 냉동고',l):return('위에서 미는 뚜껑',0,.6) # 뚜껑은 제 위에서만 움직임 → 손님이 서는 0.6 m 만
    if re.search(r'오븐',l) and not re.search('장갑|체험|팬',l):return('앞으로 내리는 문',.3,.75)
    if re.search(r'식기세척|식세기',l):return('앞으로 내리는 문',.55,.35) if '서랍' not in l and '컨베이어' not in l else None
    if re.search(r'냉장고|냉동고|냉장·냉동|직립 냉장|^냉장$|숙성고|발효기|살균장|냉장고·전자레인지장',l) and not re.search('방 냉장고',l):
        n=2 if w>1.02 else 1;return('옆으로 여는 문',min(w/n,.65),.3)
    if re.search(r'수납장|용품장|보관장|캐비닛|옷장|칼 보관|사물함|로커',l) and '진열' not in l:
        n=2 if w>.7 else 1;return('옆으로 여는 문',min(w/n,.55),.3)
    if re.search(r'세탁기|건조기|제빙기',l):return('앞 문',.4 if '제빙' not in l else .25,.5)
EXCUSE={i:'매장 북쪽 끝 줄 — 고르는 통로가 안쪽이고, 뒤판이 유리라 북쪽 복도에서도 보임' for i in(2720,2721,2734,2735)}
EXCUSE[2738]='반찬 가게 가운데 홀로 선 유리 진열장 — 앞은 계산대 쪽 고르는 통로(3.3 m), 뒤판도 유리라 뒤 통로에서도 반찬이 보임(12/27 통로 고침으로 등 맞댄 2739를 뺀 자리, 12/28 사진으로 봄)'
SKIP=re.compile('shopsign|sign|guide|light|zone|turn|drain|walk|arrow|carpark|queue|fire$|rug|hood|wallFire|voidmark|floor')
def main():
    data=load();rows=[];n=0
    for fl,F in data.items():
        objs=[o for o in F['objs'] if not SKIP.search(o['kind'])]
        polys=[(p,'벽') for p in F['walls']]
        for o in objs:
            if o['kind']=='gate':o['b'][5]=.15 # 낮은 막이 문은 얇은 판
            o['p']=rect(*o['b'])
        for o in objs:
            r=door(o)
            if not r or o.get('noface'):continue
            n+=1;near=[(q['p'],f"{q['id']} {q['label'][:18]}") for q in objs if q is not o and q['kind'] not in('chair','stool','hood','exitsign','sign') and not q['label'].startswith('후드') and math.dist(q['b'][:2],o['b'][:2])<5+max(q['b'][4:])/2 and q['h']>.12]
            free,who=best(o,near+polys);need=r[1]+r[2]
            rows.append(dict(floor=fl,id=o['id'],room=o['room'],label=o['label'][:26],door=r[0],need=round(need,2),free=round(free,2),by=who if free>=need or free<r[1]+.03 or r[2]>.7 or not r[1] else '문은 다 열림, 서는 자리는 옆',ok=free>=need-.02 or r[1]>0 and r[2]<.7 and free>=r[1]+.03))
        if fl=='B1':
            for o in objs:
                if o['kind']!='case':continue
                x,y,a,b,w,d=o['b'];ds=[q for q in F['doors'] if q.get('typ')=='open' and o['room'] in(q.get('frm'),q.get('to'))]
                if not ds:continue
                near=[(q['p'],q['label'][:16]) for q in objs if q is not o and q['kind']=='case' or q['kind']=='count' and q is not o]
                # 옆으로 나란한 두 방향 가운데 손님 길에 더 가까운 쪽을 보나
                q=min(ds,key=lambda q:math.dist((q['x'],q['y']),(x,y)));A_,B_=q['a'],q['b'];L=math.dist(A_,B_)
                t=max(0,min(1,((x-A_[0])*(B_[0]-A_[0])+(y-A_[1])*(B_[1]-A_[1]))/L/L));gx,gy=A_[0]+t*(B_[0]-A_[0])-x,A_[1]+t*(B_[1]-A_[1])-y;g=math.hypot(gx,gy) or 1
                back=ray(o,near+polys,back=True)[0];cosv=(a*gx+b*gy)/g
                staff=any(z['kind']=='count' and z['room']==o['room'] and abs(z['b'][2]-a)<.1 and abs(z['b'][3]-b)<.1 and abs((z['b'][0]-x)*a+(z['b'][1]-y)*b)<.6 for z in objs)
                # 매장 안쪽 벽에 붙은 대면 진열대: 문 쪽이 아니라 통로를 봄. 앞 통로 1.5 m, 뒤 직원 자리 0.6~1.3 m 끝이 벽, 드나드는 막이 문까지 재서 다 맞아야 함
                if o.get('serve') and cosv<=.5 and back>=.5:
                    every=[(q['p'],q['label'][:16]) for q in objs if q is not o and q['h']>.12]
                    front=ray(o,every+polys)[0];rear,wall=ray(o,every+polys,back=True)
                    gate=any(q['kind']=='gate' and q['room']==o['room'] and abs((q['b'][0]-x)*a+(q['b'][1]-y)*b)<d/2+.3 and math.dist(q['b'][:2],(x,y))<6.5 for q in objs)
                    if front>=1.5 and .6<=rear<=1.3 and wall=='벽' and gate:rows.append(dict(floor=fl,id=o['id'],room=o['room'],label=o['label'][:26],door='진열 정면',need=1.5,free=round(front,2),by=f'앞은 매장 통로, 뒤 {rear:.2f} m 는 막이 문 안 직원 자리',ok=True));continue
                why='복도 봄' if cosv>.5 else '등이 막힘(벽·등 맞댄 섬)' if back<.5 else '계산대와 한 줄(뒤 = 직원 자리)' if staff else '등 맞댄 섬' if back<.5 else EXCUSE.get(o['id'],'돌릴 수 있음')
                rows.append(dict(floor=fl,id=o['id'],room=o['room'],label=o['label'][:26],door='진열 정면',need=.5,free=round(cosv,2),by=why,ok=why!='돌릴 수 있음'))
    bad=[r for r in rows if not r['ok']]
    print(f'문 달린 기계 {n}개, 진열대 {sum(r["door"]=="진열 정면" for r in rows)}개 → 막힘·등진 것 {len(bad)}개')
    for r in rows if '--all' in sys.argv else bad:print('O' if r['ok'] else 'X',r['floor'],r['id'],r['room'][:16],'|',r['label'],'|',r['door'],'필요',r['need'],'실제',r['free'],'←',r['by'])
    if J:json.dump(rows,open(J,'w'),ensure_ascii=False)
    return len(bad)
if __name__=='__main__':sys.exit(1 if main() else 0)
