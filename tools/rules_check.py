#!/usr/bin/env python3
"""규칙 정리 매크로 (광수 2026-12-13 18:07 '중구난방 싹 정리 … 정리 매크로를 만들던가').

쓰는 법:
  python3 tools/rules_check.py            # 저장소 검사
  python3 tools/rules_check.py --pc <폴더> # + PC 백화점 폴더(지금상태.md·결정기록.md 등)도 검사

잡는 것 (하나라도 있으면 실패, 종료코드 1):
  A. RULES.md 규칙 줄이 300자 넘음 → 기준 문서로 빼고 가리키기
  B. RULES.md 규칙 줄 끝에 출처 없음 → (광수 날짜) / (기본) / (정리판 …)
  C. RULES.md 안에서 두 줄이 너무 비슷함(겹친 규칙) → 하나로 합치기
  D. 다른 문서에 옛말(폐기된 규칙)이 남아 있음 → 그 문서를 RULES 가리키기로 고치기
새 규칙이 옛 규칙을 바꾸면: RULES.md 줄을 고치고, 옛 표현을 아래 STALE 에 한 줄 추가.
"""
import re, sys, os, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAXLEN = 300
SIM = 0.55   # 글자 3개 묶음 겹침 비율 — 넘으면 같은 규칙으로 봄

# 폐기된 규칙의 옛 표현: (찾을 말, 왜 낡았나 / 지금 규칙)
STALE = [
    (r'format-patch', 'PC엔 git 없음 → zip + 보낼것\\ 방식(RULES 6장, docs/doan/사용법.md)'),
    (r'git am', 'PC엔 git 없음 → 광수클로드가 보낼것\\ 파일을 덮어 복사(RULES 6장)'),
    (r'부장이 (받아 )?(검사·)?합침|부계정이 받아 검사|부장이 합침', '합치기는 광수클로드(RULES 6장, 광수 12/13 14:55)'),
    (r'삼각형 ?[89]만', '삼각형 12만 이하(RULES 4장, 광수 12/12 19:33)'),
    (r'20분마다 예약 점검', '반복 확인 말고 알림 기다림(RULES 6장)'),
    (r'밤 ?견본(을|이)? ?(목표|기준)', '목표는 낮 사진만, 밤 견본은 목표 아님(RULES 3장, 광수 12/13 18:07)'),
    (r'밤 화면은 견본보다', '목표는 낮 사진만(RULES 3장, 광수 12/13 18:07)'),
]
# 옛말 검사에서 빼는 파일(기록·보관용 — 고치지 않는 곳)
SKIP = ('docs/규칙/', 'tools/rules_check.py', 'HANDOFF.md', 'docs/dept/일감판.md')
# 규칙을 다시 적기 쉬운 문서들(옛말 검사 대상)
DOCS = ['CLAUDE.md', 'RULES.md', 'docs/doan/사용법.md', 'docs/dept/*.md', 'docs/dept/참고/**/*.md', 'tools/brief.py']
PC_FILES = ['지금상태.md', '결정기록.md', '받은자료/목표그림/00_광수말_먼저읽기.md',
            '받은자료/목표그림/설명.md', '받은자료/밤견본/읽어줘.md']
# PC 기록성 파일 중 '광수 말 n' 원문처럼 역사로 남기는 줄은 '(폐기)' 또는 '~~' 표시가 있으면 봐줌
OK_MARK = re.compile(r'폐기|~~|옛 |바뀜|대신')

def grams(s):
    s = re.sub(r'\(광수[^)]*\)|\(기본\)|\(정리판[^)]*\)|[\s*`]', '', s)
    return {s[i:i+3] for i in range(len(s) - 2)}

def check_rules(errs):
    lines = open(os.path.join(ROOT, 'RULES.md'), encoding='utf-8').read().splitlines()
    rules = [(i + 1, l) for i, l in enumerate(lines) if l.startswith('- ')]
    for n, l in rules:
        if len(l) > MAXLEN:
            errs.append(f'A RULES.md:{n} {len(l)}자 > {MAXLEN} — 기준 문서로 빼고 가리키기')
        if not re.search(r'\((광수|기본|정리판)[^)]*\)\s*$', l):
            errs.append(f'B RULES.md:{n} 출처 없음 — 끝에 (광수 날짜) 또는 (기본)')
    g = [(n, l, grams(l)) for n, l in rules]
    for a in range(len(g)):
        for b in range(a + 1, len(g)):
            x, y = g[a][2], g[b][2]
            if x and y and len(x & y) / min(len(x), len(y)) > SIM:
                errs.append(f'C RULES.md:{g[a][0]} 와 :{g[b][0]} 이 거의 같은 규칙 — 하나로 합치기')

def check_stale(paths, errs, base):
    for p in paths:
        rel = os.path.relpath(p, base).replace('\\', '/')
        if any(rel.startswith(s) or rel == s for s in SKIP):
            continue
        try:
            txt = open(p, encoding='utf-8').read().splitlines()
        except Exception:
            continue
        if any('옛 사본' in l for l in txt[:3]) or any('고정 규칙 (RULES.md 원문, 판' in l for l in txt):   # brief.py로 만든 지시문 사본(그때 규칙 기록) — 맨 위 표시가 있으면 봐줌
            continue
        for i, l in enumerate(txt):
            for pat, why in STALE:
                if re.search(pat, l) and not OK_MARK.search(l):
                    errs.append(f'D {rel}:{i+1} 옛 규칙 "{re.search(pat, l).group(0)}" → {why}')

def main():
    errs = []
    check_rules(errs)
    files = sorted({f for d in DOCS for f in glob.glob(os.path.join(ROOT, d), recursive=True)})
    check_stale(files, errs, ROOT)
    if '--pc' in sys.argv:
        pc = sys.argv[sys.argv.index('--pc') + 1]
        check_stale([os.path.join(pc, f) for f in PC_FILES if os.path.exists(os.path.join(pc, f))], errs, pc)
    if errs:
        print('규칙 정리 검사 실패 %d건:' % len(errs))
        print('\n'.join('  ' + e for e in errs))
        sys.exit(1)
    print('규칙 정리 검사 O (RULES.md 규칙 %d줄, 겹침·옛말 0)' % sum(1 for l in open(os.path.join(ROOT, 'RULES.md'), encoding='utf-8') if l.startswith('- ')))

if __name__ == '__main__':
    main()
