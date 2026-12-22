"""Exercise in-page translation with the real panel and a local, synthetic SPA.

Run with python tests/native.py. The disposable extension from live.py accepts
only /fixture and /search on this loopback origin. No real site or user profile.
"""
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from live import loopback, temporary_extension


DOCUMENT = """<!doctype html><html lang="ja"><meta charset="utf-8">
<title>動画投稿</title>
<style>
body { margin: 20px; font: 16px system-ui; }
button, a, label, input { padding: 6px; margin: 4px; }
svg { vertical-align: middle; }
</style>
<body>
<nav>
  <button id="menu" aria-expanded="false" aria-controls="items">
    <svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>
    <span>設定</span>
  </button>
  <a id="search" href="/search">検索</a>
  <div id="items" role="menu" hidden><button role="menuitem">マイリスト</button></div>
</nav>
<label for="query">タイトル</label>
<input id="query" placeholder="検索" value="投稿動画">
<button id="state">再生</button>
<button id="custom">設定</button>
<button id="badge"><span>検索</span><small>12</small></button>
<button id="conflict" aria-label="公開">非公開</button>
<button id="icon" aria-label="設定" title="設定"><svg></svg></button>
<button translate="no" id="keep">再生</button>
<button id="referenced" aria-labelledby="external"></button><span id="external">検索</span>
<select id="sort"><option value="find">検索</option><option>設定</option></select>
<div id="results"></div>
<main id="content">
  <h1 class="videoTitle">検索</h1>
  <a class="videoTitle" href="/watch/sm1">設定</a>
  <p>マイリスト</p>
  <div class="videoDescription"><a href="/search">検索</a></div>
  <div data-comment-id="42"><button>設定</button></div>
  <div role="log"><a href="/search">検索</a></div>
  <div data-user-content><button>再生</button></div>
  <div contenteditable="true"><span>タイトル</span><button>設定</button></div>
</main>
<script>
const menu = document.getElementById('menu');
const items = document.getElementById('items');
const link = document.getElementById('search');
const originalIcon = menu.querySelector('svg');
const originalCaption = menu.querySelector('span');
window.originalControls = () => menu === document.getElementById('menu')
  && link === document.getElementById('search')
  && originalIcon === menu.querySelector('svg')
  && originalCaption === menu.querySelector('span');
window.actions = [];
menu.addEventListener('click', () => {
  actions.push('menu');
  items.hidden = !items.hidden;
  menu.setAttribute('aria-expanded', String(!items.hidden));
});
link.addEventListener('click', event => {
  event.preventDefault();
  actions.push('search');
  history.pushState(null, '', link.href);
  const result = document.createElement('button');
  result.setAttribute('role', 'menuitem');
  result.textContent = 'タグ検索';
  document.getElementById('results').replaceChildren(result);
});
</script></body></html>"""


def run(context, origin):
    errors = []

    def serve(route):
        url = route.request.url
        if url in {origin + "/fixture", origin + "/unsupported"}:
            route.fulfill(content_type="text/html; charset=utf-8", body=DOCUMENT)
        elif url == origin + "/favicon.ico":
            route.fulfill(status=204)
        elif url.startswith(("chrome-extension:", "data:", "blob:")):
            route.continue_()
        else:
            errors.append("Unexpected request " + url)
            route.abort()

    context.route("**/*", serve)
    context.on("weberror", lambda err: errors.append(str(err.error)))
    worker = context.service_workers[0] if context.service_workers else context.wait_for_event("serviceworker")
    panel = context.new_page()
    panel.goto(worker.url.rsplit("/", 1)[0] + "/index.html")
    tab = context.new_page()
    tab.goto(origin + "/fixture")
    tab.bring_to_front()

    def mode(name):
        return panel.locator(f'[data-a="page"][data-v="{name}"]')

    lang = panel.locator("#lang")
    native = mode("native")
    field = tab.locator("#query")
    menu = tab.locator("#menu")
    link = tab.locator("#search")
    content = tab.locator("#content")
    original = content.inner_html()
    labels = {
        "ja": ("設定", "検索", "タイトル", "マイリスト", "タグ検索", "一時停止"),
        "ru": ("Настройки", "Поиск", "Название", "Плейлист", "Поиск по тегу", "Пауза"),
        "en": ("Settings", "Search", "Title", "Playlist", "Tag search", "Pause"),
    }

    def check(language, *, initial=False):
        settings, search, title, playlist, tags, pause = labels[language]
        expect(menu.locator("span")).to_have_text(settings)
        expect(link).to_have_text(search)
        expect(link).to_have_attribute("href", "/search")
        expect(tab.locator('label[for="query"]')).to_have_text(title)
        expect(field).to_have_attribute("placeholder", search)
        expect(tab.locator("#badge span")).to_have_text(search)
        expect(tab.locator("#badge small")).to_have_text("12")
        expect(tab.locator("#external")).to_have_text(search)
        expect(tab.locator("#icon")).to_have_attribute("aria-label",settings)
        expect(tab.locator("#icon")).to_have_attribute("title",settings)
        expect(tab.locator("#conflict")).to_have_text("非公開")
        expect(tab.locator("#keep")).to_have_text("再生")
        expect(tab.locator("#sort option").first).to_have_text(search)
        expect(tab.locator("#sort option").last).to_have_text("設定")
        expect(tab.locator("#sort")).to_have_value("find")
        expect(field).to_have_value("投稿動画" if initial else "マイリスト")
        expect(tab).to_have_title("動画投稿")
        assert content.inner_html() == original, "A title, comment, description or editable text changed"
        assert tab.evaluate("window.originalControls()"), "A control or nested node was recreated"
        if not initial:
            expect(tab.locator("#items button")).to_have_text(playlist)
            expect(tab.locator("#results button")).to_have_text(tags)
            expect(tab.locator("#state")).to_have_text(pause)
            expect(tab.locator("#custom")).to_have_text("また明日")
            expect(menu).to_have_attribute("aria-expanded", "true")
            assert tab.evaluate("actions") == ["menu", "search"]

    def translate():
        native.click()
        expect(native).to_have_attribute("aria-pressed", "true")
        check("ru")

    def disconnected():
        expect(panel.locator(".connectGo")).to_be_visible()
        check("ja")

    expect(panel.locator(".connectNative")).to_be_visible()
    expect(lang).to_have_value("ru")
    check("ja", initial=True)
    native.click()
    expect(native).to_have_attribute("aria-pressed", "true")
    check("ru", initial=True)
    expect(tab.locator("#state")).to_have_text("Воспроизвести")
    expect(tab.locator("#custom")).to_have_text("Настройки")
    expect(tab.locator("#items")).to_be_hidden()
    assert tab.evaluate("actions") == []
    tab.locator('label[for="query"]').click()
    expect(field).to_be_focused()
    field.fill("マイリスト")
    menu.locator("svg").click()
    expect(tab.locator("#items button")).to_be_visible()
    expect(tab.locator("#items button")).to_have_text("Плейлист")
    print("PASS: direct translation, nested SVG click, menu, label and editable value.", flush=True)

    link.click()
    expect(tab).to_have_url(origin + "/search")
    expect(tab.locator("#results button")).to_have_text("Поиск по тегу")
    # Site updates the same text nodes. Undo must preserve the newer values,
    # even when one is another known label and the other no longer matches.
    tab.evaluate("""() => {
        document.querySelector('#state').firstChild.data = '一時停止';
        document.querySelector('#custom').firstChild.data = 'また明日';
    }""")
    check("ru")
    lang.select_option("en")
    check("en")
    expect(native).to_have_attribute("aria-pressed", "true")
    lang.select_option("ja")
    expect(native).to_have_count(0)
    expect(mode("list")).to_have_attribute("aria-pressed", "true")
    check("ja")
    print("PASS: SPA navigation, new nodes, site edits, RU → EN → JA and safe rollback.", flush=True)

    # Select the next language while disconnected so a fresh language scan
    # cannot race the next click on Translate.
    mode("off").click()
    disconnected()
    lang.select_option("ru")
    translate()
    mode("list").click()
    expect(mode("list")).to_have_attribute("aria-pressed", "true")
    check("ja")
    translate()
    mode("off").click()
    disconnected()
    translate()
    tab.keyboard.press("Escape")
    disconnected()
    print("PASS: List, Stop and Escape restore the latest Japanese DOM.", flush=True)

    translate()
    tab.evaluate("history.pushState(null, '', '/unsupported')")
    disconnected()
    tab.goto(origin + "/unsupported")
    native.click()
    expect(panel.locator("#pageMsg")).to_contain_text("Niconico")
    expect(panel.locator(".connectNative")).to_be_visible()
    expect(panel.locator("#found")).to_have_count(0)
    check("ja", initial=True)
    assert tab.evaluate("actions") == []
    print("PASS: unsupported route disconnects and off-site activation is refused.", flush=True)

    tab.goto(origin + "/fixture")
    native.click()
    expect(native).to_have_attribute("aria-pressed", "true")
    check("ru", initial=True)
    panel.close()
    check("ja", initial=True)
    expect(tab.locator("#state")).to_have_text("再生")
    menu.click()
    expect(tab.locator("#items button")).to_have_text("マイリスト")
    assert tab.evaluate("actions") == ["menu"]
    assert not errors, errors
    print("PASS: closing the panel releases the page and its controls.", flush=True)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp, loopback() as origin, sync_playwright() as pw:
        folder = Path(temp)
        ext = temporary_extension(folder, origin)
        context = pw.chromium.launch_persistent_context(
            str(folder / "profile"), channel="chromium", headless=True,
            locale="ru-RU", viewport={"width": 420, "height": 760},
            args=[f"--disable-extensions-except={ext}", f"--load-extension={ext}",
                  "--disable-background-networking", "--disable-sync", "--no-first-run",
                  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],
        )
        try:
            context.set_default_timeout(5500)
            run(context, origin)
        finally:
            context.close()
