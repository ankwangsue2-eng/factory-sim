"""물건 이름별 세모 수: [DIR=a26pre] python3 tools/tri_names.py <나올 폴더> <층…>   층을 열고 한 장을 그리는 동안 그래픽 명령을 세어, 물건(이름·윗 이름·재료)마다 세모·그리기 수를 적음. 층 자리에 OUT 을 쓰면 층에 들어가지 않은 첫 바깥 화면(OUT:0.4 = 그 0.4배 폭으로 다가간 화면)을 셈. 전 판과 견주기: BASE=<커밋> python3 tools/same_view.py --pre 뒤 DIR=a26pre. SETTLE=1 이면 가벼운 벌이 다 만들어진 뒤를 셈, DPR=기기 배율"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');d=os.environ.get('DIR','a26');res={}
JS='''async()=>{const L=window.People6?.live,ppl=L?.sim?.roster?.length??null
 paused=true;b5Time=9.91;dirty=true;await boot.frame();await boot.frame()
 const G=WebGL2RenderingContext.prototype,T={},gl=R.getContext();let cur='(그 밖)',why={},kinds=[]
 const add=(mode,count,inst)=>{const t=(mode===4?count/3:mode===5||mode===6?Math.max(0,count-2):0)*inst,s=(T[cur]??=[0,0]);s[0]+=t;s[1]++}
 const o={};for(const [n,f] of [['drawElements',(m,c)=>add(m,c,1)],['drawArrays',(m,a,c)=>add(m,c,1)],['drawElementsInstanced',(m,c,t,of,i)=>add(m,c,i)],['drawArraysInstanced',(m,a,c,i)=>add(m,c,i)]]){o[n]=G[n];const own=Object.prototype.hasOwnProperty.call(gl,n)?gl[n]:null;G[n]=function(...a){f(...a);return o[n].apply(this,a)};if(own){o['own'+n]=own;gl[n]=function(...a){f(...a);return own.apply(this,a)}}}
 // 여러 묶음을 한 번에 그리는 명령(사람 몸·옷)도 셈
 const me=gl.getExtension('WEBGL_multi_draw'),mo={};if(me)for(const [n,f] of [['multiDrawElementsWEBGL',(m,c,co,t,o,oo,k)=>{for(let i=0;i<k;i++)add(m,c[co+i],1)}],['multiDrawArraysWEBGL',(m,f,fo,c,co,k)=>{for(let i=0;i<k;i++)add(m,c[co+i],1)}],['multiDrawElementsInstancedWEBGL',(m,c,co,t,o,oo,q,qo,k)=>{for(let i=0;i<k;i++)add(m,c[co+i],q[qo+i])}],['multiDrawArraysInstancedWEBGL',(m,f,fo,c,co,q,qo,k)=>{for(let i=0;i<k;i++)add(m,c[co+i],q[qo+i])}]]){mo[n]=me[n];me[n]=function(...a){f(...a);cur+='';return mo[n].apply(me,a)}}
 const rb=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,ob,gr){const names=[];for(let q=ob;q&&names.length<3;q=q.parent)if(q.name)names.push(String(q.name).slice(0,28));cur=(names.reverse().join(' > ')||'(이름 없음)')+' ['+(m.name||m.type)+(ob.isInstancedMesh?' ×'+ob.count:'')+']';try{return rb.call(this,c,s,g,m,ob,gr)}finally{cur='(그 밖)'}}
 let n=0;const d0=drawB5;drawB5=function(x){n++;return d0(x)}
 for(let i=0;i<30&&(i<4||n<1);i++){dirty=true;b5Time=9.91;await boot.frame();if(i>3)await new Promise(q=>setTimeout(q,300))}   // 7층처럼 첫 몇 장을 건너뛰는 층은 그려질 때까지
 if(SETTLE){   // 붙박이 그림을 거듭 다시 그려 크기별 벌·가려진 것 빼기가 다 끝난 뒤 한 장만 셈
  const u0=Mesh45.use;Mesh45.use=function(){const r=u0.apply(this,arguments);for(const k in Mesh45.stats.list)why[k]=Mesh45.stats.list[k].map(Math.round);return r}
  for(let i=0,ok=0;i<60&&ok<3;i++){window.B5?.pose?.(readPose(),true);dirty=true;b5Time=9.91;await boot.frame();await new Promise(q=>setTimeout(q,900));ok=!Mesh45.waiting&&!window.FloorPerf37?.stats?.pending?ok+1:0}
  Mesh45.use=u0;const seen=new Set();for(const root of [window.B5?.C?.scene,window.B5?.scene])root?.traverse?.(o=>{const g=o.geometry,a=g?.attributes?.position;if(!o.isMesh||!a||seen.has(o)||g.isInstancedBufferGeometry||(g.index?.count||a.count)<60000)return;seen.add(o);const d=a.isInterleavedBufferAttribute?a.data:a;kinds.push([o.name,'엮음 '+!!a.isInterleavedBufferAttribute,'배열 '+(d.array?.length||0),'차례 '+(g.index?.array?.length||0),'판 '+d.version+'/'+g.index?.version,'비침 '+o.material.transparent,'묶음 '+g.groups.length,'그릴 '+g.drawRange.count])})
  for(const k in T)delete T[k];n=0;window.B5?.pose?.(readPose(),true);/* 붙박이 그림도 새로 그리게 */for(let i=0;i<30&&n<1;i++){dirty=true;b5Time=9.91;await boot.frame()}}
 drawB5=d0;n=Math.max(1,n)
 R.renderBufferDirect=rb;for(const n in o){if(n.startsWith('own'))gl[n.slice(3)]=o[n];else G[n]=o[n]}
 if(me)for(const n in mo)delete me[n]
 const q=state.b5||{},rows=Object.entries(T).map(([k,v])=>[k,Math.round(v[0]/n),Math.round(v[1]/n)]).sort((a,b)=>b[1]-a[1])
 return {people:ppl,frames:n,status:{tri:(q.base?.triangles||0)+(q.moving?.triangles||0),calls:(q.base?.calls||0)+(q.moving?.calls||0)},sum:rows.reduce((s,r)=>s+r[1],0),draws:rows.reduce((s,r)=>s+r[2],0),geo:R.info.memory.geometries,tex:R.info.memory.textures,rows:rows.slice(0,400),mesh45:why,kinds,perf:window.FloorPerf37?.stats}}'''.replace('SETTLE','true' if os.environ.get('SETTLE') else 'false')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=float(os.environ.get('DPR','1')));p.set_default_timeout(400000)
    p.goto(f'http://127.0.0.1:{port}/{d}/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(3000)
    out_=f.startswith('OUT');p.evaluate('()=>{if(window.Day33)Day33.paused=true}')
    if out_:
      p.wait_for_timeout(9000);k=float(f.split(':')[1]) if ':' in f else 1
      if k!=1:p.evaluate('k=>{finishInertia();armed=false;view=-2;const a=readPose();a[5]*=k;setPose(a);dirty=true}',k);p.wait_for_timeout(4000)
      js=JS.replace("drawB5","draw").replace("const q=state.b5||{}","const q={base:state.base?.calls?state.base:state.refresh,moving:state.moving}")
    else:p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(9000);js=JS
    r=p.evaluate(js);r['pose']=p.evaluate('()=>readPose()');res[f]=r;print(f,d,'사람',r['people'],'세모(상태줄)',r['status'],'센 세모',r['sum'],'그리기',r['draws'],flush=True)
    for k,v in sorted((r.get('mesh45') or {}).items(),key=lambda x:-x[1][0])[:25]:print('    벌',k,v,flush=True)
    for k in r.get('kinds') or []:print('    꼴',k,flush=True)
    for row in r['rows'][:40 if out_ else 25]:print('   ',row[1],row[2],row[0],flush=True)
    p.close()
  b.close()
json.dump(res,open(f"{out}/세모_{d}_{'_'.join(sys.argv[2:]).replace(':','x')}{os.environ.get('TAG','')}.json",'w'),ensure_ascii=False,indent=1)
