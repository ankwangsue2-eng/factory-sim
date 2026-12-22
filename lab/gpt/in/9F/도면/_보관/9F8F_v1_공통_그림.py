# 9·8층 v1 그림 — draw('9F'): 전체(번호) 1 + 확대 4 + 지금/v1 1 → 도면/ + /home/claude/review/NNF_v1/
import json, os, shutil, math, copy, textwrap
import numpy as np
from shapely.geometry import Polygon, box
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc, Ellipse
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
REPO = '/home/claude/factory-sim/'
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([pg(q) for q in p])
FILL = dict(app='#E3ECF1', it='#E4E6F3', real='#F6E9DC', furn='#F3E6D2', bed='#F1E3E6', kit='#E6EFDD', staff='#E3E6EA', rest='#DDE3EE', store='#D5D9DE', wc='#9FD3D8', corridor='#FBF6E4', bridge='#DCEBF5')
LP = {'N': (30.9, 73.2), 'M': (12.0, 53.95), 'L': (9.1, 36.85), 'S9': (10.6, 16.9), 'S8': (10.2, 19.35), 'staff서': (10.4, 60.85), 'staff동': (69.4, 61.95), 'rest서': (7.05, 69.3), 'rest동': (72.95, 69.3), 'cor': (13.5, 47.6)}
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30, **k): ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.08, bbox=dict(fc='white', ec='none', alpha=.85, pad=.4) if bg else None, **k)
def P_(ax, g, fc, ec='#333', lw=.8, z=1, **k):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms): ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **k))
SH = {'count': '계산대', 'talk': '상담', 'talk3': '상담', 'recy': '분리수거', 'bench3': '벤치', 'sofa3': '소파', 'sofa2': '소파', 'podium': '전시 단', 'work': '작업대', 'dine': '식탁', 'desk': '책상', 'bed': '침대', 'bed1': '침대', 'fit': '옷 입어\n보는 칸', 'stage': '전시 단\n(화분)', 'tvst': 'TV', 'arm': '의자', 'table': '탁자', 'sink': '', 'window': '앞 진열', 'part': ''}
class Pl:
    def __init__(s, F):
        s.F = F; s.dir = f'{REPO}lab/gpt/in/{F}/도면/'; s.rev = f'/home/claude/review/{F}_v1/'; os.makedirs(s.rev, exist_ok=True); s.D = json.load(open(f'{s.dir}{F}_v1_안.json')); s.C = json.load(open(f'{s.dir}{F}_v1_검사결과.json')); s.A = json.load(open(f'{REPO}lab/gpt/a26/src/layout20/floor-{F}.json'))
        rc = lambda x, y, a, w, d: translate(rotate(box(-w / 2, -d / 2, w / 2, d / 2), a, origin=(0, 0), use_radians=True), x, y)
        s.now = [(rc(*f[2:7]), f[1], 0) for r in s.A['retail20'] for f in r['fixtures']] + [(rc(*q[1:6]), q[0], 1) for q in s.A['support20']]
    def lab(s, n, r):
        k = r['kind']; x = pg(r['poly']).centroid.x; m = x > 40
        if k in ('staff', 'rest'): return LP[k + ('동' if m else '서')], ('직원 뒷방' if k == 'staff' else '직원\n짧은 휴게')
        if k == 'corridor': x, y = LP['cor']; return ((80 - x if m else x), y), '손님 길'
        if k == 'bridge': return ((40, 63.7), '아치 다리 15 m (걷는 폭 3 m)') if n == '아치 다리' else ((40, 26), '중정 다리 40 m (걷는 폭 3 m + 서서 보는 띠)')
        if k in ('store', 'wc'): p = pg(r['poly']).representative_point(); return (p.x, p.y), ('창고' if k == 'store' else '장애인\n화장실')
        b = pg(r['poly']).bounds; key = 'N' if b[1] > 65 else 'M' if b[1] > 48 else 'L' if b[1] > 30 else 'S9' if s.F == '9F' else 'S8'; x, y = LP[key]; nm, sub = n.split('('); return ((80 - x if m else x), y), f"{nm}\n{sub[:-1]} {round(r['면적'])}㎡"
    def plan(s, ax, xr, yr, fs, sw=1, flab=False, num=0, fire=False, now=False, names=True, extra=None):
        D = s.D; ins = lambda x, y: xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1]; P_(ax, unary_union([pg(p) for p in D['판']]), '#8A8A8A', 'none', z=.4)
        for n, c in D['코어'].items(): P_(ax, pg(c['poly']), {'hall': '#F6E3BC', 'wc': '#9FD3D8', 'stair': '#C9C9C9', 'esc': '#C5D3DC'}.get(c['kind'], '#B4B4B4'))
        for n, r in D['칸'].items(): P_(ax, pg(r['poly']), FILL[r['kind']], 'none', z=1.1)
        for x in (15, 61):
            for k in range(2):
                ax.add_patch(Rectangle((x + .2 + k * 1.9, 32.6), 1.7, 11.8, fc='#8FA3B0', ec='#333', lw=.8, zorder=2))
                for j in range(1, 24): ax.plot([x + .35 + k * 1.9, x + 1.75 + k * 1.9], [32.6 + j * .49] * 2, color='#5C6F7B', lw=.6, zorder=2.1)
        if not now:
            for n, p in D['배관칸'].items(): P_(ax, pg(p['poly']), '#9A9A9A', z=2, hatch='xx')
        if fire:
            for q in D['비움']:
                if '3 m' in q['name'] or '1.5 m' in q['name']: b = q['box']; ax.add_patch(Rectangle(b[:2], b[2] - b[0], b[3] - b[1], fc='#FFF3A0', ec='none', alpha=.55, zorder=1.5))
        if now:
            for g, k, bk in s.now:
                P_(ax, g, '#E57373' if bk else {'세탁건조탑': '#90A4AE', '냉장고줄': '#C9D6DC', 'TV벽': '#2F3A44', '계산대': '#B58D62'}.get(k, '#D3C09C'), lw=.5, z=4, alpha=.85)
                if flab and g.area > .45 and not bk and ins(g.centroid.x, g.centroid.y): T(ax, g.centroid.x, g.centroid.y, k.split('(')[0].replace('세탁건조탑', '세탁').replace('냉장고줄', '냉장고')[:5], fs * .42, '#222', 'normal', bg=False, z=9)
        else:
            for o in D['objs']:
                g = Polygon(o['poly']); cx, cy = g.centroid.x, g.centroid.y; k = o['kind']; x0, y0, x1, y1 = o['box']; w, h = x1 - x0, y1 - y0
                if not ins(cx, cy): continue
                if k in ('chair', 'stool', 'table_r', 'plant'): ax.add_patch(Circle((cx, cy), min(w, h) / 2, fc='#4F7A3A' if k == 'plant' else o['col'], ec='k', lw=.4, zorder=5.2))
                elif k == 'turn': ax.add_patch(Circle((cx, cy), .75, fc='none', ec='#1565C0', lw=.8 * sw, ls='--', zorder=5))
                elif k in ('ext', 'fire'): P_(ax, g, o['col'], lw=.5, z=14); ax.add_patch(Circle((cx, cy), .16 if k == 'ext' else .24, fc=o['col'], ec='white', lw=.6, zorder=14.1))
                elif k in ('exitsign', 'guide'): P_(ax, g, '#1E9E55', 'none', z=14)
                elif k == 'shopsign':      # 입구 선 바깥으로 살짝 띄워 그림
                    rg = pg(D['칸'][o['room']]['poly']); v = (0, 1) if w > h else (1, 0); q = (cx + v[0] * .3, cy + v[1] * .3); from_in = rg.contains(__import__('shapely').geometry.Point(q)); m_ = -.16 if from_in else .16
                    if flab: P_(ax, translate(g, v[0] * m_, v[1] * m_), '#C2185B', 'none', z=12.5)
                elif k == 'hang': P_(ax, g.buffer(.06), '#6A1B9A', 'white', lw=.5, z=14)
                elif k == 'rug': P_(ax, g, o['col'], '#A89C84', lw=.6, z=3, ls='--')
                elif k in ('toilet', 'stall'): P_(ax, g, '#EFEBE3', '#555', lw=.5, z=4.5); ax.add_patch(Ellipse((cx + (.4 if o['fv'][0] < 0 else -.4) * (k == 'stall'), cy), .5, .34, fc='white', ec='#555', lw=.5, zorder=4.6))
                else:
                    hl = o.get('new') and num; P_(ax, g, o['col'], '#C2185B' if hl else '#222', lw=(1.3 if hl else .5) * sw, z=5.1 if o.get('on') else 4.5)
                    if k in ('bed', 'bed1'):      # 베개
                        a, b, c, d = [np.array(p) for p in o['poly']]; v = np.array(o['fv']); q = [a + (b - a) * .12 + v * .12, a + (b - a) * .88 + v * .12, a + (b - a) * .88 + v * .5, a + (b - a) * .12 + v * .5]; ax.add_patch(MP(q, closed=True, fc='white', ec='#777', lw=.5, zorder=4.7))
                if flab and k not in ('ext', 'fire', 'exitsign', 'guide', 'sign', 'turn', 'chair', 'stool', 'plant', 'rug', 'grab', 'urinal', 'screen', 'toilet', 'stall', 'shopsign', 'hang', 'table_r', 'night', 'ctable') and o.get('src') != 'wc13' and g.area > .2:
                    t = SH.get(k, (o.get('what') or '').split('(')[0]) if k not in ('dine',) else '식탁'
                    if k in ('count',): t = '계산대'
                    if k == 'tv': t = 'TV'
                    if t:
                        ang = math.degrees(math.atan2(-o['fv'][0], o['fv'][1])) % 180; L = math.dist(o['poly'][0], o['poly'][1]); d = math.dist(o['poly'][1], o['poly'][2]); ang = ang if L >= d or k in ('bed', 'bed1') else ang + 90; ang = (ang + 90) % 180 - 90 if abs((ang + 90) % 180 - 90) > 1 else 0
                        T(ax, cx, cy, t, fs * (.5 if len(t) < 5 else .42), 'white' if o['col'] in ('#2F3A44', '#8A6243') else '#111', 'normal', bg=False, z=9, rotation=0 if k in ('stage', 'fit') else ang, rotation_mode='anchor')
        for w in D['walls']:
            if w['kind'] == 'door': continue
            if now and ('배관 벽' in w['label'] or w['kind'] == 'glass_fire'): continue
            xs, ys = zip(*(w.get('pts') or [w['a'], w['b']])); c, l, st = {'glass_court': ('#1565C0', 4, '-'), 'glass_leg': ('#7FA6CF', 4, '-'), 'edge_south': ('#6E6E6E', 6, '-'), 'glass_shop': ('#42A5F5', 3, '-'), 'wall_ext': ('#6E6E6E', 6, '-'), 'rail': ('#1565C0', 3, '-'), 'glass_fire': ('#E65100', 4, '-')}.get(w['kind'], ('#111', 1.6, '-')); ax.plot(xs, ys, color=c, lw=l * sw, solid_capstyle='butt', zorder=11, ls=st)
        for w in D['walls'] + (extra or []):
            if w['kind'] != 'door' or (now and w.get('new') and w['typ'] in ('bridge', 'pipe', 'open', 'wicket')): continue
            (ax_, ay), (bx, by) = w['a'], w['b']; ax.plot([ax_, bx], [ay, by], color='#FFB74D' if w['typ'] == 'open' else '#8E24AA' if w['typ'] == 'bridge' else '#D32F2F', lw=4 * sw, solid_capstyle='butt', zorder=13)
            if w.get('pocket'): ax.plot(*zip(*w['pocket']), color='#D32F2F', lw=1.4 * sw, ls=':', zorder=13)
            if w.get('sv'):
                r = w['w'] / 2 if w['double'] else w['w']
                for hh, o_ in ([(w['a'], w['b'])] if not w['double'] else [(w['a'], w['b']), (w['b'], w['a'])]):
                    a0 = math.degrees(math.atan2(o_[1] - hh[1], o_[0] - hh[0])) % 360; a1 = math.degrees(math.atan2(w['sv'][1], w['sv'][0])) % 360; t1, t2 = (a0, a1) if (a1 - a0) % 360 < 180 else (a1, a0); ax.add_patch(Arc(hh, 2 * r, 2 * r, theta1=t1, theta2=t2, color='#D32F2F', lw=1 * sw, ls='--', zorder=13))
        if now:
            for d in s.A['doors']:
                if d[4] == 'open': x, y = d[0] - 260, 18 - d[1]; c, q = math.cos(d[2]) * d[3] / 2, math.sin(d[2]) * d[3] / 2; ax.plot([x - c, x + c], [y - q, y + q], color='#FFB74D', lw=4 * sw, solid_capstyle='butt', zorder=13)
        if fire:
            for key, st in (('S', dict(marker='x', ms=2.6 * sw, mew=.8, color='#D32F2F')), ('D', dict(marker='o', ms=3.4 * sw, mfc='none', mew=.9, color='#1565C0'))):
                for q in D['소방'][key]:
                    if ins(*q['p']): ax.plot(*q['p'], ls='', zorder=8, **st)
        if not now:
            for q in D['소방']['셔터']: ax.plot(*zip(*q['line']), color='#8E24AA', lw=1.6 * sw, ls=(0, (4, 2)), zorder=12)
        if fire:
            for q in D['소방']['비상조명']:
                if ins(*q['p']): ax.add_patch(Rectangle((q['p'][0] - .1, q['p'][1] + .22), .2, .12, fc='#FDD835', ec='#555', lw=.5, zorder=8))
            for q in D['소방']['시각경보기']:
                if ins(*q['p']): ax.plot(*q['p'], marker='^', ms=5 * sw, color='#EF6C00', mec='white', mew=.5, zorder=14, ls='')
        if names:
            for n, r in D['칸'].items():
                (x, y), t = s.lab(n, r)
                if ins(x, y): T(ax, x, y, t, fs * (.62 if r['kind'] in ('wc', 'store', 'rest', 'staff') else .92))
            for n, c in D['코어'].items():
                p = pg(c['poly']).representative_point(); x, y = p.x, p.y; k = c['kind']
                if k == 'hall': x, y = (27.6, 71.2) if x < 40 else (52.4, 71.2)
                if k == 'wc': y = 66.35
                t = {'stair': '계단 ' + c['id'], 'vest': '비상\n승강장' if '승강장' in n else '부속실', 'esc': '에스컬\n레이터', 'shaft': '배관', 'wc': n[:2] + '\n화장실', 'hall': 'EV 홀', 'ev': '직원 EV' if '직원' in n else '화물 EV' if '화물' in n else '비상용\nEV' if '비상' in n else '고객 EV'}[k]
                if ins(x, y): T(ax, x, y, t, fs * .56, '#222', 'normal', bg=k in ('hall', 'wc', 'esc'))
            if ins(40, 45): T(ax, 40, 45, '중정 (뚫림)', fs * 1.4, '#999', bg=False)
            if ins(40, 71): T(ax, 40, 71, '아치 (바깥, 뚫림)', fs * 1.1, '#999', bg=False)
        if num:
            for ch in D['바뀐곳']:
                if ins(*ch['pos']): ax.text(*ch['pos'], str(ch['n']), fontsize=num, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True, bbox=dict(boxstyle='circle,pad=.22', fc='#C2185B', ec='white', lw=1.4))
        ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
        for q in ax.spines.values(): q.set_visible(False)
    def save(s, fig, n, dpi): fig.savefig(s.dir + n, dpi=dpi); shutil.copy(s.dir + n, s.rev + n); plt.close(fig)
LEG = '파랑 = 중정 쪽 유리 난간(지금 그대로) · 흐린 파랑 = 말발굽 비스듬한 다리 안쪽(지금 그대로, 새 유리 없음) · 하늘 = 매장 앞 유리 · 회색 굵은 선 = 막힌 벽\n주황 = 트인 입구 · 빨강 선 = 문(점선 = 열리는 쪽) · 빨강 큰 점 = 소화전 · 작은 점 = 소화기 · 초록 = 유도등 · 자주색 띠 = 매장 간판 · 보라 = 불나면 내려오는 셔터·매단 안내판 · 분홍 테두리 = 새로 넣은 것'
def draw(F):
    s = Pl(F); D, C = s.D, s.C; ylo = 13.2 if F == '9F' else 4; V = C['값']; ch = D['바뀐곳']; H = (79 - ylo) * .4 + 8.6
    fig = plt.figure(figsize=(30, H)); pl = (79 - ylo) * .4 / H; ax = fig.add_axes([.005, 1 - pl - 1.3 / H, .99, pl]); s.plan(ax, (2.5, 77.5), (ylo, 79), 17.5, 1.1, num=21)
    f = lambda inch: inch / H
    fig.text(.5, 1 - f(.75), D['제목'] + '  · 위 = 북 · 사람 0명', ha='center', fontsize=34, weight='bold'); fig.text(.5, f(6.35), LEG, ha='center', fontsize=17, linespacing=1.5); fig.text(.03, f(5.85), '지금 게임(a26)에서 바뀐 곳', fontsize=27, weight='bold', color='#C2185B')
    m = (len(ch) + 1) // 2
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .5, f(5.35 - (i % m) * .82), '\n    '.join(textwrap.wrap(f"{c['n']}. {c['t']}", 44)), fontsize=19.5, weight='bold', va='top', linespacing=1.25)
    fig.text(.03, f(.55), f"앉는 자리 손님 {V['자리'] - V['직원 자리']} · 직원 {V['직원 자리']}   |   계단까지 걸어서 가장 먼 곳 {V['가까운 계단까지 걸어서 가장 먼(m)']} m, 그 계단이 막히면 {V['그 계단이 막혔을 때 둘째 계단까지(m)']} m   |   소화기까지 {V['소화기까지 걸어서 가장 먼(m)']} m   |   검사 {len(C['문제'])}가지, 문제 {C['합계']}건", fontsize=21, weight='bold', color='#1B5E20'); s.save(fig, f'{F}_v1_전체.png', 66)
    top = 32.6
    Z = [('서쪽', '서쪽 매장 2곳 · 뒷방', (3.6, 20.4), (31, 63)), ('동쪽', '동쪽 매장 2곳 · 뒷방', (59.6, 76.4), (31, 63))] + ([('남서', '삼성스토어 · 중정 다리 끝', (3.4, 24), (15, 30.6)), ('남동', 'LG베스트샵 · 중정 다리 끝', (56, 76.6), (15, 30.6))] if F == '9F' else [('남서', 'OAKSTEDT 가구', (3.4, 32), (5.6, 27.4)), ('남동', 'KILNMERE 그릇', (48, 76.6), (5.6, 27.4))]) + [('북쪽', '북쪽 좁은 매장 2곳 · EV 홀 · 아치 다리', (22.6, 57.4), (60.2, 78.4)), ('북쪽끝', '화장실 · 짧은 휴게 (왼쪽 = 서, 오른쪽 = 동)', None, None)]
    for fn, t, xr, yr in Z:
        if xr is None:
            fig = plt.figure(figsize=(22, 11.6))
            for j, x in enumerate(((3.6, 23.4), (56.6, 76.4))): s.plan(fig.add_axes([.005 + j * .5, .09, .49, .85]), x, (62.4, 76.8), 15, 1.6, flab=True, num=20, fire=True)
        else:
            k = 17 / (xr[1] - xr[0]) if xr[1] - xr[0] < 17 else 24 / (xr[1] - xr[0]) if xr[1] - xr[0] < 30 else 30 / (xr[1] - xr[0]); w = (xr[1] - xr[0]) * k; h = (yr[1] - yr[0]) * k; fig = plt.figure(figsize=(w + .3, h + 2.6)); s.plan(fig.add_axes([.01, 1.5 / (h + 2.6), .98, h / (h + 2.6)]), xr, yr, 21 if k > .95 else 19 if k > .8 else 21, 1.7, flab=True, num=24, fire=True)
        hh = fig.get_size_inches()[1]; fig.suptitle(f'{F[:-1]}층 v1 확대 — {t}', fontsize=26, weight='bold', y=1 - .35 / hh); fig.text(.5, .25 / hh, LEG + '\n노랑 바닥 = 비워 두는 곳 · 빨강 × = 스프링클러 · 파랑 ○ = 연기 감지기 · 노랑 네모 = 비상조명 · 주황 세모 = 시각경보기 · 빨강 점선 직선 = 미닫이 문짝 자리', ha='center', fontsize=11 if fig.get_size_inches()[0] < 19 else 13.5, linespacing=1.4); s.save(fig, f'{F}_v1_확대_{fn}.png', 64)
    NB = {'9F': [('KELVARA', (7.6, 15), (48.6, 60), 20), ('ORBYNEX', (46.8, 51.4), (64.8, 78), 20), ('LG베스트샵', (57.6, 76.4), (15, 24.6), 17)], '8F': [('HERVINOX', (46.8, 51.4), (64.8, 78), 20), ('OAKSTEDT', (3.4, 31.6), (5.6, 25), 15), ('BRYNKELD', (3.6, 12.6), (31, 46.4), 18)]}[F]
    for n, xr, yr, fs in NB:
        W, H = xr[1] - xr[0], yr[1] - yr[0]; wide = W > H; fig = plt.figure(figsize=(18, 18 * H / W * 2 + 3) if wide else (20, 9.6 * H / W + 1.8) if H / W < 2 else (15, 7.2 * H / W * .95 + 1.8)); fh = fig.get_size_inches()[1]
        for j in (0, 1):
            ph = (fh - 1.2) / (2 if wide else 1) - .7; ax = fig.add_axes([.01, ((1 - j) * (ph + .7) + .1) / fh, .98, ph / fh] if wide else [.01 + j * .5, .1 / fh, .48, ph / fh]); s.plan(ax, xr, yr, fs, 1.6, flab=True, now=not j); ax.set_title(('지금 게임 (a26)', 'v1 도면')[j], fontsize=28, weight='bold', color=('#D32F2F', '#2E7D32')[j])
        fig.suptitle(f'{F[:-1]}층 {n} — 같은 자리 전·후', fontsize=30, weight='bold', y=1 - .3 / fh); s.save(fig, f'{F}_v1_전후_{n}.png', 58)

def choice():
    """고를 것 1(9·8층 같음): 화물 엘리베이터 앞을 직원 칸으로 막을까"""
    for F in ('9F', '8F'):
        s = Pl(F); fig = plt.figure(figsize=(16, 24)); D0 = copy.deepcopy(s.D)
        for j in (0, 1):
            s.D = copy.deepcopy(D0); ex = []
            if j:
                s.D['objs'] = [o for o in s.D['objs'] if not (o['kind'] == 'work' and o['room'] == '직원 뒷방(서)')]
                s.D['walls'] = [w for w in s.D['walls'] if not (w['kind'] == 'wall' and abs(w['a'][1] - 62.6) < .02 and abs(w['b'][1] - 62.6) < .02 and 7.9 < min(w['a'][0], w['b'][0]) and max(w['a'][0], w['b'][0]) < 9.1)]
                s.D['walls'] += [dict(kind='wall', a=[9.4, 62.6], b=[9.4, 63.2], label=''), dict(kind='wall', a=[9.4, 65.0], b=[9.4, 65.6], label=''), dict(kind='wall', a=[9.0, 62.6], b=[9.4, 62.6], label='')]; ex = [dict(kind='door', typ='card', a=[9.4, 63.2], b=[9.4, 65.0], w=1.8, double=True, sv=(-1, 0))]
            ax = fig.add_axes([.02, .5 - j * .465, .96, .39])
            s.plan(ax, (3.6, 20.4), (58.9, 67.6), 24, 2.2, flab=True, extra=ex, names=True)
            if j: ax.add_patch(Rectangle((8.03, 62.62), 1.35, 2.96, fc='#C9D3E0', ec='none', zorder=1.6)); ax.add_patch(Rectangle((7.98, 62.4), 1.0, .4, fc='#C9D3E0', ec='none', zorder=12)); T(ax, 8.72, 64.1, '화물\n앞칸', 19)
            T(ax, 14.6, 63.8, '손님 길', 24)
            ax.set_title(('가 — 지금 그대로 (v1)', '나 — 앞을 벽·문으로 막아 직원 칸으로')[j], fontsize=32, weight='bold', color=('#2E7D32', '#C2185B')[j])
            fig.text(.5, .478 - j * .465, ('짐수레가 내리면 바로 손님 길. 벽은 하나도 안 바뀜', '짐수레는 직원 뒷방으로 바로 들어감. 손님 길 끝이 1.4 m 짧아지고 벽·문이 새로 생김')[j], ha='center', fontsize=21, weight='bold')
        s.D = D0; fig.suptitle(f'{F[:-1]}층 고를 것 1 — 화물 엘리베이터 앞을 막을까요? (동쪽도 똑같이)', fontsize=29, weight='bold', y=.975); s.save(fig, f'{F}_v1_고를것1_화물EV앞.png', 62)
