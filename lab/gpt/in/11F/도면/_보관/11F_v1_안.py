# 11층 v1 정식 도면 — 하늘 미술관. 내용은 두 층 공통 파일 lab/gpt/in/11F/도면/미술관_v1_공통_안.py 의 build(11)
#   흐름: 11F_v1_안.py → 안.json·재질표.md → 11F_v1_검사.py → 검사결과.json → 11F_v1_그림.py(글씨 겹침 검사 같이) → 검사.py 한 번 더
import sys; sys.path.insert(0, '/home/claude/factory-sim/lab/gpt/in/11F/도면'); sys.dont_write_bytecode = True
from 미술관_v1_공통_안 import build
build(11); build(11, 유리안=True)
