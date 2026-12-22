"""Optional accessibility audit. Supply an installed copy of axe-core as argument."""
from pathlib import Path
import sys
import tempfile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
extension = root / 'extension'
axe = Path(sys.argv[1] if len(sys.argv)>1 else root / 'node_modules/axe-core/axe.min.js')
source = axe.read_text('utf-8')
failures = []
checked = []
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    context = pw.chromium.launch_persistent_context(
        tmp, channel='chromium', headless=True, locale='en-US', offline=True,
        viewport={'width': 380, 'height': 820},
        args=['--disable-extensions-except='+str(extension), '--load-extension='+str(extension),
              '--disable-background-networking', '--disable-sync', '--no-first-run'])
    try:
        worker = context.service_workers[0] if context.service_workers else context.wait_for_event('serviceworker')
        page = context.new_page()
        page.set_default_timeout(5000)
        page.goto(worker.url.rsplit('/',1)[0]+'/index.html')
        page.emulate_media(reduced_motion='reduce')
        page.evaluate('document.fonts.ready')
        page.evaluate(source+';void 0')
        def audit(name):
            violations=page.evaluate("""async() => (await axe.run(document)).violations.map(v=>[
                v.id, v.nodes.slice(0,2).map(n=>n.target[0]), v.nodes[0].failureSummary.slice(0,170)
            ])""")
            checked.append((lang, tone, name))
            if violations:
                failures.append((checked[-1],violations))
                print(failures[-1],flush=True)

        def click(selector):
            page.locator(selector).first.click()

        for lang in ['en','ja','ru']:
            page.select_option('#lang',lang)
            for tone in ['day','night']:
                if page.locator("html").get_attribute("data-tone") != tone:
                    click('#theme')
                click('nav [data-v=page]')
                for sample in range(5):
                    click(f'[data-v=ex{sample}]')
                    audit(f'sample-{sample}')
                    if lang != 'ja':
                        click('.demoNative')
                        audit(f'translated-{sample}')
                        click('.demoNative')
                click('nav [data-v=guide]')
                audit('guides')
                click('.task')
                audit('guide')
                click('.stepLabel')
                audit('dialog')
                click('#close')
                click('nav [data-v=words]')
                page.locator('#query').fill('動画投稿')
                audit('results')
                click('nav [data-v=quiz]')
                audit('quiz')
                click('#scan')
                audit('screenshot')
                click('#close')
                click('.rehearse')
                audit('studio')
                for key in ['start','browse','full','example','settings','public','later','review','submit','tags','lock']:
                    click(f'[data-train="{key}"]')
                    if key in ['browse','full','later','review','tags','lock']:
                        audit('studio-'+key)
                click('[data-train="finish"]')
                print(lang,tone,'checked',len(checked),flush=True)
    finally:
        context.close()
assert not failures, failures
print('PASS',len(checked),'accessibility scans')
