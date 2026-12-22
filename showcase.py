from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
ext=base/'extension'
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 c=pw.chromium.launch_persistent_context(tmp,channel='chromium',headless=True,locale='ru-RU',offline=True,viewport={'width':370,'height':820},
        args=['--disable-extensions-except='+str(ext),'--load-extension='+str(ext),'--disable-background-networking','--disable-sync','--no-default-browser-check','--no-first-run','--disable-component-update'])
 try:
  w=c.service_workers[0] if c.service_workers else c.wait_for_event('serviceworker',timeout=8000)
  p=c.new_page()
  p.set_default_timeout(3900)
  p.goto(w.url.rsplit('/',1)[0]+'/index.html')
  p.emulate_media(reduced_motion='reduce')
  p.evaluate('document.fonts.ready')

  def click(x):p.locator(x).first.click()
  p.set_viewport_size(dict(width=368,height=939))
  import base64
  captures=[]
  def record():
   p.evaluate('document.fonts.ready')
   captures.append('data:image/png;base64,'+base64.b64encode(p.screenshot()).decode('ascii'))
  p.select_option('#lang','ja')
  p.mouse.move(0,0)
  record()
  click('#theme')
  p.select_option('#lang','en')
  click('[data-v="ex2"]')
  click('[data-v="word3"]')
  p.mouse.move(0,0)
  record()
  click('#theme')
  p.select_option('#lang','ru')
  click('[data-v="ex4"]')
  click('[data-v="word1"]')
  click('.demoHints')
  p.locator('[data-v="word1"]').hover()
  p.wait_for_timeout(120)
  record()
  p.set_viewport_size(dict(width=990,height=720))
  p.goto((base/'dist/Yomeru.html').as_uri())
  p.select_option('#lang','en')
  click('[data-v="ex4"]')
  click('[data-v="word1"]')
  click('.demoHints')
  p.locator('[data-v="word1"]').hover()
  p.wait_for_timeout(150)
  p.locator('main').screenshot(path=str(base/'Guide.png'))
  p.set_viewport_size(dict(width=930,height=860))
  p.locator('.rehearse').first.click()
  for key in ['start', 'browse', 'full', 'example']:
   click('[data-train="'+key+'"]')
  p.mouse.move(0,0)
  p.evaluate('document.fonts.ready')
  p.locator('#modal').screenshot(path=str(base/'Trainer.png'))
  click('#close')
  click('[data-v="ex0"]')
  click('.demoNative')
  p.locator('[data-yomeru-sample-title]').hover()
  p.locator('[data-yomeru-reading]').wait_for(state='attached',timeout=6500)
  p.locator('main').screenshot(path=str(base/'Native.png'))
  p=c.new_page()
  p.set_viewport_size(dict(width=1176,height=975))
  p.set_content("""<style>*{box-sizing:border-box}body{margin:0;display:flex;padding:18px;gap:18px;background:#dfe3e7}img{box-shadow:0 3px 8px #1112}</style>""")
  for data in captures:
   p.evaluate("""async(data)=>{const img=document.createElement('img');img.src=data;await img.decode();document.body.append(img)}""",data)
  p.screenshot(path=str(base/'Yomeru.png'))
 finally:c.close()

