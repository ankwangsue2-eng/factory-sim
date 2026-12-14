#!/usr/bin/env python3
"""광수가 보는 판 = ChatGPT 판 최신 주소 출력 (docs/지금_쓰는_판.md, 광수 12/14). 본판 주소는 주지 않는다."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = os.path.join(ROOT, 'lab', 'gpt')
ns = sorted((int(m.group(1)), n) for n in os.listdir(d) if (m := re.fullmatch(r'a(\d+)', n)) and os.path.exists(os.path.join(d, n, 'index.html')))
n = ns[-1][1]
print(f'https://ankwangsue2-eng.github.io/factory-sim/lab/gpt/{n}/')
