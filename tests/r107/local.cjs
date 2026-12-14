// Isolated loopback fixtures. No production OAuth or Google API requests.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),sender='http://127.0.0.1:8710',receiver='http://127.0.0.1:8711';
const token=crypto.randomUUID();
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const files=['/tools/rec/sync-test.html','/tools/rec/sync-test.js',...Array.from(read('tools/rec/sync-test.html').matchAll(/src="\.\.\/\.\.\/([^"?]+)/g),m=>'/'+m[1])];
const js=read('tools/rec/sync-test.js').replace('https://slot-tools.jp',sender).replace('https://vivy-sync-test.homuratakaaki.workers.dev',receiver);
for(const port of [8710,8711])http.createServer((req,res)=>{
 const route=req.url.split('?')[0];
 const send=(body,status=200,type='text/html')=>{
  res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'});res.end(body)
 };
 if(req.headers.host!=='127.0.0.1:'+port||req.method!=='GET')return send('',403);
 if(port===8710){
  if(route==='/'){res.writeHead(302,{Location:files[0]});return res.end()}
  if(!files.includes(route))return send('',404);
  return send(route===files[1]?js:read(route),200,route.endsWith('.js')?'text/javascript':'text/html')
 }
 if(route==='/receive'&&!req.headers.cookie?.split('; ').includes('r107='+token)){
  res.setHeader('Cross-Origin-Opener-Policy','same-origin');
  return send('<meta name="viewport" content="width=device-width,initial-scale=1"><h2>架空試験専用</h2><a href="/mock">模擬ログインする</a>')
 }
 if(route==='/mock'){
  res.setHeader('Set-Cookie','r107='+token+'; HttpOnly; SameSite=Strict; Path=/');
  return send('<meta name="viewport" content="width=device-width,initial-scale=1">模擬ログイン済み。記録ツールに戻ってもう一度押してください。')
 }
 if(!req.headers.cookie?.split('; ').includes('r107='+token))return send('',403);
 if(route==='/receive')return send(read('tests/r107/receive.html'));
 if(route==='/protocol.js')return send(js,200,'text/javascript');
 if(['/fixture-check','/analysis-check'].includes(route))return send('ok');
 send('',404)
}).listen(port,'127.0.0.1',()=>console.log(port===8710?sender:'模擬受信準備完了'));
