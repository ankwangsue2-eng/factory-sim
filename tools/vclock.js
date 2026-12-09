(()=>{const rSet=window.setTimeout.bind(window),rNow=performance.now.bind(performance);
let fake=rNow(),seq=1;const timers=new Map();const rafs=[];window.__STEP=1000/60;window.__ticks=0;
window.setTimeout=(f,ms,...a)=>{const id=seq++;timers.set(id,{f,t:fake+(+ms||0),a,iv:0});return id};
window.setInterval=(f,ms,...a)=>{const id=seq++;timers.set(id,{f,t:fake+Math.max(1,+ms||0),a,iv:Math.max(1,+ms||0)});return id};
window.clearTimeout=window.clearInterval=id=>timers.delete(id);
window.requestAnimationFrame=f=>{rafs.push(f);return seq++};window.cancelAnimationFrame=()=>{};
performance.now=()=>fake;
const mc=new MessageChannel();
function tick(){for(let k=0;k<(window.__BURST||4);k++){fake+=window.__STEP;window.__ticks++;
 for(const [id,tm] of [...timers]){if(tm.t<=fake&&timers.has(id)){if(tm.iv)tm.t+=tm.iv*Math.max(1,Math.ceil((fake-tm.t)/tm.iv+1e-9));else timers.delete(id);try{typeof tm.f==='function'?tm.f(...tm.a):eval(tm.f)}catch(e){console.error('timer',e&&e.stack||e)}}}
 const fs=rafs.splice(0);for(const f of fs){try{f(fake)}catch(e){console.error('raf',e&&e.stack||e)}}}
 mc.port2.postMessage(0)}
mc.port1.onmessage=tick;rSet(()=>mc.port2.postMessage(0),0)})();
