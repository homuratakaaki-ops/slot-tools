# 東京喰種｜設定判別まとめ 段1（記録入力の改修）実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任、ツムギがレビュー）
- 作成：シオン／2026-12-01（JST）
- 仕様：`docs/specs/tokyoghoul-hanbetsu-1-spec-v01.md`（正本）。骨格書：`docs/specs/tokyoghoul-hanbetsu-skeleton-v03.md`（どちらも Downloads 直下に置いてある）
- 依頼元：ネネ「設定判別まとめ・蓄積分析機能 改修依頼書 v0.1」
- 基準：最新の main（`fb174ed` 以降）。着手時に main が進んでいたら、そのハッシュを報告に書く
- 反映：3段。**テスト版の公開も、本体への反映も、それぞれ夢爽の承認を受けてから**

---

## 0. 守ること

- 新しい処理は `MACHINES.tokyoghoul` に足す定義キーがあるときだけ動かす。他機種の保存データ・書き出しJSONはバイト一致
- 保存は項目を足すだけ。既存の項目名・値・意味は変えない。版数は上げない（上げる必要があると判断したら、実装前に止まって報告）
- R・R?・100・100? の印や率は保存しない
- 触らない：他機種の定義、`js/rec-store.js`・`js/machine-master.js`・`checker-data/`・チェッカー各ページ、収支・期待値・店舗口座・貯玉、共通部品の見た目
- 日誌（tools/nisshi/index.html）は仕様書 §6-7 の `statsMatches` だけ

## 1. 作業内容

仕様書 §1〜§7 のとおり。要点：

1. レア役シート：東京喰種だけ「回数を直す」を消し、「精神世界」区画（残り10G／20G／30G・弱🍒ハズレ）を足す（§1）
2. 当選シート：契機の一覧を種別ごとに（CZ・EP と AT直撃）。規定Gを電卓からチップ＋「1つ｜複数候補」に。着席の前回CZの規定G数も同じに（§2）
3. AT中：「AT 終了」の左に「獲得枚数示唆」（§3）
4. 着席時の状況に「リセット後・AT未当選（途中から）」、実戦メニューに「リセット判定」（§4）。取り消しの扱いは §4-2 の最後の段落どおり
5. ログの当選の行に R／R?／100／100? の札。判定は `js/play-stats.js` の `hitMarks()` 1か所（§5）。rec に play-stats.js の読み込みを足す
6. `js/play-stats.js` を rec にそろえる、日誌の `statsMatches` を候補に対応（§6）
7. 取り込みの形式チェック（§7）

## 2. 検証

1. 既存テスト・回帰テストをすべて通す。**期待値を直してよいのは仕様書 §8-1 V2 に書いた2種類だけ**（表示名「直撃（規定G数）」→「直撃（契機不明）」、選べなくなった契機を押していたテストの操作）。それ以外の期待値を変えたくなったら止まって報告
2. 新しいテスト `tests/tokyoghoul-hanbetsu-1.verify.mjs`：仕様書 §8-1 V1 の前後一致と §8-2 の T1〜T22
3. 比較画像：仕様書 §8-3 の画面を Downloads の `tokyoghoul-hanbetsu-1-compare\` に保存

## 3. ブランチ・push・反映

### 3-1 実装（承認不要）
- 基準の main から `feature/tokyoghoul-hanbetsu-1` を切り、実装・テスト・比較画像まで。**feature への push はしてよい。main には入れない**
- 骨格書・仕様書・この指示書を `docs/specs/` に置き、`docs/specs/README.md` に3行挿入。IDEAS.md の東京喰種の行の近くに1行を**挿入だけ**：
  `- [ ] 東京喰種 設定判別まとめ 段1：記録入力の改修（精神世界・獲得枚数示唆・規定Gチップと複数候補・リセット判定・R/100の印）（12/1）。仕様 docs/specs/tokyoghoul-hanbetsu-1-spec-v01.md`
- ここで報告して止まる（シオンの照合 → ネネの独立検収）

### 3-2 テスト版の公開（**夢爽の「テスト版を出してよい」の後**）
- 共通UI改修と同じ手順（feature を checkout → `node tests/rec-account-build-test-page.mjs` → 退避 → `release/tokyoghoul-hanbetsu-1-test` で acct-test.html だけ差し替え → `--no-ff` で main へ）。index.html・play-stats.js・日誌は main のまま
- 注意：acct-test.html は `../../js/play-stats.js` を読むので、テスト版の段階では **main の play-stats.js（変更前）** が読まれる。テスト版で印（R・100）を見るには play-stats.js の新しい関数が要るため、次のどちらかにして報告：
  - (a) feature の play-stats.js を `js/play-stats-test.js` として置き、acct-test.html だけそれを読むよう置換に1つ足す（本体反映のときに消す）
  - (b) play-stats.js の変更は追加だけ（既存の関数の結果が変わらない）と確認できたら、play-stats.js だけ先に main へ入れる。ただし §6-2 の表示名の変更は日誌の表示が変わるので、(b) を選ぶなら表示名の変更は 3-3 に回す
- 差分が置換だけであることを確認。公開確認：acct-test.html が 200、md5 3か所一致、`/tools/rec/` の md5 は変わらない

### 3-3 本体への反映（**夢爽の「反映してよい」の後**）
- feature を main へ `--no-ff`、acct-test.html を作り直して差が無いことを確認（3-2 で (a) を選んだら `js/play-stats-test.js` を消し、置換も戻す）、IDEAS.md を `[x]`＋「（<マージのハッシュ> で本番反映）」
- 最後の状態で全テストを1本ずつ回し、全本 PASS を確認してから push
- 公開確認：`/tools/rec/`・`/tools/nisshi/`・`/js/play-stats.js`・acct-test.html が 200、md5 3か所一致

## 4. commit 名義・報告

- 実際に作業した人の名義（ミコト実装なら Mikoto <codex@slot-tools.local>、マージは Shion <claude@slot-tools.local>）。ハッシュは `git log` からコピーし、push 後にだけ報告
- 3-1 の報告：feature 先頭と基準 main のハッシュ、テスト結果と直したアサート（ファイル名・行・前後）、`tools/rec/index.html`・`js/play-stats.js`・`tools/nisshi/index.html` の md5、比較画像の場所、仕様書 §2-3 で選んだ定義の形、仕様に無くてレビューで決めたこと
- 3-2・3-3 の報告：マージのハッシュ、テスト版の play-stats の扱い（a／b）、公開確認（md5 3か所）
