// 12/11分の参照・ガイド追記（GGO 初期報酬Lv4選択率／ツインエンジェル2 データカウンタ・マイスロ上の合算の目安）。
// 参照タブとガイドの数値・条件・出典を確かめ、入力・保存キー・集計・テンプレ・カードが main（72a3403）と同じことを確かめる。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const BASE='72a34032fc9794df15407c18e2197ac05f3287d4';
const old=p=>execFileSync('git',['show',`${BASE}:${p}`],{cwd:root,encoding:'utf8'});
const load=src=>{const sb={window:{}};vm.runInNewContext(src,sb);return Object.values(sb.window.CheckerConfigs)[0];};
const fnText=v=>typeof v==='function'?String(v):JSON.stringify(v,(k,x)=>typeof x==='function'?String(x):x);

test('GGO：初期報酬Lv4選択率は別表で6値・条件つき。グレネードジャッジの表はそのまま',()=>{
  const c=load(read('checker-data/ggo.js'));
  const ref=c.pages({S:c.defaults},()=>null)[2]();
  const sec=ref.split('設定変更時の初期報酬レベル（Lv4選択率）')[1].split('</section>')[0];
  assert.deepEqual([...sec.matchAll(/<td>設定\d<\/td><td>([^<]+)<\/td>/g)].map(m=>m[1]),['2.3%','2.7%','3.1%','5.9%','8.6%','9.8%']);
  assert.match(sec,/Lv4から始まる割合/);assert.match(sec,/グレネードジャッジの報酬振り分けとは別の表/);
  assert.doesNotMatch(ref,/確定できる|確定します/);
  assert.ok(ref.indexOf('設定変更時の初期報酬レベル')>ref.indexOf('ボーナス 25.0% ／ イエスマム 9.8%'),'グレネードジャッジの後ろに別枠');
  assert.match(ref,/2026年12月11日更新分/);
  const g=read('ggo-guide.html');
  const gs=g.split('<h2>設定変更時の初期報酬レベル（Lv4選択率）</h2>')[1].split('</section>')[0];
  assert.deepEqual([...gs.matchAll(/<tr><td>\d<\/td><td>([^<]+)<\/td><\/tr>/g)].map(m=>m[1]),['2.3%','2.7%','3.1%','5.9%','8.6%','9.8%']);
  assert.match(g,/chonborista\.com\/slot\/kyoraku-slot\/267264\//);
});

test('ツインエンジェル2：データカウンタ・マイスロ上の合算は6値・成立ベースと別・消化内容で変わる目安・開発ボイスが出典',()=>{
  const c=load(read('checker-data/twin2.js'));
  const ref=c.pages({S:c.defaults,crow:()=>''})[2]();
  const sec=ref.split('参考：データカウンタ・マイスロ上のボーナス合算')[1].split('</section>')[0];
  assert.deepEqual([...sec.matchAll(/<td class="disp">([^<]+)<\/td>/g)].map(m=>m[1]),['1/178.1','1/174.4','1/170.9','1/155.2','1/152.7','1/150.1']);
  assert.match(sec,/ボーナス成立ベースの公表値）とは別/);assert.match(sec,/消化内容で変わる/);
  assert.match(sec,/develop-voice\.sammy\.co\.jp\/article\/sp_twin2\/577\.html/);
  assert.doesNotMatch(sec,/BB|MB|集計対象/,'BB・MB別の値や集計対象Gは書かない');
  const g=read('twin2-guide.html');
  const gs=g.split('参考：データカウンタ・マイスロ上のボーナス合算')[1].split('</table>')[0];
  for(const v of ['1/178.1','1/174.4','1/170.9','1/155.2','1/152.7','1/150.1'])assert.ok(gs.includes(v),v);
  assert.match(gs,/成立ベースの公表値）とは別/);assert.match(gs,/消化内容で変わる/);
  assert.match(g,/develop-voice\.sammy\.co\.jp\/article\/sp_twin2\/577\.html/);
});

test('入力・保存キー・集計・テンプレ・カードは main と同じ（参照ページ以外）',()=>{
  for(const id of ['ggo','twin2']){
    const a=load(old(`checker-data/${id}.js`)),b=load(read(`checker-data/${id}.js`));
    for(const k of ['storageKey','defaults','mergeKeys','sourceUrl','uiV2','nanaCollab','share'])assert.equal(fnText(b[k]),fnText(a[k]),id+' '+k);
    for(const k of ['normalizeState','template','compactTemplate'])assert.equal(String(b[k]),String(a[k]),id+' '+k);
    assert.equal(fnText(b.card),fnText(a.card),id+' card');
    assert.equal(fnText(b.actions),fnText(a.actions),id+' actions');
    // 入力・示唆ページ（参照以外）の出力が同じ。
    const S=b.normalizeState(JSON.parse(JSON.stringify(b.defaults)),JSON.parse(JSON.stringify(b.defaults)));
    const ctx={S,crow:(k,l)=>k+':'+l,pct:v=>String(v)};
    const pa=a.pages(ctx,()=>'card'),pb=b.pages(ctx,()=>'card');
    assert.equal(pb.length,pa.length);
    pb.forEach((p,i)=>{if(i!==2)assert.equal(p(),pa[i](),id+' page '+i);});
    // HTMLは ?v= の1か所だけ変える。
    assert.equal(read(`${id}-checker.html`),old(`${id}-checker.html`).replace(new RegExp(`checker-data/${id}\\.js\\?v=[^"]+`),`checker-data/${id}.js?v=20261211-ref`));
  }
});

test('NEW欄：12/12（マージ日、§9-92）の2行を先頭に、8行以内',()=>{
  const news=read('index.html').split('<div class="section-label">NEW</div>')[1].split('</section>')[0];
  const rows=news.match(/<p>.*?<\/p>/g);
  assert.ok(rows.length<=8);
  assert.match(rows[0],/^<p>12\/12｜<a href="ggo-guide.html">GGO /);
  assert.match(rows[1],/^<p>12\/12｜<a href="twin2-guide.html">ツインエンジェル2 /);
});
