import sys, os, tempfile, importlib.util, json
sys.dont_write_bytecode = True
from PIL import Image
spec = importlib.util.spec_from_file_location("opt", os.path.join(os.path.dirname(__file__), "..", "theme", "optimize-webp.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
root=tempfile.mkdtemp(prefix="waimaoya-webp-test-")
src=os.path.join(root,"alpha.png")
im=Image.new("RGBA",(160,80),(24,62,126,128))
im.putpixel((0,0),(1,2,3,0))
im.save(src)
out=os.path.join(root,"alpha.webp")
r=mod.normalize(src,out,lossless=True)
with Image.open(out) as decoded:
    decoded.load()
    assert decoded.format=="WEBP" and decoded.size==(160,80)
    assert list(decoded.convert("RGBA").getchannel("A").getdata())==list(im.getchannel("A").getdata())
assert r["decoded"] and r["output_sha256"]
small=os.path.join(root,"small.webp")
assert mod.normalize(src,small,80,40)["width"]==80
large=os.path.join(root,"no-upscale.webp")
assert mod.normalize(src,large,800,400)["width"]==160
try:
    mod.normalize(src,out)
    raise AssertionError("must reject evidence overwrite")
except ValueError:
    pass
animated=os.path.join(root,"animated.gif")
Image.new("RGB",(12,12),"red").save(animated,save_all=True,append_images=[Image.new("RGB",(12,12),"blue")],duration=100,loop=0)
try:
    mod.normalize(animated,os.path.join(root,"animation.webp"))
    raise AssertionError("must reject silent first-frame flattening")
except ValueError:
    pass
cover=os.path.join(root,"cover.webp")
cover_report=mod.normalize(src,cover,width=60,height=60)
with Image.open(cover) as decoded:
    assert decoded.size==(60,60) and decoded.format=="WEBP"
assert cover_report["resize_mode"]=="cover" and cover_report["input_sha256"]==r["input_sha256"]
for kw in (dict(width=200,height=60),dict(width=60),dict(width=60,height=60,max_width=80)):
    try:
        mod.normalize(src,os.path.join(root,"invalid.webp"),**kw)
        raise AssertionError("must reject unsafe/ambiguous exact crop")
    except ValueError:
        pass
print(json.dumps({"ok":True,"image_checks":7,"root":root,"checks":["WebP decode and alpha roundtrip","downsize","no upscale","no overwrite","no animation flattening","exact cover decode and source lineage","reject upscaling/mixed/incomplete cover options"]}))
