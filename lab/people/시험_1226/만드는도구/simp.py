import pickle,numpy as np,json,subprocess,os,shutil,copy
T='/home/claude/k6/r26/T';D=T+'/tmp';os.makedirs(D,exist_ok=True)
d=pickle.load(open(T+'/bake.pkl','rb'));J=[]
def oct(u):
  e=u.astype(np.float32)/255*2-1;n=np.stack([e[:,0],e[:,1],1-abs(e[:,0])-abs(e[:,1])],1);t=np.maximum(-n[:,2],0)
  n[:,0]+=np.where(n[:,0]>=0,-t,t);n[:,1]+=np.where(n[:,1]>=0,-t,t);return n/np.linalg.norm(n,axis=1,keepdims=True)
def posed(m,f):
  b=m['buf'];P=np.frombuffer(b['P'],np.uint16).reshape(-1,4);V=np.frombuffer(b['VAT'],np.uint16).reshape(m['F'],m['NV'],4)[f];B=np.frombuffer(b['BM'],np.float32).reshape(m['F'],m['nb'],3,4)[f]
  v=P[:,3]==65535;o=np.zeros((len(P),3),np.float32);o[v]=V[P[v,0],:3].astype(np.float64)*4/65535-2
  r=~v;q=np.c_[P[r,:3].astype(np.float64)*4/65535-2,np.ones(r.sum())];o[r]=np.einsum('nij,nj->ni',B[P[r,3]],q);return o.astype(np.float32)
if __name__=='__main__':
  for id,r in d.items():
    r['meta']=r['meta'][:3]
    r['meta'].append(copy.deepcopy(r['meta'][2]))
    for l,tri in ((1,4200),(2,1300),(3,620)):
      m=r['meta'][l];c={x['n']:x for x in m['clips']}
      fr=[c['work']['base']+12,c['walk']['base'],c['walk']['base']+6]+([c['sit']['base']] if 'sit' in c else [c['idle']['base']])
      k=f'{id}{l}';p=posed(m,fr[0]);at=[posed(m,f) for f in fr[1:]]
      C=np.frombuffer(m['buf']['C'],np.uint8).reshape(-1,4)[:,:3]/255;N=oct(np.frombuffer(m['buf']['N'],np.uint8).reshape(-1,4))
      A=np.concatenate(at+[C],1).astype(np.float32);w=[.7]*9+[1.]*3
      I=np.frombuffer(m['buf']['I'],np.uint32).reshape(-1,3)
      idle=posed(m,c['idle']['base']);hid=(np.abs(idle).sum(1)<1e-3)[I[:,0]] # 서 있을 때 안 보이는 것 = 카트·선물 상자
      for part,sel,t in(('b',~hid,tri),('c',hid,{1:1900,2:900,3:420}[l])):
        if not sel.any(): continue
        kk=k+part;p.tofile(f'{D}/{kk}.p');A.tofile(f'{D}/{kk}.a');I[sel].tofile(f'{D}/{kk}.i');J.append(dict(k=kk,na=12,prune=part=='b',w=w[:9]+[4. if l==1 else 1.]*3 if part=='b' else [.0]*9+[.3]*3,tri=min(t,int(sel.sum()))))
  json.dump(J,open(D+'/j.json','w'));print(subprocess.run(['node',T+'/simp.mjs',D],capture_output=True,text=True))
  for id,r in d.items():
    for l in (1,2,3):
      m=r['meta'][l];o=np.concatenate([np.fromfile(f'{D}/{id}{l}{x}.o',np.uint32) for x in 'bc' if os.path.exists(f'{D}/{id}{l}{x}.o')])
      # 안 쓰는 정점 버리기
      u,inv=np.unique(o,return_inverse=True);b=m['buf'];n=m['nv']
      P=np.frombuffer(b['P'],np.uint16).reshape(-1,4)[u].copy();V=np.frombuffer(b['VAT'],np.uint16).reshape(m['F'],m['NV'],4)
      v=P[:,3]==65535;uv,iv=np.unique(P[v,0],return_inverse=True);P[v,0]=iv;b['VAT']=V[:,uv].tobytes();m['NV']=len(uv);b['P']=P.tobytes()
      for kk,s in(('C',4),('MT',4),('N',4),('UV',4)):b[kk]=np.frombuffer(b[kk],np.uint8).reshape(n,s)[u].tobytes()
      b['I']=inv.astype(np.uint32).tobytes();m['nv']=len(u);m['front']=0;m['dbl']=len(o)
  pickle.dump(d,open(T+'/bake2.pkl','wb'));shutil.rmtree(D)
