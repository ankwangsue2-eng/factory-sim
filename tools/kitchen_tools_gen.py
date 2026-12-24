#!/usr/bin/env python3
"""조리도구·위생도구·수도/만드는 시설 자리표 만들기 (광수 12/25).
  python3 tools/kitchen_tools_gen.py        → packs/tools26.js 의 자리표 채움 + lab/gpt/in/B1/조리도구표.md + 자리 검사
아래 PLAN 이 원본: 가게마다 업종(필수 목록)·이미 그려져 있던 것·새로 놓을 것. 좌표는 층 도면(kitchen_check.load)에서 잰다."""
import json,math,os,re,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kitchen_check as K
JS=os.path.join(K.ROOT,'packs/tools26.js');MD=os.path.join(K.ROOT,'../in/B1/조리도구표.md')
DATA=K.load();OB={f:{str(o['id']):o for o in D['objs']} for f,D in DATA.items()};WL={f:[(p,'벽') for p in D['walls']] for f,D in DATA.items()}
rows={};ERR=[];shops=[];cur=None
SIZE=json.loads(subprocess.run(['node','-e',"const T=require(process.argv[1]),q=T.build([],v=>v).size(),o={};for(const k in q)for(const n in q[k])o[n]=[k,q[k][n][0],k=='벽'?q[k][n][2]:q[k][n][1]];console.log(JSON.stringify(o))",os.path.abspath(JS)],capture_output=True,text=True,check=True).stdout)
# 물건 이름 → 표에 세는 이름
MEAN={'저울':['저울'],'큰저울':['저울'],'매단저울':['저울'],'도마칼':['도마','칼'],'흰도마칼':['도마','칼'],'칼판':['칼'],'생선칼판':['칼'],'중식칼판':['칼'],'빵칼판':['빵칼','칼','스패출러','피자칼'],'색도마걸이':['도마'],'나무도마걸이':['도마'],
'긴밀대':['밀대'],'오븐장갑':['오븐 장갑'],'스크레이퍼':['스크레이퍼'],'스퀴즈밀대':['스크레이퍼'],'고무주걱':['주걱'],'나무주걱':['주걱'],'떡볶이주걱':['주걱'],'젤라토주걱':['스패출러'],'팔레트칼':['스패출러'],'건지개':['뜰채'],'체':['체'],'거름망':['체'],'면건지개':['면 건지개'],'웍국자':['국자'],'국자':['국자'],
'계량컵':['계량컵'],'볼':['볼'],'반죽볼':['볼'],'쟁반':['쟁반'],'쇠쟁반':['쟁반'],'집게통':['집게'],'집게':['집게'],'도구통':['주걱','뒤집개'],'발효바구니':['발효 바구니'],'빵삽':['빵 삽'],'식빵틀':['틀'],'마들렌틀':['틀'],'온도계대':['온도계'],'온도계':['온도계'],'스쿱물통':['스쿱','스쿱 씻는 물통'],'콘꽂이':['콘'],'종이컵':['컵'],'컵걸이':['컵'],'숟가락통':['숟가락'],'와플기':['와플 굽는 틀'],
'탬퍼':['탬퍼'],'밀크피처':['우유 주전자'],'드립주전자':['드립 주전자'],'드리퍼':['드리퍼'],'그라인더':['그라인더'],'시럽':['시럽 펌프'],'블렌더':['블렌더'],'찻상':['찻주전자','찻잔'],'차통':['차 통'],'차도구':['차 숟가락','체'],'꿀단지':['꿀 뜨개'],'소스통':['소스통'],'간장통':['양념통'],'양념통':['양념통'],'향신료':['양념통'],'김발밥':['김발'],'라벨기':['라벨기'],'포장용기':['포장 용기'],'포장상자':['포장 용기'],
'분무행주':['소독 분무','행주'],'소독분무':['소독 분무','행주'],'종이행주':['종이 수건'],'종이수건':['종이 수건'],'손세정제':['손 세정제'],'손소독제':['손 소독제'],'펌프소독제':['손 소독제'],'위생장갑':['위생 장갑'],'장갑곽':['위생 장갑'],'위생모':['위생모'],'줄무늬앞치마':['앞치마'],'긴앞치마':['앞치마'],'짧은앞치마':['앞치마'],'발판휴지통':['휴지통'],'작은휴지통':['휴지통'],'음식물통':['음식물 통'],
'위생대':['종이 수건','손 소독제','위생 장갑','위생모','소독 분무','행주','앞치마'],'얼음삽':['얼음삽'],'오프너':['오프너'],'와인잔':['잔'],'샴페인잔':['잔'],'잔걸이':['잔'],'전복솔':['솔'],'대나무솔':['솔'],'고무장갑':['고무장갑'],'작은개수대':['손 씻는 곳','개수대','손 세정제','종이 수건','소독 분무','행주'],'비누펌프':['손 세정제'],'개수대':['개수대'],'온수기':['정수·온수'],'제빙기':['제빙기','얼음삽'],'카운터제빙기':['제빙기'],'카운터오븐':['오븐'],'젤라토제조기':['젤라토 제조기'],'커피기계':['커피 기계'],'컵세척기':['컵 씻는 꼭지'],'셰이커':['셰이커','지거'],'믹싱글라스':['바 숟가락','체'],'뚝배기집게':['집게'],'숫돌':['숫돌'],'종지':['시식 종지'],'김치통':['보관 통'],'반죽통':['보관 통'],'밀가루통':['보관 통'],'냉장작업대':['냉장고','작업대'],'작업대':['작업대'],'긴젓가락':['긴 젓가락'],'고기망치':['고기 망치'],'정육칼꽂이':['칼']}
HYG=['손 세정제','손 소독제','종이 수건','위생 장갑','위생모','앞치마','행주','소독 분무','휴지통','손 씻는 곳']
REQ={
'빵집':[['밀대','저울','스크레이퍼','오븐 장갑','빵칼','식힘망','쟁반','집게','온도계','거품기','체','붓','계량컵','볼','발효 바구니','빵 삽','주걱','타이머'],['개수대','냉장고','작업대','오븐','반죽기','커피 기계']],
'과자':[['짤주머니','저울','볼','계량컵','틀','식힘망','주걱','온도계','스크레이퍼','거품기','체','밀대','붓','오븐 장갑','스패출러','포장 용기'],['개수대','냉장고','작업대','오븐']],
'젤라토':[['스쿱','스쿱 씻는 물통','콘','컵','숟가락','스패출러','와플 굽는 틀','블렌더','온도계','저울','가위'],['개수대','냉장고','작업대','젤라토 제조기','커피 기계']],
'수산':[['칼','도마','비늘치기','저울','얼음삽','가위','집게','뜰채','솔','고무장갑','숫돌','랩','포장 용기'],['개수대','제빙기','작업대']],
'반찬':[['국자','집게','주걱','가위','뜰채','도마','칼','강판','저울','볼','라벨기','포장 용기','거품기','프라이팬'],['개수대','작업대','화구','냉장고']],
'발효식품':[['집게','국자','주걱','가위','고무장갑','도마','저울','보관 통','온습도계','시식 종지'],['개수대','냉장고','작업대']],
'차':[['찻주전자','찻잔','차 통','차 숟가락','체','저울','온도계','드립 주전자','꿀 뜨개','컵'],['개수대','정수·온수','작업대']],
'와인':[['오프너','잔','디캔터','얼음통','온도계','행주'],['개수대','냉장고','작업대']],
'국밥':[['국자','뜰채','긴 젓가락','집게','가위','체','도마','칼','양념통','온도계','타이머','저울'],['개수대','식기세척기','냉장고','작업대','화구']],
'국수':[['밀대','칼','도마','면 건지개','국자','체','스크레이퍼','가위','집게','양념통','타이머','저울'],['개수대','식기세척기','냉장고','작업대','화구']],
'분식':[['주걱','김발','뜰채','집게','가위','국자','뒤집개','도마','칼','양념통','소스통','꼬치통'],['개수대','식기세척기','냉장고','작업대','화구','튀김기']],
'라멘':[['면 건지개','국자','긴 젓가락','토치','칼','도마','체','타이머','온도계','양념통'],['개수대','식기세척기','냉장고','작업대','화구']],
'중식':[['웍','국자','솔','뜰채','칼','도마','면 건지개','긴 젓가락','볼','양념통'],['개수대','식기세척기','냉장고','작업대','화구','튀김기']],
'쌀국수':[['면 건지개','국자','집게','가위','도마','칼','강판','체','양념통'],['개수대','냉장고','작업대','화구','식기세척기']],
'버거':[['뒤집개','스크레이퍼','집게','오븐 장갑','온도계','타이머','칼','도마','소스통','저울'],['개수대','식기세척기','냉장고','작업대','화구','튀김기']],
'가판':[['집게','포장 용기','조리 기구'],['개수대','조리 화구']],
'급식':[['국자','뜰채','주걱','거품기','집게','가위','도마','칼','강판','저울','볼','계량컵','양념통','온도계','쟁반','체'],['개수대','식기세척기','냉장고','작업대','화구','튀김기']],
'시식':[['집게','시식 종지'],[]],
'디저트':[['밀대','볼','거품기','체','주걱','오븐 장갑','짤주머니','스패출러','저울','온도계','돌림판','틀'],['개수대','식기세척기','냉장고','작업대','오븐','제빙기']],
'초밥':[['칼','도마','김발','집게','긴 젓가락','숫돌','토치','강판','저울','행주'],['개수대','식기세척기','냉장고','작업대','화구']],
'딤섬':[['밀대','집게','칼','도마','국자','뜰채','솔','저울','볼','타이머'],['개수대','식기세척기','냉장고','작업대','화구']],
'한식':[['국자','집게','가위','주걱','도마','칼','양념통','저울','볼','체'],['개수대','식기세척기','냉장고','작업대','화구']],
'고기집':[['칼','도마','집게','가위','고기 망치','숫돌','저울','양념통','온도계'],['개수대','식기세척기','냉장고','작업대','화구']],
'양식':[['밀대','피자칼','국자','거품기','집게','프라이팬','강판','도마','칼','저울','오븐 장갑'],['개수대','식기세척기','냉장고','작업대','화구','오븐']],
'레스토랑':[['칼','도마','국자','거품기','집게','체','프라이팬','저울','볼','온도계','토치','가위'],['개수대','식기세척기','냉장고','작업대','화구','오븐']],
'카페':[['탬퍼','우유 주전자','그라인더','시럽 펌프','드립 주전자','드리퍼','저울','온도계','숟가락','컵','블렌더'],['개수대','냉장고','작업대','커피 기계','제빙기','정수·온수']],
'바':[['셰이커','지거','바 숟가락','체','오프너','얼음통','잔','도마','칼','집게'],['개수대','냉장고','작업대','제빙기']],
'요리 교실':[['국자','뒤집개','거품기','주걱','집게','체','도마','칼','볼','계량컵','저울','오븐 장갑','프라이팬'],['개수대','식기세척기','냉장고','오븐','화구','작업대']]}
def shop(f,name,biz,pal,have='',fac='',note=''):
    global cur
    cur=dict(f=f,name=name,biz=biz,pal=pal.split(),have=set(filter(None,have.split(','))),fac=set(filter(None,fac.split(','))),new=[],note=note);shops.append(cur)
def put(x,y,a,b,z,w,d,kind,L,cold=0):
    need=sum(SIZE[k][1] for k in L if k in SIZE) if kind!='바닥' else 0
    if kind!='바닥' and need>w+.005-(.1 if kind=='걸이대' else 0):ERR.append(f"{cur['name']} {kind} 폭 넘침 {need:.2f}>{w:.2f} {L}")
    rows.setdefault(cur['f'],[]).append([round(x,3),round(y,3),round(a,4),round(b,4),round(z,3),round(w,3),round(d,3),kind,L,cur['pal'],1] if cold else [round(x,3),round(y,3),round(a,4),round(b,4),round(z,3),round(w,3),round(d,3),kind,L,cur['pal']])
    cur['new']+=L+(['냉장작업대'] if cold else ['작업대'] if kind=='작업대' else [])
def O(i):
    if isinstance(i,tuple):return {'b':[*i,0,0],'h':.9} # 벽 앞 한 점 (x,y,앞방향)
    return OB[cur['f']][str(i)]
def back(x,y,a,b,far=1.6):
    """(x,y)에서 뒤(-a,-b)로 벽 겉면까지"""
    return K.ray({'b':[x,y,-a,-b,.02,0]},WL[cur['f']],far=far)[0]
def wall(i,w,L,du=0,z=1.72,force=None):
    x,y,a,b,W,D=O(i)['b'];x-=b*du;y+=a*du;g=back(x,y,a,b)
    if g>=1.59:
        if force is None:ERR.append(f"{cur['name']} {i} 뒤에 벽 없음 {L[:2]}");return
        g=D/2+force
    put(x-a*(g-.004),y-b*(g-.004),a,b,z,w,.1,'벽',L)
    if force is None:ends(x-a*g,y-b*g,a,b,w,L[0])
def wallat(x,y,a,b,w,L,z=1.72):
    n=math.hypot(a,b);a/=n;b/=n;g=back(x,y,a,b)
    if g>=1.59:ERR.append(f"{cur['name']} ({x},{y}) 뒤에 벽 없음");return
    put(x-a*(g-.004),y-b*(g-.004),a,b,z,w,.1,'벽',L);ends(x-a*g,y-b*g,a,b,w,L[0])
def top(i,L,w=None,dv=0,du=0,z=None):
    o=O(i);x,y,a,b,W,D=o['b'];put(x-b*du+a*dv,y+a*du+b*dv,a,b,(o['h'] if z is None else z),w or W-.04,D,'상판',L)
def floor(x,y,a,b,*L):
    w,d=SIZE[L[0]][1:];put(x,y,a,b,0,w,d,'바닥',list(L));chk(x,y,a,b,w,d,L[0])
def bench(x,y,a,b,w,d,L,cold=0,ok=()):
    put(x,y,a,b,0,w,d,'작업대',L,cold);chk(x,y,a,b,w,d,'작업대',ok)
def gantry(x,y,a,b,w,L,z=.9):put(x,y,a,b,z,w,.1,'걸이대',L)
def wpt(i,du):
    x,y,a,b,W,D=O(i)['b'];x-=b*du;y+=a*du;g=back(x,y,a,b)
    if g>=1.59:ERR.append(f"{cur['name']} {i} du{du} 뒤에 벽 없음");return
    return x-a*g,y-b*g,a,b
def shelf(i,w,L,du=0,z=1.02,d=.36):
    q=wpt(i,du)
    if q:put(*q,z,w,d,'선반',L);chk(q[0]+q[2]*(d/2+.02),q[1]+q[3]*(d/2+.02),q[2],q[3],w,d,'선반')
def along(i,du,*L):
    q=wpt(i,du);d=SIZE[L[0]][2]
    if q:floor(round(q[0]+q[2]*(d/2+.03),3),round(q[1]+q[3]*(d/2+.03),3),q[2],q[3],*L)
def station(i,du,w,S,R,b='발판휴지통'):
    """빈 벽 한 칸: 선반 + 위 걸이봉 + 아래 휴지통"""
    shelf(i,w,S,du);wall(i,w,R,du,z=1.78)
    if b:
        n=len(PUT);q=PUT.pop() if PUT and PUT[-1][2]=='선반' else None;along(i,du+w/2-.25,b)
        if q:PUT.append(q)
def doors(f):
    for d in DATA[f]['doors']:
        if isinstance(d,list):yield K.rect(d[0]-260,18-d[1],-math.sin(d[2]),math.cos(d[2]),d[3]*.96,1.5)
        elif d.get('typ')!='open' and d.get('a'):
            a,b=d['a'],d['b'];L=math.dist(a,b) or 1;yield K.rect(d['x'],d['y'],-(b[1]-a[1])/L,(b[0]-a[0])/L,L*.96,1.5)
def ends(x,y,a,b,w,n):
    g=[back(x+a*.3-b*u*w*.46,y+b*.3+a*u*w*.46,a,b) for u in(-1,0,1)]
    if max(g)-min(g)>.12:ERR.append(f"{cur['name']} 벽걸이 {n} ({x:.1f},{y:.1f}) 끝이 벽 밖(문·모서리) {[round(q,2) for q in g]}")
PUT=[]
def chk(x,y,a,b,w,d,n,ok=()):
    p=K.rect(x,y,a,b,w-.03,d-.03);f=cur['f'];E=lambda q:[(q[i-1],q[i]) for i in range(len(q))]
    def hit(p,q):
        def ins(t,q):
            c=False
            for (x1,y1),(x2,y2) in E(q):
                if (y1>t[1])!=(y2>t[1]) and t[0]<(x2-x1)*(t[1]-y1)/(y2-y1)+x1:c=not c
            return c
        def cr(a,b,c,d):
            o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
        return any(ins(t,q) for t in p) or any(ins(t,p) for t in q) or any(cr(*s,*t) for s in E(p) for t in E(q))
    for o in DATA[f]['objs']:
        if K.SKIP.search(o['kind']) and o['kind']!='fire' or o['id'] in ok or o['h']<.05 and f=='B1' or o['kind'] in('hood','rail'):continue
        if math.dist(o['b'][:2],(x,y))<4 and hit(p,K.rect(*o['b'])):ERR.append(f"{cur['name']} {n} ({x},{y}) 겹침 ← {o['id']} {o['label'][:14]}")
    for q,_ in WL[f]:
        if any(cr2(s,t) for s in E(p) for t in E(q)):ERR.append(f"{cur['name']} {n} ({x},{y}) 벽에 걸림");break
    for q in doors(f):
        if hit(p,q):ERR.append(f"{cur['name']} {n} ({x},{y}) 문 앞 막음")
    for r in PUT:
        if r[0]==f and math.dist(r[1][:2],(x,y))<4 and hit(p,K.rect(*r[1])):ERR.append(f"{cur['name']} {n} 새것끼리 겹침 {r[2]}")
    PUT.append((f,[x,y,a,b,w-.03,d-.03],n))
def cr2(s,t):
    (a,b),(c,d)=s,t;o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kitchen_tools_plan.py'),encoding='utf8').read())
# ── 표
def count(s):
    names=set()
    for k in s['new']:names|=set(MEAN.get(k,[k]))
    return names
def md():
    T=['# 음식 다루는 모든 곳 — 조리도구·위생도구·수도/만드는 시설 표','',
       '광수 12/25 00:36·01:13. 만든 도구 = `tools/kitchen_tools_gen.py`(원본 계획 = `tools/kitchen_tools_plan.py`). 이름표가 아니라 **3D에 실제로 그려진 것**만 셈.','',
       '## 1. 업종별 필수','','| 업종 | 조리도구 | 수도·만드는 시설 |','|---|---|---|']
    for k,(t,f) in REQ.items():T.append(f"| {k} | {'·'.join(t)} | {'·'.join(f) or '-'} |")
    T+=['',f"위생도구(모두 같음): {'·'.join(HYG)}. 급배수가 필요한 것은 벽·원래 개수대 줄에 붙이고, 직원이 다니는 길은 0.8~0.9 m 이상.",'','## 2. 있음/없음 (고치기 전 → 고친 뒤)','','| 층 | 가게 | 업종 | 조리도구 | 위생도구 | 수도·시설 | 새로 놓은 것 | 아직 없음 |','|---|---|---|---|---|---|---|---|']
    tot=[0]*9
    for s in shops:
        t,f=REQ[s['biz']];new=count(s);H=s['have']|s['fac'];A=H|new
        c=lambda L,S:sum(x in S for x in L);v=[c(t,H),c(t,A),len(t),c(HYG,H),c(HYG,A),len(HYG),c(f,H),c(f,A),len(f)]
        for i in range(9):tot[i]+=v[i]
        add=[x for x in t+HYG+f if x in new and x not in H];mi=[x for x in t+HYG+f if x not in A]
        T.append(f"| {s['f']} | {s['name']} | {s['biz']} | {v[0]} → **{v[1]}**/{v[2]} | {v[3]} → **{v[4]}**/{v[5]} | {v[6]} → **{v[7]}**/{v[8]} | {'·'.join(add)} | {'·'.join(mi) or '없음'}{' ('+s['note']+')' if s['note'] else ''} |")
    T.append(f"| | **합계 {len(shops)}곳** | | {tot[0]} → **{tot[1]}**/{tot[2]} | {tot[3]} → **{tot[4]}**/{tot[5]} | {tot[6]} → **{tot[7]}**/{tot[8]} | | |")
    T+=['','4~7층 중정 카페는 다른 작업자(wt_A)가 새로 만들므로 여기서 빼고, 위 `카페` 줄의 필수 목록을 같이 씀.','']
    os.makedirs(os.path.dirname(MD),exist_ok=True);open(MD,'w',encoding='utf8').write('\n'.join(T));return tot
if __name__=='__main__':
    s=open(JS,encoding='utf8').read();s=re.sub(r'/\*자리표\*/.*?/\*끝\*/',lambda m:'/*자리표*/'+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'/*끝*/',s,flags=re.S);open(JS,'w',encoding='utf8').write(s)
    t=md();print('자리',{k:len(v) for k,v in rows.items()},'합계',t)
    print(subprocess.run(['node','-e',"const T=require(process.argv[1]);for(const k in T.SITES){const m=T.build(T.SITES[k],v=>v);console.log(k,'삼각형',m.ix.length/3)}",os.path.abspath(JS)],capture_output=True,text=True).stdout)
    print('\n'.join(ERR) or '겹침·넘침 없음')
