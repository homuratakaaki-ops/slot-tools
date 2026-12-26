import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const base='4fb78965b192ffc056bcffcb07fe27a215e5bbf3';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const clone=v=>JSON.parse(JSON.stringify(v));
function machine(name,updated=true){
 const box={window:{},console,customElements:{define(){}},HTMLElement:class{}};
 vm.createContext(box);
 for(const p of ['checker-reference.js','checker-bayes.js','checker-engine.js'])vm.runInContext(read(p),box);
 const p='checker-data/'+name+'.js';
 vm.runInContext(updated?read(p):execFileSync('git',['show',base+':'+p],{encoding:'utf8'}),box);
 const config=Object.values(box.window.CheckerConfigs)[0], map=new Map(),env={document:{getElementById:()=>null},localStorage:{getItem:key=>map.get(key)??null,setItem:(key,val)=>map.set(key,val)}};
 const app=box.window.CheckerEngine.createApp(config,env);
 return {config,app,map,engine:box.window.CheckerEngine,env};
}
function state(m,patch={}){
 return m.app.normalizeState({...clone(m.config.defaults),...clone(patch)});
}
const page=(m,S,index,mode=1)=>m.config.pages({S,mode,pct:(v,t)=>v+'/'+t,crow:(id,name,note,hot,fn)=>'<div class="crow" data-c="'+id+'"><div class="nm">'+name+'</div><span>'+note+'</span><button class="plus">＋</button></div>'},()=>null)[index]();
const tpl=(m,S)=>m.config.template({S});
const act=(m,S,mode,action,kind)=>m.config.actions[action]({S,mode},{kind});
const fixed=(m,S)=>m.config.card.bottom({S}).columns[0].items[0].text;
test('B4: old gold screen counts unknown, original template and existing plate line unchanged',()=>{
 const old=machine('basilisk4',false),m=machine('basilisk4');
 const patch={nanaEnd:{pair:2,future:'keep'},plate:{copper:1},future:{a:1},normalPlays:333};
 const a=state(old,patch),b=state(m,patch);
 assert.match(page(m,b,1),/未確認 2回/);
 assert.equal(fixed(m,b),'設定2以上濃厚');
 assert.equal(tpl(m,b),tpl(old,a));assert.equal(b.nanaEnd.future,'keep');assert.deepEqual(clone(b.future),{a:1});
 const noPlate=state(m,{nanaEnd:{pair:2}});assert.equal(fixed(m,noPlate),'まだ記録なし');
 assert.equal(tpl(m,state(m)),tpl(old,state(old)));
});
test('B4: separate result allocation, cap, correction and invalid load',()=>{
 const m=machine('basilisk4'),s=state(m,{nanaEnd:{pair:2},plate:{copper:1}});
 assert.equal(fixed(m,s),'設定2以上濃厚');
 assert.ok(act(m,s,1,'goldAllocate','noReturn'));
 assert.ok(act(m,s,1,'goldAllocate','returned'));
 assert.equal(fixed(m,s),'設定4以上濃厚');
 assert.match(tpl(m,s),/■ユニバプレート▶︎ 銅×1（設定2以上濃厚）/);
 assert.match(tpl(m,s),/■金枠の結果▶︎ 復帰なし×1（設定4以上濃厚）・復帰×1・未確認×0/);
 let before=clone(s);
 assert.equal(act(m,s,1,'goldAllocate','noReturn'),false);assert.equal(act(m,s,-1,'goldPair'),false);assert.deepEqual(clone(s),before);
 assert.ok(act(m,s,-1,'goldAllocate','noReturn'));assert.equal(fixed(m,s),'設定2以上濃厚');
 assert.ok(act(m,s,-1,'goldPair'));assert.equal(s.nanaEnd.pair,1);
 assert.ok(act(m,s,1,'goldPair'));assert.equal(s.nanaEnd.pair,2);
 let bad=state(m,{nanaEnd:{pair:1},goldResult:{noReturn:2,returned:1,future:'keep'}});
 assert.equal(bad.goldResult.noReturn,2);assert.equal(bad.goldResult.returned,1);assert.equal(bad.goldResult.future,'keep');
 assert.equal(fixed(m,bad),'まだ記録なし');assert.match(page(m,bad,1),/先に結果を減らしてください/);
 before=clone(bad);assert.equal(act(m,bad,1,'goldAllocate','noReturn'),false);assert.equal(act(m,bad,-1,'goldPair'),false);assert.deepEqual(clone(bad),before);
 assert.ok(act(m,bad,-1,'goldAllocate','returned'));assert.ok(act(m,bad,-1,'goldAllocate','noReturn'));
 assert.equal(fixed(m,bad),'設定4以上濃厚');
});
test('B4: 456 and 666 indications plus exact reference update; plate stays plate-only',()=>{
 const m=machine('basilisk4'),s=state(m,{over:{o456:1},plate:{copper:1}});
 assert.equal(fixed(m,s),'設定4以上濃厚');
 assert.match(tpl(m,s),/■獲得枚数表示▶︎ 456枚突破×1（設定4以上濃厚）/);
 assert.match(tpl(m,s),/■ユニバプレート▶︎ 銅×1（設定2以上濃厚）/);
 s.over.o666=1;assert.equal(fixed(m,s),'設定6濃厚');
 const r=page(m,s,2);
 for(const t of ['設定3・5・6 期待度UP','BT復帰なしなら設定4以上濃厚','456枚突破！','666枚突破！','状況別ステージ','破幻ライン到達濃厚','高確（A・B）か前兆の示唆','木彫りのフクロウ','前兆中の場合もあるため、高確とは確定しません','2026年12月25日確認'])assert.ok(r.includes(t),t);
});
test('Mahoako: new breakdown preserves counts/unknown data, no extra AT or Bayes evidence',()=>{
 const old=machine('mahoako',false),m=machine('mahoako');
 const patch={counts:{cz:5,atOther:3,atBonus:2},czType:{tm:4,pa:1},startGames:100,currentGames:1100,future:{keep:3}};
 const a=state(old,patch),s=state(m,{...patch,counts:{...patch.counts,future:'keep'}});
 assert.equal(s.counts.future,'keep');assert.deepEqual(clone(s.future),{keep:3});
 assert.match(page(m,s,0),/内訳未確認 3回/);
 assert.equal(tpl(m,s),tpl(old,a));
 const blocks=clone(m.config.card.blocks({S:s}));
 assert.deepEqual(blocks,clone(old.config.card.blocks({S:a})));
 assert.equal(page(m,s,2),page(old,a,2));
 assert.ok(act(m,s,1,'allocateAtRoute','direct'));assert.ok(act(m,s,1,'allocateAtRoute','viaCz'));assert.ok(act(m,s,1,'allocateAtRoute','direct'));
 assert.equal(s.counts.atOther,3);assert.deepEqual(clone(m.config.card.blocks({S:s})),blocks);
 let before=clone(s);assert.equal(act(m,s,1,'allocateAtRoute','direct'),false);assert.equal(act(m,s,-1,'bumpAtOther'),false);assert.deepEqual(clone(s),before);
 assert.match(tpl(m,s),/直AT 2回／CZ経由 1回／未確認 0回/);
 assert.ok(act(m,s,-1,'allocateAtRoute','viaCz'));assert.ok(act(m,s,-1,'bumpAtOther'));assert.equal(s.counts.atOther,2);
 assert.ok(act(m,s,1,'bumpAtOther'));assert.equal(s.counts.atOther,3);
 s.edPush.rainbow=3;s.edPush.white=2;s.edPush.unknown=7;
 assert.equal(page(m,s,2),page(old,a,2));assert.deepEqual(clone(m.config.card.blocks({S:s})),blocks);
 assert.match(tpl(m,s),/虹「だから私は」▶3回 \(60%\)/);assert.match(tpl(m,s),/不明▶7回/);
 assert.doesNotMatch(page(m,s,0),/直AT[^<]*1\/\d+/);
});
test('Mahoako: invalid allocation retained, corrected only via subtract; reference exact',()=>{
 const m=machine('mahoako'),s=state(m,{counts:{atOther:1},atRoute:{direct:3,viaCz:1,future:2}});
 assert.equal(s.atRoute.direct,3);assert.equal(s.atRoute.viaCz,1);assert.equal(s.atRoute.future,2);
 assert.match(page(m,s,0),/先に内訳を減らしてください/);
 assert.equal(act(m,s,1,'allocateAtRoute','viaCz'),false);assert.equal(act(m,s,-1,'bumpAtOther'),false);
 for(let i=0;i<3;i++)assert.ok(act(m,s,-1,'allocateAtRoute','direct'));
 assert.equal(s.counts.atOther,1);assert.match(page(m,s,0),/内訳未確認 0回/);
 const r=page(m,s,3);
 for(const v of [22915,17891,9611,3456,2127,1876,14360.7,11709.8,9818.8,8575.8,7554.5,6778.5,404470,220066,149829,131441,121493,112751])assert.ok(r.includes('1/'+v),v);
 for(const v of ['アズール 44.0% ／ サルファ 36.0% ／ マゼンタ 20.0%','アズール 36.0% ／ サルファ 44.0% ／ マゼンタ 20.0%','アズール 38.5% ／ サルファ 31.5% ／ マゼンタ 30.0%','アズール 31.5% ／ サルファ 38.5% ／ マゼンタ 30.0%','アズール 33.0% ／ サルファ 27.0% ／ マゼンタ 40.0%','アズール 27.0% ／ サルファ 33.0% ／ マゼンタ 40.0%','次回MAXでCZ以上','実際に突入したCZをそれぞれ1回数えます'])assert.ok(r.includes(v),v);
});
test('Assault Lily: only the three approved new rows count as certainty; other counts unchanged',()=>{
 const old=machine('assaultlily',false),m=machine('assaultlily'),patch={cz:{riri:2},trophy:{gold:1,future:'keep'},gameLog:[100,200],future:42};
 const a=state(old,patch),s=state(m,patch);
 assert.equal(s.trophy.future,'keep');assert.equal(s.future,42);assert.equal(tpl(m,s),tpl(old,a));
 const blocks=clone(m.config.card.blocks({S:s}));
 s.notice.chanceA=2;s.notice.chanceB=1;
 assert.deepEqual(clone(m.config.card.blocks({S:s})),blocks);
 s.notice.ramune=2;s.notice.rune4=3;s.notice.rune5=1;
 const updated=clone(m.config.card.blocks({S:s}));
 assert.deepEqual(updated.slice(0,-1),blocks.slice(0,-1));assert.deepEqual(updated.at(-1),['確定演出','7回']);
 assert.match(tpl(m,s),/完全告知・虹のラムネ（AT告知時に虹色／最高設定が濃厚!\?） ×2/);
 const ref=page(m,s,2);
 for(const t of ['ヒュージバトルの見方（設定示唆ではありません）','報酬100枚未満なら、あと5回以上勝利濃厚','1セット目なら9回勝利濃厚','50.0%','100%','6.3%','通常時の初当りがボーナス（赤7）だったときだけ','ハッピー!?','超ハッピー!?'])assert.ok(ref.includes(t),t);
});
test('production keys preserved, synthetic old data and unknown fields survive; preview keys unchanged, detail card ≤40 rows',()=>{
 for(const name of ['basilisk4','mahoako','assaultlily']){
   const old=machine(name,false),m=machine(name),key=m.config.storageKey,previewKey=key+'-audit1225-test';
   assert.equal(key,old.config.storageKey);assert.equal(key,name+'-checker-v1');
   const patch=name==='basilisk4'?{nanaEnd:{pair:2,future:'keep'}}:name==='mahoako'?{counts:{atOther:3,future:'keep'}}:{trophy:{gold:2,future:'keep'}};
   const raw=JSON.stringify({...clone(old.config.defaults),future:'keep',...patch}),preview=JSON.stringify({future:'preview',sample:41});
   m.map.set(key,raw);m.map.set(previewKey,preview);
   const fresh=m.engine.createApp(m.config,m.env);
   const s=fresh.getState();assert.equal(s.future,'keep');
   const group=Object.keys(patch)[0];assert.deepEqual(clone(s[group]),{...clone(m.config.defaults[group]),...patch[group]});
   assert.equal(m.map.get(key),raw);assert.equal(m.map.get(previewKey),preview);
   fresh.setState(s);
   const saved=m.map.get(key),reloaded=m.engine.createApp(m.config,m.env);assert.deepEqual(clone(reloaded.getState()),clone(s));
   assert.equal(m.map.get(key),saved);
   const full=state(m);
   for(const k of m.config.mergeKeys){if(full[k]&&typeof full[k]==='object')for(const v of Object.keys(full[k]))if(typeof full[k][v]==='number')full[k][v]=3;}
   if(name==='basilisk4')full.goldResult={noReturn:1,returned:1};
   if(name==='mahoako')full.atRoute={direct:1,viaCz:1};
   reloaded.setState(full);assert.ok(reloaded._detailRows().length<=40,name);
   assert.equal(m.map.get(previewKey),preview);
   for(const kind of ['checker','guide']){
    const file=name+'-'+kind+'.html',html=read(file);
    assert.doesNotMatch(html,/noindex|確認版|audit1225-test/);
    assert.ok(html.includes('https://slot-tools.jp/'+file));
    assert.ok(html.includes(name+'-'+(kind==='checker'?'guide':'checker')+'.html'));
    assert.ok(!fs.existsSync(new URL('../'+name+'-audit1225-test-'+kind+'.html',import.meta.url)));
   }
   assert.ok(!fs.existsSync(new URL('../checker-data/'+name+'-audit1225-test.js',import.meta.url)));
   const cache=name==='basilisk4'?'20261225-audit-final':name==='assaultlily'?'20261226-someiyoshino':'20261225-analysis-evening';
   assert.match(read(name+'-checker.html'),new RegExp('checker-data/'+name+'[.]js[?]v='+cache+'"'));
   for(const f of ['index.html','checkers.html','sitemap.xml'])assert.ok(!read(f).includes(name+'-audit1225-test'),f);
 }
});
test('B4 minor display changes preserve original template when no extra records',()=>{
 const m=machine('basilisk4'),old=machine('basilisk4',false);
 assert.match(page(m,state(m),1),/鷹（赤）/);
 assert.doesNotMatch(page(m,state(m),1),/鷹（赤枠）（赤）/);
 assert.equal(tpl(m,state(m)),tpl(old,state(old)));
 const s=state(m,{over:{o456:1}});
 assert.match(tpl(m,s),/弦之介[.]朧▶︎ 0回\n\n■獲得枚数表示/);
 const p=state(m,{plate:{copper:1},over:{o456:1}});
 assert.match(tpl(m,p),/ユニバプレート[^\n]+\n■獲得枚数表示/);
});
test('publication NEW has eight visible rows and one new row with all three live links',()=>{
 const html=read('index.html').split('<section class="updates">')[1].split('</section>')[0];
 const [main,more]=html.split('<details>');
 assert.equal((main.match(/class="news"/g)||[]).length,8);
 assert.ok(more.includes('ほかの更新を見る（'+(more.match(/class="news"/g)||[]).length+'件）'));
 const row=html.split('class="news"').find(r=>['basilisk4','mahoako','assaultlily'].every(m=>r.includes(m+'-checker.html')));
 assert.ok(row);assert.match(row,/<time>12\/25<\/time>/);
});
