/* Pure math, independent of Three.js. Original implementation; metres. */
const MATH = (()=>{
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, mod=(x,d)=>((x%d)+d)%d;
 const keys=[0,.1,.2,.36,.5,.6,.7,.8,.9,.96,1];
 const poses=[[.348,.075,.20],[.232,.075,0],[.116,.075,0],[-.0696,.075,0],[-.232,.075,0],[-.348,.075,-.35],[-.25,.19,-.65],[0,.26,0],[.25,.17,.20],[.32,.10,.20],[.348,.075,.20]];
 function foot(phase){let f=mod(phase,1);for(let i=0;i<10;i++)if(f<keys[i+1])return poses[i].map((v,j)=>lerp(v,poses[i+1][j],(f-keys[i])/(keys[i+1]-keys[i])));return poses[0].slice()}
 function gait(phase){let feet=[foot(phase),foot(phase+.5)],hip=Math.min(.98,...feet.map(a=>a[1]+Math.sqrt(Math.max(0,.914**2-a[0]**2))));return {hip,legs:feet.map(([z,y,pitch],i)=>{const x=(i?1:-1)*.095,dy=y-hip,d=Math.hypot(dy,z),h=Math.sqrt(Math.max(0,.46**2-d*d/4));return {hip:[x,hip,0],knee:[x,hip+dy/2+z/d*h,z/2-dy/d*h],ankle:[x,y,z],pitch}})}}
 function path(points,travel){let len=0;for(let i=1;i<points.length;i++)len+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);let d=mod(travel,len*2),reverse=d>len;if(reverse)d=2*len-d;for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||i===points.length-1){let t=clamp(d/l,0,1);return {x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),yaw:Math.atan2(b[0]-a[0],b[1]-a[1])+(reverse?Math.PI:0)}}d-=l}}
 function bounds(p){return [Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))]}
 function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
 return {clamp,lerp,mod,foot,gait,path,bounds,inside};
})();
if(typeof module!=='undefined')module.exports=MATH;
