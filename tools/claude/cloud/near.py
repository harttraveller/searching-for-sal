# For gdb (source this file): the frames of the threads named in $LWPS (comma
# separated thread ids), and the printable strings that the code near each
# frame points at. The browser is stripped, so a function's messages and
# trace names are the nearest thing to its name. Used by autopsy.sh.
import gdb, os, struct
inf = gdb.selected_inferior()
wanted = [int(x) for x in os.environ.get('LWPS', '').split(',') if x]
def text_at(addr):
    try:
        mem = inf.read_memory(addr, 120).tobytes()
    except gdb.MemoryError:
        return None
    end = mem.find(b'\0')
    if end < 6:
        return None
    s = mem[:end]
    return s.decode() if all(32 <= c < 127 for c in s) else None
def near(pc, back=2500, fwd=1200):
    # Every "lea reg, [rip + offset]" in the bytes round the frame.
    found = []
    start = pc - back
    try:
        mem = inf.read_memory(start, back + fwd).tobytes()
    except gdb.MemoryError:
        return found
    for i in range(len(mem) - 7):
        if mem[i] in (0x48, 0x4c) and mem[i + 1] == 0x8d and (mem[i + 2] & 0xc7) == 0x05:
            target = start + i + 7 + struct.unpack_from('<i', mem, i + 3)[0]
            s = text_at(target)
            if s and all(s != t for _, t in found):
                found.append((start + i - pc, s))
    return found
def by_frame_pointer(frame, limit=48):
    # The debugger cannot unwind the browser's own frames (it has no table
    # for them), but the browser keeps frame pointers, in its compiled
    # JavaScript too: follow them by hand.
    found = []
    try:
        rbp = int(frame.read_register('rbp'))
    except gdb.error:
        return found
    while rbp and len(found) < limit:
        try:
            older, ret = struct.unpack('<QQ', inf.read_memory(rbp, 16).tobytes())
        except gdb.MemoryError:
            break
        if ret < 0x10000:
            break
        found.append(ret)
        if older <= rbp:
            break
        rbp = older
    return found
def show(n, pc):
    print('#%s 0x%x %s' % (n, pc, gdb.solib_name(pc) or ''))
    for off, s in near(pc)[:14]:
        print('      %+6d  %s' % (off, s[:110]))
for th in inf.threads():
    if th.ptid[1] not in wanted:
        continue
    th.switch()
    print('==== thread', th.ptid[1], th.name)
    f = gdb.newest_frame()
    last = f
    n = 0
    while f is not None and f.pc() > 0x10000 and n < 28:
        show(n, f.pc())
        last = f
        try:
            f = f.older()
        except gdb.error as e:
            print('   (unwind stopped: %s)' % e)
            break
        n += 1
    print('   -- by frame pointer from the last frame above')
    for k, pc in enumerate(by_frame_pointer(last)):
        show('fp%d' % k, pc)
