// Static Three.js r147 portrait exporter. Bake child transforms only, in metres.
// A turntable angle or world transform on the head itself is deliberately ignored.
async function saveHeadGLB(group, meta = {}) {
  const R = THREE, bytes = [], materials = new Map(), maps = new Map();
  const doc = {
    asset:{version:'2.0', generator:"AN'S Portrait Studio"},
    scene:0, scenes:[{nodes:[0]}],
    nodes:[{name:group.name || 'Head', mesh:0, extras:meta}],
    meshes:[{name:'Head', primitives:[]}], materials:[],
    accessors:[], bufferViews:[], buffers:[{byteLength:0}]
  };
  const align = n => Math.ceil(n / 4) * 4;
  const clamp = n => Math.min(1, Math.max(0, n));
  const rgb = (c, k=1) => c ? [c.r,c.g,c.b].map(v => clamp(v*k)) : [1,1,1];
  function view(data,target) {
    const stream = doc.buffers[0], v = {buffer:0, byteOffset:stream.byteLength, byteLength:data.byteLength};
    if (target) v.target = target;
    bytes.push(data);
    stream.byteLength += align(v.byteLength);
    return doc.bufferViews.push(v)-1;
  }
  function accessor(data,n,bounds=false) {
    const floats = data instanceof Float32Array;
    if (!data.every(Number.isFinite)) throw Error('머리 좌표 또는 색상을 확인해 주세요.');
    const a = {
      bufferView:view(data, floats ? 34962 : 34963),
      componentType:floats ? 5126 : data instanceof Uint16Array ? 5123 : 5125,
      type:['','SCALAR','VEC2','VEC3','VEC4'][n], count:data.length/n
    };
    if (bounds) {
      a.min = Array(n).fill(Infinity); a.max = Array(n).fill(-Infinity);
      for (let i=0;i<data.length;i++) {
        const k = i%n;
        a.min[k] = Math.min(a.min[k], data[i]);
        a.max[k] = Math.max(a.max[k], data[i]);
      }
    }
    return doc.accessors.push(a)-1;
  }
  async function texture(tex) {
    if (maps.has(tex)) return maps.get(tex);
    const img = tex.image;
    if (!img?.width || !img.height) throw Error('원화 텍스처를 읽을 수 없습니다.');
    let canvas=img;
    if (!canvas.toBlob && !canvas.convertToBlob) {
      canvas=document.createElement('canvas');
      canvas.width=img.naturalWidth || img.width; canvas.height=img.naturalHeight || img.height;
      canvas.getContext('2d').drawImage(img,0,0);
    }
    const png = canvas.convertToBlob ? await canvas.convertToBlob({type:'image/png'}) :
      await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
    if (!png) throw Error('원화 무손실 저장에 실패했습니다.');
    if (!doc.images) {doc.images=[];doc.textures=[];doc.samplers=[];}
    const source = doc.images.push({mimeType:'image/png',bufferView:view(new Uint8Array(await png.arrayBuffer()))})-1;
    const wrap = x => x===R.RepeatWrapping ? 10497 : x===R.MirroredRepeatWrapping ? 33648 : 33071;
    const sampler = doc.samplers.push({wrapS:wrap(tex.wrapS),wrapT:wrap(tex.wrapT),magFilter:9729,minFilter:9987})-1;
    const index = doc.textures.push({source,sampler})-1;
    maps.set(tex,index);
    return index;
  }
  async function surface(m) {
    if (materials.has(m)) return materials.get(m);
    const pbr = {
      baseColorFactor:[...rgb(m.color),clamp(m.opacity ?? 1)],
      roughnessFactor:clamp(m.roughness ?? (m.isMeshPhongMaterial ? Math.sqrt(2/(m.shininess+2)) : .9)),
      metallicFactor:clamp(m.metalness ?? 0)
    };
    const mat = {name:m.name || 'Surface '+(materials.size+1),pbrMetallicRoughness:pbr};
    if (m.map) pbr.baseColorTexture={index:await texture(m.map)};
    if (m.side===R.DoubleSide) mat.doubleSided=true;
    if (m.transparent) mat.alphaMode='BLEND';
    else if (m.alphaTest>0) {mat.alphaMode='MASK';mat.alphaCutoff=clamp(m.alphaTest);}
    if (m.isMeshBasicMaterial) {
      doc.extensionsUsed=['KHR_materials_unlit'];
      mat.extensions={KHR_materials_unlit:{}};
    } else if (m.emissive) {
      mat.emissiveFactor=rgb(m.emissive,m.emissiveIntensity ?? 1);
      if (m.emissiveMap) mat.emissiveTexture={index:await texture(m.emissiveMap)};
    }
    const id=doc.materials.push(mat)-1;
    materials.set(m,id);
    return id;
  }
  async function emit(o,world) {
    const geo=o.geometry, a=geo.attributes, count=a.position.count;
    const total=geo.index?.count ?? count, range=geo.drawRange;
    const groups=Array.isArray(o.material) ? geo.groups : [{start:0,count:total}];
    const invT=new R.Matrix3().getNormalMatrix(world);
    const v=new R.Vector3(), t=new R.Vector2();
    for (const part of groups) {
      const m=Array.isArray(o.material) ? o.material[part.materialIndex] : o.material;
      if (!m?.visible || m.isShaderMaterial) continue;
      const start=Math.max(0,part.start,range.start), stop=Math.min(total,part.start+part.count,range.start+range.count);
      const size=3*Math.floor((stop-start)/3);
      if (size<3) continue;
      const back=m.side===R.BackSide, flip=(world.determinant()<0)!==back;
      const indices=count>=65535 ? new Uint32Array(size) : new Uint16Array(size);
      for (let i=0;i<size;i++) {
        const j=start+i, k=geo.index ? geo.index.getX(j) : j;
        if (!Number.isInteger(k) || k<0 || k>=count) throw Error('잘못된 얼굴 삼각형 번호입니다.');
        indices[flip && i%3 ? i+(i%3===1 ? 1 : -1) : i]=k;
      }
      const pos=new Float32Array(count*3), normals=a.normal && new Float32Array(count*3);
      const map=m.map || m.emissiveMap, uv=a.uv && map && new Float32Array(count*2);
      const channels=a.color?.itemSize===4 ? 4 : 3;
      const colors=a.color && m.vertexColors && new Float32Array(count*channels);
      if (map && !uv) throw Error('원화의 표면 좌표(UV)가 없습니다.');
      if (map?.matrixAutoUpdate) map.updateMatrix();
      for (let i=0;i<count;i++) {
        v.fromBufferAttribute(a.position,i).applyMatrix4(world).multiplyScalar(.001).toArray(pos,i*3);
        if (normals) {
          v.fromBufferAttribute(a.normal,i).applyNormalMatrix(invT);
          if (!v.lengthSq()) v.set(0,0,1);
          if (back) v.negate();
          v.toArray(normals,i*3);
        }
        if (uv) {
          t.fromBufferAttribute(a.uv,i).applyMatrix3(map.matrix);
          uv[i*2]=t.x; uv[i*2+1]=map.flipY ? 1-t.y : t.y;
        }
        if (colors) {
          v.fromBufferAttribute(a.color,i).clampScalar(0,1).toArray(colors,i*channels);
          if (channels===4) colors[i*channels+3]=clamp(a.color.getW(i));
        }
      }
      const attributes={POSITION:accessor(pos,3,true)};
      if (normals) attributes.NORMAL=accessor(normals,3);
      if (uv) attributes.TEXCOORD_0=accessor(uv,2);
      if (colors) attributes.COLOR_0=accessor(colors,channels);
      doc.meshes[0].primitives.push({attributes,indices:accessor(indices,1),material:await surface(m)});
    }
  }
  async function visit(o,world) {
    if (o!==group) {
      if (!o.visible || o.userData?.ink) return;
      if (o.matrixAutoUpdate) o.updateMatrix();
      world=new R.Matrix4().multiplyMatrices(world,o.matrix);
    }
    if (o.isMesh) await emit(o,world);
    for (const child of o.children) await visit(child,world);
  }
  await visit(group,new R.Matrix4());
  if (!doc.meshes[0].primitives.length) throw Error('내보낼 머리 모형이 없습니다.');
  const json=new TextEncoder().encode(JSON.stringify(doc));
  const jLen=align(json.byteLength), bLen=doc.buffers[0].byteLength;
  const file=new Uint8Array(28+jLen+bLen), header=new DataView(file.buffer);
  [0x46546c67,2,file.length,jLen,0x4e4f534a].forEach((x,i)=>header.setUint32(i*4,x,true));
  file.fill(32,20,20+jLen); file.set(json,20);
  header.setUint32(20+jLen,bLen,true);header.setUint32(24+jLen,0x004e4942,true);
  bytes.forEach((data,i)=>file.set(new Uint8Array(data.buffer,data.byteOffset,data.byteLength),
    28+jLen+doc.bufferViews[i].byteOffset));
  return new Blob([file],{type:'model/gltf-binary'});
}
