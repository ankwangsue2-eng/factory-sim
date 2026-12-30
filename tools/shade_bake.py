#!/usr/bin/env python3
"""셰이더 글 모으기: python3 tools/shade_bake.py <이름> [층 …]   (12/29, 여는 시간 줄이기)
바깥과 층을 차례로 열며 '정말로 그리는 데 쓰인' 셰이더(점·칠 글, 0번 자리 이름, 켜진 점 자료 꼴)를 모아 out/shade_<이름>.json 에 적음. 묶기는 tools/shade_pack.cjs
환경: PORT CHROME_EXE SIZE=1000x800(컴퓨터 갈래: 641 넘게, 손가락 없음) PHONE=1(폰 흉내) Q=&at=1230(밤) WEATHER=비|눈|바람"""
import json,os,sys
from playwright.sync_api import sync_playwright
name=sys.argv[1];floors=sys.argv[2:];E=os.environ.get;os.makedirs('out',exist_ok=True)
W,H=map(int,E('SIZE','1000x800').split('x'));PH=E('PHONE')=='1'
HOOK=r'''(()=>{const P=WebGL2RenderingContext.prototype,cur=new WeakMap,ids=new WeakMap;const S=window.SHADE={at:'시작',list:[]}
const w=(k,f)=>{const o=P[k];P[k]=function(...a){return f.call(this,o,a)}}
w('createProgram',function(o,a){const p=o.apply(this,a);if(S.next){ids.set(p,S.list.length);S.list.push({v:S.next[0],f:S.next[1],b:S.next[2],made:S.at,used:[]});S.next=null}return p})
w('useProgram',function(o,a){cur.set(this,a[0]);return o.apply(this,a)})
for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[k]=function(){const p=cur.get(this),i=p?ids.get(p):undefined;if(i===undefined)return;const q=S.list[i],u=q.used;if(!u.includes(S.at))u.push(S.at);if(!q.a){q.a=[];for(let n=this.getProgramParameter(p,35721),j=0;j<n;j++){const x=this.getActiveAttrib(p,j),l=x?this.getAttribLocation(p,x.name):-1;if(l<0||!this.getVertexAttrib(l,34338))continue;const t=this.getVertexAttrib(l,34341);if(t!==5126)q.a.push([x.name,this.getVertexAttrib(l,34339),t,this.getVertexAttrib(l,34922)?1:0,this.getVertexAttrib(l,35069)?1:0])}}}
P.generateMipmap=function(){}
const ge=P.getExtension;P.getExtension=function(k){return k==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:37297}:ge.call(this,k)}
const g=P.getProgramParameter;P.getProgramParameter=function(p,k){return k===37297?true:g.call(this,p,k)}
})()'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=E('CHROME_EXE') or None,args=['--no-sandbox','--ignore-gpu-blocklist','--disable-dev-shm-usage','--ignore-certificate-errors','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog'])
  x=b.new_context(viewport={'width':W,'height':H},ignore_https_errors=True,has_touch=PH or E('TOUCH','0')=='1',is_mobile=PH,device_scale_factor=float(E('DPR','1')),**({'user_agent':'Mozilla/5.0 (Linux; Android 15; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'} if PH else {}))
  p=x.new_page();p.set_default_timeout(120000);p.on('pageerror',lambda e:print('오류',str(e)[:200]));p.add_init_script(HOOK+(f";globalThis.ANS_WEATHER='{E('WEATHER')}'" if E('WEATHER') else ''))
  p.goto(f"https://127.0.0.1:{E('PORT','8993')}/a26/index.html?people=1{E('Q','')}",wait_until='commit');p.wait_for_function('()=>window.ready&&window.boot')
  p.evaluate("()=>{SHADE.at='바깥'}");p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(5000)
  R=lambda:p.evaluate('()=>[SHADE.list.length,SHADE.list.filter(q=>q.used.length).length]')
  print('바깥',R(),flush=True)
  for f in floors:
    p.evaluate("async k=>{SHADE.at=k;try{await enterFloor(k)}catch(e){console.error(e)}}",f);p.wait_for_timeout(int(E('REST','5000')));print(f,R(),flush=True)
  json.dump(p.evaluate('()=>SHADE.list'),open(f'out/shade_{name}.json','w'),ensure_ascii=False)
  b.close()
