// 稼働日誌「東京喰種の集計」概要カードの改修（nisshi-tg-overview v0.1）で js/play-stats.js に足した行だけを取り除く。
// 旧版とのバイト比較（nisshi-ui-v2 N30・tokyoghoul-stats-2ui U1）で「今回の追加以外は変わっていない」ことを確かめ続けるため。
// どの置換も1回だけ当たらなければ throw する（play-stats.js が変わったら、ここを見直す）。
const pairs=[
 [
  "id:'tokyoghoul',coinG:31,net:4.0,",
  "id:'tokyoghoul',"
 ],
 [
  "    const {fixed,auto}=selected(rows,def,confirmed);\n    const times=p=>({startAt:p?.startAt,endAt:p?.endAt});\n    const values=[...auto.map(p=>({...extract(p,def),...times(p)})),...fixed.map(r=>{\n      const original=rows.find(p=>String(p.sourceId||p.raw?.id||p.id)===String(r.sessionId));\n      return {...r,...(r.startAt==null&&r.endAt==null?times(original):{})};\n    })];\n    let rateG=0,rateMedal=0;\n",
  "    const {fixed,auto}=selected(rows,def,confirmed),values=[...auto.map(p=>extract(p,def)),...fixed];\n"
 ],
 [
  "    Object.assign(out,{playSeconds:0,playMedal:0,playCount:0,playMissing:0,machineRate:null});\n",
  ""
 ],
 [
  "      if(r.medalDiff!=null){\n        const seconds=r.startAt&&r.endAt?(Date.parse(r.endAt)-Date.parse(r.startAt))/1000:NaN;\n        if(Number.isFinite(seconds)&&seconds>0){out.playSeconds+=seconds;out.playMedal+=r.medalDiff;out.playCount++}else out.playMissing++;\n        if(r.normalG!=null){rateG+=r.normalG;rateMedal+=r.medalDiff}\n      }\n",
  ""
 ],
 [
  "    if(def.coinG>0&&def.net>0){\n      const atG=(rateG*50/def.coinG+rateMedal)/def.net;\n      if(atG>=0&&rateG+atG>0)out.machineRate=100+rateMedal/((rateG+atG)*3)*100;\n    }\n",
  ""
 ],
 [
  "totals.wins=0;totals.playCount=0;totals.playSeconds=0;",
  "totals.wins=0;"
 ],
 [
  "      const hasEnd=r.original?.endedAt!=null,end=hasEnd?new Date(r.original.endedAt):null;\n      if(hasEnd&&(!r.original.endedAt||!Number.isFinite(+end)||!(+d<+end)))errors.push(label+'終了時刻が読み取れません');\n",
  ""
 ],
 [
  "      const times=hasEnd?{startAt:d.toISOString(),endAt:end.toISOString()}:{};\n      if(hasEnd){totals.playCount++;totals.playSeconds+=(end-d)/1000}\n",
  ""
 ],
 [
  "rows.push({sessionId:r.sessionId,...times,date:",
  "rows.push({sessionId:r.sessionId,date:"
 ]
];
export function withoutTgOverview(source){
  let s=source;
  for(const [added,original] of pairs){if(s.split(added).length!==2)throw Error('nisshi-tg-overview の追加行が見つかりません: '+added.slice(0,60));s=s.replace(added,()=>original)}
  return s;
}
