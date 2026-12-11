# 8차 지하 도안 — 자료 좌표 x 동, y 북. B2~B4 같은 틀(큰 방 없음), B5 = 설비 층(7차 틀)
import json, math
from shapely.geometry import box, Point
from shapely.ops import unary_union
R=lambda x0,y0,x1,y1: box(min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1))
SD,SW=5.3,2.7
EXT=R(-17.5,-53.0,114.8,109.9)
NB=R(-17.5,97.9,90.2,109.9); SB_=R(-17.5,-53.0,90.2,-41.0); EBi=R(90.8,-53.0,102.8,109.9); EBo=R(102.8,-53.0,114.8,109.9)
CORES={'W1':R(4.1,24.0,12.4,35.0),'W2':R(4.1,43.4,12.4,59.6),'E1':R(67.6,24.0,75.9,35.0),'E2':R(67.6,43.4,75.9,59.6),
       'A':R(9.0,65.6,32.0,77.7),'B':R(48.0,65.6,71.0,77.7),'S':R(24.2,-8.4,34.6,-1.4)}
ESC={'서':R(10.5,31.0,14.5,46.0),'동':R(65.5,31.0,69.5,46.0)}
NEWFRT=[R(4.4,66.0,8.8,70.4),R(4.4,71.0,8.8,75.4)]      # 새 화물 EV 2대(B5~1층 하역장)
def floor(fl):
    F={}
    if fl=='B5':
        F['field']=R(29.3,-41.0,90.2,97.3); F['serv']=R(-16.9,-41.0,29.3,97.3)
        F['A']={'링서':R(34.6,-35.7,43.6,92.0),'링북':R(34.6,83.0,84.9,92.0),'링동':R(75.9,-35.7,84.9,92.0),'링남':R(34.6,-35.7,84.9,-26.7),
                'A1':R(54.2,-26.7,63.2,59.6),'가로1':R(43.6,12.0,75.9,21.0),'가로0':R(43.6,-14.0,75.9,-5.0),'가로2':R(43.6,50.6,63.2,59.6)}
        F['lob']={'서 큰 로비':R(12.4,24.0,29.3,59.6),'서 앞 광장':R(29.3,24.0,34.6,65.6),'A 로비':R(9.0,59.6,29.3,65.6),'동 큰 로비':R(63.2,24.0,65.5,59.6),
                  '동 대기실':R(69.5,35.0,75.9,43.4),'B 로비':R(48.0,59.6,71.0,65.6),'S 로비':R(24.2,-1.4,34.6,4.6),'SE 로비':R(84.9,-30.0,90.2,-20.0)}
        F['rows']=[(29.3,34.6,-35.7,92.0,'E'),(34.6,84.9,92.0,97.3,'S'),(84.9,90.2,-35.7,92.0,'W'),(34.6,84.9,-41.0,-35.7,'N'),
                   (43.6,48.9,-26.7,83.0,'W'),(48.9,54.2,-26.7,59.6,'E'),(63.2,68.5,-26.7,24.0,'W'),(70.6,75.9,-26.7,24.0,'E'),
                   (70.6,75.9,59.6,83.0,'E'),(43.6,75.9,77.7,83.0,'N')]
        F['doors']={'북동':R(73.0,92.0,85.0,97.3),'남동':R(73.0,-41.0,85.0,-35.7)}
        F['rooms']=[]; F['corr']=[]
    else:
        F['field']=R(-16.9,-41.0,90.2,97.3); F['serv']=None
        F['A']={'링서':R(-11.6,-35.7,-2.6,92.0),'링북':R(-11.6,83.0,84.9,92.0),'링동':R(75.9,-35.7,84.9,92.0),'링남':R(-11.6,-35.7,84.9,-26.7),
                'a1':R(14.6,-26.7,24.0,65.6),'a2':R(34.6,-26.7,43.6,83.0),'a3':R(54.2,-26.7,63.2,65.6),
                '가로S':R(-2.6,8.0,75.9,17.0),'가로N':R(14.6,56.6,63.2,65.6)}
        F['lob']={'서 큰 로비':R(12.4,22.0,14.6,62.0),'서 대기실':R(4.1,35.0,10.5,43.4),'서 남문':R(4.1,22.0,14.6,24.0),'서 북문':R(4.1,59.6,14.6,62.0),
                  '동 큰 로비':R(63.2,22.0,65.5,62.0),'동 대기실':R(69.5,35.0,75.9,43.4),'동 남문':R(63.2,22.0,75.9,24.0),'동 북문':R(63.2,59.6,75.9,62.0),
                  'S 로비':R(24.0,-1.4,34.6,4.6),'SE 로비':R(84.9,-30.0,90.2,-20.0),'SW 로비':R(-16.9,-30.0,-11.6,-20.0)}
        F['rows']=[(-16.9,-11.6,-35.7,92.0,'E'),(-11.6,84.9,92.0,97.3,'S'),(84.9,90.2,-35.7,92.0,'W'),(-11.6,84.9,-41.0,-35.7,'N'),
                   (-2.6,2.7,-26.7,83.0,'W'),            # 서 링 안쪽 줄(뒤 = 얇은 뒷통로)
                   (9.3,14.6,-26.7,22.0,'E'),(9.3,14.6,62.0,65.6,'E'),   # 코어 줄(섬 밖)
                   (24.0,29.3,-26.7,83.0,'W'),(29.3,34.6,-26.7,83.0,'E'),
                   (43.6,48.9,-26.7,83.0,'W'),(48.9,54.2,-26.7,65.6,'E'),
                   (63.2,68.5,-26.7,22.0,'W'),(70.6,75.9,-26.7,22.0,'E'),(70.6,75.9,62.0,83.0,'E'),
                   (9.0,34.6,77.7,83.0,'N'),(43.6,75.9,77.7,83.0,'N')]
        F['doors']={'북서':R(-11.6,92.0,0.4,97.3),'북동':R(73.0,92.0,85.0,97.3),'남서':R(-11.6,-41.0,0.4,-35.7),'남동':R(73.0,-41.0,85.0,-35.7),
                    '동북':R(84.9,49.0,90.2,61.0),'동남':R(84.9,-1.0,90.2,11.0)}
        F['corr']=[R(2.7,-26.7,4.1,83.0)]               # 얇은 뒷통로 1.4 m(코어 뒷문·화물 EV·작은 방)
        F['rooms']=[('분전반·통신 단자실',R(4.1,-26.7,9.3,-12.0)),('스프링클러\n밸브실',R(4.1,-12.0,9.3,-2.0)),('청소 도구실',R(4.1,-2.0,9.3,8.0)),
                    ('팬룸(급기)',R(4.1,17.0,9.3,22.0)),('화물EV 홀',R(4.1,62.0,9.3,65.6)),('분전반실',R(4.1,75.4,9.0,83.0))]
    F['shaft']={'샤프트 동북':R(84.9,92.0,90.2,97.3),'샤프트 동남':R(84.9,-41.0,90.2,-35.7)}
    return F
DOORS_USED={'B2':['북서','북동','동북','동남','남동','남서'],'B3':['북서','북동','남동','남서'],'B4':['북서','북동','남동','남서'],'B5':['북동','남동']}
def stalls(fl):
    F=floor(fl); AIS=unary_union(list(F['A'].values()))
    obst=list(CORES.values())+list(ESC.values())+list(F['lob'].values())+list(F['shaft'].values())+[g for _,g in F['rooms']]+F['corr']+NEWFRT
    if F['serv'] is not None: obst.append(F['serv'])
    OB=unary_union(obst)
    blk=unary_union([OB,AIS]+[F['doors'][d] for d in DOORS_USED[fl] if d in F['doors']])
    out=[];cols=[];occ=None
    for x0,x1,y0,y1,face in F['rows']:
        vert=face in 'EW'; L0,L1=(y0,y1) if vert else (x0,x1); p=L0; k=0
        while p+SW<=L1+1e-6:
            g=R(x0,p,x1,p+SW) if vert else R(p,y0,p+SW,y1)
            ok=g.intersection(blk).area<1e-6 and (occ is None or g.intersection(occ).area<1e-6)
            if ok:
                fr={'E':R(x1,p,x1+.3,p+SW),'W':R(x0-.3,p,x0,p+SW),'N':R(p,y1,p+SW,y1+.3),'S':R(p,y0-.3,p+SW,y0)}[face]
                ok=fr.intersection(AIS).area>0.05
            if ok:
                out.append((g,face)); occ=g if occ is None else occ.union(g); k+=1
                if k%3==0: cols.append(Point(x0 if face=='E' else x1,p+SW) if vert else Point(p+SW,y0 if face=='N' else y1))
            else: k=0
            p+=SW
    return F,out,cols
RES={fl:stalls(fl) for fl in ['B2','B3','B4','B5']}
if __name__=='__main__':
    cnt={fl:len(v[1]) for fl,v in RES.items()}
    info={'cnt':cnt,'total':sum(cnt.values())}
    for fl,(F,st,co) in RES.items():
        A=F['A']; info.setdefault('field_per',{})[fl]=round(F['field'].area/len(st),1); info.setdefault('floor_per',{})[fl]=round(EXT.area/len(st),1)
        info.setdefault('deadend',{})[fl]=[k for k in A if sum(1 for j in A if j!=k and A[k].buffer(.01).intersects(A[j]))<2]
    STAIRS=[Point(-14.2,-25),Point(6,31),Point(6,53),Point(74,31),Point(74,53),Point(21,69),Point(59,69),Point(31,-6),Point(87.5,-25)]
    LOBE=[Point(-11.6,-25),Point(14.6,42),Point(63.2,42),Point(75.9,39),Point(27.6,65.6),Point(52.4,65.6),Point(24,1.6),Point(34.6,1.6),Point(84.9,-25),Point(9.4,23),Point(9.4,60.8)]
    for fl in ['B2','B5']:
        st=RES[fl][1]
        far=max(st,key=lambda gf:min(gf[0].centroid.distance(p) for p in STAIRS)); info.setdefault('far',{})[fl]=[round(c,1) for c in far[0].centroid.coords[0]]
        info.setdefault('max_stair',{})[fl]=round(max(min(g.centroid.distance(p) for p in STAIRS) for g,f in st),1)
        info.setdefault('max_lobby',{})[fl]=round(max(min(g.centroid.distance(p) for p in LOBE) for g,f in st),1)
    print(json.dumps(info,ensure_ascii=False))
