# 층을 열고 셰이더(그림 규칙)가 못 만들어진 것을 이름과 까닭까지 적음: python3 tools/prog_err.py 17F 16F …
import sys,os
from playwright.sync_api import sync_playwright
seen=set()
with sync_playwright() as w:
  os.makedirs('out',exist_ok=True)
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  p=b.new_page(viewport={'width':300,'height':500});p.set_default_timeout(280000)
  def c(m):
    t=m.text
    if 'program not valid' in t:t='program not valid'
    if t in seen:return
    seen.add(t)
    if m.type in('error','warning') or 'LINK' in t:print('C',t[:1500],flush=True)
  p.on('console',c);p.on('pageerror',lambda e:print('E',str(e)[:300],flush=True))
  p.add_init_script("""(()=>{const P=WebGL2RenderingContext.prototype,L=P.linkProgram,U=P.useProgram,A=P.attachShader;const sh=new WeakMap,bad=new Set;P.attachShader=function(p,s){(sh.get(p)||sh.set(p,[]).get(p)).push(s);return A.call(this,p,s)};
  P.useProgram=function(p){if(p&&!p.__ok){if(this.getProgramParameter(p,this.LINK_STATUS))p.__ok=1;else if(!bad.has(p)){bad.add(p);const o=[this.getProgramInfoLog(p)];for(const s of sh.get(p)||[]){const q=this.getShaderInfoLog(s);if(q){const n=+(q.match(/0:(\\d+)/)||[])[1],l=(this.getShaderSource(s)||'').split('\\n');o.push(q.slice(0,300),l.slice(Math.max(0,n-3),n+2).join('\\n'));const nm=(this.getShaderSource(s).match(/#define SHADER_NAME (.*)/)||[])[1];o.push('이름 '+nm)}else{o.push('이름 '+(this.getShaderSource(s).match(/#define SHADER_NAME (.*)/)||[])[1])}}console.warn('LINK '+o.join(' || '))}}return U.call(this,p)}})()""")
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  for f in sys.argv[1:]:
    print('==',f,flush=True)
    if f!='OUT':p.evaluate('async k=>{await enterFloor(k)}',f)
    p.wait_for_timeout(12000)
  b.close()
