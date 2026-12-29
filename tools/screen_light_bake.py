#!/usr/bin/env python3
"""화면(전광판·상영관)이 내는 빛 색 표 만들기: python3 tools/screen_light_bake.py  (12/29)
구경하는 동안 그래픽에서 색을 되읽으면 그림이 끊기므로, 영상 0.2초 칸마다와 멈춘 그림마다의 16×9 합계 색을 미리 구워 packs/commons.js 의 lightTable46 줄에 넣음.
영상이나 포스터를 바꾸면 다시 돌리고 node tools/packs_stamp.cjs. 서버: python3 -m http.server $PORT -d lab/gpt (기본 8977)"""
import json,os,re,sys
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
CJ=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'lab/gpt/a26/packs/commons.js')
SUM='''const c=document.createElement('canvas');c.width=16;c.height=9;const g=c.getContext('2d',{willReadFrequently:true});
const sum=im=>{g.drawImage(im,0,0,16,9);const p=g.getImageData(0,0,16,9).data,q=[0,0,0];let lit=0;for(let i=0;i<p.length;i+=4){q[0]+=p[i];q[1]+=p[i+1];q[2]+=p[i+2];if(p[i]+p[i+1]+p[i+2]>30)lit++}return [q,lit]};'''
FILM='async src=>{'+SUM+'''const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=URL.createObjectURL(await(await fetch(src)).blob())/* 서버가 건너뛰기를 못 해서 통째로 받음 */;await new Promise((y,n)=>{v.onloadeddata=y;v.onerror=()=>n(Error('영상을 못 엶 '+src))});
const L=[];for(let k=0;k<=Math.round(v.duration*5);k++){const t=Math.min(k/5+.001,v.duration-.02);await new Promise(y=>{v.onseeked=y;v.currentTime=t});await new Promise(y=>setTimeout(y,30));L.push(sum(v))}v.removeAttribute('src');v.load();return L}'''
STILL='async()=>{'+SUM+'''const O={};for(const s of B5.C.screens){if(!s.glow)continue;const files=s.hall?['hall'+s.id]:[...new Set([...Light46.reel.night,'ad_summer_1'])];
for(const f of files){let im;for(let n=0;n<200&&!((im=Light46.still(f))&&im.complete&&im.naturalWidth);n++)await new Promise(r=>setTimeout(r,50));if(!im?.naturalWidth){O[s.name+'/'+f]=null;continue}
s.frame=null;Light46.paint(s,{file:f});O[s.name+'/'+f]=sum(s.paper.canvas)[0]}s.frame=null}return O}'''
hx=lambda q:''.join('%04x'%v for v in q)
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(600000);p.on('pageerror',lambda e:print('오류',str(e)[:200]))
  root=f'http://127.0.0.1:{port}/a26/';p.goto(root+'packs/versions.js')
  names=re.findall(r'"([^"]+)\.mp4":',open(CJ,encoding='utf-8').read());T={}
  for n in dict.fromkeys(names):
    L=p.evaluate(FILM,root+f'cinema/video/{n}.mp4');T[n]=''.join(hx(q) for q,_ in L)
    print(n,len(L),'칸 · 새까만 칸',[i for i,(q,l) in enumerate(L) if not l],'· 첫 칸',[round(v/144) for v in L[0][0]],[round(v/144) for v in L[20][0]]);sys.stdout.flush()
  p.goto(root+'index.html?people=1&seed=7&at=1120',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[1:] or ['1F','2F','3F','4F']:
    p.evaluate('async k=>!!(await enterFloor(k))',f)
    for k,q in p.evaluate(STILL).items():
      print(f,k,q and [round(v/144) for v in q])
      if q:T[k]=hx(q)
    sys.stdout.flush()
  b.close()
s=open(CJ,encoding='utf-8',newline='').read()
line='const lightTable46='+json.dumps(T,ensure_ascii=False,separators=(',',':'))
s,n=re.subn(r'const lightTable46=\{[^\n]*?\}(?=/\*)',lambda m:line,s);assert n==1,'lightTable46 줄을 못 찾음'
open(CJ,'w',encoding='utf-8',newline='').write(s);print('넣음',len(T),'줄',len(line),'자')
