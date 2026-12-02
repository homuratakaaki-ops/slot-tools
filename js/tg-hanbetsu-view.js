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
function render(screen,{sessions=[],def:d,result:r,showSummary=true,segment='all',hm,outSheet,toast}){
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
// Display projection of the rec definition; parity is verified against rec.
const definition={
  "hits": [
    {
      "label": "レミニセンス",
      "czEnd": {
        "groups": [
          {
            "key": "czCard",
            "label": "CZ終了画面（1枚絵）",
            "options": [
              {
                "k": "kaneki",
                "l": "金木研",
                "h": "デフォルト"
              },
              {
                "k": "touka",
                "l": "霧嶋董香",
                "h": "モードB以上期待度UP"
              },
              {
                "k": "hinami",
                "l": "笛口雛実",
                "h": "モードB以上期待度UP"
              },
              {
                "k": "amon",
                "l": "亜門鋼太朗",
                "h": "モードB以上濃厚"
              },
              {
                "k": "mado",
                "l": "真戸呉緒",
                "h": "モードC以上濃厚"
              },
              {
                "k": "kanekiG",
                "l": "金木研（喰種）",
                "h": "チャンスモード以上濃厚"
              },
              {
                "k": "toukaG",
                "l": "霧嶋董香（喰種）",
                "h": "チャンスモード以上濃厚"
              },
              {
                "k": "tsukiyama",
                "l": "月山習",
                "h": "天国準備モード以上濃厚"
              },
              {
                "k": "rize",
                "l": "神代利世",
                "h": "天国モード濃厚"
              },
              {
                "k": "suzuya",
                "l": "鈴屋什造",
                "h": "偶数設定濃厚"
              },
              {
                "k": "owl",
                "l": "梟",
                "h": "設定4以上濃厚"
              },
              {
                "k": "arima",
                "l": "有馬貴将",
                "h": "設定6濃厚"
              }
            ]
          }
        ]
      }
    },
    {
      "label": "大喰いの利世",
      "czEnd": {
        "groups": [
          {
            "key": "czCard",
            "label": "CZ終了画面（1枚絵）",
            "options": [
              {
                "k": "kaneki",
                "l": "金木研",
                "h": "デフォルト"
              },
              {
                "k": "touka",
                "l": "霧嶋董香",
                "h": "モードB以上期待度UP"
              },
              {
                "k": "hinami",
                "l": "笛口雛実",
                "h": "モードB以上期待度UP"
              },
              {
                "k": "amon",
                "l": "亜門鋼太朗",
                "h": "モードB以上濃厚"
              },
              {
                "k": "mado",
                "l": "真戸呉緒",
                "h": "モードC以上濃厚"
              },
              {
                "k": "kanekiG",
                "l": "金木研（喰種）",
                "h": "チャンスモード以上濃厚"
              },
              {
                "k": "toukaG",
                "l": "霧嶋董香（喰種）",
                "h": "チャンスモード以上濃厚"
              },
              {
                "k": "tsukiyama",
                "l": "月山習",
                "h": "天国準備モード以上濃厚"
              },
              {
                "k": "rize",
                "l": "神代利世",
                "h": "天国モード濃厚"
              },
              {
                "k": "suzuya",
                "l": "鈴屋什造",
                "h": "偶数設定濃厚"
              },
              {
                "k": "owl",
                "l": "梟",
                "h": "設定4以上濃厚"
              },
              {
                "k": "arima",
                "l": "有馬貴将",
                "h": "設定6濃厚"
              }
            ]
          }
        ]
      }
    },
    {
      "label": "エピソードボーナス",
      "atEnd": {
        "groups": []
      }
    },
    {
      "label": "AT直撃"
    },
    {
      "label": "AT",
      "atEnd": {
        "groups": [
          {
            "key": "screen",
            "label": "AT終了画面",
            "options": [
              {
                "k": "kaneki",
                "l": "金木研",
                "h": "デフォルト"
              },
              {
                "k": "amonMado",
                "l": "亜門＆真戸",
                "h": "奇数設定期待度UP"
              },
              {
                "k": "suzuyaShinohara",
                "l": "鈴屋＆篠原",
                "h": "偶数設定期待度UP"
              },
              {
                "k": "rize",
                "l": "神代利世",
                "h": "設定1否定"
              },
              {
                "k": "fueguchi",
                "l": "笛口親子",
                "h": "高設定期待度UP(弱)"
              },
              {
                "k": "yomoItoriUta",
                "l": "四方＆イトリ＆ウタ",
                "h": "高設定期待度UP(強)"
              },
              {
                "k": "kanekiKirishima",
                "l": "金木＆霧嶋",
                "h": "設定4以上濃厚"
              },
              {
                "k": "anteiku",
                "l": "あんていく全員集合",
                "h": "設定6濃厚"
              }
            ]
          },
          {
            "key": "trophy",
            "label": "ナミちゃんトロフィー",
            "options": [
              {
                "k": "none",
                "l": "なし"
              },
              {
                "k": "unseen",
                "l": "見逃した"
              },
              {
                "k": "bronze",
                "l": "銅",
                "h": "設定2以上濃厚"
              },
              {
                "k": "silver",
                "l": "銀",
                "h": "設定3以上濃厚"
              },
              {
                "k": "gold",
                "l": "金",
                "h": "設定4以上濃厚"
              },
              {
                "k": "ghoul",
                "l": "喰柄",
                "h": "設定5以上濃厚"
              },
              {
                "k": "rainbow",
                "l": "虹",
                "h": "設定6濃厚"
              },
              {
                "k": "black",
                "l": "黒",
                "h": "次回トロフィー出現濃厚"
              }
            ]
          }
        ]
      },
      "overPick": {
        "label": "獲得枚数示唆",
        "extra": "獲得枚数示唆",
        "options": [
          {
            "k": "o456",
            "l": "456 OVER",
            "h": "設定4以上濃厚"
          },
          {
            "k": "o666",
            "l": "666 OVER",
            "h": "設定6濃厚"
          },
          {
            "k": "o1000m7",
            "l": "1000-7 OVER",
            "h": "設定6濃厚（993枚獲得時）"
          }
        ]
      }
    },
    {
      "label": "有馬ジャッジメント",
      "czEnd": {
        "groups": []
      }
    },
    {
      "label": "CCGの死神",
      "atEnd": {
        "groups": []
      }
    }
  ],
  "extras": [
    {
      "type": "menu",
      "label": "示唆",
      "title": "示唆",
      "memo": false,
      "items": [
        {
          "kind": "eyecatch",
          "label": "アイキャッチ",
          "groups": [
            {
              "key": "v",
              "label": "アイキャッチ",
              "required": true,
              "options": [
                {
                  "k": "ec_kaneki",
                  "l": "金木研",
                  "h": "デフォルト"
                },
                {
                  "k": "ec_touka",
                  "l": "霧嶋董香",
                  "h": "通常B以上期待度UP"
                },
                {
                  "k": "ec_hinami",
                  "l": "笛口雛実",
                  "h": "通常C以上期待度UP"
                },
                {
                  "k": "ec_tsukiyama",
                  "l": "月山習",
                  "h": "本前兆期待度UP"
                },
                {
                  "k": "ec_rize",
                  "l": "神代利世",
                  "h": "本前兆期待度大幅UP"
                },
                {
                  "k": "ec_kaneki_g",
                  "l": "金木研（喰種化）",
                  "h": "規定G数まで残り100G以内濃厚"
                },
                {
                  "k": "ec_touka_g",
                  "l": "霧嶋董香（喰種化）",
                  "h": "規定G数まで残り100G以内濃厚"
                },
                {
                  "k": "ec_hinami_g",
                  "l": "笛口雛実（喰種化）",
                  "h": "規定G数まで残り100G以内濃厚"
                },
                {
                  "k": "ec_tsukiyama_g",
                  "l": "月山習（喰種化）",
                  "h": "規定G数まで残り100G以内濃厚"
                },
                {
                  "k": "ec_rize_g",
                  "l": "神代利世（喰種化）",
                  "h": "連続演出復活濃厚"
                }
              ]
            }
          ]
        },
        {
          "kind": "inviteG",
          "label": "招待状（規定G数示唆）",
          "groups": [
            {
              "key": "v",
              "label": "招待状（規定G数示唆）",
              "required": true,
              "options": [
                {
                  "k": "ivg_dinner",
                  "l": "今夜のディナーを楽しもう",
                  "h": "デフォルト"
                },
                {
                  "k": "ivg_party",
                  "l": "パーティーの時間は未定だ",
                  "h": "デフォルト"
                },
                {
                  "k": "ivg_no600",
                  "hl": [
                    [
                      "最悪の事態にはならないだろう",
                      "#8BBAF3"
                    ]
                  ],
                  "l": "最悪の事態にはならないだろう",
                  "h": "600G否定"
                },
                {
                  "k": "ivg_eat",
                  "hl": [
                    [
                      "喰うか喰われるかは君次第だ",
                      "#8BBAF3"
                    ]
                  ],
                  "l": "喰うか喰われるかは君次第だ",
                  "h": "残り200G以内 or 500G以上"
                },
                {
                  "k": "ivg_135",
                  "hl": [
                    [
                      "1時35分",
                      "#8BBAF3"
                    ]
                  ],
                  "l": "1時35分に…",
                  "h": "規定100・300・500G示唆"
                },
                {
                  "k": "ivg_246",
                  "hl": [
                    [
                      "2時46分",
                      "#8BBAF3"
                    ]
                  ],
                  "l": "2時46分に…",
                  "h": "規定200・400・600G示唆"
                },
                {
                  "k": "ivg_3ji",
                  "hl": [
                    [
                      "3時まで",
                      "var(--ok)"
                    ]
                  ],
                  "l": "3時までに…",
                  "h": "残り300G以内濃厚"
                },
                {
                  "k": "ivg_2ji",
                  "hl": [
                    [
                      "2時まで",
                      "#F08E8E"
                    ]
                  ],
                  "l": "2時までに…",
                  "h": "残り200G以内濃厚"
                },
                {
                  "k": "ivg_now",
                  "hl": [
                    [
                      "今すぐ",
                      "#C5A2EA"
                    ]
                  ],
                  "l": "今すぐ…",
                  "h": "残り100G以内濃厚"
                }
              ]
            }
          ]
        },
        {
          "kind": "inviteSet",
          "label": "招待状（設定示唆）",
          "groups": [
            {
              "key": "v",
              "label": "招待状（設定示唆）",
              "required": true,
              "options": [
                {
                  "k": "evenDinner",
                  "l": "偶にはディナーでもどうだい",
                  "h": "偶数設定期待度UP"
                },
                {
                  "k": "strangeScent",
                  "l": "不思議な香りだ",
                  "h": "設定1否定"
                },
                {
                  "k": "bookworm",
                  "l": "君はなかなかの活字中毒らしいね",
                  "h": "設定2否定"
                },
                {
                  "k": "booksGood",
                  "l": "本は良いよね…",
                  "h": "設定3否定"
                },
                {
                  "k": "sorry",
                  "l": "僕としたことがすまない",
                  "h": "設定4否定"
                },
                {
                  "k": "enjoy",
                  "hc": "#8BBAF3",
                  "l": "存分に楽しもうじゃないか",
                  "h": "設定4以上濃厚"
                },
                {
                  "k": "specialNight",
                  "hc": "#F2A4CB",
                  "l": "特別な夜を楽しもうじゃないか",
                  "h": "設定6濃厚"
                }
              ]
            }
          ]
        },
        {
          "kind": "zenchouG",
          "label": "ゲーム数前兆",
          "groups": [
            {
              "key": "v",
              "label": "ゲーム数前兆",
              "required": true,
              "options": [
                {
                  "k": "zg50_up",
                  "l": "50G 前兆→東京上空",
                  "h": "CZ以上のチャンス（ハズレても天国濃厚）"
                },
                {
                  "k": "zg50_noUp",
                  "l": "50G 前兆・移行なし",
                  "h": "チャンス以上濃厚"
                },
                {
                  "k": "zg100_noUp",
                  "l": "100G 前兆・移行なし",
                  "h": "天国準備濃厚"
                },
                {
                  "k": "zg150_up",
                  "l": "150G 前兆→東京上空",
                  "h": "本前兆濃厚"
                },
                {
                  "k": "zg150_noUp",
                  "l": "150G 前兆・移行なし",
                  "h": "通常B以上濃厚"
                },
                {
                  "k": "zg200_none",
                  "l": "200G 前兆なし",
                  "h": "天国準備濃厚"
                },
                {
                  "k": "zg200_noUp",
                  "l": "200G 前兆・移行なし",
                  "h": "通常B以上期待度UP"
                },
                {
                  "k": "zg250_up",
                  "l": "250G 前兆→東京上空",
                  "h": "本前兆濃厚"
                },
                {
                  "k": "zg250_noUp",
                  "l": "250G 前兆・移行なし",
                  "h": "通常C以上濃厚"
                },
                {
                  "k": "zg300_noUp",
                  "l": "300G 前兆・移行なし",
                  "h": "チャンス濃厚"
                },
                {
                  "k": "zg400_none",
                  "l": "400G 前兆なし",
                  "h": "通常C濃厚"
                },
                {
                  "k": "zg500_noUp",
                  "l": "500G 前兆・移行なし",
                  "h": "チャンス濃厚"
                },
                {
                  "k": "zg600_up",
                  "l": "600G 前兆→東京上空",
                  "h": "本前兆濃厚"
                },
                {
                  "k": "zg600_noUp",
                  "l": "600G 前兆・移行なし",
                  "h": "本前兆濃厚"
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  "edCards": {
    "cats": [
      {
        "k": "edWhiteW",
        "l": "白・弱",
        "h": "奇数設定示唆(弱)",
        "names": "金木・霧嶋・笛口・永近・西尾・月山",
        "tone": "white"
      },
      {
        "k": "edWhiteS",
        "l": "白・強",
        "h": "奇数設定示唆(強)",
        "names": "芳村・四方・ウタ・イトリ・古間・入見",
        "tone": "white"
      },
      {
        "k": "edBlueW",
        "l": "青・弱",
        "h": "偶数設定示唆(弱)",
        "names": "金木・霧嶋・笛口・ナキ・西尾・月山",
        "tone": "blue"
      },
      {
        "k": "edBlueS",
        "l": "青・強",
        "h": "偶数設定示唆(強)",
        "names": "亜門・篠原・滝澤・真戸（暁・呉緒）・丸手",
        "tone": "blue"
      },
      {
        "k": "edRedW",
        "l": "赤・弱",
        "h": "高設定示唆(弱)",
        "names": "金木・霧嶋（董香）・ヤモリ・霧嶋（絢都）",
        "tone": "red"
      },
      {
        "k": "edRedS",
        "l": "赤・強",
        "h": "高設定示唆(強)",
        "names": "鯱・亜門・篠原・鈴屋",
        "tone": "red"
      },
      {
        "k": "edBrz1",
        "l": "銅・鈴屋什造",
        "h": "設定1否定",
        "tone": "bronze"
      },
      {
        "k": "edBrz2",
        "l": "銅・高槻泉",
        "h": "設定2否定",
        "tone": "bronze"
      },
      {
        "k": "edBrz3",
        "l": "銅・梟",
        "h": "設定3否定",
        "tone": "bronze"
      },
      {
        "k": "edBrz4",
        "l": "銅・エト",
        "h": "設定4否定",
        "tone": "bronze"
      },
      {
        "k": "edSilver",
        "l": "銀・金木研",
        "h": "設定3以上濃厚",
        "tone": "silver"
      },
      {
        "k": "edGold4",
        "l": "金・神代利世",
        "h": "設定4以上濃厚",
        "tone": "gold"
      },
      {
        "k": "edGold5",
        "l": "金・隻眼の梟",
        "h": "設定5以上濃厚",
        "tone": "gold"
      },
      {
        "k": "edRainbow",
        "l": "虹・有馬貴将",
        "h": "設定6濃厚",
        "tone": "rainbow"
      }
    ]
  }
};
root.TgHanbetsuView={render,definition};
})(globalThis);
