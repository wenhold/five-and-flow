"""Builds anim/ and the img/w-* positions from the gh-pages branch of github.com/murillowelsi/openreps (CC BY 4.0).
Usage: python3 tools/clips.py PATH_TO_BRANCH
The grey figure gets a skin tone, and strength moves play at a calmer pace."""
import os, re, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(sys.argv[1], 'media', 'female', 'small')
SIZE, QUICK = 420, {'mountain-climber', 'burpee', 'bodyweight-walking-lunge', 'toe-walk'}
MIDDLE = {'burpee': [0, 'far', 95]}

def tint(im):
    x = np.asarray(im, np.float32) / 255; c = x[..., :3]; hi, lum = c.max(-1), c.mean(-1); sat = (hi - c.min(-1)) / (hi + 1e-4)
    w = (np.clip((lum - .24) / .2, 0, 1) * np.clip((.28 - sat) / .12, 0, 1))[..., None]
    c = c * (1 - w) + w * np.stack([np.clip(lum * 1.22 + .06, 0, 1), lum * .96, lum * .8 - .01], -1)
    return Image.fromarray((np.dstack([np.clip(c, 0, 1), x[..., 3]]) * 255 + .5).astype(np.uint8), 'RGBA').resize((SIZE, SIZE), Image.LANCZOS)

def build(job):
    pic, n = job; still = re.search('-(top|start)$', pic); name = pic[:still.start()] if still else pic; a = Image.open(os.path.join(SRC, name + '.webp')); raw = []
    for f in range(a.n_frames): a.seek(f); raw.append(a.convert('RGBA'))
    small = [np.asarray(f.resize((60, 60)), np.float32) for f in raw]; far = max(range(len(raw)), key=lambda i: np.abs(small[i] - small[0]).mean())
    pick = [far if still[1] == 'top' else 0] if still else [far if i == 'far' else i for i in MIDDLE.get(name, [0, far][:n])]
    for i, k in enumerate(pick): tint(raw[k]).save(os.path.join(HERE, 'img', f'w-{pic}-{i + 1}.webp'), quality=86)
    if not still:
        fs = [tint(f) for f in raw]; ms = 1980 / 49 if name in QUICK else 66
        fs[0].save(os.path.join(HERE, 'anim', name + '.webp'), save_all=True, append_images=fs[1:], duration=round(ms), loop=0, quality=62, method=3)

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'anim'), exist_ok=True)
    for f in os.listdir(os.path.join(HERE, 'img')):
        if f.startswith('w-'): os.remove(os.path.join(HERE, 'img', f))
    found = set(re.findall(r"'@([^']+)'", open(os.path.join(HERE, 'exercises.js')).read())); jobs = [(p.split('*')[0], int((p.split('*') + [2])[1])) for p in found]
    with Pool() as pool: pool.map(build, jobs, chunksize=1)
    print(len(jobs), 'moves')
