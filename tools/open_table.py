"""여는 시간 표: python3 tools/open_table.py <잰 기록…>  — 같은 층을 기록마다 한 칸(초)"""
import json,sys
R=[json.load(open(f)) for f in sys.argv[1:]]
for k in R[0]:print(k,' '.join(f"{r[k]['done']/1000:6.1f}" if k in r else '     -' for r in R),'  셰이더 새로',[(r[k]['OT']['n'].get('linkProgram',0)) for r in R if k in r],'가장 긴 멈춤',[max([x[1] for x in r[k]['OT'].get('long') or []] or [0]) for r in R if k in r])
