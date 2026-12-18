#!/bin/sh
# Works a sample of every kind of mover for real, in batches. One lead tool at a time.
# usage: sh tools/claude/checks/movers.sh kind1 kind2 ...   (each kind: four parts nearest a point in 46, four nearest a point in 49)
# kinds: drawer cupboard fridge freezer tap door oven ring flush thing lid sleeve mat curtain
cd "$(dirname "$0")/../../.." || exit 1


for kind in "$@"; do
  for near in "[-9,5,12]" "[21,8,-8]"; do
    echo "== $kind near $near $(date -u +%H:%M:%S)"
    node tools/claude/cam.mjs eval "(async()=>{const r=await claude.movers({test: 4, kind: '$kind', near: $near}); return JSON.stringify({failed: r.failed, tested: r.tested.map(e=>[e.before, e.after, e.at.join(' '), e.problems.join('; ')])})})()" --w 320 --h 180 2>&1 | grep -v "GL Driver" | tail -1 | cut -c1-3000
  done
done
node tools/claude/cam.mjs eval "JSON.stringify(claude.errors())" --w 320 --h 180 2>&1 | grep -v "GL Driver" | tail -1
date -u
