#!/bin/bash
set -e
montage "$1"/D0*.jpg "$1"/D10*.jpg -tile 2x5 -geometry 1216x684+0+0 -depth 8 rgb:- | node bleed.cjs | convert -depth 8 -size 2432x3420 rgb:- -quality 92 cast.webp
