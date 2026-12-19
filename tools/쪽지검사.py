#!/usr/bin/env python3
# 도안팀 쪽지(PC auto/messages/inbox) 보내기 전 검사 — 광수 12/19 11:50 (쪽지 3개가 "할 일:" 빠져 반려됐는데 확인 안 함)
# 쓰는 법: python3 tools/쪽지검사.py <쪽지.md>  → 통과해야 device_commit_files로 보냄.
# 보낸 뒤 1분 안에 PC auto\messages\rejected 에 같은 이름이 없는지 꼭 확인(반려면 사유 읽고 고쳐 다시).
import sys,re
need=["할 일:","쪽지유형:","종류:","프로젝트:","완료 기준:"]
t=open(sys.argv[1],encoding='utf-8').read()
head=t.split('\n')[:8]
bad=[k for k in need if not any(l.startswith(k) for l in head)]
if not head or not head[0].startswith("할 일:"): bad.insert(0,"첫 줄이 '할 일:'이 아님")
if bad: print("반려될 쪽지 — 빠진 것:", ", ".join(dict.fromkeys(bad))); sys.exit(1)
print("통과 — 보낸 뒤 1분 안에 rejected 폴더 확인할 것")
