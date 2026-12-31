"""
Evolved Fusion v2 Audio Engine for OS-U2-P2 (Process States, PCB & Threads)
- Tighter 122 BPM cyber-kernel pulse + warm stereo detuned pad
- Crisp mechanical state-transition ticks, hydraulic PCB explode whoosh & lightning context-switch SFX
- Dramatic calm drop before "Process vs Thread" (34.85 -> 36.85s) & before "7 marks pakke!" (56.95s)
- Real voice-envelope sidechain ducking + phone-speaker EQ + dual-pass -14.0 LUFS / -1.0 dBTP master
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
VOICE_MP3 = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO_ROOT, "tracker", "audio", "os_unit2_p2_bunty_v4.mp3")
OUT_MASTER = sys.argv[2] if len(sys.argv) > 2 else os.path.join(SCRIPT_DIR, "_os2_master.m4a")
TMP_VOICE_WAV = os.path.join(SCRIPT_DIR, "_os2_voice_clean.wav")
TMP_MIX_WAV = os.path.join(SCRIPT_DIR, "_os2_premaster.wav")

SR = 44100


def get_duration(path):
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ], text=True).strip())


def preprocess_voice():
    af = (
        "highpass=f=78,"
        "equalizer=f=270:t=q:w=1.2:g=-1.8,"
        "equalizer=f=3300:t=q:w=1.1:g=2.5,"
        "highshelf=f=9500:g=1.5,"
        "acompressor=threshold=-18dB:ratio=3:attack=7:release=85:makeup=1.5,"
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
        cur += (0.50 if tgt > cur else 0.06) * (tgt - cur)
        sm[b] = cur
    return sm, block, samples


def main():
    dur = get_duration(VOICE_MP3)
    total_dur = round(dur + 0.17, 3)
    N = int(SR * total_dur)
    print(f"[os2-audio] Voice={dur:.3f}s -> Master={total_dur:.3f}s")

    preprocess_voice()
    voice_env, block, voice_pcm = read_voice_env(N)

    L = [0.0] * N
    R = [0.0] * N

    def add_pad(t0, d, freqs, amp=0.036, atk=0.65, rel=0.95, detune=0.0038):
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
                vl += math.sin(2 * math.pi * fl * dt) + 0.15 * math.sin(4 * math.pi * fl * dt) * math.exp(-dt * 0.85)
                vr += math.sin(2 * math.pi * fr * dt) + 0.15 * math.sin(4 * math.pi * fr * dt) * math.exp(-dt * 0.85)
            sc = env * amp / nf
            L[i] += vl * sc
            R[i] += vr * sc

    def add_kick(t0, f=56.0, d=0.20, amp=0.068):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            freq = f * (1.0 + 1.45 * math.exp(-p * 13.0))
            ph += 2 * math.pi * freq / SR
            v = math.sin(ph) * math.exp(-p * 5.6) * math.sin(min(1.0, p * 24.0) * math.pi / 2) * amp
            L[i] += v
            R[i] += v

    def add_hat(t0, amp=0.018, pan=0.0, seed=1):
        rng = random.Random(seed)
        d = 0.028
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        prev = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            n = rng.uniform(-1, 1)
            hp = n - prev * 0.88
            prev = n
            v = hp * math.exp(-p * 18.0) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_whoosh(t0, d=0.28, amp=0.145, seed=1):
        rng = random.Random(seed)
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        p1 = p2 = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            env = math.sin(p * math.pi) ** 1.45
            a = 0.04 + 0.36 * math.sin(p * math.pi)
            n = rng.uniform(-1, 1)
            p1 += a * (n - p1)
            p2 += a * 0.42 * (p1 - p2)
            v = (p1 - p2) * env * amp
            pan = -0.6 + 1.2 * p
            L[i] += v * math.cos((pan + 1) * math.pi / 4)
            R[i] += v * math.sin((pan + 1) * math.pi / 4)

    def add_riser(t0, d=1.1, f0=210, f1=1320, amp=0.055, seed=11):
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
            pan = 0.35 * math.sin(p * math.pi * 4)
            L[i] += v * math.cos((pan + 1) * math.pi / 4)
            R[i] += v * math.sin((pan + 1) * math.pi / 4)

    def add_pop(t0, f0=660, f1=270, d=0.085, amp=0.09, pan=0.0):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** p)) / SR
            v = math.sin(ph) * math.exp(-p * 6.8) * math.sin(min(1.0, p * 12.0) * math.pi / 2) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_sub(t0, f0=140, f1=36, d=0.52, amp=0.22):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** p)) / SR
            v = math.sin(ph) * math.exp(-p * 3.3) * math.sin(min(1.0, p * 24.0) * math.pi / 2) * amp
            L[i] += v
            R[i] += v

    def add_zip(t0, f0=420, f1=2400, d=0.22, amp=0.072, pan=0.0):
        s0, s1 = max(0, int(t0 * SR)), min(N, int((t0 + d) * SR))
        gL, gR = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            ph += 2 * math.pi * (f0 * ((f1 / f0) ** (p ** 0.75))) / SR
            v = (math.sin(ph) + 0.3 * math.sin(ph * 2.01)) * math.sin(p * math.pi) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_chime(t0, notes, amp=0.058, spread=0.048, rel=0.82):
        for k, f in enumerate(notes):
            add_pad(t0 + k * spread, rel + 0.14, [f, f * 2.0], amp=amp * (0.87 ** k), atk=0.008, rel=rel, detune=0.0018)

    # 1. Cyber-Kernel harmonic bed (Dm9 -> Bbmaj7 -> Fmaj7 -> Am7)
    chords = [
        [146.83, 174.61, 220.00, 329.63],
        [116.54, 146.83, 174.61, 261.63],
        [174.61, 220.00, 261.63, 329.63],
        [110.00, 130.81, 164.81, 220.00],
    ]
    t = 0.0
    ci = 0
    while t < total_dur:
        add_pad(t, min(5.8, total_dur - t), chords[ci % 4], amp=0.043, atk=0.75, rel=1.05)
        t += 4.8
        ci += 1

    # 2. Tighter 122 BPM cyber pulse (0.492s per beat!)
    beat = 60.0 / 122.0
    bt = 0.02
    bi = 0
    while bt < total_dur - 1.0:
        in_drop = 34.85 <= bt <= 36.85
        if not in_drop:
            if bi % 2 == 0:
                add_kick(bt, f=54.0 if bi % 4 == 0 else 60.0, d=0.20, amp=0.055 if (bt < 10.2 or bt > 47.0) else 0.040)
            else:
                add_hat(bt, amp=0.018, pan=(-0.25 if bi % 4 == 1 else 0.25), seed=200 + bi)
        bt += beat
        bi += 1

    # Drop bed during speed-secret intro (34.85 -> 36.85s) for punchy contrast!
    for i in range(N):
        tm = i / SR
        if 34.75 <= tm <= 37.00:
            if tm < 35.15:
                g = max(0.10, 1.0 - (tm - 34.75) / 0.40)
            elif tm > 36.55:
                g = min(1.0, 0.10 + (tm - 36.55) / 0.45 * 0.90)
            else:
                g = 0.10
            L[i] *= g
            R[i] *= g

    # 3. Exact beat-locked OS SFX (matched to 37 silence segments!)
    # Hook Frame-0 punch + 3 app launches
    add_sub(0.02, 150, 44, d=0.35, amp=0.19)
    for k, dt in enumerate([0.65, 1.35, 2.05]):
        add_pop(dt, 640 + k * 140, 320 + k * 60, d=0.08, amp=0.085, pan=-0.35 + 0.35 * k)
    add_chime(8.05, [587.33, 739.99, 1174.66], amp=0.062)  # 7 MARKS slam!

    # Scene transitions
    for i, ct in enumerate([10.25, 21.45, 34.85, 49.85, 58.65]):
        add_riser(ct - 0.50, d=0.46, f0=240, f1=980, amp=0.028, seed=30 + i)
        add_whoosh(ct - 0.08, d=0.26, amp=0.145, seed=60 + i)

    # 5 Process States hops (New -> Ready -> Running -> Waiting -> Terminated)
    state_times = [(12.79, 520), (14.15, 620), (15.94, 760), (17.76, 460), (20.67, 920)]
    for k, (st, f) in enumerate(state_times):
        add_pop(st, f, f * 0.52, d=0.085, amp=0.10, pan=-0.3 + 0.15 * k)
    add_chime(20.67, [587.33, 880.0], amp=0.055)

    # PCB Exploded 3D Stack (24.92, 27.45 Aadhaar snap, 29.66/31.12/31.99/33.00/33.65 fields!)
    add_sub(24.92, 125, 44, d=0.36, amp=0.15)
    add_whoosh(27.38, d=0.32, amp=0.13, seed=81)
    for k, ft in enumerate([29.66, 31.12, 31.99, 32.98, 33.72]):
        add_pop(ft, 680 + k * 90, 360 + k * 40, d=0.075, amp=0.09, pan=-0.28 + 0.14 * k)

    # Process vs Thread speed secret (36.90 slam, 42.24 thread entry, 47.50 LIGHTNING context switch!)
    add_sub(36.90, 145, 40, d=0.40, amp=0.19)
    add_pop(38.91, 400, 180, d=0.10, amp=0.11, pan=-0.32)   # heavy process thud
    add_zip(42.24, 520, 2100, d=0.22, amp=0.08, pan=0.32)   # thread enters
    add_riser(46.20, d=1.22, f0=260, f1=1620, amp=0.052, seed=92)
    add_zip(47.50, 720, 3100, d=0.25, amp=0.095, pan=0.25)  # lightning context switch!
    add_sub(47.54, 180, 34, d=0.50, amp=0.23)
    add_chime(47.56, [293.66, 440.0, 587.33, 880.0], amp=0.058, spread=0.028, rel=0.9)

    # 7M Exam Cheat-Code locks
    for k, lt in enumerate([51.48, 52.94, 54.68]):
        add_pop(lt, 700 + k * 110, 380 + k * 40, d=0.08, amp=0.095)
    add_sub(57.23, 155, 40, d=0.40, amp=0.18)
    add_chime(57.23, [587.33, 739.99, 880.0, 1174.66], amp=0.064, spread=0.032, rel=1.0)

    # Outro CTA + DM ping
    add_pop(58.86, 650, 350, d=0.08, amp=0.085)
    add_chime(61.66, [587.33, 880.0], amp=0.058)
    add_pop(63.45, 890, 470, d=0.09, amp=0.095)
    add_chime(64.79, [659.25, 987.77, 1318.5], amp=0.072)

    # 4. Sidechain ducking + normalize
    mix_L, mix_R = [0.0] * N, [0.0] * N
    max_pcm = 0.0
    for i in range(N):
        tm = i / SR
        v_duck = 1.0 - 0.56 * voice_env[min(len(voice_env) - 1, i // block)]
        fade = tm / 0.04 if tm < 0.04 else (max(0.0, (total_dur - tm) / 0.50) if tm > total_dur - 0.50 else 1.0)
        bl, br = L[i] * v_duck * fade * 0.92, R[i] * v_duck * fade * 0.92
        idx = i * 2
        vl = voice_pcm[idx] / 32768.0 if idx + 1 < len(voice_pcm) else 0.0
        vr = voice_pcm[idx + 1] / 32768.0 if idx + 1 < len(voice_pcm) else 0.0
        ml, mr = vl * 0.94 + bl, vr * 0.94 + br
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
    print(f"[os2-audio] Mastered {OUT_MASTER} ({os.path.getsize(OUT_MASTER)//1024} KB) · input={stats['input_i']} -> -14.0 LUFS")


if __name__ == "__main__":
    main()
