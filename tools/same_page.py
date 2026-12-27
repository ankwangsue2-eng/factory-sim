"""서버가 이 폴더의 판을 주는지 확인(다른 직원 폴더의 서버에 붙어 옛 판을 재던 일 막기, 12/27): from same_page import check; check(port)"""
import os,sys,urllib.request
A=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'lab/gpt/a26')
def check(port):
  for f in ('index.html','packs/versions.js','packs/moments17.js','packs/people6.js'):
    try:got=urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f'http://127.0.0.1:{port}/a26/{f}',timeout=20).read()
    except Exception as e:sys.exit(f'서버 {port} 안 열림: {e}')
    if got!=open(os.path.join(A,f),'rb').read():sys.exit(f'멈춤: {port}번 서버의 {f} 이 이 폴더({A})와 다름. 자기 폴더에서 연 서버의 번호를 PORT 로 줄 것')
def ver():
  """찍은 판의 커밋 번호. 안 올린 고침이 있으면 +"""
  import subprocess
  g=lambda *a:subprocess.run(['git','-C',A,*a],capture_output=True,text=True).stdout.strip()
  return g('rev-parse','--short=9','HEAD')+('+' if g('status','--porcelain','--','.') else '')
