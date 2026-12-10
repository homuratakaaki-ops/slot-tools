import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const baseline=p=>execFileSync('git',['-c','safe.directory=*','show','fdf6e90:'+p],{cwd:root,encoding:'utf8'});
const clone=x=>JSON.parse(JSON.stringify(x));
function load(src){const box={window:{}};vm.runInNewContext(src,box);return box.window.CheckerConfigs.vivy;}
const source=read('checker-data/vivy.js'),oldSource=baseline('checker-data/vivy.js');
const c=load(source),old=load(oldSource);
const rows=[
  ['estella','エステラ','奇数設定期待度UP',0],
  ['beach','ビーチ','偶数設定期待度UP',0],
  ['matsumoto','マツモト変形','偶数設定期待度UP（強）',0],
  ['hug','抱きしめる','高設定期待度UP（弱）',0],
  ['gaze','見つめる','高設定期待度UP（強）',0],
  ['bear','クマ','設定2以上濃厚',2],
  ['reach','手を伸ばす','設定4以上濃厚',4],
  ['mini','ミニキャラ','設定5以上濃厚',5],
  ['all','全員集合','設定6濃厚',6]
];
const ctx=S=>({S,nanaCreditText:()=> 'なな様',pct:(n,d)=>`${n}/${d}`,crow:(...args)=>JSON.stringify(args.slice(0,4))});
let checks=0;
function check(name,fn){fn();checks++;console.log('PASS '+name);}
const S=clone(old.defaults);
for(const [key] of rows.slice(5))S.atEnd[key]=1;
const restored=c.normalizeState(clone(S),S);
check('旧保存データ・キー・defaults・正規化は不変',()=>{
  assert.equal(c.storageKey,'vivy-checker-v1');assert.equal(c.storageKey,old.storageKey);
  assert.deepEqual(clone(c.defaults),clone(old.defaults));
  assert.deepEqual(clone(c.mergeKeys),clone(old.mergeKeys));
  assert.deepEqual(clone(restored),clone(old.normalizeState(clone(S),S)));
});
function outputs(state,total){
  assert.deepEqual(clone(c.card.blocks(ctx(state)).find(b=>b[0]==='確定演出')),['確定演出',`計${total}回`]);
  assert.match(c.template(ctx(state)).split('\n')[1],new RegExp(`確定演出${total}回$`));
}
check('4種各1回: カード・サマリー・コピー集計',()=>{
  outputs(restored,4);
  assert.equal(c.card.bottom(ctx(restored)).columns[0].items[0].text,'確定演出 全員集合(6濃厚) ×1');
});
check('残り5種・全トロフィーは集計外',()=>{
  const s=clone(restored);
  for(const [key] of rows.slice(0,5)){s.atEnd[key]=7;outputs(s,4);}
  for(const key of Object.keys(s.trophy)){s.trophy[key]=7;outputs(s,4);}
});
check('全9行の説明・hotと詳細4種hot・独立カウント増減',()=>{
  const html=c.pages(ctx(restored),()=>'')[1]();
  const details=c.card.detail(ctx(restored)).find(b=>b.title==='AT終了画面');
  for(const [key,label,hint,rank] of rows){
    assert.ok(html.includes(JSON.stringify(['atEnd.'+key,label,hint,rank>0])));
    assert.equal(details.items.find(i=>i.label===label).hot,rank>0);
    const s=clone(restored);s.atEnd[key]++;outputs(s,rank>0?5:4);s.atEnd[key]--;outputs(s,4);
  }
});
check('テンプレ本文はmainと数字以外一致・同じ入力なら完全一致',()=>{
  const body=(config,s)=>config.template(ctx(s)).split('■AT終了画面')[1];
  const filled=clone(restored);let n=2;
  for(const group of c.mergeKeys)for(const key of Object.keys(filled[group]))filled[group][key]=n++;
  for(const s of [restored,filled]){
    assert.equal(body(c,s),body(old,s));
    assert.equal(body(c,s).replace(/\d+/g,'#'),body(old,old.defaults).replace(/\d+/g,'#'));
  }
});
check('本体の差分は指定9行・ヒント・出典コメントのみ',()=>{
  let expected=oldSource;
  for(const [key,label,hint,rank] of rows)expected=expected.replace(JSON.stringify([key,label,'調査中',0]),JSON.stringify([key,label,hint,rank]));
  expected=expected.replace('AT終了画面は全9種類です。示唆内容は調査中のため、記録のみです。','AT終了画面は全9種類です。クマ・手を伸ばす・ミニキャラ・全員集合は確定演出の回数に入ります。');
  const lines=expected.split('\n');lines[1]+='2026-11-27 更新分（AT終了画面の示唆）を反映。';
  assert.equal(source,lines.join('\n'));
  assert.equal(read('vivy-checker.html'),baseline('vivy-checker.html').replace('vivy.js?v=20261102-nana','vivy.js?v=20261128'));
});
check('NEWは1〜8行・新しい順・Vivyの行は説明文で探して完全一致（無いのは押し出しのときだけ）・NEW以外のindex.htmlは不変',()=>{
  const outside=s=>{const [head,tail]=s.split('<div class="section-label">NEW</div>');return head+tail.slice(tail.indexOf('</section>'))};
  assert.equal(outside(read('index.html')),outside(baseline('index.html')));
  checkNews(read('index.html'));
});
// NEW欄（AGENTS.md §9-92）：1〜8行・新しい順。自分の行は説明文で探し、見つかれば行全体が完全一致。
// 見つからなくてよいのは押し出しで説明できる場合（ちょうど8行で、最後の行が 2026-11-28 以後）だけ。
// 行には月日しか無いので年を割り当てる：いちばん上の行は、月日が今日以前なら今日の年、今日より後なら前の年
// （NEW欄に未来の日付は無い）。そこから下へ、月が前の行より大きくなったら1年戻す（年越しは1回まで）。
// 並び違いを年越しと取り違えないよう、いちばん上と下の差は180日以内（8行がそれ以上に広がることは無い）。
// today は 'YYYY-MM-DD'、省略時は実行時の日本時間。
function checkNews(html,today=new Date(Date.now()+9*3600e3).toISOString().slice(0,10)){
  const text="Vivy AT終了画面の示唆を追加",own='<p>11/28｜<a href="vivy-checker.html">'+text+'</a></p>';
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
  const own='<p>11/28｜<a href="vivy-checker.html">'+"Vivy AT終了画面の示唆を追加"+'</a></p>',dec31='2026-12-31';
  const page=rows=>'<div class="section-label">NEW</div>\n  <section class="info-block">\n'+rows.map(r=>'    '+r+'\n').join('')+'      </section>\n';
  const dummy=(md,i)=>'<p>'+md+'｜<a href="articles.html">確認用の行'+i+'</a></p>';
  const base=['12/4','12/3','12/2','12/1'].map(dummy).concat(own,['11/27','11/25','11/19'].map(dummy));
  const swap=to=>page(base.map(r=>r===own?to:r));
  assert.throws(()=>checkNews(swap(own.replace('vivy-checker.html','index.html')),dec31),/自分の行の日付・リンク先・文言/,'① href だけ誤り');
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
check('ガイドは指定2文だけ変更・構成とCSSは不変',()=>{
  const expected=baseline('vivy-guide.html')
    .replace('AT終了画面は全9種類です。示唆内容は調査中のため、記録のみです。','AT終了画面は全9種類です。示唆内容は各行に表示しています。クマ（設定2以上濃厚）・手を伸ばす（設定4以上濃厚）・ミニキャラ（設定5以上濃厚）・全員集合（設定6濃厚）は確定演出として集計します。')
    .replace('獲得枚数表示とED中の2体以上だけを確定演出として集計します。','AT終了画面の4種、獲得枚数表示、ED中の2体以上を確定演出として集計します。')
    // 12/10：歌唱演出（大都Q&A No.011）の補足1段落だけ追加。
    .replace('<p>弱チェリー・チャンス目成立時のアクセスチャンス当選を「当選／ハズレ」、そのうちEXだった回数を「→EX」に記録します。</p>','<p>弱チェリー・チャンス目成立時のアクセスチャンス当選を「当選／ハズレ」、そのうちEXだった回数を「→EX」に記録します。</p>\n    <p>通常時、変換高確のLv2（緑）・Lv3（赤）のあとで右側のヴィヴィが歌っている状態になると、変換高確がまだ残っている可能性の示唆です（<a href="https://chonborista.com/slot/daito-slot/268864/" target="_blank" rel="noopener">ちょんぼりすた様</a>が紹介した大都技研の開発者Q&amp;A No.011、2026年12月10日追加）。「可能性」の示唆なので、歌唱演出だけで変換高確中と決めつけないでください。</p>');
  assert.equal(read('vivy-guide.html'),expected);
});
console.log(`vivy-atend-1127: ${checks} passed / 0 failed`);
