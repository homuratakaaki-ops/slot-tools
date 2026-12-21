import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
const ids=['bluereflection','majotoyaju'];
const config=id=>{const c={window:{}};vm.runInNewContext(read('checker-data/'+id+'.js'),c);return c.window.CheckerConfigs[id];};
for(const id of ids)test(id+' 正式URL・本番保存キー・広告タグと導線',()=>{
 const c=config(id);
 assert.equal(c.storageKey,id+'-checker-v1');
 for(const kind of ['checker','guide']){
  const f=id+'-'+kind+'.html', s=read(f);
  assert.ok(!s.includes('noindex')&&!s.includes('検収用'));
  assert.ok(s.includes('rel="canonical" href="https://slot-tools.jp/'+f+'"'));
  assert.equal((s.match(/G-QCKV9H0DT1/g)||[]).length,2);
  assert.equal((s.match(/adsbygoogle\.js\?client=ca-pub-6389066329814944/g)||[]).length,1);
  assert.ok(read('sitemap.xml').includes('https://slot-tools.jp/'+f+'</loc>'));assert.ok(read('checkers.html').includes('href="'+f+'"'));
 }
 const home=read('index.html').split('<section class="updates">')[1].split('</section>')[0];
 assert.equal((home.match(/class="news"/g)||[]).length,8);
 assert.match(home,new RegExp('href="'+id+'-checker.html"><time>12/21</time>'));
});
test('ブルリフ：天井CZの二重加算なし、チャレンジとロックは別集計',()=>{
 const c=config('bluereflection');
 const S=c.normalizeState({cz:{crack:1},at:{ceiling:1,rare:1,replay:1,transform:1},transformEntry:{entry:5},lock:{chance3:1}});
 const t=c.template({S});assert.match(t,/初当り合算（確認分） 4回／新規AT 4回/);assert.match(t,/■変身チャレンジ\n当選 ×5/);assert.match(t,/チャンス目：3段階 ×1/);
});
test('魔女と野獣：枠色は二重入力せず、新規STと復帰を分離',()=>{
 const c=config('majotoyaju');
 const S=c.normalizeState({st:{normal:1,upper:2,unknown:3},other:{return:4},stFrame:{blue:1},bonusFrame:{green:2}});
 const pages=c.pages({S,crow:(p,note,desc)=>p+note+desc},()=>{});
 assert.match(pages[0](),/新規ST 6回/);assert.doesNotMatch(pages[0](),/st\.unknown|other\.unclear/);
 assert.doesNotMatch(pages[1](),/data-witch-fold="(?:stFrame|bonusFrame)"/);
 assert.equal(S.stFrame.blue,1);assert.equal(S.bonusFrame.green,2);
});
