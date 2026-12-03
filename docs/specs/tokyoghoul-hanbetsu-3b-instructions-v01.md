# 設定判別まとめ 段3b（特定日・店舗イベント）実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任、ツムギがレビュー）
- 作成：シオン／2026-12-03（JST）
- 仕様：`docs/specs/tokyoghoul-hanbetsu-3b-spec-v01.md`（正本）。骨格書：`docs/specs/tokyoghoul-hanbetsu-3-skeleton-v02.md`（§5、すでに docs/specs にある）
- 基準：最新の main（`48d6bc0` 以降）。着手時に main が進んでいたら、そのハッシュを報告に書く
- 今回は **3-1（feature への push）まで**。テスト版・本番反映は、夢爽本人の承認があるまで行わない（夢爽は就寝中。3-1 の報告で止まる）

---

## 0. 守ること

- 保存は日誌の `meta` の新しいキー `dayTags` だけ。`DB_VERSION`・保存先・記録（plays）の形は変えない。何も登録しない人の保存データは1バイトも変えない
- 記録ツール、`js/play-stats.js`・`js/tg-hanbetsu-view.js`・`js/defs/` は触らない
- 既存テストの期待値は変えない。変えたくなったら止まって報告（NEW 欄の別件2本＝godzieva2-mothra-test・vivy-atend-1127 は以前から落ちている。触らない）
- ?v= は 3-3 で上げる（今は変えない。新しい js/day-rules.js の読み込みも ?v= なし）
- テストで日付・G数などを入れるときは、確認シートに答えて入った値を読み戻す（段2の教訓）

## 1. 作業内容

仕様書 §1〜§6 のとおり。要点：

1. `js/day-rules.js`：日付の決まりの判定（5種類＋期間）。純粋な関数
2. 日誌：`meta.dayTags` の読み書き、「特定日・イベント」画面（店舗イベント・特定日のタブ、編集シート、タグの種類の編集）、日の画面への表示
3. 分析画面の条件に「店舗イベント」「特定日」
4. `tests/nisshi-build-test-page.mjs` を ?v= の値に関係なく置き換えられる形に。day-rules.js も -test.js の対象に
5. 復元（読み込み）での meta の扱いを確認して報告（仕様書 §6）

## 2. 検証

1. 既存テストをすべて1本ずつ通す（期待値は変えない）
2. 新しいテスト `tests/tokyoghoul-hanbetsu-3b.verify.mjs`：仕様書 §7 の V1・V2・T1〜T17
3. `js/day-rules.js` の単体テスト（node --test）：5種類の決まり、月末・第5週・閏年・期間の境目、不正な決まり、時差
4. 比較画像：特定日・イベント画面（各タブ・編集シート）、日の画面、分析の条件を 360・390px で、Downloads の `tokyoghoul-hanbetsu-3b-compare\` に保存

## 3. ブランチ・push・報告

- 基準の main から `feature/tokyoghoul-hanbetsu-3b` を切り、実装・テスト・比較画像まで。**feature への push はしてよい。main には入れない**
- 仕様書とこの指示書を `docs/specs/` に置き、`docs/specs/README.md` に2行挿入。IDEAS.md の段3a の行の直後に1行を**挿入だけ**：
  `- [ ] 設定判別まとめ 段3b：特定日（名前付き）と店舗イベントタグの登録・分析の絞り込み（12/3）。仕様 docs/specs/tokyoghoul-hanbetsu-3b-spec-v01.md`
- docs/ARCHITECTURE.md §5 の待ち行列の末尾に1行挿入（続き番号）：「設定判別まとめ 段3b（特定日・店舗イベント。正本 docs/specs/tokyoghoul-hanbetsu-3b-spec-v01.md）｜シオン→ミコト」
- **ここで報告して止まる**（シオンの照合 → ネネの独立検収 → 夢爽の承認でテスト版）
- テスト版（3-2）・本番（3-3）の手順は段3a の指示書と同じ（日誌のテスト版 tools/nisshi/test.html を含む）。そのときに改めて指示する

## 4. commit 名義・報告

- 実際に作業した人の名義（ミコト実装なら Mikoto <codex@slot-tools.local>）。ハッシュは `git log` からコピーし、push 後にだけ報告
- 報告：feature 先頭と基準 main のハッシュ、テスト結果、`tools/nisshi/index.html`・`js/day-rules.js` の md5、比較画像の場所、復元での meta の扱いの調査結果、仕様に無くてレビューで決めたこと
- 判断に迷う点があっても、夢爽は就寝中なので、安全な側（保存データを変えない側）で止めて報告に書く
