# 7차 지하 도안 — 자료 좌표 x 동, y 북 (m). 시뮬 X = x+260, Z = 18-y
import json, math
from shapely.geometry import box, Point
from shapely.ops import unary_union
R=lambda x0,y0,x1,y1: box(min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1))
SD,SW,AW,COL=5.3,2.7,9.0,0.6
# 땅
ROAD=(-28.5,-19.5); SITE=(-19.5,116.8,-55.0,111.9)
EXT=R(-17.5,-53.0,114.8,109.9)
NB=R(-17.5,97.9,90.2,109.9); SB_=R(-17.5,-53.0,90.2,-41.0); EB=R(90.8,-53.0,114.8,109.9)
EBi=R(90.8,-53.0,102.8,109.9); EBo=R(102.8,-53.0,114.8,109.9)
FIELD=R(29.3,-41.0,90.2,97.3)          # 손님 주차 구역
SERV=R(-16.9,-41.0,29.3,97.3)          # 뒷구역(코어·로비 빼고)
# 코어(위 건물 그대로, B5 자료)
CORES={'W1':R(4.1,24.0,12.4,35.0),'W2':R(4.1,43.4,12.4,59.6),'E1':R(67.6,24.0,75.9,35.0),'E2':R(67.6,43.4,75.9,59.6),
       'A':R(9.0,65.6,32.0,77.7),'B':R(48.0,65.6,71.0,77.7),'S':R(24.2,-8.4,34.6,-1.4)}
ESC={'서':R(10.5,31.0,14.5,46.0),'동':R(65.5,31.0,69.5,46.0)}
FRT={'W2 화물':R(4.1,57.0,8.0,59.6)}
# 로비
LOB={'서 큰 로비':R(12.4,24.0,29.3,59.6),'서 앞 광장':R(29.3,24.0,34.6,65.6),
     '동 큰 로비':R(63.2,24.0,69.5,59.6),'동 뒷문 통로':R(69.5,35.0,75.9,43.4),
     'B 작은 로비':R(48.0,59.6,71.0,65.6),'A 로비':R(9.0,59.6,29.3,65.6),'S 작은 로비':R(24.2,-1.4,34.6,4.6),'SE 작은 로비':R(84.9,-30.0,90.2,-20.0)}
# 차로 9 m (시계 방향: 북→동, 동→남, 남→서, 서→북)
A={'링서':R(34.6,-35.7,43.6,92.0),'링북':R(34.6,83.0,84.9,92.0),'링동':R(75.9,-35.7,84.9,92.0),'링남':R(34.6,-35.7,84.9,-26.7),
   'A1':R(54.2,-26.7,63.2,59.6),'가로1':R(43.6,12.0,75.9,21.0),'가로0':R(43.6,-14.0,75.9,-5.0),'가로2':R(43.6,50.6,63.2,59.6)}
# 램프 문(12 m) — 층마다 쓰는 문이 다름
DOORS={'북서':R(35.0,92.0,47.0,97.3),'북동':R(73.0,92.0,85.0,97.3),'남서':R(35.0,-41.0,47.0,-35.7),'남동':R(73.0,-41.0,85.0,-35.7),
       '동북':R(84.9,49.0,90.2,61.0),'동남':R(84.9,-1.0,90.2,11.0)}
SHAFT={'환기 샤프트 동북':R(84.9,92.0,90.2,97.3),'환기 샤프트 동남':R(84.9,-41.0,90.2,-35.7)}
OBST=unary_union(list(CORES.values())+list(LOB.values())+list(ESC.values())+list(SHAFT.values()))
AIS=unary_union(list(A.values()))
def row(x0,x1,y0,y1,face,doors):
    """칸 줄: face = 칸 앞(차로 쪽) 방향 'E','W','N','S'. 길이 방향으로 2.7 m씩, 3칸마다 기둥(칸 선 위, 뒤 끝)."""
    st=[];cols=[];k=0
    vert = face in 'EW'
    L0,L1=(y0,y1) if vert else (x0,x1)
    p=L0
    blk=unary_union([OBST,AIS]+[DOORS[d] for d in doors])
    while p+SW<=L1+1e-6:
        g=R(x0,p,x1,p+SW) if vert else R(p,y0,p+SW,y1)
        if g.intersection(blk).area<1e-6:
            st.append((g,face)); k+=1
            if k%3==0:
                if vert: bx = x0 if face=='E' else x1; cols.append(Point(bx,p+SW))
                else: by = y0 if face=='N' else y1; cols.append(Point(p+SW,by))
        else: k=0
        p+=SW
    return st,cols
def layout(doors):
    rows=[(29.3,34.6,-35.7,92.0,'E'),      # 서쪽 벽(뒷구역 벽) 따라
          (34.6,84.9,92.0,97.3,'S'),       # 북쪽 벽
          (84.9,90.2,-35.7,92.0,'W'),      # 동쪽 벽
          (34.6,84.9,-41.0,-35.7,'N'),     # 남쪽 벽
          (43.6,48.9,-26.7,83.0,'W'),(48.9,54.2,-26.7,59.6,'E'),   # 안쪽 일자 줄 1(칸·칸)
          (63.2,68.5,-26.7,24.0,'W'),(70.6,75.9,-26.7,24.0,'E'),   # 동 로비 남쪽 줄(가운데 보행 띠 68.5~70.6)
          (70.6,75.9,59.6,83.0,'E'),
          (43.6,75.9,77.7,83.0,'N'),       # B 코어 뒤 줄(링북 보고)
          (43.6,75.9,-17.7,-12.4,'S') if False else (0,0,0,0,'S')]
    ST=[];CO=[]
    for x0,x1,y0,y1,f in rows:
        if x1<=x0: continue
        s,c=row(x0,x1,y0,y1,f,doors); ST+=s; CO+=c
    # 겹침 제거(먼저 넣은 줄 우선)
    out=[];occ=None
    for g,f in ST:
        if occ is None or g.intersection(occ).area<1e-6:
            out.append((g,f)); occ=g if occ is None else occ.union(g)
    return out,CO
FLOORDOORS={'B2':['북서','북동','동북','동남','남동','남서'],'B3':['북서','북동','남동','남서'],'B4':['북서','북동','남동','남서'],'B5':['북동','남동']}
res={}
for fl,dr in FLOORDOORS.items():
    st,co=layout(dr); res[fl]=(st,co)
area_field=FIELD.area; area_ext=EXT.area
cnt={fl:len(v[0]) for fl,v in res.items()}
# 칸 → 차로 닿음 검사(앞면 0.3 m 안에 차로)
def front(g,f):
    x0,y0,x1,y1=g.bounds
    return {'E':R(x1,y0,x1+0.3,y1),'W':R(x0-0.3,y0,x0,y1),'N':R(x0,y1,x1,y1+0.3),'S':R(x0,y0-0.3,x1,y0)}[f]
bad={fl:[tuple(round(c,1) for c in g.bounds) for g,f in v[0] if front(g,f).intersection(AIS).area<0.05] for fl,v in res.items()}
# 막다른 길: 차로마다 닿는 다른 차로 수
touch={k:[j for j in A if j!=k and A[k].buffer(0.01).intersects(A[j])] for k in A}
print(json.dumps({'cnt':cnt,'total':sum(cnt.values()),'bad_front':bad,'field_m2':round(area_field),'ext_m2':round(area_ext),
  'per_car_field':{k:round(area_field/v,1) for k,v in cnt.items()},'per_car_floor':{k:round(area_ext/v,1) for k,v in cnt.items()},'touch':touch},ensure_ascii=False,indent=0))
STAIRS={'W1':Point(6,31),'W2':Point(6,53),'E1':Point(74,31),'E2':Point(74,53),'A':Point(21,69),'B':Point(59,69),'S':Point(31,-6),'SE':Point(87.5,-25)}
LOBE={'서':Point(34.6,42),'A':Point(29.3,62.6),'동':Point(63.2,42),'동뒷문':Point(75.9,39),'B':Point(52.5,59.6),'S':Point(34.6,1.6),'SE':Point(84.9,-25)}
st=res['B2'][0]
print('max stair',round(max(min(g.centroid.distance(p) for p in STAIRS.values()) for g,f in st),1),
      'max lobby',round(max(min(g.centroid.distance(p) for p in LOBE.values()) for g,f in st),1))
