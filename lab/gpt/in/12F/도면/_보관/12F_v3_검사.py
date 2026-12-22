# 12층 v3 검사 — 두 층 공통 검사(lab/gpt/in/11F/도면/미술관_v3_공통_검사.py). 결과 12F_v3_검사결과.json
#   뒤에 "옛판"을 붙이면 보관한 v2에 새 자를 대 봄(파일은 안 씀)
import sys; sys.path.insert(0, '/home/claude/factory-sim/lab/gpt/in/11F/도면/_보관'); sys.dont_write_bytecode = True
from 미술관_v3_공통_검사 import check
sys.exit(1 if check(12, 옛판='옛판' in sys.argv) else 0)
