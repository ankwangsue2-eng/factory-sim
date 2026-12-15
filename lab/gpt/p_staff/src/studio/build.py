"""Offline build using the staff viewer's own r147 and primitive utilities."""
from pathlib import Path
from base64 import b64encode
here=Path(__file__).resolve().parent
def read(file):return (here/file).read_text('utf-8-sig')
app=';\n'.join(read(file+'.js') for file in ('../common','auricle','detect','score','glb','sculpt','studio'))
sample=b64encode((here/'single.jpg').read_bytes()).decode('ascii')
js='<script>'+read('../three.r147.min.js')+'</script>\n<script>const SAMPLE="'+sample+'";\n'+app+'\n</script>'
dest=here.parent.parent/'FaceStudio.html'
dest.write_bytes(read('page.html').replace('%%JS%%',js).encode())
print(dest.name,dest.stat().st_size)

