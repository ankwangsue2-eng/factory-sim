/* AN'S · season38 / look/time-2 / Three r147
 * Companions to the original season34 hooks. No additional mesh or texture.
 * Keep the live instancing attributes and shader keys through section passes.
 */
;(function(G){
'use strict'
if(G.ANS_SEASON38===false)return
const plants=/^(양측 화단|올리브 ·|허브 화단|곡선 입구와 반송)/
const name=/^(Planting |Ground •|grass$|yard\.paving$|테라스 카페 4–7F|S34 · )/
const ceiling={value:10000}
function keep(o){
 return !!(o.isMesh&&(name.test(o.name)||plants.test(o.name)||o.geometry?.attributes?.finishYard))
}
function deck(C,pot){
 for(const d of new Set([G.CINEMA?.deck?.sky195,C?.sky195])){
  if(!d?.lods)continue
  for(const [o,b,g] of d.lods)if(plants.test(o.name)){
   for(const geometry of [b,g])if(geometry)pot({name:o.name,geometry})
  }
 }
}
// The original scatter mesh contains three strata. Cut at the same section
// as the building, not at a zoom threshold. The entry apron drops 29 cm on 1F.
function strata(o){
 const m=o.material,base=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'S38.scatter1'
 m.onBeforeCompile=function(sh,r){
  base.call(this,sh,r);sh.uniforms.cut38=ceiling
  sh.vertexShader='uniform float cut38;\n'+sh.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nif(position.y>cut38)gl_Position=vec4(0.,0.,2.,1.);')
 }
}
let section=0
function cut(o,f){
 section=f
 ceiling.value=!f||f>=8?10000:f>=4?25:2
 o.position.y=f===1?-.29:0
 o.visible=true
}
// Screen-space integral of the same particle, including its subpixel area.
// Use a broad kernel and attenuate flux, instead of drawing a 1.3px white dot.
function air(m){
 m.vertexShader=m.vertexShader.replace(/gl_PointSize=clamp\(ppm[^;]*;/,
  `float actual38=ppm*(rain?.315:foliage?.098:.058)*(.67+.76*k);
   gl_PointSize=clamp(actual38,rain?3.:2.4,42.);
   float area38=min(1.,actual38/gl_PointSize);`)
  .replace('1.,ph)));','1.,ph)));spin.z*=area38*area38;')
 m.fragmentShader=m.fragmentShader.replace('if(opacity<.028)','if(opacity<.00195)')
}
function vista(m){
 // Apply before daylight grading. Keep avenue, western road and sidewalks.
 m.fragmentShader=m.fragmentShader.replace(/float grass34=[\s\S]*?col=mix\(land,fog,haze\);/,'col=mix(land,fog,haze);')
  .replace('vec3 tone=col*',`
   float green38=smoothstep(-1.,9.,col.g-col.r)*smoothstep(2.,13.,col.g-col.b);
   float cover38=max(green38,smoothstep(.07,.35,1.-site.a));
   if(s34>2.5)cover38=max(cover38,.91*smoothstep(3.,24.,col.g-col.b)*smoothstep(-13.,9.,col.r-col.b));
   if(abs(road)<19.05||(z<-109.&&abs(dx)<5.5))cover38=0.;
   vec3 branch38=vec3(1.);
   float wood38=smoothstep(.09,.46,1.-site.a);
   float group38=sin(p.x*.33+p.y*.091)*cos(p.y*.27-p.x*.065);
   if(s34<.5)branch38=mix(col*vec3(1.14,1.085,.87),vec3(226.,182.,189.),wood38*smoothstep(-.08,.68,group38));
   else if(s34<1.5)branch38=col*vec3(.77,.97,.79);
   else if(s34<2.5)branch38=mix(col*vec3(1.46,.89,.46),mix(vec3(166.,60.,21.),vec3(238.,168.,33.),.5+.5*group38),wood38*.87);
   else branch38=vec3(204.,209.,211.)+(col.g-144.)*.22+group38*3.-wood38*40.;
   col=mix(col,branch38,cover38);
   vec3 tone=col*`)
}
// No noise in screen coordinates. Work in site metres, use the original
// multiscale ground texture as snow grain. Only the underlying lawn is eligible.
const snow=`
  vec2 uv38=p34.xz;
  float grain38=clamp(diffuseColor.g/max(vColor.g,.01)-.91,-.27,.17);
  float aa38=clamp(max(fwidth(uv38.x),fwidth(uv38.y))*.7,.008,1.6);
  float dune38=.5+.22*sin(uv38.x*.45+uv38.y*.165)+.19*sin(uv38.y*.87+sin(uv38.x*.28))+.085*cos(uv38.y*1.39-uv38.x*1.04);
  float light38=.544+.083*dune38+.32*grain38;
  // A compacted walk across the north lawn, a branch along each side of
  // the plot. Signed distance gives two differently lit banks, not paint.
  float cross38=uv38.y+101.7-1.28*sin((uv38.x-243.)*.092);
  float east38=uv38.x-388.-.71*sin(uv38.y*.11);
  float west38=uv38.x-222.-.44*sin(uv38.y*.19);
  float side38=abs(west38)<abs(east38)?west38:east38;
  float across38=max(abs(cross38),max(235.-uv38.x,uv38.x-388.));
  bool north38=across38<abs(side38);
  float trail38=min(across38,abs(side38));
  float along38=north38?uv38.x:uv38.y;
  float lat38=north38?cross38:side38;
  float reach38=north38?1.01:.84;
  float bank38=trail38-reach38+.065*sin(1.89*along38)+.09*grain38;
  float bare38=1.-smoothstep(-aa38,aa38,bank38);
  vec3 top38=vec3(1.104,1.01,.902)*light38;
  vec3 path38=vec3(.396,.377,.338)+.31*grain38+.061*dune38;
  float ramp38=1.-smoothstep(.0,.53+aa38,abs(bank38-.15));
  top38+=(.115*sign(lat38)+.025)*ramp38;
  top38-=.13*(1.-smoothstep(.0,.19+aa38,abs(bank38+.02)));
  // Alternating heel / sole impressions with a soft snow ridge around them.
  for(int i38=0;i38<2;i38++){
   float t38=along38*(i38==0?1.73:-1.55)+float(i38)*19.+.088*sin(along38*.86);
   float leg38=mod(floor(t38),2.)*2.-1.;
   float x38=(fract(t38)-.5)*.59;
   float y38=lat38-(i38==0?-.278:.315)-.086*leg38-.058*sin(along38*.88+float(i38))-.125*x38*leg38;
   float print38=min(length(vec2((x38-.041)*.61,y38))-.054,length(vec2((x38+.086)*.95,y38))-.043);
   float wear38=1.-smoothstep(-aa38,aa38,print38);
   path38+=(.066*(1.-smoothstep(.0,.027+aa38,abs(print38-.016)))-.176*wear38)*(1.-smoothstep(.04,.21,aa38));
  }
  diffuseColor.rgb=mix(top38,path38,bare38);
`
function shade(sh,id){
 let f=sh.fragmentShader
 if(id==='shell2'){
  f=f.replace('diffuseColor.g>diffuseColor.r*1.12&&diffuseColor.g>diffuseColor.b*1.24','vColor.g>vColor.r*1.12&&vColor.g>vColor.b*1.24')
   .replace(/if\(s34>2\.5\)diffuseColor.rgb=mix\(vec3\(\.688,[^;]+;/,'if(s34>2.5){'+snow+'}')
 }else if(id==='shell0'){
  f=f.replace('vec3(.688,.755,.825),vec3(.834,.87,.916),w34','vec3(.54,.516,.468),vec3(.792,.72,.66),clamp(.42+.22*sin(p34.z*1.71+sin(p34.x*.91))+.13*sin(p34.x*.76-p34.z*.81)+.47*(diffuseColor.g-.34),0.,1.)')
 }else if(id==='shell1'||id==='shell3'){
  f=f.replace('vec3(.79,.85,.94)','vec3(.697,.64,.581)')
  // A narrow extra lip was originally baked in the shared curb colour buffer.
  if(id==='shell3')f=f.replace('if(s34>2.5&&p34.y>29.5',`
   if(terrace34.w>.28 && distance(vColor.rgb,vec3(.15896,.26225,.06848))<.011){
    diffuseColor.rgb=s34>2.5?vec3(.591,.539,.484):s34>1.5?vec3(.279,.176,.044):s34>.5?vec3(.08,.158,.038):vec3(.196,.328,.053);
   }
   if(s34>2.5&&p34.y>29.5`)
 }else if(id==='shell4'){
  // The sidewalk and crossing mesh should stay clear, even near a snowbank.
  f=f.replace(/float edge34=[\s\S]*?edge34\)\);/,'diffuseColor.rgb*=vec3(.979,.982,.99);')
 }else if(id==='leaf'){
  f=f.replace('float k34=leaf34.y;',`float k34=leaf34.y;
   float texel38=length(fwidth(vUv))*1024.;
   float soft38=smoothstep(8.,74.,texel38);`)
  .replace('diffuseColor.rgb=new34.rgb*(.76+.30*max(0.,leaf34.z));',`
    vec3 dye38=new34.rgb*(.755+.255*max(0.,leaf34.z));
    vec3 tip38=s34>2.5?(pine34?vec3(.156,.222,.183):vec3(.342,.34,.337)):k34>4.5?vec3(.72,.498,.054):vec3(.779,.478,.492);
    diffuseColor.rgb=mix(dye38,tip38,soft38*.73);`)
  .replace('vec3(.78,.854,.934)','vec3(.55,.569,.588)')
 }else if(id==='court'){
  f=f.replace('vec3(.77,.84,.9)','vec3(.58,.595,.608)').replace('vec3(.91,.94,.97)','vec3(.65,.66,.67)').replace('vec3(.84,.91,.99)','vec3(.58,.595,.608)')
 }
 sh.fragmentShader=f
}
function tint(c,j,pine,office,up,x,z){
 if(pine)return j===3&&up?[.51,.546,.544]:c
 const group=Math.sin(x*1.8+z*1.4)
 if(j===0&&group>-.08)return office?[.957,.708,.721]:[.889,.46,.486]
 if(j===2&&group>.28)return office?[.948,.598,.183]:[.967,.556,.019]
 if(j===3)return office?[.778,.763,.729]:up?[.641,.658,.673]:[.435,.432,.415]
 return c
}
// Prune whole plants only. All four instance streams use identical IDs.
// A render-local scope keeps other passes, audits and later shadows complete.
const saved=new WeakMap(),T=G.THREE,pv=new T.Matrix4(),local=new T.Matrix4(),
 fr=new T.Frustum(),bound=new T.Sphere(),inst=new T.Matrix4()
function paint(scene,cam,R){
 if(!section||R.shadowMap?.enabled||!cam?.matrixWorldInverse)return R.render(scene,cam)
 pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const undo=[]
 try{
  for(const o of scene.children){
   if(!o.isInstancedMesh||!o.visible||!o.name.startsWith('Planting '))continue
   const g=o.geometry,a=g.attributes
   if(!a.kind34||!a.stairEdges||!o.instanceColor)continue
   const fields=[o.instanceMatrix,o.instanceColor,a.kind34,a.stairEdges]
   if(!g.boundingSphere)g.computeBoundingSphere()
   if(!Number.isFinite(g.boundingSphere.radius))continue
   o.updateWorldMatrix(true,false)
   local.multiplyMatrices(pv,o.matrixWorld);fr.setFromProjectionMatrix(local)
   const n=o.count
   let r=saved.get(o)
   if(!r||r.g!==g||r.order.length<n||fields.some((f,i)=>f!==r.fields[i])){
    r={g,fields,order:new Uint32Array(n),copy:fields.map(f=>f.array.slice())}
    saved.set(o,r)
   }
   let used=0
   for(let i=0;i<n;i++){
    o.getMatrixAt(i,inst)
    bound.copy(g.boundingSphere).applyMatrix4(inst)
    bound.radius+=.14
    if(fr.intersectsSphere(bound))r.order[used++]=i
   }
   if(used===n)continue
   if(!used){o.visible=false;undo.push(()=>{o.visible=true});continue}
   const move=r.order[used-1]!==used-1
   if(move)for(let j=0;j<fields.length;j++)r.copy[j].set(fields[j].array)
   undo.push(()=>{
    o.count=n
    if(move)for(let j=0;j<fields.length;j++){
     fields[j].array.set(r.copy[j]);fields[j].needsUpdate=true
    }
   })
   if(move)for(const v of fields){
    const size=v.itemSize
    for(let k=0;k<used;k++){
     const b=r.order[k]*size
     if(b!==k*size)v.array.copyWithin(k*size,b,b+size)
    }
    v.needsUpdate=true
   }
   o.count=used
  }
  return R.render(scene,cam)
 }finally{for(let j=undo.length-1;j>=0;j--)undo[j]()}
}
G.ANSSeason38=Object.freeze({keep,paint,deck,strata,cut,air,vista,shade,tint})
})(window)
