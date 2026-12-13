// Coordinates here are local to B5. Its world origin is plan.y below the street.
let lastPose=[],tPrev=0
function pose(p){
 if(p.length!==6||p.some(v=>!Number.isFinite(v)))throw Error('B5 camera')
 if(p.every((v,i)=>v===lastPose[i]))return
 lastPose=p.slice()
 const [x,y,z,a,e,h]=p
 target.set(x,y,z);angle=a;pitch=e;size=h;dirty=true
}
async function init(){
 updateCamera()
 const lod=b5Overview()
 await boot.compile(R,lod.scene,cam)
 R.setRenderTarget(null);R.info.reset();R.clear();R.render(lod.scene,cam)
 boot.stats.basementPreview=performance.now()
 await boot.frame()
 await startB5()
 makePit(plan.y,-.3);pit.position.y=-plan.y;pit.updateMatrix()
 await b5Step('정적 모형','stage')
 prepareStatic();animate(0)
 await b5Step('정적 모형','static-warm')
 await boot.warm(R,S,cam)
 await b5Step('차량과 인물','motion-warm')
 await boot.warm(R,D,cam)
 await b5Step('화면 합성','copy-warm')
 await boot.compile(R,bg,screen)
 await b5Step('화면 합성','bake')
 allocateBake();shadowFocus=null;bake()
 await boot.frame();render(0);lod.dispose()
 boot.stats.basementFull=performance.now()
}
function render(t){
 if(dirty)bake()
 doorStep=Math.min(.16,Math.max(0,t-tPrev))*1.8;tPrev=t
 animate(t);R.info.reset();R.setRenderTarget(null);R.clear();R.render(bg,screen);R.render(D,cam)
 return {base,moving:{...R.info.render}}
}
return {init,pose,render,shot(p,t=0){pose(p);return render(t)},resize(){if(rt)allocateBake()},b5Guide:B5Guide,depth:plan.y,get pit(){return pit},get free(){return DEPT_PGUIDE.state().free}}
