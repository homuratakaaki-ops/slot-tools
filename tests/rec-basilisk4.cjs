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
 await tap('共通🔔 0回 点滅あり','示唆','鷹の眼点滅');
 await bell(1,1);
 assert.equal((await cur()).events.at(-1).sel.label,'鷹の眼が点滅');
 await tap('示唆');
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
 for(const [group,option] of [['ステージ','土岐峠'],['液晶リールの出目','同色リプレイ'],['CZ失敗時のボイス','万事心得ております']]){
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
 await tap('成功','＋1セット（今 1）','＋1セット（今 2）');
 await p.reload();await tap('#bUndo');
 await p.getByText('2セット目',{exact:true}).waitFor();
 await tap('ボーナス','エンディング','BT終了');
 assert.equal(await p.inputValue('#sheet [data-field=sets]'),'2');
 const fields=p.locator('#sheet input.num');
 for(const [i,v] of ['123','450','3','21'].entries())await fields.nth(i).fill(v);
 await tap('終了する');
 await p.reload(); await p.waitForSelector('#b4Chance');
 const c=await cur();
 assert.equal(c.mode,'normal');assert.equal(c.c3,0);assert.equal(c.lcdG,0);
 assert.equal(c.money.credit,21);
 await bell(3,1);
 assert.equal(c.events.findLast(e=>e.type==='hitEnd').gain,450);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await tap('当選','引き戻し');await p.getByText('4セット目',{exact:true}).waitFor();await tap('#bUndo','当選','BT直撃','強チェリー','#bUndo','当選','開眼チャレンジ','不明','成功');
 assert.equal((await cur()).mode,'at');
 await p.getByText('1セット目',{exact:true}).waitFor();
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
