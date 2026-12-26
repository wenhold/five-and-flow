"""Renders the still pictures of the woman into img/.
Usage (inside a Python that has the `bpy` module, see README.md):
    python tools/figure/run.py MPFB_DATA_DIR [move names...]
With no names every move in moves.py is rendered. Set QUICK=1 for fast, rough test pictures
and OUT=dir to write somewhere other than img/."""
import bpy, sys, os, time, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scene import Scene
import props as PR

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
if not args: sys.exit(__doc__)
DATA, names = args[0], args[1:]
out = os.environ.get('OUT', os.path.join(HERE, 'img'))
os.makedirs(out, exist_ok=True)
S = Scene(DATA)
import moves
if os.environ.get('QUICK'):
    bpy.context.scene.cycles.samples = 12
    bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = 300


def clear():
    for o in S.props: bpy.data.objects.remove(o, do_unlink=True)
    S.props = []


def place(m, i):
    """Pose the woman for position i, then add the equipment and, for floor moves, a mat under her."""
    clear()
    pose = m['pos'][i](S.poser)
    floor = .006 if m['mat'] else 0
    floor += m.get('floor_pos', {}).get(i, 0) + m.get('lift_pos', {}).get(i, 0)
    S.pose(pose, ground=m.get('ground', True), floor=floor)
    S.props = list((m['props'](S, i, pose) if m.get('props') else []) or [])
    body = S.points()[0]
    if m['mat']:
        low = body[:, 2] < .25
        xy = body[low][:, :2] if low.sum() > 50 else body[:, :2]
        c = (xy.min(0) + xy.max(0)) / 2; span = xy.max(0) - xy.min(0)
        along_y = m.get('mat_axis', 'y' if span[1] >= span[0] else 'x') == 'y'
        S.props.append(PR.mat_floor(m.get('mat_at') or (c[0], c[1]), angle=0 if along_y else 90))
    return pose


tmp = tempfile.mkdtemp()
t0 = time.time()
for name in names or list(moves.MOVES):
    m = moves.MOVES[name]
    S.activate(m['primary'], m['secondary'])
    # One camera for all positions of a move, so the woman stays the same size from picture to picture.
    pts = []
    for i in range(len(m['pos'])):
        place(m, i); pts.append(np.vstack(S.points()))
    az, el = m['cam']
    for i in range(len(m['pos'])):
        place(m, i)
        S.frame(np.vstack(pts), az=az, el=el, margin=m.get('margin', 1.1))
        f = os.path.join(tmp, 'frame.png')
        S.render(f)
        Image.open(f).save(os.path.join(out, f'{name}-{i + 1}.webp'), quality=88, method=6)
    print('done', name, round(time.time() - t0, 1), flush=True)
