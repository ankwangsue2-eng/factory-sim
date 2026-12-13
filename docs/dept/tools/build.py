# 평면 만들기: spec.py(무엇을 어디에) + engine.py(모양) → ../floors.json
import json, sys, math
from engine import *
import spec as SP
import esc as ESC

UPS = [f'{i}F' for i in range(1, 18)]
FLOORS = ['B5', 'B4', 'B3', 'B2', 'B1'] + UPS + ['RF']
class Ctx: pass

def make_ctx(f):
    c = Ctx(); c.f = f
    c.cw = SP.CW.get(f, CW_DEFAULT)
    c.ring = Ring(c.cw)
    if f.startswith('B'):
        c.plate = SP.basement_plate(f); c.cut = None; c.tb = Polygon(); c.ring_plate = SP.basement_ring(f)   # 넓힌 지하: 매장·코어는 옛 바깥선 안
    elif f == 'RF':
        c.plate = SP.roof_plate(); c.cut = None; c.tb = Polygon(); c.ring_plate = c.plate
    else:
        pr, c.cut = plate_ring(f); c.tb = plate_tb(f); c.ring_plate = pr
        c.plate = unary_union([pr, c.tb]).buffer(0)
    c.level = LEVEL[f] if f != 'RF' else ROOF_DECK
    c.height = HEIGHT.get(f, 0) if f != 'RF' else 0
    return c

def make_cores(c):
    c.cores = []
    for co in SP.CORES:
        if c.f not in co['floors']: continue
        for p in co['parts']:
            if 'floors' in p and c.f not in p['floors']: continue
            g = p['geom'](c.f) if callable(p['geom']) else p['geom']
            g = g.intersection(c.plate if co.get('wide') else (c.ring_plate if c.f.startswith('B') else c.plate))   # 넓힌 지하: 코어는 옛 바깥선 안(wide = 넓힌 판 어디나 — 지하 피난계단 SE·SW 12/12)
            if hasattr(SP, 'core_cut'):
                cut_ = SP.core_cut(c.f)
                if cut_ is not None and not cut_.is_empty: g = g.difference(cut_)   # 9차 지하: 주차 칸 자리는 코어 홀이 못 씀
            if p.get('clip') and not c.corr.is_empty:
                g = g.difference(c.corr)
                ps_ = polys(g)
                if ps_: g = max(ps_, key=lambda q: q.area)   # 통로에 잘려 떨어진 조각은 버림
            for cid0, p0, g0 in c.cores: g = g.difference(g0)
            g = clean(g, 0.5)
            if g.is_empty or g.area < 0.5: continue
            c.cores.append((co['id'], p, g))
    c.core_union = unary_union([g for _, _, g in c.cores]) if c.cores else Polygon()

def corr_out(c):
    out = []
    for p in polys(c.corr):
        q = p.simplify(0.02)
        cut = getattr(c, 'corr_cut', None)
        if cut is not None and q.intersection(cut).area > 0.01:
            for r in polys(q.difference(cut).simplify(0)): out.append({'outer': ring_sim(r.exterior.coords), 'holes': [ring_sim(h.coords) for h in r.interiors]})
        else: out.append({'outer': ring_sim(q.exterior.coords), 'holes': [ring_sim(h.coords) for h in q.interiors]})
    return out

def build():
    out = dict(version='백화점 평면 ' + SP.DATE,
               note='자동 생성(평면/tools/build.py) — 손으로 고치지 말고 spec.py를 고쳐 다시 실행.',
               transform=dict(desc='자료 좌표(x 동, y 북, m) → 시뮬 좌표: X = x + 260, Z = 18 − y, 높이 Y = 층 바닥 y(floor.y). jyp.js 의 OX=260, OZ=18과 같음.', OX=OX, OZ=OZ),
               source='3D 외피 = factory-sim/jyp_data.js (outer/inner/arch/passage/prisms). 지하 모양·방 배치 = 평면/tools/spec.py (회의_평면.md 결론)',
               legend=SP.CAT_NAMES, floors=[], vlinks=[], totals={})
    vl_nodes = {}; tot_in = tot_up = 0.0; esc_g = {}
    for f in FLOORS:
        _door = door_on_straight if f == '1F' else door_on   # 1층 방 문은 곧은 면에만(Duet2 12/12 밤 — 벽 검사 66·67)
        c = make_ctx(f)
        cz = SP.corridors(f, c)
        c.corr = unary_union(cz['polys']).buffer(0) if cz['polys'] else Polygon()
        c.corr_cut = cz.get('cut')   # 통로 그림(floors.json)에서 뺄 자리(지하 피난계단 코어, 12/13) — 다듬은(simplify) 뒤 빼서 다른 곡선 꼭짓점은 그대로
        make_cores(c)
        rooms = SP.rooms(f, c)
        R_ = []
        for r in rooms:
            g = r['geom'] if r.get('outdoor') else r['geom'].difference(c.core_union).difference(c.corr)
            g = clean(g, 3.0)
            if g.is_empty: continue
            r['geom'] = g
            ps_ = [p for p in polys(g) if r.get('outdoor') or not p.buffer(-0.6 if r.get('thin') else -0.75).is_empty]   # 폭 1.5 m 안 되는 가는 조각은 버림
            for i, p in enumerate(sorted(ps_, key=lambda q: -q.area)):
                rr = dict(r); rr['geom'] = p
                if i: rr['name'] = f"{r['name']}-{i+1}"
                R_.append(rr)
        for i, r in enumerate(R_): r['id'] = f'{f}-{i+1:02d}'
        doors = []
        def add_door(a_id, b_id, p, ex=False):
            doors.append(dict(a=a_id, b=b_id, pos=to_sim(p[0], p[1]), w=p[2], _xy=(p[0], p[1]), **({'exit': True} if ex else {})))   # exit = 비상구(평소 닫힌 방화문·초록 비상구 표지)
        core_items = [dict(id=f'{cid}.{p_["name"]}', geom=g, cat=p_['kind'], name=p_['name']) for cid, p_, g in c.cores]
        for r in R_:
            dt = r.get('door_to') if r.get('door_to') is not None else ['corridor', 'hall', 'room']   # [] = 문 없음(사람 안 감)
            got = False
            for t in dt:
                if got and not r.get('multi_door') and t != 'outside': break
                if t == 'corridor' and not c.corr.is_empty:
                    p = _door(r['geom'], c.corr, r.get('door_w', 1.8), r.get('corr_door_at'))   # corr_door_at = 복도 쪽 문 자리(없으면 가운데) — 1층 고객센터(수유실 켠 뒤, Duet2 12/12)
                    if p: add_door(r['id'], 'corridor', p); got = True
                elif t == 'room?' and got: continue
                elif t in ('hall', 'room', 'room?') or t.startswith('#'):
                    for q in R_ + core_items:
                        fz_ = t.startswith('#') and t.endswith('!')   # '#이름!' = 사람 안 감 표시 방이라도 그 방으로 문(B1 둘레 고리 — 둘레 2안 2026-12-12)
                        if q is r or ((q.get('nowalk') or q.get('door_to') == []) and not fz_) or q.get('cat') in ('shaft', 'ev'): continue
                        if q.get('cat') == 'stair' and q['id'].split('.')[0] in getattr(SP, 'EVAC', {}): continue   # 특별피난계단은 부속실로만 들어감(12/12)   # 사람 안 가는 방·샤프트·승강로로는 문 안 냄
                        if t == 'hall' and q.get('cat') not in ('hall', 'lobby'): continue
                        if t.startswith('#') and not q['name'].startswith(t[1:].rstrip('!')): continue   # '#이름' = 그 이름(뒤 -2 같은 조각 번호 포함)
                        p = _door(r['geom'], q['geom'], r.get('door_w', 1.8), r.get('door_ats', {}).get(q['id'], r.get('door_at')))   # door_at = 그 면에서 문 자리(없으면 가운데), door_ats = 상대 방마다 문 자리
                        if p:
                            add_door(r['id'], q['id'], p); got = True
                            if not r.get('multi_door') or t == 'room?': break
                elif t == 'outside':
                    p = _door(r['geom'], LineString(OUTER.exterior.coords).buffer(0.08), r.get('out_w', r.get('door_w', 2.4)), r.get('out_at'))   # out_w·out_at = 바깥 문 폭·자리(1층 바깥문 1안 12/13 — 안 주면 전과 같음)
                    if p: add_door(r['id'], 'outside', p); got = True
            if r.get('door_to') != [] and not r.get('nowalk') and r.get('two_doors', True) and r['cat'] not in ('queue',) and not c.corr.is_empty and not r.get('outdoor'):
                sg = shared(r['geom'], c.corr)
                if sg is not None and sg.length > 14:
                    for fr in (0.12, 0.88):
                        q = sg.interpolate(fr, normalized=True)
                        p = _door(r['geom'], c.corr, r.get('door_w', 1.8), (q.x, q.y))
                        if p and all(math.dist(p[:2], d['_xy']) > 4 for d in doors if d['a'] == r['id']): add_door(r['id'], 'corridor', p)
            for at, ex in [(a_, False) for a_ in r.get('doors_at', [])] + [(a_, True) for a_ in r.get('exit_at', [])]:   # 정해 둔 자리 근처에 통로 문 하나 더(영화관 출구 2곳 등) / exit_at = 비상구
                s_ = r['geom'].boundary.intersection(c.corr.buffer(0.06))
                pcs = [g for g in getattr(s_, 'geoms', [s_]) if g.geom_type == 'LineString' and g.length >= r.get('door_w', 1.8)]
                p = None
                if pcs:
                    from shapely.ops import linemerge as _lm
                    m_ = _lm(pcs) if len(pcs) > 1 else pcs[0]
                    pcs = [g for g in getattr(m_, 'geoms', [m_]) if g.length >= r.get('door_w', 1.8)]
                    if pcs:
                        sg = min(pcs, key=lambda g: g.distance(Point(at))); w_ = r.get('door_w', 1.8)
                        dd = min(max(sg.project(Point(at)), w_ / 2), sg.length - w_ / 2); q = sg.interpolate(dd); p = (q.x, q.y, w_)
                if p and all(math.dist(p[:2], d['_xy']) > 3 for d in doors if d['a'] == r['id']): add_door(r['id'], 'corridor', p, ex)
        for cid, p, g in c.cores:
            pid = f'{cid}.{p["name"]}'
            if 'stops' in p and f not in p['stops']: continue      # 급행이 안 서는 층: 승강로만 있고 문 없음
            at_ = None
            if p.get('door_face'):   # 문 낼 면을 정함(E·W·N·S, 자료 좌표) — 그 면 가운데에 문(RULES 4장 ㉜). 승강로 두 면이 홀에 닿을 때 모서리에 문이 걸리지 않게(EV 넓히기 2026-12-12)
                bx0, by0, bx1, by1 = g.bounds
                at_ = {'E': (bx1, (by0 + by1) / 2), 'W': (bx0, (by0 + by1) / 2), 'N': ((bx0 + bx1) / 2, by1), 'S': ((bx0 + bx1) / 2, by0)}[p['door_face']]
            if p.get('door_at'): at_ = tuple(p['door_at'])   # 코어 부품 문 자리 직접(SE 피난계단 2안 2026-12-13 — 계단 층계참이 끝에 오게)
            for t in p.get('door_to', []):
                if t == 'corridor':
                    if c.corr.is_empty: continue
                    w_ = p.get('door_w', 1.8)
                    sg_ = shared(g, c.corr) if p.get('door_open') else None
                    if sg_ is not None and sg_.length > w_ + 0.3:   # door_open: 통로 쪽 면을 3 m 이하 조각 문 여러 개로 다 트임 — EV 넓히기(2026-12-12)로 얕아진 S 홀이 매장 통로로 트여 있게
                        cuts_ = [0.0, sg_.length]
                        if f == '1F':   # 1층: 홀 안쪽 꺾인 꼭짓점(승강로 모서리) 앞을 문 조각 사이 벽 토막 자리로 — 문 조각이 승강로 벽과 겹치지 않게(본계정 12/13, 팀장 결정 ③)
                            for v_ in g.exterior.coords:
                                pv_ = Point(v_)
                                if 0.05 < sg_.distance(pv_) < 1.0:
                                    t_ = sg_.project(pv_)
                                    if 1.0 < t_ < sg_.length - 1.0: cuts_.append(t_)
                            cuts_ = sorted(set(round(t_, 3) for t_ in cuts_))
                        for a_, b_ in zip(cuts_[:-1], cuts_[1:]):
                            k_ = max(1, math.ceil((b_ - a_) / 3.0)); L_ = (b_ - a_) / k_
                            for i_ in range(k_):
                                m_ = sg_.interpolate(a_ + (i_ + 0.5) * L_); add_door(pid, 'corridor', (m_.x, m_.y, round(L_ - 0.15, 2)))
                        continue
                    q = door_on(g, c.corr, w_, at_)
                    if q and at_ and math.dist(q[:2], at_) > 0.6: q = None   # 정한 면이 아닌 곳에 닿음 — 문 안 냄
                    if q: add_door(pid, 'corridor', q)
                elif t == 'outside':
                    q = door_on(g, LineString(OUTER.exterior.coords).buffer(0.08), 1.8)
                    if q: add_door(pid, 'outside', q)
                elif t == 'ends':   # 에스컬레이터: 긴 쪽 두 끝(타고 내리는 곳)에 붙은 홀·로비로 문
                    x0_, y0_, x1_, y1_ = g.bounds; vert = (y1_ - y0_) > (x1_ - x0_)
                    ends = [box(x0_, y0_ - 0.3, x1_, y0_), box(x0_, y1_, x1_, y1_ + 0.3)] if vert else [box(x0_ - 0.3, y0_, x0_, y1_), box(x1_, y0_, x1_ + 0.3, y1_)]
                    tg = [(r['id'], r['geom']) for r in R_ if not (r.get('nowalk') or r.get('door_to') == [] or r['cat'] == 'parking')] + [(f'{c2}.{p2["name"]}', g2) for c2, p2, g2 in c.cores if p2['kind'] == 'hall']
                    for e in ends:
                        hit = max(tg, key=lambda z: z[1].intersection(e).area, default=None)
                        if hit and hit[1].intersection(e).area > 0.3:
                            ec = e.centroid; w_ = min(p.get('door_w', 1.8), (x1_ - x0_) if vert else (y1_ - y0_))
                            add_door(pid, hit[0], ((ec.x, y0_ if ec.y < y0_ + 0.01 else y1_) if vert else (x0_ if ec.x < x0_ + 0.01 else x1_, ec.y)) + (w_,))
                elif t.startswith('#'):   # 이름으로 정한 방(뒷통로 등)으로만 문 — 광수 2026-12-12 화물 EV 문을 직원 뒷통로로
                    for r in R_:
                        if not r['name'].startswith(t[1:].rstrip('!')): continue   # '#이름!' = 사람 안 감 방(B1 둘레 고리)도
                        q = door_on(g, r['geom'], p.get('door_w', 1.8), at_)   # door_face 있으면 그 면에(뒤통로 1안 하역 화물 EV, 2026-12-12)
                        if q: add_door(pid, r['id'], q); break
                elif t in ('room', 'room?'):
                    if t == 'room?' and any(d['a'] == pid for d in doors): continue   # 통로 문이 이미 있으면 안 냄
                    cand = [r for r in R_ if not (r.get('nowalk') or r.get('door_to') == [] or r['cat'] == 'parking')]   # 사람 안 가는 방(샤프트·램프 띠)·주차장으로는 문 안 냄
                    if t == 'room?': cand.sort(key=lambda r: r['cat'] not in ('lobby', 'hall'))   # 로비 먼저
                    for r in cand:
                        q = door_on(g, r['geom'], p.get('door_w', 1.8))
                        if q: add_door(pid, r['id'], q); break
                else:
                    for cid2, p2, g2 in c.cores:
                        if cid2 == cid and p2['name'] == t:
                            q = door_on(g, g2, p.get('door_w', 1.8), at_)
                            if q and at_ and math.dist(q[:2], at_) > 0.6: q = None   # 정한 면이 아닌 곳에 닿음 — 문 안 냄
                            if q: add_door(pid, f'{cid2}.{t}', q)
        # 주차층 큰 로비 출입문 정리(광수 2026-12-11 19:37 '없애고' — 회의 docs/dept/회의/로비문/결론.md): B3~B5 같은 틀
        #  큰 로비 주차장 쪽 긴 면마다 손님 유리 자동문 2개(모서리에서 6~8 m 안, 시뮬 Z −36.5 · −8.0), 그 밖 로비·엘리베이터 홀의 주차장 쪽 문은 없앰(홀은 로비 안에 트임),
        #  동 로비 반대 면(X 335.9) 문 없앰 → 그 조각(동 큰 로비-2)은 사람 안 가는 공간. S 홀 문도 없앰(S 로비 문 하나).
        if f in ('B3', 'B4', 'B5'):
            nm_ = {r['id']: r['name'] for r in R_}
            def _side(d): return 'W' if d['pos'][0] < 300 else 'E'
            keep = {}
            drop = []
            for d in doors:
                if d['b'] != 'corridor': continue
                n_ = nm_.get(d['a'], d['a'])
                big = n_.startswith('서 큰 로비') or n_.startswith('동 큰 로비')
                hall = d['a'] in ('W1.W1 홀', 'W2.W2 홀', 'E1.W1 홀', 'E2.W2 홀', 'S.S 홀', 'A.화장실 앞', 'B.화장실 앞')   # 화장실 앞: 구석 합친 뒤 주차장 쪽으로 새 문 안 냄(12/12 22:49 ③)
                if not (big or hall): continue
                if n_ in ('서 큰 로비', '동 큰 로비') and abs(d['pos'][1] - (-36.5)) < 6 and (_side(d), 'lob') not in keep:
                    keep[(_side(d), 'lob')] = d; d['pos'] = [d['pos'][0], -36.5]; d['_xy'] = (d['pos'][0] - OX, OZ - (-36.5)); continue
                if d['a'] == 'S.S 홀' and abs(d['pos'][0] - 294.6) < 0.4:   # 주차층 S 홀 동쪽 면 자동문(광수 12/12 22:49) — 남김
                    keep[('S', 'hall')] = d; continue
                if d['a'] in ('W1.W1 홀', 'E1.W1 홀'):
                    keep[(_side(d), 'hall')] = d; d['pos'] = [d['pos'][0], -8.0]; d['_xy'] = (d['pos'][0] - OX, OZ - (-8.0)); continue
                drop.append(d)
            for d in drop: doors.remove(d)
            for r in R_:   # 주차장 쪽 문이 없어진 로비 조각(에스컬레이터 옆 띠 등)은 닿은 홀로 트인 문(3D에선 벽 없음)
                if r['cat'] != 'lobby' or r['name'] == '동 큰 로비-2' or any(d['a'] == r['id'] or d['b'] == r['id'] for d in doors): continue
                for cid, p_, g in c.cores:
                    if p_['kind'] != 'hall': continue
                    sl = shared(r['geom'], g)
                    if sl is None or sl.length < 1.8: continue
                    q = door_on(r['geom'], g, min(3.0, round(sl.length - .1, 2)))
                    if q: add_door(r['id'], f'{cid}.{p_["name"]}', q)
            for r in R_:
                if r['name'] == '동 큰 로비-2' and not any(d['a'] == r['id'] or d['b'] == r['id'] for d in doors):
                    r['cat'] = 'mech'; r['name'] = '코어 설비 공간'; r['nowalk'] = True; r['door_to'] = []
        # 길 그래프
        lines = [(l, m) for l, m in cz['lines'] if l is not None and not l.is_empty]
        lgeo = [l for l, _ in lines]
        cl_union = unary_union(lgeo) if lgeo else None
        rep = {r['id']: r['geom'].representative_point() for r in R_}
        for cid, p, g in c.cores: rep[f'{cid}.{p["name"]}'] = g.representative_point()
        spur = []
        for d in doors:
            P = Point(d['_xy'])
            if d['b'] == 'corridor' and cl_union is not None:
                q = cl_union.interpolate(cl_union.project(P)); spur.append(LineString([P, q]))
            for k in (d['a'], d['b']):
                if k in rep: spur.append(LineString([P, rep[k]]))
        from shapely.ops import snap
        from shapely.geometry import MultiPoint
        if cl_union is not None:
            pp = [Point(sp_.coords[-1]) for sp_, d in zip(spur, []) ]
            projs = [Point(l_.coords[1]) for l_ in spur if cl_union.distance(Point(l_.coords[1])) < 0.02]
            if projs: cl_union = snap(cl_union, MultiPoint(projs), 0.05)
            lgeo = [cl_union]
        net = unary_union(lgeo + spur) if (lgeo or spur) else None
        nodes, edges = {}, []
        def nid(x, y):
            k = (round(x, 1), round(y, 1))
            if k not in nodes: nodes[k] = f'{f}:{len(nodes)}'
            return nodes[k]
        if net is not None:
            for seg in getattr(net, 'geoms', [net]):
                cs = list(seg.coords)
                for a_, b_ in zip(cs[:-1], cs[1:]):
                    l = math.dist(a_, b_)
                    if l >= 0.05: edges.append([nid(*a_), nid(*b_), round(l, 2)])
        for d in doors: d['node'] = nid(*d['_xy'])
        for cid, p, g in c.cores:
            if p['kind'] in ('stair', 'ev', 'esc'):
                if 'stops' in p and f not in p['stops']: continue
                pt = rep[f'{cid}.{p["name"]}']
                vl_nodes.setdefault((cid, p['name']), []).append((f, nid(pt.x, pt.y), to_sim(pt.x, pt.y)))
        c.rooms = R_; c.doors_xy = [d['_xy'] for d in doors if len({d['a'], d['b']} & ({r['id'] for r in R_ if r['cat'] == 'parking'} | {'corridor'})) < 2]   # 빈 바닥 채우기(spec.fill_empty)가 문 앞을 비움(주차장↔주차장·통로 열린 경계 빼고)
        park = SP.parking(f, c)
        area = 0.0 if f == 'RF' else c.plate.area - sum(r['geom'].area for r in R_ if r.get('void'))
        area += sum(br['outer'].area for br in SP.bridges(f, c) if br['counted_area'])
        if f.startswith('B'): tot_in += area
        elif f != 'RF': tot_up += area
        brs = SP.bridges(f, c)
        for br in brs:
            for (x, y) in br['ends']:
                doors.append(dict(a=br['id'], b='corridor', pos=to_sim(x, y), w=br['width_walk_m'], fire_door=True,
                                  type='자동 방화문(연기 감지로 닫힘, 평소 열림, 쌍여닫이 양방향)', node=nid(x, y)))
        fz = SP.fire_zones(f, c) + [br['outer'] for br in brs]
        fac = SP.facade(f, c)
        feats = SP.features(f, c)
        kc = SP.keep_clear(f, c)
        fl = dict(name=f, label=SP.LABEL.get(f, f), title=SP.TITLE.get(f, ''), y=round(c.level, 2), h=c.height,
                  cut_y_data=c.cut, area=round(area, 1), plate=geom_out(c.plate),
                  rooms=[dict(id=r['id'], name=r['name'], use=r.get('use', r['name']), cat=r['cat'], nowalk=bool(r.get('nowalk')),
                              outdoor=bool(r.get('outdoor')), void=bool(r.get('void')), queue=bool(r.get('queue')),
                              area=round(r['geom'].area, 1), poly=geom_out(r['geom']), **({'open': True} if r.get('open') else {}), **({'glass_front': True} if r.get('glass_front') else {})) for r in R_],   # open = 손님 쪽 트인 매장(벽·문 없음 — 리모델링 1안 12/12), glass_front = 통로 쪽 앞면 유리(1~17층 매장 벽 정리 12/12)
                  doors=[{k: v for k, v in d.items() if k != '_xy'} for d in doors],
                  cores=[], fire_zones=[geom_out(z) for z in fz],
                  corridors=dict(polys=corr_out(c), width=c.cw,
                                 lines=[dict(main=bool(m), pts=[to_sim(x, y) for x, y in g.coords]) for l, m in lines for g in getattr(l, 'geoms', [l])]),
                  graph=dict(nodes=[[v, *to_sim(*k)] for k, v in nodes.items()], edges=edges))
        def _br(br):
            o = {k: v for k, v in br.items() if k not in ('outer', 'walk', 'roof', 'ends')}
            o['poly'] = geom_out(br['outer']); o['walk_poly'] = geom_out(br['walk']); o['ends'] = [to_sim(*e) for e in br['ends']]
            rf = dict(br['roof'])
            if 'store' in rf: rf['store'] = [poly_out(g) for g in rf['store']]
            if 'rails' in rf: rf['rails'] = [[to_sim(x, y) for x, y in l.coords] for l in rf['rails']]
            o['roof'] = rf; return o
        fl['bridges'] = [_br(br) for br in brs]
        if fac:
            fl['facade'] = dict(outer=fac['outer'], inner=fac['inner'], cut=fac['cut'],
                                lines=[dict(kind=k, wall=({'inner': '유리', 'arch': '유리', 'outer': fac['outer']}.get(k, '경사 지붕 밑')),
                                            pts=[to_sim(x, y) for x, y in g.coords]) for k, g in fac['lines']])
        fl['features'] = [dict({k: v for k, v in ft.items() if k not in ('line', 'at')},
                               **({'pts': [to_sim(x, y) for x, y in ft['line'].coords]} if 'line' in ft else {}),
                               **({'at': to_sim(*ft['at'])} if 'at' in ft else {})) for ft in feats]
        fl['keep_clear'] = [poly_out(g) for g in kc for g in polys(g)]
        if f in getattr(SP, 'SHUTTER_FL', []) and len(fz) > 1:   # 1~7층 방화 구획선이 손님 구역(트인 매장·유리 앞면 매장·통로)을 지나는 곳 = 천장 방화 셔터 줄(광수 12/12 23:34)
            from shapely.ops import linemerge as _lm2
            _b = unary_union([fz[i_].buffer(0.05).intersection(fz[j_].buffer(0.05)).buffer(0) for i_ in range(len(fz)) for j_ in range(i_ + 1, len(fz))])   # 두 구획이 맞닿은 줄(띠 0.1 m)만
            _cu = unary_union([r['geom'] for r in R_ if r.get('open') or r.get('glass_front')] + ([c.corr] if not c.corr.is_empty else []))
            _ln = [g_ for g_ in polys(_b.intersection(_cu))]
            _segs = []
            for g_ in _ln:   # 얇은 띠 → 가운데 줄(긴 변 방향)
                mr = g_.minimum_rotated_rectangle; cc = list(mr.exterior.coords)[:4]; e1 = (cc[0], cc[1]); e2 = (cc[1], cc[2])
                a_, b_ = (e1, (cc[2], cc[3])) if math.dist(*e1) >= math.dist(*e2) else (e2, (cc[3], cc[0]))
                p0 = ((a_[0][0] + b_[1][0]) / 2, (a_[0][1] + b_[1][1]) / 2); p1 = ((a_[1][0] + b_[0][0]) / 2, (a_[1][1] + b_[0][1]) / 2)
                _segs.append(LineString([p0, p1]))
            for _l in [q for q in _segs if q.length > 1.0]:
                fl['features'].append(dict(type='fire_shutter', name='천장 방화 셔터(구획선, 밑 바닥 비움)', pts=[to_sim(x, y) for x, y in _l.coords], length=round(_l.length, 1)))
        cores_out = {}
        for cid, p, g in c.cores:
            q_ = dict(name=p['name'], kind=p['kind'], poly=geom_out(g), area=round(g.area, 1), service=p.get('service', ''), stops_here=('stops' not in p or f in p['stops']))
            if p.get('open'): q_['open'] = True   # 통로와 벽 없이 트인 홀(3D 벽 안 세움) — EV 넓히기 2026-12-12
            if p['kind'] == 'esc':   # 에스컬레이터 교차형·방향(esc.py, 2026-12-11)
                co_ = next(co for co in SP.CORES if co['id'] == cid); q_['esc'] = ESC.info(cid, co_['floors'], f, g); esc_g.setdefault(cid, (co_['floors'], g))
            cores_out.setdefault(cid, []).append(q_)
        fl['cores'] = [dict(id=k, parts=v) for k, v in cores_out.items()]
        if park: fl['parking'] = park
        if f == 'B1' and hasattr(SP, 'STAFF_RAMP'): fl['staff_ramp'] = SP.STAFF_RAMP   # 직원 주차 3안 직원 전용 램프(시뮬 좌표)
        if f == 'B1' and hasattr(SP, 'TRUCK_DOCK'): fl['truck_dock'] = SP.TRUCK_DOCK   # 지하 하역장 1안(11톤, 광수 12/13 18:12) — 판 밖 땅 밑(마당·램프·대기·윙 칸·피난계단, 시뮬 좌표)
        out['floors'].append(fl)
        print(f, round(area), 'rooms', len(R_), 'doors', len(doors), 'nodes', len(nodes), 'stalls', park['count'] if park else '')
    for (cid, pname), lst in vl_nodes.items():
        pp = next(p for co in SP.CORES if co['id'] == cid for p in co['parts'] if p['name'] == pname)
        out['vlinks'].append(dict(id=f'{cid}.{pname}', kind=pp['kind'], service=pp.get('service', ''), express='stops' in pp,
                                  floors=[x[0] for x in lst], nodes=[x[1] for x in lst], pos=[x[2] for x in lst]))
    out['escalators'] = [ESC.summary(k, *v) for k, v in esc_g.items()]
    out['site_ramps'] = [SP.ramp_out(r) for r in SP.OUTER_RAMPS]
    out['ramp_plan'] = SP.RAMP_FLOW
    out['totals'] = dict(above=round(tot_up), below=round(tot_in), gross=round(tot_up + tot_in), permit=69259,
                         parking=sum(fl.get('parking', {}).get('count', 0) for fl in out['floors']))
    if hasattr(SP, 'SEAT_M2'):   # 식당 좌석 자리 어림(광수 12/12 19:16 — 점심 필요 820~1,700석, 목표 1,000석↑): 손님 식당·카페만(직원 식당 뺌)
        _in = sum(r['area'] for fl in out['floors'] for r in fl['rooms'] if r['cat'] == 'fnb' and not r['outdoor'] and '직원' not in r['name'])
        _out = sum(r['area'] for fl in out['floors'] for r in fl['rooms'] if r['cat'] == 'fnb' and r['outdoor'])
        _bar = sum(ft.get('seats', 0) for fl in out['floors'] for ft in fl['features'] if ft.get('type') == 'seat_bar')
        si, so = round(_in / SP.SEAT_M2['indoor']), round(_out / SP.SEAT_M2['outdoor'])
        out['totals']['seats_est'] = dict(indoor=si, outdoor=so, bar=_bar, total=si + so + _bar, note='실내 ÷4.9㎡(주방 포함)·야외 ÷2.0㎡·창가 바 0.7 m당 1석 — 어림')
    json.dump(out, open(__import__('os').environ.get('JYP_OUT', '/home/claude/ws/JYP/평면/') + 'floors.json', 'w'), ensure_ascii=False)
    print('합계', out['totals'])
    return out
if __name__ == '__main__': build()
