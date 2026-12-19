# Removes the flat off-white studio background from product (ana) shots.
# Flood-fills from the image border within a colour tolerance, keeps soft shadows.
import sys, glob, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src_dir, out_dir = sys.argv[1], sys.argv[2]
TH = int(os.environ.get('TH', 16))
os.makedirs(out_dir, exist_ok=True)
for f in sorted(glob.glob(f'{src_dir}/*__ana.jpg')):
    sku = os.path.basename(f).split('__')[0]
    im = Image.open(f).convert('RGB')
    w, h = im.size
    marker = (255, 0, 255)
    work = im.copy()
    step = 40
    seeds = [(x, y) for x in range(0, w, step) for y in (0, h - 1)] + [(x, y) for y in range(0, h, step) for x in (0, w - 1)]
    for s in seeds:
        if work.getpixel(s) != marker:
            ImageDraw.floodfill(work, s, marker, thresh=TH)
    r, g, b = work.split()
    bg = ImageChops.multiply(
        ImageChops.multiply(r.point(lambda v: 255 if v == 255 else 0), g.point(lambda v: 255 if v == 0 else 0)),
        b.point(lambda v: 255 if v == 255 else 0))
    alpha = ImageChops.invert(bg).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert('RGBA'); out.putalpha(alpha)
    bbox = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    print(sku, 'kept %.0f%%' % (100 - 100 * sum(bg.histogram()[255:]) / (w * h)), bbox)
    for size, name in ((520, 's'), (1400, 'l')):
        o = out.copy(); o.thumbnail((size, size))
        o.save(f'{out_dir}/{sku}-ana-{name}.webp', 'WEBP', quality=82, method=5)
