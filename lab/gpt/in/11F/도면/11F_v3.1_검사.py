# 11층 v3.1 검사 — 두 층 공통 검사(lab/gpt/in/11F/도면/미술관_v31_공통_검사.py). 결과 11F_v3.1_검사결과.json
#   뒤에 "옛판"을 붙이면 보관한 v3에 새 자를 대 봄(파일은 안 씀)
import sys; sys.path.insert(0, '/home/claude/factory-sim/lab/gpt/in/11F/도면'); sys.dont_write_bytecode = True
from 미술관_v31_공통_검사 import check
sys.exit(1 if check(11, 옛판='옛판' in sys.argv) else 0)
