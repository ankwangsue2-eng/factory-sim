// 성능 표시(perf.js) — 2026-12-10, STAGE2.md 3장 1번 '다 보이게 최적화'. 화면 왼쪽 위 작은 글씨: FPS · 프레임 시간 · 그리기 횟수 · 삼각형.
// 누르면 접힘/펼침(상태는 기기에 저장). window.PERF.stat()로 숫자 읽기(시험용).
(function(){
'use strict';
const boot=()=>{const S=window.SIM;if(!S||!S.R){setTimeout(boot,400);return}init(S)};boot();
function init(S){const R=S.R;const st={calls:0,tris:0,fr:0,ms:0,fps:0,acc:{c:0,t:0,n:0},t0:performance.now(),last:performance.now(),frameMs:[]};
 R.info.autoReset=false;const r0=R.render.bind(R);
 R.render=function(s,c){R.info.reset();const a=performance.now();const out=r0(s,c);const b=performance.now();st.acc.c+=R.info.render.calls;st.acc.t+=R.info.render.triangles;st.acc.n++;st.rms=(st.rms||0)*.9+(b-a)*.1;return out};
 const el=document.createElement('div');el.id='perfHud';el.style.cssText='position:fixed;left:8px;top:84px;z-index:35;background:rgba(10,14,18,.72);color:#cfe8ff;font:600 10px/1.3 ui-monospace,Menlo,monospace;padding:3px 6px;border-radius:4px;pointer-events:auto;user-select:none;white-space:nowrap';
 let open=localStorage.getItem('perfHud')!=='0';el.onclick=()=>{open=!open;localStorage.setItem('perfHud',open?'1':'0');paint()};document.body.appendChild(el);
 function paint(){el.textContent=open?`FPS ${st.fps.toFixed(0)} · ${st.ms.toFixed(1)}ms · 그리기 ${st.calls} · 삼각형 ${(st.tris/1000).toFixed(0)}k`:`FPS ${st.fps.toFixed(0)}`}
 (function loop(){requestAnimationFrame(loop);const now=performance.now();const d=now-st.last;st.last=now;st.frameMs.push(d);if(st.frameMs.length>120)st.frameMs.shift();st.fr++;
  if(now-st.t0>=1000){st.fps=st.fr*1000/(now-st.t0);st.ms=st.frameMs.reduce((a,b)=>a+b,0)/st.frameMs.length;if(st.acc.n){st.calls=Math.round(st.acc.c/st.acc.n);st.tris=Math.round(st.acc.t/st.acc.n)}st.acc={c:0,t:0,n:0};st.fr=0;st.t0=now;paint()}})();
 window.PERF={stat:()=>({fps:st.fps,ms:st.ms,calls:st.calls,tris:st.tris,renderMs:st.rms,pr:R.getPixelRatio()}),el};}
})();
