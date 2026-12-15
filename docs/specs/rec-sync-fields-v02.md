# tools/rec 同期 全項目棚卸し・許可表 v02（工程1修正・B292/B293裁定反映・照合待ち）

基準 main：`22bb3888ce4afc464a27e3ab207adc905fb5b4bb`

再現：`node tests/rec-sync-fields-inventory.mjs`

総パス数 875／許可 488／除外 387／要確認 0／固定列との食い違い 0

projVer：`rec-sync-proj-2`

範囲コード別許可件数：INT0 223／INT 2／NUM 1／POS 8／ENUM 185／CONST 13／BOOL 15／ISO 14／DATE 1／ID 20／NAME 6。容器は除外件数に含み、探索先の葉だけを別途許可する。

生成日時は記載しない。実データを読まず、ソースと機種定義だけを入力とする。シオンの照合前であり工程2へ進める許可表ではない。要確認は除外側。型の列に全5型が並ぶ行は型を確定できなかった候補で、全型を許可する意味ではない。null/undefinedは非掲載。

## 入力と git blob SHA-1

| 入力 | blob |
| --- | --- |
| tools/rec/index.html | a497cc4b5ed22f85daf40a375d5c579b2a8527d9 |
| js/defs/banchobd.js | 8fd09522dd6419dec6cec94a1cbbd6724dfcd4e2 |
| js/defs/tokyoghoul.js | 8fc94f98e57c66a2c306be4a97a1334400add97b |
| js/defs/zegapain.js | a37846b75ddcdc74b15f6d6f823f00e2ca2aedbb |
| js/machine-master.js | 1f26977464f43a553e729f18360dafeb982b898a |
| js/rec-store.js | f197320c5453483b39b2fb77b9909cd15356a96d |

## 内蔵assert

- PASS：要確認0
- PASS：全許可行の範囲コード・コード位置
- PASS：固定T34/E21/M20列・P6保存パス・S5列と宛先の一致
- PASS：常時除外優先（許可競合・子孫を含む）
- PASS：動的7経路の全展開キーが明示行に存在
- PASS：衝突10件の裁定一致
- PASS：許可ワイルドカードなし・未知パス既定拒否
- PASS：名前6パス以外の自由文許可なし・NAME境界値
- PASS：projVer・許可表参照一致
- PASS：ID生成式・架空旧形式
- PASS：全7機種×現行/旧moneyの正規化経路

## 動的7経路の有限展開

| コード位置 | 展開キー数 | キー（session直下） |
| --- | --- | --- |
| js/defs/banchobd.js:55 | 3 | bPt, bZone, bZen |
| tools/rec/index.html:1325 | 3 | vPt, vPlate, vAc |
| tools/rec/index.html:1327 | 3 | realG, lcdG, c3 |
| tools/rec/index.html:2387 | 3 | c3, lcdG, realG |
| tools/rec/index.html:2400 | 2 | lcdG, realG |
| tools/rec/index.html:2401 | 2 | realG, lcdG |
| tools/rec/index.html:3245 | 34 | bPt, bUpper, bZen, bZone, c3, hit, judgeWins, lcdG, melonApprox, melonLeft, melonPhase, mode, modeEra, modeHint, modeHints, nextMark, parCount, parallel, pendingReward, prevStage, rare, realG, returnHit, revive, rewardHint, stage, tags, ticket, vAc, vPlate, vPt, zegapainMoonlightOn, zegapainSystemOn, zenchou |

展開キー延べ 50、重複除去後 34。各キーの明示行をassert。リスト外は既定拒否。

## ID形式の確認

tools/rec/index.html:1036：Date.now().toString(36) + Math.random().toString(36).slice(2,7)。初期版8f17879でも同式（B293作業時にローカルgitで確認、生成器は履歴を読まない）。固定長にせず、英数字・ハイフン1〜64字を保持する。既存架空旧形式 a / c20 / s-test / synthetic-0 / entry-0 / store-0 と大文字・UUID形式を照合。ID再発行、参照不明や重複の黙示正規化はしない。

## 調査方法とパス表記

- session は終了済み sessions[] と稼働中 cur の共通形、ev は session.events[]、entry は entries[]、store は stores[]。配列要素は []。{unknown} は未知の拒否を表す。容器は探索専用（宛先「—（容器）」・セル掲載は除外）、明示した子パスだけを個別判定し丸ごと出力しない。
- VMで全MACHINES・defs・machine-masterを展開。選択肢生成関数、map、spread、optionLabelsを展開し、保存先 setup / sel / hitSel / keys / rare / 数値フィールドへ写像。banchobd・zegapain のクロージャ内定義も別VMで展開。ネットワーク・DOM・保存APIは与えない。
- 字句解析で文字列・コメントを除外し、括弧深度を追って直接代入、オブジェクト生成、push、Object.assign、拡張 record を抽出。基準版で確認した別名と保存経路を明示的に補完する。汎用の完全なJS解析器ではない。動的キーと未知取込は下記で明示する。
- 同じパスの選択肢は全機種の和集合で掲載するが、実装時には機種・type・extraごとの定義一致が必要。文字列の自由入力混入経路があれば除外を優先する。

実行時に確認した機種：banchobd（押忍！番長番付）、generic（汎用）、hibireturn（ハイビリターン30）、karakuri2（からくりサーカス2）、tokyoghoul（東京喰種）、vivy（ViVY）、zegapain（ゼーガペインETR）。機種マスタ 85件。

架空データによる実関数検査：全7機種×現行/旧moneyの14ケースで fixSession/fixMoney と ext.onStart を実行し、観測した葉 92パスが表に存在することをassertした。全UI経路を実行した証明ではない。

## 範囲コード

全コードは暗黙変換なし。不一致は空欄＋除外件数。列挙の和集合を全機種共通の許可値として使わず、出どころの機種・イベント・定義と照合する。

| コード | 定義 |
| --- | --- |
| INT0 | number：0以上の安全な整数 |
| INT | number：安全な整数（負も可） |
| NUM | number：有限数 |
| POS | number：0超の有限数 |
| ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致 |
| CONST | コード定数と型も含めて完全一致 |
| BOOL | boolean：true または false |
| ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） |
| DATE | string：YYYY-MM-DD、実在日 |
| ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） |
| NAME | string：元の値に改行・タブ・制御文字がないことを確認し前後空白除去、最大200字、RAW/stringValue |

## 全パス

| パス | 区分 | 出どころ | 型 | 入力の種類 | 範囲コード | 値の範囲 | 分析表での扱い | 判定 | 理由 | 裁定ID |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| areaOrder | その他 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | B293 |
| entry | その他 | js/defs/banchobd.js:82 / js/defs/zegapain.js:46 / tools/rec/index.html:4007 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| entry.cashIn | 簡易収支 | tools/rec/index.html:4007 | number | 数値入力 | INT0 | number：0以上の安全な整数 | M10 | 許可 | 保存経路と値の生成元を確認 | — |
| entry.cashOut | 簡易収支 | tools/rec/index.html:4007 | number | 数値入力 | INT0 | number：0以上の安全な整数 | M11 | 許可 | 保存経路と値の生成元を確認 | — |
| entry.cond | 簡易収支 | tools/rec/index.html:1407 / tools/rec/index.html:4007 / tools/rec/index.html:4010 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| entry.cond.exch | 簡易収支 | tools/rec/index.html:1375 / tools/rec/index.html:1408 | number | コード決定 | — | 有限数 > 0 | 除外 | 除外 | B292固定列照合：M列に宛先なし、Sは台・出来事のみ；保存経路と値の生成元を確認；直接代入・更新 | — |
| entry.cond.exchPer1000 | 簡易収支 | tools/rec/index.html:1375 / tools/rec/index.html:4007 | number | 数値入力 | POS | number：0超の有限数 | M9 | 許可 | 保存経路と値の生成元を確認 | — |
| entry.cond.id | 簡易収支 | tools/rec/index.html:1375 | string | コード決定 | — | コード生成・選択 | 除外 | 除外 | B292固定列照合：M列に宛先なし、Sは台・出来事のみ；保存経路と値の生成元を確認 | — |
| entry.cond.kind | 簡易収支 | tools/rec/index.html:1375 | string | コード決定 | — | slot / pachinko | 除外 | 除外 | B292固定列照合：M列に宛先なし、Sは台・出来事のみ；保存経路と値の生成元を確認 | — |
| entry.cond.label | 簡易収支 | tools/rec/index.html:1375 / tools/rec/index.html:3938 | string | コード決定 / 自由入力 | — | コード生成・選択；任意文字列 | 除外 | 除外 | 保存経路と値の生成元を確認；店舗条件ラベルのコピー；条件名の原文は除外。P表の名前ラベル列を削除 | B292 |
| entry.cond.lend | 簡易収支 | tools/rec/index.html:1375 / tools/rec/index.html:4007 | number | 数値入力 | POS | number：0超の有限数 | M8 | 許可 | 保存経路と値の生成元を確認 | — |
| entry.cond.replayLimit | 簡易収支 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array / object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | B293 |
| entry.cond.replayLimit.mode | 簡易収支 | tools/rec/index.html:1418 | string | 選択肢 | — | unset / none / fixed | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| entry.cond.replayLimit.value | 簡易収支 | tools/rec/index.html:1418 | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| entry.cond.replayUnit | 簡易収支 | tools/rec/index.html:1375 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | 数値入力 | — | 有限数 > 0 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| entry.cond.stockView | 簡易収支 | tools/rec/index.html:1375 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定 | — | payable | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| entry.cond.{unknown} | 簡易収支 | tools/rec/index.html:4426; tools/rec/index.html:4431; tools/rec/index.html:1322 | array / boolean / number / object / string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外；動的キー・未知名を許可しない；未知の拒否；未知の拒否。原本は保持、分析は全型・全子孫を除外して件数だけ数える | B292 |
| entry.createdAt | 簡易収支 | tools/rec/index.html:1025 / tools/rec/index.html:4007 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | M19 | 許可 | 保存経路と値の生成元を確認 | — |
| entry.date | 簡易収支 | tools/rec/index.html:1405 / tools/rec/index.html:4007 / tools/rec/index.html:4008 | string | コード決定 / 数値入力（日付選択） | DATE | string：YYYY-MM-DD、実在日 | M2 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| entry.deposit | 簡易収支 | tools/rec/index.html:4007 | number | 数値入力 | INT0 | number：0以上の安全な整数 | M13 | 許可 | 保存経路と値の生成元を確認 | — |
| entry.id | 簡易収支 | tools/rec/index.html:1036 / tools/rec/index.html:1402 / tools/rec/index.html:4007 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | M1 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| entry.kind | 簡易収支 | tools/rec/index.html:1403 / tools/rec/index.html:4007 / tools/rec/index.html:4008 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["pachinko","slot"] | M3 | 許可 | 保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| entry.linkedSessionId | 簡易収支 | tools/rec/index.html:1036 / tools/rec/index.html:1411 / tools/rec/index.html:4007 / tools/rec/index.html:4012 / tools/rec/index.html:4015 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | M18 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| entry.machine | 簡易収支 | tools/rec/index.html:1404 / tools/rec/index.html:4007 / tools/rec/index.html:4008 | string | 自由入力 | NAME | string：元の値に改行・タブ・制御文字がないことを確認し前後空白除去、最大200字、RAW/stringValue | M4 | 許可 | 保存経路と値の生成元を確認；名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue；直接代入・更新 | B292 |
| entry.machineTyped | 簡易収支 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| entry.memo | 簡易収支 | tools/rec/index.html:1412 / tools/rec/index.html:4011 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| entry.mid | 簡易収支 | js/machine-master.js:16 / tools/rec/index.html:4007 / tools/rec/index.html:4008 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["p0001","p0002","p0003","p0004","s0001","s0002","s0003","s0004","s0005","s0006","s0007","s0008","s0009","s0010","s0011","s0012","s0013","s0014","s0015","s0016","s0017","s0018","s0019","s0020","s0021","s0022","s0023","s0024","s0025","s0026","s0027","s0028","s0029","s0030","s0031","s0032","s0033","s0034","s0035","s0036","s0037","s0038","s0039","s0040","s0041","s0042","s0043","s0044","s0045","s0046","s0047","s0048","s0049","s0050","s0051","s0052","s0053","s0054","s0055","s0056","s0057","s0058","s0059","s0060","s0061","s0062","s0063","s0064","s0065","s0066","s0067","s0068","s0069","s0070","s0071","s0072","s0073","s0074","s0075","s0076","s0077","s0078","s0079","s0080","s0081"] | M5 | 許可 | 保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| entry.storeId | 簡易収支 | tools/rec/index.html:1036 / tools/rec/index.html:1409 / tools/rec/index.html:4007 / tools/rec/index.html:4009 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | M6 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| entry.storeName | 簡易収支 | tools/rec/index.html:1410 / tools/rec/index.html:4007 / tools/rec/index.html:4009 | string | 自由入力 | NAME | string：元の値に改行・タブ・制御文字がないことを確認し前後空白除去、最大200字、RAW/stringValue | M7 | 許可 | 保存経路と値の生成元を確認；名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue；直接代入・更新 | B292 |
| entry.updatedAt | 簡易収支 | tools/rec/index.html:1025 / tools/rec/index.html:4007 / tools/rec/index.html:4012 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | M20 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| entry.withdraw | 簡易収支 | tools/rec/index.html:4007 | number | 数値入力 | INT0 | number：0以上の安全な整数 | M12 | 許可 | 保存経路と値の生成元を確認 | — |
| entry.{unknown} | 簡易収支 | tools/rec/index.html:4426; tools/rec/index.html:4431; tools/rec/index.html:1322 | array / boolean / number / object / string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外；動的キー・未知名を許可しない；未知の拒否；未知の拒否。原本は保持、分析は全型・全子孫を除外して件数だけ数える | B292 |
| ev | その他 | tools/rec/index.html:2050 / tools/rec/index.html:2053 / tools/rec/index.html:3101 / tools/rec/index.html:3129 / tools/rec/index.html:3613 / tools/rec/index.html:3686 / tools/rec/index.html:4025 / tools/rec/index.html:4547 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| ev.acId | 出来事 | tools/rec/index.html:1036 / tools/rec/index.html:2050 / tools/rec/index.html:2493 / tools/rec/index.html:2497 / tools/rec/index.html:2507 / tools/rec/index.html:2545 / tools/rec/index.html:2546 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.add | 出来事 | js/defs/banchobd.js:45 / tools/rec/index.html:2050 / tools/rec/index.html:2420 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.after | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:3201 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない | B293 |
| ev.after.edBlueS | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edBlueW | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edBrz1 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edBrz2 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edBrz3 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edBrz4 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edGold4 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edGold5 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edRainbow | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edRedS | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edRedW | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edSilver | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edWhiteS | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.edWhiteW | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.elizabeth | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.estella | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.five | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.four | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.grace | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.matsumoto | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.ophelia | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.six | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.three | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.two | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.after.vivy | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.afterMark | 出来事 | tools/rec/index.html:2608 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["有馬失敗後"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.at | 出来事 | tools/rec/index.html:1025 / tools/rec/index.html:2050 / tools/rec/index.html:2053 / tools/rec/index.html:4071 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | E5 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.atG | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:980 (vivy) | number | 数値入力 / 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.aux | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2489 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない | B293 |
| ev.aux.henkan | 出来事 | tools/rec/index.html:2486 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lv1","lv2","lv3","none"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.aux.how | 出来事 | tools/rec/index.html:2486 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["henkan","real","replay"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.before | 出来事 | tools/rec/index.html:3120 / tools/rec/index.html:3133 / tools/rec/index.html:3201 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | object / string | 自由入力 | — | edFixではEDカウントobject。extraFixでは自由文を含む訂正前本文のため全体除外；任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用 | — |
| ev.before.edBlueS | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edBlueW | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edBrz1 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edBrz2 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edBrz3 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edBrz4 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edGold4 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edGold5 | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edRainbow | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edRedS | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edRedW | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edSilver | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edWhiteS | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.edWhiteW | 出来事 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.elizabeth | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.estella | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.five | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.four | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.grace | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.matsumoto | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.ophelia | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.six | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.three | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.two | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.before.vivy | 出来事 | tools/rec/index.html:979 (vivy) | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| ev.beforeSel | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:3120 / tools/rec/index.html:3133 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない | B293 |
| ev.beforeSel._key_czCard | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._key_level | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lv2"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._key_opp | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","ayato","shachi","tokuto","unknown","yamori"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._key_payout | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["p2161","p2161x2","p2161x3","p411","p619"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._key_result | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lose","win"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._key_screen | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._key_stage | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["dagashi","other","park"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._key_trophy | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._melonAt | 出来事 | tools/rec/index.html:3118 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_by.tag | 出来事 | tools/rec/index.html:3118 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "1G連" | 除外 | 除外 | extraFix：選択オブジェクトをコピー。自由文はbefore側；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ev.beforeSel._set_by.until | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | CONST | コード定数と型も含めて完全一致：["hitEnd"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_color.ifTag | 出来事 | tools/rec/index.html:3118 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "天国" | 除外 | 除外 | extraFix：選択オブジェクトをコピー。自由文はbefore側；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ev.beforeSel._set_color.tag | 出来事 | tools/rec/index.html:3118 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "次回天国濃厚" | 除外 | 除外 | extraFix：選択オブジェクトをコピー。自由文はbefore側；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ev.beforeSel._set_color.until | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | CONST | コード定数と型も含めて完全一致：["nextHit"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_screen.mode | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常D期待度UP","通常D濃厚"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_screen.span | 出来事 | tools/rec/index.html:3118 | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[1,2,3,5] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_serif.melonLeft | 出来事 | tools/rec/index.html:3118 | number | 選択肢 | CONST | コード定数と型も含めて完全一致：[1] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_serif.mode | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["通常C濃厚","通常D濃厚"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_serif.reward | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT以上","AT＋上位","幕間以上"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_serif.span | 出来事 | tools/rec/index.html:3118 | number | 選択肢 | CONST | コード定数と型も含めて完全一致：[1] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_voice.approx | 出来事 | tools/rec/index.html:3118 | boolean | 選択肢 | CONST | コード定数と型も含めて完全一致：[true] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_voice.melonLeft | 出来事 | tools/rec/index.html:3118 | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[1,3] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._set_voice.reward | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT以上","AT＋上位","幕間以上"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel._tag_color | 出来事 | tools/rec/index.html:3118 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "モード示唆" | 除外 | 除外 | extraFix：選択オブジェクトをコピー。自由文はbefore側；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ev.beforeSel._tag_feather | 出来事 | tools/rec/index.html:3118 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "設定示唆" | 除外 | 除外 | extraFix：選択オブジェクトをコピー。自由文はbefore側；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ev.beforeSel._tag_screen | 出来事 | tools/rec/index.html:3118 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "モード示唆" | 除外 | 除外 | extraFix：選択オブジェクトをコピー。自由文はbefore側；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ev.beforeSel._tag_wipe | 出来事 | tools/rec/index.html:3118 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "設定示唆" | 除外 | 除外 | extraFix：選択オブジェクトをコピー。自由文はbefore側；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ev.beforeSel.aori | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["あり","なし"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.by | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["不明","🍉スイカ","🍒チェリー","🔁リプ2連"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.card | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["botan","cheer","cliff300","kongou","mai","no900","rabbit200","rival","rock100","shatei","todoroking","togoA","togoB","unknown","チアリーダー","トドロキング","不明","兎跳び（200pt以内）","岩運び（100pt以内）","崖腹筋（300pt以内）","牡丹","舎弟","舞衣","轟子園（100・200・400）","轟子園（200・400・600）","轟子園（900pt否定）","轟＆ライバル","鋼鉄"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.chara | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["ジョージ","ミンシア","リーゼロッテ","ヴィルマ"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.color | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["未確認","白","紫","緑","虹","赤","青","黄"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.czCard | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama","亜門鋼太朗","月山習","有馬貴将","梟","真戸呉緒","神代利世","笛口雛実","金木研","金木研（喰種）","鈴屋什造","霧嶋董香","霧嶋董香（喰種）"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.endScreen | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["カミナギ","キョウ","キョウ＆カミナギ＆シズノ","キョウ＆ハル＆シズノ","シズノ①","シズノ②","シン＆アビス","ヒロイン","全員集合","敵キャラ","未確認"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.event | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["basket","curling","robocon","shodo","soccer","カーリング","サッカー","バスケ","ロボコン","書道"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.feather | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["白","紫","緑","虹","赤","青","黄"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.flash | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1回","3回"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.from | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["keepConfirmed","reached","resetConfirmed","resetGuess","resetNoAt","stage","unknown"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.gold | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["あり","なし","未確認"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.grade | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["kagami","normal","strong","強","通常","鏡"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.key | 出来事 | tools/rec/index.html:3118 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1段階上昇","2段階上昇","3段階上昇","4段階上昇","booksGood","bookworm","char0","char1","char10","char11","char12","char13","char14","char15","char16","char17","char18","char19","char2","char20","char21","char22","char23","char24","char25","char26","char27","char28","char29","char3","char30","char4","char5","char6","char7","char8","char9","ec_hinami","ec_hinami_g","ec_kaneki","ec_kaneki_g","ec_rize","ec_rize_g","ec_touka","ec_touka_g","ec_tsukiyama","ec_tsukiyama_g","enjoy","evenDinner","frame0","frame1","frame2","frame3","frame4","frame5","frame6","frame7","g13","g23","g33","ivg_135","ivg_246","ivg_2ji","ivg_3ji","ivg_dinner","ivg_eat","ivg_no600","ivg_now","ivg_party","keepConfirmed","miss","o1000m7","o456","o666","resetConfirmed","resetGuess","sorry","specialNight","strangeScent","zg100_noUp","zg150_noUp","zg150_up","zg200_noUp","zg200_none","zg250_noUp","zg250_up","zg300_noUp","zg400_none","zg500_noUp","zg50_noUp","zg50_up","zg600_noUp","zg600_up","その他","セブンインパクト","ゼーガアタック","ハル決戦","上乗せ","不明","夢限進化ゾーン","最終Lv 0","最終Lv 1","最終Lv 2","最終Lv 3","最終Lv 4","終了","継続","開始Lv 0","開始Lv 1","開始Lv 2","開始Lv 3","開始Lv 4"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.kind | 出来事 | tools/rec/index.html:3118 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["eyecatch","inviteG","inviteSet","move","over","resetJudge","spirit","subLcdChar","subLcdFrame","weakCherryMiss","zegaAtEvent","zegaCzLevel","zenchouG","その他","ビクトリーチャージ","ライバルボーナス"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.kitei | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["100","200","300","400","50","500","600","700","800","900","unknown","未確認"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.label | 出来事 | tools/rec/index.html:3118 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1000-7 OVER","100G 前兆・移行なし","150G 前兆→東京上空","150G 前兆・移行なし","1時35分に…","200G 前兆なし","200G 前兆・移行なし","250G 前兆→東京上空","250G 前兆・移行なし","2時46分に…","2時までに…","300G 前兆・移行なし","3時までに…","400G 前兆なし","456 OVER","500G 前兆・移行なし","50G 前兆→東京上空","50G 前兆・移行なし","600G 前兆→東京上空","600G 前兆・移行なし","666 OVER","AT中の契機：その他","AT中の契機：セブンインパクト","AT中の契機：ゼーガアタック","AT中の契機：ハル決戦","AT中の契機：上乗せ","AT中の契機：夢限進化ゾーン","AT中の契機：終了","AT中の契機：継続","CZレベル：1段階上昇","CZレベル：2段階上昇","CZレベル：3段階上昇","CZレベル：4段階上昇","CZレベル：不明","CZレベル：最終Lv 0","CZレベル：最終Lv 1","CZレベル：最終Lv 2","CZレベル：最終Lv 3","CZレベル：最終Lv 4","CZレベル：開始Lv 0","CZレベル：開始Lv 1","CZレベル：開始Lv 2","CZレベル：開始Lv 3","CZレベル：開始Lv 4","サブ液晶 キャラ：アビス","サブ液晶 キャラ：アーク","サブ液晶 キャラ：イゾラ","サブ液晶 キャラ：ウシオ","サブ液晶 キャラ：カノウ","サブ液晶 キャラ：カミナギ","サブ液晶 キャラ：カワグチ","サブ液晶 キャラ：キョウ","サブ液晶 キャラ：クリス","サブ液晶 キャラ：シズノ","サブ液晶 キャラ：シマ","サブ液晶 キャラ：シン","サブ液晶 キャラ：タルボ","サブ液晶 キャラ：ツクルナ","サブ液晶 キャラ：ディータ","サブ液晶 キャラ：トガ","サブ液晶 キャラ：トミガイ","サブ液晶 キャラ：ナツミ","サブ液晶 キャラ：ハヤセ","サブ液晶 キャラ：ハル","サブ液晶 キャラ：フォセッタ","サブ液晶 キャラ：ミサキ","サブ液晶 キャラ：ミズキ","サブ液晶 キャラ：ミナト","サブ液晶 キャラ：メイエン","サブ液晶 キャラ：メイユー","サブ液晶 キャラ：メイヴェル","サブ液晶 キャラ：リチェルカ","サブ液晶 キャラ：ルーシェン","サブ液晶 キャラ：ルーパ","サブ液晶 キャラ：レムレス","サブ液晶 枠色：桃","サブ液晶 枠色：白","サブ液晶 枠色：紫","サブ液晶 枠色：緑","サブ液晶 枠色：赤","サブ液晶 枠色：青","サブ液晶 枠色：黄","サブ液晶 枠色：黒","パーティーの時間は未定だ","リセット確認","不思議な香りだ","今すぐ…","今夜のディナーを楽しもう","偶にはディナーでもどうだい","僕としたことがすまない","君はなかなかの活字中毒らしいね","喰うか喰われるかは君次第だ","存分に楽しもうじゃないか","据え置き確認","推定のまま","最悪の事態にはならないだろう","月山習","月山習（喰種化）","本は良いよね…","残り10G","残り20G","残り30G","特別な夜を楽しもうじゃないか","神代利世","神代利世（喰種化）","笛口雛実","笛口雛実（喰種化）","精神世界中の弱🍒ハズレ","金木研","金木研（喰種化）","霧嶋董香","霧嶋董香（喰種化）"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.lamp | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["未確認","白","紫","緑","虹","赤","青","黄"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.level | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1","2","3","4","5","Lv2","未確認"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.machiko | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["あり","なし"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.medal | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["なし","青","黄色","黒"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.mode | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["kagami","nio","panda","rocky","silhouette","soujiro","unknown","ろっきー","シルエット","パンダ","不明","仁王","宗次郎","鏡"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.n | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["222","246","456","666"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.on | 出来事 | tools/rec/index.html:3118 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.opp | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","ayato","shachi","tokuto","unknown","yamori","ヤモリ","不明","亜門","有馬貴将","特等ら","霧嶋絢都","鯱"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.opponent | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["K5","elizabeth","k5","kakitani","matsumoto","ophelia","unknown","エリザベス","オフィーリア","サキ","チャッピー","ノリオ","マダラ","マツモト","不明","垣谷","巌","鏡"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.payout | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["2161","2161×2","2161×3","411","619","p2161","p2161x2","p2161x3","p411","p619"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.result | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lose","win","勝利","失敗","成功","敗北","未確認","突入せず"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.reward | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","add","episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","上乗せ","不明","幕間チャンス","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.screen | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta","あんていく全員集合","しろがね","アンジェリーナ","エステラ","エレオノール","エレオノール（笑顔）","ギイ＆オリンピア","クマ","ビーチ","ピエロ","フェイスレス","フランシーヌ人形","マツモト変形","ミニキャラ","リーゼ","ルシール＆アンジェリーナ","亜門＆真戸","全員集合","勝","四方＆イトリ＆ウタ","夕方","応援団","手","手を伸ばす","抱きしめる","操と雫","敵4人","星空","昼","最古の四人","未確認","歯車","牡丹とサキの舎弟","真夜中のサーカス","祈るフランシーヌ","神代利世","稲妻","笑顔のフランシーヌ","笛口親子","舞衣と牡丹","花火","見つめる","金木研","金木＆霧嶋","鈴屋＆篠原","鳴海","鳴海＆勝"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.serif | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["アンジェリーナ：主さんは","エレオノール：フランスの","エレオノール：幼い頃","ピエロ：あと一歩","ピエロ：動く兆し","ピエロ：完成するといいこと","ピエロ：小役で完成","ピエロ：楽しみな時間","ピエロ：次の運命盤は","ピエロ：複数の種類","ピエロ：邪悪な気配","フランシーヌ：いつかまた"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.stage | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["arayashiki","dagashi","deftera","evening","lastEntangle","maihama","metal","nier","other","park","satsuei","school","sunrise","zodiac","その他","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","公園","勝","北極デフテラ","夕方","学校","引き継ぎ","才賀善治屋敷 夕方","舞浜","訪れし者","駄菓子屋","鳴海"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.trig | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1000枚","2000枚","500枚","8連","CCC以外のCZ中当選","その他","不明","初当り","超番長ボーナス"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.trophy | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen","なし","イナズマ","ケロット柄","レインボー","喰柄","未確認","虹","見逃した","金","銀","銅","黒"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.voice | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["botan","copanda","kaoru","kongou","machiko","mai","misao","panda","shatei","soujiro","todorokiDefault","todorokiNear","unknown","あなたの運命が変わるかも〜","あるるかんがある限り〜","ぐお〜！（パンダ）","ぐわ〜っはっはっは！（鋼鉄）","すぐそばまで来ているようです","そろそろ始まるかなぁ？（牡丹）","よっしゃあ！（轟）","キュー！（コパンダ）","ゴーゴー！その調子だよ！（舞衣）","チャンスよろしく！（宗次郎）","不明・その他","人生はそういうものだよ","仕上がってきたな！（薫）","何かを感じます","何を恐れることがある","俺をしろがねと呼びな","僕は僕さ","女神が留守のようです","応援するね！（操）","私の名前はしろがね","轟く〜ん！（マチ子）","近づいてきているようです","鍛えるっす〜（舎弟）","鍛錬あるのみ！（轟）"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.wipe | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["なし","スポットライトのみ","＋あるるかんアップ","＋あるるかんシルエット"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.x | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["最終幕","白","緑","赤","青"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeSel.zone | 出来事 | tools/rec/index.html:3118 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","不明"] | S | 許可 | extraFix：選択オブジェクトをコピー。自由文はbefore側 | — |
| ev.beforeTags | 出来事 | tools/rec/index.html:1892 / tools/rec/index.html:4081 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| ev.bites | 出来事 | js/defs/tokyoghoul.js:111 (tokyoghoul) / tools/rec/index.html:2050 | number | 数値入力 / 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.bitesEnding | 出来事 | js/defs/tokyoghoul.js:111 (tokyoghoul) | boolean | 選択肢 | CONST | コード定数と型も含めて完全一致：true | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.bitesStage | 出来事 | js/defs/tokyoghoul.js:111 (tokyoghoul) | number | 選択肢 | INT0 | number：0以上の安全な整数；東京喰種の定義：1〜5 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.bitesTable | 出来事 | js/defs/tokyoghoul.js:111 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["A","B","C","D","E","極","百足覚醒","超"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.c3 | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2053 | number | 数値入力 | INT0 | number：0以上の安全な整数 | E9 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.card | 出来事 | tools/rec/index.html:2497 / tools/rec/index.html:2507 / tools/rec/index.html:951 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["b1","b2","gold","r1","r2","w1","w2","白①","白②","赤①","赤②","金","青①","青②"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.chara | 出来事 | tools/rec/index.html:2420 / tools/rec/index.html:682 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["あるるかん","オリンピア","グリモルディ","ジャックオーランターン","鳴海"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.cr | 出来事 | tools/rec/index.html:1977 / tools/rec/index.html:2050 | number | 数値入力 | INT0 | number：0以上の安全な整数 | E18 | 許可 | 保存経路と値の生成元を確認；実戦の持ちメダル・クレジット。店の貯玉口座残高ではない。既存収支・AT/CZ差枚の計算元 | B293 |
| ev.diff | 出来事 | tools/rec/index.html:2743 / tools/rec/index.html:2826 / tools/rec/index.html:2893 / tools/rec/index.html:3304 | number | コード決定 | INT | number：安全な整数（負も可） | S | 許可 | 保存オブジェクトのメンバー；既存midDiffの計算値 | — |
| ev.edId | 出来事 | tools/rec/index.html:1036 / tools/rec/index.html:2050 / tools/rec/index.html:2516 / tools/rec/index.html:2824 / tools/rec/index.html:3201 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.edited | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:3119 / tools/rec/index.html:3133 / tools/rec/index.html:4070 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.endPt | 出来事 | js/defs/banchobd.js:28 / tools/rec/index.html:2050 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.exAt | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2497 / tools/rec/index.html:2507 / tools/rec/index.html:2546 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.extra | 出来事 | js/defs/banchobd.js:23 / js/defs/banchobd.js:25 / js/defs/banchobd.js:28 / js/defs/banchobd.js:31 / js/defs/banchobd.js:33 / js/defs/banchobd.js:35 / js/defs/banchobd.js:38 / js/defs/banchobd.js:39 / js/defs/banchobd.js:40 / js/defs/banchobd.js:42 / js/defs/banchobd.js:45 / js/defs/banchobd.js:49 / js/defs/banchobd.js:63 / js/defs/banchobd.js:81 / js/defs/banchobd.js:92 (banchobd) / js/defs/tokyoghoul.js:122 (tokyoghoul) / js/defs/zegapain.js:27 / js/defs/zegapain.js:62 / js/defs/zegapain.js:73 / tools/rec/index.html:2019 / tools/rec/index.html:2050 / tools/rec/index.html:2180 / tools/rec/index.html:2447 / tools/rec/index.html:2517 / tools/rec/index.html:3030 / tools/rec/index.html:3093 / tools/rec/index.html:3105 / tools/rec/index.html:3139 / tools/rec/index.html:3153 / tools/rec/index.html:751 (karakuri2) / tools/rec/index.html:864 (hibireturn) | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1G連告知","EDランプ","pt修正","ステージ","セリフ","チャージ結果","トップランプ","フェザーランプ","前兆ステージ","前兆失敗","喰種対決","対決","後半の色","枚数表示","激情ジャッジ","番番ゾーン終了","番番ゾーン開始","番記者","番長カード","示唆","精神世界","継続","規定到達","開始ステージ修正","🍉残り"] | E13 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.fields | 出来事 | 仕様§5-3 E21。現行readNumFieldsはev直下へspreadする | object | コード決定（旧取込は未確認） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；配下ごと除外。現行のfieldsはev直下へ展開される。E21は容器の存在ではなく許可値の有無で判定 | B293 |
| ev.fixOf | 出来事 | tools/rec/index.html:1036 / tools/rec/index.html:2050 / tools/rec/index.html:3120 / tools/rec/index.html:3133 / tools/rec/index.html:4081 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.from | 出来事 | tools/rec/index.html:3075 / tools/rec/index.html:3083 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.fromPending | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2610 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.fromZen | 出来事 | tools/rec/index.html:2493 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["前兆中"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.gain | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:980 (vivy) | number | 数値入力 / 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.hit | 出来事 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:30 (tokyoghoul) / js/defs/zegapain.js:128 (zegapain) / tools/rec/index.html:2610 / tools/rec/index.html:2685 / tools/rec/index.html:2708 / tools/rec/index.html:2709 / tools/rec/index.html:2713 / tools/rec/index.html:2727 / tools/rec/index.html:2732 / tools/rec/index.html:2823 / tools/rec/index.html:2892 / tools/rec/index.html:654 (generic) / tools/rec/index.html:694 (karakuri2) / tools/rec/index.html:839 (hibireturn) / tools/rec/index.html:942 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.hitSel | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2610 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない | B293 |
| ev.hitSel._set_notice.tag | 出来事 | tools/rec/index.html:824 (hibireturn) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "次回天国濃厚"；"超ハイビ" | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| ev.hitSel._set_notice.until | 出来事 | tools/rec/index.html:824 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["nextHit","stageEnd"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.hitSel._set_reel.tag | 出来事 | tools/rec/index.html:833 (hibireturn) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "超ハイビ" | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| ev.hitSel._set_reel.until | 出来事 | tools/rec/index.html:833 (hibireturn) | string | 選択肢 | CONST | コード定数と型も含めて完全一致：["stageEnd"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.hitSel.kiteiCands[] | 出来事 | tools/rec/index.html:2579 | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[100,150,200,250,300,400,50,500,600] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.hitSel.kiteiG | 出来事 | tools/rec/index.html:2579 | number | 選択肢/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.hitSel.notice | 出来事 | tools/rec/index.html:824 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["SPテンパイ音＋BIG","SPテンパイ音＋REG","その他のプレミアム点滅","プレミアム点滅＋SPテンパイ音","無音","片側だけ高速点滅","通常点灯"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.hitSel.reel | 出来事 | tools/rec/index.html:833 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["7揃い","BAR揃い","ハイビスカス揃い"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.hitSel.trig | 出来事 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:47 (tokyoghoul) / js/defs/zegapain.js:127 (zegapain) / tools/rec/index.html:691 (karakuri2) / tools/rec/index.html:822 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.hitSel.type | 出来事 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:30 (tokyoghoul) / js/defs/zegapain.js:128 (zegapain) / tools/rec/index.html:654 (generic) / tools/rec/index.html:694 (karakuri2) / tools/rec/index.html:839 (hibireturn) / tools/rec/index.html:942 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.hitSel.where | 出来事 | tools/rec/index.html:682 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["その他・未確認","前兆ステージ","訪れし者"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.id | 出来事 | tools/rec/index.html:1036 / tools/rec/index.html:2050 / tools/rec/index.html:2053 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | E3 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.keys | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2061 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| ev.keys.czCard | 出来事 | js/defs/tokyoghoul.js:51 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.keys.level | 出来事 | tools/rec/index.html:2050 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lv2"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.keys.opp | 出来事 | js/defs/tokyoghoul.js:87 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","ayato","shachi","tokuto","unknown","yamori"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.keys.payout | 出来事 | tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["p2161","p2161x2","p2161x3","p411","p619"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.keys.result | 出来事 | js/defs/tokyoghoul.js:87 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lose","win"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.keys.screen | 出来事 | js/defs/banchobd.js:1 (banchobd) / js/defs/tokyoghoul.js:80 (tokyoghoul) / tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.keys.stage | 出来事 | js/defs/banchobd.js:56 (banchobd) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["dagashi","other","park"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.keys.trophy | 出来事 | js/defs/tokyoghoul.js:80 (tokyoghoul) / tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.kiteiCands[] | 出来事 | tools/rec/index.html:2579 | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[100,150,200,250,300,400,50,500,600] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.kiteiG | 出来事 | tools/rec/index.html:2579 | number | 選択肢/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.lamp | 出来事 | tools/rec/index.html:2493 / tools/rec/index.html:945 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["blue","green","white","yellow","白","緑","青","黄"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.lcdG | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2053 / tools/rec/index.html:4073 | number | 数値入力 | INT0 | number：0以上の安全な整数 | E8 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.medal | 出来事 | tools/rec/index.html:2743 / tools/rec/index.html:2826 / tools/rec/index.html:2893 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用 | — |
| ev.melonAt | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:3042 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.mode | 出来事 | tools/rec/index.html:1343 / tools/rec/index.html:2050 / tools/rec/index.html:2053 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["at","cz","normal"] | E10 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.n | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2803 / tools/rec/index.html:3093 / tools/rec/index.html:3139 | number | 数値入力 | INT0 | number：0以上の安全な整数 | E17 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.nocount | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2464 / tools/rec/index.html:2489 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.note | 出来事 | js/defs/banchobd.js:28 / tools/rec/index.html:4075 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| ev.nth | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:3042 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.op | 出来事 | tools/rec/index.html:1036 / tools/rec/index.html:2050 / tools/rec/index.html:2066 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | E4 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.par | 出来事 | tools/rec/index.html:3042 / tools/rec/index.html:3055 / tools/rec/index.html:682 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["unmeiban"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.phase | 出来事 | js/defs/zegapain.js:48 / tools/rec/index.html:2050 / tools/rec/index.html:2468 / tools/rec/index.html:2470 / tools/rec/index.html:2539 / tools/rec/index.html:2552 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["ed","mission","normal","pending","reboot"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.plate | 出来事 | tools/rec/index.html:1126 / tools/rec/index.html:2050 / tools/rec/index.html:2054 | number | 数値入力 | INT0 | Vivyのプレート番号：1〜18；number：0以上の安全な整数 | E12 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.prevCredit | 出来事 | tools/rec/index.html:2743 / tools/rec/index.html:2826 / tools/rec/index.html:2893 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用 | — |
| ev.prevCreditAt | 出来事 | tools/rec/index.html:2743 / tools/rec/index.html:2826 / tools/rec/index.html:2893 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用 | — |
| ev.prevExAt | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2546 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.prevPlate | 出来事 | tools/rec/index.html:1126 / tools/rec/index.html:2050 / tools/rec/index.html:2514 | number | 数値入力/コード決定 | INT0 | Vivyのプレート番号：1〜18；number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.prevPt | 出来事 | js/defs/banchobd.js:63 / tools/rec/index.html:2050 / tools/rec/index.html:2117 / tools/rec/index.html:2514 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.pt | 出来事 | js/defs/banchobd.js:69 / tools/rec/index.html:2050 / tools/rec/index.html:2054 | number | 数値入力 | INT0 | number：0以上の安全な整数 | E11 | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.rareKey | 出来事 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / js/defs/zegapain.js:124 (zegapain) / js/defs/zegapain.js:48 / tools/rec/index.html:2463 / tools/rec/index.html:2464 / tools/rec/index.html:2468 / tools/rec/index.html:2470 / tools/rec/index.html:2489 / tools/rec/index.html:2803 / tools/rec/index.html:647 (generic) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) / tools/rec/index.html:928 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["bell","bellCommon","bento","chance","cherry","cherryK","cherryS","cherryW","kakugan","kakutei","matsumoto","melon","melonS","melonW","other","rep2","rep3","zegaRare0","zegaRare1","zegaRare2","zegaRare3","zegaRare4","zegaRare5","zegaRare6"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.realG | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2053 / tools/rec/index.html:4072 | number | 数値入力 | INT0 | number：0以上の安全な整数 | E7 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.result | 出来事 | tools/rec/index.html:2495 / tools/rec/index.html:2497 / tools/rec/index.html:2507 / tools/rec/index.html:2685 / tools/rec/index.html:2708 / tools/rec/index.html:2713 / tools/rec/index.html:2727 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["at","end","失敗","成功"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.reward | 出来事 | tools/rec/index.html:3042 / tools/rec/index.html:3055 / tools/rec/index.html:3075 / tools/rec/index.html:4077 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| ev.sel | 出来事 | js/defs/banchobd.js:23 / js/defs/banchobd.js:81 / js/defs/zegapain.js:27 / js/defs/zegapain.js:62 / js/defs/zegapain.js:73 / tools/rec/index.html:2019 / tools/rec/index.html:2050 / tools/rec/index.html:2180 / tools/rec/index.html:2447 / tools/rec/index.html:2517 / tools/rec/index.html:2539 / tools/rec/index.html:2617 / tools/rec/index.html:2685 / tools/rec/index.html:2708 / tools/rec/index.html:2713 / tools/rec/index.html:2727 / tools/rec/index.html:2823 / tools/rec/index.html:2892 / tools/rec/index.html:2914 / tools/rec/index.html:3018 / tools/rec/index.html:3029 / tools/rec/index.html:3030 / tools/rec/index.html:3042 / tools/rec/index.html:3055 / tools/rec/index.html:3105 / tools/rec/index.html:3119 / tools/rec/index.html:3133 / tools/rec/index.html:3134 / tools/rec/index.html:3153 / tools/rec/index.html:4077 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| ev.sel._key_czCard | 出来事 | js/defs/tokyoghoul.js:51 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._key_level | 出来事 | tools/rec/index.html:3030 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lv2"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._key_opp | 出来事 | js/defs/tokyoghoul.js:87 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","ayato","shachi","tokuto","unknown","yamori"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._key_payout | 出来事 | tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["p2161","p2161x2","p2161x3","p411","p619"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._key_result | 出来事 | js/defs/tokyoghoul.js:87 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lose","win"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._key_screen | 出来事 | js/defs/banchobd.js:1 (banchobd) / js/defs/tokyoghoul.js:80 (tokyoghoul) / tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._key_stage | 出来事 | js/defs/banchobd.js:56 (banchobd) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["dagashi","other","park"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._key_trophy | 出来事 | js/defs/tokyoghoul.js:80 (tokyoghoul) / tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel._melonAt | 出来事 | tools/rec/index.html:3040 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_by.tag | 出来事 | tools/rec/index.html:861 (hibireturn) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "1G連" | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| ev.sel._set_by.until | 出来事 | tools/rec/index.html:861 (hibireturn) | string | 選択肢 | CONST | コード定数と型も含めて完全一致：["hitEnd"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_color.ifTag | 出来事 | tools/rec/index.html:860 (hibireturn) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "天国" | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| ev.sel._set_color.tag | 出来事 | tools/rec/index.html:860 (hibireturn) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "次回天国濃厚" | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| ev.sel._set_color.until | 出来事 | tools/rec/index.html:860 (hibireturn) | string | 選択肢 | CONST | コード定数と型も含めて完全一致：["nextHit"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_screen.mode | 出来事 | tools/rec/index.html:704 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常D期待度UP","通常D濃厚"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_screen.span | 出来事 | tools/rec/index.html:704 (karakuri2) | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[1,2,3,5] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_serif.melonLeft | 出来事 | tools/rec/index.html:754 (karakuri2) | number | 選択肢 | CONST | コード定数と型も含めて完全一致：[1] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_serif.mode | 出来事 | tools/rec/index.html:754 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["通常C濃厚","通常D濃厚"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_serif.reward | 出来事 | tools/rec/index.html:754 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT以上","AT＋上位","幕間以上"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_serif.span | 出来事 | tools/rec/index.html:754 (karakuri2) | number | 選択肢 | CONST | コード定数と型も含めて完全一致：[1] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_voice.approx | 出来事 | tools/rec/index.html:705 (karakuri2) | boolean | 選択肢 | CONST | コード定数と型も含めて完全一致：[true] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_voice.melonLeft | 出来事 | tools/rec/index.html:705 (karakuri2) | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[1,3] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._set_voice.reward | 出来事 | tools/rec/index.html:705 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT以上","AT＋上位","幕間以上"] | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.sel._tag_color | 出来事 | tools/rec/index.html:860 (hibireturn) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "モード示唆" | 除外 | 除外 | §5-5/§5-9：除外優先；タグ関連は除外；常時除外。型によらず全子孫に適用 | — |
| ev.sel._tag_feather | 出来事 | tools/rec/index.html:842 (hibireturn) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "設定示唆" | 除外 | 除外 | §5-5/§5-9：除外優先；タグ関連は除外；常時除外。型によらず全子孫に適用 | — |
| ev.sel._tag_screen | 出来事 | tools/rec/index.html:704 (karakuri2) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "モード示唆" | 除外 | 除外 | §5-5/§5-9：除外優先；タグ関連は除外；常時除外。型によらず全子孫に適用 | — |
| ev.sel._tag_wipe | 出来事 | tools/rec/index.html:740 (karakuri2) / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 選択肢 | — | "設定示唆" | 除外 | 除外 | §5-5/§5-9：除外優先；タグ関連は除外；常時除外。型によらず全子孫に適用 | — |
| ev.sel.aori | 出来事 | tools/rec/index.html:684 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["あり","なし"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.by | 出来事 | tools/rec/index.html:861 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["不明","🍉スイカ","🍒チェリー","🔁リプ2連"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.card | 出来事 | js/defs/banchobd.js:14 / js/defs/banchobd.js:15 / js/defs/banchobd.js:40 (banchobd ext) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["botan","cheer","cliff300","kongou","mai","no900","rabbit200","rival","rock100","shatei","todoroking","togoA","togoB","unknown","チアリーダー","トドロキング","不明","兎跳び（200pt以内）","岩運び（100pt以内）","崖腹筋（300pt以内）","牡丹","舎弟","舞衣","轟子園（100・200・400）","轟子園（200・400・600）","轟子園（900pt否定）","轟＆ライバル","鋼鉄"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.chara | 出来事 | tools/rec/index.html:791 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["ジョージ","ミンシア","リーゼロッテ","ヴィルマ"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.color | 出来事 | js/defs/banchobd.js:1 (banchobd) / js/defs/banchobd.js:38 (banchobd ext) / js/defs/banchobd.js:92 (banchobd ext) / tools/rec/index.html:860 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["未確認","白","紫","緑","虹","赤","青","黄"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.czCard | 出来事 | js/defs/tokyoghoul.js:51 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","hinami","kaneki","kanekiG","mado","owl","rize","suzuya","touka","toukaG","tsukiyama","亜門鋼太朗","月山習","有馬貴将","梟","真戸呉緒","神代利世","笛口雛実","金木研","金木研（喰種）","鈴屋什造","霧嶋董香","霧嶋董香（喰種）"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.endScreen | 出来事 | js/defs/zegapain.js:1 (zegapain) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["カミナギ","キョウ","キョウ＆カミナギ＆シズノ","キョウ＆ハル＆シズノ","シズノ①","シズノ②","シン＆アビス","ヒロイン","全員集合","敵キャラ","未確認"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.event | 出来事 | js/defs/banchobd.js:42 (banchobd ext) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["basket","curling","robocon","shodo","soccer","カーリング","サッカー","バスケ","ロボコン","書道"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.feather | 出来事 | tools/rec/index.html:842 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["白","紫","緑","虹","赤","青","黄"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.flash | 出来事 | tools/rec/index.html:865 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1回","3回"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.from | 出来事 | js/defs/banchobd.js:31 / tools/rec/index.html:2016 / tools/rec/index.html:2019 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["keepConfirmed","reached","resetConfirmed","resetGuess","resetNoAt","stage","unknown"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.gold | 出来事 | js/defs/banchobd.js:44 (banchobd ext) / js/defs/banchobd.js:45 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["あり","なし","未確認"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.grade | 出来事 | js/defs/banchobd.js:42 (banchobd ext) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["kagami","normal","strong","強","通常","鏡"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.key | 出来事 | js/defs/tokyoghoul.js:1 (tokyoghoul) / js/defs/tokyoghoul.js:30 (tokyoghoul) / js/defs/tokyoghoul.js:9 (tokyoghoul) / js/defs/zegapain.js:27 / js/defs/zegapain.js:6 / js/defs/zegapain.js:78 / tools/rec/index.html:2016 / tools/rec/index.html:2019 / tools/rec/index.html:2050 / tools/rec/index.html:2180 / tools/rec/index.html:2447 / tools/rec/index.html:3105 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1段階上昇","2段階上昇","3段階上昇","4段階上昇","booksGood","bookworm","char0","char1","char10","char11","char12","char13","char14","char15","char16","char17","char18","char19","char2","char20","char21","char22","char23","char24","char25","char26","char27","char28","char29","char3","char30","char4","char5","char6","char7","char8","char9","ec_hinami","ec_hinami_g","ec_kaneki","ec_kaneki_g","ec_rize","ec_rize_g","ec_touka","ec_touka_g","ec_tsukiyama","ec_tsukiyama_g","enjoy","evenDinner","frame0","frame1","frame2","frame3","frame4","frame5","frame6","frame7","g13","g23","g33","ivg_135","ivg_246","ivg_2ji","ivg_3ji","ivg_dinner","ivg_eat","ivg_no600","ivg_now","ivg_party","keepConfirmed","miss","o1000m7","o456","o666","resetConfirmed","resetGuess","sorry","specialNight","strangeScent","zg100_noUp","zg150_noUp","zg150_up","zg200_noUp","zg200_none","zg250_noUp","zg250_up","zg300_noUp","zg400_none","zg500_noUp","zg50_noUp","zg50_up","zg600_noUp","zg600_up","その他","セブンインパクト","ゼーガアタック","ハル決戦","上乗せ","不明","夢限進化ゾーン","最終Lv 0","最終Lv 1","最終Lv 2","最終Lv 3","最終Lv 4","終了","継続","開始Lv 0","開始Lv 1","開始Lv 2","開始Lv 3","開始Lv 4"] | E15 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.kind | 出来事 | js/defs/banchobd.js:39 / js/defs/banchobd.js:44 (banchobd ext) / js/defs/banchobd.js:45 / js/defs/tokyoghoul.js:1 (tokyoghoul) / js/defs/tokyoghoul.js:9 (tokyoghoul) / js/defs/zegapain.js:25 / js/defs/zegapain.js:27 / tools/rec/index.html:2016 / tools/rec/index.html:2019 / tools/rec/index.html:2050 / tools/rec/index.html:2180 / tools/rec/index.html:2447 / tools/rec/index.html:3105 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["eyecatch","inviteG","inviteSet","move","over","resetJudge","spirit","subLcdChar","subLcdFrame","weakCherryMiss","zegaAtEvent","zegaCzLevel","zenchouG","その他","ビクトリーチャージ","ライバルボーナス"] | E14 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.kitei | 出来事 | js/defs/banchobd.js:34 (banchobd ext) / js/defs/banchobd.js:35 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["100","200","300","400","50","500","600","700","800","900","unknown","未確認"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.label | 出来事 | js/defs/tokyoghoul.js:1 (tokyoghoul) / js/defs/tokyoghoul.js:30 (tokyoghoul) / js/defs/tokyoghoul.js:9 (tokyoghoul) / js/defs/zegapain.js:27 / js/defs/zegapain.js:32 / js/defs/zegapain.js:78 / tools/rec/index.html:2016 / tools/rec/index.html:2019 / tools/rec/index.html:2050 / tools/rec/index.html:2180 / tools/rec/index.html:2447 / tools/rec/index.html:3105 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1000-7 OVER","100G 前兆・移行なし","150G 前兆→東京上空","150G 前兆・移行なし","1時35分に…","200G 前兆なし","200G 前兆・移行なし","250G 前兆→東京上空","250G 前兆・移行なし","2時46分に…","2時までに…","300G 前兆・移行なし","3時までに…","400G 前兆なし","456 OVER","500G 前兆・移行なし","50G 前兆→東京上空","50G 前兆・移行なし","600G 前兆→東京上空","600G 前兆・移行なし","666 OVER","AT中の契機：その他","AT中の契機：セブンインパクト","AT中の契機：ゼーガアタック","AT中の契機：ハル決戦","AT中の契機：上乗せ","AT中の契機：夢限進化ゾーン","AT中の契機：終了","AT中の契機：継続","CZレベル：1段階上昇","CZレベル：2段階上昇","CZレベル：3段階上昇","CZレベル：4段階上昇","CZレベル：不明","CZレベル：最終Lv 0","CZレベル：最終Lv 1","CZレベル：最終Lv 2","CZレベル：最終Lv 3","CZレベル：最終Lv 4","CZレベル：開始Lv 0","CZレベル：開始Lv 1","CZレベル：開始Lv 2","CZレベル：開始Lv 3","CZレベル：開始Lv 4","サブ液晶 キャラ：アビス","サブ液晶 キャラ：アーク","サブ液晶 キャラ：イゾラ","サブ液晶 キャラ：ウシオ","サブ液晶 キャラ：カノウ","サブ液晶 キャラ：カミナギ","サブ液晶 キャラ：カワグチ","サブ液晶 キャラ：キョウ","サブ液晶 キャラ：クリス","サブ液晶 キャラ：シズノ","サブ液晶 キャラ：シマ","サブ液晶 キャラ：シン","サブ液晶 キャラ：タルボ","サブ液晶 キャラ：ツクルナ","サブ液晶 キャラ：ディータ","サブ液晶 キャラ：トガ","サブ液晶 キャラ：トミガイ","サブ液晶 キャラ：ナツミ","サブ液晶 キャラ：ハヤセ","サブ液晶 キャラ：ハル","サブ液晶 キャラ：フォセッタ","サブ液晶 キャラ：ミサキ","サブ液晶 キャラ：ミズキ","サブ液晶 キャラ：ミナト","サブ液晶 キャラ：メイエン","サブ液晶 キャラ：メイユー","サブ液晶 キャラ：メイヴェル","サブ液晶 キャラ：リチェルカ","サブ液晶 キャラ：ルーシェン","サブ液晶 キャラ：ルーパ","サブ液晶 キャラ：レムレス","サブ液晶 枠色：桃","サブ液晶 枠色：白","サブ液晶 枠色：紫","サブ液晶 枠色：緑","サブ液晶 枠色：赤","サブ液晶 枠色：青","サブ液晶 枠色：黄","サブ液晶 枠色：黒","パーティーの時間は未定だ","リセット確認","不思議な香りだ","今すぐ…","今夜のディナーを楽しもう","偶にはディナーでもどうだい","僕としたことがすまない","君はなかなかの活字中毒らしいね","喰うか喰われるかは君次第だ","存分に楽しもうじゃないか","据え置き確認","推定のまま","最悪の事態にはならないだろう","月山習","月山習（喰種化）","本は良いよね…","残り10G","残り20G","残り30G","特別な夜を楽しもうじゃないか","神代利世","神代利世（喰種化）","笛口雛実","笛口雛実（喰種化）","精神世界中の弱🍒ハズレ","金木研","金木研（喰種化）","霧嶋董香","霧嶋董香（喰種化）"] | E16 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.lamp | 出来事 | js/defs/banchobd.js:1 (banchobd) / js/defs/banchobd.js:84 (banchobd ext) / tools/rec/index.html:794 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["未確認","白","紫","緑","虹","赤","青","黄"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.level | 出来事 | js/defs/banchobd.js:49 (banchobd ext) / tools/rec/index.html:3030 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1","2","3","4","5","Lv2","未確認"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.machiko | 出来事 | js/defs/banchobd.js:38 (banchobd ext) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["あり","なし"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.medal | 出来事 | js/defs/zegapain.js:1 (zegapain) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["なし","青","黄色","黒"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.mode | 出来事 | js/defs/banchobd.js:38 (banchobd ext) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["kagami","nio","panda","rocky","silhouette","soujiro","unknown","ろっきー","シルエット","パンダ","不明","仁王","宗次郎","鏡"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.n | 出来事 | tools/rec/index.html:679 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["222","246","456","666"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.on | 出来事 | js/defs/zegapain.js:59 / js/defs/zegapain.js:62 / js/defs/zegapain.js:73 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.sel.opp | 出来事 | js/defs/tokyoghoul.js:87 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["amon","arima","ayato","shachi","tokuto","unknown","yamori","ヤモリ","不明","亜門","有馬貴将","特等ら","霧嶋絢都","鯱"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.opponent | 出来事 | js/defs/banchobd.js:16 / js/defs/banchobd.js:42 / tools/rec/index.html:928 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["K5","elizabeth","k5","kakitani","matsumoto","ophelia","unknown","エリザベス","オフィーリア","サキ","チャッピー","ノリオ","マダラ","マツモト","不明","垣谷","巌","鏡"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| ev.sel.payout | 出来事 | tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["2161","2161×2","2161×3","411","619","p2161","p2161x2","p2161x3","p411","p619"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.result | 出来事 | js/defs/banchobd.js:42 (banchobd ext) / js/defs/banchobd.js:49 (banchobd ext) / js/defs/banchobd.js:51 (banchobd ext) / js/defs/tokyoghoul.js:87 (tokyoghoul) / tools/rec/index.html:2685 / tools/rec/index.html:2708 / tools/rec/index.html:2713 / tools/rec/index.html:713 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lose","win","勝利","失敗","成功","敗北","未確認","突入せず"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.reward | 出来事 | tools/rec/index.html:2517 / tools/rec/index.html:708 (karakuri2) / tools/rec/index.html:928 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","add","episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","上乗せ","不明","幕間チャンス","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.screen | 出来事 | js/defs/banchobd.js:1 (banchobd) / js/defs/banchobd.js:85 (banchobd ext) / js/defs/tokyoghoul.js:80 (tokyoghoul) / tools/rec/index.html:704 (karakuri2) / tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["all","amonMado","anteiku","beach","bear","botan","cheer","day","estella","evening","fireworks","fueguchi","gaze","hug","kaneki","kanekiKirishima","lightning","maiBotan","matsumoto","mini","misaoShizuku","reach","rize","stars","suzuyaShinohara","unknown","yomoItoriUta","あんていく全員集合","しろがね","アンジェリーナ","エステラ","エレオノール","エレオノール（笑顔）","ギイ＆オリンピア","クマ","ビーチ","ピエロ","フェイスレス","フランシーヌ人形","マツモト変形","ミニキャラ","リーゼ","ルシール＆アンジェリーナ","亜門＆真戸","全員集合","勝","四方＆イトリ＆ウタ","夕方","応援団","手","手を伸ばす","抱きしめる","操と雫","敵4人","星空","昼","最古の四人","未確認","歯車","牡丹とサキの舎弟","真夜中のサーカス","祈るフランシーヌ","神代利世","稲妻","笑顔のフランシーヌ","笛口親子","舞衣と牡丹","花火","見つめる","金木研","金木＆霧嶋","鈴屋＆篠原","鳴海","鳴海＆勝"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.serif | 出来事 | tools/rec/index.html:754 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["アンジェリーナ：主さんは","エレオノール：フランスの","エレオノール：幼い頃","ピエロ：あと一歩","ピエロ：動く兆し","ピエロ：完成するといいこと","ピエロ：小役で完成","ピエロ：楽しみな時間","ピエロ：次の運命盤は","ピエロ：複数の種類","ピエロ：邪悪な気配","フランシーヌ：いつかまた"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.stage | 出来事 | js/defs/banchobd.js:39 (banchobd ext) / js/defs/banchobd.js:56 (banchobd) / js/defs/banchobd.js:84 (banchobd ext) / js/defs/banchobd.js:85 (banchobd ext) / js/defs/zegapain.js:125 (zegapain) / tools/rec/index.html:702 (karakuri2) / tools/rec/index.html:735 (karakuri2) / tools/rec/index.html:939 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["arayashiki","dagashi","deftera","evening","lastEntangle","maihama","metal","nier","other","park","satsuei","school","sunrise","zodiac","その他","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","公園","勝","北極デフテラ","夕方","学校","引き継ぎ","才賀善治屋敷 夕方","舞浜","訪れし者","駄菓子屋","鳴海"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.trig | 出来事 | js/defs/banchobd.js:50 / js/defs/banchobd.js:51 (banchobd ext) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["1000枚","2000枚","500枚","8連","CCC以外のCZ中当選","その他","不明","初当り","超番長ボーナス"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.trophy | 出来事 | js/defs/tokyoghoul.js:80 (tokyoghoul) / js/defs/zegapain.js:1 (zegapain) / tools/rec/index.html:980 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["black","bronze","ghoul","gold","inazuma","none","rainbow","silver","unseen","なし","イナズマ","ケロット柄","レインボー","喰柄","未確認","虹","見逃した","金","銀","銅","黒"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.voice | 出来事 | js/defs/banchobd.js:26 (banchobd ext) / js/defs/banchobd.js:28 / tools/rec/index.html:705 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["botan","copanda","kaoru","kongou","machiko","mai","misao","panda","shatei","soujiro","todorokiDefault","todorokiNear","unknown","あなたの運命が変わるかも〜","あるるかんがある限り〜","ぐお〜！（パンダ）","ぐわ〜っはっはっは！（鋼鉄）","すぐそばまで来ているようです","そろそろ始まるかなぁ？（牡丹）","よっしゃあ！（轟）","キュー！（コパンダ）","ゴーゴー！その調子だよ！（舞衣）","チャンスよろしく！（宗次郎）","不明・その他","人生はそういうものだよ","仕上がってきたな！（薫）","何かを感じます","何を恐れることがある","俺をしろがねと呼びな","僕は僕さ","女神が留守のようです","応援するね！（操）","私の名前はしろがね","轟く〜ん！（マチ子）","近づいてきているようです","鍛えるっす〜（舎弟）","鍛錬あるのみ！（轟）"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.wipe | 出来事 | tools/rec/index.html:740 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["なし","スポットライトのみ","＋あるるかんアップ","＋あるるかんシルエット"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.x | 出来事 | tools/rec/index.html:707 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["最終幕","白","緑","赤","青"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sel.zone | 出来事 | tools/rec/index.html:928 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["episode","fes","matsumotoChance","odBlue","odPremium","odRed","other","unknown","vivyBonus","その他","エピソードボーナス","オーバードライブ（プレミアム）","オーバードライブ（赤）","オーバードライブ（青）","フローライトアイズストライク","マツモトチャンス","ヴィヴィボーナス","不明"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.sets | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2497 / tools/rec/index.html:2507 / tools/rec/index.html:2545 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.shownGain | 出来事 | js/defs/banchobd.js:85 (banchobd) / js/defs/tokyoghoul.js:79 (tokyoghoul) / tools/rec/index.html:2050 | number | 数値入力 / 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.slot | 出来事 | tools/rec/index.html:2463 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["s","w"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.snap | 出来事 | tools/rec/index.html:2042 / tools/rec/index.html:2067 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| ev.snap.bPt | 出来事 | tools/rec/index.html:2034 | number | コード決定/数値入力 | — | 0以上の有限整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.bUpper | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.bZen | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["reached","stage"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.bZone | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.bZone.at | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | ISO日時 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.bZone.atG | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.bZone.pt | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.c3 | 出来事 | tools/rec/index.html:2034 | number | 数値入力 | — | 有限数（G・回数・枚数は0以上の整数、期待値は負も可） | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.hit.at | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | ISO日時 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.c3 | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.keepG | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.kind | 出来事 | tools/rec/index.html:2034 | string | コード決定 / 選択肢 | — | ["at","cz"]；機種hitsの値・phaseはed/reboot | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.label | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT直撃","CCGの死神","エピソードボーナス","レミニセンス","大喰いの利世","有馬ジャッジメント"]；["AT","AT直撃","上位AT","劇場ジャッジ","幕間チャンス","機械仕掛けの女神","機械仕掛けの神","運命の一劇"]；["AT","BIG","CZ","REG"]；["AT","上位AT","漢磨きチャレンジ","漢磨きバトル"]；["AT"]；["BIG","REG"]；["エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.lcdG | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.phase | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | 機種hitsの値・phaseはed/reboot | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.realG | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.trig | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["32G目の小役","フリーズ","リプレイ2連","レア役","天井"]；["CZスルー天井","その他・不明","スイカ","ゼーガ目","チャンス目","弱チェリー","強チェリー","是我チェリー","規定G・ゾーン"]；["スルー天井","ロングフリーズ","天井","引き戻し","弱レア役","強チェリー","規定G数","運命盤"]；["リプレイ","レア役","不明","天井","引き戻し","精神世界中の弱🍒","規定G数"]；["レア役","不明","引き戻し","番番ゾーン","規定pt"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.hit.via | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT直撃","CCGの死神","エピソードボーナス","レミニセンス","大喰いの利世","有馬ジャッジメント"]；["AT","AT直撃","上位AT","劇場ジャッジ","幕間チャンス","機械仕掛けの女神","機械仕掛けの神","運命の一劇"]；["AT","BIG","CZ","REG"]；["AT","上位AT","漢磨きチャレンジ","漢磨きバトル"]；["AT"]；["BIG","REG"]；["エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.judgeWins | 出来事 | tools/rec/index.html:2034 | number | コード決定/数値入力 | — | 0以上の有限整数；コード定数 0 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.lcdG | 出来事 | tools/rec/index.html:2034 | number | 数値入力 | — | 有限数（G・回数・枚数は0以上の整数、期待値は負も可） | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.melonApprox | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.melonLeft | 出来事 | tools/rec/index.html:2034 | number | コード決定/数値入力 | — | 0以上の有限整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.melonPhase | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["mission","normal","pending"]；コード定数 "normal" | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.mode | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["at","cz","normal"]；コード定数 "normal" | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.modeEra | 出来事 | tools/rec/index.html:2034 | number | コード決定/数値入力 | — | 0以上の有限整数；コード定数 0 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.modeHint | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常C濃厚","通常D期待度UP","通常D濃厚"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.modeHints | 出来事 | tools/rec/index.html:2034 | array | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.modeHints[].at | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | ISO日時 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.modeHints[].era | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の有限整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.modeHints[].span | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の有限整数；コード定数 1 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.modeHints[].text | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常C濃厚","通常D期待度UP","通常D濃厚"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.nextMark | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["有馬失敗後"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.parCount | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.parCount.unmeiban | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.parCount.{last.par} | 出来事 | tools/rec/index.html:2034 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.parCount.{p.key} | 出来事 | tools/rec/index.html:2034 | number | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.parallel | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.parallel.unmeiban | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.parallel.{p.key} | 出来事 | tools/rec/index.html:2034 | boolean | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.pendingReward | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.pendingReward.at | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | ISO日時 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.pendingReward.history | 出来事 | tools/rec/index.html:2034 | array | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.pendingReward.history[].at | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | ISO日時 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.pendingReward.history[].from | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.pendingReward.history[].melonPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の有限整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.pendingReward.history[].to | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.pendingReward.nth | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の有限整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.pendingReward.reward | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.prevStage | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["arayashiki","metal","nier","sunrise","zodiac","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","メタルフロート"]；["deftera","evening","lastEntangle","maihama","satsuei","school","ラストエンタングル","偵察","北極デフテラ","夕方","学校","舞浜"]；["フウ屋敷","仲町サーカス","才賀善治屋敷 夕方","訪れし者"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.rare.bell.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bell.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bell.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bell.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bellCommon.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bellCommon.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bellCommon.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bellCommon.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bento.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bento.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bento.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.bento.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.chance.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.chance.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.chance.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.chance.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.chance.s | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.chance.w | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherry.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherry.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherry.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherry.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherry.s | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherry.w | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryK.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryK.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryK.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryK.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryS.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryS.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryS.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryS.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryW.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryW.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryW.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.cherryW.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakugan.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakugan.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakugan.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakugan.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakutei.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakutei.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakutei.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.kakutei.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.matsumoto.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.matsumoto.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.matsumoto.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.matsumoto.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melon.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melon.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melon.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melon.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melon.s | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melon.w | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonS.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonS.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonS.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonS.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonW.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonW.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonW.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.melonW.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.other.s | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.other.w | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep2.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep2.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep2.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep2.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep3.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep3.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep3.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.rep3.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare0.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare0.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare0.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare0.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare1.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare1.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare1.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare1.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare2.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare2.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare2.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare2.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare3.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare3.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare3.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare3.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare4.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare4.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare4.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare4.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare5.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare5.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare5.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare5.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare6.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare6.n | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare6.nMission | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.zegaRare6.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の安全な整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rare.{entry.key} | 出来事 | tools/rec/index.html:2034 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.rare.{p.resetRare}.nPending | 出来事 | tools/rec/index.html:2034 | number | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.rare.{r.key} | 出来事 | tools/rec/index.html:2034 | object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | B293 |
| ev.snap.rare.{r.key}.hit | 出来事 | tools/rec/index.html:2034 | number | コード決定（式の値域・由来は未解決） | — | コード定数 0 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.rare.{r.key}.n | 出来事 | tools/rec/index.html:2034 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.rare.{r.key}.s | 出来事 | tools/rec/index.html:2034 | number | コード決定（式の値域・由来は未解決） | — | コード定数 0 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.rare.{r.key}.w | 出来事 | tools/rec/index.html:2034 | number | コード決定（式の値域・由来は未解決） | — | コード定数 0 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.rare.{t.key}.hit | 出来事 | tools/rec/index.html:2034 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.realG | 出来事 | tools/rec/index.html:2034 | number | 数値入力 | — | 有限数（G・回数・枚数は0以上の整数、期待値は負も可） | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.returnHit.at | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | ISO日時 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.c3 | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.keepG | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.kind | 出来事 | tools/rec/index.html:2034 | string | コード決定 / 選択肢 | — | ["at","cz"]；機種hitsの値・phaseはed/reboot | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.label | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT直撃","CCGの死神","エピソードボーナス","レミニセンス","大喰いの利世","有馬ジャッジメント"]；["AT","AT直撃","上位AT","劇場ジャッジ","幕間チャンス","機械仕掛けの女神","機械仕掛けの神","運命の一劇"]；["AT","BIG","CZ","REG"]；["AT","上位AT","漢磨きチャレンジ","漢磨きバトル"]；["AT"]；["BIG","REG"]；["エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.lcdG | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.phase | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | 機種hitsの値・phaseはed/reboot | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.realG | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 0以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.trig | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["32G目の小役","フリーズ","リプレイ2連","レア役","天井"]；["CZスルー天井","その他・不明","スイカ","ゼーガ目","チャンス目","弱チェリー","強チェリー","是我チェリー","規定G・ゾーン"]；["スルー天井","ロングフリーズ","天井","引き戻し","弱レア役","強チェリー","規定G数","運命盤"]；["リプレイ","レア役","不明","天井","引き戻し","精神世界中の弱🍒","規定G数"]；["レア役","不明","引き戻し","番番ゾーン","規定pt"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.returnHit.via | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT直撃","CCGの死神","エピソードボーナス","レミニセンス","大喰いの利世","有馬ジャッジメント"]；["AT","AT直撃","上位AT","劇場ジャッジ","幕間チャンス","機械仕掛けの女神","機械仕掛けの神","運命の一劇"]；["AT","BIG","CZ","REG"]；["AT","上位AT","漢磨きチャレンジ","漢磨きバトル"]；["AT"]；["BIG","REG"]；["エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.revive | 出来事 | tools/rec/index.html:2034 | number | コード決定/数値入力 | — | 0以上の有限整数；コード定数 0 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.rewardHint | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.stage | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["arayashiki","metal","nier","sunrise","zodiac","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","メタルフロート"]；["deftera","evening","lastEntangle","maihama","satsuei","school","ラストエンタングル","偵察","北極デフテラ","夕方","学校","舞浜"]；["フウ屋敷","仲町サーカス","才賀善治屋敷 夕方","訪れし者"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.tags | 出来事 | tools/rec/index.html:2034 | object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.tags.{o.tag} | 出来事 | tools/rec/index.html:2034 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.tags.{t.tag} | 出来事 | tools/rec/index.html:2034 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.tags.{v.tag} | 出来事 | tools/rec/index.html:2034 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先；未知の拒否 | — |
| ev.snap.ticket | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.vAc | 出来事 | tools/rec/index.html:2034 | object | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | B293 |
| ev.snap.vAc.exAt | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 1以上の整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.vAc.fromZen | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | 前兆中 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.vAc.id | 出来事 | tools/rec/index.html:2034 | string | コード決定 | — | 生成ID | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.vAc.lamp | 出来事 | tools/rec/index.html:2034 | string | 選択肢 | — | ["blue","green","white","yellow","白","緑","青","黄"] | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.vAc.sets | 出来事 | tools/rec/index.html:2034 | number | コード決定 | — | 1以上の整数；コード定数 1 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.vPlate | 出来事 | tools/rec/index.html:2034 | number | コード決定/数値入力 | — | 0以上の有限整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.vPt | 出来事 | tools/rec/index.html:2034 | number | コード決定/数値入力 | — | 0以上の有限整数 | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.zegapainMoonlightOn | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.zegapainSystemOn | 出来事 | tools/rec/index.html:2034 | boolean | コード決定 | — | true / false | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.snap.zenchou | 出来事 | tools/rec/index.html:2034 | boolean / number / string | コード決定 | — | 現行: false または機種 stages の添字。旧: true / pre / stage（旧形式は除外） | 除外 | 除外 | snapshotのJSONコピー。機種snapKeysExtraも展開；§5-5/§5-9：除外優先 | — |
| ev.startAtG | 出来事 | js/defs/banchobd.js:28 / tools/rec/index.html:2050 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.startPt | 出来事 | js/defs/banchobd.js:28 / tools/rec/index.html:2050 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.tags | 出来事 | tools/rec/index.html:1890 / tools/rec/index.html:2059 / tools/rec/index.html:3222 / tools/rec/index.html:4069 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| ev.text | 出来事 | tools/rec/index.html:1328 / tools/rec/index.html:2053 / tools/rec/index.html:2054 / tools/rec/index.html:3119 / tools/rec/index.html:3133 / tools/rec/index.html:3613 / tools/rec/index.html:3686 / tools/rec/index.html:4070 / tools/rec/index.html:4074 / tools/rec/index.html:4078 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| ev.tk | 出来事 | tools/rec/index.html:1036 / tools/rec/index.html:2050 / tools/rec/index.html:3264 / tools/rec/index.html:3265 / tools/rec/index.html:3271 / tools/rec/index.html:3615 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.to | 出来事 | tools/rec/index.html:3075 / tools/rec/index.html:3083 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.toG | 出来事 | tools/rec/index.html:2050 / tools/rec/index.html:2792 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| ev.toG.lcdG | 出来事 | tools/rec/index.html:2792 | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.toG.realG | 出来事 | tools/rec/index.html:2792 | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.total | 出来事 | js/defs/banchobd.js:45 / tools/rec/index.html:2050 | number | 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| ev.totalG | 出来事 | js/defs/tokyoghoul.js:86 (tokyoghoul) / tools/rec/index.html:2050 / tools/rec/index.html:980 (vivy) | number | 数値入力 / 数値入力/コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| ev.trig | 出来事 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:47 (tokyoghoul) / js/defs/zegapain.js:127 (zegapain) / tools/rec/index.html:2610 / tools/rec/index.html:691 (karakuri2) / tools/rec/index.html:822 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.type | 出来事 | js/defs/banchobd.js:23 / js/defs/banchobd.js:81 / js/defs/zegapain.js:27 / js/defs/zegapain.js:48 / js/defs/zegapain.js:62 / js/defs/zegapain.js:73 / tools/rec/index.html:1328 / tools/rec/index.html:2019 / tools/rec/index.html:2050 / tools/rec/index.html:2053 / tools/rec/index.html:2099 / tools/rec/index.html:2117 / tools/rec/index.html:2180 / tools/rec/index.html:2182 / tools/rec/index.html:2187 / tools/rec/index.html:2196 / tools/rec/index.html:2197 / tools/rec/index.html:2210 / tools/rec/index.html:2406 / tools/rec/index.html:2420 / tools/rec/index.html:2447 / tools/rec/index.html:2463 / tools/rec/index.html:2464 / tools/rec/index.html:2468 / tools/rec/index.html:2470 / tools/rec/index.html:2489 / tools/rec/index.html:2492 / tools/rec/index.html:2493 / tools/rec/index.html:2497 / tools/rec/index.html:2507 / tools/rec/index.html:2514 / tools/rec/index.html:2516 / tools/rec/index.html:2517 / tools/rec/index.html:2539 / tools/rec/index.html:2545 / tools/rec/index.html:2546 / tools/rec/index.html:2552 / tools/rec/index.html:2610 / tools/rec/index.html:2617 / tools/rec/index.html:2685 / tools/rec/index.html:2708 / tools/rec/index.html:2709 / tools/rec/index.html:2713 / tools/rec/index.html:2727 / tools/rec/index.html:2732 / tools/rec/index.html:2743 / tools/rec/index.html:2786 / tools/rec/index.html:2803 / tools/rec/index.html:2823 / tools/rec/index.html:2824 / tools/rec/index.html:2826 / tools/rec/index.html:2832 / tools/rec/index.html:2837 / tools/rec/index.html:2892 / tools/rec/index.html:2893 / tools/rec/index.html:2895 / tools/rec/index.html:2914 / tools/rec/index.html:2940 / tools/rec/index.html:2949 / tools/rec/index.html:2978 / tools/rec/index.html:2995 / tools/rec/index.html:3006 / tools/rec/index.html:3018 / tools/rec/index.html:3029 / tools/rec/index.html:3030 / tools/rec/index.html:3042 / tools/rec/index.html:3055 / tools/rec/index.html:3072 / tools/rec/index.html:3083 / tools/rec/index.html:3093 / tools/rec/index.html:3105 / tools/rec/index.html:3120 / tools/rec/index.html:3133 / tools/rec/index.html:3134 / tools/rec/index.html:3139 / tools/rec/index.html:3153 / tools/rec/index.html:3201 / tools/rec/index.html:3222 / tools/rec/index.html:3264 / tools/rec/index.html:3265 / tools/rec/index.html:3271 / tools/rec/index.html:3362 / tools/rec/index.html:3615 / tools/rec/index.html:4081 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["acEnd","acEx","acSet","acStart","atStart","c3","edFix","edStart","edSum","extra","extraFix","follow","gFix","hitEnd","hitResume","hitStart","lcdAdd","medal","memo","money","parEnd","parStart","pendingCancel","pendingFire","pendingUpgrade","phase","pt","rare","rareCut","rareFix","revive","stage","tagClear","tagFix","ticket","toggle","vZenFail","yuuri","zenchou","zenchouEnd"] | E6 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| ev.uncertain | 出来事 | tools/rec/index.html:4075 | boolean | 選択肢 | BOOL | boolean：true または false | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| ev.via | 出来事 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:30 (tokyoghoul) / js/defs/zegapain.js:128 (zegapain) / tools/rec/index.html:2610 / tools/rec/index.html:654 (generic) / tools/rec/index.html:694 (karakuri2) / tools/rec/index.html:839 (hibireturn) / tools/rec/index.html:942 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.where | 出来事 | tools/rec/index.html:2610 / tools/rec/index.html:682 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["その他・未確認","前兆ステージ","訪れし者"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.zenFrom | 出来事 | tools/rec/index.html:2610 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["32G中","前兆","前兆ステージ","前兆煽り","訪れし者"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| ev.{unknown} | 出来事 | tools/rec/index.html:4426; tools/rec/index.html:4431; tools/rec/index.html:1322 | array / boolean / number / object / string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外；動的キー・未知名を許可しない；未知の拒否；未知の拒否。原本は保持、分析は全型・全子孫を除外して件数だけ数える | B292 |
| exportedAt | その他 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| ledger | その他 | tools/rec/index.html:1432 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| ledger.events | その他 | tools/rec/index.html:1432 / tools/rec/index.html:1434 | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；直接代入・更新 | B293 |
| ledger.events[].amount | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | number | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].at | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].condId | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].createdAt | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].dayKey | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].edits | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | array | コード決定/数値入力 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | B293 |
| ledger.events[].edits[].at | その他 | tools/rec/index.html:1492 | string | コード決定/自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳の変更前後の値 | — |
| ledger.events[].edits[].field | その他 | tools/rec/index.html:1492 | string | コード決定/自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳の変更前後の値 | — |
| ledger.events[].edits[].from | その他 | tools/rec/index.html:1492 | array / boolean / number / object / string | コード決定/自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳の変更前後の値 | — |
| ledger.events[].edits[].to | その他 | tools/rec/index.html:1492 | array / boolean / number / object / string | コード決定/自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳の変更前後の値 | — |
| ledger.events[].id | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].note | その他 | tools/rec/index.html:1518 | string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；台帳イベント生成・訂正・取込 | — |
| ledger.events[].remain | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | number | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].status | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | コード定数 "active" | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].storeId | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].type | その他 | tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | コード定数 "exchange" | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込 | — |
| ledger.events[].updatedAt | その他 | tools/rec/index.html:1492 / tools/rec/index.html:1518 / tools/rec/index.html:1658 | string | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；台帳イベント生成・訂正・取込；直接代入・更新 | — |
| ledger.events[].verified | その他 | tools/rec/index.html:1518 | boolean | コード決定/数値入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；台帳イベント生成・訂正・取込 | — |
| ledger.events[].{field} | その他 | tools/rec/index.html:1492 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；未知の拒否；直接代入・更新 | — |
| ledger.quarantine | その他 | tools/rec/index.html:1432 / tools/rec/index.html:1433 | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；直接代入・更新 | B293 |
| ledger.ver | その他 | tools/rec/index.html:1432 | number | コード決定（式の値域・由来は未解決） | — | コード定数 1 | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session | その他 | tools/rec/index.html:2050 / tools/rec/index.html:2374 / tools/rec/index.html:3412 / tools/rec/index.html:3429 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session._steps | 台 | tools/rec/index.html:1354 / tools/rec/index.html:2497 / tools/rec/index.html:2613 / tools/rec/index.html:2663 / tools/rec/index.html:2686 / tools/rec/index.html:2825 / tools/rec/index.html:2892 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| session._steps[].autoOp | 台 | tools/rec/index.html:2390 / tools/rec/index.html:2996 | string | コード決定 | — | 未確定：分析に掲載しない | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session._steps[].bPt | 台 | js/defs/banchobd.js:64 / tools/rec/index.html:2390 | number | コード決定 | — | 未確定：分析に掲載しない | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session._steps[].k | 台 | tools/rec/index.html:2386 / tools/rec/index.html:2390 | string | コード決定 | — | 未確定：分析に掲載しない | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session._steps[].multi | 台 | js/defs/banchobd.js:70 / tools/rec/index.html:2385 / tools/rec/index.html:2390 / tools/rec/index.html:2976 | array | コード決定 | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | B293 |
| session._steps[].multi[].k | 台 | js/defs/banchobd.js:70 / tools/rec/index.html:2385 / tools/rec/index.html:2390 / tools/rec/index.html:2976 | string | コード決定 | — | コード定数 "lcdG"；コード定数 "realG" | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session._steps[].multi[].prev | 台 | js/defs/banchobd.js:70 / tools/rec/index.html:2385 / tools/rec/index.html:2390 / tools/rec/index.html:2976 | number | コード決定 | — | 未確定：分析に掲載しない | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session._steps[].prev | 台 | tools/rec/index.html:2386 / tools/rec/index.html:2390 | number | コード決定 | — | 未確定：分析に掲載しない | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session._steps[].pt | 台 | tools/rec/index.html:2125 / tools/rec/index.html:2390 | number | コード決定 | — | 未確定：分析に掲載しない | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session._steps[].step | 台 | tools/rec/index.html:2125 / tools/rec/index.html:2390 | number | コード決定 | — | コード定数 0 | 除外 | 除外 | G加算・複合修正・自動終了・機種固有Undo；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session.bPt | 台 | js/defs/banchobd.js:28 / js/defs/banchobd.js:55 / js/defs/banchobd.js:63 / js/defs/banchobd.js:64 / js/defs/banchobd.js:67 / js/defs/banchobd.js:68 / js/defs/banchobd.js:71 / js/defs/banchobd.js:81 / tools/rec/index.html:1322 / tools/rec/index.html:3245 | number | コード決定/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| session.bUpper | 台 | js/defs/banchobd.js:52 / js/defs/banchobd.js:55 / js/defs/banchobd.js:72 / js/defs/banchobd.js:81 / tools/rec/index.html:1322 / tools/rec/index.html:3245 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| session.bZen | 台 | js/defs/banchobd.js:31 / js/defs/banchobd.js:33 / js/defs/banchobd.js:35 / js/defs/banchobd.js:55 / js/defs/banchobd.js:72 / tools/rec/index.html:3245 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["reached","stage"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.bZone | 台 | js/defs/banchobd.js:25 / js/defs/banchobd.js:28 / js/defs/banchobd.js:55 / js/defs/banchobd.js:72 / tools/rec/index.html:2050 / tools/rec/index.html:3245 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.bZone.at | 台 | js/defs/banchobd.js:25 / tools/rec/index.html:1025 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.bZone.atG | 台 | js/defs/banchobd.js:25 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.bZone.pt | 台 | js/defs/banchobd.js:25 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.c3 | 台 | js/defs/zegapain.js:96 / tools/rec/index.html:1327 / tools/rec/index.html:1338 / tools/rec/index.html:2187 / tools/rec/index.html:2378 / tools/rec/index.html:2387 / tools/rec/index.html:2596 / tools/rec/index.html:2597 / tools/rec/index.html:2598 / tools/rec/index.html:2704 / tools/rec/index.html:2722 / tools/rec/index.html:2817 / tools/rec/index.html:2821 / tools/rec/index.html:2891 / tools/rec/index.html:2929 / tools/rec/index.html:2930 / tools/rec/index.html:3245 / tools/rec/index.html:3252 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T18 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.cond | 台 | tools/rec/index.html:2050 / tools/rec/index.html:4709 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない | B293 |
| session.cond.exch | 台 | tools/rec/index.html:1326 / tools/rec/index.html:1375 | number | コード決定 | POS | number：0超の有限数 | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| session.cond.exchPer1000 | 台 | tools/rec/index.html:1375 / tools/rec/index.html:4697 | number | 数値入力 | POS | number：0超の有限数 | T13 | 許可 | 保存経路と値の生成元を確認 | — |
| session.cond.id | 台 | tools/rec/index.html:1036 / tools/rec/index.html:1375 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.cond.kind | 台 | tools/rec/index.html:1375 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["pachinko","slot"] | S | 許可 | 保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.cond.label | 台 | tools/rec/index.html:1375 / tools/rec/index.html:3938 | string | コード決定 / 自由入力 | — | コード生成・選択；任意文字列 | 除外 | 除外 | 保存経路と値の生成元を確認；店舗条件ラベルのコピー；条件名の原文は除外。P表の名前ラベル列を削除 | B292 |
| session.cond.lend | 台 | tools/rec/index.html:1375 / tools/rec/index.html:4697 | number | 数値入力 | POS | number：0超の有限数 | T12 | 許可 | 保存経路と値の生成元を確認 | — |
| session.cond.replayLimit | 台 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array / object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | B293 |
| session.cond.replayLimit.mode | 台 | tools/rec/index.html:1418 | string | 選択肢 | — | unset / none / fixed | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| session.cond.replayLimit.value | 台 | tools/rec/index.html:1418 | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| session.cond.replayUnit | 台 | tools/rec/index.html:1375 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | 数値入力 | — | 有限数 > 0 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| session.cond.stockView | 台 | tools/rec/index.html:1375 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定 | — | payable | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| session.cond.{unknown} | 台 | tools/rec/index.html:4426; tools/rec/index.html:4431; tools/rec/index.html:1322 | array / boolean / number / object / string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外；動的キー・未知名を許可しない；未知の拒否；未知の拒否。原本は保持、分析は全型・全子孫を除外して件数だけ数える | B292 |
| session.condId | 台 | tools/rec/index.html:1036 / tools/rec/index.html:4697 / tools/rec/index.html:4709 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | T11 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.cycle | 台 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| session.dai | 台 | tools/rec/index.html:3656 / tools/rec/index.html:4697 | string | 自由入力 | NAME | string：元の値に改行・タブ・制御文字がないことを確認し前後空白除去、最大200字、RAW/stringValue | T9 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue；直接代入・更新 | B292 |
| session.edRuns | 台 | tools/rec/index.html:1348 / tools/rec/index.html:2050 / tools/rec/index.html:2196 / tools/rec/index.html:3235 / tools/rec/index.html:4708 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.edRuns[].counts | 台 | tools/rec/index.html:2050 / tools/rec/index.html:3201 / tools/rec/index.html:3236 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.edRuns[].counts.edBlueS | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edBlueW | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edBrz1 | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edBrz2 | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edBrz3 | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edBrz4 | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edGold4 | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edGold5 | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edRainbow | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edRedS | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edRedW | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edSilver | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edWhiteS | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.edWhiteW | 台 | js/defs/tokyoghoul.js:123 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.elizabeth | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.estella | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.five | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.four | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.grace | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.matsumoto | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.ophelia | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.six | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.three | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.two | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].counts.vivy | 台 | tools/rec/index.html:979 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].fixes | 台 | tools/rec/index.html:2050 / tools/rec/index.html:3201 / tools/rec/index.html:3236 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.edRuns[].fixes[] | 台 | tools/rec/index.html:1036 / tools/rec/index.html:2196 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].id | 台 | tools/rec/index.html:1036 / tools/rec/index.html:2196 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.edRuns[].note | 台 | tools/rec/index.html:3200 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| session.edRuns[].startedAt | 台 | tools/rec/index.html:1025 / tools/rec/index.html:2196 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.endAt | 台 | tools/rec/index.html:1025 / tools/rec/index.html:3429 / tools/rec/index.html:4697 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | T4 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.endNote | 台 | tools/rec/index.html:3429 / tools/rec/index.html:3663 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| session.events | 台 | tools/rec/index.html:1333 / tools/rec/index.html:2050 / tools/rec/index.html:3258 / tools/rec/index.html:4086 / tools/rec/index.html:4697 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.expected | 台 | tools/rec/index.html:3403 / tools/rec/index.html:3661 / tools/rec/index.html:4697 | number | 数値入力 | NUM | number：有限数 | T27 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.follow | 台 | tools/rec/index.html:1331 / tools/rec/index.html:1334 / tools/rec/index.html:1372 / tools/rec/index.html:2050 / tools/rec/index.html:3239 / tools/rec/index.html:4697 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.follow[].amount | 台 | tools/rec/index.html:3615 / tools/rec/index.html:4697 | number | 数値入力 | INT | number：安全な整数（負も可） | T28 | 許可 | 保存経路と値の生成元を確認 | — |
| session.follow[].at | 台 | tools/rec/index.html:1025 / tools/rec/index.html:3615 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.follow[].note | 台 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| session.follow[].tk | 台 | tools/rec/index.html:1036 / tools/rec/index.html:3615 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.hit | 台 | tools/rec/index.html:2050 / tools/rec/index.html:2605 / tools/rec/index.html:2684 / tools/rec/index.html:2707 / tools/rec/index.html:2712 / tools/rec/index.html:2724 / tools/rec/index.html:2731 / tools/rec/index.html:2820 / tools/rec/index.html:2892 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.hit.at | 台 | tools/rec/index.html:1025 / tools/rec/index.html:2605 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.hit.c3 | 台 | tools/rec/index.html:2605 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.hit.keepG | 台 | tools/rec/index.html:1341 / tools/rec/index.html:2605 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.hit.kind | 台 | tools/rec/index.html:1340 / tools/rec/index.html:2605 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["at","cz"] | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.hit.label | 台 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:30 (tokyoghoul) / js/defs/zegapain.js:128 (zegapain) / tools/rec/index.html:1339 / tools/rec/index.html:2605 / tools/rec/index.html:654 (generic) / tools/rec/index.html:694 (karakuri2) / tools/rec/index.html:839 (hibireturn) / tools/rec/index.html:942 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.hit.lcdG | 台 | tools/rec/index.html:2605 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.hit.phase | 台 | js/defs/tokyoghoul.js:30 (tokyoghoul) / tools/rec/index.html:1342 / tools/rec/index.html:2196 / tools/rec/index.html:2539 / tools/rec/index.html:2552 / tools/rec/index.html:2605 / tools/rec/index.html:694 (karakuri2) / tools/rec/index.html:942 (vivy) | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["ed","reboot"] | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.hit.realG | 台 | tools/rec/index.html:2605 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.hit.trig | 台 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:47 (tokyoghoul) / js/defs/zegapain.js:127 (zegapain) / tools/rec/index.html:2605 / tools/rec/index.html:691 (karakuri2) / tools/rec/index.html:822 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.hit.type | 台 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| session.hit.via | 台 | js/defs/banchobd.js:91 (banchobd) / js/defs/tokyoghoul.js:30 (tokyoghoul) / js/defs/zegapain.js:128 (zegapain) / tools/rec/index.html:2605 / tools/rec/index.html:654 (generic) / tools/rec/index.html:694 (karakuri2) / tools/rec/index.html:839 (hibireturn) / tools/rec/index.html:942 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.id | 台 | tools/rec/index.html:1036 / tools/rec/index.html:4697 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | T1 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.judgeWins | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1361 / tools/rec/index.html:2601 / tools/rec/index.html:3150 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | number | コード決定/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.lcdG | 台 | js/defs/banchobd.js:67 / js/defs/banchobd.js:68 / js/defs/banchobd.js:70 / tools/rec/index.html:1327 / tools/rec/index.html:2385 / tools/rec/index.html:2387 / tools/rec/index.html:2389 / tools/rec/index.html:2399 / tools/rec/index.html:2400 / tools/rec/index.html:2401 / tools/rec/index.html:2420 / tools/rec/index.html:2497 / tools/rec/index.html:2539 / tools/rec/index.html:2663 / tools/rec/index.html:2686 / tools/rec/index.html:2825 / tools/rec/index.html:2833 / tools/rec/index.html:2892 / tools/rec/index.html:2977 / tools/rec/index.html:3245 / tools/rec/index.html:3255 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T17 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.lend | 台 | tools/rec/index.html:3656 / tools/rec/index.html:4697 / tools/rec/index.html:4709 | number | 数値入力 | POS | number：0超の有限数 | T12 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.machine | 台 | tools/rec/index.html:3658 / tools/rec/index.html:4697 | string | 自由入力 | NAME | string：元の値に改行・タブ・制御文字がないことを確認し前後空白除去、最大200字、RAW/stringValue | T5 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue；直接代入・更新 | B292 |
| session.machineId | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1337 / tools/rec/index.html:4697 / tools/rec/index.html:647 (generic) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) / tools/rec/index.html:928 (vivy) | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["banchobd","generic","hibireturn","karakuri2","tokyoghoul","vivy","zegapain"] | T6 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.machineTyped | 台 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| session.melonApprox | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1357 / tools/rec/index.html:2764 / tools/rec/index.html:2781 / tools/rec/index.html:2806 / tools/rec/index.html:3040 / tools/rec/index.html:3093 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.melonLeft | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1356 / tools/rec/index.html:2470 / tools/rec/index.html:2764 / tools/rec/index.html:2781 / tools/rec/index.html:2806 / tools/rec/index.html:3040 / tools/rec/index.html:3093 / tools/rec/index.html:3245 / tools/rec/index.html:3251 / tools/rec/index.html:4697 | number | コード決定/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.melonPhase | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1367 / tools/rec/index.html:2406 / tools/rec/index.html:2588 / tools/rec/index.html:2780 / tools/rec/index.html:2808 / tools/rec/index.html:3041 / tools/rec/index.html:3053 / tools/rec/index.html:3054 / tools/rec/index.html:3072 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["mission","normal","pending"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.mid | 台 | js/machine-master.js:16 / tools/rec/index.html:3658 / tools/rec/index.html:4697 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["p0001","p0002","p0003","p0004","s0001","s0002","s0003","s0004","s0005","s0006","s0007","s0008","s0009","s0010","s0011","s0012","s0013","s0014","s0015","s0016","s0017","s0018","s0019","s0020","s0021","s0022","s0023","s0024","s0025","s0026","s0027","s0028","s0029","s0030","s0031","s0032","s0033","s0034","s0035","s0036","s0037","s0038","s0039","s0040","s0041","s0042","s0043","s0044","s0045","s0046","s0047","s0048","s0049","s0050","s0051","s0052","s0053","s0054","s0055","s0056","s0057","s0058","s0059","s0060","s0061","s0062","s0063","s0064","s0065","s0066","s0067","s0068","s0069","s0070","s0071","s0072","s0073","s0074","s0075","s0076","s0077","s0078","s0079","s0080","s0081"] | T7 | 許可 | 保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.mode | 台 | tools/rec/index.html:1343 / tools/rec/index.html:2606 / tools/rec/index.html:2684 / tools/rec/index.html:2707 / tools/rec/index.html:2712 / tools/rec/index.html:2724 / tools/rec/index.html:2731 / tools/rec/index.html:2820 / tools/rec/index.html:2892 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["at","cz","normal"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.modeEra | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1364 / tools/rec/index.html:2604 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | number | コード決定/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.modeHint | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1359 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常C濃厚","通常D期待度UP","通常D濃厚"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；機種ごとの現行列挙と完全一致した既知値だけ正規化後に許可。旧移行値も不一致は空欄＋除外件数。両形式が併存しても重複させない；直接代入・更新 | B293 |
| session.modeHints | 台 | tools/rec/index.html:1366 / tools/rec/index.html:2050 / tools/rec/index.html:2766 / tools/rec/index.html:2782 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.modeHints[].at | 台 | tools/rec/index.html:1025 / tools/rec/index.html:1366 / tools/rec/index.html:2766 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.modeHints[].era | 台 | tools/rec/index.html:1366 / tools/rec/index.html:2766 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.modeHints[].span | 台 | tools/rec/index.html:1366 / tools/rec/index.html:2766 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.modeHints[].text | 台 | tools/rec/index.html:1366 / tools/rec/index.html:2766 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["2回以内に天国有り濃厚","3回以内に天国有り濃厚","3回以内に通常D有り","3回以内全て通常B以上","5回中2回以上 天国濃厚","5回中3回以上 天国濃厚","5回以内に通常D有り","天国濃厚","通常B期待度UP","通常C or 天国濃厚","通常C期待度UP","通常C濃厚","通常D期待度UP","通常D濃厚"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；機種ごとの現行列挙と完全一致した既知値だけ正規化後に許可。旧移行値も不一致は空欄＋除外件数。両形式が併存しても重複させない | B293 |
| session.money | 台 | tools/rec/index.html:1332 / tools/rec/index.html:2050 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.money.cash | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1057 / tools/rec/index.html:1332 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| session.money.cash[].amount | 台 | tools/rec/index.html:1050 | number | 数値入力 | — | 0以上の有限整数 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先 | — |
| session.money.cash[].at | 台 | tools/rec/index.html:1050 | string | コード決定 | — | 生成ID / ISO日時 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先 | — |
| session.money.cash[].tk | 台 | tools/rec/index.html:1050 | string | コード決定 | — | 生成ID / ISO日時 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先 | — |
| session.money.credit | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1332 / tools/rec/index.html:3306 / tools/rec/index.html:4697 | number | 数値入力 | — | 0以上の有限数 | 除外 | 除外 | 保存オブジェクトのメンバー；固定列なし・ev.crと重複するため除外を維持；残高・口座条件の値（replayUnitも口座設定）；直接代入・更新 | B293 |
| session.money.creditAt | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1335 / tools/rec/index.html:3306 | string | コード決定 | — | ISO日時 | 除外 | 除外 | 固定列なし・ev.crと重複するため除外を維持；残高・口座条件の値（replayUnitも口座設定）；直接代入・更新 | B293 |
| session.money.deposits | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1055 / tools/rec/index.html:1332 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| session.money.deposits[].amount | 台 | tools/rec/index.html:1050 / tools/rec/index.html:3264 / tools/rec/index.html:3265 | number | 数値入力 | — | 0以上の有限整数；コード定数 1000 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session.money.deposits[].at | 台 | tools/rec/index.html:1050 / tools/rec/index.html:3264 / tools/rec/index.html:3265 | string | コード決定 | — | 生成ID / ISO日時 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session.money.deposits[].tk | 台 | tools/rec/index.html:1050 / tools/rec/index.html:3264 / tools/rec/index.html:3265 | string | コード決定 | — | 生成ID / ISO日時 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session.money.endMedal | 台 | tools/rec/index.html:1062 / tools/rec/index.html:1332 / tools/rec/index.html:3429 / tools/rec/index.html:3663 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T22 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；実戦の持ちメダル・クレジット。店の貯玉口座残高ではない。既存収支・AT/CZ差枚の計算元；直接代入・更新 | B293 |
| session.money.endReplay | 台 | tools/rec/index.html:1063 / tools/rec/index.html:1332 / tools/rec/index.html:3429 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | コード決定（式の値域・由来は未解決） | — | コード定数 0 | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| session.money.replayUnit | 台 | tools/rec/index.html:1050 / tools/rec/index.html:3293 / tools/rec/index.html:3295 | number | 数値入力 | — | 0以上の有限数 | 除外 | 除外 | 残高・口座条件の値（replayUnitも口座設定）；直接代入・更新 | — |
| session.money.replays | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1060 / tools/rec/index.html:1332 / tools/rec/index.html:2050 / tools/rec/index.html:4697 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.money.replays[].amount | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1061 / tools/rec/index.html:3269 | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | money配列。deposits/spends明細と旧cashは除外；保存オブジェクトのメンバー | — |
| session.money.replays[].at | 台 | tools/rec/index.html:1025 / tools/rec/index.html:1050 / tools/rec/index.html:1061 / tools/rec/index.html:3269 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | money配列。deposits/spends明細と旧cashは除外；保存オブジェクトのメンバー | — |
| session.money.replays[].late | 台 | tools/rec/index.html:1050 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | money配列。deposits/spends明細と旧cashは除外 | — |
| session.money.replays[].migrated | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1061 | boolean | コード決定 | CONST | コード定数と型も含めて完全一致：true | S | 許可 | money配列。deposits/spends明細と旧cashは除外；保存オブジェクトのメンバー | — |
| session.money.replays[].tk | 台 | tools/rec/index.html:1036 / tools/rec/index.html:1050 / tools/rec/index.html:3269 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | money配列。deposits/spends明細と旧cashは除外；保存オブジェクトのメンバー | — |
| session.money.spends | 台 | tools/rec/index.html:1050 / tools/rec/index.html:1055 / tools/rec/index.html:1332 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| session.money.spends[].amount | 台 | tools/rec/index.html:1050 / tools/rec/index.html:3264 | number | 数値入力 | — | 0以上の有限整数；コード定数 1000 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session.money.spends[].at | 台 | tools/rec/index.html:1050 / tools/rec/index.html:3264 | string | コード決定 | — | 生成ID / ISO日時 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session.money.spends[].tk | 台 | tools/rec/index.html:1050 / tools/rec/index.html:3264 | string | コード決定 | — | 生成ID / ISO日時 | 除外 | 除外 | money配列。deposits/spends明細と旧cashは除外；§5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| session.money.startMedal | 台 | tools/rec/index.html:1332 / tools/rec/index.html:3660 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T21 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；実戦の持ちメダル・クレジット。店の貯玉口座残高ではない。既存収支・AT/CZ差枚の計算元；直接代入・更新 | B293 |
| session.money.startReplay | 台 | tools/rec/index.html:1063 / tools/rec/index.html:1332 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | コード決定（式の値域・由来は未解決） | — | コード定数 0 | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| session.money.stockStart | 台 | tools/rec/index.html:3289 / tools/rec/index.html:3291 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| session.nextMark | 台 | tools/rec/index.html:1347 / tools/rec/index.html:2608 / tools/rec/index.html:2725 / tools/rec/index.html:3245 / tools/rec/index.html:4707 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["有馬失敗後"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.parCount | 台 | tools/rec/index.html:2050 / tools/rec/index.html:2784 / tools/rec/index.html:3038 / tools/rec/index.html:3245 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.parCount.unmeiban | 台 | tools/rec/index.html:2798 / tools/rec/index.html:3038 / tools/rec/index.html:3254 / tools/rec/index.html:743 (karakuri2) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.parallel | 台 | tools/rec/index.html:1344 / tools/rec/index.html:2050 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.parallel.unmeiban | 台 | tools/rec/index.html:3037 / tools/rec/index.html:3048 / tools/rec/index.html:743 (karakuri2) | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.pendingReward | 台 | tools/rec/index.html:1363 / tools/rec/index.html:2050 / tools/rec/index.html:2406 / tools/rec/index.html:2588 / tools/rec/index.html:2780 / tools/rec/index.html:3053 / tools/rec/index.html:3072 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.pendingReward.at | 台 | tools/rec/index.html:1025 / tools/rec/index.html:3053 / tools/rec/index.html:3081 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.pendingReward.history | 台 | tools/rec/index.html:2050 / tools/rec/index.html:3053 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない | B293 |
| session.pendingReward.history[].at | 台 | tools/rec/index.html:1025 / tools/rec/index.html:3081 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.pendingReward.history[].from | 台 | tools/rec/index.html:3075 / tools/rec/index.html:3081 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.pendingReward.history[].melonPending | 台 | tools/rec/index.html:3081 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.pendingReward.history[].to | 台 | tools/rec/index.html:3075 / tools/rec/index.html:3081 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.pendingReward.nth | 台 | tools/rec/index.html:3053 / tools/rec/index.html:3081 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.pendingReward.reward | 台 | tools/rec/index.html:3053 / tools/rec/index.html:3075 / tools/rec/index.html:3081 / tools/rec/index.html:4079 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.prevStage | 台 | js/defs/zegapain.js:125 (zegapain) / tools/rec/index.html:2939 / tools/rec/index.html:3245 / tools/rec/index.html:735 (karakuri2) / tools/rec/index.html:939 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["arayashiki","deftera","evening","lastEntangle","maihama","metal","nier","satsuei","school","sunrise","zodiac","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","北極デフテラ","夕方","学校","才賀善治屋敷 夕方","舞浜","訪れし者"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.rare | 台 | tools/rec/index.html:1345 / tools/rec/index.html:2050 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.rare.bell.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bell.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bell.nMission | 台 | tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bell.nPending | 台 | tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bellCommon.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bellCommon.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bellCommon.nMission | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bellCommon.nPending | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bento.hit | 台 | js/defs/banchobd.js:90 (banchobd) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bento.n | 台 | js/defs/banchobd.js:90 (banchobd) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bento.nMission | 台 | js/defs/banchobd.js:90 (banchobd) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.bento.nPending | 台 | js/defs/banchobd.js:90 (banchobd) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.chance.hit | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.chance.n | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.chance.nMission | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.chance.nPending | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.chance.s | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.chance.w | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherry.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherry.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherry.nMission | 台 | tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherry.nPending | 台 | tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherry.s | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherry.w | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryK.hit | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryK.n | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryK.nMission | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryK.nPending | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryS.hit | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryS.n | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryS.nMission | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryS.nPending | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryW.hit | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryW.n | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryW.nMission | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.cherryW.nPending | 台 | js/defs/banchobd.js:90 (banchobd) / js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakugan.hit | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakugan.n | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakugan.nMission | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakugan.nPending | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakutei.hit | 台 | js/defs/banchobd.js:90 (banchobd) / tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakutei.n | 台 | js/defs/banchobd.js:90 (banchobd) / tools/rec/index.html:1352 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakutei.nMission | 台 | js/defs/banchobd.js:90 (banchobd) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.kakutei.nPending | 台 | js/defs/banchobd.js:90 (banchobd) / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.matsumoto.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.matsumoto.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.matsumoto.nMission | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.matsumoto.nPending | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melon.hit | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melon.n | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1352 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melon.nMission | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1368 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| session.rare.melon.nPending | 台 | js/defs/tokyoghoul.js:34 (tokyoghoul) / tools/rec/index.html:1368 / tools/rec/index.html:3053 / tools/rec/index.html:3082 / tools/rec/index.html:682 (karakuri2) / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| session.rare.melon.s | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melon.w | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonS.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonS.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonS.nMission | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonS.nPending | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonW.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonW.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonW.nMission | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.melonW.nPending | 台 | tools/rec/index.html:928 (vivy) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.other.s | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.other.w | 台 | tools/rec/index.html:1351 / tools/rec/index.html:647 (generic) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep2.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep2.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep2.nMission | 台 | tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep2.nPending | 台 | tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep3.hit | 台 | tools/rec/index.html:1352 / tools/rec/index.html:2591 / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep3.n | 台 | tools/rec/index.html:1352 / tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep3.nMission | 台 | tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.rep3.nPending | 台 | tools/rec/index.html:814 (hibireturn) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare0.hit | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare0.n | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare0.nMission | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare0.nPending | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare1.hit | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare1.n | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare1.nMission | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare1.nPending | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare2.hit | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare2.n | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare2.nMission | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare2.nPending | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare3.hit | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare3.n | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare3.nMission | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare3.nPending | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare4.hit | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare4.n | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare4.nMission | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare4.nPending | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare5.hit | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare5.n | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare5.nMission | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare5.nPending | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare6.hit | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 / tools/rec/index.html:2591 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare6.n | 台 | js/defs/zegapain.js:124 (zegapain) / tools/rec/index.html:1352 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare6.nMission | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.rare.zegaRare6.nPending | 台 | js/defs/zegapain.js:124 (zegapain) | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.realG | 台 | js/defs/banchobd.js:67 / js/defs/banchobd.js:68 / js/defs/banchobd.js:70 / tools/rec/index.html:1327 / tools/rec/index.html:2385 / tools/rec/index.html:2387 / tools/rec/index.html:2389 / tools/rec/index.html:2399 / tools/rec/index.html:2400 / tools/rec/index.html:2401 / tools/rec/index.html:2497 / tools/rec/index.html:2663 / tools/rec/index.html:2686 / tools/rec/index.html:2825 / tools/rec/index.html:2833 / tools/rec/index.html:2892 / tools/rec/index.html:2977 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T16 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.returnHit | 台 | tools/rec/index.html:1362 / tools/rec/index.html:2050 / tools/rec/index.html:2587 / tools/rec/index.html:2682 / tools/rec/index.html:2706 / tools/rec/index.html:2730 / tools/rec/index.html:2819 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.returnHit.at | 台 | tools/rec/index.html:1025 / tools/rec/index.html:1362 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.c3 | 台 | tools/rec/index.html:1362 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.keepG | 台 | tools/rec/index.html:1362 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.kind | 台 | tools/rec/index.html:1362 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["at","cz"] | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.label | 台 | tools/rec/index.html:1362 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"] | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.lcdG | 台 | tools/rec/index.html:1362 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.phase | 台 | js/defs/tokyoghoul.js:30 (tokyoghoul) / tools/rec/index.html:1362 / tools/rec/index.html:694 (karakuri2) / tools/rec/index.html:942 (vivy) | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["ed","reboot"] | S | 許可 | サブCZへの退避：hitオブジェクトのコピー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.returnHit.realG | 台 | tools/rec/index.html:1362 | number | コード決定 | INT0 | number：0以上の安全な整数 | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.trig | 台 | tools/rec/index.html:1362 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["32G目の小役","CZスルー天井","その他・不明","スイカ","スルー天井","ゼーガ目","チャンス目","フリーズ","リプレイ","リプレイ2連","レア役","ロングフリーズ","不明","天井","引き戻し","弱チェリー","弱レア役","強チェリー","是我チェリー","番番ゾーン","精神世界中の弱🍒","規定G・ゾーン","規定G数","規定pt","運命盤"] | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.returnHit.via | 台 | tools/rec/index.html:1362 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT直撃","BIG","CCGの死神","CZ","REG","エピソードボーナス","カミナギボーナス","シズノボーナス","シズノ覚醒ゾーン","シズノ覚醒ゾーンEX","シズノ覚醒ゾーン輪廻の絆","ゼーガバースト","ゼーガバースト是我","リザレクションボーナス","レミニセンス","上位AT","劇場ジャッジ","大喰いの利世","幕間チャンス","有馬ジャッジメント","機械仕掛けの女神","機械仕掛けの神","漢磨きチャレンジ","漢磨きバトル","運命の一劇"] | S | 許可 | サブCZへの退避：hitオブジェクトのコピー | — |
| session.revive | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1355 / tools/rec/index.html:2552 / tools/rec/index.html:2914 / tools/rec/index.html:3245 / tools/rec/index.html:3253 / tools/rec/index.html:4697 | number | コード決定/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.rewardHint | 台 | tools/rec/index.html:1358 / tools/rec/index.html:2765 / tools/rec/index.html:2779 / tools/rec/index.html:3040 / tools/rec/index.html:3075 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT","AT以上","AT＋上位","幕間チャンス","幕間以上","懸糸傀儡演舞","機械仕掛けの神"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.sentAt | 台 | tools/rec/index.html:3599 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| session.setup | 台 | tools/rec/index.html:2050 / tools/rec/index.html:3655 / tools/rec/index.html:4697 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.setup.c3 | 台 | js/defs/banchobd.js:89 (banchobd) / js/defs/tokyoghoul.js:16 (tokyoghoul) / js/defs/zegapain.js:123 (zegapain) / tools/rec/index.html:645 (generic) / tools/rec/index.html:673 (karakuri2) / tools/rec/index.html:809 (hibireturn) / tools/rec/index.html:901 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.setup.henkan | 台 | tools/rec/index.html:906 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["lv1","lv2","lv3","none"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.lastBonus | 台 | tools/rec/index.html:811 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["BIG","REG","不明"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.lastCz | 台 | tools/rec/index.html:676 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["しろがね","アンジェリーナ","ギイ＆オリンピア","ピエロ","フェイスレス","フランシーヌ人形","リーゼ","不明","勝","手","敵4人","真夜中のサーカス","祈るフランシーヌ","笑顔のフランシーヌ","鳴海"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.lastHit | 台 | js/defs/tokyoghoul.js:20 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["atEnd","czFail","judgeFail","unknown"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.melon | 台 | tools/rec/index.html:675 (karakuri2) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.setup.plate | 台 | tools/rec/index.html:904 (vivy) | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[1,10,11,12,13,14,15,16,17,18,2,3,4,5,6,7,8,9] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.prevAtResult | 台 | js/defs/tokyoghoul.js:27 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["kakenuke","other"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.prevCzKiteiCands[] | 台 | js/defs/tokyoghoul.js:26 (tokyoghoul) | number | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[100,150,200,250,300,400,50,500,600] | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.setup.prevCzKiteiG | 台 | js/defs/tokyoghoul.js:26 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.setup.prevCzLcdG | 台 | js/defs/tokyoghoul.js:25 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.setup.prevCzRealG | 台 | js/defs/tokyoghoul.js:24 (tokyoghoul) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.setup.prevCzTrig | 台 | js/defs/tokyoghoul.js:23 (tokyoghoul) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["レア役","不明","天井","精神世界中の弱🍒","規定G数"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.pt | 台 | js/defs/banchobd.js:25 (banchobd) / tools/rec/index.html:902 (vivy) | number | 数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存経路と値の生成元を確認 | — |
| session.setup.seatState | 台 | js/defs/banchobd.js:89 (banchobd) / js/defs/tokyoghoul.js:17 (tokyoghoul) / tools/rec/index.html:2019 / tools/rec/index.html:3234 / tools/rec/index.html:903 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["afterAt","keepConfirmed","other","reset","resetConfirmed","resetGuess","resetNoAt","unknown"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.setup.stage | 台 | js/defs/banchobd.js:56 (banchobd) / tools/rec/index.html:905 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["arayashiki","dagashi","metal","nier","other","park","sunrise","zodiac"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.stage0 | 台 | tools/rec/index.html:810 (hibireturn) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["リセット後","不明"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.setup.state | 台 | tools/rec/index.html:674 (karakuri2) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["AT後","CZ後","リセット後","不明"] | S | 許可 | 定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.shop | 台 | tools/rec/index.html:3656 / tools/rec/index.html:4697 / tools/rec/index.html:4709 | string | 自由入力 | NAME | string：元の値に改行・タブ・制御文字がないことを確認し前後空白除去、最大200字、RAW/stringValue | T8 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue；直接代入・更新 | B292 |
| session.stage | 台 | js/defs/banchobd.js:39 / js/defs/banchobd.js:81 / js/defs/zegapain.js:125 (zegapain) / tools/rec/index.html:2514 / tools/rec/index.html:2600 / tools/rec/index.html:2617 / tools/rec/index.html:2723 / tools/rec/index.html:2939 / tools/rec/index.html:2947 / tools/rec/index.html:3016 / tools/rec/index.html:3028 / tools/rec/index.html:3133 / tools/rec/index.html:3134 / tools/rec/index.html:3245 / tools/rec/index.html:4697 / tools/rec/index.html:4705 / tools/rec/index.html:735 (karakuri2) / tools/rec/index.html:939 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["arayashiki","deftera","evening","lastEntangle","maihama","metal","nier","satsuei","school","sunrise","zodiac","アラヤシキ展望台","サンライズ","ゾディアック・サインズ・フェス","ニーアランド","フウ屋敷","メタルフロート","ラストエンタングル","仲町サーカス","偵察","北極デフテラ","夕方","学校","才賀善治屋敷 夕方","舞浜","訪れし者"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.startAt | 台 | tools/rec/index.html:1025 / tools/rec/index.html:4697 | string | コード決定 | ISO | string：ISO 8601日時、実在・解析可・40字以内（nowISOのUTC形式、旧保存のISO形式も保持） | T3 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.startLcdG | 台 | tools/rec/index.html:3659 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T15 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.startNote | 台 | tools/rec/index.html:3662 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| session.startRealG | 台 | tools/rec/index.html:3659 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T14 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.storeId | 台 | tools/rec/index.html:1036 / tools/rec/index.html:4697 / tools/rec/index.html:4709 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | T10 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.tags | 台 | tools/rec/index.html:1365 / tools/rec/index.html:2182 / tools/rec/index.html:2598 / tools/rec/index.html:2767 / tools/rec/index.html:2783 / tools/rec/index.html:3245 / tools/rec/index.html:4697 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；保存オブジェクトのメンバー；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| session.tags.{o.tag} | 台 | tools/rec/index.html:2598 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；未知の拒否；直接代入・更新 | — |
| session.tags.{t.tag} | 台 | tools/rec/index.html:2182 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；未知の拒否；直接代入・更新 | — |
| session.tags.{v.tag} | 台 | tools/rec/index.html:2767 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；未知の拒否；直接代入・更新 | — |
| session.ticket | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1360 / tools/rec/index.html:2197 / tools/rec/index.html:2601 / tools/rec/index.html:2818 / tools/rec/index.html:3151 / tools/rec/index.html:3245 / tools/rec/index.html:4697 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.totalEnd | 台 | tools/rec/index.html:3429 / tools/rec/index.html:3663 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T20 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.totalStart | 台 | tools/rec/index.html:3661 / tools/rec/index.html:4697 | number | 数値入力 | INT0 | number：0以上の安全な整数 | T19 | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.vAc | 台 | tools/rec/index.html:1325 / tools/rec/index.html:2050 / tools/rec/index.html:2493 / tools/rec/index.html:2497 / tools/rec/index.html:2507 / tools/rec/index.html:3245 / tools/rec/index.html:4705 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；保存オブジェクトのメンバー；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| session.vAc.exAt | 台 | tools/rec/index.html:2493 / tools/rec/index.html:2546 | number | コード決定 | INT0 | number：0以上の安全な整数；下限1 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.vAc.fromZen | 台 | tools/rec/index.html:2493 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["前兆中"] | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.vAc.id | 台 | tools/rec/index.html:1036 / tools/rec/index.html:2493 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認 | — |
| session.vAc.lamp | 台 | tools/rec/index.html:2493 / tools/rec/index.html:945 (vivy) | string | 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["blue","green","white","yellow","白","緑","青","黄"] | S | 許可 | 保存オブジェクトのメンバー；定義の選択肢。機種・イベントの該当定義との一致が必要 | — |
| session.vAc.sets | 台 | tools/rec/index.html:2493 / tools/rec/index.html:2545 | number | コード決定 | INT0 | number：0以上の安全な整数；下限1 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.vPlate | 台 | tools/rec/index.html:1126 / tools/rec/index.html:1322 / tools/rec/index.html:1325 / tools/rec/index.html:2514 / tools/rec/index.html:2821 / tools/rec/index.html:3245 / tools/rec/index.html:4705 | number | コード決定/数値入力 | INT0 | Vivyのプレート番号：1〜18；number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.vPt | 台 | tools/rec/index.html:1322 / tools/rec/index.html:1325 / tools/rec/index.html:2117 / tools/rec/index.html:2125 / tools/rec/index.html:2389 / tools/rec/index.html:2398 / tools/rec/index.html:2399 / tools/rec/index.html:2489 / tools/rec/index.html:2497 / tools/rec/index.html:2514 / tools/rec/index.html:2539 / tools/rec/index.html:2821 / tools/rec/index.html:3245 / tools/rec/index.html:4705 | number | コード決定/数値入力 | INT0 | number：0以上の安全な整数 | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；直接代入・更新 | — |
| session.zegapainMoonlightOn | 台 | js/defs/zegapain.js:60 / tools/rec/index.html:1322 / tools/rec/index.html:3245 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| session.zegapainSystemOn | 台 | js/defs/zegapain.js:72 / tools/rec/index.html:1322 / tools/rec/index.html:3245 | boolean | コード決定 | BOOL | boolean：true または false | S | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| session.zenchou | 台 | js/defs/tokyoghoul.js:44 (tokyoghoul) / tools/rec/index.html:1322 / tools/rec/index.html:1369 / tools/rec/index.html:1370 / tools/rec/index.html:1371 / tools/rec/index.html:2492 / tools/rec/index.html:2514 / tools/rec/index.html:2600 / tools/rec/index.html:2832 / tools/rec/index.html:2837 / tools/rec/index.html:2895 / tools/rec/index.html:2921 (banchobd) / tools/rec/index.html:2921 (zegapain) / tools/rec/index.html:2940 / tools/rec/index.html:2947 / tools/rec/index.html:2992 / tools/rec/index.html:3003 / tools/rec/index.html:3015 / tools/rec/index.html:3245 / tools/rec/index.html:3246 / tools/rec/index.html:3247 / tools/rec/index.html:3248 / tools/rec/index.html:4697 / tools/rec/index.html:657 (generic) / tools/rec/index.html:738 (karakuri2) / tools/rec/index.html:868 (hibireturn) / tools/rec/index.html:940 (vivy) | boolean / number | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：[0,1,2,3,false] | S | 許可 | 保存オブジェクトのメンバー；保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| session.{unknown} | 台 | tools/rec/index.html:4426; tools/rec/index.html:4431; tools/rec/index.html:1322 | array / boolean / number / object / string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外；動的キー・未知名を許可しない；未知の拒否；未知の拒否。原本は保持、分析は全型・全子孫を除外して件数だけ数える | B292 |
| settings | その他 | tools/rec/index.html:4729 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用；直接代入・更新 | B293 |
| settings.areaOrder | その他 | tools/rec/index.html:1827 / tools/rec/index.html:3747 / tools/rec/index.html:4436 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；直接代入・更新 | — |
| settings.lastEntryKind | その他 | tools/rec/index.html:4018 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；直接代入・更新 | — |
| settings.lastShop | その他 | tools/rec/index.html:4718 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；直接代入・更新 | — |
| settings.lastStoreId | その他 | tools/rec/index.html:4018 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；直接代入・更新 | — |
| settings.lend | その他 | tools/rec/index.html:4684 / tools/rec/index.html:4730 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；直接代入・更新 | — |
| settings.tagAuto | その他 | tools/rec/index.html:1829 | object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；直接代入・更新 | B293 |
| settings.tagAuto.hint | その他 | tools/rec/index.html:1829 | string | コード決定（式の値域・由来は未解決） | — | コード定数 "設定示唆" | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| settings.tagAuto.mode | その他 | tools/rec/index.html:1829 | string | コード決定（式の値域・由来は未解決） | — | コード定数 "モード示唆" | 除外 | 除外 | §5-5/§5-9：除外優先；保存オブジェクトのメンバー | — |
| settings.tagAuto.{k} | その他 | tools/rec/index.html:1893 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；未知の拒否；直接代入・更新 | — |
| settings.tagList | その他 | tools/rec/index.html:1828 / tools/rec/index.html:1889 | array / boolean / number / object / string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；直接代入・更新 | — |
| storageKey | その他 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定（式の値域・由来は未解決） | — | 未確定：分析に掲載しない | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| store | その他 | tools/rec/index.html:3847 | object | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない | B293 |
| store.area | 店舗 | tools/rec/index.html:1381 / tools/rec/index.html:3879 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| store.conds | 店舗 | tools/rec/index.html:1382 / tools/rec/index.html:1383 / tools/rec/index.html:3847 | array | コード決定 | — | 探索専用。明示した子パスだけを個別判定。容器丸ごとの出力なし | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；容器自身はセルに出さない。許可は子孫へ継承しない；直接代入・更新 | B293 |
| store.conds[].exch | 店舗 | tools/rec/index.html:1375 / tools/rec/index.html:3938 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | コード決定 | — | 有限数 > 0 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| store.conds[].exchPer1000 | 店舗 | tools/rec/index.html:1375 / tools/rec/index.html:3938 | number | 数値入力 | POS | number：0超の有限数 | P | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| store.conds[].id | 店舗 | tools/rec/index.html:1036 / tools/rec/index.html:1375 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | P | 許可 | 保存経路と値の生成元を確認 | — |
| store.conds[].kind | 店舗 | tools/rec/index.html:1375 / tools/rec/index.html:3938 | string | コード決定 / 選択肢 | ENUM | 機種別・イベント別・定義別の列挙と型も含めて完全一致：["pachinko","slot"] | P | 許可 | 保存経路と値の生成元を確認；定義の選択肢。機種・イベントの該当定義との一致が必要；直接代入・更新 | — |
| store.conds[].label | 店舗 | tools/rec/index.html:1375 / tools/rec/index.html:3938 | string | 自由入力 | — | 入力欄由来の任意文字列 | 除外 | 除外 | 保存経路と値の生成元を確認；条件名の原文は除外。P表の名前ラベル列を削除；直接代入・更新 | B292 |
| store.conds[].lend | 店舗 | tools/rec/index.html:1375 / tools/rec/index.html:3938 | number | 数値入力 | POS | number：0超の有限数 | P | 許可 | 保存経路と値の生成元を確認；直接代入・更新 | — |
| store.conds[].replayLimit | 店舗 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array / object | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | B293 |
| store.conds[].replayLimit.mode | 店舗 | tools/rec/index.html:1418 | string | 選択肢 | — | unset / none / fixed | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| store.conds[].replayLimit.value | 店舗 | tools/rec/index.html:1418 | number | 数値入力 | — | 0以上の整数 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認 | — |
| store.conds[].replayUnit | 店舗 | tools/rec/index.html:1375 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | number | 数値入力 | — | 有限数 > 0 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| store.conds[].stockView | 店舗 | tools/rec/index.html:1375 / tools/rec/index.html:3936 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定 | — | payable | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| store.conds[].{unknown} | 店舗 | tools/rec/index.html:4426; tools/rec/index.html:4431; tools/rec/index.html:1322 | array / boolean / number / object / string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外；動的キー・未知名を許可しない；未知の拒否；未知の拒否。原本は保持、分析は全型・全子孫を除外して件数だけ数える | B292 |
| store.createdAt | 店舗 | tools/rec/index.html:3847 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定 | — | 有効なISO日時 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用 | — |
| store.id | 店舗 | tools/rec/index.html:1036 / tools/rec/index.html:3847 | string | コード決定 | ID | string：^[0-9A-Za-z-]{1,64}$（再発行・切詰め・参照不明/重複の黙示正規化なし） | P | 許可 | 保存経路と値の生成元を確認 | — |
| store.memo | 店舗 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| store.name | 店舗 | tools/rec/index.html:1380 / tools/rec/index.html:3847 / tools/rec/index.html:3865 / tools/rec/index.html:3866 / tools/rec/index.html:3871 / tools/rec/index.html:3876 | string | 自由入力 | NAME | string：元の値に改行・タブ・制御文字がないことを確認し前後空白除去、最大200字、RAW/stringValue | P | 許可 | 保存経路と値の生成元を確認；名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue；直接代入・更新 | B292 |
| store.note | 店舗 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | 自由入力 | — | 任意文字列（生成文・選択内容との連結も含む） | 除外 | 除外 | §5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | — |
| store.updatedAt | 店舗 | tools/rec/index.html:3847 / tools/rec/index.html:3876 / 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | string | コード決定 | — | 有効なISO日時 | 除外 | 除外 | §5-5/§5-9：除外優先；保存経路と値の生成元を確認；常時除外。型によらず全子孫に適用；直接代入・更新 | — |
| store.{unknown} | 店舗 | tools/rec/index.html:4426; tools/rec/index.html:4431; tools/rec/index.html:1322 | array / boolean / number / object / string | 自由入力 | — | 未確定：分析に掲載しない | 除外 | 除外 | JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外；動的キー・未知名を許可しない；未知の拒否；未知の拒否。原本は保持、分析は全型・全子孫を除外して件数だけ数える | B292 |
| tagList | その他 | 仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能） | array | コード決定（式の値域・由来は未解決） | — | 常時除外の容器。全子孫を除外し出力しない | —（容器） | 除外 | B293：容器自身は出力しない。探索する場合も葉を個別判定し、常時除外の全子孫拒否を優先；§5-5/§5-9：除外優先；常時除外。型によらず全子孫に適用 | B293 |

## 固定列との衝突10件の裁定

- `session.machine`：B292 許可（NAME）。名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue。
- `session.shop`：B292 許可（NAME）。名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue。
- `session.dai`：B292 許可（NAME）。名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue。
- `entry.machine`：B292 許可（NAME）。名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue。
- `entry.storeName`：B292 許可（NAME）。名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue。
- `store.name`：B292 許可（NAME）。名前6パスだけの限定例外。RAW文字列、前後空白除去、最大200字、改行・タブ・制御文字拒否。常にstringValue。
- `store.conds[].label`：B292 除外（範囲外）。条件名の原文は除外。P表の名前ラベル列を削除。
- `session.money.startMedal`：B293 許可（INT0）。実戦の持ちメダル・クレジット。店の貯玉口座残高ではない。既存収支・AT/CZ差枚の計算元。
- `session.money.endMedal`：B293 許可（INT0）。実戦の持ちメダル・クレジット。店の貯玉口座残高ではない。既存収支・AT/CZ差枚の計算元。
- `ev.cr`：B293 許可（INT0）。実戦の持ちメダル・クレジット。店の貯玉口座残高ではない。既存収支・AT/CZ差枚の計算元。

## 固定列の計算・非保存値

T2 は endAt/cur から状態、T23 invested(money)、T24 replayed(money)、T25–26 profit(session)、T28 follow[].amount、T29 expectedTotal(session)、T30 entry.linkedSessionId と entry.id、T31 紐付きと profit の既存規則、T32 events.length、T33–34 掲載/除外件数。E1 親session.id、E2 配列順、E19–20 件数、E21 sel/hitSel/extra/nのいずれかに許可値、またはS表に許可値が1つ以上（空・未知だけの容器は不可）。M14–17 は entryCash/entryStock/entryStockYen/entryYen。P は store.id/name/conds[].kind と条件数、条件ID/lend/exchPer1000（条件名なし）。S は許可された台/出来事の葉のみ。計算結果は保存パスではないので全パス数に含めない。

## 保存・補正・移行の追跡

- tools/rec/index.html:1050：function fixMoney。
- tools/rec/index.html:1322：function fixSession。
- tools/rec/index.html:1375：function fixStores。
- tools/rec/index.html:1398：function fixEntries。
- tools/rec/index.html:1278：function save(。
- tools/rec/index.html:1240：function load(。
- tools/rec/index.html:1218：function flushOutbox。
- tools/rec/index.html:2034：function snapshot。
- tools/rec/index.html:2050：function push(type。
- tools/rec/index.html:4426：d.stores.forEach(。
- tools/rec/index.html:4431：d.entries.forEach(。
- tools/rec/index.html:4697：S.cur={id:uid()。
- js/rec-store.js：保存されたsessionをコピーして保持。未知プロパティも保持し得る。入力blobを上記に固定。レコードの実体は一切読まない。
- js/defs/banchobd.js:23 ev ← spread fields
- js/defs/banchobd.js:23 push → session.events[]
- js/defs/banchobd.js:23 record → a.push → session.events[]
- js/defs/banchobd.js:25 record → a.push → session.events[]
- js/defs/banchobd.js:28 record → a.push → session.events[]
- js/defs/banchobd.js:31 record → a.push → session.events[]
- js/defs/banchobd.js:33 record → a.push → session.events[]
- js/defs/banchobd.js:35 record → a.push → session.events[]
- js/defs/banchobd.js:38 record → a.push → session.events[]
- js/defs/banchobd.js:39 ev.sel ← spread sel
- js/defs/banchobd.js:39 record → a.push → session.events[]
- js/defs/banchobd.js:40 record → a.push → session.events[]
- js/defs/banchobd.js:42 record → a.push → session.events[]
- js/defs/banchobd.js:45 record → a.push → session.events[]
- js/defs/banchobd.js:49 record → a.push → session.events[]
- js/defs/banchobd.js:52 record → a.push → session.events[]
- js/defs/banchobd.js:55 session.{k} → session.bPt, session.bZone, session.bZen（明示行以外は既定拒否）
- js/defs/banchobd.js:63 record → a.push → session.events[]
- js/defs/banchobd.js:81 push → session.events[]
- js/defs/zegapain.js:27 push → session.events[]
- js/defs/zegapain.js:47 session.rare.{entry.key} → 定義の具体パスに展開済み、または常時除外の子孫
- js/defs/zegapain.js:47 session.rare.{entry.key} → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- js/defs/zegapain.js:48 push → session.events[]
- js/defs/zegapain.js:62 push → session.events[]
- js/defs/zegapain.js:73 push → session.events[]
- tools/rec/index.html:1325 session.{k} → session.vPt, session.vPlate, session.vAc（明示行以外は既定拒否）
- tools/rec/index.html:1327 session.{k} → session.realG, session.lcdG, session.c3（明示行以外は既定拒否）
- tools/rec/index.html:1328 ev.{k} → fixEntries/fixSession/money配列の有限キーへ展開
- tools/rec/index.html:1328 ev.{k} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1329 / tools/rec/index.html:1330 / tools/rec/index.html:3237 session.money.{k} → fixEntries/fixSession/money配列の有限キーへ展開
- tools/rec/index.html:1329 session.money.{k} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1330 session.money.{k} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1351 / tools/rec/index.html:1352 session.rare.{r.key} → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:1351 session.rare.{r.key} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1351 session.rare.{r.key}.s → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:1351 session.rare.{r.key}.w → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:1352 session.rare.{r.key} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1352 session.rare.{r.key}.hit → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1352 session.rare.{r.key}.hit → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:1352 session.rare.{r.key}.n → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:1406 entry.{k} → fixEntries/fixSession/money配列の有限キーへ展開
- tools/rec/index.html:1406 entry.{k} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1492 ledger.events[].{field} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:1893 settings.tagAuto.{k} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:2019 push → session.events[]
- tools/rec/index.html:2050 push → session.events[]
- tools/rec/index.html:2055 Object.assign → ev
- tools/rec/index.html:2057 Object.assign → ev
- tools/rec/index.html:2099 push → session.events[]
- tools/rec/index.html:2117 push → session.events[]
- tools/rec/index.html:2180 push → session.events[]
- tools/rec/index.html:2182 push → session.events[]
- tools/rec/index.html:2182 session.tags.{t.tag} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:2187 push → session.events[]
- tools/rec/index.html:2196 push → session.events[]
- tools/rec/index.html:2197 push → session.events[]
- tools/rec/index.html:2210 push → session.events[]
- tools/rec/index.html:2387 session.{k} → session.c3, session.lcdG, session.realG（明示行以外は既定拒否）
- tools/rec/index.html:2400 session.{x.k} → session.lcdG, session.realG（明示行以外は既定拒否）
- tools/rec/index.html:2401 session.{n.k} → session.realG, session.lcdG（明示行以外は既定拒否）
- tools/rec/index.html:2406 push → session.events[]
- tools/rec/index.html:2420 push → session.events[]
- tools/rec/index.html:2447 push → session.events[]
- tools/rec/index.html:2463 push → session.events[]
- tools/rec/index.html:2464 push → session.events[]
- tools/rec/index.html:2468 push → session.events[]
- tools/rec/index.html:2470 push → session.events[]
- tools/rec/index.html:2489 ev.aux ← spread aux
- tools/rec/index.html:2489 push → session.events[]
- tools/rec/index.html:2492 push → session.events[]
- tools/rec/index.html:2493 push → session.events[]
- tools/rec/index.html:2497 push → session.events[]
- tools/rec/index.html:2507 push → session.events[]
- tools/rec/index.html:2514 push → session.events[]
- tools/rec/index.html:2516 push → session.events[]
- tools/rec/index.html:2517 ev ← spread (memo.value.trim()?{note:memo.value.trim()}:{})
- tools/rec/index.html:2517 push → session.events[]
- tools/rec/index.html:2539 ev ← spread (gain!=null?{gain}:{})
- tools/rec/index.html:2539 ev ← spread (memo.value.trim()?{note:memo.value.trim()}:{})
- tools/rec/index.html:2539 push → session.events[]
- tools/rec/index.html:2545 push → session.events[]
- tools/rec/index.html:2546 push → session.events[]
- tools/rec/index.html:2552 ev ← spread (sel?{sel}:{})
- tools/rec/index.html:2552 push → session.events[]
- tools/rec/index.html:2591 session.rare.{t.key}.hit → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:2591 session.rare.{t.key}.hit → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:2598 session.tags.{o.tag} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:2610 ev ← spread fields
- tools/rec/index.html:2610 push → session.events[]
- tools/rec/index.html:2617 push → session.events[]
- tools/rec/index.html:2685 ev ← spread fields
- tools/rec/index.html:2685 push → session.events[]
- tools/rec/index.html:2708 push → session.events[]
- tools/rec/index.html:2709 push → session.events[]
- tools/rec/index.html:2713 push → session.events[]
- tools/rec/index.html:2727 ev ← spread fields
- tools/rec/index.html:2727 push → session.events[]
- tools/rec/index.html:2732 push → session.events[]
- tools/rec/index.html:2743 push → session.events[]
- tools/rec/index.html:2767 session.tags.{v.tag} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:2786 push → session.events[]
- tools/rec/index.html:2798 / tools/rec/index.html:3038 session.parCount.{p.key} → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:2798 session.parCount.{p.key} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:2803 push → session.events[]
- tools/rec/index.html:2823 ev ← spread fields
- tools/rec/index.html:2823 push → session.events[]
- tools/rec/index.html:2824 push → session.events[]
- tools/rec/index.html:2826 push → session.events[]
- tools/rec/index.html:2832 push → session.events[]
- tools/rec/index.html:2837 push → session.events[]
- tools/rec/index.html:2892 push → session.events[]
- tools/rec/index.html:2893 push → session.events[]
- tools/rec/index.html:2895 push → session.events[]
- tools/rec/index.html:2914 push → session.events[]
- tools/rec/index.html:2940 push → session.events[]
- tools/rec/index.html:2949 push → session.events[]
- tools/rec/index.html:2978 push → session.events[]
- tools/rec/index.html:2995 push → session.events[]
- tools/rec/index.html:3006 push → session.events[]
- tools/rec/index.html:3018 push → session.events[]
- tools/rec/index.html:3029 push → session.events[]
- tools/rec/index.html:3030 push → session.events[]
- tools/rec/index.html:3037 / tools/rec/index.html:3048 session.parallel.{p.key} → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:3037 session.parallel.{p.key} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:3038 session.parCount.{p.key} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:3042 push → session.events[]
- tools/rec/index.html:3048 session.parallel.{p.key} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:3053 session.rare.{p.resetRare}.nPending → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:3053 session.rare.{p.resetRare}.nPending → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:3055 push → session.events[]
- tools/rec/index.html:3072 push → session.events[]
- tools/rec/index.html:3083 push → session.events[]
- tools/rec/index.html:3093 push → session.events[]
- tools/rec/index.html:3105 ev ← spread (DEF().noteSeparate&&ta?.value.trim()?{note:ta.value.trim()}:{})
- tools/rec/index.html:3105 push → session.events[]
- tools/rec/index.html:3120 push → session.events[]
- tools/rec/index.html:3133 push → session.events[]
- tools/rec/index.html:3134 push → session.events[]
- tools/rec/index.html:3139 push → session.events[]
- tools/rec/index.html:3153 ev ← spread fields
- tools/rec/index.html:3153 push → session.events[]
- tools/rec/index.html:3201 ev.after ← spread run.counts
- tools/rec/index.html:3201 ev.before ← spread before
- tools/rec/index.html:3201 push → session.events[]
- tools/rec/index.html:3201 session.edRuns[].counts ← spread counts
- tools/rec/index.html:3222 push → session.events[]
- tools/rec/index.html:3236 session.edRuns[].counts ← spread ev.before
- tools/rec/index.html:3237 session.money.{k} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:3245 session.{k} → session.bPt, session.bUpper, session.bZen, session.bZone, session.c3, session.hit, session.judgeWins, session.lcdG, session.melonApprox, session.melonLeft, session.melonPhase, session.mode, session.modeEra, session.modeHint, session.modeHints, session.nextMark, session.parCount, session.parallel, session.pendingReward, session.prevStage, session.rare, session.realG, session.returnHit, session.revive, session.rewardHint, session.stage, session.tags, session.ticket, session.vAc, session.vPlate, session.vPt, session.zegapainMoonlightOn, session.zegapainSystemOn, session.zenchou（明示行以外は既定拒否）
- tools/rec/index.html:3254 session.parCount.{last.par} → 定義の具体パスに展開済み、または常時除外の子孫
- tools/rec/index.html:3254 session.parCount.{last.par} → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）
- tools/rec/index.html:3264 push → session.events[]
- tools/rec/index.html:3265 push → session.events[]
- tools/rec/index.html:3269 session.money.replays[] ← spread (late?{late:true}:{})
- tools/rec/index.html:3271 ev ← spread (late?{late:true}:{})
- tools/rec/index.html:3271 push → session.events[]
- tools/rec/index.html:3362 push → session.events[]
- tools/rec/index.html:3615 push → session.events[]
- tools/rec/index.html:3696 session.money.{k}[].amount → fixEntries/fixSession/money配列の有限キーへ展開
- tools/rec/index.html:3696 session.money.{k}[].at → fixEntries/fixSession/money配列の有限キーへ展開
- tools/rec/index.html:4081 push → session.events[]
- tools/rec/index.html:4697 session ← spread (resolved?{mid:resolved.mid}:{})
- tools/rec/index.html:4705 Object.assign → session
- tools/rec/index.html:4709 Object.assign → session

## 旧データで選択内容が文章（ev.text）だけに残り得る出来事

基準版でも構造化引数を渡さない下記経路がある。導入以前の版・日付は現行ソースだけでは確定できず、旧形式の時期は要確認。exportStructured 導入前の別形式 logs も本文だけになり得るが、分析対象は通常JSONのevents。文章を解析して復元する処理は作らない。

| type | 機種・経路 | 形式の時期 | 本文生成箇所 |
| --- | --- | --- | --- |
| tagClear | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2099 |
| toggle（OFF） | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2182 |
| toggle（ON） | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2182 |
| c3 | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2187 |
| ticket | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2197 |
| rareFix | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2210 |
| pendingFire | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2406 |
| zenchouEnd | vivy | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2492 |
| zenchouEnd | vivy | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2514 |
| yuuri | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2786 |
| zenchou | zenchou定義を持つ機種（generic含む） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2832 |
| zenchou | zenchou定義を持つ機種（generic含む） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2837 |
| zenchou | zenchou定義を持つ機種（generic含む） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2895 |
| zenchou | zenchou定義を持つ機種（generic含む） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2940 |
| zenchouEnd | zenchou定義を持つ機種（generic含む） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2949 |
| gFix | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2978 |
| zenchouEnd | zenchou定義を持つ機種（generic含む） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:2995 |
| zenchouEnd | zenchou定義を持つ機種（generic含む） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:3006 |
| pendingCancel | 共通（機種のボタン・定義で適用） | 基準版にも存在／旧版の開始時期は未確定 | tools/rec/index.html:3072 |

旧版の確認範囲：hitSel は 749890a（2026-09-10、rec49）で追加。親版にも hitStart の hit/via/trig/where/zenFrom/fromPending はあり、出来事全体が文章だけだったとは扱わない。東京喰種の menu→sel.kind/key/label は aa841f8（2026-11-26）で追加。これらはローカルgit履歴のコード差分で確認した調査注記で、スクリプトは履歴取得を実行しない。これ以前の別形式全体の導入時期・対象機種は未確定。旧 hitStart/hitEnd/atStart/stage/extra/parStart/parEnd が構造化フィールドを持つかは保存データの実在フィールドだけで判定し、存在しない値を本文から復元しない。

## 要確認・拾い切れない経路

- JSON取込は未知プロパティ・任意の入れ子を保持するため、保存可能な全名称の有限列挙は不可能。未知は全型除外。
- 店舗編集には専用の自由メモ欄はない（storeEditの名前・地域・条件入力を確認）。store.memo/note行は取込で保持され得る未知フィールドに対する明示的な除外予約で、現行UIの保存実績を意味しない。
- 動的7経路は有限展開して明示行の存在を検査済み。展開できないキーは既定拒否。旧形式の導入時期を推測せず、値は現行の許可範囲と照合する。


### 要確認パス一覧（食い違いを含む）


