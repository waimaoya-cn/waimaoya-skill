#!/usr/bin/env python3
"""icon-geometry-probe.py — 几何占位图标探针（PNG/WebP）

与 scripts/theme/icon-geometry.js 的判别逻辑对齐（WebP 有损编码额外加"主色占比"容忍）：
  geometric = 单色(量化色<=2 或 主色占比>=0.7) 且 4-连通块数==1 且 无镂空空洞 且 包围盒填充率>=0.6
输出 JSON（单行）到 stdout。
"""
import json
import sys

try:
    from PIL import Image
except Exception as e:
    sys.stderr.write("Pillow unavailable: %s\n" % e)
    sys.exit(3)


def main():
    if len(sys.argv) < 2:
        sys.stderr.write("usage: icon-geometry-probe.py <image_path>\n")
        sys.exit(2)
    path = sys.argv[1]
    try:
        img = Image.open(path)
        img = img.convert("RGBA")
    except Exception as e:
        sys.stderr.write("open failed: %s\n" % e)
        sys.exit(4)
    w, h = img.size
    px = img.load()

    colors = {}
    opaque = 0
    min_x, min_y, max_x, max_y = w, h, -1, -1
    mask = [0] * (w * h)
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 16:
                continue
            idx = y * w + x
            mask[idx] = 1
            q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)
            colors[q + 1] = colors.get(q + 1, 0) + 1
            opaque += 1
            if x < min_x: min_x = x
            if x > max_x: max_x = x
            if y < min_y: min_y = y
            if y > max_y: max_y = y

    if opaque == 0:
        print(json.dumps({
            "width": w, "height": h, "opaqueRatio": 0.0, "bboxFilledRatio": 0.0,
            "distinctColors": 0, "dominantRatio": 0.0,
            "componentCount": 0, "holeCount": 0, "geometric": False,
        }))
        return

    visited = [False] * (w * h)
    component_count = 0
    for y in range(h):
        for x in range(w):
            i = y * w + x
            if not mask[i] or visited[i]:
                continue
            component_count += 1
            stack = [i]
            visited[i] = True
            while stack:
                cur = stack.pop()
                cx = cur % w
                cy = cur // w
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        ni = ny * w + nx
                        if mask[ni] and not visited[ni]:
                            visited[ni] = True
                            stack.append(ni)

    hole_visited = [False] * (w * h)
    stack = []
    for x in range(w):
        for y in (0, h - 1):
            i = y * w + x
            if not mask[i] and not hole_visited[i]:
                hole_visited[i] = True
                stack.append(i)
    for y in range(h):
        for x in (0, w - 1):
            i = y * w + x
            if not mask[i] and not hole_visited[i]:
                hole_visited[i] = True
                stack.append(i)
    while stack:
        cur = stack.pop()
        cx = cur % w
        cy = cur // w
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                ni = ny * w + nx
                if not mask[ni] and not hole_visited[ni]:
                    hole_visited[ni] = True
                    stack.append(ni)
    hole_count = 0
    for y in range(h):
        for x in range(w):
            i = y * w + x
            if mask[i] or hole_visited[i]:
                continue
            hole_count += 1
            hole_visited[i] = True
            stack = [i]
            while stack:
                cur = stack.pop()
                cx = cur % w
                cy = cur // w
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        ni = ny * w + nx
                        if not mask[ni] and not hole_visited[ni]:
                            hole_visited[ni] = True
                            stack.append(ni)

    bbox_w = max_x - min_x + 1
    bbox_h = max_y - min_y + 1
    bbox_filled = opaque / (bbox_w * bbox_h)
    opaque_ratio = opaque / (w * h)
    distinct = len(colors)
    dominant_ratio = max(colors.values()) / opaque
    solid_color = distinct <= 2 or dominant_ratio >= 0.7
    geometric = solid_color and component_count == 1 and hole_count == 0 and bbox_filled >= 0.6

    print(json.dumps({
        "width": w, "height": h,
        "opaqueRatio": round(opaque_ratio, 6),
        "bboxFilledRatio": round(bbox_filled, 6),
        "distinctColors": distinct,
        "dominantRatio": round(dominant_ratio, 6),
        "componentCount": component_count,
        "holeCount": hole_count,
        "geometric": geometric,
    }))


if __name__ == "__main__":
    main()
