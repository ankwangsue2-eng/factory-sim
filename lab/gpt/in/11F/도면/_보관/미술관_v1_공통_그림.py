# 11·12층 미술관 v1 그림(두 층 공통): 층 전체 1장 + 확대 3장(서쪽·동쪽·북쪽) + 광수가 고를 것 전·후. 글씨 겹침을 재서 글씨검사결과.json에 남김
import json, os, math, shutil, textwrap
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, PathPatch, Arc, Ellipse
from matplotlib.path import Path
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
IN = '/home/claude/factory-sim/lab/gpt/in/'
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q).buffer(0) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(gal='#EBDCF3', media='#D3DAF2', cafe='#FCE3C8', shop='#FBEBB0', store='#D9D9D0', rest='#DDEBDD', wc='#9FD3D8', evhall='#F6D7A7', corridor='#FBF6E2', bridge='#FBF6E2', lounge='#D6EDC8')
LAB = {11: {'미디어아트관': (12.6, 58.2, '② 미디어아트관 {a}㎡\n영상 벽 · 10석 + 휠체어 1\n11·12층 통'), '작은 전시실 1(서)': (6.3, 41.7, '① 작은 전시실 1\n조선 사람들의 하루\n25점 · {a}㎡'), '작은 전시실 3(동)': (73.6, 40.9, '⑤ 작은 전시실 3\n모네와 인상파\n8점 · {a}㎡'), '큰 전시실(동)': (66.3, 58.6, '⑥ 큰 전시실 {a}㎡\n우리 강산 11 + 소장 17'),
            '아트 카페': (30.75, 66.55, '아트 카페'), '아트숍': (49.35, 67.2, '아트숍\n{a}㎡'), '앞 화장실(서)': (10.6, 34.4, '앞 화장실'), '앞 화장실(동)': (69.4, 34.4, '앞 화장실'), '직원 휴게(서)': (7.05, 69.0, '직원\n휴게'), '직원 휴게(동)': (72.95, 69.0, '직원\n휴게'),
            '장애인·가족 화장실 1(서)': (15.25, 62.35, '장애인·\n가족 화장실'), '장애인·가족 화장실 2(동)': (64.75, 62.35, '장애인·\n가족 화장실'), '직원 EV 홀(서)': (5.9, 60.6, '직원\nEV 홀'), '직원 EV 홀(동)': (74.1, 60.6, '직원\nEV 홀'), '서쪽 복도': (23.0, 64.4, '서쪽 복도'), '동쪽 복도': (57.0, 64.4, '동쪽 복도'), '아치 다리': (36.2, 63.7, '아치 다리')},
       12: {'작은 전시실 2(서)': (6.4, 42.9, '③ 작은 전시실 2\n반 고흐의 방\n7점 · {a}㎡'), '작품 수장고': (70.4, 38.3, '작품 수장고\n{a}㎡(직원)'), '빛 전시실(서)': (31.3, 70.0, '④ 빛\n전시실(서)\n3점 {a}㎡'), '빛 전시실(동)': (48.7, 70.0, '⑧ 빛\n전시실(동)\n3점 {a}㎡'), '회랑 전시실(동)': (66.9, 59.45, '⑦ 회랑 전시실 {a}㎡ · 8 + 소장 15점'),
            '벤치 쉼터(서)': (17.0, 42.55, '벤치 쉼터\n15석 + 휠 1'), '벤치 쉼터(동)': (63.0, 42.55, '벤치 쉼터\n15석 + 휠 1'), '직원 휴게(서)': (7.05, 69.0, '직원\n휴게'), '직원 휴게(동)': (72.95, 69.0, '직원\n휴게'), '장애인·가족 화장실 1(서)': (15.25, 62.35, '장애인·\n가족 화장실'), '장애인·가족 화장실 2(동)': (64.75, 62.35, '장애인·\n가족 화장실'),
            '직원 EV 홀(서)': (5.9, 60.6, '직원\nEV 홀'), '직원 EV 홀(동)': (74.1, 60.6, '직원\nEV 홀'), '서쪽 복도': (23.0, 64.4, '서쪽 복도'), '동쪽 복도': (57.0, 64.4, '동쪽 복도')}}
CORE = {'계단': '피난\n계단 {i}', '부속실': '부속실', '비상 승강장': '비상\n승강장', '비상용 EV': '비상용\nEV', '화물 EV': '화물 EV\n(작품)', '직원 EV': '직원 EV', '여자 화장실': '여자\n화장실', '남자 화장실': '남자\n화장실', '설비': '샤프트', '서쪽 EV 홀': '서쪽\nEV 홀', '동쪽 EV 홀': '동쪽\nEV 홀', '에스컬': '에스컬레이터\n(11층이 끝)'}
SHORT = {'매표대': '표', '안내대': '안내대', '물품 보관함': '보관함', '휠체어·유아차': '휠체어 대여', '주문·계산': '카운터', '개수대': '개수대', '도록 책장': '도록', '엽서·포스터대': '엽서', '소품 진열대': '소품', '계산대': '계산대', '영상 보는': '긴 의자 5인', '끌어내는': '걸이 레일', '작품 상자': '상자 선반', '작업대': '작업대', '항온': '항온항습', '도록 보는': '도록 탁자', '안 계단': '', '영상 벽': '영상 벽', '작은 냉장고': '냉장', '2인 소파': '소파', '분리수거': '', '정수기': '', '아래 미디어': '내려다보는 벤치', '아치 벽': ''}
def plan(ax, D, fs, sw, xr, yr, nums=True, small=False, fire=False, TX=None, numfs=13):
    F = D['층']; ins = lambda x, y: xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1]
    def fil(g, fc, ec='#333', lw=.7, z=1, **k):
        for q in (g.geoms if hasattr(g, 'geoms') else [g]):
            v, c = [], []
            for r in [q.exterior] + list(q.interiors): p = list(r.coords); v += p; c += [Path.MOVETO] + [Path.LINETO] * (len(p) - 2) + [Path.CLOSEPOLY]
            ax.add_patch(PathPatch(Path(v, c), fc=fc, ec=ec, lw=lw, zorder=z, **k))
    def T(x, y, s, f, c='#0D2A4A', w='bold', z=30, bg=.82, rot=0):
        if s and ins(x, y):
            t = ax.text(x, y, s, fontsize=f, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.05, rotation=rot, bbox=dict(fc='white', ec='none', alpha=bg, pad=.25) if bg else None)
            if TX is not None: TX.append(t)
    y0 = min(p[1] for q in D['판'] for p in q)
    for x in (4, 60): ax.add_patch(Rectangle((x, y0 - 3), 16, 3, fc='#E4E0D6', ec='#9A968C', hatch='///', lw=.8, zorder=0)); T(x + 8, y0 - 1.5, '경사 지붕(사람 못 감)', fs * .7, '#555', 'normal')
    for p in D['판']: fil(Polygon(p), '#8A8A8A', 'none', z=.4)
    for n, c in D['코어'].items(): fil(pg(c['poly']), dict(hall='#F3E3C3', wc='#9FD3D8', stair='#C9C9C9', esc='#CDBFA5').get(c['kind'], '#B4B4B4'))
    for n, r in D['칸'].items():
        g = pg(r['poly'])
        for h in r.get('구멍', []): g = g.difference(Polygon(h))
        fil(g, FILL[r['kind']], z=1.2)
    for n, p in D['뚫린곳'].items(): fil(pg(p), '#FFFFFF', '#1565C0', 1.2, 1.5, hatch='..')
    for p in D['배관칸'].values(): fil(pg(p['poly']), '#9A9A9A', '#444', .7, 3, hatch='xx')
    for s in D['안계단']:
        for q in s['fl']:
            ax.add_patch(Rectangle((q[0], q[1]), q[2] - q[0], q[3] - q[1], fc='#D9CDEB', ec='#5B3A8C', lw=1, zorder=5))
            for i in range(1, 11): ax.plot([q[0], q[2]], [q[1] + i * .27] * 2, color='#5B3A8C', lw=.5, zorder=5.1)
        q = s['land']; ax.add_patch(Rectangle((q[0], q[1]), q[2] - q[0], q[3] - q[1], fc='#C3AEE2', ec='#5B3A8C', lw=1, zorder=5))
        ar = [((8.8, 53.3), (8.8, 60.2))] if '서' in s['name'] else [((66.7, 51.6), (66.7, 54.2)), ((68.3, 54.2), (68.3, 51.6))]
        for a, b in ar: ax.annotate('', xy=b, xytext=a, arrowprops=dict(arrowstyle='-|>', color='#4A148C', lw=1.8 * sw, mutation_scale=13 * sw), zorder=9)
        if '서' in s['name']: T(8.8, 56.8, '안 계단\n(→ 오름)'.replace('→', '화살표 ='), fs * .5, '#4A148C')
        else: T(67.5, 55.1, '안 계단\n(화살표 = 오름)', fs * .5, '#4A148C')
    for o in D['objs']:
        x0, y0_, x1, y1 = o['box']; k = o['kind']; cx, cy = (x0 + x1) / 2, (y0_ + y1) / 2; w, h = x1 - x0, y1 - y0_
        if k in ('chair', 'stool'): ax.add_patch(Circle((cx, cy), min(w, h) / 2, fc=o['col'], ec='k', lw=.3, zorder=6))
        elif k in ('plant',): ax.add_patch(Circle((cx, cy), min(w, h) / 2, fc='#4F7A3A', ec='#20401A', lw=.6, zorder=6))
        elif k == 'column': ax.add_patch(Circle((cx, cy), w / 2, fc='#C9A577', ec='k', lw=.6, zorder=6)); ax.add_patch(Circle((cx, cy), .32, fc='#777', ec='k', lw=.6, zorder=6.1))
        elif k == 'sculpt': ax.add_patch(Circle((cx, cy), .3, fc='#B99764', ec='k', lw=.8, zorder=7)); 
        elif k == 'wheel':
            ax.add_patch(Rectangle((x0, y0_), w, h, fc='white', ec=BLUE, lw=.9 * sw, ls='--', zorder=5.5)); T(cx, cy, '휠', fs * .5, BLUE, bg=0)
        elif k == 'line': ax.add_patch(Rectangle((x0, y0_), w, h, fc='#FFF3B0', ec='#B08900', lw=.8 * sw, ls='--', zorder=4))
        elif k == 'turn': ax.add_patch(Circle((cx, cy), w / 2, fc='none', ec=BLUE, lw=.8 * sw, ls='--', zorder=6))
        elif k == 'toilet': ax.add_patch(Ellipse((cx, cy), w, h, fc='white', ec='#444', lw=.7, zorder=6))
        elif k == 'stall':
            ax.add_patch(Rectangle((x0, y0_), w, h, fc='#EFEBE3', ec='#555', lw=.6, zorder=4.5)); s_ = {'W': 1, 'E': -1}.get(o['face'], 0); ax.add_patch(Ellipse((cx + .35 * s_, cy), .55, .36, fc='white', ec='#555', lw=.5, zorder=4.6))
        elif k == 'fire': ax.add_patch(Rectangle((x0, y0_), w, h, fc='#C8102E', ec='k', lw=.5, zorder=14)); ax.add_patch(Circle((cx, cy), .16, fc='#C8102E', ec='white', lw=.8, zorder=14.1))
        elif k in ('exitsign', 'guide'): ax.add_patch(Rectangle((x0, y0_), w, h, fc='#1E9E55', ec='none', zorder=13.5))
        elif k in ('art', 'screenm'):
            ax.add_patch(Rectangle((x0, y0_), w, h, fc='#7B1FA2', ec='#7B1FA2', lw=2.2 * sw, zorder=13))
        elif k in ('case', 'casein'): ax.add_patch(Rectangle((x0, y0_), w, h, fc='#B3E5EC', ec='#7B1FA2', lw=1.1 * sw, zorder=7))
        elif k == 'sign': ax.add_patch(Rectangle((x0, y0_), w, h, fc='#33475B', ec='#33475B', lw=1.8 * sw, zorder=13))
        elif k == 'cam': pass
        else:
            ax.add_patch(Rectangle((x0, y0_), w, h, fc=o['col'] if k != 'stairbox' else 'none', ec='k' if k != 'stairbox' else '#5B3A8C', lw=.5 * sw, zorder=6 if k != 'stairbox' else 5.2, hatch=None if k != 'stairbox' else '//'))
            if o.get('cushion'): ax.add_patch(Rectangle((x0 + .06, y0_ + .06), w - .12, h - .12, fc=o['cushion'], ec='none', alpha=.7, zorder=6.1))
        if small and k in ('ticket', 'desk', 'counter', 'shelf', 'rail', 'rack', 'locker', 'equip', 'table', 'screenm', 'bench', 'steel', 'sofa') and not o.get('src'):
            t = next((v for p, v in SHORT.items() if o['label'].startswith(p)), None)
            if t and o['box'][2] - o['box'][0] > 0: T(cx, cy, t, fs * .42, 'white' if k in ('ticket', 'desk', 'counter', 'screenm') or t == '긴 의자 5인' else '#222', bg=0, rot=90 if h > w * 1.2 else 0, z=20)
        elif k == 'ticket': T(cx, cy, '표', fs * .55, 'white', bg=0, z=20)
    for w in D['walls']:
        xs, ys = zip(*(w.get('pts') or [w['a'], w['b']])); k = w['kind']
        if k in ('glass_ext', 'glass_court'): ax.plot(xs, ys, color=BLUE, lw=6 * sw, solid_capstyle='butt', zorder=12)
        elif k in ('wall_ext', 'wall_ext2', 'wall_court', 'wall_arch'): ax.plot(xs, ys, color=STONE, lw=6 * sw, solid_capstyle='butt', zorder=12)
        elif k == 'skin_ext': ax.plot(xs, ys, color=STONE, lw=6 * sw, solid_capstyle='butt', zorder=12); ax.plot(xs, ys, color='#64B5F6', lw=2.4 * sw, solid_capstyle='butt', zorder=12.2)
        elif k == 'wall': ax.plot(xs, ys, color='#111', lw=1.6 * sw, zorder=11)
        elif k == 'glass_shop': ax.plot(xs, ys, color='#29B6F6', lw=2.6 * sw, zorder=11)
        elif k == 'guard': ax.plot(xs, ys, color='#00ACC1', lw=3.2 * sw, zorder=11.5)
        elif k == 'shutter': ax.plot(xs, ys, color='#E65100', lw=2.4 * sw, ls=(0, (3, 1.5)), zorder=11)
    for w in D['walls']:
        if w['kind'] != 'door': continue
        (ax_, ay), (bx, by) = w['a'], w['b']; ax.plot([ax_, bx], [ay, by], color='#8E24AA' if w.get('나감') else RED, lw=4.4 * sw, solid_capstyle='butt', zorder=13)
        if w.get('나감'): dx, dy = {(12.5, 60.5): (0, .55), (67.5, 60.5): (0, .55), (63.0, 55.0): (-.75, 0)}[(w['x'], w['y'])]; T(w['x'] + dx, w['y'] + dy, '나감만', fs * .5, '#6A1B9A')
        if w.get('swing'):
            r = w['w'] / 2 if w.get('double') else w['w']; sg = {'N': 1, 'S': -1, 'E': 1, 'W': -1}[w['swing']]
            for h, o_ in ([(w['a'], w['b'])] if not w.get('double') else [(w['a'], w['b']), (w['b'], w['a'])]):
                if w['o'] == 'h': d_ = 1 if o_[0] > h[0] else -1; a0 = 0 if d_ == 1 else 180; th = sorted([a0, a0 + (90 * sg if d_ == 1 else -90 * sg)])
                else: d_ = 1 if o_[1] > h[1] else -1; a0 = 90 if d_ == 1 else 270; th = sorted([a0, a0 + (-90 * sg if d_ == 1 else 90 * sg)])
                ax.add_patch(Arc(h, 2 * r, 2 * r, theta1=th[0], theta2=th[1], color=RED, lw=1 * sw, ls='--', zorder=13))
    for n, (x, y, s) in LAB[F].items():
        k = D['칸'][n]['kind']; T(x, y, s.format(a=round(D['칸'][n]['면적'])), fs * (.62 if k in ('wc', 'evhall', 'rest', 'cafe') else .72 if k in ('shop', 'lounge') or '빛' in n else .85))
    if F == 11: T(31.0, 74.8, '12석\n휠 1', fs * .55)
    for n, c in D['코어'].items():
        p = pg(c['poly']).representative_point(); s = next((v for q, v in CORE.items() if n.startswith(q)), None)
        if n.startswith('고객 EV'): s = '고객 EV\n' + ('(12층까지)' if c['id'] in ('W2', 'E2') else n[6])
        y = 70.4 if c['kind'] == 'hall' else (69.0 if c['kind'] == 'wc' else p.y); x = p.x
        if c['kind'] == 'hall': x = 27.5 if x < 40 else 52.5
        if c['kind'] == 'wc': b = pg(c['poly']).bounds; x = (b[0] + b[2]) / 2; y = 66.35
        T(x, y, (s or n).format(i=c['id']), fs * .56, '#222', 'normal', bg=.6)
    if F == 12:
        T(13.2, 54.4, '뚫린 곳\n아래 = 11층\n미디어아트관', fs * .8, BLUE); T(67.4, 57.1, '뚫린 곳 — 아래 = 11층 큰 전시실', fs * .5, BLUE)
        T(40.0, 66.0, '아치 구멍\n(12층은 다리 없음 → 11층 다리로)', fs * .8, '#777', bg=0)
    else:
        T(13.4, 31.45, '', 1); T(6.0, 30.55, '창가 라운지(그대로)', fs * .5, '#5A2D00'); T(74.0, 30.55, '창가 라운지(그대로)', fs * .5, '#5A2D00')
        T(17.0, 47.0, '에스컬 내리는 곳', fs * .5, '#5A2D00'); T(63.0, 47.0, '에스컬 내리는 곳', fs * .5, '#5A2D00'); T(41.6, 62.45, '방화셔터 + 쪽문', fs * .5, '#E65100')
        T(40.0, 71.0, '아치 구멍', fs * 1.0, '#999', bg=0)
    T(40.0, 50.0, '중정(하늘로 뚫린 곳)', fs * 1.1, '#999', bg=0)
    if fire:
        for q in D['소방']['S']:
            if ins(*q['p']): ax.plot(*q['p'], marker='x', ms=2.4 * sw, mew=.7, color='#D32F2F', zorder=15)
        for q in D['소방']['D']:
            if ins(*q['p']): ax.plot(*q['p'], marker='o', ms=3 * sw, mfc='none', mew=.8, color='#1565C0', zorder=15)
    if nums:
        for ch in D['바뀐곳']:
            x, y = ch['pos']
            if ins(x, y):
                t = ax.text(x, y, str(ch['n']), fontsize=numfs, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True, bbox=dict(boxstyle='circle,pad=0.22', fc=NUM, ec='white', lw=1.3))
                if TX is not None: TX.append(t)
    ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
def overlaps(fig, TX):
    fig.canvas.draw(); rn = fig.canvas.get_renderer(); B = []
    for t in TX: p = t.get_bbox_patch(); B.append((t.get_text().replace('\n', ' '), t.get_window_extent(rn) if p is None or p.get_facecolor()[:3] == (1., 1., 1.) else p.get_window_extent(rn)))
    out = []
    for i, (a, p) in enumerate(B):
        for b, q in B[i + 1:]:
            w, h = min(p.x1, q.x1) - max(p.x0, q.x0), min(p.y1, q.y1) - max(p.y0, q.y0)
            if w > 0 and h > 0 and w * h > .08 * min(p.width * p.height, q.width * q.height): out.append([a[:16], b[:16], round(w * h / min(p.width * p.height, q.width * q.height), 2)])
    return out
LEG = ('보라 줄 = 벽 그림 · 하늘색 상자 = 유리 진열장 · 초록 "표" = 매표대 · 노란 점선 = 줄 서는 자리 · 연보라 계단 = 안 계단\n빨강 = 문 · 보라 문 = 나가는 문만 · 청록 줄 = 유리 난간 · 파랑 굵은 줄 = 바깥 유리 · 회색 = 막힌 벽 · 회색+하늘 = 겉만 유리\n빨강 점 = 소화기·소화전 · 초록 = 유도등 · 파랑 점선 원 = 휠체어 도는 자리 · 분홍 번호 = 바뀐 곳 · ①~⑧ = 권하는 관람 순서(꼭 아님)')
def draw(F):
    fl = f'{F}F'; DIR = IN + f'{fl}/도면/'; REV = f'/home/claude/review/{fl}_v1/'; os.makedirs(REV, exist_ok=True); D = json.load(open(DIR + f'{fl}_v1_안.json')); C = json.load(open(DIR + f'{fl}_v1_검사결과.json')); V = C['값']; OV = {}
    lo = 27.0 if F == 11 else 33.5; hgt = 79.2 - lo; pw = 24; ph = pw * hgt / 77
    fig = plt.figure(figsize=(pw, ph + 10.2)); Hh = ph + 10.2; ax = fig.add_axes([.005, 9.4 / Hh, .99, ph / Hh]); TX = []
    plan(ax, D, 13.5, 1.0, (1.5, 78.5), (lo, 79.2), TX=TX, numfs=16); OV['전체'] = overlaps(fig, TX)
    fig.text(.5, 1 - .45 / Hh, f"{F}층 하늘 미술관 ({'아래' if F == 11 else '위'}층) v1 정식 도면 — 위 = 북, 사람 0명", ha='center', va='center', fontsize=31, weight='bold')
    fig.text(.5, 8.55 / Hh, LEG, ha='center', va='center', fontsize=14.5, linespacing=1.4)
    fig.text(.02, 7.35 / Hh, '지금 게임(a26)과 달라진 곳', fontsize=21, weight='bold', color=NUM); CHs = D['바뀐곳']; half = (len(CHs) + 1) // 2
    for i, c in enumerate(CHs): cc, r = divmod(i, half); fig.text(.02 + cc * .49, (6.8 - r * .58) / Hh, f"{c['n']}. " + '\n     '.join(textwrap.wrap(c['t'], 47)), fontsize=13.2, weight='bold', va='center', linespacing=1.1)
    T_ = D['가구개수표']['합계']; fig.text(.02, 2.35 / Hh, '개수   ' + ' · '.join(f'{k} {v}' for k, v in T_.items() if v), fontsize=13.5, weight='bold', color='#1B3A1B')
    fig.text(.02, 1.85 / Hh, f"작품  원작 복제 {V['작품 수(원작 복제, 소장 그림, 조각)'][0]} + 소장 그림 {V['작품 수(원작 복제, 소장 그림, 조각)'][1]} + 조각 {V['작품 수(원작 복제, 소장 그림, 조각)'][2]} (자리·개수 그대로) · 손님 앉는 자리 {V['앉는 자리(손님)']}", fontsize=13.5, weight='bold', color='#1B3A1B')
    fx = V['소방 개수']; fig.text(.02, 1.35 / Hh, f"소방  스프링클러 {fx['스프링클러']} · 감지기 {fx['감지기']} · 소화전 {fx['소화전']} · 소화기 {fx['소화기']} · 유도등 {fx['유도등']} · 소화기까지 걸어서 가장 먼 곳 {V['소화기까지 걸어서 가장 먼(m)']} m · 피난 계단까지 가장 먼 곳 {max(V['계단까지 방별 가장 먼(m)'].values())} m", fontsize=13.5, weight='bold', color='#1B3A1B')
    fig.text(.02, .6 / Hh, '권하는 순서  ' + ' → '.join(['11층 ① ②', '안 계단으로 12층 ③ ④', 'EV로 11층 카페', '다리 ⑤ ⑥', '안 계단으로 12층 ⑦ ⑧', 'EV로 11층 아트숍', '나감']) + f"     검사 {len(C['문제'])}항목 · 문제 {C['합계']}건", fontsize=14.5, weight='bold', color='#4A148C')
    fig.savefig(DIR + f'{fl}_v1_전체.png', dpi=80); plt.close(fig); names = [f'{fl}_v1_전체.png']
    ys = (29.6, 66.2) if F == 11 else (36.0, 66.2)
    for nm, t, xr, yr in (('서쪽', '서쪽', (3.2, 20.9), ys), ('동쪽', '동쪽', (59.1, 76.8), ys), ('북쪽', '북쪽(EV 홀·' + ('카페·다리·아트숍' if F == 11 else '빛 전시실') + ')', (22.6, 57.4), (60.4, 78.3))):
        pw = 15 if nm != '북쪽' else 21; ph = pw * (yr[1] - yr[0]) / (xr[1] - xr[0]); H2 = ph + 1.9; fig = plt.figure(figsize=(pw, H2)); ax = fig.add_axes([.005, .95 / H2, .99, ph / H2]); TX = []
        plan(ax, D, 21 if nm != '북쪽' else 20, 1.9 if nm != '북쪽' else 1.6, xr, yr, small=True, fire=True, TX=TX, numfs=20); OV['확대_' + nm] = overlaps(fig, TX)
        fig.text(.5, 1 - .5 / H2, f'{F}층 v1 확대 — {t}', ha='center', va='center', fontsize=27, weight='bold'); fig.text(.5, .47 / H2, '보라 = 벽 그림 · 하늘색 = 유리 진열장 · 빨강 문 / 보라 문 = 나가는 문만 · 청록 = 유리 난간\n빨강 × = 스프링클러 · 파랑 ○ = 감지기 · 빨강 점 = 소화기 · 분홍 번호 = 바뀐 곳', ha='center', va='center', fontsize=13.5, linespacing=1.35)
        fn = f'{fl}_v1_확대_{nm}.png'; fig.savefig(DIR + fn, dpi=72); plt.close(fig); names.append(fn)
    for n in names: shutil.copy(DIR + n, REV + n)
    json.dump(OV, open(DIR + f'{fl}_v1_글씨검사결과.json', 'w'), ensure_ascii=False, indent=1)
    for k, v in OV.items(): print(fl, k, '글씨 겹침', len(v), v[:14])
def choice():        # 광수가 고를 것 ① 유리: 11층·12층 전·후 한 장씩
    for F in (11, 12):
        fl = f'{F}F'; DIR = IN + f'{fl}/도면/'; a = json.load(open(DIR + f'{fl}_v1_안.json')); b = json.load(open(DIR + f'고를것/{fl}_v1_유리안.json')); lo = 27.0 if F == 11 else 33.5; pw = 18; ph = pw * (79.2 - lo) / 77; H2 = 2 * ph + 4.4
        fig = plt.figure(figsize=(pw, H2)); fig.text(.5, 1 - .45 / H2, f'고를 것 ① {F}층 유리 — 위 = 지금, 아래 = 바꾼 뒤', ha='center', va='center', fontsize=27, weight='bold')
        for i, (d, t, c) in enumerate(((a, '지금 그대로', '#B71C1C'), (b, '중정 쪽 복도 벽도 유리' if F == 11 else '바깥 벽·중정 쪽 복도 벽을 유리로', '#1B5E20'))):
            y = (H2 - 1.5 - ph - i * (ph + .75)) / H2; ax = fig.add_axes([.005, y, .99, ph / H2]); plan(ax, d, 10.5, 1.15, (1.5, 78.5), (lo, 79.2), nums=False); fig.text(.02, y + (ph + .2) / H2, ('전: ' if i == 0 else '후: ') + t, fontsize=21, weight='bold', color=c)
        L = lambda d, ks: round(sum(w['len'] for w in d['walls'] if w['kind'] in ks), 0)
        n = f"파랑 = 밖이 보이는 유리   회색+하늘 = 겉만 유리(안은 막힌 벽 — 그림 건 벽·화장실·계단)\n" + (f"달라지는 곳: 중정 쪽 복도 {L(b, ('glass_court',)):.0f} m. 바깥은 지금도 유리 띠." if F == 11 else f"달라지는 곳: 바깥 {L(b, ('glass_ext', 'skin_ext')):.0f} m + 중정 쪽 복도 {L(b, ('glass_court',)):.0f} m. 지금 '빛 전시실(창가)'에는 창이 없음.")
        fig.text(.5, .75 / H2, n, ha='center', va='center', fontsize=16, weight='bold', linespacing=1.5); REV = f'/home/claude/review/{fl}_v1/'; os.makedirs(REV, exist_ok=True); fn = f'{fl}_v1_고를것1_유리_전후.png'; fig.savefig(DIR + '고를것/' + fn, dpi=75); plt.close(fig); shutil.copy(DIR + '고를것/' + fn, REV + fn)
