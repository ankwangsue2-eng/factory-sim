/* '의자에 오기 전 앉음': 엉덩이가 내려갔는데(sit4 > .12) 그 밑에 자기 의자가 없으면 참.
   전에는 '예약한 자리'(a.slot)까지의 거리로 재서, 일어나면서 다음에 갈 의자를 예약하면 지금 의자에 멀쩡히 앉아 있어도 세었음.
   지금은 그 사람이 앉은 의자가 그려진 자리(뒤로 뺀 만큼·돈 만큼까지 seats9.js 에서 읽음)로 잼. 의자 없이 앉은 자세인 사람도 셈(전에는 빠져 있었음).
   휠체어(wheel36)와 계산대 안 붙박이 의자(stool)는 자기 의자를 몸에 붙이고 있어 뺌. */
const {hypot,sin,cos,abs,max}=Math
module.exports=(a,f,s)=>{
 if(!(a.sit4>.12)||a.stool||a.wheel36||a.ride6||a.wc33)return false
 const C=f.src.chairs,x=a.rx,z=a.ry
 // 의자 네모(폭·깊이)에서 몸 가운데까지. 앉고 서는 동안 엉덩이는 의자 앞 모서리에서 최대 0.35 m
 const gap=(c,p)=>{const k=cos(c[2]),n=sin(c[2]),X=c[0]+k*p[0]+n*p[1],Z=c[1]-n*p[0]+k*p[1],w=c[2]+p[2],u=x-X,v=z-Z;return hypot(max(0,abs(cos(w)*u-sin(w)*v)-max(c[4]??.43,c[8]||0)/2),max(0,abs(sin(w)*u+cos(w)*v)-(c[5]??.44)/2))}
 const j=a.chair>=0?a.chair:a.exitChair;if(!(j>=0))return true
 let d=gap(C[j],s.seats9?s.seats9.chair(f,j):[0,0,0])
 if(d>.35&&a.slide9&&C[j][8])for(let i=0;i<C.length;i++)if(C[i][8]&&abs(C[i][0]-x)<1.2&&abs(C[i][1]-z)<1.2)d=Math.min(d,gap(C[i],[0,0,0]))// 같은 긴 의자 위로 옮겨 앉는 중
 return d>.35}
