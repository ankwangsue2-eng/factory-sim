"""Project every level's vehicle poses onto the outdoor floor count, even before
the GPU batches for the basement are created. Code is shared at build time."""
from pathlib import Path
import json
def generate():
 root=Path(__file__).resolve().parent.parent/'B5'/'src'
 def read(n):return (root/n).read_text(encoding='utf8')
 r,g,f=map(read,['routes.js','guidance.js','floor.js'])
 levels={}
 for level in ('B5','B4','B3','B2'):
    prefix='spec' if level=='B5' else '../../levels'
    marks=json.loads(read(f'{prefix}/{level}_floor_marks.json'))
    if level=='B5':
        retired=json.loads(read('parking18.json'))['B5']['retired']
        for i in sorted(map(int,retired),reverse=True):
            assert marks['stalls'].pop(i)['num']==retired[str(i)]
        # Same append order as park18.py, including the re-striped corner.
        assert len(marks['stalls'])==260
        bay,=[s for s in marks['stalls'] if s['num']=='E-11']
        marks['stalls'].remove(bay)
        bay.update(c=[347.55,52.1],width=2.5)
        marks['stalls'].append(bay)
    stalls=[[s[k] for k in ('num','type','c','face','depth','width')] for s in marks['stalls']]
    levels[level]=[marks['arrowLines'],stalls]
 coords=json.dumps(levels,ensure_ascii=False,separators=(',',':'))
 return '\n'.join(['''const vacancy=(()=>{
    const plans='''+coords+'''
    function source(LEVEL,[arrowLines,rows]){
      const MARKS={arrowLines,stalls:rows.map(([num,type,c,face,depth,width])=>({num,type,c,face,depth,width}))}
      // The outdoor vacancy counter needs only the stall centres and total.
      const parked=[],car=()=>{},valetFleet14=null
    ''',
    r[:r.index('function buildRoutes')],f[f.index('function addCars'):f.index('walks=')],'addCars();',
    'const spots=MARKS.stalls;',g[g.index(' const cycle='):g.index(' function bodyPose')],
    '''const standing=parked.length
    if(lanes.some(q=>parked.some(p=>near(p,q.c))))throw Error(LEVEL+" occupancy")
    return t=>{
      let free=spots.length-standing
      for(let i=0;i<ids.length;i++){
       const p=pose(t,i)
       if(near(p,lanes[0].c)||near(p,lanes[1].c))free--
      }
      return free
    }
    }
    const readers=Object.fromEntries(Object.entries(plans).map(([k,v])=>[k,source(k,v)]))
    return (t,level='B5')=>readers[level](t)
    })()'''])
