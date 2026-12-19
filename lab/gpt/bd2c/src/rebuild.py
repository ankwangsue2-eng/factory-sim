"""Rebuild BD2-C from the approved plan, then validate the same JS used for presentation."""
import subprocess,sys
from pathlib import Path
here=Path(__file__).resolve().parent
for args in [['district'],['verify'],['atlas'],['node','audit.cjs'],['edgecheck'],['build']]:
 command=args if len(args)>1 else [sys.executable,'-B',args[0]+'.py']
 subprocess.run(command,cwd=here,check=True)

