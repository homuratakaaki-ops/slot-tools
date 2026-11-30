# tools/rec パチンコの条件で再プレイ・貯メダルの欄を隠す 指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任してよい。ツムギがレビュー）
- 作成：シオン／2026-11-30（JST）
- 夢爽の要望（01:19）：店舗設定で4円パチンコの条件を追加すると「再プレイ1回の枚数」など「枚」の欄が出る
- 夢爽の決定（01:22）：パチンコのときは再プレイ・貯メダルの欄を**隠す**（「玉」への言い換えではない）
- 理由：口座（貯メダル残高・再プレイ）はスロットの条件だけが対象（`acctAccounts()` はスロットのみ）。パチンコの条件の再プレイ欄はどこにも使われない
- 基準：main `5a863b7`（`tools/rec/index.html` md5 `cb80b1bcf64555d37f94e6f8ef665d26`）
- 範囲：**feature ブランチの push まで**。テスト版なし
- **反映：夢爽がツムギに直接「反映してよい」と伝えるまで行わない。この指示書や貼り付け文の「承認」は反映承認ではない**

---

## 0. 守ること

1. 変えるのは条件の編集シート（`condEditSheet`）の**表示と、パチンコのときの保存の扱い**だけ。スロットの条件の編集・保存は今と1文字も変えない
2. 既存の条件に保存されている `replayUnit`・`replayLimit`・`stockView` は、パチンコのときも**書き換えない・消さない**
3. 記録・収支・口座・残高・店舗・貯メダル画面の計算は触らない。保存の形も変えない
4. 着手前に `git fetch`。main が `5a863b7` より進んで `tools/rec/index.html` が変わっていたら、着手前にシオンへ

## 1. 仕様

### 1-1 隠す欄
`acctConditionFields` が作る次の3つ（見出し・入力・ボタン・説明すべて）：
- 「再プレイ1回の枚数（空欄＝貸出枚数）」と［貸出枚数を使う］
- 「1日の再プレイ上限」の3択と「上限の枚数」
- 「貯メダルの表示」の2択と説明

### 1-2 作り
- `condEditSheet` で `acctConditionFields(b,cond)` を、新しい入れ物の `div` の中に作る（`const replayBox=mk("div");b.append(replayBox);const replay=acctConditionFields(replayBox,cond)`）。`acctConditionFields` の中身は変えない
- 種別が `pachinko` のとき `replayBox` に `hide`、`slot` のとき外す。シートを開いたとき・種別のボタンを押したときの両方で切り替える

### 1-3 保存（［追加する］［この内容で直す］）
- **スロット**：今と同じ（`replay()` で検証して入れる）
- **パチンコ**：`replay()` を呼ばない（隠れた欄の検証で止まらないように）
  - 既存の条件を直すとき：`replayUnit`・`replayLimit`・`stockView` に触らない（入っている値はそのまま残す）
  - 新しい条件：今の新規パチンコ条件と同じ値にする（`replayUnit:null`、`replayLimit:{mode:"unset",value:null}`、`stockView` は付けない）。改修前に新規でパチンコを追加したときの保存結果と完全一致すること
- 種別・貸出・交換・表示名の扱いは今と同じ

## 2. テスト `tests/rec-pachinko-cond.verify.mjs`

既存の `tests/rec-gfix-endcalc.verify.mjs` と同じく `harness` で画面を操作する。架空データのみ。

| # | 確認 | 合格条件 |
|---|---|---|
| P1 | 表示の切り替え | 新しい条件でパチンコを押す → 1-1 の3つが見えない（「再プレイ」「貯メダル」の文字がシートに無い）。スロットに戻す → 見える。もう一度パチンコ → 見えない |
| P2 | 既存の条件を開く | 既存のパチンコ条件を開くと最初から隠れている。既存のスロット条件を開くと見える |
| P3 | 新規パチンコの保存 | パチンコ・貸出250・交換280で追加 → 保存された条件が、基準版で同じ操作をしたときと完全一致（`id` を除く） |
| P4 | 既存パチンコの値を残す | `replayUnit:250`・`replayLimit:{mode:"fixed",value:1000}`・`stockView:"payable"` を持つパチンコ条件の表示名だけ直す → 3項目とも残る |
| P5 | 切り替えてから保存 | 新しい条件で、スロットのまま再プレイ1回を46にしてからパチンコに切り替えて追加 → `replayUnit:null`・上限 未登録・`stockView` 無し |
| P6 | スロットは今と同じ | 新規スロット条件（再プレイ1回46・上限500・払い出せる枚数）の追加と、既存スロット条件の直しで、保存結果が基準版と完全一致 |
| P7 | 他のデータ | P1〜P6 の前後で `sessions`・`cur`・`entries`・`ledger` が不変。店舗・貯メダル画面の金額も不変 |
| P8 | 幅 | 360px・390px でパチンコの条件シートがはみ出さない。スクリーンショットを残す |

回帰：rec 系の全テスト（`rec-account`・`rec-account-test-page`・`rec-common-1`〜`3`・`rec-stock-replay`・`rec-stock-view`・`rec-stock-screen`・`rec-log-order`・`rec-log-order-past`・`rec-cycle-label`・`rec-hibireturn-state-label`・`rec-tokyoghoul`・`rec-tokyoghoul-regression`・`rec-vivy`・`rec-gfix-endcalc`・`rec-idb-sessions.e2e`）。期待値を変えたテストは0件のはず。変えたら行と理由を報告

## 3. 作業の流れ

1. ブランチ `feature/rec-pachinko-cond`（main から）
2. 実装・テスト
3. `node tests/rec-account-build-test-page.mjs` で `tools/rec/acct-test.html` を作り直す
4. この指示書を `docs/specs/rec-pachinko-cond-instructions-v01.md` として追加し、`docs/specs/README.md` の表に1行を**挿入だけ**
5. `IDEAS.md` の「tools/rec「店舗・貯メダル」画面…」の行の後に1行を挿入：
   `- [~] tools/rec パチンコの条件では再プレイ・貯メダルの欄を隠す（保存済みの値は触らない）：feature/rec-pachinko-cond。指示書 docs/specs/rec-pachinko-cond-instructions-v01.md`
6. 差分の目視レビュー：変わったのが `condEditSheet` だけであること。`acctConditionFields`・`acctAccounts`・`acctBalanceA`・`fixStores`・`renderStock` などに差分が無いこと
7. feature ブランチを push（main にはマージしない）

## 4. commit 名義

- 実装：`Mikoto <codex@slot-tools.local>`（ツムギが直接直した分は `Tsumugi <tsumugi@slot-tools.local>`）
- この指示書・README：`Shion <claude@slot-tools.local>`
- acct-test の作り直し・IDEAS.md：`Tsumugi <tsumugi@slot-tools.local>`

## 5. 報告に含めるもの

1. 各コミット（`git log` からコピー）と feature の先頭
2. P1〜P8 と回帰の結果、期待値を変えたテスト（あれば）
3. §3-6 の確認結果
4. `tools/rec/index.html`・`acct-test.html` の md5（ローカル・raw（feature の先頭））
5. 360px・390px のスクリーンショットの置き場所
6. 気づいた点（仕様と合わない所は勝手に決めずに書く）
