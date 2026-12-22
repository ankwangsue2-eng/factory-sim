# 5·4층 v2.1 그림(한 벌) — draw('5F') / draw('4F'). 6·7층 그림67.py를 베껴 옴(원본은 안 고침). 안.json 좌표를 그대로 그림
import json, math, os, shutil, sys, textwrap, copy, importlib.util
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
    for n, p_ in D['배관칸'].items():
        for q in g_(p_): pol(list(q.exterior.coords), '#9A9A9A', z=1.5, lw=.8)
    for x, y, a, L, w, k in D['벽']:
        c, s_ = math.cos(a) * L / 2, math.sin(a) * L / 2; ax.plot([x - c, x + c], [y - s_, y + s_], color='#3A9BE8' if w < 0 else '#222', lw=(2.6 if w < 0 else 1.7) * sw, zorder=11, solid_capstyle='butt')
    for d in D['문']:
        if now is not None and d.get('back'): continue
        c, s_ = math.cos(d['a']) * d['w'] / 2, math.sin(d['a']) * d['w'] / 2; col = {'open': '#FFB74D', 'ev': '#8E44AD'}.get(d['typ'], '#D32F2F')
        ax.plot([d['x'] - c, d['x'] + c], [d['y'] - s_, d['y'] + s_], color='white', lw=5 * sw, zorder=12, solid_capstyle='butt'); ax.plot([d['x'] - c, d['x'] + c], [d['y'] - s_, d['y'] + s_], color=col, lw=(4.5 if d.get('back') else 3) * sw, zorder=12.1, solid_capstyle='butt')
        if d.get('leaf') and now is None:
            two = d['w'] > 1.2; lw_ = d['w'] / (2 if two else 1); n = (-math.sin(d['a']) * d['leaf'], math.cos(d['a']) * d['leaf'])
            for hx, hy in [(d['x'] - c, d['y'] - s_)] + ([(d['x'] + c, d['y'] + s_)] if two else []): ax.plot([hx, hx + n[0] * lw_], [hy, hy + n[1] * lw_], color='#D32F2F', lw=1 * sw, zorder=12)
    if now is None:
        for o in D['objs']:
            k = o['kind']; x, y = o['x'], o['y']
            if k in hide: continue
            if k == 'shutter': dx, dy = math.cos(o['a']) * o['w'] / 2, math.sin(o['a']) * o['w'] / 2; ax.plot([x - dx, x + dx], [y - dy, y + dy], color='#8E24AA', lw=1.8 * sw, ls=(0, (4, 2)), zorder=12); continue
            if k == 'shopsign': continue
            if k in ('guide',): 
                if fire: dx, dy = math.cos(o['a']), math.sin(o['a']); ax.annotate('', (x + dx * .45, y + dy * .45), (x - dx * .45, y - dy * .45), arrowprops=dict(arrowstyle='-|>', color='#1E9E55', lw=2 * sw), zorder=15)
                continue
            if k == 'exitsign': pol(o['poly'], '#1E9E55', ec='none', z=15) if fire else None; continue
            if k in ('ext', 'fire'): ax.add_patch(Circle((x, y), .2 if k == 'ext' else .28, fc=o['col'], ec='white', lw=.8 * sw, zorder=16)); continue
            if k == 'turn': ax.add_patch(Circle((x, y), .75, fc='none', ec='#1565C0', ls='--', lw=1 * sw, zorder=6)); continue
            if k in ('wcsign', 'space') or o.get('mark') and k == 'pack': continue
            if k == 'plant': ax.add_patch(Circle((x, y), .22, fc='#4F7A3A', ec='k', lw=.4, zorder=5)); continue
            if k == 'wheel': pol(o['poly'], 'none', ec='#1565C0', z=6, ls='--', lw=1.2); T(x, y, '휠', fs * .6, '#1565C0', 0); continue
            if k in ('hood', 'queue'): pol(o['poly'], '#CFE8FF' if k == 'queue' else 'none', ec='#1565C0' if k == 'queue' else '#C2185B', z=3 if k == 'queue' else 7, ls='--', lw=1, alpha=.8); 
            else: pol(o['poly'], o['col'], ec='#C2185B' if (o.get('new') and num) else '#333', lw=(1.1 if (o.get('new') and num) else .5), z=5)
            if lab and k not in ('chair', 'grab', 'sign', 'gate', 'urinal', 'screen', 'table', 'stall') and o['w'] * o['d'] > .1:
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
    if names:
        for n, r in {**D['칸'], **D['코어']}.items():
            for i, q in enumerate(g_(r['poly'])):
                if q.area < 2 and r['kind'] != 'wc' or (n == '복도' and i): continue
                p = NM.get('@' + n) or q.representative_point().coords[0]
                if r['kind'] == 'corridor':
                    for p in ((22.8, 19), (57.2, 19), (40, 63.3), (17, 48.2), (63, 48.2)): T(*p, '손님 길', fs * .7)
                elif n in D['코어']: T(*p, ('직원 EV' if '직원' in n else '화물 EV' if '화물' in n else '비상 EV' if '비상용' in n else '장애인\n화장실' if '장애인' in n else ('여자' if '여자' in n else '남자' if '남자' in n else '') + ('\n' if '화장실' in n else '') + CK[r['kind']] + (' ' + r['id'] if r['kind'] == 'stair' else '')), fs * .58, '#333', z=20)
                else: T(*p, r['이름'] + (f"\n{r['면적']:.0f}㎡" if r['면적'] > 15 else ''), fs * (.92 if r['kind'] in ('shop', 'fnb', 'service', 'outdoor') else .62), weight='bold')
        T(40, 34, '중정 (뚫림)', fs * 1.6, '#999', 0)
    if num:
        for c in D['바뀐곳']:
            if ins(*c['pos']): ax.text(*c['pos'], str(c['n']), fontsize=num, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True, bbox=dict(boxstyle='circle,pad=.2', fc='#C2185B', ec='white', lw=1.4))
    ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([]); [q.set_visible(False) for q in ax.spines.values()]
def SH(o):
    k = o['kind']; l = o['label']
    m = {'shelf': '포장 수납' if o.get('staff') else {'toy': '완구', }.get('', l.split('(')[0].replace('벽', '').replace('곤도라', '진열')), 'counter': '주문대' if l[:3] == '주문대' else '계산대', 'fit': '휠 피팅' if '휠' in l else '피팅', 'isle': '진열', 'stage': '모형', 'playt': '놀이', 'rack': '선반', 'sofa': '신는 의자' if '신발' in l else '벤치' if '벤치' in l else '소파', 'stroller': '유모차', 'stroller2': '유모차 2', 'book': '책장', 'mat': '독서 매트', 'nurse': '넓은 수유칸' if '넓은' in l else '수유칸', 'change': '기저귀대', 'locker': '보안장', 'desk': '안내대', 'pantry': '찻잔대' if '찻잔' in l else '정수기·싱크', 'recy': '분리수거', 'bench': '벤치', 'banq': '붙박이', 'work': '작업대', 'sorting': '부품 분류', 'mirror': '', 'win': '쇼윈도', 'golf': '', 'net': '', 'rope': '', 'tee': '치는 매트', 'part': '가림판', 'swing': '', 'pack': '포장대', 'cbench': '긴 의자', 'fill': '', 'wicket': '', 'post': '', 'foot': '발 측정', 'self': '셀프 계산', 'mesh': '', 'queue': '계산 줄', 'shopsign': '', 'shutter': '', 'hang': '안내판', 'kidt': '놀이', 'showcase': '쇼케이스', 'basin': '낮은 세면' if '낮은' in l else '세면', 'case': '청소', 'bin': '밀폐함'}
    if k == 'stage' and '전시 받침' in l: return '전시'
    if k in m: return m[k]
    return l.split('(')[0].split('·')[0]
LEG = '진한 파랑 = 중정 쪽 유리 · 하늘색 선 = 매장 앞 유리(a26 그대로) · 검은 선 = 벽 · 주황 = 트인 입구 · 빨강 선 = 문 · 보라 = 승강기 문 · 분홍 테두리 = 바뀌거나 새로 넣은 것\n빨강 점 = 소화기(큰 점 = 소화전) · 노랑 점 = 주방용 소화기 · 초록 = 비상구 표시와 화살표 · 파랑 점선 = 휠체어 · 빨강 × = 물 뿌리개(스프링클러) · 동그라미 = 감지기 · 보라 점선 = 에스컬 방화셔터 줄(빨강 토막 = 옆 방화문) · 회색 끝 = 배관 칸'
def save(fig, DIR, REV, n, dpi=60):
    os.makedirs(REV, exist_ok=True); fig.savefig(DIR + n, dpi=dpi); shutil.copy(DIR + n, REV + n); plt.close(fig)
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
def part():
    sp = importlib.util.spec_from_file_location('bu32', HERE + '3F2F_v21_공통_부품.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
def nowobjs(D, F):
    """지금 게임(a26) 가구 → 그림용 네모. 빨간 것 = 점검에서 걸린 자리"""
    C = part(); s = C.Plan(F); J = json.load(open(HERE + f'../../{F}/도면/{F}_지금_잰값.json')); bad = ' '.join(list(J['피팅룸 앞 1.2 안 되는 곳']) + list(J['계산대 앞 1.2 안 되는 곳']) + list(J['신발 의자 앞 1.0 안 되는 곳']))
    return [dict(poly=[list(p) for p in C.P(q).exterior.coords[:4]], x=q['x'], y=q['y'], label=q['kind'], bad=f"{q['shop']} {q['id']} {q['kind']}" in bad) for q in s.now if q['src'] != 'niches20']
def nowlab(ax, now, xr, yr, fs):
    for o in now:
        t = {'탈의실': '피팅', '휠체어탈의실': '휠 피팅', '계산대': '계산대', '셀프계산대': '셀프', '신는의자': '의자', '마네킹받침': '모형', '모형받침': '모형'}.get(o['label'])
        if t and xr[0] < o['x'] < xr[1] and yr[0] < o['y'] < yr[1]: ax.text(o['x'], o['y'], t, fontsize=fs * .5, ha='center', va='center', zorder=9, color='#C62828' if o['bad'] else '#111')
BIG = dict(west=('서쪽 매장 2곳 · 직원 뒷방', (3.6, 20.4), (31, 63)), east=('동쪽 매장 2곳 · 직원 뒷방', (59.6, 76.4), (31, 63)), north=('북쪽 매장 · EV 홀 · 화장실', (3.6, 76.4), (62, 78.6)), sw=('남서쪽 매장 2곳', (3.4, 31.6), (-10.6, 25.6)), se=('남동쪽 매장 2곳', (48.4, 76.6), (-10.6, 25.6)), s=('남쪽 가운데 매장 · 창고', (26, 54), (-12.2, 4)))
FN = dict(west='서쪽', east='동쪽', north='북쪽', sw='남서', se='남동', s='남쪽')
def main(F):
    DIR = HERE + f'../../{F}/도면/'; REV = f'/home/claude/review/{F}_v2.1/'; D = json.load(open(DIR + f'{F}_v2.1_안.json')); R = json.load(open(DIR + f'{F}_v2.1_검사결과.json')); V = R['값']; N5 = F == '5F'
    old = DIR + '_보관/' if os.path.exists(DIR + f'_보관/{F}_v1_안.json') else DIR; D1 = json.load(open((DIR + '_보관/' if os.path.exists(DIR + f'_보관/{F}_v2_안.json') else DIR) + f'{F}_v2_안.json'))
    H = 47; fig = plt.figure(figsize=(30, H)); f = lambda inch: 1 - inch / H; ax = fig.add_axes([.005, f(1.5 + 36.4), .99, 36.4 / H]); draw(ax, D, (2.5, 77.5), (-12.4, 78.7), 16, 1.2, num=23)
    fig.text(.5, f(.95), D['제목'] + '  · 위 = 북 · 사람 0명', ha='center', fontsize=36, weight='bold'); ch = D['바뀐곳']; m = (len(ch) + 1) // 2; fig.text(.03, f(38.6), '지난 도면(v2)에서 고친 곳', fontsize=24, weight='bold', color='#C2185B')
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .49, f(39.3 + (i % m) * .98), '\n    '.join(textwrap.wrap(f"{c['n']}. {c['t']}", 46)), fontsize=18.5, weight='bold', va='top', linespacing=1.2)
    k1, k2, k3 = [next(v for k, v in V.items() if k.startswith(q)) for q in ('가까운 계단', '두 번째 계단', '소화기거리')]
    fig.text(.03, f(46.0), f"걸어서 가장 먼 곳: 계단 {k1[0]} m, 둘째 계단 {k2[0]} m, 소화기 {k3[0]} m   |   상품 {V['상품']['가지']}가지   |   검사 {len(R['문제'])}가지 중 문제 {sum(R['문제'].values())}건", fontsize=20, color='#333'); fig.text(.5, f(46.75), LEG.split('\n')[0].replace('바뀌거나', 'a26에서 바뀌거나'), ha='center', fontsize=15); save(fig, DIR, REV, f'{F}_v2.1_전체.png', 58)
    AR = [('구두매장', (59, 76.4), (-.4, 24.4), 'SOLEVANT 구두 매장', '전(v2): 앞 유리 쪽과 동쪽 벽이 휑함', '후(v2.1): 쇼윈도와 얕은 신발장'), ('OHRIN', (7.4, 15), (48.6, 60.4), 'OHRIN 계산대', '전(v2): 앞 유리에서 0.66 m', '후(v2.1): 앞 유리에서 0.89 m')] if F == '3F' else [('VIP상담실', (64, 72.6), (48.6, 60), 'VIP 상담실', '전(v2): 가림판 옆 0.42 m, 찻잔대는 입구 쪽', '후(v2.1): 1.0 m로 넓힘, 찻잔대는 안쪽'), ('상담석', (7.4, 15), (48.6, 60.4), 'CASTELVÉ 상담석', '전(v2): 두 상담석이 가까움', '후(v2.1): 사이를 벌림')]
    for n, xr, yr, nm_, a, b in AR:
        W, Hh = xr[1] - xr[0], yr[1] - yr[0]; w = 13; h = w * Hh / W; fig = plt.figure(figsize=(2 * w + .6, h + 2.1)); T_ = h + 2.1
        for j, tt in ((0, a), (1, b)):
            ax = fig.add_axes([.005 + j * .5, .15 / T_, .49, h / T_]); draw(ax, (D1, D)[j], xr, yr, 17, 1.6, lab=1); fig.text(.25 + j * .5, 1 - 1.55 / T_, tt, ha='center', fontsize=22, weight='bold', color=('#C62828', '#2E7D32')[j])
        fig.text(.5, 1 - .75 / T_, f'{F[0]}층 {nm_} — 같은 자리 전·후', ha='center', fontsize=30, weight='bold'); save(fig, DIR, REV, f'{F}_v2.1_전후_{n}.png', 58)
    for k, (t, xr, yr) in BIG.items():      # 확대는 도면 폴더에만(광수에게 보일 것은 3장)
        W, Hh = xr[1] - xr[0], yr[1] - yr[0]; kk = 40 / W if W > 60 else 22 / W; w, h = W * kk, Hh * kk; fig = plt.figure(figsize=(w + .3, h + 2.7)); T_ = h + 2.7; fs = 14 if W > 60 else 18
        draw(fig.add_axes([.01, 1.5 / T_, .98, h / T_]), D, xr, yr, fs, 1.7, lab=1, fire=1); fig.suptitle(f'{F[0]}층 v2.1 확대 — {t}', fontsize=30, weight='bold', y=1 - .35 / T_); fig.text(.5, .25 / T_, LEG, ha='center', fontsize=12.5 if W < 60 else 18, linespacing=1.4); fig.savefig(DIR + f'{F}_v2.1_확대_{FN[k]}.png', dpi=58); plt.close(fig)
def second(F, D):
    """고를 것 1: 남서·남동 큰 매장 북쪽 유리벽에 둘째 입구 1.8 — 전·후 걷는 거리(0.1 m 격자). 새 문 앞에 걸리는 진열은 빼고 도난 기둥 2개를 더함"""
    import numpy as np, copy
    from shapely.geometry import Polygon
    C = part(); sw, se = (F + '-35', F + '-04') if F == '3F' else (F + '-36', F + '-04'); R = {}; D2 = copy.deepcopy(D)
    for k in (0, 1):
        s = C.Plan(F); s.doors = copy.deepcopy(D['문']); s.objs = [dict(o, _g=Polygon(o['poly'])) for o in D['objs']]
        if k:
            cut = []
            for r, x in ((sw, 12.95), (se, 67.05)): s.doors.append(dict(x=x, y=24.0, a=0.0, w=1.8, typ='open', own=r)); z = C.rect(x, 23.3, 0, 2.2, 1.5); cut += [i for i, o in enumerate(s.objs) if o['room'] == r and s.issolid(o) and o['_g'].intersects(z)]
            s.objs = [o for i, o in enumerate(s.objs) if i not in cut]; D2['objs'] = [o for i, o in enumerate(D2['objs']) if i not in cut]
            for r, x in ((sw, 12.95), (se, 67.05)):
                for u in (-1.05, 1.05): g = C.rect(x + u, 23.7, 0, .12, .35); D2['objs'].append(dict(room=r, kind='gate', label='도난 방지 기둥', x=x + u, y=23.7, a=0, w=.12, d=.35, h=1.5, poly=[list(q) for q in g.exterior.coords[:4]], col='#5A5148', new=9, id='', gid='n'))
            R['뺄 것'] = [f"{D['objs'][i]['room']} {D['objs'][i]['label'].split('(')[0]}" for i in cut]
        s.grid(); g = s.graph(.3); st = s.stairs(); ds = np.sort(np.stack([s.dist(g, [p]) for p in st.values()]), axis=0)
        for r in (sw, se):
            m = s.cellmask(r) & g['ok'] & np.isfinite(ds[0]); R.setdefault(r, []).append([round(float(ds[0][m].max()), 1), round(float(ds[1][m].max()), 1)])
    return R, sw, se, D2
def pair(F, DIR, REV, n, title, foot, A, marks, xr, yr, ta, tb):
    """확대 전·후(위아래) 한 장 + '나'를 그린 층 전체 도면 한 장"""
    W, Hh = xr[1] - xr[0], yr[1] - yr[0]; side = W < 1.6 * Hh; w = 13 if side else 26; h = w * Hh / W; T_ = (h if side else 2 * h + 1.5) + 3.4; fig = plt.figure(figsize=(2 * w + .6 if side else w + .4, T_))
    for j in (0, 1):
        y0 = T_ - 2.5 - h - (0 if side else j * (h + 1.5)); ax = fig.add_axes([.005 + (.5 * j if side else .005), y0 / T_, .49 if side else .98, h / T_]); draw(ax, A[j], xr, yr, 17 if side else 15, 1.6, lab=1 if side else 0); marks(ax, j, 1)
        fig.text(.25 + .5 * j if side else .5, (y0 + h + .25) / T_, (ta, tb)[j], ha='center', fontsize=24, weight='bold', color=('#2E7D32', '#C2185B')[j])
    fig.text(.5, 1 - .8 / T_, title, ha='center', fontsize=29, weight='bold'); fig.text(.5, .3 / T_, foot, ha='center', fontsize=18); save(fig, DIR, REV, f'{F}_v2.1_고를것{n}_전후.png', 58)
    fig = plt.figure(figsize=(30, 39.4)); ax = fig.add_axes([.005, .4 / 39.4, .99, 36.4 / 39.4]); draw(ax, A[1], (2.5, 77.5), (-12.4, 78.7), 16, 1.2); marks(ax, 1, 0); fig.text(.5, 1 - 1.0 / 39.4, title, ha='center', fontsize=34, weight='bold'); fig.text(.5, 1 - 2.0 / 39.4, tb + ' — 바뀌는 곳은 진분홍', ha='center', fontsize=26, weight='bold', color='#C2185B'); save(fig, DIR, REV, f'{F}_v2.1_고를것{n}_층전체.png', 58)
def choice(F):
    DIR = HERE + f'../../{F}/도면/'; REV = f'/home/claude/review/{F}_v2.1/'; D = json.load(open(DIR + f'{F}_v2.1_안.json')); NM = D['매장이름']; R, sw, se, D2 = second(F, D); json.dump(R, open(DIR + f'{F}_v2.1_고를것1_잰값.json', 'w'), ensure_ascii=False, indent=1)
    def mk(ax, j, big):
        for r, x in ((sw, 12.95), (se, 67.05)):
            if j: ax.add_patch(MP([(x - .9, 23.8), (x + .9, 23.8), (x + .9, 24.2), (x - .9, 24.2)], closed=True, fc='#FF80AB', ec='#C2185B', lw=4, zorder=35)); ax.annotate('', (x, 25.8), (x, 22.0), arrowprops=dict(arrowstyle='<|-|>', color='#C2185B', lw=5), zorder=36); ax.text(x, 26.3, '새 입구 1.8 m', fontsize=18, ha='center', weight='bold', color='#C2185B', zorder=37, bbox=dict(fc='white', ec='none', alpha=.9))
            ax.text(27.5 if x < 40 else 52.5, 16.2, f'{NM[r].strip()} 안쪽 끝에서\n가까운 계단까지 {R[r][j][0]} m', fontsize=19, ha='center', va='center', weight='bold', zorder=38, bbox=dict(fc='#FFF8E1', ec='#999'))
    pair(F, DIR, REV, 1, f'{F[0]}층 고를 것 1 — 남쪽 큰 매장 두 곳에 입구를 하나 더 낼까요?', f"'나'로 하면 새 문 앞 진열 {len(R['뺄 것'])}개를 빼고 도난 방지 기둥 4개를 더 놓음. 가운데는 중정(뚫린 곳), 아래가 남쪽", (D, D2), mk, (3.4, 76.6), (13.5, 30.5), '가 — 지금 그대로: 입구 한 곳씩', '나 — 북쪽 유리벽에 입구 하나 더(두 매장)')
    if F == '2F':
        d = next(d for d in D['문'] if d['own'] == '2F-11'); x, y, w = d['x'], d['y'], d['w']
        def mv(ax, j, big):
            if not j: return
            for k in (-1, 1): ax.add_patch(MP([(x - .06, y), (x + .06, y), (x + .06, y + k * w / 2), (x - .06, y + k * w / 2)], closed=True, fc='#C2185B', ec='white', lw=1.5, zorder=35)); ax.plot([x + .16] * 2, [y + k * w / 2, y + k * w], color='#C2185B', lw=3 if big else 2, ls=':', zorder=35)
            ax.annotate('닫히는 자동 미닫이문 1.8 m\n(안이 안 비침, 정전 때는 손으로 밂)', (x, y), (x - 1.2 if big else x - 15, y - (4.4 if big else 6)), fontsize=17 if big else 22, weight='bold', color='#C2185B', ha='left' if big else 'center', va='center', zorder=38, bbox=dict(fc='white', ec='#C2185B', lw=2), arrowprops=dict(arrowstyle='-|>', color='#C2185B', lw=4))
        pair(F, DIR, REV, 2, '2층 고를 것 2 — VIP 상담실 입구에 닫히는 문을 달까요?', '점선 = 문이 열릴 때 벽을 따라 비켜나는 자리. 방 안 가구와 가림벽은 가·나가 같음', (D, D), mv, (62.6, 72.6), (48.6, 60.4), '가 — 문 없이 트임 + 안쪽 가림벽(지금 도면)', '나 — 가림벽 + 닫히는 문')
if __name__ == '__main__': main(sys.argv[1]); choice(sys.argv[1])
