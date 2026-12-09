import asyncio,json,sys,time
from playwright.async_api import async_playwright
DAYS=int(sys.argv[1]) if len(sys.argv)>1 else 5
URL=sys.argv[2] if len(sys.argv)>2 else 'http://localhost:8765/test_fix.html'
MON=open(__import__('os').environ.get('MON','/home/claude/fixtest/mon.js')).read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':420,'height':860})
        await pg.add_init_script(open('/home/claude/fixtest/vclock.js').read())
        errs={}
        def er(t):
            k=t[:160];errs[k]=errs.get(k,0)+1
        pg.on('pageerror',lambda e:er('PERR '+str(e)))
        pg.on('console',lambda m:er('CON '+m.text) if m.type=='error' and 'GPU' not in m.text and 'WebGL' not in m.text else None)
        await pg.goto(URL)
        await pg.wait_for_function("()=>window.SIM&&SIM.W&&SIM.W.length>=13&&!document.getElementById('load')&&window.PROD",timeout=120000)
        await pg.evaluate("()=>new Promise(r=>setTimeout(r,3000))")
        cdp=await pg.context.new_cdp_session(pg);fut=asyncio.get_event_loop().create_future();cdp.on('Debugger.paused',lambda e: fut.done() or fut.set_result(e));await cdp.send('Debugger.enable')
        await pg.evaluate(open('/home/claude/prodtest/fast.js').read())
        await pg.evaluate(MON)
        t0=time.time()
        while True:
            await asyncio.sleep(3)
            try:
                r=await asyncio.wait_for(pg.evaluate("()=>__MON.status()"),60)
            except asyncio.TimeoutError:
                print('HUNG',flush=True)
                await cdp.send('Debugger.pause')
                e=await asyncio.wait_for(fut,30)
                for f in e['callFrames'][:25]:
                    print('  at',f['functionName'],f['url'].split('/')[-1],f['location']['lineNumber']+1,f['location'].get('columnNumber'),flush=True)
                break
            print(json.dumps(r,ensure_ascii=False),flush=True)
            if r['day']>DAYS or time.time()-t0>float(__import__('os').environ.get('TMAX','1500')): break
        print(json.dumps(await pg.evaluate("()=>__MON.report()"),ensure_ascii=False,indent=0))
        for k,v in list(errs.items())[:15]: print('ERR x%d'%v,k)
        await b.close()
asyncio.run(main())
