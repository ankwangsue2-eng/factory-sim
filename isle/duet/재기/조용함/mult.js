// 시대·성벽마다 지키는 쪽이 몇 배인가 (land.js 의 wayX 를 그대로 부름)
const s=require('./sim');const I=s.load(require('path').join(__dirname,'../../..'));s.start(I,{seed:1,size:'small',player:0});const S=I.S,L=I.Land,c={id:999,nation:0,wall:0},n=S.nations[0];
const E=['원시','고대','중세','화약','산업','대전','현대'],mx=e=>e<1?1:e<3?2:3;
const LV={농사꾼:'stake',싸움꾼:'rock',멋쟁이:'pot',똑똑이:'tower',장사꾼:'gun',뱃사람:'rock'};
for(let e=0;e<7;e++){n.era=e;for(const w of [0,mx(e)]){c.wall=w;const W=(1.1+w*.13)/1.1,o=[];let b=0,bl=0;for(const k in L.WAY){let p=0,l=0;for(const t in LV){n.trait=t;const q=L.ways(S,c).find(z=>z.k===k);if(q.no)continue;const v=1.6*W*q.x;if(q.love)l=Math.max(l,v);else p=Math.max(p,v);}if(p)o.push(L.WAY[k].t+' '+p.toFixed(2)+'/'+l.toFixed(2));b=Math.max(b,p);bl=Math.max(bl,l);}
 console.log(E[e],'성벽',w,'안방x성벽',(1.6*W).toFixed(2),'|',o.join(' , '),'| 가장 큰',b.toFixed(2),'잘하는 나라',bl.toFixed(2));}}
