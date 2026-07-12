from PIL import Image
from collections import Counter
img = Image.open(r'PALETADECOLORES/PALETADECOLORESPARATODOELSISTEMA.png').convert('RGB')
w, h = img.size
pixels = []
step = 20
for y in range(0, h, step):
    for x in range(0, w, step):
        pixels.append(img.getpixel((x, y)))
counts = Counter(pixels)
print('size', w, h)
for color, count in counts.most_common(50):
    print(color, count)
