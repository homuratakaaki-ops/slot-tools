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
 const window={};
 vm.runInNewContext(read('checker-data/'+id+'-test.js'),{window,document:{getElementById:id=>id==='gameLogWarning'?warning:input}});
 const c=window.CheckerConfigs[id+'Test'];
 const ctx={S:structuredClone(c.defaults),mode:1,crow:(path,label,note,hot)=>[path,label,note,hot].join('|')};
 const pages=()=>c.pages(ctx,()=>'<card/>').map(p=>p());
 return {c,ctx,input,warning,pages};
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
  assert.match(h,new RegExp(id+'-test.js\\?v=20261219-test1'));
  assert.match(h,new RegExp(id+'-test-guide.html'));
  assert.match(g,new RegExp(id+'-test-checker.html'));
  assert.doesNotMatch(pages()[0],/1\/\d/);assert.doesNotMatch(c.template({S:c.defaults}),/1\/\d/);
 });
 test(id+' 通常G：不正値拒否、減算時追加禁止、取消、未知キー保持',()=>{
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
  for(const r of detail)assert.ok(c.template(ctx).includes(r.label+' ×1'),r.label);
  assert.match(pages()[1],/設定6濃厚/);
  assert.ok(c.card.blocks(ctx).length<=4);
 });
}
test('バジリスクⅣ: 開眼・破幻とBT初当り経路を別々に集計、復帰は除外',()=>{
 const {ctx,pages,c}=env('basilisk4');ctx.S.cz.kaigan=2;ctx.S.cz.hagen=1;ctx.S.bt.hagen=1;ctx.S.bt.direct=1;ctx.S.other.return=3;ctx.S.other.postBtCz=4;
 assert.match(pages()[0],/通常CZ 3回<br>新規BT 2回<br>BT復帰 3回/);
 ctx.S.plate.hanabi=1;assert.match(c.template(ctx),/設定5以上濃厚/);ctx.S.plate.rainbow=1;assert.match(c.template(ctx),/設定6濃厚/);
});
test('ブルリフ: 通常CZ＋確認直ATの合算。CZ経由・不明は二重算入しない',()=>{
 const {ctx,pages,c}=env('bluereflection');ctx.S.cz.crack=1;ctx.S.at.transform=1;ctx.S.at.replay=2;ctx.S.at.cz=1;ctx.S.at.unknown=1;ctx.S.other.charge=5;ctx.S.other.return=3;
 assert.match(pages()[0],/通常CZ 1回<br>初当り合算（確認分） 4回<br>新規AT 5回<br>リプレイ直撃 2回/);
 assert.match(c.template(ctx),/初当り合算（確認分） 4回/);ctx.S.message.yu=1;assert.match(pages()[1],/設定5以上濃厚/);
});
test('魔女と野獣: 新規STと上位抽選の失敗・復帰・昇格は分離。アンジェラの場面違い',()=>{
 const {ctx,pages,c}=env('majotoyaju');ctx.S.cz.witch=1;ctx.S.other.witchLose=1;ctx.S.st.normal=1;ctx.S.other.upgrade=2;ctx.S.other.return=3;
 assert.match(pages()[0],/通常CZ 0回<br>上位CZ 1回<br>新規ST 1回/);
 ctx.S.bonusEnd.angela=1;assert.match(c.template(ctx),/確定演出：設定5以上濃厚/);
 ctx.S.stEnd.angela=1;assert.match(c.template(ctx),/確定演出：設定6濃厚/);
 ctx.S.stEnd.angela=0;ctx.S.bonusFrame.gold=1;assert.match(c.template(ctx),/確定演出：設定5以上濃厚/);
 ctx.S.stFrame.gold=1;assert.match(c.template(ctx),/確定演出：設定6濃厚/);
});
