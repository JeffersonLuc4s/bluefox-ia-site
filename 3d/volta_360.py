# blender -b --factory-startup -P turntable.py -- model.glb out.png
import bpy, sys, math, numpy as np, os
from mathutils import Vector
glb, out = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(glb))
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
for o in meshes:
    for m in o.data.materials:
        nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        src = b.inputs["Base Color"].links[0].from_socket if b.inputs["Base Color"].links else None
        em = nt.nodes.new("ShaderNodeEmission"); outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        if src: nt.links.new(src, em.inputs[0])
        nt.links.new(em.outputs[0], outn.inputs[0])
pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)])
ctr = (lo + hi) / 2; size = max(hi - lo) * 1.1
sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y = 360, 480; sc.render.film_transparent = False
sc.world = bpy.data.worlds.new("w"); sc.world.color = (0.02, 0.6, 0.02)
sc.view_settings.view_transform = "Standard"
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = size
tiles = []
for deg in (0, 45, 90, 135, 180, 225, 270, 315):
    a = math.radians(deg)
    d = Vector((math.sin(a), -math.cos(a), 0.15)).normalized()
    cam.location = ctr + d * 5
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = out + "_%d.png" % deg; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(sc.render.filepath); px = np.array(im.pixels[:]).reshape(480, 360, 4)[::-1]
    tiles.append(px); os.remove(sc.render.filepath)
row = np.concatenate([np.concatenate(tiles[:4], 1), np.concatenate(tiles[4:], 1)], 0)
im = bpy.data.images.new("o", row.shape[1], row.shape[0]); im.pixels.foreach_set(row[::-1].ravel().astype(np.float32))
im.filepath_raw = out; im.file_format = "PNG"; im.save()
