window.__realRender=__R.render.bind(__R);__R.render=(s,c)=>{if(s&&s.onBeforeRender)try{s.onBeforeRender(__R,s,c)}catch(e){console.error(e)}};
{let n=0,t0=performance.now();const f=()=>{requestAnimationFrame(f);n++;if(performance.now()-t0>2000){window.__fps=n/2;n=0;t0=performance.now()}};f()}
