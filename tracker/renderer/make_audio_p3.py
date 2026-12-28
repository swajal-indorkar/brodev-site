import math, os, random, struct, wave

SR = 44100
DURATION = 68.8
N = int(SR * DURATION)
L = [0.0] * N
R = [0.0] * N

def add_tone(t0, dur, freqs, amp=0.045, atk=0.06, rel=0.35, pan=0.0):
    s0, s1 = max(0, int(t0*SR)), min(N, int((t0+dur)*SR))
    gL, gR = math.cos((pan+1)*math.pi/4), math.sin((pan+1)*math.pi/4)
    for i in range(s0, s1):
        dt = (i - s0) / SR
        env = (dt/atk if dt < atk else (max(0,(dur-dt)/rel) if dt > dur-rel else 1.0))
        env = env*env*(3-2*env)
        v = sum(math.sin(2*math.pi*f*dt) + 0.14*math.sin(4*math.pi*f*dt)*math.exp(-dt*1.5) for f in freqs) / len(freqs)
        v *= env * amp
        L[i] += v * gL; R[i] += v * gR

def add_whoosh(t0, dur=0.30, amp=0.14, seed=1):
    rng = random.Random(seed)
    s0, s1 = max(0, int(t0*SR)), min(N, int((t0+dur)*SR))
    p1 = p2 = 0.0
    for i in range(s0, s1):
        p = (i - s0) / max(1, s1 - s0)
        env = math.sin(p * math.pi) ** 1.6
        a = 0.04 + 0.28 * math.sin(p * math.pi)
        n = rng.uniform(-1, 1)
        p1 += a * (n - p1); p2 += a * 0.42 * (p1 - p2)
        v = (p1 - p2) * env * amp
        pan = -0.4 + 0.8 * p
        L[i] += v * math.cos((pan+1)*math.pi/4); R[i] += v * math.sin((pan+1)*math.pi/4)

def add_pop(t0, f0=620, f1=280, dur=0.08, amp=0.085, pan=0.0):
    s0, s1 = max(0, int(t0*SR)), min(N, int((t0+dur)*SR))
    gL, gR = math.cos((pan+1)*math.pi/4), math.sin((pan+1)*math.pi/4)
    ph = 0.0
    for i in range(s0, s1):
        p = (i - s0) / max(1, s1 - s0)
        ph += 2*math.pi * (f0 * ((f1/f0)**p)) / SR
        v = math.sin(ph) * math.exp(-p*7) * math.sin(min(1,p*12)*math.pi/2) * amp
        L[i] += v * gL; R[i] += v * gR

def add_chime(t0, notes, amp=0.062):
    for k, f in enumerate(notes):
        add_tone(t0 + k*0.055, 0.95, [f, f*2], amp=amp*(0.85**k), atk=0.012, rel=0.78, pan=-0.2 + 0.2*k)

# Warm cinematic obsidian bed (Dm9 -> Bbmaj7 -> Fmaj7 -> C6)
chords = [
    [146.83, 174.61, 220.0, 261.63, 329.63],
    [116.54, 174.61, 220.0, 293.66],
    [130.81, 174.61, 220.0, 261.63, 329.63],
    [130.81, 196.0, 220.0, 261.63, 329.63],
]
t = 0.0; ci = 0
while t < DURATION:
    d = min(7.0, DURATION - t)
    add_tone(t, d, chords[ci % 4], amp=0.048, atk=1.0, rel=1.3)
    for k in range(4):
        pt = t + k * 1.45
        if pt < DURATION - 0.5:
            add_tone(pt, 0.50, [chords[ci % 4][0] * 0.5], amp=0.036, atk=0.025, rel=0.40)
    t += 5.8; ci += 1

# Hook punch at t=0.02s (keeps viewers from skipping!)
add_pop(0.02, 420, 120, dur=0.14, amp=0.16)
add_chime(0.08, [587.33, 880.0], amp=0.055)

# Shutter wipe whooshes at exact scene cuts
for i, ct in enumerate([12.70, 22.70, 34.25, 42.10, 50.70, 59.95]):
    add_whoosh(ct, dur=0.28, amp=0.15, seed=30+i)

# Reveal pops
for pt, fs, fe, pn in [
    (6.45,560,300,-0.25),(7.62,600,320,-0.1),(8.65,640,340,0.0),(9.55,680,360,0.15),(10.05,720,380,0.25),
    (14.9,520,260,-0.2),(16.2,520,260,0.2),(17.5,520,260,-0.2),(20.0,660,340,0.0),
    (31.25,580,260,-0.3),(32.45,620,300,0.0),(33.15,660,340,0.3),
    (36.7,580,320,-0.1),(38.15,720,400,0.0),(40.0,660,360,0.2),
    (46.8,560,300,-0.2),(48.6,720,400,0.1),
    (53.6,520,280,-0.3),(54.45,380,180,0.0),(55.65,600,320,0.2),(56.05,640,340,-0.2),(56.55,680,360,0.2),
    (63.25,660,360,0.0),
]:
    add_pop(pt, fs, fe, dur=0.08, amp=0.085, pan=pn)

# Hero chimes
add_chime(10.65, [587.33, 739.99, 880.0], amp=0.062)
add_chime(18.80, [523.25, 659.25, 783.99], amp=0.062)
add_chime(56.95, [523.25, 659.25, 1046.5], amp=0.060)
add_chime(61.50, [659.25, 783.99, 987.77], amp=0.062)
add_chime(66.35, [587.33, 739.99, 880.0, 1174.66], amp=0.058)

for i in range(N):
    tm = i / SR
    if tm < 0.08: g = tm / 0.08; L[i] *= g; R[i] *= g
    elif tm > DURATION - 0.85: g = max(0, (DURATION - tm) / 0.85); L[i] *= g; R[i] *= g

import tempfile
out_dir = os.environ.get("BRODEV_WORK_DIR", os.path.join(tempfile.gettempdir(), "brodev-audio"))
os.makedirs(out_dir, exist_ok=True)
out = os.path.join(out_dir, "bed_sfx_p3.wav")
with wave.open(out, "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    buf = bytearray()
    for i in range(N):
        buf += struct.pack("<hh", max(-32767, min(32767, int(L[i]*32767))), max(-32767, min(32767, int(R[i]*32767))))
    wf.writeframes(buf)
print("Wrote", out, os.path.getsize(out))
