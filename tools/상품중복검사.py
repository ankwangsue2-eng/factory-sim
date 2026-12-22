#!/usr/bin/env python3
"""매장 상품이 겹치는지 기계로 셉니다.
  python3 tools/상품중복검사.py [상품표.json] [--그림폴더 폴더]
  상품표를 안 주면 lab/gpt/in/상품진열/ 의 10·9층 표 + 시험 매장(HUMMIO 60종) 표를 봅니다.
X가 하나라도 있으면 종료 1. 세는 것
 1 한 매장 안·매장끼리 같은 이름+색   2 한 매장 안·매장끼리 같은 그림 조각   3 모양 글(그림 지시·부품)이 같은 상품
 4 진열대 묶음이 같은 것(놓는 순서·좌우 무시)   5 빈 칸   6 도면 진열대와 목록이 다른 곳
 7 --그림폴더: 없는 조각 + 눈으로 같아 보이는 조각(색·좌우 뒤집기·작은 크기 차이를 지우고 모양만 비교, 후보는 사람이 봄)"""
import json, sys, os, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = R + '/lab/gpt/in/'
a = sys.argv[1:]
pic = None
if '--그림폴더' in a:
    i = a.index('--그림폴더'); pic = a[i + 1]; del a[i:i + 2]


def load(p):
    j = json.load(open(p))
    if isinstance(j, list): return j
    out = []
    for t in j['상품']:
        out.append(dict(층=j['층'], 매장=j['매장'], 무엇=t['진열대이름'], 가구=t['진열대'], 몇번째=1, 놓는법=t['놓는법'], 이름=t['이름'],
                        색=t['색'], 개수=t['개수'], 그림=t['그림'] or '입체 ' + t['번호'], 그림지시=t['shape'], 입체=not t['그림']))
    return out


files = a or [D + '상품진열/상품표_10F_9F.json', D + '상품진열/시험매장_9F/상품60.json']
total = 0


def run(path):
    T = load(path); bad = 0
    print(f'\n### {os.path.relpath(path, R)} — 상품 {len(T)}')

    def rep(name, L):
        nonlocal bad
        bad += len(L); print('O' if not L else 'X', name, len(L))
        for x in L[:12]: print('    ', x)

    def dup(key, inside):
        G = collections.defaultdict(collections.Counter)
        for t in T: G[key(t)][t['매장']] += 1
        if inside: return [f'{m}: {k} × {n}' for k, c in G.items() for m, n in c.items() if n > 1]
        return [f'{k}: ' + ' / '.join(c) for k, c in G.items() if len(c) > 1]

    for nm, key in (('이름+색', lambda t: (t['이름'], t['색'])), ('그림 조각', lambda t: t['그림'])):
        rep(f'한 매장 안 같은 {nm}', dup(key, True)); rep(f'매장끼리 같은 {nm}', dup(key, False))
    c = collections.Counter(t['그림지시'].lower() for t in T)
    rep('모양 글이 똑같은 상품', [f'{k} × {n}' for k, n in c.items() if n > 1])
    B = collections.defaultdict(list); bundle = collections.defaultdict(set)
    for t in T: bundle[t['매장'], t['가구'], t['무엇'], t['몇번째']].add((t['이름'], t['색']))
    for k, v in bundle.items(): B[frozenset(v)].append(k)
    rep('똑같은 진열대 묶음(순서·좌우 무시)', [str(v) for v in B.values() if len(v) > 1])
    rep('빈 칸', [t.get('이름', '?') for t in T if not all(t.get(k) for k in ('이름', '색', '개수', '놓는법', '그림', '그림지시'))])
    if isinstance(json.load(open(path)), list): rep('도면 진열대와 목록이 다른 곳', plan(T))
    else:
        j = json.load(open(path)); O = json.load(open(R + '/' + j['도면']))['objs']
        need = {i for i, o in enumerate(O) if o['room'] == j['매장'] and o['kind'] in SELL}
        have = {t['도면번호'] for t in j['상품']}
        rep('도면 진열대와 목록이 다른 곳', [f'objs {i} {O[i]["label"]}' for i in sorted(need ^ have)])
    if pic: look(T, rep)
    print('\n| 층 | 매장 | 진열대 | 상품 | 서로 다른 모양 | 가장 많이 되풀이 |\n|---|---|---|---|---|---|')
    Z = collections.OrderedDict()
    for t in T: Z.setdefault((t['층'], t['매장']), []).append(t)
    for (f, m), v in Z.items():
        c = collections.Counter(t['그림'] for t in v)
        print(f"| {f} | {m} | {len({(t['가구'], t['무엇'], t['몇번째']) for t in v})} | {len(v)} | {len(c)} | {max(c.values())}번 |")
    return bad


SELL = {'bookw', 'slim', 'flat', 'flat2', 'isle', 'shelf', 'gui', 'window', 'gond', 'dbar', 'demo', 'fridge', 'wash', 'kwall', 'desk'}


def plan(T):
    miss = []
    for F, f in (('10F', '10F/도면/10F_v3_안.json'), ('9F', '9F/도면/9F_v2.1_안.json')):
        if not any(t['층'] == F for t in T): continue
        need = collections.Counter(); have = collections.defaultdict(set)
        for o in json.load(open(D + f))['objs']:
            if o['kind'] in SELL and '창고' not in o['room'] and '뒷방' not in o['room']:
                need[o['room'], o['kind'], o.get('what', '')] += 1
        for t in T:
            if t['층'] == F and t['가구'] in SELL: have[t['매장'], t['가구'], t['무엇']].add(t['몇번째'])
        for k in set(need) | set(have):
            if need[k] != len(have.get(k, ())): miss.append(f'{F} {k}: 도면 {need[k]} / 목록 {len(have.get(k, ()))}')
    return miss


def look(T, rep):
    import numpy as np
    from PIL import Image
    P = [t for t in T if not t.get('입체')]
    rep('아직 없는 그림 조각', [t['그림'] for t in P if not os.path.exists(f"{pic}/{t['그림']}.webp")])
    V = []
    for t in P:
        p = f"{pic}/{t['그림']}.webp"
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGBA'); w, h = im.size
        x = np.asarray(im.resize((24, 24)), float) / 255; al = x[..., 3]
        g = x[..., :3].mean(-1); m = al > .3; g = np.where(m, (g - g[m].mean()) / (g[m].std() + .05), 0)
        V.append((t, np.stack([al * 2, g * .6]), w / h))
    out = []
    for i, (t, u, r) in enumerate(V):
        for s, v, q in V[i + 1:]:
            if abs(np.log(r / q)) > .22: continue
            d = min(np.sqrt(((u - v) ** 2).mean()), np.sqrt(((u - v[:, :, ::-1]) ** 2).mean()))
            if d < .30: out.append(f"{t['그림']} {t['이름']} ≒ {s['그림']} {s['이름']} ({d:.2f})")
    rep('모양이 같아 보이는 조각(후보)', out)


for f in files: total += run(f)
sys.exit(bool(total))
