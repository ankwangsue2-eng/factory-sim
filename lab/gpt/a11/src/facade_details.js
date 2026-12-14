// Preserve table dimensions and count. Seats have separate frames and a
// walnut back; the two wood bench supports carry five individual slats.
function outdoorSet(box){
  const metal='#60584e',wood='#a37148',sage='#879778';
  const parts=[box(1,.06,1,0,.74,0,'#f2efe8'),box(.12,.72,.12,0,.36,0,metal),
    box(.51,.045,.51,0,.025,0,metal),box(.992,.016,.992,0,.707,0,wood)];
  for(let i=0;i<4;i++){
    const chair=[box(.42,.07,.42,0,.42,.95,sage),box(.42,.18,.045,0,.719,1.135,wood)];
    for(const k of [-1,1]){
      chair.push(box(.032,.66,.035,k*.18,.33,1.123,metal));
      chair.push(box(.032,.4,.035,k*.18,.20,.777,metal))
    }
    for(const g of chair)parts.push(g.rotateY(i*Math.PI/2))
  }
  return mergeSimple(parts)
}
function outdoorBench(box){
  const planks=[];
  for(let i=0;i<5;i++)planks.push(box(.078,.063,1.80,(i-2)*.092,.455,0,i%2?'#ac8152':'#b58b5f'));
  for(const z of [.75,-.75]){
    planks.push(box(.4,.42,.10,0,.21,z,'#62615f'));
    planks.push(box(.435,.031,.134,0,.405,z,'#424549'))
  }
  return mergeSimple(planks)
}
function finishRoof(vc){
  // Physical fittings stay in the existing opaque vertex-colour batch.
  for(const [x,y] of D.lamps){
    rcyl(vc,x,y,.135,.154,.19,10,'#363b39');
    rcyl(vc,x,y,.33,.106,.035,10,'#c6ab78');
    rbox(vc,x+.35,y,6.042,.93,.32,.064,'#373b3d')
  }
  for(const p of D.prisms)if(p.m==='tbwall'){
    const pts=p.o;
    for(let j=0;j<pts.length;j++){
      const a=pts[j],b=pts[(j+1)%pts.length],x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5;
      if(Math.abs(a[1]-b[1])>.12||b[0]-a[0]<6)continue;
      const len=b[0]-a[0]-.08,z=p.z0+(p.z1-p.z0)*.834;
      rbox(vc,x,y-.24,z,len,.62,.085,'#7e9270','#899f7d');
      rbox(vc,x,y-.54,z-.128,len,.039,.15,'#7e9270','#92a780')
    }
  }
  const fan=(x,y,h,r)=>{
    for(let i=0;i<6;i++){
      const a=i*Math.PI/6,c=Math.cos(a)*r,d=Math.sin(a)*r;
      rbeam(vc,x+c,-y+d,x-c,-y-d,h,h+.016,.021,'#80888e')
    }
    rring(vc,x,y,h+.022,r*.94,r,24,'#969fa4');
    rring(vc,x,y,h+.022,r*.63,r*.656,24,'#677179')
  };
  for(const dy of [-2,2])fan(CT.x,CT.y+dy,RZ+CT.h+.312,1.49);
  for(const dx of [-2,0,2])for(const dy of [-2.2,2.2]){
    const x=AH.x+dx,y=AH.y+dy,h=RZ+AH.h+.134;
    fan(x,y,h,.58);rcyl(vc,x,y,h,.114,.072,10,'#4b535a','#7e8992')
  }
}
