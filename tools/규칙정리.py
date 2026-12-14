#!/usr/bin/env python3
"""규칙 정리 매크로 (광수 2026-12-14 20:36 "한 번 정리로 끝내지 말고, 항상 정리할 수 있는 매크로도").

쓰는 법:
  python3 tools/규칙정리.py            # 검사 + 보고서 docs/규칙/정리보고_<오늘>.md
  python3 tools/규칙정리.py --보기     # 보고서 파일은 안 쓰고 화면에만

하는 일: RULES.md와 docs/규칙/*.md(보관·원문기록·보고서 빼고)를 읽어 **후보만** 보여 준다. 아무것도 지우거나 고치지 않는다.
  ① 같은 뜻 중복 후보      — 같은 파일 안에서 두 줄이 많이 겹침
  ② 밀린 옛 규칙 후보      — 같은 것(같은 말 + 같은 단위)의 숫자가 다르고 날짜도 다름 → 뒤 날짜가 이김 / 줄 안에 '폐기' 같은 옛말이 남음
  ③ 충돌 후보              — 같은 것의 숫자가 다른데 날짜로 못 가림 / 한 줄은 하라, 한 줄은 하지 말라 / 다른 문서(인수인계 등)와 숫자가 다름
  ④ 날짜 없는 줄           — 끝에 (광수 날짜)가 없음. 날짜를 모르면 (광수, 날짜 모름)·(기본)으로 분명히 적는다
  ⑤ 너무 긴 줄             — 한 줄 300자 넘음(한 줄 규칙 위반)

후보를 본 뒤:
  - 진짜 겹침·옛 규칙이면 → RULES.md를 고친다(옛 줄은 docs/규칙/보관_옛규칙.md로).
  - 날짜로 못 푸는 충돌이면 → docs/규칙/충돌_광수확인.md에 두 줄과 후보 번호 [#번호]를 적고 광수에게 묻는다.
  - 보고 나서 문제없으면(서로 다른 곳 이야기 등) → docs/규칙/정리_넘긴것.md에 [#번호] + 이유 한 줄.
  줄을 고치면 번호가 바뀌어 다시 후보로 나온다(다시 보라는 뜻).
끝 코드: 남은 후보(위 두 파일에 없는 것)가 있으면 1, 없으면 0.
"""
import os, re, sys, glob, hashlib, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RULES = 'RULES.md'
DIR = 'docs/규칙'
SKIP = ('보관_', '원문기록', '정리보고_', '충돌_광수확인', '정리_넘긴것')   # 규칙이 아니라 기록·목록인 파일
# RULES.md와 숫자가 다른지 견줘 볼 다른 문서(규칙을 다시 적기 쉬운 곳)
OTHER = ['CLAUDE.md', 'docs/지금_쓰는_판.md', 'docs/인수인계_팀장_1213.md', 'docs/인수인계_부장_1213.md',
         'docs/dept/소장_첫지시_합친방식.md']
MAXLEN = 300
DUP = 0.50          # 글자 3개 묶음 겹침 — 넘으면 중복 후보
SRC = re.compile(r'\(((?:광수|기본|정리판)[^)]*)\)\s*$')
DATE = re.compile(r'(\d{1,2})/(\d{1,2})(?:\s*(\d{1,2}):(\d{2}))?')
UNIT = r'(m|㎡|만|바퀴|명|초|분|시간|%|석|차로)'   # 층·칸·장은 이름(지하 5층)으로 많이 써서 뺌
NUM = re.compile(r'([가-힣A-Za-z]{2,})(?:은|는|이|가|을|를|의|도|만)?\s*(?:=|:|약|최소|최대|폭)?\s*(\d+(?:\.\d+)?|한|두|세)\s*' + UNIT + r'(?![A-Za-z0-9])')
KNUM = {'한': '1', '두': '2', '세': '3'}
NEG = re.compile(r'금지|않는다|않음|않기|안 씀|안 쓴다|쓰지 않|말 것|없음|안 됨|못 ')
POS = re.compile(r'반드시|꼭|항상|무조건|해도 됨|그려도 됨|넣어도 됨|전부')
OLDWORD = re.compile(r'폐기|예전엔|전에는')
NUM2 = re.compile(r'(\d+|한|두|세)\s*(바퀴)\s*([가-힣]{2,})')   # '두 바퀴 반박'처럼 숫자가 앞에 오는 말


def bullets(rel):
    p = os.path.join(ROOT, rel)
    out = []
    if not os.path.exists(p):
        return out
    for i, l in enumerate(open(p, encoding='utf-8').read().splitlines(), 1):
        if re.match(r'^\s*[-*] ', l):
            out.append((rel, i, l.strip()[2:].strip()))
    return out


def body(t):
    """출처 괄호를 뺀 글."""
    return SRC.sub('', t).strip()


def grams(t):
    s = re.sub(r'[\s*`]', '', body(t))
    return {s[i:i + 3] for i in range(len(s) - 2)}


def last_date(t):
    """출처 괄호 안 가장 늦은 날짜(월, 일, 시, 분). 없으면 None."""
    m = SRC.search(t)
    if not m:
        return None
    ds = [(int(a), int(b), int(c or 0), int(d or 0)) for a, b, c, d in DATE.findall(m.group(1))]
    return max(ds) if ds else None


def cid(a, b=''):
    k = '|'.join(sorted([re.sub(r'\s', '', a), re.sub(r'\s', '', b)]))
    return hashlib.sha1(k.encode()).hexdigest()[:6]


def short(t, n=110):
    return t if len(t) <= n else t[:n] + '…'


def where(x):
    return f'{x[0]}:{x[1]}'


def numkeys(t):
    out = {}
    for w, n, u in NUM.findall(body(t)):
        out.setdefault((w, u), set()).add(KNUM.get(n, n))
    for n, u, w in NUM2.findall(body(t)):
        out.setdefault((w, u), set()).add(KNUM.get(n, n))
    return out


def main():
    rules = bullets(RULES)
    detail = []
    for p in sorted(glob.glob(os.path.join(ROOT, DIR, '*.md'))):
        b = os.path.basename(p)
        if not b.startswith(SKIP):
            detail += bullets(f'{DIR}/{b}')
    other = [x for f in OTHER for x in bullets(f)]
    C = {1: [], 2: [], 3: [], 4: [], 5: []}

    # ① 중복 — 같은 파일 안에서만(세부기준·점검표는 RULES 줄을 일부러 옮겨 둔 곳이라 파일끼리는 안 봄)
    for group in (rules, detail):
        g = [(x, grams(x[2])) for x in group]
        for i in range(len(g)):
            for j in range(i + 1, len(g)):
                a, b = g[i], g[j]
                if a[0][0] != b[0][0] or not a[1] or not b[1]:
                    continue
                s = len(a[1] & b[1]) / min(len(a[1]), len(b[1]))
                if s > DUP:
                    C[1].append((cid(a[0][2], b[0][2]), f'{where(a[0])} 와 {where(b[0])} (겹침 {s:.0%})', [a[0], b[0]]))

    # ②③ 같은 것의 숫자가 다름 — RULES 안 / RULES ↔ 다른 문서
    rk = [(x, numkeys(x[2])) for x in rules]
    for i in range(len(rk)):
        for j in range(i + 1, len(rk)):
            a, b = rk[i], rk[j]
            for k in set(a[1]) & set(b[1]):
                if a[1][k] & b[1][k]:
                    continue
                da, db = last_date(a[0][2]), last_date(b[0][2])
                what = f'"{k[0]} … {k[1]}": {"/".join(sorted(a[1][k]))} ↔ {"/".join(sorted(b[1][k]))}'
                if da and db and da != db:
                    new, old = (a, b) if da > db else (b, a)
                    C[2].append((cid(a[0][2], b[0][2]), f'{what} — 뒤 날짜 {where(new[0])} 가 이김, 옛 줄 {where(old[0])}', [old[0], new[0]]))
                else:
                    C[3].append((cid(a[0][2], b[0][2]), f'{what} — 날짜로 못 가림', [a[0], b[0]]))
    for o in other:
        ok = numkeys(o[2])
        if not ok:
            continue
        for a, ak in rk:
            for k in set(ak) & set(ok):
                if not (ak[k] & ok[k]):
                    C[3].append((cid(a[2], o[2]), f'다른 문서와 다름 "{k[0]} … {k[1]}": {"/".join(sorted(ak[k]))} ↔ {"/".join(sorted(ok[k]))}', [a, o]))

    # ② 줄 안에 옛말이 남음
    for x in rules:
        if OLDWORD.search(body(x[2])):
            C[2].append((cid(x[2]), f'{where(x)} 줄 안에 옛 규칙 말이 남음 → 보관으로', [x]))

    # ③ 하라 ↔ 하지 말라 — 드문 낱말을 둘 이상 같이 쓰는 두 줄이 방향이 반대
    toks = [(x, set(re.findall(r'[가-힣A-Za-z]{3,}', body(x[2])))) for x in rules]
    cnt = {}
    for _, t in toks:
        for w in t:
            cnt[w] = cnt.get(w, 0) + 1
    rare = {w for w, c in cnt.items() if c <= 3}
    seen = {c[0] for c in C[3]}
    for i in range(len(toks)):
        for j in range(i + 1, len(toks)):
            a, b = toks[i], toks[j]
            sh = a[1] & b[1] & rare
            if len(sh) < 3:
                continue
            ta, tb = body(a[0][2]), body(b[0][2])
            na, nb = bool(NEG.search(ta)), bool(NEG.search(tb))
            pa, pb = bool(POS.search(ta)), bool(POS.search(tb))
            if (na and not pa and pb and not nb) or (nb and not pb and pa and not na):
                k = cid(a[0][2], b[0][2])
                if k not in seen:
                    C[3].append((k, f'한 줄은 하라, 한 줄은 하지 말라(같이 쓴 말: {"·".join(sorted(sh)[:4])})', [a[0], b[0]]))

    # ④ 날짜 없는 줄  ⑤ 긴 줄
    for x in rules:
        m = SRC.search(x[2])
        if not m:
            C[4].append((cid(x[2]), f'{where(x)} 끝에 (광수 날짜)가 없음', [x]))
        elif m.group(1).startswith('광수') and not DATE.search(m.group(1)) and '날짜 모름' not in m.group(1):
            C[4].append((cid(x[2]), f'{where(x)} (광수)만 있고 날짜 없음 — 모르면 (광수, 날짜 모름)', [x]))
        if len(x[2]) + 2 > MAXLEN:
            C[5].append((cid(x[2]), f'{where(x)} {len(x[2]) + 2}자 > {MAXLEN}', [x]))

    def tags(f):
        p = os.path.join(ROOT, DIR, f)
        return set(re.findall(r'\[#([0-9a-f]{6})\]', open(p, encoding='utf-8').read())) if os.path.exists(p) else set()
    ask, passed = tags('충돌_광수확인.md'), tags('정리_넘긴것.md')

    names = {1: '① 같은 뜻 중복 후보', 2: '② 밀린 옛 규칙 후보', 3: '③ 충돌 후보', 4: '④ 날짜 없는 줄', 5: '⑤ 너무 긴 줄'}
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y-%m-%d')
    out = [f'# 규칙 정리 보고 ({today})', '',
           '> `python3 tools/규칙정리.py`가 만든 글. 후보만 보여 줌 — 아무것도 지우거나 고치지 않았음.',
           f'> 본 것: RULES.md 규칙 {len(rules)}줄, docs/규칙 세부 {len(detail)}줄, 다른 문서 {len(other)}줄.', '']
    left = wait = done = 0
    tail = []
    for n in range(1, 6):
        uniq, s = [], set()
        for c in C[n]:
            if c[0] not in s:
                s.add(c[0]); uniq.append(c)
        op = [c for c in uniq if c[0] not in ask and c[0] not in passed]
        aw = [c for c in uniq if c[0] in ask]
        pw = [c for c in uniq if c[0] in passed and c[0] not in ask]
        left += len(op); wait += len(aw); done += len(pw)
        tail.append(f'## {names[n]} — 남음 {len(op)} · 광수 확인 목록 {len(aw)} · 보고 넘김 {len(pw)}')
        for lab, lst in (('남음', op), ('광수 확인 목록에 있음', aw)):
            for c in lst:
                tail.append(f'- [#{c[0]}] ({lab}) {c[1]}')
                for x in c[2]:
                    tail.append(f'  - `{where(x)}` {short(x[2])}')
        tail.append('')
    head = f'**결과: 남은 후보 {left}건 · 광수 확인 기다림 {wait}건 · 보고 넘긴 것 {done}건**'
    out += [head, '', '- 남은 후보 = 사람이 아직 안 본 것. 고치거나, `충돌_광수확인.md`(광수에게 물음) 또는 `정리_넘긴것.md`(문제없음 + 이유)에 [#번호]를 적는다.', ''] + tail
    text = '\n'.join(out) + '\n'
    if '--보기' in sys.argv:
        print(text)
    else:
        fn = os.path.join(ROOT, DIR, f'정리보고_{today}.md')
        open(fn, 'w', encoding='utf-8').write(text)
        print(head.strip('*'))
        print(f'보고서: {os.path.relpath(fn, ROOT)}')
        for l in tail:
            if '(남음)' in l:
                print(' ', l)
    return 1 if left else 0


if __name__ == '__main__':
    sys.exit(main())
