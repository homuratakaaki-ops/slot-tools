# docs/specs — 仕様書・実装指示書・機種定義の置き場

2026/10/1 夢爽が決めた置き場。それまで仕様書が Downloads にあり、実装の途中で
「正本が見つからない」とミコトが止まる事故が起きたため、リポジトリ内に移した。

- **IDEAS.md から参照するときは `docs/specs/<ファイル名>` と書く**
- ここに置くのは、作るものを決めた文書（仕様書・実装指示書・機種定義）だけ。
  進捗や検証結果は `IDEAS.md`、全体の地図は `docs/ARCHITECTURE.md`、規約は `AGENTS.md`

## 置いてあるもの

| ファイル | 中身 |
|---|---|
| `nisshi-spec-v03.md` | 稼働日誌（tools/nisshi/）の仕様書 v0.3（確定）。**稼働日誌の正本** |
| `nisshi-phase1-instructions.md` | 稼働日誌 第1段の実装指示書（IndexedDB・取り込み・二重計上の防止・各画面・書き出しと復元） |
| `nisshi-phase2-instructions.md` | 稼働日誌 第2段の実装指示書（開始日・名前のまとめ・日記・狙い方・note用コピーほか） |
| `nisshi-ui-v2-skeleton-v01.md` | 稼働日誌 UI・分析改修（トップ・月間カレンダー・分析の複数チェック条件・お気に入り・東京喰種の集計の見せ方）の骨格書 v0.1 |
| `nisshi-ui-v2-spec-v01.md` | 稼働日誌 UI・分析改修の仕様書 v0.1。**この改修の正本** |
| `nisshi-ui-v2-instructions-v01.md` | 稼働日誌 UI・分析改修の実装指示書 v0.1（featureブランチの push まで。テスト版 tools/nisshi/test.html） |
| `nisshi-ui-v2-addendum-v02.md` | 稼働日誌 UI・分析改修の追補 v0.2（テスト版の確認を受けた直し：日付で区切った台の一覧・機種は検索で選ぶ・CZ の行名）。仕様書 v0.1 に重ねて正本 |
| `kanokari-spec-v02.md` | Lパチスロ 彼女、お借りします の機種定義 仕様 v0.2 |
| `kanokari-def-v21.js` | 彼女、お借りします の機種定義 v0.21。**定義の正本** |
| `rec-kanokari-engine-v01.md` | tools/rec-kanokari の器（エンジン）の拡張仕様 v0.1 |
| `rec-ledger-spec-v01.md` | tools/rec 簡易収支帳 第1段の実装仕様（rec91） |
| `tokyoghoul-rec-skeleton-v03.md` | tools/rec 東京喰種専用記録（MACHINES.tokyoghoul）の骨格書 v0.3（夢爽裁可 11/26） |
| `tokyoghoul-rec-spec-v01.md` | tools/rec 東京喰種専用記録の仕様書 v0.1。**東京喰種記録の正本** |
| `tokyoghoul-rec-instructions-v01.md` | tools/rec 東京喰種 第1弾の実装指示書（テスト版 tg-test.html の公開まで） |
| `tokyoghoul-rec-instructions-v04.md` | tools/rec 東京喰種 第2弾の実装指示書 v0.4（レア役・スイカ加算・前兆ボタン、本番即反映） |
| `tokyoghoul-rec-instructions-v05.md` | tools/rec 東京喰種 第3弾の実装指示書 v0.5（通常時の並びを汎用と同じ位置関係に・CZ失敗後のG数初期値を0／0に、本番即反映） |
| `tokyoghoul-rec-instructions-v06.md` | tools/rec 東京喰種 第4弾の実装指示書 v0.6（BITES を報酬表＋何個目までで選ぶ形に・示唆のワンタッチ登録・招待状の色、夢爽の承認後に反映） |
| `tokyoghoul-rec-instructions-v08.md` | tools/rec 東京喰種 第4弾の直しの実装指示書 v0.8（BITES を表ごとの枚数ボタン＋ENDING で選ぶ形に・敗北からAT終了の画面へ、夢爽の承認後に反映） |
| `tokyoghoul-rec-instructions-v09.md` | tools/rec 東京喰種 BITES の表の名前を A〜E から枚数の幅（50〜500 など）にする実装指示書 v0.9（夢爽の承認後に反映） |
| `tokyoghoul-rec-instructions-v07.md` | tools/rec 東京喰種 第5弾の実装指示書 v0.7（EDカード画面の見やすさ：項目ごとのカード・色分け・大きい分類名・キャラ名の常時表示、ネネ案、夢爽の承認後に反映） |
| `tokyoghoul-rec-instructions-v10.md` | tools/rec 東京喰種 EDカードのキャラ名の折り返しの実装指示書 v1.0（名前の途中で折り返さない・真戸2人を「真戸（暁・呉緒）」に、夢爽の承認後に反映） |
| `rec-pachinko-cond-instructions-v01.md` | tools/rec パチンコの条件で再プレイ・貯メダルの欄を隠す実装指示書 v0.1（保存済みの値は触らない、featureブランチの push まで） |
| `rec-stock-pachi-spec-v01.md` | tools/rec 店舗・貯メダル画面にパチンコの貯玉を足す骨格書兼仕様書 v0.1（地域×種別の見出し・［貯玉］で玉数を合わせる・合計に内訳）。**正本** |
| `rec-stock-pachi-instructions-v01.md` | tools/rec 店舗・貯メダル画面にパチンコの貯玉を足す実装指示書 v0.1（featureブランチの push まで） |
| `rec-stock-layout-spec-v01.md` | tools/rec「店舗・貯玉管理」画面の見せ方の作り替えの骨格書兼仕様書 v0.1（総資産→内訳（割合・棒）→地域カード（スロット／パチンコ2列、初期は閉じる）→操作、名前を「店舗・貯玉管理」に）。**正本** |
| `rec-stock-layout-instructions-v01.md` | tools/rec「店舗・貯玉管理」画面の見せ方の作り替えの実装指示書 v0.1（featureブランチの push まで） |
| `rec-stock-style-instructions-v01.md` | tools/rec「店舗・貯玉管理」画面の文字・矢印・配色の調整の指示書 v0.1（仕様込み：地域カードの文字を大きく、開閉の矢印を下／上で大きく、店舗の円を種別の色に、featureブランチの push まで） |
| `rec-common-ui-skeleton-v02.md` | tools/rec 共通UI改修（着席画面・実戦中画面・簡易レア役カウント廃止）の骨格書 v0.2（Q1〜Q5 決定） |
| `rec-common-ui-1-spec-v02.md` | tools/rec 共通UI改修 段1の仕様書 v0.2（実戦中の画面の並び替え：ヘッダー2行・状態を最上段・お金6マス・履歴の見出し、簡易レア役カウントの廃止）。**段1の正本** |
| `rec-common-ui-1-instructions-v01.md` | tools/rec 共通UI改修 段1の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `rec-common-ui-2-spec-v01.md` | tools/rec 共通UI改修 段2の仕様書 v0.1（着席・打ち始め画面の並び替え：機種の選択中表示・店名｜台番号・レートは開いて変える・2列の数字欄・下端固定の打ち始める・未入力表示）。**段2の正本** |
| `rec-common-ui-2-instructions-v01.md` | tools/rec 共通UI改修 段2の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `rec-common-ui-3-skeleton-v01.md` | tools/rec 共通UI改修 段3（メニュー再構成）の骨格書 v0.1 |
| `rec-common-ui-3-spec-v01.md` | tools/rec 共通UI改修 段3の仕様書 v0.1（右上「移動」とページ移動カード、下「実戦メニュー」に整理・重複の削除）。**段3の正本** |
| `rec-common-ui-3-instructions-v01.md` | tools/rec 共通UI改修 段3の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `rec-popup-ui-skeleton-v02.md` | tools/rec ポップアップ視認性改修の骨格書 v0.2（夢爽回答 12/4 19:54：Q1 全ポップアップに適用／Q2 当選画面のメモ欄のスクロールは許容／Q3 保留の不具合は混ぜない） |
| `rec-popup-ui-spec-v01.md` | tools/rec ポップアップ視認性改修の仕様書 v0.1（`#sheet` の色と文字・選択中の✓と枠・入力欄の区別・右上の×・表示用の名前の2段表示。保存データは不変）。**正本** |
| `rec-popup-ui-spec-v02.md` | tools/rec ポップアップ視認性改修の仕様書 v0.2（3-1 報告を受けて §2 4列ボタン15px・§3-5 からくり2の表示・§5 位置の判定を距離に・§7-1 既存テストの直し方）。**正本**（v0.1 は `rec-popup-ui-spec-v01.md`） |
| `rec-popup-ui-instructions-v01.md` | tools/rec ポップアップ視認性改修の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `rec-cleanup-1204-instructions-v01.md` | tools/rec 片付け 12/4 の指示書 v0.1（A 着席の再入力で打ち始められない不具合／B 日誌の tokyoghoul.js?v= をそろえる／C 落ちたままのテスト3本）。正本は Notion 受け渡し箱の同名ページ |
| `tokyoghoul-nisshi-stats-skeleton-v02.md` | 東京喰種 第1号 rec 登録側＋稼働日誌の自動集計の骨格書 v0.2（夢爽裁可 11/28） |
| `tokyoghoul-stats-1-spec-v01.md` | 東京喰種 第1号 段1（rec 登録側：前回CZの契機・G数、CZ当選の規定G数、通常時に戻ったG数、着席項目の後修正、構造化書き出し）の仕様書 v0.1 |
| `tokyoghoul-stats-1-instructions-v01.md` | 東京喰種 第1号 段1の実装指示書 v0.1（featureブランチの push まで） |
| `tokyoghoul-stats-2-spec-v01.md` | 東京喰種 第1号 段2（稼働日誌の集計：js/play-stats.js・分析の「東京喰種の集計」節・台の詳細の集計と前回状況の訂正 statsFix）の仕様書 v0.1 |
| `tokyoghoul-stats-2-instructions-v01.md` | 東京喰種 第1号 段2の実装指示書 v0.1（featureブランチの push まで） |
| `tokyoghoul-stats-2ui-spec-v01.md` | 東京喰種 第1号 段2-UI（稼働日誌の集計のスマホ表示改善：概要・詳細・履歴の3タブ、絞り込みの折りたたみと条件の帯）の仕様書 v0.1 |
| `tokyoghoul-stats-2ui-instructions-v01.md` | 東京喰種 第1号 段2-UIの実装指示書 v0.1（featureブランチの push まで） |
| `tokyoghoul-stats-3-spec-v01.md` | 東京喰種 第1号 段3（旧111件の手集計を meta.statsConfirmed に取り込む：PlayStats.importConfirmed・設定の読み込み画面・集計の表示の補足）の仕様書 v0.1 |
| `tokyoghoul-stats-3-instructions-v01.md` | 東京喰種 第1号 段3の実装指示書 v0.1（featureブランチの push まで） |
| `tokyoghoul-hanbetsu-skeleton-v03.md` | 東京喰種 設定判別まとめ・蓄積分析の骨格書 v0.3（段1中心、夢爽裁可 12/1） |
| `tokyoghoul-hanbetsu-1-spec-v01.md` | 東京喰種 設定判別まとめ 段1（記録入力の改修：精神世界・獲得枚数示唆・規定Gチップと複数候補・リセット判定・R/100の印、play-stats.js をそろえる）の仕様書 v0.1。**段1の正本** |
| `tokyoghoul-hanbetsu-1-instructions-v01.md` | 東京喰種 設定判別まとめ 段1の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `tokyoghoul-hanbetsu-2-skeleton-v02.md` | 東京喰種 設定判別まとめ 段2（専用画面・テキスト出力）の骨格書 v0.2（夢爽裁可 12/2） |
| `tokyoghoul-hanbetsu-2-spec-v01.md` | 東京喰種 設定判別まとめ 段2（専用画面：リセット判定・主要データ・CZ成功率・設定差4項目・示唆・トロフィー履歴・当選履歴、テキスト出力、play-stats.js に tgHanbetsu・tgCheckerState）の仕様書 v0.1。**段2の正本** |
| `tokyoghoul-hanbetsu-2-instructions-v01.md` | 東京喰種 設定判別まとめ 段2の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `tokyoghoul-hanbetsu-3-skeleton-v02.md` | 東京喰種 設定判別まとめ 段3（稼働日誌の過去データ分析・店舗イベントタグ）の骨格書 v0.2（夢爽裁可 12/2） |
| `tokyoghoul-hanbetsu-3a-spec-v01.md` | 東京喰種 設定判別まとめ 段3a（稼働日誌の設定判別タブ：絞り込み・店／台番号／日付ごとの一覧・トロフィーの回転数帯・記録ツールからの入口、js/tg-hanbetsu-view.js への共通化）の仕様書 v0.1。**段3aの正本** |
| `tokyoghoul-hanbetsu-3a-instructions-v01.md` | 東京喰種 設定判別まとめ 段3aの実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `tokyoghoul-hanbetsu-3b-spec-v01.md` | 設定判別まとめ 段3b（特定日・店舗イベントの登録と分析の絞り込み：meta.dayTags、js/day-rules.js、特定日・イベント画面、日の画面への表示）の仕様書 v0.1。骨格書は `tokyoghoul-hanbetsu-3-skeleton-v02.md` §5。**段3bの正本** |
| `tokyoghoul-hanbetsu-3b-instructions-v01.md` | 設定判別まとめ 段3bの実装指示書 v0.1（featureブランチの push まで。テスト版・本体は夢爽の承認で改めて指示） |
| `nisshi-tg-overview-skeleton-v01.md` | 稼働日誌「東京喰種の集計」概要カードの改修（時給・機械割）の骨格書 v0.1（夢爽 12/3 22:40 に Q1＝案A で裁可） |
| `nisshi-tg-overview-spec-v01.md` | 稼働日誌「東京喰種の集計」概要カードの改修の仕様書 v0.1（実差枚の下を時給・稼働、勝率を機械割（推定）に、手集計 JSON の original.endedAt、play-stats.js aggregate に playSeconds 等）。**正本** |
| `nisshi-tg-overview-instructions-v01.md` | 稼働日誌「東京喰種の集計」概要カードの改修の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `vivy-rec-spec-v1.md` | tools/rec Vivy専用記録（MACHINES.vivy）の仕様書 v1.0（骨格書 v0.2 夢爽裁可 11/29）。**Vivy記録の正本** |
| `vivy-rec-instructions-v01.md` | tools/rec Vivy専用記録の実装指示書 v0.1（featureブランチの push まで） |
| `banchobd-rec-spec-v1.md` | tools/rec 番長番付専用記録（js/defs/banchobd.js）の仕様書 v1.0（骨格書 v0.1 夢爽裁定 12/7〜8）。**番長番付記録の正本** |
| `banchobd-rec-instructions-v01.md` | tools/rec 番長番付専用記録の実装指示書 v0.1（featureブランチの push まで） |
| `banchobd-rec-instructions-v02.md` | tools/rec 番長番付専用記録の修正指示書 v0.2（R1：CZ成功→AT移行の取消を1操作に、R2：?v= 更新。仕様書 v1.0 の補足を含む） |
| `rec-1202-spec-v04.md` | tools/rec 12/2 改修（Vivy の AT終了→リブート順・前回の店ボタン・バトル報酬に上乗せ・示唆／会話演出・中段🔔／共通🔔・＋N で pt 連動、§4 テスト版確認後の追加修正6点）の仕様書 v0.4。**12/2 改修の正本**（v0.3 は `rec-1202-spec-v03.md`） |
| `rec-common-skeleton-v03.md` | tools/rec 共通改修（機種マスター・店舗の利用順・開始時再プレイ欄の廃止・クレジット電卓）の骨格書 v0.3（夢爽裁可 11/26） |
| `rec-common-1-spec-v01.md` | tools/rec 共通改修 段1の仕様書 v0.1（開始画面の再プレイ欄の廃止・店舗を最近使った順に並べる） |
| `rec-common-1-instructions-v01.md` | tools/rec 共通改修 段1の実装指示書 v0.1（テスト版 common-test.html の公開まで） |
| `rec-common-1-release-instructions-v01.md` | tools/rec 共通改修 段1の本番反映指示書 v0.1 |
| `rec-common-2-spec-v01.md` | tools/rec 共通改修 段2の仕様書 v0.1（クレジット・途中差枚・電卓） |
| `rec-common-2-instructions-v01.md` | tools/rec 共通改修 段2の実装指示書 v0.1（テスト版なし・main へ直接反映） |
| `rec-common-3-spec-v01.md` | tools/rec 共通改修 段3の仕様書 v0.1（機種マスター js/machine-master.js・稼働日誌の名前の集計） |
| `rec-common-3-instructions-v01.md` | tools/rec 共通改修 段3の実装指示書 v0.1（テスト版なし・main へ直接反映） |
| `rec-stock-view-instructions-v01.md` | tools/rec 貯メダルの表示を店ごとに「払い出せる枚数」にする 実装指示書 v0.1（テスト版なし・main へ直接反映） |
| `rec-stock-screen-skeleton-v01.md` | tools/rec「店舗・貯メダル」画面（ノートから店舗設定・口座・稼働終了を移動、地域別の貯メダル資産）の骨格書 v0.1 |
| `rec-stock-screen-spec-v01.md` | tools/rec「店舗・貯メダル」画面の仕様書 v0.1（Q1・Q2＝推奨）。**この画面の正本** |
| `rec-stock-screen-instructions-v01.md` | tools/rec「店舗・貯メダル」画面の実装指示書 v0.1（featureブランチの push まで） |
| `rec-stock-screen-spec-v02.md` | tools/rec「店舗・貯メダル」画面の仕様書 v0.2（換金は総数・地域の並びを指定 settings.areaOrder）。**この画面の正本**（v0.1 を置き換え） |
| `rec-stock-screen-instructions-v02.md` | tools/rec「店舗・貯メダル」画面の追補指示書 v0.2（同じ featureブランチに追加して push まで） |
| `rec-stock-exchange-skeleton-v01.md` | tools/rec 貯メダルの交換・日またぎの自動合算の骨格書 v0.1（夢爽回答 12/2 18:12 で裁可。Q1 は推奨から変更＝交換後の合算を入れる） |
| `rec-stock-exchange-spec-v01.md` | tools/rec 貯メダルの交換（交換後の合算・古い貯メダルから減らす・exchange イベント）と日またぎの自動合算、翌朝の「今日の稼働を終える」シート廃止の仕様書 v0.1。**正本** |
| `rec-stock-exchange-spec-v02.md` | tools/rec 貯メダルの交換の仕様書 v0.2（3-1 照合とネネ検収を反映：§2-5 未合算の日すべてに自動預入・§3-5 交換も残高の起点・§8 検収の例 11〜16）。**正本**（v0.1 は `rec-stock-exchange-spec-v01.md`） |
| `rec-stock-exchange-instructions-v01.md` | tools/rec 貯メダルの交換の実装指示書 v0.1（featureブランチ→テスト版→本体の順に、それぞれ夢爽の承認で反映） |
| `rec-sync-skeleton-v01.md` | tools/rec 実戦記録のGoogle同期の骨格書 v1.0 と骨格書裁可（R107-B288・B289）の写し |
| `rec-sync-spec-v01.md` | tools/rec 実戦記録のGoogle同期（初期本番版）の仕様書 v0.3。**この同期の正本** |
| `rec-sync-instructions-v01.md` | tools/rec 実戦記録のGoogle同期の個別実装指示書 v0.3（工程ごとの停止・照合を含む） |
| `rec-sync-fields-v02.md` | tools/rec 実戦記録のGoogle同期の全項目棚卸し・許可表 v02（工程1修正、B292/B293 裁定反映） |

## 注記

### 稼働日誌

**`nisshi-spec-v03.md` が正本。** `nisshi-phase1-instructions.md` と
`nisshi-phase2-instructions.md` は実装指示書で、正本の §8 の段ごとに切り出したもの。
仕様の判断は正本を見る。

### 彼女、お借りします（かのかり箱）

**`kanokari-def-v21.js` が定義の正本。**
`kanokari-spec-v02.md` は **v0.2 時点**の仕様で、**それ以降の変更は定義（v21）と `IDEAS.md` にある**。
仕様書だけを読んで実装しないこと。

`kanokari-def-v21.js` は `MACHINES` に差し込む**断片**（`kanokari:{…}` から始まる）で、
単体では実行できない（`node --check` は通らない）。読み物・貼り付け元として置いている。

### 簡易収支帳

**`rec-ledger-spec-v01.md` は rec91（第1段）の仕様。**
**rec93〜95 の変更は `IDEAS.md` にある**（第3段の月別・機種の絞り込み、第4段の使い勝手、
保存容量の削減）。仕様書には入っていない。
