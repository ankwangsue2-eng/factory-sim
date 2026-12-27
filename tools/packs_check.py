#!/usr/bin/env python3
"""올리기 전 '묶음 번호' 검사: packs_check.py [<전 index.html 또는 커밋>] [<새 index.html>]
 ① 번호표(packs/versions.js)가 지금 파일과 맞나 ② 부르는 파일이 모두 있고 표에 있나(?people=1·?cars=1·?carmove=0 켬 상태까지) ③ 전 판보다 빠진 묶음·바뀐 순서.
 틀리면 끝값 1. 고치는 법은 node tools/packs_stamp.cjs (합칠 때 딸려 온 옛 번호 줄은 --정리)"""
import os,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__));bad=0
for c in (['node',D+'/packs_stamp.cjs','--검사'],['node',D+'/packs_addr.cjs']+[a for a in sys.argv[1:] if a],['node',D+'/same35_check.cjs']):
    p=subprocess.run(c,capture_output=True,text=True);print((p.stdout+p.stderr[-600:]).strip());bad|=p.returncode!=0
print('묶음 번호 '+('불합격' if bad else '합격'));sys.exit(bad)
