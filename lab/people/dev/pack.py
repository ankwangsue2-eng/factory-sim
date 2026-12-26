from pathlib import Path as P
import zipfile,sys,hashlib
root=P.cwd()
out=P('/mnt/data')/sys.argv[1]
out.parent.mkdir(exist_ok=True)
files=[p for p in sorted(P('.').rglob('*')) if p.is_file() and '.work' not in p.parts and '__pycache__' not in p.parts and p.name not in ('SHA256SUMS','qa.html')]
P('SHA256SUMS').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+str(p)+'\n' for p in files))
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=5)as z:
 for p in files+[P('SHA256SUMS')]:z.write(p,'lab/gpt/people6/'+str(p))
with zipfile.ZipFile(out)as z:assert not z.testzip()
print(out,len(files)+1,out.stat().st_size)
