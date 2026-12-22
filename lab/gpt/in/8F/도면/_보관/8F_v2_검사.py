# 8F v2 검사 — 내용은 lab/gpt/in/9F/도면/_보관/9F8F_v2_공통_검사.py 한 벌. 지금 게임 재기: python3 8F_v2_검사.py 지금
import importlib.util, sys, json
s = importlib.util.spec_from_file_location('chk98', '/home/claude/factory-sim/lab/gpt/in/9F/도면/_보관/9F8F_v2_공통_검사.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
print(json.dumps(m.now('8F'), ensure_ascii=False)) if '지금' in sys.argv else m.check('8F')
