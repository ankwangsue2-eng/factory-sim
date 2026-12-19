#!/usr/bin/env python3
"""ChatGPT에 다음 단계를 보내기 전에 꼭 돌리는 매크로 (광수 12/19 08:40~08:42 "유동적으로", "지금 당장 조치해").
하는 일: ① 모델 단계(Max / 맨 위) 고르기 ② 보낼 글 끝에 붙일 필수 줄(진행 %·모르면 묻기) 출력 ③ 사용량 기록 줄 양식.
쓰는 법:
  python3 tools/gpt_다음단계.py --전점수 61 --이번점수 72 --같은문제재발 0 --광수지적재발 0 --일 "사람·차 상호작용" [--사용량 22]
결과: 첫 줄 = 고를 단계. 그 아래 = 보낼 글에 그대로 붙일 줄.
"""
import argparse, datetime
HARD = ["사람·차", "상호작용", "교통", "통합", "원인 모를", "자율", "길찾기"]
p = argparse.ArgumentParser()
p.add_argument("--전점수", type=float, default=None)
p.add_argument("--이번점수", type=float, default=None)
p.add_argument("--같은문제재발", type=int, default=0, help="검사에서 같은 문제가 다시 나온 횟수")
p.add_argument("--광수지적재발", type=int, default=0, help="광수가 지적한 걸 한 번 고쳤는데도 그대로인 개수")
p.add_argument("--일", default="")
p.add_argument("--사용량", type=float, default=None, help="보내기 직전 chatgpt.com/settings/usage 의 '남음' %")
p.add_argument("--예상", type=float, default=None, help="ChatGPT가 말한 이번 일 예상 사용량 %(맨 위 단계 기준)")
a = p.parse_args()
why = []
if a.전점수 is not None and a.이번점수 is not None and a.이번점수 <= a.전점수:
    why.append(f"자기 점수가 안 오름({a.전점수}→{a.이번점수})")
if a.같은문제재발 >= 2:
    why.append(f"같은 문제 {a.같은문제재발}번 재발")
if a.광수지적재발 >= 1:
    why.append(f"광수 지적 {a.광수지적재발}개가 고친 뒤에도 그대로")
if any(k in a.일 for k in HARD):
    why.append(f"맨 위 단계가 차이 큰 일({a.일})")
lvl = "맨 위(6/6)" if why else "Max(5/6)"
if why and a.사용량 is not None and a.예상 is not None and a.예상 > a.사용량 * 0.7:
    why.append(f"단, 남은 {a.사용량}%에 맨 위 예상 {a.예상}% → 70% 넘어 Max로 낮춤(광수에게 먼저 말할 것)"); lvl = "Max(5/6)"
print(f"고를 단계: {lvl}" + (" — 이유: " + ", ".join(why) if why else " — 올릴 이유 없음"))
if a.사용량 is not None and a.사용량 < 10:
    print(f"⚠ 남은 사용량 {a.사용량}% — 10% 아래면 광수에게 먼저 알림")
print("---- 보낼 글 끝에 그대로 붙일 줄 ----")
print('- 진행하면서 단계마다 "진행 ○○% (지금 하는 일)"을 한 줄씩 적어 주세요.')
print("- 모르는 게 있으면 시작 전에 물어 주세요.")
print(f"- (부장 기록) 이번 단계 모델: {lvl}")
print("---- 끝난 뒤 기록 양식(조사_제미나이.md 사용량 줄) ----")
print(f"- {datetime.datetime.now():%H:%M} <단계> 끝: 시작 {a.사용량 if a.사용량 is not None else '??'}% → 끝 ??% 남음 (모델 {lvl})")
print("※ 보낸 뒤 send_later로 확인 예약(20~30분) 필수 — 깨어나면 진행 %를 광수에게 짧게 알림.")
print("---- 단계 고리(광수 12/19 09:10 '말만 하지 말고') — 하나라도 빠지면 다음 단계 못 보냄 ----")
for i,x in enumerate([
 "보내기 전: 지시 초안을 ChatGPT에게 '빠진 것·더 나은 방법' 먼저 물어 답 반영",
 "보내기 전: 필요한 그림이 있으면 제미나이에 먼저 시킴(받아서 부장이 검사, 틀리면 통째로 새로)",
 "끝난 뒤: ChatGPT는 구현만(광수 12/19 10:35) — 검사·측정(골목 범위·겹침·막힌 길·속도)은 에이전트, 눈검사는 도안팀 쪽지(PC auto/messages/inbox)",
 "끝난 뒤: 찾은 문제는 ChatGPT에게 원인·고치는 법 먼저 묻고 다음 단계에 묶음",
 "끝난 뒤: 폰 주소·같은 자리 전후 사진·사용량 시작→끝 한 줄로 광수 보고, 팀 현황 표"],1): print(f"  {i}. {x}")
