(async()=>{const L=window.S2ITEMS||[];const cnt={};for(const a of L)cnt[a[3]]=(cnt[a[3]]||0)+1
return {n:L.length,cnt,near:L.filter(a=>Math.abs(a[0]-300)<8&&Math.abs(Math.abs(a[1])-15)<8&&a[6]>1.5).slice(0,80)}})()
