from stage import *
import subprocess
def compilepage():
 ds=[data(k) for k in names];js=[pick(game/'a19/B5/src/three.js'),pick(out/'tiguan/src/car.js'),'const CARS='+json.dumps(ds,ensure_ascii=False,separators=(',',':'))+';',pick(root/'gallery.js')]
 page=pick(root/'compare.html').replace('<!--inline-->','\n'.join('<script>'+v.replace('</script','<\\/script')+'</script>'for v in js))
 (out/'index.html').write_text(page,'utf8');(out/'src').mkdir(exist_ok=True)
 for f in ['gallery.js','compare.html','gallery.py','stage.py']:shutil.copyfile(root/f,out/'src'/f)
 shutil.copyfile(root/'audit/CREDITS.md',out/'CREDITS.md')
 shutil.copyfile(out/'tiguan/LICENSE-Three.txt',out/'LICENSE-Three.txt')
 return page
def qa(page,w,h):
 site=root/('test'+str(w));site.mkdir(exist_ok=True);folder=root/'qa';folder.mkdir(exist_ok=True)
 (site/'index.html').write_text(page.replace('</body>',"<script>"+pick(root/'gcheck.js')+'</script></body>'),'utf8')
 a=subprocess.run([str(home/'w193/orbit/Fixture.exe'),str(site),'t=1',str(folder),str(w),str(h),'35',str(root/'udg2')])
 assert not a.returncode
if __name__=='__main__':
 s=compilepage()
 for w,h in [(1440,925),(412,895)]:qa(s,w,h)


