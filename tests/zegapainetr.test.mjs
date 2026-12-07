import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const warning={textContent:''},input={value:'',setAttribute(){}};
const env={window:{},document:{getElementById:id=>id==='gameLogWarning'?warning:input}};
vm.runInNewContext(read('checker-data/zegapainetr-test.js'),env);
const c=env.window.CheckerConfigs.zegapainetr;
const ctx=()=>({S:structuredClone(c.defaults),crow:(...r)=>r.join('|')});
test('ゼーガETR：CZ３種・初当り・通常時エピソードが独立の入力',()=>{
 const x=ctx();
 Object.assign(x.S.counts,{cz:4,czEx:1,czRinne:2,bonus:3,episode:1});
 const out=c.template(x);
 assert.match(out,/シズノ覚醒ゾーン 4回／シズノ覚醒ゾーンEX 1回／輪廻の絆 2回／ボーナス初当り 3回／通常時エピソード 1回/);
 assert.doesNotMatch(out,/1\/\d/);
 assert.equal(c.card.blocks(x).length,4);
});
test('ゼーガETR：トロフィーは専用欄、通常終了画面や右メダルと分離',()=>{
 const x=ctx(); Object.assign(x.S.trophy,{copper:2,silver:1,kerot:2});
 const hint=c.pages(x,()=>{})[1]();
 assert.match(hint,/ケロット柄\|設定5または6濃厚/);
 assert.match(hint,/レインボー\|設定6濃厚/);
 assert.match(hint,/リール右横のメダルとは別/);
 assert.match(c.template(x),/確定演出 5回/);
 assert.match(c.card.bottom(x).columns[0].items[0].text,/濃厚：設定5以上 ×2/);
});
test('ゼーガETR：24参照値、設定2・3の通常時エピソード同値',()=>{
 const refs=c.pages(ctx(),()=>{})[2]();
 const values=Array.from(refs.split('id="episode-hints"')[0].matchAll(/<td>([^<]+)<\/td>/g),m=>m[1]);
 assert.deepEqual(values,[
  '1/159.4','1/323.9','97.5%','1/28,150','1/156.8','1/313.6','98.8%','1/18,766',
  '1/150.1','1/296.0','100.7%','1/18,766','1/144.9','1/276.8','104.5%','1/9,025',
  '1/138.9','1/256.9','109.4%','1/7,778','1/136.0','1/248.8','112.5%','1/6,834'
 ]);
});
test('ゼーガETR：通常Gの不正値は保存せず注意、旧項目保持、別キー',()=>{
 const x=ctx();
 for(const v of ['0','-1','1.5']){input.value=v;assert.equal(c.actions.addGameLog(x),false);assert.match(warning.textContent,/1以上の整数/);}
 assert.equal(x.S.gameLog.length,0);
 input.value='200';assert.equal(c.actions.addGameLog(x),'通常G 200G を追加');
 assert.deepEqual(Array.from(x.S.gameLog),[200]);
 c.actions.popGameLog(x);assert.equal(x.S.gameLog.length,0);
 x.S.counts.future={raw:42};c.normalizeState(x.S);assert.equal(x.S.counts.future.raw,42);
 assert.equal(c.storageKey,'zegapainetr-checker-v1-test');
});
test('ゼーガETR：noindex、既存一覧に導線なし',()=>{
 for(const p of ['zegapainetr-test-checker.html','zegapainetr-test-guide.html'])assert.match(read(p),/noindex,nofollow/);
 for(const p of ['index.html','checkers.html','sitemap.xml'])assert.doesNotMatch(read(p),/zegapainetr/);
});

test('ゼーガETR：公式エピソード6番号と第三者の示唆は参照だけ',()=>{
 const x=ctx(), refs=c.pages(x,()=>{})[2]().split('id="episode-hints"')[1];
 const rows=Array.from(refs.matchAll(/<tr><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g),m=>m.slice(1));
 assert.deepEqual(rows,[
  ['01','エンタングル','基本'],['06','幻体','偶数期待度アップ'],
  ['09','ウェットダメージ','設定3・5期待度アップ'],['11','残るまぼろし','設定4・6期待度アップ'],
  ['20','イェル、シズノ','設定5期待度アップ'],['26','森羅万象 前編','設定6期待度アップ'],
 ]);
 assert.match(refs,/番号だけで設定や成立契機は確定しません/);
 assert.match(refs,/スロプラNEXTの番号別回数を通常時エピソードへ足さない/);
 for(const tab of [0,1])assert.doesNotMatch(c.pages(x,()=>{})[tab](),/ウェットダメージ/);
 assert.doesNotMatch(c.template(x),/ウェットダメージ/);
});
