import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const base='e919b52df829c535baffa605dc975dc30313143c';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const prior=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8'});
const load=(id,old=false)=>{
 const box={window:{},customElements:{define(){}},HTMLElement:class{}};
 vm.runInNewContext(read('checker-reference.js'),box);
 vm.runInNewContext((old?prior:read)('checker-data/'+id+'.js'),box);
 return box.window.CheckerConfigs[id];
};
const panel=(id,label)=>{
 const r=load(id).pages({})[2]();
 const p=r.split('<summary>'+label+'</summary>')[1]?.split('</details>')[0];
 assert.ok(p,id+' '+label);return p;
};
test('GGO official Q&A 13: all four lamp patterns, not setting levels',()=>{
 const p=panel('ggo','速バレット｜報酬レベルのランプ');
 for(const s of ['左から','基本','右から','Lv3以上濃厚!?','中央から','Lv5以上濃厚!?','全点灯（2回目以降）','Lv5以上に大きく期待','最大3回','2回鳴ってもBIGへの書き換えとは限りません','設定そのものを示す演出ではありません','teb5u9eqw11vogalogyk'])assert.ok(p.includes(s),s);
});
test('Twin official correction and flash scope',()=>{
 const p=panel('twin2','チャンスとチャレンジの見分け方');
 assert.match(p,/当選ゲームの直前まで/);assert.match(p,/10G目に当選した場合は9G/);assert.doesNotMatch(p,/当選時点まで/);
 const f=panel('twin2','弱チャンス目・BB中の演出');
 for(const s of ['レッスン1から発展','左→右','右→左','期待度約50%','光らずレッスンが進む','非当選でも光る','SBB・同色BB中の中段チェリー停止は白7揃い濃厚','613.html'])assert.ok(f.includes(s),s);
});
test('Assault Lily: official #064/#065 conditional AT clues, not normal CZ',()=>{
 const p=panel('assaultlily','RUSH中の演出（設定示唆ではありません）');
 for(const s of ['3枠すべてがヒュージ探索モード','勝利が確定した報酬CZ（ボスヒュージ襲来）','ラプラスの虹色フラッシュが長い','300枚以上の上乗せ濃厚!?','通常時のCZや設定示唆とは別','11307/','11313/'])assert.ok(p.includes(s),s);
});
test('all other code outside refs is byte-identical, preserved storage and templates',()=>{
 for(const [id,start,end] of [['ggo','  function pageReference(){','  function tplText(ctx){'],['twin2','  function refs(){','  function template({S}){'],['assaultlily','  function refs(){','  function template(ctx){']]){
  const path='checker-data/'+id+'.js',a=prior(path),b=read(path);
  for(const marker of [start,end])assert.ok(a.includes(marker)&&b.includes(marker),id+marker);
  assert.equal(a.slice(0,a.indexOf(start)),b.slice(0,b.indexOf(start)));
  assert.equal(a.slice(a.indexOf(end)),b.slice(b.indexOf(end)));
  const old=load(id,true),now=load(id),sample=structuredClone(old.defaults);
  sample.future={keep:true}; for(const group of old.mergeKeys||[])if(sample[group]&&typeof sample[group]==='object'&&!Array.isArray(sample[group]))for(const key of Object.keys(sample[group]))if(typeof sample[group][key]==='number')sample[group][key]=2;
  const x=old.normalizeState(structuredClone(sample)),y=now.normalizeState(structuredClone(sample));
  assert.equal(JSON.stringify(x),JSON.stringify(y),id);
  assert.equal(String(old.template),String(now.template),id);
  assert.equal(old.storageKey,now.storageKey);
  const h=id+'-checker.html',o=prior(h),n=read(h),newVersion='checker-data/'+id+'.js?v=20261229-clues';
  assert.ok(n.includes(newVersion));assert.equal(n.replace(newVersion,o.match(new RegExp('checker-data/'+id+'[.]js[?]v=[^"]+'))[0]),o);
 }
 for(const p of ['checker-engine.js','checker-reference.js','checkers.html','sitemap.xml'])assert.equal(read(p),prior(p),p);
});
test('guide corrections and NEW remain bounded',()=>{
 const g=read('ggo-guide.html');assert.match(g,/No.13/);
 const t=read('twin2-guide.html');assert.match(t,/10G目で当選なら9G/);assert.match(t,/613.html/);
 const a=read('assaultlily-guide.html');assert.match(a,/11307\//);assert.match(a,/11313\//);
 const [vis,more]=read('index.html').split('<section class="updates">')[1].split('</section>')[0].split('<details>');
 assert.equal((vis.match(/class="news"/g)||[]).length,8);assert.equal((more.match(/class="news"/g)||[]).length,6);
 assert.match(vis,/GGO<\/a>・<a href="twin2-checker.html">ツインエンジェル2<\/a>・<a href="assaultlily-checker.html">アサルトリリィ/);
});
