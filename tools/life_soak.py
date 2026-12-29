#!/usr/bin/env python3
"""이어지기를 켠 채 여러 층을 오래 오가도 사람이 통째로 꺼지지 않나(오류가 나면 '[사람] 껐습니다' 가 뜨고 모두 사라짐): PORT=8977 python3 tools/life_soak.py <몇 분=8> <층,층,…=6F,B1,7F,2F,1F> [GO=60 일행이 층을 옮기는 평균 초, 작을수록 자주]
N=<몇 번 오갈지> SEC=<한 층 보는 초=40>. 다시 온 층은 떠날 때 있던 번호·얼굴·키·옷과 바로 견줌. 기억은 쓰레기를 치운 뒤(gc) 값.
층마다 40초쯤 걸리게 하고 다음 층으로. 꺼지면 오류 글과 어느 층·몇 번째인지 찍고 끝값 1"""
import sys,os,time,json
from playwright.sync_api import sync_playwright
T=float(sys.argv[1] if len(sys.argv)>1 else 8)*60;F=(sys.argv[2] if len(sys.argv)>2 else '6F,B1,7F,2F,1F').split(',');GO=os.environ.get('GO','60');PORT=os.environ.get('PORT','8977');exe=os.environ.get('CHROME_EXE');SEC=float(os.environ.get('SEC','40'));N=int(os.environ.get('N','999'));Q=os.environ.get('Q','&life27=1')
mem=lambda:open('/proc/meminfo').read().split('MemAvailable:')[1].split()[0][:-3]+'MB'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--mute-audio','--enable-precise-memory-info','--js-flags=--expose-gc'])
  p=b.new_page(viewport={'width':300,'height':300});p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append('화면 오류 '+str(e)[:600]));p.on('console',lambda m:er.append(m.text[:1500]) if '[사람]' in m.text or '[이어지기]' in m.text else None)
  p.add_init_script(f'globalThis.LIFE_GO={GO};{{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}}')
  p.goto(f'http://127.0.0.1:{PORT}/a26/index.html?people=1{Q}',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');t0=time.time();n=0;bad=0
  seen={}
  while time.time()-t0<T and not bad and n<N:
    k=F[n%len(F)] if n<len(F) else F[(n*3+n//len(F))%len(F)];n+=1
    p.evaluate('async k=>{await enterFloor(k);for(let i=0;i<600&&!People6.off&&!(People6.live?.on&&People6.live.key===k);i++)await new Promise(r=>setTimeout(r,100))}',k)
    p.evaluate('async s=>{for(let i=0;i<s*20&&!People6.off;i++){Day33.advance(.05);Life20.advance(.05);if(i%60===59)await new Promise(r=>setTimeout(r,0))}}',SEC*(.5+(n*7%10)/10))
    who=p.evaluate('()=>{const o={};for(const a of People6.live?.sim?.roster||[])if(a.role==="guest"&&a.person34!=null)o[a.person34]=[a.face6,a.body6?+a.stature.toFixed(4):null,JSON.stringify(a.look34??null),a.body6?+(a.stride6??a.stride).toFixed(4):null];return o}')
    old=seen.get(k);both=[i for i in who if i in (old or {})];back=f"다시 옴: 같은 번호 {len(both)}/{len(old)} · 얼굴·키·옷·보폭 바뀜(키·보폭은 한 번이라도 그려진 사람) {'·'.join(str(sum(None not in (old[i][j],who[i][j]) and old[i][j]!=who[i][j] for i in both)) for j in range(4))}" if old else '처음 봄'
    for j,nm in enumerate(('얼굴','키','옷','보폭')):
      d=[(i,old[i][j],who[i][j]) for i in both if None not in (old[i][j],who[i][j]) and old[i][j]!=who[i][j]] if old else []
      if nm=='옷':d=[(i,[(k,a.get(k),b.get(k)) for k in a if a.get(k)!=b.get(k)]) for i,a,b in ((i,json.loads(a) or {},json.loads(b) or {}) for i,a,b in d)]
      if d and os.environ.get('V'):print('   ',nm,len(d),str(d[:6])[:700],flush=True)
    p.evaluate('async()=>{for(let i=0;i<3;i++){globalThis.gc?.();await new Promise(r=>setTimeout(r,60))}}')
    s=p.evaluate('()=>({off:People6.off,mb:Math.round(performance.memory.usedJSHeapSize/1048576),ids:Identity36.current?.records.size,m:Math.round(Day33.minute),s:Life27.stats,pool:Life27.pool.length,crews:Life27.crews.length})');[s['s'].pop(k,None) for k in ('last','ms','saved','last27')];bad=s['off']
    # 일정표로 센 전 층 손님 수(안 보는 층이 비거나 넘치지 않나)와 층 목록의 차례
    s['s']['층표']=p.evaluate('()=>{const P=Life27.sheet,m=Day33.minute,o={};if(P)for(const f of P.floors){const R=P.rows(f.k);let x=0;for(let i=1;i<R.length;i++)if(!(R[i-1].r.a<=R[i].r.a))x++;o[f.k]=P.on(f.k,m).reduce((n,q)=>n+(q.u.gone?0:q.u.n),0)+(x?"/차례어긋남"+x:"")}return JSON.stringify(o)}')
    print(n,k,back,f"{int(s['m']//60)}:{int(s['m']%60):02d}",'꺼짐' if bad else '',json.dumps(s['s'],ensure_ascii=False),s['pool'],s['crews'],'기억',s['mb'],'MB 번호',s['ids'],'남은',mem(),*er,flush=True);er.clear();seen[k]=who
    if s['m']>1150:p.evaluate('()=>Day33.seek(700)')
  print('✗ 사람이 꺼짐' if bad else '○ 안 꺼짐',n,'번 오감');b.close();sys.exit(1 if bad else 0)
