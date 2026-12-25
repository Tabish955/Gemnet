#!/usr/bin/env python3
"""
Gemnet brand asset pipeline.
Source: genuine logo from Gemnet's own portals (crm.ges.net.pk / users.ges.net.pk),
saved here as source-web-logo.png (500x126).
Run from the repository root:  python3 brand-research/build_assets.py

Generates into public/:
- gemnet-logo.png        (original, navy text — for light backgrounds)
- gemnet-logo-white.png  (knockout white — for dark backgrounds)
- gemnet-mark.png        (the "G" signal mark, square, transparent)
- favicon.ico, favicon-*.png, apple-touch-icon.png, icon-192.png, icon-512.png
- og-image.png           (1200x630 social banner)
"""
from PIL import Image, ImageDraw, ImageOps
import os

SRC = "brand-research/source-web-logo.png"
OUT = "public"
os.makedirs(OUT, exist_ok=True)

logo = Image.open(SRC).convert("RGBA")
print("source:", logo.size)

# ------------------------------------------------------------------
# 1. Header logo (as-is, trimmed) for light backgrounds
# ------------------------------------------------------------------
bbox = logo.getbbox()
logo_trim = logo.crop(bbox)
logo_trim.save(f"{OUT}/gemnet-logo.png")
print("logo:", logo_trim.size)

# ------------------------------------------------------------------
# 2. White knockout version for dark backgrounds
#    navy pixels -> white; cyan accent pixels stay cyan
# ------------------------------------------------------------------
white = logo_trim.copy()
px = white.load()
for y in range(white.height):
    for x in range(white.width):
        r, g, b, a = px[x, y]
        if a == 0:
            continue
        # cyan detection: green+blue dominant over red
        is_cyan = b > 150 and g > 120 and r < 120
        if not is_cyan:
            px[x, y] = (255, 255, 255, a)
white.save(f"{OUT}/gemnet-logo-white.png")
print("white logo done")

# ------------------------------------------------------------------
# 3. Isolate the circular "G" signal mark (left part of the logo)
#    Column-density analysis shows the mark occupies columns 0..101
#    (arcs at 1-39, G circle at 45-101), text starts at 123.
# ------------------------------------------------------------------
alpha = logo_trim.split()[3]
w, h = alpha.size
col_density = [sum(alpha.getpixel((x, y)) > 40 for y in range(h)) for x in range(w)]
# find first LARGE gap (>=10 empty columns) — the mark/text boundary
gap_start, gap_len = None, 0
split_x = w
for x in range(10, w):
    if col_density[x] == 0:
        if gap_start is None:
            gap_start = x
        gap_len += 1
        if gap_len >= 10:
            split_x = gap_start
            break
    else:
        gap_start, gap_len = None, 0
mark = logo_trim.crop((0, 0, split_x, h))
mbox = mark.getbbox()
mark = mark.crop(mbox)
mark.save(f"{OUT}/gemnet-mark.png")
print("mark:", mark.size, "split at", split_x)

# ------------------------------------------------------------------
# 4. Favicon + icons: mark centered on a navy rounded square
# ------------------------------------------------------------------
NAVY = (11, 20, 86, 255)        # #0B1456 — brand navy
CYAN = (0, 208, 240, 255)       # #00D0F0 — brand cyan

def make_icon(size: int, rounded=True) -> Image.Image:
    icon = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(icon)
    radius = int(size * 0.22) if rounded else 0
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=NAVY)
    # white version of the mark
    wm = mark.copy()
    p = wm.load()
    for yy in range(wm.height):
        for xx in range(wm.width):
            r, g, b, a = p[xx, yy]
            if a == 0:
                continue
            if b > 150 and g > 120 and r < 120:
                continue  # keep cyan arcs
            p[xx, yy] = (255, 255, 255, a)
    inner = int(size * 0.68)
    wm.thumbnail((inner, inner), Image.LANCZOS)
    icon.alpha_composite(wm, ((size - wm.width) // 2, (size - wm.height) // 2))
    return icon

# square (non-rounded) sources for .ico — ICO doesn't blend rounded corners well
icon_sq_32 = make_icon(32, rounded=False)
icon_sq_16 = make_icon(16, rounded=False)
icon_sq_48 = make_icon(48, rounded=False)
icon_sq_32.save(f"{OUT}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
make_icon(64, rounded=False).save(f"{OUT}/favicon-64.png")
icon_sq_32.save(f"{OUT}/favicon-32.png")
icon_sq_16.save(f"{OUT}/favicon-16.png")
make_icon(180).save(f"{OUT}/apple-touch-icon.png")
make_icon(192).save(f"{OUT}/icon-192.png")
make_icon(512).save(f"{OUT}/icon-512.png")
print("icons done")

# ------------------------------------------------------------------
# 5. OG image 1200x630 — navy gradient, logo, headline
# ------------------------------------------------------------------
from PIL import ImageFont
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

og = Image.new("RGB", (1200, 630), (6, 10, 42))
d = ImageDraw.Draw(og)
# vertical gradient navy -> deeper navy
for y in range(630):
    t = y / 630
    r = int(13 + (1 - t) * 4)
    g = int(20 + (1 - t) * 8)
    b = int(86 + (1 - t) * 44)
    d.line([(0, y), (1200, y)], fill=(r, g, b))
# subtle radial cyan glow top-left & bottom-right
glow = Image.new("RGBA", (1200, 630), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([-300, -300, 500, 500], fill=(0, 208, 240, 28))
gd.ellipse([800, 330, 1500, 1030], fill=(30, 80, 220, 40))
og = Image.alpha_composite(og.convert("RGBA"), glow).convert("RGB")
d = ImageDraw.Draw(og)

# center the white logo
lw = 560
logo_big = white.copy()
ratio = lw / logo_big.width
logo_big = logo_big.resize((lw, int(logo_big.height * ratio)), Image.LANCZOS)
og.paste(logo_big, ((1200 - lw) // 2, 150), logo_big)

f_tag = ImageFont.truetype(FONT_BOLD, 44)
f_sub = ImageFont.truetype(FONT_BOLD, 26)
tagline = "INTERNET SPEED TEST"
tb = d.textbbox((0, 0), tagline, font=f_tag)
d.text(((1200 - (tb[2] - tb[0])) // 2, 330), tagline, font=f_tag, fill=(255, 255, 255))
sub = "Accurate Download / Upload / Ping / Jitter Measurements"
sb = d.textbbox((0, 0), sub, font=f_sub)
d.text(((1200 - (sb[2] - sb[0])) // 2, 405), sub, font=f_sub, fill=(0, 208, 240))
# accent line
d.rounded_rectangle([(1200 - 140) // 2, 470, (1200 + 140) // 2, 478], radius=4, fill=(0, 208, 240))
foot = "Powered by Cloudflare's global edge network"
f_foot = ImageFont.truetype(FONT_BOLD, 22)
fb = d.textbbox((0, 0), foot, font=f_foot)
d.text(((1200 - (fb[2] - fb[0])) // 2, 510), foot, font=f_foot, fill=(150, 165, 220))
og.save(f"{OUT}/og-image.png", optimize=True)
print("og-image done")

print("\nAll assets written to", OUT)
