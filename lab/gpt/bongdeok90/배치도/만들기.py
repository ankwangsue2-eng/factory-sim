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
 dict(id='L01', name='서쪽 한옥 골목 가', w=2.0, center_line=False, lanes=0, alley=True,
      pts=[(64,236),(60,330),(55,420),(46,560),(40,652)]),
 dict(id='L02', name='서쪽 한옥 골목 나', w=2.0, center_line=False, lanes=0, alley=True,
      pts=[(156,237),(152,330),(148,420),(138,520),(122,620),(116,690)]),
 dict(id='L03', name='극장 서쪽 골목', w=2.5, center_line=False, lanes=0, alley=True,
      pts=[(270,242),(262,310),(236,450),(211,560),(200,640)]),
 dict(id='L04', name='서쪽 한옥 사선 골목', w=2.0, center_line=False, lanes=0, alley=True,
      pts=[(42,600),(80,612),(170,650),(240,690),(268,705)]),
 dict(id='L05', name='서쪽 한옥 동서 골목', w=2.0, center_line=False, lanes=0, alley=True,
      pts=[(60,445),(100,440),(148,436),(250,438)]),
 dict(id='R9', name='극장 남쪽 사선 골목', w=3.0, alley=True, center_line=False, lanes=1,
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
def fill_geom(mk, g, val):          # 구멍(길로 둘러싸인 블록)은 비워 둠
    for x in (g.geoms if hasattr(g,'geoms') else [g]):
        tmp = np.zeros_like(mk); cv2.fillPoly(tmp, [np.int32(np.array(x.exterior.coords))], 1)
        for h in x.interiors: cv2.fillPoly(tmp, [np.int32(np.array(h.coords))], 0)
        mk[tmp>0] = val
fill_geom(mask, roads_px, 1)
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
def pieces(g, minA):
    if g.is_empty: return []
    gs = list(g.geoms) if hasattr(g, 'geoms') else [g]
    return [x for x in gs if x.geom_type == 'Polygon' and x.area >= minA]
for area, ap, holes, mean, tex in cand:
    if mean < 62 and tex < 9: continue                     # 그림자 바닥
    p0 = Polygon(ap).buffer(0).difference(occupied).buffer(-0.6).buffer(0)
    for p in pieces(p0, 120):                              # 골목에 잘린 조각도 모두 살림
        p = p.simplify(1.2)
        if not p.is_valid or p.is_empty: continue
        rect = p.minimum_rotated_rectangle
        if p.area/rect.area < 0.45 and p.area < 600: continue   # 가는 그림자·틈 버림
        blds.append(dict(px=p, mean=mean, tex=tex, holes=holes))
        occupied = unary_union([occupied, p.buffer(1.2)])
def roof0(b):
    if b['mean'] < 95 and b['tex'] > 11: return '기와 한옥'
    if b['mean'] >= 140: return '슬래브 평지붕'
    return '슬래브 평지붕' if b['mean'] >= 115 else '기와 한옥'
# ==== 2차: 큰 덩어리 나누기 · 틈 골목 · 마당 ====
from skimage.morphology import skeletonize
import networkx as nx
N_BEFORE = len(blds)
seg2 = felzenszwalb(sm, scale=70, sigma=0.7, min_size=110)
BIG = 250/(S*S)          # 250 m² 넘는 건물은 1992 지붕 선대로 잘게
def rasterize(poly):
    mk = np.zeros_like(img, np.uint8); cv2.fillPoly(mk, [np.int32(np.array(poly.exterior.coords))], 1); return mk.astype(bool)
new = []
for _pi,b in enumerate(blds):
    b['roof0'] = roof0(b); b['pid'] = _pi
    _a = b['px'].area*S*S; _cy = b['px'].centroid.y
    b['fl0'] = 1 if b['roof0']=='기와 한옥' else (2 if _a < 150 else (3 if _a < 400 else (5 if (_cy < 210 and _a <= 700) else (4 if _a <= 700 else 2))))
    if b['px'].area < BIG: new.append(b); continue
    mk = rasterize(b['px']); parts = []
    for L in np.unique(seg2[mk]):
        reg = mk & (seg2==L)
        if reg.sum() < 90: continue
        r8 = cv2.morphologyEx(reg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3,3),np.uint8))
        cs,_ = cv2.findContours(r8, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not cs: continue
        c = max(cs, key=cv2.contourArea)
        if cv2.contourArea(c) < 90 or len(c) < 3: continue
        q = Polygon(cv2.approxPolyDP(c,1.8,True)[:,0,:]).buffer(0)
        if q.is_empty or q.geom_type!='Polygon': continue
        q = q.intersection(b['px']).buffer(-0.7).buffer(0)
        if q.is_empty: continue
        if q.geom_type!='Polygon': q = max(q.geoms, key=lambda g:g.area)
        if q.area < 90: continue
        parts.append(dict(px=q.simplify(1.0), mean=float(img[reg].mean()), tex=float(np.sqrt(var[reg].mean())), holes=[], roof0=b['roof0'], fl0=b['fl0'], pid=b['pid']))
    if len(parts) >= 2: new.extend(parts)
    else: new.append(b)
blds = new
# 골목 자리 비우기: 손 골목·자동 골목과 겹친 건물 부분을 잘라 냄
lane_px = unary_union([roadpoly_px(r) for r in ROADS])
cut=[]
for b in blds:
    for q in pieces(b['px'].difference(lane_px.buffer(0.8)), 80):
        nb = dict(b); nb['px'] = q; nb['holes'] = list(b['holes']); cut.append(nb)
blds=cut
# 마당: 기와 건물 안의 밝은 작은 조각(세밀 분할)
for b in blds:
    if b.get('roof0') != '기와 한옥': continue
    mk = rasterize(b['px'].buffer(0.5))
    for L in np.unique(seg2[mk]):
        reg = seg2==L
        a = reg.sum()
        if a < 30 or a > 700: continue
        if (reg & mk).sum() < 0.9*a: continue
        if img[reg].mean() < 125: continue
        cs,_ = cv2.findContours(reg.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        c = max(cs, key=cv2.contourArea)
        if len(c) < 3: continue
        hp = Polygon(cv2.approxPolyDP(c,1.5,True)[:,0,:]).buffer(0)
        if hp.is_empty or hp.geom_type!='Polygon' or hp.area > 0.5*b['px'].area: continue
        b['holes'].append(np.int32(np.array(hp.exterior.coords))[:,None,:])
print('건물 나누기 전', N_BEFORE, '후', len(blds))
_acc = None; _out = []
for b in sorted(blds, key=lambda b:-b['px'].area):
    g = b['px'] if _acc is None else b['px'].difference(_acc.buffer(0.3))
    for q in pieces(g, 60):
        nb = dict(b); nb['px'] = q; _out.append(nb)
        _acc = q if _acc is None else unary_union([_acc, q])
blds = _out
exec(open(os.path.join(D,'단계3_합치기_마당_골목.py')).read())
def roof(b):
    if b.get('roof0') == '기와 한옥': return '기와 한옥'   # 나눈 조각은 원래 한옥이면 한옥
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
    if r == '슬래브 평지붕' and 'fl0' in b: fl = max(fl, b['fl0']) if b['fl0'] != 2 or am2 < 150 else 2   # 나눈 조각은 원래 덩어리 층수
    yard = []
    if r == '기와 한옥':
        for h in b['holes']:
            hp = Polygon(h[:,0,:]).buffer(0)
            if hp.area>40 and b['px'].contains(hp.centroid): yard.append([m(q) for q in hp.exterior.coords[:-1]])
        for yq in b.get('yards', []):
            for yq2 in pieces(yq.intersection(b['px']), 20):
                yard.append([m(q) for q in yq2.simplify(0.8).exterior.coords[:-1]])
    _pm = Polygon([m(q) for q in b['px'].exterior.coords[:-1]])
    if not _pm.is_valid:
        _pm = _pm.buffer(0); _pm = max(_pm.geoms, key=lambda g:g.area) if hasattr(_pm,'geoms') else _pm
        _pm = Polygon([(round(x,2),round(y,2)) for x,y in _pm.exterior.coords[:-1]])
    out_b.append(dict(id=f'B{i+1:03d}', 외곽=[list(q) for q in _pm.exterior.coords[:-1]], 지붕=r, 층수=fl,
                      층수근거='추정(지붕 종류·넓이)', 마당=yard, 형태=(('ㅁ자' if any(Polygon(y_).buffer(0).within(Polygon([m(q) for q in b['px'].exterior.coords]).buffer(-0.3)) for y_ in yard) else 'ㄷ자') if yard else None),
                      면적_m2=round(am2,1), 밝기=round(b['mean']), 결=round(b['tex'],1)))
th = dict(id='T01', 이름='남도극장(1623-3)', 외곽=[m(q) for q in THEATRE_PX], 지붕='극장', 층수=3,
          층수근거='큰 박공/평지붕 관람동, 높이 약 12~15 m 추정',
          가로_m=round(Point(THEATRE_PX[0]).distance(Point(THEATRE_PX[1]))*S,1),
          세로_m=round(Point(THEATRE_PX[0]).distance(Point(THEATRE_PX[3]))*S,1))
# ==== 길찾기 그래프 (미터) — 사람: 보도·골목·횡단보도 / 차: 차로 중심선 ====
from shapely.geometry import MultiLineString
from shapely.ops import unary_union as UU
import networkx as nx
def mline(r): return LineString([m(p) for p in r['pts']])
BIGR = [r for r in ROADS if r['id'] in ('R1','R2')]
bigpoly = UU([mline(r).buffer(r['w']/2, cap_style=2) for r in BIGR])
EDGE = box(0,0,W*S,H*S)
def graph_from(lines, snap=0.5):
    u = UU([l for l in lines if not l.is_empty])
    segs = list(u.geoms) if hasattr(u,'geoms') else [u]
    G = nx.Graph(); key = lambda c:(round(c[0]/snap)*snap, round(c[1]/snap)*snap)
    for g in segs:
        cs = list(g.coords)
        for a,b in zip(cs,cs[1:]):
            A,B = key(a),key(b)
            if A!=B: G.add_edge(A,B,len=round(Point(A).distance(Point(B)),2))
    return G
def pack(G, kind):
    nodes = list(G.nodes); idx = {n:i for i,n in enumerate(nodes)}
    return dict(설명=kind, 노드=[[round(n[0],2),round(n[1],2)] for n in nodes],
                선=[[idx[a],idx[b],d['len']] for a,b,d in G.edges(data=True)])
exec(open(os.path.join(D,'단계3b_길찾기_용도.py')).read())
J = dict(
 설명='1990년대 대구 남구 봉덕동 남도극장 일대 배치도. 기준 사진 1992(scope_1992.jpg), 90년대 내내 있던 것만.',
 좌표계=dict(단위='m', 원점='사진 왼쪽 아래', x='동쪽', y='북쪽', 사진px에서='x_m = px*%s, y_m = (980-py)*%s' % (S,S)),
 축척_m_per_px=S, 범위_m=[round(W*S,1), round(H*S,1)],
 길=[dict(id=r['id'], 이름=r['name'], 폭_m=r['w'], 중앙선=r['center_line'], 차로=r['lanes'],
          골목=bool(r.get('alley')), 중심선=[m(p) for p in r['pts']]) for r in ROADS],
 walk_graph=WALK, drive_graph=DRIVE,
 건널목=[dict(id=c['id'], 길=c['road'], 사각형=[m((c['box'][0],c['box'][3])), m((c['box'][2],c['box'][1]))]) for c in CROSS],
 극장=th, 건물=out_b,
 나무=[dict(위치=m(t), 지름_m=6) for t in TREES_PX],
 빈터_주차장=[dict(id='P1', 이름='대봉로 동쪽 노상주차·빈터', 외곽=[m(q) for q in p]) for p in PARKING_PX],
 차_1992=cars, market=market, theater_front=theater_front, bus_stops=bus_stops,
 큰길_단면=SECTION,
 글자=[dict(글='대봉로', 위치=m((575,640))), dict(글='남도극장(1623-3)', 위치=m((315,450))),
       dict(글='봉덕시장 쪽', 위치=m((455,560)))])
json.dump(J, open(os.path.join(D,'배치도.json'),'w'), ensure_ascii=False, indent=1)
print('건물', len(out_b), '극장', th['가로_m'], th['세로_m'], '보행 노드', len(WALK['노드']), '차 노드', len(DRIVE['노드']), '차 덩어리', nx.number_connected_components(DG), '보행 덩어리(붙이기 전)', _ncomp0, '지운 보행선', N_BAD_REMOVED, '버린 보행 노드', dropped, '차로', len(lanes), '회전', len(turns), '시장', len(market), '마당 건물', sum(1 for b in out_b if b['마당']))
