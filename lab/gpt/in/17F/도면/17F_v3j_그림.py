# 17층 v3j 그림 — 광수용(폰) 1장(전·후) + 정식 전체 1장. 그리는 틀 = v3h 그림 함수 + v3i 고침
import json, copy, os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
src = open(HERE + '_보관/17F_v3i_그림.py', encoding='utf-8').read().split('# ===== 전체 (층 전체) =====')[0]
HERE0 = HERE
import builtins; _open = builtins.open       # 옛 그림 코드가 도면 폴더에서 찾던 옛 판 파일을 _보관에서 읽게(읽기만)
def _op(p, *a, **k):
    if isinstance(p, str) and p.startswith(HERE0) and not os.path.exists(p):
        q = HERE0 + '_보관/' + os.path.basename(p)
        if os.path.exists(q): p = q
    return _open(p, *a, **k)
builtins.open = _op
exec(src); builtins.open = _open
import matplotlib
from matplotlib.patches import Rectangle, Circle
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

V3I = json.load(open(HERE0 + '_보관/17F_v3i_나_안.json')); V3J = json.load(open(HERE0 + '17F_v3j_나_안.json')); os.makedirs(REV, exist_ok=True)
def lifts(ax, on, lw):
    for x in (26.3, 53.7):
        for y in (67.375, 70.925): ax.plot([x, x], [y - 0.625, y + 0.625], color='#D32F2F' if on else '#777', lw=lw, solid_capstyle='butt', zorder=55)
fig = plt.figure(figsize=(18, 33)); fig.text(0.5, 0.982, '17층 손님 승강기 4대가 섬', ha='center', fontsize=48, weight='bold')
ax = fig.add_axes([0.005, 0.80, 0.99, 0.155]); setup(ax, (3.4, 76.6), (61.8, 78.6)); draw(ax, V3J, 0.1); lifts(ax, True, 6)
for t in list(ax.texts): t.set_visible(False)
for x, y, s_ in ((6.6, 66, '샴페인 바'), (73.4, 66.4, '프라이빗\n룸'), (40, 70.5, 'VIP 라운지'), (40, 64.4, '복도'), (27.8, 74.2, '승강기 홀'), (52.2, 74.2, '승강기 홀'), (17.2, 72.4, '비상용'), (62.8, 72.4, '비상용'), (21.2, 72, '계단'), (58.8, 72, '계단'), (12, 70, '화장실'), (68, 70, '화장실'), (24.8, 69.1, '손님\n승강기'), (55.2, 69.1, '손님\n승강기')): ax.text(x, y, s_, fontsize=15, weight='bold', ha='center', va='center', zorder=70, bbox=dict(fc='white', ec='none', alpha=0.85, pad=0.8))
for b in ((23.1, 65.5, 29.4, 72.8), (50.6, 65.5, 56.9, 72.8)): hl(ax, b, GR, 5)
ax.set_title('층 전체 (초록 네모 = 바뀐 두 곳)', fontsize=34, weight='bold', color=GR, pad=8)
xr, yr = (22.9, 30.2), (65.0, 77.2)
for j, (DD, tag, col) in enumerate(((V3I, "전: 닫힌 문 + '이 층 안 섬'", RD), (V3J, '후: 승강기가 서고 문이 열림', GR))):
    ax = fig.add_axes([0.01 + j * 0.5, 0.355, 0.48, 0.405]); setup(ax, xr, yr); draw(ax, DD, 0.1)
    for t in list(ax.texts): t.set_visible(False)
    ax.set_title(tag, fontsize=36, weight='bold', color=col, pad=10); lifts(ax, bool(j), 13)
    note(ax, 24.6, 67.4, '손님\n승강기 1', 24); note(ax, 24.6, 70.9, '손님\n승강기 2', 24); note(ax, 27.7, 76.2, '유리창', 21, '#1565C0'); note(ax, 27.7, 65.4, '↓ 복도', 23); note(ax, 27.7, 75.2, '라운지 문 →', 20)
    if j == 0:
        for y_ in (67.375, 70.925): hl(ax, (25.95, y_ - 0.8, 26.65, y_ + 0.8), RD); note(ax, 27.5, y_, '안 섬', 24, RD)
    else:
        for y_ in (67.375, 70.925): ax.add_patch(Rectangle((26.35, y_ - 0.75), 1.5, 1.5, fc='#A5D6A7', ec=GR, lw=3, alpha=0.6, zorder=40)); ax.text(27.1, y_, '비움\n1.5 m', fontsize=22, weight='bold', color='#1B5E20', ha='center', va='center', zorder=66)
        dim(ax, (26.35, 69.15), (28.75, 69.15), '2.45 m', 23)
fig.text(0.5, 0.335, '벽을 앞에서 본 모습', ha='center', fontsize=35, weight='bold')
for j, m in enumerate(('old', 'lift')): wallface(fig.add_axes([0.01 + j * 0.5, 0.20, 0.48, 0.125]), m, '17F ↓')
fig.text(0.05, 0.105, '· 4대 모두 17층까지 올라와서 문이 열림\n· 문·버튼·층 표시는 다른 층과 똑같이\n· 의자·화분은 그대로(문 앞을 안 막음)\n· 동쪽 홀도 거울처럼 똑같이', fontsize=33, weight='bold', va='center', linespacing=1.55, color='#222')
save(fig, '17층_승강기홀_전후.png')
fig = plt.figure(figsize=(30, 8.2)); ax = fig.add_axes([0.005, 0.005, 0.99, 0.91]); setup(ax, (3.3, 76.7), (61.6, 79.2)); draw(ax, V3J, 5); lifts(ax, True, 6); ax.set_title('17층 v3j — 손님 승강기 문 4개(빨강)를 넣음, 가구는 v3i 그대로', fontsize=24, weight='bold'); fig.savefig(HERE0 + '17F_v3j_나_전체.png', dpi=80); plt.close(fig); print('17층 그림')
