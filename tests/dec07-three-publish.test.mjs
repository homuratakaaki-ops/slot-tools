import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import test from 'node:test';

// 12/7新台3機種の正式公開（番長番付の正式公開 tests/banchobd-publish.test.mjs と同じ形）。
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const MACHINES=[
  ['zegapainetr','スマスロゼーガペインETR'],
  ['assaultlily','Lアサルトリリィ'],
  ['twin2','スマスロ 快盗天使ツインエンジェル2'],
];
const analytics=/<!-- Google tag \(gtag\.js\) -->\s*<script\b[^>]*googletagmanager\.com\/gtag\/js[^>]*><\/script>\s*<script>[\s\S]*?<\/script>/;
const ads=/<script\b[^>]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[^>]*><\/script>/;
const markers=['googletagmanager.com/gtag/js?id=G-QCKV9H0DT1',"gtag('config', 'G-QCKV9H0DT1')",'adsbygoogle.js?client=ca-pub-6389066329814944'];

for(const [id,name] of MACHINES){
  test(id+'：本番URLはインデックス可・タグはパリピ孔明と同一、旧テストURLは移転案内だけ',()=>{
    for(const part of ['checker','guide']){
      const file=id+'-'+part+'.html', live=read(file), head=live.split('</head>')[0];
      const canonical='<link rel="canonical" href="https://slot-tools.jp/'+file+'">';
      assert.ok(live.includes(canonical),file);
      assert.ok(live.includes('<meta property="og:url" content="https://slot-tools.jp/'+file+'">'),file);
      assert.doesNotMatch(live,/<meta[^>]+name="robots"/i);
      assert.doesNotMatch(live,new RegExp(id+'-test'));
      for(const marker of markers)assert.equal(live.split(marker).length-1,1,file+' '+marker);
      const reference=read('paripi-'+part+'.html').split('</head>')[0];
      const block=pattern=>{const expected=reference.match(pattern)?.[0],actual=head.match(pattern)?.[0];assert.ok(expected&&actual,file);assert.equal(actual,expected,file);return actual;};
      assert.ok(head.indexOf(block(analytics))<head.indexOf(block(ads)),file);
      const old=read(id+'-test-'+part+'.html');
      assert.ok(old.includes(canonical));
      assert.ok(old.includes('name="robots" content="noindex,nofollow"'));
      assert.ok(old.includes('http-equiv="refresh" content="3; url='+file+'"'));
      assert.ok(old.includes('href="'+file+'"'));
      assert.doesNotMatch(old,/<script\b|localStorage|sessionStorage/i);
      assert.ok(old.includes(name));
    }
    const checker=read(id+'-checker.html');
    // 12/10：アサルトリリィ・ツイン2は参照表示の更新で版を上げた（キャッシュ対策）。
    const ver={assaultlily:'20261211-input',twin2:'20261210-ref'}[id]||'20261207-public';
    assert.match(checker,new RegExp('<script src="checker-data/'+id+'\\.js\\?v='+ver+'"></script>'));
    assert.ok(checker.includes('href="'+id+'-guide.html"'));
    assert.ok(read(id+'-guide.html').includes('href="'+id+'-checker.html"'));
    assert.ok(!existsSync(new URL('../checker-data/'+id+'-test.js',import.meta.url)));
    assert.match(read('checker-data/'+id+'.js'),new RegExp("storageKey:'"+id+"-checker-v1'"));
  });
}

test('一覧は番長番付を先頭に、その直下へ3機種。サイトマップ・NEW欄に載せ、テストURLは載せない',()=>{
  const hrefs=[...read('checkers.html').split('<div class="section-label">スマスロ・AT機</div>')[1].matchAll(/class="checker-main" href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(hrefs.slice(0,4),['banchobd-checker.html','zegapainetr-checker.html','assaultlily-checker.html','twin2-checker.html']);
  for(const [id,name] of MACHINES)assert.ok(read('checkers.html').includes('<div class="checker-row"><a class="checker-main" href="'+id+'-checker.html">'+name+'</a><a class="checker-guide" href="'+id+'-guide.html">使い方</a></div>'));
  const sitemap=read('sitemap.xml');
  for(const [id] of MACHINES)for(const part of ['checker','guide']){
    const tags=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].filter(m=>m[1].includes('<loc>https://slot-tools.jp/'+id+'-'+part+'.html</loc>'));
    assert.equal(tags.length,1,id+part);
    assert.match(tags[0][1],/<lastmod>2026-12-07<\/lastmod>/);
  }
  for(const file of ['sitemap.xml','index.html','checkers.html'])for(const [id] of MACHINES)assert.doesNotMatch(read(file),new RegExp(id+'-test-(?:checker|guide)\\.html'));
  const news=read('index.html').split('<div class="section-label">NEW</div>')[1].split('</section>')[0];
  assert.doesNotMatch(read('index.html'),/tools\/rec\/|ゼーガペイン専用の実戦記録/);
  const rows=news.match(/<p>.*?<\/p>/g)??[];
  assert.equal(rows.length,8);
  // 12/10：NEW欄は新しい行が入るたびに押し出されるため、全行の固定はやめる（§9-92：上限8行・新しい順）。
  // 公開時の行は「残っていれば元の文言のまま」、消えていれば「それより新しい行だけで8行」になっていることを確かめる。
  const md=r=>{const [m,d]=r.match(/<p>(\d+)\/(\d+)｜/).slice(1).map(Number);return (m<6?1300:0)+m*100+d;};
  for(let i=1;i<rows.length;i++)assert.ok(md(rows[i-1])>=md(rows[i]),'新しい順: '+rows[i]);
  for(const own of [
    '<p>12/7｜<a href="zegapainetr-checker.html">スマスロゼーガペインETR 設定判別カウンターを公開</a></p>',
    '<p>12/7｜<a href="assaultlily-checker.html">Lアサルトリリィ 設定判別カウンターを公開</a></p>',
    '<p>12/7｜<a href="twin2-checker.html">スマスロ 快盗天使ツインエンジェル2 設定判別カウンターを公開</a></p>',
    '<p>12/7｜<a href="banchobd-checker.html">押忍！番長番付 設定判別カウンターを公開</a></p>',
  ])if(!rows.includes(own))assert.ok(md(rows[7])>=md(own),'押し出しでは説明できない: '+own);
});
