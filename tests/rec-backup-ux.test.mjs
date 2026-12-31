// REC-BACKUP-UX-1231: ブラウザがなくても番号表示/コピーの分岐を実装ソースで検証する。
// 実際のクリック・配置・照合は rec-backup-volume.mjs の実ブラウザ試験でも確認する。
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const html=fs.readFileSync(new URL("../tools/rec/index.html",import.meta.url),"utf8");
const source=html.slice(html.indexOf("function rbFileSearch(m)"),html.indexOf("function rbSchedule()"));
const info=(number,external=false)=>({handed:{name:"jissen-full-20261231-"+number+"-18dai.txt",hash:"h"},...(external?{confirmed:{external:true,hash:"h"}}:{})});
function env(m={},clip="ok"){
  const field={value:"",focus(){this.focused=true},select(){this.selected=true},setSelectionRange(a,b){this.selection=[a,b]}};
  const row={hidden:true,classList:{toggle(k,v){assert.equal(k,"hide");row.hidden=v}}},copied=[],messages=[];
  const ctx=vm.createContext({el:id=>({rbSearchCode:field,rbSearchRow:row}[id]),backup:{meta:()=>m},rbBusy:false,navigator:clip==="absent"?{}:{clipboard:{writeText:async s=>{if(clip==="deny")throw Error("denied");copied.push(s)}}},toast:s=>messages.push(s)});
  vm.runInContext(source,ctx);
  return {field,row,copied,messages,ctx,set:v=>{m=v},render:()=>ctx.rbRenderSearch(m),copy:()=>ctx.rbCopySearch()};
}
test("確認入口はノート冒頭の丸ごとバックアップ直下の1か所だけ",()=>{
  const note=html.slice(html.indexOf('<section id="scNote"'),html.indexOf('<div id="nNoteActions">'));
  assert.match(note,/data-rb-action="make">丸ごとバックアップ<\/button><button[^>]*id="rbVerifyOpen"[^>]*data-rb-action="verify">保存したファイルを確かめる<\/button>/);
  assert.equal(html.match(/id="rbVerifyOpen"/g).length,1);
  assert.match(html,/el\("rbVerifyOpen"\)\.onclick=\(\)=>rbPick\("verify"\)/);
  assert.match(html,/el\("rbSearchCopy"\)\.onclick=rbCopySearch/);
  assert.match(note,/id="rbSearchCopy"[^>]*data-rb-action="copy"/);
});
test("最新保存名と表示・コピーが同じ6桁、先頭0も維持",async()=>{
  const e=env(info("012307"));e.render();
  assert.equal(e.field.value,"012307");assert.equal(e.row.hidden,false);
  assert.match(e.ctx.rbFileHint(info("012307")),/「012307」で検索/);
  await e.copy();assert.deepEqual(e.copied,["012307"]);assert.match(e.messages.at(-1),/コピーしました/);
});
test("外部確認済みでも月1回の検索に使える。探し方の従来表示は維持",async()=>{
  const m=info("132207",true),e=env(m);e.render();
  assert.doesNotMatch(e.ctx.rbFileHint(m),/探し方/);
  assert.equal(e.field.value,"132207");assert.equal(e.row.hidden,false);
  await e.copy();assert.deepEqual(e.copied,["132207"]);
});
test("保存なし、名前の形式が違う、保存予定のみなら表示しない",async()=>{
  for(const m of [{},{handed:{name:"bad.txt"}},{asked:{name:"jissen-full-20261231-132207-18dai.txt"}}]){
    const e=env(m);e.render();assert.equal(e.field.value,"");assert.equal(e.row.hidden,true);
    await e.copy();assert.deepEqual(e.copied,[]);
  }
});
test("再保存/古い画面、最新番号に更新して古い番号をコピーしない",async()=>{
  const e=env(info("132022"));e.render();e.set(info("132207"));
  await e.copy();assert.deepEqual(e.copied,[]);assert.equal(e.field.value,"132207");
  await e.copy();assert.deepEqual(e.copied,["132207"]);
  e.set({});e.render();assert.equal(e.row.hidden,true);assert.equal(e.field.value,"");
});
test("クリップボード拒否と未対応、成功扱いせず番号を選択",async()=>{
  for(const mode of ["deny","absent"]){const e=env(info("132207"),mode);e.render();await e.copy();
    assert.deepEqual(e.copied,[]);assert.equal(e.field.focused,true);assert.equal(e.field.selected,true);
    assert.deepEqual(e.field.selection,[0,6]);assert.match(e.messages.at(-1),/コピーできませんでした/);
  }
});
test("バックアップ等の処理中はコピーしない",async()=>{
  const e=env(info("132207"));e.render();e.ctx.rbBusy=true;await e.copy();assert.deepEqual(e.copied,[]);assert.deepEqual(e.messages,[]);
});
