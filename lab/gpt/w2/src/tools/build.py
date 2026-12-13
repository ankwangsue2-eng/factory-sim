from pathlib import Path
root=Path(__file__).resolve().parents[1]
s='\n'.join((root/'src'/f).read_text() for f in ['plan.js','geometry.js','scene.js','app.js'])
(root/'index.html').write_text((root/'template.html').read_text().replace('/*__SOURCES__*/',s))
print('index bytes', (root/'index.html').stat().st_size)
