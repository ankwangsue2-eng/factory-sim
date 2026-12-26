// 움직이는 것 그리기: 카트·장바구니·봉투·문짝… 을 드는 물건(props6)과 같은 한 묶음에 얹음 → 그리기 횟수가 늘지 않음.
// 물건 하나 = {kind, x,y,z, yaw, pitch, roll(바퀴 각), size[3](늘림), tint, show}. 자리는 부르는 쪽이 바꾸고 여기는 보이는 것만 골라 넘김.
function createMoving(){
 const all=new Set(),out=[],{sin,cos}=Math
 function add(kind,o={}){const q={kind,x:0,y:0,z:0,yaw:0,pitch:0,roll:0,size:null,tint:null,show:true,r:.75,M:new Float32Array(12),...o};all.add(q);return q}
 function matrix(q){// 3×4 줄 우선: 도는 차례 = 앞뒤 기울기 → 좌우 돌기
  const c=cos(q.yaw),s=sin(q.yaw),p=cos(q.pitch),t=sin(q.pitch),[a,b,d]=q.size||[1,1,1],M=q.M
  M[0]=c*a;M[1]=s*t*b;M[2]=s*p*d;M[3]=q.x;M[4]=0;M[5]=p*b;M[6]=-t*d;M[7]=q.y;M[8]=-s*a;M[9]=c*t*b;M[10]=c*p*d;M[11]=q.z;return M}
 // see(x,y,z,r) = 화면에 보이나
 function list(see){out.length=0;for(const q of all){if(!q.show||see&&!see(q.x,q.y+.4,q.z,q.r))continue;if(!q.free)matrix(q);out.push(q)}return out}
 return {all,add,drop:q=>all.delete(q),list,matrix}
}
// 놓인 물건 틀에서 한 점의 세상 자리
function spotOf(q,x,y,z){const c=Math.cos(q.yaw),s=Math.sin(q.yaw);return [q.x+c*x+s*z,q.y+y,q.z-s*x+c*z]}
if(typeof module!=='undefined')module.exports={createMoving,spotOf}
