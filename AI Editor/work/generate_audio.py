import json
import os
import subprocess
import numpy as np
import wave

WORK_DIR = r"c:\Users\ADMIN\OneDrive\Desktop\REELS SOFTWARE\AI Editor\work"
os.makedirs(WORK_DIR, exist_ok=True)

SCENES = [
    {
        "id": 1,
        "title": "THE SILENT REVOLUTION",
        "subtitle": "CHAPTER 01",
        "text": "Every century, one invention quietly rewrites the rules of human civilization. Today, that invention is artificial intelligence. Behind silent rows of fiber optics and silicon, machines are learning not just to calculate, but to see, listen, and create."
    },
    {
        "id": 2,
        "title": "FROM ANCIENT LOGIC TO SILICON",
        "subtitle": "CHAPTER 02",
        "text": "This story did not begin in a modern lab. For thousands of years, mathematicians and thinkers mapped patterns in the stars and numbers. Today, those same timeless ideas live inside microchips smaller than a fingernail, running billions of operations every second."
    },
    {
        "id": 3,
        "title": "THE NEW CREATIVE PARTNER",
        "subtitle": "CHAPTER 03",
        "text": "Artificial intelligence is no longer just a tool for scientists. Across the world, engineers, filmmakers, and solo creators are building entire studios from a single laptop. One clear idea can now become a script, a visual world, and a finished film in minutes."
    },
    {
        "id": 4,
        "title": "TOMORROW IS ALREADY HERE",
        "subtitle": "CHAPTER 04",
        "text": "From Bengaluru to Silicon Valley, the future belongs to the curious. The real question is no longer whether AI will change the world. The question is: what will you create with it?"
    }
]

def tts_windows(text, out_wav):
    raw_wav = out_wav.replace(".wav", "_raw.wav")
    safe_text = text.replace("'", "''")
    ps_script = f"""
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = $synth.GetInstalledVoices() | Where-Object {{ $_.Enabled }}
$preferred = $voices | Where-Object {{ $_.VoiceInfo.Name -match 'David|Mark|George' }} | Select-Object -First 1
if ($preferred) {{ $synth.SelectVoice($preferred.VoiceInfo.Name) }}
$synth.Rate = -1
$synth.Volume = 100
$synth.SetOutputToWaveFile('{raw_wav}')
$synth.Speak('{safe_text}')
$synth.Dispose()
"""
    subprocess.run(["powershell", "-NoProfile", "-Command", ps_script], check=True)
    # Resample to 48kHz stereo WAV with gentle EQ warmth & normalization
    subprocess.run([
        "ffmpeg", "-y", "-i", raw_wav,
        "-af", "highpass=f=80,lowshelf=g=3:f=180,acompressor=threshold=-18dB:ratio=3:attack=10:release=120,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar", "48000", "-ac", "2", out_wav
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if os.path.exists(raw_wav):
        os.remove(raw_wav)

def generate_narration():
    meta = []
    for scene in SCENES:
        out_wav = os.path.join(WORK_DIR, f"scene{scene['id']}.wav")
        tts_windows(scene["text"], out_wav)
        with wave.open(out_wav, "rb") as w:
            dur = w.getnframes() / float(w.getframerate())
        meta.append({
            "id": scene["id"],
            "title": scene["title"],
            "subtitle": scene["subtitle"],
            "text": scene["text"],
            "wav": out_wav,
            "duration": round(dur, 3)
        })
        print(f"Scene {scene['id']} narration: {dur:.2f}s")

    meta_path = os.path.join(WORK_DIR, "scenes_meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    return meta

def generate_ambient_and_whoosh(total_dur):
    sr = 48000
    n = int((total_dur + 3.0) * sr)
    t = np.linspace(0, total_dur + 3.0, n, endpoint=False)

    freqs = [73.42, 110.00, 146.83, 220.00, 261.63]
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(freqs):
        lfo_l = 0.5 + 0.5 * np.sin(2 * np.pi * (0.07 + i * 0.015) * t + i)
        lfo_r = 0.5 + 0.5 * np.sin(2 * np.pi * (0.065 + i * 0.017) * t + i + 1.2)
        amp = 0.10 / (1 + i * 0.35)
        left += amp * lfo_l * np.sin(2 * np.pi * f * t)
        right += amp * lfo_r * np.sin(2 * np.pi * (f * 1.002) * t)

    pulse = (np.sin(2 * np.pi * 0.5 * t) * 0.5 + 0.5) ** 4
    sub = 0.06 * pulse * np.sin(2 * np.pi * 55.0 * t)
    left += sub
    right += sub

    fade_in = np.minimum(t / 2.5, 1.0)
    fade_out = np.minimum((total_dur + 3.0 - t) / 3.0, 1.0)
    env = np.clip(fade_in * fade_out, 0, 1)
    left *= env
    right *= env

    peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    left = (left / peak) * 0.65
    right = (right / peak) * 0.65

    stereo = np.stack([left, right], axis=1)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767).astype(np.int16)
    amb_path = os.path.join(WORK_DIR, "ambient.wav")
    with wave.open(amb_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())
    print(f"Ambient score generated: {amb_path}")

    wd = 0.9
    wn = int(wd * sr)
    wt = np.linspace(0, wd, wn, endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, wn).astype(np.float32)
    kernel = np.ones(48) / 48.0
    smooth = np.convolve(noise, kernel, mode="same")
    w_env = np.sin(np.pi * wt / wd) ** 2
    whoosh = smooth * w_env * 0.85
    whoosh_stereo = np.stack([whoosh, whoosh], axis=1)
    wpcm = (np.clip(whoosh_stereo, -1.0, 1.0) * 32767).astype(np.int16)
    w_path = os.path.join(WORK_DIR, "whoosh.wav")
    with wave.open(w_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(wpcm.tobytes())
    print(f"Whoosh SFX generated: {w_path}")

if __name__ == "__main__":
    meta = generate_narration()
    total = sum(m["duration"] + 1.2 for m in meta) + 1.5
    generate_ambient_and_whoosh(total)
    print(f"TOTAL_EST_DURATION={total:.2f}")
