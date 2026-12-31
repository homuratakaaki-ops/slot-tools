// node tests/rec-backup-build-test-page.mjs [--write] — 本番ページから隔離試験ページを作る。差分はここにある置き換えだけ。
import fs from "node:fs";
import {fileURLToPath} from "node:url";
const src=new URL("../tools/rec/index.html",import.meta.url),dst=new URL("../tools/rec/backup-test.html",import.meta.url);
// 試験ページだけに入る処理。架空の記録を作る／大量の架空データで作成・照合・復元を通しで行い、時間と一致を画面に出す。
const seedCode=String.raw`function rbFakeRow(i,events){
  const start=Date.now()-3600000*(i+1),at=j=>new Date(start+j*10000).toISOString(),t=at(0);
  const row={id:"fake-"+i,machine:"架空機種 "+i,machineId:"generic",lend:46,shop:"架空店 "+i%7,dai:String(100+i%50),startAt:t,endAt:at(events),startRealG:0,startLcdG:0,endNote:"ヤメ",
    events:Array.from({length:events},(_,j)=>({id:"fake-"+i+"-"+j,at:at(j),type:"memo",text:events===1?"架空の履歴":"架空の履歴 "+j+" "+"示唆".repeat(40),realG:j,lcdG:j,c3:1,note:events===1?"":"補足".repeat(25)})),
    money:{cash:[{at:t,amount:2000}],deposits:[{at:t,amount:2000}],spends:[{at:t,amount:2000}],replays:[],startMedal:0,endMedal:100+i%300,startReplay:0,endReplay:0,credit:null},realG:events,lcdG:events};
  fixSession(row);stripSnaps(row);return row;
}
el("rbSeed").onclick=()=>{
  if(storageStarting||!RecBackup.empty(S)||!confirm("隔離用の架空3台を作りますか？"))return;
  for(let i=0;i<3;i++)S.sessions.push(rbFakeRow(i,1));
  save();showNote();
};
el("rbBulk").onclick=async()=>{
  if(storageStarting||rbBusy)return;
  if(!RecBackup.empty(S)){toast("空の試験ページで押してください（シークレットタブなど）");return}
  if(!confirm("架空の大量データで、作成・照合・復元を自動で行います。1分ほど画面を閉じずにお待ちください。"))return;
  const log=[],show=x=>{log.push(x);el("rbBulkLog").textContent=log.join("\\n")},paint=()=>new Promise(r=>setTimeout(r,60)),sec=t=>((performance.now()-t)/1000).toFixed(1)+"秒";
  const settle=async()=>{const until=Date.now()+60000;await paint();while(flushBusy||outbox.put.length||outbox.del.length){if(Date.now()>until||!saveOK)throw Error("架空データを保存できません");await paint()}};
  el("rbSeed").disabled=el("rbBulk").disabled=true;let restoring=false;
  try{
    const {settings}=S;
    for(const count of [540,1080]){
      show(count+"台：架空データを準備中");await paint();for(let i=0;i<count;){for(const end=Math.min(i+100,count);i<end;i++)S.sessions.push(rbFakeRow(i,30));save();await settle()}
      let t=performance.now();const b=await backup.snapshot(),make=sec(t);t=performance.now();
      const v=await backup.verify(new File([b.content],b.name,{type:"text/plain"}));if(v.hash!==b.hash)throw Error("ファイルが一致しません");
      log.pop();show(count+"台・"+(b.header.payloadBytes/1e6).toFixed(1)+"MB：作成 "+make+"／照合 "+sec(t));await paint();
      S.sessions=[];S.settings=settings;save();await settle();
      if(count===540)continue;
      v.seen=backup.preview(v);restoring=true;rbBusy=true;rbRecoveryScreen("大量データの試験：復元しています。終わるまで画面を閉じないでください。",[]);await paint();t=performance.now();
      await backup.prepareRestore(v,v.seen);const took=sec(t),now=await backup.emergency(),d=JSON.parse(now),rows=d.db.sessions,by=new Map(v.payload.rec.sessions.map(x=>[x.id,x]));
      if(rows.length!==count||!rows.every(x=>RecBackup.canonical(x)===RecBackup.canonical(by.get(x.id))))throw Error("復元した記録が一致しません");
      rbRecoveryScreen("大量データの試験：合格\\n"+log.join("\\n")+"\\n復元 "+took+"／"+count+"台すべて一致\\nこの画面を撮影したら終わりです。",["rbReload"]);
    }
  }catch(e){const m="大量データの試験：停止\\n"+log.join("\\n")+"\\n理由："+rbReason(e);if(restoring)rbRecoveryScreen(m,["rbReload","rbEmergency"]);else show(m)}
  finally{rbBusy=false;el("rbSeed").disabled=el("rbBulk").disabled=false}
};
`.replaceAll("\\\\n","\\n");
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
  once('id="rbSeed">架空の3台を入れる</button></div>','id="rbSeed">架空の3台を入れる</button><button class="wide" id="rbBulk">大量データの自動試験（1回押すだけ）</button><div id="rbBulkLog" style="white-space:pre-line" role="status"></div></div>');
  once("rbInit();\n\n/* ---------- 起動",seedCode+"rbInit();\n\n/* ---------- 起動");
  return s;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const generated=build();
  if(process.argv.includes("--write"))fs.writeFileSync(dst,generated); // ローカルの手動試験用（本番へは公開しない）
  else if(fs.existsSync(dst)&&fs.readFileSync(dst,"utf8")!==generated){console.error("backup-test.html が本番ページと一致しません。--write で作り直してください");process.exit(1)}
}
