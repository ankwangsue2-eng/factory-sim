;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const timed=C.timed
C.timed=(a,k,t,d,b)=>{
 timed(a,k,t,d,b)
 if(k!=='pay'||!a.target||!b||a.f!==b.f)return
 const cup=a.carry6?.find(x=>!x.off&&x.how==='cup')
 const coat=a.carry6?.find(x=>!x.off&&x.how==='forearm')
 if(cup&&coat){coat.side=cup.side;coat.fold36=true}
 const m=cup?+(cup.side<0):+(a.xs6>0)
 a.xs6=m?1:-1;a.xk6=a.since
 const pair={a,b,m,token:a.target}
 a.card39=b.card39=pair
}
Q.finishWork=(a,i,t,M,stride,per,hand)=>{
 const c=a.card39
 if(!c||!a.target||a.target!==c.token||c.b.target!==c.a.target||c.a.f!==c.b.f)return
 const u=a.handover||0,w=C.ease((u-.21)/.21)*C.ease((.79-u)/.21)
 if(!w)return
 const [x,z,y]=c.token,yaw=atan2(c.b.rx-c.a.rx,c.b.ry-c.a.ry),back=a===c.b
 const h=G.PEOPLE_FLOOR?.[a.f?.key]?.ground||0
 const k=i*stride+18*12,edge=back?.038:-.038
 // Keep the original 54 x 86 mm slab, its colour and its single owner.
 // Its opposite long-axis ends meet the two pinches.
 const p=[x+edge*sin(yaw),y+.03+h,z+edge*cos(yaw)]
 const matrix=[cos(yaw),0,sin(yaw),x,0,1,0,y+.03+h,-sin(yaw),0,cos(yaw),z]
 if(a.draw?.prop===3)for(let n=0;n<12;n++)M[k+n]+=(matrix[n]-M[k+n])*w
 Q.contact(a,i,p,yaw+(back?PI:0),w,M,stride,per,hand,'card',back?0:c.m)
}

})(globalThis)
