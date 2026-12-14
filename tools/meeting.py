#!/usr/bin/env python3
"""회의 매크로 — 전문가마다 따로 부를 직원 지시문 + 모으는 진행자 지시문을 만든다.
(광수 12/14 11:46 "모든 회의는 이렇게", "매크로에 적어놔" — 한 직원이 여러 역할을 돌아가며 맡는 회의 금지)

쓰는 법:
  python3 tools/meeting.py <회의이름> <안건파일.md> "<전문가1>" "<전문가2>" ... [--out 폴더]
결과(폴더 기본 /home/claude/review/회의/<회의이름>/):
  전문가_<n>_<이름>.prompt.txt  → 이 글을 그대로 Agent prompt로(전문가마다 따로, 같이 띄움)
  진행자.prompt.txt              → 전문가들이 다 끝난 뒤 띄움(모으기 → 반박 1바퀴 → 안 2개)
규칙(RULES.md 3장 "모든 회의는" 줄): 전문가마다 따로 부른 직원이 각자 안을 냄 → 진행자가 모아 반박 1바퀴 → 안 2개.
디자인 회의는 안마다 제미나이 그림 프롬프트(바깥·안·밤)까지. 결과는 쉬운 한국어 표, 결론 먼저.
"""
import os, sys, re, datetime

def main():
    a = sys.argv[1:]
    out = None
    if '--out' in a:
        i = a.index('--out'); out = a[i + 1]; del a[i:i + 2]
    if len(a) < 4:
        print(__doc__); sys.exit(1)
    name, agenda, experts = a[0], a[1], a[2:]
    out = out or f'/home/claude/review/회의/{name}'
    os.makedirs(out, exist_ok=True)
    body = open(agenda, encoding='utf-8').read()
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    files = []
    for n, e in enumerate(experts, 1):
        f = os.path.join(out, f'전문가_{n}_{re.sub(r"[^0-9A-Za-z가-힣]", "", e)}.prompt.txt')
        res = os.path.join(out, f'전문가_{n}_결과.md')
        open(f, 'w', encoding='utf-8').write(
f"""너는 회의 '{name}'의 전문가 「{e}」 한 사람이다({now}). 한국어로 일한다. 다른 전문가 역할은 맡지 말고 네 전문 관점으로만, 혼자 깊게 생각해 너만의 안을 낸다(다른 직원들도 따로 안을 냄 — 남과 비슷하게 맞추지 말 것).
저장소 /home/claude/factory-sim 은 읽기만. 브라우저·제미나이·ChatGPT·Duet 탭은 건드리지 말 것. 필요하면 웹 검색으로 실제 사례를 찾고 출처 링크를 적는다(베끼지 말고 배울 점만).

== 안건 ==
{body}

== 낼 것 ==
{res} 에: ① 네 안 한 줄 요약 ② 근거·사례(링크) ③ 구체적 숫자·좌표·재료·색(색은 #코드) ④ 다른 분야와 부딪힐 수 있는 점 ⑤ (디자인이면) 제미나이 그림 프롬프트 1~3개(한국어, 비율, 실제 브랜드·사람 얼굴 없음). 쉬운 한국어, 표 위주.
마지막 답: 안 한 줄 + 파일 경로만.""")
        files.append((f, res))
    fm = os.path.join(out, '진행자.prompt.txt')
    open(fm, 'w', encoding='utf-8').write(
f"""너는 회의 '{name}'의 진행자다. 한국어로 일한다. 저장소는 읽기만, 브라우저 금지.
전문가들이 따로 낸 안: {', '.join(r for _, r in files)}
할 일: ① 다 읽고 서로 부딪히는 점을 표로 ② 반박 1바퀴(각 안의 약점을 다른 전문가 관점으로 짚고 고친 안) ③ 최종 안 2개로 합침(어느 전문가 안에서 무엇을 가져왔는지 밝힘) ④ 기능 검사(안건에 적힌 기준) 통과/실패 표 ⑤ 광수에게 물을 것 최대 2개 ⑥ 디자인이면 안마다 제미나이 프롬프트 3장(바깥·안·밤).
결과: {os.path.join(out, '회의결과.md')} — 결론 먼저, 쉬운 한국어 표.
== 안건 ==
{body}""")
    print('\n'.join(f for f, _ in files)); print(fm)

if __name__ == '__main__':
    main()
