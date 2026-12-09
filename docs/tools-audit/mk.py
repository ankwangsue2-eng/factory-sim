import subprocess
subprocess.run(['python3','/home/claude/factory/mktest.py'],check=True)
s=open('/home/claude/factory/test.html').read()
open('/home/claude/factory/test_va.html','w').write(s);print('ok')
