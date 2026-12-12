#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
智能扩展画布（rules #88，v6.15）

能力：把商品图/封面图按目标比例扩展画布（背景同色/主色填充，复杂背景用模糊填充），
等比例 contain 缩放、不裁剪，商品主体永不被切。

用法：
  python extend-canvas.py --input=<url|file> --target-ratio=2.5 --min-width=1400 --min-height=560 \
      --orient=landscape --out=out.webp [--quality=82]
  orient=landscape 时 width/height = target_ratio；orient=portrait 时 height/width = target_ratio。

背景策略（v6.30.1）：
  1) 最外 1-2px 边框 + 边缘条带容差众数（//4 桶内真实均值色）占比>=0.35 -> 精确色纯色填充（纯白=255）
  2) 全图细桶（//4）主色占比>0.35 -> 桶内真实均值色填充
  3) 复杂背景 -> 源图拉伸+高斯模糊作底（无接缝），清晰源图居中叠上
"""
import argparse
import io
import os
import statistics
import sys
import urllib.request

from PIL import Image, ImageFilter


def load_image(src):
    if str(src).startswith('http://') or str(src).startswith('https://'):
        req = urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0'})
        data = urllib.request.urlopen(req, timeout=25).read()
        return Image.open(io.BytesIO(data)).convert('RGB')
    return Image.open(src).convert('RGB')


def _bg_bucket(p, step):
    return (p[0] // step * step, p[1] // step * step, p[2] // step * step)


def _bg_rep(bucket_pixels):
    n = len(bucket_pixels)
    return tuple(int(round(sum(c[i] for c in bucket_pixels) / n)) for i in range(3))


def edge_background(img, step=4):
    """最外 1-2px 边框 + 边缘条带，容差众数；返回 (代表色, 占比) 或 (None, 0.0)"""
    w, h = img.size
    if w < 4 or h < 4:
        return None, 0.0
    strip = max(12, min(w, h) // 24)
    regions = [
        img.crop((0, 0, w, 2)), img.crop((0, h - 2, w, h)),
        img.crop((0, 0, 2, h)), img.crop((w - 2, 0, w, h)),
        img.crop((0, 0, w, strip)), img.crop((0, h - strip, w, h)),
        img.crop((0, 0, strip, h)), img.crop((w - strip, 0, w, h)),
    ]
    buckets = {}
    for r in regions:
        small = r.resize((16, 16))
        for px in small.getdata():
            buckets.setdefault(_bg_bucket(px, step), []).append(px)
    if not buckets:
        return None, 0.0
    total = sum(len(v) for v in buckets.values())
    best = max(buckets.values(), key=len)
    return _bg_rep(best), len(best) / total


def background_analysis(img):
    """返回 (color, mode)：mode in {solid, dominant, complex}
    v6.30.1：背景取『边缘众数精确色（容差 4）』+ 桶内代表色，禁止均值/粗桶导致白底变灰。"""
    bg, share = edge_background(img)
    if bg and share >= 0.35:
        return bg, 'solid'
    small = img.resize((64, 64))
    hist = {}
    for px in small.getdata():
        hist.setdefault(_bg_bucket(px, 4), []).append(px)
    total = sum(len(v) for v in hist.values())
    best = max(hist.values(), key=len)
    if total and len(best) / total > 0.35:
        return _bg_rep(best), 'dominant'
    return None, 'complex'


def extend(img, target_ratio, min_width, min_height, orient):
    w, h = img.size
    if orient == 'landscape':
        ch = max(min_height, 1)
        cw = max(int(round(ch * target_ratio)), min_width)
        ch = max(int(round(cw / target_ratio)), min_height)
        cw = max(int(round(ch * target_ratio)), min_width)
    else:
        cw = max(min_width, 1)
        ch = max(int(round(cw * target_ratio)), min_height)
        cw = max(int(round(ch / target_ratio)), min_width)
        ch = max(int(round(cw * target_ratio)), min_height)
    scale = min(cw / w, ch / h)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    src = img.resize((nw, nh), Image.LANCZOS)
    bg, mode = background_analysis(img)
    canvas = Image.new('RGB', (cw, ch))
    if mode == 'complex':
        filler = img.resize((cw, ch), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
        canvas.paste(filler, (0, 0))
    else:
        canvas.paste(bg, (0, 0, cw, ch))
    canvas.paste(src, ((cw - nw) // 2, (ch - nh) // 2))
    return canvas


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--input', required=True)
    ap.add_argument('--target-ratio', type=float, required=True)
    ap.add_argument('--min-width', type=int, default=0)
    ap.add_argument('--min-height', type=int, default=0)
    ap.add_argument('--orient', choices=['landscape', 'portrait'], default='landscape')
    ap.add_argument('--out', required=True)
    ap.add_argument('--quality', type=int, default=82)
    args = ap.parse_args()
    img = load_image(args.input)
    out = extend(img, args.target_ratio, args.min_width, args.min_height, args.orient)
    ext = os.path.splitext(args.out)[1].lower()
    if ext in ('.jpg', '.jpeg'):
        out = out.convert('RGB')
        out.save(args.out, 'JPEG', quality=args.quality)
    elif ext == '.png':
        out.save(args.out, 'PNG')
    else:
        out.save(args.out, 'WEBP', quality=args.quality)
    print('OK %dx%d mode=%s out=%s' % (out.width, out.height, 'done', args.out))


if __name__ == '__main__':
    main()
