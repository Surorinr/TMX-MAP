# 用法：node tools/make-shape-thumbs.js | python3 tools/make-shape-thumbs.py
import json, sys, base64, os, struct, zlib

OUT = os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets', 'shapes')
SIDE = 96

try:
    from PIL import Image
except ImportError:
    Image = None


def write_png(path, w, h, rgba):
    """无 Pillow 时的最小 PNG 写出器（RGBA8），避免生成缩略图依赖第三方库。"""
    raw = b''.join(b'\x00' + bytes(rgba[y * w * 4:(y + 1) * w * 4]) for y in range(h))
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    png = (b'\x89PNG\r\n\x1a\n'
           + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
           + chunk(b'IDAT', zlib.compress(raw, 9))
           + chunk(b'IEND', b''))
    with open(path, 'wb') as f:
        f.write(png)


def write_without_pil(entry, path):
    w, h = entry['w'], entry['h']
    src = base64.b64decode(entry['rgba'])
    k = SIDE / max(w, h)
    nw, nh = max(1, round(w * k)), max(1, round(h * k))
    canvas = bytearray([0, 0, 0, 0]) * (SIDE * SIDE)
    # 与 Image.NEAREST 一致：目标像素取源图上最接近的采样点
    for y in range(nh):
        sy = min(h - 1, int(y / k))
        for x in range(nw):
            sx = min(w - 1, int(x / k))
            si = (sy * w + sx) * 4
            di = ((y + (SIDE - nh) // 2) * SIDE + x + (SIDE - nw) // 2) * 4
            canvas[di:di + 4] = src[si:si + 4]
    write_png(path, SIDE, SIDE, canvas)
    return nw, nh


def main():
    os.makedirs(OUT, exist_ok=True)
    for entry in json.load(sys.stdin):
        path = os.path.join(OUT, entry['id'] + '.png')
        if Image is None:
            size = write_without_pil(entry, path)
        else:
            im = Image.frombytes('RGBA', (entry['w'], entry['h']), base64.b64decode(entry['rgba']))
            k = SIDE / max(entry['w'], entry['h'])
            im = im.resize((max(1, round(entry['w'] * k)), max(1, round(entry['h'] * k))), Image.NEAREST)
            canvas = Image.new('RGBA', (SIDE, SIDE), (0, 0, 0, 0))
            canvas.paste(im, ((SIDE - im.width) // 2, (SIDE - im.height) // 2))
            canvas.save(path, optimize=True)
            size = im.size
        print(entry['id'], size)


if __name__ == '__main__':
    main()
