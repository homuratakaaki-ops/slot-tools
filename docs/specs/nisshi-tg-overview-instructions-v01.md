# 稼働日誌「東京喰種の集計」概要カードの改修 実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任、ツムギがレビュー）
- 作成：シオン／2026-12-03（JST）
- 仕様：`nisshi-tg-overview-spec-v01.md`（正本）、骨格書 `nisshi-tg-overview-skeleton-v01.md`（どちらも Downloads 直下）
- 基準：最新の main（5d7d4ab 以降）。着手時のハッシュを報告に書く
- 反映：いつもの3段。テスト版の公開も、本体への反映も、それぞれ夢爽の承認を受けてから

## 0. 守ること

- 変えるのは仕様書 §0 の範囲だけ。手集計の値・既存の集計項目の値は変えない（aggregate は項目を足すだけ）
- js/play-stats.js は tools/rec も読む。tools/rec の画面・保存は変えない
- `feature/rec-stock-exchange`（テスト版公開中・本体未反映）と同時期になる。こちらは tools/rec/index.html の `?v=` 1か所だけ触る想定。先にあちらが main に入ったら取り込んでから全テストをやり直す。衝突したら止まって報告

## 1. 作業内容

仕様書のとおり。要点：
1. importConfirmed で `original.endedAt`（任意）を読み、行に startAt・endAt を足す。確認画面に「時刻あり ◯台／◯台」「稼働時間の合計」（§1）
2. aggregate に playSeconds・playMedal・playCount・playMissing・machineRate を足す。東京喰種の定義に coinG:31・net:4.0（§2）
3. 実差枚カードの下の行を時給・稼働に、勝率カードを機械割（推定）に（§3）
4. `play-stats.js?v=` を日誌と rec の両方で上げる（§4）

## 2. 検証

1. 既存テストをすべて通す。勝率カード・「平均／確定」の行を見ている既存テストは、仕様で表示を変えたことによる直接の変更だけ直してよい（直したアサートは列挙）。集計値の期待値は変えない
2. 新テスト `tests/nisshi-tg-overview.verify.mjs`：仕様書 §5 の9例。手集計は架空の sessionId・架空の店名で作る（実在の店名・実際の記録は使わない）
3. 比較画像（360/390）：概要カード（時刻あり・時刻のない台あり・機械割「—」）、手集計の読み込み確認画面。Downloads の `nisshi-tg-overview-compare\` に保存

## 3. ブランチ・push・反映

### 3-1 実装（承認不要）
- `feature/nisshi-tg-overview` を切り、実装・テスト・比較画像まで。feature への push はしてよい。main には入れない
- 仕様書・骨格書・この指示書を docs/specs/ に置き、README に3行。IDEAS.md に1行を挿入：
  `- [ ] 稼働日誌 東京喰種の集計：実差枚の下を時給・稼働時間に、勝率を機械割（推定）に。手集計 JSON の終了時刻に対応（12/3）。仕様 docs/specs/nisshi-tg-overview-spec-v01.md`
- 報告して止まる（シオン照合 → ネネの独立検収）

### 3-2 テスト版（夢爽の「テスト版を出してよい」の後）
- 日誌のテスト版の作り方は、設定判別まとめ段1〜3 のときと同じ（tests/nisshi-build-test-page.mjs と play-stats のテスト用コピー）。本体は変えない。公開確認：テスト版が 200、md5 3か所一致、本体の md5 不変

### 3-3 本体への反映（夢爽の「反映してよい」の後）
- feature を main へ --no-ff、テスト版のコピーの後始末（段3b と同じ）、IDEAS.md を [x]、全テスト PASS を確認して push。公開確認：日誌・rec が 200、md5 3か所一致

## 4. commit 名義・報告

- 実装・テスト＝Mikoto、docs・レビューでの修正＝Tsumugi。ハッシュは push 後にだけ報告
- 3-1 の報告：feature 先頭と基準 main、テスト結果と直したアサート、md5（日誌・play-stats・rec）、比較画像の場所、仕様に無くて決めたこと
