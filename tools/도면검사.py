#!/usr/bin/env python3
"""도면 필수 검사 매크로 (광수 2026-12-14 20:34 '하나로 정리 + 매크로').

기준: docs/규칙/도면_필수.md (번호 소1·화1… 이 같음)

쓰는 법:
  python3 tools/도면검사.py <명세 폴더 또는 파일들>   # O / X / 가안 표 + <폴더>/도면검사_결과.md
  python3 tools/도면검사.py --빈틀 <이름>             # 빈 명세 틀 출력(필요한 칸 전부)

판정:  O = 있음 · X = 없음/숫자 틀림 · 가안 = 있지만 전부 '가안·미확인' · - = 해당 없음
X가 하나라도 있으면 종료코드 1.
폴더를 주면 명세*·조명*·스크린상영*·재질표*·도면*·실사*.md 만 읽음(_v1·프롬프트·결과 파일 뺌).
"""
import os, re, sys

DRAFT = re.compile(r'가안|미확인|확인 필요|미정')
HEX = re.compile(r'#[0-9A-Fa-f]{6}\b')
FIN = re.compile(r'무광|반광|유광|연마|솔질|헤어라인|새틴|혼드|분체|발광|거울')   # 뒤쪽은 실제 마감 이름
REPORT = '도면검사_결과.md'
PICK = ('명세', '조명', '스크린상영', '재질표', '도면', '실사')
IMG = r'\.(?:jpg|jpeg|png|webp)'


# ---------- 읽기 ----------
def collect(args):
    files, base = [], None
    for a in args:
        if os.path.isdir(a):
            base = base or a
            for n in sorted(os.listdir(a)):
                if (n.endswith('.md') and n.startswith(PICK) and '_v1' not in n
                        and '프롬프트' not in n and n != REPORT):
                    files.append(os.path.join(a, n))
        elif os.path.isfile(a):
            base = base or (os.path.dirname(os.path.abspath(a)) or '.')
            files.append(a)
        else:
            print(f'없는 경로: {a}')
            sys.exit(2)
    return files, base


class Doc:
    """모든 파일의 줄 = (파일, 줄번호, 글, 속한 제목)"""
    def __init__(self, files):
        self.lines, self.files = [], files
        self.dirs = {os.path.basename(f): os.path.dirname(os.path.abspath(f)) for f in files}
        for f in files:
            head = ''
            for i, t in enumerate(open(f, encoding='utf-8').read().splitlines(), 1):
                if t.startswith('#'):
                    head = t
                self.lines.append((os.path.basename(f), i, t, head))
        self.text = '\n'.join(l[2] for l in self.lines)

    def find(self, pat, also=None, ctx=None):
        """pat·also = 그 줄에 있어야 함, ctx = 그 줄이나 속한 제목에 있어야 함"""
        p = re.compile(pat, re.I)
        q = re.compile(also, re.I) if also else None
        c = re.compile(ctx, re.I) if ctx else None
        return [l for l in self.lines if p.search(l[2]) and (not q or q.search(l[2]))
                and (not c or c.search(l[2]) or c.search(l[3]))]

    def heads(self, pat):
        p = re.compile(pat)
        return [l for l in self.lines if l[2].startswith('#') and p.search(l[2])]

    def tables(self, need):
        """머리줄에 need(정규식들)가 다 있는 표 → [(머리칸들, [(줄정보, 칸들)…])]"""
        out, i, L = [], 0, self.lines
        while i < len(L):
            t = L[i][2].strip()
            if t.startswith('|') and i + 1 < len(L) and re.match(r'^\|[\s:|-]+\|?$', L[i + 1][2].strip()) \
                    and L[i + 1][0] == L[i][0]:
                hdr = cells(t)
                rows, j = [], i + 2
                while j < len(L) and L[j][2].strip().startswith('|') and L[j][0] == L[i][0]:
                    rows.append((L[j], cells(L[j][2])))
                    j += 1
                if all(any(re.search(n, h, re.I) for h in hdr) for n in need):
                    out.append((hdr, rows))
                i = j
            else:
                i += 1
        return out


def cells(t):
    return [c.strip() for c in t.strip().strip('|').split('|')]


def col(hdr, pat):
    for k, h in enumerate(hdr):
        if re.search(pat, h, re.I):
            return k
    return -1


def num(s):
    m = re.search(r'\d+(?:\.\d+)?', s.replace('*', ''))
    return float(m.group()) if m else None


def where(hits):
    return f'{hits[0][0]}:{hits[0][1]}' if hits else ''


def by_hits(hits):
    """찾은 줄이 전부 가안이면 가안"""
    if not hits:
        return 'X', '없음'
    firm = [h for h in hits if not DRAFT.search(h[2]) and not DRAFT.search(h[3])]
    return ('O', where(firm)) if firm else ('가안', where(hits) + ' (전부 가안)')


# ---------- 검사 ----------
def kw(pat, also=None, ctx=None):
    return lambda d: by_hits(d.find(pat, also, ctx))


def head(pat):
    def f(d):
        h = d.heads(pat)
        return ('O', where(h)) if h else ('X', '장 없음')
    return f


def when(trigger, fn):
    """trigger 말이 명세에 없으면 해당 없음"""
    return lambda d: fn(d) if re.search(trigger, d.text) else ('-', '해당 없음')


WC = r'화장실'
ESC = r'에스컬'
EV = r'EV|엘리베이터'
HALL = r'(?<![\d.])[1-9]관'
SCREEN = r'스크린|화면'
QUEUE = r'계산대|카운터|매점|스낵|푸드|카페|베이커리'


def toilet_table(d):
    tabs = d.tables([r'여', r'대변', r'소변'])
    if not tabs:
        return 'X', '표 없음(여 칸·남 대변·남 소변·장애인·세면대)'
    miss = [n for n, p in (('장애인', '장애인'), ('세면대', '세면대')) if all(col(h, p) < 0 for h, _ in tabs)]
    if miss:
        return 'X', '표에 칸 없음: ' + '·'.join(miss)
    return 'O', where([tabs[0][1][0][0]]) if tabs[0][1] else ''


def halls_doors(d):
    halls = sorted(set(re.findall(r'(?<![\d.])([1-9])관', d.text)))
    IN, OUT = r'(입장문|들어가는 문)', r'(퇴장문|나가는 문)'
    ok = set()
    for l in d.lines:
        if re.search(IN + r'\s*1\s*개?(?!\d)', l[2]) and re.search(OUT + r'\s*1\s*개?(?!\d)', l[2]):
            hs = set(re.findall(r'(?<![\d.])([1-9])관', l[2]))
            ok |= hs or (set(halls) if re.search(r'관마다|모든 관|관 \d개 모두', l[2]) else set())
    for hdr, rows in d.tables([IN, OUT]):
        a, b = col(hdr, IN), col(hdr, OUT)
        for l, cs in rows:
            h = re.findall(r'(?<![\d.])([1-9])관', cs[0]) if cs else []
            if h and max(a, b) < len(cs) and num(cs[a]) == 1 and num(cs[b]) == 1:
                ok |= set(h)
    miss = [h for h in halls if h not in ok]
    if miss:
        return 'X', '입장문 1·퇴장문 1 안 적힌 관: ' + ', '.join(m + '관' for m in miss)
    return 'O', ', '.join(h + '관' for h in halls) + ' 모두'


def ev_spec(d):
    h = d.find(EV, r'\d+\s*인승')
    if not h:
        return 'X', '인승 없음'
    if not [x for x in h if re.search(r'kg', x[2])] and not d.find(EV, r'\d[\d,]*\s*kg'):
        return 'X', 'kg 없음'
    if not d.find(EV, r'문\s*폭|문 [\d.]+'):
        return 'X', '문 폭 없음'
    return by_hits(h)


def ev_stops(d):
    F = r'B\d|\dF|\d층|[+−-]\s?\d+(?:\.\d+)?'
    h = [l for l in d.find(r'멈춤|멈추는|정지 ?층|서는 층') if len(re.findall(F, l[2])) >= 2]
    return by_hits(h) if h else ('X', "멈추는 층 목록 없음('멈춤: B1 · 1F …')")


def esc_spec(d):
    need = (('높이 차', r'높이 ?차|층고'), ('경사', r'경사\s*\d|\d+\s*°'), ('디딤 폭', r'디딤\s*폭|폭\s*[\d.]+'))
    miss = [n for n, p in need if not d.find(ESC, p)]
    return ('X', '없음: ' + '·'.join(miss)) if miss else by_hits(d.find(ESC, need[1][1]))


RM = r'roughness|R\s*/\s*M'


def mat_tables(d):
    """재질표 = 머리줄에 색 + 마감 + 3D 값(roughness 칸 또는 'R / M' 칸)이 있는 표"""
    return d.tables([r'색|hex', r'마감', RM])


def mat_exists(d):
    t = mat_tables(d)
    n = sum(len(r) for _, r in t)
    return ('O', f'표 {len(t)}개 · {n}줄') if n else ('X', '재질표 없음(표 머리에 색·마감·roughness 칸)')


def mat_rows(test, name):
    def f(d):
        t = mat_tables(d)
        rows = [(l, cs, hdr) for hdr, rs in t for l, cs in rs
                if sum(c.strip() in ('—', '-', '') for c in cs) < 4]      # '없앰' 같은 빈 줄은 뺌
        if not rows:
            return 'X', '재질표 없음'
        bad = [f'{l[0]}:{l[1]}' for l, cs, hdr in rows if not test(l[2], cs, hdr)]
        if bad:
            return 'X', f'{name} 빠진 줄 {len(bad)}/{len(rows)}: ' + ', '.join(bad[:5])
        return 'O', f'{len(rows)}줄 모두'
    return f


def _val(cs, hdr):
    """roughness·metalness 칸 따로(각 0~1 숫자) 또는 'R / M' 한 칸에 숫자 2개 이상"""
    a, b = col(hdr, r'roughness'), col(hdr, r'metalness')
    if a >= 0 and b >= 0 and a != b:
        v = [num(cs[k]) if k < len(cs) else None for k in (a, b)]
        return all(x is not None and 0 <= x <= 1 for x in v)
    k = col(hdr, RM)
    return 0 <= k < len(cs) and len(re.findall(r'(?<![\d.#])[01](?:\.\d+)?(?![\d.])', cs[k])) >= 2


def _filled(pat):
    def t(line, cs, hdr):
        k = col(hdr, pat)
        return 0 <= k < len(cs) and len(cs[k].strip(' -—')) > 0
    return t


def mat_cover(d):
    rows = ' '.join(l[2] for _, rs in mat_tables(d) for l, _ in rs)
    if not rows:
        return 'X', '재질표 없음'
    need = [('바닥', '바닥'), ('벽', '벽'), ('천장', '천장'),
            ('가구', '가구|의자|좌석|탁자|소파|카운터|벤치')]
    if re.search(SCREEN, d.text):
        need.append(('스크린', SCREEN))
    miss = [n for n, p in need if not re.search(p, rows)]
    return ('X', '재질표에 없음: ' + '·'.join(miss)) if miss else ('O', '바닥·벽·천장·가구' + ('·스크린' if len(need) > 4 else ''))


def light_sec(d):
    h = d.heads(r'조명|빛')
    return ('O', where(h)) if h else ('X', '조명 장 없음')


def pics(base):
    def f(d):
        if base and os.path.isdir(base):
            p = [n for n in os.listdir(base) if n.startswith('도면') and n.lower().endswith(('.png', '.jpg'))]
            if p:
                return 'O', f'그림 {len(p)}장'
        names = set(re.findall(r'[\w가-힣/.]+\.(?:png|jpg)', d.text))
        if not names:
            return 'X', '도면 그림 파일 없음'
        if base and not any(os.path.exists(os.path.join(base, os.path.basename(n))) for n in names):
            return '가안', '그림 이름만 있고 폴더에 파일 없음'
        return 'O', f'그림 {len(names)}개 적힘'
    return f


def real_pics(base):
    """그9 실사 그림: 폴더에 <층>_실사_<번호>.jpg 3장 이상, 또는 '실사' 장의 그림 목록 표(파일 칸)에 적힌 파일이 진짜 있음.
    표의 파일은 다른 폴더를 가리켜도 됨(명세 파일 기준 상대 경로·절대 경로)."""
    NEED = 3      # 위에서 본 1장 + 주요 공간 2장
    TOP = r'위에서|내려다|부감|하늘에서|탑뷰'
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

    def f(d):
        ok, miss, top = set(), [], False
        for hdr, rows in d.tables([r'파일']):
            k = col(hdr, r'파일')
            for l, cs in rows:
                if k >= len(cs) or not re.search(r'실사', l[3] + ' '.join(hdr)):
                    continue
                for n in re.findall(r'[^\s`|,()]+' + IMG, cs[k], re.I):
                    cand = [n] if os.path.isabs(n) else [os.path.join(x, n) for x in (d.dirs.get(l[0], '.'), base or '.', root)]
                    hit = [c for c in cand if os.path.isfile(c)]
                    if hit:
                        ok.add(os.path.realpath(hit[0]))
                        top = top or bool(re.search(TOP, l[2]))
                    else:
                        miss.append(f'{l[0]}:{l[1]} {n}')
        if miss:
            return 'X', f'표에 적힌 실사 그림 파일 없음 {len(miss)}개: ' + ', '.join(miss[:4])
        if ok:
            if len(ok) < NEED:
                return 'X', f'실사 그림 {len(ok)}장뿐 — 위에서 본 1장 + 주요 공간 2~3장 필요'
            if not top:
                return 'X', "표에 '위에서 본'(도면 방향·북쪽 위) 그림 줄 없음"
            return 'O', f'실사 그림 표 {len(ok)}장(파일 있음)'
        here = [n for n in os.listdir(base) if re.search(r'실사_\d+' + IMG + '$', n, re.I)] \
            if base and os.path.isdir(base) else []
        if len(here) >= NEED:
            return 'O', f'실사 그림 {len(here)}장(표 없음 — 명세에 그림 목록 표를 넣으면 더 좋음)'
        if here:
            return 'X', f'실사 그림 {len(here)}장뿐 — 위에서 본 1장 + 주요 공간 2~3장 필요'
        return 'X', "실사 그림 없음(<층>_실사_<번호>.jpg 또는 '실사 그림' 장의 파일 표)"
    return f


def meeting_real(d):
    if not d.heads(r'회의'):
        return 'X', '회의 기록 없음'
    bad = d.find(r'역할극|역할을 돌아가며|직원 \d명 역할')
    if bad:
        return 'X', f'{where(bad)} 한 직원 역할극 — 전문가마다 따로 부른 직원으로 다시'
    return 'O', where(d.heads(r'회의'))


# ---------- 좌표로 보는 진짜 모양 검사 (광수 12/14 "개수만 세는 주먹구구 검사 싫음") ----------
# 명세 안 기계가 읽는 블록:  ```json 화장실 … ```  /  ```json 가림검사 … ```  (형식 = docs/규칙/도면_필수.md 끝)
import json, math

DEPTH = {'세면대': 0.6, '소변기': 0.45, '대변기': 1.6}     # 앞뒤 깊이(기구 가운데 ± 반)
WIDTH = {'세면대': 0.85, '소변기': 0.9, '대변기': 1.0}     # 옆 폭(소변기 = 칸막이 간격)
ON_WALL = {'세면대': 0.7, '소변기': 0.7, '대변기': 1.1}    # 벽에서 가운데까지 이 안이면 '벽에 붙음'
LINE_TOL = 0.15                                             # 한 줄 = 줄 방향과 직각으로 흩어짐 ≤ 이 값
AISLE = {'소변기': 1.1, '대변기': 1.1}                       # 앞 통로(마주 보는 줄 사이) ≥ 1.1 — 광수 확정 틀 22:11(268_16F_화장실_안3)
DIRS = {'동': (1, 0), '서': (-1, 0), '북': (0, 1), '남': (0, -1)}


def json_blocks(d, tag):
    """```json <tag> … ``` 블록 → [(파일:줄, 값)]. 깨진 json은 ('파일:줄', Exception)."""
    out, cur, start = [], None, None
    for f, i, t, _ in d.lines:
        s = t.strip()
        if cur is None:
            if re.match(r'^```\s*json\s+' + tag + r'\s*$', s):
                cur, start = [], f'{f}:{i}'
        elif s.startswith('```'):
            try:
                v = json.loads('\n'.join(cur))
                for x in (v if isinstance(v, list) else [v]):
                    out.append((start, x))
            except Exception as e:
                out.append((start, e))
            cur = None
        else:
            cur.append(t)
    return out


def _segs(gw):
    """선 하나 [[x,y],[x,y]] 또는 선 여러 개 → 선 목록"""
    if not gw:
        return []
    return [gw] if isinstance(gw[0][0], (int, float)) else gw


def _walls(room):
    """방 벽 = 영역 네 변(바깥 벽) + "벽"(안쪽 벽·가벽 선, 축에 나란히). → [(이름, 축, 값, (시작, 끝), 바깥?)]
    축 0 = x가 고정인 벽(세로 벽), 1 = y 고정(가로 벽)."""
    x0, x1, y0, y1 = room['영역']
    out = [('서벽', 0, x0, (y0, y1), True), ('동벽', 0, x1, (y0, y1), True),
           ('남벽', 1, y0, (x0, x1), True), ('북벽', 1, y1, (x0, x1), True)]
    for k, ((ax_, ay), (bx, by)) in enumerate(_segs(room.get('벽'))):
        if abs(ax_ - bx) < 1e-6:
            out.append((f'가벽{k + 1}(x {ax_:g})', 0, ax_, (min(ay, by), max(ay, by)), False))
        elif abs(ay - by) < 1e-6:
            out.append((f'가벽{k + 1}(y {ay:g})', 1, ay, (min(ax_, bx), max(ax_, bx)), False))
    return out


def _pt(p):
    return (p[0], p[1])


def _wall_of(p, room, kind):
    """기구가 붙은 벽 → (거리, 이름, 축, 값, 앞 방향 부호, 바깥?) 또는 None.
    앞 방향을 적었으면([x, y, "남"]) 그 반대쪽 벽. 아니면 '기구 깊이 방향' 벽 = 벽까지 거리가 깊이/2에 가장 가까운 벽
    (모서리 칸이 옆벽에 더 가까워 옆벽으로 잘못 잡히던 것 고침, 12/14 22:1x)."""
    face = DIRS.get(p[2]) if len(p) > 2 and isinstance(p[2], str) else None
    best = None
    for name, ax, v, (lo, hi), outer in _walls(room):
        dist = abs(p[ax] - v)
        if dist > ON_WALL[kind] or not (lo - 0.05 <= p[1 - ax] <= hi + 0.05):
            continue
        sign = 1 if p[ax] > v else -1
        if face is not None and face[ax] != sign:
            continue
        score = abs(dist - DEPTH[kind] / 2)
        if best is None or score < best[0]:
            best = (score, name, ax, v, sign, outer)
    return best


def _line(pts, ax):
    """ax 좌표(줄과 직각)가 다 같은가"""
    vs = [p[ax] for p in pts]
    return max(vs) - min(vs) <= LINE_TOL


def _rows(pts, ax):
    """ax 좌표로 묶음(LINE_TOL 안이면 같은 줄) → [[점…]…]"""
    rows = []
    for p in sorted(pts, key=lambda q: q[ax]):
        if rows and abs(p[ax] - rows[-1][-1][ax]) <= LINE_TOL:
            rows[-1].append(p)
        else:
            rows.append([p])
    return rows


def _gaps(row, along):
    vs = sorted(p[along] for p in row)
    return [b - a for a, b in zip(vs, vs[1:])]


def _group(room, kind):
    """기구를 붙은 벽·면(벽 이름 + 앞 방향)별로 묶음 → {(벽 이름, 축, 부호, 바깥?): [점…]}, 벽 아닌 것 [점…]"""
    g, free = {}, []
    for p in room.get(kind, []):
        w = _wall_of(p, room, kind)
        if w:
            g.setdefault((w[1], w[2], w[4], w[5]), []).append(p)
        else:
            free.append(p)
    return g, free


def _fixtures(room):
    """기구마다 (종류, 점, 앞 방향 (dx,dy) 또는 None) — 벽 기구는 벽 반대쪽, 따로 선 섬 소변기는 다른 섬 줄 반대쪽"""
    out = []
    for kind in ('세면대', '소변기', '대변기'):
        g, free = _group(room, kind)
        for (name, ax, sign, _), pts in g.items():
            out += [(kind, p, (sign, 0) if ax == 0 else (0, sign)) for p in pts]
        if kind == '소변기' and free:
            for ax in (0, 1):
                rows = _rows(free, ax)
                if len(rows) == 2:
                    c = (rows[0][0][ax] + rows[1][0][ax]) / 2
                    for row in rows:
                        sg = 1 if row[0][ax] > c else -1
                        out += [(kind, p, (sg, 0) if ax == 0 else (0, sg)) for p in row]
                    break
            else:
                out += [(kind, p, None) for p in free]
        else:
            out += [(kind, p, None) for p in free]
    return out


def _rect(kind, p, f):
    d, w = DEPTH[kind] / 2, WIDTH[kind] / 2
    if f is None or f[0]:
        return (p[0] - d, p[0] + d, p[1] - w, p[1] + w)
    return (p[0] - w, p[0] + w, p[1] - d, p[1] + d)


def _seg_rects(room):
    out = []
    for seg in _segs(room.get('가림벽')) + _segs(room.get('벽')):
        (ax, ay), (bx, by) = seg          # 두께 0.1(길이 쪽은 늘리지 않음)
        t = 0.05
        if abs(ax - bx) < 1e-6:
            out.append((ax - t, ax + t, min(ay, by), max(ay, by)))
        else:
            out.append((min(ax, bx), max(ax, bx), ay - t, ay + t))
    if room.get('청소칸'):
        out.append(tuple(room['청소칸']))
    return out


def _front_clear(room, fx):
    """기구 앞면에서 앞으로 곧게 나가 다른 기구·벽·가벽·가림벽·청소칸에 닿을 때까지 거리(앞면 폭 3곳 중 가장 짧은 것)"""
    r = room['영역']
    rects = [(_rect(k, p, f), p) for k, p, f in fx] + [(q, None) for q in _seg_rects(room)]
    res = []
    for k, p, f in fx:
        if f is None or k == '세면대':
            continue
        dx, dy = f
        hd, hw = DEPTH[k] / 2, WIDTH[k] / 2 * 0.8
        best = 99.0
        for off in (-hw, 0, hw):
            sx = p[0] + dx * hd + (0 if dx else off)
            sy = p[1] + dy * hd + (off if dx else 0)
            dist = (r[1] - sx) if dx > 0 else (sx - r[0]) if dx < 0 else (r[3] - sy) if dy > 0 else (sy - r[2])
            for (x0, x1, y0, y1), q in rects:
                if q is p:
                    continue
                if dx and y0 < sy < y1:
                    g = (x0 - sx) if dx > 0 else (sx - x1)
                    if g >= -1e-6:
                        dist = min(dist, g)
                elif dy and x0 < sx < x1:
                    g = (y0 - sy) if dy > 0 else (sy - y1)
                    if g >= -1e-6:
                        dist = min(dist, g)
            best = min(best, dist)
        res.append((k, p, best))
    return res


def toilet_rooms(d):
    rooms = json_blocks(d, '화장실')
    bad = [w for w, v in rooms if isinstance(v, Exception)]
    return [(w, v) for w, v in rooms if not isinstance(v, Exception)], bad


def _need_rooms(d):
    rooms, broken = toilet_rooms(d)
    if broken:
        return None, ('X', 'json 화장실 블록 깨짐: ' + ', '.join(broken[:3]))
    if not rooms:
        return None, ('X', '좌표 블록(```json 화장실```) 없음 — 좌표 없이 모양 판정 못 함')
    miss = [f"{w} {v.get('곳','?')}" for w, v in rooms if not all(k in v for k in ('곳', '성별', '영역', '입구'))]
    if miss:
        return None, ('X', '곳·성별·영역·입구 빠짐: ' + ', '.join(miss[:3]))
    return rooms, None


def _name(w, v):
    return f"{v['곳']} {v['성별']}({w})"


def wc_basin(d):
    rooms, err = _need_rooms(d)
    if err:
        return err
    bad = []
    for w, v in rooms:
        b, ent = v.get('세면대', []), v['입구']
        if not b:
            bad.append(_name(w, v) + ' 세면대 없음')
            continue
        g, free = _group(v, '세면대')
        if free or len(g) > 1:
            bad.append(_name(w, v) + f" 세면대가 한 벽에 안 모임({'·'.join(sorted(k[0] for k in g)) + (' + 벽 아님' if free else '')})")
            continue
        (name, ax, _, _), = g.keys()
        if not _line(b, ax):
            bad.append(_name(w, v) + ' 세면대가 한 줄 아님')
            continue
        near = min(math.dist(_pt(p), ent) for p in b)
        if near > 3.0:
            bad.append(_name(w, v) + f' 세면대가 입구에서 {near:.1f} m(3.0 안이어야)')
        gw = _segs(v.get('가림벽'))
        if not gw:
            bad.append(_name(w, v) + ' 가림벽 좌표 없음')
        else:
            gd = min(min(math.dist(a, ent), math.dist(c, ent)) for a, c in gw)
            if gd > 3.0:
                bad.append(_name(w, v) + f' 가림벽이 입구에서 {gd:.1f} m')
    return ('X', ' / '.join(bad[:4])) if bad else ('O', f'{len(rooms)}곳 세면대 입구 쪽 한 벽 한 줄 + 가림벽')


def wc_urinal(d):
    """남: 끝 벽(바깥 벽) 소변기 줄 + 섬(가벽 앞뒤 둘 다 소변기, 또는 따로 선 등 맞댄 두 줄). 가벽당 개수는 안 봄(광수 22:12)."""
    rooms, err = _need_rooms(d)
    if err:
        return err
    men = [(w, v) for w, v in rooms if v['성별'] == '남']
    if not men:
        return 'X', '남자 화장실 좌표 없음'
    bad, ok = [], []
    for w, v in men:
        u = v.get('소변기', [])
        if not u:
            bad.append(_name(w, v) + ' 소변기 없음')
            continue
        g, free = _group(v, '소변기')
        prob = []
        for (name, ax, sign, _), pts in g.items():
            if not _line(pts, ax):
                prob.append(f'{name} 소변기 한 줄 아님')
            elif any(x < 0.9 - 0.01 for x in _gaps(pts, 1 - ax)):
                prob.append(f'{name} 소변기 간격 < 0.9')
        outer = [k for k in g if k[3]]
        sides = {}
        for k in g:
            if not k[3]:
                sides.setdefault(k[0], set()).add(k[2])
        islands = [n for n, sg in sides.items() if len(sg) == 2]
        if free:
            pair = None
            for ax in (0, 1):
                rows = _rows(free, ax)
                if len(rows) == 2 and abs(rows[0][0][ax] - rows[1][0][ax]) <= 1.2 \
                        and all(min(_gaps(r_, 1 - ax) or [9]) >= 0.89 for r_ in rows):
                    pair = rows
            if pair:
                islands.append('따로 선 섬')
            else:
                prob.append('벽에 안 붙은 소변기가 등 맞댄 두 줄이 아님')
        if v.get('소변기_예외'):
            if islands:
                prob.append('예외(벽 줄만)인데 섬 있음')
            kind = f"벽 줄만(예외: {v['소변기_예외'][:30]})"
        else:
            if not outer:
                prob.append('끝 벽(바깥 벽) 소변기 줄 없음')
            if not islands:
                prob.append('섬(가벽 앞뒤 소변기 / 등 맞댄 두 줄) 없음 — 좁아서 못 넣으면 "소변기_예외"에 까닭')
            kind = f'끝 벽 줄 {len(outer)} + 섬 {len(islands)}'
        if prob:
            bad.append(_name(w, v) + ' ' + '·'.join(prob))
        else:
            ok.append(f"{v['곳']} {kind}")
    return ('X', ' / '.join(bad[:4])) if bad else ('O', ', '.join(ok))


def wc_stall(d):
    """대변기 칸: 벽 줄, 빈 칸 자리 없이 붙음, 한쪽 끝은 벽·청소칸에 붙음. 남 = 한 벽 한 줄 + 줄 끝 청소칸."""
    rooms, err = _need_rooms(d)
    if err:
        return err
    bad, n = [], 0
    for w, v in rooms:
        s = v.get('대변기', [])
        if not s:
            bad.append(_name(w, v) + ' 대변기 칸 없음')
            continue
        n += 1
        g, free = _group(v, '대변기')
        if free:
            bad.append(_name(w, v) + f' 벽에 안 붙은 칸 {len(free)}개')
            continue
        if v['성별'] == '남' and len(g) > 1:
            bad.append(_name(w, v) + f" 대변기가 한 벽 한 줄 아님({'·'.join(k[0] for k in g)})")
            continue
        r = v['영역']
        cl = v.get('청소칸')
        if v['성별'] == '남' and not cl:
            bad.append(_name(w, v) + ' 청소칸 좌표 없음(대변기 줄 끝에 붙임)')
        for (name, ax, sign, _), pts in g.items():
            al = 1 - ax
            gp = _gaps(pts, al)
            if not _line(pts, ax):
                bad.append(_name(w, v) + f' {name} 칸이 한 줄 아님')
                continue
            if any(x < 1.0 - 0.01 for x in gp):
                bad.append(_name(w, v) + f' {name} 칸 폭 < 1.0')
                continue
            if any(x > 1.2 + 0.01 for x in gp):
                bad.append(_name(w, v) + f' {name} 칸 사이 빈 곳(간격 {max(gp):.2f})')
                continue
            hw = (sorted(gp)[len(gp) // 2] if gp else WIDTH['대변기']) / 2
            lo, hi = min(p[al] for p in pts) - hw, max(p[al] for p in pts) + hw
            band = (min(p[ax] for p in pts) - 0.5, max(p[ax] for p in pts) + 0.5)
            stops = [r[0 + 2 * al], r[1 + 2 * al]]            # 줄 방향 바깥 벽
            for q in _seg_rects(v):
                if q[2 * ax] < band[1] and q[2 * ax + 1] > band[0]:
                    stops += [q[2 * al], q[2 * al + 1]]
            end_lo = min((abs(lo - t) for t in stops), default=9)
            end_hi = min((abs(hi - t) for t in stops), default=9)
            if min(end_lo, end_hi) > 0.1:
                bad.append(_name(w, v) + f' {name} 칸 줄 양 끝이 벽·청소칸에 안 붙음(빈 곳 {min(end_lo, end_hi):.2f})')
            if v['성별'] == '남' and cl:
                touch = (cl[2 * ax] < band[1] and cl[2 * ax + 1] > band[0]) and \
                        min(abs(lo - cl[2 * al + 1]), abs(hi - cl[2 * al])) <= 0.1
                if not touch:
                    bad.append(_name(w, v) + f' 청소칸이 {name} 대변기 줄 끝에 안 붙음')
    return ('X', ' / '.join(bad[:4])) if bad else ('O', f'{n}곳 칸 줄 빈 곳 없음(남 = 한 벽 한 줄 + 끝 청소칸)')


def wc_aisle(d):
    rooms, err = _need_rooms(d)
    if err:
        return err
    bad, low = [], {}
    for w, v in rooms:
        for k, p, c in _front_clear(v, _fixtures(v)):
            low[k] = min(low.get(k, 9.0), c)
            if c < AISLE[k] - 0.01:
                bad.append(f"{_name(w, v)} {k}({p[0]:g},{p[1]:g}) 앞 {c:.2f} m < {AISLE[k]}")
    return ('X', ' / '.join(bad[:4])) if bad else \
        ('O', '앞 통로 최소 ' + ' · '.join(f'{k} {x:.2f}' for k, x in low.items()))


# --- 스크린·무대 가림 ---
def _seg_sphere(a, b, c, r):
    d = [b[i] - a[i] for i in range(3)]
    f = [a[i] - c[i] for i in range(3)]
    A = sum(x * x for x in d)
    t = max(0.0, min(1.0, -sum(f[i] * d[i] for i in range(3)) / A))
    return math.dist([a[i] + t * d[i] for i in range(3)], c) < r


def _seg_cyl(a, b, cx, cy, r, z0, z1):
    dx, dy = b[0] - a[0], b[1] - a[1]
    fx, fy = a[0] - cx, a[1] - cy
    A, B, C = dx * dx + dy * dy, 2 * (fx * dx + fy * dy), fx * fx + fy * fy - r * r
    if A < 1e-12:
        if C > 0:
            return False
        t0, t1 = 0.0, 1.0
    else:
        disc = B * B - 4 * A * C
        if disc <= 0:
            return False
        s = math.sqrt(disc)
        t0, t1 = max(0.0, (-B - s) / (2 * A)), min(1.0, (-B + s) / (2 * A))
        if t0 >= t1:
            return False
    za, zb = a[2] + t0 * (b[2] - a[2]), a[2] + t1 * (b[2] - a[2])
    return max(za, zb) > z0 and min(za, zb) < z1


def _seg_box(a, b, lo, hi):
    t0, t1 = 0.0, 1.0
    for i in range(3):
        d = b[i] - a[i]
        if abs(d) < 1e-12:
            if not (lo[i] < a[i] < hi[i]):
                return False
        else:
            u, w = (lo[i] - a[i]) / d, (hi[i] - a[i]) / d
            t0, t1 = max(t0, min(u, w)), min(t1, max(u, w))
            if t0 >= t1:
                return False
    return True


def _expand(items, keys=('x', 'y')):
    """{"x":[25.5, 28.07], "y":13.0} 같이 줄로 적은 것을 하나씩 펼침"""
    out = []
    for it in items:
        xs = it['x'] if isinstance(it['x'], list) else [it['x']]
        ys = it['y'] if isinstance(it['y'], list) else [it['y']]
        for x in xs:
            for y in ys:
                out.append(dict(it, x=x, y=y))
    return out


def sight_obstacles(v):
    obs = []
    for t in _expand(v.get('나무', [])):
        r = t['잎지름'] / 2
        top = t['바닥'] + t['높이']
        obs.append((f"나무({t['x']:g},{t['y']:g})", 'sph', ((t['x'], t['y'], top - r), r)))
        obs.append((f"나무 줄기({t['x']:g},{t['y']:g})", 'cyl',
                    (t['x'], t['y'], t.get('줄기지름', 0.25) / 2, t['바닥'], top - r)))
    for c in _expand(v.get('기둥', [])):
        obs.append((f"{c.get('이름', '기둥')}({c['x']:g},{c['y']:g})", 'cyl',
                    (c['x'], c['y'], c['지름'] / 2, c['아래'], c['위'])))
    for o in v.get('물건', []):
        obs.append((o['이름'], 'box', ((o['x'][0], o['y'][0], o['z'][0]), (o['x'][1], o['y'][1], o['z'][1]))))
    return obs


def sight_points(v):
    eye = v.get('눈높이', 0.9)
    pts = []
    for s in v.get('관람석', []):
        (x0, x1), (y0, y1), z = s['x'], s['y'], s['윗면'] + eye
        # 가장자리 0.5 안쪽부터 2.5 m 안 간격 + 단 앞·가운데·뒤 (가장자리 자리를 빼지 않음)
        k = max(2, math.ceil((x1 - x0 - 1.0) / 2.5))
        xs = [x0 + 0.5 + (x1 - x0 - 1.0) * i / k for i in range(k + 1)]
        ys = sorted({y0 + 0.5, (y0 + y1) / 2, y1 - 0.5})
        pts += [(s.get('이름', '자리'), (x, y, z)) for x in xs for y in ys]
    for p in v.get('점', []):
        pts.append((p.get('이름', '점'), (p['x'], p['y'], p['z'] + eye)))
    return pts


def sight_targets(v):
    s = v['화면']
    out = [(f'모서리{i + 1}', tuple(c)) for i, c in enumerate(s['모서리'])]
    out.append(('가운데', tuple(s['가운데'])))
    # 모서리는 판 안쪽으로 0.1 m 당김(판 테두리 받침과 맞닿는 것 빼려고)
    cx = sum(c[0] for _, c in out[:4]) / 4
    cy = sum(c[1] for _, c in out[:4]) / 4
    cz = sum(c[2] for _, c in out[:4]) / 4
    pull = []
    for n, (x, y, z) in out:
        L = math.dist((x, y, z), (cx, cy, cz)) or 1
        pull.append((n, (x + (cx - x) * 0.1 / L, y + (cy - y) * 0.1 / L, z + (cz - z) * 0.1 / L)))
    return pull


def sight_run(v):
    """→ (선 수, [(자리 이름, 자리, 화면 점 이름, 가린 것)…])"""
    obs, hit, n = sight_obstacles(v), [], 0
    for sn, a in sight_points(v):
        for tn, b in sight_targets(v):
            n += 1
            for on, kind, g in obs:
                blocked = (_seg_sphere(a, b, *g) if kind == 'sph' else
                           _seg_cyl(a, b, *g) if kind == 'cyl' else _seg_box(a, b, *g))
                if blocked:
                    hit.append((sn, a, tn, on))
                    break
    return n, hit


def screen_sight(d):
    if not re.search(r'야외 ?스크린|무대', d.text):
        return '-', '해당 없음'
    blocks = json_blocks(d, '가림검사')
    if not blocks:
        return 'X', '좌표 블록(```json 가림검사```) 없음 — 관람석·화면·나무 좌표 없이 가림 판정 못 함'
    bad, ok = [], []
    for w, v in blocks:
        if isinstance(v, Exception):
            bad.append(f'{w} json 깨짐')
            continue
        n, hit = sight_run(v)
        if hit:
            who = {}
            for sn, a, tn, on in hit:
                who.setdefault(on, 0)
                who[on] += 1
            top = sorted(who.items(), key=lambda x: -x[1])[:4]
            sn, a, tn, on = hit[0]
            bad.append(f"{v.get('이름', w)}: 선 {n}개 중 {len(hit)}개 가림 — " + ', '.join(f'{k} {c}' for k, c in top)
                       + f" (예: {sn}({a[0]:g},{a[1]:g}) → {tn})")
        else:
            ok.append(f"{v.get('이름', w)} 선 {n}개 모두 보임")
    return ('X', ' / '.join(bad)) if bad else ('O', ', '.join(ok))


# --- 광수 그림 대조 ---
KS = r'광수 ?스케치|광수안|광수 그림|참고 그림'


def ks_compare(base):
    """광수 스케치·참고 그림을 따르는 곳은 '광수 그림 대조' 표에 나란히 대조 그림 파일이 있어야 O"""
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

    def exists(n, d, f):
        cands = [n] if os.path.isabs(n) else [os.path.join(x, n) for x in (d.dirs.get(f, '.'), base or '.', root)]
        return any(os.path.isfile(c) for c in cands)

    def f(d):
        need = re.search(KS, d.text) or re.search(WC, d.text)    # 새 화장실은 무조건 광수 스케치(RULES 6장)
        if not need:
            return '-', '해당 없음'
        tabs = d.tables([r'광수 ?그림|스케치|참고', r'대조'])
        if not tabs:
            return 'X', "'광수 그림 대조' 표 없음(| 곳 | 광수 그림 | 대조 그림 |) — 명세 도면을 광수 그림과 나란히 그린 파일"
        rows, miss = 0, []
        for hdr, rs in tabs:
            a, b = col(hdr, r'광수 ?그림|스케치|참고'), col(hdr, r'대조')
            for l, cs in rs:
                if max(a, b) >= len(cs):
                    continue
                rows += 1
                for k in (a, b):
                    for n in re.findall(r'[^\s`|,()]+' + IMG, cs[k], re.I) or ['(파일 없음)']:
                        if n == '(파일 없음)' or not exists(n, d, l[0]):
                            miss.append(f'{l[0]}:{l[1]} {n}')
        if miss:
            return 'X', f'대조 표 파일 없음 {len(miss)}개: ' + ', '.join(miss[:4])
        if re.search(WC, d.text) and not any('화장실' in l[2] for _, rs in tabs for l, _ in rs):
            return 'X', "화장실이 있는데 대조 표에 '화장실' 줄 없음(광수 틀 268_16F_화장실_안3.jpg와 나란히)"
        return 'O', f'대조 {rows}줄(파일 있음)'
    return f


def checks(base):
    return [
        ('① 소방·피난', [
            ('소1', '소화기', kw(r'소화기')),
            ('소2', '소화전', kw(r'소화전')),
            ('소3', '스프링클러', kw(r'스프링클러')),
            ('소4', '감지기', kw(r'감지기')),
            ('소5', '비상벨', kw(r'비상벨|발신기')),
            ('소6', '유도등', kw(r'유도등')),
            ('소7', '비상조명', kw(r'비상 ?조명|비상등')),
            ('소8', '방화문·방화셔터', kw(r'방화문|방화 ?셔터')),
            ('소9', '제연', kw(r'제연|연기막|배연')),
            ('소10', '2방향 피난', kw(r'2 ?방향|두 방향|양방향')),
            ('소12', '벽 부착물 문 열린 폭 + 0.3 m 밖', kw(r'부착물|소화전|비상벨|설비함', r'0\.3'))]),
        ('② 화장실', [
            ('화1', '화장실 수 표', when(WC, toilet_table)),
            ('화3', '세면대 입구 쪽 + 가림벽', when(WC, kw(r'가림 ?벽', None, WC))),
            ('화4', '소변기 칸막이', when(WC, kw(r'소변', r'칸막이'))),
            ('화5', '가운데 등 맞댄 섬', when(WC, kw(r'섬|등 맞댄', r'소변|등판'))),
            ('화6', '대변기 칸 안여닫이 + 빈칸 표시등', when(WC, kw(r'안여닫이', None, WC + '|칸'))),
            ('화7', '마주 보는 줄 통로 1.1 m↑(글)', when(WC, kw(r'통로', r'(?<![\d.])(1\.[1-9]|[2-9]\.\d)', WC))),
            ('화8', '어린이 소변기·세면대', when(WC, kw(r'어린이', r'소변기|세면대', WC + '|소변기|세면대'))),
            ('화9', '장애인 칸', when(WC, kw(r'장애인', None, WC))),
            ('화13', '[좌표] 세면대 입구 쪽 한 벽 한 줄 + 가림벽', when(WC, wc_basin)),
            ('화14', '[좌표] 소변기 끝 벽 줄 + 섬(가벽 앞뒤·등 맞댄 두 줄), 좁으면 예외', when(WC, wc_urinal)),
            ('화15', '[좌표] 대변기 칸 줄 빈 곳 없음(남 = 한 벽 한 줄 + 끝 청소칸)', when(WC, wc_stall)),
            ('화17', '[좌표] 마주 보는 줄 통로(소변기·칸 앞) ≥ 1.1', when(WC, wc_aisle))]),
        ('③ 에스컬·엘리베이터', [
            ('승1', '에스컬 교차형', when(ESC, kw(r'교차형|X자'))),
            ('승2', '에스컬 옆 통로 1.8 m↑', when(ESC, kw(ESC, r'(옆|양 ?끝)[^|]{0,40}통로[^|]{0,30}(1\.8|[3-9]\.\d)'))),
            ('승3', '자동운전 + 표시등', when(ESC, kw(r'자동 ?운전|표시등', ESC + r'|화살표|입구'))),
            ('승4', '에스컬 규격 숫자', when(ESC, esc_spec)),
            ('승5', 'EV 규격(인승·kg·문 폭)', when(EV, ev_spec)),
            ('승6', 'EV 멈추는 층', when(EV, ev_stops)),
            ('승7', '옆 층·옆 건물 연결', kw(r'끼우는 곳|이어짐|이어지|연결|다리|브리지'))]),
        ('④ 문·동선', [
            ('문1', '문 목록 표', head(r'문 목록|문·|· ?문|문 \d')),
            ('문2', '관마다 입장문 1·퇴장문 1', when(HALL, halls_doors)),
            ('문4', '비상구 따로', when(HALL, kw(r'비상구'))),
            ('문5', '사람 길 폭(1.8·3.0)', kw(r'통로|길|복도|동선', r'1\.8|3\.0')),
            ('문7', '줄서기 0.9 m 한 줄', when(QUEUE, lambda d: by_hits(d.find(r'0\.9', None, r'줄 ?서|줄서기|대기 ?줄|손님 줄'))))]),
        ('⑤ 재질표', [
            ('재1', '재질표 있음', mat_exists),
            ('재2', '줄마다 색 hex', mat_rows(lambda t, c, h: HEX.search(t), 'hex')),
            ('재3', '줄마다 마감', mat_rows(lambda t, c, h: 0 <= col(h, '마감') < len(c) and FIN.search(c[col(h, '마감')]), '마감(무광·반광·유광)')),
            ('재4', '줄마다 roughness·metalness', mat_rows(
                lambda t, c, h: _val(c, h), 'roughness·metalness 숫자')),
            ('재5', '질감', mat_rows(_filled(r'질감'), '질감')),
            ('재6', '폰에서 가볍게 만드는 법', mat_rows(_filled(r'폰'), '폰 방법')),
            ('재7', '바닥·벽·천장·가구(·스크린)', mat_cover)]),
        ('⑥ 조명', [
            ('조1', '조명 장', light_sec),
            ('조2', '색온도 K', kw(r'\d{4}\s*K'))]),
        ('⑦ 스크린·영상', [
            ('영1', '화면 목록(크기)', when(SCREEN, kw(SCREEN, r'\d+(\.\d+)?\s*[×xX]\s*\d'))),
            ('영2', '영상·그림 파일 이름', when(SCREEN, kw(r'\.(mp4|webm|png|jpg)'))),
            ('영3', '그림은 제미나이·글씨만 코드', when(SCREEN, kw(r'제미나이|Gemini'))),
            ('영5', '관마다 영사실·영사창', when(HALL, kw(r'영사실', r'영사창|영사기|방|문'))),
            ('영6', '[좌표] 관람석 → 스크린 네 모서리·가운데 가림 없음', screen_sight)]),
        ('⑧ 가구·좌석', [
            ('가1', '가구·소품 수량', head(r'가구|물건|수량|소품')),
            ('가2', '좌석 수', kw(r'\d+\s*석|좌석 수')),
            ('가3', '의자 놓는 법(등 맞댄·벽에 등)', kw(r'등 맞댄|등을? ?맞|벽에 등|벽 ?쪽|벽을 등')),
            ('가5', '공용 함수 다시 쓰기', kw(r'공용 함수|재사용|다시 쓰|그대로 씀|같은 함수'))]),
        ('⑨ 그림 확인·회의', [
            ('그1', '도면 그림 파일', pics(base)),
            ('그2', '전문가 회의 기록', head(r'회의')),
            ('그3', '따로 부른 직원(역할극 X)', meeting_real),
            ('그4', '광수 OK 기록', kw(r'docs/dept/승인/|광수\s*(OK|허락|승인|확정)|\(광수[^)]*(OK|확정|허락)[^)]*\)')),
            ('그5', '검사표 + 가안 목록', lambda d: (
                ('X', '검사 장 없음') if not d.heads(r'검사') else
                ('X', '가안·미확인 목록 없음') if not d.heads(r'가안|미확인|모름|정하지 못한') and not d.find(r'가안|미확인')
                else ('O', where(d.heads(r'검사'))))),
            ('그6', '폰 속도(그리기·삼각형)', kw(r'삼각형|draw ?call|그리기 ?[≤+]')),
            ('그9', '층마다 도면 각도 실사 그림(위 1 + 공간 2~3)', real_pics(base)),
            ('그10', '광수 그림 대조(스케치·참고 그림과 나란히 그린 파일)', ks_compare(base))]),
    ]


# ---------- 빈 틀 ----------
TEMPLATE = '''# 명세 — {name}
> 기준: docs/규칙/도면_필수.md · 넘기기 전 `python3 tools/도면검사.py <이 폴더>` 통과. 빈칸(…)을 다 채움. 모르면 **가안**이라고 적음.
> 도면 그림: 도면_{name}_평면.png · 도면_{name}_입면.png   광수 OK: docs/dept/승인/… (광수 OK 날짜 …)

## 0. 좌표·높이·끼우는 곳 (옆 층·옆 건물 연결)
- 바닥 높이 … · 천장 … · 옆 층/옆 건물과 이어지는 곳(끼우는 곳): … (높이 차 0 확인)

## 1. 전문가 회의 (전문가마다 따로 부른 직원 3명 이상 · 반박 1바퀴 · 안 2개)
- 회의 기록 파일: … (`python3 tools/meeting.py …`)

## 2. 방 목록
| 번호 | 이름 | 영역(x, y) | 넓이 | 바닥 높이 | 쓰임 |
|---|---|---|---|---|---|
| R1 | … | … | … | … | … |

## 3. 문 목록
| 번호 | 자리 (x, y) | 폭 | 종류 | 사이 |
|---|---|---|---|---|
| D1 | … | … | … | … |

### 3-1. 관 문 (영화관만 — 관마다 무조건 입장문 1 + 퇴장문 1, 비상구는 따로)
| 관 | 입장문 수 | 입장문 자리(입구 복도 쪽) | 퇴장문 수 | 퇴장문 자리(객석 계단 끝 바로 앞) | 비상구(평소 닫힘) |
|---|---|---|---|---|---|
| 1관 | 1 | … | 1 | … | … |

### 3-2. 사람 길
- 걸어 지나가는 곳 1.8 m 이상: … · 주 동선 3.0 m 이상: … · 막다른 길 0
- 먹거리 가게 앞 줄: 폭 0.9 m 한 줄(약 8명), 줄 바깥 길 3.5 m(최소 1.8)

## 4. 에스컬레이터·엘리베이터
| 것 | 자리 | 규격 |
|---|---|---|
| 에스컬레이터 | … | 교차형(X자) · 높이 차 … m · 경사 30° · 디딤 폭 1.0 · 옆 사람 통로 1.8 m 이상 · 자동운전 + 입구 표시등 |
| EV | … | …인승 … kg · 문 폭 … · 멈춤: B1 · 1F · … |

## 5. 화장실 (광수 확정 틀 — lab/gpt/in/R13/268_16F_화장실_안3.jpg · 크기는 그 층 그대로, 배치 규칙만 따름)
| 곳 | 영역 | 여 칸 | 남 대변 | 남 소변 | 장애인 | 세면대 여/남 | 어린이 소변기/세면대 |
|---|---|---|---|---|---|---|---|
| ① | … | … | … | … | … | … | 1 / 1 |
- 세면대 입구 쪽 한 줄 + 입구 가림벽(높이 2.1, 문 없이 꺾어 들어감)
- 남: 한쪽 벽에서 짧은 가벽 여러 개(길이는 방 크기대로) — 가벽 앞뒤 소변기(칸막이 깊이 0.45, 중심 간격 0.9), 줄끼리 마주 봄(사이 ≥ 1.1) + 끝 벽 소변기 줄
- 남: 반대 벽 대변기 세로 한 줄(칸 1.0×1.6, 문 0.7 안여닫이 + 빈칸 표시등), 줄 끝 청소칸에 붙여 빈 곳 없이, 칸 앞 통로 ≥ 1.1
- 여: 칸 줄 빈 곳 없이(벽 끝부터), 입구 쪽 세면대

```json 화장실
[{"곳": "①", "성별": "남", "영역": [x0, x1, y0, y1], "입구": [x, y], "가림벽": [[x, y], [x, y]],
  "벽": [[[x, y], [x, y]]], "청소칸": [x0, x1, y0, y1],
  "세면대": [[x, y]], "소변기": [[x, y]], "대변기": [[x, y]]},
 {"곳": "①", "성별": "여", "영역": [x0, x1, y0, y1], "입구": [x, y], "가림벽": [[x, y], [x, y]],
  "세면대": [[x, y]], "대변기": [[x, y]]}]
```
(… 자리에 숫자. 형식 = docs/규칙/도면_필수.md 끝 '기계가 읽는 블록')

### 5-1. 광수 그림 대조 (명세 도면을 광수 그림과 나란히 그린 파일 — ChatGPT에 보내기 전 광수 OK)
| 곳 | 광수 그림 | 대조 그림 | 광수 OK |
|---|---|---|---|
| 화장실 ① | lab/gpt/in/R13/268_16F_화장실_안3.jpg | … | … |

## 6. 재질표 (바닥·벽·천장·가구·스크린 — 줄마다 다 채움)
| 곳·면 | 재료 | 색(hex) | 마감(무광·반광·유광) | 질감(나뭇결 방향·돌무늬·줄눈·천 짜임) | roughness | metalness | 폰에서 가볍게 |
|---|---|---|---|---|---|---|---|
| … 바닥 | … | #…… | … | … | … | … | … |
| … 벽 | … | #…… | … | … | … | … | … |
| … 천장 | … | #…… | … | … | … | … | … |
| … 가구 | … | #…… | … | … | … | … | … |
| … 스크린 | … | #…… | … | … | … | … | … |

## 7. 조명 (곳마다 — 조명 없는 방 0)
| 곳 | 조명 종류·개수 | 색온도(K) | 낮/밤 | 비상조명 |
|---|---|---|---|---|
| … | … | …K | … | … |

## 8. 스크린·영상 (있을 때)
| 화면 | 자리 | 크기(폭 × 높이 m) | 무엇을 틈 | 파일(.mp4/.png) | 만드는 법(제미나이 / 코드 글씨) |
|---|---|---|---|---|---|
| … | … | … × … | … | … | … |
- 영화관: 관마다 영사실(진짜 방)·영사창 …

## 9. 가구·좌석 수량
| 물건 | 개수 | 크기 | 공용 함수(80점 넘은 것 다시 쓰기) |
|---|---|---|---|
| … | … | … | … |
- 좌석 수: …석 · 의자는 가운데면 등 맞댄 한 쌍, 아니면 벽에 등 · 사람 길 위 의자 0

## 10. 소방·피난
| 설비 | 자리·개수 |
|---|---|
| 소화기 | … |
| 소화전 | … (문 열린 폭 + 0.3 m 밖) |
| 스프링클러 | … |
| 감지기 | … |
| 비상벨 | … (문 열린 폭 + 0.3 m 밖) |
| 유도등(피난구·통로) | … |
| 비상조명 | … |
| 방화문·방화셔터 | … |
| 제연 | … |
| 2방향 피난 | 방마다 나가는 길 2곳: … |

## 11. 폰 속도
- 그리기 +… (20 이하) · 삼각형 … (12만 이하)

## 12. 받아들이는 검사표 (O/X)
| 번호 | 볼 것 | O/X |
|---|---|---|
| 1 | … | |

## 13. 가안·미확인 (확정 아님)
- …

## 14. 실사 그림 (층마다 — 도면과 비슷한 각도, 제미나이 채팅 · 거절하면 Flow 이미지)
| 번호 | 파일 | 보는 곳·각도 | 맞춘 도면 | 만든 도구 |
|---|---|---|---|---|
| 1 | {name}_실사_1.jpg | 위에서 본 전체(도면 방향 그대로 · 북쪽 위) | 도면_{name}_평면.png | 제미나이 |
| 2 | {name}_실사_2.jpg | 주요 공간 … (사람 눈높이) | … | 제미나이 |
| 3 | {name}_실사_3.jpg | 주요 공간 … | … | 제미나이 |
'''


# ---------- 실행 ----------
def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__)
        return 0
    if a[0] == '--빈틀':
        print(TEMPLATE.replace('{name}', a[1] if len(a) > 1 else '이름'))
        return 0
    files, base = collect(a)
    if not files:
        print('읽을 명세(.md)가 없습니다.')
        return 2
    d = Doc(files)
    out = [f'# 도면 필수 검사 결과', '',
           f'기준: docs/규칙/도면_필수.md · 읽은 파일 {len(files)}개: ' + ', '.join(os.path.basename(f) for f in files), '']
    cnt = {'O': 0, 'X': 0, '가안': 0, '-': 0}
    xs = []
    for area, items in checks(base):
        out += [f'## {area}', '', '| 번호 | 볼 것 | 판정 | 근거 |', '|---|---|---|---|']
        for cid, name, fn in items:
            try:
                st, why = fn(d)
            except Exception as e:      # 검사 하나가 깨져도 나머지는 봄
                st, why = 'X', f'검사 오류 {e!r}'
            cnt[st] += 1
            if st == 'X':
                xs.append(f'{cid} {name} — {why}')
            out.append(f'| {cid} | {name} | {st} | {why} |')
        out.append('')
    total = f"합계: O {cnt['O']} · X {cnt['X']} · 가안 {cnt['가안']} · 해당 없음 {cnt['-']}"
    out += ['## 결과', '', total, '']
    out += ['**통과** (X 없음' + (', 가안은 확정 필요)' if cnt['가안'] else ')')] if not xs else \
           ['**불합격 — 고칠 것(X)**', ''] + [f'- {x}' for x in xs]
    out += ['', '※ [눈] 항목(소11·화10~12·문3·6·8·재8·조3·영4·가4·그7·8)은 사람이 그림·3D에서 확인.']
    txt = '\n'.join(out) + '\n'
    print(txt)
    if base:
        p = os.path.join(base, REPORT)
        open(p, 'w', encoding='utf-8').write(txt)
        print(f'결과 파일: {p}')
    return 1 if xs else 0


if __name__ == '__main__':
    sys.exit(main())
