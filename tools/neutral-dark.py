"""Rebase the dark theme from its purple-tinted base onto a neutral one.

    python3 tools/neutral-dark.py <from-bg> <to-bg> <css-file> [--write]

Rewrites every hex color in the `.dark{...}` token block of <css-file>:
- surfaces (low lightness, not an ink, no alpha) move by the lightness step
  that takes <from-bg> to <to-bg>, so their order and spacing stay the same;
- inks (`*-foreground`, `*-fg`) keep their lightness;
- colors with an alpha channel keep their lightness.
Any of them that is a purple-tinted neutral (hue 250-320, chroma <= 0.05)
also loses its tint, except calendar category colors (`--cal-*`), whose
hue is the point. Saturated accents keep their hue and chroma.
Without --write it only prints the table.
"""

import re
import sys

from retint import hex_to_oklch, oklch_to_hex

TINT_HUES = (250, 320)
TINT_MAX_CHROMA = 0.05
SURFACE_MAX_L = 0.45


def rebase(name, hex8, shift):
    hex6, alpha = hex8[:6], hex8[6:]
    L, C, H = hex_to_oklch(hex6)
    is_category = name.startswith("--cal-")
    if not is_category and TINT_HUES[0] <= H <= TINT_HUES[1] and C <= TINT_MAX_CHROMA:
        C = 0.0
    is_ink = name.endswith(("-foreground", "-fg"))
    if not is_ink and not alpha and L < SURFACE_MAX_L:
        L += shift
    return oklch_to_hex(L, C, H) + alpha


def main():
    source, target, path = sys.argv[1:4]
    shift = hex_to_oklch(target.lstrip("#"))[0] - hex_to_oklch(source.lstrip("#"))[0]
    css = open(path).read()
    block = re.search(r"\.dark\{color-scheme:dark;[^}]*\}", css)
    if f"--background:{source.lower()};" not in block.group(0):
        sys.exit(f"dark --background is not {source}: already rebased?")

    def replace(token):
        name, hex8 = token.group(1), token.group(2).lower()
        new = rebase(name, hex8, shift)
        if new != hex8:
            print(f"{name:32} #{hex8:9} -> #{new}")
        return f"{name}:#{new}"

    new_block = re.sub(r"(--[\w-]+):#([0-9a-fA-F]{8}|[0-9a-fA-F]{6})\b", replace, block.group(0))
    if "--write" in sys.argv:
        open(path, "w").write(css[: block.start()] + new_block + css[block.end():])


if __name__ == "__main__":
    main()
