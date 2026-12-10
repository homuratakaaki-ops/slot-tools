import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(new URL(p,new URL('../',import.meta.url)),'utf8');
const load=source=>{const x={window:{}};vm.runInNewContext(source,x);return x.window.CheckerConfigs.mhsunbreak;};
const config=load(read('checker-data/mhsunbreak.js'));
const clone=x=>JSON.parse(JSON.stringify(x));
// 10/22 設定別解析の反映で足したキー。旧版との比較では、値を確かめてから外す
const ADDED_1022=['cycleD','cycleBz','cycleFuku','czTenjo','rareBzBase'];
const dropAdded=S=>{const c=JSON.parse(JSON.stringify(S));if(c&&typeof c==='object'){for(const k of ADDED_1022)delete c[k];if('kareCut' in c){assert.equal(JSON.stringify(c.kareCut),'{"entalion":0}','kareCut は0');delete c.kareCut;}}return c;};
// 11/6 追加解析で足した「狩れカットイン」：記録 kareCut（上の dropAdded で外す）・テンプレ「6確」の後の2行・詳細カードの最後の1項目。
// 旧版や原文と比べるこの検査では、0であることを確かめてから外す（足した形そのものは tests/addl-1106b.verify.mjs が見る）。
const KARE_TPL='■狩れカットイン\nｴﾝﾀﾗｲｵﾝ▶︎ 0回\n\n';
const dropKareTpl=t=>{assert.ok(t.includes('回\n\n'+KARE_TPL+'■エンディング'),'6確の後に狩れカットインの2行');return t.replace(KARE_TPL,'');};
const dropKareDetail=d=>{const c=JSON.parse(JSON.stringify(d)),last=c.at(-1);assert.equal(last.title,'盟勇クエスト討伐3G目の狩れカットイン');assert.equal(JSON.stringify(last.items.map(x=>x.value)),'[0]');c.pop();return c;};
// 新キーの無いデータを読んだとき：周期3種は0、天井0、控えは読み込み時点のレア役BZ当選数
const checkAdded=S=>{for(const k of ['cycleD','cycleBz','cycleFuku'])assert.equal(JSON.stringify(S[k]),'{"c1":0,"c2":0,"c3":0,"c4":0,"c5":0}',k);assert.equal(S.czTenjo,0);assert.equal(S.rareBzBase,Object.entries(S.bz).filter(([k])=>k.endsWith('N')).reduce((a,[,v])=>a+v,0),'rareBzBase');};

const ids=Object.keys(config.defaults.bzBase.questN1);
const ctx=(S,mode=1)=>({S,mode,pct:(n,d)=>n+'/'+d+' '+(d?Math.round(n/d*100)+'%':'—'),nanaCreditText:()=> 'ﾃﾝﾌﾟﾚ:鈴白なな様 @nana_szsr'});
const html=(S,mode=1)=>config.pages(ctx(S,mode),()=> '')[2]();
const sectionByTitle=(S,title)=>{
  const secs=[...html(S).matchAll(/<section class="sec">([\s\S]*?)<\/section>/g)].map(m=>m[1]);
  const hit=secs.find(s=>{const m=s.match(/class="sec-h">([^<]*)/);return m&&m[1].trim()===title;});
  if(!hit)throw new Error('section not found: '+title);
  return hit;
};
// 集計は「集計」の中の1表。③の行から 1回目／2回目以降／合算 を読む
const sumRow=(S,index)=>{
  const rows=html(S).split('<div class="sum-row"').slice(1);
  return [...rows[index].matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map(m=>m[1]).slice(1);
};
const t3=S=>sumRow(S,2);
// Exercise the paths declared by the generated button; production clicks are
// covered separately by new-1005-four-machines.browser.mjs.
function tap(S,key,id,success){
  S.atLog.sessions.at(-1).start={known:false};
  const nKey=key==='bzT1'?'questN1':'questN2';
  const paths=key+'.'+id+(success?','+nKey+'.'+id:'');
  // 画面の手順どおり：計上先を選ぶ → テーブルを選ぶ → 結果を押す
  config.actions.bzGroup(ctx(S),{d:key});
  config.actions.bzPick(ctx(S),{q:id});
  // bzPick は押すたびに入／切が変わる。切れていたらもう一度押す
  if(!/data-action="bzQuest"/.test(html(S)))config.actions.bzPick(ctx(S),{q:id});
  const button=[...html(S).matchAll(/<button\b[^>]*>/g)].map(m=>m[0]).find(b=>b.includes('data-action="'+(success?'bzQuest':'bzFailure')+'"')&&b.includes('data-q="'+id+'"')&&b.includes('data-r="'+(success?'win':'miss')+'"'));
  assert.ok(button,paths);
  assert.ok(button.includes('data-d="'+key+'"'),paths+' の計上先: '+button);
  assert.doesNotMatch(button,/disabled/);
  const d=button.match(/data-d="([^"]+)"/)[1],q=button.match(/data-q="([^"]+)"/)[1];
  assert.notEqual(config.actions.bzQuest(ctx(S),{d,q,r:success?'win':'miss'}),false);
}
let count=0;
function test(name,fn){fn();count++;console.log('PASS '+name);}

test('group independence and read-only seven-row aggregate',()=>{
  const S=clone(config.defaults);tap(S,'bzT1','t3',true);tap(S,'bzT1','t3',false);
  assert.deepEqual([config.totals(S).questN1.t3,config.totals(S).bzT1.t3,config.totals(S).questN2.t3,config.totals(S).bzT2.t3],[1,2,0,0]);
  assert.deepEqual(t3(S),['1/2','0/0','1/2 50%']);
  tap(S,'bzT2','t3',true);
  assert.deepEqual(t3(S),['1/2','1/1','2/3 67%']);
  config.actions.bzPick(ctx(S),{q:'t3'});
  const page=html(S);
  assert.equal((page.match(/class="sum-row"/g)||[]).length,7);
  // 加算モードでは集計に入力ボタンを置かない（入力は「BZを記録」の1組だけ）
  assert.equal((page.match(/class="crow quest-row"/g)||[]).length,0);
  assert.equal((page.match(/data-action="(?:bzQuest|bzFailure)"/g)||[]).length,2);
  assert.ok(page.includes('テンプレに出る成功率は合算（1回目＋2回目以降）です。'));
  // 減算モードにすると、グループ別の訂正ボタンが集計の中に出る
  const minus=html(S,-1);
  assert.equal((minus.match(/class="crow quest-row"/g)||[]).length,14);
  assert.equal((minus.match(/data-action="bzQuest"/g)||[]).length,26);
});
test('one success changes only three AT log paths',()=>{
  const S=clone(config.defaults);S.atLog.sessions[0].start={known:false};
  const before=clone(S);config.actions.bzQuest(ctx(S),{d:'bzT1',q:'t3',r:'win'});
  function diff(a,b,p=''){return Object.keys({...a,...b}).flatMap(k=>{
    const path=p?p+'.'+k:k;
    if(JSON.stringify(a[k])===JSON.stringify(b[k]))return [];
    return a[k]&&b[k]&&typeof a[k]==='object'&&typeof b[k]==='object'?diff(a[k],b[k],path):[path];
  });}
  const paths=diff(before,S).sort();
  console.log('Measured success delta paths: '+paths.join(', '));
  assert.deepEqual(paths,['atLog.sessions.0.closed','atLog.sessions.0.events.0','atLog.sessions.1']);
});
test('per-group clamp and minus failure guard',()=>{
  const S=clone(config.defaults);
  for(const id of ids){S.bzBase.bzT1[id]=2;S.bzBase.bzT2[id]=3;S.bzBase.questN1[id]=9;S.bzBase.questN2[id]=9;}
  config.normalizeState(S);
  for(const id of ids){assert.equal(config.totals(S).questN1[id],2);assert.equal(config.totals(S).questN2[id],3);}
  S.bzBase.bzT2.t3=4;
  // 減算モードの訂正ボタンは「集計」の中にある
  const buttons=[...html(S,-1).matchAll(/<button\b[^>]*>/g)].map(m=>m[0]);
  const failure=key=>buttons.find(b=>b.includes('data-d="'+key+'"')&&b.includes('data-q="t3"')&&b.includes('data-r="miss"'));
  assert.match(failure('bzT1'),/ disabled aria-disabled="true"/);
  assert.doesNotMatch(failure('bzT2'),/disabled/);
});
test('legacy icon migration counts seven tables, skips three and is idempotent',()=>{
  const first=['qBlue','qYellow','rai','sel','oro','teo','rush','gold','blaze','unknown'];
  const oldIds=['blue','yellow','raizex','serregios','oromidro','teo','at'];
  const src=clone(config.defaults);delete src.bzBase;
  for(const key of ['bzT1','bzT2','questN1','questN2'])src[key]=Object.fromEntries(oldIds.map(id=>[id,99]));
  src.questN={blue:99};src.iconPending=['rai'];
  src.iconLog=first.map((icon,i)=>({icons:[icon],group:i%2?'bzT2':'bzT1',result:i%2?'win':'miss',quest:i===4?'at':'blue'}));
  for(const direct of [false,true]){
    const input=clone(src);
    const out=direct?config.normalizeState(input):config.normalizeState({...clone(config.defaults),...input},input);
    for(const key of ['bzT1','bzT2','questN1','questN2'])assert.deepEqual(Object.keys(config.totals(out)[key]),ids);
    ids.forEach((id,i)=>{
      const group=i%2?'bzT2':'bzT1',other=i%2?'bzT1':'bzT2',nKey=i%2?'questN2':'questN1';
      assert.equal(config.totals(out)[group][id],1);assert.equal(config.totals(out)[other][id],0);
      assert.equal(config.totals(out)[nKey][id],i%2||i===4||i===6?1:0);
      assert.equal(config.totals(out)[i%2?'questN1':'questN2'][id],0);
    });
    assert.equal(Object.values(config.totals(out).bzT1).concat(Object.values(config.totals(out).bzT2)).reduce((a,b)=>a+b,0),7);
    for(const key of ['iconLog','iconPending','questN'])assert.ok(!Object.hasOwn(out,key));
    assert.deepEqual(clone(config.normalizeState(clone(out))),clone(out));
  }
  const invalid=clone(config.defaults);
  invalid.iconLog=[{icons:['rai'],group:'invalid',result:'win'},null,{icons:[],group:'bzT1'}];
  // defaults には atLog.schemaVersion が無い（追加記録 v01 §3.1.2 で正規化時に足す版数のため）
  const withSchema=clone(config.defaults);withSchema.atLog.schemaVersion=2;
  assert.deepEqual(clone(config.normalizeState(invalid)),withSchema);
  console.log('Migration fixture: qBlue/qYellow/rai/sel/oro/teo/rush = 1 each (7); gold/blaze/unknown = skipped (3), table indeterminate');
});
test('template buffers equal 006e842 for zero and all table rows',()=>{
  const old=load(execFileSync('git',['-c','safe.directory='+root.replace(/[\\/]$/,''),'show','006e842:checker-data/mhsunbreak.js'],{encoding:'utf8',cwd:root}));
  for(const filled of [false,true]){
    const S=clone(config.defaults),previous=clone(old.defaults);
    if(filled)ids.forEach((id,i)=>{
      const oldId=Object.keys(old.defaults.bzT1)[i];
      S.bzBase.bzT1[id]=previous.bzT1[oldId]=i+2;S.bzBase.bzT2[id]=previous.bzT2[oldId]=i+3;
      S.bzBase.questN1[id]=i+1;S.bzBase.questN2[id]=2;previous.questN[oldId]=i+3;
    });
    assert.deepEqual(Buffer.from(dropKareTpl(config.template(ctx(S)))),Buffer.from(old.template(ctx(previous))));
  }
});
test('all checker headers omit UI version labels and use the ・ separator',()=>{
  const files=fs.readdirSync(root).filter(p=>p.endsWith('-checker.html')&&!p.endsWith('-test-checker.html'));
  // banchobd-checker.html・banchobd-simple-checker.html は共通エンジン（checker-engine.js）を使わない独自画面で、ヘッダーの構成が違うため対象外（2026-12-10）。
  files.splice(0,files.length,...files.filter(p=>!['banchobd-checker.html','banchobd-simple-checker.html'].includes(p)));
  assert.ok(files.length>=36);
  for(const file of files){
    const headers=[...read(file).matchAll(/<header\b[^>]*>([\s\S]*?)<\/header>/g)];
    assert.ok(headers.length,file);
    const headerText=headers.map(([,header])=>header).join('');
    assert.equal(headerText.split('<small>SETTING CHECKER ・ slot-tools.jp</small>').length-1,1,file);
    assert.equal(headerText.split('SETTING CHECKER — slot-tools.jp').length-1,0,file);
    for(const [,header] of headers)assert.doesNotMatch(header,/\bUI\s/,file);
  }
});
test('f48130f template differs only by removed memo heading; card JSON identical',()=>{
  const old=load(execFileSync('git',['-c','safe.directory='+root.replace(/[\\/]$/,''),'show','f48130f:checker-data/mhsunbreak.js'],{encoding:'utf8',cwd:root}));
  const card=(c,S)=>Object.fromEntries(Object.entries(c.card).map(([k,v])=>[k,typeof v==='function'?v(ctx(S)):v]));
  for(const filled of [false,true]){
    const S=clone(config.defaults);
    if(filled){
      S.hits=[100,200,300,400];
      for(const key of (config.mergeKeys||[]).filter(k=>k!=='bzBase'&&!ADDED_1022.includes(k)&&k!=='kareCut'))if(S[key]&&typeof S[key]==='object')Object.keys(S[key]).forEach((id,i)=>{S[key][id]=i+2;});
      // 旧データを読んだ直後と同じ控え（それまでのレア役BZは旧記録に含まれている扱い）
      S.rareBzBase=Object.entries(S.bz).filter(([k])=>k.endsWith('N')).reduce((a,[,v])=>a+v,0);
      ids.forEach((quest,i)=>{
        S.bzBase.bzT1[quest]=i+2;S.bzBase.bzT2[quest]=i+3;S.bzBase.questN1[quest]=1;S.bzBase.questN2[quest]=2;
      });
    }
    const previous=clone(S);
    for(const key of ['bzT1','bzT2','questN1','questN2'])previous[key]=Object.fromEntries(Object.keys(old.defaults[key]).map((id,i)=>[id,config.totals(S)[key][ids[i]]]));
    for(const key of ['template','compactTemplate'])assert.deepEqual(Buffer.from(dropKareTpl(config[key](ctx(clone(S))))),Buffer.from(old[key](ctx(clone(previous))).replace('■BZ配列メモ\n\n','')));
    const now=card(config,clone(S));now.detail=dropKareDetail(now.detail);
    assert.equal(JSON.stringify(now),JSON.stringify(card(old,clone(previous))));
  }
});
console.log(`PASS mhsunbreak BZ groups: ${count} checks`);
