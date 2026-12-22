from pathlib import Path
import base64, json, hashlib, re, zipfile
base=Path(__file__).resolve().parents[1]/'dist'
base.mkdir(exist_ok=True)
d=base.parent/'extension'
def data(rel,mime):
 return 'data:'+mime+';base64,'+base64.b64encode((d/rel).read_bytes()).decode('ascii')
rd=lambda f:(d/f).read_text(encoding='utf-8')
header=rd('index.html')
for icon in ('icons/48.png','icons/128.png'):header=header.replace(icon,data(icon,'image/png'))
css=rd('ui.css')+'\n'+rd('page.css')+'\n'+rd('trainer.css')
header=header.replace('<link rel="stylesheet" href="trainer.css">','')
header=header.replace('<link rel="stylesheet" href="page.css">','')
for font in ('fonts/Onest.woff2','fonts/Japanese.woff2'):css=css.replace(font,data(font,'font/woff2'))
header=header.replace('<link rel="stylesheet" href="ui.css">','<style>'+css+'</style>')
header=re.sub(r'<script defer.*?</script>','',header)
reader=rd('ocr/reader.js')
reader=reader[:reader.index('  const folder')]+'  let queue=Promise.resolve();\n  const recognize = data => window.yomeruRecognize(data);\n'+reader[reader.index('  window.YomeruOCR'):]
app=rd('trainer.js')+'\n;\n'+rd('app.js')
for f in ('ocr/NOTICES.txt','ocr/TOOLCHAIN.txt','fonts/Onest.txt','fonts/Japanese.txt','IPADIC.txt'):
 app=app.replace('href="'+f+'" target="_blank" rel="noopener"','download="'+f.split('/')[-1]+'" href="'+data(f,'text/plain')+'"')
scripts=[rd(f) for f in ('terms.js','viewer-terms.js','creator-terms.js','dictionary.js','lessons.js','routes.js','native-terms.js','native.js','native-data.js','reading-engine.js','readings.js','bridge.js','lens.js','page.js','ja.js','ja-terms.js','ja-lessons.js','ocr/assets.js','ocr/tesseract-core-simd-lstm.js','ocr/engine.js')]+[reader,app]
assert not any('</script' in code.lower() for code in scripts)
blocks=''.join('<script>'+code+'</script>\n' for code in scripts)
header=header.replace('</body>',blocks+'</body>')
header=header.replace('<meta charset="UTF-8">','''<meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'">''')
(base/'Yomeru.html').write_bytes(header.encode())
files=[f for f in sorted(d.rglob('*')) if f.is_file()]
assert not any(f.name.startswith('.') or f.suffix in {'.bak','.tmp','.log'} for f in files)
assert not re.search(r'(?i)C:[/\\]Users',header)
manifest=json.loads(rd('manifest.json'))
assert manifest['permissions']==['sidePanel','activeTab','scripting'] and not any(k in manifest for k in ['host_permissions','content_scripts'])
for rel in [*manifest['icons'].values(),manifest['side_panel']['default_path'],manifest['background']['service_worker']]:
 assert (d/rel).exists()
name=base/("Yomeru-"+manifest['version']+".zip")
with zipfile.ZipFile(name,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for f in files:
  info=zipfile.ZipInfo(f.relative_to(d).as_posix(),(2026,1,1,0,0,0))
  info.create_system=3
  info.external_attr=0o100644 << 16
  z.writestr(info,f.read_bytes(),zipfile.ZIP_DEFLATED,compresslevel=9)
with zipfile.ZipFile(name) as z:assert z.testzip() is None and 'manifest.json' in z.namelist()
paths=[name,base/'Yomeru.html']
(base/'SHA256SUMS.txt').write_bytes(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in paths).encode('ascii'))
print('Built',name.name,'and Yomeru.html with',len(files),'extension files.')
