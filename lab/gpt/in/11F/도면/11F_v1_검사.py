# 11층 v1 검사 — 두 층 공통 검사(lab/gpt/in/11F/도면/미술관_v1_공통_검사.py). 결과 11F_v1_검사결과.json
import sys; sys.path.insert(0, '/home/claude/factory-sim/lab/gpt/in/11F/도면'); sys.dont_write_bytecode = True
from 미술관_v1_공통_검사 import check
sys.exit(1 if check(11) else 0)
