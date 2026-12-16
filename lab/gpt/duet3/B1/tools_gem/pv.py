import sys
from PIL import Image
D="/home/claude/ws/wt-a9/lab/gpt/duet3/B1/먹거리_그림/"
im=Image.open(D+sys.argv[1]); im.thumbnail((int(sys.argv[2]) if len(sys.argv)>2 else 700,)*2)
im.save("/tmp/pv.png"); print(im.size)
