# Local Hunyuan3D-2 shape generation (shape only).
# usage: hy3d-venv/Scripts/python.exe hy3d_local.py IMG_RGBA OUTDIR seed[,seed...] [octree] [steps] [model_sub]
import sys, os, time
SRC = r"D:\Openbot\programador-apps\hy3d-src"
os.environ.setdefault("HY3DGEN_MODELS", r"D:\Openbot\programador-apps\hy3d-models")
sys.path.insert(0, os.path.abspath(SRC))
import torch
from PIL import Image
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FloaterRemover, DegenerateFaceRemover

img_p, out = sys.argv[1], sys.argv[2]
seeds = [int(s) for s in sys.argv[3].split(",")]
octree = int(sys.argv[4]) if len(sys.argv) > 4 else 320
steps = int(sys.argv[5]) if len(sys.argv) > 5 else 50
sub = sys.argv[6] if len(sys.argv) > 6 else "hunyuan3d-dit-v2-0"
os.makedirs(out, exist_ok=True)

pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained("tencent/Hunyuan3D-2", subfolder=sub)
img = Image.open(img_p).convert("RGBA")
for s in seeds:
    t = time.time()
    g = torch.Generator(device="cuda").manual_seed(s)
    mesh = pipe(image=img, num_inference_steps=steps, octree_resolution=octree,
                num_chunks=20000, generator=g, output_type="trimesh")[0]
    mesh = FloaterRemover()(mesh)
    mesh = DegenerateFaceRemover()(mesh)
    p = os.path.join(out, f"hy_{s}.glb")
    mesh.export(p)
    print("DONE", s, len(mesh.faces), round(time.time() - t, 1), "s", p, flush=True)
