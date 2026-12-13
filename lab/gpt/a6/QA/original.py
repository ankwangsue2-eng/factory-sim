"""Generate the offline original-game viewpoint viewer. Python 3, stdlib only."""
import base64
import json
import math
from pathlib import Path

qa = Path(__file__).resolve().parent
src = qa.parent / 'src' / 'source'
b5 = qa.parent / 'B5' / 'src'

def read(p):
    return p.read_text(encoding='utf-8-sig')

def data(p, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(p.read_bytes()).decode('ascii')

poses = json.loads(read(qa/'reference_pose.json'))
assert len(poses) == 12
lower = {
    'b5': [283.4, 1.85, -24.1, -.82, .51, 10.3],
    'floor': [263.96, 2.8, -85.9, -math.pi/2, .39, 7.5],
    'zone': [299.1, 2.27, -58.9, -.45, .39, 5.2]
}
lines = read(src/'game-index.html').splitlines()
def take(*ranges):
    return '\n'.join('\n'.join(lines[a-1:b]) for a,b in ranges)

setup = take((78,84), (94,98))
ground = take((104,104), (108,108), (154,155))
assert 'OrthographicCamera' in setup and 'grassT' in ground
jyp = read(src/'jyp.js')
path = "im.src='assets/img/onyvere_billboard.jpg'"
assert jyp.count(path) == 1
jyp = jyp.replace(path, "im.src='" + data(src/'onyvere_billboard.jpg','image/jpeg') + "'")
assert '</script' not in jyp.lower()

page = """<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AN’S · 게임 원본</title>
<style>
*{margin:0}html,body{background:#e7edf2;overflow:hidden}canvas{display:block;width:100vw;height:100vh}
#fault{position:fixed;left:5%;top:8%;max-width:86%;padding:1em;background:#fff;color:#612f20;font:16px/1.6 sans-serif;overflow-wrap:anywhere}
.fv{display:none!important}
</style></head><body><canvas id="c"></canvas><output id="fault" hidden></output>
<script>
'use strict';
const originalQuery=new URLSearchParams(location.search);
const originalKey=originalQuery.get('shot')||'westdeck';
const originalPoses=__POSES__, originalB5=__LOWER__;
const originalLower=Object.hasOwn(originalB5,originalKey);
const $=id=>document.getElementById(id);
document.body.dataset.shot=originalKey;
function originalError(e){
  if(document.body.dataset.error)return;
  const note=String(e?.message||e||'렌더링 실패').slice(0,360);
  document.body.dataset.error=note;delete document.body.dataset.ready;
  $('fault').textContent='게임 원본 화면을 열 수 없습니다. '+note;
  $('fault').hidden=false;
}
addEventListener('error',e=>originalError(e.error||e.message||e.target?.src),true);
addEventListener('unhandledrejection',e=>originalError(e.reason));
</script>
<script src="../B5/src/three.js"></script>
<script>
'use strict';
__SETUP__
const ctl={target:new THREE.Vector3(283.4,0,-24.1)};
const G={t:720};
hemi.intensity=.07+.71;
window.SIM={THREE,scene,cam,ctl,R,G,PH:()=> '작업',now:()=>G.t};
if(!originalLower){
__GROUND__
}
function originalPlace(){
  const p=originalPoses[originalKey];
  const [x,y,z,az,el,size]=originalLower?originalB5[originalKey]:[p.x,p.y,p.z,p.az,p.el,p.size];
  cam.zoom=(cam.top-cam.bottom)/size;
  ctl.target.set(x,y+(originalLower?DEPT_FLOORS.B5.y:0),z);
  cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
    .multiplyScalar(Math.hypot(46,50,48)).add(ctl.target);
  cam.lookAt(ctl.target);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
}
function originalModule(file){
  return new Promise((ok,bad)=>{
    const s=document.createElement('script');
    s.onload=ok;s.onerror=()=>bad(Error('원본 모듈 '+file));
    s.src='../'+file+'.js';document.head.appendChild(s);
  })
}
const originalFrame=()=>new Promise(requestAnimationFrame);
const originalDelay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function originalWait(ready,section){
  const start=performance.now();
  while(!ready()){
    if(performance.now()-start>24000)throw Error(section+' 준비 시간 초과');
    await originalFrame();
  }
}
async function originalOutdoor(){
  if(!Object.hasOwn(originalPoses,originalKey))throw Error('시점 이름을 확인해 주세요.');
  window.CARMODELS={};
  originalPlace();
  await originalModule('src/source/jyp_data');
  await originalModule('src/source/dept_yard');
  const script=document.createElement('script');
  script.textContent=$('game-source').textContent;document.head.appendChild(script);
  await document.fonts.ready;
  await originalWait(()=>window.DEPT_YARD?.G?.visible&&window.JYP?.stat?.lod==='near'&&JYP.stat.poster==='ok','사옥');
}
async function originalBasement(){
  window.JYP={root:new THREE.Group()};
  const font=new FontFace('Pretendard','url("__FONT__")',{weight:'100 900'});
  document.fonts.add(font);await font.load();
  for(const name of ['B5','dept_park','dept_pguide','dept_build'])await originalModule('B5/src/game/'+name);
  for(const name of ['floorview','dept'])await originalModule('src/source/'+name);
  await document.fonts.ready;
  FLOORVIEW.step(ctl,cam,[]);DEPT.select(0);FLOORVIEW.step(ctl,cam,[]);
  await originalWait(()=>DEPT.cur==='B5','지하5');
  await originalDelay(200);originalPlace();
  for(let i=0;i<5;i++){FLOORVIEW.step(ctl,cam,[]);await originalDelay(70)}
}
function originalRender(record){
  if(document.body.dataset.error)return;
  originalPlace();R.render(scene,cam);
  if(record&&originalQuery.get('record')==='1'){
    const pic=R.domElement.toDataURL('image/jpeg',.96);
    parent.postMessage({kind:'original',key:originalKey,pic},'*');
  }
  document.body.dataset.ready='1';
}
</script>
<script id="game-source" type="text/plain">__JYP__</script>
<script>
window.referenceReady=(async()=>{
  if(originalLower)await originalBasement();else await originalOutdoor();
  await originalFrame();await originalFrame();
  originalRender(true);
  addEventListener('resize',()=>originalRender(false));
  return document.body.dataset.ready==='1';
})().catch(originalError);
</script></body></html>
"""
for key, value in [('POSES',json.dumps(poses)),('LOWER',json.dumps(lower)),
        ('SETUP',setup),('GROUND',ground),('FONT',data(b5/'P.woff2','font/woff2')),('JYP',jyp)]:
    token='__'+key+'__'
    assert page.count(token)==1
    page=page.replace(token,value)
out=qa/'Original.html'
out.write_bytes(page.encode('utf-8'))
print(out.name, out.stat().st_size, 'bytes,',len(poses)+len(lower),'views')
