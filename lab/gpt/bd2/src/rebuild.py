"""Regenerate BD2-A. Use only the packaged JSON, not any cached intermediate files."""
import subprocess,sys
from pathlib import Path
here=Path(__file__).resolve().parent
for n in ('prep','layout','buildings','export','verify','atlas','build'):
 subprocess.run([sys.executable,'-B',str(here/(n+'.py'))],cwd=here,check=True)
for n in ['lots.cache','form.cache','build.cache']:
 (here/n).unlink(missing_ok=True)
