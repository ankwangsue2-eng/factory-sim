# 승강기 자리 맞추기 — 지하 2~5층 전후 재기 + 지하 3층 그림. python3 재기.py  (층뽑기.cjs·옮김.cjs를 불러 씀, 게임 파일은 안 고침). 다른 판으로 재려면 A26=<a26 폴더>/ 를 앞에 붙임
import subprocess, os, json, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; T_ = tempfile.mkdtemp() + '/'
for F in ('B2', 'B3', 'B4', 'B5'):
    subprocess.run(['node', HERE + '층뽑기.cjs', F, T_ + F + '.json'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); subprocess.run(['node', HERE + '층뽑기.cjs', F, T_ + F + 'n.json', HERE + '옮김.cjs'], check=True, env={**os.environ, 'VS': '0.5'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
from shapely.geometry import box,Polygon,Point,LineString
from shapely.ops import unary_union
Z={'W1 늘어남':(268,-9,270.5,-8),'W1 문앞':(270.5,-13.6,272.7,-8.2),'W1 비는곳':(268,-17,270.5,-14.3),'E1 늘어남':(329.5,-9,332,-8),'E1 문앞':(327.3,-13.6,329.5,-8.2),'E1 비는곳':(329.5,-17,332,-14.3),'A 늘어남':(275.2,-53.2,279.2,-51.6),'A 문앞':(276.3,-51.6,278.1,-49.4),'B 늘어남':(320.8,-53.2,324.8,-51.6),'B 문앞':(321.9,-51.6,323.7,-49.4)}
A=os.environ.get('A26',HERE+'../../../a26/')
def raw(f):
    s=open(A+f'packs/{f}.js').read();i=s.index(f'["{f}"]=')+7;return json.JSONDecoder().raw_decode(s[i:])[0]
def P(p): return unary_union([Polygon(q[0]).buffer(0) for q in p])
def band(q): x,z,u,v,L,W=q[:6]; hx=abs(u)*L/2+abs(v)*W/2;hz=abs(v)*L/2+abs(u)*W/2; return box(x-hx,z-hz,x+hx,z+hz)
def xw(x): hx=abs(x['ux'])*x['L']/2+abs(x['uz'])*x['W']/2;hz=abs(x['uz'])*x['L']/2+abs(x['ux'])*x['W']/2; return box(x['x']-hx,x['z']-hz,x['x']+hx,x['z']+hz)
def st(s): fx=abs(s['f'][0])>.5; a,b=(s['depth'],s['wid']) if fx else (s['wid'],s['depth']); return box(s['c'][0]-a/2,s['c'][1]-b/2,s['c'][0]+a/2,s['c'][1]+b/2)

import re
OUT = {}
for F in ('B2', 'B3', 'B4', 'B5'):
    a, b = [json.load(open(T_ + F + s)) for s in ('.json', 'n.json')]; S = lambda d, k: {json.dumps(q, sort_keys=True) for q in d[k]}; zone = unary_union([box(*q) for q in Z.values()])
    bad = lambda d: {q['name'] + ' ' + re.sub(r' ?@.*', '', t) for q in d['check']['bad'] if '이어짐(손님' in q['name'] for t in q['detail'].split(' / ')} | {q['name'] for q in d['check']['bad']}
    OUT[F] = {n: dict(전체=len(a[k]), 옮긴뒤달라진것=len(S(a, k) ^ S(b, k))) for n, k in (('차 칸', 'stalls'), ('보행로', 'bandQ'), ('횡단보도', 'xw'), ('진입금지 글씨', 'noEntry'), ('매단 표지', 'hangs'))}
    OUT[F]['기둥'] = dict(전체=len(raw(F)['park']['cols']), 겹침=sum(Polygon(c).intersects(zone) for c in raw(F)['park']['cols'])); OUT[F]['가장 가까운 차 칸(m)'] = min((round(st(s).distance(zone), 2), s['num']) for s in a['stalls']); OUT[F]['가장 가까운 보행로(m)'] = min(round(band(q).distance(zone), 2) for q in a['bandQ']); OUT[F]['새로 걸린 길·문 검사'] = sorted(bad(b) - bad(a))
json.dump(OUT, open(HERE + '잰값.json', 'w'), ensure_ascii=False, indent=1); print(json.dumps(OUT, ensure_ascii=False))
# ---- 그림 ----
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle
matplotlib.rcParams['font.family']='Noto Sans CJK KR'
A_=json.load(open(T_+'B3.json')); N_=json.load(open(T_+'B3n.json')); R=raw('B3')
import subprocess
COL={'ev':'#B4B4B4','stair':'#C9C9C9','vest':'#BFC4C9','wc':'#9FD3D8','hall':'#FBF0D9','staff':'#DDE1E6','store':'#D0D5DB','mech':'#B9B4AA','esc':'#C5D3DC'}
def rooms(d): return [(r['id'],r['n'],r['c'],P(r['p'])) for r in d['rooms'] if r['n']!='주차장']+[(c['id']+'.'+p['n'],p['n'],p['k'],P(p['p'])) for c in d['core'] for p in c['parts']]
def Y(z): return 18-z
def pol(ax,g,**k):
    for q in getattr(g,'geoms',[g]):
        if q.geom_type=='Polygon' and not q.is_empty: ax.add_patch(MP([(x-260,Y(z)) for x,z in q.exterior.coords],closed=True,**k))
RED=[((268,-13,270.5,-9)),(268,-17,270.5,-13),(329.5,-13,332,-9),(329.5,-17,332,-13),(275.2,-57.2,279.2,-53.2),(320.8,-57.2,324.8,-53.2)]
BLU=[(268,-10.6,270.5,-8),(268,-14.3,270.5,-10.6),(329.5,-10.6,332,-8),(329.5,-14.3,332,-10.6),(275.2,-57.2,279.2,-51.6),(320.8,-57.2,324.8,-51.6)]
def plan(ax,d,xr,yr,inch,zoom=False,after=False):
    k=inch/(xr[1]-xr[0])*72; ax.set_xlim(*xr);ax.set_ylim(*yr);ax.set_aspect('equal');ax.axis('off'); V=box(xr[0]+260,18-yr[1],xr[1]+260,18-yr[0])
    pol(ax,box(242.5,-91.9,374.8,71),fc='#E9EAEC',ec='#333',lw=2,zorder=0)
    for r in d['park']['ramps']:
        ls=LineString([(p[0],p[1]) for p in r['pts']]).buffer(r['w']/2,cap_style=2).intersection(box(242.5,-91.9,374.8,71)); pol(ax,ls,fc='#D5D1C6',ec='#888',lw=.8,zorder=1)
        c=ls.representative_point(); ax.text(c.x-260,Y(c.y),'차 램프',fontsize=.9*k,ha='center',va='center',color='#555',zorder=6,clip_on=True)
    for q in d['bandQ']: pol(ax,band(q),fc='#8CC8EA',ec='none',zorder=2)
    for x in d['xw']:
        g=xw(x);pol(ax,g,fc='white',ec='none',zorder=2.4);b=g.bounds;h=abs(x['ux'])>.5;L=(b[2]-b[0]) if h else (b[3]-b[1]);t=.25
        while t<L-.3: pol(ax,box(b[0]+t,b[1],b[0]+t+.45,b[3]) if h else box(b[0],b[1]+t,b[2],b[1]+t+.45),fc='#33536B',ec='none',zorder=2.5);t+=.9
    for s in d['stalls']:
        g=st(s);pol(ax,g,fc={'장애인':'#BFD8EA','전기':'#CFE3C4','전기차':'#CFE3C4','경차':'#E6E3B8'}.get(s['t'],'#F7F7F7'),ec='#777',lw=.6,zorder=3)
        if V.contains(Point(s['c'])): ax.text(s['c'][0]-260,Y(s['c'][1]),s['num'],fontsize=.86*k if not zoom else 1.0*k,ha='center',va='center',rotation=0 if abs(s['f'][0])>.5 else 90,zorder=4,clip_on=True)
    for c in R['park']['cols']: pol(ax,Polygon(c),fc='#111',ec='none',zorder=5)
    for i,n,c,g in rooms(d):
        c='ev' if 'EV' in n and '홀' not in n and '점검' not in n and '큰 로비' not in n else c
        pol(ax,g,fc=COL.get(c,'#F2E8D2' if '로비' in n or '홀' in n else '#D9D6CF'),ec='#111',lw=1.1 if not zoom else 2,zorder=6)
    for i,n,c,g in rooms(d):
        g=g.intersection(V)
        if g.area<(2.5 if not zoom else 1): continue
        g=max(getattr(g,'geoms',[g]),key=lambda q:q.area)
        if '휴게' in n and after: g=g.intersection(box(260,-24,270.5,-17.1))
        if '설비·보조' in n and after: g=g.intersection(box(329.5,-24,340,-17.1))
        p=g.representative_point() if not g.contains(g.centroid) else g.centroid;b=g.bounds;w,h=b[2]-b[0],b[3]-b[1];t=n.split('(')[0].strip().replace('설비·배관 샤프트','배관').replace('비상용 EV','비상용\nEV');rot=90 if h>w*2 and w<4 else 0
        core=i.split('.')[0]; t=(core+' '+t if core in('W1','E1','W2','E2') and c in('ev','stair','vest') else t)
        L=max(w,h) if rot else w; S_=min(w,h)
        words=t.split(' ');best=[t]
        if not rot and len(words)>1:
            m=len(words)//2+len(words)%2;best=[' '.join(words[:m]),' '.join(words[m:])]
        f=min(1.35*k if not zoom else .62*k, .92*L*k/max(max(sum(1 if ord(ch)>0x1100 else .55 for ch in q) for q in best),1), .85*S_*k/len(best)/1.15)
        ax.text(p.x-260,Y(p.y),'\n'.join(best),fontsize=max(f,3.6),ha='center',va='center',rotation=rot,zorder=9,color='#0D2A4A',weight='bold',clip_on=True,linespacing=1.02)
    for q in d['doors']:
        if q.get('skip') or not q.get('p') or not V.contains(Point(q['p'])) or q['kind']=='open' and not zoom: continue
        x,z=q['p'];u=q.get('dir');
        if not u: continue
        ax.plot([x-260-u[0]*q['w']/2,x-260+u[0]*q['w']/2],[Y(z-u[1]*q['w']/2),Y(z+u[1]*q['w']/2)],color='#D32F2F',lw=(1.6 if not zoom else 6),zorder=10,solid_capstyle='butt')
    for q,c,l in ([(b,'#C62828','-') for b in RED]+[(b,'#1565C0','--') for b in BLU]) if not after else [(b,'#1565C0','-') for b in BLU]:
        ax.add_patch(Rectangle((q[0]-260,Y(q[3])),q[2]-q[0],q[3]-q[1],fc='none',ec=c,lw=2.4 if not zoom else 6,ls=l,zorder=12))
    if after:
        for q in ((268,-17,270.5,-14.3),(329.5,-17,332,-14.3)): pol(ax,box(*q),fc='#A5D6A7',ec='#2E7D32',lw=1,zorder=8,alpha=.8)
        if zoom:
            for x,z,t in ((269.25,-15.65,'비는 자리\n→ 옆 홀에'),): 
                if V.contains(Point(x,z)): ax.text(x-260,Y(z),t,fontsize=.42*k,ha='center',va='center',weight='bold',color='#1B5E20',zorder=14)
W=24; full=((242.0-260,375.3-260),(18-71.5,18+92.4)); h=W*(full[1][1]-full[1][0])/(full[0][1]-full[0][0]); z1=((3.6,19.6),(21.5,36)); hz=11.7*(z1[1][1]-z1[1][0])/(z1[0][1]-z1[0][0]); z2=((8.7,24.7),(63.5,78)); 
H=h+hz+8.6; fig=plt.figure(figsize=(2*W+1,H)); f=lambda v:v/H
def note(ax,x,y,t,tx,ty,c='#C62828',fs=17): ax.annotate(t,(x,y),(tx,ty),fontsize=fs,weight='bold',color=c,ha='center',va='center',zorder=50,bbox=dict(fc='#FFF9C4',ec=c,lw=1.6),arrowprops=dict(arrowstyle='-|>',lw=2.6,color=c))
for j,(d,t,c) in enumerate(((A_,'전 — 지금 (빨강 = 지금 승강로, 파랑 점선 = 1층 자리)','#C62828'),(N_,'후 — 승강기 6대를 1층 줄에 맞춤 (파랑 = 옮긴 승강로, 초록 = 비는 자리)','#1565C0'))):
    x0=.004+j*.5; ax=fig.add_axes([x0,f(hz+5.2),.492,f(h)]); plan(ax,d,*full,W,after=bool(j)); fig.text(.25+j*.5,1-f(2.35),t,ha='center',fontsize=27,weight='bold',color=c)
    if not j:
        for a in ((9.25,29,'W1 손님 승강기 2대',9.25,8.5),(70.75,29,'E1 손님 승강기 2대',70.75,8.5),(17.2,71,'A 비상용 승강기',17.2,86.5),(62.8,71,'B 비상용 승강기',62.8,86.5)): note(ax,*a[:2],*a[2:])
    else:
        for a in ((9.25,28,'문 1.70 · 2.55 m 남쪽으로\n부속실 0.5 m 늘림',9.25,7.5),(70.75,28,'E1도 똑같이(거울)',70.75,8.5),(17.2,69.6,'깊이 4.0 → 5.6 m\n승강장 22.4 → 16.0㎡',17.2,86.5),(62.8,69.6,'B도 똑같이(거울)',62.8,86.5)): note(ax,*a[:2],*a[2:],c='#1565C0')
    for i,(z,n) in enumerate(((z1,'W1 확대'),(z2,'A 확대'))):
        ax=fig.add_axes([x0+.002+i*.247,f(3.6),.243,f(hz)]); plan(ax,d,*z,11.7,zoom=True,after=bool(j)); ax.add_patch(Rectangle((z[0][0],z[1][0]),z[0][1]-z[0][0],z[1][1]-z[1][0],fc='none',ec='#555',lw=3,zorder=60)); ax.text(z[0][0]+.3,z[1][1]-.5,n+(' 후' if j else ' 전'),fontsize=22,weight='bold',zorder=61,bbox=dict(fc='white',ec='#555'),va='top')
fig.text(.5,1-f(1.1),'지하 3층 — 승강기 자리를 1층에 맞추면 무엇이 바뀌나? (안, 정하지 않음)',ha='center',fontsize=38,weight='bold')
fig.text(.5,f(1.35),f"걸리는 차 칸 0 / {len(A_['stalls'])} · 하늘색 보행로 0 / {len(A_['bandQ'])}줄 · 횡단보도 0 / {len(A_['xw'])}개 · 기둥 0 / {len(R['park']['cols'])}개   →   주차장 바닥은 하나도 안 바뀜",ha='center',fontsize=29,weight='bold',color='#1B5E20')
fig.text(.5,f(.5),'빨강 짧은 줄 = 문 · 하늘색 = 보행로 · 줄무늬 = 횡단보도 · 검정 네모 = 기둥 · 칸 글자 = 차 칸 번호 · 위 = 북쪽',ha='center',fontsize=20)
import os; O=HERE; os.makedirs(O,exist_ok=True); os.makedirs('/home/claude/review/승강기맞춤',exist_ok=True)
fig.savefig(O+'지하3층_승강기맞춤_전후.png',dpi=66); import shutil; shutil.copy(O+'지하3층_승강기맞춤_전후.png','/home/claude/review/승강기맞춤/')
print(fig.get_size_inches()*66)
