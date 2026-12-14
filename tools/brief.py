#!/usr/bin/env python3
"""직원(에이전트) 지시문 매크로 — 손으로 요약하다 규칙을 빠뜨리지 않게 (RULES.md 0·3장, 광수 2026-12-11).

쓰는 법
  python3 tools/brief.py <작업자> <영역> <역할> "<할 일>" [--file 할일.md] [--trailer 꼬리.txt] [--steps "①…|②…|③…"]
    작업자: 본계정 / 부계정 / 소장님계정 / Duet / 도안팀
    영역  : worklock 영역(예 dept:B5, dept:B2, factory)
    역할  : 만들기 / 눈검사 / 조사
    --file    할 일이 길면 파일로(문장 대신)
    --trailer 커밋 메시지 꼬리 줄(Co-Authored-By 등)이 든 파일
    --steps   단계 나누기를 팀장이 정할 때('|'로 구분). 없으면 직원이 처음에 3~5단계로 나눠 먼저 보고
결과: 지시문 전문을 화면에 찍고 /home/claude/ws/briefs/<시각>_<영역>_<역할>.md에 저장.
      이 글을 그대로(고치거나 줄이지 말고) 에이전트 prompt로 넘긴다.

지켜지는 것(자동)
  - RULES.md 전문을 요약 없이 붙임 + 판(해시)
  - 영역별 먼저 읽을 문서, 단계마다 올리고 보고하는 방법, 끝내는 기준, 보고 형식
  - '만들기'는 그 영역 잠금을 그 작업자가 가져야만 만들어짐
  - 꼭 들어가야 할 줄이 빠지면 지시문을 만들지 않음(틀을 고치다 깨뜨려도 알아챔)
"""
import sys, os, re, hashlib, datetime, subprocess

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import worklock as WL  # noqa: E402

KST = WL.KST
ROLES = ('만들기', '눈검사', '조사')
MODEL = {'만들기': 'Opus', '눈검사': 'Opus 높음', '조사': 'Opus'}   # RULES.md 3장


def read(p):
    return open(os.path.join(ROOT, p), encoding='utf-8').read()


def opt(a, k):
    if k in a:
        i = a.index(k)
        v = a[i + 1]
        del a[i:i + 2]
        return v
    return None


def reading_list(area):
    base = ['CLAUDE.md', 'RULES.md(아래 전문과 같음)', 'HANDOFF.md 맨 위 "★ 먼저 읽기"']
    if area.startswith('dept'):
        fl = area.split(':', 1)[1] if ':' in area else ''
        L = base + ['docs/dept/일감판.md(규칙·쪽지·내 줄)', 'docs/dept/디자인_기준서.md', 'docs/dept/기준.json']
        if re.fullmatch(r'B[2-5]', fl):
            L += ['docs/dept/회의/7~9차/9차_지하도안.md·.png', 'docs/dept/주차층_체크리스트.md']
        if fl and os.path.exists(os.path.join(ROOT, f'docs/dept/검사/{fl}_눈검사.json')):
            L.append(f'docs/dept/검사/{fl}_눈검사.json(지난 판정)')
        return L
    return base + ['docs/masterplan/PLAN.md', 'FINANCE_RULES.md', 'THROUGHPUT.md']


def build(who, area, role, task, steps, trailer):
    PCW = (who == "도안팀")   # 집 PC 도안팀: git·push 없음, zip·보낼것 방식(RULES 3장)
    rules = read('RULES.md')
    rh = hashlib.sha1(rules.encode()).hexdigest()[:10]
    fl = area.split(':', 1)[1] if ':' in area else area
    now = datetime.datetime.now(KST).strftime('%Y-%m-%d %H:%M')
    out = []
    w = out.append
    w(f'너는 "{who}" 팀의 {role} 직원이다(모델 {MODEL[role]}). 저장소 {ROOT} (GitHub ankwangsue2-eng/factory-sim, main = 폰 주소 https://ankwangsue2-eng.github.io/factory-sim/). 지시문 만든 때 {now}, 영역 {area}.')
    if os.path.exists(os.path.join(ROOT, 'docs', '지금_쓰는_판.md')):
        w(open(os.path.join(ROOT, 'docs', '지금_쓰는_판.md'), encoding='utf-8').read().rstrip() + '\n')
    w('이 지시문은 tools/brief.py가 만든 것이다. 아래 고정 규칙은 RULES.md 원문 그대로다 — 하나도 빼지 말고 지켜라.\n')
    w(f'=== 고정 규칙 (RULES.md 원문, 판 {rh}) ===')
    w(rules.rstrip())
    w('=== 고정 규칙 끝 ===\n')
    w('=== 먼저 읽기 (순서대로) ===')
    for i, x in enumerate(reading_list(area), 1):
        w(f'{i}. {x}')
    w('')
    w('=== 할 일 ===')
    w(task.strip())
    w('')
    if role == '만들기':
        w('=== 잠금·작업 폴더 ===')
        if PCW:
            w(f'- 영역 {area} 잠금 주인 = 도안팀(부장이 잡아 둠). 다른 영역 파일은 고치지 않는다.')
            w('- 집 PC엔 git이 없다: `Desktop\\포켓몬\\프로젝트\\백화점\\factory-sim.zip`을 `factory-sim\\`에 새로 풀어 그 위에서 일한다. push·git 명령 없음(docs/doan/사용법.md).')
        else:
            w(f'- 영역 {area} 잠금 주인 = {who}. `git config worklock.name {who}` 확인. 다른 영역(남의 잠금) 파일은 고치지 않는다.')
            w('- 다른 사람(팀장 포함)이 같은 폴더에서 일할 수 있으니 `git add`는 내가 바꾼 파일만 이름으로. `git add -A`·stash·reset --hard 금지.')
        w('')
        w('=== 단계마다 올리고 보고 (RULES.md 2장 — 반드시) ===')
        if steps:
            w('단계(팀장이 정함):')
            for i, s in enumerate(steps, 1):
                w(f'  {i}. {s}')
        elif PCW:
            w('- 시작하자마자 이 일을 3~5단계로 나누고 단계 목록을 쪽지 답(.답)에 먼저 적은 뒤 바로 1단계를 시작한다.')
        else:
            w('- 시작하자마자 이 일을 3~5단계로 나누고, SendMessage(to "main")로 단계 목록을 먼저 보낸 뒤 바로 1단계를 시작한다(기다리지 않음).')
        if PCW:
            w(f'- 한 단계가 끝날 때마다: 시험(새로 깨진 것 없음 + smoke ERR [])을 통과하면 `보낼것\\<날짜_일감>\\단계n\\`에 바뀐 파일을 저장소 경로 그대로 + 바뀐파일.txt(첫 줄 `[{area}] 단계 n: <무엇>`) + 사진\\(가까이·위에서 2~3장). 광수클로드가 합쳐 push·폰 보고한다.')
            w('- 단계를 내놓으면 `auto\\끝났다.txt`·쪽지 답에 "단계 n 내놓음: 무엇 / 폴더 / 사진"을 적고 기다리지 말고 다음 단계를 이어서 한다. 질문이 있으면 답에 적고 할 수 있는 데까지 계속한다.')
            w('- 3시간(밤 23~06시 뺌) 넘게 내놓은 단계가 없으면 늦음으로 잡힌다. 화면이 깨지지 않는 데까지라도 단계로 내놓는다.')
            w('- 밤 23:00~06:00 사이 끝난 단계도 그대로 폴더에 두면 된다(광수 알림은 아침에 광수클로드가).')
        else:
          w(f'- 한 단계가 끝날 때마다: 시험(새로 깨진 것 없음 + smoke ERR [])을 통과하면 커밋 메시지를 `[{area}] 단계 n: <무엇>` 으로 시작해 main에 push.')
          w('- push 뒤 바로 SendMessage(to "main")로: "단계 n 올림: 무엇 / 커밋 해시 / 폰에서 볼 곳 / 가까이·위에서 찍은 사진 2~3장 경로(/home/claude/ws/... 저장소 밖)". 그리고 기다리지 말고 다음 단계를 이어서 한다.')
          w('- 3시간(밤 23~06시 뺌) 넘게 올린 단계가 없으면 늦음으로 잡힌다(`python3 tools/worklock.py status`). 화면이 깨지지 않는 데까지라도 단계로 올린다.')
          w('- 밤 23:00~06:00에는 push하지 않는다. 그 사이 끝난 단계는 06:00 뒤에 올린다.')
        w('')
        w('=== 끝내는 기준 ===')
        if area.startswith('dept') and re.fullmatch(r'B[1-5]|RF|\d+F', fl or ''):
            w(f'- `python3 tools/floor_gate.py check {fl}`(전체) 모두 O, `node tools/dept_check.js` 통과.')
            w(f'- `python3 tools/dept_photos.py {fl}`로 물건별 가까이 사진 세트를 만들고 직접 열어 보고 이상한 것 고침.')
            w('- 눈검사(그림 판정)는 따로 눈검사 직원이 한다 — 너는 판정하지 말고 사진 폴더·물건 목록을 보고에 적는다.')
        w('- smoke_mk.py + smoke_qt.py ERR [], 공장 기본 화면 변화 0, 폰 속도 숫자(그리기·삼각형·FPS) 실측해서 기록.')
        w('- HANDOFF.md "지금 상태"에 한 줄, 일감판 내 줄 메모 갱신. 공용 함수를 바꿨으면 HANDOFF에 한 줄.')
    elif role == '눈검사':
        w('=== 눈검사 방법 ===')
        w('- 사진을 하나하나 직접 열어 본다. 물건마다 "진짜처럼 보이나"를 0~100으로 매기고(80 이상 합격), 같은 거리에서 찍은 지게차(forklift.js) 그림과 견준다. "항목이 들어갔나"가 아니라 "진짜처럼 보이나".')
        w('- 떠 있는 글자·잘린 글씨·겹침·벽 뚫기·원색 불·기준서 밖 색이 보이면 점수와 상관없이 불합격 이유로 적는다.')
        w(f'- 결과는 docs/dept/검사/{fl}_눈검사.json 형식(지난 파일과 같은 틀)로 쓰고, 80 미만 물건은 "무엇을 고치면 되는지" 한 줄씩. 코드는 고치지 않는다.')
    else:
        w('=== 조사 방법 ===')
        w('- 코드·파일은 고치지 않는다. 근거(파일 줄·출처 주소·확인 날짜)를 붙이고, 확실하지 않은 건 "모름"으로 적는다.')
    w('')
    if trailer:
        w('=== 커밋 메시지 꼬리(끝에 그대로) ===')
        w(trailer.rstrip())
        w('')
    w('=== 마지막 보고 (한국어, 짧게) ===')
    w('된 것 / 안 된 것 / 실측 숫자 / 커밋 해시 / 사진 폴더 / 남은 문제. 막히면(평면 변경 필요·도구 고장 등) 할 수 있는 데까지 하고 그 이유를 보고.')
    text = '\n'.join(out) + '\n'

    must = ['RULES.md 원문', rules.strip().splitlines()[0], '먼저 읽기', '할 일', '마지막 보고']
    if role == '만들기':
        must += ['단계마다 올리고 보고', f'[{area}] 단계 n', '밤 23:00~06:00', '끝내는 기준'] + (['보낼것'] if PCW else ['SendMessage(to "main")'])
    miss = [m for m in must if m not in text]
    if miss:
        sys.exit('지시문 틀이 깨짐 — 빠진 줄: ' + ', '.join(miss))
    return text, rh


def main(a):
    a = list(a)
    # 규칙 정리 매크로(광수 12/13 18:07): RULES.md 겹침·옛말이 남아 있으면 지시문을 만들지 않음
    import subprocess
    rc = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rules_check.py')], capture_output=True, text=True)
    if rc.returncode:
        sys.exit('안 됨: 규칙 정리 검사 실패 — 먼저 고치세요\n' + rc.stdout)
    tf = opt(a, '--file')
    tr = opt(a, '--trailer')
    st = opt(a, '--steps')
    if len(a) < 3 or (len(a) < 4 and not tf):
        print(__doc__)
        return 1
    who, area, role = a[0], a[1], a[2]
    if role not in ROLES:
        sys.exit(f'역할은 {"/".join(ROLES)} 중 하나')
    task = open(tf, encoding='utf-8').read() if tf else ' '.join(a[3:])
    if role == '만들기':
        l = WL.load().get(area)
        if not l or l['who'] != who or not WL.alive(l):
            sys.exit(f'안 됨: {area} 잠금 주인이 {who}가 아님 — 먼저 `python3 tools/worklock.py claim {who} {area} <시간> "<할 일>"` 후 push.')
    trailer = open(tr, encoding='utf-8').read() if tr else ''
    steps = [s.strip() for s in st.split('|') if s.strip()] if st else []
    text, rh = build(who, area, role, task, steps, trailer)
    d = '/home/claude/ws/briefs'
    os.makedirs(d, exist_ok=True)
    fn = os.path.join(d, datetime.datetime.now(KST).strftime('%m%d_%H%M%S') + f'_{area.replace(":", "-")}_{role}.md')
    open(fn, 'w', encoding='utf-8').write(text)
    print(text)
    print(f'--- 저장: {fn} (RULES 판 {rh}) — 이 글 그대로 에이전트에게 넘기기 ---', file=sys.stderr)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
