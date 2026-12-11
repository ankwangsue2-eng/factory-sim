# 9차: B2 = 8차 B5 틀(서쪽 큰 설비) + 발렛 존, 칸은 모두 발렛 전용 / B3~B5 = 8차 B2~B4 넓은 틀
import sys, json, math
sys.path.insert(0,'/tmp/r8')
import plan8 as P8
from shapely.geometry import Point
from shapely.ops import unary_union
R=P8.R
_f=P8.floor
DROP=R(43.6,11.5,75.9,22.0)      # 맡기는 줄 3줄(3.5 m) — 링동에서 서쪽으로, 끝은 링서
PICK=R(43.6,50.6,63.2,59.6)      # 찾는 줄 2줄 + 연석 — 서쪽 링서로 나감
LOUNGE=R(43.6,22.0,63.2,50.6)    # 발렛 라운지(접수대·키 보관·기다리는 곳) — 동 큰 로비와 붙음
def floor9(fl):
    if fl=='B2':
        F=_f('B5')
        F['A']={k:v for k,v in F['A'].items() if k not in ('가로1','가로2')}
        F['A']['A1']=R(54.2,-26.7,63.2,11.5)       # 남쪽만(라운지로 막힘) — 맡기는 줄과 이어짐
        F['A']['맡기는 줄']=DROP; F['A']['찾는 줄']=PICK; F['A']['찾는 줄 나감']=R(63.2,59.6,75.9,65.6)
        F['lob']=dict(F['lob']); F['lob'].pop('B 로비',None)
        F['lob']['발렛 라운지']=LOUNGE; F['lob']['B 로비']=R(48.0,59.6,63.2,65.6)
        F['doors']={'북서':R(35.0,92.0,47.0,97.3),'북동':R(73.0,92.0,85.0,97.3),'남서':R(35.0,-41.0,47.0,-35.7),'남동':R(73.0,-41.0,85.0,-35.7),
                    '동북':R(84.9,49.0,90.2,61.0),'동남':R(84.9,-1.0,90.2,9.0)}
        F['rows']=[(29.3,34.6,-35.7,92.0,'E'),(34.6,84.9,92.0,97.3,'S'),(84.9,90.2,-35.7,92.0,'W'),(34.6,84.9,-41.0,-35.7,'N'),
                   (43.6,48.9,-26.7,11.5,'W'),(48.9,54.2,-26.7,11.5,'E'),(63.2,68.5,-26.7,11.5,'W'),(70.6,75.9,-26.7,11.5,'E'),
                   (70.6,75.9,65.6,83.0,'E'),(43.6,75.9,77.7,83.0,'N'),(43.6,48.0,65.6,77.7,'W')]
        return F
    F=_f('B3' if fl=='B5x' else fl)
    if fl=='B5x': F['rooms']=[('집수정·배수 펌프실',R(4.1,-26.7,9.3,-12.0))]+F['rooms'][1:]
    return F
P8.floor=floor9
P8.DOORS_USED.update({'B2':['북서','북동','동북','동남','남동','남서'],'B3':['북서','북동','남동','남서'],'B4':['북서','북동','남동','남서'],'B5x':['북동','남동']})
RES={'B2':P8.stalls('B2'),'B3':P8.stalls('B3'),'B4':P8.stalls('B4'),'B5':P8.stalls('B5x')}
if __name__=='__main__':
    c={k:len(v[1]) for k,v in RES.items()}
    c['손님 직접(B3~B5)']=c['B3']+c['B4']+c['B5']; c['전체']=c['손님 직접(B3~B5)']+c['B2']
    F=RES['B2'][0]; A=F['A']
    c['막다른길B2']=[k for k in A if sum(1 for j in A if j!=k and A[k].buffer(.01).intersects(A[j]))<2]
    c['per']={k:round(RES[k][0]['field'].area/len(RES[k][1]),1) for k in RES}
    print(json.dumps(c,ensure_ascii=False))
