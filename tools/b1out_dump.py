"""지하층 보기에서 건물 밖에 그려지는 사람이 어디서 오는지: python3 tools/b1out_dump.py [층…]"""
import sys,os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
JS=r"""async k=>{
 await enterFloor(k);Day33.seek(874);await new Promise(r=>setTimeout(r,6000))
 const out={k,minute:Day33.minute,frame:Day33.lastFrame,src:{}}
 const rec=(name,a)=>{out.src[name]=(a||[]).map(q=>({x:+(q.x??q.q?.[0]??0).toFixed?.(1),z:+(q.z??q.q?.[1]??0).toFixed?.(1),k:q.k??q.floor,act:q.act,role:q.role,staff:q.staff,id:q.id,mode:q.mode,keys:q.keys||Object.keys(q).slice(0,14).join(',')}))}
 const S=window.Service38A3
 if(S?.collect){const f=S.collect;S.collect=function(kk,m,list,C){const n=list.length;const r=f.apply(this,arguments);rec('service38',list.slice(n));return r}}
 const A39=window.Audit39
 if(A39?.onShift){const f=A39.onShift;A39.onShift=function(kk,m,list){const n=list.length;const r=f.apply(this,arguments);rec('onShift(locals+service)',list.slice(n));return r}}
 const I=window.Identity36?.current
 if(I?.collect){const f=I.collect;I.collect=function(){const r=f.apply(this,arguments);rec('identity36',r);return r}}
 const J=Day33.journey
 if(J?.visible){const f=J.visible;J.visible=function(){const r=f.apply(this,arguments);rec('journey.visible',r);return r}}
 const St=window.Stage362
 window.B5?.resize?.();await new Promise(r=>setTimeout(r,2500))
 const L=window.People6?.live
 out.local={key:L?.key,on:L?.on,n:L?.sim?.active?.length}
 try{rec('people6',(L?.sim?.active||[]).map(a=>({x:a.x??a.p?.[0],z:a.y??a.z??a.p?.[1],role:a.role,act:a.act||a.state,id:a.id,keys:Object.keys(a).slice(0,14).join(',')})))}catch(e){out.err=String(e)}
 rec('lastPeople',(Day33.lastPeople||[]).map(q=>({...q,keys:Object.keys(q).join(',')})))
 try{const w=window.B5?.traffic;rec('b5crowd',Array.from(w?.crowd?.list?.values?.()||[]).map(b=>({x:b.rx??b.x,z:b.ry??b.z,act:b.mode26,id:b.id})))}catch(e){out.err2=String(e)}
 try{rec('streetLiving',(window.Street26?.people?.living||[]).map(b=>({x:b.x,z:b.z,act:b.kind,id:b.id})))}catch(e){out.err3=String(e)}
 out.frame2=Day33.lastFrame
 try{out.walkers=(window.traffic?.walkers||[]).length}catch(e){}
 out.globals=Object.keys(window).filter(n=>/Street|Yard|Foot|Walk|Plaza|Commut/i.test(n))
 return out}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(280000)
  logs=[];p.on('console',lambda m:logs.append(m.text) if m.type=='error' else None)
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  for k in sys.argv[1:] or ['B1']:
    o=p.evaluate(JS,k)
    src=o.pop('src');print(json.dumps(o,ensure_ascii=False)[:1500],flush=True)
    for name,a in src.items():
      xs=[q['x'] for q in a if isinstance(q['x'],(int,float))];zs=[q['z'] for q in a if isinstance(q['z'],(int,float))]
      print('==',name,len(a),'x',min(xs,default=0),max(xs,default=0),'z',min(zs,default=0),max(zs,default=0),flush=True)
      far=[q for q in a if isinstance(q['x'],(int,float)) and (q['x']<262 or q['x']>336 or q['z']>29.5 or q['z']<-82)]
      print('   밖으로 보이는 것',len(far));[print('   ',json.dumps(q,ensure_ascii=False)) for q in far[:25]]
      if a:print('   예',json.dumps(a[0],ensure_ascii=False))
    p.screenshot(path=f'out/b1out_{k}.jpg',type='jpeg',quality=80)
  print('오류',logs[:5]);b.close()
