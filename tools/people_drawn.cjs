/* 화면에 그려진 물건(people_drawn.py 가 뽑은 바닥 자국) ↔ 걷기 막힘 자료 견주기. tools/people_floor.cjs 가 부름.
   그려졌는데 막힘에 없는 덩어리를 네모로 덮어 돌려줌 → lab/people/drawn/<층>.json 에 적어 두고 그대로 막힘에 넣음 */
const fs=require('fs'),path=require('path'),zlib=require('zlib')
const X0=255,Z0=-68,U=.05,W=1800,H=2120,{floor,ceil,abs,min,max,cos,sin,hypot}=Math
function load(file){const b=zlib.gunzipSync(fs.readFileSync(file));return {lo:b.subarray(0,W*H),hi:b.subarray(W*H,W*H*2),who:b.subarray(W*H*2)}}
const pip=(x,z,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
function rectOn(M,x,z,w,d,a,m,v=1){const c=cos(a),s=sin(a),u=w/2+m,q=d/2+m,ex=abs(c)*u+abs(s)*q,ez=abs(s)*u+abs(c)*q
 for(let j=max(0,floor((z-ez-Z0)/U));j<=min(H-1,floor((z+ez-Z0)/U));j++)for(let i=max(0,floor((x-ex-X0)/U));i<=min(W-1,floor((x+ex-X0)/U));i++){const p=X0+(i+.5)*U-x,r=Z0+(j+.5)*U-z;if(abs(c*p-s*r)<=u&&abs(s*p+c*r)<=q)M[j*W+i]=v}}
function polyOn(M,p,v=1){const b=[min(...p.map(q=>q[0])),min(...p.map(q=>q[1])),max(...p.map(q=>q[0])),max(...p.map(q=>q[1]))];for(let j=max(0,floor((b[1]-Z0)/U));j<=min(H-1,floor((b[3]-Z0)/U));j++)for(let i=max(0,floor((b[0]-X0)/U));i<=min(W-1,floor((b[2]-X0)/U));i++)if(pip(X0+(i+.5)*U,Z0+(j+.5)*U,p))M[j*W+i]=v}
// dn = 걷는 격자에 넣는 자료, doors = 문, nav = 지금 자료로 만든 격자
function missing({lo,hi},dn,doors,nav,{slack=.055,chair=.15,skip=[]}={}){
 const C=new Uint8Array(W*H),near=new Uint8Array(W*H)
 for(const q of dn.items)rectOn(C,q[1],q[2],q[3],q[4],q[5],slack)
 for(const q of dn.chairs)rectOn(C,q[0],q[1],q[4]??.43,q[5]??.44,q[2],chair)
 for(const p of dn.cores)polyOn(C,p)
 for(const d of doors)if(d.pass||d.ev||d.live||d.card||/^card|카드/.test(d.name)){const a=Math.atan2(-d.tz,d.tx);if(d.live&&d.pass)rectOn(C,d.x,d.z,d.w-.06,1.2,a,0);rectOn(C,d.x,d.z,d.w+.12,d.ev?.5:/여닫이|^card|카드|swing/.test(d.name)?2*d.w/(d.w>1.3?2:1)+.1:.5,a,.02)}
 for(const s of skip)rectOn(C,...s,0)
 // 사람 몸(반지름 0.25 m)이 닿을 수 있는 칸만 봄
 const R=ceil(.27/U);for(let k=0;k<nav.N;k++){const i=floor((nav.X[k]-X0)/U),j=floor((nav.Y[k]-Z0)/U);for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++)if(a*a+b*b<=R*R)near[(j+b)*W+i+a]=1}
 const bad=new Uint8Array(W*H);for(let k=0;k<W*H;k++)if(lo[k]<160&&hi[k]>=20&&!C[k])bad[k]=1
 const seen=new Uint8Array(W*H),out=[]
 for(let k0=0;k0<W*H;k0++){if(!bad[k0]||seen[k0])continue
  const L=[k0];seen[k0]=1;for(let h=0;h<L.length;h++){const k=L[h];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const n=k+b*W+a;if(n>=0&&n<W*H&&bad[n]&&!seen[n]){seen[n]=1;L.push(n)}}}
  const touch=L.filter(k=>near[k]).length;if(!touch||L.length<2)continue
  let a=9e9,b=9e9,c=-1,d=-1,y0=255,y1=0;for(const k of L){const i=k%W,j=k/W|0;a=min(a,i);b=min(b,j);c=max(c,i);d=max(d,j);y0=min(y0,lo[k]);y1=max(y1,hi[k])}
  // 긴 가로 줄부터 묶어 네모로 덮음
  const set=new Set(L),rects=[];for(const k of [...L].sort((p,q)=>p-q)){if(!set.has(k))continue;let n=1;while(set.has(k+n)&&(k+n)%W)n++;let m=1;for(;;m++){let ok=true;for(let i=0;i<n;i++)if(!set.has(k+m*W+i)){ok=false;break}if(!ok)break}
   for(let j=0;j<m;j++)for(let i=0;i<n;i++)set.delete(k+j*W+i);rects.push([+(X0+(k%W+n/2)*U).toFixed(3),+(Z0+((k/W|0)+m/2)*U).toFixed(3),+(n*U).toFixed(3),+(m*U).toFixed(3)])}
  out.push({n:L.length,touch,box:[X0+a*U,Z0+b*U,X0+(c+1)*U,Z0+(d+1)*U].map(v=>+v.toFixed(2)),y:[y0,y1],rects})}
 return out.sort((p,q)=>q.touch-p.touch)
}
// 시험용: 그려진 자국 그대로(막힘 자료를 안 거치고) 사람 몸이 물건에 파묻혔는지. 문·의자(앉는 자리)·에스컬레이터만 뺌
function judge({lo,hi},dn,doors){const C=new Uint8Array(W*H);for(const q of dn.chairs)rectOn(C,q[0],q[1],q[4]??.43,q[5]??.44,q[2],.2);for(const p of dn.cores)polyOn(C,p)
 for(const d of doors)if(d.pass||d.ev||d.live||d.card||/^card|카드/.test(d.name)){const a=Math.atan2(-d.tz,d.tx);rectOn(C,d.x,d.z,d.w+.3,d.ev?.7:/여닫이|^card|카드|swing/.test(d.name)?2.4:.8,a,.05)}
 const B=new Uint8Array(W*H);for(let k=0;k<W*H;k++)if(lo[k]<150&&hi[k]>=25&&!C[k])B[k]=1
 return (x,z,r=.17)=>{const R=ceil(r/U),i=floor((x-X0)/U),j=floor((z-Z0)/U);let n=0;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const u=X0+(i+a+.5)*U-x,v=Z0+(j+b+.5)*U-z;if(u*u+v*v<r*r&&B[(j+b)*W+i+a])n++}return n}}
// 물건 네모 안에 그려진 칸의 비율
function shown({lo},q){let n=0,m=0;const c=cos(q.a),s=sin(q.a);for(let u=-q.w/2;u<=q.w/2;u+=.04)for(let v=-q.d/2;v<=q.d/2;v+=.04){const i=floor((q.x+c*u+s*v-X0)/U),j=floor((q.z-s*u+c*v-Z0)/U);if(i<0||j<0||i>=W||j>=H)continue;m++;if(lo[j*W+i]<160)n++}return m?n/m:1}
module.exports={shown,judge,load,missing,X0,Z0,U,W,H}
