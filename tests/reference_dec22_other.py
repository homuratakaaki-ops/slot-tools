from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for m in sys.argv[1:] or ('toaru2','yoshimune','monkey5','karakuri2'):
  for w in [320,360,390,412,1280]:
   t=b.new_page(viewport={'width':w,'height':760});err=[]
   t.on('pageerror',lambda e:err.append(str(e)))
   folder=Path('.')
   def serve(r):
    f=folder/r.request.url.split('?')[0].split('test.local/')[-1]
    if f.suffix in ('.css','.js','.html') and 'test.local/' in r.request.url and f.is_file():r.fulfill(path=str(f))
    else:r.abort()
   t.route('**/*',serve);t.set_default_timeout(9000)
   t.goto('https://test.local/'+m+'-checker.html')
   def tab(i): t.click(f'#nav button[data-p="{i}"]')
   n=4 if m=="toaru2" else 3
   assert t.eval_on_selector("#nav","e=>e.scrollWidth<=e.clientWidth")
   for i in range(3):
    tab(i)
    boxes=t.locator('details.trio-fold')
    assert boxes.count()>0 and not t.locator('.trio-fold[open]').count(),(m,w,i,err)
    boxes.first.locator('summary').first.click()
    assert boxes.first.evaluate('e=>e.open')
    boxes.evaluate_all('xs=>xs.forEach(x=>x.open=true)')
    assert t.eval_on_selector('main','e=>e.scrollWidth<=e.clientWidth'),(m,w,i)
   t.locator('.trio-fold .crow .plus').first.click()
   assert t.locator('.trio-fold[open]').count()
   if m=="toaru2":
    tab(3)
    assert t.locator('main').inner_text().strip()
    assert not t.locator('.trio-fold').count()
   before=t.evaluate('JSON.stringify(localStorage)')
   tab(n)
   root=t.locator('checker-reference')
   assert root.count()==1,err
   assert t.locator('#nav button').all_text_contents()[-2:]==['参照','カード']
   assert root.locator('footer a').first.get_attribute('href').endswith({
    'toaru2':'/260325/','yoshimune':'/252676/','monkey5':'/198173/','karakuri2':'/256699/'
   }[m])
   markers={
    'toaru2':['1200G','1/258.5','藤丸コイン','魔道図書'],
    'yoshimune':['1500G','8.7%','コパンダ','御白洲'],
    'monkey5':['795G','EXアイテム','舟券','131G'],
    'karakuri2':['2500G','16.4%','激情ジャッジ','スポットライト']
   }
   for section,label in zip(root.locator('section').all(),markers[m]):
    assert label in section.text_content(),(m,label)
   content=root.text_content()
   assert '分母' not in content
   if m=='toaru2':
    assert all(x in content for x in ['残り500G','残り300G','残り150G','カエル顔の医者','持ち越し分','恩恵なし'])
    assert 'その他（残りG示唆等）' not in content
   if m=='yoshimune':
    headings=root.locator('summary').all_text_contents()
    assert '御白洲ビジョンのキャラ' in headings
    assert all(x+'（示唆内容は予想）' in headings for x in ['メニュー画面のキャラ','コパンダトロフィー'])
   if m=='monkey5':
    rows=root.locator('tr').all_text_contents()
    assert all(x in rows for x in ['青メダル偶数設定期待度UP','黄メダル高設定期待度UP（弱）','黒メダル高設定期待度UP（強）'])
    assert all(x in content for x in ['黒メダル出現後','今の周期の期待度は50%','継続ストックなし時','設定5・6で37.5%'])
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
   assert before==t.evaluate('JSON.stringify(localStorage)')
   assert not err,err
   print(m,w,'pass',flush=True)
   t.close()
 updates=Path('index.html').read_text().split('<section class="updates">')[1].split('</section>')[0]
 visible,more=updates.split('<details>',1)
 assert visible.count('class="news"')==7
 assert 'ほかの更新を見る（%d件）'%more.count('class="news"') in more
