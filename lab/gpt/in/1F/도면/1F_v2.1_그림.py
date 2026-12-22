# 1층 v2.1 그림: 전체(번호) 1 + 확대 7. 비상 전용 문 3 = 초록 문 + 노랑 띠 → 이 폴더 + /home/claude/review/1F_v2.1/
import os, sys, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from 아래층_공통_그림 import *
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; REV = '/home/claude/review/1F_v2.1/'; os.makedirs(REV, exist_ok=True)
D = json.load(open(HERE + '1F_v2.1_안.json')); C = json.load(open(HERE + '1F_v2.1_검사결과.json')) if os.path.exists(HERE + '1F_v2.1_검사결과.json') else None; s = Pl(D, C); LOG = {}; EM = [d for d in D['walls'] if d.get('비상전용')]
def mark(ax, fs, dx, dy):
    for d in EM:
        if ax.get_xlim()[0] < d['x'] < ax.get_xlim()[1] and ax.get_ylim()[0] < d['y'] < ax.get_ylim()[1]: ax.annotate('새 비상문', (d['x'], d['y']), (d['x'] + (dx if d['x'] < 40 else -dx), d['y'] + dy), fontsize=fs, weight='bold', color='#004D40', ha='center', zorder=50, bbox=dict(fc='#FFF59D', ec='#00695C'), arrowprops=dict(arrowstyle='-|>', lw=2.5, color='#00695C'))
def save(fig, n, dpi, rev=True):
    fig.savefig(HERE + n, dpi=dpi); plt.close(fig); LOG[n] = dict(글자=len(s.log), 못놓음=s.miss, 가장작은글씨pt=min([q[1] for q in s.log] or [0])); s.log, s.miss = [], []
    if rev: shutil.copy(HERE + n, REV + n)
def full():
    ch = D['바뀐곳']; H = 93 * .4 + 9.4; fig = plt.figure(figsize=(31, H)); f = lambda i: i / H; ax = fig.add_axes([.005, 1 - f(93 * .4 + 1.3), .99, f(93 * .4)]); s.plan(ax, (1.4, 78.6), (-14.3, 78.7), 31 * .99, 17, 1.05, num=20, doors=EM); mark(ax, 22, 5, 3.4)
    fig.text(.5, 1 - f(.75), D['제목'] + ' · 위 = 북 · 사람 0명', ha='center', fontsize=33, weight='bold'); fig.text(.5, f(6.95), LEG, ha='center', fontsize=16.5, linespacing=1.45); fig.text(.03, f(6.5), '지금 게임에서 바뀐 곳', fontsize=26, weight='bold', color='#C2185B'); m = (len(ch) + 1) // 2
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .49, f(5.95 - (i % m) * .77), wrap(f"{c['n']}. {c['t']}", 47).replace('\n', '\n     '), fontsize=18.5, weight='bold', va='top', linespacing=1.2)
    if C: fig.text(.03, f(.35), C['그림줄'], fontsize=19.5, weight='bold', color='#1B5E20')
    save(fig, '1F_v2.1_전체.png', 62)
def zoom(fn, t, xr, yr, wid=26, fs=17, rev=True, nf=None):
    h = wid * (yr[1] - yr[0]) / (xr[1] - xr[0]); H = h + 2.7; fig = plt.figure(figsize=(wid + .3, H)); ax = fig.add_axes([.005, 1.55 / H, .99, h / H]); s.plan(ax, xr, yr, wid, fs, 1.7, flab=True, num=22, fire=True, numfilter=nf, doors=EM); mark(ax, 20, 3.2, 2.6); fig.suptitle(f'1층 v2.1 확대 — {t}', fontsize=26, weight='bold', y=1 - .3 / H); fig.text(.5, .25 / H, LEG + '\n' + LEG2, ha='center', fontsize=12.5, linespacing=1.4); save(fig, f'1F_v2.1_확대_{fn}.png', 62, rev)
def lounge():      # 쇼룸 접수대 앞 0.64 m → 1.24 m. 전·후 그림만(도면에는 안 넣음, 광수가 고르면 넣음)
    import copy; D2 = copy.deepcopy(D); n = '쇼룸 상담·계약 라운지'; g = pg(D['칸'][n]['poly']); mv = [o for o in D2['objs'] if o['room'] == n and (o['kind'] == 'count' or o['kind'] == 'chair' and o.get('staffonly'))]
    for o in mv: o['poly'] = [[x, round(y - .6, 3)] for x, y in o['poly']]; o['box'][1] -= .6; o['box'][3] -= .6; o['new'] = 1
    c = next(o for o in mv if o['kind'] == 'count')['box']; rest = [(o['label'][:12], round(Polygon(o['poly']).distance(unary_union([Polygon(q['poly']) for q in mv])), 2)) for o in D2['objs'] if o['room'] == n and o not in mv and not o.get('mark') and not o.get('wall')]; st = round(c[1] - g.bounds[1], 2); print('옮긴 뒤 — 옆 가구까지', sorted(rest, key=lambda t: t[1])[:4], '접수대 뒤 남쪽 벽까지', st, '방', g.bounds)
    fig = plt.figure(figsize=(36, 24)); a = fig.add_axes([.004, .03, .5, .9]); s.D = D; s.plan(a, (1.4, 78.6), (-14.3, 78.7), 18, 10, .7); a.add_patch(Rectangle((30.5, 57.4), 19, 6.2, fc='none', ec='#C2185B', lw=6, zorder=60)); xr, yr = (30.9, 49.1), (57.3, 64.2)
    for i, (d, t, col, w) in enumerate(((D, '전 — 지금(접수대 앞 0.64 m)', '#C62828', .64), (D2, '후 — 접수대를 남쪽으로 0.6 m(앞 1.24 m)', '#00695C', 1.24))):
        b = fig.add_axes([.51, .5 - i * .45, .486, .4]); s.D = d; s.plan(b, xr, yr, 17.5, 20, 2, flab=True, num=0); y = next(o for o in d['objs'] if o['room'] == n and o['kind'] == 'count')['box'][3]; b.annotate('', (35.6, 62), (35.6, y), arrowprops=dict(arrowstyle='<->', lw=5, color=col), zorder=70); b.text(36.6, (62 + y) / 2, f'{w} m', fontsize=30, weight='bold', color=col, va='center', zorder=70, bbox=dict(fc='white', ec=col)); fig.text(.753, .915 - i * .45, t, ha='center', fontsize=32, weight='bold', color=col)
    s.D = D; fig.text(.254, .945, '1층 전체 — 분홍 네모 = 쇼룸 상담 라운지', ha='center', fontsize=32, weight='bold'); save(fig, '1F_v2.1_쇼룸접수대_전후.png', 55)
if __name__ == '__main__':
    k = sys.argv[1:] or ['full', 'zoom', 'lounge']
    if 'lounge' in k: lounge()
    if 'full' in k: full()
    if 'zoom' in k:
        zoom('정문', '정문 홀 · 고객센터 · 화장품 · 정문 팝업', (11, 69), (-14.4, 9), 30, 18); zoom('서쪽위', '서쪽 위 — VALDREN · paleyne', (3.4, 20.4), (31.5, 63), 19, 19); zoom('서쪽아래', '서쪽 아래 — ONYVÈRE', (3.4, 20.4), (4, 32.5), 19, 19); zoom('동쪽위', '동쪽 위 — ORLAVIN · HALVIQUE', (59.6, 76.6), (31.5, 63), 19, 19, False); zoom('동쪽아래', '동쪽 아래 — FERNOLÉ', (59.6, 76.6), (4, 32.5), 19, 19, False); zoom('영화관', '영화관 1층', (19.4, 61), (3.6, 62.6), 26, 17); zoom('북쪽', '쇼룸 · EV 홀 · 팝업존 · 화장실', (3.6, 76.4), (57.4, 78.6), 34, 17)
    p = HERE + '1F_v2.1_글씨검사결과.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update(LOG); json.dump(old, open(p, 'w'), ensure_ascii=False, indent=1)
    for n, v in LOG.items(): print(n, v)
