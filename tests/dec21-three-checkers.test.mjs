import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ids=['basilisk4','bluereflection','majotoyaju'];
const expected={
 basilisk4:[[1,285.5,334.7,97.8],[2,256.9,299.4,98.7],[3,282.4,329.4,101.4],[4,229.7,264.6,106.0],[5,238.4,274.1,109.8],[6,220.1,251.7,114.2]],
 bluereflection:[[1,162.6,363.8,97.8,29393.1],[2,161.0,353.0,98.8,22363.2],[3,158.1,335.0,100.8,17024.0],[4,154.8,311.0,103.5,13778.6],[5,152.0,298.0,106.4,9315.3],[6,150.1,280.0,110.6,8003.8]],
 majotoyaju:[[2,229.2,383.2,97.9],[3,226.5,381.6,99.1],[4,216.0,372.2,104.1],[5,206.5,360.7,109.2],[6,197.1,353.3,113.7]]
};
function env(id){
 const input={value:'',setAttribute(k,v){this[k]=v;}},warning={textContent:''};
 const prefs=new Map(),textField={value:''};
 let onChange;
 const window={localStorage:{getItem:k=>prefs.get(k)??null,setItem:(k,v)=>prefs.set(k,v)},addEventListener:(type,fn)=>{if(type==='change')onChange=fn;}};
 vm.runInNewContext(read('checker-data/'+id+'-test.js'),{window,document:{getElementById:id=>id==='gameLogWarning'?warning:id==='tpl'?textField:input}});
 const c=window.CheckerConfigs[id+'Test'];
 const ctx={S:structuredClone(c.defaults),mode:1,crow:(path,label,note,hot)=>[path,label,note,hot].join('|')};
 const pages=()=>c.pages(ctx,()=>'<card/>').map(p=>p());
 return {c,ctx,input,warning,pages,prefs,textField,toggleRoles:checked=>{pages();onChange({target:{id:'basilisk4-nana-roles',checked}});}};
}
for(const id of ids){
 test(id+' 参照表の全数値と設定行',()=>{
  const {pages}=env(id);
  const table=pages()[2].match(/<tbody>([\s\S]*?)<\/tbody>/)[1];
  const actual=[...table.matchAll(/<tr><th scope="row">(\d+)<\/th>((?:<td>[^<]*<\/td>)+)<\/tr>/g)].map(r=>[+r[1],...[...r[2].matchAll(/<td>(?:1\/)?([\d.]+)%?<\/td>/g)].map(v=>+v[1])]);
  assert.deepEqual(actual,expected[id]);
 });
 test(id+' テスト版の保存キー、4タブ、外部広告なし',()=>{
  const {c,pages}=env(id);
  const h=read(id+'-test-checker.html'),g=read(id+'-test-guide.html');
  assert.equal(c.storageKey,id+'-checker-v1-test');
  assert.equal(c.uiV2,true);assert.equal(pages().length,4);
  assert.match(h,/content="noindex,nofollow"/);assert.match(g,/content="noindex,nofollow"/);
  assert.doesNotMatch(h+g,/googletagmanager|adsbygoogle|rel="canonical"/);
  assert.match(h,new RegExp(id+'-test.js\\?v='+(id==='basilisk4'?'20261220-nana2':'20261219-test2')));
  assert.match(h,new RegExp(id+'-test-guide.html'));
  assert.match(g,new RegExp(id+'-test-checker.html'));
  assert.doesNotMatch(pages()[0],/1\/\d/);assert.doesNotMatch(c.template({S:c.defaults}),/1\/\d/);
 });
 if(id!=='basilisk4')test(id+' 通常G：不正値拒否、減算時追加禁止、取消、未知キー保持',()=>{
  const {c,ctx,input,warning,pages}=env(id);
  for(const v of ['0','-1','1.5','abc','','9007199254740992']){
   input.value=v;assert.equal(c.actions.addGameLog(ctx),false);assert.equal(ctx.S.gameLog.length,0);assert.ok(warning.textContent);
  }
  input.value='200';ctx.mode=-1;assert.equal(c.actions.addGameLog(ctx),false);
  ctx.mode=1;assert.ok(c.actions.addGameLog(ctx));input.value='31';assert.ok(c.actions.addGameLog(ctx));
  assert.match(pages()[0],/231G ／ 2件/);
  assert.ok(c.actions.popGameLog(ctx));assert.deepEqual(Array.from(ctx.S.gameLog),[200]);assert.ok(c.actions.popGameLog(ctx));assert.equal(c.actions.popGameLog(ctx),false);
  const known=Object.keys(c.defaults).find(k=>k!=='gameLog'&&k!=='img'&&k!=='iconChoice');
  assert.ok(known);ctx.S[known].unknown={a:[1]};ctx.S.marker={t:'string'};ctx.S.gameLog=[100,0,'5',-7,1.5];
  c.normalizeState(ctx.S);
  assert.deepEqual(Array.from(ctx.S.gameLog),[100,5]);assert.deepEqual(ctx.S[known].unknown,{a:[1]});assert.equal(ctx.S.marker.t,'string');
 });
 test(id+' 詳細カードとコピーに全入力項目が出る',()=>{
  const {c,ctx,pages}=env(id);
  for(const [k,rows] of Object.entries(ctx.S)){
    if(rows&&typeof rows==='object'&&!Array.isArray(rows))for(const p of Object.keys(rows))rows[p]=1;
  }
  const detail=c.card.detail(ctx).flatMap(s=>s.items);
  assert.equal(detail.length,Object.values(ctx.S).filter(v=>v&&typeof v==='object'&&!Array.isArray(v)).reduce((a,v)=>a+Object.keys(v).length,0));
  const compactDetail=id==='basilisk4'?c.card.detail(ctx).slice(0,-4).flatMap(g=>g.items):detail;
  for(const r of compactDetail)assert.ok(c.compactTemplate(ctx).includes(r.label+' ×1'),r.label);
  assert.match(pages()[1],/設定6濃厚/);
  assert.ok(c.card.blocks(ctx).length<=4);
 });
}
test('バジリスクⅣ: 開眼・破幻とBT初当り経路を別々に集計、復帰は除外',()=>{
 const {ctx,pages,c}=env('basilisk4');ctx.S.cz.kaigan=2;ctx.S.cz.hagen=1;ctx.S.bt.hagen=1;ctx.S.bt.direct=1;ctx.S.other.return=3;ctx.S.other.postBtCz=4;
 assert.match(pages()[0],/通常CZ 3回 ／ 実測 —<br>新規BT 2回 ／ 実測 —<br>BT復帰 3回/);
 ctx.S.plate.hanabi=1;assert.match(c.compactTemplate(ctx),/設定5以上濃厚/);ctx.S.plate.rainbow=1;assert.match(c.compactTemplate(ctx),/設定6濃厚/);
});
test('ブルリフ: 通常CZ＋確認直ATの合算。CZ経由・不明は二重算入しない',()=>{
 const {ctx,pages,c}=env('bluereflection');ctx.S.cz.crack=1;ctx.S.at.transform=1;ctx.S.at.replay=2;ctx.S.at.cz=1;ctx.S.at.unknown=1;ctx.S.other.charge=5;ctx.S.other.return=3;
 assert.match(pages()[0],/通常CZ 1回<br>初当り合算（確認分） 4回<br>新規AT 5回<br>リプレイ直撃 2回/);
 assert.match(c.template(ctx),/初当り合算（確認分） 4回/);ctx.S.message.yu=1;assert.match(pages()[1],/設定5以上濃厚/);
});
test('魔女と野獣: 新規STと上位抽選の失敗・復帰・昇格は分離。アンジェラの場面違い',()=>{
 const {ctx,pages,c}=env('majotoyaju');ctx.S.cz.witch=1;ctx.S.other.witchLose=1;ctx.S.st.normal=1;ctx.S.other.upgrade=2;ctx.S.other.return=3;
 assert.match(pages()[0],/通常CZ 0回<br>永遠なる魔女 1回<br>新規ST 1回/);
 ctx.S.bonusEnd.angela=1;assert.match(c.template(ctx),/確定演出：設定5以上濃厚/);
 ctx.S.stEnd.angela=1;assert.match(c.template(ctx),/確定演出：設定6濃厚/);
 ctx.S.stEnd.angela=0;ctx.S.bonusFrame.gold=1;assert.match(c.template(ctx),/確定演出：設定5以上濃厚/);
 ctx.S.stFrame.gold=1;assert.match(c.template(ctx),/確定演出：設定6濃厚/);
});

test('バジリスクⅣ: ユニメモ通常プレイ数の上書き、未入力・0の区別、旧試験ログ保持',()=>{
 const {c,ctx,input,warning,pages}=env('basilisk4');
 ctx.S.gameLog=[200,35];ctx.S.cz.kaigan=3;ctx.S.cz.future={keep:1};ctx.S.marker={t:'keep'};
 c.normalizeState(ctx.S);
 assert.equal(ctx.S.normalPlays,null);assert.match(pages()[0],/data-glog-sum>未入力/);
 assert.deepEqual(Array.from(ctx.S.gameLog),[200,35]);assert.equal(ctx.S.cz.kaigan,3);
 for(const v of ['','-1','1.5','abc','1e3','9007199254740992']){
   input.value=v;assert.equal(c.actions.setNormalPlays(ctx),false);assert.equal(ctx.S.normalPlays,null);assert.ok(warning.textContent);
 }
 input.value='200';ctx.mode=-1;assert.equal(c.actions.setNormalPlays(ctx),false);
 ctx.mode=1;input.value='0';assert.ok(c.actions.setNormalPlays(ctx));assert.equal(ctx.S.normalPlays,0);assert.match(pages()[0],/data-glog-sum>0G/);
 input.value='200';assert.ok(c.actions.setNormalPlays(ctx));input.value='235';assert.ok(c.actions.setNormalPlays(ctx));
 assert.equal(ctx.S.normalPlays,235);assert.match(pages()[0],/data-glog-sum>235G/);
 assert.equal(c.actions.setNormalPlays(ctx),false);assert.ok(c.actions.clearNormalPlays(ctx));assert.equal(ctx.S.normalPlays,null);
 assert.equal(c.actions.clearNormalPlays(ctx),false);assert.deepEqual(Array.from(ctx.S.gameLog),[200,35]);
 assert.equal(ctx.S.cz.future.keep,1);assert.equal(ctx.S.marker.t,'keep');
 ctx.S.normalPlays='400';c.normalizeState(ctx.S);assert.equal(ctx.S.normalPlays,null);
});
test('バジリスクⅣ: 確認分のCZ・BT実測、未入力/0/過大/不明の境界、カード・コピー一致',()=>{
 const {ctx,pages,c}=env('basilisk4');const summary=()=>pages()[0].match(/data-observation-summary>(.*?)<\/div>/)[1];
 ctx.S.cz.kaigan=2;ctx.S.cz.hagen=1;ctx.S.bt.direct=1;ctx.S.bt.hagen=1;ctx.S.other.return=7;
 assert.match(summary(),/通常CZ 3回 ／ 実測 —<br>新規BT 2回 ／ 実測 —/);
 ctx.S.normalPlays=1000;
 assert.match(summary(),/通常CZ 3回 ／ 実測 1\/333.3<br>新規BT 2回 ／ 実測 1\/500.0/);
 assert.match(c.compactTemplate(ctx),/通常プレイ数 1000G／通常CZ 3回（実測 1\/333.3）／新規BT 2回（実測 1\/500.0）/);
 assert.deepEqual(Array.from(c.card.bottom(ctx).columns[1].items,r=>r.text),['通常プレイ数 1000G','CZ実測 1/333.3','BT実測 1/500.0']);
 ctx.S.other.postBtCz=1;assert.match(summary(),/通常CZ 3回 ／ 実測 —<br>新規BT 2回 ／ 実測 1\/500.0/);
 ctx.S.other.postBtCz=0;ctx.S.other.unclear=1;assert.match(summary(),/通常CZ 3回 ／ 実測 —<br>新規BT 2回 ／ 実測 —/);
 ctx.S.other.unclear=0;ctx.S.normalPlays=0;assert.doesNotMatch(summary(),/1\/\d/);
 ctx.S.normalPlays=2;assert.match(summary(),/通常CZ 3回 ／ 実測 —<br>新規BT 2回 ／ 実測 1\/1.0/);
 ctx.S.normalPlays=1000;ctx.S.cz.kaigan=0;ctx.S.cz.hagen=0;assert.match(summary(),/通常CZ 0回 ／ 実測 —/);
});
test('三機種の利用者向け文言、追補・既存保存キーの維持',()=>{
 for(const id of ids){
  const {pages}=env(id);const text=pages().slice(0,3).join('')+read(id+'-test-guide.html');
  assert.doesNotMatch(text,/設定別％|推測に使いません|採用しません|加点や確定・除外|独立した証拠/);
 }
 const b=env('bluereflection');
 for(const page of [b.pages()[1],b.pages()[2],read('bluereflection-test-guide.html')]){
  assert.match(page,/奇・偶/);assert.match(page,/黒/);assert.match(page,/青/);assert.match(page,/赤/);assert.match(page,/次回CZ期待大/);
 }
 const m=env('majotoyaju');
 assert.equal(m.ctx.S.bonusFrame.none,0);m.ctx.S.bonusFrame.none=1;
 assert.match(m.c.template(m.ctx),/枠なし ×1/);assert.match(m.pages()[1],/まだ記録なし/);
 assert.match(m.pages()[2],/AT（ST）初当り/);
 assert.doesNotMatch(m.pages()[0],/上位CZ/);
});

test('バジリスクⅣ：ナナちゃん形式・当選と非当選の分母・別集計',()=>{
 const {ctx,c,pages}=env('basilisk4');
 assert.equal(c.nanaCollab,true);
 const empty=c.template(ctx);
 assert.match(empty,/^バジリスク4 設定判別テンプレート/);
 assert.match(empty,/通常巻物　▶︎ 0\/0 ・通常強ﾍﾞﾙ   ▶︎ 0\/0/);
 assert.match(empty,/↪︎Bは全設定共通50％/);
 assert.match(empty,/弦之介.朧▶︎ 0回\n/);
 ctx.S.nanaRole.scroll=7;ctx.S.nanaCz.normalScrollHit=1;ctx.S.nanaCz.normalScrollMiss=2;
 ctx.S.nanaCz.unknown=4;ctx.S.nanaBt.normalWeakHit=1;ctx.S.nanaBt.highWeakMiss=3;
 ctx.S.cz.kaigan=2;ctx.S.cz.hagen=3;ctx.S.nanaEnd.hawk=5;
 const out=c.template(ctx);
 assert.match(out,/通常巻物　▶︎ 1\/3/);assert.doesNotMatch(out,/巻物▶︎ 7回/);
 assert.match(out,/謎当たり▶︎ 4回/);assert.match(out,/通常 弱ﾚｱ▶︎ 1\/1/);assert.match(out,/高確 弱ﾚｱ▶︎ 0\/3/);
 assert.match(out,/開眼ﾁｬﾚﾝｼﾞ▶︎ 2回/);assert.match(out,/破幻ﾁｬﾚﾝｼﾞ▶︎ 3回/);assert.match(out,/鷹\(赤枠\) ▶︎ 5回/);
 assert.match(pages()[0],/通常CZ 5回.*新規BT 0回/);
 assert.match(pages()[1],/まだ記録なし/);
 ctx.S.nanaCz.normalScrollMiss=-2;c.normalizeState(ctx.S);
 assert.match(c.template(ctx),/通常巻物　▶︎ 1\/1/);
 const legacy=c.normalizeState({cz:{kaigan:9},gameLog:[12],normalPlays:100,img:'example',iconChoice:'default'});
 assert.equal(legacy.cz.kaigan,9);assert.equal(legacy.normalPlays,100);assert.equal(legacy.img,'example');assert.equal(legacy.iconChoice,'default');
 assert.equal(legacy.nanaCz.normalScrollHit,0);
});

test('バジリスクⅣ：小役の任意出力・初期原文・プレートの表示条件',()=>{
 const {ctx,c,pages,prefs,textField,toggleRoles}=env('basilisk4');
 assert.equal(c.template(ctx)+'\n',read('tests/fixtures/basilisk4-nana-default.txt'));
 assert.match(pages()[3],/<card\/>/);
 assert.doesNotMatch(c.template(ctx),/■ユニバプレート/);
 ctx.S.nanaRole.scroll=7;
 const before=structuredClone(ctx.S), detail=JSON.stringify(c.card.detail(ctx));
 toggleRoles(true);
 assert.match(textField.value,/通常 .*→AT\nチャンスベル▶︎ 0回\n巻物▶︎ 7回\n弱チェリー▶︎ 0回\n強チェリー▶︎ 0回\n強ベル▶︎ 0回\n\n-/);
 assert.deepEqual(ctx.S,before);assert.equal(JSON.stringify(c.card.detail(ctx)),detail);
 assert.deepEqual([...prefs.values()],['1']);
 ctx.S=structuredClone(c.defaults); // 共通エンジンによる記録リセット相当
 assert.match(c.template(ctx),/巻物▶︎ 0回/);
 ctx.S=before; // 記録のみ復元
 assert.match(c.template(ctx),/巻物▶︎ 7回/);
 toggleRoles(false);assert.doesNotMatch(textField.value,/巻物▶︎ 7回/);
 ctx.S.plate.gold=1;ctx.S.plate.copper=2;
 assert.match(c.template(ctx),/弦之介.朧▶︎ 0回\n\n■ユニバプレート▶︎ 金×1・銅×2（設定4以上濃厚）\n\nby slot-tools.jp/);
 ctx.S.plate.rainbow=1;
 assert.match(c.template(ctx),/■ユニバプレート▶︎ レインボー×1・金×1・銅×2（設定6濃厚）/);
 assert.equal(c.template(ctx).match(/■ユニバプレート/g).length,1);
});
