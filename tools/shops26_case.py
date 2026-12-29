#!/usr/bin/env python3
"""유리 덮개 규칙 (광수 12/29 21:54 "보석상이나 주얼리 이런 건 해야겠지. 근데 그게 아닌 거는 … 옷 파는데 옷을 유리에 넣을 수는 없잖아")
  python3 tools/shops26_case.py [--보기]     packs/shops26.js 자료 줄을 아래 규칙으로(몇 번 돌려도 같음). --보기 = 세기만, 어긋난 것이 있으면 끝값 1
  shops26_vmd.py(끝에서 이것을 스스로 부름) → shops26_rest.py → shops26_clear.py → 이것
① 보석·시계 매장(JEWEL)은 진열대 전부 유리: 평대(fan)·쇼윈도 낮은 단(win)·이단평대(disc2)를 지금 있는 유리 진열장과 같은 모양으로. 목 모형·탁상시계가 선 창가 단은 키 큰 장(TALL)
② 그 밖의 곡선 매대는 유리 없음: 유리 진열장(case2)은 같은 자리·크기의 평대로
③ 유리장 안 상품은 유리에서 4 mm 넘게 안쪽으로(더미째 옮김), 뚜껑에 닿으면 바닥판을 낮춤
벽장의 유리문은 층 자료의 이름 '벽장(유리)' 이 정함(2층 두 보석 매장만). 1층 팝업존 동·8층 칼은 floor-1F.js·floor-8F.js"""
import json,math,os,re,sys
from shapely.geometry import Polygon
JEWEL={'2F':('주얼리 1','주얼리 2')};H,DECK,TALL,FAN=.95,.651,1.07,.75
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P=R+'/lab/gpt/a26/packs/shops26.js'
src=open(R+'/tools/shops26_clear.py').read();G={'math':math,'r3':lambda v:round(v,3),'TAU':2*math.pi}
exec(src[src.index('def frame('):src.index('def on(')],G);exec(src[src.index('def back('):src.index('def lots(')],G);frame,back=G['frame'],G['back']
def boxes(F,d,LOTS):
    """상품 묶음: 집기 번호 → 그 매대 위 묶음들"""
    s26={str(n[0]):str(n[1]) for n in d.get('nw',[])};o={}
    for i,g in d['gr'].items():
        r=d['it'].get(i)
        if not r or len(r)<7:continue
        L={str(q[0]):q[1:] for q in LOTS.get(F,{}).get(s26.get(i,i),[])}
        for n,v in g.items():
            if n not in L:continue
            b=L[n];c,t=math.cos(v[2]),math.sin(v[2])
            o.setdefault(r[6],[]).append(dict(i=i,n=n,v=v,z=b[2]+v[3],top=b[5]+v[3],p=[(v[0]+c*u+t*w,v[1]+t*u-c*w) for u,w in((b[0]-v[4],b[1]-v[5]),(b[3]-v[4],b[1]-v[5]),(b[3]-v[4],b[4]-v[5]),(b[0]-v[4],b[4]-v[5]))]))
    return o
def fit(f,S,deck):
    """유리 안쪽으로: 가로는 모두 같은 몫으로 모으고, 앞뒤는 넘는 더미만 밈. 돌려주는 값 = 옮긴 묶음 수"""
    U,V=f['w']/2-.02,f['d']/2-.028;n=0
    for q in S:q['q']=[back(f,p) for p in q['p']];q['g']=Polygon(q['p'])
    base=[q for q in S if q['z']<deck+.012]
    for q in S:q['on']=q if q['z']<deck+.012 else max(base,key=lambda b:b['g'].intersection(q['g']).area,default=q)
    pile={id(b):[q for q in S if q['on'] is b] for b in S};k=1
    ext={}
    for b in S:
        if not pile[id(b)]:continue
        u=[p[0] for q in pile[id(b)] for p in q['q']];v=[p[1] for q in pile[id(b)] for p in q['q']];c,h=(min(u)+max(u))/2,(max(u)-min(u))/2;ext[id(b)]=(c,h,min(v),max(v))
        if abs(c)+h>U and abs(c)>1e-6:k=min(k,max(0,(U-h)/abs(c)))
    for b in S:
        if id(b) not in ext:continue
        c,h,lo,hi=ext[id(b)];dv=min(0,V-hi) or max(0,-V-lo)
        if abs(dv)<.002 and abs(c*(1-k))<.002:continue
        x0,y0,_=frame(f,c,(lo+hi)/2);x1,y1,_=frame(f,c*k,(lo+hi)/2+dv);t=0
        if f.get('R'):t=-(c*k-c)/(f['R']-f['d'] if f['R']>0 else -f['R'])*(1 if f['R']>0 else -1)
        for q in pile[id(b)]:
            v=q['v'];X,Y=v[0]-x0,v[1]-y0;C,Z=math.cos(t),math.sin(t);v[0],v[1],v[2]=round(x1+X*C-Y*Z,3),round(y1+X*Z+Y*C,3),round((v[2]+t)%(2*math.pi),4);n+=1
    return n
def apply(D,LOTS,say=print):
    """자료 D 를 규칙대로. 돌려주는 값 = 바꾼 매대 수 + 옮긴 묶음 수"""
    total=0
    for F,d in D.items():
        S=boxes(F,d,LOTS)
        for g,f in enumerate(d['fx']):
            jewel=f['s'] in JEWEL.get(F,());k=f['k'];mine=S.get(g,[]);was=k
            if jewel and k in('fan','win'):
                lo=min((q['z'] for q in mine),default=f['h']);top=max((q['top'] for q in mine),default=0)-f['h']
                h,z=(TALL,f['h']) if k=='win' else (H,round(min(DECK,H-.03-top),3))
                if k=='win' and z+top>h-.02:h=round(z+top+.03,3)
                for q in mine:q['v'][3]=round(q['v'][3]+z-f['h'],4);q['z']+=z-f['h'];q['top']+=z-f['h']
                f.update(k='case2',h=h,L=[[0,f['w'],z]])
            elif jewel and k in('disc2','podium'):raise SystemExit('보석 매장에 둥근 열린 단: '+f['s']+' — discGlass 로 바꾸는 규칙을 더할 것')
            elif not jewel and k=='case2':
                z=f['L'][0][2]
                for q in mine:q['v'][3]=round(q['v'][3]+FAN-z,4)
                f.update(k='fan',h=FAN);f.pop('L')
            elif not jewel and k=='discGlass':raise SystemExit('보석 매장이 아닌데 둥근 유리장: '+F+' '+f['s'])
            n=fit(f,mine,f['L'][0][2]) if jewel and f['k']=='case2' and mine else 0
            for r in d['it'].values():
                if len(r)>6 and r[6]==g:r[5]=f['h']
            if f['k']!=was or n:total+=(f['k']!=was)+n;say(F,f['s'],'%s → %s'%(was,f['k']) if f['k']!=was else was,(f['x'],f['y']),'높이',f['h'],'상품 자리 옮김 %d'%n if n else '')
    return total
if __name__=='__main__':
    m_=open(R+'/tools/shops26_make.py').read();g={'__file__':R+'/tools/shops26_make.py','__name__':'읽기'};exec(m_[:m_.index('def clusters')],g)
    s=open(P).read();m=re.search(r'(?m)^const DATA=(.*?);?(//@자료.*)?$',s);D,_=json.JSONDecoder().raw_decode(m[1]);t=apply(D,g['LOTS'])
    print('유리 덮개 규칙에 어긋난 것',t,'건')
    if '--보기' in sys.argv:sys.exit(1 if t else 0)
    line='const DATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+(';' if m[0].split('//@')[0].rstrip().endswith(';') else '')+(m[2] or '');open(P,'w').write(s[:m.start()]+line+s[m.end():])
