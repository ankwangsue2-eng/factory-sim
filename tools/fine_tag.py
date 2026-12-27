#!/usr/bin/env python3
"""현장 소품의 가는 획('품절' 표 글씨)·굵은 원기둥을 가까이서 켬/끔: python3 tools/fine_tag.py <나올 폴더> <층…>  (DPR=2, 화면 높이 1.5·4·8·13·30 m) 그림 = 끔 | 켬 | 다른 곳 8배"""
import sys,os,io,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
FIND='''()=>{const L=[];const rr=R.render,S=new Set();return (async()=>{R.render=function(s){S.add(s);return rr.apply(this,arguments)};for(let i=0;i<20;i++){dirty=true;b5Time=9.91;await boot.frame();await new Promise(r=>setTimeout(r,150))}R.render=rr
 for(const s of S)s.traverse(o=>{if(/^현장 소품 (line|tube)$/.test(o.name)&&o.count&&!L.some(q=>q.o===o))L.push({o})})
 return L.map(({o})=>{const M=new THREE.Matrix4(),i=o.name.endsWith('line')?Math.floor(o.count/2):0;o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);const e=M.elements;return {k:o.name.slice(6),n:o.count,at:[e[12],e[13],e[14]],r:o.r45}})})()}'''
SHOT='''async([on,q])=>{Fine45.on=on;Mesh45.on=false;paused=true;b5Time=9.91;finishInertia();armed=false;view=-2;setPose(q);for(let i=0;i<12;i++){dirty=true;b5Time=9.91;await boot.frame();await new Promise(r=>setTimeout(r,120))}
 const o=[];const rr=R.render,S=new Set();R.render=function(s){S.add(s);return rr.apply(this,arguments)};dirty=true;await boot.frame();R.render=rr;for(const s of S)s.traverse(m=>{if(/^현장 소품 (line|tube)$/.test(m.name)&&m.count)o.push([m.name.slice(6),m.count,m.geometry.drawRange.count/3])});return o}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('()=>{if(window.Day33)Day33.paused=true}');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(9000);L=p.evaluate(FIND);p.evaluate('()=>{const L=window.People6?.live;if(L?.control)L.control.hide=true;paused=true}');print(f,L,flush=True)
    for q in L:
      for h in (1.5,4,8,13,30):
        for yaw in ((.6,2.2,3.8,5.3) if h==1.5 else (.6,3.8)):
          pose=[*q['at'],yaw,.8,h];A=[]
          for on in (False,True):i=p.evaluate(SHOT,[on,pose]);A.append(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'))
          d=ImageChops.difference(*A).convert('L');hs=d.histogram();N=d.width*d.height;print('  ',q['k'],f'높이 {h} m 방향 {yaw}',i,'다른 점 %',round(100*sum(hs[1:])/N,3),'눈에 띄게 %',round(100*sum(hs[24:])/N,3),er[:2],flush=True)
          W=Image.new('RGB',(1170,760));c=(195,380,585,1140)
          for j,x in enumerate((*A,Image.merge('RGB',[d.point(lambda v:min(255,v*8))]*3))):W.paste(x.crop(c),(j*390,0))
          W.save(f"{out}/{f}_{q['k']}_{h}m_{yaw}.png")
    p.close()
  b.close()
