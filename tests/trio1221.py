"""Run with Python Playwright and Chromium from the repository root."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os
cases={
'ggo':(['complete.m','complete.s1','cardTeam.gold','renStart.elsa'],'設定1・3否定','神崎エルザ'),
'tokyo-ghoul':(['extra.lastWin','extra.win','extra.lastLose'],'全体 2/3回（66.7%）','最終G その他 1/2回'),
'sao2':(['extra.yes','extra.ultima','extra.zekken'],'絶剣 1/2回（50.0%）','未到達後デス・ガン 1/1回')}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for name,(paths,shown,output) in cases.items():
  for width in (320,360,390,1280):
   p=b.new_page(viewport={'width':width,'height':820})
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.set_default_timeout(2200)
   def serve(route):
    file=Path(route.request.url.split('?')[0].split('local.test/')[-1])
    if file.is_file() and file.suffix in ['.js','.html']: route.fulfill(path=file)
    else: route.abort()
   p.route('**/*',serve)
   key=name+'-checker-v1'
   old=json.dumps(dict(games=217,future=901,bonusCard=dict(ren=3),extra=dict(future=42)))
   p.goto('http://local.test/'+name+'-checker.html')
   p.evaluate('([k,v])=>{localStorage.setItem(k,v);localStorage.setItem(k+"-test",v)}',[key,old])
   p.reload()
   assert not errors, errors
   def tab():
    p.locator('[data-p="1"]').first.click()
    assert p.locator('details.trio-fold').count()>0
    p.evaluate("document.querySelectorAll('details.trio-fold').forEach(d=>d.open=true)")
   for i in (0,1,2):
    p.locator(f'[data-p="{i}"]').first.click()
    assert p.locator('details.trio-fold').count(),(name,i)
    assert not p.locator('details.trio-fold[open]').count()
    p.locator('details.trio-fold > summary').first.click()
    assert p.locator('details.trio-fold[open]').count()==1
    p.locator('details.trio-fold > summary').first.click()
    assert not p.locator('details.trio-fold[open]').count()
   if name=='tokyo-ghoul':
    p.locator('[data-p="0"]').first.click()
    p.locator('details.trio-fold > summary').filter(has_text='エンディングカード').click()
    assert p.locator('.ed-names').count()==6
    assert '亜門' in p.inner_text('[data-c="edCards.edBlueS"]')
    assert p.locator('[data-c^="edCards."]').count()==14
    p.locator('[data-c="edCards.edRedW"] .ed-names').click()
    assert p.evaluate('__checkerApp.getState().edCards.edRedW')==1
    p.locator('#undoBtn').click()
    assert p.evaluate('__checkerApp.getState().edCards.edRedW')==0
    assert p.locator('[data-c="edCards.edRedW"]').is_visible()
    assert p.evaluate('document.documentElement.scrollWidth')<=width

   def hit(x):p.locator('[data-c="'+x+'"] .plus').click()
   tab()
   for x in paths:hit(x)
   assert p.locator('details.trio-fold[open]').count()>=1
   assert shown in p.inner_text('body'),p.inner_text('body')[:410]
   assert output in p.evaluate('__checkerApp.tplText()'),p.evaluate('__checkerApp.tplText()')[-260:]
   p.locator('#undoBtn').click()
   assert p.evaluate('__checkerApp.getState().'+paths[-1])==0
   hit(paths[-1])
   p.reload()
   tab()
   assert shown in p.inner_text('body')
   assert p.evaluate('__checkerApp.getState().extra.future')==42
   assert p.evaluate('__checkerApp.getState().bonusCard.ren')==3
   assert p.evaluate('document.documentElement.scrollWidth')<=width
   p.locator('[data-p="3"]').first.click()
   assert p.evaluate('localStorage.getItem("'+key+'-test")')==old
   assert not errors,errors
   print(name,width,'pass')
   p.close()
 b.close()
