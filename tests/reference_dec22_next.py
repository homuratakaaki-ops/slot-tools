from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for m in ('zegapainetr','godzieva2','seiya12','ragnador'):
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
   n=2
   for i in range(n):
    tab(i)
    boxes=t.locator('details.trio-fold')
    assert boxes.count()>0 and not t.locator('.trio-fold[open]').count(),(m,w,i,err)
    boxes.first.locator('summary').first.click()
    assert boxes.first.evaluate('e=>e.open')
    boxes.evaluate_all('xs=>xs.forEach(x=>x.open=true)')
    assert t.eval_on_selector('main','e=>e.scrollWidth<=e.clientWidth'),(m,w,i)
   t.locator('.trio-fold .crow .plus').first.click()
   assert t.locator('.trio-fold[open]').count()
   before=t.evaluate('JSON.stringify(localStorage)')
   tab(n)
   root=t.locator('checker-reference')
   assert root.count()==1,err
   assert root.locator('section').count()==4
   assert root.locator('footer').count()==1
   assert root.locator('footer a:visible').count()>=1
   assert all(section.locator('table').count()>=2 for section in root.locator('section').all())
   for state in [None,False,True]:
    if state!=None:root.locator('details').evaluate_all('(ds,v)=>ds.forEach(d=>d.open=v)',state)
    for i in range(4):
     t.click(f'[data-ref="{i}"]')
     assert t.get_attribute('[data-ref][aria-pressed=true]','data-ref')==str(i)
    assert t.eval_on_selector('main','m=>m.scrollWidth<=m.clientWidth')
   assert root.locator('table').evaluate_all('ts=>ts.every(x=>x.scrollWidth<=x.parentElement.clientWidth+1)')
   assert root.locator('td,th').evaluate_all('xs=>xs.every(x=>getComputedStyle(x).textAlign=="center")')
   assert not any(x in root.inner_text() for x in ['undefined','NaN','[object'])
   if m in ('godzieva2','seiya12'):
    rates=root.locator('table.ref-rates')
    assert rates.count()==(1 if m=='godzieva2' else 5)
    assert rates.locator('td,thead th').evaluate_all("""cells=>cells.every(c=>{
     const r=document.createRange();r.selectNodeContents(c);
     return r.getClientRects().length===1 && c.scrollWidth<=c.clientWidth+1;
    })"""),(m,w)
   tab(n+1)
   assert t.locator('#cardCanvas').count()==1
   assert before==t.evaluate('JSON.stringify(localStorage)')
   assert not err,err
   print(m,w,'pass',flush=True)
   t.close()
