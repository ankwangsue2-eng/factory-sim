#!/usr/bin/env python3
"""새 진열(12/27 shops26_vmd.py) 뒤 매장 검사에 걸린 자리를 제자리로 (12/28). python3 tools/shops26_clear.py [--보기]
  shops26_vmd.py → shops26_rest.py → 이것 → shops26_rest.py(0건) → vmd_moments.py → people_floor.cjs 순서. 자리를 끝값으로 적어 몇 번 돌려도 같음. 왼쪽을 옮기면 x=40 거울 자리도 똑같이 옮김.
  뿌리: vmd 의 입구 비움이 1.5 m 라 문지기(안쪽 2 m)보다 얕았고, 마네킹을 단 길이보다 많이 올렸고(여섯을 2.4 m 에), 모서리 단의 마네킹 둘을 뺐음"""
import json,math,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lab/gpt/a26/packs/shops26.js')
s=open(P).read();m=re.search(r'(?m)^const DATA=(.*?);?(//@자료.*)?$',s);D,_=json.JSONDecoder().raw_decode(m[1]);log=[]
r3=lambda v:round(v,3);TAU=2*math.pi
def frame(f,u,v):
    """매대 안쪽 (u 가로, v 손님 쪽) → 도면 x, y, 각"""
    x,y,a,d,R=f['x'],f['y'],f['a'],f['d'],f.get('R',0)
    if not R:X,Z,t=u,v,0
    elif R>0:t=u/(R-d);r=R-(v+d/2);X,Z=r*math.sin(t),R-d/2-r*math.cos(t)
    else:t=u/-R;r=-R+v+d/2;X,Z=r*math.sin(t),R-d/2+r*math.cos(t);t=-t
    return r3(x+X*math.cos(a)+Z*math.sin(a)),r3(y+X*math.sin(a)-Z*math.cos(a)),round((a-t)%TAU,4)
def on(F,g):return [k for k,r in D[F]['it'].items() if len(r)>6 and r[6]==g]
def back(f,p):
    """도면 자리 → 매대 안쪽 (u,v)"""
    X,Y=p[0]-f['x'],p[1]-f['y'];c,z=math.cos(f['a']),math.sin(f['a']);u,v,R,d=X*c+Y*z,X*z-Y*c,f.get('R',0),f['d']
    if not R:return u,v
    if R>0:q=R-d/2-v;return math.atan2(u,q)*(R-d),R-d/2-math.hypot(u,q)
    q=v-(R-d/2);return math.atan2(u,q)*-R,math.hypot(u,q)+R-d/2
def lots(F,g):
    """이 매대 위에 놓인 상품 묶음(다른 집기 번호에서 떼어 온 것도 있음) → [(집기, 묶음, 자리)]"""
    f=D[F]['fx'][g];o=[]
    for i,G in D[F]['gr'].items():
        for n,v in G.items():
            u,w=back(f,v)
            if abs(u)<f['w']/2+.12 and abs(w)<f['d']/2+.08:o.append((i,n,v))
    return o
def to(F,i,x=None,y=None):
    """집기 i(매대에 얹힌 것이면 그 매대와 위의 것 모두)를 끝자리로 나란히 옮김"""
    d=D[F];r=d['it'][str(i)];g=r[6] if len(r)>6 else None;c=d['fx'][g] if g is not None else dict(x=r[0],y=r[1]);dx=(x-c['x']) if x is not None else 0;dy=(y-c['y']) if y is not None else 0
    if math.hypot(dx,dy)<.0005:return
    L=[v for _,_,v in lots(F,g)] if g is not None else list(d['gr'].get(str(i),{}).values());I=on(F,g) if g is not None else [str(i)]
    if g is not None:c['x']=r3(c['x']+dx);c['y']=r3(c['y']+dy)
    for q in L+[d['it'][k] for k in I]:q[0]=r3(q[0]+dx);q[1]=r3(q[1]+dy)
    log.append(f'{F} #{i} {math.hypot(dx,dy):.2f} m')
def stretch(F,i,w,x,y):
    """단 하나를 늘리고 위의 상품은 같은 비율로 벌림"""
    q=D[F];g=q['it'][str(i)][6];f=q['fx'][g]
    if f['w']==w:return
    k=w/f['w'];L=[(v,back(f,v)) for _,_,v in lots(F,g)];I=[(q['it'][n],back(f,q['it'][n])) for n in on(F,g)];f.update(x=x,y=y,w=w)
    for v,(a,b) in L+I:v[:3]=frame(f,a*k,b)
    for v,_ in I:v[3]=r3(v[3]*k)
    log.append(f'{F} 단 #{i} 폭 {w}')
def stand(F,ids,x,y,w,d=None,R=None,spots=None):
    """마네킹 단: 크기를 다시 정하고 마네킹을 고르게. spots = 마네킹마다 (u,v), 없으면 한 줄로 같은 간격"""
    q=D[F];g=q['it'][str(ids[0])][6];f=q['fx'][g];was=json.dumps([f,[q['it'].get(str(i)) for i in ids],[q['gr'].get(str(i)) for i in ids]]);f.update(x=x,y=y,w=w)
    if d:f['d']=d
    if R:f['R']=R
    if f.get('L'):f['L']=[[0,w,*l[2:]] for l in f['L']]
    Z=[(i,n) for i,n,v in lots(F,g) if int(i) not in ids];Z and print('  단 위 다른 상품',F,ids,Z)
    n=2*len(ids);U=spots or [(-w/2+w*(k+.5)/n,0) for k in range(n)]
    for k,i in enumerate(ids):
        z=sorted(q['gr'][str(i)]);e0,e1=-w/2+w*k/len(ids),-w/2+w*(k+1)/len(ids);X,Y,A=frame(f,(e0+e1)/2,0);q['it'][str(i)]=[X,Y,A,r3(e1-e0),f['d'],f['h'],g]
        for j,n_ in enumerate(z):v=q['gr'][str(i)][n_];v[:3]=frame(f,*U[k*2+j])
    if json.dumps([f,[q['it'].get(str(i)) for i in ids],[q['gr'].get(str(i)) for i in ids]])!=was:log.append(f'{F} 마네킹 단 #{ids[0]} 폭 {w} 깊이 {f["d"]}')
def pair(F,a,b,x=None,y=None):to(F,a,x,y);to(F,b,None if x is None else 80-x,y)
def go(F,i,n,L,x,y):
    """기준 자리(x,y: 12/27 판)에서 방향 n 으로 L 만큼 안쪽"""
    to(F,i,r3(x+n[0]*L),r3(y+n[1]*L))
E_,W_=(.61,-.792),(-.61,-.792)   # 5시·7시 매장 입구에서 안쪽을 보는 방향
# ── 매장 입구: 안쪽 2 m 에 똑바로 들어가는 길 1.5 m
pair('2F','2601','2614',y=39.011)                                  # 3시·9시 입구 길 1.49 → 1.51
pair('3F','423','2611',x=9.604);pair('3F','427','2610',x=7.904)       # 1.27 → 1.58: 북쪽 두 줄을 계산대 쪽으로 0.2 물림(북쪽으로 밀면 벽장 앞이 0.64 로 좁아짐)
pair('4F','2602','2618',x=9.606)                                    # 1.22 → 1.51: 안쪽 2 m 선 밖으로 0.02
pair('3F','364','336',y=54.366)
for L,v in((.15,(('481',57.96,2.265),('479',58.731,.444))),(.22,(('339',59.116,-1.657),('340',60.042,-.941)))):
    for i,x,y in v:go('2F',i,E_,L,x,y)
for L,v in((.15,(('476',22.04,2.265),('437',21.269,.444))),(.22,(('434',21.004,-1.746),('435',19.881,-.878)))):
    for i,x,y in v:go('2F',i,W_,L,x,y)
for i,x,y in(('225',59.601,3.589),('139',60.442,1.772),('138',61.842,.479),('137',63.742,-.336)):go('6F',i,(.64,-.768),.14,x,y)
pair('1F','122','191',x=11.612);pair('1F','118','210',x=9.347)      # 1층 화장품: 1.43 → 1.51
# 8층 그릇: 입구 앞을 막던 줄 끝 칸(접시)을 본뜬 칸이 있던 남쪽 줄 끝으로. 상품은 그대로, 본뜬 한 벌만 뺌
d=D['8F']
if '2602' in d['it']:
    f=d['fx'][d['it']['232'][6]];u=.5785;x,y,a=frame(f,u if abs(math.dist(frame(f,u,0)[:2],d['it']['234'][:2]))<math.dist(frame(f,-u,0)[:2],d['it']['234'][:2]) else -u,0);f.update(x=x,y=y,a=a,w=2.199)
    f['L']=[[0,2.199,*l[2:]] for l in f['L']];d['it']['232']=d['it'].pop('2602');d['gr']['232']=d['gr'].pop('2602');d['nw']=[n for n in d['nw'] if n[0]!=2602];log.append('8F #232 남쪽 줄로')
# 10층 반려동물: 문 바로 안을 가로막던 할인 평대 둘 → 하나는 서쪽 문구점 매대(64)의 거울 자리, 하나는 벽 쪽 줄 끝(서쪽 55의 거울)
d=D['10F']
if d['it']['95'][6]==d['it']['96'][6]:
    f=d['fx'][d['it']['95'][6]];f.update(w=1.26);d['fx'].append(dict(f));d['it']['96'][6]=len(d['fx'])-1
def solo(F,i,x,y,a):
    q=D[F];f=q['fx'][q['it'][i][6]];w=[x,y,a]
    if [f['x'],f['y'],f['a']]!=w:f.update(x=x,y=y,a=a);q['it'][i][:3]=w;q['gr'][i]['*'][:3]=w;log.append(f'{F} #{i} 새 자리')
to('10F','56',y=38.45);to('10F','94',y=39.081);to('10F','64',10.3,35.2);solo('10F','95',69.7,35.2,4.7061);solo('10F','96',74.242,37.18,4.7072)   # 64·95 는 입구에서 0.4 더 물림(문 옆 손 소독대 앞)
# ── 매대 앞 0.9 m
to('2F','401',y=56.93);to('2F','482',y=50.97)              # 문 양옆 두 단을 문 쪽으로 0.12 씩(가방 벽선반 앞 0.91)
to('2F','430',41.717,-8.33);go('3F','399',W_,.115,20.43,-1.367)
# ── 마네킹 단: 한 사람 폭 0.55 m. 모자라면 단을 늘림(마네킹을 빼지 않음)
stand('2F',(459,371,373),43.1,66.2,3.6);stand('2F',(370,372),36.9,66.2,3.6)
stand('3F',(338,420,339),36.9,66.2,3.6);stand('3F',(337,419),43.1,66.2,3.6)
TWO=[(-.42,.25),(-.24,-.27),(.24,.25),(.42,-.27)]                 # 좁은 유리 앞: 앞 둘·뒤 둘
stand('3F',(395,435),37.246-.0196,-2.187,1.483,1.1,26.818,TWO);stand('3F',(394,393),41.327+.0196,-2.187,1.483,1.1,26.818,TWO)
to('3F','4167',y=-4.291);to('3F','4168',y=-4.291)
# 7시 매장 첫 단: 모서리 단에서 빠졌던 마네킹 둘(195)을 더해 넷, 양 끝에 접은 옷 → 단을 2.37 에서 3.1 로(5시 매장 거울 단도 같이)
d=D['3F'];f=d['fx'][d['it']['365'][6]];OLD=(16.977,10.528)
if 195 in d['rm']:
    e=[x-y for x,y in zip(OLD,(15.365,14.193))];L=math.hypot(*e);X,Y=r3(OLD[0]-e[0]/L*.36),r3(OLD[1]-e[1]/L*.36);o=[(n,i) for i,n,v in lots('3F',d['it']['365'][6]) if i!='365']
    stretch('3F','365',3.1,X,Y);stretch('3F','331',3.1,r3(80-X),Y);print('  접은 옷',o)
    d['rm'].remove(195);g=d['it']['365'][6];U=[-.85,-.28,.28,.85]
    d['gr']['195']={'0':[0,0,0,0,-.275,.001],'1':[0,0,0,0,.275,.001]}
    for k,i in enumerate(('365','195')):
        d['it'][i]=[*frame(f,(-.775,.775)[k],0),1.55,.6,.4,g]
        for j,n in enumerate('01'):d['gr'][i][n][:3]=frame(f,U[k*2+j],-.03)
    for n,i in o:   # 접은 옷 셋 가운데 끝의 둘은 단 끝으로, 뒤 가운데 것은 그대로
        v=d['gr'][i][n];u,w=back(f,v)
        if abs(u)>.5:v[:3]=frame(f,math.copysign(1.3,u),w)
        else:print('  가운데',i,n,round(u,2),round(w,2))
    log.append('3F 마네킹 #195 되살림')
for l in log:print(' ',l)
print('옮긴 것',len(log),'건')
if '--보기' not in sys.argv:open(P,'w').write(s[:m.start()]+'const DATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+(';' if m[0].split('//@')[0].rstrip().endswith(';') else '')+(m[2] or '')+s[m.end():])
