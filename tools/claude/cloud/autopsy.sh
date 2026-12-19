#!/bin/sh
# What the threads of a stuck page are doing: which of them are running,
# what they ask of the kernel, and their stacks with the strings near each
# frame (near.py). The page is taken to be the renderer, among those of this
# checkout's browser profile, that has used the most processor time. Needs
# gdb and strace. Leaves the browser as it found it.
#   sh tools/claude/cloud/autopsy.sh OUTDIR [profile path fragment]
here=$(cd "$(dirname "$0")" && pwd)
out=${1:?where to write}; frag=${2:-$(cd "$here/.." && pwd)/.chrome-profile}
mkdir -p "$out"
best=; most=0
for p in $(pgrep -f "type=renderer"); do
  case "$(tr '\0' ' ' < /proc/$p/cmdline)" in *"$frag"*) ;; *) continue ;; esac
  t=$(awk '{print $14 + $15}' /proc/$p/stat)
  if [ "$t" -gt "$most" ]; then most=$t; best=$p; fi
done
[ -n "$best" ] || { echo "no renderer of $frag"; exit 1; }
echo "renderer $best, $most ticks of processor time in all"
threads() { for t in $(ls /proc/$best/task); do echo "$t $(cut -d' ' -f2,3,14 /proc/$best/task/$t/stat)"; done | sort; }
threads > "$out/threads.1"; sleep 2; threads > "$out/threads.2"
echo "-- threads whose time moved in 2 s (id, name, state, ticks before and after)"
join "$out/threads.1" "$out/threads.2" | awk '$4 != $7 {print "  ", $1, $2, $3, $4, "->", $7}'
busy=$(join "$out/threads.1" "$out/threads.2" | awk '$4 != $7 {print $7 - $4, $1}' | sort -n -r | head -1 | cut -d' ' -f2)
echo "busiest thread: ${busy:-none}; main thread: $(cut -d' ' -f2,3,14 /proc/$best/stat)"
cp /proc/$best/maps "$out/maps"
if [ -n "$busy" ]; then
  echo "-- what the busy thread asks of the kernel in 3 s (nothing: it is computing)"
  timeout 3 strace -p "$busy" 2>&1 | tail -5 | cut -c1-160
fi
echo "-- what the main thread asks of the kernel in 3 s"
timeout 3 strace -p "$best" 2>&1 | tail -5 | cut -c1-160
echo "-- stacks, with the strings near each frame: $out/near.txt"
LWPS="$best,$busy" timeout 170 gdb -p "$best" -batch -ex "set pagination off" -ex "source $here/near.py" > "$out/near.txt" 2> "$out/gdb.err"
grep -c "" "$out/near.txt"
