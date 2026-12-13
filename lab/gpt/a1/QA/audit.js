()=>{
 let hit=0,back=0,float=0,near=Infinity
 function check(x,z,w,d){
 for(let [[a,b],[u,v]] of walls){
 let dx=Math.max(0,Math.min(a,u)-x,x-Math.max(a,u))-w-.08,dz=Math.max(0,Math.min(b,v)-z,z-Math.max(b,v))-d-.08
 near=Math.min(near,Math.max(dx,dz))
 if(dx<0&&dz<0)hit++
 }}
 parked.forEach(([x,z])=>check(x,z,2.22,1.025))
 for(let i=0;i<=1000;i++){
 let t=i/1000
 check(280.35,-44+28*t,1.025,2.22)
 for(let [x,z,l,r] of walks)check(x,z+cos(r)*l*t,.37,.49)
 let u=Math.max(0,2*t-1),az=t<.5?.289-1.156*t:-.289+.578*u*u*(3-2*u),ay=.082+.135*sin(pi*u)**2,d=.895+.022*cos(4*pi*t)-ay,L=Math.hypot(d,az),f=sqrt(.451**2-L*L/4)
 if(!(f>0&&d>0))back++
 if(t<=.5&&abs(ay-.026-.056)>1e-6)float++
 }
 return {hit,back,float,near,gl:R.getContext().getError()}
}
