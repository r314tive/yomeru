"""Loopback integration checks for the native mode's optional rōmaji pop-up.

Run with python tests/content.py. The only signal from the isolated page
adapter is an empty attribute on its host. The shadow tree stays closed.
"""
import tempfile
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import expect, sync_playwright

from live import loopback, temporary_extension


LIMIT = "初音ミク" * 40
DOCUMENT = """<!doctype html><html lang="ja"><meta charset="utf-8">
<title>Local content fixture</title>
<style>
body { margin: 20px; font: 16px/1.35 system-ui; }
a, .videoTitle, input, textarea { display: block; }
a, #rest, button, input, textarea, #editor { padding: 6px; margin: 4px; }
a { width: 250px; }
p { margin: 8px; overflow-wrap: anywhere; }
</style>
<body>
<div id="rest" tabindex="-1">Local page</div>
<button id="settings">設定</button>
<section id="media">
  <a id="video" href="/watch/sm1"><span class="videoTitle">星の海</span></a>
  <a id="creator" href="/user/123">初音ミク</a>
</section>
<p id="phrase">星の海</p>
<p id="english">A quiet night</p>
<p id="limit">$LIMIT</p>
<p id="long">$LIMIT星</p>
<form>
  <input id="query" value="星の海">
  <textarea id="caption">初音ミク</textarea>
  <div id="editor" contenteditable="true"><span>星の海</span></div>
</form>
<script>
window.actions = [];
for (const name of ['input', 'change', 'submit']) {
  document.querySelector('form').addEventListener(name, e => {
    actions.push(e.type);
    e.preventDefault();
  });
}
</script></body></html>""".replace("$LIMIT", LIMIT)


def run(context, origin):
    errors = []

    def serve(route):
        url = route.request.url
        if url == origin + "/fixture":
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

    native = panel.locator('[data-a="page"][data-v="native"]')
    toggle = panel.locator('[data-a="page"][data-v="readings"]')
    popup = tab.locator("[data-yomeru-lens][data-yomeru-reading]")
    title = tab.locator("#video .videoTitle")
    creator = tab.locator("#creator")
    rest = tab.locator("#rest")
    settings = tab.locator("#settings")
    media = tab.locator("#media")
    original = media.inner_html()
    original_form = tab.locator("form").inner_html()

    def shown():
        expect(popup).to_have_count(1)
        expect(popup).to_have_attribute("data-yomeru-reading", "")

    def hidden():
        expect(popup).to_have_count(0)

    def stays_hidden(reason):
        # A negative check must outlast the delayed hover/selection handler.
        try:
            popup.wait_for(state="attached", timeout=450)
        except PlaywrightTimeoutError:
            return
        raise AssertionError("Unexpected reading for " + reason)

    def unchanged():
        assert media.inner_html() == original, "Video title, creator or link changed"
        assert tab.locator("form").inner_html() == original_form, "Form markup changed"
        expect(tab.locator("#query")).to_have_value("星の海")
        expect(tab.locator("#caption")).to_have_value("初音ミク")
        assert tab.evaluate("window.actions") == []
        expect(tab).to_have_url(origin + "/fixture")

    def select(selector):
        node = tab.locator(selector)
        node.select_text()
        selected = tab.evaluate("window.getSelection().toString().trim()")
        assert selected == node.text_content(), "Selection did not cover " + selector

    def switch(enabled):
        toggle.click()
        expect(toggle).to_have_attribute("aria-pressed", str(enabled).lower())
        expect(native).to_have_attribute("aria-pressed", "true")
        expect(settings).to_have_text("Настройки")

    rest.hover()
    expect(toggle).to_have_count(0)
    native.click()
    expect(native).to_have_attribute("aria-pressed", "true")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    expect(settings).to_have_text("Настройки")
    hidden()
    title.hover()
    shown()
    unchanged()
    rest.hover()
    hidden()
    creator.focus()
    shown()
    unchanged()
    rest.focus()
    hidden()
    print("PASS: title hover, creator focus, pointer exit and blur.", flush=True)

    # Keep the pointer over the same element as a site updates its title.
    title.hover()
    shown()
    title.evaluate("el => el.firstChild.data = '初音ミク'")
    expect(title).to_have_text("初音ミク")
    shown()
    title.evaluate("el => el.textContent = 'Plain title'")
    hidden()
    rest.hover()
    title.evaluate("el => el.textContent = '星の海'")
    title.hover()
    shown()
    unchanged()
    print("PASS: changing the hovered title drops a stale reading.", flush=True)

    switch(False)
    hidden()
    rest.hover()
    creator.hover()
    stays_hidden("disabled hover")
    rest.hover()
    select("#phrase")
    stays_hidden("disabled selection")
    rest.click()
    switch(True)
    creator.hover()
    shown()
    rest.hover()
    hidden()
    print("PASS: readings toggle independently of native label translation.", flush=True)

    # Let Chromium dispatch selectionchange. Never invoke the extension directly.
    select("#phrase")
    shown()
    select("#english")
    hidden()
    stays_hidden("English text")
    select("#limit")
    shown()
    select("#long")
    hidden()
    stays_hidden("161 characters")
    select("#phrase")
    shown()
    rest.click()
    hidden()
    print("PASS: Japanese selection, English exclusion, 160/161 limit and deselection.", flush=True)

    for selector in ("#query", "#caption", "#editor"):
        field = tab.locator(selector)
        field.focus()
        field.select_text()
        if selector == "#editor":
            assert tab.evaluate("window.getSelection().toString().trim()") == "星の海"
        else:
            assert field.evaluate("el => el.selectionStart === 0 && el.selectionEnd === el.value.length")
        stays_hidden(selector)
        unchanged()
    rest.click()
    title.hover()
    shown()
    panel.close()
    hidden()
    expect(settings).to_have_text("設定")
    unchanged()
    assert not errors, errors
    print("PASS: fields, editor, form events and cleanup on panel close.", flush=True)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp, loopback() as origin, sync_playwright() as pw:
        folder = Path(temp)
        ext = temporary_extension(folder, origin)
        context = pw.chromium.launch_persistent_context(
            str(folder / "profile"), channel="chromium", headless=True,
            locale="ru-RU", viewport={"width": 840, "height": 840},
            args=[f"--disable-extensions-except={ext}", f"--load-extension={ext}",
                  "--disable-background-networking", "--disable-sync", "--no-first-run",
                  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],
        )
        try:
            context.set_default_timeout(5500)
            run(context, origin)
        finally:
            context.close()
