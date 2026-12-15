import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export const root=fileURLToPath(new URL('../',import.meta.url));
export const html=fs.readFileSync(new URL('../tools/rec/index.html',import.meta.url),'utf8');
export function realFunctions(entries=[]){
  // Read the actual existing formulas. No copied/reimplemented formulas in tests.
  const names=['exchOf','condOk','condExch','sessCond','invested','replayed','profit','expectedTotal','entryCash','entryStock','entryStockYen','entryYen'];
  const lines=names.map(name=>{
    const line=html.split('\n').find(s=>s.startsWith('function '+name+'('));
    assert.ok(line&&line.includes('}'),'single-line rec function '+name);return line;
  });
  const sum=html.split('\n').find(s=>s.startsWith('const sum='));assert.ok(sum);
  const aggregate=html.slice(html.indexOf('function agg('),html.indexOf('\n}',html.indexOf('function agg('))+2);
  const linked=html.split('\n').find(s=>s.startsWith('function linkedEntryOf('));
  return vm.runInNewContext(sum+'\n'+lines.join('\n')+'\n'+linked+'\n'+aggregate+'\n({'+[...names,'agg'].join(',')+'})',{S:{entries}});
}
export function actualDefinitions(){
  const ctx=vm.createContext({});ctx.window=ctx;
  for(const file of ['tokyoghoul','banchobd','zegapain'])vm.runInContext(fs.readFileSync(new URL('../js/defs/'+file+'.js',import.meta.url),'utf8'),ctx);
  const start=html.indexOf('const MACHINES='),end=html.indexOf('\nlet S=',start);
  assert.ok(start>0&&end>start);
  return vm.runInContext(html.slice(start,end)+'\nMACHINES',ctx);
}
export function readInventory(){
  return fs.readFileSync(new URL('../docs/specs/rec-sync-fields-v02.md',import.meta.url),'utf8').split('\n')
    .filter(l=>l.startsWith('| ')).map(l=>l.split('|').slice(1,-1).map(s=>s.trim().replaceAll('&#124;','|').replaceAll('&#96;','`')))
    .filter(a=>a.length===11&&['許可','除外'].includes(a[8]));
}
export function setPath(object,path,value){
  const keys=path.replace(/\[\]/g,'[0]').replace(/\[(\d+)\]/g,'.$1').split('.');
  let cur=object;
  keys.forEach((key,i)=>{if(i===keys.length-1)Object.defineProperty(cur,key,{value,writable:true,configurable:true,enumerable:true});else {if(cur[key]==null||typeof cur[key]!=='object')cur[key]=/^\d+$/.test(keys[i+1])?[]:{};cur=cur[key]}});
}
export const date='2026-01-02T03:04:05.000Z';
export function session(overrides={}){
  return {id:'s-one',machine:'架空台',machineId:'generic',startAt:date,endAt:'2026-01-02T04:04:05.000Z',lend:50,
    money:{startMedal:100,endMedal:600,spends:[{amount:2000}],replays:[{amount:50}]},events:[],...overrides};
}
export const allCells=result=>['T','E','S','M','P','X'].flatMap(k=>result.tabs[k].flat());
export function frozen(value){if(value&&typeof value==='object'){Object.values(value).forEach(frozen);Object.freeze(value)}return value;}
