"""마네킹 옷(옷장 35) 자리표 뽑기: python3 tools/forms_dump.py <나올 폴더> <층…> → 층마다 Outfit35.forms 가 받은 마네킹 목록(자리·키·옷 고르는 열쇠)을 적음. tools/forms_fine.cjs 가 이걸로 차례표를 구움"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(400000)
    p.add_init_script('''window.__forms=[];let v;Object.defineProperty(window,'Outfit35',{configurable:true,get:()=>v,set(o){if(o?.forms&&!o.forms.dump){const f=o.forms,g=function(T,r,k){const u=f(T,r,k);__forms.push({key:k,season:ANS_WARDROBE.season(),records:JSON.parse(JSON.stringify(r)),tris:u.stats.triangles,verts:u.mesh.geometry.attributes.position.count});return u};g.dump=1;try{o.forms=g}catch(e){}if(o.forms!==g)o=Object.assign({},o,{forms:g})}v=o}})''')
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(2000)
    ok=p.evaluate('async k=>!!(await enterFloor(k))',f);r=p.evaluate('()=>__forms');json.dump(r,open(f'{out}/마네킹_{f}.json','w'),ensure_ascii=False);print(f,ok,[(x['key'],x['season'],len(x['records']),x['tris'],x['verts']) for x in r],flush=True);p.close()
  b.close()
