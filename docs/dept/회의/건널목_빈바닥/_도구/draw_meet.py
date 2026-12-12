# 회의 그림(광수용) — 안마다 한 장
import json, numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt, matplotlib.patches as pa
from matplotlib import font_manager as fm
for f in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc']:
    fm.fontManager.addfont(f)
plt.rcParams['font.family'] = 'Noto Sans CJK JP'
D = '/home/claude/ws/xwcheck/meet/'
LANE, BAND, STALL, XW, NEW, BAD = '#ECE9E3', '#A9CBE3', '#D4D0C8', '#3A78C8', '#2FA84F', '#E0302A'

def read_ppm(p):
    b = open(p, 'rb').read(); hdr = b.split(b'\n', 1)[0].split(); W, H = int(hdr[1]), int(hdr[2])
    return np.frombuffer(b[len(b) - W * H * 3:], np.uint8).reshape(H, W, 3), W, H

def title(ax, t, s=None):
    ax.set_title(t, fontsize=22, pad=12)
    if s: ax.text(.5, -.04, s, transform=ax.transAxes, ha='center', va='top', fontsize=14, color='#333')

def base_block(ax):
    # 칸 블록 4개 + 띠 + 차로(교차로 하나)
    ax.add_patch(pa.Rectangle((0, 0), 30, 30, fc=LANE, ec='none'))
    for (x, z) in [(0, 0), (19, 0), (0, 19), (19, 19)]:
        ax.add_patch(pa.Rectangle((x, z), 11, 11, fc=BAND, ec='none'))
        ax.add_patch(pa.Rectangle((x + (1.8 if x == 0 else 0), z + (1.8 if z == 0 else 0)), 9.2, 9.2, fc=STALL, ec='none'))
    ax.set_xlim(0, 30); ax.set_ylim(30, 0); ax.set_aspect('equal'); ax.axis('off')

def zebra(ax, x0, z0, x1, z1, c, vert):
    ax.add_patch(pa.Rectangle((x0, z0), x1 - x0, z1 - z0, fc='none', ec=c, lw=3))
    n = 6
    for i in range(n):
        if vert: ax.add_patch(pa.Rectangle((x0 + .15, z0 + (z1 - z0) * (i + .2) / n), x1 - x0 - .3, (z1 - z0) * .5 / n, fc=c, ec='none'))
        else: ax.add_patch(pa.Rectangle((x0 + (x1 - x0) * (i + .2) / n, z0 + .15), (x1 - x0) * .5 / n, z1 - z0 - .3, fc=c, ec='none'))

# ① 건널목
fig, axs = plt.subplots(1, 2, figsize=(12, 7.2))
for k, ax in enumerate(axs):
    base_block(ax)
    legs = [((11, 9.2), (19, 11), False), ((11, 19), (19, 20.8), False), ((9.2, 11), (11, 19), True), ((19, 11), (20.8, 19), True)]
    for i, (a, b, v) in enumerate(legs):
        if k == 0 and i > 0:
            ax.add_patch(pa.Circle(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), 2.6, fc='none', ec=BAD, lw=4))
        else:
            zebra(ax, a[0], a[1], b[0], b[1], XW if k == 0 or i == 0 else NEW, not v)
title(axs[0], '지금', '하늘색 길이 차로에서 끊김(빨간 동그라미)')
title(axs[1], '바꾼 뒤', '하늘색 길 줄이 차로를 건너면 → 건널목 꼭(초록)')
fig.suptitle('① 건널목: 길 줄이 이어지는 곳마다', fontsize=26, y=.99)
fig.savefig(D + '01_건널목.png', dpi=90, bbox_inches='tight'); plt.close(fig)

# ①-b 지하5층 자리
img, W, H = read_ppm(D + 'B5_empty.ppm'); j = json.load(open(D + 'B5_why.json')); e = json.load(open(D + 'B5_empty.json'))
x0, z0, cs = e['x0'], e['z0'], e['cs']
P = lambda x, z: ((x - x0) / cs, (z - z0) / cs)
img = img.copy(); mask = (img[:, :, 0] == 240) & (img[:, :, 1] == 120); img[mask] = [236, 233, 227]
fig, ax = plt.subplots(figsize=(9, 11)); ax.imshow(img); ax.axis('off')
for q in j['xw']:
    hx = abs(q['ux']) * q['L'] / 2 + abs(q['uz']) * q['W'] / 2; hz = abs(q['uz']) * q['L'] / 2 + abs(q['ux']) * q['W'] / 2
    a = P(q['x'] - hx, q['z'] - hz); ax.add_patch(pa.Rectangle(a, 2 * hx / cs, 2 * hz / cs, fc=XW, ec='none'))
nn = nm = 0
for p in j['pairs']:
    c = P(*p['c']); new = p['act'] == '새 건널목'; nn += new; nm += (not new)
    ax.add_patch(pa.Circle(c, 18, fc='none', ec=NEW if new else '#F0A020', lw=3))
ax.set_title(f'① 지하5층: 파랑 = 지금 건널목 {len(j["xw"])}개\n초록 = 새로 놓을 곳 {nn} · 주황 = 옆 건널목 넓혀 합칠 곳 {nm}', fontsize=17)
fig.savefig(D + '01b_지하5층_건널목자리.png', dpi=80, bbox_inches='tight'); plt.close(fig)

# ② 빈 바닥 → 장애인 칸 (지하5층)
img, W, H = read_ppm(D + 'B5_empty.ppm'); e = json.load(open(D + 'B5_empty.json'))
fig, ax = plt.subplots(figsize=(12, 8)); ax.imshow(img); ax.axis('off')
py0, py1 = P(0, -70)[1], P(0, 3)[1]; px0, px1 = P(258, 0)[0], P(342, 0)[0]
for o in e['empty']:
    w, l = o['x1'] - o['x0'], o['z1'] - o['z0']
    if min(w, l) < .5: continue
    d, s = min(w, l), max(w, l)
    kind, col = ('장애인', '#3A5F8F') if d >= 5.0 and s >= 3.3 else ('경차', '#7FB87A') if d >= 3.6 and s >= 2.0 else ('이륜차', '#C9A227') if d >= 2.3 and s >= 1.0 else ('빗금', '#888')
    a = P(o['x0'], o['z0']); ax.add_patch(pa.Rectangle(a, w / cs, l / cs, fc=col, ec='k', lw=1.5, alpha=.9))
    ax.text(a[0] + w / cs / 2, a[1] + l / cs / 2, kind, ha='center', va='center', fontsize=15, color='white', fontweight='bold', rotation=90 if l > w * 1.5 else 0)
ax.set_xlim(px0, px1); ax.set_ylim(py1, py0)
ax.set_title('② 지하5층 북쪽 절반: 빈 바닥(칠 없는 곳) → 무엇으로\n파랑 = 장애인 칸(깊이 5 m 이상)  초록 = 경차  노랑 = 이륜차  회색 = 빗금', fontsize=16)
fig.savefig(D + '02_빈바닥_장애인칸.png', dpi=80, bbox_inches='tight'); plt.close(fig)

# ③ 과속방지턱
fig, axs = plt.subplots(1, 2, figsize=(12, 7.2))
for k, ax in enumerate(axs):
    base_block(ax)
    if k == 0:
        ax.add_patch(pa.Rectangle((9.2, 14.3), 11.6, 1.4, fc='#E0B800', ec='k', lw=1.5))
        ax.add_patch(pa.Circle((15, 15), 6.8, fc='none', ec=BAD, lw=4))
    else:
        for z in [4.5, 25.5]:
            ax.add_patch(pa.Rectangle((11, z - .7), 8, 1.4, fc='#E0B800', ec='k', lw=1.5))
title(axs[0], '지금', '교차로 한가운데·하늘색 길까지 길게(11.5 m)')
title(axs[1], '바꾼 뒤', '곧은 차로에만, 하늘색 길 사이 폭만큼')
fig.suptitle('③ 과속방지턱: 차 다니는 폭 안에만', fontsize=26, y=.99)
fig.savefig(D + '03_과속방지턱.png', dpi=90, bbox_inches='tight'); plt.close(fig)

# ④ 화살표
def arrow(ax, x, z, dx, dz, c='#555'):
    ax.add_patch(pa.FancyArrow(x - dx * 1.2, z - dz * 1.2, dx * 2.4, dz * 2.4, width=.5, head_width=1.3, head_length=.9, fc='white', ec=c, lw=1.5))
fig, axs = plt.subplots(1, 2, figsize=(9, 9))
for k, ax in enumerate(axs):
    ax.add_patch(pa.Rectangle((0, 0), 9, 60, fc=LANE)); ax.add_patch(pa.Rectangle((0, 0), 1.8, 60, fc=BAND)); ax.add_patch(pa.Rectangle((7.2, 0), 1.8, 60, fc=BAND))
    ax.add_patch(pa.Rectangle((0, 27), 9, 9, fc='#E4E0D6')); ax.text(4.5, 31.5, '교차로', ha='center', va='center', fontsize=13)
    zs = [3, 9, 22, 25, 30, 43, 50, 56] if k == 0 else [5, 15, 22, 41, 48, 55]
    xs = [4.5, 4.5, 5.5, 4.5, 4.5, 3.8, 4.5, 4.5] if k == 0 else [4.5] * 6
    for x, z in zip(xs, zs): arrow(ax, x, z, 0, 1)
    if k == 0: arrow(ax, 4.5, 31, 1, 0); ax.add_patch(pa.Circle((4.8, 31), 3, fc='none', ec=BAD, lw=3))
    ax.set_xlim(-1, 10); ax.set_ylim(60, 0); ax.set_aspect('equal'); ax.axis('off')
title(axs[0], '지금', '간격 들쭉날쭉\n교차로 안에서 겹침')
title(axs[1], '바꾼 뒤', '교차로 나가서 5 m·들어가기\n5 m 앞, 사이는 같은 간격')
fig.suptitle('④ 화살표: 같은 간격, 차로 가운데', fontsize=24, y=1.0)
fig.savefig(D + '04_화살표.png', dpi=90, bbox_inches='tight'); plt.close(fig)

# ⑤ 차량 동선 (지하3층)
img, W, H = read_ppm(D + 'B3_empty.ppm'); e = json.load(open(D + 'B3_empty.json'))
img = img.copy(); mask = (img[:, :, 0] == 240) & (img[:, :, 1] == 120); img[mask] = [236, 233, 227]
x0, z0, cs = e['x0'], e['z0'], e['cs']; P = lambda x, z: ((x - x0) / cs, (z - z0) / cs)
OW = [((252.6, 49.2), (252.6, -69.5)), ((279.3, -43.1), (279.3, 40.2)), ((299.1, -60.5), (299.1, 40.2)), ((318.7, 40.2), (318.7, -43.1)), ((340.4, -69.5), (340.4, 49.2)), ((340.4, 49.2), (252.9, 49.2)), ((261.3, 5.5), (331.4, 5.5)), ((318.7, -43.1), (281.4, -43.1)), ((252.9, -69.5), (340.4, -69.5))]
fig, axs = plt.subplots(1, 2, figsize=(15, 10))
for k, ax in enumerate(axs):
    ax.imshow(img); ax.axis('off')
    for i, (a, b) in enumerate(OW):
        if k == 0 and i == 1: a, b = b, a
        pa_, pb = P(*a), P(*b); col = NEW if (k == 1 and i == 1) else '#C0392B'
        ax.annotate('', xy=pb, xytext=pa_, arrowprops=dict(arrowstyle='-|>', lw=4, color=col, mutation_scale=28))
    c = P(279.3, -43.1)
    if k == 0:
        ax.plot([c[0] - 25, c[0] + 25], [c[1] - 25, c[1] + 25], color=BAD, lw=6); ax.plot([c[0] - 25, c[0] + 25], [c[1] + 25, c[1] - 25], color=BAD, lw=6)
    else:
        ax.add_patch(pa.Circle(c, 26, fc='none', ec=NEW, lw=4))
title(axs[0], '지금', 'X: 두 줄이 들어오기만 하고 나갈 길 없음(부딪힘)')
title(axs[1], '바꾼 뒤', '초록 줄 하나만 방향을 뒤집음 → 막힌 곳 0')
fig.suptitle('⑤ 차 다니는 길(지하3층, 지하4·5층도 같음)', fontsize=24, y=.98)
fig.savefig(D + '05_차량동선.png', dpi=75, bbox_inches='tight'); plt.close(fig)

# ⑥ 진입금지 표시
fig, ax = plt.subplots(figsize=(10, 6.5))
ax.add_patch(pa.Rectangle((0, 0), 40, 9, fc=LANE)); ax.add_patch(pa.Rectangle((15.5, 9), 9, 16, fc=LANE))
for x in [6, 14, 30]: arrow(ax, x, 4.5, 1, 0)
arrow(ax, 20, 19, 0, -1)
ax.add_patch(pa.Circle((20, 12.5), 2.3, fc='#D32F2F')); ax.add_patch(pa.Rectangle((18.6, 12.1), 2.8, .8, fc='white'))
ax.text(20, 16.0, '진입금지', ha='center', va='center', fontsize=16, color='#D32F2F', fontweight='bold', rotation=0)
ax.text(27, 13, '← 차로 끝(나오는 쪽)마다\n빨간 표지 + 바닥 글씨', fontsize=14, va='center')
ax.set_xlim(0, 40); ax.set_ylim(25, 0); ax.set_aspect('equal'); ax.axis('off')
ax.set_title('⑥ 거꾸로 들어갈 수 있는 곳 = 진입금지', fontsize=24)
fig.savefig(D + '06_진입금지.png', dpi=90, bbox_inches='tight'); plt.close(fig)
print('ok')
