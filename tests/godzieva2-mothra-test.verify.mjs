import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'});
const clone=x=>JSON.parse(JSON.stringify(x));
function config(src,key){const box={window:{}};vm.runInNewContext(src,box);return box.window.CheckerConfigs[key];}
const source=read('checker-data/godzieva2.js');
const c=config(source,'godzieva2'),b=config(git('show','c49d590:checker-data/godzieva2.js'),'godzieva2');
const fresh=()=>c.normalizeState(clone(c.defaults));
const ctx=S=>({S,mode:1,nanaCreditText:()=> 'ﾃﾝﾌﾟﾚ:鈴白なな様 @nana_szsr',pct:(v,d)=>d?`${(100*v/d).toFixed(0)}%`:'—',crow:(key,label,sub,hot,pct)=>JSON.stringify({key,label,sub,hot,pct:pct?.(key.split('.').reduce((o,k)=>o[k],S))})});
let checks=0;function check(name,fn){fn();checks++;console.log('PASS '+name);}
const voices=[['shinji','シンジ','デフォルト'],['ritsuko','リツコ','次回ゴジラボーナス期待度約50%'],['mari','マリ','ボーナス間天井250G以内の期待度約66%'],['asuka','アスカ','ボーナス間天井850G否定＋400G以内の期待度約50%'],['rei','レイ','AT間天井750G以内濃厚'],['misato','ミサト','次回ゴジラボーナス濃厚'],['gendo','ゲンドウ','AT間天井250G以内濃厚']];
check('旧データの全値・未知キー保持、新キー0、schemaVersion 1',()=>{
  const old=clone(b.defaults);old.gameLog=[123,456];old.future={keep:[1,'a',false]};
  for(const group of b.mergeKeys){for(const k of Object.keys(old[group]))old[group][k]=7;old[group].future={negative:-4,decimal:1.2};}
  const actual=clone(c.normalizeState(clone(old)));
  assert.deepEqual(actual.mothraG,{g44:0,g55:0,g66:0});delete actual.mothraG;
  assert.equal(actual.endVoice.rei,0);assert.equal(actual.endVoice.gendo,0);delete actual.endVoice.rei;delete actual.endVoice.gendo;
  assert.deepEqual(actual,old);assert.equal(c.defaults.schemaVersion,1);
  const future=fresh();future.mothraG.future={keep:true};assert.deepEqual(clone(c.normalizeState(future)).mothraG.future,{keep:true});
});
check('モスラ3回の確定演出と最高ランク',()=>{
  const S=fresh();S.mothraG={g44:1,g55:1,g66:1};const x=ctx(S);
  assert.deepEqual(clone(c.card.blocks(x)[2]),['確定演出','計3回']);
  assert.equal(c.card.bottom(x).columns[0].items[0].text,'確定演出 モスラ66G(6濃厚) ×1');
  for(const [key,rank] of [['g44',4],['g55',5],['g66',6]]){const T=fresh();T.mothraG[key]=1;assert.equal(c.card.bottom(ctx(T)).columns[0].items[0].text,`確定演出 モスラ${key.slice(1)}G(${rank===6?'6濃厚':rank+'以上'}) ×1`);}
});
check('終了画面モスラと初期G独立、否定表示不変',()=>{
  const S=fresh();S.endScreen.mothra=2;
  assert.deepEqual(clone(S.mothraG),{g44:0,g55:0,g66:0});
  const denial=clone(c.card.bottom(ctx(S)).columns[0].items[1]);assert.equal(denial.text,'否定 設1・3');
  assert.deepEqual(denial,clone(b.card.bottom(ctx(S)).columns[0].items[1]));
  S.mothraG.g66=3;assert.equal(S.endScreen.mothra,2);assert.deepEqual(clone(c.card.bottom(ctx(S)).columns[0].items[1]),denial);
  const T=fresh();T.mothraG.g44=1;assert.equal(T.endScreen.mothra,0);
});
check('終了ボイス7行の順番・原文・分母、確定演出から除外、詳細hot',()=>{
  const S=fresh();voices.forEach(([k],i)=>S.endVoice[k]=i+1);S.endVoice.unknown=999;
  const rows=[];const x=ctx(S);x.crow=(key,label,sub,hot,pct)=>{rows.push({key,label,sub,hot,pct:pct?.(key.split('.').reduce((o,k)=>o[k],S))});return '';};
  const html=c.pages(x,()=> '')[1]();
  assert.deepEqual(rows.filter(r=>r.key.startsWith('endVoice.')),voices.map(([k,label,sub],i)=>({key:'endVoice.'+k,label,sub,hot:false,pct:((i+1)*100/28).toFixed(0)+'%'})));
  assert.equal(c.card.blocks(x)[2][1],'計0回');
  assert.ok(html.indexOf('ボーナス・AT終了画面')<html.indexOf('ゴジエヴァアタック モスラの初期G数'));assert.ok(html.indexOf('ゴジエヴァアタック モスラの初期G数')<html.indexOf('終了画面のボイス'));
  assert.ok(html.includes('ゴジエヴァアタックでモスラが選ばれたとき、初期G数が44G・55G・66Gなら押します。終了画面のモスラとは別の項目です。'));
  assert.ok(rows.filter(r=>r.key.startsWith('mothraG.')).every(r=>r.hot===true));
  const sections=c.card.detail(x),idx=sections.findIndex(s=>s.title==='終了画面');assert.equal(sections[idx+1].title,'モスラ初期G');assert.equal(sections[idx+1].items.length,3);assert.ok(sections[idx+1].items.every(r=>r.hot===true));
  const detail=sections.find(s=>s.title==='終了ボイス');assert.equal(detail.denominator,28);assert.equal(detail.percent,true);assert.equal(detail.items.length,7);assert.ok(detail.items.every(r=>r.hot===false));
});
check('コピー本文は新4行以外main c49d590と完全一致、値の位置、engineプレーン変換',()=>{
  const box={window:{},localStorage:{getItem:()=>null}};vm.runInNewContext(read('checker-engine.js'),box);const engine=box.window.CheckerEngine.createApp(c);
  for(const filled of [false,true]){
    const S=fresh();if(filled){let n=1;for(const group of c.mergeKeys)for(const key of Object.keys(S[group]))S[group][key]=n++;S.gameLog=[200,350];}
    const out=c.template(ctx(S));const block=`■ゴジエヴァアタック モスラ初期G\n44G(4以上)▶︎ ${S.mothraG.g44}回\n55G(5以上)▶︎ ${S.mothraG.g55}回\n66G(6濃厚)▶︎ ${S.mothraG.g66}回\n\n`;
    assert.ok(out.includes(block));assert.equal(out.replace(block,''),b.template(ctx(S)));
    assert.ok(out.includes(`カヲル          ▶︎ ${S.endScreen.kaworu}回\n\n${block}■エンディング中ボイス\nシンジ▶︎ ${S.edVoice.shinji}回`));
    const plain=engine.plainText(out),plainBlock=block.replaceAll('▶︎','→');assert.ok(plain.includes(plainBlock));assert.equal(plain.replace(plainBlock,''),engine.plainText(b.template(ctx(S))));
    assert.equal(c.compactTemplate(ctx(S)),out);
  }
});
check('検収済みテスト版と全バイト一致（定数集約・補足・本番名のみ）',()=>{
  let expected=git('show','c49d590:checker-data/godzieva2-test.js')
    .replace('window.CheckerConfigs["godzieva2-test"]','window.CheckerConfigs.godzieva2')
    .replaceAll('godzieva2-checker-v1-test','godzieva2-checker-v1').replaceAll('godzieva2_test_check','godzieva2_check')
    .replace('  const CERT=',"  const MOTHRA_G=[['g44','44G','設定4以上濃厚','44G(4以上)',4],['g55','55G','設定5以上濃厚','55G(5以上)',5],['g66','66G','設定6濃厚','66G(6濃厚)',6]];\n  const CERT=")
    .replace("['mothraG','g44','モスラ44G',4],['mothraG','g55','モスラ55G',5],['mothraG','g66','モスラ66G',6]","...MOTHRA_G.map(c=>['mothraG',c[0],'モスラ'+c[1],c[4]])")
    .replace('mothraG:{g44:0,g55:0,g66:0}','mothraG:zeroCounts(MOTHRA_G)')
    .replace("[['g44','44G','設定4以上濃厚'],['g55','55G','設定5以上濃厚'],['g66','66G','設定6濃厚']].map",'MOTHRA_G.map')
    .replace('モスラの初期G数</div>','モスラの初期G数<span class="sub">終了画面のモスラとは別</span></div>')
    .replace("n(S.mothraG,'g44')+'回',n(S.mothraG,'g55')+'回',n(S.mothraG,'g66')+'回'","...MOTHRA_G.map(c=>n(S.mothraG,c[0])+'回')")
    .replace("[['g44','44G(4以上)'],['g55','55G(5以上)'],['g66','66G(6濃厚)']].map(c=>({label:c[1]","MOTHRA_G.map(c=>({label:c[3]");
  assert.equal(source,expected);
  assert.equal(read('checker-engine.js'),git('show','c49d590:checker-engine.js'));
  // The later Bancho release adds exactly one public list row and two sitemap entries.
  const banchoRow='    <div class="checker-row"><a class="checker-main" href="banchobd-checker.html">押忍！番長番付</a><a class="checker-guide" href="banchobd-guide.html">使い方</a></div>\n';
  const banchoMap=['checker','guide'].map(part=>'  <url>\n    <loc>https://slot-tools.jp/banchobd-'+part+'.html</loc>\n    <lastmod>2026-12-07</lastmod>\n  </url>\n').join('');
  // 同日の新台3機種の公開で、番長番付の行の直下に3行、サイトマップに6件を足す。
  const dec07=[['zegapainetr','スマスロゼーガペインETR'],['assaultlily','Lアサルトリリィ'],['twin2','スマスロ 快盗天使ツインエンジェル2']];
  const dec07Rows=dec07.map(([id,name])=>'    <div class="checker-row"><a class="checker-main" href="'+id+'-checker.html">'+name+'</a><a class="checker-guide" href="'+id+'-guide.html">使い方</a></div>\n').join('');
  const dec07Map=dec07.flatMap(([id])=>['checker','guide'].map(part=>'  <url>\n    <loc>https://slot-tools.jp/'+id+'-'+part+'.html</loc>\n    <lastmod>2026-12-07</lastmod>\n  </url>\n')).join('');
  assert.equal(read('checkers.html').replace(banchoRow+dec07Rows,''),git('show','c49d590:checkers.html'),'checkers.html');
  // 簡易型の正式公開で追加する1件だけを除き、既存サイトマップの一致を維持する。
  const simpleMap='  <url>\n    <loc>https://slot-tools.jp/banchobd-simple-checker.html</loc>\n    <lastmod>2026-12-09</lastmod>\n  </url>\n';
  assert.equal(read('sitemap.xml').split(simpleMap).length-1,1);
  assert.equal(read('sitemap.xml').replace(simpleMap,'').replace(banchoMap+dec07Map,''),git('show','c49d590:sitemap.xml'),'sitemap.xml');
});
check('本番保存キー・画像名・テスト版ファイルと導線の撤去',()=>{
  assert.equal(c.storageKey,'godzieva2-checker-v1');assert.equal(c.card.downloadName,'godzieva2_check.png');assert.equal(c.card.detailDownloadName,'godzieva2_check_detail.png');
  for(const file of ['godzieva2-test-checker.html','checker-data/godzieva2-test.js'])assert.ok(!fs.existsSync(new URL('../'+file,import.meta.url)),file);
  for(const file of fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html')))assert.doesNotMatch(read(file),/(?:href|src)=["'][^"']*godzieva2-test/,file);
});
check('本番HTMLは参照クエリのみ、ガイド指定差し替え、NEWは1〜8行・新しい順・自分の行は説明文で探して完全一致（無いのは押し出しのときだけ）',()=>{
  assert.equal(read('godzieva2-checker.html'),git('show','c49d590:godzieva2-checker.html').replace('godzieva2.js?v=20261106-addl','godzieva2.js?v=20261128'));
  const draft=read('docs/specs/godzieva2-mothra-voice-20261127-guide-draft.md');
  let guide=git('show','c49d590:godzieva2-guide.html');let replacements=0;
  for(const [,old,next] of draft.matchAll(/現行の文：([^\r\n]+)\r?\n\r?\n→ 新しい文：([^\r\n]+)/g)){assert.ok(guide.includes(old));guide=guide.replace(old,next);replacements++;}
  assert.equal(replacements,4);
  guide=guide.replace('<h3>終了画面のボイス</h3>','<h3>ゴジエヴァアタック モスラの初期G数</h3>\n    <p>ゴジエヴァアタックでモスラが選ばれたとき、初期G数が44G・55G・66Gなら押します。終了画面のモスラとは別の項目です。</p>\n    <h3>終了画面のボイス</h3>');
  assert.equal(read('godzieva2-guide.html'),guide);
  checkNews(read('index.html'));
});
// NEW欄（AGENTS.md §9-92）：1〜8行・新しい順。自分の行は説明文で探し、見つかれば行全体が完全一致。
// 見つからなくてよいのは押し出しで説明できる場合（ちょうど8行で、最後の行が 2026-11-28 以後）だけ。
// 行には月日しか無いので年を割り当てる：いちばん上の行は、月日が今日以前なら今日の年、今日より後なら前の年
// （NEW欄に未来の日付は無い）。そこから下へ、月が前の行より大きくなったら1年戻す（年越しは1回まで）。
// 並び違いを年越しと取り違えないよう、いちばん上と下の差は180日以内（8行がそれ以上に広がることは無い）。
// today は 'YYYY-MM-DD'、省略時は実行時の日本時間。
function checkNews(html,today=new Date(Date.now()+9*3600e3).toISOString().slice(0,10)){
  const text="ゴジエヴァ2 モスラ初期G数の記録と終了ボイスの示唆を追加",own='<p>11/28｜<a href="godzieva2-checker.html">'+text+'</a></p>';
  const [ty,tm,td]=today.split('-').map(Number);assert.ok(ty&&tm&&td,'today は YYYY-MM-DD');
  const news=html.split('<div class="section-label">NEW</div>')[1].split('</section>')[0];
  const rows=news.match(/<p>.*?<\/p>/gs)||[];assert.ok(rows.length>=1&&rows.length<=8,'NEW欄は1〜8行');
  let year=null,first=null,previous=null,rollovers=0;
  for(const row of rows){
    const date=row.match(/^<p>(\d{1,2})\/(\d{1,2})｜/);assert.ok(date,'NEW欄の行は M/D｜ で始まる');
    const month=Number(date[1]),day=Number(date[2]);
    if(year===null)year=month<tm||(month===tm&&day<=td)?ty:ty-1;
    // 新しい順で月が前の行より大きくなったら前の年に入る（1月→12月、1月→11月、2月→12月など）。
    else if(month>previous.month){year--;rollovers++;}
    assert.ok(rollovers<=1,'年越しは1回まで');
    const stamp=Date.UTC(year,month-1,day),parsed=new Date(stamp);
    assert.equal(parsed.getUTCMonth()+1,month);assert.equal(parsed.getUTCDate(),day);
    if(previous)assert.ok(stamp<=previous.stamp,'NEW欄の日付は新しい順');
    first??=stamp;previous={month,day,stamp};
  }
  assert.ok(first-previous.stamp<=180*864e5,'いちばん上と下の行の差が180日を超える（並び違い）');
  const mine=rows.filter(r=>r.includes(text));
  if(mine.length){assert.equal(mine.length,1,'自分の行が2行ある');assert.equal(mine[0],own,'自分の行の日付・リンク先・文言');return}
  assert.equal(rows.length,8,'自分の行が無いのに8行ではない（押し出しでは説明できない）');
  assert.ok(previous.stamp>=Date.UTC(2026,10,28),'自分の行が無いのに最後の行が 2026-11-28 より前（押し出しでは説明できない）');
}
check('NEW欄の検査の負の例（固定の人工 NEW 欄と固定の今日で確かめる。本物の index.html は使わない）',()=>{
  const own='<p>11/28｜<a href="godzieva2-checker.html">'+"ゴジエヴァ2 モスラ初期G数の記録と終了ボイスの示唆を追加"+'</a></p>',dec31='2026-12-31';
  const page=rows=>'<div class="section-label">NEW</div>\n  <section class="info-block">\n'+rows.map(r=>'    '+r+'\n').join('')+'      </section>\n';
  const dummy=(md,i)=>'<p>'+md+'｜<a href="articles.html">確認用の行'+i+'</a></p>';
  const base=['12/4','12/3','12/2','12/1'].map(dummy).concat(own,['11/27','11/25','11/19'].map(dummy));
  const swap=to=>page(base.map(r=>r===own?to:r));
  assert.throws(()=>checkNews(swap(own.replace('godzieva2-checker.html','index.html')),dec31),/自分の行の日付・リンク先・文言/,'① href だけ誤り');
  assert.throws(()=>checkNews(swap(own.replace('11/28','11/27')),dec31),/自分の行の日付・リンク先・文言/,'② 日付だけ誤り（11/27）');
  assert.throws(()=>checkNews(page(base.filter(r=>r!==own)),dec31),/8行ではない/,'③ 自分の行を消して7行');
  assert.doesNotThrow(()=>checkNews(page(['12/7','12/6','12/5','12/4','12/3','12/2','12/1','11/28'].map(dummy)),dec31),'④ 自分の行が無く、2026-11-28 以後の8行（押し出し）');
  assert.throws(()=>checkNews(page(['12/7','12/6','12/5','12/4','12/3','12/2','12/1','11/27'].map(dummy)),dec31),/2026-11-28 より前/,'④の対：最後の行が11/27なら押し出しでは説明できない');
  assert.doesNotThrow(()=>checkNews(page(base),dec31),'⑤ 自分の行を含む8行');
  const january=['1/20','1/19','1/18','1/17','1/16','1/15','1/14','1/13'].map(dummy);
  assert.doesNotThrow(()=>checkNews(page(january),'2027-01-20'),'⑥ 今日 2027-01-20、1月の行だけで8行（押し出し）');
  assert.throws(()=>checkNews(page(january),dec31),/2026-11-28 より前/,'⑥の対：同じ8行でも今日が 2026-12-31 なら 2026年1月の行になり押し出しでは説明できない');
  assert.throws(()=>checkNews(page(['12/31','12/25','12/20','12/15','12/10','12/5','12/1','11/27'].map(dummy)),dec31),/2026-11-28 より前/,'⑦ 今日 2026-12-31、最後の行が 11/27 で8行');
  assert.doesNotThrow(()=>checkNews(page(['1/3','1/2','1/1','12/31','12/30','12/1','11/30','11/28'].map(dummy)),'2027-01-03'),'年越しを挟む8行（最後が 2026-11-28）');
  assert.doesNotThrow(()=>checkNews(page(['1/3','1/2','1/1','11/30','11/29'].map(dummy).concat(own,['11/28','11/28'].map(dummy))),'2027-01-03'),'⑧ 今日 2027-01-03、12月の行が無い年越し（1月→11月）');
  assert.throws(()=>checkNews(page(['12/31','12/30'].map(dummy).concat(own,dummy('12/1',9))),dec31),/180日を超える/,'⑨ 今日 2026-12-31、12/31・12/30・11/28・12/1 の並び違い');
});
console.log(`godzieva2-mothra-test: ${checks} passed / 0 failed`);
