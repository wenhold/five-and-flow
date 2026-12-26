"""Posing the woman: every limb is given as a direction in the world, the torso and head as bends.
The figure faces -Y, her left is +X, up is +Z. All angles are in degrees."""
import math
import numpy as np
from mathutils import Matrix, Vector, Quaternion

FINGERS = ('Index', 'Middle', 'Ring', 'Pinky')


def V(*a):
    return Vector(a[0] if len(a) == 1 else a).normalized()


AX = {'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}


def rot(axis, deg):
    return Matrix.Rotation(math.radians(deg), 3, Vector(AX.get(axis, axis) if isinstance(axis, str) else axis))


def euler(pitch=0, roll=0, yaw=0):
    """Rotation of the body: pitch forward about X, roll to her left about Y, turn to her left about Z."""
    return rot('Z', yaw) @ rot('Y', roll) @ rot('X', pitch)


def perp(v, axis):
    v = Vector(v); axis = Vector(axis).normalized()
    p = v - axis * v.dot(axis)
    return p.normalized() if p.length > 1e-6 else None


def frame(y, b):
    y = Vector(y).normalized(); b = perp(b, y)
    return Matrix((y.cross(b), y, b)).transposed()


def mirror(v):
    return Vector((-v[0], v[1], v[2]))


class Poser:
    def landmarks(self, co, W):
        """Skin points that touch the floor in common positions, each carried by one bone."""
        co = np.asarray(co); self.marks = {}
        def add(name, bone, idx): self.marks[name] = (bone, Vector(co[idx]))
        for s, sg, k in (('Left', 1, 'L'), ('Right', -1, 'R')):
            w = lambda b: W.get(s + b, np.zeros(len(co)))
            side = np.sign(co[:, 0]) == sg
            foot = side & ((w('Foot') + w('ToeBase')) > .5)
            toe = side & (w('ToeBase') > .2)
            ti = np.where(toe)[0]; add('toe.' + k, s + 'ToeBase', ti[(co[ti][:, 1] + co[ti][:, 2] * .3).argmin()])
            ft = np.where(foot)[0]
            add('heel.' + k, s + 'Foot', ft[(co[ft][:, 1] - co[ft][:, 2] * .5).argmax()])
            b_ = ti[co[ti][:, 1] > co[ti][:, 1].min() + .03]
            b_ = b_ if len(b_) else ti
            add('ball.' + k, s + 'Foot', b_[co[b_][:, 2].argmin()])
            # Top of the foot (rests on the floor when the toes point back).
            mid = ft[(co[ft][:, 1] > -.13) & (co[ft][:, 1] < -.06)]
            add('instep.' + k, s + 'Foot', mid[co[mid][:, 2].argmax()])
            leg = np.where(side & (w('Leg') > .6))[0]
            kz = co[leg][:, 2].max() - .03
            near = leg[np.abs(co[leg][:, 2] - kz) < .03]
            add('knee.' + k, s + 'Leg', near[co[near][:, 1].argmin()])
            sh = leg[np.abs(co[leg][:, 2] - (kz - .12)) < .02]
            add('shin.' + k, s + 'Leg', sh[co[sh][:, 1].argmin()])
            fa = np.where(side & (w('ForeArm') > .6))[0]
            h = self.bones[s + 'ForeArm'].head_local
            d = np.linalg.norm(co[fa] - np.array(h), axis=1)
            el = fa[d < .05]
            add('elbow.' + k, s + 'ForeArm', el[co[el][:, 1].argmax()])
            hand = np.where(side & (w('Hand') > .6))[0]
            # The palm: the hand point farthest along the palm normal.
            n = self.bend_rest[s + 'Hand']
            add('palm.' + k, s + 'Hand', hand[(co[hand] @ np.array(n)).argmax()])
            tip = np.where(side & (w('HandMiddle3') > .5))[0]
            add('finger.' + k, s + 'HandMiddle3', tip[np.linalg.norm(co[tip] - co[tip].mean(0), axis=1).argmax()])
        for sg, k in ((1, 'L'), (-1, 'R')):
            glute = np.where((np.sign(co[:, 0]) == sg) & ((W['Hips'] + W.get(('Left' if sg > 0 else 'Right') + 'UpLeg', 0)) > .6)
                             & (np.abs(co[:, 0]) > .04) & (np.abs(co[:, 0]) < .11))[0]
            zc = self.bones['LeftUpLeg'].head_local.z - .08
            g2 = glute[np.abs(co[glute][:, 2] - zc) < .025]
            add('sit.' + k, 'Hips', g2[co[g2][:, 1].argmax()])
            sh = np.where((np.sign(co[:, 0]) == sg) & (W.get(('Left' if sg > 0 else 'Right') + 'Arm', 0) > .4))[0]
            hd = self.bones[('Left' if sg > 0 else 'Right') + 'Arm'].head_local
            near = sh[np.linalg.norm(co[sh] - np.array(hd), axis=1) < .07]
            add('shoulder.' + k, ('Left' if sg > 0 else 'Right') + 'Arm', near[(co[near][:, 0] * sg).argmax()])
            ul = np.where((np.sign(co[:, 0]) == sg) & (W.get(('Left' if sg > 0 else 'Right') + 'UpLeg', 0) > .5))[0]
            hz = self.bones['LeftUpLeg'].head_local.z - .07
            ul = ul[np.abs(co[ul][:, 2] - hz) < .03]
            add('hipside.' + k, ('Left' if sg > 0 else 'Right') + 'UpLeg', ul[(co[ul][:, 0] * sg).argmax()])
        hips = np.where(W['Hips'] > .5)[0]
        add('sacrum', 'Hips', hips[co[hips][:, 1].argmax()])
        mid = hips[np.abs(co[hips][:, 0]) < .05]
        add('belly', 'Hips', mid[co[mid][:, 1].argmin()])
        hd = np.where(W['Head'] > .7)[0]
        add('backhead', 'Head', hd[co[hd][:, 1].argmax()])
        add('forehead', 'Head', hd[(-co[hd][:, 1] + co[hd][:, 2] * .5).argmax()])
        sp = np.where(W['Spine2'] > .5)[0]
        add('upperback', 'Spine2', sp[co[sp][:, 1].argmax()])

    def __init__(self, ao):
        self.ao = ao
        self.bones = ao.data.bones
        self.rest = {b.name: b.matrix_local.copy() for b in self.bones}
        self.order = []
        def walk(b):
            self.order.append(b.name)
            for c in b.children: walk(c)
        for b in self.bones:
            if b.parent is None: walk(b)
        self.len = {b.name: b.length for b in self.bones}
        self.dir = {b.name: (b.tail_local - b.head_local).normalized() for b in self.bones}
        # Rest bend directions of the hinges: where the lower bone swings to.
        self.bend_rest = {}
        for s in ('Left', 'Right'):
            self.bend_rest[s + 'Arm'] = perp(self.dir[s + 'ForeArm'], self.dir[s + 'Arm'])
            self.bend_rest[s + 'UpLeg'] = perp(Vector((0, 1, 0)), self.dir[s + 'UpLeg'])
            h = self.bones[s + 'Hand']
            across = self.bones[s + 'HandIndex1'].head_local - self.bones[s + 'HandPinky1'].head_local
            n = self.dir[s + 'Hand'].cross(across).normalized()
            # The palm faces down in the rest pose's T, so pick the normal that points away from the back of the hand.
            if n.dot(Vector((0, 0, -1))) + n.dot(Vector((-1 if s == 'Left' else 1, 0, 0))) < 0: n = -n
            self.bend_rest[s + 'Hand'] = n
            self.bend_rest[s + 'Foot'] = perp(Vector((0, 0, 1)), self.dir[s + 'Foot'])

    # ---------- forward kinematics ----------
    def fk(self, absolute, extra=None, root=None):
        """absolute: bone -> 3x3 rotation in armature space (replaces the bone's rest-relative orientation).
        extra: bone -> 3x3 rotation applied in armature space on top of the inherited one."""
        extra = extra or {}
        M = {}
        for n in self.order:
            b = self.bones[n]; R0 = self.rest[n].to_3x3()
            if b.parent is None:
                R = absolute.get(n, R0)
                head = Vector(root) if root is not None else self.rest[n].translation
            else:
                p = b.parent.name; Mp = M[p]; Rp0 = self.rest[p]
                rel = Rp0.inverted() @ self.rest[n]
                inherit = Mp @ rel
                head = inherit.translation
                R = absolute.get(n, inherit.to_3x3().normalized())
            if n in extra: R = extra[n] @ R
            M[n] = Matrix.Translation(head) @ R.to_4x4()
        return M

    def apply(self, M):
        for n in self.order:
            b = self.bones[n]; pb = self.ao.pose.bones[n]
            if b.parent is None: pb.matrix_basis = self.rest[n].inverted() @ M[n]
            else:
                p = b.parent.name
                rel = self.rest[p].inverted() @ self.rest[n]
                pb.matrix_basis = rel.inverted() @ M[p].inverted() @ M[n]

    # ---------- limbs ----------
    def limb_rot(self, upper, lower, du, dl, hint):
        du, dl = Vector(du).normalized(), Vector(dl).normalized()
        B = perp(dl, du) if du.angle(dl) > math.radians(2) else None
        if B is None: B = perp(hint, du)
        Yr, Br = self.dir[upper], self.bend_rest[upper]
        Ru = frame(du, B) @ frame(Yr, Br).transposed()
        a = du.cross(B).normalized()
        ar = Yr.cross(Br).normalized()
        Ylr = self.dir[lower]
        Rl = frame(dl, a.cross(dl)) @ frame(Ylr, ar.cross(Ylr)).transposed()
        return Ru @ self.rest[upper].to_3x3(), Rl @ self.rest[lower].to_3x3()

    def ik(self, start, target, L1, L2, joint_dir):
        """Two-bone reach from start to target; the middle joint points along joint_dir."""
        start, target = Vector(start), Vector(target)
        d = target - start; D = min(d.length, (L1 + L2) * .9995); u = d.normalized()
        c = max(-1, min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))
        al = math.acos(c)
        h = perp(joint_dir, u)
        du = u * math.cos(al) + h * math.sin(al)
        mid = start + du * L1
        dl = (start + u * D - mid).normalized()
        return du, dl


class Pose:
    """A pose spec, built up with methods, then turned into bone matrices by Poser."""
    def __init__(self, P):
        self.P = P
        self.root = None
        self.pelvis = Matrix.Identity(3)
        self.spine = (0, 0, 0); self.neck = (0, 0, 0); self.head = (0, 0, 0)
        self.limbs = {}
        self.hands = {}
        self.feet = {}
        self.grip = {'Left': 'relax', 'Right': 'relax'}
        self.clav = {'Left': (0, 0), 'Right': (0, 0)}
        self.toes = {}

    # Torso
    def body(self, pitch=0, roll=0, yaw=0, root=None):
        self.pelvis = euler(pitch, roll, yaw)
        if root is not None: self.root = Vector(root)
        return self

    def rel(self, v):
        """A direction given in her chest's frame (as if standing), turned into the world."""
        f, s, t = self.spine
        return self.pelvis @ euler(f, s, t) @ Vector(v)

    def bend(self, flex=0, side=0, twist=0):
        self.spine = (flex, side, twist); return self

    def look(self, flex=0, side=0, twist=0):
        self.neck = (flex, side, twist); return self

    # Limbs: directions in the world, or 'ik' targets
    def arm(self, side, upper, fore=None, hint=(0, -1, 0)):
        self.limbs[side + 'Arm'] = ('dir', V(upper), V(fore if fore is not None else upper), V(hint)); return self

    def leg(self, side, thigh, shin=None, hint=(0, 1, 0)):
        self.limbs[side + 'UpLeg'] = ('dir', V(thigh), V(shin if shin is not None else thigh), V(hint)); return self

    def reach(self, side, target, joint_dir):
        self.limbs[side + 'Arm'] = ('ik', Vector(target), V(joint_dir)); return self

    def step(self, side, target, joint_dir=(0, -1, 0)):
        self.limbs[side + 'UpLeg'] = ('ik', Vector(target), V(joint_dir)); return self

    def hand(self, side, fingers, palm, grip=None):
        self.hands[side] = (V(fingers), V(palm))
        if grip: self.grip[side] = grip
        return self

    def foot(self, side, toes, sole):
        """toes: heel-to-toe direction; sole: direction the sole faces."""
        self.feet[side] = (V(toes), V(sole)); return self

    def shrug(self, side, up=0, fwd=0):
        self.clav[side] = (up, fwd); return self

    def tuck(self, side, deg):
        """Toes bent up (positive) as when on the balls of the feet."""
        self.toes[side] = deg; return self

    # ---------- solve ----------
    def matrices(self):
        P = self.P; A = {}; X = {}
        R0 = lambda n: P.rest[n].to_3x3()
        A['Hips'] = self.pelvis @ R0('Hips')
        # Spine: bends relative to the pelvis, spread over three bones.
        f, s, t = self.spine
        acc = self.pelvis
        for n, w in (('Spine', .3), ('Spine1', .35), ('Spine2', .35)):
            acc = acc @ euler(f * w, s * w, t * w)
            A[n] = acc @ R0(n)
        chest = acc
        f, s, t = self.neck
        acc2 = chest
        for n, w in (('Neck', .45), ('Head', .55)):
            acc2 = acc2 @ euler(f * w, s * w, t * w)
            A[n] = acc2 @ R0(n)
        for side in ('Left', 'Right'):
            up, fw = self.clav[side]
            sg = 1 if side == 'Left' else -1
            A[side + 'Shoulder'] = chest @ euler(0, -sg * up, -sg * fw) @ R0(side + 'Shoulder')
        # Torso first, so that the limb roots are known.
        M = P.fk(A, root=self.root)
        for name, spec in self.limbs.items():
            side = 'Left' if name.startswith('Left') else 'Right'
            arm = name.endswith('Arm')
            lower = side + ('ForeArm' if arm else 'Leg')
            end = side + ('Hand' if arm else 'Foot')
            if spec[0] == 'dir':
                du, dl, hint = spec[1], spec[2], spec[3]
            else:
                start = M[name].translation
                du, dl = P.ik(start, spec[1], P.len[name], P.len[lower], spec[2])
                hint = spec[2]
            # hint for a straight limb: where the bend would go (behind a knee, in front of an elbow).
            if spec[0] == 'ik': hint = -spec[2]
            A[name], A[lower] = P.limb_rot(name, lower, du, dl, hint)
        M = P.fk(A, root=self.root)
        for side, (fd, palm) in self.hands.items():
            n = side + 'Hand'
            A[n] = frame(fd, palm) @ frame(P.dir[n], P.bend_rest[n]).transposed() @ R0(n)
        for side, (td, sole) in self.feet.items():
            n = side + 'Foot'
            # Foot frame: heel-to-toe direction and the sole's "down" (opposite of the dorsum's up).
            flat_rest = Vector((P.dir[n].x, P.dir[n].y, 0)).normalized()
            A[n] = frame(td, -sole) @ frame(flat_rest, Vector((0, 0, 1))).transposed() @ R0(n)
        M = P.fk(A, root=self.root)
        # Fingers and toes, curled in their own planes.
        extra = {}
        curls = {'relax': (12, 18, 12, 8), 'grip': (60, 75, 55, 40), 'fist': (80, 95, 70, 55), 'flat': (2, 3, 2, 0), 'spread': (0, 0, 0, -5)}
        for side in ('Left', 'Right'):
            Mh = M[side + 'Hand']; R = Mh.to_3x3()
            hdir = R @ P.rest[side + 'Hand'].to_3x3().inverted() @ P.dir[side + 'Hand']
            palm = R @ P.rest[side + 'Hand'].to_3x3().inverted() @ P.bend_rest[side + 'Hand']
            k = hdir.cross(palm).normalized()
            c1, c2, c3, th = curls[self.grip[side]]
            for fg in FINGERS:
                tot = 0
                for i, c in zip((1, 2, 3), (c1, c2, c3)):
                    tot += c
                    extra[f'{side}Hand{fg}{i}'] = rot(k, tot)
            for i in (1, 2, 3):
                extra[f'{side}HandThumb{i}'] = rot(hdir, (1 if side == 'Left' else -1) * th * i * .6)
            if side in self.toes:
                Rf = M[side + 'Foot'].to_3x3()
                fdir = Rf @ P.rest[side + 'Foot'].to_3x3().inverted() @ P.dir[side + 'Foot']
                up = Rf @ P.rest[side + 'Foot'].to_3x3().inverted() @ P.bend_rest[side + 'Foot']
                extra[side + 'ToeBase'] = rot(fdir.cross(up), -self.toes[side])
        return P.fk(A, extra, root=self.root)


def point(M, P, spec):
    """spec: bone name with optional ':tail' or ':t' fraction, e.g. 'LeftToeBase:tail', 'LeftForeArm:.9',
    or a skin landmark such as '@toe.L' (see Poser.landmarks)."""
    if spec[0] == '@':
        bone, pos = P.marks[spec[1:]]
        return M[bone] @ P.rest[bone].inverted() @ pos
    name, _, where = spec.partition(':')
    head = M[name].translation
    if not where or where == 'head': return head
    R = M[name].to_3x3() @ P.rest[name].to_3x3().inverted()
    t = 1.0 if where == 'tail' else float(where)
    return head + R @ (P.dir[name] * P.len[name] * t)


def solve(P, build, x0, contacts, reg=1e-3, scale=None, bounds=None, verbose=False):
    """Find parameters x near x0 so that each contact point lands at its height.
    contacts: list of (point spec, z) or (point spec, (x, y, z)) with None for a free coordinate."""
    from scipy.optimize import minimize
    x0 = np.asarray(x0, float); sc = np.ones_like(x0) if scale is None else np.asarray(scale, float)
    def cost(u):
        x = x0 + u * sc
        M = build(x).matrices(); c = 0
        for spec, tgt in contacts:
            p = point(M, P, spec)
            if isinstance(tgt, (int, float)): c += (p.z - tgt) ** 2
            else: c += sum((p[i] - t) ** 2 for i, t in enumerate(tgt) if t is not None)
        return c * 1e4 + reg * float(u @ u)
    b = None
    if bounds is not None:
        b = [(None if lo is None else (lo - a) / c, None if hi is None else (hi - a) / c) for (lo, hi), a, c in zip(bounds, x0, sc)]
    r = minimize(cost, np.zeros_like(x0), method='Powell', bounds=b, options={'xtol': 1e-4, 'ftol': 1e-8, 'maxiter': 4000})
    x = x0 + r.x * sc
    if verbose or r.fun > .5: print('solve', np.round(x, 3), 'cost', round(float(r.fun), 4), flush=True)
    return build(x), x, r.fun
