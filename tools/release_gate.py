"""새 주소를 올리기 전 문지기: python3 tools/release_gate.py   (불합격이면 끝값 1)
 ① docs/지적_장부.md 에 '닫힘' 아닌 줄이 있나  ② 이 판(HEAD)으로 전 층 시험(ci/ 가지)을 돌려 합격했나  ③ 최근 3일 kw/ 가지에 안 합쳐진 고침이 남았나(잊은 고침)"""
import subprocess,json,re,sys
sh=lambda *a:subprocess.run(a,capture_output=True,text=True).stdout.strip()
bad=0
R=[l for l in open('docs/지적_장부.md',encoding='utf8') if re.match(r'\| \d+ ',l)]
O=[l for l in R if not l.split('|')[6].strip().startswith('닫힘')]
print(f'① 지적 장부: {len(R)}건 중 안 닫힌 것 {len(O)}');[print('   ',l.split('|')[1].strip(),l.split('|')[2].strip(),'—',l.split('|')[6].strip()) for l in O];bad|=bool(O)
T=sh('git','rev-parse','HEAD:lab/gpt/a26');ok=None
for r in json.loads(sh('gh','run','list','-L','300','--json','headBranch,headSha,conclusion,status') or '[]'):
  if r['headBranch'].startswith('ci/') and sh('git','rev-parse',r['headSha']+':lab/gpt/a26')==T:ok=r['conclusion'] or r['status'];break
print('② 이 판의 전 층 시험:',ok or '안 돌림');bad|=ok!='success'
L=[]
for l in sh('git','for-each-ref','--format=%(refname:short) %(committerdate:unix)','refs/heads/kw').splitlines():
  b,t=l.rsplit(' ',1)
  import time
  if time.time()-int(t)>3*86400 or b=='kw/gpt41':continue
  n=sum(x.startswith('+') for x in sh('git','cherry','HEAD',b).splitlines())
  if n:L.append(f'{b} {n}')
print('③ 안 합쳐진 고침이 남은 가지(하나씩 버릴지 합칠지 정하기):',', '.join(L) or '없음')
print('합격' if not bad else '불합격 — 올리지 않음');sys.exit(bad)
