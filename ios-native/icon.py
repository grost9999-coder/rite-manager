import json, math, struct, zlib
from pathlib import Path

root = Path(__file__).parent / "Assets.xcassets"
icons = root / "AppIcon.appiconset"
icons.mkdir(parents=True, exist_ok=True)
info = dict(author="xcode", version=1)
(root / "Contents.json").write_text(json.dumps(dict(info=info)))
images = [dict(idiom="universal", platform="ios", size="1024x1024", filename="Rite.png")]
(icons / "Contents.json").write_text(json.dumps(dict(info=info, images=images)))

def chunk(key, data):
    return struct.pack(">I", len(data)) + key + data + struct.pack(">I", zlib.crc32(key + data))

# Original five-petal mark. Render opaque RGB scan lines.
buf = bytearray()
for y in range(1024):
    buf.append(0)
    row = [[38 + y*18//1024, 76 + y*32//1024, 68 + y*24//1024] for _ in range(1024)]
    if 164 <= y <= 860:
        dx = math.sqrt(348**2 - (y-512)**2)
        for j in [int(512-dx),int(512+dx)]:
            row[j-3:j+4] = [[225,193,139]]*7
    for k in [-2,2,-1,1,0]:
        a = k * .59
        for t in range(462):
            width = 85 * math.sin(math.pi*t/462)**.85
            if abs(y-715+t*math.cos(a)) > width*abs(math.sin(a))+1: continue
            for u in range(-int(width), int(width)+1):
                if round(715-t*math.cos(a)+u*math.sin(a)) == y:
                    x = round(512+t*math.sin(a)+u*math.cos(a))
                    row[x:x+2] = [[250-abs(k)*22,239-abs(k)*12,208-abs(k)*7]]*2
    for color in row:
        buf.extend(color)
png = bytes.fromhex('89504e470d0a1a0a') + chunk(b'IHDR',struct.pack('>IIBBBBB',1024,1024,8,2,0,0,0))
(icons/'Rite.png').write_bytes(png+chunk(b'IDAT',zlib.compress(buf))+chunk(b'IEND',b''))
