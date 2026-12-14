(async()=>{const L=window.S2ITEMS||[];const C=B5.C;const gp={};for(const [k,g] of Object.entries(C.groups))gp[k]=g.position.toArray();
const xs=L.map(a=>a[0]),zs=L.map(a=>a[1]);
return {scene:C.scene.position.toArray(),gp,xr:[Math.min(...xs),Math.max(...xs)],zr:[Math.min(...zs),Math.max(...zs)],tall:L.filter(a=>a[6]>2.5&&a[5]>3&&a[3]==2).slice(0,40)}})()
