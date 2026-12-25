"""Bundle the desktop, font, sound effects and license notices into one HTML file."""

import json
from base64 import b64encode
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
FONTS = ASSETS / "fonts"

# The scripts share one scope. The last file starts the sound and language controls.
SCRIPTS = (
    "art", "field", "christmas", "season", "newyear", "locale", "events", "os", "apps", "stroll", "words",
    "pickup", "guard", "sound", "games", "diary", "pinball", "pin-art", "bowl-game", "bowl-art", "bowling", "management",
)


def read(path):
    return path.read_text(encoding="utf-8")


def encode(path):
    return b64encode(path.read_bytes()).decode("ascii")


def insert(text, marker, replacement):
    if text.count(marker) != 1:
        raise ValueError(f"Expected one {marker!r} in the input")
    return text.replace(marker, replacement, 1)


def build():
    audio = ASSETS / "audio"
    calls = {str(n): encode(audio / f"hiss-{n}.mp3") for n in (1, 2, 8, 32, 256)}
    for cue in ("pet", "lift"):
        calls[cue] = encode(audio / f"{cue}.mp3")
    js = "\n".join(read(SRC / f"{name}.js") for name in SCRIPTS)
    js = insert(js, "CALL_BANK", json.dumps(calls))

    # Keep window styles before the desktop's narrow-screen overrides.
    windows = read(SRC / "app.css") + "\n" + read(SRC / "games.css") + "\n" + read(SRC / "diary.css") + "\n" + read(SRC / "pin.css") + "\n" + read(SRC / "bowl.css")
    css = insert(read(SRC / "desktop.css"), "/* WINDOWCSS */", windows)
    css = insert(css, "FONTDATA", encode(FONTS / "DotGothic16-Regular.ttf"))

    page = insert(read(SRC / "template.html"), "/* STYLES */", css)
    page = insert(page, "/* SCRIPTS */", js)
    notice = (
        "<!--\nRed Panda OS SHA-256 — code, artwork and sound effects\n"
        + read(ROOT / "LICENSE")
        + "\nDotGothic16 font only\n"
        + read(FONTS / "OFL.txt")
        + "-->\n"
    )
    output = ROOT / "dist" / "index.html"
    output.parent.mkdir(exist_ok=True)
    output.write_bytes((page + notice).encode("utf-8"))
    print(f"Built {output}")


if __name__ == "__main__":
    build()
