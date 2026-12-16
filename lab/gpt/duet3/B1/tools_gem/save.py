import sys,json,base64,io,re
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]
raw=open(src,encoding='utf-8').read()
m=re.search(r'B64START(.*?)B64END',raw,re.S)
b=m.group(1).replace('\\n','').replace('\n','')
im=Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')
im.save(dst)
print(dst,im.size)
