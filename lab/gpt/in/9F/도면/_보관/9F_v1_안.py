# 9F v1 도면 만들기 — 내용은 두 층이 같이 쓰는 lab/gpt/in/9F/도면/9F8F_v1_공통_안.py 한 벌
import importlib.util
s = importlib.util.spec_from_file_location('plan98', '/home/claude/factory-sim/lab/gpt/in/9F/도면/9F8F_v1_공통_안.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
m.make('9F')
