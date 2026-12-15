(async()=>{const L=window.S2ITEMS||[];const t=[target.x-260,target.z-18];
return {t,near:L.filter(a=>Math.hypot(a[0]-t[0],a[1]-t[1])<9&&a[6]>2.0&&a[7]>-.5).slice(0,120)}})()
