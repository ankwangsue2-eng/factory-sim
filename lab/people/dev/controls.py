"""Prepare a standalone phone control entirely within the new edition."""
from pathlib import Path as P
import hashlib,json
h=P('qa/reference/5.html').read_text()
j=h.index('function installBench(')
k=h.index('function runDemo(',j)
bench=P('src/bench.js').read_text().replace('People 06','People 05').replace('사람 6차','사람 5차')
g=h[:j]+bench+'\n'+h[k:]
i=g.index('<div id="tester"')
j=g.index('<script>',i)
panel=P('src/panel.html').read_text()
g=g[:i]+panel[panel.index('<div id="tester"'):].replace('PEOPLE　/　06','PEOPLE　/　05').replace('내 폰에서 사람 그리기','5차 대조 측정')+'\n'+g[j:]
if 'data-measure="1"' not in g[:4300]:
 g=g.replace('<body>','<body data-measure="1">',1)
P('측정_5차대조.html').write_text(g)
assert 'data-measure="1"' in g[:4300] and '영업 중 · 이동과 주문 처리' in g
print(len(g))
