# 지하 1층 v1 그림: 전체(번호) 1 + 확대 + 고를 것 2(전·후) → 이 폴더 + /home/claude/review/B1_v1/
import os, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE + '../../1F/도면')
from 아래층_공통_그림 import *
REV = '/home/claude/review/B1_v1/'; os.makedirs(REV, exist_ok=True)
D = json.load(open(HERE + 'B1_v1_안.json')); C = json.load(open(HERE + 'B1_v1_검사결과.json')); s = Pl(D, C); LOG = {}; WX, WY = (-18.4, 115.7), (-53.9, 98.3)
def save(fig, n, dpi, rev=True):
    fig.savefig(HERE + n, dpi=dpi); plt.close(fig); LOG[n] = dict(글자=len(s.log), 못놓음=s.miss, 가장작은글씨pt=min([q[1] for q in s.log] or [0])); s.log, s.miss = [], []
    if rev: shutil.copy(HERE + n, REV + n)
def solidlumps(ax):
    for q in D['빈덩어리']: s.P_(ax, Polygon(q), '#8A8A8A', '#555', z=1.2); c = Polygon(q).representative_point(); ax.text(c.x, c.y, '막음', fontsize=9, ha='center', va='center', color='white', zorder=9, clip_on=True)
def full():
    ch = D['바뀐곳']; pw = 32; ph = pw * (WY[1] - WY[0]) / (WX[1] - WX[0]); H = ph + 9.2; fig = plt.figure(figsize=(pw, H)); f = lambda i: i / H; ax = fig.add_axes([0, 1 - f(ph + 1.3), 1, f(ph)]); s.plan(ax, WX, WY, pw, 15.5, .9, num=20); solidlumps(ax)
    fig.text(.5, 1 - f(.75), D['제목'] + ' · 위 = 북 · 사람 0명', ha='center', fontsize=32, weight='bold'); fig.text(.5, f(6.95), LEG, ha='center', fontsize=16.5, linespacing=1.45); fig.text(.03, f(6.5), '지금 게임에서 바뀐 곳', fontsize=26, weight='bold', color='#C2185B'); m = (len(ch) + 1) // 2
    for i, c in enumerate(ch): fig.text(.03 + (i // m) * .49, f(5.95 - (i % m) * .86), wrap(f"{c['n']}. {c['t']}", 49).replace('\n', '\n     '), fontsize=18.5, weight='bold', va='top', linespacing=1.2)
    fig.text(.03, f(.35), C['그림줄'], fontsize=18, weight='bold', color='#1B5E20'); save(fig, 'B1_v1_전체.png', 62)
def zoom(fn, t, xr, yr, wid=26, fs=17, rev=True, sw=1.5):
    h = wid * (yr[1] - yr[0]) / (xr[1] - xr[0]); H = h + 2.7; fig = plt.figure(figsize=(wid + .3, H)); ax = fig.add_axes([.005, 1.55 / H, .99, h / H]); s.plan(ax, xr, yr, wid, fs, sw, flab=True, num=22, fire=True); solidlumps(ax); fig.suptitle(f'지하 1층 v1 확대 — {t}', fontsize=26, weight='bold', y=1 - .3 / H); fig.text(.5, .25 / H, LEG + '\n' + LEG2, ha='center', fontsize=12.5, linespacing=1.4); save(fig, f'B1_v1_확대_{fn}.png', 62, rev)
def note(ax, d, off, t='새 문'): ax.annotate(t, (d['x'], d['y']), (d['x'] + off[0], d['y'] + off[1]), fontsize=22, weight='bold', color='#004D40', ha='center', zorder=50, bbox=dict(fc='#FFF59D', ec='#00695C'), arrowprops=dict(arrowstyle='-|>', lw=3, color='#00695C'))
OFF = [(-9, 2), (6, 5), (-9, 3), (7, 6), (-9, 5), (3, 7), (9, 5)]
def choice():
    ds = D['옵션']['직원 통로 ↔ 계단 바로 가는 문']['doors']; V = C['값']['고를 것 2']; pw = 32; ph = pw * (WY[1] - WY[0]) / (WX[1] - WX[0]); H = ph + 3.2
    for k, dd, t, c in (('가', [], '가 — 지금 그대로(v1)', '#2E7D32'), ('나', ds, '나 — 직원 통로에서 계단으로 바로 가는 문을 냄(초록 문 7개만 다름)', '#00695C')):
        fig = plt.figure(figsize=(pw, H)); ax = fig.add_axes([0, .9 / H, 1, ph / H]); s.plan(ax, WX, WY, pw, 15.5, .9, doors=dd); solidlumps(ax)
        for d, o in zip(dd, OFF): note(ax, d, o)
        fig.text(.5, 1 - .75 / H, '지하 1층 고를 것 2 — 직원 통로와 계단을 바로 이을까요?  ' + t, ha='center', fontsize=29, weight='bold', color=c); fig.text(.5, 1 - 1.6 / H, V[k], ha='center', fontsize=22, weight='bold'); save(fig, f'B1_v1_고를것2_전체_{k}.png', 58)
    xr, yr = (56, 112), (-26.5, 56); w = 22; h = w * (yr[1] - yr[0]) / (xr[1] - xr[0]); H = h + 3.4; fig = plt.figure(figsize=(2 * w + .6, H))
    for j, (t, dd, c, k) in enumerate((('가 — 지금 그대로', [], '#2E7D32', '가'), ('나 — 새 문(초록 + 노랑 띠)', ds, '#00695C', '나'))):
        ax = fig.add_axes([.003 + j * .5, .8 / H, .494, h / H]); s.plan(ax, xr, yr, w, 17, 1.4, doors=dd); solidlumps(ax); fig.text(.25 + j * .5, 1 - 1.75 / H, t, ha='center', fontsize=28, weight='bold', color=c)
        for d, o in zip(dd, OFF):
            if d['x'] > 56: note(ax, d, o)
    fig.suptitle('지하 1층 고를 것 2 — 동쪽 직원 구역 확대(전 · 후)', fontsize=32, weight='bold', y=1 - .35 / H); fig.text(.5, .2 / H, '평소에는 직원 카드로만 열리고, 불이 나면 밀어서 열림. 손님이 직원 구역으로 들어오지 못함(부속실 쪽에서는 잠김).', ha='center', fontsize=20); save(fig, 'B1_v1_고를것2_확대_동쪽.png', 52)
if __name__ == '__main__':
    k = sys.argv[1:] or ['full', 'zoom', 'choice']
    if 'full' in k: full()
    if 'zoom' in k: zoom('마켓', '푸른장 마켓 · 수산 · 델리', (3.4, 76.6), (29.6, 66.2), 34, 18); zoom('푸드홀_마당', '푸드홀 주방 7 · 마당 · 먹거리 팝업 16', (3.4, 41), (-12.3, 31), 26, 17); zoom('와인_디저트', '해돋이 마당 · 와인 · 빵 · 디저트', (39, 76.8), (-12.3, 31), 26, 17); zoom('북쪽매장', '발효식품 · 차 · EV 홀 · 화장실', (3.8, 76.2), (59, 78.8), 34, 17, False); zoom('직원동', '직원 구역(동)', (75.8, 115.4), (-26.5, 67), 22, 16, False, 1.2); zoom('직원북', '직원 구역(북) — 탈의·검수·냉장·창고', (-6.2, 100.6), (65, 98), 36, 17, False, 1.2); zoom('주차장', '직원 주차장', (-6.2, 115.4), (-53.6, -11.4), 34, 16, False, 1.2)
    if 'choice' in k: choice()
    p = HERE + 'B1_v1_글씨검사결과.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update(LOG); json.dump(old, open(p, 'w'), ensure_ascii=False, indent=1)
    for n, v in LOG.items(): print(n, v)
