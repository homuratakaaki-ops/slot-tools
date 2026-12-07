import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sandbox={window:{}};
vm.runInNewContext(read('checker-data/twin2-test.js'),sandbox);
const c=sandbox.window.CheckerConfigs.twin2;
const T=['weak','cherry','chance','kaban','solo','unknown'];
test('BB・MBは当選契機ごとに入力し、BB・MB・合計は自動（カバンはBBだけ）',()=>{
  const S=c.normalizeState({bb:{cherry:2,kaban:1,future:'keep'},mb:{weak:1,solo:1},future:true},{bb:{},mb:{}});
  assert.equal(S.bb.future,'keep');assert.equal(S.future,true);
  assert.deepEqual(Object.keys(c.defaults.bb),T);assert.deepEqual(Object.keys(c.defaults.mb),T.filter(t=>t!=='kaban'));
  const [input,hints]=c.pages({S,crow:(id,label)=>id+':'+label});
  const html=input();
  for(const t of T)assert.ok(html.includes('bb.'+t+':'),'bb.'+t);
  for(const t of T.filter(t=>t!=='kaban'))assert.ok(html.includes('mb.'+t+':'),'mb.'+t);
  assert.ok(!html.includes('mb.kaban'));
  assert.ok(html.includes('bb.weak:弱チャンス目')&&html.includes('bb.solo:単独')&&html.includes('mb.unknown:不明'));
  assert.match(html,/合計 5回/);assert.match(html,/data-twin-sum="bb">計 3回/);assert.match(html,/data-twin-sum="mb">計 2回/);
  assert.doesNotMatch(html,/counts\./);
  assert.match(hints(),/ボイス別の意味は確認できていない/);
  const tpl=c.template({S});
  assert.match(tpl,/BB（SBB込み） 3回／MB 2回／ボーナス合計 5回/);
  assert.match(tpl,/■BB（SBB込み）の当選契機\nチェリー ×2\nカバン ×1/);
  assert.match(tpl,/■MBの当選契機\n弱チャンス目 ×1\n単独 ×1/);
  assert.doesNotMatch(tpl,/1\/\d/);
  assert.equal(c.normalizeState({mb:{weak:-1,solo:0.5}},{mb:{}}).mb.solo,0);
});
test('契機を分ける前の counts.bb / counts.mb は「不明」へ1回だけ移し、旧項目は残す',()=>{
  const src={counts:{bb:3,mb:2,future:'keep'}};
  const S=c.normalizeState(structuredClone(src),src);
  assert.equal(S.bb.unknown,3);assert.equal(S.mb.unknown,2);assert.equal(S.counts.future,'keep');
  const again=c.normalizeState(structuredClone(S),S);
  assert.equal(again.bb.unknown,3);assert.equal(again.mb.unknown,2);
  const [input]=c.pages({S,crow:(id,label)=>id+':'+label});assert.match(input(),/合計 5回/);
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
