const fs=require('fs'), path=require('path'), z=require('zlib'), vm=require('vm')
// node tools/parking41.cjs [--check] · 내장된 주차장 법선 표 재생성
const crypto=require('node:crypto')
const dir=path.resolve(__dirname,'../lab/gpt/a26/packs')
function stamp(name){
 const b=fs.readFileSync(path.join(dir,'cars26',name+'.bin'))
 return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex').slice(0,8)
}
const src=fs.readFileSync(path.join(dir,'cars26.js'),'utf8')
const ctx={Math,Uint8Array,Uint32Array,DataView,TextDecoder,Uint16Array,Map,normals:[]}
vm.createContext(ctx)
vm.runInContext('const TRI=32,CORN=96,TW=2048,{floor,ceil,hypot,abs}=Math;\n'+src.slice(src.indexOf('function decode('),src.indexOf('function sheet('))+'\n'+src.slice(src.indexOf('function regroup('),src.indexOf('async function normals41(')).replace('if(n)normal=oct(n)','if(n)normal=oct(n);normals.push(n?normal>>>13:65536)'),ctx)
const open=k=>{let b=z.gunzipSync(fs.readFileSync(path.join(dir,'cars26/'+k+'.bin')));return ctx.open(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))}
let h=open('hide'),base=open('base'),pos=0,parts=[],all=[]
for(let [i,c] of h.h.cars.entries()){
 const n=c.groups*(1+h.h.mw*4+96),b=h.b.subarray(pos,pos+n);pos+=n
 const {key}=base.h.cars[i],o=open('near-'+key),q=ctx.decode(o.b,0,[o.h.near],o.h.nearN)
 ctx.normals=[];const g=ctx.regroup(q,o.h.near,o.h.nearN,{...c,mw:h.h.mw,b},base.h.pal)
 if(!g)throw Error(key)
 const a=ctx.normals;parts.push([key,c.sig,c.tris,g.n,a.length,all.length,stamp('near-'+key)]);all.push(...a)
}
const len=all.length,raw=Buffer.alloc(len*2+Math.ceil(len/8))
for(let i=0;i<len;i++){const n=all[i];if(n===65536)raw[2*len+(i>>3)]|=1<<(i&7);else raw.writeUInt16LE(n,2*i)}
if(!len)throw Error('법선 자료 누락')
const data=z.gzipSync(raw,{level:9}).toString('base64').match(/.{1,256}/g)
const next=[
 'const parkBake41={',
 " base:'"+stamp('base')+"',hide:'"+stamp('hide')+"',count:"+len+",",
 ' rows:'+JSON.stringify(parts)+',',
 ' data:[',
 data.map(s=>"  '"+s+"'").join(',\n'),
 " ].join('')",
 '}'
].join('\n')
const file=path.join(dir,'parking.js'),s=fs.readFileSync(file,'utf8')
const i=s.indexOf('const parkBake41={'),j=s.indexOf('\nglobalThis.Park41=',i)
if(i<0||j<0)throw Error('주차장 자료 위치 확인 필요')
if(process.argv.includes('--check')){
 const old=vm.runInNewContext('('+s.slice(i+'const parkBake41='.length,j)+')')
 if(old.base!==stamp('base')||old.hide!==stamp('hide')||JSON.stringify(old.rows)!==JSON.stringify(parts)||old.count!==len||!z.gunzipSync(Buffer.from(old.data,'base64')).equals(raw))throw Error('다시 생성 필요')
}else fs.writeFileSync(file,s.slice(0,i)+next+s.slice(j))
console.log('주차장 차량',parts.length,'종, 법선',len,'건')
