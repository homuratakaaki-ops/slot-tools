# 番長番付専用rec 修正指示書 v0.2（R1：CZ成功→AT移行の取消）

- 宛先：ツムギ（実装はミコトへ委任し、ツムギがレビューする）
- 作成：シオン／2026-12-08（JST）
- 根拠：ネネの独立検収（作業台帳 2026-12-08「番長番付専用rec 独立検収：要修正1件（CZ成功の取消）」）、シオンの再現確認
- 対象：既存の featureブランチ `feature/rec-banchobd-1`（head `235c757`）に**コミットを足す**。新しいブランチは切らない
- 反映：**featureブランチの push まで承認済み。main へのマージは、push前報告 → シオン確認 → ネネ再検収 → 夢爽本人のその時点の承認の後**
- 着手前：作業予約表（全担当AI共通）を確認し、slot-tools に競合する予約があれば着手せず報告する

---

## 0. 守ること

- 仕様書 `banchobd-rec-spec-v1.md` §0 の不変条件はそのまま。Vivy のコードには触らない
- 触ってよいファイル：`js/defs/banchobd.js`、`tools/rec/index.html`（`?v=` の値だけ）、`tools/nisshi/index.html`（`?v=` の値だけ）、`tools/rec/acct-test.html`（作り直しのみ）、`tests/rec-banchobd.verify.mjs`、本書の追加
- 下の R1・R2 以外は変えない

---

## 1. 修正内容

### R1（必須）：CZ成功→AT開始を1つの操作にする

- 症状（ネネ再現・シオン再現済み）：CZ当選 → CZ終了で「成功」→ ATへ → 「直前を取り消す」1回で、元のCZ中ではなく「通常時・データカウンタ0・AT間G0」になる。もう1回取り消して初めてCZに戻る。漢磨きチャレンジ・漢磨きバトルの両方
- 原因：`js/defs/banchobd.js` の `czEnd` に `successOneOp:true` が無い。本体は、この設定が無いとAT開始で新しい操作を作る（東京喰種は `successOneOp:true` を設定済み）。仕様書でこの設定の指定が漏れていた（シオンの不備）
- 修正：`czEnd` に `successOneOp:true` を足す（`successToAt:'AT'` の隣）。本体は触らない
- シオンの確認：この1語だけを足した状態で、両CZとも取消1回で「CZ中・300／120／80」に戻り、B01〜B23＋追加6件の30件も合格した

### R2（ルール対応）：`?v=` の更新（AGENTS.md §9-107）

- `js/machine-master.js` を変えたのに、読み込む側の `?v=20261127` が古いまま。次の2か所を `?v=20261208` にする（値だけ変える）
  - `tools/rec/index.html` の `machine-master.js?v=`
  - `tools/nisshi/index.html` の `machine-master.js?v=`
- `tools/rec/acct-test.html` は `node tests/rec-account-build-test-page.mjs` で作り直す

### 仕様書への追記（本書をもって仕様書 v1.0 の補足とする）

- §4-8 CZ終了シートの「成功」に追加：「CZ終了の記録とAT開始は1つの操作。取消1回でCZ中（状態・データカウンタG・AT間G・pt・CZスルー・履歴）へ戻る」
- §6 に B24 を追加（下の検証1）

---

## 2. 検証

1. `tests/rec-banchobd.verify.mjs` に B24 を追加：漢磨きチャレンジ・漢磨きバトルのそれぞれで
   - 着席（データカウンタ300／AT間G120／pt80／CZスルー2）→ CZ当選 → CZ終了「成功」
   - CZ終了の `hitEnd` と AT の `hitStart` の `op` が同じ
   - 取消1回で mode が `cz`、hit がそのCZ、データカウンタG・AT間G・pt・CZスルーが当選直後と同じ、履歴の最後が CZ の `hitStart`
   - 再読み込みしても同じ
2. `tests/rec-banchobd.verify.mjs` の全件（B01〜B24＋追加分）が合格
3. 既存の rec の検証を前回と同じ範囲で再実行し、結果が前回報告と同じであること（前回から失敗していたもの〔rec-idb-sessions.e2e §8-1・rec-vivy V31・rec-account の2件〕は、基準 main でも同じ失敗であることを確かめ、新しい失敗が無いこと）
4. `git diff 235c757 -- tools/rec/index.html tools/nisshi/index.html` が `?v=` の値の2行だけであること

---

## 3. push・報告

- `feature/rec-banchobd-1` にコミットを足して push → **ここで止めて報告**
- commit 名義：実装・テスト・`?v=`（ミコト）＝ `Mikoto <codex@slot-tools.local>`、本書の追加（`docs/specs/banchobd-rec-instructions-v02.md`、夢爽の Downloads の原本を md5 で照合してコピー）＝ `Shion <claude@slot-tools.local>`
- `docs/specs/README.md` の `banchobd-rec-instructions-v01.md` の行の直後に1行を**挿入だけ**する
  `| \`banchobd-rec-instructions-v02.md\` | tools/rec 番長番付専用記録の修正指示書 v0.2（R1：CZ成功→AT移行の取消を1操作に、R2：?v= 更新。仕様書 v1.0 の補足を含む） |`
- 報告：
  1. 新しいコミットのハッシュ（`git log` からコピー。push 後のみ）
  2. R1・R2 の差分（行数つき）
  3. B24 を含むテスト結果と、既存検証の結果（前回との違い）
  4. 気づいたが直していない点（あれば）
