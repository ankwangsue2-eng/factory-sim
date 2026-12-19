// R19.10 – 15 open sightlines with concealed access panels. All dimensions are metres in the surveyed plan, +Y north.
// The aperture has a flat leaf even where the returns on either side curve.
window.Show18=(()=>{
 const {sin,cos,PI,hypot,min,max}=Math
 const along=(d,s,t)=>[d.x+cos(d.angle)*s-sin(d.angle)*t,d.y+sin(d.angle)*s+cos(d.angle)*t]
 const bays=window.ANS_BAYS14.map(q=>({...q,items:[],locked:true,manual:0,open:0}))
 const home=new T.Group(),live=new T.Group()
 home.position.set(260,0,18);home.add(live);D.add(home)
 const displays20=new T.Group()
 displays20.name='R20 · 1층 매장 외부 시야'
 home.add(displays20)
 const data20=[[1,9.82,34.075,1.5708,1.29,0.7,3],[2,10.276,41.23,0,0.897,0.44,3],[2,5.805,45.63,0,0.589,0.44,3],[2,6.397,45.63,0,0.589,0.44,3],[2,6.989,45.63,0,0.589,0.44,3],[2,7.64,44.87,-1.5708,0.897,0.44,3],[2,7.64,43.97,-1.5708,0.897,0.44,3],[2,7.64,43.07,-1.5708,0.897,0.44,3],[2,7.64,42.17,-1.5708,0.897,0.44,3],[2,8.475,41.23,0,0.897,0.44,3],[2,9.375,41.23,0,0.897,0.44,3],[2,7.6385,35.37,3.1416,0.674,0.44,3],[2,6.9615,35.37,3.1416,0.674,0.44,3],[2,8.37,35.37,2.0071,1.143,0.066,3],[0,9.853,37.945,3.1416,1.187,0.646,3],[0,8.663,37.945,3.1416,1.187,0.646,3],[0,7.473,37.945,3.1416,1.187,0.646,3],[0,7.473,37.295,0,1.187,0.646,3],[0,8.663,37.295,0,1.187,0.646,3],[0,9.853,37.295,0,1.187,0.646,3],[1,14.65,15.445,1.5708,1.29,0.7,4],[2,6.756,23.623,0,0.801,0.445,4],[1,7.562,23.623,0,0.801,0.445,4],[1,8.368,23.623,0,0.801,0.445,4],[1,9.174,23.623,0,0.801,0.445,4],[1,9.98,23.623,0,0.801,0.445,4],[1,10.786,23.623,0,0.801,0.445,4],[2,5.95,23.623,0,0.801,0.445,4],[2,13.12,16.53,1.7279,1.066,0.076,4],[2,5.038,16.87,1.7802,0.898,0.415,4],[2,5.23,15.97,1.7977,0.898,0.415,4],[2,5.45,15.07,1.8151,0.898,0.415,4],[2,5.685,14.17,1.85,0.898,0.415,4],[2,5.95,13.27,1.885,0.898,0.415,4],[2,6.255,12.38,1.9024,0.898,0.415,4],[2,6.565,11.5,1.9373,0.898,0.415,4],[2,15.98,23.61,0,0.897,0.45,4],[1,15.08,23.61,0,0.897,0.45,4],[1,16.4682,9.9588,-2.529,0.897,0.392,4],[1,15.7318,9.4412,-2.529,0.897,0.392,4],[1,11.29,6.31,-2.529,0.897,0.392,4],[0,14.18,23.51,0,0.83,0.6,4],[0,15.35,11.65,1.5708,1.05,0.6,4],[0,7.795,21.56,4.7124,1.187,0.646,4],[0,8.445,21.56,1.5708,1.187,0.646,4],[0,7.795,19.165,4.7124,1.187,0.646,4],[0,7.795,17.975,4.7124,1.187,0.646,4],[0,7.795,16.785,4.7124,1.187,0.646,4],[0,7.795,15.595,4.7124,1.187,0.646,4],[0,7.795,14.405,4.7124,1.187,0.646,4],[0,8.445,14.405,1.5708,1.187,0.646,4],[0,8.445,15.595,1.5708,1.187,0.646,4],[0,8.445,16.785,1.5708,1.187,0.646,4],[0,8.445,17.975,1.5708,1.187,0.646,4],[0,8.445,19.165,1.5708,1.187,0.646,4],[0,10.31,21.295,4.7124,1.187,0.646,4],[0,10.31,20.105,4.7124,1.187,0.646,4],[0,10.31,18.915,4.7124,1.187,0.646,4],[0,10.31,17.725,4.7124,1.187,0.646,4],[0,10.96,17.725,1.5708,1.187,0.646,4],[0,10.96,18.915,1.5708,1.187,0.646,4],[0,10.96,20.105,1.5708,1.187,0.646,4],[0,10.96,21.295,1.5708,1.187,0.646,4],[0,10.31,15.32,4.7124,1.187,0.646,4],[0,10.31,14.13,4.7124,1.187,0.646,4],[0,10.31,12.94,4.7124,1.187,0.646,4],[0,10.31,11.75,4.7124,1.187,0.646,4],[0,10.31,10.56,4.7124,1.187,0.646,4],[0,10.96,10.56,1.5708,1.187,0.646,4],[0,10.96,11.75,1.5708,1.187,0.646,4],[0,10.96,12.94,1.5708,1.187,0.646,4],[0,10.96,14.13,1.5708,1.187,0.646,4],[0,10.96,15.32,1.5708,1.187,0.646,4],[0,12.825,21.295,4.7124,1.187,0.646,4],[0,12.825,20.105,4.7124,1.187,0.646,4],[0,12.825,18.915,4.7124,1.187,0.646,4],[0,12.825,17.725,4.7124,1.187,0.646,4],[0,13.475,17.725,1.5708,1.187,0.646,4],[0,13.475,18.915,1.5708,1.187,0.646,4],[0,13.475,20.105,1.5708,1.187,0.646,4],[0,13.475,21.295,1.5708,1.187,0.646,4],[0,12.825,14.02,4.7124,1.187,0.646,4],[0,12.825,12.83,4.7124,1.187,0.646,4],[0,12.825,11.64,4.7124,1.187,0.646,4],[0,12.825,10.45,4.7124,1.187,0.646,4],[0,13.475,10.45,1.5708,1.187,0.646,4],[0,13.475,11.64,1.5708,1.187,0.646,4],[0,13.475,12.83,1.5708,1.187,0.646,4],[0,13.475,14.02,1.5708,1.187,0.646,4],[1,18.93,4.25,3.1416,0.79,0.7,5],[0,16.4336,2.4412,3.7525,1.187,0.646,5],[0,16.8064,1.9088,0.6109,1.187,0.646,5],[2,19.123,1.395,-1.5708,0.721,0.446,5],[2,19.123,0.671,-1.5708,0.721,0.446,5],[2,19.123,-0.053,-1.5708,0.721,0.446,5],[2,19.123,-0.777,-1.5708,0.721,0.446,5],[2,19.123,-1.501,-1.5708,0.721,0.446,5],[2,20.96,-2.383,0,0.86,0.437,5],[2,21.823,-2.383,0,0.86,0.437,5],[2,22.686,-2.383,0,0.86,0.437,5],[2,23.549,-2.383,0,0.86,0.437,5],[2,24.175,-3.01,-1.5708,0.784,0.37,5],[2,25.01,-3.793,0,0.572,0.437,5],[2,25.585,-3.793,0,0.572,0.437,5],[2,26.16,-3.793,0,0.572,0.437,5],[2,26.735,-3.793,0,0.572,0.437,5],[2,27.377,-4.427,-1.5708,0.704,0.437,5],[2,27.377,-5.134,-1.5708,0.704,0.437,5],[2,27.377,-5.841,-1.5708,0.704,0.437,5],[2,27.377,-6.548,-1.5708,0.704,0.437,5],[2,27.377,-7.255,-1.5708,0.704,0.437,5],[2,13.7805,0.2553,2.2689,0.883,0.348,5],[2,13.211,0.934,2.2689,0.883,0.348,5],[2,12.6415,1.6127,2.2689,0.883,0.348,5],[2,20.2981,-5.5366,2.5482,0.897,0.34,5],[2,19.5519,-5.0334,2.5482,0.897,0.34,5],[2,18.149,2.11,-2.4958,1.234,0.085,5],[1,65.35,15.445,-1.5708,1.29,0.7,8],[2,73.244,23.623,0,0.801,0.445,8],[1,72.438,23.623,0,0.801,0.445,8],[1,71.632,23.623,0,0.801,0.445,8],[1,70.826,23.623,0,0.801,0.445,8],[1,70.02,23.623,0,0.801,0.445,8],[1,69.214,23.623,0,0.801,0.445,8],[2,74.05,23.623,0,0.801,0.445,8],[2,66.88,16.53,-1.7279,1.066,0.076,8],[2,74.962,16.87,-1.7802,0.898,0.415,8],[2,74.77,15.97,-1.7977,0.898,0.415,8],[2,74.55,15.07,-1.8151,0.898,0.415,8],[2,74.315,14.17,-1.85,0.898,0.415,8],[2,74.05,13.27,-1.885,0.898,0.415,8],[2,73.745,12.38,-1.9024,0.898,0.415,8],[2,73.435,11.5,-1.9373,0.898,0.415,8],[2,64.02,23.61,0,0.897,0.45,8],[1,64.92,23.61,0,0.897,0.45,8],[1,63.5318,9.9588,2.529,0.897,0.392,8],[1,64.2682,9.4412,2.529,0.897,0.392,8],[1,68.71,6.31,2.529,0.897,0.392,8],[0,65.82,23.51,0,0.83,0.6,8],[0,64.65,11.65,-1.5708,1.05,0.6,8],[0,72.205,21.56,-4.7124,1.187,0.646,8],[0,71.555,21.56,-1.5708,1.187,0.646,8],[0,72.205,19.165,-4.7124,1.187,0.646,8],[0,72.205,17.975,-4.7124,1.187,0.646,8],[0,72.205,16.785,-4.7124,1.187,0.646,8],[0,72.205,15.595,-4.7124,1.187,0.646,8],[0,72.205,14.405,-4.7124,1.187,0.646,8],[0,71.555,14.405,-1.5708,1.187,0.646,8],[0,71.555,15.595,-1.5708,1.187,0.646,8],[0,71.555,16.785,-1.5708,1.187,0.646,8],[0,71.555,17.975,-1.5708,1.187,0.646,8],[0,71.555,19.165,-1.5708,1.187,0.646,8],[0,69.69,21.295,-4.7124,1.187,0.646,8],[0,69.69,20.105,-4.7124,1.187,0.646,8],[0,69.69,18.915,-4.7124,1.187,0.646,8],[0,69.69,17.725,-4.7124,1.187,0.646,8],[0,69.04,17.725,-1.5708,1.187,0.646,8],[0,69.04,18.915,-1.5708,1.187,0.646,8],[0,69.04,20.105,-1.5708,1.187,0.646,8],[0,69.04,21.295,-1.5708,1.187,0.646,8],[0,69.69,15.32,-4.7124,1.187,0.646,8],[0,69.69,14.13,-4.7124,1.187,0.646,8],[0,69.69,12.94,-4.7124,1.187,0.646,8],[0,69.69,11.75,-4.7124,1.187,0.646,8],[0,69.69,10.56,-4.7124,1.187,0.646,8],[0,69.04,10.56,-1.5708,1.187,0.646,8],[0,69.04,11.75,-1.5708,1.187,0.646,8],[0,69.04,12.94,-1.5708,1.187,0.646,8],[0,69.04,14.13,-1.5708,1.187,0.646,8],[0,69.04,15.32,-1.5708,1.187,0.646,8],[0,67.175,21.295,-4.7124,1.187,0.646,8],[0,67.175,20.105,-4.7124,1.187,0.646,8],[0,67.175,18.915,-4.7124,1.187,0.646,8],[0,67.175,17.725,-4.7124,1.187,0.646,8],[0,66.525,17.725,-1.5708,1.187,0.646,8],[0,66.525,18.915,-1.5708,1.187,0.646,8],[0,66.525,20.105,-1.5708,1.187,0.646,8],[0,66.525,21.295,-1.5708,1.187,0.646,8],[0,67.175,14.02,-4.7124,1.187,0.646,8],[0,67.175,12.83,-4.7124,1.187,0.646,8],[0,67.175,11.64,-4.7124,1.187,0.646,8],[0,67.175,10.45,-4.7124,1.187,0.646,8],[0,66.525,10.45,-1.5708,1.187,0.646,8],[0,66.525,11.64,-1.5708,1.187,0.646,8],[0,66.525,12.83,-1.5708,1.187,0.646,8],[0,66.525,14.02,-1.5708,1.187,0.646,8],[1,61.07,4.25,-3.1416,0.79,0.7,9],[0,63.5664,2.4412,-3.7525,1.187,0.646,9],[0,63.1936,1.9088,-0.6109,1.187,0.646,9],[2,60.877,1.395,1.5708,0.721,0.446,9],[2,60.877,0.671,1.5708,0.721,0.446,9],[2,60.877,-0.053,1.5708,0.721,0.446,9],[2,60.877,-0.777,1.5708,0.721,0.446,9],[2,60.877,-1.501,1.5708,0.721,0.446,9],[2,59.04,-2.383,0,0.86,0.437,9],[2,58.177,-2.383,0,0.86,0.437,9],[2,57.314,-2.383,0,0.86,0.437,9],[2,56.451,-2.383,0,0.86,0.437,9],[2,55.825,-3.01,1.5708,0.784,0.37,9],[2,54.99,-3.793,0,0.572,0.437,9],[2,54.415,-3.793,0,0.572,0.437,9],[2,53.84,-3.793,0,0.572,0.437,9],[2,53.265,-3.793,0,0.572,0.437,9],[2,52.623,-4.427,1.5708,0.704,0.437,9],[2,52.623,-5.134,1.5708,0.704,0.437,9],[2,52.623,-5.841,1.5708,0.704,0.437,9],[2,52.623,-6.548,1.5708,0.704,0.437,9],[2,52.623,-7.255,1.5708,0.704,0.437,9],[2,66.2195,0.2553,-2.2689,0.883,0.348,9],[2,66.789,0.934,-2.2689,0.883,0.348,9],[2,67.3585,1.6127,-2.2689,0.883,0.348,9],[2,59.7019,-5.5366,-2.5482,0.897,0.34,9],[2,60.4481,-5.0334,-2.5482,0.897,0.34,9],[2,61.851,2.11,2.4958,1.234,0.085,9],[1,70.18,34.075,-1.5708,1.29,0.7,10],[2,69.724,41.23,0,0.897,0.44,10],[2,74.195,45.63,0,0.589,0.44,10],[2,73.603,45.63,0,0.589,0.44,10],[2,73.011,45.63,0,0.589,0.44,10],[2,72.36,44.87,1.5708,0.897,0.44,10],[2,72.36,43.97,1.5708,0.897,0.44,10],[2,72.36,43.07,1.5708,0.897,0.44,10],[2,72.36,42.17,1.5708,0.897,0.44,10],[2,71.525,41.23,0,0.897,0.44,10],[2,70.625,41.23,0,0.897,0.44,10],[2,72.3615,35.37,-3.1416,0.674,0.44,10],[2,73.0385,35.37,-3.1416,0.674,0.44,10],[2,71.63,35.37,-2.0071,1.143,0.066,10],[0,70.147,37.945,-3.1416,1.187,0.646,10],[0,71.337,37.945,-3.1416,1.187,0.646,10],[0,72.527,37.945,-3.1416,1.187,0.646,10],[0,72.527,37.295,0,1.187,0.646,10],[0,71.337,37.295,0,1.187,0.646,10],[0,70.147,37.295,0,1.187,0.646,10]]
 const parts20=[]
 for(const [kind,x,y,a,w,d,i]of data20){
  const add=(u,v,z,W,D,H,col)=>parts20.push([x+cos(a)*u+sin(a)*v,y+sin(a)*u-cos(a)*v,a,W,D,z,H,col])
  const hue=[0x896657,0x8d4d46,0x476953,0xa28f84,0x694b53,0xb58e65][i%6],metal=0xb79464
  if(kind===2){
   add(0,-.42*d,.033,w,d*.136,2.176,0x805e42)
   for(let j=0;j<4;j++){
    const z=.445+j*.435
    add(0,0,z,w,d,.05,metal)
    for(let l=-1;l<=1;l++){add(l*w*.277,0,z+.05,w*.212,.194,.239,l?hue:0xd9c3a1);add(l*w*.277,0,z+.289,.059,.071,.066,metal)}
   }
  }else{
   add(0,0,.048,w*.939,d*.938,.761,0xbb9c7e);add(0,0,.809,w,d,.092,0xf5e6d2)
   for(let j=-1;j<=1;j++){add(j*w*.25,0,.901,.078,.103,.202,hue);add(j*w*.25,0,1.103,.038,.051,.032,metal)}
   if(kind===1)add(.05,0,.901,.31,.052,.245,0x394449)
  }
 }
 const shopShell20=[[[[4,46],[8,46],[8,41.6],[12,41.6],[12,32.3],[8,32.3],[8,35],[4,35]],[[6.0,35.0,0.0,4.0],[9.25,41.6,0.0,2.5],[9.25,32.3,0.0,2.5],[8.0,43.8,1.5708,4.4],[7.25,46.0,0.0,6.5]]],[[[4,24],[16.89,24],[16.8,13.43],[17.82,10.44],[9.62,4.69521],[9.21,5.37],[8.74,6.17],[8.29,6.98],[7.86,7.79],[7.46,8.63],[7.07,9.47],[6.71,10.32],[6.37,11.17],[6.05,12.04],[5.76,12.92],[5.48,13.8],[5.23,14.69],[5.01,15.59],[4.8,16.49],[4.62,17.39],[4.46,18.3],[4.33,19.22],[4.21,20.14],[4.13,21.06],[4.06,21.98],[4.03,22.9],[4,23.82]],[[7.65,24.0,0.0,7.3],[15.295,24.0,0.0,0]]],[[[19.58,7.79],[20.84,6.65],[19.5,5.5],[19.5,-2],[24.5,-2],[24.5,-3.4],[27.75,-3.4],[27.75,-9.84253],[27.35,-9.7],[26.49,-9.36],[25.64,-9],[24.79,-8.62],[23.96,-8.22],[23.14,-7.79],[22.33,-7.36],[21.53,-6.88],[20.74,-6.4],[19.97,-5.9],[19.21,-5.38],[18.46,-4.83],[17.73,-4.27],[17.01,-3.69],[16.31,-3.09],[15.61,-2.48],[14.95,-1.84],[14.29,-1.19],[13.65,-0.52],[13.03,0.16],[12.43,0.87],[11.84,1.58],[11.5,2.02321]],[[20.122,6.0338,-2.43236,0],[19.5,1.75,-1.5708,7.5],[22.0,-2.0,0.0,5.0],[27.75,-6.6213,-1.5708,6.4425]]],[[[76,23.82],[75.97,22.9],[75.94,21.98],[75.87,21.06],[75.79,20.14],[75.67,19.22],[75.54,18.3],[75.38,17.39],[75.2,16.49],[74.99,15.59],[74.77,14.69],[74.52,13.8],[74.24,12.92],[73.95,12.04],[73.63,11.17],[73.29,10.32],[72.93,9.47],[72.54,8.63],[72.14,7.79],[71.71,6.98],[71.26,6.17],[70.79,5.37],[70.38,4.69521],[62.18,10.44],[63.2,13.43],[63.11,24],[76,24]],[[72.35,24.0,3.14159,7.3],[64.705,24.0,3.14159,0]]],[[[68.5,2.02321],[68.16,1.58],[67.57,0.87],[66.97,0.16],[66.35,-0.52],[65.71,-1.19],[65.05,-1.84],[64.39,-2.48],[63.69,-3.09],[62.99,-3.69],[62.27,-4.27],[61.54,-4.83],[60.79,-5.38],[60.03,-5.9],[59.26,-6.4],[58.47,-6.88],[57.67,-7.36],[56.86,-7.79],[56.04,-8.22],[55.21,-8.62],[54.36,-9],[53.51,-9.36],[52.65,-9.7],[52.25,-9.84253],[52.25,-3.4],[55.5,-3.4],[55.5,-2],[60.5,-2],[60.5,5.5],[59.16,6.65],[60.42,7.79]],[[59.878,6.0338,-0.70923,0],[60.5,1.75,-1.5708,7.5],[58.0,-2.0,3.14159,5.0],[52.25,-6.6213,-1.5708,6.4425]]],[[[76,35],[72,35],[72,32.3],[68,32.3],[68,41.6],[72,41.6],[72,46],[76,46]],[[74.0,35.0,3.14159,4.0],[70.75,41.6,3.14159,2.5],[70.75,32.3,3.14159,2.5],[72.0,43.8,1.5708,4.4],[72.75,46.0,3.14159,6.5]]]]
 const pads20=[]
 for(const [ring,edges]of shopShell20){
  const s=new T.Shape(ring.map(([x,y])=>new T.Vector2(x,y)))
  pads20.push(s)
  for(const [x,y,a,L]of edges)parts20.push([x,y,a,L,.09,0,4.82,0xd6c8ae],[x,y,a,L,.13,.01,.117,0x947855])
 }
 const tile20=new T.ShapeGeometry(pads20);tile20.rotateX(-PI/2)
 const floor20=new T.Mesh(tile20,new T.MeshBasicMaterial({color:0xbaa993,side:T.DoubleSide}))
 floor20.position.y=.012;displays20.add(floor20)
 const lid20=new T.Mesh(tile20,new T.MeshBasicMaterial({color:0xece4d7,side:T.DoubleSide}))
 lid20.position.y=4.83;displays20.add(lid20)
 const inst20=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),parts20.length),m20=new T.Object3D()
 parts20.forEach(([x,y,a,w,d,z,H,c],i)=>{
  m20.position.set(x,z+H/2,-y);m20.scale.set(w,H,d);m20.rotation.y=a;m20.updateMatrix()
  inst20.setMatrixAt(i,m20.matrix);inst20.setColorAt(i,new T.Color(c).convertSRGBToLinear())
 })
 inst20.frustumCulled=false;displays20.add(inst20)
 const openForCrew=new Set()
 const crew=[],state={night:0,bay:null,phase:'영업',staff:0}
 let geom,coarseGeometry,batch,positions,normals,colors,towel,night=null,active=null
 function build(out,toGeo,f4,vcGeo,VC,mannequin,bag,plinth){
  const mark=()=>out.p.length
  const range=(start,x,y)=>({start,end:mark(),x,y})
  const coarse={p:[],n:[],u:[],c:[]}
  let base
  // Silhouettes and the full articulated access leaf share the original batch.
  // Cues stay in the exact same place. Never simplify an active night reset.
  function silhouette(x,y,z,a,c) {
   const add=(g,col,dx,dy,dz=0)=>vcGeo(coarse,g.translate(dx,dy,dz),col,x,y,z,a)
   add(new T.CylinderGeometry(.27,.27,.075,6,1,true),'#4e4943',0,.037)
   add(new T.CylinderGeometry(.26,.27,.01,6,1,false),'#c9a36b',0,.076)
   for(const q of [-1,1]){
    add(new T.CylinderGeometry(.07,.034,.59,4,1,true),'#f0e7d6',.078*q,.38)
    add(new T.CylinderGeometry(.071,.035,.57,4,1,true),c,.219*q,1.25,.04)
   }
   const hem=c==='#2B2A28'||c==='#5d4a3c'?.52:.66
   const coat=new T.LatheGeometry([[.305,hem],[.146,1.23],[.20,1.53],[.066,1.608]].map(p=>new T.Vector2(...p)),6)
   add(coat.scale(1,1,.67),c,0,0)
   add(new T.SphereGeometry(1,5,3).scale(.096,.17,.102),'#f0e7d6',0,1.76)
  }
  function record(i,n,x,z,c,dress=false){
   const b=bays[i],d=b.door
   b.items.push({...range(n,x,-z),dist:hypot(x-d.x,-z-d.y),tint:VC(c),dress,axis:d.angle})
  }
  function back(i,B,R,accent){
   const b=bays[i],d=b.door,{wall,slot,angle:a}=d
   const lengths=wall.slice(1).map(([x,y],j)=>hypot(x-wall[j][0],y-wall[j][1]))
   const w=lengths.reduce((s,v)=>s+v,0),inset=max(.19,(w-3.2)/2)
   Case19.start(i,b,wall,w,inset,lengths)
   let u=0
   for(let j=0;j<lengths.length;j++){
    const [x,y]=wall[j],[X,Y]=wall[j+1],L=lengths[j],dx=(X-x)/L,dy=(Y-y)/L
    const p=(t,z,r)=>[x+t*dx+dy*r,z,-y-t*dy+dx*r]
    const face=(l,h,t,v,r,col)=>f4(B,p(l,t,r),p(h,t,r),p(h,v,r),p(l,v,r),VC(col))
    const cut=j===slot
    face(0,L,4.85,5.2,0,'#E8D9BF')
    const lo=max(0,inset-u),hi=min(L,w-inset-u)
    face(0,L,4.813,4.85,.026,accent)
    u+=L
   }
   // Straight 800 mm pocket track, clear to the finished shop floor. Reveal
   // under the matching veneer reads as a joint without a protruding pull.
   const n=mark()
   function timber(width,height,depth,t,c){
    const [x,y]=along(d,0,t)
    vcGeo(out,new T.BoxGeometry(width,height,depth),c,x,1.207,-y,a)
   }
   timber(.026,2.383,.035,.045,'#8C7856')
   timber(.018,2.38,.011,.005,'#E8D9BF')
   b.leaf=range(n,...along(d,-.4*d.side,.09))
   b.leaf.coarse=coarse.p.length
   for(const k of ['p','c','n'])coarse[k].push(...out[k].slice(n))
   const cloth=mark()
   function pleat(k){
    const v=k/5,l=min(R.length-2,Math.floor(v)),t=v-l
    const point=idx=>{const p=R[idx],r=k%2?.235:.277;return [p[0]-p[2]*r,-p[1]+p[3]*r]}
    const [x,z]=point(l),[X,Z]=point(l+1)
    return h=>[x+(X-x)*t,h,z+(Z-z)*t]
   }
   for(let k=0;k<5*(R.length-1);k++){
    const p=pleat(k),q=pleat(k+1)
    f4(out,p(.56),q(.56),q(5.18),p(5.18),VC(k%2?'#655347':'#554439'))
    f4(out,p(.51),q(.51),q(.56),p(.56),VC('#B79D6C'))
   }
   b.shade=range(cloth,0,0)
  }
  return {back,
   mannequin(i,x,y,z,a,c){const n=mark();mannequin(out,x,y,z,a,c);
     if([3,4,9,10].includes(bays[i].store))bag(out,x+.268*cos(a)+.163*sin(a),y+.545,z-.268*sin(a)+.163*cos(a),a,'#83533B')
     record(i,n,x,z,c,true);silhouette(x,y,z,a,c)},
   plinth(i,...args){base=mark();plinth(out,...args);plinth(coarse,...args)},
   bag(i,x,y,z,a,c){
    const bay=bays[i]
    if(bay.store===6){
     bag(out,x,y,z,a,c)
     vcGeo(coarse,new T.BoxGeometry(.394,.282,.145),c,x,y+.143,z,a)
     vcGeo(coarse,new T.TorusGeometry(.105,.017,3,4,PI),c,x,y+.28,z,a)
    }else{
     // Cosmetics, not handbags, for the fragrance and beauty houses.
     // Each item stands on its own plinth in front of the rear artwork.
     const k=(bay.id+bay.items.length)%3
     const pigment=bay.campaign1912.fg,accent=bay.campaign1912.bg
     const vial=(u,v,r,H,s)=>{
      const X=x+u*cos(a)+v*sin(a),Z=z-u*sin(a)+v*cos(a)
      const lathe=(h,t,r0,r1,tint)=>vcGeo(out,new T.CylinderGeometry(r1,r0,t,12),tint,X,y+h+t/2,Z,a)
      const body=H*(k===1?.64:.76)
      lathe(0,.028,.93*r,r,'#C69A61')
      lathe(.028,body-.028,r,r*(k===2?.74:1),s?pigment:accent)
      lathe(body,.048,r*(k===2?.74:1),r*.54,'#DABA80')
      lathe(body+.048,H-body-.048,.53*r,.53*r,s?'#302830':pigment)
      lathe(.14*H,.016,r*1.016,r*1.016,'#D9B580')
      const u0=r*(k===2?.88:1)
      vcGeo(out,new T.BoxGeometry(r*.91,body*.38,.012),s?accent:pigment,X+sin(a)*u0,y+body*.57,Z+cos(a)*u0,a)
      vcGeo(coarse,new T.CylinderGeometry(r*.78,r,H,7),s?pigment:accent,X,y+H*.5,Z,a)
     }
     vial(-.083,-.087,.147,.51+.08*k,0);vial(.146,.079,.082,.284+.075*((k+1)%3),1)
     vial(-.126,.145,.068,.199,1)
    }
    record(i,base,x,z,c)
   },
   finish(){
    const n=mark()
    vcGeo(out,new T.BoxGeometry(.177,.154,.047),'#A5DEDA',0,-.012,0,0)
    vcGeo(out,new T.BoxGeometry(.171,.051,.078),'#D8EFED',0,.046,0,0)
    towel=range(n,0,0)
    geom=toGeo(out);coarseGeometry=toGeo(coarse)
    const a=geom.attributes
    positions=a.position.array.slice();normals=a.normal.array.slice();colors=a.color.array.slice()
    move(towel,0,0,0,true)
    for(const b of bays){
     b.items.sort((i,j)=>i.dist-j.dist)
     for(let j=0;j<b.items.length;j++){
      const item=b.items[j],t=item.tint
      item.swap=b.items[(j+1)%b.items.length].tint
      item.indices=[]
      for(let i=item.start;i<item.end;i+=3)
       if(Math.abs(colors[i]-t.r)+Math.abs(colors[i+1]-t.g)+Math.abs(colors[i+2]-t.b)<1e-6)item.indices.push(i)
      item.changed=false
     }
     shade(b,0,1)
    }
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
    const mesh=batch=new T.Mesh(geom,material);mesh.name='쇼윈도 · 진열품 및 가림막'
    Case19.attach(live)
    live.add(mesh)
   }
  }
 }
 function wall(box,mark,top){
  for(const b of bays){
   const d=b.door
   const {wall,slot}=d
   for(let i=1;i<wall.length;i++){
    const [x,y]=wall[i-1],[u,v]=wall[i],L=hypot(u-x,v-y),a=Math.atan2(v-y,u-x)
    const X=(x+u)/2-.05*sin(a),Y=(y+v)/2+.05*cos(a),done=mark(X,Y,a,true)
    const doorway=i-1===slot
    if(doorway)box(X,Y,2.392,L,.08,.008,'#463325',a)
    const z=top-.22
    box(X,Y,z,L+.001,.08,top-z-.04,'#5A3B26',a)
    box(X,Y,top-.04,L+.002,.099,.04,'#3A2F25',a)
    done()
   }
   // Pack the shop face with the other walnut panels so that the wood
   // grain, reflection and illumination continue across the joint.
   const m=box(...along(d,0,.0845),.017,.794,.011,2.376,window.Case19.clear20,d.angle)
   if(m?.userData){m.userData.articulated=true;b.veneer=m;b.rot=NaN}
  }
 }
 function clearance(x,y,r){
  return bays.find(({door:d})=>{
   const s=(x-d.x)*cos(d.angle)+(y-d.y)*sin(d.angle)
   const t=-(x-d.x)*sin(d.angle)+(y-d.y)*cos(d.angle)-.09
   return hypot(max(0,Math.abs(s)-.52),max(0,-t,t-1.5))<r+.04
  })
 }
 function shade(b,amount,scale){
  if(b.cloth===amount&&b.low===scale)return
  const a=geom.attributes.position
  for(let i=b.shade.start+1;i<b.shade.end;i+=3)
   a.array[i]=amount===0?.5:1.2+3.98*scale-amount*(5.18-positions[i])*(.69+3.98*scale)/4.67
  b.cloth=amount;b.low=scale;a.needsUpdate=true
 }
 // Translate in the local frame and clip the portion inside the pocket.
 // Rebuild the visible rectangle only, including its low LoD and printed front.
 function turn(b,amount,scale){
  if(b.rot===amount&&b.height===scale)return
  const {start,end}=b.leaf,d=b.door,c=cos(d.angle),s=sin(d.angle),a=geom.attributes
  b.open=amount; b.locked=!(b.permit||active===b)
  Case19.move(b,amount,scale,d.x,d.y)
  const m=b.veneer
  if(m?.userData.rewrite){
   const [u,v]=along(d,.399*d.side*amount,.0845)
   m.position.set(u,.6085+.5965*scale,-v)
   m.scale.x=.794*Math.max(.00002,1-amount)
   m.scale.y=1.183+1.193*scale
   m.rotation.y=d.angle
   m.updateMatrix();m.userData.rewrite()
  }
  for(let i=start;i<end;i+=3){
   const along0=(positions[i]-d.x)*c-(positions[i+2]+d.y)*s
   const travel=(d.side*.40-along0)*amount
   a.position.array[i]=positions[i]+c*travel
   a.position.array[i+1]=positions[i+1]>1.2?1.2+(positions[i+1]-1.2)*scale:positions[i+1]
   a.position.array[i+2]=positions[i+2]-s*travel
  }
  for(const k of ['position','normal']){
   const dst=coarseGeometry.attributes[k]
   dst.array.set(a[k].array.subarray(start,end),b.leaf.coarse)
   dst.needsUpdate=true
  }
  a.normal.needsUpdate=a.position.needsUpdate=true;b.rot=amount;b.height=scale
 }
 function move(item,x,y,h,hide,changed,tilt=0){
  const a=geom.attributes
  if(item.changed!==changed){
   const tint=changed?item.swap:item.tint
   for(const i of item.indices)tint.toArray(a.color.array,i)
   item.changed=changed;a.color.needsUpdate=true
  }
  if(item.hide===hide&&(hide||item.X===x&&item.Y===y&&item.h===h&&item.tilt===tilt))return
  const u=sin(item.axis),v=cos(item.axis),c=cos(tilt),s=sin(tilt)
  for(let i=item.start;i<item.end;i+=3){
   a.position.array[i]=hide?0:positions[i]+x-item.x
   a.position.array[i+1]=hide?0:positions[i+1]+h
   a.position.array[i+2]=hide?0:positions[i+2]-y+item.y
   if(item.dress&&(tilt||item.tilt)){
    // A dressed 1.925 m figure passes under the 1.9 m soffit at an
    // angle, supported on the rim of its 270 mm base.
    const r=(positions[i]-item.x)*u+(positions[i+2]+item.y)*v,z=positions[i+1]-.5
    const dr=(c-1)*r-s*z
    a.position.array[i]+=dr*u;a.position.array[i+2]+=dr*v
    a.position.array[i+1]+=(c-1)*z+s*(r+.27)
    const o=normals[i]*u+normals[i+2]*v,dn=(c-1)*o-s*normals[i+1]
    a.normal.array[i]=normals[i]+dn*u;a.normal.array[i+2]=normals[i+2]+dn*v
    a.normal.array[i+1]=normals[i+1]*c+s*o
   }
  }
  if(item.dress)a.normal.needsUpdate=true
  a.position.needsUpdate=true
  Object.assign(item,{X:x,Y:y,h,hide,tilt})
 }
 const step=u=>max(0,min(1,u)),ease=u=>step(u)**2*(3-2*step(u))
 function worker(i,x,y,h,yaw,t,hand=null,walk=0){
  if(!crew[i]){
   const m=window.makePerson(T,{id:i?6:10,coat:i?0x274441:0x283652,trousers:0x24252B,
    scarf:0xC2A370,shadow:false,castShadow:false,scale:.968})
   // Keep the visitor rig and the wrists, without the shopping bags.
   m.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const g=o.geometry,{skinIndex,position:p}=g.attributes
    const grip=o.skeleton.bones.findIndex(z=>z.name===(i?'grip-1':'grip1'))
    const ids=g.index.array,keep=[]
    for(let j=0;j<ids.length;j+=3){
     const v=ids[j]
     if(skinIndex.getX(v)===grip&&hypot(p.getX(v),p.getY(v),p.getZ(v))>.062)continue
     keep.push(v,ids[j+1],ids[j+2])
    }
    g.setIndex(keep)
   })
   m.name='쇼윈도 진열 담당 '+(i+1);crew.push(m);live.add(m)
  }
  const person=crew[i]
  person.visible=true;person.rotation.y=yaw;person.position.set(x,h,-y)
  person.setPose({time:t,distance:t*1.22,speed:walk,look:sin(1.27*t+i)*.14,hand})
 }
 function reset(b,completed){
  if(completed)b.changed=!b.changed
  for(let g of b.items)move(g,g.x,g.y,0,false,!!b.changed)
  active=null
 }
 // Use the closest existing public or service entrance, not a path through
 // the case. Positions below follow the same ring as the outside glass.
 function inspect(b,t,i){
  const d=b.door
  const [X,Z]=window.R199Facade.doors.filter(e=>e[3]==='g').sort((p,q)=>hypot(p[0]-b.X,p[1]-b.Z)-hypot(q[0]-b.X,q[1]-b.Z))[0]
  const s=sin(d.angle),c=cos(d.angle)
  const q=max(0,t-i*.75)
  const a=along(d,i?.29:-.24,1.18)
  const gate=window.Show18.sideDoors.find(k=>k.id===(X<300?12:13))
  const [u,v,nx,ny]=gate.center
  const exit=[u,v],last=[b.X-260+s*2.55+(i?.48:-.48)*c,18-b.Z-c*2.55+(i?.48:-.48)*s]
  const outside=[u+nx*2.55,v+ny*2.55]
  const inside=[u-nx*2.45,v-ny*2.45]
  const route=[a,inside,outside,last]
  let remaining=q*1.38
  for(let j=0;j<3;j++){
   const [x,y]=route[j],[u,v]=route[j+1],l=hypot(u-x,v-y)
   if(remaining<l){
    const f=remaining/l
    if(j===1){
     const opening=ease((Math.min(remaining,l-remaining)-.28)/1.27)
     gate.open=Math.max(gate.open||0,opening)
     openForCrew.add(gate)
    }
    return worker(i,x+(u-x)*f,y+(v-y)*f,.018+.277*(j===2?1:j===1?step(2*f):0),
     Math.atan2(u-x,y-v),t,null,1.33)
   }
   remaining-=l
  }
  worker(i,...last,.295,d.angle+PI+(i?.13:-.13),t)
 }
 function work(b,t){
  const {door:d,items}=b,a=d.angle,side=d.side,n=items.length
  const clean=t>=25&&t<33,install=t>=33
  const portion=install?(53-t)/20:(t-5)/20
  const count=step(portion)*n
  const idx=min(n-1,Math.floor(count)),g=items[idx]
  const span=step(count-idx),swipe=sin(5.2*t)
  state.phase=t<5?'가림막':t<25?'근거리 반출':clean?'닦기':t<53?'원거리 반입':t<59?'마감':'거리 확인'
  state.removed=items.filter((q,i)=>count>=i+1).length
  for(let j=0;j<n;j++){
   const q=items[j],v=step(count-j)
   if(v===0||v===1){move(q,q.x,q.y,0,v===1,install?!b.changed:!!b.changed);continue}
   // Slide along the cleared part of the platform before going through the
   // jamb. The helper receives the display on the shop side.
   const r=ease((v-.22)/.36),p=ease((v-.58)/.35)
   const [x,y]=along(d,0,-.58+1.07*p)
   const tilt=q.dress?.49*(ease((v-.55)/.17)-ease((v-.93)/.07)):0
   move(q,q.x+(x-q.x)*r,q.y+(y-q.y)*r,.012*sin(v*PI)-.45*ease((p-.86)/.14),false,install?!b.changed:!!b.changed,tilt)
  }
  if(t>=59){for(let i=0;i<2;i++)inspect(b,t-59,i);return}
  const open=ease((t-2)/2)-ease((t-54)/2)
  const reach=d.reach?0:ease((count-.95)/.37)
  const near=items[max(0,idx-1)],f=ease(span/.25)
  const follow=max(0,(near.dist+(g.dist-near.dist)*f)-.97)
  const pass=ease((span-.47)/.40)-ease((span-.90)/.10)
  const from=along(d,side*(-.28+.35*open-.16*pass),1.25-.96*open+.68*pass)
  const wipe=ease((t-25)/2)-ease((t-30)/2)
  const [x,y]=along(d,side*(follow*(1-wipe)+.39*wipe),-.19)
  const hand=clean?[.18+swipe*.25,1.05+.18*cos(t*4),.48]:t>4&&t<54?[.14,1.07+.13*sin(span*PI),.49]:null
  worker(0,from[0]+(x-from[0])*reach,from[1]+(y-from[1])*reach,.018+.49*reach,
   a+reach*side*1.07,t,hand,reach&&span<.25?.76:0)
  if(clean){
   const m=crew[0],p=m.position,yaw=m.rotation.y,[u,h,v]=m.userData.r11.hands[1]
   move(towel,p.x+u*cos(yaw)+v*sin(yaw),-p.z+u*sin(yaw)-v*cos(yaw),p.y+h,false)
  }
  const helper=along(d,.33*side,1.37)
  worker(1,...helper,.018,a,t,span>.56?[.09,1.13,.46]:null)
 }
 // The same batch moves between the exterior live layer and the selected
 // floor. Its geometry must stay out of the baked colour/depth image.
 function tick(scene,t,dark,scales=null){
  if(!geom)return
  const parent=scene||home
  if(live.parent!==parent)parent.add(live)
  displays20.visible=!scene
  if(state.street)state.street.visible=!scene
  if(!dark&&night!==null){
   if(active)reset(active,t-night>=53)
   night=null
  }
  if(dark&&night===null){
   night=typeof debugMode!=='undefined'&&debugMode&&paused?0:t
   active=bays[state.night++%bays.length]
   state.bay=active.id
  }
  const u=t-night
  if(active&&u>=87)reset(active,true)
  if(!active||u<25||u>=33)move(towel,0,0,0,true)
  for(const b of bays){
   const d=b.door,index=window.FLOORVIEW.wallGroup(sin(d.angle),cos(d.angle))-1
   const height=scales?scales[index]:1
   const rot=active===b?ease((u-2)/2)-ease((u-54)/2):0
   const cover=active===b?ease(u/2.5)-ease((u-56)/3):0
   turn(b,b.permit?b.manual:rot,height)
   shade(b,cover,height)
  }
  for(const gate of openForCrew)gate.open=0
  if(active)work(active,u)
  else{
   for(let p of crew)p.visible=false
   state.phase=dark?'완료':'영업';state.removed=0
  }
  for(const gate of openForCrew){
   gate.setOpen(gate.open)
   if(!gate.open)openForCrew.delete(gate)
  }
  state.staff=active?2:0
  const span=scene&&typeof cam!=='undefined'&&cam?.isOrthographicCamera?(cam.top-cam.bottom)/cam.zoom:0
  const far=!active&&span>(batch.geometry===coarseGeometry?29:30)
  batch.geometry=far?coarseGeometry:geom
  state.lod=far?'overview':'detail' 
 }
 return {build,wall,clearance,tick,state,bays,sideDoors:[],
  // Staff service and the night crew use the same track.
  service(id,amount,staff=false){
   const b=bays.find(b=>b.id===Number(id))
   if(!b||!geom||(!staff&&amount>0))return false
   b.manual=staff?step(Number(amount)||0):0;b.permit=!!staff&&b.manual>0
   b.locked=!b.permit;turn(b,b.manual,b.height??1);return true
  },
  addMoving(mesh){live.add(mesh)},
  exterior1911(mesh){mesh.name='측문 안쪽 3D 통로';home.add(mesh);state.street=mesh},
  setOpen(id,fraction){this.sideDoors.find(g=>g.id===Number(id))?.setOpen(fraction)},
  detach(){
  batch.geometry=geom;for(const b of bays){b.veneer=null;b.manual=0;b.permit=false;b.rot=NaN}
  if(state.street)state.street.visible=true
  home.add(live)
 }}
})()
