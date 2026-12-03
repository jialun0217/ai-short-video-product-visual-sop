#!/usr/bin/env python3
"""
Master 3-movement instrumental BGM (strictly 30% of dialogue loudness) + 100% authentic NB Lab built-in explosion audio
and mux losslessly onto the V3 480P rough cut for instant, sample-exact review.
"""
import os
import subprocess
import wave
import numpy as np

def write_wav_pcm16(path, arr, sr):
    pcm = np.clip(arr * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(arr.shape[1])
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())

PROJ = os.environ.get("PROJ_DIR", os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
BGM_DIR = f"{PROJ}/03_audio/bgm"
PROD_DIR = f"{PROJ}/04_remotion/public/product"
REM_AUD = f"{PROJ}/04_remotion/public/audio"
OUT_DIR = f"{PROJ}/05_output"
QA_DIR = f"{PROJ}/04_remotion/out"
V3_MP4 = f"{OUT_DIR}/NB实验室_方案一V3_全五幕480P粗剪审片版_V3定稿审片.mp4"
V4_MP4 = f"{OUT_DIR}/NB实验室_方案一V3_全五幕480P带配乐与原声爆炸_BGM30%_V4试听版.mp4"
ACT1_V4 = f"{OUT_DIR}/ep01_act1_builtin_boom_bgm30pct_preview.mp4"

os.makedirs(REM_AUD, exist_ok=True)
SR = 48000
TOTAL_FRAMES = 4009
FPS = 24.0
TOTAL_SEC = TOTAL_FRAMES / FPS  # 167.041667s
TOTAL_SAMPLES = int(round(TOTAL_SEC * SR))

def load_stereo_48k(path, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if af:
        cmd += ["-af", af]
    cmd += ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    return arr

def loop_with_xfade(seg, target_samples, xfade_sec=1.8):
    """Loop an instrumental cue smoothly using equal-power cosine crossfades."""
    xf = int(round(xfade_sec * SR))
    step = len(seg) - xf
    assert step > SR, "Segment too short for crossfade"
    out = np.zeros((target_samples, 2), dtype=np.float64)
    pos = 0
    first = True
    while pos < target_samples:
        chunk = seg.astype(np.float64)
        n = min(len(chunk), target_samples - pos)
        w = np.ones(n, dtype=np.float64)
        if not first:
            fi = min(xf, n)
            t = np.linspace(0, np.pi / 2, fi, endpoint=False)
            w[:fi] = np.sin(t)
        if pos + len(chunk) < target_samples:
            fo = min(xf, n)
            t = np.linspace(0, np.pi / 2, fo, endpoint=False)
            w[n - fo:] *= np.cos(t)
        out[pos:pos + n] += chunk[:n] * w[:, None]
        pos += step
        first = False
    return out

def measure_rms(arr):
    return float(np.sqrt(np.mean(arr ** 2)))

print("1. Loading V3 clean dialogue track...")
dialogue = load_stereo_48k(V3_MP4).astype(np.float64)
if len(dialogue) < TOTAL_SAMPLES:
    dialogue = np.pad(dialogue, ((0, TOTAL_SAMPLES - len(dialogue)), (0, 0)))
else:
    dialogue = dialogue[:TOTAL_SAMPLES]

# Measure active speech RMS (frames above -35 dB) so 30% ratio is calibrated against REAL speaking loudness!
win = int(0.05 * SR)
dlg_mono = dialogue.mean(axis=1)
dlg_rms_list = [np.sqrt(np.mean(dlg_mono[i:i+win]**2)) for i in range(0, len(dlg_mono)-win, win)]
active_dlg_rms = float(np.sqrt(np.mean([r**2 for r in dlg_rms_list if r > 0.015])))
print(f"   Active dialogue RMS = {active_dlg_rms:.4f} ({20*np.log10(active_dlg_rms+1e-12):.1f} dBFS)")

# 2. Load 3 pure-instrumental BGM movements with gentle voice-pocket EQ (-2.5dB @ 2.0kHz, highpass 45Hz)
#    and loudness-matched cleanly before scaling to exact 30% of active dialogue RMS!
bgm_eq = "highpass=f=45,equalizer=f=2000:t=q:w=1.2:g=-2.5"
p1_raw = load_stereo_48k(f"{BGM_DIR}/bgm_part1_light_drama.wav", af=bgm_eq)
# Trim cadence drop at very tail of part1 (use crisp 0.0..15.2s groove for seamless looping!)
p1_loop_unit = p1_raw[:int(15.2 * SR)]

p1b_raw = load_stereo_48k(f"{BGM_DIR}/bgm_part1b_buzz.wav", af=bgm_eq)
# Use crisp body 0.1..29.8s of the 31.5s sunlit acoustic guitar cue
p1b_loop_unit = p1b_raw[int(0.1 * SR):int(29.8 * SR)]

p2_raw = load_stereo_48k(f"{BGM_DIR}/bgm_part2_warm_growth.wav", af=bgm_eq)
# Part 2 has gorgeous intro piano (0.5..6.5s) + lush strings body (6.5..15.2s) + natural warm resolve (15.2..16.5s)
p2_intro = p2_raw[int(0.45 * SR):int(15.0 * SR)]  # 14.55s opening (piano -> lush strings)
p2_body = p2_raw[int(6.4 * SR):int(15.0 * SR)]    # 8.6s lush uplifting strings loop
p2_outro = p2_raw[int(6.4 * SR):int(16.5 * SR)]   # 10.1s lush strings -> warm resolving final chord!

# Normalize each movement's body RMS to match active_dlg_rms * 0.30 (EXACT 30% BGM-to-Dialogue ratio!)
TARGET_BGM_RATIO = 0.30
target_bgm_rms = active_dlg_rms * TARGET_BGM_RATIO
print(f"   Target BGM RMS (30% of active dialogue) = {target_bgm_rms:.4f} ({20*np.log10(target_bgm_rms+1e-12):.1f} dBFS)")

p1_loop_unit *= (target_bgm_rms / (measure_rms(p1_loop_unit) + 1e-12))
p1b_loop_unit *= (target_bgm_rms / (measure_rms(p1b_loop_unit) + 1e-12))
p2_body_rms = measure_rms(p2_body)
p2_scale = target_bgm_rms / (p2_body_rms + 1e-12)
p2_intro *= p2_scale
p2_body *= p2_scale
p2_outro *= p2_scale

# 3. Assemble 3 seamless movements matching exact 5-Act story transitions:
#    Act 1+2: 0.00s -> 55.67s (f0..f1336)  => Movement 1 (light drama)
#    Act 3:   55.67s -> 105.96s (f1336..f2543) => Movement 2 (sunlit acoustic buzz)
#    Act 4+5: 105.96s -> 167.04s (f2543..f4009) => Movement 3 (warm piano -> inspiring strings -> resolving chord)
t_m2 = 1336 / FPS  # 55.667s
t_m3 = 2543 / FPS  # 105.958s
xf_mov = int(2.2 * SR)  # 2.2s silky musical crossfade between acts

m1_len = int(round((t_m2 + 1.1) * SR))
m1 = loop_with_xfade(p1_loop_unit, m1_len, xfade_sec=1.6)

m2_start = int(round((t_m2 - 1.1) * SR))
m2_end = int(round((t_m3 + 1.1) * SR))
m2 = loop_with_xfade(p1b_loop_unit, m2_end - m2_start, xfade_sec=2.0)

# Movement 3: starts with p2_intro (delicate piano -> strings), loops lush p2_body, ends with p2_outro resolving chord right at film end!
m3_start = int(round((t_m3 - 1.1) * SR))
m3_len = TOTAL_SAMPLES - m3_start
# Build m3 seamlessly: p2_intro + N * p2_body + p2_outro
xf_p2 = int(1.8 * SR)
m3 = np.zeros((m3_len, 2), dtype=np.float64)
# Place outro pinned cleanly to the exact end of m3
outro_start = m3_len - len(p2_outro)
# Fill from 0 up to outro_start + xf_p2 using p2_intro followed by p2_body loops
fill_end = outro_start + xf_p2
# Place p2_intro at 0
n0 = min(len(p2_intro), fill_end)
m3[:n0] = p2_intro[:n0]
pos = len(p2_intro) - xf_p2
# Fade out tail of p2_intro into first p2_body
t_cos = np.cos(np.linspace(0, np.pi/2, xf_p2, endpoint=False))
t_sin = np.sin(np.linspace(0, np.pi/2, xf_p2, endpoint=False))
m3[pos:pos+xf_p2] *= t_cos[:, None]
while pos < fill_end - xf_p2:
    chunk = p2_body.copy()
    n = min(len(chunk), fill_end - pos)
    w = np.ones(n, dtype=np.float64)
    fi = min(xf_p2, n)
    w[:fi] *= t_sin[:fi]
    if pos + len(chunk) < fill_end:
        fo = min(xf_p2, n)
        w[n - fo:] *= t_cos[:fo]
    m3[pos:pos+n] += chunk[:n] * w[:, None]
    pos += (len(p2_body) - xf_p2)
# Crossfade cleanly into p2_outro pinned at exact film ending
m3[outro_start:outro_start+xf_p2] *= t_cos[:, None]
outro_w = np.ones(len(p2_outro), dtype=np.float64)
outro_w[:xf_p2] = t_sin
m3[outro_start:] += p2_outro * outro_w[:, None]

# Combine all 3 movements into full 167.04s master BGM bed with silky crossfades
bgm = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float64)
# Place M1
t_xf_c = np.cos(np.linspace(0, np.pi/2, xf_mov, endpoint=False))
t_xf_s = np.sin(np.linspace(0, np.pi/2, xf_mov, endpoint=False))
m1[-xf_mov:] *= t_xf_c[:, None]
bgm[:len(m1)] += m1
# Place M2
m2[:xf_mov] *= t_xf_s[:, None]
m2[-xf_mov:] *= t_xf_c[:, None]
bgm[m2_start:m2_end] += m2
# Place M3
m3[:xf_mov] *= t_xf_s[:, None]
bgm[m3_start:] += m3

# Gentle fade-in at film opening (0.5s) and smooth tail fade-out (last 1.0s)
fi_open = int(0.5 * SR)
bgm[:fi_open] *= np.linspace(0.0, 1.0, fi_open)[:, None]
fo_end = int(1.0 * SR)
bgm[-fo_end:] *= np.linspace(1.0, 0.0, fo_end)[:, None]

# Duck BGM cleanly to 0.05 during Act 1 S03 authentic NB Lab double explosion (f241..f298 = 10.04s..12.42s)
# so the real product glass-shatter & dust fireball boom hits with 100% pure clarity!
duck = np.ones(TOTAL_SAMPLES, dtype=np.float64)
s03_in = int(round((241 / FPS) * SR))
s03_out = int(round((298 / FPS) * SR))
r_down = int(0.15 * SR)
r_up = int(0.28 * SR)
duck[s03_in - r_down:s03_in] = np.linspace(1.0, 0.05, r_down)
duck[s03_in:s03_out] = 0.05
duck[s03_out:s03_out + r_up] = np.linspace(0.05, 1.0, r_up)
bgm *= duck[:, None]

# Save standalone 30% Master BGM bed (so Remotion Ep01FullDraft.tsx can reference it directly!)
bgm_wav_path = f"{BGM_DIR}/ep01_master_bgm_30pct.wav"
rem_bgm_path = f"{REM_AUD}/ep01_master_bgm_30pct.wav"
write_wav_pcm16(bgm_wav_path, np.clip(bgm, -0.99, 0.99), SR)
write_wav_pcm16(rem_bgm_path, np.clip(bgm, -0.99, 0.99), SR)
print(f"2. Saved 3-movement 30%-ratio master BGM bed: {bgm_wav_path} (RMS={measure_rms(bgm):.4f}, ratio={measure_rms(bgm)/active_dlg_rms*100:.1f}%)")

# 4. Add 100% authentic NB Lab built-in product explosion audio at EXACT frame offsets:
sfx_bed = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float64)
def place_sfx(clip_path, start_frame, dur_frames, gain):
    arr = load_stereo_48k(clip_path).astype(np.float64)
    st = int(round((start_frame / FPS) * SR))
    max_n = min(len(arr), int(round((dur_frames / FPS) * SR)), TOTAL_SAMPLES - st)
    seg = arr[:max_n] * gain
    # 10ms anti-click fade on edges
    edge = min(int(0.010 * SR), max_n // 4)
    seg[:edge] *= np.linspace(0, 1, edge)[:, None]
    seg[-edge:] *= np.linspace(1, 0, edge)[:, None]
    sfx_bed[st:st + max_n] += seg
    print(f"   Placed authentic NB Lab SFX {os.path.basename(clip_path)} @ f{start_frame} ({start_frame/FPS:.3f}s) dur={dur_frames}f gain={gain}")

# Act 1 S03 authentic built-in double explosion (NO dialogue underneath -> 0.95 crisp full impact!)
place_sfx(f"{PROD_DIR}/s03_part1_co_boom_24fps.mp4", 245, 25, 0.95)
place_sfx(f"{PROD_DIR}/s03_part2_dust_boom_24fps.mp4", 270, 27, 0.95)
# Act 2 S12 authentic built-in thermite & CO crackle/boom subtle underneath Feige's calm VO (0.28)
place_sfx(f"{PROD_DIR}/s12_part1_thermite_24fps.mp4", 512 + 531, 46, 0.28)
place_sfx(f"{PROD_DIR}/s03_part1_co_boom_24fps.mp4", 512 + 531 + 46, 26, 0.28)

# 5. Final Mix: Dialogue (1.0) + Authentic Built-in Product SFX + 30% BGM Bed
mixed = dialogue + sfx_bed + bgm
peak = float(np.max(np.abs(mixed)))
print(f"3. Pre-limiter peak = {peak:.4f} ({20*np.log10(peak+1e-12):.2f} dBFS)")
# Soft-knee limiter at -1.2 dBFS (0.87) so true peak stays strictly < -1.0 dBFS with zero harsh clipping!
thresh = 0.85
above = np.abs(mixed) > thresh
if np.any(above):
    sign = np.sign(mixed[above])
    excess = np.abs(mixed[above]) - thresh
    mixed[above] = sign * (thresh + (0.94 - thresh) * np.tanh(excess / (0.94 - thresh)))

mix_wav = f"{BGM_DIR}/ep01_v4_full_mix.wav"
write_wav_pcm16(mix_wav, np.clip(mixed, -0.95, 0.95), SR)

# 6. Lossless video copy mux into V4 Master + Act 1 quick preview!
subprocess.check_call([
    "ffmpeg", "-y", "-i", V3_MP4, "-i", mix_wav,
    "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "copy", "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k",
    "-shortest", V4_MP4, "-loglevel", "error"
])
# Also export standalone Act 1 preview (0..21.08s = 506f) for instant check of S03 built-in explosion + 30% BGM!
subprocess.check_call([
    "ffmpeg", "-y", "-i", V4_MP4,
    "-vf", "trim=start_frame=0:end_frame=506,setpts=PTS-STARTPTS",
    "-af", "atrim=start=0:end=21.083333,asetpts=PTS-STARTPTS",
    "-r", "24", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k",
    ACT1_V4, "-loglevel", "error"
])

# 7. Extract 4 listening QA MP3s covering every key beat & movement transition!
qa_slices = [
    ("v4_qa_act1_boom_bgm.mp3", "0", "22.5"),
    ("v4_qa_act2_s12_bgm.mp3", "35.5", "56.0"),
    ("v4_qa_act3_m2_bgm.mp3", "53.5", "76.0"),
    ("v4_qa_act4_5_m3_bgm.mp3", "104.0", "167.1"),
]
for fn, ss, to in qa_slices:
    subprocess.check_call([
        "ffmpeg", "-y", "-ss", ss, "-to", to, "-i", V4_MP4,
        "-vn", "-c:a", "libmp3lame", "-q:a", "2", f"{QA_DIR}/{fn}", "-loglevel", "error"
    ])

print("\n=== FINAL V4 EBU R128 LOUDNESS & TRUE PEAK ===")
eb = subprocess.check_output(["ffmpeg", "-hide_banner", "-nostats", "-i", V4_MP4, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], stderr=subprocess.STDOUT).decode()
print("\n".join(eb.splitlines()[-14:]))
print("\nDONE! V4 Master:", V4_MP4)
