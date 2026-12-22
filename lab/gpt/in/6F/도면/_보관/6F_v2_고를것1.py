# 광수가 고를 것 1 — 패밀리 라운지(230㎡, 자리 60쯤)에 북쪽 둘째 문을 낼지. v2 안.json은 안 바꾸고 문 하나만 더해 거리와 그림을 냄
import sys, os, json, math; H = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, H)
import 공통67_v2 as C, 그림67_v2 as G, numpy as np; from shapely.geometry import Polygon
import matplotlib.pyplot as plt
D = json.load(open(H + '6F_v2_안.json')); R = {}
new = dict(x=12.6, y=24.0, a=0.0, w=1.4, typ='open', own='6F-34')
def run(extra):
    s = C.Plan('6F'); s.doors = D['문'] + extra; s.objs = [dict(o, _g=Polygon(o['poly'])) for o in D['objs']]
    for d in extra: assert not s.hit(C.rect(d['x'], d['y'], 0, d['w'], 2.4), claims=False, keep=False), '문 앞 막힘'
    s.grid(); g = s.graph(.3); m = s.cellmask('6F-34') & g['ok']; a = np.sort(np.stack([s.dist(g, [p]) for p in s.stairs().values()]), axis=0); f = lambda v: round(float(v[m][np.isfinite(v[m])].max()), 1); return [f(a[0]), f(a[1])]
R['전(문 하나)'] = run([]); R['후(북쪽에 둘째 문)'] = run([new]); print(R); json.dump(R, open(H + '6F_v2_고를것1_잰값.json', 'w'), ensure_ascii=False)
xr, yr = (3.4, 24), (-.5, 31); fig = plt.figure(figsize=(20, 17.6))
for j, (t, d) in enumerate((('전 — 지금 도면(문 하나)', D), ('후 — 북쪽에 문 하나 더(1.4 m)', dict(D, 문=D['문'] + [new])))):
    ax = fig.add_axes([.005 + .5 * j, .075, .49, .83]); G.draw(ax, d, xr, yr, 15, 1.5, lab=1); k = list(R.values())[j]
    ax.set_title(f'{t}\n가까운 계단까지 {k[0]} m · 막히면 둘째 계단까지 {k[1]} m', fontsize=20, weight='bold', color=('#444', '#2E7D32')[j])
    if j: ax.annotate('새 문', (12.6, 24.1), (16.5, 27.5), fontsize=26, weight='bold', color='#C2185B', arrowprops=dict(arrowstyle='-|>', color='#C2185B', lw=4), zorder=50)
fig.suptitle('6층 고를 것 1 — 다온뜰 패밀리 라운지에 둘째 문을 낼까요?', fontsize=28, weight='bold', y=.985)
G.save(fig, H, '/home/claude/review/6F_v2/', '6F_v2_고를것1_라운지둘째문.png', 60)
