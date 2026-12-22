# 1층 v1 그림: 전체(번호) 1 + 확대 5 + 고를 것 1(전·후) → 이 폴더 + /home/claude/review/1F_v1/
import os, sys, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from 아래층_공통_그림 import *
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; REV = '/home/claude/review/1F_v1/'; os.makedirs(REV, exist_ok=True)
D = json.load(open(HERE + '1F_v1_안.json')); C = json.load(open(HERE + '1F_v1_검사결과.json')) if os.path.exists(HERE + '1F_v1_검사결과.json') else None; s = Pl(D, C); LOG = {}
def save(fig, n, dpi, rev=True):
    fig.savefig(HERE + n, dpi=dpi); plt.close(fig); LOG[n] = dict(글자=len(s.log), 못놓음=s.miss, 가장작은글씨pt=min([q[1] for q in s.log] or [0])); s.log, s.miss = [], []
    if rev: shutil.copy(HERE + n, REV + n)
def full():
    ch = D['바뀐곳']; H = 93 * .4 + 9.4; fig = plt.figure(figsize=(31, H)); f = lambda i: i / H; ax = fig.add_axes([.005, 1 - f(93 * .4 + 1.3), .99, f(93 * .4)]); s.plan(ax, (1.4, 78.6), (-14.3, 78.7), 31 * .99, 17, 1.05, num=20)
    fig.text(.5, 1 - f(.75), D['제목'] + ' · 위 = 북 · 사람 0명', ha='center', fontsize=33, weight='bold'); fig.text(.5, f(6.95), LEG, ha='center', fontsize=16.5, linespacing=1.45); fig.text(.03, f(6.5), '지금 게임에서 바뀐 곳', fontsize=26, weight='bold', color='#C2185B'); m = (len(ch) + 1) // 2
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .49, f(5.95 - (i % m) * .86), wrap(f"{c['n']}. {c['t']}", 47).replace('\n', '\n     '), fontsize=18.5, weight='bold', va='top', linespacing=1.2)
    if C: fig.text(.03, f(.35), C['그림줄'], fontsize=19.5, weight='bold', color='#1B5E20')
    save(fig, '1F_v1_전체.png', 62)
def zoom(fn, t, xr, yr, wid=26, fs=17, rev=True, nf=None):
    h = wid * (yr[1] - yr[0]) / (xr[1] - xr[0]); H = h + 2.7; fig = plt.figure(figsize=(wid + .3, H)); s.plan(fig.add_axes([.005, 1.55 / H, .99, h / H]), xr, yr, wid, fs, 1.7, flab=True, num=22, fire=True, numfilter=nf); fig.suptitle(f'1층 v1 확대 — {t}', fontsize=26, weight='bold', y=1 - .3 / H); fig.text(.5, .25 / H, LEG + '\n' + LEG2, ha='center', fontsize=12.5, linespacing=1.4); save(fig, f'1F_v1_확대_{fn}.png', 62, rev)
def choice():
    q = D['옵션']['영화관 비상 전용 문']; ds = q['doors']; V = (C or {}).get('값', {}).get('고를 것 1', {}); H = 2 * 62 * .4 * .8 + 6; fig = plt.figure(figsize=(26, 2 * (26 * 52 / 64 + 1.9) + 1.8)); H = fig.get_size_inches()[1]; h = 26 * 52 / 64
    for j, (t, dd, c) in enumerate((('가 — 지금 그대로(v1): 영화관에서 나가는 길 = 정문 하나', [], '#2E7D32'), ('나 — 평소 닫힌 비상 전용 문 3개(초록 문 + 노랑 띠)', ds, '#00695C'))):
        ax = fig.add_axes([.005, (H - 1.6 - (j + 1) * (h + 1.9) + 1.0) / H, .99, h / H]); s.plan(ax, (8, 72), (-.5, 51.5) if 0 else (12.5, 64.5), 26, 17, 1.7, num=0, doors=dd); fig.text(.5, (H - 1.6 - j * (h + 1.9) + .0) / H, t, ha='center', fontsize=30, weight='bold', color=c)
        v = V.get('가나'[j]); fig.text(.5, (H - 1.6 - j * (h + 1.9) - .5) / H, v or '', ha='center', fontsize=20, weight='bold')
        for d in dd: ax.annotate('새 비상 문', (d['x'], d['y']), (d['x'] + (-3.6 if d['x'] < 40 else 3.6), d['y'] + 3.2), fontsize=23, weight='bold', color='#004D40', ha='center', zorder=50, bbox=dict(fc='#FFF59D', ec='#00695C'), arrowprops=dict(arrowstyle='-|>', lw=3, color='#00695C'))
    fig.suptitle('1층 고를 것 1 — 영화관에 평소 닫힌 비상 문을 둘까요?', fontsize=32, weight='bold', y=1 - .35 / H); fig.text(.5, .2 / H, '평소에는 잠긴 것처럼 닫혀 있고, 불이 나면 안에서 밀어서 열림. 영화관 북쪽 일반문은 두 안 모두 닫힌 그대로.', ha='center', fontsize=19); save(fig, '1F_v1_고를것1_확대.png', 58)
    H = 93 * .4 + 3.2; fig = plt.figure(figsize=(31, H)); ax = fig.add_axes([.005, .9 / H, .99, 93 * .4 / H]); s.plan(ax, (1.4, 78.6), (-14.3, 78.7), 31 * .99, 17, 1.05, doors=ds)
    for d in ds: ax.annotate('새 비상 문 (고를 것 1)', (d['x'], d['y']), (d['x'] + (-6 if d['x'] < 40 else 6), d['y'] + 4), fontsize=23, weight='bold', color='#004D40', ha='center', zorder=50, bbox=dict(fc='#FFF59D', ec='#00695C'), arrowprops=dict(arrowstyle='-|>', lw=3, color='#00695C'))
    fig.suptitle('1층 고를 것 1 — "나"를 골랐을 때 층 전체 (초록 문 3개만 다름)', fontsize=32, weight='bold', y=1 - .5 / H); save(fig, '1F_v1_고를것1_전체.png', 58)
if __name__ == '__main__':
    k = sys.argv[1:] or ['full', 'zoom', 'choice']
    if 'full' in k: full()
    if 'zoom' in k:
        zoom('정문', '정문 홀 · 고객센터 · 화장품 · 정문 팝업', (11, 69), (-14.4, 9), 30, 18); zoom('서쪽위', '서쪽 위 — VALDREN · paleyne', (3.4, 20.4), (31.5, 63), 19, 19); zoom('서쪽아래', '서쪽 아래 — ONYVÈRE', (3.4, 20.4), (4, 32.5), 19, 19); zoom('동쪽위', '동쪽 위 — ORLAVIN · HALVIQUE', (59.6, 76.6), (31.5, 63), 19, 19, False); zoom('동쪽아래', '동쪽 아래 — FERNOLÉ', (59.6, 76.6), (4, 32.5), 19, 19, False); zoom('영화관', '영화관 1층', (19.4, 61), (3.6, 62.6), 26, 17); zoom('북쪽', '쇼룸 · EV 홀 · 팝업존 · 화장실', (3.6, 76.4), (57.4, 78.6), 34, 17)
    if 'choice' in k: choice()
    p = HERE + '1F_v1_글씨검사결과.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update(LOG); json.dump(old, open(p, 'w'), ensure_ascii=False, indent=1)
    for n, v in LOG.items(): print(n, v)
