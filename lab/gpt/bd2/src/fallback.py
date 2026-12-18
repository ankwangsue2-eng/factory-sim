"""Regenerate embedded plates from the actual GL captures."""
from pathlib import Path
from PIL import Image
here=Path(__file__).resolve().parent
for k,name in enumerate(['C','White']):
 for i in range(1,8):
  im=Image.open(here.parent/'report'/f'{name}{i}.png').convert('RGB')
  im.thumbnail((1328,747),Image.Resampling.LANCZOS)
  im.save(here/f'C{k}{i}.webp',quality=86 if not k else 80,method=5)
