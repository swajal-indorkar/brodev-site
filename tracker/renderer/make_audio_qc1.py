import math, os, random, struct, wave

SR = 44100
DURATION = 56.8
N = int(SR * DURATION)
L = [0.0] * N
R = [0.0] * N

def add_tone(t0, dur, freqs, amp=0.045, atk=0.06, rel=0.35, pan=0.0, mul_env=None):
    s0, s1 = max(0, int(t0*SR)), min(N, int((t0+dur)*SR))
    gL, gR = math.cos((pan+1)*math.pi/4), math.sin((pan+1)*math.pi/4)
    for i in range(s0, s1):
        dt = (i - s0) / SR
        env = (dt/atk if dt < atk else (max(0,(dur-dt)/rel) if dt > dur-rel else 1.0))
        env = env*env*(3-2*env)
        v = sum(math.sin(2*math.pi*f*dt) + 0.14*math.sin(4*math.pi*f*dt)*math.exp(-dt*1.6) for f in freqs) / len(freqs)
        v *= env * amp
        L[i] += v * gL; R[i] += v * gR

def add_whoosh(t0, dur=0.28, amp=0.16, seed=1):
    rng = random.Random(seed)
    s0, s1 = max(0, int(t0*SR)), min(N, int((t0+dur)*SR))
    p1 = p2 = 0.0
    for i in range(s0, s1):
        p = (i - s0) / max(1, s1 - s0)
        env = math.sin(p * math.pi) ** 1.5
        a = 0.05 + 0.30 * math.sin(p * math.pi)
        n = rng.uniform(-1, 1)
        p1 += a * (n - p1); p2 += a * 0.44 * (p1 - p2)
        v = (p1 - p2) * env * amp
        pan = -0.5 + 1.0 * p
        L[i] += v * math.cos((pan+1)*math.pi/4); R[i] += v * math.sin((pan+1)*math.pi/4)

def add_pop(t0, f0=620, f1=260, dur=0.09, amp=0.095, pan=0.0):
    s0, s1 = max(0, int(t0*SR)), min(N, int((t0+dur)*SR))
    gL, gR = math.cos((pan+1)*math.pi/4), math.sin((pan+1)*math.pi/4)
    ph = 0.0
    for i in range(s0, s1):
        p = (i - s0) / max(1, s1 - s0)
        ph += 2*math.pi * (f0 * ((f1/f0)**p)) / SR
        v = math.sin(ph) * math.exp(-p*6.5) * math.sin(min(1,p*12)*math.pi/2) * amp
        L[i] += v * gL; R[i] += v * gR

def add_chime(t0, notes, amp=0.065):
    for k, f in enumerate(notes):
        add_tone(t0 + k*0.055, 0.90, [f, f*2], amp=amp*(0.86**k), atk=0.010, rel=0.72, pan=-0.25 + 0.25*k)

def add_sub_drop(t0, f0=120, f1=38, dur=0.65, amp=0.22):
    s0, s1 = max(0, int(t0*SR)), min(N, int((t0+dur)*SR))
    ph = 0.0
    for i in range(s0, s1):
        p = (i - s0) / max(1, s1 - s0)
        ph += 2*math.pi * (f0 * ((f1/f0)**p)) / SR
        v = math.sin(ph) * math.exp(-p*3.2) * math.sin(min(1,p*20)*math.pi/2) * amp
        L[i] += v; R[i] += v

def add_coin_ping(t0, f=1680, amp=0.07, pan=0.0):
    add_tone(t0, 0.42, [f, f*2.01, f*2.98], amp=amp, atk=0.004, rel=0.38, pan=pan)

# Atmospheric quantum bed (Am9 -> Fmaj7 -> Cmaj7 -> Em7)
chords = [
    [110.0, 130.81, 164.81, 246.94],
    [87.31, 130.81, 164.81, 220.0],
    [130.81, 164.81, 196.0, 246.94],
    [82.41, 123.47, 164.81, 196.0],
]
t = 0.0; ci = 0
while t < DURATION:
    d = min(6.2, DURATION - t)
    add_tone(t, d, chords[ci % 4], amp=0.044, atk=0.85, rel=1.2)
    t += 5.1; ci += 1

# Duck bed near silence during the dramatic whisper twist (40.35 - 42.35s)!!
for i in range(N):
    tm = i / SR
    if 40.2 <= tm <= 42.8:
        if tm < 40.6: g = max(0.08, 1.0 - (tm - 40.2) / 0.4)
        elif tm > 42.1: g = min(1.0, 0.08 + (tm - 42.1) / 0.7)
        else: g = 0.08
        L[i] *= g; R[i] *= g

# Opening impact punch (0.02s kills skip rate!)
add_sub_drop(0.02, 140, 46, dur=0.35, amp=0.18)
add_pop(0.02, 520, 160, dur=0.12, amp=0.16)
# Quantum speed slam at "3 minute!" (~4.15s)
add_chime(4.15, [523.25, 783.99, 1046.5], amp=0.068)
add_pop(4.15, 860, 320, dur=0.10, amp=0.12)

# Fast shutter wipes at exact scene transitions
for i, ct in enumerate([7.50, 16.60, 30.95, 40.35, 48.05]):
    add_whoosh(ct, dur=0.26, amp=0.16, seed=70+i)

# Classical coin flips & Heads/Tails ticks
add_coin_ping(10.65, 1620, amp=0.075, pan=-0.3)
add_coin_ping(12.25, 1860, amp=0.075, pan=0.3)
add_pop(14.55, 420, 180, dur=0.09, amp=0.10)

# Qubit entry + quantum harmonic shimmer + equation pops
add_sub_drop(16.70, 110, 48, dur=0.38, amp=0.16)
for k in range(5):
    add_tone(19.2 + k*0.42, 0.55, [440*(1.12**k), 880*(1.12**k)], amp=0.026, atk=0.04, rel=0.45, pan=-0.35+0.17*k)
add_chime(25.25, [440.0, 554.37, 659.25], amp=0.055)
add_pop(28.05, 680, 340, dur=0.08, amp=0.09, pan=-0.2)
add_pop(29.30, 760, 380, dur=0.08, amp=0.09, pan=0.2)

# Bloch Sphere poles
add_pop(34.50, 720, 420, dur=0.08, amp=0.09, pan=-0.15)
add_pop(36.05, 600, 320, dur=0.08, amp=0.09, pan=0.15)
add_chime(37.55, [523.25, 659.25, 987.77], amp=0.055)

# DRAMATIC TWIST: low tension pulse + COLLAPSE snap!
add_sub_drop(40.45, 95, 36, dur=0.80, amp=0.22)
add_sub_drop(43.75, 180, 34, dur=0.45, amp=0.24)
add_pop(43.75, 1400, 220, dur=0.11, amp=0.16)
add_coin_ping(45.55, 1480, amp=0.065)

# Outro CTA & DM notification chime
add_pop(48.35, 660, 360, dur=0.08, amp=0.09)
add_chime(51.35, [587.33, 880.0], amp=0.062)
add_chime(54.25, [659.25, 987.77, 1318.5], amp=0.072)

# Soft fade in/out
for i in range(N):
    tm = i / SR
    if tm < 0.06: g = tm / 0.06; L[i] *= g; R[i] *= g
    elif tm > DURATION - 0.70: g = max(0, (DURATION - tm) / 0.70); L[i] *= g; R[i] *= g

import tempfile
out_dir = os.environ.get("BRODEV_WORK_DIR", os.path.join(tempfile.gettempdir(), "brodev-audio"))
os.makedirs(out_dir, exist_ok=True)
out = os.path.join(out_dir, "bed_sfx_qc1.wav")
with wave.open(out, "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    buf = bytearray()
    for i in range(N):
        buf += struct.pack("<hh", max(-32767, min(32767, int(L[i]*32767))), max(-32767, min(32767, int(R[i]*32767))))
    wf.writeframes(buf)
print("Wrote", out, os.path.getsize(out))
