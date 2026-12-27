#!/usr/bin/env python3
"""가운데 마당·카페 사람(cinema6·garden6, 다른 층 사람 포함)이 그 층 보기에서 자료 높이에 그려지나 — 숫자 검사.
  python3 tools/yard_people_height.py <층…>            (기본 4F 5F 6F 7F 8F)   끝값 = 5 cm 넘게 어긋난 사람 수
 재는 법: 화면이 실제로 쓰는 뼈 자리표(batch.matrices, 그리기 바로 뒤)에서 그 사람의 가장 낮은 뼈 높이 − 자료 높이(o.h).
  같은 층 사람·다른 층 사람 모두 같은 값(발목 높이쯤)이어야 함. 그 층 매장 손님(서 있는 사람)의 값을 기준으로 삼고, 기준에서 5 cm 넘게 벗어나면 어긋남.
 넓게·중간(사람 키 60점 아래 = 지난 자세 옮겨 쓰기)·가까이 세 번 잼. 12/27 장부 20: 위층 보기에서 4층 정원사가 그 층 바닥만큼 더 떠 그려진 것을 전 검사가 못 잡음(자료 자리만 쟀음)."""
import sys,os,json
from playwright.sync_api import sync_playwright
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
HOOK='''()=>{const b=Life20.center6.view.batch;if(b.__h)return;b.__h=1;const orig=b.update
 b.update=function(a,n,t,m){const r=orig.call(this,a,n,t,m),M=b.matrices,o={};
  for(let i=0;i<a.length;i++){const q=a[i];let y=1e9;for(let k=i*288+7,e=i*288+288;k<e;k+=12)y=Math.min(y,M[k]);o[q.id]=[+y.toFixed(3),+(q.lift6||0).toFixed(3),Math.round(q.screenHeight||0),q.sit4>.1?1:0,q.walk>.03?1:0]}
  window.__rows=o;return r};return 1}'''
READ='''k=>{const c=Life20.center6,g=PEOPLE_FLOOR[k]?.ground,R=window.__rows||{},yard=[],shop=[]
 for(const o of c.poses){const r=R[o.id+80000];if(r)yard.push([o.id,o.level,o.k,+o.h.toFixed(3),r[0],r[1],r[2],+(260+o.x).toFixed(1),+(18-o.y).toFixed(1)])}
 for(const id in R)if(+id<80000&&!R[id][3]&&!R[id][1])shop.push(R[id][0])
 return {ground:g,all:c.poses.length,yard,shop}}'''
floors=sys.argv[1:] or ['4F','5F','6F','7F','8F'];bad=0;seen=0
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in floors:
    p=b.new_page(viewport={'width':600,'height':600},user_agent=UA);p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200],flush=True))
    try:
      p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>{await window.ready;return 1}')
      p.evaluate('k=>{enterFloor(k)}',f);p.wait_for_timeout(5000);p.evaluate(HOOK)
      for tag,size in [('넓게',70),('중간',26),('가까이',12)]:
        # 마당 한가운데(40,45)를 위에서
        p.evaluate('([g,s])=>{finishInertia();armed=false;view=-2;setPose([300,g,-27,0,1.0,s]);dirty=true}',[p.evaluate('k=>PEOPLE_FLOOR[k].ground',f),size]);p.wait_for_timeout(2500)
        r=p.evaluate(READ,f);g=r['ground'];S=sorted(r['shop']);base=S[len(S)//2]-g if S else None
        rows=[]
        for id,lv,k,h,y,lift,px,x,z in r['yard']:
          d=round(y-h-(base if base is not None else .0),3);rows.append((id,lv,k,h,y,lift,px,d))
        seen+=len(rows);off=[q for q in rows if abs(q[7])>.05 and q[2]!='ride'];bad+=len(off)
        other=[q for q in rows if abs(q[3]-g)>1.2]
        print(f,tag,'그 층 바닥',g,'· 매장 손님 기준(가장 낮은 뼈 − 바닥)',None if base is None else round(base,3),'· 마당 사람',r['all'],'중 그려진',len(rows),'(다른 층 사람',len(other),') · 5 cm 넘게 어긋남',len(off),flush=True)
        for q in (off[:12] if off else other[:4]):print('   ','어긋남' if q in off else '보기','번호',q[0],'층',q[1],q[2],'자료 높이',q[3],'그려진 가장 낮은 뼈',q[4],'lift6',q[5],'키(점)',q[6],'차이',q[7],flush=True)
    except Exception as e:print(f,'실패',str(e)[:300],flush=True);bad+=1
    p.close()
  b.close()
print('본 사람(층×세 번)',seen,'· 어긋남',bad);print('합격' if not bad and seen else '불합격');sys.exit(1 if bad or not seen else 0)
