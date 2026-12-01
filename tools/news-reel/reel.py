# עטיפה דקה: הסרטון הקצר היומי נוצר עכשיו ב-tools/news_media.py (קול עברי, כתוביות מילה-מילה, פתיח ויראלי).
# אותו ממשק כמו קודם: python reel.py <out.mp4> [שם מהדורה] [--fresh]; הטקסט לפוסט נכתב ל-<out.mp4>.txt
import os, shutil, subprocess, sys, tempfile

out = sys.argv[1]
rest = sys.argv[2:]
want = next((a for i, a in enumerate(rest) if a and not a.startswith("--") and (i == 0 or rest[i - 1] not in ("--max-age", "--skip", "--release"))), None)
cmd = [sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "news_media.py"), "short"]
d = tempfile.mkdtemp(prefix="reel-")
cmd.append(d)
if want:
    cmd += ["--edition", want]
if "--fresh" in sys.argv:
    cmd.append("--fresh")
for k in ("--max-age", "--skip", "--release"):
    if k in sys.argv:
        cmd += [k, sys.argv[sys.argv.index(k) + 1]]
cmd += ["--voice", "edge"]
r = subprocess.run(cmd)
if r.returncode:
    sys.exit(r.returncode)
shutil.copy(os.path.join(d, "short-edge.mp4"), out)
shutil.copy(os.path.join(d, "short-edge.mp4.txt"), out + ".txt")
shutil.copy(os.path.join(d, "id.txt"), out + ".id")
print(out)
