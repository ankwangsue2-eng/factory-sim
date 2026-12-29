"""시험 주소에 새 판 얹기(파일을 풀지 않고 git 안에서만): python3 tools/release_lay.py a27 [--push]
 main 의 lab/gpt/<이름> 자리만 이 HEAD 의 lab/gpt/a26 으로 바꾼 커밋 하나를 만든다. 다른 파일이 하나라도 바뀌면 멈춘다. --push 는 release_gate 합격일 때만."""
import subprocess,sys,time
def sh(*a,env=None):
  r=subprocess.run(a,capture_output=True,text=True,env=env);assert r.returncode==0,(a,r.stderr[-400:]);return r.stdout.strip()
to=sys.argv[1];assert to.startswith('a') and to!='a26','폰 판 a26 은 이 도구로 못 바꿈'
sh('git','fetch','-q','origin','main');base=sh('git','rev-parse','FETCH_HEAD');head=sh('git','rev-parse','--short=9','HEAD')
def put(t,path,new): # 나무 t 의 path 자리만 new 로 바꾼 나무
  a,_,rest=path.partition('/');rows=[r for r in sh('git','ls-tree','-z',t).split('\0') if r];old=[r for r in rows if r.split('\t',1)[1]==a]
  sub=put(old[0].split()[2],rest,new) if rest else new
  rows=[r for r in rows if r not in old]+[f'040000 tree {sub}\t{a}']
  r=subprocess.run(['git','mktree','-z'],input='\0'.join(rows)+'\0',capture_output=True,text=True);assert r.returncode==0,r.stderr;return r.stdout.strip()
tree=put(sh('git','rev-parse',base+'^{tree}'),'lab/gpt/'+to,sh('git','rev-parse','HEAD:lab/gpt/a26'))
c=sh('git','commit-tree',tree,'-p',base,'-m',f'[백화점] 시험 주소 lab/gpt/{to} — 새 판({head}), 폰 판 a26 은 그대로')
bad=[f for f in sh('git','diff','--name-only',base,c).splitlines() if not f.strip('"').startswith(f'lab/gpt/{to}/')];assert not bad,bad[:5]
assert sh('git','rev-parse',c+':lab/gpt/a26')==sh('git','rev-parse',base+':lab/gpt/a26') and sh('git','rev-parse',f'{c}:lab/gpt/{to}')==sh('git','rev-parse','HEAD:lab/gpt/a26')
print('커밋',c[:9],'·',sh('git','diff','--shortstat',base,c))
if '--push' in sys.argv:
  h=int(time.strftime('%H',time.gmtime(time.time()+9*3600)));assert 6<=h<23,'23:00~06:00 은 올리지 않음'
  g=subprocess.run([sys.executable,'tools/release_gate.py']);assert g.returncode==0,'문지기 불합격'
  r=subprocess.run(['git','push','origin',f'{c}:refs/heads/main']);sys.exit(r.returncode)
