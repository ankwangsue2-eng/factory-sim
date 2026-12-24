#!/usr/bin/env python3
"""층 보기마다 반만 잘린 벽·문, 몸통 없는 승강기, 바닥 밖으로 나간 철계단을 찾음 (광수 12/25)
  python3 tools/cut_check.py [판=a26] [층 ...]        그림 없이 브라우저로 돌려 층마다 목록, 있으면 끝값 1
  python3 tools/cut_check.py --jobs 파일.json [층 ...]  공용 촬영 줄(shotq.py)에 넣을 일감만 만듦
  python3 tools/cut_check.py --log 기록파일             촬영 줄이 남긴 기록에서 목록만 뽑음"""
import sys,json,re,functools,http.server,threading
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
JS=(ROOT/'tools/cut_check.js').read_text('utf8')
ALL=[f'{k}F' for k in range(1,18)]
def show(r):
    print(f"[{r['level']}] 바닥 {r['base']} 자름 {r['cut']} · 문 {r['doors']} 승강기 {r['lifts']} 철계단 {r['flights']} 조각 {r['items']} → {len(r['out'])}건")
    for o in r['out']:print('   X',*o)
    return len(r['out'])
def main():
    a=sys.argv[1:]
    if a and a[0]=='--jobs':
        lv=a[2:] or ALL
        jobs=[{'name':'cut0','js':'()=>{'+JS+';return 1}','wait':100,'noshot':True}]+[{'name':'cut_'+k,'floor':k,'js':f"()=>cutCheck26('{k}')",'wait':100,'noshot':True} for k in lv]
        Path(a[1]).write_text(json.dumps(jobs,ensure_ascii=False),'utf8');return 0
    if a and a[0]=='--log':
        n=0
        for l in Path(a[1]).read_text('utf8').splitlines():
            m=re.match(r'cut_\w+ js→ (\{.*\})$',l)
            if m:n+=show(json.loads(m[1]))
        return int(n>0)
    ver=a.pop(0) if a and re.match(r'a\d+$',a[0]) else 'a26'
    from playwright.sync_api import sync_playwright
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT/'lab/gpt')));threading.Thread(target=srv.serve_forever,daemon=True).start()
    n=0
    with sync_playwright() as w:
        b=w.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(300000)
        p.goto(f'http://127.0.0.1:{srv.server_port}/{ver}/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
        p.evaluate('()=>{'+JS+'}')
        for k in a or ALL:
            p.evaluate('async k=>{await enterFloor(k)}',k);n+=show(p.evaluate('k=>cutCheck26(k)',k))
        b.close()
    print('모두',n,'건');return int(n>0)
if __name__=='__main__':sys.exit(main())
