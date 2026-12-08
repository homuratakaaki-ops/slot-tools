import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('番長番付の本番URLはインデックス可、旧URLは索引対象外の案内のみ',()=>{
  for(const part of ['checker','guide']){
    const file='banchobd-'+part+'.html';
    const canonical='<link rel="canonical" href="https://slot-tools.jp/'+file+'">';
    const live=read(file),old=read('banchobd-test-'+part+'.html');
    assert.ok(live.includes(canonical));
    assert.doesNotMatch(live,/<meta[^>]+name="robots"/i);
    assert.ok(live.includes('<meta property="og:url" content="https://slot-tools.jp/'+file+'">'));
    assert.ok(old.includes(canonical));
    assert.ok(old.includes('name="robots" content="noindex,nofollow"'));
    assert.ok(old.includes('http-equiv="refresh" content="3; url='+file+'"'));
    assert.ok(old.includes('href="'+file+'"'));
    assert.doesNotMatch(old,/<script\b|localStorage|sessionStorage/i);
  }
  const checker=read('banchobd-checker.html');
  assert.ok(checker.includes('data-banchobd-mode="production"'));
  assert.doesNotMatch(checker,/id="importR1"|banchobd-test-guide\.html/);
  for(const attribute of ['name="description"','property="og:type"','property="og:site_name"','property="og:title"','property="og:description"','rel="manifest"','name="theme-color"','rel="apple-touch-icon"'])assert.ok(checker.includes(attribute),attribute);
});
test('番長番付の正式導線とサイトマップにテストURLを載せない',()=>{
  const row=read('checkers.html').match(/スマスロ・AT機<\/div>\s*<div class="checker-list">([\s\S]+?)<\/div>/)?.[1];
  assert.ok(row?.includes('href="banchobd-checker.html">押忍！番長番付</a>'));
  assert.ok(row?.includes('href="banchobd-guide.html">使い方</a>'));
  const sitemap=read('sitemap.xml');
  for(const slug of ['checker','guide']){
    const tags=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].filter(m=>m[1].includes('<loc>https://slot-tools.jp/banchobd-'+slug+'.html</loc>'));
    assert.equal(tags.length,1);
    assert.match(tags[0][1],/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  }
  for(const file of ['sitemap.xml','index.html','checkers.html'])assert.doesNotMatch(read(file),/banchobd-test-(?:checker|guide)\.html/);
  const news=read('index.html').split('<div class="section-label">NEW</div>')[1].split('</section>')[0];
  const rows=news.match(/<p>.*?<\/p>/g)??[];
  assert.ok(rows.length>0&&rows.length<=8);
  const publish=rows.filter(row=>row.includes('押忍！番長番付 設定判別カウンターを公開'));
  // この告知は上限8行に達すると後から押し出される。
  assert.ok(publish.length<=1);
  if(publish.length)assert.match(publish[0],/^<p>\d{1,2}\/\d{1,2}｜<a href="banchobd-checker\.html">押忍！番長番付 設定判別カウンターを公開<\/a><\/p>$/);
});

test('解析と広告のタグはパリピ孔明と同一で、本番2ページのheadにだけ置く',()=>{
  const analytics=/<!-- Google tag \(gtag\.js\) -->\s*<script\b[^>]*googletagmanager\.com\/gtag\/js[^>]*><\/script>\s*<script>[\s\S]*?<\/script>/;
  const ads=/<script\b[^>]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[^>]*><\/script>/;
  const markers=[
    'googletagmanager.com/gtag/js?id=G-QCKV9H0DT1',
    "gtag('config', 'G-QCKV9H0DT1')",
    'adsbygoogle.js?client=ca-pub-6389066329814944',
  ];
  for(const part of ['checker','guide']){
    const live=read('banchobd-'+part+'.html'),head=live.split('</head>')[0];
    const reference=read('paripi-'+part+'.html').split('</head>')[0];
    const old=read('banchobd-test-'+part+'.html');
    for(const marker of markers){
      assert.equal(live.split(marker).length-1,1,marker);
      assert.ok(!old.includes(marker),marker);
    }
    const block=pattern=>{
      const expected=reference.match(pattern)?.[0],actual=head.match(pattern)?.[0];
      assert.ok(expected&&actual,part);
      assert.equal(actual,expected,part);
      return actual;
    };
    assert.ok(head.indexOf(block(analytics))<head.indexOf(block(ads)),part);
    assert.doesNotMatch(old,/<script\b/i);
  }
});

test('データリセットは本番カウンターの入力ペイン末尾だけに折りたたんで置く',()=>{
  const page=read('banchobd-checker.html');
  const input=page.split('<section id="inputPane"')[1].split('<section id="recordsPane"')[0];
  const reset=input.match(/<details class="dataops" id="banchobdDataOps">([\s\S]*?)<\/details>/);
  assert.ok(reset);
  assert.match(reset[1],/<summary>データリセット<\/summary>/);
  assert.ok(reset[1].includes('このページに記録した内容をすべて消します。消したあとでも「直前を取消」で1回だけ元に戻せます。'));
  assert.match(reset[1],/<button[^>]+id="banchobdResetBtn">全データをリセット<\/button>/);
  assert.match(input.slice(reset.index+reset[0].length),/^\s*<\/section>\s*$/);
  for(const file of ['banchobd-guide.html','banchobd-test-checker.html','banchobd-test-guide.html']){
    assert.doesNotMatch(read(file),/banchobdResetBtn|banchobdDataOps/);
  }
});

test('番長番付の参照タブは現行の記録方法を一度ずつ案内する',()=>{
  const ui=read('js/banchobd-v05-ui.js'),page=read('banchobd-checker.html');
  for(const source of [ui,page])assert.doesNotMatch(source,/仮ページ|見本|未追加|記録できず/);
  for(const copy of [
    'このほかの設定差と記録のしかた',
    'このカウンターでの記録',
    '後半開始時の色ごとに、成功／成否確認済みの回数を集計（入力タブの集計とテンプレ）',
    '「AT終了時の入力」で、伍王像を突破した500枚契機ごとに突入の有無を記録（突入／確認済み）',
    '「AT終了時の入力」で、金パネル（書道・ロボコンの初期パネル）、上位ATの対決（2戦目以降の鏡）、絶拳インパクトを記録',
    'AT中の500枚契機CCCとは区別して記録。通常CZ（チャレンジ・バトル）の回数には含めない。',
    '公開解析を参照して整理しています。',
    '種類と回数のみ記録',
  ]){
    assert.equal(ui.split(copy).length-1,1,copy);
    assert.ok(!page.includes(copy),copy);
  }
  assert.equal(page.split('src="js/banchobd-v05-ui.js?v=20261208-typo"').length-1,1);
  assert.ok(!page.includes('js/banchobd-v05-ui.js?v=20261207-banchobd-reftext'));
  assert.ok(!page.includes('js/banchobd-v05-ui.js?v=20261207-banchobd-reset'));
});
