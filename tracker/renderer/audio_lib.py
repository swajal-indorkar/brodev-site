"""
Reusable stdlib-only audio synthesis, sidechain ducking, and loudnorm mastering engine
for bro.dev short-form explainer reels.

Extracted from make_audio_os_u3_v3.py so future reels can compose beds and SFX
without duplicating DSP or ffmpeg mastering boilerplate.
"""
from __future__ import annotations

import json
import math
import os
import random
import re
import struct
import subprocess
import tempfile
import wave
from typing import Sequence


DEFAULT_VOICE_FILTER = (
    "highpass=f=80,"
    "equalizer=f=265:t=q:w=1.2:g=-1.8,"
    "equalizer=f=3350:t=q:w=1.1:g=2.5,"
    "highshelf=f=9500:g=1.6,"
    "acompressor=threshold=-18dB:ratio=3.0:attack=6:release=82:makeup=1.6,"
    "alimiter=limit=0.92"
)


def get_duration(path: str) -> float:
    """Return media duration in seconds via ffprobe."""
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


class AudioBed:
    """Stereo PCM bed with procedural SFX synthesis, voice sidechain ducking, and dual-pass loudnorm."""

    def __init__(self, duration: float, sr: int = 44100) -> None:
        self.duration = float(duration)
        self.sr = int(sr)
        if self.duration < 0:
            raise ValueError(f"duration must be >= 0, got {duration}")
        if self.sr <= 0:
            raise ValueError(f"sr must be > 0, got {sr}")
        self.n_samples = int(self.sr * self.duration)
        self.L: list[float] = [0.0] * self.n_samples
        self.R: list[float] = [0.0] * self.n_samples
        self._temp_wavs: list[str] = []

    def _window(self, t0: float, d: float) -> tuple[int, int]:
        if d <= 0.0:
            return 0, 0
        s0 = max(0, int(t0 * self.sr))
        s1 = min(self.n_samples, int((t0 + d) * self.sr))
        return s0, s1

    def preprocess_voice(
        self,
        mp3_path: str,
        wav_path: str,
        *,
        af: str = DEFAULT_VOICE_FILTER,
        cleanup: bool = True,
    ) -> str:
        """Apply phone-speaker EQ, compression, and limiting, writing a stereo 16-bit WAV."""
        out_dir = os.path.dirname(os.path.abspath(wav_path))
        if out_dir:
            os.makedirs(out_dir, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                mp3_path,
                "-af",
                af,
                "-ac",
                "2",
                "-ar",
                str(self.sr),
                "-sample_fmt",
                "s16",
                wav_path,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if cleanup and wav_path not in self._temp_wavs:
            self._temp_wavs.append(wav_path)
        return wav_path

    def read_voice_env(
        self,
        wav_path: str,
        n_samples: int | None = None,
        *,
        attack: float = 0.52,
        release: float = 0.065,
        rms_gain: float = 5.2,
    ) -> tuple[list[float], int, tuple[int, ...]]:
        """Read stereo s16 WAV and compute smoothed RMS attack/release envelope for sidechain ducking."""
        target_n = self.n_samples if n_samples is None else int(n_samples)
        block = max(1, self.sr // 100)
        with wave.open(wav_path, "rb") as wf:
            raw = wf.readframes(wf.getnframes())
        samples = struct.unpack(f"<{len(raw) // 2}h", raw)
        n_blocks = max(1, (target_n + block - 1) // block)
        env = [0.0] * n_blocks
        n_vals = len(samples)
        for b in range(n_blocks):
            s0 = b * block * 2
            s1 = min(n_vals, (b + 1) * block * 2)
            if s1 <= s0:
                continue
            acc = 0.0
            cnt = 0
            for i in range(s0, s1, 4):
                v = samples[i] / 32768.0
                acc += v * v
                cnt += 1
            if cnt:
                env[b] = min(1.0, math.sqrt(acc / cnt) * rms_gain)
        sm = [0.0] * n_blocks
        cur = 0.0
        for b in range(n_blocks):
            tgt = env[b]
            cur += (attack if tgt > cur else release) * (tgt - cur)
            sm[b] = cur
        return sm, block, samples

    def add_pad(
        self,
        t0: float,
        d: float,
        freqs: Sequence[float],
        amp: float = 0.040,
        atk: float = 0.55,
        rel: float = 0.90,
        detune: float = 0.0040,
    ) -> None:
        nf = len(freqs)
        if nf == 0:
            return
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        sr = self.sr
        L, R = self.L, self.R
        two_pi = 2.0 * math.pi
        four_pi = 4.0 * math.pi
        for i in range(s0, s1):
            dt = (i - s0) / sr
            if atk > 0.0 and dt < atk:
                env = dt / atk
            elif rel > 0.0 and dt > d - rel:
                env = max(0.0, (d - dt) / rel)
            else:
                env = 1.0
            env = env * env * (3.0 - 2.0 * env)
            vl = vr = 0.0
            harm = 0.16 * math.exp(-dt * 0.85)
            for k, f in enumerate(freqs):
                sgn = 1.0 if k % 2 == 0 else -1.0
                fl = f * (1.0 - detune * sgn)
                fr = f * (1.0 + detune * sgn)
                vl += math.sin(two_pi * fl * dt) + harm * math.sin(four_pi * fl * dt)
                vr += math.sin(two_pi * fr * dt) + harm * math.sin(four_pi * fr * dt)
            sc = env * amp / nf
            L[i] += vl * sc
            R[i] += vr * sc

    def add_kick(
        self,
        t0: float,
        f: float = 55.0,
        d: float = 0.19,
        amp: float = 0.078,
    ) -> None:
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        span = max(1, s1 - s0)
        sr = self.sr
        L, R = self.L, self.R
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / span
            freq = f * (1.0 + 1.55 * math.exp(-p * 13.5))
            ph += 2.0 * math.pi * freq / sr
            v = math.sin(ph) * math.exp(-p * 5.8) * math.sin(min(1.0, p * 26.0) * math.pi / 2.0) * amp
            L[i] += v
            R[i] += v

    def add_hat(
        self,
        t0: float,
        amp: float = 0.019,
        pan: float = 0.0,
        seed: int = 1,
        d: float = 0.026,
    ) -> None:
        rng = random.Random(seed)
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        span = max(1, s1 - s0)
        gL = math.cos((pan + 1.0) * math.pi / 4.0)
        gR = math.sin((pan + 1.0) * math.pi / 4.0)
        L, R = self.L, self.R
        prev = 0.0
        for i in range(s0, s1):
            p = (i - s0) / span
            n = rng.uniform(-1.0, 1.0)
            hp = n - prev * 0.88
            prev = n
            v = hp * math.exp(-p * 19.0) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_whoosh(
        self,
        t0: float,
        d: float = 0.26,
        amp: float = 0.15,
        seed: int = 1,
    ) -> None:
        rng = random.Random(seed)
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        span = max(1, s1 - s0)
        L, R = self.L, self.R
        p1 = p2 = 0.0
        for i in range(s0, s1):
            p = (i - s0) / span
            s_curve = math.sin(p * math.pi)
            env = s_curve ** 1.4
            a = 0.05 + 0.36 * s_curve
            n = rng.uniform(-1.0, 1.0)
            p1 += a * (n - p1)
            p2 += a * 0.44 * (p1 - p2)
            v = (p1 - p2) * env * amp
            pan = -0.6 + 1.2 * p
            L[i] += v * math.cos((pan + 1.0) * math.pi / 4.0)
            R[i] += v * math.sin((pan + 1.0) * math.pi / 4.0)

    def add_riser(
        self,
        t0: float,
        d: float = 0.95,
        f0: float = 220.0,
        f1: float = 1440.0,
        amp: float = 0.052,
        seed: int = 11,
    ) -> None:
        rng = random.Random(seed)
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        span = max(1, s1 - s0)
        sr = self.sr
        L, R = self.L, self.R
        ratio = f1 / f0
        ph = lp = 0.0
        for i in range(s0, s1):
            p = (i - s0) / span
            env = (p ** 2.0) * (1.0 if p < 0.96 else max(0.0, (1.0 - p) / 0.04))
            freq = f0 * (ratio ** (p ** 1.35))
            ph += 2.0 * math.pi * freq / sr
            a = 0.03 + 0.36 * p
            lp += a * (rng.uniform(-1.0, 1.0) - lp)
            v = (0.5 * math.sin(ph) + 0.5 * lp) * env * amp
            pan = 0.32 * math.sin(p * math.pi * 4.0)
            L[i] += v * math.cos((pan + 1.0) * math.pi / 4.0)
            R[i] += v * math.sin((pan + 1.0) * math.pi / 4.0)

    def add_sub(
        self,
        t0: float,
        f0: float = 155.0,
        f1: float = 36.0,
        d: float = 0.48,
        amp: float = 0.23,
    ) -> None:
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        span = max(1, s1 - s0)
        sr = self.sr
        L, R = self.L, self.R
        ratio = f1 / f0
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / span
            ph += 2.0 * math.pi * (f0 * (ratio ** p)) / sr
            v = math.sin(ph) * math.exp(-p * 3.4) * math.sin(min(1.0, p * 26.0) * math.pi / 2.0) * amp
            L[i] += v
            R[i] += v

    def add_pop(
        self,
        t0: float,
        f0: float = 680.0,
        f1: float = 280.0,
        d: float = 0.08,
        amp: float = 0.095,
        pan: float = 0.0,
    ) -> None:
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        span = max(1, s1 - s0)
        sr = self.sr
        gL = math.cos((pan + 1.0) * math.pi / 4.0)
        gR = math.sin((pan + 1.0) * math.pi / 4.0)
        L, R = self.L, self.R
        ratio = f1 / f0
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / span
            ph += 2.0 * math.pi * (f0 * (ratio ** p)) / sr
            v = math.sin(ph) * math.exp(-p * 6.8) * math.sin(min(1.0, p * 12.0) * math.pi / 2.0) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_glitch_crash(
        self,
        t0: float,
        amp: float = 0.16,
        seed: int = 99,
        d: float = 0.24,
    ) -> None:
        rng = random.Random(seed)
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        sr = self.sr
        L, R = self.L, self.R
        ph = 0.0
        for i in range(s0, s1):
            dt = (i - s0) / sr
            p = dt / d
            freq = 420.0 * math.exp(-p * 6.0) + 65.0
            ph += 2.0 * math.pi * freq / sr
            nz = rng.uniform(-1.0, 1.0) * math.exp(-p * 14.0) * 0.45
            cr = math.sin(ph) * math.exp(-p * 8.5) * 0.65
            v = (cr + nz) * amp
            L[i] += v
            R[i] += v

    def add_vault_slam(
        self,
        t0: float,
        amp: float = 0.26,
        seed: int = 42,
        d: float = 0.34,
    ) -> None:
        rng = random.Random(seed)
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        sr = self.sr
        L, R = self.L, self.R
        two_pi = 2.0 * math.pi
        for i in range(s0, s1):
            dt = (i - s0) / sr
            p = dt / d
            sub = math.sin(two_pi * (140.0 * math.exp(-p * 9.0) + 42.0) * dt) * math.exp(-p * 7.2) * 0.78
            ring = (
                math.sin(two_pi * 640.0 * dt) * math.exp(-p * 20.0) * 0.22
                + math.sin(two_pi * 1380.0 * dt) * math.exp(-p * 28.0) * 0.14
            )
            snap = rng.uniform(-1.0, 1.0) * math.exp(-p * 52.0) * 0.46
            v = (sub + ring + snap) * amp
            L[i] += v
            R[i] += v

    def add_ricochet(
        self,
        t0: float,
        amp: float = 0.11,
        pan: float = 0.35,
        d: float = 0.18,
    ) -> None:
        s0, s1 = self._window(t0, d)
        if s1 <= s0:
            return
        span = max(1, s1 - s0)
        sr = self.sr
        gL = math.cos((pan + 1.0) * math.pi / 4.0)
        gR = math.sin((pan + 1.0) * math.pi / 4.0)
        L, R = self.L, self.R
        ph = 0.0
        for i in range(s0, s1):
            p = (i - s0) / span
            freq = 920.0 * (0.42 ** p) + 320.0
            ph += 2.0 * math.pi * freq / sr
            v = math.sin(ph) * math.exp(-p * 9.0) * amp
            L[i] += v * gL
            R[i] += v * gR

    def add_chime(
        self,
        t0: float,
        notes: Sequence[float],
        amp: float = 0.062,
        spread: float = 0.042,
        rel: float = 0.78,
    ) -> None:
        for k, f in enumerate(notes):
            self.add_pad(
                t0 + k * spread,
                rel + 0.14,
                [f, f * 2.0],
                amp=amp * (0.86 ** k),
                atk=0.008,
                rel=rel,
                detune=0.0018,
            )

    def apply_duck_drop(
        self,
        t0: float,
        t1: float,
        floor: float = 0.08,
        ramp_down: float = 0.30,
        ramp_up: float = 0.30,
    ) -> None:
        """Duck the stereo bed smoothly down to `floor` over [t0, t1] for reveal pauses."""
        if t1 <= t0:
            return
        span_t = t1 - t0
        if ramp_down + ramp_up > span_t:
            scale = span_t / (ramp_down + ramp_up)
            ramp_down *= scale
            ramp_up *= scale
        s0 = max(0, int(t0 * self.sr))
        s1 = min(self.n_samples, int(t1 * self.sr))
        if s1 <= s0:
            return
        sr = self.sr
        L, R = self.L, self.R
        drop_range = 1.0 - floor
        for i in range(s0, s1):
            tm = i / sr
            if ramp_down > 0.0 and tm < t0 + ramp_down:
                g = max(floor, 1.0 - (tm - t0) / ramp_down * drop_range)
            elif ramp_up > 0.0 and tm > t1 - ramp_up:
                g = min(1.0, floor + (tm - (t1 - ramp_up)) / ramp_up * drop_range)
            else:
                g = floor
            L[i] *= g
            R[i] *= g

    def mix_and_master(
        self,
        voice_pcm: Sequence[int],
        voice_env: Sequence[float],
        block: int,
        out_m4a: str,
        target_lufs: float = -14.0,
        true_peak: float = -1.0,
        lra: float = 9.0,
        *,
        duck_depth: float = 0.56,
        bed_gain: float = 0.92,
        voice_gain: float = 0.95,
        fade_in: float = 0.04,
        fade_out: float = 0.45,
        bitrate: str = "192k",
        cleanup_wavs: bool = True,
    ) -> dict:
        """Mix voice + sidechain-ducked bed, peak-normalize, run dual-pass ffmpeg loudnorm, and clean temp WAVs."""
        out_abs = os.path.abspath(out_m4a)
        out_dir = os.path.dirname(out_abs)
        if out_dir:
            os.makedirs(out_dir, exist_ok=True)

        N = self.n_samples
        sr = self.sr
        total_dur = self.duration
        L, R = self.L, self.R
        n_voice = len(voice_pcm)
        max_env_idx = len(voice_env) - 1
        safe_block = max(1, int(block))

        mix_L = [0.0] * N
        mix_R = [0.0] * N
        max_pcm = 0.0
        for i in range(N):
            tm = i / sr
            if max_env_idx >= 0:
                env_val = voice_env[min(max_env_idx, i // safe_block)]
                v_duck = 1.0 - duck_depth * env_val
            else:
                v_duck = 1.0
            if fade_in > 0.0 and tm < fade_in:
                fade = tm / fade_in
            elif fade_out > 0.0 and tm > total_dur - fade_out:
                fade = max(0.0, (total_dur - tm) / fade_out)
            else:
                fade = 1.0
            bed_scale = v_duck * fade * bed_gain
            bl = L[i] * bed_scale
            br = R[i] * bed_scale
            idx = i * 2
            if idx + 1 < n_voice:
                vl = voice_pcm[idx] / 32768.0
                vr = voice_pcm[idx + 1] / 32768.0
            else:
                vl = vr = 0.0
            ml = vl * voice_gain + bl
            mr = vr * voice_gain + br
            mix_L[i] = ml
            mix_R[i] = mr
            al = abs(ml)
            ar = abs(mr)
            if al > max_pcm:
                max_pcm = al
            if ar > max_pcm:
                max_pcm = ar

        norm = 0.95 / max(1e-6, max_pcm)
        fd, tmp_mix_wav = tempfile.mkstemp(prefix="_brodev_premaster_", suffix=".wav", dir=out_dir)
        os.close(fd)

        try:
            with wave.open(tmp_mix_wav, "wb") as wf:
                wf.setnchannels(2)
                wf.setsampwidth(2)
                wf.setframerate(sr)
                buf = bytearray(N * 4)
                scale = norm * 32767.0
                for i in range(N):
                    li = max(-32767, min(32767, int(mix_L[i] * scale)))
                    ri = max(-32767, min(32767, int(mix_R[i] * scale)))
                    struct.pack_into("<hh", buf, i * 4, li, ri)
                wf.writeframes(buf)

            p1 = subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    tmp_mix_wav,
                    "-af",
                    f"loudnorm=I={target_lufs}:TP={true_peak}:LRA={lra}:print_format=json",
                    "-f",
                    "null",
                    "-",
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
            if match is None:
                raise RuntimeError("Failed to parse ffmpeg loudnorm JSON stats from stderr")
            stats = json.loads(match.group(0))
            ln = (
                f"loudnorm=I={target_lufs}:TP={true_peak}:LRA={lra}:"
                f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
                f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
                f"offset={stats['target_offset']}:linear=true"
            )
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    tmp_mix_wav,
                    "-af",
                    ln,
                    "-c:a",
                    "aac",
                    "-b:a",
                    bitrate,
                    "-ar",
                    str(sr),
                    out_abs,
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            return {
                "out_m4a": out_abs,
                "duration_s": total_dur,
                "size_bytes": os.path.getsize(out_abs),
                "target_lufs": target_lufs,
                "true_peak": true_peak,
                "lra": lra,
                "loudnorm": stats,
            }
        finally:
            if cleanup_wavs:
                paths = [tmp_mix_wav, *self._temp_wavs]
                self._temp_wavs.clear()
                for p in paths:
                    if os.path.exists(p):
                        os.remove(p)
