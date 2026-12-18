# Compare two pictures: the ratio after/before of mean brightness in a grid of cells.
import sys
from PIL import Image
a, b = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 16
rows = int(sys.argv[4]) if len(sys.argv) > 4 else 9
A = Image.open(a).convert('L'); B = Image.open(b).convert('L')
w, h = A.size
for j in range(rows):
    line = []
    for i in range(cols):
        box = (i * w // cols, j * h // rows, (i + 1) * w // cols, (j + 1) * h // rows)
        ca, cb = A.crop(box), B.crop(box)
        sa = sum(ca.getdata()) or 1; sb = sum(cb.getdata())
        line.append('%.2f' % (sb / sa))
    print(' '.join(line))
