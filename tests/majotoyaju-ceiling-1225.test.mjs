import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const base='bfdbac63acaf63aefc7dd40585e090651e353d84';
function load(old=false){
 const box={window:{},customElements:{define(){}},HTMLElement:class{}};
 vm.createContext(box);
 vm.runInContext(read('checker-reference.js'),box);
 vm.runInContext(old?execFileSync('git',['show',base+':checker-data/majotoyaju.js'],{encoding:'utf8'}):read('checker-data/majotoyaju.js'),box);
 return box.window.CheckerConfigs.majotoyaju;
}
const json=x=>JSON.stringify(x);
const ref=c=>c.pages({S:c.normalizeState({})},()=>{})[2]();
const rows=(s,title)=>s.split('<summary>'+title+'</summary>')[1].split('</details>')[0];
test('three ceiling conditions and letter exception match 12/24 correction',()=>{
 const c=load(),r=ref(c),p=rows(r,'CZ間・ST間の天井');
 assert.match(p,/<tr><th scope="row">通常<\/th><td>600G＋α<\/td><td>999G<\/td><\/tr>/);
 assert.match(p,/<tr><th scope="row">設定変更後<\/th><td>400G＋α<\/td><td>666G<\/td><\/tr>/);
 assert.match(p,/<tr><th scope="row">ST駆け抜け後<\/th><td>600G＋α<\/td><td>666G<\/td><\/tr>/);
 assert.match(p,/ちょんぼりすた12\/24訂正、12\/25確認/);
 const l=rows(r,'50G目の手紙｜モード・CZ天井・前兆');
 assert.match(l,/設定変更後は最大400G＋α。ST駆け抜け後はCZ間天井の短縮なし（最大600G＋α）。/);
 assert.doesNotMatch(r,/設定変更後・ST駆け抜け後/);
 const old=ref(load(true));
 assert.equal(rows(r,'モード別CZ天井・前兆'),rows(old,'モード別CZ天井・前兆'));
 assert.equal(l.replace('設定変更後は最大400G＋α。ST駆け抜け後はCZ間天井の短縮なし（最大600G＋α）。','設定変更後・ST駆け抜け後は最大400G＋α。'),rows(old,'50G目の手紙｜モード・CZ天井・前兆'));
});
test('settings, saved state, inputs and output are unchanged',()=>{
 const old=load(true),c=load(),patch={gameLog:[123,456],cz:{resonance:3},st:{normal:2},stEnd:{weak:1},future:{keep:3}};
 assert.equal(c.storageKey,old.storageKey);
 for(const k of ['defaults','mergeKeys','share'])assert.equal(json(c[k]),json(old[k]));
 for(const k of ['normalizeState','template','compactTemplate','pages'])assert.equal(String(c[k]),String(old[k]));
 for(const k of Object.keys(c.actions))assert.equal(String(c.actions[k]),String(old.actions[k]));
 for(const k of Object.keys(c.card))assert.equal(String(c.card[k]),String(old.card[k]));
 const a=old.normalizeState(patch),b=c.normalizeState(patch);
 assert.equal(json(a),json(b));assert.equal(c.template({S:b}),old.template({S:a}));
});
test('guide, cache and NEW match corrected ceiling; no other routes',()=>{
 const guide=read('majotoyaju-guide.html'),checker=read('majotoyaju-checker.html');
 assert.match(guide,/ST駆け抜け後のCZ間天井は600G＋α（短縮なし）、ST間は666G。設定変更後はCZ間400G＋α・ST間666G/);
 assert.match(checker,/checker-data\/majotoyaju[.]js[?]v=20261225-ceiling/);
 const news=read('index.html').split('<section class="updates">')[1].split('</section>')[0],[visible,more]=news.split('<details>');
 assert.equal((visible.match(/class="news"/g)||[]).length,8);
 assert.equal((more.match(/class="news"/g)||[]).length,6);
 assert.match(visible,/href="majotoyaju-checker.html"><time>12\/25<\/time><span>魔女と野獣｜ST駆け抜け後のCZ間天井を訂正（600G＋α）/);
 assert.match(more,/ほかの更新を見る（6件）/);
});
