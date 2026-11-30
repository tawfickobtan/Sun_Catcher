"""Builds the flat minimal Sun Catcher logo: python3 build_flat.py > vN-flat.svg"""
import math

SIZE = 1024
CX, CY = 512, 512

BG = "#FBF7F0"
HAND = "#0B3D5C"
DISC = "#FDB52A"
RAYS = "#F68A0A"

DISC_R = 140
RAY_COUNT = 12
RAY_START = 120
RAY_END = 228
RAY_BASE_HALF = 22
RAY_WAVE = 10

HAND_SCALE = 1.3
HAND_SHIFT = (-121, -114)


def fmt(points):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in points)


def ray(angle):
    ux, uy = math.cos(angle), math.sin(angle)
    nx, ny = -uy, ux
    left, right = [], []
    steps = 24
    for i in range(steps + 1):
        t = i / steps
        r = RAY_START + t * (RAY_END - RAY_START)
        wave = RAY_WAVE * math.sin(1.7 * math.pi * t)
        half = RAY_BASE_HALF * (1 - t) ** 0.85 + 1.5
        px, py = CX + ux * r, CY + uy * r
        left.append((px + nx * (wave + half), py + ny * (wave + half)))
        right.append((px + nx * (wave - half), py + ny * (wave - half)))
    return f'<polygon points="{fmt(left + right[::-1])}"/>'


def finger(base, angle_deg, length, w_base, w_tip, curl):
    a = math.radians(angle_deg)
    ux, uy = math.cos(a), math.sin(a)
    nx, ny = -uy, ux
    left, right = [], []
    steps = 20
    for i in range(steps + 1):
        t = i / steps
        bend = curl * t * t
        px = base[0] + ux * length * t + nx * bend
        py = base[1] + uy * length * t + ny * bend
        half = (w_base + (w_tip - w_base) * t) / 2
        left.append((px - nx * half, py - ny * half))
        right.append((px + nx * half, py + ny * half))
    tip = left[-1], right[-1]
    tx, ty = (tip[0][0] + tip[1][0]) / 2, (tip[0][1] + tip[1][1]) / 2
    cap = []
    for i in range(1, 8):
        phi = math.pi * i / 8
        hx = -nx * math.cos(phi) + ux * math.sin(phi)
        hy = -ny * math.cos(phi) + uy * math.sin(phi)
        cap.append((tx + hx * w_tip / 2, ty + hy * w_tip / 2))
    return f'<polygon points="{fmt(left + cap + right[::-1])}"/>'


ARM = (
    "M -60 668 "
    "C 40 606, 128 548, 182 500 "
    "C 205 470, 225 446, 240 436 "
    "L 266 424 "
    "Q 282 418, 292 406 "
    "L 306 450 "
    "L 302 540 "
    "L 279 561 "
    "C 266 572, 252 582, 236 590 "
    "C 180 626, 100 694, 30 766 "
    "L -60 820 Z"
)

FINGERS = [
    # base, angle, length, base width, tip width, curl
    ((296, 425), -13, 108, 40, 29, 10),
    ((302, 465), -2, 104, 42, 30, 12),
    ((296, 505), 9, 96, 39, 28, 12),
    ((285, 545), 20, 82, 34, 24, 10),
]

THUMB = ((252, 454), -70, 88, 46, 30, 6)


def build():
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" width="{SIZE}" height="{SIZE}">',
        f'  <rect width="{SIZE}" height="{SIZE}" fill="{BG}"/>',
        f'  <g fill="{HAND}" transform="translate({HAND_SHIFT[0]} {HAND_SHIFT[1]}) scale({HAND_SCALE})">',
        f'    <path d="{ARM}"/>',
    ]
    out += [f"    {finger(*f)}" for f in FINGERS]
    out.append(f"    {finger(*THUMB)}")
    out.append("  </g>")
    out.append(f'  <g fill="{RAYS}">')
    offset = math.pi / RAY_COUNT
    out += [f"    {ray(offset + 2 * math.pi * i / RAY_COUNT)}" for i in range(RAY_COUNT)]
    out.append("  </g>")
    out.append(f'  <circle cx="{CX}" cy="{CY}" r="{DISC_R}" fill="{DISC}"/>')
    out.append("</svg>")
    return "\n".join(out)


if __name__ == "__main__":
    print(build())
