import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const source=read('checker-data/banchobd-simple.js'),sandbox={window:{}};
vm.runInNewContext(source,sandbox);
const c=sandbox.window.CheckerConfigs.banchobdSimple;
const fresh=()=>c.normalizeState(structuredClone(c.defaults));
const original=read('tests/fixtures/banchobd-nana-original.txt');
const pattern=/0\/0回|0\/0|0回/g;
test('59 replacements match original and every field in the specified order',()=>{
  assert.equal([...original.matchAll(pattern)].length,59);
  const S=fresh(),expected=[];let value=1;
  const count=path=>{const [k,id]=path.split('.');const v=value++;if(id)S[k][id]=v;else S[k]=v;return v;};
  const ratio=(k,a,b)=>{const win=count(k+'.'+a),lose=count(k+'.'+b);return win+'/'+(win+lose);};
  expected.push(count('at.total')+'/'+count('games'));
  const a=count('direct.banzone'),b=count('direct.special'),d=count('direct.unknown');expected.push((a+b+d)+'回(番番'+a+'/特殊'+b+'/不明'+d+')');
  expected.push(ratio('returnAt','success','failure'));
  for(const scope of ['Usual','Opening'])for(const pt of [50,100,200,300,400,500,600,700,800,900])expected.push(ratio('zone'+scope+pt,'hit','miss'));
  for(const id of ['copanda','mai','misao','kongou'])expected.push(count('voice.'+id)+'回');
  expected.push(count('cz.challenge')+'回');
  for(const id of ['White','Blue','Yellow','Green','Red','Rainbow'])expected.push(ratio('color'+id,'success','failure'));
  expected.push(count('cz.battle')+'回');
  for(const id of ['shatei','botan','mai','rival','todoroking','cheer','kongou'])expected.push(count('card.'+id)+'回');
  expected.push(ratio('ccc','yes','no'));
  for(const id of [1,2,3,4])expected.push(ratio('level'+id,'success','failure')+'回');
  expected.push(count('level5')+'回');
  for(const id of ['Shodo','Robo'])expected.push(ratio('gold'+id,'yes','no'));
  expected.push(ratio('match','kagami','strong'),count('impact')+'回');
  for(const id of ['day','evening','cheer','botan','maiBotan','misaoShizuku','lightning'])expected.push(count('screen.'+id)+'回');
  assert.equal(expected.length,59);let i=0;
  assert.equal(c.template({S}),original.replace(pattern,()=>expected[i++]));assert.equal(i,59);
});
test('zero template matches fixture byte for byte and compact uses same function',()=>{
  assert.equal(c.template({S:fresh()}),original);assert.equal(c.compactTemplate,c.template);
  assert.equal(source.match(/  const ORIGINAL=.*?;\n/)[0],read('js/banchobd-v05-model.mjs').match(/  const ORIGINAL=.*?;\n/)[0]);
});
test('template never contains old character misspellings',()=>assert.doesNotMatch(c.template({S:fresh()}),/舞依|剛鉄/));
test('unknown zone outcomes excluded from numerator and denominator in both scopes',()=>{
  const S=fresh();S.zoneUsual50.hit=2;S.zoneUsual50.miss=3;S.zoneOpening900.hit=4;S.zoneOpening900.miss=6;
  const before=c.template({S});S.zoneUsual50.unknown=99;S.zoneOpening900.unknown=88;
  assert.equal(c.template({S}),before);assert.ok(before.includes('2/5'));assert.ok(before.includes('4/10'));
});
test('all counts and games normalize to nonnegative safe integers; unknown fields survive',()=>{
  for(const invalid of [-1,0.5,'invalid',Infinity,Number.MAX_SAFE_INTEGER+1,null]){
    const S=fresh();for(const [k,v] of Object.entries(c.defaults)){
      if(typeof v==='number')S[k]=invalid;
      else if(v&&typeof v==='object')for(const id of Object.keys(v))S[k][id]=invalid;
    }
    S.future='keep';S.voice.future='keep';c.normalizeState(S);
    for(const [k,v] of Object.entries(c.defaults)){
      if(typeof v==='number')assert.equal(S[k],0,k);
      else if(v&&typeof v==='object')for(const id of Object.keys(v))assert.equal(S[k][id],0,k+'.'+id);
    }
    assert.equal(S.future,'keep');assert.equal(S.voice.future,'keep');
  }
  assert.equal(c.normalizeState({games:'123'}).games,123);
});
test('configuration, guaranteed minimum ranks, reference cells and positive-only detail',()=>{
  assert.equal(c.storageKey,'banchobd-simple-checker-v1');assert.equal(c.nanaCollab,true);assert.equal(c.actions,undefined);
  const S=fresh(),calls=[];const pages=c.pages({S,crow:(...args)=>{calls.push(args);return '';}});
  pages[2]();assert.deepEqual(calls.filter(r=>r[3]).map(r=>r[0]),['voice.copanda','voice.misao','voice.kongou','screen.botan','screen.misaoShizuku']);
  assert.deepEqual([...pages[0]().matchAll(/<td>([^<]+)<\/td>/g)].map(m=>m[1]),[
    '1/224.7','1/365.1','97.6%','1/207.4','1/315.6','98.6%','1/223.4','1/359.7','100.1%',
    '1/199.6','1/282.1','105.0%','1/220.8','1/344.1','113.0%','1/194.8','1/272.3','114.0%'
  ]);
  assert.equal(c.card.detail({S}).flatMap(s=>s.items).length,0);
  S.voice.mai=3;S.voice.copanda=1;S.screen.botan=2;
  assert.equal(c.card.blocks({S})[3][1],'3回');assert.equal(c.card.bottom({S}).columns[0].items[0].text,'設定4以上濃厚');
  assert.ok(c.card.detail({S}).flatMap(s=>s.items).every(r=>r.value>0));
  assert.equal(c.card.downloadName,'banchobd_simple_check.png');assert.equal(c.card.detailDownloadName,'banchobd_simple_check_detail.png');
});
test('page keeps analytics and ads, noindex, five tabs and isolated config',()=>{
  const html=read('banchobd-simple-checker.html'),base=read('twin2-checker.html');
  for(const re of [/<!-- Google tag[\s\S]*?<\/script>\n<script>[\s\S]*?<\/script>/,/<script async src="https:\/\/pagead2[^>]*><\/script>/])assert.equal(html.match(re)[0],base.match(re)[0]);
  assert.match(html,/<meta name="robots" content="noindex,nofollow">/);assert.match(html,/repeat\(5,1fr\)/);
  assert.match(html,/<title>押忍！番長番付 簡易型カウンター/);assert.doesNotMatch(html,/ツインエンジェル|\?\?/);
  assert.match(html,/CheckerEngine.mount\(CheckerConfigs.banchobdSimple\)/);assert.doesNotMatch(html,/banchobd-test\.js|banchobd-v05/);
});
