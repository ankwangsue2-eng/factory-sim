# p80/index.html 만들기: a15/index.html 앞쪽 화면 틀(head·버튼, 약 12 KB)만 복사하고
# 나머지(스크립트 30개, 93 MB)는 실행할 때 ../a15/index.html 을 흘려 받아(스트리밍) 차례로 실행한다.
# a15 폴더는 고치지 않는다. 실행: python3 lab/gpt/p80/build_index.py
import os, re
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, '..', 'a15', 'index.html'), encoding='utf-8').read()
cut = src.index('<script id="data-jyp">')
head = src[:cut]
head = head.replace('<title>AN’S 백화점 · 건축 모형 14</title>', '<title>AN’S 백화점 · 80% 시범 (p80)</title>')
loader = open(os.path.join(here, 'loader.js'), encoding='utf-8').read()
out = (head
       + '<script src="prodkit.js"></script>\n<script src="tables.js"></script>\n<script src="apply.js"></script>\n'
       + '<script>\n' + loader + '\n</script>\n</body></html>\n')
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out), 'bytes')
