#!/usr/bin/env python3
"""Generate placeholder PNG icons for the Chrome extension."""

import struct
import zlib
import os

def create_png(size, color=(124, 106, 247)):
    """Create a simple solid-color PNG."""
    def png_chunk(chunk_type, data):
        c = chunk_type + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

    # PNG signature
    sig = b'\x89PNG\r\n\x1a\n'

    # IHDR
    ihdr_data = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)
    ihdr = png_chunk(b'IHDR', ihdr_data)

    # Image data: solid color with a simple lightning icon effect
    rows = []
    r, g, b = color
    for y in range(size):
        row = b'\x00'  # filter type
        for x in range(size):
            # Create a rounded rectangle background
            margin = size // 8
            cx, cy = size // 2, size // 2
            in_bg = (margin <= x < size - margin) and (margin <= y < size - margin)
            # Simple lightning bolt area
            mid_x = size // 2
            in_bolt = (
                (y < size * 0.55 and x >= mid_x - size*0.2 and x < mid_x + size*0.1) or
                (y >= size * 0.45 and x >= mid_x - size*0.1 and x < mid_x + size*0.2)
            )
            if in_bolt and in_bg:
                row += bytes([255, 220, 50])   # yellow bolt
            elif in_bg:
                row += bytes([r, g, b])         # purple background
            else:
                row += bytes([13, 13, 15])       # dark outside
        rows.append(row)

    raw = b''.join(rows)
    compressed = zlib.compress(raw, 9)
    idat = png_chunk(b'IDAT', compressed)
    iend = png_chunk(b'IEND', b'')

    return sig + ihdr + idat + iend

output_dir = os.path.dirname(os.path.abspath(__file__))

for size in [16, 48, 128]:
    data = create_png(size)
    path = os.path.join(output_dir, f'icon{size}.png')
    with open(path, 'wb') as f:
        f.write(data)
    print(f'Created {path}')

print('Icons generated!')
