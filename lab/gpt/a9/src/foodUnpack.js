// B1. Keep each attribute as a view into the decoded buffer. No JSON vertex
// expansion, client-side geometry generation, network request or worker needed.
async function unpackFood(T, base64, options={}) {
  // Identical to B1/dept_food.js, including the entrance and exit stickers.
  function stkMat(T){if(T.__foodStkM)return T.__foodStkM;let map=null;if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const g=cv.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  /* 입구 판: 흰 바탕·회색 테 + 초록 작은 세모(도형) + '들어가는 곳' */g.fillStyle='#F4F1EA';g.fillRect(0,0,320,192);g.strokeStyle='#9C9A94';g.lineWidth=6;g.strokeRect(5,5,310,182);g.fillStyle='#2E8B4A';g.beginPath();g.moveTo(160,22);g.lineTo(196,72);g.lineTo(124,72);g.closePath();g.fill();g.fillStyle='#2B2A28';g.font="700 46px 'Noto Sans KR','Malgun Gothic',sans-serif";g.fillText('들어가는 곳',160,128);
  /* 출구 스티커: 흰 바탕 + 빨간 금지 동그라미(가로 막대) + '출구' + 작은 '들어오지 마세요' */g.fillStyle='#FFFFFF';g.fillRect(320,0,192,256);g.strokeStyle='#D9D6D0';g.lineWidth=4;g.strokeRect(322,2,188,252);g.strokeStyle='#C8322A';g.lineWidth=14;g.beginPath();g.arc(416,84,56,0,Math.PI*2);g.stroke();g.fillStyle='#C8322A';g.fillRect(380,76,72,16);
  g.fillStyle='#2B2A28';g.font="700 44px 'Noto Sans KR','Malgun Gothic',sans-serif";g.fillText('출구',416,180);g.font="500 21px 'Noto Sans KR','Malgun Gothic',sans-serif";g.fillText('들어오지 마세요',416,226);
  map=new T.CanvasTexture(cv);if(T.sRGBEncoding)map.encoding=T.sRGBEncoding;map.anisotropy=4}
 return T.__foodStkM=new T.MeshLambertMaterial({map,color:map?0xffffff:0xF4F1EA,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,fog:false,name:'food_sticker'})}
  // The fallback only accepts the fixed gzip header emitted by foodPack.cjs.
  // It is for WebViews that implement WebGL but lack DecompressionStream.
  function inflate9(src,expected) {
    if(src[0]!==31||src[1]!==139||src[2]!==8||src[3]!==0)throw Error('B1 gzip header')
    let i=10,bits=0,n=0,k=0
    const out=new Uint8Array(expected)
    function take(count){
      while(n<count){
        if(i>=src.length)throw Error('B1 gzip EOF')
        bits|=src[i++]<<n
        n+=8
      }
      const value=bits&((1<<count)-1)
      n-=count
      bits>>>=count
      return value
    }
    function tree(lengths){
      const counts=new Uint16Array(16),next=new Uint16Array(16),buckets=[]
      let max=0
      for(const len of lengths)if(len){counts[len]++;if(len>max)max=len}
      for(let j=1;j<=max;j++){
        next[j]=(next[j-1]+counts[j-1])<<1
        if(counts[j])buckets[j]=new Map()
      }
      lengths.forEach((len,idx)=>{if(len)buckets[len].set(next[len]++,idx)})
      return function(){
        let word=0
        for(let j=1;j<=max;j++){
          word=word*2+take(1)
          if(buckets[j]){
            const symbol=buckets[j].get(word)
            if(symbol!==undefined)return symbol
          }
        }
        throw Error('B1 invalid symbol')
      }
    }
    const baseLen=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258]
    const codes=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]
    let last=0
    while(!last){
      last=take(1)
      const type=take(2)
      let literal,distance
      if(type===0){
        n=bits=0
        const size=take(16)
        if(take(16)!==(size^65535)||i+size>src.length)throw Error('B1 stored block')
        out.set(src.subarray(i,i+size),k)
        k+=size;i+=size
        continue
      }else if(type===1){
        literal=tree(Array.from({length:288},(_,j)=>j<144?8:j<256?9:j<280?7:8))
        distance=tree(Array(32).fill(5))
      }else if(type===2){
        const nl=take(5)+257,nd=take(5)+1,nc=take(4)+4,lens=Array(19).fill(0)
        for(let j=0;j<nc;j++)lens[codes[j]]=take(3)
        const decode=tree(lens),all=[]
        while(all.length<nl+nd){
          const a=decode()
          if(a<16)all.push(a)
          else{
            const len=a===16?all[all.length-1]:0
            const repeats=a===16?take(2)+3:a===17?take(3)+3:take(7)+11
            for(let j=0;j<repeats;j++)all.push(len)
          }
        }
        if(all.length!==nl+nd)throw Error('B1 invalid code count')
        literal=tree(all.slice(0,nl))
        distance=tree(all.slice(nl))
      }else throw Error('B1 reserved block')
      for(;;){
        const word=literal()
        if(word===256)break
        if(word<256){out[k++]=word;continue}
        const ix=word-257
        const len=baseLen[ix]+take(ix<8||ix===28?0:(ix>>2)-1)
        const sym=distance()
        const extra=(sym>>1)-1
        const back=sym<4?sym+1:1+((2+(sym&1))<<extra)+take(extra)
        if(ix>28||sym>29||back>k||k+len>expected)throw Error('B1 invalid distance')
        for(let j=0;j<len;j++){out[k]=out[k-back];k++}
      }
    }
    if(k!==expected)throw Error('B1 unpacked length')
    let crc=-1
    const lut=new Int32Array(256)
    for(let j=0;j<256;j++){
      let x=j
      for(let q=0;q<8;q++)x=(x>>>1)^((x&1)?0xedb88320:0)
      lut[j]=x
    }
    for(let j=0;j<k;j++)crc=(crc>>>8)^lut[(crc^out[j])&255]
    if((crc^-1)!==new DataView(src.buffer,src.byteOffset).getInt32(src.length-8,true))throw Error('B1 CRC')
    return out.buffer
  }
  let packed
  if(typeof Uint8Array.fromBase64==='function')packed=Uint8Array.fromBase64(base64)
  else {
    const s=atob(base64)
    packed=new Uint8Array(s.length)
    for(let j=0;j<s.length;j++)packed[j]=s.charCodeAt(j)
  }
  const expected=new DataView(packed.buffer,packed.byteOffset).getUint32(packed.byteLength-4,true)
  if(!expected||expected>64*1024*1024)throw Error('B1 invalid size')
  let buffer
  if(!options.compat && typeof DecompressionStream==='function' && typeof Blob.prototype.stream==='function'){
    const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
    buffer=await new Response(stream).arrayBuffer()
  }else buffer=inflate9(packed,expected)
  const view=new DataView(buffer)
  if(buffer.byteLength!==expected||view.getUint32(0,true)!==0x39463142)throw Error('B1 model format')
  const length=view.getUint32(4,true),first=(length+11)&~3
  const h=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,length)))
  if(h.revision!==T.REVISION||h.level!=='B1')throw Error('B1 version')
  const group=new T.Group(),materials={}
  group.name=h.name
  for(const [id,r] of Object.entries(h.materials)){
    if(id==='food_sticker'){
      const old=T.__foodStkM
      T.__foodStkM=null
      materials[id]=stkMat(T)
      if(old===undefined)delete T.__foodStkM
      else T.__foodStkM=old
      continue
    }
    const m=materials[id]=new T[r.type](r.values)
    m.color.fromArray(r.color)
    if(r.emissive)m.emissive.fromArray(r.emissive)
    if(r.texture){
      const a=r.texture
      const tx=m.map=new T.DataTexture(new Uint8Array(buffer,first+a.offset,a.length),a.width,a.height,a.values.format,a.values.type)
      Object.assign(tx,a.values)
      tx.needsUpdate=true
    }
  }
  let triangles=0
  for(const r of h.meshes){
    const g=new T.BufferGeometry()
    for(const [key,a] of Object.entries(r.attributes)){
      const data=new Float32Array(buffer,first+a.offset,a.length)
      g.setAttribute(key,new T.BufferAttribute(data,a.itemSize,a.normalized))
    }
    g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(r.center),r.radius)
    triangles+=g.attributes.position.count/3
    const mesh=new T.Mesh(g,materials[r.material])
    mesh.name=r.name
    mesh.renderOrder=r.order
    mesh.matrixAutoUpdate=false
    mesh.updateMatrix()
    group.add(mesh)
  }
  if(h.stat.tris!==triangles||h.stat.calls!==group.children.length)throw Error('B1 mesh mismatch')
  return {group,materials,labels:h.labels,stat:h.stat}
}
