#!/usr/bin/env python3
"""Validate the offline distribution; note any managed-browser navigation block."""
from pathlib import Path
import json, re, sys, shutil
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent
P = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else R.parent/'Heritable-Anatomy-Offline'
html = (P/'index.html').read_text(encoding='utf-8')
paths = re.findall(r'<script src="([^"]+)"></script>', html)
assert len(paths)==14 and paths[0]=='runtime/data.js'
assert all((P/path).is_file() and path.startswith('runtime/') for path in paths)
assert 'DecompressionStream' not in html and 'data-runtime' not in html
assert (P/'runtime/habitat.css').is_file() and (P/'Launch Earth.cmd').is_file()
def inline(m):
    s=(P/m[1]).read_text(encoding='utf-8')
    assert '</script' not in s.lower()
    return '<script>\n'+s+'\n</script>'
errors=[]
result={'local_script_files':len(paths),'index_bytes':(P/'index.html').stat().st_size}
with sync_playwright() as p:
    exe=shutil.which('chromium') or shutil.which('google-chrome')
    b=p.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=b.new_page(viewport={'width':1400,'height':1000})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(30000)
    try:
        page.goto((P/'index.html').as_uri(),wait_until='load',timeout=10000)
        result['launch']='file://'
    except Exception as e:
        if 'ERR_BLOCKED_BY_ADMINISTRATOR' not in str(e): raise
        result['direct_launch_error']=str(e).splitlines()[0]
        s=re.sub(r'<script src="([^"]+)"></script>',inline,html).replace('<link rel="stylesheet" href="runtime/habitat.css">','<style>'+(P/'runtime/habitat.css').read_text(encoding='utf-8')+'</style>')
        page.set_content(s,wait_until='load',timeout=30000)
        result['launch']='set_content (same classic scripts inlined; file navigation policy-blocked)'
    page.wait_for_function('document.documentElement.dataset.ready === "true"')
    assert page.locator('#age option').count()==111
    result['ages']=111
    page.locator('#found').click()
    page.wait_for_function("document.querySelector('#population').textContent==='1,000,000'")
    assert page.locator('#richness').text_content()=='1,104'
    result['founders']=1000000;result['designs']=1104
    site,design=page.evaluate('''()=>{const {planet:p,world:s}=LivingAnalogue.getState(),W=LivingAnalogue.getEngine();for(const c of p.cells){if(!c.usable||c.medium!=='sea'||c.relief>-4000)continue;const r=W.cell(s,c.i).find(x=>x.layers.slice(4,10).some(n=>n>=2));if(r)return [c.i,r.id];}throw Error('No resident')}''')
    box=page.locator('#map').bounding_box()
    page.mouse.click(box['x']+(site%72+.5)*box['width']/72,box['y']+(site//72+.5)*box['height']/36)
    page.locator('#openHabitat').click();page.wait_for_selector('#verticalDialog[open]')
    assert page.locator('#vhChoice option').count()==1104
    page.locator('#vhResident').select_option(design);page.locator('#vhPickResident').click()
    page.locator('#vhCount').fill('2');page.locator('#vhObserve').click()
    page.wait_for_function('VerticalHabitat.getState().agents.length===2')
    assert '1,000,000' in page.locator('#vhLedger').text_content()
    result['resident_observation']=True
    assert 'Inherited traits' in page.locator('#vhInspect').text_content()
    result['genetics_inspection']=True
    page.locator('#vhClose').click()
    page.locator('#month').click();page.wait_for_function("document.querySelector('#elapsed').textContent==='30'")
    result['day30_population']=page.locator('#population').text_content()
    result['resource_residual']=page.evaluate('LivingAnalogue.getEngine().auditResources(LivingAnalogue.getState().world).error')
    assert abs(result['resource_residual'])<1e-4
    result['uncaught_errors']=errors
    assert not errors,errors
    b.close()
result['passed']=True
print(json.dumps(result,indent=2))
