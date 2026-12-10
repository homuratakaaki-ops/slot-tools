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
test('示唆タブは開発トリビア039〜043を場面別に数える（12/11 夢爽裁定）',()=>{
  const ctx=newCtx();
  const html=cfg.pages(ctx,()=>null)[1]();
  const order=['確定演出','AT終了時｜AT終了画面','AT中｜獲得枚数のover表示','ボーナス終了時｜ボーナス終了画面','通常時｜チケット（50Gごと）','通常時｜アイキャッチ','エンディング中｜レア役後のPUSH'];
  let at=-1;for(const t of order){const i=html.indexOf(t);assert.ok(i>at,t);at=i;}
  const rowsOf=k=>[...html.matchAll(new RegExp(k+'\\.([a-z0-9]+) ','g'))].map(m=>m[1]);
  assert.deepEqual(rowsOf('atEnd'),['p1','p2','p3','p4','p5','p6','p7','p8','p9','p10']);
  assert.deepEqual(rowsOf('bonusEnd'),['a','b','c']);
  assert.deepEqual(rowsOf('over'),['o246','o456','o555','o666']);
  assert.deepEqual(rowsOf('ticket'),['other','black','rainbow']);
  assert.equal(rowsOf('eyecatch').length,10);
  // ED中のPUSHは入力にしない
  const ed=html.slice(html.indexOf('エンディング中｜レア役後のPUSH'));
  assert.doesNotMatch(ed,/\b[a-zA-Z]+\.[a-z0-9]+ /);
  // 既定値と保存キー
  for(const [k,n] of [['atEnd',10],['over',4],['bonusEnd',3],['ticket',3],['eyecatch',10]])assert.equal(Object.keys(cfg.defaults[k]).length,n,k);
  for(const k of ['atEnd','over','bonusEnd','ticket','eyecatch'])assert.ok(cfg.mergeKeys.includes(k),k);
  // 旧データ（示唆のキーなし）を読んでも0で補い、既存の回数は残す
  const old={gameLog:[100],cz:{riri:2},bonus:{bouquet:1},rush:{},superRush:{}};
  const S=cfg.normalizeState(structuredClone(old));
  assert.equal(S.cz.riri,2);assert.equal(S.atEnd.p10,0);assert.equal(S.ticket.black,0);
  // 確定演出：AT終了画面7〜10・over全4種・黒・虹（246・黒も入れる＝12/11 裁定）。それ以外は数えない
  const c=newCtx();
  for(const [k,id] of [['atEnd','p7'],['atEnd','p10'],['over','o246'],['over','o666'],['ticket','black'],['ticket','rainbow']])c.S[k][id]=1;
  for(const [k,id] of [['atEnd','p6'],['bonusEnd','c'],['ticket','other'],['eyecatch','misuzu']])c.S[k][id]=5;
  const tpl=cfg.template(c);
  assert.match(tpl,/確定演出 6回/);
  assert.match(tpl,/■AT終了時｜AT終了画面\nパターン6（高設定示唆（強）） ×5\nパターン7（設定2以上!\?） ×1\nパターン10（設定6!\?） ×1/);
  assert.match(tpl,/黒（設定1否定！？） ×1/);
  assert.equal(JSON.stringify(cfg.card.blocks({S:c.S}).at(-1)),JSON.stringify(['確定演出','6回']));
  assert.equal(cfg.card.blocks({S:c.S}).length,4);
  const hot=cfg.card.detail({S:c.S}).flatMap(g=>g.items).filter(i=>i.hot).map(i=>i.label);
  assert.equal(JSON.stringify(hot),JSON.stringify(['パターン7','パターン10','246枚','666枚','黒','虹']));
  assert.match(cfg.pages(c,()=>null)[1](),/data-al-certain>計 6回/);
  const guide=read('assaultlily-guide.html');
  for(const t of ['パターン7</td><td>設定2以上!?','246枚</td><td>設定2,4,6濃厚!?','紫</td><td>残り100G以内！？','美鈴</td><td>次回確定ボーナス示唆','l-assaultlily/11006/'])assert.ok(guide.includes(t),t);
});
