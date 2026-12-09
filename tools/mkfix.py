import subprocess
subprocess.run(['python3','/home/claude/factory/mktest.py'],check=True)
s=open('/home/claude/factory/test.html').read()
ok=subprocess.run(['node','--check','/home/claude/factory/response.js'],capture_output=True).returncode==0
if not ok: s=s.replace('<script src="response.js"></script>','')
open('/home/claude/factory/test_fix.html','w').write(s);print('response.js',ok)
s=open('/home/claude/factory/test_fix.html').read()
open('/home/claude/factory/test_fix.html','w').write(s)
