# tools/rec 店舗・貯メダル画面にパチンコの貯玉を足す 実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任してよい。ツムギがレビュー）
- 作成：シオン／2026-11-30（JST）
- 正本：`docs/specs/rec-stock-pachi-spec-v01.md`（骨格書兼仕様書）
- 基準：main `05a0616`（`tools/rec/index.html` md5 `4154897e95a604c2b888a7de02bfaf7f`）
- 範囲：**feature ブランチの push まで**。テスト版なし
- **反映：夢爽がツムギに直接「反映してよい」と伝えるまで行わない。この指示書や貼り付け文の「承認」は反映承認ではない**

---

## 0. 守ること

1. スロットの口座・締め・自動預入・再プレイ・要確認・記録画面は触らない（仕様書 §6 の関数に差分を出さない）
2. 保存の形は増やさない。パチンコの条件に既存と同じ形の `balanceSet` が増えるだけ
3. 実データ（夢爽の店名・地域名・残高）をテスト・コード・ログに入れない。架空の店だけ
4. 着手前に `git fetch`。main が `05a0616` より進んで `tools/rec/index.html` が変わっていたら、変わった所が `renderStock`・口座の関数に触れているかを確かめてシオンへ（触れていなければ、その旨を報告に書いて読み替えて進めてよい）

## 1. 作業内容

1. ブランチ `feature/rec-stock-pachi`（main から）
2. `tools/rec/index.html`
   - 仕様書 §4：`pachiAccounts`・`pachiBalance`・`assetYenOfPachi`
   - 仕様書 §5-1〜§5-3・§5-5：`renderStock` を地域×種別の見出しに、上の枠を合計＋内訳に
   - 仕様書 §5-4：`pachiSheet`
3. `node tests/rec-account-build-test-page.mjs` で `tools/rec/acct-test.html` を作り直す
4. 仕様書とこの指示書を `docs/specs/` に追加し、`docs/specs/README.md` に2行を**挿入だけ**
5. `IDEAS.md` の「tools/rec パチンコの条件では再プレイ・貯メダルの欄を隠す…」の行の後に1行を挿入：
   `- [~] tools/rec 店舗・貯メダル画面にパチンコの貯玉（地域×種別の見出し、［貯玉］で玉数を合わせる、合計に内訳）：feature/rec-stock-pachi。正本 docs/specs/rec-stock-pachi-spec-v01.md`

## 2. 新しいテスト `tests/rec-stock-pachi.verify.mjs`

`harness`（`rec-tokyoghoul.verify.mjs`）で画面を操作する。架空データ：
- 北：A店（46枚スロット 2,000枚・1枚19.23円 ／ 4円パチンコ 交換280玉）、B店（46枚スロット 1,000枚・1枚19.23円）
- 南：C店（4円パチンコ 交換280玉）のみ
- 未分類：E店（20円スロット 500枚・1枚17.86円）
- スロットの合計は 66,620円（38,460＋19,230＋8,930）。K3 の合計は 86,612円（66,620＋19,992）

| # | 確認 | 合格条件 |
|---|---|---|
| K1 | 見出し | 「北 スロット」「北 パチンコ」「南 パチンコ」「未分類 スロット」の4つがこの順。南にスロットの見出しは無い |
| K2 | 未登録 | 何も入れていないパチンコは「未登録」「—」。「合計に入れていない口座 2」。スロットの金額・合計は改修前と同じ |
| K3 | 貯玉を合わせる | A店のパチンコの［貯玉］→［貯玉を合わせる］5,600 → カード 5,600玉・19,992円、「北 パチンコ 1店舗 19,992円」、上の枠に「スロット ○円／パチンコ 19,992円」、合計＝スロット＋19,992 |
| K4 | 入力の検証 | -1・1.5・空 → 「0以上の整数で入れてください」で保存されない |
| K5 | 合わせ直し・直す・取り消す | 6,000 に合わせ直す → 6,000玉・21,420円、履歴2件（新しい順）。新しい方を［直す］で 6,100 → 21,777円。新しい方を［取り消す］→ 5,600玉に戻る。全部取り消す → 未登録 |
| K6 | 保存の中身 | 増えたのは `S.ledger.events` の `balanceSet`（storeId・condId がパチンコの条件）だけ。sessions・cur・entries・stores・`settings` は前後で完全一致 |
| K7 | スロット側に出ない | パチンコの貯玉を入れた後も、［今日の稼働を終える］の一覧・スロットの［口座］・記録画面の店舗選び・再プレイの画面にパチンコが出ない。`acctAutoDeposit()` を呼んでも事件が増えない |
| K8 | 開閉 | 「北 スロット」を畳んでも「北 パチンコ」は開いたまま（キーが別）。再読み込みで全部展開 |
| K9 | 地域の並び | 並びを 南→北 に変える → 南 パチンコ → 北 スロット → 北 パチンコ → 未分類 スロット。並びのシートの名前は「南」「北」（種別なし） |
| K10 | 件数 | 「3地域・4店舗」（A店はスロットとパチンコで1店） |
| K11 | パチンコが無いデータ | パチンコの条件が無い店だけのデータ → 内訳の行が出ない。見出しは「地域名 スロット」、金額は改修前と同じ |
| K12 | 書き出し・取り込み | 貯玉を入れて JSON 書き出し → 空のノートへ取り込み → カード・小計・合計が同じ |
| K13 | 条件の削除 | 貯玉を入れたパチンコの条件は、今のスロットと同じく削除が止まる（文言は今のまま） |
| K14 | 幅 | 360px・390px で、パチンコのカード・［貯玉］のシート（履歴5件）・長い店名20文字・合計 12,345,678円がはみ出さない。スクリーンショットを残す |

## 3. 既存テストの直し方

- `tests/rec-stock-screen.verify.mjs` などで、見出しの文字（「北」→「北 スロット」）と合計の見出し（「貯メダル資産（換金した場合）」→「貯メダル・貯玉資産（換金した場合）」）を見ている所だけ直してよい。**金額・件数・並びの期待値は変えない**
- 直した行と理由を一覧で報告。それ以外の期待値を変えたら別に書く
- 回帰：rec 系の全テスト（`rec-account`・`rec-account-test-page`・`rec-common-1`〜`3`・`rec-stock-replay`・`rec-stock-view`・`rec-stock-screen`・`rec-pachinko-cond`・`rec-log-order`・`rec-log-order-past`・`rec-cycle-label`・`rec-hibireturn-state-label`・`rec-tokyoghoul`・`rec-tokyoghoul-regression`・`rec-vivy`・`rec-gfix-endcalc`・`rec-idb-sessions.e2e`）

## 4. 差分の目視レビュー

- 仕様書 §6 の関数に差分が無いこと
- `save()` の新しい呼び出しが `pachiSheet` の中だけであること
- 変更ファイル：`tools/rec/index.html`・`acct-test.html`・新しいテスト・直した既存テスト・`docs/specs/` の2本と README・`IDEAS.md`

## 5. push・commit 名義・報告

- `feature/rec-stock-pachi` を push（main にはマージしない）
- 名義：実装 `Mikoto <codex@slot-tools.local>`／ツムギの直し・acct-test・IDEAS・既存テストの直し `Tsumugi <tsumugi@slot-tools.local>`／仕様書・この指示書・README `Shion <claude@slot-tools.local>`
- 報告：コミット（`git log` からコピー）と feature の先頭、K1〜K14 と回帰の結果、直した既存テストの一覧、§4 の確認、index.html・acct-test.html の md5（ローカル・raw）、スクリーンショットの置き場所、気づいた点（仕様と合わない所は勝手に決めずに書く）
