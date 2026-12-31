import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const base='6b421cec694d1a71accd9d5b24eb06cf701c4bde';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const prior=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8'});
function load(id,old=false){
 const box={window:{},customElements:{define(){}},HTMLElement:class{}};
 vm.runInNewContext(read('checker-reference.js'),box);
 const p='checker-data/'+id+'.js';
 vm.runInNewContext(old?prior(p):read(p),box);
 return Object.values(box.window.CheckerConfigs)[0];
}
const ctx=c=>({S:c.normalizeState(JSON.parse(JSON.stringify(c.defaults))),crow:(...x)=>'<i>'+x.join('|')+'</i>'});
const ref=(c,i)=>c.pages(ctx(c),()=>null)[i]();
const block=(r,t)=>r.split('<summary>'+t+'</summary>')[1]?.split('</details>')[0];
const matrix=(s)=>[...s.matchAll(/<tr><th scope="row">(\d+)<\/th>(.*?)<\/tr>/gs)].map(m=>[m[1],...[...m[2].matchAll(/<td>(.*?)<\/td>/gs)].map(x=>x[1])]);
test('Assault Lily 500pt and White 7: all 24 values and qualified conditions',()=>{
 const r=ref(load('assaultlily'),2);
 assert.deepEqual(matrix(block(r,'通常時の500pt｜ランプ・ミニキャラ')),[
 ['1','32.6%','42.7%','65.7%'],['2','33.5%','43.5%','66.5%'],['3','35.0%','45.1%','68.1%'],
 ['4','36.6%','46.6%','69.8%'],['5','38.2%','49.0%','71.8%'],['6','40.5%','50.7%','73.7%']]);
 const b=block(r,'白7揃い時｜リフレインモード当選率');
 assert.deepEqual(matrix(b),['1.6','2.0','2.7','3.9','5.1','6.3'].map((n,i)=>[String(i+1),n+'%']));
 assert.match(b,/上位AT中のエピソードボーナス当選時37.5%は全設定共通/);
 assert.match(b,/美鈴ボイスが出なくても非滞在とは限りません/);
 assert.match(r,/天上ノ庭チャレンジ中の追加到達とは別/);
 assert.doesNotMatch(r,/設定別の具体的な割合は未公表/);
});
test('Mahoako: only stock lottery; unknown rate remains unknown',()=>{
 const s=ref(load('mahoako'),3);
 assert.match(s,/CZのストック抽選を行います.*上位CZへの昇格抽選は行いません.*ストック当選率は未公表/);
 assert.match(s,/実際に突入したCZをそれぞれ1回数えます/);
});
test('Bancho: six screen rates, no guarantee and separate replay information',()=>{
 const text=read('js/banchobd-v05-ui.js');
 // reference function can be verified without mounting or writing the game state
 const body=text.slice(text.indexOf('function renderReference()'),text.indexOf('const M=CounterModel'));
 assert.match(body,/\[\[1,'1%'\],\[2,'1%'\],\[3,'1%'\],\[4,'1%'\],\[5,'10%'\],\[6,'1%'\]\]/);
 assert.match(body,/設定5確定ではありません/);
 assert.match(body,/リプレイ成立時の番番ゾーン当選は高設定ほど優遇/);
 assert.match(body,/設定別の具体的な当選率は未公表/);
 // all mutable paths outside renderReference byte-identical
 const old=prior('js/banchobd-v05-ui.js');
 assert.equal(text.slice(text.indexOf('const M=CounterModel')),old.slice(old.indexOf('const M=CounterModel')));
 const simple=ref(load('banchobd-simple'),2);
 assert.match(simple,/舞衣と牡丹のAT終了画面は設定5で10%、設定1〜4・6で各1%/);
 assert.match(simple,/設定5確定ではありません/);
 assert.match(simple,/謎番番ゾーン｜リプレイ契機/);
});
test('unchanged configs, storage, actions, normalizers, template, card and non-reference input pages',()=>{
 for(const [id,ix] of [['assaultlily',2],['mahoako',3],['banchobd-simple',2]]){
  const old=load(id,true),now=load(id);
  assert.equal(now.storageKey,old.storageKey,id);
  assert.deepEqual(JSON.stringify(now.defaults),JSON.stringify(old.defaults));
  assert.deepEqual(JSON.stringify(now.mergeKeys),JSON.stringify(old.mergeKeys));
  for(const k of ['normalizeState','template','compactTemplate','pages']) assert.equal(String(now[k]),String(old[k]),id+':'+k);
  for(const k of Object.keys(old.actions||{}))assert.equal(String(now.actions[k]),String(old.actions[k]),id+':action:'+k);
  for(const k of Object.keys(old.card))assert.equal(String(now.card[k]),String(old.card[k]),id+':card:'+k);
  const a=ctx(old),b=ctx(now);
  assert.equal(now.template(b),old.template(a),id);
  for(let i=0;i<(id==='assaultlily'?3:4);i++)if(i!==ix){
   // mahoako pageBayes calls ctx helpers; source immutability is additionally checked below
   if(id==='mahoako'&&i===2)continue;
   assert.equal(ref(now,i),ref(old,i),id+':'+i);
  }
 }
 for(const file of ['checker-data/assaultlily.js','checker-data/mahoako.js','checker-data/banchobd-simple.js']){
  const markers={'checker-data/assaultlily.js':['  function refs(){','  function template(ctx){'],'checker-data/mahoako.js':['  const REF_SECTIONS=','  function pageReference(){'],'checker-data/banchobd-simple.js':['  function hints(ctx){','  function during(ctx){']}[file];
  const a=prior(file),b=read(file);let i=a.indexOf(markers[0]),j=b.indexOf(markers[0]);assert.ok(i>=0&&j>=0,file);
  assert.equal(a.slice(0,i),b.slice(0,j),file);
  i=a.indexOf(markers[1]);j=b.indexOf(markers[1]);assert.ok(i>=0&&j>=0,file);
  assert.equal(a.slice(i),b.slice(j),file);
 }
});
test('only updated JS references, source guides and NEW limits',()=>{
 for(const [p,j] of [['banchobd','js/banchobd-v05-ui.js'],['banchobd-simple','checker-data/banchobd-simple.js'],['assaultlily','checker-data/assaultlily.js'],['mahoako','checker-data/mahoako.js']]){
  const name=p+'-checker.html',a=prior(name),b=read(name).replace('</style><script defer src="js/numeric-select.js?v=20261231"></script>\n</head>','</style></head>');
  const cache=p==='assaultlily'?'20261229-clues':p==='mahoako'?'20261227-analysis-evening':'20261225-analysis-evening';
  assert.ok(b.includes(j+'?v='+cache));
  assert.equal(b.replace(j+'?v='+cache,a.match(new RegExp(j+'\\?v=[^"]+'))[0]),a);
 }
 assert.match(read('banchobd-guide.html'),/設定5で10%、設定1〜4・6で各1%/);
 assert.match(read('assaultlily-guide.html'),/白7揃い時のリフレインモード当選率/);
 assert.match(read('mahoako-guide.html'),/上位CZへの昇格抽選はありません/);
 const newRows=read('index.html').split('<section class="updates">')[1].split('</section>')[0];
 const [vis,more]=newRows.split('<details>');
 assert.equal((vis.match(/class="news"/g)||[]).length,8);
 assert.equal((more.match(/class="news"/g)||[]).length,6);
 assert.match(vis,/banchobd-checker.html/);
 assert.match(vis,/アサルトリリィ500pt・リフレイン／まほあこCZ前兆/);
});

test('Assault Lily: stage entry is added as a setting clue, separate from the return',()=>{
 const s=ref(load('assaultlily'),2);
 const a=block(s,'高設定ほど優遇されるとされる抽選');
 const b=block(s,'終了後｜スルー救済・引き戻し');
 assert.match(a,/ボーナス・AT終了後.*ソメイヨシノステージへの移行（高設定ほど優遇・設定別移行率は未公表）/);
 assert.match(a,/ソメイヨシノ滞在中.*引き戻し/);
 assert.match(b,/ボーナス・AT終了後（上位ATも含む）/);
 assert.match(b,/l-assaultlily\/11287\//);
 assert.match(b,/20G継続。移行した場合の引き戻し期待度は約70%/);
 assert.match(b,/約70%は移行した後の期待度で、移行率とは別です。設定別の移行率は未公表のため参照のみ/);
 assert.match(read('assaultlily-guide.html'),/ソメイヨシノステージへの移行率も高設定ほど優遇/);
});
