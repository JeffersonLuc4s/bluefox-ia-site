# Detect nose + eye blobs in the keyed video frames -> ref/video/landmarks.json
# run with the hy3d venv python (needs cv2)
import numpy as np, cv2, json, sys, os
D = sys.argv[1] if len(sys.argv) > 1 else "ref/video/rgba"
res = {}
for v in ["centro", "r", "l", "cima", "baixo", "ur", "ul", "dr", "dl"]:
    a = cv2.imread(os.path.join(D, v + ".png"), cv2.IMREAD_UNCHANGED)
    rgb = a[..., :3].astype(int); al = a[..., 3]
    dark = ((rgb.max(-1) < 70) & (al > 200)).astype(np.uint8); dark[900:] = 0
    er = cv2.erode(dark, np.ones((11, 11), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(er, 8)
    blobs = [(int(st[i][4]), float(cen[i][0]), float(cen[i][1])) for i in range(1, n) if st[i][4] > 20]
    blobs.sort(reverse=True); blobs = blobs[:4]
    big = [b for b in blobs if b[0] > 150]
    nose = max(big, key=lambda b: b[2])
    eyes = [b for b in blobs if b is not nose]
    res[v] = {"nose": nose[1:], "eyes": [e[1:] for e in eyes], "eye_area": [e[0] for e in eyes]}
    print(v, res[v])
json.dump(res, open(os.path.join(D, "..", "landmarks.json"), "w"), indent=1)
