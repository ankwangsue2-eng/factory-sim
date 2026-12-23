#!/usr/bin/env python3
"""AN'S a26 • exact-context installer. Standard library only."""
from pathlib import Path
from hashlib import sha256
import os,sys,re,stat,tempfile
here=Path(__file__).resolve().parent
check='--check' in sys.argv
start=Path(next((v for v in sys.argv[1:] if not v.startswith('--')),'.')).resolve()
roots=[start,start/'a26',start/'lab/gpt/a26']
root=next((p for p in roots if (p/'index.html').is_file() and (p/'packs/floor-1F.js').is_file()),None)
if not root: sys.exit('대상 a26 폴더를 인수로 적어 주세요.')
def read(data):return data.decode('utf8').replace('\r\n','\n')
def stops(base,body):
 i=base.find(body)
 if i<0:return -1
 return i if base.find(body,i+1)<0 else -2
def parse():
 file=None; h=None; edits={}
 for v in read((here/'detail26.patch').read_bytes()).split('\n'):
  if v.startswith('--- a/'):
   file=v[6:];edits[file]=[];h=None
  elif v.startswith('@@ '):
   h=[int(re.search(r'-(\d+)',v)[1]),[],[]];edits[file].append(h)
  elif h and v:
   if v[0] in ' -':h[1].append(v[1:]+'\n')
   if v[0] in ' +':h[2].append(v[1:]+'\n')
 return edits
def target(file):
 p=(root/file).resolve()
 if root.resolve() not in p.parents:sys.exit('허용 경로를 벗어남')
 return p
todo={};fail=[]
for file,hunks in parse().items():
 path=target(file)
 if not path.is_file():
  if file.startswith(('src/','cinema/')):print('실행본에 없는 소스 생략',file);continue
  fail.append('없는 파일 '+file);continue
 raw=path.read_bytes();text=read(raw)
 work=text
 for ln,a,b in hunks:
  old=''.join(a);new=''.join(b)
  if not old or not new:raise RuntimeError(file)
  # Match whole lines only. No fuzzy replacement or write on conflict.
  blob='\n'+work
  k=stops(blob,'\n'+old);l=stops(blob,'\n'+new)
  if l>=0 and (k<0 or old in new):continue
  if k>=0:
   work=work[:k]+new+work[k+len(old):]
   continue
  if file=='packs/wide28.js' and "trim(o,level===13?.034:.015)" in old:
   previous=old.replace('trim(o,level===13?.034:.015)','trim(o,Detail26.active(level)?0:level===13?.034:.015)')
   offset=stops(blob,'\n'+previous)
   if offset>=0:
    work=work[:offset]+new+work[offset+len(previous):];continue
  if file=='index.html' and '26.2' in new:
   previous=new.replace('([1-9]|1[0-7])F|market','(1|4|10|14)F').replace('detail26.2','detail26.1').replace('dt26.2','dt26.1')
   offset=stops(blob,'\n'+previous)
   if offset>=0:
    work=work[:offset]+new+work[offset+len(previous):];continue
  fail.append(f'{file} 원본 {ln}줄 주변 변경 또는 중복')
 if work!=text:
  if b'\r\n' in raw:
   if raw.count(b'\n')!=raw.count(b'\r\n'):fail.append('줄바꿈 혼재 '+file)
   work=work.replace('\n','\r\n')
  todo[path]=(raw,work.encode('utf8'))
new=(here/'a26/packs/detail26.js').read_bytes()
if sha256(new).hexdigest()!='d8697a0deab3815c1d965bef191842259c28218b23e332403cb0a583ec32e7b3':fail.append('공통 부품 확인값 불일치')
fn=target('packs/detail26.js')
old=fn.read_bytes() if fn.exists() else None
if old!=new:
 if old is not None and sha256(old).hexdigest()!='29c779c2bb248463a8cf23eeb5456b7fb9145e42fe12c34e3347f3a8f86fb112':fail.append('기존 공통 부품이 알려진 판과 다릅니다.')
 todo[fn]=(old,new)
if fail:sys.exit('적용 중단. 기록한 파일 없음\n'+'\n'.join(fail))
for f in todo:print(('검사 ' if check else '적용 ')+str(f.relative_to(root)))
if not check:
 files={}
 try:
  for f,(a,b) in todo.items():
   with tempfile.NamedTemporaryFile(dir=f.parent,delete=False) as t:
    files[f]=Path(t.name);t.write(b)
   files[f].chmod(stat.S_IMODE(f.stat().st_mode) if a is not None else 0o644)
  for f,(a,b) in todo.items():
   if (f.read_bytes() if f.exists() else None)!=a:sys.exit('검사 중 원본 변경. 다시 확인해 주세요.')
  for f,t in files.items():os.replace(t,f)
 finally:
  for t in files.values():t.unlink(missing_ok=True)
print(('검사 완료 ' if check else '적용 완료 ')+str(len(todo))+'개')
