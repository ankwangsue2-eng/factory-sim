'use strict';
const T=THREE, V=(...a)=>new T.Vector3(...a), Q=()=>new T.Quaternion(), col=c=>new T.Color(c), vec=p=>p.isVector3?p:V(...p), X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1), negY=V(0,-1,0)
const {sin,cos,sqrt,abs,exp,pow,max,min,atan2,PI}=Math, tau=PI*2
const sat=x=>max(0,min(1,x)),ease=u=>(u=sat(u),u*u*(3-2*u)),smooth=(a,b,t)=>ease((t-a)/(b-a)),bell=(x,w)=>exp(-(x*x)/(w*w)),mix=(a,b,u)=>a+(b-a)*u
T.ColorManagement.legacyMode=false
function group(p,name){let g=new T.Group;g.name=name||'';if(p)p.add(g);return g}
function mat(c,r=.8,m=0,extra={}){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra})}
function unlit(c,extra={}){return new T.MeshBasicMaterial({color:c,...extra})}
function add(p,g,m,n=''){let o=new T.Mesh(g,m);o.name=n;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function sphere(p,m,x,y,z,rx,ry,rz,n=16,k=10){
 let o=add(p,new T.SphereGeometry(1,n,k),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);return o}
function cube(p,m,x,y,z,w,h,d){let o=add(p,new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o}
function cylinder(p,m,x,y,z,a,b,h,n=24){let o=add(p,new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);return o}
function geo(arr,idx,uv,colors){
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setIndex(idx)
 if(uv?.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(colors?.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();return g}
function grid(p,m,n,w,cb,closed=false,reverse=false,name=''){
 let a=[],ix=[],uv=[],cs=[],s=closed?n:n+1
 for(let i=0;i<=w;i++)for(let j=0;j<s;j++){
   let v=cb(j/n,i/w,i,j)
   a.push(v[0],v[1],v[2]);if(v[3]!=null)uv.push(v[3],v[4]);if(v[5]!=null){const c=v[5];if(typeof c==='number')cs.push(c,c,c);else cs.push(c.r,c.g,c.b)}
   if(i<w&&j<n){let k=i*s+j,t=i*s+(j+1)%s;ix.push(k,k+s,t,t,k+s,t+s)}
 }
 if(reverse)ix.reverse()
 if(cs.length)m.vertexColors=true
 return add(p,geo(a,ix,uv,cs),m,name)
}
// Section rows use the original drawing's vertical scale. Z is forward.
function loft(p,m,rows,n,adjust,ox=0,oy=1680,oz=0){
 return grid(p,m,n,rows.length-1,(u,v,i)=>{
  let a=u*tau,[y,rx,f,b,dx=0]=rows[i],x=sin(a)*rx+dx,z=mix(b,f,(1+cos(a))/2)
  let point=[x+ox,oy-y,z+oz]
  if(adjust)adjust(point,a,i,y,x,z)
  return point
 },true)
}
function section(rows,y){
 if(y<=rows[0][0])return rows[0]
 let i=1;for(;i<rows.length;i++)if(rows[i][0]>=y)break
 if(i>=rows.length)return rows.at(-1)
 let r=rows[i],s=rows[i-1],u=(y-s[0])/(r[0]-s[0])
 return r.map((v,j)=>mix(s[j]||0,v,u))
}
function sample(rows,step){let r=[];for(let i=0;i<rows.length;i++)if(!i||i===rows.length-1||i%step===0)r.push(rows[i]);return r}
function rope(p,m,points,r=1,n=16,k=5,closed=false){
 let c=new T.CatmullRomCurve3(points.map(vec),closed)
 return add(p,new T.TubeGeometry(c,n,r,k,closed),m)
}
function texture(w,h,draw,srgb=true){
 let cn=document.createElement('canvas');cn.width=w;cn.height=h;draw(cn.getContext('2d'),w,h)
 let t=new T.CanvasTexture(cn);t.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=4;return t
}
function textTex(str,w,h,font,color){
 return texture(w,h,(c,w,h)=>{c.fillStyle=color;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,w/2,h*.53,w*.97)})
}
function plane(p,m,x,y,z,w,h){let o=add(p,new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);return o}
function basis(x,y,z){return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function countTriangles(o){let n=0;o.traverse(k=>{if(k.isMesh&&!k.userData.ink)n+=(k.geometry.index?.count||k.geometry.attributes.position.count)/3});return Math.round(n)}
function place(o,p){o.position.copy(vec(p));return o}
function lookAlong(a,b,aux){let y=a.clone().sub(b).normalize(),x=y.clone().cross(aux).normalize(),z=x.clone().cross(y);return basis(x,y,z)}
function darkOutline(p,width,color){
 let m=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:width},c:{value:col(color)}},
 vertexShader:'uniform float w; void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*w; gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform vec3 c; void main(){gl_FragColor=vec4(c,1.); \n#include <encodings_fragment>\n}'})
 let o=add(p,p.geometry,m);o.castShadow=o.receiveShadow=false;o.userData.ink=true;o.frustumCulled=false;return o
}
const ink=unlit(0x292328),warmInk=unlit(0x643c30),shadowCloth=mat(0x25242a),cream=mat(0xfff6e5),skin=mat(0xf6cbb1),metal=mat(0xd7b475,.35,.38),black=mat(0x202025)
let refImage=new Image()

