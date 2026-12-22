"""Offline tests for the upload exercise. Run py tests/trainer.py after packaging."""
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re
import tempfile
import zipfile

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
VERSION = json.loads((ROOT / 'extension/manifest.json').read_text('utf-8'))['version']
LANGUAGES = {
    'ru': ('Тренажёр загрузки', r'[А-Яа-яЁё]'),
    'en': ('Upload practice', r'[A-Za-z]'),
    'ja': ('動画投稿の練習', r'[ぁ-ヿ一-龯]'),
}
TITLE = 'Sample 46 <em>海</em> & "Sky"'
DESCRIPTION = 'Offline 72\n</textarea><b>Text</b> & 音'
GENRE = '音楽・サウンド'
TAG = '春の練習祭46'


def storage(page):
    return page.evaluate("""() => ({
        local: {...localStorage}, session: {...sessionStorage}
    })""")


def exercise(page, lang, width):
    page.set_viewport_size({'width': width, 'height': 660})
    page.locator('#lang').select_option(lang)
    expect(page.locator('html')).to_have_attribute('lang', lang)
    original = storage(page)
    dialog = page.locator('#modal')
    root = dialog.locator('#training')
    title, script = LANGUAGES[lang]
    feedback = root.locator('#tr-feedback')

    def button(key):
        return root.locator(f'[data-train="{key}"]')

    def click(*keys):
        for key in keys:
            button(key).click()

    def field(name):
        return root.locator('#tr-' + name)

    def layout():
        bad = dialog.evaluate("""dialog => {
            const box = dialog.getBoundingClientRect();
            const bad = [];
            if (box.left < -1 || box.right > innerWidth + 1 ||
                box.top < -1 || box.bottom > innerHeight + 1) bad.push('dialog bounds');
            for (const el of [dialog, ...dialog.querySelectorAll(
                '#training, #training button, .tr-check, .tr-done, #tr-feedback, #training dl, #training dd'
            )]) {
                if (el.clientWidth && el.scrollWidth > el.clientWidth + 3)
                    bad.push([el.dataset.train || el.id || el.className || el.tagName,
                              el.clientWidth, el.scrollWidth]);
            }
            return bad;
        }""")
        assert not bad, (lang, width, root.get_attribute('data-step'), bad)

    def step(n):
        expect(root).to_have_attribute('data-step', str(n))
        expect(root.locator('h2')).to_have_text(re.compile(script))
        layout()

    def rejected(action, name=None):
        previous = root.get_attribute('data-step')
        click(action)
        expect(root).to_have_attribute('data-step', previous)
        expect(feedback).to_have_text(re.compile(script))
        if name:
            expect(field(name)).to_have_attribute('aria-invalid', 'true')
            expect(field(name)).to_have_attribute('aria-describedby', 'tr-feedback')
        layout()

    def start():
        page.locator('[data-a="rehearse"]').first.click()
        expect(dialog).to_be_visible()
        expect(dialog.locator('#mTitle')).to_have_text(title)
        step(0)
        expect(button('hints')).to_have_attribute('aria-pressed', 'true')
        expect(button('start').locator('.coach')).to_be_visible()

    def empty():
        step(2)
        for name in ('title', 'description', 'genre', 'tag'):
            expect(field(name)).to_have_value('')
        expect(button('thumb0')).to_have_attribute('aria-pressed', 'true')

    def retained():
        step(2)
        for name, value in [('title', TITLE), ('description', DESCRIPTION),
                            ('genre', GENRE), ('tag', TAG)]:
            expect(field(name)).to_have_value(value)
        expect(button('thumb2')).to_have_attribute('aria-pressed', 'true')
        expect(root.locator('em')).to_have_count(0)

    def finish(expected_title, tag, scheduled):
        click('submit')
        step(5)
        expect(root.locator('.tr-check strong')).to_have_text(expected_title)
        assert ('予約公開' in root.inner_text()) == scheduled
        click('tags')
        expect(button('lock')).to_contain_text(tag)
        expect(button('lock')).to_contain_text('タグをロック')
        click('lock')
        step(6)
        expect(root.locator('.tr-done strong')).to_have_text(expected_title)
        expect(root.locator('.tr-done small')).to_contain_text(tag)
        assert storage(page) == original

    def closed():
        expect(dialog).to_be_hidden()
        expect(root).to_have_count(0)
        assert storage(page) == original
        assert TITLE not in page.locator('body').text_content()
        assert not page.evaluate('window.practiceSubmits')

    start()
    rejected('uploads')
    expect(feedback).to_contain_text('投稿動画')
    rejected('drafts')
    click('start')
    step(1)
    click('browse')
    expect(root.locator('input[type=file]')).to_have_count(0)
    rejected('teaser')
    expect(feedback).to_contain_text('30')
    click('prev')
    expect(button('browse')).to_be_visible()
    click('prev')
    step(0)
    click('start', 'browse', 'full')
    empty()
    rejected('settings', 'title')
    field('title').fill('   ')
    rejected('settings', 'title')
    field('title').fill(TITLE)
    field('description').fill(DESCRIPTION)
    rejected('settings', 'genre')
    field('genre').select_option('ゲーム')
    rejected('settings', 'genre')
    field('genre').select_option(GENRE)
    for bad_tag in ('', '#music', '＃音楽', 'two tags'):
        field('tag').fill(bad_tag)
        rejected('settings', 'tag')
    field('tag').fill(TAG)
    click('thumb2')
    retained()
    click('settings')
    step(3)
    rejected('review')
    click('private')
    expect(button('later')).to_have_count(0)
    rejected('review')
    click('draft')
    expect(root.locator('h2')).to_have_text('下書き')
    expect(button('resume')).to_contain_text(TITLE)
    layout()
    assert storage(page) == original
    click('resume')
    retained()
    click('settings', 'public')
    rejected('review')
    click('later')
    layout()

    # Use the browser clock, but express the input as wall time in Japan.
    # Keep one minute clear of the cutoff to allow for native minute precision.
    now = datetime.fromtimestamp(page.evaluate('Date.now()') / 1000, timezone(timedelta(hours=9)))
    def date(minutes):
        return (now + timedelta(minutes=minutes)).isoformat(timespec='minutes')[:16]

    for invalid in ('', date(-60), date(30 * 1440 + 2)):
        field('date').fill(invalid)
        rejected('review', 'date')
    future = date(30 * 1440 - 1)
    field('date').fill(future)
    expect(root.locator('.tr-local')).to_contain_text(future.replace('T', ' ') + ' JST')
    click('review')
    step(4)
    expect(root.locator('.tr-check strong')).to_have_text(TITLE)
    expect(root.locator('dd').first).to_have_text(DESCRIPTION)
    expect(root.locator('dl')).to_contain_text('タイマー公開')
    expect(root.locator('dl')).to_contain_text(future.replace('T', ' ') + ' JST')
    expect(root.locator('em, dd b')).to_have_count(0)
    click('edit')
    retained()
    click('settings')
    expect(field('date')).to_have_value(future)
    click('review')
    finish(TITLE, TAG, scheduled=True)

    click('retry')
    step(0)
    expect(button('hints')).to_have_attribute('aria-pressed', 'false')
    expect(button('start').locator('.coach')).to_be_hidden()
    click('hints')
    expect(button('start').locator('.coach')).to_be_visible()
    click('start', 'browse', 'full')
    empty()
    click('example')
    expect(field('title')).to_have_value('星の海 / Sea of Stars')
    expect(field('description')).to_have_value(re.compile('Sora'))
    expect(field('tag')).to_have_value('星空音楽祭')
    expect(field('genre')).to_have_value(GENRE)
    click('settings', 'public', 'later', 'now')
    expect(field('date')).to_have_count(0)
    click('review')
    step(4)
    expect(root.locator('dl')).to_contain_text('すぐに公開')
    expect(root.locator('dl')).not_to_contain_text('JST')
    click('prev')
    expect(button('now')).to_have_attribute('aria-pressed', 'true')
    click('review')
    finish('星の海 / Sea of Stars', '星空音楽祭', scheduled=False)
    click('finish')
    closed()

    start()
    click('start', 'browse', 'full', 'example', 'settings', 'draft', 'reset')
    step(0)
    click('start', 'browse', 'full')
    empty()
    click('example')
    field('title').fill(TITLE)
    click('settings', 'draft')
    page.keyboard.press('Escape')
    closed()
    start()
    click('start', 'browse', 'full')
    empty()
    page.keyboard.press('Escape')
    closed()


def run(context, url, mode, errors):
    page = context.new_page()
    page.set_default_timeout(4000)
    page.emulate_media(reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('filechooser', lambda _: errors.append('Unexpected real file picker'))
    page.on('websocket', lambda ws: errors.append('Unexpected socket ' + ws.url))
    page.on('popup', lambda _: errors.append('Unexpected popup'))
    page.on('download', lambda _: errors.append('Unexpected download'))
    page.goto(url + '#upload')
    expect(page.locator('dialog[open] #training[data-step="0"]')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#training')).to_have_count(0)
    page.evaluate('document.fonts.ready')
    page.evaluate("""() => {
        window.practiceSubmits = 0;
        document.addEventListener('submit', () => window.practiceSubmits++, true);
    }""")
    for lang in LANGUAGES:
        for width in (280, 380, 1024):
            print(mode, lang, width, flush=True)
            exercise(page, lang, width)
            assert page.url.split('#')[0] == url
            assert page.evaluate('window.practiceSubmits === 0')
            assert not errors, errors
    page.close()


def main():
    errors = []
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as work:
        temp = Path(work)
        extension = temp / 'Unpacked extension'
        with zipfile.ZipFile(DIST / f'Yomeru-{VERSION}.zip') as archive:
            assert archive.testzip() is None
            archive.extractall(extension)
        context = pw.chromium.launch_persistent_context(
            str(temp / 'test-profile'), channel='chromium', headless=True,
            locale='ru-RU', timezone_id='UTC', offline=True,
            args=['--disable-extensions-except=' + str(extension),
                  '--load-extension=' + str(extension), '--disable-background-networking',
                  '--disable-sync', '--no-default-browser-check', '--no-first-run',
                  '--disable-component-update'],
        )
        try:
            context.on('request', lambda r: errors.append('Unexpected request ' + r.url)
                       if r.url.startswith(('http:', 'https:')) else None)
            worker = (context.service_workers[0] if context.service_workers else
                      context.wait_for_event('serviceworker', timeout=8000))
            panel = worker.evaluate('chrome.sidePanel.getOptions({})')
            assert panel['enabled']
            run(context, worker.url.rsplit('/', 1)[0] + '/' + panel['path'], 'extension', errors)
            run(context, (DIST / 'Yomeru.html').as_uri(), 'portable', errors)
        finally:
            context.close()
    assert not errors, errors
    print('Upload exercise passed in both packages, three languages and three widths.')


if __name__ == '__main__':
    main()
