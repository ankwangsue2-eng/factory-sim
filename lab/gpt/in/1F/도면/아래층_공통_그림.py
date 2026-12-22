# 1층·지하 1층 그림 틀. plan() = 도면 한 칸, 층마다 그림.py가 부름. 글자는 서로 겹치지 않게 자리를 찾아 놓고, 못 놓으면 self.miss에 남김
import json, os, math, textwrap
import numpy as np
from shapely.geometry import Polygon, box, Point, LineString
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc, Ellipse
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([pg(q) for q in p])
from 아래층_공통_틀 import nohole
FILL = dict(lux='#F3E6D2', cos='#F7E4E6', pop='#E6EFDD', show='#D5D8DD', lounge='#E3DCD3', staff='#DDE1E6', store='#D0D5DB', care='#E2EEF3', lobby='#FBF0D9', corridor='#FBF6E4', plaza='#E4E2EE', hall_c='#EAD9DC', wcf='#9FD3D8', wc='#9FD3D8', kitchen='#F0E3D0', market='#E8F0DC', shop='#F3E6D2', stall='#F7E2CF', fnb='#F0E3D0', dock='#D6D1C8', park='#DADDE0', ring='#E9E4D6', service='#E2EEF3')
KF = {'hall': '#F6E3BC', 'wc': '#9FD3D8', 'stair': '#C9C9C9', 'esc': '#C5D3DC', 'vest': '#BFC4C9'}
SHORT = {'count': '계산대', 'talk': '상담', 'bench3': '벤치', 'recy': '분리수거', 'stock': '재고장', 'rack': '랙', 'figure': '마네킹', 'kiosk': '매표', 'escv': '에스컬', 'pram': '', 'sofa': '소파', 'park': '', 'work': '작업대', 'cartb': '청소차', 'counterw': '반납', 'desk': '책상', 'bank': '의자', 'bench4': '의자 4', 'queue': '줄', 'stage': '', 'car': '차'}
class Pl:
    def __init__(s, D, C=None): s.D, s.C = D, C; s.PL = unary_union([pg(p) for p in D['판']]); s.miss = []; s.log = []
    def P_(s, ax, g, fc, ec='#333', lw=.8, z=1, **k):
        for q in nohole(g) if any(getattr(q, 'interiors', ()) for q in getattr(g, 'geoms', [g])) else ([g] if g.geom_type == 'Polygon' else getattr(g, 'geoms', [])):
            if q.geom_type == 'Polygon' and not q.is_empty: ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **k))
    def bb(s, x, y, t, fs, rot=0): # 글자 크기 어림(m)
        ls = t.split('\n'); w = max(sum(1 if ord(c) > 0x1100 else .58 for c in l) for l in ls) * fs / 72 / s.k; h = len(ls) * 1.2 * fs / 72 / s.k; w, h = (h, w) if rot else (w, h); return (x - w / 2, y - h / 2, x + w / 2, y + h / 2)
    def T(s, ax, x, y, t, fs, c='#0D2A4A', w='bold', bg=True, z=30, room=None, rot=0, force=False, cand=()):
        """빈 자리를 찾아 놓음. room이 있으면 그 방 안에서만"""
        for px, py, f, r in [(x, y, fs, rot)] + [(p[0], p[1], f, r) for f in (fs, fs * .82, fs * .68) for p in cand for r in (rot,)]:
            b = s.bb(px, py, t, f, r)
            if b[0] < s.xr[0] or b[2] > s.xr[1] or b[1] < s.yr[0] or b[3] > s.yr[1]: continue
            if any(b[0] < q[2] and q[0] < b[2] and b[1] < q[3] and q[1] < b[3] for q in s.used): continue
            s.used.append(b); ax.text(px, py, t, fontsize=f, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.08, rotation=90 if r else 0, bbox=dict(fc='white', ec='none', alpha=.86, pad=.35) if bg else None); s.log.append([t.replace('\n', ' '), round(f, 1), [round(v, 2) for v in b]]); return True
        if force: s.miss.append(t.replace('\n', ' '))
        return False
    def rname(s, n): return n.replace('(', '\n(') if len(n) > 11 else n
    def plan(s, ax, xr, yr, inch, fs, sw=1, flab=False, num=0, fire=False, doors=(), names=True, skip=(), numfilter=None):
        s.xr, s.yr, s.k, s.used = xr, yr, inch / (xr[1] - xr[0]), []; D = s.D; W = box(xr[0], yr[0], xr[1], yr[1]); ins = lambda x, y: xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1]; s.P_(ax, s.PL, '#8A8A8A', 'none', z=.4); opt = set(id(d) for d in doors); extra = list(doors)
        for n, c in D['코어'].items(): s.P_(ax, pg(c['poly']), KF.get(c['kind'], '#B4B4B4'))
        for n, r in D['칸'].items(): s.P_(ax, pg(r['poly']), FILL.get(r['kind'], '#EEE'), 'none', z=1.1)
        for n, c in D['코어'].items():
            if c['kind'] == 'esc':
                b = pg(c['poly']).bounds; vert = b[3] - b[1] > b[2] - b[0]; a0, a1 = (b[1], b[3]) if vert else (b[0], b[2]); c0, c1 = (b[0], b[2]) if vert else (b[1], b[3]); hw = (c1 - c0) / 2
                for k in (0, 1):
                    q = (c0 + .15 + k * hw, a0 + 1.6, hw - .3, a1 - a0 - 3.2); ax.add_patch(Rectangle((q[0], q[1]) if vert else (q[1], q[0]), q[2] if vert else q[3], q[3] if vert else q[2], fc='#8FA3B0', ec='#333', lw=.8, zorder=2))
                    for j in np.arange(a0 + 2, a1 - 1.8, .5): ax.plot(*([c0 + .3 + k * hw, c0 + hw - .3 + k * hw], [j, j])[::1 if vert else -1], color='#5C6F7B', lw=.6, zorder=2.1)
        if fire:
            for q in D['비움']:
                if '앞' in q['name']: b = q['box']; ax.add_patch(Rectangle(b[:2], b[2] - b[0], b[3] - b[1], fc='#FFF3A0', ec='none', alpha=.55, zorder=1.5))
        fl = []
        for o in D['objs']:
            g = Polygon(o['poly']); k = o['kind']; cx, cy = g.centroid.x, g.centroid.y; x0, y0, x1, y1 = o['box']; w, h = x1 - x0, y1 - y0
            if not W.intersects(g): continue
            if k in ('ext', 'fire'): s.P_(ax, g, o['col'], lw=.5, z=14); ax.add_patch(Circle((cx, cy), (.16 if k == 'ext' else .26) * (1 if flab else 1.35), fc=o['col'], ec='white', lw=.6, zorder=14.1)); continue
            if k in ('exitsign', 'guide'): s.P_(ax, g, '#1E9E55', 'none', z=14); continue
            if k == 'shopsign': s.P_(ax, g, '#C2185B', 'none', z=12.5); continue
            if k == 'turn': ax.add_patch(Circle((cx, cy), .75, fc='none', ec='#1565C0', lw=.8 * sw, ls='--', zorder=5)); continue
            if k == 'hang': s.P_(ax, g.buffer(.08), '#6A1B9A', 'white', lw=.5, z=14); continue
            if k in ('walk', 'xwalk', 'arrow', 'ramp', 'acc'):
                s.P_(ax, g, o['col'], '#1565C0' if k == 'acc' else '#888' if k in ('xwalk', 'ramp') else 'none', lw=.6, z=1.3 if k in ('walk', 'ramp') else 1.5, ls='--' if k == 'acc' else '-')
                if k == 'xwalk':
                    vert = h > w
                    for j_ in np.arange(.2, max(w, h), .9): s.P_(ax, box(x0, y0 + j_, x1, y0 + j_ + .4) if vert else box(x0 + j_, y0, x0 + j_ + .4, y1), '#5B7894', 'none', z=1.6)
                if k == 'ramp' and names: s.T(ax, cx, cy, '직원 램프(땅 ↔ 지하 1층)', fs * .8)
                continue
            if k in ('wcsign', 'panic', 'board'): s.P_(ax, g.buffer(.03), '#C62828' if k == 'panic' else '#6A1B9A' if k == 'board' else '#46423E', 'none', z=13.6); continue
            if k in ('park', 'queue', 'mark'): s.P_(ax, g, o['col'], '#1565C0', lw=.8, z=4, ls='--')
            elif k == 'plant': ax.add_patch(Circle((cx, cy), min(w, h) / 2, fc='#4F7A3A', ec='k', lw=.4, zorder=5.2))
            elif k == 'stall': s.P_(ax, g, '#EFEBE3', '#555', lw=.5, z=4.5); v = o['fv']; ax.add_patch(Ellipse((cx - v[0] * w * .22, cy - v[1] * h * .22), .5 if v[0] else .34, .34 if v[0] else .5, fc='white', ec='#555', lw=.5, zorder=4.6))
            else:
                hl = o.get('new') and num; s.P_(ax, g, o['col'], '#C2185B' if hl else '#222', lw=(1.5 if hl else .5) * sw, z=5.1 if k == 'chair' else 4.5)
                if k == 'car': v = np.array(o['fv']); p = np.array((cx, cy)); u = np.array((-v[1], v[0])) * w * .0; s.P_(ax, Polygon(g.buffer(-.55)), '#22282E', 'none', z=4.6, alpha=.55)
            if flab and g.area > .3 and k not in ('ext', 'fire', 'turn', 'chair', 'cbench', 'plant', 'grab', 'urinal', 'screen', 'toilet', 'stall', 'seatc', 'drum'):
                t = o.get('t') or SHORT.get(k, o['label'].split('(')[0].split(' — ')[0]); t = (t if k in SHORT else ' '.join(q for q in t.split() if not any(c.isdigit() for c in q))) if t is not None else ''
                if k == 'car': t = ' '.join(o['label'].split()[1:-1])
                if t: fl.append((g.area, cx, cy, t[:9], w < h, o['col'], min(w, h), max(w, h)))
        for w in D['walls']:
            if w['kind'] == 'door' or w.get('off'): continue
            xs, ys = zip(*(w.get('pts') or [w['a'], w['b']])); c, l = {'glass_shop': ('#42A5F5', 3), 'wall_ext': ('#6E6E6E', 6), 'rail': ('#1565C0', 3)}.get(w['kind'], ('#111', 1.6)); ax.plot(xs, ys, color=c, lw=l * sw, solid_capstyle='butt', zorder=11)
        for w in D['walls'] + extra:
            if w['kind'] != 'door': continue
            (ax_, ay), (bx, by) = w['a'], w['b']; o_ = id(w) in opt
            if o_: ax.plot([ax_, bx], [ay, by], color='#FFEB3B', lw=11 * sw, solid_capstyle='butt', zorder=12.8)
            ax.plot([ax_, bx], [ay, by], color='#FFB74D' if w['typ'] == 'open' else '#00897B' if o_ else '#D32F2F', lw=(6 if o_ else 4) * sw, solid_capstyle='butt', zorder=13)
            for q in w.get('pocket') or []: ax.plot(*zip(*q), color='#D32F2F', lw=1.4 * sw, ls=':', zorder=13)
            if w.get('sv'):
                r = w['w'] / 2 if w['double'] else w['w']
                for hh, e in ([(w['a'], w['b'])] if not w['double'] else [(w['a'], w['b']), (w['b'], w['a'])]):
                    a0 = math.degrees(math.atan2(e[1] - hh[1], e[0] - hh[0])) % 360; a1 = math.degrees(math.atan2(w['sv'][1], w['sv'][0])) % 360; t1, t2 = (a0, a1) if (a1 - a0) % 360 < 180 else (a1, a0); ax.add_patch(Arc(hh, 2 * r, 2 * r, theta1=t1, theta2=t2, color='#00897B' if o_ else '#D32F2F', lw=1.1 * sw, ls='--', zorder=13))
        for q in D['소방'].get('셔터', []): ax.plot(*zip(*q['line']), color='#8E24AA', lw=1.6 * sw, ls=(0, (4, 2)), zorder=12)
        if fire:
            for key, st in (('S', dict(marker='x', ms=2.6 * sw, mew=.8, color='#D32F2F')), ('D', dict(marker='o', ms=3.4 * sw, mfc='none', mew=.9, color='#1565C0'))):
                for q in D['소방'][key]:
                    if ins(*q['p']): ax.plot(*q['p'], ls='', zorder=8, **st)
            for q in D['소방']['비상조명']:
                if ins(*q['p']): ax.add_patch(Rectangle((q['p'][0] - .1, q['p'][1] + .22), .2, .12, fc='#FDD835', ec='#555', lw=.5, zorder=8))
            for q in D['소방']['시각경보기']:
                if ins(*q['p']): ax.plot(*q['p'], marker='^', ms=5 * sw, color='#EF6C00', mec='white', mew=.5, zorder=14, ls='')
        if num:
            for ch in D['바뀐곳']:
                if ins(*ch['pos']) and (numfilter is None or ch['n'] in numfilter): x, y = ch['pos']; r = num / 72 / s.k * 1.0; s.used.append((x - r, y - r, x + r, y + r)); ax.text(x, y, str(ch['n']), fontsize=num, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True, bbox=dict(boxstyle='circle,pad=.22', fc='#C2185B', ec='white', lw=1.4))
        if names:
            rows = [(n, r, 1) for n, r in D['칸'].items()] + [(n, c, 0) for n, c in D['코어'].items()]
            for n, r, isr in sorted(rows, key=lambda t: -pg(t[1]['poly']).area):
                g = pg(r['poly']).intersection(W)
                if g.is_empty or g.area < .6 or g.area < .3 * pg(r['poly']).area and g.area < 6 or n in skip: continue
                g = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g; p = g.representative_point(); k = r['kind']; t = r.get('짧은') or n
                if not isr: t = {'stair': n.replace('영화관 계단', '계단'), 'vest': '부속실' if '승강장' not in n else '비상\n승강장', 'esc': '에스컬레이터', 'shaft': '배관', 'wc': n.split('(')[0].replace(' 화장실', '\n화장실').replace('장애인·가족 겸용', '장애인·가족'), 'hall': 'EV 홀'}.get(k) or ('비상용\nEV' if '비상' in n else '화물\nEV' if '화물' in n else '직원\nEV' if '직원' in n else 'EV')
                if '피난 출구' in n: t = '피난 출구\n(공원 쪽)'
                t = t if not isr else s.rname(t); f = fs * (1 if isr and g.area > 60 else .8 if isr and g.area > 12 else .62); x0, y0, x1, y1 = g.bounds; cs = []
                for i in range(15):
                    for j in range(15):
                        q = Point(x0 + (i + .5) * (x1 - x0) / 15, y0 + (j + .5) * (y1 - y0) / 15)
                        if g.contains(q): cs.append((q.x, q.y))
                occ = [Polygon(o['poly']) for o in D['objs'] if o['kind'] not in ('ext', 'fire', 'exitsign', 'guide', 'hang', 'shopsign', 'grab', 'seatc') and pg(r['poly']).intersects(Polygon(o['poly']))] if isr else []; occ = unary_union(occ) if occ else None
                def score(q): b = box(*s.bb(q[0], q[1], t, f)); return b.buffer(.3, join_style=2).difference(g).area * 6 + b.difference(g).area * 14 + (b.intersection(occ).area if occ is not None else 0) * 2 + .02 * math.hypot(q[0] - g.centroid.x, q[1] - g.centroid.y)
                cs.sort(key=score)
                if not s.T(ax, *(cs[0] if cs else (p.x, p.y)), t, f, '#0D2A4A' if isr else '#222', 'bold' if isr else 'normal', bg=isr or k in ('hall', 'wc', 'esc'), cand=cs[1:60], force=True): pass
        if flab:
            for a, cx, cy, t, vert, col, mn, mx in sorted(fl, reverse=True):
                f = min(fs * .5, mn * s.k * 72 * .8); L = sum(1 if ord(c) > 0x1100 else .58 for c in t) * f / 72 / s.k
                if L > mx * 1.05: f *= mx * 1.05 / L
                if f >= 6.5 and ins(cx, cy): s.T(ax, cx, cy, t, f, 'white' if col in ('#2F3A44', '#373a3c', '#6E7A86', '#6E6E6E', '#16171A') else '#111', 'normal', bg=False, z=9, rot=vert and mx > mn * 1.3)
        ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
        for q in ax.spines.values(): q.set_visible(False)
def wrap(t, n):
    out, l, w = [], '', 0
    for word in t.split(' '):
        ww = sum(1 if ord(c) > 0x1100 else .55 for c in word) + .3
        if w + ww > n and l: out.append(l); l, w = '', 0
        l += word + ' '; w += ww
    return '\n'.join(out + [l]).rstrip()
LEG = '굵은 회색 = 바깥벽 · 검정 = 벽 · 하늘 = 유리 · 주황 = 트인 입구 · 빨강 선 = 문(점선 = 열리는 쪽) · 빨강 큰 점 = 소화전 · 작은 점 = 소화기 · 초록 = 유도등 · 보라 점선 = 불나면 내려오는 셔터\n보라 띠 = 매단 안내판 · 자주 = 매장 간판 · 분홍 테두리 = 새로 넣거나 옮긴 것 · 번호 = 아래 글'
LEG2 = '노랑 바닥 = 비워 두는 곳 · 빨강 × = 스프링클러 · 파랑 ○ = 연기 감지기 · 노랑 네모 = 비상조명 · 주황 세모 = 시각경보기'
