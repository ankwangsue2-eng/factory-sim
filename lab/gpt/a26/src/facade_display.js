// The original bay arrangement (models, bag groups and plinths) remains in
// facadeShop. Give the display forms bent sleeves, tailored cloth and trim.
function mannequin(a,x,y,z,yaw,dress){
  const skin='#E7E6E2',shoe='#B6B7BB',accent='#c9a36b',v=T.Vector3;
  const add=(g,c,dx=0,dy=0,dz=0)=>{g.translate(dx,dy,dz);vcGeo(a,g,c,x,y,z,yaw)};
  const oval=(dx,dy,dz,w,h,d,c)=>{
    const g=new T.SphereGeometry(1,compact?6:10,compact?4:6);g.scale(w,h,d);add(g,c,dx,dy,dz)
  };
  const segment=(p,q,r0,r1,c)=>{
    const mid=new v(...p),dir=new v(...q).sub(mid);
    mid.addScaledVector(dir,.5);const g=new T.CylinderGeometry(r1,r0,dir.length(),compact?5:8,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new v(0,1,0),dir.normalize()));
    add(g,c,mid.x,mid.y,mid.z)
  };
  add(new T.CylinderGeometry(.263,.27,.06,compact?10:18),'#4e4943',0,.03);
  add(new T.CylinderGeometry(.262,.262,.015,compact?10:18),accent,0,.065);
  segment([0,.07,0],[0,.98,0],.016,.016,accent);
  for(const sign of [-1,1]){
    const h=sign===1?.025:-.024;
    segment([.078*sign,.165,h],[.085*sign,.57,sign>0?.035:0],.034,.062,skin);
    segment([.085*sign,.57,sign>0?.035:0],[.078*sign,1.06,0],.062,.075,skin);
    oval(.078*sign,.136,h+.042,.05,.055,.109,shoe);
    const p=[.194*sign,1.52,0],q=[.231*sign,1.25,.025],r=[.248*sign,1.02,.105];
    segment(p,q,.069,.054,dress);segment(q,r,.055,.038,dress);
    oval(...p,.066,.061,.068,dress);oval(...q,.052,.052,.052,dress);segment(q,[q[0],q[1]-.009,q[2]],.056,.056,'#C2C4C5');
    oval(r[0],r[1]-.055,r[2]+.016,.036,.084,.034,skin);
    add(new T.CylinderGeometry(.041,.041,.019,8),accent,...r)
  }
  const skirt=dress==='#2B2A28'||dress==='#5d4a3c';
  const profile=[[.31,skirt?.52:.66],[.308,skirt?.54:.68],[.217,.97],[.176,1.08],[.144,1.23],[.179,1.40],[.208,1.52],[.18,1.575],[.079,1.608]];
  const coat=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),compact?10:18);
  coat.scale(1,1,.67);add(coat,dress);
  const belt=new T.CylinderGeometry(.151,.151,.034,compact?10:18);belt.scale(1,1,.703);
  add(belt,'#473625',0,1.223);add(new T.BoxGeometry(.045,.037,.014),accent,0,1.223,.109);
  segment([0,1.579,0],[0,1.708,0],.057,.045,skin);
  oval(0,1.79,.007,.096,.135,.102,skin);
  for(const sign of [-1,1]){
    const p=[.101*sign,1.593,.058],q=[.003*sign,1.379,.126];
    segment(p,q,.015,.027,dress==='#efe7da'?'#d1b88b':'#594435')
  }
  oval(0,1.442,.142,.013,.017,.009,accent)
}
function bag(a,x,y,z,yaw,col){
  const add=(g,c,dx,dy,dz)=>{g.translate(dx,dy,dz);vcGeo(a,g,c,x,y,z,yaw)};
  const bag=new T.Shape();bag.moveTo(-.197,.015);bag.lineTo(.197,.015);
  bag.lineTo(.175,.282);bag.lineTo(-.175,.282);bag.closePath();
  const g=new T.ExtrudeGeometry(bag,{depth:.126,bevelThickness:.016,bevelSize:.014,bevelSegments:1});
  add(g,col,0,0,-.063);
  add(new T.BoxGeometry(.355,.113,.018),col,0,.226,.085);
  add(new T.BoxGeometry(.353,.006,.018),'#d1b784',0,.171,.088);
  add(new T.BoxGeometry(.065,.042,.016),'#d3b170',0,.172,.105);
  add(new T.BoxGeometry(.026,.014,.018),'#fff1c3',0,.172,.111);
  for(const d of (compact?[.045]:[-.039,.045]))add(new T.TorusGeometry(.105,.012,compact?4:5,compact?8:12,Math.PI),col,0,.293,d);
  for(const sign of [-1,1])add(new T.BoxGeometry(.029,.023,.038),'#c9ae7c',.105*sign,.308,.045)
}
