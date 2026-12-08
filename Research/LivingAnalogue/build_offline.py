#!/usr/bin/env python3
"""Build a no-network, no-decompression, classic-script browser distribution.

Run from the LivingAnalogue source directory after preparing data.json:
    python build_offline.py [output_directory]
The generated directory is not intended for public Git commits (dataset licenses).
"""
from pathlib import Path
import json
import shutil
import sys

ROOT = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT.parent / 'Heritable-Anatomy-Offline'
SCRIPTS = ('worldgen.js', 'coupled-adapter.js', 'vertical-engine.js', 'ecology.js', 'energy.js',
           'physiology.js', 'life-history.js', 'genetics.js', 'organ-systems.js',
           'coupled-world.js', 'planet-ground.js', 'vertical-ui.js', 'living-ui.js')

def build():
    payload = json.loads((ROOT/'data.json').read_text(encoding='utf-8'))
    assert len(payload['catalog']) == 104 and len(payload['vertical']['plans']) == 1000
    OUT.mkdir(parents=True, exist_ok=True)
    runtime = OUT/'runtime'
    runtime.mkdir(exist_ok=True)
    for name in (*SCRIPTS, 'habitat.css'):
        shutil.copyfile(ROOT/name, runtime/name)
    # JSON.parse preserves the original JSON semantics, including unusual keys.
    # ASCII-escaped string is safe even in older JS source parsers.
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
    (OUT/'START HERE.txt').write_text('EARTH: ROGUE ORIGINS - HERITABLE ANATOMY (OFFLINE)\n\n1. Extract the ENTIRE ZIP to a normal folder (right-click > Extract All).\n2. Double-click Launch Earth.cmd, or open index.html using Chrome or Microsoft Edge.\n3. Keep the runtime folder beside index.html. Do not open the HTML inside the ZIP or in ChatGPT preview.\n4. Select Seed ecosystem. Click a map cell, then Open live vertical habitat.\n\nNo installation, server, internet connection, or account is needed. The original v8 engine and dataset are unchanged. This distribution avoids the compressed startup and dynamically injected scripts used by the single-file edition.\n', encoding='utf-8')
    print(OUT, 'index bytes:', (OUT/'index.html').stat().st_size, 'data bytes:', (runtime/'data.js').stat().st_size)

if __name__ == '__main__':
    build()
