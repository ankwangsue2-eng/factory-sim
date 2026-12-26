// 상품 묶음의 크기·자리(가구 안쪽 좌표)를 층 파일 상품표에서 뽑음 → tools/shops26_lots.json. node tools/shops26_lots.js
// 한 줄 = [번호, u0, v0, z0(놓인 판 높이), u1, v1, z1]. u = 가로(가운데 0), v = 앞(+)
const fs=require('fs'),P=__dirname+'/../lab/gpt/a26/packs/',I=Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(__dirname+'/shops26_items.json'))).map(([k,v])=>[k,v.items])),out={},rd=f=>fs.readFileSync(P+f,'utf8')
function json(s,i){let d=0,q=false,j=i;for(;;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')d++;else if((c==='}'||c===']')&&!--d)break}return JSON.parse(s.slice(i,j+1))}
const R=v=>+v.toFixed(4)
{ // 4층
 const s=rd('floor-4F.js'),t=json(s,s.indexOf('const stockTables=[')+18),o=out['4F']={}
 for(const f of t){const q=I['4F'][f.도면번호];if(!q)continue;const W=q.w,D=q.d,top=f.틀==='위'
  o[f.도면번호]=f.진열.map((e,n)=>{let [x0,x1]=e.가로,[d0,d1]=e.안쪽,u0=x0-W/2,u1=x1-W/2,v0=D/2-d1,v1=D/2-d0,z0=e.바닥
   if(top)z0=f.단차&&e.바닥>=f.상판+f.단차-.005?f.상판+f.단차:f.상판
   if(e.받침==='봉'&&f.틀==='네팔'){const t=e.돌림*Math.PI/180,S=Math.sin(t),C=Math.cos(t),a=Math.abs(S)>.5,L=a?x1-x0:d1-d0,r=(a?W:D)/2-L/2,g=(a?d1-d0:x1-x0)*.97,u=S*r,v=C*r;u0=u-(a?L:g)/2;u1=u+(a?L:g)/2;v0=v-(a?g:L)/2;v1=v+(a?g:L)/2}
   else if(e.받침==='봉'){v0=-Math.min(e.안쪽[1]-e.안쪽[0],.5)/2;v1=-v0;const b=e.봉진열;if(b){u0=Math.min(...b.xs)-W/2-b.thickness/2;u1=Math.max(...b.xs)-W/2+b.thickness/2}}
   if(e.여분)v0=Math.min(v0,D/2-e.여분[1])
   return [n,R(u0),R(v0),R(z0),R(u1),R(v1),R(e.위)]})}
}
{ // 5층: 상품 그리는 함수(bay5)를 그대로 돌려 묶음마다 크기를 잼
 const s=rd('floor-5F.js'),L=s.split('\n'),w={sectionFloors12:[]};new Function('window',L[0])(w);const p=w.sectionFloors12[4].unit5,o=out['5F']={}
 const a=s.indexOf('const rows5='),b=s.indexOf('let sales5=null'),c=s.indexOf('const ends5='),d=s.indexOf('\n // 5F custom merchandising'),e=s.lastIndexOf('}',d)
 const f=new Function(s.slice(a,b)+s.slice(c,e+1)+';return {rows5,bay5}')(),M=new Map(p.items)
 for(const r of f.rows5()){const i=r[0],q0=M.get(i),q=I['5F'][i];if(!q0||!q)continue
  const g=f.bay5(r,{...q0,w:q.w,d:q.d,h:q.h},p.rooms[q0.room],2,{},null,0);let n=0;o[i]=[]
  for(const [k,x,y] of g.ranges){if(k==='@frame')continue;const B=[9,9,9,-9,-9,-9];for(let j=x;j<y;j+=9){const V=[g.geo[j],g.geo[j+2],g.geo[j+1]];for(let t=0;t<3;t++){B[t]=Math.min(B[t],V[t]);B[t+3]=Math.max(B[t+3],V[t])}};if(y>x)o[i].push([n,...B.map(R)]);n++}}
}
{ // 6층: 줄(rows)과 여백 소품(extra) 순서대로
 const s=rd('floor-6F.js'),c=json(s,s.indexOf('const catalog=[{"id":"M01"')+14),o=out['6F']={}
 for(const e of c){const q=I['6F'][e.i];if(!q)continue
  o[e.i]=[...e.rows.map((r,n)=>{const hang=r[16]!==-1,z0=hang?r[7]:Math.min(r[7],r[13]);return [n,r[3]-r[5]/2,r[4]-r[6]/2,z0,r[3]+r[5]/2,r[4]+r[6]/2,r[8]].map(R)}),...e.extra.map((r,k)=>[e.rows.length+k,r[0]-r[2]/2,r[1]-r[3]/2,r[4],r[0]+r[2]/2,r[1]+r[3]/2,r[4]+r[5]].map(R))]}
}
{ // 1층: 줄(rows)과 장식(dress) 순서대로
 const s=rd('floor-1F.js'),c=json(s,s.indexOf('const catalog23=[')+16),o=out['1F']={}
 for(const e of c){if(!I['1F'][e.no])continue
  o[e.no]=[...e.rows.map((r,n)=>[n,r[3]-r[5]/2,r[4]-r[6]/2,r[13],r[3]+r[5]/2,r[4]+r[6]/2,r[8]].map(R)),...(e.dress||[]).map((r,k)=>[e.rows.length+k,r[1]-r[3]/2,r[2]-r[4]/2,r[5],r[1]+r[3]/2,r[2]+r[4]/2,r[5]+r[7]].map(R))]}
}
fs.writeFileSync(__dirname+'/shops26_lots.json',JSON.stringify(out));console.log(Object.entries(out).map(([k,v])=>k+' '+Object.keys(v).length).join(' · '))
