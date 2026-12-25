import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import model from '../js/banchobd-v05-model.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const sandbox={window:{}};
vm.runInNewContext(read('checker-data/banchobd-simple.js'),sandbox);
const simple=sandbox.window.CheckerConfigs.banchobdSimple;
const fresh=()=>simple.normalizeState(structuredClone(simple.defaults));
const summary=S=>simple.card.bottom({S}).columns[0].items[0].text;
const card=key=>({form:{event:'card',card:key}});
const ranks={shatei:0,botan:0,mai:0,rival:0,todoroking:4,cheer:5,kongou:6};
test('番長カード7種を単独で記録したときの通常版と簡易型の濃厚表示',()=>{
  for(const [key,rank] of Object.entries(ranks)){
    const h=model.hintTotals([card(key)]);
    assert.equal(h.rank,rank,key);
    assert.equal(h.cards[key],1);
    const S=fresh();S.card[key]=1;
    assert.equal(summary(S),['設定濃厚 なし',null,null,null,'設定4以上濃厚','設定5以上濃厚','設定6濃厚'][rank],key);
  }
  for(const k of ['rock100','rabbit200','cliff300','togo1','togo2','togo3','unknown'])
    assert.equal(model.hintTotals([card(k)]).rank,0);
});
test('終了画面・ボイス・番長カードの最大段階を使い、削除後は残った示唆に戻る',()=>{
  const records=[{form:{event:'at',endScreen:'botan'}},{form:{event:'voice',voice:'copanda'}},card('cheer'),card('kongou')];
  const S=fresh();S.screen.botan=S.voice.copanda=S.card.cheer=S.card.kongou=1;
  for(const [rank,label,key] of [[6,'設定6濃厚','kongou'],[5,'設定5以上濃厚','cheer'],[4,'設定4以上濃厚',null]]){
    assert.equal(model.hintTotals(records).rank,rank);
    assert.equal(summary(S),label);
    if(key){records.pop();S.card[key]=0;}
  }
  S.voice.kongou=1;S.card.cheer=1;
  assert.equal(summary(S),'設定6濃厚');
  assert.equal(model.hintTotals([card('cheer'),{form:{event:'voice',voice:'kongou'}}]).rank,6);
});
test('通常版は参照を変えた画面JSのみ読込番号を更新し、未変更モデル・カードデータは同じ番号を維持する',()=>{
  const ui=read('js/banchobd-v05-ui.js');
  assert.ok(read('banchobd-checker.html').includes('banchobd-v05-ui.js?v=20261225-analysis-evening'));
  for(const [s,file] of [[ui,'banchobd-v05-model.mjs'],[ui,'banchobd-v05.mjs'],[read('js/banchobd-v05-model.mjs'),'banchobd-v05.mjs']])
    assert.ok(s.includes(file+'?v=20261222-card'),file);
});
