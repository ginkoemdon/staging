#!/usr/bin/env python3
"""Compose prototype card covers from REAL screenshots + measured Webflow logo scale.

v3 (Dec 2, 2026, Ginko): the v2 code-drawn UI mockups looked like a rookie
UI designer made them. Covers now use REAL screenshots of the actual
prototypes, with the logo lockup matched to Ginko's Webflow portfolio
covers, measured from the real files:

  Clubhouse cover (1080x810): logo lockup 218px wide = 20.2% of cover
    width, 33px tall = 4.1% of cover height, left pad 5.0%, top pad 6.8%.
  Shopify cover (1080x810): full lockup (bag + wordmark) 217px = 20.1%
    of width, 53px = 6.5% of height, left pad 5.1%, top pad 7.7%.
  Office of the Auditor General cover (1080x810): long name stacks into
    3 small lines, lockup 173px = 16.0% of width, 74px = 9.1% of height,
    left pad 4.6%, top pad 3.7%.

Rules applied here:
  - Cover 1600x1200 (4:3, matching Ginko's Webflow portfolio covers,
    Dec 2 2026 decision — the site's covers were 16:9 before).
  - Logo lockup: left pad 5% (80px), top pad 7% (84px), mark 40px tall,
    lockup height ~40-52px (3.3-4.3% of cover height), lockup width
    <= ~20% of cover width. Long names stack into 2 lines (OAG precedent).
  - No chip behind the logo, except the logo's own tile where the logo
    IS a tile (PEERSPECT) or a small paper tile where the mark needs a
    light ground to read (F2F A1, rough marks) - the tile is mark-sized.
  - Background: soft/blurred gradient (linear base + large blurred
    colour blobs, Gaussian blur), a different pair per card, her palette.
  - The screenshot IS the UI. No hand-drawn UI anywhere. Phone frame for
    phone-first prototypes, browser window frame for desktop ones.
  - Nothing is composed until the real screenshots exist in screenshots/.

Stages:
  python3 compose_covers.py backgrounds   - render the 11 gradient backgrounds
  python3 compose_covers.py lockups       - render the logo lockups
  python3 compose_covers.py covers        - compose finals (needs screenshots)
  python3 compose_covers.py all           - everything, in order

Finals land in assets/illustrations/<name>.png and stills are copied to
~/workspace/cover-grades/<name>.png for Ginko to grade. Nothing is synced
to any preview tenant from here.
"""

import json
import os
import subprocess
import sys

sys.path.insert(0, "/home/hatch/.local/lib/python3.12/site-packages")

from PIL import Image, ImageDraw, ImageFilter, ImageFont  # noqa: E402

import numpy as np  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))  # repo root (worktree)
ILLU = os.path.join(ROOT, "assets", "illustrations")
COVER_W, COVER_H = 1600, 1200
LOGO_LEFT, LOGO_TOP = 80, 84  # 5% / 7% of cover, from the Webflow measurement
MARK_H = 40

FONTS = {
    "atkinson-bold": os.path.expanduser("~/.fonts/AtkinsonHyperlegible-Bold.ttf"),
    "sora-semibold": os.path.expanduser("~/.fonts/Sora-SemiBold.ttf"),
    "poppins-bold": os.path.expanduser("~/.fonts/Poppins-Bold.ttf"),
    "poppins-regular": os.path.expanduser("~/.fonts/Poppins-Regular.ttf"),
}

GRADES = os.path.expanduser("~/workspace/cover-grades")


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make_gradient(c1, c2, blobs, size=(COVER_W, COVER_H)):
    """Diagonal linear gradient + large soft radial blobs, heavily blurred."""
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = (xx / w * 0.7 + yy / h * 0.7) / 1.4  # diagonal 0..1
    t = np.clip(t, 0, 1)[..., None]
    a = np.array(hex_rgb(c1), dtype=np.float32)
    b = np.array(hex_rgb(c2), dtype=np.float32)
    base = a * (1 - t) + b * t
    img = Image.fromarray(base.astype(np.uint8), "RGB").convert("RGBA")
    for (bx, by, radius, colour, alpha) in blobs:
        blob = Image.new("RGBA", size, (0, 0, 0, 0))
        bd = ImageDraw.Draw(blob)
        bd.ellipse(
            [bx - radius, by - radius, bx + radius, by + radius],
            fill=hex_rgb(colour) + (alpha,),
        )
        blob = blob.filter(ImageFilter.GaussianBlur(radius * 0.55))
        img = Image.alpha_composite(img, blob)
    img = img.filter(ImageFilter.GaussianBlur(18))
    return img.convert("RGB")


def render_svg_to_png(svg_path, out_path, size_px):
    """Render an SVG file to a transparent PNG at size_px (square)."""
    import cairosvg

    cairosvg.svg2png(
        url=svg_path, write_to=out_path, output_width=size_px, output_height=size_px
    )
    return Image.open(out_path).convert("RGBA")


def extract_chip_svg(src_svg, out_svg):
    """Pull the <g class="chip"> group out of a v2 cover SVG into a 64x64 SVG."""
    import xml.etree.ElementTree as ET

    ns = {"svg": "http://www.w3.org/2000/svg"}
    tree = ET.parse(src_svg)
    chip = None
    for el in tree.getroot().iter():
        if el.attrib.get("class") == "chip":
            chip = el
            break
    if chip is None:
        raise ValueError(f"no chip group in {src_svg}")
    inner = ET.tostring(chip, encoding="unicode")
    doc = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        + inner
        + "</svg>"
    )
    with open(out_svg, "w") as f:
        f.write(doc)
    return out_svg


def text_width(draw, text, font, tracking=0):
    w = 0
    for ch in text:
        w += draw.textlength(ch, font=font) + tracking
    return w - tracking if text else 0


def draw_tracked(draw, xy, text, font, fill, tracking=0):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + tracking


def make_lockup(mark_png, lines, font_path, font_size, colour,
                tracking=0, line_height=None, gap=12, mark_h=MARK_H):
    """Small logo lockup: mark left, wordmark right (1-2 lines). Returns RGBA."""
    mark = mark_png.copy()
    mark.thumbnail((mark_h * 4, mark_h * 4), Image.LANCZOS)
    # scale mark to exactly mark_h tall, keep aspect
    mw, mh = mark.size
    scale = mark_h / mh
    mark = mark.resize((round(mw * scale), mark_h), Image.LANCZOS)
    font = ImageFont.truetype(font_path, font_size)
    lh = line_height or round(font_size * 1.22)
    probe = Image.new("RGBA", (10, 10))
    pd = ImageDraw.Draw(probe)
    widths = [text_width(pd, ln, font, tracking) for ln in lines]
    text_w = max(widths)
    text_h = lh * len(lines) - (lh - font_size)
    total_w = mark.size[0] + gap + round(text_w)
    total_h = max(mark_h, text_h)
    lock = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lock)
    lock.alpha_composite(mark, (0, (total_h - mark_h) // 2))
    tx = mark.size[0] + gap
    ty = (total_h - text_h) // 2
    for i, ln in enumerate(lines):
        draw_tracked(ld, (tx, ty + i * lh), ln, font, colour, tracking)
    return lock


def rounded_mask(size, radius):
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return m


def drop_shadow(canvas, box, radius, blur=26, alpha=110, dy=16):
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    x0, y0, x1, y1 = box
    sd.rounded_rectangle(
        [x0, y0 + dy, x1, y1 + dy], radius=radius, fill=(20, 16, 12, alpha)
    )
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh)


def frame_phone(shot, target_h=880, bezel=(29, 43, 40), bezel_w=12, radius=48):
    """Wrap a 390x844 phone screenshot in a thin dark bezel + soft shadow."""
    inner_h = target_h - 2 * bezel_w
    inner_w = round(inner_h * shot.size[0] / shot.size[1])
    outer_w, outer_h = inner_w + 2 * bezel_w, target_h
    shot_r = shot.resize((inner_w, inner_h), Image.LANCZOS)
    frame = Image.new("RGBA", (outer_w + 90, outer_h + 90), (0, 0, 0, 0))
    ox, oy = 45, 45
    drop_shadow(frame, (ox, oy, ox + outer_w, oy + outer_h), radius, dy=18)
    fd = ImageDraw.Draw(frame)
    fd.rounded_rectangle(
        [ox, oy, ox + outer_w - 1, oy + outer_h - 1], radius=radius, fill=bezel + (255,)
    )
    mask = rounded_mask((inner_w, inner_h), radius - bezel_w)
    frame.paste(shot_r, (ox + bezel_w, oy + bezel_w), mask)
    return frame


def frame_browser(shot, target_w=1200, chrome_h=46, radius=20, url=None):
    """Wrap a 1280x800 desktop screenshot in a browser window + soft shadow."""
    inner_w = target_w - 24
    inner_h = round(inner_w * shot.size[1] / shot.size[0])
    outer_w = target_w
    outer_h = inner_h + chrome_h + 12
    shot_r = shot.resize((inner_w, inner_h), Image.LANCZOS)
    frame = Image.new("RGBA", (outer_w + 90, outer_h + 90), (0, 0, 0, 0))
    ox, oy = 45, 45
    drop_shadow(frame, (ox, oy, ox + outer_w, oy + outer_h), radius, dy=18)
    fd = ImageDraw.Draw(frame)
    fd.rounded_rectangle(
        [ox, oy, ox + outer_w - 1, oy + outer_h - 1],
        radius=radius,
        fill=(246, 245, 241, 255),
    )
    # chrome bar: three dots + url pill
    dot_cols = [(226, 108, 0), (242, 193, 78), (47, 93, 62)]
    for i, c in enumerate(dot_cols):
        cx = ox + 26 + i * 26
        fd.ellipse([cx, oy + 17, cx + 13, oy + 30], fill=c)
    if url:
        pill_font = ImageFont.truetype(FONTS["poppins-regular"], 19)
        pill_w = round(fd.textlength(url, font=pill_font)) + 44
        px0 = ox + (outer_w - pill_w) // 2
        fd.rounded_rectangle(
            [px0, oy + 10, px0 + pill_w, oy + 36], radius=13, fill=(227, 224, 216, 255)
        )
        fd.text((px0 + 22, oy + 12), url, font=pill_font, fill=(107, 98, 89))
    mask = rounded_mask((inner_w, inner_h), 12)
    frame.paste(shot_r, (ox + 12, oy + chrome_h), mask)
    # clip the screenshot's bottom corners to the window radius
    win_mask = Image.new("L", frame.size, 0)
    wm = ImageDraw.Draw(win_mask)
    wm.rounded_rectangle(
        [ox, oy, ox + outer_w - 1, oy + outer_h - 1], radius=radius, fill=255
    )
    out = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    out.paste(frame, (0, 0), win_mask)
    return out


def load_manifest():
    with open(os.path.join(HERE, "manifest.json")) as f:
        return json.load(f)


def build_backgrounds(manifest):
    outdir = os.path.join(HERE, "backgrounds")
    os.makedirs(outdir, exist_ok=True)
    for name, cfg in manifest["covers"].items():
        g = cfg["gradient"]
        img = make_gradient(g["c1"], g["c2"], [tuple(b) for b in g["blobs"]])
        img.save(os.path.join(outdir, f"{name}.png"))
        print("background", name)


def build_lockups(manifest):
    outdir = os.path.join(HERE, "lockups")
    os.makedirs(outdir, exist_ok=True)
    tmpdir = os.path.join(HERE, ".tmp-marks")
    os.makedirs(tmpdir, exist_ok=True)
    for name, cfg in manifest["covers"].items():
        lk = cfg["lockup"]
        src = lk["mark"]
        if src.endswith(".svg") and "chip:" in src:
            _, src_file = src.split("chip:", 1)
            chip_svg = os.path.join(tmpdir, f"{name}-mark.svg")
            extract_chip_svg(os.path.join(ILLU, src_file), chip_svg)
            mark = render_svg_to_png(
                chip_svg, os.path.join(tmpdir, f"{name}-mark.png"), 256
            )
        else:
            mark = render_svg_to_png(
                os.path.join(ROOT, src), os.path.join(tmpdir, f"{name}-mark.png"), 256
            )
        lock = make_lockup(
            mark,
            lk["lines"],
            FONTS[lk["font"]],
            lk["size"],
            hex_rgb(lk["colour"]) + (255,),
            tracking=lk.get("tracking", 0),
            line_height=lk.get("line_height"),
        )
        lock.save(os.path.join(outdir, f"{name}.png"))
        print("lockup", name, lock.size)


def compose_cover(name, cfg, manifest):
    shots = os.path.join(HERE, "screenshots")
    bg = Image.open(os.path.join(HERE, "backgrounds", f"{name}.png")).convert("RGBA")
    lock = Image.open(os.path.join(HERE, "lockups", f"{name}.png")).convert("RGBA")
    bg.alpha_composite(lock, (LOGO_LEFT, LOGO_TOP))
    frame_kind = cfg["frame"]
    if frame_kind == "phone":
        shot = Image.open(os.path.join(shots, cfg["shot"])).convert("RGBA")
        dev = frame_phone(shot, target_h=cfg.get("phone_h", 880))
        x = (COVER_W - dev.size[0]) // 2
        y = cfg.get("top", 190)
        bg.alpha_composite(dev, (x, y))
    elif frame_kind == "browser":
        shot = Image.open(os.path.join(shots, cfg["shot"])).convert("RGBA")
        dev = frame_browser(shot, target_w=cfg.get("win_w", 1200), url=cfg.get("url"))
        x = (COVER_W - dev.size[0]) // 2
        y = cfg.get("top", 233)
        bg.alpha_composite(dev, (x, y))
    elif frame_kind == "fan":
        angles = [-11, 0, 11]
        devices = []
        for sname in cfg["shots"]:
            shot = Image.open(os.path.join(shots, sname)).convert("RGBA")
            devices.append(frame_phone(shot, target_h=cfg.get("phone_h", 720)))
        total_w = sum(d.size[0] for d in devices) - 2 * cfg.get("overlap", 60)
        x = (COVER_W - total_w) // 2
        y = cfg.get("top", 270)
        for dev, ang in zip(devices, angles):
            rot = dev.rotate(ang, resample=Image.BICUBIC, expand=True)
            bg.alpha_composite(rot, (x, y))
            x += dev.size[0] - cfg.get("overlap", 60)
    elif frame_kind == "tiles":
        cols = cfg.get("cols", 3)
        tw, th = cfg.get("tile", [420, 263])
        gap = cfg.get("gap", 24)
        tiles = []
        for sname in cfg["shots"]:
            shot = Image.open(os.path.join(shots, sname)).convert("RGBA")
            # centre-crop to tile aspect, then resize
            sw, sh = shot.size
            ta = tw / th
            sa = sw / sh
            if sa > ta:
                nw = round(sh * ta)
                shot = shot.crop(((sw - nw) // 2, 0, (sw + nw) // 2, sh))
            else:
                nh = round(sw / ta)
                shot = shot.crop((0, (sh - nh) // 2, sw, (sh + nh) // 2))
            shot = shot.resize((tw, th), Image.LANCZOS)
            tile = Image.new("RGBA", (tw + 60, th + 60), (0, 0, 0, 0))
            drop_shadow(tile, (30, 30, 30 + tw, 30 + th), 14, blur=16, alpha=90, dy=10)
            td = ImageDraw.Draw(tile)
            td.rounded_rectangle([30, 30, 30 + tw - 1, 30 + th - 1], radius=14,
                                 fill=(255, 255, 255, 255))
            tile.paste(shot, (30, 30), rounded_mask((tw, th), 14))
            tiles.append(tile)
        grid_w = cols * (tw + 60) + (cols - 1) * (gap - 60)
        rows = (len(tiles) + cols - 1) // cols
        grid_h = rows * (th + 60) + (rows - 1) * (gap - 60)
        x0 = (COVER_W - grid_w) // 2
        y0 = cfg.get("top", 340)
        for i, tile in enumerate(tiles):
            r, c = divmod(i, cols)
            bg.alpha_composite(
                tile, (x0 + c * (tw + 60 + gap - 60), y0 + r * (th + 60 + gap - 60))
            )
    elif frame_kind == "depth":
        back = Image.open(os.path.join(shots, cfg["shots"][0])).convert("RGBA")
        front = Image.open(os.path.join(shots, cfg["shots"][1])).convert("RGBA")
        back_dev = frame_browser(back, target_w=cfg.get("win_w", 960), url=cfg.get("url"))
        front_dev = frame_browser(front, target_w=cfg.get("win_w", 960), url=cfg.get("url2"))
        dim = Image.new("RGBA", back_dev.size, (255, 255, 255, 0))
        back_dim = Image.blend(back_dev, dim, 0.45)
        bg.alpha_composite(back_dim, (cfg.get("back_xy", [140, 227])[0],
                                      cfg.get("back_xy", [140, 227])[1]))
        bg.alpha_composite(front_dev, (cfg.get("front_xy", [500, 360])[0],
                                       cfg.get("front_xy", [500, 360])[1]))
    else:
        raise ValueError(f"unknown frame {frame_kind}")
    return bg.convert("RGB")


def build_covers(manifest):
    outdir = os.path.join(HERE, "final")
    os.makedirs(outdir, exist_ok=True)
    os.makedirs(GRADES, exist_ok=True)
    for name, cfg in manifest["covers"].items():
        img = compose_cover(name, cfg, manifest)
        img.save(os.path.join(outdir, f"{name}.png"))
        img.save(os.path.join(GRADES, f"{name}.png"))
        print("cover", name)


def main():
    stage = sys.argv[1] if len(sys.argv) > 1 else "all"
    manifest = load_manifest()
    if stage in ("backgrounds", "all"):
        build_backgrounds(manifest)
    if stage in ("lockups", "all"):
        build_lockups(manifest)
    if stage in ("covers", "all"):
        build_covers(manifest)


if __name__ == "__main__":
    main()
