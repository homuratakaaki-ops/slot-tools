import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const window={};
const warning={textContent:''}, field={value:'',setAttribute(){}};
const document={getElementById:id=>id==='gameLogIn'?field:warning};
vm.runInNewContext(read('checker-data/assaultlily-test.js'),{window,document});
const cfg=window.CheckerConfigs.assaultlily;
const newCtx=()=>({S:structuredClone(cfg.defaults),crow:(key,label)=>key+' '+label});
test('通常CZ・ボーナス・RUSH経路・SUPER復帰を分離、合算推測なし',()=>{
  const ctx=newCtx();
  const pages=cfg.pages(ctx,()=>null);
  assert.match(pages[0](),/シュッツエンゲルCZ/);
  assert.match(pages[0](),/ボスヒュージ襲来.*通常時のCZに含めません/);
  assert.match(pages[1](),/設定ごとの対応.*現在掲載していません/);
  assert.match(pages[2](),/初当り合算＝ボーナス＋アサルトリリィRUSH/);
  assert.equal((pages[2]().match(/<td>[^<]+<\/td>/g)||[]).length,18);
  ctx.S.cz.riri=1;ctx.S.bonus.bouquet=1;ctx.S.rush.bonus=1;ctx.S.superRush.return=1;
  const tpl=cfg.template(ctx);
  assert.match(tpl,/通常CZ 1回／ボーナス 1回／RUSH突入 1回/);
  assert.match(tpl,/RUSH SUPER復帰 ×1/);
  assert.doesNotMatch(tpl,/1\/\d|初当り合算/);
});
test('通常Gの不正値は通知のみ、妥当値と取消を処理',()=>{
  const ctx=newCtx();
  for(const value of ['','0','-1','0.5']){
    field.value=value;assert.equal(cfg.actions.addGameLog(ctx),false);
    assert.match(warning.textContent,/1以上の整数/);
    assert.equal(ctx.S.gameLog.length,0);
  }
  field.value='123';assert.match(cfg.actions.addGameLog(ctx),/123G/);
  assert.equal(ctx.S.gameLog[0],123);cfg.actions.popGameLog(ctx);assert.equal(ctx.S.gameLog.length,0);
});
test('検索除外・導線なし・保存キーの分離',()=>{
  assert.equal(cfg.storageKey,'assaultlily-checker-v1-test');
  for(const path of ['assaultlily-test-checker.html','assaultlily-test-guide.html']){
    assert.match(read(path),/name="robots" content="noindex,nofollow"/);
    assert.doesNotMatch(read(path),/gtag|googletagmanager|adsbygoogle/);
  }
  for(const path of ['index.html','checkers.html','sitemap.xml'])assert.doesNotMatch(read(path),/assaultlily-test-/);
});
test('天上ノ庭経由を通常CZの途中昇格・失敗やCZ経由と混ぜない',()=>{
  const ctx=newCtx(),[input,,ref]=cfg.pages(ctx,()=>null);
  assert.match(input(),/最初に入ったCZだけ数えます/);
  assert.match(input(),/天上ノ庭チャレンジは通常CZに足しません/);
  assert.match(ref(),/その時点を追加0回/);
  assert.match(ref(),/追加1回は青エフェクトの白7/);
  delete ctx.S.rush.garden;
  ctx.S.rush.direct=2;
  cfg.normalizeState(ctx.S);
  assert.equal(ctx.S.rush.garden,0);
  assert.equal(ctx.S.rush.direct,2);
  ctx.S.cz.riri=1;
  ctx.S.rush.garden=1;
  const tpl=cfg.template(ctx);
  assert.match(tpl,/通常CZ 1回／ボーナス 0回／RUSH突入 3回/);
  assert.match(tpl,/天上ノ庭経由 ×1/);
  assert.doesNotMatch(tpl,/シュッツエンゲルCZ ×|CZ経由 ×/);
});
test('ブーケボーナスの表記を使わない（12/7 夢爽裁定）',()=>{
  const ctx=newCtx();ctx.S.bonus.bouquet=2;
  const out=cfg.pages(ctx,()=>null).slice(0,3).map(f=>f()).join('')+cfg.template(ctx)+read('assaultlily-test-guide.html');
  assert.doesNotMatch(out,/ブーケ/);
  assert.match(cfg.template(ctx),/ボーナス ×2/);
  assert.equal(cfg.defaults.bonus.bouquet,0);
});
