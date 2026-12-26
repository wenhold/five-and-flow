"""Shared pose pieces. Directions are in the world: the woman faces -Y, her left is +X, up is +Z."""
import math
from mathutils import Vector
from pose import Pose, V, euler, solve, point, mirror

SIDES = (('Left', 1), ('Right', -1))
ANKLE = .072  # ankle joint height with the foot flat


def ang(deg_from_down, toward):
    """A direction tilted deg from straight down toward a horizontal vector."""
    t = math.radians(deg_from_down); h = Vector(toward); h.z = 0; h.normalize()
    return Vector((0, 0, -1)) * math.cos(t) + h * math.sin(t)


def sph(az, el):
    """Direction from azimuth (0 = forward/-Y, 90 = her left/+X) and elevation (90 = up)."""
    a, e = math.radians(az), math.radians(el)
    return Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))


def sd(v, sg):
    """Mirror a left-side vector for the right side."""
    v = Vector(v); return v if sg > 0 else Vector((-v.x, v.y, v.z))


def body_dir(p, v):
    return p.pelvis @ Vector(v)


# ---------- arms ----------
def arms_down(p, out=.18, bend=.18, fwd=.02, sides=SIDES):
    for s, sg in sides:
        p.arm(s, (sg * out, fwd, -1), (sg * out * .6, -bend + fwd, -1))
        p.hand(s, (sg * .08, -.08, -1), (-sg, -.25, 0))
    return p


def arms_hips(p):
    for s, sg in SIDES:
        p.arm(s, p.rel((sg * .75, .55, -1)), p.rel((-sg * .55, -.55, -.45)))
        p.hand(s, p.rel((-sg * .6, -.5, -.6)), p.rel((-sg, .2, .1)), 'relax')
    return p


def hands_head(p):
    for s, sg in SIDES:
        p.arm(s, p.rel((sg, .2, .3)), p.rel((-sg * .55, .3, .75)))
        p.hand(s, p.rel((-sg * .5, .55, .5)), p.rel((-sg * .3, -.6, .3)), 'relax')
    return p


def arms_chest(p, sides=SIDES):
    """Hands together in front of the chest (prayer / goblet start)."""
    for s, sg in sides:
        p.arm(s, p.rel((sg * .45, -.15, -1)), p.rel((-sg * .55, -.8, .5)))
        p.hand(s, p.rel((-sg * .2, -.3, 1)), p.rel((-sg, 0, 0)), 'relax')
    return p


def arms_forward(p, up=0, width=.12):
    for s, sg in SIDES:
        d = (sg * width, -1, up)
        p.arm(s, d, d); p.hand(s, (sg * width, -1, up - .05), (0, 0, -1), 'flat')
    return p


def arms_up(p, width=.18, bend=.05):
    for s, sg in SIDES:
        p.arm(s, (sg * width, .05, 1), (sg * width * .7, .05 - bend, 1))
        p.hand(s, (sg * .1, 0, 1), (-sg, -.2, 0), 'flat')
    return p


def arms_side(p, up=0):
    for s, sg in SIDES:
        d = (sg, 0, up); p.arm(s, d, d); p.hand(s, d, (0, 0, -1), 'flat')
    return p


# ---------- legs ----------
def stand_legs(p, width=.06, toe=.15, sides=SIDES):
    for s, sg in sides:
        p.leg(s, (sg * width, 0, -1))
        p.foot(s, (sg * toe, -1, 0), (0, 0, -1))
    return p


def flat(p, s, sg, toe=.15):
    p.foot(s, (sg * toe, -1, 0), (0, 0, -1)); return p


def standing(**kw):
    def build(P):
        p = Pose(P)
        stand_legs(p); arms_down(p)
        return p
    return build


def feet_at(p, P, targets, knee_dirs, root, pitch=0, roll=0, yaw=0):
    """Put both ankles at targets with the pelvis at root."""
    p.body(pitch, roll, yaw, root)
    for (s, sg), t, k in zip(SIDES, targets, knee_dirs):
        p.step(s, t, k)
    return p


def leg_len(P, s='Left'):
    return P.len[s + 'UpLeg'] + P.len[s + 'Leg']


def hip_z(P, horiz=0.0, bend=.985):
    """Hip joint height that leaves the knee just soft, with the ankle horizontally `horiz` away."""
    L = leg_len(P) * bend
    return ANKLE + math.sqrt(max(L * L - horiz * horiz, .01)) + (P.rest['Hips'].translation.z - P.bones['LeftUpLeg'].head_local.z)


def fist_at_shoulder(p, s, sg, out=.9):
    p.arm(s, (sg * out, -.15, -.75), (sg * .05, -.25, 1))
    p.hand(s, (sg * .02, -.1, 1), (0, -1, 0), 'fist')


def arms_jog(p, front='Left'):
    for s, sg in SIDES:
        if s == front:
            p.arm(s, (sg * .15, -.45, -1), (sg * .05, -1, .55)); p.hand(s, (0, -.5, 1), (-sg, 0, 0), 'fist')
        else:
            p.arm(s, (sg * .15, .7, -1), (sg * .05, -.3, -1)); p.hand(s, (0, -.3, -1), (-sg, 0, 0), 'fist')
    return p


def hold_db_side(p, sides=SIDES, out=.12):
    """Dumbbells hanging by the sides, palms in."""
    for s, sg in sides:
        p.arm(s, (sg * out, .02, -1), (sg * out * .5, -.04, -1))
        p.hand(s, (0, -.03, -1), (-sg, 0, 0), 'grip')
    return p


def db_at_shoulders(p, sides=SIDES):
    for s, sg in sides:
        p.arm(s, (sg * .55, -.3, -.8), (sg * .02, -.3, 1))
        p.hand(s, (sg * .02, -.1, 1), (-sg, 0, 0), 'grip')
    return p


def press_up(p, sides=SIDES, width=.2):
    for s, sg in sides:
        p.arm(s, (sg * width, .05, 1), (sg * width * .4, .05, 1))
        p.hand(s, (0, 0, 1), (-sg, 0, 0), 'grip')
    return p


def squat_pose(P, hip=.5, width=.13, back=.18, lean=38, toe=.3, knee_out=.35, arms=arms_forward, look=-25, ankles_y=0):
    p = Pose(P).body(pitch=lean, root=(0, ankles_y + back, hip)).bend(flex=-6).look(flex=look)
    for s, sg in SIDES:
        p.step(s, (sg * width, ankles_y, ANKLE), (sg * knee_out, -1, .15)); flat(p, s, sg, toe)
    arms(p)
    return p


def hinge_pose(P, pitch=60, knees=.94, width=.1, arms=None, look=-30, flex=6, back=.16):
    """Hips back, long back, soft knees. arms(p) sets the arms; default hangs them under the shoulders."""
    z = hip_z(P, back, knees)
    p = Pose(P).body(pitch=pitch, root=(0, back, z)).bend(flex=flex).look(flex=look)
    for s, sg in SIDES:
        p.step(s, (sg * width, 0, ANKLE), (0, -1, .1)); flat(p, s, sg, .12)
    if arms: arms(p)
    else:
        for s, sg in SIDES:
            p.arm(s, (sg * .1, -.08, -1), (sg * .05, -.05, -1)); p.hand(s, (0, -.05, -1), (-sg * .2, 1, 0), 'grip')
    return p


def lunge(P, front='Left', depth=.07, stride=.45, back=.5, lean=4, arms=arms_hips, width=.1, ry=0, look=-4, flex=-2):
    fs = 1 if front == 'Left' else -1
    back_s = 'R' if front == 'Left' else 'L'
    def build(x):
        z, = x
        p = Pose(P).body(pitch=lean, root=(0, ry, z)).bend(flex=flex).look(flex=look)
        for s, sg in SIDES:
            if sg == fs:
                p.step(s, (sg * width, ry - stride, ANKLE), (0, -1, .1)); flat(p, s, sg, .08)
            else:
                p.step(s, (sg * width, ry + back, .13), (0, -.3, -1)); p.foot(s, (0, -.55, -1), (0, 1, -.35)); p.tuck(s, 55)
        arms(p)
        return p
    return solve(P, build, [.6], [('@knee.' + back_s, depth)])[0]


def on_ball(p, s, sg, lift=.75, tuck=55):
    """Heel up, weight on the ball of the foot."""
    p.foot(s, (sg * .08, -1 + lift * .3, -lift), (0, lift * .6, -1)); p.tuck(s, tuck); return p


# ---------- floor helpers ----------
def palms_down(p, s, sg, fingers=(0, -1, 0), spread=.12):
    f = Vector(fingers); f = Vector((f.x + sg * spread, f.y, f.z))
    p.hand(s, f, (0, 0, -1), 'flat')


def floor_solve(P, build, x0, contacts, scale=None, bounds=None):
    if bounds is None: bounds = [(x0[0] - 40, x0[0] + 40), (0, 1.5)] + [(None, None)] * (len(x0) - 2)
    return solve(P, build, x0, contacts, scale=scale, bounds=bounds)[0]


def all_fours(P, spine=0, look=-25, mods=None, contacts=None, knees_w=.1, hands_w=.15, x0=(88, .62), twist=0, side=0):
    def build(x):
        pitch, z = x[0], x[1]
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).bend(flex=spine, twist=twist, side=side).look(flex=look)
        for s, sg in SIDES:
            p.arm(s, (sg * .03, 0, -1), (sg * .02, -.03, -1)); palms_down(p, s, sg)
            p.leg(s, (sg * .02, .03, -1), (sg * .02, 1, -.03)); p.foot(s, (0, 1, -.15), (0, -.1, 1))
        if mods: mods(p, x)
        return p
    c = contacts or [('@palm.L', 0), ('@palm.R', 0), ('@knee.L', 0), ('@knee.R', 0)]
    return floor_solve(P, build, list(x0), c)


def plank_pose(P, knees=False, elbows=False, mods=None, contacts=None, feet_w=.08, x0=None, look=-25, spine=0, extra=0):
    def build(x):
        pitch, z = x[0], x[1]
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).bend(flex=spine).look(flex=look)
        line = euler(pitch) @ Vector((0, 0, -1))
        for s, sg in SIDES:
            if elbows:
                p.arm(s, (sg * .05, .02, -1), (sg * .02, -1, -.02)); p.hand(s, (-sg * .15, -1, -.05), (0, 0, -1), 'relax')
            else:
                p.arm(s, (sg * .1, 0, -1)); palms_down(p, s, sg)
            if knees:
                p.leg(s, line + Vector((sg * .06, 0, 0)), (sg * .03, 1, .5)); p.foot(s, (0, .6, .8), (0, -.3, 1))
            else:
                p.leg(s, line + Vector((sg * feet_w, 0, 0))); p.foot(s, (0, .15, -1), (0, 1, .25)); p.tuck(s, 70)
        if mods: mods(p, x)
        return p
    hand = '@elbow' if elbows else '@palm'
    foot = '@knee' if knees else '@toe'
    c = contacts or [(hand + '.L', 0), (hand + '.R', 0), (foot + '.L', 0), (foot + '.R', 0)]
    return floor_solve(P, build, list(x0 or ([62, .45] if knees else [75, .45])), c)


def lying_back(P, legs=None, arms=None, look=0, spine=0, z=.12, twist=0, side=0, roll=0, pitch=-90):
    p = Pose(P).body(pitch=pitch, roll=roll, root=(0, 0, z)).bend(flex=spine, twist=twist, side=side).look(flex=look)
    if legs: legs(p)
    else:
        for s, sg in SIDES:
            p.leg(s, (sg * .08, -1, -.04)); p.foot(s, (sg * .2, -.45, 1), (0, -1, -.3))
    if arms: arms(p)
    else:
        for s, sg in SIDES:
            p.arm(s, (sg * .25, -1, -.12), (sg * .25, -1, -.1)); p.hand(s, (sg * .25, -1, -.05), (0, 0, -1), 'relax')
    return p


def knees_up(p, width=.12, feet_y=-.42):
    """Lying on the back with knees bent and feet flat."""
    for s, sg in SIDES:
        p.step(s, (sg * width, feet_y, ANKLE), (0, -.4, 1)); flat(p, s, sg, .05)
    return p


def lying_front(P, look=-5, spine=0, z=.12, arms=None, legs=None, pitch=90):
    p = Pose(P).body(pitch=pitch, root=(0, 0, z)).bend(flex=spine).look(flex=look)
    if legs: legs(p)
    else:
        for s, sg in SIDES:
            p.leg(s, (sg * .06, 1, -.04)); p.foot(s, (0, .8, -.6), (0, -.2, 1))
    if arms: arms(p)
    return p


def seated(P, legs=None, arms=None, pitch=0, spine=0, look=-5, z=.15, twist=0, side=0, yaw=0):
    p = Pose(P).body(pitch=pitch, yaw=yaw, root=(0, 0, z)).bend(flex=spine, twist=twist, side=side).look(flex=look)
    if legs: legs(p)
    else:
        for s, sg in SIDES:
            p.leg(s, (sg * .1, -1, -.12)); p.foot(s, (sg * .15, -.3, 1), (0, -1, -.1))
    if arms: arms(p)
    return p


def hands_behind(p, back=.25, width=.22, bend=0):
    for s, sg in SIDES:
        p.arm(s, (sg * width, back + .2, -1), (sg * width * .6, back + .1 + bend, -1)); p.hand(s, (sg * .15, .9, -.05), (0, 0, -1), 'flat')
    return p
