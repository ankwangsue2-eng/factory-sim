"""물건 이름별 세모 수: [DIR=a26pre] python3 tools/tri_names.py <나올 폴더> <층…>   층을 열고 한 장을 그리는 동안 그래픽 명령을 세어, 물건(이름·윗 이름·재료)마다 세모·그리기 수를 적음. 전 판과 견주기: BASE=<커밋> python3 tools/same_view.py --pre 뒤 DIR=a26pre"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');d=os.environ.get('DIR','a26');res={}
JS='''async()=>{const L=window.People6?.live,ppl=L?.sim?.roster?.length??null
 paused=true;b5Time=9.91;dirty=true;await boot.frame();await boot.frame()
 const G=WebGL2RenderingContext.prototype,T={},gl=R.getContext();let cur='(그 밖)'
 const add=(mode,count,inst)=>{const t=(mode===4?count/3:mode===5||mode===6?Math.max(0,count-2):0)*inst,s=(T[cur]??=[0,0]);s[0]+=t;s[1]++}
 const o={};for(const [n,f] of [['drawElements',(m,c)=>add(m,c,1)],['drawArrays',(m,a,c)=>add(m,c,1)],['drawElementsInstanced',(m,c,t,of,i)=>add(m,c,i)],['drawArraysInstanced',(m,a,c,i)=>add(m,c,i)]]){o[n]=G[n];const own=Object.prototype.hasOwnProperty.call(gl,n)?gl[n]:null;G[n]=function(...a){f(...a);return o[n].apply(this,a)};if(own){o['own'+n]=own;gl[n]=function(...a){f(...a);return own.apply(this,a)}}}
 const rb=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,ob,gr){const names=[];for(let q=ob;q&&names.length<3;q=q.parent)if(q.name)names.push(String(q.name).slice(0,28));cur=(names.reverse().join(' > ')||'(이름 없음)')+' ['+(m.name||m.type)+(ob.isInstancedMesh?' ×'+ob.count:'')+']';try{return rb.call(this,c,s,g,m,ob,gr)}finally{cur='(그 밖)'}}
 let n=0;const d0=drawB5;drawB5=function(x){n++;return d0(x)}
 for(let i=0;i<30&&(i<4||n<1);i++){dirty=true;b5Time=9.91;await boot.frame();if(i>3)await new Promise(q=>setTimeout(q,300))}   // 7층처럼 첫 몇 장을 건너뛰는 층은 그려질 때까지
 drawB5=d0;n=Math.max(1,n)
 R.renderBufferDirect=rb;for(const n in o){if(n.startsWith('own'))gl[n.slice(3)]=o[n];else G[n]=o[n]}
 const q=state.b5||{},rows=Object.entries(T).map(([k,v])=>[k,Math.round(v[0]/n),Math.round(v[1]/n)]).sort((a,b)=>b[1]-a[1])
 return {people:ppl,frames:n,status:{tri:(q.base?.triangles||0)+(q.moving?.triangles||0),calls:(q.base?.calls||0)+(q.moving?.calls||0)},sum:rows.reduce((s,r)=>s+r[1],0),draws:rows.reduce((s,r)=>s+r[2],0),geo:R.info.memory.geometries,tex:R.info.memory.textures,rows:rows.slice(0,400)}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':760});p.set_default_timeout(400000)
    p.goto(f'http://127.0.0.1:{port}/{d}/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(3000)
    p.evaluate('()=>{if(window.Day33)Day33.paused=true}');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(9000)
    r=p.evaluate(JS);res[f]=r;print(f,d,'사람',r['people'],'세모(상태줄)',r['status'],'센 세모',r['sum'],'그리기',r['draws'],flush=True)
    for row in r['rows'][:25]:print('   ',row[1],row[2],row[0],flush=True)
    p.close()
  b.close()
json.dump(res,open(f"{out}/세모_{d}_{'_'.join(sys.argv[2:])}{os.environ.get('TAG','')}.json",'w'),ensure_ascii=False,indent=1)
