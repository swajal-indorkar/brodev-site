"""
Fusion v3 High-Energy Audio Engine for OS-U3-A (Missing ₹200 Bank Bug · Race Condition & Mutex)
Built from live QC-U1-A (622 YT / 29 IG) & QC-U2-A (42 IG / 58.67% YT retention) telemetry:
- Tight 124 BPM modern tech pulse + warm sub-bass groove (energy right at Frame 0!)
- Crisp data-whoosh + spark collision hit on "overwrite / lost" (17.99s / 20.88s)
- Full tension silence drop (27.70 -> 28.82s) before "Mutex Lock!" reveal
- Heavy machined vault-gate SLAM + metallic lock ring at 34.31s ("gate lock.")
- Core B shield-bounce ricochet ping at 35.65s ("bahar wait") + hydraulic unlock at 39.18s
- Real voice-envelope sidechain ducking + phone-speaker EQ + dual-pass loudnorm -> -14.0 LUFS / -1.0 dBTP
"""
import json
import math
import os
import random
import re
import struct
import subprocess
import sys
import wave

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
VOICE_MP3 = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO_ROOT, "tracker", "audio", "os_unit3_p1_bunty_v4.mp3")
OUT_MASTER = sys.argv[2] if len(sys.argv) > 2 else os.path.join(SCRIPT_DIR, "_os_u3_v3_master.m4a")
TMP_VOICE_WAV = os.path.join(SCRIPT_DIR, "_os_u3_v3_voice.wav")
TMP_MIX_WAV = os.path.join(SCRIPT_DIR, "_os_u3_v3_premaster.wav")

SR = 44100


def get_duration(path):
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ], text=True).strip())


def preprocess_voice():
    af = (
        "highpass=f=80,"
        "equalizer=f=265:t=q:w=1.2:g=-1.8,"
        "equalizer=f=3350:t=q:w=1.1:g=2.5,"
        "highshelf=f=9500:g=1.6,"
        "acompressor=threshold=-18dB:ratio=3.0:attack=6:release=82:makeup=1.6,"
        "alimiter=limit=0.92"
    )
    subprocess.run([
        "ffmpeg", "-y", "-i", VOICE_MP3, "-af", af,
        "-ac", "2", "-ar", str(SR), "-sample_fmt", "s16", TMP_VOICE_WAV
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def read_voice_env(n_samples):
    block = SR // 100
    with wave.open(TMP_VOICE_WAV, "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    samples = struct.unpack(f"<{len(raw)//2}h", raw)
    n_blocks = (n_samples + block - 1) // block
    env = [0.0] * n_blocks
    for b in range(n_blocks):
        s0, s1 = b * block * 2, min(len(samples), (b + 1) * block * 2)
        if s1 <= s0:
            continue
        acc = cnt = 0
        for i in range(s0, s1, 4):
            v = samples[i] / 32768.0
            acc += v * v
            cnt += 1
        env[b] = min(1.0, math.sqrt(acc / max(1, cnt)) * 5.2)
    sm = [0.0] * n_blocks
    cur = 0.0
    for b in range(n_blocks):
        tgt = env[b]
        cur += (0.52 if tgt > cur else 0.065) * (tgt - cur)
        sm[b] = cur
    return sm, block, samples


def main():
    dur = get_duration(VOICE_MP3)
    total_dur = round(dur + 0.18, 3)  # 58.381s
    N = int(SR * total_dur)
    print(f"[os-u3-v3-audio] Voice={dur:.3f}s -> Master={total_dur:.3f}s")

    preprocess_voice()
    voice_env, block, voice_pcm = read_voice_env(N)

    L = [0.0] * N
    R = [0.0] * N

    def add_pad(t0, d, freqs, amp=0.040, atk=0.55, rel=0.90, detune=0.0040):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        nf = len(freqs)
        for i in range(s0, s1):
            dt = (i - s0) / SR
            env = dt / atk if dt < atk else (max(0.0, (d - dt) / rel) if dt > d - rel else 1.0)
            env = env * env * (3.0 - 2.0 * env)
            vl = vr = 0.0
            for k, f in enumerate(freqs):
                sgn = 1 if k % 2 == 0 else -1
                fl, fr = f * (1.0 - detune * sgn), f * (1.0 + detune * sgn)
                vl += math.sin(2 * math.pi * fl * dt) + 0.16 * math.sin(4 * math.pi * fl * dt) * math.exp(-dt * 0.85)
                vr += math.sin(2 * math.pi * fr * dt) + 0.16 * math.sin(4 * math.pi * fr * dt) * math.exp(-dt * 0.85)
            sc = env * amp / nf
            L[i] += vl * sc
            R[i] += vr * sc

    def add_kick(t0, f=55.0, d=0.19, amp=0.078):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            freq = f * (1.0 + 1.55 * math.exp(-p * 13.5))
            ph += 2 * math.pi * freq / SR
            v = math.sin(ph) * math.exp(-p * 5.8) * math.sin(min(1.0, p * 26.0) * math.pi / 2) * amp
            L[i] += v
            R[i] += v

    def add_hat(t0, amp=0.019, pan=0.0, seed=1):
        rng = random.Random(seed)
        d = 0.026
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        prev = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            n = rng.uniform(-1, 1)
            hp = n - prev * 0.88
            prev = n
            v = hp * math.exp(-p * 19.0) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_whoosh(t0, d=0.26, amp=0.15, seed=1):
        rng = random.Random(seed)
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        p1 = p2 = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            env = math.sin(p * math.pi) ** 1.4
            a = 0.05 + 0.36 * math.sin(p * math.pi)
            n = rng.uniform(-1, 1)
            p1 += a * (n - p1)
            p2 += a * 0.44 * (p1 - p2)
            v = (p1 - p2) * env * amp
            pan = -0.6 + 1.2 * p
            L[i] += v * math.cos((pan + 1) * math.pi / 4)
            R[i] += v * math.sin((pan + 1) * math.pi / 4)

    def add_riser(t0, d=0.95, f0=220, f1=1440, amp=0.052, seed=11):
        rng = random.Random(seed)
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = lp = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            env = (p ** 2.0) * (1.0 if p < 0.96 else max(0.0, (1.0 - p) / 0.04))
            freq = f0 * ((f1 / f0) ** (p ** 1.35))
            ph += 2 * math.pi * freq / SR
            a = 0.03 + 0.36 * p
            lp += a * (rng.uniform(-1, 1) - lp)
            v = (0.5 * math.sin(ph) + 0.5 * lp) * env * amp
            pan = 0.32 * math.sin(p * math.pi * 4)
            L[i] += v * math.cos((pan + 1) * math.pi / 4)
            R[i] += v * math.sin((pan + 1) * math.pi / 4)

    def add_sub(t0, f0=155, f1=36, d=0.48, amp=0.23):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** p)) / SR
            v = math.sin(ph) * math.exp(-p * 3.4) * math.sin(min(1.0, p * 26.0) * math.pi / 2) * amp
            L[i] += v
            R[i] += v

    def add_pop(t0, f0=680, f1=280, d=0.08, amp=0.095, pan=0.0):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** p)) / SR
            v = math.sin(ph) * math.exp(-p * 6.8) * math.sin(min(1.0, p * 12.0) * math.pi / 2) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_glitch_crash(t0, amp=0.16, seed=99):
        rng = random.Random(seed)
        d = 0.24
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        for i in range(s0, s1):
            dt = (i - s0) / SR
            p = dt / d
            freq = 420.0 * math.exp(-p * 6.0) + 65.0
            ph += 2 * math.pi * freq / SR
            nz = rng.uniform(-1, 1) * math.exp(-p * 14.0) * 0.45
            cr = math.sin(ph) * math.exp(-p * 8.5) * 0.65
            v = (cr + nz) * amp
            L[i] += v
            R[i] += v

    def add_vault_slam(t0, amp=0.26, seed=42):
        rng = random.Random(seed)
        d = 0.34
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        for i in range(s0, s1):
            dt = (i - s0) / SR
            p = dt / d
            sub = math.sin(2 * math.pi * (140 * math.exp(-p * 9.0) + 42) * dt) * math.exp(-p * 7.2) * 0.78
            ring = (math.sin(2 * math.pi * 640 * dt) * math.exp(-p * 20) * 0.22
                    + math.sin(2 * math.pi * 1380 * dt) * math.exp(-p * 28) * 0.14)
            snap = rng.uniform(-1, 1) * math.exp(-p * 52) * 0.46
            v = (sub + ring + snap) * amp
            L[i] += v
            R[i] += v

    def add_ricochet(t0, amp=0.11, pan=0.35):
        d = 0.18
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            freq = 920.0 * (0.42 ** p) + 320.0
            ph += 2 * math.pi * freq / SR
            v = math.sin(ph) * math.exp(-p * 9.0) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_chime(t0, notes, amp=0.062, spread=0.042, rel=0.78):
        for k, f in enumerate(notes):
            add_pad(t0 + k * spread, rel + 0.14, [f, f * 2.0], amp=amp * (0.86 ** k), atk=0.008, rel=rel, detune=0.0018)

    # 1. Driving Sci-Tech Chord Bed (Em9 -> Cmaj7 -> Gmaj7 -> Dadd9)
    chords = [
        [164.81, 196.00, 246.94, 369.99],
        [130.81, 164.81, 196.00, 246.94],
        [196.00, 246.94, 293.66, 369.99],
        [146.83, 185.00, 220.00, 329.63],
    ]
    t = 0.0
    ci = 0
    while t < total_dur:
        add_pad(t, min(5.6, total_dur - t), chords[ci % 4], amp=0.041, atk=0.65, rel=0.95)
        t += 4.6
        ci += 1

    # 2. Tight 124 BPM pulse (0.484s/beat) — drops cleanly at 27.70 -> 28.82s for Solution slam!
    beat = 60.0 / 124.0
    bt = 0.02
    bi = 0
    while bt < total_dur - 1.0:
        if not (27.65 <= bt <= 28.90):
            if bi % 2 == 0:
                add_kick(bt, f=52.0 if bi % 4 == 0 else 58.0, d=0.19, amp=0.068 if (bt < 9.0 or bt > 28.9) else 0.048)
            else:
                add_hat(bt, amp=0.020, pan=(-0.28 if bi % 4 == 1 else 0.28), seed=300 + bi)
        bt += beat
        bi += 1

    for i in range(N):
        tm = i / SR
        if 27.55 <= tm <= 28.95:
            if tm < 27.85:
                g = max(0.08, 1.0 - (tm - 27.55) / 0.30)
            elif tm > 28.65:
                g = min(1.0, 0.08 + (tm - 28.65) / 0.30 * 0.92)
            else:
                g = 0.08
            L[i] *= g
            R[i] *= g

    # 3. Beat-locked high-impact SFX matching exact 28 silencedetect cues
    # Frame-0 shock punch!
    add_sub(0.02, 160, 42, d=0.38, amp=0.22)
    add_pop(0.35, 760, 320, d=0.08, amp=0.09, pan=-0.25)
    add_pop(1.35, 580, 240, d=0.09, amp=0.10, pan=0.25)
    add_glitch_crash(5.84, amp=0.17, seed=12)   # "Race Condition!"
    add_sub(5.88, 150, 38, d=0.40, amp=0.20)

    # Scene transitions
    for i, ct in enumerate([8.95, 23.00, 27.75, 40.25, 52.30]):
        add_riser(ct - 0.50, d=0.46, f0=240, f1=1150, amp=0.032, seed=20 + i)
        add_whoosh(ct - 0.08, d=0.24, amp=0.15, seed=50 + i)

    # Live Thread Race hits
    add_pop(9.14, 720, 400, d=0.08, amp=0.09)                        # balance = 1000
    add_pop(11.13, 620, 340, d=0.08, amp=0.095, pan=-0.35)           # Core A grabs 1000
    add_pop(12.95, 520, 280, d=0.08, amp=0.085, pan=-0.35)           # -200
    add_pop(14.08, 780, 390, d=0.09, amp=0.105, pan=0.35)            # Core B grabs stale 1000!
    add_glitch_crash(18.02, amp=0.18, seed=31)                       # Overwrite collision!
    add_sub(20.88, 165, 36, d=0.45, amp=0.22)                        # "update LOST" slam!
    add_chime(20.92, [220.0, 233.08, 329.63], amp=0.055, spread=0.025, rel=0.55)

    # Critical Section hazard scan
    add_whoosh(23.15, d=0.30, amp=0.14, seed=71)
    add_pop(26.29, 860, 440, d=0.09, amp=0.10)

    # Mutex Lock Slam + Ricochet + Unlock!
    add_sub(28.85, 160, 38, d=0.44, amp=0.22)
    add_chime(28.88, [329.63, 493.88, 659.25], amp=0.068, spread=0.032, rel=0.90)
    add_pop(33.10, 680, 360, d=0.08, amp=0.09, pan=-0.30)            # Core A enters
    add_vault_slam(34.31, amp=0.27, seed=42)                         # GATE LOCK SLAM!
    add_ricochet(35.65, amp=0.125, pan=0.38)                         # Core B bounces off shield!
    add_ricochet(37.10, amp=0.095, pan=0.38)                         # second bounce!
    add_whoosh(39.12, d=0.26, amp=0.13, seed=82)                     # Gate slides open!
    add_chime(39.18, [392.0, 587.33, 783.99], amp=0.058, spread=0.03, rel=0.65)

    # 4-Line Exam Slam
    for k, lt in enumerate([42.73, 45.51, 48.31, 50.23]):
        add_pop(lt, 660 + k * 110, 340 + k * 45, d=0.085, amp=0.10, pan=-0.20 + 0.13 * k)
    add_chime(50.25, [329.63, 493.88, 659.25, 987.77], amp=0.062, spread=0.03, rel=0.95)

    # Outro CTA ping
    add_pop(54.67, 890, 480, d=0.09, amp=0.10)
    add_chime(55.70, [659.25, 987.77, 1318.5], amp=0.072)

    # 4. Sidechain ducking + normalize
    mix_L, mix_R = [0.0] * N, [0.0] * N
    max_pcm = 0.0
    for i in range(N):
        tm = i / SR
        v_duck = 1.0 - 0.56 * voice_env[min(len(voice_env) - 1, i // block)]
        fade = tm / 0.04 if tm < 0.04 else (max(0.0, (total_dur - tm) / 0.45) if tm > total_dur - 0.45 else 1.0)
        bl, br = L[i] * v_duck * fade * 0.92, R[i] * v_duck * fade * 0.92
        idx = i * 2
        vl = voice_pcm[idx] / 32768.0 if idx + 1 < len(voice_pcm) else 0.0
        vr = voice_pcm[idx + 1] / 32768.0 if idx + 1 < len(voice_pcm) else 0.0
        ml, mr = vl * 0.95 + bl, vr * 0.95 + br
        mix_L[i], mix_R[i] = ml, mr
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
            struct.pack_into(
                "<hh", buf, i * 4,
                max(-32767, min(32767, int(mix_L[i] * norm * 32767))),
                max(-32767, min(32767, int(mix_R[i] * norm * 32767))),
            )
        wf.writeframes(buf)

    # 5. Dual-pass loudnorm -> -14.0 LUFS / -1.0 dBTP
    p1 = subprocess.run([
        "ffmpeg", "-y", "-i", TMP_MIX_WAV,
        "-af", "loudnorm=I=-14:TP=-1.0:LRA=9:print_format=json",
        "-f", "null", "-"
    ], capture_output=True, text=True, check=True)
    stats = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S).group(0))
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
    print(f"[os-u3-v3-audio] Mastered {OUT_MASTER} ({os.path.getsize(OUT_MASTER)//1024} KB) · input={stats['input_i']} -> -14.0 LUFS")


if __name__ == "__main__":
    main()
