# 그래픽카드에 올라간 양(살아 있는 버퍼·그림·화면판)을 층마다 셈: PT=8981 python3 tools/gpu_mem.py 7F 1F …   (OUT = 바깥, A:B = 처음 이름표). D=a26pre 로 다른 판, 물건 이름마다 묶어 큰 순서로. 끝에 바깥으로 나와(-) 남은 것도 잼
import sys,os,json
from playwright.sync_api import sync_playwright
JS='''(()=>{const P=WebGL2RenderingContext.prototype,M=window.GPUM={buf:new Map,tex:new Map,rb:new Map,peak:0,cur:0};const bb=new WeakMap,tb=new WeakMap;
const gl2=new WeakMap,st=g=>{let s=gl2.get(g);if(!s)gl2.set(g,s={b:{},vao:null,ve:new Map,t:{},u:0,rb:null});return s};
const tag=()=>{const l=(new Error).stack.split('\\n').slice(3).map(x=>(x.match(/([\\w.-]+\\.js|index\\.html)[^:]*:(\\d+)/)||[]).slice(1).join(':')).filter(x=>x&&!/three|index\\.html:16\\d/.test(x));return l[0]||''};
const who=()=>{const o=window.__at45;if(!o)return '';const n=[];for(let q=o;q&&n.length<2;q=q.parent)if(q.name)n.push(String(q.name).slice(0,30));return n.reverse().join(' > ')||o.type};
const iv=setInterval(()=>{const T=window.THREE;if(!T||!T.Mesh||!T.Sprite)return;clearInterval(iv);for(const [C,k] of [[T.Mesh,'isMesh'],[T.LineSegments,'isLineSegments'],[T.Line,'isLine'],[T.Points,'isPoints']])Object.defineProperty(C.prototype,k,{configurable:true,get(){window.__at45=this;return true},set(){}})},1);
const add=(m,k,n,info)=>{const own=m.get(k)?.own||who();const o=m.get(k)?.n||0;M.cur+=n-o;M.peak=Math.max(M.peak,M.cur);m.set(k,{n,info,own});},del=(m,k)=>{const o=m.get(k);if(o){M.cur-=o.n;m.delete(k)}};
const w=(n,f)=>{const o=P[n];if(o)P[n]=function(...a){const r=o.apply(this,a);try{f(this,a,r)}catch(e){}return r}};
w('bindVertexArray',(g,[v])=>{st(g).vao=v});w('bindBuffer',(g,[t,b])=>{const s=st(g);if(t===34963){s.ve.set(s.vao,b)}else s.b[t]=b});
w('bufferData',(g,[t,d,u,off,len])=>{const s=st(g),b=t===34963?s.ve.get(s.vao):s.b[t];if(b)add(M.buf,b,typeof d==='number'?d:len?len*(d.BYTES_PER_ELEMENT||1):d.byteLength,t===34963?'index':'vertex')});
w('deleteBuffer',(g,[b])=>del(M.buf,b));w('activeTexture',(g,[u])=>{st(g).u=u});w('bindTexture',(g,[t,x])=>{const s=st(g);s.t[s.u+'/'+t]=x});
const BPP={6408:4,32856:4,35907:4,34842:8,34836:16,33325:2,33326:4,33328:8,35898:4,33189:2,33190:4,36012:4,35056:4,36208:16,36226:16,33321:1,33323:2,6402:4,36220:8,36214:8,34041:4,6407:3,32849:3,35905:4};
const cur=(g,t)=>{const s=st(g);return s.t[s.u+'/'+(t>=34069&&t<=34074?34067:t)]};
const T=(g,t,lv,f,W,H,D=1)=>{const x=cur(g,t);if(!x)return;const n=W*H*D*(BPP[f]||4);const o=M.tex.get(x),L=o?.L||{};L[t+'/'+lv]=n;const s=Object.values(L).reduce((a,b)=>a+b,0);add(M.tex,x,s,(lv?o?.info:W+'x'+H+(D>1?'x'+D:'')+' f'+f));M.tex.get(x).L=L};
w('texImage2D',(g,a)=>{if(a.length>=9)T(g,a[0],a[1],a[2],a[3],a[4]);else{const s=a[5]||{};T(g,a[0],a[1],a[2],s.videoWidth||s.width||0,s.videoHeight||s.height||0)}});
w('texStorage2D',(g,[t,lv,f,W,H])=>{const x=cur(g,t);let n=0;for(let i=0;i<lv;i++)n+=Math.max(1,W>>i)*Math.max(1,H>>i)*(BPP[f]||4)*(t===34067?6:1);if(x){add(M.tex,x,n,W+'x'+H+' f'+f);M.tex.get(x).L={s:n}}});
w('texImage3D',(g,[t,lv,f,W,H,D])=>T(g,t,lv,f,W,H,D));
w('generateMipmap',(g,[t])=>{const x=cur(g,t),o=x&&M.tex.get(x);if(o&&o.L&&!o.mip){o.mip=1;const b=o.L[t+'/0']||0;o.L.mip=b/3;add(M.tex,x,Object.values(o.L).reduce((a,b)=>a+b,0),o.info);const q=M.tex.get(x);q.L=o.L;q.mip=1}});
w('deleteTexture',(g,[x])=>del(M.tex,x));w('bindRenderbuffer',(g,[t,r])=>{st(g).rb=r});
w('renderbufferStorageMultisample',(g,[t,s,f,W,H])=>add(M.rb,st(g).rb,W*H*(BPP[f]||4)*Math.max(1,s),W+'x'+H+' s'+s));w('renderbufferStorage',(g,[t,f,W,H])=>add(M.rb,st(g).rb,W*H*(BPP[f]||4),W+'x'+H));w('deleteRenderbuffer',(g,[r])=>del(M.rb,r));
M.sum=()=>{const S=m=>[...m.values()].reduce((a,b)=>a+b.n,0)/1e6,top=(m,k)=>[...m.values()].sort((a,b)=>b.n-a.n).slice(0,k).map(v=>(v.n/1e6).toFixed(1)+' '+v.info);const by=(m,k)=>{const G={};for(const v of m.values()){const q=G[v.own+(m===M.buf?'':' '+v.info)]??=[0,0,0];q[0]+=v.n;q[1]++;if(v.info==='index')q[2]+=v.n}return Object.entries(G).sort((a,b)=>b[1][0]-a[1][0]).slice(0,k).map(([k,v])=>(v[0]/1e6).toFixed(1)+' MB ('+v[1]+'개'+(v[2]?', 차례 '+(v[2]/1e6).toFixed(1):'')+') '+k)};let ix=0;for(const v of M.buf.values())if(v.info==='index')ix+=v.n/1e6;return {all:+(M.cur/1e6).toFixed(0),peak:+(M.peak/1e6).toFixed(0),buf:+S(M.buf).toFixed(0),index:+ix.toFixed(0),nbuf:M.buf.size,tex:+S(M.tex).toFixed(0),ntex:M.tex.size,rb:+S(M.rb).toFixed(0),topbuf:by(M.buf,26),toptex:by(M.tex,22),toprb:top(M.rb,6)}}})()'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=float(os.environ.get('DPR','1')));p.set_default_timeout(280000);p.on('pageerror',lambda e:print('E',str(e)[:200],flush=True));p.add_init_script(JS)
  p.goto('http://127.0.0.1:'+os.environ.get('PT','8977')+'/'+os.environ.get('D','a26')+'/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(15000)
  for f in ['OUT']+sys.argv[1:]:
    if f!='OUT':p.evaluate('async k=>{await enterFloor(k)}',f);p.wait_for_timeout(12000)
    r=p.evaluate('()=>GPUM.sum()');print(f,"쪽 크기",p.evaluate("()=>[(innerHeight*devicePixelRatio/readPose()[5]).toFixed(1)+chr]".replace("chr","\" 점/m\"")),json.dumps({k:v for k,v in r.items() if not k.startswith('top')}),'JS',p.evaluate('()=>Math.round(performance.memory.usedJSHeapSize/1e6)'));[print('   ',t,x) for t,k in (('버퍼','topbuf'),('그림','toptex'),('화면판','toprb')) for x in r[k]];sys.stdout.flush()
  b.close()
