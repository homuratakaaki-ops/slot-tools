// Run from the repository root: CHROME_PATH=/path/to/chrome node tests/vivy-stats.browser.cjs
// Fictional records only. Intercept origin requests and use a fresh context.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=await browser.newContext({viewport:{width:360,height:740}});
  try{
    const origin='https://vivy-test.invalid';
    await ctx.route('**/*',route=>{
      const u=new URL(route.request().url());if(u.origin!==origin)return route.abort();
      const file=path.resolve('.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
      return file.startsWith(process.cwd()+path.sep)&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
    });
    const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(origin+'/tools/nisshi/');
    await p.waitForFunction(()=>typeof db!=='undefined'&&!!db&&!!document.querySelector('#app [data-page=analysis]'));
    const ev=(type,lcdG,c3,more={})=>({type,lcdG,realG:lcdG,c3,mode:'normal',...more});
    const s={id:'fiction-vivy-1',machine:'ViVY',machineId:'vivy',startAt:'2026-12-10T01:00:00Z',endAt:'2026-12-10T02:00:00Z',startRealG:0,startLcdG:0,realG:120,lcdG:120,lend:46,money:{startMedal:0,endMedal:10,spends:[],replays:[]},setup:{seatState:'reset',c3:1},events:[
      ev('acEnd',30,1,{result:'end',card:'w2'}),ev('vZenFail',90,2,{plate:2,pt:20,prevPt:222}),ev('acStart',96,2),ev('hitStart',120,2,{hit:'AT',mode:'at',trig:'AC',acExAt:1})
    ]};
    await p.evaluate(async s=>{await mutate(d=>{d.plays=[recPlay(s,'rec'),recPlay({...s,id:'fiction-vivy-video',videoReview:true},'rec')];putMeta(d,'startDate','2026-01-01')});},s);
    const snapshot=()=>p.evaluate(async()=>({stores:await readStores(Object.keys(STORE_KEYS)),local:Object.entries(localStorage)}));
    const before=await snapshot();
    await p.getByRole('button',{name:'分析',exact:true}).click();await p.getByRole('button',{name:'ViVYの分析',exact:true}).click();
    await p.locator('#vivy-analysis').waitFor();
    assert.match(await p.locator('#vivy-analysis').innerText(),/対象 1台/);
    assert.match(await p.locator('#vivy-analysis').innerText(),/1\/120\.0/);
    for(const width of [320,360,390,412,1280]){
      await p.setViewportSize({width,height:740});
      const noOverflow=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
      assert.ok(await noOverflow(),'performance overflow '+width);
      await p.getByRole('button',{name:'2周期目',exact:true}).click();
      assert.match(await p.locator('#vivy-analysis').innerText(),/2周期目突入 全体/);
      const row=p.locator('summary.vv-grid').filter({has:p.getByText('No.2',{exact:true})});
      await row.click();assert.match(await row.locator('..').innerText(),/白② 1回/);assert.match(await row.locator('..').innerText(),/AC EX/);
      assert.ok(await noOverflow(),'follow overflow '+width);
      assert.ok(await p.locator('#vivy-analysis button,#vivy-analysis summary').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().height>0).every(e=>e.getBoundingClientRect().height>=44)),'tap targets '+width);
      await p.getByRole('button',{name:'戦績',exact:true}).click();
    }
    await p.locator('[data-vv-date=from]').fill('2026-12-11');assert.match(await p.locator('#vivy-analysis').innerText(),/対象 0台/);
    await p.getByRole('button',{name:'期間を解除',exact:true}).click();assert.match(await p.locator('#vivy-analysis').innerText(),/対象 1台/);
    assert.deepEqual(await snapshot(),before,'analysis must not write saved records');
    assert.deepEqual(errors,[]);console.log('PASS ViVY browser: 5 widths, navigation, conditions, video exclusion, period, unchanged storage');
  }finally{await ctx.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
