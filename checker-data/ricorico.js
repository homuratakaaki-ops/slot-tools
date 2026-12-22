(function(){
  'use strict';
  window.CheckerConfigs=window.CheckerConfigs||{};

  // EP3＝高設定示唆(弱)／EP4＝高設定示唆(強)は3系統とも共通。
  // 出典: ちょんぼりすた様 https://chonborista.com/slot/sammy-slot/261631/（2026-09-23 取得）
  const PROLOGUE=[
    ['ep1','EP1','Time will tell①／デフォルト',0,'P1'],
    ['ep2','EP2','The more the merrier／デフォルト',0,'P2'],
    ['ep3','EP3','Repay evil with evil／高設定示唆(弱)',0,'P3'],
    ['ep4','EP4','Time will tell②／高設定示唆(強)',0,'P4']
  ];
  const RUSH_EP=[
    ['ep1','EP1','Easy does it／デフォルト',0,'R1'],
    ['ep2','EP2','Nothing seek, nothing find／デフォルト',0,'R2'],
    ['ep3','EP3','Opposites attract／高設定示唆(弱)',0,'R3'],
    ['ep4','EP4','Recoil of Lycoris -side千束＆真島-／高設定示唆(強)',0,'R4']
  ];
  const W_EP=[
    ['ep1','EP1','More haste, less speed／デフォルト',0,'W1'],
    ['ep2','EP2','So far, so good／デフォルト',0,'W2'],
    ['ep3','EP3','-sideリコリコ-／高設定示唆(弱)',0,'W3'],
    ['ep4','EP4','-sideハワイ-／高設定示唆(強)',0,'W4']
  ];
  // 筐体上部ランプの色。[id, UI表示名, サブラベル, rank, カード略号]
  // 発光のたびにいずれか1色なので §9-90 の割合表示の対象。
  // 出典: ちょんぼりすた様（2026-09-23 取得）。青と黄は同じ「デフォルト」（原文は rowspan で1セル）。
  const LAMP=[
    ['blue','青','デフォルト',0,'青'],
    ['yellow','黄','デフォルト',0,'黄'],
    ['green','緑','高設定示唆(弱)',0,'緑'],
    ['red','赤','高設定示唆(強)',0,'赤']
  ];
  const TROPHY=[
    ['bronze','銅トロフィー','設定2以上濃厚',2,'銅'],
    ['silver','銀トロフィー','設定3以上濃厚',3,'銀'],
    ['gold','金トロフィー','設定4以上濃厚',4,'金'],
    ['kirin','キリン柄トロフィー','設定5以上濃厚',5,'キ'],
    ['rainbow','虹トロフィー','設定6濃厚',6,'虹']
  ];
  // [id, UI表示名, テンプレ表記, 設定別目安]（テンプレ表記の半角スペースは ▶︎ 位置を揃えるための原文どおりの詰め物）
  // 400G到達時のCZ当選率（ちょんぼりすた様 2026-10-14 取得）:
  // 設定1:10.9% 設定2:11.7% 設定3:14.5% 設定4:16.8% 設定5:19.5% 設定6:25.4%
  const ZONES=[
    ['z0','0g','0g    '],
    ['z100','100g','100g'],
    ['z250','250g','250g'],
    ['z400','400g','400g','設1:10.9%⇔設6:25.4%'],
    ['z600','600g','600g'],
    ['z750','750g','750g']
  ];
  const BONUS_ART=[
    ['appear','一枚絵出現','示唆調査中',0,'絵']
  ];
  // [id, UI表示名, サブラベル, rank, カード略号]
  // 私服はリコリスラッシュ中のキャラとの一致／矛盾で示唆が変わるため行を分ける。
  // 矛盾は設定4以上濃厚なので rank 4 を持たせ、確定演出の集計とグラフに乗せる。
  // 出典: ちょんぼりすた様（2026-09-23 取得）。たきな時の千束私服／千束時のたきな私服が「矛盾」。
  const AT_END=[
    ['def','デフォルト（2パターン）','デフォルト',0,'デ'],
    ['takinaMatch','たきな私服(一致)','高設定示唆(弱)',0,'た一'],
    ['takinaMiss','たきな私服(矛盾)','設定4以上濃厚',4,'た矛'],
    ['chisatoMatch','千束私服(一致)','高設定示唆(弱)',0,'千一'],
    ['chisatoMiss','千束私服(矛盾)','設定4以上濃厚',4,'千矛'],
    ['dress','ドレスコード','高設定示唆(強)',0,'ド'],
    ['kitaoshiage','北押上の風景','設定2以上濃厚',2,'北'],
    ['robota','ロボ太','設定4以上濃厚',4,'ロ'],
    ['hawaii','ハワイ','設定6濃厚',6,'ハ']
  ];
  // テンプレ出力の行（§9-95：なな様の書式は変えない）。[テンプレ表記, 合算するキー]
  // 私服は一致と矛盾を1行にまとめて出す。全角スペースは ▶︎ 位置を揃えるための原文どおりの詰め物。
  const AT_END_TPL=[
    ['デフォ(2ﾊﾟﾀｰﾝ)',['def']],
    ['たきな私服　　',['takinaMatch','takinaMiss']],
    ['千束私服　　　',['chisatoMatch','chisatoMiss']],
    ['ドレスコード　',['dress']],
    ['北押上の風景　',['kitaoshiage']],
    ['ロボ太　　　　',['robota']],
    ['ハワイ🌺　　　',['hawaii']]
  ];
  // [id, UI表示名, テンプレ表記]
  // 分母(cd)＝変換した回数 / 分子(cn)＝そこからCZに当選した回数。
  // 旧4行構成のキー（Xd＝レア役成立数・Xc＝変換した回数・Xw＝からの当選）は
  // normalizeState で cd/cn へ引き継ぐ。旧キーは state に残すが集計・表示には使わない。
  const CONV=[
    ['weak','弱役変換','弱役変換　'],
    ['strong','強役変換','強役変換　']
  ];
  // [stateキー, ①②合算行, ③行, ④行]（テンプレ表記は原文どおり）
  const EP_GROUPS=[
    ['prologue','ﾌﾟﾛﾛｰｸﾞ①.②','ﾌﾟﾛﾛｰｸﾞEP③','ﾌﾟﾛﾛｰｸﾞEP④'],
    ['rush','ﾗｯｼｭ中①.②','ﾗｯｼｭ中EP③','ﾗｯｼｭ中EP④'],
    ['wep','ﾗｯｼｭW①.②','ﾗｯｼｭW EP③','ﾗｯｼｭW EP④']
  ];

  // 通常回転数の入力ソース。[id, チップ表記]
  const GAME_SRC=[
    ['myslo','マイスロで記録'],
    ['real','実機の通常総ゲーム数で記録']
  ];

  // AT直撃（ラッシュ直撃）・幼少期CZの全設定値（ちょんぼりすた様 2026-10-14 取得）:
  // 直撃 1/22429.5・19006.5・15454.1・10809.3・7809.6・6263.7
  // 幼少期CZ 1/3965.0・3706.6・3107.3・2925.9・2425.8・2084.8
  const DEF={
    games:0,
    gameSrc:'myslo',
    // マイスロ：通常ゲーム数（gamesMyslo＝現在。旧版の単欄保存値はここへ引き継ぐ）と総ゲーム数
    gamesMyslo:0,
    gamesMysloStart:0,
    gamesMysloTotal:0,
    gamesMysloTotalStart:0,
    gamesStart:0,
    gamesNow:0,
    counts:{stamp:0,cz:0,at:0,direct:0,child:0,bell:0,bellOther:0,mysteryV:0},
    prologue:{ep1:0,ep2:0,ep3:0,ep4:0},
    rush:{ep1:0,ep2:0,ep3:0,ep4:0},
    wep:{ep1:0,ep2:0,ep3:0,ep4:0},
    trophy:Object.fromEntries(TROPHY.map(v=>[v[0],0])),
    rates:Object.fromEntries(ZONES.flatMap(z=>[[z[0]+'r',0],[z[0]+'w',0]])),
    conv:Object.fromEntries(CONV.flatMap(c=>[[c[0]+'cd',0],[c[0]+'cn',0]])),
    top:{d:0,n:0},
    // 150G到達時の変換高確移行（d＝150G到達回数／n＝移行した回数）。
    // 出典: サミー公式「開発ボイス」2026/9/22
    // https://www.develop-voice.sammy.co.jp/article/ps_lyco_reco/442.html
    // 設定1・2・3:50.0% 設定4:54.7% 設定5:58.6% 設定6:62.5%
    // ※150G以外のゲーム数での変換高確移行には設定差が無いと公式が明言している。
    //   ただし弱リコリス目成立時の変換高確移行には設定差あり（10/12 ちょんぼりすた）。下の weakLyco で記録する。
    // ※変換高確移行時の約10%は帯が表示されない（10/13 ちょんぼりすた）。帯で判定するため実測率は参考値。
    g150:{d:0,n:0},
    // 弱リコリス目成立時の変換高確移行（d＝弱リコリス目成立回数／n＝変換高確へ移行した回数）。
    // 出典: ちょんぼりすた様 https://chonborista.com/slot/sammy-slot/261631/（2026-10-12 更新・2026-10-14 取得）
    // 設定1・2:38.3%（原文は rowspan で1セル） 設定3:39.1% 設定4:41.0% 設定5:43.0% 設定6:44.9%
    // チェリー・スイカ成立時の移行率は約50%（設定差は公表されていない）で、記録しない。
    weakLyco:{d:0,n:0},
    art:Object.fromEntries(BONUS_ART.map(v=>[v[0],0])),
    atEnd:Object.fromEntries(AT_END.map(v=>[v[0],0])),
    lamp:Object.fromEntries(LAMP.map(v=>[v[0],0])),
    img:null,
    iconChoice:null
  };

  function sum(obj){return Object.values(obj||{}).reduce((a,b)=>a+(Number(b)||0),0);}
  function n(obj,key){return Number((obj||{})[key])||0;}
  function num(v){return Math.max(0,Number(v)||0);}

  // ---- 通常回転数（分母）----
  // 分母の出典はこの関数群だけにする（§9-84）。1/x・カード・テンプレは必ず denom() / otherDenom() を通す。
  // 通常時＝denom()、それ以外（CZ・RUSH・ボーナス中）＝otherDenom()。
  function gameSrcOf(S){return (S&&S.gameSrc)==='real'?'real':'myslo';}
  // 通常時の生の差分。負値もそのまま返す（注意表示の判定に使う）。
  function rawDenom(S){
    if(gameSrcOf(S)==='real')return num(S.gamesNow)-num(S.gamesStart);
    return num(S.gamesMyslo)-num(S.gamesMysloStart);
  }
  function denom(S){const v=rawDenom(S);return v>0?v:0;}
  // 総ゲーム数は任意入力。現在が未入力(0)の間は「それ以外」を一切出さない。
  function hasTotal(S){return gameSrcOf(S)==='myslo'&&num(S.gamesMysloTotal)>0;}
  function rawOtherDenom(S){return (num(S.gamesMysloTotal)-num(S.gamesMysloTotalStart))-rawDenom(S);}
  // 通常側の差分が負のとき（denomWarn）は、それを引いて作る「それ以外」も信用できない。
  // 通常側と同じく0扱いにして 1/x を出さない。
  function otherDenom(S){
    if(!hasTotal(S)||denomWarn(S))return 0;
    const v=rawOtherDenom(S);
    return v>0?v:0;
  }
  // 打ち始めより現在が小さいときだけ注意を出す。現在が未入力(0)の間は入力途中とみなす。
  function denomWarn(S){
    if(gameSrcOf(S)==='real')return num(S.gamesNow)>0&&num(S.gamesNow)<num(S.gamesStart);
    return num(S.gamesMyslo)>0&&num(S.gamesMyslo)<num(S.gamesMysloStart);
  }
  // 総ゲーム数の差分が通常ゲーム数の差分を下回る（＝それ以外が負値になる）場合の注意。
  function otherWarn(S){return hasTotal(S)&&rawOtherDenom(S)<0;}
  // 共通ベル合計の分母＝総ゲーム数の差分（通常＋それ以外）。総ゲーム数が未入力なら0。
  // 総差分が通常差分を下回る矛盾入力のときも、誤った分母で1/xを出さないよう0にする。
  function totalDenom(S){
    if(!hasTotal(S)||otherWarn(S))return 0;
    const v=num(S.gamesMysloTotal)-num(S.gamesMysloTotalStart);
    return v>0?v:0;
  }
  // 共通ベルの回数。合計はタップで持たず、常に通常時＋それ以外から作る（§9-84）。
  function bellNormal(S){return n(S.counts,'bell');}
  function bellOther(S){return n(S.counts,'bellOther');}
  function bellTotal(S){return bellNormal(S)+bellOther(S);}
  // カードのメタ行はエンジンが S.games を直接読むため、描画前に必ず同期させる。
  function syncGames(S){if(S)S.games=denom(S);return S?S.games:0;}
  function rate(g,c){return (g>0&&c>0)?'1/'+(g/c).toFixed(1):'';}
  function rateSuffix(g,c){const r=rate(g,c);return r?` / 現在 ${r}`:'';}
  function countRate(g,c){const r=rate(g,c);return r?`${c}回 ${r}`:`${c}回`;}
  function countLine(v){return `${Number(v)||0}回`;}
  // 「n回(1/x)」。分母が無い（総ゲーム数未入力・差分0）ときは回数だけ出す。
  function bellLine(g,c){const r=rate(g,c);return r?`${Number(c)||0}回(${r})`:countLine(c);}
  function detailItem(label,value,hot,text){
    const item={label,value:Number(value)||0,hot:!!hot};
    if(text)item.text=text;
    return item;
  }
  function detailItems(arr,state){return arr.map(c=>detailItem(c[1],n(state,c[0]),c[3]>0));}
  function shown(prefix,items){
    const out=items.filter(item=>item[1]>0).map(item=>`${item[0]}×${item[1]}`);
    return `${prefix} ${out.length?out.join('・'):'—'}`;
  }
  function row(text,value,active,color){return {text,value:Number(value)||0,active:active!==undefined?active:(Number(value)||0)>0,color};}
  function normalizeCounterObject(out,key){
    out[key]=Object.assign({},DEF[key],out[key]||{});
    Object.keys(out[key]||{}).forEach(k=>{out[key][k]=Math.max(0,Number(out[key][k])||0);});
  }
  function rateReach(S,id){return n(S.rates,id+'r');}
  function rateWin(S,id){return n(S.rates,id+'w');}
  function ratio(a,b){return b>0?`${a}/${b} ${(100*a/b).toFixed(0)}%`:'-';}
  function rateText(S,id){return ratio(rateWin(S,id),rateReach(S,id));}
  // 「設1:xx%⇔設6:yy%」の目安は .ct の中に置くと 360〜390px で数字の途中で折り返すか行幅を押し広げるため、
  // 行の下に1行で出す（rowSub）。折り返す場合も「⇔」の前だけにする（各半分を1塊にする）。
  // 「⇔」を含まないサブは従来どおり .ct の中（ctSub）に出す（示唆タブの最強特化ゾーン等）。
  function isRange(sub){return !!sub&&String(sub).indexOf('⇔')>=0;}
  function ctSub(sub){return sub&&!isRange(sub)?`<small class="mn">${sub}</small>`:'';}
  function rowSub(sub){
    if(!isRange(sub))return '';
    return `<small class="mn row-sub">${String(sub).split('⇔').map((p,i)=>`<span class="sub-chunk">${i?'⇔':''}${p}</span>`).join('<wbr>')}</small>`;
  }
  function cycleRow(ctx,id,name,sub){
    const S=ctx.S;
    // 減算モードで「ハズレ」を押すと到達だけが減り、当選回数を下回りうる。
    // n<=d を壊さないよう、減らせるハズレが残っていない場合はボタンを無効化する。
    const canMinus=rateReach(S,id)>rateWin(S,id);
    const missAttrs=ctx.mode<0&&!canMinus?'disabled aria-disabled="true"':`data-bump="rates.${id}r"`;
    return `<div class="crow cycle-row${isRange(sub)?' has-row-sub':''}">
      <div class="ct"><b>${name}</b>${ctSub(sub)}</div>
      <div class="num">${rateWin(S,id)}</div>
      <div class="pct">${rateText(S,id)}</div>
      <div class="cycle-actions">
        <button type="button" class="cycle-btn win" data-bump-many="rates.${id}r,rates.${id}w" data-label="${name} 当選" aria-label="${name} 当選">当選</button>
        <button type="button" class="cycle-btn" ${missAttrs} data-label="${name} ハズレ" aria-label="${name} ハズレ">ハズレ</button>
      </div>${rowSub(sub)}
    </div>`;
  }
  function convDenom(S,id){return n(S.conv,id+'cd');}
  function convHit(S,id){return n(S.conv,id+'cn');}
  function convText(S,id){return `${convHit(S,id)}/${convDenom(S,id)}`;}
  function topDenom(S){return n(S.top,'d');}
  function topHit(S){return n(S.top,'n');}
  function topText(S){return `${topHit(S)}/${topDenom(S)}`;}
  function g150Denom(S){return n(S.g150,'d');}
  function g150Hit(S){return n(S.g150,'n');}
  function g150Text(S){return `${g150Hit(S)}/${g150Denom(S)}`;}
  function weakLycoDenom(S){return n(S.weakLyco,'d');}
  function weakLycoHit(S){return n(S.weakLyco,'n');}
  function weakLycoText(S){return `${weakLycoHit(S)}/${weakLycoDenom(S)}`;}
  // n/d 行の共通描画。§9-87: 減算モードで外れ側を押すと分母だけが減って n>d になりうるため、
  // 減らせる外れが残っていない場合はボタンを無効化して n<=d を操作中も常に保つ。
  function ndRow(ctx,opt){
    const canMinus=opt.d>opt.n;
    const missAttrs=ctx.mode<0&&!canMinus?'disabled aria-disabled="true"':`data-bump="${opt.dPath}"`;
    return `<div class="crow cycle-row ${opt.cls||''}${isRange(opt.sub)?' has-row-sub':''}">
      <div class="ct"><b>${opt.name}</b>${ctSub(opt.sub)}</div>
      <div class="num">${opt.n}</div>
      <div class="pct">${opt.n}/${opt.d}</div>
      <div class="cycle-actions">
        <button type="button" class="cycle-btn win" data-bump-many="${opt.dPath},${opt.nPath}" data-label="${opt.name} ${opt.winLabel}" aria-label="${opt.name} ${opt.winLabel}">${opt.winLabel}</button>
        <button type="button" class="cycle-btn" ${missAttrs} data-label="${opt.name} ${opt.missLabel}" aria-label="${opt.name} ${opt.missLabel}">${opt.missLabel}</button>
      </div>${rowSub(opt.sub)}
    </div>`;
  }
  function convRow(ctx,id,name){
    const S=ctx.S;
    return ndRow(ctx,{name,cls:'conv-row',dPath:`conv.${id}cd`,nPath:`conv.${id}cn`,
      d:convDenom(S,id),n:convHit(S,id),winLabel:'当選',missLabel:'非当選'});
  }
  function topRow(ctx){
    const S=ctx.S;
    return ndRow(ctx,{name:'最強特化ゾーン',sub:'突入率に設定差があると推測（数値は解析待ち）',
      cls:'conv-row top-row',dPath:'top.d',nPath:'top.n',
      d:topDenom(S),n:topHit(S),winLabel:'突入',missLabel:'非突入'});
  }
  function rankText(rank){return rank===6?'6濃厚':rank+'以上';}
  // 終了画面の合計。旧キー（takina / chisato）は移行後も state に残す（§9-59）ため、
  // sum() ではなく現行の行だけを足す。割合表示の分母もこれを使う。
  function atEndTotal(S){return AT_END.reduce((a,c)=>a+n(S.atEnd,c[0]),0);}
  function allCert(S){
    return [
      ...TROPHY.filter(c=>c[3]>0).map(c=>({label:c[1],value:n(S.trophy,c[0]),rank:c[3],order:10+c[3]})),
      // AT終了画面の確定パターン（北押上=2以上 / ロボ太=4以上 / ハワイ=6）。
      // 同じ rank で並んだ場合はトロフィーを優先させるため order を後ろに置く。
      ...AT_END.filter(c=>c[3]>0).map(c=>({label:c[1],value:n(S.atEnd,c[0]),rank:c[3],order:20+c[3]}))
    ];
  }
  function certCount(S){return allCert(S).reduce((a,b)=>a+b.value,0);}
  function certTier(S,rank){return allCert(S).filter(v=>v.rank===rank).reduce((a,b)=>a+b.value,0);}
  function bestCert(S){
    const hit=allCert(S).filter(x=>x.value>0).sort((a,b)=>(b.rank-a.rank)||(a.order-b.order))[0];
    return hit?`確定 ${hit.label}(${rankText(hit.rank)}) ×${hit.value}`:'確定演出 なし';
  }

  // マイスロ欄の2欄1組（開始／現在）。390px でも1行に収まるよう、ラベルを内側に持つ小セルにする。
  function gamePair(title,note,startKey,nowKey,S){
    return `<div class="gpair">
        <div class="gpair-h">${title}${note?`<small>${note}</small>`:''}</div>
        <div class="gpair-row">
          <label class="gcell"><span>開始</span><input type="number" inputmode="numeric" data-number-key="${startKey}" value="${S[startKey]||''}" placeholder="0"></label>
          <label class="gcell"><span>現在</span><input type="number" inputmode="numeric" data-number-key="${nowKey}" value="${S[nowKey]||''}" placeholder="0"></label>
        </div>
      </div>`;
  }
  // 通常回転数セクション。入力ソースをチップで選び、欄は両方DOMに残して表示だけ切り替える
  // （切替で入力値を消さないため。値は state 側に持つので表示の切替だけで済む）。
  function gameSection(ctx){
    const S=ctx.S,src=gameSrcOf(S),g=denom(S),og=otherDenom(S);
    const chips=GAME_SRC.map(v=>
      `<button type="button" class="srcchip${v[0]===src?' on':''}" data-action="gameSrc" data-src="${v[0]}" data-label="通常回転数：${v[1]}" aria-pressed="${v[0]===src?'true':'false'}">${v[1]}</button>`
    ).join('');
    return `<section class="sec">
    <div class="sec-h">通常回転数<span class="sub">通常 ${g}G${hasTotal(S)?`・それ以外 ${og}G`:''}</span></div>
    <style>
      .srcchips{display:flex;gap:8px;margin-bottom:10px}
      .srcchip{flex:1;min-height:48px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#cfc7da;font-weight:800;font-size:13px;padding:6px 8px;line-height:1.25}
      .srcchip.on{border-color:#ff3d8f;background:rgba(255,61,143,.16);color:#fff}
      .gsrc[hidden]{display:none}
      .hint.warn{color:#ff9b9b}
      .gpair+.gpair{margin-top:8px}
      .gpair-h{font-size:11px;font-weight:800;color:var(--txt);letter-spacing:.06em;margin-bottom:6px}
      .gpair-h small{font-size:10px;font-weight:500;color:var(--muted);letter-spacing:0;margin-left:6px}
      .gpair-row{display:flex;gap:8px}
      .gcell{flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 10px;min-height:48px}
      .gcell span{flex:none;font-size:12px;font-weight:700}
      .gcell input{flex:1;min-width:0;width:auto;font-family:var(--seg);font-size:20px;text-align:right;color:var(--gold);background:#0d0a12;border:1px solid var(--line);border-radius:8px;padding:6px 8px}
    </style>
    <div class="srcchips" role="group" aria-label="通常回転数の入力ソース">${chips}</div>
    <div class="gsrc" data-gsrc="myslo" data-field-group="マイスロ"${src==='myslo'?'':' hidden'}>
      ${gamePair('通常ゲーム数','','gamesMysloStart','gamesMyslo',S)}
      ${gamePair('総ゲーム数','任意','gamesMysloTotalStart','gamesMysloTotal',S)}
      ${src==='myslo'&&denomWarn(S)?`<div class="hint warn">通常ゲーム数の現在が開始を下回っています。通常時${hasTotal(S)&&!otherWarn(S)?'とそれ以外':''}の分母は0として扱い、確率表示は行いません。入力を確認してください。</div>`:''}
      ${otherWarn(S)?'<div class="hint warn">総ゲーム数の差分が通常ゲーム数の差分を下回っています。それ以外の分母は0として扱い、確率表示は行いません。入力を確認してください。</div>':''}
      <div class="hint">マイスロの『通常ゲーム数』と『総ゲーム数』を入力します。途中から打ち始めた場合や、途中から数え始めた場合は、その時点の数値を開始欄に入れてください。差分があなたのカウント区間になります。総ゲーム数は任意で、入力するとCZ・RUSH・ボーナス中の共通ベルも確率表示できます。</div>
    </div>
    <div class="gsrc" data-gsrc="real" data-field-group="実機"${src==='real'?'':' hidden'}>
      <div class="inrow"><label>打ち始め時の通常総ゲーム数</label><input type="number" inputmode="numeric" data-number-key="gamesStart" value="${S.gamesStart||''}" placeholder="0"></div>
      <div class="inrow"><label>現在の通常総ゲーム数</label><input type="number" inputmode="numeric" data-number-key="gamesNow" value="${S.gamesNow||''}" placeholder="0"></div>
      ${src==='real'&&denomWarn(S)?'<div class="hint warn">現在の通常総ゲーム数が打ち始めを下回っています。分母は0として扱い、確率表示は行いません。入力を確認してください。</div>':''}
      <div class="hint">実機の通常総ゲーム数を開始と現在で入れます。実機サブ画面の『通常総ゲーム数』を、打ち始めた時点と現在の2回確認して入力してください。差分があなたの遊技分になります。朝イチから打っている場合は打ち始め0で構いません。</div>
    </div>
  </section>`;
  }
  // 共通ベル。3行目の「合計」はタップ不可の表示専用行で、1・2行目から自動合算する。
  // data-c を持たせないことでエンジンの行タップ／＋ボタンの対象から外れる。
  function bellSumRow(ctx){
    const S=ctx.S;
    return `<div class="crow sumrow">
      <div class="lbl"><div class="nm">合計</div><div class="mn hot">設1:1/95.8⇔設6:1/79.1${rateSuffix(totalDenom(S),bellTotal(S))}</div></div>
      <div class="num">${bellTotal(S)}</div>
      <div class="autotag" aria-hidden="true">自動</div>
    </div>`;
  }
  function bellSection(ctx){
    const S=ctx.S;
    return `<section class="sec">
    <div class="sec-h">共通ベル<span class="sub">合計 ${bellTotal(S)}回</span></div>
    <style>
      .sumrow{background:var(--panel2)}
      .sumrow .num{color:var(--gold);text-shadow:0 0 8px rgba(255,201,77,.35)}
      .autotag{flex:none;width:34px;height:34px;border-radius:9px;border:1px dashed var(--line);color:var(--muted);font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center}
    </style>
    <div class="cgrid">
      ${ctx.crow('counts.bell','共通ベル(通常時)',`通常時のカウント${rateSuffix(denom(S),bellNormal(S))}`,0)}
      ${ctx.crow('counts.bellOther','共通ベル(CZ・RUSH・ボーナス中)',`ボーナス中等のカウント${rateSuffix(otherDenom(S),bellOther(S))}`,0)}
      ${bellSumRow(ctx)}
    </div>
    <div class="hint">判別は『合計』の行が最も精度が高いです。共通ベルの出現率は遊技状態を問わず共通のため、通常時とそれ以外を合算した『合計』が最も精度の高い判別材料になります。通常時のみ数える場合は1行目をご覧ください。通常時は右下がり15枚ベルとして出現します。設定1〜3は同値(1/95.8)で、設定4以上で優遇されます。</div>
  </section>`;
  }
  function pageHatsu(ctx){
    const S=ctx.S,g=denom(S);
    return `${gameSection(ctx)}
  ${bellSection(ctx)}
  <section class="sec">
    <div class="sec-h">規定ゲーム数（当選G数帯）<span class="sub">到達 ${ZONES.reduce((a,z)=>a+rateReach(S,z[0]),0)}回</span></div>
    <style>
      .cycle-row .num{min-width:38px}
      .cycle-row .ct{flex:1;min-width:0}
      .cycle-row .ct b,.cycle-row .ct small{display:block}
      /* 文字サイズは明示して固定する。指定が無いとブラウザ既定（b=16px・small≒13px）に
         依存し、150G行のように後から指定を足したときに行ごとで食い違う。
         この3セクション（規定ゲーム数・150G変換高確・変換からのCZ当選）を同じ寸法にする。
         示唆タブの .cycle-row は12px系のままで、今回は揃えていない。 */
      .cycle-row .ct b{font-size:16px}
      /* サブは .lbl 配下ではないので .crow .lbl .mn の淡色が当たらない。他の行のサブに合わせる。 */
      .cycle-row .ct small{font-size:13px;color:var(--muted)}
      /* 目安（⇔あり）は行の下に1行で出す。1段目（名前・数値・ボタン）は目安なしの行と同じ並びのまま。
         万一折り返す幅でも「設1:xx%」「⇔設6:yy%」を各1塊にして「⇔」の前でだけ折り返す。 */
      .cycle-row.has-row-sub{flex-wrap:wrap;row-gap:2px}
      .cycle-row .row-sub{display:block;flex:0 0 100%;font-size:13px;color:var(--muted);line-height:1.3}
      .cycle-row .row-sub .sub-chunk{white-space:nowrap}
      .cycle-row .pct{min-width:92px;text-align:right}
      .cycle-actions{display:flex;gap:6px;margin-left:6px;flex:none}
      .cycle-btn{height:44px;min-width:54px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-weight:900;font-size:12px;padding:0 8px;white-space:nowrap;writing-mode:horizontal-tb;line-height:1;display:flex;align-items:center;justify-content:center}
      .cycle-btn.win{color:#ffc94d}
      .minus .cycle-btn{border-color:rgba(255,91,91,.55);color:#ff9b9b}
      .cycle-btn[disabled]{opacity:.4}
    </style>
    <div class="cgrid">${ZONES.map(z=>cycleRow(ctx,z[0],z[1],z[3])).join('')}</div>
    <div class="hint">各ゾーン到達時に記録。当選したら当選側を押してください。減算モードでは「当選」が到達と当選の両方を、「ハズレ」が到達だけを1つ戻します。戻せるハズレが残っていない場合、そのボタンは押せません。</div>
    <div class="hint">ラッシュ50終了後の短縮天井は判定が難しいため記録対象外です（使い方参照）</div>
  </section>
  <section class="sec">
    <div class="sec-h">150G到達時の変換高確<span class="sub">${g150Text(S)}</span></div>
    <style>
      /* 数値列は下限だけを決める。桁が増えれば内容に合わせて広がる（その分ラベルが詰まる）。 */
      .g150-row .num{min-width:30px}
      .g150-row .pct{min-width:44px}
      .g150-row .cycle-btn{min-width:54px;padding:0 6px}
      /* この行だけ左右を詰めてラベル列を広げる（目安は 10/14 から行の下に1行で出す）。
         ボタンは幅が縮んでも高さ44px・幅54px以上を保つ。 */
      .g150-row{padding-left:6px;padding-right:6px}
      .g150-row .cycle-actions{margin-left:4px;gap:4px}
    </style>
    <div class="cgrid">
      ${ndRow(ctx,{name:'150G変換高確',sub:'設1:50.0%⇔設6:62.5%',
        cls:'conv-row g150-row',dPath:'g150.d',nPath:'g150.n',
        d:g150Denom(S),n:g150Hit(S),winLabel:'移行',missLabel:'非移行'})}
    </div>
    <div class="hint">150G到達時だけ記録します。150G到達後、152〜153G付近で高確の帯が出れば変換高確へ移行しています。帯が出なければ非移行として記録してください。150G以外での変換高確移行には設定差がないため、150G到達時のみ記録します。設定1〜3は同値(50.0%)、設定4は54.7%、設定5は58.6%。変換高確に移行しても約1割は帯が出ません。帯で判定するため、この実測率は参考値です。</div>
  </section>
  <section class="sec">
    <div class="sec-h">弱リコリス目の変換高確<span class="sub">${weakLycoText(S)}</span></div>
    <div class="cgrid">
      ${ndRow(ctx,{name:'弱ﾘｺﾘｽ目変換高確',sub:'設1:38.3%⇔設6:44.9%',
        cls:'conv-row g150-row',dPath:'weakLyco.d',nPath:'weakLyco.n',
        d:weakLycoDenom(S),n:weakLycoHit(S),winLabel:'成功',missLabel:'失敗'})}
    </div>
    <div class="hint">弱リコリス目成立後、数G以内に帯が出れば移行です。帯が出なくても約1割は移行しているため参考値です。チェリー・スイカ経由（約50%・設定差は公表されていません）は記録しません。</div>
  </section>
  <section class="sec">
    <div class="sec-h">変換からのCZ当選<span class="sub">弱 ${convText(S,'weak')}・強 ${convText(S,'strong')}</span></div>
    <style>
      .conv-row .pct{min-width:56px}
      .conv-row .cycle-btn{min-width:62px}
    </style>
    <div class="cgrid">
      ${convRow(ctx,'weak','弱役変換')}
      ${convRow(ctx,'strong','強役変換')}
    </div>
    <div class="hint">変換が発生するたびに、そこからCZに当選したかを記録します。分母が変換した回数、分子がCZ当選回数です。減算モードでは「当選」が分母と当選の両方を、「非当選」が分母だけを1つ戻します。戻せる「非当選」が残っていない場合、そのボタンは押せません。</div>
  </section>
  <section class="sec">
    <div class="sec-h">初当り<span class="sub">通常 ${g||0}G</span></div>
    <div class="cgrid">
      ${ctx.crow('counts.stamp','スタンプカードからCZ','12マス貯めて当選した回数（設定差は解析未掲載・記録のみ）',0)}
      ${ctx.crow('counts.cz','CZ(オポジット)',`設1:1/198.7⇔設6:1/169.4${rateSuffix(g,n(S.counts,'cz'))}`,0)}
      ${ctx.crow('counts.at','AT初当り',`設1:1/328.8⇔設6:1/256.7${rateSuffix(g,n(S.counts,'at'))}`,1)}
      ${ctx.crow('counts.direct','AT直撃','設1:1/22429.5⇔設6:1/6263.7（出現率が低いため1/x表示なし）',1)}
      ${ctx.crow('counts.child','幼少期CZ(ファースト)','設1:1/3965.0⇔設6:1/2084.8（出現率が低いため1/x表示なし）',1)}
      ${ctx.crow('counts.mysteryV','謎Vストック','高設定ほど優遇(数値は非公表)',0)}
    </div>
    <div class="hint">この2項目は1/x表示を行いません。AT直撃と幼少期CZは出現率が低いため、引けた場合の判別材料として扱ってください。出現率が低く1日では分母が足りないため、この2項目は1/x表示を行いません。</div>
    <div class="hint">全才能LV2かつG数HOLDなら獲得。ラッシュ直撃・850G天井・アフターエピソード経由以外のラッシュ突入時が対象です。獲得確率は高設定ほど優遇されていますが、設定別の数値は公表されていないため記録のみで、テンプレ出力（なな様書式）には含めません。</div>
  </section>`;
  }
  function pageSuggest(ctx){
    const S=ctx.S;
    return `<section class="sec">
    <div class="sec-h">プロローグエピソード<span class="sub">計${sum(S.prologue)}回</span></div>
    <div class="cgrid">${PROLOGUE.map(c=>ctx.crow('prologue.'+c[0],c[1],c[2],0,n=>ctx.pct(n,sum(S.prologue)))).join('')}</div>
    <div class="hint">プロローグで発生したエピソードを記録します。EP3が高設定示唆(弱)、EP4が高設定示唆(強)です。エピソード名は表示されないため、内容や画像で判断してください。</div>
  </section>
  <section class="sec">
    <div class="sec-h">RUSH中エピソードボーナス<span class="sub">計${sum(S.rush)}回</span></div>
    <div class="cgrid">${RUSH_EP.map(c=>ctx.crow('rush.'+c[0],c[1],c[2],0,n=>ctx.pct(n,sum(S.rush)))).join('')}</div>
    <div class="hint">EP名は液晶左上に出ます。RUSH中のエピソードボーナスで発生したエピソードを記録します。EP3が高設定示唆(弱)、EP4が高設定示唆(強)です。エピソード名は液晶左上に表示されます。</div>
  </section>
  <section class="sec">
    <div class="sec-h">W中エピソードボーナス<span class="sub">計${sum(S.wep)}回</span></div>
    <div class="cgrid">${W_EP.map(c=>ctx.crow('wep.'+c[0],c[1],c[2],0,n=>ctx.pct(n,sum(S.wep)))).join('')}</div>
    <div class="hint">W中のエピソードボーナスで発生したエピソードを記録します。EP3が高設定示唆(弱)、EP4が高設定示唆(強)です。エピソード名は液晶左上に表示されます。</div>
  </section>
  <section class="sec">
    <div class="sec-h">上位AT突入時の最強特化ゾーン<span class="sub">${topText(S)}</span></div>
    <style>
      .cycle-row .num{min-width:38px}
      .cycle-row .ct{flex:1;min-width:0}
      .cycle-row .ct b,.cycle-row .ct small{display:block}
      .cycle-row .ct small{font-size:9.5px;color:var(--muted);line-height:1.3}
      .cycle-row .pct{min-width:92px;text-align:right}
      .cycle-actions{display:flex;gap:6px;margin-left:6px;flex:none}
      .cycle-btn{height:44px;min-width:54px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-weight:900;font-size:12px;padding:0 8px;white-space:nowrap;writing-mode:horizontal-tb;line-height:1;display:flex;align-items:center;justify-content:center}
      .cycle-btn.win{color:#ffc94d}
      .minus .cycle-btn{border-color:rgba(255,91,91,.55);color:#ff9b9b}
      .cycle-btn[disabled]{opacity:.4}
      .top-row .pct{min-width:56px}
      .top-row .cycle-btn{min-width:62px}
    </style>
    <div class="cgrid">${topRow(ctx)}</div>
    <div class="hint">上位AT突入ごとの分母/分子です。上位ATに突入するたびに、レジェンダリーリコリス（Legendary Lycoris）へ突入したかを記録します。分母が上位AT突入回数、分子がレジェンダリーリコリス突入回数です。突入率に設定差があると推測されていますが数値は解析待ちのため、現時点では記録のみとして扱ってください。</div>
  </section>
  <section class="sec">
    <div class="sec-h">サミートロフィー<span class="sub">計${sum(S.trophy)}回</span></div>
    <div class="cgrid">${TROPHY.map(c=>ctx.crow('trophy.'+c[0],c[1],c[2],c[3]>0)).join('')}</div>
  </section>
  <section class="sec">
    <div class="sec-h">ボーナス中一枚絵<span class="sub">計${sum(S.art)}回</span></div>
    <div class="cgrid">${BONUS_ART.map(c=>ctx.crow('art.'+c[0],c[1],c[2],0)).join('')}</div>
  </section>
  <section class="sec">
    <div class="sec-h">AT終了画面<span class="sub">計${atEndTotal(S)}回</span></div>
    <div class="cgrid">${AT_END.map(c=>ctx.crow('atEnd.'+c[0],c[1],c[2],c[3]>0,n=>ctx.pct(n,atEndTotal(S)))).join('')}</div>
    <div class="hint">RUSH中と同じキャラの私服なら一致、違えば矛盾。リコリスラッシュ中のキャラ(たきな/千束)と同じキャラの私服なら一致、違うキャラなら矛盾で記録してください。上位ST(リコリスラッシュW)終了後の私服は、キャラを問わず一致側で記録します(設定4以上の判別には使えないため)。</div>
  </section>
  <section class="sec">
    <div class="sec-h">筐体上部ランプの色<span class="sub">計${sum(S.lamp)}回</span></div>
    <div class="cgrid">${LAMP.map(c=>ctx.crow('lamp.'+c[0],c[1],c[2],0,n=>ctx.pct(n,sum(S.lamp)))).join('')}</div>
    <div class="hint">発光したら色を記録します。エンディング中のレア役成立時、またはST中に1000pt到達後のボーナス消化中のレア役成立時に、筐体上部のランプが発光して設定を示唆します。</div>
  </section>`;
  }

  // なな様完成版テンプレの行構成・表記・空行位置に一致させる。
  // 未記録でも全行を出す（テンプレが記入枠として全行並ぶ形式のため）。
  // 例外はサミートロフィーのみで、出現時だけ見出しごと追記する。
  function pageReference(){
    const {render,table,panel,pair,signTables,pct,freq,odds}=window.checkerRefTools();
    const spec=odds(['CZ','ST'],[[198.7,328.8,97.9],[196.9,323.4,98.9],[191.3,312.1,101.3],[183.3,288.3,106.1],[175.9,271.6,110.4],[169.4,256.7,114.6]])+
      panel('CZ間・ST間の天井',table(['条件','CZ間','ST間'],[['通常','600G＋α','850G＋α'],['設定変更・ST駆け抜け後','250G＋α','600G＋α']])+
        '<p>駆け抜けはボーナスを引けずウォールナットハックが発動しなかった場合。850G到達時はVストックも抽選。短縮時の600Gでは成功濃厚のCZを経由します。上位CZ失敗後はST間最大250G＋αでST濃厚のCZです。</p>');
    const diff=panel('共通ベル・ラッシュ直撃・幼少期CZ',freq(['共通ベル','直撃','幼少期CZ'],[[95.8,22429.5,3965],[95.8,19006.5,3706.6],[95.8,15454.1,3107.3],[87.6,10809.3,2925.9],[83.2,7809.6,2425.8],[79.1,6263.7,2084.8]])+
      '<p>通常時の共通ベルは右下がり15枚。ナビ区間では色押し15枚ベルでセグ0が目安（推定）です。</p>',true)+
      panel('変換高確への移行・400GでのCZ',pct(['150G','弱リコリス目','400GのCZ'],[[50,38.3,10.9],[50,38.3,11.7],[50,39.1,14.5],[54.7,41,16.8],[58.6,43,19.5],[62.5,44.9,25.4]])+'<p>左2列は変換高確移行率。150Gで移行しても約1割で帯が出ません。</p>')+
      panel('ラッシュ50終了時の短縮天井',pct(['250G','400G','600G','750G'],[[0.8,2.3,1.2,7.4],[0.8,2.7,1.2,7.4],[1.2,3.1,1.6,7.4],[2,5.1,2.3,7.4],[2.7,7,3.1,7.4],[3.5,7.8,4.7,7.4]])+'<p>CZ最終ゲームでの告知や復活が目印。それより早い告知では短縮か判別困難です。</p>');
    const signs=signTables([['ST終了画面',AT_END,'私服の一致・矛盾はラッシュのキャラと比較。上位ST終了時は矛盾でも高設定示唆（弱）です。'],['サミートロフィー',TROPHY],['筐体上部ランプ',LAMP],['プロローグ',PROLOGUE],['RUSH中のエピソード',RUSH_EP],['W中のエピソード',W_EP]]);
    const play=pair('規定ゲーム数と前兆','抽選','注目するG数',[['CZの好機','0・400・750G〜'],['CZの強いゾーン','100・250・600G〜'],['変換高確','50・450Gで50%、150Gで50%以上、300Gで濃厚、650Gで25%']],'BARステージは前兆に期待。CZ失敗時はアイキャッチで復活や短縮の示唆を確認します。',true)+
      panel('前兆MAP｜青1・緑2・赤3PT',table(['合計PT','本前兆期待度'],[[2,'約9.2%'],[3,'約12.4%'],[4,'約16.8%'],[5,'約22.3%'],[6,'約50.6%'],[7,'約72.2%'],[8,'約92.4%'],[9,'約98.2%'],['10〜13','濃厚']],true)+'<p>9マス目に発展せず前兆が続けば好機。Vマスはラッシュ直撃濃厚。</p><a href="/tools/lycoris-map/">前兆MAPポイントチェッカー</a>')+
      pair('前兆MAP｜色の組み合わせ','条件','示唆',[['10PTで緑なし','ラッシュ直撃濃厚'],['11PTで赤なし','幼少期CZ以上濃厚'],['11PTで青なし','ラッシュ直撃濃厚'],['12・13PTで赤なし','ラッシュ直撃濃厚']]);
    return render([spec,diff,signs,play],'<a target="_blank" rel="noopener" href="'+window.CheckerConfigs.ricorico.sourceUrl+'">ちょんぼりすた様の解析ページ（12/22確認）</a>');
  }
  function tplText(ctx){
    const S=ctx.S,g=denom(S),og=otherDenom(S);
    const L=['設定判別メモ｜スマスロ リコリス・リコイル',`通常 ${g||0}G`,'_______','',
      `■ｽﾀﾝﾌﾟｶｰﾄﾞからCZ▶︎ ${countLine(n(S.counts,'stamp'))}`,
      '',
      '■規定ゲーム数'];
    ZONES.forEach(z=>L.push(`${z[2]}▶︎ ${rateWin(S,z[0])}/${rateReach(S,z[0])}`));
    L.push('',`■150G変換高確▶︎ ${g150Text(S)}`);
    L.push(`■弱ﾘｺﾘｽ目変換高確▶︎ ${weakLycoText(S)}`);
    L.push('','■変換からのCZ当選');
    CONV.forEach(c=>L.push(`${c[2]}▶︎ ${convHit(S,c[0])}/${convDenom(S,c[0])}`));
    L.push('',
      `■CZ(ｵﾎﾟｼﾞｯﾄ)▶︎ ${countLine(n(S.counts,'cz'))}`,
      `■幼少期CZ(ﾌｧｰｽﾄ)▶︎ ${countLine(n(S.counts,'child'))}`,
      '↪︎(1/3965〜1/2084)',
      '',
      `■AT初当り▶︎ ${countLine(n(S.counts,'at'))}`,
      `■AT直撃(1/22429〜1/6263)▶︎ ${countLine(n(S.counts,'direct'))}`,
      '',
      `■上位突入時 最強特化ｿﾞｰﾝ▶︎ ${topText(S)}`,
      '↪︎ﾚｼﾞｪﾝﾀﾞﾘｰﾘｺﾘｽ',
      '',
      '■エピソード');
    EP_GROUPS.forEach((grp,i)=>{
      const st=S[grp[0]];
      if(i>0)L.push('');
      L.push(`${grp[1]}▶︎ ${countLine(n(st,'ep1')+n(st,'ep2'))}`);
      L.push(`${grp[2]}▶︎ ${countLine(n(st,'ep3'))}`);
      L.push(`${grp[3]}▶︎ ${countLine(n(st,'ep4'))}`);
    });
    // 終了画面の見出し注記は なな様v2 原文どおり（示唆が判明したため復活させた）
    L.push('',`■ボーナス中一枚絵▶︎ ${countLine(sum(S.art))}`,'','■終了画面(私服はﾗｯｼｭとｷｬﾗ矛盾で456)');
    // 私服は一致＋矛盾の合計を1行で出す（なな様の行構成を変えない・§9-95）
    AT_END_TPL.forEach(t=>L.push(`${t[0]}▶︎ ${countLine(t[1].reduce((a,k)=>a+n(S.atEnd,k),0))}`));
    if(sum(S.trophy)>0){
      L.push('','■サミートロフィー');
      TROPHY.filter(c=>n(S.trophy,c[0])>0)
        .forEach(c=>L.push(`${c[1]}▶︎ ${countLine(n(S.trophy,c[0]))}`));
    }
    // 共通ベルはなな様書式の末尾に置く。全角スペースは ▶︎ 位置を「それ以外」に揃えるための詰め物。
    L.push('','■共通ベル',
      `通常時　▶︎ ${bellLine(g,bellNormal(S))}`,
      `それ以外▶︎ ${bellLine(og,bellOther(S))}`,
      `合計　　▶︎ ${bellLine(totalDenom(S),bellTotal(S))}`);
    L.push('','by slot-tools.jp');
    const credit=ctx.nanaCreditText('text');
    if(credit)L.push(credit);
    L.push('解析出典:ちょんぼりすた様');
    return L.join('\n');
  }
  function detail(ctx){
    const S=ctx.S,g=denom(S),og=otherDenom(S);
    return [
      {title:'初当り',items:[
        detailItem('スタンプカードからCZ',n(S.counts,'stamp'),0),
        detailItem('CZ当選',n(S.counts,'cz'),0),
        detailItem('AT初当り',n(S.counts,'at'),1),
        detailItem('AT直撃',n(S.counts,'direct'),1),
        detailItem('幼少期CZ突入',n(S.counts,'child'),1),
        detailItem('謎Vストック',n(S.counts,'mysteryV'),0)
      ]},
      {title:'共通ベル',items:[
        {label:'合計',value:bellTotal(S),hot:true,
         text:`合計 ${bellLine(totalDenom(S),bellTotal(S))}`,show:bellTotal(S)>0},
        {label:'通常時',value:bellNormal(S),hot:false,
         text:`通常時 ${bellLine(g,bellNormal(S))}`,show:bellNormal(S)>0},
        {label:'それ以外',value:bellOther(S),hot:false,
         text:`それ以外 ${bellLine(og,bellOther(S))}`,show:bellOther(S)>0}
      ]},
      {title:'変換からのCZ当選',items:CONV.map(c=>
        ({label:c[1],value:convHit(S,c[0]),hot:false,text:`${c[1]} ${convText(S,c[0])}`,show:convDenom(S,c[0])>0}))},
      {title:'150G到達時の変換高確',items:[
        {label:'150G 変換高確移行',value:g150Hit(S),hot:true,text:`150G 変換高確移行 ${g150Text(S)}`,show:g150Denom(S)>0}
      ]},
      {title:'弱リコリス目の変換高確',items:[
        {label:'弱ﾘｺﾘｽ目 変換高確移行',value:weakLycoHit(S),hot:true,text:`弱ﾘｺﾘｽ目 変換高確移行 ${weakLycoText(S)}`,show:weakLycoDenom(S)>0}
      ]},
      {title:'上位AT突入時の最強特化ゾーン',items:[
        {label:'レジェンダリーリコリス',value:topHit(S),hot:false,text:`レジェンダリーリコリス ${topText(S)}`,show:topDenom(S)>0}
      ]},
      {title:'プロローグエピソード',items:detailItems(PROLOGUE,S.prologue),percent:true},
      {title:'RUSH中エピソードボーナス',items:detailItems(RUSH_EP,S.rush),percent:true},
      {title:'W中エピソードボーナス',items:detailItems(W_EP,S.wep),percent:true},
      {title:'サミートロフィー',items:detailItems(TROPHY,S.trophy)},
      {title:'規定ゲーム数',items:ZONES.map(z=>({label:z[1],value:rateWin(S,z[0]),hot:false,text:`${z[1]} ${rateWin(S,z[0])}/${rateReach(S,z[0])}`,show:rateReach(S,z[0])>0}))},
      {title:'ボーナス中一枚絵',items:detailItems(BONUS_ART,S.art)},
      // 詳細カードは一致／矛盾を分けて出す（テンプレは合算・§9-95）
      {title:'AT終了画面',items:detailItems(AT_END,S.atEnd),percent:true},
      {title:'筐体上部ランプ',items:detailItems(LAMP,S.lamp),percent:true}
    ];
  }

  window.CheckerConfigs.ricorico={
    nanaCollab:true,
    // 実戦中のUI（タブごとのスクロール位置・説明の折りたたみ・データ操作・44pxのタップ領域・
    // 入力欄のラベル）。2026-09-23 時点ではリコリコのみに適用する（夢爽の裁定）。
    uiV2:true,
    storageKey:'ricorico-checker-v1',
    defaults:DEF,
    mergeKeys:['counts','prologue','rush','wep','trophy','rates','conv','top','g150','weakLyco','art','atEnd','lamp'],
    sourceUrl:'https://chonborista.com/slot/sammy-slot/261631/',
    actions:{
      // 入力ソースの切替。カウンタではないので減算モードでも同じ動作をする（値は消さない）。
      gameSrc:(ctx,ds)=>{
        const v=ds.src==='real'?'real':'myslo';
        if(gameSrcOf(ctx.S)===v)return false;
        ctx.S.gameSrc=v;
        syncGames(ctx.S);
        return '通常回転数：'+(GAME_SRC.find(x=>x[0]===v)||[,''])[1];
      }
    },
    normalizeState:(out,src)=>{
      out.gameSrc=gameSrcOf(out);
      ['gamesMyslo','gamesMysloStart','gamesMysloTotal','gamesMysloTotalStart','gamesStart','gamesNow']
        .forEach(k=>{out[k]=num(out[k]);});
      // 旧版（単欄）の保存値はマイスロの「現在」欄へ引き継ぐ。開始欄は0のままなので分母は従来と一致する。
      // storageKey は v1 のまま（キー追加のみ）。
      if((src||{}).gamesMyslo===undefined&&!out.gamesMyslo)out.gamesMyslo=num((src||{}).games);
      out.games=denom(out);
      ['counts','prologue','rush','wep','trophy','art','atEnd','lamp'].forEach(key=>normalizeCounterObject(out,key));
      // 私服の一致／矛盾への分割（2026-09-23）。旧キーは矛盾かどうかを判別できないため、
      // 確定演出に数えない「一致」側へ寄せる（安全側）。新キーが保存データに無いときだけ移す
      // ので、移行後の再読み込みで二重に足さない。旧キーは消さずに残す（§9-59）。
      const srcAtEnd=(src||{}).atEnd||{};
      [['takina','takinaMatch'],['chisato','chisatoMatch']].forEach(pair=>{
        if(srcAtEnd[pair[1]]===undefined)out.atEnd[pair[1]]=Math.max(0,Number(srcAtEnd[pair[0]])||0);
      });
      out.rates=Object.assign({},DEF.rates,out.rates||{});
      Object.keys(out.rates).forEach(k=>{out.rates[k]=Math.max(0,Number(out.rates[k])||0);});
      ZONES.forEach(z=>{if(out.rates[z[0]+'w']>out.rates[z[0]+'r'])out.rates[z[0]+'r']=out.rates[z[0]+'w'];});
      out.conv=Object.assign({},DEF.conv,out.conv||{});
      Object.keys(out.conv).forEach(k=>{out.conv[k]=Math.max(0,Number(out.conv[k])||0);});
      // 旧4行構成（Xd＝レア役成立数／Xc＝変換した回数／Xw＝からの当選）からの引き継ぎ。
      // 新キーが保存データに無い場合だけ移す（cd/cn を書いた後の再読み込みで二重移行しない）。
      const srcConv=(src||{}).conv||{};
      CONV.forEach(c=>{
        if(srcConv[c[0]+'cd']===undefined)out.conv[c[0]+'cd']=Math.max(0,Number(srcConv[c[0]+'c'])||0);
        if(srcConv[c[0]+'cn']===undefined)out.conv[c[0]+'cn']=Math.max(0,Number(srcConv[c[0]+'w'])||0);
      });
      CONV.forEach(c=>{if(out.conv[c[0]+'cn']>out.conv[c[0]+'cd'])out.conv[c[0]+'cd']=out.conv[c[0]+'cn'];});
      out.top=Object.assign({},DEF.top,out.top||{});
      Object.keys(out.top).forEach(k=>{out.top[k]=Math.max(0,Number(out.top[k])||0);});
      if(out.top.n>out.top.d)out.top.d=out.top.n;
      out.g150=Object.assign({},DEF.g150,out.g150||{});
      Object.keys(out.g150).forEach(k=>{out.g150[k]=Math.max(0,Number(out.g150[k])||0);});
      if(out.g150.n>out.g150.d)out.g150.d=out.g150.n;
      // 弱リコリス目の変換高確（2026-10-14 追加）。旧データに無ければ {d:0,n:0}。
      out.weakLyco=Object.assign({},DEF.weakLyco,out.weakLyco||{});
      Object.keys(out.weakLyco).forEach(k=>{out.weakLyco[k]=Math.max(0,Number(out.weakLyco[k])||0);});
      if(out.weakLyco.n>out.weakLyco.d)out.weakLyco.d=out.weakLyco.n;
      return out;
    },
    share:{title:'スマスロ リコリス・リコイル 設定判別メモ',hashtags:'#リコリコ #設定判別'},
    // 描画のたびに分母を作り直す。エンジンはカードのメタ行で S.games を直接読むため、
    // ページ生成（カードページ含む）より前にここで同期させておく。
    pages:(ctx,pageCard)=>{
      syncGames(ctx.S);
      return [()=>pageHatsu(ctx),()=>pageSuggest(ctx),pageReference,pageCard];
    },
    template:tplText,
    compactTemplate:tplText,
    card:{
      title:'スマスロ リコリス・リコイル',
      titleFitMax:680,
      gameLabel:'通常',
      footerTags:'#リコリコ #設定判別',
      downloadName:'ricorico_check.png',
      detailDownloadName:'ricorico_check_detail.png',
      detail:detail,
      blocks:ctx=>{
        const S=ctx.S,g=syncGames(S);
        // 1/x が出せる項目は、回数を見出し側へ寄せて値を確率にする（枠が222pxしかないため）
        const at=n(S.counts,'at'),cz=n(S.counts,'cz');
        return [
          [rate(g,at)?`AT初当り ${at}回`:'AT初当り',rate(g,at)||`${at}回`],
          [rate(g,cz)?`CZ当選 ${cz}回`:'CZ当選',rate(g,cz)||`${cz}回`],
          ['トロフィー',sum(S.trophy)+'回'],
          ['確定演出','計'+certCount(S)+'回']
        ];
      },
      chart:ctx=>({
        title:'示唆分布',
        x:150,
        step:160,
        width:80,
        items:[
          {label:'2+',value:certTier(ctx.S,2)},
          {label:'3+',value:certTier(ctx.S,3)},
          {label:'4+',value:certTier(ctx.S,4)},
          {label:'5+',value:certTier(ctx.S,5)},
          {label:'6',value:certTier(ctx.S,6)}
        ]
      }),
      bottom:ctx=>{
        const S=ctx.S,g=syncGames(S);
        return {
          title:'サマリー',
          // 右列が6行になったので行間を詰める。最終行 752+5*36=932 で、
          // フッタ（slot-tools.jp・y=976）に掛からない上限 936 の内側に収める。
          startY:752,
          rowGap:36,
          fontSize:23,
          columns:[
            {x:70,items:[
              row(bestCert(S),certCount(S),certCount(S)>0,'#ffc94d'),
              row(`AT初当り ${countRate(g,n(S.counts,'at'))}`,n(S.counts,'at')),
              row(`CZ当選 ${countRate(g,n(S.counts,'cz'))}`,n(S.counts,'cz')),
              row(`AT直撃 ${n(S.counts,'direct')}回 / 幼少期CZ ${n(S.counts,'child')}回`,
                  n(S.counts,'direct')+n(S.counts,'child')),
              row(`通常回転 ${g}G`,g),
              // 左列は5行だったので、右列の6行に合わせて1行足しても最終行のYは変わらない。
              row(`謎Vストック ${n(S.counts,'mysteryV')}回`,n(S.counts,'mysteryV'))
            ]},
            {x:560,items:[
              row(`確定演出 計${certCount(S)}回`,certCount(S),certCount(S)>0,'#ffc94d'),
              row(shown('トロフィー',[['銅',n(S.trophy,'bronze')],['銀',n(S.trophy,'silver')],['金',n(S.trophy,'gold')],['キ',n(S.trophy,'kirin')],['虹',n(S.trophy,'rainbow')]]),sum(S.trophy)),
              row(shown('プロローグ',[['1',n(S.prologue,'ep1')],['2',n(S.prologue,'ep2')],['3',n(S.prologue,'ep3')],['4',n(S.prologue,'ep4')]]),sum(S.prologue)),
              row(shown('RUSH中EP',[['1',n(S.rush,'ep1')],['2',n(S.rush,'ep2')],['3',n(S.rush,'ep3')],['4',n(S.rush,'ep4')]]),sum(S.rush)),
              row(shown('W中EP',[['1',n(S.wep,'ep1')],['2',n(S.wep,'ep2')],['3',n(S.wep,'ep3')],['4',n(S.wep,'ep4')]]),sum(S.wep)),
              row(shown('上部ランプ',LAMP.map(c=>[c[4],n(S.lamp,c[0])])),sum(S.lamp))
            ]}
          ]
        };
      }
    }
  };
})();
