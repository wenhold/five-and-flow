"""Builds img/ from a clone of github.com/sergei-argutin/exercise-dataset (RepDB free tier).
Usage: python3 tools/pictures.py PATH_TO_CLONE
Each move is cropped to its figure and the background evened out, so pictures sit on one plain colour."""
import os, re, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(sys.argv[1], 'images', 'flat'), os.path.join(HERE, 'img')
BG, SIZE = np.array([219, 240, 252], np.float32), 440
# Shown in the opposite order, so that position 1 is where the move begins.
REVERSE = {'push-up', 'kettlebell-deadlift', 'dumbbell-deadlift', 'db-kickstand-deadlift', 'single-leg-romanian-deadlift', 'kettlebell-sumo-deadlift', 'reverse-tabletop-hip-pulses'}
# Moves put together from several pictures. "~" mirrors one.
MADE = {
    'walkout-push-up': ['inchworm-start', 'high-plank-main', 'inchworm-peak'],
    'inchworm-plank': ['inchworm-start', 'high-plank-main'],
    'curl-to-press': ['bicep-curl-start', 'bicep-curl-peak', 'dumbbell-curl-and-press-peak'],
    'high-knees-switch': ['high-knees-main', '~high-knees-main'],
    'squat-reach': ['bodyweight-squat-peak', 'bodyweight-overhead-press-peak'],
    'step-burpee': ['jump-squat-start', 'high-plank-main', 'bodyweight-squat-start'],
    'burpee': ['jump-squat-start', 'high-plank-main', 'jump-squat-peak'],
    'cat-cow-flow': ['cat-cow-main', 'cat-stretch-main'],
}

def load(name):
    im = Image.open(os.path.join(SRC, name.lstrip('~') + '.webp')).convert('RGB').resize((512, 512))
    if name[0] == '~': im = ImageOps.mirror(im)
    a = np.asarray(im, np.float32)
    # Even out the backdrop: fit a gentle plane through the border colours and divide it away.
    m = np.zeros((512, 512), bool); m[:14] = m[-14:] = m[:, :14] = m[:, -14:] = True
    med = np.median(a[m], axis=0); m &= np.abs(a - med).max(2) < 14
    y, x = np.mgrid[0:512, 0:512] / 512 - .5; k = np.stack([np.ones_like(x), x, y], -1).astype(np.float32)
    c, *_ = np.linalg.lstsq(k[m], a[m], rcond=None); a = np.clip(a * BG / (k @ c), 0, 255)
    near = np.abs(a - BG).max(2) < 9; a[near] = BG
    mask = Image.fromarray((~near * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    return Image.fromarray(a.astype(np.uint8)), mask.getbbox()

def frames(pic, n):
    if pic in MADE: names = MADE[pic]
    elif n == 1: names = [pic + '-main']
    else: names = [pic + '-start', pic + '-peak'][::-1 if pic in REVERSE else 1]
    assert len(names) == n, pic
    return [load(f) for f in names]

pics = sorted(set(re.findall(r"^x\((?:'(?:[^'\\]|\\.)*',){3}\d,'[a-z]*','([^']+)'", open(os.path.join(HERE, 'exercises.js')).read(), re.M)))
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
for p in pics:
    pic, _, n = p.partition('*'); fs = frames(pic, int(n or 2))
    # The same scale for every position of a move; each picture is centred sideways and shares the floor line.
    side = min(512, max(max(b[2] - b[0], b[3] - b[1]) for _, b in fs) + 28); floor = max(b[3] for _, b in fs)
    for i, (im, b) in enumerate(fs):
        x = (b[0] + b[2] - side) // 2; h = max(q[3] for _, q in fs) - min(q[1] for _, q in fs)
        bottom = b[3] + (14 if h > side - 60 else (side - (b[3] - b[1])) // 2 if len(fs) == 1 else 14 + (side - 28 - max(q[3] - q[1] for _, q in fs)) // 2)
        c = Image.new('RGB', (side, side), tuple(BG.astype(int))); c.paste(im, (-x, side - bottom)); c.resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(OUT, f'{pic}-{i + 1}.webp'), quality=84, method=6)
print(len(pics), 'moves pictured,', len(os.listdir(OUT)), 'files')
