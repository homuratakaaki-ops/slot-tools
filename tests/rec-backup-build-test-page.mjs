// node tests/rec-backup-build-test-page.mjs [--write] — 本番ページから隔離試験ページを作る。差分はここにある置き換えだけ。
import fs from "node:fs";
import {fileURLToPath} from "node:url";
const src=new URL("../tools/rec/index.html",import.meta.url),dst=new URL("../tools/rec/backup-test.html",import.meta.url);
export function build(){
  let s=fs.readFileSync(src,"utf8");
  const once=(a,b)=>{if(s.split(a).length!==2)throw Error("置き換え箇所が1か所ではありません："+a.slice(0,70));s=s.replace(a,()=>b)};
  once("<title>実戦記録</title>","<title>隔離試験 | 実戦記録</title>");
  once('  <section id="scSetup" class="setup hide">\n','  <section id="scSetup" class="setup hide">\n    <div class="rb-card rb-yellow">隔離試験専用・架空記録だけを使用<button class="wide" id="rbSeed">架空の3台を入れる</button></div>\n');
  once('const KEY="slot-tools-rec";','const KEY="slot-tools-rec-backup-test";');
  once('const DB_NAME="slot-tools-rec";','const DB_NAME="slot-tools-rec-backup-test";');
  if(s.split('"slot-tools-rec:cycleLabel"').length!==3)throw Error("周期ラベルの参照が2か所ではありません");
  s=s.replaceAll('"slot-tools-rec:cycleLabel"','"slot-tools-rec-backup-test:cycleLabel"');
  once('    if(indexedDB.databases&&!(await indexedDB.databases()).some(d=>d.name===DB_NAME))return false;','    // 試験ページではDB一覧を取得しない。');
  s=s.replace(/window\.open\((?:d\.checker|ck)\.url,"_blank"\)/g,'toast("隔離試験：外部画面は開きません")');
  once("location.href='../nisshi/?'+query","toast('隔離試験：日誌は開きません')");
  once('function sendToChecker(s){\n','function sendToChecker(s){\n  toast("隔離試験では判別カウンターへ送りません");return;\n');
  once("test:false,validState","test:true,validState");
  once("rbInit();\n\n/* ---------- 起動","el(\"rbSeed\").onclick=()=>{\n  if(storageStarting||!RecBackup.empty(S)||!confirm(\"隔離用の架空3台を作りますか？\"))return;\n  for(let i=0;i<3;i++){const t=new Date(Date.now()-3600000*(i+1)).toISOString();const row={id:\"fake-\"+i,machine:\"架空機種 \"+i,machineId:\"generic\",startAt:t,endAt:t,events:[{at:t,type:\"memo\",text:\"架空の履歴\"}],money:{cash:[],deposits:[],spends:[],replays:[],startMedal:0,endMedal:0,startReplay:0,endReplay:0,credit:null},realG:0,lcdG:0};fixSession(row);stripSnaps(row);S.sessions.push(row)}\n  save();showNote();\n};\nrbInit();\n\n/* ---------- 起動");
  return s;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.argv.includes("--write"))fs.writeFileSync(dst,build());
  else if(fs.readFileSync(dst,"utf8")!==build()){console.error("backup-test.html が本番ページと一致しません。--write で作り直してください");process.exit(1)}
}
