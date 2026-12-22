"""Run after python tools/build.py with playwright, pillow and installed Chromium."""
import base64
import hashlib
import io
import json
from pathlib import Path
import tempfile
import zipfile

from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
version = json.loads((root / 'extension/manifest.json').read_text('utf-8'))['version']
counts = dict()
failures = []
def check(condition, name, extra=''):
    if not condition:
        failures.append((name,str(extra)[:180]))
    counts[name] = counts.get(name,0) + 1

def button_contrast(button):
    """Measure actual text contrast including the current hover state."""
    return button.evaluate("""el => {
        function luminance(css) {
            const [r,g,b] = css.match(/[0-9.]+/g).slice(0,3).map(v=>{
                const c = v/255;
                return c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4;
            });
            return 0.2126*r + 0.7152*g + 0.0722*b;
        }
        const s=getComputedStyle(el);
        const a=luminance(s.color), b=luminance(s.backgroundColor);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    }""")

def fixture(name, dark=False):
    if name == 'blank':
        img = Image.new("L",(90,52), 255)
    elif name == 'large':
        img = Image.new("L",(2000,1500), 255)
    else:
        img = Image.open(root / 'tests/fixtures' / (name+'.pgm')).convert('L')
        if dark:
            img = ImageOps.invert(img)
    buffer = io.BytesIO()
    img.save(buffer, 'PNG')
    return dict(name=name+'.png',mimeType='image/png',buffer=buffer.getvalue())

def run(c, url, mode):
    p = c.new_page()
    p.set_default_timeout(3900)
    p.on('pageerror', lambda e: failures.append((mode+' page error',str(e)[:175])))
    p.on('console',lambda msg: failures.append((mode+' console',msg.text[:165])) if msg.type=='error' else None)
    p.on('request',lambda r: failures.append(('Unexpected network',r.url[:100])) if r.url.startswith(('http:','https:')) else None)
    def click(css):p.locator(css).first.click()
    act = lambda name:'[data-a="'+name+'"]'
    def pick(name,n): return act(name)+'[data-v="'+str(n)+'"]'
    def fits(label):
        result=p.evaluate("""() => ({
            viewport: innerWidth, actual: document.documentElement.scrollWidth,
            bad: [...document.querySelectorAll('button, .wordMain span, .step>div, .walk, .set, dialog[open], .entry, .chips, nav')].filter(el=>el.clientWidth && el.scrollWidth-el.clientWidth>3).map(el=>el.className || el.localName)
        })""")
        check(result['actual']<=result['viewport']+1 and not result['bad'],'layout', (mode,label,result))
    p.goto(url)
    p.emulate_media(reduced_motion='reduce')
    p.locator('.sandbox').wait_for()
    entry_count=p.evaluate('TERMS.length')
    guide_count=p.evaluate('LESSONS.length')
    upload_idx=p.evaluate("LESSONS.findIndex(l=>l.id==='upload')")
    check(entry_count>=300 and guide_count>=14, 'catalogue coverage')
    p.evaluate('document.fonts.ready')
    check(p.title().startswith('Yomeru'), 'title')
    check(p.evaluate('document.fonts.check("17px NicoJ","公開")'), 'Japanese font')
    for lang in ['ja','ru','en']:
        if p.locator('html').get_attribute('lang')!=lang:p.locator('#lang').select_option(lang)
        check(p.locator('html').get_attribute('lang')==lang, 'language toggle',lang)
        click(pick('tab','page'))
        for width in [280,320,344,360,400,540,761,1040]:
            p.set_viewport_size(dict(width=width,height=784))
            fits(lang+' page '+str(width))
        p.set_viewport_size(dict(width=334,height=702))
        for k in range(5):
            click(pick('page','ex'+str(k)))
            fits('sample '+str(k))
            sample = p.locator('.sampleLabels button')
            check(sample.count() == 5, 'five example controls', k)
            click('.demoHints')
            sample.first.hover()
            expect(p.locator('[data-yomeru-lens]')).to_have_count(1)
            check(sorted(p.evaluate("YomeruLens.scan().map(t=>t.ja)"))==sorted(sample.all_inner_texts()), 'lens matches all sample controls',k)
            sample.first.focus()
            p.keyboard.press('Escape')
            expect(p.locator('[data-yomeru-lens]')).to_have_count(0)
            check(p.locator('.demoHints').get_attribute('aria-pressed') == 'false', 'escape ends demo hints')
            for n in range(5):
                button = sample.nth(n)
                expected_label = button.inner_text()
                button.click()
                check(p.locator('.demoReader .jp').inner_text() == expected_label, 'sample label changes')
                check(button.get_attribute('aria-pressed') == 'true','example selection follows click')
                button.hover()
                check(button_contrast(button)>=4.5,'selected label contrast on hover',(k,n,lang))
                pos=p.locator('.demoReader h3').bounding_box()
                check(0<=pos['y'] and pos['y']+pos['height']<=703, 'translation visible', (k,n,lang,pos))
            click('.openGuide')
            wanted=['player','results','talk','save','upload'][k]
            check(p.locator('.walk h1').inner_text()==p.evaluate('id=>LESSONS.find(l=>l.id===id)[document.documentElement.lang]',wanted), 'demo opens relevant guide', k)
            click(pick('tab','page'))
        click('.viewTerm')
        check(p.locator('dialog .reading').is_visible(),'demo opens term')
        click('#close')
        click(pick('tab','guide'))
        for width in [340,760,761,1040]:
            p.set_viewport_size(dict(width=width,height=620))
            click(pick('guide',upload_idx))
            check(p.locator('.step:visible').count()==6,'upload steps visible')
            current='.step[aria-current="step"]'
            check(p.locator(current+' .jp').inner_text()=='投稿動画','my uploads highlighted')
            p.locator('.step .sub').nth(2).click()
            check(p.locator('dialog h1').inner_text()=='動画投稿','click translation')
            expected={'ru':'Вернуться к шагу 3','ja':'戻る · 手順 3','en':'Back to step 3'}[lang]
            check(p.locator('dialog .next').first.inner_text()==expected,'explicit return label')
            click('dialog .next')
            check(p.locator(current+' button:focus .jp').inner_text()=='動画投稿','restore upload step')
            pos=p.locator(current).bounding_box()
            check(0<=pos['y'] and pos['y']+pos['height']<=620,'returned step in view')
            click(pick('tab','guide'))
        for width in [280,300,322,350,356,385,421,540,650,760,761,830,960,1280]:
            p.set_viewport_size(dict(width=width,height=785))
            fits(lang+' home '+str(width))
        p.set_viewport_size(dict(width=324,height=702))
        for i in range(guide_count):
            click(pick('guide',i))
            fits(lang+' guide '+str(i))
            click('.step button')
            check(p.locator('.reading').is_visible(),'term card')
            fits(lang+' card '+str(i))
            p.keyboard.press('Escape')
            click('.back')
        click(pick('tab','words'))
        fits(lang+' dictionary')
        for cat in ['basics','library','publish','create','manage','watch','find','account','community','comments','all']:
            click(pick('category',cat))
            check(p.locator('.word').count()>0,'category populated',cat)
        check(p.locator('.word').count()==entry_count,'entry count')
        check(p.locator('.wordMain').count()==entry_count,'term targets')
        for query,want in [('поставить таймер','タイマー公開'),('どうがとうこう','動画投稿'),('toukou douga','投稿動画'),('非：公開','非公開'),('как выложить видео','動画投稿'),('watch later','あとで見る'),('タイマー公開','タイマー公開')]:
            p.locator('#query').fill(query)
            found=p.locator('.wordMain .jp').all_text_contents()
            check(found and found[0]==want,'top result',(query,found[:2]))
        p.keyboard.press('Enter')
        check(p.locator('dialog').is_visible(),'enter opens detail')
        p.keyboard.press('Escape')
        click('#resetQ')
        p.locator('#query').fill('<img src=x onerror=alert(1)>qxxx')
        check(not p.locator('#content img').count(),'inert input')
        p.locator('#query').fill('zzzzzzzzzzzz')
        check(p.locator('.empty').is_visible(),'no match state')
        p.keyboard.press('Escape')
        check(not p.locator('#query').input_value(),'escape clears')
        click(pick('tab','quiz'))
        for n in range(15):
            fits(lang+' question '+str(n))
            click('.choice')
            check(p.locator('.choice:disabled').count()==3,'single answer')
            check(p.locator('.good.choice').count()==1,'one correct choice')
            fits(lang+' answer '+str(n))
            click(act('next'))
        check(p.locator(act('again')).is_visible(),'quiz completes')
        click(act('again'))
        check(p.locator('.choice:enabled').count()==3,'quiz replay')
        click(pick('tab','words'))
        click('.pin')
        click(pick('category','star'))
        check(p.locator('.word').count()==1,'saved filter')
        click('.wordMain')
        click('dialog .pin')
        click('#close')
        check(p.locator('.empty').is_visible(),'remove from detail')
        click(pick('category','all'))
        click('.pin')
        click('#theme')
        theme=p.locator('html').get_attribute('data-tone')
        p.reload()
        click(pick('tab','words'))
        click(pick('category','star'))
        check(p.locator('.word').count()==1 and p.locator('html').get_attribute('data-tone')==theme and p.locator('html').get_attribute('lang')==lang, 'persistent settings')
        click('.pin')
        click('#info')
        fits(lang+' about')
        p.locator('summary').last.click()
        fits(lang+' links')
        click('#close')
    click('#scan')
    click('#example')
    p.locator('#parsed').wait_for(timeout=16000)
    sample=p.locator('#readout').input_value()
    check(sample.splitlines()==['投稿動画','動画投稿','タイマー公開'],'sample OCR',sample)
    fits('scan')
    click('#accept')
    check(p.locator('.word').count()==3,'sample mapping')
    click('#scan')
    for f in [fixture('blank'),fixture('large'),dict(name='corrupt.jpg',mimeType='image/jpeg',buffer=b'bad'),dict(name='invalid.txt',mimeType='text/plain',buffer=b'bad')]:
        p.locator('#file').set_input_files(f)
        expect(p.locator('#scanStatus')).not_to_have_text('Reading the label…')
        check(p.locator('#parsed').is_hidden(),'invalid image handled',f['name'])
    for name,want in [('private','非公開'),('upload','動画投稿'),('schedule','タイマー公開'),('save','下書き保存'),('menu','投稿動画\nタグ編集\n公開時間設定')]:
        for dark in [False,True]:
            p.locator('#file').set_input_files(fixture(name,dark))
            p.locator('#parsed').wait_for(timeout=12000)
            got=p.locator('#readout').input_value()
            check(got==want,'OCR '+mode,(name,dark,got))
    p.locator('#readout').fill('  ')
    check(p.locator('#accept').is_disabled(),'empty correction blocked')
    p.locator('#readout').fill('非公開')
    click('#accept')
    check(p.locator('.wordMain .jp').all_text_contents()==['非公開'],'edited OCR')
    # Reopen synchronously while the previous dialog's close event is queued.
    p.evaluate("""() => {
        document.querySelector('#scan').click();
        document.querySelector('#modal').close();
        document.querySelector('#scan').click();
        document.querySelector('#example').click();
    }""")
    p.locator('#parsed').wait_for(timeout=10000)
    check('動画投稿' in p.locator('#readout').input_value(), 'immediate OCR reopen')
    click('#close')
    for event in ('paste','drop'):
        p.evaluate("""([type, data])=>{
          const file = new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'shot.png',{type:'image/png'});
          const files=new DataTransfer();files.items.add(file);
          const ev=type==='paste'?new ClipboardEvent(type,{clipboardData:files,bubbles:true,cancelable:true}):new DragEvent(type,{dataTransfer:files,bubbles:true,cancelable:true});
          document.dispatchEvent(ev);
        }""",[event,base64.b64encode(fixture('upload')['buffer']).decode('ascii')])
        p.locator('#parsed').wait_for(timeout=10000)
        check(p.locator('#readout').input_value()=='動画投稿',event+' synthetic input')
        click('#close')
    check(set(p.evaluate('Object.keys(localStorage)'))<= {'yomeru.pins','yomeru.locale','yomeru.tone'},'storage scope')
    check(not p.evaluate("JSON.stringify(localStorage).includes('非公開')"),'query not persisted')
    p.close()
    print(mode, 'finished.',len(failures),'errors so far',flush=True)

for row in (dist/'SHA256SUMS.txt').read_text().splitlines():
    digest,name=row.split('  ')
    assert hashlib.sha256((dist/name).read_bytes()).hexdigest()==digest
with sync_playwright() as pw, tempfile.TemporaryDirectory() as work:
    temp=Path(work)
    ext=temp/'Unpacked extension'
    with zipfile.ZipFile(dist/f'Yomeru-{version}.zip') as z:
        assert z.testzip() is None
        z.extractall(ext)
    c=pw.chromium.launch_persistent_context(str(temp/'test-profile'),channel='chromium',headless=True,locale='ru-RU',offline=True,
        args=['--disable-extensions-except='+str(ext),'--load-extension='+str(ext),'--disable-background-networking','--disable-sync','--no-default-browser-check','--no-first-run','--disable-component-update'])
    try:
        worker=c.service_workers[0] if c.service_workers else c.wait_for_event('serviceworker',timeout=8000)
        print('Chromium',c.browser.version)
        check(worker.evaluate('chrome.runtime.getManifest().permissions')==['sidePanel','activeTab','scripting'],'permission')
        check(worker.evaluate('chrome.action.onClicked.hasListeners()'),'panel action listener')
        cfg=worker.evaluate('chrome.sidePanel.getOptions({})')
        check(cfg['enabled'] and cfg['path']=='index.html','registered side panel')
        run(c,worker.url.rsplit('/',1)[0]+'/'+cfg['path'],'extension')
        run(c,(dist/'Yomeru.html').as_uri(),'portable')
        run(c,(ext/'index.html').as_uri(),'unpacked')
    finally:
        c.close()
print(sum(counts.values()),'checks,',len(failures),'failures')
for item in failures[:32]:print(*item)
assert not failures

