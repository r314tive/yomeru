"""Offline tests of the exact-label UI lens. No real accounts or page data."""
import io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

LENS = Path(__file__).resolve().parents[1] / 'extension' / 'lens.js'
HTML = """<!doctype html><meta charset="utf-8">
<button id="outside">検索</button>
<main>
  <button id="upload"><span>動画 投稿</span></button>
  <button id="quality" aria-label="画質"><svg width="20" height="22"></svg></button>
  <a id="library" href="#navigated">投稿動画</a>
  <button id="unknown">非：公開</button>
  <button id="nested"><span>非</span><span>公開</span></button>
  <button id="alt" title="公開">非公開</button>
  <button aria-label="非：公開">公開</button>
  <button id="like">いいね!</button>
  <button hidden>検索</button>
  <button style="opacity:0">検索</button>
  <button disabled>検索</button>
  <button aria-hidden="true">検索</button>
  <button aria-disabled="true">検索</button>
  <button title="検索する">検索できません</button>
  <input id="edit" value="検索" placeholder="キーワード">
  <input id="submit" type="submit" value="検索">
  <input type="password" placeholder="検索">
  <textarea>検索</textarea><textarea placeholder="キーワード">検索</textarea>
  <div contenteditable><button>検索</button></div>
  <div data-comment-id="1"><a href="#">検索</a></div>
  <div class="CommentText_foo"><button>検索</button></div>
  <div role="log"><button>検索</button></div>
  <p>検索</p><div id="custom" tabindex="0" onclick="window.customAction=true">削除</div>
  <button id="later" style="display:block;margin-top:1000px">動画投稿</button>
</main>"""
SETUP = """() => {
    window.events = [];
    window.received = [];
    window.terms = ['検索', '投稿動画', '動画投稿', '画質', '非公開', '公開', 'いいね！', 'キーワード']
      .map(ja=>[ja, 'Translation <b>safe</b>', 'かな', 'kana']);
    window.start = (mode, scoped=true) => YomeruLens.start({
      mode, lang:'ru', terms, root:scoped ? document.querySelector('main') : undefined,
      onEvent:m=>events.push(m)
    });
    document.addEventListener('click',e=>received.push(e.target.id));
    document.addEventListener('pointerdown',e=>received.push('down-'+e.target.id));
    document.addEventListener('keydown',e=>received.push('key-'+e.key));
}"""


def run(page):
    p = page
    js = page.evaluate
    p.set_content(HTML)
    js(SETUP)
    code = LENS.read_text(encoding="utf-8")
    p.add_script_tag(content=code)
    js('window.originalLens = YomeruLens')
    p.add_script_tag(content=code)
    assert js('originalLens === YomeruLens')
    rows = js('start("list")')
    assert all(set(r)=={'id','ja','count'} and r['id']==r['ja'] for r in rows)
    assert {r['ja']:r['count'] for r in rows} == {
        '動画投稿':2, '画質':1, '投稿動画':1, '非公開':1, 'いいね！':1, 'キーワード':2
    }, rows
    assert p.locator('[data-yomeru-lens]').count() == 0
    assert js('YomeruLens.show("検索")') is False
    assert js('YomeruLens.show("動画投稿")')
    assert js('YomeruLens.show("動画投稿")')
    assert js('scrollY > 500 && received.length === 0')
    js('YomeruLens.stop(); scrollTo(0,0)')
    assert js('YomeruLens.scan()') == []
    assert p.locator('[data-yomeru-lens]').count() == 0

    js('start("pick")')
    p.locator('#unknown').click()
    p.locator('#submit').click()
    p.locator('#custom').click()
    p.locator('#custom').focus()
    p.keyboard.press('Enter')
    assert js('!window.customAction')
    assert js('events.length === 0 && received.length===0')
    p.locator('#outside').click()
    assert js('received.splice(0)') == ['down-outside','outside']
    p.locator('#edit').click()
    p.keyboard.press('Enter')
    assert 'key-Enter' in js('received.splice(0)')
    p.locator('#quality svg').hover()
    p.locator('#quality svg').dblclick()
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'画質'}]
    assert js('received.length === 0')
    js('start("pick")')
    p.locator('#library').focus()
    p.keyboard.press('Enter')
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'投稿動画'}]
    assert js('!location.hash && received.length===0')
    js('start("pick")')
    p.locator('#upload span').click()
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'動画投稿'}]
    assert js('received.length===0')

    js('start("labels")')
    p.locator('#upload').focus()
    p.keyboard.press('Space')
    assert 'key- ' in js('received.splice(0)')
    p.locator('#unknown').evaluate("el=>el.textContent='検索'")
    p.wait_for_function('events.length > 0')
    assert js('events.splice(0)') == [{'type':'yomeru:change'}]
    assert js('YomeruLens.show("検索")')
    p.locator('#unknown').evaluate("el=>el.hidden=true")
    assert not js('YomeruLens.show("検索")')
    assert js('events.splice(0)') == [{'type':'yomeru:change'}]
    p.keyboard.press('Escape')
    assert js('events.splice(0)') == [{'type':'yomeru:stop'}]
    assert p.locator('[data-yomeru-lens]').count() == 0
    assert js('YomeruLens.scan().length===0')
    js('start("labels",false);start("pick",false);start("labels",false)')
    p.locator('#outside').hover()
    p.wait_for_selector('[data-yomeru-lens]')
    assert p.locator('[data-yomeru-lens]').count() == 1
    assert js('YomeruLens.show("検索")')
    js("dispatchEvent(new PageTransitionEvent('pagehide'))")
    assert p.locator('[data-yomeru-lens]').count() == 0
    assert js('YomeruLens.scan().length===0')


def check_controls(p):
    p.set_content("""<!doctype html><meta charset="utf-8"><main>
      <button id="responsive"><span style="display:none">投稿動画</span><span>動画投稿</span></button>
      <button id="ruby"><ruby>検索<rt>けんさく</rt></ruby></button>
      <span id="caption">画質</span><button aria-labelledby="caption">⚙</button>
      <div role="log"><span id="private">検索</span></div><button aria-labelledby="private">x</button>
      <button aria-labelledby="caption" aria-label="公開">x</button>
      <button id="outer" aria-label="非公開"><span id="inner" tabindex="0" aria-label="非公開">☆</span></button>
      <dialog><button id="confirm">公開</button></dialog>
    </main>""")
    js = p.evaluate
    js(SETUP)
    p.add_script_tag(content=LENS.read_text(encoding="utf-8"))
    js("document.addEventListener('keyup', e => received.push('up-' + e.key))")
    assert {r['ja']:r['count'] for r in js('start("pick")')} == {
        '動画投稿':1, '検索':1, '画質':1, '非公開':1
    }
    p.locator('#inner').click()
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'非公開'}]
    js('start("pick")')
    p.locator('#ruby').focus()
    p.keyboard.press('Space')
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'検索'}]
    assert js('received.length === 0')
    js('start("labels"); document.querySelector("#caption").textContent="投稿動画"')
    p.wait_for_function('events.length > 0')
    assert js('events.splice(0)') == [{'type':'yomeru:change'}]
    assert '投稿動画' in [r['ja'] for r in js('YomeruLens.scan()')]
    js('document.querySelector("dialog").showModal()')
    assert js('start("pick")') == [{'id':'公開', 'ja':'公開', 'count':1}]
    assert not js('YomeruLens.show("非公開")')
    p.wait_for_selector('dialog [data-yomeru-lens]')
    p.locator('#confirm').click()
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'公開'}]
    assert js('received.length === 0')
    js('document.querySelector("dialog").close()')
    p.wait_for_function('events.length > 0')
    assert js('events.splice(0)') == [{'type':'yomeru:change'}]
    assert js('YomeruLens.show("非公開")')
    js('YomeruLens.stop()')


def check_dynamic(p):
    p.set_content("""<!doctype html><meta charset="utf-8">
      <span id="other">動画投稿</span><main>
      <button aria-labelledby="other">⑴</button>
      <span id="caption">検索</span><input aria-labelledby="caption" value="投稿動画">
      <section><button id="dynamic">画質</button></section>
      <label><input id="radio" type="radio">公開</label>
      <label for="box">非公開</label><input id="box" type="checkbox">
      <button id="late" aria-labelledby="missing">⑵</button>
      </main>""")
    js = p.evaluate
    js(SETUP)
    p.add_script_tag(content=LENS.read_text(encoding="utf-8"))
    assert [r['ja'] for r in js('start("pick")')] == ['検索', '画質', '公開', '非公開']
    p.locator('#radio').click()
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'公開'}]
    assert not p.locator('#radio').is_checked()
    js('start("pick")')
    p.locator('#box').dblclick()
    assert js('events.splice(0)') == [{'type':'yomeru:pick','ja':'非公開'}]
    assert not p.locator('#box').is_checked()
    js('start("pick"); document.querySelector("section").setAttribute("data-comment-id", "1")')
    p.wait_for_function('events.length > 0')
    assert js('events.splice(0)') == [{'type':'yomeru:change'}]
    assert not js('YomeruLens.show("画質")')
    js("""document.querySelector("main").insertAdjacentHTML("beforeend", '<span id="missing">画質</span>')""")
    p.wait_for_function('events.length > 0')
    assert js('events.splice(0)') == [{'type':'yomeru:change'}]
    assert js('YomeruLens.show("画質")')
    # The SPA replaces a button after the scan, before the observer's delayed refresh.
    js("""document.querySelector("#late").outerHTML = '<button id="new">投稿動画</button>';
          document.querySelector("#new").focus()""")
    p.keyboard.press('Enter')
    assert js('events.at(-1)') == {'type':'yomeru:pick','ja':'投稿動画'}
    assert js('received.length === 0')
    js('YomeruLens.stop()')


def check_layout(p):
    """Inspect actual pixels without opening the closed shadow tree."""
    p.set_viewport_size({'width': 390, 'height': 140})
    p.set_content("""<!doctype html><meta charset="utf-8">
      <style>body {background:#eee} button {position:fixed;left:20px;top:54px;
      width:72px;height:32px;background:#ededed}</style><main><button>検索</button></main>""")
    p.evaluate(SETUP)
    p.add_script_tag(content=LENS.read_text(encoding="utf-8"))
    p.evaluate('start("pick")')
    p.locator('button').hover()
    def frame():
        p.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
        return Image.open(io.BytesIO(p.screenshot())).convert('RGB')
    for theme, card, blue in [
        ('#eee', (255, 255, 255), (6, 113, 197)),
        ('#121212', (41, 43, 46), (104, 186, 250)),
    ]:
        p.evaluate('color => { document.body.style.background = color; YomeruLens.scan(); }', theme)
        img = frame()
        # Neither above nor below fits. The entire card must be on the right.
        side = img.crop((99, 0, img.width, img.height))
        pixels = {color: count for count, color in side.getcolors(side.width * side.height)}
        assert pixels.get(card, 0) > 4000 and pixels.get(blue, 0) > 125, pixels.get(card)
        assert img.getpixel((17, 66)) == blue
        assert img.getpixel((28, 63)) == (237, 237, 237)
    p.set_viewport_size({'width': 148, 'height': 112})
    img = frame()
    assert img.getpixel((17, 66)) == blue
    assert img.getpixel((28, 63)) == (237, 237, 237)
    p.evaluate('YomeruLens.stop()')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chromium',headless=True)
        try:
            context=browser.new_context(offline=True,viewport={'width':960,'height':520})
            page=context.new_page()
            page.set_default_timeout(3000)
            errors=[]
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('request', lambda r: errors.append(r.url))
            run(page)
            # Use fresh documents so the fixture's own listeners never leak
            # into another scenario.
            for check in [check_controls, check_dynamic, check_layout]:
                page.goto('about:blank')
                check(page)
            assert not errors, errors
            print('PASS: exact labels, privacy, picking, keyboard, updates, cleanup, dialogs, themes, placement.')
        finally:
            browser.close()
