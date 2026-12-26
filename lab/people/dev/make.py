from pathlib import Path as P
import json,sys
def read(x):return P(x).read_text()
def src(*names):return '\n'.join(read('src/'+k+'.js')for k in names)
def script(x):return '<script>'+x.replace('</script','<\\/script')+'</script>\n'
