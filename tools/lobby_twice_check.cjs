// 2·3층을 볼 때 1층 로비가 두 벌 겹쳐 그려지나(포스터 얼룩 판, 장부 35): node tools/lobby_twice_check.cjs
// index.html 이 쓰는 오려 내기 함수(apart27)를 그대로 꺼내 진짜 안 모형(packs/inside-1F.bin)에 돌리고, 로비 네모 안에 남은 넓이를 셈. 0 이어야 합격.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),A=path.join(__dirname,'../lab/gpt/a26/'),html=fs.readFileSync(A+'index.html','utf8')
const src=html.split('/*@apart27*/')[1]?.split('/*@apart27 끝*/')[0];if(!src||!/lobbyOnce\(L,!!below/.test(html)){console.log('✗ 오려 내기가 index.html 에서 빠짐');process.exit(1)}
const apart27=new Function(src+';return apart27')(),R=eval(fs.readFileSync(A+'packs/floor-1F.js','utf8').match(/const BELOW26=(\[\[.+?\]\])/)[1])
const b=zlib.gunzipSync(fs.readFileSync(A+'packs/inside-1F.bin')),buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),d=new DataView(buf),V=d.getUint32(4,true),F=d.getUint32(8,true),k=d.getFloat32(12,true),c=32+(V*6+3&~3),i=c+(V*3+3&~3)
const pos=Float32Array.from(new Int16Array(buf,32,V*3),v=>v*k),col=new Uint8Array(buf,c,V*3),idx=V<65536?new Uint16Array(buf,i,F*3):new Uint32Array(buf,i,F*3)
const area=(p,ix)=>{let n=0,all=0;for(let t=0;t<ix.length;t+=3){const [a,b,c]=[0,1,2].map(j=>[0,1,2].map(e=>p[ix[t+j]*3+e])),u=b.map((v,e)=>v-a[e]),w=c.map((v,e)=>v-a[e]),S=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2,x=(a[0]+b[0]+c[0])/3,y=-(a[2]+b[2]+c[2])/3;all+=S;if(R.some(r=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]))n+=S}return [n,all]}
const q=apart27(pos,[[col,3]],idx,R.map(([x,y,X,Y])=>[x-.03,y-.03,X+.03,Y+.03])),ix=Array.from({length:q.pos.length/3},(_,j)=>j),[n0,a0]=area(pos,idx),[n1,a1]=area(q.pos,ix)
console.log(`로비 네모 안 겹친 넓이 ${n0.toFixed(0)} → ${n1.toFixed(2)} m² · 네모 밖 ${(a0-n0).toFixed(0)} → ${(a1-n1).toFixed(0)} m² · 세모 ${F} → ${ix.length/3}`)
process.exit(n1>.01?1:0)
