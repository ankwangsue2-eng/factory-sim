// 안 올린 판을 진짜 PC 에서 재기(12/30): 라이브 a27 과 같은 출처의 가벼운 쪽(…/lab/gpt/a27/packs/versions.js)을 연 뒤, 이 글을 받아 돌리면
// 그 커밋의 index.html 로 다시 쓰고 바뀐 묶음만 raw 에서 받아 바꿔 끼움. 창이 숨겨져 rAF 가 묶여도 대신 돌림(shim).
// (0,eval)(await (await fetch('https://raw.githubusercontent.com/ankwangsue2-eng/factory-sim/<커밋>/tools/pc_overlay.js')).text()); await PCO('<커밋>',['gpu46.js',…],'&gpu47=1')
window.PCO=async(sha,files,more='')=>{
 const raw='https://raw.githubusercontent.com/ankwangsue2-eng/factory-sim/'+sha+'/lab/gpt/a26/',map={}
 const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r.text()}
 await Promise.all(files.map(async f=>{map[f]=URL.createObjectURL(new Blob([await get(raw+'packs/'+f)],{type:'text/javascript'}))}))
 const swap=u=>{const m=/(?:^|\/)packs\/([^?"'\s]+\.(?:json|js))/.exec(String(u));return m&&map[m[1]]||u}
 let html=await get(raw+'index.html')
 const head=`<script>(${(M)=>{
  const files=M,swap=u=>{const m=/(?:^|\/)packs\/([^?"'\s]+\.(?:json|js))/.exec(String(u));return m&&files[m[1]]||u};window.__swapped=[]
  const d=Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype,'src')
  Object.defineProperty(HTMLScriptElement.prototype,'src',{configurable:true,get:d.get,set(v){const s=swap(v);if(s!==v)__swapped.push(String(v));d.set.call(this,s)}})
  const w=document.write.bind(document);document.write=(...a)=>w(...a.map(s=>String(s).replace(/src="([^"]+)"/g,(q,u)=>{const s2=swap(u);if(s2!==u)__swapped.push(u);return 'src="'+s2+'"'})))
  const W=window.Worker;window.Worker=function(u,o){return new W(swap(u),o)}
  const F=window.fetch.bind(window);window.fetch=(u,o)=>o?.method==='HEAD'?Promise.reject(Error('재는 중에는 새 판 확인 안 함')):F(typeof u==='string'?swap(u):u,o)
  const tk=new Worker(URL.createObjectURL(new Blob(['let m=new Map;onmessage=e=>{const[i,d]=e.data;if(d<0){clearTimeout(m.get(i));m.delete(i)}else m.set(i,setTimeout(()=>{m.delete(i);postMessage(i)},d))}'],{type:'text/javascript'}))),tm=new Map;let ti=5e6;tk.onmessage=e=>{const f=tm.get(e.data);if(f){tm.delete(e.data);f()}}
  const cT=window.clearTimeout.bind(window);window.setTimeout=(f,d=0,...a)=>{const i=++ti;tm.set(i,()=>typeof f==='function'?f(...a):(0,eval)(f));tk.postMessage([i,Math.max(0,+d||0)]);return i};window.clearTimeout=i=>{if(tm.delete(i))tk.postMessage([i,-1]);else cT(i)}
  let q=new Map,id=1e6,last=0,sync=null;const S=window.__shim={log:[]};window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i)
  const pump=()=>{const t=performance.now(),g=window.R6Health&&R6Health.gl
   if(sync&&g&&!g.isContextLost()){if(g.clientWaitSync(sync,0,0)===g.TIMEOUT_EXPIRED)return void setTimeout(pump,1);g.deleteSync(sync);sync=null;S.gpu=t-S.sent}
   if(t-last>=15.6&&q.size){const gap=t-last;last=t;const a=[...q.values()];q.clear();for(const f of a)try{f(t)}catch(e){console.error(e)}const e=performance.now();S.log.push([Math.round(t),+gap.toFixed(1),+(e-t).toFixed(1)]);if(S.log.length>20000)S.log.splice(0,10000);if(g&&!g.isContextLost()){sync=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();S.sent=e}}
   setTimeout(pump,1)};pump()
 }})(${JSON.stringify(map)})<\/script>`
 const a='<meta charset="utf-8">';html=html.replace(a,()=>a+head)
 history.replaceState(null,'',location.pathname.replace(/\/packs\/.*$/,'/')+'?people=1&carfine=1'+more)
 document.open();document.write(html);document.close();return Object.keys(map)
}
// 층 한 장 재기: await PCF('4F')  → 넓게·가까이·돌릴 때 CPU·간격(가운뎃값/95%)
window.PCFsrc=async(k,near=22)=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length*p)]||0},st=()=>{const L=__shim.log;return ['장',L.length,'CPU',q(L.map(x=>x[2]),.5),q(L.map(x=>x[2]),.95),'간격',q(L.map(x=>x[1]),.5)].join(' ')}
 const t=performance.now();if(window.activeKeyPCF!==k)await enterFloor(k);const o={층:k,연:+((performance.now()-t)/1000).toFixed(2)};await w(6000);const p0=readPose().slice()
 const go=async f=>{__shim.log.length=0;const T=performance.now();while(performance.now()-T<3500){f&&f();await w(8)}return st()}
 o.넓게=await go();o.돌림=await go(()=>{const p=readPose().slice();p[3]+=.01;setPose(p);dirty=true});const p=p0.slice();p[5]=near;setPose(p);dirty=true;await w(4000);o.가까이=await go();o.가까이돌림=await go(()=>{const p=readPose().slice();p[3]+=.01;setPose(p);dirty=true});setPose(p0);dirty=true;return JSON.stringify(o)}
window.PCS=()=>{if(window.__shim)return;let q=new Map,id=1e6,last=0;const S=window.__shim={log:[]};window.requestAnimationFrame=f=>{q.set(++id,f);return id};const C=cancelAnimationFrame.bind(window);window.cancelAnimationFrame=i=>{if(!q.delete(i))C(i)};const pump=()=>{const t=performance.now();if(t-last>=15.6&&q.size){const gap=t-last;last=t;const a=[...q.values()];q.clear();for(const f of a)try{f(t)}catch(e){console.error(e)}S.log.push([Math.round(t),+gap.toFixed(1),+(performance.now()-t).toFixed(1)])}setTimeout(pump,1)};pump()}

// 여는 시간 한 번에: await PCT('<커밋>',['gpu46.js',…],['1F',…]) 를 부르고 window.__r 를 기다림(__o = 바깥)
window.PCT=async(sha,files,keys,more='',rest=4000)=>{const tool=await (await fetch('https://raw.githubusercontent.com/ankwangsue2-eng/factory-sim/'+sha+'/tools/pc_time.js')).text();await PCO(sha,files,more);window.__r=null;window.__err=[];addEventListener('error',e=>__err.push(String(e.message).slice(0,150)));(async()=>{while(!(window.boot&&boot.stats.fullMs&&window.ready))await new Promise(r=>setTimeout(r,50));await ready;(0,eval)(tool);window.__o=T3.out();window.__r=await T3.run(keys,rest)})().catch(e=>window.__r='오류 '+e)}
// 한 장 재기(카드 시간까지): await PCG(sha,files,['4F',…]) 뒤 __r 기다림. 값 = CPU 가운데/95 · 카드 가운데/95
window.PCG=async(sha,files,keys,more='')=>{await PCO(sha,files,more);window.__r=null;(async()=>{while(!(window.boot&&boot.stats.fullMs&&window.ready))await new Promise(r=>setTimeout(r,50));await ready
 const g=R6Health.gl,X=g.getExtension('EXT_disjoint_timer_query_webgl2'),w=ms=>new Promise(r=>setTimeout(r,ms)),q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length*p)].toFixed(0):'-'}
 let gp=[],live=[],busy=0;const r0=window.requestAnimationFrame;window.requestAnimationFrame=f=>r0(t=>{if(busy)return f(t);busy=1;const Q=g.createQuery();g.beginQuery(X.TIME_ELAPSED_EXT,Q);try{f(t)}finally{g.endQuery(X.TIME_ELAPSED_EXT);busy=0;live.push(Q)}for(let i=live.length-1;i>=0;i--)if(g.getQueryParameter(live[i],g.QUERY_RESULT_AVAILABLE)){gp.push(g.getQueryParameter(live[i],g.QUERY_RESULT)/1e6);g.deleteQuery(live[i]);live.splice(i,1)}})
 const go=async f=>{gp=[];__shim.log.length=0;const T=performance.now();while(performance.now()-T<3500){f&&f();await w(8)}const c=__shim.log.map(x=>x[2]);return q(c,.5)+'/'+q(c,.95)+' · '+q(gp,.5)+'/'+q(gp,.95)},turn=()=>{const p=readPose().slice();p[3]+=.01;setPose(p);dirty=true},out=[]
 for(const k of keys){await enterFloor(k);await w(7000);const p0=readPose().slice(),o=[k,'넓게',await go(),'돌림',await go(turn)];const p=p0.slice();p[5]=22;setPose(p);dirty=true;await w(3000);o.push('가까이',await go(),'가까이돌림',await go(turn));setPose(p0);dirty=true;out.push(o.join(' '))}
 window.__r=out.join('\n')})().catch(e=>window.__r='오류 '+e)}
// 밖→층 멈춤 되풀이: await PCH(sha,files,몇 번) 뒤 __r. 붙든 까닭(GPU46.stats.waits)도
window.PCH=async(sha,files,n=20,more='')=>{await PCO(sha,files,more);window.__r=null;window.__z=[];(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));while(!(window.boot&&boot.stats.fullMs&&window.ready))await w(50);await ready;let bad=0
 for(let r=0;r<n;r++){const k=['1F','1F','4F','1F','2F','6F'][r%6];await enterFloor('6F');await w(1200);const p=readPose().slice();p[5]=22;setPose(p);dirty=true;await w(2000);await enterFloor('2F');await w(800);paused=true;await w(1500);paused=false;await w(1500);leaveB5();await w(3000);await enterFloor(k);const t=performance.now();let c=People6.live?.sim?.clock||0,at=t,worst=0;while(performance.now()-t<6000){await w(60);const d=People6.live?.sim?.clock||0;if(d!==c){worst=Math.max(worst,performance.now()-at);c=d;at=performance.now()}}worst=Math.max(worst,performance.now()-at);if(worst>1000)bad++;__z.push(k+' '+Math.round(worst))}
 window.__r=[bad+'/'+n+' 번 1초 넘게 멈춤',__z.join(', '),JSON.stringify(GPU46.stats.waits||0).slice(0,3500),JSON.stringify([window.Link46?.stats,Shade47.stats.made,Shade47.stats.left,GPU46.stats.last]).slice(0,900)]})().catch(e=>window.__r='오류 '+e)}
// 사람 시계가 진짜 시간과 같은지(1.00 이어야 함): await PCK(sha,files,['2F',…]) 뒤 __r
window.PCK=async(sha,files,keys,more='',sec=12)=>{await PCO(sha,files,more);window.__r=null;const out=window.__z=[];(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));while(!(window.boot&&boot.stats.fullMs&&window.ready))await w(50);await ready
 const C=()=>People6.live?.sim?.clock||0,edge=async()=>{const c=C();while(C()===c)await w(3);return [performance.now(),C()]},rate=async(s,f)=>{const S=()=>new Map((People6.live.sim.active||[]).map(a=>[a.id,[a.rx,a.ry]]));const [t0,c0]=await edge(),a=S();__shim.log.length=0;while(performance.now()-t0<s*1000){f&&f();await w(8)}const [t1,c1]=await edge(),b=S(),T=(t1-t0)/1000;return ((c1-c0)/T).toFixed(3)+'('+Math.round(__shim.log.length/T)+'장)'},turn=()=>{const p=readPose().slice();p[3]+=.004;setPose(p);dirty=true}
 for(const k of keys){await enterFloor(k);const o=[k,'막 들어와',await rate(4)];await w(3000);const p0=readPose().slice();o.push('넓게',await rate(sec),'돌림',await rate(sec/2,turn));const p=p0.slice();p[5]=22;setPose(p);dirty=true;await w(2500);o.push('가까이',await rate(sec),'가까이돌림',await rate(sec/2,turn));setPose(p0);dirty=true;out.push(o.join(' '))}window.__r=out})().catch(e=>window.__r='오류 '+(e.stack||e))}
