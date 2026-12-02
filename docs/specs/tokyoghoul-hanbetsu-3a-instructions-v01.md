# 東京喰種｜設定判別まとめ 段3a（稼働日誌の過去データ分析）実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任、ツムギがレビュー）
- 作成：シオン／2026-12-02（JST）
- 仕様：`docs/specs/tokyoghoul-hanbetsu-3a-spec-v01.md`（正本）。骨格書：`docs/specs/tokyoghoul-hanbetsu-3-skeleton-v02.md`（どちらも Downloads 直下に置いてある）
- 基準：最新の main（`e6daf02` 以降）。着手時に main が進んでいたら、そのハッシュを報告に書く
- 反映：段1・段2と同じ3段。**テスト版の公開も、本体への反映も、それぞれ夢爽本人の承認を受けてから**

---

## 0. 守ること

- 保存するものを足さない。記録の保存の形、日誌の `DB_VERSION`・保存先は変えない
- 既存の関数の、今の呼び方での結果を変えない（`tgHanbetsu` に足す `segment` は省略時に今と同じ）
- rec の段2の画面は、共通ファイルへ移した前後で DOM（文字・並び・クラス名）が同じ
- 他機種、今の日誌の分析画面（収支の表・概要・詳細・履歴タブ）、`checker-data/` は変えない
- 段3b（特定日・店舗イベントの登録）は作らない
- ?v= は 3-3 で上げる（今は変えない。新しい js/tg-hanbetsu-view.js の読み込みもテスト版の間は ?v= なし）

## 1. 作業内容

仕様書 §1〜§7 のとおり。要点：

1. 日誌の東京喰種の集計に「設定判別」タブ（§1）
2. 設定判別の条件（任意期間・日にち・日の一の位・曜日・台番号・リセット区間）（§2）。`tgHanbetsu` に `segment` 引数
3. 集計単位（全部／店ごと／店・台番号ごと／日付ごと）と一覧、行からまとめへ（§3）
4. `tgTrophyBands` とトロフィーの回転数帯の区画（§4）
5. 段2の画面の表示部分を `js/tg-hanbetsu-view.js` に移し、rec と日誌の両方で使う（§5）
6. 日誌の「1/0G」を「―」に（§6）
7. rec の専用画面に「過去データ分析（稼働日誌）」ボタンと、日誌の URL 引数の読み取り（§7）

## 2. 検証

1. 既存テストをすべて1本ずつ通す。**期待値は変えない**。変えたくなったら止まって報告（NEW 欄の別件2本＝godzieva2-mothra-test・vivy-atend-1127 は以前から落ちている。今回は触らない）
2. 新しいテスト `tests/tokyoghoul-hanbetsu-3a.verify.mjs`：仕様書 §8 の V1〜V3・T1〜T15
3. play-stats の新しい部分の単体テスト（node --test）：segment の区切り（最初のAT当選の行を含む）、tgTrophyBands の帯の境目（999／1,000）、見逃し・未入力・総回転数なしの扱い
4. テストで G 数や総回転数を入れるときは、確認シートに答え、入った値を読み戻して確かめる（段2で見つかった件と同じ）
5. 比較画像：日誌の設定判別タブ（条件を開いた状態・各集計単位の一覧・まとめ・トロフィー）、rec の段2の画面（共通化の前後）を 360・390px で、Downloads の `tokyoghoul-hanbetsu-3a-compare\` に保存

## 3. ブランチ・push・反映

### 3-1 実装（承認不要）
- 基準の main から `feature/tokyoghoul-hanbetsu-3a` を切り、実装・テスト・比較画像まで。**feature への push はしてよい。main には入れない**
- 骨格書・仕様書・この指示書を `docs/specs/` に置き、`docs/specs/README.md` に3行挿入。IDEAS.md の段2の行の直後に1行を**挿入だけ**：
  `- [ ] 東京喰種 設定判別まとめ 段3a：稼働日誌の設定判別タブ（絞り込み・店／台番号／日付ごとの一覧・トロフィーの回転数帯・記録ツールからの入口）（12/2）。仕様 docs/specs/tokyoghoul-hanbetsu-3a-spec-v01.md`
- docs/ARCHITECTURE.md §5 の待ち行列の末尾に1行挿入（続き番号）：「東京喰種 設定判別まとめ 段3a（稼働日誌の過去データ分析。正本 docs/specs/tokyoghoul-hanbetsu-3a-spec-v01.md）｜シオン→ミコト」
- ここで報告して止まる（シオンの照合 → ネネの独立検収）

### 3-2 テスト版の公開（**夢爽本人の「テスト版を main に入れてよい」の後**）
- 今回は日誌も変えるので、日誌にもテスト版を作る。案（実装前に確かめて、違う方法がよければ報告）：
  - `tests/nisshi-build-test-page.mjs` を新しく作り、`tools/nisshi/test.html` を作る：題名に「（テスト版）」、`DB_NAME` を `slot-tools-nisshi-test` に（本番の日誌の保存データと分ける）、play-stats.js を `js/play-stats-test.js`・tg-hanbetsu-view.js を `js/tg-hanbetsu-view-test.js` に置き換え（置換数の確認つき）
  - rec のテスト版（acct-test.html）も段1・段2と同じ (a) 方式で作り、入口ボタンの行き先を `../nisshi/test.html` に置き換える
  - 日誌のテスト版は保存先が空なので、夢爽が rec の記録を取り込んで確かめる（取り込みは rec の保存データを読むだけで、rec 側は変わらない）ことを報告に書く
- release ブランチは main から切り、テスト用のファイル（acct-test.html・tools/nisshi/test.html・js/play-stats-test.js・js/tg-hanbetsu-view-test.js・tests/nisshi-build-test-page.mjs）だけ。本番の rec・日誌・play-stats.js は main のまま
- main へのマージと push の直前で止まって報告。夢爽本人の承認を待つ
- 公開確認：テスト用のファイルが 200、md5 3か所一致。`/tools/rec/`・`/tools/nisshi/`・`/js/play-stats.js` は変わらない

### 3-3 本体への反映（**夢爽本人の「本番に反映してよい」の後**）
- feature を main へ `--no-ff`。play-stats.js の ?v= を rec・日誌とも上げ、rec・日誌の tg-hanbetsu-view.js にも同じ ?v= を付ける
- テスト版の後始末：acct-test.html を作り直し（-test.js への置き換えなし）、tools/nisshi/test.html・js/play-stats-test.js・js/tg-hanbetsu-view-test.js を削除（tests/nisshi-build-test-page.mjs は次に使えるよう残す）
- IDEAS.md を `[x]`＋「（<マージのハッシュ> で本番反映）」
- 最後の状態で全テストを1本ずつ回し、PASS を確認してから、push の直前で止まって報告。夢爽本人の承認を待つ
- 公開確認：`/tools/rec/`・`/tools/nisshi/`・`/js/play-stats.js`・`/js/tg-hanbetsu-view.js`・acct-test.html が 200、md5 3か所一致。削除したテスト用ファイルが 404

## 4. commit 名義・報告

- 実際に作業した人の名義（ミコト実装なら Mikoto <codex@slot-tools.local>、マージは Shion <claude@slot-tools.local>）。ハッシュは `git log` からコピーし、push 後にだけ報告
- 3-1 の報告：feature 先頭と基準 main のハッシュ、テスト結果、`tools/rec/index.html`・`tools/nisshi/index.html`・`js/play-stats.js`・`js/tg-hanbetsu-view.js` の md5、比較画像の場所、仕様に無くてレビューで決めたこと
- 3-2・3-3 の報告：マージのハッシュ、公開確認（md5 3か所）
