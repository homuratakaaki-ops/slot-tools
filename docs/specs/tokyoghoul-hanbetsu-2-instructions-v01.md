# 東京喰種｜設定判別まとめ 段2（専用画面・テキスト出力）実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任、ツムギがレビュー）
- 作成：シオン／2026-12-02（JST）
- 仕様：`docs/specs/tokyoghoul-hanbetsu-2-spec-v01.md`（正本）。骨格書：`docs/specs/tokyoghoul-hanbetsu-2-skeleton-v02.md`（どちらも Downloads 直下に置いてある）
- 画面案：ネネ「設定判別まとめ画面 改修追加依頼書 v0.1」（夢爽承認済み。要点は仕様書 §8 に取り込み済み）
- 基準：最新の main（`db92498` 以降）。着手時に main が進んでいたら、そのハッシュを報告に書く
- 反映：段1と同じ3段。**テスト版の公開も、本体への反映も、それぞれ夢爽本人の承認を受けてから**

---

## 0. 守ること

- 保存データの形を変えない（項目の追加も含めて一切なし）。画面を開いても記録を書き換えない
- 新しい処理は `MACHINES.tokyoghoul` の `hanbetsuScreen:true` があるときだけ。他機種の「設定判別」シート・「設定示唆のまとめ」・保存データ・書き出しJSONはバイト一致
- `js/play-stats.js` は関数の追加だけ（既存の関数の結果を変えない）
- `checker-data/tokyo_ghoul.js`・チェッカー各ページ・稼働日誌は触らない（rec から checker-data を読み込むだけ）
- チェッカーへ送る機能は作らない（夢爽の決定：後回し）。過去データ分析タブも作らない（段3）

## 1. 作業内容

仕様書 §1〜§8 のとおり。要点：

1. `PlayStats.tgHanbetsu(sessions, def)` と `PlayStats.tgCheckerState(result)` を追加（§1〜§7）
2. 対象の記録：同じ日・同じ機種・同じ店・同じ台番号を合算（`edTotals` と同じ条件）（§2）
3. 専用画面 `#scHanbetsu`：実戦画面の「設定判別」とノートの打ち終わった台の「設定判別まとめ」から開き、「戻る」で元の画面へ（§8）
4. テキスト出力：`checker-data/tokyo_ghoul.js?v=20261202` を rec で読み込み、チェッカーの文面関数で作る（§5）
5. rec が読む play-stats.js の ?v= は、play-stats.js を変えるので 3-3 で上げる（rec・日誌とも。今は変えない）

## 2. 検証

1. 既存テスト・回帰テストをすべて1本ずつ通す。**期待値は変えない**。変えたくなったら止まって報告（トップの NEW 欄を確かめる2本＝godzieva2-mothra-test・vivy-atend-1127 は以前から落ちている別件。今回は触らない）
2. 新しいテスト `tests/tokyoghoul-hanbetsu-2.verify.mjs`：仕様書 §9 の V1・V2・T1〜T26。T23 はチェッカーのページを同じテストで開き、同じ数を入れた文面と比べる
3. play-stats.js の新しい関数の単体テスト（node --test）：合算・引き戻し・100G以内の境目（実100／101、35G）
4. 比較画像：専用画面の全区画（示唆を全部閉じた状態・全部開いた状態）、テキスト出力のシート、他機種の「設定判別」シート（前後）を 360・390px で、Downloads の `tokyoghoul-hanbetsu-2-compare\` に保存

## 3. ブランチ・push・反映

### 3-1 実装（承認不要）
- 基準の main から `feature/tokyoghoul-hanbetsu-2` を切り、実装・テスト・比較画像まで。**feature への push はしてよい。main には入れない**
- 骨格書・仕様書・この指示書を `docs/specs/` に置き、`docs/specs/README.md` に3行挿入。IDEAS.md の段1の行の直後に1行を**挿入だけ**：
  `- [ ] 東京喰種 設定判別まとめ 段2：専用画面（リセット判定・主要データ・CZ成功率・設定差4項目・示唆・トロフィー履歴・当選履歴）とテキスト出力（12/2）。仕様 docs/specs/tokyoghoul-hanbetsu-2-spec-v01.md`
- docs/ARCHITECTURE.md §5 の待ち行列の末尾に1行挿入（番号は続き番号）：「東京喰種 設定判別まとめ 段2（専用画面・テキスト出力。正本 docs/specs/tokyoghoul-hanbetsu-2-spec-v01.md）｜シオン→ミコト」
- ここで報告して止まる（シオンの照合 → ネネの独立検収）

### 3-2 テスト版の公開（**夢爽本人の「テスト版を main に入れてよい」の後**）
- 段1と同じ (a) 方式：feature から acct-test.html を作り、play-stats.js の読み込みを `js/play-stats-test.js` に置き換え（1か所、置換数の確認つき）、feature の play-stats.js を `js/play-stats-test.js` として置く。release ブランチで acct-test.html と js/play-stats-test.js だけ main へ
- 公開確認：acct-test.html・js/play-stats-test.js が 200、md5 3か所一致。`/tools/rec/`・`/js/play-stats.js`・`/tools/nisshi/` は変わらない

### 3-3 本体への反映（**夢爽本人の「本番に反映してよい」の後**）
- feature を main へ `--no-ff`。play-stats.js の ?v= を rec・日誌とも 20261202b 以降に上げる。acct-test.html を作り直し（play-stats-test.js への置き換えなし）、js/play-stats-test.js を削除。IDEAS.md を `[x]`＋「（<マージのハッシュ> で本番反映）」
- 最後の状態で全テストを1本ずつ回し、PASS を確認してから push
- 公開確認：`/tools/rec/`・`/tools/nisshi/`・`/js/play-stats.js`・acct-test.html が 200、md5 3か所一致。`/js/play-stats-test.js` が 404

## 4. commit 名義・報告

- 実際に作業した人の名義（ミコト実装なら Mikoto <codex@slot-tools.local>、マージは Shion <claude@slot-tools.local>）。ハッシュは `git log` からコピーし、push 後にだけ報告
- 3-1 の報告：feature 先頭と基準 main のハッシュ、テスト結果、`tools/rec/index.html`・`js/play-stats.js` の md5、比較画像の場所、仕様に無くてレビューで決めたこと
- 3-2・3-3 の報告：マージのハッシュ、公開確認（md5 3か所）
