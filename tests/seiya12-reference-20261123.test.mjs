import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const base='6dd1c73b17687ddf57553caf5531a66740008cc7';
const read=p=>fs.readFileSync(p,'utf8');
const old=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8'});
const src='checker-data/seiya12.js', guide='seiya12-guide.html', checker='seiya12-checker.html';
function page(s){const box={window:{},customElements:{define(){}},HTMLElement:class {}};for(const file of ['checker-reference.js','checker-fold-reference.js'])vm.runInNewContext(read(file),box);
vm.runInNewContext(s,box);const c=box.window.CheckerConfigs.seiya12;return c.pages({S:c.defaults},()=>null)[2]();}
const html=page(read(src));
const ex='規定周期到達時のVゲットチャレンジEX移行率',pt='黄金降臨成功時の報酬ポイント';
const tables=[
 [ex,['EX移行'],[['2.73'],['2.73'],['3.52'],['3.52'],['3.52'],['3.91']],/AT中の規定周期到達.*通常のVゲットチャレンジに成功.*失敗、鳳凰Vゲットチャレンジ（一輝の加護を含む）、他の契機/],
 [pt,['5pt','10pt','15pt','20pt'],[['80.47','10.94','1.95','6.64'],['80.08','11.33','1.95','6.64'],['80.08','11.33','1.95','6.64'],['78.91','11.72','1.95','7.42'],['75.40','13.67','2.34','8.59'],['73.44','14.84','2.34','9.38']],/千日戦争.*1回ごとに予約する.*累計ポイントではありません/]
];
for(const [heading, cols, rows, condition] of tables)test(heading+'：条件と全行が直接照合した第三者解析の掲載値どおり',()=>{
 const reference=html.split('<summary>'+heading+'</summary>')[1].split('</details>')[0];
 const g=read(guide).split('<h2>'+heading+'</h2>')[1].split('</section>')[0];
 assert.match(reference.split('</table>')[1],condition);
 assert.match(g.split('<table>')[0],condition);
 assert.deepEqual([...reference.matchAll(/<th scope="col">([^<]+)<\/th>/g)].map(m=>m[1]),['設定',...cols]);
 assert.deepEqual([...reference.matchAll(/<th scope="row">(\d)<\/th>(.*?)<\/tr>/g)].map(m=>[m[1],...[...m[2].matchAll(/<td>([^<]+)<\/td>/g)].map(v=>v[1])]),rows.map((row,i)=>[String(i+1),...row.map(v=>v+'%')]));
 assert.deepEqual([...g.matchAll(/<tr><td>([1-6])<\/td>((?:<td>[^<]+<\/td>)+)<\/tr>/g)].map(m=>[m[1],...[...m[2].matchAll(/<td>([^<]+)<\/td>/g)].map(t=>t[1])]),rows.map((row,i)=>[String(i+1),...row.map(v=>v+'%')]));
 if(heading===pt)for(const text of [reference,g])assert.match(text,/ミロは5pt以上、アイオリアは10pt以上、シャカは20pt.*エクストララウンドの対戦相手「シャカ」の高設定示唆とは別/);
});

test('参照の4分類、旧設定差、入力ロジックと読込順',()=>{
 const strip=s=>s.replace(/^\/\/ 追加参照表（.*\n/m,'').replace(/  const REF_SECTIONS=[\s\S]*?  function tplText/,'  function tplText');
 const source=read(src),lamp=source.match(/const lampNote='([^']+)';/)[1];
 assert.equal(strip(source.replace(/  const lampNote=.*\n/,'').replace("'+lampNote+'",lamp)),strip(old(src)));
 const prior=page(old(src));
 for(const m of prior.matchAll(/<td>設定(\d)<\/td><td>([^<]+)<\/td>/g)){
   const values=m[2].match(/[\d.]+%|1\/[\d.]+/g);
   if(values)assert.ok([...html.matchAll(/<th scope="row">(\d)<\/th>(.*?)<\/tr>/g)].some(row=>row[1]===m[1]&&values.every(v=>row[2].includes('>'+v+'<'))),m[2]);
 }
 assert.ok(html.includes(lamp));assert.doesNotMatch(html,/説明を見る|設定推定の分母|<input|data-c=/);
 assert.equal((html.match(/<button /g)||[]).length,4);
 const shell=read(checker);
 assert.match(shell,/checker-reference\.js.*\n.*checker-fold-reference\.js.*\n.*seiya12\.js.*\n.*CheckerFoldReference.*\n.*CheckerEngine.mount/);
 assert.equal(shell.replace(/^.*(?:checker-(?:fold-)?reference\.|ref-rates|CheckerFoldReference).*\n/gm,'').replace('20261222-ref2','20261119-reference-release'),old(checker));
 for(const href of ['https://chonborista.com/slot/sanyo-slot/260304/','https://nana-press.com/kaiseki/machine/1193/39943/','https://1geki.jp/slot/l_seiya_ougon/0/','https://nana-press.com/kaiseki/machine/1193/40123/'])assert.ok(read(guide).includes(href));
 assert.match(read(guide),/2026年11月23日確認.*第三者解析/);
});
