"""층 구멍(에스컬·2층 통 공간)에서 바로 아래로 줄을 쏴 무엇이 보이나: python3 tools/ray_down.py <층…>   (그려지는 것 이름·높이를 위에서부터 6개)  PTS="x,z;x,z" 이면 그 자리들"""
import sys,os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(400000);p.on('pageerror',lambda e:print('E',str(e)[:200],flush=True))
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&carfine=1{os.environ.get('Q','')}",wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[1:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(8000)
    p.evaluate('v=>{window.__pts=v}',[['자리',*map(float,q.split(','))] for q in os.environ['PTS'].split(';')] if os.environ.get('PTS') else None)
    r=p.evaluate("""k=>{const T=THREE,n=parseInt(k),V=(window.sectionFloors12?.[n-1]?.voids||[]).map(([l])=>{const x=l.map(q=>q[0]),y=l.map(q=>q[1]);return ['통공간',(Math.min(...x)+Math.max(...x))/2+260,18-(Math.min(...y)+Math.max(...y))/2]}),
      P=window.__pts||[['에스컬서 가운데',277,-20.5],['에스컬서 왼줄',276.1,-20.5],['에스컬서 오른줄',277.9,-20.5],['에스컬동 왼줄',322.1,-20.5],...V],y=readPose()[1],out=[];
      const roots=[];const tops=new Set();const G=n=>{try{return eval(n)}catch{return null}};for(const n of ['S','D','CINEMA.scene','B5.C.scene','CINEMA.current.scene']){let s=G(n);while(s&&s.parent)s=s.parent;if(s?.traverseVisible)tops.add(s)}
      const list=[];for(const s of tops)s.traverseVisible(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.geometry?.attributes?.position&&(Array.isArray(o.material)?o.material:[o.material]).some(m=>m&&m.visible!==false&&m.colorWrite!==false&&(m.opacity??1)>.05))list.push(o)});
      const rc=new T.Raycaster();
      for(const [t,x,z] of P){rc.set(new T.Vector3(x,y+30,z),new T.Vector3(0,-1,0));let h=[];for(const o of list){try{h.push(...rc.intersectObject(o,false))}catch(e){}}
       h=h.filter(q=>q.point.y<y+6).sort((a,b)=>a.distance-b.distance);const u=[];for(const q of h){const nm=((q.object.parent?.parent?.name||'')+' > '+(q.object.parent?.name||'')+' > '+(q.object.name||q.object.type)).slice(0,90);const s=nm+' '+(q.point.y-y).toFixed(2);if(!u.includes(s))u.push(s);if(u.length>11)break}out.push([t,+x.toFixed(1),+z.toFixed(1),u])}
      return {층높이:y,물체:list.length,장면:tops.size,esc24:window.CINEMA?.current?.esc24Wells,out}}""",f)
    print(f,json.dumps({k:v for k,v in r.items() if k!='out'},ensure_ascii=False))
    for o in r['out']:print('  ',o[0],o[1],o[2]);[print('       ',s) for s in o[3]]
    sys.stdout.flush()
  b.close()
