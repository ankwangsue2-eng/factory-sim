#!/usr/bin/env python3
"""구석 꺾인 칸에 숨어 있던 계산대 여섯 곳을 입구 맞은편으로 (광수 12/26 10:14 "카운터는 입구에서 잘 보이는 데", 입구~계산대 1.5 m)
  python3 tools/shops26_tills.py      packs/shops26.js 자료 줄에 아래 자리를 덮어씀(몇 번 돌려도 같음). shops26_make.py 를 돌린 뒤에는 꼭 다시 돌릴 것
자리 = 도면 x, y, 각(도). it = 붙박이 하나(옛 몸통 그대로 옮김), fx = 휜 매대 하나(그 위 상품까지 통째로). 겹침·틈은 여기서 재고, 보이는지는 tools/till_sight_check.py"""
import json,math,re,os,sys
from shapely.geometry import Polygon
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P=R+'/lab/gpt/a26/packs/shops26.js'
def group(yc,x,c,chair,sw,sh,w=2.4,dy=.6):
    """계산대 + 직원 의자 + 낮은 문 둘 + 뒤 수납 둘. x>40 이면 동쪽 방"""
    e=1 if x>40 else -1;X=40+e*34.23;a=-90*e;o={c:(X,yc,a)}
    if chair:o[chair]=(X+e*.62,yc,a)
    for k,s in zip(sw,(1,-1)):o[k]=(X+e*.90,yc+s*(w/2+.05),0)
    for k,s in zip(sh,(1,-1)):o[k]=(X+e*1.36,yc+s*dy,a)
    return o
T={
 '2F':dict(it={**group(38.03,70,'41','42',('43','44'),('45','46')),'0':(74.744,44.93,-90),'242':(75.494,40.7,-90),'243':(75.498,42.45,-90),'155':(75.704,43.39,-90),'451':(68.359,41.5,90),'157':(74.744,43.94,0),
               **group(37.2,10,'66','67',('68','69'),('70','71')),'274':(4.475,42.6,90),'273':(4.475,43.8,90),'141':(5.9,35.1,180),'142':(7.1,35.275,180)},
           fx={'368':(71.1,39.6,180),'402':(6.12,43.6,270),'403':(7.1,39.95,180)}),
 '3F':dict(it={**group(37.6,70,'49','50',('51','52'),('53','54'),2,.5),'3':(74.744,44.93,-90),'4':(74.744,43.1,-90),'220':(75.44,40.2,-90),'175':(74.744,42.2,0),'176':(74.744,45.93,0), # 피팅 가림판 두 장은 피팅룸을 따라감
               
               **group(37.6,10,'75','76',('77','78'),('79','80'),2,.5),'250':(4.475,42.6,90),'251':(4.475,43.81,90),'255':(5.6,45.775,0)},
           fx={'407':(72.3,40.0,None),'422':(9.2,39.4,180),'423':(9.5,34.6,0)}),
 '6F':dict(it={**group(37.8,70,'25',None,('639','9603'),()),'82':(75.535,44.1,-90),'83':(75.535,42.85,-90),'84':(74.5,45.775,0),
               **group(37.8,10,'31',None,('642','9610'),()),'123':(4.475,42.77,90),'124':(4.475,44.08,90)},
           fx={'159':(69.3,39.3,None),'160':(72.1,39.5,None),'162':(73.7,41.7,None),'205':(8.5,39.5,None),'204':(6.3,41.7,None)})}
s=open(P).read();m=re.search(r'(?m)^const DATA=(.*?);?(//@자료.*)?$',s);D,_=json.JSONDecoder().raw_decode(m[1]);D2=math.pi/180;M=json.load(open(R+'/tools/shops26_items.json'));bad=0
def turn(p,o,n):
    t=n[2]-o[2];c,z=math.cos(t),math.sin(t);X,Y=p[0]-o[0],p[1]-o[1];return round(n[0]+X*c-Y*z,3),round(n[1]+X*z+Y*c,3),round(p[2]+t,4)
for F,q in T.items():
    d=D[F]
    for k,(x,y,a) in q['it'].items():
        assert (k in M[F]['items'] or k in('157','175','176')) and len(d['it'].get(k,[]))<7,(F,k,'휜 매대는 fx 로');d['it'][k]=[x,y,round(a*D2,4)]
    # 상품 묶음이 지금 어느 매대 위에 있나(같은 집기의 상품이 옆 매대에 놓인 것도 있음)
    on={}
    for i,r in d['it'].items():
        if len(r)<7:continue
        for v in d['gr'].get(i,{}).values():
            def out(g):
                f=d['fx'][g];c,t=math.cos(f['a']),math.sin(f['a']);X,Y=v[0]-f['x'],v[1]-f['y'];return max(abs(c*X+t*Y)-f['w']/2,abs(c*Y-t*X)-f['d']/2)
            g=r[6] if out(r[6])<.12 else min(range(len(d['fx'])),key=out);on.setdefault(g,[]).append(v)
    for k,(x,y,a) in q['fx'].items():
        g=d['it'][k][6];f=d['fx'][g];o=(f['x'],f['y'],f['a']);n=(x,y,f['a'] if a is None else a*D2)
        for i,r in d['it'].items():
            if len(r)>6 and r[6]==g:
                r[:3]=turn(r,o,n)
        for v in on.get(g,[]):v[:3]=turn(v,o,n)
        f['x'],f['y'],f['a']=n[0],n[1],round(n[2],4)
    # 겹침: 같은 매장의 모든 붙박이·매대
    rooms={M[F]['items'][k]['room'] for k in q['it'] if k in M[F]['items']}
    for room in sorted(rooms):
        S=[];seen=set()
        for k,v in M[F]['items'].items():
            if v.get('room')!=room or v.get('x') is None or v['kind'] in('exitsign','gate') :continue
            r=d['it'].get(k)
            if r and len(r)>6:
                if r[6] in seen:continue
                seen.add(r[6]);f=d['fx'][r[6]];z=(f['x'],f['y'],f['a'],f['w'],f['d'])
            else:z=(*(r[:3] if r else (v['x'],v['y'],v.get('a',0))),v['w'],v['d'])
            c,t=math.cos(z[2]),math.sin(z[2]);S.append((k,v['label'][:14],Polygon([(z[0]+c*u-t*w,z[1]+t*u+c*w) for u,w in((-z[3]/2,-z[4]/2),(z[3]/2,-z[4]/2),(z[3]/2,z[4]/2),(-z[3]/2,z[4]/2))])))
        for i,a in enumerate(S):
            for b in S[i+1:]:
                A=a[2].intersection(b[2]).area
                if A>.004 and (a[0] in q['it'] or b[0] in q['it'] or a[0] in q['fx'] or b[0] in q['fx']):bad+=1;print('X 겹침',F,room,a[:2],b[:2],round(A,3))
line='const DATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+(';' if m[0].split('//@')[0].rstrip().endswith(';') else '')+(m[2] or '')
if bad and '--그래도' not in sys.argv:sys.exit(1)
open(P,'w').write(s[:m.start()]+line+s[m.end():]);print('옮김',{F:(len(q['it']),len(q['fx'])) for F,q in T.items()})
