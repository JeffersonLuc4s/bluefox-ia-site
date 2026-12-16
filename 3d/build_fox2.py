"""BlueFox 3D v2: generated shape + texture projected from the video frames.

blender -b --factory-startup -P build_fox2.py -- MESH.glb FRAMES_DIR OUT_DIR [yaw_fix_deg] [faces]

FRAMES_DIR has keyed RGBA frames: centro.png (front, head straight) and
head turns (r, l, cima, baixo, ur, ul, dr, dl). The body is identical in all
frames (body lock in the video), only the head moves.

1. mesh: join, weld, decimate, smooth, fox on z=0, height 1, facing -Y
2. rig: root > spine > neck > head, procedural weights (same as runtime)
3. fit the front frame to the mesh silhouette (ortho camera from -Y)
4. fit each head-turn frame: find yaw/pitch whose posed silhouette matches
5. project every frame onto the posed mesh, weight by facing, visibility,
   frame alpha; bake to one texture on a fresh UV atlas
6. export GLB (skinned, baked texture) + fit report json
The deformation used for fitting is the same one the web page applies:
neck takes 35% of the world yaw/pitch, head the full amount (LBS).
"""
import bpy, bmesh, sys, os, math, json
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, FR, OUT = (os.path.abspath(a) for a in argv[:3])
YAW_FIX = float(argv[3]) if len(argv) > 3 else 0.0
FACES = int(argv[4]) if len(argv) > 4 else 60000
os.makedirs(OUT, exist_ok=True)
NECK_SHARE = 0.35
LM_OK = float(os.environ.get("LM_OK", 14))
# TURN=1: one paint for the whole fox, from one consistent character sheet
# (front video frame + profile + back made from it), instead of the video's
# head-turn frames, which do not agree with each other
TURN = os.environ.get("TURN") == "1"
TSHARP = float(os.environ.get("TSHARP", 24)); TBONUS = float(os.environ.get("TBONUS", 0.1))
REF_DIR = os.environ.get("REF_DIR", os.path.join(os.path.dirname(os.path.abspath(__file__)), "ref", "mv"))  # side frames paint only if their pose fit is good (px)
VIEWS = ["centro", "r", "l", "cima", "baixo", "ur", "ul", "dr", "dl"]
report = {}

# ---------------- 1. mesh ----------------
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
for o in bpy.context.scene.objects:
    o.select_set(o in meshes)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
fox = bpy.context.view_layer.objects.active
fox.name = "BlueFox"
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
for o in list(bpy.context.scene.objects):
    if o != fox:
        bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode="OBJECT")
nf = len(fox.data.polygons)
if nf > FACES:
    m = fox.modifiers.new("dec", "DECIMATE"); m.ratio = FACES / nf
    bpy.ops.object.modifier_apply(modifier="dec")
bpy.ops.object.shade_smooth()
fox.rotation_euler = (0, 0, math.radians(YAW_FIX))
bpy.ops.object.transform_apply(rotation=True)
me = fox.data
N = len(me.vertices)
co = np.empty(N * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
mn, mx = co.min(0), co.max(0)
s = 1.0 / (mx[2] - mn[2])
fox.location = (-(mn[0] + mx[0]) / 2 * s, -(mn[1] + mx[1]) / 2 * s, -mn[2] * s)
fox.scale = (s, s, s)
bpy.ops.object.transform_apply(location=True, scale=True)
co = np.empty(N * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3).astype(np.float64)
nrm = np.empty(N * 3, np.float32); me.vertices.foreach_get("normal", nrm); nrm = nrm.reshape(-1, 3).astype(np.float64)
tris = np.array([p.vertices[:] for p in me.polygons if len(p.vertices) == 3])
print("MESH verts", N, "faces", len(me.polygons), "bbox", co.min(0).round(3), co.max(0).round(3))
report["mesh"] = {"verts": N, "faces": len(me.polygons)}

# ---------------- 2. rig landmarks + weights ----------------
Z_NECK0, Z_NECK1 = float(os.environ.get("Z_NECK0", 0.48)), float(os.environ.get("Z_NECK1", 0.56))  # measured on video: chin ~0.61, chest fur moves down to ~0.43
def band_centre(z0, z1):
    sel = (co[:, 2] >= z0) & (co[:, 2] <= z1)
    c = co[sel].mean(0) if sel.any() else np.array([0, 0, (z0 + z1) / 2])
    c[2] = (z0 + z1) / 2
    return c
c_chest, c_neck, c_head = band_centre(Z_NECK0 - 0.10, Z_NECK0 - 0.02), band_centre(Z_NECK1 - 0.04, Z_NECK1), band_centre(0.70, 0.80)
P_NECK = np.array([0, c_chest[1], Z_NECK0 - 0.04])
P_HEAD = np.array([0, c_neck[1], Z_NECK1])
def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
z = co[:, 2]
W_HEAD = smooth(Z_NECK0 - 0.02, Z_NECK1 + 0.02, z)
NECK_LEN = 0.08                                     # video: the chest stays put, only head + throat turn
W_NECK = smooth(Z_NECK0 - NECK_LEN, Z_NECK0, z) * (1 - W_HEAD)
W_SPINE = 1 - W_HEAD - W_NECK

def rot(yaw, pitch, roll=0.0):
    cy, sy, cp, sp = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch)
    Rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    Rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    cr, sr = math.cos(roll), math.sin(roll)
    Ry = np.array([[cr, 0, sr], [0, 1, 0], [-sr, 0, cr]])   # head tilt, used only to paint
    return Rz @ Rx @ Ry

def pose(yaw, pitch, roll=0.0, pts=co, nrms=nrm):
    Rn, Rh = rot(yaw * NECK_SHARE, pitch * NECK_SHARE, roll * NECK_SHARE), rot(yaw, pitch, roll)
    pn = (pts - P_NECK) @ Rn.T + P_NECK
    ph_piv = (P_HEAD - P_NECK) @ Rn.T + P_NECK
    ph = (pts - P_HEAD) @ Rh.T + ph_piv
    p = W_SPINE[:, None] * pts + W_NECK[:, None] * pn + W_HEAD[:, None] * ph
    n = W_SPINE[:, None] * nrms + W_NECK[:, None] * (nrms @ Rn.T) + W_HEAD[:, None] * (nrms @ Rh.T)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    return p, n

# ---------------- 3. frames + front fit ----------------
def load_rgba(path):
    img = bpy.data.images.load(path)
    w, h = img.size
    px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px)
    return img, px.reshape(h, w, 4)[::-1]          # row 0 = top
frames = {}
for v in VIEWS:
    p = os.path.join(FR, v + ".png")
    if os.path.exists(p):
        frames[v] = load_rgba(p)
H, W = frames["centro"][1].shape[:2]
F = 4                                               # fit at 1/4 res
def mask_of(a):
    m = a[::F, ::F, 3] > 0.5
    return m
def splat(p, A, bx, bz):
    u = (A * p[:, 0] + bx) / F; v = (-A * p[:, 2] + bz) / F
    h, w = H // F, W // F
    m = np.zeros((h, w), bool)
    ui, vi = np.round(u).astype(int), np.round(v).astype(int)
    ok = (ui >= 0) & (ui < w) & (vi >= 0) & (vi < h)
    m[vi[ok], ui[ok]] = True
    # closing: dilate 2 then erode 1
    for _ in range(2):
        m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    e = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    return e
def iou(a, b, rows=None):
    if rows is not None:
        a, b = a[:rows], b[:rows]
    return (a & b).sum() / max(1, (a | b).sum())

ref = mask_of(frames["centro"][1])
ys, xs = np.where(ref)
A0 = (ys.max() - ys.min()) * F / (co[:, 2].max() - co[:, 2].min())
bx0 = (xs.min() + xs.max()) / 2 * F - A0 * (co[:, 0].min() + co[:, 0].max()) / 2
bz0 = ys.max() * F + A0 * co[:, 2].min()
best = (0, A0, bx0, bz0)
for it, (sr, tr) in enumerate([(0.06, 24), (0.02, 8), (0.006, 3)]):
    A1, bx1, bz1 = best[1:]
    for A in np.linspace(A1 * (1 - sr), A1 * (1 + sr), 7):
        for bx in np.linspace(bx1 - tr, bx1 + tr, 7):
            for bz in np.linspace(bz1 - tr, bz1 + tr, 7):
                sc = iou(splat(co, A, bx, bz), ref)
                if sc > best[0]:
                    best = (sc, A, bx, bz)
IOU0, A, BX, BZ = best
print("FRONT FIT iou %.3f scale %.1f px/unit" % (IOU0, A))
report["front"] = {"iou": round(float(IOU0), 4), "A": float(A), "bx": float(BX), "bz": float(BZ)}
# image row of the neck line (head region = rows above)
NECK_ROW = int((-A * (Z_NECK0 - 0.03) + BZ) / F)

# ---------------- 4. fit head turns ----------------
angles = {"centro": (0.0, 0.0, 0.0)}
SRCV = {v: (v, False) for v in VIEWS}               # frame used to paint each view (mirrored or not)
# where each clip ends, by design of the video (deg; yaw + = screen right, pitch - = up)
PRIOR = {"r": (55, 0), "l": (-55, 0), "cima": (0, -28), "baixo": (0, 22),
         "ur": (40, -24), "ul": (-40, -24), "dr": (40, 18), "dl": (-40, 18)}
# landmarks (nose, eyes) detected in every frame by landmarks.py; lift the
# front ones onto the mesh, then solve each frame's head angle so the posed
# landmarks land on the detected ones (silhouettes barely change when a head
# turns, facial features do)
import json as _json
LM = _json.load(open(os.path.join(FR, "..", "landmarks.json")))
_polys = [p.vertices[:] for p in me.polygons]
_bvh0 = BVHTree.FromPolygons([tuple(x) for x in co], _polys)
def lift(uv):
    x, zz = (uv[0] - BX) / A, (BZ - uv[1]) / A
    hit = _bvh0.ray_cast(Vector((x, -5.0, zz)), Vector((0, 1, 0)), 10.0)
    return np.array(hit[0]) if hit[0] is not None else np.array([x, 0.0, zz])
L3 = np.array([lift(LM["centro"]["nose"])] + [lift(e) for e in LM["centro"]["eyes"]])
# the head's middle line (between the eyes) is the turning axis and the mirror
# plane; the generated mesh is not centred on x=0 because the tail sticks out
X0 = float(L3[1:, 0].mean()) if len(L3) > 2 else float(L3[0, 0])
P_NECK[0] = X0; P_HEAD[0] = X0
print("HEAD MIDLINE x0 %.4f" % X0)
_zl = L3[:, 2]
_WH = smooth(Z_NECK0 - 0.02, Z_NECK1 + 0.02, _zl); _WN = smooth(Z_NECK0 - NECK_LEN, Z_NECK0, _zl) * (1 - _WH)
def pose_pts(yaw, pitch, roll, pts):
    Rn, Rh = rot(yaw * NECK_SHARE, pitch * NECK_SHARE, roll * NECK_SHARE), rot(yaw, pitch, roll)
    pn = (pts - P_NECK) @ Rn.T + P_NECK
    ph = (pts - P_HEAD) @ Rh.T + (P_HEAD - P_NECK) @ Rn.T + P_NECK
    return (1 - _WH - _WN)[:, None] * pts + _WN[:, None] * pn + _WH[:, None] * ph
def lm_cost(yaw, pitch, det, roll=0.0):
    p = pose_pts(yaw, pitch, roll, L3)
    uv = np.stack([A * p[:, 0] + BX, -A * p[:, 2] + BZ], 1)
    c = np.sum((uv[0] - det["nose"]) ** 2)
    for e in det["eyes"]:
        c += 0.5 * np.min(np.sum((uv[1:] - e) ** 2, 1))
    return c
report["landmarks3d"] = L3.round(4).tolist()
for v in frames:
    if v == "centro":
        continue
    det = {"nose": np.array(LM[v]["nose"]), "eyes": [np.array(e) for e in LM[v]["eyes"]]}
    best = (1e18, 0, 0, 0)
    for yd in range(-90, 91, 3):
        for pd in range(-60, 61, 3):
            c = lm_cost(math.radians(yd), math.radians(pd), det)
            if c < best[0]:
                best = (c, math.radians(yd), math.radians(pd), 0.0)
    for step in (2, 1, 0.5, 0.25):
        y0, p0, r0 = best[1:]
        for dy in range(-3, 4):
            for dp in range(-3, 4):
                for dr in range(-3, 4):
                    yaw, pitch, roll = y0 + math.radians(dy * step), p0 + math.radians(dp * step), r0 + math.radians(dr * step * 2)
                    if abs(roll) > math.radians(25):
                        continue
                    c = lm_cost(yaw, pitch, det, roll)
                    if c < best[0]:
                        best = (c, yaw, pitch, roll)
    m = mask_of(frames[v][1])
    sc = iou(splat(pose(best[1], best[2], best[3])[0], A, BX, BZ), m, NECK_ROW)
    err = math.sqrt(best[0] / (1 + 0.5 * len(det["eyes"])))
    angles[v] = (best[1], best[2], best[3])
    print("VIEW %-6s yaw %6.1f pitch %6.1f roll %5.1f landmark err %5.1f px iou(head) %.3f" % (v, math.degrees(best[1]), math.degrees(best[2]), math.degrees(best[3]), err, sc))
    report[v] = {"yaw": round(math.degrees(best[1]), 1), "pitch": round(math.degrees(best[2]), 1), "roll": round(math.degrees(best[3]), 1), "iou": round(float(sc), 4), "lm_err_px": round(err, 1)}
# a side that does not fit borrows its mirror twin (the fox is symmetric)
for a_, b_ in (("r", "l"), ("ur", "ul"), ("dr", "dl")):
    for bad, good in ((a_, b_), (b_, a_)):
        eb, eg = report[bad]["lm_err_px"], report[good]["lm_err_px"]
        if eb > LM_OK and eg < eb and eg <= 2 * LM_OK:
            y, p_, r_ = angles[good]
            angles[bad] = (-y, p_, -r_)
            SRCV[bad] = (good, True)
            report[bad]["mirrored_from"] = good
            report[bad]["lm_err_px"] = eg
            print("VIEW %-6s painted from mirrored %s" % (bad, good))

# ---------------- 5. projection weights + UVs ----------------
polys = [p.vertices[:] for p in me.polygons]
C = np.array([0.0, -1.0, 0.0])                       # towards camera
SHARP = 14.0
loop_vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", loop_vi)
W_, O_, UV_ = {}, {}, {}
def put_attrs(v, w, own_v, uvs):
    if own_v is not None:
        oa = me.attributes.new("o_" + v, "FLOAT", "POINT"); oa.data.foreach_set("value", own_v.astype(np.float32))
    attr = me.attributes.new("w_" + v, "FLOAT", "POINT")
    attr.data.foreach_set("value", w.astype(np.float32))
    pa = me.attributes.new("p_" + v, "FLOAT_VECTOR", "POINT")   # UV maps are capped at 8
    pa.data.foreach_set("vector", uvs.ravel().astype(np.float32))
    print("WEIGHTS", v, "covered verts", int((w > 0.05).sum()))
for v, (yaw, pitch, roll) in angles.items():
    if SRCV[v][1]:
        continue                                     # filled from its mirror twin below
    p, n = pose(yaw, pitch, roll)
    face = np.clip(n @ C, 0, 1)
    bvh = BVHTree.FromPolygons([tuple(x) for x in p], polys)
    vis = np.zeros(N)
    for i in np.nonzero(face > 0.05)[0]:
        o = Vector(p[i]) + Vector(C) * 2e-3
        hit = bvh.ray_cast(o, Vector(C), 3.0)
        vis[i] = 0.0 if hit[0] is not None else 1.0
    # best view wins, softly: weight grows fast with how straight the view
    # looks at the surface; the front frame gets a head start so the face
    # seen from the front is exactly the drawing (no ghost eyes)
    if v == "centro" and TURN:
        F_CENTRO = face * vis
        w = np.exp(TSHARP * (face - 1 + TBONUS)) * (face > 0.02) * vis * math.exp(SHARP)   # front leads, profiles take the grazing sides
    elif v == "centro":
        F_CENTRO = face * vis
        w = np.exp(SHARP * 1.2) * (face > 0.02) * vis       # the front frame owns all it sees
    elif TURN:
        w = np.zeros(N)
    else:
        good = report.get(v, {}).get("lm_err_px", 99) <= LM_OK
        own = np.clip((0.55 - F_CENTRO) / 0.30, 0, 1) if good else (F_CENTRO < 0.02).astype(float)
        w = np.exp(SHARP * face) * (face > 0.2) * vis * smooth(0.3, 0.9, W_HEAD) * own
    w = w / math.exp(SHARP)
    own_v = None if v == "centro" else np.clip((face - 0.12) / 0.2, 0, 1) * vis * smooth(0.3, 0.9, W_HEAD)
    u = (A * p[:, 0] + BX) / W
    vv = 1 - (-A * p[:, 2] + BZ) / H
    W_[v], O_[v], UV_[v] = w, own_v, np.stack([u, vv, np.zeros(N)], 1)
    put_attrs(v, w, own_v, UV_[v])
# mirror twins: a point on the left takes what its mirror point on the right
# showed in the twin's frame, so the left turn is the right turn mirrored
# (no second nose drawn on the cheek when the mesh is a bit lopsided)
from mathutils.kdtree import KDTree
kd = KDTree(N)
for i in range(N):
    kd.insert(Vector(co[i]), i)
kd.balance()
MIRJ = np.array([kd.find(Vector((2 * X0 - co[i, 0], co[i, 1], co[i, 2])))[1] for i in range(N)])
for v in angles:
    if SRCV[v][1]:
        g = SRCV[v][0]
        SRCV[v] = (g, False)
        put_attrs(v, W_[g][MIRJ], O_[g][MIRJ], UV_[g][MIRJ])

# ---------------- 5a. character sheet views (whole body turned) ----------------
REFS = []
def fit_ref(px, yaw0):
    h, w = px.shape[:2]
    m = px[::F, ::F, 3] > 0.5
    ys_, xs_ = np.where(m)
    def spl(p, A_, bx, bz):
        u = (A_ * p[:, 0] + bx) / F; v = (-A_ * p[:, 2] + bz) / F
        mm = np.zeros((h // F, w // F), bool)
        ui, vi = np.round(u).astype(int), np.round(v).astype(int)
        ok = (ui >= 0) & (ui < w // F) & (vi >= 0) & (vi < h // F)
        mm[vi[ok], ui[ok]] = True
        for _ in range(2):
            mm = mm | np.roll(mm, 1, 0) | np.roll(mm, -1, 0) | np.roll(mm, 1, 1) | np.roll(mm, -1, 1)
        return mm & np.roll(mm, 1, 0) & np.roll(mm, -1, 0) & np.roll(mm, 1, 1) & np.roll(mm, -1, 1)
    best = (0,)
    for yd in range(-12, 13, 4):
        R = rot(yaw0 + math.radians(yd), 0)
        p = co @ R.T
        A_ = (ys_.max() - ys_.min()) * F / (p[:, 2].max() - p[:, 2].min())
        bx_ = (xs_.min() + xs_.max()) / 2 * F - A_ * (p[:, 0].min() + p[:, 0].max()) / 2
        bz_ = ys_.max() * F + A_ * p[:, 2].min()
        b = (0, A_, bx_, bz_)
        for sr, tr in [(0.06, 24), (0.02, 8), (0.006, 3)]:
            A1, bx1, bz1 = b[1:]
            for A2 in np.linspace(A1 * (1 - sr), A1 * (1 + sr), 5):
                for bx in np.linspace(bx1 - tr, bx1 + tr, 5):
                    for bz in np.linspace(bz1 - tr, bz1 + tr, 5):
                        sc = iou(spl(p, A2, bx, bz), m)
                        if sc > b[0]:
                            b = (sc, A2, bx, bz)
        if b[0] > best[0]:
            best = b + (yaw0 + math.radians(yd),)
    return best
if TURN:
    lp = load_rgba(os.path.join(REF_DIR, "left.png"))[1]
    bp = load_rgba(os.path.join(REF_DIR, "back.png"))[1]
    # name, pixels, body yaw (nose to screen-left = -90), paint only above this height
    for name, px, yaw0, zmin in (("side_l", lp, -math.pi / 2, None), ("side_r", lp[:, ::-1].copy(), math.pi / 2, 0.42),
                                 ("back", bp, math.pi, None), ("back_f", bp[:, ::-1].copy(), math.pi, None)):
        sc, Ar, bxr, bzr, yr = fit_ref(px, yaw0)
        print("REF %-6s yaw %6.1f iou %.3f" % (name, math.degrees(yr), sc))
        report["ref_" + name] = {"yaw": round(math.degrees(yr), 1), "iou": round(float(sc), 4)}
        REFS.append([name, px, Ar, bxr, bzr, yr, zmin, sc])
    # the back sheet: keep whichever way round fits the tail
    bk = [r for r in REFS if r[0].startswith("back")]
    REFS = [r for r in REFS if not r[0].startswith("back")] + [max(bk, key=lambda r: r[7])]
    # nose tip and eye centre measured on ref/mv/left.png (1024 px)
    REF_LM = {"side_l": ((272.1, 352.4), (357.1, 294.5))}
    REF_LM["side_r"] = tuple((lp.shape[1] - x, y) for x, y in REF_LM["side_l"])
    for name, px, Ar, bxr, bzr, yr, zmin, sc in REFS:
        hh, ww = px.shape[:2]
        img = bpy.data.images.new("ref_" + name, ww, hh, alpha=True)
        img.pixels.foreach_set(px[::-1].ravel().astype(np.float32)); img.pack()
        frames[name] = (img, px); SRCV[name] = (name, False)
        R = rot(yr, 0)
        p, n = co @ R.T, nrm @ R.T
        face = np.clip(n @ C, 0, 1)
        bvh = BVHTree.FromPolygons([tuple(x) for x in p], polys)
        vis = np.zeros(N)
        for i in np.nonzero(face > 0.05)[0]:
            hit = bvh.ray_cast(Vector(p[i]) + Vector(C) * 2e-3, Vector(C), 3.0)
            vis[i] = 0.0 if hit[0] is not None else 1.0
        w = np.exp(TSHARP * (face - 1)) * (face > 0.15) * vis
        if zmin is not None:
            w *= smooth(zmin - 0.04, zmin + 0.04, co[:, 2])
        ux, vy = Ar * p[:, 0] + bxr, -Ar * p[:, 2] + bzr
        if name in REF_LM:
            # pin the drawn eye and nose onto the model's own eye and nose
            # (the ones the front paint uses), so the head has one set of eyes
            pl = L3 @ R.T
            eye = 1 + int(np.argmin(pl[1:, 1]))
            src = [complex(Ar * pl[k, 0] + bxr, -Ar * pl[k, 2] + bzr) for k in (0, eye)]
            dst = [complex(*q) for q in REF_LM[name]]
            sa = (dst[1] - dst[0]) / (src[1] - src[0]); sb = dst[0] - sa * src[0]
            print("REF %s head pin: scale %.3f turn %.1f deg shift %.1f px" % (name, abs(sa), math.degrees(np.angle(sa)), abs(sa * src[0] + sb - src[0])))
            hz = sa * (ux + 1j * vy) + sb
            ux = ux * (1 - W_HEAD) + hz.real * W_HEAD; vy = vy * (1 - W_HEAD) + hz.imag * W_HEAD
        u = ux / ww
        vv = 1 - vy / hh
        put_attrs(name, w, None, np.stack([u, vv, np.zeros(N)], 1))
if TURN:
    # underside of the jaw: no drawing looks at it, and the front frame only
    # smears its smile across it, so paint it with the chin's own white fur
    fx, fy = LM["centro"]["nose"]; cp = frames["centro"][1]
    box = cp[int(fy) + 25:int(fy) + 130, int(fx) - 70:int(fx) + 70]
    lum = box[..., :3] @ np.array([0.3, 0.59, 0.11])
    col = np.median(box[(lum > 0.75) & (box[..., 3] > 0.5)][:, :3], 0)
    print("CHIN colour", col.round(3))
    img = bpy.data.images.new("ref_chin", 4, 4, alpha=True)
    img.pixels.foreach_set(np.tile(np.r_[col, 1.0], 16).astype(np.float32)); img.pack()
    frames["chin"] = (img, None); SRCV["chin"] = ("chin", False)
    ey = L3[1:, 1].mean(); ny = L3[0, 1]
    down = np.clip(-nrm[:, 2], 0, 1)
    jaw = smooth(0.4, 0.8, W_HEAD) * (co[:, 2] < L3[0, 2]) * smooth(ey + (ey - ny) * 0.9, ey + (ey - ny) * 0.5, co[:, 1])
    w = np.exp(TSHARP * (down - 1 + 0.1)) * jaw * smooth(0.55, 0.8, down) * smooth(0.3, 0.12, np.clip(nrm @ C, 0, 1))
    put_attrs("chin", w, None, np.tile([0.5, 0.5, 0.0], (N, 1)))
    REFS.append(["chin"])
PAINT = list(angles) + [r[0] for r in REFS]

# bake UV atlas
bake_uv = me.uv_layers.new(name="bake")
me.uv_layers.active = bake_uv
bpy.context.view_layer.objects.active = fox; fox.select_set(True)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004)
bpy.ops.object.mode_set(mode="OBJECT")

# projection material
mat = bpy.data.materials.new("proj"); mat.use_nodes = True
nt = mat.node_tree; nd = nt.nodes; lk = nt.links
for x in list(nd):
    nd.remove(x)
def node(t, **kw):
    n = nd.new(t)
    for k, val in kw.items():
        setattr(n, k, val)
    return n
sum_c = sum_w = None
for i, v in enumerate(PAINT):
    uvn = node("ShaderNodeAttribute", attribute_name="p_" + v, attribute_type="GEOMETRY")
    tex = node("ShaderNodeTexImage", image=frames[SRCV[v][0]][0], extension="CLIP", interpolation="Cubic")
    lk.new(uvn.outputs["Vector"], tex.inputs[0])
    at = node("ShaderNodeAttribute", attribute_name="w_" + v, attribute_type="GEOMETRY")
    wm = node("ShaderNodeMath", operation="MULTIPLY"); lk.new(at.outputs["Fac"], wm.inputs[0]); lk.new(tex.outputs["Alpha"], wm.inputs[1])
    cm = node("ShaderNodeVectorMath", operation="SCALE"); lk.new(tex.outputs["Color"], cm.inputs[0]); lk.new(wm.outputs[0], cm.inputs["Scale"])
    if sum_c is None:
        sum_c, sum_w = cm, wm
    else:
        a = node("ShaderNodeVectorMath", operation="ADD"); lk.new(sum_c.outputs[0], a.inputs[0]); lk.new(cm.outputs[0], a.inputs[1]); sum_c = a
        b = node("ShaderNodeMath", operation="ADD"); lk.new(sum_w.outputs[0], b.inputs[0]); lk.new(wm.outputs[0], b.inputs[1]); sum_w = b
mxw = node("ShaderNodeMath", operation="MAXIMUM"); lk.new(sum_w.outputs[0], mxw.inputs[0]); mxw.inputs[1].default_value = 1e-4
div = node("ShaderNodeVectorMath", operation="DIVIDE"); lk.new(sum_c.outputs[0], div.inputs[0]); lk.new(mxw.outputs[0], div.inputs[1])
fac = node("ShaderNodeMath", operation="MULTIPLY", use_clamp=True); lk.new(sum_w.outputs[0], fac.inputs[0]); fac.inputs[1].default_value = 5000.0
mix = node("ShaderNodeMix", data_type="RGBA"); mix.inputs["A"].default_value = (0.16, 0.33, 0.62, 1)
lk.new(fac.outputs[0], mix.inputs["Factor"]); lk.new(div.outputs[0], mix.inputs["B"])
em = node("ShaderNodeEmission"); lk.new(mix.outputs["Result"], em.inputs[0])
outn = node("ShaderNodeOutputMaterial"); lk.new(em.outputs[0], outn.inputs[0])
# weight-coverage output for inpainting
covimg = bpy.data.images.new("cov", 2048, 2048, alpha=False, float_buffer=False)
bakeimg = bpy.data.images.new("bluefox_tex", 2048, 2048, alpha=False)
bt = node("ShaderNodeTexImage", image=bakeimg); bt.select = True; nd.active = bt
me.materials.clear(); me.materials.append(mat)

scn = bpy.context.scene
scn.render.engine = "CYCLES"; scn.cycles.samples = 4; scn.cycles.device = "CPU"
scn.render.bake.margin = 24
bpy.ops.object.bake(type="EMIT", uv_layer="bake")
bakeimg.filepath_raw = os.path.join(OUT, "bluefox_tex.png"); bakeimg.file_format = "PNG"; bakeimg.save()
# coverage map
lk.new(fac.outputs[0], em.inputs[0])
bt.image = covimg
bpy.ops.object.bake(type="EMIT", uv_layer="bake")
covimg.filepath_raw = os.path.join(OUT, "coverage.png"); covimg.file_format = "PNG"; covimg.save()
print("BAKED")

# ---------------- 5b. one texture per filmed angle ----------------
# each texture = the global one, with the head repainted from that frame;
# the page blends them by how close the head is to each filmed angle, so at
# a filmed angle the fox looks exactly like that frame of the video
VIEWIMG = {}
VIEW_RES = int(os.environ.get("VIEW_RES", 2048))
for v in angles:
    if v == "centro" or TURN:
        continue
    vm = bpy.data.materials.new("view_" + v); vm.use_nodes = True
    vt = vm.node_tree; [vt.nodes.remove(x) for x in list(vt.nodes)]
    g_uv = vt.nodes.new("ShaderNodeUVMap"); g_uv.uv_map = "bake"
    g_tex = vt.nodes.new("ShaderNodeTexImage"); g_tex.image = bakeimg
    vt.links.new(g_uv.outputs[0], g_tex.inputs[0])
    p_at = vt.nodes.new("ShaderNodeAttribute"); p_at.attribute_name = "p_" + v; p_at.attribute_type = "GEOMETRY"
    f_tex = vt.nodes.new("ShaderNodeTexImage"); f_tex.image = frames[SRCV[v][0]][0]; f_tex.extension = "CLIP"; f_tex.interpolation = "Cubic"
    vt.links.new(p_at.outputs["Vector"], f_tex.inputs[0])
    o_at = vt.nodes.new("ShaderNodeAttribute"); o_at.attribute_name = "o_" + v; o_at.attribute_type = "GEOMETRY"
    mul = vt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.use_clamp = True
    vt.links.new(o_at.outputs["Fac"], mul.inputs[0]); vt.links.new(f_tex.outputs["Alpha"], mul.inputs[1])
    mx = vt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
    vt.links.new(mul.outputs[0], mx.inputs["Factor"]); vt.links.new(g_tex.outputs["Color"], mx.inputs["A"]); vt.links.new(f_tex.outputs["Color"], mx.inputs["B"])
    e_ = vt.nodes.new("ShaderNodeEmission"); vt.links.new(mx.outputs["Result"], e_.inputs[0])
    o_ = vt.nodes.new("ShaderNodeOutputMaterial"); vt.links.new(e_.outputs[0], o_.inputs[0])
    img = bpy.data.images.new("tex_" + v, VIEW_RES, VIEW_RES, alpha=False)
    bn = vt.nodes.new("ShaderNodeTexImage"); bn.image = img; bn.select = True; vt.nodes.active = bn
    me.materials.clear(); me.materials.append(vm)
    bpy.ops.object.bake(type="EMIT", uv_layer="bake")
    img.filepath_raw = os.path.join(OUT, "tex_%s.webp" % v); img.file_format = "WEBP"
    scn.render.image_settings.quality = 88
    img.save()
    VIEWIMG[v] = img
    print("VIEW TEX", v, os.path.getsize(img.filepath_raw))

# ---------------- 6. final material, rig, export ----------------
for x in list(me.uv_layers):
    if x.name != "bake":
        me.uv_layers.remove(x)
for r_ in REFS:
    me.attributes.remove(me.attributes["w_" + r_[0]]); me.attributes.remove(me.attributes["p_" + r_[0]])
for v in angles:
    if v != "centro":
        me.attributes.remove(me.attributes["o_" + v])
    me.attributes.remove(me.attributes["w_" + v])
    me.attributes.remove(me.attributes["p_" + v])
fm = bpy.data.materials.new("BlueFox"); fm.use_nodes = True
bsdf = fm.node_tree.nodes["Principled BSDF"]
ti = fm.node_tree.nodes.new("ShaderNodeTexImage"); ti.image = bakeimg
fm.node_tree.links.new(ti.outputs["Color"], bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value = 0.9
me.materials.clear(); me.materials.append(fm)

arm_data = bpy.data.armatures.new("FoxRig")
arm = bpy.data.objects.new("FoxRig", arm_data); scn.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
for o in scn.objects:
    o.select_set(o == arm)
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones
root = eb.new("root"); root.head = (X0, c_chest[1], 0); root.tail = (X0, c_chest[1], 0.2)
spine = eb.new("spine"); spine.head = root.tail; spine.tail = tuple(P_NECK); spine.parent = root
neck = eb.new("neck"); neck.head = tuple(P_NECK); neck.tail = tuple(P_HEAD); neck.parent = spine; neck.use_connect = True
head = eb.new("head"); head.head = tuple(P_HEAD); head.tail = (X0, c_head[1], 0.95); head.parent = neck; head.use_connect = True
bpy.ops.object.mode_set(mode="OBJECT")
for nme, wv in (("spine", W_SPINE), ("neck", W_NECK), ("head", W_HEAD)):
    g = fox.vertex_groups.new(name=nme)
    for i in np.nonzero(wv > 1e-4)[0]:
        g.add([int(i)], float(wv[i]), "REPLACE")
mod = fox.modifiers.new("Armature", "ARMATURE"); mod.object = arm
fox.parent = arm
report["angles_deg"] = {v: [round(math.degrees(a), 1) for a in yp] for v, yp in angles.items()}
report["neck_share"] = NECK_SHARE
report["view_textures"] = {v: "tex_%s.webp" % v for v in VIEWIMG}
json.dump(report, open(os.path.join(OUT, "fit.json"), "w"), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "bluefox.blend"))
for o in scn.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "bluefox.glb"), export_format="GLB", use_selection=True,
                          export_skins=True, export_animations=False, export_yup=True,
                          export_image_format="WEBP", export_image_quality=88)
print("EXPORTED", os.path.getsize(os.path.join(OUT, "bluefox.glb")))

# ---------------- 7. compare renders: 3D pose vs video frame ----------------
if os.environ.get("NO_COMPARE") != "1":
    cmp_dir = os.path.join(OUT, "cmp"); os.makedirs(cmp_dir, exist_ok=True)
    dup_me = bpy.data.meshes.new("cmp"); 
    dup_me.from_pydata([tuple(x) for x in co], [], polys)
    uvd = dup_me.uv_layers.new(name="bake")
    src_uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers["bake"].data.foreach_get("uv", src_uv)
    uvd.data.foreach_set("uv", src_uv)
    dup = bpy.data.objects.new("cmp", dup_me); scn.collection.objects.link(dup)
    em_m = bpy.data.materials.new("cmp_em"); em_m.use_nodes = True
    ent = em_m.node_tree; [ent.nodes.remove(x) for x in list(ent.nodes)]
    t = ent.nodes.new("ShaderNodeTexImage"); t.image = bakeimg
    e = ent.nodes.new("ShaderNodeEmission"); o = ent.nodes.new("ShaderNodeOutputMaterial")
    ent.links.new(t.outputs[0], e.inputs[0]); ent.links.new(e.outputs[0], o.inputs[0])
    dup_me.materials.append(em_m)
    for pl in dup_me.polygons:
        pl.use_smooth = True
    fox.hide_render = True; arm.hide_render = True
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); scn.collection.objects.link(cam)
    cam.data.type = "ORTHO"; cam.data.ortho_scale = H / A
    cam.location = ((W / 2 - BX) / A, -5, (BZ - H / 2) / A); cam.rotation_euler = (math.pi / 2, 0, 0)
    scn.camera = cam
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            scn.render.engine = eng; break
        except TypeError:
            pass
    scn.render.resolution_x, scn.render.resolution_y = W, H
    scn.render.film_transparent = True
    scn.view_settings.view_transform = "Standard"
    for v, (yaw, pitch, roll) in angles.items():
        p, _ = pose(yaw, pitch, roll)
        t.image = VIEWIMG.get(v, bakeimg)
        dup_me.vertices.foreach_set("co", p.astype(np.float32).ravel()); dup_me.update()
        scn.render.filepath = os.path.join(cmp_dir, v + ".png")
        bpy.ops.render.render(write_still=True)
    print("COMPARE DONE")
