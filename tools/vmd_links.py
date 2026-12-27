#!/usr/bin/env python3
"""새 진열 뒤, 자리를 숫자로 적어 둔 다른 자료를 새 자리로: 옷 입어 보기 장면(outfit35·36-lines)·직원 교대 계산대(supply33). python3 tools/vmd_links.py 1F 2F 3F 4F 5F 6F
people_touch·people_floor 를 새로 뽑은 다음에. 늘 고치기 전 판(BASE)에서 다시 계산(몇 번 돌려도 같음)"""
import json,math,os,re,subprocess,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');BASE='190d43333';A='lab/gpt/a26/packs/'
old=lambda f:subprocess.run(['git','show',BASE+':'+f],cwd=R,capture_output=True,check=True).stdout.decode();new=lambda f:open(R+'/'+f,encoding='utf8').read()
dat=lambda t:json.JSONDecoder().raw_decode(t[t.index('const DATA=')+11:])[0]
tou=lambda t,F:json.JSONDecoder().raw_decode(t[t.index('=',t.index('"%s"'%F))+1:])[0]
D0,D1=dat(old(A+'shops26.js')),dat(new(A+'shops26.js'));M0,M1=json.loads(old('tools/shops26_items.json')),json.loads(new('tools/shops26_items.json'));FL=sys.argv[1:]
T0={F:tou(old(A+f'people-touch-{F}.js'),F) for F in FL};T1={F:tou(new(A+f'people-touch-{F}.js'),F) for F in FL};P1={F:json.loads(new(f'lab/people/floors/{F}.json'))['F'] for F in FL}
def pose(D,M,F,i):
    i=str(i);d=D.get(F,{});src={str(a):str(b) for a,b,_ in d.get('nw',[])};q=M[F]['items'].get(src.get(i,i))
    if i in {str(v) for v in d.get('rm',[])} or not q:return None
    r=d.get('it',{}).get(i);return tuple(r[:3]) if r else (q['x'],q['y'],q.get('a') or 0) if q.get('x') is not None else None
def carry(F,i,j=None):
    """집기 i 의 옛 자리 → (j 또는 i 의) 새 자리로 게임 좌표 [x,z,방향…] 를 통째로 옮기는 함수"""
    a,b=pose(D0,M0,F,i),pose(D1,M1,F,i if j is None else j)
    if not a or not b:return None
    t=b[2]-a[2];c,s=math.cos(t),math.sin(t)
    def f(x,z,yaw=0):
        X,Y=x-260-a[0],18-z-a[1];return [round(260+b[0]+X*c-Y*s,3),round(18-(b[1]+X*s+Y*c),3),round((yaw+t)%(2*math.pi),4)]
    return f
def alt(F,i,shop,kind,size=None):
    """없어진 거울·시착실 대신 같은 매장의 것"""
    gone={str(v) for v in D1.get(F,{}).get('rm',[])};c=[k for k,q in M1[F]['items'].items() if q['kind']==kind and q.get('room')==shop and k not in gone];w=M0[F]['items'].get(str(i),{}).get('w',1)
    return min(c,key=lambda k:abs(M1[F]['items'][k]['w']-w),default=None)
WORD={'모자':'모자|비니|캡|챙|베레|보닛','목도리':'목도리|스카프|머플러|숄','안경':'안경|선글|고글','신발':'신발|구두|부츠|운동화|화$|샌들|단화|로퍼|슬리퍼|장화|힐','가방':'가방|백$|백팩|배낭|지갑|토트|파우치','옷':'옷|셔츠|티$|티 |원피스|바지|치마|외투|코트|재킷|니트|스웨터|가디건|잠바|점퍼|조끼|블라우스|정장|윗옷|수영','반지':'반지|귀걸이|목걸이|팔찌','시계':'시계|팔찌'}
NOT={'옷':WORD['신발']+'|장갑|가방|모자|양말','신발':'양말|끈|솔|크림|깔창'}
def spot(F,shop,name,o,used,kind=None):
    """새 손 닿는 자리표에서 같은 매장·같은 상품(없으면 같은 갈래) 번호"""
    T=T1[F];S=[(k,q) for k,q in enumerate(T['spots']) if T['rooms'][q[13]]==shop and k not in used]
    t0=T0[F]['spots'][o] if o is not None and 0<=o<len(T0[F]['spots']) else None;srt=T0[F]['sorts'][t0[11]] if t0 else None
    like=lambda q:kind in WORD and re.search(WORD[kind],T['names'][q[12]]) and not re.search(NOT.get(kind,'^$'),T['names'][q[12]])
    for ok in (lambda q:T['names'][q[12]]==name,lambda q:name in WORD and T['names'][q[12]]=='' and T['sorts'][q[11]]==name,like,lambda q:srt and T['sorts'][q[11]]==srt and T['sorts'][q[11]]!='기타',lambda q:q[10]==2,lambda q:True):
        c=[k for k,q in S if ok(q)]
        if c:return c[0]
    return None
def arr(s,h):
    i=s.index(h)+len(h);t=re.sub(r',(\s*\])',r'\1',s[i:]);v,n=json.JSONDecoder().raw_decode(t);depth=0
    for e,ch in enumerate(s[i:]):   # 원본에서 배열 끝
        depth+=ch=='[';depth-=ch==']'
        if not depth:return v,i,i+e+1
line=lambda L:'[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in L)+'\n]'
def staff_at(F,shop):
    n=P1[F]['roomNames'].index(shop) if shop in P1[F]['roomNames'] else -9;c=next((c for c in P1[F]['counters'] if c['room']==n),None);return c and c['staff'][:3]
s35=old(A+'outfit35-lines.js');R35,a35,b35=arr(s35,'OUTFIT35_ROWS=');s36=old(A+'outfit36-lines.js');idx={};bad=[];used={F:set() for F in FL};out=[]
def fix35(r):
    F,shop=r[0],r[3]
    if F not in FL:return r
    k=spot(F,shop,r[4],r[2],used[F],r[1])
    if k is None:bad.append((F,shop,r[4],'상품 자리 없음'));return None
    if T1[F]['names'][T1[F]['spots'][k][12]]!=r[4]:bad.append((F,shop,r[4],'→ '+T1[F]['names'][T1[F]['spots'][k][12]]))
    used[F].add(k);f=g=None;mid,fid=r[5],r[7]
    if mid>=0:
        j=mid if pose(D1,M1,F,mid) else alt(F,mid,shop,'mirror');f=carry(F,mid,j) if j is not None else None;r[5]=int(j) if f else -1
        r[6]=f(*r[6]) if f and r[6] else None
    if fid>=0:
        j=fid if pose(D1,M1,F,fid) else alt(F,fid,shop,'fit');g=carry(F,fid,j) if j is not None else None
        if g:v=r[8];r[7]=int(j);r[8]=[*g(*v[:3]),*g(*v[3:6]),*v[6:]]
        else:r[7]=-1;r[8]=None
    if mid==-2:
        if g:r[6]=g(*r[6])
        else:r[5]=-1;r[6]=None
    if r[9]:r[9]=(g or f)(*r[9]) if g or f else None
    if len(r)>10 and r[10]>=0:
        z=spot(F,shop,T0[F]['names'][T0[F]['spots'][r[10]][12]] if r[10]<len(T0[F]['spots']) else '',r[10],used[F]);r[10]=z if z is not None else -1
        if z is not None:used[F].add(z)
    if len(r)>11 and r[11]:r[11]=staff_at(F,shop) or r[11]
    idx[(F,r0)]=(k,f,g);return r
for r in R35:
    r0=r[2];q=fix35(r)
    if q:out.append(q)
new35=s35[:a35]+line(out)+s35[b35:]
E36,a,b=arr(s36,'const extra=');ne=[]
for r in E36:
    r0=r[2];q=fix35(r)
    if q:ne.append(q)
s36=s36[:a]+line(ne)+s36[b:];MI,a,b=arr(s36,'const mirrors=');nm=[]
for r in MI:
    if r[0] in FL:
        z=idx.get((r[0],r[1]))
        if not z:continue
        f=z[1] or z[2];r[1]=z[0]
        if f:r[2:5]=f(*r[2:5])
        elif D1.get(r[0],{}).get('vmd'):continue
    nm.append(r)
s36=s36[:a]+line(nm)+s36[b:];RM,a,b=arr(s36,'const rooms=');nr=[]
for r in RM:
    F,shop=r[0],r[1]
    if F in FL:
        k=spot(F,shop,r[11],None,set())
        if k is None:bad.append((F,shop,r[2],'체험 상품 없음'));continue
        q=T1[F]['spots'][k];r[4]=q[:3];r[5]=q[3:6];r[6]=q[14];r[11]=T1[F]['names'][q[12]];st=[[round(260+x,3),round(18-y,3),w] for x,y,w,n,z in D1.get(F,{}).get('staff',[]) if z==shop and n=='시착실']+[[round(260+x,3),round(18-y,3),w] for x,y,w,n,z in D1.get(F,{}).get('staff',[]) if z==shop and n!='시착실']
        if st:r[9]=st[0];r[10]=st[1:] or r[10]
    nr.append(r)
s36=s36[:a]+line(nr)+s36[b:]
open(R+'/'+A+'outfit35-lines.js','w',encoding='utf8').write(new35);open(R+'/'+A+'outfit36-lines.js','w',encoding='utf8').write(s36)
n=0
# 짓는 도구(people_build.cjs)가 packs/supply33.js 를 원본으로 다시 쓰므로 원본(floors/routes33.js)도 같이 고침 — 전에는 다시 지으면 옛 계산대 자리로 되돌아갔음
for path in (A+'supply33.js','lab/people/floors/routes33.js'):
    S=new(path)
    for F in FL:
        if not D1.get(F,{}).get('vmd') or '"%s":{"ground"'%F not in S:continue
        i=S.index('"%s":{"ground"'%F)+len(F)+3;d,e=json.JSONDecoder().raw_decode(S[i:])
        for shop,v in d['counters'].items():
            m=P1[F]['roomNames'].index(shop) if shop in P1[F]['roomNames'] else -9;c=next((c for c in P1[F]['counters'] if str(c['id'])==str(v['id'])),None) or next((c for c in P1[F]['counters'] if c['room']==m),None)
            if c:v.update(id=str(c['id']),staff=c['staff'],counter=c['counter']);n+=1
            else:bad.append((F,shop,'계산대 없음'))
        S=S[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+S[i+e:]
    open(R+'/'+path,'w',encoding='utf8').write(S)
print('입어 보기 줄',len(R35),'→',len(out),'· 체험',len(nr),'· 거울',len(MI),'→',len(nm),'· 계산대',n);[print('  ',b) for b in bad]
