#!/usr/bin/env python3
"""Quality-first WebP normalization. Original never overwritten; no network or AI generation."""
import argparse, hashlib, io, json, math, os
from PIL import Image, ImageOps, ImageChops, ImageStat
LANCZOS = getattr(Image, 'Resampling', Image).LANCZOS

def digest(data):
    return hashlib.sha256(data).hexdigest()

def normalize(src, dest, max_width=None, max_height=None, target_kb=200, lossless=False, width=None, height=None):
    if os.path.realpath(src) == os.path.realpath(dest):
        raise ValueError("Do not overwrite the source image")
    if not dest.lower().endswith(".webp") or os.path.exists(dest) or os.path.exists(dest + ".json"):
        raise ValueError("Use a new .webp output/checkpoint path; preserve old evidence")
    with open(src, "rb") as input_file:
        source = input_file.read()
    with Image.open(io.BytesIO(source)) as opened:
        if getattr(opened, "n_frames", 1) != 1:
            raise ValueError("Animated input needs an explicit animation-preserving WebP workflow; never flatten silently")
        im = ImageOps.exif_transpose(opened)
        icc = im.info.get("icc_profile")
        has_alpha = im.mode in ("RGBA", "LA") or "transparency" in im.info
        im = im.convert("RGBA" if has_alpha else "RGB")
        original_size = im.size
        if max_width is not None and max_width <= 0 or max_height is not None and max_height <= 0 or target_kb <= 0:
            raise ValueError("Dimensions and target KB must be positive")
        if (width is None) != (height is None):
            raise ValueError("Exact cover requires both --width and --height")
        if width is not None:
            if width <= 0 or height <= 0 or max_width is not None or max_height is not None:
                raise ValueError("Use positive exact dimensions OR max dimensions, not both")
            if width > im.width or height > im.height:
                raise ValueError("Exact cover would upscale; generate a larger original first")
            # Explicit opt-in only; final visual review must confirm the crop preserves the subject.
            im = ImageOps.fit(im, (width, height), method=LANCZOS)
        else:
            im.thumbnail((max_width or im.width, max_height or im.height), LANCZOS)
        # Lossless is appropriate for logos, fine text, diagrams and fragile product details.
        options = [100] if lossless else [80, 85, 90, 95]
        candidates = []
        for quality in options:
            buf = io.BytesIO()
            params = dict(format="WEBP", quality=quality, lossless=lossless, method=6)
            if icc: params["icc_profile"] = icc
            im.save(buf, **params)
            binary = buf.getvalue()
            with Image.open(io.BytesIO(binary)) as decoded:
                decoded.load()
                stat = ImageStat.Stat(ImageChops.difference(im.convert("RGB"), decoded.convert("RGB")))
                mse = sum(x*x for x in stat.rms) / 3
                psnr = 99.0 if mse == 0 else 10 * math.log10(255*255/mse)
                alpha_ok = not has_alpha or ImageChops.difference(im.getchannel("A"), decoded.convert("RGBA").getchannel("A")).getbbox() is None
                if psnr >= 35 and alpha_ok:
                    candidates.append((len(binary), quality, psnr, binary))
        if not candidates:
            buf = io.BytesIO()
            params = dict(format="WEBP", lossless=True, method=6)
            if icc: params["icc_profile"] = icc
            im.save(buf, **params)
            binary = buf.getvalue()
            candidates = [(len(binary), "lossless-fallback", 99.0, binary)]
        size, quality, psnr, binary = min(candidates, key=lambda c:c[0])
        with Image.open(io.BytesIO(binary)) as check:
            check.load()
            if check.format != "WEBP" or check.size != im.size: raise ValueError("Output decode verification failed")
        os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)
        with open(dest, "xb") as output: output.write(binary)
        report = dict(format="WEBP", decoded=True, input_sha256=digest(source), output_sha256=digest(binary),
            input_bytes=len(source), output_bytes=size, width=im.width, height=im.height, original_size=original_size,
            resize_mode="cover" if width is not None else "contain", alpha_preserved=has_alpha, icc_preserved=bool(icc), quality=quality, psnr=psnr,
            target_kb=target_kb, within_size_target=size <= target_kb*1024,
            visual_review_required=True, note="PSNR is only an encoding guard; inspect subject, fine text, edges, alpha and mobile crop before approval. Quality takes precedence over a byte target.")
        with open(dest+".json", "x", encoding="utf-8") as output: json.dump(report, output, ensure_ascii=False, indent=2)
        return report

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--input", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--max-width", type=int)
    p.add_argument("--max-height", type=int)
    p.add_argument("--width", type=int, help="Explicit centered cover crop; pair with --height, never upscale")
    p.add_argument("--height", type=int)
    p.add_argument("--target-kb", type=int, default=200)
    p.add_argument("--lossless", action="store_true")
    a=p.parse_args()
    print(json.dumps(normalize(a.input,a.out,a.max_width,a.max_height,a.target_kb,a.lossless,a.width,a.height),ensure_ascii=False))

if __name__ == "__main__":
    main()
