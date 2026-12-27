"""Insert cooperative checkpoints in the read-only game's B5 generator.
The unmodified synchronous API drains the same iterator in one call.
"""
def stages(source):
    def replace(key, value):
        nonlocal source
        if source.count(key) != 1:
            raise ValueError("Unexpected B5 generator near " + key)
        source = source.replace(key, value)
    replace('function build(T,F,opt){', '''function build(T,F,opt){
 const work=buildSteps(T,F,opt)
 if(opt&&opt.frame)return (async()=>{
   let start=performance.now(),r
   while(!(r=work.next()).done){
     if(performance.now()-start>10){
       await opt.frame()
       start=performance.now()
     }
   }
   return r.value
 })()
 let r
 do{r=work.next()}while(!r.done)
 return r.value
}
function* buildSteps(T,F,opt){''')
    for mark in (
      'const islM=new Uint8Array(N);', 'const DOORS=F.doors.map(',
      'const EDG=[];const rings=[];', 'if(opt.dbgEdges)opt.dbgEdges.push(',
      'const JFILL=[];{const PCS=[];', 'for(const q of ESCRAIL){const L=',
      'const bb=rs=>{let x0=', 'if(PKU||ESCF)PK.escalators(HX());',
      'let R0=maxRect(o.ix,.5);', 'if(SP)PK.rooms(HX());',
      'if(park){const P=F.park;', 'for(const r of RL){const sx=',
      'for(const q of BANDQ){const [x,z,dx,dz,L,Wd,nx,nz]=q;// 격자', 'for(const q of BANDQ){if(q[8])continue;const [x,z,dx,dz,L,Wd]=q;/* 띠 =',
      '// 건널목 ② 끊긴 보행 띠', 'for(const x of XW)zebra(x,x.door||null);',
      'if(PKU&&PK.noEntry)NOENT_OUT=', '{const HC=F.h-.12,hang=(x,z,y)',
      "MK('천장');", 'const TRAP=[];', 'const DEAD=[];', 'let group=null;const stat={};',
      'const ms=mkS(A.solid', 'const mk4=(a,m,ro)=>{', 'const drive=new Uint8Array(N);'
    ):
        replace(mark, ';yield;'+mark)
    # TRAP is only a report of floor areas that become isolated after furniture
    # placement. It has no effects on code[], nav, wall or mesh construction.
    replace('{const grp=k=>{const r=reg[k];', 'if(opt.full!==false){const grp=k=>{const r=reg[k];')
    replace('const A=comp(code0),B=comp(code);', 'const A=comp(code0);yield;const B=comp(code);')
    replace('for(let m=0;m<t&&!hit;m++){const c=q[m];', 'for(let m=0;m<t&&!hit;m++){if(m&&m%16384===0)yield;const c=q[m];')
    return source
