"""Offline tests of the exact-label UI lens. No real accounts or page data."""
from pathlib import Path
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
            assert not errors, errors
            print('PASS: exact UI labels, privacy, picking, keyboard, demo, updates, cleanup.')
        finally:
            browser.close()
