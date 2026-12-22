from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for m in sys.argv[1:] or ('godeater', 'takoslot', 'aobuta', 'garei-zero-re'):
  for w in [320,360,390,412,1280]:
   t=b.new_page(viewport={'width':w,'height':760});err=[]
   t.on('pageerror',lambda e:err.append(str(e)))
   folder=Path('.')
   def serve(r):
    f=folder/r.request.url.split('?')[0].split('test.local/')[-1]
    if f.suffix in ('.css','.js','.html') and 'test.local/' in r.request.url and f.is_file():r.fulfill(path=str(f))
    else:r.abort()
   t.route('**/*',serve);t.set_default_timeout(9000)
   n=dict(godeater=3,takoslot=2,aobuta=4).get(m,3)
   folds=2 if m=='garei-zero-re' else n
   t.goto('https://test.local/'+m+'-checker.html')
   def tab(i): t.click(f'#nav button[data-p="{i}"]')

   assert t.eval_on_selector("#nav","e=>e.scrollWidth<=e.clientWidth")
   for i in range(folds):
    tab(i)
    boxes=t.locator('details.trio-fold')
    assert boxes.count()>0 and not t.locator('.trio-fold[open]').count(),(m,w,i,err)
    boxes.first.locator('summary').first.click()
    assert boxes.first.evaluate('e=>e.open')
    boxes.evaluate_all('xs=>xs.forEach(x=>x.open=true)')
    assert t.eval_on_selector('main','e=>e.scrollWidth<=e.clientWidth'),(m,w,i)
   t.locator('.trio-fold .crow .plus').first.click()
   assert t.locator('.trio-fold[open]').count()
   if m=="garei-zero-re":
    tab(2)
    assert t.locator('main').inner_text().strip()
    assert not t.locator('.trio-fold').count()
   before=t.evaluate('JSON.stringify(localStorage)')
   tab(n)
   root=t.locator('checker-reference')
   assert root.count()==1,err
   assert t.locator('#nav button').all_text_contents()[-2:]==['参照','カード']
   assert root.locator('footer a').first.get_attribute('href').endswith({
    'godeater':'/211285/','takoslot':'/262349/','aobuta':'/261018/','garei-zero-re':'/259743/'
   }[m])
   markers={
    'godeater':['逆鱗ハンニバル','5.9%','ユウタイマー','32G以内'],
    'takoslot':['1/324.4','1/504.1','夜画面','JACボーナス'],
    'aobuta':['699G','400pt','全員集合','クリスタル'],
    'garei-zero-re':['999G','1/81.9','殺生石ランプ','RT状態']
   }
   for section,label in zip(root.locator('section').all(),markers[m]):
    assert label in section.text_content(),(m,label)
   if m=='aobuta':
    assert '400ptのみ前兆ステージへの移行率' in root.text_content()
    assert root.get_by_text('CZ最終G').count()==4
   if m=='garei-zero-re':
    assert all(x in root.text_content() for x in ['通常時の高確移行率','フリーズ・特化ゾーン','ボーナス当選契機'])
    rows=root.locator('tr').all_text_contents()
    assert 'ART終了時 設定2高確 13.2% ／ 超高確 25.3%' in rows
    assert 'ART準備中(ベルナビなし)RT0〜2' in rows
    assert not any(x.startswith('補足') or 'ベルナビあり' in x for x in rows)
    assert '強チェリー＋赤REG設定5以上濃厚' in rows and '強チェリー＋青REG設定4・6濃厚' in rows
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
   if m=='aobuta':
    cz=root.locator('details').filter(has_text='CZ最終G')
    assert cz.locator('td,thead th').evaluate_all('''xs=>xs.length>0 && xs.every(x=>{
     const r=document.createRange();r.selectNodeContents(x);return r.getClientRects().length===1
    })'''),(m,w,'CZ wrap')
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
