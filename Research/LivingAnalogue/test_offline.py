from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).parent; path=R.parent/'Regulatory-Morphogenesis-Offline'/'index.html';errors=[];checks={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']);page=b.new_page(viewport={'width':1536,'height':1080});page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(30000)
 try:
  page.goto(path.as_uri(),wait_until='load',timeout=60000);page.wait_for_function('document.documentElement.dataset.ready === "true"',timeout=60000);checks['launch']='file://'
 except Exception as e:
  checks['direct_launch_error']=str(e).splitlines()[0]
  # Managed Chromium blocks both file:// and HTTP navigation. Inline the exact
  # packaged script and CSS bytes into the test document, not different runtime code.
  import re
  html=path.read_text(encoding='utf-8')
  html=re.sub(r'<script src="(runtime/[^"]+)"></script>',lambda m:'<script>'+ (path.parent/m[1]).read_text(encoding='utf-8').replace('</script','<\\/script')+'</script>',html)
  html=re.sub(r'<link rel="stylesheet" href="(runtime/[^"]+)">',lambda m:'<style>'+ (path.parent/m[1]).read_text(encoding='utf-8')+'</style>',html)
  page.set_content(html,wait_until='load',timeout=60000);page.wait_for_function('document.documentElement.dataset.ready === "true"',timeout=60000);checks['launch']='set_content with exact packaged runtime scripts'
 assert page.locator('#age option').count()==111
 # Standalone developmental lab: advance, inspect, switch layer, ablate, cross.
 page.locator('#developmentLab').click();page.wait_for_selector('#developmentDialog[open]');assert page.locator('#devLiving').text_content()=='1'
 for _ in range(4): page.locator('#devAdvance').click()
 assert page.locator('#devTick').text_content()=='200'
 assert int(page.locator('#devLiving').text_content())>100
 assert page.evaluate('Math.abs(EcoDevelopment.stats(DevelopmentLab.getState()).residual)<1e-7')
 checks['development_lab']=True
 page.screenshot(path=str(R/'development-lab.png'))
 page.locator('#devView').select_option('signal');page.screenshot(path=str(R/'development-signal.png'));page.locator('#devView').select_option('fate')
 # Click a real occupied cell, not the depleted center.
 i=page.evaluate('DevelopmentLab.getState().cells.findIndex(Boolean)');r=page.locator('#devCanvas').bounding_box();page.mouse.click(r['x']+(i%41+.5)*r['width']/41,r['y']+(i//41+.5)*r['height']/41);assert 'Cell #' in page.locator('#devCell').text_content()
 before=int(page.locator('#devLiving').text_content());page.locator('#devAblate').click();assert int(page.locator('#devLiving').text_content())<before
 page.locator('#devCross').click();assert page.locator('#devLiving').text_content()=='1';assert 'Offspring genotype' in page.locator('#devStatus').text_content();checks['development_interventions']=True
 page.locator('#devClose').click();assert not page.locator('#developmentDialog').evaluate('(d)=>d.open')

 page.locator('#found').click();page.wait_for_function("document.querySelector('#population').textContent==='1,000,000'",timeout=60000);assert page.locator('#richness').text_content()=='1,104';checks['founders']=True
 # Select a deep resolved cell with residents using the actual map.
 site,design=page.evaluate('''()=>{const {planet:p,world:s}=LivingAnalogue.getState(),W=LivingAnalogue.getEngine();for(const c of p.cells){if(!c.usable||c.medium!=='sea'||c.relief>-4000)continue;const r=W.cell(s,c.i).find(x=>x.layers.slice(4,10).some(n=>n>=2));if(r)return [c.i,r.id];}throw Error('No resident')}''');box=page.locator('#map').bounding_box();page.mouse.click(box['x']+(site%72+.5)*box['width']/72,box['y']+(site//72+.5)*box['height']/36);assert page.evaluate('LivingAnalogue.getState().selected')==site
 page.screenshot(path=str(R/'living-planet.png'),full_page=True)
 page.locator('#openHabitat').click();page.wait_for_selector('#verticalDialog[open]');assert page.locator('#vhChoice option').count()==1104;page.locator('#vhResident').select_option(design);page.locator('#vhPickResident').click();page.locator('#vhCount').fill('2');page.locator('#vhObserve').click();page.wait_for_function('VerticalHabitat.getState().agents.length===2');assert '1,000,000' in page.locator('#vhLedger').text_content();checks['resident_observation']=True
 page.locator('#vhSearch').fill('Abyssobrotula galatheae');page.locator('#vhChoice').select_option(index=0);page.locator('#vhInitial').fill('-4000');page.locator('#vhCount').fill('5');page.locator('#vhIntroduce').click();page.wait_for_function('VerticalHabitat.getState().agents.length===7');assert '1,000,005' in page.locator('#vhLedger').text_content();checks['introduce_deep']=True;assert 'Functional internal anatomy' in page.locator('#vhPlan').text_content();assert 'O₂ delivery (limiting capacity)' in page.locator('#vhInspect').text_content();checks['organ_inspection']=True;assert 'Inherited traits' in page.locator('#vhInspect').text_content();assert 'Chromosomes' in page.locator('#vhInspect').text_content();checks['genetic_inspection']=True
 # Development from the actual reserved individual's diploid genotype.
 selected=page.evaluate('VerticalHabitat.getState().agents.find(a=>a.id===Number(document.querySelector("#vhRoster").value)).genotype')
 count_before=page.evaluate('LivingAnalogue.getEngine().stats(LivingAnalogue.getState().world).total')
 page.locator('#vhDevelop').click();page.wait_for_selector('#developmentDialog[open]');assert page.evaluate('DevelopmentLab.getState().cfg.genotype')==selected
 page.locator('#devAdvance').click();page.locator('#devClose').click();assert page.locator('#verticalDialog').evaluate('(d)=>d.open');assert page.evaluate('LivingAnalogue.getEngine().stats(LivingAnalogue.getState().world).total')==count_before;checks['development_from_observed_genotype']=True

 page.locator('#vhStep').click();page.wait_for_timeout(600);assert page.evaluate('VerticalHabitat.getState().time')==5;page.screenshot(path=str(R/'living-habitat.png'));page.locator('#vhClose').click();page.wait_for_function("document.querySelector('#population').textContent==='1,000,005'");checks['return_survivors']=True
 page.locator('#month').click();page.wait_for_function("document.querySelector('#elapsed').textContent==='30'",timeout=60000);checks['day30']=page.locator('#population').text_content();assert 'Diploid genotypes' in page.locator('#ledger').text_content();checks['diploid_ledger']=True;assert page.evaluate('LivingAnalogue.getState().world.sexualBirths>0');checks['resource_audit']=page.evaluate('LivingAnalogue.getEngine().auditResources(LivingAnalogue.getState().world).error');assert abs(checks['resource_audit'])<1e-4
 # Observe a newborn explicitly through the stage filter, after actual planetary births.
 site,design=page.evaluate("""()=>{const {planet:p,world:s}=LivingAnalogue.getState(),W=LivingAnalogue.getEngine();for(const c of p.cells){if(!c.usable||c.medium!=='land')continue;const r=W.cell(s,c.i).find(x=>x.stages[1]>0);if(r)return [c.i,r.id];}throw Error('No newborn')}""");box=page.locator('#map').bounding_box();page.mouse.click(box['x']+(site%72+.5)*box['width']/72,box['y']+(site//72+.5)*box['height']/36);before=page.locator('#population').text_content()
 page.locator('#openHabitat').click();page.wait_for_selector('#verticalDialog[open]');page.locator('#vhResident').select_option(design);page.locator('#vhPickResident').click();page.locator('#vhInitial').fill('');page.locator('#vhStage').select_option('1');page.locator('#vhCount').fill('1');page.locator('#vhObserve').click();page.wait_for_function('VerticalHabitat.getState().agents.some(a=>a.stage===1)');assert 'Newborn' in page.locator('#vhInspect').text_content();assert page.evaluate('VerticalHabitat.getState().agents[0].sizeScale')<1;page.locator('#vhStep').click();page.screenshot(path=str(R/'newborn-habitat.png'));page.locator('#vhClose').click();assert page.locator('#population').text_content()==before;checks['newborn_stage_observation']=True
 with page.expect_download() as d:page.locator('#save').click()
 checkpoint=R/'checkpoint-test.json';d.value.save_as(str(checkpoint));before=page.locator('#population').text_content();page.locator('#seed').fill('43');page.locator('#generate').click();assert page.locator('#population').text_content()=='0';page.locator('#load').set_input_files(str(checkpoint));page.wait_for_function("document.querySelector('#elapsed').textContent==='30'");assert page.locator('#population').text_content()==before;checks['checkpoint_restore']=True
 page.locator('#age').select_option('535');page.locator('#generate').click();assert page.locator('#resolved').text_content()=='0 / 2592';page.locator('#found').click();assert 'No climate-' in page.locator('#status').text_content();checks['unresolved_age_guard']=True
 # Independent small HTML has no planetary payload or external script dependency.
 standalone=(path.parent/'Development Lab.html').read_text(encoding='utf-8');demo=b.new_page(viewport={'width':1536,'height':1080});demo.on('pageerror',lambda e:errors.append(str(e)));demo.set_content(standalone,wait_until='load');demo.wait_for_selector('#developmentDialog[open]');demo.locator('#devAdvance').click();assert demo.locator('#devTick').text_content()=='50';assert int(demo.locator('#devLiving').text_content())>1;checks['standalone_development_html']=True
 checks['uncaught_errors']=errors;assert not errors,errors;print(checks);b.close()
(R/'browser-tests.json').write_text(json.dumps(checks,indent=2))
