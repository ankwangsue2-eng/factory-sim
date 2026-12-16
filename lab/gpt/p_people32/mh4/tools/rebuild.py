"""Rebuild only the three authorized identities. Never modify an installed viewer."""
import os,sys,subprocess,hashlib,json
from pathlib import Path
at=Path(__file__).resolve().parent
os.environ['OPENBLAS_NUM_THREADS']='1'
for p in ('jacket/make.py','pants/make.py','hands/make.py','hands/light.py','hair.py','face.py','assemble.py','hands/pose_check.py'):
 print(p,flush=True)
 subprocess.run([sys.executable,'-B',str(at/p)],cwd=at,check=True)
for i in ('01','02','05'):
 p=at/'out'/(i+'.glb')
 print(i,hashlib.sha256(p.read_bytes()).hexdigest())
