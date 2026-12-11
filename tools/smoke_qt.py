import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':420,'height':860})
        errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
        import subprocess
        await pg.goto('http://localhost:8780/test.html')
        await pg.wait_for_timeout(25000)
        r=await pg.evaluate("()=>({veh:!!(window.SIM&&SIM.VEH||window.S&&S.VEH), t:document.body.innerText.slice(0,200)})")
        print(r); print('ERR',errs[:10])
        await pg.screenshot(path='/home/claude/mtest/qt.png')
        await b.close()
asyncio.run(main())
