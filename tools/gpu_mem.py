# 그래픽카드에 올라간 양(살아 있는 버퍼·그림·화면판)을 한 창에서 이어 옮기며 셈: PT=8981 python3 tools/gpu_mem.py 7F 7F:zoom 1F 5F B1 OUT   (OUT = 바깥, :zoom = 크게 확대). D=a26pre 로 다른 판, 물건 이름마다 묶어 큰 순서로
# 걸음마다: 지금 양, 옮기는 동안의 꼭대기(peak), 한 장 사이에 가장 많이 올린 양(burst)과 그때 멈춘 시간, 3초 넘게 안 그린 것(놀고 있는 것)을 이름·올린 때(층)와 함께
import sys,os,json
from playwright.sync_api import sync_playwright
JS='''(()=>{const P=WebGL2RenderingContext.prototype,M=window.GPUM={buf:new Map,tex:new Map,rb:new Map,peak:0,cur:0};const bb=new WeakMap,tb=new WeakMap;
const gl2=new WeakMap,st=g=>{let s=gl2.get(g);if(!s)gl2.set(g,s={b:{},vao:null,ve:new Map,t:{},u:0,rb:null});return s};
const tag=()=>{const l=(new Error).stack.split('\\n').slice(3).map(x=>(x.match(/([\\w.-]+\\.js|index\\.html)[^:]*:(\\d+)/)||[]).slice(1).join(':')).filter(x=>x&&!/three|index\\.html:16\\d/.test(x));return l[0]||''};
const who=()=>{const o=window.__at45;if(!o)return '';const n=[];for(let q=o;q&&n.length<2;q=q.parent)if(q.name)n.push(String(q.name).slice(0,30));return n.reverse().join(' > ')||o.type};
const iv=setInterval(()=>{const T=window.THREE;if(!T||!T.Mesh||!T.Sprite)return;clearInterval(iv);for(const [C,k] of [[T.Mesh,'isMesh'],[T.LineSegments,'isLineSegments'],[T.Line,'isLine'],[T.Points,'isPoints']])Object.defineProperty(C.prototype,k,{configurable:true,get(){window.__at45=this;return true},set(){}})},1);
M.up=0;M.bursts=[];const at=()=>{try{return loadingFloor?'→'+activeKey:lower?activeKey:'OUT'}catch(e){return '시작'}};const add=(m,k,n,info)=>{const p=m.get(k),own=p?.own||who();const o=p?.n||0;M.up+=Math.max(0,n-(info===p?.info&&p?.n<n?p.n:0));M.cur+=n-o;M.peak=Math.max(M.peak,M.cur);m.set(k,{n,info,own,born:p?.born||at(),use:performance.now()});},del=(m,k)=>{const o=m.get(k);if(o){M.cur-=o.n;m.delete(k)}};
const w=(n,f)=>{const o=P[n];if(o)P[n]=function(...a){const r=o.apply(this,a);try{f(this,a,r)}catch(e){}return r}};
let last=performance.now();const beat=()=>{const n=performance.now();if(M.up>2e6||n-last>400)M.bursts.push([Math.round(n-last),+(M.up/1e6).toFixed(1),at()]);M.up=0;last=n;requestAnimationFrame(beat)};requestAnimationFrame(beat);
const vb=new WeakMap;w('vertexAttribPointer',(g)=>{const s=st(g);if(s.vao){let q=vb.get(s.vao);if(!q)vb.set(s.vao,q=new Set);if(q.size<40)q.add(s.b[34962])}});w('vertexAttribIPointer',(g)=>{const s=st(g);if(s.vao){let q=vb.get(s.vao);if(!q)vb.set(s.vao,q=new Set);if(q.size<40)q.add(s.b[34962])}});
const seen=g=>{const s=st(g),n=performance.now(),q=vb.get(s.vao);if(q)for(const b of q){const v=M.buf.get(b);if(v)v.use=n}const e=M.buf.get(s.ve.get(s.vao));if(e)e.use=n;for(const k in s.t){const v=M.tex.get(s.t[k]);if(v)v.use=n}};
for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])w(n,seen);{const ge=P.getExtension;P.getExtension=function(n){const x=ge.call(this,n);if(x&&n==='WEBGL_multi_draw'&&!x.hooked){x.hooked=1;const g=this;for(const k of ['multiDrawElementsWEBGL','multiDrawElementsInstancedWEBGL','multiDrawArraysWEBGL']){const o=x[k];x[k]=function(...a){const r=o.apply(x,a);seen(g);return r}}}return x}}
w('bindVertexArray',(g,[v])=>{st(g).vao=v});w('bindBuffer',(g,[t,b])=>{const s=st(g);if(t===34963){s.ve.set(s.vao,b)}else s.b[t]=b});
w('bufferData',(g,[t,d,u,off,len])=>{const s=st(g),b=t===34963?s.ve.get(s.vao):s.b[t];if(b)add(M.buf,b,typeof d==='number'?d:len?len*(d.BYTES_PER_ELEMENT||1):d.byteLength,t===34963?'index':'vertex')});
w('deleteBuffer',(g,[b])=>del(M.buf,b));w('activeTexture',(g,[u])=>{st(g).u=u});w('bindTexture',(g,[t,x])=>{const s=st(g);s.t[s.u+'/'+t]=x;const v=x&&M.tex.get(x);if(v)v.use=performance.now()});
const BPP={6408:4,32856:4,35907:4,34842:8,34836:16,33325:2,33326:4,33328:8,35898:4,33189:2,33190:4,36012:4,35056:4,36208:16,36226:16,33321:1,33323:2,6402:4,36220:8,36214:8,34041:4,6407:3,32849:3,35905:4};
const cur=(g,t)=>{const s=st(g);return s.t[s.u+'/'+(t>=34069&&t<=34074?34067:t)]};
const T=(g,t,lv,f,W,H,D=1)=>{const x=cur(g,t);if(!x)return;const n=W*H*D*(BPP[f]||4);const o=M.tex.get(x),L=o?.L||{};L[t+'/'+lv]=n;const s=Object.values(L).reduce((a,b)=>a+b,0);add(M.tex,x,s,(lv?o?.info:W+'x'+H+(D>1?'x'+D:'')+' f'+f));M.tex.get(x).L=L};
w('texImage2D',(g,a)=>{if(a.length>=9)T(g,a[0],a[1],a[2],a[3],a[4]);else{const s=a[5]||{};T(g,a[0],a[1],a[2],s.videoWidth||s.width||0,s.videoHeight||s.height||0)}});
w('texStorage2D',(g,[t,lv,f,W,H])=>{const x=cur(g,t);let n=0;for(let i=0;i<lv;i++)n+=Math.max(1,W>>i)*Math.max(1,H>>i)*(BPP[f]||4)*(t===34067?6:1);if(x){add(M.tex,x,n,W+'x'+H+' f'+f);M.tex.get(x).L={s:n}}});
w('texImage3D',(g,[t,lv,f,W,H,D])=>T(g,t,lv,f,W,H,D));
w('generateMipmap',(g,[t])=>{const x=cur(g,t),o=x&&M.tex.get(x);if(o&&o.L&&!o.mip){o.mip=1;const b=o.L[t+'/0']||0;o.L.mip=b/3;add(M.tex,x,Object.values(o.L).reduce((a,b)=>a+b,0),o.info);const q=M.tex.get(x);q.L=o.L;q.mip=1;q.born=o.born}});
w('deleteTexture',(g,[x])=>del(M.tex,x));w('bindRenderbuffer',(g,[t,r])=>{st(g).rb=r});
w('renderbufferStorageMultisample',(g,[t,s,f,W,H])=>add(M.rb,st(g).rb,W*H*(BPP[f]||4)*Math.max(1,s),W+'x'+H+' s'+s));w('renderbufferStorage',(g,[t,f,W,H])=>add(M.rb,st(g).rb,W*H*(BPP[f]||4),W+'x'+H));w('deleteRenderbuffer',(g,[r])=>del(M.rb,r));
M.sum=()=>{const S=m=>[...m.values()].reduce((a,b)=>a+b.n,0)/1e6,top=(m,k)=>[...m.values()].sort((a,b)=>b.n-a.n).slice(0,k).map(v=>(v.n/1e6).toFixed(1)+' '+v.info);const by=(m,k)=>{const G={};for(const v of m.values()){const q=G[v.own+(m===M.buf?'':' '+v.info)]??=[0,0,0];q[0]+=v.n;q[1]++;if(v.info==='index')q[2]+=v.n}return Object.entries(G).sort((a,b)=>b[1][0]-a[1][0]).slice(0,k).map(([k,v])=>(v[0]/1e6).toFixed(1)+' MB ('+v[1]+'개'+(v[2]?', 차례 '+(v[2]/1e6).toFixed(1):'')+') '+k)};let ix=0;for(const v of M.buf.values())if(v.info==='index')ix+=v.n/1e6;const now=performance.now(),IG={};let idle=0;for(const [m,z] of [[M.buf,'버퍼'],[M.tex,'그림']])for(const v of m.values())if(now-v.use>3000){idle+=v.n;const q=IG[z+' '+v.own+(z==='그림'?' '+v.info:'')+' ['+v.born+']']??=[0,0];q[0]+=v.n;q[1]++}const top3=Object.entries(IG).sort((a,b)=>b[1][0]-a[1][0]).slice(0,34).map(([k,v])=>(v[0]/1e6).toFixed(1)+' MB ('+v[1]+'개) '+k);const bu=M.bursts.sort((a,b)=>b[1]-a[1]).slice(0,4).concat(M.bursts.sort((a,b)=>b[0]-a[0]).slice(0,4));M.bursts=[];return {topidle:top3,idle:+(idle/1e6).toFixed(0),bursts:bu,all:+(M.cur/1e6).toFixed(0),peak:+(M.peak/1e6).toFixed(0),buf:+S(M.buf).toFixed(0),index:+ix.toFixed(0),nbuf:M.buf.size,tex:+S(M.tex).toFixed(0),ntex:M.tex.size,rb:+S(M.rb).toFixed(0),topbuf:by(M.buf,26),toptex:by(M.tex,22),toprb:top(M.rb,6)}}})()'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=float(os.environ.get('DPR','1')));p.set_default_timeout(280000);p.on('pageerror',lambda e:print('E',str(e)[:200],flush=True));p.add_init_script(JS)
  GO=0
  p.goto('http://127.0.0.1:'+os.environ.get('PT','8977')+'/'+os.environ.get('D','a26')+'/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(15000)
  p.evaluate('()=>{const g=R.getContext();window.__gl=g}')
  for a in ['OUT']+sys.argv[1:]:
    f,_,how=a.partition(':');p.evaluate('()=>{GPUM.peak=GPUM.cur;GPUM.bursts=[]}') if a!='OUT' or GO else None;t=__import__('time').time()
    if f=='OUT':p.evaluate('()=>{if(lower)leaveB5()}')
    else:p.evaluate('async k=>{await enterFloor(k)}',f)
    sec=__import__('time').time()-t
    if how=='zoom':p.evaluate('()=>{finishInertia();armed=false;const q=readPose();q[5]*=.12;setPose(q);window.__mv=setInterval(()=>{dirty=true},30);setTimeout(()=>clearInterval(__mv),12000)}')
    if GO or f!='OUT':p.wait_for_timeout(int(os.environ.get('WAIT','14000')))
    GO=1
    r=p.evaluate('()=>GPUM.sum()');print(a,'여는 초 %.1f'%sec,"쪽 크기",p.evaluate("()=>(innerHeight*devicePixelRatio/readPose()[5]).toFixed(1)+' 점/m'"),json.dumps({k:v for k,v in r.items() if not k.startswith('top')},ensure_ascii=False),'나누어 올림',p.evaluate('()=>window.GPU46?JSON.stringify(GPU46.stats):""'),'JS',p.evaluate('()=>Math.round(performance.memory.usedJSHeapSize/1e6)'),'끊김' if p.evaluate('()=>R6Health.lost||R6Health.stopped') else '');[print('   ',t,x) for t,k in (('버퍼','topbuf'),('그림','toptex'),('화면판','toprb'),('  노는 것','topidle')) for x in r[k]];sys.stdout.flush()
  b.close()
