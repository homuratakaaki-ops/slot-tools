// Run from repo root with Playwright and optional CHROME_PATH.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL('tools/rec/index.html').href;
async function test(browser,width){
 const p=await browser.newPage({viewport:{width,height:780}});
 p.setDefaultTimeout(2500);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e);console.error(e)});
 p.on('dialog',d=>d.accept());
 const cur=()=>p.evaluate(()=>JSON.parse(localStorage['slot-tools-rec']).cur);
 const tap=async (...items)=>{
   for(const name of items){
     const b=name.startsWith('#')?p.locator(name):p.getByRole('button',{name,exact:true});
     await b.click();
   }
 };
 await p.goto(url);
 await p.locator('#stMachine').fill('バジ4');
 await tap('#stCandidates button','朝一','#stStart','+10','共通🔔 0回 点滅なし','レア役','チャンス目');
 assert.equal((await cur()).setup.seatState,'morning');
 assert.equal(await p.innerText('#b4Chance b'),'1');
 assert.match(await p.innerText('#scMain'),/チャンス目/);
 await tap('#bUndo');
 assert.equal((await cur()).events.at(-1).text,'共通ベル　鷹の眼点滅なし');
 assert.equal(await p.innerText('#b4Chance b'),'0');
 const bell=async (off,on)=>{
   for(const name of ['共通🔔 '+off+'回 点滅なし','共通🔔 '+on+'回 点滅あり'])await p.getByRole('button',{name,exact:true}).waitFor();
 };
 await bell(1,0);
 for(const name of ['2連炎🔔','単炎🔔']){
   await tap('示唆',name);
   const ev=(await cur()).events.at(-1);
   assert.equal(ev.sel.label,name);assert.equal(ev.lcdG,10);
   assert((await p.innerText('#scMain')).includes(name));
 }
 await tap('示唆','共通🔔・点滅不明');await p.reload();await bell(1,0);
 assert.equal((await cur()).events.at(-1).flash,null);
 await tap('示唆','BET時に点灯');await bell(0,0);
 assert.match((await cur()).events.at(-1).text,/なし1回・あり0回・不明1回/);
 await tap('#bUndo','#bUndo');await bell(1,0);
 assert.equal((await cur()).events.at(-1).sel.label,'単炎🔔');
 await tap('共通🔔 0回 点滅あり');
 const names=['共通🔔 1回 点滅あり','レア役','当選','共通🔔 1回 点滅なし','示唆','メモ','リプレイ','同色リプレイ','リプレイハサミ目'];
 const rects=[];
 for(const name of names){
   const btn=p.getByRole('button',{name,exact:true});
   const box=await btn.boundingBox();
   assert(box && box.x>=0 && box.x+box.width<=width+1);
   rects.push(box);
 }
 for(let i=0;i<9;i++){
   assert.equal(rects[i].y,rects[i-i%3].y);
   if(i%3)assert(rects[i].x>rects[i-1].x);
   if(i>=3)assert(rects[i].y>rects[i-3].y);
 }
 for(const name of names.slice(6)){
   await tap(name);
   const e=(await cur()).events.at(-1);
   assert.equal(e.type,'extra');assert.equal(e.extra,'液晶リールの出目');
   assert.equal(e.sel.label,name);assert.equal(e.lcdG,10);
   assert((await p.innerText('#scMain')).includes(name));
 }
 await p.reload();await tap('#bUndo');
 assert.equal((await cur()).events.at(-1).sel.label,'同色リプレイ');
 await bell(1,1);
 await tap('示唆');
 assert.equal(await p.locator('#shBody button').filter({hasText:/液晶リールの出目|鷹の眼点滅/}).count(),0);
 await p.locator('#shBody button').filter({hasText:'ベル2ハズレ目'}).click();
 assert.match((await cur()).events.at(-1).text,/ベル2.*出現頻度/);
 await tap('共通🔔 1回 点滅なし','レア役');
 const roles=await p.locator('#shBody button').evaluateAll(bs=>bs.slice(0,6).map(b=>[b.innerText,b.offsetTop,b.offsetLeft,b.style.background]));
 assert.deepEqual(roles.map(r=>r[0]),['巻物','弱チェリー','チャンス目','強チェリー','特殊リプレイ','強ベル']);
 assert.equal(roles[0][1],roles[2][1]);assert.equal(roles[3][1],roles[5][1]);
 assert(roles[3][1]>roles[0][1]);assert.equal(roles[3][3],roles[1][3]);
 assert.equal(new Set(roles.map(r=>r[3])).size,5);
 await tap('特殊リプレイ');
 assert.equal((await cur()).events.at(-1).role,'特殊リプレイ');
 for(const [group,option] of [['ステージ','土岐峠'],['CZ失敗時のボイス','万事心得ております']]){
   await tap('示唆',group);
   await p.locator('#shBody button').filter({hasText:option}).click();
   const event=(await cur()).events.at(-1);
   assert.equal(event.extra,group);assert.equal(event.sel.label,option);assert.equal(event.lcdG,10);
 }
 await tap('示唆','BET時に点灯');await p.reload();await bell(0,0);
 assert.equal((await cur()).events.at(-1).extra,'鷹の眼');
 await tap('共通🔔 0回 点滅あり','#bUndo','#bUndo');
 await p.reload();
 await bell(2,1);await tap('共通🔔 2回 点滅なし');
 await tap('当選','開眼チャレンジ','強ベル','失敗');
 await p.locator('#shBody button').filter({hasText:'毒消し'}).click();
 assert.equal((await cur()).events.at(-1).sel.voice,'毒消しをお持ちいたしましょうか');
 await tap('#bUndo','#bUndo');
 await tap('示唆','前兆ステージ','示唆','前兆終了','当選','開眼チャレンジ','巻物','失敗','ボイスなしで登録');
 assert.equal((await cur()).c3,1);
 await tap('当選','破幻チャレンジ','不明','失敗');
 assert.equal((await cur()).mode,'at');
 await p.reload();await tap('#bUndo');
 assert.equal((await cur()).hit.label,'破幻チャレンジ');
 await tap('成功','開始画面','朧','絆高確');
 assert(await p.locator('#shFoot .go').isDisabled());
 await tap('恋','絆','#shClose');
 assert.equal((await cur()).events.at(-1).extra,'開始画面');
 await tap('絆高確','恋','絆','登録');
 assert.deepEqual((await cur()).events.at(-1).kizuna,['恋','絆']);
 await tap('#bUndo','絆高確');
 await tap('なし','想','縁','登録');await p.reload();
 assert.deepEqual((await cur()).events.at(-1).kizuna,['縁','想']);
 assert((await p.innerText('#scMain')).includes('1セット目　絆高確　縁＋想'));
 await tap('＋1セット（今 1）','＋1セット（今 2）');
 await p.reload();await tap('#bUndo');
 await p.getByText('2セット目',{exact:true}).waitFor();
 await tap('絆高確','恋','絆','なし','登録');
 assert.deepEqual((await cur()).events.at(-1).kizuna,['なし']);
 for(const choice of ['BC','追想ボーナス','PBB']){
   await tap('ボーナス',choice);
   const e=(await cur()).events.at(-1);
   assert.equal(e.setNo,2);assert.equal(e.sel.label,choice);
   await tap('#bUndo');
 }
 assert.deepEqual((await cur()).events.at(-1).kizuna,['なし']);
 await tap('ボーナス','BC','エンディング','終了画面','青枠（朧）','BT終了');
 assert.equal(await p.inputValue('#sheet [data-field=sets]'),'2');
 const fields=p.locator('#sheet input.num');
 for(const [i,v] of ['123','450','3','21'].entries())await fields.nth(i).fill(v);
 await tap('終了する');
 await p.reload(); await p.waitForSelector('#b4Chance');
 const c=await cur();
 assert.equal(c.mode,'normal');assert.equal(c.c3,0);assert.equal(c.lcdG,0);
 assert.equal(c.money.credit,21);
 assert.deepEqual(c.events.filter(e=>['開始画面','終了画面'].includes(e.extra)).map(e=>e.sel.label),['朧','青枠（朧）']);
 await bell(3,1);
 assert.equal(c.events.findLast(e=>e.type==='hitEnd').gain,450);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await tap('当選','引き戻し');await p.getByText('4セット目',{exact:true}).waitFor();await tap('#bUndo','当選','BT直撃','強チェリー','#bUndo','当選','開眼チャレンジ','不明','成功');
 assert.equal((await cur()).mode,'at');
 await p.getByText('1セット目',{exact:true}).waitFor();
 await tap('開始画面','弦之介','終了画面','金枠（朧＆弦之介）','#bUndo','終了画面','白枠（駿府城）');
 assert.equal((await cur()).events.at(-1).setNo,1);
 await tap('BT終了','終了する','実戦メニュー','#umFinish');
 await p.locator('#sheet input.num').first().fill('71');
 await tap('終了する');
 await p.waitForSelector('#scNote');
 await p.reload();
 await p.getByText('バジリスクⅣ',{exact:false}).first().waitFor();
 assert.equal(await cur(),null);
 assert.deepEqual(errors,[]);
 await p.close();console.log(width,'OK');
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{for(const w of [320,360,390,1280])await test(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
