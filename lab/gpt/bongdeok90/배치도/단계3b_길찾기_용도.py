# 만들기.py 안에서 exec로 불림 — 3차 b: 보행·차 그래프(건물·차도 안 뚫음), 단면, 용도, 시장, 극장 정면, 정류장, 차 상태
from shapely.geometry import MultiPoint
BLD_M = UU([Polygon(b['외곽']).buffer(0) for b in out_b] + [Polygon(th['외곽'])])
# ---- 4) 큰길 단면 (사진 1992: 대봉로 중앙선·차선 4줄, 보도 좁음) ----
SECTION = {'R1': dict(차로_m=[3.0]*4, 보도_m=[1.5, 1.5], 중앙선='황색 실선', 근거='15 m(조사) = 차로 3.0×4 + 보도 1.5×2. 1992 사진: 가운데 황색선·흰 점선, 한쪽 2차로씩 — 확인. 보도 폭은 사진이 흐려 가안'),
           'R2': dict(차로_m=[3.25, 3.25], 주차_m=[2.0], 보도_m=[1.75, 1.75], 중앙선='황색 점선', 근거='12 m = 차로 3.25×2 + 북쪽 노상주차 2.0(사진에 줄지어 선 차) + 보도 1.75×2')}
def carriage(r):    # 차도(보도 뺀) 폴리곤
    sw = SECTION.get(r['id'], {}).get('보도_m', [0, 0])
    return mline(r).buffer(r['w']/2 - max(sw), cap_style=2)
CARR = UU([carriage(r) for r in BIGR])
def ok_seg(ln, allow_road=False):   # 건물·차도를 뚫지 않는 선인가
    if ln.intersection(BLD_M).length > 0.05: return False
    if not allow_road and ln.intersection(CARR).length > 0.3: return False
    return True
# ---- 사람 길 ----
walk = []; sides = []
for r in BIGR:
    c = mline(r); sw = SECTION[r['id']]['보도_m']
    other = UU([carriage(k) for k in BIGR if k is not r])
    for side, wsw in ((1, sw[0]), (-1, sw[1])):
        o = c.offset_curve(side*(r['w']/2 - wsw/2))         # 보도 가운데(차도 밖, 건물 밖)
        o = o.difference(other.buffer(0.2))                  # 다른 큰길 차도에서 끊음
        walk.append(o); sides.append(o)
SIDEW = UU(sides)
def near_on(geom, pe):
    gs = [g for g in (geom.geoms if hasattr(geom,'geoms') else [geom]) if g.geom_type == 'LineString']
    return min((g.interpolate(g.project(pe)) for g in gs), key=lambda z: z.distance(pe))
for r in ROADS:
    if r in BIGR: continue
    l = mline(r).difference(CARR.buffer(0.2))
    for g in (l.geoms if hasattr(l,'geoms') else [l]):
        if g.is_empty or g.geom_type != 'LineString': continue
        walk.append(g)
        for end in (g.coords[0], g.coords[-1]):          # 큰길에 닿는 끝 → 가까운 보도
            pe = Point(end)
            if pe.distance(CARR) < 3.0:
                q = near_on(SIDEW, pe); sg = LineString([end, q.coords[0]])
                if ok_seg(sg): walk.append(sg)
# 모퉁이: 보도 끝끼리(8 m 안) 차도 안 건너고 이음
send = [Point(e) for g in (SIDEW.geoms if hasattr(SIDEW,'geoms') else [SIDEW]) for e in (g.coords[0], g.coords[-1])]
for i, a in enumerate(send):
    for b in send[i+1:]:
        sg = LineString([a, b])
        if 0.3 < a.distance(b) < 8 and ok_seg(sg): walk.append(sg)
# 횡단보도
CW_LINES = []
for c in CROSS:
    x0,y0,x1,y1 = c['box']; cx,cy = (x0+x1)/2,(y0+y1)/2
    r = [r for r in ROADS if r['id']==c['road']][0]; cl = mline(r)
    pc = Point(m((cx,cy))); t = cl.project(pc); p0 = cl.interpolate(max(0,t-1)); p1 = cl.interpolate(t+1)
    dx,dy = p1.x-p0.x, p1.y-p0.y; L = (dx*dx+dy*dy)**.5; nx_,ny_ = -dy/L, dx/L; h = r['w']/2 - 0.75
    sg = LineString([(pc.x+nx_*h, pc.y+ny_*h), (pc.x-nx_*h, pc.y-ny_*h)]); walk.append(sg); CW_LINES.append(sg)
CWU = UU([g.buffer(0.3) for g in CW_LINES])
# 끝 이음(3 m 안, 건물·차도 안 뚫을 때만)
_wl = [g for g in walk if not g.is_empty]; _wu = UU(_wl); _extra = []
for g in _wl:
    for gg in (g.geoms if hasattr(g,'geoms') else [g]):
        if gg.geom_type != 'LineString': continue
        for end in (gg.coords[0], gg.coords[-1]):
            pe = Point(end); rest = _wu.difference(pe.buffer(0.6))
            if rest.is_empty: continue
            d_ = rest.distance(pe)
            if 0.5 < d_ < 3.0:
                q = near_on(rest, pe); sg = LineString([end, q.coords[0]])
                if ok_seg(sg): _extra.append(sg)
WG = graph_from([g.intersection(EDGE) for g in _wl + _extra])
# 1)·2) 건물을 지나거나 횡단보도 밖에서 차도를 건너는 선은 지움
def bad_edge(a, b):
    sg = LineString([a, b])
    if sg.intersection(BLD_M).length > 0.05: return True
    return sg.difference(CWU).intersection(CARR).length > 0.3
rm = [(a, b) for a, b in WG.edges if bad_edge(a, b)]
WG.remove_edges_from(rm); WG.remove_nodes_from([n for n in list(WG) if WG.degree(n) == 0])
N_BAD_REMOVED = len(rm)
_ncomp0 = nx.number_connected_components(WG)
# 떨어진 조각은 건물·차도 안 뚫는 가장 가까운 쌍으로 붙이고, 못 붙이면 버림
comps = sorted(nx.connected_components(WG), key=len, reverse=True); mainc = set(comps[0]); dropped = 0
for comp in comps[1:]:
    pairs = sorted(((Point(a).distance(Point(b)), a, b) for a in comp for b in mainc), key=lambda t: t[0])[:400]
    for d_, a, b in pairs:
        if d_ > 25: break
        if not bad_edge(a, b): WG.add_edge(a, b, len=round(d_, 2)); mainc |= comp; break
    else:
        WG.remove_nodes_from(comp); dropped += len(comp)
# ---- 5) 차 길: 중심선(옛 그래프) + 우측 통행 차로 + 교차로 회전 ----
_dl = [(r, mline(r)) for r in ROADS if not r.get('alley') and r['w'] >= 4]
_con = []
for r, l in _dl:
    for end in (l.coords[0], l.coords[-1]):
        pe = Point(end)
        if not EDGE.buffer(-0.5).contains(pe): continue
        o = [k for _, k in _dl if k is not l and 0 < k.distance(pe) < 8]
        if o: k = min(o, key=lambda k: k.distance(pe)); _con.append(LineString([end, k.interpolate(k.project(pe)).coords[0]]))
DG = graph_from([g.intersection(EDGE) for _, g in _dl] + [g.intersection(EDGE) for g in _con])
XS = [Point(n) for n in DG if DG.degree(n) >= 3]          # 교차로 점
XZ = UU([p.buffer(9) for p in XS]) if XS else None          # 교차로 안(회전 경로 쓰는 곳)
LANE_OFF = {'R1': [1.5, 4.5], 'R2': [1.625]}
lanes = []; NARROW = []
for r, l in _dl:
    offs = LANE_OFF.get(r['id'], [1.5] if r['w'] >= 5.5 else [0.0])
    if offs == [0.0]: NARROW.append(r['id'])
    for k, off in enumerate(offs):
        for sgn, dirn in ((-1, '정방향'), (1, '역방향')):
            if off == 0 and sgn == 1: continue
            ln = l.offset_curve(sgn*off) if off else l
            if sgn == 1: ln = LineString(list(ln.coords)[::-1])
            if XZ is not None: ln = ln.difference(XZ)
            for g in (ln.geoms if hasattr(ln,'geoms') else [ln]):
                if g.geom_type == 'LineString' and g.length > 2:
                    g = g.intersection(EDGE)
                    if g.geom_type == 'LineString' and g.length > 2:
                        lanes.append(dict(길=r['id'], 방향=dirn + ('(교행: 마주 오면 한쪽 기다림)' if off == 0 else ''), 차로=k+1, 점=[(round(x,2),round(y,2)) for x,y in g.coords]))
turns = []
for X in XS:
    ins = [ (i,ln) for i,ln in enumerate(lanes) if Point(ln['점'][-1]).distance(X) < 12 ]
    outs = [ (i,ln) for i,ln in enumerate(lanes) if Point(ln['점'][0]).distance(X) < 12 ]
    for i, a in ins:
        for j, b in outs:
            if a['길'] == b['길'] and a['방향'] != b['방향']: continue          # 유턴 없음
            p0 = np.array(a['점'][-1]); p3 = np.array(b['점'][0]); c_ = np.array([X.x, X.y])
            curve = [tuple(np.round((1-t)**2*p0 + 2*(1-t)*t*c_ + t*t*p3, 2)) for t in np.linspace(0, 1, 7)]
            turns.append(dict(from_lane=i, to_lane=j, 점=curve))
DRIVE = pack(DG, '차 길 중심선(폭 4 m 이상 길). 선 = [노드a, 노드b, 길이 m]')
DRIVE.update(차로=lanes, 회전=turns, 교행_길=NARROW,
             설명2='차로 = 우측 통행 차로 중심선(점 순서 = 달리는 방향). 회전 = 교차로 안 이음(from_lane 끝 → to_lane 시작). 폭 4~5 m 길은 차로 하나를 양방향이 나눠 씀(교행).')
WALK = pack(WG, '사람 길: 보도(큰길 양쪽, 보도 가운데)·작은 길·골목 가운데·횡단보도. 건물·차도를 뚫지 않음. 선 = [노드a, 노드b, 길이 m]')
WALK['횡단보도_선'] = [[list(map(lambda v: round(v,2), c)) for c in g.coords] for g in CW_LINES]
# ---- 7) 봉덕시장 / 6) 용도 ----
MARKET_PX = [(400,280),(470,262),(590,272),(605,410),(548,470),(505,575),(470,650),(350,610),(395,330)]
MKT = Polygon([m(q) for q in MARKET_PX])
FRONT = UU([mline(r).buffer(r['w']/2 + 6) for r in BIGR])
market = []
for b in out_b:
    P_ = Polygon(b['외곽']).buffer(0)
    if MKT.contains(P_.representative_point()): b['용도'] = '시장'; market.append(b['id']); continue
    if P_.intersects(FRONT):
        b['용도'] = '가게(1층)·집(위층)' if b['층수'] >= 2 else '가게'
        if b['층수'] >= 3 and P_.distance(Point(m((630,240)))) < 60: b['용도'] = '다방·가게(1층)·사무실(위층)'
    elif b['지붕'] == '슬래브 평지붕' and b['면적_m2'] > 250: b['용도'] = '공장·창고'
    else: b['용도'] = '집'
    b['용도근거'] = '규칙(큰길가 6 m 안 = 가게, 안쪽 = 집, 큰 슬래브 = 공장·창고) — 사진에 간판은 안 보임'
th['용도'] = '극장'
# ---- 8) 극장 정면 ----
NE, SE_ = np.array(m(THEATRE_PX[1])), np.array(m(THEATRE_PX[2]))
ev = (SE_ - NE)/np.linalg.norm(SE_ - NE); nrm = np.array([-ev[1], ev[0]])
if nrm[0] < 0: nrm = -nrm                                   # 바깥(동쪽)
door = NE + ev*6.0; ticket = NE + ev*3.0
theater_front = dict(면='동쪽 면(북동 모퉁이 쪽)', 바라보는_방위_도=round(float((np.degrees(np.arctan2(nrm[0], nrm[1])) + 360) % 360), 1),
                     출입구=[round(float(v),2) for v in door + nrm*0.3], 출입구_폭_m=3.0, 매표구=[round(float(v),2) for v in ticket + nrm*0.3],
                     근거='1992 사진: 극장 동쪽에 밝은 좁은 길(골목) + 고증_도안팀.md 5장 "북동쪽·동쪽 골목 모퉁이 쪽이 진입 면" — 추정')
th['층수'] = 1; th['처마높이_m'] = 8; th['층수근거'] = '고증: 1961 통계 1층(단층 강당형), 처마 약 7~9 m'
# ---- 9) 버스 정류장 (대봉로 양방향) ----
R1L = mline([r for r in ROADS if r['id']=='R1'][0])
def stop_at(py, side):
    pc = R1L.interpolate(R1L.project(Point(m((560, py)))))
    t = R1L.project(pc); p1 = R1L.interpolate(t+1); p0 = R1L.interpolate(max(t-1,0))
    v = np.array([p1.x-p0.x, p1.y-p0.y]); v /= np.linalg.norm(v); n_ = np.array([-v[1], v[0]])   # 왼쪽(북쪽 진행 기준 서쪽)
    pos = np.array([pc.x, pc.y]) + side*n_*(7.5 - 0.75)
    return [round(float(pos[0]),2), round(float(pos[1]),2)]
# 중심선 점 순서 = 북→남. 남쪽 가는 차의 오른쪽 = 서쪽 = 진행 방향의 오른쪽(-n)
bus_stops = [dict(id='BS1', 방향='남쪽행(서쪽 보도)', 위치=stop_at(700, -1), 길이_m=15, 근거='1992 버스(남쪽) 근처, 극장 남쪽 사선 골목 입구 앞 — 추정'),
             dict(id='BS2', 방향='북쪽행(동쪽 보도)', 위치=stop_at(780, 1), 길이_m=15, 근거='1992 사진 버스가 동쪽 차로에 섬(568,828 px) — 추정')]
# ---- 10) 1992 차: 세움/달림 ----
cars = []
P1 = Polygon([m(q) for q in PARKING_PX[0]])
for x, y, k in CARS_PX:
    pt = Point(m((x, y))); st = '세움'
    rr = min(ROADS, key=lambda r: mline(r).distance(pt)); dd = mline(rr).distance(pt)
    if P1.contains(pt): st = '세움'
    elif rr['id'] in SECTION and dd < rr['w']/2 - 2.4 - (2.0 if rr['id']=='R2' else 0): st = '달림'
    elif rr['id'] not in SECTION and dd < 1.5 and k == '승용': st = '달림'
    cars.append(dict(위치=m((x, y)), 종류=k, 상태=st, 가까운길=rr['id']))
