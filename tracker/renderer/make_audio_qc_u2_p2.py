"""
Audio Bed, Quantum Entanglement SFX & Voice-Sidechain Mastering for QC-U2-P2
(Quantum Entanglement & Bell State |Φ+> — 2 Coins 1000km Apart)

- Warm ambient chord progression (Am9 -> Fmaj7 -> Cmaj7 -> G6)
- Tight 122 BPM modern pulse (kick/hat) with clean bed drop during whisper (40.25-41.45s)
- Beat-locked stereo SFX matched to exact qc_unit2_p2_words.json segment timestamps
- Real voice-envelope sidechain ducking + phone-speaker EQ + dual-pass loudnorm (-14.0 LUFS / -1.0 dBTP)

Usage:
  python3 tracker/renderer/make_audio_qc_u2_p2.py [voice_mp3] [out_master_m4a]
"""
from __future__ import annotations

import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from audio_lib import AudioBed, get_duration

VOICE_MP3 = (
    sys.argv[1]
    if len(sys.argv) > 1
    else os.path.join(REPO_ROOT, "tracker", "audio", "qc_unit2_p2_bunty_v4.mp3")
)
OUT_MASTER = (
    sys.argv[2]
    if len(sys.argv) > 2
    else os.path.join(SCRIPT_DIR, "_qc_u2_p2_master.m4a")
)
TMP_VOICE_WAV = os.path.join(SCRIPT_DIR, "_qc_u2_p2_voice.wav")


def main() -> None:
    dur = get_duration(VOICE_MP3)
    total_dur = round(dur + 0.20, 3)
    print(f"[qc-u2-p2-audio] Voice={dur:.3f}s -> Master={total_dur:.3f}s")

    bed = AudioBed(total_dur, sr=44100)
    bed.preprocess_voice(VOICE_MP3, TMP_VOICE_WAV, cleanup=True)
    voice_env, block, voice_pcm = bed.read_voice_env(TMP_VOICE_WAV)

    # 1. Warm ambient chord progression (Am9 -> Fmaj7 -> Cmaj7 -> G6)
    chords = [
        [130.81, 164.81, 220.00, 246.94],
        [130.81, 164.81, 174.61, 220.00],
        [130.81, 164.81, 196.00, 246.94],
        [146.83, 164.81, 196.00, 246.94],
    ]
    t = 0.0
    ci = 0
    while t < total_dur:
        bed.add_pad(t, min(5.6, total_dur - t), chords[ci % 4], amp=0.040, atk=0.65, rel=0.95)
        t += 4.6
        ci += 1

    # 2. Tight 122 BPM modern pulse (kick/hat), paused during whisper drop
    beat = 60.0 / 122.0
    bt = 0.02
    bi = 0
    while bt < total_dur - 1.0:
        if not (40.20 <= bt <= 41.50):
            if bi % 2 == 0:
                kick_amp = 0.068 if (bt < 8.5 or bt > 41.5) else 0.050
                bed.add_kick(bt, f=52.0 if bi % 4 == 0 else 58.0, d=0.19, amp=kick_amp)
            else:
                bed.add_hat(bt, amp=0.019, pan=(-0.28 if bi % 4 == 1 else 0.28), seed=400 + bi)
        bt += beat
        bi += 1

    # Whisper reveal bed drop for [whisper] "Quick puzzle..." (40.409 -> 40.942s)
    bed.apply_duck_drop(40.25, 41.45, floor=0.06)

    # 3. Beat-locked SFX matched to exact segment timestamps
    # Hook: 0.02s sub + stereo coin-flip pops (left & right)
    bed.add_sub(0.02, f0=160.0, f1=40.0, d=0.40, amp=0.22)
    bed.add_pop(0.35, f0=760.0, f1=320.0, d=0.08, amp=0.095, pan=-0.45)
    bed.add_pop(1.35, f0=620.0, f1=260.0, d=0.085, amp=0.095, pan=0.45)

    # 5.71s Quantum Entanglement harmonic chime + sub
    bed.add_sub(5.71, f0=150.0, f1=38.0, d=0.42, amp=0.21)
    bed.add_chime(5.71, [329.63, 493.88, 659.25, 987.77], amp=0.065, spread=0.036, rel=0.85)

    # Scene transitions
    for i, ct in enumerate([9.05, 23.38, 35.08]):
        bed.add_riser(ct - 0.48, d=0.44, f0=240.0, f1=1100.0, amp=0.030, seed=20 + i)
        bed.add_whoosh(ct - 0.08, d=0.22, amp=0.13, seed=50 + i)

    # 14.91s Alice measure pop -> 16.32s instant quantum link zip/ricochet -> 18.50s Bob lock ping
    bed.add_pop(14.91, f0=720.0, f1=340.0, d=0.085, amp=0.10, pan=-0.45)
    bed.add_whoosh(16.24, d=0.22, amp=0.13, seed=61)
    bed.add_ricochet(16.32, amp=0.12, pan=0.0, d=0.18)
    bed.add_pop(18.50, f0=860.0, f1=440.0, d=0.085, amp=0.10, pan=0.45)
    bed.add_chime(18.50, [659.25, 987.77], amp=0.050, spread=0.025, rel=0.45)

    # 23.43s Hadamard H pop -> 25.17s CNOT zip -> 27.31s Bell State |Φ+> rich chime + sub
    bed.add_pop(23.43, f0=700.0, f1=340.0, d=0.085, amp=0.10, pan=-0.25)
    bed.add_whoosh(25.10, d=0.22, amp=0.14, seed=72)
    bed.add_ricochet(25.17, amp=0.11, pan=0.25, d=0.16)
    bed.add_sub(27.31, f0=155.0, f1=36.0, d=0.46, amp=0.22)
    bed.add_chime(27.31, [261.63, 392.00, 523.25, 659.25, 987.77], amp=0.068, spread=0.034, rel=0.95)

    # 35.12s, 37.15s exam marks ticks
    bed.add_pop(35.12, f0=780.0, f1=400.0, d=0.075, amp=0.095, pan=-0.20)
    bed.add_pop(37.15, f0=880.0, f1=460.0, d=0.075, amp=0.095, pan=0.20)

    # 41.59s puzzle alert chime + 46.26s outro CTA chime
    bed.add_chime(41.59, [523.25, 659.25, 783.99], amp=0.065, spread=0.032, rel=0.72)
    bed.add_chime(46.26, [659.25, 987.77, 1318.51], amp=0.072, spread=0.038, rel=0.85)

    # 4. Sidechain duck + dual-pass loudnorm master
    stats = bed.mix_and_master(
        voice_pcm,
        voice_env,
        block,
        OUT_MASTER,
        target_lufs=-14.0,
        true_peak=-1.0,
        lra=9.0,
    )
    print(
        f"[qc-u2-p2-audio] Done -> {stats['out_m4a']} "
        f"({stats['size_bytes'] / 1024:.1f} KB, dur={stats['duration_s']:.3f}s, "
        f"pre_lufs={stats['loudnorm']['input_i']} LUFS, pre_tp={stats['loudnorm']['input_tp']} dBTP)"
    )


if __name__ == "__main__":
    main()
