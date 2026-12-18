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
for b in blds:
    b['roof0'] = roof0(b)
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
        parts.append(dict(px=q.simplify(1.0), mean=float(img[reg].mean()), tex=float(np.sqrt(var[reg].mean())), holes=[], roof0=b['roof0'], fl0=b['fl0']))
    if len(parts) >= 2: new.extend(parts)
    else: new.append(b)
blds = new
HANOK_ZONES = [(0,251,267,723), (778,300,1100,980), (0,723,380,980)]   # ⑤ 서쪽, ④ 동쪽 한옥 동네(남쪽까지), 서남
# 틈 골목: 건물·길이 없는 땅의 뼈대 → 길과 이어지는 줄기만
occ = np.zeros_like(img, np.uint8)
for b in blds: cv2.fillPoly(occ, [np.int32(np.array(b['px'].exterior.coords))], 1)
cv2.fillPoly(occ, [np.int32(np.array(THEATRE_PX))], 1)
road8 = np.zeros_like(img, np.uint8)
fill_geom(road8, roads_px, 1)
free = ((occ==0)&(road8==0)).astype(np.uint8)
free = cv2.morphologyEx(free, cv2.MORPH_OPEN, np.ones((3,3),np.uint8))
dist = cv2.distanceTransform(free, cv2.DIST_L2, 3)
sk = skeletonize(free>0)
G = nx.Graph(); ys,xs = np.nonzero(sk)
P = set(zip(xs.tolist(),ys.tolist()))
for (x,y) in P:
    for dx in (-1,0,1):
        for dy in (-1,0,1):
            if (dx or dy) and (x+dx,y+dy) in P: G.add_edge((x,y),(x+dx,y+dy))
roadnear = cv2.dilate(road8, np.ones((9,9),np.uint8))
# 잔가지 자르기(짧은 끝 가지 반복 제거)
for it in range(25):
    ends = [n for n in G if G.degree(n)==1 and not roadnear[n[1],n[0]]]
    rm = []
    for e in ends:
        path=[e]; cur=e; prev=None
        while True:
            nb=[k for k in G.neighbors(cur) if k!=prev]
            if len(nb)!=1 or len(path)>40: break
            prev,cur=cur,nb[0]; path.append(cur)
            if G.degree(cur)!=2: break
        if len(path) < 40: rm += path[:-1]
    if not rm: break
    G.remove_nodes_from(rm)
# 길에 닿는 덩어리만, 너무 짧은 것 버림
LANES = []
for comp in nx.connected_components(G):
    comp = list(comp)
    if len(comp) < 30 or not any(roadnear[y,x] for x,y in comp): continue
    H2 = G.subgraph(comp).copy()
    # 가지 단위로 폴리라인 뽑기
    keyn = [n for n in H2 if H2.degree(n)!=2]
    seen=set()
    for k in keyn:
        for nb in H2.neighbors(k):
            if (k,nb) in seen: continue
            path=[k,nb]; seen.add((k,nb)); seen.add((nb,k)); prev,cur=k,nb
            while H2.degree(cur)==2:
                nxt=[z for z in H2.neighbors(cur) if z!=prev][0]
                seen.add((cur,nxt)); seen.add((nxt,cur)); prev,cur=cur,nxt; path.append(cur)
            if len(path) < 14: continue
            ls = LineString(path).simplify(2.0)
            mx,my = ls.interpolate(0.5, normalized=True).coords[0]
            if not any(x0<=mx<=x1 and y0<=my<=y1 for x0,y0,x1,y1 in HANOK_ZONES): continue
            wpx = float(np.median([dist[y,x] for x,y in path]))*2
            if wpx*S > 3.2 or len(path) < 20: continue    # 넓은 틈 = 마당·빈터, 골목 아님
            w = float(np.clip(wpx*S, 1.2, 3.0))
            LANES.append(dict(pts=[tuple(map(float,c)) for c in ls.coords], w=round(w,1)))
# 자동 골목 끝을 가까운 길(3 m 안) 중심선에 이어 붙이고, 길망에 못 닿는 골목은 버림
base = [r for r in ROADS]
net = [LineString(r['pts']) for r in base]; netpoly = unary_union([roadpoly_px(r) for r in base])
pending = [dict(l) for l in LANES]; kept = []
for rnd in range(6):
    left = []
    for l in pending:
        ls = LineString(l['pts']); ok = False; pts = list(l['pts'])
        for j in (0,-1):
            pe = Point(pts[j])
            if pe.distance(netpoly) < 13:
                k = min(net, key=lambda k:k.distance(pe)); q = k.interpolate(k.project(pe)).coords[0]
                if Point(q).distance(pe) < 30:
                    if j == 0: pts.insert(0, q)
                    else: pts.append(q)
                    ok = True
        if ok:
            l['pts'] = pts; kept.append(l); net.append(LineString(pts))
            netpoly = unary_union([netpoly, LineString(pts).buffer(l['w']/S/2)])
        else: left.append(l)
    pending = left
    if not pending: break
LANES = kept
for i,l in enumerate(LANES):
    ROADS.append(dict(id=f'G{i+1:03d}', name='틈 골목(자동)', w=l['w'], center_line=False, lanes=0, alley=True, pts=l['pts']))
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
print('건물 나누기 전', N_BEFORE, '후', len(blds), '자동 골목', len(LANES))
_acc = None; _out = []
for b in sorted(blds, key=lambda b:-b['px'].area):
    g = b['px'] if _acc is None else b['px'].difference(_acc.buffer(0.3))
    for q in pieces(g, 60):
        nb = dict(b); nb['px'] = q; _out.append(nb)
        _acc = q if _acc is None else unary_union([_acc, q])
blds = _out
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
    _pm = Polygon([m(q) for q in b['px'].exterior.coords[:-1]])
    if not _pm.is_valid:
        _pm = _pm.buffer(0); _pm = max(_pm.geoms, key=lambda g:g.area) if hasattr(_pm,'geoms') else _pm
        _pm = Polygon([(round(x,2),round(y,2)) for x,y in _pm.exterior.coords[:-1]])
    out_b.append(dict(id=f'B{i+1:03d}', 외곽=[list(q) for q in _pm.exterior.coords[:-1]], 지붕=r, 층수=fl,
                      층수근거='추정(지붕 종류·넓이)', 마당=yard, 형태=('ㅁ자' if yard else None),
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
# 사람: 큰길 양쪽 보도(연석에서 1.2 m 안쪽), 작은 길·골목은 가운데
walk = []
for r in BIGR:
    c = mline(r)
    for side in (1,-1):
        o = c.offset_curve(side*(r['w']/2+1.2))
        walk.append(o.difference(bigpoly.buffer(0.9)))   # 사거리에서 보도끼리 겹치는 곳 정리
sidew = UU(walk)
for r in ROADS:
    if r in BIGR: continue
    l = mline(r).difference(bigpoly.buffer(1.2))
    parts = list(l.geoms) if hasattr(l,'geoms') else [l]
    for g in parts:
        if g.is_empty: continue
        walk.append(g)
        for end in (g.coords[0], g.coords[-1]):   # 끝이 큰길에 닿으면 가까운 보도와 이음
            pe = Point(end)
            if pe.distance(bigpoly) < 2.5:
                q = sidew.interpolate(sidew.project(pe)) if sidew.geom_type=='LineString' else min((s_.interpolate(s_.project(pe)) for s_ in sidew.geoms), key=lambda z:z.distance(pe))
                walk.append(LineString([end, q.coords[0]]))
# 횡단보도: 건널목 가운데를 가로질러 양쪽 보도를 이음
for c in CROSS:
    x0,y0,x1,y1 = c['box']; cx,cy = (x0+x1)/2,(y0+y1)/2
    r = [r for r in ROADS if r['id']==c['road']][0]; cl = mline(r)
    pc = Point(m((cx,cy))); t = cl.project(pc); p0 = cl.interpolate(max(0,t-1)); p1 = cl.interpolate(t+1)
    dx,dy = p1.x-p0.x, p1.y-p0.y; L = (dx*dx+dy*dy)**.5; nx_,ny_ = -dy/L, dx/L; h = r['w']/2+1.2
    a = (pc.x+nx_*h, pc.y+ny_*h); b = (pc.x-nx_*h, pc.y-ny_*h)
    walk.append(LineString([a,b]))
WG = graph_from([g.intersection(EDGE) for g in walk])
# 아주 짧은 틈으로 끊긴 조각은 가장 가까운 큰 덩어리에 붙임
comps = sorted(nx.connected_components(WG), key=len, reverse=True)
mainc = comps[0]
for comp in comps[1:]:
    best = min(((a,b) for a in comp for b in mainc), key=lambda ab: Point(ab[0]).distance(Point(ab[1])))
    WG.add_edge(best[0],best[1],len=round(Point(best[0]).distance(Point(best[1])),2), 이음=True)
    mainc = mainc | comp
_dl = [mline(r) for r in ROADS if not r.get('alley') and r['w'] >= 4]
_con = []
for i,l in enumerate(_dl):          # 끝점이 다른 길 중심선 가까이(8 m 안)면 이음 — 사거리·T자 맞춤
    for end in (l.coords[0], l.coords[-1]):
        pe = Point(end)
        if not EDGE.buffer(-0.5).contains(pe): continue
        o = [k for k in _dl if k is not l and 0 < k.distance(pe) < 8]
        if o: k = min(o, key=lambda k:k.distance(pe)); _con.append(LineString([end, k.interpolate(k.project(pe)).coords[0]]))
DG = graph_from([g.intersection(EDGE) for g in _dl + _con])
WALK = pack(WG, '사람 길: 보도(큰길 양쪽)·작은 길·골목 가운데·횡단보도. 선 = [노드a, 노드b, 길이 m]')
DRIVE = pack(DG, '차 길: 차로 중심선(폭 4 m 이상 길). 양방향. 선 = [노드a, 노드b, 길이 m]')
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
 차_1992=[dict(위치=m((x,y)), 종류=k) for x,y,k in CARS_PX],
 글자=[dict(글='대봉로', 위치=m((575,640))), dict(글='남도극장(1623-3)', 위치=m((315,450))),
       dict(글='봉덕시장 쪽', 위치=m((455,560)))])
json.dump(J, open(os.path.join(D,'배치도.json'),'w'), ensure_ascii=False, indent=1)
print('건물', len(out_b), '극장', th['가로_m'], th['세로_m'], '보행 노드', len(WALK['노드']), '차 노드', len(DRIVE['노드']), '차 덩어리', nx.number_connected_components(DG))
