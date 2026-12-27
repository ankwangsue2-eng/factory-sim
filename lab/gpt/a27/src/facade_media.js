// Day and night glyphs, rendered once using jyp.js 382–387 logoDraw
// in a 1024 x 512 canvas. The exterior has wider type than the B5 inlay.
// No serif fallback at runtime. Only glows and the shadow use canvas filters.
await faceLogo.decode();
const logoTex=cvT(1024,512,(g,w,h)=>{
  g.drawImage(faceLogo,0,0,1024,256,0,0,w,256);
  g.save();g.globalAlpha=.55;g.filter='blur(6px)';
  g.drawImage(faceLogo,0,0,1024,256,0,256,w,256);g.restore()
});
logoTex.wrapS=logoTex.wrapT=T.ClampToEdgeWrapping;logoTex.anisotropy=4;
// The lower embedded tile is the ivory / champagne lettering for a dark
// background. Keep its shapes and spacing, with warm spill behind the face.
const logoLit=cvT(1024,512,(g,w,h)=>{
  g.save();g.shadowColor='rgba(255,196,120,.9)';g.shadowBlur=26;
  g.drawImage(faceLogo,0,256,1024,256,0,0,w,256);
  g.shadowBlur=10;g.drawImage(faceLogo,0,256,1024,256,0,0,w,256);g.restore();
  g.save();g.globalAlpha=.22;g.shadowColor='rgba(255,190,110,.55)';g.shadowBlur=30;
  g.drawImage(faceLogo,0,256,1024,256,0,256,w,256);g.restore()
});
logoLit.wrapS=logoLit.wrapT=T.ClampToEdgeWrapping;logoLit.anisotropy=4;
// The original 1024 x 786 cover and posterText() are embedded from jyp.js.
// Record glyphs at the actual paint operation, including its spaced runs.
posterCv.dataset.art='onyvere';
const posterCtx=posterCv.getContext('2d'),ink=[];
posterCtx.drawImage(onyvereImage,0,0,PW,PHh);
{
  const paint=posterCtx.fillText;
  posterCtx.fillText=function(t,x,y,...others){
    let row=ink[ink.length-1];
    if(row?.y!==y)ink.push(row={text:'',x,y,font:this.font});
    row.text+=t;
    return paint.call(this,t,x,y,...others)
  };
  posterText(posterCtx);
  delete posterCtx.fillText
}
posterTex.needsUpdate=true;
posterTex.wrapS=posterTex.wrapT=T.ClampToEdgeWrapping;posterTex.anisotropy=4;
const FMAT={
  box:P({vertexColors:true,side:T.DoubleSide,specular:0x0d0b09,shininess:36}),
  lamp:new T.MeshBasicMaterial({color:0xfff1d6,fog:false,side:T.DoubleSide}),
  glass:new T.MeshBasicMaterial({color:0xe4eef2,transparent:true,opacity:.16,depthWrite:false,fog:false}),
  door:L({map:doorTex,emissiveMap:doorTex,emissive:0xffdcac}),
  logo:new T.MeshBasicMaterial({map:logoTex,transparent:true,depthWrite:false,fog:false}),
  poster:L({map:posterTex,emissive:0xffffff,emissiveMap:posterTex,emissiveIntensity:.3})
};
doorTex.wrapS=doorTex.wrapT=T.ClampToEdgeWrapping;
FMAT.box.shadowSide=T.BackSide;
FMAT.box.onBeforeCompile=sh=>{
  sh.uniforms.uDusk=dark;
  sh.fragmentShader='uniform float uDusk;\n'+sh.fragmentShader.replace('#include <output_fragment>',
    'outgoingLight+=diffuseColor.rgb*vec3(1.,.77,.49)*(.092+.42*uDusk);\n#include <output_fragment>')
};
