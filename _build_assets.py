"""Slice the uploaded envelope and write a local background loop."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(r"c:\Users\Kai\Desktop\LUINES")
SRC = Path(r"c:\Users\Kai\Downloads\Luine")
ASSETS = ROOT / "assets"
AUDIO = ASSETS / "audio"
ASSETS.mkdir(parents=True, exist_ok=True)
AUDIO.mkdir(parents=True, exist_ok=True)

envelope = Image.open(SRC / "folder.png").convert("RGBA")
frame = Image.open(SRC / "Whimsical Safari Jungle Invitation Frame.png").convert("RGB")
envelope.save(ASSETS / "envelope.png")
frame.save(ASSETS / "safari-frame.png")

width, height = envelope.size
mask = Image.new("L", (width, height), 0)
draw = ImageDraw.Draw(mask)
draw.polygon(
    [
        (603, 0),
        (8, 300),
        (40, 390),
        (120, 455),
        (230, 520),
        (360, 585),
        (470, 640),
        (540, 690),
        (603, 710),
        (666, 690),
        (736, 640),
        (846, 585),
        (976, 520),
        (1086, 455),
        (1166, 390),
        (1198, 300),
    ],
    fill=255,
)
draw.ellipse((603 - 150, 500 - 150, 603 + 150, 530 + 150), fill=255)
# The pointed tip sits above the chevron. Keep its gold edge on the flap.
draw.polygon([(603, 0), (180, 270), (1026, 270)], fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(0.6)).point(lambda p: 255 if p > 40 else 0)

original_alpha = np.array(envelope.getchannel("A"))
flap_mask = np.array(mask)
flap_alpha = np.minimum(original_alpha, flap_mask)
body_alpha = np.minimum(original_alpha, 255 - flap_mask)

flap = envelope.copy()
body = envelope.copy()
flap.putalpha(Image.fromarray(flap_alpha.astype("uint8")))
body.putalpha(Image.fromarray(body_alpha.astype("uint8")))

# Fill only the pocket that the flap covered, leaving the outside transparent.
hole = (original_alpha > 20) & (body_alpha < 20)
body_px = np.array(body)
body_px[hole, 0] = 236
body_px[hole, 1] = 214
body_px[hole, 2] = 180
body_px[hole, 3] = 255
body = Image.fromarray(body_px, "RGBA")

flap.save(ASSETS / "envelope-flap.png")
body.save(ASSETS / "envelope-body.png")

# Cream back of the flap, with the original gold rim kept on the silhouette.
flap_alpha_img = flap.getchannel("A")
eroded = flap_alpha_img.filter(ImageFilter.MinFilter(5))
rim = ImageChops.subtract(flap_alpha_img, eroded)
back = Image.new("RGBA", envelope.size, (0, 0, 0, 0))
back_px = np.array(back)
alpha = np.array(flap_alpha_img)
rim_px = np.array(rim)
paper = alpha > 12
back_px[paper] = (245, 232, 208, 255)
gold_rim = (rim_px > 16) & paper
back_px[gold_rim] = (196, 154, 74, 255)
Image.fromarray(back_px, "RGBA").save(ASSETS / "envelope-flap-back.png")

# Soft looping background. Original tones, no external audio.
import math
import struct
import wave

sample_rate = 22050
seconds = 22
count = sample_rate * seconds
melody = [
    (392.00, 0.70),
    (440.00, 0.45),
    (493.88, 0.70),
    (440.00, 0.45),
    (392.00, 0.90),
    (329.63, 0.70),
    (349.23, 0.45),
    (392.00, 1.10),
    (293.66, 0.70),
    (329.63, 0.45),
    (349.23, 0.70),
    (329.63, 0.45),
    (293.66, 0.90),
    (261.63, 1.20),
    (329.63, 0.45),
    (392.00, 0.70),
    (493.88, 0.45),
    (523.25, 0.90),
    (440.00, 0.45),
    (392.00, 0.70),
    (349.23, 0.45),
    (329.63, 1.30),
]
samples = np.zeros(count, dtype=np.float64)
cursor = int(0.35 * sample_rate)
for frequency, beats in melody:
    length = int(beats * 0.62 * sample_rate)
    if cursor + length >= count - int(0.4 * sample_rate):
        break
    t = np.arange(length) / sample_rate
    env = np.minimum(1.0, t / 0.05) * np.minimum(1.0, (length - t) / 0.18)
    tone = (
        0.62 * np.sin(2 * math.pi * frequency * t)
        + 0.18 * np.sin(2 * math.pi * frequency * 2 * t)
        + 0.06 * np.sin(2 * math.pi * frequency * 3 * t)
    )
    samples[cursor : cursor + length] += tone * env * 0.22
    cursor += length

t = np.arange(count) / sample_rate
pad = 0.045 * np.sin(2 * math.pi * 130.81 * t) + 0.02 * np.sin(2 * math.pi * 196.00 * t)
fade = np.minimum(1.0, t / 0.6) * np.minimum(1.0, (seconds - t) / 0.8)
samples = (samples + pad) * fade
peak = np.max(np.abs(samples)) or 1.0
samples = samples / peak * 0.85
pcm = (samples * 32767).astype(np.int16)

with wave.open(str(AUDIO / "safari-theme.wav"), "w") as handle:
    handle.setnchannels(1)
    handle.setsampwidth(2)
    handle.setframerate(sample_rate)
    handle.writeframes(pcm.tobytes())

print("assets ready", envelope.size, frame.size, AUDIO / "safari-theme.wav")
