// Texture atlas baking, extend the last ink texel into UV gutters for bilinear filtering.
const fs=require('fs'),a=fs.readFileSync(0),W=2432,H=3420,mask=new Uint8Array(W*H)
for(let p=0,i=0;p<mask.length;p++,i+=3)mask[p]=Math.min(a[i],a[i+1],a[i+2])<231?1:0
const q=new Int32Array(W*H);let n=0,h=0
for(let i=W;i<W*(H-1);i++)if(mask[i]&&(!mask[i-1]||!mask[i+1]||!mask[i+W]||!mask[i-W]))q[n++]=i
for(;h<n;h++){
 let i=q[h];if(mask[i]>=16)continue
 for(let p of [i+1,i-1,i+W,i-W])if(mask[p]===0){
  mask[p]=mask[i]+1;for(let r=0;r<3;r++)a[p*3+r]=a[i*3+r];q[n++]=p
 }
}
fs.writeFileSync(1,a)
