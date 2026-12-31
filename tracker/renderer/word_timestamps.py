"""
Extract speech segment and word-level timing JSON from a voiceover audio file.

Usage:
    python3 word_timestamps.py <audio.mp3> <out.json> [--script <txt>]

Uses `faster_whisper` with real word timestamps when already installed.
Otherwise falls back cleanly to `ffmpeg -af silencedetect=noise=-34dB:d=0.18`
(zero pip installs) and optionally distributes script words proportionally
across detected speech segments.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import subprocess
import sys


def get_duration(path: str) -> float:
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


def tokenize_script(script_path: str) -> list[str]:
    """Read script text, strip bracketed stage tags like [curious]/[pause], return spoken tokens."""
    with open(script_path, "r", encoding="utf-8") as fh:
        raw = fh.read()
    cleaned = re.sub(r"\[[^\]]*\]", " ", raw)
    tokens: list[str] = []
    for tok in cleaned.split():
        # Skip standalone punctuation/dashes (e.g., "—", "–", "-")
        if any(ch.isalnum() for ch in tok):
            tokens.append(tok)
    return tokens


def _word_weight(token: str) -> float:
    alnum_len = sum(1 for ch in token if ch.isalnum())
    base = float(max(2, alnum_len))
    if token.endswith((".", "?", "!")):
        base += 2.0
    elif token.endswith((",", ":", ";")):
        base += 1.0
    return base


def distribute_words_over_segments(
    tokens: list[str],
    segments: list[dict],
) -> list[dict]:
    """Assign ordered script tokens across detected speech segments using character-weighted timing."""
    if not tokens or not segments:
        return []

    seg_durs = [max(0.001, seg["end"] - seg["start"]) for seg in segments]
    total_speech = sum(seg_durs)
    weights = [_word_weight(tok) for tok in tokens]
    total_weight = sum(weights)

    cum_seg_end: list[float] = []
    acc = 0.0
    for d in seg_durs:
        acc += d
        cum_seg_end.append(acc / total_speech)

    buckets: list[list[tuple[str, float]]] = [[] for _ in segments]
    w_acc = 0.0
    seg_idx = 0
    last_seg = len(segments) - 1
    for tok, w in zip(tokens, weights):
        mid_frac = (w_acc + 0.5 * w) / total_weight
        w_acc += w
        while seg_idx < last_seg and mid_frac > cum_seg_end[seg_idx]:
            seg_idx += 1
        buckets[seg_idx].append((tok, w))

    words: list[dict] = []
    for idx, (seg, items) in enumerate(zip(segments, buckets)):
        if not items:
            continue
        seg_start = seg["start"]
        seg_span = max(0.0, seg["end"] - seg_start)
        bucket_w = sum(w for _, w in items)
        cur = seg_start
        for k, (tok, w) in enumerate(items):
            if k == len(items) - 1:
                w_end = seg["end"]
            else:
                w_end = cur + seg_span * (w / bucket_w)
            words.append(
                {
                    "word": tok,
                    "start": round(cur, 3),
                    "end": round(max(cur, w_end), 3),
                    "segment_index": seg["index"],
                    "estimated": True,
                }
            )
            cur = w_end
    return words


def extract_with_faster_whisper(
    audio_path: str,
    duration_s: float,
    model_size: str = "base",
) -> dict:
    from faster_whisper import WhisperModel  # type: ignore[import-not-found]

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    raw_segments, _info = model.transcribe(audio_path, word_timestamps=True)
    segments: list[dict] = []
    words: list[dict] = []
    for idx, seg in enumerate(raw_segments):
        start = round(max(0.0, float(seg.start)), 3)
        end = round(min(duration_s, float(seg.end)), 3)
        dur = round(max(0.0, end - start), 3)
        segments.append(
            {
                "index": idx,
                "start": start,
                "end": end,
                "dur": dur,
                "text": (seg.text or "").strip(),
            }
        )
        for w in seg.words or []:
            tok = (w.word or "").strip()
            if not tok:
                continue
            words.append(
                {
                    "word": tok,
                    "start": round(max(0.0, float(w.start)), 3),
                    "end": round(min(duration_s, float(w.end)), 3),
                    "segment_index": idx,
                    "probability": round(float(w.probability), 4),
                    "estimated": False,
                }
            )
    return {
        "duration_s": round(duration_s, 3),
        "engine": "faster_whisper",
        "segments": segments,
        "words": words,
    }


def extract_with_silencedetect(
    audio_path: str,
    duration_s: float,
    *,
    noise_db: float = -34.0,
    min_silence: float = 0.18,
    script_path: str | None = None,
) -> dict:
    af = f"silencedetect=noise={noise_db:g}dB:d={min_silence:g}"
    proc = subprocess.run(
        ["ffmpeg", "-i", audio_path, "-af", af, "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=True,
    )

    silences: list[tuple[float, float]] = []
    cur_start: float | None = None
    start_re = re.compile(r"silence_start:\s*([0-9.eE+-]+)")
    end_re = re.compile(r"silence_end:\s*([0-9.eE+-]+)")
    for line in proc.stderr.splitlines():
        ms = start_re.search(line)
        if ms:
            cur_start = max(0.0, float(ms.group(1)))
            continue
        me = end_re.search(line)
        if me:
            s_end = min(duration_s, float(me.group(1)))
            s_start = 0.0 if cur_start is None else cur_start
            if s_end > s_start:
                silences.append((s_start, s_end))
            cur_start = None
    if cur_start is not None and cur_start < duration_s:
        silences.append((cur_start, duration_s))

    segments: list[dict] = []
    cursor = 0.0
    for s_start, s_end in silences:
        if s_start - cursor >= 0.03:
            start = round(cursor, 3)
            end = round(s_start, 3)
            segments.append(
                {
                    "index": len(segments),
                    "start": start,
                    "end": end,
                    "dur": round(end - start, 3),
                }
            )
        cursor = max(cursor, s_end)
    if duration_s - cursor >= 0.03:
        start = round(cursor, 3)
        end = round(duration_s, 3)
        segments.append(
            {
                "index": len(segments),
                "start": start,
                "end": end,
                "dur": round(end - start, 3),
            }
        )

    words: list[dict] = []
    if script_path:
        tokens = tokenize_script(script_path)
        words = distribute_words_over_segments(tokens, segments)

    return {
        "duration_s": round(duration_s, 3),
        "engine": "ffmpeg_silencedetect",
        "segments": segments,
        "words": words,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Extract speech segment and word timestamps from audio to JSON."
    )
    parser.add_argument("audio", help="Input audio file (e.g., .mp3)")
    parser.add_argument("out_json", help="Output JSON path")
    parser.add_argument("--script", default=None, help="Optional voiceover script .txt for proportional word alignment")
    parser.add_argument("--noise-db", type=float, default=-34.0, help="ffmpeg silencedetect noise threshold in dB")
    parser.add_argument("--min-silence", type=float, default=0.18, help="ffmpeg silencedetect minimum silence duration in seconds")
    parser.add_argument("--model", default="base", help="faster_whisper model name if installed")
    args = parser.parse_args(argv)

    if not os.path.isfile(args.audio):
        print(f"[word_timestamps] Audio file not found: {args.audio}", file=sys.stderr)
        return 1
    if args.script and not os.path.isfile(args.script):
        print(f"[word_timestamps] Script file not found: {args.script}", file=sys.stderr)
        return 1

    duration_s = get_duration(args.audio)
    has_faster_whisper = importlib.util.find_spec("faster_whisper") is not None
    if has_faster_whisper:
        data = extract_with_faster_whisper(args.audio, duration_s, model_size=args.model)
    else:
        data = extract_with_silencedetect(
            args.audio,
            duration_s,
            noise_db=args.noise_db,
            min_silence=args.min_silence,
            script_path=args.script,
        )

    out_dir = os.path.dirname(os.path.abspath(args.out_json))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
    with open(args.out_json, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write("\n")

    print(
        f"[word_timestamps] engine={data['engine']} duration_s={data['duration_s']} "
        f"segments={len(data['segments'])} words={len(data['words'])} -> {args.out_json}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
