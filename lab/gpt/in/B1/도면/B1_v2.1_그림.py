# 지하 1층 v2.1 그림: 전체(번호) 1 + 확대 + 고를 것 2(전·후) → 이 폴더 + /home/claude/review/B1_v2.1/
import os, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE + '../../1F/도면')
from 아래층_공통_그림 import *
REV = '/home/claude/review/B1_v2.1/'; os.makedirs(REV, exist_ok=True)
D = json.load(open(HERE + 'B1_v2.1_안.json')); C = json.load(open(HERE + 'B1_v2.1_검사결과.json')); s = Pl(D, C); LOG = {}; WX, WY = (-18.4, 115.7), (-53.9, 98.3)
def save(fig, n, dpi, rev=True):
    fig.savefig(HERE + n, dpi=dpi); plt.close(fig); LOG[n] = dict(글자=len(s.log), 못놓음=s.miss, 가장작은글씨pt=min([q[1] for q in s.log] or [0])); s.log, s.miss = [], []
    if rev: shutil.copy(HERE + n, REV + n)
def solidlumps(ax):
    for q in D['빈덩어리']: s.P_(ax, Polygon(q), '#8A8A8A', '#555', z=1.2); c = Polygon(q).representative_point(); ax.text(c.x, c.y, '막음', fontsize=9, ha='center', va='center', color='white', zorder=9, clip_on=True)
def full():
    ch = D['바뀐곳']; pw = 32; ph = pw * (WY[1] - WY[0]) / (WX[1] - WX[0]); H = ph + 9.2; fig = plt.figure(figsize=(pw, H)); f = lambda i: i / H; ax = fig.add_axes([0, 1 - f(ph + 1.3), 1, f(ph)]); s.plan(ax, WX, WY, pw, 15.5, .9, num=20); solidlumps(ax)
    fig.text(.5, 1 - f(.75), D['제목'] + ' · 위 = 북 · 사람 0명', ha='center', fontsize=32, weight='bold'); fig.text(.5, f(6.95), LEG, ha='center', fontsize=16.5, linespacing=1.45); fig.text(.03, f(6.5), '지금 게임에서 바뀐 곳', fontsize=26, weight='bold', color='#C2185B'); m = (len(ch) + 1) // 2
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .49, f(5.95 - (i % m) * .77), wrap(f"{c['n']}. {c['t']}", 49).replace('\n', '\n     '), fontsize=18.5, weight='bold', va='top', linespacing=1.2)
    fig.text(.03, f(.35), C['그림줄'], fontsize=18, weight='bold', color='#1B5E20'); save(fig, 'B1_v2.1_전체.png', 62)
def zoom(fn, t, xr, yr, wid=26, fs=17, rev=True, sw=1.5):
    h = wid * (yr[1] - yr[0]) / (xr[1] - xr[0]); H = h + 2.7; fig = plt.figure(figsize=(wid + .3, H)); ax = fig.add_axes([.005, 1.55 / H, .99, h / H]); s.plan(ax, xr, yr, wid, fs, sw, flab=True, num=22, fire=True, skip=('직원 둘레 복도',) if fn == '마켓' else ()); solidlumps(ax); fig.suptitle(f'지하 1층 v2.1 확대 — {t}', fontsize=26, weight='bold', y=1 - .3 / H); fig.text(.5, .25 / H, LEG + '\n' + LEG2, ha='center', fontsize=12.5, linespacing=1.4); save(fig, f'B1_v2.1_확대_{fn}.png', 62, rev)
def note(ax, d, off, t='새 문'): ax.annotate(t, (d['x'], d['y']), (d['x'] + off[0], d['y'] + off[1]), fontsize=22, weight='bold', color='#004D40', ha='center', zorder=50, bbox=dict(fc='#FFF59D', ec='#00695C'), arrowprops=dict(arrowstyle='-|>', lw=3, color='#00695C'))
OFF = [(-9, 2), (6, 5), (-9, 3), (7, 6), (-9, 5), (3, 7), (9, 5)]
def choice():
    ds = D['옵션']['직원 통로 ↔ 계단 바로 가는 문']['doors']; V = C['값']['고를 것 2']; pw = 32; ph = pw * (WY[1] - WY[0]) / (WX[1] - WX[0]); H = ph + 3.2
    for k, dd, t, c in (('가', [], '가 — 지금 그대로(v2.1)', '#2E7D32'), ('나', ds, '나 — 직원 통로에서 계단으로 바로 가는 문을 냄(초록 문 7개만 다름)', '#00695C')):
        fig = plt.figure(figsize=(pw, H)); ax = fig.add_axes([0, .9 / H, 1, ph / H]); s.plan(ax, WX, WY, pw, 15.5, .9, doors=dd); solidlumps(ax)
        for d, o in zip(dd, OFF): note(ax, d, o)
        fig.text(.5, 1 - .75 / H, '지하 1층 고를 것 2 — 직원 통로와 계단을 바로 이을까요?  ' + t, ha='center', fontsize=29, weight='bold', color=c); fig.text(.5, 1 - 1.6 / H, V[k], ha='center', fontsize=22, weight='bold'); save(fig, f'B1_v2.1_고를것2_전체_{k}.png', 58)
    xr, yr = (56, 112), (-26.5, 56); w = 22; h = w * (yr[1] - yr[0]) / (xr[1] - xr[0]); H = h + 3.4; fig = plt.figure(figsize=(2 * w + .6, H))
    for j, (t, dd, c, k) in enumerate((('가 — 지금 그대로', [], '#2E7D32', '가'), ('나 — 새 문(초록 + 노랑 띠)', ds, '#00695C', '나'))):
        ax = fig.add_axes([.003 + j * .5, .8 / H, .494, h / H]); s.plan(ax, xr, yr, w, 17, 1.4, doors=dd); solidlumps(ax); fig.text(.25 + j * .5, 1 - 1.75 / H, t, ha='center', fontsize=28, weight='bold', color=c)
        for d, o in zip(dd, OFF):
            if d['x'] > 56: note(ax, d, o)
    fig.suptitle('지하 1층 고를 것 2 — 동쪽 직원 구역 확대(전 · 후)', fontsize=32, weight='bold', y=1 - .35 / H); fig.text(.5, .2 / H, '평소에는 직원 카드로만 열리고, 불이 나면 밀어서 열림. 손님이 직원 구역으로 들어오지 못함(부속실 쪽에서는 잠김).', ha='center', fontsize=20); save(fig, 'B1_v2.1_고를것2_확대_동쪽.png', 52)
def lifts():      # 지하 승강기를 1층 줄에 맞추는 안(결정 전) — 전·후 1장
    import copy; from shapely.affinity import translate
    L = json.load(open(HERE + '../../1F/도면/승강기_지하맞춤.json')); mv = [q for q in L if q['지하']['칸'] != q['일층']['칸']]; D2 = copy.deepcopy(D); A = {**D2['칸'], **D2['코어']}; rows = []
    new = unary_union([box(*q['일층']['칸']) for q in mv]); old = unary_union([box(*q['지하']['칸']) for q in mv]); free = old.difference(new.buffer(.01))
    for q in mv:
        g, o = box(*q['일층']['칸']), box(*q['지하']['칸']); hit = {n: round(pg(r['poly']).intersection(g.difference(o)).area, 1) for n, r in A.items() if r['kind'] != 'ev' and pg(r['poly']).intersection(g.difference(o)).area > .3}; rows.append((q['id'] + (' [지하 5개 층 모두]' if q['지하다섯층같음'] == 4 else ' [지하 1층만]' if q['id'].startswith('S') else ' [지하 1층 값, 아래층은 문 방향이 또 다름]'), q['지하'], q['일층'], hit))
    for n, r in A.items():
        g = pg(r['poly'])
        if r['kind'] == 'ev':
            c = max(mv, key=lambda q: box(*q['지하']['칸']).intersection(g).area)
            if box(*c['지하']['칸']).intersection(g).area > .5 * g.area:
                r['poly'] = [list(p) for p in g.intersection(box(*c['일층']['칸']).union(g.difference(box(*c['지하']['칸'])))).exterior.coords] if g.area > 1.4 * box(*c['지하']['칸']).area else [list(p) for p in box(*c['일층']['칸']).exterior.coords]
        elif g.intersection(new).area > .3 and r['kind'] != 'stair': h = g.difference(new.buffer(.01)); h = max(h.geoms, key=lambda q: q.area) if hasattr(h, 'geoms') else h; r['poly'] = [list(p) for p in h.exterior.coords]
    w = 21; xr, yr = (2, 78), (-6, 79); h = w * (yr[1] - yr[0]) / (xr[1] - xr[0]); H = h + 10.4; fig = plt.figure(figsize=(2 * w + .6, H))
    for j, (S_, t, c) in enumerate(((s, '전 — 지금: 지하 승강로(빨강)가 1층 자리(파랑 점선)와 어긋남', '#C62828'), (Pl(D2, C), '후 — 지하 5층~지하 1층을 1층 자리(파랑)로 맞춤. 초록 = 비는 자리(옆 방에 붙임)', '#1565C0'))):
        ax = fig.add_axes([.003 + j * .5, 8.4 / H, .494, h / H]); S_.plan(ax, xr, yr, w, 13, .9, doors=())
        for q in mv:
            for g, col, ls in ((box(*q['지하']['칸']), '#C62828', '-'), (box(*q['일층']['칸']), '#1565C0', '--')) if not j else ((box(*q['일층']['칸']), '#1565C0', '-'),): x, y = g.exterior.xy; ax.plot(x, y, color=col, lw=3.4, ls=ls, zorder=45)
        if j:
            for g in getattr(free, 'geoms', [free]):
                if g.area > .3: S_.P_(ax, g, '#A5D6A7', '#2E7D32', z=44, alpha=.75)
        fig.text(.25 + j * .5, 1 - 1.55 / H, t, ha='center', fontsize=24, weight='bold', color=c)
    fig.suptitle('승강기 자리 맞추기 안 (정하지 않음) — 지하 5층~지하 1층을 1층~17층 줄에 맞추면', fontsize=31, weight='bold', y=1 - .3 / H); f = lambda b: f'{b[1]:.2f}~{b[3]:.2f}'
    for k, (i, a, b, hit) in enumerate(rows): fig.text(.02 + (k // 5) * .5, (7.6 - (k % 5) * 1.42) / H, f"{i}: y {f(a['칸'])} → {f(b['칸'])}, 문 y {a['문'][0][1]:.2f} → {b['문'][0][1]:.2f}" + (' · 문이 반대쪽(양쪽 문이면 그대로 둠)' if a['문'][0][2] != b['문'][0][2] else '') + '\n     지하 1층에서 줄어드는 방: ' + (', '.join(f'{n} {v} ㎡' for n, v in hit.items()) or '없음'), fontsize=16.5, weight='bold', va='top', linespacing=1.3)
    save(fig, 'B1_승강기맞춤안_전후.png', 50); return rows
if __name__ == '__main__':
    k = sys.argv[1:] or ['full', 'zoom', 'choice', 'lifts']
    if 'full' in k: full()
    if 'zoom' in k: zoom('마켓', '푸른장 마켓 · 수산 · 델리', (3.4, 76.6), (29.6, 66.2), 34, 18); zoom('푸드홀_마당', '푸드홀 주방 7 · 마당 · 먹거리 팝업 16', (3.4, 41), (-12.3, 31), 26, 17); zoom('와인_디저트', '해돋이 마당 · 와인 · 빵 · 디저트', (39, 76.8), (-12.3, 31), 26, 17); zoom('북쪽매장', '발효식품 · 차 · EV 홀 · 화장실', (3.8, 76.2), (59, 78.8), 34, 17, False); zoom('직원동', '직원 구역(동)', (75.8, 115.4), (-26.5, 67), 22, 16, False, 1.2); zoom('직원북', '직원 구역(북) — 탈의·검수·냉장·창고', (-6.2, 100.6), (65, 98), 36, 17, False, 1.2); zoom('주차장', '직원 주차장', (-6.2, 115.4), (-53.6, -11.4), 34, 16, False, 1.2)
    if 'choice' in k: choice()
    if 'lifts' in k: [print(r[0], r[3]) for r in lifts()]
    p = HERE + 'B1_v2.1_글씨검사결과.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update(LOG); json.dump(old, open(p, 'w'), ensure_ascii=False, indent=1)
    for n, v in LOG.items(): print(n, v)
