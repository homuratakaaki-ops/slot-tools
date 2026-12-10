import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const window={};
const warning={textContent:''}, field={value:'',setAttribute(){}};
const document={getElementById:id=>id==='gameLogIn'?field:warning};
vm.runInNewContext(read('checker-data/assaultlily.js'),{window,document});
const cfg=window.CheckerConfigs.assaultlily;
const newCtx=()=>({S:structuredClone(cfg.defaults),crow:(key,label)=>key+' '+label});
test('通常CZ・ボーナス・RUSH経路・SUPER復帰を分離、合算推測なし',()=>{
  const ctx=newCtx();
  const pages=cfg.pages(ctx,()=>null);
  assert.match(pages[0](),/シュッツエンゲルCZ/);
  assert.match(pages[0](),/ボスヒュージ襲来.*通常時のCZに含めません/);
  assert.match(pages[1](),/エンディング中にレア役を引いたあとPUSH.*設定ごとの対応.*現在掲載していません/);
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
test('本番の保存キー',()=>{
  assert.equal(cfg.storageKey,'assaultlily-checker-v1');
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
  const out=cfg.pages(ctx,()=>null).slice(0,3).map(f=>f()).join('')+cfg.template(ctx)+read('assaultlily-guide.html');
  assert.doesNotMatch(out,/ブーケ/);
  assert.match(cfg.template(ctx),/ボーナス ×2/);
  assert.equal(cfg.defaults.bonus.bouquet,0);
});
test('示唆タブは開発トリビア039〜043を場面別の参照表示だけで出す（12/10）',()=>{
  const ctx=newCtx(),before=structuredClone(ctx.S);
  const html=cfg.pages(ctx,()=>null)[1]();
  const order=['AT終了時｜AT終了画面','AT中｜獲得枚数のover表示','ボーナス終了時｜ボーナス終了画面','通常時｜チケット（50Gごと）','通常時｜アイキャッチ','エンディング中｜レア役後のPUSH'];
  let at=-1;for(const t of order){const i=html.indexOf(t);assert.ok(i>at,t);at=i;}
  assert.match(html,/パターン10<\/th><td>設定6!\?/);
  assert.match(html,/246枚<\/th><td>設定2,4,6濃厚!\?/);
  assert.match(html,/黒<\/th><td>設定1否定！？/);
  assert.match(html,/赤ずきんエピソード/);
  assert.doesNotMatch(html,/data-k=|<button/,'入力欄を足さない');
  // ED中のPUSHはアイキャッチの表に混ぜない
  const eye=html.slice(html.indexOf('通常時｜アイキャッチ'),html.indexOf('エンディング中｜レア役後のPUSH'));
  assert.doesNotMatch(eye,/<tr><th scope="row">[^<]*PUSH/);
  assert.deepEqual(ctx.S,before,'表示で状態を変えない');
  const guide=read('assaultlily-guide.html');
  for(const t of ['パターン7</td><td>設定2以上!?','246枚</td><td>設定2,4,6濃厚!?','紫</td><td>残り100G以内！？','美鈴</td><td>次回確定ボーナス示唆','l-assaultlily/11006/'])assert.ok(guide.includes(t),t);
});
