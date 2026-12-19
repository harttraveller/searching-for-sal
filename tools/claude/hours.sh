#!/bin/sh
# Pictures of the same view set at several hours. One lead tool at a time.
# usage: sh tools/claude/hours.sh [--noreload] views.json h1 h2 ...   (pictures go to tools/claude/shots/hours/h<hour>/)
cd "$(dirname "$0")/../.." || exit 1
if [ "$1" = "--noreload" ]; then shift; else node tools/claude/cam.mjs reload --w 800 --h 450 2>&1 | grep -v "GL Driver" | tail -2; fi
V=$1; shift
for h in "$@"; do
  node tools/claude/cam.mjs eval "(async()=>{claude.hours.setHour($h); await claude.settle(2500); return JSON.stringify({hour: claude.hours.day.hour, bakes: claude.hours.day.bakes.count, submitMs: claude.hours.day.bakes.submitMs.slice(-3)})})()" --w 800 --h 450 2>&1 | grep -v "GL Driver" | tail -3
  node tools/claude/cam.mjs views "$V" --dir "hours/h$h" --w 800 --h 450 --jpg 82 2>&1 | grep -v "^\[" | tail -20
done
node tools/claude/cam.mjs eval "JSON.stringify(claude.errors())" --w 800 --h 450 2>&1 | grep -v "GL Driver" | tail -2
