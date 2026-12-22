# 6·7층 그림 부품(한 벌)
import json, math, os, shutil
from shapely.geometry import Polygon, Point
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Circle
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
FILL = dict(shop='#FBF1E2', fnb='#FBF1E2', service='#E6F1E2', store='#D9DEE4', staff='#DFE4EA', kitchen='#F6E0DC', corridor='#FBF8EA', outdoor='#DDEBD3', wc='#9FD3D8', stair='#C6C6C6', vest='#D3D3D3', ev='#B9BEC4', shaft='#B4B4B4', esc='#C5D3DC', hall='#F6E3BC')
CK = {'stair': '계단', 'vest': '부속실', 'ev': 'EV', 'shaft': '배관', 'esc': '에스컬레이터', 'wc': '화장실', 'hall': 'EV 홀'}
def g_(p): return [Polygon(q[0], q[1:]) for q in p]
def draw(ax, D, xr, yr, fs, sw=1, lab=0, num=0, fire=0, now=None, names=1, NM={}, hide=()):
    def pol(q, fc, ec='#333', lw=.6, z=1, **k): ax.add_patch(MP(q, closed=True, fc=fc, ec=ec, lw=lw * sw, zorder=z, **k))
    ins = lambda x, y: xr[0] < x < xr[1] and yr[0] < y < yr[1]
    def T(x, y, t, f, c='#1A2B3C', bg=1, z=30, **k):
        if ins(x, y): ax.text(x, y, t, fontsize=f, ha='center', va='center', color=c, zorder=z, clip_on=True, linespacing=1.05, bbox=dict(fc='white', ec='none', alpha=.8, pad=.4) if bg else None, **k)
    for q in g_(D['막힌덩어리']): pol(list(q.exterior.coords), '#8A8A8A', lw=.3)
    for n, r in {**D['칸'], **D['코어']}.items():
        for q in g_(r['poly']): pol(list(q.exterior.coords), FILL[r['kind']], ec='none')
    for q in g_(D['판']):      # 중정(뚫림)
        for r in q.interiors:
            if Polygon(r).area > 20: pol(list(r.coords), '#FFFFFF', '#1565C0', 3.2, 2)
    for x, y, a, L, w, k in D['벽']:
        c, s_ = math.cos(a) * L / 2, math.sin(a) * L / 2; ax.plot([x - c, x + c], [y - s_, y + s_], color='#3A9BE8' if w < 0 else '#222', lw=(2.6 if w < 0 else 1.7) * sw, zorder=11, solid_capstyle='butt')
    for d in D['문']:
        if now is not None and d.get('back'): continue
        c, s_ = math.cos(d['a']) * d['w'] / 2, math.sin(d['a']) * d['w'] / 2; col = {'open': '#FFB74D', 'ev': '#8E44AD'}.get(d['typ'], '#D32F2F')
        ax.plot([d['x'] - c, d['x'] + c], [d['y'] - s_, d['y'] + s_], color='white', lw=5 * sw, zorder=12, solid_capstyle='butt'); ax.plot([d['x'] - c, d['x'] + c], [d['y'] - s_, d['y'] + s_], color=col, lw=(4.5 if d.get('back') else 3) * sw, zorder=12.1, solid_capstyle='butt')
        if d.get('leaf') and now is None:
            hx, hy = d['x'] - c, d['y'] - s_; n = (-math.sin(d['a']) * d['leaf'], math.cos(d['a']) * d['leaf']); ax.plot([hx, hx + n[0] * d['w']], [hy, hy + n[1] * d['w']], color='#D32F2F', lw=1 * sw, zorder=12)
    for p in D['판']: pol(p[0], 'none', '#555', 3.4, 10.5)      # 바깥벽
    if now is None:
        for o in D['objs']:
            k = o['kind']; x, y = o['x'], o['y']
            if k in hide: continue
            if k in ('guide',): 
                if fire: dx, dy = math.cos(o['a']), math.sin(o['a']); ax.annotate('', (x + dx * .45, y + dy * .45), (x - dx * .45, y - dy * .45), arrowprops=dict(arrowstyle='-|>', color='#1E9E55', lw=2 * sw), zorder=15)
                continue
            if k == 'exitsign': pol(o['poly'], '#1E9E55', ec='none', z=15) if fire else None; continue
            if k in ('ext', 'fire'): ax.add_patch(Circle((x, y), .2 if k == 'ext' else .28, fc=o['col'], ec='white', lw=.8 * sw, zorder=16)); continue
            if k in ('space', 'wcsign'): pol(o['poly'], 'none', ec='#1565C0', z=6, ls=':', lw=.8) if k == 'space' else pol(o['poly'], '#3A3D42', ec='none', z=17); continue
            if k == 'turn': ax.add_patch(Circle((x, y), .75, fc='none', ec='#1565C0', ls='--', lw=1 * sw, zorder=6)); continue
            if k == 'plant': ax.add_patch(Circle((x, y), .22, fc='#4F7A3A', ec='k', lw=.4, zorder=5)); continue
            if k == 'wheel': pol(o['poly'], 'none', ec='#1565C0', z=6, ls='--', lw=1.2); T(x, y, '휠', fs * .6, '#1565C0', 0); continue
            if k in ('wicket', 'sgate'): pol(o['poly'], o['col'], ec='none', z=14); continue
            if k in ('hood', 'queue'): pol(o['poly'], '#CFE8FF' if k == 'queue' else 'none', ec='#1565C0' if k == 'queue' else '#C2185B', z=3 if k == 'queue' else 7, ls='--', lw=1, alpha=.8); 
            else: pol(o['poly'], o['col'], ec='#C2185B' if (o.get('new') and num) else '#333', lw=(1.1 if (o.get('new') and num) else .5), z=5)
            if lab and k not in ('hood', 'shutter', 'hang', 'shopsign', 'chair', 'cbench', 'grab', 'sign', 'gate', 'urinal', 'screen', 'table', 'stall') and o['w'] * o['d'] > .1:
                t = NM.get(o['label'], SH(o)); 
                if t:
                    a = math.degrees(o['a']) % 180; a = a - 180 if a > 90 else a
                    if o['d'] > o['w'] * 1.3: a = a - 90 if a > 0 else a + 90
                    T(x, y, t, fs * (.5 if len(t) < 6 else .42), '#111', 0, z=9, rotation=a)
    else:
        for o in now: pol(o['poly'], '#D9A08F' if o.get('bad') else '#C9BCA6', z=5, ec='#C62828' if o.get('bad') else '#444', lw=1.2 if o.get('bad') else .5)
    for c in D['기둥']: ax.add_patch(Circle((c['x'], c['y']), .635 if now is not None else .33, fc='#6D6D6D', ec='k', lw=.6, zorder=8))
    if fire:
        for q in D['소방']['S']:
            if ins(*q['p']): ax.plot(*q['p'], 'x', ms=2.4 * sw, mew=.6 * sw, color='#D32F2F', zorder=8, alpha=.75)
        for q in D['소방']['D']:
            if ins(*q['p']): ax.plot(*q['p'], 'o', ms=3.4 * sw, mfc='none', mew=.8 * sw, color='#C27A00' if '열' in q['종류'] else '#1565C0', zorder=8)
    BUSY = [Polygon(o['poly']) for o in (D['objs'] if now is None else now) if (now is not None or not (o.get('wall') or o.get('ceil') or o['kind'] in ('guide', 'exitsign')))]; TAKEN = []
    def spot(q, w, h, pref):      # 글씨 상자(미터)가 가구를 가장 적게 가리는 자리
        from shapely.geometry import box as bx; x0, y0, x1, y1 = q.bounds; x0, x1, y0, y1 = max(x0, xr[0]), min(x1, xr[1]), max(y0, yr[0]), min(y1, yr[1]); nb = [b for b in BUSY if b.intersects(q)] + TAKEN; best = None; st = max(.2, math.sqrt(q.area) / 28); y = y0
        while y < y1:
            x = x0
            while x < x1:
                b = bx(x - w / 2, y - h / 2, x + w / 2, y + h / 2)
                if q.contains(Point(x, y)): c = sum(b.intersection(n).area * (5 if n in TAKEN else 1) for n in nb if n.intersects(b)) + b.difference(q).area * 1.5 + .002 * math.hypot(x - pref.x, y - pref.y); best = min(best, (c, x, y)) if best else (c, x, y)
                x += st
            y += st
        if best: TAKEN.append(bx(best[1] - w / 2, best[2] - h / 2, best[1] + w / 2, best[2] + h / 2))
        return best and best[1:]
    U_ = (xr[1] - xr[0]) / (ax.get_position().width * ax.figure.get_size_inches()[0]) / 72      # 글씨 1포인트 = 몇 m
    if num:      # 번호 자리를 먼저 잡아 이름이 피함
        for c in D['바뀐곳']: r_ = num * U_ * .95; TAKEN.append(Point(*c['pos']).buffer(r_))
    if names:
        for n, r in {**D['칸'], **D['코어']}.items():
            for i, q in enumerate(g_(r['poly'])):
                if q.area < 2 and r['kind'] != 'wc' or (n == '복도' and i): continue
                tx = r['이름'] if 'kind' in r and n in D['칸'] else ''; f0 = fs * (.92 if r['kind'] in ('shop', 'fnb', 'service', 'outdoor') else .62) if tx else fs * .58; ln = max(len(tx), 5) if tx else 5; p = NM.get('@' + n) or (spot(q, (sum(1 if ord(ch) > 255 else .58 for ch in tx) if tx else 3.4) * f0 * U_ * 1.05, 2.4 * f0 * U_, q.representative_point()) if r['kind'] != 'corridor' else None) or q.representative_point().coords[0]
                if r['kind'] == 'corridor':
                    for p in ((17.3, 18.5), (62.7, 18.5), (40, 64.3), (17, 48.2), (63, 48.2)): T(*p, '손님 길', fs * .7)
                elif n in D['코어']: T(*p, ('직원 EV' if '직원' in n else '화물 EV' if '화물' in n else '비상 EV' if '비상용' in n else '장애인\n화장실' if '장애인' in n else ('여자' if '여자' in n else '남자' if '남자' in n else '') + ('\n' if '화장실' in n else '') + CK[r['kind']] + (' ' + r['id'] if r['kind'] == 'stair' else '')), fs * .58, '#333', z=20)
                else: T(*p, r['이름'] + (f"\n{r['면적']:.0f}㎡" if r['면적'] > 15 else ''), fs * (.92 if r['kind'] in ('shop', 'fnb', 'service', 'outdoor') else .62), weight='bold')
        T(40, 34, '중정 (뚫림)', fs * 1.6, '#999', 0)
    if num:
        for c in D['바뀐곳']:
            if ins(*c['pos']): ax.text(*c['pos'], str(c['n']), fontsize=num, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True, bbox=dict(boxstyle='circle,pad=.2', fc='#C2185B', ec='white', lw=1.4))
    ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([]); [q.set_visible(False) for q in ax.spines.values()]
def SH(o):
    k = o['kind']; l = o['label']
    m = {'shelf': '포장 수납' if o.get('staff') else {'toy': '완구', }.get('', l.replace('벽', '').replace('곤도라', '진열')), 'counter': '주문대' if l[:3] == '주문대' else '계산대', 'fit': '휠 피팅' if '휠' in l else '피팅', 'isle': '진열', 'stage': '모형', 'playt': '놀이', 'rack': '선반', 'sofa': '벤치' if '벤치' in l else '소파', 'stroller': '유모차', 'stroller2': '유모차 2', 'book': '책장', 'mat': '블록 매트' if '블록' in l else '독서 매트', 'nurse': '넓은 수유칸' if '넓은' in l else '수유칸', 'change': '기저귀대', 'locker': '짐 보관함', 'desk': '안내대', 'pantry': '정수기·싱크', 'recy': '분리수거', 'bench': '벤치', 'banq': '붙박이', 'work': '작업대', 'sorting': '부품 분류', 'mirror': '', 'kidt': '놀이', 'showcase': '쇼케이스', 'basin': '낮은 세면' if '낮은' in l else '세면', 'case': '청소', 'bin': '밀폐함'}
    if k in m: return m[k]
    return l.split('(')[0].split('·')[0]
LEG = '진한 파랑 = 중정 쪽 유리 · 하늘색 선 = 매장 앞 유리(a26 그대로) · 검은 선 = 벽 · 주황 = 트인 입구 · 빨강 선 = 문 · 보라 = 승강기 문 · 분홍 테두리 = 바뀌거나 새로 넣은 것\n빨강 점 = 소화기(큰 점 = 소화전) · 노랑 점 = 주방용 소화기 · 초록 = 비상구 표시와 화살표 · 파랑 점선 = 휠체어 · 빨강 × = 물 뿌리개(스프링클러) · 동그라미 = 감지기 · 에스컬 옆 주황 = 방화문'
def save(fig, DIR, REV, n, dpi=60):
    os.makedirs(REV, exist_ok=True); fig.savefig(DIR + n, dpi=dpi); shutil.copy(DIR + n, REV + n); plt.close(fig)

# ==================== 두 층 그림 한 번에 ====================
import textwrap
from shapely.geometry import box as _b
RP = '/home/claude/factory-sim/'
def nowobjs(F):      # 지금 게임 가구(a26 json). 빨강 = 다른 가구와 겹치거나 벽에 5 cm 넘게 파묻힘(따로재기67_v21.py 결과)
    A = json.load(open(RP + f'lab/gpt/a26/src/layout20/floor-{F}.json')); T = json.load(open(RP + f'lab/gpt/in/{F}/도면/{F}_지금_v2.1_따로잰값.json'))['지금(a26)']; bad = set(q for p in T['겹침'] for q in p[:2]) | set(n.replace(' 의자', '') for n in T['그 의자']); L = []
    def ad(n, x, y, a, w, d): c, s_ = math.cos(a), math.sin(a); L.append(dict(poly=[(x + u * c - v * s_, y + u * s_ + v * c) for u, v in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))], bad=n in bad))
    for r in A['retail20']:
        for f in r['fixtures']: ad(f"{r['id']} {f[0]} {f[1]}", *f[2:7])
    for i, q in enumerate(A['support20']): ad(f"S{i} {q[0]} ({q[1]:.1f},{q[2]:.1f})", *q[1:6])
    for i, q in enumerate(A.get('niches20') or []): ad(f"N{i} {'화분' if q[0] == 4 else '창가 벤치'} ({q[1]:.1f},{q[2]:.1f})", *q[1:6])
    return L
def textcheck(fig, ax):
    fig.canvas.draw(); rn = fig.canvas.get_renderer(); T = []; X, Y = ax.get_xlim(), ax.get_ylim()
    for t in ax.texts:
        x, y = t.get_position()
        if t.get_text().strip() and X[0] <= x <= X[1] and Y[0] <= y <= Y[1]: p = t.get_bbox_patch(); T.append((t.get_text().replace('\n', ' '), (p.get_window_extent(rn) if p is not None and p.get_facecolor()[:3] != (1., 1., 1.) else t.get_window_extent(rn))))
    O = []
    for i, (a, b) in enumerate(T):
        for c, d in T[i + 1:]:
            w, h = min(b.x1, d.x1) - max(b.x0, d.x0), min(b.y1, d.y1) - max(b.y0, d.y0)
            if w > 0 and h > 0 and w * h > .1 * min(b.width * b.height, d.width * d.height): O.append([a[:16], c[:16]])
    return O
def sheets(F, ZM, BA, NM, ylo=-13):
    DIR = RP + f'lab/gpt/in/{F}/도면/'; REV = f'/home/claude/review/{F}_v2.1/'; D = json.load(open(DIR + f'{F}_v2.1_안.json')); C = json.load(open(DIR + f'{F}_v2.1_검사결과.json')); V = C['값']; now = nowobjs(F); ch = D['바뀐곳']; ov = {}; f_ = F[:-1] + '층'
    if F == "7F": ZM = ZM + [("수유실", "수유실 — 문에서 안 보이게", (12.5, 25), (-3, 8))]
    H = (79 - ylo) * .4 + 10.4; fig = plt.figure(figsize=(30, H)); h = (79 - ylo) * .4 / H; ax = fig.add_axes([.005, 1 - h - 1.2 / H, .99, h]); draw(ax, D, (2.5, 77.5), (ylo, 79), 15.5, 1.1, num=20, NM=NM); ov['전체'] = textcheck(fig, ax)
    fig.text(.5, 1 - .75 / H, f"{f_} v2.1 — {D['이름']}  · 위 = 북 · 사람 0명", ha='center', fontsize=33, weight='bold'); fig.text(.5, 8.25 / H, LEG, ha='center', fontsize=16, linespacing=1.5); fig.text(.03, 7.7 / H, '지금 게임(a26)에서 바뀐 곳', fontsize=27, weight='bold', color='#C2185B'); m = (len(ch) + 1) // 2
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .49, (7.25 - (i % m) * .8) / H, '\n    '.join(textwrap.wrap(f"{c['n']}. {c['t']}", 46)), fontsize=18.5, weight='bold', va='top', linespacing=1.2)
    k = lambda t: next(v for a, v in V.items() if a.startswith(t))[0]
    fig.text(.03, .3 / H, f"앉는 자리 {V['앉는 자리(층 전체)']}   |   계단까지 걸어서 가장 먼 곳 {k('가까운 계단')} m, 그 계단이 막히면 {k('두 번째 계단')} m   |   소화기까지 {k('소화기거리')} m   |   검사 {len(C['문제'])}가지, 문제 {sum(C['문제'].values())}건", fontsize=21, weight='bold', color='#1B5E20'); save(fig, DIR, REV, f'{F}_v2.1_전체.png', 62)
    for fn, t, xr, yr in ZM:
        W_, H_ = xr[1] - xr[0], yr[1] - yr[0]; w = 20; hh = w * H_ / W_ + 2.4; fig = plt.figure(figsize=(w, hh)); ax = fig.add_axes([.01, 1.3 / hh, .98, (hh - 2.4) / hh]); draw(ax, D, xr, yr, min(22, 20 * 20 / W_), 1.7, lab=1, num=22, fire=1, NM=NM); ov[fn] = textcheck(fig, ax)
        fig.suptitle(f'{f_} v2.1 확대 — {t}', fontsize=27, weight='bold', y=1 - .3 / hh); fig.text(.5, .2 / hh, LEG, ha='center', fontsize=11.5, linespacing=1.4); save(fig, DIR, REV, f'{F}_v2.1_확대_{fn}.png', 66)
    for n, xr, yr in BA:
        W_, H_ = xr[1] - xr[0], yr[1] - yr[0]; wide = W_ > 1.25 * H_
        if wide: p = 18 * H_ / W_; fh = 2 * (p + .8) + 1.3; fig = plt.figure(figsize=(18, fh)); bx = [[.01, (p + .8 + .2) / fh, .98, p / fh], [.01, .15 / fh, .98, p / fh]]
        else: p = 9.8 * H_ / W_; fh = p + 2.2; fig = plt.figure(figsize=(20, fh)); bx = [[.005, .15 / fh, .49, p / fh], [.505, .15 / fh, .49, p / fh]]
        for j in (0, 1): ax = fig.add_axes(bx[j]); draw(ax, D, xr, yr, min(20, 18 * 14 / W_), 1.6, lab=j, now=None if j else now, NM=NM); ax.set_title(('지금 게임 (a26) — 빨강 = 겹치거나 의자를 못 빼는 것', 'v2.1 도면')[j], fontsize=22, weight='bold', color=('#D32F2F', '#2E7D32')[j])
        fig.suptitle(f'{f_} {n} — 같은 자리 전·후', fontsize=29, weight='bold', y=1 - .25 / fh); save(fig, DIR, REV, f'{F}_v2.1_전후_{n}.png', 58)
    json.dump({a: b for a, b in ov.items()}, open(DIR + f'{F}_v2.1_글씨검사결과.json', 'w'), ensure_ascii=False, indent=1); print(F, '글씨 겹침', {a: len(b) for a, b in ov.items()}); [print('  ', a, b[:14]) for a, b in ov.items() if b]
