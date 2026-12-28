"""
Upgraded Audio Bed, Quantum SFX & Voice-Sidechain Mastering for QC-U2-A
(Quantum Gates: Pauli-X, Hadamard H & CNOT -> Bell State |Φ+>)

Features vs v1 (qc_part1):
- Stereo detuned pad with warm harmonics + subtle 116 BPM rhythmic pulse
- Stereo noise risers leading into scene transitions & the 53.34s BOOM drop
- Dramatic near-silence bed drop during the whisper buildup (48.0-50.55s)
- Real voice-envelope sidechain ducking computed from the Bunty v4 MP3
- Dual-pass ffmpeg loudnorm mastering to -14.0 LUFS / -1.0 dBTP for IG Reels

Usage:
  python3 make_audio_qc2.py [voice_mp3] [out_master_m4a]
"""
import math
import os
import random
import struct
import subprocess
import sys
import wave

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
VOICE_MP3 = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO_ROOT, "tracker", "audio", "qc_unit2_p1_bunty_v4.mp3")
OUT_MASTER = sys.argv[2] if len(sys.argv) > 2 else os.path.join(SCRIPT_DIR, "_qc2_master.m4a")
TMP_VOICE_WAV = os.path.join(SCRIPT_DIR, "_qc2_voice_clean.wav")
TMP_BED_WAV = os.path.join(SCRIPT_DIR, "_qc2_bed_sfx.wav")
TMP_MIX_WAV = os.path.join(SCRIPT_DIR, "_qc2_premaster.wav")

SR = 44100


def get_duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ], text=True).strip()
    return float(out)


def preprocess_voice():
    # Phone-speaker clarity: highpass 75Hz, slight mud cut 280Hz, crisp presence 3.2kHz, gentle compression
    af = (
        "highpass=f=75,"
        "equalizer=f=280:t=q:w=1.2:g=-1.8,"
        "equalizer=f=3200:t=q:w=1.1:g=2.4,"
        "highshelf=f=9500:g=1.4,"
        "acompressor=threshold=-18dB:ratio=3:attack=8:release=90:makeup=1.5,"
        "alimiter=limit=0.92"
    )
    subprocess.run([
        "ffmpeg", "-y", "-i", VOICE_MP3, "-af", af,
        "-ac", "2", "-ar", str(SR), "-sample_fmt", "s16", TMP_VOICE_WAV
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def read_voice_env(n_samples):
    # Fast smoothed RMS envelope (per 10ms block) for musical sidechain ducking
    block = SR // 100
    with wave.open(TMP_VOICE_WAV, "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    samples = struct.unpack(f"<{len(raw)//2}h", raw)
    # mono stride 2
    n_blocks = (n_samples + block - 1) // block
    env = [0.0] * n_blocks
    for b in range(n_blocks):
        s0 = b * block * 2
        s1 = min(len(samples), (b + 1) * block * 2)
        if s1 <= s0:
            continue
        acc = 0.0
        cnt = 0
        for i in range(s0, s1, 4):  # subsample by 2 frames for speed
            v = samples[i] / 32768.0
            acc += v * v
            cnt += 1
        rms = math.sqrt(acc / max(1, cnt))
        env[b] = min(1.0, rms * 5.0)
    # Smooth attack/release (fast duck, gentle recovery)
    sm = [0.0] * n_blocks
    cur = 0.0
    for b in range(n_blocks):
        tgt = env[b]
        cur = cur + (0.48 if tgt > cur else 0.055) * (tgt - cur)
        sm[b] = cur
    return sm, block, samples


def main():
    dur = get_duration(VOICE_MP3)
    # Keep tiny 0.25s tail after speech for seamless loop breath
    total_dur = round(dur + 0.16, 3)
    N = int(SR * total_dur)
    print(f"[audio] Voice duration={dur:.3f}s -> Master={total_dur:.3f}s ({N} samples)")

    preprocess_voice()
    voice_env, block, voice_pcm = read_voice_env(N)

    L = [0.0] * N
    R = [0.0] * N

    def add_pad(t0, d, freqs, amp=0.036, atk=0.7, rel=1.0, detune=0.0035):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        nf = len(freqs)
        for i in range(s0, s1):
            dt = (i - s0) / SR
            env = (dt / atk if dt < atk else (max(0.0, (d - dt) / rel) if dt > d - rel else 1.0))
            env = env * env * (3.0 - 2.0 * env)
            vl = vr = 0.0
            for k, f in enumerate(freqs):
                fl = f * (1.0 - detune * (1 if k % 2 == 0 else -1))
                fr = f * (1.0 + detune * (1 if k % 2 == 0 else -1))
                vl += math.sin(2 * math.pi * fl * dt) + 0.16 * math.sin(4 * math.pi * fl * dt) * math.exp(-dt * 0.9)
                vr += math.sin(2 * math.pi * fr * dt) + 0.16 * math.sin(4 * math.pi * fr * dt) * math.exp(-dt * 0.9)
            scale = env * amp / nf
            L[i] += vl * scale
            R[i] += vr * scale

    def add_pulse(t0, f=55.0, d=0.22, amp=0.072):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            freq = f * (1.0 + 1.3 * math.exp(-p * 12.0))
            ph += 2 * math.pi * freq / SR
            v = math.sin(ph) * math.exp(-p * 5.2) * math.sin(min(1.0, p * 22.0) * math.pi / 2) * amp
            L[i] += v
            R[i] += v

    def add_tick(t0, amp=0.022, pan=0.0, seed=1):
        rng = random.Random(seed)
        d = 0.032
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        prev = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            n = rng.uniform(-1, 1)
            hp = n - prev * 0.85
            prev = n
            v = hp * math.exp(-p * 16.0) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_whoosh(t0, d=0.30, amp=0.145, seed=1, rev=False):
        rng = random.Random(seed)
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        p1 = p2 = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            q = (1.0 - p) if rev else p
            env = (p ** 2.1) * math.sin(min(1.0, (1.0 - p) * 18.0) * math.pi / 2) if rev else (math.sin(p * math.pi) ** 1.45)
            a = 0.04 + 0.34 * (math.sin(q * math.pi) if not rev else p)
            n = rng.uniform(-1, 1)
            p1 += a * (n - p1)
            p2 += a * 0.42 * (p1 - p2)
            v = (p1 - p2) * env * amp
            pan = -0.6 + 1.2 * p
            L[i] += v * math.cos((pan + 1) * math.pi / 4)
            R[i] += v * math.sin((pan + 1) * math.pi / 4)

    def add_riser(t0, d=1.5, f0=180, f1=1180, amp=0.058, seed=11):
        rng = random.Random(seed)
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        lp = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            env = (p ** 2.0) * (1.0 if p < 0.96 else max(0.0, (1.0 - p) / 0.04))
            freq = f0 * ((f1 / f0) ** (p ** 1.4))
            ph += 2 * math.pi * freq / SR
            a = 0.03 + 0.35 * p
            lp += a * (rng.uniform(-1, 1) - lp)
            v = (0.55 * math.sin(ph) + 0.45 * lp) * env * amp
            pan = 0.35 * math.sin(p * math.pi * 4)
            L[i] += v * math.cos((pan + 1) * math.pi / 4)
            R[i] += v * math.sin((pan + 1) * math.pi / 4)

    def add_pop(t0, f0=640, f1=260, d=0.09, amp=0.088, pan=0.0):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** p)) / SR
            v = math.sin(ph) * math.exp(-p * 6.5) * math.sin(min(1.0, p * 12.0) * math.pi / 2) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_sub(t0, f0=135, f1=36, d=0.58, amp=0.20):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** p)) / SR
            v = math.sin(ph) * math.exp(-p * 3.1) * math.sin(min(1.0, p * 24.0) * math.pi / 2) * amp
            L[i] += v
            R[i] += v

    def add_chime(t0, notes, amp=0.056, spread=0.055, rel=0.85):
        for k, f in enumerate(notes):
            pan = -0.35 + 0.7 * (k / max(1, len(notes) - 1)) if len(notes) > 1 else 0.0
            add_pad(t0 + k * spread, rel + 0.15, [f, f * 2.0], amp=amp * (0.88 ** k), atk=0.008, rel=rel, detune=0.0018)

    def add_zap(t0, f0=1900, f1=290, d=0.18, amp=0.075, pan=0.0):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** (p ** 0.6))) / SR
            v = (math.sin(ph) + 0.35 * math.sin(ph * 2.7)) * math.exp(-p * 4.5) * math.sin(min(1.0, p * 20.0) * math.pi / 2) * amp
            L[i] += v * gL
            R[i] += v * gR

    # 1. Atmospheric quantum chord bed (Cm9 -> Abmaj7 -> Ebmaj7 -> Fm9)
    chords = [
        [130.81, 155.56, 196.00, 293.66],
        [103.83, 130.81, 155.56, 246.94],
        [155.56, 196.00, 233.08, 293.66],
        [87.31,  130.81, 155.56, 261.63],
    ]
    t = 0.0
    ci = 0
    while t < total_dur:
        d = min(6.2, total_dur - t)
        add_pad(t, d, chords[ci % 4], amp=0.044, atk=0.85, rel=1.15)
        t += 5.0
        ci += 1

    # 2. Subtle kinetic pulse (116 BPM = 0.517s beat) — pauses during whisper drop (48.0 - 53.3s)
    beat = 60.0 / 116.0
    bt = 0.02
    bi = 0
    while bt < total_dur - 1.2:
        in_whisper = 47.7 <= bt <= 53.32
        if not in_whisper:
            if bi % 2 == 0:
                add_pulse(bt, f=52.0 if bi % 4 == 0 else 58.0, d=0.22, amp=0.056 if bt < 9.4 or bt > 53.3 else 0.042)
            if bi % 2 == 1:
                add_tick(bt, amp=0.017, pan=(-0.22 if bi % 4 == 1 else 0.22), seed=100 + bi)
        bt += beat
        bi += 1

    # 3. Apply near-silence tension drop on the bed during whisper combo intro (48.0 -> 53.25s)
    for i in range(N):
        tm = i / SR
        if 47.9 <= tm <= 53.34:
            if tm < 48.35:
                g = max(0.08, 1.0 - (tm - 47.9) / 0.45)
            elif tm > 52.8:
                g = min(0.55, 0.08 + (tm - 52.8) / 0.54 * 0.47)
            else:
                g = 0.08
            L[i] *= g
            R[i] *= g

    # 4. Beat-locked Quantum SFX (exact timestamps from Bunty v4 silencedetect)
    # Hook Frame-0 punch
    add_sub(0.02, 145, 42, d=0.38, amp=0.19)
    add_pop(0.02, 540, 180, d=0.11, amp=0.13)
    # "Sirf teen Quantum Gates" (5.07s) -> 3 snapping token pops
    for k, dt in enumerate([5.07, 5.42, 5.82]):
        add_pop(dt, 620 + k * 140, 310 + k * 60, d=0.085, amp=0.095, pan=-0.3 + 0.3 * k)
    # "7 MARKS" slam (7.55s)
    add_chime(7.65, [523.25, 659.25, 1046.50], amp=0.060)

    # Scene transition whooshes + micro-risers
    for i, ct in enumerate([9.45, 21.55, 35.75, 48.00, 61.85]):
        add_riser(ct - 0.55, d=0.52, f0=240, f1=880, amp=0.028, seed=20 + i)
        add_whoosh(ct - 0.08, d=0.28, amp=0.14, seed=40 + i)

    # Pauli-X (9.45 - 21.55s)
    add_pop(10.71, 740, 380, d=0.08, amp=0.095)
    add_zap(14.36, 1400, 420, d=0.14, amp=0.065, pan=-0.25)   # 0 -> 1 flip
    add_zap(16.13, 1750, 520, d=0.14, amp=0.065, pan=0.25)    # 1 -> 0 flip
    add_pop(18.79, 640, 360, d=0.08, amp=0.08, pan=-0.2)      # row 1: 0 1
    add_pop(20.07, 720, 400, d=0.08, amp=0.08, pan=0.2)       # row 2: 1 0

    # Hadamard H (21.55 - 35.75s)
    add_chime(23.31, [440.0, 554.37, 659.25], amp=0.048)
    for k in range(5):
        add_pad(25.36 + k * 0.42, 0.52, [523.25 * (1.12 ** k)], amp=0.022, atk=0.03, rel=0.45, detune=0.004)
    add_chime(29.40, [523.25, 783.99, 1046.5], amp=0.055)     # 1/sqrt(2) (|0>+|1>)
    add_whoosh(33.11, d=0.35, amp=0.10, seed=91, rev=True)    # double H boomerang
    add_chime(34.36, [659.25, 987.77], amp=0.052)             # H^2 = I!

    # CNOT (35.75 - 48.00s)
    add_sub(39.17, 115, 44, d=0.35, amp=0.14)
    add_pop(41.33, 660, 340, d=0.08, amp=0.085, pan=-0.28)    # Control
    add_pop(42.18, 760, 380, d=0.08, amp=0.085, pan=0.28)     # Target
    add_pop(43.20, 420, 260, d=0.08, amp=0.075)               # c=0 no-op
    add_zap(46.55, 2200, 310, d=0.22, amp=0.095, pan=0.1)     # c=1 -> TARGET FLIP!
    add_sub(46.99, 140, 42, d=0.30, amp=0.16)

    # Bell State JACKPOT (48.00 - 61.85s)
    add_pop(50.58, 700, 420, d=0.08, amp=0.09, pan=-0.2)      # q0 -> H
    add_zap(51.85, 1650, 480, d=0.16, amp=0.075, pan=0.2)     # CNOT snap
    add_riser(51.85, d=1.45, f0=220, f1=1480, amp=0.068, seed=77)
    # MASSIVE BOOM at 53.34s!
    add_sub(53.34, 195, 32, d=0.72, amp=0.28)
    add_pop(53.34, 1200, 180, d=0.14, amp=0.16)
    add_chime(53.38, [261.63, 392.00, 523.25, 659.25, 987.77], amp=0.066, spread=0.032, rel=1.35)
    add_chime(56.48, [523.25, 659.25, 783.99], amp=0.050)     # |00>+|11> / sqrt(2)
    add_chime(60.40, [659.25, 987.77, 1318.5], amp=0.060)     # 7 marks!

    # Outro CTA (61.85 - end)
    add_pop(62.04, 660, 360, d=0.08, amp=0.085)
    add_chime(66.14, [587.33, 880.0], amp=0.058)              # Follow
    add_pop(67.85, 880, 460, d=0.09, amp=0.095)               # GATES
    add_chime(69.04, [659.25, 987.77, 1318.5], amp=0.070)     # DM ping

    # 5. Sidechain ducking bed under voice + fade edges + combine
    mix_L = [0.0] * N
    mix_R = [0.0] * N
    max_pcm = 0.0
    for i in range(N):
        tm = i / SR
        v_duck = 1.0 - 0.56 * voice_env[min(len(voice_env) - 1, i // block)]
        fade = 1.0
        if tm < 0.04:
            fade = tm / 0.04
        elif tm > total_dur - 0.55:
            fade = max(0.0, (total_dur - tm) / 0.55)
        bl = L[i] * v_duck * fade * 0.92
        br = R[i] * v_duck * fade * 0.92
        idx = i * 2
        if idx + 1 < len(voice_pcm):
            vl = voice_pcm[idx] / 32768.0
            vr = voice_pcm[idx + 1] / 32768.0
        else:
            vl = vr = 0.0
        ml = vl * 0.94 + bl
        mr = vr * 0.94 + br
        mix_L[i] = ml
        mix_R[i] = mr
        if abs(ml) > max_pcm:
            max_pcm = abs(ml)
        if abs(mr) > max_pcm:
            max_pcm = abs(mr)

    norm = 0.95 / max(1e-6, max_pcm)
    with wave.open(TMP_MIX_WAV, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray(N * 4)
        for i in range(N):
            lv = max(-32767, min(32767, int(mix_L[i] * norm * 32767)))
            rv = max(-32767, min(32767, int(mix_R[i] * norm * 32767)))
            struct.pack_into("<hh", buf, i * 4, lv, rv)
        wf.writeframes(buf)

    # 6. Dual-pass loudnorm to -14.0 LUFS / -1.0 dBTP (Instagram Reels sweet spot)
    p1 = subprocess.run([
        "ffmpeg", "-y", "-i", TMP_MIX_WAV,
        "-af", "loudnorm=I=-14:TP=-1.0:LRA=9:print_format=json",
        "-f", "null", "-"
    ], capture_output=True, text=True, check=True)
    import json, re
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    stats = json.loads(m.group(0))
    ln = (
        f"loudnorm=I=-14:TP=-1.0:LRA=9:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-i", TMP_MIX_WAV,
        "-af", ln, "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), OUT_MASTER
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    for p in (TMP_VOICE_WAV, TMP_MIX_WAV):
        if os.path.exists(p):
            os.remove(p)
    print(f"[audio] Mastered {OUT_MASTER} ({os.path.getsize(OUT_MASTER)//1024} KB) · input={stats['input_i']} LUFS -> target -14.0 LUFS")


if __name__ == "__main__":
    main()
