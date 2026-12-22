"""Headless end-to-end exercises against synthetic Niconico screens.

Run with python tests/journeys.py. Reuse the loopback server and throwaway
extension copy from live.py. No site, user profile, or file is opened.
"""
import io
import tempfile
import time
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import expect, sync_playwright

from live import loopback, temporary_extension


DOCUMENT = """<!doctype html><html lang="ja"><meta charset="utf-8">
<style>
body { margin: 32px; font: 16px system-ui; }
button, a, label, [role=option] { display: inline-block; margin: 9px; padding: 8px; }
</style>
<script>
window.actions = [];
for (const name of ['pointerdown', 'click', 'keydown', 'change', 'submit']) {
  document.addEventListener(name, e => {
    actions.push([e.type, e.target.id]);
    if (e.type === 'submit') e.preventDefault();
  }, true);
}
</script>
<body>"""

SCREENS = {
    "/watch/player": """
      <button id="player" aria-label="再生" onclick="this.ariaLabel='一時停止'">▶</button>
      <button id="settings" onclick="document.querySelector('section').hidden=false">設定</button>
      <section hidden><button title="画質">❖</button><button>再生速度</button></section>""",
    "/search/demo": """
      <input placeholder="キーワード" value="削除"><button>検索</button>
      <button role="tab">タグ検索</button>
      <button onclick="document.querySelector('aside').hidden=false">絞り込み</button>
      <aside hidden><button>並び替え</button>
        <div role="option" tabindex="0">投稿日時が新しい順</div>
      </aside>""",
    "/watch/comments": """
      <button role="switch" aria-checked="false">コメント表示</button>
      <button>コメント設定</button><button>NGワード</button>
      <div role="log"><button>削除</button></div>
      <div data-comment-id="42"><a href="#ignore">公開</a></div>
      <form><textarea placeholder="コメントを入力">投稿する</textarea>
      <button id="reply" type="submit">コメントを投稿</button></form>""",
    "/my/mylist": """
      <nav><a href="#history">視聴履歴</a><a href="#list">マイリスト</a>
        <a id="later" href="#later"><span>あとで見る</span></a>
      </nav><button>フォロー</button><button>フォロー中</button>""",
    "/upload": """
      <button>投稿動画</button><button id="upload"><span>動画を投稿する</span></button>
      <label for="file">動画ファイルを選択</label><input id="file" type="file" hidden>
      <input aria-label="タイトル" value="削除"><textarea placeholder="説明文">非公開</textarea>
      <button>下書き保存</button>""",
    "/garage/edit": """
      <form>
        <fieldset><legend>公開設定</legend>
          <label><input type="radio" name="privacy" checked>非公開</label>
          <label><input id="public" type="radio" name="privacy">公開</label>
        </fieldset>
        <button type="button">タイマー公開</button>
        <button type="button" onclick="document.querySelector('#submit').hidden=false">投稿内容を確認</button>
        <button id="submit" hidden type="submit"><span>投稿する</span></button>
      </form>""",
    "/watch/unknown": """
      <button id="unknown">新しいボタン</button><button aria-label="非公開">公開</button>
      <button disabled>動画を削除</button><button hidden>投稿する</button>""",
    "/account": "<button>ログイン</button>",
}


def screenshot(tab):
    return Image.open(io.BytesIO(tab.screenshot())).convert("RGB")


def expect_overlay(tab, control, before):
    """Look for a ring at the target and a separate card below it, in any palette."""
    box = control.bounding_box()
    x, y = round(box["x"]), round(box["y"])
    right, bottom = x + round(box["width"]), y + round(box["height"])
    deadline = time.monotonic() + 4
    while time.monotonic() < deadline:
        diff = ImageChops.difference(before, screenshot(tab))
        left_edge = diff.crop((x - 6, y, x + 2, bottom)).getbbox()
        right_edge = diff.crop((right - 2, y, right + 6, bottom)).getbbox()
        card = diff.crop((0, bottom + 12, diff.width, diff.height)).getbbox()
        if left_edge and right_edge and card and card[3] - card[1] > box["height"]:
            return
    raise AssertionError(f"Expected highlight and translation near {box}")


def run(context, origin):
    errors = []

    def serve(route):
        url = route.request.url
        if url.startswith(origin + "/"):
            path = url[len(origin):]
            if path in SCREENS:
                route.fulfill(content_type="text/html; charset=utf-8", body=DOCUMENT + SCREENS[path])
                return
            if path == "/favicon.ico":
                route.fulfill(status=204)
                return
        if url.startswith(("chrome-extension:", "data:", "blob:")):
            route.continue_()
            return
        errors.append("Unexpected request " + url)
        route.abort()

    context.route("**/*", serve)
    context.on("weberror", lambda err: errors.append(str(err.error)))
    worker = context.service_workers[0] if context.service_workers else context.wait_for_event("serviceworker")
    panel = context.new_page()
    panel.goto(worker.url.rsplit("/", 1)[0] + "/index.html")
    tab = context.new_page()
    tab.on("filechooser", lambda _: errors.append("Picker opened a file chooser"))
    host = tab.locator("[data-yomeru-lens]")
    scan = panel.locator(".connectGo")
    dialog = panel.locator("dialog")
    lang = panel.locator("#lang")

    def button(mode):
        return panel.locator(f'[data-a="page"][data-v="{mode}"]')

    def switch(mode):
        button(mode).click()
        expect(button(mode)).to_have_attribute("aria-pressed", "true")

    def visit(path, language="en"):
        if button("off").is_visible():
            button("off").click()
            expect(host).to_have_count(0)
        tab.goto(origin + path)
        lang.select_option(language)
        scan.click()
        expect(button("list")).to_have_attribute("aria-pressed", "true")
        expect(host).to_have_count(0)

    def entry(label):
        return panel.locator("#found .word").filter(has=panel.get_by_text(label, exact=True))

    def labels(present, absent=()):
        for label in present:
            expect(entry(label)).to_be_visible()
        for label in absent:
            expect(entry(label)).to_have_count(0)

    def pick(control, label, translation, key=None):
        switch("pick")
        expect(host).to_be_attached()
        old_actions = tab.evaluate("actions")
        old_url = tab.url
        if key:
            control.press(key)
        else:
            control.click()
        expect(dialog.locator("h1")).to_have_text(label)
        expect(dialog.locator("h2")).to_have_text(translation)
        expect(button("list")).to_have_attribute("aria-pressed", "true")
        assert tab.url == old_url
        assert tab.evaluate("actions") == old_actions, f"Site action during Pick on {label}"
        panel.locator("#close").click()
        expect(dialog).to_be_hidden()

    visit("/watch/player")
    labels(["再生", "設定"], ["画質"])
    player = tab.locator("#player")
    before = screenshot(tab)
    entry("再生").locator(".locate").click()
    expect_overlay(tab, player, before)
    assert tab.evaluate("actions") == []
    switch("labels")
    player.hover()
    expect_overlay(tab, player, before)
    player.click()
    labels(["一時停止"], ["再生"])
    tab.locator("#settings").click()
    labels(["画質", "再生速度"])
    switch("list")
    expect(host).to_have_count(0)
    pick(tab.locator("[title='画質']"), "画質", "Video quality")
    print("PASS player, live settings, locator and hover rendering")

    visit("/search/demo", "ru")
    labels(["キーワード", "検索", "タグ検索", "絞り込み"], ["削除", "並び替え"])
    tab.get_by_text("絞り込み").click()
    labels(["並び替え", "投稿日時が新しい順"])
    pick(tab.get_by_role("option"), "投稿日時が新しい順", "Сначала новые публикации", "Enter")
    expect(tab.locator("input")).to_have_value("削除")
    print("PASS search, filters, keyboard selection and Russian translation")

    visit("/watch/comments")
    labels(["コメント表示", "コメント設定", "NGワード", "コメントを入力", "コメントを投稿"],
           ["削除", "公開", "投稿する"])
    pick(tab.locator("#reply"), "コメントを投稿", "Post a comment")
    expect(tab.locator("textarea")).to_have_value("投稿する")
    print("PASS comments, ignored user content and suppressed form submission")

    visit("/my/mylist")
    labels(["視聴履歴", "マイリスト", "あとで見る", "フォロー", "フォロー中"])
    lang.select_option("ja")
    expect(button("pick")).to_have_text("選んで調べる")
    pick(tab.locator("#later span"), "あとで見る", "Watch later · Смотреть позже")
    print("PASS library, link interception and live Japanese switch")

    visit("/upload", "ru")
    labels(["投稿動画", "動画投稿", "動画ファイルを選択", "タイトル", "説明文", "下書き保存"],
           ["削除", "非公開"])
    entry("投稿動画").locator(".wordMain").click()
    expect(dialog.locator("h2")).to_have_text("Мои видео")
    panel.locator("#close").click()
    pick(tab.locator("#upload span"), "動画投稿", "Загрузить видео")
    pick(tab.locator("label"), "動画ファイルを選択", "Выбрать видеофайл")
    assert not errors, errors
    print("PASS upload vs My uploads, form labels and file chooser protection")

    visit("/garage/edit")
    labels(["公開設定", "非公開", "公開", "タイマー公開", "投稿内容を確認"], ["投稿する"])
    expect(entry("非公開").locator(".meaning")).to_have_text("Private")
    pick(tab.locator("#public"), "公開", "Public")
    expect(tab.locator("#public")).not_to_be_checked()
    pick(tab.get_by_text("タイマー公開"), "タイマー公開", "Schedule release")
    tab.get_by_text("投稿内容を確認").click()
    labels(["投稿する"])
    pick(tab.locator("#submit span"), "投稿する", "Submit post")
    assert not any(event == "submit" for event, _ in tab.evaluate("actions"))
    switch("pick")
    expect(host).to_have_count(1)
    tab.evaluate("history.replaceState(null, '', '#!/account/checkout?ref=garage')")
    expect(scan).to_be_visible()
    expect(host).to_have_count(0)
    print("PASS creator dashboard, privacy, scheduling, review and submit protection")

    visit("/watch/unknown")
    expect(panel.locator(".pageEmpty")).to_be_visible()
    switch("pick")
    tab.locator("#unknown").click()
    expect(dialog).to_be_hidden()
    expect(button("pick")).to_have_attribute("aria-pressed", "true")
    assert tab.evaluate("actions") == []
    tab.keyboard.press("Escape")
    expect(scan).to_be_visible()
    expect(host).to_have_count(0)
    tab.goto(origin + "/account")
    scan.click()
    expect(panel.locator("#pageMsg")).to_contain_text("Niconico")
    expect(scan).to_be_visible()
    expect(panel.locator("#found")).to_have_count(0)
    expect(host).to_have_count(0)
    assert not errors, errors
    print("PASS empty results, unknown control, Escape and restricted page")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp, loopback() as origin, sync_playwright() as pw:
        folder = Path(temp)
        ext = temporary_extension(folder, origin)
        # Map only our local pages into the production path classifier.
        bridge = ext / "bridge.js"
        source = bridge.read_text(encoding="utf-8")
        anchor = "function section(url) {"
        assert source.count(anchor) == 1
        alias = f'if (url.startsWith("{origin}/")) url = url.replace("{origin}", "https://www.nicovideo.jp");'
        bridge.write_text(source.replace(anchor, anchor + "\n    " + alias), encoding="utf-8")
        context = pw.chromium.launch_persistent_context(
            str(folder / "profile"), channel="chromium", headless=True,
            locale="en-US", viewport={"width": 420, "height": 760},
            args=[f"--disable-extensions-except={ext}", f"--load-extension={ext}",
                  "--disable-background-networking", "--disable-sync", "--no-first-run",
                  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],
        )
        try:
            context.set_default_timeout(5500)
            run(context, origin)
        finally:
            context.close()
