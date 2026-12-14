"""JPEG contact sheets in one file. No conversion or recompression."""
from pathlib import Path
import re,sys,hashlib
d=Path(__file__).resolve().parents[1]
sections=re.findall(r'<section id="([^"]+)"',(d/'01_Compare.html').read_text(encoding='utf-8'))
if len(sections)!=25:raise ValueError(sections)
path=Path(sys.argv[1]) if len(sys.argv)>1 else d/'R14_Comparison.pdf'
def dims(b):
 assert b[:2]==b'\xff\xd8'
 i=2
 while i<len(b)-2:
  m=b[i:i+2]
  if m[0]!=255:raise ValueError('JPEG')
  if m[1] in [192,193,194]:
   assert b[i+9]==3
   return int.from_bytes(b[i+7:i+9],'big'),int.from_bytes(b[i+5:i+7],'big')
  i+=int.from_bytes(b[i+2:i+4],'big')+2
 raise ValueError('dimensions')
pdf=bytearray(b'%PDF-1.6\n%\xe2\xe3\xcf\xd3\n')
offset=[0]
def obj(n,b):
 assert n==len(offset)
 offset.append(len(pdf));pdf.extend(('%s 0 obj\n'%n).encode()+b+b'\nendobj\n')
def stream(n,opts,b):obj(n,('<< %s /Length %d >>\nstream\n'%(opts,len(b))).encode()+b+b'\nendstream')
obj(1,b'<< /Type /Catalog /Pages 2 0 R /PageLayout /OneColumn /Lang (ko-KR) >>')
obj(2,('<< /Type /Pages /Count %s /Kids [%s] >>'%(len(sections),' '.join(str(i*3+3)+' 0 R' for i in range(len(sections))))).encode())
for j,key in enumerate(sections):
 f=d/'comparisons/boards'/('R14_'+key+'.jpg')
 b=f.read_bytes();w,h=dims(b); assert w==2112 and 630<h<5200,(key,h)
 i=j*3+3;W,H=792,h*792/w
 obj(i,('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %d %.3f] /Resources << /XObject << /Photo %d 0 R >> >> /Contents %d 0 R >>'%(W,H,i+1,i+2)).encode())
 stream(i+1,'/Type /XObject /Subtype /Image /Width %d /Height %d /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'%(w,h),b)
 stream(i+2,'',('q %d 0 0 %.3f 0 0 cm /Photo Do Q'%(W,H)).encode())
xref=len(pdf)
pdf.extend(('xref\n0 %d\n0000000000 65535 f \n'%len(offset)).encode())
for p in offset[1:]:pdf.extend(('%010d 00000 n \n'%p).encode())
pdf.extend(('trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n'%(len(offset),xref)).encode())
path.write_bytes(pdf)
check=path.read_bytes()
for k,pos in enumerate(offset[1:],1):assert check[pos:].startswith(('%d 0 obj\n'%k).encode())
for j,key in enumerate(sections):
 pos=check.index(b'\nstream\n',offset[3*j+4])+8;b=(d/'comparisons/boards'/('R14_'+key+'.jpg')).read_bytes()
 assert check[pos:pos+len(b)]==b
print(len(sections),'verified full-page images',len(pdf),'bytes',hashlib.sha256(pdf).hexdigest())
