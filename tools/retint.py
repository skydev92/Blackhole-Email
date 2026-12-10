import json
import math
import re
import sys


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def linear_to_srgb(c):
    c = max(0.0, min(1.0, c))
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def hex_to_oklch(h):
    r, g, b = (srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (x ** (1 / 3) for x in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    b2 = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(a, b2), math.degrees(math.atan2(b2, a)) % 360


def oklch_to_hex(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076998810 * s
    return "".join(f"{round(linear_to_srgb(x) * 255):02x}" for x in (r, g, bb))


def retint(h, source, target):
    L, C, H = hex_to_oklch(h)
    _, sc, _ = hex_to_oklch(source)
    _, tc, th = hex_to_oklch(target)
    return oklch_to_hex(L, C * tc / sc, th)


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "list":
        text = open(sys.argv[2]).read()
        for h in sorted(set(x.lower() for x in re.findall(r"#([0-9a-fA-F]{6})(?:[0-9a-fA-F]{2})?\b", text))):
            L, C, H = hex_to_oklch(h)
            print(f"#{h}  L={L:.3f} C={C:.3f} H={H:5.1f}")
    elif mode == "map":
        source, target = sys.argv[2], sys.argv[3]
        print(json.dumps({h: retint(h, source, target) for h in sys.argv[4:]}, indent=1))
