  // The only candidates are door normals and explicit corners of the one-way circuit.
  function crossing1911(x,z,ux,uz,L,W,why){
    const c={x,z,ux,uz,L,W:Math.max(1.8,W),why,col:'#F2F4F7',door:why.startsWith('문 ')?why.slice(2):null}
    if(XW.some(o=>xwOv(o,c)||Math.hypot(x-o.x,z-o.z)<3))return false
    for(let d=-L*.5+.08;d<L*.5;d+=.17)for(const w of [-c.W*.5+.09,0,c.W*.5-.09]){
      const k=at(x+ux*d-uz*w,z+uz*d+ux*w)
      if(k<0||sid[k]||ramp[k]||blk[k]||reg[k]!==0)return false
    }
    XW.push(c);markX(c);return true
  }
  function connect1911(x,z,ux,uz,W,why){
    let a=-1
    for(let m=.24;m<13;m+=.08){
      const k=at(x+ux*m,z+uz*m)
      if(k<0||ramp[k]||sid[k]||reg[k]!==0)return false
      if(code[k]===C.LANE&&!blk[k]){if(a<0)a=m;continue}
      if(code[k]===C.BAND&&a>=0&&m-a>1.2)return crossing1911(x+ux*(a+m)/2,z+uz*(a+m)/2,ux,uz,m-a,W,why)
      if(a>=0)return false
    }
    return false
  }
  if(F.n==='B2'){
    // Drop-off has a continuous protected apron between all three doors.
    // The two crossings begin at its ends, outside all six vehicle doors.
    for(const x of [309.55,329.56])crossing1911(x,-40.35,0,1,3.5,1.92,'모퉁이 하차장')
  }
  for(const d of DOORS){
    if(d.skip||F.n==="B2"&&d.a==="B.로비"||d.window1911||d.b!=='corridor'||!d.dir||!/로비|라운지|부속실|화물홀|^뒷통로/.test(d.a))continue
    const [x,z]=d.p,[dx,dz]=d.dir
    let ux=-dz,uz=dx
    if(regAt(x+ux*.5,z+uz*.5)!==0){ux=-ux;uz=-uz}
    const ok=connect1911(x,z,ux,uz,d.w,'문 '+d.a)
    XWDOOR.push({id:d.a,p:d.p,w:d.w,res:ok?'건널목':'보행로',out:[ux,uz]})
  }
  const corners=F.n==='B2'?[
    [334.35,-73.6,0,1],[334.2,7.95,1,0],[294.75,-42.96,1,0],[294.86,-3,1,0],[304.52,-2.65,0,1],[322.1,-2.65,0,1],
    [294.72,27.55,1,0],[324.54,24.1,0,1],
    [334.67,34.23,1,0],[332.48,45.15,0,1],[304.65,45.15,0,1],[314.6,43.6,1,0]
   ]:[
    [268.5,-65.3,0,-1],[329.3,-65.3,0,-1],[293.12,-46.85,0,1],[305.22,-46.85,0,1],
    [294.8,-62.6,1,0],[296.55,-37.3,1,0],[296.55,-.05,1,0],
    [274.98,-.23,1,0],[285.56,1.33,0,1],[294.98,1.33,0,1],[312.84,1.33,0,1],[324.52,1.33,0,1],
    [274.87,11.04,1,0],[314.55,11.1,1,0],[334.21,11.24,1,0],[335.99,-37.29,1,0],
    [334.2,34.02,1,0],[274.88,43.7,1,0],[314.46,43.7,1,0],
    [273.64,45,0,1],[293.44,45,0,1],[305.06,45,0,1],[332.26,45,0,1]
   ]
  if(F.n==='B3')corners.push([248.62,-63.6,1,0],[248.62,-.08,1,0],[248.62,11,1,0],[248.62,43.4,1,0])
  for(const [x,z,dx,dz] of corners)connect1911(x,z,dx,dz,1.82,'모퉁이')
