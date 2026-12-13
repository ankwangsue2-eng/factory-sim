from pathlib import Path
import sys,time,json,os
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1]);folder.mkdir(exist_ok=True)
error=[];metrics={}
with sync_playwright() as pw:
 opts={'executable_path':os.environ['CHROME']} if 'CHROME' in os.environ else {}
 b=pw.chromium.launch(**opts,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1280,'height':800})
 p.on('pageerror',lambda e:(error.append(str(e)),print('ERROR',e)))
 p.on('console',lambda m:error.append(m.text[:850]) if m.type=='error' else None)
 p.set_default_timeout(90000)
 p.goto(Path('index.html').resolve().as_uri(),timeout=90000)
 print(p.evaluate('async()=>{await ready;paused=true;draw(.13);return [walls.length,doors.length,signs.length,labels.length,T.REVISION]}'))
 for i in [-1,6,1,0,4,7,8,5,3,2,9,10]:
  r=p.evaluate('''i=>{
    if(i>=0)select(i===9?7:i===10?0:i)
    testDoors=i===9;ceiling=i===10;doorStep=1
    if(i===9){angle=-.075;pitch=1.49;size=11.52}
    draw(.13)
    const gl=R.getContext(),buf=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
    sync();let samples=[],a=performance.now(),start=a
    for(let j=0;j<16;j++){draw(.13+j/30);sync();let b=performance.now();samples.push(b-a);a=b}
    fps=+(16000/(a-start)).toFixed(1)
    draw(.13)
    return {fps,p95_ms:samples.sort((a,b)=>a-b)[15],tri:base.triangles+R.info.render.triangles,calls:base.calls+R.info.render.calls,cacheTri:R.info.render.triangles,cacheCalls:R.info.render.calls,gl:gl.getError(),pose:[...target.toArray(),angle,pitch,size]}
  }''',i)
  print(i,r['fps'],r['tri'],r['calls'],r['gl'])
  assert not r['gl'] and not error,error
  metrics[i]=r
  p.screenshot(path=str(folder/f'{i}.jpg'),quality=96,timeout=80000)
 (folder/'metrics.json').write_text(json.dumps(metrics,indent=2))
 p.evaluate('()=>{ceiling=false;testDoors=false;select(6);draw(.13)}')
 for name in ['verify','clearance','extra']:
  a=p.evaluate(Path('QA/'+name+'.js').read_text())
  (folder/(name+'.json')).write_text(json.dumps(a,ensure_ascii=False,indent=2))
  print(name,{k:v for k,v in a.items() if k in ['bad','issues','hits','collisions','feet','knees','errors','minHorizontalGapM','zoneCount','types']})
  assert not any(a.get(key) for key in ['issues','hits','bad','errors','collisions','knees','feet','hinges'])
 p.mouse.move(650,451);p.mouse.down();p.mouse.move(709,427,steps=2);p.mouse.up()
 p.mouse.wheel(0,-112);p.wait_for_timeout(400)
 a=p.evaluate('()=>[angle,pitch,size,target.x,target.z]')
 p.mouse.move(703,450);p.mouse.down(button='right');p.mouse.move(750,476);p.mouse.up(button='right')
 b1=p.evaluate('()=>[target.x,target.z]')
 p.mouse.dblclick(685,400,delay=35);p.wait_for_function('()=>flight===null')
 c=p.evaluate('()=>[size,target.x,target.z,meters.textContent,R.getContext().getError()]')
 p.evaluate('''()=>{function ptr(type,i,x){el.dispatchEvent(new PointerEvent(type,{pointerId:i,pointerType:'touch',clientX:x,clientY:320}))}
 pts.set(41,[300,320]);pts.set(42,[550,320]);ptr('pointermove',42,600);pts.clear()}''')
 g=p.evaluate('()=>size')
 print('camera',a,b1,c,g,error)
 (folder/'camera.json').write_text(json.dumps(dict(rotated_zoomed=a,panned=b1,flown=c,pinchSimulation=g,consoleErrors=error),indent=2))
 assert not error and c[-1]==0 and a[0]!=.18 and a[2]<169 and b1!=a[3:] and c[0]<a[2] and g<c[0]
 b.close()
