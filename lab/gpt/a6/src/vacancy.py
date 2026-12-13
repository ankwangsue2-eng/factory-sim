"""Project the exact B5 vehicle poses onto the outdoor floor count, even before
the GPU batches for the basement are created. Code is shared at build time."""
from pathlib import Path
import json
def generate():
 root=Path(__file__).resolve().parent.parent/'B5'/'src'
 def read(n):return (root/n).read_text(encoding='utf8')
 r,g,f=map(read,['routes.js','guidance.js','floor.js'])
 marks=json.loads(read('spec/B5_floor_marks.json'))
 coords=json.dumps({k:marks[k] for k in ('arrowLines','stalls')},ensure_ascii=False,separators=(',',':'))
 return '\n'.join(['const vacancy=(()=>{const MARKS='+coords+',parked=[],car=()=>{};',
    r[:r.index('function buildRoutes')],f[f.index('function addCars'):f.index('walks=')],'addCars();',
    'const spots=MARKS.stalls;',g[g.index(' const cycle='):g.index(' function bodyPose')],
    '''const standing=spots.filter(q=>parked.some(p=>near(p,q.c))).length
    if(standing!==parked.length || lanes.some(q=>parked.some(p=>near(p,q.c))))throw Error("B5 occupancy")
    return t=>{
      let free=spots.length-standing
      for(let i=0;i<ids.length;i++){
       const p=pose(t,i)
       if(near(p,lanes[0].c)||near(p,lanes[1].c))free--
      }
      return free
    }
    })()'''])
