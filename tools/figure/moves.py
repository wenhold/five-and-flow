"""Every move that needs new pictures: positions, muscles, camera and equipment."""
import math
from mathutils import Vector, Matrix
from pose import Pose, V, euler, solve, point
from lib import *
import props as PR

MOVES = {}


def move(name, primary, secondary=(), cam=(-35, 10), mat=False, props=None, **kw):
    def deco(*fns):
        MOVES[name] = dict(primary=list(primary), secondary=list(secondary), cam=cam, mat=mat, props=props, pos=list(fns), **kw)
    return deco


def at(fn, **kw):
    return lambda P: fn(P, **kw)


# ---------- equipment ----------
def dumbbells(sides=('Left', 'Right'), only=None, axis='across'):
    def f(S, i, pose):
        if only is not None and i not in only: return []
        return [PR.hold(PR.dumbbell(), S, s, axis=axis) for s in sides]
    return f


def body_pts(S):
    return S.points()[0]


def wall_behind(gap=0):
    def f(S, i, pose):
        y = body_pts(S)[:, 1].max() + gap
        return [PR.wall(y)]
    return f


def wall_front(gap=0, **kw):
    def f(S, i, pose):
        pts = body_pts(S)
        y = pts[:, 1].min() - gap - .06
        return [PR.wall(y, **kw)]
    return f


def mark(S, name):
    M = {n: S.ao.matrix_world @ b.matrix for n, b in S.ao.pose.bones.items()}
    return point(M, S.poser, name)


def standing_tall(arms=arms_down, look=-3, width=.06):
    def f(P):
        p = Pose(P).look(flex=look); stand_legs(p, width=width); arms(p); return p
    return f


# ======================================================================
# Standing and cardio
# ======================================================================
def calf_raise(P, up=False, arms=arms_hips):
    p = Pose(P).look(flex=-3); stand_legs(p, width=.08); arms(p)
    if up:
        for s, sg in SIDES: on_ball(p, s, sg, .6, 50)
    return p


move('bodyweight-calf-raise', ['calves'], [], cam=(-145, 6))(at(calf_raise), at(calf_raise, up=True))


def lat_raise(P, up=False):
    p = Pose(P).look(flex=-3); stand_legs(p, width=.08)
    if up:
        for s, sg in SIDES:
            p.arm(s, (sg, .05, -.02), (sg, -.08, .02)); p.hand(s, (sg, -.05, 0), (0, .2, -1), 'relax')
    else: arms_down(p, out=.15)
    return p


move('bodyweight-lateral-raise', ['delts'], ['traps'], cam=(-20, 6))(at(lat_raise), at(lat_raise, up=True))


def overhead(P, up=False):
    p = Pose(P).look(flex=-3); stand_legs(p, width=.09)
    for s, sg in SIDES:
        if up:
            p.arm(s, (sg * .18, .05, 1), (sg * .08, .05, 1)); p.hand(s, (0, 0, 1), (0, -1, 0), 'fist')
        else: fist_at_shoulder(p, s, sg)
    return p


move('bodyweight-overhead-press', ['delts', 'triceps'], ['traps', 'upperback'], cam=(-25, 6))(at(overhead), at(overhead, up=True))


def leg_out(P, up=False, deg=32):
    p = Pose(P).look(flex=-3); arms_hips(p)
    p.leg('Right', (-.05, 0, -1)); flat(p, 'Right', -1, .12)
    if up:
        p.bend(side=-4)
        p.leg('Left', ang(deg, (1, 0, 0))); p.foot('Left', (.25, -1, -.25), (.4, 0, -1))
    else:
        p.leg('Left', (.05, 0, -1)); flat(p, 'Left', 1, .12)
    return p


move('standing-hip-abduction', ['abductors'], ['glutes'], cam=(-10, 6))(at(leg_out), at(leg_out, up=True))


def side_swing(P, out=True):
    p = Pose(P).look(flex=-3)
    p.leg('Right', (-.05, 0, -1)); flat(p, 'Right', -1, .12)
    p.arm('Right', (-1, .05, -.25), (-1, -.1, -.1)); p.hand('Right', (-1, 0, 0), (0, 0, -1), 'relax')
    p.arm('Left', (1, .05, -.25), (1, -.1, -.1)); p.hand('Left', (1, 0, 0), (0, 0, -1), 'relax')
    if out:
        p.bend(side=-6); p.leg('Left', ang(38, (1, -.1, 0))); p.foot('Left', (.2, -1, -.2), (.3, 0, -1))
    else:
        p.leg('Left', ang(22, (-1, -.35, 0))); p.foot('Left', (-.2, -1, -.2), (-.2, 0, -1))
    return p


move('lateral-leg-swing', ['abductors', 'adductors'], ['hipflexors', 'glutes'], cam=(-8, 6))(at(side_swing, out=False), at(side_swing))


def front_swing(P, fwd=True):
    p = Pose(P).look(flex=-3)
    p.leg('Right', (-.05, 0, -1)); flat(p, 'Right', -1, .12)
    p.arm('Right', (-1, .05, -.2), (-1, -.15, -.05)); p.hand('Right', (-1, 0, 0), (0, 0, -1), 'relax')
    p.arm('Left', (.3, -.2, -1), (.25, -.5, -.6)); p.hand('Left', (.1, -.4, -1), (-1, 0, 0), 'relax')
    if fwd:
        p.body(pitch=-4); p.leg('Left', ang(58, (.08, -1, 0)), ang(52, (.08, -1, 0))); p.foot('Left', (.1, -1, .25), (0, -.25, -1))
    else:
        p.body(pitch=8); p.bend(flex=-6); p.leg('Left', ang(32, (.05, 1, 0)), ang(40, (.05, 1, 0))); p.foot('Left', (0, -.4, -1), (0, 1, -.3))
    return p


move('leg-swing-front-to-back', ['hipflexors', 'hamstrings'], ['glutes', 'quads'], cam=(-78, 6))(at(front_swing), at(front_swing, fwd=False))


def knee_up(P, side='Left', run=False):
    sg = 1 if side == 'Left' else -1; other = 'Right' if side == 'Left' else 'Left'
    p = Pose(P).look(flex=-4).body(pitch=-2)
    p.leg(side, (sg * .06, -1, .05), (sg * .02, .05, -1)); p.foot(side, (sg * .05, -1, -.5), (0, .4, -1))
    p.leg(other, (-sg * .05, .02, -1)); on_ball(p, other, -sg, .35, 25) if run else flat(p, other, -sg)
    arms_jog(p, front=other)
    return p


move('high-knees-switch', ['hipflexors', 'quads'], ['calves', 'abs'], cam=(-62, 6))(at(knee_up), at(knee_up, side='Right'))


def heel_flick(P):
    p = Pose(P).look(flex=-4).body(pitch=4)
    p.leg('Left', (.05, .18, -1), (.04, 1, .55)); p.foot('Left', (0, .6, 1), (0, 1, -.5))
    p.leg('Right', (-.05, -.05, -1)); on_ball(p, 'Right', -1, .4, 25)
    arms_jog(p, front='Left')
    return p


move('heel-flicks', ['hamstrings', 'calves'], ['glutes'], cam=(-72, 6))(heel_flick)


def jack(P, out=False):
    p = Pose(P).look(flex=-3)
    if out:
        for s, sg in SIDES:
            p.leg(s, (sg * .36, 0, -1)); p.foot(s, (sg * .3, -1, -.12), (sg * .2, 0, -1))
            p.arm(s, (sg * .4, .05, 1), (sg * .2, .05, 1)); p.hand(s, (sg * .2, 0, 1), (-sg, -.2, 0), 'flat')
    else:
        stand_legs(p, width=.04); arms_down(p, out=.12)
    return p


move('jumping-jacks', ['delts', 'calves'], ['abductors', 'glutes', 'quads'], cam=(-15, 6))(at(jack), at(jack, out=True))


def squat_arms_forward(p):
    return arms_forward(p, up=.05, width=.1)


def squat_reach(P, up=False):
    if not up: return squat_pose(P, arms=squat_arms_forward)
    p = Pose(P).look(flex=-12); stand_legs(p, width=.11)
    for s, sg in SIDES: on_ball(p, s, sg, .45, 30)
    arms_up(p, width=.2)
    return p


move('squat-reach', ['quads', 'glutes'], ['delts', 'calves'], cam=(-55, 6))(at(squat_reach), at(squat_reach, up=True))


def jump_squat(P, air=False):
    if not air:
        def arms_back(p):
            for s, sg in SIDES:
                p.arm(s, (sg * .2, .6, -1), (sg * .15, .3, -1)); p.hand(s, (0, .3, -1), (-sg, 0, 0), 'relax')
            return p
        return squat_pose(P, arms=arms_back, hip=.52)
    p = Pose(P).look(flex=-10)
    for s, sg in SIDES:
        p.leg(s, (sg * .07, .02, -1)); p.foot(s, (sg * .1, -.45, -1), (0, 1, -.4))
        p.arm(s, (sg * .3, -.15, 1), (sg * .25, -.1, 1)); p.hand(s, (sg * .1, 0, 1), (-sg, -.3, 0), 'flat')
    return p


move('jump-squat', ['quads', 'glutes', 'calves'], ['hamstrings'], cam=(-55, 6))(at(jump_squat), at(jump_squat, air=True))
MOVES['jump-squat']['lift_pos'] = {1: .16}


def pulse(P, high=False):
    return squat_pose(P, hip=.57 if high else .5, arms=squat_arms_forward)


move('squat-pulse', ['quads', 'glutes'], ['adductors'], cam=(-55, 6))(at(pulse), at(pulse, high=True))


def box_squat(P, down=False):
    if not down:
        p = Pose(P).look(flex=-3); stand_legs(p, width=.11); arms_forward(p, width=.1); return p
    return squat_pose(P, hip=.57, back=.28, lean=33, arms=squat_arms_forward, knee_out=.25)


def chair_behind(S, i, pose):
    pts = body_pts(S)
    # The seat sits just under her bottom in the low position, and in the same place when she stands.
    return [PR.chair((0, .4), 0)]


move('box-squat', ['quads', 'glutes'], ['hamstrings', 'adductors'], cam=(-62, 6), props=chair_behind)(at(box_squat), at(box_squat, down=True))


def wall_sit(P):
    p = Pose(P).body(root=(0, .14, .5)).look(flex=-2)
    for s, sg in SIDES:
        p.step(s, (sg * .12, -.32, ANKLE), (sg * .12, -1, .1)); flat(p, s, sg, .15)
        p.arm(s, (sg * .25, -.25, -1), (sg * .1, -1, -.15)); p.hand(s, (0, -1, -.3), (0, 0, -1), 'relax')
    return p


move('wall-sit', ['quads'], ['glutes', 'calves'], cam=(-62, 6), props=wall_behind())(wall_sit)


def pistol(P, down=False):
    if not down:
        p = Pose(P).look(flex=-5)
        p.leg('Right', (-.05, 0, -1)); flat(p, 'Right', -1, .1)
        p.leg('Left', ang(30, (.1, -1, 0))); p.foot('Left', (0, -1, .5), (0, -.5, -1))
        arms_forward(p, width=.1)
        return p
    p = Pose(P).body(pitch=40, root=(0, .14, .38)).bend(flex=12).look(flex=-25)
    p.step('Right', (-.08, -.05, ANKLE), (-.15, -1, .2)); flat(p, 'Right', -1, .1)
    p.leg('Left', (.08, -1, .12)); p.foot('Left', (0, -.4, 1), (0, -1, 0))
    arms_forward(p, width=.1, up=.1)
    return p


move('pistol-squat', ['quads', 'glutes'], ['hipflexors', 'abs'], cam=(-70, 6))(at(pistol), at(pistol, down=True))


def shrimp(P, down=False):
    if not down:
        p = Pose(P).look(flex=-4)
        p.leg('Left', (.05, 0, -1)); flat(p, 'Left', 1)
        p.leg('Right', (-.05, .25, -1), (-.03, 1, .6)); p.foot('Right', (0, .3, 1), (0, 1, -.2))
        p.arm('Right', (-.15, .5, -1), (-.08, .25, -1)); p.hand('Right', (0, .3, -1), (1, 0, 0), 'grip')
        p.arm('Left', (.15, -1, -.1), (.1, -1, 0)); p.hand('Left', (.1, -1, 0), (0, 0, -1), 'flat')
        return p
    def build(x):
        z, = x
        p = Pose(P).body(pitch=30, root=(0, .1, z)).bend(flex=8).look(flex=-25)
        p.step('Left', (.07, -.22, ANKLE), (.1, -1, .2)); flat(p, 'Left', 1)
        p.leg('Right', (-.05, .25, -1), (-.03, 1, .1)); p.foot('Right', (0, .2, 1), (0, 1, -.2))
        p.arm('Right', (-.15, .6, -1), (-.08, .35, -1)); p.hand('Right', (0, .3, -1), (1, 0, 0), 'grip')
        p.arm('Left', (.12, -1, .1), (.08, -1, .15)); p.hand('Left', (.1, -1, .1), (0, 0, -1), 'flat')
        return p
    return solve(P, build, [.6], [('@knee.R', .05)])[0]


move('shrimp-squat', ['quads', 'glutes'], ['hamstrings', 'abs'], cam=(-70, 6))(at(shrimp), at(shrimp, down=True))


CHAIR_Y = -.5


def sl_calf(P, up=False):
    p = Pose(P).look(flex=-5).body(pitch=4)
    p.leg('Left', (.03, 0, -1)); flat(p, 'Left', 1) if not up else on_ball(p, 'Left', 1, .6, 50)
    p.leg('Right', (-.05, .15, -1), (-.03, 1, -.1)); p.foot('Right', (0, .1, 1), (0, 1, 0))
    p.ground_hint = True
    for s, sg in SIDES:
        p.arm(s, (sg * .2, -.45, -1), (sg * .05, -1, -.35)); p.hand(s, (0, -1, -.6), (0, -.3, -1), 'grip')
    return p


def chair_front(S, i, pose):
    hand = (mark(S, '@palm.L') + mark(S, '@palm.R')) / 2
    return [PR.chair((0, hand.y - .17), 0, seat=hand.z - .43)]


move('single-leg-calf-raise', ['calves'], [], cam=(-70, 6), props=chair_front)(at(sl_calf), at(sl_calf, up=True))


def side_lunge(P, out=False):
    if not out:
        p = Pose(P).look(flex=-3); stand_legs(p, width=.08); arms_chest(p); return p
    p = Pose(P).body(pitch=35, yaw=8, root=(.3, .12, .55)).bend(flex=-4).look(flex=-25, twist=-5)
    p.step('Left', (.62, 0, ANKLE), (.5, -1, .1)); flat(p, 'Left', 1, .35)
    p.step('Right', (-.32, 0, ANKLE), (-.2, -1, .3)); flat(p, 'Right', -1, .3)
    arms_chest(p)
    return p


move('side-lunge', ['quads', 'glutes', 'adductors'], ['hamstrings'], cam=(-15, 8))(at(side_lunge), at(side_lunge, out=True))


def cossack(P, down=False):
    if not down:
        p = Pose(P).look(flex=-3)
        for s, sg in SIDES: p.leg(s, (sg * .42, 0, -1)); flat(p, s, sg, .4)
        arms_chest(p)
        return p
    p = Pose(P).body(pitch=30, yaw=10, root=(.35, .14, .36)).bend(flex=-2).look(flex=-20, twist=-6)
    p.step('Left', (.62, 0, ANKLE), (.6, -1, .15)); flat(p, 'Left', 1, .4)
    p.step('Right', (-.45, 0, .11), (-.15, -1, .5)); p.foot('Right', (-.3, -.35, 1), (0, 1, -.1))
    arms_forward(p, width=.1, up=.1)
    return p


move('cossack-squat', ['adductors', 'quads', 'glutes'], ['hamstrings'], cam=(-12, 8))(at(cossack), at(cossack, down=True))


# ---------- lunges and split squats ----------
move('lunge', ['quads', 'glutes'], ['hamstrings', 'adductors'], cam=(-72, 6))(standing_tall(arms_hips), at(lunge))


def rev_lunge(P, down=False):
    if not down: return standing_tall(arms_down)(P)
    return lunge(P, arms=lambda p: arms_down(p, out=.2), ry=.15)


move('bodyweight-reverse-lunge', ['quads', 'glutes'], ['hamstrings'], cam=(-72, 6))(at(rev_lunge), at(rev_lunge, down=True))


def split_top(P, arms=arms_hips):
    def build(x):
        z, = x
        p = Pose(P).body(root=(0, 0, z)).look(flex=-3)
        p.step('Left', (.1, -.4, ANKLE), (0, -1, .1)); flat(p, 'Left', 1, .08)
        p.step('Right', (-.1, .48, .12), (0, -1, .2)); p.foot('Right', (0, -.55, -1), (0, 1, -.35)); p.tuck('Right', 55)
        arms(p); return p
    return solve(P, build, [.85], [('@knee.R', .38)])[0]


move('split-squat', ['quads', 'glutes'], ['hamstrings', 'adductors'], cam=(-72, 6))(at(split_top), at(lunge, stride=.4, back=.48))
move('isometric-split-squat', ['quads', 'glutes'], ['hamstrings'], cam=(-72, 6))(at(lunge, stride=.4, back=.48, depth=.22))
move('dumbbell-split-squat', ['quads', 'glutes'], ['hamstrings', 'forearms'], cam=(-72, 6), props=dumbbells())(
    at(split_top, arms=hold_db_side), at(lunge, stride=.4, back=.48, arms=hold_db_side))


def plyo(P, air=False):
    if not air:
        def arms_opp(p):
            arms_jog(p, front='Right'); return p
        return lunge(P, arms=arms_opp, depth=.1)
    p = Pose(P).look(flex=-4).body(pitch=3)
    p.leg('Left', ang(22, (0, 1, 0)), ang(75, (0, 1, 0))); p.foot('Left', (0, -.2, -1), (0, 1, -.2))
    p.leg('Right', ang(50, (0, -1, 0)), ang(8, (0, 1, 0))); p.foot('Right', (0, -1, -.4), (0, .4, -1))
    arms_jog(p, front='Left')
    return p


move('plyo-lunge', ['quads', 'glutes'], ['calves', 'hamstrings'], cam=(-72, 6))(at(plyo), at(plyo, air=True))
MOVES['plyo-lunge']['lift_pos'] = {1: .2}


# ---------- step-ups ----------
STEP_H = .22


def step_place(S, i, pose):
    return [PR.step((0, -.27), size=(.6, .38, STEP_H))]


def step_up(P, top=False, knee=False, arms=arms_down):
    if not top:
        p = Pose(P).body(root=(0, .1, .93), pitch=4).look(flex=-10).bend(flex=4)
        p.step('Left', (.1, -.25, STEP_H + ANKLE), (0, -1, .2)); flat(p, 'Left', 1, .08)
        p.step('Right', (-.1, .12, ANKLE), (0, -1, .1)); flat(p, 'Right', -1, .1)
        arms(p); return p
    p = Pose(P).body(root=(0, -.23, STEP_H + .925)).look(flex=-5)
    p.step('Left', (.08, -.25, STEP_H + ANKLE), (0, -1, .1)); flat(p, 'Left', 1, .08)
    if knee:
        p.leg('Right', (-.06, -1, .05), (-.02, .05, -1)); p.foot('Right', (-.05, -1, -.4), (0, .4, -1))
    else:
        p.step('Right', (-.08, -.25, STEP_H + ANKLE), (0, -1, .1)); flat(p, 'Right', -1, .08)
    arms(p); return p


def standing_snap(S, pose):
    return pose


move('step-ups', ['quads', 'glutes'], ['hamstrings', 'calves'], cam=(-62, 8), props=step_place, floor_pos={1: STEP_H})(
    at(step_up), at(step_up, top=True))
move('step-up-to-balance', ['quads', 'glutes'], ['hipflexors', 'calves'], cam=(-62, 8), props=step_place, floor_pos={1: STEP_H})(
    at(step_up), at(step_up, top=True, knee=True, arms=lambda p: arms_jog(p, front='Left')))
move('db-step-up-to-balance', ['quads', 'glutes'], ['hipflexors', 'forearms'], cam=(-62, 8), props=lambda S, i, p: step_place(S, i, p) + dumbbells()(S, i, p), floor_pos={1: STEP_H})(
    at(step_up, arms=hold_db_side), at(step_up, top=True, knee=True, arms=hold_db_side))


# ======================================================================
# Hinges and single-leg balance
# ======================================================================
def good_morning(P, down=False):
    if not down:
        p = Pose(P).look(flex=-3); stand_legs(p, width=.1); hands_head(p); return p
    return hinge_pose(P, pitch=68, knees=.955, arms=hands_head, look=-28, flex=4)


move('bodyweight-good-morning', ['hamstrings', 'glutes'], ['lowerback'], cam=(-75, 6))(at(good_morning), at(good_morning, down=True))


def db_deadlift(P, down=False):
    if not down:
        p = Pose(P).look(flex=-3); stand_legs(p, width=.1)
        for s, sg in SIDES:
            p.arm(s, (sg * .1, -.18, -1), (sg * .02, -.2, -1)); p.hand(s, (0, -.15, -1), (0, 1, 0), 'grip')
        return p
    def arms_hang(p):
        for s, sg in SIDES:
            p.arm(s, (sg * .08, -.05, -1), (sg * .03, -.02, -1)); p.hand(s, (0, -.05, -1), (sg * .1, 1, 0), 'grip')
        return p
    return hinge_pose(P, pitch=62, knees=.93, arms=arms_hang, look=-30)


move('dumbbell-deadlift', ['hamstrings', 'glutes'], ['lowerback', 'forearms'], cam=(-70, 6), props=dumbbells())(at(db_deadlift), at(db_deadlift, down=True))


def kb_deadlift(P, down=False, sumo=False):
    w = .26 if sumo else .11; toe = .5 if sumo else .12
    def arms_kb(p):
        for s, sg in SIDES:
            p.arm(s, (sg * .03, -.05, -1), (-sg * .02, -.02, -1)); p.hand(s, (-sg * .1, 0, -1), (sg * .1, 1, 0), 'grip')
        return p
    if not down:
        p = Pose(P).look(flex=-3)
        for s, sg in SIDES: p.leg(s, (sg * (.25 if sumo else .06), 0, -1)); flat(p, s, sg, toe)
        arms_kb(p); return p
    if sumo:
        p = squat_pose(P, hip=.6, width=w, back=.12, lean=45, toe=.55, knee_out=.6, arms=arms_kb, look=-25)
        return p
    return hinge_pose(P, pitch=70, knees=.86, arms=arms_kb, look=-25, width=w)


def kb_between(S, i, pose):
    kb = PR.kettlebell()
    L, R = mark(S, '@palm.L'), mark(S, '@palm.R')
    c = (L + R) / 2
    kb.location = (c.x, c.y, c.z - .125)
    return [kb]


move('kettlebell-deadlift', ['hamstrings', 'glutes'], ['lowerback', 'forearms'], cam=(-35, 8), props=kb_between)(at(kb_deadlift), at(kb_deadlift, down=True))
move('kettlebell-sumo-deadlift', ['glutes', 'quads', 'adductors'], ['hamstrings', 'lowerback'], cam=(-30, 8), props=kb_between)(
    at(kb_deadlift, sumo=True), at(kb_deadlift, down=True, sumo=True))


def kickstand(P, down=False):
    if not down:
        p = Pose(P).body(root=(0, 0, .97)).look(flex=-3)
        p.step('Left', (.1, -.05, ANKLE), (0, -1, .1)); flat(p, 'Left', 1, .1)
        p.step('Right', (-.1, .22, .1), (0, -1, .1)); on_ball(p, 'Right', -1, .6, 40)
        for s, sg in SIDES:
            p.arm(s, (sg * .02, -.12, -1), (-sg * .1, -.15, -1)); p.hand(s, (-sg * .2, -.1, -1), (-sg * .5, 1, 0), 'grip')
        return p
    z = hip_z(P, .2, .92)
    p = Pose(P).body(pitch=62, root=(0, .17, z)).bend(flex=4).look(flex=-30)
    p.step('Left', (.1, -.05, ANKLE), (0, -1, .1)); flat(p, 'Left', 1, .1)
    p.step('Right', (-.1, .3, .1), (0, -1, .3)); on_ball(p, 'Right', -1, .6, 40)
    for s, sg in SIDES:
        p.arm(s, (sg * .02 + .03, -.05, -1), (.05, -.03, -1)); p.hand(s, (0, -.05, -1), (0, 1, 0), 'grip')
    return p


def one_db(side='Left', only=None):
    def f(S, i, pose):
        if only is not None and i not in only: return []
        return [PR.hold(PR.dumbbell(), S, side)]
    return f


def db_mid(S, i, pose):
    d = PR.dumbbell()
    L, R = mark(S, '@palm.L'), mark(S, '@palm.R')
    c = (L + R) / 2
    d.location = (c.x, c.y - .02, c.z - .06); d.rotation_euler = (0, 0, 0)
    return [d]


move('db-kickstand-deadlift', ['hamstrings', 'glutes'], ['lowerback'], cam=(-70, 6), props=db_mid)(at(kickstand), at(kickstand, down=True))


def sl_rdl(P, down=False, arms='db', tilt=None):
    if not down:
        p = Pose(P).look(flex=-3)
        p.leg('Left', (.04, 0, -1)); flat(p, 'Left', 1, .1)
        p.leg('Right', (-.06, .08, -1), (-.04, .3, -1)); p.foot('Right', (0, -.4, -1), (0, 1, -.4))
        hold_db_side(p) if arms == 'db' else arms_hips(p)
        return p
    t = tilt or 78
    p = Pose(P).body(pitch=t, root=(0, .05, .93)).look(flex=-30)
    p.leg('Left', (.04, -.08, -1), (.04, .02, -1)); flat(p, 'Left', 1, .1)
    back = euler(t) @ Vector((0, 0, -1))
    p.leg('Right', back + Vector((-.06, 0, 0))); p.foot('Right', (0, .25, -1), (0, 1, .2))
    if arms == 'db':
        for s, sg in SIDES:
            p.arm(s, (sg * .1, -.05, -1), (sg * .04, -.03, -1)); p.hand(s, (0, 0, -1), (-sg, 0, 0), 'grip')
    elif arms == 'reach':
        for s, sg in SIDES:
            d = euler(t) @ Vector((sg * .12, 0, 1)); p.arm(s, d, d); p.hand(s, d, (-sg, 0, 0), 'flat')
    else:
        arms_hips(p)
    return p


move('single-leg-romanian-deadlift', ['hamstrings', 'glutes'], ['lowerback', 'abductors'], cam=(-72, 6), props=dumbbells())(
    at(sl_rdl), at(sl_rdl, down=True))
move('single-leg-rdl-hold', ['hamstrings', 'glutes'], ['abductors', 'lowerback'], cam=(-72, 6))(at(sl_rdl, down=True, arms='hips', tilt=62))
move('warrior-three', ['glutes', 'hamstrings'], ['lowerback', 'delts'], cam=(-72, 6))(at(sl_rdl, down=True, arms='reach', tilt=86))


# ======================================================================
# All fours, planks and down dogs (head towards -Y)
# ======================================================================
FLOOR = dict(mat=True)
CQ = (-62, 16)


move('cat-cow-flow', ['lowerback', 'abs'], ['upperback'], cam=CQ, **FLOOR)(
    at(all_fours, spine=-24, look=-45), at(all_fours, spine=32, look=35))


def hydrant(P, up=False):
    if not up: return all_fours(P)
    def mods(p, x):
        p.leg('Left', (1, .12, -.08), (.12, 1, -.05)); p.foot('Left', (0, 1, .1), (0, 0, 1))
        p.bend(side=-4)
    return all_fours(P, mods=mods, contacts=[('@palm.L', 0), ('@palm.R', 0), ('@knee.R', 0)])


move('fire-hydrant', ['abductors', 'glutes'], ['abs'], cam=(140, 22), **FLOOR)(at(hydrant), at(hydrant, up=True))


def needle(P, down=True, flow=False):
    if not down:
        return all_fours(P)
    def build(x):
        pitch, z, tw = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).bend(twist=tw, flex=10, side=-6).look(flex=5, twist=tw * .4)
        for s, sg in SIDES:
            p.leg(s, (sg * .02, .05, -1), (sg * .02, 1, -.03)); p.foot(s, (0, 1, -.15), (0, -.1, 1))
        p.reach('Left', (.2, -.48, .03), (1, .4, .4)); palms_down(p, 'Left', 1)
        p.arm('Right', (1, -.1, -.12), (1, -.1, -.05)); p.hand('Right', (1, -.1, 0), (0, -.3, 1), 'relax')
        return p
    return solve(P, build, [100, .5, 45], [('@knee.L', 0), ('@knee.R', 0), ('@shoulder.R', .02)],
                 bounds=[(60, 140), (.3, .8), (0, 95)])[0]


move('thread-the-needle', ['upperback'], ['delts', 'lats'], cam=(60, 20), **FLOOR)(at(needle))
move('thread-the-needle-flow', ['upperback'], ['delts', 'lats'], cam=(60, 20), **FLOOR)(at(needle, down=False), at(needle))


def child(P):
    def build(x):
        pitch, z, th, a = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).bend(flex=25).look(flex=10)
        for s, sg in SIDES:
            p.leg(s, ang(th, (sg * .2, -1, 0)), (sg * .02, 1, -.02)); p.foot(s, (0, 1, -.1), (0, 0, 1))
            d = ang(a, (sg * .12, -1, 0)); p.arm(s, d, d); palms_down(p, s, sg, spread=.05)
        return p
    return solve(P, build, [120, .3, 70, 80], [('@knee.L', 0), ('@knee.R', 0), ('@forehead', .02), ('@sit.L', .17), ('@palm.L', 0), ('@palm.R', 0)],
                 bounds=[(30, 150), (.1, .6), (45, 100), (30, 110)])[0]


move('childs-pose', ['lowerback', 'lats'], ['glutes'], cam=(-72, 16), **FLOOR)(child)


def puppy(P):
    def build(x):
        pitch, z, a = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).bend(flex=-10).look(flex=-20)
        for s, sg in SIDES:
            p.leg(s, (sg * .03, -.04, -1), (sg * .02, 1, -.02)); p.foot(s, (0, 1, -.1), (0, 0, 1))
            d = ang(a, (sg * .15, -1, 0)); p.arm(s, d, d); palms_down(p, s, sg, spread=.05)
        return p
    return solve(P, build, [135, .55, 85], [('@knee.L', 0), ('@knee.R', 0), ('@palm.L', 0), ('@palm.R', 0), ('@forehead', .03)],
                 bounds=[(110, 165), (.35, .7), (60, 110)])[0]


move('puppy-pose', ['lats', 'upperback'], ['delts', 'chest'], cam=(-72, 16), **FLOOR)(puppy)


def bear(P):
    def mods(p, x):
        for s, sg in SIDES:
            p.leg(s, (sg * .02, .02, -1), (sg * .02, 1, -.3)); p.foot(s, (0, .1, -1), (0, 1, .1)); p.tuck(s, 70)
    return all_fours(P, mods=mods, contacts=[('@palm.L', 0), ('@palm.R', 0), ('@toe.L', 0), ('@toe.R', 0), ('@knee.L', .06)])


move('bear-plank-hold', ['abs', 'quads'], ['delts', 'obliques'], cam=CQ, **FLOOR)(bear)


def down_dog(P, mods=None, contacts=None, x0=(135, .9, 32), feet_w=.1, hands_w=.12, bounds=None):
    def build(x):
        pitch, z, th = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=-8)
        arm = euler(pitch) @ Vector((0, 0, 1))
        for s, sg in SIDES:
            d = arm + Vector((sg * .1, 0, 0)); p.arm(s, d, d); palms_down(p, s, sg)
            p.leg(s, ang(th, (sg * .08, 1, 0))); p.foot(s, (sg * .05, -1, -.05), (0, .1, -1))
        if mods: mods(p, x)
        return p
    c = contacts or [('@palm.L', 0), ('@palm.R', 0), ('@heel.L', .02), ('@heel.R', .02), ('@ball.L', 0)]
    return solve(P, build, list(x0), c, bounds=bounds or [(105, 160), (.5, 1.2), (10, 50)])[0]


move('downward-dog', ['hamstrings', 'calves'], ['delts', 'lats'], cam=(-80, 12), **FLOOR)(down_dog)


def dog_knee(P, tuck=False):
    if not tuck: return down_dog(P)
    def mods(p, x):
        p.leg('Left', (.03, -1, -.1), (.02, 0, -1)); p.foot('Left', (0, .2, -1), (0, 1, .2))
        p.bend(flex=15)
    return down_dog(P, mods=mods, contacts=[('@palm.L', 0), ('@palm.R', 0), ('@heel.R', .06), ('@ball.R', 0)], x0=(120, .8, 28))


move('downward-dog-knee-tuck', ['abs', 'hipflexors'], ['delts', 'quads'], cam=(-80, 12), **FLOOR)(at(dog_knee), at(dog_knee, tuck=True))


def dog_pedal(P, swap=False):
    bent, straight = ('Right', 'Left') if swap else ('Left', 'Right')
    def mods(p, x):
        th = x[2]; sg = 1 if bent == 'Left' else -1
        p.leg(bent, ang(th - 12, (sg * .08, 1, 0)), ang(th + 40, (sg * .05, 1, 0)))
        on_ball(p, bent, sg, .9, 60)
    b = bent[0]; st = straight[0]
    return down_dog(P, mods=mods, contacts=[('@palm.L', 0), ('@palm.R', 0), ('@heel.' + st, .01), ('@ball.' + b, 0)],
                    x0=(135, .9, 30), bounds=[(125, 150), (.5, 1.2), (22, 45)])


move('downward-dog-pedal', ['calves', 'hamstrings'], ['delts'], cam=(-80, 12), **FLOOR)(at(dog_pedal), at(dog_pedal, swap=True))


def high_plank(P, mods=None, contacts=None, look=-25):
    return plank_pose(P, mods=mods, contacts=contacts, look=look)


def knee_drive(P):
    def mods(p, x):
        p.leg('Left', (.04, -1, -.45), (.02, 1, -.2)); p.foot('Left', (0, .1, -1), (0, 1, 0)); p.tuck('Left', 30); p.bend(flex=14)
    return plank_pose(P, mods=mods, contacts=[('@palm.L', 0), ('@palm.R', 0), ('@toe.R', 0)], look=-15)


move('downward-dog-to-knee-drive', ['abs', 'hipflexors'], ['delts', 'quads'], cam=(-80, 12), **FLOOR)(down_dog, knee_drive)
move('downward-dog-to-plank', ['delts', 'abs'], ['chest', 'triceps', 'hamstrings'], cam=(-80, 12), **FLOOR)(down_dog, at(plank_pose))


def up_dog(P):
    def build(x):
        pitch, z = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).bend(flex=-38).look(flex=-25)
        for s, sg in SIDES:
            p.arm(s, (sg * .1, .08, -1)); palms_down(p, s, sg)
            p.leg(s, euler(pitch) @ Vector((sg * .07, 0, -1))); p.foot(s, (0, 1, -.15), (0, 0, 1))
        return p
    return solve(P, build, [72, .45], [('@palm.L', 0), ('@palm.R', 0), ('@instep.L', 0), ('@instep.R', 0)])[0]


move('downward-dog-to-upward-dog', ['lowerback', 'abs'], ['chest', 'triceps', 'hipflexors'], cam=(-80, 12), **FLOOR)(down_dog, up_dog)


def pike(P, down=False):
    if not down: return down_dog(P, x0=(128, .85, 35))
    def build(x):
        pitch, z, th = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=-30)
        for s, sg in SIDES:
            p.reach(s, (sg * .2, -.55, .025), (sg * .7, .5, .25)); palms_down(p, s, sg)
            p.leg(s, ang(th, (sg * .08, 1, 0))); on_ball(p, s, sg, .5, 40)
        return p
    return solve(P, build, [115, .85, 30], [('@palm.L', 0), ('@ball.L', 0), ('@ball.R', 0), ('@forehead', .12)],
                 bounds=[(100, 150), (.5, 1.2), (10, 50)])[0]


move('pike-push-ups', ['delts', 'triceps'], ['upperback', 'chest'], cam=(-80, 12), **FLOOR)(at(pike), at(pike, down=True))


def knee_push(P, down=False):
    if not down: return plank_pose(P, knees=True)
    def build(x):
        pitch, z = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=-20)
        line = euler(pitch) @ Vector((0, 0, -1))
        for s, sg in SIDES:
            p.reach(s, (sg * .26, -.42, .025), (sg * .6, .8, .5)); palms_down(p, s, sg)
            p.leg(s, line + Vector((sg * .06, 0, 0)), (sg * .03, 1, .5)); p.foot(s, (0, .6, .8), (0, -.3, 1))
        return p
    return solve(P, build, [72, .25], [('@palm.L', 0), ('@knee.L', 0), ('@knee.R', 0), ('@palm.R', 0)])[0]


move('knee-push-ups', ['chest', 'triceps'], ['frontdelts', 'abs'], cam=(-62, 14), **FLOOR)(at(knee_push), at(knee_push, down=True))


def stand_fold(P, hands_floor=False, knees=.9, depth=115, arms_hang=True):
    z = hip_z(P, .12, knees)
    p = Pose(P).body(pitch=95, root=(0, .1, z)).bend(flex=depth - 95).look(flex=10)
    for s, sg in SIDES:
        p.step(s, (sg * .1, 0, ANKLE), (0, -1, .1)); flat(p, s, sg, .1)
        if hands_floor:
            p.reach(s, (sg * .17, -.32, .025), (0, .3, -1)); palms_down(p, s, sg)
        else:
            p.arm(s, (sg * .06, .05, -1)); p.hand(s, (0, .1, -1), (-sg, .5, 0), 'relax')
    return p


def fold_hands_floor(P):
    def build(x):
        z, = x
        p = Pose(P).body(pitch=100, root=(0, .1, z)).bend(flex=28).look(flex=5)
        for s, sg in SIDES:
            p.step(s, (sg * .1, 0, ANKLE), (0, -1, .1)); flat(p, s, sg, .1)
            p.reach(s, (sg * .17, -.35, .03), (0, .3, -1)); palms_down(p, s, sg)
        return p
    return solve(P, build, [.8], [('@palm.L', 0)])[0]


def push_down(P):
    def build(x):
        pitch, z = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=-20)
        line = euler(pitch) @ Vector((0, 0, -1))
        for s, sg in SIDES:
            p.reach(s, (sg * .26, -.47, .025), (sg * .6, .8, .5)); palms_down(p, s, sg)
            p.leg(s, line + Vector((sg * .08, 0, 0))); p.foot(s, (0, .15, -1), (0, 1, .25)); p.tuck(s, 70)
        return p
    return solve(P, build, [82, .25], [('@palm.L', 0), ('@toe.L', 0), ('@toe.R', 0), ('@palm.R', 0)])[0]


move('walkout-push-up', ['chest', 'triceps', 'abs'], ['hamstrings', 'frontdelts'], cam=(-80, 12), **FLOOR)(fold_hands_floor, at(plank_pose), push_down)
move('inchworm-plank', ['abs', 'delts'], ['hamstrings', 'chest'], cam=(-80, 12), **FLOOR)(fold_hands_floor, at(plank_pose))


def leg_pull_front(P, up=False):
    if not up: return plank_pose(P)
    def mods(p, x):
        line = euler(x[0]) @ Vector((0, 0, -1))
        d = (line + Vector((0, 0, .38))).normalized(); p.leg('Left', d + Vector((.06, 0, 0))); p.foot('Left', (0, 1, .1), (0, .1, 1))
    return plank_pose(P, mods=mods, contacts=[('@palm.L', 0), ('@palm.R', 0), ('@toe.R', 0)], x0=[75, .45])


move('pilates-leg-pull-front', ['glutes', 'abs'], ['delts', 'hamstrings'], cam=(-80, 12), **FLOOR)(at(leg_pull_front), at(leg_pull_front, up=True))


def one_arm_plank(P):
    def mods(p, x):
        p.arm('Right', p.rel((-.7, .3, .3)), p.rel((.9, .1, -.2))); p.hand('Right', p.rel((1, .1, 0)), p.rel((0, -1, 0)), 'relax')
        for s, sg in SIDES:
            line = euler(x[0]) @ Vector((0, 0, -1)); p.leg(s, line + Vector((sg * .2, 0, 0)))
    return plank_pose(P, mods=mods, contacts=[('@palm.L', 0), ('@toe.L', 0), ('@toe.R', 0)])


move('single-arm-plank', ['abs', 'obliques'], ['delts', 'glutes'], cam=(-55, 16), **FLOOR)(one_arm_plank)


def raised_plank(P):
    def build(x):
        pitch, z = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=-15)
        line = euler(pitch) @ Vector((0, 0, -1))
        for s, sg in SIDES:
            p.arm(s, (sg * .06, .02, -1), (sg * .02, -1, 0)); p.hand(s, (-sg * .15, -1, 0), (0, 0, -1), 'relax')
            p.leg(s, line + Vector((sg * .07, 0, 0))); p.foot(s, (0, .15, -1), (0, 1, .25)); p.tuck(s, 70)
        return p
    return solve(P, build, [62, .7], [('@elbow.L', .47), ('@elbow.R', .47), ('@toe.L', 0), ('@toe.R', 0)],
                 bounds=[(40, 85), (.3, 1.2)])[0]


def low_step(S, i, pose):
    e = (mark(S, '@elbow.L') + mark(S, '@elbow.R')) / 2
    return [PR.step((0, e.y - .12), size=(.5, .42, .42))]


move('incline-plank-hold', ['abs'], ['delts', 'glutes', 'quads'], cam=(-100, 9), props=low_step, **FLOOR)(raised_plank)


# ======================================================================
# Lying on the back
# ======================================================================
CS = (-62, 24)   # camera for lying moves
LIE = dict(mat=True, mat_axis='y')


def J(p, spec):
    return point(p.matrices(), p.P, spec)


def palms_up(p, s, sg, fingers):
    p.hand(s, fingers, (0, 0, 1), 'relax')


def arms_by_sides(p, out=.25, up=False):
    for s, sg in SIDES:
        d = (sg * out, -1, -.1); p.arm(s, d, d)
        p.hand(s, (sg * out, -1, -.05), (0, 0, 1) if up else (0, 0, -1), 'relax')
    return p


def arms_wide(p, up=True):
    for s, sg in SIDES:
        d = (sg, -.05, -.06); p.arm(s, d, d); p.hand(s, (sg, -.05, -.03), (0, 0, 1) if up else (0, 0, -1), 'relax')
    return p


def savasana(P):
    p = lying_back(P, arms=lambda p: arms_by_sides(p, out=.4, up=True), look=4)
    for s, sg in SIDES: p.leg(s, (sg * .14, -1, -.04)); p.foot(s, (sg * .5, -.4, 1), (sg * .3, -1, -.3))
    return p


move('savasana', [], [], cam=CS, **LIE)(savasana)


def happy_baby(P):
    p = lying_back(P, look=6)
    for s, sg in SIDES:
        p.leg(s, (sg * .5, .85, .05), (sg * .1, .1, 1)); p.foot(s, (sg * .1, 1, .05), (0, .05, 1))
    for s, sg in SIDES:
        t = J(p, s + 'Foot') + Vector((sg * .07, -.02, .0))
        p.reach(s, t, (sg, -.3, .2)); p.hand(s, (0, -.3, 1), (-sg, 0, 0), 'grip')
    return p


move('happy-baby', ['adductors', 'glutes'], ['lowerback', 'hamstrings'], cam=(-68, 18), **LIE)(happy_baby)


def knee_chest(P):
    p = lying_back(P, look=8)
    p.leg('Left', (.06, .62, .78), (.03, -1, .12)); p.foot('Left', (0, -.3, -1), (0, 1, -.3))
    p.leg('Right', (-.08, -1, -.04)); p.foot('Right', (-.2, -.45, 1), (0, -1, -.3))
    k = J(p, '@shin.L')
    for s, sg in SIDES:
        p.reach(s, k + Vector((sg * .06, .02, .03)), (sg, .3, .2)); p.hand(s, (-sg, 0, -.4), (-sg * .3, -.3, -1), 'relax')
    return p


move('knee-to-chest-stretch', ['glutes', 'lowerback'], ['hamstrings'], cam=CS, **LIE)(knee_chest)


def recl_butterfly(P):
    p = lying_back(P, arms=lambda p: arms_by_sides(p, out=.45, up=True), look=4)
    for s, sg in SIDES:
        p.step(s, (sg * .07, -.52, .1), (sg, -.15, .3)); p.foot(s, (sg * .15, -1, .1), (-sg, 0, -.2))
    return p


move('reclined-butterfly', ['adductors'], ['hipflexors'], cam=(-30, 30), **LIE)(recl_butterfly)


def sup_twist(P):
    def build(x):
        roll, z = x
        p = Pose(P).body(pitch=-90, roll=roll, root=(0, 0, z)).bend(twist=-roll * .85).look(twist=20)
        arms_wide(p, up=False)
        p.leg('Left', (-.72, -.62, -.25), (-.15, -.97, -.12)); p.foot('Left', (-.2, -.6, -.75), (-.6, .4, -.3))
        p.leg('Right', (-.06, -1, -.06)); p.foot('Right', (-.6, -.3, .7), (0, -1, -.2))
        return p
    return solve(P, build, [-38, .14], [('@upperback', 0), ('@knee.L', .03)], bounds=[(-70, -15), (0, .5)])[0]


move('supine-spinal-twist', ['lowerback', 'obliques'], ['glutes', 'chest'], cam=(-55, 38), **LIE)(sup_twist)


def legs_wall(P):
    p = lying_back(P, arms=lambda p: arms_by_sides(p, out=.5, up=True), look=4)
    for s, sg in SIDES: p.leg(s, (sg * .05, -.06, 1)); p.foot(s, (sg * .15, -.45, .3), (0, 0, 1))
    return p


move('legs-up-the-wall', ['hamstrings'], ['lowerback'], cam=(-125, 18), props=wall_front(x0=-.8, x1=.8, h=1.5), **LIE)(legs_wall)


def wall_ham(P):
    p = lying_back(P, arms=lambda p: arms_by_sides(p, out=.35, up=True), look=4)
    p.leg('Left', (.03, -.2, 1)); p.foot('Left', (.1, -.6, .25), (0, .05, 1))
    p.leg('Right', (-.06, -1, -.05)); p.foot('Right', (-.25, -.4, 1), (0, -1, -.3))
    return p


def door_side(S, i, pose):
    pts = body_pts(S)
    leg = pts[(pts[:, 2] > .5)]
    y = leg[:, 1].min() - .065
    x = leg[:, 0].min() - .02
    return [PR.wall(y, x0=x, x1=x + 1.1, h=1.9), PR.box('wall', (.08, .14, 1.9), (x + .04, y + .03, .95), PR.mat('frame', 'f4f1ec', .7), .004)]


move('wall-hamstring-stretch', ['hamstrings'], ['calves'], cam=(-55, 20), props=door_side, **LIE)(wall_ham)


def tuck_ball(p, sh=12):
    for s, sg in SIDES:
        p.leg(s, (sg * .08, .55, .83), (sg * .03, -1, .25)); p.foot(s, (0, -.4, -1), (0, 1, -.4))
    return p


def cocoon(P, out=False):
    if not out:
        p = lying_back(P, spine=22, look=18); tuck_ball(p)
        k = J(p, '@shin.L')
        for s, sg in SIDES:
            p.reach(s, k + Vector((sg * .14, .05, .0)), (sg, .2, .3)); p.hand(s, (-sg, -.3, 0), (-sg, 0, -.2), 'relax')
        return p
    p = lying_back(P, spine=20, look=16)
    for s, sg in SIDES:
        p.leg(s, (sg * .05, -1, .45)); p.foot(s, (0, -1, .4), (0, .4, 1))
        p.arm(s, p.rel((sg * .2, .3, 1)), p.rel((sg * .12, .2, 1))); p.hand(s, p.rel((0, .1, 1)), p.rel((-sg, 0, 0)), 'flat')
    return p


move('cocoons', ['abs'], ['hipflexors', 'obliques'], cam=CS, **LIE)(at(cocoon), at(cocoon, out=True))


def flutter(P, swap=False):
    p = lying_back(P, spine=10, look=14)
    hi, lo = (('Left', 1), ('Right', -1)) if not swap else (('Right', -1), ('Left', 1))
    for (s, sg), deg in ((hi, 32), (lo, 14)):
        d = Vector((sg * .07, -math.cos(math.radians(deg)), math.sin(math.radians(deg))))
        p.leg(s, d); p.foot(s, (0, -1, d.z + .1), (0, .25, 1))
    arms_by_sides(p, out=.18)
    return p


move('flutter-kicks', ['abs', 'hipflexors'], ['quads'], cam=CS, **LIE)(at(flutter), at(flutter, swap=True))


def hollow(P, arms_over=True, legs_deg=24, spine=24):
    p = lying_back(P, spine=spine, look=12)
    for s, sg in SIDES:
        d = Vector((sg * .04, -math.cos(math.radians(legs_deg)), math.sin(math.radians(legs_deg))))
        p.leg(s, d); p.foot(s, (0, -1, d.z), (0, d.z, 1))
    if arms_over:
        for s, sg in SIDES:
            p.arm(s, p.rel((sg * .15, .1, 1)), p.rel((sg * .1, .05, 1))); p.hand(s, p.rel((0, 0, 1)), p.rel((-sg * .3, .9, 0)), 'flat')
    else:
        for s, sg in SIDES:
            d = p.rel((sg * .15, -.15, -1)); p.arm(s, d, d); p.hand(s, d, p.rel((-sg, 0, 0)), 'flat')
    return p


move('hollow-body-hold', ['abs'], ['hipflexors', 'quads'], cam=CS, **LIE)(hollow)
move('six-inch-hold', ['abs', 'hipflexors'], ['quads'], cam=CS, **LIE)(at(hollow, arms_over=False, legs_deg=11, spine=14))


def crunch_base(P, spine=0, twist=0, side=0, look=0):
    p = lying_back(P, spine=spine, twist=twist, side=side, look=look)
    knees_up(p, width=.12, feet_y=-.44)
    return p


def cross_crunch(P, up=False):
    if not up:
        p = crunch_base(P, spine=6, look=8); hands_head(p); return p
    p = crunch_base(P, spine=32, twist=34, look=12); hands_head(p)
    p.leg('Left', (-.05, .5, .87), (.0, -1, .05)); p.foot('Left', (0, -.45, -1), (0, 1, -.4))
    return p


move('cross-body-crunch', ['abs', 'obliques'], ['hipflexors'], cam=(-50, 22), **LIE)(at(cross_crunch), at(cross_crunch, up=True))


def heel_touch(P, side='Left'):
    sg = 1 if side == 'Left' else -1
    p = crunch_base(P, spine=24, side=sg * 14, look=10)
    for s, g in SIDES: p.step(s, (g * .2, -.4, ANKLE), (0, -.4, 1)); flat(p, s, g, .05)
    for s, g in SIDES:
        reach = .25 if s == side else -.02
        d = p.rel((g * .3 + sg * reach, -.15, -1)); p.arm(s, d, d); p.hand(s, d, (0, 0, -1), 'flat')
    return p


move('heel-touches', ['obliques', 'abs'], [], cam=(-35, 48), **LIE)(at(heel_touch), at(heel_touch, side='Right'))


def wipers(P, down=False):
    if not down:
        p = lying_back(P, look=4); arms_wide(p, up=False)
        for s, sg in SIDES: p.leg(s, (sg * .04, -.05, 1)); p.foot(s, (0, -1, .1), (0, -.1, 1))
        return p
    p = Pose(P).body(pitch=-90, roll=-30, root=(0, 0, .14)).bend(twist=28).look(twist=10)
    arms_wide(p, up=False)
    for s, sg in SIDES:
        d = Vector((-.66 + sg * .03, -.05, .75)); p.leg(s, d); p.foot(s, (-.1, -1, .05), (-.75, -.1, .66))
    return p


move('supine-windshield-wipers', ['obliques', 'abs'], ['lowerback'], cam=(-40, 32), **LIE)(at(wipers), at(wipers, down=True))


# ======================================================================
# Face down
# ======================================================================
def prone_base(P, spine=0, look=0):
    p = Pose(P).body(pitch=90, root=(0, 0, .12)).bend(flex=spine).look(flex=look)
    for s, sg in SIDES:
        p.leg(s, (sg * .07, 1, -.03)); p.foot(s, (sg * .05, .8, -.6), (0, -.25, 1))
    return p


def prone(P, spine, look, arms, x0=.12):
    """Lying face down: solve the height so the knees and hips rest on the floor, then place the arms."""
    def build(x):
        p = prone_base(P, spine, look); p.root = Vector((0, 0, x[0])); arms(p); return p
    return solve(P, build, [x0], [('@knee.L', .01)])[0]


def cobra(P):
    def arms(p):
        for s, sg in SIDES:
            sh = J(p, s + 'Arm')
            p.reach(s, (sh.x + sg * .1, sh.y + .1, .045), (sg * .35, 1, .3)); palms_down(p, s, sg)
    return prone(P, -38, -18, arms)


move('cobra-stretch', ['abs', 'hipflexors'], ['lowerback'], cam=(-70, 14), **FLOOR)(cobra)


def sphinx(P):
    def build(x):
        flex, z = x
        p = prone_base(P, flex, -12); p.root = Vector((0, 0, z))
        for s, sg in SIDES:
            p.arm(s, (sg * .08, -.3, -1), (sg * .05, -1, -.02)); p.hand(s, (-sg * .1, -1, -.03), (0, 0, -1), 'flat')
        return p
    return solve(P, build, [-22, .12], [('@knee.L', .01), ('@elbow.L', .015)], bounds=[(-45, 0), (0, .4)])[0]


move('sphinx-pose', ['lowerback'], ['abs', 'upperback'], cam=(-70, 14), **FLOOR)(sphinx)


def locust(P):
    p = prone_base(P, -20, -6)
    for s, sg in SIDES:
        p.leg(s, (sg * .06, 1, .2)); p.foot(s, (sg * .05, .9, .3), (0, -.3, 1))
        d = (sg * .2, 1, .3); p.arm(s, d, d); p.hand(s, (sg * .1, 1, .3), (-sg, .2, 0), 'flat')
    return p


move('locust-pose', ['lowerback', 'glutes'], ['upperback', 'hamstrings'], cam=(-70, 14), **FLOOR)(locust)


# ======================================================================
# Face up, hands behind
# ======================================================================
def rev_arms(p, s, sg, bent=False):
    if bent: p.arm(s, (sg * .12, .75, -.65), (sg * .04, -.08, -1))
    else: p.arm(s, (sg * .1, .12, -1))
    palms_down(p, s, sg, spread=.0)


def rev_plank(P, lift=None, bent=False, x0=(-70, .5)):
    def build(x):
        pitch, z = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=12)
        line = euler(pitch) @ Vector((0, 0, -1))
        for s, sg in SIDES:
            rev_arms(p, s, sg, bent)
            d = line + Vector((sg * .07, 0, 0))
            if s == lift:
                d = (line + Vector((0, 0, .9))).normalized() + Vector((sg * .05, 0, 0))
            p.leg(s, d); p.foot(s, d + Vector((0, 0, -.3)), (0, .9, -.4))
        return p
    c = [('@palm.L', 0), ('@palm.R', 0)] + [('@heel.' + k, .01) for k in 'LR' if ('Left' if k == 'L' else 'Right') != lift]
    return solve(P, build, list(x0), c, bounds=[(-88, -50), (.1, 1)])[0]


move('reverse-plank', ['glutes', 'hamstrings'], ['triceps', 'reardelts', 'lowerback'], cam=(-75, 10), **FLOOR)(rev_plank)
move('pilates-leg-pull-back', ['glutes', 'hamstrings'], ['triceps', 'abs'], cam=(-75, 10), **FLOOR)(at(rev_plank), at(rev_plank, lift='Left'))
move('reverse-plank-dips', ['triceps'], ['glutes', 'reardelts'], cam=(-75, 10), **FLOOR)(at(rev_plank), at(rev_plank, bent=True, x0=(-78, .35)))


def table(P, pitch=-90, bent=False, feet_y=-.5):
    def build(x):
        z, = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=10 if pitch < -80 else 20)
        for s, sg in SIDES:
            rev_arms(p, s, sg, bent)
            p.step(s, (sg * .14, feet_y, ANKLE), (0, -1, .5)); flat(p, s, sg, .1)
        return p
    return solve(P, build, [.45], [('@palm.L', 0)], bounds=[(.05, .9)])[0]


move('reverse-tabletop-hip-pulses', ['glutes'], ['hamstrings', 'triceps'], cam=(-75, 10), **FLOOR)(
    at(table, pitch=-58), at(table, pitch=-88))
move('crab-dips', ['triceps'], ['glutes', 'reardelts'], cam=(-75, 10), **FLOOR)(at(table, pitch=-68, feet_y=-.55), at(table, pitch=-75, bent=True, feet_y=-.55))


# ---------- hip thrusts on a sofa ----------
EDGE_Y, SEAT = .32, .42


def thrust(P, top=False, single=False, load=None):
    pitch = -88 if top else -55
    def build(x):
        y, z = x
        p = Pose(P).body(pitch=pitch, root=(0, y, z)).look(flex=(28 if top else 6))
        for s, sg in SIDES:
            if single and s == 'Right':
                p.leg(s, (-.05, -.2, 1), (-.03, -1, .1)); p.foot(s, (0, -.3, 1), (0, -1, -.3))
            else:
                p.step(s, (sg * .15, -.5, ANKLE), (sg * .1, -1, .4)); flat(p, s, sg, .08)
            if not load:
                p.arm(s, (sg, .35, -.05), (sg, .1, -.02)); p.hand(s, (sg, 0, -.05), (0, 0, -1), 'flat')
        return p
    p, x, _ = solve(P, build, [-.1, .35], [('@upperback', (None, EDGE_Y + .06, SEAT + .02))], bounds=[(-.6, .3), (.05, .8)])
    if load:
        c = thrust_load_at(p)
        front = p.pelvis @ Vector((0, -1, 0))
        for s, sg in SIDES:
            off = .1 if load == 'db' else .045
            p.reach(s, c + Vector((sg * off, 0, 0)) + front * (.07 if load == 'db' else .2), (sg, .2, -.3))
            p.hand(s, (-sg * .5, -.4, -.5) if load == 'db' else (-sg, 0, 0), -front, 'grip')
    return p


def thrust_load_at(p):
    return (J(p, 'LeftUpLeg') + J(p, 'RightUpLeg')) / 2 + p.pelvis @ Vector((0, -.11, .02))


def sofa_and(load=None):
    def f(S, i, pose):
        out = [PR.sofa(EDGE_Y, SEAT)]
        if load:
            front = pose.pelvis @ Vector((0, -1, 0))
            M = {n: S.ao.matrix_world @ b.matrix for n, b in S.ao.pose.bones.items()}
            c = (M['LeftUpLeg'].translation + M['RightUpLeg'].translation) / 2 + pose.pelvis @ Vector((0, -.11, .02)) + front * (.05 if load == 'db' else .085)
            o = PR.dumbbell() if load == 'db' else PR.kettlebell()
            X = Vector((1, 0, 0)); Zv = front
            Y = Zv.cross(X)
            o.matrix_world = Matrix.Translation(c) @ Matrix((X, Y, Zv)).transposed().to_4x4()
            out.append(o)
        return out
    return f


move('dumbbell-hip-thrust', ['glutes'], ['hamstrings', 'quads'], cam=(-65, 10), props=sofa_and('db'))(
    at(thrust, load='db'), at(thrust, top=True, load='db'))
move('kettlebell-hip-thrust', ['glutes'], ['hamstrings', 'quads'], cam=(-65, 10), props=sofa_and('kb'))(
    at(thrust, load='kb'), at(thrust, top=True, load='kb'))
move('single-leg-hip-thrust', ['glutes'], ['hamstrings', 'abs'], cam=(-65, 10), props=sofa_and())(
    at(thrust, single=True), at(thrust, top=True, single=True))


# ======================================================================
# Lying on the left side (head toward +X, facing -Y)
# ======================================================================
SIDE = dict(mat=True, mat_axis='x')
CSIDE = (-12, 16)


def under_head(p):
    p.arm('Left', (1, -.12, -.04), (1, -.3, 0)); p.hand('Left', (1, -.3, .02), (0, 0, -1), 'flat')


def plant(p, s, sg, xy, joint_dir, fingers=(0, -1, 0), spread=.12):
    """Put a palm flat on the floor (z = 0) at xy."""
    z = .045
    for _ in range(3):
        p.reach(s, (xy[0], xy[1], z), joint_dir); palms_down(p, s, sg, fingers=fingers, spread=spread)
        z -= J(p, '@palm.' + s[0]).z
    return p


def top_hand_floor(p, fwd=.3):
    sh = J(p, 'RightArm')
    plant(p, 'Right', -1, (sh.x - .08, -fwd), (0, .2, 1), fingers=(.3, -1, 0))


def top_hand_hip(p):
    p.arm('Right', p.rel((-.75, .5, -1)), p.rel((.55, -.55, -.45))); p.hand('Right', p.rel((.6, -.5, -.6)), p.rel((1, .2, .1)), 'relax')


def side_lie(P, legs, arm='floor'):
    def build(x):
        p = Pose(P).body(roll=x[0], root=(0, 0, x[1])).look(side=-6)
        under_head(p); legs(p)
        if arm == 'hip': top_hand_hip(p)
        return p
    p = solve(P, build, [84, .17], [('@hipside.L', 0), ('LeftArm', .055)], bounds=[(70, 100), (0, .5)])[0]
    if arm == 'floor': top_hand_floor(p)
    return p


def long_legs(top=(-1, -.02, -.17), bottom=(-1, -.02, -.04)):
    def f(p):
        for s, d in (('Left', bottom), ('Right', top)):
            p.leg(s, d); p.foot(s, (0, -1, 0), (-1, 0, 0))
    return f


def abd(P, up=False):
    top = Vector((-.85, -.02, .48)).normalized() if up else (-1, -.02, -.17)
    return side_lie(P, long_legs(top=top))


move('side-lying-hip-abduction', ['abductors', 'glutes'], ['obliques'], cam=CSIDE, **SIDE)(at(abd), at(abd, up=True))
move('side-lying-hip-abduction-hold', ['abductors', 'glutes'], ['obliques'], cam=CSIDE, **SIDE)(at(abd, up=True))


def adduct(P, up=False):
    def legs(p):
        h = J(p, 'RightUpLeg')
        p.step('Right', (h.x - .3, -.42, ANKLE), (-.3, -.5, 1)); p.foot('Right', (-1, -.3, 0), (0, 0, -1))
        d = Vector((-.95, .02, .3)).normalized() if up else (-1, .02, -.04)
        p.leg('Left', d); p.foot('Left', (0, -1, 0), (-1, 0, 0))
    return side_lie(P, legs)


move('side-lying-hip-adduction', ['adductors'], ['obliques', 'abs'], cam=CSIDE, **SIDE)(at(adduct), at(adduct, up=True))


def clam(P, open_=False):
    def legs(p):
        p.leg('Left', (-.7, -.7, -.05), (-.6, .8, 0)); p.foot('Left', (-.8, -.6, 0), (-.6, .8, 0))
        a = J(p, 'LeftFoot')
        if open_:
            p.step('Right', a + Vector((0, 0, .09)), (-.25, -.35, 1))
        else:
            p.step('Right', a + Vector((0, 0, .09)), (-.25, -1, 0))
        p.foot('Right', (-.8, -.6, 0), (-.6, .8, 0))
    return side_lie(P, legs, arm='floor')


move('clamshells', ['glutes', 'abductors'], [], cam=CSIDE, **SIDE)(at(clam), at(clam, open_=True))


def lying_quad(P):
    def legs(p):
        p.leg('Left', (-.85, -.5, -.05), (-.8, .45, 0)); p.foot('Left', (-.5, -.85, 0), (-.85, .5, 0))
        p.leg('Right', (-1, .12, -.12), (.9, .35, .05)); p.foot('Right', (.2, -.2, 1), (.3, 1, .1))
    p = side_lie(P, legs, arm=None)
    a = J(p, 'RightFoot')
    p.reach('Right', a + Vector((.02, .03, .05)), (0, .4, 1)); p.hand('Right', (-.2, 0, -1), (0, 1, 0), 'grip')
    return p


move('lying-quad-stretch', ['quads', 'hipflexors'], [], cam=(-25, 22), **SIDE)(lying_quad)


def side_plank(P, lift=False, x0=(72, .3)):
    def build(x):
        roll, z = x
        p = Pose(P).body(roll=roll, root=(0, 0, z)).look(side=-4)
        p.arm('Left', (0, .05, -1), (0, -1, -.02)); p.hand('Left', (0, -1, 0), (0, 0, -1), 'flat')
        top_hand_hip(p)
        line = euler(0, roll) @ Vector((0, 0, -1))
        p.leg('Left', line + Vector((0, -.02, -.03))); p.foot('Left', (0, -1, 0), (-1, 0, 0))
        top = (line + Vector((0, 0, .55))).normalized() if lift else line + Vector((0, -.02, .04))
        p.leg('Right', top); p.foot('Right', (0, -1, 0), (-1, 0, 0))
        return p
    return solve(P, build, list(x0), [('@elbow.L', 0), ('LeftFoot', .05)], bounds=[(55, 90), (.1, .8)])[0]


move('side-plank-leg-lift', ['obliques', 'abductors'], ['glutes', 'delts'], cam=CSIDE, **SIDE)(at(side_plank), at(side_plank, lift=True))


def copenhagen(P, up=False):
    def build(x):
        roll, z, sb = x
        p = Pose(P).body(roll=roll, root=(0, 0, z)).bend(side=sb).look(side=-4)
        p.arm('Left', (0, .05, -1), (0, -1, -.02)); p.hand('Left', (0, -1, 0), (0, 0, -1), 'flat')
        top_hand_hip(p)
        line = euler(0, roll) @ Vector((0, 0, -1))
        p.leg('Right', line + Vector((0, -.05, .02)), (0, 1, -.05)); p.foot('Right', (0, .9, -.4), (0, .4, 1))
        p.leg('Left', line + Vector((0, -.15, -.05)), (.1, .9, -.35)); p.foot('Left', (0, .7, -.7), (0, .7, .7))
        return p
    c = [('@elbow.L', 0), ('RightLeg', .53)]
    if up:
        return solve(P, lambda x: build([x[0], x[1], 0]), [88, .32], c, bounds=[(70, 125), (.05, .8)])[0]
    def low(x):
        roll, z = x
        p = Pose(P).body(roll=roll, root=(0, 0, z)).look(side=-4)
        p.arm('Left', (0, .05, -1), (0, -1, -.02)); p.hand('Left', (0, -1, 0), (0, 0, -1), 'flat')
        top_hand_hip(p)
        p.leg('Right', (-.62, -.05, .78), (0, 1, -.05)); p.foot('Right', (0, .9, -.4), (0, .4, 1))
        p.leg('Left', (-.8, -.15, .45), (-.1, .75, -.65)); p.foot('Left', (0, .7, -.7), (0, .7, .7))
        return p
    return solve(P, low, [82, .2], [('@elbow.L', 0), ('@hipside.L', .01)], bounds=[(60, 100), (.05, .8)])[0]


def chair_knee(S, i, pose):
    k = mark(S, 'RightLeg')
    return [PR.chair((k.x - .16, k.y + .05), 90, seat=.46)]


move('bent-knee-copenhagen-raises', ['adductors', 'obliques'], ['abs'], cam=(-5, 12), props=chair_knee, **SIDE)(
    at(copenhagen), at(copenhagen, up=True))


def side_bend_p(P, up=False):
    def build(x):
        roll, z = x
        p = Pose(P).body(roll=roll, root=(0, 0, z)).look(side=-6 if up else 0)
        p.arm('Left', (.15, -.05, -1)); palms_down(p, 'Left', 1, fingers=(.3, 1, 0), spread=0)
        line = euler(0, roll) @ Vector((0, 0, -1))
        if up:
            p.leg('Left', line + Vector((0, -.02, -.02))); p.foot('Left', (0, -1, 0), (-1, 0, 0))
            p.leg('Right', line + Vector((0, -.12, .02))); p.foot('Right', (0, -1, 0), (-1, 0, 0))
            ax = euler(0, roll) @ Vector((0, 0, 1)); d = (ax + Vector((0, 0, .55))).normalized()
            p.arm('Right', d, d); p.hand('Right', d, (0, 0, -1), 'flat')
        else:
            p.leg('Left', (-.9, -.25, -.25), (-.8, .3, -.1)); p.foot('Left', (-.4, -.9, 0), (-.8, .3, 0))
            p.leg('Right', (-.95, -.1, -.2), (-.9, .2, -.15)); p.foot('Right', (-.4, -.9, 0), (-.8, .3, 0))
            p.arm('Right', p.rel((-.3, -.1, -1)), p.rel((-.2, -.4, -1))); p.hand('Right', p.rel((-.1, -.2, -1)), p.rel((1, 0, 0)), 'relax')
        return p
    c = [('@palm.L', 0), ('LeftFoot', .05)] if up else [('@palm.L', 0), ('@hipside.L', 0)]
    return solve(P, build, [66 if up else 40, .35], c, bounds=[(15, 85), (.05, .9)])[0]


move('pilates-side-bend', ['obliques'], ['delts', 'abductors'], cam=CSIDE, **SIDE)(at(side_bend_p), at(side_bend_p, up=True))


def kneel_kick(P, up=False):
    def build(x):
        roll, z = x
        p = Pose(P).body(roll=roll, root=(0, 0, z)).look(side=-5)
        p.arm('Left', (0, .02, -1)); palms_down(p, 'Left', 1, spread=0)
        p.leg('Left', (0, .05, -1), (0, 1, -.02)); p.foot('Left', (0, 1, -.15), (0, -.1, 1))
        d = (-1, -.02, 0) if up else (-.8, -.02, -.6)
        p.leg('Right', d); p.foot('Right', (0, -1, .1), (-1, 0, 0))
        hands_head(p); p.arm('Left', (0, .02, -1)); palms_down(p, 'Left', 1, spread=0)
        return p
    return solve(P, build, [40, .6], [('@palm.L', 0), ('@knee.L', 0)], bounds=[(15, 70), (.2, 1)])[0]


move('pilates-kneeling-side-kick', ['abductors', 'glutes'], ['obliques', 'delts'], cam=(-8, 10), **SIDE)(at(kneel_kick), at(kneel_kick, up=True))


# ======================================================================
# Seated on the floor
# ======================================================================
CSEAT = (-55, 14)


def sit(P, pitch=5, legs=None, arms=None, spine=0, look=-5, twist=0, side=0, yaw=0, lift=0):
    """Sitting on the floor: the height is solved so the sitting bones touch the floor (or `lift` above it)."""
    def build(x):
        p = Pose(P).body(pitch=pitch, yaw=yaw, root=(0, 0, x[0])).bend(flex=spine, twist=twist, side=side).look(flex=look)
        if legs: legs(p)
        return p
    p = solve(P, build, [.12], [('@sit.L', lift)], bounds=[(-.3, .6)])[0]
    if arms: arms(p)
    return p


def legs_long(p, width=.08, toes_up=True):
    for s, sg in SIDES:
        p.leg(s, (sg * width, -1, -.06))
        if toes_up: p.foot(s, (sg * .1, -.3, 1), (0, -1, -.3))
        else: p.foot(s, (sg * .05, -1, -.3), (0, .3, -1))


def butterfly(P):
    def legs(p):
        for s, sg in SIDES:
            p.step(s, (sg * .065, -.4, .1), (sg, -.15, .3)); p.foot(s, (-sg * .2, -1, .1), (-sg, 0, -.2))
    def arms(p):
        for s, sg in SIDES:
            p.reach(s, (sg * .06, -.52, .12), (sg, .1, -.5)); p.hand(s, (-sg * .2, -.4, -1), (-sg, 0, 0), 'grip')
    return sit(P, pitch=10, legs=legs, arms=arms, spine=4, look=-10)


move('butterfly-stretch', ['adductors'], ['hipflexors'], cam=(-25, 16), **FLOOR)(butterfly)


def hands_to_feet(p, sides=SIDES, off=(0, 0, .07)):
    for s, sg in sides:
        a = J(p, s + 'Foot')
        p.reach(s, a + Vector((sg * .03 + off[0], off[1], off[2])), (sg * .4, .2, -1)); p.hand(s, (0, -1, -.3), (-sg, 0, -.3), 'relax')


def seated_fold(P):
    p = sit(P, pitch=50, legs=legs_long, spine=24, look=18)
    hands_to_feet(p, off=(0, .06, .07))
    return p


move('seated-forward-fold', ['hamstrings', 'lowerback'], ['calves'], cam=(-80, 10), **FLOOR)(seated_fold)


def head_knee(P):
    def legs(p):
        p.leg('Left', (.1, -1, -.06)); p.foot('Left', (.1, -.3, 1), (0, -1, -.3))
        p.step('Right', (.02, -.3, .09), (-1, -.3, .15)); p.foot('Right', (.3, -1, 0), (1, 0, -.1))
    p = sit(P, pitch=45, yaw=14, legs=legs, spine=24, twist=6, look=18)
    hands_to_feet(p, sides=(('Left', 1), ('Right', -1)), off=(0, .1, .08))
    a = J(p, 'LeftFoot')
    for s, sg in SIDES:
        p.reach(s, a + Vector((sg * .07, .08, .08)), (sg * .4, .2, -1)); p.hand(s, (0, -1, -.3), (-sg, 0, -.3), 'relax')
    return p


move('head-to-knee-pose', ['hamstrings'], ['lowerback', 'adductors'], cam=(-60, 16), **FLOOR)(head_knee)


def straddle(P):
    def legs(p):
        for s, sg in SIDES:
            p.leg(s, (sg * .74, -.67, -.04)); p.foot(s, (sg * .2, -.2, 1), (sg * .65, -.75, -.2))
    def arms(p):
        for s, sg in SIDES: plant(p, s, sg, (sg * .17, -.5), (sg * .4, .3, -.6))
    return sit(P, pitch=38, legs=legs, arms=arms, spine=10, look=-8)


move('seated-straddle-stretch', ['adductors', 'hamstrings'], ['lowerback'], cam=(-25, 22), **FLOOR)(straddle)


def spinal_twist(P):
    def legs(p):
        p.leg('Right', (-.08, -1, -.06)); p.foot('Right', (-.1, -.3, 1), (0, -1, -.3))
        p.step('Left', (-.2, -.36, ANKLE), (.2, -.5, 1)); flat(p, 'Left', 1, -.1)
    def arms(p):
        k = J(p, 'LeftLeg')
        p.reach('Right', k + Vector((.07, .02, -.02)), (-.2, -1, -.2)); p.hand('Right', (0, .2, -1), (-1, 0, 0), 'relax')
        plant(p, 'Left', 1, (.12, .28), (.4, .4, 0), fingers=(.3, 1, 0))
    return sit(P, pitch=0, legs=legs, arms=arms, twist=40, look=-3)


move('seated-spinal-twist', ['obliques', 'lowerback'], ['glutes'], cam=(-30, 14), **FLOOR)(spinal_twist)


def spine_twist(P, turn=False):
    def arms(p):
        for s, sg in SIDES:
            d = p.rel((sg, .02, -.02)); p.arm(s, d, d); p.hand(s, d, p.rel((0, 0, -1)), 'flat')
    p = Pose(P)
    return sit(P, pitch=-2, legs=lambda p: legs_long(p, .05), arms=arms, twist=45 if turn else 0, look=-3)


move('pilates-spine-twist', ['obliques'], ['abs', 'lowerback'], cam=(-20, 12), **FLOOR)(at(spine_twist), at(spine_twist, turn=True))


def ninety(P, side='Left'):
    sg0 = 1 if side == 'Left' else -1
    def legs(p):
        f, b = ('Left', 'Right') if side == 'Left' else ('Right', 'Left')
        p.leg(f, (sg0 * .5, -.85, -.1), (-sg0 * .85, -.5, -.02)); p.foot(f, (-sg0 * .85, -.5, -.05), (0, 0, -1))
        p.leg(b, (-sg0 * .95, -.25, -.1), (-sg0 * .25, .95, -.02)); p.foot(b, (-sg0 * .25, .95, -.05), (0, 0, -1))
    def arms(p):
        for s, sg in SIDES: plant(p, s, sg, (sg * .2, .26), (sg * .3, .5, 0), fingers=(sg * .2, 1, 0), spread=0)
    return sit(P, pitch=-14, yaw=sg0 * 10, legs=legs, arms=arms, look=-6)


move('90-90-switch', ['glutes', 'hipflexors'], ['adductors', 'abductors'], cam=(-15, 32), **FLOOR)(at(ninety), at(ninety, side='Right'))


def boat(P, vsit=False):
    def legs(p):
        for s, sg in SIDES:
            if vsit:
                d = Vector((sg * .05, -.55, .83)); p.leg(s, d); p.foot(s, (sg * .05, -.55, .83), (0, -.83, -.55))
            else:
                p.leg(s, (sg * .06, -.7, .7), (sg * .04, -1, .02)); p.foot(s, (0, -1, -.15), (0, .15, -1))
    def arms(p):
        for s, sg in SIDES:
            d = Vector((sg * .1, -.7, .55)) if vsit else Vector((sg * .1, -1, .02))
            p.arm(s, d, d); p.hand(s, d, (-sg, 0, 0), 'flat')
    return sit(P, pitch=-38, legs=legs, arms=arms, spine=8, look=12)


move('boat-pose', ['abs', 'hipflexors'], ['lowerback'], cam=(-80, 8), **FLOOR)(boat)
move('v-sit', ['abs', 'hipflexors'], ['quads'], cam=(-80, 8), **FLOOR)(at(boat, vsit=True))


def frog(P):
    def build(x):
        pitch, z = x
        p = Pose(P).body(pitch=pitch, root=(0, 0, z)).look(flex=-10)
        for s, sg in SIDES:
            p.leg(s, (sg * .8, .15, -.6), (sg * .02, 1, -.02)); p.foot(s, (sg, .05, 0), (0, 1, 0))
            p.arm(s, (sg * .06, .02, -1), (sg * .03, -1, -.02)); p.hand(s, (0, -1, 0), (0, 0, -1), 'flat')
        return p
    return solve(P, build, [72, .4], [('@knee.L', 0), ('@elbow.L', 0)], bounds=[(40, 100), (.1, .8)])[0]


move('frog-stretch', ['adductors'], ['hipflexors', 'glutes'], cam=(-155, 28), **FLOOR)(frog)


# ---------- seated on a chair ----------
def chair_sit(P, arms=None, look=-3):
    def build(x):
        p = Pose(P).body(pitch=0, root=(0, .08, x[0])).look(flex=look)
        for s, sg in SIDES:
            p.step(s, (sg * .14, -.4, ANKLE), (0, -1, .2)); flat(p, s, sg, .12)
        return p
    p = solve(P, build, [.55], [('@sit.L', .465)], bounds=[(.3, .8)])[0]
    if arms: arms(p)
    return p


def seat_tri(P, down=False):
    def arms(p):
        top = J(p, 'Head:tail')
        if down:
            hd = J(p, 'Head')
            for s, sg in SIDES:
                p.reach(s, hd + Vector((sg * .035, .17, -.02 + (sg * .04))), (sg * .25, -.25, 1)); p.hand(s, (0, -.3, -1), (-sg, 0, 0), 'grip')
        else:
            for s, sg in SIDES:
                p.reach(s, top + Vector((sg * .035, .0, .42 + sg * .04)), (sg, 0, -.2)); p.hand(s, (0, -1, 0), (-sg, 0, 0), 'grip')
    return chair_sit(P, arms=arms)


def db_between(S, axis=(0, 0, 1)):
    L, R = mark(S, 'LeftHand'), mark(S, 'RightHand')
    c = (L + R) / 2
    X = Vector(axis).normalized(); up = Vector((0, 1, 0)) if abs(X.y) < .9 else Vector((1, 0, 0))
    Y = up - X * up.dot(X); Y.normalize(); Z = X.cross(Y)
    o = PR.dumbbell(); o.matrix_world = Matrix.Translation(c) @ Matrix((X, Y, Z)).transposed().to_4x4()
    return o


def chair_under(S, i, pose):
    return [PR.chair((0, .16), 0)]


move('seated-dumbbell-tricep-extension', ['triceps'], ['delts', 'abs'], cam=(-60, 6),
     props=lambda S, i, p: chair_under(S, i, p) + [db_between(S)])(at(seat_tri), at(seat_tri, down=True))


# ======================================================================
# Kneeling lunges and stretches
# ======================================================================
def kneel_lunge(P, stride=.48, back=.5, pitch=0, spine=0, look=-5, arms=None, knee_out=0, front_x=.1, twist=0, side=0):
    """Left foot forward, right knee and the top of the right foot on the floor."""
    def build(x):
        p = Pose(P).body(pitch=pitch, root=(0, 0, x[0])).bend(flex=spine, twist=twist, side=side).look(flex=look)
        p.step('Left', (front_x, -stride, ANKLE), (knee_out, -1, .1)); flat(p, 'Left', 1, .12 + knee_out * .3)
        p.step('Right', (-.1, back, .085), (0, -.2, -1)); p.foot('Right', (0, 1, -.15), (0, -.1, 1))
        return p
    p = solve(P, build, [.5], [('@knee.R', 0)], bounds=[(.15, .9)])[0]
    if arms: arms(p)
    return p


move('kneeling-hip-flexor-stretch', ['hipflexors'], ['quads'], cam=(-80, 8), **FLOOR)(
    at(kneel_lunge, stride=.42, back=.42, pitch=-4, spine=-4, look=-4, arms=arms_hips))
move('low-lunge', ['hipflexors'], ['quads', 'abs'], cam=(-80, 8), **FLOOR)(
    at(kneel_lunge, stride=.58, back=.48, pitch=-6, spine=-10, look=6, arms=lambda p: arms_up(p, width=.16)))


def hands_beside_foot(xs=(.28, -.08), y=None, dy=0):
    def f(p):
        fy = J(p, 'LeftFoot').y + dy
        for (s, sg), x in zip(SIDES, xs):
            plant(p, s, sg, (x, fy), (sg * .3, .4, .2), spread=.05)
    return f


def half_split(P, back_hips=False):
    if not back_hips:
        return kneel_lunge(P, stride=.55, back=.45, pitch=42, spine=10, look=-20, arms=hands_beside_foot(dy=-.02))
    def build(x):
        p = Pose(P).body(pitch=68, root=(0, .1, x[0])).bend(flex=18).look(flex=4)
        p.leg('Right', (-.08, .02, -1), (-.04, 1, -.02)); p.foot('Right', (0, 1, -.15), (0, -.1, 1))
        p.leg('Left', (.08, -.83, -.55)); p.foot('Left', (.1, -.4, 1), (0, -1, -.4))
        return p
    p = solve(P, build, [.48], [('@knee.R', 0)], bounds=[(.2, .8)])[0]
    for s, sg in SIDES: plant(p, s, sg, (sg * .2, -.38), (sg * .4, .3, 0), spread=.05)
    return p


move('low-lunge-to-half-split', ['hamstrings', 'hipflexors'], ['calves'], cam=(-80, 8), **FLOOR)(at(half_split), at(half_split, back_hips=True))
move('lizard-stretch', ['hipflexors', 'adductors'], ['hamstrings', 'glutes'], cam=(-45, 14), **FLOOR)(
    at(kneel_lunge, stride=.58, back=.5, pitch=58, spine=8, look=-22, knee_out=.6, front_x=.22, arms=hands_beside_foot(xs=(.02, -.24), dy=.02)))


def pigeon(P):
    def build(x):
        p = Pose(P).body(pitch=8, root=(0, 0, x[0])).bend(flex=-4).look(flex=-5)
        p.leg('Left', (.45, -.85, x[1]), (-1, .15, -.02)); p.foot('Left', (-.6, .2, -.6), (.2, .3, -1))
        p.leg('Right', (-.06, .95, -.28)); p.foot('Right', (0, 1, -.1), (0, -.1, 1))
        return p
    p = solve(P, build, [.25, -.3], [('@knee.R', 0), ('LeftLeg', .055)], bounds=[(0, .7), (-1, .3)])[0]
    for s, sg in SIDES: plant(p, s, sg, (sg * .26, -.12), (sg * .4, .5, 0), spread=.05)
    return p


move('pigeon-stretch', ['glutes', 'hipflexors'], ['abductors'], cam=(-40, 14), **FLOOR)(pigeon)


def wrist_stretch(P):
    def mods(p, x):
        for s, sg in SIDES:
            p.arm(s, (sg * .05, -.28, -1)); palms_down(p, s, sg, fingers=(-sg * .1, 1, 0), spread=0)
    return all_fours(P, mods=mods, x0=(75, .55))


move('kneeling-wrist-stretch', ['forearms'], [], cam=(-60, 14), **FLOOR)(wrist_stretch)


def worlds(P, reach=False):
    def build(x):
        z, = x
        p = Pose(P).body(pitch=60, root=(0, 0, z)).bend(flex=0, twist=(62 if reach else 0)).look(flex=-15, twist=(35 if reach else 0))
        p.step('Left', (.15, -.6, ANKLE), (.25, -1, .2)); flat(p, 'Left', 1, .25)
        p.leg('Right', (-.04, .8, -.6)); on_ball(p, 'Right', -1, .9, 60)
        return p
    p = solve(P, build, [.6], [('@ball.R', 0)], bounds=[(.2, 1)])[0]
    fy = J(p, 'LeftFoot').y
    if reach:
        plant(p, 'Right', -1, (-.06, fy), (-.4, .4, .2), spread=.05)
        d = p.rel((1, 0, 0)); d = (d + Vector((0, 0, .9))).normalized(); p.arm('Left', d, d); p.hand('Left', d, -p.rel((0, -1, 0)), 'flat')
    else:
        for s, sg, x in (('Left', 1, .0), ('Right', -1, -.25)): plant(p, s, sg, (x, fy), (sg * .3, .4, .2), spread=.05)
    return p


move('worlds-greatest-stretch', ['hipflexors', 'upperback'], ['hamstrings', 'adductors', 'obliques'], cam=(-25, 16), **FLOOR)(at(worlds), at(worlds, reach=True))


# ======================================================================
# Standing stretches
# ======================================================================
CST = (-30, 6)


def stand(P, arms=None, look=-3, width=.07, flex=0, side=0, twist=0, pitch=0):
    p = Pose(P).body(pitch=pitch).bend(flex=flex, side=side, twist=twist).look(flex=look)
    stand_legs(p, width=width)
    if arms: arms(p)
    return p


def quad_stretch(P):
    p = Pose(P).look(flex=-3)
    p.leg('Right', (-.05, 0, -1)); flat(p, 'Right', -1, .12)
    p.leg('Left', (.03, .08, -1), (.0, .32, .95)); p.foot('Left', (0, .5, .87), (0, .87, -.5))
    a = J(p, 'LeftFoot')
    p.reach('Left', a + Vector((.03, .04, .03)), (.3, .2, -1)); p.hand('Left', (-.3, .3, -1), (-.3, -1, 0), 'grip')
    p.arm('Right', (-1, -.05, -.3), (-1, -.15, -.15)); p.hand('Right', (-1, -.1, -.1), (0, 0, -1), 'flat')
    return p


move('standing-quad-stretch', ['quads', 'hipflexors'], [], cam=(-75, 6))(quad_stretch)


def calf_stretch(P):
    z = hip_z(P, .5, .99)
    p = Pose(P).body(pitch=12, root=(0, -.05, z)).bend(flex=-4).look(flex=-8)
    p.step('Left', (.1, -.4, ANKLE), (0, -1, .1)); flat(p, 'Left', 1, .1)
    p.step('Right', (-.1, .45, ANKLE), (0, -1, .1)); flat(p, 'Right', -1, .1)
    k = J(p, 'LeftLeg')
    for s, sg in SIDES:
        p.reach(s, k + Vector((sg * .05, .0, .09 + (.06 if s == 'Right' else 0))), (sg, .1, -.4)); p.hand(s, (-sg * .3, -.6, -.6), (0, 0, -1), 'relax')
    return p


move('standing-calf-stretch', ['calves'], ['hamstrings'], cam=(-80, 6))(calf_stretch)


def side_bend(P, to=1):
    p = Pose(P).bend(side=to * 32).look(side=to * 8, flex=-2); stand_legs(p, width=.1)
    for s, sg in SIDES:
        d = p.rel((sg * .2, .02, 1)); f = p.rel((sg * .05, .02, 1))
        p.arm(s, d, f); p.hand(s, p.rel((-sg * .1, 0, 1)), p.rel((-sg, 0, 0)), 'flat')
    return p


move('standing-side-bend', ['obliques', 'lats'], [], cam=(-5, 6))(at(side_bend))
move('standing-side-bend-flow', ['obliques', 'lats'], [], cam=(-5, 6))(at(side_bend), at(side_bend, to=-1))


def triangle(P):
    p = Pose(P).body(roll=52, root=(-.12, 0, .78)).bend(side=6).look(twist=-35, side=4)
    p.step('Left', (.5, 0, ANKLE), (1, -.1, .1)); p.foot('Left', (1, -.15, 0), (0, 0, -1))
    p.step('Right', (-.45, 0, ANKLE), (-.2, -1, .1)); p.foot('Right', (-.2, -1, 0), (0, 0, -1))
    sh = J(p, '@shin.L')
    p.reach('Left', sh + Vector((.0, -.04, .05)), (0, -1, 0)); p.hand('Left', (0, -.2, -1), (0, 1, 0), 'relax')
    p.arm('Right', (-.04, 0, 1)); p.hand('Right', (0, 0, 1), (0, -1, 0), 'flat')
    return p


move('triangle-pose', ['obliques', 'hamstrings'], ['adductors', 'lats'], cam=(-3, 6))(triangle)


def side_angle(P):
    p = Pose(P).body(roll=58, root=(.02, 0, .6)).bend(side=4).look(twist=-30)
    p.step('Left', (.62, 0, ANKLE), (1, -.15, .1)); p.foot('Left', (1, -.15, 0), (0, 0, -1))
    p.step('Right', (-.5, 0, ANKLE), (-.2, -1, .1)); p.foot('Right', (-.2, -1, 0), (0, 0, -1))
    k = J(p, 'LeftLeg')
    p.reach('Left', k + Vector((-.17, -.05, .1)), (0, -1, -.4)); p.hand('Left', (-.2, -.3, -1), (0, 0, -1), 'relax')
    ax = euler(0, 58) @ Vector((0, 0, 1)); d = (ax + Vector((0, 0, .25))).normalized()
    p.arm('Right', d, d); p.hand('Right', d, (0, -.3, -1), 'flat')
    return p


move('extended-side-angle', ['obliques', 'quads'], ['adductors', 'lats'], cam=(-3, 6))(side_angle)


move('standing-forward-fold', ['hamstrings', 'lowerback'], ['calves'], cam=(-80, 6))(at(stand_fold, knees=.94, depth=128))


def half_lift(P):
    z = hip_z(P, .1, .95)
    p = Pose(P).body(pitch=82, root=(0, .1, z)).bend(flex=-2).look(flex=-28)
    for s, sg in SIDES:
        p.step(s, (sg * .1, 0, ANKLE), (0, -1, .1)); flat(p, s, sg, .1)
    for s, sg in SIDES:
        sh = J(p, '@shin.' + s[0])
        p.reach(s, sh + Vector((0, -.04, -.02)), (sg * .3, .3, .2)); p.hand(s, (0, -.1, -1), (0, 1, 0), 'relax')
    return p


move('standing-forward-fold-to-half-lift', ['hamstrings', 'lowerback'], ['upperback'], cam=(-80, 6))(
    at(stand_fold, hands_floor=True, knees=.9, depth=125), half_lift)


def wide_fold(P):
    z = hip_z(P, .42, .99)
    p = Pose(P).body(pitch=100, root=(0, .1, z)).bend(flex=22).look(flex=15)
    for s, sg in SIDES:
        p.step(s, (sg * .5, 0, ANKLE), (sg * .3, -1, .1)); p.foot(s, (sg * .05, -1, 0), (0, 0, -1))
    for s, sg in SIDES: plant(p, s, sg, (sg * .16, -.12), (sg * .4, .2, 0), spread=.05)
    return p


move('wide-legged-forward-fold', ['hamstrings', 'adductors'], ['lowerback'], cam=(-30, 8))(wide_fold)


def adductor_stretch(P):
    p = Pose(P).body(pitch=22, yaw=6, root=(.22, .1, .66)).bend(flex=-2).look(flex=-15, twist=-4)
    p.step('Left', (.6, 0, ANKLE), (.5, -1, .1)); flat(p, 'Left', 1, .35)
    p.step('Right', (-.42, 0, ANKLE), (-.2, -1, .3)); flat(p, 'Right', -1, .3)
    kl, kr = J(p, 'LeftLeg'), J(p, 'RightLeg')
    p.reach('Left', kl + Vector((-.06, -.05, .1)), (1, -.1, -.3)); p.hand('Left', (-.2, -.2, -1), (0, 0, -1), 'relax')
    p.reach('Right', kr + Vector((.08, -.06, .12)), (-1, -.1, -.3)); p.hand('Right', (.2, -.2, -1), (0, 0, -1), 'relax')
    return p


move('standing-adductor-stretch', ['adductors'], ['hamstrings'], cam=(-12, 8))(adductor_stretch)


def neck_stretch(P):
    p = Pose(P).look(side=-30, flex=-2); stand_legs(p, width=.07)
    top = J(p, 'Head:tail')
    p.reach('Right', top + Vector((.05, .01, .02)), (-1, 0, .5)); p.hand('Right', (.6, 0, -1), (-1, 0, 0), 'relax')
    p.arm('Left', (.15, .02, -1), (.1, -.05, -1)); p.hand('Left', (.05, -.05, -1), (-1, -.25, 0))
    return p


move('neck-side-stretch', ['neck', 'traps'], [], cam=(-15, 4))(neck_stretch)


def tri_stretch(P):
    p = Pose(P).look(flex=-6); stand_legs(p, width=.07)
    p.arm('Right', (.12, .12, 1), (.4, .5, -.8)); p.hand('Right', (.3, .4, -1), (0, -1, 0), 'relax')
    e = J(p, 'RightForeArm')
    p.reach('Left', e + Vector((.03, -.02, .07)), (1, -.6, -.2)); p.hand('Left', (-1, 0, .1), (0, .2, -1), 'relax')
    return p


move('overhead-triceps-stretch', ['triceps'], ['lats'], cam=(-40, 6))(tri_stretch)


def cross_shoulder(P):
    p = Pose(P).look(flex=-3, twist=8); stand_legs(p, width=.07)
    p.arm('Right', (1, -.35, -.08), (1, -.3, -.05)); p.hand('Right', (1, -.2, 0), (0, 1, 0), 'flat')
    e = J(p, 'RightForeArm')
    p.reach('Left', e + Vector((.0, -.07, -.01)), (.5, -.2, -1)); p.hand('Left', (-1, .1, .1), (0, 1, 0), 'relax')
    return p


move('cross-body-shoulder-stretch', ['reardelts'], ['upperback', 'triceps'], cam=(-135, 8))(cross_shoulder)


def doorway(P):
    p = Pose(P).body(pitch=8, root=(0, -.05, hip_z(P, .3, .99))).bend(flex=-4).look(flex=-5)
    p.step('Left', (.1, -.33, ANKLE), (0, -1, .1)); flat(p, 'Left', 1, .1)
    p.step('Right', (-.1, .26, ANKLE), (0, -1, .1)); flat(p, 'Right', -1, .1)
    for s, sg in SIDES:
        p.arm(s, (sg, .45, .02), (0, .1, 1)); p.hand(s, (0, .1, 1), (0, 1, 0), 'flat')
    return p


def door_arms(S, i, pose):
    e = mark(S, 'LeftForeArm'); f = mark(S, 'LeftHand')
    w = 2 * (abs(e.x) - .035)
    return [PR.door((e.y + f.y) / 2 + .1, width=w)]


move('doorway-chest-stretch', ['chest'], ['frontdelts', 'biceps'], cam=(-30, 8), props=door_arms)(doorway)


def roll_down(P, down=False):
    if not down: return stand(P, arms=lambda p: arms_down(p, out=.12))
    z = hip_z(P, .08, .94)
    p = Pose(P).body(pitch=62, root=(0, .08, z)).bend(flex=48).look(flex=30)
    for s, sg in SIDES:
        p.step(s, (sg * .09, 0, ANKLE), (0, -1, .1)); flat(p, s, sg, .1)
        p.arm(s, (sg * .05, -.02, -1)); p.hand(s, (0, 0, -1), (-sg, .3, 0), 'relax')
    return p


move('pilates-roll-down', ['lowerback', 'hamstrings'], ['abs'], cam=(-80, 6))(at(roll_down), at(roll_down, down=True))


def wall_push(P, down=False):
    th = 34 if down else 21
    L = 1.0
    h = L * math.sin(math.radians(th))
    p = Pose(P).body(pitch=th, root=(0, -h, hip_z(P, h, .995))).look(flex=-8)
    for s, sg in SIDES:
        p.step(s, (sg * .1, 0, ANKLE), (0, -1, .1)); flat(p, s, sg, .1); p.tuck(s, 0)
    for s, sg in SIDES:
        p.reach(s, (sg * .26, WALL_Y + .03, 1.2), (sg * .6, .5, -.5)); p.hand(s, (sg * .1, 0, 1), (0, -1, 0), 'flat')
    return p


WALL_Y = -1.12


move('wall-push-ups', ['chest', 'triceps'], ['frontdelts', 'abs'], cam=(-112, 8), props=lambda S, i, p: [PR.wall(WALL_Y - .06, x0=-.55, x1=.55, h=1.9)])(
    at(wall_push), at(wall_push, down=True))


# ======================================================================
# Dumbbell upper body
# ======================================================================
CDB = (-28, 6)


def curl_down(p, sides=SIDES):
    for s, sg in sides:
        p.arm(s, (sg * .12, .02, -1), (sg * .07, -.03, -1)); p.hand(s, (0, -.04, -1), (0, -1, 0), 'grip')


def curl_up(p, sides=SIDES, hammer=False):
    for s, sg in sides:
        p.arm(s, (sg * .1, .06, -1), (sg * .06, -.42, 1))
        if hammer: p.hand(s, (0, -.3, 1), (-sg, 0, 0), 'grip')
        else: p.hand(s, (0, -.15, 1), (0, 1, -.1), 'grip')


def press_top(p, sides=SIDES):
    for s, sg in sides:
        p.arm(s, (sg * .22, .04, 1), (sg * .08, .04, 1)); p.hand(s, (0, 0, 1), (0, -1, 0), 'grip')


def shoulder_rack(p, sides=SIDES):
    for s, sg in sides:
        p.arm(s, (sg * .75, -.2, -.65), (sg * .05, -.1, 1)); p.hand(s, (0, -.05, 1), (0, -1, 0), 'grip')


def other_hip(p, side='Left'):
    sg = 1 if side == 'Left' else -1
    p.arm(side, p.rel((sg * .75, .55, -1)), p.rel((-sg * .55, -.55, -.45)))
    p.hand(side, p.rel((-sg * .6, -.5, -.6)), p.rel((-sg, .2, .1)), 'relax')


def curl_press(P, stage=0):
    arms = [curl_down, curl_up, press_top][stage]
    return stand(P, arms=arms, width=.08)


move('curl-to-press', ['biceps', 'delts'], ['triceps', 'forearms', 'traps'], cam=CDB, props=dumbbells())(
    at(curl_press), at(curl_press, stage=1), at(curl_press, stage=2))


def hammer(P, up=False):
    def arms(p):
        R = (('Right', -1),)
        if up: curl_up(p, R, hammer=True)
        else:
            p.arm('Right', (-.12, .02, -1), (-.07, -.03, -1)); p.hand('Right', (0, -.04, -1), (1, 0, 0), 'grip')
        other_hip(p)
    return stand(P, arms=arms, width=.08)


move('single-arm-hammer-curl', ['biceps', 'forearms'], [], cam=(-40, 6), props=dumbbells(sides=('Right',)))(at(hammer), at(hammer, up=True))


def svend(P, out=False):
    def arms(p):
        for s, sg in SIDES:
            if out:
                p.arm(s, (-sg * .22, -1, -.12)); p.hand(s, (-sg * .05, -1, -.1), (-sg, 0, 0), 'grip')
            else:
                p.arm(s, (sg * .45, .15, -1), (-sg * .5, -.85, .3)); p.hand(s, (-sg * .1, -1, .1), (-sg, 0, 0), 'grip')
    return stand(P, arms=arms, width=.08)


def svend_dbs(S, i, pose):
    return [PR.hold(PR.dumbbell(), S, s, axis='across', offset=(0, 0, -.005)) for s in ('Left', 'Right')]


move('db-svend-press', ['chest'], ['frontdelts', 'triceps'], cam=(-50, 6), props=svend_dbs)(at(svend), at(svend, out=True))


def face_pull(P, up=False):
    def arms(p):
        for s, sg in SIDES:
            if up:
                p.arm(s, p.rel((sg, -.15, .05)), p.rel((sg * .15, -.3, 1))); p.hand(s, p.rel((0, -.2, 1)), p.rel((0, -1, 0)), 'grip')
            else:
                p.arm(s, (sg * .1, -.05, -1)); p.hand(s, (0, -.03, -1), (0, 1, 0), 'grip')
    return hinge_pose(P, pitch=48, knees=.93, arms=arms, look=-30)


move('dumbbell-face-pull', ['reardelts', 'upperback'], ['traps', 'biceps'], cam=(-55, 10), props=dumbbells())(at(face_pull), at(face_pull, up=True))


def clean_press(P, up=False):
    return stand(P, arms=press_top if up else (lambda p: hold_db_side(p)), width=.09)


move('dumbbell-clean-and-press', ['delts', 'glutes'], ['quads', 'triceps', 'traps'], cam=CDB, props=dumbbells())(at(clean_press), at(clean_press, up=True))


def one_press(P, up=False):
    def arms(p):
        R = (('Right', -1),)
        if up: press_top(p, R)
        else: shoulder_rack(p, R)
        other_hip(p)
    return stand(P, arms=arms, width=.09)


move('one-arm-dumbbell-shoulder-press', ['delts', 'triceps'], ['obliques', 'traps'], cam=CDB, props=dumbbells(sides=('Right',)))(at(one_press), at(one_press, up=True))


def push_press(P, up=False):
    if up:
        p = stand(P, arms=press_top, width=.1)
        for s, sg in SIDES: on_ball(p, s, sg, .35, 30)
        return p
    z = hip_z(P, .1, .93)
    p = Pose(P).body(pitch=4, root=(0, .02, z)).look(flex=-3)
    for s, sg in SIDES:
        p.step(s, (sg * .11, -.05, ANKLE), (sg * .2, -1, .1)); flat(p, s, sg, .15)
    shoulder_rack(p)
    return p


move('dumbbell-push-press', ['delts', 'quads'], ['triceps', 'glutes'], cam=CDB, props=dumbbells(), lift_pos={1: .03})(at(push_press), at(push_press, up=True))


def one_tri(P, up=False):
    def arms(p):
        if up:
            p.arm('Right', (-.08, .04, 1), (-.04, .04, 1)); p.hand('Right', (0, .05, 1), (1, 0, 0), 'grip')
        else:
            p.arm('Right', (-.1, -.05, 1), (.25, .45, -.85)); p.hand('Right', (.2, .45, -.85), (1, 0, 0), 'grip')
        other_hip(p)
    return stand(P, arms=arms, width=.08, look=-4)


move('single-arm-dumbbell-overhead-tricep-extension', ['triceps'], ['delts', 'abs'], cam=(-45, 6), props=dumbbells(sides=('Right',)))(
    at(one_tri), at(one_tri, up=True))


def windmill(P, down=False):
    if not down:
        p = Pose(P).look(flex=-2)
        for s, sg in SIDES: p.leg(s, (sg * .32, 0, -1)); p.foot(s, (sg * .5, -1, 0), (0, 0, -1))
        press_top(p, (('Right', -1),))
        p.arm('Right', (-.08, 0, 1)); p.hand('Right', (0, 0, 1), (0, -1, 0), 'grip')
        p.arm('Left', (.15, 0, -1), (.1, -.05, -1)); p.hand('Left', (0, -.05, -1), (-1, 0, 0), 'relax')
        return p
    p = Pose(P).body(roll=48, root=(-.16, 0, .82)).bend(side=8, flex=4).look(twist=-40, side=4)
    p.step('Left', (.36, 0, ANKLE), (.5, -1, .1)); p.foot('Left', (.6, -1, 0), (0, 0, -1))
    p.step('Right', (-.36, 0, ANKLE), (-.2, -1, .1)); p.foot('Right', (-.2, -1, 0), (0, 0, -1))
    p.arm('Right', (-.04, 0, 1)); p.hand('Right', (0, 0, 1), (0, -1, 0), 'grip')
    sh = J(p, '@shin.L')
    p.reach('Left', sh + Vector((-.02, -.03, .02)), (0, -1, 0)); p.hand('Left', (0, -.2, -1), (0, 1, 0), 'relax')
    return p


move('dumbbell-windmill', ['obliques', 'delts'], ['hamstrings', 'glutes'], cam=(-3, 6), props=dumbbells(sides=('Right',)))(at(windmill), at(windmill, down=True))


# ---------- dumbbell squats ----------
def goblet_arms(p):
    n = J(p, 'Neck')
    for s, sg in SIDES:
        p.reach(s, n + p.rel((sg * .06, -.22, -.15)), p.rel((sg * .5, .1, -1)))
        p.hand(s, p.rel((-sg * .6, -.5, .3)), p.rel((-sg * .35, 0, 1)), 'relax')


def rack_rel(p):
    for s, sg in SIDES:
        p.arm(s, p.rel((sg * .3, -.75, -.6)), p.rel((-sg * .05, .24, 1)))
        p.hand(s, p.rel((-sg * .05, .1, 1)), p.rel((-sg, 0, 0)), 'grip')


def db_goblet(P, down=False):
    if down: return squat_pose(P, hip=.5, lean=34, arms=goblet_arms, look=-22)
    return stand(P, arms=goblet_arms, width=.12)


def goblet_db(S, i, pose):
    L, R = mark(S, '@palm.L'), mark(S, '@palm.R')
    c = (L + R) / 2
    ax = pose.rel((0, 0, 1))
    X = ax.normalized(); up = Vector((0, 1, 0)); Y = (up - X * up.dot(X)).normalized(); Z = X.cross(Y)
    o = PR.dumbbell(); o.matrix_world = Matrix.Translation(c - X * .085) @ Matrix((X, Y, Z)).transposed().to_4x4()
    return [o]


move('db-goblet-squat', ['quads', 'glutes'], ['adductors', 'abs'], cam=(-50, 6), props=goblet_db)(at(db_goblet), at(db_goblet, down=True))


def front_squat(P, down=False):
    if down: return squat_pose(P, hip=.52, lean=28, arms=rack_rel, look=-18)
    return stand(P, arms=rack_rel, width=.12)


move('dumbbell-front-squat', ['quads', 'glutes'], ['abs', 'upperback'], cam=(-50, 6), props=dumbbells())(at(front_squat), at(front_squat, down=True))
