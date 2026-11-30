# tools/rec「店舗・貯玉管理」画面 文字・矢印・配色の調整 指示書 v0.1（仕様込み）

- 宛先：ツムギ（実装はミコトへ委任してよい。ツムギがレビュー）
- 作成：シオン／2026-11-30（JST）
- 元：ネネ「店舗・貯玉管理画面 デザイン改善依頼書 v0.2」（夢爽の実機確認・画面録画 22:02 を受けて）。構成は承認済み、今回は**文字・矢印・配色・タップ領域だけ**
- 基準：main `2be55c4`（`tools/rec/index.html` md5 `7770f718cbb1bb5dc4df5e5a31c73494`）
- 前の仕様：`rec-stock-layout-spec-v01.md`（ここに書いていない所はそのまま有効）
- 範囲：**feature ブランチの push まで**。テスト版なし
- **反映：夢爽がツムギに直接「反映してよい」と伝えるまで行わない。この指示書や貼り付け文の「承認」は反映承認ではない**

---

## 0. 守ること

1. 変えるのは CSS と、`renderStock` の中で付けるクラス・矢印の記号だけ。計算・保存・並び・開閉のキー・シート・口座の関数は変えない。`save()` を増やさない
2. 既存のクラス名（`stock-value`・`stock-subtotal`・`stock-area` など）は消さない・変えない。色の違いは**クラスを足して**出す（既存テストの取り方を壊さないため）
3. 架空の店名・地域名・金額だけを使う（テスト・文書・コミットメッセージ）
4. 着手前に `git fetch`。main が `2be55c4` より進んで `tools/rec/index.html` が変わっていたら、`renderStock`・`.stock-*` の CSS に触れているか確かめてシオンへ（触れていなければ報告に書いて読み替えてよい）

## 1. 仕様

### 1-1 地域カードの文字（`.stock-region` の中）
| 項目 | 大きさ | 太さ | 色 |
|---|---|---|---|
| 地域名 | 18px | 太字 | `--ink` |
| 地域の合計 | 21px | 太字 | `--ink` |
| スロット／パチンコの項目名 | 14px | 普通 | 金／`--pachi` |
| 店舗数 | 12px | 普通 | `--dim` |
| スロット／パチンコの小計 | 19px | 太字 | 金／`--pachi` |

- 金額（地域の合計・小計）は `white-space:nowrap`・`font-variant-numeric:tabular-nums`。折り返すのは地域名だけ
- 360px で小計 9,999,999円 が列の中に1行で収まらない場合だけ、小計を 17px まで下げてよい（地域の合計 > 小計 の大きさの順は守る）。下げたら報告に書く

### 1-2 開閉の矢印
- 閉じている：**下向き**、開いている：**上向き**（今の ▸／▾ をやめる）
- 見た目の大きさ 18〜20px（記号の文字でも CSS の山形でもよい。色は列の色）
- 押せる所は今どおり列全体（ボタン）。高さ 44px 以上。`aria-expanded` は今どおり
- 初期は全部閉じる・スロットとパチンコは別々に開閉、は今のまま

### 1-3 開いた後の店舗カードの色（`.stock-card`、この画面の中だけ）
| 項目 | 色 |
|---|---|
| スロットの店舗の円 | 金（`--accent`） |
| パチンコの店舗の円 | 淡い青（`--pachi`） |
| 枚数・玉数 | `--ink` |
| 未登録・「—」 | `--dim` |
| マイナス・「要確認」 | 今どおり `--hot` |

- 例：`stock-value` に加えて `stock-value-slot`／`stock-value-pachi` を付けて色を上書きする
- 総資産・地域の合計は今どおり白系（`--ink`）

## 2. テスト `tests/rec-stock-style.verify.mjs`

`harness` で画面を操作。架空データ（北：A店スロット・A店パチンコ・B店スロット、南：C店スロット、未登録の口座1つ、マイナスの口座1つ）。`getComputedStyle` で確かめる。

| # | 確認 | 合格条件 |
|---|---|---|
| D1 | 地域カードの文字 | 地域名 18px・太字、地域の合計 21px・太字、項目名 14px、店舗数 12px、小計 19px（17px に下げたならその値）・太字 |
| D2 | 大きさの順 | 地域の合計の文字 ＞ 小計の文字 ＞ 項目名の文字 |
| D3 | 矢印 | 閉じているとき下向き・開いたとき上向き。矢印の描かれた大きさ（幅か高さ）が 18〜20px |
| D4 | 列のどこを押しても開く | 列ボタンの左上・中央・右下（矢印以外）を押して開閉できる。高さ44px以上 |
| D5 | 別々に開閉 | スロットを開いてもパチンコは閉じたまま。逆も同じ。初期は全部閉じる |
| D6 | 店舗カードの色 | スロットの円＝金、パチンコの円＝`--pachi`、枚数・玉数＝`--ink`、未登録の「—」＝`--dim`、マイナスの「要確認」＝`--hot` |
| D7 | 口座の操作 | 開いた中の［口座］［貯玉］が今と同じシートを開く。閉じた後も開閉の状態と色が保たれる |
| D8 | 金額・データ不変 | 改修前（`2be55c4`）と同じデータで、総資産・内訳・地域の合計・小計・各店の円が一致。操作の前後で `S` が一致 |
| D9 | 幅 | 360px・390px で、地域名20文字・地域の合計 12,345,678円・小計 9,999,999円・店の円 9,999,999円 が、はみ出さず・重ならず・金額が途中で折り返さない。閉じた状態と開いた状態のスクリーンショット |

回帰：rec 系の全テスト（`rec-account`・`rec-account-test-page`・`rec-common-1`〜`3`・`rec-stock-replay`・`rec-stock-view`・`rec-stock-screen`・`rec-stock-pachi`・`rec-stock-layout`・`rec-pachinko-cond`・`rec-log-order`・`rec-log-order-past`・`rec-cycle-label`・`rec-hibireturn-state-label`・`rec-tokyoghoul`・`rec-tokyoghoul-regression`・`rec-vivy`・`rec-gfix-endcalc`・`rec-idb-sessions.e2e`）。**既存テストの期待値は変えない**（矢印の記号を見ているテストがあれば、その行だけ直して報告）。`rec-stock-replay` のスクロール位置の揺れは既知の不安定さ（落ちたら改修前でも落ちるかを確かめて報告）

## 3. 作業の流れ

1. ブランチ `feature/rec-stock-style`（main から）
2. 実装・テスト
3. `node tests/rec-account-build-test-page.mjs` で `acct-test.html` を作り直す
4. この指示書を `docs/specs/rec-stock-style-instructions-v01.md` として追加し、`docs/specs/README.md` に1行を**挿入だけ**
5. `IDEAS.md` の「tools/rec「店舗・貯玉管理」画面の見せ方…」の行の後に1行を挿入：
   `- [~] tools/rec「店舗・貯玉管理」画面の文字・矢印・配色（地域カードの文字を大きく、開閉の矢印を下／上で大きく、店舗の円を種別の色に）：feature/rec-stock-style。指示書 docs/specs/rec-stock-style-instructions-v01.md`
6. 差分の目視レビュー：index.html の差分が CSS と `renderStock` 内のクラス・矢印だけ。`save()` の数が変わらない。新しい履歴に実在の店名・残高なし
7. feature ブランチを push（main にはマージしない）

## 4. commit 名義・報告

- 名義：実装 `Mikoto <codex@slot-tools.local>`／ツムギの直し・acct-test・IDEAS `Tsumugi <tsumugi@slot-tools.local>`／この指示書・README `Shion <claude@slot-tools.local>`
- 報告：コミットと feature の先頭、D1〜D9 と回帰の結果、直した既存テスト（あれば）、§3-6 の確認、index.html・acct-test.html の md5（ローカル・raw）、スクリーンショット（360px・390px、閉じた・開いた）の置き場所、気づいた点（仕様と合わない所は勝手に決めずに書く）
