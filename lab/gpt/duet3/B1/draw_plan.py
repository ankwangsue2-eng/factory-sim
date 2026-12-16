# B1 평면 초안 그림 (plan_b1.json 읽음). 실행: python3 lab/gpt/duet3/B1/draw_plan.py
import json, os, math
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Polygon as MP, FancyArrow
H = os.path.dirname(os.path.abspath(__file__))
for f in fm.findSystemFonts():
    if 'NanumGothic.ttf' in f: fm.fontManager.addfont(f); plt.rcParams['font.family'] = 'NanumGothic'
P = json.load(open(os.path.join(H, 'plan_b1.json'), encoding='utf-8'))
COL = dict(shop='#f6c89f', stall='#f4a259', wc='#9ad1d4', staff='#c7c7e8', store='#d9d2b6', kitchen='#e9a3a3', service='#b9e4b0',
           ev='#555555', stair='#8d6e63', lobby='#ffe08a', hall='#fff3c4', pipe='#bbbbbb', dock='#c9b79c', fnb='#e8c0e0', park='#e4e4e4')
def poly(ax, p, fc, ec='#333', lw=0.6, alpha=1, hatch=None, z=1):
    for pp in p:
        ax.add_patch(MP(pp[0], closed=True, fc=fc, ec=ec, lw=lw, alpha=alpha, hatch=hatch, zorder=z))
def cen(p):
    xs = [c[0] for c in p[0][0]]; ys = [c[1] for c in p[0][0]]
    a = 0; cx = cy = 0
    pts = p[0][0]
    for i in range(len(pts) - 1):
        x1, y1 = pts[i]; x2, y2 = pts[i + 1]; c = x1 * y2 - x2 * y1; a += c; cx += (x1 + x2) * c; cy += (y1 + y2) * c
    if abs(a) < 1e-6: return sum(xs) / len(xs), sum(ys) / len(ys)
    return cx / (3 * a), cy / (3 * a)

def draw(fn, xlim, zlim, title, full=True, scale=1.0):
    w = (xlim[1] - xlim[0]); h = (zlim[1] - zlim[0])
    fig, ax = plt.subplots(figsize=(w / 6 * scale, h / 6 * scale), dpi=110)
    poly(ax, P['둘레복도'], '#e9e9e9', ec='#999', lw=0.4)
    poly(ax, P['직원복도_동'], '#e9e9e9', ec='#999', lw=0.4)
    poly(ax, P['복도'], '#fffdf3', ec='none')
    for k, p in P['트인곳'].items():
        poly(ax, p, '#fff6dc', ec='#e0b000', lw=0.6, alpha=0.6)
        x, y = cen(p); ax.text(x, y - 6, k.split(' ', 1)[1], ha='center', va='center', fontsize=7, color='#7a5a00')
    for o in P['공간']:
        poly(ax, o['p'], COL.get(o['k'], '#ddd'), lw=0.7)
    poly(ax, P['외곽'], 'none', ec='#000', lw=2.2, z=3)
    for k, p in P['에스컬'].items():
        if '3 m' in k:
            poly(ax, p, 'none', ec='#c00', lw=0.8, hatch='..', z=4)
        else:
            poly(ax, p, '#cfd8dc', ec='#455a64', lw=0.8, hatch='////', z=4)
        x, y = cen(p); ax.text(x, y, k.split('(')[0] if '3 m' not in k else '', ha='center', va='center', fontsize=6, zorder=5)
    # 글자
    for o in P['공간']:
        x, y = cen(o['p'])
        if not (xlim[0] < x < xlim[1] and zlim[0] < y < zlim[1]): continue
        n = o['n']
        if o['core']:
            t = o['id'].split('.')[0] + '\n' + o['id'].split('.')[1]
            fs = 5
        else:
            t = o['id'] + '\n' + n.replace(' · ', '\n').replace('(', '\n(')
            fs = 6.2
        ax.text(x, y, t, ha='center', va='center', fontsize=fs, zorder=6, color='white' if o['k'] in ('ev', 'stair') else '#222')
    # 문 화살표 : 복도 쪽 → 방 안쪽
    byid = {o['id']: o for o in P['공간']}
    for d in P['문화살표']:
        o = byid[d['방']]; cx, cy = cen(o['p'])
        x, y = d['x'], d['z']; dx, dy = cx - x, cy - y; L = math.hypot(dx, dy) or 1
        dx, dy = dx / L * 1.6, dy / L * 1.6
        c = '#d62728' if d['쪽'] == 'C' else ('#1f77b4' if d['쪽'] in ('R', 'EC') else '#2ca02c')
        if not d['ok']: c = '#000'
        ax.add_patch(FancyArrow(x - dx * 0.5, y - dy * 0.5, dx, dy, width=0.25, head_width=0.9, head_length=0.7, color=c, zorder=7, length_includes_head=True))
    ax.axvline(300, color='#c00', lw=0.6, ls='--', zorder=2)
    ax.set_xlim(*xlim); ax.set_ylim(zlim[1], zlim[0]); ax.set_aspect('equal')
    ax.set_xticks(range(int(xlim[0] // 10 * 10), int(xlim[1]) + 1, 10)); ax.set_yticks(range(int(zlim[0] // 10 * 10), int(zlim[1]) + 1, 10))
    ax.tick_params(labelsize=6); ax.grid(True, lw=0.2, color='#bbb')
    ax.set_title(title, fontsize=11)
    if full:
        from matplotlib.lines import Line2D
        hs = [Line2D([0], [0], color='#d62728', lw=2, label='손님 복도 → 방 문(트인 입구 포함)'),
              Line2D([0], [0], color='#1f77b4', lw=2, label='직원 둘레 복도 → 방 문'),
              Line2D([0], [0], color='#2ca02c', lw=2, label='방 → 방 (계단↔부속실, 비상EV↔승강장, 손질실↔매장)'),
              Line2D([0], [0], color='#c00', lw=1, ls='--', label='대칭축 X300'),
              matplotlib.patches.Patch(fc='#e9e9e9', ec='#999', label='직원 둘레 복도(옛 B1-13 둘레 창고)'),
              matplotlib.patches.Patch(fc='#cfd8dc', hatch='////', label='에스컬레이터'),
              matplotlib.patches.Patch(fc='none', ec='#c00', hatch='..', label='영화관 에스컬 3 m 동쪽으로 옮길 때 자리')]
        ax.legend(handles=hs, loc='lower left', fontsize=6.5, framealpha=0.9)
    fig.tight_layout(); fig.savefig(os.path.join(H, fn)); plt.close(fig)

draw('평면_초안.png', (250, 378), (-82, 72), 'B1 지하 1층 새 평면 초안 (1층 19.9 v5 위층 맞춤) — 건물 + 직원 구역', scale=0.9)
draw('평면_초안_건물안.png', (261, 339), (-63, 33), 'B1 지하 1층 새 평면 초안 — 건물 안 확대 (화살표 = 복도에서 방으로 들어가는 문)', scale=1.6)
