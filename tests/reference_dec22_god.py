from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for m in sys.argv[1:] or ('milliongod','otome5','enen2','mhsunbreak'):
  for w in [320,360,390,412,1280]:
   t=b.new_page(viewport={'width':w,'height':760});err=[]
   t.on('pageerror',lambda e:err.append(str(e)))
   folder=Path('.')
   def serve(r):
    f=folder/r.request.url.split('?')[0].split('test.local/')[-1]
    if f.suffix in ('.css','.js','.html') and 'test.local/' in r.request.url and f.is_file():r.fulfill(path=str(f))
    else:r.abort()
   t.route('**/*',serve);t.set_default_timeout(2500)
   t.goto('https://test.local/'+m+'-checker.html')
   def tab(i): t.click(f'#nav button[data-p="{i}"]')
   n=3
   for i in range(2 if m in ("milliongod","mhsunbreak") else 3):
    tab(i)
    boxes=t.locator('details.trio-fold')
    assert boxes.count()>0 and not t.locator('.trio-fold[open]').count(),(m,w,i,err)
    boxes.first.locator('summary').first.click()
    assert boxes.first.evaluate('e=>e.open')
    boxes.evaluate_all('xs=>xs.forEach(x=>x.open=true)')
    assert t.eval_on_selector('main','e=>e.scrollWidth<=e.clientWidth'),(m,w,i)
   t.locator('.trio-fold .crow .plus').first.click()
   assert t.locator('.trio-fold[open]').count()
   if m in ('milliongod','mhsunbreak'):
    tab(2)
    assert t.locator('main').inner_text().strip()
    assert not t.locator('.trio-fold').count()
   before=t.evaluate('JSON.stringify(localStorage)')
   tab(n)
   root=t.locator('checker-reference')
   assert root.count()==1,err
   assert t.locator('#nav button').all_text_contents()[-2:]==['参照','カード']
   assert root.locator('footer a').first.get_attribute('href').endswith({
    'milliongod':'/252303/','otome5':'/256147/','enen2':'/247643/','mhsunbreak':'/264514/'
   }[m])
   markers={
    'milliongod':['1480G','Z-ZONE','ユニバプレート','裏ボタンLED'],
    'otome5':['650G','1/5502.7','ゴエモンボイス','周期開始時の光'],
    'enen2':['1500G','十字目変換','まもるくん','最大28G'],
    'mhsunbreak':['333G','1/976.4','エンタライオン','ガルク']
   }
   for section,label in zip(root.locator('section').all(),markers[m]):
    assert label in section.text_content(),(m,label)
   assert root.locator('section').count()==4
   assert root.locator('footer').count()==1
   assert root.locator('footer a:visible').count()>=1
   assert all(section.locator('table').count()>=1 for section in root.locator('section').all())
   for state in [None,False,True]:
    if state!=None:root.locator('details').evaluate_all('(ds,v)=>ds.forEach(d=>d.open=v)',state)
    for i in range(4):
     t.click(f'[data-ref="{i}"]')
     assert t.get_attribute('[data-ref][aria-pressed=true]','data-ref')==str(i)
    assert t.eval_on_selector('main','m=>m.scrollWidth<=m.clientWidth')
   assert root.locator('table').evaluate_all('ts=>ts.every(x=>x.scrollWidth<=x.parentElement.clientWidth+1)')
   assert root.locator('td,th').evaluate_all('xs=>xs.every(x=>getComputedStyle(x).textAlign=="center")')
   assert not any(x in root.inner_text() for x in ['undefined','NaN','[object'])
   assert root.locator('td').evaluate_all(r'''cells=>cells.filter(c=>/^(?:1\/)?[0-9.,]+%?$/.test(c.textContent)).every(c=>{
    const r=document.createRange();r.selectNodeContents(c);return r.getClientRects().length===1
   })'''),(m,w,'wrap')
   tab(n+1)
   assert t.locator('#cardCanvas').count()==1
   if m=='mhsunbreak':assert t.locator('#scenarioCanvas').count()==1
   assert before==t.evaluate('JSON.stringify(localStorage)')
   assert not err,err
   print(m,w,'pass',flush=True)
   t.close()
