import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const base='06607d1fd6534ec8bf1c83ef2f9d22be24166d42';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const prior=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8'});
const load=source=>{const box={window:{},customElements:{define(){}},HTMLElement:class{}};vm.runInNewContext(read('checker-reference.js'),box);vm.runInNewContext(source,box);return box.window.CheckerConfigs.twin2;};
const p='checker-data/twin2.js';
test('12/28 ART stock conditions and carried games are reference-only',()=>{
 const c=load(read(p)),ref=c.pages({})[2](),panel=ref.split('<summary>チャンスとチャレンジの見分け方</summary>')[1].split('</details>')[0];
 for(const v of ['66G到達でARTストック5個以上濃厚','当選ゲームの直前までの消化G数を次回のエンジェルチャンスに引き継ぎ','10G目に当選した場合は9G','ボーナス入賞待ちのG数は除く','BB中にすべてベルが成立した場合はARTストック3個以上濃厚','設定別の出現率は未公表','12/28 ちょんぼりすた'])assert.ok(panel.includes(v),v);
 assert.doesNotMatch(panel,/複数ストック濃厚/);
 const old=prior(p),now=read(p).replace(/    const flash=panel\([\s\S]*?(?=    return css\+render)/,'').replace('stages+stock+challenge+flash]','stages+stock+challenge]'),a="    const challenge=panel(",b='      table([\'停止形\',\'移行先\']';
 for(const marker of [a,b])assert.ok(old.includes(marker)&&now.includes(marker));
 assert.equal(now.slice(0,now.indexOf(a)),old.slice(0,old.indexOf(a)));assert.equal(now.slice(now.indexOf(b)),old.slice(old.indexOf(b)));
 const before=load(old),sample={counts:{bb:2,mb:3},trophies:{gold:1},future:'keep'};
 const oldState=before.normalizeState(structuredClone(sample)),newState=c.normalizeState(structuredClone(sample));
 assert.equal(JSON.stringify(newState),JSON.stringify(oldState));assert.equal(c.template({S:newState}),before.template({S:oldState}));assert.equal(c.storageKey,before.storageKey);
});
test('guide, cache and NEW follow reference update; common files unchanged',()=>{
 const guide=read('twin2-guide.html');for(const v of ['66G到達時のARTストック5個以上濃厚','消化G数引き継ぎ（当選ゲームと入賞待ちを除く。10G目で当選なら9G）','BB中オールベル時のARTストック3個以上濃厚'])assert.ok(guide.includes(v),v);
 assert.equal(read('twin2-checker.html').replace('checker-data/twin2.js?v=20261229-clues','checker-data/twin2.js?v=20261225-audit'),prior('twin2-checker.html'));
 const news=read('index.html').split('<section class="updates">')[1].split('</section>')[0];const [visible,more]=news.split('<details>');
 assert.equal((visible.match(/class="news"/g)||[]).length,8);assert.equal((more.match(/class="news"/g)||[]).length,6);
 assert.match(visible,/href="twin2-checker.html"><time>12\/\d{2}<\/time><span>ツインエンジェル2｜ARTストック示唆・エンジェルチャンスのG数引き継ぎを追記/);
 for(const p of ['checker-engine.js','checker-reference.js','checkers.html','sitemap.xml'])assert.equal(read(p),prior(p));
});
