import sys,os
from PIL import Image
d3,out=sys.argv[1],sys.argv[2]
vs=["centro","r","l","cima","baixo","ur","ul","dr","dl"]
tiles=[]
for v in vs:
    a=Image.open(f"{d3}/ref/video/{v}.png").convert("RGB")
    b=Image.open(f"{d3}/{sys.argv[3]}/cmp/{v}.png").convert("RGBA")
    bg=Image.new("RGBA",b.size,(7,241,15,255)); bg.alpha_composite(b); b=bg.convert("RGB")
    t=Image.new("RGB",(a.width*2,a.height)); t.paste(a,(0,0)); t.paste(b,(a.width,0))
    t=t.crop((0,150,t.width,1050)).resize((480,300)); tiles.append(t)
S=Image.new("RGB",(480*3,300*3))
for i,t in enumerate(tiles): S.paste(t,((i%3)*480,(i//3)*300))
S.save(out)
