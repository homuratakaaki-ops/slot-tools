import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const base='fdf942db8f4697798461fcc0785a1f3608a4c803';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const prior=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8'});
const file='checker-data/ggo.js';
const source='https://www.kyoraku.co.jp/dev-letter/articles/g3i16hujm8xynrisz6s2';
const values=['2.0','2.3','2.7','3.1','4.3','5.1'];
function load(code){
 const box={window:{},customElements:{define(){}},HTMLElement:class{}};
 vm.runInNewContext(read('checker-reference.js'),box);
 vm.runInNewContext(code,box);
 return box.window.CheckerConfigs.ggo;
}
function ref(code){return load(code).pages({})[2]();}
test('manufacturer rates per ST ending, not observed return success',()=>{
 const p=ref(read(file)).split('<summary>特殊引き戻しゾーン移行率（ST終了時）</summary>')[1]?.split('</details>')[0];
 assert.ok(p);
 const rows=[...p.matchAll(/<tr><th scope="row">(\d)<\/th><td>([\d.]+)%<\/td><\/tr>/g)].map(m=>[m[1],m[2]]);
 assert.deepEqual(rows,values.map((v,i)=>[String(i+1),v]));
 assert.ok(p.includes(source));
 assert.match(p,/CZ成功回数だけで移行率は分かりません/);
 assert.doesNotMatch(p,/data-action|<input|<button/);
});
test('59G observation wording and official guide source',()=>{
 const p=ref(read(file));assert.match(p,/50G経過時にCZに当選/);assert.match(p,/最大59G/);assert.doesNotMatch(p,/最大58G/);
 const guide=read('ggo-guide.html');
 assert.ok(guide.includes(values.map(v=>v+'%').join('、')));
 assert.ok(guide.includes(source));assert.match(guide,/50G経過時にCZに当選/);assert.match(guide,/最大59G/);assert.match(guide,/CZ成功回数だけで移行率は分かりません/);
});
test('non-reference code, storage, templates and counter schema preserved',()=>{
 const old=prior(file),now=read(file);
 const from='  function pageReference(){',to='  function tplText(ctx){';
 assert.equal(old.slice(0,old.indexOf(from)),now.slice(0,now.indexOf(from)));
 assert.equal(old.slice(old.indexOf(to)),now.slice(now.indexOf(to)));
 const a=load(old),b=load(now),s=structuredClone(a.defaults);
 s.future={keep:true};s.gameLog=[123,456];s.counts={bonus:3,sj:1};s.cardTeam.z=2;
 assert.equal(JSON.stringify(a.normalizeState(structuredClone(s))),JSON.stringify(b.normalizeState(structuredClone(s))));
 assert.equal(a.storageKey,b.storageKey);assert.equal(String(a.template),String(b.template));
 assert.equal(JSON.stringify(a.defaults),JSON.stringify(b.defaults));
 for(const path of ['checker-engine.js','checker-reference.js','checker-reference.css','checkers.html','sitemap.xml'])assert.equal(read(path),prior(path),path);
 const html=read('ggo-checker.html'),previous=prior('ggo-checker.html');
 assert.equal(html.replace('checker-data/ggo.js?v=20270102-special-return','checker-data/ggo.js?v=20261229-clues'),previous);
});
test('NEW notice visible; eight visible and folded count matches',()=>{
 const updates=read('index.html').split('<section class="updates">')[1].split('</section>')[0];
 const [vis,more]=updates.split('<details>');
 assert.equal((vis.match(/class="news"/g)||[]).length,8);
 assert.ok(more.includes('ほかの更新を見る（'+(more.match(/class="news"/g)||[]).length+'件）'));
 assert.match(vis,/<a class="news" href="ggo-checker.html"><time>\d\d\/\d\d<\/time><span>GGO｜特殊引き戻しゾーンの設定別移行率を追記/);
});
