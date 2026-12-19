"""Regenerate embedded plates from the actual GL captures."""
from pathlib import Path
from PIL import Image
here=Path(__file__).resolve().parent
for i in range(1,15):
 im=Image.open(here.parent/'report'/f'C{i}.png').convert('RGB')
 im.thumbnail((1328,747),Image.Resampling.LANCZOS)
 im.save(here/f'C{i:02d}.webp',quality=86,method=5)
