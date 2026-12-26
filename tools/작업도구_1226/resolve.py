import re
p='/tmp/wt_R/lab/gpt/a26/index.html';s=open(p,encoding='utf8').read()
def f(m):
    a,b=m.group(1),m.group(2)
    bad=[l for l in (a+b).splitlines() if l.strip() and not re.match(r"\s*(for\(const k of \[|PACK26)",l)]
    if bad: print('사람이 볼 것:',bad[:3])
    L=a.splitlines(); L+= [l for l in b.splitlines() if l not in L]
    return '\n'.join(L)+'\n'
s=re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",f,s,flags=re.S);assert '<<<<<<<' not in s
open(p,'w',encoding='utf8').write(s)
