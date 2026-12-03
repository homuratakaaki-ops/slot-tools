'use strict';
(function(root){
// 参考値はチェッカーが公開する refRates（RATES から作られる）だけを読む。形が想定外なら出さない。
function loadHanbetsuReferences(){
  const rates=window.CheckerConfigs?.tokyo_ghoul?.refRates,out={};
  if(!Array.isArray(rates))return out;
  for(const row of rates){
    if(!row||['key','label','desc','ref'].some(key=>typeof row[key]!=='string'||!row[key]))return {};
    const parts=row.ref.split('⇔');
    if(parts.length!==2||!parts[0].startsWith('設1:')||!parts[1].startsWith('設6:'))return {};
    const values=parts.map(part=>part.slice(3));
    if(values.some(value=>!value.endsWith('%')||!value.slice(0,-1).trim()||!Number.isFinite(Number(value.slice(0,-1)))))return {};
    out[row.key]='設定1：'+values[0]+' ／ 設定6：'+values[1];
  }
  return out;
}

function mk(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function render(screen,{sessions=[],def:d,result:r,showSummary=true,showEdRunsMissing=false,segment='all',hm,outSheet,toast}){
  const reset=mk('div','hb-row hb-reset');reset.append(mk('span','','リセット判定'),mk('strong','',r.reset));screen.append(reset);
  const title=t=>screen.append(mk('h2','',t)),pct=(win,reach)=>reach?(100*win/reach).toFixed(1)+'%':'―';
  const hintGroups=[['screens','AT終了画面'],['trophies','トロフィー'],['invites','招待状'],['czCards','CZ終了カード'],['over','獲得枚数示唆'],['edCards','EDカード']];
  const confirmed=PlayStats.tgConfirmedSettings(r);
  if(confirmed.rows.length){const section=mk('section','hb-confirmed');section.append(mk('h2','','確定している設定'));
    if(confirmed.conflict)section.append(mk('div','','示唆が食い違っています（記録を確認してください）'));
    for(const {hint,items} of confirmed.rows){
      const card=mk('div','hb-card');card.append(mk('strong','',hint),mk('div','hb-small',items.map(x=>x.label+' '+x.count+'回').join(' ／ ')));section.append(card);
    }screen.append(section);
  }
  title('主要実戦データ');const counts=mk('div','hb-counts');
  for(const [k,label] of [['cz','通常CZ'],['upperCz','上位CZ'],['at','AT初当たり']]){const card=mk('div','hb-card',label);card.append(mk('span','hb-number',r.probabilities[k]==null||r.probabilities[k]===0?'―':'1/'+r.probabilities[k].toFixed(1)),mk('div','hb-small',r.counts[k]+'回'));if(segment!=='all')card.append(mk('div','hb-small','区間指定中は確率を出しません'));if(r.probabilityExcluded)card.append(mk('div','hb-small','G数が合わない記録'+r.probabilityExcluded+'件は確率から除外'));counts.append(card)}screen.append(counts);
  title('設定差のある項目');const refs=loadHanbetsuReferences();
  for(const [k,label] of [['weakCherryCz','精神世界中の弱🍒CZ当選率'],['spirit33','精神世界の残り30G選択率'],['atReturn','AT引き戻し当選率'],['cz100','100G以内のCZ以上当選率']]){
    const c=r.rates[k],card=mk('div','hb-card'),line=mk('div','hb-row');card.dataset.hbRate=k;card.append(mk('div','',label));line.append(mk('strong','hb-number',pct(c.win,c.reach)),mk('span','hb-small',k==='cz100'&&segment==='reset'?'（リセット区間は対象外）':c.recorded?c.win+'/'+c.reach+'回':'未記録'));card.append(line);
    if(k==='cz100')card.append(mk('div','hb-small','規定Gで確定：'+c.winFixed+'/'+c.reachFixed+'回'));
    if(refs[k]){const ref=mk('div','hb-small',refs[k]);ref.dataset.hbReference=k;card.append(ref)}screen.append(card);
  }
  const addToggle=(detail,hidden,refresh=()=>{})=>{
    if(!hidden.length)return;
    let expanded=false;const button=mk('button','hb-toggle');
    const update=()=>{hidden.forEach(row=>{row.hidden=!expanded});button.textContent=expanded?'出ていないものを隠す':'出ていないものも表示（'+hidden.length+'件）';button.setAttribute('aria-expanded',String(expanded));refresh()};
    button.addEventListener('click',()=>{expanded=!expanded;update()});detail.append(button);update();
  };
  title('設定示唆');
  for(const [k,label] of hintGroups){
    const opts=r.options[k],values=r.hints[k],total=Object.values(values).reduce((a,b)=>a+b,0),denom=opts.filter(o=>!['none','unseen'].includes(o.k)&&!['なし','見逃した','未入力'].includes(o.l)).reduce((n,o)=>n+(values[o.k]||0),0);
    let brief=total?'計'+total+'回':'未記録';
    if(k==='trophies'){const best=['rainbow','ghoul','gold','silver','bronze','black','none','unseen'].find(key=>values[key]);if(best)brief=opts.find(o=>o.k===best)?.l+'×'+values[best]}
    if(k==='over'&&total)brief=opts.filter(o=>values[o.k]).map(o=>o.l.replace(/ /g,'')+'×'+values[o.k]).join('・');
    const detail=mk('details'),summary=mk('summary');detail.dataset.hbHints=k;summary.append(mk('span','',label),mk('span','hb-small',brief));detail.append(summary);
    if(k==='edCards'&&showEdRunsMissing&&r.edRunsMissing)detail.append(mk('div','hb-small','EDの内訳が無い記録'+r.edRunsMissing+'件'));
    if(!total)detail.append(mk('div','hb-small','未記録'));
    const hidden=[];
    for(const o of opts){const row=mk('div','hb-hint'),line=mk('div','hb-row'),n=values[o.k]||0,excluded=['none','unseen'].includes(o.k)||['なし','見逃した','未入力'].includes(o.l);line.append(mk('span','',o.l),mk('span','',n+'回'+(!excluded&&denom?' ('+pct(n,denom)+')':'')));row.append(line);if(o.h)row.append(mk('div','hb-small',o.h));detail.append(row);if(n<1)hidden.push(row)}addToggle(detail,hidden);screen.append(detail);
  }
  const other=mk('details'),otherHead=mk('summary'),otherTotal=r.otherHints.reduce((n,item)=>n+Object.values(item.counts).reduce((a,b)=>a+b,0),0);
  other.dataset.hbHints='other';otherHead.append(mk('span','','その他の示唆'),mk('span','hb-small',otherTotal?'計'+otherTotal+'回':'未記録'));other.append(otherHead);
  if(!otherTotal)other.append(mk('div','hb-small','未記録'));
  const otherHidden=[],otherSections=[];
  const otherDefs=(d.extras?.find(x=>x.type==='menu'&&x.label==='示唆')?.items||[]).filter(x=>x.kind!=='inviteSet');
  for(const item of r.otherHints){const section=mk('div'),rows=[];section.append(mk('h3','',item.label));
    const labels=[...new Set([...(otherDefs.find(x=>x.label===item.label)?.groups?.[0]?.options||[]).map(o=>o.l),...Object.keys(item.counts)])];
    for(const label of labels){const n=item.counts[label]||0,row=mk('div','hb-row hb-hint');row.append(mk('span','',label),mk('span','',n+'回'));section.append(row);rows.push(row);if(n<1)otherHidden.push(row)}
    other.append(section);otherSections.push({section,rows});
  }
  addToggle(other,otherHidden,()=>otherSections.forEach(({section,rows})=>{section.hidden=rows.every(row=>row.hidden)}));screen.append(other);
  if(r.trophyHistory.length){title('トロフィーの履歴');const table=mk('table'),thead=mk('thead'),tr=mk('tr');tr.append(mk('th','','当日総回転数'),mk('th','','トロフィー'));thead.append(tr);table.append(thead);const body=mk('tbody');for(const h of r.trophyHistory){const row=mk('tr');row.append(mk('td','',h.totalG==null?'―':h.totalG.toLocaleString('ja-JP')+'G'),mk('td','',h.trophy));body.append(row)}table.append(body);screen.append(table)}
  title('当選履歴');const history=mk('div');history.dataset.hbHistory='';
  for(const h of r.hitHistory){const card=mk('div','hb-card'),line=mk('div','hb-row'),name=mk('div');if(h.mark.reset)name.append(mk('span','hb-mark',h.mark.reset));name.append(h.hit);
    const via=({'レミニセンス':'CZ経由','大喰いの利世':'上位CZ経由','EP後':'EP経由','引き戻し':'引き戻し','天井':'天井','死神後':'死神後'})[h.via]||(h.direct?'直撃（'+(['リプレイ','レア役'].includes(h.via)?h.via:'不明')+'）':h.via);
    line.append(name,mk('span',h.hit==='AT'?'hb-small':h.result==='成功'?'hb-success':h.result==='失敗'?'hb-failure':'hb-unknown',h.hit==='AT'?via:h.result==='不明'?'結果不明':h.result));card.append(line,mk('div','hb-small','実'+(h.realG??'―')+'G ／ 液晶'+(h.lcdG??'―')+'G'));
    if(h.kiteiCands?.length)card.append(mk('div','hb-small','規定'+h.kiteiCands.join('G・')+'G候補'));else if(h.kiteiG!=null)card.append(mk('div','hb-small','規定'+h.kiteiG+'G'));history.append(card);
  }screen.append(history);
  if(showSummary){const summary=mk('details'),summaryHead=mk('summary');summaryHead.append(mk('span','','実戦のまとめ'));summary.append(summaryHead);
  r.summaryLines.forEach((lines,i)=>{if(r.sessions>1)summary.append(mk('h3','',i+1+'件目 '+hm(sessions[i].startAt)));lines.forEach(line=>summary.append(mk('div','hb-small',line)))});screen.append(summary);}
  const output=mk('button','hb-output','テキスト出力');output.addEventListener('click',()=>{try{const text=window.CheckerConfigs.tokyo_ghoul.template({S:PlayStats.tgCheckerState(r)});outSheet('テキスト出力',text)}catch{toast('文面を作れませんでした')}});screen.append(output);
}
root.TgHanbetsuView={render,get definition(){return root.SlotToolsDefs?.tokyoghoul}};
})(globalThis);
