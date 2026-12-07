import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sandbox={window:{}};
vm.runInNewContext(read('checker-data/twin2-test.js'),sandbox);
const c=sandbox.window.CheckerConfigs.twin2;
test('only BB inclusive of SBB and MB are independent counts; total derived once',()=>{
  const S={counts:{bb:3,mb:2,future:'keep'},future:true};
  assert.equal(c.normalizeState(S).counts.future,'keep');
  assert.equal(S.future,true);
  const [input,hints]=c.pages({S,crow:(id,label)=>id+':'+label});
  assert.match(input(),/counts.bb:BB（SBB込み）/);
  assert.match(input(),/counts.mb:MB/);
  assert.match(input(),/合計 5回/);
  assert.match(hints(),/ボイス別の意味は確認できていない/);
  assert.match(c.template({S}),/BB（SBB込み） 3回／MB 2回／ボーナス合計 5回/);
  assert.doesNotMatch(c.template({S}),/1\/\d/);
  assert.equal(c.normalizeState({counts:{bb:-1,mb:0.5}}).counts.mb,0);
});
test('five observed trophies use the common counter without affecting bonus totals',()=>{
  const S=c.normalizeState({counts:{bb:2,mb:1},trophies:{gold:2,future:'keep',silver:-2}});
  const [input,hints,refs]=c.pages({S,crow:(id,label,hint)=>id+':'+label+':'+hint});
  assert.equal(S.trophies.future,'keep');
  assert.equal(S.trophies.silver,0);
  const output=hints();
  for (const expected of ['trophies.bronze:銅:設定2以上濃厚','trophies.silver:銀:設定3以上濃厚','trophies.gold:金:設定4以上濃厚','trophies.kirin:キリン柄:設定5以上濃厚','trophies.rainbow:レインボー:設定6濃厚']) assert.ok(output.includes(expected),expected);
  assert.match(output,/ちょんぼりすた（本機の示唆）/);
  assert.match(input(),/合計 3回/);
  assert.match(c.template({S}),/サミートロフィー：金 2回/);
  assert.doesNotMatch(c.template({S:{counts:{bb:2,mb:1}}}),/サミートロフィー/);
  assert.match(refs(),/半完走型/);
});
test('six reference rows and 24 exact cells, ranges preserved',()=>{
  const ref=c.pages({})[2]();
  assert.deepEqual([...ref.matchAll(/<td>([^<]+)<\/td>/g)].map(m=>m[1]),[
    '1/273.1','1/448.9','1/169.8','97.9〜99.4%','1/267.5','1/436.9','1/165.9','99.0〜100.5%',
    '1/262.1','1/425.6','1/162.2','101.3〜102.8%','1/253.0','1/344.9','1/146.0','105.0〜106.6%',
    '1/248.2','1/337.8','1/143.1','107.0〜108.7%','1/243.6','1/331.0','1/140.3','109.0〜110.8%'
  ]);
});
test('test namespace, noindex, no inbound entry points',()=>{
  assert.equal(c.storageKey,'twin2-checker-v1-test');
  for (const page of ['twin2-test-checker.html','twin2-test-guide.html']) assert.match(read(page),/<meta name="robots" content="noindex,nofollow">/);
  for (const page of ['index.html','checkers.html','sitemap.xml']) assert.doesNotMatch(read(page),/twin2-test/);
});
