#!/usr/bin/env python3
"""작업 잠금 매크로 — 같은 저장소를 본계정·부계정·Duet이 동시에 고쳐 꼬이지 않게.

영역(area): dept = 백화점·이웃 사옥(dept*.js, dept/, car_models.js, jyp*, docs/dept/)
            factory = 그 밖의 공장 시뮬 전부
            (HANDOFF.md·WORKLOCK.md·RULES.md는 누구나 고칠 수 있음)

쓰는 법 (작업자 이름: 본계정 / 부계정 / Duet)
  python3 tools/worklock.py status
  python3 tools/worklock.py claim <이름> <영역> <시간> "<할 일>"   # 잠금 잡기 → 바로 커밋·push
  (백화점을 둘이 나눠 할 때: 영역을 dept:<맡은 것> 으로 — 예 dept:램프, dept:B4. 남의 맡은 자리는 고치지 않기)
  python3 tools/worklock.py release <이름> <영역>                  # 끝나면 풀기 → 커밋·push
  python3 tools/worklock.py check <이름> [기준커밋]                 # push 전 검사(바뀐 파일 영역의 잠금을 내가 갖고 있나)
  sh tools/install_hooks.sh <이름>                                   # push 할 때 check 자동 실행

규칙: 일 시작 전 git pull → status → 비어 있거나 시간 지난 잠금만 claim. 남의 잠금은 건드리지 않음.
"""
import sys, subprocess, datetime, re, os

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'WORKLOCK.md')
KST = datetime.timezone(datetime.timedelta(hours=9))
SHARED = {'HANDOFF.md', 'WORKLOCK.md', 'RULES.md'}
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


def main(a):
    if not a or a[0] == 'status':
        locks = load()
        if not locks:
            print('잠금 없음')
        for ar, l in locks.items():
            print(f"{ar}: {l['who']} — {l['task']} (끝 예정 {l['end']}, {'유효' if alive(l) else '시간 지남'})")
        return 0
    cmd = a[0]
    if cmd == 'claim':
        who, area, hours, task = a[1], a[2], float(a[3]), ' '.join(a[4:]) or '-'
        locks = load()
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
        return 0
    print(__doc__)
    return 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
