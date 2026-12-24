import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const base='a489e8c9f7ab9beffc5b817db65c8991f66d4460';
const load=(name,old=false)=>{
 const box={window:{},customElements:{define(){}},HTMLElement:class{}};
 vm.runInNewContext(read('checker-reference.js'),box);
 vm.runInNewContext(old?execFileSync('git',['show',base+':checker-data/'+name+'.js'],{encoding:'utf8'}):read('checker-data/'+name+'.js'),box);
 return Object.values(box.window.CheckerConfigs)[0];
};
const rows=(ref,label)=>{
 const body=ref.split('<summary>'+label+'</summary>')[1]?.split('</details>')[0];assert.ok(body,label);
 return [...body.matchAll(/<tbody>(.*?)<\/tbody>/gs)].map(t=>[...t[1].matchAll(/<tr><th scope="row">(.*?)<\/th>(.*?)<\/tr>/gs)].map(r=>[r[1],...[...r[2].matchAll(/<td>(.*?)<\/td>/gs)].map(x=>x[1].replace(/<\/?span[^>]*>/g,''))]));
};
const ref=name=>load(name).pages({})[2]();
const pct=matrix=>matrix.map((r,i)=>[String(i+1),...r.map(n=>n.toFixed(1)+'%')]);
test('Twin bonus and trophy exact reference values',()=>{
 const r=ref('twin2');
 const [bb,mb]=rows(r,'ボーナス種別の確率');
 assert.deepEqual(bb,[[3276.8,1638.4,1213.6,762.0],[3120.8,1598.4,1191.6,753.3],[2978.9,1560.4,1170.3,744.7],[2849.4,1524.1,1110.8,720.2],[2730.7,1489.5,1092.3,712.3],[2621.4,1456.4,1074.4,704.7]].map((a,i)=>[String(i+1),...a.map(v=>'1/'+v.toFixed(1))]));
 assert.deepEqual(mb,[897.8,873.8,851.1,689.9,675.6,662].map((v,i)=>[String(i+1),'1/'+v.toFixed(1)]));
 const trophy=rows(r,'サミートロフィー｜ゲーム数帯別の出現率')[0];
 assert.deepEqual(trophy.map(t=>t.slice(1).map(v=>v.match(/[\d.]+/g).map(Number))),[
 [[2.7],[3.8],[4.4,.5],[4.6,.8],[4.7,.9]],[[2],[2.7],[3,.4],[3.2,.5],[3.2,.6]],[[2.1],[2.7],[3,.3],[3.1,.5],[3.3,.6]],[[1.3],[2.3],[2.6,.3],[3.1,.6],[3.3,.8]],[[1.3],[2.3],[2.7,.3],[3,.6],[3.1,.8]],[[2.7],[3.1],[3.4,1.1],[3.7,1.6],[4,1.7]],[[2.5],[2.9],[3,.5],[3.4,1],[3.6,1.2]],[[3.8],[4.5],[4.6,3.4],[5,4.5],[5.1,4.4]],[[1],[1.4],[1.5,.2],[1.6,.3],[1.7,.3]]]);
 assert.match(r,/出ないことを低設定の根拠にしません/);
});
test('Blue exact conditional rates',()=>{
 const r=ref('bluereflection');
 for(const [label,matrix] of [
 ['AT終了後60G｜ココロトープ移行率',[[1,7.3],[1.3,8],[1.6,9],[2.4,11.6],[2.9,13.5],[3.3,13.8]]],
 ['通常状態｜スイカから変身チャレンジ',[[.8],[1.2],[1.2],[1.6],[1.6],[2]]],
 ['リールロック3段階｜当選の振り分け',[[12.5,87.5],[12.9,87.1],[13.3,86.7],[14.1,85.9],[14.5,85.5],[15.2,84.8]]],
 ['平均モード選択率',[[30.4,5.3,10.5,52.6,1.1],[30.3,5.2,10.4,53,1.1],[29.7,5.1,10.1,54,1.1],[29.4,5,10,54.5,1.1],[28.3,4.7,9.5,56.5,1.1],[28,4.7,9.3,56.9,1.1]]]
 ])assert.deepEqual(rows(r,label)[0],pct(matrix));
});
test('GGO reward-level values, not setting values',()=>{
 const r=ref('ggo');
 assert.deepEqual(rows(r,'積み上がり演出｜設定別ではなく報酬レベル別')[0].map(x=>x.slice(1)),[
 ['1/6532.9','1/1683.3','1/1040.5'],['1/6798.8','1/1729.3','1/1229.5'],['1/599.9','1/334.7','1/359.8'],['出現なし','1/1785.1','1/1199.2'],['1/508.4','1/211.9','1/185.4']]);
 assert.match(r,/移行しなかっただけで高確を否定しないでください/);
});
test('unchanged input, storage, template, cards and actions on each machine',()=>{
 for(const name of ['twin2','bluereflection','ggo']){
  const a=load(name,true),b=load(name);
  const json=o=>JSON.stringify(o);
  assert.equal(a.storageKey,b.storageKey);assert.equal(json(a.defaults),json(b.defaults));assert.equal(json(a.mergeKeys),json(b.mergeKeys));
  assert.equal(String(a.normalizeState),String(b.normalizeState));
  assert.equal(String(a.template),String(b.template));assert.equal(String(a.compactTemplate),String(b.compactTemplate));
  for(const k of Object.keys(a.card))assert.equal(String(a.card[k]),String(b.card[k]),name+':card:'+k);
  for(const k of Object.keys(a.actions||{}))assert.equal(String(a.actions[k]),String(b.actions[k]),name+':action:'+k);
 }
});
