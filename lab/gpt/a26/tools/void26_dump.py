"""12층 통 공간 아래로 보이는 11층 속 뽑기: python3 tools/void26_dump.py <나올 폴더>   (inside26.js 로 두 구멍 둘레 1.2 m 만, 진짜 화면색)"""
import sys,os
os.environ['INSIDE_TMP']=os.path.abspath(sys.argv[1]);os.environ.setdefault('CHROME',os.environ.get('CHROME_EXE') or '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
os.environ['INSIDE_QUERY']='?media43=0&up43=0' # 샘의 방 바닥(새 천장)·물고기도 12층 장면이 그림. 미디어아트관 영상은 12층 장면이 진짜로 그리므로 끄고 뽑음(층을 합치면 이름이 없어져 바닥 영상까지 구워졌음, 12/29)
import inside26_dump as D
VOID=[[8,49,17,60.5],[65.4,51.4,69.6,58.1]]
if __name__=='__main__':
    k='11F';(D.OUT/k).mkdir(parents=True,exist_ok=True);box=[v for a in VOID for v in (a[0]-1.2,a[1]-1.2,a[2]+1.2,a[3]+1.2)]
    D.run(D.A/'tools/inside26.js',[('void_11F',[k,[],0,box,6,47,72,62,30,[55],True,None,k])]);print(sorted(p.name for p in (D.OUT/k).glob('*'))[:12],sum(p.stat().st_size for p in (D.OUT/k).glob('*'))//1024,'KB')
