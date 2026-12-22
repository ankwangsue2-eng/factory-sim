# 15층 v5 그림 — 광수용(폰) 전·후 1장 + 정식 전체 1장. plan()은 v4 그림.py에서 이어받음
import os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
src = open(HERE + '_보관/15F_v4_그림.py', encoding='utf-8').read().split('# ============ 전체 ============')[0]
src = src.replace("DIR + '15F_v4_안.json'", "DIR + '15F_v5_안.json'").replace("DIR + '15F_v4_검사결과.json'", "DIR + '15F_v5_검사결과.json'")
i = src.index("    # 바뀐 곳 번호"); j = src.index("    ax.set_aspect('equal')", i); src = src[:i] + src[j:]
src = src.replace("'직원 복도 (U자, 중정 둘레) — 손님 안 옴'", "'직원 복도'").replace("'서쪽\\nEV 홀'", "'쉼 홀\\n(서)'").replace("'동쪽\\nEV 홀'", "'쉼 홀\\n(동)'").replace("(서)': 'EV 1'", "(서)': 'EV 1\\n(지나감)'").replace("(서)': 'EV 2'", "(서)': 'EV 2\\n(지나감)'").replace("(동)': 'EV 1'", "(동)': 'EV 1\\n(지나감)'").replace("(동)': 'EV 2'", "(동)': 'EV 2\\n(지나감)'")
exec(src)
RD, GR = '#D32F2F', '#2E7D32'; REV = '/home/claude/review/15F17F_승강기벽/'
import numpy as np
from PIL import Image
def hl(ax, b, col, lw=5): ax.add_patch(Rectangle((b[0], b[1]), b[2] - b[0], b[3] - b[1], fc='none', ec=col, lw=lw, ls='--', zorder=60))
def note(ax, x, y, s_, fs, c='#0D2A4A'): ax.text(x, y, s_, fontsize=fs, ha='center', va='center', color=c, weight='bold', zorder=65, linespacing=1.15, bbox=dict(fc='white', ec=c, lw=1.4, boxstyle='round,pad=0.22'))
def dim(ax, a, b, t, fs, off=(0, 0.3), c='#333'):
    ax.annotate('', xy=b, xytext=a, arrowprops=dict(arrowstyle='<|-|>', color=c, lw=2.6, mutation_scale=17, shrinkA=0, shrinkB=0), zorder=62)
    ax.text((a[0] + b[0]) / 2 + off[0], (a[1] + b[1]) / 2 + off[1], t, fontsize=fs, ha='center', va='center', weight='bold', color=c, zorder=63, bbox=dict(fc='white', ec='none', alpha=0.9, pad=0.8))
def save(fig, name):
    fig.savefig(REV + name, dpi=100); plt.close(fig); a = np.array(Image.open(REV + name).convert('RGB')); w = (a > 250).all(axis=(1, 2)); keep = np.ones(len(a), bool); run = 0
    for i, v in enumerate(w):
        run = run + 1 if v else 0
        if run > 50: keep[i] = False
    Image.fromarray(a[keep]).save(REV + name)
def wallface(ax, mode, label=''):   # 홀에서 서쪽 벽을 앞에서 봄(왼쪽 = 남)
    ax.add_patch(Rectangle((65.6, 0), 7.1, 3.2, fc='#EDE8DF', ec='#777', lw=2)); ax.add_patch(Rectangle((65.6, -0.1), 7.1, 0.1, fc='#8D8D8D'))
    if mode in ('old', 'lift'):
        for y_ in (67.375, 70.925):
            ax.add_patch(Rectangle((y_ - 0.72, 0), 1.44, 2.2, fc='#A88B5E' if mode == 'lift' else '#8F877D', ec='k', lw=1.5)); ax.add_patch(Rectangle((y_ - 0.625, 0), 1.25, 2.1, fc='#9d8465' if mode == 'lift' else '#5A5F61', ec='k', lw=1.5)); ax.plot([y_, y_], [0, 2.1], color='#333', lw=2)
            if mode == 'old': ax.add_patch(Rectangle((y_ - 0.405, 1.38), 0.81, 0.22, fc='#1F2A44')); ax.text(y_, 1.49, '이 층 안 섬', fontsize=16, color='white', ha='center', va='center', weight='bold')
            else:
                ax.add_patch(Rectangle((y_ - 0.31, 2.32), 0.62, 0.26, fc='#111', ec='#B28E5E', lw=2)); ax.text(y_, 2.45, label, fontsize=19, color='#FFDF9D', ha='center', va='center', weight='bold')
                ax.add_patch(Rectangle((y_ + 0.8, 0.95), 0.13, 0.36, fc='#423E3B')); ax.add_patch(Circle((y_ + 0.865, 1.2), 0.035, fc='#FFDD91'))
    else:
        for y0 in (66.475, 70.025):
            ax.add_patch(Rectangle((y0, 0.36), 1.8, 0.1, fc='#6E7A86', ec='k', lw=1.2)); ax.add_patch(Rectangle((y0, 0.28), 1.8, 0.08, fc='#DCD3C3', ec='k', lw=1.2))
            for q in (0.15, 1.57): ax.add_patch(Rectangle((y0 + q, 0), 0.08, 0.28, fc='#2B2D30'))
        ax.add_patch(Rectangle((68.95, 0), 0.4, 0.4, fc='#C9B48F', ec='k', lw=1.2)); ax.add_patch(matplotlib.patches.Ellipse((69.15, 0.78), 0.6, 0.8, fc='#4F7A3A', ec='#20401A'))
        ax.add_patch(Rectangle((68.75, 1.4), 0.8, 0.4, fc='#F2F1EE', ec='#777', lw=1.5)); ax.add_patch(Rectangle((68.75, 1.4), 0.06, 0.4, fc='#5B7894')); ax.text(69.18, 1.6, '직원 엘리베이터\n복도 양쪽 끝', fontsize=9.5, ha='center', va='center', weight='bold')
        ax.text(69.15, 2.45, '문·버튼 없는 벽', fontsize=26, weight='bold', color=GR, ha='center', va='center')
    ax.set_xlim(65.5, 72.8); ax.set_ylim(-0.12, 3.3); ax.set_aspect('equal'); ax.axis('off')

V5 = D; V4 = json.load(open(HERE + '_보관/15F_v4_안.json')); os.makedirs(REV, exist_ok=True)
def full(ax, fs):
    plan(ax, fs=fs, sw=1.2); ax.set_xlim(3.4, 76.6); ax.set_ylim(52.0, 78.6)
    for x, y in ((27.6, 73.2), (52.4, 73.2)): hl(ax, (x - 1.5, 65.5, x + 1.9, 72.5) if x < 40 else (x - 1.9, 65.5, x + 1.5, 72.5), GR, 5)
fig = plt.figure(figsize=(18, 33)); fig.text(0.5, 0.982, '15층 손님 승강기 입구 → 벽 + 의자', ha='center', fontsize=46, weight='bold')
ax = fig.add_axes([0.005, 0.76, 0.99, 0.20]); D = V5; full(ax, 11); ax.set_title('층 전체 (초록 네모 = 바뀐 두 곳)', fontsize=34, weight='bold', color=GR, pad=8)
xr, yr = (22.9, 30.2), (65.0, 77.2)
for j, (DD, tag, col) in enumerate(((V4, "전: 닫힌 문 + '이 층 안 섬'", RD), (V5, '후: 매끈한 벽 + 의자', GR))):
    D = DD; ax = fig.add_axes([0.01 + j * 0.5, 0.325, 0.48, 0.395]); plan(ax, fs=22, sw=2.2, xr=(0, 1), yr=(0, 1)); ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_title(tag, fontsize=36, weight='bold', color=col, pad=10)
    note(ax, 24.6, 67.4, 'EV 1\n(지나감)', 25); note(ax, 24.6, 70.9, 'EV 2\n(지나감)', 25); note(ax, 24.6, 74.6, '샤프트', 23); note(ax, 27.8, 76.4, '유리창', 21, BLUE); note(ax, 27.8, 65.35, '↓ 복도', 23)
    if j == 0:
        for y_ in (67.375, 70.925): ax.plot([26.3, 26.3], [y_ - 0.625, y_ + 0.625], color=RD, lw=11, solid_capstyle='butt', zorder=50); hl(ax, (25.95, y_ - 0.8, 26.65, y_ + 0.8), RD); note(ax, 27.55, y_, '닫힌 문', 22, RD)
    else: note(ax, 27.6, 74.7, '의자 양쪽', 25, GR); dim(ax, (26.86, 72.3), (28.75, 72.3), '1.89 m', 23)
fig.text(0.5, 0.305, '벽을 앞에서 본 모습', ha='center', fontsize=35, weight='bold')
for j, m in enumerate(('old', 'wall')): wallface(fig.add_axes([0.01 + j * 0.5, 0.17, 0.48, 0.125]), m)
fig.text(0.05, 0.085, '· 승강기는 그대로 오르내리고, 이 층 입구만 없음\n· 동쪽 홀도 거울처럼 똑같이\n· 직원 승강기·비상용·화물 승강기는 그대로 섬\n· 가운데 길 1.89 m, 비상문·점검문 앞은 비움', fontsize=33, weight='bold', va='center', linespacing=1.55, color='#222')
save(fig, '15층_전후.png')
D = V5; fig = plt.figure(figsize=(30, 11.6)); ax = fig.add_axes([0.005, 0.005, 0.99, 0.93]); full(ax, 13); ax.set_title('15층 v5 — 손님 승강기 입구 없음(벽 + 의자), 나머지는 v4 그대로', fontsize=26, weight='bold'); fig.savefig(HERE + '15F_v5_전체.png', dpi=80); plt.close(fig); print('15층 그림')
