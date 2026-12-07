from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).parent; path=R.parent/'Earth-Rogue-Origins-Physiological-Ecology.html';errors=[];checks={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']);page=b.new_page(viewport={'width':1536,'height':1080});page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(30000)
 try:
  page.goto(path.as_uri(),wait_until='load',timeout=60000);page.wait_for_function('document.documentElement.dataset.ready === "true"',timeout=60000);checks['launch']='file://'
 except Exception as e:
  checks['direct_launch_error']=str(e).splitlines()[0];page.set_content(path.read_text(),wait_until='load',timeout=60000);page.wait_for_function('document.documentElement.dataset.ready === "true"',timeout=60000);checks['launch']='set_content'
 assert page.locator('#age option').count()==111
 page.locator('#found').click();page.wait_for_function("document.querySelector('#population').textContent==='1,000,000'",timeout=60000);assert page.locator('#richness').text_content()=='1,104';checks['founders']=True
 # Select a deep resolved cell with residents using the actual map.
 site,design=page.evaluate('''()=>{const {planet:p,world:s}=LivingAnalogue.getState(),W=LivingAnalogue.getEngine();for(const c of p.cells){if(!c.usable||c.medium!=='sea'||c.relief>-4000)continue;const r=W.cell(s,c.i).find(x=>x.layers.slice(4,10).some(n=>n>=2));if(r)return [c.i,r.id];}throw Error('No resident')}''');box=page.locator('#map').bounding_box();page.mouse.click(box['x']+(site%72+.5)*box['width']/72,box['y']+(site//72+.5)*box['height']/36);assert page.evaluate('LivingAnalogue.getState().selected')==site
 page.screenshot(path=str(R/'living-planet.png'),full_page=True)
 page.locator('#openHabitat').click();page.wait_for_selector('#verticalDialog[open]');assert page.locator('#vhChoice option').count()==1104;page.locator('#vhResident').select_option(design);page.locator('#vhPickResident').click();page.locator('#vhCount').fill('2');page.locator('#vhObserve').click();page.wait_for_function('VerticalHabitat.getState().agents.length===2');assert '1,000,000' in page.locator('#vhLedger').text_content();checks['resident_observation']=True
 page.locator('#vhSearch').fill('Abyssobrotula galatheae');page.locator('#vhChoice').select_option(index=0);page.locator('#vhInitial').fill('-4000');page.locator('#vhCount').fill('5');page.locator('#vhIntroduce').click();page.wait_for_function('VerticalHabitat.getState().agents.length===7');assert '1,000,005' in page.locator('#vhLedger').text_content();checks['introduce_deep']=True
 page.locator('#vhStep').click();page.wait_for_timeout(600);assert page.evaluate('VerticalHabitat.getState().time')==5;page.screenshot(path=str(R/'living-habitat.png'));page.locator('#vhClose').click();page.wait_for_function("document.querySelector('#population').textContent==='1,000,005'");checks['return_survivors']=True
 page.locator('#month').click();page.wait_for_function("document.querySelector('#elapsed').textContent==='30'",timeout=60000);checks['day30']=page.locator('#population').text_content();checks['resource_audit']=page.evaluate('LivingAnalogue.getEngine().auditResources(LivingAnalogue.getState().world).error');assert abs(checks['resource_audit'])<1e-4
 with page.expect_download() as d:page.locator('#save').click()
 checkpoint=R/'checkpoint-test.json';d.value.save_as(str(checkpoint));before=page.locator('#population').text_content();page.locator('#seed').fill('43');page.locator('#generate').click();assert page.locator('#population').text_content()=='0';page.locator('#load').set_input_files(str(checkpoint));page.wait_for_function("document.querySelector('#elapsed').textContent==='30'");assert page.locator('#population').text_content()==before;checks['checkpoint_restore']=True
 page.locator('#age').select_option('535');page.locator('#generate').click();assert page.locator('#resolved').text_content()=='0 / 2592';page.locator('#found').click();assert 'No climate-' in page.locator('#status').text_content();checks['unresolved_age_guard']=True
 checks['uncaught_errors']=errors;assert not errors,errors;print(checks);b.close()
(R/'browser-tests.json').write_text(json.dumps(checks,indent=2))
