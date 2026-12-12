#!/usr/bin/env python3
"""작업 잠금 매크로 — 같은 저장소를 본계정·부계정·Duet이 동시에 고쳐 꼬이지 않게.

영역(area): dept = 백화점·이웃 사옥(dept*.js, dept/, car_models.js, jyp*, docs/dept/)
            factory = 그 밖의 공장 시뮬 전부
            (HANDOFF.md·WORKLOCK.md·RULES.md·ver.js는 누구나 고칠 수 있음 — ver.js는 python3 tools/vstamp.py로만)

쓰는 법 (작업자 이름: 본계정 / 부계정 / Duet)
  python3 tools/worklock.py status
  python3 tools/worklock.py claim <이름> <영역> <시간> "<할 일>"   # 잠금 잡기 → 바로 커밋·push
  (백화점을 둘이 나눠 할 때: 영역을 dept:<맡은 것> 으로 — 예 dept:램프, dept:B4. 남의 맡은 자리는 고치지 않기)
  python3 tools/worklock.py release <이름> <영역>                  # 끝나면 풀기 → 커밋·push
  python3 tools/worklock.py check <이름> [기준커밋]                 # push 전 검사(바뀐 파일 영역의 잠금을 내가 갖고 있나)
  sh tools/install_hooks.sh <이름>                                   # push 할 때 check 자동 실행
  python3 tools/worklock.py overdue [이름]                           # 단계 보고 늦은 잠금(RULES.md 2장) — 있으면 종료코드 1

단계 보고(RULES.md 2장): 잠금을 잡은 뒤 main에 `[<영역>] 단계 n: ...` 머리글 커밋이 올라간 때를 "마지막으로 보여 준 때"로 셈.
3시간(밤 23~06시 뺌) 넘게 없으면 늦음 → status에 ⚠, 같은 작업자 새 claim 막힘(--force 빼고), floor_gate ready 실패.

규칙: 일 시작 전 git pull → status → 비어 있거나 시간 지난 잠금만 claim. 남의 잠금은 건드리지 않음.
"""
import sys, subprocess, datetime, re, os

STAGE_LIMIT_H = 3.0          # 보여 주기 간격(시간) — RULES.md 2장
NIGHT = (23, 6)              # 이 시간대는 셈에서 뺌

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'WORKLOCK.md')
KST = datetime.timezone(datetime.timedelta(hours=9))
SHARED = {'HANDOFF.md', 'WORKLOCK.md', 'RULES.md', 'ver.js'}  # ver.js = js 버전표(tools/vstamp.py가 씀, 누구나)
LINE = re.compile(r'^- ([\w:]+) \| (\S+) \| (\S+ \S+) \| (\S+ \S+) \| (.*)$')


def area_of(path):
    p = path.strip()
    if p in SHARED:
        return None
    if p.startswith(('dept', 'car_models', 'jyp', 'docs/dept/', 'tools/dept_', 'tools/jyp_', 'tools/floor_gate')):
        return 'dept'
    return 'factory'


def now():
    return datetime.datetime.now(KST)


def load():
    locks = {}
    if os.path.exists(FILE):
        for ln in open(FILE, encoding='utf-8'):
            m = LINE.match(ln.rstrip('\n'))
            if m:
                area, who, start, end, task = m.groups()
                locks[area] = dict(who=who, start=start, end=end, task=task)
    return locks


def save(locks):
    head = ('# 작업 잠금 (tools/worklock.py가 고침 — 손으로 고치지 말 것)\n'
            '# 형식: - 영역 | 누구 | 시작(KST) | 끝 예정(KST) | 할 일\n'
            '# 영역: dept(백화점·사옥, 나눌 때 dept:램프·dept:B4처럼) / factory(그 밖의 공장)\n\n')
    body = ''.join(f"- {a} | {l['who']} | {l['start']} | {l['end']} | {l['task']}\n" for a, l in sorted(locks.items()))
    open(FILE, 'w', encoding='utf-8').write(head + body)


def alive(l):
    end = datetime.datetime.strptime(l['end'], '%Y-%m-%d %H:%M').replace(tzinfo=KST)
    return end > now()


def day_hours(t0, t1):
    """t0~t1 사이 시간(밤 23~06시 뺌), 시간 단위."""
    if t1 <= t0:
        return 0.0
    tot, t = 0.0, t0
    step = datetime.timedelta(minutes=5)
    while t < t1:
        nx = min(t + step, t1)
        h = t.hour
        if not (h >= NIGHT[0] or h < NIGHT[1]):
            tot += (nx - t).total_seconds() / 3600
        t = nx
    return tot


def last_shown(area, l):
    """잠금 시작 뒤 main에 올라간 '[영역] 단계' 커밋 중 가장 늦은 때(없으면 None)."""
    start = datetime.datetime.strptime(l['start'], '%Y-%m-%d %H:%M').replace(tzinfo=KST)
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    ref = 'origin/main'
    r = subprocess.run(['git', '-C', root, 'log', ref, '--since', start.isoformat(), '--format=%cI%x09%s'],
                       capture_output=True, text=True)
    if r.returncode != 0:
        r = subprocess.run(['git', '-C', root, 'log', 'HEAD', '--since', start.isoformat(), '--format=%cI%x09%s'],
                           capture_output=True, text=True)
    best = None
    head = '[' + area + ']'
    for ln in r.stdout.splitlines():
        if '\t' not in ln:
            continue
        ts, subj = ln.split('\t', 1)
        if subj.startswith(head) and '단계' in subj:
            t = datetime.datetime.fromisoformat(ts).astimezone(KST)
            if best is None or t > best:
                best = t
    return best


def stage_state(area, l):
    """(늦음 여부, 지난 시간, 마지막으로 보여 준 때 문자열)"""
    start = datetime.datetime.strptime(l['start'], '%Y-%m-%d %H:%M').replace(tzinfo=KST)
    ls = last_shown(area, l)
    base = ls or start
    h = day_hours(base, now())
    return h > STAGE_LIMIT_H, h, (ls.strftime('%m-%d %H:%M') if ls else '아직 없음')


def overdue_list(who=None):
    out = []
    for ar, l in load().items():
        if not alive(l) or (who and l['who'] != who):
            continue
        late, h, ls = stage_state(ar, l)
        if late:
            out.append((ar, l, h, ls))
    return out


def main(a):
    if not a or a[0] == 'status':
        locks = load()
        if not locks:
            print('잠금 없음')
        for ar, l in locks.items():
            print(f"{ar}: {l['who']} — {l['task']} (끝 예정 {l['end']}, {'유효' if alive(l) else '시간 지남'})")
            if alive(l):
                late, h, ls = stage_state(ar, l)
                print(f"   마지막으로 보여 준 단계: {ls} · 그 뒤 {h:.1f}시간(밤 뺌)" + (f"  ⚠ 단계 보고 늦음({STAGE_LIMIT_H:g}시간 넘음) — RULES.md 2장" if late else ''))
        return 0
    if a[0] == 'overdue':
        od = overdue_list(a[1] if len(a) > 1 else None)
        for ar, l, h, ls in od:
            print(f"⚠ {ar} ({l['who']}): {h:.1f}시간 동안 보여 준 단계 없음(마지막 {ls}) — 지금 된 만큼 올리고 광수에게 보고")
        if not od:
            print('늦은 단계 보고 없음')
        return 1 if od else 0
    cmd = a[0]
    if cmd == 'claim':
        force = '--force' in a
        a = [x for x in a if x != '--force']
        who, area, hours = a[1], a[2], float(re.sub(r'[^0-9.]', '', a[3]) or 0)
        task = ' '.join(a[4:]) or '-'
        locks = load()
        od = [x for x in overdue_list(who) if x[0] != area]
        if od and not force:
            for ar, l, h, ls in od:
                print(f"안 됨: {who}의 {ar} 잠금이 {h:.1f}시간 동안 보여 준 단계가 없음(RULES.md 2장). 먼저 된 만큼 '[{ar}] 단계 n: …' 커밋으로 올리고 보고하세요.")
            return 1
        # 나눈 잠금(2026-12-11): dept:<이름>(예 dept:램프, dept:B4)은 여럿이 따로 잡을 수 있음 — 통째 dept와는 서로 막음
        for ar, l in locks.items():
            same = ar == area or (area == 'dept' and ar.startswith('dept:')) or (ar == 'dept' and area.startswith('dept:'))
            if same and l['who'] != who and alive(l):
                print(f"안 됨: {ar} 은(는) {l['who']}가 {l['end']}까지 잡고 있음 — {l['task']}")
                return 1
        s = now()
        locks[area] = dict(who=who, start=s.strftime('%Y-%m-%d %H:%M'),
                           end=(s + datetime.timedelta(hours=hours)).strftime('%Y-%m-%d %H:%M'), task=task)
        save(locks)
        print(f'잡음: {area} → {who} ({hours}시간). 이제 WORKLOCK.md를 커밋·push 하세요.')
        return 0
    if cmd == 'release':
        who, area = a[1], a[2]
        locks = load()
        if area in locks and locks[area]['who'] == who:
            del locks[area]
            save(locks)
            print(f'풀었음: {area}. WORKLOCK.md를 커밋·push 하세요.')
        else:
            print('내 잠금이 아님 — 그대로 둠')
        return 0
    if cmd == 'check':
        who = a[1]
        base = a[2] if len(a) > 2 else 'origin/main'
        files = subprocess.run(['git', '-c', 'core.quotepath=off', 'diff', '--name-only', base + '...HEAD'], capture_output=True, text=True).stdout.splitlines()
        need = {area_of(f) for f in files} - {None}
        locks = load()
        bad = []
        for ar in need:
            mine = [l for a2, l in locks.items() if (a2 == ar or a2.startswith(ar + ':')) and l['who'] == who and alive(l)]
            if not mine:
                bad.append(ar)
        if bad:
            print(f"push 막음: {who}는 {', '.join(bad)} 영역 잠금이 없음(또는 시간 지남). tools/worklock.py status 확인 후 claim.")
            return 1
        print('잠금 확인 통과')
        # js 버전표(ver.js): js·index.html을 바꿨으면 표도 맞아야 폰이 새 파일을 받음(12/12 로딩 줄이기)
        if any(f.endswith('.js') or f == 'index.html' for f in files) and os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vstamp.py')):
            r = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vstamp.py'), '--check'])
            if r.returncode:
                return 1
        return 0
    print(__doc__)
    return 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
