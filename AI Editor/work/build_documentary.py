import json
import os
import subprocess
import textwrap
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter

WORK_DIR = r"c:\Users\ADMIN\OneDrive\Desktop\REELS SOFTWARE\AI Editor\work"
OUT_DIR = r"c:\Users\ADMIN\OneDrive\Desktop\REELS SOFTWARE\AI Editor\Output"
os.makedirs(OUT_DIR, exist_ok=True)
FINAL_VIDEO = os.path.join(OUT_DIR, "AI_Revolution_Documentary_1080p.mp4")

W, H = 1920, 1080
FPS = 30

def load_font(size, bold=False):
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\calibrib.ttf" if bold else r"C:\Windows\Fonts\calibri.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def make_overlay_png(scene, out_path):
    """Create a transparent 1920x1080 PNG overlay with chapter title card and clean subtitle box."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Subtle bottom gradient bar for caption readability
    for y in range(H - 250, H):
        alpha = int(175 * ((y - (H - 250)) / 250.0) ** 1.3)
        draw.line([(0, y), (W, y)], fill=(5, 8, 15, alpha))

    # Subtle top-left chapter lower-third accent bar
    draw.rectangle([72, 68, 80, 146], fill=(245, 190, 65, 255))
    f_sub = load_font(22, bold=True)
    f_title = load_font(40, bold=True)
    draw.text((100, 68), scene["subtitle"], font=f_sub, fill=(245, 190, 65, 240))
    draw.text((100, 98), scene["title"], font=f_title, fill=(255, 255, 255, 250))

    # Subtle top-right badge
    f_badge = load_font(18, bold=True)
    badge = "DOCUMENTARY  |  1080P"
    bw = draw.textlength(badge, font=f_badge)
    draw.rounded_rectangle([W - bw - 104, 68, W - 64, 108], radius=8, fill=(10, 15, 28, 165), outline=(245, 190, 65, 180), width=1)
    draw.text((W - bw - 84, 76), badge, font=f_badge, fill=(235, 240, 250, 235))

    # Crisp centered caption
    f_cap = load_font(30, bold=False)
    lines = textwrap.wrap(scene["text"], width=78)
    line_h = 40
    total_h = len(lines) * line_h
    y_start = H - 72 - total_h

    for i, line in enumerate(lines):
        lw = draw.textlength(line, font=f_cap)
        x = (W - lw) / 2
        y = y_start + i * line_h
        # Drop shadow
        draw.text((x + 2, y + 2), line, font=f_cap, fill=(0, 0, 0, 200))
        draw.text((x, y), line, font=f_cap, fill=(248, 250, 252, 255))

    img.save(out_path)

def make_intro_card(out_path):
    img = Image.new("RGB", (W, H), (7, 10, 18))
    draw = ImageDraw.Draw(img)
    # Subtle golden accent line
    draw.rectangle([W // 2 - 90, H // 2 - 110, W // 2 + 90, H // 2 - 106], fill=(245, 190, 65))
    f_kicker = load_font(26, bold=True)
    f_main = load_font(76, bold=True)
    f_sub = load_font(28, bold=False)

    kicker = "A SHORT DOCUMENTARY"
    kw = draw.textlength(kicker, font=f_kicker)
    draw.text(((W - kw) / 2, H // 2 - 84), kicker, font=f_kicker, fill=(245, 190, 65))

    title = "THE AI REVOLUTION"
    tw = draw.textlength(title, font=f_main)
    draw.text(((W - tw) / 2, H // 2 - 36), title, font=f_main, fill=(255, 255, 255))

    sub = "How Artificial Intelligence Is Rewriting the Future"
    sw = draw.textlength(sub, font=f_sub)
    draw.text(((W - sw) / 2, H // 2 + 64), sub, font=f_sub, fill=(185, 198, 218))
    img.save(out_path)

def make_outro_card(out_path):
    img = Image.new("RGB", (W, H), (7, 10, 18))
    draw = ImageDraw.Draw(img)
    draw.rectangle([W // 2 - 70, H // 2 - 78, W // 2 + 70, H // 2 - 74], fill=(245, 190, 65))
    f_main = load_font(56, bold=True)
    f_sub = load_font(26, bold=False)

    title = "WHAT WILL YOU CREATE?"
    tw = draw.textlength(title, font=f_main)
    draw.text(((W - tw) / 2, H // 2 - 48), title, font=f_main, fill=(255, 255, 255))

    sub = "Edited automatically in REELS SOFTWARE  |  AI Editor Workflow"
    sw = draw.textlength(sub, font=f_sub)
    draw.text(((W - sw) / 2, H // 2 + 34), sub, font=f_sub, fill=(175, 190, 212))
    img.save(out_path)

def render_scene_clip(scene, idx):
    img_path = os.path.join(WORK_DIR, f"scene{scene['id']}.png")
    overlay_path = os.path.join(WORK_DIR, f"overlay{scene['id']}.png")
    clip_path = os.path.join(WORK_DIR, f"clip{scene['id']}.mp4")

    if not os.path.exists(img_path):
        raise FileNotFoundError(f"Missing image: {img_path}")

    make_overlay_png(scene, overlay_path)

    dur = scene["duration"] + 1.1  # slight breathing room
    frames = int(dur * FPS)

    # Alternate smooth Ken Burns zoom direction
    if idx % 2 == 0:
        z_expr = "min(zoom+0.00045,1.12)"
        x_expr = "iw/2-(iw/zoom/2)"
        y_expr = "ih/2-(ih/zoom/2)"
    else:
        z_expr = "if(lte(on,1),1.12,max(zoom-0.00045,1.0))"
        x_expr = "iw/2-(iw/zoom/2)"
        y_expr = "ih/2-(ih/zoom/2)"

    # Filter: scale & crop 16:9, Ken Burns zoompan, slight color grade, vignette, overlay text, fade in/out
    vf = (
        f"[0:v]scale=2304:1296:force_original_aspect_ratio=increase,crop=2304:1296,"
        f"zoompan=z='{z_expr}':x='{x_expr}':y='{y_expr}':d={frames}:s={W}x{H}:fps={FPS},"
        f"eq=contrast=1.06:saturation=1.08:brightness=-0.02,"
        f"vignette=PI/5,"
        f"format=rgba[bg];"
        f"[bg][1:v]overlay=0:0:format=auto,"
        f"fade=t=in:st=0:d=0.6,fade=t=out:st={dur-0.6:.2f}:d=0.6,"
        f"format=yuv420p[v]"
    )

    cmd = [
        "ffmpeg", "-y",
        "-loop", "1", "-t", f"{dur:.3f}", "-i", img_path,
        "-loop", "1", "-t", f"{dur:.3f}", "-i", overlay_path,
        "-i", scene["wav"],
        "-filter_complex", vf + f";[2:a]adelay=350|350,apad=pad_dur=1.2,atrim=0:{dur:.3f}[a]",
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-t", f"{dur:.3f}",
        clip_path
    ]
    subprocess.run(cmd, check=True)
    print(f"Rendered {clip_path} ({dur:.2f}s)")
    return clip_path, dur

def render_card_clip(card_png, dur, out_mp4):
    vf = f"fade=t=in:st=0:d=0.6,fade=t=out:st={dur-0.6:.2f}:d=0.6,format=yuv420p"
    cmd = [
        "ffmpeg", "-y",
        "-loop", "1", "-t", f"{dur:.2f}", "-i", card_png,
        "-f", "lavfi", "-t", f"{dur:.2f}", "-i", "anullsrc=r=48000:cl=stereo",
        "-vf", vf,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-shortest",
        out_mp4
    ]
    subprocess.run(cmd, check=True)
    print(f"Rendered {out_mp4} ({dur:.2f}s)")

def main():
    meta_path = os.path.join(WORK_DIR, "scenes_meta.json")
    with open(meta_path, "r", encoding="utf-8") as f:
        meta = json.load(f)

    intro_png = os.path.join(WORK_DIR, "intro.png")
    intro_mp4 = os.path.join(WORK_DIR, "intro.mp4")
    make_intro_card(intro_png)
    render_card_clip(intro_png, 3.5, intro_mp4)

    clips = [intro_mp4]
    transition_times = [3.2]
    elapsed = 3.5
    for idx, scene in enumerate(meta):
        cp, dur = render_scene_clip(scene, idx)
        clips.append(cp)
        elapsed += dur
        if idx < len(meta) - 1:
            transition_times.append(elapsed - 0.3)

    outro_png = os.path.join(WORK_DIR, "outro.png")
    outro_mp4 = os.path.join(WORK_DIR, "outro.mp4")
    make_outro_card(outro_png)
    render_card_clip(outro_png, 3.5, outro_mp4)
    clips.append(outro_mp4)
    total_dur = elapsed + 3.5

    # Concatenate all clips
    concat_txt = os.path.join(WORK_DIR, "concat.txt")
    with open(concat_txt, "w", encoding="utf-8") as f:
        for c in clips:
            f.write(f"file '{c.replace(os.sep, '/')}'\n")

    joined_mp4 = os.path.join(WORK_DIR, "joined.mp4")
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
        "-c", "copy", joined_mp4
    ], check=True)

    # Mix ambient music + whoosh SFX under voiceover
    amb_wav = os.path.join(WORK_DIR, "ambient.wav")
    whoosh_wav = os.path.join(WORK_DIR, "whoosh.wav")

    inputs = ["-i", joined_mp4, "-i", amb_wav]
    filter_parts = [
        f"[1:a]volume=0.18,atrim=0:{total_dur:.2f}[amb]",
    ]
    mix_labels = ["[0:a]", "[amb]"]
    for i, t_sec in enumerate(transition_times):
        inputs += ["-i", whoosh_wav]
        ms = int(t_sec * 1000)
        lbl = f"[w{i}]"
        filter_parts.append(f"[{i+2}:a]volume=0.22,adelay={ms}|{ms}{lbl}")
        mix_labels.append(lbl)

    n_mix = len(mix_labels)
    filter_parts.append(f"{''.join(mix_labels)}amix=inputs={n_mix}:duration=first:normalize=0,alimiter=limit=0.95[aout]")
    fc = ";".join(filter_parts)

    subprocess.run([
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", fc,
        "-map", "0:v", "-map", "[aout]",
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k",
        FINAL_VIDEO
    ], check=True)

    size_mb = os.path.getsize(FINAL_VIDEO) / (1024 * 1024)
    print(f"DONE! Final video: {FINAL_VIDEO} ({size_mb:.2f} MB, {total_dur:.2f}s)")

if __name__ == "__main__":
    main()
