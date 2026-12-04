'use strict';
(function(root){
  root.SlotToolsDefs=root.SlotToolsDefs||{};
  root.SlotToolsDefs.tokyoghoul={
  name:"東京喰種",
  hanbetsuScreen:true,
  rareFixHidden:true,resetJudge:true,hitMarks:true,rareButtonSub:"精神世界",hintLabelOnly:true,
  kiteiChoices:[50,100,150,200,250,300,400,500,600],
  rareSection:{label:"精神世界",extra:"精神世界",buttons:[
    {kind:"spirit",key:"g13",label:"残り10G"},{kind:"spirit",key:"g23",label:"残り20G"},{kind:"spirit",key:"g33",label:"残り30G"},
    {kind:"weakCherryMiss",key:"miss",label:"精神世界中の弱🍒ハズレ",wide:true}
  ]},
  lcdG:true,
  // 着席時の項目（値はキー、表示は optionLabels）
  setup:[
    {key:"c3",label:"CZスルー回数",type:"num"},
    {key:"seatState",label:"着席時の状況",type:"select",
      options:["resetConfirmed","resetGuess","resetNoAt","keepConfirmed","unknown"],
      optionLabels:{resetConfirmed:"リセット確認",resetGuess:"リセット推定",resetNoAt:"リセット後・AT未当選（途中から）",keepConfirmed:"据え置き確認",unknown:"不明"}},
    {key:"lastHit",label:"前回の当選",type:"select",
      options:["czFail","atEnd","judgeFail","unknown"],
      optionLabels:{czFail:"CZ失敗",atEnd:"AT終了",judgeFail:"有馬失敗",unknown:"不明"}},
    {key:"prevCzTrig",label:"前回CZの当選契機",type:"select",optional:true,options:"hitTriggers",showWhen:{key:"lastHit",in:["czFail"]}},
    {key:"prevCzRealG",label:"前回CZ当選時 データカウンタ",type:"num",optional:true,showWhen:{key:"lastHit",in:["czFail"]}},
    {key:"prevCzLcdG",label:"前回CZ当選時 液晶G",type:"num",optional:true,showWhen:{key:"lastHit",in:["czFail"]}},
    {key:"prevCzKiteiG",label:"前回CZの規定G数",type:"num",candsKey:"prevCzKiteiCands",optional:true,showWhen:{key:"prevCzTrig",in:["規定G数"]}},
    {key:"prevAtResult",label:"前回ATの結果",type:"select",optional:true,options:["kakenuke","other"],optionLabels:{kakenuke:"駆け抜け",other:"駆け抜け以外"},showWhen:{key:"lastHit",in:["atEnd"]}}
  ],
  setupEditable:true,recordToG:true,exportStructured:true,
  hitKiteiG:{key:"kiteiG",label:"規定G数",trig:"規定G数",hits:["レミニセンス","大喰いの利世","エピソードボーナス"]},
  counter3:{label:"CZスルー",reset:"at",incOnCzFail:["レミニセンス","大喰いの利世"]},
  noteSeparate:true,          // E3：メモを本文に連結せず ev.note に分ける
  hitCredit:true,             // E4：当選シートにクレジット欄
  rares:[
    {key:"cherryW",label:"弱🍒",tone:"red"},
    {key:"cherryS",label:"強🍒",tone:"red"},
    {key:"melon",label:"🍉",tone:"green"},
    {key:"chance",label:"チャンス目",tone:"purple"},
    {key:"kakugan",label:"赫眼リプ",tone:"blue"},
    {key:"cherryK",label:"確定🍒",tone:"red"}
  ],
  lcdAdd:{label:"🍉加算",steps:[10,100,600],stepSubs:{600:"MAX"},chars:null,tone:"green"},
  stages:null,
  zenchou:{stages:["前兆","前兆ステージ"],stageIndex:1,outGroups:[],
    buttonLabels:{idle:"前兆",active:["前兆中","前兆ステージ"]},
    cutLabel:"前兆ステージいかず",stageOneTapEnd:true},
  hitTriggers:["規定G数","レア役","精神世界中の弱🍒","天井","不明"],
  hitTriggersBy:{"AT直撃":["リプレイ","レア役","引き戻し","天井","不明"]},
  hits:[
    {label:"レミニセンス",kind:"cz",grid:[["hitEnd","memo"]],
      czEnd:{groups:[{key:"czCard",label:"CZ終了画面（1枚絵）",options:[
  {k:"kaneki",l:"金木研",h:"デフォルト"},
  {k:"touka",l:"霧嶋董香",h:"モードB以上期待度UP"},{k:"hinami",l:"笛口雛実",h:"モードB以上期待度UP"},
  {k:"amon",l:"亜門鋼太朗",h:"モードB以上濃厚"},
  {k:"mado",l:"真戸呉緒",h:"モードC以上濃厚"},
  {k:"kanekiG",l:"金木研（喰種）",h:"チャンスモード以上濃厚"},{k:"toukaG",l:"霧嶋董香（喰種）",h:"チャンスモード以上濃厚"},
  {k:"tsukiyama",l:"月山習",h:"天国準備モード以上濃厚"},
  {k:"rize",l:"神代利世",h:"天国モード濃厚"},
  {k:"suzuya",l:"鈴屋什造",h:"偶数設定濃厚"},{k:"owl",l:"梟",h:"設定4以上濃厚"},{k:"arima",l:"有馬貴将",h:"設定6濃厚"}
]}],successToAt:"AT",successSheet:true,successOneOp:true,credit:true}},
    {label:"大喰いの利世",kind:"cz",grid:[["hitEnd","memo"]],
      czEnd:{groups:[{key:"czCard",label:"CZ終了画面（1枚絵）",options:[
  {k:"kaneki",l:"金木研",h:"デフォルト"},
  {k:"touka",l:"霧嶋董香",h:"モードB以上期待度UP"},{k:"hinami",l:"笛口雛実",h:"モードB以上期待度UP"},
  {k:"amon",l:"亜門鋼太朗",h:"モードB以上濃厚"},
  {k:"mado",l:"真戸呉緒",h:"モードC以上濃厚"},
  {k:"kanekiG",l:"金木研（喰種）",h:"チャンスモード以上濃厚"},{k:"toukaG",l:"霧嶋董香（喰種）",h:"チャンスモード以上濃厚"},
  {k:"tsukiyama",l:"月山習",h:"天国準備モード以上濃厚"},
  {k:"rize",l:"神代利世",h:"天国モード濃厚"},
  {k:"suzuya",l:"鈴屋什造",h:"偶数設定濃厚"},{k:"owl",l:"梟",h:"設定4以上濃厚"},{k:"arima",l:"有馬貴将",h:"設定6濃厚"}
]}],successToAt:"AT",successSheet:true,successOneOp:true,credit:true}},
    {label:"エピソードボーナス",wrap:["エピソード","ボーナス"],kind:"at",grid:[["memo","hitEnd"]],
      atStart:null,askGOnEnd:false,revive:null,
      atEnd:{groups:[],credit:true},
      afterAt:{hit:"AT",trig:"EP後"}},
    {label:"AT直撃",kind:"at",enter:"AT"},
    {label:"AT",kind:"at",hidden:true,atStart:null,revive:null,
      atEnd:{note:"終了画面とトロフィーを確認してからBETしてください",
        numsBefore:[{key:"shownGain",label:"画面の獲得枚数"}],
        groups:[{"key":"screen","label":"AT終了画面","options":[{"k":"kaneki","l":"金木研","h":"デフォルト"},{"k":"amonMado","l":"亜門＆真戸","h":"奇数設定期待度UP"},{"k":"suzuyaShinohara","l":"鈴屋＆篠原","h":"偶数設定期待度UP"},{"k":"rize","l":"神代利世","h":"設定1否定"},{"k":"fueguchi","l":"笛口親子","h":"高設定期待度UP(弱)"},{"k":"yomoItoriUta","l":"四方＆イトリ＆ウタ","h":"高設定期待度UP(強)"},{"k":"kanekiKirishima","l":"金木＆霧嶋","h":"設定4以上濃厚"},{"k":"anteiku","l":"あんていく全員集合","h":"設定6濃厚"}]},{key:"trophy",label:"ナミちゃんトロフィー",options:[
  {k:"none",l:"なし"},{k:"unseen",l:"見逃した"},
  {k:"bronze",l:"銅",h:"設定2以上濃厚"},{k:"silver",l:"銀",h:"設定3以上濃厚"},{k:"gold",l:"金",h:"設定4以上濃厚"},
  {k:"ghoul",l:"喰柄",h:"設定5以上濃厚"},{k:"rainbow",l:"虹",h:"設定6濃厚"},{k:"black",l:"黒",h:"次回トロフィー出現濃厚"}
]}],
        credit:true,
        numsAfter:[{key:"totalG",label:"総回転数",kind:"totalG"}]},
      ticket:{label:"有馬権利",autoBy:{extra:"喰種対決",result:"勝利",match:{opp:"有馬貴将"},count:1}},
      afterAtWithTicket:{hit:"有馬ジャッジメント",trig:"有馬勝利"},
      phases:{ed:{label:"エンディング",cards:true,noRevive:true,
        grid:[["edCards","memo"],["hitEnd"]],
        afterAt:{hit:"有馬ジャッジメント",trig:"エンディング後"}}},
      overPick:{label:"獲得枚数示唆",extra:"獲得枚数示唆",options:[
        {k:"o456",l:"456 OVER",h:"設定4以上濃厚"},{k:"o666",l:"666 OVER",h:"設定6濃厚"},{k:"o1000m7",l:"1000-7 OVER",h:"設定6濃厚（993枚獲得時）"}
      ]},
      grid:[["atx:0","phase:ed","memo"],["over","hitEnd"]]},
    {label:"有馬ジャッジメント",kind:"cz",hidden:true,grid:[["hitEnd","memo"]],
      fixedEndG:[{real:6,lcd:0}],fixedEndGHint:"ジャッジメント後は実6／液晶0が基本です。ずれていれば直してください。",
      czEnd:{groups:[],successToAt:"CCGの死神",successSheet:true,successOneOp:true,credit:true,failMark:"有馬失敗後"}},
    {label:"CCGの死神",kind:"at",hidden:true,grid:[["memo","hitEnd"]],
      atStart:null,askGOnEnd:false,revive:null,atEnd:{groups:[]},
      afterAt:{hit:"AT",trig:"死神後"}}
  ],
  atGain:{fromTrig:{"死神後":"有馬ジャッジメント"},excludeFirstHitTrigs:["死神後"]},   // E11
  atExtras:[{label:"喰種対決",title:"喰種対決",
  groups:[
    {key:"opp",label:"相手",required:true,options:[
      {k:"shachi",l:"鯱"},{k:"ayato",l:"霧嶋絢都"},{k:"yamori",l:"ヤモリ"},{k:"tokuto",l:"特等ら"},
      {k:"amon",l:"亜門"},{k:"arima",l:"有馬貴将"},{k:"unknown",l:"不明"}]},
    {key:"result",label:"勝敗",required:true,options:[{k:"win",l:"勝利"},{k:"lose",l:"敗北"}]}
  ],
  rewardSelect:{key:"bites",tableKey:"bitesTable",stageKey:"bitesStage",label:"BITES",stageLabel:"取れた報酬",missing:"取れた報酬を選んでください",amountButtons:true,endingKey:"bitesEnding",endOn:{key:"result",value:"敗北"},showWhen:{key:"result",in:["勝利"]},options:[
    {k:"A",l:"50〜500",log:"BITES 50〜500",values:[50,100,200,300,500]},
    {k:"B",l:"50〜1000",log:"BITES 50〜1000",values:[50,50,500,500,1000]},
    {k:"C",l:"100〜1000",log:"BITES 100〜1000",values:[100,200,300,500,1000]},
    {k:"D",l:"100〜2000",log:"BITES 100〜2000",values:[100,100,500,1000,2000]},
    {k:"E",l:"200〜2000",log:"BITES 200〜2000",values:[200,300,500,1000,2000]},
    {k:"超",l:"超BITES",log:"超BITES",values:[300,500,1000,2000,3000]},
    {k:"極",l:"極BITES",log:"極BITES",values:[2000]},
    {k:"百足覚醒",l:"百足覚醒（隻眼の梟）",log:"百足覚醒（隻眼の梟）"}]},
  nums:[{key:"bites",label:"獲得枚数"}],
  memo:true}],
  extras:[{"type":"menu","label":"示唆","title":"示唆","memo":false,"items":[{"kind":"eyecatch","label":"アイキャッチ","groups":[{"key":"v","label":"アイキャッチ","required":true,"options":[{"k":"ec_kaneki","l":"金木研","h":"デフォルト"},{"k":"ec_touka","l":"霧嶋董香","h":"通常B以上期待度UP"},{"k":"ec_hinami","l":"笛口雛実","h":"通常C以上期待度UP"},{"k":"ec_tsukiyama","l":"月山習","h":"本前兆期待度UP"},{"k":"ec_rize","l":"神代利世","h":"本前兆期待度大幅UP"},{"k":"ec_kaneki_g","l":"金木研（喰種化）","h":"規定G数まで残り100G以内濃厚"},{"k":"ec_touka_g","l":"霧嶋董香（喰種化）","h":"規定G数まで残り100G以内濃厚"},{"k":"ec_hinami_g","l":"笛口雛実（喰種化）","h":"規定G数まで残り100G以内濃厚"},{"k":"ec_tsukiyama_g","l":"月山習（喰種化）","h":"規定G数まで残り100G以内濃厚"},{"k":"ec_rize_g","l":"神代利世（喰種化）","h":"連続演出復活濃厚"}]}]},{"kind":"inviteG","label":"招待状（規定G数示唆）","disp":"招待状","dispSub":"規定G数示唆","groups":[{"key":"v","label":"招待状（規定G数示唆）","required":true,"options":[{"k":"ivg_dinner","l":"今夜のディナーを楽しもう","h":"デフォルト"},{"k":"ivg_party","l":"パーティーの時間は未定だ","h":"デフォルト"},{"k":"ivg_no600","hl":[["最悪の事態にはならないだろう","#8BBAF3"]],"l":"最悪の事態にはならないだろう","h":"600G否定"},{"k":"ivg_eat","hl":[["喰うか喰われるかは君次第だ","#8BBAF3"]],"l":"喰うか喰われるかは君次第だ","h":"残り200G以内 or 500G以上"},{"k":"ivg_135","hl":[["1時35分","#8BBAF3"]],"l":"1時35分に…","h":"規定100・300・500G示唆"},{"k":"ivg_246","hl":[["2時46分","#8BBAF3"]],"l":"2時46分に…","h":"規定200・400・600G示唆"},{"k":"ivg_3ji","hl":[["3時まで","var(--ok)"]],"l":"3時までに…","h":"残り300G以内濃厚"},{"k":"ivg_2ji","hl":[["2時まで","#F08E8E"]],"l":"2時までに…","h":"残り200G以内濃厚"},{"k":"ivg_now","hl":[["今すぐ","#C5A2EA"]],"l":"今すぐ…","h":"残り100G以内濃厚"}]}]},{"kind":"inviteSet","label":"招待状（設定示唆）","disp":"招待状","dispSub":"設定示唆","groups":[{"key":"v","label":"招待状（設定示唆）","required":true,"options":[{"k":"evenDinner","l":"偶にはディナーでもどうだい","h":"偶数設定期待度UP"},{"k":"strangeScent","l":"不思議な香りだ","h":"設定1否定"},{"k":"bookworm","l":"君はなかなかの活字中毒らしいね","h":"設定2否定"},{"k":"booksGood","l":"本は良いよね…","h":"設定3否定"},{"k":"sorry","l":"僕としたことがすまない","h":"設定4否定"},{"k":"enjoy","hc":"#8BBAF3","l":"存分に楽しもうじゃないか","h":"設定4以上濃厚"},{"k":"specialNight","hc":"#F2A4CB","l":"特別な夜を楽しもうじゃないか","h":"設定6濃厚"}]}]},{"kind":"zenchouG","label":"ゲーム数前兆","groups":[{"key":"v","label":"ゲーム数前兆","required":true,"options":[{"k":"zg50_up","l":"50G 前兆→東京上空","h":"CZ以上のチャンス（ハズレても天国濃厚）"},{"k":"zg50_noUp","l":"50G 前兆・移行なし","h":"チャンス以上濃厚"},{"k":"zg100_noUp","l":"100G 前兆・移行なし","h":"天国準備濃厚"},{"k":"zg150_up","l":"150G 前兆→東京上空","h":"本前兆濃厚"},{"k":"zg150_noUp","l":"150G 前兆・移行なし","h":"通常B以上濃厚"},{"k":"zg200_none","l":"200G 前兆なし","h":"天国準備濃厚"},{"k":"zg200_noUp","l":"200G 前兆・移行なし","h":"通常B以上期待度UP"},{"k":"zg250_up","l":"250G 前兆→東京上空","h":"本前兆濃厚"},{"k":"zg250_noUp","l":"250G 前兆・移行なし","h":"通常C以上濃厚"},{"k":"zg300_noUp","l":"300G 前兆・移行なし","h":"チャンス濃厚"},{"k":"zg400_none","l":"400G 前兆なし","h":"通常C濃厚"},{"k":"zg500_noUp","l":"500G 前兆・移行なし","h":"チャンス濃厚"},{"k":"zg600_up","l":"600G 前兆→東京上空","h":"本前兆濃厚"},{"k":"zg600_noUp","l":"600G 前兆・移行なし","h":"本前兆濃厚"}]}]}]}],
  edCards:{"style":"cards","cats":[{"k":"edWhiteW","l":"白・弱","h":"奇数設定示唆(弱)","names":"金木・霧嶋・笛口・永近・西尾・月山","tone":"white"},{"k":"edWhiteS","l":"白・強","h":"奇数設定示唆(強)","names":"芳村・四方・ウタ・イトリ・古間・入見","tone":"white"},{"k":"edBlueW","l":"青・弱","h":"偶数設定示唆(弱)","names":"金木・霧嶋・笛口・ナキ・西尾・月山","tone":"blue"},{"k":"edBlueS","l":"青・強","h":"偶数設定示唆(強)","names":"亜門・篠原・滝澤・真戸（暁・呉緒）・丸手","tone":"blue"},{"k":"edRedW","l":"赤・弱","h":"高設定示唆(弱)","names":"金木・霧嶋（董香）・ヤモリ・霧嶋（絢都）","tone":"red"},{"k":"edRedS","l":"赤・強","h":"高設定示唆(強)","names":"鯱・亜門・篠原・鈴屋","tone":"red"},{"k":"edBrz1","l":"銅・鈴屋什造","h":"設定1否定","tone":"bronze"},{"k":"edBrz2","l":"銅・高槻泉","h":"設定2否定","tone":"bronze"},{"k":"edBrz3","l":"銅・梟","h":"設定3否定","tone":"bronze"},{"k":"edBrz4","l":"銅・エト","h":"設定4否定","tone":"bronze"},{"k":"edSilver","l":"銀・金木研","h":"設定3以上濃厚","tone":"silver"},{"k":"edGold4","l":"金・神代利世","h":"設定4以上濃厚","tone":"gold"},{"k":"edGold5","l":"金・隻眼の梟","h":"設定5以上濃厚","tone":"gold"},{"k":"edRainbow","l":"虹・有馬貴将","h":"設定6濃厚","tone":"rainbow"}]},       // E10
  parallel:[],
  czEndStd:{groups:[]},
  rareCounts:"never",
  grids:{
    normal:[["lcdAdd","rare","hit"],["zenchou","extra:0","memo"]],
    cz:[["hitEnd","memo"]],
    at:[["hitEnd","memo"]]
  }
};
})(typeof window==='undefined'?globalThis:window);
