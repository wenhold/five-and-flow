"""Per-vertex masks on the rest pose: clothes, hair, face details and muscles.
Every mask is an array of floats in [0, 1], one per vertex."""
import numpy as np


class Regions:
    def __init__(self, info, bones):
        self.co, self.n, self.W, self.J = info['co'], info['nrm'], info['weights'], info['joints']
        self.nv, self.part, self.bones = info['nv'], info['part'], bones
        e = info['edges']
        self.nb = [[] for _ in range(self.nv)]
        for a, b in e: self.nb[a].append(b); self.nb[b].append(a)
        deg = np.array([len(x) for x in self.nb]); self.deg = np.maximum(deg, 1)
        self.e = e
        self.body = self.part == 0

    # ---------- helpers ----------
    def w(self, *names):
        out = np.zeros(self.nv)
        for side in names:
            for b in ([side] if side in self.W else [side.replace('*', 'Left'), side.replace('*', 'Right')]):
                if b in self.W: out = out + self.W[b]
        return out

    def along(self, bone):
        """s: position along the bone (0 head, 1 tail); r: unit radial direction; d: radial distance."""
        h, t = self.bones[bone]; ax = t - h; L = np.linalg.norm(ax); ax = ax / L
        rel = self.co - h; s = rel @ ax / L
        rad = rel - np.outer(rel @ ax, ax); d = np.linalg.norm(rad, axis=1) + 1e-9
        return s, rad / d[:, None], d

    def smooth(self, m, it=2):
        m = m.astype(float)
        for _ in range(it):
            acc = np.zeros(self.nv); np.add.at(acc, self.e[:, 0], m[self.e[:, 1]]); np.add.at(acc, self.e[:, 1], m[self.e[:, 0]])
            m = .5 * m + .5 * acc / self.deg
        return m

    @staticmethod
    def band(x, lo, hi, soft=.01):
        return np.clip((x - lo) / soft + .5, 0, 1) * np.clip((hi - x) / soft + .5, 0, 1)

    # ---------- clothes, hair, face ----------
    def clothes(self):
        """Signed fields (metres): positive inside the shorts and the bra."""
        c, n = self.co, self.n; x, y, z = c.T; ax = np.abs(x)
        J = self.J
        hip = J['joint-l-upper-leg'][2]
        limbs = self.w('*Arm', '*ForeArm', '*Hand', '*Leg', '*Foot', '*ToeBase') + sum(self.w(f'*Hand{f}{i}') for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb') for i in (1, 2, 3))
        waist = hip + .06 + .012 * np.clip(-y / .1, -1, 1)
        cut = hip - .135 + .035 * np.clip((ax - .06) / .1, 0, 1)
        shorts = np.minimum(np.minimum(waist - z, z - cut), (.3 - limbs) * .05)
        sp1 = J['joint-spine-1'][2]
        bust = c[(ax < .15) & (z > sp1 - .25) & (z < sp1)]
        bz = bust[bust[:, 1].argmin()][2]
        under = bz - .08
        top_front = bz + .065 - .045 * np.clip(1 - ax / .075, 0, 1) ** 1.5
        top = np.where(y < 0, top_front, bz + .035)
        arms = self.w('*Arm', '*ForeArm', '*Hand')
        torso = self.w('Spine', 'Spine1', 'Spine2', '*Shoulder', 'Neck')
        band = np.minimum.reduce([z - under, top - z, .2 - ax])
        strap = np.minimum.reduce([.02 - np.abs(ax - .085 + .015 * np.clip((y - .0) / .08, 0, 1)), J['joint-neck'][2] + .0 - z, z - (top - .02)])
        bra = np.maximum(np.minimum(band, (.2 - arms) * .1), strap)
        self.bz = bz
        return shorts, bra

    def hair(self):
        """Signed field: positive where hair grows, with a smooth hairline round the head."""
        c = self.co; x, y, z = c.T
        eye = self.J['joint-l-eye'][2]
        hc = self.J['joint-head'] + np.array([0, .035, .05])
        rel = c - hc; ax = np.abs(x)
        phi = np.degrees(np.arctan2(ax, -rel[:, 1]))  # 0 in front, 180 at the back
        line = eye + np.interp(phi, [0, 25, 45, 62, 80, 100, 118, 135, 150, 180], [.062, .058, .045, .02, .01, .012, .0, -.05, -.068, -.074])
        f = z - line
        # Keep the ears clear.
        back = c[:, 1] - self.J['joint-head'][1]
        f = np.maximum(f, np.minimum.reduce([z - (eye - .072), back - .01, .062 - ax]))
        ear = np.minimum.reduce([ax - .074, .03 - np.abs(rel[:, 1] + .0), z - (eye - .06), eye + .025 - z])
        f = np.minimum(f, -ear)
        return np.minimum(f, z - (eye - .12))

    def face(self):
        c = self.co; x, y, z = c.T; J = self.J; ax = np.abs(x)
        eye = J['joint-l-eye']
        head = self.w('Head') > .5
        brow = head & (np.abs(z - (eye[2] + .026 + .006 * np.clip(1 - np.abs(ax - .032) / .02, 0, 1))) < .0045) & (np.abs(ax - .034) < .022) & (y < eye[1] + .01)
        mouth = J['joint-mouth']
        # The lips sit in front of the mouth joint.
        lips = head & (np.abs(z - (mouth[2] - .0)) < .008) & (ax < .022) & (y < mouth[1] - .04)
        return brow, lips

    def eyes(self):
        """Iris colouring on the eyeballs: a darker disk facing forward."""
        c = self.co; m = self.part == 1
        out = np.zeros(self.nv)
        for side in ('l', 'r'):
            e = self.J[f'joint-{side}-eye']
            sel = m & (np.sign(c[:, 0]) == (1 if side == 'l' else -1))
            d = c[sel] - c[sel].mean(0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
            f = -d[:, 1]
            out[np.where(sel)[0]] = np.clip((f - .78) / .06, 0, 1) + np.clip((f - .93) / .03, 0, 1)
        return out

    # ---------- muscles ----------
    def limb_blob(self, bone, s0, ls, direction, wdeg, thr=.3):
        """A muscle on a limb: centred s0 along the bone, half-length ls (fractions of the bone),
        facing a direction (left-side vector, mirrored on the right), wdeg degrees either side."""
        out = np.zeros(self.nv)
        for side, sg in (('Left', 1), ('Right', -1)):
            s, r, d = self.along(side + bone)
            dv = np.array(direction, float) * np.array([sg, 1, 1])
            h, t = self.bones[side + bone]; ax = (t - h) / np.linalg.norm(t - h)
            dv = dv - ax * (dv @ ax); dv /= np.linalg.norm(dv)
            cosang = np.clip(r @ dv, -1, 1); ang = np.degrees(np.arccos(cosang))
            e = ((s - s0) / ls) ** 2 + (ang / wdeg) ** 2
            sel = (self.W.get(side + bone, 0) > thr) & self.body
            out = np.maximum(out, sel * np.clip((1 - e) / .28, 0, 1))
        return out

    def surf_blob(self, centre, radii, face, thr=.25, mirror=True, tilt=0):
        """A muscle on the torso: an ellipse on the surface seen from one side.
        face: 'front', 'back' or 'side'; centre and radii are for her left side (x>0) and mirrored."""
        out = np.zeros(self.nv); c, n = self.co, self.n
        for sg in ((1, -1) if mirror else (1,)):
            cx, cy, cz = centre; cx *= sg
            if face == 'side':
                u, v = (c[:, 1] - cy) / radii[0], (c[:, 2] - cz) / radii[1]; nd = n[:, 0] * sg
            else:
                du, dz = c[:, 0] - cx, c[:, 2] - cz
                t = np.radians(tilt) * sg
                du, dz = du * np.cos(t) + dz * np.sin(t), -du * np.sin(t) + dz * np.cos(t)
                u, v = du / radii[0], dz / radii[1]
                nd = -n[:, 1] if face == 'front' else n[:, 1]
            e = u * u + v * v
            m = np.clip((1 - e) / .28, 0, 1) * np.clip((nd - thr) / .25, 0, 1) * self.body * (self.w('*Arm', '*ForeArm', '*Hand') < .3)
            out = np.maximum(out, m)
        return out

    def muscles(self):
        J = self.J; M = {}
        hip = J['joint-l-upper-leg'][2]; sh = J['joint-l-shoulder'][2]; neck = J['joint-neck'][2]
        bz = self.bz; under = bz - .085
        L, S = self.limb_blob, self.surf_blob
        mx = np.maximum
        M['quads'] = mx(L('UpLeg', .48, .4, (.45, -1, 0), 48), L('UpLeg', .78, .16, (-.7, -1, 0), 32))
        M['hamstrings'] = mx(L('UpLeg', .55, .38, (.35, 1, 0), 30), L('UpLeg', .55, .38, (-.35, 1, 0), 30))
        M['adductors'] = L('UpLeg', .3, .3, (-1, -.15, 0), 42)
        M['hipflexors'] = L('UpLeg', .1, .14, (-.15, -1, 0), 34, thr=.2)
        M['calves'] = mx(L('Leg', .3, .24, (.45, 1, 0), 34), L('Leg', .3, .26, (-.45, 1, 0), 34))
        M['shins'] = L('Leg', .42, .32, (.55, -1, 0), 26)
        g = (.085, 0, hip - .01)
        M['glutes'] = S(g, (.085, .095), 'back', thr=.1)
        M['abductors'] = S((0, -.005, hip + .045), (.07, .06), 'side', thr=.35)
        M['abs'] = S((.032, 0, (hip + under) / 2 + .005), (.04, (under - hip) / 2 + .005), 'front', thr=.35)
        M['obliques'] = S((0, -.02, (hip + under) / 2 + .02), (.085, (under - hip) / 2 + .03), 'side', thr=.3)
        M['lowerback'] = S((.035, 0, hip + .13), (.03, .11), 'back', thr=.35)
        M['lats'] = S((.1, 0, under + .03), (.065, .12), 'back', thr=-.05, tilt=-15)
        M['upperback'] = S((.055, 0, sh - .06), (.05, .075), 'back', thr=.3)
        M['traps'] = mx(S((.06, 0, sh + .035), (.075, .055), 'back', thr=-.1, tilt=-20), S((.025, 0, sh - .03), (.03, .07), 'back', thr=.3))
        M['chest'] = S((.075, 0, sh - .055), (.07, .06), 'front', thr=.25)
        M['neck'] = S((0, -.005, neck + .04), (.035, .055), 'side', thr=.2) * (self.w('Neck', 'Head') > .3)
        M['delts'] = L('Arm', .1, .26, (1, 0, .3), 110, thr=.25)
        M['frontdelts'] = L('Arm', .1, .26, (.3, -1, .3), 55, thr=.25)
        M['reardelts'] = L('Arm', .1, .26, (.3, 1, .3), 55, thr=.25)
        M['biceps'] = L('Arm', .55, .32, (0, -1, 0), 50)
        M['triceps'] = L('Arm', .5, .38, (0, 1, 0), 60)
        M['forearms'] = L('ForeArm', .3, .3, (0, -1, 0), 200)
        return {k: np.clip(self.smooth(v, 1), 0, 1) for k, v in M.items()}
