// The embedded B5 mark has transparent padding around two approved variants.
// Only sample the upper, charcoal row. A second tile carries the soft shadow.
const logoTex=cvT(1024,512,(g,w,h)=>{
  g.drawImage(logoImage,0,0,1024,256,0,0,w,256);
  g.save();g.globalAlpha=.46;g.filter='blur(4px)';
  g.drawImage(logoImage,0,0,1024,256,0,256,w,256);g.restore()
});
logoTex.wrapS=logoTex.wrapT=T.ClampToEdgeWrapping;logoTex.anisotropy=4;
// The lower embedded tile is the ivory / champagne lettering for a dark
// background. Keep its shapes and spacing, with warm spill behind the face.
const logoLit=cvT(1024,512,(g,w,h)=>{
  g.save();g.shadowColor='#ffb55ee0';g.shadowBlur=17;
  g.drawImage(logoImage,0,256,1024,256,0,0,w,256);
  g.shadowBlur=6;g.drawImage(logoImage,0,256,1024,256,0,0,w,256);g.restore();
  g.save();g.globalAlpha=.41;g.filter='blur(12px)';
  g.drawImage(logoImage,0,256,1024,256,0,256,w,256);g.restore()
});
logoLit.wrapS=logoLit.wrapT=T.ClampToEdgeWrapping;logoLit.anisotropy=4;
// An original wordless jewelry still life. All paths are drawn locally once.
const posterTex=cvT(1024,768,(g,w,h)=>{
  const r=rng(66129),tau=2*Math.PI;
  function ramp(t,colors){
    colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));return t
  }
  function disc(x,y,rad,c){
    g.fillStyle=c;g.beginPath();g.arc(x,y,rad,0,tau);g.fill()
  }
  function halo(x,y,rad,c){
    disc(x,y,rad,ramp(g.createRadialGradient(x,y,0,x,y,rad),[c+'ee',c+'38',c+'00']))
  }
  fill(g,0,0,w,h,ramp(g.createRadialGradient(600,340,10,590,270,670),['#4d746e','#1b4a47','#0a2d2f','#061a24','#03141e']));
  // Folded satin. The strands converge as they crest the lower right.
  function silk(dx,dy,theta,tones){
    g.save();g.translate(dx,dy);g.rotate(theta);
    const gr=ramp(g.createLinearGradient(-480,-55,460,190),tones);
    for(let i=0;i<240;i++){
      const f=i/240;g.beginPath();g.moveTo(-975,-180+380*f);
      g.bezierCurveTo(-360,-270+395*f,-220,390-320*f,70,87+120*f);
      g.bezierCurveTo(260,-112+175*f,320,-190+360*f,850,-530+715*f);
      g.strokeStyle=gr;g.lineWidth=1.8;g.globalAlpha=(.09+.16*r())*Math.sin(Math.PI*f);g.stroke()
    }g.restore()
  }
  silk(465,122,.53,['#06242b','#163131','#5c9a8b','#041620','#34625b']);
  silk(480,528,-.15,['#235758','#020d17','#3e6f68','#092b2b','#558d80']);
  for(let i=0;i<500;i++){
    const x=r()*w,y=r()*h;g.globalAlpha=r()*.66;
    if(i%11===0)halo(x,y,r()*13+1,'#efc17f');else disc(x,y,.45+1.3*r(),'#f6dba1')
  }g.globalAlpha=1;
  const gold=['#835226','#f3bf77','#fff7d2','#ad6d32','#4f2e23','#e6a365','#fff6cd','#8c552f'];
  function ring(x,y,a,b,ang,thick,front){
    g.save();g.translate(x,y);g.rotate(ang);
    for(const [k,c] of [[1,['#3e2118','#9e622b']],[.90,gold],[.64,gold.slice().reverse()],[.13,['#fae2a1','#fffdea','#cc8755','#ffeab4']]]){
      g.beginPath();g.ellipse(0,0,a+thick*(1-k)*.185,b+thick*(1-k)*.185,0,front?0:Math.PI,front?Math.PI:tau);
      g.strokeStyle=ramp(g.createLinearGradient(-a,-b*.3,a,.3*b),c);g.lineWidth=thick*k;g.stroke()
    }g.restore()
  }
  function pearl(x,y,a){
    g.save();g.translate(x,y);g.scale(a,a);
    disc(0,0,1,ramp(g.createRadialGradient(-.32,-.41,.02,0,0,1),['#fffcee','#fff1cf','#fae8ce','#dbc9bc','#c0aaa2','#a48d85','#63736e','#efd4ae']));
    g.beginPath();g.arc(0,0,.99,0,tau);g.clip();
    g.globalCompositeOperation='screen';
    halo(-.31,-.54,.49,'#ffeac4');halo(.2,.8,.67,'#e7a565');
    halo(-.93,.26,.7,'#7399ae');halo(.81,-.52,.6,'#a7bed3');
    g.rotate(-.44);g.fillStyle='#fffffaeb';g.beginPath();g.ellipse(-.042,-.595,.185,.077,.18,0,tau);g.fill();
    disc(-.302,-.55,.038,'#fff8e2');g.restore()
  }
  const orbit=[512,387,349,151,-.54];
  for(const f of [false,true])ring(526,372,294,294,0,6,f);
  ring(...orbit,24,false);ring(517,381,402,170,-.54,3,false);
  halo(552,374,290,'#e5b272');pearl(535,343,188);
  ring(...orbit,24,true);ring(517,381,402,170,-.54,3,true);
  for(let i=0;i<28;i++){
    const t=1.05+i*.049;pearl(526+294*Math.cos(t),372+294*Math.sin(t),6+7*Math.pow(Math.sin(i/27*Math.PI),2))
  }
  pearl(296,282,32);pearl(250,320,15);pearl(210,451,44);pearl(829,246,32);pearl(873,213,16);
  for(const [x,y,q] of [[344,143,52],[799,314,37],[338,598,39]]){
    g.save();g.translate(x,y);g.rotate(.36);g.globalCompositeOperation='screen';halo(0,0,q,'#f8c786');
    for(let i=0;i<2;i++){
      g.rotate(Math.PI/2);fill(g,-q,-1,2*q,2,ramp(g.createLinearGradient(-q,0,q,0),['#ffe29900','#fffde1','#ffe29900']))
    }g.restore()
  }
  fleck(g,w,h,62000,44,.085)
});
posterTex.wrapS=posterTex.wrapT=T.ClampToEdgeWrapping;posterTex.anisotropy=4;
const FMAT={
  box:P({vertexColors:true,side:T.DoubleSide,specular:0x0d0b09,shininess:36}),
  lamp:new T.MeshBasicMaterial({color:0xfff1d6,fog:false,side:T.DoubleSide}),
  glass:new T.MeshBasicMaterial({color:0xd4e2ec,transparent:true,opacity:.084,depthWrite:false,fog:false}),
  door:L({map:doorTex,emissiveMap:doorTex,emissive:0xffdcac}),
  logo:new T.MeshBasicMaterial({map:logoTex,transparent:true,depthWrite:false,fog:false}),
  poster:new T.MeshBasicMaterial({map:posterTex,toneMapped:false,fog:false})
};
doorTex.wrapS=doorTex.wrapT=T.ClampToEdgeWrapping;
FMAT.box.shadowSide=T.BackSide;
FMAT.box.onBeforeCompile=sh=>{
  sh.uniforms.uDusk=dark;
  sh.fragmentShader='uniform float uDusk;\n'+sh.fragmentShader.replace('#include <output_fragment>',
    'outgoingLight+=diffuseColor.rgb*vec3(1.,.77,.49)*(.092+.42*uDusk);\n#include <output_fragment>')
};
