;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math
const timed=C.timed
const wrapped=new WeakMap()
Q.wrapGift=(a,b,item,t,d)=>{
 if(!C.winter||!a?.f||!b||a.f!==b.f||!item||!/^A0[1-6]_/.test(item.kind))return null
 let gift=wrapped.get(item)
 if(!gift){
  const id=item.id37??=++B.serial
  gift={a,b,t,d,id,box:item,side:item.side}
  wrapped.set(item,gift)
  item.gift38=id
  item.ribbon39=1+Math.abs((a.id*31+(+a.s?.id||0))%3)
  C.log('gift-packed39',{id,model:item.kind,shop:a.s?.id,floor:a.f.key})
 }
 a.gift38=b.gift38=gift
 return gift
}
C.timed=(a,k,t,d,b)=>{
 timed(a,k,t,d,b)
 if(b&&k==='bag')Q.wrapGift(a,b,a.new6,t,d)
}
Q.ribbon=(a,j,M,part,g,n,t)=>{
 const q=a.gift38
 if(!q||!q.box?.ribbon39||q.a.target?.kind37!=='bag'||q.a.target!==q.b.target)return
 const u=q.a.handover
 if(!(u>=0&&u<=1)||a!==(u<.5?q.b:q.a))return
 const v=a.contact37?.find(r=>r?.time===t&&r.token===q.a.target?.token37)
 if(!v)return
 const [x,y,z]=v.tip,col=[0,0xb7394b,0x267257,0xaf7028][q.box.ribbon39],r=a.ra
 // Small tied tag at the handle. The prop renderer keeps the original parcel.
 part(x,g+y-.061,z,.011,.088,.013,r,col)
 part(x,g+y-.034,z,.071,.014,.016,r,col)
 part(x,g+y-.035,z,.016,.019,.02,r,0xffd28d)
}
})(globalThis)
