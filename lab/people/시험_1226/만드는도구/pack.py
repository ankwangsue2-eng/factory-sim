import pickle,json,base64,zlib,numpy as np
T='/home/claude/k6/r26/T';S='/home/claude/ws/kw6/lab/gpt/p_body/src'
d=pickle.load(open(T+'/bake2.pkl','rb'));meta={};blobs=[];off=0;gpu={}
def z(a):return zlib.compress(a,9)
for id,r in d.items():
  L=[]
  for m in r['meta']:
    b=m['buf'];e={k:m[k] for k in('F','nb','NV','nv','front','dbl','stride','clips')};e['b']={}
    g=0
    for k,v in b.items():
      g+=len(v)
      if k=='VAT':
        a=np.frombuffer(v,np.uint16).reshape(m['F'],m['NV'],4).copy();dl=a.copy();dl[1:]=a[1:]-a[:-1] # 앞 프레임과의 차
        dl=dl.transpose(2,0,1).reshape(-1);v=(dl&255).astype(np.uint8).tobytes()+(dl>>8).astype(np.uint8).tobytes()
      if k=='BM': v=np.frombuffer(v,np.float32).astype('<f4').tobytes()
      if k=='I':
        a=np.frombuffer(v,np.uint32).astype(np.int64);q=np.diff(a,prepend=0).astype(np.int32);q=((q<<1)^(q>>31)).astype(np.uint32);v=b''.join(((q>>s)&255).astype(np.uint8).tobytes() for s in(0,8,16))
      elif k=='P':
        a=np.frombuffer(v,np.uint16).reshape(-1,4).T.reshape(-1);v=(a&255).astype(np.uint8).tobytes()+(a>>8).astype(np.uint8).tobytes()
      elif k in('C','MT','N'): v=np.frombuffer(v,np.uint8).reshape(-1,4).T.tobytes()
      c=z(v);e['b'][k]=[off,len(c)];blobs.append(c);off+=len(c)
    e['gpuKB']=g//1024;L.append(e)
  meta[id]={'atlas':r['atlas'],'lods':L}
bin=b''.join(blobs)
three=open(S+'/three.r147.min.js',encoding='utf-8-sig').read()
h=open(T+'/crowd.html').read().replace('/*THREE*/',three).replace('/*META*/',json.dumps(meta)).replace('/*BIN*/',base64.b64encode(bin).decode())
open(T+'/사람60명_시험.html','w').write(h)
print('묶음',len(bin)//1024,'KB / HTML',len(h.encode())//1024,'KB / GPU',{i:[l['gpuKB'] for l in m['lods']] for i,m in meta.items()},'그림판KB',{i:len(m['atlas'])*3//4//1024 for i,m in meta.items()})
for i,m in meta.items():
  print(i,{k:v[1]//1024 for k,v in m['lods'][0]['b'].items()})
