# The woman in the still pictures

These scripts pose and render the woman shown in `img/` (every picture except `img/w-*`, which come from OpenReps through `tools/clips.py`). Each picture is drawn from scratch in Blender, and the muscles a move works are painted red on her: bright red for the main muscles, light red for the helpers. For stretches, the red areas are the muscles being stretched.

## What you need

- Python 3.13 with the `bpy` module (Blender as a Python package), `numpy`, `scipy` and `pillow`:
  `pip install bpy numpy scipy pillow`
- The MakeHuman assets from MPFB2 (CC0): the folder `src/mpfb/data` of <https://github.com/makehumancommunity/mpfb2>. Only `3dobjs`, `targets` and `rigs` are read.

## Render

```bash
python tools/figure/run.py PATH/TO/mpfb2/src/mpfb/data
```

That renders every move in `moves.py` into `img/`, 420 × 420 pixels with a transparent background. Name moves after the data folder to render only those, and set `QUICK=1` for fast test pictures or `OUT=folder` to write them elsewhere.

## Files

- `body.py`: builds the woman's body and skeleton from the MakeHuman base mesh
- `regions.py`: where her clothes, hair and each muscle are on the body
- `scene.py`: colours, lights, camera and rendering
- `pose.py`: turns a pose (directions of the limbs, or where a hand or foot should go) into bone positions, and solves poses so that hands, knees and feet touch the floor
- `lib.py`: pose pieces shared by many moves
- `props.py`: mat, chair, step, sofa, wall, door, dumbbell and kettlebell
- `moves.py`: every move: its positions, muscles, camera and equipment
- `run.py`: renders the pictures
