import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const warning={textContent:''},input={value:'',setAttribute(){}};
const env={window:{},customElements:{define(){}},HTMLElement:class {},document:{getElementById:id=>id==='gameLogWarning'?warning:input}};
for(const file of ['checker-reference.js','checker-fold-reference.js'])vm.runInNewContext(read(file),env);
vm.runInNewContext(read('checker-data/zegapainetr.js'),env);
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
 assert.match(hint,/リール右横のコイン（AT終了時）とは別/);
 assert.match(c.template(x),/確定演出 5回/);
 assert.match(c.card.bottom(x).columns[0].items[0].text,/濃厚：設定5以上 ×2/);
});
test('ゼーガETR：24参照値、設定2・3の通常時エピソード同値',()=>{
 const refs=c.pages(ctx(),()=>{})[2]();
 const cells=title=>Array.from(refs.split('<summary>'+title+'</summary>')[1].split('</table>')[0].matchAll(/<td>([^<]+)<\/td>/g),m=>m[1]);
 const odds=cells('初当り確率・出玉率'),episodes=cells('通常時エピソード当選率');
 assert.equal(odds.length,18);assert.equal(episodes.length,6);
 const values=episodes.flatMap((e,i)=>[...odds.slice(i*3,i*3+3),e]);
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
 assert.equal(c.storageKey,'zegapainetr-checker-v1');
});

test('ゼーガETR：公式エピソード6番号と第三者の示唆は参照だけ',()=>{
 const x=ctx(), refs=c.pages(x,()=>{})[2]().split('<summary>エピソード番号と示唆</summary>')[1];
 const rows=Array.from(refs.split('</details>')[0].matchAll(/<tr><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g),m=>m.slice(1));
 assert.deepEqual(rows,[
  ['01','エンタングル','基本'],['06','幻体','偶数期待度アップ'],
  ['09','ウェットダメージ','設定3・5期待度アップ'],['11','残るまぼろし','設定4・6期待度アップ'],
  ['20','イェル、シズノ','設定5期待度アップ'],['26','森羅万象 前編','設定6期待度アップ'],
 ]);
 assert.match(refs,/番号だけで設定や成立契機は確定しません/);
 assert.match(refs,/スロプラNEXTの番号別回数を通常時エピソードへ足さない/);
 assert.doesNotMatch(c.pages(x,()=>{})[0](),/ウェットダメージ/);
 assert.doesNotMatch(c.template(x),/ウェットダメージ/);
});
test('ゼーガETR：終了画面10種とエピソード6種は示唆タブの記録だけ（濃厚・通常時エピソードに足さない）',()=>{
 const x=ctx(), hint=c.pages(x,()=>{})[1]();
 for(const s of ['キョウ|背景が水色','シズノ①|背景が緑（1人）','シン＆アビス|背景が緑（2人）','カミナギ|背景がピンク','シズノ②|背景が紫','キョウ＆ハル＆シズノ|次回ハル決戦濃厚'])assert.ok(hint.includes(s),s);
 for(const s of ['episodeKind.ep09|09 ウェットダメージ|設定3・5期待度アップ','episodeKind.ep26|26 森羅万象 前編|設定6期待度アップ'])assert.ok(hint.includes(s),s);
 assert.equal((hint.match(/endScreen\./g)||[]).length,10);assert.equal((hint.match(/episodeKind\./g)||[]).length,6);
 Object.assign(x.S.endScreen,{kyo:2,all:1});Object.assign(x.S.episodeKind,{ep09:1,ep26:1});
 assert.equal(c.card.bottom(x).columns[0].items[0].text,'設定濃厚 なし');
 assert.match(c.template(x),/確定演出 0回/);assert.match(c.template(x),/通常時エピソード 0回/);
 assert.match(c.template(x),/■ボーナス終了画面\nキョウ ×2\n全員集合 ×1/);
 assert.match(c.template(x),/■エピソードボーナスの種類\n09 ウェットダメージ ×1\n26 森羅万象 前編 ×1/);
 const d=c.card.detail(x).map(g=>g.title);assert.ok(d.includes('ボーナス終了画面')&&d.includes('エピソードボーナスの種類'));
 const old=c.normalizeState({counts:{cz:3},trophy:{gold:1}});assert.equal(old.endScreen.kyo,0);assert.equal(old.episodeKind.ep01,0);assert.equal(old.counts.cz,3);
});
