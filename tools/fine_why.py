#!/usr/bin/env python3
"""반 점 규칙이 왜 안 줄였는지: python3 tools/fine_why.py <나올 폴더> <층…>  (층 첫 화면) 물건마다 [세모, 벌 수, 막힌 까닭, 고른 벌들의 세모]"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');res={}
JS='''async()=>{const seen=new Set(),rr=R.render,G={};R.render=function(s,c){seen.add(s);if(s.children.length>1)s.traverseVisible(o=>{if(!o.isMesh)return;const g=o.geometry.userData?.whole45||o.geometry,a=g.attributes?.position;if(!a)return
  const n=g.index?g.index.count:a.count,t=Math.max(0,Math.min(n-g.drawRange.start,g.drawRange.count))/3*(o.isInstancedMesh?o.count:1);if(t<1400)return
  const b=Mesh45.book.get(g),e=o.matrixWorld.elements,w=[];if(Array.isArray(o.material))w.push('재료 여럿');else if(o.material.transparent)w.push('비침');if(g.groups.length)w.push('갈래');if(!a.array?.length)w.push('배열 놓음');if(g.index&&!g.index.array?.length)w.push('차례 놓음');if(o.isSkinnedMesh)w.push('뼈');if(g.isInstancedBufferGeometry)w.push('벌 모양');if(!b)w.push('안 고름')
  G[(o.name||'(이름 없음)')+(o.isInstancedMesh?' ×'+o.count:'')]=[Math.round(t),w.join('·'),b?Object.fromEntries(Object.entries(b.sets).map(([k,v])=>[k,v?v.index.count/3:null])):0,Object.keys(g.attributes).join()]});return rr.apply(this,arguments)}
 try{for(let i=0;i<30;i++){dirty=true;b5Time=9.91;await boot.frame();for(let k=0;k<20&&Mesh45.waiting;k++){Mesh45.slice45?.(performance.now()+3000);await new Promise(q=>setTimeout(q,40))}if(i>8&&!Mesh45.waiting)break}for(const k in G)delete G[k];dirty=true;await boot.frame();dirty=true;await boot.frame()}finally{R.render=rr}return G}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':760});p.set_default_timeout(400000)
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('()=>{if(window.Day33)Day33.paused=true}')
    p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(9000);p.evaluate('()=>{paused=true}');r=res[f]=p.evaluate(JS);print(f,flush=True)
    for k,v in sorted(r.items(),key=lambda t:-t[1][0])[:70]:print('  ',v[0],k,'|',v[1],'|',v[2],'|',v[3],flush=True)
    p.close()
  b.close()
json.dump(res,open(f"{out}/까닭_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1)
