#!/usr/bin/env python3
"""화장실 문·세면 소품을 한꺼번에 그리는 묶음(restroom33.js)을 켜고 끈 화면 견주기: python3 tools/rest_look.py <나올 폴더> <층…>
한 창에서 멈춘 채 끔→켬→끔. 전체 보기 하나와 칸마다 가까이(폭 9 m) 위에서. 사람이 드나들게 RUN초 돌린 뒤 되풀이. 다른점 = 끔끼리 같은 자리에서 켬만 다른 점 수"""
import sys,os,io,json
import numpy as np
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');run=float(os.environ.get('RUN','8'))
SET='''async on=>{for(const r of roots45()){r.traverse(o=>{if(o.isInstancedMesh&&o.name.startsWith('Restroom33 묶음')){o.material.visible=on}else if(o.isMesh&&o.u45){if(on)delete o.layers.test;else o.layers.test=()=>true}})}for(let i=0;i<3;i++){dirty=true;await boot.frame();await new Promise(q=>setTimeout(q,60))}const s=state.b5;return [(s.base?.calls||0)+(s.moving?.calls||0),(s.base?.triangles||0)+(s.moving?.triangles||0)]}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for f in sys.argv[2:]:
    c=b.new_context(viewport={'width':390,'height':760},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 15; SM-S906N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
    p=c.new_page();p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');p.evaluate('async k=>!!(await enterFloor(k))',f);p.evaluate('()=>{window.R45seen=new Set();const r=R.render;R.render=function(s){R45seen.add(s);return r.apply(this,arguments)}}');p.wait_for_timeout(9000)
    q=p.evaluate('''()=>{paused=true;window.roots45=()=>{const L=[];const V=new Set();for(let r of [B5.C?.scene,B5.scene,window.People6?.live?.scene,window.Life20?.scene,...(window.R45seen||[])]){while(r?.parent)r=r.parent;if(r&&!V.has(r)){V.add(r);r.traverse(o=>{if(/^Restroom33 /.test(o.name)&&!o.isMesh&&!L.includes(o))L.push(o)})}}return L}
      const P=[];let n=0;for(const r of roots45()){r.updateMatrixWorld(true);r.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.layers.mask===0){o.u45=1;n++;const e=o.matrixWorld.elements;if(!P.some(v=>Math.hypot(v[0]-e[12],v[2]-e[14])<7))P.push([e[12],e[13],e[14]])}})}return [P,n]}''');print(f,'묶인 물건',q[1],'자리',len(q[0]),er[:2],flush=True)
    views=[('전체',None)]+[(f'자리{i}',[v[0],v[1],v[2],.4,.95,9]) for i,v in enumerate(q[0][:int(os.environ.get('N','8'))])];sheet=[]
    for turn in range(2):
      for n,v in views:
        if er:raise SystemExit('화면 오류: '+er[0])   # 그리기가 멈추면 같은 그림끼리 견주게 됨
        if v:p.evaluate('q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}',v)
        S=[]
        for on in (False,True,False):
          # 새로 나타난 칸도 묶음 대상이면 표시
          p.evaluate("()=>{for(const r of roots45())r.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.layers.mask===0)o.u45=1})}");k=p.evaluate(SET,on);S.append((np.asarray(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')).astype(int),k))
        (A,ka),(B,kb),(C,kc)=S;same=np.abs(A-C).max(2)==0;d=np.abs(A-B).max(2)*same
        print('  ',turn,n,'호출 끔/켬',ka[0],kb[0],'세모',ka[1],kb[1],'다른점',int((d>0).sum()),'크게',int((d>12).sum()),'끔끼리',int((~same).sum()),er[:2],flush=True)
        if turn==1 or n=='전체':sheet.append(np.concatenate([A,B],1).astype('uint8')[380:1140] if n!='전체' else np.concatenate([A,B],1).astype('uint8')[380:1140])
      p.evaluate('()=>{paused=false}');p.wait_for_timeout(int(run*1000));p.evaluate('()=>{paused=true}');p.wait_for_timeout(500)
    for i in range(0,len(sheet),5):Image.fromarray(np.concatenate(sheet[i:i+5],0)).save(f'{out}/화장실_{f}_{i//5}.jpg',quality=88)
    c.close()
  b.close()
