import asyncio,json,sys,time,os
from playwright.async_api import async_playwright
# probe.py setupJS condJS dumpJS [maxs] [shotsJSON]
SETUP,COND,DUMP=sys.argv[1],sys.argv[2],sys.argv[3];MAXS=float(sys.argv[4]) if len(sys.argv)>4 else 400
SHOTS=json.loads(sys.argv[5]) if len(sys.argv)>5 else []
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':760,'height':560})
        await pg.add_init_script(open('/home/claude/fixtest/vclock.js').read())
        pg.on('pageerror',lambda e:print('PERR',str(e)[:300],flush=True))
        pg.on('console',lambda m:print('CON',m.text[:300],flush=True) if m.type=='error' and 'GPU' not in m.text and 'WebGL' not in m.text else None)
        await pg.goto('http://localhost:8765/test_va.html')
        await pg.wait_for_function("()=>window.SIM&&SIM.W&&SIM.W.length>=13&&!document.getElementById('load')&&window.PROD",timeout=120000)
        await pg.evaluate("()=>new Promise(r=>setTimeout(r,3000))")
        await pg.evaluate(open('/home/claude/prodtest/fast.js').read())
        await pg.evaluate(open(os.environ.get('MON','/home/claude/vaudit/mon_va.js')).read())
        await pg.evaluate("()=>{"+SETUP+"}")
        t0=time.time()
        while time.time()-t0<MAXS:
            await asyncio.sleep(1)
            if await pg.evaluate("()=>{try{return !!("+COND+")}catch(e){return false}}"): break
        for s in SHOTS:
            await pg.evaluate("(s)=>{window.__BURST=0;const [c,t]=__c;t.target.set(...s.t);c.position.set(...s.p);if(s.z)c.zoom=s.z;c.updateProjectionMatrix();t.update();c.updateMatrixWorld(true);__realRender(SIM.scene,c)}",s)
            await pg.wait_for_timeout(300)
            await pg.evaluate("(s)=>{const [c]=__c;__realRender(SIM.scene,c)}",s)
            await pg.screenshot(path='/home/claude/vaudit/shots/'+s['n']+'.png')
        print(json.dumps(await pg.evaluate("()=>{"+DUMP+"}"),ensure_ascii=False))
        await b.close()
asyncio.run(main())
