"""BlueFox 3D: generated mesh -> normalised, head rig, GLB.

blender -b --factory-startup -P build_fox.py -- IN.glb OUT_DIR [front_yaw_deg]

- Joins the generated meshes, puts the fox on z=0, height 1.0, facing -Y.
- Armature: root -> spine -> neck -> head. Weights are procedural (height
  bands with smoothstep), which is robust on generated meshes where bone
  heat often fails.
- Exports OUT_DIR/bluefox.glb (skinned) and renders check images.
"""
import bpy, sys, os, math
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
YAW = float(argv[2]) if len(argv) > 2 else 0.0
os.makedirs(OUT, exist_ok=True)

# ---------- clean scene, import ----------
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
# drop empties left from import, keep world transform
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
for o in list(bpy.context.scene.objects):
    if o != fox:
        bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# generated meshes come split and flat: weld and smooth (UVs live on loops, they survive)
print("VERTS before weld", len(fox.data.vertices))
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.object.shade_smooth()
print("VERTS after weld", len(fox.data.vertices))

# ---------- normalise ----------
fox.rotation_euler = (0, 0, math.radians(YAW))
bpy.ops.object.transform_apply(rotation=True)
vs = [v.co for v in fox.data.vertices]
mn = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
mx = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
H = mx.z - mn.z
s = 1.0 / H
fox.location = (-(mn.x + mx.x) / 2 * s, -(mn.y + mx.y) / 2 * s, -mn.z * s)
fox.scale = (s, s, s)
bpy.ops.object.transform_apply(location=True, scale=True)
vs = [v.co for v in fox.data.vertices]
print("BBOX", [round(min(getattr(v, a) for v in vs), 3) for a in "xyz"],
      [round(max(getattr(v, a) for v in vs), 3) for a in "xyz"], "verts", len(vs))

# ---------- landmarks (height fractions read off the reference) ----------
# reference: chin ~0.59 of height, top of head ~1.0 (ears), chest ~0.40
Z_NECK0, Z_NECK1 = 0.50, 0.60      # neck band: weight ramps body->head
def band(z0, z1, ymax=None):
    pts = [v for v in vs if z0 <= v.z <= z1]
    if not pts:
        return Vector((0, 0, (z0 + z1) / 2))
    return Vector((sum(p.x for p in pts) / len(pts), sum(p.y for p in pts) / len(pts), (z0 + z1) / 2))
c_chest = band(0.36, 0.44)
c_neck = band(0.54, 0.58)
c_head = band(0.70, 0.80)
print("CENTRES chest", c_chest, "neck", c_neck, "head", c_head)

# ---------- armature ----------
arm_data = bpy.data.armatures.new("FoxRig")
arm = bpy.data.objects.new("FoxRig", arm_data)
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
for o in bpy.context.scene.objects:
    o.select_set(o == arm)
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones
root = eb.new("root"); root.head = (0, c_chest.y, 0.0); root.tail = (0, c_chest.y, 0.2)
spine = eb.new("spine"); spine.head = root.tail; spine.tail = (0, c_chest.y, 0.46); spine.parent = root
neck = eb.new("neck"); neck.head = spine.tail; neck.tail = (0, c_neck.y, Z_NECK1); neck.parent = spine; neck.use_connect = True
head = eb.new("head"); head.head = neck.tail; head.tail = (0, c_head.y, 0.95); head.parent = neck; head.use_connect = True
bpy.ops.object.mode_set(mode="OBJECT")

# ---------- procedural weights ----------
def smooth(e0, e1, x):
    t = min(1.0, max(0.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)
groups = {n: fox.vertex_groups.new(name=n) for n in ("spine", "neck", "head")}
for v in fox.data.vertices:
    z = v.co.z
    w_head = smooth(Z_NECK0 - 0.02, Z_NECK1 + 0.02, z)
    w_neck = smooth(0.38, Z_NECK0, z) * (1 - w_head)
    w_spine = 1 - w_head - w_neck
    for n, w in (("spine", w_spine), ("neck", w_neck), ("head", w_head)):
        if w > 1e-4:
            groups[n].add([v.index], w, "REPLACE")
mod = fox.modifiers.new("Armature", "ARMATURE"); mod.object = arm
fox.parent = arm

# ---------- save .blend + GLB ----------
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "bluefox.blend"))
for o in bpy.context.scene.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "bluefox.glb"), export_format="GLB",
                          use_selection=True, export_skins=True, export_animations=False,
                          export_yup=True, export_apply=False)
print("EXPORTED", os.path.getsize(os.path.join(OUT, "bluefox.glb")))

# ---------- check renders ----------
scn = bpy.context.scene
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scn.render.engine = eng; break
    except TypeError:
        pass
scn.render.resolution_x = scn.render.resolution_y = 640
scn.render.film_transparent = False
world = bpy.data.worlds.new("W"); scn.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.92, 0.94, 0.97, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 1.4
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.0; sun.rotation_euler = (math.radians(50), 0, math.radians(-30))
scn.collection.objects.link(sun)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); scn.collection.objects.link(cam)
cam.data.lens = 50; scn.camera = cam

def shoot(name, az, el=8, d=1.9, pose=None):
    pb = arm.pose.bones["head"]
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = pose or (0, 0, 0)
    a, e = math.radians(az), math.radians(el)
    tgt = Vector((0, 0, 0.52))
    cam.location = tgt + Vector((d * math.sin(a) * math.cos(e), -d * math.cos(a) * math.cos(e), d * math.sin(e)))
    cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
    scn.render.filepath = os.path.join(OUT, name + ".png")
    bpy.ops.render.render(write_still=True)

shoot("v_front", 0); shoot("v_side", 90); shoot("v_back", 180); shoot("v_34", 35)
# head bone local axes: Y along bone (up), so turn = Y, nod = X
shoot("p_left", 0, pose=(0, math.radians(35), 0))
shoot("p_right", 0, pose=(0, math.radians(-35), 0))
shoot("p_up", 0, pose=(math.radians(-25), 0, 0))
shoot("p_down", 0, pose=(math.radians(25), 0, 0))
print("DONE")
