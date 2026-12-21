"""Run from repository root with Playwright. CHROMIUM can specify browser."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for k in ['assaultlily','twin2']:
  twin=k=='twin2'
  for width in [320,360,390,1280]:
   p=b.new_page(viewport=dict(width=width,height=800))
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.set_default_timeout(2400)
   def serve(r):
    f=Path(r.request.url.split('?')[0].split('test.local/')[-1])
    if f.is_file() and f.suffix in ['.html','.js']:r.fulfill(path=f)
    else:r.abort()
   p.route('**/*',serve)
   p.goto('http://test.local/'+k+'-test-checker.html')
   key=k+'-checker-v1'
   old=json.dumps(dict(gameLog=[214],cz=dict(riri=3),bb=dict(weak=4),future=92))
   p.evaluate('([k,v])=>{localStorage.setItem(k,v);localStorage.setItem(k+"-test",v)}',[key,old])
   p.reload()
   def tab(i):
    p.locator('[data-p="'+str(i)+'"]').first.click()
   def state():return p.evaluate('__checkerApp.getState()')
   def row(path):return p.locator('[data-c="'+path+'"]')
   def hit(path):
    el=row(path)
    box=el.locator('xpath=ancestor::details[@data-trio]')
    if not el.is_visible():box.locator('summary').first.click()
    el.locator('.plus').click()
    assert el.is_visible()
   assert not errors,errors
   assert 'noindex' in p.locator('meta[name=robots]').get_attribute('content')
   assert state()['bb' if twin else 'cz']['weak' if twin else 'riri']==(4 if twin else 3)
   for i in range(3):
    tab(i)
    sections=p.locator('details.trio-fold')
    assert sections.count() and not p.locator('[data-trio][open]').count()
    sections.first.locator('summary').first.click()
    assert p.locator('[data-trio][open]').count()==1
    sections.first.locator('summary').first.click()
    p.evaluate("document.querySelectorAll('[data-trio]').forEach(d=>d.open=true)")
    assert p.evaluate('document.querySelector("main").scrollWidth<=document.querySelector("main").clientWidth'),(k,i,width)
   if twin:
    assert '33,213' in p.inner_text('body') and '1/62.3' in p.inner_text('body')
   else:assert '1/222.1' in p.inner_text('body')
   tab(0)
   if twin:hit('mb.cherry')
   else:
    p.fill('#gameLogIn','131')
    p.click('[data-action="addGameLog"]')
    assert state()['gameLog']==[214,131]
   tab(1)
   if twin:
    assert p.locator('[data-c^="confirm."]').count()==6
    hit('confirm.pair')
    assert state()['mb']['cherry']==1 and state()['bb']['weak']==4
    path='confirm.heart'
    label='犬のハート'
   else:
    assert p.locator('[data-c^="voice."]').count()==12
    assert p.locator('[data-c^="trophy."]').count()==6
    hit('trophy.black')
    assert '計 0回' in p.inner_text('[data-al-certain]')
    hit('ticket.black')
    hit('trophy.pink')
    assert '計 2回' in p.inner_text('[data-al-certain]')
    path='voice.yuri'
    label='結梨'
   hit(path)
   tpl=p.evaluate('__checkerApp.tplText()')
   assert label in tpl and chr(92)+'n' not in tpl
   p.click('#undoBtn')
   assert p.evaluate('__checkerApp.getState().'+path)==0
   hit(path)
   p.reload()
   assert state()['future']==92 and p.evaluate('__checkerApp.getState().'+path)==1
   tab(3)
   assert p.evaluate('k=>localStorage.getItem(k)',key)==old
   assert not errors,errors
   print(k,width,'pass')
   p.close()
 b.close()
