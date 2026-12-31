#!/usr/bin/env bash
# bro.dev — Instagram Reels & Web MP4 release verifier
# Usage: ./tracker/verify_reel.sh <video.mp4> [poster.webp|jpg]
set -euo pipefail

if [[ $# -lt 1 || $# -gt 2 ]]; then
  echo "Usage: $0 <video.mp4> [poster.webp|jpg]" >&2
  exit 1
fi

VIDEO="$1"
POSTER="${2:-}"

if [[ ! -f "$VIDEO" ]]; then
  echo "ERROR: Video file not found: $VIDEO" >&2
  exit 1
fi

if [[ -n "$POSTER" && ! -f "$POSTER" ]]; then
  echo "ERROR: Poster file not found: $POSTER" >&2
  exit 1
fi

for cmd in ffprobe ffmpeg python3; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "ERROR: Required tool not found in PATH: $cmd" >&2
    exit 1
  fi
done

python3 - "$VIDEO" "$POSTER" <<'PY'
import json
import os
import re
import struct
import subprocess
import sys
from fractions import Fraction

video_path = sys.argv[1]
poster_path = sys.argv[2]

rows = []  # (check, actual, expected, status)
hard_fails = 0
warns = 0


def add(check, actual, expected, status):
    global hard_fails, warns
    if status == "FAIL":
        hard_fails += 1
    elif status == "WARN":
        warns += 1
    rows.append((check, actual, expected, status))


def parse_fps(val):
    if not val or val in ("0/0", "N/A"):
        return None
    try:
        f = Fraction(val)
        return float(f) if f.denominator else None
    except (ValueError, ZeroDivisionError):
        return None


def inspect_mp4_boxes(path):
    """Walk top-level ISO BMFF boxes to verify moov precedes mdat."""
    file_size = os.path.getsize(path)
    pos = 0
    boxes = []
    with open(path, "rb") as fp:
        while pos + 8 <= file_size:
            fp.seek(pos)
            hdr = fp.read(8)
            if len(hdr) < 8:
                break
            size, btype_raw = struct.unpack(">I4s", hdr)
            btype = btype_raw.decode("latin1", errors="replace")
            hdr_len = 8
            if size == 1:
                ext = fp.read(8)
                if len(ext) < 8:
                    break
                size = struct.unpack(">Q", ext)[0]
                hdr_len = 16
            elif size == 0:
                size = file_size - pos
            if size < hdr_len:
                break
            boxes.append((btype, pos, size))
            pos += size
    return boxes


# 1. Probe container & streams
probe_cmd = [
    "ffprobe", "-v", "error",
    "-show_entries",
    "stream=codec_type,codec_name,width,height,pix_fmt,color_range,color_space,r_frame_rate,avg_frame_rate,sample_rate,channels",
    "-show_entries", "format=duration,size,format_name",
    "-of", "json",
    video_path,
]
probe_proc = subprocess.run(probe_cmd, capture_output=True, text=True)
if probe_proc.returncode != 0:
    print(f"ERROR: ffprobe failed on {video_path}:\n{probe_proc.stderr.strip()}", file=sys.stderr)
    sys.exit(1)

meta = json.loads(probe_proc.stdout)
streams = meta.get("streams", [])
fmt = meta.get("format", {})
vstream = next((s for s in streams if s.get("codec_type") == "video"), None)
astream = next((s for s in streams if s.get("codec_type") == "audio"), None)

if not vstream:
    add("Video Stream", "missing", "present", "FAIL")
else:
    w = vstream.get("width")
    h = vstream.get("height")
    res_ok = (w == 1080 and h == 1920)
    add("Resolution", f"{w}x{h}", "1080x1920", "PASS" if res_ok else "FAIL")

    r_fps = parse_fps(vstream.get("r_frame_rate"))
    a_fps = parse_fps(vstream.get("avg_frame_rate"))
    if r_fps is None:
        add("FPS", "unknown", "60 (warn 30)", "FAIL")
    elif abs(r_fps - 60.0) <= 0.05 and (a_fps is None or abs(a_fps - 60.0) <= 0.1):
        add("FPS", f"{r_fps:.2f} (avg {a_fps:.2f})" if a_fps else f"{r_fps:.2f}", "60 (warn 30)", "PASS")
    elif abs(r_fps - 30.0) <= 0.05 and (a_fps is None or abs(a_fps - 30.0) <= 0.1):
        add("FPS", f"{r_fps:.2f} (avg {a_fps:.2f})" if a_fps else f"{r_fps:.2f}", "60 (warn 30)", "WARN")
    else:
        add("FPS", f"r={r_fps:.2f}, avg={a_fps:.2f}" if a_fps else f"{r_fps:.2f}", "60 (warn 30)", "FAIL")

    codec = vstream.get("codec_name", "unknown")
    add("Video Codec", codec, "h264", "PASS" if codec == "h264" else "FAIL")

    pix_fmt = vstream.get("pix_fmt", "unknown")
    add("Pixel Format", pix_fmt, "yuv420p", "PASS" if pix_fmt == "yuv420p" else "FAIL")

    color_range = vstream.get("color_range", "unknown")
    add("Color Range", color_range, "tv", "PASS" if color_range == "tv" else "FAIL")

    color_space = vstream.get("color_space", "unknown")
    add("Color Space", color_space, "bt709", "PASS" if color_space == "bt709" else "FAIL")

# 2. Faststart (moov before mdat)
boxes = inspect_mp4_boxes(video_path)
moov_off = next((off for t, off, _ in boxes if t == "moov"), None)
mdat_off = next((off for t, off, _ in boxes if t == "mdat"), None)
if moov_off is not None and mdat_off is not None:
    faststart_ok = moov_off < mdat_off
    add("Faststart", f"moov@{moov_off} < mdat@{mdat_off}" if faststart_ok else f"mdat@{mdat_off} < moov@{moov_off}", "moov before mdat", "PASS" if faststart_ok else "FAIL")
elif moov_off is not None:
    add("Faststart", f"moov@{moov_off} (no mdat)", "moov before mdat", "FAIL")
else:
    add("Faststart", "moov box missing", "moov before mdat", "FAIL")

# 3. Duration
dur_raw = fmt.get("duration")
try:
    dur = float(dur_raw)
except (TypeError, ValueError):
    dur = None

if dur is None:
    add("Duration", "unknown", "<=58.5s (fail >75s)", "FAIL")
elif dur <= 58.5:
    add("Duration", f"{dur:.2f}s", "<=58.5s (warn <=65s, fail >75s)", "PASS")
elif dur <= 65.0:
    add("Duration", f"{dur:.2f}s", "<=58.5s (warn <=65s, fail >75s)", "WARN")
elif dur <= 75.0:
    add("Duration", f"{dur:.2f}s (>65s target)", "<=58.5s (warn <=65s, fail >75s)", "WARN")
else:
    add("Duration", f"{dur:.2f}s", "<=58.5s (warn <=65s, fail >75s)", "FAIL")

# 4. File size (< 50 MB IG safe, decimal 50,000,000 bytes)
size_bytes = os.path.getsize(video_path)
size_mb = size_bytes / 1_000_000
size_mib = size_bytes / (1024 * 1024)
size_ok = size_bytes < 50_000_000
add("File Size", f"{size_mb:.2f} MB ({size_mib:.2f} MiB)", "< 50.00 MB", "PASS" if size_ok else "FAIL")

# 5. Audio loudness & true peak (ITU-R BS.1770 / EBU R128)
if not astream:
    add("Audio Stream", "missing", "present (AAC)", "FAIL")
    add("Audio Loudness", "n/a", "-14.0 +/- 0.4 LUFS", "FAIL")
    add("Audio True Peak", "n/a", "<= -0.8 dBTP", "FAIL")
else:
    ebur_cmd = [
        "ffmpeg", "-hide_banner", "-nostats",
        "-i", video_path, "-vn",
        "-af", "ebur128=peak=true",
        "-f", "null", "-",
    ]
    ebur_proc = subprocess.run(ebur_cmd, capture_output=True, text=True)
    log = ebur_proc.stderr
    # Grab the final Summary block after "Integrated loudness:" and "True peak:"
    i_matches = re.findall(r"Integrated loudness:\s+I:\s+(-?\d+(?:\.\d+)?)\s+LUFS", log)
    tp_matches = re.findall(r"True peak:\s+Peak:\s+(-?\d+(?:\.\d+)?)\s+dBFS", log)
    if i_matches:
        lufs = float(i_matches[-1])
        lufs_ok = -14.4 <= lufs <= -13.6
        add("Audio Loudness", f"{lufs:.1f} LUFS", "-14.0 +/- 0.4 LUFS", "PASS" if lufs_ok else "FAIL")
    else:
        add("Audio Loudness", "parse error", "-14.0 +/- 0.4 LUFS", "FAIL")

    if tp_matches:
        tp = float(tp_matches[-1])
        tp_ok = tp <= -0.8
        add("Audio True Peak", f"{tp:.1f} dBTP", "<= -0.8 dBTP", "PASS" if tp_ok else "FAIL")
    else:
        add("Audio True Peak", "parse error", "<= -0.8 dBTP", "FAIL")

# 6. Optional poster check
if poster_path:
    p_size = os.path.getsize(poster_path)
    p_kb = p_size / 1024
    ext = os.path.splitext(poster_path)[1].lower()
    if p_size == 0:
        add("Poster File", "empty (0 B)", "non-empty .webp/.jpg", "FAIL")
    elif ext == ".webp":
        p_ok = p_size < 150 * 1024
        add("Poster Size (.webp)", f"{p_kb:.1f} KB ({p_size} B)", "< 150 KB", "PASS" if p_ok else "FAIL")
    elif ext in (".jpg", ".jpeg"):
        p_ok = p_size < 650 * 1024
        add("Poster Size (.jpg)", f"{p_kb:.1f} KB ({p_size} B)", "< 650 KB", "PASS" if p_ok else "FAIL")
    else:
        add("Poster Type", ext or "(none)", ".webp or .jpg", "FAIL")

# Render crisp table
col_w = [
    max(len("CHECK"), max(len(r[0]) for r in rows)),
    max(len("ACTUAL"), max(len(r[1]) for r in rows)),
    max(len("EXPECTED"), max(len(r[2]) for r in rows)),
    len("STATUS"),
]
sep = "+-" + "-+-".join("-" * w for w in col_w) + "-+"
header = f"| {'CHECK':<{col_w[0]}} | {'ACTUAL':<{col_w[1]}} | {'EXPECTED':<{col_w[2]}} | {'STATUS':<{col_w[3]}} |"

print(f"Video : {video_path}")
if poster_path:
    print(f"Poster: {poster_path}")
print(sep)
print(header)
print(sep)
for c, a, e, s in rows:
    print(f"| {c:<{col_w[0]}} | {a:<{col_w[1]}} | {e:<{col_w[2]}} | {s:<{col_w[3]}} |")
print(sep)

pass_count = sum(1 for r in rows if r[3] == "PASS")
print(f"Summary: PASS={pass_count}  WARN={warns}  FAIL={hard_fails}  ->  {'PASSED' if hard_fails == 0 else 'FAILED'}")
sys.exit(0 if hard_fails == 0 else 1)
PY
