"""Optional, run on the PC with internet. Downloads the official pinned r147 build."""
from pathlib import Path
from urllib.request import urlretrieve
root=Path(__file__).resolve().parents[1];dest=root/'vendor'/'three.min.js';dest.parent.mkdir(exist_ok=True)
urlretrieve('https://raw.githubusercontent.com/mrdoob/three.js/r147/build/three.min.js',dest)
print(dest, dest.stat().st_size, 'bytes; index.html validates THREE.REVISION at runtime')
