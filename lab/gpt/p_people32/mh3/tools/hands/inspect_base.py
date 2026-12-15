"""Parse the supplied CC0 MakeHuman hm08 OBJ body and joint-helper groups."""
from pathlib import Path
import numpy as np
def load():
 p=[]; groups={}
 for l in Path('../base/base.obj').read_text(encoding='utf8').splitlines():
  if l.startswith('v '):p.append(list(map(float,l.split()[1:])))
  if l.startswith('g '):g=l.split()[1];groups[g]=[]
  if l.startswith('f '):groups[g].append([int(s.split('/')[0])-1 for s in l.split()[1:]])
 P=np.array(p)
 J={g:P[np.unique(groups[g])].mean(0) for g in groups if g.startswith('joint')}
 return P,np.array(groups['body']),J
