"""B1 game view for file:// and folder-based hosting. Use original geometry and shaders."""
import json
import re
from base64 import b64encode
from pathlib import Path

checks = Path(__file__).resolve().parent
root = checks.parent
levels = root / 'B1'
scripts = ('floorview', 'dept_park', 'dept_b1staff', 'dept_b1wc', 'dept_b1store',
           'dept_b1fire', 'dept_mat', 'dept_light', 'dept_build', 'B1', 'dept_food',
           'dept_b1back', 'dept')
for n in scripts:
    if not (levels / (n+'.js')).is_file():
        raise FileNotFoundError(n+'.js')

# The original orthographic camera, project scale, lighting and renderer.
lines = (root/'src/source/game-index.html').read_text('utf-8-sig').splitlines()
setup = '\n'.join(lines[77:84] + lines[93:98])
assert 'OrthographicCamera' in setup and 'resize();' in setup
assert (root/'B5/src/three.js').is_file()
font = b64encode((root/'B5/src/P.woff2').read_bytes()).decode('ascii')
# file:// cannot load cross-origin JPEGs via TextureLoader on some devices.
# The default loading manager substitutes the same bytes for the game's 12 URLs.
mat = (levels/'dept_mat.js').read_text('utf-8-sig')
files = re.findall(r"makeTexUniform\(T,\s*'([^']+\.jpg)'",mat)
assert len(set(files)) == 12
textures = {}
for f in files:
    img = (levels/'tex'/f).read_bytes()
    assert img.startswith(b'\xff\xd8\xff') and img.endswith(b'\xff\xd9'), f
    textures[f] = 'data:image/jpeg;base64,'+b64encode(img).decode('ascii')

page = r"""<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<title>AN’S · 게임 원본 지하 1층 식품관</title>
<style>
html,body{margin:0;background:#e6e8e9;overflow:hidden;width:100%;height:100%}
#c{display:block;width:100%;height:100%}
output{position:fixed;top:6%;left:5%;box-sizing:border-box;max-width:90%;padding:12px 15px;border-radius:10px;background:#fff;color:#273c3b;font:15px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
body[data-error] output{color:#8f361f}
.fv{display:none!important}
</style></head><body><canvas id="c"></canvas><output id="msg">게임 원본을 준비하고 있습니다.</output>
<script>
'use strict';
const $=id=>document.getElementById(id);
const originalQuery=new URLSearchParams(location.search);
const originalKey=originalQuery.get('level')||'B1';
const originalRecord=originalQuery.get('record')==='1';
document.body.dataset.level=originalKey;
function originalError(e){
 if(document.body.dataset.error)return false;
 const message=String(e?.message||e||'렌더링 실패').slice(0,340);
 document.body.dataset.error=message;
 delete document.body.dataset.ready;
 $('msg').textContent='게임 원본을 열 수 없습니다. '+message;
 $('msg').hidden=false;
 if(parent!==window)parent.postMessage({kind:'original',key:originalKey,error:message},'*');
 return false
}
addEventListener('error',e=>originalError(e.error||e.message||'원본 모듈을 불러올 수 없습니다.'),true);
addEventListener('unhandledrejection',e=>originalError(e.reason));
function originalPoseInput(p){
 if(!Array.isArray(p)||p.length!==6||p.some(x=>!Number.isFinite(x))||p[5]<=0)throw Error('카메라 좌표를 확인해 주세요.');
 return p.slice()
}
const pending=[];
let originalPose,originalLoaded=false,originalBusy=false;
addEventListener('message',e=>{
 if(parent===window||e.source!==parent||e.data?.action!=='pose'||document.body.dataset.error)return;
 try{pending.push(originalPoseInput(e.data.pose));if(originalLoaded)drainPoses()}
 catch(err){originalError(err)}
});
</script>
<script src="../B5/src/three.js"></script>
<script>
'use strict';
__SETUP__
const ctl={target:new THREE.Vector3(283.4,0,-24.1),minZoom:.2};
const G={t:720};
hemi.intensity=.07+.71;
window.SIM={THREE,scene,cam,ctl,R,G,PH:()=> '작업',now:()=>G.t};
window.JYP={root:new THREE.Group()};
const originalTextures=__TEXTURES__,originalUsed=new Set();
THREE.DefaultLoadingManager.setURLModifier(url=>{
 if(!url.startsWith('assets/img/tex/'))return url;
 const file=decodeURIComponent(url.split('/').pop());
 if(!Object.hasOwn(originalTextures,file))throw Error(file+' 재질 파일 누락');
 originalUsed.add(file);
 return originalTextures[file]
});
THREE.DefaultLoadingManager.onError=()=>originalError('원본 재질을 불러오지 못했습니다.');
function originalModule(name){
 return new Promise((done,fail)=>{
  const s=document.createElement('script');
  s.onload=done;
  s.onerror=()=>fail(Error(name+'.js 파일을 찾지 못했습니다.'));
  s.src='../B1/'+name+'.js';
  document.head.appendChild(s);
 })
}
const frame=()=>new Promise(requestAnimationFrame);
async function originalWait(predicate){
 const start=performance.now();
 while(!predicate()){
  if(document.body.dataset.error)throw Error(document.body.dataset.error);
  if(performance.now()-start>30000)throw Error('층 준비 시간이 너무 깁니다.');
  await frame()
 }
}
function originalPlace(){
 const [x,y,z,az,el,size]=originalPose;
 cam.zoom=(cam.top-cam.bottom)/size;
 ctl.target.set(x,y+DEPT_FLOORS[originalKey].y,z);
 cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
   .multiplyScalar(Math.hypot(46,50,48)).add(ctl.target);
 cam.lookAt(ctl.target);
 cam.updateProjectionMatrix();
 cam.updateMatrixWorld(true)
}
async function originalRender(requested){
 delete document.body.dataset.ready;
 // Allow original wall cutaways, LOD and labels to follow the new bearing.
 originalPlace();
 for(let i=0;i<5;i++){
  FLOORVIEW.step(ctl,cam,[]);
  await new Promise(done=>setTimeout(done,70))
 }
 if(document.body.dataset.error)return false;
 originalPlace();
 R.render(scene,cam);
 if(R.getContext().isContextLost())throw Error('WebGL 연결이 끊겼습니다.');
 if(requested&&originalRecord){
  const pic=R.domElement.toDataURL('image/jpeg',.96);
  parent.postMessage({kind:'original',key:originalKey,pic},'*');
 }
 $('msg').hidden=true;
 document.body.dataset.pose=originalPose.join(',');
 document.body.dataset.ready='1';
 return true
}
async function drainPoses(){
 if(originalBusy)return;
 originalBusy=true;
 try{
  while(pending.length&&!document.body.dataset.error){
   originalPose=pending.shift();
   await originalRender(true)
  }
 }catch(e){originalError(e)}
 finally{originalBusy=false}
}
window.referenceReady=(async()=>{
 if(originalKey!=='B1')throw Error('식품관 비교 화면은 B1을 지원합니다.');
 originalPose=originalPoseInput((originalQuery.get('pose')||'308.65,1,-10.45,0,0.98,150').split(',').map(Number));
 const font=new FontFace('Pretendard','url("data:font/woff2;base64,__FONT__")',{weight:'100 900'});
 document.fonts.add(font);
 await font.load();
 for(const n of __SCRIPTS__)await originalModule(n);
 await document.fonts.ready;
 await originalWait(()=>window.DEPT?.select);
 FLOORVIEW.step(ctl,cam,[]);
 DEPT.select(DEPT.NAMES.indexOf(originalKey));
 FLOORVIEW.step(ctl,cam,[]);
 await originalWait(()=>DEPT.cur===originalKey);
 await new Promise(done=>DEPT_MAT.onTexReady(done));
 if(originalUsed.size!==Object.keys(originalTextures).length)throw Error('원본 재질 개수가 다릅니다.');
 document.body.dataset.textureCount=String(originalUsed.size);
 await document.fonts.ready;
 await frame();await frame();
 if(!await originalRender(true))return false;
 originalLoaded=true;
 addEventListener('resize',()=>{
  if(!originalBusy&&!document.body.dataset.error){
   originalPlace();FLOORVIEW.step(ctl,cam,[]);R.render(scene,cam)
  }
 });
 await drainPoses();
 return true
})().catch(originalError);
</script></body></html>
"""
out = checks/'Original.html'
out.write_bytes(page.replace('__SETUP__',setup).replace('__FONT__',font)
                .replace('__SCRIPTS__',json.dumps(scripts))
                .replace('__TEXTURES__',json.dumps(textures,ensure_ascii=False)).encode('utf-8'))
print('Built',out.name,out.stat().st_size,'bytes')
