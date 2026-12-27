#!/usr/bin/env python3
"""화면(전광판)이 내는 빛 색을 일꾼에게 시킨 값(light46)이 바로 되읽은 값과 같은지: python3 tools/light_check.py <층>"""
import sys,os
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
JS='''async()=>{const L=[];for(let n=0;n<6;n++){await new Promise(r=>setTimeout(r,2500));for(const s of B5.C.screens){if(!s.glow)continue;const im=s.mode==='video'?s.video:s.paper.canvas;const c=document.createElement('canvas');c.width=16;c.height=9;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,16,9);const p=g.getImageData(0,0,16,9).data;let q=[0,0,0];for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++)q[k]+=p[i+k];L.push([s.name,s.mode,s.loaded||s.frame,s.visible,(s.light46||[]).map(v=>Math.round(v/144)),q.map(v=>Math.round(v/144)),+s.glow.intensity.toFixed(2)])}}return L}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':300,'height':500});p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200]))
  for at in ('780','1120'):
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&seed=7&at={at}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>!!(await enterFloor(k))',sys.argv[1]);p.wait_for_timeout(5000)
    print(at,'[이름, 상태, 무엇, 보임, 일꾼 값, 바로 읽은 값, 밝기]');[print('  ',x) for x in p.evaluate(JS)]
  b.close()
