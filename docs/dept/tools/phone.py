# 폰에서 한 장씩 보기 좋은 층별 평면 그림(세로 1080×1920) → ../층별/NN_층.png
# 실행: python3 phone.py [층이름 ...]  (없으면 모든 층)
import json, sys, math, textwrap
from shapely.geometry import LineString
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpa
from matplotlib.patches import Polygon as MP
import shapely.geometry as G
from draw import COL, CORE, dxy, addpoly, OUT
from geom import OUTER, INNER, OX, OZ
plt.rcParams['font.family'] = 'Noto Sans CJK JP'
DIR = OUT + '층별/'
NM = dict(shop='매장', food='식품', fnb='식당·카페', culture='문화·영화', service='고객 편의', staff='직원·사무', lobby='로비·홀',
          parking='주차', mech='기계·전기', outdoor='야외', dock='하역·물류', wc='화장실', store='창고', view='전망', queue='줄 서는 곳')
COL = dict(COL, queue='#ffd166', view='#9ad9f2', culture='#c3aee8')
def gp(pp): return G.Polygon(dxy(pp['outer']), [dxy(h) for h in pp['holes']]).buffer(0)
def wrap(s, n): return '\n'.join(textwrap.wrap(s, n, break_long_words=False)) if len(s) > n else s
def esc_arrows(ax, e):
    """에스컬레이터 교차형 줄 화살표(floors.json esc, 2026-12-11): 빨강 = 오르기, 파랑 = 내리기.
    실선 = 이 층 구멍(이 층 ↔ 위층), 점선 = 맨 위 층에서 아래층 기계(올라와 내리는 곳·타고 내려가는 곳)."""
    (X0, Z0), (X1, Z1) = e['ends']; L = e['len']
    def pt(end_from, lane, t):          # 끝 end_from에서 t m 들어간 줄 가운데(자료 좌표)
        o = e['lanes'][lane]['off']
        if end_from == 0: X, Z = X0 + (X1 - X0) * t / L, Z0 + (Z1 - Z0) * t / L
        else: X, Z = X1 + (X0 - X1) * t / L, Z1 + (Z0 - Z1) * t / L
        return X + o[0] - OX, OZ - (Z + o[1])
    fi = e.get('floor_in') or {}
    def arrow(frm, lane, col, ls, txt):
        t0, t1 = 1.2, L - 1.2
        if fi and fi['end'] == frm: t0 += fi['m']        # 덮은 승강장 칸은 빼고
        elif fi: t1 -= fi['m']
        a = pt(frm, lane, t0); b = pt(frm, lane, t1)
        ax.annotate('', xy=b, xytext=a, arrowprops=dict(arrowstyle='-|>', lw=2.2, color=col, ls=ls, mutation_scale=14, shrinkA=0, shrinkB=0), zorder=8)
        m = pt(frm, lane, (t0 + t1) / 2)
        ax.text(m[0], m[1], txt, ha='center', va='center', fontsize=6.2, color=col, weight='bold', zorder=9, rotation=0,
                bbox=dict(boxstyle='round,pad=0.1', fc='white', ec=col, lw=0.5, alpha=0.9))
    UP, DN = '#d1242f', '#1f6feb'
    w = e.get('well'); b = e.get('below')
    if w:
        arrow(w['up']['lo'], w['up']['lane'], UP, '-', f"↑{w['to']}")
        arrow(1 - w['down']['lo'], w['down']['lane'], DN, '-', '↓')
    elif b:
        arrow(1 - b['up']['hi'], b['up']['lane'], UP, (0, (3, 2)), f"↑{b['frm']}에서")
        arrow(b['down']['hi'], b['down']['lane'], DN, (0, (3, 2)), f"↓{b['frm']}")
    if fi:
        q0 = [pt(fi['end'], ln, 0) for ln in (0, 1)]; q1 = [pt(fi['end'], ln, fi['m']) for ln in (0, 1)]
        hw = [(q0[0][0] - q0[1][0]) / 2, (q0[0][1] - q0[1][1]) / 2]
        cs = [(q0[0][0] + hw[0], q0[0][1] + hw[1]), (q0[1][0] - hw[0], q0[1][1] - hw[1]), (q1[1][0] - hw[0], q1[1][1] - hw[1]), (q1[0][0] + hw[0], q1[0][1] + hw[1])]
        ax.add_patch(MP(cs, closed=True, fc='#f4f4f4', ec='#555', lw=0.5, hatch='..', zorder=7.5))
def render(fl, idx, view=None, fn=None):
    fig = plt.figure(figsize=(7.2, 12.8), dpi=150)
    fig.patch.set_facecolor('white')
    # 머리
    fig.text(0.05, 0.965, fl['label'], fontsize=34, weight='bold', va='top')
    fig.text(0.05, 0.915, fl.get('title', ''), fontsize=15, va='top', color='#333')
    sub = f"바닥 높이 {fl['y']:+.1f} m   층고 {fl['h']:g} m" if fl['name'] != 'RF' else f"옥상 바닥 {fl['y']:+.1f} m"
    sub2 = f"바닥 넓이 {fl['area']:,.0f} ㎡" if fl['name'] != 'RF' else '바닥 넓이에 안 들어감'
    if 'parking' in fl: sub2 += f"   ·   주차 {fl['parking']['count']}대" + (f"(2단 {fl['parking']['double_deck']}칸 포함)" if fl['parking'].get('double_deck') else '')
    fig.text(0.05, 0.882, sub, fontsize=13, va='top', color='#555')
    fig.text(0.05, 0.860, sub2, fontsize=13, va='top', color='#555')
    ax = fig.add_axes([0.01, 0.185, 0.98, 0.67])
    ax.plot(*OUTER.exterior.xy, color='#9aa7b4', lw=0.8, ls='--', zorder=0)
    addpoly(ax, fl['plate'], '#f4f4f4', '#222', 1.6, 0.5)
    addpoly(ax, fl['corridors']['polys'], '#fffbe6', '#c9b458', 0.4, 0.8)
    for r in fl['rooms']:
        addpoly(ax, r['poly'], COL.get(r['cat'], '#eee'), '#666', 0.5, 1, hatch='///' if r.get('void') else None)
    for c in fl['cores']:
        for p in c['parts']:
            addpoly(ax, p['poly'], CORE.get(p['kind'], '#999'), '#222', 0.4, 2)
    if 'parking' in fl:
        for s in fl['parking']['stalls']:
            addpoly(ax, [s['poly']], {'': '#ffffff', '장애인': '#7fb8ec', '전기차': '#9be29b', '2단': '#f3d9fa', '임산부': '#f4b6c8', '발렛': '#e7d2f5'}.get(s['t'], '#fff'), '#8796a5', 0.25, 1.5)
        addpoly(ax, fl['parking'].get('columns', []), '#333333', '#333333', 0.2, 1.6)
    for c in fl['cores']:
        for p in c['parts']:
            if p['kind'] not in ('stair', 'esc'): continue
            g = max((gp(pp) for pp in p['poly']), key=lambda q: q.area); q = g.representative_point()
            t = f"계단\n{c['id']}" if p['kind'] == 'stair' else '에스컬'
            if p['kind'] == 'esc' and p.get('esc'): esc_arrows(ax, p['esc']); continue
            ax.text(q.x, q.y, t, ha='center', va='center', fontsize=6.5, color='w', weight='bold', zorder=6, linespacing=0.9)
    # 2차: 다리(가·나), 비움 칸, 바깥 벽 종류, 중정 스크린
    for b in fl.get('bridges', []):
        addpoly(ax, b['poly'], '#e6f4fb', '#1f6f99', 1.2, 2.5)
        addpoly(ax, b['walk_poly'], '#fffbe6', '#c9b458', 0.4, 2.6)
        rf = b.get('roof', {})
        for st in rf.get('store', []):
            ax.add_patch(MP(dxy(st['outer']), closed=True, fc='none', ec='#7b3fa0', lw=1.0, ls=':', hatch='xx', zorder=6))
        for rl in rf.get('rails', []):
            xy = dxy(rl); ax.plot([q[0] for q in xy], [q[1] for q in xy], color='#7b3fa0', lw=1.0, ls='--', zorder=6)
    for g in fl.get('keep_clear', []):
        ax.add_patch(MP(dxy(g['outer']), closed=True, fc='#ffe08a', ec='#d4a017', lw=0.4, hatch='\\\\', alpha=0.55, zorder=4))
    fc_ = fl.get('facade')
    if fc_:
        for ln in fc_['lines']:
            xy = dxy(ln['pts'])
            col = {'유리': '#2aa6e0'}.get(ln['wall'], '#2b2f36') if ln['kind'] != 'cut' else '#b0b0b0'
            ax.plot([q[0] for q in xy], [q[1] for q in xy], color=col, lw=3.2 if ln['kind'] != 'cut' else 1.2,
                    ls='-' if ln['kind'] != 'cut' else (0, (2, 2)), zorder=5, solid_capstyle='butt')
    for ft in fl.get('features', []):
        if ft['type'] == 'screen':
            xy = dxy(ft['pts']); ax.plot([q[0] for q in xy], [q[1] for q in xy], color='#e0218a', lw=6, zorder=7, solid_capstyle='butt')
            mx, my = xy[len(xy) // 2]
            ax.text(mx, my + 3.2, '중정 대형 스크린' + ('(위 2~6층)' if fl['name'] == '1F' else '(투명 LED)'), ha='center', fontsize=8, color='#b0136b', weight='bold', zorder=8,
                    bbox=dict(boxstyle='round,pad=0.15', fc='white', ec='#e0218a', alpha=0.85))
        if ft['type'] == 'label':
            x, y = ft['at'][0] - OX, OZ - ft['at'][1]
            ax.text(x, y - 1.6, ft['name'], fontsize=6.3, color='#7a1f1f', zorder=8, bbox=dict(boxstyle='round,pad=0.12', fc='white', ec='#c0392b', alpha=0.85))
    for d in fl['doors']:
        if d.get('fire_door'):
            ax.plot(d['pos'][0] - OX, OZ - d['pos'][1], 'D', ms=6, color='#ff7f0e', mec='#7a3d00', zorder=7)
        else:
            ax.plot(d['pos'][0] - OX, OZ - d['pos'][1], 's', ms=2.3, color='#c0392b', zorder=5)
    for b in fl.get('bridges', []):
        g = max((gp(pp) for pp in b['poly']), key=lambda q: q.area); q = g.centroid
        t = b['name'] + (' — 열린 다리, 비 오면 덮개' if 'BR-A' in b['id'] else ' (실내, 폭 5 m + 전망 발코니)')
        ax.text(q.x, q.y - (3.4 if 'BR-A' in b['id'] else 0), t, ha='center', va='center', fontsize=6.6, color='#0e4a6b', weight='bold', zorder=9,
                bbox=dict(boxstyle='round,pad=0.12', fc='white', ec='#1f6f99', alpha=0.85))
    for r in fl['rooms']:
        g = max((gp(pp) for pp in r['poly']), key=lambda q: q.area)
        if g.area < 22: continue
        if r['cat'] == 'parking': continue
        bb = g.bounds
        if min(bb[2] - bb[0], bb[3] - bb[1]) < 4.5 and g.area < 200: continue
        q = g.representative_point()
        fs = 9 if g.area > 250 else (7.5 if g.area > 90 else 6.3)
        nm = r['name'].replace('(야외, 공원↔중정)', '\n(야외)').replace('(테라스동 지붕, 야외)', '\n(야외)')
        b = g.bounds; wid = b[2] - b[0]
        ax.text(q.x, q.y, wrap(nm, max(4, int(wid / 1.6))), ha='center', va='center', fontsize=fs, zorder=7, linespacing=1.0,
                bbox=dict(boxstyle='round,pad=0.15', fc='white', ec='none', alpha=0.7))
    if fl['name'].startswith('B') or fl['name'] == '1F':
        from spec import ramps_on, one_way, OUTER_RAMPS, LEVEL
        f_ = fl['name']
        for r in ramps_on(f_) if f_ != '1F' else []:
            if r['kind'] != 'spiral': continue
            dn = r['way'] == 'down'; col = '#1f6feb' if dn else '#d1242f'
            here_start = (r['hi'] if dn else r['lo']) == f_      # 이 층에서 나가는 램프(굵게) / 이 층으로 오는 램프(점선)
            xs_ = [p_[0] for p_ in r['pts']]; ys_ = [p_[1] for p_ in r['pts']]
            ax.plot(xs_, ys_, color=col, lw=13, alpha=.13, solid_capstyle='butt', zorder=3)
            ax.plot(xs_, ys_, color=col, lw=3.2 if here_start else 2.2, ls='-' if here_start else (0, (4, 2)), zorder=4)
            for t in (.35, .93):
                m = int(len(xs_) * t)
                ax.annotate('', xy=(xs_[m], ys_[m]), xytext=(xs_[m - 2], ys_[m - 2]), arrowprops=dict(arrowstyle='-|>', lw=2.5, color=col, mutation_scale=20), zorder=8)
            m = len(xs_) // 2; nm_ = {'G': '땅'}
            txt = f"{'내려감' if dn else '올라감'} {nm_.get(r['hi'], r['hi']) if dn else r['lo']}→{r['lo'] if dn else nm_.get(r['hi'], r['hi'])} · {r['g']*100:.1f}% · {r['L']:.0f} m"
            ax.text(xs_[m], ys_[m], txt, ha='center', va='center', fontsize=7.5, weight='bold', color=col, zorder=9, bbox=dict(boxstyle='round,pad=0.2', fc='white', ec=col, alpha=0.9))
        for r in OUTER_RAMPS:
            if f_ not in ('B2', '1F'): continue
            xs_ = [p_[0] for p_ in r['pts']]; ys_ = [p_[1] for p_ in r['pts']]; col = '#1f6feb' if r['way'] == 'down' else '#d1242f'
            ax.plot(xs_, ys_, color=col, lw=5 if f_ == '1F' else 3, alpha=.55, zorder=4, solid_capstyle='round', ls='-' if f_ == '1F' else (0, (4, 2)))
            m = len(xs_) // 2
            ax.annotate('', xy=(xs_[m + 1], ys_[m + 1]), xytext=(xs_[m - 1], ys_[m - 1]), arrowprops=dict(arrowstyle='-|>', lw=2.5, color=col, mutation_scale=20), zorder=8)
            ax.text(xs_[1] if r['way'] == 'down' else xs_[-2], ys_[1] + (3 if r['way'] == 'down' else -3) if r['way'] == 'down' else ys_[-2] - 3,
                    ('들어감(땅→B2)' if r['way'] == 'down' else '나감(B2→땅)') + f" {LineString(r['pts']).length:.0f} m", fontsize=9, color=col, weight='bold', zorder=9,
                    bbox=dict(boxstyle='round,pad=0.2', fc='white', ec=col, alpha=0.9))
        if f_.startswith('B') and f_ != 'B1':
            for l in one_way(f_):
                (x0, y0), (x1, y1) = l
                for t in (0.3, 0.7):
                    xa, ya = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; dx, dy = (x1 - x0), (y1 - y0); L = (dx * dx + dy * dy) ** 0.5
                    ax.annotate('', xy=(xa + dx / L * 2.2, ya + dy / L * 2.2), xytext=(xa - dx / L * 2.2, ya - dy / L * 2.2),
                                arrowprops=dict(arrowstyle='-|>', lw=2.2, color='#555', mutation_scale=16), zorder=8)
    xs = [-22, 119] if (fl['name'].startswith('B') or fl['name'] == '1F') else [0, 80]
    ax.set_xlim(*xs); ax.set_ylim(-63 if xs[0] < -10 else -15, 121 if xs[0] < -10 else 81); ax.set_aspect('equal'); ax.axis('off')
    # 축척·북쪽
    x0, y0 = xs[0] + 1, (-62 if xs[0] < -10 else -14)
    for i in range(4):
        ax.add_patch(MP([(x0 + i * 5, y0), (x0 + i * 5 + 5, y0), (x0 + i * 5 + 5, y0 + 0.9), (x0 + i * 5, y0 + 0.9)], fc='k' if i % 2 == 0 else 'w', ec='k', lw=0.6))
    for v in (0, 10, 20): ax.text(x0 + v, y0 + 1.6, f'{v} m' if v == 20 else f'{v}', ha='center', fontsize=8)
    ax.annotate('', xy=(xs[1] - 3, 120 if xs[0] < -10 else 80), xytext=(xs[1] - 3, 112 if xs[0] < -10 else 72), arrowprops=dict(arrowstyle='-|>', lw=2, color='k'))
    ax.text(xs[1] - 3, 120.5 if xs[0] < -10 else 80.5, '북', ha='center', va='bottom', fontsize=12, weight='bold')
    # 범례
    used = [k for k in NM if any(r['cat'] == k for r in fl['rooms'])]
    h = [mpa.Patch(fc=COL[k], ec='#555', label=NM[k]) for k in used]
    kinds = {p['kind'] for c in fl['cores'] for p in c['parts']}
    h += [mpa.Patch(fc='#fffbe6', ec='#c9b458', label='차로·통로' if fl['name'].startswith('B') and fl['name'] != 'B1' else ('옥상광장(걷는 곳)' if fl['name'] == 'RF' else '손님 통로'))]
    if 'stair' in kinds: h.append(mpa.Patch(fc=CORE['stair'], label='피난계단'))
    if 'ev' in kinds: h.append(mpa.Patch(fc=CORE['ev'], label='엘리베이터'))
    if 'esc' in kinds:
        h.append(mpa.Patch(fc=CORE['esc'], label='에스컬레이터(교차형)'))
        if any(p.get('esc') for c in fl['cores'] for p in c['parts']):
            h += [plt.Line2D([], [], color='#d1242f', lw=2.5, marker='>', markevery=[1], label='에스컬 오르기'), plt.Line2D([], [], color='#1f6feb', lw=2.5, marker='<', markevery=[0], label='에스컬 내리기')]
    if 'wc' in kinds: h.append(mpa.Patch(fc=CORE['wc'], label='화장실'))
    if 'shaft' in kinds: h.append(mpa.Patch(fc=CORE['shaft'], label='설비 샤프트'))
    if 'parking' in fl:
        h += [mpa.Patch(fc='#7fb8ec', ec='#8796a5', label='장애인 주차'), mpa.Patch(fc='#9be29b', ec='#8796a5', label='전기차 충전'), mpa.Patch(fc='#f4b6c8', ec='#8796a5', label='임산부'), mpa.Patch(fc='#e7d2f5', ec='#8796a5', label='발렛 전용'), mpa.Patch(fc='#333', label='기둥')]
        if fl['parking'].get('double_deck'): h.append(mpa.Patch(fc='#f3d9fa', ec='#8796a5', label='2단 주차기(2대)'))
    h.append(plt.Line2D([], [], marker='s', ls='', color='#c0392b', ms=6, label='문'))
    if fl.get('facade'):
        if not fl['facade']['outer'].startswith('유리'): h.append(plt.Line2D([], [], color='#2b2f36', lw=4, label='바깥 벽: 금속판'))
        h.append(plt.Line2D([], [], color='#2aa6e0', lw=4, label='유리 벽' + (' (바깥 벽도 유리)' if fl['facade']['outer'].startswith('유리') else '')))
    if fl.get('bridges'):
        h.append(mpa.Patch(fc='#e6f4fb', ec='#1f6f99', label='다리'))
        h.append(plt.Line2D([], [], marker='D', ls='', color='#ff7f0e', ms=7, label='자동 방화문'))
        if any('BR-A' in b['id'] for b in fl['bridges']):
            h.append(mpa.Patch(fc='none', ec='#7b3fa0', hatch='xx', ls=':', label='덮개 접히는 자리·레일'))
    if fl.get('keep_clear'): h.append(mpa.Patch(fc='#ffe08a', ec='#d4a017', hatch='\\\\', label='3 m 비움 칸'))
    if any(ft['type'] == 'screen' for ft in fl.get('features', [])): h.append(plt.Line2D([], [], color='#e0218a', lw=5, label='중정 스크린'))
    if any(r.get('void') for r in fl['rooms']): h.append(mpa.Patch(fc='#ffffff', ec='#555', hatch='///', label='아래층과 뚫림'))
    fig.legend(handles=h, loc='lower center', bbox_to_anchor=(0.5, 0.025), ncol=3, fontsize=10.5 if len(h) > 15 else 11, frameon=False, handlelength=1.4, columnspacing=1.0)
    fig.text(0.5, 0.012, '점선 = 3D 바깥선 · 위가 북쪽', ha='center', fontsize=9, color='#777')
    if view: ax.set_xlim(view[0], view[1]); ax.set_ylim(view[2], view[3])   # 가까이 보기(에스컬레이터 확인용 등)
    fn = fn or f"{DIR}{idx:02d}_{fl['name']}.png"; fig.savefig(fn); plt.close(fig); return fn
if __name__ == '__main__':
    import os; os.makedirs(DIR, exist_ok=True)
    J = json.load(open(OUT + 'floors.json'))
    want = set(sys.argv[1:])
    for i, fl in enumerate(J['floors']):
        if want and fl['name'] not in want: continue
        print(render(fl, i + 1))
