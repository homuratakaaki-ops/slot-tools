const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {webcrypto}=require('node:crypto');
const path=require('node:path');
const read=p=>readFileSync(path.join(__dirname,'..',p),'utf8');
const oldKey='banchobd-checker-v3-review';
function setup(old){
  const fields=new Map();
  const document={
    addEventListener(){}, querySelectorAll:()=>[],
    getElementById(id){return fields.get(id)||null;}
  };
  const window={crypto:webcrypto,localStorage:{getItem:key=>key===oldKey?old:null}};
  const context={window,document,MutationObserver:class {observe(){}},structuredClone};
  runInNewContext(read('checker-data/banchobd-test.js'),context);
  const r1=window.CheckerConfigs.banchobd;
  runInNewContext(read('js/banchobd-v04.js'),context);
  const config=window.CheckerConfigs.banchobd;
  const S=structuredClone(config.defaults);
  const set=(values)=>{fields.clear();for(const [key,val] of Object.entries(values))fields.set('b4-'+key,{value:String(val),textContent:''});};
  const play=(values={})=>{
    set({finish:'at',cz:'none',route:'direct',scope:'usual',g:10,from:'',to:'',...values});
    return config.actions.b4Play({S});
  };
  return {config,r1,S,set,play,tpl:()=>config.template({S})};
}
test('空のなな様テンプレは原文と一字ずつ一致、従来形式も残す',()=>{
  const {config,S,tpl}=setup();
  assert.equal(tpl(),read('tests/fixtures/banchobd-nana-original.txt'));
  assert.equal(config.nanaCollab,true);
  assert.notEqual(config.storageKey,oldKey);
  assert.match(config.compactTemplate({S}),/^設定判別メモ/);
});
test('300ptの観測・訂正は分母1回、AT初当たりの分母は通常Gのみ',()=>{
  const {config,S,set,play,tpl}=setup();
  assert.equal(play({finish:'cz',cz:'challenge',czresult:'failure',czcolor:'green',g:95,'pt-300':'miss'}),'まとめて記録しました');
  const id=S.banEvents[0].id;
  config.actions.b4Edit({S},{id});
  assert.equal(play({finish:'at',route:'cz',cz:'challenge',czcolor:'green',g:95,'pt-300':'hit'}),'記録を訂正しました');
  assert.equal(S.banEvents[0].id,id);
  assert.equal(S.banEvents.length,1);
  assert.match(tpl(),/300pt▶︎ 1\/1/);
  assert.match(tpl(),/■AT初当たり▶︎ 1\/95/);
  assert.match(tpl(),/🟢▶︎ 1\/1/);
  assert.equal(play({g:-1}),false);
  assert.equal(S.banEvents.length,1);
});
test('引き戻しの成功と見届けた失敗だけ集計し、直撃・初当たりには二重計上しない',()=>{
  const {config,S,set,play,tpl}=setup();
  play();
  const id=S.banEvents[0].id;
  set({check:'unknown'});config.actions.b4Detail({S},{id,kind:'returnCheck'});
  assert.match(tpl(),/■AT引き戻し▶︎ 0\/0/);
  play({finish:'return',g:40});
  assert.match(tpl(),/■AT引き戻し▶︎ 1\/1/);
  assert.match(tpl(),/■AT直撃🌈  ▶︎ 1回/);
  assert.match(tpl(),/■AT初当たり▶︎ 1\/50/);
  const id2=S.banEvents.find(e=>e.finish==='return').id;
  set({check:'no'});config.actions.b4Detail({S},{id:id2,kind:'returnCheck'});
  assert.match(tpl(),/■AT引き戻し▶︎ 1\/2/);
  assert.equal(play({finish:'return',g:55}),false);
});
test('伍王像、CCC、金パネル、上位AT鏡、絶拳：対象と対象外を分離',()=>{
  const {config,S,set,play,tpl}=setup();
  play();
  const id=S.banEvents[0].id;
  function detail(kind,data){set(data);return config.actions.b4Detail({S},{id,kind});}
  detail('level',{level:3,levelres:'success'});detail('level',{level:3,levelres:'failure'});
  detail('level',{level:3,levelres:'pending'});detail('level',{level:5,levelres:'pending'});
  detail('ccc',{ccc:'yes'});
  assert.equal(detail('ccc',{ccc:'yes'}),false);
  detail('gold',{charge:'shodo',gold:'yes'});detail('gold',{charge:'shodo',gold:'unknown'});
  detail('gold',{charge:'robo',gold:'no'});
  detail('match',{round:1,vs:'kagami'});detail('match',{round:2,vs:'kagami'});
  detail('match',{round:3,vs:'strong'});detail('match',{round:'',vs:'kagami'});
  assert.equal(detail('match',{round:2,vs:'strong'}),false);
  detail('impact',{});
  for(const token of ['ﾚﾍﾞﾙ③▶︎ 1/2回','ﾚﾍﾞﾙ⑤▶︎ 1回','500枚▶︎ 1/1','書道▶︎ 1/1・ﾛﾎﾞｺﾝ▶︎ 0/1','鏡対決選択率▶︎ 1/2','絶拳ｲﾝﾊﾟｸﾄ▶︎ 1回'])assert.ok(tpl().includes(token),token);
});
test('示唆は単発入力、写真の値は履歴だけ、既存の設定濃厚カウントを変えない',()=>{
  const {config,S,set,play,tpl}=setup();
  play();const id=S.banEvents[0].id;
  set({end:'lightning'});config.actions.b4Detail({S},{id,kind:'end'});
  set({cardg:50,cardpt:322});config.actions.b4Quick({S},{kind:'card',value:'kongou'});
  set({photo:'machiko',frame:'red'});config.actions.b4Quick({S},{kind:'photo'});
  assert.match(tpl(),/剛鉄  ▶︎ 1回/);
  assert.match(tpl(),/稲妻\(256pt or戻し\)▶︎ 1回/);
  assert.doesNotMatch(tpl(),/マチ子|322/);
  assert.deepEqual([...config.card.blocks({S}).at(-1)],['確定演出','計0回']);
  assert.equal(S.banEvents.length,4);
  assert.equal(config.actions.b4Delete({S},{id}),false);
});
test('旧版を読み込んでも二重加算せず、不明な旧データは警告',()=>{
  const legacy=JSON.stringify({gameLog:[150],counts:{at:1,returnAt:1},pointObservations:[{scope:'usual',pt:300,result:'pending'}],future:true});
  const {config,S,tpl,play}=setup(legacy);
  play({finish:'stop',g:50,cz:'none'});
  assert.equal(config.actions.b4Import({S}),'r1の記録を読み込みました');
  assert.equal(config.actions.b4Import({S}),false);
  assert.equal(S.banImported.warning,true);
  assert.match(tpl(),/初当たり▶︎ 1\/200/);
  assert.match(tpl(),/300pt▶︎ 0\/1/);
  assert.match(tpl(),/引き戻し▶︎ 1\/1/);
  assert.equal(S.banEvents.length,1);
  assert.equal(config.normalizeState(structuredClone(S)).banEvents.length,1);
});

test('途中のATを削除・訂正しても「引き戻しなし」の直後に引き戻しを作れない',()=>{
  const {config,S,set,play,tpl}=setup();
  play({g:100});
  const at1=S.banEvents[0].id;
  set({check:'no'});
  assert.equal(config.actions.b4Detail({S},{id:at1,kind:'returnCheck'}),'AT詳細を記録しました');
  play({g:50});
  const at2=S.banEvents.at(-1).id;
  play({finish:'return',g:30});
  const before=JSON.stringify(S.banEvents);
  const beforeTemplate=tpl();
  assert.match(beforeTemplate,/■AT引き戻し▶︎ 1\/2/);
  assert.equal(config.actions.b4Delete({S},{id:at2}),false);
  assert.equal(JSON.stringify(S.banEvents),before);
  assert.equal(tpl(),beforeTemplate);
  for(const [finish,cz] of [['stop','none'],['cz','challenge']]){
    config.actions.b4Edit({S},{id:at2});
    assert.equal(play({finish,cz,g:50,czresult:'failure'}),false);
    assert.equal(JSON.stringify(S.banEvents),before);
    assert.equal(tpl(),beforeTemplate);
  }
  set({check:'no'});
  assert.equal(config.actions.b4Detail({S},{id:at2,kind:'returnCheck'}),false);
  assert.equal(JSON.stringify(S.banEvents),before);
});

test('引き戻し当選までの通常30Gを初当たり分母に含める：100G＋30G＝1/130',()=>{
  const {S,play,tpl}=setup();
  play({g:100});
  play({finish:'return',g:30});
  assert.equal(S.banEvents.length,2);
  assert.match(tpl(),/■AT初当たり▶︎ 1\/130/);
  assert.match(tpl(),/■AT引き戻し▶︎ 1\/1/);
});
