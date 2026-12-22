import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sandbox={window:{},customElements:{define(){}},HTMLElement:class {}};
vm.runInNewContext(read('checker-reference.js'),sandbox);
function rows(ref,label){
  const panel=ref.split('<summary>'+label+'</summary>')[1]?.split('</details>')[0];
  assert.ok(panel,label);
  return [...panel.matchAll(/<tbody>(.*?)<\/tbody>/gs)].map(t=>
    [...t[1].matchAll(/<tr><th scope="row">(.*?)<\/th>(.*?)<\/tr>/gs)].map(r=>
      [r[1],...[...r[2].matchAll(/<td>(.*?)<\/td>/gs)].map(x=>x[1])]));
}
vm.runInNewContext(read('checker-data/twin2.js'),sandbox);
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
  const [rates,payout]=rows(ref,'ボーナス確率・出玉率');
  for(const table of [rates,payout])assert.deepEqual(table.map(r=>r[0]),['1','2','3','4','5','6']);
  assert.deepEqual(rates.flatMap((r,i)=>[...r.slice(1),...payout[i].slice(1)]),[
    '1/273.1','1/448.9','1/169.8','97.9〜99.4%','1/267.5','1/436.9','1/165.9','99.0〜100.5%',
    '1/262.1','1/425.6','1/162.2','101.3〜102.8%','1/253.0','1/344.9','1/146.0','105.0〜106.6%',
    '1/248.2','1/337.8','1/143.1','107.0〜108.7%','1/243.6','1/331.0','1/140.3','109.0〜110.8%'
  ]);
});
test('production storage key',()=>{
  assert.equal(c.storageKey,'twin2-checker-v1');
});
test('表示器上の合算は既存の合算と別の参考表・ガイドのタッチボイスはセリフで判別（12/10）',()=>{
  const ref=c.pages({})[2]();
  const disp=rows(ref,'データカウンタ・マイスロの合算')[0].map(r=>r[1]);
  assert.deepEqual(disp,['1/178.1','1/174.4','1/170.9','1/155.2','1/152.7','1/150.1']);
  assert.ok(ref.indexOf('データカウンタ・マイスロの合算')>ref.indexOf('1/140.3'),'既存表の後ろに別枠');
  const g=read('twin2-guide.html');
  for(const t of ['キャラを選んでいないとき（デフォルト）：ツイン2モード','キャラを選んでいないとき（デフォルト）：BREAKモード','キャラを選んだとき：ツイン2・BREAK共通のキャラ','キャラを選んだとき：BREAKモードのキャラ','「こっちおいでよ!」</td><td>偶数設定期待度UP','「ミスティック!」</td><td>ARTストック2個以上示唆','1/150.1'])assert.ok(g.includes(t),t);
  assert.match(g,/ボイス別の意味は確認できていない/,'MB中の目押しボイスは未確認のまま');
  assert.equal((g.match(/<tr><td>[^<]+<\/td><td>「/g)||[]).length,8+20+24);
});

test('MB楽曲のモード差とユーロビート版・8BIT版の区別',()=>{
  const [,modes,both]=rows(c.pages({})[2](),'ARTストック｜ボイス・MB中の楽曲');
  assert.deepEqual(modes[0].slice(1),['1個以上濃厚','基本']);
  assert.deepEqual(both.map(r=>r[1]),['ストック3個以上濃厚','ストック7個以上濃厚','ストック10個以上濃厚','超MB濃厚']);
  assert.match(both[1][0],/ユーロビート/);
  assert.match(both[3][0],/8BIT/);
});
