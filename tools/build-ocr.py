#!/usr/bin/env python3
"""Repack the OCR runtime using Python 3.10+ and the standard library.

python tools/build-ocr.py --check      # offline verification, no writes
python tools/build-ocr.py              # download pinned inputs and repack

The official npm archive supplies compiled WebAssembly. This repacks those
bytes and the language model. It does not build the underlying C++ code.
"""
import argparse
import base64
import concurrent.futures
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import tarfile
from urllib.request import urlopen

TOOLS = Path(__file__).resolve().parent
TARGET = TOOLS.parent / "extension" / "ocr"
CORE = "tesseract-core-simd-lstm"
ARCHIVE = "https://registry.npmjs.org/tesseract.js-core/-/tesseract.js-core-6.1.2.tgz"
MODEL = "https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/4.1.0/"
SHA = {
    "archive": "1b5863e7d912de9fc639222a38ede7876b2344565f8ad8d9527b242b0d793e24",
    "wasm": "187d76742dfc0d8929f0b49a619f145bb6370730776c7bd0d3e20c6b2098808d",
    "js": "be3504705d7111d1d1f3f7f9dff326c26d334031ede36e31c4d3cf883027e982",
    "jpn": "1f5de9236d2e85f5fdf4b3c500f2d4926f8d9449f28f5394472d9e8d83b91b4d",
    "license": "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30",
    "notices": "fd46a2402975a5e4047eee4daeea11a8b740a1dc62c536cc97e41adfd152ff9b",
}


def verified(data, expected, label):
    digest = hashlib.sha256(data).hexdigest()
    if digest != expected:
        raise ValueError(f"{label}: expected SHA-256 {expected}, got {digest}")
    return data


def download(url, digest):
    if not url.startswith(("https://raw.githubusercontent.com/", ARCHIVE)):
        raise ValueError("Unexpected source: " + url)
    with urlopen(url, timeout=45) as response:
        return verified(response.read(16 * 1024 * 1024), digest, url)


def package(js_wasm, japanese):
    return (
        "// Locally bundled gzip + Base64 binaries. See NOTICES.txt for sources and licenses.\n"
        "globalThis.YomeruAssets = {\n"
        f'  wasm: "{js_wasm}",\n'
        f'  jpn: "{japanese}"\n'
        "};\n"
    )


def encode(binary):
    output = io.BytesIO()
    with gzip.GzipFile(filename="", fileobj=output, mode="wb", mtime=0, compresslevel=9) as f:
        f.write(binary)
    return base64.b64encode(output.getvalue()).decode("ascii")


def notices(core_license, model_license, dependencies):
    text = f"""Yomeru offline OCR components

Tesseract.js-core 6.1.2, Apache-2.0
  https://github.com/naptha/tesseract.js-core/tree/3d12e9b2d4e0e9e64bd0793e2c55b2d8f6404884
  {ARCHIVE}
  Distributed files: tesseract-core-simd-lstm.js (unchanged) and its .wasm (stored gzip + Base64 in assets.js).
  Tesseract.js-core includes a modified build of Tesseract with additional bindings.
  See the upstream repository for its build scripts and modifications.

Japanese recognition model jpn.traineddata from tessdata_fast 4.1.0, Apache-2.0
  https://github.com/tesseract-ocr/tessdata_fast/blob/4.1.0/jpn.traineddata
  Distributed unchanged compressed as gzip + Base64 in assets.js.
  SHA-256 {SHA['jpn']}

The authors of these components do not endorse this extension.
This software is based in part on the work of the Independent JPEG Group.
"""
    sections = [("Tesseract.js-core 6.1.2", core_license),
                ("Tessdata_fast 4.1.0", model_license)] + dependencies
    for title, body in sections:
        text += "\n" + "-" * 76 + "\n" + title + "\n" + "-" * 76 + "\n\n"
        text += body.decode("utf-8").replace("\r\n", "\n") + "\n"
    verified(text.encode(), SHA["notices"], "NOTICES.txt")
    return text


def repack():
    # Read individual members into memory. Never unpack or execute npm scripts.
    archive = download(ARCHIVE, SHA["archive"])
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as tgz:
        js = tgz.extractfile(f"package/{CORE}.js").read()
        wasm = tgz.extractfile(f"package/{CORE}.wasm").read()
        license_core = tgz.extractfile("package/LICENSE").read()
    verified(js, SHA["js"], "core")
    verified(wasm, SHA["wasm"], "wasm")
    japanese = download(MODEL + "jpn.traineddata", SHA["jpn"])
    license_model = download(MODEL + "LICENSE", SHA["license"])

    def get_notice(item):
        title = item["name"] + " (build dependency)\nSource revision " + item["commit"]
        return title, download(item["url"], item["sha256"])

    sources = json.loads((TOOLS / "ocr-sources.json").read_text(encoding="utf-8"))
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        text = notices(license_core, license_model, list(pool.map(get_notice, sources)))
    bundled = package(encode(wasm), encode(japanese))
    TARGET.mkdir(parents=True, exist_ok=True)
    (TARGET / (CORE + ".js")).write_bytes(js)
    # Keep the distribution's text line endings identical on all platforms.
    (TARGET / "assets.js").write_bytes(bundled.replace("\n", "\r\n").encode())
    (TARGET / "NOTICES.txt").write_bytes(text.replace("\n", "\r\n").encode())


def check():
    # Different zlib releases may generate different compressed streams. Verify
    # the exact decompressed model, WebAssembly, JS wrapper and attribution.
    verified((TARGET / (CORE + ".js")).read_bytes(), SHA["js"], "core")
    text = (TARGET / "NOTICES.txt").read_text(encoding="utf-8")
    verified(text.encode(), SHA["notices"], "NOTICES.txt")
    bundled = (TARGET / "assets.js").read_text(encoding="utf-8")
    assets = dict(re.findall(r'  (jpn|wasm): "([a-zA-Z0-9+/=]+)"', bundled))
    if set(assets) != {"jpn", "wasm"} or bundled != package(assets["wasm"], assets["jpn"]):
        raise ValueError("Unexpected assets.js format")
    for key, value in assets.items():
        verified(gzip.decompress(base64.b64decode(value, validate=True)), SHA[key], key)
    print("Verified the OCR loader, Wasm, Japanese data and notices.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify local files offline")
    if not parser.parse_args().check:
        repack()
    check()
