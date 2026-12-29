#!/usr/bin/env python3
"""층을 열며 올리는 그림: 종류(사진·그린 판·배열)별 장수·MB·ms, 큰 것 목록: python3 tools/open_tex.py 층…   (pages_like 서버 PORT)"""
import os,sys
from playwright.sync_api import sync_playwright
E=os.environ.get
HOOK='''(()=>{const P=WebGL2RenderingContext.prototype,L=window.TEX=[];for(const k of ['texImage2D','texSubImage2D']){const f=P[k];P[k]=function(...a){const s=performance.now(),r=f.apply(this,a),d=performance.now()-s,x=a.at(-1),i=x&&typeof x==='object'&&!ArrayBuffer.isView(x)?x:null;if(i||ArrayBuffer.isView(x))L.push([i?i.constructor.name:'배열',i?i.videoWidth||i.width:a[k==='texImage2D'?3:4],i?i.videoHeight||i.height:a[k==='texImage2D'?4:5],Math.round(d*10)/10,(i?.src||i?.id||'').slice(0,60),new Error().stack.split('\\n').slice(2,14).map(l=>l.trim().replace(/https?:\\S+\\/|\\?v=\\w+/g,'').slice(3,60)).filter(l=>!/index.html:171/.test(l)).slice(0,3).join(' < '),window.boot?.stats?.stages?.at(-1)?.[0]]);return r}}})()'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=E('CHROME_EXE') or None,args=['--no-sandbox','--ignore-gpu-blocklist','--ignore-certificate-errors','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog'])
  p=b.new_context(viewport={'width':300,'height':500},ignore_https_errors=True,has_touch=True).new_page();p.set_default_timeout(150000);p.add_init_script(HOOK)
  p.goto(f"https://127.0.0.1:{E('PORT','8993')}/a26/index.html?people=1",wait_until='commit');p.wait_for_function('()=>window.ready&&window.boot');p.evaluate('async()=>!!(await window.ready)')
  for f in ['바깥']+sys.argv[1:]:
    if f!='바깥':p.wait_for_timeout(3000);p.evaluate('()=>{TEX.length=0}');p.evaluate('async k=>!!(await enterFloor(k))',f)
    L=p.evaluate('()=>TEX.slice()');S={}
    for q in L:s=S.setdefault(q[0],[0,0,0]);s[0]+=1;s[1]+=q[1]*q[2]*4/1e6;s[2]+=q[3]
    print('==',f,{k:[v[0],f'{v[1]:.0f}MB',f'{v[2]:.0f}ms'] for k,v in S.items()})
    for q in sorted(L,key=lambda q:-q[3])[:int(E('TOP','14'))]:print('  ',q[3],'ms',q[0],q[1],'x',q[2],q[4],'|',q[5],'|',q[6])
  b.close()
