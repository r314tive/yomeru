"""Loopback integration test of the side-panel document and isolated-world lens.

The temporary copy gets one test-only loopback host permission, in lieu of a
physical click on the toolbar. All interaction uses Playwright input. The real
extension messaging, document IDs, runtime ports and scripting API stay intact.
"""
import io
import json
import shutil
import tempfile
import threading
import time
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image
from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
FIXTURE = """<!doctype html><meta charset="utf-8">
<title>Local UI fixture</title><style>
body { margin: 40px; } button { padding: 8px; margin:4px; }
#bottom { margin-top: 130vh; display:block; } </style>
<button id="menu">検索</button><button>検索</button>
<button id="audio" aria-label="音量">🔈</button>
<button id="action"><span>動画投稿</span></button>
<button id="ambiguity" aria-label="公開">非公開</button>
<div role="log"><button>削除</button></div><input value="投稿動画">
<p>タイマー公開</p><button hidden>編集</button><button disabled>マイリスト</button>
<div id="options" hidden><button>タグ検索</button></div>
<output id="clicks">0</output>
<button id="bottom">画質</button>
<script>
document.getElementById("action").onclick = () => {
  const out = document.getElementById("clicks");
  out.value = Number(out.value) + 1;
};
document.getElementById("menu").onclick = () => {
  const menu = document.getElementById("options");
  menu.hidden = !menu.hidden;
};
</script>""".encode("utf-8")


class FixtureHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(FIXTURE)))
        self.end_headers()
        self.wfile.write(FIXTURE)

    def log_message(self, *_):
        pass


@contextmanager
def loopback():
    with ThreadingHTTPServer(("127.0.0.1", 0), FixtureHandler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield "http://127.0.0.1:" + str(server.server_port)
        finally:
            server.shutdown()
            thread.join()


def temporary_extension(folder, origin):
    ext = folder / "test-extension"
    shutil.copytree(ROOT / "extension", ext)
    manifest = ext / "manifest.json"
    cfg = json.loads(manifest.read_text(encoding="utf-8"))
    assert "host_permissions" not in cfg
    assert {"activeTab", "scripting", "sidePanel"} == set(cfg["permissions"])
    cfg["host_permissions"] = ["http://127.0.0.1/*"]
    manifest.write_text(json.dumps(cfg), encoding="utf-8")
    bridge = ext / "bridge.js"
    source = bridge.read_text(encoding="utf-8")
    anchor = "function section(url) {"
    assert source.count(anchor) == 1
    # Only the test fixture may pass. Leave the production section check intact
    # for /unsupported. The temporary host permission covers both paths.
    replacement = anchor + f"""
    if (url === "{origin}/fixture") return "watch";
    if (url === "{origin}/search") return "find";
    """
    bridge.write_text(source.replace(anchor, replacement), encoding="utf-8")
    return ext


def expect_highlight(page, control):
    """Verify visible ring pixels next to the correct control and its tooltip.

    The lens intentionally uses closed shadow DOM. Never open it from tests.
    """
    deadline = time.monotonic() + 3
    while True:
        rect = control.bounding_box()
        frame = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
        x, y = round(rect["x"]), round(rect["y"])
        w, h = round(rect["width"]), round(rect["height"])
        border = frame.crop((x - 4, y - 4, x + w + 4, y + h + 4))
        def accent_pixels(image):
            return sum(count for count, (r, g, b) in image.getcolors(image.width * image.height)
                       if b > 165 and b - r > 100 and b - g > 40)
        ring = accent_pixels(border)
        # The local page is monochrome. The card adds a solid top accent
        # outside the ring. Exclude the dotted marks on other controls.
        card = max((accent_pixels(frame.crop((0, top, frame.width, top + 1)))
                    for top in range(frame.height) if not y - 5 <= top <= y + h + 5), default=0)
        if ring >= 2 * (w + h) and card >= 75:
            return
        if time.monotonic() >= deadline:
            raise AssertionError(f"Missing visible highlight: {rect}, ring={ring}, card={card}")


def run(context, origin):
    errors = []
    def confine(route):
        url = route.request.url
        if url.startswith((origin + "/", "chrome-extension:", "data:", "blob:")):
            route.continue_()
        else:
            errors.append("Unexpected request: " + url)
            route.abort()

    context.route("**/*", confine)
    context.on("weberror", lambda err: errors.append(str(err.error)))
    worker = context.service_workers[0] if context.service_workers else context.wait_for_event("serviceworker")
    panel = context.new_page()
    panel.goto(worker.url.rsplit("/", 1)[0] + "/index.html")
    for path, section in [
        ("/watch/sm1#t=30", "watch"), ("/upload#%2Fbilling", ""),
        ("/search/demo#!/account/login?next=1", ""), ("/uploading", "home"),
        ("/my/video/1", "manage"), ("/my/videogames", "library"),
    ]:
        assert panel.evaluate("path => YomeruBridge.section('https://www.nicovideo.jp' + path)", path) == section
    connect = panel.locator(".connectGo")
    expect(connect).to_be_visible()
    tab = context.new_page()
    tab.goto(origin + "/fixture")
    tab.bring_to_front()
    host = tab.locator("[data-yomeru-lens]")
    rows = panel.locator("#found .word")
    status = panel.locator("#pageMsg")
    clicks = tab.locator("#clicks")
    def mode(name):
        return panel.locator(f'[data-a="page"][data-v="{name}"]')

    try:
        connect.click()
        expect(rows).to_have_count(4)
        expect(panel.locator("#foundCount")).to_have_text("4")
        expect(panel.locator("#found .jp")).to_have_text(["検索 ×2", "音量", "動画投稿", "画質"])
        expect(host).to_have_count(0)
        print("PASS: filtered controls, exact matches and duplicate grouping.", flush=True)

        # A locator scrolls to the remote control without activating it.
        bottom = tab.locator("#bottom")
        expect(bottom).not_to_be_in_viewport()
        rows.filter(has_text="画質").locator(".locate").click()
        expect(bottom).to_be_in_viewport()
        expect(host).to_have_count(1)
        expect(status).to_contain_text("подсвечена")
        expect_highlight(tab, bottom)
        expect(clicks).to_have_text("0")
        mode("labels").click()
        expect(mode("labels")).to_have_attribute("aria-pressed", "true")
        expect(host).to_have_count(1)
        tab.locator("#audio").hover()
        expect_highlight(tab, tab.locator("#audio"))
        tab.locator("#action").click()
        expect(clicks).to_have_text("1")
        tab.locator("#menu").click()
        expect(rows).to_have_count(5)
        expect(rows.filter(has_text="タグ検索")).to_have_count(1)
        tab.locator("#menu").click()
        expect(rows).to_have_count(4)
        mode("refresh").click()
        expect(mode("labels")).to_have_attribute("aria-pressed", "true")
        expect(host).to_have_count(1)
        print("PASS: highlighting, hover mode and live menu updates.", flush=True)

        panel.locator('#query').fill('タグ検索')
        result = panel.locator('.words .word').filter(has_text='タグ検索').first
        expect(result.locator('.locate')).to_have_count(0)
        tab.locator("#menu").click()
        expect(result.locator('.locate')).to_have_count(1)
        result.locator('.wordMain').click()
        expect(panel.locator('dialog [data-a=locate]')).to_have_count(1)
        tab.locator("#menu").click()
        expect(panel.locator('dialog [data-a=locate]')).to_have_count(0)
        expect(result.locator('.locate')).to_have_count(0)
        tab.locator("#menu").click()
        expect(panel.locator('dialog [data-a=locate]')).to_have_count(1)
        panel.locator('#close').click()
        expect(panel.locator('#query')).to_have_value('タグ検索')
        panel.locator('#resetQ').click()
        tab.locator("#menu").click()
        expect(rows).to_have_count(4)
        tab.evaluate("history.pushState(null,'','/search')")
        expect(panel.locator('.liveTop .eyebrow')).to_contain_text('Поиск')
        tab.evaluate("history.pushState(null,'','/account')")
        expect(host).to_have_count(0)
        expect(connect).to_be_visible()
        tab.evaluate("history.pushState(null,'','/fixture')")
        connect.click()
        expect(rows).to_have_count(4)
        mode('labels').click()
        expect(host).to_have_count(1)
        tab.reload()
        expect(connect).to_be_visible()
        expect(host).to_have_count(0)
        expect(clicks).to_have_text("0")
        connect.click()
        expect(rows).to_have_count(4)
        print("PASS: open result updates, SPA navigation and restricted route.", flush=True)

        mode("pick").click()
        expect(mode("pick")).to_have_attribute("aria-pressed", "true")
        tab.locator("#action span").click()
        expect(panel.locator("dialog h1")).to_have_text("動画投稿")
        expect(mode("list")).to_have_attribute("aria-pressed", "true")
        expect(clicks).to_have_text("0")
        panel.locator("dialog [data-a=locate]").click()
        expect(panel.locator("dialog")).to_be_hidden()
        expect(status).to_contain_text("подсвечена")
        mode("off").click()
        expect(connect).to_be_visible()
        expect(host).to_have_count(0)
        tab.locator("#action").click()
        expect(clicks).to_have_text("1")
        print("PASS: pick translation without activation, retarget, disconnect.", flush=True)

        connect.click()
        mode("pick").click()
        expect(host).to_have_count(1)
        tab.keyboard.press("Escape")
        expect(connect).to_be_visible()
        expect(host).to_have_count(0)
        connect.click()
        mode("labels").click()
        expect(host).to_have_count(1)
        other = context.new_page()
        other.goto(origin + "/unsupported")
        other.bring_to_front()
        expect(host).to_have_count(0)
        expect(connect).to_be_visible()
        connect.click()
        expect(status).to_contain_text("других сайтах")
        expect(other.locator("[data-yomeru-lens]")).to_have_count(0)
        expect(rows).to_have_count(0)
        print("PASS: Escape, tab switch cleanup and off-site refusal.", flush=True)

        other.goto(origin + "/fixture")
        connect.click()
        expect(rows).to_have_count(4)
        mode("pick").click()
        expect(other.locator("[data-yomeru-lens]")).to_have_count(1)
        other.close()
        expect(connect).to_be_visible()
        expect(rows).to_have_count(0)
        expect(host).to_have_count(0)
        print("PASS: closing the tracked tab clears Pick without attaching to the next tab.", flush=True)

        tab.bring_to_front()
        connect.click()
        expect(rows).to_have_count(4)
        panel.locator("#lang").select_option("en")
        expect(mode("pick")).to_have_text("Pick")
        mode("pick").click()
        tab.locator("#action").click()
        expect(panel.locator("dialog h2")).to_have_text("Upload a video")
        panel.locator("#close").click()
        expect(clicks).to_have_text("1")
        print("PASS: live language switch and English definition.", flush=True)
        mode("pick").click()
        expect(host).to_have_count(1)
        panel.close()
        expect(host).to_have_count(0)
        tab.locator("#action").click()
        expect(clicks).to_have_text("2")
        print("PASS: closing the panel releases the page.", flush=True)
    except Exception:
        if not panel.is_closed():
            print("Panel status:", status.all_text_contents())
        print("Runtime errors:", errors)
        raise
    assert not errors, errors


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp, loopback() as origin, sync_playwright() as pw:
        folder = Path(temp)
        ext = temporary_extension(folder, origin)
        context = pw.chromium.launch_persistent_context(
            str(folder / "profile"), channel="chromium", headless=True,
            locale="ru-RU", viewport={"width": 390, "height": 720},
            args=[f"--disable-extensions-except={ext}", f"--load-extension={ext}",
                  "--disable-background-networking", "--disable-sync", "--no-first-run",
                  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],
        )
        try:
            context.set_default_timeout(5500)
            run(context, origin)
        finally:
            context.close()
