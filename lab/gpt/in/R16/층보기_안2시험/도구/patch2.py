# 안 2 "진짜 심즈식" 시험판 패치 — /tmp/simsdemo2/a14/index.html 에만 적용 (&sims=2)
import sys
P = sys.argv[1]
s = open(P, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f'match {n} != {count}: {old[:80]}')
    s = s.replace(old, new)

LIB = r"""
const SIMS2=new URLSearchParams(location.search).get('sims')==='2';window.SIMS2=SIMS2
// 안 2: 카메라 쪽 벽 1.2 m, 뒤쪽 벽 최대 3.6 m, 물건 상한 3.4 m, 앞 키 큰 물건 점무늬 70%, 기둥 3.6 m
const S2U=window.S2U={s2On:{value:0},s2T:{value:new T.Vector2()},s2TW:{value:new T.Vector2()},s2A:{value:new T.Vector2(1,0)},s2B:{value:new T.Vector2(1,0)},s2F:{value:1},s2Far:{value:0},s2Base:{value:0}}
const S2DBG=new URLSearchParams(location.search).has('s2dbg')
const S2LV=()=>window.JYP_DATA?.levels||[0]
function sims2Item(b,o){
 const dx=b.max.x-b.min.x,dz=b.max.z-b.min.z,lo=Math.min(dx,dz),hi=Math.max(dx,dz),h=b.max.y-b.min.y
 const base=S2LV().filter(v=>v<=b.min.y+.3).pop()??0,top=b.max.y-base
 const e=o.matrix.elements;let flat=false;for(let j=0;j<3;j++){const L=Math.hypot(e[j*4],e[j*4+1],e[j*4+2]);if(L>0&&Math.abs(e[j*4+1])/L>.999)flat=true}
 let code=2
 if(flat&&lo<=.35&&hi>=.5&&h>=2.2)code=1
 else if(flat&&lo>=.25&&hi<=1.3&&hi/lo<1.7&&h>=2.6&&b.min.y<=base+.3)code=4
 else if(flat&&lo<=.35&&hi>=.5&&b.min.y>base+1.2)code=5
 else if(b.min.y>base+2.0)code=6
 else if(top>2.2&&b.min.y<base+1.5&&hi<=4)code=3
 ;(window.S2ITEMS||=[]).push([+((b.min.x+b.max.x)/2).toFixed(2),+((b.min.z+b.max.z)/2).toFixed(2),base,code,+lo.toFixed(2),+hi.toFixed(2),+h.toFixed(2),+b.min.y.toFixed(2),flat,o.name||o.geometry.type])
 return [(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,base,code]
}
const S2V='attribute vec4 sv14;uniform float s2On,s2F,s2Far;uniform vec2 s2T,s2A,s2B;varying float vTop14,vCut14,vFade14,vY14;\nfloat s2side(vec2 c,vec2 d,float m){return dot(c-s2T,d)>m?0.:1.;}\n'
const S2B=['vTop14=0.;vCut14=1e5;vFade14=0.;',
 'if(s2On>.5&&sv14.w>.5){float b14=sv14.z,yo14=transformed.y;',
 ' if(sv14.w<1.5){float s=mix(s2side(sv14.xy,s2A,0.),s2side(sv14.xy,s2B,0.),s2F);if(s2Far>.5)s=0.;float y0=b14+1.2,ym=b14+3.6;',
 '  if(yo14>y0){float yb=min(yo14,ym);transformed.y=y0+(yb-y0)*s;}',
 '  if(normal.y>.9&&((s<.5&&yo14>y0+.01)||yo14>ym+.01))vTop14=1.;}',
 ' else if(sv14.w>4.5){float s=mix(s2side(sv14.xy,s2A,0.),s2side(sv14.xy,s2B,0.),s2F);if(s2Far>.5)s=0.;if(s<.5)vCut14=-1e5;else if(sv14.w<5.5){if(yo14>b14+3.6){transformed.y=b14+3.6;if(normal.y>.9)vTop14=1.;}}else vCut14=b14+3.4;}',
 ' else if(sv14.w>3.5){if(yo14>b14+3.6){transformed.y=b14+3.6;if(normal.y>.9)vTop14=1.;}}',
 ' else{vCut14=b14+3.4;if(sv14.w>2.5&&sv14.w<3.5){float s=mix(s2side(sv14.xy,s2A,1.),s2side(sv14.xy,s2B,1.),s2F);vFade14=1.-s;}}',
 '}vY14=transformed.y;'].join('\n')
const S2BAYER='float s2b2(vec2 a){return fract(dot(a,vec2(.5,a.y*.75)));}\nfloat s2b4(vec2 a){return s2b2(floor(.5*a))*.25+s2b2(a);}\n'
function sims2Mat(M){if(M.userData.s2)return;M.userData.s2=1;const prev=M.onBeforeCompile;M.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);Object.assign(sh.uniforms,S2U)
 sh.vertexShader=S2V+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+S2B)
 sh.fragmentShader='varying float vTop14,vCut14,vFade14,vY14;\n'+S2BAYER+sh.fragmentShader.replace('void main() {','void main() {\n if(vY14>vCut14)discard;\n if(vFade14>.5&&s2b4(mod(floor(gl_FragCoord.xy),4.))<.7)discard;')
  .replace('#include <output_fragment>','if(vTop14>.5)outgoingLight=vec3(.0423,.0284,.0185);\n'+(S2DBG?'outgoingLight=vDbg14;':'')+'\n#include <output_fragment>')
 if(S2DBG){sh.vertexShader=sh.vertexShader.replace('varying float vTop14','varying vec3 vDbg14;varying float vTop14').replace('vY14=transformed.y;','vY14=transformed.y;float c14=sv14.w;vDbg14=c14<.5?vec3(.5):c14<1.5?vec3(1,0,0):c14<2.5?vec3(0,.6,0):c14<3.5?vec3(0,0,1):c14<4.5?vec3(1,1,0):c14<5.5?vec3(1,0,1):vec3(0,1,1);');sh.fragmentShader='varying vec3 vDbg14;\n'+sh.fragmentShader}}
 const ck=M.customProgramCacheKey.bind(M);M.customProgramCacheKey=()=>ck()+'|s2';M.needsUpdate=true}
// 바깥 둘레(건물 외피): 조각 단위 — 카메라 쪽은 바닥+1.2 m 위 버림, 뒤쪽은 +3.6 m 위 버림
function sims2Facade(M){if(M.userData.s2f||M.isShaderMaterial)return;M.userData.s2f=1;const prev=M.onBeforeCompile;M.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);Object.assign(sh.uniforms,S2U)
 sh.vertexShader='varying vec3 vW14;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 w14=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw14=instanceMatrix*w14;\n#endif\nvW14=(modelMatrix*w14).xyz;}')
 sh.fragmentShader='varying vec3 vW14;uniform float s2On,s2F,s2Base;uniform vec2 s2TW,s2A,s2B;\n'+sh.fragmentShader.replace('void main() {','void main() {\n if(s2On>.5){vec2 d14=s2F>.5?s2B:s2A;float lim14=dot(vW14.xz-s2TW,d14)>0.?1.2:3.6;if(vW14.y>s2Base+lim14)discard;}')}
 const ck=M.customProgramCacheKey.bind(M);M.customProgramCacheKey=()=>ck()+'|s2f';M.needsUpdate=true}
window.sims2Facade=sims2Facade
"""
rep("async function pack11(C,keep,exterior=false){", LIB + "async function pack11(C,keep,exterior=false){")
rep("  if(keepA14){g.setAttribute('keep14',new T.BufferAttribute(keepA14,1));keepClip14(m)}",
    "  if(keepA14){g.setAttribute('keep14',new T.BufferAttribute(keepA14,1));keepClip14(m)}\n  const s2A=SIMS2&&!exterior?new Float32Array(total*4):null\n  if(s2A){g.setAttribute('sv14',new T.BufferAttribute(s2A,4));sims2Mat(m)}")
rep("    if(pass===0)item.keep14=keepA14?keepObj14(b):0",
    "    if(pass===0)item.keep14=keepA14?keepObj14(b):0\n    if(pass===0&&s2A)item.s2=sims2Item(b,o)")
rep("     if(keepA14)keepA14[k]=item.keep14",
    "     if(keepA14)keepA14[k]=item.keep14\n     if(s2A)s2A.set(item.s2,k*4)")
# EV: 천장 칼까지 통째로
rep(" const visTop=gate?-.018:3.61", " const visTop=gate?-.018:(window.SIMS2?5.55:3.61)")
# 앉은 손님 켬
rep("  const off=Number.isFinite(C.cutHeight)||!camera", "  const off=Number.isFinite(C.cutHeight)&&!window.SIMS2||!camera")
rep("   if(window.SIMS14&&lift14)return", "   if((window.SIMS14||window.SIMS2)&&lift14)return")
# 단면: 천장 칼 + 외피
rep("  if(result.referenceKey==='d')outer.constant=35.03",
    "  if(result.referenceKey==='d')outer.constant=35.03\n"
    "  if(window.SIMS2){const on=cutAway&&!outdoor,ceil=floor===1?5.59:(window.JYP_DATA.levels[floor]??base+4.18)-.25\n"
    "   window.S2U.s2On.value=on?1:0;window.S2U.s2Base.value=base\n"
    "   if(on){C.cutHeight=ceil;room.constant=ceil;outer.constant=ceil;for(let [z,maps] of Object.entries(caps))for(let m of Object.values(maps))m.visible=false;for(let m of facades)window.sims2Facade(m);for(let [o] of bounds)if(o.name==='wood')for(let m of [].concat(o.material))window.sims2Facade(m)}}")
# 매 프레임: 카메라 방위 8칸(45°) + ±10° 여유, 0.2초 전환
STEP = r""" function render(t){
  if(window.SIMS2){const U=window.S2U,P4=Math.PI/4,W=render.s2||(render.s2={q:null,t:0,changes:0}),a=Math.atan2(cam.position.z-target.z,cam.position.x-target.x)
   if(W.q==null||Math.abs(Math.atan2(Math.sin(a-W.q*P4),Math.cos(a-W.q*P4)))>P4/2+10*Math.PI/180){const nq=((Math.round(a/P4)%8)+8)%8
    if(W.q==null){U.s2A.value.set(Math.cos(nq*P4),Math.sin(nq*P4));U.s2F.value=1}else{U.s2A.value.copy(U.s2B.value);U.s2F.value=0}
    U.s2B.value.set(Math.cos(nq*P4),Math.sin(nq*P4));W.q=nq;W.changes++;waiting=true}
   const now=performance.now(),dt=W.t?Math.min(.1,(now-W.t)/1000):0;W.t=now
   if(U.s2F.value<1){U.s2F.value=Math.min(1,U.s2F.value+dt/.2);dirty=true}
   const sp=C.scene.position;U.s2T.value.set(target.x-sp.x,target.z-sp.z);U.s2TW.value.set(target.x,target.z);U.s2Far.value=p&&p[5]>=40?1:0
   window.S2STATE={q:W.q,changes:W.changes,F:U.s2F.value,on:U.s2On.value}}
"""
rep("\n function render(t){\n  let dt=z?Math.min(.2,Math.max(0,t-z)):0;z=t", "\n" + STEP + "  let dt=z?Math.min(.2,Math.max(0,t-z)):0;z=t")
open(P, 'w', encoding='utf-8').write(s)
print('ok')
