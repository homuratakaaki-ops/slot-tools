import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const base='868cf7650f23545c9ab97f4e4e5c3b49c626db65',prod='zegapainetr',preview=prod+'-analysis1228-test';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const old=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8'});
function load(id,previous=false){
 const box={window:{},customElements:{define(){}},HTMLElement:class{}};
 for(const p of ['checker-reference.js','checker-fold-reference.js'])vm.runInNewContext(read(p),box);
 vm.runInNewContext((previous?old:read)('checker-data/'+id+'.js'),box);
 return box.window.CheckerConfigs.zegapainetr;
}
const prior=load(prod,true),c=load(prod);
const clone=x=>JSON.parse(JSON.stringify(x));
const ctx=(S=clone(c.defaults))=>({S,crow:(key,label,meaning,hot)=>'<div class="crow" data-c="'+key+'"><div class="nm">'+label+'</div><span>'+meaning+'</span><button>＋</button></div>'});
const ref=c.pages(ctx(),()=>{})[2]();
const panel=name=>ref.split('<summary>'+name+'</summary>')[1]?.split('</details>')[0];
const rows=(text)=>Array.from(text.matchAll(/<tr><th scope="row">([^<]+)<\/th>(.*?)<\/tr>/gs),m=>[m[1],...Array.from(m[2].matchAll(/<td>([^<]*)<\/td>/g),x=>x[1])]);
const rates=(r)=>r.map((v,i)=>[String(i+1),...v.map(n=>n.toFixed(1)+'%')]);
test('通常・高確CZ：36全設定別数値、同値の展開、役と状態の境界',()=>{
 assert.deepEqual(rows(panel('通常滞在時｜レア役別CZ当選率')),rates([[0.4,7.4,40.2],[0.4,8.2,41.4],[0.8,10.2,44.5],[1.2,11.3,46.9],[1.2,11.7,51.2],[1.6,12.5,52.3]]));
 assert.deepEqual(rows(panel('高確滞在時｜レア役別CZ当選率')),rates([[1.2,25.0,66.4],[2.0,25.8,69.1],[3.1,28.1,74.2],[4.7,28.9,74.6],[7.4,33.6,81.3],[7.8,34.4,82.4]]));
 assert.match(panel('通常滞在時｜レア役別CZ当選率'),/弱チェリー・スイカ.*強チェリー・チャンス目.*状態が分からないときは目安/);
 assert.match(panel('高確滞在時｜レア役別CZ当選率'),/夕方ステージは高確を示唆するだけで確定ではありません/);
 assert.deepEqual(rows(panel('超高確中｜CZ当選率（全設定共通）')),[['リプレイ','12.5%'],['弱レア役','30.1%'],['ゼーガ目','55.5%'],['強レア役','100.0%']]);
});
test('初期レベルクリア12値：初期当選、前兆中昇格を分離',()=>{
 assert.deepEqual(rows(panel('CZ当選時｜初期レベルクリア')),[['1','なし','0.8%'],['2','なし','0.8%'],['3','なし','0.8%'],['4','0.4%','1.2%'],['5','0.4%','2.0%'],['6','0.4%','2.3%']]);
 assert.match(panel('CZ当選時｜初期レベルクリア'),/CZ本前兆中のレア役でのレベルアップとは別/);
});
test('リプレイ連12値、弱チェ・スイカ24値、同値を展開',()=>{
 assert.deepEqual(rows(panel('通常時｜狙え高確率への移行')),rates([[12.1,25],[12.9,28.1],[13.7,29.7],[14.8,33.2],[16.8,35.9],[18,37.5]]));
 assert.deepEqual(rows(panel('弱チェリー｜高確・超高確への移行')),rates([[49.2,.8],[50,.8],[51.2,.8],[51.6,3.1],[59.4,3.1],[60.2,3.1]]));
 assert.deepEqual(rows(panel('スイカ｜高確・超高確への移行')),rates([[10.2,4.7],[10.2,4.7],[10.2,4.7],[10.5,4.7],[13.3,5.9],[14.1,6.3]]));
 assert.match(panel('通常時｜狙え高確率への移行'),/AT中のボーナス高確とは別/);
 assert.match(panel('スイカ｜高確・超高確への移行'),/100Gごと.*契機が不明/);
});
test('ZS変更時全42値、設定1のみの失敗後ZS発動率7値',()=>{
 const [a,b]=panel('リセット時のZSレベル').split('</table>');
 const merged=rows(a).map((v,i)=>[...v,...rows(b)[i].slice(1)]);
 assert.deepEqual(merged,rates([[30.5,27.3,20.3,12.5,6.3,2.3,.8],[30.5,27.3,20.3,12.5,6.3,2.3,.8],[28.9,27.3,20.3,13.3,7,2.3,.8],[28.9,27.3,20.3,13.3,7,2.3,.8],[23.4,27.3,20.3,14.1,11.7,2.3,.8],[23.4,27.3,20.3,14.1,11.7,2.3,.8]]));
 assert.match(panel('リセット時のZSレベル'),/枠色はZSレベルまたはCZスルー残り回数/);
 const fail=panel('CZ失敗時のZS発動率（設定1のみ）');
 assert.deepEqual(rows(fail),['28.2','29.1','32.1','36.3','39.0','40.2','41.6'].map((v,i)=>['Lv'+(i+1),v+'%']));
 assert.match(fail,/設定2〜6は未公表/);
});
test('コインだけ追加入力、色別に表示し確定演出・初当りは不変',()=>{
 const a=ctx(); const before=clone(a.S);
 const h=c.pages(a,()=>{})[1](),i=c.pages(a,()=>{})[0]();
 for(const [id,name,hint] of [['blue','青','偶数設定 期待度UP'],['yellow','黄','高設定 期待度UP（弱）'],['black','黒','高設定 期待度UP（強）']]){
  assert.match(h,new RegExp('data-c="atEndCoin[.]'+id+'"'));
  assert.ok(h.includes('zc-'+id));assert.ok(h.includes(hint));assert.ok(panel('AT終了時のコイン').includes('zc-'+id));
  a.S.atEndCoin[id]=1;
 }
 assert.doesNotMatch(i,/atEndCoin\.|レア役別CZ当選率/);
 assert.deepEqual(a.S.counts,before.counts);assert.deepEqual(a.S.trophy,before.trophy);
 assert.match(c.template(a),/確定演出 0回/);
 assert.match(c.template(a),/■AT終了時のコイン\n青 ×1\n黄 ×1\n黒 ×1/);
 assert.equal(c.card.bottom(a).columns[0].items[0].text,'設定濃厚 なし');
 assert.equal(c.card.bottom(a).columns[1].items[1].text,'AT終了コイン 青×1・黄×1・黒×1');
 assert.deepEqual(clone(c.card.detail(a).find(x=>x.title==='AT終了時のコイン').items),['青','黄','黒'].map(label=>({label,value:1,hot:false})));
});
test('旧記録・未知項目保持、何も記録しない場合のテンプレとカードは同一',()=>{
 const s=clone(prior.defaults);s.counts.cz=3;s.trophy.copper=2;s.endScreen.kyo=1;s.gameLog=[120];s.counts.future='keep';s.future={v:1};
 const a=prior.normalizeState(clone(s)),b=c.normalizeState(clone(s));assert.deepEqual(clone(b.atEndCoin),{blue:0,yellow:0,black:0});
 const {atEndCoin,schemaVersion,...unchanged}=clone(b);assert.equal(schemaVersion,1);assert.deepEqual(unchanged,clone(a));
 assert.equal(c.template(ctx(b)),prior.template(ctx(a)));
 assert.deepEqual(clone(c.card.blocks(ctx(b))),clone(prior.card.blocks(ctx(a))));
 assert.deepEqual(clone(c.card.bottom(ctx(b))),clone(prior.card.bottom(ctx(a))));
 assert.deepEqual(clone(c.card.chart(ctx(b))),clone(prior.card.chart(ctx(a))));
 assert.equal(c.storageKey,'zegapainetr-checker-v1');
 assert.equal(prior.storageKey,'zegapainetr-checker-v1');
 assert.deepEqual(clone(c.mergeKeys).filter(k=>k!=='atEndCoin'),clone(prior.mergeKeys));
 b.atEndCoin={blue:2,yellow:-1,black:0.1,other:'keep'};const fixed=c.normalizeState(b);
 assert.deepEqual(clone(fixed.atEndCoin),{blue:2,yellow:0,black:0,other:'keep'});
 fixed.schemaVersion=9;assert.equal(c.normalizeState(fixed).schemaVersion,9);
});
test('正式版：検収済み機種コード、新規保存項目だけ、本番タグ・導線・NEWと確認版削除',()=>{
 const reviewed=(p)=>execFileSync('git',['show','00a514bb0267e9f4c5b08002b4134ffec9b02f94:'+p],{encoding:'utf8'});
 const js=read('checker-data/'+prod+'.js');
 assert.equal(js.replace("storageKey:'zegapainetr-checker-v1'","storageKey:'zegapainetr-checker-v1-analysis1228-test'").replace('const defaults={schemaVersion:1,','const defaults={').replace('    S.schemaVersion=Math.max(1,integer(S.schemaVersion));\n',''),reviewed('checker-data/'+preview+'.js'));
 for(const kind of ['checker','guide']){
  const file=prod+'-'+kind+'.html',html=read(file);
  assert.doesNotMatch(html,/noindex|確認版|analysis1228-test/);
  assert.ok(html.includes('https://slot-tools.jp/'+file));
  assert.ok(html.includes(prod+'-'+(kind==='checker'?'guide':'checker')+'.html'));
  assert.equal((html.match(/G-QCKV9H0DT1/g)||[]).length,2);
  assert.equal((html.match(/adsbygoogle[.]js[?]client=ca-pub-6389066329814944/g)||[]).length,1);
  assert.ok(read('sitemap.xml').includes('https://slot-tools.jp/'+file+'</loc>'));
  assert.ok(read('checkers.html').includes('href="'+file+'"'));
  assert.equal(fs.existsSync(new URL('../'+preview+'-'+kind+'.html',import.meta.url)),false);
 }
 assert.equal(fs.existsSync(new URL('../checker-data/'+preview+'.js',import.meta.url)),false);
 assert.match(read(prod+'-checker.html'),/checker-data\/zegapainetr[.]js[?]v=20261228-analysis/);
 assert.equal(read(prod+'-checker.html').replace('20261228-analysis','20261222-ref'),old(prod+'-checker.html'));
 assert.match(read(prod+'-guide.html'),/リール右横のコイン/);
 for(const p of ['checker-engine.js','checker-reference.js','checker-fold-reference.js','checkers.html','sitemap.xml'])assert.equal(read(p),old(p),p);
 const home=read('index.html'),news=home.split('<section class="updates">')[1].split('</section>')[0];
 const [visible,more]=news.split('<details>');
 assert.equal((visible.match(/class="news"/g)||[]).length,8);
 assert.equal((more.match(/class="news"/g)||[]).length,6);
 assert.match(visible,/^<h2>更新情報 <small>NEW<\/small><\/h2><a class="news" href="zegapainetr-checker.html"><time>12\/28<\/time>/);
 assert.ok(!home.includes(preview));assert.ok(!read('sitemap.xml').includes(preview));
});
