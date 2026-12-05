#!/usr/bin/env python3
"""Generate lightweight web derivatives, keeping the approved PNG masters unchanged."""
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1] / 'images' / 'brand' / '2027'
specs = [
    ('vegas-sidekick-logo-pill.png', 'vegas-sidekick-logo-pill-720.webp', 720),
    ('vegas-sidekick-logo-circle.png', 'vegas-sidekick-logo-circle-480.webp', 480),
    ('spike-avatar-cream.png', 'spike-avatar-cream-480.webp', 480),
    ('spike-mascot-transparent.png', 'spike-mascot-transparent-900.webp', 900),
]
for source, target, size in specs:
    src, dst = root / source, root / target
    with Image.open(src) as original:
        image = ImageOps.exif_transpose(original).convert('RGBA')
        image.thumbnail((size, size), Image.Resampling.LANCZOS)
        image.save(dst, 'WEBP', quality=85, method=6)
        with Image.open(dst) as check:
            check.load()
            assert check.size == image.size
        assert dst.stat().st_size < src.stat().st_size, f'No size reduction for {target}'
        print(f'{target}: {image.width}x{image.height}, {src.stat().st_size:,} -> {dst.stat().st_size:,} bytes')
