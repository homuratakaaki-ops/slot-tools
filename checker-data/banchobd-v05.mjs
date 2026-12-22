'use strict';
const CounterData={
  screens:{
    unknown:{name:'未確認・後で入力',hint:'終了後に同じ記録へ追記できます',rank:0},
    day:{name:'昼',hint:'基本の画面',rank:0},
    evening:{name:'夕方',hint:'偶数設定に期待',rank:0},
    cheer:{name:'応援団',hint:'高設定に期待',rank:0},
    botan:{name:'牡丹とサキの舎弟',hint:'設定4以上濃厚',rank:4},
    maiBotan:{name:'舞衣と牡丹',hint:'設定5に期待',rank:0},
    misaoShizuku:{name:'操と雫',hint:'設定6濃厚',rank:6},
    lightning:{name:'稲妻',hint:'残り250pt以内・引き戻しの示唆',rank:0},
    stars:{name:'星空',hint:'復活に期待できる画面',rank:0},
    fireworks:{name:'花火',hint:'エンディング時の画面',rank:0},
    soujiro:{name:'宗次郎',hint:'高設定示唆（出典により表示パターンが異なる）',rank:0},
    soujiroShateiBotan:{name:'宗次郎＆舎弟＆牡丹',hint:'高設定示唆（別出典の表示パターン）',rank:0},
    botanMisaoRival:{name:'牡丹＆操＆ライバル',hint:'設定4以上濃厚（別出典の表示パターン）',rank:4}
  },
  voices:{
    todorokiDefault:{name:'轟：基本',hint:'通常のボイス',rank:0},
    todorokiNear:{name:'轟：残りpt・弱',hint:'残り200pt以内への期待（弱）',rank:0},
    shatei:{name:'舎弟',hint:'次回の青Vに期待',rank:0},
    botan:{name:'牡丹',hint:'残り200pt以内への期待（強）',rank:0},
    soujiro:{name:'宗次郎',hint:'残り200pt以内が濃厚',rank:0},
    kaoru:{name:'薫',hint:'CZ前兆の示唆',rank:0},
    machiko:{name:'マチ子',hint:'CZの本前兆が濃厚',rank:0},
    panda:{name:'パンダ',hint:'漢磨きバトルの本前兆が濃厚',rank:0},
    copanda:{name:'コパンダ',hint:'設定2以上濃厚・バトル本前兆',rank:2},
    mai:{name:'舞衣',hint:'設定5に期待',rank:0},
    misao:{name:'操',hint:'設定4以上濃厚・CZ本前兆',rank:4},
    kongou:{name:'鋼鉄',hint:'設定6濃厚・CZ本前兆',rank:6},
    unknown:{name:'不明・その他',hint:'内容を特定できなかった記録',rank:0}
  },
  cards:{
    rock100:{name:'岩運び 100',group:'残りpt示唆',hint:'残り100pt以内濃厚',rank:0},
    rabbit200:{name:'兎跳び 200',group:'残りpt示唆',hint:'残り200pt以内濃厚',rank:0},
    cliff300:{name:'崖腹筋 300',group:'残りpt示唆',hint:'残り300pt以内濃厚',rank:0},
    togo1:{name:'轟子園①',group:'ゾーン示唆',hint:'100・200・400pt台に期待',rank:0},
    togo2:{name:'轟子園②',group:'ゾーン示唆',hint:'200・400・600pt台に期待',rank:0},
    togo3:{name:'轟子園③',group:'ゾーン示唆',hint:'黒背景。規定ポイント800pt以内濃厚',rank:0},
    shatei:{name:'舎弟',group:'設定示唆カード',hint:'基本',rank:0},
    botan:{name:'牡丹',group:'設定示唆カード',hint:'偶数設定に期待',rank:0},
    mai:{name:'舞衣（カード）',group:'設定示唆カード',hint:'設定5に期待',rank:0},
    rival:{name:'轟＆ライバル',group:'設定示唆カード',hint:'高設定に期待',rank:0},
    todoroking:{name:'トドロキング',group:'設定示唆カード',hint:'設定4以上濃厚',rank:4},
    cheer:{name:'チアリーダー',group:'設定示唆カード',hint:'設定5以上濃厚',rank:5},
    kongou:{name:'鋼鉄',group:'設定示唆カード',hint:'設定6濃厚',rank:6},
    unknown:{name:'不明・その他',group:'未分類',hint:'内容を特定できなかった記録',rank:0}
  },
  reporterModes:{
    rocky:{name:'ろっきー',hint:'番番ゾーン当選率アップ。マチ子出現時はさらに優遇'},
    nio:{name:'仁王像',hint:'青V初当りとループに期待。マチ子出現時はループ性能アップ'},
    soujiro:{name:'宗次郎',hint:'規定ポイント上限450pt。マチ子出現時は250pt'},
    panda:{name:'パンダ',hint:'CZ当選時の半数がバトル。マチ子出現時はバトル濃厚'},
    kagami:{name:'鏡',hint:'初当りCCCに期待。マチ子出現時は成功濃厚'},
    machiko:{name:'マチ子',hint:'各モードの性能が強化'},
    silhouette:{name:'シルエット',hint:'いずれかの番記者モード滞在濃厚'}
  },
  settings:[[1,224.7,365.1,97.6],[2,207.4,315.6,98.6],[3,223.4,359.7,100.1],[4,199.6,282.1,105.0],[5,220.8,344.1,113.0],[6,194.8,272.3,114.0]],
  modes:[[50,'—','—','△','△'],[100,'—','△','△','△'],[200,'○','○','○','天井'],[300,'—','—','△','—'],[400,'○','○','天井','—'],[500,'—','—','—','—'],[600,'○','天井','—','—'],[700,'—','—','—','—'],[800,'○','—','—','—'],[900,'天井','—','—','—']]
};
export default CounterData;
