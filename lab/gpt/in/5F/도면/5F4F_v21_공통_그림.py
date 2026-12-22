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
    m = {'shelf': '포장 수납' if o.get('staff') else {'toy': '완구', }.get('', l.split('(')[0].replace('벽', '').replace('곤도라', '진열')), 'counter': '주문대' if l[:3] == '주문대' else '계산대', 'fit': '휠 피팅' if '휠' in l else '피팅', 'isle': '진열', 'stage': '모형', 'playt': '놀이', 'rack': '선반', 'sofa': '벤치' if '벤치' in l else '소파', 'stroller': '유모차', 'stroller2': '유모차 2', 'book': '책장', 'mat': '독서 매트', 'nurse': '넓은 수유칸' if '넓은' in l else '수유칸', 'change': '기저귀대', 'locker': '짐 보관함', 'desk': '안내대', 'pantry': '정수기·싱크', 'recy': '분리수거', 'bench': '벤치', 'banq': '붙박이', 'work': '작업대', 'sorting': '부품 분류', 'mirror': '', 'win': '쇼윈도', 'golf': '', 'net': '', 'rope': '', 'tee': '치는 매트', 'part': '', 'swing': '', 'pack': '포장대', 'cbench': '긴 의자', 'fill': '', 'wicket': '', 'post': '', 'foot': '발 측정', 'self': '셀프 계산', 'mesh': '', 'queue': '계산 줄', 'shopsign': '', 'shutter': '', 'hang': '안내판', 'kidt': '놀이', 'showcase': '쇼케이스', 'basin': '낮은 세면' if '낮은' in l else '세면', 'case': '청소', 'bin': '밀폐함'}
    if k in m: return m[k]
    return l.split('(')[0].split('·')[0]
LEG = '진한 파랑 = 중정 쪽 유리 · 하늘색 선 = 매장 앞 유리(a26 그대로) · 검은 선 = 벽 · 주황 = 트인 입구 · 빨강 선 = 문 · 보라 = 승강기 문 · 분홍 테두리 = 바뀌거나 새로 넣은 것\n빨강 점 = 소화기(큰 점 = 소화전) · 노랑 점 = 주방용 소화기 · 초록 = 비상구 표시와 화살표 · 파랑 점선 = 휠체어 · 빨강 × = 물 뿌리개(스프링클러) · 동그라미 = 감지기 · 보라 점선 = 에스컬 방화셔터 줄(빨강 토막 = 옆 방화문) · 회색 끝 = 배관 칸'
def save(fig, DIR, REV, n, dpi=60):
    os.makedirs(REV, exist_ok=True); fig.savefig(DIR + n, dpi=dpi); shutil.copy(DIR + n, REV + n); plt.close(fig)
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
def part():
    sp = importlib.util.spec_from_file_location('bu54', HERE + '5F4F_v21_공통_부품.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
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
    old = DIR + '_보관/' if os.path.exists(DIR + f'_보관/{F}_v1_안.json') else DIR; D1 = json.load(open((DIR if os.path.exists(DIR + f'{F}_v2_안.json') else DIR + '_보관/') + f'{F}_v2_안.json'))
    H = 47; fig = plt.figure(figsize=(30, H)); f = lambda inch: 1 - inch / H; ax = fig.add_axes([.005, f(1.5 + 36.4), .99, 36.4 / H]); draw(ax, D, (2.5, 77.5), (-12.4, 78.7), 16, 1.2, num=23)
    fig.text(.5, f(.95), D['제목'] + '  · 위 = 북 · 사람 0명', ha='center', fontsize=36, weight='bold'); ch = D['바뀐곳']; m = (len(ch) + 1) // 2; fig.text(.03, f(38.6), '지난 도면(v2)에서 고친 곳', fontsize=24, weight='bold', color='#C2185B')
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .49, f(39.3 + (i % m) * .98), '\n    '.join(textwrap.wrap(f"{c['n']}. {c['t']}", 46)), fontsize=18.5, weight='bold', va='top', linespacing=1.2)
    k1, k2, k3 = [next(v for k, v in V.items() if k.startswith(q)) for q in ('가까운 계단', '두 번째 계단', '소화기거리')]
    fig.text(.03, f(46.0), f"걸어서 가장 먼 곳: 계단 {k1[0]} m, 둘째 계단 {k2[0]} m, 소화기 {k3[0]} m   |   상품 {sum(len(o.get('상품', [])) for o in D['objs'])}곳에 놓임(같은 묶음 0)   |   검사 {len(R['문제'])}가지 중 문제 {sum(R['문제'].values())}건", fontsize=20, color='#333'); fig.text(.5, f(46.75), LEG.split('\n')[0].replace('바뀌거나', 'a26에서 바뀌거나'), ha='center', fontsize=15); save(fig, DIR, REV, f'{F}_v2.1_전체.png', 58)
    AR = [('계산대', (67.4, 76.6), (30.8, 46.6), 'TREKKORN 계산대', '전: 계산대가 승강기 뒤에 숨음', '후: 입구 맞은편 벽, 들어서면 보임'), ('시타쪽문', (3.4, 16.6), (8, 25.0), 'FAIRLOFT 골프 자리', '전: 쪽문 여는 쪽이 안 적힘', '후: 칸 안쪽으로 열림(주황), 벽에 골프채 거치대')] if N5 else [('셀프계산', (3.4, 21), (-.5, 24.6), '유니클로 셀프계산대', '전: 입구에서 가장 먼 구석(21 m)', '후: 입구 가까이(5 m), 계산대 옆'), ('계산대', (67.4, 76.6), (30.8, 46.6), 'WENFOLD 계산대', '전: 계산대가 승강기 뒤에 숨음', '후: 입구 맞은편 벽, 들어서면 보임')]
    for n, xr, yr, nm_, a, b in AR:
        W, Hh = xr[1] - xr[0], yr[1] - yr[0]; w = 13; h = w * Hh / W; fig = plt.figure(figsize=(2 * w + .6, h + 2.1)); T_ = h + 2.1
        for j, tt in ((0, a), (1, b)):
            ax = fig.add_axes([.005 + j * .5, .15 / T_, .49, h / T_]); draw(ax, (D1, D)[j], xr, yr, 17, 1.6, lab=1); fig.text(.25 + j * .5, 1 - 1.55 / T_, tt, ha='center', fontsize=22, weight='bold', color=('#C62828', '#2E7D32')[j])
        fig.text(.5, 1 - .75 / T_, f'{F[0]}층 {nm_} — 같은 자리 전·후', ha='center', fontsize=30, weight='bold'); save(fig, DIR, REV, f'{F}_v2.1_전후_{n}.png', 58)
    for k, (t, xr, yr) in BIG.items():      # 확대는 도면 폴더에만(광수에게 보일 것은 3장)
        W, Hh = xr[1] - xr[0], yr[1] - yr[0]; kk = 40 / W if W > 60 else 22 / W; w, h = W * kk, Hh * kk; fig = plt.figure(figsize=(w + .3, h + 2.7)); T_ = h + 2.7; fs = 14 if W > 60 else 18
        draw(fig.add_axes([.01, 1.5 / T_, .98, h / T_]), D, xr, yr, fs, 1.7, lab=1, fire=1); fig.suptitle(f'{F[0]}층 v2.1 확대 — {t}', fontsize=30, weight='bold', y=1 - .35 / T_); fig.text(.5, .25 / T_, LEG, ha='center', fontsize=12.5 if W < 60 else 18, linespacing=1.4); fig.savefig(DIR + f'{F}_v2.1_확대_{FN[k]}.png', dpi=58); plt.close(fig)
if __name__ == '__main__': main(sys.argv[1])
