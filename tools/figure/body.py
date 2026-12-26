"""Builds the woman from the MakeHuman base mesh (CC0, via MPFB2) inside Blender.
Returns (mesh object, armature object, info dict with rest-pose arrays)."""
import bpy, gzip, json, os
import numpy as np
from mathutils import Vector

P = 'mixamorig:'

TARGETS = [
    ('macrodetails/caucasian-female-young', .45), ('macrodetails/african-female-young', .2), ('macrodetails/asian-female-young', .35),
    ('macrodetails/universal-female-young-maxmuscle-averageweight', .3),
    ('macrodetails/universal-female-young-averagemuscle-minweight', .25),
    ('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions', .7),
    ('macrodetails/height/female-young-averagemuscle-averageweight-maxheight', .15),
    ('breast/female-young-averagemuscle-averageweight-averagecup-maxfirmness', .6),
]
KEEP = {'body', 'helper-l-eye', 'helper-r-eye'}


def read_obj(path):
    v, vt, faces = [], [], []
    group = None
    groups = {}
    with open(path) as f:
        for line in f:
            t = line.split()
            if not t: continue
            if t[0] == 'v': v.append([float(a) for a in t[1:4]])
            elif t[0] == 'vt': vt.append([float(a) for a in t[1:3]])
            elif t[0] == 'g': group = t[1]
            elif t[0] == 'f':
                idx = [int(a.split('/')[0]) - 1 for a in t[1:]]
                uv = [int(a.split('/')[1]) - 1 for a in t[1:]] if '/' in t[1] else None
                faces.append((group, idx, uv))
                if group.startswith('joint-'): groups.setdefault(group, set()).update(idx)
    return np.array(v), np.array(vt), faces, groups


def target(data, name):
    d = np.zeros((0, 4))
    with gzip.open(os.path.join(data, 'targets', name + '.target.gz'), 'rt') as f:
        rows = [l.split() for l in f if l.strip() and not l.startswith('#')]
    return np.array(rows, float).reshape(-1, 4)


def build(data):
    v, vt, faces, joints = read_obj(os.path.join(data, '3dobjs', 'base.obj'))
    for name, w in TARGETS:
        t = target(data, name)
        if len(t): v[t[:, 0].astype(int)] += w * t[:, 1:]
    # MakeHuman: y up, decimetres. Blender: z up, metres, figure faces -Y.
    co = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1) * .1
    g = co[list(joints['joint-ground'])].mean(0); co[:, 2] -= g[2]
    jpos = {g: co[list(ix)].mean(0) for g, ix in joints.items()}

    keep = [f for f in faces if f[0] in KEEP]
    used = sorted({i for f in keep for i in f[1]})
    remap = {o: n for n, o in enumerate(used)}
    me = bpy.data.meshes.new('woman')
    me.from_pydata([tuple(co[i]) for i in used], [], [[remap[i] for i in f[1]] for f in keep])
    uvl = me.uv_layers.new(name='uv')
    loops = [vt[j] for f in keep for j in f[2]]
    uvl.data.foreach_set('uv', np.array(loops, np.float32).ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    # Part of the mesh each face belongs to: 0 body, 1 eyes.
    part = me.attributes.new('part', 'INT', 'FACE')
    part.data.foreach_set('value', [0 if f[0] == 'body' else 1 for f in keep])
    ob = bpy.data.objects.new('woman', me)
    bpy.context.scene.collection.objects.link(ob)

    # Skeleton, from the Mixamo rig definition.
    rig = json.load(open(os.path.join(data, 'rigs', 'standard', 'rig.mixamo.json')))['bones']
    def pos(spec):
        s = spec['strategy']
        if s == 'CUBE': return jpos[spec['cube_name']]
        if s == 'MEAN': return co[spec['vertex_indices']].mean(0)
        if s == 'VERTEX': return co[spec['vertex_index']]
        raise ValueError(s)
    arm = bpy.data.armatures.new('rig')
    ao = bpy.data.objects.new('rig', arm)
    bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao
    bpy.ops.object.mode_set(mode='EDIT')
    for name, b in rig.items():
        e = arm.edit_bones.new(name.replace(P, ''))
        e.head, e.tail, e.roll = Vector(pos(b['head'])), Vector(pos(b['tail'])), b['roll']
    for name, b in rig.items():
        if b['parent']:
            e = arm.edit_bones[name.replace(P, '')]
            e.parent = arm.edit_bones[b['parent'].replace(P, '')]
            e.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')

    weights = json.load(open(os.path.join(data, 'rigs', 'standard', 'weights.mixamo.json')))['weights']
    W = {}
    for bone, vw in weights.items():
        g = ob.vertex_groups.new(name=bone.replace(P, ''))
        for i, w in vw:
            if i in remap:
                g.add([remap[i]], w, 'REPLACE'); W.setdefault(bone.replace(P, ''), np.zeros(len(used)))[remap[i]] = w
    ob.parent = ao
    m = ob.modifiers.new('arm', 'ARMATURE'); m.object = ao
    tot = sum(W.values()); tot[tot == 0] = 1
    W = {k: v / tot for k, v in W.items()}
    nrm = np.zeros(len(used) * 3); me.vertex_normals.foreach_get('vector', nrm)
    edges = np.zeros(len(me.edges) * 2, int); me.edges.foreach_get('vertices', edges)
    fpart = np.array([0 if f[0] == 'body' else 1 for f in keep])
    vpart = np.zeros(len(used), int)
    for f, p in zip(keep, fpart):
        for i in f[1]: vpart[remap[i]] = max(vpart[remap[i]], p)
    info = dict(co=co[used], nrm=nrm.reshape(-1, 3), edges=edges.reshape(-1, 2), part=vpart, weights=W, joints=dict(jpos), nv=len(used))
    return ob, ao, info
