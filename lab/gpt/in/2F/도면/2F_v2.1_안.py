# 2F v2.1 도면 만들기 — 내용은 두 층이 같이 쓰는 lab/gpt/in/3F/도면/3F2F_v21_공통_안.py 한 벌
import importlib.util
s = importlib.util.spec_from_file_location('plan32', '/home/claude/factory-sim/lab/gpt/in/3F/도면/3F2F_v21_공통_안.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
m.make('2F')
