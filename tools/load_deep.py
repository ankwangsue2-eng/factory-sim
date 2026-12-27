"""층 뜨는 시간 깊이 보기: python3 tools/load_deep.py <나올 폴더> <층…>
층마다 새로 들어가 단계별 초 · 함수별 '제 몫'과 '속까지 다 더한' 초(CPU 기록) · 다 뜬 뒤 모형 지문(도형·재질·그림 판)을 적음.
지문이 전·후 같으면 같은 모형. 지문은 사람·시계 때문에 바뀌는 것(움직이는 사람 묶음)을 빼고 셈. 컴퓨터 값이라 폰 초와 다름 — 전·후 견주기용. SHOT=1 이면 2각도 사진(사람·시계 멈춤)도 찍음"""
import sys,os,json,time
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');res={}
FP='''async()=>{
 const H=()=>{let a=0x811c9dc5,b=0x9e3779b9;return{u8(x){for(let i=0;i<x.length;i++){a=Math.imul(a^x[i],16777619);b=Math.imul(b+x[i]^a>>>7,2246822519)}},s(t){this.u8(new TextEncoder().encode(t))},get v(){return(a>>>0).toString(16)+(b>>>0).toString(16)}}}
 const seen=new Map(),bytes=x=>new Uint8Array(x.buffer,x.byteOffset,x.byteLength)
 const arr=x=>{if(!x)return'-';const A=x.array||x.data?.array;if(!A)return'?';if(seen.has(A))return seen.get(A);const h=H();h.u8(bytes(A));const v=A.constructor.name+A.length+':'+h.v;seen.set(A,v);return v}
 const tex=t=>{if(!t)return'-';const k=t.uuid;if(seen.has(k))return seen.get(k);const i=t.image;let v='t'+[t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.encoding,t.anisotropy,t.flipY,t.offset?.toArray(),t.repeat?.toArray()]+(i?.width||0)+'x'+(i?.height||0)
  try{const h=H();if(i?.data)h.u8(bytes(i.data));else if(i&&i.getContext){const g=i.getContext('2d');if(g)h.u8(g.getImageData(0,0,i.width,i.height).data)}v+=h.v}catch(e){v+='e'}seen.set(k,v);return v}
 const val=u=>u==null?'-':u.isTexture?tex(u):u.toArray?u.toArray().map(x=>+x.toFixed(6)).join():Array.isArray(u)?u.map(val).join('|'):ArrayBuffer.isView(u)?arr({array:u}):typeof u==='object'?'o':typeof u==='number'?+u.toFixed(6):u
 const mat=m=>{if(!m)return'-';const k='m'+m.uuid;if(seen.has(k))return seen.get(k);const o=[m.type,m.name,m.side,m.transparent,m.opacity,m.depthWrite,m.depthTest,m.alphaTest,m.blending,m.vertexColors,m.polygonOffset,m.polygonOffsetFactor,m.color?.getHex(),m.emissive?.getHex(),m.specular?.getHex(),m.shininess,m.roughness,m.metalness,m.visible]
  for(const n of ['map','alphaMap','lightMap','aoMap','emissiveMap','normalMap','envMap'])o.push(tex(m[n]));if(m.uniforms)for(const n in m.uniforms)if(!/time|light|clock|mpp|ray|eye|sun/i.test(n))o.push(n+val(m.uniforms[n].value));o.push(m.vertexShader?.length,m.fragmentShader?.length);const h=H();h.s(o.join(';'));seen.set(k,h.v);return h.v}
 const L=[];let tri=0
 B5.C.scene.updateMatrixWorld(true)
 B5.C.scene.traverse(o=>{let up=o;while(up){if(/people|crowd|사람|손님|actors/i.test(up.name||''))return;up=up.parent}
  if(!o.geometry){if(o.isLight)L.push('L'+o.type+o.color.getHex());return}
  const g=o.geometry,p=[o.type,(o.name||'').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g,'#'),o.renderOrder,o.matrixWorld.elements.map(x=>+x.toFixed(5)).join(),o.count??'',arr(g.index),g.drawRange.start+'/'+g.drawRange.count,g.instanceCount??'']
  for(const n of Object.keys(g.attributes).sort())p.push(n+g.attributes[n].itemSize+(g.attributes[n].normalized?'n':'')+arr(g.attributes[n]))
  p.push(arr(o.instanceMatrix),arr(o.instanceColor),(Array.isArray(o.material)?o.material:[o.material]).map(mat).join('+'))
  tri+=(g.index?.count||g.attributes.position?.count||0)/3*(o.count||1);L.push(p.join('~'))})
 const rows=L.map(s=>{const h=H();h.s(s);return h.v+' '+s.split('~').slice(0,2).join(' ')+' '+s.length}),all=H();all.s(L.join('\\n'));const set=H();set.s([...rows].sort().join('\\n'));return{n:L.length,tri:Math.round(tri),all:all.v,set:set.v,rows}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':200,'height':300});p.set_default_timeout(400000);c=p.context.new_cdp_session(p);errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:200]))
    p.add_init_script('''(()=>{const G=WebGL2RenderingContext.prototype,L=window.__gl=[];let src=new Map();const at=()=>{const a=(new Error().stack||'').split('\\n').map(x=>x.trim().replace(/^at /,'').replace(/\\(?https?:.*\\/([^/?]+)(\\?[^:]*)?:(\\d+):\\d+\\)?/,'$1:$3')).filter(x=>!/index.html:127$|:127$|__gl|<anonymous>:/.test(x));return a.slice(0,4).join(' < ')}
 const ss=G.shaderSource,as=G.attachShader;G.shaderSource=function(o,t){o.__t=t;return ss.call(this,o,t)};G.attachShader=function(p,o){(p.__s||=[]).push(o.__t);return as.call(this,p,o)}
 for(const n of ['getProgramInfoLog','getProgramParameter','texSubImage2D','texImage2D','generateMipmap','bufferData','linkProgram']){const f=G[n];G[n]=function(...a){const t=performance.now(),r=f.apply(this,a),d=performance.now()-t;if(n==='linkProgram'||d>3){const p=a[0];let k='';if(/rogram/.test(n)){k=(/SHADER_NAME (.*)/.exec(p.__s?.[0]||'')||[])[1]+' '+(p.__s||[]).map(x=>x.length).join('/')+' '+(p.__id??=L.n=(L.n||0)+1)}else k=a.map(x=>typeof x==='number'?x:x?.constructor?.name+(x?.width?x.width+'x'+x.height:x?.length||'')).join(',').slice(-60);L.push([n,Math.round(d),Math.round(t),k,at()])}return r}}})()''')
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(5000)
    p.evaluate('''()=>{const W=R6Health.watch.bind(R6Health);window.__m=[];__gl.length=0;R6Health.watch=s=>{__m.push([s,performance.now()]);return W(s)}}''')
    # 바깥을 그리던 것이 그래픽 쪽에 밀려 있으면(소프트웨어 그래픽이라 한 장에 몇 초) 층 첫 그림 올리기가 그것까지 기다려 층 시간이 5초쯤 부풀음 → 다 비우고 잼
    p.evaluate('''async()=>{const g=R.getContext(),b=new Uint8Array(4);for(let i=0;i<2;i++){g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);await new Promise(r=>setTimeout(r,0))}g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)}''')
    c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':1000});c.send('Profiler.start')
    r=p.evaluate('''async k=>{const g=R.getContext(),b=new Uint8Array(4),empty=()=>{const f=g.getParameter(g.FRAMEBUFFER_BINDING);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.FRAMEBUFFER,f)}/* 비우기와 층 열기 사이에 바깥 한 장이 또 끼지 않게 같은 자리에서 바로 엶 */;let t=performance.now();empty();const outside=(performance.now()-t)/1000;t=performance.now();await enterFloor(k);const e=performance.now();empty();return {outside,gpu:(performance.now()-t)/1000,total:(e-t)/1000,t0:t,gl:__gl.slice(),marks:__m.map(([s,x])=>[s,+((x-t)/1000).toFixed(2)])}}''',f)
    P=c.send('Profiler.stop')['profile'];N={n['id']:n for n in P['nodes']};par={}
    for n in P['nodes']:
      for q in n.get('children',[]):par[q]=n['id']
    nm=lambda i:(lambda q:q['functionName']+' '+q['url'].split('/')[-1].split('?')[0]+':'+str(q['lineNumber']+1))(N[i]['callFrame'])
    hit={}
    for i,d in zip(P['samples'],P['timeDeltas']):hit[i]=hit.get(i,0)+d/1e6
    own={};inc={};fil={}
    for i,d in hit.items():
      k=nm(i);own[k]=own.get(k,0)+d;s=set();j=i;ff=None
      while j is not None:
        q=nm(j)
        if q not in s:s.add(q);inc[q]=inc.get(q,0)+d
        u=N[j]['callFrame']['url'].split('/')[-1].split('?')[0]
        if ff is None and u:ff=u
        j=par.get(j)
      fil[ff]=fil.get(ff,0)+d
    top=lambda D,n:[[k,round(v,2)] for k,v in sorted(D.items(),key=lambda x:-x[1])[:n] if v>=.02]
    r['own']=top(own,60);r['inc']=top(inc,160);r['file']=top(fil,30)
    r['fp']=p.evaluate(FP);r['err']=errs
    if os.environ.get('SHOT'):
      import base64
      p.set_viewport_size({'width':900,'height':1200});p.wait_for_timeout(1500)
      for n in (0,1):
        u=p.evaluate('''async i=>{paused=true;if(globalThis.Day33)Day33.paint=()=>{};if(globalThis.Life20)Life20.paint=()=>{};if(i)B5.focus();else B5.home();await new Promise(r=>setTimeout(r,1500));B5.pose(readPose());B5.render(500,true);B5.pose(readPose());B5.render(500,true);return R.domElement.toDataURL('image/png')}''',n)
        open(f'{out}/{f}_{n}.png','wb').write(base64.b64decode(u.split(',')[1]))
    res[f]=r;print(f,round(r['total'],1),'그림까지',round(r['gpu'],1),'바깥 한 장',round(r['outside'],1),r['marks'][-3:],r['fp']['n'],r['fp']['tri'],r['fp']['all'],r['fp']['set'],errs[:2],flush=True);p.close()
    json.dump(r,open(f"{out}/깊이_{f}.json",'w'),ensure_ascii=False,indent=0)
  b.close()
