#!/bin/bash
# usage: all.sh <python-with-bpy> <workdir> <font.ttf>   – re-renders every journal asset into public/journal
set -e; D=$(cd "$(dirname "$0")"; pwd); PY=$1; W=$2; F=$3; mkdir -p $W/tex $W/png
[ -f $W/tex/fur_h.png ] || $PY $D/textures.py $W/tex
L=$(for c in a b c d e f g h i j k l m n o p q r s t u v w x y z; do echo charm:initial-$c@24; done)
$PY $D/render.py $W/tex $W/png $F base@32 cover:leopard@32 cover:blush@32 elastic:burgundy@32 charm:{martini,bow,cherry,heart,star,pearl,key,horseshoe,butterfly,cup,moon,crown,daisy,book,gem}@32 \
  cover:{cow,bambi,croc,espresso,black,cherry,butter,sage,lilac,powder}@32 elastic:{chocolate,black,cream,blush,sage,lilac}@32 $L
$PY $D/post.py $W/png $D/../../public/journal
