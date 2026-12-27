#!/usr/bin/env python3
"""매장 진열 사진: python3 tools/vmd_look.py <나올 폴더> 4F [2F …]  — 층마다 위에서 1장·양쪽 1장씩, 매장 안 (서버 FLOAT_URL)"""
import json,os,sys
H={'1F':0,'2F':6,'3F':12,'4F':17,'5F':21.5,'6F':26,'8F':34.7,'9F':38.9,'10F':43.1,'B1':0}
W=[('위_전체',300,-15,0,1.5,150),('위_왼',281,12,0,1.5,78),('위_오',319,12,0,1.5,78),('7시',270,2,-.9,.5,20),('5시',330,2,.9,.5,20),('9시',268,-21,-1.2,.6,18),('3시',332,-21,1.2,.6,18),('9시위',267,-36,-1.2,.6,14),('3시위',333,-36,1.2,.6,14),('12시',300,-54,0,.6,26),('6시',298,24,3.14,.6,22),('6시왼',282,18,2.6,.6,20),('6시오',318,18,-2.6,.6,20)]
if '--넉장' in sys.argv:sys.argv.remove('--넉장');W=[w for w in W if w[0] in('위_전체','7시','5시','9시','12시','6시')]
o=sys.argv[1];L=[[F,[x,H[F]+1,z,r,p,w],F+'_'+n] for F in sys.argv[2:] for n,x,z,r,p,w in W]
os.execvp(sys.executable,[sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'float_look.py'),o,json.dumps(L,ensure_ascii=False)])
