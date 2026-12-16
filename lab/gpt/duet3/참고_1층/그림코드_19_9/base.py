# 19.8 1층 도면 — 기하 자료 (26차 v5 + 27차 A + 광수 12/16)
exec(open('/home/claude/review/회의/26차_북쪽띠_영화관/그림/plan_v5.py').read())
import math, json
from shapely.geometry import box, Point, LineString, Polygon
from shapely.ops import unary_union, nearest_points
from shapely import affinity
R=make4(); r,Cc=cinema_v5(); ACC=access(R)
S=R['S']; G=R['G']; c=R['core']
def arcz(x): return 4+10*math.sqrt(max(0,1-((x-300)/20)**2))
SP={}
def add(n,g,name,kind): SP[n]=dict(g=g,name=name,kind=kind)
add('B1',FH,'정문 홀','hall'); add('B2',R['Y'],'손님 복도','cor')
for n,k,t in (('B3','VALDREN','lux'),('B4','ORLAVIN','lux'),('B5','paleyne','cos'),('B6','HALVIQUE','lux'),('B7','ONYVÈRE','cos'),('B8','FERNOLÉ','cos'),('B9','QUIVELLE','cos'),('B10','TALVÉO','cos')): add(n,S[k],k,t)
cu=R['CU']['고객센터·유모차·수유실']; add('B11',cu,'고객센터','svc'); add('B12',M(cu),'정문 팝업','pop')
add('B13',R['hall'],'람보르기니 쇼룸','car'); add('B14',R['N_hall'],'쇼룸 라운지','lounge')
add('B15',R['N_pop'][0],'팝업존 서','pop'); add('B16',R['N_pop'][1],'팝업존 동','pop')
add('B17',R['X']['손님 EV 홀(서)'],'EV 홀 서','evh'); add('B18',R['X']['손님 EV 홀(동)'],'EV 홀 동','evh')
add('B19',unary_union([c['A:여자 화장실'],c['A:남자·장애인 화장실']]),'화장실 A','wc'); add('B20',unary_union([c['B:여자 화장실'],c['B:남자·장애인 화장실']]),'화장실 B','wc')
add('B21',c['S:장애인 WC(서)'],'장애인 WC','wc'); add('B22',c['S:장애인 WC(동)'],'장애인 WC','wc')
add('B23',G['방재센터·보안·청소창고'],'방재센터','back'); add('B24',G['전시 준비·반입 창고'],'전시 준비 창고','back')
ESC={'ESC-W':box(275,-28,279,-13),'ESC-E':box(321,-28,325,-13)}
lob=r['영화관 로비'][0]; cor=r['영화관 통로(검표 뒤)'][0]
mid=box(282.5,-20.5,306,-18.4); wcf=box(310.35,-30.5,320,-20); cafe=box(310.35,-12.5,315,5.0)
add('C1',lob.difference(cafe),'영화관 로비','clob'); add('C2',cor.difference(unary_union([mid,wcf])),'입장 통로','cpath')
add('C3',mid,'가운데 출구 길','cpath'); add('C4',cafe,'카페·화장실 길','cpath'); add('C5',wcf,'화장실 앞 홀','cpath')
add('C6',r['1관'][0],'1관','chall'); add('C7',r['2관'][0],'2관','chall')
add('C8',box(315,-12.5,320,-5),'매점·굿즈','cshop'); add('C9',box(315,-5,320,0),'WC2 남','cwc')
add('C10',unary_union([box(315,0,320,5),box(315,5,317,6.3),Cc.intersection(box(317,5,320,12))]).difference(r['EV-C2'][0]),'WC2 여','cwc')
add('C11',r['여자 화장실'][0],'여자 화장실','cwc'); add('C12',r['남자 화장실'][0],'남자 화장실','cwc'); add('C13',r['장애인 WC'][0],'장애인 WC','cwc')
add('C14',r['직원실'][0],'직원실','cback'); add('C15',box(310.35,-16,320,-12.5),'창고','cback'); add('C16',r['영화관 창고'][0],'영화관 창고','cback')
add('C17',r['골목(피난)'][0],'피난 골목','alley')
CORES={k:q for k,q in c.items() if '화장실' not in k and '장애인 WC' not in k}
for k in ('화물 EV(영화관)','코어 EV','계단(2층)','환기 샤프트','EV-C1','EV-C2'): CORES['영화관:'+k]=r[k][0]
ESC['ESC-C(↓B1)']=box(288.6,7.67,302.2,10.53)
# 차 6대
CARS=[('Revuelto','Verde Mantis','#78b729',300,-53.6,0,4.95,2.08,'회전 받침대'),
      ('Urus','Giallo Auge (후보)','#f5c400',293.1,-56.7,0,5.11,2.02,'빛 받침대'),
      ('Aventador SVJ','Nero Nemesis 무광 (후보)','#1c1c1e',307.0,-56.9,180,4.94,2.10,'빛 받침대'),
      ('Huracán EVO','Arancio Xanto (후보)','#f26b1d',293.5,-51.0,25,4.52,1.93,'빛 받침대'),
      ('Centenario','Grigio Titans (후보)','#8c8f93',306.5,-51.0,155,4.92,2.06,'빛 받침대')]
