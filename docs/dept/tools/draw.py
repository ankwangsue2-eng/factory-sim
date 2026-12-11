# floors.json → 층별 평면 그림 + 총괄 그림 (자료 좌표로 그림: 위 = 북)
import json, sys, math
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, FancyArrow, Circle
from matplotlib import font_manager as fm
from geom import OUTER, INNER, OX, OZ, D
for fp in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc']:
    try: fm.fontManager.addfont(fp)
    except Exception: pass
plt.rcParams['font.family'] = 'Noto Sans CJK JP'
plt.rcParams['axes.unicode_minus'] = False
import os as _os
OUT = _os.environ.get('JYP_OUT', '/home/claude/ws/JYP/평면/')
COL = dict(shop='#f6d9a8', food='#f4b183', fnb='#f8c8c8', culture='#c9b6e4', service='#d9d9d9', staff='#cfd8dc',
           lobby='#fff2b3', hall='#fff2b3', parking='#e8eef5', mech='#bfbfbf', outdoor='#cfe8c0', void='#ffffff',
           dock='#d7ccc8', wc='#b3e0f2', store='#e0e0e0', view='#b7e4f9', stall='#ffffff')
CORE = dict(stair='#5b6b7a', ev='#2f4858', esc='#e07a5f', vest='#8796a5', wc='#b3e0f2', shaft='#a0a0a0', hall='#fff2b3', room='#d9d9d9')
def dxy(p): return [(X - OX, OZ - Z) for X, Z in p]
def addpoly(ax, P, fc, ec='#333', lw=0.6, z=1, hatch=None, alpha=1):
    for pp in P:
        ax.add_patch(MP(dxy(pp['outer']), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, hatch=hatch, alpha=alpha))
        for h in pp['holes']: ax.add_patch(MP(dxy(h), closed=True, fc='white', ec=ec, lw=lw, zorder=z + 0.1))
def cen(P):
    import shapely.geometry as G
    best = max(P, key=lambda pp: G.Polygon(dxy(pp['outer'])).area)
    g = G.Polygon(dxy(best['outer']), [dxy(h) for h in best['holes']])
    p = g.representative_point(); return p.x, p.y, g
def draw_floor(ax, fl, small=False, legend=True):
    ax.plot(*OUTER.exterior.xy, color='#9aa7b4', lw=0.8, ls='--', zorder=0)
    ax.plot(*INNER.exterior.xy, color='#9aa7b4', lw=0.6, ls=':', zorder=0)
    addpoly(ax, fl['plate'], '#f7f7f7', '#222', 1.6 if not small else 0.8, 0.5)
    addpoly(ax, fl['corridors']['polys'], '#fffbe6', '#c9b458', 0.3, 0.8)
    for r in fl['rooms']:
        fc = COL.get(r['cat'], '#eeeeee')
        addpoly(ax, r['poly'], fc, '#555', 0.5, 1, hatch='//' if r.get('void') else None, alpha=0.95)
    for c in fl['cores']:
        for p in c['parts']:
            addpoly(ax, p['poly'], CORE.get(p['kind'], '#999'), '#222', 0.5, 2)
            if not small and p['kind'] in ('stair', 'ev', 'esc'):
                x, y, g = cen(p['poly'])
                if p['kind'] == 'ev':
                    b = g.bounds; ax.plot([b[0], b[2]], [b[1], b[3]], color='w', lw=0.5, zorder=3); ax.plot([b[0], b[2]], [b[3], b[1]], color='w', lw=0.5, zorder=3)
                txt = {'stair': f'계단{c["id"]}', 'ev': 'EV', 'esc': '에스컬'}[p['kind']]
                ax.text(x, y, txt, ha='center', va='center', fontsize=5.5, color='w', zorder=4, rotation=0)
    if 'parking' in fl:
        for s in fl['parking']['stalls']:
            addpoly(ax, [s['poly']], {'': '#ffffff', '장애인': '#9ad0f5', '전기차': '#b9f0b0', '2단': '#f3d9fa', '임산부': '#f4b6c8', '발렛': '#e7d2f5'}.get(s.get('t', ''), '#fff'), '#7f8fa6', 0.25, 1.5)
    if not small:
        for l in fl['corridors']['lines']:
            xy = dxy(l['pts']); ax.plot([p[0] for p in xy], [p[1] for p in xy], color='#d4a017', lw=0.6, ls='-.', zorder=1.6)
        for d in fl['doors']:
            x, y = d['pos'][0] - OX, OZ - d['pos'][1]
            ax.plot(x, y, 's', ms=2.2, color='#c0392b', zorder=5)
        for r in fl['rooms']:
            x, y, g = cen(r['poly'])
            if g.area < 12: continue
            fs = 7 if g.area > 150 else 5.5
            ax.text(x, y, r['name'], ha='center', va='center', fontsize=fs, zorder=6, wrap=True,
                    bbox=dict(boxstyle='round,pad=0.12', fc='white', ec='none', alpha=0.6))
    ax.set_xlim(-8, 88); ax.set_ylim(-16, 90 if not small else 82)
    ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
def scale_north(ax, small=False):
    x0, y0 = -6, -13
    for i in range(4):
        ax.add_patch(MP([(x0 + i * 5, y0), (x0 + i * 5 + 5, y0), (x0 + i * 5 + 5, y0 + 0.8), (x0 + i * 5, y0 + 0.8)], fc='k' if i % 2 == 0 else 'w', ec='k', lw=0.5))
    if not small:
        for v in (0, 10, 20): ax.text(x0 + v, y0 + 1.4, f'{v}' + (' m' if v == 20 else ''), ha='center', fontsize=7)
    ax.annotate('', xy=(86, 86), xytext=(86, 78), arrowprops=dict(arrowstyle='-|>', lw=1.4, color='k'))
    ax.text(86, 87, '북', ha='center', va='bottom', fontsize=9 if not small else 6, weight='bold')
def legend(ax, fl):
    import matplotlib.patches as mpa
    NM = dict(shop='매장', food='식품', fnb='식당·카페', culture='문화·이벤트', service='고객 편의', staff='직원·사무', lobby='로비·홀',
              parking='주차', mech='기계·전기', outdoor='야외(면적 제외)', dock='하역·물류', wc='화장실', store='창고', view='전망')
    used = sorted({r['cat'] for r in fl['rooms']} & set(NM))
    h = [mpa.Patch(fc=COL[k], ec='#555', label=NM[k]) for k in used]
    h += [mpa.Patch(fc=CORE['stair'], label='계단(피난)'), mpa.Patch(fc=CORE['ev'], label='엘리베이터'), mpa.Patch(fc=CORE['esc'], label='에스컬레이터'),
          mpa.Patch(fc='#fffbe6', ec='#c9b458', label='순환 통로'), plt.Line2D([], [], marker='s', ls='', color='#c0392b', ms=4, label='문')]
    ax.legend(handles=h, loc='upper left', fontsize=7, frameon=True, ncol=1, bbox_to_anchor=(0.0, 1.0))
def main():
    J = json.load(open(OUT + 'floors.json'))
    FL = J['floors']
    order = {f['name']: i for i, f in enumerate(FL)}
    for fl in []:
        fig, ax = plt.subplots(figsize=(11, 11.5), dpi=150)
        draw_floor(ax, fl); scale_north(ax); legend(ax, fl)
        t = f"{fl['label']}  —  바닥 {fl['y']:+.1f} m · 층고 {fl['h']} m · 바닥면적 {fl['area']:,.0f} ㎡"
        ax.set_title(t, fontsize=13, loc='left')
        fig.text(0.01, 0.01, '회색 점선 = 3D 바깥선(지상 외피), 점선 안 = 중정. 위 = 북쪽. 숫자 단위 m.', fontsize=7, color='#555')
        fig.tight_layout(); fn = f"{OUT}{order[fl['name']]:02d}_{fl['name']}.png"; fig.savefig(fn); plt.close(fig)
    # 총괄: 위층이 위로
    n = len(FL); cols = 6; rows = math.ceil(n / cols)
    fig, axs = plt.subplots(rows, cols, figsize=(cols * 4.2, rows * 4.5), dpi=110)
    for k, ax in enumerate(axs.flat):
        if k >= n: ax.axis('off'); continue
        fl = FL[n - 1 - k]
        draw_floor(ax, fl, small=True); scale_north(ax, True)
        ax.set_title(f"{fl['label']}  {fl['area']:,.0f}㎡\n{fl.get('title', '')}", fontsize=9)
    tt = J['totals']
    fig.suptitle(f"말굽 고리 건물 백화점 — 층별 평면 총괄 (지하 5층·지상 17층)   연면적 {tt['gross']:,}㎡ (허가안 {tt['permit']:,}㎡) · 주차 {tt['parking']}대", fontsize=16)
    fig.tight_layout(rect=(0, 0, 1, 0.97)); fig.savefig(OUT + '00_총괄.png'); plt.close(fig)
if __name__ == '__main__': main()
