# Local Hunyuan3D-2mv multi-view shape generation (shape only).
# usage: python hy3d_mv.py MV_DIR(front.png,left.png,back.png) OUTDIR seed[,seed] [octree] [steps]
import sys, os, time
sys.path.insert(0, r"D:\Openbot\programador-apps\hy3d-src")
os.environ.setdefault("HY3DGEN_MODELS", r"D:\Openbot\programador-apps\hy3d-models")
import torch
from PIL import Image
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FloaterRemover, DegenerateFaceRemover

mv, out = sys.argv[1], sys.argv[2]
seeds = [int(s) for s in sys.argv[3].split(",")]
octree = int(sys.argv[4]) if len(sys.argv) > 4 else 380
steps = int(sys.argv[5]) if len(sys.argv) > 5 else 50
os.makedirs(out, exist_ok=True)
imgs = {k: Image.open(os.path.join(mv, k + ".png")).convert("RGBA")
        for k in ("front", "left", "back", "right") if os.path.exists(os.path.join(mv, k + ".png"))}
print("views", list(imgs))
pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
    "tencent/Hunyuan3D-2mv", subfolder="hunyuan3d-dit-v2-mv", variant="fp16")
for s in seeds:
    t = time.time()
    mesh = pipe(image=imgs, num_inference_steps=steps, octree_resolution=octree,
                num_chunks=20000, generator=torch.manual_seed(s), output_type="trimesh")[0]
    mesh = FloaterRemover()(mesh)
    mesh = DegenerateFaceRemover()(mesh)
    p = os.path.join(out, f"mv_{s}.glb")
    mesh.export(p)
    print("DONE", s, len(mesh.faces), round(time.time() - t, 1), "s", p, flush=True)
