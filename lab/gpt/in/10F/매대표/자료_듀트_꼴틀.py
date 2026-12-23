#!/usr/bin/env python3
"""매대표를 5층 본보기 꼴(가지 work-5f-table-1223 lab/gpt/in/5F/매대표/)로 적는 틀 — 8·9층이 같이 씀(D40, Duet 2026-12-23).
층 스크립트가 만든 M(매대마다 상품·진열 줄: 면·아래·위·방식·상품·빈틈)을 받아
 ① 상품마다 꼴(폭×깊이×높이·무리·만드는 법)·색·모양 글을 붙이고
 ② 새 그림을 층마다 많아야 6장(3x3 또는 4x4)으로 줄여, 입체로는 무엇인지 알기 어려운 것만 그림에 넣고 나머지는 입체
 ③ 진열 줄을 상품마다 가로·안쪽·바닥·위·한줄×줄×층·돌림으로 펼치고, 일부러 비운 칸·보이는 개수·세모 어림·가장 닮은 짝을 셈
 ④ 매대표.json · 매대표.md 를 5층과 같은 꼴로 씀.
층마다 다른 것(꼴 표·고르는 규칙·그림 우선)은 CFG 로 받음."""
import json, re, random, collections

def q(v): return round(v, 2)

def dims(m):
    lm = re.search(r'([\d.]+)×([\d.]+)', m.get('가구이름', ''))
    if lm: return float(lm.group(1)), float(lm.group(2)), m['높이'] or 1.0     # 도면 글의 크기(돌려 놓인 가구도 맞음)
    x0, y0, x1, y1 = m['자리']; fx, fy = (m['앞'] or [0, 1])
    L, Dp = (y1 - y0, x1 - x0) if abs(fx) > abs(fy) else (x1 - x0, y1 - y0)
    return q(L), q(Dp), m['높이'] or 1.0

def kol_of(p, m, CFG):
    if p.get('주인몸통'): return '가구몸통'
    if p.get('꼴미리'): return p['꼴미리']
    if m['가구'] in CFG.get('가구꼴', {}): return CFG['가구꼴'][m['가구']]
    if CFG.get('이름먼저'):          # 이름으로 먼저 고르고, 안 맞을 때만 매대 무엇으로
        for txt in (p['이름'] + ' ' + (p.get('모양') or ''), m['무엇']):
            for pat, k in CFG['규칙']:
                if re.search(pat, txt): return k
        return CFG.get('기본꼴', '소품')
    txt = p['이름'] + ' ' + (p.get('모양') or '') + ' ' + m['무엇'] + ' ' + m['가구']
    for pat, k in CFG['규칙']:
        if re.search(pat, txt): return k
    return CFG.get('기본꼴', '소품')

def shape_details(M, CFG):
    """같은 모양 낱말(예: 팔각 접시)이 여러 매대에 나오면 굽·테·깊이를 매대마다 다르게 갈라 적음."""
    det = CFG.get('모양가르기')
    if not det: return 0
    R = random.Random('모양 가르기 ' + CFG['층']); n = 0
    seen = collections.defaultdict(set)
    for m in M:
        for p in m['상품']:
            if p['꼴'] not in det['꼴']: continue
            base = CFG['모양낱말'](p['이름'])
            opts = [(a, b, c) for a in det['굽'] for b in det['테'] for c in det['깊이'] if (a, b, c) not in seen[(m['매장'], base)]]
            a, b, c = R.choice(opts); seen[(m['매장'], base)].add((a, b, c))
            p['모양'] = f"{base} — {a}, {b}, {c}" + (f" ({p['모양']})" if p.get('모양') and p['모양'] not in base else ''); n += 1
    return n

def pick_pictures(M, CFG):
    """새 그림 많아야 CFG['그림장'] 장. 무게가 큰(입체로는 알아보기 어려운) 상품부터 칸을 채움."""
    cand = []
    for m in M:
        for p in m['상품']:
            if p['표현'].startswith('있는 그림') or p['꼴'] == '가구몸통': continue
            w = p.get('그림후보', 0)
            for pat, ww in CFG['그림우선']:
                if re.search(pat, p['이름'] + ' ' + (p.get('모양') or '') + (' ' + p['꼴'] if CFG.get('그림꼴포함') else '')): w = max(w, ww)
            if w: cand.append((-w, p['번호'], p))
    cand.sort(key=lambda x: (x[0], x[1]))
    sheets = []; used = set()
    for title, cells, pat in CFG['그림장']:
        L = [p for w, n, p in cand if n not in used and re.search(pat, p['이름'] + ' ' + p['꼴'])][:cells]
        if not L: continue
        nm = f"{CFG['그림머리']}{len(sheets) + 1:02d}"
        for i, p in enumerate(L, 1): p['표현'] = '새 그림'; p['그림'] = {'칸번호': f'{nm}-{i}'}; used.add(p['번호'])
        for p in L: p.pop('그림후보', None)
        sheets.append(dict(장=nm, 칸='3x3' if cells == 9 else '4x4', 제목=title, 내용=[p['이름'] for p in L], 번호=[p['번호'] for p in L]))
    return sheets

def spread(m, CFG, R):
    """진열 줄(면·아래·위·방식·상품) → 상품마다 가로·안쪽·바닥·위·개수·돌림."""
    L, Dp, H = dims(m); K = CFG['꼴']; P = {p['번호']: p for p in m['상품']}
    out = []; empty = []; scene = any(p['꼴'] == '가구몸통' for p in m['상품'])
    for r in m['진열']:
        ids = r['상품']; fr = r['면']
        if fr == '앞' and r['아래'] == 0 and len(ids) == 1 and P[ids[0]]['꼴'] == '가구몸통':
            out.append(dict(것=ids[0], 면='앞', 방식=r['방식'], 받침='바닥', 가로=[0.0, L], 안쪽=[0.0, Dp], 바닥=0.0, 위=r['위'], 한줄=1, 줄=1, 층=1, 개수=1, 돌림=0)); continue
        span = L if fr in ('앞', '뒤', '위', '안') else max(.4, Dp)
        free = span * (1 - r['빈틈'] / 100); seg = free / max(1, len(ids))
        gaps = [R.random() for _ in range(len(ids) + 1)]; gs = sum(gaps) or 1; gaps = [g / gs * (span - free) for g in gaps]
        order = ids[:]; R.shuffle(order); x = gaps[0]; gap0 = x
        for k, i in enumerate(order):
            p = P[i]; w, d, h = K[p['꼴']]['크기']; hh = max(.02, r['위'] - r['아래'])
            stack = K[p['꼴']].get('쌓음', False)
            n1 = max(1, min(6, int(seg / (w * 1.12))))
            n2 = max(1, min(3, int((Dp if fr != '옆' else L) / (d * 1.15)))) if fr in ('위', '안') else 1
            n3 = max(1, min(4, int(hh / max(h, .01)))) if stack else 1
            if p['꼴'] in CFG.get('하나만', ()): n1 = n2 = n3 = 1
            if scene: n1, n2, n3 = min(n1, 2), 1, min(n3, 2)
            if n1 > 1 and R.random() < .4: n1 -= 1
            wd = min(seg, n1 * w * 1.12); off = R.uniform(0, max(0, seg - wd))
            dd = min(Dp, n2 * d * 1.15); y0 = R.uniform(.01, max(.011, Dp - dd)) if fr in ('위', '안') else .02
            rot = R.choice(CFG['돌림'].get(K[p['꼴']]['무리'], [0, 6, -6, 12, -12]))
            out.append(dict(것=i, 면=fr, 방식=r['방식'], 받침=R.choice(CFG['받침']), 가로=[q(x + off), q(x + off + wd)], 안쪽=[q(y0), q(min(Dp, y0 + dd))],
                            바닥=r['아래'], 위=q(r['아래'] + min(hh, n3 * h)), 한줄=n1, 줄=n2, 층=n3, 개수=n1 * n2 * n3, 돌림=rot))
            x += seg + gaps[k + 1]
        if r['빈틈'] >= 40 and fr not in ('옆',):
            e0 = q(gap0 if gap0 > .1 else x); e1 = q(span if gap0 <= .1 else gap0)
            if e1 - e0 >= .1: empty.append(dict(면=fr, 가로=[e0, e1], 바닥=r['아래'], 위=r['위']))
    out.sort(key=lambda e: (-e['바닥'], e['가로'][0]))
    return out, empty

def sig_pos(m): return [(e['면'], e['바닥'], e['위'], e['가로'][0], e['가로'][1]) for e in m['펼침']]
def sim2(a, b, with_method):
    f_ = lambda m: [(e['면'], e['바닥'], e['위'], e['가로'][0], e['가로'][1], e['안쪽'][0], e['안쪽'][1], e['방식']) for e in m['펼침'] if e['받침'] != '바닥' or e['바닥'] > 0]
    A, B = f_(a), f_(b); s = 0      # 가구 몸통 줄은 빼고 셈. 윗면·안쪽 줄은 앞뒤(안쪽) 자리도 봄
    ov = lambda a0, a1, b0, b1: max(0, min(a1, b1) - max(a0, b0)) / max(1e-6, max(a1, b1) - min(a0, b0))
    for f, y0, y1, x0, x1, z0, z1, w in A:
        best = 0
        for F, Y0, Y1, X0, X1, Z0, Z1, W in B:
            if F != f: continue
            parts = [ov(y0, y1, Y0, Y1), ov(x0, x1, X0, X1)] + ([ov(z0, z1, Z0, Z1)] if f in ('위', '안') else [])
            v = sum(parts) / len(parts)
            if with_method: v = v * .5 + .5 * (w == W)
            best = max(best, v)
        s += best
    return s / max(len(A), len(B), 1)

def finish(H, M, by, err, CFG):
    K = CFG['꼴']; Rg = random.Random('펼침 ' + CFG['층'])
    for m in M:
        for p in m['상품']:
            p['꼴'] = kol_of(p, m, CFG); p['무리'] = K[p['꼴']]['무리']
            p['크기'] = list(dims(m)) if p['꼴'] == '가구몸통' else K[p['꼴']]['크기']
    nsplit = shape_details(M, CFG)
    sheets = pick_pictures(M, CFG)
    for m in M:
        m['펼침'], m['비운칸'] = spread(m, CFG, Rg)
    # 가장 닮은 짝(방식까지 / 자리와 높이만) — 0.80 넘는 매대는 가로 자리만 다시 펼침
    for s, L in by.items():
        for t in range(60):
            badm = [a for a in L if any(max(sim2(a, b, True), sim2(a, b, False)) >= .8 for b in L if b is not a)]
            if not badm: break
            for a in badm[:max(1, len(badm) // 2)]:
                if t >= 20 and CFG.get('다시배열'): a['진열'] = CFG['다시배열'](a, random.Random(f"줄 다시 {a['번호']} {t}"))
                a['펼침'], a['비운칸'] = spread(a, CFG, random.Random(f"다시 {a['번호']} {t}"))
    for s, L in by.items():
        for a in L:
            a['가장닮음'] = q(max([sim2(a, b, True) for b in L if b is not a] + [0]))
            a['자리만닮음'] = q(max([sim2(a, b, False) for b in L if b is not a] + [0]))
    bad = [(m['번호'], m['가장닮음']) for m in M if m['가장닮음'] >= .8] + [(m['번호'], m['자리만닮음']) for m in M if m['자리만닮음'] >= .8]
    err = err + [f'배열 닮음 {b}' for b in bad]
    # 같은 매장 같은 모양 글 0
    mm = collections.Counter((m['매장'], p['모양']) for m in M for p in m['상품'] if p['꼴'] in (CFG.get('모양가르기') or {}).get('꼴', ()))
    err += [f'같은 모양 글 {k}' for k, v in mm.items() if v > 1]
    T = dict(보이는=0, 세모=0)
    for m in M:
        m['보이는개수'] = sum(e['개수'] for e in m['펼침']); m['세모어림'] = sum(e['개수'] * K[m_p['꼴']]['세모어림'] for e in m['펼침'] for m_p in m['상품'] if m_p['번호'] == e['것'])
    out = dict(설명=CFG['설명'], 보이는법=CFG['보이는법'], 꼴={k: {kk: v[kk] for kk in ('크기', '무리', '만드는법', '세모어림')} for k, v in K.items()},
               새그림={s['장']: {kk: s[kk] for kk in ('칸', '제목', '내용')} for s in sheets},
               매대=[dict(번호=m['번호'], 도면번호=m['도면번호'], 매장=m['매장'], 종류=m['무엇'], 가구=m['가구이름'], 길이=dims(m)[0], 깊이=dims(m)[1], 높이=dims(m)[2],
                          상품=[{k: p[k] for k in ('번호', '이름', '꼴', '무리', '크기', '색', '모양', '도면품목', '표현', '그림') if k in p} for p in m['상품']],
                          진열=m['펼침'], 일부러비운칸=m['비운칸'], 가장닮음=m['가장닮음'], 자리만닮음=m['자리만닮음'], 대표색=m['대표색'],
                          보이는개수=m['보이는개수'], 세모어림=m['세모어림']) for m in M],
               검사=dict(문제=err))
    json.dump(out, open(H + '/매대표.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # ---------- md ----------
    ex = collections.Counter(p['표현'] for m in M for p in m['상품'])
    o = [f"# {CFG['제목']}", '> ' + CFG['머리'], '',
         '| 매장 | 매대 | 상품 | 목록 상품 | 더한 상품 | 가장 닮은 짝: 방식까지 / 자리와 높이만(0.80 미만) | 보이는 낱개 | 세모 어림 |', '|---|---|---|---|---|---|---|---|']
    tot = collections.Counter()
    for s, L in by.items():
        a = sum(len(m['상품']) for m in L); b = sum(1 for m in L for p in m['상품'] if p.get('도면품목'))
        v = sum(m['보이는개수'] for m in L); t = sum(m['세모어림'] for m in L)
        o.append(f"| {s} | {len(L)} | {a} | {b} | {a - b} | {max(m['가장닮음'] for m in L):.2f} / {max(m['자리만닮음'] for m in L):.2f} | {v} | {t // 1000}천 |")
        tot.update(dict(매=len(L), 상=a, 목=b, 보=v, 세=t))
    o.append(f"| 합 | {tot['매']} | {tot['상']} | {tot['목']} | {tot['상'] - tot['목']} | {max(m['가장닮음'] for m in M):.2f} / {max(m['자리만닮음'] for m in M):.2f} | {tot['보']} | {tot['세'] // 1000}천 |")
    o += ['', f"표현: 있는 그림 {sum(v for k, v in ex.items() if k.startswith('있는 그림'))}개, 새 그림 {ex['새 그림']}개, 입체 {ex['입체']}개. 세모 어림은 가까이서 볼 때 상품만 센 값(한 매장을 볼 때는 그 매장 것만 그림).",
          f"검사: " + CFG['검사글'](err) + f" · 같은 매장 같은 모양 글 0(모양 글 가른 그릇 {nsplit}개)" + f" · 배열 닮음 0.80 이상 {len(bad)}", '']
    o += [f'## 새 그림 {len(sheets)}장 (뽑기는 부장 — 자리는 json의 `그림`)', '', '| 장 | 칸 | 들어갈 것 |', '|---|---|---|']
    o += [f"| {s['장']} | {s['칸']} | {s['제목']}: " + ', '.join(s['내용']) + ' |' for s in sheets]
    o += ['', '- 그림 꼴: 1024, 상품과 다른 단색 바탕, 사방 10% 여백, 고른 빛, 그림자·글자·상표·칸 줄 없음. 유명 제품을 닮으면 버리고 다시.', '']
    o += ['## 도면과 다르게 한 것'] + [f'- {x}' for x in CFG['다르게']] + ['']
    o += ['## ChatGPT가 지킬 것'] + [f'{i}. {x}' for i, x in enumerate(CFG['지킬것'], 1)] + ['']
    o += ['### 놓는 각도', '| 무리 | 꼴 | 각도와 보이는 면 |', '|---|---|---|']
    byg = collections.defaultdict(list)
    for k, v in K.items(): byg[v['무리']].append(k)
    o += [f"| {g} | {', '.join(ks)} | {CFG['보이는법'][g]} |" for g, ks in byg.items()] + ['']
    o += ['### 꼴', '| 꼴 | 폭×깊이×높이(m) | 만드는 법 |', '|---|---|---|']
    o += [f"| {k} | {'×'.join(str(x) for x in v['크기'])} | {v['만드는법']} |" for k, v in K.items()] + ['']
    o += ['## 읽는 법', '- 배열 줄 = `높이 | 왼쪽~오른쪽 | (앞~안쪽) | 무엇 | 방식 · 받침 | 보이는 개수(한 줄×줄×층) | 돌림`. 왼쪽은 손님이 볼 때 왼쪽. 길이는 m. 면이 앞이 아니면 줄 앞에 [뒤]·[위]·[안]·[옆].',
          '- **굵은 글씨** = 부장 목록에 있던 상품(층 자료). 괄호 = 꼴. [V01-1] = 새로 뽑을 그림, [A01 …] = 있는 그림. 도면 번호 = 도면 json objs 차례(0부터).', '']
    for s, L in by.items():
        o += [f'## {s}', '']
        for m in L:
            Lm, Dm, Hm = dims(m)
            nm = {p['번호']: p['이름'] for p in m['상품']}
            o += [f"### {m['번호']} {re.sub(r' [\d.]+×[\d.]+$', '', m['가구이름'].split(' — ')[0])} {Lm}×{Dm}×{Hm} · 대표 색 {m['대표색']} · 도면 {m['도면번호']}번 · 닮음 {m['가장닮음']:.2f}/{m['자리만닮음']:.2f}"]
            o += ['- 상품: ' + ', '.join((f"**{p['이름']}**" if p.get('도면품목') else p['이름']) + f"({p['꼴']})" + (f" [{p['그림']['칸번호']}]" if '그림' in p else f" [{p['표현'][6:]}]" if p['표현'].startswith('있는 그림') else '') for p in m['상품'])]
            ds = [p for p in m['상품'] if p.get('모양') and ' — ' in p['모양']]
            if ds: o += ['- 모양: ' + ' / '.join(f"{p['이름']} = {p['모양'].split(' — ')[1].split(' (')[0]}" for p in ds)]
            for e in m['펼침']:
                pre = '' if e['면'] == '앞' else f"[{e['면']}] "
                o.append(f"- {pre}{e['바닥']:.2f}~{e['위']:.2f} | {e['가로'][0]:.2f}~{e['가로'][1]:.2f} | ({e['안쪽'][0]:.2f}~{e['안쪽'][1]:.2f}) | {nm[e['것']]} | {e['방식']} · {e['받침']} | {e['개수']}({e['한줄']}×{e['줄']}×{e['층']}) | {e['돌림']}도")
            for b in m['비운칸']:
                o.append(f"- 일부러 비운 칸: {'' if b['면'] == '앞' else '[' + b['면'] + '] '}{b['바닥']:.2f}~{b['위']:.2f} 높이의 {b['가로'][0]:.2f}~{b['가로'][1]:.2f}")
            o.append('')
    open(H + '/매대표.md', 'w', encoding='utf-8').write('\n'.join(o))
    return sheets, err, bad
