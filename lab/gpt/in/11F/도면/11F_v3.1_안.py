# 11층 v3.1 정식 도면 — 하늘 미술관. 내용 = lab/gpt/in/11F/도면/미술관_v31_공통_안.py 의 build(11)
#   흐름: 11F_v3.1_안.py → 안.json·재질표.md → 11F_v3.1_검사.py → 11F_v3.1_그림.py(글씨 검사 같이) → 검사.py 한 번 더
import sys; sys.path.insert(0, '/home/claude/factory-sim/lab/gpt/in/11F/도면'); sys.dont_write_bytecode = True
from 미술관_v31_공통_안 import build
build(11)
