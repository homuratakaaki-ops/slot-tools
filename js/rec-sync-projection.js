/* R107-B295 stage 2: static v02 permission rows; no network or storage. */
(function(root){
'use strict';
function deepFreeze(v){if(v&&typeof v==='object'){Object.values(v).forEach(deepFreeze);Object.freeze(v)}return v}
// Source: reviewed inventory of rec and definitions. Markdown is test-only, never a runtime input.
const ALLOW = deepFreeze([
  {"path":"entry.cashIn","code":"INT0","dest":"M10"},
  {"path":"entry.cashOut","code":"INT0","dest":"M11"},
  {"path":"entry.cond.exchPer1000","code":"POS","dest":"M9"},
  {"path":"entry.cond.lend","code":"POS","dest":"M8"},
  {"path":"entry.createdAt","code":"ISO","dest":"M19"},
  {"path":"entry.date","code":"DATE","dest":"M2"},
  {"path":"entry.deposit","code":"INT0","dest":"M13"},
  {"path":"entry.id","code":"ID","dest":"M1"},
  {"path":"entry.kind","code":"ENUM","dest":"M3","values":["pachinko","slot"]},
  {"path":"entry.linkedSessionId","code":"ID","dest":"M18"},
  {"path":"entry.machine","code":"NAME","dest":"M4"},
  {"path":"entry.mid","code":"ENUM","dest":"M5","values":["p0001","p0002","p0003","p0004","s0001","s0002","s0003","s0004","s0005","s0006","s0007","s0008","s0009","s0010","s0011","s0012","s0013","s0014","s0015","s0016","s0017","s0018","s0019","s0020","s0021","s0022","s0023","s0024","s0025","s0026","s0027","s0028","s0029","s0030","s0031","s0032","s0033","s0034","s0035","s0036","s0037","s0038","s0039","s0040","s0041","s0042","s0043","s0044","s0045","s0046","s0047","s0048","s0049","s0050","s0051","s0052","s0053","s0054","s0055","s0056","s0057","s0058","s0059","s0060","s0061","s0062","s0063","s0064","s0065","s0066","s0067","s0068","s0069","s0070","s0071","s0072","s0073","s0074","s0075","s0076","s0077","s0078","s0079","s0080","s0081"]},
  {"path":"entry.storeId","code":"ID","dest":"M6"},
  {"path":"entry.storeName","code":"NAME","dest":"M7"},
  {"path":"entry.updatedAt","code":"ISO","dest":"M20"},
  {"path":"entry.withdraw","code":"INT0","dest":"M12"},
  {"path":"ev.acId","code":"ID","dest":"S"},
  {"path":"ev.add","code":"INT0","dest":"S"},
  {"path":"ev.after.edBlueS","code":"INT0","dest":"S"},
  {"path":"ev.after.edBlueW","code":"INT0","dest":"S"},
  {"path":"ev.after.edBrz1","code":"INT0","dest":"S"},
  {"path":"ev.after.edBrz2","code":"INT0","dest":"S"},
  {"path":"ev.after.edBrz3","code":"INT0","dest":"S"},
  {"path":"ev.after.edBrz4","code":"INT0","dest":"S"},
  {"path":"ev.after.edGold4","code":"INT0","dest":"S"},
  {"path":"ev.after.edGold5","code":"INT0","dest":"S"},
  {"path":"ev.after.edRainbow","code":"INT0","dest":"S"},
  {"path":"ev.after.edRedS","code":"INT0","dest":"S"},
  {"path":"ev.after.edRedW","code":"INT0","dest":"S"},
  {"path":"ev.after.edSilver","code":"INT0","dest":"S"},
  {"path":"ev.after.edWhiteS","code":"INT0","dest":"S"},
  {"path":"ev.after.edWhiteW","code":"INT0","dest":"S"},
  {"path":"ev.after.elizabeth","code":"INT0","dest":"S"},
  {"path":"ev.after.estella","code":"INT0","dest":"S"},
  {"path":"ev.after.five","code":"INT0","dest":"S"},
  {"path":"ev.after.four","code":"INT0","dest":"S"},
  {"path":"ev.after.grace","code":"INT0","dest":"S"},
  {"path":"ev.after.matsumoto","code":"INT0","dest":"S"},
  {"path":"ev.after.ophelia","code":"INT0","dest":"S"},
  {"path":"ev.after.six","code":"INT0","dest":"S"},
  {"path":"ev.after.three","code":"INT0","dest":"S"},
  {"path":"ev.after.two","code":"INT0","dest":"S"},
  {"path":"ev.after.vivy","code":"INT0","dest":"S"},
  {"path":"ev.afterMark","code":"ENUM","dest":"S","values":["有馬失敗後"]},
  {"path":"ev.at","code":"ISO","dest":"E5"},
  {"path":"ev.atG","code":"INT0","dest":"S"},
  {"path":"ev.aux.henkan","code":"ENUM","dest":"S","values":["lv1","lv2","lv3","none"]},
  {"path":"ev.aux.how","code":"ENUM","dest":"S","values":["henkan","real","replay"]},
  {"path":"ev.beforeSel._key_czCard","code":"ENUM","dest":"S","values":["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama"]},
  {"path":"ev.beforeSel._key_level","code":"ENUM","dest":"S","values":["lv2"]},
  {"path":"ev.beforeSel._key_opp","code":"ENUM","dest":"S","values":["amon","arima","ayato","shachi","tokuto","unknown","yamori"]},
  {"path":"ev.beforeSel._key_payout","code":"ENUM","dest":"S","values":["p2161","p2161x2","p2161x3","p411","p619"]},
  {"path":"ev.beforeSel._key_result","code":"ENUM","dest":"S","values":["lose","win"]},
  {"path":"ev.beforeSel._key_screen","code":"ENUM","dest":"S","values":["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta"]},
  {"path":"ev.beforeSel._key_stage","code":"ENUM","dest":"S","values":["dagashi","other","park"]},
  {"path":"ev.beforeSel._key_trophy","code":"ENUM","dest":"S","values":["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen"]},
  {"path":"ev.beforeSel._melonAt","code":"INT0","dest":"S"},
  {"path":"ev.beforeSel._set_by.until","code":"CONST","dest":"S","values":["hitEnd"]},
  {"path":"ev.beforeSel._set_color.until","code":"CONST","dest":"S","values":["nextHit"]},
  {"path":"ev.beforeSel._set_screen.mode","code":"ENUM","dest":"S","values":["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常D期待度UP","通常D濃厚"]},
  {"path":"ev.beforeSel._set_screen.span","code":"ENUM","dest":"S","values":[1,2,3,5]},
  {"path":"ev.beforeSel._set_serif.melonLeft","code":"CONST","dest":"S","values":[1]},
  {"path":"ev.beforeSel._set_serif.mode","code":"ENUM","dest":"S","values":["通常C濃厚","通常D濃厚"]},
  {"path":"ev.beforeSel._set_serif.reward","code":"ENUM","dest":"S","values":["AT以上","AT＋上位","幕間以上"]},
  {"path":"ev.beforeSel._set_serif.span","code":"CONST","dest":"S","values":[1]},
  {"path":"ev.beforeSel._set_voice.approx","code":"CONST","dest":"S","values":[true]},
  {"path":"ev.beforeSel._set_voice.melonLeft","code":"ENUM","dest":"S","values":[1,3]},
  {"path":"ev.beforeSel._set_voice.reward","code":"ENUM","dest":"S","values":["AT以上","AT＋上位","幕間以上"]},
  {"path":"ev.beforeSel.aori","code":"ENUM","dest":"S","values":["あり","なし"]},
  {"path":"ev.beforeSel.by","code":"ENUM","dest":"S","values":["不明","🍉スイカ","🍒チェリー","🔁リプ2連"]},
  {"path":"ev.beforeSel.card","code":"ENUM","dest":"S","values":["botan","cheer","cliff300","kongou","mai","no900","rabbit200","rival","rock100","shatei","todoroking","togoA","togoB","unknown","チアリーダー","トドロキング","不明","兎跳び（200pt以内）","岩運び（100pt以内）","崖腹筋（300pt以内）","牡丹","舎弟","舞衣","轟子園（100・200・400）","轟子園（200・400・600）","轟子園（900pt否定）","轟＆ライバル","鋼鉄"]},
  {"path":"ev.beforeSel.chara","code":"ENUM","dest":"S","values":["ジョージ","ミンシア","リーゼロッテ","ヴィルマ"]},
  {"path":"ev.beforeSel.color","code":"ENUM","dest":"S","values":["未確認","白","紫","緑","虹","赤","青","黄"]},
  {"path":"ev.beforeSel.czCard","code":"ENUM","dest":"S","values":["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama","亜門鋼太朗","月山習","有馬貴将","梟","真戸呉緒","神代利世","笛口雛実","金木研","金木研（喰種）","鈴屋什造","霧嶋董香","霧嶋董香（喰種）"]},
  {"path":"ev.beforeSel.endScreen","code":"ENUM","dest":"S","values":["カミナギ","キョウ","キョウ＆カミナギ＆シズノ","キョウ＆ハル＆シズノ","シズノ①","シズノ②","シン＆アビス","ヒロイン","全員集合","敵キャラ","未確認"]},
  {"path":"ev.beforeSel.event","code":"ENUM","dest":"S","values":["basket","curling","robocon","shodo","soccer","カーリング","サッカー","バスケ","ロボコン","書道"]},
  {"path":"ev.beforeSel.feather","code":"ENUM","dest":"S","values":["白","紫","緑","虹","赤","青","黄"]},
  {"path":"ev.beforeSel.flash","code":"ENUM","dest":"S","values":["1回","3回"]},
  {"path":"ev.beforeSel.from","code":"ENUM","dest":"S","values":["keepConfirmed","reached","resetConfirmed","resetGuess","resetNoAt","stage","unknown"]},
  {"path":"ev.beforeSel.gold","code":"ENUM","dest":"S","values":["あり","なし","未確認"]},
  {"path":"ev.beforeSel.grade","code":"ENUM","dest":"S","values":["kagami","normal","strong","強","通常","鏡"]},
  {"path":"ev.beforeSel.key","code":"ENUM","dest":"S","values":["1段階上昇","2段階上昇","3段階上昇","4段階上昇","booksGood","bookworm","char0","char1","char10","char11","char12","char13","char14","char15","char16","char17","char18","char19","char2","char20","char21","char22","char23","char24","char25","char26","char27","char28","char29","char3","char30","char4","char5","char6","char7","char8","char9","ec_hinami","ec_hinami_g","ec_kaneki","ec_kaneki_g","ec_rize","ec_rize_g","ec_touka","ec_touka_g","ec_tsukiyama","ec_tsukiyama_g","enjoy","evenDinner","frame0","frame1","frame2","frame3","frame4","frame5","frame6","frame7","g13","g23","g33","ivg_135","ivg_246","ivg_2ji","ivg_3ji","ivg_dinner","ivg_eat","ivg_no600","ivg_now","ivg_party","keepConfirmed","miss","o1000m7","o456","o666","resetConfirmed","resetGuess","sorry","specialNight","strangeScent","zg100_noUp","zg150_noUp","zg150_up","zg200_noUp","zg200_none","zg250_noUp","zg250_up","zg300_noUp","zg400_none","zg500_noUp","zg50_noUp","zg50_up","zg600_noUp","zg600_up","その他","セブンインパクト","ゼーガアタック","ハル決戦","上乗せ","不明","夢限進化ゾーン","最終Lv 0","最終Lv 1","最終Lv 2","最終Lv 3","最終Lv 4","終了","継続","開始Lv 0","開始Lv 1","開始Lv 2","開始Lv 3","開始Lv 4"]},
  {"path":"ev.beforeSel.kind","code":"ENUM","dest":"S","values":["eyecatch","inviteG","inviteSet","move","over","resetJudge","spirit","subLcdChar","subLcdFrame","weakCherryMiss","zegaAtEvent","zegaCzLevel","zenchouG","その他","ビクトリーチャージ","ライバルボーナス"]},
  {"path":"ev.beforeSel.kitei","code":"ENUM","dest":"S","values":["100","200","300","400","50","500","600","700","800","900","unknown","未確認"]},
  {"path":"ev.beforeSel.label","code":"ENUM","dest":"S","values":["1000-7 OVER","100G 前兆・移行なし","150G 前兆→東京上空","150G 前兆・移行なし","1時35分に…","200G 前兆なし","200G 前兆・移行なし","250G 前兆→東京上空","250G 前兆・移行なし","2時46分に…","2時までに…","300G 前兆・移行なし","3時までに…","400G 前兆なし","456 OVER","500G 前兆・移行なし","50G 前兆→東京上空","50G 前兆・移行なし","600G 前兆→東京上空","600G 前兆・移行なし","666 OVER","AT中の契機：その他","AT中の契機：セブンインパクト","AT中の契機：ゼーガアタック","AT中の契機：ハル決戦","AT中の契機：上乗せ","AT中の契機：夢限進化ゾーン","AT中の契機：終了","AT中の契機：継続","CZレベル：1段階上昇","CZレベル：2段階上昇","CZレベル：3段階上昇","CZレベル：4段階上昇","CZレベル：不明","CZレベル：最終Lv 0","CZレベル：最終Lv 1","CZレベル：最終Lv 2","CZレベル：最終Lv 3","CZレベル：最終Lv 4","CZレベル：開始Lv 0","CZレベル：開始Lv 1","CZレベル：開始Lv 2","CZレベル：開始Lv 3","CZレベル：開始Lv 4","サブ液晶 キャラ：アビス","サブ液晶 キャラ：アーク","サブ液晶 キャラ：イゾラ","サブ液晶 キャラ：ウシオ","サブ液晶 キャラ：カノウ","サブ液晶 キャラ：カミナギ","サブ液晶 キャラ：カワグチ","サブ液晶 キャラ：キョウ","サブ液晶 キャラ：クリス","サブ液晶 キャラ：シズノ","サブ液晶 キャラ：シマ","サブ液晶 キャラ：シン","サブ液晶 キャラ：タルボ","サブ液晶 キャラ：ツクルナ","サブ液晶 キャラ：ディータ","サブ液晶 キャラ：トガ","サブ液晶 キャラ：トミガイ","サブ液晶 キャラ：ナツミ","サブ液晶 キャラ：ハヤセ","サブ液晶 キャラ：ハル","サブ液晶 キャラ：フォセッタ","サブ液晶 キャラ：ミサキ","サブ液晶 キャラ：ミズキ","サブ液晶 キャラ：ミナト","サブ液晶 キャラ：メイエン","サブ液晶 キャラ：メイユー","サブ液晶 キャラ：メイヴェル","サブ液晶 キャラ：リチェルカ","サブ液晶 キャラ：ルーシェン","サブ液晶 キャラ：ルーパ","サブ液晶 キャラ：レムレス","サブ液晶 枠色：桃","サブ液晶 枠色：白","サブ液晶 枠色：紫","サブ液晶 枠色：緑","サブ液晶 枠色：赤","サブ液晶 枠色：青","サブ液晶 枠色：黄","サブ液晶 枠色：黒","パーティーの時間は未定だ","リセット確認","不思議な香りだ","今すぐ…","今夜のディナーを楽しもう","偶にはディナーでもどうだい","僕としたことがすまない","君はなかなかの活字中毒らしいね","喰うか喰われるかは君次第だ","存分に楽しもうじゃないか","据え置き確認","推定のまま","最悪の事態にはならないだろう","月山習","月山習（喰種化）","本は良いよね…","残り10G","残り20G","残り30G","特別な夜を楽しもうじゃないか","神代利世","神代利世（喰種化）","笛口雛実","笛口雛実（喰種化）","精神世界中の弱🍒ハズレ","金木研","金木研（喰種化）","霧嶋董香","霧嶋董香（喰種化）"]},
  {"path":"ev.beforeSel.lamp","code":"ENUM","dest":"S","values":["未確認","白","紫","緑","虹","赤","青","黄"]},
  {"path":"ev.beforeSel.level","code":"ENUM","dest":"S","values":["1","2","3","4","5","Lv2","未確認"]},
  {"path":"ev.beforeSel.machiko","code":"ENUM","dest":"S","values":["あり","なし"]},
  {"path":"ev.beforeSel.medal","code":"ENUM","dest":"S","values":["なし","青","黄色","黒"]},
  {"path":"ev.beforeSel.mode","code":"ENUM","dest":"S","values":["kagami","nio","panda","rocky","silhouette","soujiro","unknown","ろっきー","シルエット","パンダ","不明","仁王","宗次郎","鏡"]},
  {"path":"ev.beforeSel.n","code":"ENUM","dest":"S","values":["222","246","456","666"]},
  {"path":"ev.beforeSel.on","code":"BOOL","dest":"S"},
  {"path":"ev.beforeSel.opp","code":"ENUM","dest":"S","values":["amon","arima","ayato","shachi","tokuto","unknown","yamori","ヤモリ","不明","亜門","有馬貴将","特等ら","霧嶋絢都","鯱"]},
  {"path":"ev.beforeSel.opponent","code":"ENUM","dest":"S","values":["K5","elizabeth","k5","kakitani","matsumoto","ophelia","unknown","エリザベス","オフィーリア","サキ","チャッピー","ノリオ","マダラ","マツモト","不明","垣谷","巌","鏡"]},
  {"path":"ev.beforeSel.payout","code":"ENUM","dest":"S","values":["2161","2161×2","2161×3","411","619","p2161","p2161x2","p2161x3","p411","p619"]},
  {"path":"ev.beforeSel.result","code":"ENUM","dest":"S","values":["lose","win","勝利","失敗","成功","敗北","未確認","突入せず"]},
  {"path":"ev.beforeSel.reward","code":"ENUM","dest":"S","values":["AT","add","episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","上乗せ","不明","幕間チャンス","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"ev.beforeSel.screen","code":"ENUM","dest":"S","values":["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta","あんていく全員集合","しろがね","アンジェリーナ","エステラ","エレオノール","エレオノール（笑顔）","ギイ＆オリンピア","クマ","ビーチ","ピエロ","フェイスレス","フランシーヌ人形","マツモト変形","ミニキャラ","リーゼ","ルシール＆アンジェリーナ","亜門＆真戸","全員集合","勝","四方＆イトリ＆ウタ","夕方","応援団","手","手を伸ばす","抱きしめる","操と雫","敵4人","星空","昼","最古の四人","未確認","歯車","牡丹とサキの舎弟","真夜中のサーカス","祈るフランシーヌ","神代利世","稲妻","笑顔のフランシーヌ","笛口親子","舞衣と牡丹","花火","見つめる","金木研","金木＆霧嶋","鈴屋＆篠原","鳴海","鳴海＆勝"]},
  {"path":"ev.beforeSel.serif","code":"ENUM","dest":"S","values":["アンジェリーナ：主さんは","エレオノール：フランスの","エレオノール：幼い頃","ピエロ：あと一歩","ピエロ：動く兆し","ピエロ：完成するといいこと","ピエロ：小役で完成","ピエロ：楽しみな時間","ピエロ：次の運命盤は","ピエロ：複数の種類","ピエロ：邪悪な気配","フランシーヌ：いつかまた"]},
  {"path":"ev.beforeSel.stage","code":"ENUM","dest":"S","values":["arayashiki","dagashi","deftera","evening","lastEntangle","maihama","metal","nier","other","park","satsuei","school","sunrise","zodiac","その他","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","公園","勝","北極デフテラ","夕方","学校","引き継ぎ","才賀善治屋敷 夕方","舞浜","訪れし者","駄菓子屋","鳴海"]},
  {"path":"ev.beforeSel.trig","code":"ENUM","dest":"S","values":["1000枚","2000枚","500枚","8連","CCC以外のCZ中当選","その他","不明","初当り","超番長ボーナス"]},
  {"path":"ev.beforeSel.trophy","code":"ENUM","dest":"S","values":["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen","なし","イナズマ","ケロット柄","レインボー","喰柄","未確認","虹","見逃した","金","銀","銅","黒"]},
  {"path":"ev.beforeSel.voice","code":"ENUM","dest":"S","values":["botan","copanda","kaoru","kongou","machiko","mai","misao","panda","shatei","soujiro","todorokiDefault","todorokiNear","unknown","あなたの運命が変わるかも〜","あるるかんがある限り〜","ぐお〜！（パンダ）","ぐわ〜っはっはっは！（鋼鉄）","すぐそばまで来ているようです","そろそろ始まるかなぁ？（牡丹）","よっしゃあ！（轟）","キュー！（コパンダ）","ゴーゴー！その調子だよ！（舞衣）","チャンスよろしく！（宗次郎）","不明・その他","人生はそういうものだよ","仕上がってきたな！（薫）","何かを感じます","何を恐れることがある","俺をしろがねと呼びな","僕は僕さ","女神が留守のようです","応援するね！（操）","私の名前はしろがね","轟く〜ん！（マチ子）","近づいてきているようです","鍛えるっす〜（舎弟）","鍛錬あるのみ！（轟）"]},
  {"path":"ev.beforeSel.wipe","code":"ENUM","dest":"S","values":["なし","スポットライトのみ","＋あるるかんアップ","＋あるるかんシルエット"]},
  {"path":"ev.beforeSel.x","code":"ENUM","dest":"S","values":["最終幕","白","緑","赤","青"]},
  {"path":"ev.beforeSel.zone","code":"ENUM","dest":"S","values":["episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","不明"]},
  {"path":"ev.bites","code":"INT0","dest":"S"},
  {"path":"ev.bitesEnding","code":"CONST","dest":"S","values":[true]},
  {"path":"ev.bitesStage","code":"INT0","dest":"S"},
  {"path":"ev.bitesTable","code":"ENUM","dest":"S","values":["A","B","C","D","E","極","百足覚醒","超"]},
  {"path":"ev.c3","code":"INT0","dest":"E9"},
  {"path":"ev.card","code":"ENUM","dest":"S","values":["b1","b2","gold","r1","r2","w1","w2","白①","白②","赤①","赤②","金","青①","青②"]},
  {"path":"ev.chara","code":"ENUM","dest":"S","values":["あるるかん","オリンピア","グリモルディ","ジャックオーランターン","鳴海"]},
  {"path":"ev.cr","code":"INT0","dest":"E18"},
  {"path":"ev.diff","code":"INT","dest":"S"},
  {"path":"ev.edId","code":"ID","dest":"S"},
  {"path":"ev.edited","code":"BOOL","dest":"S"},
  {"path":"ev.endPt","code":"INT0","dest":"S"},
  {"path":"ev.exAt","code":"INT0","dest":"S"},
  {"path":"ev.extra","code":"ENUM","dest":"E13","values":["1G連告知","EDランプ","pt修正","ステージ","セリフ","チャージ結果","トップランプ","フェザーランプ","前兆ステージ","前兆失敗","喰種対決","対決","後半の色","枚数表示","激情ジャッジ","番番ゾーン終了","番番ゾーン開始","番記者","番長カード","示唆","精神世界","継続","規定到達","開始ステージ修正","🍉残り"]},
  {"path":"ev.fixOf","code":"ID","dest":"S"},
  {"path":"ev.from","code":"ENUM","dest":"S","values":["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"ev.fromPending","code":"BOOL","dest":"S"},
  {"path":"ev.fromZen","code":"ENUM","dest":"S","values":["前兆中"]},
  {"path":"ev.gain","code":"INT0","dest":"S"},
  {"path":"ev.hit","code":"ENUM","dest":"S","values":["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"]},
  {"path":"ev.hitSel._set_notice.until","code":"ENUM","dest":"S","values":["nextHit","stageEnd"]},
  {"path":"ev.hitSel._set_reel.until","code":"CONST","dest":"S","values":["stageEnd"]},
  {"path":"ev.hitSel.kiteiCands[]","code":"ENUM","dest":"S","values":[100,150,200,250,300,400,50,500,600]},
  {"path":"ev.hitSel.kiteiG","code":"INT0","dest":"S"},
  {"path":"ev.hitSel.notice","code":"ENUM","dest":"S","values":["SPテンパイ音＋BIG","SPテンパイ音＋REG","その他のプレミアム点滅","プレミアム点滅＋SPテンパイ音","無音","片側だけ高速点滅","通常点灯"]},
  {"path":"ev.hitSel.reel","code":"ENUM","dest":"S","values":["7揃い","BAR揃い","ハイビスカス揃い"]},
  {"path":"ev.hitSel.trig","code":"ENUM","dest":"S","values":["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"]},
  {"path":"ev.hitSel.type","code":"ENUM","dest":"S","values":["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"]},
  {"path":"ev.hitSel.where","code":"ENUM","dest":"S","values":["その他・未確認","前兆ステージ","訪れし者"]},
  {"path":"ev.id","code":"ID","dest":"E3"},
  {"path":"ev.keys.czCard","code":"ENUM","dest":"S","values":["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama"]},
  {"path":"ev.keys.level","code":"ENUM","dest":"S","values":["lv2"]},
  {"path":"ev.keys.opp","code":"ENUM","dest":"S","values":["amon","arima","ayato","shachi","tokuto","unknown","yamori"]},
  {"path":"ev.keys.payout","code":"ENUM","dest":"S","values":["p2161","p2161x2","p2161x3","p411","p619"]},
  {"path":"ev.keys.result","code":"ENUM","dest":"S","values":["lose","win"]},
  {"path":"ev.keys.screen","code":"ENUM","dest":"S","values":["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta"]},
  {"path":"ev.keys.stage","code":"ENUM","dest":"S","values":["dagashi","other","park"]},
  {"path":"ev.keys.trophy","code":"ENUM","dest":"S","values":["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen"]},
  {"path":"ev.kiteiCands[]","code":"ENUM","dest":"S","values":[100,150,200,250,300,400,50,500,600]},
  {"path":"ev.kiteiG","code":"INT0","dest":"S"},
  {"path":"ev.lamp","code":"ENUM","dest":"S","values":["blue","green","white","yellow","白","緑","青","黄"]},
  {"path":"ev.lcdG","code":"INT0","dest":"E8"},
  {"path":"ev.melonAt","code":"INT0","dest":"S"},
  {"path":"ev.mode","code":"ENUM","dest":"E10","values":["at","cz","normal"]},
  {"path":"ev.n","code":"INT0","dest":"E17"},
  {"path":"ev.nocount","code":"BOOL","dest":"S"},
  {"path":"ev.nth","code":"INT0","dest":"S"},
  {"path":"ev.op","code":"ID","dest":"E4"},
  {"path":"ev.par","code":"ENUM","dest":"S","values":["unmeiban"]},
  {"path":"ev.phase","code":"ENUM","dest":"S","values":["ed","mission","normal","pending","reboot"]},
  {"path":"ev.plate","code":"INT0","dest":"E12"},
  {"path":"ev.prevExAt","code":"INT0","dest":"S"},
  {"path":"ev.prevPlate","code":"INT0","dest":"S"},
  {"path":"ev.prevPt","code":"INT0","dest":"S"},
  {"path":"ev.pt","code":"INT0","dest":"E11"},
  {"path":"ev.rareKey","code":"ENUM","dest":"S","values":["bell","bellCommon","bento","chance","cherry","cherryK","cherryS","cherryW","kakugan","kakutei","matsumoto","melon","melonS","melonW","other","rep2","rep3","zegaRare0","zegaRare1","zegaRare2","zegaRare3","zegaRare4","zegaRare5","zegaRare6"]},
  {"path":"ev.realG","code":"INT0","dest":"E7"},
  {"path":"ev.result","code":"ENUM","dest":"S","values":["at","end","失敗","成功"]},
  {"path":"ev.reward","code":"ENUM","dest":"S","values":["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"ev.sel._key_czCard","code":"ENUM","dest":"S","values":["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama"]},
  {"path":"ev.sel._key_level","code":"ENUM","dest":"S","values":["lv2"]},
  {"path":"ev.sel._key_opp","code":"ENUM","dest":"S","values":["amon","arima","ayato","shachi","tokuto","unknown","yamori"]},
  {"path":"ev.sel._key_payout","code":"ENUM","dest":"S","values":["p2161","p2161x2","p2161x3","p411","p619"]},
  {"path":"ev.sel._key_result","code":"ENUM","dest":"S","values":["lose","win"]},
  {"path":"ev.sel._key_screen","code":"ENUM","dest":"S","values":["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta"]},
  {"path":"ev.sel._key_stage","code":"ENUM","dest":"S","values":["dagashi","other","park"]},
  {"path":"ev.sel._key_trophy","code":"ENUM","dest":"S","values":["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen"]},
  {"path":"ev.sel._melonAt","code":"INT0","dest":"S"},
  {"path":"ev.sel._set_by.until","code":"CONST","dest":"S","values":["hitEnd"]},
  {"path":"ev.sel._set_color.until","code":"CONST","dest":"S","values":["nextHit"]},
  {"path":"ev.sel._set_screen.mode","code":"ENUM","dest":"S","values":["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常D期待度UP","通常D濃厚"]},
  {"path":"ev.sel._set_screen.span","code":"ENUM","dest":"S","values":[1,2,3,5]},
  {"path":"ev.sel._set_serif.melonLeft","code":"CONST","dest":"S","values":[1]},
  {"path":"ev.sel._set_serif.mode","code":"ENUM","dest":"S","values":["通常C濃厚","通常D濃厚"]},
  {"path":"ev.sel._set_serif.reward","code":"ENUM","dest":"S","values":["AT以上","AT＋上位","幕間以上"]},
  {"path":"ev.sel._set_serif.span","code":"CONST","dest":"S","values":[1]},
  {"path":"ev.sel._set_voice.approx","code":"CONST","dest":"S","values":[true]},
  {"path":"ev.sel._set_voice.melonLeft","code":"ENUM","dest":"S","values":[1,3]},
  {"path":"ev.sel._set_voice.reward","code":"ENUM","dest":"S","values":["AT以上","AT＋上位","幕間以上"]},
  {"path":"ev.sel.aori","code":"ENUM","dest":"S","values":["あり","なし"]},
  {"path":"ev.sel.by","code":"ENUM","dest":"S","values":["不明","🍉スイカ","🍒チェリー","🔁リプ2連"]},
  {"path":"ev.sel.card","code":"ENUM","dest":"S","values":["botan","cheer","cliff300","kongou","mai","no900","rabbit200","rival","rock100","shatei","todoroking","togoA","togoB","unknown","チアリーダー","トドロキング","不明","兎跳び（200pt以内）","岩運び（100pt以内）","崖腹筋（300pt以内）","牡丹","舎弟","舞衣","轟子園（100・200・400）","轟子園（200・400・600）","轟子園（900pt否定）","轟＆ライバル","鋼鉄"]},
  {"path":"ev.sel.chara","code":"ENUM","dest":"S","values":["ジョージ","ミンシア","リーゼロッテ","ヴィルマ"]},
  {"path":"ev.sel.color","code":"ENUM","dest":"S","values":["未確認","白","紫","緑","虹","赤","青","黄"]},
  {"path":"ev.sel.czCard","code":"ENUM","dest":"S","values":["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama","亜門鋼太朗","月山習","有馬貴将","梟","真戸呉緒","神代利世","笛口雛実","金木研","金木研（喰種）","鈴屋什造","霧嶋董香","霧嶋董香（喰種）"]},
  {"path":"ev.sel.endScreen","code":"ENUM","dest":"S","values":["カミナギ","キョウ","キョウ＆カミナギ＆シズノ","キョウ＆ハル＆シズノ","シズノ①","シズノ②","シン＆アビス","ヒロイン","全員集合","敵キャラ","未確認"]},
  {"path":"ev.sel.event","code":"ENUM","dest":"S","values":["basket","curling","robocon","shodo","soccer","カーリング","サッカー","バスケ","ロボコン","書道"]},
  {"path":"ev.sel.feather","code":"ENUM","dest":"S","values":["白","紫","緑","虹","赤","青","黄"]},
  {"path":"ev.sel.flash","code":"ENUM","dest":"S","values":["1回","3回"]},
  {"path":"ev.sel.from","code":"ENUM","dest":"S","values":["keepConfirmed","reached","resetConfirmed","resetGuess","resetNoAt","stage","unknown"]},
  {"path":"ev.sel.gold","code":"ENUM","dest":"S","values":["あり","なし","未確認"]},
  {"path":"ev.sel.grade","code":"ENUM","dest":"S","values":["kagami","normal","strong","強","通常","鏡"]},
  {"path":"ev.sel.key","code":"ENUM","dest":"E15","values":["1段階上昇","2段階上昇","3段階上昇","4段階上昇","booksGood","bookworm","char0","char1","char10","char11","char12","char13","char14","char15","char16","char17","char18","char19","char2","char20","char21","char22","char23","char24","char25","char26","char27","char28","char29","char3","char30","char4","char5","char6","char7","char8","char9","ec_hinami","ec_hinami_g","ec_kaneki","ec_kaneki_g","ec_rize","ec_rize_g","ec_touka","ec_touka_g","ec_tsukiyama","ec_tsukiyama_g","enjoy","evenDinner","frame0","frame1","frame2","frame3","frame4","frame5","frame6","frame7","g13","g23","g33","ivg_135","ivg_246","ivg_2ji","ivg_3ji","ivg_dinner","ivg_eat","ivg_no600","ivg_now","ivg_party","keepConfirmed","miss","o1000m7","o456","o666","resetConfirmed","resetGuess","sorry","specialNight","strangeScent","zg100_noUp","zg150_noUp","zg150_up","zg200_noUp","zg200_none","zg250_noUp","zg250_up","zg300_noUp","zg400_none","zg500_noUp","zg50_noUp","zg50_up","zg600_noUp","zg600_up","その他","セブンインパクト","ゼーガアタック","ハル決戦","上乗せ","不明","夢限進化ゾーン","最終Lv 0","最終Lv 1","最終Lv 2","最終Lv 3","最終Lv 4","終了","継続","開始Lv 0","開始Lv 1","開始Lv 2","開始Lv 3","開始Lv 4"]},
  {"path":"ev.sel.kind","code":"ENUM","dest":"E14","values":["eyecatch","inviteG","inviteSet","move","over","resetJudge","spirit","subLcdChar","subLcdFrame","weakCherryMiss","zegaAtEvent","zegaCzLevel","zenchouG","その他","ビクトリーチャージ","ライバルボーナス"]},
  {"path":"ev.sel.kitei","code":"ENUM","dest":"S","values":["100","200","300","400","50","500","600","700","800","900","unknown","未確認"]},
  {"path":"ev.sel.label","code":"ENUM","dest":"E16","values":["1000-7 OVER","100G 前兆・移行なし","150G 前兆→東京上空","150G 前兆・移行なし","1時35分に…","200G 前兆なし","200G 前兆・移行なし","250G 前兆→東京上空","250G 前兆・移行なし","2時46分に…","2時までに…","300G 前兆・移行なし","3時までに…","400G 前兆なし","456 OVER","500G 前兆・移行なし","50G 前兆→東京上空","50G 前兆・移行なし","600G 前兆→東京上空","600G 前兆・移行なし","666 OVER","AT中の契機：その他","AT中の契機：セブンインパクト","AT中の契機：ゼーガアタック","AT中の契機：ハル決戦","AT中の契機：上乗せ","AT中の契機：夢限進化ゾーン","AT中の契機：終了","AT中の契機：継続","CZレベル：1段階上昇","CZレベル：2段階上昇","CZレベル：3段階上昇","CZレベル：4段階上昇","CZレベル：不明","CZレベル：最終Lv 0","CZレベル：最終Lv 1","CZレベル：最終Lv 2","CZレベル：最終Lv 3","CZレベル：最終Lv 4","CZレベル：開始Lv 0","CZレベル：開始Lv 1","CZレベル：開始Lv 2","CZレベル：開始Lv 3","CZレベル：開始Lv 4","サブ液晶 キャラ：アビス","サブ液晶 キャラ：アーク","サブ液晶 キャラ：イゾラ","サブ液晶 キャラ：ウシオ","サブ液晶 キャラ：カノウ","サブ液晶 キャラ：カミナギ","サブ液晶 キャラ：カワグチ","サブ液晶 キャラ：キョウ","サブ液晶 キャラ：クリス","サブ液晶 キャラ：シズノ","サブ液晶 キャラ：シマ","サブ液晶 キャラ：シン","サブ液晶 キャラ：タルボ","サブ液晶 キャラ：ツクルナ","サブ液晶 キャラ：ディータ","サブ液晶 キャラ：トガ","サブ液晶 キャラ：トミガイ","サブ液晶 キャラ：ナツミ","サブ液晶 キャラ：ハヤセ","サブ液晶 キャラ：ハル","サブ液晶 キャラ：フォセッタ","サブ液晶 キャラ：ミサキ","サブ液晶 キャラ：ミズキ","サブ液晶 キャラ：ミナト","サブ液晶 キャラ：メイエン","サブ液晶 キャラ：メイユー","サブ液晶 キャラ：メイヴェル","サブ液晶 キャラ：リチェルカ","サブ液晶 キャラ：ルーシェン","サブ液晶 キャラ：ルーパ","サブ液晶 キャラ：レムレス","サブ液晶 枠色：桃","サブ液晶 枠色：白","サブ液晶 枠色：紫","サブ液晶 枠色：緑","サブ液晶 枠色：赤","サブ液晶 枠色：青","サブ液晶 枠色：黄","サブ液晶 枠色：黒","パーティーの時間は未定だ","リセット確認","不思議な香りだ","今すぐ…","今夜のディナーを楽しもう","偶にはディナーでもどうだい","僕としたことがすまない","君はなかなかの活字中毒らしいね","喰うか喰われるかは君次第だ","存分に楽しもうじゃないか","据え置き確認","推定のまま","最悪の事態にはならないだろう","月山習","月山習（喰種化）","本は良いよね…","残り10G","残り20G","残り30G","特別な夜を楽しもうじゃないか","神代利世","神代利世（喰種化）","笛口雛実","笛口雛実（喰種化）","精神世界中の弱🍒ハズレ","金木研","金木研（喰種化）","霧嶋董香","霧嶋董香（喰種化）"]},
  {"path":"ev.sel.lamp","code":"ENUM","dest":"S","values":["未確認","白","紫","緑","虹","赤","青","黄"]},
  {"path":"ev.sel.level","code":"ENUM","dest":"S","values":["1","2","3","4","5","Lv2","未確認"]},
  {"path":"ev.sel.machiko","code":"ENUM","dest":"S","values":["あり","なし"]},
  {"path":"ev.sel.medal","code":"ENUM","dest":"S","values":["なし","青","黄色","黒"]},
  {"path":"ev.sel.mode","code":"ENUM","dest":"S","values":["kagami","nio","panda","rocky","silhouette","soujiro","unknown","ろっきー","シルエット","パンダ","不明","仁王","宗次郎","鏡"]},
  {"path":"ev.sel.n","code":"ENUM","dest":"S","values":["222","246","456","666"]},
  {"path":"ev.sel.on","code":"BOOL","dest":"S"},
  {"path":"ev.sel.opp","code":"ENUM","dest":"S","values":["amon","arima","ayato","shachi","tokuto","unknown","yamori","ヤモリ","不明","亜門","有馬貴将","特等ら","霧嶋絢都","鯱"]},
  {"path":"ev.sel.opponent","code":"ENUM","dest":"S","values":["K5","elizabeth","k5","kakitani","matsumoto","ophelia","unknown","エリザベス","オフィーリア","サキ","チャッピー","ノリオ","マダラ","マツモト","不明","垣谷","巌","鏡"]},
  {"path":"ev.sel.payout","code":"ENUM","dest":"S","values":["2161","2161×2","2161×3","411","619","p2161","p2161x2","p2161x3","p411","p619"]},
  {"path":"ev.sel.result","code":"ENUM","dest":"S","values":["lose","win","勝利","失敗","成功","敗北","未確認","突入せず"]},
  {"path":"ev.sel.reward","code":"ENUM","dest":"S","values":["AT","add","episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","上乗せ","不明","幕間チャンス","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"ev.sel.screen","code":"ENUM","dest":"S","values":["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta","あんていく全員集合","しろがね","アンジェリーナ","エステラ","エレオノール","エレオノール（笑顔）","ギイ＆オリンピア","クマ","ビーチ","ピエロ","フェイスレス","フランシーヌ人形","マツモト変形","ミニキャラ","リーゼ","ルシール＆アンジェリーナ","亜門＆真戸","全員集合","勝","四方＆イトリ＆ウタ","夕方","応援団","手","手を伸ばす","抱きしめる","操と雫","敵4人","星空","昼","最古の四人","未確認","歯車","牡丹とサキの舎弟","真夜中のサーカス","祈るフランシーヌ","神代利世","稲妻","笑顔のフランシーヌ","笛口親子","舞衣と牡丹","花火","見つめる","金木研","金木＆霧嶋","鈴屋＆篠原","鳴海","鳴海＆勝"]},
  {"path":"ev.sel.serif","code":"ENUM","dest":"S","values":["アンジェリーナ：主さんは","エレオノール：フランスの","エレオノール：幼い頃","ピエロ：あと一歩","ピエロ：動く兆し","ピエロ：完成するといいこと","ピエロ：小役で完成","ピエロ：楽しみな時間","ピエロ：次の運命盤は","ピエロ：複数の種類","ピエロ：邪悪な気配","フランシーヌ：いつかまた"]},
  {"path":"ev.sel.stage","code":"ENUM","dest":"S","values":["arayashiki","dagashi","deftera","evening","lastEntangle","maihama","metal","nier","other","park","satsuei","school","sunrise","zodiac","その他","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","公園","勝","北極デフテラ","夕方","学校","引き継ぎ","才賀善治屋敷 夕方","舞浜","訪れし者","駄菓子屋","鳴海"]},
  {"path":"ev.sel.trig","code":"ENUM","dest":"S","values":["1000枚","2000枚","500枚","8連","CCC以外のCZ中当選","その他","不明","初当り","超番長ボーナス"]},
  {"path":"ev.sel.trophy","code":"ENUM","dest":"S","values":["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen","なし","イナズマ","ケロット柄","レインボー","喰柄","未確認","虹","見逃した","金","銀","銅","黒"]},
  {"path":"ev.sel.voice","code":"ENUM","dest":"S","values":["botan","copanda","kaoru","kongou","machiko","mai","misao","panda","shatei","soujiro","todorokiDefault","todorokiNear","unknown","あなたの運命が変わるかも〜","あるるかんがある限り〜","ぐお〜！（パンダ）","ぐわ〜っはっはっは！（鋼鉄）","すぐそばまで来ているようです","そろそろ始まるかなぁ？（牡丹）","よっしゃあ！（轟）","キュー！（コパンダ）","ゴーゴー！その調子だよ！（舞衣）","チャンスよろしく！（宗次郎）","不明・その他","人生はそういうものだよ","仕上がってきたな！（薫）","何かを感じます","何を恐れることがある","俺をしろがねと呼びな","僕は僕さ","女神が留守のようです","応援するね！（操）","私の名前はしろがね","轟く〜ん！（マチ子）","近づいてきているようです","鍛えるっす〜（舎弟）","鍛錬あるのみ！（轟）"]},
  {"path":"ev.sel.wipe","code":"ENUM","dest":"S","values":["なし","スポットライトのみ","＋あるるかんアップ","＋あるるかんシルエット"]},
  {"path":"ev.sel.x","code":"ENUM","dest":"S","values":["最終幕","白","緑","赤","青"]},
  {"path":"ev.sel.zone","code":"ENUM","dest":"S","values":["episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","不明"]},
  {"path":"ev.sets","code":"INT0","dest":"S"},
  {"path":"ev.shownGain","code":"INT0","dest":"S"},
  {"path":"ev.slot","code":"ENUM","dest":"S","values":["s","w"]},
  {"path":"ev.startAtG","code":"INT0","dest":"S"},
  {"path":"ev.startPt","code":"INT0","dest":"S"},
  {"path":"ev.tk","code":"ID","dest":"S"},
  {"path":"ev.to","code":"ENUM","dest":"S","values":["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"ev.toG.lcdG","code":"INT0","dest":"S"},
  {"path":"ev.toG.realG","code":"INT0","dest":"S"},
  {"path":"ev.total","code":"INT0","dest":"S"},
  {"path":"ev.totalG","code":"INT0","dest":"S"},
  {"path":"ev.trig","code":"ENUM","dest":"S","values":["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"]},
  {"path":"ev.type","code":"ENUM","dest":"E6","values":["acEnd","acEx","acSet","acStart","atStart","c3","edFix","edStart","edSum","extra","extraFix","follow","gFix","hitEnd","hitResume","hitStart","lcdAdd","medal","memo","money","parEnd","parStart","pendingCancel","pendingFire","pendingUpgrade","phase","pt","rare","rareCut","rareFix","revive","stage","tagClear","tagFix","ticket","toggle","vZenFail","yuuri","zenchou","zenchouEnd"]},
  {"path":"ev.uncertain","code":"BOOL","dest":"S"},
  {"path":"ev.via","code":"ENUM","dest":"S","values":["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"]},
  {"path":"ev.where","code":"ENUM","dest":"S","values":["その他・未確認","前兆ステージ","訪れし者"]},
  {"path":"ev.zenFrom","code":"ENUM","dest":"S","values":["32G中","前兆","前兆ステージ","前兆煽り","訪れし者"]},
  {"path":"session.bPt","code":"INT0","dest":"S"},
  {"path":"session.bUpper","code":"BOOL","dest":"S"},
  {"path":"session.bZen","code":"ENUM","dest":"S","values":["reached","stage"]},
  {"path":"session.bZone.at","code":"ISO","dest":"S"},
  {"path":"session.bZone.atG","code":"INT0","dest":"S"},
  {"path":"session.bZone.pt","code":"INT0","dest":"S"},
  {"path":"session.c3","code":"INT0","dest":"T18"},
  {"path":"session.cond.exch","code":"POS","dest":"S"},
  {"path":"session.cond.exchPer1000","code":"POS","dest":"T13"},
  {"path":"session.cond.id","code":"ID","dest":"S"},
  {"path":"session.cond.kind","code":"ENUM","dest":"S","values":["pachinko","slot"]},
  {"path":"session.cond.lend","code":"POS","dest":"T12"},
  {"path":"session.condId","code":"ID","dest":"T11"},
  {"path":"session.dai","code":"NAME","dest":"T9"},
  {"path":"session.edRuns[].counts.edBlueS","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edBlueW","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edBrz1","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edBrz2","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edBrz3","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edBrz4","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edGold4","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edGold5","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edRainbow","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edRedS","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edRedW","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edSilver","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edWhiteS","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.edWhiteW","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.elizabeth","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.estella","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.five","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.four","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.grace","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.matsumoto","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.ophelia","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.six","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.three","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.two","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].counts.vivy","code":"INT0","dest":"S"},
  {"path":"session.edRuns[].fixes[]","code":"ID","dest":"S"},
  {"path":"session.edRuns[].id","code":"ID","dest":"S"},
  {"path":"session.edRuns[].startedAt","code":"ISO","dest":"S"},
  {"path":"session.endAt","code":"ISO","dest":"T4"},
  {"path":"session.expected","code":"NUM","dest":"T27"},
  {"path":"session.follow[].amount","code":"INT","dest":"T28"},
  {"path":"session.follow[].at","code":"ISO","dest":"S"},
  {"path":"session.follow[].tk","code":"ID","dest":"S"},
  {"path":"session.hit.at","code":"ISO","dest":"S"},
  {"path":"session.hit.c3","code":"INT0","dest":"S"},
  {"path":"session.hit.keepG","code":"BOOL","dest":"S"},
  {"path":"session.hit.kind","code":"ENUM","dest":"S","values":["at","cz"]},
  {"path":"session.hit.label","code":"ENUM","dest":"S","values":["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"]},
  {"path":"session.hit.lcdG","code":"INT0","dest":"S"},
  {"path":"session.hit.phase","code":"ENUM","dest":"S","values":["ed","reboot"]},
  {"path":"session.hit.realG","code":"INT0","dest":"S"},
  {"path":"session.hit.trig","code":"ENUM","dest":"S","values":["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"]},
  {"path":"session.hit.via","code":"ENUM","dest":"S","values":["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"]},
  {"path":"session.id","code":"ID","dest":"T1"},
  {"path":"session.judgeWins","code":"INT0","dest":"S"},
  {"path":"session.lcdG","code":"INT0","dest":"T17"},
  {"path":"session.lend","code":"POS","dest":"T12"},
  {"path":"session.machine","code":"NAME","dest":"T5"},
  {"path":"session.machineId","code":"ENUM","dest":"T6","values":["banchobd","generic","hibireturn","karakuri2","tokyoghoul","vivy","zegapain"]},
  {"path":"session.melonApprox","code":"BOOL","dest":"S"},
  {"path":"session.melonLeft","code":"INT0","dest":"S"},
  {"path":"session.melonPhase","code":"ENUM","dest":"S","values":["mission","normal","pending"]},
  {"path":"session.mid","code":"ENUM","dest":"T7","values":["p0001","p0002","p0003","p0004","s0001","s0002","s0003","s0004","s0005","s0006","s0007","s0008","s0009","s0010","s0011","s0012","s0013","s0014","s0015","s0016","s0017","s0018","s0019","s0020","s0021","s0022","s0023","s0024","s0025","s0026","s0027","s0028","s0029","s0030","s0031","s0032","s0033","s0034","s0035","s0036","s0037","s0038","s0039","s0040","s0041","s0042","s0043","s0044","s0045","s0046","s0047","s0048","s0049","s0050","s0051","s0052","s0053","s0054","s0055","s0056","s0057","s0058","s0059","s0060","s0061","s0062","s0063","s0064","s0065","s0066","s0067","s0068","s0069","s0070","s0071","s0072","s0073","s0074","s0075","s0076","s0077","s0078","s0079","s0080","s0081"]},
  {"path":"session.mode","code":"ENUM","dest":"S","values":["at","cz","normal"]},
  {"path":"session.modeEra","code":"INT0","dest":"S"},
  {"path":"session.modeHint","code":"ENUM","dest":"S","values":["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常C濃厚","通常D期待度UP","通常D濃厚"]},
  {"path":"session.modeHints[].at","code":"ISO","dest":"S"},
  {"path":"session.modeHints[].era","code":"INT0","dest":"S"},
  {"path":"session.modeHints[].span","code":"INT0","dest":"S"},
  {"path":"session.modeHints[].text","code":"ENUM","dest":"S","values":["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常C濃厚","通常D期待度UP","通常D濃厚"]},
  {"path":"session.money.endMedal","code":"INT0","dest":"T22"},
  {"path":"session.money.replays[].amount","code":"INT0","dest":"S"},
  {"path":"session.money.replays[].at","code":"ISO","dest":"S"},
  {"path":"session.money.replays[].late","code":"BOOL","dest":"S"},
  {"path":"session.money.replays[].migrated","code":"CONST","dest":"S","values":[true]},
  {"path":"session.money.replays[].tk","code":"ID","dest":"S"},
  {"path":"session.money.startMedal","code":"INT0","dest":"T21"},
  {"path":"session.nextMark","code":"ENUM","dest":"S","values":["有馬失敗後"]},
  {"path":"session.parallel.unmeiban","code":"BOOL","dest":"S"},
  {"path":"session.parCount.unmeiban","code":"INT0","dest":"S"},
  {"path":"session.pendingReward.at","code":"ISO","dest":"S"},
  {"path":"session.pendingReward.history[].at","code":"ISO","dest":"S"},
  {"path":"session.pendingReward.history[].from","code":"ENUM","dest":"S","values":["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"session.pendingReward.history[].melonPending","code":"INT0","dest":"S"},
  {"path":"session.pendingReward.history[].to","code":"ENUM","dest":"S","values":["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"session.pendingReward.nth","code":"INT0","dest":"S"},
  {"path":"session.pendingReward.reward","code":"ENUM","dest":"S","values":["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"session.prevStage","code":"ENUM","dest":"S","values":["arayashiki","deftera","evening","lastEntangle","maihama","metal","nier","satsuei","school","sunrise","zodiac","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","北極デフテラ","夕方","学校","才賀善治屋敷 夕方","舞浜","訪れし者"]},
  {"path":"session.rare.bell.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.bell.n","code":"INT0","dest":"S"},
  {"path":"session.rare.bell.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.bell.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.bellCommon.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.bellCommon.n","code":"INT0","dest":"S"},
  {"path":"session.rare.bellCommon.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.bellCommon.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.bento.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.bento.n","code":"INT0","dest":"S"},
  {"path":"session.rare.bento.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.bento.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.chance.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.chance.n","code":"INT0","dest":"S"},
  {"path":"session.rare.chance.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.chance.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.chance.s","code":"INT0","dest":"S"},
  {"path":"session.rare.chance.w","code":"INT0","dest":"S"},
  {"path":"session.rare.cherry.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.cherry.n","code":"INT0","dest":"S"},
  {"path":"session.rare.cherry.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.cherry.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.cherry.s","code":"INT0","dest":"S"},
  {"path":"session.rare.cherry.w","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryK.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryK.n","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryK.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryK.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryS.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryS.n","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryS.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryS.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryW.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryW.n","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryW.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.cherryW.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.kakugan.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.kakugan.n","code":"INT0","dest":"S"},
  {"path":"session.rare.kakugan.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.kakugan.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.kakutei.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.kakutei.n","code":"INT0","dest":"S"},
  {"path":"session.rare.kakutei.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.kakutei.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.matsumoto.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.matsumoto.n","code":"INT0","dest":"S"},
  {"path":"session.rare.matsumoto.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.matsumoto.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.melon.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.melon.n","code":"INT0","dest":"S"},
  {"path":"session.rare.melon.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.melon.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.melon.s","code":"INT0","dest":"S"},
  {"path":"session.rare.melon.w","code":"INT0","dest":"S"},
  {"path":"session.rare.melonS.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.melonS.n","code":"INT0","dest":"S"},
  {"path":"session.rare.melonS.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.melonS.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.melonW.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.melonW.n","code":"INT0","dest":"S"},
  {"path":"session.rare.melonW.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.melonW.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.other.s","code":"INT0","dest":"S"},
  {"path":"session.rare.other.w","code":"INT0","dest":"S"},
  {"path":"session.rare.rep2.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.rep2.n","code":"INT0","dest":"S"},
  {"path":"session.rare.rep2.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.rep2.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.rep3.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.rep3.n","code":"INT0","dest":"S"},
  {"path":"session.rare.rep3.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.rep3.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare0.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare0.n","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare0.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare0.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare1.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare1.n","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare1.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare1.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare2.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare2.n","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare2.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare2.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare3.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare3.n","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare3.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare3.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare4.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare4.n","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare4.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare4.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare5.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare5.n","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare5.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare5.nPending","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare6.hit","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare6.n","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare6.nMission","code":"INT0","dest":"S"},
  {"path":"session.rare.zegaRare6.nPending","code":"INT0","dest":"S"},
  {"path":"session.realG","code":"INT0","dest":"T16"},
  {"path":"session.returnHit.at","code":"ISO","dest":"S"},
  {"path":"session.returnHit.c3","code":"INT0","dest":"S"},
  {"path":"session.returnHit.keepG","code":"BOOL","dest":"S"},
  {"path":"session.returnHit.kind","code":"ENUM","dest":"S","values":["at","cz"]},
  {"path":"session.returnHit.label","code":"ENUM","dest":"S","values":["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"]},
  {"path":"session.returnHit.lcdG","code":"INT0","dest":"S"},
  {"path":"session.returnHit.phase","code":"ENUM","dest":"S","values":["ed","reboot"]},
  {"path":"session.returnHit.realG","code":"INT0","dest":"S"},
  {"path":"session.returnHit.trig","code":"ENUM","dest":"S","values":["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"]},
  {"path":"session.returnHit.via","code":"ENUM","dest":"S","values":["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"]},
  {"path":"session.revive","code":"INT0","dest":"S"},
  {"path":"session.rewardHint","code":"ENUM","dest":"S","values":["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"]},
  {"path":"session.setup.c3","code":"INT0","dest":"S"},
  {"path":"session.setup.henkan","code":"ENUM","dest":"S","values":["lv1","lv2","lv3","none"]},
  {"path":"session.setup.lastBonus","code":"ENUM","dest":"S","values":["BIG","REG","不明"]},
  {"path":"session.setup.lastCz","code":"ENUM","dest":"S","values":["しろがね","アンジェリーナ","ギイ＆オリンピア","ピエロ","フェイスレス","フランシーヌ人形","リーゼ","不明","勝","手","敵4人","真夜中のサーカス","祈るフランシーヌ","笑顔のフランシーヌ","鳴海"]},
  {"path":"session.setup.lastHit","code":"ENUM","dest":"S","values":["atEnd","czFail","judgeFail","unknown"]},
  {"path":"session.setup.melon","code":"INT0","dest":"S"},
  {"path":"session.setup.plate","code":"ENUM","dest":"S","values":[1,10,11,12,13,14,15,16,17,18,2,3,4,5,6,7,8,9]},
  {"path":"session.setup.prevAtResult","code":"ENUM","dest":"S","values":["kakenuke","other"]},
  {"path":"session.setup.prevCzKiteiCands[]","code":"ENUM","dest":"S","values":[100,150,200,250,300,400,50,500,600]},
  {"path":"session.setup.prevCzKiteiG","code":"INT0","dest":"S"},
  {"path":"session.setup.prevCzLcdG","code":"INT0","dest":"S"},
  {"path":"session.setup.prevCzRealG","code":"INT0","dest":"S"},
  {"path":"session.setup.prevCzTrig","code":"ENUM","dest":"S","values":["レア役","不明","天井","精神世界中の弱🍒","規定G数"]},
  {"path":"session.setup.pt","code":"INT0","dest":"S"},
  {"path":"session.setup.seatState","code":"ENUM","dest":"S","values":["afterAt","keepConfirmed","other","reset","resetConfirmed","resetGuess","resetNoAt","unknown"]},
  {"path":"session.setup.stage","code":"ENUM","dest":"S","values":["arayashiki","dagashi","metal","nier","other","park","sunrise","zodiac"]},
  {"path":"session.setup.stage0","code":"ENUM","dest":"S","values":["リセット後","不明"]},
  {"path":"session.setup.state","code":"ENUM","dest":"S","values":["AT後","CZ後","リセット後","不明"]},
  {"path":"session.shop","code":"NAME","dest":"T8"},
  {"path":"session.stage","code":"ENUM","dest":"S","values":["arayashiki","deftera","evening","lastEntangle","maihama","metal","nier","satsuei","school","sunrise","zodiac","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","北極デフテラ","夕方","学校","才賀善治屋敷 夕方","舞浜","訪れし者"]},
  {"path":"session.startAt","code":"ISO","dest":"T3"},
  {"path":"session.startLcdG","code":"INT0","dest":"T15"},
  {"path":"session.startRealG","code":"INT0","dest":"T14"},
  {"path":"session.storeId","code":"ID","dest":"T10"},
  {"path":"session.ticket","code":"BOOL","dest":"S"},
  {"path":"session.totalEnd","code":"INT0","dest":"T20"},
  {"path":"session.totalStart","code":"INT0","dest":"T19"},
  {"path":"session.vAc.exAt","code":"INT0","dest":"S"},
  {"path":"session.vAc.fromZen","code":"ENUM","dest":"S","values":["前兆中"]},
  {"path":"session.vAc.id","code":"ID","dest":"S"},
  {"path":"session.vAc.lamp","code":"ENUM","dest":"S","values":["blue","green","white","yellow","白","緑","青","黄"]},
  {"path":"session.vAc.sets","code":"INT0","dest":"S"},
  {"path":"session.vPlate","code":"INT0","dest":"S"},
  {"path":"session.vPt","code":"INT0","dest":"S"},
  {"path":"session.zegapainMoonlightOn","code":"BOOL","dest":"S"},
  {"path":"session.zegapainSystemOn","code":"BOOL","dest":"S"},
  {"path":"session.zenchou","code":"ENUM","dest":"S","values":[0,1,2,3,false]},
  {"path":"store.conds[].exchPer1000","code":"POS","dest":"P"},
  {"path":"store.conds[].id","code":"ID","dest":"P"},
  {"path":"store.conds[].kind","code":"ENUM","dest":"P","values":["pachinko","slot"]},
  {"path":"store.conds[].lend","code":"POS","dest":"P"},
  {"path":"store.id","code":"ID","dest":"P"},
  {"path":"store.name","code":"NAME","dest":"P"}
]);
const DEFINITIONS = deepFreeze({
  "generic": {
    "setup": [
      {
        "key": "c3",
        "label": "周期",
        "type": "num"
      }
    ],
    "hits": [
      {
        "label": "BIG",
        "kind": "at",
        "inline": true
      },
      {
        "label": "REG",
        "kind": "at",
        "inline": true
      },
      {
        "label": "CZ",
        "kind": "cz",
        "keepG": true
      },
      {
        "label": "AT",
        "kind": "at"
      }
    ],
    "hitTriggers": null,
    "parallel": [],
    "stages": null,
    "rares": [
      {
        "key": "melon",
        "label": "🍉",
        "strong": true
      },
      {
        "key": "cherry",
        "label": "🍒",
        "strong": true
      },
      {
        "key": "chance",
        "label": "チャンス目",
        "strong": true
      },
      {
        "key": "other",
        "label": "その他",
        "strong": true
      }
    ],
    "lcdAdd": {
      "steps": [
        10,
        20,
        30,
        50,
        100
      ],
      "chars": null
    },
    "zenchou": {
      "stages": [
        "前兆",
        "前兆ステージ"
      ],
      "stageIndex": 1,
      "outGroups": [],
      "stageLabel": "前兆ステージ"
    },
    "czEndStd": {
      "groups": []
    },
    "atStart": {
      "groups": []
    },
    "atEnd": {
      "groups": []
    }
  },
  "karakuri2": {
    "setup": [
      {
        "key": "c3",
        "label": "CZスルー回数",
        "type": "num"
      },
      {
        "key": "state",
        "label": "状態",
        "type": "select",
        "options": [
          "不明",
          "リセット後",
          "AT後",
          "CZ後"
        ]
      },
      {
        "key": "melon",
        "label": "スイカ回数（自分が続行する時だけ）",
        "type": "num",
        "optional": true
      },
      {
        "key": "lastCz",
        "label": "前回のCZ終了画面",
        "type": "select",
        "options": [
          "不明",
          "鳴海",
          "勝",
          "しろがね",
          "祈るフランシーヌ",
          "フランシーヌ人形",
          "笑顔のフランシーヌ",
          "アンジェリーナ",
          "リーゼ",
          "敵4人",
          "手",
          "ギイ＆オリンピア",
          "ピエロ",
          "真夜中のサーカス",
          "フェイスレス"
        ]
      }
    ],
    "hits": [
      {
        "label": "機械仕掛けの女神",
        "kind": "cz",
        "czEnd": "std"
      },
      {
        "label": "幕間チャンス",
        "kind": "cz",
        "keepG": true,
        "keepOnFail": true,
        "czEnd": "std",
        "fixedEndG": [
          {
            "whenTrig": "AT後",
            "real": 4,
            "lcd": 0
          }
        ]
      },
      {
        "label": "劇場ジャッジ",
        "kind": "cz",
        "keepG": true,
        "czEnd": {
          "groups": [],
          "successToAt": "AT",
          "failTo": "機械仕掛けの女神",
          "failNote": "劇場ジャッジ 失敗は機械仕掛けの女神へ（終了画面なし）"
        }
      },
      {
        "label": "機械仕掛けの神",
        "kind": "cz",
        "keepG": true,
        "czEnd": {
          "groups": [],
          "successToAt": "上位AT",
          "failTo": "AT",
          "failNote": "機械仕掛けの神 失敗は通常ATへ（AT中からなら元のATに戻る）"
        }
      },
      {
        "label": "AT直撃",
        "kind": "at",
        "enter": "AT"
      },
      {
        "label": "AT",
        "kind": "at",
        "hidden": true,
        "atStart": {
          "groups": [
            {
              "key": "stage",
              "label": "開始ステージ",
              "options": [
                {
                  "l": "勝"
                },
                {
                  "l": "鳴海"
                },
                {
                  "l": "引き継ぎ"
                }
              ]
            }
          ],
          "skipTriggers": [
            "引き戻し"
          ]
        },
        "atEnd": {
          "groups": [
            {
              "key": "screen",
              "label": "1枚絵",
              "options": [
                "エレオノール",
                "最古の四人",
                "ルシール＆アンジェリーナ",
                "歯車",
                "鳴海＆勝",
                "エレオノール（笑顔）"
              ]
            },
            {
              "key": "voice",
              "label": "ボイス",
              "options": [
                [
                  "私の名前はしろがね",
                  "デフォルト"
                ],
                [
                  "人生はそういうものだよ",
                  "設定2否定"
                ],
                [
                  "何を恐れることがある",
                  "設定3否定"
                ],
                [
                  "俺をしろがねと呼びな",
                  "設定4否定"
                ],
                [
                  "僕は僕さ",
                  "設定5否定"
                ],
                {
                  "l": "近づいてきているようです",
                  "set": {
                    "melonLeft": 3,
                    "approx": true
                  }
                },
                {
                  "l": "すぐそばまで来ているようです",
                  "set": {
                    "melonLeft": 1
                  }
                },
                {
                  "l": "何かを感じます",
                  "set": {
                    "reward": "幕間以上"
                  }
                },
                [
                  "あるるかんがある限り〜",
                  "SHOW TIMEストック"
                ],
                {
                  "l": "女神が留守のようです",
                  "set": {
                    "reward": "AT以上"
                  }
                },
                {
                  "l": "あなたの運命が変わるかも〜",
                  "set": {
                    "reward": "AT＋上位"
                  }
                }
              ]
            }
          ]
        },
        "afterAt": {
          "hit": "幕間チャンス",
          "trig": "AT後"
        },
        "afterAtWithTicket": {
          "hit": "運命の一劇",
          "trig": "激情ジャッジ3回"
        },
        "ticket": {
          "label": "一劇権利",
          "autoBy": {
            "extra": "激情ジャッジ",
            "result": "成功",
            "count": 3
          }
        },
        "revive": {
          "label": "SHOW TIME復活"
        },
        "phases": {
          "ed": {
            "label": "エンディング",
            "afterAt": {
              "hit": "運命の一劇",
              "trig": "エンディング後"
            },
            "noRevive": true
          }
        }
      },
      {
        "label": "運命の一劇",
        "kind": "cz",
        "hidden": true,
        "czEnd": {
          "std": true,
          "successToAt": "上位AT"
        }
      },
      {
        "label": "上位AT",
        "kind": "at",
        "atStart": null,
        "atEnd": {
          "groups": [
            {
              "key": "screen",
              "label": "1枚絵",
              "options": [
                "エレオノール",
                "最古の四人",
                "ルシール＆アンジェリーナ",
                "歯車",
                "鳴海＆勝",
                "エレオノール（笑顔）"
              ]
            },
            {
              "key": "voice",
              "label": "ボイス",
              "options": [
                [
                  "私の名前はしろがね",
                  "デフォルト"
                ],
                [
                  "人生はそういうものだよ",
                  "設定2否定"
                ],
                [
                  "何を恐れることがある",
                  "設定3否定"
                ],
                [
                  "俺をしろがねと呼びな",
                  "設定4否定"
                ],
                [
                  "僕は僕さ",
                  "設定5否定"
                ],
                {
                  "l": "近づいてきているようです",
                  "set": {
                    "melonLeft": 3,
                    "approx": true
                  }
                },
                {
                  "l": "すぐそばまで来ているようです",
                  "set": {
                    "melonLeft": 1
                  }
                },
                {
                  "l": "何かを感じます",
                  "set": {
                    "reward": "幕間以上"
                  }
                },
                [
                  "あるるかんがある限り〜",
                  "SHOW TIMEストック"
                ],
                {
                  "l": "女神が留守のようです",
                  "set": {
                    "reward": "AT以上"
                  }
                },
                {
                  "l": "あなたの運命が変わるかも〜",
                  "set": {
                    "reward": "AT＋上位"
                  }
                }
              ]
            }
          ]
        },
        "afterAt": {
          "hit": "運命の一劇",
          "trig": "上位AT後"
        },
        "revive": null,
        "phases": {
          "ed": {
            "label": "エンディング",
            "afterAt": {
              "hit": "運命の一劇",
              "trig": "上位ATエンディング後"
            }
          }
        }
      }
    ],
    "hitTriggers": [
      "規定G数",
      {
        "l": "強チェリー"
      },
      "弱レア役",
      "運命盤",
      "天井",
      {
        "l": "スルー天井"
      },
      {
        "l": "ロングフリーズ"
      },
      "引き戻し"
    ],
    "hitWhere": [
      "前兆ステージ",
      "訪れし者",
      "その他・未確認"
    ],
    "extras": [
      {
        "type": "melonLeft",
        "label": "🍉残り"
      },
      {
        "type": "select",
        "label": "セリフ",
        "groups": [
          {
            "key": "serif",
            "label": "セリフ",
            "required": true,
            "options": [
              {
                "l": "ピエロ：あと一歩",
                "set": {
                  "melonLeft": 1
                }
              },
              {
                "l": "ピエロ：楽しみな時間",
                "set": {
                  "reward": "幕間以上"
                }
              },
              {
                "l": "ピエロ：次の運命盤は",
                "set": {
                  "reward": "AT以上"
                }
              },
              {
                "l": "ピエロ：邪悪な気配",
                "set": {
                  "reward": "AT＋上位"
                }
              },
              {
                "l": "ピエロ：複数の種類"
              },
              {
                "l": "ピエロ：動く兆し"
              },
              {
                "l": "ピエロ：完成するといいこと"
              },
              {
                "l": "ピエロ：小役で完成"
              },
              {
                "l": "エレオノール：フランスの",
                "set": {
                  "mode": "通常C濃厚",
                  "span": 1
                }
              },
              {
                "l": "エレオノール：幼い頃",
                "set": {
                  "mode": "通常C濃厚",
                  "span": 1
                }
              },
              {
                "l": "アンジェリーナ：主さんは",
                "set": {
                  "mode": "通常D濃厚",
                  "span": 1
                }
              },
              {
                "l": "フランシーヌ：いつかまた",
                "set": {
                  "mode": "通常D濃厚",
                  "span": 1
                }
              }
            ]
          }
        ]
      }
    ],
    "atExtras": [
      {
        "label": "激情ジャッジ",
        "groups": [
          {
            "key": "chara",
            "label": "1回目の最初のキャラ",
            "options": [
              "ミンシア",
              "リーゼロッテ",
              "ヴィルマ",
              "ジョージ"
            ],
            "required": true
          },
          {
            "key": "result",
            "label": "結果",
            "options": [
              "成功",
              "失敗"
            ]
          }
        ]
      },
      {
        "label": "開始ステージ修正",
        "type": "fixAtStart",
        "groups": [
          {
            "key": "stage",
            "label": "開始ステージ",
            "required": true,
            "options": [
              {
                "l": "勝"
              },
              {
                "l": "鳴海"
              },
              {
                "l": "引き継ぎ"
              }
            ]
          }
        ]
      },
      {
        "label": "枚数表示",
        "groups": [
          {
            "key": "n",
            "label": "表示された枚数",
            "options": [
              "222",
              "246",
              "456",
              "666"
            ],
            "required": true
          }
        ]
      },
      {
        "label": "EDランプ",
        "groups": [
          {
            "key": "lamp",
            "label": "色",
            "options": [
              [
                "白",
                "デフォルト"
              ],
              [
                "青",
                "奇数UP"
              ],
              [
                "黄",
                "偶数UP"
              ],
              [
                "緑",
                "高設定UP"
              ],
              [
                "赤",
                "設定2以上UP"
              ],
              [
                "紫",
                "設定4以上"
              ],
              [
                "虹",
                "設定6"
              ]
            ],
            "required": true
          }
        ]
      }
    ],
    "parallel": [
      {
        "key": "unmeiban",
        "label": "運命盤",
        "resetRare": "melon",
        "resetCountOnHitEnd": true,
        "start": {
          "groups": [
            {
              "key": "reward",
              "label": "報酬表示",
              "options": [
                "懸糸傀儡演舞",
                "幕間チャンス",
                "AT",
                "機械仕掛けの神"
              ],
              "required": true
            }
          ]
        },
        "end": {
          "groups": [
            {
              "key": "result",
              "label": "結果",
              "options": [
                "成功",
                "失敗"
              ],
              "required": true
            }
          ]
        },
        "pending": {
          "rewardToHit": {
            "幕間チャンス": "幕間チャンス",
            "AT": "AT直撃",
            "機械仕掛けの神": "機械仕掛けの神"
          },
          "rewardToLcdAdd": [
            "懸糸傀儡演舞"
          ],
          "trig": "運命盤",
          "upgrade": {
            "options": [
              "幕間チャンス",
              "AT",
              "機械仕掛けの神"
            ]
          }
        }
      }
    ],
    "stages": {
      "options": [
        [
          "フウ屋敷",
          "デフォルト"
        ],
        [
          "仲町サーカス",
          "デフォルト"
        ],
        [
          "才賀善治屋敷 夕方",
          "高確示唆"
        ],
        [
          "訪れし者",
          "本前兆期待"
        ]
      ]
    },
    "rares": [
      {
        "key": "melon",
        "label": "🍉",
        "resetOnHitEnd": true,
        "cutLog": true,
        "ask": {
          "key": "aori",
          "label": "運命盤の煽り",
          "options": [
            {
              "l": "なし"
            },
            {
              "l": "あり"
            }
          ]
        }
      },
      {
        "key": "cherryS",
        "label": "強🍒",
        "track": true,
        "trigger": "強チェリー",
        "trackHit": [
          "機械仕掛けの女神"
        ]
      },
      {
        "key": "cherryW",
        "label": "弱🍒",
        "count": false
      },
      {
        "key": "chance",
        "label": "チャンス目",
        "count": false
      },
      {
        "key": "bell",
        "label": "チャンス🔔",
        "count": false
      }
    ],
    "lcdAdd": {
      "label": "懸糸傀儡演舞",
      "steps": [
        20,
        30,
        50,
        100
      ],
      "chars": [
        "グリモルディ",
        "あるるかん",
        "オリンピア",
        "ジャックオーランターン",
        "鳴海"
      ]
    },
    "zenchou": {
      "stages": [
        "前兆煽り",
        "前兆",
        "前兆ステージ",
        "訪れし者"
      ],
      "stageIndex": [
        2,
        3
      ],
      "cutStages": [
        0
      ],
      "outGroups": [
        {
          "key": "x",
          "label": "最終幕（任意）",
          "options": [
            "白",
            "青",
            "緑",
            "赤",
            "最終幕"
          ]
        },
        {
          "key": "wipe",
          "hintTag": "設定示唆",
          "label": "ワイプ演出（任意）",
          "options": [
            "なし",
            "スポットライトのみ",
            "＋あるるかんシルエット",
            "＋あるるかんアップ"
          ]
        },
        {
          "key": "stage",
          "label": "戻ったステージ（任意）",
          "options": [
            "フウ屋敷",
            "仲町サーカス",
            "才賀善治屋敷 夕方"
          ]
        }
      ]
    },
    "czEndStd": {
      "groups": [
        {
          "key": "screen",
          "label": "CZ終了画面（要PUSH）",
          "hintTag": "モード示唆",
          "options": [
            {
              "l": "鳴海"
            },
            {
              "l": "勝",
              "set": {
                "mode": "通常B期待度UP",
                "span": 1
              }
            },
            {
              "l": "しろがね",
              "set": {
                "mode": "通常C期待度UP",
                "span": 1
              }
            },
            {
              "l": "祈るフランシーヌ",
              "set": {
                "mode": "通常D期待度UP",
                "span": 1
              }
            },
            {
              "l": "フランシーヌ人形",
              "set": {
                "mode": "通常D濃厚",
                "span": 1
              }
            },
            {
              "l": "笑顔のフランシーヌ",
              "set": {
                "mode": "3回以内に通常D有り",
                "span": 3
              }
            },
            {
              "l": "アンジェリーナ",
              "set": {
                "mode": "5回以内に通常D有り",
                "span": 5
              }
            },
            {
              "l": "リーゼ",
              "set": {
                "mode": "3回以内全て通常B以上",
                "span": 3
              }
            },
            {
              "l": "敵4人",
              "set": {
                "mode": "5回中2回以上 天国濃厚",
                "span": 5
              }
            },
            {
              "l": "手",
              "set": {
                "mode": "3回以内に天国有り濃厚",
                "span": 3
              }
            },
            {
              "l": "ギイ＆オリンピア",
              "set": {
                "mode": "天国濃厚",
                "span": 1
              }
            },
            {
              "l": "ピエロ",
              "set": {
                "mode": "通常C or 天国濃厚",
                "span": 1
              }
            },
            {
              "l": "真夜中のサーカス",
              "set": {
                "mode": "2回以内に天国有り濃厚",
                "span": 2
              }
            },
            {
              "l": "フェイスレス",
              "set": {
                "mode": "5回中3回以上 天国濃厚",
                "span": 5
              }
            }
          ]
        },
        {
          "key": "wipe",
          "hintTag": "設定示唆",
          "label": "ワイプ演出",
          "options": [
            "なし",
            "スポットライトのみ",
            "＋あるるかんシルエット",
            "＋あるるかんアップ"
          ]
        },
        {
          "key": "stage",
          "label": "開始ステージ",
          "options": [
            "フウ屋敷",
            "仲町サーカス"
          ]
        }
      ],
      "successToAt": "AT"
    }
  },
  "hibireturn": {
    "setup": [
      {
        "key": "c3",
        "label": "天国スルー回数",
        "type": "num"
      },
      {
        "key": "stage0",
        "label": "状態",
        "type": "select",
        "options": [
          "不明",
          "リセット後"
        ]
      },
      {
        "key": "lastBonus",
        "label": "前回のボーナス",
        "type": "select",
        "options": [
          "不明",
          "BIG",
          "REG"
        ]
      }
    ],
    "hits": [
      {
        "label": "BIG",
        "kind": "at",
        "atStart": null,
        "atEnd": {
          "groups": [
            {
              "key": "feather",
              "label": "フェザーランプ（終了時）",
              "hintTag": "設定示唆",
              "options": [
                [
                  "白",
                  "デフォルト"
                ],
                [
                  "青",
                  "奇数UP"
                ],
                [
                  "黄",
                  "偶数UP"
                ],
                [
                  "緑",
                  "奇数＋高設定UP"
                ],
                [
                  "赤",
                  "偶数＋高設定UP"
                ],
                [
                  "紫",
                  "設定4以上"
                ],
                [
                  "虹",
                  "設定6"
                ]
              ]
            }
          ]
        },
        "afterAtWithTag": {
          "tag": "1G連",
          "hit": "BIG",
          "trig": "1G連",
          "viaNormal": true,
          "realG": 1
        },
        "askGOnEnd": false,
        "revive": null
      },
      {
        "label": "REG",
        "kind": "at",
        "atStart": null,
        "atEnd": {
          "groups": [
            {
              "key": "feather",
              "label": "フェザーランプ（終了時）",
              "hintTag": "設定示唆",
              "options": [
                [
                  "白",
                  "デフォルト"
                ],
                [
                  "青",
                  "奇数UP"
                ],
                [
                  "黄",
                  "偶数UP"
                ],
                [
                  "緑",
                  "奇数＋高設定UP"
                ],
                [
                  "赤",
                  "偶数＋高設定UP"
                ],
                [
                  "紫",
                  "設定4以上"
                ],
                [
                  "虹",
                  "設定6"
                ]
              ]
            }
          ]
        },
        "afterAtWithTag": {
          "tag": "1G連",
          "hit": "BIG",
          "trig": "1G連",
          "viaNormal": true,
          "realG": 1
        },
        "askGOnEnd": false,
        "revive": null
      }
    ],
    "hitTriggers": [
      "リプレイ2連",
      "レア役",
      "32G目の小役",
      "天井",
      "フリーズ"
    ],
    "hitExtraGroups": [
      {
        "key": "notice",
        "label": "告知",
        "options": [
          {
            "l": "通常点灯"
          },
          {
            "l": "その他のプレミアム点滅",
            "set": {
              "tag": "次回天国濃厚",
              "until": "nextHit"
            }
          },
          {
            "l": "無音",
            "set": {
              "tag": "次回天国濃厚",
              "until": "nextHit"
            }
          },
          {
            "l": "SPテンパイ音＋BIG",
            "set": {
              "tag": "次回天国濃厚",
              "until": "nextHit"
            },
            "showWhen": {
              "key": "type",
              "in": [
                "BIG"
              ]
            }
          },
          {
            "l": "片側だけ高速点滅",
            "set": {
              "tag": "超ハイビ",
              "until": "stageEnd"
            }
          },
          {
            "l": "SPテンパイ音＋REG",
            "set": {
              "tag": "超ハイビ",
              "until": "stageEnd"
            },
            "showWhen": {
              "key": "type",
              "in": [
                "REG"
              ]
            }
          },
          {
            "l": "プレミアム点滅＋SPテンパイ音"
          }
        ]
      },
      {
        "key": "reel",
        "label": "ボーナス揃い",
        "showWhen": {
          "key": "type",
          "in": [
            "BIG"
          ]
        },
        "options": [
          {
            "l": "7揃い"
          },
          {
            "l": "ハイビスカス揃い"
          },
          {
            "l": "BAR揃い",
            "set": {
              "tag": "超ハイビ",
              "until": "stageEnd"
            }
          }
        ]
      }
    ],
    "extras": [
      {
        "type": "select",
        "label": "トップランプ",
        "groups": [
          {
            "key": "flash",
            "label": "フラッシュ",
            "required": true,
            "options": [
              [
                "1回",
                "高確A"
              ],
              [
                "3回",
                "高確B以上"
              ]
            ]
          }
        ]
      }
    ],
    "atExtras": [
      {
        "label": "フェザーランプ",
        "short": "フェザー",
        "once": true,
        "groups": [
          {
            "key": "color",
            "label": "色",
            "hintTag": "モード示唆",
            "required": true,
            "options": [
              {
                "l": "白"
              },
              {
                "l": "青"
              },
              {
                "l": "黄"
              },
              {
                "l": "緑"
              },
              {
                "l": "赤"
              },
              {
                "l": "紫"
              },
              {
                "l": "虹",
                "set": {
                  "tag": "次回天国濃厚",
                  "until": "nextHit",
                  "ifTag": "天国"
                }
              }
            ]
          }
        ]
      },
      {
        "label": "1G連告知",
        "groups": [
          {
            "key": "by",
            "label": "契機",
            "required": true,
            "options": [
              {
                "l": "🍒チェリー",
                "set": {
                  "tag": "1G連",
                  "until": "hitEnd"
                }
              },
              {
                "l": "🍉スイカ",
                "set": {
                  "tag": "1G連",
                  "until": "hitEnd"
                }
              },
              {
                "l": "🔁リプ2連",
                "set": {
                  "tag": "1G連",
                  "until": "hitEnd"
                }
              },
              {
                "l": "不明",
                "set": {
                  "tag": "1G連",
                  "until": "hitEnd"
                }
              }
            ]
          }
        ]
      }
    ],
    "parallel": [],
    "stages": null,
    "rares": [
      {
        "key": "cherry",
        "label": "🍒チェリー"
      },
      {
        "key": "melon",
        "label": "🍉スイカ"
      },
      {
        "key": "bell",
        "label": "🔔共通ベル"
      },
      {
        "key": "rep2",
        "label": "🔁リプ2連"
      },
      {
        "key": "rep3",
        "label": "🔁リプ継続"
      }
    ],
    "lcdAdd": null,
    "zenchou": {
      "stages": [
        "32G中"
      ],
      "stageIndex": 0,
      "outGroups": [],
      "endLabel": "32G抜け",
      "enterOnHitEnd": true,
      "autoEnterIfG": 32,
      "autoEndAtG": 32,
      "onEnd": {
        "c3": "+1",
        "clearTags": [
          "天国",
          "超ハイビ"
        ]
      }
    },
    "czEndStd": {
      "groups": []
    }
  },
  "tokyoghoul": {
    "setup": [
      {
        "key": "c3",
        "label": "CZスルー回数",
        "type": "num"
      },
      {
        "key": "seatState",
        "label": "着席時の状況",
        "type": "select",
        "options": [
          "resetConfirmed",
          "resetGuess",
          "resetNoAt",
          "keepConfirmed",
          "unknown"
        ]
      },
      {
        "key": "lastHit",
        "label": "前回の当選",
        "type": "select",
        "options": [
          "czFail",
          "atEnd",
          "judgeFail",
          "unknown"
        ]
      },
      {
        "key": "prevCzTrig",
        "label": "前回CZの当選契機",
        "type": "select",
        "optional": true,
        "options": "hitTriggers",
        "showWhen": {
          "key": "lastHit",
          "in": [
            "czFail"
          ]
        }
      },
      {
        "key": "prevCzRealG",
        "label": "前回CZ当選時 データカウンタ",
        "type": "num",
        "optional": true,
        "showWhen": {
          "key": "lastHit",
          "in": [
            "czFail"
          ]
        }
      },
      {
        "key": "prevCzLcdG",
        "label": "前回CZ当選時 液晶G",
        "type": "num",
        "optional": true,
        "showWhen": {
          "key": "lastHit",
          "in": [
            "czFail"
          ]
        }
      },
      {
        "key": "prevCzKiteiG",
        "label": "前回CZの規定G数",
        "type": "num",
        "candsKey": "prevCzKiteiCands",
        "optional": true,
        "showWhen": {
          "key": "prevCzTrig",
          "in": [
            "規定G数"
          ]
        }
      },
      {
        "key": "prevAtResult",
        "label": "前回ATの結果",
        "type": "select",
        "optional": true,
        "options": [
          "kakenuke",
          "other"
        ],
        "showWhen": {
          "key": "lastHit",
          "in": [
            "atEnd"
          ]
        }
      }
    ],
    "hits": [
      {
        "label": "レミニセンス",
        "kind": "cz",
        "czEnd": {
          "groups": [
            {
              "key": "czCard",
              "label": "CZ終了画面（1枚絵）",
              "options": [
                {
                  "k": "kaneki",
                  "l": "金木研"
                },
                {
                  "k": "touka",
                  "l": "霧嶋董香"
                },
                {
                  "k": "hinami",
                  "l": "笛口雛実"
                },
                {
                  "k": "amon",
                  "l": "亜門鋼太朗"
                },
                {
                  "k": "mado",
                  "l": "真戸呉緒"
                },
                {
                  "k": "kanekiG",
                  "l": "金木研（喰種）"
                },
                {
                  "k": "toukaG",
                  "l": "霧嶋董香（喰種）"
                },
                {
                  "k": "tsukiyama",
                  "l": "月山習"
                },
                {
                  "k": "rize",
                  "l": "神代利世"
                },
                {
                  "k": "suzuya",
                  "l": "鈴屋什造"
                },
                {
                  "k": "owl",
                  "l": "梟"
                },
                {
                  "k": "arima",
                  "l": "有馬貴将"
                }
              ]
            }
          ],
          "successToAt": "AT",
          "successSheet": true,
          "successOneOp": true,
          "credit": true
        }
      },
      {
        "label": "大喰いの利世",
        "kind": "cz",
        "czEnd": {
          "groups": [
            {
              "key": "czCard",
              "label": "CZ終了画面（1枚絵）",
              "options": [
                {
                  "k": "kaneki",
                  "l": "金木研"
                },
                {
                  "k": "touka",
                  "l": "霧嶋董香"
                },
                {
                  "k": "hinami",
                  "l": "笛口雛実"
                },
                {
                  "k": "amon",
                  "l": "亜門鋼太朗"
                },
                {
                  "k": "mado",
                  "l": "真戸呉緒"
                },
                {
                  "k": "kanekiG",
                  "l": "金木研（喰種）"
                },
                {
                  "k": "toukaG",
                  "l": "霧嶋董香（喰種）"
                },
                {
                  "k": "tsukiyama",
                  "l": "月山習"
                },
                {
                  "k": "rize",
                  "l": "神代利世"
                },
                {
                  "k": "suzuya",
                  "l": "鈴屋什造"
                },
                {
                  "k": "owl",
                  "l": "梟"
                },
                {
                  "k": "arima",
                  "l": "有馬貴将"
                }
              ]
            }
          ],
          "successToAt": "AT",
          "successSheet": true,
          "successOneOp": true,
          "credit": true
        }
      },
      {
        "label": "エピソードボーナス",
        "kind": "at",
        "atStart": null,
        "askGOnEnd": false,
        "revive": null,
        "atEnd": {
          "groups": [],
          "credit": true
        },
        "afterAt": {
          "hit": "AT",
          "trig": "EP後"
        }
      },
      {
        "label": "AT直撃",
        "kind": "at",
        "enter": "AT"
      },
      {
        "label": "AT",
        "kind": "at",
        "hidden": true,
        "atStart": null,
        "revive": null,
        "atEnd": {
          "numsBefore": [
            {
              "key": "shownGain",
              "label": "画面の獲得枚数"
            }
          ],
          "groups": [
            {
              "key": "screen",
              "label": "AT終了画面",
              "options": [
                {
                  "k": "kaneki",
                  "l": "金木研"
                },
                {
                  "k": "amonMado",
                  "l": "亜門＆真戸"
                },
                {
                  "k": "suzuyaShinohara",
                  "l": "鈴屋＆篠原"
                },
                {
                  "k": "rize",
                  "l": "神代利世"
                },
                {
                  "k": "fueguchi",
                  "l": "笛口親子"
                },
                {
                  "k": "yomoItoriUta",
                  "l": "四方＆イトリ＆ウタ"
                },
                {
                  "k": "kanekiKirishima",
                  "l": "金木＆霧嶋"
                },
                {
                  "k": "anteiku",
                  "l": "あんていく全員集合"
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
                  "l": "銅"
                },
                {
                  "k": "silver",
                  "l": "銀"
                },
                {
                  "k": "gold",
                  "l": "金"
                },
                {
                  "k": "ghoul",
                  "l": "喰柄"
                },
                {
                  "k": "rainbow",
                  "l": "虹"
                },
                {
                  "k": "black",
                  "l": "黒"
                }
              ]
            }
          ],
          "credit": true,
          "numsAfter": [
            {
              "key": "totalG",
              "label": "総回転数",
              "kind": "totalG"
            }
          ]
        },
        "ticket": {
          "label": "有馬権利",
          "autoBy": {
            "extra": "喰種対決",
            "result": "勝利",
            "match": {
              "opp": "有馬貴将"
            },
            "count": 1
          }
        },
        "afterAtWithTicket": {
          "hit": "有馬ジャッジメント",
          "trig": "有馬勝利"
        },
        "phases": {
          "ed": {
            "label": "エンディング",
            "cards": true,
            "noRevive": true,
            "afterAt": {
              "hit": "有馬ジャッジメント",
              "trig": "エンディング後"
            }
          }
        },
        "overPick": {
          "label": "獲得枚数示唆",
          "extra": "獲得枚数示唆",
          "options": [
            {
              "k": "o456",
              "l": "456 OVER"
            },
            {
              "k": "o666",
              "l": "666 OVER"
            },
            {
              "k": "o1000m7",
              "l": "1000-7 OVER"
            }
          ]
        }
      },
      {
        "label": "有馬ジャッジメント",
        "kind": "cz",
        "hidden": true,
        "fixedEndG": [
          {
            "real": 6,
            "lcd": 0
          }
        ],
        "fixedEndGHint": "ジャッジメント後は実6／液晶0が基本です。ずれていれば直してください。",
        "czEnd": {
          "groups": [],
          "successToAt": "CCGの死神",
          "successSheet": true,
          "successOneOp": true,
          "credit": true,
          "failMark": "有馬失敗後"
        }
      },
      {
        "label": "CCGの死神",
        "kind": "at",
        "hidden": true,
        "atStart": null,
        "askGOnEnd": false,
        "revive": null,
        "atEnd": {
          "groups": []
        },
        "afterAt": {
          "hit": "AT",
          "trig": "死神後"
        }
      }
    ],
    "hitTriggers": [
      "規定G数",
      "レア役",
      "精神世界中の弱🍒",
      "天井",
      "不明"
    ],
    "hitTriggersBy": {
      "AT直撃": [
        "リプレイ",
        "レア役",
        "引き戻し",
        "天井",
        "不明"
      ]
    },
    "extras": [
      {
        "type": "menu",
        "label": "示唆",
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
                    "l": "金木研"
                  },
                  {
                    "k": "ec_touka",
                    "l": "霧嶋董香"
                  },
                  {
                    "k": "ec_hinami",
                    "l": "笛口雛実"
                  },
                  {
                    "k": "ec_tsukiyama",
                    "l": "月山習"
                  },
                  {
                    "k": "ec_rize",
                    "l": "神代利世"
                  },
                  {
                    "k": "ec_kaneki_g",
                    "l": "金木研（喰種化）"
                  },
                  {
                    "k": "ec_touka_g",
                    "l": "霧嶋董香（喰種化）"
                  },
                  {
                    "k": "ec_hinami_g",
                    "l": "笛口雛実（喰種化）"
                  },
                  {
                    "k": "ec_tsukiyama_g",
                    "l": "月山習（喰種化）"
                  },
                  {
                    "k": "ec_rize_g",
                    "l": "神代利世（喰種化）"
                  }
                ]
              }
            ]
          },
          {
            "kind": "inviteG",
            "label": "招待状（規定G数示唆）",
            "disp": "招待状",
            "dispSub": "規定G数示唆",
            "groups": [
              {
                "key": "v",
                "label": "招待状（規定G数示唆）",
                "required": true,
                "options": [
                  {
                    "k": "ivg_dinner",
                    "l": "今夜のディナーを楽しもう"
                  },
                  {
                    "k": "ivg_party",
                    "l": "パーティーの時間は未定だ"
                  },
                  {
                    "k": "ivg_no600",
                    "hl": [
                      [
                        "最悪の事態にはならないだろう",
                        "#8BBAF3"
                      ]
                    ],
                    "l": "最悪の事態にはならないだろう"
                  },
                  {
                    "k": "ivg_eat",
                    "hl": [
                      [
                        "喰うか喰われるかは君次第だ",
                        "#8BBAF3"
                      ]
                    ],
                    "l": "喰うか喰われるかは君次第だ"
                  },
                  {
                    "k": "ivg_135",
                    "hl": [
                      [
                        "1時35分",
                        "#8BBAF3"
                      ]
                    ],
                    "l": "1時35分に…"
                  },
                  {
                    "k": "ivg_246",
                    "hl": [
                      [
                        "2時46分",
                        "#8BBAF3"
                      ]
                    ],
                    "l": "2時46分に…"
                  },
                  {
                    "k": "ivg_3ji",
                    "hl": [
                      [
                        "3時まで",
                        "var(--ok)"
                      ]
                    ],
                    "l": "3時までに…"
                  },
                  {
                    "k": "ivg_2ji",
                    "hl": [
                      [
                        "2時まで",
                        "#F08E8E"
                      ]
                    ],
                    "l": "2時までに…"
                  },
                  {
                    "k": "ivg_now",
                    "hl": [
                      [
                        "今すぐ",
                        "#C5A2EA"
                      ]
                    ],
                    "l": "今すぐ…"
                  }
                ]
              }
            ]
          },
          {
            "kind": "inviteSet",
            "label": "招待状（設定示唆）",
            "disp": "招待状",
            "dispSub": "設定示唆",
            "groups": [
              {
                "key": "v",
                "label": "招待状（設定示唆）",
                "required": true,
                "options": [
                  {
                    "k": "evenDinner",
                    "l": "偶にはディナーでもどうだい"
                  },
                  {
                    "k": "strangeScent",
                    "l": "不思議な香りだ"
                  },
                  {
                    "k": "bookworm",
                    "l": "君はなかなかの活字中毒らしいね"
                  },
                  {
                    "k": "booksGood",
                    "l": "本は良いよね…"
                  },
                  {
                    "k": "sorry",
                    "l": "僕としたことがすまない"
                  },
                  {
                    "k": "enjoy",
                    "l": "存分に楽しもうじゃないか"
                  },
                  {
                    "k": "specialNight",
                    "l": "特別な夜を楽しもうじゃないか"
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
                    "l": "50G 前兆→東京上空"
                  },
                  {
                    "k": "zg50_noUp",
                    "l": "50G 前兆・移行なし"
                  },
                  {
                    "k": "zg100_noUp",
                    "l": "100G 前兆・移行なし"
                  },
                  {
                    "k": "zg150_up",
                    "l": "150G 前兆→東京上空"
                  },
                  {
                    "k": "zg150_noUp",
                    "l": "150G 前兆・移行なし"
                  },
                  {
                    "k": "zg200_none",
                    "l": "200G 前兆なし"
                  },
                  {
                    "k": "zg200_noUp",
                    "l": "200G 前兆・移行なし"
                  },
                  {
                    "k": "zg250_up",
                    "l": "250G 前兆→東京上空"
                  },
                  {
                    "k": "zg250_noUp",
                    "l": "250G 前兆・移行なし"
                  },
                  {
                    "k": "zg300_noUp",
                    "l": "300G 前兆・移行なし"
                  },
                  {
                    "k": "zg400_none",
                    "l": "400G 前兆なし"
                  },
                  {
                    "k": "zg500_noUp",
                    "l": "500G 前兆・移行なし"
                  },
                  {
                    "k": "zg600_up",
                    "l": "600G 前兆→東京上空"
                  },
                  {
                    "k": "zg600_noUp",
                    "l": "600G 前兆・移行なし"
                  }
                ]
              }
            ]
          }
        ]
      }
    ],
    "atExtras": [
      {
        "label": "喰種対決",
        "groups": [
          {
            "key": "opp",
            "label": "相手",
            "required": true,
            "options": [
              {
                "k": "shachi",
                "l": "鯱"
              },
              {
                "k": "ayato",
                "l": "霧嶋絢都"
              },
              {
                "k": "yamori",
                "l": "ヤモリ"
              },
              {
                "k": "tokuto",
                "l": "特等ら"
              },
              {
                "k": "amon",
                "l": "亜門"
              },
              {
                "k": "arima",
                "l": "有馬貴将"
              },
              {
                "k": "unknown",
                "l": "不明"
              }
            ]
          },
          {
            "key": "result",
            "label": "勝敗",
            "required": true,
            "options": [
              {
                "k": "win",
                "l": "勝利"
              },
              {
                "k": "lose",
                "l": "敗北"
              }
            ]
          }
        ],
        "rewardSelect": {
          "key": "bites",
          "tableKey": "bitesTable",
          "stageKey": "bitesStage",
          "label": "BITES",
          "stageLabel": "取れた報酬",
          "missing": "取れた報酬を選んでください",
          "amountButtons": true,
          "endingKey": "bitesEnding",
          "endOn": {
            "key": "result",
            "value": "敗北"
          },
          "showWhen": {
            "key": "result",
            "in": [
              "勝利"
            ]
          },
          "options": [
            {
              "k": "A",
              "l": "50〜500",
              "log": "BITES 50〜500",
              "values": [
                50,
                100,
                200,
                300,
                500
              ]
            },
            {
              "k": "B",
              "l": "50〜1000",
              "log": "BITES 50〜1000",
              "values": [
                50,
                50,
                500,
                500,
                1000
              ]
            },
            {
              "k": "C",
              "l": "100〜1000",
              "log": "BITES 100〜1000",
              "values": [
                100,
                200,
                300,
                500,
                1000
              ]
            },
            {
              "k": "D",
              "l": "100〜2000",
              "log": "BITES 100〜2000",
              "values": [
                100,
                100,
                500,
                1000,
                2000
              ]
            },
            {
              "k": "E",
              "l": "200〜2000",
              "log": "BITES 200〜2000",
              "values": [
                200,
                300,
                500,
                1000,
                2000
              ]
            },
            {
              "k": "超",
              "l": "超BITES",
              "log": "超BITES",
              "values": [
                300,
                500,
                1000,
                2000,
                3000
              ]
            },
            {
              "k": "極",
              "l": "極BITES",
              "log": "極BITES",
              "values": [
                2000
              ]
            },
            {
              "k": "百足覚醒",
              "l": "百足覚醒（隻眼の梟）",
              "log": "百足覚醒（隻眼の梟）"
            }
          ]
        },
        "nums": [
          {
            "key": "bites",
            "label": "獲得枚数"
          }
        ],
        "memo": true
      }
    ],
    "parallel": [],
    "stages": null,
    "rares": [
      {
        "key": "cherryW",
        "label": "弱🍒"
      },
      {
        "key": "cherryS",
        "label": "強🍒"
      },
      {
        "key": "melon",
        "label": "🍉"
      },
      {
        "key": "chance",
        "label": "チャンス目"
      },
      {
        "key": "kakugan",
        "label": "赫眼リプ"
      },
      {
        "key": "cherryK",
        "label": "確定🍒"
      }
    ],
    "rareSection": {
      "label": "精神世界",
      "extra": "精神世界",
      "buttons": [
        {
          "kind": "spirit",
          "key": "g13",
          "label": "残り10G"
        },
        {
          "kind": "spirit",
          "key": "g23",
          "label": "残り20G"
        },
        {
          "kind": "spirit",
          "key": "g33",
          "label": "残り30G"
        },
        {
          "kind": "weakCherryMiss",
          "key": "miss",
          "label": "精神世界中の弱🍒ハズレ",
          "wide": true
        }
      ]
    },
    "lcdAdd": {
      "label": "🍉加算",
      "steps": [
        10,
        100,
        600
      ],
      "stepSubs": {
        "600": "MAX"
      },
      "chars": null
    },
    "zenchou": {
      "stages": [
        "前兆",
        "前兆ステージ"
      ],
      "stageIndex": 1,
      "outGroups": [],
      "buttonLabels": {
        "idle": "前兆",
        "active": [
          "前兆中",
          "前兆ステージ"
        ]
      },
      "cutLabel": "前兆ステージいかず",
      "stageOneTapEnd": true
    },
    "czEndStd": {
      "groups": []
    },
    "kiteiChoices": [
      50,
      100,
      150,
      200,
      250,
      300,
      400,
      500,
      600
    ]
  },
  "banchobd": {
    "setup": [
      {
        "key": "c3",
        "label": "CZスルー回数",
        "type": "num",
        "optional": true
      },
      {
        "key": "pt",
        "label": "現在ポイント",
        "type": "num",
        "optional": true
      },
      {
        "key": "seatState",
        "label": "着席時の状況",
        "type": "select",
        "optional": true,
        "options": [
          "reset",
          "afterAt",
          "other"
        ]
      },
      {
        "key": "stage",
        "label": "ステージ",
        "type": "select",
        "optional": true,
        "options": [
          "park",
          "dagashi",
          "other"
        ]
      }
    ],
    "hits": [
      {
        "label": "漢磨きチャレンジ",
        "kind": "cz",
        "czEnd": {
          "groups": [
            {
              "key": "lamp",
              "label": "聖火ランプ",
              "options": [
                "青",
                "黄",
                "緑",
                "赤",
                "未確認"
              ],
              "required": false
            },
            {
              "key": "stage",
              "label": "開始ステージ",
              "options": [
                {
                  "k": "park",
                  "l": "公園"
                },
                {
                  "k": "dagashi",
                  "l": "駄菓子屋"
                },
                {
                  "k": "other",
                  "l": "その他"
                }
              ],
              "required": false
            }
          ],
          "successToAt": "AT",
          "successOneOp": true
        }
      },
      {
        "label": "漢磨きバトル",
        "kind": "cz",
        "czEnd": {
          "groups": [
            {
              "key": "lamp",
              "label": "聖火ランプ",
              "options": [
                "青",
                "黄",
                "緑",
                "赤",
                "未確認"
              ],
              "required": false
            },
            {
              "key": "stage",
              "label": "開始ステージ",
              "options": [
                {
                  "k": "park",
                  "l": "公園"
                },
                {
                  "k": "dagashi",
                  "l": "駄菓子屋"
                },
                {
                  "k": "other",
                  "l": "その他"
                }
              ],
              "required": false
            }
          ],
          "successToAt": "AT",
          "successOneOp": true
        }
      },
      {
        "label": "AT",
        "kind": "at",
        "atEnd": {
          "numsBefore": [
            {
              "key": "shownGain",
              "label": "最終獲得枚数"
            }
          ],
          "groups": [
            {
              "key": "screen",
              "label": "AT終了画面",
              "options": [
                {
                  "k": "day",
                  "l": "昼"
                },
                {
                  "k": "evening",
                  "l": "夕方"
                },
                {
                  "k": "cheer",
                  "l": "応援団"
                },
                {
                  "k": "botan",
                  "l": "牡丹とサキの舎弟"
                },
                {
                  "k": "maiBotan",
                  "l": "舞衣と牡丹"
                },
                {
                  "k": "misaoShizuku",
                  "l": "操と雫"
                },
                {
                  "k": "lightning",
                  "l": "稲妻"
                },
                {
                  "k": "stars",
                  "l": "星空"
                },
                {
                  "k": "fireworks",
                  "l": "花火"
                },
                {
                  "k": "unknown",
                  "l": "未確認"
                }
              ],
              "required": false
            },
            {
              "key": "stage",
              "label": "AT終了後の開始ステージ",
              "options": [
                {
                  "k": "park",
                  "l": "公園"
                },
                {
                  "k": "dagashi",
                  "l": "駄菓子屋"
                },
                {
                  "k": "other",
                  "l": "その他"
                }
              ],
              "required": false
            }
          ]
        }
      },
      {
        "label": "上位AT",
        "kind": "at",
        "atEnd": {
          "numsBefore": [
            {
              "key": "shownGain",
              "label": "最終獲得枚数"
            }
          ],
          "groups": [
            {
              "key": "screen",
              "label": "AT終了画面",
              "options": [
                {
                  "k": "day",
                  "l": "昼"
                },
                {
                  "k": "evening",
                  "l": "夕方"
                },
                {
                  "k": "cheer",
                  "l": "応援団"
                },
                {
                  "k": "botan",
                  "l": "牡丹とサキの舎弟"
                },
                {
                  "k": "maiBotan",
                  "l": "舞衣と牡丹"
                },
                {
                  "k": "misaoShizuku",
                  "l": "操と雫"
                },
                {
                  "k": "lightning",
                  "l": "稲妻"
                },
                {
                  "k": "stars",
                  "l": "星空"
                },
                {
                  "k": "fireworks",
                  "l": "花火"
                },
                {
                  "k": "unknown",
                  "l": "未確認"
                }
              ],
              "required": false
            },
            {
              "key": "stage",
              "label": "AT終了後の開始ステージ",
              "options": [
                {
                  "k": "park",
                  "l": "公園"
                },
                {
                  "k": "dagashi",
                  "l": "駄菓子屋"
                },
                {
                  "k": "other",
                  "l": "その他"
                }
              ],
              "required": false
            }
          ]
        }
      }
    ],
    "hitTriggers": [
      "規定pt",
      "レア役",
      "番番ゾーン",
      "引き戻し",
      "不明"
    ],
    "extras": [],
    "atExtras": [
      {
        "label": "後半の色",
        "once": true,
        "groups": [
          {
            "key": "color",
            "label": "後半の色",
            "options": [
              "白",
              "青",
              "黄",
              "緑",
              "赤",
              "虹",
              "未確認"
            ],
            "required": true
          }
        ]
      }
    ],
    "parallel": [],
    "rares": [
      {
        "key": "cherryW",
        "label": "弱🍒"
      },
      {
        "key": "bento",
        "label": "弁当"
      },
      {
        "key": "cherryS",
        "label": "強🍒"
      },
      {
        "key": "chance",
        "label": "チャンス目"
      },
      {
        "key": "kakutei",
        "label": "確定役"
      }
    ]
  },
  "zegapain": {
    "setup": [
      {
        "key": "c3",
        "label": "CZスルー回数",
        "type": "num",
        "optional": true
      }
    ],
    "hits": [
      {
        "label": "シズノ覚醒ゾーン",
        "kind": "cz",
        "czEnd": {
          "groups": []
        }
      },
      {
        "label": "シズノ覚醒ゾーンEX",
        "kind": "cz",
        "czEnd": {
          "groups": []
        }
      },
      {
        "label": "シズノ覚醒ゾーン輪廻の絆",
        "kind": "cz",
        "czEnd": {
          "groups": []
        }
      },
      {
        "label": "リザレクションボーナス",
        "kind": "at",
        "atEnd": {
          "groups": [
            {
              "key": "endScreen",
              "label": "終了画面（10種）",
              "options": [
                "キョウ",
                "シズノ①",
                "シン＆アビス",
                "カミナギ",
                "シズノ②",
                "キョウ＆カミナギ＆シズノ",
                "全員集合",
                "敵キャラ",
                "ヒロイン",
                "キョウ＆ハル＆シズノ",
                "未確認"
              ]
            },
            {
              "key": "medal",
              "label": "メダル表示色",
              "options": [
                "青",
                "黄色",
                "黒",
                "なし"
              ]
            },
            {
              "key": "trophy",
              "label": "ケロットトロフィー",
              "options": [
                "なし",
                "銅",
                "銀",
                "金",
                "ケロット柄",
                "レインボー",
                "未確認"
              ]
            }
          ]
        }
      },
      {
        "label": "カミナギボーナス",
        "kind": "at",
        "atEnd": {
          "groups": [
            {
              "key": "endScreen",
              "label": "終了画面（10種）",
              "options": [
                "キョウ",
                "シズノ①",
                "シン＆アビス",
                "カミナギ",
                "シズノ②",
                "キョウ＆カミナギ＆シズノ",
                "全員集合",
                "敵キャラ",
                "ヒロイン",
                "キョウ＆ハル＆シズノ",
                "未確認"
              ]
            },
            {
              "key": "medal",
              "label": "メダル表示色",
              "options": [
                "青",
                "黄色",
                "黒",
                "なし"
              ]
            },
            {
              "key": "trophy",
              "label": "ケロットトロフィー",
              "options": [
                "なし",
                "銅",
                "銀",
                "金",
                "ケロット柄",
                "レインボー",
                "未確認"
              ]
            }
          ]
        }
      },
      {
        "label": "シズノボーナス",
        "kind": "at",
        "atEnd": {
          "groups": [
            {
              "key": "endScreen",
              "label": "終了画面（10種）",
              "options": [
                "キョウ",
                "シズノ①",
                "シン＆アビス",
                "カミナギ",
                "シズノ②",
                "キョウ＆カミナギ＆シズノ",
                "全員集合",
                "敵キャラ",
                "ヒロイン",
                "キョウ＆ハル＆シズノ",
                "未確認"
              ]
            },
            {
              "key": "medal",
              "label": "メダル表示色",
              "options": [
                "青",
                "黄色",
                "黒",
                "なし"
              ]
            },
            {
              "key": "trophy",
              "label": "ケロットトロフィー",
              "options": [
                "なし",
                "銅",
                "銀",
                "金",
                "ケロット柄",
                "レインボー",
                "未確認"
              ]
            }
          ]
        }
      },
      {
        "label": "エピソードボーナス",
        "kind": "at",
        "atEnd": {
          "groups": [
            {
              "key": "endScreen",
              "label": "終了画面（10種）",
              "options": [
                "キョウ",
                "シズノ①",
                "シン＆アビス",
                "カミナギ",
                "シズノ②",
                "キョウ＆カミナギ＆シズノ",
                "全員集合",
                "敵キャラ",
                "ヒロイン",
                "キョウ＆ハル＆シズノ",
                "未確認"
              ]
            },
            {
              "key": "medal",
              "label": "メダル表示色",
              "options": [
                "青",
                "黄色",
                "黒",
                "なし"
              ]
            },
            {
              "key": "trophy",
              "label": "ケロットトロフィー",
              "options": [
                "なし",
                "銅",
                "銀",
                "金",
                "ケロット柄",
                "レインボー",
                "未確認"
              ]
            }
          ]
        }
      },
      {
        "label": "ゼーガバースト",
        "kind": "at",
        "atEnd": {
          "groups": [
            {
              "key": "endScreen",
              "label": "終了画面（10種）",
              "options": [
                "キョウ",
                "シズノ①",
                "シン＆アビス",
                "カミナギ",
                "シズノ②",
                "キョウ＆カミナギ＆シズノ",
                "全員集合",
                "敵キャラ",
                "ヒロイン",
                "キョウ＆ハル＆シズノ",
                "未確認"
              ]
            },
            {
              "key": "medal",
              "label": "メダル表示色",
              "options": [
                "青",
                "黄色",
                "黒",
                "なし"
              ]
            },
            {
              "key": "trophy",
              "label": "ケロットトロフィー",
              "options": [
                "なし",
                "銅",
                "銀",
                "金",
                "ケロット柄",
                "レインボー",
                "未確認"
              ]
            }
          ]
        }
      },
      {
        "label": "ゼーガバースト是我",
        "kind": "at",
        "atEnd": {
          "groups": [
            {
              "key": "endScreen",
              "label": "終了画面（10種）",
              "options": [
                "キョウ",
                "シズノ①",
                "シン＆アビス",
                "カミナギ",
                "シズノ②",
                "キョウ＆カミナギ＆シズノ",
                "全員集合",
                "敵キャラ",
                "ヒロイン",
                "キョウ＆ハル＆シズノ",
                "未確認"
              ]
            },
            {
              "key": "medal",
              "label": "メダル表示色",
              "options": [
                "青",
                "黄色",
                "黒",
                "なし"
              ]
            },
            {
              "key": "trophy",
              "label": "ケロットトロフィー",
              "options": [
                "なし",
                "銅",
                "銀",
                "金",
                "ケロット柄",
                "レインボー",
                "未確認"
              ]
            }
          ]
        }
      }
    ],
    "hitTriggers": [
      "ゼーガ目",
      "弱チェリー",
      "強チェリー",
      "スイカ",
      "チャンス目",
      "是我チェリー",
      "規定G・ゾーン",
      "CZスルー天井",
      "その他・不明"
    ],
    "extras": [],
    "parallel": [],
    "stages": {
      "options": [
        {
          "k": "school",
          "l": "学校"
        },
        {
          "k": "maihama",
          "l": "舞浜"
        },
        {
          "k": "satsuei",
          "l": "偵察"
        },
        {
          "k": "evening",
          "l": "夕方",
          "hl": [
            [
              "夕方",
              "#efad54"
            ]
          ]
        },
        {
          "k": "deftera",
          "l": "北極デフテラ"
        },
        {
          "k": "lastEntangle",
          "l": "ラストエンタングル"
        }
      ]
    },
    "rares": [
      {
        "key": "zegaRare0",
        "label": "弱🍒チェリー"
      },
      {
        "key": "zegaRare4",
        "label": "ゼーガ目"
      },
      {
        "key": "zegaRare1",
        "label": "強🍒チェリー"
      },
      {
        "key": "zegaRare2",
        "label": "🍉スイカ"
      },
      {
        "key": "zegaRare3",
        "label": "チャンス目"
      },
      {
        "key": "zegaRare6",
        "label": "リプレイ"
      },
      {
        "key": "zegaRare5",
        "label": "🍒是我チェリー"
      }
    ],
    "czEndStd": {
      "groups": []
    },
    "atStart": {
      "groups": []
    }
  },
  "vivy": {
    "setup": [
      {
        "key": "c3",
        "label": "周期",
        "type": "num"
      },
      {
        "key": "pt",
        "label": "現在pt",
        "type": "num",
        "optional": true
      },
      {
        "key": "seatState",
        "label": "前回の状況",
        "type": "select",
        "optional": true,
        "options": [
          "reset",
          "afterAt",
          "unknown"
        ]
      },
      {
        "key": "plate",
        "label": "プレート",
        "type": "select",
        "optional": true,
        "options": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          10,
          11,
          12,
          13,
          14,
          15,
          16,
          17,
          18
        ]
      },
      {
        "key": "stage",
        "label": "ステージ",
        "type": "select",
        "optional": true,
        "options": [
          "nier",
          "sunrise",
          "metal",
          "zodiac",
          "arayashiki"
        ]
      },
      {
        "key": "henkan",
        "label": "変換高確",
        "type": "select",
        "optional": true,
        "options": [
          "none",
          "lv1",
          "lv2",
          "lv3"
        ]
      }
    ],
    "hits": [
      {
        "label": "AT",
        "kind": "at",
        "phases": {
          "reboot": {
            "label": "リブート"
          }
        }
      }
    ],
    "parallel": [],
    "stages": {
      "options": [
        {
          "k": "nier",
          "l": "ニーアランド"
        },
        {
          "k": "sunrise",
          "l": "サンライズ"
        },
        {
          "k": "metal",
          "l": "メタルフロート"
        },
        {
          "k": "zodiac",
          "l": "ゾディアック・サインズ・フェス"
        },
        {
          "k": "arayashiki",
          "l": "アラヤシキ展望台"
        }
      ]
    },
    "rares": [
      {
        "key": "cherryW",
        "label": "弱🍒"
      },
      {
        "key": "cherryS",
        "label": "強🍒"
      },
      {
        "key": "melonW",
        "label": "弱🍉"
      },
      {
        "key": "melonS",
        "label": "強🍉"
      },
      {
        "key": "chance",
        "label": "チャンス目"
      },
      {
        "key": "bell",
        "label": "中段🔔"
      },
      {
        "key": "bellCommon",
        "label": "共通🔔"
      },
      {
        "key": "matsumoto",
        "label": "マツモト揃い"
      },
      {
        "key": "kakutei",
        "label": "確定役"
      }
    ],
    "zenchou": {
      "stages": [
        "前兆",
        "前兆ステージ"
      ],
      "stageIndex": 1,
      "preOneTapNext": true,
      "skipOnCut": true,
      "onEnd": {
        "c3": "+1"
      },
      "outGroups": [],
      "buttonLabels": {
        "idle": "前兆",
        "active": [
          "前兆ステージ（アーカイブ）",
          "前兆ステージ 失敗"
        ]
      }
    },
    "atEnd": {
      "numsBefore": [
        {
          "key": "gain",
          "label": "獲得枚数（リブートを挟んだ合計）"
        },
        {
          "key": "atG",
          "label": "AT消化G"
        },
        {
          "key": "totalG",
          "label": "総回転数",
          "kind": "totalG"
        }
      ],
      "groups": [
        {
          "key": "screen",
          "label": "AT終了画面",
          "options": [
            {
              "k": "estella",
              "l": "エステラ"
            },
            {
              "k": "beach",
              "l": "ビーチ"
            },
            {
              "k": "matsumoto",
              "l": "マツモト変形"
            },
            {
              "k": "hug",
              "l": "抱きしめる"
            },
            {
              "k": "gaze",
              "l": "見つめる"
            },
            {
              "k": "bear",
              "l": "クマ"
            },
            {
              "k": "reach",
              "l": "手を伸ばす"
            },
            {
              "k": "mini",
              "l": "ミニキャラ"
            },
            {
              "k": "all",
              "l": "全員集合"
            }
          ]
        },
        {
          "key": "trophy",
          "label": "コパンダトロフィー",
          "options": [
            {
              "k": "bronze",
              "l": "銅"
            },
            {
              "k": "silver",
              "l": "銀"
            },
            {
              "k": "gold",
              "l": "金"
            },
            {
              "k": "inazuma",
              "l": "イナズマ"
            },
            {
              "k": "rainbow",
              "l": "虹"
            }
          ]
        },
        {
          "key": "payout",
          "label": "獲得枚数表示",
          "options": [
            {
              "k": "p411",
              "l": "411"
            },
            {
              "k": "p619",
              "l": "619"
            },
            {
              "k": "p2161",
              "l": "2161"
            },
            {
              "k": "p2161x2",
              "l": "2161×2"
            },
            {
              "k": "p2161x3",
              "l": "2161×3"
            }
          ]
        }
      ]
    },
    "opponents": [
      {
        "k": "kakitani",
        "l": "垣谷"
      },
      {
        "k": "elizabeth",
        "l": "エリザベス"
      },
      {
        "k": "k5",
        "l": "K5"
      },
      {
        "k": "ophelia",
        "l": "オフィーリア"
      },
      {
        "k": "matsumoto",
        "l": "マツモト"
      },
      {
        "k": "unknown",
        "l": "不明"
      }
    ],
    "zones": [
      {
        "k": "odBlue",
        "l": "オーバードライブ（青）"
      },
      {
        "k": "odRed",
        "l": "オーバードライブ（赤）"
      },
      {
        "k": "odPremium",
        "l": "オーバードライブ（プレミアム）"
      },
      {
        "k": "matsumotoChance",
        "l": "マツモトチャンス"
      },
      {
        "k": "episode",
        "l": "エピソードボーナス"
      },
      {
        "k": "vivyBonus",
        "l": "ヴィヴィボーナス"
      },
      {
        "k": "fes",
        "l": "フローライトアイズストライク"
      },
      {
        "k": "other",
        "l": "その他"
      },
      {
        "k": "unknown",
        "l": "不明"
      }
    ],
    "lamps": [
      {
        "k": "white",
        "l": "白"
      },
      {
        "k": "blue",
        "l": "青"
      },
      {
        "k": "yellow",
        "l": "黄"
      },
      {
        "k": "green",
        "l": "緑"
      }
    ],
    "acCards": [
      {
        "k": "w1",
        "l": "白①"
      },
      {
        "k": "w2",
        "l": "白②"
      },
      {
        "k": "b1",
        "l": "青①"
      },
      {
        "k": "b2",
        "l": "青②"
      },
      {
        "k": "r1",
        "l": "赤①"
      },
      {
        "k": "r2",
        "l": "赤②"
      },
      {
        "k": "gold",
        "l": "金"
      }
    ]
  }
});
const MASTER = deepFreeze([{"mid":"s0001","recDef":"tokyoghoul","kind":"slot"},{"mid":"s0002","recDef":"hibireturn","kind":"slot"},{"mid":"s0003","kind":"slot"},{"mid":"s0004","recDef":"karakuri2","kind":"slot"},{"mid":"s0005","kind":"slot"},{"mid":"s0006","kind":"slot"},{"mid":"s0007","kind":"slot"},{"mid":"s0008","kind":"slot"},{"mid":"s0009","kind":"slot"},{"mid":"s0010","kind":"slot"},{"mid":"s0011","kind":"slot"},{"mid":"s0012","kind":"slot"},{"mid":"s0013","kind":"slot"},{"mid":"s0014","kind":"slot"},{"mid":"s0015","kind":"slot"},{"mid":"s0016","kind":"slot"},{"mid":"s0017","kind":"slot"},{"mid":"s0018","kind":"slot"},{"mid":"s0019","kind":"slot"},{"mid":"s0020","kind":"slot"},{"mid":"s0021","kind":"slot"},{"mid":"s0022","kind":"slot"},{"mid":"s0023","kind":"slot"},{"mid":"s0024","kind":"slot"},{"mid":"s0025","kind":"slot"},{"mid":"s0026","kind":"slot"},{"mid":"s0027","kind":"slot"},{"mid":"s0028","kind":"slot"},{"mid":"s0029","kind":"slot"},{"mid":"s0030","kind":"slot"},{"mid":"s0031","kind":"slot"},{"mid":"s0032","kind":"slot"},{"mid":"s0033","kind":"slot"},{"mid":"s0034","kind":"slot"},{"mid":"s0035","kind":"slot"},{"mid":"s0036","kind":"slot"},{"mid":"s0037","kind":"slot"},{"mid":"s0038","kind":"slot"},{"mid":"s0039","kind":"slot"},{"mid":"s0040","kind":"slot"},{"mid":"s0041","kind":"slot"},{"mid":"s0042","kind":"slot"},{"mid":"s0043","kind":"slot"},{"mid":"s0044","kind":"slot"},{"mid":"s0045","kind":"slot"},{"mid":"s0046","kind":"slot"},{"mid":"s0047","kind":"slot"},{"mid":"s0048","kind":"slot"},{"mid":"s0049","kind":"slot"},{"mid":"s0050","kind":"slot"},{"mid":"s0051","kind":"slot"},{"mid":"s0052","kind":"slot"},{"mid":"s0053","kind":"slot"},{"mid":"s0054","kind":"slot"},{"mid":"s0055","kind":"slot"},{"mid":"s0056","kind":"slot"},{"mid":"s0057","kind":"slot"},{"mid":"s0058","kind":"slot"},{"mid":"s0059","kind":"slot"},{"mid":"s0060","kind":"slot"},{"mid":"s0061","kind":"slot"},{"mid":"s0062","kind":"slot"},{"mid":"s0063","kind":"slot"},{"mid":"s0064","kind":"slot"},{"mid":"s0065","kind":"slot"},{"mid":"s0066","kind":"slot"},{"mid":"s0067","kind":"slot"},{"mid":"s0068","kind":"slot"},{"mid":"s0069","kind":"slot"},{"mid":"s0070","kind":"slot"},{"mid":"s0071","kind":"slot"},{"mid":"s0072","kind":"slot"},{"mid":"s0073","kind":"slot"},{"mid":"s0074","kind":"slot"},{"mid":"s0075","kind":"slot"},{"mid":"s0076","kind":"slot"},{"mid":"s0077","kind":"slot"},{"mid":"s0078","recDef":"banchobd","kind":"slot"},{"mid":"p0001","kind":"pachinko"},{"mid":"p0002","kind":"pachinko"},{"mid":"p0003","kind":"pachinko"},{"mid":"s0079","recDef":"zegapain","kind":"slot"},{"mid":"p0004","kind":"pachinko"},{"mid":"s0080","kind":"slot"},{"mid":"s0081","kind":"slot"}]);
const BY_PATH = new Map(ALLOW.map(r=>[r.path,r]));
const CONTAINERS = new Set(["ev.sel","session.bZone","session._steps[].multi","entry","session.money.deposits","session.money.spends","session.money.cash","session.money.replays","session.follow","session.money","session.events","session.parallel","session.rare","session.edRuns","session._steps","session.returnHit","session.pendingReward","session.tags","session.modeHints","store.conds","entry.cond","ledger","ledger.events","ledger.quarantine","ledger.events[].edits","settings.tagAuto","ev.tags","ev.snap","ev","ev.keys","session","ev.aux","session.vAc","session.hit","ev.hitSel","session.parCount","ev.toG","session.pendingReward.history","ev.beforeSel","session.edRuns[].counts","ev.after","session.edRuns[].fixes","session.setup","session.cond","settings","store","ev.fields","ev.snap.bZone","ev.snap.parallel","ev.snap.rare","ev.snap.rare.{r.key}","ev.snap.returnHit","ev.snap.pendingReward","ev.snap.tags","ev.snap.modeHints","ev.snap.vAc","ev.snap.hit","ev.snap.parCount","ev.snap.pendingReward.history","tagList","areaOrder","session.cond.replayLimit","entry.cond.replayLimit","store.conds[].replayLimit"]);
const PREFIXES = new Set();
for(const r of ALLOW){for(let i=0;i<r.path.length;i++)if(r.path[i]==='.'||r.path[i]==='[')PREFIXES.add(r.path.slice(0,i));}
const HEADERS = deepFreeze({
  T:['記録ID','状態','開始日時','終了日時','機種名','機種定義ID','機種マスタID','店名','台番号','店舗ID','条件ID','貸し枚数','交換（1000円あたり）','開始実G','開始液晶G','最終実G','最終液晶G','周期等','総回転_開始','総回転_終了','開始メダル','終了メダル','投資円','再プレイ','差枚','収支円','想定期待値','フォロー合計','期待値合計','紐付き簡易収支ID','収支の数え先','出来事数','補足件数','除外件数'],
  E:['記録ID','順','出来事ID','操作ID','時刻','種別','実G','液晶G','周期等','モード','pt','プレート','区分','選択種別','選択キー','選択ラベル','数値','クレジット','補足件数','除外件数','構造化'],
  S:['記録ID','出来事の順','項目','値','型'],
  M:['簡易収支ID','実戦日','種類','機種名','機種マスタID','店舗ID','店名','貸し','交換（1000円あたり）','現金投資','現金回収','貯玉引出','貯玉預入','現金収支円','貯玉増減','貯玉円換算','合計円','紐付き記録ID','作成日時','更新日時'],
  P:['店舗ID','店名','種類','条件の数','条件ID','貸し','交換'],
  X:['項目','値']
});
const canonical=p=>p.replace(/\[\d+\]/g,'[]');
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const list=v=>Array.isArray(v)?v:[];
const vals=options=>list(options).flatMap(o=>Array.isArray(o)?[o[0]]:o&&typeof o==='object'?[o.l,o.k,o.label,o.key].filter(v=>v!=null):[o]);
const optionsOf=(g,d)=>typeof g?.options==='string'?d[g.options]:g?.options;
const unique=a=>[...new Set(a)];
function realDate(v){
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
  const [y,m,d]=v.split('-').map(Number),date=new Date(0);
  date.setUTCFullYear(y,m-1,d);date.setUTCHours(0,0,0,0);
  return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d;
}
function realISO(v){
  if(typeof v!=='string'||v.length>40)return false;
  const m=/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/.exec(v);
  if(!m||!realDate(m[1])||+m[2]>23||+m[3]>59||+m[4]>59)return false;
  if(m[5]!=='Z'&&(+m[5].slice(1,3)>23||+m[5].slice(4)>59))return false;
  return Number.isFinite(Date.parse(v));
}
function validate(code,value,allowed=[]){
  let ok=false;
  switch(code){
    case 'INT0':ok=Number.isSafeInteger(value)&&value>=0;break;
    case 'INT':ok=Number.isSafeInteger(value);break;
    case 'NUM':ok=typeof value==='number'&&Number.isFinite(value);break;
    case 'POS':ok=typeof value==='number'&&Number.isFinite(value)&&value>0;break;
    case 'BOOL':ok=typeof value==='boolean';break;
    case 'ENUM':case 'CONST':ok=allowed.some(v=>v===value);break;
    case 'ISO':ok=realISO(value);break;
    case 'DATE':ok=realDate(value);break;
    case 'ID':ok=typeof value==='string'&&/^[0-9A-Za-z-]{1,64}$/.test(value);break;
    case 'NAME':
      ok=typeof value==='string'&&!/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(value);
      if(ok){value=value.trim();ok=Array.from(value).length<=200;}break;
  }
  return {ok,value:ok?value:null};
}
function harvestSets(d,key){
  const out=[];
  function visit(n){if(!n||typeof n!=='object')return;if(n.set&&own(n.set,key))out.push(n.set[key]);Object.values(n).forEach(visit)}
  visit(d);return unique(out);
}
function hitDefinition(d,e){return list(d.hits).find(h=>h.label===(e?.hit||e?.hitSel?.type));}
function hitGroups(d,e,s){
  const h=hitDefinition(d,e,s);
  if(e.type==='atStart')return (h?.atStart||d.atStart)?.groups||[];
  if(e.type==='hitEnd'){
    if(!h)return [];
    const end=h.kind==='cz'?h.czEnd:h.atEnd;
    const def=end==='std'||end?.std?d.czEndStd:end|| (h.kind==='cz'?d.czEndStd:d.atEnd);
    return [...list(def?.groups),...(h.kind==='cz'?[{key:'result',options:['成功','失敗']}]:[])];
  }
  if(s.machineId==='vivy'&&['phase','revive'].includes(e.type)&&e.phase==='reboot')return list(d.atEnd?.groups);
  return [];
}
// Extension sheets use closure-local definitions. These finite contexts are
// transcribed from banchobd.js; unrelated sheets never share their option union.
const BAN_GROUP_PATHS=deepFreeze({
  '番番ゾーン終了':['voice'],'規定到達':['kitei'],'前兆ステージ':['kitei'],
  '前兆失敗':['from'],'番記者':['mode','color','machiko'],'ステージ':['stage','kind'],
  '番長カード':['card'],'対決':['event','grade','opponent','result'],
  'チャージ結果':['kind','gold'],'継続':['level','result'],'CCC':['trig','result'],'上位AT':['trig']
});
const BAN_VOICES=deepFreeze(["botan","copanda","kaoru","kongou","machiko","mai","misao","panda","shatei","soujiro","todorokiDefault","todorokiNear","unknown","ぐお〜！（パンダ）","ぐわ〜っはっはっは！（鋼鉄）","そろそろ始まるかなぁ？（牡丹）","よっしゃあ！（轟）","キュー！（コパンダ）","ゴーゴー！その調子だよ！（舞衣）","チャンスよろしく！（宗次郎）","不明・その他","仕上がってきたな！（薫）","応援するね！（操）","轟く〜ん！（マチ子）","鍛えるっす〜（舎弟）","鍛錬あるのみ！（轟）"]);
const BAN_VALUES=deepFreeze({
  from:['reached','stage'],kind:['ビクトリーチャージ','ライバルボーナス','その他'],
  stage:['park','dagashi','other','公園','駄菓子屋','その他'],color:['青','緑','赤'],machiko:['あり','なし'],
  level:['1','2','3','4','5','未確認'],gold:['あり','なし','未確認'],
  result:['勝利','敗北'],event:['soccer','curling','shodo','robocon','basket','サッカー','カーリング','書道','ロボコン','バスケ'],
  grade:['normal','strong','kagami','通常','強','鏡'],opponent:['ノリオ','マダラ','サキ','チャッピー','巌','鏡']
});
const BAN_DUELS=deepFreeze({soccer:['ノリオ','マダラ'],curling:['サキ','チャッピー'],shodo:['チャッピー','ノリオ'],robocon:['マダラ','巌'],basket:['巌','サキ']});
const ZEGA_SELECTIONS=deepFreeze({
  subLcdFrame:['白','青','黄','緑','桃','赤','紫','黒'].map((v,i)=>({key:'frame'+i,label:'サブ液晶 枠色：'+v})),
  subLcdChar:['キョウ','ルーシェン','クリス','シマ','カワグチ','ハヤセ','ウシオ','トミガイ','アビス','ハル','レムレス','タルボ','トガ','カミナギ','アーク','メイエン','メイユー','ミナト','シズノ','ミズキ','シン','ルーパ','ツクルナ','リチェルカ','フォセッタ','ディータ','メイヴェル','イゾラ','ミサキ','カノウ','ナツミ'].map((v,i)=>({key:'char'+i,label:'サブ液晶 キャラ：'+v})),
  zegaCzLevel:['開始Lv 0','開始Lv 1','開始Lv 2','開始Lv 3','開始Lv 4','1段階上昇','2段階上昇','3段階上昇','4段階上昇','最終Lv 0','最終Lv 1','最終Lv 2','最終Lv 3','最終Lv 4','不明'].map(v=>({key:v,label:'CZレベル：'+v})),
  zegaAtEvent:['ゼーガアタック','セブンインパクト','夢限進化ゾーン','ハル決戦','上乗せ','継続','終了','その他'].map(v=>({key:v,label:'AT中の契機：'+v}))
});
function extensionValues(d,s,e,key){
  if(s.machineId==='tokyoghoul'&&e.type==='extra'&&e.extra==='リセット判定'){
    if(key==='kind')return ['resetJudge'];
    if(e.sel?.kind!=='resetJudge')return [];
    const judges={resetConfirmed:'リセット確認',keepConfirmed:'据え置き確認',resetGuess:'推定のまま'};
    if(key==='key')return Object.keys(judges);
    if(key==='label')return own(judges,e.sel?.key)?[judges[e.sel.key]]:Object.values(judges);
    if(key==='from')return list(d.setup).filter(g=>g.key==='seatState').flatMap(g=>vals(g.options));
  }
  if(s.machineId==='zegapain'&&e.type==='extra'&&own(ZEGA_SELECTIONS,e.extra)){
    if(key==='kind')return [e.extra];if(e.sel?.kind!==e.extra)return [];
    const choices=ZEGA_SELECTIONS[e.extra];
    if(key==='key')return choices.map(o=>o.key);
    if(key==='label')return choices.filter(o=>e.sel.key==null||o.key===e.sel.key).map(o=>o.label);
  }
  if(s.machineId==='banchobd'&&e.type==='extra'&&BAN_GROUP_PATHS[e.extra]?.includes(key)){
    if(key==='opponent'){
      if(e.sel?.grade==='kagami')return ['鏡'];
      const pair=own(BAN_DUELS,e.sel?.event)?BAN_DUELS[e.sel.event]:null;
      return pair&&['normal','strong'].includes(e.sel?.grade)?[pair[e.sel.grade==='strong'?1:0]]:[];
    }
    if(key==='result')return e.extra==='継続'?['成功','失敗']:e.extra==='CCC'?['突入せず','成功','失敗','未確認']:BAN_VALUES.result;
    if(key==='trig')return e.extra==='CCC'?['初当り','500枚','1000枚','2000枚','8連','不明']:['CCC以外のCZ中当選','超番長ボーナス','その他'];
    if(key==='kind'&&e.extra==='ステージ')return ['move'];
    if(BAN_VALUES[key])return BAN_VALUES[key];
    // These paths have only the indicated banchobd definition as their source.
    if(['kitei','mode','card','machiko','gold'].includes(key))return BY_PATH.get('ev.sel.'+key)?.values||[];
    if(key==='voice')return BAN_VOICES;
  }
  if(s.machineId==='vivy'&&e.type==='extra'){
    if(e.extra==='変換高確'&&key==='level')return ['Lv2'];
    if(e.extra==='変換高確'&&key==='_key_level')return ['lv2'];
    if(e.extra==='バトル')return key==='opponent'?vals(d.opponents):key==='result'?['勝利','敗北']:key==='reward'?['add','上乗せ',...vals(d.zones)]:[];
    if(e.extra==='特化ゾーン'&&key==='zone')return vals(d.zones);
  }
  return [];
}
function selectedGroups(d,s,e){
  if(e.type==='extra')return list(d.extras).concat(list(d.atExtras)).filter(x=>x.label===e.extra).flatMap(x=>list(x.groups));
  if(e.type==='zenchouEnd')return list(d.zenchou?.outGroups);
  if(e.type==='rare')return list(d.rares).filter(r=>r.key===e.rareKey&&r.ask).map(r=>r.ask);
  if(e.type==='stage')return [{key:'stage',options:d.stages?.options},{key:'sub',options:d.stages?.sub?.options}];
  if(['parStart','parEnd'].includes(e.type))return list(d.parallel).filter(p=>p.key===e.par).flatMap(p=>list((e.type==='parStart'?p.start:p.end)?.groups));
  return hitGroups(d,e,s);
}
function groupValues(groups,key,d,sel){
  const set=/^_set_([^.]*)\.(.+)$/.exec(key),base=set?set[1]:key.replace(/^_key_/,'');
  const found=groups.filter(g=>g.key===base&&(!g.showWhen||g.showWhen.in.includes(sel?.[g.showWhen.key])));
  return found.flatMap(g=>{
    let options=list(optionsOf(g,d)).filter(o=>!o?.showWhen||o.showWhen.in.includes(sel?.[o.showWhen.key]));
    if(set)return options.filter(o=>vals([o]).includes(sel?.[base])).flatMap(o=>own(o?.set,set[2])?[o.set[set[2]]]:[]);
    if(key.startsWith('_key_'))return options.map(o=>o?.k).filter(v=>v!=null);
    return vals(options);
  });
}
function menuValues(d,e,key){
  const sel=e.sel||{};
  if(e.type!=='extra')return [];
  if(d.rareSection?.extra===e.extra){
    const buttons=list(d.rareSection.buttons);
    if(key==='kind')return buttons.map(b=>b.kind);
    if(key==='key')return buttons.filter(b=>b.kind===sel.kind).map(b=>b.key);
    if(key==='label')return buttons.filter(b=>b.kind===sel.kind&&(sel.key==null||b.key===sel.key)).map(b=>b.label);
  }
  const over=list(d.hits).map(h=>h.overPick).find(x=>x?.extra===e.extra);
  if(over){
    if(key==='kind')return ['over'];if(sel.kind!=='over')return [];
    if(key==='key')return list(over.options).map(o=>o.k);
    if(key==='label')return list(over.options).filter(o=>sel.key==null||o.k===sel.key).map(o=>o.l);
  }
  const items=list(d.extras).filter(x=>x.label===e.extra).flatMap(x=>list(x.items));
  if(key==='kind')return items.map(x=>x.kind);
  const opts=items.filter(x=>x.kind===sel.kind).flatMap(x=>list(x.groups).flatMap(g=>list(g.options)));
  if(key==='key')return opts.map(o=>o.k);
  if(key==='label')return opts.filter(o=>sel.key==null||o.k===sel.key).map(o=>o.l);
  return [];
}
function eventContext(context){
  const e=context.event||{};
  if(e.hit||e.hitSel?.type||!['atStart','phase','revive'].includes(e.type))return e;
  const events=list(context.events);let index=events.indexOf(e);
  if(index<0&&e.id){const matches=events.map((x,i)=>[x,i]).filter(([x])=>x?.id===e.id);if(matches.length===1)index=matches[0][1];}
  // atStart stores only sel. Its preceding explicit hitStart supplies the
  // definition; the session's *current* hit must never label a past event.
  for(let i=index-1;i>=0;i--){
    if(events[i]?.type==='hitEnd')break;
    if(events[i]?.type==='hitStart')return {...e,hit:events[i].hit||events[i].hitSel?.type};
  }
  return e;
}
function enumValues(path,context={}){
  path=canonical(path);const rule=BY_PATH.get(path);if(!rule)return [];
  const s=context.session||{},e=eventContext(context),d=own(DEFINITIONS,s.machineId)?DEFINITIONS[s.machineId]:null;
  if(path==='session.machineId')return Object.keys(DEFINITIONS);
  if(path==='entry.kind'||path==='session.cond.kind'||path==='store.conds[].kind')return ['slot','pachinko'];
  if(path==='entry.mid')return MASTER.filter(m=>m.kind===context.entry?.kind).map(m=>m.mid);
  if(path==='session.mid')return MASTER.filter(m=>m.kind==='slot'&&(s.machineId==='generic'||m.recDef===s.machineId)).map(m=>m.mid);
  if(!d)return [];
  if(path.startsWith('session.setup.')){
    const key=path.slice(14);if(key==='prevCzKiteiCands[]')return list(d.kiteiChoices);
    return list(d.setup).filter(g=>g.key===key).flatMap(g=>vals(optionsOf(g,d)));
  }
  if(path==='session.mode'||path==='ev.mode')return ['normal',...unique(list(d.hits).map(h=>h.kind))];
  if(path==='session.zenchou')return [false,...list(d.zenchou?.stages||['前兆','前兆ステージ']).map((_,i)=>i)];
  if(['session.modeHint','session.modeHints[].text'].includes(path))return harvestSets(d,'mode');
  if(path==='session.stage'||path==='session.prevStage')return unique([...vals(d.stages?.options),...list(d.hits).flatMap(h=>[...list(h.atStart?.groups),...list(h.atEnd?.groups),...list(h.czEnd?.groups)]).filter(g=>g.key==='stage').flatMap(g=>vals(g.options))]);
  if(path==='session.melonPhase')return ['normal',...(list(d.parallel).some(p=>p.pending)?['mission','pending']:[])];
  if(path==='session.bZen')return s.machineId==='banchobd'?['reached','stage']:[];
  if(path==='session.nextMark'||path==='ev.afterMark')return s.machineId==='tokyoghoul'&&(path.startsWith('session.')||['hitStart','hitEnd'].includes(e.type))?['有馬失敗後']:[];
  if(/^session\.(hit|returnHit)\./.test(path)){
    const [,which,key]=/^session\.(hit|returnHit)\.(.+)$/.exec(path),h=s[which]||{};
    if(key==='label'||key==='via')return list(d.hits).map(h=>h.label);
    if(key==='kind')return list(d.hits).filter(x=>x.label===h.label).map(x=>x.kind);
    if(key==='phase')return Object.keys(list(d.hits).find(x=>x.label===h.label)?.phases||{});
    if(key==='trig')return vals(d.hitTriggersBy?.[h.label]||d.hitTriggers);
  }
  if(path==='session.vAc.lamp')return s.machineId==='vivy'?vals(d.lamps):[];
  if(path==='session.vAc.fromZen')return s.machineId==='vivy'?['前兆中']:[];
  const rewards=unique([...harvestSets(d,'reward'),...list(d.parallel).flatMap(p=>[...vals(p.pending?.upgrade?.options),...Object.keys(p.pending?.rewardToHit||{}),...list(p.pending?.rewardToLcdAdd)])]);
  if(path==='session.rewardHint'||path.startsWith('session.pendingReward.'))return rewards;
  if(path==='session.money.replays[].migrated')return [true];
  if(path==='ev.type'){
    const base=['memo','money','medal','follow','gFix','c3','rare','rareFix','hitStart','hitEnd','atStart','hitResume','extra','extraFix','tagClear','tagFix','toggle','ticket','revive','yuuri','zenchou','zenchouEnd'];
    if(d.stages)base.push('stage');if(d.lcdAdd)base.push('lcdAdd');
    if(list(d.parallel).length)base.push('parStart','parEnd','pendingCancel','pendingFire','pendingUpgrade');
    if(list(d.hits).some(h=>h.phases))base.push('phase');
    if(s.machineId==='tokyoghoul'||s.machineId==='vivy')base.push('edFix','edStart','edSum');
    if(s.machineId==='vivy')base.push('acEnd','acEx','acSet','acStart','vZenFail','pt');
    if(s.machineId==='karakuri2')base.push('rareCut');return base;
  }
  if(!enumValues('ev.type',{session:s}).includes(e.type))return [];
  if(path==='ev.extra')return e.type==='extra'?unique([...list(d.extras).map(x=>x.label),...list(d.atExtras).map(x=>x.label),...(d.rareSection?[d.rareSection.extra]:[]),...(s.machineId==='banchobd'?[...Object.keys(BAN_GROUP_PATHS),'番番ゾーン開始','pt修正']:[])]):[];
  if(path==='ev.rareKey')return ['rare','rareCut','rareFix'].includes(e.type)?list(d.rares).map(r=>r.key):[];
  if(path==='ev.slot')return e.type==='rare'&&list(d.rares).some(r=>r.key===e.rareKey&&r.strong)?['w','s']:[];
  if(path==='ev.hit'||path==='ev.via')return ['hitStart','hitEnd','hitResume','atStart'].includes(e.type)?list(d.hits).map(h=>h.label):[];
  if(path==='ev.trig'||path==='ev.hitSel.trig')return e.type==='hitStart'?vals(d.hitTriggersBy?.[e.hitSel?.type||e.hit]||d.hitTriggers):[];
  if(path==='ev.where'||path==='ev.hitSel.where')return e.type==='hitStart'?vals(d.hitWhere):[];
  if(path==='ev.hitSel.type')return e.type==='hitStart'?list(d.hits).map(h=>h.label):[];
  if(path==='ev.zenFrom')return e.type==='hitStart'?list(d.zenchou?.stages):[];
  if(path==='ev.par')return ['parStart','parEnd'].includes(e.type)?list(d.parallel).map(p=>p.key):[];
  if(['ev.from','ev.to','ev.reward'].includes(path))return ['pendingUpgrade','parStart','parEnd','pendingCancel','pendingFire'].includes(e.type)?rewards:[];
  if(path==='ev.phase')return e.type==='rare'?['normal',...(list(d.parallel).length?['mission','pending']:[])]:['phase','revive','hitEnd'].includes(e.type)?unique(list(d.hits).flatMap(h=>Object.keys(h.phases||{}))):[];
  if(path==='ev.chara')return e.type==='lcdAdd'?vals(d.lcdAdd?.chars):[];
  if(path==='ev.lamp'||path==='ev.card'||path==='ev.fromZen')return s.machineId==='vivy'?(path==='ev.lamp'&&e.type==='acStart'?vals(d.lamps):path==='ev.card'&&e.type==='acEnd'?vals(d.acCards):path==='ev.fromZen'&&e.type==='acStart'?['前兆中']:[]):[];
  if(path==='ev.result')return e.type==='hitEnd'?['成功','失敗']:s.machineId==='vivy'&&e.type==='acEnd'?['end','at']:[];
  if(path==='ev.aux.how'||path==='ev.aux.henkan')return s.machineId==='vivy'&&e.type==='rare'?rule.values:[];
  if(path==='ev.bitesTable'||path==='ev.bitesEnding')return s.machineId==='tokyoghoul'&&e.type==='extra'&&e.extra==='喰種対決'?rule.values:[];
  if(path==='ev.kiteiCands[]'||path==='ev.hitSel.kiteiCands[]')return s.machineId==='tokyoghoul'&&e.type==='hitStart'?list(d.kiteiChoices):[];
  if(path.startsWith('ev.beforeSel.')){
    const targets=list(context.events).filter(x=>x?.id===e.fixOf),target=targets[0];
    if(e.type!=='extraFix'||targets.length!==1)return [];
    return enumValues(path.replace('ev.beforeSel.','ev.sel.'),{...context,event:{...target,sel:e.beforeSel}});
  }
  if(path.startsWith('ev.hitSel.'))return e.type==='hitStart'?groupValues(list(d.hitExtraGroups),path.slice(10),d,e.hitSel):[];
  if(path.startsWith('ev.sel.')||path.startsWith('ev.keys.')){
    const key=path.startsWith('ev.keys.')?'_key_'+path.slice(8):path.slice(7);
    return unique([...groupValues(selectedGroups(d,s,e),key,d,e.sel),...(e.type==='extra'?menuValues(d,e,key):[]),...extensionValues(d,s,e,key)]);
  }
  return [];
}
function validatePath(path,value,context){
  const p=canonical(path),rule=BY_PATH.get(p);
  if(!rule)return {ok:false,value:null};
  const permitted=rule.values?enumValues(p,context).filter(v=>rule.values.includes(v)):[];
  const result=validate(rule.code,value,permitted);
  if(result.ok&&(['session.vPlate','ev.plate','ev.prevPlate'].includes(p)&&(value<1||value>18)||p==='ev.bitesStage'&&(value<1||value>5)||['session.vAc.sets','session.vAc.exAt'].includes(p)&&value<1))return {ok:false,value:null};
  return result;
}

// Traversal never serializes objects. Unknown property names are not emitted as
// S paths. Known containers are not exclusions; each rejected leaf is counted.
function scan(value,prefix,context){
  const accepted=new Map();let excluded=0;
  function rejectTree(v){
    if(v==null)return;
    if(typeof v!=='object'){excluded++;return;}
    const values=Object.values(v);if(!values.length){excluded++;return;}values.forEach(rejectTree);
  }
  function walk(v,p){
    if(v==null)return;
    if(p==='session.events'&&Array.isArray(v))return;
    if(typeof v==='object'){
      if(BY_PATH.has(canonical(p))){excluded++;return;}
      if(Array.isArray(v)){v.forEach((x,i)=>walk(x,p+'['+i+']'));return;}
      const keys=Object.keys(v).sort();
      if(!keys.length&&!PREFIXES.has(canonical(p))&&!CONTAINERS.has(canonical(p)))excluded++;
      // A literal imported key such as "sel.kind" is not a nested sel.kind.
      for(const k of keys){if(/[.\[\]]/.test(k)||['__proto__','constructor','prototype'].includes(k))rejectTree(v[k]);else walk(v[k],p+'.'+k);}return;
    }
    const r=validatePath(p,v,context);if(r.ok)accepted.set(p,r.value);else excluded++;
  }
  walk(value,prefix);return {accepted,get:p=>accepted.get(p)??null,excluded};
}
function numericResult(v){return typeof v==='number'&&Number.isFinite(v)?v:null;}
function project(copy,fns){
  const required=['sessCond','invested','replayed','profit','expectedTotal','entryCash','entryStock','entryStockYen','entryYen','agg'];
  for(const name of required)if(typeof fns?.[name]!=='function')throw new TypeError('Missing rec function: '+name);
  // A detached input also protects the caller against mutating callback functions.
  const data=structuredClone(copy);
  const tabs=Object.fromEntries(Object.entries(HEADERS).map(([k,h])=>[k,[h.slice()]]));
  const counts={sessions:0,events:0,entries:0,stores:list(data.stores).length,textOnly:0,excluded:0};
  const entryScans=list(data.entries).map(e=>({e,scan:scan(e,'entry',{entry:e})}));
  const sessions=list(data.sessions).map(s=>({s,cur:false}));
  sessions.sort((a,b)=>compare(a.s.startAt,b.s.startAt)||compare(a.s.id,b.s.id));
  if(data.cur)sessions.push({s:data.cur,cur:true});
  function supplement(result,id,order){
    const rows=[];
    for(const [p,v] of result.accepted)if(BY_PATH.get(canonical(p)).dest==='S')rows.push([id,order,p.replace(/^(session|ev)\./,''),typeof v==='boolean'?String(v):v,typeof v]);
    tabs.S.push(...rows);return rows.length;
  }
  for(const {s,cur} of sessions){
    const ctx={session:s,events:list(s.events)},r=scan(s,'session',ctx),get=k=>r.get('session.'+k);
    // Normalize only the approved legacy hint; never invent era/time metadata.
    if(r.accepted.has('session.modeHint')){
      const old=r.accepted.get('session.modeHint');r.accepted.delete('session.modeHint');
      const has=[...r.accepted].some(([p,v])=>/^session\.modeHints\[\d+\]\.text$/.test(p)&&v===old);
      if(!has)r.accepted.set('session.modeHints['+list(s.modeHints).length+'].text',old);
    }
    const row=Array(34).fill(null);
    for(const [p,v] of r.accepted){const dest=BY_PATH.get(canonical(p)).dest;if(/^T\d+$/.test(dest)&&!['T12','T28'].includes(dest))row[+dest.slice(1)-1]=v;}
    row[1]=cur?'稼働中':get('endAt')?'終了':'途中';
    const money=calculationMoney(s.money),cond=calculationCond(s.cond),calc={lend:get('lend')||undefined,cond,money,expected:get('expected')||0,follow:[]};
    for(const [p,v] of r.accepted)if(/^session\.follow\[\d+\]\.amount$/.test(p))calc.follow.push({amount:v});
    row[11]=fns.sessCond(calc)?get('cond.lend'):get('lend');row[12]=fns.sessCond(calc)?get('cond.exchPer1000'):null;
    row[22]=money?numericResult(fns.invested(money)):null;row[23]=money?numericResult(fns.replayed(money)):null;
    const profit=money&&get('lend')!==null?fns.profit(calc):null;
    row[24]=numericResult(profit?.medalDiff);row[25]=numericResult(profit?.yen);
    row[27]=calc.follow.length?numericResult(fns.expectedTotal({...calc,expected:0})):null;
    row[28]=get('expected')!==null||calc.follow.length?numericResult(fns.expectedTotal(calc)):null;
    const linked=entryScans.find(x=>get('id')!==null&&x.scan.get('entry.linkedSessionId')===get('id'));
    row[29]=linked?linked.scan.get('entry.id'):null;row[30]=linked?'簡易収支':profit==null?'未確定':'台別';
    row[31]=list(s.events).length;
    let supplemental=supplement(r,get('id'),null),excluded=r.excluded;
    list(s.events).forEach((ev,i)=>{
      const er=scan(ev,'ev',{...ctx,event:ev}),out=Array(21).fill(null);out[0]=get('id');out[1]=i+1;
      for(const [p,v] of er.accepted){const dest=BY_PATH.get(canonical(p)).dest;if(/^E\d+$/.test(dest))out[+dest.slice(1)-1]=v;}
      const n=supplement(er,get('id'),i+1);out[18]=n;out[19]=er.excluded;
      const structured=n>0||[...er.accepted.keys()].some(p=>/^ev\.(sel\.|hitSel\.|extra$|n$)/.test(p));
      out[20]=structured?'あり':'文章のみ（非掲載）';if(!structured)counts.textOnly++;
      tabs.E.push(out);supplemental+=n;excluded+=er.excluded;counts.events++;
    });
    row[32]=supplemental;row[33]=excluded;tabs.T.push(row);counts.sessions++;counts.excluded+=excluded;
  }
  for(const {e,scan:r} of entryScans){
    const row=Array(20).fill(null);for(const [p,v] of r.accepted){const dest=BY_PATH.get(canonical(p)).dest;if(/^M\d+$/.test(dest))row[+dest.slice(1)-1]=v;}
    const calc={cond:calculationCond(e.cond)};
    for(const key of ['cashIn','cashOut','withdraw','deposit'])calc[key]=r.get('entry.'+key)||0;
    for(const [col,name] of [[13,'entryCash'],[14,'entryStock'],[15,'entryStockYen'],[16,'entryYen']])row[col]=numericResult(fns[name](calc));
    tabs.M.push(row);counts.entries++;counts.excluded+=r.excluded;
  }
  for(const store of list(data.stores)){
    const r=scan(store,'store',{}),conds=list(store?.conds);
    counts.excluded+=r.excluded;
    for(let i=0;i<Math.max(1,conds.length);i++){
      const prefix='store.conds['+i+'].';
      tabs.P.push([r.get('store.id'),r.get('store.name'),r.get(prefix+'kind'),conds.length,r.get(prefix+'id'),r.get(prefix+'lend'),r.get(prefix+'exchPer1000')]);
    }
  }
  for(const [key,value] of Object.entries(data))if(!['sessions','cur','entries','stores'].includes(key))counts.excluded+=scan(value,key,{}).excluded;
  const aggregate=fns.agg(list(data.sessions),list(data.entries));
  tabs.X.push(['同期世代',null],['同期日時',null],
    ...['終了','途中','稼働中'].map(state=>['記録数_'+state,tabs.T.slice(1).filter(row=>row[1]===state).length]),
    ['出来事数',counts.events],['簡易収支数',counts.entries],['店舗数',counts.stores],['除外件数合計',counts.excluded],
    ['文章のみ（非掲載）の出来事数',counts.textOnly],['projVer','rec-sync-proj-2'],
    ...['n','nExp','exp','act','medal','gap','total','stockMedal','stockBall'].map(key=>['全期間agg（画面の期間別集計と一致するとは限らない）_'+key,numericResult(aggregate?.[key])]));
  return {projVer:'rec-sync-proj-2',complete:true,tabs,counts,cellCounts:Object.fromEntries(Object.entries(tabs).map(([k,v])=>[k,Array.isArray(v)?v.reduce((n,r)=>n+r.length,0):null]))};
}
function compare(a,b){return a===b?0:a==null?-1:b==null?1:a<b?-1:1;}
function calculationCond(c){
  if(!c||typeof c!=='object')return undefined;
  const out={};for(const [k,code] of [['kind','ENUM'],['lend','POS'],['exchPer1000','POS'],['exch','POS']]){const r=validate(code,c[k],['slot','pachinko']);if(r.ok)out[k]=r.value;}return out;
}
function calculationMoney(m){
  if(!m||typeof m!=='object'||Array.isArray(m))return undefined;
  const out={};
  for(const key of ['startMedal','endMedal'])out[key]=validate('INT0',m[key]).ok?m[key]:null;
  for(const key of ['spends','cash','replays'])if(Array.isArray(m[key]))out[key]=m[key].filter(x=>validate('INT0',x?.amount).ok).map(x=>({amount:x.amount}));
  return out;
}
// Explicit cell typing is shared with the future transport; no formula inference.
function cell(value){if(value==null)return {};return typeof value==='number'?{userEnteredValue:{numberValue:value}}:{userEnteredValue:{stringValue:String(value)}};}
const API=Object.freeze({project,validate,validatePath,enumValues,cell,ALLOW,HEADERS,DEFINITIONS});
root.RecSyncProjection=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=="undefined"?globalThis:this);
