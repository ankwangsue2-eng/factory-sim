// B5-04. The return at the washroom has its own viewing direction (+Z).
// u=0 is the right jamb of the open passage. Finishes stop short of both corners.
function westSide(B){
 const p=(u,y,d)=>[273.6+u,y,-44.55+d]
 const box=(u,y,d,w,h,t,c)=>B.box(...p(u,y,d),w,h,t,c)
 const lamp=(u,y,d,w,h,t,c)=>B.glow(...p(u,y,d),w,h,t,c)
 const panel=(a,b,l,h,d,c)=>B.quad(p(a,l,d),p(b,l,d),p(b,h,d),p(a,h,d),c)
 const low=.156,high=2.337
 const brass='#bfa479',champ='#ebd5a6',shadow='#392e27',bronze='#8b7051'
 // The existing 700 x 440 mm plaque is centred at u=.46, y=1.60.
 // Leave the original wall behind it exposed. Nothing is laid over its face.
 panel(.039,.931,low,.487,.011,'#ae9278')
 panel(.039,.931,.488,.508,.013,brass)
 panel(1.99,2.918,low,high,.011,'#e9d6b9')
 panel(1.99,2.918,low,.488,.012,'#ae9278')
 panel(1.99,2.918,.488,.508,.014,brass)
 // Brass reveals, recessed foot-light and cornice match the main wall.
 const mid=1.615
 box(mid,.077,.031,3.17,.131,.046,shadow)
 box(mid,.143,.04,3.17,.016,.042,brass)
 lamp(mid,.156,.046,3.164,.012,.008,'#f7d8a8')
 box(mid,2.367,.045,3.17,.054,.076,shadow)
 box(mid,2.375,.087,3.168,.016,.009,brass)
 lamp(mid,2.329,.069,3.164,.018,.042,'#ffe9bd')
 for(const u of [.047,.932,1.99,2.918,3.183]){
  box(u,1.248,.032,.029,2.19,.048,bronze)
  box(u,1.248,.057,.014,2.19,.006,champ)
 }
 // Narrow routed walnut flutes, with lighter bevels near the opal glass.
 function millwork(a,b,n){
  panel(a,b,low,high,.009,shadow)
  const interval=(b-a)/n
  for(let i=0;i<n;i++){
   const x=a+interval*(.5+i),w=.307*interval,d=i%3?.038:.042
   const warm=Math.abs(x-1.461)<.21
   const oak=warm?'#ae8156':['#967356','#856444','#8d6d4d','#957053'][i%4]
   const v=(x,d)=>[p(x,low,d),p(x,high,d)]
   const [a0,a1]=v(x-w,.009),[b0,b1]=v(x-w+.005,d)
   const [c0,c1]=v(x+w-.005,d),[d0,d1]=v(x+w,.009)
   B.quad(a0,b0,b1,a1,'#644a35');B.quad(b0,c0,c1,b1,oak)
   B.quad(c0,d0,d1,c1,warm?'#987246':'#75563c');B.quad(a1,b1,c1,d1,oak)
  }
 }
 millwork(.95,1.972,13);millwork(2.936,3.165,3)
 const u=1.461,y=1.665
 box(u,y,.047,.174,.718,.021,shadow)
 box(u,y,.058,.146,.668,.018,bronze)
 lamp(u,y,.076,.092,.542,.029,'#ffe6b4')
 for(const m of [-1,1]){
  box(u,y+m*.293,.075,.139,.058,.046,brass)
  box(u,y+m*.27,.076,.141,.013,.048,champ)
  box(u+m*.053,y,.088,.012,.528,.015,bronze)
 }
 return {face:[-44.55,273.63,276.8],top:2.394,lights:1}
}
