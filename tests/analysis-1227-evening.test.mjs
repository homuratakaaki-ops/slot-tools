import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const base='14251a10615be97af3dd912304e53dd3f3894fb1';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const prior=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8'});
function load(id){
 const box={window:{},customElements:{define(){}},HTMLElement:class{}};
 vm.runInNewContext(read('checker-reference.js'),box);
 vm.runInNewContext(read('checker-data/'+id+'.js'),box);
 return Object.values(box.window.CheckerConfigs)[0];
}
const ref=(id,i)=>{const c=load(id);return c.pages({S:c.normalizeState(JSON.parse(JSON.stringify(c.defaults)))},()=>null)[i]();};
const panel=(s,t)=>s.split('<summary>'+t+'</summary>')[1]?.split('</details>')[0];
const section=(s,t)=>s.split('<div class="sec-h">'+t+'</div>')[1]?.split('</section>')[0];
test('百合メーターMAX：メーカーNo.038の全36値とAT中3値、優遇条件を分離',()=>{
 const s=ref('mahoako',3);
 const a=section(s,'百合メーターMAX時｜通常時');
 const b=section(s,'百合メーターMAX時｜AT中に一度もMAXなし・AT終了後初回');
 const c=section(s,'百合メーターMAX時｜AT中（全設定共通）');
 const rows=(x)=>[...x.matchAll(/<tr><td>設定(\d)<\/td><td>非当選 ([\d.]+)% ／ CZ ([\d.]+)% ／ AT ([\d.]+)%<\/td><\/tr>/g)].map(m=>m.slice(1));
 assert.deepEqual(rows(a),[
 ['1','80.86','18.75','0.39'],['2','79.30','20.31','0.39'],['3','76.95','22.27','0.78'],['4','71.09','26.56','2.34'],['5','66.02','30.86','3.13'],['6','64.06','32.03','3.91']]);
 assert.deepEqual(rows(b),[
 ['1','65.63','33.98','0.39'],['2','62.11','37.50','0.39'],['3','57.81','40.63','1.56'],['4','48.05','44.92','7.03'],['5','40.63','50.39','8.98'],['6','38.28','51.95','9.77']]);
 for(const t of ['非当選</td><td>38.67%','BAR揃い高確</td><td>50.00%','あこがれATTACK</td><td>11.33%','No.038','数値は概算','参照のみ'])assert.ok(c.includes(t),t);
 assert.match(a,/AT当選時にはAT中の恩恵へ、AT終了時には通常時の恩恵へ再抽選/);
 assert.match(b,/AT中に一度もMAXにならなかった場合のみ、終了後の通常時の恩恵が1回だけ優遇。前の当選権利の持ち越しではありません/);
 assert.match(s,/「次回MAXでCZ以上」の権利はAT突入でリセット/);
});
test('BT開始画面：ストック率と設定示唆を混同しない',()=>{
 const b=panel(ref('basilisk4',2),'BT開始画面｜ループストック率');
 for(const t of ['弦之介</td><td>25・50・66・80%のいずれも可能','朧</td><td>50%以上濃厚','天膳</td><td>80%濃厚','BT全体の継続率とは別','奇数設定ほど上位が選ばれやすい可能性','設定別の振り分けは未公表','この画面だけでは設定を絞れません'])assert.ok(b.includes(t),t);
});
test('上位AT終了時のリフレイン三条件と白7確率・ソメイヨシノ既存行',()=>{
 const r=ref('assaultlily',2),b=panel(r,'白7揃い時｜リフレインモード当選率');
 for(const t of ['エピソードボーナス当選時37.5%は全設定共通','非滞在なら50%で当選','滞在中かつ有利区間リセットなしなら維持','滞在中かつリセットありなら50%で当選（全設定共通）','白7揃い時の抽選とは別'])assert.ok(b.includes(t),t);
 assert.deepEqual([...b.matchAll(/<tr><th scope="row">(\d)<\/th><td>([\d.]+)%<\/td><\/tr>/g)].map(m=>m.slice(1)),['1.6','2.0','2.7','3.9','5.1','6.3'].map((x,i)=>[String(i+1),x]));
 assert.match(r,/ソメイヨシノ滞在中.*引き戻し/);
});
test('3機種の参照範囲外はbyte一致、保存・入力・集計・テンプレ・カード・共通JS不変',()=>{
 for(const [id,start,end] of [
 ['mahoako','  const REF_SECTIONS=','  function pageReference(){'],
 ['basilisk4','  function refs(){','  function template(ctx){'],
 ['assaultlily','  function refs(){','  function template(ctx){']]){
  const p='checker-data/'+id+'.js',a=prior(p),b=read(p);
  for(const m of [start,end])assert.ok(a.includes(m)&&b.includes(m));
  assert.equal(b.slice(0,b.indexOf(start)),a.slice(0,a.indexOf(start)));
  assert.equal(b.slice(b.indexOf(end)),a.slice(a.indexOf(end)));
  const h=id+'-checker.html',old=prior(h),now=read(h);
  const cache='checker-data/'+id+'.js?v='+(id==='assaultlily'?'20261229-clues':'20261227-analysis-evening');
  assert.ok(now.includes(cache));
  assert.equal(now.replace(cache,old.match(new RegExp('checker-data/'+id+'[.]js[?]v=[^"]+'))[0]),old);
 }
 for(const p of ['checker-engine.js','checker-reference.js','checker-bayes.js','checker-reference.css','basilisk4-quick.css','checkers.html','sitemap.xml'])assert.equal(read(p),prior(p),p);
});
test('ガイドに追随、12/27の同日NEW統合と表示8行維持',()=>{
 assert.match(read('mahoako-guide.html'),/AT中に一度もMAXにならなかった場合のAT後初回/);
 assert.match(read('basilisk4-guide.html'),/BT開始画面のループストック率/);
 assert.match(read('assaultlily-guide.html'),/有利区間リセットなしなら維持/);
 const s=read('index.html').split('<section class="updates">')[1].split('</section>')[0];
 const [vis,more]=s.split('<details>');
 assert.equal((vis.match(/class="news"/g)||[]).length,8);
 assert.equal((more.match(/class="news"/g)||[]).length,6);
 const day=vis.split('class="news"').filter(x=>x.includes('<time>12/27</time>'));
 assert.equal(day.length,1);
 for(const t of ['mahoako-checker.html','basilisk4-checker.html','assaultlily-checker.html','ソメイヨシノステージ移行の設定差'])assert.ok(day[0].includes(t),t);
});
