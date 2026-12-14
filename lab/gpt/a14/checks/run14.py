"""Run the CPU-side regressions against the viewer source. Requires Node and Python."""
import subprocess,sys,json,hashlib
from pathlib import Path
D=Path(__file__).resolve().parents[1]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
checks=['wc13.py','upper13.cjs','decor13.cjs','yard13.cjs','nav13.cjs','retail14.cjs','upper14.cjs','garden14.cjs','showcase14.cjs','vehicles14.cjs','lifts14.cjs','overlap14.cjs']
if (D/'checks/west14.cjs').exists():checks.append('west14.cjs')
report={}
for p in checks:
 r=subprocess.run(([sys.executable,'-B'] if p.endswith('py') else ['node'])+['checks/'+p],cwd=D,capture_output=True)
 print(p,'OK' if not r.returncode else 'FAILED',flush=True)
 if r.returncode:
  print(r.stdout.decode('utf-8','replace')[-850:],r.stderr.decode('utf-8','replace')[-850:])
 else:report[p]=sha(D/'checks'/p)
if len(checks)!=len(report):raise SystemExit('Regression failed')
(D/'checks/cpu14.json').write_text(json.dumps({'index':sha(D/'index.html'),'tests':report},indent=1))
