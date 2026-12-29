/* AN'S · fast47 — three r147 의 모양 셈을 같은 값 그대로 빠르게(12/29, "3초 안에 다 열리게").
   점 하나마다 getX·getY·getZ 를 부르던 것을 숫자 배열을 바로 읽게만 바꿈. 더하고 곱하는 차례와 끝수 깎이는 자리(32비트)까지 원래와 같아 결과가 한 자리도 안 다름.
   보통 자료(BufferAttribute, 세 칸, normalized 아님)일 때만. 나머지는 원래 함수. 견주기 node tools/fast47_check.cjs · 끄기 &fast47=0 */
;(function(G){
'use strict'
const T=G.THREE;if(!T||G.location&&/[?&]fast47=0(&|$)/.test(G.location.search))return
const plain=a=>!!a&&a.isBufferAttribute===true&&!a.isInterleavedBufferAttribute&&!a.isGLBufferAttribute&&a.itemSize===3&&a.normalized!==true&&a.getX===getX&&a.setXYZ===setXYZ&&ArrayBuffer.isView(a.array)
const A=T.BufferAttribute.prototype,getX=A.getX,setXYZ=A.setXYZ,V=T.Vector3.prototype,B=T.Box3.prototype,Q=T.BufferGeometry.prototype
const real=a=>a.array.length>=3*a.count/* 줄어든 배열(접어 둔 것)은 원래 길로 */
const from=V.fromBufferAttribute
V.fromBufferAttribute=function(a,i){
 if(a.isInterleavedBufferAttribute||a.normalized||a.getX!==getX)return from.call(this,a,i)
 const v=a.array,k=i*a.itemSize;this.x=v[k];this.y=v[k+1];this.z=v[k+2];return this
}
const apply=A.applyMatrix4
A.applyMatrix4=function(m){
 if(!plain(this)||!real(this))return apply.call(this,m)
 const v=this.array,r=m.elements,a=r[0],b=r[1],c=r[2],d=r[3],e=r[4],f=r[5],g=r[6],h=r[7],i=r[8],j=r[9],k=r[10],l=r[11],p=r[12],q=r[13],s=r[14],t=r[15]
 for(let o=0,n=3*this.count;o<n;o+=3){
  const x=v[o],y=v[o+1],z=v[o+2],w=1/(d*x+h*y+l*z+t)
  v[o]=(a*x+e*y+i*z+p)*w;v[o+1]=(b*x+f*y+j*z+q)*w;v[o+2]=(c*x+g*y+k*z+s)*w
 }
 return this
}
const turn=A.applyNormalMatrix
A.applyNormalMatrix=function(m){
 if(!plain(this)||!real(this))return turn.call(this,m)
 const v=this.array,r=m.elements,a=r[0],b=r[1],c=r[2],d=r[3],e=r[4],f=r[5],g=r[6],h=r[7],i=r[8]
 for(let o=0,n=3*this.count;o<n;o+=3){
  const x=v[o],y=v[o+1],z=v[o+2],p=a*x+d*y+g*z,q=b*x+e*y+h*z,s=c*x+f*y+i*z,w=1/(Math.sqrt(p*p+q*q+s*s)||1)
  v[o]=p*w;v[o+1]=q*w;v[o+2]=s*w
 }
 return this
}
const box=B.setFromBufferAttribute
B.setFromBufferAttribute=function(t){
 if(!plain(t)||!real(t))return box.call(this,t)
 const v=t.array;let a=1/0,b=1/0,c=1/0,d=-1/0,e=-1/0,f=-1/0
 for(let o=0,n=3*t.count;o<n;o+=3){const x=v[o],y=v[o+1],z=v[o+2];if(x<a)a=x;if(y<b)b=y;if(z<c)c=z;if(x>d)d=x;if(y>e)e=y;if(z>f)f=z}
 this.min.set(a,b,c);this.max.set(d,e,f);return this
}
const ball=Q.computeBoundingSphere,bb=new T.Box3()
Q.computeBoundingSphere=function(){
 const t=this.attributes.position
 if(!plain(t)||!real(t)||this.morphAttributes.position)return ball.call(this)
 if(this.boundingSphere===null)this.boundingSphere=new T.Sphere()
 const c=this.boundingSphere.center,v=t.array;bb.setFromBufferAttribute(t);bb.getCenter(c)
 const cx=c.x,cy=c.y,cz=c.z;let m=0
 for(let o=0,n=3*t.count;o<n;o+=3){const x=cx-v[o],y=cy-v[o+1],z=cz-v[o+2],l=x*x+y*y+z*z;if(l>m||l!==l)m=l!==l||m!==m?NaN:l}
 this.boundingSphere.radius=Math.sqrt(m)
 if(isNaN(this.boundingSphere.radius))ball.call(this)
}
const normals=Q.computeVertexNormals
Q.computeVertexNormals=function(){
 const p=this.attributes.position,x=this.index;let n=this.attributes.normal
 if(!plain(p)||!real(p)||n!==undefined&&(!plain(n)||!real(n)||!(n.array instanceof Float32Array))||x&&(x.normalized||x.getX!==getX||x.itemSize!==1||x.array.length<x.count))return normals.call(this)
 if(n===undefined){n=new T.BufferAttribute(new Float32Array(3*p.count),3);this.setAttribute('normal',n)}else n.array.fill(0,0,3*n.count)
 const P=p.array,N=n.array
 if(x){
  const I=x.array
  for(let u=0,d=x.count;u<d;u+=3){
   const i=3*I[u],j=3*I[u+1],k=3*I[u+2]
   const ax=P[i],ay=P[i+1],az=P[i+2],bx=P[j],by=P[j+1],bz=P[j+2],cx=P[k],cy=P[k+1],cz=P[k+2]
   const ex=cx-bx,ey=cy-by,ez=cz-bz,fx=ax-bx,fy=ay-by,fz=az-bz,X=ey*fz-ez*fy,Y=ez*fx-ex*fz,Z=ex*fy-ey*fx
   // 셋을 먼저 다 읽고 나서 차례로 씀(같은 점이 두 번 든 세모도 원래와 같게)
   const a0=N[i]+X,a1=N[i+1]+Y,a2=N[i+2]+Z,b0=N[j]+X,b1=N[j+1]+Y,b2=N[j+2]+Z,c0=N[k]+X,c1=N[k+1]+Y,c2=N[k+2]+Z
   N[i]=a0;N[i+1]=a1;N[i+2]=a2;N[j]=b0;N[j+1]=b1;N[j+2]=b2;N[k]=c0;N[k+1]=c1;N[k+2]=c2
  }
 }else for(let o=0,d=3*p.count;o<d;o+=9){
  const bx=P[o+3],by=P[o+4],bz=P[o+5],ex=P[o+6]-bx,ey=P[o+7]-by,ez=P[o+8]-bz,fx=P[o]-bx,fy=P[o+1]-by,fz=P[o+2]-bz
  const X=ey*fz-ez*fy,Y=ez*fx-ex*fz,Z=ex*fy-ey*fx
  N[o]=N[o+3]=N[o+6]=X;N[o+1]=N[o+4]=N[o+7]=Y;N[o+2]=N[o+5]=N[o+8]=Z
 }
 for(let o=0,d=3*n.count;o<d;o+=3){const X=N[o],Y=N[o+1],Z=N[o+2],w=1/(Math.sqrt(X*X+Y*Y+Z*Z)||1);N[o]=X*w;N[o+1]=Y*w;N[o+2]=Z*w}
 n.needsUpdate=true
}
// 숫자판.from(보통 목록): 하나씩 꺼내 옮기던 것을 한 번에(12/30). 담기는 값은 같음. 고치는 함수가 딸린 것·목록이 아닌 것은 원래 길
const TA=Object.getPrototypeOf(Float32Array),from48=TA.from
if(typeof from48==='function')TA.from=function(a,...f){return !f.length&&typeof this==='function'&&(Array.isArray(a)||ArrayBuffer.isView(a)&&a.BYTES_PER_ELEMENT&&!(a instanceof DataView))&&!/^Big/.test(this.name)&&!/^Big/.test(a.constructor.name)?new this(a):from48.call(this,a,...f)}
G.Fast47={on:true}
})(globalThis)
