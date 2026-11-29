# 稼働日誌（tools/nisshi）UI・分析改修 実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任してよい。ツムギがレビュー）
- 作成：シオン／2026-11-30（JST）
- 正本：`docs/specs/nisshi-ui-v2-spec-v01.md`（仕様の判断はこちら）。理由は `docs/specs/nisshi-ui-v2-skeleton-v01.md`
- 基準：main `5a863b7`（`tools/nisshi/index.html` md5 `d405a2aa6a3152d65b999735fb20bed8`、`js/play-stats.js` md5 `e1200e1bd6c4a367bedd510d08915f29`）
- 範囲：**feature ブランチの push まで**。main へのマージ・公開はしない
- **テスト版の公開・本番反映：それぞれ夢爽がツムギに直接「テスト版を出してよい」「反映してよい」と伝えるまで行わない。この指示書や貼り付け文の「承認」はどちらの承認でもない**

---

## 0. 着手前

1. `git fetch` して最新の main を確認。`5a863b7` より進んでいて `tools/nisshi/index.html`・`js/play-stats.js`・`js/machine-master.js` が変わっていたら、着手前にシオンへ知らせる
2. 作業ブランチ：`feature/nisshi-ui-v2`（main から）
3. 仕様書 §0 を守る：保存（DB 版2・7ストア・meta のキー）と計算（`js/play-stats.js`・`totals()`・`reconcile()`・`localDate()`）は変えない
4. 本番の `index.html` に「テスト版」「nisshi-test」の文字を入れない
5. テストは架空データだけ

## 1. 作業内容

1. `docs/specs/` に骨格書・仕様書・この指示書の3本を追加し、`docs/specs/README.md` の表に3行を**挿入だけ**
2. `tools/nisshi/index.html`
   - 区分A（仕様書 §A）：`homeView()` の並び替え、`nav()` を上へ、取り込みの入口2つ（`#browser-import-all`・［対象を選ぶ］のシート内 `#browser-import`）、設定から取り込みの節を外す、`moneyCard()`、`calendar(month)`・`calAmount()`・`calYen()`、トップの `page.month`、［今月］、履歴を月の一覧に（§A-6）
   - 区分B（§B）：お気に入りの帯と編集シート、`page.filters` を配列に、条件の帯・開閉・`fieldset` のチェック、機種の検索（今の `input` の処理の `#machine-filter` 書き換えをチェック一覧の書き換えに）、`analysisList()`、`aimTable()` の初期値、`statsAnalysis()` の出る条件と手集計の絞り込み、`statsFilterView()`・`statsMatches()`・`statsCleanFilters()` の配列化と親子の規則
   - 区分C（§C）：`statsOverview()`・`statsBreakdown()` の並べ替え、`statsDisplays.tokyoghoul.cards` の書き換え
3. `tests/nisshi-ui-build-test-page.mjs`（新規、§E）を作り、`node tests/nisshi-ui-build-test-page.mjs` で `tools/nisshi/test.html` を作る
4. `IDEAS.md` の tools/nisshi の並びに1行を挿入：
   `- [~] tools/nisshi UI・分析改修（上部3ボタン・取り込みをトップへ・月間／当日収支・月間カレンダー、分析の複数チェック条件・お気に入りショートカット、東京喰種の集計の見せ方）：feature/nisshi-ui-v2。テスト版 tools/nisshi/test.html。正本 docs/specs/nisshi-ui-v2-spec-v01.md`

区分ごとにコミットを分ける（A → B → C → テスト版 → テスト）。

## 2. 新しいテスト `tests/nisshi-ui-v2.verify.mjs`

既存の `tests/tokyoghoul-stats-2ui.verify.mjs` と同じく `harness`（`rec-tokyoghoul.verify.mjs`）で画面を操作し、比べる基準は `git show 5a863b7:tools/nisshi/index.html`。架空データは `tests/fixtures/` に新しく作ってよい（実際の店名・収支は入れない）。日付が絡むテストは端末の日付を固定して行う（例：2026-11-30）。

### 区分A

| # | 確認 | 合格条件 |
|---|---|---|
| N1 | トップの並び | 見出し→［履歴］［分析］［設定］→ 取り込み → ［＋収支を登録］［対象を選ぶ］→ 年月 → 月間／当日 → カレンダー → 今日の台 → ★の機種。下に `nav` が無い。「最近7日」が無い |
| N2 | 取り込み（全部） | ［このブラウザの記録を取り込む］→ 確認ダイアログに5対象の件数。［取り込む］→ 月間・当日・カレンダーがすぐ変わる。同じ操作をもう一度 → 全部「変化なし」、台数は同じ（重複しない） |
| N3 | 取り込み（選ぶ） | ［対象を選ぶ］で マイログ を外す → ダイアログにマイログが無い。全部外す → 「取り込む出どころを選んでください」 |
| N4 | 設定 | 取り込みの節が無い。［ファイルから取り込む］［書き出し］［復元］・店舗設定・開始日などは今と同じに動く |
| N5 | ＋収支を登録 | 登録後、月間・当日・カレンダーの数字に入る |
| N6 | 月の端 | 2026-01-31 と 02-01、2025-12 →›→ 2026-01、2028-02 に 29日がある・2027-02 は 28日まで、1日の前の空き（2026-11 は0、2026-12 は2） |
| N7 | セル | 台なし＝空、収支0＝「0」、全部未換算＝「—」＋「未換算」、換算済み＋未換算＝金額＋「未換算」、同じ日の3台は合計 |
| N8 | 6桁の表示 | 360px・390px で `+100,950`・`-100,950`・`+999,999`・`-999,999` のセルが1行・`scrollWidth<=clientWidth`・省略記号なし。`+1,234,567` は「+123万」、`aria-label` は全桁。金額の文字の大きさ（px）を報告に書く |
| N9 | 月間の一致 | 表示月の月間収支＝その月のセルの合計＝基準版トップの「今月」の値（同じデータで） |
| N10 | 当日 | 2か月前を表示しても当日カードは今日・日付つき。`.today` は今の月だけ |
| N11 | 日付→戻る | 2か月前の 15日 → その日の画面（台・日記）→［戻る］→ 2か月前のトップ |
| N12 | 今月 | 今月以外で［今月］が出て、押すと今月。今月では出ない |
| N13 | 履歴（Q1＝A） | 月の台の一覧（新しい順）・合計・‹ › が動く。台 → 台の詳細 |

### 区分B

| # | 確認 | 合格条件 |
|---|---|---|
| N14 | お気に入り | 機種別の表の ☆ で登録 → 分析の上に出る。押す → 機種の条件がその1機種、期間・店の条件は残る。もう一度押す → 機種の条件だけ外れる。再読み込みで残る。0件の案内 |
| N15 | 編集 | ↑↓で順番が変わり再読み込み後も同じ。［外す］で消える。先頭↑・末尾↓は押せない。名前をまとめた後も ★ が付いたまま |
| N16 | 1つだけ選ぶ | 期間・種別・機種・店・狙い方（（なし）含む）・タグそれぞれ1つ選んだ結果（合計・台数・機種別・店別の表）が、基準版で同じ値をセレクトで選んだ結果と一致 |
| N17 | 同じ項目の中は「どれか」 | 機種 A＋B の台数・合計＝A だけ＋B だけ。期間2か月も同様。台の id に重複なし |
| N18 | 項目どうしは「全部」 | 機種 A＋B かつ 店 X ＝ (A かつ X)＋(B かつ X) |
| N19 | 帯と解除 | 閉じたまま帯に選んだ条件が出る。チップの × でその項目だけ外れる。［すべて解除］で全部 |
| N20 | 東京喰種の節 | 機種＝東京喰種だけで節が出る。東京喰種＋ほかの機種で節が消え案内1行 |
| N21 | 手集計の台 | 期間2か月・店2つを選んだときの「確定値 m台」が、1つずつ選んだときの和と一致 |
| N22 | 東京喰種の条件 | 着席時の状況 リセット確認＋リセット推定 の回数（AT・CZ各種・有馬・EP・通常G・台数）＝それぞれ1つだけの和。開始時CZスルー2値も同様。「不明」だけも選べる |
| N23 | 親子 | 前回の当選＝CZ失敗だけ → 契機・規定G数・液晶Gの欄。CZ失敗＋AT終了 → 子の欄が消え、入れていた子の条件も消える（帯から消える） |
| N24 | 1つだけ（東京喰種） | 各項目1つの結果が基準版と一致（`tests/tokyoghoul-stats-2ui.verify.mjs` U4 と同じ条件で） |

### 区分C

| # | 確認 | 合格条件 |
|---|---|---|
| N25 | 値の一致 | 基準版の概要・詳細・履歴に出ている数字をすべて取り出し、新しい画面の対応する数字と一致（2ui の U2 と同じやり方。比べた数の件数を報告） |
| N26 | 概要の形 | カード4枚（対象・実差枚・AT初当たり・勝率）、CZ 比較表3行×（回数・確率・成功率）＋各行の成功・失敗・不明、有馬の枠（失敗後のCZ を含む） |
| N27 | 欠けの扱い | AT 5回・経路の記録 3回の架空データで「経路の記録なし 2回」（0 にならない）。手集計の注記が出る |
| N28 | 畳み | AT当選契機の内訳・データの印 が閉じた状態で始まり、開閉できる。詳細タブは契機別だけ |
| N29 | 幅 | 360px・390px で集計の節に横スクロールなし |

### 回帰とテスト版

| # | 確認 | 合格条件 |
|---|---|---|
| N30 | 計算・保存 | `js/play-stats.js` の md5 が基準と同じ。`DB_VERSION` は2、`STORE_KEYS` は同じ。書き出しの JSON のキーが基準版と同じ。基準版の書き出しを新しい版で復元 → 台数・合計が同じ |
| N31 | 開くだけ | トップ・分析・条件の操作・お気に入りを押す（登録・編集以外）の前後で、IndexedDB の全ストアが一致 |
| N32 | テスト版 | `test.html` ＝ 生成スクリプト(index.html)。test.html で取り込み・登録しても `slot-tools-nisshi` の全ストアが変わらない。test.html の帯・題名・書き出しのファイル名 |
| N33 | 本番に文字が無い | `index.html` に「テスト版」「nisshi-test」が無い |

## 3. 既存テストの直し方

機種のセレクト・東京喰種の条件のセレクト・設定の取り込みを前提にしたテストは、**入口の操作だけ**を直す。確かめている中身（期待値）は変えない。

- 対象（基準 `5a863b7` で確認）：`tests/tokyoghoul-stats-2.verify.mjs`・`tests/tokyoghoul-stats-2ui.verify.mjs`・`tests/tokyoghoul-stats-3.verify.mjs`（`#machine-filter` と `[data-stats-filter]` のセレクト）、`tests/rec-idb-sessions.e2e.cjs`（`nisshi()` の設定→`input[name=source]`→`#browser-import`）
- 置き換え方：機種のセレクトで選ぶ → ［条件を変える］→ 機種のチェック。東京喰種のセレクト → チェック。設定の取り込み → トップの［対象を選ぶ］→ チェック → `#browser-import`
- 基準の古い版を開いて比べているテストは、古い版の操作はそのまま
- 直した行と理由を一覧で報告。**期待値を変えた行があれば別に書く**（原則ゼロ）

回帰：nisshi・東京喰種の全テスト（`tokyoghoul-stats-1`〜`3`・`2ui`）、rec 系（`rec-account`・`rec-account-test-page`・`rec-common-1`〜`3`・`rec-tokyoghoul`・`rec-tokyoghoul-regression`・`rec-vivy`・`rec-stock-screen` ほか今ある分）。`rec-idb-sessions.e2e` が夢爽PCの playwright で動かなければ「未実行」と書く

## 4. 差分の目視レビュー

- `js/play-stats.js`・`js/rec-store.js`・`js/machine-master.js` に差分が無い
- `mutate()` を呼ぶ新しい場所はお気に入りの並べ替えだけ
- `totals()`・`reconcile()`・`baseReconcile()`・`commitPending()`・`browserBatch()`・`localDate()` に差分が無い
- 変更ファイル：`tools/nisshi/index.html`・`tools/nisshi/test.html`・生成スクリプト・新しいテスト・直した既存テスト・fixtures・`docs/specs/` の3本と README・`IDEAS.md`。ほかがあれば理由を書く

## 5. push と、その後の流れ

1. feature ブランチ `feature/nisshi-ui-v2` を push（**main にはマージしない**）→ 報告
2. シオンが GitHub で照合 → ネネの独立検収（feature のコード・テスト）
3. **夢爽がツムギに直接「テスト版を出してよい」と伝えたら**：main から `release/nisshi-ui-v2-test` を作り、feature から `tools/nisshi/test.html` だけを取り出してコミット（`git checkout feature/nisshi-ui-v2 -- tools/nisshi/test.html`）→ `--no-ff` で main へ。**本番の `index.html` は変わらないこと**を確かめて報告（main の index.html の md5 が基準と同じ）。公開URL：`https://slot-tools.jp/tools/nisshi/test.html`
4. 夢爽がスマホでテスト版を触る（本番の書き出しを［復元］で入れるか、［このブラウザの記録を取り込む］で読むだけ取り込める）。直しが出たら feature で直して 2 から
5. **夢爽がツムギに直接「反映してよい」と伝えたら**：本番の日誌を書き出してから、feature を `--no-ff` で main へ。同じ反映で `tools/nisshi/test.html` と生成スクリプトを消す（N32 のテストも外す）。保存形式は変わらないので時間帯の制限なし

## 6. commit 名義

- ミコトの実装：`Mikoto <codex@slot-tools.local>`（ツムギが直接直した分は `Tsumugi <tsumugi@slot-tools.local>`）
- 骨格書・仕様書・指示書・README：`Shion <claude@slot-tools.local>`
- test.html の作り直し・IDEAS.md・マージ：`Tsumugi <tsumugi@slot-tools.local>`

## 7. 報告に含めるもの

1. 各コミット（`git log` からコピー）と feature の先頭
2. N1〜N33 の結果、回帰の結果、直した既存テストの一覧（行・理由・期待値の変更の有無）
3. §4 の確認結果
4. `tools/nisshi/index.html`・`test.html` の md5（ローカル・raw（feature の先頭コミット））
5. 360px・390px のスクリーンショット（トップ・カレンダーの6桁・分析の条件を開いた状態・集計の概要）の置き場所、カレンダーの金額の文字の大きさ
6. 気づいた点（仕様と合わない所があれば、勝手に決めずに書く）
