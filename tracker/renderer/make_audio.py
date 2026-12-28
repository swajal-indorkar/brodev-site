import math
import os
import random
import struct
import wave

SR = 44100
DURATION = 72.2
N = int(SR * DURATION)

out_L = [0.0] * N
out_R = [0.0] * N

def add_tone(t0, dur, freqs, amp=0.04, attack=0.05, release=0.25, pan=0.0, lp_warm=True):
    s0 = max(0, int(t0 * SR))
    s1 = min(N, int((t0 + dur) * SR))
    gL = math.cos((pan + 1) * math.pi / 4)
    gR = math.sin((pan + 1) * math.pi / 4)
    for i in range(s0, s1):
        dt = (i - s0) / SR
        if dt < attack:
            env = dt / max(attack, 1e-4)
        elif dt > dur - release:
            env = max(0.0, (dur - dt) / max(release, 1e-4))
        else:
            env = 1.0
        env = env * env * (3 - 2 * env)
        val = 0.0
        for f in freqs:
            val += math.sin(2 * math.pi * f * dt)
            if not lp_warm:
                val += 0.25 * math.sin(4 * math.pi * f * dt)
            else:
                val += 0.14 * math.sin(4 * math.pi * f * dt) * math.exp(-dt * 1.4)
        val = val / len(freqs) * env * amp
        out_L[i] += val * gL
        out_R[i] += val * gR

def add_whoosh(t0, dur=0.45, amp=0.09, seed=1):
    rng = random.Random(seed)
    s0 = max(0, int(t0 * SR))
    s1 = min(N, int((t0 + dur) * SR))
    prev1 = prev2 = 0.0
    for i in range(s0, s1):
        p = (i - s0) / max(1, s1 - s0)
        env = math.sin(p * math.pi) ** 1.7
        # Sweeping simple one-pole band feel
        alpha = 0.03 + 0.24 * math.sin(p * math.pi)
        n = rng.uniform(-1, 1)
        prev1 = prev1 + alpha * (n - prev1)
        prev2 = prev2 + (alpha * 0.45) * (prev1 - prev2)
        val = (prev1 - prev2) * env * amp
        pan = -0.35 + 0.7 * p
        out_L[i] += val * math.cos((pan + 1) * math.pi / 4)
        out_R[i] += val * math.sin((pan + 1) * math.pi / 4)

def add_pop(t0, f_start=520, f_end=240, dur=0.09, amp=0.065, pan=0.0):
    s0 = max(0, int(t0 * SR))
    s1 = min(N, int((t0 + dur) * SR))
    gL = math.cos((pan + 1) * math.pi / 4)
    gR = math.sin((pan + 1) * math.pi / 4)
    phase = 0.0
    for i in range(s0, s1):
        p = (i - s0) / max(1, s1 - s0)
        f = f_start * ((f_end / f_start) ** p)
        phase += 2 * math.pi * f / SR
        env = math.exp(-p * 6.5) * math.sin(min(1, p * 12) * math.pi / 2)
        val = math.sin(phase) * env * amp
        out_L[i] += val * gL
        out_R[i] += val * gR

def add_chime(t0, notes, amp=0.055):
    for idx, f in enumerate(notes):
        add_tone(t0 + idx * 0.055, 1.05, [f, f * 2.0], amp=amp * (0.85 ** idx), attack=0.012, release=0.85, pan=-0.2 + 0.2 * idx, lp_warm=True)

# 1. Warm Obsidian ambient chord bed (Am9 -> Fmaj7 -> Cmaj9 -> G6)
chords = [
    [110.0, 164.81, 220.0, 261.63, 329.63],  # Am9-ish
    [87.31, 130.81, 174.61, 220.0, 261.63],  # Fmaj7
    [130.81, 196.0, 246.94, 293.66, 329.63], # Cmaj9
    [98.0, 146.83, 196.0, 246.94, 293.66],   # G6
]
chord_len = 6.0
t = 0.0
idx = 0
while t < DURATION:
    dur = min(chord_len + 1.2, DURATION - t)
    add_tone(t, dur, chords[idx % len(chords)], amp=0.052, attack=1.1, release=1.4, pan=0.0, lp_warm=True)
    # Subtle stereo shimmer octave above
    top = chords[idx % len(chords)][-1] * 2
    add_tone(t + 0.2, max(0.5, dur - 0.2), [top], amp=0.012, attack=1.2, release=1.3, pan=0.45 if idx % 2 == 0 else -0.45, lp_warm=True)
    # Soft sub pulse every 1.5s
    for k in range(int(chord_len // 1.5)):
        pt = t + k * 1.5
        if pt < DURATION - 0.5:
            add_tone(pt, 0.55, [chords[idx % len(chords)][0] * 0.5], amp=0.036, attack=0.03, release=0.45, pan=0.0, lp_warm=True)
    t += chord_len
    idx += 1

# 2. Scene transition whooshes (right at visual cuts)
for i, ct in enumerate([8.88, 26.02, 41.38, 51.42, 60.28]):
    add_whoosh(ct, dur=0.42, amp=0.14, seed=10 + i)

# 3. Crisp glass pops on reveal beats
pops = [
    (6.00, 620, 340, -0.2), (7.45, 700, 380, 0.2),
    (14.12, 540, 280, -0.35), (16.78, 560, 290, -0.35),
    (19.72, 600, 320, 0.35), (22.02, 660, 360, 0.35),
    (27.78, 520, 260, -0.25), (32.45, 580, 300, 0.0),
    (36.12, 640, 340, 0.15), (39.00, 720, 380, 0.25),
    (44.18, 600, 320, 0.0), (45.45, 680, 420, -0.2),
    (49.05, 580, 340, -0.35), (49.88, 620, 360, 0.0), (50.62, 660, 390, 0.35),
    (54.25, 540, 280, -0.15), (56.22, 600, 310, 0.0), (57.92, 660, 340, 0.15),
    (62.82, 580, 360, -0.3), (63.55, 640, 400, 0.0), (64.25, 700, 430, 0.3),
    (66.72, 740, 420, 0.0),
]
for pt, fs, fe, pn in pops:
    add_pop(pt, fs, fe, dur=0.09, amp=0.09, pan=pn)

# 4. Warm harmonic chimes on hero payoff moments
add_chime(3.62, [523.25, 659.25, 783.99], amp=0.065)      # Artificial Intelligence!
add_chime(24.78, [587.33, 739.99, 880.0], amp=0.065)      # Best view winner!
add_chime(47.45, [523.25, 659.25, 1046.5], amp=0.062)     # Goal state reached!
add_chime(61.98, [659.25, 783.99, 987.77], amp=0.062)     # Save Blueprint!
add_chime(69.92, [523.25, 659.25, 783.99, 1046.5], amp=0.060)  # Outro bro.dev!

# Fade in 0.25s, fade out last 1.0s
for i in range(N):
    tm = i / SR
    if tm < 0.25:
        g = tm / 0.25
        out_L[i] *= g
        out_R[i] *= g
    elif tm > DURATION - 1.0:
        g = max(0.0, (DURATION - tm) / 1.0)
        out_L[i] *= g
        out_R[i] *= g

import tempfile
out_dir = os.environ.get("BRODEV_WORK_DIR", os.path.join(tempfile.gettempdir(), "brodev-audio"))
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "bed_sfx.wav")
with wave.open(out_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray()
    for i in range(N):
        l = max(-32767, min(32767, int(out_L[i] * 32767)))
        r = max(-32767, min(32767, int(out_R[i] * 32767)))
        frames += struct.pack("<hh", l, r)
    wf.writeframes(frames)

print("Wrote", out_path, os.path.getsize(out_path), "bytes")
