#!/usr/bin/env python3
"""Build the extracted-folder, classic-script edition without network requests."""
from pathlib import Path
import json
import shutil
import sys
ROOT = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT.parent / 'Regulatory-Morphogenesis-Offline'
SCRIPTS = ('worldgen.js', 'coupled-adapter.js', 'vertical-engine.js', 'ecology.js', 'energy.js',
           'physiology.js', 'life-history.js', 'genetics.js', 'development.js', 'development-ui.js', 'organ-systems.js',
           'coupled-world.js', 'planet-ground.js', 'vertical-ui.js', 'living-ui.js')
def build():
    payload = json.loads((ROOT/'data.json').read_text(encoding='utf-8'))
    assert len(payload['catalog']) == 104 and len(payload['vertical']['plans']) == 1000
    runtime = OUT/'runtime'
    runtime.mkdir(parents=True, exist_ok=True)
    for name in (*SCRIPTS, 'habitat.css'):
        shutil.copyfile(ROOT/name, runtime/name)
    raw = json.dumps(payload, ensure_ascii=True, separators=(',', ':'))
    (runtime/'data.js').write_text('window.ERO_PAYLOAD = JSON.parse('+json.dumps(raw, ensure_ascii=True)+');\n', encoding='utf-8')
    template = (ROOT/'index.html').read_text(encoding='utf-8')
    preamble, marker, tail = template.partition('<!--SCRIPTS-->')
    assert marker and '<script id="verticalData" type="application/json"></script>' in preamble
    preamble = preamble.replace('<!--HABITAT_CSS-->', '<link rel="stylesheet" href="runtime/habitat.css">')
    preamble = preamble.replace('Decoding local scientific data and creature designs…', 'Loading offline scientific data and creature designs…')
    preamble = preamble.replace('<div id="startup"', '<noscript>JavaScript is disabled. Extract the entire ZIP and open index.html in Chrome or Edge with JavaScript enabled.</noscript><div id="startup"')
    bootstrap = '''<script>
window.addEventListener('error', function (e) {
  const status = document.getElementById('startup');
  if (status && !status.hidden) status.textContent = 'Could not load the offline simulator. Extract the ENTIRE ZIP before opening index.html. Missing or failed component: ' + (e.filename || e.target?.src || e.message || 'unknown');
}, true);
</script>
<script src="runtime/data.js"></script>
<script>
if (window.ERO_PAYLOAD) {
  const data = window.ERO_PAYLOAD;
  document.getElementById('verticalData').textContent = JSON.stringify(data.vertical);
  window.AnatomyAtlas = {models:data.sprites, url:(id,view)=>data.sprites[id]?.[view]||null};
}
</script>\n'''
    scripts = '\n'.join('<script src="runtime/'+name+'"></script>' for name in SCRIPTS)
    init = '''<script>
try {
  if (!window.ERO_PAYLOAD) throw Error('Missing runtime/data.js');
  LivingAnalogue.init(window.ERO_PAYLOAD);
  delete window.ERO_PAYLOAD;
  document.documentElement.dataset.ready = 'true';
} catch (e) {
  document.getElementById('startup').textContent = 'Could not initialize: '+e.message+'. Extract the entire ZIP and open index.html in Chrome or Edge.';
  console.error(e);
}
</script></body></html>\n'''
    (OUT/'index.html').write_text(preamble + bootstrap + scripts + '\n' + init, encoding='utf-8')
    (OUT/'Launch Earth.cmd').write_bytes(b'@echo off\r\nsetlocal\r\nif not exist "%~dp0runtime\\data.js" (\r\n  echo Extract the entire ZIP before launching.\r\n  pause\r\n  exit /b 1\r\n)\r\nstart "" "%~dp0index.html"\r\n')
    (OUT/'START HERE.txt').write_text('EARTH: ROGUE ORIGINS - REGULATORY MORPHOGENESIS (OFFLINE)\n\n1. Extract the ENTIRE ZIP to a normal folder (right-click > Extract All).\n2. Double-click Launch Earth.cmd, or open index.html in Chrome or Microsoft Edge.\n3. Keep runtime beside index.html. Do not open the HTML inside the ZIP or in ChatGPT preview.\n4. Select Seed ecosystem. Click a cell and open the live vertical habitat.\n5. Open Developmental lab on the planet screen, or Develop selected genotype in the habitat inspector. Development Lab.html is an independent lightweight experiment.\n\nNo installation or internet connection is needed. Existing v9 planet checkpoints are compatible. Earlier checkpoint schemas retain their existing guards. Reproduction is experimental two-parent outcrossing with implicit sexes.\n', encoding='utf-8')
    # Small independent development-only preview; no atlas or geographic data.
    demo = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Earth: Rogue Origins — Developmental Lab</title><style>body{background:#112322;color:#e1eee5;font:15px system-ui;padding:24px}button{font:inherit;padding:10px;background:#365b4a;color:white;border:1px solid #729584;border-radius:6px;cursor:pointer}</style></head><body><h1>Earth: Rogue Origins — Developmental Lab</h1><p>Independent tissue-patterning experiment. The full planet simulator is in the offline package.</p><button id="launch">Open developmental lab</button>'''
    for name in ('genetics.js', 'development.js', 'development-ui.js'):
        code=(ROOT/name).read_text(encoding='utf-8')
        assert '</script' not in code.lower()
        demo += '<script>'+code+'</script>'
    demo += '<script>document.getElementById("launch").onclick=()=>DevelopmentLab.open();DevelopmentLab.open();</script></body></html>'
    (OUT/'Development Lab.html').write_text(demo,encoding='utf-8')
    print(OUT, 'index bytes:', (OUT/'index.html').stat().st_size, 'data bytes:', (runtime/'data.js').stat().st_size)
if __name__ == '__main__': build()
