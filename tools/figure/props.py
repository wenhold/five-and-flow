"""Equipment and surroundings: mat, floor shadow, dumbbells, kettlebell, chair, step, wall."""
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix
from scene import srgb, plain

MATS = {}


def mat(name, col, rough=.6, metal=0):
    if name not in MATS: MATS[name] = plain(name, srgb(col), rough, metal)
    return MATS[name]


def obj(name, me, material):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(material)
    return o


def box(name, size, loc, material, bevel=.01, rot=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = obj(name, me, material); o.location = loc; o.rotation_euler = (0, 0, math.radians(rot))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    for p in me.polygons: p.use_smooth = True
    return o


def cyl(name, r, h, n, material, bevel=0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=h)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = obj(name, me, material)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
    return o


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    for o in objs:
        for m in list(o.modifiers):
            with bpy.context.temp_override(object=o): bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.join(); o = bpy.context.object; o.name = name
    # Bake every part's placement into the mesh so the object's own frame is the world frame.
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o


def mat_floor(centre=(0, 0), length=1.85, width=.62, angle=0):
    """A yoga mat lying on the floor; returns the object (its top is at z=0.006)."""
    o = box('mat', (width, length, .006), (centre[0], centre[1], .003), mat('mat', '6e4c3c', .9), bevel=.003, rot=angle)
    return o


def floor():
    bpy.ops.mesh.primitive_plane_add(size=30)
    f = bpy.context.object; f.name = 'floor'; f.is_shadow_catcher = True
    return f


def dumbbell(length=.3, r=.045):
    """A hex dumbbell along X, centred on its handle."""
    rub = mat('rubber', '2b2b30', .55)
    steel = mat('steel', 'b9bcc2', .3, 1)
    h = cyl('h', .016, length * .55, 24, steel); h.rotation_euler = (0, math.pi / 2, 0)
    parts = [h]
    for s in (-1, 1):
        e = cyl('e', r, length * .22, 6, rub, bevel=.006); e.rotation_euler = (0, math.pi / 2, 0)
        e.location = (s * length * .39, 0, 0); parts.append(e)
    return join(parts, 'dumbbell')


def kettlebell(r=.085):
    k = mat('kb', '2b2b30', .5)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=32, ring_count=16)
    b = bpy.context.object; b.data.materials.append(k); b.scale = (1, 1, .92)
    for p in b.data.polygons: p.use_smooth = True
    bpy.ops.mesh.primitive_torus_add(major_radius=r * .62, minor_radius=r * .14, major_segments=32, minor_segments=12)
    t = bpy.context.object; t.data.materials.append(k); t.rotation_euler = (math.pi / 2, 0, 0); t.location = (0, 0, r * 1.1)
    t.scale = (1, 1.15, 1)
    for p in t.data.polygons: p.use_smooth = True
    return join([b, t], 'kettlebell')


def chair(loc=(0, 0), facing=0, seat=.46):
    """A plain wooden chair; its front edge faces -Y before rotation."""
    wood = mat('wood', 'c79a6b', .55)
    parts = [box('seat', (.44, .42, .04), (0, 0, seat - .02), wood, .008)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box('leg', (.035, .035, seat - .04), (sx * .19, sy * .18, (seat - .04) / 2), wood, .004))
    for sx in (-1, 1): parts.append(box('post', (.035, .035, .42), (sx * .19, .19, seat + .21), wood, .004))
    parts.append(box('back', (.42, .025, .14), (0, .19, seat + .34), wood, .006))
    o = join(parts, 'chair'); o.location = (loc[0], loc[1], 0); o.rotation_euler = (0, 0, math.radians(facing))
    return o


def step(loc=(0, 0), size=(.6, .38, .22), facing=0):
    o = box('step', size, (loc[0], loc[1], size[2] / 2), mat('stepm', '9fa7b0', .6), .01, facing)
    return o


def wall(y, x0=-1.2, x1=1.2, h=2.2, axis='y'):
    """A wall standing at y (axis 'y') or at x (axis 'x')."""
    m = mat('wall', 'eef3f6', .9)
    if axis == 'y': return box('wall', (x1 - x0, .06, h), ((x0 + x1) / 2, y + .03, h / 2), m, 0)
    return box('wall', (.06, x1 - x0, h), (y + .03 * np.sign(y or 1), (x0 + x1) / 2, h / 2), m, 0)


def door(y, x=0, width=.84):
    m = mat('frame', 'f4f1ec', .7)
    parts = [box('jamb', (.08, .14, 2.05), (x + s * (width / 2 + .04), y, 1.025), m, .004) for s in (-1, 1)]
    parts.append(box('head', (width + .16, .14, .08), (x, y, 2.09), m, .004))
    return join(parts, 'door')


def hold(o, S, side, M=None, offset=(0, 0, 0), axis='across'):
    """Put an object in the hand: centred in the grip, its X axis across the palm. Uses the posed armature."""
    P = S.poser
    ao = S.ao
    pb = ao.pose.bones[side + 'Hand']
    Mh = ao.matrix_world @ pb.matrix
    R = Mh.to_3x3().normalized() @ P.rest[side + 'Hand'].to_3x3().inverted()
    hdir = R @ P.dir[side + 'Hand']
    palm = R @ P.bend_rest[side + 'Hand']
    across = hdir.cross(palm).normalized()
    c = Mh.translation + hdir * .075 + palm * .03 + across * offset[0] + hdir * offset[1] + palm * offset[2]
    if axis == 'across': X, Z = across, palm
    else: X, Z = hdir, palm
    Y = Z.cross(X)
    o.matrix_world = Matrix.Translation(c) @ Matrix((X, Y, Z)).transposed().to_4x4()
    return o


def sofa(edge_y=.3, seat=.42, width=1.7, depth=.8):
    """A firm sofa behind her: its seat's front edge at edge_y, facing -Y."""
    fab = mat('sofa', '8a97a3', .85)
    base = mat('sofabase', '5d6670', .8)
    parts = [box('base', (width, depth, seat - .1), (0, edge_y + depth / 2, (seat - .1) / 2), base, .01),
             box('cushion', (width - .04, depth - .02, .12), (0, edge_y + depth / 2 - .01, seat - .06), fab, .03),
             box('back', (width, .22, .45), (0, edge_y + depth - .11, seat + .22), fab, .04)]
    return join(parts, 'floorsofa')
