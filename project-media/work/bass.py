"""Per-frame bass envelope (0..1) for the music bed, using only ffmpeg + stdlib.

Usage: python bass.py <audio> <seconds> <out.json>
"""
import json
import math
import struct
import subprocess
import sys

src, seconds, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
RATE, FPS = 8000, 30
raw = subprocess.run(
    ['ffmpeg', '-v', 'error', '-i', src, '-t', str(seconds), '-af', 'lowpass=f=160,lowpass=f=160',
     '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'],
    capture_output=True, check=True,
).stdout
samples = struct.unpack('<%dh' % (len(raw) // 2), raw)
per = RATE // FPS
rms = []
for i in range(0, len(samples) - per + 1, per):
    chunk = samples[i:i + per]
    rms.append(math.sqrt(sum(s * s for s in chunk) / per))
peak = max(rms) or 1
frames = [round(v / peak, 3) for v in rms]
json.dump({'fps': FPS, 'bass': frames}, open(out, 'w'))
print(len(frames), 'frames')
