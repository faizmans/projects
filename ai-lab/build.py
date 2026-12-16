"""Builds ONE self-contained file (dist/zyrac-ai-lab.html) from index.html + css/ + js/ + assets/.
Run:  python3 build.py
You only need this for sharing a single file or for the Claude preview.
Normal hosting: upload the whole folder as it is (no build needed)."""
import re, base64, pathlib
root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf-8")
css = lambda m: "<style>\n" + (root / m.group(1)).read_text(encoding="utf-8") + "</style>"
js = lambda m: "<script>\n" + (root / m.group(1)).read_text(encoding="utf-8") + "</script>"
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
logo = "data:image/png;base64," + base64.b64encode((root / "assets/logo.png").read_bytes()).decode()
html = html.replace("assets/logo.png", logo)
out = root / "dist"; out.mkdir(exist_ok=True)
(out / "zyrac-ai-lab.html").write_text(html, encoding="utf-8")
print("Built", out / "zyrac-ai-lab.html")
