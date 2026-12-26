"""Scene: the woman with clothes, hair and muscle colouring, lights, camera and render settings."""
import bpy, math, os
import numpy as np
from mathutils import Vector, Matrix
import body
from regions import Regions

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c) + (1,)

SKIN, CLOTH, HAIR, RED, LIP, BROW = srgb('d9a184'), srgb('1d1d22'), srgb('2a1c16'), srgb('c0221c'), srgb('b86b60'), srgb('4a3428')


def attr(me, name, vals):
    a = me.attributes.get(name) or me.attributes.new(name, 'FLOAT', 'POINT')
    a.data.foreach_set('value', np.asarray(vals, np.float32))


def node_mix(nt, fac, a, b):
    m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'
    nt.links.new(fac, m.inputs[0])
    for i, v in ((6, a), (7, b)):
        if isinstance(v, tuple): m.inputs[i].default_value = v
        else: nt.links.new(v, m.inputs[i])
    return m.outputs[2]


def attr_node(nt, name):
    n = nt.nodes.new('ShaderNodeAttribute'); n.attribute_name = name; return n.outputs['Fac']


def sharp(nt, v, lo=.47, hi=.53):
    r = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(v, r.inputs[0]); r.inputs[1].default_value = lo; r.inputs[2].default_value = hi
    return r.outputs[0]


def body_material():
    m = bpy.data.materials.new('body'); nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    col = node_mix(nt, attr_node(nt, 'lips'), SKIN, LIP)
    col = node_mix(nt, attr_node(nt, 'brow'), col, BROW)
    # Muscle colour: red with a faint fibre texture, like an anatomy chart.
    wave = nt.nodes.new('ShaderNodeTexWave'); wave.inputs['Scale'].default_value = 40; wave.inputs['Distortion'].default_value = 2
    wave.bands_direction = 'Z'
    ramp = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(wave.outputs['Fac'], ramp.inputs[0]); ramp.inputs[3].default_value = .78; ramp.inputs[4].default_value = 1
    redc = nt.nodes.new('ShaderNodeMix'); redc.data_type = 'RGBA'; redc.blend_type = 'MULTIPLY'; redc.inputs[0].default_value = 1
    redc.inputs[6].default_value = RED; nt.links.new(ramp.outputs[0], redc.inputs[7])
    act = attr_node(nt, 'act')
    cloth = sharp(nt, attr_node(nt, 'cloth'))
    base = node_mix(nt, cloth, col, CLOTH)
    hair = sharp(nt, attr_node(nt, 'hair'))
    base = node_mix(nt, hair, base, HAIR)
    # Eyes: white with a dark iris.
    eyew = attr_node(nt, 'eyeball'); iris = attr_node(nt, 'iris')
    ecol = node_mix(nt, iris, srgb('f2ede8'), srgb('3a2a20'))
    ecol = node_mix(nt, attr_node(nt, 'pupil'), ecol, srgb('0a0806'))
    base = node_mix(nt, eyew, base, ecol)
    # On clothes the red is slightly deeper so it still reads.
    out = node_mix(nt, act, base, redc.outputs[2])
    nt.links.new(out, bsdf.inputs['Base Color'])
    rough = node_mix(nt, cloth, (.55, .55, .55, 1), (.8, .8, .8, 1))
    nt.links.new(rough, bsdf.inputs['Roughness'])
    bsdf.inputs['Subsurface Weight'].default_value = .08
    bsdf.inputs['Subsurface Radius'].default_value = (.6, .25, .12)
    bsdf.inputs['Subsurface Scale'].default_value = .01
    bsdf.inputs['Specular IOR Level'].default_value = .35
    return m


def plain(name, col, rough=.6, metal=0):
    m = bpy.data.materials.new(name); b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = col; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    return m


class Scene:
    def __init__(self, data):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.ob, self.ao, self.info = body.build(data)
        bones = {b.name: (np.array(b.head_local), np.array(b.tail_local)) for b in self.ao.data.bones}
        self.R = R = Regions(self.info, bones)
        me = self.ob.data
        shorts, bra = R.clothes()
        hair = R.hair()
        brow, lips = R.face()
        eyeball = (self.info['part'] == 1).astype(float)
        iris = R.eyes()
        field = lambda f, soft=.05: np.clip(.5 + f / soft, 0, 1)
        attr(me, 'cloth', field(np.maximum(shorts, bra))); attr(me, 'hair', field(hair))
        shell = hair
        attr(me, 'brow', R.smooth(brow, 1) * .8); attr(me, 'lips', np.zeros(len(lips)))
        attr(me, 'eyeball', eyeball); attr(me, 'iris', np.clip(iris, 0, 1)); attr(me, 'pupil', np.clip(iris - 1, 0, 1))
        self.M = R.muscles()
        attr(me, 'act', np.zeros(self.info['nv']))
        me.materials.append(body_material())
        sub = self.ob.modifiers.new('sub', 'SUBSURF'); sub.levels = sub.render_levels = 1
        self.hair_shell(shell)
        self.setup_render()
        import pose as PZ
        self.poser = PZ.Poser(self.ao); self.poser.landmarks(self.info['co'], self.info['weights'])

    def hair_shell(self, hair):
        """Hair volume: the scalp pushed out a little, and a bun at the back of the head."""
        g = self.ob.vertex_groups.new(name='hairvol')
        for i in np.where(hair > 0)[0]: g.add([int(i)], float(min(1, hair[i] / .015)) ** .7, 'REPLACE')
        d = self.ob.modifiers.new('hairvol', 'DISPLACE'); d.direction = 'NORMAL'; d.strength = .007; d.mid_level = 0; d.vertex_group = 'hairvol'
        bpy.ops.object.select_all(action='DESELECT')
        while self.ob.modifiers[0].name != 'hairvol':
            with bpy.context.temp_override(object=self.ob): bpy.ops.object.modifier_move_up(modifier='hairvol')
        # The bun sits high on the back of the head.
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.045, segments=24, ring_count=12)
        bun = bpy.context.object; bun.name = 'bun'; bun.scale = (1, .85, .8)
        for p in bun.data.polygons: p.use_smooth = True
        bun.data.materials.append(plain('hair2', HAIR, .5))
        hb = self.ao.data.bones['Head']
        c = Vector(self.info['joints']['joint-head']) + Vector((0, .1, .13))
        bun.parent = self.ao; bun.parent_type = 'BONE'; bun.parent_bone = 'Head'
        bun.matrix_world = Matrix.Translation(c) @ Matrix.Diagonal((1, .85, .8, 1))
        self.bun = bun

    def activate(self, primary=(), secondary=()):
        a = np.zeros(self.info['nv'])
        for k in secondary: a = np.maximum(a, .42 * np.clip(self.M[k] * 1.3, 0, 1))
        for k in primary: a = np.maximum(a, .9 * np.clip(self.M[k] * 1.3, 0, 1))
        attr(self.ob.data, 'act', a)

    def setup_render(self):
        sc = bpy.context.scene
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
        sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 420
        sc.view_settings.view_transform = 'Standard'
        w = bpy.data.worlds.new('w'); sc.world = w; w.node_tree.nodes['Background'].inputs[1].default_value = .75
        w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
        key = bpy.data.objects.new('key', bpy.data.lights.new('key', 'SUN')); sc.collection.objects.link(key)
        key.data.energy = 2.6; key.data.angle = math.radians(35); key.rotation_euler = (math.radians(40), 0, math.radians(-35))
        rim = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'SUN')); sc.collection.objects.link(rim)
        rim.data.energy = 1.0; rim.data.angle = math.radians(40); rim.rotation_euler = (math.radians(60), 0, math.radians(150))
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
        cam.data.lens = 70; self.cam = cam
        self.key, self.rim = key, rim

    def points(self):
        dg = bpy.context.evaluated_depsgraph_get()
        out = []
        for o in [self.ob] + [q for q in self.props if not q.name.startswith(('wall', 'mat', 'door', 'floor'))]:
            e = o.evaluated_get(dg); m = e.to_mesh()
            a = np.zeros(len(m.vertices) * 3); m.vertices.foreach_get('co', a)
            a = a.reshape(-1, 3) @ np.array(o.matrix_world.to_3x3()).T + np.array(o.matrix_world.translation)
            out.append(a); e.to_mesh_clear()
        return out

    props = []

    def pose(self, pose, ground=True, floor=0.0):
        import pose as PZ
        M = pose.matrices(); self.poser.apply(M)
        bpy.context.view_layer.update()
        if ground:
            z = self.points()[0][:, 2].min()
            pose.root = M['Hips'].translation - Vector((0, 0, z - floor))
            self.poser.apply(pose.matrices()); bpy.context.view_layer.update()
        return pose

    def frame(self, pts, az=-30, el=12, margin=1.12):
        """Aim the camera at all points from the given direction so they fill the frame."""
        a, e = math.radians(az), math.radians(el)
        fwd = Vector((-math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), -math.sin(e)))  # camera looks along fwd
        right = fwd.cross(Vector((0, 0, 1))).normalized(); up = right.cross(fwd)
        P = np.asarray(pts)
        R_, U_, F_ = P @ np.array(right), P @ np.array(up), P @ np.array(fwd)
        cr, cu = (R_.min() + R_.max()) / 2, (U_.min() + U_.max()) / 2
        size = max(R_.max() - R_.min(), U_.max() - U_.min()) * margin
        fov = 2 * math.atan(36 / 2 / self.cam.data.lens)
        dist = size / 2 / math.tan(fov / 2)
        centre = right * cr + up * cu + fwd * float(F_.mean())
        # Move back by the half-depth so the nearest points still fit.
        self.cam.location = centre - fwd * (dist + (F_.max() - F_.min()) / 2)
        self.cam.rotation_euler = fwd.to_track_quat('-Z', 'Y').to_euler()
        return size

    def render(self, path):
        bpy.context.scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
