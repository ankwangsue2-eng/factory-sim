# 봉덕동 90년대 배치도 초안 생성 (1992 항공사진 기준). 사람이 정한 길·극장 + opencv/felzenszwalb 건물 초안.
import json, os, sys, cv2, numpy as np
from skimage.segmentation import felzenszwalb
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
D = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(D, '..', 'aerial')
S = 0.24            # m/px (대봉로 폭 15 m = 2025 사진 약 62 px)
W, H = 1100, 980
def m(p): return (round(p[0]*S, 2), round((H-p[1])*S, 2))
# ---- 길 (px, 1992 사진에서 눈으로 땀) ----
ROADS = [
 dict(id='R1', name='대봉로(남북 큰길)', w=15.0, center_line=True, lanes=4,
      pts=[(638,0),(640,120),(625,240),(600,400),(585,560),(572,720),(562,860),(558,980)]),
 dict(id='R2', name='서쪽 동서 큰길', w=12.0, center_line=True, lanes=2,
      pts=[(0,222),(200,226),(400,238),(520,252),(615,255)]),
 dict(id='R3', name='동쪽 굽은 길', w=6.0, center_line=False, lanes=2,
      pts=[(632,215),(700,200),(770,207),(850,215),(900,237),(940,280),(1000,350),(1100,410)]),
 dict(id='R4', name='북동 골목(불확실)', w=4.0, center_line=False, lanes=1,
      pts=[(900,237),(935,195),(950,125),(932,0)]),
 dict(id='R6', name='시장 동쪽 골목', w=4.0, center_line=False, lanes=1,
      pts=[(770,207),(771,300),(772,480),(765,640),(750,790),(740,840),(725,980)]),
 dict(id='R7', name='동남 굽은 골목', w=4.0, center_line=False, lanes=1,
      pts=[(772,480),(830,560),(880,620),(940,720),(985,830),(1015,980)]),
 dict(id='R8', name='서남 사선 길', w=6.0, center_line=False, lanes=2,
      pts=[(0,655),(150,720),(300,790),(450,875),(560,915)]),
 dict(id='R9', name='극장 남쪽 사선 골목', w=3.0, center_line=False, lanes=1,
      pts=[(600,455),(545,475),(510,560),(480,640),(450,700),(420,770),(395,840),(388,857)]),
]
CROSS = [dict(id='C1', road='R1', box=(620,100,695,162)), dict(id='C2', road='R2', box=(478,240,532,292)),
         dict(id='C3', road='R1', box=(568,390,628,445))]
THEATRE_PX = [(296,313),(398,318),(346,590),(232,556)]
PARKING_PX = [[(672,160),(738,160),(740,292),(665,292)]]
TREES_PX = [(70,305),(30,600),(150,530),(715,630),(990,60),(955,240),(1000,500),(820,512),(260,30),(985,735)]
CARS_PX = [(232,226,'트럭'),(310,233,'승용'),(352,236,'승용'),(400,245,'승용'),(443,250,'승용'),(540,270,'승용'),
 (600,342,'승용'),(558,358,'승용'),(636,285,'승합'),(606,505,'승용'),(593,597,'승용'),(582,690,'승용'),(568,828,'버스'),
 (700,168,'승용'),(705,215,'승용'),(700,240,'승용'),(708,262,'승용'),(712,280,'승용'),(236,188,'승용'),(256,190,'승용'),
 (276,190,'승용'),(300,196,'승용'),(22,168,'승용'),(42,170,'승용'),(58,172,'승용'),(586,870,'승용')]
def roadpoly_px(r): return LineString(r['pts']).buffer(r['w']/S/2, cap_style=2)
roads_px = unary_union([roadpoly_px(r) for r in ROADS] + [Polygon(p) for p in PARKING_PX])
theatre = Polygon(THEATRE_PX)
# ---- 건물 초안 ----
img = cv2.imread(os.path.join(A,'scope_1992.jpg'), cv2.IMREAD_GRAYSCALE)
sm = cv2.bilateralFilter(img, 7, 30, 5)
seg = felzenszwalb(sm, scale=350, sigma=0.9, min_size=160)
mask = np.zeros_like(img, np.uint8)
cv2.fillPoly(mask, [np.int32(np.array(roads_px.exterior.coords))] if roads_px.geom_type=='Polygon' else
             [np.int32(np.array(g.exterior.coords)) for g in roads_px.geoms], 1)
cv2.fillPoly(mask, [np.int32(np.array(THEATRE_PX))], 2)
var = cv2.blur((img.astype(float)-cv2.blur(img.astype(float),(5,5)))**2,(5,5))
blds = []; occupied = unary_union([roads_px.buffer(1.5), theatre.buffer(1.5)])
labels = np.unique(seg)
cand = []
for L in labels:
    reg = (seg==L)
    a = reg.sum()
    if a < 140: continue
    on_road = (mask[reg]>0).mean()
    if on_road > 0.4: continue
    reg8 = reg.astype(np.uint8)
    reg8 = cv2.morphologyEx(reg8, cv2.MORPH_OPEN, np.ones((3,3),np.uint8))
    cs,hier = cv2.findContours(reg8, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    if not cs: continue
    i = max(range(len(cs)), key=lambda k: cv2.contourArea(cs[k]))
    c = cs[i]
    if cv2.contourArea(c) < 140: continue
    holes = [cs[k] for k in range(len(cs)) if hier[0][k][3]==i and cv2.contourArea(cs[k])>40]
    ap = cv2.approxPolyDP(c, 2.2, True)[:,0,:]
    if len(ap) < 3: continue
    mean = float(img[reg].mean()); tex = float(np.sqrt(var[reg].mean()))
    cand.append((cv2.contourArea(c), ap, holes, mean, tex))
cand.sort(key=lambda t: -t[0])
for area, ap, holes, mean, tex in cand:
    p = Polygon(ap).buffer(0)
    p = p.difference(occupied)
    if p.is_empty: continue
    if p.geom_type != 'Polygon': p = max(p.geoms, key=lambda g: g.area)
    p = p.buffer(-0.6).buffer(0)
    if p.is_empty or p.area < 120: continue
    if p.geom_type != 'Polygon': p = max(p.geoms, key=lambda g: g.area)
    p = p.simplify(1.2)
    rect = p.minimum_rotated_rectangle
    if p.area/rect.area < 0.45 and p.area < 600: continue   # 가는 그림자·틈 버림
    if mean < 62 and tex < 9: continue                     # 그림자 바닥
    blds.append(dict(px=p, mean=mean, tex=tex, holes=holes))
    occupied = unary_union([occupied, p.buffer(1.2)])
def roof(b):
    if b['mean'] < 95 and b['tex'] > 11: return '기와 한옥'
    if b['mean'] >= 140: return '슬래브 평지붕'
    if b['tex'] < 9: return '슬레이트'
    return '슬래브 평지붕' if b['mean'] >= 115 else '기와 한옥'
out_b = []
for i,b in enumerate(sorted(blds, key=lambda b:(b['px'].centroid.y, b['px'].centroid.x))):
    r = roof(b); am2 = b['px'].area*S*S; cy = b['px'].centroid.y
    if r == '기와 한옥': fl = 1
    elif r == '슬레이트': fl = 1
    else: fl = 2 if am2 < 150 else (3 if am2 < 400 else 4)
    if r == '슬래브 평지붕' and am2 > 700: fl = 2   # 여러 채가 한 덩어리로 잡힌 곳(시장 등) — 낮게
    if r == '슬래브 평지붕' and cy < 210 and 300 < am2 <= 700: fl = 5   # 북쪽 큰길가 빌딩(입면 기울기로 확인)
    yard = []
    if r == '기와 한옥':
        for h in b['holes']:
            hp = Polygon(h[:,0,:]).buffer(0)
            if hp.area>40 and b['px'].contains(hp.centroid): yard.append([m(q) for q in hp.exterior.coords[:-1]])
    out_b.append(dict(id=f'B{i+1:03d}', 외곽=[m(q) for q in b['px'].exterior.coords[:-1]], 지붕=r, 층수=fl,
                      층수근거='추정(지붕 종류·넓이)', 마당=yard, 형태=('ㅁ자' if yard else None),
                      면적_m2=round(am2,1), 밝기=round(b['mean']), 결=round(b['tex'],1)))
th = dict(id='T01', 이름='남도극장(1623-3)', 외곽=[m(q) for q in THEATRE_PX], 지붕='극장', 층수=3,
          층수근거='큰 박공/평지붕 관람동, 높이 약 12~15 m 추정',
          가로_m=round(Point(THEATRE_PX[0]).distance(Point(THEATRE_PX[1]))*S,1),
          세로_m=round(Point(THEATRE_PX[0]).distance(Point(THEATRE_PX[3]))*S,1))
J = dict(
 설명='1990년대 대구 남구 봉덕동 남도극장 일대 배치도. 기준 사진 1992(scope_1992.jpg), 90년대 내내 있던 것만.',
 좌표계=dict(단위='m', 원점='사진 왼쪽 아래', x='동쪽', y='북쪽', 사진px에서='x_m = px*%s, y_m = (980-py)*%s' % (S,S)),
 축척_m_per_px=S, 범위_m=[round(W*S,1), round(H*S,1)],
 길=[dict(id=r['id'], 이름=r['name'], 폭_m=r['w'], 중앙선=r['center_line'], 차로=r['lanes'],
          중심선=[m(p) for p in r['pts']]) for r in ROADS],
 건널목=[dict(id=c['id'], 길=c['road'], 사각형=[m((c['box'][0],c['box'][3])), m((c['box'][2],c['box'][1]))]) for c in CROSS],
 극장=th, 건물=out_b,
 나무=[dict(위치=m(t), 지름_m=6) for t in TREES_PX],
 빈터_주차장=[dict(id='P1', 이름='대봉로 동쪽 노상주차·빈터', 외곽=[m(q) for q in p]) for p in PARKING_PX],
 차_1992=[dict(위치=m((x,y)), 종류=k) for x,y,k in CARS_PX],
 글자=[dict(글='대봉로', 위치=m((575,640))), dict(글='남도극장(1623-3)', 위치=m((315,450))),
       dict(글='봉덕시장 쪽', 위치=m((455,560)))])
json.dump(J, open(os.path.join(D,'배치도.json'),'w'), ensure_ascii=False, indent=1)
print('건물', len(out_b), '극장', th['가로_m'], th['세로_m'])
