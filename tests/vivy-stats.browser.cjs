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
    assert.match(await p.locator('#vivy-analysis').innerText(),/1台/);
    assert.match(await p.locator('#vivy-analysis').innerText(),/1\/120\.0/);
    for(const width of [320,360,390,412,1280]){
      await p.setViewportSize({width,height:740});
      const noOverflow=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
      assert.ok(await noOverflow(),'performance overflow '+width);
      await p.getByRole('button',{name:'2周期目のフォロー',exact:true}).click();
      assert.match(await p.locator('#vivy-analysis').innerText(),/2周期目に入った 1件/);
      const row=p.locator('[data-vv-open="plate:No.2"]>summary');
      if(await row.evaluate(e=>e.parentElement.open))await row.click();
      await row.click();assert.match(await row.locator('..').innerText(),/白②×1/);assert.match(await row.locator('..').innerText(),/AC EX/);
      assert.ok(await noOverflow(),'follow overflow '+width);
      assert.ok(await p.locator('#vivy-analysis button,#vivy-analysis summary').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().height>0).every(e=>e.getBoundingClientRect().height>=44)),'tap targets '+width);
      await p.getByRole('button',{name:'戦績',exact:true}).click();
    }
    // 記録を開いて戻ると、開いた行と位置が残る。
    await p.setViewportSize({width:360,height:500});await p.getByRole('button',{name:'2周期目のフォロー',exact:true}).click();
    const fold=p.locator('[data-vv-open="plate:No.2"]');assert.equal(await fold.evaluate(e=>e.open),true);
    await p.evaluate(()=>{const d=document.querySelector('[data-vv-open="plate:No.2"]');scrollTo(0,d.offsetTop)});
    await fold.locator('.vv-rec').scrollIntoViewIfNeeded();const y=await p.evaluate(()=>scrollY);assert.ok(y>0);
    await fold.locator('.vv-rec').click();await p.locator('[data-back]').click();
    assert.equal(await p.evaluate(()=>page.name),'vivy-analysis');assert.equal(await fold.evaluate(e=>e.open),true);assert.ok(Math.abs(await p.evaluate(()=>scrollY)-y)<3);
    await p.getByRole('button',{name:'戦績',exact:true}).click();await p.locator('[data-vv-open=period]>summary').click();
    await p.locator('[data-vv-date=from]').fill('2026-12-11');assert.match(await p.locator('#vivy-analysis').innerText(),/(^|\D)0台/);
    await p.getByRole('button',{name:'すべての期間に戻す',exact:true}).click();assert.match(await p.locator('#vivy-analysis').innerText(),/1台/);
    assert.deepEqual(await snapshot(),before,'analysis must not write saved records');
    // Gが欠けた記録：確率の横は計算に使ったAT回数、全AT回数とG不明は別に出す。
    const mk=(id,extra,events)=>({...s,id,startAt:'2026-12-11T01:00:00Z',endAt:'2026-12-11T02:00:00Z',...extra,events});
    const hit=(g,c3,more={})=>ev('hitStart',g,c3,{hit:'AT',mode:'at',trig:'規定到達中',...more});
    const after={seatState:'afterAt',c3:1},reset={seatState:'reset',c3:1};
    const extra=[
      mk('fx-a1',{setup:after,realG:71,lcdG:71},[hit(71,1)]),mk('fx-a2',{setup:after,realG:71,lcdG:71},[hit(71,1)]),
      mk('fx-a3',{setup:after,realG:null,lcdG:null},[hit(null,1)]),
      // No.6：2周期目80Gハズレ→3周期目で当選（計120G）と、2周期目120Gで当選。ptは押し忘れの疑い811。
      mk('fx-b1',{setup:reset,realG:220,lcdG:220},[ev('vZenFail',100,2,{plate:6,pt:811,prevPt:811}),ev('vZenFail',180,3,{plate:1,pt:10,prevPt:300}),hit(220,3)]),
      mk('fx-b2',{setup:reset,startAt:'2026-12-02T01:00:00Z',endAt:'2026-12-02T02:00:00Z',realG:220,lcdG:220},[ev('vZenFail',100,2,{plate:6,pt:10,prevPt:300}),hit(220,2)]),
      // No.7：2周期目のGが欠けた当選。
      mk('fx-c1',{setup:reset,realG:null,lcdG:null},[ev('vZenFail',100,2,{plate:7,pt:10,prevPt:300}),hit(null,2)]),
    ];
    const agg=await p.evaluate(async list=>{await mutate(d=>{d.plays.push(...list.map(x=>recPlay(x,'rec')))});page={name:'vivy-analysis'};render();const a=VivyStats.aggregate(plays);return {hits:a.after.hits,rateHits:a.after.rateHits,missingG:a.after.missingG,g:a.after.g,probability:a.after.probability}},extra);
    assert.deepEqual(agg,{hits:3,rateHits:2,missingG:1,g:142,probability:71});
    const top=await p.locator('.vv-compare').innerText();assert.match(top,/1\/71\.0\s*2回／142G\s*G不明1回/);assert.doesNotMatch(top,/3回／142G/);assert.match(top,/2件で計算/);
    assert.match(await p.locator('#vivy-analysis').innerText(),/AT後のATは全部で3回。Gが分からない1回（うちAT 1回）/);
    for(const width of [320,390]){await p.setViewportSize({width,height:740});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'missing overflow '+width);}
    await p.getByRole('button',{name:'2周期目のフォロー',exact:true}).click();
    await p.locator('[data-vv-open="plate:No.6"]>summary').click();const six=await p.locator('[data-vv-open="plate:No.6"]').innerText();
    assert.match(six,/開始 811pt（要確認）/);assert.match(six,/2周期目 ハズレ 80G\s*その後も含めて 120G/);assert.match(six,/2周期目 周期当選 120G/);assert.match(six,/会話不明/);assert.match(six,/2周期目の結果：周期当選 1件・ハズレ 1件/);
    await p.locator('[data-vv-open="plate:No.7"]>summary').click();const seven=await p.locator('[data-vv-open="plate:No.7"]').innerText();
    assert.match(seven,/2周期目 周期当選 G不明/);assert.match(seven,/0件で計算/);assert.match(seven,/即AC不明・即規定到達不明/);
    for(const width of [320,390]){await p.setViewportSize({width,height:740});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'missing follow overflow '+width);}
    if(process.env.SHOT)await p.locator('#vivy-analysis').screenshot({path:process.env.SHOT});
    assert.deepEqual(errors,[]);console.log('PASS ViVY browser: 5 widths, navigation, conditions, video exclusion, period, return position, missing G, unchanged storage');
  }finally{await ctx.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
