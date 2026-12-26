from cam import *
test="""()=>{
 const c=qa.engine.control,E=qa.engine,r=qa.r,gl=r.getContext()
 qa.change('B1');qa.preset('queue')
 c.auto=false;const a=E.sim.active.filter(t=>t.f===E.sim.frames.B1)
 for(let i=0;i<110;i++) PEOPLE.advance(1/30)
 // Draw 40 real instances with explicit tier counts. GPU counters detect extra passes.
 const bounds=[]
 for(const [hi,md] of [[4,36],[4,35],[3,25],[0,0]]){
  c.locked=a.slice(0,40).map((s,i)=>({...s,actor4:null,tier:i<hi?2:i<hi+md?1:0}))
  const v=qa.draw();bounds.push([v.near,v.mid,v.far,v.triangles,v.calls,gl.getError()])
 }
 c.locked=null;E.resetLOD()
 let prev=new Map(),ever=0,observed=0,eligible=0,tooSoon=0,max=0,n=0,disagree=0,minimum=null,tracked=0
 for(let t=0;t<300;t++){
  c.wallAt=t/30;c.cap=[4,3,2,4][Math.floor(t/8)%4]
  qa.setup([277.53,.51,1.1,5.5+1.97*Math.cos(t*.174),-.16,.285])
  PEOPLE.advance(1/30)
  let v=qa.draw();const now=new Map()
  max=Math.max(max,v.near);n=Math.max(n,v.body)
  for(const x of c.latest){
   let u=prev.get(x.id),at=u?.at
   if(u&&((x.tier===2&&u.tier===1)||(x.tier===1&&u.tier===2))){
    ever++
    if(at!=null){
     tracked++;let q=t-at
     if(q<45)tooSoon++
     minimum=minimum===null?q:Math.min(q,minimum)
    }
    at=t
   }
   observed++
   if(x.screenHeight>=120){eligible++;if(x.tier===0)disagree++}
   now.set(x.id,{tier:x.tier,at})
  }
  prev=now
 }
 const programs=[]
 for(const it of r.info.programs){
   const pg=it.program
   const src=gl.getAttachedShaders(pg)?.filter(h=>gl.getShaderParameter(h,gl.SHADER_TYPE)===gl.VERTEX_SHADER).map(h=>gl.getShaderSource(h)).join('')||''
   if(!src.includes('wardrobe[200]'))continue
   let fields=[],vectors=0
   for(let j=0;j<gl.getProgramParameter(pg,gl.ACTIVE_UNIFORMS);j++){
     const a=gl.getActiveUniform(pg,j),name=a.name.replace('[0]','')
     if(!src.includes(name))continue
     const cost=a.size*(a.type===gl.FLOAT_MAT4?4:a.type===gl.FLOAT_MAT3?3:a.type===gl.FLOAT_MAT2?2:1)
     fields.push([name,cost]);vectors+=cost
   }
   programs.push({vectors,fields,linked:gl.getProgramParameter(pg,gl.LINK_STATUS)})
 }
 return {programs,uniformLimit:gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS),bounds,flips:ever,rechecks:tracked,short:tooSoon,maxNear:max,maxCount:n,minFrames:minimum,visible:observed,over120:eligible,wrong:disagree,webgl:gl.getError()}
}"""
with sync_playwright() as w:
 b=browser(w);err=[];p=page(b,480,877,err);p.set_default_timeout(120000)
 p.goto(P('dev/qa.html').resolve().as_uri()+'?fast')
 p.wait_for_function('!!window.qa')
 data=p.evaluate(test);data['console']=err;b.close();print(data)
 assert not err and not data['webgl'] and all(t[3]<=40000 and t[4]<=3 and not t[5]for t in data['bounds'])
 assert data['programs'] and max(u['vectors'] for u in data['programs'])<=220
 assert data['rechecks']>0 and not data['short'] and not data['wrong'] and data['maxNear']<=4
 P('qa/stress.json').write_text(json.dumps(data,indent=2))
